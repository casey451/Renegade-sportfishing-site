# Renegade Sportfishing website: build packet

**Start with `../BUILD-PLAN.md`** (phases, models, done-checks). Everything Claude Code needs to build **renegadesportfishingsd.com**: a calm, cinematic, very fast, mobile-first site whose job is booking trips on the boat Renegade (now Daiwa Pacific) out of H&M Landing, San Diego. Written Dec 14, 2026.

## The brief in six lines
1. Award-winning quality. No sportfishing charter has ever won Awwwards Site of the Day; this one should be good enough to.
2. Few words, in the industry's own terms. Home ≤ 160 words, ≤ 12 above the fold. No marketing prose. Approved terms in 02 §9.
3. The hero is a live scene: the Renegade cruising, fixed in frame, San Diego faint on the horizon, matched to San Diego's real time of day and weather.
4. Booking through FareHarbor. Jimmy changes trips and prices there; the site never needs editing.
5. Fast: LCP ≤ 2.0 s on phones, Lighthouse ≥ 95, accessibility 100.
6. Zero maintenance: static site, no CMS, no server to look after.

## Files (read in this order)
| File | What it holds |
|---|---|
| `../notes.md` | Running decisions log (source of truth for decisions) |
| `research.md` | What the research found, with sources |
| `01-sitemap-wireframes.md` | Pages, menu, wireframes for phone and desktop |
| `02-design-system.md` | Principles, palette, scene themes, type, components, motion, **all site copy** |
| `03-booking-and-owner-guide.md` | FareHarbor setup, how the site shows trips (3 levels), plain-language owner guide |
| `04-technical-spec.md` | Stack, performance budget, hero loading, live scene system, Worker, SEO, accessibility, analytics, maintenance |
| `../video-spec.md` | Hero video production, framing, safe zones, file formats (owned by the video thread) |
| `05-model-assignments.md` | Which Claude model builds which part, in order |
| `06-content-inventory.md` | Every fact and image, confirmed or not |
| `07-open-questions.md` | What Casey, Jimmy and FareHarbor still need to answer |
| `09-trip-info-copy.md` | Final Trip Info copy for home and /info/, what waits on Jimmy, and sources |
| `08-interaction-and-navigation.md` | Header and phone menu, scroll interactions per section, hard performance rules, test plan |
| `10-video-plan.md` | How the hero videos get made: checks before paying, test round, launch set, encoding, by API or by hand |
| `12-v23-content.md` | **Dec 17:** Jimmy's Version 23 handoff as an approved copy source: where each page went, every wording change and why, the words that are never changed; originals in `v23/` and `../art/v23/` |
| `14-hero-video-v52.md` | **Dec 18:** the plan for the new hero loops from Jimmy's Version 52 renderings (the remodelled boat): start frames, model, prompts, looping, encodes, upload folder, credits |
| `11-domain-email-launch.md` | GoDaddy to Cloudflare step by step, business email, analytics, launch checklist, handoff |

## Decisions this packet changes or adds (vs. notes.md)
- Hosting: **Cloudflare Workers static assets** instead of Pages (Cloudflare's current recommendation), and **video on R2** (Safari needs byte-range requests, which Workers assets don't serve).
- Weather: **NWS + NOAA buoy via one small cached Worker route**. Open-Meteo's free tier is non-commercial only.
- **Pause button on the hero video** (WCAG 2.2.2 requires it for looping video).
- **No hard-coded prices** on the site unless they come live from FareHarbor's API; otherwise they go stale.
- **Dec 14 round:** the vessel section and page are **The Renegade** (/renegade/), not "The Boat"; "Info" is **Trip Info**; trip types are **Open Party** and **Private Charter**; the header is always visible with Book in it, so the phone sticky book bar is gone; menu links open pages and home sections preview them; scroll motion is CSS-first with a 4 KB script and hard rules (08); the hero is the vessel cruising, fixed in frame, no casting. Later the same evening: the yellow became a softer brass (`#C6A15B`) used as outlines and thin lines; "Founded on Old Testament Values" moved to The Renegade section and "Built on Good Times" to the footer; Trip Info copy written (09).
- Prices shown must include mandatory fees (California all-in pricing law + FareHarbor guidance), which affects the 3.5% fee and "$199".

## Build order
See `../BUILD-PLAN.md`. It replaces the short list that was here. Fable has the final say on layout and UI, with a gate before pages are built and a gate before launch.

## Definition of done
- Every page matches the wireframes and copy; banned-word grep is clean; word counts within limits.
- A non-technical person can add a trip date and change a price using only the owner guide, and the site reflects it without any site edit.
- Lighthouse mobile ≥ 95 / 100 / 100 / 100 on every page; LCP ≤ 2.0 s on a mid-range phone; no layout shift from video, fonts or the booking script.
- Hero falls back gracefully: reduced motion, Low Power Mode, data saver, weather API down, FareHarbor script blocked.
- `MAINTENANCE.md` exists and lists the only three things that could ever need attention.

## Mockup
Still renderings (Dec 14, the current reference): `../mockup/01-home-desktop.png`, `02-home-phone.png`, `03-trips-desktop.png`, `04-trips-phone.png`, `05-hero-desktop.png`, `06-menu-phone.png` (scrolled header with progress line, and the open phone menu). The hero is the real Daiwa Pacific photo cut out, relettered RENEGADE and set underway in open water at dawn, with bow wave and wake and a faint Point Loma and downtown outline about 8 miles off; it stands in for the hero video (one frame of the tracking shot). The phone hero reuses the landscape plate, so its name sits higher than the video-spec phone zone. The logo is cut from Jimmy's logo card. Trip dates and "spots left" counts are samples. The scripts that made them are in `../mockup/source/`.

Earlier interactive canvas (superseded by the stills), phone and desktop home page rendering for alignment before the build: https://claude.ai/artifact/H8PLLUC32U4dFJH7Qyx7nP (photos are stand-ins for the live video; lettering is a stand-in for the vector logo).
