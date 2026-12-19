# 4real pitch kit: start here

**For:** the person building and delivering the pitch.
**Event:** APU Hackathon, Theme C "The Next Billion Global Citizens".
**Deadline:** Sun 20 Dec, 08:00. Preliminaries 09:30, final 10:30.
**Format:** 4:00 pitch (hard stop) + 2:00 Q&A. Submit 16:9 slides with a 60–90 s demo video **embedded in the slides**. Share as "Anyone with the link can view" and test in an incognito window.

## What 4real is, in one breath
A battery-free chip that snaps onto your phone holds your signed records from home (ID, bank, landlord). A private AI on your phone translates them into what a new country needs: Japanese name format, Japanese dates, the right forms, the unwritten rules. Nothing goes to the cloud. Banks and landlords get an answer they can trust in seconds. **Tagline: "Trust that moves with you."**

## Live prototype (works now)
- Demo (the main thing): https://4real-phi.vercel.app/demo
- All pages: https://4real-phi.vercel.app
- Code: https://github.com/sameermotwani17-cell/4real

## What's in this zip
| File / folder | Use it for |
|---|---|
| `01_STORY.md` | The story, the problem, the insight, the characters |
| `02_PITCH_SCRIPT.md` | The 4-minute script, timed, and the slide-by-slide outline |
| `03_DEMO_GUIDE.md` | Every link, click-by-click demo steps, the 60–90 s video script |
| `04_BRAND_KIT.md` | Colours, fonts, logo rules, tone of voice, slide style |
| `05_QA.md` | Judges' likely questions with honest answers |
| `06_TECHNICAL.md` | How it works: architecture, crypto, API, AI, code map, how to build on it |
| `brand/` | Logos (SVG + PNG) and the hero image |
| `chip/` | 3D renders of the hardware chip (for slides), plus `.glb` (3D) and `.stl` (3D print) |
| `screens/` | Screenshots of every page and every demo step (2x, ready for slides) |
| `reference/` | Source documents: full product spec, research, hardware spec, original brand brief |

## Using this with Gemini
1. Upload this zip, or the files in it, to Gemini.
2. Paste the prompt below.

```
You are my pitch coach and slide designer for a 4-minute hackathon pitch.
Read every file in this kit. 00_START_HERE.md explains the kit. The source of truth
for the product is reference/CONTEXT.md; for what is actually built, 06_TECHNICAL.md.

Help me build:
1. A 10–12 slide 16:9 deck outline (title, one main line, visual, speaker note per
   slide), following 02_PITCH_SCRIPT.md and the style in 04_BRAND_KIT.md. Use the
   images in screens/, chip/ and brand/ by file name.
2. A tightened 4:00 spoken script (about 520 words), timed per slide.
3. A 75-second demo video shot list and voiceover, following 03_DEMO_GUIDE.md.
4. Q&A drills: ask me 10 hard judge questions one at a time and grade my answers
   against 05_QA.md.

Rules:
- Don't invent statistics, quotes, partners or customers. Where a number would
  help, write [VERIFY: what to look up] instead.
- Keep the honesty lines: the chip is a concept (simulated in the demo), all banks
  and landlords are fictional "(demo)", the AI never changes signed data.
- Judging weights: Solution 25%, Problem 20%, Demo 20%, Impact 20%, Pitch 15%.
  Spend the time accordingly.
```

## The 3 things a judge must remember
1. **Trust exists, it's just untranslated.** Noura is trustworthy at home; Japan can't read it.
2. **One tap, the right format, verified.** Arabic name → katakana, Hijri date → Japanese era, and a forged card is caught.
3. **It translates meaning, not just words.** 「ちょっと難しいですね」 ("it's a bit difficult") is a polite "no", and 4real tells you what to do next.
