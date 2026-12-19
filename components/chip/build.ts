// 4real chip: parametric 3D model. Units are millimetres (1 scene unit = 1 mm).
// X = card length, Z = card width, Y = thickness (Y = 0 is the side that touches the phone).
// The spec lives in docs/hardware/CHIP.md; keep the two in step.
import { symbolShape } from "./brand-paths";
import * as THREE from "three";

export const CARD = { length: 85.6, width: 54.0, thickness: 2.2, corner: 3.18 };
export const RING = { cx: 8, cz: 0, outer: 22, inner: 18, segments: 16 }; // sized to a MagSafe-style ring: confirm against the Qi2 spec
export const CONTACT = { cx: -26.3, cz: -2, w: 11.8, h: 13 }; // ISO/IEC 7816 contact area position on an ID-1 card
export const STRIP = { cx: 36.5, w: 4, len: 30 }; // brushed titanium touch strip, across the bottom end
/** Seal disc radius (mm): the 4r symbol sits inside it, like the app icon tile. */
export const SEAL_R = 9;
export const COLORS = { obsidian: 0x14161f, vermilion: 0xe8412c, paper: 0xf6f2ea, copper: 0xc8793d, gold: 0xd4af37 };

export interface Layer {
  id: string;
  name: string;
  detail: string;
  y: number; // bottom of the layer, assembled
  group: THREE.Group;
}

const roundedRect = (len: number, wid: number, r: number, cx = 0, cz = 0) => {
  const s = new THREE.Shape();
  const x = cx - len / 2, y = cz - wid / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + len - r, y); s.quadraticCurveTo(x + len, y, x + len, y + r);
  s.lineTo(x + len, y + wid - r); s.quadraticCurveTo(x + len, y + wid, x + len - r, y + wid);
  s.lineTo(x + r, y + wid); s.quadraticCurveTo(x, y + wid, x, y + wid - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const holeOf = (s: THREE.Shape) => { const p = new THREE.Path(); p.setFromPoints(s.getPoints(12)); return p; };

/** Extrude a 2D shape (drawn in X/Z) to a slab of the given thickness, lying flat with its bottom at y = 0. */
function slab(shape: THREE.Shape, thickness: number, bevel = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 12,
  });
  g.rotateX(Math.PI / 2); // shape XY → XZ, extrude along -Y
  g.translate(0, thickness - bevel, 0);
  g.computeVertexNormals();
  return g;
}

/** A flat ring-shaped frame: outer rounded rect minus an inset rounded rect. */
function frame(inset: number, band: number, r: number) {
  const o = roundedRect(CARD.length - 2 * inset, CARD.width - 2 * inset, Math.max(r - inset, 0.5));
  o.holes.push(holeOf(roundedRect(CARD.length - 2 * (inset + band), CARD.width - 2 * (inset + band), Math.max(r - inset - band, 0.3))));
  return o;
}

export interface Materials { [k: string]: THREE.Material }

export function makeMaterials(textures: { front?: THREE.Texture; back?: THREE.Texture; brushed?: THREE.Texture } = {}): Materials {
  return {
    ceramic: new THREE.MeshStandardMaterial({ color: COLORS.obsidian, roughness: 0.62, metalness: 0.08 }),
    ceramicFront: new THREE.MeshStandardMaterial({ color: textures.front ? 0xffffff : COLORS.obsidian, roughness: 0.62, metalness: 0.08, map: textures.front ?? null }),
    ceramicBack: new THREE.MeshStandardMaterial({ color: textures.back ? 0xffffff : COLORS.obsidian, roughness: 0.62, metalness: 0.08, map: textures.back ?? null }),
    copper: new THREE.MeshStandardMaterial({ color: COLORS.copper, roughness: 0.35, metalness: 0.9 }),
    flex: new THREE.MeshStandardMaterial({ color: 0xc9892a, roughness: 0.5, metalness: 0.05, transparent: true, opacity: 0.55 }),
    ferrite: new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.9, metalness: 0.2 }),
    magnet: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.28, metalness: 0.95 }),
    carrier: new THREE.MeshStandardMaterial({ color: 0x3a3d48, roughness: 0.8, metalness: 0.0, transparent: true, opacity: 0.35 }),
    gold: new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.25, metalness: 1.0 }),
    die: new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.4, metalness: 0.3 }),
    titanium: new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.38, metalness: 1.0, map: textures.brushed ?? null }),
    paper: new THREE.MeshStandardMaterial({ color: COLORS.paper, roughness: 0.55, metalness: 0.0 }),
    // toneMapped off + a little emissive keeps the seal true brand vermilion under the studio lighting
    vermilion: new THREE.MeshStandardMaterial({ color: COLORS.vermilion, emissive: COLORS.vermilion, emissiveIntensity: 0.35, roughness: 0.85, metalness: 0.0, toneMapped: false }),
  };
}

