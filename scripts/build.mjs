// Assemble dist/: copy src/, then stamp one static share page per grade
// (/r/20-15/ etc.) whose Open Graph tags point at that grade's card. The
// page body is identical, so share links stay fully static on Cloudflare Pages.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { GRADES, slug } from "../src/grades.js";

const ORIGIN = "https://squint-exam.pages.dev";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

await rm("dist", { recursive: true, force: true });
await cp("src", "dist", { recursive: true });
const html = await readFile("src/index.html", "utf8");
const re = /<!--META-->[\s\S]*?<!--\/META-->/;
if (!re.test(html)) throw new Error("META markers missing in src/index.html");

for (const g of GRADES) {
  const s = slug(g);
  const url = `${ORIGIN}/r/${s}/`;
  const title = `Design acuity 20/${g.d}: ${g.title} · SQUINT`;
  const desc = `Someone's design eyesight measured 20/${g.d}. ${g.blurb} Can you see what they saw? Two-minute exam, no sign-up.`;
  const img = `${ORIGIN}/og/${s}.png`;
  const alt = `A SQUINT eye-exam slip reading 20/${g.d}, ${g.title}.`;
  const meta = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SQUINT">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(alt)}">`;
  await mkdir(`dist/r/${s}`, { recursive: true });
  await writeFile(`dist/r/${s}/index.html`, html.replace(re, meta));
}
console.log(`dist ready: ${GRADES.length} share pages`);
