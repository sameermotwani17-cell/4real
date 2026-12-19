// In-memory store for the demo (requests, used nonces, verification log). Resets on restart.
import { keyPairFromSeed, randomSalt, sign, verify } from "./crypto";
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

/** The verifier server signs each request, so /verify works on any server instance (e.g. Vercel). */
const SERVER_KEY = keyPairFromSeed("verifier-server:" + (process.env.FOURREAL_SERVER_SEED ?? "demo"));

export function isGenuineRequest(r: VerificationRequest | undefined): r is VerificationRequest {
  if (!r?.server_signature) return false;
  const { server_signature, ...body } = r;
  return verify(body, server_signature, SERVER_KEY.publicKey);
}

export function createRequest(templateId: string): VerificationRequest {
  const t = getTemplate(templateId);
  const body: Omit<VerificationRequest, "server_signature"> = {
    request_id: "req_" + randomSalt().slice(0, 10),
    template_id: t.id,
    verifier_did: t.verifier_did,
    verifier_name: t.verifier_name,
    required_claims: t.requirements.map((r) => ({ id: r.id, label: r.label, label_ja: r.label_ja })),
    nonce: randomSalt(),
    created_at: new Date().toISOString(),
  };
  const req: VerificationRequest = { ...body, server_signature: sign(body, SERVER_KEY.privateKey) };
  store.requests.set(req.request_id, req);
  return req;
}
