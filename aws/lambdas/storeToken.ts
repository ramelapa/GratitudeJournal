import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { dynamo, encrypt } from "./utils";

const TABLE_NAME = process.env.TOKENS_TABLE || "Tokens";
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "";
const MOCK = (process.env.MOCK || "false").toLowerCase() === "true";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  if (!event.body) {
    return { statusCode: 400, body: JSON.stringify({ message: "body required" }) };
  }

  const payload = JSON.parse(event.body);
  const { userId, refreshToken } = payload;

  if (!userId || !refreshToken) {
    return { statusCode: 400, body: JSON.stringify({ message: "userId and refreshToken required" }) };
  }

  if (MOCK) {
    console.info("[MOCK] storeToken", { userId, refreshToken });
    return { statusCode: 200, body: JSON.stringify({ stored: true }) };
  }

  const encrypted = encrypt(refreshToken, ENCRYPTION_KEY);
  await dynamo.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        userId,
        encryptedToken: encrypted
      }
    })
  );

  return { statusCode: 200, body: JSON.stringify({ stored: true }) };
};
