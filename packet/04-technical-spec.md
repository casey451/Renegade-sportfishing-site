# Technical spec

## 1. Stack (no server to maintain, no CMS, no plugins)

| Part | Choice | Why |
|---|---|---|
| Framework | **Astro 7.x** (7.5.1 current, Dec 2026), static output | Ships plain HTML/CSS; JS only where needed |
| JS | Plain `<script>` modules, no UI framework | Nothing to hydrate; smallest bundle |
| Styling | Plain CSS with custom properties (tokens from 02-design-system) | No runtime, no build plugins |
| Hosting | **Cloudflare Workers static assets** (Cloudflare now recommends Workers over Pages for new projects); Pages is an acceptable alternative | Free, global CDN, no servers |
| Video + large media | **Cloudflare R2 bucket on a custom domain** `media.renegadesportfishingsd.com` | Workers static assets don't answer byte-range requests (Safari needs them for MP4). R2 free tier: 10 GB, $0 egress |
| Live data | **One small Worker route** `/api/conditions.json` (and `/api/trips.json` at booking Level 3), cached with the Cache API | Same origin, no CORS questions, one ~80-line file, no database, no cron |
| Booking | FareHarbor Lightframe (03-booking) | |
| Domain/DNS | renegadesportfishingsd.com on Cloudflare | |
| Repo | GitHub, deploy on push to `main` | |

Change from notes.md: Pages → Workers static assets, and video on R2. Both are free and still need no maintenance.

Pin all versions in `package.json`; add Renovate or Dependabot **off** (no maintenance churn). The site keeps working without updates because it's static.

## 2. Performance budget (hard gates, checked before handoff)

| Metric | Budget (phone, mid-range Android, 4G, 75th percentile) |
|---|---|
| LCP | ≤ 2.0 s (Google "good" is 2.5 s) |
| INP | ≤ 200 ms |
| CLS | ≤ 0.05 |
| Lighthouse mobile | Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100 |
| HTML + CSS + JS before first paint | ≤ 60 KB compressed |
| Total JS on home (excluding FareHarbor, which loads on intent) | ≤ 30 KB compressed |
| Fonts | 1 variable woff2, Latin subset, ≤ 60 KB, preloaded |
| Hero still (LCP image) | phone AVIF ≤ 120 KB, desktop AVIF ≤ 150 KB |
| Hero video | per video-spec.md §10: phone 1–2 MB, desktop 2–3 MB, loaded after first paint |
| Page weight without video | ≤ 500 KB home |

Verification: Lighthouse CI in GitHub Actions on every push (fail the build if budgets break), plus a real test on an iPhone (Safari, incl. Low Power Mode) and a mid-range Android before handoff. WebPageTest run on "Moto G Power, 4G" for the record.

## 3. Hero loading sequence

**Concept (Dec 14, matches video-spec v2):** the Renegade cruising, the whole vessel in view and **fixed in frame** (tracking shot from a chase boat or drone), with moving water, bow wave and wake; **no people on deck and no casting**. San Diego (Point Loma and the downtown skyline) shows as a faint outline on the horizon, as if 7–8 miles offshore. Optional seagull shadows per video-spec §12. The stills in `../mockup/` are a stand-in for this clip.

