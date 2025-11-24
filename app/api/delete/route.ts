import { NextResponse } from "next/server";
import { simulateDelete } from "@/app/lib/google/drive";
import { DeleteRequest } from "@/app/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as DeleteRequest;
  const result = await simulateDelete(body.fileIds || []);
  return NextResponse.json(result);
}
