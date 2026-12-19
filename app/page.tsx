const steps = [
  ["Tap", "Connect your chip to see the records your bank, school and landlord signed."],
  ["Translate", "See your name in katakana and your birth date in the Japanese calendar."],
  ["Belong", "Show a landlord you paid 24 months of rent on time. Keep the amount private."],
];
export default function Home() {
  return (
    <main className="page home">
      <section className="intro">
        <div>
          <div className="eyebrow">Global citizen passport</div>
          <h1>Trust that<br/>moves with you<span>.</span></h1>
          <p>Take your verified records abroad. Share what a bank or landlord needs in the local language and format.</p>
          <div className="row">
            <a className="action" href="/demo">Start the demo <span>→</span></a>
            <a className="secondary" href="/portal">For institutions →</a>
          </div>
        </div>
        <div className="terrain">
          <img src="/brand/chip-06.webp" alt="Red NFC chip with the 4r monogram on a layered paper map" fetchPriority="high" />
        </div>
      </section>
      <section className="journey" aria-label="How it works">
        {steps.map(([title, text], i) => <article key={title}>
          <div className="row"><img src={"/brand/" + title.toLowerCase() + ".svg"} width="31" height="31" alt="" /><h2>{title}</h2><small>0{i+1}</small></div>
          <p>{text}</p>
        </article>)}
      </section>
      <footer className="row"><span>4real · Japan prototype</span><a href="/passport">Explore Noura’s passport →</a><a href="/developers">Verification API →</a></footer>
    </main>
  );
}
