import { NextResponse } from "next/server";
import { initialWallet, residentRegistration } from "@/data/persona";

export const dynamic = "force-dynamic";

/** Demo only: the cards on the simulated chip. GET ?registered=1 adds the city hall card. */
export async function GET(req: Request) {
  const registered = new URL(req.url).searchParams.get("registered") === "1";
  return NextResponse.json(registered ? [...initialWallet(), residentRegistration()] : initialWallet());
}
