# 4real UX spec: "paper and seal"

Status: implemented (Dec 2026). Applies to `/demo`, `/passport`, `/chip`, `/portal`, `/developers`, `/setup` and `/`.

## Problems with the first version
- Emojis were doing the work of icons (✅ 🏦 🏠 🧠 🔒 ☁️), so every screen looked different.
- The blue accent wasn't the brand, and red was used for both brand and danger.
- The demo had 5 pills in the header and no "what do I do now" line, so the viewer had to guess.
- You couldn't see at a glance which side is the phone and which is the bank.
- Status was mostly shown by colour.

## Principles
1. **One primary action per screen.** It's the only filled (ink) button. Everything else is outline or text.
2. **Say where we are.** Every demo scene opens with a one-line caption ("Step 2 of 3 · …"). Each side has a label: `ON NOURA'S PHONE` / `AT THE BANK (demo)`.
3. **Status = icon + word + colour,** never colour alone. One component (`StatusTag`) is used everywhere.
4. **Vermilion is precious.** It's used for the brand mark, the active step, and the verified seal. It is not used for errors or for ordinary buttons.
5. **The honesty labels stay visible:** signed original next to the translation, "AI · you confirmed", self-declared, "(demo)", 0 bytes to the cloud, the AI source.

## Tokens (`app/globals.css`)
| Token | Value | Use |
|---|---|---|
| `--paper` | #F6F2EA | page background |
| `--surface` | #FFFDF9 | panels |
| `--ink` | #14161F | text, primary buttons, phone bezel |
| `--mute` | #5E6170 | secondary text (5.5:1 on paper) |
| `--line` | rgba(20,22,31,.12) | hairlines |
| `--seal` | #E8412C | brand mark, active step, seal (decorative or large text only) |
| `--seal-ink` | #B8321F | vermilion as small text (5.35:1 on paper) |
| `--ok` / `--ok-bg` | #1E6B45 / #E4F1E8 | verified |
| `--ai` / `--ai-bg` | #4338A3 / #ECEAF8 | AI-made, user confirmed |
| `--warn` / `--warn-bg` | #8A5300 / #FBEFD7 | self-declared, incomplete |
| `--bad` / `--bad-bg` | #8F1D14 / #F8E3E0 | failed, rejected, missing |

- Radius: 10 px (controls), 14 px (panels), 34 px (phone).
- Spacing: steps of 4 px (8 / 12 / 16 / 24 / 32).
- Type: Inter for UI, Noto Naskh Arabic for Arabic, and the system Japanese font (Yu Gothic UI on Windows). Sizes 13 / 15 / 18 / 22 / 30 / 44.
- Motion: 200–400 ms ease-out, no bounce. Under `prefers-reduced-motion`, motion is turned off.

## Components
- **Nav:** wordmark with the vermilion seal "4" and an active-page underline. Links: Demo, Passport, Chip, Portal, Developers, Setup.
- **Button:** `primary` (ink filled), default (outline), `quiet` (text). Minimum 44 px high, 3 px visible focus ring.
- **StatusTag:** `verified` ✓ Verified · `ai-confirmed` "A→ア AI · you confirmed" · `self-declared` ✎ Self-declared · `missing` ○ Missing · `failed` ✕ Failed.
- **ResultBanner:** large title + reason. The success banner carries the round vermilion seal; rejected uses ✕ in `--bad`.
- **TrustBar** (demo header): Online/Offline · 0 bytes to cloud · 1 chip = 1 verified person · AI source. One line, all the same style.
- **Stepper:** 1 Tap · 2 Translate · 3 Belong · End. The active step is underlined in vermilion, with `aria-current="step"`.

## Demo journey and states
| Scene | Caption | Primary action | States covered |
|---|---|---|---|
| 1 Tap | Day 1 in Beppu. Snap the chip on. | Snap chip → Ask what's missing → Go to City Hall | no chip, loading, gap list (7/9), AI answer (live or saved), registered ✓ |
| 2 Translate | The bank asks; Noura shares only what's needed. | Start check → Double-tap to share → Try a forged card | waiting, consent list, morph field by field, verified, rejected, incomplete |
| 3 Belong | A polite "no" turns into a yes. | What does this mean? → Share rent history | AI decode, rent verified, coworker decode |
| End | Trust that moves with you. | Restart | counters |
- AI offline: the answer shows "Saved answer" honestly. It never claims to be live.
- Network loss: the TrustBar switches to "Offline". The demo still works locally.

## Accessibility acceptance
- Text contrast ≥ 4.5:1 (checked with `scripts/check-contrast.mjs`).
- Every control is reachable by keyboard in visual order, with a visible focus ring. The demo's double-tap also has a button.
- Status is never shown by colour alone. Arabic text has `dir="rtl"` and `lang="ar"`; Japanese has `lang="ja"`.
- The demo result banners use `role="status"` so screen readers hear the outcome.
- Fits 1366×768 and 1920×1080 with no horizontal scroll.

## QA scenarios
1. `/demo`: click through every scene, plus the forged card; check each result banner.
2. Tab through `/demo` and `/portal` with the keyboard only.
3. Screenshots at 1366×768 and 1920×1080 for each scene: `docs/ux-screens/`.
4. `npm test`, `npm run build`, and the routes scan stay green.
