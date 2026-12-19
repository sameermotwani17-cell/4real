// What each institution asks for. Each requirement can be met in more than one way (anyOf).
export type RequirementOption =
  | { kind: "field"; credType: string; keys: string[]; mustBeTrue?: string; label: string }
  | { kind: "katakana"; credType: string; label: string }
  | { kind: "era-date"; credType: string; key: string; label: string }
  | { kind: "self"; key: string; label: string };

export interface Requirement {
  id: string;
  label: string;
  label_ja: string;
  options: RequirementOption[];
  hintRuleIds?: string[];
}

export interface Template {
  id: string;
  name: string;
  verifier_name: string;
  verifier_did: string;
  description: string;
  requirements: Requirement[];
}

const nameLatin: Requirement = {
  id: "name_latin", label: "Name (Latin, as on residence card)", label_ja: "氏名（英字）",
  options: [
    { kind: "field", credType: "ResidenceCard", keys: ["name_latin"], label: "Residence card" },
    { kind: "field", credType: "Passport", keys: ["surname_latin", "given_latin"], label: "Passport" },
  ],
};
const nameKana: Requirement = {
  id: "name_kana", label: "Name in katakana (furigana)", label_ja: "フリガナ",
  options: [
    { kind: "katakana", credType: "NationalID", label: "From your Arabic name (AI, you confirm)" },
    { kind: "katakana", credType: "Passport", label: "From your passport name (AI, you confirm)" },
  ],
  hintRuleIds: ["bank-katakana"],
};
const dob: Requirement = {
  id: "dob", label: "Date of birth (Japanese era)", label_ja: "生年月日",
  options: [
    { kind: "era-date", credType: "NationalID", key: "dob_hijri", label: "National ID (Hijri date)" },
    { kind: "era-date", credType: "Passport", key: "dob_gregorian", label: "Passport" },
  ],
};
const nationality: Requirement = {
  id: "nationality", label: "Nationality", label_ja: "国籍",
  options: [
    { kind: "field", credType: "ResidenceCard", keys: ["nationality"], label: "Residence card" },
    { kind: "field", credType: "Passport", keys: ["nationality"], label: "Passport" },
  ],
};
const status: Requirement = {
  id: "status", label: "Valid status of residence", label_ja: "在留資格・在留期限",
  options: [{ kind: "field", credType: "ResidenceCard", keys: ["status_of_residence", "stay_expires"], label: "Residence card" }],
};
const address: Requirement = {
  id: "address", label: "Registered Japanese address", label_ja: "住所",
  options: [{ kind: "field", credType: "ResidentRegistration", keys: ["address_jp", "postal_code"], label: "City hall registration" }],
  hintRuleIds: ["city-hall-moving-in", "first-steps-order"],
};
const myNumber: Requirement = {
  id: "my_number", label: "My Number registered (number not shared)", label_ja: "マイナンバー",
  options: [{ kind: "field", credType: "ResidentRegistration", keys: ["my_number_registered"], mustBeTrue: "my_number_registered", label: "City hall registration" }],
  hintRuleIds: ["city-hall-moving-in"],
};
const phone: Requirement = {
  id: "phone", label: "Japanese phone number", label_ja: "電話番号",
  options: [{ kind: "self", key: "phone", label: "Typed by you (self-declared)" }],
};
const funds: Requirement = {
  id: "funds", label: "Funds ≥ ¥500,000 (amount not shared)", label_ja: "資金確認",
  options: [{ kind: "field", credType: "FundsProof", keys: ["funds_at_least_jpy_500000", "as_of"], mustBeTrue: "funds_at_least_jpy_500000", label: "Home bank" }],
};
const rent: Requirement = {
  id: "rent", label: "On-time rent history", label_ja: "家賃支払い実績",
  options: [{ kind: "field", credType: "RentHistory", keys: ["rent_on_time", "lease_period"], label: "Past landlord" }],
  hintRuleIds: ["guarantor"],
};

export const TEMPLATES: Template[] = [
  {
    id: "bank_account",
    name: "Bank account opening (foreign resident)",
    verifier_name: "Kitahama Bank, Beppu branch (demo)",
    verifier_did: "did:4real:verifier:kitahama-bank",
    description: "What a Japanese bank asks a newcomer for. The funds check is this demo bank's own policy.",
    requirements: [nameLatin, nameKana, dob, nationality, status, address, myNumber, phone, funds],
  },
  {
    id: "rental",
    name: "Rental application",
    verifier_name: "Beppu Sakura Realty (demo)",
    verifier_did: "did:4real:verifier:sakura-realty",
    description: "Replaces the local guarantor question with verified rent history and funds.",
    requirements: [nameLatin, nameKana, status, rent, funds],
  },
  {
    id: "city_hall",
    name: "City hall moving-in notice",
    verifier_name: "Beppu City Hall (demo)",
    verifier_did: "did:4real:verifier:beppu-city",
    description: "Prefills the moving-in notice (転入届) from the residence card.",
    requirements: [nameLatin, nameKana, dob, nationality, status],
  },
];

export function getTemplate(id: string): Template {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error("Unknown template: " + id);
  return t;
}
