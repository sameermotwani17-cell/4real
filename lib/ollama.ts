// Talks to Ollama on this computer (localhost). Nothing here reaches the internet.
export const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
export const MODEL = process.env.OLLAMA_MODEL ?? "4real-japan";
export const BASE_MODEL = process.env.OLLAMA_BASE_MODEL ?? "qwen2.5:3b";

export interface OllamaStatus {
  running: boolean;
  url: string;
  models: string[];
  hasBase: boolean;
  hasModel: boolean;
  activeModel: string | null;
}

const has = (names: string[], n: string) => names.some((x) => x === n || x === n + ":latest");

export async function ollamaStatus(): Promise<OllamaStatus> {
  try {
    const r = await fetch(OLLAMA_URL + "/api/tags", { signal: AbortSignal.timeout(2500), cache: "no-store" });
    const names: string[] = ((await r.json()).models ?? []).map((m: { name: string }) => m.name);
    const hasModel = has(names, MODEL);
    const hasBase = has(names, BASE_MODEL);
    return { running: true, url: OLLAMA_URL, models: names, hasBase, hasModel, activeModel: hasModel ? MODEL : hasBase ? BASE_MODEL : null };
  } catch {
    return { running: false, url: OLLAMA_URL, models: [], hasBase: false, hasModel: false, activeModel: null };
  }
}

export interface ChatMessage { role: "system" | "user" | "assistant"; content: string }

export async function chat(model: string, messages: ChatMessage[], opts: { json?: boolean; timeoutMs?: number } = {}) {
  const r = await fetch(OLLAMA_URL + "/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, messages, stream: false, format: opts.json ? "json" : undefined, options: { temperature: 0.2 } }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 45000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error("Ollama returned " + r.status);
  const j = await r.json();
  return String(j.message?.content ?? "").trim();
}
