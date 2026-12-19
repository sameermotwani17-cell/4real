import { NextResponse } from "next/server";
import { residentRegistration } from "@/data/persona";

export const dynamic = "force-dynamic";

/** Demo only: Beppu City Hall issues the resident registration card after the moving-in notice. */
export async function POST() {
  return NextResponse.json(residentRegistration());
}
