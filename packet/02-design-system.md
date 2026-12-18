# Design system

**Restyled Dec 17, 2026.** Casey, word for word: "https://renegade-sportfishing-preview.magicalslug32.chatgpt.site/#home use this theme as a guide and restyle the site". The site now wears the look of Jimmy's Version 23: vintage Southern California sportfishing with a modern, easy booking experience. Black and cream with mustard gold, heavy condensed capitals, plain text, simple cards and panels. This reverses Casey's line of the same morning ("The overall theme of the site will be unchanged") and replaces the Dec 14 midnight-navy and serif look. §2 to §5 below are the new look; §1 and §7 to §9 (principles, copy, word budget, glossary) are unchanged.

**Dec 17, evening.** Casey, word for word: "copy this site. Just add some polish. Use out boat video with the new graphics and anything else fable says. It needs to be like this one just better". The site now follows Version 23's structure as well as its look: its menu, its pages, each page's sections in its order (`../DESIGN-DECISIONS.md` §0b, `../notes.md`). Where §1, §5, §7, §8 or §9 below disagree with that, the notes marked "Dec 17, evening" in each section win.

The moving picture of the boat still does the talking. Words are labels, numbers and one button.

## 1. Principles (testable)

1. **Few words.** Home page: 160 visible words or fewer, footer included (the mockup has about 140). Above the fold on a 390×844 phone: 12 words or fewer, not counting logo, menu and the live readout. No paragraphs on the home page at all: labels, numbers and short phrases only. Every word must be useful and look good set in type; if it does neither, cut it. The word budget in §8 is a hard rule. No adjectives where a number works ("60 ft", not "spacious").
2. **One action.** The primary button always says **Book a Trip** (or **Book** where space is tight). Same label, same color, everywhere. At most one quieter link per screen.
3. **Facts over prose.** Stats strips, short labels, tables. Never marketing paragraphs. Never "Welcome to…", "Experience the…", "Unforgettable", "Embark", "Discover", "Elevate", "Whether you're…", "Look no further". These are AI tells and are banned (Claude Code: grep the build for them).
4. **No empty or stale widgets.** If live data fails, the element disappears. Never show "0", "No trips found" or an old date.
5. **Calm motion.** Nothing bounces, spins or shouts. Motion only confirms what the user did or reveals a section once.
6. **Mobile first.** Every screen is designed at 390×844 first, then scaled up. The phone must be as impressive as desktop.

