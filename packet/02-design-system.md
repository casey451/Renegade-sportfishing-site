# Design system

The site should feel like standing on the water at first light: calm, wide, expensive, quiet. The video does the talking. Words are labels, numbers and one button.

## 1. Principles (testable)

1. **Few words.** Home page: 160 visible words or fewer, footer included (the mockup has about 140). Above the fold on a 390×844 phone: 12 words or fewer, not counting logo, menu and the live readout. No paragraphs on the home page at all: labels, numbers and short phrases only. Every word must be useful and look good set in type; if it does neither, cut it. The word budget in §8 is a hard rule. No adjectives where a number works ("60 ft", not "spacious").
2. **One action.** The primary button always says **Book a Trip** (or **Book** where space is tight). Same label, same color, everywhere. At most one quieter link per screen.
3. **Facts over prose.** Stats strips, short labels, tables. Never marketing paragraphs. Never "Welcome to…", "Experience the…", "Unforgettable", "Embark", "Discover", "Elevate", "Whether you're…", "Look no further". These are AI tells and are banned (Claude Code: grep the build for them).
4. **No empty or stale widgets.** If live data fails, the element disappears. Never show "0", "No trips found" or an old date.
5. **Calm motion.** Nothing bounces, spins or shouts. Motion only confirms what the user did or reveals a section once.
6. **Mobile first.** Every screen is designed at 390×844 first, then scaled up. The phone must be as impressive as desktop.

## 2. Palette (approved by Casey, Dec 14 2026)

Base: the logo's black/gold/cream, moved to midnight navy so the video feels like water, not a nightclub.

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#07111C` | Deepest background, footer |
| `--navy` | `#0C1D2E` | Page background |
| `--navy-2` | `#132A40` | Cards, panels |
| `--line` | `rgba(243,235,221,.14)` | Hairlines, borders |
| `--cream` | `#F3EBDD` | Main text on dark |
| `--cream-2` | `#BFB6A6` | Secondary text (check 4.5:1 on `--navy`) |
| `--brass` | `#C6A15B` | Softer, muted version of the logo's gold (changed Dec 14 at Casey's request; the old flat `#D4A93C` read too loud). **Used sparingly:** the Book button outline, the active-page underline, the progress line, small dots. Never large solid blocks. 7.0:1 on `--navy` |
| `--brass-light` | `#DCC391` | Text inside brass-outlined buttons and small brass labels. 10:1 on `--navy` |
| `--teal` | `#2E8C8A` | Rare: live readout dot, focus ring alternative |

Contrast checks Claude Code must run: cream on navy, cream-2 on navy and navy-2, brass-light on navy and on the button's tinted fill, the brass outline at 3:1 or more against what's behind it (WCAG 1.4.11), and all hero text over the **brightest frame** of each clip with its scrim. Body ≥4.5:1, large text and icons ≥3:1.

The flyer's cyan is not used on the site (it fights the calm tone). Ask Casey if he wants it kept for promos.

## 3. Scene theming (follows the live hero)

The hero picks a scene (see 04-technical-spec.md §4). The page sets `data-scene` on `<html>` and a few tokens shift. Only tint and accent change; layout never moves.

| Scene | `--tint` (scrim/overlay) | `--accent-soft` | Feel |
|---|---|---|---|
| dawn | `#2A1E2E` at 35% | `#E9B98A` | rose-gold |
| day | `#0C1D2E` at 25% | `#C6A15B` | crisp |
| dusk | `#2B160C` at 35% | `#E8A54B` | warm gold |
| night | `#050B14` at 45% | `#AFC3D9` | moonlit silver-blue |
| overcast | `#1B2630` at 35% | `#C9C2B5` | soft gray |
| fog | `#D9DDE0` at 10% + navy text scrim | `#C9CCCF` | pale, hushed |
| storm | `#0A0F14` at 45% | `#9FB0BF` | slate |

The Book button stays brass in every scene so it is always findable. Theme changes cross-fade over 600 ms, once, at load.

## 4. Type (premium pass, Dec 14)

