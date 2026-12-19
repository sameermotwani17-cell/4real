import pack from "@/data/rulepacks/beppu.json";

export interface RuleEntry {
  id: string;
  tags: string[];
  title: string;
  text: string;
  say_ja?: string;
  say_romaji?: string;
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
    .map((e) => `- ${e.title}: ${e.text}${e.say_ja ? ` Say: ${e.say_ja} (${e.say_romaji})` : ""}`)
    .join("\n");
}
