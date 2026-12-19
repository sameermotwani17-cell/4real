import { NextResponse } from "next/server";
import { createRequest } from "@/lib/store";

export const dynamic = "force-dynamic";

/** POST /api/v1/verifications/request  { "template_id": "bank_account" } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  try {
    return NextResponse.json(createRequest(String(body.template_id ?? "bank_account")));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
