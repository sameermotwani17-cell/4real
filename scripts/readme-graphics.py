"""Generate the animated SVGs used in README.md (docs/readme/*.svg).

Run: python3 scripts/readme-graphics.py
Pure CSS animation inside each SVG, so GitHub shows them in the README.
Brand: ink #14161F, paper #F6F2EA, vermilion #E8412C (docs/BRAND.md).
"""
import math
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "readme")
os.makedirs(OUT, exist_ok=True)

INK, PAPER, VERM = "#14161F", "#F6F2EA", "#E8412C"
FONT = "Inter, 'Segoe UI', 'Helvetica Neue', Helvetica, Arial, 'Hiragino Sans', 'Noto Sans JP', sans-serif"

SYMBOL = "M0 162 133 0H199V42C211 21 235 8 261 8C300 8 332 38 332 73V118H246C224 118 212 131 212 151V280H135V214H0ZM77 150H140V73Z"
WORDMARK = [
    "M0 57 42 1H74V57H84V26H106L107 36Q115 22 134 25V49Q109 44 109 67V99H84V78H74V99H50V78H0ZM50 23 24 57H50Z",
    "M205 69H153C156 82 172 84 180 76H204C194 111 128 110 128 62C128 11 209 8 205 69ZM154 54H181C178 40 157 40 154 54Z",
    "M259 26H283V99H259V91C241 111 207 96 207 62C207 28 240 13 259 33ZM232 62C232 83 259 83 259 62C259 41 232 41 232 62Z",
    "M287 1H310V99H287Z",
]
ICONS = {
    "tap": "M8 9a5 5 0 1 1 8 0M10 13V7a2 2 0 0 1 4 0v5l4 1q3 1 2 4l-1 5H9l-5-7q0-3 3-2l3 2Z",
    "translate": "M3 5H15M9 2V5M13 5Q11 14 3 16M6 9L12 15M13 22L17.5 11L22 22M15 18H20",
    "belong": "M3 21V11a9 9 0 0 1 18 0v10M8 21V11a4 4 0 0 1 8 0v10M6 21H18",
}

REDUCED = "@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }"


def svg(w, h, style, body, label):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{label}">\n'
        f"<style>\ntext {{ font-family: {FONT}; }}\n{style}\n{REDUCED}\n</style>\n{body}\n</svg>\n"
    )


def fade_up(name, start, end=92, dy=24, cycle_end=True):
    """Hidden until start%, risen in by start+6%, held to end%, faded out by 100%."""
    s2 = min(start + 6, end)
    tail = f"{end}% {{ opacity: 1; transform: translateY(0); }} 100% {{ opacity: 0; transform: translateY(0); }}" if cycle_end else ""
    return (
        f"@keyframes {name} {{ 0%, {start}% {{ opacity: 0; transform: translateY({dy}px); }} "
        f"{s2}% {{ opacity: 1; transform: translateY(0); }} {tail} }}"
    )


