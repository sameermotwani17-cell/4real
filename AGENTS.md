# 4real: notes for Codex (frontend redesign)

Your job is the **visual design** of the app. The logic, crypto, API and demo flow already work and are tested: don't change how they work.
Product background: `docs/CONTEXT.md`. Brand: `docs/BRAND_PROMPT.md`. Other agent notes: `CLAUDE.md`.

**Update (19 Dec):** a full "paper and seal" redesign is already on `main` (spec: `docs/ux-spec.md`, screenshots: `docs/ux-screens/`). Build on it: reuse the tokens in `app/globals.css` and the parts in `components/ui.tsx` (`Icon`, `SealMark`, `StatusTag`, `Eyebrow`) instead of starting a new base system. Check contrast with `node scripts/check-contrast.mjs`.

## Free to restyle
- `app/globals.css` (put brand tokens here as CSS variables), `app/layout.tsx` (nav)
- Pages: `app/page.tsx`, `app/passport/page.tsx`, `app/portal/page.tsx`, `app/developers/page.tsx`, `app/setup/page.tsx`
- The markup and classes in `app/demo/DemoClient.tsx`
- `components/PassportView.tsx`, `components/Checklist.tsx`, `components/AiBadge.tsx`, `components/AiAnswer.tsx`, `components/ui.tsx`, `components/Nav.tsx`
- The page around the 3D chip: `app/chip/page.tsx`

## Don't touch
- `lib/**`, `data/**`, `app/api/**`, `ollama/Modelfile`, `tests/**`, `package.json` scripts.
- The chip model: `components/chip/build.ts` (sizes are tested against `docs/hardware/CHIP.md`).
- In `DemoClient.tsx`, keep:
  - all state and the scene order (1 TAP → 2 TRANSLATE → 3 BELONG → End)
  - every `api(...)` call, with the same body, including `{ presentation, request }` sent to `/api/v1/verifications/verify`
  - the "Try a forged card" button and what it does

## Must stay visible (judges check these; they are the product's honesty rules)
- **Five field states, each with an icon or shape (not colour alone):**
  - verified ✅
  - AI-made and confirmed by the user ("AI · you confirmed")
  - self-declared ⚠️ (never shown as verified)
  - missing
  - failed/rejected ❌
- **The signed original next to its Japanese version.** Arabic name → katakana; Hijri date → Japanese era. Keep the `.rtl` class (right to left) on Arabic text.
- **The counters** "0 bytes to cloud" and "1 chip = 1 verified person", and the Online/Offline badge.
- **The AI badge:** "Live local model" vs "Saved answers".
- **"(demo)"** after every issuer and institution name.

## Brand
- Signature colour: seal vermilion `#E8412C`. Ink `#14161F`. Paper `#F6F2EA`.
- Don't copy any real bank, government or company look.
- Keep dependencies small. Prefer CSS and Google Fonts; no big UI kits.
- The demo is screen-recorded at **1366×768 and 1920×1080**: check that both fit without scrolling inside the phone frame.

## Before you push
1. `npm test` (all tests pass) and `npm run build` (no errors).
2. `npm run dev`, then click through `/demo`:
   - Scene 1: snap chip → gap check → City Hall
   - Scene 2: bank → double-tap → ✅, then "Try a forged card" → ❌
   - Scene 3: landlord → ✅
   - End card
3. Open `/passport`, `/chip`, `/portal`, `/developers`, `/setup`: there should be no console errors.

## Git
Work on a branch and open a pull request. `main` auto-deploys to the live demo at https://4real-phi.vercel.app, so don't push to it directly.
