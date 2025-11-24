"use client";

import { env } from "@/app/lib/env";

const scopes = ["https://www.googleapis.com/auth/drive.metadata.readonly"];

function generateCodeVerifier(length = 64) {
  const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  let verifier = "";
  for (let i = 0; i < length; i++) {
    verifier += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return verifier;
}

async function generateCodeChallenge(verifier: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  const base64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return base64;
}

export async function initiateOAuth() {
  if (env.mock) {
    // In mock mode we simply forward to dashboard without leaving the app.
    window.location.href = "/dashboard";
    return;
  }

  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);
  localStorage.setItem("cc_pkce_verifier", verifier);

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri || `${window.location.origin}/dashboard`,
    response_type: "code",
    scope: scopes.join(" "),
    access_type: "offline",
    prompt: "consent",
    code_challenge: challenge,
    code_challenge_method: "S256"
  });

  window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeAuthCode(code: string) {
  if (env.mock) {
    return {
      access_token: "mock-access",
      refresh_token: "mock-refresh",
      expires_in: 3600,
      token_type: "Bearer"
    };
  }

  const verifier = localStorage.getItem("cc_pkce_verifier");
  const body = new URLSearchParams({
    code,
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri || `${window.location.origin}/dashboard`,
    grant_type: "authorization_code",
    code_verifier: verifier || ""
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  if (!response.ok) {
    throw new Error("Failed to exchange auth code");
  }

  return response.json();
}
