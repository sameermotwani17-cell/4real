"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import { PassportView, CredentialCard } from "@/components/PassportView";
import { Checklist } from "@/components/Checklist";
import { AiAnswer } from "@/components/AiAnswer";
import { AiBadge, OnlineBadge } from "@/components/AiBadge";
import { Eyebrow, Icon, SealMark, StatusTag, type Status } from "@/components/ui";
import { CHIP, PERSONA } from "@/data/persona";
import { getTemplate } from "@/lib/templates";
import { checkGaps } from "@/lib/gaps";
import { buildPresentation, planDisclosure, type Tamper, type VerificationRequest } from "@/lib/wallet";
import { claimsOf, type StoredCredential } from "@/lib/credentials";
import type { CopilotResponse } from "@/lib/copilot";
import type { VerifyResult } from "@/lib/verifier";
import { hijriDisplayArabic, hijriToGregorian, toJapaneseEra } from "@/lib/translate/dates";
import { formatJapaneseAddress } from "@/lib/translate/address";
import { nationalityToJapanese, statusToJapanese } from "@/lib/translate/status";

type Scene = 1 | 2 | 3 | 4;
const SCENES: [Scene, string][] = [[1, "Tap"], [2, "Translate"], [3, "Belong"], [4, "End"]];
const SELF = { phone: PERSONA.phoneJapan };
const TAMPER: Tamper = { credType: "ResidenceCard", key: "status_of_residence", value: "Engineer" };

const CAPTIONS: Record<Scene, string> = {
  1: "Day 1 in Beppu. Noura snaps her chip onto her phone.",
  2: "The bank asks. Noura shares only what it needs, in Japanese.",
  3: "A polite \u201cno\u201d from a landlord turns into a yes.",
  4: "Trust that moves with you.",
};

function ResultBanner({ r, okText }: { r: VerifyResult; okText: string }) {
  if (r.verification_status === "SUCCESS") return (
    <div className="result ok" role="status">
      <span className="seal-stamp"><Icon name="check" size={22} /></span>
      <span className="t">Verified · {okText}</span>
      <span className="d">{r.issuer_signatures.filter((x) => x.ok).length} issuer signatures and the chip signature checked</span>
    </div>
  );
  if (r.verification_status === "INCOMPLETE") return (
    <div className="result warn" role="status"><span className="x-stamp" style={{ borderColor: "var(--warn)", color: "var(--warn)" }}><Icon name="warn" size={20} /></span><span className="t">Incomplete</span><span className="d">Something the bank needs is missing.</span></div>
  );
  return (
    <div className="result bad" role="status">
      <span className="x-stamp"><Icon name="x" size={22} /></span>
      <span className="t">Rejected</span>
      <span className="d">{r.errors[0]}</span>
    </div>
  );
}

