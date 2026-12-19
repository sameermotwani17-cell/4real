"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { buildPresentation, type VerificationRequest } from "@/lib/wallet";
import { CHIP, PERSONA } from "@/data/persona";
import type { StoredCredential } from "@/lib/credentials";
import type { VerifyResult } from "@/lib/verifier";
import type { LogEntry } from "@/lib/store";
import { Eyebrow, Icon, StatusTag, type Status } from "@/components/ui";

const RESULT: Record<string, [string, "check" | "warn" | "x", string]> = { SUCCESS: ["ok", "check", "Verified"], INCOMPLETE: ["warn", "warn", "Incomplete"], REJECTED: ["bad", "x", "Rejected"] };
const resultTag = (s: string) => { const [c, i, t] = RESULT[s] ?? RESULT.REJECTED; return <span className={"tag " + c}><Icon name={i} size={13} />{t}</span>; };

export default function Portal() {
  const [tid, setTid] = useState(TEMPLATES[0].id);
  const [req, setReq] = useState<VerificationRequest | null>(null);
  const [res, setRes] = useState<VerifyResult | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const t = getTemplate(tid);

  const loadLog = () => api<{ verifications: LogEntry[] }>("/api/v1/verifications").then((j) => setLog(j.verifications));
  useEffect(() => { loadLog(); }, []);

  async function start() {
    setRes(null);
    setReq(await api<VerificationRequest>("/api/v1/verifications/request", { template_id: tid }));
  }
  /** Stands in for the customer's tap in this portal-only view. */
  async function simulateTap() {
    if (!req) return;
    const wallet = await api<StoredCredential[]>("/api/demo/wallet?registered=1");
    const p = buildPresentation(req, t, wallet, CHIP, { katakana: PERSONA.nameKatakanaChecked, phone: PERSONA.phoneJapan });
    setRes(await api<VerifyResult>("/api/v1/verifications/verify", { presentation: p, request: req }));
    loadLog();
  }

  return (
    <main className="page stack">
      <div className="pagehead">
        <Eyebrow icon="bank">For institutions</Eyebrow>
        <h1>Institution portal</h1>
        <p className="lede">For banks, landlords and city halls with no IT team. Pick what you need, the customer taps, and you get yes/no answers in your Japanese form. No documents are stored.</p>
      </div>
      <div className="grid2">
        <div className="panel stack">
          <h2>1 · Pick what you need</h2>
          {TEMPLATES.map((x) => (
            <label key={x.id} className="option">
              <input type="radio" name="tpl" checked={tid === x.id} onChange={() => { setTid(x.id); setReq(null); setRes(null); }} />
              <span><b>{x.name}</b><div className="small muted">{x.verifier_name} · {x.description}</div></span>
            </label>
          ))}
          <h3>It asks for</h3>
          <ul className="check">{t.requirements.map((r) => <li key={r.id}><span className="ico muted"><Icon name="circle" /></span><span><span lang="ja">{r.label_ja}</span> · {r.label}<div className="small muted">Accepted from: {r.options.map((o) => o.label).join(" or ")}</div></span></li>)}</ul>
        </div>
        <div className="panel stack">
          <h2>2 · Run a check</h2>
          {!req ? (
            <>
              <div className="empty"><Icon name="phone" size={22} /><b style={{ color: "var(--ink)" }}>No check running</b><span className="small">Start a check, then the customer taps their chip on their phone.</span></div>
              <button className="primary" onClick={start}>Start check</button>
            </>
          ) : (
            <>
              <div className="bubble">Request <code>{req.request_id}</code> · waiting for the customer to tap their chip.</div>
              {!res && <button className="primary" onClick={simulateTap}>Simulate customer tap ({PERSONA.displayName})</button>}
            </>
          )}
          {res && (
            <>
              <div className={"result " + (RESULT[res.verification_status]?.[0] ?? "bad")} role="status">
                {res.verification_status === "SUCCESS" ? <span className="seal-stamp"><Icon name="check" size={22} /></span> : <span className="x-stamp"><Icon name={RESULT[res.verification_status]?.[1] ?? "x"} size={22} /></span>}
                <span className="t">{RESULT[res.verification_status]?.[2] ?? res.verification_status}</span>
                <span className="d">{res.verification_status === "SUCCESS" ? "All fields signed and unchanged." : res.errors[0]}</span>
              </div>
              <table className="form"><tbody>
                {res.form.map((f) => <tr key={f.id}><th scope="row" lang="ja">{f.label_ja}<div className="sub">{f.label}</div></th><td lang="ja">{f.value}</td><td className="st"><StatusTag s={f.status as Status} /></td></tr>)}
              </tbody></table>
              <button onClick={start}>New check</button>
            </>
          )}
        </div>
      </div>
      <div className="panel stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Verification log</h2>
          <span className="tag ok"><Icon name="check" size={13} />Documents stored: 0</span>
        </div>
        {log.length === 0 ? <p className="muted">No checks yet.</p> : (
          <table className="form"><thead><tr><th scope="col">Time</th><th scope="col">Form</th><th scope="col">Result</th><th scope="col">What you learned</th></tr></thead><tbody>
            {log.map((e) => (
              <tr key={e.request_id + e.at}>
                <td className="small">{new Date(e.at).toLocaleTimeString()}</td>
                <td>{getTemplate(e.template_id).name}</td>
                <td>{resultTag(e.status)}</td>
                <td className="small">{e.summary.map((s) => `${s.label}: ${s.status}`).join(" · ")}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
    </main>
  );
}
