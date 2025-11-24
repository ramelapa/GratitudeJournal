import { NextResponse } from "next/server";
import { env } from "@/app/lib/env";
import { findDuplicates } from "@/app/lib/google/drive";

export async function GET(request: Request) {
  const accessToken = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!accessToken && !env.mock) {
    return NextResponse.json({ message: "Missing access token" }, { status: 401 });
  }
  const data = await findDuplicates(accessToken || "mock");
  return NextResponse.json(data);
}