Two families, self-hosted, subset to Latin, both SIL Open Font License:
- **Instrument Serif** (regular + italic) for display: the hero line, page titles, section titles, trip names, big stat numbers and prices. Mixed case, never all caps, tracking 0, line-height 0.98–1.05. This is what makes it read expensive.
- **Archivo** for everything else. Labels, nav, buttons, eyebrows and table heads use Archivo at width 125 (expanded), weight 500–600, UPPERCASE, tracking 0.16–0.24em, 10–13 px. Body and table numbers use Archivo width 100, weight 400/500, sentence case, `tabular-nums`.
- Italic serif is reserved for three things: the two slogans and prices on cards. Nothing else is italic.
- Instrument Serif has no ¾ glyph. Set "¾ Day" as a small 3, a slash and a small 4 (an `<abbr>`-style fraction in CSS), never as "3/4".
- Logo: the brush-script RENEGADE mark as an inline SVG (never set in a font). The mockup cuts it from Jimmy's logo card as a stand-in; the build needs the vector file.

Scale (fluid with `clamp()`):
| Role | Phone | Desktop |
|---|---|---|
| Page title (inner pages) | 92 px serif | 132 px serif |
| Hero line | 54 px serif | 92 px serif |
| Section title | 50–56 px serif | 72 px serif |
| Trip name / row | 30 px serif | 34–36 px serif |
| Stat number | 44 px serif | 54 px serif |
| Body | 15–17 px Archivo | 16–20 px Archivo |
| Label / eyebrow / button | 9–12 px Archivo expanded caps | 10–13 px |

Fallback while fonts load: serif → `"Instrument Serif", ui-serif, Georgia, serif`; sans → `"Archivo", ui-sans-serif, system-ui, sans-serif`, each with `size-adjust` metric overrides so nothing shifts. Preload only the serif regular and Archivo expanded 500.

## 5. Space, shape, components

- 8 px grid. Section padding: 96 px desktop, 64 px phone. Page gutter 24 px phone, 48 px desktop, max width 1200 px.
- Corners: 2 px (buttons, cards). Sharp reads premium; pills read app-like.
- Hairline borders (`--line`) instead of shadows.
- **Book button:** a 1.25 px `--brass` outline around a dark fill (`--ink` at 37% with `--brass` at 12% over it), `--brass-light` text, 52 px tall (phone 56 px; header 36–40 px), min 44×44 hit area, 2 px radius, uppercase wide caps. It is the only outlined brass button, so it stays the easiest thing to find. Hover and press: the brass fill rises to 22% over 180 ms. Focus: 2 px cream outline offset 3 px.
- **Header:** always visible; transparent over the hero with a dark top scrim, solid ink at 92% after 80 px of scroll; 72 px desktop, 64 px phone; the Book button is always in it, so there is no separate phone book bar (decided Dec 14; spec in 08 §1). **Phone menu:** full-screen ink overlay, numbered serif items, full-width Book a Trip, Call and Directions buttons (still `06-menu-phone.png`).
- **Trip card:** name, length, depart–return times, "from $X" (only if live data; see 03-booking), one Book link. 12 words or fewer.
- **Stat:** big number + 1–3 word label.
- **Info row (accordion):** 2–4 word label, opens to 1–2 sentences. Native `<details>`.
- **Pause button (hero):** 44×44, bottom-left of hero, icon only with `aria-label`, remembers choice.

