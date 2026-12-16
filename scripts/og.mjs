// Render Open Graph cards (1200×630) + the apple-touch-icon with headless
// Chromium. Output is committed to src/og so deploys need no browser.
// Uses the system Chromium; override with CHROME=/path/to/chrome.
import { chromium } from "playwright-core";
import { GRADES, slug } from "../src/grades.js";
import { serve } from "./serve.mjs";

const exe = process.env.CHROME || "/usr/bin/chromium";
const server = await serve(".", 0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const key of ["default", ...GRADES.map(slug)]) {
  await page.goto(`${base}/scripts/og.html?k=${key}`);
  await page.waitForSelector("body[data-ready]");
  await page.waitForTimeout(150);
  await page.screenshot({ path: `src/og/${key}.png` });
  console.log("og", key);
}
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.setContent(`<style>html,body{margin:0;background:#161513}</style><img src="${base}/src/favicon.svg" width="180" height="180">`);
await icon.waitForFunction(() => document.images[0]?.complete);
await icon.screenshot({ path: "src/apple-touch-icon.png" });
await browser.close();
server.close();
