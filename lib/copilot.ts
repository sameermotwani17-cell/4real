// The AI copilot: builds the prompt (instructions + rule pack cheat sheet + the situation),
// asks the local model, and falls back to saved answers when Ollama is off.
import { chat, ollamaStatus, type ChatMessage } from "./ollama";
import { entriesFor, ruleText } from "./rulepack";
import { chooseKatakana } from "./translate/name";
import { SAVED_ANSWERS } from "@/data/copilot-fallback";

export type CopilotTask = "transliterate_name" | "decode_phrase" | "gap_advice" | "local_tip";

export interface CopilotRequest {
  task: CopilotTask;
  /** For transliterate_name: { arabic, surname_latin, given_latin, checked } */
  input?: Record<string, string>;
  /** For decode_phrase: what was said and who said it. */
  phrase?: string;
  speaker?: "landlord" | "coworker" | "other";
  /** For gap_advice: template id and the missing requirement labels. */
  template_id?: string;
  missing?: string[];
}

export interface CopilotResponse {
  source: "live-local-model" | "saved";
  model: string | null;
  answer: string;
  katakana?: string;
  katakana_source?: "ai" | "checked";
  ms: number;
  note?: string;
}

const SYSTEM = `You are the on-device guide inside 4real, a digital passport app for newcomers to Japan. You run fully offline.
Never invent or change identity facts; only explain, translate or format them. Answer from the rule-pack facts given.
Be short: 1 to 3 sentences, plain English. When the user must say something in Japanese, give the Japanese sentence and romaji.`;

const RULES: Record<string, string[]> = {
  "decode_phrase:landlord": ["chotto-muzukashii", "guarantor"],
  "decode_phrase:coworker": ["shako-jirei"],
  "decode_phrase:other": ["chotto-muzukashii", "kento-shimasu", "shako-jirei"],
  gap_advice: ["first-steps-order", "city-hall-moving-in", "bank-requirements"],
  local_tip: ["trash-burnable"],
};

function buildMessages(req: CopilotRequest): { messages: ChatMessage[]; json: boolean; savedKey: string } {
  if (req.task === "transliterate_name") {
    const i = req.input ?? {};
    return {
      json: true,
      savedKey: "",
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `Task: transliterate_name. Return JSON {"katakana": "..."} only.
Write the name in full-width katakana as on a Japanese bank form: family name first, then given names, separated by a full-width space. Follow Arabic pronunciation.
Arabic name: ${i.arabic ?? ""}
Passport (Latin): surname ${i.surname_latin ?? ""}, given names ${i.given_latin ?? ""}`,
        },
      ],
    };
  }
  if (req.task === "decode_phrase") {
    const who = req.speaker ?? "other";
    const key = `decode_phrase:${who}`;
    return {
      json: false,
      savedKey: key,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: `Rule pack facts:\n${ruleText(entriesFor(...(RULES[key] ?? [])))}\n\nTask: decode_phrase. A ${who} said: 「${req.phrase ?? ""}」\nExplain what it really means and what to do or say.` },
      ],
    };
  }
  if (req.task === "gap_advice") {
    return {
      json: false,
      savedKey: `gap_advice:${req.template_id ?? "bank_account"}`,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: `Rule pack facts:\n${ruleText(entriesFor(...RULES.gap_advice))}\n\nTask: gap_advice. I want: ${req.template_id === "rental" ? "to rent an apartment" : "to open a bank account"}. My chip is missing: ${(req.missing ?? []).join(", ") || "nothing"}.\nAnswer only from the rule pack facts. Start with the first step in the order that fixes what is missing. Do not suggest workarounds. Copy the Japanese sentence from the facts exactly.` },
      ],
    };
  }
  return {
    json: false,
    savedKey: "local_tip:arrive",
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Rule pack facts:\n${ruleText(entriesFor(...RULES.local_tip))}\n\nTask: local_tip. I just arrived in Beppu. Give me the one local rule I need today.` },
    ],
  };
}

const TASKS: CopilotTask[] = ["transliterate_name", "decode_phrase", "gap_advice", "local_tip"];

/** Returns an error message when the request can't be answered, else null. */
export function validateCopilotRequest(req: Partial<CopilotRequest> | null | undefined): string | null {
  if (!req || !TASKS.includes(req.task as CopilotTask)) return `task must be one of: ${TASKS.join(", ")}`;
  if (req.task === "transliterate_name") {
    const i = req.input ?? {};
    if (!i.checked && !i.surname_latin && !i.given_latin && !i.arabic) {
      return "transliterate_name needs input { arabic, surname_latin, given_latin, checked }";
    }
  }
  return null;
}

/** If the registered address is missing, the advice must send the user to City Hall to file 転入届 first (rule pack: first-steps-order). */
export function gapAdviceFollowsRules(answer: string, missing: string[]): boolean {
  if (!missing.some((m) => /address|住所/i.test(m))) return true;
  return answer.includes("転入届") && /city hall|市役所/i.test(answer);
}

export async function runCopilot(req: CopilotRequest): Promise<CopilotResponse> {
  const t0 = Date.now();
  const { messages, json, savedKey } = buildMessages(req);
  const status = await ollamaStatus();
  const checked = req.input?.checked ?? "";

  if (status.activeModel) {
    try {
      const out = await chat(status.activeModel, messages, { json });
      if (req.task === "transliterate_name") {
        let k: string | undefined;
        try { k = JSON.parse(out).katakana; } catch { k = out; }
        const chosen = chooseKatakana(k, checked);
        return {
          source: "live-local-model", model: status.activeModel, answer: chosen.value, katakana: chosen.value, katakana_source: chosen.source,
          ms: Date.now() - t0, note: chosen.source === "checked" ? `Model output "${k ?? ""}" failed the katakana check; used the pre-checked spelling.` : undefined,
        };
      }
      if (req.task === "gap_advice" && !gapAdviceFollowsRules(out, req.missing ?? [])) {
        // A small model can improvise. If its advice skips the step the rule pack requires, show the checked answer and say so.
        return { ...fallback(req, savedKey, checked, t0, `Model answer didn't follow the rule pack ("${out.slice(0, 80)}…"); used the checked answer.`), model: status.activeModel };
      }
      return { source: "live-local-model", model: status.activeModel, answer: out, ms: Date.now() - t0 };
    } catch (e) {
      return fallback(req, savedKey, checked, t0, "Local model didn't answer in time: " + (e as Error).message);
    }
  }
  return fallback(req, savedKey, checked, t0, status.running ? "Ollama is running but the 4real model isn't installed." : "Ollama isn't running.");
}

function fallback(req: CopilotRequest, key: string, checked: string, t0: number, note: string): CopilotResponse {
  if (req.task === "transliterate_name") {
    return { source: "saved", model: null, answer: checked, katakana: checked, katakana_source: "checked", ms: Date.now() - t0, note };
  }
  return { source: "saved", model: null, answer: SAVED_ANSWERS[key] ?? SAVED_ANSWERS["decode_phrase:other"], ms: Date.now() - t0, note };
}
