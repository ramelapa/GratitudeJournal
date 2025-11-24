import { env } from "@/app/lib/env";
import { mockFiles, mockScan } from "@/app/lib/mockData";
import { DriveFile, DriveScanResult, DuplicateGroup } from "@/app/lib/types";

async function fetchDriveFiles(accessToken: string): Promise<DriveFile[]> {
  if (env.mock) return mockFiles;

  const response = await fetch(
    "https://www.googleapis.com/drive/v3/files?fields=files(id,name,size,mimeType,modifiedTime,webViewLink,owners(emailAddress))&pageSize=500",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch files from Google Drive");
  }

  const data = await response.json();
  const files: DriveFile[] = (data.files || []).map((file: any) => ({
    id: file.id,
    name: file.name,
    size: Number(file.size || 0),
    mimeType: file.mimeType,
    modifiedTime: file.modifiedTime,
    webViewLink: file.webViewLink,
    owners: (file.owners || []).map((o: any) => o.emailAddress)
  }));
  return files;
}

export async function getDriveUsage(accessToken: string): Promise<DriveScanResult> {
  if (env.mock) return mockScan;

  const aboutResp = await fetch("https://www.googleapis.com/drive/v3/about?fields=storageQuota", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  const about = await aboutResp.json();
  const files = await fetchDriveFiles(accessToken);

  const largestFiles = [...files].sort((a, b) => b.size - a.size).slice(0, 20);

  return {
    usedStorage: Number(about.storageQuota?.usage || 0),
    totalStorage: Number(about.storageQuota?.limit || 0),
    largestFiles
  };
}

export async function findDuplicates(accessToken: string): Promise<DuplicateGroup[]> {
  const files = await fetchDriveFiles(accessToken);
  const map = new Map<string, DriveFile[]>();

  files.forEach((file) => {
    const key = `${file.name}-${file.size}`;
    const existing = map.get(key) || [];
    existing.push(file);
    map.set(key, existing);
  });

  return Array.from(map.entries())
    .filter(([, files]) => files.length > 1)
    .map(([key, files]) => ({ key, files }));
}

export async function simulateDelete(fileIds: string[]): Promise<{ deleted: string[] }> {
  if (env.mock) {
    console.info("[MOCK] delete called for", fileIds);
    return { deleted: fileIds };
  }
  // In MVP we do not actually delete—just log for observability.
  console.info("Simulated delete for", fileIds);
  return { deleted: fileIds };
}
