// Checks the brand text colours against their backgrounds (WCAG 2.2: 4.5:1 for normal text).
const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ["ink on paper", "14161F", "F6F2EA"], ["ink on surface", "14161F", "FFFDF9"], ["mute on paper", "5E6170", "F6F2EA"], ["mute on surface", "5E6170", "FFFDF9"],
  ["paper on ink (buttons)", "F6F2EA", "14161F"], ["seal-ink on paper", "B8321F", "F6F2EA"], ["seal on ink (large/decor)", "E8412C", "14161F"],
  ["ok on ok-bg", "1E6B45", "E4F1E8"], ["ai on ai-bg", "4338A3", "ECEAF8"], ["warn on warn-bg", "8A5300", "FBEFD7"], ["bad on bad-bg", "8F1D14", "F8E3E0"],
  ["card text on obsidian", "F2EEE6", "14161F"], ["card mute on obsidian", "A7A9B4", "14161F"],
];
let fail = 0;
for (const [name, fg, bg] of pairs) { const r = ratio(fg, bg); const ok = r >= 4.5 || name.includes("large"); if (!ok) fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1  ${name}`); }
process.exit(fail ? 1 : 0);
