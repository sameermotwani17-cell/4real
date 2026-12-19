// Saved answers, used when Ollama isn't running, so the demo never breaks.
// They match what the 4real-japan model is instructed to say.
export const SAVED_ANSWERS: Record<string, string> = {
  "gap_advice:bank_account":
    "You're not ready for a bank account yet: banks need a registered Japanese address and My Number, and you don't have them. Go to Beppu City Hall first (within 14 days of arriving) with your residence card and passport and say: 「転入届を出したいです」(Tennyū-todoke o dashitai desu). After that, your bank check should pass.",
  "local_tip:arrive":
    "Welcome to Beppu! Burnable trash goes out on Tuesday and Friday mornings by 8:30 in the city's designated bag, on the day itself, not the night before.",
  "decode_phrase:landlord":
    "This is a polite \"no\" (chotto muzukashii = \"it's a bit difficult\"). With housing it usually means they're worried about a guarantor or your rent history. Share your verified rent record, and ask: 「何が必要ですか？」(Nani ga hitsuyō desu ka? – \"What would you need?\").",
  "decode_phrase:coworker":
    "This is shakō jirei: a polite pleasantry, not a fixed plan. Reply warmly: 「ぜひ！」(Zehi! – \"I'd love to!\"). If you really want to go, suggest a specific day later.",
  "decode_phrase:other":
    "This sounds like polite, indirect Japanese. It often softens a \"no\" or is a friendly pleasantry rather than a firm plan. If unsure, ask kindly what they would need.",
};
