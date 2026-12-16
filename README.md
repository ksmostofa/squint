# SQUINT — an eye exam for taste

**Live:** https://squint-exam.pages.dev

Taste is the last moat. SQUINT measures it. It's a two-minute exam built like an optometrist's: each look shows four
real UI tiles, one of them off by a hair, and you pick the odd one. Six adaptive tests find the smallest
difference you can actually see:

| Test | Unit | 20/20 reference |
|---|---|---|
| Alignment (label off-center) | px | 1.0 |
| Spacing (uneven gaps) | px | 1.5 |
| Color (swatch drift) | ΔE, OKLab ×100 | 2.0 |
| Type size | px | 0.5 |
| Rotation | ° | 0.75 |
| Timing (out-of-sync motion) | ms | 25 |

You get a **Design Acuity** grade on the Snellen scale (20/10 … 20/200) and a prescription slip. You can post it,
save it as an image, or send it as a challenge link that unfurls with your grade.

## How it works

- **Stimuli are drawn live in the DOM** with sub-pixel transforms and OKLab color math. There are no images and no
  runtime dependencies: about 18 KB gzipped of first-party HTML, JS and CSS.
- **QUEST** (Watson & Pelli, 1983): a Bayesian adaptive staircase per test. It keeps a posterior over log-threshold,
  uses a Weibull psychometric function for 4-alternative forced choice (γ = 0.25, δ = 0.03, β = 3), and picks each
  next stimulus at about 80% expected accuracy. The reported threshold is the posterior mean, which is about 70.5% correct.
- **Grade:** 20 × the geometric mean of (your threshold ÷ reference) across the six tests, snapped to the
  nearest Snellen line. The references are SQUINT's own documented convention, not clinical or population norms.
- **Calibration check** (simulated observers, 2,000 exams each, 6 trials per test): a true 20/20 observer averages
  20/20.7, and 95% of runs land within one Snellen line. A random clicker lands at 20/200.
- **Share pages are static.** `/r/20-15/` and the other grade pages are pre-built copies of the app whose Open Graph
  tags point at a pre-rendered card for that grade. Per-test detail rides in the query string. Nothing is stored
  server-side, and there are no cookies or analytics.

## Develop

Needs Node 20+ and pnpm. Chromium is only needed for the OG renderer and the smoke test.

```bash
pnpm install          # dev-only: playwright-core (drives your system Chromium)
pnpm dev              # http://127.0.0.1:5173 (serves src/ directly, no build step)
pnpm build            # → dist/ (src + 11 per-grade share pages)
pnpm preview          # serve dist/ on :4173
pnpm og               # re-render src/og/*.png + apple-touch-icon (CHROME=/path/to/chrome to override)
pnpm smoke            # full end-to-end run on desktop, mobile and dark mobile; checks console, overflow, OG, edge inputs
node scripts/smoke.mjs https://squint-exam.pages.dev   # same checks against production
```

## Deploy (Cloudflare Pages, direct upload)

```bash
pnpm dlx wrangler@4 login                                   # once
pnpm dlx wrangler@4 pages project create squint-exam --production-branch main --force   # once; --force keeps it on classic Pages (pages.dev) instead of Wrangler's Workers migration
pnpm deploy                                                 # build + upload dist/ to production
pnpm build && pnpm dlx wrangler@4 pages deploy dist --project-name squint-exam --branch <feature>   # preview URL
```

Security headers and caching live in `src/_headers`.

## Repo layout

```
src/            the site (index.html, styles.css, app.js, quest.js, dims.js, grades.js, fonts/, og/)
scripts/        build.mjs · og.mjs + og.html · serve.mjs · smoke.mjs
PLAN.md         bookmark synthesis, competitive research, ranked build portfolio
TASKS.md        build log and QA checklist
```

MIT licensed. The fonts (Archivo, IBM Plex Mono) are under the SIL Open Font License.
