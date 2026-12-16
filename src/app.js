import { Quest } from "./quest.js";
import { DIMS, DIM_BY_CODE, fmt, startMotion, stopMotion } from "./dims.js";
import { GRADES, gradeFor, gradeBySlug, slug } from "./grades.js";

const ORIGIN = "https://squint-exam.pages.dev";
const PER_DIM = 6;
const TOTAL = PER_DIM * DIMS.length;
const CHART = ["E", "FP", "TOZ", "LPED", "PECFD", "EDFCZP"];
const CHART_SIZES = [64, 50, 40, 31, 24, 19];
const RX = {
  align: "Turn on a layout grid. ‘Looks centered’ is not a measurement.",
  space: "Use a 4px spacing scale. Your eyes will not save you here.",
  color: "Pick colors from tokens, never by eye.",
  size: "Stick to a type scale. Your eyes round everything to ‘fine’.",
  tilt: "Review rotations at 400% zoom before shipping.",
  time: "Slow every animation down 10× before you sign it off.",
};

const $ = (s) => document.querySelector(s);
const els = {
  exam: $("#exam"), result: $("#result"), grid: $("#grid"), prompt: $("#prompt"), count: $("#count"),
  ticks: $("#ticks"), chart: $("#chart"), live: $("#live"), challenge: $("#challenge"),
  grade: $("#grade"), gradeTitle: $("#grade-title"), gradeBlurb: $("#grade-blurb"), rows: $("#rows"),
  rx: $("#rx"), patient: $("#patient"), dpr: $("#slip-dpr"), date: $("#slip-date"), versus: $("#versus"),
  shareX: $("#share-x"), shareCopy: $("#share-copy"), shareImg: $("#share-img"), retake: $("#retake"),
  refRows: $("#ref-rows"),
};
const tiles = [...els.grid.querySelectorAll(".tile")];

let st = null; // exam state
let result = null; // finished result
const rival = readRival();

