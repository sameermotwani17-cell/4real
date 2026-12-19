import { describe, expect, it } from "vitest";
import { CHIP, initialWallet, residentRegistration, TRUSTED_ISSUERS, PERSONA } from "@/data/persona";
import { getTemplate } from "@/lib/templates";
import { buildPresentation, type VerificationRequest } from "@/lib/wallet";
import { evaluate } from "@/lib/verifier";
import { checkGaps } from "@/lib/gaps";
import { hijriToGregorian, toJapaneseEra } from "@/lib/translate/dates";
import { chooseKatakana, isValidKatakanaName } from "@/lib/translate/name";
import { formatJapaneseAddress } from "@/lib/translate/address";

const bank = getTemplate("bank_account");
const req = (t = bank): VerificationRequest => ({
  request_id: "req_test", template_id: t.id, verifier_did: t.verifier_did, verifier_name: t.verifier_name,
  required_claims: [], nonce: "nonce-" + Math.random(), created_at: new Date().toISOString(),
});
const ctx = () => ({ trusted: TRUSTED_ISSUERS, revoked: new Set<string>(), usedNonces: new Set<string>(), now: new Date("2026-12-19T12:00:00Z") });
const fullWallet = () => [...initialWallet(), residentRegistration()];
const opts = { katakana: PERSONA.nameKatakanaChecked, phone: PERSONA.phoneJapan };

describe("bank verification", () => {
  it("succeeds with a full wallet and fills the Japanese form", () => {
    const r = req();
    const res = evaluate(r, bank, buildPresentation(r, bank, fullWallet(), CHIP, opts), ctx());
    expect(res.errors).toEqual([]);
    expect(res.verification_status).toBe("SUCCESS");
    const f = Object.fromEntries(res.form.map((x) => [x.id, x]));
    expect(f.name_kana.value).toBe(PERSONA.nameKatakanaChecked);
    expect(f.dob.value).toBe("平成15年7月12日");
    expect(f.status.value).toContain("留学");
    expect(f.address.value).toContain("大分県別府市北浜");
    expect(f.phone.status).toBe("self-declared");
    expect(res.disclosed_claims.min_funds_met).toBe(true);
  });

  it("never shares fields that weren't asked for", () => {
    const r = req();
    const p = buildPresentation(r, bank, fullWallet(), CHIP, opts);
    const keys = p.items.flatMap((i) => i.disclosures.map((d) => d.key));
    for (const secret of ["id_number", "passport_no", "card_no", "monthly_rent_sar", "funds_at_least_jpy_1000000"]) {
      expect(keys).not.toContain(secret);
    }
  });

  it("rejects a one-field tamper", () => {
    const r = req();
    const p = buildPresentation(r, bank, fullWallet(), CHIP, { ...opts, tamper: { credType: "ResidenceCard", key: "status_of_residence", value: "Engineer" } });
    const res = evaluate(r, bank, p, ctx());
    expect(res.verification_status).toBe("REJECTED");
    expect(res.errors.join(" ")).toContain("status_of_residence");
  });

  it("rejects a replayed answer", () => {
    const r = req();
    const p = buildPresentation(r, bank, fullWallet(), CHIP, opts);
    const c = ctx();
    expect(evaluate(r, bank, p, c).verification_status).toBe("SUCCESS");
    c.usedNonces.add(r.nonce);
    expect(evaluate(r, bank, p, c).verification_status).toBe("REJECTED");
  });

  it("rejects an answer made for another request", () => {
    const r1 = req(), r2 = req();
    const p = buildPresentation(r1, bank, fullWallet(), CHIP, opts);
    expect(evaluate(r2, bank, p, ctx()).verification_status).toBe("REJECTED");
  });

  it("rejects an untrusted issuer", () => {
    const r = req();
    const p = buildPresentation(r, bank, fullWallet(), CHIP, opts);
    const c = { ...ctx(), trusted: {} };
    expect(evaluate(r, bank, p, c).verification_status).toBe("REJECTED");
  });

  it("is incomplete without the city hall card", () => {
    const r = req();
    const res = evaluate(r, bank, buildPresentation(r, bank, initialWallet(), CHIP, opts), ctx());
    expect(res.verification_status).toBe("INCOMPLETE");
  });

  it("rental works with rent history", () => {
    const rental = getTemplate("rental");
    const r = req(rental);
    const res = evaluate(r, rental, buildPresentation(r, rental, initialWallet(), CHIP, opts), ctx());
    expect(res.verification_status).toBe("SUCCESS");
    expect(res.disclosed_claims.rent_on_time_ratio).toBe("24/24");
  });
});

describe("gap check", () => {
  it("finds the missing address and My Number before city hall", () => {
    const g = checkGaps(bank, initialWallet(), { phone: PERSONA.phoneJapan });
    expect(g.missing.map((m) => m.requirement.id).sort()).toEqual(["address", "my_number"]);
    expect(g.missing[0].hints.length).toBeGreaterThan(0);
  });
  it("is complete after city hall", () => {
    expect(checkGaps(bank, fullWallet(), { phone: PERSONA.phoneJapan }).missing).toEqual([]);
  });
  it("accepts the passport as an alternative for the name", () => {
    const noResidence = fullWallet().filter((w) => w.credential.type !== "ResidenceCard");
    const g = checkGaps(bank, noResidence, { phone: "x" });
    expect(g.items.find((i) => i.requirement.id === "name_latin")!.status).toBe("ready");
  });
});

