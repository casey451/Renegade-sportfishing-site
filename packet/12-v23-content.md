# Version 23 content: Jimmy's approved copy and pictures (Dec 17, 2026)

**What this is.** On Dec 17 Jimmy sent the "Version 23" handoff: another team's build of the site, holding his real pictures and the wording he approved. Casey's decision, word for word: *"These are additions and updates jimmy wants. The overall theme of the site will be unchanged. Any addition must match the current theme."* He also chose to **keep the AI hero video** on the home page.

So v23 is now an **approved copy source**, beside `02-design-system.md` §7 and `09-trip-info-copy.md`. Its look (black and mustard, Arial Narrow, hash router, demo checkout, owner dashboard) is **not** used.

## Where the source is
| What | Where |
|---|---|
| v23's guide, as sent | `packet/v23/Renegade_Build_Guide_v23.md` |
| v23's script, which holds the exact copy (`features`, `faqs`, `wifiNotice`, crew, story, tribute, MAXXN names, `rates`) | `packet/v23/Source_Reference.md` |
| The 96 proposed 2027 departures | `packet/v23/Open_Party_2027_Preview.csv` |
| The 37 pictures, untouched, with v23's manifest and hashes | `art/v23/` |
| The copy as the site uses it | `site/src/data/content.ts`, `site/src/data/verbatim.json`, `site/src/data/schedule.ts`, `PROMO` in `site/src/data/site.ts` |

## Pages

**Dec 17, evening:** Casey: "copy this site … It needs to be like this one just better". The site now follows v23's page list and each page's section order; the table is brought up to date. v23's look is used too (since the afternoon's restyle); its hash router, demo checkout and owner screens still are not.

| v23 page | Our page | Notes |
|---|---|---|
| Home | `/` | v23's first screen with our hero loop as the boat; the launch special; "Join the Renegade family."; the five Explore cards (the boat's is our picture of the bow) |
| Our Story | `/story/` | |
| Where It Started | `/where-it-started/` | The only page with the 1970s photo, the tackle-shop account and the tribute |
| The Renegade Experience | `/experience/` | Eight benefits |
| The Boat | `/renegade/` | "The Boat" in the menu; the page is titled "The Renegade" |
| Innovation on the Water | `/innovation/` | Text only |
| Galley & Dining | `/galley/` | Titled "The Galley" (02 §9) |
| Meet the Owner & Crew | `/crew/` | |
| MAXXN | `/maxxn/` | 17 tiles, hat switcher, dialog |
| Open Party | `/open-party/` | The special, the proposed schedule with Month and Trip buttons |
| Private Charters | `/charters/` | "Your group. Your boat.", the terms, the rate sheet, six benefits |
| (ours) | `/trips/` | The old address: the way to both; `#open` and `#charter` go on |
| (ours) | `/info/` | Trip Info, unchanged |
| Fish Counts | `/reports/` | Coming soon |
| FAQ | `/faq/` | 17 questions |
| Policies | `/policies/` | 6 blocks |
| Contact & Directions | `/contact/` | No phone or email yet |
| Checkout, Dashboard, Master Calendar, Create Trip | not built | Checkfront does this. `/book/` is ours |

## Wording changes, and why
v23's wording is used as written except where our copy rules (02 §9, `scripts/copy-check.mjs`) bar a word. Each change is the closest faithful wording.

| v23 | Ours | Rule |
|---|---|---|
| guest, guests | angler, anglers | "Anglers", never "guests" |
| Top-shelf dining; premium dining; Galley & Dining | Top-shelf galley; premium meals; The Galley | "Galley", never "dining" |
| fish cleaning | fish processing | "Fish Processing" |
| Reserve the entire Renegade; before reserving | Book the entire Renegade; before booking | "Book", never "reserve" |
| first-class, state-of-the-art experience that combines | first-class, modern experience combining | "state-of-the-art" is banned (02 §8) |
| a limited-load experience that gives our guests | a limited-load experience, giving our anglers | "experience that" reads as the banned verb to the check |
| good ole days — with a higher standard | good ole days, with a higher standard | no em dashes |
| The ones who break from the ordinary — a pioneer | The ones who break from the ordinary: a pioneer | no em dashes |
| MAXXN — Our Sister Brand | MAXXN, our sister brand | no em dashes |
| Renegade — May Launch Overnight | Overnight · May Launch Special | no em dashes |
| All dates and ticket availability are subject to confirmation. | Dates and ticket availability are all subject to confirmation. | "all dates" is a barred phrase |
| Guest responsibilities | Responsibilities on board | "guests" |
| Explore the Boat; View Fishing Schedule | Explore the Renegade; Full Schedule | glossary |
| Book Now (on each trip row); Select (charter rows) | none: no Book on proposed dates, no checkout column | nothing can be bought yet |
| Shop MAXXN (footer) | MAXXN | there is no shop yet |

## Words that are never changed
Jimmy's first-person account, the photo caption, the tribute to Uncle Burnt, its farewell and signature, and his own line on the crew page are in `site/src/data/verbatim.json`, exactly as he wrote them. `npm run test:copy` fails if any of them is missing or altered on its page, and leaves them out of the banned-word rules.

The Starlink sentence is exactly **"Starlink Wi-Fi is available on board. Fees may apply."** on The Experience, The Renegade, Private Charter and the FAQ, and Wi-Fi is mentioned nowhere else (`npm run test:v23`).

## Words added that are not v23's (kept to the minimum)
- Dec 17, evening: "Every trip" (the trip buttons' first choice), "Try another month or trip.", "Charter Rates" and "Full Schedule" as the labels on `/trips/`'s two cards, "Explore" on the home cards (v23's button), "Our sister brand" on `/maxxn/`.
- "Proposed schedule", "Proposed", "{n} proposed" on the schedule (v23's CSV says "Proposed only, times TBA").
- "Prices are per angler. By card, a 3.5% card fee is added; each date shows both." and "$205.97 by card (3.5% card fee)": the card-fee disclosure.
- "Rendering" on the galley and bunk-room pictures (v23 asks for the label), and on our own AI-made pictures of the boat.
- Picture descriptions (alt text) for five MAXXN products v23 left without one.
- **Fable's policy defaults** where v23 said "pending" (Casey, Dec 17: "Any questions for Jimmy, ask fable to come up with the best option"): customer cancellations, weather or mechanical cancellations, the fuel-surcharge sentence, and "Departure and return times are announced before each trip". They are defaults for Jimmy to confirm, not his decisions: `../notes.md`, "Fable's defaults to confirm later".
- Page-end link labels ("Questions", "Meet the Crew").

## Facts v23 changed on the existing site
- Fish hold: "2 ton" became **"2,000 lb"** (v23 says a 2,000-pound hold, three times). Jimmy to confirm.
- Arrival: **at least 30 minutes** before departure.
- The footer line "Built on Good Times" moved to `/maxxn/`: v23 keeps each brand's phrase with its own artwork.