// ── helpers ───────────────────────────────────────────────────────────
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sig = (v) => Number(v.toPrecision(3));
function safeStore(fn) {
  try { return fn(); } catch { return null; }
}
function toast(msg) {
  let t = $(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove("show"), 2200);
}
// Names travel in links, so treat them as hostile: strip control, bidi and
// zero-width characters, cut by code point (never split an emoji), and fall
// back to nothing if only invisible characters were left.
export function cleanName(raw) {
  const s = String(raw || "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(s).slice(0, 24).join("").trim();
}
function ratioOf(thresholds) {
  const logs = DIMS.map((d) => Math.log(thresholds[d.key] / d.ref));
  return Math.exp(logs.reduce((a, b) => a + b, 0) / logs.length);
}

// ── rival (challenge link) ────────────────────────────────────────────
function readRival() {
  const m = location.pathname.match(/^\/r\/(20-\d{2,3})\/?$/);
  if (!m) return null;
  const g = gradeBySlug(m[1]);
  if (!g) return null;
  const q = new URLSearchParams(location.search);
  const th = {};
  let n = 0;
  for (const d of DIMS) {
    const v = Number.parseFloat(q.get(d.code) ?? "");
    if (Number.isFinite(v) && v >= d.min / 2 && v <= d.max * 2) { th[d.key] = v; n++; }
  }
  const name = cleanName(q.get("n"));
  return { grade: g, thresholds: n === DIMS.length ? th : null, name };
}

function showRivalBanner() {
  if (!rival) return;
  const who = rival.name || "A friend";
  els.challenge.replaceChildren();
  const s = document.createElement("strong");
  s.textContent = `${who} scored ${gradeText(rival.grade)}`;
  els.challenge.append(s, document.createTextNode(` (${rival.grade.title}). Your exam starts right here. Beat it.`));
  els.challenge.hidden = false;
  document.body.classList.add("has-rival");
  // Short landscape screens: the banner moves under the headline so the
  // tiles keep the full height of the right-hand column.
  const mq = matchMedia("(max-height: 520px) and (min-width: 600px)");
  const place = () => (mq.matches ? document.querySelector(".intro").append(els.challenge) : document.querySelector(".stage").prepend(els.challenge));
  place();
  mq.addEventListener?.("change", place);
}

// ── exam ──────────────────────────────────────────────────────────────
function buildSchedule() {
  const keys = DIMS.map((d) => d.key);
  const out = [];
  for (let c = 0; c < PER_DIM; c++) {
    let cyc;
    do {
      cyc = shuffle(keys.slice());
      if (c === 0) cyc = ["align", ...cyc.filter((k) => k !== "align")];
    } while (out.length && cyc[0] === out[out.length - 1]);
    out.push(...cyc);
  }
  return out;
}

function newExam() {
  st = {
    i: 0,
    schedule: buildSchedule(),
    quests: Object.fromEntries(DIMS.map((d) => [d.key, new Quest({ min: d.min, max: d.max, guess: d.ref * 2.2 })])),
    seen: Object.fromEntries(DIMS.map((d) => [d.key, 0])),
    marks: [],
    locked: false,
  };
  els.ticks.replaceChildren(...Array.from({ length: TOTAL }, () => document.createElement("i")));
  drawChart();
  showTrial();
}

function showTrial() {
  const key = st.schedule[st.i];
  const d = DIMS.find((x) => x.key === key);
  const q = st.quests[key];
  const ease = st.seen[key] === 0 ? 3 : 1;
  const level = q.next(ease);
  const odd = Math.floor(Math.random() * 4);
  const ctx = d.ctx();
  st.cur = { d, level, odd };
  stopMotion();
  tiles.forEach((t, i) => {
    t.className = "tile";
    t.querySelector(".tile-tag").textContent = "";
    const stim = t.querySelector(".stim");
    stim.replaceChildren();
    d.render(stim, ctx, i === odd ? level : 0);
  });
  if (d.key === "time") startMotion(els.grid);
  els.prompt.textContent = d.prompt;
  els.count.textContent = `${st.i + 1}/${TOTAL}`;
  els.grid.classList.remove("is-locked");
  st.locked = false;
}

function choose(i) {
  if (!st || st.locked || els.exam.hidden) return;
  st.locked = true;
  els.grid.classList.add("is-locked");
  const { d, level, odd } = st.cur;
  const ok = i === odd;
  st.quests[d.key].update(level, ok);
  st.seen[d.key]++;
  st.marks.push(ok);
  const tag = d.tag(level);
  const oddTile = tiles[odd];
  oddTile.classList.add(ok ? "is-hit" : "is-odd");
  oddTile.querySelector(".tile-tag").textContent = ok ? `✓ ${tag}` : `← ${tag}`;
  if (!ok) tiles[i].classList.add("is-miss");
  els.ticks.children[st.i].classList.add(ok ? "hit" : "miss");
  els.live.textContent = ok ? `Correct. ${tag}.` : `Missed. Tile ${odd + 1} was ${tag}.`;
  st.i++;
  drawChart();
  setTimeout(() => (st.i >= TOTAL ? finish() : showTrial()), ok ? 560 : 1000);
}

function drawChart() {
  const done = st ? st.i : 0;
  const lines = CHART.map((letters, li) => {
    const start = li * DIMS.length;
    const prog = Math.max(0, Math.min(1, (done - start) / DIMS.length));
    const lit = Math.round(prog * letters.length);
    const line = document.createElement("div");
    line.className = "chart-line" + (prog >= 1 ? " is-done" : done >= start ? " is-now" : "");
    line.style.fontSize = `${CHART_SIZES[li]}px`;
    [...letters].forEach((ch, k) => {
      const s = document.createElement("span");
      s.className = "ch" + (k < lit ? " on" : "");
      s.textContent = ch;
      line.append(s);
    });
    const n = document.createElement("span");
    n.className = "n";
    n.textContent = `line ${li + 1}`;
    line.append(n);
    return line;
  });
  els.chart.replaceChildren(...lines);
}

// ── result ────────────────────────────────────────────────────────────
function finish() {
  stopMotion();
  // Report within the range actually tested; the posterior can drift past it.
  const thresholds = Object.fromEntries(DIMS.map((d) => [d.key, sig(Math.min(d.max, Math.max(d.min, st.quests[d.key].threshold())))]));
  const ratio = ratioOf(thresholds);
  const grade = gradeFor(ratio);
  const hits = st.marks.filter(Boolean).length;
  result = { thresholds, ratio, grade, hits, date: new Date() };
  const prev = safeStore(() => JSON.parse(localStorage.getItem("squint:last") || "null"));
  safeStore(() => localStorage.setItem("squint:last", JSON.stringify({ d: grade.d, t: Date.now() })));
  renderResult(prev);
  els.exam.hidden = true;
  els.result.hidden = false;
  document.body.classList.add("has-result");
  // Back from the result returns to a fresh exam instead of leaving the site.
  safeStore(() => history.pushState({ squint: "result" }, ""));
  window.scrollTo({ top: 0 });
  els.grade.focus({ preventScroll: true });
}

function gradeText(g) {
  return `20/${g.d}`;
}
function val(d, v) {
  return d.unit === "ΔE" ? `ΔE ${fmt(v)}` : d.unit === "°" ? `${fmt(v)}°` : `${fmt(v)} ${d.unit}`;
}

function renderResult(prev) {
  const { thresholds, grade } = result;
  els.grade.textContent = gradeText(grade);
  els.gradeTitle.textContent = grade.title;
  els.gradeBlurb.textContent = grade.blurb;
  els.dpr.textContent = `${Math.round((window.devicePixelRatio || 1) * 100) / 100}× display`;
  els.date.textContent = result.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  const rel = DIMS.map((d) => ({ d, v: thresholds[d.key], r: thresholds[d.key] / d.ref }));
  const weakest = rel.reduce((a, b) => (b.r > a.r ? b : a));
  const sharpest = rel.reduce((a, b) => (b.r < a.r ? b : a));
  els.rows.replaceChildren(
    ...rel.map(({ d, v, r }) => {
      const tr = document.createElement("tr");
      const a = document.createElement("td");
      a.textContent = d.label;
      const b = document.createElement("td");
      b.textContent = val(d, v);
      const c = document.createElement("td");
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.title = `${fmt(1 / r)}× the reference (${fmt(d.ref)} ${d.unit})`;
      const fill = document.createElement("b");
      fill.style.width = `${(barFrac(r) * 100).toFixed(1)}%`;
      if (d === weakest.d && weakest.r > 1) fill.className = "weak";
      bar.append(fill);
      c.append(bar);
      tr.append(a, b, c);
      return tr;
    }),
  );
  els.rx.replaceChildren();
  const line = (label, text) => {
    const b = document.createElement("b");
    b.textContent = label;
    els.rx.append(b, document.createTextNode(text), document.createElement("br"));
  };
  const atLimit = rel.every(({ d, v }) => v >= d.max * 0.999);
  if (atLimit) {
    line("Rx: ", "Every test reached the exam's largest difference. Try again closer to the screen, in better light.");
  } else {
    line("Sharpest: ", `${sharpest.d.label.toLowerCase()}, ${val(sharpest.d, sharpest.v)} (20/20 sees ${val(sharpest.d, sharpest.d.ref)}).`);
    if (weakest.r > 1) {
      line("Weakest: ", `${weakest.d.label.toLowerCase()}, ${val(weakest.d, weakest.v)} (20/20 sees ${val(weakest.d, weakest.d.ref)}).`);
      line("Rx: ", RX[weakest.d.key]);
    } else {
      line("Rx: ", "None. Every test beat the 20/20 reference.");
    }
  }

  renderVersus(prev);
  updateShare();
}

// bar: centre line = the 20/20 reference. Longer = sharper. Log scale, ¼× … 4×.
function barFrac(r) {
  return Math.min(1, Math.max(0.03, 0.5 - Math.log2(r) / 4));
}

function renderVersus(prev) {
  els.versus.replaceChildren();
  els.versus.hidden = true;
  const h = document.createElement("h3");
  const p = document.createElement("p");
  if (rival) {
    const who = rival.name || "Your friend";
    const mine = result.grade.d, theirs = rival.grade.d;
    h.textContent = mine < theirs ? `You out-squinted ${who}.` : mine > theirs ? `${who} still has sharper eyes.` : `Dead heat with ${who}.`;
    let txt = `You: ${gradeText(result.grade)}. ${who}: ${gradeText(rival.grade)}.`;
    if (rival.thresholds) {
      const wins = DIMS.filter((d) => result.thresholds[d.key] < rival.thresholds[d.key]).length;
      const ties = DIMS.filter((d) => result.thresholds[d.key] === rival.thresholds[d.key]).length;
      txt += ` You saw finer detail on ${wins} of ${DIMS.length} tests${ties ? ` (${ties} tied)` : ""}.`;
    }
    p.textContent = txt;
  } else if (prev && GRADES.some((g) => g.d === prev.d)) {
    h.textContent = prev.d === result.grade.d ? "Same line as last time." : prev.d > result.grade.d ? "Sharper than last time." : "Blurrier than last time.";
    p.textContent = `Last exam: 20/${prev.d}. This one: ${gradeText(result.grade)}.`;
  } else return;
  els.versus.append(h, p);
  els.versus.hidden = false;
}

function shareUrl() {
  const q = new URLSearchParams();
  for (const d of DIMS) q.set(d.code, String(result.thresholds[d.key]));
  const name = cleanName(els.patient.value);
  if (name) q.set("n", name);
  return `${ORIGIN}/r/${slug(result.grade)}/?${q}`;
}

function shareText() {
  const sharp = DIMS.map((d) => ({ d, r: result.thresholds[d.key] / d.ref, v: result.thresholds[d.key] })).reduce((a, b) => (b.r < a.r ? b : a));
  const fact = sharp.d.key === "color" ? `I can spot a color shift of ΔE ${fmt(sharp.v)}`
    : sharp.d.key === "time" ? `I can see an animation ${fmt(sharp.v)} ms out of sync`
    : sharp.d.key === "tilt" ? `I can see a ${fmt(sharp.v)}° tilt`
    : sharp.d.key === "size" ? `I can see a ${fmt(sharp.v)}px font-size difference`
    : sharp.d.key === "space" ? `I can see a ${fmt(sharp.v)}px spacing error`
    : `I can see a ${fmt(sharp.v)}px misalignment`;
  return `My design eyesight is ${gradeText(result.grade)} (${result.grade.title}). ${fact}.\n\nTaste is the last moat. Get your eyes checked:`;
}

function updateShare() {
  if (!result) return;
  const u = shareUrl();
  els.shareX.href = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText())}&url=${encodeURIComponent(u)}`;
}

async function copyLink() {
  const u = shareUrl();
  try {
    await navigator.clipboard.writeText(u);
    toast("Challenge link copied");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = u;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    toast(ok ? "Challenge link copied" : "Couldn't copy. Long-press the X button instead.");
  }
}

// ── image export (canvas) ─────────────────────────────────────────────
async function drawCard() {
  await Promise.all([
    document.fonts.load('850 100px "Archivo"'),
    document.fonts.load('500 20px "Plex Mono"'),
    document.fonts.load('600 20px "Plex Mono"'),
  ]).catch(() => {});
  const W = 1200, H = 630, S = 2;
  const cv = document.createElement("canvas");
  cv.width = W * S;
  cv.height = H * S;
  const c = cv.getContext("2d");
  c.scale(S, S);
  const P = { paper: "#f3f0e8", tile: "#fbfaf6", ink: "#161513", ink2: "#3a3833", muted: "#6e6a60", rule: "#d6d0c2", red: "#c8321b", track: "#e3ded1" };
  c.fillStyle = P.paper;
  c.fillRect(0, 0, W, H);
  // slip
  c.fillStyle = P.tile;
  c.fillRect(48, 48, W - 96, H - 96);
  c.strokeStyle = P.rule;
  c.lineWidth = 1;
  c.strokeRect(48.5, 48.5, W - 97, H - 97);
  const stretch = (v) => { if ("fontStretch" in c) c.fontStretch = v; };
  c.textBaseline = "alphabetic";
  c.fillStyle = P.muted;
  c.font = '500 15px "Plex Mono", monospace';
  stretch("normal");
  c.fillText("SQUINT OPTICAL · DESIGN ACUITY Rx", 84, 96);
  const name = cleanName(els.patient.value) || "Anonymous";
  c.fillText(`PATIENT  ${name.toUpperCase()}`, 84, 122);
  c.textAlign = "right";
  c.fillText(els.date.textContent, W - 84, 96);
  c.textAlign = "left";
  dashed(c, 84, 142, W - 84, P.rule);
  // grade
  c.fillStyle = P.ink;
  stretch("expanded");
  c.font = `850 ${result.grade.d >= 100 ? 140 : 168}px "Archivo", sans-serif`;
  c.fillText(gradeText(result.grade), 76, 318);
  stretch("normal");
  c.fillStyle = P.red;
  c.font = '750 38px "Archivo", sans-serif';
  c.fillText(result.grade.title, 84, 376);
  c.fillStyle = P.ink2;
  c.font = '400 22px "Archivo", sans-serif';
  wrap(c, result.grade.blurb, 84, 414, 520, 30);
  // rows
  const x0 = 680, x1 = W - 84;
  let y = 200;
  c.font = '500 13px "Plex Mono", monospace';
  c.fillStyle = P.muted;
  c.fillText("TEST", x0, y - 30);
  c.fillText("YOU SEE", x0 + 170, y - 30);
  for (const d of DIMS) {
    const v = result.thresholds[d.key];
    c.fillStyle = P.ink;
    c.font = '650 19px "Archivo", sans-serif';
    c.fillText(d.label, x0, y);
    c.font = '600 18px "Plex Mono", monospace';
    c.fillText(val(d, v), x0 + 170, y);
    const bx = x0 + 300, bw = x1 - bx;
    c.fillStyle = P.track;
    c.fillRect(bx, y - 13, bw, 12);
    c.fillStyle = P.ink;
    c.fillRect(bx, y - 13, bw * barFrac(v / d.ref), 12);
    c.fillStyle = P.muted;
    c.fillRect(bx + bw / 2 - 0.75, y - 17, 1.5, 20);
    y += 46;
  }
  dashed(c, 84, H - 112, W - 84, P.rule);
  c.font = '500 15px "Plex Mono", monospace';
  c.fillStyle = P.ink;
  c.fillText("Get your eyes checked → squint-exam.pages.dev", 84, H - 78);
  c.fillStyle = P.muted;
  c.textAlign = "right";
  c.fillText(`QUEST · ${TOTAL} TRIALS · ${els.dpr.textContent.toUpperCase()}`, W - 84, H - 78);
  c.textAlign = "left";
  return cv;
}
function dashed(c, x0, y, x1, color) {
  c.save();
  c.strokeStyle = color;
  c.setLineDash([5, 5]);
  c.beginPath();
  c.moveTo(x0, y + 0.5);
  c.lineTo(x1, y + 0.5);
  c.stroke();
  c.restore();
}
function wrap(c, text, x, y, max, lh) {
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? line + " " + w : w;
    if (c.measureText(t).width > max && line) {
      c.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = t;
  }
  if (line) c.fillText(line, x, y);
}

async function saveImage() {
  els.shareImg.disabled = true;
  try {
    const cv = await drawCard();
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    if (!blob) throw new Error("no blob");
    const file = new File([blob], `squint-${slug(result.grade)}.png`, { type: "image/png" });
    const coarse = matchMedia("(pointer: coarse)").matches;
    if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: shareText() + " " + shareUrl() });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Slip saved");
  } catch {
    toast("Couldn't render the image on this browser");
  } finally {
    els.shareImg.disabled = false;
  }
}

// ── wiring ────────────────────────────────────────────────────────────
tiles.forEach((t, i) => t.addEventListener("click", () => choose(i)));
document.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 4) { e.preventDefault(); choose(n - 1); }
});
els.patient.addEventListener("input", updateShare);
els.shareCopy.addEventListener("click", copyLink);
els.shareImg.addEventListener("click", saveImage);
els.shareX.addEventListener("click", updateShare);
function retake() {
  document.body.classList.remove("has-result");
  els.result.hidden = true;
  els.exam.hidden = false;
  result = null;
  newExam();
  window.scrollTo({ top: 0 });
  els.grid.focus({ preventScroll: true });
}
els.retake.addEventListener("click", () => {
  if (history.state && history.state.squint === "result") history.back();
  else retake();
});
addEventListener("popstate", () => {
  if (!els.result.hidden) retake();
});
// On phones the share buttons sit below the slip; a dock keeps them in reach
// until the real buttons scroll into view.
const dock = document.getElementById("dock");
if (dock && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => dock.classList.toggle("is-away", e.isIntersecting)).observe(document.querySelector(".actions"));
  document.getElementById("dock-x").addEventListener("click", () => { updateShare(); els.shareX.click(); });
  document.getElementById("dock-copy").addEventListener("click", copyLink);
}

els.refRows.replaceChildren(
  ...DIMS.map((d) => {
    const tr = document.createElement("tr");
    const a = document.createElement("td");
    a.textContent = d.label;
    const b = document.createElement("td");
    b.textContent = d.unit === "ΔE" ? `ΔE ${fmt(d.ref)} (OKLab ×100)` : val(d, d.ref);
    tr.append(a, b);
    return tr;
  }),
);

showRivalBanner();
newExam();
