"use client";
import type { CopilotResponse } from "@/lib/copilot";
import { Icon } from "./ui";

export function AiAnswer({ r, loading }: { r?: CopilotResponse | null; loading?: boolean }) {
  if (loading) return <div className="bubble ai" role="status"><div className="who"><Icon name="spark" size={13} />4real AI</div>Thinking on this device…</div>;
  if (!r) return null;
  return (
    <div className="bubble ai" role="status">
      <div className="who"><Icon name="spark" size={13} />4real AI</div>
      <div style={{ whiteSpace: "pre-wrap" }}>{r.answer}</div>
      <div className="small muted" style={{ marginTop: 8 }}>
        {r.source === "live-local-model" ? `Local model ${r.model} · ${(r.ms / 1000).toFixed(1)} s · 0 bytes to cloud` : "Saved answer · the local AI isn't connected"}
      </div>
    </div>
  );
}
