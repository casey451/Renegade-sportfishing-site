# CLAUDE.md

Read `BUILD-PLAN.md` before doing anything. It lists the phases in order, the model for each, and what "done" means. Detail is in `packet/` (start with `packet/README.md`).

## The standard
This is a **showcase site**: it should show the best these models can do. Use the right model for each task, but never undersell anything a visitor sees. Where Fable would make the layout, UI, motion or visuals better, Fable does the work. The whole site is interactive as you scroll, every page and section, designed by Fable (08 §3b) and smooth on phones. Quality beats token savings on visitor-facing work; budgets in `packet/04-technical-spec.md` §2 and §7 still hold.

## Rules
- **The plan is a guide, not a rulebook (Casey, Dec 14).** If Fable has a better idea than anything in BUILD-PLAN.md, the packet or the mockups, Fable goes with it and logs the change and the reason in `notes.md`. Only the safety limits (accounts, money, secrets, DNS), Casey's stated decisions in `notes.md`, and the performance and accessibility budgets stay fixed unless Casey changes them.
- **Fable has the final say on layout and UI.** Fable gates A and B in BUILD-PLAN are required. If a packet file and `DESIGN-DECISIONS.md` disagree, `DESIGN-DECISIONS.md` wins.
- Use the model the plan names for each task (`packet/05-model-assignments.md`). If Sonnet or Haiku fails review twice, step up one level for that task only.
- **Never** sign up, sign in, accept terms, buy, pay, start a paid video generation, or change DNS or account settings without Casey's yes in the chat for that exact step. A yes for one step is not a yes for the next.
- No secrets in the repo: API keys, tokens and passwords go in `.env` (ignored) or Cloudflare secrets. Check `git diff --cached` before every commit.
- Don't hard-code anything Jimmy changes in FareHarbor (dates, prices, seats). Any price shown must include mandatory fees (03).
- Copy comes from `packet/02-design-system.md` §7 and `packet/09-trip-info-copy.md`. Don't add words. Run the banned-word check (05 task 12) before each review.
- Motion follows `packet/08-interaction-and-navigation.md`; it wins over older files.
- Performance budgets in `packet/04-technical-spec.md` §2 are hard gates in CI.
- Log every decision that changes the packet at the bottom of `notes.md`, with the date.
- Keep `JIMMY-SETUP-GUIDE.md` current: when the build needs a new account or answer from Jimmy, add it in plain words (numbered steps, no jargon, invites instead of passwords) and re-export `for-jimmy/Jimmy-setup-guide.pdf` (`pandoc` to .docx, then LibreOffice to PDF). Tell Casey when a new version is ready to send.
- Don't edit files under `mockup/` or `source-images/`, or the renderings PDF; they are the approved reference.

