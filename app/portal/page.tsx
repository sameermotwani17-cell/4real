"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { buildPresentation, type VerificationRequest } from "@/lib/wallet";
import { CHIP, PERSONA } from "@/data/persona";
import type { StoredCredential } from "@/lib/credentials";
import type { VerifyResult } from "@/lib/verifier";
import type { LogEntry } from "@/lib/store";

const statuses: Record<string, [string,string]> = {
  SUCCESS: ["ok", "✓ Verified"], verified: ["ok", "✓ Verified"],
  "self-declared": ["declared","✎ Self-declared"], "ai-confirmed": ["ai","AI · Confirmed"],
  INCOMPLETE: ["warn","◇ Incomplete"], missing: ["warn","◇ Missing"],
  REJECTED: ["bad","× Rejected"], failed: ["bad","× Failed"]
};
function pill(status: string) {
  const [tone, label] = statuses[status] ?? ["",status];
  return <span className={"pill " + tone}>{label}</span>;
}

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
      <div className="eyebrow">Verifier workspace · Demo</div><h1>Institution portal</h1>
      <p className="muted" style={{ margin: 0 }}>Choose a request, simulate a customer tap and review the disclosed fields.</p>
      <section className="metrics" aria-label="Session totals">
        <div><small>Checks</small><b>{log.length}</b></div>
        <div><small>Verified</small><b>{log.filter(x => x.status === "SUCCESS").length}</b></div>
        <div><small>Rejected</small><b>{log.filter(x => x.status === "REJECTED").length}</b></div>
      </section>
      <div className="grid2">
        <div className="panel stack">
          <h2>01　Choose a template</h2>
          {TEMPLATES.map((x) => (
            <label key={x.id} className="row" style={{ alignItems: "flex-start" }}>
              <input type="radio" name="tpl" checked={tid === x.id} onChange={() => { setTid(x.id); setReq(null); setRes(null); }} />
              <span><b>{x.name}</b><div className="small muted">{x.verifier_name} · {x.description}</div></span>
            </label>
          ))}
          <h3>It asks for</h3>
          <ul className="check">{t.requirements.map((r) => <li key={r.id}><span>•</span><span>{r.label_ja} · {r.label}<div className="small muted">Accepted from: {r.options.map((o) => o.label).join(" or ")}</div></span></li>)}</ul>
        </div>
        <div className="panel stack checkPanel">
          <h2>02　Run a check</h2>{!req && <p className="muted">Start a request for {t.verifier_name}. The result will appear here.</p>}
          {!req ? <button className="primary" onClick={start}>Start check</button> : (
            <>
              <div className="bubble">Request <code>{req.request_id}</code> · {res ? "Complete" : "Waiting for a tap"}</div>
              {!res && <button onClick={simulateTap}>Simulate customer tap ({PERSONA.displayName})</button>}
            </>
          )}
          {res && (
            <>
              <div className={"result " + (res.verification_status === "SUCCESS" ? "ok" : res.verification_status === "INCOMPLETE" ? "warn" : "bad")}>{res.verification_status === "SUCCESS" ? "✓ Verified" : res.verification_status}</div>
              <table className="form"><tbody>
                {res.form.map((f) => <tr key={f.id}><th>{f.label_ja}</th><td>{f.value}</td><td>{pill(f.status)}</td></tr>)}
              </tbody></table>
              <button onClick={start}>New check</button>
            </>
          )}
        </div>
      </div>
      <div className="panel stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Verification log</h2>
          <span className="pill ok">Documents stored: 0</span>
        </div>
        {log.length === 0 ? <p className="muted">No checks yet.</p> : (
          <div className="history"><table className="form"><thead><tr><th>Time</th><th>Template</th><th>Result</th><th>What you learned</th></tr></thead><tbody>
            {log.map((e) => (
              <tr key={e.request_id + e.at}>
                <td className="small">{new Date(e.at).toLocaleTimeString()}</td>
                <td>{getTemplate(e.template_id).name}</td>
                <td>{pill(e.status)}</td>
                <td className="small">{e.summary.map((s) => `${s.label}: ${s.status}`).join(" · ")}</td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </div>
    </main>
  );
}
