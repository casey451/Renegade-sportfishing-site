# Model assignments for Claude Code

**This is a showcase site** (Casey, Dec 14): it should show the best these models can do. Use the right model for each task, but never undersell the result. **Wherever Fable can make the layout, UI, motion or visual experience better than another model, Fable does that work itself**, not just the review. Quality wins over saving tokens on anything a visitor sees; save tokens on work nobody sees. The **whole site is interactive as you scroll**, every page and section (08 §3b); Fable designs and builds that experience. Performance and accessibility budgets (04 §2, §7) still hold.

Rule: use the **lowest model that gets the best result** for that part. For visitor-facing work, if there's any doubt whether a lower model would match Fable, use Fable. Fable designs and builds the hero/scene system, scroll motion, page composition and polish, and runs both review gates; Opus builds the interaction-heavy and technical parts; Sonnet does routine components; Haiku does mechanical jobs.

**Fable has the final say on layout and the overall UI experience** (Casey, Dec 14). It runs two gates: **Gate A** (task 2b) locks the layout before any page is built, and **Gate B** (task 19) must sign off before launch. Where Fable's decisions in `DESIGN-DECISIONS.md` differ from 01, 02 or 08, Fable wins. Fable also reviews the video keyframes and the finished clips (10-video-plan Steps 1 and 5).

How to switch in Claude Code: `/model` (or start a subagent with the model named). One task at a time, in the order below.

| # | Part | Model | Why this level |
|---|---|---|---|
| 1 | Repo scaffold: Astro 7 static, Workers static assets config, folders per 04 §11, Lighthouse CI + axe in GitHub Actions | Sonnet | Standard setup from clear instructions |
| 2 | Design tokens, base CSS, font setup (Instrument Serif + Archivo subsets, metrics overrides), word-budget CI check | Sonnet | Mechanical translation of 02-design-system |
| 2b | **Fable gate A: layout and UI lock.** Review the mockups, 01, 02 and 08 against research.md §1; write `DESIGN-DECISIONS.md` with the final layout per page and breakpoint, spacing rhythm and motion feel, and anything it overrides | **Fable** | Casey gave Fable the final say on layout and UI |
| 3 | **Hero + scene system design**: still/video layering, load sequence, scene selection, theme cross-fade, hero scroll pull-back, seagull overlay, reduced-motion/Low Power paths; writes `hero.ts`, `scene.ts`, `Hero.astro` | **Fable** | The signature piece; hardest to get right; most visible |
| 4 | Header (always visible, Book in it) and full-screen phone menu per 08 §1: `aria-expanded`, `inert`, Escape, focus return, scroll lock, active page | Opus | Interaction + accessibility details |
| 4b | **Scroll-motion system** per 08 §2–§6: `motion.css` (scroll-driven animations, view transitions, reduced-motion and `@supports` fallbacks) and `motion.ts` (≤ 4 KB: reveals, count-up, Trips toggle); per-section feel from hero to footer, on every page (§3b) | **Fable** | The "feels alive but never lags" part; needs taste and restraint |
| 5 | Booking facade (`booking.ts`): Level 1 links, Level 2 Lightframe on intent, CSP check | Opus | Third-party script timing |
| 6 | Worker `/api/conditions.json` (NWS, NDBC, cache, timeouts) | Opus | Small but must fail safely |
| 7 | Trip cards, stats, info rows, footer, 404, privacy page | Sonnet | Straight components from wireframes |
| 8 | The Renegade gallery with swipe + accessible `<dialog>` lightbox | Opus | Touch + keyboard + focus trap |
| 9 | **Page composition** (home, trips, renegade, info, accessibility) from `DESIGN-DECISIONS.md`, wireframes and copy: section rhythm, image crops, type scale in use, how each page flows | **Fable** | What visitors judge the site on; showcase standard |
| 10 | JSON-LD, meta tags, OG images list, sitemap, robots | Haiku | Templated |
| 11 | Image pipeline: convert photos and stills to AVIF/WebP sizes; ffmpeg encode script per video-spec §10 | Haiku | Mechanical commands |
| 12 | Copy check: grep for banned words and the 02 §9 "Avoid" terms, word counts per page | Haiku | Mechanical |
| 13 | **Motion and visual polish pass** across all pages (timings, easing, spacing rhythm, scene themes) | **Fable** | Taste-level work |
| 14 | Performance pass to hit 04 §2 budgets and the 08 §6 rules (real iPhone in Low Power Mode, mid-range Android, 4× CPU trace); fix regressions | Opus | Diagnosis + fixes |
| 15 | Accessibility audit and fixes (VoiceOver walk-through script, contrast over brightest frames) | Opus | Judgment on edge cases |
| 16 | Level 3 trips feed (`/api/trips.json`, dated list) **only if FareHarbor grants API access** | Opus | External API, fallbacks |
| 17 | Owner guide PDF from 03 Part B + screenshots | Haiku | Formatting |
| 18 | `MAINTENANCE.md`, README for the repo | Haiku | Writing from facts |
| 19 | **Fable gate B: launch review** against `DESIGN-DECISIONS.md`, the award rules in research.md §1 and the mockup, on real phones; list fixes for Opus/Sonnet, re-review until signed off. **No launch without sign-off** | **Fable** | Final say on layout and UI |

If a Sonnet or Haiku task fails review twice, step up one level for that task only. If Fable's review finds that a visitor-facing part built by Opus or Sonnet falls short of the showcase standard, Fable rebuilds that part rather than sending notes back down.

Expected Fable share: 6 of 21 tasks (2b, 3, 4b, 9, 13, 19), plus the two video reviews and any rebuilds Gate B calls for. Order of work and phases: `../BUILD-PLAN.md`.
