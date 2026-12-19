"use client";
import type { StoredCredential } from "@/lib/credentials";
import { claimsOf } from "@/lib/credentials";
import { Fragment } from "react";
import { hijriDisplayArabic } from "@/lib/translate/dates";
import { formatJapaneseAddress } from "@/lib/translate/address";
import { statusToJapanese } from "@/lib/translate/status";
import { Icon, StatusTag } from "./ui";

const FLAG: Record<string, string> = { "🇸🇦": "SA", "🇯🇵": "JP" };

const mask = (s: unknown) => "•••• " + String(s).slice(-3);

function Fields({ sc }: { sc: StoredCredential }) {
  const c = claimsOf(sc);
  const t = sc.credential.type;
  const rows: [string, React.ReactNode][] = [];
  if (t === "NationalID") {
    rows.push(["Name", <span key="n" className="rtl big" lang="ar">{String(c.name_ar)}</span>]);
    rows.push(["Born", <span key="d"><span className="rtl" lang="ar">{hijriDisplayArabic(String(c.dob_hijri))}</span> · {String(c.dob_hijri)} AH</span>]);
    rows.push(["Nationality", String(c.nationality)], ["ID no.", mask(c.id_number) + " (never shared)"]);
  } else if (t === "Passport") {
    rows.push(["Surname", String(c.surname_latin)], ["Given names", String(c.given_latin)]);
    rows.push(["Born", `${c.dob_gregorian} · ${c.dob_hijri} AH`], ["Passport no.", mask(c.passport_no) + " (never shared)"]);
  } else if (t === "ResidenceCard") {
    rows.push(["Name", String(c.name_latin)], ["Status", `${statusToJapanese(String(c.status_of_residence))} (${c.status_of_residence})`]);
    rows.push(["Period of stay", `${c.period_of_stay}, until ${c.stay_expires}`], ["Work", String(c.work_permission)], ["Card no.", mask(c.card_no) + " (never shared)"]);
  } else if (t === "ResidentRegistration") {
    rows.push(["Address", `〒${c.postal_code} ${formatJapaneseAddress(c.address_jp as Record<string, string>)}`]);
    rows.push(["My Number", c.my_number_registered ? "Registered (number hidden)" : "Not registered"], ["Registered", String(c.registered_on)]);
  } else if (t === "FundsProof") {
    rows.push(["Funds", c.funds_at_least_jpy_500000 ? "≥ ¥500,000 equivalent" : "below ¥500,000"], ["As of", String(c.as_of)], ["Amount", "Not on the chip, only the yes/no"]);
  } else if (t === "RentHistory") {
    rows.push(["Rent paid on time", String(c.rent_on_time)], ["Lease", String(c.lease_period)], ["Monthly rent", "Hidden unless asked"]);
  }
  return <dl>{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>;
}

export function CredentialCard({ sc, isNew }: { sc: StoredCredential; isNew?: boolean }) {
  const c = sc.credential;
  return (
    <div className={"cred" + (isNew ? " new" : "")}>
      <div className="top">
        <div>
          <div className="title"><span className="flag">{FLAG[c.issuer.country] ?? c.issuer.country}</span>{c.title}</div>
          <div className="issuer">{c.issuer.name}</div>
        </div>
        <span className="sig"><Icon name="check" size={12} />Signed</span>
      </div>
      <Fields sc={sc} />
    </div>
  );
}

const GROUPS: [string, string[]][] = [
  ["Home country", ["NationalID", "Passport"]],
  ["Japan", ["ResidenceCard", "ResidentRegistration"]],
  ["Money & housing", ["FundsProof", "RentHistory"]],
];

export function PassportView({ wallet, newId, phone }: { wallet: StoredCredential[]; newId?: string; phone?: string }) {
  return (
    <div className="stack">
      {GROUPS.map(([g, types]) => {
        const cards = wallet.filter((w) => types.includes(w.credential.type));
        if (!cards.length) return null;
        return (
          <section key={g} className="stack" style={{ gap: 8 }}>
            <h3 className="group-title">{g}</h3>
            {cards.map((sc) => <CredentialCard key={sc.credential.id} sc={sc} isNew={sc.credential.id === newId} />)}
          </section>
        );
      })}
      {phone && <div className="self"><span className="row"><Icon name="phone" /><span><b>Japanese phone</b> {phone}</span></span><StatusTag s="self-declared" text="Self-declared, not signed" /></div>}
    </div>
  );
}
