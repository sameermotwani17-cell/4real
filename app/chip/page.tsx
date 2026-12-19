"use client";
import dynamic from "next/dynamic";

const ChipViewer = dynamic(() => import("@/components/chip/ChipViewer"), { ssr: false, loading: () => <div className="panel muted">Loading 3D model…</div> });

const SPEC: [string, string][] = [
  ["Size", "85.6 × 54.0 × 2.2 mm (credit-card outline, ID-1)"],
  ["Body", "Zirconia ceramic, matte obsidian"],
  ["Power", "No battery: powered by the phone's NFC field during a tap"],
  ["Radio", "ISO/IEC 14443 A/B NFC + FeliCa (JIS X 6319-4), one 4-turn perimeter antenna"],
  ["Security", "Secure element, EAL6+ class: keys never leave it (Ed25519, P-256), 64 KB for credentials"],
  ["Attach", "16-magnet MagSafe-style ring + orientation magnet; ring adapter for other phones"],
  ["Presence", "Brushed-titanium touch strip: touch it during a tap for high-assurance signing"],
  ["Fallback", "ISO/IEC 7816 contact pads for kiosks and gates"],
];

export default function ChipPage() {
  return (
    <main className="page stack">
      <div>
        <div className="eyebrow">Hardware concept · Not yet manufactured</div>
        <h1 style={{ marginBlock: 14 }}>The 4real chip</h1>
        <p className="muted" style={{ margin: 0, maxWidth: "75ch" }}>Concept design and 3D model. It holds your signed credentials and your key; the AI stays on the phone. Not yet manufactured: in the demo, &quot;Snap chip&quot; stands in for it.</p>
      </div>
      <ChipViewer />
      <div className="panel">
        <h2>Specification (concept)</h2>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {SPEC.map(([k, v]) => (
              <tr key={k} style={{ borderTop: "1px solid var(--line)" }}><th style={{ textAlign: "left", padding: "6px 12px 6px 0", width: 120 }}>{k}</th><td style={{ padding: "6px 0" }}>{v}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">Full design notes, parts and open questions: <code>docs/hardware/CHIP.md</code> in the repo.</p>
      </div>
    </main>
  );
}
