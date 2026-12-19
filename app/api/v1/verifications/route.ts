import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

/** GET /api/v1/verifications  — the institution's log: yes/no results only, no documents. */
export async function GET() {
  return NextResponse.json({ verifications: store.log, documents_stored: 0 });
}
