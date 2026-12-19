"use client";
import { checkGaps } from "@/lib/gaps";
import type { StoredCredential } from "@/lib/credentials";
import type { Template } from "@/lib/templates";
import { Icon } from "./ui";

export function Checklist({ template, wallet, self }: { template: Template; wallet: StoredCredential[]; self: Record<string, string> }) {
  const g = checkGaps(template, wallet, self);
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row between">
        <b>Ready for: {template.name}</b>
        <span className={"tag " + (g.missing.length ? "bad" : "ok")}>{g.ready} of {g.total} ready</span>
      </div>
      <div className={"meter" + (g.missing.length ? "" : " done")} role="progressbar" aria-valuemin={0} aria-valuemax={g.total} aria-valuenow={g.ready} aria-label="Requirements ready"><span style={{ width: `${(g.ready / g.total) * 100}%` }} /></div>
      <ul className="check">
        {g.items.map((i) => (
          <li key={i.requirement.id}>
            <span className="ico" style={{ color: i.status === "ready" ? "var(--ok)" : i.status === "self-declared" ? "var(--warn)" : "var(--bad)" }}>
              <Icon name={i.status === "ready" ? "check" : i.status === "self-declared" ? "edit" : "x"} label={i.status === "ready" ? "Ready" : i.status === "self-declared" ? "Self-declared" : "Missing"} />
            </span>
            <span>{i.requirement.label} <span className="muted small" lang="ja">{i.requirement.label_ja}</span>
              {i.via && <span className="muted small"> · {i.via.label}</span>}</span>
            {i.status === "missing" && i.hints[0] && <span className="hint">How to get it: {i.hints[0].title}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
