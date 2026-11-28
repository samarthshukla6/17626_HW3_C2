// A4-CR-4 browser checks: AC-2 (text follows the browser's text size),
// AC-5 (axe-core WCAG scan), and the AC-3 screenshots for the manual check.
//
// Prepared for the group before Step 4, not by either implementing agent, and
// kept in docs/a4/checks so neither mode branch sees it.
// Usage, from the frontend folder of the branch under test:
//   npm run build && npx vite preview --port 4173 --strictPort &
//   node <path to>/docs/a4/checks/browser-checks.mjs http://localhost:4173 <label>
// Screenshots go to docs/a4/checks/out-<label>/.
import puppeteer from "puppeteer";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const url = process.argv[2] ?? "http://localhost:4173";
const label = process.argv[3] ?? "run";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, `out-${label}`);
mkdirSync(out, { recursive: true });
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const REASON = "Dispatch changed my route";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function click(page, name) {
  const ok = await page.evaluate((name) => {
    // Match the visible text, the aria-label, or the first line of the button's text
    // (some branches put a visually hidden name before the visible date).
    const b = [...document.querySelectorAll("button")].find(
      (x) =>
        x.innerText.trim() === name ||
        x.getAttribute("aria-label") === name ||
        x.innerText.trim().split("\n")[0].trim() === name,
    );
    if (b) b.click();
    return Boolean(b);
  }, name);
  if (!ok) throw new Error(`No button named "${name}"`);
  await sleep(300);
}

async function setValue(page, selector, value) {
  await page.evaluate(
    (selector, value) => {
      const el = document.querySelector(selector);
      const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    },
    selector,
    value,
  );
  await sleep(150);
}

/** Fresh data, Jason sends one request for the next exchange, then Melissa views. */
async function scenario(page) {
  await page.goto(url, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });
  await click(page, "Jason");
  await click(page, "Request a change");
  await setValue(page, "form input[type=datetime-local]", "2026-11-27T18:00");
  await setValue(page, "form input:not([type])", REASON);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await sleep(400);
  await click(page, "Melissa");
}

async function submitRequest(page, when, reason) {
  await click(page, "Request a change");
  await setValue(page, "form input[type=datetime-local]", when);
  await setValue(page, "form input:not([type])", reason);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await sleep(400);
}

/** AC-3 data: Fri 20 Nov exchange moved to 17:00 and agreed; Sun 22 Nov change proposed
 *  for 19:00; Melissa has opened the details of Jason's pending request; seen as Jason. */
async function scenarioAc3(page) {
  await page.goto(url, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });
  await click(page, "Jason");
  await submitRequest(page, "2026-11-20T17:00", "Earlier finish");
  await click(page, "Melissa");
  await click(page, "Accept");
  await click(page, "Confirm");
  await click(page, "Jason");
  await click(page, "Open Sun 22 Nov");
  await submitRequest(page, "2026-11-22T19:00", "Traffic on the way back");
  await click(page, "Melissa");
  await click(page, "Open details");
  await click(page, "Jason");
}

/** Font size of the deepest visible element whose own text matches. */
function sizesOf(page) {
  return page.evaluate((REASON) => {
    const deepest = (test) => {
      const all = [...document.querySelectorAll("body *")].filter(
        (el) => el.offsetParent !== null && test(el.textContent.trim()),
      );
      const leaf = all.filter((el) => ![...el.children].some((c) => all.includes(c)));
      return leaf.at(0);
    };
    const size = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
    return {
      calendarDay: size(deepest((t) => t === "21")),
      requestCard: size(deepest((t) => t.includes(REASON))),
      history: size(deepest((t) => /^Request sent by/i.test(t))),
      nextExchange: size(deepest((t) => /^Next exchange:/i.test(t))),
    };
  }, REASON);
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.emulateTimezone("America/New_York");
const results = {};

// AC-2: browser default text size 16 px, then 32 px (Chrome's own setting, via DevTools Protocol).
await page.setViewport({ width: 375, height: 812 });
const cdp = await page.createCDPSession();
await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16, fixed: 13 } });
await scenario(page);
const at16 = await sizesOf(page);
await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
await scenario(page);
const at32 = await sizesOf(page);
const ratios = Object.fromEntries(
  Object.keys(at16).map((k) => [k, at16[k] && at32[k] ? Math.round((at32[k] / at16[k]) * 100) / 100 : null]),
);
const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
await page.screenshot({ path: join(out, "ac2-text-32px-375.png"), fullPage: true });
results.AC2 = { at16, at32, ratios, minRatio: Math.min(...Object.values(ratios).map((r) => r ?? 0)), horizontalScrollAt375: sideways };
await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16, fixed: 13 } });

// AC-5: axe-core, WCAG 2.0 and 2.1 A and AA rules, at two sizes.
results.AC5 = {};
for (const [w, h] of [[1440, 900], [375, 812]]) {
  await page.setViewport({ width: w, height: h });
  await scenario(page);
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
  });
  results.AC5[`${w}x${h}`] = {
    seriousOrCritical: violations.filter((v) => v.impact === "serious" || v.impact === "critical").reduce((n, v) => n + v.nodes, 0),
    violations,
  };
}

// AC-3: screenshots for the manual five-question check, in greyscale and deuteranopia,
// with the AC-3 data seen as Jason.
const DEUTERANOPIA = "0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0";
for (const [w, h] of [[1440, 900], [375, 812]]) {
  await page.setViewport({ width: w, height: h });
  await scenarioAc3(page);
  await page.evaluate(() => { document.documentElement.style.filter = "grayscale(1)"; });
  await page.screenshot({ path: join(out, `ac3-greyscale-${w}.png`), fullPage: w < 1024 });
  await page.evaluate((m) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("style", "position:absolute;width:0;height:0");
    svg.innerHTML = `<filter id="a4-deut"><feColorMatrix type="matrix" values="${m}"/></filter>`;
    document.body.appendChild(svg);
    document.documentElement.style.filter = "url(#a4-deut)";
  }, DEUTERANOPIA);
  await page.screenshot({ path: join(out, `ac3-deuteranopia-${w}.png`), fullPage: w < 1024 });
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
console.log(`AC-2 smallest ratio: ${results.AC2.minRatio} (target 2.0, minimum 1.75); horizontal scroll at 375 px: ${results.AC2.horizontalScrollAt375}`);
for (const [k, v] of Object.entries(results.AC5)) console.log(`AC-5 ${k}: ${v.seriousOrCritical} serious or critical (target 0)`);
console.log(`AC-3 screenshots: ${out}`);
