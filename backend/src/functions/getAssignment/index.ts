import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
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

    // 1. Verify user is an active participant in this exchange
    const participant = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${userId}` },
      })
    );

    if (!participant.Item || participant.Item.status !== 'ACTIVE') {
      return jsonResponse(403, { error: 'Forbidden: Not an active participant' });
    }

    // 2. Fetch assignment for THIS giver ONLY
    const assignment = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: `ASSIGN#${userId}` },
      })
    );

    if (!assignment.Item) {
      return jsonResponse(404, { error: 'Matching not yet generated' });
    }

    const recipientId = String(assignment.Item.recipientId);

    // 3. Fetch exchange metadata, recipient details, and recipient's private wishlist
    const [exchangeMeta, recipientPart, recipientWishlist] = await Promise.all([
      docClient.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: 'METADATA' },
        })
      ),
      docClient.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${recipientId}` },
        })
      ),
      docClient.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `WISH#${recipientId}` },
        })
      ),
    ]);

    // CRITICAL: Return ONLY this giver's own recipient & permitted wishlist.
    return jsonResponse(200, {
      matchingVersion: assignment.Item.matchingVersion ?? exchangeMeta.Item?.matchingVersion ?? 1,
      exchange: {
        exchangeName: exchangeMeta.Item?.exchangeName,
        budget: exchangeMeta.Item?.budget,
        currency: exchangeMeta.Item?.currency,
        deadline: exchangeMeta.Item?.deadline,
      },
      pinLock:
        participant.Item.pinHash && participant.Item.pinSalt
          ? { pinHash: participant.Item.pinHash, pinSalt: participant.Item.pinSalt }
          : undefined,
      recipient: {
        displayName: recipientPart.Item?.displayName,
        city: recipientPart.Item?.city,
        wishlist: recipientWishlist.Item || { items: [], preferences: '' },
      },
    });
  } catch (error) {
    console.error('Error getting assignment:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
