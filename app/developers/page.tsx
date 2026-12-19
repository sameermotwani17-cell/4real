const req = `curl -X POST http://localhost:3000/api/v1/verifications/request \\
  -H "content-type: application/json" \\
  -d '{"template_id": "bank_account"}'`;

const reqOut = `{
  "request_id": "req_jp_bk_982341",
  "template_id": "bank_account",
  "verifier_did": "did:4real:verifier:kitahama-bank",
  "required_claims": [
    { "id": "name_kana", "label_ja": "フリガナ" },
    { "id": "status",    "label_ja": "在留資格・在留期限" },
    { "id": "funds",     "label_ja": "資金確認" }
  ],
  "nonce": "c98f02ba45e12f00"
}`;

const verify = `// The customer's phone answers the request after their tap.
// You forward that answer to /verify:
const res = await fetch("/api/v1/verifications/verify", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ presentation, request }), // send back the signed request
});
const result = await res.json();
if (result.verification_status === "SUCCESS") openAccount(result.form);`;

const verifyOut = `{
  "protocol": "4REAL-SD-v1",
  "verification_status": "SUCCESS",
  "cloud_bytes_uploaded": 0,
  "raw_documents_exposed": false,
  "disclosed_claims": {
    "applicant_full_kana": "アルハルビー　ヌーラ　アブドゥッラー",
    "visa_valid": true,
    "residence_verified": true,
    "min_funds_met": true
  },
  "form": [
    { "label_ja": "生年月日", "value": "平成15年7月12日", "status": "verified" },
    { "label_ja": "電話番号", "value": "080-1234-5678", "status": "self-declared" }
  ]
}`;

import { Eyebrow, StatusTag } from "@/components/ui";

export default function Developers() {
  return (
    <main className="page narrow stack">
      <div className="pagehead">
        <Eyebrow>For developers</Eyebrow>
        <h1>Verify a foreign customer in 3 calls</h1>
        <p className="lede">You never touch passports or bank statements. You get signed yes/no answers, already in your Japanese format.</p>
      </div>

      <div className="panel stack">
        <h2>1 · Ask for what you need</h2>
        <p className="muted small" style={{ margin: 0 }}>Pick a template (<code>bank_account</code>, <code>rental</code>, <code>city_hall</code>). You get a request with a one-time nonce.</p>
        <pre>{req}</pre>
        <pre>{reqOut}</pre>
      </div>

      <div className="panel stack">
        <h2>2 · The customer taps their chip</h2>
        <p className="muted small" style={{ margin: 0 }}>Their phone shows exactly what you asked for, translates it on the device (katakana, Japanese era dates, address order) and signs the answer with the chip. Nothing goes to any cloud.</p>
      </div>

      <div className="panel stack">
        <h2>3 · Verify</h2>
        <p className="muted small" style={{ margin: 0 }}>We check every issuer signature, the chip signature, the nonce (no replays) and expiry. A changed field fails.</p>
        <pre>{verify}</pre>
        <pre>{verifyOut}</pre>
      </div>

      <div className="panel stack">
        <h2>Field statuses</h2>
        <table className="form"><tbody>
          <tr><th><StatusTag s="verified" text="verified" /></th><td>Signed by a trusted issuer and unchanged.</td></tr>
          <tr><th><StatusTag s="ai-confirmed" text="ai-confirmed" /></th><td>Made on the device from a signed field (e.g. katakana from the Arabic name) and confirmed by the customer. The signed original is included.</td></tr>
          <tr><th><StatusTag s="self-declared" text="self-declared" /></th><td>Typed by the customer, not verified.</td></tr>
          <tr><th><StatusTag s="failed" text="failed / missing" /></th><td>Signature broken, expired, revoked, or not provided.</td></tr>
        </tbody></table>
      </div>

      <div className="panel stack">
        <h2>Other endpoints</h2>
        <ul>
          <li><code>GET /api/v1/verifications</code>: your log (results only, no documents).</li>
          <li><code>POST /api/v1/copilot</code>: the on-device AI used by the 4real app.</li>
        </ul>
        <p className="small muted" style={{ margin: 0 }}>No IT team? Use the <a href="/portal">portal</a> instead: same API, no code.</p>
      </div>
    </main>
  );
}
