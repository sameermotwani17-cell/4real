# 4Real — Product Context

Source: the founder's ideation document, "Global Citizen Passport — Startup Blueprint & Technical Specification" (Hackathon Theme C: The Next Billion Global Citizens). The working product name in that document is **Global Citizen Passport (GCP)**; the company/repo is **4real**.

Nothing is built yet. This file records the idea so that later work starts from it.

---

## 1. Executive summary

**Core concept.** A hardware-verified, local-first identity chip paired with an on-device AI adapter, positioned as a **"Stripe for Identity."** It removes recurring cross-border bureaucratic friction and unlocks the unwritten cultural fluency needed to belong locally.

**Target user.** "The Next Billion Global Citizens": international students, knowledge workers, digital nomads, researchers and global founders who cross borders repeatedly. On every move they suffer a *trust reset*: domestic credit history no longer counts, the same compliance paperwork is filled in by hand again, there are language walls, and they are cut off from unwritten cultural norms.

**One-line USP.** One magnetic hardware identity chip + an on-device open-source LLM that translates your already-verified trust into any country's local format (bank, housing, visa) with zero cloud upload — then uses that same trust layer to decode unwritten social norms and connect you to local communities.

**Value arc.**
- **Negative → Neutral (survival):** 2–3 weeks of Japanese bank, housing and city hall paperwork collapses into a 3-second tap.
- **Neutral → Positive (belonging):** an isolated newcomer becomes a culturally fluent, verified member of local hubs, schools and neighbourhoods from Day 1.

**Framing.** "Not a bot, a copilot that shapeshifts for every country." Not an intrusive cloud agent scraping behavioural logs, but an air-gapped cryptographic proxy and cultural translator anchored to your phone.

---

## 2. System overview

```
Trusted Issuers ──signed proofs──▶ Magnetic Chip (Secure Element) ──NFC tap──▶ Phone app + local AI adapter
(gov eID, home bank,               MagSafe/Qi2 snap-on, ~4 KB signed            on-device open-source LLM:
 university, employer;             keys only, no cloud, no AI inside            verifies Ed25519 signatures offline,
 Ed25519 signatures)                                                            maps Romaji → Katakana / JP schema,
                                                                                loads offline City Rule Packs,
                                                                                selective disclosure (zero cloud)
                                                                                        │
                        ┌───────────────────────────────┬───────────────────────────────┤
                        ▼                               ▼                               ▼
              Institutional level (API)       Local level (City Rule Packs)   Individual level (Cultural Copilot)
              banks, housing, city hall,      ward trash, trains, onsen,      shakō jirei, honne/tatemae, meishi;
              clinics; verified ZK proofs     J-Alerts; offline rules &       verified 1-human-1-avatar local hubs;
              (e.g. visa_valid=true);         menus, synced on arrival        identity revealed only on mutual tap
              replaces guarantor & 3-week KYC
```

Security guarantee: zero cloud honeypot · no self-issued IDs (tampering breaks the signature) · 0 bytes of raw passport uploaded.

### Six-step user journey (Japan)

1. **Enter the country & sync local pack (Local).** On landing, tap the chip to the phone. The app verifies signed digital visas offline and pulls a compact, pre-compiled City Rule Pack (e.g. Beppu or a Tokyo ward: waste schedules, transit noise etiquette, J-Alert disaster schemas).
2. **Open a bank account (Institutional).** At the counter or online, tap the chip on the standard KYC form. The local model maps Latin Romaji to bank-standard full-width Katakana furigana, orders the address Prefecture → City → Town, and presents a selective-disclosure proof (valid residence card status, certified minimum liquid capital). No raw passport scans leave the device.
3. **Secure housing without a local guarantor (Institutional).** Present a verifiable cross-border tenancy attestation (e.g. 24/24 on-time international rent payments) plus institutional/employer backing, bypassing the joint-guarantor (連帯保証人, *rentai hoshōnin*) bottleneck without middleman fees.
4. **Navigate restaurants & daily rules (Local).** In an izakaya, a transit hub or at a trash drop-off, the companion reads context without a chip tap and explains unwritten expectations: *otoshi* table charge, ticket machines, payment terminals.
5. **School & networking introductions (Individual).** In co-working spaces, campuses or community hubs, the user appears as a human-verified avatar (strict 1 chip = 1 person). Proximity-triggered mutual taps exchange permissioned contact channels; ambient cues coach decorum such as two-handed business card exchange (*meishi kōkan*).
6. **Bridge the cultural identity crisis (Individual).** The copilot decodes the gap between what is said (*tatemae*) and what is meant (*honne*), so newcomers don't mistake polite pleasantries (*shakō jirei*) for firm commitments.

