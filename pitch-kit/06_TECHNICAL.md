# Technical guide: how 4real works and how to build on it

Code: https://github.com/sameermotwani17-cell/4real · Live: https://4real-phi.vercel.app
Stack: Next.js 15 (App Router) · React 19 · TypeScript · @noble/ed25519 + @noble/hashes (crypto) · Ollama (local AI) · three.js (3D chip) · vitest (18 tests) · deployed on Vercel.

## 1. Architecture
```
 ISSUERS (demo keys)                CHIP (simulated)              PHONE APP + LOCAL AI                 INSTITUTION
 Saudi ID · Saudi passport   ──▶   signed credentials     ──▶   picks only the requested    ──▶   portal or API
 Japan immigration · Beppu          + the holder's key            fields, formats them for          checks every
 City Hall · Al-Noor Bank           (secure element in            Japan, signs the answer           signature, gets
 · Riyadh Homes (all "(demo)")      the real product)             with the chip key                 a filled form
                                                                  AI: Ollama "4real-japan"
                                                                  0 bytes to the cloud
```
**Two layers, strictly separate:**
- **The chip** holds only keys and signed data. It has no AI, which keeps it small, cheap and battery-free.
- **The phone** does the language, formatting and cultural reasoning with a small local model. The AI never creates or changes signed data; anything it writes (the katakana) is labelled and confirmed by the user.

## 2. Credentials and crypto (`lib/crypto.ts`, `lib/credentials.ts`)
- **Keys:** Ed25519. Identities are DIDs built from public keys.
- **Credentials, SD-JWT style:** the issuer signs a list of **salted digests**, one per field, never the values. The holder keeps the values and salts ("disclosures").
- **Selective disclosure:** to answer a request, the phone reveals only the needed disclosures. The verifier hashes each one and checks it's in the issuer-signed digest list. Unrequested fields (balance, ID numbers) are never sent.
- **Presentation:** the phone (chip key) signs the bundle together with the request's **nonce**. This binds the answer to one request, so a replay is rejected.
- **Tampering:** change any value (e.g. Student → Engineer) and its digest no longer matches the issuer's signature → **Rejected**, naming the field.
- **Threshold claims:** "funds ≥ ¥500,000" is an issuer-signed yes/no today. Zero-knowledge range proofs are the production upgrade.
- **Revocation:** the verifier checks a revoked list (`store.revoked`); in production it would be a public status list.

## 3. Verification API ("Stripe for Identity")
| Endpoint | What it does |
|---|---|
| `POST /api/v1/verifications/request` `{ "template_id": "bank_account" }` | The institution asks for a proof policy. Returns a **signed** request: `request_id`, required claims (with Japanese labels), `nonce`. Signed so it works across serverless instances |
| `POST /api/v1/verifications/verify` `{ presentation, request }` | Checks issuer signatures, disclosures, the holder signature, the nonce (one use), revocation and trusted issuers. Returns `verification_status`, a filled Japanese form with a status per field, and the bytes received |
| `GET /api/v1/verifications` | Recent verification log (the portal shows it) |
| `POST /api/v1/copilot` | The local AI: tasks `transliterate_name`, `decode_phrase`, `gap_advice`, `local_tip`. Invalid input → 400 |
| `/api/demo/wallet`, `/api/demo/issue` | Demo only: Noura's simulated chip contents |
| `/api/setup/status`, `/api/setup/test` | Checks Ollama and the model |

Templates (`lib/templates.ts`): `bank_account`, `rental`, `city_hall`. Each lists requirements (name_latin, name_kana, dob, nationality, status, address, my_number, phone, funds, rent) and which credentials can satisfy them.

## 4. Translating to the country (`lib/translate/`)
Fixed, tested code (no AI):
- `dates.ts`: Hijri (Umm al-Qura) → Gregorian → Japanese era (平成15年7月12日), using the built-in Intl calendars.
- `address.ts`: Japanese order (〒 postcode → Prefecture → City → Chōme).
- `name.ts`: katakana validation (full-width, field length).
- `status.ts`: residence status in Japanese (Student → 留学).

