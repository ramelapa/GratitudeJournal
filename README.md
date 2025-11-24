# CloudCleanr

CloudCleanr is an MVP web app that connects to Google Drive via OAuth2 + PKCE, scans storage, surfaces the largest files and duplicate files, and simulates deletes through a serverless backend (API Gateway + Lambda + DynamoDB) deployed with AWS CDK.

## Features
- Modern Next.js 14 (App Router) + Tailwind UI
- Google OAuth2 PKCE client-side flow
- Refresh token encrypted and stored in DynamoDB
- Dashboard with storage usage, largest 20 files, duplicate detection (name + size), and simulated delete
- Mock mode (`MOCK=true`) to run fully locally without AWS/Google
- AWS CDK stack that provisions DynamoDB, API Gateway routes, and Lambda functions

## Getting Started (local mock)
1. Install dependencies
   ```bash
   npm install
   ```
2. Copy env template
   ```bash
   cp .env.local.example .env.local
   ```
3. Enable mock mode (default in example) and run
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` and click **Connect Google Drive** or go directly to `/dashboard` to see mock data.

## Real Google OAuth
1. Create a Google Cloud OAuth2 client (Web application). Add redirect URI: `http://localhost:3000/dashboard`.
2. Update `.env.local` with `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
3. Set `MOCK=false` and start the app. After signing in, the dashboard will exchange the authorization code for tokens and store the refresh token via the `/storeToken` Lambda/API route.

## AWS Deployment (CDK)
1. Set `ENCRYPTION_KEY` to a 64-char hex string and `TOKENS_TABLE` name in your environment.
2. Bootstrap CDK if needed: `npx cdk bootstrap`.
3. Deploy stack: `npm run cdk -- deploy` (uses `aws/cdk/bin/cdk.ts`).
4. Outputs include the API Gateway base URL and DynamoDB table name. Configure `NEXT_PUBLIC_API_BASE` to point to the API URL in production so the Next.js client calls API Gateway directly.

## Backend Endpoints
- `POST /storeToken` – encrypt and persist refresh token (PK: userId)
- `GET /getToken` – retrieve and decrypt stored token
- `GET /scan` – return storage quota and largest 20 files (size desc)
- `GET /duplicates` – group duplicate files by name + size
- `POST /delete` – simulate deletion (logs only)

## Project Structure
```
app/                # Next.js app router pages, API routes, components
aws/lambdas/        # Lambda handlers for API Gateway
aws/cdk/            # CDK app + stack
styles/             # Tailwind entry
```

## Testing
- `npm run lint` – lint the Next.js app
- `npm run dev` – run local dev server in mock mode by default

## Notes
- The MVP never performs real deletes; `/delete` only logs.
- Mock mode bypasses Google and DynamoDB to keep local iteration fast.
- Encryption uses AES-256-GCM; ensure `ENCRYPTION_KEY` is a 64-hex string.