describe("translation", () => {
  it("converts Hijri to Gregorian and Japanese era", () => {
    expect(hijriToGregorian("1424-05-12")).toBe("2003-07-12");
    expect(hijriToGregorian("1445-09-01")).toBe("2024-03-11");
    expect(toJapaneseEra("2003-07-12")).toBe("平成15年7月12日");
    expect(toJapaneseEra("2020-05-01")).toBe("令和2年5月1日");
  });
  it("validates katakana and falls back", () => {
    expect(isValidKatakanaName("アルハルビー　ヌーラ")).toBe(true);
    expect(isValidKatakanaName("Noura")).toBe(false);
    expect(isValidKatakanaName("ア".repeat(41))).toBe(false);
    expect(chooseKatakana("アルハルビー ヌーラ", "X").value).toBe("アルハルビー　ヌーラ");
    expect(chooseKatakana("Sorry, I can't", "チェック").source).toBe("checked");
  });
  it("orders a Japanese address big to small", () => {
    expect(formatJapaneseAddress({ building: "201", chome: "1丁目", city: "別府市", prefecture: "大分県" })).toBe("大分県別府市1丁目201");
  });
});

describe("copilot request check", () => {
  it("rejects an unknown or missing task", async () => {
    const { validateCopilotRequest } = await import("@/lib/copilot");
    expect(validateCopilotRequest({})).toMatch(/task must be one of/);
    expect(validateCopilotRequest({ task: "hack" as never })).toMatch(/task must be one of/);
    expect(validateCopilotRequest({ task: "local_tip" })).toBeNull();
  });
  it("rejects a name request with no input", async () => {
    const { validateCopilotRequest } = await import("@/lib/copilot");
    expect(validateCopilotRequest({ task: "transliterate_name" })).toMatch(/needs input/);
    expect(validateCopilotRequest({ task: "transliterate_name", input: { checked: PERSONA.nameKatakanaChecked } })).toBeNull();
  });
});

describe("chip 3D model", () => {
  it("matches the spec: 85.6 × 54.0 × 2.2 mm, five layers, 16 magnets", async () => {
    const THREE = await import("three");
    const { buildChip, makeMaterials } = await import("@/components/chip/build");
    const layers = buildChip(makeMaterials());
    const g = new THREE.Group(); layers.forEach((l) => g.add(l.group)); g.updateMatrixWorld(true);
    const shell = new THREE.Box3();
    g.traverse((o) => { if (o.name === "back-plate" || o.name === "front-shell") shell.expandByObject(o); });
    const size = shell.getSize(new THREE.Vector3());
    expect(+size.x.toFixed(2)).toBe(85.6);
    expect(+size.z.toFixed(2)).toBe(54);
    expect(+size.y.toFixed(2)).toBe(2.2);
    expect(layers.map((l) => l.id)).toEqual(["back", "inlay", "ferrite", "magnets", "front"]);
    let magnets = 0; g.traverse((o) => { if (/^magnet-\d+$/.test(o.name)) magnets++; });
    expect(magnets).toBe(16);
  });
});

describe("chip brand marks", () => {
  it("match public/brand/4r.svg and reverse.svg", async () => {
    const { readFileSync } = await import("node:fs");
    const { SYMBOL, WORDMARK } = await import("@/components/chip/brand-paths");
    const paths = (f: string) => [...readFileSync(f, "utf8").matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
    expect([SYMBOL.d]).toEqual(paths("public/brand/4r.svg"));
    expect(WORDMARK.d).toEqual(paths("public/brand/reverse.svg"));
  });
});

describe("gap advice check", () => {
  it("rejects improvised bank advice and keeps rule-pack advice", async () => {
    const { gapAdviceFollowsRules } = await import("@/lib/copilot");
    const missing = ["Registered Japanese address", "My Number registered"];
    const bad = "First, get a temporary address or use a friend's address. Then go to Japan Post Bank and say: 「日本郵便銀行に開設したいです。住所は登録済みです。」";
    const good = "Go to Beppu City Hall first and say: 「転入届を出したいです」(Tennyū-todoke o dashitai desu).";
    expect(gapAdviceFollowsRules(bad, missing)).toBe(false);
    expect(gapAdviceFollowsRules(good, missing)).toBe(true);
    expect(gapAdviceFollowsRules("Anything", ["Japanese phone number"])).toBe(true);
  });
  it("falls back to the checked answer, labelled, when the live model improvises", async () => {
    const { vi } = await import("vitest");
    const { runCopilot } = await import("@/lib/copilot");
    vi.stubGlobal("fetch", async (url: string) => new Response(JSON.stringify(
      String(url).endsWith("/api/tags") ? { models: [{ name: "4real-japan:latest" }] }
        : { message: { role: "assistant", content: "Use a friend's address until your chip is replaced." } })));
    try {
      const r = await runCopilot({ task: "gap_advice", template_id: "bank_account", missing: ["Registered Japanese address"] });
      expect(r.source).toBe("saved");
      expect(r.model).toBe("4real-japan");
      expect(r.answer).toContain("転入届");
    } finally { vi.unstubAllGlobals(); }
  });
});