---

## 3. Feature set — 15 real-world scenarios

### 3.1 Local level (city, neighbourhood, everyday unwritten rules)
- **Ward-specific trash rules (gomi stickers):** on-device vision classifies waste offline and shows the exact collection day under the ward's rules.
- **Izakaya otoshi & no-tipping:** on entering a venue, explains that the small first dish is a seating fee, that tipping is not done, and how to use ordering tablets.
- **Silent train etiquette:** on crowded trains, reminds the user to wear the backpack on the chest, mute ringtones and avoid voice calls.
- **Onsen & shared-space rituals:** filters baths that accept tattoos; interactive checklist for pre-wash, towel etiquette and after-bath rules.
- **Offline emergency J-Alerts:** intercepts Japanese disaster broadcasts in kanji, translates evacuation orders without a cellular connection, shows nearby shelters and on-chip medical identifiers.

### 3.2 Institutional level (banks, housing, clinics, bureaucracy)
- **Japanese bank account wall:** converts identity to institutional-grade Katakana furigana, checks field lengths, exposes single-use selective-disclosure proofs (valid visa, legal residency) to the branch terminal.
- **Decoding "chotto muzukashii" in apartment hunting:** detects soft rejections ("it is a bit difficult") and presents an employer-backed, signed 24-month on-time payment record.
- **City hall 14-day registration (jūminhyō & health insurance):** on-device OCR of municipal forms; verified chip data projected onto the forms.
- **Clinic visits without leaking medical data:** generates Japanese intake symptom sheets and insurance-status proofs on-device.
- **Cross-border remote work onboarding:** supplies a W3C-compliant identity, verified overseas tax status and banking details to multinational payroll via one signed API transaction.

### 3.3 Individual level (unwritten social norms & belonging)
- **Decoding shakō jirei (社交辞令, polite pleasantries):** tells conventional politeness ("Let's grab lunch sometime!") apart from a concrete invitation.
- **Reading soft refusals (honne vs. tatemae):** flags indirect declines such as "We will consider this positively" (検討します).
- **Business card etiquette (meishi kōkan):** ambient haptic guidance on two-handed presentation, orientation and card placement.
- **The omiyage gift loop:** prompts buying individually wrapped regional sweets after travel; advises on reciprocal gifting and modesty conventions.
- **Avatar-first belonging:** verified human-to-human connection in local community nodes using pseudonymous hardware attestations; full identity revealed only on mutual cryptographic consent.

---

## 4. Hardware: the magnetic snap-on chip

- **Form factor:** 54.0 × 85.6 × 2.2 mm (credit-card size), matte obsidian ceramic chassis; neodymium magnet array aligned to MagSafe / Qi2; ferromagnetic ring adapter for older phones.
- **Wireless:** magnet aligns the chip's antenna over the phone's NFC coil. **No battery** — powered by the phone's RF field during reads (ISO/IEC 14443 Type A/B; JIS X 6319-4 / FeliCa).
- **Physical presence confirmation:** high-assurance actions (bank identity signing, lease attestation) need a physical snap/tap or touch on a brushed-titanium capacitive strip, to block relay attacks and covert reads.
- **Internals:**
  - EAL6+ certified Secure Element: non-exportable keys (Ed25519, secp256r1), tamper and fault-injection protection, 64 KB encrypted EEPROM for W3C Verifiable Credentials.
  - Dual-protocol RF: ISO/IEC 14443 NFC (e-passports, digital travel credentials) + ISO/IEC 18092 FeliCa (Japanese transit, payment and municipal readers).
  - ISO/IEC 7816 contact pads as a fallback for legacy card readers, government kiosks and immigration gates.

