import { NextResponse } from "next/server";
import { env } from "@/app/lib/env";
import { StoreTokenPayload, StoredTokenResponse } from "@/app/lib/types";

const inMemoryTokens = new Map<string, StoredTokenResponse>();

export async function POST(request: Request) {
  const body = (await request.json()) as StoreTokenPayload;
  if (!body?.userId || !body?.refreshToken) {
    return NextResponse.json({ message: "Missing userId or refreshToken" }, { status: 400 });
  }

  if (env.mock) {
    const encryptedToken = Buffer.from(body.refreshToken).toString("base64");
    inMemoryTokens.set(body.userId, { refreshToken: body.refreshToken, encryptedToken });
    return NextResponse.json({ stored: true, encryptedToken });
  }

  // In real deployments, API Gateway will be called directly (NEXT_PUBLIC_API_BASE).
  // This route exists for local mock usage.
  const encryptedToken = Buffer.from(body.refreshToken).toString("base64");
  inMemoryTokens.set(body.userId, { refreshToken: body.refreshToken, encryptedToken });
  return NextResponse.json({ stored: true, encryptedToken });
}

export function getStoredToken(userId: string) {
  return inMemoryTokens.get(userId);
}
