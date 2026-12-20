import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import * as crypto from 'crypto';
import { jsonResponse } from '../../shared/http';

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

    // Verify exchange exists and is open for joining
    const exchange = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
      })
    );

    if (!exchange.Item) {
      return jsonResponse(404, { error: 'Exchange not found' });
    }
    if (exchange.Item.status !== 'SETUP') {
      return jsonResponse(409, { error: 'Exchange has already been matched' });
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const displayName =
      typeof body.displayName === 'string' && body.displayName.trim()
        ? body.displayName.trim()
        : claims?.name || claims?.email || userId;

    const participantItem = {
      PK: `EXCH#${exchangeId}`,
      SK: `PART#${userId}`,
      participantId: crypto.randomUUID(),
      exchangeId,
      userId,
      displayName,
      city: typeof body.city === 'string' ? body.city.trim() : undefined,
      status: 'ACTIVE',
      joinedAt: new Date().toISOString(),
    };

    try {
      await docClient.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: participantItem,
          ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
        })
      );
    } catch (condError: unknown) {
      if (
        typeof condError === 'object' &&
        condError !== null &&
        'name' in condError &&
        (condError as { name: string }).name === 'ConditionalCheckFailedException'
      ) {
        return jsonResponse(409, { error: 'You have already joined this exchange' });
      }
      throw condError;
    }

    return jsonResponse(200, {
      message: 'Successfully joined exchange',
      participant: participantItem,
    });
  } catch (error) {
    console.error('Error joining exchange:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
