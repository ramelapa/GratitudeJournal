import { APIGatewayProxyHandlerV2 } from "aws-lambda";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const body = event.body ? JSON.parse(event.body) : {};
  const fileIds: string[] = body.fileIds || [];

  console.info("Simulated delete invoked", { fileIds });

  return {
    statusCode: 200,
    body: JSON.stringify({ deleted: fileIds, simulated: true })
  };
};
