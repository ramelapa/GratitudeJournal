import { APIGatewayProxyHandlerV2 } from "aws-lambda";

const MOCK = (process.env.MOCK || "false").toLowerCase() === "true";

const mockFiles = [
  { id: "1", name: "Pitch-deck.pdf", size: 1024 * 1024 * 8 },
  { id: "2", name: "Pitch-deck.pdf", size: 1024 * 1024 * 8 }
];

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const accessToken = event.headers?.authorization?.replace("Bearer ", "");

  if (MOCK) {
    return { statusCode: 200, body: JSON.stringify([{ key: "Pitch-deck.pdf-8388608", files: mockFiles }]) };
  }

  if (!accessToken) {
    return { statusCode: 401, body: JSON.stringify({ message: "missing token" }) };
  }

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

  const map = new Map<string, any[]>();
  files.forEach((file) => {
    const key = `${file.name}-${file.size}`;
    const existing = map.get(key) || [];
    existing.push(file);
    map.set(key, existing);
  });

  const duplicates = Array.from(map.entries())
    .filter(([, group]) => group.length > 1)
    .map(([key, group]) => ({ key, files: group }));

  return { statusCode: 200, body: JSON.stringify(duplicates) };
};
