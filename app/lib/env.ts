export const env = {
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
  googleRedirectUri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ?? "",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE ?? "",
  mock: (process.env.MOCK ?? "false").toLowerCase() === "true"
};

export const serverEnv = {
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI ?? "",
  encryptionKey: process.env.ENCRYPTION_KEY ?? "",
  dynamoTable: process.env.TOKENS_TABLE ?? "",
  mock: (process.env.MOCK ?? "false").toLowerCase() === "true"
};