# ---------------------------------------------------------------- hero
def hero():
    W, H, T = 1280, 560, 10
    px, py, pw, ph = 900, 50, 260, 468  # phone
    cx, cy = px + pw / 2, 286          # chip centre
    cw, ch = 112, 178                  # chip (portrait, ID-1 ratio)
    style = [
        f".a {{ animation-duration: {T}s; animation-iteration-count: infinite; animation-timing-function: cubic-bezier(.2,.7,.2,1); }}",
        fade_up("k_word", 0), fade_up("k_eye", 4), fade_up("k_l1", 8, dy=40), fade_up("k_l2", 13, dy=40), fade_up("k_sub", 20),
        fade_up("k_p1", 34, dy=12), fade_up("k_p2", 40, dy=12), fade_up("k_p3", 46, dy=12), fade_up("k_phone", 0, dy=30),
        "#word { animation-name: k_word; } #eye { animation-name: k_eye; } #l1 { animation-name: k_l1; } #l2 { animation-name: k_l2; }",
        "#sub { animation-name: k_sub; } #p1 { animation-name: k_p1; } #p2 { animation-name: k_p2; } #p3 { animation-name: k_p3; } #phone { animation-name: k_phone; }",
        # chip drops and snaps
        "@keyframes k_chip { 0%, 10% { opacity: 0; transform: translateY(-360px) rotate(-8deg); } 12% { opacity: 1; }"
        " 21% { transform: translateY(10px) rotate(0deg); } 24% { transform: translateY(-3px); } 26%, 92% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(0); } }",
        "#chip { animation-name: k_chip; transform-box: fill-box; transform-origin: center; }",
        # snap flash on the seal
        "@keyframes k_flash { 0%, 21% { opacity: 0; transform: scale(.6); } 23% { opacity: .9; transform: scale(1); } 32%, 100% { opacity: 0; transform: scale(1.8); } }",
        "#flash { animation-name: k_flash; transform-box: fill-box; transform-origin: center; }",
        # NFC rings
        "@keyframes k_ring { 0%, 26% { opacity: 0; transform: scale(.4); } 28% { opacity: .85; } 44% { opacity: 0; transform: scale(2.6); } 100% { opacity: 0; transform: scale(2.6); } }",
        ".ring { animation-name: k_ring; transform-box: fill-box; transform-origin: center; }",
        "#r2 { animation-delay: .45s; } #r3 { animation-delay: .9s; }",
        "@keyframes k_glow { 0%, 20% { opacity: .05; } 30%, 90% { opacity: .22; } 100% { opacity: .05; } }",
        "#glow { animation-name: k_glow; }",
    ]
    wm = "".join(f'<path fill="{PAPER}" fill-rule="evenodd" d="{d}"/>' for d in WORDMARK)
    sym_scale = 34 / 332
    def pill(id_, y, text):
        return (f'<g id="{id_}" class="a"><rect x="{cx - 104}" y="{y}" width="208" height="34" rx="17" fill="#262A35" stroke="#3A3E4B"/>'
                f'<text x="{cx - 84}" y="{y + 23}" font-size="15" fill="{VERM}" font-weight="800">✓</text>'
                f'<text x="{cx - 62}" y="{y + 23}" font-size="15" fill="{PAPER}">{text}</text></g>')
    body = f"""
<defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{VERM}"/><stop offset="1" stop-color="{VERM}" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" rx="28" fill="{INK}"/>
<circle id="glow" class="a" cx="{cx}" cy="{cy}" r="300" fill="url(#g)"/>
<g id="word" class="a"><g transform="translate(88 78) scale(0.58)">{wm}</g></g>
<text id="eye" class="a" x="90" y="214" font-size="18" font-weight="800" letter-spacing="4" fill="{VERM}">GLOBAL CITIZEN PASSPORT</text>
<text id="l1" class="a" x="84" y="300" font-size="80" font-weight="800" letter-spacing="-2" fill="{PAPER}">Land anywhere.</text>
<text id="l2" class="a" x="84" y="390" font-size="80" font-weight="800" letter-spacing="-2" fill="{VERM}">Already trusted.</text>
<text id="sub" class="a" x="90" y="452" font-size="22" fill="#9AA0AE">Signed records  ·  Any country  ·  Zero cloud</text>
<g id="phone" class="a">
  <rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="46" fill="#1C1F29" stroke="#3A3E4B" stroke-width="2"/>
  <rect x="{px + 22}" y="{py + 22}" width="86" height="86" rx="24" fill="#252935" stroke="#343845"/>
  <circle cx="{px + 48}" cy="{py + 48}" r="13" fill="#14161F"/><circle cx="{px + 82}" cy="{py + 82}" r="13" fill="#14161F"/>
</g>
<circle id="r1" class="a ring" cx="{cx}" cy="{cy}" r="40" fill="none" stroke="{VERM}" stroke-width="2.5"/>
<circle id="r2" class="a ring" cx="{cx}" cy="{cy}" r="40" fill="none" stroke="{VERM}" stroke-width="2.5"/>
<circle id="r3" class="a ring" cx="{cx}" cy="{cy}" r="40" fill="none" stroke="{VERM}" stroke-width="2.5"/>
<g id="chip" class="a">
  <rect x="{cx - cw / 2}" y="{cy - ch / 2}" width="{cw}" height="{ch}" rx="9" fill="#262A35" stroke="#4A4F5E" stroke-width="1.5"/>
  <rect x="{cx - 14}" y="{cy - ch / 2 + 18}" width="28" height="22" rx="4" fill="#C9A64A"/>
  <path d="M{cx} {cy - ch / 2 + 18}V{cy - ch / 2 + 40}M{cx - 14} {cy - ch / 2 + 29}H{cx + 14}" stroke="#8E7430" stroke-width="1.2"/>
  <circle cx="{cx}" cy="{cy + 6}" r="24" fill="{VERM}"/>
  <path transform="translate({cx - 17} {cy + 6 - 14.3}) scale({sym_scale})" fill="{PAPER}" fill-rule="evenodd" d="{SYMBOL}"/>
  <rect x="{cx + cw / 2 - 16}" y="{cy + 30}" width="6" height="44" rx="3" fill="#9AA0AE" opacity=".7"/>
</g>
<circle id="flash" class="a" cx="{cx}" cy="{cy + 6}" r="30" fill="none" stroke="{PAPER}" stroke-width="3"/>
{pill("p1", 386, "Signed by the issuer")}
{pill("p2", 426, "Readable in Japan")}
{pill("p3", 466, "0 bytes to the cloud")}
"""
    return svg(W, H, "\n".join(style), body, "4real: land anywhere, already trusted")


