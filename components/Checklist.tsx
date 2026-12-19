"use client";
import { checkGaps } from "@/lib/gaps";
import type { StoredCredential } from "@/lib/credentials";
import type { Template } from "@/lib/templates";

export function Checklist({ template, wallet, self }: { template: Template; wallet: StoredCredential[]; self: Record<string, string> }) {
  const g = checkGaps(template, wallet, self);
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <b>Ready for: {template.name}</b>
        <span className={"pill " + (g.missing.length ? "bad" : "ok")}>{g.ready}/{g.total}</span>
      </div>
      <div className="progress"><div style={{width: (100*g.ready/g.total)+"%"}} /></div><ul className="check">
        {g.items.map((i) => (
          <li key={i.requirement.id}>
            <span className={i.status} aria-label={i.status} role="img">{i.status === "ready" ? "✓" : i.status === "self-declared" ? "✎" : "◇"}</span>
            <span>{i.requirement.label} <span className="muted small">{i.requirement.label_ja}</span>
              {i.via && <span className="muted small"> · {i.via.label}</span>}</span>
            {i.status === "missing" && i.hints[0] && <span className="hint">→ {i.hints[0].title}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
