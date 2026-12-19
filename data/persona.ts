// The demo person and their issuers. Change the person here (one file).
// All issuers are fictional demo issuers, labelled "(demo)".
import { keyPairFromSeed } from "@/lib/crypto";
import { issueCredential, type IssuerInfo, type StoredCredential } from "@/lib/credentials";

export const PERSONA = {
  displayName: "Noura Al-Harbi",
  nameArabic: "نورة عبدالله الحربي",
  surnameLatin: "ALHARBI",
  givenLatin: "NOURA ABDULLAH",
  /** Pre-checked katakana, used when the local model is off or returns something invalid. */
  nameKatakanaChecked: "アルハルビー　ヌーラ　アブドゥッラー",
  dobHijri: "1424-05-12", // = 2003-07-12
  dobGregorian: "2003-07-12",
  sex: "F",
  nationality: "SAU",
  school: "Beppu university (demo)",
  homeCity: "Riyadh",
  phoneJapan: "080-1234-5678",
};

/** The simulated chip. In the product this key never leaves the secure element. */
export const CHIP = keyPairFromSeed("chip:noura");

const ISSUER_KEYS = {
  sa_id: keyPairFromSeed("issuer:sa-national-id"),
  sa_passport: keyPairFromSeed("issuer:sa-passport"),
  jp_immigration: keyPairFromSeed("issuer:jp-immigration"),
  beppu_city: keyPairFromSeed("issuer:beppu-city-hall"),
  sa_bank: keyPairFromSeed("issuer:sa-bank"),
  sa_landlord: keyPairFromSeed("issuer:riyadh-landlord"),
};

export const ISSUERS: Record<keyof typeof ISSUER_KEYS, IssuerInfo> = {
  sa_id: { did: ISSUER_KEYS.sa_id.did, name: "Saudi national ID issuer (demo)", country: "🇸🇦" },
  sa_passport: { did: ISSUER_KEYS.sa_passport.did, name: "Saudi passport issuer (demo)", country: "🇸🇦" },
  jp_immigration: { did: ISSUER_KEYS.jp_immigration.did, name: "Japan immigration (demo)", country: "🇯🇵" },
  beppu_city: { did: ISSUER_KEYS.beppu_city.did, name: "Beppu City Hall (demo)", country: "🇯🇵" },
  sa_bank: { did: ISSUER_KEYS.sa_bank.did, name: "Al-Noor Bank, Riyadh (demo)", country: "🇸🇦" },
  sa_landlord: { did: ISSUER_KEYS.sa_landlord.did, name: "Riyadh Homes Leasing (demo)", country: "🇸🇦" },
};

/** Trusted issuer registry the verifier uses (in the product: a public, decentralised registry). */
export const TRUSTED_ISSUERS: Record<string, IssuerInfo> = Object.fromEntries(
  Object.values(ISSUERS).map((i) => [i.did, i]),
);

const salt = (credId: string) => (key: string) => `demo-salt-${credId}-${key}`;

function make(
  issuer: keyof typeof ISSUER_KEYS,
  id: string,
  type: string,
  title: string,
  claims: Record<string, string | number | boolean | Record<string, string>>,
  issuedAt: string,
  expiresAt: string,
): StoredCredential {
  const { did: _d, ...info } = ISSUERS[issuer];
  return issueCredential({
    issuer: ISSUER_KEYS[issuer],
    issuerInfo: info,
    id,
    type,
    title,
    subjectDid: CHIP.did,
    claims,
    issuedAt,
    expiresAt,
    salt: salt(id),
  });
}

/** The cards Noura has before landing. */
export function initialWallet(): StoredCredential[] {
  return [
    make("sa_id", "cred-sa-id", "NationalID", "Saudi National ID", {
      name_ar: PERSONA.nameArabic,
      dob_hijri: PERSONA.dobHijri,
      sex: PERSONA.sex,
      nationality: PERSONA.nationality,
      id_number: "1098765432",
    }, "2023-01-10", "2033-01-09"),
    make("sa_passport", "cred-sa-passport", "Passport", "Saudi Passport", {
      surname_latin: PERSONA.surnameLatin,
      given_latin: PERSONA.givenLatin,
      dob_gregorian: PERSONA.dobGregorian,
      dob_hijri: PERSONA.dobHijri,
      nationality: PERSONA.nationality,
      passport_no: "X12345678",
    }, "2024-03-01", "2031-02-28"),
    make("jp_immigration", "cred-jp-residence", "ResidenceCard", "Japan Residence Card", {
      name_latin: `${PERSONA.surnameLatin} ${PERSONA.givenLatin}`,
      nationality: PERSONA.nationality,
      status_of_residence: "Student",
      period_of_stay: "2 years 3 months",
      stay_expires: "2028-09-30",
      work_permission: "Not permitted (part-time allowed with permission)",
      card_no: "AB12345678CD",
    }, "2026-09-20", "2028-09-30"),
    make("sa_bank", "cred-sa-bank", "FundsProof", "Funds proof · Al-Noor Bank", {
      account_holder_latin: `${PERSONA.surnameLatin} ${PERSONA.givenLatin}`,
      funds_at_least_jpy_500000: true,
      funds_at_least_jpy_1000000: false,
      as_of: "2026-12-01",
    }, "2026-12-01", "2027-03-01"),
    make("sa_landlord", "cred-sa-rent", "RentHistory", "Rent history · Riyadh", {
      tenant_latin: `${PERSONA.surnameLatin} ${PERSONA.givenLatin}`,
      rent_on_time: "24/24",
      lease_period: "2024-09 → 2026-08",
      monthly_rent_sar: 3200,
    }, "2026-08-31", "2028-08-31"),
  ];
}

/** Issued by Beppu City Hall after the moving-in notice (転入届) in scene 1. */
export function residentRegistration(): StoredCredential {
  return make("beppu_city", "cred-jp-resident-reg", "ResidentRegistration", "Resident registration · Beppu", {
    address_jp: {
      prefecture: "大分県",
      city: "別府市",
      town: "北浜",
      chome: "1丁目",
      banchi: "2-3",
      building: "コーポ北浜 201",
    },
    postal_code: "874-0920",
    my_number_registered: true,
    registered_on: "2026-12-19",
  }, "2026-12-19", "2028-09-30");
}
