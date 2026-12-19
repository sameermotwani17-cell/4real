import { NextResponse } from "next/server";
import { runCopilot } from "@/lib/copilot";

export const dynamic = "force-dynamic";

/** POST /api/v1/copilot  — asks the local model (Ollama on this computer). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json(await runCopilot(body));
}
