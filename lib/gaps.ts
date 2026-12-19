// Gap check: what's missing for a template, how to get it, and what else would count.
import type { StoredCredential } from "./credentials";
import type { Requirement, RequirementOption, Template } from "./templates";
import { entriesFor, type RuleEntry } from "./rulepack";

export type GapStatus = "ready" | "self-declared" | "missing";

export interface GapItem {
  requirement: Requirement;
  status: GapStatus;
  via?: RequirementOption;
  alternatives: string[];
  hints: RuleEntry[];
}

export function optionSatisfied(opt: RequirementOption, wallet: StoredCredential[], self: Record<string, string>): boolean {
  if (opt.kind === "self") return Boolean(self[opt.key]);
  const sc = wallet.find((w) => w.credential.type === opt.credType);
  if (!sc) return false;
  if (opt.kind === "field" && opt.mustBeTrue) {
    return sc.disclosures.some((d) => d.key === opt.mustBeTrue && d.value === true);
  }
  return true;
}

export function checkGaps(t: Template, wallet: StoredCredential[], self: Record<string, string> = {}) {
  const items: GapItem[] = t.requirements.map((r) => {
    const via = r.options.find((o) => optionSatisfied(o, wallet, self));
    const status: GapStatus = !via ? "missing" : via.kind === "self" ? "self-declared" : "ready";
    return {
      requirement: r,
      status,
      via,
      alternatives: r.options.filter((o) => o !== via).map((o) => o.label),
      hints: status === "missing" ? entriesFor(...(r.hintRuleIds ?? [])) : [],
    };
  });
  const ready = items.filter((i) => i.status !== "missing").length;
  return { items, ready, total: items.length, missing: items.filter((i) => i.status === "missing") };
}
