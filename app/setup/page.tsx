"use client";
import { useState } from "react";
import { useOllamaStatus } from "@/components/AiBadge";
import type { CopilotResponse } from "@/lib/copilot";
import { Eyebrow, Icon } from "@/components/ui";

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="row between" style={{ background: "var(--obsidian)", borderRadius: 10, padding: "4px 4px 4px 14px" }}>
      <code style={{ color: "var(--card-ink)", background: "none" }}>{text}</code>
      <button className="quiet" style={{ color: "var(--card-ink)" }} onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch {} }}>{done ? "Copied" : "Copy"}</button>
    </div>
  );
}

function Step({ n, ok, title, children }: { n: number; ok: boolean | null; title: string; children?: React.ReactNode }) {
  return (
    <div className="panel stack" style={{ borderLeft: `4px solid ${ok ? "var(--ok)" : ok === false ? "var(--bad)" : "var(--line-strong)"}` }}>
      <div className="row between">
        <h2 style={{ margin: 0 }}>{n} · {title}</h2>
        <span className={"tag " + (ok ? "ok" : ok === false ? "bad" : "")}>{ok ? <><Icon name="check" size={13} />Done</> : ok === false ? <><Icon name="x" size={13} />Not yet</> : "Checking…"}</span>
      </div>
      {children}
    </div>
  );
}

export default function Setup() {
  const s = useOllamaStatus(4000);
  const [tests, setTests] = useState<(CopilotResponse & { name: string })[] | null>(null);
  const [running, setRunning] = useState(false);
  const [offlinePassed, setOfflinePassed] = useState(false);

  async function run() {
    setRunning(true);
    const j = await fetch("/api/setup/test", { method: "POST" }).then((r) => r.json());
    setTests(j.results);
    if (!navigator.onLine && j.results.every((r: CopilotResponse) => r.source === "live-local-model")) setOfflinePassed(true);
    setRunning(false);
  }
  const live = tests?.every((t) => t.source === "live-local-model") ?? null;

  return (
    <main className="page narrow stack">
      <div className="pagehead">
        <Eyebrow icon="spark">Local AI</Eyebrow>
        <h1>Connect the local AI</h1>
        <p className="lede">This page checks your laptop every few seconds. Fix the first step marked &ldquo;Not yet&rdquo; and the next one turns green. Full guide: <code>docs/SETUP_WINDOWS.md</code>.</p>
      </div>

      <Step n={1} ok={true} title="App is running">
        <p className="muted small" style={{ margin: 0 }}>You're seeing this page, so <code>npm run dev</code> works.</p>
      </Step>

      <Step n={2} ok={s ? s.running : null} title="Ollama is running">
        {s && !s.running && <p style={{ margin: 0 }}>Install Ollama from <a href="https://ollama.com/download">ollama.com/download</a>, open the Ollama app (it sits in the system tray), then wait a few seconds.</p>}
        {s?.running && <p className="muted small" style={{ margin: 0 }}>Found Ollama at <code>localhost:11434</code>. Models: {s.models.join(", ") || "none yet"}</p>}
      </Step>

      <Step n={3} ok={s ? s.hasBase || s.hasModel : null} title={`Base model downloaded (${s?.baseModel ?? "qwen2.5:3b"})`}>
        {s && !(s.hasBase || s.hasModel) && <><p style={{ margin: 0 }}>In PowerShell (about 2 GB, needs Wi-Fi once):</p><Copy text={`ollama pull ${s.baseModel}`} /></>}
      </Step>

      <Step n={4} ok={s ? s.hasModel : null} title={`4real model created (${s?.model ?? "4real-japan"})`}>
        {s && !s.hasModel && <><p style={{ margin: 0 }}>In PowerShell, inside the 4real folder:</p><Copy text={`ollama create ${s.model} -f ollama\\Modelfile`} /><p className="small muted" style={{ margin: 0 }}>Until then the app uses the base model if it's there, or saved answers.</p></>}
      </Step>

      <Step n={5} ok={live} title="Test the brain">
        <p className="muted small" style={{ margin: 0 }}>Sends 3 test questions to the model on this laptop. The first answer can take a minute while the model loads.</p>
        <button className="primary" onClick={run} disabled={running}>{running ? "Running…" : "Run test"}</button>
        {tests?.map((t) => (
          <div key={t.name} className="bubble ai">
            <b>{t.name}</b>
            <div style={{ whiteSpace: "pre-wrap" }}>{t.answer}</div>
            <div className="small muted">{t.source === "live-local-model" ? `Live: ${t.model} · ${(t.ms / 1000).toFixed(1)} s` : `Saved answer · ${t.note ?? ""}`}</div>
          </div>
        ))}
      </Step>

      <Step n={6} ok={offlinePassed || null} title="Prove it works offline">
        <p style={{ margin: 0 }}>Turn on airplane mode, then press <b>Run test</b> again. When it still answers with the live model, this turns green: 0 bytes to the cloud.</p>
      </Step>

      <Step n={7} ok={s ? Boolean(s.activeModel) : null} title="Connected to the demo">
        <p style={{ margin: 0 }}>{s?.activeModel ? <>The demo uses <b>{s.activeModel}</b>. <a href="/demo">Open the demo</a></> : "The demo will use saved answers until the steps above are green."}</p>
      </Step>
    </main>
  );
}
