// Records the /demo walkthrough at 1920x1080 with the live local model, for the pitch video.
// Run it while `npm run dev` is running in another window:
//   npm install --no-save playwright-core
//   node scripts/record-demo.mjs
// It uses the installed Microsoft Edge (Windows) or Chrome, so no browser download is needed.
// Output: recordings/4real-demo-live.webm and recordings/marks.json (scene start and end times).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = path.resolve("recordings");
const CHANNEL = process.env.BROWSER_CHANNEL; // "msedge", "chrome", or unset to try both
const EXEC = process.env.BROWSER_PATH;
const ALLOW_SAVED = process.env.ALLOW_SAVED === "1"; // only for testing without Ollama

async function launch() {
  if (EXEC) return chromium.launch({ executablePath: EXEC });
  for (const channel of CHANNEL ? [CHANNEL] : ["msedge", "chrome"]) {
    try { return await chromium.launch({ channel }); } catch { /* try the next one */ }
  }
  throw new Error("Couldn't start Edge or Chrome. Install one, or set BROWSER_PATH to a browser .exe.");
}

async function warmUp() {
  process.stdout.write("Warming up the local model… ");
  const r = await fetch(BASE + "/api/v1/copilot", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ task: "decode_phrase", speaker: "landlord", phrase: "ちょっと難しいですね" }),
  }).then((r) => r.json()).catch(() => null);
  if (!r) throw new Error(`The app isn't answering at ${BASE}. Start it with: npm run dev`);
  console.log(r.source === "live-local-model" ? "live model ready." : "the app is using saved answers.");
  if (r.source !== "live-local-model" && !ALLOW_SAVED)
    throw new Error("The local model isn't connected. Open the Ollama app, check `ollama list` shows 4real-japan, then run this again.");
}

const browser = await launch();
await warmUp();

// Load the page once outside the recording, so dev mode has compiled it.
{ const ctx = await browser.newContext(); const p = await ctx.newPage(); await p.goto(BASE + "/demo"); await p.waitForTimeout(1500); await ctx.close(); }

fs.mkdirSync(OUT, { recursive: true });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: 1920, height: 1080 } } });
// A visible cursor and a red ring on each click, so viewers can follow along.
await ctx.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style");
    s.textContent = `.__r{position:fixed;z-index:99999;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#E8412C;opacity:.9;transition:transform .5s ease-out,opacity .5s ease-out}
    .__c{position:fixed;z-index:99998;pointer-events:none;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #14161F;background:#ffffffaa}`;
    document.head.appendChild(s);
    const c = document.createElement("div"); c.className = "__c"; c.style.left = "-50px"; document.body.appendChild(c);
    addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; });
    addEventListener("mousedown", (e) => {
      const r = document.createElement("div"); r.className = "__r"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; document.body.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = "scale(3.2)"; r.style.opacity = "0"; }); setTimeout(() => r.remove(), 600);
    });
  });
});

const p = await ctx.newPage();
const t0 = Date.now();
const marks = {};
const mark = (k) => { marks[k] = (Date.now() - t0) / 1000; };
const wait = (ms) => p.waitForTimeout(ms);
const button = (name) => p.getByRole("button", { name }).first();
let mx = 960, my = 540;
async function click(name, after = 1800) {
  const el = button(name);
  await el.waitFor({ state: "visible", timeout: 180_000 });
  await el.scrollIntoViewIfNeeded(); await wait(300);
  const bb = await el.boundingBox();
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await p.mouse.move(mx, my); await p.mouse.move(x, y, { steps: 22 }); mx = x; my = y; await wait(250);
  await p.mouse.down(); await p.mouse.up();
  console.log("  clicked:", String(name));
  await wait(after);
}
// Wait until the next button shows up (the AI has answered), then pause so the answer can be read.
async function until(name, pause = 1500) {
  console.log("  waiting for the AI…");
  const t = Date.now();
  await button(name).waitFor({ state: "visible", timeout: 180_000 });
  console.log(`  AI answered in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  await wait(pause);
}

console.log("Recording…");
await p.goto(BASE + "/demo"); await wait(1500);
const badge = await p.getByText(/Live local model|Saved answers/).first().textContent().catch(() => "");
console.log("AI badge:", badge?.trim());

let failed = null;
try {
mark("tap"); await wait(800);
await click("Snap chip", 1500);
await click(/Ask 4real/, 300); await until(/City Hall/, 2500);
await click(/City Hall/, 2200);
mark("tapEnd");
await click(/Next: open a bank/, 1200);
mark("tr");
await click(/Start check/, 1500);
await click("Review translation", 300); await until("Confirm and share", 1800);
await click("Confirm and share", 2800);
await p.mouse.wheel(0, 250); await wait(1000);
await click("Try a forged card", 900); await p.mouse.wheel(0, 380); await wait(2800);
mark("trEnd");
await click(/Next: find a home/, 1200);
mark("be");
await click("What does this mean?", 300); await until(/Share my rent/, 3000);
await click(/Share my rent/, 3000);
await p.mouse.wheel(0, 300); await wait(1500);
mark("beEnd");

} catch (e) {
  failed = e;
  console.log("\nStopped early: " + (e.message || e).split("\n")[0]);
  console.log("The video so far is still saved. Send me a screenshot of this message.");
}

const video = p.video();
await ctx.close();
// A new name each run, so an old file that is still open (Windows locks it) never blocks the save.
const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
const final = path.join(OUT, `4real-demo-live-${stamp}.webm`);
await video.saveAs(final); await video.delete().catch(() => {});
marks.badge = badge?.trim();
if (failed) marks.stoppedEarly = String(failed.message || failed).split("\n")[0];
fs.writeFileSync(path.join(OUT, `marks-${stamp}.json`), JSON.stringify(marks, null, 2));
await browser.close();
console.log("\nDone. Send these two files:\n  " + final + "\n  " + path.join(OUT, `marks-${stamp}.json`));
