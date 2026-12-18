# Sitemap and page wireframes

**Dec 17, evening: superseded for structure.** The site now follows Version 23's page list and section order (Casey: "copy this site … just better"). The map in force is `../DESIGN-DECISIONS.md` §0b and `12-v23-content.md`; `/trips/` became `/open-party/` and `/charters/` (the old address and its anchors still answer). What follows is the Dec 14 plan, kept for the record.

## Sitemap

Launch (v1):
```
/                 Home: hero, 01 Trips, 02 The Renegade, 03 Trip Info, footer
/trips/           Full schedule (FareHarbor) + Private Charter rates
/renegade/        The vessel: photo, spec list, amenities
/info/            Trip Info: what to bring, passports & permits, licenses, galley, check-in, parking, weather & cancellations, FAQ
/privacy/         Privacy policy (California, CalOPPA)
/accessibility/   Accessibility statement and contact
/404              Designed not-found page
```
Redirect `/boat/` → `/renegade/` (301) in case the old name was ever shared.

Later (each is one new page plus one menu item; order and limits in 08-interaction-and-navigation §1):
```
/charters/        Private charter and group page if demand appears
/reports/         Fish reports (link out first; native later only if it updates itself)
/crew/            Captain and crew (photo + one line each), under The Renegade
/gallery/         Catch photos, under The Renegade
/gift-cards/      FareHarbor gift card item, one button
/contact/         Phone, email, map, hours
```
Rule for any future page: it may not need regular site edits. Anything that changes weekly must come from FareHarbor or another live source.

Menu (desktop header): logo · Trips · The Renegade · Trip Info · **Book Online**. Phone: logo · **Book** · Menu. Menu links open pages; the home sections are previews that end in a link to their page (08 §1).

## Premium pass (Dec 14 2026; wins over anything below that disagrees)

The stills in `../mockup/` are the reference: `01-home-desktop.png`, `02-home-phone.png`, `03-trips-desktop.png`, `04-trips-phone.png`, `05-hero-desktop.png`, `06-menu-phone.png` (scrolled header and open phone menu). Treatments are in 02-design-system §5, wording in §7 and §9, the word budget in §8, motion and navigation in 08.
- **Every page** shares one shell: header over a photo or scenic band, serif title, hairline lists, the ink-band footer with the logo and "Built on Good Times".
- **Home:** hero (the Renegade cruising, whole vessel in view and fixed in frame, San Diego faint on the horizon; zones per video-spec.md) → 01 Trips (toggle, May card, Charter Rates list) → 02 The Renegade (full-bleed photo, *Founded on Old Testament Values*, stat strip) → 03 Trip Info (label grid, first row open) → footer.
- **Trips:** scenic band with eyebrow and big title → toggle and month → date rows (day, date, trip, targets, spots left, price, Book or Join Wait List) → Private Charter on an ink band (title, line, Book a Charter, Charter Rates) → three steps → footer.
- **The Renegade:** scenic band → *Founded on Old Testament Values* → one full-bleed photo → spec list as hairline rows → amenity words → footer.
- **Trip Info:** scenic band → five groups of hairline accordion rows (copy in 09-trip-info-copy.md) → Getting Here (map image, parking) → footer.

## Global elements

- **Header:** always visible. Transparent over the hero with a top scrim, solid ink after 80 px of scroll. 64 px phone, 72 px desktop. Logo left (home). Book button always in the header on both sizes. No separate phone book bar. Full spec: 08 §1.
- **Phone menu:** full-screen overlay (still 06). Spec: 08 §1.
- **Footer:** as in 02 §7, on every page, with Book Online, Directions, Instagram, Privacy, Accessibility.
- **Booking popup:** FareHarbor Lightframe opens over the page; on some phones FareHarbor sends people to its hosted page instead, which is fine.

## Home (phone 390×844 first)

```
┌──────────────────────────┐
│ [logo]   [BOOK]   Menu   │  header over video
│                          │
│  ~ Point Loma · skyline ~│  faint coast band, 29–34%
│                          │
│      R E N E G A D E     │  whole vessel cruising, fixed in frame;
│   bow wave · wake · spray│  name safe zone 44–54%
│                          │
│  OFFSHORE FROM SAN DIEGO │  68–92% zone, bottom scrim
│  [  BOOK A TRIP  ]       │
│  May · Overnight · $199  │  chip
│ ⏸ Sunrise · Water · Swell│  pause button + readout
└──────────────────────────┘
01 TRIPS
[Open Party | Private Charter]
┌ May · Open Party · Overnight · $199 ┐
Charter Rates: Half Day … 2.5 Day ─ Max anglers ─ Rate ─ Book
Charter details →
02 THE RENEGADE
 Founded on Old Testament Values
 60 FT · 20 BUNKS · 11 KN · 3-WELL · 2-TON   stat strip (2 rows on phone)
 See inside →
03 TRIP INFO
 What to Bring        +
 Passports & Permits  +
 …6 rows
FOOTER
```

Desktop (1440×900): same order. Hero headline and button sit left (x 4–36%), the name on the hull sits right (x 48–78%), the San Diego coast band runs along the left horizon. Trips: card left, Charter Rates list right. The Renegade: full-bleed band with stats along the bottom. Trip Info: 3 columns of rows.

The hero concept is fixed by `../video-spec.md`: the vessel cruising, fixed in frame (tracking shot), moving water, bow wave and wake, no people and no casting, San Diego's outline about 7–8 miles off.

## Trips (/trips/)

```
TRIPS
[Open Party | Private Charter]      ← toggle swaps the panel, keeps URL hash (#open / #charter)
Open Party panel:
  FareHarbor schedule for the Open Party flow (see 03-booking for the 3 display options)
Private Charter panel:
  Charter Rates: Trip | Max anglers | Rate | [Book]
  One line on what's extra (permits, licenses, tip) → link to /info/
```

## The Renegade (/renegade/)

```
Hero still (real photo of the vessel, once Renegade livery is done; until then the best Daiwa Pacific photo)
Gallery: 6–12 photos, swipe on phone, tap to enlarge (native <dialog>), keyboard arrows on desktop
Spec list: Length 60 ft · Beam 18 ft · Bunks 20 · Licensed for 44 · Cruise 11 kn · Fish hold 2-ton refrigerated · Bait tank 3 wells · Galley · Heads 2 · Shower 1 · A/C · Electronics (Furuno)
Amenities: Bedding · Pillows · Towels · Hygiene kit · Raffles every trip  [owner to confirm]
```

## Trip Info (/info/)

Native `<details>` rows, grouped: Before you book (Fishing Licenses, Passports & Permits, Weather & Cancellations, deposits) · On the boat (Galley, What to Bring, not allowed, Rental Gear, Seasickness, Kids) · After (Fish Processing, Tipping). Plus Getting here: address, static map image (not a Google Maps iframe; link out to Maps), Parking line from 02 §7, Check-In time.

## 404

Full-screen still of the night scene, "Wrong spot.", Book a Trip button.