# ---------------------------------------------------------------- flow
def flow():
    W, H, T = 1280, 420, 9
    cards = [
        ("01", "tap", "Tap", ["The chip snaps on.", "Signed records appear."]),
        ("02", "translate", "Translate", ["ALHARBI → アルハルビー", "1424 AH → 平成15年"]),
        ("03", "belong", "Belong", ["「ちょっと難しいですね」", "= a polite no. Show rent proof."]),
    ]
    style = [
        f".a {{ animation-duration: {T}s; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }}",
        "@keyframes k_bar { 0% { stroke-dashoffset: 100; } 96% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 0; } }",
        "#bar { animation-name: k_bar; animation-timing-function: linear; }",
        "@keyframes k_dot { 0% { transform: translateX(0); } 96%, 100% { transform: translateX(1152px); } }",
        "#dot { animation-name: k_dot; animation-timing-function: linear; }",
    ]
    windows = [(0, 33), (33, 66), (66, 99)]
    body = [f'<rect width="{W}" height="{H}" rx="28" fill="{PAPER}"/>',
            f'<text x="64" y="62" font-size="16" font-weight="800" letter-spacing="4" fill="{VERM}">HOW IT WORKS</text>',
            f'<text x="1216" y="62" font-size="16" fill="#545969" text-anchor="end">Noura · Riyadh → Beppu</text>']
    for i, (num, icon, title, lines) in enumerate(cards):
        x, y, w, h = 64 + i * 396, 96, 360, 248
        a, b = windows[i]
        style.append(
            f"@keyframes k_c{i} {{ 0%, {max(a - 1, 0)}% {{ transform: translateY(0); }} {a + 3}%, {b - 3}% {{ transform: translateY(-8px); }} {b}%, 100% {{ transform: translateY(0); }} }}"
            if i else
            f"@keyframes k_c{i} {{ 0% {{ transform: translateY(0); }} 3%, {b - 3}% {{ transform: translateY(-8px); }} {b}%, 100% {{ transform: translateY(0); }} }}")
        style.append(
            f"@keyframes k_h{i} {{ 0%, {max(a - 1, 0)}% {{ opacity: 0; }} {a + 3}%, {b - 3}% {{ opacity: 1; }} {b}%, 100% {{ opacity: 0; }} }}"
            if i else
            f"@keyframes k_h{i} {{ 0% {{ opacity: 0; }} 3%, {b - 3}% {{ opacity: 1; }} {b}%, 100% {{ opacity: 0; }} }}")
        style.append(f"#c{i} {{ animation-name: k_c{i}; }} #h{i} {{ animation-name: k_h{i}; }}")
        body.append(f'<g id="c{i}" class="a">'
                    f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="#FFFDF8" stroke="#DBD6CB" stroke-width="2"/>'
                    f'<g id="h{i}" class="a"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{VERM}" fill-opacity=".05" stroke="{VERM}" stroke-width="3"/>'
                    f'<path transform="translate({x + 34} {y + 70}) scale(2)" d="{ICONS[icon]}" stroke="{VERM}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
                    f'<text x="{x + 34}" y="{y + 50}" font-size="15" font-weight="800" letter-spacing="2" fill="{VERM}">{num}</text>'
                    f'<path transform="translate({x + 34} {y + 70}) scale(2)" d="{ICONS[icon]}" stroke="{INK}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'
                    f'<text x="{x + 34}" y="{y + 168}" font-size="36" font-weight="800" letter-spacing="-1" fill="{INK}">{title}</text>'
                    f'<text x="{x + 34}" y="{y + 202}" font-size="18" fill="#545969">{lines[0]}</text>'
                    f'<text x="{x + 34}" y="{y + 228}" font-size="18" fill="#545969">{lines[1]}</text>'
                    f'</g>')
    body.append(f'<line x1="64" y1="382" x2="1216" y2="382" stroke="#DBD6CB" stroke-width="4" stroke-linecap="round"/>')
    body.append(f'<line id="bar" class="a" x1="64" y1="382" x2="1216" y2="382" pathLength="100" stroke-dasharray="100" stroke="{VERM}" stroke-width="4" stroke-linecap="round"/>')
    body.append(f'<circle id="dot" class="a" cx="64" cy="382" r="8" fill="{VERM}" stroke="{PAPER}" stroke-width="3"/>')
    return svg(W, H, "\n".join(style), "\n".join(body), "Tap, translate, belong")