## Commands
All run from `site/` (Astro 7.5.1, Node 22.23.4 or newer). Install once with `npm ci`.
- `npm run dev`: local dev server.
- `npm run build`: static build into `site/dist/`.
- `npm run preview`: serve the built site.
- `npm test`: scene maths, worker, word budget, copy check, then axe, the /book/ browser check, then Lighthouse CI against `dist/` (build first). Needs Chrome; set `CHROME_PATH` if it is not at the default location. Run singly with `npm run test:scene`, `npm run test:worker`, `npm run test:words`, `npm run test:copy`, `npm run test:axe`, `npm run test:book`, `npm run test:lhci`.
- `npm run test:book`: /book/ in Chrome with the booking API mocked (no Checkfront, no Worker): fields, re-quote, validation, create, payment redirect, failure paths, axe.
- Booking (Checkfront, Dec 14): Worker routes `GET /api/trips.json`, `POST /api/book/{quote,form,create}` in `worker/checkfront.ts`; one switch, `BOOKING.live` in `src/data/site.ts` (false until go-live: the site then behaves as interim). Secrets `CHECKFRONT_HOST`, `CHECKFRONT_KEY`, `CHECKFRONT_SECRET` go in with `npx wrangler secret put <NAME>`, typed by Casey, **only with Casey's yes for that step**; plain settings `CHECKFRONT_PARAM`, `CHECKFRONT_FEE_PERCENT` are `vars` in `wrangler.jsonc`. Local: copy `.dev.vars.example` to `.dev.vars` (ignored) and `npx wrangler dev`. Go-live order: `packet/checkfront-setup.md`.
- Hero stills (Dec 14, code sea retired): `npm run hero:letter` then `npm run hero:photo` (stills from the masters' own photographed water). `hero:plates`/`hero:bake` and `SEA_LIVE` belong to the retired code sea; the hero video plan is `packet/hero-cinematic-plan.md`.
- `npm run test:copy`: fails on any banned or "Avoid" term from 02 §9 (and em dashes, "whether you're", "embark", "ensure", "seamless", "adventure awaits") in the built `dist/` copy, including titles, meta descriptions, alt text. `KNOWN` in `scripts/copy-check.mjs` is empty; "Cruise" passes only beside its knots (O78).
- `npm run build:lab` then `npm run test:trace`: builds with the motion lab page (`/lab/motion/`, every scroll effect on one page; never part of a normal build or deploy) and runs the 4× CPU scroll trace on it. `node scripts/trace.mjs /some/page/` traces any built page. Run `npm run build` again afterwards so `dist/` is the real site.
- `npm run deploy`: builds, then `wrangler deploy` to Cloudflare. **Do not run without Casey's yes for that step** (Cloudflare account).
- Scroll effects are applied by name: the list, with markup and fallbacks, is the comment at the top of `src/styles/motion.css`. Don't write new animations in page or component CSS.
- **Hero stills and the code-drawn sea (BUILD-PLAN 8a).** Not part of the build; run when a master, the logo or the sea changes, in this order: `npm run hero:letter` (letters RENEGADE on the masters in `../art/master/`, writes `../art/processed/`; `-- --logo FILE` for the vector logo), `npm run hero:plates` (plates, mattes, relights; writes `../art/plates/` (ignored), `public/hero/sea-*.png`, `src/data/hero-geometry.json`), `npm run hero:bake` (draws the sea over each plate with `src/scripts/sea.ts` and encodes `public/hero/*.v2.*` inside the budgets; needs Chrome). Needs numpy, opencv-python, Pillow. The live sea's looks and its one switch (`SEA_LIVE`) are in `src/data/sea.ts`; change the shader or a look and you must bake again, or the still and the live sea will not match.
- `npm run build:lab` then `npm run hero:capture -- OUT_DIR`: stills at each hour and stepped-frame videos of `/lab/hero/` (the real hero; `?time=…&sky=…`). Run `npm run build` again afterwards.
- `python3 scripts/stand-in/make_hero_stills.py`: the old stand-in hero stills from the approved rendering. No longer used by the hero; `make_plates.py` beside it still uses its sea for the scenic bands.
- `python3 scripts/stand-in/make_plates.py`: rebuilds the stand-in sea plates (scenic bands, 404) and the three stand-in vessel crops in `public/plates/` from `art/processed/` (the hero masters). `python3 -I scripts/stand-in/make_logo.py` rebuilds the stand-in logos in `public/brand/`. Pictures the pages use are listed in `src/data/photos.ts`: set `standIn: false` there when a real photo replaces a crop (the on-page "Stand-in" tag goes with it).
- `python3 -I scripts/encode-images.py ORIGINAL OUT_DIR --name NAME --sizes 720,1080 [--crop 9:16] [--budget-kb 120] [--plain]`: turns one original into `NAME-W.v1.avif` and `.webp` at each width (crop, grain and vignette, AVIF quality lowered to fit the budget). Refuses to write under `mockup/` or `source-images/`.
- `python3 -I scripts/stand-in/make_share.py`: rebuilds the stand-in 1200 × 630 share card `public/og/share.v1.jpg` (from the day hero still) and the PNG icons (`favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) from `public/favicon.svg`. Replace the share card with a real share photo when one exists (`SHARE` in `src/data/site.ts`).
- `python3 scripts/make_map.py`: redraws the /info/ map path (`src/data/harbor-map.json`) from U.S. Census shoreline data (needs shapely and a network connection). Only needed if the map's frame changes.
- Pages are composed from `src/styles/page.css` (column, rail, scenic band, photo frames) plus each page's own `<style>`; layout only, no animations.
CI (`.github/workflows/ci.yml`) runs install, build and all four tests on every push and PR. Mark sections for the word budget with `data-budget`, `data-fold` and `data-budget-ignore` (see the header of `site/scripts/word-budget.mjs`).
