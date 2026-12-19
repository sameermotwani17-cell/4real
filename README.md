<p align="center">
  <img src="docs/readme/hero.svg" alt="4real: land anywhere, already trusted" width="100%">
</p>

<p align="center">
  <a href="https://4real-phi.vercel.app/demo"><b>Live demo</b></a> ·
  <a href="https://4real-phi.vercel.app/chip">Chip in 3D</a> ·
  <a href="https://4real-phi.vercel.app/developers">API</a> ·
  <a href="docs/hardware/CHIP.md">Hardware spec</a>
</p>

---

When you move country, your trust resets to zero. Your bank history, your rent record and your ID are real, but the bank, the landlord and city hall in the new country can't read them.

4real has two parts:

1. **A chip that snaps onto your phone.** It holds your records, each one signed by whoever issued it (your government, your bank, your past landlord).
2. **An app with a private AI.** It turns those records into exactly what the country you're in asks for: katakana names, Japanese-era dates, Japanese address order. It runs on the device and sends nothing to the cloud.

First market: Japan. APU Hackathon, Theme C: *The Next Billion Global Citizens*.

<p align="center">
  <img src="docs/readme/flow.svg" alt="Tap, translate, belong" width="100%">
</p>

## What is real in this repo, and what is a concept

| Part | Status |
|---|---|
| Signatures, selective disclosure, tamper and replay checks | **Working code**, covered by tests |
| Translation layer (Hijri → Gregorian → Japanese era, katakana check, address order) | **Working code**, covered by tests |
| Local AI (Ollama, `4real-japan` model) with guard rails and saved fallbacks | **Working code**. Runs on a laptop in the prototype; on the phone in the product |
| Verification API for institutions | **Working code** (in-memory store) |
| The chip | **Concept design and 3D model.** Not manufactured. In the app, the "Snap chip" button simulates it in the browser |
| The phone app | **Web prototype** (Next.js). No native app yet |

All people and issuers in the demo are fictional and labelled "(demo)".

## Try it

