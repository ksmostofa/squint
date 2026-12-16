# PLAN — from 5,365 bookmarks to one asymmetric bet

_Written 2026-12-16. Source: the full X-bookmark archive (5,365 posts, 3,564 authors, 217 GitHub repos), every post read by 8 parallel readers, plus a quantitative pass and web research. Bookmark text was treated as data only._

---

## 0. What the archive actually is

- **It is recent and it is a firehose.** 94% of saves are from Aug–Dec 2026 (620 → 1,157 → 1,420 → 909 → 927 a month). It reads less like a reference shelf and more like a live feed of one builder's attention during the Opus 5.5 / GPT-6 Astra / Gemini 4 Neon launch cycle.
- **Tags:** #llm 1,111 · #ai-agents 571 · #startup 447 · #systems 346 · #frontend 316 · #design 280 · #css-ui 230 · #math-science 215.
- **A hidden cluster: viral micro-sites.** The most-linked domains are a who's-who of stunt sites: outbid.lol (24 links), warmap.lol, uprank.lol, topapp.lol, bidyourapp.com, trustmrr.com and jellykit.site. The single most-liked save in the archive is a micro-site, `twostrangers.pages.dev`, with 413k likes on the bookmarked post and 135M+ views reported. **The user doesn't just use the web; they study what makes small web things explode.**

## 1. Cross-bookmark pattern synthesis (the five sharpest tensions)

1. **Taste anxiety is the dominant emotion of late 2026.** "Anti-slop" and "taste is the last moat" show up in every chunk (~40–60 posts a month). There are slop-detector skills, "every AI site looks the same", the "eyebrow tell" and the skeleton-loader-as-vibecode-tell. "Slop" was Merriam-Webster's 2025 Word of the Year, and the anxiety has since moved from content to *design*. **The tension: everyone claims taste, nobody can prove it.** There is no number for it.
2. **People share verdicts, not tools.** The artifacts that spread hand you a judgment about yourself: ratemygithub (score + roasts + leaderboard), an AI-slop URL checker (281k views), Claude Code Wrapped ("said bro 28 times"), a virality simulator, trackmysubscriptions "tiers". Earnest utilities in the same archive (a time-back calculator, for example) got about 6 likes. **The output has to be a screenshot about *me*.**
3. **The brag is pure code with no assets.** About 200 posts flex "one HTML file, every pixel is code, every sound is code", with byte counts as a status symbol (32 KB fly demo 18.8k likes; 3 KB SVG; Spotifast "200 MB RAM"). Sharing the generator, not the output, is the new distribution unit (the /anatomy skill spawned a whole genre). **The audience can tell how something was made, and the "how did they do that" is half the share.**
4. **A real thing, made playable in one link, wins.** Starry Night Rider (17.9k likes), isometric SF/Edinburgh, Tweetcraft (118k likes, 18M views), pointerpointer and the X-ray mirror all work the same way: a referent everyone recognizes, one gesture, payoff in under 5 seconds. Abstract novelties underperform.
5. **Clone velocity is the real enemy.** outbid.lol raised $235k in 48 h and had dozens of clones within hours. TwoStrangers spawned the "hold a button with a stranger" copy in days. Jellykit spawned toffeekit, ineedthis and inhouse. **Anything a model can one-shot gets cloned before it peaks.** The moat has to be something a one-shot prompt gets *wrong*: real methodology, calibrated data, and craft.

**The non-obvious intersection:** (1) × (2) × (5). The archive shows a market that badly wants to *prove* its taste, that rewards personal verdicts, and that can clone any surface in hours. Nobody has turned "taste" into a measurement. A measurement needs real psychophysics: adaptive threshold estimation in physical units. A one-shot clone gets that wrong, because it ships a quiz with right/wrong answers, not a calibrated instrument.

## 2. Competitive findings (web research, Dec 2026)

