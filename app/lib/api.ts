import { env } from "@/app/lib/env";
import { DeleteRequest, DriveScanResult, DuplicateGroup, StoreTokenPayload, TokenResponse } from "@/app/lib/types";

async function proxy(path: string, init?: RequestInit) {
  const base = env.apiBaseUrl || "";
  const url = base ? `${base}${path}` : path;
  const response = await fetch(url, init);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }
  return response.json();
}

export async function saveToken(payload: StoreTokenPayload) {
  return proxy("/api/storeToken", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" }
  });
}

export async function readToken(userId: string): Promise<{ encryptedToken?: string }> {
  return proxy(`/api/getToken?userId=${encodeURIComponent(userId)}`);
}

export async function requestScan(accessToken: string): Promise<DriveScanResult> {
  return proxy(`/api/scan`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
}

export async function requestDuplicates(accessToken: string): Promise<DuplicateGroup[]> {
  return proxy(`/api/duplicates`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
}

export async function requestDelete(accessToken: string, payload: DeleteRequest) {
  return proxy(`/api/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`
    },
    body: JSON.stringify(payload)
  });
}

export async function exchangeAuthorizationCode(code: string): Promise<TokenResponse> {
  return proxy(`/api/getToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  });
}