**The local AI** (`lib/copilot.ts`, `lib/ollama.ts`, `ollama/Modelfile`):
- **Model:** `4real-japan`, built from `qwen2.5:3b` with a system prompt and worked examples (e.g. 「ちょっと難しいですね」 = a polite no).
- **Grounding:** answers are grounded in the **City Rule Pack** `data/rulepacks/beppu.json` (15 entries built from official Beppu City, Japan Post Bank, Japan Pension Service and APU sources; each lists its source links and whether it is "official" or "reported").
- **Tasks:**
  - `transliterate_name`: Arabic/Latin → katakana; code-checked, then confirmed by the user.
  - `decode_phrase`: what someone really means.
  - `gap_advice`: what's missing and what to do first, with the Japanese sentence to say.
  - `local_tip`: local everyday rules.
- **Fallback:** if Ollama isn't running, saved answers (`data/copilot-fallback.ts`) are used, and the UI says "Saved answers" honestly.

## 5. Code map
```
app/                 pages: / · /demo (DemoClient.tsx) · /passport · /chip · /portal · /developers · /setup
app/api/             the endpoints above
components/          Navigation, PassportView, Checklist, AiBadge, AiAnswer, chip/ (3D model)
lib/                 crypto · credentials · wallet (phone side) · verifier (institution side) · gaps · templates · translate/ · copilot · ollama · rulepack · store
data/persona.ts      Noura + fictional issuers (change the demo person here, one file)
data/rulepacks/      Beppu City Rule Pack
ollama/Modelfile     the 4real-japan model
tests/core.test.ts   18 tests: signatures, tamper, replay, selective disclosure, dates, katakana, API, chip size
docs/                CONTEXT (product spec), research, hardware/CHIP.md, brand
```

## 6. Run it locally (Windows)
Needs Node.js, Git and Ollama.
```powershell
git clone https://github.com/sameermotwani17-cell/4real.git
cd 4real
npm install
ollama pull qwen2.5:3b
ollama create 4real-japan -f ollama\Modelfile
npm run dev
```
Open http://localhost:3000/setup: every check should be green, and the badge should say "Live local model". Test the model on its own:
```powershell
ollama run 4real-japan "「ちょっと難しいですね」はどういう意味？"
```
Before pushing: `npm test` and `npm run build`. Pushing to `main` deploys to Vercel automatically.

## 7. Building on it
- **New country:** add a rule pack in `data/rulepacks/`, its templates in `lib/templates.ts`, the formatting rules in `lib/translate/`, and examples in a new Modelfile. No new app.
- **New institution flow** (e.g. clinic, employer): add a template listing its requirements; the portal and API pick it up.
- **New issuer:** add a key and issuer info in `data/persona.ts` and to the trusted issuers.
- **New AI skill:** add a task in `lib/copilot.ts` (with input checks and a saved fallback answer).
- **Change the demo person:** edit `data/persona.ts` only.

**Rules every change must keep:**
- Zero cloud upload of identity data.
- Every claim is signed by an issuer; user-typed values are "self-declared".
- The AI never creates or changes signed data.
- Share only what's requested.
- Fictional issuers are labelled "(demo)".

## 8. Hardware chip (concept: `reference/CHIP.md`, renders in `chip/`)
- **Size:** 85.6 × 54 × 2.2 mm, card-size, zirconia ceramic. No battery: the phone's NFC field powers it during a tap.
- **Stack (5 layers):**
  1. back plate
  2. antenna inlay: a 4-turn NFC + FeliCa loop, with the secure element and touch controller
  3. ferrite shield
  4. 16 N52 magnets in a MagSafe-style ring, plus an orientation magnet
  5. front shell: ISO 7816 contact pads, a titanium touch strip and the vermilion 4r seal
- **Security:** an EAL6+-class secure element, so keys never leave it. The touch strip confirms physical presence for high-assurance signing.
- **Open questions:** FeliCa licensing; Ed25519 support on certified secure elements; antenna position varies by phone; 2.2 mm is too thick for card slots.
- **Prototype path:** 3D-print `chip/4real-chip-prop.stl`, add a MagSafe ring and an NFC tag (e.g. NTAG 424 DNA), then a JavaCard dev card for a real secure element.
- **Interactive model:** https://4real-phi.vercel.app/chip
