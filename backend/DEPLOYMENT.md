# Deployment Guide: Secret Santa, Sorted (AWS Backend)

This guide explains how to deploy the backend infrastructure using AWS SAM (Serverless Application Model).

## Prerequisites
1.  **AWS Account:** You need an active AWS account.
2.  **AWS CLI:** Installed and configured with appropriate permissions.
3.  **AWS SAM CLI:** Installed.

## Step-by-Step Deployment

1.  **Build the Backend:**
    ```bash
    cd backend
    npm install
    npm run build
    ```

2.  **Deploy using SAM:**
    ```bash
    sam deploy --guided
    ```
    *   This command will guide you through creating the stack, setting the stack name, region, and confirming permission changes.
    *   It will create the Cognito User Pool, DynamoDB Table, API Gateway, and Lambda functions.

3.  **Configure Frontend:**
    *   After deployment, SAM will output the API Gateway URL and the Cognito User Pool ID/Client ID.
    *   Update your frontend `.env` (or equivalent config) with these values.

## Local Testing Without AWS
Since you might not have AWS credentials configured, you can test the logic locally by mocking the DynamoDB client and Cognito authorizer.

1.  Use `aws-sdk-mock` (for DynamoDB) in your tests to simulate DB interactions without connecting to the cloud.
2.  For Lambda functions, pass a mock `event` object in your local test scripts that mimics the structure of `APIGatewayProxyEvent`, specifically providing a mock `requestContext.authorizer.claims` to simulate an authenticated user.