const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], name: string) => { const x = new THREE.Mesh(g, m); x.name = name; x.castShadow = true; x.receiveShadow = true; return x; };

/** Build the chip as separate layers (bottom = phone side). Returns the layers in stack order. */
export function buildChip(m: Materials): Layer[] {
  const layers: Layer[] = [];
  let y = 0;
  const add = (id: string, name: string, detail: string, thickness: number, fill: (g: THREE.Group, t: number) => void) => {
    const group = new THREE.Group(); group.name = id;
    fill(group, thickness);
    group.position.y = y;
    layers.push({ id, name, detail, y, group });
    y += thickness;
  };

  // 1. Back plate: phone side.
  add("back", "Back plate", "Zirconia ceramic, matte obsidian, 0.30 mm. The side that touches the phone.", 0.3, (g, t) => {
    g.add(mesh(slab(roundedRect(CARD.length, CARD.width, CARD.corner), t, 0.06), [m.ceramicBack, m.ceramic], "back-plate")); // caps get the printed face, sides plain
  });

  // 2. Dual-interface inlay: antenna loop + secure element + touch controller.
  add("inlay", "Antenna inlay", "Flex PCB, 0.25 mm: 4-turn copper NFC/FeliCa loop round the edge, the secure element and the touch controller.", 0.25, (g, t) => {
    g.add(mesh(slab(roundedRect(CARD.length - 1.2, CARD.width - 1.2, CARD.corner - 0.6), 0.08), m.flex, "flex"));
    for (let i = 0; i < 4; i++) {
      const trace = mesh(slab(frame(1.6 + i * 0.75, 0.45, CARD.corner), 0.035), m.copper, `antenna-turn-${i + 1}`);
      trace.position.y = 0.08; g.add(trace);
    }
    const se = mesh(new THREE.BoxGeometry(5, t - 0.08, 5), m.die, "secure-element"); // sits under the contact module, as in real dual-interface cards
    se.position.set(CONTACT.cx, 0.08 + (t - 0.08) / 2, CONTACT.cz); g.add(se);
    const tc = mesh(new THREE.BoxGeometry(3, t - 0.1, 3), m.die, "touch-controller");
    tc.position.set(STRIP.cx - 6, 0.08 + (t - 0.1) / 2, 0); g.add(tc);
    [-1, 1].forEach((s, k) => { const c = mesh(new THREE.BoxGeometry(1, 0.12, 0.5), m.gold, `tuning-cap-${k + 1}`); c.position.set(-36, 0.14, s * 20.5); g.add(c); });
  });

  // 3. Ferrite sheet: over the antenna loop, shields it from the metal above.
  add("ferrite", "Ferrite shield", "0.10 mm ferrite frame over the antenna, so the magnets, titanium strip and contact pads don't detune it.", 0.1, (g, t) => {
    g.add(mesh(slab(frame(1.2, 4.0, CARD.corner), t), m.ferrite, "ferrite"));
  });

  // 4. Magnet array in a polymer carrier.
  add("magnets", "Magnet array", "16 N52 neodymium arc magnets in a MagSafe-style ring, plus one orientation magnet so the chip always snaps the same way round. 0.80 mm.", 0.8, (g, t) => {
    const carrier = roundedRect(CARD.length - 1, CARD.width - 1, CARD.corner - 0.5);
    const ringHole = new THREE.Path(); ringHole.absarc(RING.cx, RING.cz, RING.outer + 0.3, 0, Math.PI * 2, false); carrier.holes.push(ringHole);
    g.add(mesh(slab(carrier, t), m.carrier, "carrier"));
    const step = (Math.PI * 2) / RING.segments, gap = 0.05;
    for (let i = 0; i < RING.segments; i++) {
      const a0 = i * step + gap, a1 = (i + 1) * step - gap;
      const s = new THREE.Shape();
      s.absarc(RING.cx, RING.cz, RING.outer, a0, a1, false);
      s.absarc(RING.cx, RING.cz, RING.inner, a1, a0, true);
      g.add(mesh(slab(s, t), m.magnet, `magnet-${i + 1}`));
    }
    const orient = mesh(slab(roundedRect(3, 10, 0.8, RING.cx + RING.outer + 5.5, 0), t), m.magnet, "orientation-magnet");
    g.add(orient);
  });

  // 5. Front shell with the contact pads, the titanium strip and the seal mark.
  add("front", "Front shell", "Zirconia ceramic, 0.75 mm, with the 4real seal over the magnet centre, ISO 7816 contact pads and the brushed-titanium touch strip.", 0.75, (g, t) => {
    const shell = roundedRect(CARD.length, CARD.width, CARD.corner);
    g.add(mesh(slab(shell, t, 0.08), [m.ceramicFront, m.ceramic], "front-shell"));
    // contact pads: 8 pads in two columns, gold, flush with the top
    const pads = new THREE.Group(); pads.name = "contact-pads";
    const base = mesh(new THREE.BoxGeometry(CONTACT.w, 0.05, CONTACT.h), m.gold, "contact-base"); base.position.y = t + 0.01; pads.add(base);
    pads.position.set(CONTACT.cx, 0, CONTACT.cz); g.add(pads);
    const groove = new THREE.MeshStandardMaterial({ color: 0x5a4a1a, roughness: 0.6, metalness: 0.6 });
    [-1, 1].forEach((sx) => [-1.5, -0.5, 0.5, 1.5].forEach((k) => {
      const line = mesh(new THREE.BoxGeometry(5.2, 0.02, 0.25), groove, "pad-gap"); line.position.set(sx * 2.9, t + 0.045, k * 2.6 + 1.3); pads.add(line);
    }));
    const mid = mesh(new THREE.BoxGeometry(0.4, 0.02, CONTACT.h - 0.6), groove, "pad-gap"); mid.position.set(0, t + 0.045, 0); pads.add(mid);
    // titanium strip: across the width, at the bottom end
    const strip = mesh(slab(roundedRect(STRIP.w, STRIP.len, STRIP.w / 2, STRIP.cx, 0), 0.12), m.titanium, "titanium-strip");
    strip.position.y = t - 0.06; g.add(strip);
    // seal over the magnet centre ("the seal shows where it snaps"): vermilion disc, 4r symbol embossed in paper
    const seal = new THREE.Shape(); seal.absarc(RING.cx, RING.cz, SEAL_R, 0, Math.PI * 2, false);
    const sealMesh = mesh(slab(seal, 0.05), m.vermilion, "seal"); sealMesh.position.y = t - 0.01; g.add(sealMesh);
    const sym = mesh(slab(symbolShape(RING.cx, RING.cz, SEAL_R * 1.05), 0.05), m.paper, "seal-4r"); sym.position.y = t + 0.02; g.add(sym);
  });

  return layers;
}

/** A plain, unbranded phone body to show the chip snapped on. Long axis along X, back face up. */
export function buildPhone(): THREE.Group {
  const g = new THREE.Group(); g.name = "phone";
  const body = mesh(slab(roundedRect(147, 71.5, 10), 7.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.45, metalness: 0.4 }), "phone-body");
  g.add(body);
  const glass = mesh(slab(roundedRect(145, 69.5, 9.2), 0.2), new THREE.MeshStandardMaterial({ color: 0x3a3d46, roughness: 0.25, metalness: 0.1 }), "phone-back-glass");
  glass.position.y = 7.8; g.add(glass);
  const bump = mesh(slab(roundedRect(34, 34, 7, -52, -17), 1.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x24262c, roughness: 0.4, metalness: 0.5 }), "camera-bump");
  bump.position.y = 8; g.add(bump);
  return g;
}