1. Server-rendered `<picture>` with portrait/landscape AVIF + WebP (`media` queries), `fetchpriority="high"`, `decoding="async"`, real width/height. This is the LCP element. The build picks a neutral default still (day/clear); an inline script (< 1 KB, in `<head>`) swaps `src` to the right scene's still before paint when possible.
2. Inline tiny base64 blur placeholder behind it.
3. After first paint (`requestIdleCallback`, max 1 s): pick scene (§4), create the `<video muted playsinline loop aria-hidden="true">` over the still, set `src` to the first encode the browser says it can play, in order AV1 → HEVC → H.264 with exact `codecs` strings (read with ffprobe), call `play()`; if that encode fails, try the next. (Dec 15: no `preload="none"` with `<source>` children. WebKit never loads that pair after `play()`.)
4. On `playing`: fade video in over 900 ms. If `play()` rejects (iOS Low Power Mode, data saver), keep the still. Never show a broken player.
5. Skip the video entirely (still only, with a small play button) when: `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, or effective connection `2g/slow-2g`.
6. Pause when the hero is out of view (IntersectionObserver) and when the tab is hidden. Resume on return.
7. **Pause button** bottom-left (WCAG 2.2.2). Choice saved in `localStorage`.
8. Video files are on R2 with `Cache-Control: public, max-age=31536000, immutable` and versioned names (`dusk-clear.v1.av1.mp4`). Add Cloudflare's two cache rules for MP4 on Safari (strong ETags) per https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/

Video specs, framing, safe zones, file list and encodes: **see `../video-spec.md`** (separate thread; it owns those). This packet only consumes its file names.

## 4. Live scene system

**Time of day (no network):** SunCalc **2.x** (note: 2.x returns degrees and azimuth clockwise from north; 1.x code samples are wrong). Location 32.715 N, 117.161 W. Thresholds from video-spec.md §5: sun altitude < −6° night; −6° to +10° morning = dawn, evening = dusk; > +10° day. Moon phase/illumination optional for night (dark-moon nights could use the overcast-night still; keep simple first). Check SunCalc's license before shipping, or write the ~60 lines of solar math in-house (Fable to decide).

**Weather:** fetch `/api/conditions.json` with an 800 ms timeout. Map to `clear | overcast | fog | storm`. On timeout/error → `clear`. The first paint never waits for it.

**Scene = time × weather** (up to 16 clips; production may cut to the 12 most common; see video-spec). If a combination has no clip, fall back to that time's clear clip.

**Theme:** set `<html data-scene="dusk-clear">`; tokens shift per 02-design-system §3.

**Optional readout** (bottom band): air temp, swell height and period, sunrise or sunset time. Shown only if data arrived; hidden otherwise.

**Seagull shadow:** CSS overlay per video-spec §12, day + clear only, not with reduced motion.

**Scroll motion and navigation:** see **08-interaction-and-navigation.md** (header, phone menu, per-section motion, performance rules). All motion ships as CSS plus one module of 4 KB or less.

## 5. The Worker (`/api/*`)

Routes only `/api/*` run the Worker first (`run_worker_first: ["/api/*"]`); everything else is plain static assets.

`/api/conditions.json`, cached 20 min via Cache API:
- NWS latest observation at KSAN (`https://api.weather.gov/stations/KSAN/observations/latest`): text description, cloud layers, visibility (fog < 1 mi), precipitation → `sky`. Send a User-Agent like `renegadesportfishingsd.com (contact: site owner)` per NWS policy (put Jimmy's business email in, not Casey's personal one).
- NDBC 46232 Point Loma South (`https://www.ndbc.noaa.gov/data/realtime2/46232.txt`): wave height, dominant period, water temp.
- Optional: NOAA CO-OPS tide predictions, station 9410170.
- Output: `{ "sky":"clear","tempF":64,"swellFt":3,"periodS":12,"waterF":61,"updated":"…" }`. Missing fields omitted.
- **Dec 15, live weather:** the route also sends `cloud`, `precip` (drizzle, light, moderate, heavy), `thunder`, `obsc`, `visMi`, `windKt`, `gustKt`, `windDeg`, `humidity` from the same NWS observation, checked upstream every 5 minutes (browser copy 2 minutes). What they mean on screen is decided in `site/src/data/weather.ts`; the map is in `notes.md`, "Dec 15, live weather".
- Every upstream call has its own timeout and try/catch; partial data is fine.
- **Do not use Open-Meteo's free tier** (non-commercial only).

`/api/trips.json` (booking Level 3 only, if FareHarbor grants API access), cached 5 min: upcoming availabilities with trip, date, times, price, seats open/max. API key as a Worker secret.

Free-plan headroom: a few hundred Worker runs a day vs 100,000 allowed.

## 6. SEO

- One `<h1>` per page; semantic landmarks; descriptive `<title>` (≤ 60 chars) and meta description (≤ 155 chars) per page:
  - Home: "Renegade Sportfishing | San Diego Fishing Charters" / "Open-party and private sportfishing trips from H&M Landing, San Diego. Half day to 2.5 day. Book online."
- JSON-LD on home: `LocalBusiness` (most specific fitting type; schema.org has no fishing-charter type) with name, address (H&M Landing, 2803 Emerson St, San Diego, CA 92106), geo, telephone, url, sameAs (Instagram), image, priceRange. Trip markup (`TouristTrip`/`BoatTrip`) is optional: Google shows no rich result for it, so add it only with `offers` from live data. **No self-written review or star markup** (Google ignores self-serving reviews on LocalBusiness). **Do not mark trips as `Event`** (Google disallows trip packages as events).
- Open Graph + Twitter card with a 1200×630 still per page. Favicon set: SVG favicon, 32 px PNG, 180 px `apple-touch-icon`, `site.webmanifest` with navy theme color.
- `@astrojs/sitemap`, `robots.txt` pointing to it, self-canonical on each page, `lang="en"`.
- **Google Business Profile** (Jimmy to create/claim) with exact same name/address/phone; then FareHarbor's free Google Things to Do link.
- After the rename: ask H&M, SportfishingReport and other directories to update the boat name and link to the new site (backlinks).
- Image alt text written for real photos ("Renegade at the H&M Landing dock"); decorative stills `alt=""`.

## 7. Accessibility (target: WCAG 2.2 AA, Lighthouse 100)

- Pause button on the hero video (2.2.2). Video `aria-hidden`, no audio, so no captions needed.
- Contrast: body 4.5:1, large text/icons 3:1, measured over the brightest frame of every clip with scrims.
- Focus visible on everything; focus never hidden behind the fixed header (2.4.11, `scroll-padding-top`); skip link.
- Targets ≥ 44×44 px (exceeds 2.5.8's 24 px).
- Full keyboard use incl. menu, gallery dialog and accordion; `Esc` closes overlays; page behind the phone menu made `inert` while it is open, focus returned to the Menu button on close (08 §1).
- Respect reduced motion (§3).
- Accessibility statement page (/accessibility/) with a phone and email for help booking.
- Check the WebAIM Million common failures before launch: low-contrast text, missing alt text, empty links and buttons, missing form labels, missing `lang`.
- Test with VoiceOver (iOS) and NVDA or Windows Narrator, plus axe in CI.
- FareHarbor's popup is theirs (they say they aim for WCAG 2.1 AA); our links to it are accessible links with clear names ("Book Overnight trip").

## 8. Analytics and privacy

- **Cloudflare Web Analytics** (free, cookie-free) for traffic. No cookie banner should be needed for cookie-free analytics (not legal advice; Casey to confirm).
- Book clicks: Cloudflare Web Analytics has no custom events. Options: (a) FareHarbor's GA4 integration for completed bookings (sets cookies inside FareHarbor only), or (b) Plausible (paid) for click events. Default: (a) only if Casey wants revenue reports; otherwise none.
- Privacy policy (/privacy/), required for a California site that collects personal information (CalOPPA): what's collected (nothing by our site beyond anonymous analytics; bookings, payments and their cookies handled by FareHarbor, with a link to its policy), how we respond to Do Not Track signals, how changes are announced, and an effective date. The CCPA's full duties apply only above its revenue threshold, so a short California rights line is enough for now. Not legal advice; Casey to review.
- Email signup and SMS: not at launch. If added later, email needs an unsubscribe and a physical address (CAN-SPAM); texts need written consent (TCPA). See 07-open-questions.

## 9. Security and headers

- HTTPS only, HSTS.
- Content-Security-Policy allowing self, `media.` subdomain, `fareharbor.com` (script, frame, connect), Cloudflare analytics beacon. Claude Code tests the Lightframe still works under the CSP.
- `/_astro/*` immutable 1 year; HTML revalidate.
- No forms on our site (FareHarbor handles booking), so no spam handling needed. Contact = `tel:` and `mailto:` links, the H&M Landing address with a Directions link to Apple/Google Maps, and the Parking line (02 §7).

## 10. Low maintenance checklist

- Footer year from `new Date().getFullYear()` at runtime (so it changes on Jan 1 without a rebuild).
- Promo chip auto-expires by date.
- Live widgets hide on failure.
- No dependencies that need updates to keep working; no CMS logins; no database.
- Uptime: Cloudflare's free health check or a free uptime monitor emailing Jimmy and Casey (optional).
- A `MAINTENANCE.md` in the repo: the 3 things that could ever need attention (domain renewal date, FareHarbor shortname/IDs, R2 media) and how to change each.

## 11. Repo layout (target)

```
/src/pages/        index.astro, trips.astro, renegade.astro, info.astro, privacy.astro, accessibility.astro, 404.astro
/src/components/   Header, MenuOverlay, Hero, Scene, TripCards, Stats, InfoRows, Gallery, Footer
/src/scripts/      scene.ts (SunCalc + selection), hero.ts (video), booking.ts (Lightframe facade), motion.ts (reveals, count-up, menu, toggle; ≤ 4 KB)
/src/styles/motion.css   scroll-driven animations and view transitions (08 §3)
/src/styles/       tokens.css, base.css
/src/data/         trips.ts (trip types + FareHarbor ids), site.ts (phone, address, promo end date)
/worker/           api.ts (conditions + trips)
/public/           fonts, favicon, og images, posters
/owner-guide/      guide.md + img/
MAINTENANCE.md
```
