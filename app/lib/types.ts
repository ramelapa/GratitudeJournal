export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

export interface DriveFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  modifiedTime: string;
  webViewLink?: string;
  owners?: string[];
}

export interface DriveScanResult {
  usedStorage: number;
  totalStorage: number;
  largestFiles: DriveFile[];
}

export interface DuplicateGroup {
  key: string;
  files: DriveFile[];
}

export interface DeleteRequest {
  fileIds: string[];
}

export interface StoreTokenPayload {
  userId: string;
  refreshToken: string;
}

export interface StoredTokenResponse {
  refreshToken?: string;
  encryptedToken?: string;
}
