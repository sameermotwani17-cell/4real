export default function Home() {
  return (
    <main className="page stack">
      <h1>4real · Global Citizen Passport</h1>
      <p className="muted">Prototype for Hackathon Theme C. Your verified trust, translated for every country. Nothing leaves this computer.</p>
      <div className="grid2">
        {[
          ["/demo", "Demo", "The recording page: TAP → TRANSLATE → BELONG."],
          ["/passport", "Digital passport", "Every signed card on the chip, and what's ready for a bank account."],
          ["/portal", "Institution portal", "The no-code side for banks, landlords and city halls."],
          ["/developers", "Developers", "The verification API in a few lines of code."],
          ["/setup", "Setup", "Connect the local AI model (Ollama) with live checks."],
        ].map(([href, t, d]) => (
          <a key={href} href={href} className="panel" style={{ textDecoration: "none", color: "inherit" }}>
            <h2>{t}</h2>
            <p className="muted" style={{ margin: 0 }}>{d}</p>
          </a>
        ))}
      </div>
    </main>
  );
}
