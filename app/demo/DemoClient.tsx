"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { PassportView, CredentialCard } from "@/components/PassportView";
import { Checklist } from "@/components/Checklist";
import { AiAnswer } from "@/components/AiAnswer";
import { AiBadge, OnlineBadge } from "@/components/AiBadge";
import { CHIP, PERSONA } from "@/data/persona";
import { getTemplate } from "@/lib/templates";
import { checkGaps } from "@/lib/gaps";
import { buildPresentation, planDisclosure, type Tamper, type VerificationRequest } from "@/lib/wallet";
import { claimsOf, type StoredCredential } from "@/lib/credentials";
import type { CopilotResponse } from "@/lib/copilot";
import type { VerifyResult, FieldStatus } from "@/lib/verifier";
import { hijriDisplayArabic, hijriToGregorian, toJapaneseEra } from "@/lib/translate/dates";
import { formatJapaneseAddress } from "@/lib/translate/address";
import { nationalityToJapanese, statusToJapanese } from "@/lib/translate/status";

type Scene = 1 | 2 | 3 | 4;
const SCENES: [Scene, string][] = [[1, "01 Tap"], [2, "02 Translate"], [3, "03 Belong"], [4, "Recap"]];
const SELF = { phone: PERSONA.phoneJapan };
const TAMPER: Tamper = { credType: "ResidenceCard", key: "status_of_residence", value: "Engineer" };

const statusPill = (s: FieldStatus) =>
  s === "verified" ? <span className="pill ok">✓ Signed</span>
  : s === "ai-confirmed" ? <span className="pill ai">✓ AI · you confirmed</span>
  : s === "self-declared" ? <span className="pill declared">✎ Self-declared</span>
  : s === "missing" ? <span className="pill warn">◇ Missing</span>
  : <span className="pill bad">× Failed</span>;

function ResultBanner({ r, okText }: { r: VerifyResult; okText: string }) {
  if (r.verification_status === "SUCCESS") return <div role="status" className="result ok">✓ Verified · {okText}</div>;
  if (r.verification_status === "INCOMPLETE") return <div role="status" className="result warn">◇ Incomplete: something is missing</div>;
  return (
    <div role="status" className="result bad">× Rejected
      <div className="small" style={{ fontWeight: 500, marginTop: 4 }}>{r.errors[0]}</div>
    </div>
  );
}

