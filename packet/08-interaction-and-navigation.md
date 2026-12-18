# Interaction and navigation spec

Added Dec 14 2026 at Casey's request: the **whole site, every page and section,** should feel alive and interactive as you scroll (phones first; see §3b), never lag, and have one standard menu that works now and as pages are added. Reference stills: `../mockup/06-menu-phone.png` (scrolled header and open menu), `01`–`04` for the closed header.

Build split (see 05-model-assignments): **Fable** designs and writes the motion system (§3–§5); **Opus** builds the header and menu (§1–§2) and runs the performance pass (§6).

---

## 1. Navigation

**Dec 17, evening (Casey: "copy this site"): the menu is Version 23's.** The Experience · The Boat · Open Party · Private Charters · Fish Counts · The Crew · MAXXN · Contact, then **Book Now** (opens `/open-party/` until booking is live). Eight items on one line from 1240 px; under that the bar is logo · Music · Book Now · Menu. No More. The phone and tablet menu lists the eight, numbered, then Our Story, Where It Started, Galley, Innovation, Trip Info, FAQ and Policies two across. The header is solid black from the top. Everything else in this section (always visible, active page, the menu's behaviour, anchors, focus, skip link) stands; the table and the "five items, then More" rule below are the Dec 14 plan.

### What the menu holds
| When | Items, in order | Book |
|---|---|---|
| Launch | Trips · The Renegade · Trip Info | **Book Online** (desktop button) / **Book** (phone button) |
| Later (add one at a time) | Trips · Charters · Fish Reports · The Renegade (Crew, Gallery under it) · Trip Info · Gift Cards · Contact | same |

