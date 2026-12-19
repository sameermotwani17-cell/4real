// The phone side: pick exactly the fields a request needs and sign the answer with the chip.
import type { KeyPair } from "./crypto";
import { claimsOf, signPresentation, type Presentation, type Rendering, type StoredCredential } from "./credentials";
import { optionSatisfied } from "./gaps";
import type { Template } from "./templates";
import { hijriToGregorian, toJapaneseEra } from "./translate/dates";

export interface VerificationRequest {
  request_id: string;
  template_id: string;
  verifier_did: string;
  verifier_name: string;
  required_claims: { id: string; label: string; label_ja: string }[];
  nonce: string;
  created_at: string;
  /** Signed by the verifier server, so any server instance can check it. */
  server_signature?: string;
}

export interface ShareItem {
  requirementId: string;
  label: string;
  from: string;
  issuer: string;
  kind: "signed" | "ai" | "derived" | "self" | "missing";
}

export interface PlanResult {
  plan: { credId: string; keys: Set<string> }[];
  renderings: Rendering[];
  self: Record<string, string>;
  shareList: ShareItem[];
}

export function planDisclosure(
  t: Template,
  wallet: StoredCredential[],
  opts: { katakana?: string; phone?: string } = {},
): PlanResult {
  const self: Record<string, string> = {};
  if (opts.phone) self.phone = opts.phone;
  const plan = new Map<string, Set<string>>();
  const renderings: Rendering[] = [];
  const shareList: ShareItem[] = [];
  const add = (credId: string, keys: string[]) => {
    const s = plan.get(credId) ?? new Set<string>();
    keys.forEach((k) => s.add(k));
    plan.set(credId, s);
  };

  for (const r of t.requirements) {
    const opt = r.options.find((o) => optionSatisfied(o, wallet, self));
    if (!opt) {
      shareList.push({ requirementId: r.id, label: r.label, from: "Not on your chip", issuer: "", kind: "missing" });
      continue;
    }
    if (opt.kind === "self") {
      shareList.push({ requirementId: r.id, label: r.label, from: "Typed by you", issuer: "", kind: "self" });
      continue;
    }
    const sc = wallet.find((w) => w.credential.type === opt.credType)!;
    const c = sc.credential;
    if (opt.kind === "field") {
      add(c.id, opt.keys);
      shareList.push({ requirementId: r.id, label: r.label, from: c.title, issuer: c.issuer.name, kind: "signed" });
    } else if (opt.kind === "era-date") {
      add(c.id, [opt.key]);
      const v = String(claimsOf(sc)[opt.key]);
      const iso = opt.key === "dob_hijri" ? hijriToGregorian(v) : v;
      renderings.push({ key: "dob_era", value: toJapaneseEra(iso), source_credential: c.id, source_key: opt.key, method: "deterministic" });
      shareList.push({ requirementId: r.id, label: r.label, from: c.title, issuer: c.issuer.name, kind: "derived" });
    } else if (opt.kind === "katakana") {
      const srcKey = c.type === "NationalID" ? "name_ar" : "surname_latin";
      add(c.id, c.type === "NationalID" ? ["name_ar"] : ["surname_latin", "given_latin"]);
      if (opts.katakana) {
        renderings.push({ key: "name_kana", value: opts.katakana, source_credential: c.id, source_key: srcKey, method: "ai-transliteration-user-confirmed" });
      }
      shareList.push({ requirementId: r.id, label: r.label, from: c.title, issuer: c.issuer.name, kind: "ai" });
    }
  }
  return { plan: [...plan].map(([credId, keys]) => ({ credId, keys })), renderings, self, shareList };
}

/** Tamper demo: change one character in a field after the issuer signed it. */
export type Tamper = { credType: string; key: string; value: string } | null;

export function buildPresentation(
  req: VerificationRequest,
  t: Template,
  wallet: StoredCredential[],
  chip: KeyPair,
  opts: { katakana?: string; phone?: string; tamper?: Tamper } = {},
): Presentation {
  const { plan, renderings, self } = planDisclosure(t, wallet, opts);
  const items = plan.map(({ credId, keys }) => {
    const sc = wallet.find((w) => w.credential.id === credId)!;
    let disclosures = sc.disclosures.filter((d) => keys.has(d.key));
    const tm = opts.tamper;
    if (tm && sc.credential.type === tm.credType) {
      disclosures = disclosures.map((d) => (d.key === tm.key ? { ...d, value: tm.value } : d));
    }
    return { credential: sc.credential, disclosures };
  });
  return signPresentation(
    { request_id: req.request_id, nonce: req.nonce, verifier_did: req.verifier_did, holder_did: chip.did, items, renderings, self_declared: self },
    chip,
  );
}
