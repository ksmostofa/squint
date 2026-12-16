# TASKS — Bookmark audit → viral build → ship

_Session started 2026-12-16. Living tracker: discoveries, decisions, milestones, QA._

## Phase 0 — Environment & connectors
- [x] MCP servers enumerated: `x-bookmarks` (search/get/stats/repos), `t3-code`, `browse`, Claude Docs. Gmail/Calendar/Drive need auth (not needed).
- [x] Bookmarks retrieved in full: 5,365 posts / 3,564 authors / 217 GitHub repos. MCP search caps at 30 hits, so full corpus read from the same read-only source the MCP serves (`x-bookmarks-kb/site/data.json`).
- [x] `gh` authed as `ksmostofa` (repo, workflow scopes)
- [x] `kaggle` CLI 2.2.5 authed as `ksmostofa`
- [x] `wrangler` (via `pnpm dlx wrangler`) OAuth-logged-in to Cloudflare
- [x] Disk: 5.7 GB free (95% used) → keep build lean, no heavy local deps
- [x] TASKS.md created

## Phase 1 — Synthesis & research
- [ ] Quantitative corpus pass (tags over time, domains, authors, engagement, repos)
- [ ] Full qualitative read of every bookmark (parallel chunk readers)
- [ ] Cross-bookmark pattern synthesis (3–5 themes)
- [ ] Competitive / saturation web research on candidate concepts
- [ ] PLAN.md written (synthesis, ranked 5–7 portfolio, selection rationale)

## Phase 2 — Build & ship
- [ ] Repo scaffolded, GitHub repo created & pushed
- [ ] Core build of #1 pick
- [ ] OG image + Twitter card metadata
- [ ] Cloudflare Pages project created & deployed
- [ ] Independent QA pass (live URL, console/network, mobile/desktop, edge inputs, OG)
- [ ] All QA defects fixed & redeployed
- [ ] README with reproducible build steps
- [ ] Final debrief + launch hooks

## Decisions log
- 

## QA log
- 
