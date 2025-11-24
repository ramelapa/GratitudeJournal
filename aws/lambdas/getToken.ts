import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { decrypt, dynamo } from "./utils";

const TABLE_NAME = process.env.TOKENS_TABLE || "Tokens";
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "";
const MOCK = (process.env.MOCK || "false").toLowerCase() === "true";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const userId = event.queryStringParameters?.userId || "demo-user";

  if (MOCK) {
    return {
      statusCode: 200,
      body: JSON.stringify({ encryptedToken: "mock-token" })
    };
  }

  const result = await dynamo.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { userId }
    })
  );

  const encryptedToken = (result.Item as any)?.encryptedToken as string | undefined;
  const refreshToken = encryptedToken ? decrypt(encryptedToken, ENCRYPTION_KEY) : undefined;

  return {
    statusCode: 200,
    body: JSON.stringify({ refreshToken, encryptedToken })
  };
};
