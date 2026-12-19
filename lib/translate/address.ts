// Japanese addresses go big → small: Prefecture → City → Town → Chōme → Banchi → Building.
export type JpAddress = Record<string, string>;

export const ADDRESS_ORDER = ["prefecture", "city", "ward", "town", "chome", "banchi", "building"] as const;

export function formatJapaneseAddress(a: JpAddress): string {
  return ADDRESS_ORDER.map((k) => a[k]).filter(Boolean).join("");
}

export function fitsField(s: string, max: number): boolean {
  return [...s].length <= max;
}