### Premium treatments (every page, not just home)
- **Numbered sections.** Each home section opens with a small rose-gold index (`01`, `02`, `03`) above a serif title. Inner pages open with a small rose-gold eyebrow and a hairline dash.
- **Hairline index lists** instead of cards for trips, rates, specs and info: a 1 px `--line` rule between rows, generous row height (74 px desktop, 70–78 px phone), serif name on the left, numbers right-aligned in tabular figures, a quiet `BOOK →` or chevron at the end.
- **Scenic bands.** Inner pages open with a 520 px (desktop) / 360 px (phone) band of open sea and sky in the current scene, fading into the page. No boat in the band, so the hero boat stays special.
- **Glass only for small floating things**: the promo chip and the header once it turns solid (20 px blur, ink at 30% opacity, 1 px cream hairline). Never glass cards full of text.
- **Ink band** (`--ink` at 55%) to separate a secondary block on a page, like Private charter on /trips.
- **Film grain** over the whole page at 2% and a soft vignette on photos. Scrims are gradients, never flat boxes.
- **Toggles** are pill segmented controls with a cream fill on the selected side.
- **Booking popup:** FareHarbor's Lightframe can't be styled. Keep it premium by opening it only from our own brass buttons, dimming the page with `--ink` at 70% behind it, and setting FareHarbor's dashboard colors to navy, cream and the brass (`#C6A15B`) so the hand-off feels continuous.
- **Footer** on every page: full logo, "Built on Good Times" in rose-gold italic serif, one hairline, then three small caps lines (H&M Landing · 2803 Emerson St · Directions; Book Online · Instagram · Privacy; ©).
- **Future pages** (/crew, /gallery, /reports, /gift-cards, /charters) use the same shell: scenic band, eyebrow, serif title, hairline lists or a single full-bleed image, the shared footer, and the same word budget per section.

## 6. Motion

The full spec, with techniques, fallbacks and hard performance rules, is **08-interaction-and-navigation.md**. The short version:

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for everything. Taps 100–150 ms; menu 200 ms; section reveals 500–700 ms (12 px rise and fade, once); video fade-in on `playing` 900 ms.
- The site should feel alive as you scroll, phones first: the hero camera eases back as you leave it, trip rows slide in one after another, the vessel photo holds while its stats count up, Trip Info rows open smoothly, a thin brass progress line fills in the header, and pages cross-fade.
- Imagery may follow the scroll; text never does. Text appears once and stays.
- Only `transform` and `opacity` animate. No mouse parallax, no gyroscope.
- Seagull shadow overlay: see video-spec.md §12 (sunny daytime scenes only).
- `prefers-reduced-motion: reduce` → hero on its still image with a play button, no reveals, no view transitions, no seagulls.
- Never: preloaders, scroll-jacking, smooth-scroll libraries, horizontal sections, long pinned sections, custom cursors, sound, vibration.

## 7. Copy (final, after the Dec 14 industry wording audit; every word on the site)

Tone: a captain talking on the dock. Plain, short, confident, and in the words San Diego landings already use (glossary in §9). Items in [brackets] come from live data or need the owner to confirm. Slogans confirmed by Casey and Jimmy on Dec 14 2026: **"Founded on Old Testament Values"** is the primary line. It sits on The Renegade section and the /renegade/ page (Casey, Dec 14 evening), in the phone menu, and closes the charter rate sheet. **"Built on Good Times"** is the secondary line and sits with the logo in the footer on every page.

**Header (desktop):** logo · Trips · The Renegade · Trip Info · [phone, from 1280 px wide] · **Book Online**
**Header (phone):** logo · **Book** · Menu
**Phone menu (full screen):** 01 Trips · 02 The Renegade · 03 Trip Info · **Book a Trip** · Call · Directions · H&M Landing · 2803 Emerson St · *Founded on Old Testament Values*

**Home: hero**
- Eyebrow (desktop only): `SPORTFISHING · H&M LANDING`
- H1: **Offshore from San Diego.**
- Button: **Book a Trip** · quiet link (desktop only): `Full Schedule →`
- Readout (only when data loads): `Sunrise [6:42] · Water [64°F] · Swell [3 ft @ 12 s]` (phone: `Sunrise 6:42 · Water 64° · Swell 3 ft`)
- Promo chip (auto-hides after May 31 [2027]): `May · Overnight · $199`

**Home: 01 Trips**
- Toggle: `Open Party` | `Private Charter`
- Card: `May · Open Party` / `Overnight` / `$199` / `Per angler · Limited load 20`
- Charter table: label `Charter Rates` · columns `Trip` · `Max anglers` · `Rate` · rows Half Day, 3/4 Day, Full Day, Overnight, 1.5 Day, 2 Day, 2.5 Day · `Book` on each
- Link: `Charter details →`