- Each item opens its own page: `/trips/`, `/renegade/`, `/info/`. The home page's sections 01–03 are short previews of those pages, and each ends with a link to its page. People expect menu links to load pages, not to jump down the current one (NN/g, https://www.nngroup.com/articles/in-page-links/), and a page-based menu grows to new pages without changing how it works.
- Desktop shows at most 5 items plus Book; past that, the last items go under **More**.
- Footer on every page repeats: Book Online · Directions · Instagram · Privacy · Accessibility (FareHarbor recommends a book link in the footer of every page: https://help.fareharbor.com/website/integrations/integration-best-practices).

### Header
- **Desktop (72 px):** logo (links home) · nav items · **Book Online** brass button, far right.
- **Phone (64 px):** logo · **Book** brass button · **Menu** (two-line icon with the visible word "Menu"; unlabeled hamburgers get missed: https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/).
- **Always visible.** It sits transparent over the hero or scenic band with a dark top scrim behind it (text contrast 4.5:1 over the brightest video frame), and turns solid ink at 92% opacity after 80 px of scroll. No hide-on-scroll: Book must be one tap away on every screen, and one fixed bar is enough. **This replaces the earlier phone sticky book bar** (two fixed bars waste a phone screen).
- A 2 px brass reading-progress line runs along the header's bottom edge on long pages (§4).
- **Active page:** `aria-current="page"` plus a 2 px brass underline under the item (desktop) or a short brass bar under it (menu). Home has no active item.
- Book is a real link to the FareHarbor hosted page (`href`), upgraded to the Lightframe popup by script; on some phones FareHarbor opens its full page instead, which is fine (https://help.fareharbor.com/website/integrations/lightframe).

### Phone menu (full screen)
- Contents, top to bottom: header row (logo · Book · ✕ Close) · numbered items in the serif (01 Trips, 02 The Renegade, 03 Trip Info) · **Book a Trip** full-width brass button · **Call** (`tel:`) and **Directions** (Apple/Google Maps link to H&M Landing) side by side · address line · *Founded on Old Testament Values*.
- Behavior (W3C APG disclosure pattern; https://web.dev/articles/website-navigation):
  - The Menu button has `aria-expanded` and `aria-controls`; its label switches to "Close".
  - On open: everything outside the menu gets `inert`; focus moves to the first item; page scroll locks with `overflow:hidden` on `<html>` plus `scrollbar-gutter: stable` (no layout shift).
  - Escape, the Close button, or choosing an item closes it; focus returns to the Menu button.
  - Closed menu is `display:none` (not just transparent), so it can't be tabbed into.
  - Targets at least 44×44 px.
- Motion: overlay fades in 200 ms; items rise 12 px and fade in, 40 ms apart; close is a 150 ms fade. Reduced motion: instant.

### Anchors, focus and skip link
- `scroll-padding-top` on `<html>` equals the header height, so anything scrolled to or focused is never hidden under the header (WCAG 2.2 SC 2.4.11, technique C43: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- "Skip to content" link is the first focusable element.
- On the long /info/ page only, a small sticky "On this page" list can highlight the current group (IntersectionObserver). Nowhere else.

---

## 2. Rules for what moves

- **Imagery and decoration may be tied to scroll** (scrubbed). **Text never is**: text appears once, when it enters, and is never left half-faded (NN/g found animated text plus altered scrolling the worst combination: https://www.nngroup.com/articles/scrolljacking-101/).
- Scrolling stays native: no smooth-scroll library (no Lenis), no scroll-jacking, no pinned sequences longer than one screen, no horizontal-scroll sections (https://thoughtworks.com/radar/languages-and-frameworks/lenis).
- Taps answer at once: a 100–150 ms press state; never make someone wait for an animation (Apple HIG Motion: https://developer.apple.com/design/human-interface-guidelines/motion).
- One easing everywhere: `cubic-bezier(0.22, 1, 0.36, 1)`.

---

## 3. Per section

| Section | What the visitor feels | How (technique) | Fallback |
|---|---|---|---|
| **Hero** (Dec 17, evening: the picture is in its own panel beside or above the copy; `pull-back` and `veil` run on that panel, the copy does not move) | As you scroll away, the camera seems to pull back: the video eases from 1.06 to 1.0 scale while the headline drifts up at half speed and fades. The boat stays fixed in frame as in the video. | CSS `animation-timeline: scroll(root)` over the first `100svh`; `transform` and `opacity` only. Video pauses when off screen (IntersectionObserver). Visible pause button (WCAG 2.2.2). | No support or reduced motion: static hero. Low Power Mode blocks autoplay and can't be detected; if `play()` rejects or `playing` never fires, the poster stays (poster is the LCP image). |
| **01 Trips** | Rows slide up into place one after another; the Open Party / Private Charter toggle cross-fades the list. Book buttons press in. | IntersectionObserver adds `.in` once; CSS transition with `transition-delay: calc(var(--i) * 40ms)`. Toggle uses same-document `document.startViewTransition()` (Baseline: https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available). | No View Transitions: the list swaps instantly. |
| **02 The Renegade** | The vessel photo holds in place while the slogan and stat strip slide over it; the photo reveals from a slow scale inside its frame; numbers (60 ft, 20 bunks, 11 kn, 3-well, 2-ton) count up once. | Photo `position: sticky` (no JS), short pin on phones. Masked reveal: `overflow:hidden` wrapper, inner image animates `scale`/`translate` on `view()` timeline. Do **not** animate `clip-path` (Safari performance: https://www.awwwards.com/how-seacat-defined-a-turning-point-for-studiogusto.html). Count-up ~800 ms on intersect with `font-variant-numeric: tabular-nums`; final values are in the HTML. | Reduced motion: final numbers, no reveal. |
| **03 Trip Info** | Rows open smoothly to their one-line answer. | Native `<details>`/`<summary>`; height animation via `interpolate-size` / `::details-content` as progressive enhancement (Safari support unverified). | Row opens instantly. |
| **Footer** | A quiet fade-up of the logo and slogan. | Same IntersectionObserver reveal. | Static. |
| **Site-wide** | A thin brass line in the header fills as you read; the page's tone shifts gently between sections; page-to-page moves cross-fade. | Progress line: `scaleX` on `scroll(root)` (runs off the main thread in Chrome: https://developer.chrome.com/blog/scroll-animation-performance-case-study). Section tone: cross-fade a fixed layer's `opacity`, never animate `background-color`. Page moves: `@view-transition { navigation: auto; }` inside `prefers-reduced-motion: no-preference` (https://developer.chrome.com/docs/web-platform/view-transitions/cross-document). | Older browsers: normal page loads, no progress line. |

Touch feedback on every button and row: `:active { transform: scale(.97); opacity: .85 }`, 100–150 ms. iOS Safari needs one empty passive `touchstart` listener on `document` for `:active` to fire (https://web.dev/articles/add-touch-to-your-site). Set `-webkit-tap-highlight-color: transparent` only where this press state replaces it. No vibration (`navigator.vibrate` does nothing on iPhone).

Seagull shadows: as in `../video-spec.md` §12 (separate overlay, sunny daytime scenes only).

Do not use Astro's `<ClientRouter />`: it turns the site into a single-page app and Astro itself says native view transitions are replacing it (https://docs.astro.build/en/guides/view-transitions/).

---

## 3b. The whole site, every page (Casey, Dec 14 evening)

Casey wants **the whole experience interactive as you scroll**: every section of every page, not only the home page. The table in §3 is the home page and a starting point. **Fable designs the scroll experience across the whole site** (in Gate A, written into `DESIGN-DECISIONS.md`) and builds it (05 tasks 4b, 9, 13).

- **Every page has its own scroll story**, built from the same system so the site feels like one piece. Starting ideas for Fable to keep, change or replace:
  - **/trips/:** each trip length reveals as you reach it; the Open Party / Private Charter switch slides the list; dated rows step in one after another; the length of each trip shown as a line that draws from dock to return.
  - **/renegade/:** the vessel photo stays in place while facts, amenities and the gallery move past it; gallery images ease up from a slight scale as they enter; numbers count up once.
  - **/info/:** each group heading settles in as you reach it; rows open smoothly; the scene tone deepens gently from group to group.
  - **Privacy, Accessibility, 404:** quiet, but not dead: the same reveal and progress line, nothing more.
- **Something answers on every screen of scroll**, so no stretch of any page feels static. But the rules in §2 still hold: text appears once and is never scrubbed, scrolling stays native, no scroll-jacking or long pinned sections.
- **No lag, on phones first.** Every effect follows §6. Test each page on the real iPhone (including Low Power Mode) and the mid-range Android. If an effect can't hold 60 fps there, simplify it; smooth beats busy.
- **Reduced motion:** every page still works and reads well with motion off.
- Code budget: the motion module may grow from 4 KB to **≤ 8 KB gzipped** if Fable needs it for the extra pages; the 30 KB total JS budget in 04 §2 does not change.

---

## 4. Browser support (checked Dec 14 2026)
- Scroll-driven animations: Chrome/Edge 115+, Safari and iOS 26+, Firefox 159+; iOS 18 and older need the fallback (https://caniuse.com/wf-scroll-driven-animations). Always wrap in `@supports (animation-timeline: scroll())`.
- Scroll-*triggered* animations (`animation-trigger`): Chrome only. Don't use.
- Cross-document view transitions: Chrome 126+, Safari/iOS 18.2+, Firefox 162+ (https://caniuse.com/cross-document-view-transitions).
- Not verified: whether Safari runs scroll-driven animations off the main thread; Safari support for `interpolate-size`.

---

## 5. Code budget
- All motion is CSS plus one hand-written module (IntersectionObserver reveals, count-up, menu, toggle): **≤ 4 KB gzipped** (up to 8 KB if §3b needs it), loaded `type="module"`, deferred. Counts toward the 30 KB JS budget in 04 §2.
- If a JS animation library is ever justified: Motion's mini `animate` (3.1 KB) or mini `scroll()` (6.4 KB). **Never GSAP + ScrollTrigger** (44 KB, over budget) (https://motion.dev/docs/feature-comparison).

---

## 6. Hard performance rules (fail review if broken)
1. Animate only `transform` and `opacity` (`filter` only for small elements). Never animate `top`, `left`, `width`, `height`, `background-color`, `border-radius` or `clip-path` (https://web.dev/articles/animations-guide).
2. No `scroll` event listeners for visual effects. If one is ever unavoidable: `{ passive: true }` and one `requestAnimationFrame` per frame.
3. `will-change` only on the few elements that move constantly (hero video wrapper, progress line), never blanket.
4. Every motion rule sits inside `@media (prefers-reduced-motion: no-preference)`. Under reduce: static content, hero on its poster, no view transitions, no seagulls.
5. Reveal start states use `transform` only, never space-changing properties, so CLS stays ≤ 0.05. Hero height in `svh` so the iOS address bar doesn't shift layout.
6. One video decoding at a time; pause anything off screen or in a hidden tab.
7. Tap handlers do almost nothing synchronously (toggle class, then let CSS work), keeping INP ≤ 200 ms (https://web.dev/articles/inp).
8. Targets: 60 fps scrolling on a mid-range Android and an iPhone in Low Power Mode; no long tasks over 50 ms during scroll in a Chrome performance trace (4× CPU slowdown).

### Test before handoff
- Real iPhone (Safari, Low Power Mode on and off) and a mid-range Android: scroll top to bottom three times, open and close the menu, flip the Trips toggle, open Trip Info rows.
- Chrome performance trace with 4× CPU throttle: no dropped frames during hero exit and section reveals.
- Keyboard only: skip link, menu open/close with Escape, focus return, nothing hidden under the header.
- Reduced motion on: everything readable and usable with no movement.
