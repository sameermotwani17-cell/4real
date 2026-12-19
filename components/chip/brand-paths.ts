import * as THREE from "three";
// Brand marks as SVG paths, so the chip texture draws them sharp at any size.
// Copied from public/brand/4r.svg (viewBox 332 × 280) and public/brand/reverse.svg (310 × 100).
// tests/core.test.ts checks that these still match the SVG files.
export const SYMBOL = { w: 332, h: 280, d: "M0 162 133 0H199V42C211 21 235 8 261 8C300 8 332 38 332 73V118H246C224 118 212 131 212 151V280H135V214H0ZM77 150H140V73Z" };
export const WORDMARK = { w: 310, h: 100, d: ["M0 57 42 1H74V57H84V26H106L107 36Q115 22 134 25V49Q109 44 109 67V99H84V78H74V99H50V78H0ZM50 23 24 57H50Z", "M205 69H153C156 82 172 84 180 76H204C194 111 128 110 128 62C128 11 209 8 205 69ZM154 54H181C178 40 157 40 154 54Z", "M259 26H283V99H259V91C241 111 207 96 207 62C207 28 240 13 259 33ZM232 62C232 83 259 83 259 62C259 41 232 41 232 62Z", "M287 1H310V99H287Z"] };

/** Parse a simple SVG path (M, L, H, V, C, Z, absolute; implicit L after M) into subpaths of points/curves. */
function subpaths(d: string, map: (x: number, y: number) => [number, number]): THREE.Path[] {
  const tok = d.match(/[MLHVCZ]|-?[\d.]+/g) ?? [];
  const out: THREE.Path[] = [];
  let p: THREE.Path | null = null, cmd = "", x = 0, y = 0, i = 0;
  const n = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[MLHVCZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "Z") { p?.closePath(); cmd = ""; continue; }
    if (cmd === "M") { x = n(); y = n(); p = new THREE.Path(); p.moveTo(...map(x, y)); out.push(p); cmd = "L"; continue; }
    if (!p) break;
    if (cmd === "L") { x = n(); y = n(); p.lineTo(...map(x, y)); }
    else if (cmd === "H") { x = n(); p.lineTo(...map(x, y)); }
    else if (cmd === "V") { y = n(); p.lineTo(...map(x, y)); }
    else if (cmd === "C") { const a = map(n(), n()), b = map(n(), n()); x = n(); y = n(); p.bezierCurveTo(a[0], a[1], b[0], b[1], ...map(x, y)); }
    else break;
  }
  return out;
}

/** The 4r symbol as a solid shape (with its counter as a hole), centred on (cx, cz), `heightMm` tall, in the chip's XZ plane, unmirrored. */
export function symbolShape(cx: number, cz: number, heightMm: number): THREE.Shape {
  const s = heightMm / SYMBOL.h;
  const [outer, ...holes] = subpaths(SYMBOL.d, (x, y) => [cx + (x - SYMBOL.w / 2) * s, cz + (y - SYMBOL.h / 2) * s]);
  const shape = new THREE.Shape(outer.getPoints(16));
  shape.holes = holes.map((h) => new THREE.Path(h.getPoints(16)));
  return shape;
}
