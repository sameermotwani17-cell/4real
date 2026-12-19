// npm run check-ollama  — checks that Ollama and the 4real model are ready on this computer.
const BASE = process.env.OLLAMA_URL ?? "http://localhost:11434";
const BASE_MODEL = process.env.OLLAMA_BASE_MODEL ?? "qwen2.5:3b";
const MODEL = process.env.OLLAMA_MODEL ?? "4real-japan";

const ok = (m: string) => console.log("  ✅ " + m);
const bad = (m: string, fix: string) => {
  console.log("  ❌ " + m + "\n     Fix: " + fix);
  process.exitCode = 1;
};

async function main() {
  console.log("\n4real · Ollama check\n");
  let names: string[] = [];
  try {
    const r = await fetch(BASE + "/api/tags", { signal: AbortSignal.timeout(3000) });
    names = ((await r.json()).models ?? []).map((m: { name: string }) => m.name);
    ok(`Ollama is running at ${BASE}`);
  } catch {
    bad("Ollama is not running", "Install it from https://ollama.com/download, open the Ollama app, then run this again.");
    return;
  }
  const has = (n: string) => names.some((x) => x === n || x === n + ":latest");
  has(BASE_MODEL) ? ok(`Base model ${BASE_MODEL} is downloaded`) : bad(`Base model ${BASE_MODEL} is missing`, `ollama pull ${BASE_MODEL}`);
  if (!has(MODEL)) {
    bad(`4real model ${MODEL} is missing`, `ollama create ${MODEL} -f ollama\\Modelfile   (run inside the 4real folder)`);
    return;
  }
  ok(`4real model ${MODEL} exists`);
  const t = Date.now();
  try {
    const r = await fetch(BASE + "/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, stream: false, messages: [{ role: "user", content: "Task: decode_phrase. A landlord said: 「ちょっと難しいですね」" }] }),
      signal: AbortSignal.timeout(120000),
    });
    const j = await r.json();
    ok(`Test answer in ${((Date.now() - t) / 1000).toFixed(1)}s:\n     "${String(j.message?.content ?? "").trim().slice(0, 300)}"`);
  } catch (e) {
    bad("The model didn't answer", "Make sure the Ollama app is open. The first answer can take a minute while the model loads.");
  }
  console.log("\nNext: npm run dev, then open http://localhost:3000/setup\n");
}
main();
