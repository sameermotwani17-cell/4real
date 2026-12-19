# The 4-minute pitch

Hard stop at 4:00, then 2:00 Q&A. Spoken pace is about 130 words a minute, so the script is about 520 words including the video. Times map to the judging weights: Solution 25%, Problem 20%, Demo 20%, Impact 20%, Pitch & teamwork 15%.

## Timed script

**[0:00–0:30] Hook + problem (Problem 20%)** · *Slide 2–3*
> "Meet Noura. At home in Riyadh she has a national ID, a bank account with savings, and two years of rent paid on time. Then she moves to Beppu to study. At the bank, the form wants her name in katakana. Her ID says she was born in 1424, the Hijri year. The landlord wants a Japanese guarantor. Overnight, everything that made her trustworthy stops counting. We call it the trust reset, and it happens on every move, to millions of students and workers."

**[0:30–0:50] Insight** · *Slide 4*
> "Here's what everyone misses: Noura's trust isn't missing. It's untranslated. It's in the wrong script, the wrong calendar, the wrong format, and nobody can check that it's real. And some walls aren't on any form: when a landlord says 'chotto muzukashii', 'it's a bit difficult', that's a polite no."

**[0:50–1:20] Solution (Solution 25%)** · *Slide 5–6*
> "4real is trust that moves with you. A battery-free chip snaps onto your phone. It holds records signed by the people who know you: your government, your bank, your landlord. A private AI on the phone, fully offline, translates them into exactly what Japan needs. Zero bytes go to the cloud. Banks get a verified answer in seconds, through a portal or one API. We call it Stripe for identity."

**[1:20–2:35] Demo video, 75 s (Demo 20%)** · *Slide 7*
Play the video (script in `03_DEMO_GUIDE.md`). Talk over it lightly, or let its voiceover run.

**[2:35–3:05] Why it's different and why it's safe** · *Slide 8*
> "Every field is signed by its issuer. Change one character and it fails, as you saw with the forged card. Noura shares only what's asked: the bank sees 'funds over 500,000 yen', never her balance. And the AI never changes signed data: anything it writes is labelled 'AI, you confirmed'. Wallets can't translate, translators can't verify, cloud AIs leak. We do all three, on the device."

**[3:05–3:40] Impact + business (Impact 20%)** · *Slide 9*
> "We start in Japan, with students, through universities that issue credentials and hand out chips. Institutions pay per verification: cheaper and safer than storing passport copies. Each new country is a small rule pack, not a new app: Japan today, then [next market] and beyond. [VERIFY one market-size number, with source.]"

**[3:40–4:00] Close (Pitch 15%)** · *Slide 10*
> "Noura didn't need new trust. She needed hers translated. 4real: trust that moves with you. Thank you."

## Slide outline (16:9)
| # | Title / main line | Visual (from this kit) | Notes |
|---|---|---|---|
| 1 | **4real**: Trust that moves with you. | `brand/4real.png` big on paper; `brand/4r.png` | Team names, Theme C |
| 2 | Meet Noura | `screens/page-02-passport.png` cropped to her records | One fictional person = the whole story |
| 3 | The trust reset | Three icons: script (ノ), calendar, guarantor. The phrase 「ちょっと難しいですね」 | Problem: format, proof, meaning |
| 4 | Her trust isn't missing. It's untranslated. | One sentence on paper, the word "untranslated" in vermilion | The insight slide. Keep it nearly empty |
| 5 | How 4real works | Chip → phone AI → bank. Use `chip/chip-on-phone.png` | 3 parts: chip, private AI, portal/API |
| 6 | The chip | `chip/chip-exploded.png` + 4 specs: card-size, no battery, NFC + FeliCa, secure element | Say clearly: concept design, simulated in the demo |
| 7 | Demo | Embedded 75 s video | TAP → TRANSLATE → BELONG |
| 8 | Verified, private, honest | `screens/demo-2c-verified-fields.png` + `screens/demo-2d-forged-rejected.png` | Signed / AI · you confirmed / Self-declared labels |
| 9 | Japan first, then everywhere | Simple map-free roadmap: students → workers → new countries; pricing line | Impact + business model |
| 10 | Trust that moves with you. | `screens/demo-4-end-card.png` counters: 0 bytes to cloud, 0 passport scans stored | Close + thank you |
| 11 (backup) | Under the hood | `screens/page-05-developers.png`; architecture diagram from `06_TECHNICAL.md` | For Q&A only |
| 12 (backup) | What's real vs simulated | Table from `05_QA.md` | For Q&A only |

## Delivery tips
- **Lead with Noura, not the tech.** Judges remember a person.
- **One idea per slide.** If a slide needs a paragraph, it's two slides.
- **Say "fictional" and "simulated" once, early and calmly.** Honesty scores; being caught overselling costs.
- **Practise the hard stop.** At 3:30 you should be on the impact slide. Cut the "why different" lines if you're late.
- **Pass the Q&A between teammates** (pitch & teamwork is scored): one person on the product, one on the tech.
- **Backup:** if the video won't play, open https://4real-phi.vercel.app/demo and click through live (it works offline from saved answers).
