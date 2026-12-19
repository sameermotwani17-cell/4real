"use client";
import type { CopilotResponse } from "@/lib/copilot";

export function AiAnswer({ r, loading }: { r?: CopilotResponse | null; loading?: boolean }) {
  if (loading) return <div className="bubble ai">Thinking on this device…</div>;
  if (!r) return null;
  return (
    <div className="bubble ai">
      <div style={{ whiteSpace: "pre-wrap" }}>{r.answer}</div>
      <div className="small muted" style={{ marginTop: 6 }}>
        {r.source === "live-local-model" ? `Local model ${r.model} · ${(r.ms / 1000).toFixed(1)}s · 0 bytes to cloud` : r.model ? `Checked answer: the local model\u2019s reply didn\u2019t match the rule pack` : "Saved answer (Ollama not connected)"}
      </div>
    </div>
  );
}
