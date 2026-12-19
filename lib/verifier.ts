// The institution side: check signatures and turn the answer into a filled Japanese form.
import { checkPresentationSignatures, type ItemCheck, type Presentation } from "./credentials";
import { byteLength } from "./crypto";
import type { Template } from "./templates";
import type { VerificationRequest } from "./wallet";
import { hijriToGregorian, toJapaneseEra } from "./translate/dates";
import { formatJapaneseAddress } from "./translate/address";
import { nationalityToJapanese, statusToJapanese } from "./translate/status";
import { isValidKatakanaName } from "./translate/name";

export type FieldStatus = "verified" | "ai-confirmed" | "self-declared" | "missing" | "failed";

export interface FormField {
  id: string;
  label_ja: string;
  label: string;
  value: string;
  status: FieldStatus;
  note?: string;
}

export interface VerifyResult {
  protocol: "4REAL-SD-v1";
  request_id: string;
  verification_status: "SUCCESS" | "REJECTED" | "INCOMPLETE";
  cloud_bytes_uploaded: 0;
  raw_documents_exposed: false;
  bytes_received: number;
  issuer_signatures: ItemCheck[];
  errors: string[];
  form: FormField[];
  disclosed_claims: Record<string, string | boolean>;
  verified_at: string;
}

export function evaluate(
  req: VerificationRequest,
  t: Template,
  p: Presentation,
  ctx: { trusted: Parameters<typeof checkPresentationSignatures>[1]; revoked: Set<string>; usedNonces: Set<string>; now?: Date },
): VerifyResult {
  const now = ctx.now ?? new Date();
  const errors: string[] = [];
  if (p.request_id !== req.request_id || p.nonce !== req.nonce || p.verifier_did !== req.verifier_did) {
    errors.push("This answer was made for a different request.");
  }
  if (ctx.usedNonces.has(req.nonce)) errors.push("This request was already answered once (replay blocked).");
  const sig = checkPresentationSignatures(p, ctx.trusted, ctx.revoked, now);
  errors.push(...sig.errors);

  const claims = new Map<string, { value: unknown; ok: boolean; type: string }>();
  for (const item of p.items) {
    const ok = sig.items.find((i) => i.credential_id === item.credential.id)?.ok ?? false;
    for (const d of item.disclosures) claims.set(`${item.credential.type}.${d.key}`, { value: d.value, ok, type: item.credential.type });
  }
  const get = (k: string) => claims.get(k);
  const rendering = (k: string) => p.renderings.find((r) => r.key === k);

  const form: FormField[] = [];
  const disclosed: Record<string, string | boolean> = {};
  const push = (f: FormField) => form.push(f);

  for (const r of t.requirements) {
    const base = { id: r.id, label_ja: r.label_ja, label: r.label };
    const st = (ok: boolean): FieldStatus => (ok ? "verified" : "failed");
    switch (r.id) {
      case "name_latin": {
        const a = get("ResidenceCard.name_latin");
        const s = get("Passport.surname_latin"), g = get("Passport.given_latin");
        if (a) push({ ...base, value: String(a.value), status: st(a.ok) });
        else if (s && g) push({ ...base, value: `${s.value} ${g.value}`, status: st(s.ok && g.ok) });
        else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "name_kana": {
        const k = rendering("name_kana");
        const src = k && get(`${k.source_credential.includes("passport") ? "Passport" : "NationalID"}.${k.source_key}`);
        if (k && isValidKatakanaName(k.value)) {
          push({ ...base, value: k.value, status: src && !src.ok ? "failed" : "ai-confirmed", note: src ? `From signed name: ${String(src.value)}` : undefined });
          disclosed.applicant_full_kana = k.value;
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "dob": {
        const h = get("NationalID.dob_hijri"), gd = get("Passport.dob_gregorian");
        const src = h ?? gd;
        if (src) {
          const iso = h ? hijriToGregorian(String(h.value)) : String(gd!.value);
          const era = toJapaneseEra(iso);
          const claimed = rendering("dob_era")?.value;
          const matches = !claimed || claimed === era;
          push({ ...base, value: era, status: src.ok && matches ? "verified" : "failed", note: h ? `Signed as ${h.value} AH (Hijri) → ${iso}` : undefined });
          if (!matches) errors.push("Date of birth conversion doesn't match the signed date.");
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "nationality": {
        const n = get("ResidenceCard.nationality") ?? get("Passport.nationality");
        n ? push({ ...base, value: nationalityToJapanese(String(n.value)), status: st(n.ok) }) : push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "status": {
        const s = get("ResidenceCard.status_of_residence"), e = get("ResidenceCard.stay_expires");
        if (s && e) {
          const valid = new Date(String(e.value)) > now;
          push({ ...base, value: `${statusToJapanese(String(s.value))}（${String(e.value)}まで）`, status: s.ok && e.ok && valid ? "verified" : "failed" });
          disclosed.visa_valid = s.ok && e.ok && valid;
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "address": {
        const a = get("ResidentRegistration.address_jp"), pc = get("ResidentRegistration.postal_code");
        if (a) {
          push({ ...base, value: `〒${pc?.value ?? ""} ${formatJapaneseAddress(a.value as Record<string, string>)}`, status: st(a.ok) });
          disclosed.residence_verified = a.ok;
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "my_number": {
        const m = get("ResidentRegistration.my_number_registered");
        m ? push({ ...base, value: m.value === true ? "登録済み（番号は非開示）" : "未登録", status: st(m.ok && m.value === true) }) : push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "phone": {
        const ph = p.self_declared.phone;
        ph ? push({ ...base, value: ph, status: "self-declared", note: "Typed by the customer, not verified" }) : push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "funds": {
        const f = get("FundsProof.funds_at_least_jpy_500000"), d = get("FundsProof.as_of");
        if (f) {
          push({ ...base, value: f.value === true ? `¥500,000以上（${d?.value ?? ""}時点・金額は非開示）` : "条件未達", status: st(f.ok && f.value === true) });
          disclosed.min_funds_met = f.ok && f.value === true;
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
      case "rent": {
        const rr = get("RentHistory.rent_on_time"), lp = get("RentHistory.lease_period");
        if (rr) {
          push({ ...base, value: `${rr.value} 期日内支払い（${lp?.value ?? ""}）`, status: st(rr.ok) });
          disclosed.rent_on_time_ratio = String(rr.value);
        } else push({ ...base, value: "—", status: "missing" });
        break;
      }
    }
  }

  const anyFailed = errors.length > 0 || form.some((f) => f.status === "failed");
  const anyMissing = form.some((f) => f.status === "missing");
  return {
    protocol: "4REAL-SD-v1",
    request_id: req.request_id,
    verification_status: anyFailed ? "REJECTED" : anyMissing ? "INCOMPLETE" : "SUCCESS",
    cloud_bytes_uploaded: 0,
    raw_documents_exposed: false,
    bytes_received: byteLength(p),
    issuer_signatures: sig.items,
    errors,
    form,
    disclosed_claims: disclosed,
    verified_at: now.toISOString(),
  };
}
