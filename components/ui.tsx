// Shared UI pieces for the "paper and seal" design. See docs/ux-spec.md.
import type { ReactNode } from "react";

type IconName = "check" | "x" | "warn" | "edit" | "ai" | "circle" | "wifi" | "plane" | "cloud" | "person" | "spark" | "bank" | "home" | "city" | "phone" | "arrow";

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M4 10.5l3.5 3.5L16 6" />,
  x: <path d="M5 5l10 10M15 5L5 15" />,
  warn: <><path d="M10 3l8 14H2z" /><path d="M10 8v4M10 14.5v.5" /></>,
  edit: <path d="M4 16l1-4 8-8 3 3-8 8zM12 5l3 3" />,
  ai: <><path d="M3 15l3.5-9L10 15M4.5 12h4" /><path d="M12 9h5M14.5 7v2M16.5 9c0 3-2 5-4.5 6M13 11c.8 1.6 2.3 3 4 4" /></>,
  circle: <circle cx="10" cy="10" r="6.5" strokeDasharray="2.5 2.5" />,
  wifi: <><path d="M2.5 8a11 11 0 0115 0M5 11a7 7 0 0110 0M7.5 14a3 3 0 015 0" /><circle cx="10" cy="16.5" r=".6" /></>,
  plane: <path d="M2 11l16-6-5 12-3-5zM10 12l3-4" />,
  cloud: <><path d="M6 15h8a3.5 3.5 0 00.5-7A5 5 0 005 9a3 3 0 001 6z" /><path d="M4 4l12 12" /></>,
  person: <><circle cx="10" cy="7" r="3" /><path d="M4 17c1-3.5 3.5-5 6-5s5 1.5 6 5" /></>,
  spark: <path d="M10 2.5l1.6 4.6 4.9.2-3.9 3 1.4 4.7L10 12.3l-4 2.7 1.4-4.7-3.9-3 4.9-.2z" />,
  bank: <><path d="M3 8l7-4 7 4M4 8v7M8 8v7M12 8v7M16 8v7M3 16.5h14" /></>,
  home: <><path d="M3 9.5L10 4l7 5.5M5 8.5V16h10V8.5" /><path d="M8.5 16v-4h3v4" /></>,
  city: <><path d="M3 16.5h14M5 16V8l5-3 5 3v8M8 16v-3h4v3M8 10h.5M11.5 10h.5" /></>,
  phone: <><rect x="6" y="2.5" width="8" height="15" rx="2" /><path d="M9 15h2" /></>,
  arrow: <path d="M4 10h12M11 5l5 5-5 5" />,
};

export function Icon({ name, size = 16, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      {PATHS[name]}
    </svg>
  );
}

/** The 4real mark: a vermilion seal with a "4". Placeholder until the brand system is final. */
export function SealMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10.2" fill="none" stroke="#E8412C" strokeWidth="2.4" />
      <path d="M13.6 6.2L7.4 14.3h8.4M13.6 6.2v11.4" fill="none" stroke="#E8412C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type Status = "verified" | "ai-confirmed" | "self-declared" | "missing" | "failed";

const STATUS: Record<Status, { cls: string; icon: IconName; text: string }> = {
  verified: { cls: "ok", icon: "check", text: "Verified" },
  "ai-confirmed": { cls: "ai", icon: "ai", text: "AI · you confirmed" },
  "self-declared": { cls: "warn", icon: "edit", text: "Self-declared" },
  missing: { cls: "missing", icon: "circle", text: "Missing" },
  failed: { cls: "bad", icon: "x", text: "Failed" },
};

/** Status is always icon + word + colour. */
export function StatusTag({ s, text }: { s: Status; text?: string }) {
  const m = STATUS[s];
  return <span className={"tag " + m.cls}><Icon name={m.icon} size={13} />{text ?? m.text}</span>;
}

export function Eyebrow({ children, icon }: { children: ReactNode; icon?: IconName }) {
  return <div className="eyebrow">{icon ? <Icon name={icon} size={13} /> : <span className="dot" />}{children}</div>;
}