**Home: 02 The Renegade**
- Line: *Founded on Old Testament Values*
- Stats: `60 ft` Length · `20` Bunks · `11 kn` Cruise · `3 well` Bait tank · `2 ton` Fish hold
- Link: `See inside →`

**Home: 03 Trip Info** (labels only; each opens to one line of 20 words or fewer; full page copy and sources in **09-trip-info-copy.md**; text in [brackets] waits on Jimmy)
- What to Bring: "Photo ID, layers, a windproof jacket, non-slip shoes, hat, sunscreen and cash for the galley and tips."
- Passports & Permits: "Mexico trips need a passport book or card. H&M Landing issues your Mexican Fishing Permit and FMM."
- Fishing Licenses: "Anglers 16 and up need a California fishing license. One-day licenses are sold at check-in."
- Galley: "[Breakfast, lunch, snacks and drinks are sold on board.]"
- Check-In: "Check in at the H&M Landing office [1 hour] before departure. Parking is in the landing's paid lots."
- Weather & Cancellations: "If weather cuts your trip short, you get a rain check. Cancel [72 hours] ahead for a refund." `Full policy →`

**Footer (every page):** logo with COAST TO COAST · *Built on Good Times* · `H&M Landing · 2803 Emerson St · Directions` · `Book Online · Instagram · Privacy` · `© {year} Renegade Sportfishing`

**Trips page (/trips/):** eyebrow `Departs H&M Landing · San Diego` · title **Trips** · toggle `Open Party` | `Private Charter` · month with arrows · columns `Date` · `Trip` · `Targets` · `Spots` · `Per angler` · rows: day · date · trip · targets (`Tuna · Yellowtail · Dorado` on the May overnights) · `[n] left` (phone: `[n] spots left`) or `Sold out` · price · **Book** or `Join Wait List` (phone: `Wait List`) · charter block: eyebrow `Whole boat`, title **Private Charter**, line *Your group. Your date.*, **Book a Charter**, `Charter Rates` table (Trip · Max anglers · Rate) · three steps: `Pick a date` (Open Party or Private Charter.) · `Pay securely` (Checkout by FareHarbor.) · `Check in` (At H&M Landing, 2803 Emerson St.) · one line "Prices include all fees." only if true.
**Vessel page (/renegade/):** eyebrow `60 ft · Sleeps 20` · title **The Renegade** · *Founded on Old Testament Values* · full-bleed photo · spec list (hairline rows: Length, Beam, Bunks, Licensed for, Cruise, Fish hold, Bait tank, Galley, Heads, Shower, A/C) · amenities as single words · `Built [year] · Refit [year]` if known.
**Trip Info page (/info/):** eyebrow `Before you go` · title **Trip Info** · five groups of rows (Booking, Paperwork, Getting Here, On the Boat, After the Trip). Final copy, sources and the items that wait on Jimmy: **09-trip-info-copy.md**.
**404:** "Wrong spot." + **Book a Trip**.
**Privacy (/privacy/), Accessibility (/accessibility/):** plain pages, title band plus short sections; outside the word budget.

Home word count with all of the above: about 140 (budget 160).

## 8. Word budget (hard rule; Claude Code checks it in CI)

| Where | Max visible words | Rules |
|---|---|---|
| Header | 8 | Nav labels and Book Online only |
| Hero (home) | 16 | No sentence longer than 4 words; live readout not counted |
| Home 01 Trips | 70 | Labels, names and numbers only; no sentences |
| Home 02 The Renegade | 26 | Title, one slogan line, five stats with units, one link |
| Home 03 Trip Info | 16 closed; 20 per opened row | |
| Footer | 25 | |
| **Home total** | **160** | Fails the build if over |
| Inner page title band | 6 | Eyebrow + title |
| A list row (trip, rate, spec) | 12 | |
| A step or home Trip Info answer | 20 | One sentence, two at most |
| A /info/ page answer | 35 | Two short sentences at most |
| 404 | 6 | |