## 5. Local AI architecture — the AI runs on the phone, not the chip

Strict two-layer separation:
- **Layer 1 — chip (kilobytes, deterministic security):** only signatures, zero-knowledge proof compilation and key storage. No ML code, which keeps the attack surface small, the unit cost low and removes the need for a battery.
- **Layer 2 — companion phone app (on-device quantized LLM):** language, layout/vision and cultural parsing run on phone accelerators (Apple Neural Engine via MLX, Android NNAPI / vLLM, or WebGPU). A 3B–8B model quantized to 4-bit; no network use at runtime.

What the local adapter does offline (0 bytes to cloud):
- **Attestation verification** against locally cached issuer public-key directories.
- **Linguistic & schema normalisation:** Western given/family names → half/full-width Katakana furigana; address ordering Prefecture → City → Ward → Chōme; Reiwa-era date conversion.
- **Vision & form layout synthesis:** reads paper or digital forms and maps verified chip attributes to fields via accessibility/input interfaces.
- **Cultural copilot & City Rule Packs:** cryptographically signed packs (<20 MB per metro area) with vector embeddings of ordinances, etiquette guides and socio-linguistic explanations.

## 6. API: "Stripe for Identity"

Just as Stripe removed raw card handling from merchants, GCP lets institutions (banks, property developers, university registrars, global employers) verify cross-border eligibility without storing high-liability documents (foreign passports, tax forms, utility bills).

**Step 1 — institution requests a proof policy** `POST /v1/verifications/request`
```json
{
  "request_id": "req_jp_bk_982341",
  "verifier_did": "did:gcp:jp_smbc_direct",
  "required_claims": {
    "visa_validity": { "type": "boolean", "expected": true },
    "minimum_balance_jpy": { "type": "integer", "threshold": 500000 },
    "residence_status_category": { "type": "string", "allowed": ["Student", "Engineer", "Specialist"] }
  },
  "nonce": "c98f02ba45e12f00"
}
```

**Step 2 — user taps chip; local AI builds a selective-disclosure proof.** The app checks the request, shows a consent screen, and asks the Secure Element to sign the nonce. It produces an ephemeral Verifiable Presentation with ZK proofs for numeric thresholds, omitting raw balances and fields that were not requested.

**Step 3 — institution verifies** `POST /v1/verifications/verify` against the decentralised issuer key registry:
```json
{
  "protocol": "GCP-ZK-v1",
  "cloud_bytes_uploaded": 0,
  "verification_status": "SUCCESS",
  "issuer_signatures": ["SG-ICA-eID:VALID", "JP-MOJ-VISA:VALID", "GLOBAL-BANK-KYC:VALID"],
  "disclosed_claims": {
    "applicant_full_kana": "リン マヤ",
    "visa_valid": true,
    "min_funds_met": true,
    "residence_verified": true,
    "rent_on_time_ratio": "24/24"
  },
  "raw_documents_exposed": false,
  "hardware_attestation_level": "EAL6_PLUS_VERIFIED"
}
```

## 7. Competitive comparison

| Dimension | Apple / Google Wallet | National e-Passports | Google Translate / Lens | Cloud LLMs (ChatGPT) | **GCP / 4real** |
|---|---|---|---|---|---|
| Cross-border form auto-adaptation | None (static ISO 18013-5 fields) | None (raw MRZ / ICAO data groups) | Superficial OCR; no schema/kana mapping | Manual prompts & cloud data entry | **Native on-device Katakana, Kanji and era form synthesis** |
| Zero-cloud privacy | Cloud sync & telemetry | Closed gov chips; no local AI | Sends images/text to servers | Sends prompts & logs to cloud | **Zero cloud upload; all inference local** |
| Verified cross-border trust & KYC | Select domestic US state IDs | Travel verification only | None | None (unverified, hallucination-prone) | **Multi-issuer portable rent & banking proofs** |
| Unwritten cultural-norm copilot | Absent | Absent | Literal translation only | No physical context; leak risk | **Hyper-local City Rule Packs, context decoding** |
| Institutional API ecosystem | Closed enterprise rails | Specialised border terminals | Absent | Custom unverified middleware | **Single standardised verification API** |

