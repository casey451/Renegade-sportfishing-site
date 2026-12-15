# Real-device test (05 tasks 14 and 15)

Written Dec 14, 2026. Everything that can be measured in headless Chrome has been (notes.md, Dec 14, "Performance pass and accessibility audit"). This is what only a real phone can show. About 30 minutes per phone.

## Phones
1. **iPhone, Safari** (any iPhone from the last five years). Do the whole list twice: once normally, once with **Low Power Mode on** (Settings > Battery > Low Power Mode).
2. **A mid-range Android, Chrome** (a Moto G, Galaxy A-series or Pixel "a" phone). Once.

Use the preview link Claude Code gives you (a `*.workers.dev` address) or the live site. Wi-Fi off, on cell data, for the first visit.

## How to report
For each step write **OK** or what you saw, with a screen recording if something looks wrong (iPhone: Control Center > Screen Recording; Android: Quick Settings > Screen record). Note the phone model and whether Low Power Mode was on.

## The steps

### A. First look (home)
1. Open the home page. The boat picture should be there at once, with no blank or grey flash and no text jumping when the fonts arrive.
2. Scroll from the top to the very bottom slowly, then fast, three times. Anything that stutters, jumps or flickers: note where.
3. **Section 02, The Renegade** (the bow photo that holds while the title and numbers slide over it). Scroll through it slowly while Safari's address bar grows and shrinks. The photo must not jump, gap at the top or bottom, or snap when the bar moves. *(open risk: held sections with Safari's address bar)*
4. **Section 01, Trips**: the thin brass lines under each charter row should draw in, each a different length. In Safari, check every row has its line and the lines sit under their own row, not piled at the top of the table. *(open risk: table-row brass lines in Safari)*
5. At the very top and very bottom, pull past the end of the page (overscroll). Note any coloured strip (a lighter navy band) that shows under the dark footer or above the header. *(open risk: iOS overscroll strip)*

### B. Menu and pages
6. Tap **Menu**. It opens over the whole screen at once. Tap Close. Open it again and tap **Trips**.
7. Moving between pages, the page should cross-fade softly with the header staying still. Note if the first change of page in a fresh tab simply jumps (known Chrome quirk) or if Safari shows a flash. *(open risk: view-transition cross-fade)*
8. **/trips/**: tap **Private Charter**, then **Open Party**, several times. The cream pill slides, the list changes, the page does not jump. The words "Private Charter" sit fully inside the pill on your phone (they were too wide on 375-wide phones; fixed Dec 14, check it).
9. **/info/**: open and close several rows. While scrolling, the small section names stay at the top under the header, never hidden behind it. *(open risk: sticky labels)*
10. **/renegade/**: scroll through the specification photo that stays in place while the specs pass. Same check as step 3 with the address bar. *(open risk: sticky/held sections)*
11. If the photo gallery is on /renegade/ (only once Jimmy's photos are in): swipe the row of photos sideways. It should glide and stop on a photo, never fight the page's own up-and-down scroll. Tap a photo: it opens large; swipe or use the arrows; close. *(open risk: gallery swipe)*

### C. Booking page
12. Open a booking page (Claude Code will give a test link while booking is not live). Tap **+** and **−** beside Anglers: the number changes at once, the total follows. The buttons are easy to hit with a thumb. *(open risk: the stepper in Safari)*
13. Tap the **terms checkbox**: a clear tick appears; tap again to clear it. Tap the words next to it: that also ticks it. *(open risk: the custom checkbox in Safari)*
14. Tap **Continue to payment** with the form empty: the phone should show what is missing, without the page jumping under the header.

### D. Settings
15. **Reduce Motion on** (iPhone: Settings > Accessibility > Motion > Reduce Motion; Android: Settings > Accessibility > Remove animations). Reload the home page and scroll every page: nothing slides or fades, nothing is missing, all text is there.
16. **Larger text**: iPhone Settings > Display & Brightness > Text Size to the largest, or Safari's "aA" > zoom 200%. Nothing should be cut off, and there should be no sideways scrolling.
17. **VoiceOver** (iPhone: Settings > Accessibility > VoiceOver, or triple-click the side button if set up). Swipe right through the home page: you should hear "Skip to content", the logo "Renegade Sportfishing", Book, Menu, the headline, Book a Trip, the trip card, each charter's "Book Half Day charter" and so on. Nothing should read twice, and decorative numbers (01, 02) should not be read. Open the menu with a double-tap; swipe: you stay inside the menu. On Android use TalkBack the same way.

## Open real-device risks, already logged
| Risk | Where | Logged |
|---|---|---|
| Held/sticky photo jumps or gaps while Safari's address bar moves | home 02, /renegade/ specs, /info/ sticky labels | notes.md Dec 14 (task 9, 13) |
| Brass lines on table rows (`position: relative` on `<tr>`) in Safari | home 01, /trips/ charter rates | DESIGN-DECISIONS §4.1 kit notes; notes.md Dec 14 |
| Anglers stepper and custom checkbox in Safari | /book/ | notes.md Dec 14 (task 13) |
| Gallery swipe fighting vertical scroll | /renegade/ gallery (when real photos arrive) | notes.md Dec 14 |
| Navy strip under the ink footer on iOS overscroll | every page | notes.md Dec 14 |
| Page cross-fade skipped on first navigation, or a flash in Safari | every page change | notes.md Dec 14 |
| 60 fps scrolling on a real GPU (headless Chrome draws in software) | every page | DESIGN-DECISIONS §7 |
