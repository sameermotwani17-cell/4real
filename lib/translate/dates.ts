// Calendar conversions with the built-in Intl API (no extra library).
const hijriFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
  year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC",
});

function hijriParts(d: Date) {
  const parts = hijriFmt.formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** "1424-05-12" (Umm al-Qura Hijri) → "2003-07-12". Exact: searches day by day around an estimate. */
export function hijriToGregorian(hijri: string): string {
  const [y, m, d] = hijri.split("-").map(Number);
  if (!y || !m || !d) throw new Error("Bad Hijri date: " + hijri);
  // Days since the Hijri epoch (19 July 622, proleptic Gregorian), then search around the estimate.
  const epoch = Date.UTC(622, 6, 19);
  const approxDays = Math.round((y - 1) * 354.367 + (m - 1) * 29.5306 + (d - 1));
  const start = epoch + (approxDays - 45) * 86400000;
  for (let i = 0; i < 90; i++) {
    const date = new Date(start + i * 86400000);
    const p = hijriParts(date);
    if (p.y === y && p.m === m && p.d === d) return date.toISOString().slice(0, 10);
  }
  throw new Error("Could not convert Hijri date: " + hijri);
}

/** "2003-07-12" → "平成15年7月12日" */
export function toJapaneseEra(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP-u-ca-japanese", {
    era: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(iso + "T00:00:00Z"));
}

/** "1424-05-12" → "١٢ جمادى الأولى ١٤٢٤ هـ" (how it reads on the Saudi card) */
export function hijriDisplayArabic(hijri: string): string {
  const g = hijriToGregorian(hijri);
  return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(new Date(g + "T00:00:00Z"));
}
