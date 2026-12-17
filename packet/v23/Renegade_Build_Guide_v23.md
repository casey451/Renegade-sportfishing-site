# Renegade Sportfishing | Website build guide

**San Diego, California · December 17, 2026 · Version 23**

[Reference website](https://renegade-sportfishing-preview.magicalslug32.chatgpt.site) · [Open local preview](dist/index.html) · [Browse the 37 images](Image_Index.html) · [Trip list](Open_Party_2027_Preview.csv)

## Start here

Rebuild from the supplied files. The goal is for a first-time visitor to recognize the actual boat and family, understand what makes a limited load worth booking, and choose either a seat or the entire boat without confusing the two prices.

1. Extract the ZIP. Open `dist/index.html` or serve `dist/` as a static web root. For a local preview, run `python3 -m http.server 8080 --directory dist` from the extracted folder and open [the local site](http://localhost:8080/). Use a fresh browser profile to see the default May–October 2027 schedule.
2. Keep `dist/assets/` intact. These 37 files are the exact website copies. Some photos are web exports. Use these exact versions and preserve the supplied files. See the asset register below and `manifest.csv` for file sizes, roles and SHA-256 fingerprints.
3. The portable preview has the application script embedded in `dist/index.html` so the email attachment needs no standalone JavaScript file. [Source_Reference.md](Source_Reference.md) contains both original source files as code blocks. For a separate-file build, restore both blocks as `dist/index.html` and `dist/app.js` together. Keep `dist/style.css` and `dist/assets/` in place. No build step or package manager is needed. Source commit `fedb83a5fc1fc41616395f5ba841cf0fd3032fa6`.
4. Preserve the reference unchanged as a comparison copy. Apply the owner directions called out below to the next build. Production recommendations are separate from existing behavior.

**Launch boundary.** The hosted site is publicly accessible. Its checkout only displays a review message. It cannot reserve a seat, take money, save a guest record or confirm a charter. The owner demo is also accessible via the footer. Keep preview notices visible and use test data until real booking and access controls have been verified.

## Image and identity rules

Use the supplied bytes for every pictured person, logo, boat, interior and product. Do not generate lookalikes, redraw the bird, retype the brush lettering, swap in a similar vessel, change a face, extend a scene with AI or substitute stock photography. Scale proportionally. Keep both people visible in the family portrait, the entire mark legible and the bow, stern and rail details in frame. Retain the masters if responsive derivatives are ever needed.

If an image is missing, leave a clear placeholder and ask the owner for the file. Use the family photo only in its approved context. Confirm permission before expanding its use into advertising. Label vessel and interior concepts as renderings until owner-approved post-remodel photography replaces them. Keep the original version archived.

**Keep the family history in one place.** The photo, tackle shop account and signed farewell belong only on Where It Started. Keep the boat and business mission on Our Story. A navigation link between the two is enough.

**Use the latest products.** Black-background hat views are the approved edits. Retain the three earlier gray-background files for reference. The water-resistant windbreaker and the hoodie are separate products. The dashboard and calendar images illustrate concepts. They are never evidence of reservations or revenue.

**File map.** The image index opens without a network connection. [manifest.csv](manifest.csv) lists dimensions, usage, byte sizes and hashes. [Open_Party_2027_Preview.csv](Open_Party_2027_Preview.csv) exports the default 96 trips for review. Editing the CSV will not update the site. Dates and prices currently come from the script.

### Asset register

All paths below are relative to `dist/assets/`. The filenames are case-sensitive.

| File | Pixels | Subject and placement |
|---|---:|---|
| [`owner.webp`](dist/assets/owner.webp) | 1206 × 1509 | Jimmy Wilkie with his daughter · Owner profile |
| [`family-1970s.webp`](dist/assets/family-1970s.webp) | 1206 × 1062 | Where It Started only · Jimmy’s mother and Uncle Burnt fishing in the 1970s |
| [`fred.webp`](dist/assets/fred.webp) | 900 × 1600 | Chef Fred Redick · Chef profile |
| [`jason.jpeg`](dist/assets/jason.jpeg) | 1206 × 1592 | Crew · Jason, Lead Deckhand & Deck Boss, holding a dorado |
| [`renegade-lockup.webp`](dist/assets/renegade-lockup.webp) | 1014 × 527 | Compact logo · Sticky header and footer |
| [`renegade-official.webp`](dist/assets/renegade-official.webp) | 1480 × 665 | Full logo with faith line · Home hero |
| [`maxxn-official.webp`](dist/assets/maxxn-official.webp) | 1342 × 746 | Full MAXXN logo · Sister brand page |
| [`bird.png`](dist/assets/bird.png) | 459 × 132 | Bird symbol · Pending crew and fish reports |
| [`boat.webp`](dist/assets/boat.webp) | 1448 × 1086 | Exterior · Home, Story, Boat, Charters, Contact, checkout and current Innovation |
| [`galley.webp`](dist/assets/galley.webp) | 1132 × 1390 | Dining interior · Home, Experience, Boat and Galley |
| [`interior.webp`](dist/assets/interior.webp) | 1536 × 1024 | Bunk room · Home Experience card and Boat |
| [`maxxn.png`](dist/assets/maxxn.png) | 418 × 154 | Alternate MAXXN logo · Retain as spare |
| [`wordmark.png`](dist/assets/wordmark.png) | 692 × 145 | Alternate Renegade lettering · Retain as spare |
| [`maxxn-black-front.webp`](dist/assets/maxxn-black-front.webp) | 1527 × 1030 | Approved black background · Hat front |
| [`maxxn-black-both.webp`](dist/assets/maxxn-black-both.webp) | 1078 × 1460 | Approved black background · Hat front and back |
| [`maxxn-black-side.webp`](dist/assets/maxxn-black-side.webp) | 1639 × 960 | Approved black background · Hat side |
| [`baja-dweller.webp`](dist/assets/baja-dweller.webp) | 1141 × 1379 | Graphic Tees · Baja Dweller |
| [`desert-to-deep-water.jpeg`](dist/assets/desert-to-deep-water.jpeg) | 1206 × 953 | Graphic Tees · Desert to Deep Water |
| [`last-call.jpeg`](dist/assets/last-call.jpeg) | 1206 × 919 | Graphic Tees · Last Call |
| [`lay-days.webp`](dist/assets/lay-days.webp) | 1206 × 1430 | Graphic Tees · Lay Days |
| [`stealing-beer.jpeg`](dist/assets/stealing-beer.jpeg) | 1402 × 1122 | Graphic Tees · Stealing Beer Since Always |
| [`watering-hole.jpeg`](dist/assets/watering-hole.jpeg) | 1206 × 922 | Graphic Tees · Support Your Local Watering Hole |
| [`admin.webp`](dist/assets/admin.webp) | 1536 × 1024 | Illustrative dashboard · Admin concept |
| [`pack-back.jpeg`](dist/assets/pack-back.jpeg) | 1206 × 1180 | MAXXN Roll-Top Backpack · back |
| [`pack-front.jpeg`](dist/assets/pack-front.jpeg) | 1206 × 1172 | MAXXN Roll-Top Backpack · front |
| [`pack-side.jpeg`](dist/assets/pack-side.jpeg) | 1206 × 1192 | MAXXN Roll-Top Backpack · side |
| [`calendar.webp`](dist/assets/calendar.webp) | 1536 × 1024 | Master calendar concept · Reference only |
| [`maxxn-crew-socks.webp`](dist/assets/maxxn-crew-socks.webp) | 1312 × 1199 | On the Water · Coast to Coast Crew Socks |
| [`maxxn-windbreaker.webp`](dist/assets/maxxn-windbreaker.webp) | 1536 × 1024 | On the Water · Coast to Coast Water-Resistant Windbreaker |
| [`shirt3.webp`](dist/assets/shirt3.webp) | 1024 × 1536 | Original Collection · Coastal Graphic Tee |
| [`shirt1.webp`](dist/assets/shirt1.webp) | 1206 × 779 | Original Collection · MAXXN Gear Bag |
| [`shirt5.webp`](dist/assets/shirt5.webp) | 1536 × 961 | Original Collection · MAXXN Hoodie |
| [`shirt4.webp`](dist/assets/shirt4.webp) | 1202 × 1536 | Original Collection · Sink ’Em & Drink ’Em |
| [`shirt2.webp`](dist/assets/shirt2.webp) | 1022 × 1536 | Original Collection · The Boys Are Back in Town |
| [`maxxn-cap-front.jpeg`](dist/assets/maxxn-cap-front.jpeg) | 1206 × 813 | Reference only · Earlier gray hat front |
| [`maxxn-cap-both.webp`](dist/assets/maxxn-cap-both.webp) | 1134 × 1536 | Reference only · Earlier gray hat front and back |
| [`maxxn-cap-side.jpeg`](dist/assets/maxxn-cap-side.jpeg) | 945 × 554 | Reference only · Earlier gray hat side |

### Visual system and shared shell

- **Mood.** Vintage Southern California sportfishing with a modern, easy booking experience. Let an uncrowded boat photograph, concise headings and simple choices carry the page. Avoid flyer clutter, sparkles, autoplay, music embeds and floating video players. The owner removed the song after it obstructed the site.
- **Identity.** Both family-owned brands use the bird and “Coast to Coast.” Renegade uses “Founded on Old Testament Values.” MAXXN uses “Built on Good Times.” Keep each phrase attached to its own official artwork. Use the compact Renegade logo in the sticky header and footer, the full version on the homepage and the MAXXN mark in its own section.
- **Palette.** Black `#0b0b0a`, pure black hero, panels `#151513` and `#20201d`, cream `#f7efd9`, mustard `#d6ab3c`, secondary text `#c1b9a7`, borders `#403c31`. Use mustard for primary actions, outlines for secondary ones. Reserve deep bright red for the launch offer so the special is easy to find.
- **Type.** Body Arial/Helvetica, 16px with 1.6 line height. Display headings use Arial Narrow, Impact, Arial, sans-serif, weight 900, uppercase, line height 1.07, tracking 0.035em. Brush lettering lives in the artwork.
- **Navigation.** Logo returns home. Keep The Experience, The Boat, Open Party, Private Charters, Fish Counts, The Crew, MAXXN and Contact in that order. Book Now opens the individual schedule. Indicate the active page. On route change close the mobile menu, update the title, move to the top and move keyboard focus into the new content.
- **Footer.** Group Our Story, Where It Started, innovation, dining and crew under Explore. Group both trip options, FAQs and policies under Plan a Trip. Include San Diego, H&M Landing, directions, MAXXN, faith line and copyright. Remove the public owner shortcut for production and secure the routes themselves.
- **Responsive behavior.** Preserve the source breakpoints at 1000, 960 and 640px. Collapse navigation, put the boat above the hero copy, move the launch action below the offer and then stack the price and button on phones. Check portraits and the full vessel at narrow widths. Allow tables to scroll inside their own container. Keep text selectable and links keyboard accessible.

## Page-by-page brief

Each heading includes the existing URL fragment. Keep inbound links working if the routing changes.

### 01 · Home — `#home`

1. **First screen.** Show San Diego, California, the full official logo, “A new standard in sportfishing.” and the short promise about limited loads, top-shelf service, family treatment and bringing fishing back to the good old days. Lead with Open Party Trips and Private Charters. Those two buttons separate an individual ticket from a group buyout.
2. **Boat.** Use the 43% copy / remaining image desktop split. Fit `boat.webp` inside its 4:3 area with the rendering label. Keep the harbor and water visible. The owner specifically removed a black shadow near the stern. Do not add a dark image overlay.
3. **Launch offer.** Immediately after the hero show “THE RENEGADE LAUNCH SPECIAL,” May 2027 official launch, overnight fishing May 1–31, daily departures, only 20 anglers per trip, **$199.00 per angler** and Book May Special → `#open-party`. Use the source gradient from `#870b17` through `#b7081a` to `#8f0715` with a `#dc1428` highlight. Keep the dollar sign and cents smaller, the price unbroken and the cream button prominent. Repeat the offer above the schedule so direct visitors see it too.
4. **Join the Renegade family.** Preserve the final two ideas in the approved copy. A Renegade is an independent pioneer who acts with purpose, faith and integrity. The business grew from a lifelong fishing dream and treats guests like family. Place Our Story and Where It Started side by side so visitors can choose the business mission or the family history. This is a story invitation, with no mailing-list signup in version 23.
5. **Explore.** Show the vessel, galley and bunk-room cards linking to Boat, Dining and Experience. Finish with Innovation and MAXXN links. This gives guests evidence of comfort and service after they see the price.

### 02A · Our Story — `#story`

Open with “A dream turned reality.” Pair the supplied vessel rendering with the reasons for rebuilding Renegade. Limited loads give guests more room and time with the crew. Fresh food, modern accommodations and personalized service support the promise of value. Keep the family-owned identity, faith, hard work, integrity and “A dream made possible through Jesus Christ.” End with Where It Started and Meet the Crew. Leave the tribute on its own page.

### 02B · Where It Started — `#where-it-started`

Use “Generations of Sea Dwellers” with the complete, uncropped `family-1970s.webp` image and its caption. Keep the original color, borders and people. The photo shows Jimmy’s mother and Uncle Burnt fishing local Southern California waters. **They co-owned a tackle shop in the 1970s and built custom fishing rods there.** Keep Jimmy’s first-person account of growing up alongside his uncle and dreaming of a boat of his own.

Use a fine divider and understated gold heading above the tribute. The letter is set in Georgia with an italic farewell. On mobile the photo and caption precede the text. Keep the signed words intact.

> **In loving memory of Uncle Burnt**
>
> Uncle Burnt, I wish you could stand at the rail of Renegade with me. My hope is that every kid who comes aboard with someone they love gets to feel what I felt fishing beside you.
>
> Thank you for those days on the water. I’ll carry them with me every time we leave the dock.
>
> *Fair winds and following seas, Uncle Burnt.*
>
> With love, Jimmy

Link from Home, the footer, Our Story and Jimmy’s crew profile. This separation lets visitors choose to read the personal tribute without repeating it across the site.

### 03 · The Renegade Experience — `#experience`

Pair the galley rendering with eight concise benefits. Explain how fewer passengers mean more space at the rail and more crew attention. Cover prepared food and premium beverages, bedding and towels, climate control and TV, two restrooms and a shower with hygiene kits, per-fish cleaning and the 2,000 lb hold, raffles and giveaways, and planned drone scouting. Finish with Explore the Boat and View Fishing Schedule. Separate included comforts from optional purchases.

**Starlink wording.** Keep “Starlink Wi-Fi is available on board. Fees may apply.” under Onboard Amenities on The Experience, The Boat and Private Charters, and in the FAQ. Do not promise free access or a guaranteed speed.

### 04 · The Boat — `#vessel`

Open with “Rebuilt for comfort. Designed for performance.” Show the exact exterior, then the galley and bunks, fishing deck and facilities. State that the images show the planned remodel. Preserve the visual decisions in the files, including wood top caps, black lower rails, chrome posts, the redesigned wheelhouse, dark ceilings, linear LEDs, fluted panels, dark walnut surfaces and illuminated bunks. The images govern appearance. These details are identification checks, never instructions to reconstruct the images.

### 05 · Innovation on the Water — `#innovation`

**Owner direction for the next build.** Version 23 still shows a boat here. Remove it on this page and enlarge the wording as requested earlier. Lead with traditional fishing knowledge supported by planned aerial scouting. Explain the dedicated wheelhouse display, rooftop landing pad, all-direction search for kelp paddies and birds, live feed, marking promising locations for navigation and the drone’s return. Describe up to two miles as potential range only. Retain weather, safety, visual-line-of-sight and regulatory conditions. Avoid promises of catches or routine two-mile flights. Jimmy is still selecting a drone. Wait for his approved photograph before featuring a particular model.

### 06 · Galley & Dining — `#galley`

Use the supplied portrait galley rendering. Describe breakfast, lunch, dinner, snacks, premium drinks, beer for guests of legal age, A/C, seating and TV. Explain optional meal plans on select trips and advance dietary requests. Keep menu and pricing pending until approved. The purpose is to show what a long day or overnight feels like and what guests should budget separately.

### 07 · Meet the Owner & Crew — `#crew`

Lead with Jimmy Wilkie and his daughter in `owner.webp`. Link the short bio to Where It Started. The bird remains in place for Captain and Second Captain until approved introductions arrive. Keep Fred Redick’s photo and more than a decade of sportfishing chef experience. Jason is **Lead Deckhand & Deck Boss**. Use the full `jason.jpeg` with the dorado. His bio should convey his leadership, more than 20 years fishing Southern California waters, local knowledge and friendly, professional help for new and experienced anglers. Use the current script for exact names and wording.

### 08 · MAXXN — `#maxxn`

Introduce the family’s fishing, surf and coastal apparel brand. Preserve the official logo and “Built on Good Times.” Keep the online shop coming soon until a verified store link exists. Apparel purchases should stay separate from fishing reservations.

- **Featured hat.** Center the hat beside the brand block on desktop and under the logo above the copy on phones. Keep Front, Side and Front & Back buttons, their selected state and tap-to-enlarge behavior. Use only `maxxn-black-front.webp`, `maxxn-black-side.webp` and `maxxn-black-both.webp`. The last image contains two views. Show the whole composition. Preserve the rope, patch, water beads and two-color fastener.
- **On the Water.** Pair the Coast to Coast Water-Resistant Windbreaker with the crew socks. Keep the front and back of the windbreaker visible. The owner corrected its name. Avoid describing it as waterproof or as a pullover.
- **MAXXN Roll-Top Backpack.** Show front, side and back together as three views of one product.
- **Graphic Tees.** Preserve Last Call, Stealing Beer Since Always, Desert to Deep Water, Baja Dweller, Lay Days and Support Your Local Watering Hole in that order.
- **The Original Collection.** Signature Flat-Bill Hat, MAXXN Gear Bag, MAXXN Hoodie, The Boys Are Back in Town, Coastal Graphic Tee, Sink ’Em & Drink ’Em. The filename `shirt1.webp` is the gear bag.
- **Gallery interaction.** All 17 tiles open larger views. Use full-image containment, touch-friendly buttons, descriptive alt text, a labeled dialog, keyboard close and focus return. The hat selector belongs only to the hat. Preserve the original links as a fallback. These are preview products. Avoid adding prices, inventory or unsupported performance claims.

### 09 · Open Party — `#open-party`

Sell **individual spots**. Link groups to Private Charters. Show the launch offer, possible fuel surcharge and preview status before the schedule. Seed one overnight on each of the 31 May 2027 dates, IDs `20270501` through `20270531`, 20 maximum and initially 20 open, $199 each. May 31 returns June 1. Times are TBA. These are sample dates, not confirmed operations. Target tuna, yellowtail, dorado and other offshore species only where appropriate to the actual trip.

**Season schedule.** The default preview contains 96 departures. Use All Dates and May through October buttons alongside the date and duration filters so guests can skip directly to later trips. Selecting a month keeps the duration filter. The first regular departure is June 2, after the May 31 trip returns.

| June–October rotation | Departures | Price per angler | Capacity | Return |
|---|---:|---:|---:|---|
| Tuesday · Coronado Islands full day | 21 | $275 | 25 | Same day |
| Wednesday · Offshore overnight | 22 | $400 | 20 | Thursday |
| Alternate Fridays from June 4 · San Clemente Island 1.5 day | 11 | $600 | 20 | Sunday |
| Alternate Fridays from June 11 · Freelance 2 day | 11 | $800 | 18 | Sunday |

There are 13 proposed sailings in each month from June through October. The weekly rotation is a proposed implementation of the owner’s requested mix. Confirm actual sailing times before taking deposits. For Coronado Islands, confirm Mexican travel documents, permits and destination rules. San Clemente Island access depends on closures and conditions. Freelance means the captain selects the grounds using current conditions and fishing reports. The demo stores dates without times. Do not infer elapsed hours from calendar dates alone.


- Filter by inclusive departure dates and duration. Include Clear Filters. Sort by departure, group by day and distinguish invalid ranges, no matching trips and no released schedule.
- Each row needs trip name, description, status, departure and return, ticket price, open/max, species, destination, notes when available and a booking action. Display Pacific time. Use `America/Los_Angeles` for live scheduling regardless of the visitor’s device.
- Available and Going for Sure allow selection when space remains. Sold Out, zero spots, Cancelled and unpublished trips block checkout, including direct links. Keep the undated illustration separate from live inventory.
- After May, retire the special in both locations and display the next approved schedule. Never roll the promotion forward automatically.

### 10 · Private Charters — `#charters`

Sell exclusive use to families, friends, fishing clubs and companies. Show the vessel, deposit terms, duration, **total for the entire boat**, maximum guests and Select action. Explain pending date availability, possible fuel surcharges, optional meals and the first six experience benefits. The regular per-person column below explains how the owner’s earlier rates align with the version 23 totals. Only the four regular trip types shown in the June–October rotation have regular open-party dates in this preview.

| Duration | Max anglers | Regular per-person reference | Full charter | Checkout index |
|---|---:|---:|---:|---:|
| Half day | 30 | $100 | $3,000 | 0 |
| 3/4 day | 30 | $175 | $5,250 | 1 |
| Full day | 25 | $275 | $6,875 | 2 |
| Overnight | 20 | $400 | $8,000 | 3 |
| 1.5 day | 20 | $600 | $12,000 | 4 |
| 2 day | 18 | $800 | $14,400 | 5 |
| 2.5 day | 18 | $1,000 | $18,000 | 6 |

The $199 May rate applies only to the promoted individual overnight seats. Keep the $8,000 private overnight price fixed regardless of group size within the limit.

### 11 · Checkout — `#checkout/<trip-id>` and `#charter-checkout/<index>`

Show a clear preview notice, trip summary, guest count, name, email, optional meal interest with pricing pending, special requests, a policy link and required acknowledgment. Individual checkout uses the selected departure and return. Charter checkout lets guests change duration and enter a preferred date. Recalculate the maximum group size when duration changes. A preferred date needs availability confirmation.

| Test case | Total | 50% at booking | 50% automatic charge 24 hours before departure |
|---|---:|---:|---:|
| One May ticket | $199.00 | $99.50 | $99.50 |
| Three May tickets | $597.00 | $298.50 | $298.50 |
| Private overnight for 12 | $8,000.00 | $4,000.00 | $4,000.00 |

Keep the running summary visible. These examples exclude unpriced meal plans and fuel fees. In the demo, Review Demo Reservation only shows a message. The route `#checkout` with no ID is illustrative. Disable undated booking in production. Never show a booking confirmation without a successful inventory reservation and payment record.

### 12 · Fish Counts & Fishing Reports — `#reports`

Use the bird, a coming-soon message and View Fishing Schedule while there are no verified catches. Once operating, publish real trip date, angler count, counts by species and captain’s report. Include only approved trip photos. Keep sample dashboard figures out of the reporting feed.

### 13 · Frequently Asked Questions — `#faq`

Preserve the 17 expandable questions from `faqs` in `app.js`. Group the answers for quick reading on a phone. Link to policies and contact.

- **Preparation.** Tackle, sunscreen, sunglasses, layers, non-slip footwear, ID and medication. Rod and reel rentals through H&M Landing. Licenses and permits purchased separately. Passport requirements depend on destination.
- **Onboard.** Fresh bedding, pillows and shower towels, plus a personal kit with one toothbrush, toothpaste, body wash and shampoo per guest. Meals and drinks available for purchase. Cleaning charged per fish. Hold capacity listed as 2,000 lb.
- **Arrival and conduct.** Parking at H&M Landing. Arrive at least 30 minutes early. Beginners welcome. Minimum age pending. Outside food, beverages and alcohol prohibited. Contact the crew about medical or dietary needs. Beer for legal-age guests. Smoking and vaping outside only under crew instructions.
- **Costs and changes.** Cover possible fuel charges, planned cash and major card acceptance and 72-hour cancellation notice. Keep pending terms clear and consistent with checkout.

### 14 · Booking & Cancellation Policies — `#policies`

Use six blocks covering payment, check-in, customer cancellations, weather/mechanical cancellations, extra fees and guest responsibilities. State the 50/50 schedule and 30-minute arrival minimum. A 72-hour notice requirement alone does not determine a refund. Have the owner finalize refund amounts, deposit forfeiture, rescheduling and vessel cancellation remedies. The captain decides whether conditions are safe. Show all applicable charges and terms before taking payment.

### 15 · Contact & Directions — `#contact`

Use the boat rendering and H&M Landing, San Diego, California. Keep the [directions link](https://www.google.com/maps/search/?api=1&query=H%26M+Landing+San+Diego+California), parking guidance and 30-minute arrival reminder. Verify the exact check-in point, phone, email and social profiles before adding them. Avoid legacy contact information. Verify the final domain and its certificate before promoting RenegadeSportfishing.com.

## Owner operations

### 16 · Dashboard — `#admin`

Show published demo trips, draft trips and zero actual payments. `admin.webp` illustrates the desired layout. Its numbers are fictional. Preserve navigation to Operations, Master Calendar and Create Open Party Trip. Planned modules cover charter management, passenger manifests, payments and deposits, fish counts, galley and meal plans, promotions, financial reporting and crew permissions. Treat those cards as a roadmap. Require authenticated roles and server-side checks before connecting private data.

### 17 · Master Trip Calendar — `#calendar`

Start in May 2027 with Sunday-first weeks, previous/next month controls, trip names on departure days and draft labels. The grid renders from data. `calendar.webp` is a separate visual reference. For live operations show multi-day occupancy, turnover, maintenance and charter holds on a single vessel schedule. A daily series of overnights needs real return and turnaround times before sale.

### 18 · Create & Manage Open Party Trips — `#create-trip`

Collect name, duration, departure and return, ticket price, capacity, open spots (blank means full capacity available), status, target species, destination, description and notes. Permit draft save, demo publish, publish from draft and delete. Reject excess spots, returns before or at departure and overlapping trips. The current local demo uses `renegade-demo-trips-v3` with migration from `renegade-demo-trips-v2` and the earlier `renegade-demo-trips`. A change affects only that browser. Do not use this storage for real customers.

### Implementation notes for the developer

- The static host serves `dist/`. The HTML contains the sticky header, navigation, main content container, footer and live status message. `render()` reads the hash, resolves the page and optional ID, renders the content and binds page-specific behavior. Unknown paths fall back to Home. The two checkout modes are handled separately. Keep direct links and browser history working.
- The shared `features`, `faqs` and `wifiNotice` control recurring copy. `rates` holds full-vessel amounts and capacities. `launchTrips` sets the $199 exception. `addSailing()` currently divides the charter price by capacity to derive regular tickets. Separate these fields for production so a change in charter price cannot silently change ticket prices.
- `schedule()` groups released departures and `tripRow()` handles availability. `updateBalance()` calculates the visible split. `renderCalendar()` shows departure days only. Use persistent trip IDs for real reservations. Index-based charter links become ambiguous if the rate array is reordered.
- `maxxnGallery()`, `capPhotos` and `bindMaxxn()` control gallery ordering, hat views and the image dialog. `whereItStarted()` contains the tribute. Keep it separate from `story()`. Escape dynamic content and validate all guest or staff input on the server.
- Browser-local storage can vary when opening a local file. Serve the folder on localhost to test the demo admin tools. The preview contains no customer database, live payment integration, production credentials or real booking records.

## Recommended production work

These are implementation recommendations for the live service. The ZIP preserves the existing demo.

1. **Confirm operations.** Approve sailing times, capacities, turnaround, landing arrangements, onboard amenities, contact information and policies. Decide how to handle bookings within 24 hours of departure, missed payments, refunds and fuel adjustments. Confirm minimum age, menus, meal prices and accepted payment methods.
2. **Prevent double bookings.** Use one shared schedule for charters and open-party trips. Track vessel occupancy separately from seats. Hold inventory temporarily during checkout, expire abandoned holds, and enforce capacity and time conflicts on the server. A charter blocks the whole vessel. Recheck price and availability before charging.
3. **Collect payments safely.** Use a payment provider’s hosted fields and saved payment tokens. Obtain consent for the later charge. Calculate in cents, store the exact balance, schedule it 24 hours before sailing and prevent duplicate processing on retries. Reconcile verified payment events. Provide receipts, failure alerts and a support path. Never store raw card numbers.
4. **Protect the operation.** Restrict manifests and financial data by role, record administrative changes and back up reservations. Keep the demo separate. A hidden link alone offers no protection. For booked sailings use a cancellation and notification workflow instead of deleting records.
5. **Keep content maintainable.** Use one controlled source for launch dates, prices, capacities and terms across all pages. Keep marketing imagery separate from guest data. Add page-specific titles, descriptions and share previews if moving to standalone URLs. Preserve the hash links from the reference.

## Acceptance checks before handoff

- [ ] Verify `SHA256SUMS` from the extracted folder with `sha256sum -c SHA256SUMS`. Compare the header, hero, portraits, products and interiors to the reference. No missing images, clipped faces, substituted lettering, stern shadow or audio.
- [ ] Check at 375, 390, 768, 1024 and 1440px. Test touch, keyboard, visible focus, menu state, contrast, FAQ expansion, back navigation and direct links. The price, both trip paths and all form labels must remain readable.
- [ ] In a fresh preview, verify all 31 May departures and 65 regular departures, the June 1 return, filters, empty results, sold-out/cancelled blocking and all three checkout calculations. Verify that demo review sends nothing.
- [ ] Check that Where It Started alone displays the family photo and tribute. Confirm the named crew, all four Wi-Fi notices, the windbreaker name and the three black-background hat views. Check all 17 gallery tiles, including the enlarged views.
- [ ] Test a draft in November 2027 after the example season, publish it, confirm it appears on the local schedule and calendar, then remove the test trip. Confirm another browser does not inherit demo changes.
- [ ] Before live sales, test two buyers competing for the last seat, charter overlap, payment retries, cancellation and balance failure in a sandbox. Confirm unauthorized visitors cannot view private records. Do not remove preview warnings until real operations pass these checks.