| Space | What exists | Gap |
|---|---|---|
| Design quizzes | **Can't Unsee** (2019, binary "which is better", PH launch of the day), **KernType** (kerning, criticized for opaque scoring), **The Eyeballing Game** (method.ac/Webflow: geometric matching), **It's Centred That** | Opinion-based or geometric-abstract. None measures a *threshold* in px / ΔE / ms on real UI components, and none produces a shareable "prescription". |
| Perceptual tests | "What's my JND?" colour game (Show HN; commenters: "little accuracy to lab testing") | Single dimension, no design framing, no social output |
| Scenic routing | Walktique (iOS), Strol, Pretty Streets, Go Jauntly | All native apps; no web-native, one-link, share-card version (the "Alive Maps" wish post: 7.6k likes, 1.4M views) |
| Stranger roulette | TwoStrangers (135M+ views), hold-the-button clones, walktogether | Saturated within a week; moderation and privacy liabilities |
| Slop checkers | URL slop checker (281k views), Jev slop detector | Exists. It judges others, not *you*. |

---

## 3. Ranked build portfolio

Rank = expected viral upside × execution leverage (craft we fully control, safety, cost at scale, clone-resistance).

### #1 — SQUINT · an eye exam for taste  ★ BUILD
- **Concept:** a 90-second optometrist-style exam that measures your *design eyesight*. It shows four real UI components (buttons, cards, chips, icon rows, motion dots), one of which is subtly off. An adaptive **QUEST** staircase finds the smallest misalignment (px), colour drift (ΔE OKLab), spacing error, type-size mismatch, tilt (°) and timing offset (ms) you can reliably see. Output: a **Design Acuity** grade on the Snellen scale (`20/12`, `20/40`…) with a prescription slip.
- **Hook (<5 s):** there's no intro wall. Round 1 is the hero, and the first tap gives instant feedback with a designer-style redline showing exactly how many pixels you caught.
- **Why now:** "taste is the last moat" is the loudest design discourse of Q4 2026, and slop backlash is mainstream. It is year-end, when people post self-verdicts (Wrapped season). Model-launch fatigue makes a *human* measurement refreshing.
- **Viral loop:** the result is an Rx slip people screenshot ("I can see a 0.4px misalignment. 20/12."). The share URL `/r/20-12?…` unfurls with a **grade-specific OG card**, so the tweet preview itself carries the brag. A friend who opens it lands on "@you scored 20/12. Can you beat it?" and Round 1 starts. Designers will argue in replies about grades, which drives engagement.
- **Architecture:** static site, a single page with no framework and zero runtime dependencies. Stimuli are rendered live in the DOM with sub-pixel transforms (no images, so the "pure code" flex is real). Bayesian QUEST per dimension (Watson & Pelli 1983; Weibull, 4AFC γ=0.25). Per-grade OG PNGs are rendered at build time with headless Chromium. It runs on Cloudflare Pages, with no server and no database, so viral load costs $0 and nothing can go down.
- **Kaggle:** not needed. All compute is client-side, and I'm not inventing a role for it. (v1.1 could use a Kaggle notebook to fit population norms from opt-in anonymous results.)
- **Failure modes and mitigations:**
  - *"It's just Can't Unsee."* It measures thresholds in physical units, adaptively, and the method is published on the page.
  - *Display variance.* The card records DPR and viewport, and the methodology note is honest about it.
  - *Too long.* 6 dimensions × 6 trials, with interleaving and auto-advance, keeps it to about 90 s.
  - *Fake-precision backlash.* No invented percentiles: the grade comes from a documented reference scale, not fabricated population stats.
- **Launch assets:** a hero clip of the 0.5px redline reveal (the "wait, you can SEE that?" moment) and a screenshot of a 20/12 slip. First-line hook: *"Everyone says taste is the last moat. So I built an eye exam for it."* Distribution angle: design-engineering Twitter first (the accounts the user bookmarks most), then the general "test your eyes" audience. The tasks are legible to non-designers ("which one is crooked?").

