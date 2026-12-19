import { NextResponse } from "next/server";
import { runCopilot } from "@/lib/copilot";
import { PERSONA } from "@/data/persona";

export const dynamic = "force-dynamic";

/** Runs the three setup tests against the local model. */
export async function POST() {
  const tests = [
    { name: "Arabic name → katakana", req: { task: "transliterate_name" as const, input: { arabic: PERSONA.nameArabic, surname_latin: PERSONA.surnameLatin, given_latin: PERSONA.givenLatin, checked: PERSONA.nameKatakanaChecked } } },
    { name: "Landlord: 「ちょっと難しいですね」", req: { task: "decode_phrase" as const, phrase: "ちょっと難しいですね", speaker: "landlord" as const } },
    { name: "What am I missing for a bank account?", req: { task: "gap_advice" as const, template_id: "bank_account", missing: ["Registered Japanese address", "My Number registered"] } },
  ];
  const results = [];
  for (const t of tests) results.push({ name: t.name, ...(await runCopilot(t.req)) });
  return NextResponse.json({ results });
}