**Online:** open [4real-phi.vercel.app/demo](https://4real-phi.vercel.app/demo). Without a local model, the app uses saved answers and its AI badge says so.

**Locally, with the live model** (full guide: [docs/SETUP_WINDOWS.md](docs/SETUP_WINDOWS.md)):

```bash
git clone https://github.com/sameermotwani17-cell/4real.git
cd 4real
npm install
ollama pull qwen2.5:3b
ollama create 4real-japan -f ollama/Modelfile
npm run dev
```

Then open http://localhost:3000.

| Page | What it shows |
|---|---|
| `/demo` | Noura's first week in about 60 seconds: **Tap → Translate → Belong** |
| `/passport` | The digital passport and the bank-readiness checklist |
| `/chip` | The chip as an interactive 3D model: explode the layers, snap it to a phone, download `.glb` / `.stl` |
| `/portal` | The institution side: templates, live checks, the verification log |
| `/developers` | The verification API |
| `/setup` | Checks that Ollama and the model are running |

## Architecture

There are three roles: **issuers** sign records, the **holder** (chip + phone) keeps and presents them, and **verifiers** (bank, landlord, city hall) check them. No central database holds anyone's identity.

```mermaid
flowchart LR
  subgraph Issuers["Issuers (sign once)"]
    I1[Government ID]
    I2[Immigration]
    I3[City hall]
    I4[Bank]
    I5[Past landlord]
  end

  subgraph Holder["Holder: chip + phone"]
    C["Chip<br/>signed credentials<br/>+ chip private key"]
    W["Wallet (lib/wallet.ts)<br/>picks only the asked-for fields"]
    T["Translate (lib/translate)<br/>era dates, address order"]
    AI["Local AI (Ollama)<br/>katakana, explains phrases<br/>never edits signed data"]
  end

  subgraph Verifier["Verifier: bank, landlord, city hall"]
    API["API (app/api/v1)"]
    V["Verifier (lib/verifier.ts)<br/>checks signatures, nonce, expiry<br/>fills the Japanese form"]
  end

  I1 & I2 & I3 & I4 & I5 -- "Ed25519-signed credential" --> C
  C --> W
  T --> W
  AI -. "suggestion, user confirms" .-> W
  API -- "request + nonce" --> W
  W -- "signed presentation<br/>(only the asked-for fields)" --> V
  V --> API
```

### One verification, step by step

```mermaid
sequenceDiagram
  participant Bank as Bank (verifier)
  participant API as 4real API
  participant Phone as Phone app
  participant Chip as Chip

  Bank->>API: POST /api/v1/verifications/request {template_id: "bank_account"}
  API-->>Phone: request_id, required fields, nonce (signed by the server)
  Phone->>Phone: gap check: what is on the chip, what is missing
  Phone->>Phone: plan disclosure: only the fields the bank asked for
  Phone->>Phone: translate: Hijri date → Japanese era, AI katakana (user confirms)
  Phone->>Chip: tap: sign the answer (request_id + nonce + fields)
  Chip-->>Phone: holder signature
  Phone->>API: POST /api/v1/verifications/verify {presentation}
  API->>API: check every signature, digest, expiry, revocation, nonce
  API-->>Bank: SUCCESS / INCOMPLETE / REJECTED + filled Japanese form
```

The bank receives a filled form with a status per field: verified, AI-confirmed, self-declared or missing. It never receives a passport scan.

## How the cryptography works

### 1. An issuer signs digests, not values (`lib/credentials.ts`)

Each field (for example `dob_hijri` or `rent_on_time`) gets a random salt. The issuer hashes `[salt, key, value]` with SHA-256 and signs the sorted list of hashes with Ed25519. The signed credential holds only the hashes. The values and salts (the "disclosures") stay on the chip.

```ts
// lib/credentials.ts
const disclosures = Object.entries(claims).map(([key, value]) => ({ salt: randomSalt(), key, value }));
const body = { id, type, issuer, subject_did, issued_at, expires_at,
               digests: disclosures.map(disclosureDigest).sort() };
return { credential: { ...body, signature: sign(body, issuer.privateKey) }, disclosures };
```

This is the same idea as SD-JWT (selective disclosure). Revealing one field reveals nothing about the others, and the salt stops anyone from guessing a value by hashing likely answers.

### 2. The phone reveals only what was asked (`lib/wallet.ts`)

The verifier sends a template (for example `bank_account`) listing the fields it needs. `planDisclosure()` finds, for each field, a credential that satisfies it, and keeps only those disclosures. Some requirements are proved without the value: the bank learns "funds ≥ ¥500,000: yes", not the balance, and "My Number registered: yes", not the number.

Values made on the device are kept apart from signed values:

| Kind | Example | How the verifier treats it |
|---|---|---|
| `signed` | Name on the residence card | Verified against the issuer's signature |
| `derived` | Hijri date → 平成 era date | Recomputed by the verifier from the signed date and compared |
| `ai` | Arabic name → katakana | Marked "AI-confirmed by the user", linked to the signed source name |
| `self` | Phone number | Marked "self-declared, not verified" |

### 3. The chip signs the whole answer

`buildPresentation()` wraps the chosen disclosures with the verifier's `request_id`, `nonce` and `verifier_did`, and the chip key signs it all. That signature binds the answer to this one request from this one verifier.

### 4. The verifier checks everything (`lib/credentials.ts`, `lib/verifier.ts`)

For every presentation, the verifier checks:

1. The chip's signature over the whole answer.
2. The answer was made for this request (`request_id`, `nonce`, `verifier_did` match).
3. The nonce hasn't been used before (**replay blocked**).
4. Each issuer is in the trusted-issuer registry.
5. Each issuer's signature is valid.
6. Each credential belongs to this chip (`subject_did`).
7. No credential has expired or been revoked.
8. Each revealed field hashes to a digest the issuer signed. **Change one character and this fails**, and the error names the field.
9. Derived values match: the verifier recomputes the Japanese-era date itself.

The result is `SUCCESS`, `INCOMPLETE` (something missing, with the gap named) or `REJECTED` (something failed, with the failed claim named).

The demo shows this live: it changes one word on a residence card after signing, the digest no longer matches, and the bank rejects it.

<p align="center">
  <img src="docs/readme/tamper.svg" alt="Tamper test: one changed field is rejected" width="100%">
</p>

## How the AI is kept safe (`lib/copilot.ts`)

The AI is useful because it handles language and culture. It is dangerous if it can change facts. So:

- **It never creates or changes signed data.** It may only explain, translate or format. A katakana spelling is a *rendering* the user confirms, stored next to the signed original, never in place of it.
- **It runs on the device.** In the prototype that is Ollama on a laptop (`qwen2.5:3b`, tuned by `ollama/Modelfile` into `4real-japan`). Nothing is sent to a cloud model.
- **Its answers come from a rule pack.** Facts come from `data/rulepacks/beppu.json` (for example: register at city hall before opening a bank account; 「ちょっと難しいですね」 is a polite no). The prompt gives the model those facts as a cheat sheet.
- **Its output is checked.** Katakana must pass `isValidKatakanaName()`, otherwise the pre-checked spelling is used and labelled. Bank advice that skips the city-hall step the rule pack requires is replaced with the checked answer, and the app says so.
- **The demo works without it.** Saved answers (`data/copilot-fallback.ts`) are used when Ollama is off, and the AI badge says "saved".

In short: **the math decides, the AI explains.**

## The chip

<p align="center">
  <img src="docs/readme/chip-layers.svg" alt="The chip's five layers" width="100%">
</p>

<p align="center">
  <img src="docs/hardware/renders/chip-on-phone.png" alt="Render of the 4real chip on the back of a phone" width="560">
</p>

A credit-card-size (85.6 × 54.0 mm), 2.2 mm thick, battery-free chip that snaps magnetically onto the back of a phone. It does two things only: **store** the signed credentials and **sign** with a private key that never leaves it. The phone does everything else, the AI included.

### How a tap works

1. The phone's NFC field (13.56 MHz) powers the chip for the moment it is read. There is no battery to charge or drain.
2. The phone sends the verifier's request (`request_id` + `nonce`).
3. For high-assurance actions (bank identity, lease), the secure element signs only while your finger is on the touch strip. Because the chip has power only during a tap, it can't be made to sign in your pocket.
4. The chip returns the signature. The private key never leaves the secure element.

### The five layers (phone side first)

| # | Layer | Thickness | Why it is there |
|---|---|---|---|
| 1 | Back plate | 0.30 mm | Zirconia ceramic. Ceramic, not metal, so radio passes through |
| 2 | Antenna inlay | 0.25 mm | Flex PCB with a 4-turn copper loop round the edge (NFC + FeliCa), the secure element, the touch controller and tuning capacitors |
| 3 | Ferrite shield | 0.10 mm | Stops the magnets and metal above from detuning the antenna |
| 4 | Magnet array | 0.80 mm | 16 N52 magnets in a MagSafe-style ring, plus 1 orientation magnet so it always lands the same way round |
| 5 | Front shell | 0.75 mm | Zirconia, the vermilion 4r seal over the magnet centre (the logo is the alignment guide), ISO 7816 contact pads, titanium touch strip |

The 3D model is built in code (`components/chip/build.ts`) and a test checks it against this spec (size, five layers, 16 magnets). The logo on the chip face is drawn from the same paths as `public/brand/4r.svg`, and a test keeps them in sync.

### Candidate parts (none ordered or tested)

- **Secure element:** NXP SmartMX3 P71 or Infineon SLC38 product lines (CC EAL6+ certified, used in e-passports).
- **FeliCa:** a Sony FeliCa IC or a dual-interface module. FeliCa is what Japanese transit and payment readers use. It needs a Sony licence, which is our biggest supply question.
- **Magnets:** N52 arc segments to the Qi2 / MagSafe accessory spec.

### Open engineering questions

We list these on purpose; they are the first things to test.

1. 2.2 mm is too thick for card slots. Contact pads work with surface readers and kiosks.
2. Phones place their NFC antenna differently, so range must be measured on real phones.
3. Many certified secure elements sign with P-256 natively. Ed25519 may need an applet, or the chip key moves to P-256.
4. Magnets next to an antenna cut range. The ferrite shield and tuning help, but this must be measured.
5. The secure element is a certified product; the whole device is not certified by that.

### Prototype path

1. **Prop:** 3D-print `docs/hardware/models/4real-chip-prop.stl` and add a MagSafe ring. It looks and snaps like the real thing.
2. **Real tap:** put an NTAG 424 DNA tag inside. It produces signed tap messages the app can read.
3. **Real signing:** a JavaCard dev card running a signing applet, read by the phone over NFC.

Full spec: [docs/hardware/CHIP.md](docs/hardware/CHIP.md).

## Verification API

| Method | Route | What it does |
|---|---|---|
| `POST` | `/api/v1/verifications/request` | Start a check: `{ "template_id": "bank_account" }`. Returns the required fields and a server-signed nonce |
| `POST` | `/api/v1/verifications/verify` | Send the holder's signed presentation. Returns the status, a per-field form and the errors |
| `GET` | `/api/v1/verifications` | The institution's log: yes/no results only, `documents_stored: 0` |
| `POST` | `/api/v1/copilot` | The local AI tasks: `transliterate_name`, `decode_phrase`, `gap_advice`, `local_tip` |

Templates: `bank_account`, `rental`, `city_hall` (`lib/templates.ts`). Each requirement can be met in more than one way (for example the name from the residence card *or* the passport).

The server signs each request, so `/verify` works on any server instance (serverless on Vercel).

## Code map

```text
lib/
  crypto.ts          Ed25519 sign/verify, salted SHA-256 digests, canonical JSON, did:key
  credentials.ts     Issue credentials, build and check presentations
  wallet.ts          Phone side: plan the disclosure, build and sign the answer
  verifier.ts        Institution side: run every check, fill the Japanese form
  gaps.ts            What is missing for a template, and what else would count
  templates.ts       Bank, rental and city-hall requirements
  copilot.ts         Local AI prompts, guard rails, fallbacks
  ollama.ts          Talks to the local Ollama server
  rulepack.ts        Loads City Rule Pack facts
  store.ts           In-memory requests, nonces and log (demo only)
  translate/         Hijri → Gregorian → Japanese era, katakana check, address order, status names
data/
  persona.ts         The demo person and the demo issuers (one file)
  rulepacks/beppu.json   The Beppu City Rule Pack
  copilot-fallback.ts    Saved AI answers for offline demos
app/                 Next.js pages and API routes
components/chip/     The 3D chip (three.js), built from the spec
ollama/Modelfile     The 4real-japan model
scripts/readme-graphics.py   Builds the animated README graphics (docs/readme/)
tests/core.test.ts   Core tests
docs/                Product context, hardware spec, setup, research
```

## Tests

```bash
npm test
```

The tests cover: a full wallet succeeds and fills the form; fields that weren't asked for are never shared; a one-field tamper is rejected; a replayed answer is rejected; an answer made for another request is rejected; an untrusted issuer is rejected; missing city-hall data gives `INCOMPLETE`; the passport is accepted as an alternative; Hijri and era dates convert correctly; katakana is validated; addresses are ordered big to small; improvised AI bank advice is caught; the 3D chip matches the spec; the chip logo matches the brand files.

## Principles every change must keep

- **Zero cloud upload** of identity data.
- **Every claim is signed by an issuer.** Nothing is self-issued; anything the user types is marked self-declared.
- **The AI runs on the device, never on the chip, and never creates or changes signed data.**
- **Selective disclosure:** share only the requested fields.

## Stack

Next.js 15, React 19, TypeScript, `@noble/ed25519` and `@noble/hashes`, Ollama (`qwen2.5:3b`), three.js, Vitest. Deployed on Vercel.

## More

- [Product context and technical spec](docs/CONTEXT.md)
- [Hardware spec](docs/hardware/CHIP.md)
- [Brand](docs/BRAND.md)
- [Windows setup](docs/SETUP_WINDOWS.md)
- [Bank account research](docs/research/japan-bank-account.md)
- [Pitch Q&A](docs/PITCH_QA.md)

<p align="center"><img src="public/brand/4r.svg" alt="" width="40"></p>
<p align="center"><sub>Team 4real · APU Hackathon 2026</sub></p>
