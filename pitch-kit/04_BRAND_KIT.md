# Brand kit

## The idea
**4real = "for real":** authentic, verified, no fakes. It sounds casual and human, but it means proof. Hold that tension: **street-level warmth, bank-level trust.**
The signature colour is **seal vermilion**, the red of a hanko ink seal and a passport stamp: the mark that says "this is verified". Japan is our first market.

**Tagline:** Trust that moves with you.
**Arc:** TAP → TRANSLATE → BELONG
**Values:** private by design · verified, not claimed · human · borderless · calm

## Logos (in `brand/`)
| File | What | Use on |
|---|---|---|
| `4r.svg` / `4r.png` | **The symbol**: the 4 and the r joined (approved option 06) | Small spaces, app icon, slide corners, the chip seal |
| `4real.svg` / `4real.png` | **The wordmark**, lowercase, ink | Paper / light backgrounds |
| `reverse.svg` / `reverse.png` | The wordmark in paper colour | Ink / dark backgrounds |
| `icon.svg` | App icon: paper-coloured symbol on a vermilion rounded tile | Favicon, app icon |
| `hero-seal.webp` | The vermilion seal with the 4r symbol on layered paper | Cover slide, home hero |

**Rules:**
- **Clear space:** keep empty space around a mark equal to a quarter of its height.
- **Never mirror** either mark, including in right-to-left (Arabic) layouts.
- **Never recolour** the symbol outside vermilion, ink or paper.
- **Don't** add flags, globes, padlocks, shields, fingerprints or blockchain cubes.
- **Don't** imitate any real government, bank or passport authority.

## Colour
| Name | Hex | Use |
|---|---|---|
| **Seal vermilion** | `#E8412C` | Signature. Graphics and the logo only, on paper or ink. One vermilion thing per slide |
| Vermilion text | `#AF2F1F` | Links and small red text on paper (passes contrast) |
| **Ink** | `#14161F` | Text, primary buttons, dark slides |
| **Paper** | `#F6F2EA` | Background |
| Panel | `#FFFDF8` | Cards on paper |
| Mute | `#545969` | Secondary text |
| Line | `#DBD6CB` | Dividers, borders |

**Status colours.** Always pair a status with an icon and a word, never colour alone.
| State | Text / background | Icon + label |
|---|---|---|
| Verified (signed by an issuer) | `#12604C` / `#DFF2E8` | ✓ Signed |
| AI-made, confirmed by the user | `#364DA0` / `#E9EDFF` | ✓ AI · you confirmed |
| Self-declared (typed, not signed) | purple tint (see `screens/demo-2c-verified-fields.jpg`) | ✎ Self-declared |
| Missing | `#795006` / `#FFF0D3` | ◇ Missing → how to get it |
| Rejected | `#A42436` / `#FBE7EA` | × Rejected + the field that failed |

## Type
- **Inter** (Variable) for everything: headings tight (letter-spacing about −4%), body regular.
- Small mono labels in uppercase with wide tracking for eyebrows (e.g. `● INTERACTIVE DEMO / JAPAN`), in vermilion text.
- Japanese, Arabic and other scripts use system fonts that match. Arabic is right-to-left; keep its native direction.
- **Slides:** title 48–64 pt, one line if possible; body 20–24 pt; at most 3 bullets.

## Slide style
- **Paper background**, ink text, generous empty space. Dark ink slides only for the cover, the insight and the close.
- **One idea per slide**, one vermilion accent per slide (the symbol, one key word, or the seal).
- Real screenshots (`screens/`) on panel cards with rounded corners (about 20 px) and a thin `#DBD6CB` border. No device mockups needed: the demo already shows a phone.
- Chip renders (`chip/`) on paper; they're rendered on the same paper colour.
- **No** stock photos of passports, airports or handshakes. No neon gradients, no "crypto" look.

## Voice
1. **Plain and short.** "Verified in seconds", not "leveraging cryptographic attestations".
2. **Calm, not hype.** No "revolutionary", "game-changing", "unbreakable".
3. **Honest about limits.** Say "demo", "simulated" and "self-declared" where they apply.
4. **Human first.** Start from Noura, then the tech.
5. **Respect every culture.** Explain Japanese customs warmly, never as "weird".

| Instead of | Say |
|---|---|
| "Signature verification failed." | "Rejected: the status on this card doesn't match what the issuer signed." |
| "Account verified." | "Verified. The account can be opened." |
| "Onboard your identity." | "Snap your chip. Your records come with you." |
