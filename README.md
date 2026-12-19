# 4real

**Global Citizen Passport: a "Stripe for Identity" for people who live in more than one country.**

A battery-free magnetic chip that snaps onto your phone holds signed proofs from your government, bank, university and past landlords. Tap it, and a private AI running on your phone turns that trust into the exact format a new country needs (bank KYC, housing, city hall), with zero cloud upload. The same app then decodes the unwritten local rules and lets you join local hubs as a verified human.

Japan first, then the world. Built for Hackathon Theme C: *The Next Billion Global Citizens*.

## Run the prototype (Windows)

Full step-by-step guide: **[docs/SETUP_WINDOWS.md](docs/SETUP_WINDOWS.md)**

```powershell
git clone https://github.com/sameermotwani17-cell/4real.git
cd 4real
npm install
ollama pull qwen2.5:3b
ollama create 4real-japan -f ollama\Modelfile
npm run dev
```

Then open http://localhost:3000.

| Page | What it is |
|---|---|
| `/demo` | The recording page: TAP → TRANSLATE → BELONG, about 60 seconds |
| `/passport` | The digital passport and the bank-readiness checklist |
| `/chip` | The hardware chip as an interactive 3D model (explode, snap to phone, download .glb/.stl) |
| `/portal` | The institution side (no-code): templates, live checks, log |
| `/developers` | The verification API |
| `/setup` | Live Ollama checks and a test button |

Without Ollama the app still runs on saved answers (the badge says so).

## What's inside

- `lib/credentials.ts`, `lib/crypto.ts`: Ed25519-signed credentials with selective disclosure (salted field digests).
- `lib/wallet.ts`: the phone side: picks only the requested fields and signs the answer with the chip key.
- `lib/verifier.ts`: the institution side: checks signatures, nonce and expiry, fills the Japanese form.
- `lib/translate/`: Hijri → Gregorian → Japanese era, katakana checks, Japanese address order.
- `lib/copilot.ts`, `ollama/Modelfile`: the local AI (Ollama), with rule-pack facts as a cheat sheet.
- `data/persona.ts`: the demo person (Saudi student moving to Beppu); change it here.
- `data/rulepacks/beppu.json`: the Beppu City Rule Pack.
- `npm test`: core tests (verification, tamper, replay, gap check, conversions).

## Docs

- [Product context & technical spec](docs/CONTEXT.md)
- [Windows setup guide](docs/SETUP_WINDOWS.md)
- [Bank account research](docs/research/japan-bank-account.md)
- [Pitch Q&A](docs/PITCH_QA.md)
