import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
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
    if (!event.body) {
      return jsonResponse(400, { error: 'Missing request body' });
    }

    // Verify user is an active participant
    const participant = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${userId}` },
      })
    );

    if (!participant.Item || participant.Item.status !== 'ACTIVE') {
      return jsonResponse(403, { error: 'Forbidden: Not an active participant' });
    }

    const { items, preferences, pinHash, pinSalt } = JSON.parse(event.body);
    const updatedAt = new Date().toISOString();

    const wishlistItem = {
      PK: `EXCH#${exchangeId}`,
      SK: `WISH#${userId}`,
      wishlistId: `WISH#${userId}`,
      exchangeId,
      ownerId: userId,
      items: Array.isArray(items) ? items : [],
      preferences: preferences ?? '',
      updatedAt,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: wishlistItem,
      })
    );

    // Optionally persist hashed 4-digit Secret PIN on participant record
    if (pinHash !== undefined || pinSalt !== undefined) {
      await docClient.send(
        new UpdateCommand({
          TableName: TABLE_NAME,
          Key: { PK: `EXCH#${exchangeId}`, SK: `PART#${userId}` },
          UpdateExpression:
            pinHash && pinSalt
              ? 'SET pinHash = :ph, pinSalt = :ps, updatedAt = :u'
              : 'REMOVE pinHash, pinSalt SET updatedAt = :u',
          ExpressionAttributeValues:
            pinHash && pinSalt
              ? { ':ph': String(pinHash), ':ps': String(pinSalt), ':u': updatedAt }
              : { ':u': updatedAt },
        })
      );
    }

    return jsonResponse(200, {
      message: 'Wishlist updated successfully',
      wishlist: wishlistItem,
    });
  } catch (error) {
    console.error('Error updating wishlist:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