# ---------------------------------------------------------------- tamper
def tamper():
    W, H, T = 1280, 320, 8
    style = [
        f".a {{ animation-duration: {T}s; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }}",
        "@keyframes k_old { 0%, 42% { opacity: 1; transform: translateY(0); } 48%, 100% { opacity: 0; transform: translateY(-18px); } }",
        "@keyframes k_new { 0%, 46% { opacity: 0; transform: translateY(18px); } 52%, 94% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }",
        "@keyframes k_ok { 0%, 44% { opacity: 1; } 48%, 100% { opacity: 0; } }",
        "@keyframes k_bad { 0%, 54% { opacity: 0; transform: translateX(0); } 56% { opacity: 1; transform: translateX(-10px); } 58% { transform: translateX(9px); }"
        " 60% { transform: translateX(-6px); } 62% { transform: translateX(4px); } 64%, 94% { opacity: 1; transform: translateX(0); } 100% { opacity: 0; } }",
        "@keyframes k_edge { 0%, 54% { stroke: #3A3E4B; } 56%, 94% { stroke: #E8412C; } 100% { stroke: #3A3E4B; } }",
        "@keyframes k_caret { 0%, 38% { opacity: 0; } 40%, 52% { opacity: 1; } 54%, 100% { opacity: 0; } }",
        "#old, #h_old { animation-name: k_old; } #new, #h_new { animation-name: k_new; } #ok { animation-name: k_ok; } #bad { animation-name: k_bad; }",
        "#edge { animation-name: k_edge; } #caret { animation-name: k_caret; }",
    ]
    body = f"""
<rect width="{W}" height="{H}" rx="28" fill="{INK}"/>
<text x="64" y="62" font-size="16" font-weight="800" letter-spacing="4" fill="{VERM}">TAMPER TEST</text>
<text x="1216" y="62" font-size="16" fill="#9AA0AE" text-anchor="end">Japan immigration (demo) · residence card</text>
<rect id="edge" class="a" x="64" y="88" width="1152" height="148" rx="20" fill="#1C1F29" stroke="#3A3E4B" stroke-width="2"/>
<text x="100" y="128" font-size="16" fill="#9AA0AE">status_of_residence</text>
<text id="old" class="a" x="98" y="190" font-size="52" font-weight="800" letter-spacing="-1" fill="{PAPER}">Student</text>
<text id="new" class="a" x="98" y="190" font-size="52" font-weight="800" letter-spacing="-1" fill="{VERM}">Engineer</text>
<rect id="caret" class="a" x="300" y="148" width="4" height="52" fill="{VERM}"/>
<text id="h_old" class="a" x="100" y="218" font-size="15" fill="#6E7383" font-family="ui-monospace, Menlo, Consolas, monospace">sha256  q3Xf…9kA  ✓ in the issuer's signed list</text>
<text id="h_new" class="a" x="100" y="218" font-size="15" fill="{VERM}" font-family="ui-monospace, Menlo, Consolas, monospace">sha256  Lm0Z…2bE  ✗ not in the issuer's signed list</text>
<g id="ok" class="a"><circle cx="1084" cy="162" r="34" fill="#262A35"/><path d="M1068 162l11 11 21-23" stroke="{PAPER}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<text x="1030" y="168" font-size="22" font-weight="800" fill="{PAPER}" text-anchor="end">VERIFIED</text></g>
<g id="bad" class="a"><circle cx="1084" cy="162" r="34" fill="{VERM}"/><path d="M1070 148l28 28M1098 148l-28 28" stroke="{PAPER}" stroke-width="5" stroke-linecap="round"/>
<text x="1030" y="168" font-size="22" font-weight="800" fill="{VERM}" text-anchor="end">REJECTED</text></g>
<text x="64" y="282" font-size="20" fill="#9AA0AE">Change one word after signing and the bank rejects it. The error names the field.</text>
"""
    return svg(W, H, "\n".join(style), body, "Tamper test: one changed field is rejected")


