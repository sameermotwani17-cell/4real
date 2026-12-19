"use client";
import { useEffect, useState } from "react";
import { PassportView } from "@/components/PassportView";
import { Checklist } from "@/components/Checklist";
import { api } from "@/lib/client";
import { getTemplate } from "@/lib/templates";
import type { StoredCredential } from "@/lib/credentials";
import { PERSONA } from "@/data/persona";

export default function PassportPage() {
  const [registered, setRegistered] = useState(false);
  const [wallet, setWallet] = useState<StoredCredential[]>([]);
  useEffect(() => { api<StoredCredential[]>(`/api/demo/wallet${registered ? "?registered=1" : ""}`).then(setWallet); }, [registered]);
  return (
    <main className="page stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Digital passport · {PERSONA.displayName}</h1>
          <p className="muted" style={{ margin: 0 }}>Every card on the chip is signed by its issuer. Only yes/no answers and the fields a request needs ever leave it.</p>
        </div>
        <label className="row"><input type="checkbox" checked={registered} onChange={(e) => setRegistered(e.target.checked)} /> After city hall registration</label>
      </div>
      <div className="grid2">
        <div className="panel"><PassportView wallet={wallet} phone={PERSONA.phoneJapan} /></div>
        <div className="panel"><Checklist template={getTemplate("bank_account")} wallet={wallet} self={{ phone: PERSONA.phoneJapan }} /></div>
      </div>
    </main>
  );
}
