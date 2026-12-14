# Research findings and sources

Read Dec 14, 2026, public pages only. Anything marked **UNVERIFIED** must be checked before it is relied on. Prices and fees move; recheck at build time.

## 1. Award-winning sites: what wins

**No sportfishing charter site has ever won Awwwards Site of the Day or Honorable Mention.** The nearest is West Coast Fishing Club (Nominee, 2014). A fast, restrained charter site is a genuine contender.

**How judges score**
- Awwwards: Design 40%, Usability 30%, Creativity 20%, Content 10%. Honorable Mention needs 6.5+. Site of the Day winners also get a developer jury (Semantics/SEO, Animations, Accessibility, WPO speed, Responsive, Markup); 7+ earns the Developer Award. https://awwwards.com/about-evaluation
- Accessibility is usually the winners' lowest developer sub-score (6.2 to 7.0). Easiest place to beat them.
- Mobile Excellence checklist (Google + Awwwards): key CTA visible, logo goes home, proper tap targets, legible type, swipe/tap-to-enlarge images, no permission prompts on load, fast on 3G, CDN, compressed images. https://www.awwwards.com/mobile-excellence-guidelines.pdf
- Webby: content, structure, visual design incl. accessibility, functionality incl. load speed. https://www.webbyawards.com/judging-criteria/

**Reference sites**
| Site | Award | Take from it |
|---|---|---|
| White Desert (white-desert.com) | Awwwards SOTD Sep 11 2026 + Developer (WPO 8.0) https://www.awwwards.com/sites/white-desert | Closest model: full-bleed video, ~9-word headline, 5 menu items incl. "Dates & Prices", Enquire in header, prices on home, short stats strip, 2-color palette. Weakness: ~1,400 words. |
| Camper & Nicholsons | Awwwards HM Apr 2026 https://www.awwwards.com/sites/camper-nicholsons | ~15 words of hero copy, one CTA, "from" prices on cards. Weakness: 9 menu items, cookie banner first. |
| Horizonte Village | SOTD + Developer Mar 2025 https://www.awwwards.com/sites/horizonte-village | ~110 words total. Avoid its "Loading 0%" preloader. |
| Primland Explore | Webby Winner 2026 https://winners.webbyawards.com/2026/websites-and-mobile-sites/general-desktop-mobile-sites/travel-lifestyle/371966/primland-explore | ~35 words. Avoid its rotate-your-phone prompt. |
| 66°Nord | SOTD 2019, Responsive 8.0 https://awwwards.com/sites/66degnord-the-polar-travel | Full-screen mobile menu, designed 404. |
| Sea Harvest | SOTD + Developer 2018 https://www.awwwards.com/sites/sea-harvest | Proof that a plain stack can score 7.67 on speed and accessibility. |
| ROM Boats | SOTD 2020 https://www.awwwards.com/sites/rom-boats | Horizontal scrolling cost it accessibility 6.2. Avoid. |
| Caminera | HM 2025 https://www.awwwards.com/sites/caminera-country-club | Avoid its YouTube-embedded hero. |

