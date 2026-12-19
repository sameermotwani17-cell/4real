# 4real — notes for coding agents

- Read `docs/CONTEXT.md` first: it is the source of truth for the product (Global Citizen Passport, "Stripe for Identity"), its three levels (Institutional, Local, Individual) and the verification API shape.
- Status: hackathon prototype built (Next.js app). See `README.md` for the layout. Run `npm test` and `npm run build` before pushing.
- Core principles that any change must keep: zero cloud upload of identity data; every claim signed by an issuer (no self-issued claims; user-typed values are "self-declared"); AI runs on the device (Ollama locally), never on the chip, and never creates or changes signed data; selective disclosure (share only the requested fields).
- The demo person lives in `data/persona.ts` (one file). Demo issuers are fictional and labelled "(demo)".
- First market is Japan (katakana furigana, Prefecture → City → Chōme address order, Japanese era dates, FeliCa).
- Frontend: a "paper and seal" redesign is in place (`docs/ux-spec.md`, tokens in `app/globals.css`, parts in `components/ui.tsx`). Rules for what may change and what must stay visible are in `AGENTS.md` (Codex also reads it). Follow them too.
- Hardware chip concept: `docs/hardware/CHIP.md`; 3D model in `components/chip/`, shown at `/chip`.
- The demo must keep working without Ollama (saved answers in `data/copilot-fallback.ts`).