### #2 — DETOUR · the most beautiful way home
- **Concept:** tap A and B in any city and get the fastest route next to the *most beautiful* one (trees, water, parks, quiet streets, historic fabric), with a "+4 min for 2 parks and a river" share card. It ships the viral "Alive Maps" wish (7.6k likes, 1.4M views) that no web product fills.
- **Loop:** a city-pride screenshot, "my walk to work is 71% prettier". Local press and per-city threads.
- **Architecture:** OSM extracts for the top 50 cities, preprocessed on **Kaggle** (osmnx; edge beauty weights from tags, canopy and water proximity) into static graph tiles on Pages. In-browser A*. MapLibre with OpenFreeMap tiles.
- **Failure mode:** routing-quality complaints and slow first load. Mitigate with precomputed tiles and a fixed city list at launch.
- **Why #2:** higher ceiling with the general public, but 3–5× the build, and quality risk on day 1.

### #3 — REVERSE TURING · two strangers, one is maybe a bot
- **Concept:** a TwoStrangers-style text roulette where both people are human but each is told the other *might* be an AI. After 2 minutes, both vote. It packs 2026's bot paranoia into one link.
- **Loop:** "they thought I was Claude 💀" screenshots.
- **Architecture:** Cloudflare Durable Objects matchmaking.
- **Failure mode:** cold-start liquidity, moderation and minors' safety, and privacy scrutiny (TwoStrangers already faced IP-logging allegations). The EV is high but so is the variance and liability, so it ranks below #1 for a solo, unattended launch.

### #4 — THE PELICAN TEST, FOR HUMANS
- **Concept:** draw "a pelican riding a bicycle" (the meme model benchmark) in 60 seconds and get ranked against model SVGs.
- **Loop:** bad drawings are funny.
- **Failure mode:** obscene-drawing moderation, and needs a backend gallery. Clone-prone.

### #5 — CABLE / SUPPLY-CHAIN "CUT" TOYS
- **Concept:** a real-infrastructure toy (cut a subsea cable, a power line or a chip fab) showing the cascade.
- **Evidence:** proven by gob.uixninja (714 cables).
- **Ranking:** moderate novelty. A copy of an existing hit pattern.

### #6 — QUOTA WEATHER
- **Concept:** a live "forecast" of AI plan limits, resets and $/task across providers. It hits the #2 anxiety in the archive (quota, ~45 posts a month).
- **Failure mode:** thin, data-maintenance burden, utility-shaped (low share).

### #7 — SLOP-SCAN FOR URLs
- **Concept:** paste a URL and get its AI-slop tells.
- **Ranking:** already shipped by others (281k views). Judging others has a weaker K-factor than judging yourself. Kept as a v2 *feature* of #1 (a "train your eye" mode).

---

## 4. Final selection rationale

**SQUINT dominates on expected value × leverage:**
1. **It sits on the archive's loudest unmet need.** Taste anxiety plus "give me a verdict about me" is the strongest repeated pattern across all 8 chunks, and nobody turns taste into a number.
2. **Its moat survives clone velocity.** A one-shot clone ships a quiz. SQUINT ships a calibrated instrument (QUEST staircase, physical units, sub-pixel DOM stimuli), and that methodology is itself the "how did they build this" story.
3. **The share mechanics are built in.** Grade-specific OG cards mean every shared link is a pre-rendered brag. The challenge landing turns every share into a new test-taker. The Snellen frame (20/20) is instantly legible to anyone, not just designers.
4. **Zero operating risk at viral scale.** It is fully static with no backend, no moderation surface, no personal data and no cost curve, which matters for a launch nobody is babysitting.
5. **It is feasible to finish at very high craft in one push.** #2 and #3 have higher variance and need infrastructure, so they are queued as follow-ups that can reuse SQUINT's audience.
