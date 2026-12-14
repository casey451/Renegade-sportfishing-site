# Renegade Sportfishing website — source notes (Dec 14, 2026)
Boat: currently DAIWA PACIFIC (H&M Landing, San Diego), renaming to RENEGADE. Owner Jimmy (Casey's friend).
Brand: "Renegade Sportfishing — Coast to Coast", San Diego CA. Taglines seen: "Founded on Old Testament Values", "Built on Good Times", "Powered by MAXXN". Colors black / gold / cream (flyer also cyan). Brush-script logo with seagull mark.
Images in source-images/: photos labelled DAIWA PACIFIC are real; RENEGADE ones are AI renderings. Daiwa hull name font size is the realistic reference for video.

## Specs (from hmlanding.com/boat/daiwa-pacific)
60 x 18 ft, sleeps 20, licensed 44, cruise 11 kn, 2-ton refrigerated fish hold, 3-well bait tank, full galley, color TV, latest electronics (Furuno radar visible). Old page: Capt Griffin Doye, owner Jimmy Wilkie — new flyer says new owner/new crew, so confirm.
Amenities (new sheet): 2 bathrooms, 1 shower, A/C throughout, bedding/pillows/towels, hygiene kit per guest. Limited load, raffles & giveaways every trip.

## Private charter rates (new sheet) — total / anglers
Half $3,000/30; 3/4 $5,250/30; Full $6,875/25; Overnight $8,000/20; 1.5 Day $12,000/20; 2 Day $14,400/18; 2.5 Day $18,000/18.
Old H&M extras (confirm still apply): meal plans ($20 half, $40 full/overnight optional; $65 1.5-day, $110 2-day required), Mexican permits, licenses, rod rental, gratuity extra, 3.5% processing fee.

## Open party
Individual tickets per trip, listed by date: trip name, depart/return, price, seats open/max, note, Book Now.
May launch special: overnight $199/angler, 20 max, targeting tuna, yellowtail, dorado.
Instagram: @daiwa_p... (Diawa Pacific Sportfishing).

## Open questions
- Booking: through H&M's system or own site/payments?
- Still departing H&M Landing?
- Deposit, cancellation, weather policy; captain/crew bios.

## Booking decision (Dec 14)
Casey: no hand-built booking program; use an established service; user-friendly for non-tech owner, low maintenance; look at how H&M does it.
H&M trip calendar is custom (footer: "Website by Atlas Solutions"); no third-party vendor visible. List style: date, trip, depart/return, price, seats open/max, note, Book Now; 3.5% processing fee; fuel surcharge paid at boarding.
Recommended: FareHarbor (backups Xola, Peek Pro) — prices to verify before packet. Open question: will H&M also sell Renegade open-party seats (calendar sync)?
- Domain (owned): renegadesportfishingsd.com. Departs H&M Landing for now (same port). Bookings sold through BOTH H&M Landing and the Renegade site -> double-booking risk. Suggested: split seat allotments per channel unless H&M's system can share inventory with FareHarbor (ask H&M).
- Dec 14: Jimmy not worried about double-booking: Renegade site bookings take priority, he'll tell H&M by hand. Casey wants an off-the-shelf app/service (no custom backend) where Jimmy adds trips, changes prices and manages bookings. Plan: FareHarbor dashboard + phone app; site embeds its calendar/Book Now. Pricing still to verify.

## Design direction (Dec 14, Casey)
Goal: "most awe-inspiring fishing vessel website" — super high end, somewhat interactive, but must load fast.
Hero: cinematic Pirates-of-the-Caribbean-opening-style shot (not that film's ship): low angle from the hull name down to waterline, swells splashing on hull, fishing lines being cast; occasional regional fish caught. All AI-generated.
Palette (proposed, not yet approved): midnight navy base, logo gold accent, warm cream text, ocean teal sparingly.
Video plan (proposed): 8-10s seamless 1080p loop, ~2-4 MB (AV1/WebM + MP4 fallback), instant poster frame, lighter mobile version, subtle mouse/scroll parallax. Fish-catch DROPPED (Casey Dec 14): lines being cast only. Name added in post (AI garbles text).
- Hero realism (Casey Dec 14): must feel peaceful and NOT read as AI; water physics, casting speed, lures/line weight accurate for San Diego. Plan: rail-fishing from a stopped/drifting boat, conventional reels, 20-40 lb line, flylined live sardine/anchovy (short lob off the rail, not long casts); gentle open-ocean swells with small slaps on hull; golden morning light. Generate several takes, pick best; Jimmy to review for authenticity.
- Live time-of-day + weather hero (Casey Dec 14): background reflects current San Diego sun position (dawn/midday/dusk/moonlit night) and weather (clear/overcast/storm; suggested + fog for marine layer). Plan: pre-generated matching clip set (~12-16, identical framing), site computes sun position in-browser (e.g. SunCalc) + free weather API (NWS or Open-Meteo, no key), loads only the one matching clip; site color theme shifts per state (moonlit silver/blue at night, warm gold at dusk); optional "Live from San Diego Bay" temp/swell readout.
- Performance (Casey Dec 14): wants fastest possible, no lag; asked about Rust. Advised: server language isn't the bottleneck; use Astro static site (minimal JS, islands for video/time-of-day/weather), hosted on CDN (e.g. Cloudflare Pages), no server to maintain. Packet to set hard targets: <2s first view on mobile, Lighthouse ~95+, Core Web Vitals green; verify before handoff.
- Seagull shadow: occasional, as separate random overlay (~45-120 s), sunny daytime scenes only.
- Casey: "don't care how it works as long as it's most effective and memory-economical way possible."
- Mobile-first (Casey): most traffic on phones; mobile must be as impressive as desktop. Separate vertical framing per scene (name on top, waterline below), scroll-driven parallax on phones, strong still poster for Low Power Mode / data saver.
- Livery (Casey Dec 14): white/off-white hull; RENEGADE name same size and position as current DAIWA PACIFIC lettering (not oversized like renderings). Camera: low near-waterline 3/4 bow, locked-off, no people (crop below rail, rod tips from top), name safe zone, UI over water/sky.
- Build packet (Casey Dec 14): final step = audit all resources so nothing is missing; packet must be complete and ready for Claude Code. Assign the right model per part: Fable only for high-end UI (hero/scene system, motion), Opus for most build, Haiku for simple/mechanical tasks.
- Copy rule (Casey Dec 14): LESS IS MORE. Minimal words on every page (wordiness = AI tell). Site is a beautiful, peaceful scenic view + ship info + everything needed to book; main purpose right now is booking trips. No text-heavy home page.
- Mockup (Casey Dec 14): after packet is complete, publish a rendering/mockup page (phone + desktop home) showing what we expect Claude Code to build, for Casey to confirm alignment before build.
- Maintenance (Casey Dec 14): site must be low/no maintenance. Only regular edits = trips/prices/bookings, all done in booking service (FareHarbor) which feeds the site; no site edits needed. Packet must include a plain-language how-to guide (with screenshots) for a non-technical person to add trips, change prices, manage bookings. Avoid anything needing upkeep (no CMS, no server, no plugins); auto-updating footer year etc.

## Hero video spec (Dec 14)
Full spec in video-spec.md. Tool pick: Runway account, HappyWan first (top of Artificial Analysis image-to-video board, first+last frame loops), Kling 4.0 backup; ~$20-40 bake-off first. Livery fixed: white hull, green stripes, RENEGADE at the size/spot of the current DAIWA PACIFIC lettering. No people visible; low telephoto 3/4 bow shot; name safe zones defined; portrait version per variant; seagull shadow as random CSS overlay in sunny daytime only.
- Next (Casey Dec 14): full deep research ("more than you think you need"), award-winning quality; packet to be saved on GitHub later for Claude Code (Casey will do/approve that step). Packet thread task ud075295293d3f6e92954d115d611b821.
- Build packet written Dec 14: renegade-site/packet/ (README, research, sitemap, design system + copy, booking + owner guide, tech spec, model table, content inventory, open questions). Changes vs above: Workers static assets + video on R2 (Safari range requests); weather via NWS/NOAA through one small cached Worker (Open-Meteo free = non-commercial); hero pause button (WCAG 2.2.2); no hard-coded prices unless live from FareHarbor API; shown prices must include mandatory fees (CA all-in pricing). Mockup: https://claude.ai/artifact/H8PLLUC32U4dFJH7Qyx7nP
- Casey Dec 14 9:53: OK on all of report (palette navy+gold approved). Mockup v2: hero must show boat as it will look (white hull, RENEGADE at bow, low waterline view); make overall look more premium.
- Slogans (Casey/Jimmy Dec 14): MUST include "Founded on Old Testament Values" (primary line, as on rate sheet) and "Built on Good Times" in other places on the site.
- Copy rule reinforced (Casey Dec 14 9:55): biggest concern = too much text (AI tell). Every word must be useful AND aesthetically pleasing; word budget per section as hard rule.
- 2026-12-14: Casey approved the packet and the navy/gold/cream palette. Slogans confirmed: "Founded on Old Testament Values" primary (footer with logo), "Built on Good Times" secondary (The Boat). Premium pass: Instrument Serif display + Archivo labels, hard word budget (home ≤160 words). Premium stills in mockup/ (home and Trips, phone and desktop, plus hero); they supersede the earlier canvas.
- Hero view change (Casey Dec 14 10:17): full-ship view works; show moving water / ship underway; background = San Diego (Point Loma/skyline/port) faint outline ~7-8 mi offshore. OPEN: casting conflicts with underway (asked Casey: drop casting vs cruise-then-fish).
- Hero FINAL concept (Casey Dec 14 10:18): full ship underway/cruising, NO casting, no people (everyone inside). Boat fixed in frame (tracking shot), water + background move. Faint San Diego (Point Loma/skyline) outline ~7-8 mi offshore. Replaces casting/drifting concept.
- Naming (Casey Dec 14 10:19): "The Boat" section label not right; research industry term (likely "The Vessel") and rename consistently.
- Copy audit (Casey Dec 14 10:19): all on-screen wording must match (1) SoCal sportfishing industry terms and (2) ideal premium web copy; add approved-terms glossary to design system.
- Interactivity (Casey Dec 14 10:20): live site very interactive section-to-section on scroll (mobile + desktop), never laggy; stills stay static. Packet gets per-section interaction spec + perf rules.
- Nav (Casey Dec 14 10:22): standardized menu that jumps to sections and scales to future pages; plus full completeness pass vs web best practice + sportfishing industry. "Take your time, make sure we dont miss anything."

- Dec 14, v2: video-spec.md rewritten for the full ship cruising at 11 kn, boat fixed in frame (tracking shot), no people, camera ~7 nmi SSW of Point Loma looking NNE with Point Loma and downtown as a faint horizon band. HappyWan first; Seedance 2.5 and Kling 4.0 in the bake-off. Gull shadows cross water and hull, sunny daytime only. Old drifting/casting spec kept as video-spec-v1.md.

## Dec 14 2026, evening round (Casey, by voice)
- Hero: the vessel cruising, whole boat in view and fixed in frame (tracking shot), moving water, bow wave and wake, no people or casting; faint Point Loma and downtown outline as if 7–8 mi offshore. Matches video-spec v2. Stills re-rendered underway.
- Wording: "The Boat" → **The Renegade** (section, page /renegade/, menu); "Info" → **Trip Info**; Open Party / Private Charter / Charter Rates / Max anglers / 3/4 Day / Limited load / Full Schedule / Join Wait List / Book Online. Glossary with sources in packet 02 §9.
- Navigation: header always visible with Book; phone header logo · Book · Menu with a full-screen menu; menu links open pages; no phone sticky book bar. Spec in packet 08.
- Motion: scroll-driven, CSS-first, ≤ 4 KB script, hard performance rules (packet 08); Fable owns the motion system (05 task 4b).
- Completeness pass added: /accessibility/ page, CalOPPA privacy details, favicon/OG set, parking line, no review-star markup; new open questions 37–46.
- Palette change (Casey Dec 14 10:53): replace flat yellow with softer brass gold matched to logo, used sparingly (lines/labels/outline buttons).
- Slogan placement (Casey Dec 14 10:53): The Renegade section = "Founded on Old Testament Values"; footer = "Built on Good Times" (swapped).
- Trip Info copy (Casey Dec 14 10:53): research all items anglers need; write plain, human, easy-to-read copy (no AI tells); policy items marked "needs Jimmy".
- Dec 14, later (Casey by voice): yellow replaced by softer brass `#C6A15B` (light `#DCC391` for text), used as outlines and thin lines, Book buttons outlined not solid. "Founded on Old Testament Values" now on The Renegade section/page; "Built on Good Times" moved to the footer. Trip Info copy researched and written (packet 09), bracketed items wait on Jimmy.

## Dec 14, evening (build plan round)
- Casey approved the renderings.
- **Fable has the final say on layout and the overall UI experience.** Two Fable gates: A before pages are built (writes `DESIGN-DECISIONS.md`), B before launch. Recorded in BUILD-PLAN.md and 05.
- Added `BUILD-PLAN.md` (phases, models, done-checks, booking end to end, open questions) and `CLAUDE.md` at the top level.
- Added `packet/10-video-plan.md` (checks before paying incl. HappyWan license, test round, launch set of 8 clips, encoding, Fable review; by API with Casey's yes, or by hand) and `packet/11-domain-email-launch.md` (GoDaddy nameservers to Cloudflare, email options, analytics, launch checklist, handoff).
- Domain stays registered at GoDaddy with auto-renew; only nameservers move to Cloudflare.
- Booking fallback if FareHarbor declines: FishingReservations.com; interim Book link to H&M Landing's page plus phone.
- Everything saved to a private GitHub repo `renegade-sportfishing-site`; source screenshots have the phone status bar and contact header blacked out.

- Dec 14, 20:05Z: added JIMMY-SETUP-GUIDE.md (+ PDF in for-jimmy/) as phase 0a: accounts in Jimmy's name with Casey invited, never passwords by text, and the checklist of what Jimmy sends back.
- Dec 14, 20:10Z: showcase standard added (Casey): right model per task but never undersell; Fable does visitor-facing work itself (page composition now Fable); quality over token savings on what visitors see. Whole site interactive on scroll, every page and section (08 §3b), smooth on phones. KICKOFF-PROMPT.md added.
- Dec 14 (phase 0a): JIMMY-SETUP-GUIDE.md v2 checked against BUILD-PLAN, 06, 07, 09, 11, 03. Added: renderings PDF note; GoDaddy renewal date and existing-email check (11 §1); bank details entered by Jimmy in FareHarbor, never sent; owner name on site (06); official rename date, photo-shoot shot list, crew photos, year built/refit (07 Q8, Q21); open-party max anglers and kids' price (03 items); charter cancellation and galley minimum (07 Q13, 09); meal plans by trip length; fuel surcharge (09); boat-problem calls and slow-fishing line (07 Q17, 09); bedding confirm; Mexican permit for all aboard vs anglers and in fare (07 Q15); overnight meals and tackle on board (09); processor (07 Q18); ask H&M to rename and link (11 §3); a "Later" list (video realism check, owner-guide call, test booking). PDF re-exported.

- 2026-12-14 (phase 3 scaffold): Astro 7.5.1 confirmed. Fonts are three woff2 files, not one (spec needs Instrument Serif regular + italic and Archivo expanded): 19.1 KB + 20.1 KB + 36.6 KB = 75.7 KB total; the two preloaded files are 55.7 KB, inside 04 §2's 60 KB font line. Lighthouse font cap set to 80 KB. Archivo is limited to wght 400–600 and wdth 100–125 to save weight.

## Dec 14, 2026: Fable gate A (layout and UI lock)
`DESIGN-DECISIONS.md` written at the repo root. It is the binding spec for page, hero and motion work and wins over 01, 02 and 08. `site/src/styles/tokens.css` updated to match (type scale 390 → 1440 in rem, fluid section padding and gutter, 90rem page width, wide-screen root scaling, desktop header from 64em); build passes. Overrides (numbers match DESIGN-DECISIONS §6):
- O1: no Open Party / Private Charter toggle on the home page; card and Charter Rates both shown; card first on phones.
- O2: on /trips/ the toggle swaps one panel (`#open` / `#charter`); the charter block is not repeated below.
- O3: home Trip Info is one column of rows, all closed at load, one open at a time (was three columns, first row open).
- O4: one "rail" layout (cols 1–4 title, cols 6–12 list) for every list section on desktop.
- O5: section padding 72–128 px, gutter 24–72 px, page fluid to 1440 px then scaled to 1920 px (was 64/96, 24/48, max 1200).
- O6: hero line 60 px on phones and 72 px at 1024; page title shrinks under 390 px; no text under 11 px.
- O7: the hero headline is not moved or faded by scroll; the media pulls back 1.04 → 1 and dims under the text (08 §3 had the headline scrubbed, against 08 §2).
- O8: no `backdrop-filter` anywhere; header solid state is ink 92%, chip ink 45% (02 §5 had glass).
- O9: film grain baked into images and the background layer, not a page overlay.
- O10: gull shadows without `mix-blend-mode` or noise filters (video-spec §12).
- O11: tablets (768–1023 px) use the phone header and menu; desktop nav from 1024 px.
- O12: sold-out rows use `--cream-2`, not opacity (contrast).
- O13: only 60, 20 and 11 count up.
- O14: home 02 and inner pages never reuse the hero's full-boat picture.
- O15: `motion.ts` stays ≤ 4 KB gzipped (08 allowed 8).
- O16: footer links are Book Online · Instagram · Privacy · Accessibility; no "San Diego, CA" line.
- O17: phone charter rows read "Max anglers 30", not "Up to 30 anglers".
- O18: header solid state and reveals by IntersectionObserver; no scroll listeners.
- O19: legal page titles at section size; 404 is the open night sea with no boat.
- O20: scenic band heights follow the screen height (was fixed 360 / 520 px).
- O21: italic serif also for "Your group. Your date."
- O22: /info/ has no visible "On this page" heading; on phones the group label sticks instead.
- Flags for the packet (DESIGN-DECISIONS §6 F1–F8): details-height vs rule 1 in 08; 04 §2 font line is stale; header word budget and the phone number; decorative numerals in the word count; printed prices vs "no hard-coded prices" at booking Level 2 (Casey to decide); portrait video should keep the boat inside x 10–90% (Casey to OK the change to the video brief); section tone replaced by one background layer.
- Open for Casey: (1) show Charter Rates and the $199 at launch from site data, or hold prices until they come live; (2) real photos needed for home 02, /renegade/ and the gallery; (3) OK the portrait video framing change.
- Dec 14: guide photo list widened for Gate A crops (side-on, dock astern, bow close-up, rail, wheelhouse, fish hold). PDF re-exported.
- Dec 14, 12:34 PT (Casey): **prices come only from FareHarbor, automatically.** Whatever Jimmy enters in FareHarbor (prices, fees, dates, seats, the May special, charter rates) shows on the site by itself; nothing is typed into the site. During the build, layouts keep visible price/fee slots filled with clearly marked sample data so Casey can see where they go. At launch, a slot with no live data hides itself (no "$—", no stale numbers). This makes booking Level 3 (FareHarbor External API, 03, 05 task 16) the target, so 07 Q30 (API access) is the key question on the FareHarbor call. If FareHarbor refuses API access, prices show only inside FareHarbor's booking popup (Level 2) and the $199 chip and Charter Rates table are hidden until a provider gives live data.
- Dec 14 (Casey): other open design calls go to Fable to decide. Fable decided the portrait video framing: boat at x 10–90% (video-spec §6 updated).

## Dec 14, 2026: hero and scene system (05 task 3, Fable)
Built `site/src/components/Hero.astro`, `src/scripts/hero.ts`, `scene.ts`, `gull.ts`, the two inline pre-paint scripts (`boot.js`, `still.js`), `src/lib/sun.ts`, `src/data/scenes.ts` and `site.ts`, `src/styles/hero.css`, `ui.css` (Book button, quiet link, chip, round button) and `motion.css` (`arrive`, `pull-back`, `veil`; task 4b adds the rest). Decisions that change the packet are O23–O33 in `DESIGN-DECISIONS.md` §6; in short:
- **The hero stills in `site/public/hero/` are stand-ins**, not launch photos. They are rebuilt from the approved rendering (`mockup/05-hero-desktop.png`) by `site/scripts/stand-in/make_hero_stills.py`: sea, sky and coast regenerated from the rendering's own procedural source, the boat and wake lifted from the rendering, then graded into dawn, day, dusk and night. Day, dusk and night are colour grades of the one dawn picture. They are replaced when the real stills and video arrive (phase 8): same file names, or a new version number in `src/data/scenes.ts`. Sizes: portrait AVIF 59–79 KB (budget 120), landscape AVIF 72–100 KB (budget 150).
- Clips are optional (`CLIPS` in `src/data/scenes.ts` is empty). With no clip for a scene the still stays and there is no pause button. Adding a clip is one entry in that file.
- 04 §3 step 1 changed: the right still is chosen before paint and preloaded by an inline script, not swapped in after a default (O26). 04 §9 changed: `script-src` now carries the hashes of the two inline scripts, written at build time by `integrations/csp-hash.mjs`.
- 04 §3 step 2 changed: gradient placeholder, not base64 blur (O27). 04 §4: solar maths in-house, no SunCalc (O28); theme keys (O29); readout shows Sunrise only (O32).
- video-spec §12 changed: gulls fly only while a clip plays (O31).
- Chrome does not count a full-viewport image as LCP, so Lighthouse reports the headline as the LCP element; the still is timed separately (DESIGN-DECISIONS §6, findings).
- Prices: the chip's `$199` is shown as build-time sample data per Casey's Dec 14 note, marked `data-sample` in the markup (`SHOW_SAMPLE_PRICES` in `src/data/site.ts`). It should read from the trips data once that exists.
- Stubs: Book a Trip, Full Schedule and the chip link to `/trips/` until the booking facade (task 5) and the page (task 9); `public/api/conditions.json` is an empty object so local and CI runs have no failed request, and the Worker stub answers the same until task 6.
- `npm run test:scene` added (and to CI): checks the sun maths and that the inline copy agrees with it.
- Dec 14, 13:01–13:07 PT (Casey), refines the 12:34 entry: **interim prices typed in now, FareHarbor feed later.** Charter rates from Jimmy's rate sheet (Half $3,000/30 · 3/4 $5,250/30 · Full $6,875/25 · Overnight $8,000/20 · 1.5 Day $12,000/20 · 2 Day $14,400/18 · 2.5 Day $18,000/18) live in `site/src/data/trips.ts`; open-party prices stay empty (not rendered) until Jimmy sends them. The **3.5% card fee is charged on top for now**; prices show with a short "+3.5% card fee" note (new words, approved by Casey's instruction; Fable places it). Check before launch: the CA Attorney General's SB 478 guidance says a card fee isn't mandatory if the customer can pay another way (e.g. cash), but is mandatory, and must be in the shown price, if the business only takes cards; FareHarbor online checkout is card-only (https://www.oag.ca.gov/hiddenfees; not legal advice). Asked on the call sheet.
- Dec 14 (Casey): **the trip calendar is our own design**, never FareHarbor's embedded calendar (its colours and fonts can't be changed). Built now as a designed, empty calendar ("dates coming soon"); fills from FareHarbor's External API (`/api/trips.json`, 05 task 16) once approved; a date click opens FareHarbor's checkout on that exact availability. API access is partner-gated and approved by FareHarbor on request, so it's question 1 on `packet/fareharbor-call-sheet.md`. If refused, ask FishingReservations.com the same before deciding.
- Dec 14, 13:16 PT (Casey): **booking service is now open, not FareHarbor by default.** Use an outside company if it's cost-effective and every customer-facing page (calendar, ideally checkout) matches the site's design; Casey wants payments handled by a company for long-term reliability. Shortlist: FareHarbor, Checkfront, Xola (research Dec 14: FareHarbor API partner-gated and its calendar can't be restyled; Checkfront has public and authenticated APIs, up to 2% fee on API bookings on one plan; Xola API granted by the operator from his own account; Rezdy full API only on top plan; Peek Pro API is reseller-only). Compare on `packet/booking-demo-sheet.md` (replaces fareharbor-call-sheet.md). **Fallback: build our own booking with Stripe** if none matches. The site's booking code stays provider-neutral (one `booking.ts` + ids in `trips.ts`, per BUILD-PLAN). Jimmy's guide updated: don't sign up until Casey picks.
- Dec 14, 13:21 PT (Casey): the build plan and packet are a guide, not an absolute. Fable goes with a better idea anywhere and logs it here. Fixed: safety limits, Casey's decisions, performance and accessibility budgets.

## Dec 14, 2026: header and phone menu (05 task 4, Opus)
Built `site/src/components/Header.astro`, `MenuOverlay.astro`, `src/styles/header.css`, and `src/scripts/motion.ts` (header sentinel and menu only; 05 task 4b adds the rest of the kit to the same file, as DESIGN-DECISIONS §4.1 says). Header is in `Base.astro`, so every page gets it. Menu and header JS: 0.7 KB gzipped. Decisions that change or fill in the packet:
- **The menu sits inside `<header>`.** The header row (logo · Book · Close) stays above it and usable; everything else in `<body>` gets `inert` while it is open. Tab wraps inside the header and menu (logo, Book, Close, three items, Book a Trip, Directions). Focus goes to the first item on open and back to the Menu button on close (Escape, Close, or any link chosen).
- **Menu words are not counted** by the word budget (`data-budget-ignore`): the menu is a closed overlay (display: none), counted like a closed `<details>` body. Header counts 7 words (budget 8). "Book" and "Book Online" are one link; "Online" shows from 1024 px.
- **No script:** a `<noscript>` Menu link opens the menu as a `:target` and a Close link leaves it; the header stays solid without script (no sentinel).
- **Scroll lock:** `overflow: hidden` on `<html>` while open; `scrollbar-gutter: stable` on `<html>` always (base.css), so nothing shifts; `<html>` turns ink while open so a classic scrollbar gutter doesn't show a navy strip.
- **Call appears only once the site has a phone number** (`PHONE` in `src/data/site.ts`, waits on 07 Q7); until then Directions fills the row alone. The desktop phone slot (from 1280 px) is conditional the same way. Directions is a Google Maps universal link to H&M Landing, 2803 Emerson St.
- The menu's address line reads `H&M Landing · 2803 Emerson St` (the copy); the rendering's "San Diego, CA" line is left out, as in O16.
- Menu item type is 60 px at 390 and shrinks below that so "The Renegade" always stays on one line (320 px phones).
- The header has no scrim of its own: the hero (and later each scenic band) carries the top scrim, so it is never doubled.
- **Logo is a stand-in**: the compact mark lifted from Jimmy's logo card screenshot (`site/scripts/stand-in/make_logo.py`, writes `public/brand/logo-compact.v1.{avif,webp}`, 11.6 KB AVIF). Replace with an SVG from the vector logo (07 Q20).
- New shared control `.outline` in `ui.css` (cream hairline button, 56 px) for Call and Directions; /accessibility/ will reuse it.
- Tests: build, test:scene, test:words, test:axe (phone and desktop, 0 violations), Lighthouse CI (100/100/100/100, LCP about 0.76 s, CLS 0, TBT 0, 4.5 KB script) all pass. Playwright keyboard check at 390 px passes with motion on and reduced: Tab reaches Menu, Enter opens, focus inside, Tab and Shift+Tab stay inside, Escape closes, focus back on the button, no layout shift; no-script menu opens and closes by `:target`.
- Dec 14, 13:24 PT (Casey): build everything else first; the hero video (phase 8) is done at the end. The still hero carries the site until then.

## Dec 14, 2026: scroll-motion kit (05 task 4b, Fable)
Built the motion kit in `site/src/styles/motion.css` (every effect, with its hook, markup and fallback listed at the top of the file) and the on-view half in `src/scripts/motion.ts`: `arrive`, `rise`, `row`, `line-draw`, `span`, `count`, `settle`, `drift`, `hold`, `pull-back`, `veil`, `depth`, `tide-line`, `open`, `swap`, `press`, `page-fade`, `nav-mark`, `zoom` (CSS only; the lightbox in task 8 calls it). Also: the `depth` layer in `Base.astro`, the `.toggle` and `.plus` controls in `ui.css`, `scripts/trace.mjs` (`npm run test:trace`) and the lab page `src/pages/lab/[kit].astro` (`npm run build:lab`; never in a normal build). Page tasks apply effects by name and write no animations of their own. Decisions that change the packet are O34–O47 in `DESIGN-DECISIONS.md` §6; in short:
- 08 §3 changed: reveals are keyframes started by two classes (`w`, `in`), one observer for everything, stagger by arrival order, an element arrives when its top is 10% up the screen (O34–O36). Rows: the line draws in place, the children rise (O37).
- 08 §3 changed: the /trips/ toggle works by `:target`; the script cross-fades only the panels and replaces the URL fragment (O38). Without `:has()` both panels show (O39).
- Calls the header task left open: menu is solid ink, not 98% (O40); tablet menu foot is left-aligned (O41); the solid header without script is acceptable, and CSS alone now clears it at the top where scroll timelines exist (O42); the desktop `nav-mark` slides between pages, the menu's bar draws in with the menu instead (O43). Also changed from task 4: a menu link to another page keeps the menu up until the page leaves, so the new page fades in through it (O44).
- `depth` uses a 3.8 KB grain tile, `public/brand/grain.v1.png` (O45). `body` has no background now; `html` keeps navy.
- DESIGN-DECISIONS §7 frame rule restated as: no long task over 50 ms and under 1% of frames dropped; partial frames reported; the layer cap counts large layers (O46).
- Sizes: `motion.ts` 1.4 KB gzipped with the header and menu (budget 4); `motion.css` 1.8 KB gzipped (budget 5); home JS 5.2 KB (budget 30).
- Trace, lab page, headless Chrome 158 with a software GPU, 390×844, CPU 4× slower, three passes: no long task (worst 22–36 ms), 1–3 of about 1,640 frames dropped, 90–92% fully on time, the rest partial (98.7% with scroll-driven effects off). All scroll-driven effects confirmed running on the compositor; idle page requests no frames. Real iPhone and Android checks are still to do (task 14, Gate B).
- Tests: build, test:scene, test:words, test:axe (home, phone and desktop, 0 violations; lab page too), Lighthouse CI 100s, LCP about 0.9 s, CLS 0, TBT 0. Playwright checks: swap (no jump, no history entry, `aria-current`, rows step in), `open` (one row at a time, height animates), `count` (29 steps to 60), reduced motion (nothing hidden, instant swap), no script (panels by `:target`, nothing hidden), Back after a menu navigation (menu closed).
- To check on real devices at task 9/14: `position: relative` on `<tr>` in Safari (the row lines on a real table); the navy strip that may show under the ink footer on iOS overscroll; Chrome sometimes skips the page cross-fade on the first navigation of a fresh session (it then loads normally).


## Dec 14, 2026: booking facade (05 task 5, Opus)
Built `site/src/scripts/booking.ts` (the facade), `site/src/components/BookingScript.astro`, `BOOKING` in `src/data/site.ts` and per-trip `booking` ids in `src/data/trips.ts`. Header, hero and menu Book links now come from `bookLink()`; `BOOK_HREF` and `SCHEDULE_HREF` are gone. Changes to the packet:
- **Provider-neutral, not FareHarbor-only** (03 Part A, 05 task 5), per Casey's Dec 14 decision. One adapter per service (`interim`, `fareharbor`, `checkfront`, `xola`) with `href()` (Level 1, built at build time), optional `prepare()`/`open()` (Level 2 popup, script on first intent or idle) and a `csp` list. Switching service is `BOOKING.provider` (one line) plus ids in `site.ts`/`trips.ts` and the adapter's domains in `public/_headers`. The Stripe fallback would be one more adapter pointing at our own `/book/` page.
- **Interim is active:** every Book link goes to `https://www.hmlanding.com/boat/daiwa-pacific#tab-open-trips` (H&M's Daiwa Pacific page, open-trips tab; checked Dec 14: answers 200 with the Daiwa Pacific title, and the home page links other boats the same way), same tab, no `target`. With interim **no booking JavaScript ships** and no third-party script loads; the FareHarbor Level 2 bundle would be 1.5 KB gzipped. Side note: H&M's page itself loads a Xola booking script, so H&M appears to sell its trips through Xola (useful context for the demo calls).
- **Full Schedule** points to the same H&M page while interim (our calendar is empty until a feed exists); once a service is live it points to `/trips/#open`. Task 9 may change this.
- **Level 3 is provider-neutral too:** `loadAvailability()` reads only our Worker's `/api/trips.json` in one shape (`Availability` in booking.ts) and returns nothing while `CALENDAR_LIVE` is false. Every service's keys stay in Cloudflare secrets for the Worker; the CSP's connect-src stays `'self'` for dates.
- **Phone beside Book:** the header (from 1280 px) and the menu already show the phone only when `PHONE` is set; the hero does not (adding it is a layout call for Fable, task 9/Gate B). `bookingPhone` in booking.ts is exported for that.
- **CSP unchanged.** Checkfront or Xola popups would need their domains added (listed in each adapter); Level 1 links need none. The FareHarbor Lightframe still has to be tested under the real CSP once there is a shortname.
- Tests: build, test:scene, test:words, test:axe (0 violations), Lighthouse CI pass. Playwright: all four Book controls and Full Schedule resolve to the interim URL with JS on and off, at 390 and 1280 px, same tab, no third-party request. A trial build with `provider: 'fareharbor'` and a dummy shortname loaded nothing before intent, loaded the FareHarbor script on hover, and the click called `FH.open` instead of leaving the page (then reverted to interim).