function FormTable({ r }: { r: VerifyResult }) {
  return (
    <table className="form">
      <tbody>
        {r.form.map((f, i) => (
          <tr key={f.id} style={{ animationDelay: `${i * 120}ms` }}>
            <th>{f.label_ja}<div className="small muted" style={{ fontWeight: 400 }}>{f.label}</div></th>
            <td><div style={{ fontWeight: 600 }}>{f.value}</div>{f.note && <div className="small muted">{f.note}</div>}</td>
            <td style={{ width: 1 }}>{statusPill(f.status)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DemoClient() {
  const [scene, setScene] = useState<Scene>(1);
  const [wallet, setWallet] = useState<StoredCredential[]>([]);
  const [chip, setChip] = useState(false);
  const [newId, setNewId] = useState<string>();
  const [gapAi, setGapAi] = useState<CopilotResponse | null>(null);
  const [tipAi, setTipAi] = useState<CopilotResponse | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [bytes, setBytes] = useState(0);

  // scene 2
  const [bankReq, setBankReq] = useState<VerificationRequest | null>(null);
  const [kana, setKana] = useState<CopilotResponse | null>(null);
  const [morphN, setMorphN] = useState(0);
  const [bankRes, setBankRes] = useState<VerifyResult | null>(null);
  const [forgedRes, setForgedRes] = useState<VerifyResult | null>(null);

  // scene 3
  const [landlordAi, setLandlordAi] = useState<CopilotResponse | null>(null);
  const [rentRes, setRentRes] = useState<VerifyResult | null>(null);
  const [coworkerAi, setCoworkerAi] = useState<CopilotResponse | null>(null);
  const timers = useRef<number[]>([]);

  const bank = getTemplate("bank_account");
  const rental = getTemplate("rental");
  const registered = wallet.some((w) => w.credential.type === "ResidentRegistration");
  const byType = (t: string) => wallet.find((w) => w.credential.type === t);

  useEffect(() => {window.scrollTo(0,0)}, [scene]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  async function snapChip() {
    setBusy("chip");
    const w = await api<StoredCredential[]>("/api/demo/wallet");
    setWallet(w); setChip(true); setBusy(null);
  }
  async function askGap() {
    setBusy("gap");
    const missing = checkGaps(bank, wallet, SELF).missing.map((m) => m.requirement.label);
    const [g, t] = await Promise.all([
      api<CopilotResponse>("/api/v1/copilot", { task: "gap_advice", template_id: "bank_account", missing }),
      api<CopilotResponse>("/api/v1/copilot", { task: "local_tip" }),
    ]);
    setGapAi(g); setTipAi(t); setBusy(null);
  }
  async function cityHall() {
    setBusy("city");
    const sc = await api<StoredCredential>("/api/demo/issue", {});
    setWallet((w) => [...w.filter((x) => x.credential.type !== "ResidentRegistration"), sc]);
    setNewId(sc.credential.id); setBusy(null);
  }

  async function startBank() {
    setBankRes(null); setForgedRes(null); setMorphN(0); setKana(null);
    setBankReq(await api<VerificationRequest>("/api/v1/verifications/request", { template_id: "bank_account" }));
  }
  async function share() {
    if (!bankReq || busy) return;
    setBusy("share");
    const id = byType("NationalID")!, pp = byType("Passport")!;
    const k = await api<CopilotResponse>("/api/v1/copilot", {
      task: "transliterate_name",
      input: { arabic: String(claimsOf(id).name_ar), surname_latin: String(claimsOf(pp).surname_latin), given_latin: String(claimsOf(pp).given_latin), checked: PERSONA.nameKatakanaChecked },
    });
    setKana(k); setBusy(null);
    for (let i = 1; i <= 6; i++) timers.current.push(window.setTimeout(() => setMorphN(i), i * 160));
    }
  async function confirmName() {
      if (!bankReq || !kana || busy) return;
      setBusy("confirm");
      const k = kana;
      const p = buildPresentation(bankReq, bank, wallet, CHIP, { katakana: k.katakana, phone: PERSONA.phoneJapan });
      const r = await api<VerifyResult>("/api/v1/verifications/verify", { presentation: p, request: bankReq });
      setBytes((b) => b + r.bytes_received);
      setBankRes(r); setBusy(null);

  }
  async function forge() {
    setBusy("forge");
    const req = await api<VerificationRequest>("/api/v1/verifications/request", { template_id: "bank_account" });
    const p = buildPresentation(req, bank, wallet, CHIP, { katakana: kana?.katakana ?? PERSONA.nameKatakanaChecked, phone: PERSONA.phoneJapan, tamper: TAMPER });
    setForgedRes(await api<VerifyResult>("/api/v1/verifications/verify", { presentation: p, request: req }));
    setBusy(null);
  }

  async function decode(speaker: "landlord" | "coworker", phrase: string) {
    setBusy(speaker);
    const r = await api<CopilotResponse>("/api/v1/copilot", { task: "decode_phrase", speaker, phrase });
    speaker === "landlord" ? setLandlordAi(r) : setCoworkerAi(r);
    setBusy(null);
  }
  async function shareRent() {
    setBusy("rent");
    const req = await api<VerificationRequest>("/api/v1/verifications/request", { template_id: "rental" });
    const p = buildPresentation(req, rental, wallet, CHIP, { katakana: kana?.katakana ?? PERSONA.nameKatakanaChecked });
    const r = await api<VerifyResult>("/api/v1/verifications/verify", { presentation: p, request: req });
    setBytes((b) => b + r.bytes_received);
    setRentRes(r); setBusy(null);
  }

  // morph rows for scene 2
  const id = byType("NationalID"), res = byType("ResidenceCard"), reg = byType("ResidentRegistration");
  const morphRows: [string, React.ReactNode, string, React.ReactNode][] = id && res ? [
    ["Name", <span key="a" className="rtl" style={{ fontSize: 16 }}>{String(claimsOf(id).name_ar)}</span>, kana?.katakana ?? "…", kana?.source === "live-local-model" ? <span className="pill ai">AI</span> : <span className="pill">saved</span>],
    ["Born", <span key="b" className="rtl">{hijriDisplayArabic(String(claimsOf(id).dob_hijri))}</span>, toJapaneseEra(hijriToGregorian(String(claimsOf(id).dob_hijri))), <span className="pill">Hijri → 和暦</span>],
    ["Nationality", "SAU", nationalityToJapanese("SAU"), null],
    ["Status", String(claimsOf(res).status_of_residence), statusToJapanese(String(claimsOf(res).status_of_residence)), null],
    ["Address", "Riyadh National Address (not shared)", reg ? formatJapaneseAddress(claimsOf(reg).address_jp as Record<string, string>) : "—", null],
    ["Funds", "Al-Noor Bank (demo) proof", "¥500,000以上（金額非開示）", null],
  ] : [];

  // One plain line per step: what you're looking at and what to tap next.
  const guide: React.ReactNode =
    scene === 1 ? (!chip ? <>Noura just landed from Riyadh. <b>Tap “Snap chip”</b> to load the records her home country signed.</>
      : !gapAi ? <>Her signed records are on the phone. <b>Ask 4real</b> what she still needs for a bank account.</>
      : !registered ? <>She has no Japanese address yet, so the bank will say no. <b>Go to City Hall</b> first: it adds a new signed card.</>
      : <>Registered. Now she can open a bank account. <b>Tap “Next”.</b></>)
    : scene === 2 ? (!bankReq ? <>Now you’re the bank. <b>Start the check</b> to ask Noura’s phone for the fields it needs.</>
      : !kana ? <>On the phone, Noura sees exactly what the bank asks for, and what it never gets. <b>Review translation.</b></>
      : !bankRes ? <>Arabic becomes Japanese: katakana name, Japanese era date. <b>Confirm and share</b> if it looks right.</>
      : !forgedRes ? <>The bank got a signed form in Japanese, and no passport scan. Now <b>try a forged card</b>.</>
      : <>One changed word broke the signature, so it’s rejected. <b>Next: find a home.</b></>)
    : scene === 3 ? (!landlordAi ? <>The landlord hesitates. <b>Ask what it means.</b></>
      : !rentRes ? <>It’s a polite no. <b>Share her rent history</b> from home instead of a guarantor.</>
      : !coworkerAi ? <>Approved, no guarantor needed. One more: <b>decode what the coworker said.</b></>
      : <>That’s belonging. <b>Finish.</b></>)
    : <>Everything she shared was signed by an issuer, and nothing went to the cloud.</>;

  const plan = bankReq && wallet.length ? planDisclosure(bank, wallet, { phone: PERSONA.phoneJapan }) : null;

  return (
    <main className="page">
      <div className="eyebrow">Interactive demo　 /　 Japan</div>
      <h1 style={{marginTop:14}}>{["", "Tap · Arriving in Beppu", "Translate · Opening a bank account", "Belong · Finding a home", "Noura’s first week"][scene]}</h1>
      <p className="guide" aria-live="polite">{guide}</p>
      <div className="topbar">
        <div className="tabs">
          {SCENES.map(([n, label]) => <button key={n} aria-pressed={scene === n} disabled={!!busy || (n===3 && !bankRes) || (n===4 && !rentRes)} onClick={() => setScene(n)}>{label}</button>)}
        </div>
        <div className="row">
          <OnlineBadge />
          <span className="pill ok">Demo · 0 bytes to cloud</span>
          <span className="pill">Simulated NFC · 1 chip = 1 verified person</span>
          <AiBadge />
        </div>
      </div>

      {scene === 4 ? (
        <div className="panel endcard stack"><img src="/brand/4real.svg" width="150" alt="4real" style={{margin:"0 auto 12px"}}/>
          <h1>Your verified life, readable in any country.</h1>
          <p className="muted">TAP → TRANSLATE → BELONG</p>
          <div className="counters" style={{ maxWidth: 760, margin: "0 auto" }}>
            <div className="counter"><b>0</b><span>bytes sent to the cloud</span></div>
            <div className="counter"><b>{bytes.toLocaleString()}</b><span>bytes shared, only what was asked</span></div>
            <div className="counter"><b>0</b><span>passport scans stored by the bank</span></div>
            <div className="counter"><b>1</b><span>simulated chip</span></div>
          </div>
          <p>No IT team? <a href="/portal">Use the portal</a>. Developers? <a href="/developers">3 API calls</a>.</p>
          <a href="/demo">Restart the demo →</a>
        </div>
      ) : (
        <div className="stage">
          {/* PHONE */}
          <div className="phone">
            <div className="screen">
              <div className="status"><img src="/brand/4r.svg" width="32" height="27" alt="4real" /><span>{chip ? "Chip connected" : "No chip"}</span></div>

              {scene === 1 && (!chip ? (
                <div className="chipzone">
                  <div className="chip" />
                  <p><b>Snap your 4real chip onto the phone</b></p>
                  <button className="primary" onClick={snapChip} disabled={busy === "chip"}>Snap chip</button>
                </div>
              ) : (
                <>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <b>{PERSONA.displayName}</b>
                    <span className="pill ok">Beppu pack loaded</span>
                  </div>
                  <PassportView wallet={wallet} newId={newId} phone={PERSONA.phoneJapan} />
                </>
              ))}

              {scene === 2 && (!bankReq ? (
                <div className="bubble muted">Waiting for a request from the bank…</div>
              ) : !kana ? (
                <>
                  <b>Kitahama Bank (demo) asks for:</b>
                  <ul className="check">
                    {plan?.shareList.map((s) => (
                      <li key={s.requirementId}>
                        <span>{s.kind === "missing" ? "×" : s.kind === "self" ? "◇" : "✓"}</span>
                        <span>{s.label}<div className="small muted">{s.kind === "ai" ? "AI translation from " : "from "}{s.from}</div></span>
                      </li>
                    ))}
                  </ul>
                  <div className="small muted">Never shared: ID number, passport number, card number, your actual balance.</div>
                  {byType("NationalID") && (
                    <div onDoubleClick={share} title="Double-tap to preview" style={{ cursor: "pointer" }}>
                      <CredentialCard sc={byType("NationalID")!} />
                    </div>
                  )}
                  <button className="primary" onClick={share} disabled={!!busy}>Review translation</button>
                </>
              ) : (
                <>
                  <b>Review the Japanese fields</b>
                  {morphRows.slice(0, morphN).map(([label, from, to, tag]) => (
                    <div key={label} className="morph">
                      <div><div className="small muted">{label}</div>{from}</div>
                      <div>→</div>
                      <div className="to">{to} {tag}</div>
                    </div>
                  ))}
                  {!bankRes && morphN === 6 && <>
                    <p>Is the katakana spelling correct? Confirm to share these fields with the bank.</p>
                    <button className="primary" onClick={confirmName} disabled={!!busy}>Confirm and share</button>
                    <button disabled={!!busy} onClick={() => {setKana(null); setMorphN(0);}}>Cancel</button>
                  </>}
                  {bankRes && <div className="pill ok">Shared {bankRes.bytes_received.toLocaleString()} bytes with the bank · 0 to the cloud</div>}
                  {kana.source !== "live-local-model" && <div className="small muted">Pre-checked spelling used: the local AI isn't connected.</div>}
                </>
              ))}

              {scene === 3 && (
                <>
                  <div className="bubble"><div className="small muted">Landlord said</div><div className="speech" style={{ fontSize: 20 }}>「ちょっと難しいですね…」</div></div>
                  {!landlordAi && <button className="primary" onClick={() => decode("landlord", "ちょっと難しいですね")} disabled={busy === "landlord"}>What does this mean?</button>}
                  <AiAnswer r={landlordAi} loading={busy === "landlord"} />
                  {landlordAi && !rentRes && <button className="primary" onClick={shareRent} disabled={busy === "rent"}>Share my rent history (24/24)</button>}
                  {rentRes && (
                    <>
                      <div className="bubble"><div className="small muted">Coworker said</div><div style={{ fontSize: 20 }}>「今度ランチでも行きましょう」</div></div>
                      {!coworkerAi && <button className="primary" onClick={() => decode("coworker", "今度ランチでも行きましょう")} disabled={busy === "coworker"}>What does this mean?</button>}
                      <AiAnswer r={coworkerAi} loading={busy === "coworker"} />
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* OTHER SIDE */}
          <div className="stack">
            {scene === 1 && (
              <>
                <div className="panel stack">
                  <h2>Day 1 in Beppu</h2>
                  {!chip ? <div className="route"><small>Saudi Arabia　 →　 Japan</small><b>Riyadh to Beppu</b><p>{PERSONA.displayName} just arrived in Japan. Connect her simulated chip to see what she needs for a bank account.</p></div> : (
                    <>
                      <Checklist template={bank} wallet={wallet} self={SELF} />
                      {!gapAi && <button className="primary" onClick={askGap} disabled={busy === "gap"}>Ask 4real: what do I need to open a bank account?</button>}
                      <AiAnswer r={gapAi} loading={busy === "gap"} />
                      <AiAnswer r={tipAi} />
                      {gapAi && !registered && <button className="primary" onClick={cityHall} disabled={busy === "city"}>Go to City Hall: file 転入届</button>}
                      {registered && <div role="status" className="result ok">✓ Registered at Beppu City Hall · new card added to the chip</div>}
                    </>
                  )}
                </div>
                {registered && <button onClick={() => setScene(2)}>Next: open a bank account →</button>}
              </>
            )}

            {scene === 2 && (
              <>
                <div className="panel stack">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <h2 style={{ margin: 0 }}>{bank.verifier_name}</h2>
                    <span className="pill">4real portal</span>
                  </div>
                  <div className="muted small">Template: {bank.name}</div>
                  {!registered && <div role="status" className="result warn">Go back to scene 1 and register at City Hall first.</div>}
                  {!bankReq ? (
                    <button className="primary" onClick={startBank} disabled={!registered}>Start check: ask the customer to tap</button>
                  ) : !bankRes ? (
                    <>
                      <div className="bubble">Request <code>{bankReq.request_id}</code> sent · waiting for the customer to tap…</div>
                      <ul className="check">{bankReq.required_claims.map((c) => <li key={c.id}><span>•</span><span>{c.label_ja} · <span className="muted">{c.label}</span></span></li>)}</ul>
                    </>
                  ) : (
                    <>
                      <ResultBanner r={bankRes} okText="account can be opened" />
                      <FormTable r={bankRes} />
                      <div className="row small muted">
                        <span>Received {bankRes.bytes_received.toLocaleString()} bytes</span>·<span>0 passport scans stored</span>·<span>{bankRes.issuer_signatures.filter((s) => s.ok).length} issuer signatures checked</span>
                      </div>
                    </>
                  )}
                </div>
                {bankRes && (
                  <div className="panel stack">
                    <h3>Can someone fake it?</h3>
                    <p className="muted small" style={{ margin: 0 }}>Change one word on the residence card (Student → Engineer, to get full work rights) and send it again.</p>
                    {!forgedRes ? <button className="danger" onClick={forge} disabled={busy === "forge"}>Try a forged card</button> : <ResultBanner r={forgedRes} okText="" />}
                  </div>
                )}
                {bankRes && <button onClick={() => setScene(3)}>Next: find a home →</button>}
              </>
            )}

            {scene === 3 && (
              <>
                <div className="panel stack">
                  <h2>{rental.verifier_name}</h2>
                  {!rentRes ? (
                    <p className="muted">The agent hesitates: no Japanese guarantor, no rent history in Japan.</p>
                  ) : (
                    <>
                      <ResultBanner r={rentRes} okText="審査OK · no local guarantor needed" />
                      <FormTable r={rentRes} />
                    </>
                  )}
                </div>
                {rentRes && (
                  <div className="panel">
                    <h3>At the office the next week</h3>
                    <p className="muted small" style={{ margin: 0 }}>Belonging is the small things too: knowing a polite pleasantry from a real plan.</p>
                  </div>
                )}
                {coworkerAi && <button onClick={() => setScene(4)}>Finish →</button>}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