## 2. Palette (v23's own values; Dec 17)

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#000000` | Header, the hero's shades, phone menu, lightbox |
| `--black` | `#0b0b0a` | Page background |
| `--foot` | `#11110f` | Footer; the Private Charter band |
| `--panel` | `#151513` | Cards, boards (tables and row lists), picture frames |
| `--panel-2` | `#20201d` | A panel inside a panel, hover, the map's land |
| `--line` | `#403c31` | Borders and rules (decoration) |
| `--line-ui` | `#857e6b` | The edge of a control: inputs, the toggle, month buttons (4.5:1 or better on the page and on a panel; WCAG 1.4.11 asks 3:1) |
| `--cream` | `#f7efd9` | Main text. 17.2:1 on the page |
| `--cream-2` | `#c1b9a7` | Secondary text. 10.1:1 on the page, 9.4:1 on a panel |
| `--gold` | `#d6ab3c` | Mustard. Primary actions (solid, black type), rules and bars, small labels, prices and figures. 9.1:1 on the page; `--gold-ink` `#0c0c0b` on it 9.1:1 |
| `--gold-light` | `#efc65a` | The primary button's hover; the deposit line |
| `--red` `--red-deep` | `#b7081a` `#870b17` | **The launch special only** (the band, its card on /trips/, the hero's launch tag). `--red-cream` `#fff8e9` on it: 5.5:1 at the brightest point |
| `--accent-on-photo` | `#edd08a` | Small mustard type over a picture |

Rules: mustard for primary actions, outlines for secondary ones, red for the launch special and nothing else. Contrast checks to run after any colour change: `npm run test:axe` and `npm run test:a11y` (text over pictures is measured against the real pixels).

## 3. Scene theming (the hero only)

The hero still picks a scene (04-technical-spec.md §4) and `data-scene` on `<html>` still tints its picture. **The accent no longer follows the sky**: it is mustard in every scene, because the look is one palette. Tints are neutral or warm, never the old navy.

## 4. Type (Dec 17)

One family, **Archivo** (SIL Open Font License), self-hosted, two files, 47 KB together (budget 80 KB):
- **Display** (`archivo-display.v1.woff2`, 14 KB): one fixed cut of Archivo, width 68, weight 860: condensed and heavy. Always in capitals, tracking 0.02em, line-height 0.94 to 1.02. Page titles, section titles, trip names, row names, prices and figures. v23 names Arial Narrow 900 with Impact and Arial behind it; most phones have no Arial Narrow and show plain Arial instead, which is why v23 looks wide and soft on a phone. This cut is what that stack is reaching for, the same on every device, and it is the heavy grotesque of old tackle-shop and landing signs. Arial Narrow, Impact and Arial stay in the stack behind it.
- **Text** (`archivo-text.v1.woff2`, 33 KB): Archivo at normal width, weight 400 to 800. Body 16 to 18 px, line-height 1.6 (v23: Arial 16 px / 1.6; Archivo keeps Arial's proportions and looks the same on Android, where Arial does not exist). Labels, nav, buttons and eyebrows: bold capitals, 12 to 13 px, tracking 0.09em; eyebrows 0.2em.
- **No italics and no script face.** The brush lettering lives in the logo artwork only. Emphasis is weight. The faith line, where it is set in type, is mustard display capitals.
- **Georgia** (system) for the tribute on `/where-it-started/` only, as v23 sets it: a letter, with an italic farewell.
- Fractions: "3/4 Day" as typed.
- Both files come from `python3 -I scripts/fonts/make_fonts.py SRC_DIR` (source: @fontsource-variable/archivo 5.3.1). Both are preloaded. Fallback faces carry metric overrides so the swap moves nothing.

Scale (fluid with `clamp()`):
| Role | Phone | Desktop |
|---|---|---|
| Page title (inner pages) | 68 px | 104 px |
| Hero line | 48 px | 58 to 72 px (fitted to the water left of the bow) |
| Section title | 40 px | 60 px |
| Trip name / row name | 24 px | 28 px |
| Figure (stats, month names) | 40 px | 52 px |
| Price | 28 px | 34 px |
| Statement (lede) | 18 px text face | 22 px |
| Body | 16 px | 18 px |
| Label / eyebrow / button | 12 to 14 px bold caps | 13 to 14 px |

## 5. Space, shape, components

- 8 px grid. Section padding 72 to 128 px, gutter 24 to 72 px, max width 1440 px (unchanged).
- Corners: 2 px on buttons, tags and inputs; 3 px on cards, boards and pictures. Nothing is a pill except the round icon buttons (Music, pause, lightbox).
- Borders (`--line`) instead of shadows.
- **Section opener:** a short mustard bar (48 × 4 px) with the section number beside it as a mustard eyebrow, then the title in display capitals. **Page head:** the scenic band with a 72 × 4 px mustard bar over the eyebrow and title (v23's page head, with our sea behind it).
- **Book button (primary):** solid mustard, black type, weight 800, 14 px caps, 2 px corners, 52 px tall (56 on phones in the hero, 40 in the header), min 44 × 44 target. Hover: lighter mustard. Focus: 2 px cream outline offset 3 px. Same label rule as before (§1.2).
- **Outline button (secondary):** cream type in a 1 px mustard outline; hover fills at 14% mustard.
- **Quiet link:** bold caps, cream, a 2 px mustard underline and a mustard arrow.
- **Header:** fixed, solid black from the top of every page, 64 px (72 desktop), with a dim mustard rule under it that fills to full mustard as the page is read (the tide-line). Compact logo, five items and More, Music, Book Online. Active page: mustard label and a 2 px mustard mark. More opens a panel with a mustard top edge.
- **Phone menu:** full-screen black, five numbered items in display capitals, the other nine in bold caps two across, full-width Book a Trip, outline Directions.
- **Boards:** every table and row list is a bordered panel. The charter rates have a mustard head row with black type (tablet up), striped rows, rates in mustard. The proposed schedule is one board per month under a dark bar that names the month in mustard. Trip Info and FAQ are boards of rows with a bold question and a mustard plus.
- **Cards:** panel fill, 1 px border, 3 px corners; a picture card puts the picture, whole, on top and the words on the panel; a plain card has a 2 px mustard top edge. Hover: the border turns mustard.
- **Notice:** a warm dark panel (`#201b10`) with a 3 px mustard left edge.
- **Toggle and month buttons:** square, panel fill, the chosen one solid mustard with black type.
- **Inputs (/book/):** boxes, `#111` fill, `--line-ui` edge, mustard on hover and focus.
- **Launch special:** v23's red band: deep red with a brighter centre, cream type, the largest numerals on the site, a cream button with red type. The hero's launch tag is a small red plate.
- **Pictures:** real pictures whole in a bordered frame (`Pic.astro`); AI pictures labelled "Rendering". Scenic bands, the wake and the closing pictures stay, fading into black instead of navy.
- **Footer:** v23's grouped footer: a panel a shade off the page under a mustard rule; the full logo at the left, Explore and Plan a Trip beside it, then one ruled line of small print (address and Directions, Book Online, Privacy, Accessibility, ©).
- **Glass, pills, rose-gold accents, italic serif lines and hairline-only lists are gone.** Film grain (2%) stays on the page background.
- **Checkfront's hosted pages** (set in its dashboard when booking goes live): black `#0b0b0a`, cream `#f7efd9`, mustard `#d6ab3c`.

## 6. Motion

The full spec, with techniques, fallbacks and hard performance rules, is **08-interaction-and-navigation.md**. The short version:

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for everything. Taps 100–150 ms; menu 200 ms; section reveals 500–700 ms (12 px rise and fade, once); video fade-in on `playing` 900 ms.
- The site should feel alive as you scroll, phones first: the hero camera eases back as you leave it, trip rows slide in one after another, the vessel photo holds while its stats count up, Trip Info rows open smoothly, a thin mustard progress line fills in the header, and pages cross-fade.
- Imagery may follow the scroll; text never does. Text appears once and stays.
- Only `transform` and `opacity` animate. No mouse parallax, no gyroscope.
- Seagull shadow overlay: see video-spec.md §12 (sunny daytime scenes only).
- `prefers-reduced-motion: reduce` → hero on its still image with a play button, no reveals, no view transitions, no seagulls.
- Never: preloaders, scroll-jacking, smooth-scroll libraries, horizontal sections, long pinned sections, custom cursors, sound, vibration.

## 7. Copy (final, after the Dec 14 industry wording audit; every word on the site)

**Dec 17, evening: v23's shell and home.** Header: logo · The Experience · The Boat · Open Party · Private Charters · Fish Counts · The Crew · MAXXN · Contact · **Book Now**. Home hero: `San Diego, California` · the full official logo · **A new standard in sportfishing.** · "Limited loads, top-shelf service and a crew that treats you like family. Bringing fishing back to the good old days." · **Open Party Trips** · `Private Charters`. Then the launch special, "Join the Renegade family." with **Our Story** and **Where It Started**, and the five Explore cards. Page heads carry v23's line under the title. The words are in `site/src/data/content.ts` (`HOME`, `EXPLORE`, `FAMILY`, each page's `line`); `12-v23-content.md` lists the pages. The header, hero, 01 to 03 and footer lines below describe the Dec 14 home and are kept for the record.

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

**Dec 17, evening (v23's approved words; `site/scripts/word-budget.mjs` is the list in force):** header 16 · hero 40 · above the fold 40 · home `family` 130 · home `explore` 80 · footer 60 · home total 330 (it is 269) · title band 20 (title and v23's one line). Rows, steps and answers are unchanged.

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
| **The Renegade** (the page title and the vessel in a sentence) · **The Boat** (the menu's label for that page: Casey, Dec 17 evening, v23's menu) | Our Boat, The Ship, The Vessel | Single-boat operators name the section after the boat: Intrepid's menu has "The Intrepid" (intrepid.net). Landings use "Fleet" or "Our Boats" for many boats (hmlanding.com, fishermanslanding.com). "Boat" is still fine inside a sentence ("Whole boat"). |
| **Trip Info** | Info, Before you go (as a menu item) | Trip-planning pages are "Trip Info" with What to Bring, Passports, FAQ (H&M Landing, Fisherman's Landing). "Before you go" stays only as a small eyebrow. |
| **Open Party** | Open party, Group trip, Shared trip | Industry term for individual-ticket trips (hmlanding.com, fishermanslanding.com, pointlomasportfishing.com). Title case as a trip type. |
| **Private Charter** · **Charter Rates** | Private charter, Rent the boat, Rates | Landings' and boats' own wording for whole-boat trips and their price sheets. |
| **Half Day · 3/4 Day · Full Day · Overnight · 1.5 Day · 2 Day · 2.5 Day** | Three Quarter Day, Morning trip | Schedule wording at Point Loma Sportfishing and Davey's Locker. |
| **Anglers** (Max anglers, Per angler) | Guests, Passengers, People, Pax | Capacity is quoted per angler across San Diego schedules. |
| **Limited load [n]** | 20 max, Cap | Common on schedules for trips sold to fewer than the licensed number. |
| **Book Now** (header, phone menu, footer: Casey, Dec 17 evening, v23's button) · **Book a Trip** (404, /book/) · **Book** (rows) · **Book a Charter** | Reserve, Buy, Get tickets | "Book Online" is the most common booking label on landing sites; FareHarbor recommends a book button in the header and footer. |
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

