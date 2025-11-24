import { NextResponse } from "next/server";
import { getStoredToken } from "@/app/api/storeToken/route";
import { env, serverEnv } from "@/app/lib/env";
import { StoredTokenResponse, TokenResponse } from "@/app/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "demo-user";
  const token = getStoredToken(userId) as StoredTokenResponse | undefined;
  return NextResponse.json(token || {});
}

export async function POST(request: Request) {
  const body = await request.json();
  const code = body?.code;
  if (!code) {
    return NextResponse.json({ message: "code is required" }, { status: 400 });
  }

  if (env.mock) {
    const mock: TokenResponse = {
      access_token: "mock-access",
      refresh_token: "mock-refresh",
      expires_in: 3600,
      token_type: "Bearer"
    };
    return NextResponse.json(mock);
  }

  const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: serverEnv.googleClientId,
      client_secret: serverEnv.googleClientSecret,
      redirect_uri: serverEnv.googleRedirectUri,
      grant_type: "authorization_code"
    })
  });

  if (!tokenResp.ok) {
    const text = await tokenResp.text();
    return NextResponse.json({ message: text }, { status: tokenResp.status });
  }

  const token = (await tokenResp.json()) as TokenResponse;
  return NextResponse.json(token);
}
