# Demo guide

## Links
| Page | Link | What it's for |
|---|---|---|
| Home | https://4real-phi.vercel.app | One-line pitch |
| **Demo** | https://4real-phi.vercel.app/demo | **The recording page**: TAP → TRANSLATE → BELONG |
| Passport | https://4real-phi.vercel.app/passport | Noura's signed records + the bank-readiness checklist |
| Chip | https://4real-phi.vercel.app/chip | 3D hardware model: rotate, explode, snap onto a phone |
| Institutions | https://4real-phi.vercel.app/portal | What a bank or landlord uses (no code needed) |
| Developers | https://4real-phi.vercel.app/developers | The verification API ("Stripe for Identity") |
| Setup | https://4real-phi.vercel.app/setup | Checks whether the local AI is running |

**Live AI vs saved answers.** The website on Vercel can't reach an AI running on someone's laptop, so it uses **saved answers** and the badge says "Saved answers". To show the **live local AI**, run the app on the laptop with Ollama (see `06_TECHNICAL.md` → "Run it locally") and open http://localhost:3000/demo. The badge then says "Live local model". Both are honest; the demo looks the same.

## The demo, click by click
Screenshots for each step are in `screens/`, named `demo-…`.

### Scene 1 · TAP: arriving (≈ 15 s)
1. Open `/demo`. → `demo-1a-start.png`
2. Click **Snap chip**. Her signed records load from the (simulated) chip. → `demo-1b-chip-snapped.png`
3. Click **Ask 4real**. It checks what's missing: register at City Hall first, with the Japanese sentence to say. → `demo-1c-whats-missing.png`
4. Click **Go to City Hall: file 転入届** (the moving-in notice). She receives a signed Japanese address record. → `demo-1d-city-hall.png`

*Say:* "Day one, she knows the right order. No wasted trips."

### Scene 2 · TRANSLATE: the bank (≈ 35 s, the main moment)
5. Click **Next: open a bank account**, then **Start check**. Kitahama Bank (demo) asks for 9 fields. Her phone lists exactly what's asked and where each answer comes from. → `demo-2a-bank-asks.png`
6. Click **Review translation**. → `demo-2b-review-translation.png`
   - Arabic name → katakana アルハルビー ヌーラ (made by the AI, confirmed by her)
   - Hijri 1424-05-12 → 平成15年7月12日 (Japanese era)
   - Address in Japanese order
   - Funds: "≥ ¥500,000", balance not shared
7. Click **Confirm and share**. The bank sees **"Verified · account can be opened"**. Each field shows **Signed**, **AI · you confirmed** (the katakana) or **Self-declared** (the phone number, which nobody signed). → `demo-2c-verified.png`, `demo-2c-verified-fields.png`
8. Click **Try a forged card**. It changes one word on her residence card (Student → Engineer, to get full work rights) and sends it again: **Rejected**, "Field status_of_residence doesn't match what the issuer signed". → `demo-2d-forged-rejected.png`

*Say:* "Same records, Japanese format, checked in seconds. Zero bytes to the cloud. And you can't fake it."

### Scene 3 · BELONG: finding a home (≈ 20 s)
9. Click **Next: find a home**. The landlord, Beppu Sakura Realty (demo), says 「ちょっと難しいですね…」. → `demo-3a-landlord.png`
10. Click **What does this mean?** → "A polite no; they're worried about a guarantor or rent history. Share your rent record and ask 何が必要ですか？ ('What would you need?')". → `demo-3b-polite-no-decoded.png`
11. Click **Share my rent history (24/24)**. → **"Verified · 審査OK · no local guarantor needed"**. → `demo-3c-rent-verified.png`
12. Optional: the coworker's 「今度ランチでも行きましょう」 ("let's do lunch sometime") → What does this mean? → usually a polite pleasantry, not a fixed plan.

*Say:* "It decodes the unwritten rules, not just the words."

### End · Recap (≈ 5 s)
13. Click **Recap**: 0 bytes sent to the cloud, only the requested bytes shared, 0 passport scans stored by the bank, 1 chip. → `demo-4-end-card.png`

## 75-second demo video
Record at **1920×1080** (or 1366×768), browser zoom 100%, in a clean browser window with no bookmarks bar. Record with OBS, Xbox Game Bar (Win+G) or Loom. Embed it in the slides.

| Time | On screen | Voiceover |
|---|---|---|
| 0:00–0:05 | `/demo` start screen | "Noura just landed in Beppu. Everything about her is in Arabic and on Saudi records." |
| 0:05–0:18 | Snap chip → Ask 4real → City Hall | "She snaps her 4real chip. Before anything else, it tells her: City Hall first, and here's what to say." |
| 0:18–0:35 | Bank asks → Review translation | "The bank needs nine things. Her Arabic name becomes katakana, her Hijri birth date becomes a Japanese era date, and her savings show only as 'over 500,000 yen'." |
| 0:35–0:47 | Confirm and share → Verified | "One tap. Verified in seconds. Every field signed by who issued it. Zero bytes to the cloud." |
| 0:47–0:55 | Try a forged card → Rejected | "Change her visa from Student to Engineer, and it's rejected: the signature no longer matches." |
| 0:55–1:08 | Landlord → What does this mean? → Share rent history → Verified | "The landlord says 'it's a bit difficult'. 4real knows that's a polite no, so she shares two years of on-time rent. No guarantor needed." |
| 1:08–1:15 | Recap counters | "Tap, translate, belong. 4real: trust that moves with you." |

**Tips:** do 2–3 takes and keep the smoothest one. Move the mouse slowly; pause half a second after each click. If you use the live local AI, the katakana step may take a few seconds: cut the wait in editing.

## If something breaks on stage
- No internet: the demo still runs on localhost with saved answers.
- Video won't play: click through `/demo` live (about 70 s).
- Anything else: show the screenshots in `screens/` in order.
