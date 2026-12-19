// Name rules for Japanese forms. The AI proposes katakana; this code decides if it's acceptable.
export const KATAKANA_FIELD_MAX = 40;

/** Full-width katakana, the long-vowel mark, middle dot and full-width spaces only. */
export function isValidKatakanaName(s: string, maxLen = KATAKANA_FIELD_MAX): boolean {
  const t = s.trim();
  return t.length > 0 && t.length <= maxLen && /^[\u30A1-\u30FA\u30FC\u30FB\u3000]+$/.test(t);
}

/** Tidy model output: half-width/ASCII spaces → full-width, strip quotes and stray punctuation. */
export function normalizeKatakana(s: string): string {
  return s
    .replace(/["'「」『』。、.]/g, "")
    .replace(/[\s\u00A0]+/g, "\u3000")
    .replace(/\u3000+/g, "\u3000")
    .trim();
}

export function chooseKatakana(aiOutput: string | null | undefined, checked: string) {
  if (aiOutput) {
    const n = normalizeKatakana(aiOutput);
    if (isValidKatakanaName(n)) return { value: n, source: "ai" as const };
  }
  return { value: checked, source: "checked" as const };
}
