// The six things a designer's eye is supposed to catch. Each dimension renders
// four tiles of real UI; exactly one is off by `level` physical units.
//
// `ref` is the SQUINT reference standard: the threshold that maps to 20/20.
// It is a documented convention (see the Method section), not a population norm.

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

export function fmt(v) {
  if (v < 1) return v.toFixed(2).replace(/0$/, "");
  if (v < 10) return v.toFixed(1);
  return String(Math.round(v));
}

// ── colour: OKLab → sRGB ────────────────────────────────────────────────
function oklabToSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  });
}
const inGamut = (L, a, b) => {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const e = 1e-4;
  return r >= -e && r <= 1 + e && g >= -e && g <= 1 + e && bb >= -e && bb <= 1 + e;
};
const rgb = (c) => `rgb(${c[0]} ${c[1]} ${c[2]})`;

const LABELS = ["Continue", "Publish", "Upgrade", "Send invite", "Save draft", "Get started", "Deploy", "Check out"];
const WORDS = ["Settings", "Billing", "Overview", "Projects", "Members", "Analytics", "Archive", "Library"];
const ICON_TONES = [
  ["#E4572E", "#F3A712", "#29335C"],
  ["#2B59C3", "#253C78", "#D36582"],
  ["#1B998B", "#2D3047", "#FFFD82"],
  ["#FF9B71", "#1B998B", "#2E294E"],
  ["#5B8E7D", "#BC4B51", "#F4E285"],
];

