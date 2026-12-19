import pack from "@/data/rulepacks/beppu.json";

export interface RuleEntry {
  id: string;
  tags: string[];
  title: string;
  text: string;
  say_ja?: string;
  say_romaji?: string;
  /** official = from a city, government or university source; reported = from guides, check with the office. */
  confidence?: "official" | "reported";
  sources?: string[];
  checked?: string;
  note?: string;
}

export const RULE_PACK = pack as { id: string; title: string; version: string; entries: RuleEntry[] };

export function entriesFor(...ids: string[]): RuleEntry[] {
  return RULE_PACK.entries.filter((e) => ids.includes(e.id));
}

export function entriesTagged(tag: string): RuleEntry[] {
  return RULE_PACK.entries.filter((e) => e.tags.includes(tag));
}

export function ruleText(entries: RuleEntry[]): string {
  return entries
    .map((e) => `- ${e.title}: ${e.text}${e.say_ja ? ` Say: ${e.say_ja} (${e.say_romaji})` : ""}${e.confidence === "reported" ? " (Reported: tell the user to check with the office.)" : ""}`)
    .join("\n");
}
