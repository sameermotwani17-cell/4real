# 4real chip: hardware concept (v0.1)

Status: **concept design + 3D model**. Not manufactured, and no part has been tested in hardware. In the demo, the "Snap chip" button stands in for it. The source spec is section 4 of `docs/CONTEXT.md`.

- 3D model (interactive): `/chip` in the app. Geometry: `components/chip/build.ts`. A test checks the size against this spec.
- Files: `docs/hardware/models/4real-chip.glb` (full assembly, for slides/AR) and `4real-chip-prop.stl` (outer shell, for a 3D-printed prop).
- Renders for slides: `docs/hardware/renders/` (front, exploded, back, on a phone).

## What it is
A credit-card-size, battery-free chip that snaps magnetically onto the back of a phone. It holds the person's issuer-signed credentials and their private key. The phone runs the AI; the chip only stores and signs. It is powered by the phone's NFC field for the second it's being read.

## Stack-up (phone side first) · total 2.20 mm
| # | Layer | Thickness | What it does |
|---|---|---|---|
| 1 | Back plate | 0.30 mm | Zirconia ceramic, matte obsidian. Touches the phone. Printed with the ring outline ("phone side") |
| 2 | Antenna inlay | 0.25 mm | Flex PCB with a 4-turn copper loop round the edge (NFC 13.56 MHz + FeliCa), the secure element (under the contact pads, as in dual-interface bank cards), the touch controller and tuning capacitors |
| 3 | Ferrite shield | 0.10 mm | Ferrite frame over the antenna, so the metal above it (magnets, titanium, pads) doesn't detune it |
| 4 | Magnet array | 0.80 mm | 16 N52 neodymium arc magnets in a MagSafe-style ring (Ø 36–44 mm in the model) + 1 orientation magnet, in a polymer carrier |
| 5 | Front shell | 0.75 mm | Zirconia ceramic with the vermilion seal over the magnet centre, ISO/IEC 7816 contact pads and a brushed-titanium touch strip |

Outline: 85.6 × 54.0 mm (ID-1 card size), corner radius 3.18 mm.

## Design decisions
- **The seal marks where it snaps.** The vermilion seal with the embossed 4r symbol sits over the magnet centre, so the brand mark is also the alignment guide.
- **Orientation magnet.** The chip always lands the same way round, with the contact end pointing towards the top of the phone. The model places the magnet ring 20 mm below the phone's centre so the chip clears the camera bump.
- **Perimeter antenna.** A loop round the edge (like a bank card) couples with a wide range of reader positions, and stays outside the magnet ring so the two don't overlap.
- **Touch strip = physical presence.** For high-assurance actions (bank identity signing, lease attestation), the secure element signs only while the strip is touched. Because there's no battery, the strip works only during a tap, when the phone's field powers the chip. That's the point: it can't be triggered covertly.
- **Ceramic, not metal.** Zirconia doesn't block RF; a metal body would.

## Candidate parts (to confirm with suppliers; none is ordered or tested)
| Function | Candidate | Note |
|---|---|---|
| Secure element | NXP SmartMX3 P71 family or Infineon SLC38 family (CC EAL6+ certified product lines used in e-passports) | Check Ed25519 support: many secure elements do P-256 natively; Ed25519 may need applet support |
| FeliCa | Sony FeliCa secure IC, or a dual-interface module with FeliCa | FeliCa needs a Sony licence/partner; this is the biggest supply question |
| Magnets | N52 arc segments, MagSafe-accessory class | Must meet the Qi2 / MagSafe magnet spec for alignment and pull force |
| Ferrite | 0.1 mm NFC ferrite sheet | Standard part for NFC tags placed on metal |
| Touch | Low-power capacitive controller powered from the RF field | Must start up within the NFC power budget |

## Open engineering questions (be honest about these in Q&A)
1. **Thickness vs card slots:** 2.2 mm doesn't fit standard card slots (0.76 mm). The contact pads work with surface/landing readers and kiosks; slot readers would need a thin "tongue" (a v2 idea).
2. **Antenna position:** phones place their NFC antenna differently (on iPhone it's near the top). The orientation magnet points the antenna end up; it still has to be tested on real phones.
3. **Ed25519 on a certified SE:** confirm with the SE vendor, or use P-256 for the chip key.
4. **Magnets next to the antenna:** ferrite and tuning help, but range must be measured.
5. **EAL6+:** the chip would use a certified SE *product*; the whole device isn't certified by that.

## Prototype path (cheap, days not months)
1. **Show prop:** 3D-print `4real-chip-prop.stl` in black resin or PLA and glue a MagSafe ring sticker inside. It looks and snaps like the real thing.
2. **Working tap:** stick an NFC tag (e.g. NTAG 424 DNA, which supports signed SUN messages) inside the prop and have the app read it. That proves a real tap, though not the full secure element.
3. **Real secure element:** a JavaCard dev card running a signing applet, read by the phone over NFC.
