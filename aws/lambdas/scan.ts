import { APIGatewayProxyHandlerV2 } from "aws-lambda";

const MOCK = (process.env.MOCK || "false").toLowerCase() === "true";

const mockFiles = [
  { id: "1", name: "Product-demo.mov", size: 1024 * 1024 * 150 },
  { id: "2", name: "Pitch-deck.pdf", size: 1024 * 1024 * 8 }
];

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const accessToken = event.headers?.authorization?.replace("Bearer ", "");

  if (MOCK) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        totalStorage: 15 * 1024 * 1024 * 1024,
        usedStorage: 7 * 1024 * 1024 * 1024,
        largestFiles: mockFiles.sort((a, b) => b.size - a.size)
      })
    };
  }

  if (!accessToken) {
    return { statusCode: 401, body: JSON.stringify({ message: "missing token" }) };
  }

  const aboutResp = await fetch("https://www.googleapis.com/drive/v3/about?fields=storageQuota", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!aboutResp.ok) {
    return { statusCode: aboutResp.status, body: await aboutResp.text() };
  }
  const about = await aboutResp.json();

  const filesResp = await fetch(
    "https://www.googleapis.com/drive/v3/files?fields=files(id,name,size,mimeType,modifiedTime,webViewLink,owners(emailAddress))&pageSize=500",
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );
  if (!filesResp.ok) {
    return { statusCode: filesResp.status, body: await filesResp.text() };
  }
  const filesData = await filesResp.json();
  const files = (filesData.files || []).map((file: any) => ({
    id: file.id,
    name: file.name,
    size: Number(file.size || 0),
    mimeType: file.mimeType,
    modifiedTime: file.modifiedTime,
    webViewLink: file.webViewLink,
    owners: (file.owners || []).map((o: any) => o.emailAddress)
  }));

  const largestFiles = [...files].sort((a, b) => b.size - a.size).slice(0, 20);

  return {
    statusCode: 200,
    body: JSON.stringify({
      totalStorage: Number(about.storageQuota?.limit || 0),
      usedStorage: Number(about.storageQuota?.usage || 0),
      largestFiles
    })
  };
};
