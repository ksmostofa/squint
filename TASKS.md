# TASKS — Bookmark audit → viral build → ship

_Session: 2026-12-16. Living tracker: discoveries, decisions, milestones, QA._

## Phase 0 — Environment & connectors
- [x] MCP servers enumerated: `x-bookmarks` (search/get/stats/repos), `t3-code`, `browse`, Claude Docs. Gmail/Calendar/Drive need auth (not needed).
- [x] Bookmarks retrieved in full: 5,365 posts / 3,564 authors / 217 GitHub repos. MCP search caps at 30 hits, so the full corpus was read from the same read-only source the MCP serves (`x-bookmarks-kb/site/data.json`) and every post was read by 8 parallel reader agents.
- [x] `gh` authed as `ksmostofa` (repo, workflow scopes)
- [x] `kaggle` CLI 2.2.5 authed as `ksmostofa` (not needed for #1: all compute is client-side; see PLAN.md)
- [x] `wrangler` (via `pnpm dlx wrangler@4`) OAuth-logged-in to Cloudflare
- [x] Disk: 5.7 GB free → lean build (one 8 MB dev dependency, system Chromium)
- [x] TASKS.md created

## Phase 1 — Synthesis & research
- [x] Quantitative pass (months, tags, domains, authors, top-engagement saves)
- [x] Full qualitative read of every bookmark (8 chunk readers)
- [x] Cross-bookmark synthesis (5 tensions)
- [x] Competitive research (Can't Unsee, KernType, Eyeballing Game, JND colour game, scenic routers, TwoStrangers, slop checkers; "slop" = M-W 2025 WOTY)
- [x] PLAN.md written; #1 = SQUINT (design-acuity eye exam)

## Phase 2 — Build & ship
- [x] Core: QUEST engine, 6 DOM-rendered perceptual tests, Snellen grading, Rx slip, canvas export, challenge links
- [x] Calibration simulated: true 20/20 observer → mean 20/20.7, 95% within one line; random clicker → 20/200; ideal DOM bot → 20/10
- [x] 12 OG cards (default + 11 grades) + static per-grade share pages + Twitter card meta
- [x] GitHub repo pushed: https://github.com/ksmostofa/squint
- [x] Cloudflare Pages project `squint-exam` created & deployed: https://squint-exam.pages.dev
- [x] Independent adversarial QA (separate agent, live site)
- [x] QA defects fixed on branch `qa-fixes` → preview → PR → merge → production
- [x] README with reproducible build/deploy steps
- [x] Final debrief + launch hooks

## Decisions log
- Picked SQUINT over Detour/Reverse-Turing: highest EV × leverage, no backend, no moderation surface, $0 at viral scale, and its moat is methodology rather than surface.
- No invented percentiles: grade comes from a documented reference scale.
- Static per-grade share pages instead of dynamic OG rendering: zero runtime and nothing to break under load.
- Wrangler 4.173 now migrates Pages to Workers by default; used the classic Pages path (`--force` once at project creation) to honour the `pages.dev` requirement. Reverted the files Wrangler's failed auto-migration wrote into the repo (wrangler.jsonc, package.json scripts).
- Repo is public (needed for the "Source on GitHub" proof-of-work link); PLAN.md is therefore public too.

## QA log
- Self smoke (local + prod): 3 viewports + dark, full 36-trial runs, console/network clean, XSS inert, 404s correct.
- Fixed before the QA pass: `[hidden]` overridden by `display:grid` (exam stayed visible under the result); grade text overflowing at 360px.
- Independent QA: 0 P0, 6 P1, ~14 P2. All fixed:
  - P1 sub-pixel spacing gaps snapped to whole pixels (4–6/8 identical renders) → transforms; now 0/8 identical at 0.2–0.6px (spacing & alignment). Floors raised to renderable levels (align 0.2, spacing 0.25).
  - P1 tiles below the fold on landscape phones, tablet portrait, 320px challenge links → viewport-capped grid, landscape two-column layout, banner relocation; all 9 tested viewports fit.
  - P1 20/100 and 20/200 OG cards clipped → smaller grade text for 3-digit grades; regenerated.
  - P1 404 page had no CTA on phones → fixed.
  - P1 feedback tag overlapping crop marks at 320px → repositioned.
  - P2: colour delta now never gamut-clipped (label = drawn difference); name sanitising (bidi, zero-width, emoji-safe truncation); tie wording; miss-fade carry-over; mobile share dock; slip footer wrap; 3-digit canvas grade; removed invalid Permissions-Policy token; "90 seconds" → "2 minutes"; color spelling; "tell apart … apart" copy; privacy copy now mentions localStorage; Rx when every test beats the reference or hits the limit; tile-number contrast; tile accessible names; resize overshoot; Back from result → fresh exam.
- Post-fix production: smoke suite passes; Lighthouse mobile 100/100/100/100 (FCP 1.0 s, LCP 1.5 s, TBT 0 ms, CLS 0). QA pre-fix: first stimulus ≈0.58 s, 142 KB transferred, 0 long tasks.
