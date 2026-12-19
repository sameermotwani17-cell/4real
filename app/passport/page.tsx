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
          <div className="eyebrow">Digital passport · Demo</div><h1 style={{marginBlock:14}}>{PERSONA.displayName}</h1>
          <p className="muted" style={{ margin: 0 }}>Review your signed records and see what the bank still needs.</p>
        </div>
        <label className="row switch"><input type="checkbox" checked={registered} onChange={(e) => setRegistered(e.target.checked)} /> Simulate city hall registration</label>
      </div>
      <div className="grid2">
        <div className="panel stack"><h2>Signed credentials</h2><PassportView wallet={wallet} phone={PERSONA.phoneJapan} /></div>
        <div className="panel stack"><h2>Bank readiness</h2><Checklist template={getTemplate("bank_account")} wallet={wallet} self={{ phone: PERSONA.phoneJapan }} /></div>
      </div>
    </main>
  );
}
