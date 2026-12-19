import { Eyebrow, SealMark } from "@/components/ui";

const TILES: [string, string, string][] = [
  ["/demo", "Watch the demo", "Noura from Saudi Arabia opens a bank account and finds a home in Beppu. Tap, translate, belong."],
  ["/passport", "Digital passport", "Every signed card on the chip, and what's ready for a bank account."],
  ["/chip", "The chip", "The hardware concept in 3D: layers, magnets, and how it snaps onto a phone."],
  ["/portal", "Institution portal", "For banks, landlords and city halls with no IT team."],
  ["/developers", "Developers", "The verification API in three calls."],
  ["/setup", "Setup", "Connect the local AI (Ollama) with live checks."],
];

export default function Home() {
  return (
    <main className="page stack lg">
      <div className="pagehead" style={{ padding: "24px 0 8px" }}>
        <Eyebrow>Hackathon prototype · Theme C</Eyebrow>
        <h1 style={{ fontSize: 44, display: "flex", gap: 14, alignItems: "center" }}><SealMark size={44} />Trust that moves with you.</h1>
        <p className="lede">4real is a global citizen passport. One chip holds your signed records; an AI on your phone translates them into each country&apos;s format. Nothing goes to the cloud.</p>
        <div className="row" style={{ marginTop: 8 }}><a className="btn primary" href="/demo">Start the demo</a><a className="btn" href="/chip">See the chip</a></div>
      </div>
      <div className="grid2">
        {TILES.map(([href, t, d]) => (
          <a key={href} href={href} className="panel tile">
            <h2>{t}</h2>
            <p className="muted">{d}</p>
            <span className="go">Open →</span>
          </a>
        ))}
      </div>
    </main>
  );
}