**Patterns that hurt** (avoid): preloaders, scroll-jacking and horizontal scroll (NN/g https://www.nngroup.com/articles/scrolljacking-101/), WebGL/3D on phones, YouTube hero, long menus, audio prompts, phone parallax that judders.

## 2. Booking service

**FareHarbor** (recommended, unchanged)
- Fees: no subscription. Booking fee about **6%** charged to the guest on direct online bookings; card processing about 2.9% + 30¢. Sources are competitors and an industry guide, not FareHarbor: https://captainbook.io/blog/fareharbor-pricing-fees-explained, https://arival.travel/arival-guide-to-res-system-pricing/, https://www.checkfront.com/blog/checkfront-vs-fareharbor-an-honest-2026-comparison/ . **UNVERIFIED; get a written quote.** Whether the operator can absorb the fee conflicts between sources.
- FareHarbor tells operators to include all mandatory fees, including its booking fee, in the advertised price: https://fareharbor.com/blog/new-ftc-rule-on-mandatory-fee-disclosure-what-tour-operators-need-to-know . California's all-in pricing law (SB 478, Civil Code 1770(a)(29), in force July 2024) also requires advertised prices to include mandatory fees. This affects the 3.5% processing fee and the "$199". Not legal advice; ask FareHarbor and confirm.
- **Trip types ("items") are built by FareHarbor's team** from the owner's request form: https://pages.fareharbor.com/submit/new-item/
- **The owner adds dates ("availabilities") himself**, incl. a bulk updater; "Closed & hidden" keeps bookings, delete cannot be undone: https://compass.fareharbor.com/guides/webinars/managing-your-calendar-availabilities
- **The owner changes prices himself** in Price Planner (needs "Manage price sheets" permission, turned on by support); applies to new bookings only: https://help.fareharbor.com/hc/en-us/articles/49693334756251-Introduction-to-Price-Planner
- Shared "resources" let a private charter and an open-party trip on the same boat close each other out: https://marketing.fareharbor.com/blog/overbooking-be-gone-use-fareharbor-resources-to-better-track-your-inventory (exact setup UNVERIFIED).
- Deposits and partial payments: https://help.fareharbor.com/hc/en-us/articles/40898010428315-Deposits . Free built-in waivers: https://fareharbor.com/blog/waiver-management-made-easy-our-free-in-house-waiver-solution-is-here . Gift cards: https://compass.fareharbor.com/guides/articles/gift-cards-special-offers-page
- Phone app "FareHarbor" (iOS 4.1★): schedule, add reservations, QR check-in, card reader. **Does not list adding dates or changing prices** (likely desktop/browser only): https://apps.apple.com/us/app/fareharbor/id1053611279 . "FareHarbor Dock" point-of-sale app: https://apps.apple.com/us/app/id1666347047
- Embeds: Lightframe "Book Now" popup (to a flow, item, or one dated trip), embedded calendar (**colors and fonts cannot be changed**), item grid: https://help.fareharbor.com/website/resources/links-and-embeds , Lightframe API `FH.open(...)`: https://help.fareharbor.com/website/resources/lightframe-api/
- Google "Things to Do" booking links: free, commission-free, needs a Google Business Profile: https://fareharbor.com/blog/goodbye-reserve-with-google-hello-things-to-do
- Accessibility statement says it "strives to meet" WCAG 2.1 AA: https://help.fareharbor.com/getting-started/accessibility
- GA4 ecommerce tracking inside the Lightframe: https://help.fareharbor.com/hc/en-us/articles/42957815081883-Setting-up-Google-Analytics-4-GA4

**Alternatives**
- Xola: 6% service fee, guest-pays or company-pays; app can create/edit bookings: https://support.xola.com/flex-standard-guest-pays
- Peek Pro: per Bókun, no subscription, booking fee up to 6–8%: https://www.bokun.io/peek-pro-pricing (UNVERIFIED)
- FishingReservations.com: fishing-specific West Coast system used by Fisherman's Landing, Seaforth, Red Rooster III; it is already the "Book Now" target for Daiwa Pacific on SportfishingReport. Fees and embed options not public. **Worth one comparison call**, because SoCal anglers already know it: https://www.fishingreservations.com
- FishingBooker: marketplace, 10–30% commission. Good for extra reach, not as the site's engine.
- Checkfront: monthly plan + 3% fee, own Stripe/Square.

**H&M Landing today** (https://www.hmlanding.com/boat/daiwa-pacific)
- Custom system (footer credits Atlas Solutions); no third-party engine.
- Still lists **Capt. Griffin Doye, owner Jimmy Wilkie**, and **old charter rates** that vary Mon–Thu vs Fri–Sun and by season (e.g. ½ day $2,650 for 28; 2 day $11,000–11,550 for 18). The new Renegade sheet is flat and higher (½ day $3,000 for 30). Confirm the new sheet replaces these.
- "A 3.5% processing fee applies to all orders." Fuel surcharge may apply, paid at boarding.
- Meal plans: optional $20 (½ day), $40 (full/overnight); required $65 (1.5 day), $110 (2 day). Not included: Mexican permits, rod rental, food/drink, gratuity, terminal tackle, CA licenses.
- SportfishingReport's Daiwa Pacific page is out of date (lists Mike Zayac, built 1966): https://www.sportfishingreport.com/charter_boats/daiwapacific.php . Ask them to update after the rename.

## 3. What anglers need (San Diego benchmarks)

**Documents** (owner to confirm per trip)
- Fishing within 12 miles of Mexico's coast or islands (Coronados, coastal Baja) needs an FMM tourist permit, which needs a **passport book or card** (REAL ID and birth certificates do not work). Most summer offshore trips beyond 12 miles need no passport. H&M issues the FMM at the landing. https://www.hmlanding.com/passports . FMM about $50; Coronado Islands Biosphere bracelet $10–15: https://www.hmlanding.com/faqs
- Mexican fishing permit (CONAPESCA) for fishing in Mexican waters; H&M sells day permits $20–30; 2.5-day+ trips use an Excursion Permit. Whether everyone aboard or only anglers need one differs by source (H&M vs https://www.bajabound.com/before/permits/fishing). **Official CONAPESCA price UNVERIFIED.**
- California license from age 16: 1-day $21.09, 2-day $32.40, resident annual $64.54, nonresident annual $174.14; Ocean Enhancement Validation $7.30 except 1–2-day licenses: https://wildlife.ca.gov/Licensing/Fishing . Whether a CA license is needed on Mexico-only trips: **UNVERIFIED**.

**Best local examples**
- Fisherman's Landing FAQ: clearest refund table (½ day 24 h, full 72 h, overnight/1.5 day 10 days, 2/2.5 day 2 weeks): https://fishermanslanding.com/faq.php
- Red Rooster III: hero with 4 stat callouts, "The Boat" and "Info" menus, spots left on trip cards: https://www.redrooster3.net/
- Legend (H&M): "included / extra / not allowed" block: https://hmlanding.com/boat/legend
- Pacific Queen: cash vs card charter prices, capacity by trip length, 50% deposit: https://fishermanslanding.com/boats/pacificqueen.php
- Peers near 60–65 ft: Pacifica full day $7,725 / $8,850 (Mon–Thu / Fri–Sun): https://www.seaforthlanding.com/boats/pacifica.php ; Aztec overnight $6,500 / $6,800: https://seaforthlanding.com/boats/aztec.php . Renegade's new rates sit in a reasonable band.
- Worst: Point Loma Sportfishing home (menu 3 times, 30-species dropdown, typos); Old Glory (2017 photos, "VCR"); Seaforth boat pages showing "No trips found" and "No fish counts yet!". **Lesson: never show an empty or stale live widget.**
- Parking at H&M: $14 per 24 h, don't use the Point Loma Seafoods lot (H&M FAQ).
- Tipping: 15–20% of fare is the common guidance; no landing publishes it (San Diego norm UNVERIFIED).
- Premium non-SD: Tropic Star Lodge rate finder (https://www.tropicstar.com/), Pisces Cabo "starting at" fleet cards (https://www.piscessportfishing.com/), FishingBooker listing order (specs, included, cancellation, policy chips, captain).

## 4. Technology, speed, accessibility, data

- **Video can be the LCP element**; the browser uses the poster or first frame, whichever is earlier: https://web.dev/articles/lcp . A high-priority `<img>`/`<picture>` underneath the video sets LCP reliably (the `poster` attribute can't take srcset or fetchpriority).
- AV1 reaches ~96% of users, but Safari decodes it only in hardware (A17 Pro / M3+): https://caniuse.com/av1 . Ship AV1 then HEVC/H.264 fallbacks as in video-spec.md.
- iOS Low Power Mode blocks autoplay; `play()` rejects (WebKit bug 216887, open): https://bugs.webkit.org/show_bug.cgi?id=216887 . Muted + playsinline rules: https://webkit.org/blog/6784/
- `prefers-reduced-data` has ~0% support: https://caniuse.com/mdn-css_at-rules_media_prefers-reduced-data . Use `navigator.connection.saveData` (Chromium) + `prefers-reduced-motion`.
- **Cloudflare Workers static assets answer Range requests with a full 200, not 206**: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations . Safari needs ranges for MP4: https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/ → **host video on R2 behind a custom domain** (free tier 10 GB, $0 egress: https://developers.cloudflare.com/r2/pricing).
- **Cloudflare now recommends Workers (static assets) over Pages for new projects**: https://docs.astro.build/en/guides/deploy/cloudflare . Astro 7.5.1 is current (Dec 11 2026; Astro 7 released Jun 22 2026: https://astro.build/blog/astro-7/). Built-in Fonts API: https://docs.astro.build/en/guides/fonts
- Core Web Vitals "good": LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at 75th percentile: https://web.dev/articles/vitals . Lighthouse 13 weights: TBT 30, LCP 25, CLS 25, FCP 10, SI 10: https://developer.chrome.com/docs/lighthouse/performance/performance-scoring
- **WCAG 2.2.2 Pause, Stop, Hide (Level A) applies to a looping background video → visible pause button required**: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide . Target size 2.5.8 (24 px min), Focus Not Obscured 2.4.11.
- Structured data: LocalBusiness needs name and address; use most specific type: https://developers.google.com/search/docs/appearance/structured-data/local-business . `BoatTrip`/`TouristTrip` give structure but no rich result: https://schema.org/Trip . **Don't mark trips as `Event`**; Google disallows non-event products such as trip packages: https://developers.google.com/search/docs/appearance/structured-data/event
- **Open-Meteo free API is non-commercial only**: https://open-meteo.com/en/terms → don't use the free tier. Use NWS (api.weather.gov, free, US gov), NOAA CO-OPS tides (station 9410170), NDBC buoy 46232 (Point Loma South). Browser CORS for these was not testable from here (UNVERIFIED) → fetch them server-side in one tiny cached Worker route.
- **SunCalc 2.x (2.1.4, Nov 2026) returns degrees, azimuth clockwise from north**; 1.x used radians. Old code samples will be wrong. Check its license before shipping.
- Analytics: Cloudflare Web Analytics is free and cookie-free but has **no custom events**: https://developers.cloudflare.com/web-analytics/faq/ ; FareHarbor GA4 covers bookings inside the Lightframe.
