import { NextResponse } from "next/server";
import { isGenuineRequest, store } from "@/lib/store";
import { getTemplate } from "@/lib/templates";
import { evaluate } from "@/lib/verifier";
import { TRUSTED_ISSUERS } from "@/data/persona";
import type { Presentation } from "@/lib/credentials";

export const dynamic = "force-dynamic";

/** POST /api/v1/verifications/verify  { "presentation": { ... }, "request": { ...the signed request } } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const p = body.presentation as Presentation | undefined;
  if (!p?.request_id) return NextResponse.json({ error: "Missing presentation" }, { status: 400 });
  // Use the stored request, or the signed copy the caller sends back (serverless: another instance made it).
  const sent = body.request?.request_id === p.request_id && isGenuineRequest(body.request) ? body.request : undefined;
  const request = store.requests.get(p.request_id) ?? sent;
  if (!request) return NextResponse.json({ error: "Unknown or expired request_id" }, { status: 404 });
  const t = getTemplate(request.template_id);
  const result = evaluate(request, t, p, { trusted: TRUSTED_ISSUERS, revoked: store.revoked, usedNonces: store.usedNonces });
  store.usedNonces.add(request.nonce);
  store.log.unshift({
    request_id: request.request_id,
    template_id: t.id,
    verifier_name: t.verifier_name,
    status: result.verification_status,
    summary: result.form.map((f) => ({ label: f.label, status: f.status })),
    bytes_received: result.bytes_received,
    at: result.verified_at,
  });
  store.log.splice(50);
  return NextResponse.json(result);
}
