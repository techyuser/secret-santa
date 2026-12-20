import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { jsonResponse } from '../../shared/http';
import { repairMatchingOnDropout, type Assignment, type Restriction } from '../../shared/matching';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || 'SecretSantaTable';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const claims = event.requestContext.authorizer?.claims;
    const userId = claims?.sub || claims?.email;
    const exchangeId = event.pathParameters?.id;

    if (!userId || !exchangeId) {
      return jsonResponse(401, { error: 'Unauthorized' });
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const targetParticipantId: string = body.participantId || userId;

    // 1. Verify exchange exists
    const exchange = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
      })
    );
    if (!exchange.Item) {
      return jsonResponse(404, { error: 'Exchange not found' });
    }

    // Only organizer OR the participant themselves can withdraw
    const isOrganizer = exchange.Item.organizerId === userId;
    if (!isOrganizer && targetParticipantId !== userId) {
      return jsonResponse(403, { error: 'Forbidden' });
    }

    // 2. Fetch participants
    const partsData = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'PART#' },
      })
    );
    const items = partsData.Items ?? [];
    const targetItem = items.find((p) => p.SK === `PART#${targetParticipantId}`);
    if (!targetItem) {
      return jsonResponse(404, { error: 'Participant not found' });
    }

    const remainingActiveIds = items
      .filter((p) => p.SK !== `PART#${targetParticipantId}` && p.status !== 'WITHDRAWN')
      .map((p) => String(p.SK).replace('PART#', ''));

    // If matching hasn't run yet, simply mark participant as WITHDRAWN
    if (exchange.Item.status !== 'MATCHED') {
      await docClient.send(
        new UpdateCommand({
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${targetParticipantId}` },
          UpdateExpression: 'SET #s = :withdrawn, withdrawnAt = :now',
          ExpressionAttributeNames: { '#s': 'status' },
          ExpressionAttributeValues: { ':withdrawn': 'WITHDRAWN', ':now': new Date().toISOString() },
        })
      );
      return jsonResponse(200, {
        message: 'Participant withdrawn',
        strategy: 'setup',
        changedCount: 0,
      });
    }

    // 3. Matching IS live — repair atomically WITHOUT ever revealing assignments
    if (remainingActiveIds.length < 2) {
      return jsonResponse(400, {
        error: 'Cannot repair draw: fewer than 2 active participants would remain',
      });
    }

    const assignData = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'ASSIGN#' },
      })
    );
    const currentAssignments: Assignment[] = (assignData.Items ?? []).map((a) => ({
      giverId: String(a.giverId),
      recipientId: String(a.recipientId),
    }));

    const restrictData = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'RESTRICT#' },
      })
    );
    const restrictions: Restriction[] = (restrictData.Items ?? []).map((r) => ({
      giverId: String(r.giverId),
      recipientId: String(r.recipientId),
      type: r.type === 'mutual' ? 'mutual' : 'one-way',
    }));

    const repaired = repairMatchingOnDropout(
      remainingActiveIds,
      targetParticipantId,
      currentAssignments,
      restrictions
    );

    if (!repaired) {
      return jsonResponse(409, {
        error: 'Unable to repair matching with current exclusions',
      });
    }

    const nextVersion = Number(exchange.Item.matchingVersion || 1) + 1;
    const now = new Date().toISOString();

    const transactItems: NonNullable<ConstructorParameters<typeof TransactWriteCommand>[0]['TransactItems']> = [
      {
        Update: {
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${targetParticipantId}` },
          UpdateExpression: 'SET #s = :withdrawn, withdrawnAt = :now',
          ExpressionAttributeNames: { '#s': 'status' },
          ExpressionAttributeValues: { ':withdrawn': 'WITHDRAWN', ':now': now },
        },
      },
      {
        Delete: {
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `ASSIGN#${targetParticipantId}` },
        },
      },
      {
        Update: {
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
          UpdateExpression: 'SET matchingVersion = :v, lastRepairedAt = :now',
          ExpressionAttributeValues: { ':v': nextVersion, ':now': now },
        },
      },
    ];

    for (const [giverId, recipientId] of repaired.assignments.entries()) {
      const prev = currentAssignments.find((a) => a.giverId === giverId);
      if (prev?.recipientId !== recipientId) {
        transactItems.push({
          Put: {
            TableName: TABLE_NAME,
            Item: {
              PK: `EXCH#${exchangeId}`,
              SK: `ASSIGN#${giverId}`,
              giverId,
              recipientId,
              matchingVersion: nextVersion,
              updatedAt: now,
            },
          },
        });
      }
    }

    // DynamoDB TransactWrite supports up to 100 items
    await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));

    // CRITICAL: Never return giverId/recipientId pairings!
    return jsonResponse(200, {
      message:
        repaired.strategy === 'splice'
          ? 'Late dropout repaired seamlessly. Only one assignment was updated.'
          : 'Late dropout repaired while preserving valid exclusions.',
      strategy: repaired.strategy,
      changedCount: repaired.changedCount,
      matchingVersion: nextVersion,
    });
  } catch (error) {
    console.error('Error handling late dropout:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
