import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import * as crypto from 'crypto';
import { jsonResponse } from '../../shared/http';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || 'SecretSantaTable';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const claims = event.requestContext.authorizer?.claims;
    const userId = claims?.sub || claims?.email;

    if (!userId) {
      return jsonResponse(401, { error: 'Unauthorized: Missing user identity' });
    }
    if (!event.body) {
      return jsonResponse(400, { error: 'Missing request body' });
    }

    const body = JSON.parse(event.body);
    const { exchangeName, budget, currency, deadline } = body;
    const numericBudget = Number(budget);

    if (!exchangeName || typeof exchangeName !== 'string' || !Number.isFinite(numericBudget) || numericBudget <= 0) {
      return jsonResponse(400, {
        error: 'Invalid required fields: exchangeName (string) and budget (positive number) required',
      });
    }

    const exchangeId = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const exchangeItem = {
      PK: `EXCH#${exchangeId}`,
      SK: 'METADATA',
      exchangeId,
      organizerId: userId,
      exchangeName: exchangeName.trim(),
      budget: numericBudget,
      currency: currency === 'USD' ? 'USD' : 'INR',
      deadline: typeof deadline === 'string' && deadline ? deadline : '2026-12-24',
      status: 'SETUP',
      matchingVersion: 0,
      createdAt,
    };

    const participantItem = {
      PK: `EXCH#${exchangeId}`,
      SK: `PART#${userId}`,
      participantId: crypto.randomUUID(),
      exchangeId,
      userId,
      displayName: claims?.name || claims?.email || userId,
      status: 'ACTIVE',
      joinedAt: createdAt,
    };

    // Atomic creation of exchange metadata + organizer participant record
    await docClient.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Put: {
              TableName: TABLE_NAME,
              Item: exchangeItem,
              ConditionExpression: 'attribute_not_exists(PK)',
            },
          },
          {
            Put: {
              TableName: TABLE_NAME,
              Item: participantItem,
            },
          },
        ],
      })
    );

    return jsonResponse(201, {
      message: 'Exchange created successfully',
      exchangeId,
      exchange: exchangeItem,
    });
  } catch (error) {
    console.error('Error creating exchange:', error);
    return jsonResponse(500, { error: 'Internal Server Error' });
  }
};
