// Status of residence (在留資格) labels.
const STATUS_JA: Record<string, string> = {
  Student: "留学",
  "Engineer/Specialist in Humanities/International Services": "技術・人文知識・国際業務",
  Engineer: "技術・人文知識・国際業務",
  Dependent: "家族滞在",
  "Permanent Resident": "永住者",
  "Highly Skilled Professional": "高度専門職",
};

export function statusToJapanese(status: string): string {
  return STATUS_JA[status] ?? status;
}

export function nationalityToJapanese(code: string): string {
  return ({ SAU: "サウジアラビア", JPN: "日本", SGP: "シンガポール" } as Record<string, string>)[code] ?? code;
}
