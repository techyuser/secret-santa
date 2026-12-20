import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { jsonResponse } from '../../shared/http';
import {
  buildRestrictionMap,
  findValidMatching,
  type Restriction,
} from '../../shared/matching';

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

    // 1. Verify organizer
    const exchange = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
      })
    );
    if (!exchange.Item) {
      return jsonResponse(404, { error: 'Exchange not found' });
    }
    if (exchange.Item.organizerId !== userId) {
      return jsonResponse(403, { error: 'Forbidden: Organizer only' });
    }

    // 2. Fetch ACTIVE participants only (ignore WITHDRAWN)
    const participants = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'PART#' },
      })
    );
    const participantIds = (participants.Items ?? [])
      .filter((p) => p.status !== 'WITHDRAWN')
      .map((p) => String(p.SK).replace('PART#', ''));

    if (participantIds.length < 2) {
      return jsonResponse(400, { error: 'At least 2 active participants are required' });
    }

    // 3. Fetch restrictions (respecting both one-way & mutual)
    const restrictionsData = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'RESTRICT#' },
      })
    );
    const restrictions: Restriction[] = (restrictionsData.Items ?? []).map((r) => ({
      giverId: String(r.giverId),
      recipientId: String(r.recipientId),
      type: r.type === 'mutual' ? 'mutual' : 'one-way',
    }));

    const restrictionMap = buildRestrictionMap(restrictions);

    // 4. Generate valid derangement
    const matches = findValidMatching(participantIds, restrictionMap);
    if (!matches) {
      return jsonResponse(409, { error: 'No valid matching possible with current exclusions' });
    }

    const nextVersion = Number(exchange.Item.matchingVersion || 0) + 1;
    const now = new Date().toISOString();

    // 5. Commit atomically with TransactWriteCommand (prevents partial/corrupted draws)
    const transactItems: NonNullable<ConstructorParameters<typeof TransactWriteCommand>[0]['TransactItems']> = [
      {
        Update: {
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
          UpdateExpression: 'SET #s = :matched, matchingVersion = :v, matchedAt = :now',
          ExpressionAttributeNames: { '#s': 'status' },
          ExpressionAttributeValues: { ':matched': 'MATCHED', ':v': nextVersion, ':now': now },
        },
      },
    ];

    for (const [giverId, recipientId] of matches.entries()) {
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

    await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));

    // CRITICAL: Never expose pairings in response!
    return jsonResponse(200, {
      message: 'Matching generated',
      participantCount: participantIds.length,
      matchingVersion: nextVersion,
    });
  } catch (error) {
    console.error('Failed to generate matching:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
