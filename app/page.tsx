const problems = [
  ["Wrong script", "Her Arabic ID doesn’t match the katakana the bank form asks for."],
  ["Wrong calendar", "Her birth date is in the Hijri calendar. Japanese forms use eras like 平成."],
  ["No guarantor", "Landlords want a Japanese guarantor. Her rent record from home doesn’t count."],
  ["Wrong order", "No address, so no bank. No bank, so no phone and no flat."],
];

const steps = [
  ["Tap", "Snap the chip to the phone. Records her home country signed appear, and 4real shows what’s missing for a bank account and where to go first."],
  ["Translate", "The bank asks. Her Arabic name becomes katakana and her Hijri birth date becomes a Japanese era date. The bank sees signed fields and nothing more. A forged card is rejected."],
  ["Belong", "The landlord says 「ちょっと難しいですね」. 4real explains it’s a polite no, and her verified rent history from home replaces the guarantor."],
];

const trust = [
  ["0 bytes", "of identity data sent to the cloud"],
  ["On your device", "the AI runs locally and never changes signed data"],
  ["Only what’s asked", "the bank gets the fields it needs, not your passport"],
  ["Fakes fail", "change one word and the signature breaks"],
];

export default function Home() {
  return (
    <main className="page home">
      <section className="intro">
        <div>
          <div className="eyebrow">The global citizen passport · Japan prototype</div>
          <h1>Your verified life, readable in any country<span>.</span></h1>
          <p>For everyone who moves. Your whole verified life stays with you, and the country you’re in reads the one fact it asks for, in its own language, format and rules.</p>
          <div className="row">
            <a className="action" href="/demo">Walk through Noura’s first week <span>→</span></a>
            <a className="secondary" href="/portal">For institutions →</a>
          </div>
        </div>
        <div className="terrain">
          <img src="/brand/chip-06.webp" alt="The vermilion 4r seal on a layered paper map" fetchPriority="high" />
        </div>
      </section>

      <section className="hsection" aria-labelledby="problem">
        <div className="eyebrow">The problem</div>
        <h2 id="problem">Move country, and your history stops counting.</h2>
        <p className="lede">Noura is a student from Riyadh who just landed in Beppu. Her records are real. Nobody here can read them.</p>
        <div className="problems">
          {problems.map(([t, d], i) => <article key={t}><small>0{i + 1}</small><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>

      <section className="hsection" aria-labelledby="how">
        <div className="eyebrow">How it works</div>
        <h2 id="how">Tap. Translate. <span className="seal">Belong.</span></h2>
        <div className="journey">
          {steps.map(([title, text], i) => <article key={title}>
            <div className="row"><img src={"/brand/" + title.toLowerCase() + ".svg"} width="31" height="31" alt="" /><h2>{title}</h2><small>0{i + 1}</small></div>
            <p>{text}</p>
          </article>)}
        </div>
        <a className="action" href="/demo">Try it: 3 short scenes <span>→</span></a>
      </section>

      <section className="hsection split" aria-labelledby="who">
        <div>
          <div className="eyebrow">Who it’s for</div>
          <h2 id="who">Everyone who moves uses it free. <span className="seal">Institutions pay.</span></h2>
        </div>
        <div className="who">
          <article><small>User · free</small><h3>Anyone who moves country</h3><p>Students, workers, families. We start with international students in Beppu.</p><a href="/passport">See Noura’s passport →</a></article>
          <article><small>Payer · first</small><h3>Universities</h3><p>They already run City Hall and bank sessions for new students. 4real makes them faster.</p><a href="/portal">Institution portal →</a></article>
          <article><small>Payer · next</small><h3>Banks, landlords, city halls</h3><p>A fee per check, for signed records they can read instead of paper they can’t.</p><a href="/developers">Verification API →</a></article>
        </div>
      </section>

      <section className="metrics trust" aria-label="Private by design">
        {trust.map(([b, s]) => <div key={b}><b>{b}</b><small>{s}</small></div>)}
      </section>

      <footer className="row"><span>4real · Japan prototype · demo data and issuers are fictional</span><a href="/chip">The chip →</a><a href="/setup">Run the AI locally →</a></footer>
    </main>
  );
}
