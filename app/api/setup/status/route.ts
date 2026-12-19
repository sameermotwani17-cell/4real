import { NextResponse } from "next/server";
import { BASE_MODEL, MODEL, ollamaStatus } from "@/lib/ollama";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ...(await ollamaStatus()), model: MODEL, baseModel: BASE_MODEL });
}
