import { NextResponse } from "next/server";
import { runCopilot, validateCopilotRequest } from "@/lib/copilot";

export const dynamic = "force-dynamic";

/** POST /api/v1/copilot  — asks the local model (Ollama on this computer). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const error = validateCopilotRequest(body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json(await runCopilot(body));
}
