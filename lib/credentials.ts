// SD-JWT-style credentials: the issuer signs salted digests of each field,
// so the holder can reveal only the fields a verifier asks for.
import { canonical, digest, keyPairFromSeed, publicKeyFromDid, randomSalt, sign, verify, type KeyPair } from "./crypto";

export type ClaimValue = string | number | boolean | Record<string, string>;

export interface Disclosure {
  salt: string;
  key: string;
  value: ClaimValue;
}

export interface IssuerInfo {
  did: string;
  name: string;
  country: string; // flag emoji
}

/** What the issuer signs. Holds digests only, never the values. */
export interface Credential {
  id: string;
  type: string;
  title: string;
  issuer: IssuerInfo;
  subject_did: string;
  issued_at: string;
  expires_at: string;
  digests: string[];
  signature: string;
}

/** What the chip stores: the signed credential plus the private disclosures. */
export interface StoredCredential {
  credential: Credential;
  disclosures: Disclosure[];
}

export function disclosureDigest(d: Disclosure): string {
  return digest(canonical([d.salt, d.key, d.value]));
}

export function unsignedPart(c: Credential): Omit<Credential, "signature"> {
  const { signature: _sig, ...rest } = c;
  return rest;
}

export function issueCredential(opts: {
  issuer: KeyPair;
  issuerInfo: Omit<IssuerInfo, "did">;
  id: string;
  type: string;
  title: string;
  subjectDid: string;
  claims: Record<string, ClaimValue>;
  issuedAt: string;
  expiresAt: string;
  salt?: (key: string) => string;
}): StoredCredential {
  const disclosures: Disclosure[] = Object.entries(opts.claims).map(([key, value]) => ({
    salt: opts.salt ? opts.salt(key) : randomSalt(),
    key,
    value,
  }));
  const body: Omit<Credential, "signature"> = {
    id: opts.id,
    type: opts.type,
    title: opts.title,
    issuer: { ...opts.issuerInfo, did: opts.issuer.did },
    subject_did: opts.subjectDid,
    issued_at: opts.issuedAt,
    expires_at: opts.expiresAt,
    digests: disclosures.map(disclosureDigest).sort(),
  };
  return { credential: { ...body, signature: sign(body, opts.issuer.privateKey) }, disclosures };
}

export function claimsOf(sc: StoredCredential): Record<string, ClaimValue> {
  return Object.fromEntries(sc.disclosures.map((d) => [d.key, d.value]));
}

// ---------- Presentations ----------

export interface PresentedItem {
  credential: Credential;
  disclosures: Disclosure[];
}

/** Values made on the device for the local format (e.g. katakana). Not signed by an issuer. */
export interface Rendering {
  key: string;
  value: string;
  source_credential: string;
  source_key: string;
  method: "ai-transliteration-user-confirmed" | "deterministic";
}

export interface Presentation {
  request_id: string;
  nonce: string;
  verifier_did: string;
  holder_did: string;
  items: PresentedItem[];
  renderings: Rendering[];
  self_declared: Record<string, string>;
  holder_signature: string;
}

export function presentationPayload(p: Omit<Presentation, "holder_signature">) {
  return {
    request_id: p.request_id,
    nonce: p.nonce,
    verifier_did: p.verifier_did,
    holder_did: p.holder_did,
    items: p.items,
    renderings: p.renderings,
    self_declared: p.self_declared,
  };
}

export function signPresentation(p: Omit<Presentation, "holder_signature">, chip: KeyPair): Presentation {
  return { ...p, holder_signature: sign(presentationPayload(p), chip.privateKey) };
}

export interface ItemCheck {
  credential_id: string;
  title: string;
  issuer: string;
  ok: boolean;
  reason?: string;
}

export function checkPresentationSignatures(
  p: Presentation,
  trustedIssuers: Record<string, IssuerInfo>,
  revoked: Set<string>,
  now: Date,
): { ok: boolean; errors: string[]; items: ItemCheck[] } {
  const errors: string[] = [];
  const items: ItemCheck[] = [];

  let holderKey: Uint8Array | null = null;
  try {
    holderKey = publicKeyFromDid(p.holder_did);
  } catch {
    errors.push("Unknown chip key.");
  }
  if (holderKey && !verify(presentationPayload(p), p.holder_signature, holderKey)) {
    errors.push("The chip's signature over this request doesn't match. The answer was changed or made for another request.");
  }

  for (const item of p.items) {
    const c = item.credential;
    const check: ItemCheck = { credential_id: c.id, title: c.title, issuer: c.issuer.name, ok: true };
    const fail = (reason: string) => {
      check.ok = false;
      check.reason = check.reason ?? reason;
      errors.push(`${c.title}: ${reason}`);
    };
    const trusted = trustedIssuers[c.issuer.did];
    if (!trusted) fail("Issuer is not in the trusted issuer registry.");
    if (!verify(unsignedPart(c), c.signature, publicKeyFromDid(c.issuer.did))) fail("Issuer signature is invalid.");
    if (c.subject_did !== p.holder_did) fail("Credential belongs to a different chip.");
    if (new Date(c.expires_at) < now) fail("Credential has expired.");
    if (revoked.has(c.id)) fail("Credential was revoked by its issuer.");
    for (const d of item.disclosures) {
      if (!c.digests.includes(disclosureDigest(d))) {
        fail(`Field "${d.key}" doesn't match what the issuer signed (it was changed after signing).`);
      }
    }
    items.push(check);
  }
  return { ok: errors.length === 0, errors, items };
}