# ---------------------------------------------------------------- chip layers
def layers():
    W, H, T = 1280, 660, 9
    k, cx, cy = 4.2, 330, 318
    L, Wd = 85.6, 54.0
    SPREAD, TIGHT = 54, 5

    def P(x, y, z):
        return (cx + (x - y) * 0.866 * k, cy + (x + y) * 0.5 * k - z)

    def poly(pts, z, **attrs):
        s = " ".join(f"{a:.1f},{b:.1f}" for a, b in (P(x, y, z) for x, y in pts))
        extra = " ".join(f'{kk.replace("_", "-")}="{v}"' for kk, v in attrs.items())
        return f'<polygon points="{s}" {extra}/>'

    def rect(x0, y0, x1, y1):
        return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

    def frame(x0, y0, x1, y1, inset, z, **attrs):
        o = rect(x0, y0, x1, y1)
        i = rect(x0 + inset, y0 + inset, x1 - inset, y1 - inset)
        d = "M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in (P(x, y, z) for x, y in o)) + " Z "
        d += "M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in (P(x, y, z) for x, y in reversed(i))) + " Z"
        extra = " ".join(f'{kk.replace("_", "-")}="{v}"' for kk, v in attrs.items())
        return f'<path d="{d}" fill-rule="evenodd" {extra}/>'

    def ellipse(cxm, cym, r, z, n=48, **attrs):
        return poly([(cxm + r * math.cos(2 * math.pi * t / n), cym + r * math.sin(2 * math.pi * t / n)) for t in range(n)], z, **attrs)

    card = rect(0, 0, L, Wd)
    names = [
        ("1 · Back plate", "Zirconia ceramic, touches the phone"),
        ("2 · Antenna inlay", "NFC + FeliCa loop, secure element"),
        ("3 · Ferrite shield", "Keeps the antenna in tune"),
        ("4 · Magnet array", "16 magnets, MagSafe-style ring"),
        ("5 · Front shell", "4r seal, contact pads, touch strip"),
    ]
    style = [f".a {{ animation-duration: {T}s; animation-iteration-count: infinite; animation-timing-function: cubic-bezier(.6,0,.2,1); }}"]
    groups, labels = [], []
    for i in range(5):
        z = i * SPREAD
        delta = i * (SPREAD - TIGHT)
        style.append(f"@keyframes k_l{i} {{ 0%, 12% {{ transform: translateY({delta}px); }} 38%, 74% {{ transform: translateY(0); }} 96%, 100% {{ transform: translateY({delta}px); }} }}")
        style.append(f"#l{i} {{ animation-name: k_l{i}; }}")
        parts = [poly(card, z - 4, fill="#000", fill_opacity=".12")]
        if i == 0:
            parts.append(poly(card, z, fill="#3B3F4B"))
            parts.append(ellipse(52, 27, 20, z, fill="none", stroke="#5A5F6E", stroke_width="1.2"))
        elif i == 1:
            parts.append(poly(card, z, fill="#EFE2C4"))
            for j, ins in enumerate([2.0, 3.2, 4.4, 5.6]):
                parts.append(poly(rect(ins, ins, L - ins, Wd - ins), z, fill="none", stroke="#C27A47", stroke_width="1.3"))
            parts.append(poly(rect(11, 19, 23, 33), z, fill="#2B2E38"))
        elif i == 2:
            parts.append(frame(0, 0, L, Wd, 7, z, fill="#4A4D57"))
        elif i == 3:
            parts.append(poly(card, z, fill="#DAD6CE", fill_opacity=".92"))
            for m in range(16):
                a0, a1 = 2 * math.pi * (m + 0.12) / 16, 2 * math.pi * (m + 0.88) / 16
                q = [(52 + 18 * math.cos(a0), 27 + 18 * math.sin(a0)), (52 + 22 * math.cos(a0), 27 + 22 * math.sin(a0)),
                     (52 + 22 * math.cos(a1), 27 + 22 * math.sin(a1)), (52 + 18 * math.cos(a1), 27 + 18 * math.sin(a1))]
                parts.append(poly(q, z, fill="#6B6F7A"))
            parts.append(poly(rect(78, 24, 82, 30), z, fill="#6B6F7A"))
        else:
            parts.append(poly(card, z, fill="#1E212B"))
            parts.append(poly(rect(10, 19, 22, 35), z, fill="#C9A64A"))
            parts.append(poly(rect(76, 12, 79, 42), z, fill="#9AA0AE"))
            parts.append(ellipse(52, 27, 9.5, z, fill=VERM))
        groups.append(f'<g id="l{i}" class="a">{"".join(parts)}</g>')
        # label at the right vertex, exploded position
        rx, ry = P(L, 0, z)
        lx = 820
        style.append(f"@keyframes k_t{i} {{ 0%, 34% {{ opacity: 0; transform: translateX(-12px); }} {40 + i}%, 72% {{ opacity: 1; transform: translateX(0); }} 80%, 100% {{ opacity: 0; transform: translateX(0); }} }}")
        style.append(f"#t{i} {{ animation-name: k_t{i}; }}")
        labels.append(f'<g id="t{i}" class="a"><line x1="{rx + 10:.1f}" y1="{ry:.1f}" x2="{lx - 16}" y2="{ry:.1f}" stroke="#BDB7AA" stroke-width="1.5" stroke-dasharray="3 5"/>'
                      f'<circle cx="{rx + 6:.1f}" cy="{ry:.1f}" r="4" fill="{VERM}"/>'
                      f'<text x="{lx}" y="{ry - 2:.1f}" font-size="20" font-weight="800" fill="{INK}">{names[i][0]}</text>'
                      f'<text x="{lx}" y="{ry + 20:.1f}" font-size="15" fill="#545969">{names[i][1]}</text></g>')
    body = [f'<rect width="{W}" height="{H}" rx="28" fill="{PAPER}"/>',
            f'<text x="64" y="62" font-size="16" font-weight="800" letter-spacing="4" fill="{VERM}">THE CHIP</text>',
            f'<text x="1216" y="62" font-size="16" fill="#545969" text-anchor="end">85.6 × 54 × 2.2 mm  ·  battery-free  ·  concept design</text>',
            *groups, *labels]
    return svg(W, H, "\n".join(style), "\n".join(body), "The chip's five layers")


for name, fn in [("hero", hero), ("flow", flow), ("tamper", tamper), ("chip-layers", layers)]:
    with open(os.path.join(OUT, f"{name}.svg"), "w", encoding="utf-8") as f:
        f.write(fn())
    print("wrote", name)
