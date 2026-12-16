// End-to-end smoke test: plays a full exam on desktop + mobile viewports,
// checks the result slip, share link, challenge landing and console errors.
// Usage: node scripts/smoke.mjs [baseUrl]   (defaults to a local dist/ server)
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const exe = process.env.CHROME || "/usr/bin/chromium";
const outDir = process.env.SHOTS || ".";
let server, base = process.argv[2];
if (!base) { server = await serve("dist", 0); base = `http://127.0.0.1:${server.address().port}`; }
const browser = await chromium.launch({ executablePath: exe });
let failures = 0;
const fail = (m) => { failures++; console.log("FAIL", m); };

async function run(name, ctxOpts, path = "/") {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => errors.push("requestfailed " + r.url()));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  const t0 = Date.now();
  await page.goto(base + path, { waitUntil: "load" });
  const loadMs = Date.now() - t0;
  await page.waitForSelector(".tile .stim > *");
  await page.screenshot({ path: `${outDir}/shot-${name}-start.png`, fullPage: false });
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (scrollW > 0) fail(`${name}: horizontal overflow ${scrollW}px`);
  // Play: pick the odd tile ~75% of the time by inspecting computed styles via a heuristic-free path:
  // we just click random tiles — the exam must survive any answer pattern.
  for (let i = 0; i < 36; i++) {
    await page.waitForSelector("#grid:not(.is-locked)", { timeout: 5000 });
    if (i === 3) await page.screenshot({ path: `${outDir}/shot-${name}-mid.png` });
    const k = Math.floor(Math.random() * 4);
    if (ctxOpts.hasTouch) await page.locator(".tile").nth(k).tap(); else await page.keyboard.press(String(k + 1));
    if (i === 0) await page.waitForTimeout(150), await page.screenshot({ path: `${outDir}/shot-${name}-feedback.png` });
  }
  await page.waitForSelector("#result:not([hidden])", { timeout: 5000 });
  await page.waitForTimeout(800);
  const ow = await page.evaluate(() => Math.max(...[...document.querySelectorAll("#result *")].map((e) => e.getBoundingClientRect().right)) - window.innerWidth);
  if (ow > 0.5) fail(`${name}: result overflows viewport by ${ow.toFixed(1)}px`);
  await page.fill("#patient", "Ada <b>&\"x");
  const grade = await page.textContent("#grade");
  const href = await page.getAttribute("#share-x", "href");
  await page.screenshot({ path: `${outDir}/shot-${name}-result.png`, fullPage: true });
  const u = new URL(href);
  const shared = new URL(u.searchParams.get("url"));
  console.log(name, { loadMs, grade, shared: shared.pathname + shared.search });
  if (!/^20\/\d+$/.test(grade)) fail(`${name}: bad grade ${grade}`);
  // challenge landing
  await page.goto(base + shared.pathname + shared.search);
  await page.waitForSelector("#challenge:not([hidden])");
  const banner = await page.textContent("#challenge");
  console.log(name, "banner:", banner);
  const og = await page.getAttribute('meta[property="og:image"]', "content");
  if (!og.endsWith(shared.pathname.split("/")[2] + ".png")) fail(`${name}: og mismatch ${og}`);
  await page.screenshot({ path: `${outDir}/shot-${name}-challenge.png` });
  if (errors.length) fail(`${name}: console/network errors:\n  ` + errors.join("\n  "));
  await ctx.close();
}

await run("desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await run("mobile", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await run("darkmobile", { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark" });
// edge-case inputs on the challenge route
const ctx = await browser.newContext();
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e)));
for (const q of ["/r/20-15/?a=NaN&s=-1&c=1e999&n=%3Cscript%3Ealert(1)%3C/script%3E", "/r/20-999/", "/r/20-20/?n=" + "x".repeat(500), "/nope"]) {
  const r = await p.goto(base + q);
  const hidden = await p.$eval("#challenge", (e) => e.hidden).catch(() => "n/a");
  const txt = await p.$eval("#challenge", (e) => e.textContent).catch(() => "");
  console.log("edge", q.slice(0, 40), r.status(), "bannerHidden:", hidden, txt.slice(0, 60));
  if (txt.includes("<script>") && (await p.$("#challenge script"))) fail("XSS in banner");
}
if (errs.length) fail("edge errors: " + errs.join("; "));
await browser.close();
server?.close();
console.log(failures ? `\n${failures} FAILURE(S)` : "\nALL SMOKE CHECKS PASSED");
process.exit(failures ? 1 : 0);
