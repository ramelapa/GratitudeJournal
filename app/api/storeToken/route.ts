import { NextResponse } from "next/server";
import { env } from "@/app/lib/env";
import { StoreTokenPayload } from "@/app/lib/types";

const inMemoryTokens = new Map<string, string>();

export async function POST(request: Request) {
  const body = (await request.json()) as StoreTokenPayload;
  if (!body?.userId || !body?.encryptedToken) {
    return NextResponse.json({ message: "Missing userId or encryptedToken" }, { status: 400 });
  }

  if (env.mock) {
    inMemoryTokens.set(body.userId, body.encryptedToken);
    return NextResponse.json({ stored: true });
  }

  // In real deployments, API Gateway will be called directly (NEXT_PUBLIC_API_BASE).
  // This route exists for local mock usage.
  inMemoryTokens.set(body.userId, body.encryptedToken);
  return NextResponse.json({ stored: true });
}

export function getStoredToken(userId: string) {
  return inMemoryTokens.get(userId);
}
