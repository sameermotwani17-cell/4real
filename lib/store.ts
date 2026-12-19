// In-memory store for the demo (requests, used nonces, verification log). Resets on restart.
import { randomSalt } from "./crypto";
import { getTemplate } from "./templates";
import type { VerificationRequest } from "./wallet";
import type { VerifyResult } from "./verifier";

export interface LogEntry {
  request_id: string;
  template_id: string;
  verifier_name: string;
  status: VerifyResult["verification_status"];
  summary: { label: string; status: string }[];
  bytes_received: number;
  at: string;
}

interface Store {
  requests: Map<string, VerificationRequest>;
  usedNonces: Set<string>;
  revoked: Set<string>;
  log: LogEntry[];
}

const g = globalThis as unknown as { __4realStore?: Store };
export const store: Store = (g.__4realStore ??= { requests: new Map(), usedNonces: new Set(), revoked: new Set(), log: [] });

export function createRequest(templateId: string): VerificationRequest {
  const t = getTemplate(templateId);
  const req: VerificationRequest = {
    request_id: "req_" + randomSalt().slice(0, 10),
    template_id: t.id,
    verifier_did: t.verifier_did,
    verifier_name: t.verifier_name,
    required_claims: t.requirements.map((r) => ({ id: r.id, label: r.label, label_ja: r.label_ja })),
    nonce: randomSalt(),
    created_at: new Date().toISOString(),
  };
  store.requests.set(req.request_id, req);
  return req;
}