function FormTable({ r }: { r: VerifyResult }) {
  return (
    <table className="form">
      <thead><tr><th scope="col">Form field</th><th scope="col">Filled in</th><th scope="col" style={{ textAlign: "right" }}>Status</th></tr></thead>
      <tbody>
        {r.form.map((f, i) => (
          <tr key={f.id} style={{ animationDelay: `${i * 90}ms` }}>
            <th scope="row"><span lang="ja">{f.label_ja}</span><div className="sub">{f.label}</div></th>
            <td><div style={{ fontWeight: 600 }} lang="ja">{f.value}</div>{f.note && <div className="sub">{f.note}</div>}</td>
            <td className="st"><StatusTag s={f.status as Status} /></td>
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
    if (!bankReq) return;
    setBusy("share");
    const id = byType("NationalID")!, pp = byType("Passport")!;
    const k = await api<CopilotResponse>("/api/v1/copilot", {
      task: "transliterate_name",
      input: { arabic: String(claimsOf(id).name_ar), surname_latin: String(claimsOf(pp).surname_latin), given_latin: String(claimsOf(pp).given_latin), checked: PERSONA.nameKatakanaChecked },
    });
    setKana(k);
    for (let i = 1; i <= 6; i++) timers.current.push(window.setTimeout(() => setMorphN(i), i * 450));
    timers.current.push(window.setTimeout(async () => {
      const p = buildPresentation(bankReq, bank, wallet, CHIP, { katakana: k.katakana, phone: PERSONA.phoneJapan });
      const r = await api<VerifyResult>("/api/v1/verifications/verify", { presentation: p, request: bankReq });
      setBytes((b) => b + r.bytes_received);
      setBankRes(r); setBusy(null);
    }, 6 * 450 + 400));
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
    ["Name", <span key="a" className="rtl" lang="ar" style={{ fontSize: 16 }}>{String(claimsOf(id).name_ar)}</span>, kana?.katakana ?? "…", <span className="tag ai"><Icon name="ai" size={12} />{kana?.source === "live-local-model" ? "AI transliteration · confirmed by user" : "Checked spelling · confirmed by user"}</span>],
    ["Born", <span key="b" className="rtl" lang="ar">{hijriDisplayArabic(String(claimsOf(id).dob_hijri))}</span>, toJapaneseEra(hijriToGregorian(String(claimsOf(id).dob_hijri))), <span className="tag">Hijri → 和暦</span>],
    ["Nationality", "SAU", nationalityToJapanese("SAU"), null],
    ["Status", String(claimsOf(res).status_of_residence), statusToJapanese(String(claimsOf(res).status_of_residence)), null],
    ["Address", "Riyadh National Address (not shared)", reg ? formatJapaneseAddress(claimsOf(reg).address_jp as Record<string, string>) : "—", null],
    ["Funds", "Al-Noor Bank proof", "¥500,000以上（金額非開示）", null],
  ] : [];

  const plan = bankReq && wallet.length ? planDisclosure(bank, wallet, { phone: PERSONA.phoneJapan }) : null;

  const phoneLabel = scene === 2 ? "On Noura's phone · shares" : "On Noura's phone";
  const otherLabel = scene === 1 ? "What Noura sees next" : scene === 2 ? "At the bank (demo) · sees" : "At the estate agent (demo) · sees";

  return (
    <main className="page">
      <div className="demo-head">
        <nav className="stepper" aria-label="Demo steps">
          {SCENES.map(([n, label]) => (
            <button key={n} aria-current={scene === n ? "step" : undefined} onClick={() => setScene(n)}>
              {n < 4 ? <span className="n">{n}</span> : null}{label}
            </button>
          ))}
        </nav>
        <div className="trustbar" aria-label="Trust facts">
          <OnlineBadge />
          <span className="on"><Icon name="cloud" />0 bytes to cloud</span>
          <span><Icon name="person" />1 chip = 1 verified person</span>
          <AiBadge />
        </div>
      </div>

      {scene !== 4 && (
        <p className="caption" aria-live="polite"><span className="step">STEP {scene} OF 3</span><span className="text">{CAPTIONS[scene]}</span></p>
      )}

      {scene === 4 ? (
        <div className="panel endcard">
          <SealMark size={56} />
          <h1>The identity that moves with you.</h1>
          <p className="lede">Tap → Translate → Belong. Noura&apos;s Saudi trust became a Japanese bank account and a home, without a single document leaving her phone.</p>
          <div className="counters" style={{ width: "100%", maxWidth: 820 }}>
            <div className="counter"><b>0</b><span>bytes sent to the cloud</span></div>
            <div className="counter"><b>{bytes.toLocaleString()}</b><span>bytes shared, only what was asked</span></div>
            <div className="counter"><b>0</b><span>passport scans stored by the bank</span></div>
            <div className="counter"><b>100%</b><span>works offline</span></div>
          </div>
          <div className="row" style={{ justifyContent: "center" }}>
            <a className="btn" href="/portal">Institution portal</a>
            <a className="btn" href="/developers">API in 3 calls</a>
            <button className="primary" onClick={() => setScene(1)}>Start again</button>
          </div>
        </div>
      ) : (
        <div className="stage">
          {/* PHONE */}
          <div className="side">
            <Eyebrow icon="phone">{phoneLabel}</Eyebrow>
            <div className="phone">
              <div className="screen">
                <div className="status"><span className="brand"><SealMark size={16} />4real</span><span>{chip ? "Chip connected" : "No chip"}</span></div>

                {scene === 1 && (!chip ? (
                  <div className="chipzone">
                    <div className="chip" aria-hidden="true" />
                    <p><b>Snap your 4real chip onto the phone</b></p>
                    <p className="small muted">No battery. The phone powers it.</p>
                    <button className="primary" onClick={snapChip} disabled={busy === "chip"}>{busy === "chip" ? "Reading chip…" : "Snap chip"}</button>
                  </div>
                ) : (
                  <>
                    <div className="row between">
                      <b>Welcome, {PERSONA.displayName}</b>
                      <span className="tag ok"><Icon name="check" size={12} />Beppu pack loaded</span>
                    </div>
                    <PassportView wallet={wallet} newId={newId} phone={PERSONA.phoneJapan} />
                  </>
                ))}

                {scene === 2 && (!bankReq ? (
                  <div className="bubble muted" style={{ marginTop: 40, textAlign: "center" }}>Waiting for the bank to ask…</div>
                ) : !kana ? (
                  <>
                    <b>Kitahama Bank asks for {plan?.shareList.length} things</b>
                    <ul className="check">
                      {plan?.shareList.map((s) => (
                        <li key={s.requirementId}>
                          <span className="ico" style={{ color: s.kind === "missing" ? "var(--bad)" : s.kind === "self" ? "var(--warn)" : s.kind === "ai" ? "var(--ai)" : "var(--ok)" }}>
                            <Icon name={s.kind === "missing" ? "x" : s.kind === "self" ? "edit" : s.kind === "ai" ? "ai" : "check"} label={s.kind} />
                          </span>
                          <span>{s.label}<div className="small muted">{s.kind === "ai" ? "AI translation from " : "from "}{s.from}</div></span>
                        </li>
                      ))}
                    </ul>
                    <div className="callout small muted">Never shared: ID number, passport number, card number, your actual balance.</div>
                    {byType("NationalID") && (
                      <div onDoubleClick={share} title="Double-tap to share" style={{ cursor: "pointer" }}>
                        <CredentialCard sc={byType("NationalID")!} />
                      </div>
                    )}
                    <button className="primary block" onClick={share} disabled={busy === "share"}>Double-tap card to share</button>
                  </>
                ) : (
                  <>
                    <b>Translating for Japan · on this phone</b>
                    {morphRows.slice(0, morphN).map(([label, from, to, tag]) => (
                      <div key={label} className="morph">
                        <div><div className="lbl">{label} · signed</div>{from}</div>
                        <div className="arrow" aria-hidden="true">→</div>
                        <div><div className="to" lang="ja">{to}</div>{tag}</div>
                      </div>
                    ))}
                    {bankRes && <div className="tag ok" style={{ justifySelf: "start" }}><Icon name="check" size={12} />Shared {bankRes.bytes_received.toLocaleString()} bytes with the bank · 0 to the cloud</div>}
                    {kana.source === "saved" ? <div className="small muted">Pre-checked spelling used: the local AI isn&apos;t connected.</div> : kana.note && <div className="small muted">{kana.note}</div>}
                  </>
                ))}

                {scene === 3 && (
                  <>
                    <div className="bubble"><div className="who">Landlord said</div><div className="speech" lang="ja">「ちょっと難しいですね…」</div></div>
                    {!landlordAi && <button className="primary block" onClick={() => decode("landlord", "ちょっと難しいですね")} disabled={busy === "landlord"}>What does this mean?</button>}
                    <AiAnswer r={landlordAi} loading={busy === "landlord"} />
                    {landlordAi && !rentRes && <button className="primary block" onClick={shareRent} disabled={busy === "rent"}>Share my rent history (24/24)</button>}
                    {rentRes && (
                      <>
                        <div className="bubble"><div className="who">Coworker said</div><div className="speech" lang="ja">「今度ランチでも行きましょう」</div></div>
                        {!coworkerAi && <button className="primary block" onClick={() => decode("coworker", "今度ランチでも行きましょう")} disabled={busy === "coworker"}>What does this mean?</button>}
                        <AiAnswer r={coworkerAi} loading={busy === "coworker"} />
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* OTHER SIDE */}
          <div className="side">
            <Eyebrow icon={scene === 1 ? "city" : scene === 2 ? "bank" : "home"}>{otherLabel}</Eyebrow>
            {scene === 1 && (
              <>
                <div className="panel stack">
                  {!chip ? (
                    <>
                      <h2>Noura lands at Oita airport</h2>
                      <p className="muted">She has a Saudi ID, a Saudi passport and a new Japanese residence card. In Japan none of it is in the right language, format or calendar. Snap the chip on to start.</p>
                    </>
                  ) : (
                    <>
                      <Checklist template={bank} wallet={wallet} self={SELF} />
                      {!gapAi && <button className="primary" onClick={askGap} disabled={busy === "gap"}>Ask 4real: what do I need for a bank account?</button>}
                      <AiAnswer r={gapAi} loading={busy === "gap"} />
                      <AiAnswer r={tipAi} />
                      {gapAi && !registered && <button className="primary" onClick={cityHall} disabled={busy === "city"}>Go to City Hall: file 転入届</button>}
                      {registered && (
                        <div className="result ok" role="status"><span className="seal-stamp"><Icon name="check" size={22} /></span><span className="t">Registered at Beppu City Hall</span><span className="d">A signed address card was added to the chip.</span></div>
                      )}
                    </>
                  )}
                </div>
                {registered && <button className="primary" style={{ justifySelf: "end" }} onClick={() => setScene(2)}>Next: open a bank account <Icon name="arrow" /></button>}
              </>
            )}

            {scene === 2 && (
              <>
                <div className="panel stack">
                  <div className="row between">
                    <h2 style={{ margin: 0 }}>{bank.verifier_name}</h2>
                    <span className="tag">via 4real portal</span>
                  </div>
                  <div className="muted small">Form: {bank.name}</div>
                  {!registered && <div className="result warn"><span className="x-stamp" style={{ borderColor: "var(--warn)", color: "var(--warn)" }}><Icon name="warn" size={20} /></span><span className="t">Noura isn&apos;t registered yet</span><span className="d">Go back to step 1 and register at City Hall first.</span></div>}
                  {!bankReq ? (
                    <button className="primary" onClick={startBank} disabled={!wallet.length}>Start check: ask the customer to tap</button>
                  ) : !bankRes ? (
                    <>
                      <div className="bubble">Request <code>{bankReq.request_id}</code> sent. Waiting for the customer to tap…</div>
                      <ul className="check">{bankReq.required_claims.map((c) => <li key={c.id}><span className="ico muted"><Icon name="circle" /></span><span><span lang="ja">{c.label_ja}</span> · <span className="muted">{c.label}</span></span></li>)}</ul>
                    </>
                  ) : (
                    <>
                      <ResultBanner r={bankRes} okText="account can be opened" />
                      <FormTable r={bankRes} />
                      <div className="facts">
                        <span>Received <b>{bankRes.bytes_received.toLocaleString()} bytes</b></span><span><b>0</b> passport scans stored</span><span><b>{bankRes.issuer_signatures.filter((s) => s.ok).length}</b> issuer signatures checked</span>
                      </div>
                    </>
                  )}
                </div>
                {bankRes && (
                  <div className="panel stack">
                    <h3>Can someone fake it?</h3>
                    <p className="muted small">Change one word on the residence card (Student → Engineer, to get full work rights) and send it again.</p>
                    {!forgedRes ? <button onClick={forge} disabled={busy === "forge"}><Icon name="x" />Try a forged card</button> : <ResultBanner r={forgedRes} okText="" />}
                  </div>
                )}
                {bankRes && <button className="primary" style={{ justifySelf: "end" }} onClick={() => setScene(3)}>Next: find a home <Icon name="arrow" /></button>}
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
                      <ResultBanner r={rentRes} okText="審査OK, no local guarantor needed" />
                      <FormTable r={rentRes} />
                    </>
                  )}
                </div>
                {rentRes && (
                  <div className="panel stack">
                    <h3>At the office the next week</h3>
                    <p className="muted small">Belonging is the small things too: knowing a polite pleasantry from a real plan.</p>
                  </div>
                )}
                {coworkerAi && <button className="primary" style={{ justifySelf: "end" }} onClick={() => setScene(4)}>Finish <Icon name="arrow" /></button>}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
