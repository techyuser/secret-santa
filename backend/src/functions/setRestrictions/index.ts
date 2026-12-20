import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, QueryCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { jsonResponse } from '../../shared/http';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || 'SecretSantaTable';

interface RestrictionInput {
  giverId: string;
  recipientId: string;
  type?: 'one-way' | 'mutual';
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const claims = event.requestContext.authorizer?.claims;
    const userId = claims?.sub || claims?.email;
    const exchangeId = event.pathParameters?.id;

    if (!userId || !exchangeId) {
      return jsonResponse(401, { error: 'Unauthorized' });
    }
    if (!event.body) {
      return jsonResponse(400, { error: 'Missing request body' });
    }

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

    const parsed = JSON.parse(event.body);
    const restrictions: RestrictionInput[] = Array.isArray(parsed.restrictions) ? parsed.restrictions : [];

    // Clear existing restrictions
    const existing = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': `EXCH#${exchangeId}`, ':sk': 'RESTRICT#' },
      })
    );

    const deleteRequests = (existing.Items ?? []).map((item) => ({
      DeleteRequest: { Key: { PK: item.PK, SK: item.SK } },
    }));

    const putRequests = restrictions
      .filter((r) => r.giverId && r.recipientId && r.giverId !== r.recipientId)
      .map((r) => ({
        PutRequest: {
          Item: {
            PK: `EXCH#${exchangeId}`,
            SK: `RESTRICT#${r.giverId}#${r.recipientId}`,
            giverId: r.giverId,
            recipientId: r.recipientId,
            type: r.type === 'mutual' ? 'mutual' : 'one-way',
            updatedAt: new Date().toISOString(),
          },
        },
      }));

    // Batch write in chunks of 25
    const ops = [...deleteRequests, ...putRequests];
    for (let i = 0; i < ops.length; i += 25) {
      await docClient.send(
        new BatchWriteCommand({
          RequestItems: {
            [TABLE_NAME]: ops.slice(i, i + 25),
          },
        })
      );
    }

    return jsonResponse(200, {
      message: 'Restrictions saved',
      count: putRequests.length,
    });
  } catch (error) {
    console.error('Error setting restrictions:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
