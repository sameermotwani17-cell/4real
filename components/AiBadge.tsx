"use client";
import { useEffect, useState } from "react";

export interface SetupStatus { running: boolean; models: string[]; hasModel: boolean; hasBase: boolean; activeModel: string | null; model: string; baseModel: string }

export function useOllamaStatus(intervalMs = 8000) {
  const [s, setS] = useState<SetupStatus | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/setup/status", { cache: "no-store" }).then((r) => r.json()).then((j) => alive && setS(j)).catch(() => {});
    load();
    const id = setInterval(load, intervalMs);
    return () => { alive = false; clearInterval(id); };
  }, [intervalMs]);
  return s;
}

export function AiBadge() {
  const s = useOllamaStatus();
  if (!s) return <span className="pill">AI: checking…</span>;
  return s.activeModel
    ? <span className="pill ai">🧠 Live local model · {s.activeModel}</span>
    : <a href="/setup" className="pill warn" style={{ textDecoration: "none" }}>🧠 Saved answers (connect Ollama →)</a>;
}

export function OnlineBadge() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const u = () => setOnline(navigator.onLine);
    u();
    addEventListener("online", u); addEventListener("offline", u);
    return () => { removeEventListener("online", u); removeEventListener("offline", u); };
  }, []);
  return online ? <span className="pill">🌐 Online</span> : <span className="pill ok">✈️ Offline</span>;
}