## 8. Security & adversarial defence

- **No self-issued identities:** the model cannot invent claims. Every assertion (DOB, nationality, visa class, liquidity) must carry an Ed25519 signature from a recognised issuer; changing one character breaks the signature and terminals reject it.
- **No central honeypot:** records, transaction metadata and biometrics live only on the Secure Element and the device; there is no central database to breach.
- **Lightweight public revocation:** issuers publish cryptographic accumulators or signed status lists when a visa is cancelled or an account closed; the app syncs them when online, so revoked credentials fail even during long offline use.
- **1-human-1-avatar & coarse proximity:** every community account needs a live challenge-response from a physical chip, blocking bots and sock-puppets. Proximity uses coarse BLE/Wi-Fi venue beacons, not continuous GPS. Legal identity stays encrypted on-chip until a mutual handshake.

---

## 9. Hackathon context (Theme C)

**Theme prompt:** "What problems happen again and again for people who live in more than one country?" Examples: global identity; cross-border credentials, remote employment; trust and reputation that move with you.

**Judging (1–5 each):**
| Criterion | Weight | What judges look for | How 4real answers it |
|---|---|---|---|
| Solution & originality | 25% | New angle, ideally mixing Japanese and global views | Japanese high-context culture (shakō jirei, honne/tatemae) + EAL6+ hardware token, FeliCa/NFC, on-device LLM |
| Problem & insight | 20% | Whose problem, how painful, what others miss | Repeated admin resets, guarantor hurdles, invisible social isolation of migrants |
| Demo | 20% | Something to see or try (code, clickable design or tested research) | NFC tap → live verification showing 0 cloud bytes → automatic Katakana furigana → instant rejection of tampered fields |
| Impact | 20% | Can it grow from Japan to other countries; will you keep going | Japan first, then global via open, community-audited City Rule Packs and a modular verification API |
| Pitch & teamwork | 15% | Clear story, honest answers, a team that worked together | 4-minute pitch, prototype, prepared Q&A |

Not scored: code quality, English level, hours worked, which theme.

**What judges see:** 01 *Why this theme?* (a real experience) → 02 *Show one task that works* (in the prototype) → 03 *What changed?* (what happened when someone tried it).

**Submission (guide updated 19 Dec):**
- Deadline **Sun 20 Dec, 08:00**; one post per team in the final-submission channel.
- Slides in English, 16:9 (Google Slides, PowerPoint or Canva; not PDF).
- 60–90 s demo video **embedded in the slides**; submit one link only (the slides).
- Code link (GitHub or Drive) optional.
- Sharing must be "Anyone with the link can view", including the video file; test in an incognito window.
- Pitch day: slides run on the organisers' PC; 4:00 pitch (hard stop) + 2:00 Q&A. 09:00 timed practice; 09:30 preliminaries (J101: themes A & C; J102: B & D); 10:30 final with the top team per theme. Changes after 08:00: post the new link and tell staff before 09:25.

---

## 10. Plain-language pitch

Global Citizen Passport is a slim, battery-free magnetic chip that snaps onto the back of your phone and turns your verified identity into something every country can instantly understand — like "Stripe for identity." Instead of storing your private passport or bank documents in the cloud, the chip holds digitally signed proofs from your real government, bank, university or past landlords, so nobody can fake an ID or hack a central database. When you land in a new country like Japan, tapping the chip wakes up a private AI running on your phone (zero cloud upload) that translates and fills out local bank, housing and city hall forms in the exact format they require — turning weeks of paperwork and guarantor rejections into a three-second tap. Beyond paperwork, the same app loads local city guides for the unwritten rules you'd never think to Google — from trash sorting and train etiquette to polite pleasantries like *shakō jirei* — and lets you join campus and neighbourhood hubs as a verified human avatar, so you can build real friendships and feel at home from Day 1.