Banned anywhere: the AI-tell words in §1, exclamation marks, "we pride ourselves", "state-of-the-art", "world-class", "premier", "unforgettable", "experience" as a verb. A script in CI counts words per `data-budget` section and greps the banned list.

## 9. Approved terms (glossary)

Checked Dec 14 2026 against the sites of San Diego landings and boats. Use the left column; never the right. Claude Code adds the "Avoid" words to the CI banned list.

| Use | Instead of | Why / source |
|---|---|---|
| **The Renegade** (the vessel section, page title and menu item) | The Boat, Our Boat, The Ship, The Vessel | Single-boat operators name the section after the boat: Intrepid's menu has "The Intrepid" (intrepid.net). Landings use "Fleet" or "Our Boats" for many boats (hmlanding.com, fishermanslanding.com). "Boat" is still fine inside a sentence ("Whole boat"). |
| **Trip Info** | Info, Before you go (as a menu item) | Trip-planning pages are "Trip Info" with What to Bring, Passports, FAQ (H&M Landing, Fisherman's Landing). "Before you go" stays only as a small eyebrow. |
| **Open Party** | Open party, Group trip, Shared trip | Industry term for individual-ticket trips (hmlanding.com, fishermanslanding.com, pointlomasportfishing.com). Title case as a trip type. |
| **Private Charter** · **Charter Rates** | Private charter, Rent the boat, Rates | Landings' and boats' own wording for whole-boat trips and their price sheets. |
| **Half Day · 3/4 Day · Full Day · Overnight · 1.5 Day · 2 Day · 2.5 Day** | Three Quarter Day, Morning trip | Schedule wording at Point Loma Sportfishing and Davey's Locker. |
| **Anglers** (Max anglers, Per angler) | Guests, Passengers, People, Pax | Capacity is quoted per angler across San Diego schedules. |
| **Limited load [n]** | 20 max, Cap | Common on schedules for trips sold to fewer than the licensed number. |
| **Book Online** (header, footer) · **Book a Trip** (hero, menu) · **Book** (rows) | Reserve, Buy, Get tickets | "Book Online" is the most common booking label on landing sites; FareHarbor recommends a book button in the header and footer. |
| **Join Wait List** | Join waitlist, Notify me | Landing schedules show "Wait List" on sold-out trips. |
| **Full Schedule** | All dates, See trips | Landings call the trip calendar the "Schedule". |
| **Check-In** | Arrival, Boarding | Landing FAQs use "check-in" at the office. |
| **Galley** | Kitchen, Dining, Food service | Boat term used on every San Diego boat page. |
| **Bunks** · **Bait tank** (3-well) · **Fish hold** (refrigerated) | Beds, Staterooms, Live well, Cooler | Spec wording on H&M Landing's boat pages and boat sites. |
| **Mexican Fishing Permit** · **FMM** (Mexican tourist visa) · **Passport** | Mexican fishing license | H&M Landing's passports page (hmlanding.com/passports). |
| **California fishing license** (age 16 and up) | State permit | California rule; landings sell them at check-in. |
| **Targets** (species column) | Catch, Fish you'll see | Schedules list target species per trip. |
| **Fish Counts / Fish Reports** (future page) | Blog, News | What every landing calls daily catch updates. |
| **Fish Processing** | Fish cleaning service | Landings point anglers to shoreside processors. |
| **Rain check / weather call** | Refund (unless true) | Landings issue rain checks when a trip is called for weather. |

**Trip Info voice:** say it the way a deckhand would at the rail. Short sentences, "you", numbers as numerals, the landing's own words (rain check, check-in, galley, FMM). No em dashes, no "whether you're…", no "embark", "ensure", "seamless", "unforgettable", "adventure awaits".

**Avoid everywhere:** ship, cruise, yacht, staterooms, guests, tour, excursion, Specs (as a link), "experience" as a verb.

**Not verified, used with care:** "[n] spots left" (common on some booking widgets, not on every landing site; FareHarbor can show availability); "Open Load" and "Sportboat" (seen in conversation, not on the sites checked; not used). Full research notes: research.md.

