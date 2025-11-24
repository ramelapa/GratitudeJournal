import { env } from "@/app/lib/env";
import {
  DeleteRequest,
  DriveScanResult,
  DuplicateGroup,
  StoreTokenPayload,
  StoredTokenResponse,
  TokenResponse
} from "@/app/lib/types";

async function proxy(path: string, init?: RequestInit) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = env.apiBaseUrl ? `${env.apiBaseUrl}${normalizedPath}` : `/api${normalizedPath}`;
  const response = await fetch(url, init);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }
  return response.json();
}

export async function saveToken(payload: StoreTokenPayload) {
  return proxy("/storeToken", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" }
  });
}

export async function readToken(userId: string): Promise<StoredTokenResponse> {
  return proxy(`/getToken?userId=${encodeURIComponent(userId)}`);
}

export async function requestScan(accessToken: string): Promise<DriveScanResult> {
  return proxy(`/scan`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
}

export async function requestDuplicates(accessToken: string): Promise<DuplicateGroup[]> {
  return proxy(`/duplicates`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
}

export async function requestDelete(accessToken: string, payload: DeleteRequest) {
  return proxy(`/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`
    },
    body: JSON.stringify(payload)
  });
}

export async function exchangeAuthorizationCode(code: string): Promise<TokenResponse> {
  return proxy(`/getToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  });
}