export const DIMS = [
  {
    key: "align",
    code: "a",
    label: "Alignment",
    unit: "px",
    ref: 1.0,
    min: 0.2,
    max: 14,
    prompt: "Which label is off-center?",
    tag: (v) => `${fmt(v)} px off-center`,
    ctx: () => ({ text: pick(LABELS), axis: Math.random() < 0.72 ? "x" : "y", dir: sign() }),
    render(el, c, v) {
      const b = document.createElement("span");
      b.className = "s-btn";
      const t = document.createElement("span");
      t.className = "s-btn-label";
      t.textContent = c.text;
      if (v) t.style.transform = c.axis === "x" ? `translateX(${c.dir * v}px)` : `translateY(${c.dir * v}px)`;
      b.append(t);
      el.append(b);
    },
  },
  {
    key: "space",
    code: "s",
    label: "Spacing",
    unit: "px",
    ref: 1.5,
    min: 0.25,
    max: 14,
    prompt: "Which row has uneven gaps?",
    tag: (v) => `${fmt(v)} px uneven`,
    ctx: () => ({ gap: rand(10, 18), which: Math.random() < 0.5 ? 0 : 1, tones: pick(ICON_TONES), dir: sign() }),
    render(el, c, v) {
      const row = document.createElement("span");
      row.className = "s-row";
      // Gaps are laid out on whole pixels; the odd gap is opened or closed with
      // a transform so sub-pixel differences are actually drawn (anti-aliased)
      // instead of being snapped away. The row is re-centred by half the delta.
      const dv = v ? (c.dir < 0 && v < c.gap - 2 ? -v : v) : 0;
      const gap = Math.round(c.gap);
      for (let i = 0; i < 3; i++) {
        const ic = document.createElement("span");
        ic.className = "s-ico";
        ic.style.background = c.tones[i];
        if (i > 0) ic.style.marginLeft = `${gap}px`;
        if (dv) ic.style.transform = `translateX(${(i > c.which ? dv : 0) - dv / 2}px)`;
        row.append(ic);
      }
      el.append(row);
    },
  },
  {
    key: "color",
    code: "c",
    label: "Color",
    unit: "ΔE",
    ref: 2.0,
    min: 0.25,
    max: 24,
    prompt: "Which swatch is a different color?",
    tag: (v) => `ΔE ${fmt(v)} off`,
    ctx: () => {
      // Pick a base well inside the sRGB gamut, then a random direction in OKLab.
      // The odd swatch must be reachable at the largest delta without gamut
      // clipping, so the label always matches what is drawn.
      const D = 0.24;
      for (let k = 0; k < 400; k++) {
        const L = rand(0.5, 0.78), C = rand(0.03, 0.13), h = rand(0, Math.PI * 2);
        const a = C * Math.cos(h), b = C * Math.sin(h);
        if (!inGamut(L, a, b)) continue;
        const th = rand(0, Math.PI * 2), ph = rand(-0.9, 0.9);
        const dir = [Math.sin(ph), Math.cos(ph) * Math.cos(th), Math.cos(ph) * Math.sin(th)];
        if (inGamut(L + dir[0] * D, a + dir[1] * D, b + dir[2] * D)) return { L, a, b, dir };
      }
      return { L: 0.6, a: 0.0, b: 0.0, dir: [1, 0, 0] };
    },
    render(el, c, v) {
      const d = v / 100; // ΔE in OKLab×100 units
      let L = c.L, a = c.a, b = c.b;
      if (v) { L += c.dir[0] * d; a += c.dir[1] * d; b += c.dir[2] * d; }
      const s = document.createElement("span");
      s.className = "s-chip";
      s.style.background = rgb(oklabToSrgb(L, a, b));
      el.append(s);
    },
  },
  {
    key: "size",
    code: "z",
    label: "Type size",
    unit: "px",
    ref: 0.5,
    min: 0.04,
    max: 7,
    prompt: "Which word is a different size?",
    tag: (v) => `${fmt(v)} px bigger`,
    ctx: () => ({ text: pick(WORDS), base: rand(16, 19) }),
    render(el, c, v) {
      const t = document.createElement("span");
      t.className = "s-type";
      t.textContent = c.text;
      t.style.fontSize = `${c.base + (v || 0)}px`;
      el.append(t);
    },
  },
  {
    key: "tilt",
    code: "r",
    label: "Rotation",
    unit: "°",
    ref: 0.75,
    min: 0.05,
    max: 10,
    prompt: "Which card is crooked?",
    tag: (v) => `${fmt(v)}° tilted`,
    ctx: () => ({ dir: sign(), w: [rand(55, 80), rand(35, 60)] }),
    render(el, c, v) {
      const card = document.createElement("span");
      card.className = "s-card";
      card.innerHTML = `<i style="width:${c.w[0]}%"></i><i style="width:${c.w[1]}%"></i><i class="s-card-btn"></i>`;
      if (v) card.style.transform = `rotate(${c.dir * v}deg)`;
      el.append(card);
    },
  },
  {
    key: "time",
    code: "m",
    label: "Timing",
    unit: "ms",
    ref: 25,
    min: 2,
    max: 320,
    prompt: "Which dot is out of sync?",
    tag: (v) => `${fmt(v)} ms late`,
    ctx: () => ({}),
    render(el, c, v) {
      const tr = document.createElement("span");
      tr.className = "s-track";
      const dot = document.createElement("span");
      dot.className = "s-dot";
      dot.dataset.lag = String(v || 0);
      tr.append(dot);
      el.append(tr);
    },
  },
];

export const DIM_BY_CODE = Object.fromEntries(DIMS.map((d) => [d.code, d]));

// Shared clock for the timing test: every dot follows the same cosine ease,
// the odd one is phase-shifted by `lag` milliseconds.
const PERIOD = 1500;
let raf = 0;
export function startMotion(root) {
  cancelAnimationFrame(raf);
  const dots = [...root.querySelectorAll(".s-dot")];
  if (!dots.length) return;
  const t0 = performance.now();
  const frame = (now) => {
    const widths = dots.map((d) => d.parentElement.clientWidth - d.offsetWidth);
    for (let i = 0; i < dots.length; i++) {
      const t = now - t0 - Number(dots[i].dataset.lag);
      const p = (1 - Math.cos((2 * Math.PI * t) / PERIOD)) / 2;
      dots[i].style.transform = `translateX(${(p * widths[i]).toFixed(2)}px)`;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}
export function stopMotion() {
  cancelAnimationFrame(raf);
}
