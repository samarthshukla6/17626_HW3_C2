// Supplementary evaluator probe for the AC-2 boundary items that the official
// browser-checks.mjs does not measure. Not a group check. The scenario setup,
// click() and setValue() are copied verbatim from browser-checks.mjs.
import puppeteer from "puppeteer";

const url = process.argv[2] ?? "http://localhost:4173";
const REASON = "Dispatch changed my route";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function click(page, name) {
  const ok = await page.evaluate((name) => {
    const b = [...document.querySelectorAll("button")].find(
      (x) => x.innerText.trim() === name || x.getAttribute("aria-label") === name,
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

const measure = (page) =>
  page.evaluate(() => {
    window.scrollTo(0, 0);
    const de = document.documentElement;
    const accepts = [...document.querySelectorAll("button")]
      .filter((b) => b.offsetParent !== null && /^accept\b/i.test(b.innerText.trim()))
      .map((b) => {
        const r = b.getBoundingClientRect();
        return { text: b.innerText.trim(), ariaLabel: b.getAttribute("aria-label"), top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY) };
      });
    return {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      scrollWidth: de.scrollWidth,
      scrollHeight: de.scrollHeight,
      horizontalScroll: de.scrollWidth > window.innerWidth,
      verticalPageScroll: de.scrollHeight > window.innerHeight,
      accepts,
    };
  });

const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.emulateTimezone("America/New_York");
const cdp = await page.createCDPSession();
const results = [];
for (const font of [16, 32]) {
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: font, fixed: font === 16 ? 13 : 26 } });
  for (const [w, h] of [[375, 812], [1440, 900], [1366, 768]]) {
    await page.setViewport({ width: w, height: h });
    await scenario(page);
    results.push({ font, ...(await measure(page)) });
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 1));
