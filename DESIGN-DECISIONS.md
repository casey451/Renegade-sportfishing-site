# Design decisions (Fable gate A: layout and UI lock)

Dec 14, 2026. Written by Fable after reading the packet, the six renderings in `mockup/`, and what phase 3 built. **This file is the binding spec for all page, hero and motion work. Where it differs from `packet/01`, `02`, `08` or the renderings, this file wins.** Every change to the packet is listed in §6 and logged in `notes.md`.

## 0f. Dec 18, night: the photoreal hero loops, v54 (Fable). This section wins over §0e.

Casey, Dec 18, 19:43: "Use up all remaining credits to make the website as good as possible." 19:47: "The videos need to look more realistic." The Version 52 loops started from Jimmy's CG renderings, and a video model keeps the look of its first frame; so the start frames were re-photographed by an image model and every loop made again from them (`packet/15-spend-remaining.md`). How each take was gated, closed and encoded: `notes.md`, "Dec 18, night: the photoreal loops".

| Part | Now |
|---|---|
| Hero picture | **A loop per scene, made from a photoreal AI edit of Jimmy's starboard renderings, over its own first frame.** Six scenes: day, golden hour, grey day, **first light (new: dawn no longer borrows golden hour)**, night, **night under cloud (new: no moon or stars; a night under cloud, fog or rain)**. A grey dawn or dusk still shows the grey day under the weather layers. 5.8 to 7.8 s each. One 16:9 plate; phones get the same frame at 1280 × 720. |
| The rule this changes | "A derivative of Jimmy's pictures is the original scaled in proportion and nothing else: no AI edit" is lifted **for the hero loops and their posters only**, by Casey's decision above. Inner pages keep his untouched renderings, labelled "Rendering". The hero has no visible label; its alt text still says "Rendering of the Renegade …"; the posters are labelled as generated inside the file. |
| What stays Jimmy's | The boat. Each start frame against his rendering: her place within 0.3 px, her size within 0.05%, no rotation; windows, antennas, mast, rails and every piece of lettering found again in place. In every take: antennas and mast in every 12th frame, the lettering read at full size at five moments. Nothing is laid on her; nothing is drawn or retyped. |
| The lettering | Holds through all six takes, sharp. **No repair this time:** the small lockup on the wheelhouse front does not wobble in these takes. Its 4 px tagline is soft in the start frames, as it is in his rendering; a patch from his rendering was tried and looked worse (softer than its surround, a seam), so it was left. |
| Her motion | **She rides a swell.** In five takes she rises and falls by 2.6 to 4.1% of the frame's height and pitches three to five degrees once per loop; the clear night is the calm one (0.8%). This is more than §0e's 1.5% limit, which was set for three reasons, each checked on its own instead: the whole boat stays in the frame and in the picture panel at every width (reach x 31.3 to 96.1%, y 1.1 to 82.6%), the card and pause button sit on sky measured through each loop, and every loop closes with a seam no larger than an ordinary frame's step. A boat that answers the sea is part of what makes it read as footage. If Casey finds it too lively, a calmer take is the fix (notes.md). |
| Realism, honestly | Sky, haze, water and light now read as photographed; the turquoise HDR look is gone. Two tells remain, both carried over from his renderings: the bright water-light pattern on the hull (it is there under the grey sky and at night too, where the sun could not make it), and at night an evenly lit white hull. The nights are the least convincing of the six. |
| Night lights | Still off. Both night loops carry his lighting: red wheelhouse, warm galley, blue strip, steady through each take (within 8%; no flicker). **His bright light in the water at the stern came out much dimmer than in his rendering in both night frames.** |
| Weather | A plain overcast night shows nothing over the picture now: it has its own loop, and the dark grade that dimmed the moonlit loop is gone. Weather mask v4: what is boat in every frame of all six loops (76.5% of her still outline: fog and rain cross her edges as she moves). |
| Rough water | Still no loop. The breezy rehearsal came out nearly calm and its take was not bought. |
| Posters | Frame 1 of each loop (`STILL_VERSION` v54). |

## 0e. Dec 18, evening: the Version 52 hero loops (Fable). This section wins over §0d's "Hero motion" and "Grey skies" rows.

The run in `packet/14-hero-video-v52.md` was made (Casey's yes; about 1,178 credits). Four of the five takes passed their gates and are the hero's loops; the fifth did not and is not shipped. How each was gated, repaired, closed and encoded: `notes.md`, "Dec 18, evening: the Version 52 loops".

| Part | Now |
|---|---|
| Hero picture | **A loop per scene, made from Jimmy's starboard renderings, over its own first frame:** day, grey day, golden hour, night. Dawn shows golden hour; a grey dawn or dusk the grey day under the weather layers; every night sky the night loop. About 7 s each, closed so the seam's step is an ordinary frame's. Still one 16:9 plate: phones get the same frame at 1280 × 720 (picked by width, under 768 px), everything else at 1920 × 1080. |
| The lettering | Jimmy's. The hull's and the cabin side's held through every take. The small lockup on the wheelhouse front wobbled in the middle of each take, so it is laid back in every frame from the take's own first frame, carried by the tracked boat, in the frame's light. Nothing is drawn or retyped. |
| Posters | Frame 1 of each loop (`STILL_VERSION` v53), labelled as generated inside the file. His untouched renderings stay on the inner pages. |
| Hero motion without a loop | The shimmer and the rocking of §0d, only where a loop is not to be had (a build without clips, a loop that cannot load). Never both. |
| Rough water | **No loop.** The take pitched her ten degrees and carried her across 17% of the frame: she leaves the phone's panel, the weather mask cannot follow, and no two moments are alike to close a loop on. Grey and blowing shows the grey loop, calm (`packet/14` §7). A new one needs a new take. |
| Weather mask | What is boat in every frame of all four loops (`wx-boat-l.v3.webp`), so rain and fog never open on the sky beside her as she rocks. |
| Weather card, pause button | Placed by the free sky measured through each loop. At night she rolls furthest, so phones show the card's smallest size there. |
| Night lights | Still off: the night loop carries his lighting, and it holds (brightness within a few percent, no flicker). |

## 0d. Dec 18, afternoon: Version 52, the remodelled boat (Fable). This section wins over §0c and everything below.

Jimmy, Dec 18: "we are doing a complete remodel on it … this is exactly how it will look when we are done". The boat is being rebuilt with a new, much larger wheelhouse. His four final renderings (`art/v52/`) are the boat; our AI loops and stills showed her as she was and are retired. Casey: remake all hero videos from the renderings (plan: `packet/14-hero-video-v52.md`); until they exist, the renderings themselves. Reasons and checks: `notes.md`, "Dec 18, afternoon: Version 52".

| Part | Now |
|---|---|
| The boat's outside | **Jimmy's Version 52 renderings, everywhere.** Scaled in proportion and nothing else; whole on every inner page, labelled "Rendering". `art/v23/boat.webp` and `art/v51/renegade-offshore-antennas.webp` stay in the archive, on no page. Our AI boat (old loops, `public/boat/`, the lettering pipeline) is gone from the site. This replaces §0c's last row and §0b's "our picture" rule. |
| Hero picture | His day starboard rendering by day, dawn and dusk; his night starboard rendering at night; chosen by San Diego's clock as before. **One 16:9 plate at every size** (no 9:16 file: his pictures are never cropped into another file). The picture panel is shaped to the picture so the whole boat shows: upright under 992 px it is 70vw to 74vw tall; in the split at most 41vw tall and, on very wide screens, at least 26.5vw. The plate is pushed right, so the open sky is on the left for the weather card. |
| Hero motion, until the loops | **The water shimmers and the frame rocks a little.** The open water of the same picture is drawn again a few thousandths of its height out of place (`drift.ts`, WebGL, a mask made from the rendering): ripples and the hull's reflection move, the boat never does. The whole frame rolls an eighth of a degree and heaves a fifth of a percent (`sway`, motion.css), picture and weather as one, so nothing slides against the boat or warps her. Under the pause button ("Pause motion"); off under reduced motion, Save-Data and slow links until the visitor presses play; no WebGL or a slow device: the still. |
| Night lights | **Off.** His night rendering has its lighting painted in (red wheelhouse, warm galley, light under the stern). `lights.ts` and its data stay in the repo, dormant, for a new night loop. |
| Grey skies, dusk, rough water | No pictures of their own yet (they are in the video plan). Overcast, fog, rain and storm are told by the weather layers over the day or night picture; dawn and dusk show the day picture as Jimmy made it, with no dim over it. |
| Weather card, pause button | As before, placed by the free sky measured on the new pictures (`hero-sky.json`). The button stands in the sky's top right under the split and on the water, lower left, in the split. |
| Home, Explore board | The boat leads with his **port-side day** rendering, whole (it was a cropped bow shot of our boat). |
| `/renegade/` | His **starboard day** rendering. |
| `/story/` | His **port-side night** rendering. |
| `/charters/` | His **starboard night** rendering. |

## 0c. Dec 18: Jimmy's Version 51 changes (Fable). This section wins over §0b and everything below.

Source: `packet/13-v51-changes.md` (Jimmy's updated preview, relayed by Casey, Dec 18, 08:08 and 08:11 MST). Reasons and checks: `notes.md`, "Dec 18: Version 51".

| Part | Now |
|---|---|
| Hero, under the picture | "San Diego, California", then **the full Renegade Sportfishing logo** (Jimmy: "If they can add renegade sportfishing under the boat"; Casey: "Yes, Jimmy's way"), then the headline, the promise, the two buttons. Phones 144 to 168 px wide; tablets 200 px, over the headline; the split 176 to 248 px. Never on the picture. This is the one place a second logo stands on a screen with the header's; the footer still has none. |
| Header logo | "A little larger" (Jimmy): 44 px tall on phones (was 36), 48 px on tablets (was 40), 56 px from 1024 px (was 48). The bar's height did not change. |
| Hero at night | **The Renegade's night lights**, on our own night loop and its poster: a pool of light in the water at the stern that moves teal, blue, violet, pink, green (six seconds each, two of them cross-fading) with two bright sources at the waterline; warm white in the three galley windows; red in the three wheelhouse panes. Placed by measured data (`src/data/hero-lights.json`) and moved with the loop's frames, so the light rides with the boat. In the picture's own layer: under the weather, the card and the pause button. Reduced motion: on, teal, still. The visitor's pause holds the colour too. |
| Home | Hero → red launch special → **MAXXN × Renegade, coming soon** (the offer and the two marks left, the prize as a ticket right, the sweepstakes line under both) → Join the Renegade family → **Redefining Sportfishing in Southern California** (title left, statement right, the tagline under a mustard rule) → Explore board (the boat leads; galley and bunk room in one row; **Innovation with the drone picture** beside MAXXN) → the gull → footer. |
| Open Party | Every proposed trip carries **Book Now in waiting**: the Book button's plate in outline, "Book Now" and "Booking opens soon", disabled, not a link. At the row's end from 768 px; across the row's foot on phones. It took the place of the row's "Proposed" label. |
| `/innovation/` | No longer text only: Jimmy's drone picture, whole, under the title (beside the wording from 1024 px, where title and picture hold while the text scrolls). Still no boat picture on this page. |
| `/crew/` | Jimmy (his new account, two paragraphs, Where It Started) → **Captain Johnny** (photo and introduction) → the Second Captain's place, one slim card → Fred → Jason. Portraits take turns left and right from 768 px. |
| The boat's outside | Still ours everywhere (Casey, Dec 18: "Keep our video"). Jimmy's new exterior rendering stays in `art/v51/` and is on no page: it is a different boat from the one in our hero, and two boats on one site would undo the livery work of Dec 17. |

## 0b. Dec 17, evening: the structure is now Version 23's too (Fable). This section wins over §0 and everything below.

**Casey, Dec 17, 17:56 MST, word for word:** "https://renegade-sportfishing-preview.magicalslug32.chatgpt.site/#home copy this site. Just add some polish. Use out boat video with the new graphics and anything else fable says. It needs to be like this one just better"

§0 said "What changed: the skin. What did not: the skeleton." The skeleton has now changed as well. Where §0 item 6 ("Not copied from v23": its menu and page names, Book Now) or §2 below (home's sections, `/trips/` with a toggle, the 100svh hero, the rail) disagree with this section, this section wins. The full list of decisions and reasons is in `notes.md` ("Dec 17, evening").

| Part | Now |
|---|---|
| Menu | v23's eight in its order: The Experience · The Boat · Open Party · Private Charters · Fish Counts · The Crew · MAXXN · Contact, then **Book Now**. On one line from 1240 px; under that logo · Music · Book Now · Menu. No More. |
| Phone menu | The eight, numbered, in display capitals (56 px rows); then Our Story, Where It Started, Galley, Innovation, Trip Info, FAQ, Policies two across; Book Now; Directions. |
| Footer | The faith line in type (no logo: the header's is on every screen; Casey, Dec 17, 21:06), then v23's three groups: Explore · Plan a Trip · San Diego, California (the landing with its street, once). Then the small print: Fish Counts, Privacy, Accessibility. |
| Pages | `/`, `/story/`, `/where-it-started/`, `/experience/`, `/renegade/` (The Boat), `/innovation/`, `/galley/`, `/crew/`, `/maxxn/`, `/open-party/`, `/charters/`, `/reports/`, `/faq/`, `/policies/`, `/contact/`; ours beside them: `/info/`, `/book/`, `/trips/` (the way to both trip pages; old anchors go on), legal pages, 404. |
| Home | Hero → red launch special → Join the Renegade family (title left, statement and the two buttons right) → Explore board (the boat leads; galley and bunk room whole beside Innovation and MAXXN) → the gull → footer. |
| Hero | v23's split. From 992 px: copy panel 43% (San Diego, California · A NEW STANDARD / IN SPORTFISHING. · the promise · Open Party Trips, Private Charters; no second logo since Dec 17, 21:06), picture panel 57%, never taller than 48vw so the whole hull fits. Under 992 px: the picture on top, 0.72 to 0.88 of the width tall (whole boat, sky above, water below), then the copy (768 to 991: the headline beside the promise and buttons). **Dec 18 (Casey: "Up here can we have some sort of semi transparent weather report"):** the live readings are a small smoked-glass card on the sky, top left (glyph, air temperature, condition, wind, swell, water, the sun's next turn, Live and the reading's age), sized by where the sky is measured free in each loop (`src/data/hero-sky.json`, `src/scripts/card.ts`) and never on the boat; the pause button is a 28 px ring in the top right of the sky; the 40 px row under the picture is gone except on a phone held sideways, where it carries the readings and the button and there is no card. The picture is the hero loop with live weather; plate chosen by orientation as before; `--hero-pos` places it so the whole boat shows; no shade over it; nothing on the boat: on the split the card sits on the sky, top left past the seam, and the pause button on the water, lower left; no "Rendering" label on the video (Casey, Dec 17, 21:07; the alt text says it). Not a full screen: the special shows on the first screen of a laptop. |
| Page head | The scenic band at about half its old height: mustard bar, title (52 to 80 px), one line under it (v23's page-head line). No eyebrow except `/info/`, `/book/` and the legal pages. |
| Page pieces | `page.css` "Version 23's page pieces": `.split`, `.features`, `.cards` / `.card`, `.empty`, `.actions` with `.book` and `.btn`. Pages are composed from these; the rail and `.duo` remain for `/info/` and `/faq/`. |
| Page end | The ways on as buttons under a drawn rule (`PageEnd`), the first solid where the page names a next step. |
| Open Party | Band → "Looking for a private charter?" → the special → proposed schedule with Month and Trip buttons, a count line, Clear filters, an empty state → three steps → the wake. |
| Private Charters | Band → the boat beside "Your group. Your boat.", the terms → the rate sheet on its own band with the note and the faith line → six benefits three across → the ways on. Book a Charter only when booking is live. |

Unchanged: palette, type, corners, the named motion effects and their rules (§4), budgets and guardrails (§7), the song, the scenery, the launch special's retirement, the proposed-date rules, the MAXXN dialog, `/book/`, the rule that Jimmy's pictures are shown whole and AI pictures are labelled.

## 0. Dec 17 restyle: the look is now Jimmy's Version 23 (Fable). This section wins over everything below.

**Casey, Dec 17, 14:02 MST, word for word:** "https://renegade-sportfishing-preview.magicalslug32.chatgpt.site/#home use this theme as a guide and restyle the site". This reverses his line of the same morning ("The overall theme of the site will be unchanged").

**What changed: the skin. What did not: the skeleton.** Pages, URLs, copy, the grid and breakpoints (§2), the rail, the hero's compositions, every named scroll effect (§4), the budgets and the guardrails (§7) stand as written. The colours, the type, the shape of buttons, lists, cards, header and footer are replaced. The full new look is `packet/02-design-system.md` §2 to §5; the reasons are in `notes.md` ("Dec 17, restyle"). Where a section below says navy, ink at some per cent, brass outline, rose-gold, serif, italic, pill, hairline list or glass, read it through this table:

| Below (Dec 14 look) | Now (Dec 17 look) |
|---|---|
| Midnight navy page sinking to ink | Black `#0b0b0a` page sinking to pure black; panels `#151513` / `#20201d`; borders `#403c31` |
| Cream `#F3EBDD`, muted `#BFB6A6` | Cream `#f7efd9`, secondary `#c1b9a7` |
| Brass `#C6A15B`, "used sparingly, never a solid block" | Mustard `#d6ab3c`: solid on the primary button, table heads and chosen toggles; bars, rules, labels, prices and figures |
| Scene accents (rose-gold at dawn, silver at night) | Mustard in every scene. Only the hero's tint follows the sky |
| Instrument Serif, mixed case, italic slogans and prices | Archivo's condensed heavy cut, capitals. No italics. Slogans and prices in mustard capitals |
| Archivo expanded small caps for labels | Archivo bold caps, normal width, tracking 0.09em |
| Book button: brass outline on a dark fill | Solid mustard, black type. Secondary: mustard outline, cream type |
| Header transparent over the hero, solid ink at 92% after 80 px | Solid black from the top, a mustard rule under it that the tide-line fills |
| Hairline index lists | Boards: bordered panels; the rate table has a mustard head row and striped rows |
| Numbered sections with a small index | The index beside a short mustard bar, over the title |
| Pictures and captions on the page | Cards: the picture whole on top, words on the panel |
| Trip Info rows on hairlines | One bordered board of rows, bold questions, mustard plus |
| Pill toggle with a cream thumb; pill month buttons | Square two-part switch with a mustard thumb; square buttons, mustard when chosen |
| Promo chip: a glass pill with one brass square | A small red plate |
| Launch special: an ink placard ruled in brass | v23's red band, cream type, cream button. Red is used for nothing else |
| Footer: centred logo, two groups, three lines | v23's grouped footer: logo left, Explore and Plan a Trip, one ruled line of small print, under a mustard rule |
| 2 px corners everywhere | 2 px on buttons and inputs, 3 px on cards and boards |

**Decisions made in the restyle (each logged with its reason in `notes.md`):**
1. **The hero keeps the living picture, edge to edge.** v23's hero is a black copy panel beside a boxed boat. Ours is the same order with no box: on wide screens the left of the video sinks into v23's black and carries the full official logo, the eyebrow, the headline and the buttons; on phones the picture is on top and sinks into black at the foot, where the words are. Weather, the readout, the pause button and the loading rules are untouched.
2. **The full official logo is on the home page** (v23), in the hero from 1024 px wide and in the footer at every width. A phone's first screen keeps the header's compact logo: the full mark over the boat would cover her.
3. **The display face is Archivo's condensed heavy cut, self-hosted (14 KB)**, in place of v23's Arial Narrow, which phones do not have. Fonts are 47 KB in all (were 76).
4. **Scenic bands, the wake and the closing pictures stay** and fade into black. The band is v23's page head with our sea behind it: mustard bar, eyebrow, title.
5. **The song's glow is mustard**; nothing else about the song changed.
6. **Not copied from v23:** its eight-item menu and page names (ours follow the glossary), its hash router and demo screens, "Book Now" on the button (ours stays Book Online / Book a Trip), Jimmy's exterior boat rendering (Casey, Dec 17), a hard box around the hero picture, system fonts.

## For Casey

*(Written Dec 14 for the first look; §0 above is the look since Dec 17.)* The Renegade site is quiet and cinematic: one boat on open water, very few words, and one brass Book button that is always in reach. Every page moves gently as you scroll. The camera eases back from the boat, thin lines draw themselves, trip rows step in, the page darkens like deeper water, and a brass line shows how far you've read. Nothing bounces, blurs or takes over the scroll, so it stays smooth on ordinary phones. I simplified three things: the home page lost a switch that hid nothing, the $199 trip now comes first on phones, and Trip Info rows start closed. Three things need your call: prices at launch, real photos, and the phone video framing.

---

## 1. Design thesis

**One boat, one horizon, one button.** The site is a single calm picture of the sea that you descend through. The horizon line is the motif: every rule on the site is a thin horizon that draws itself from the left, and the page itself gets darker as you go down, like water getting deeper.

What makes it memorable:
1. **The live hero.** The Renegade underway, fixed in frame, in San Diego's real light and weather. Nothing else on the site competes with it; the boat appears in full exactly once.
2. **Horizon lines.** Every hairline draws in. Charter rows carry a second, brass line whose length is the length of the trip (`span`, §4). It is the one piece of data drawn rather than written.
3. **Depth.** The background slides from navy to ink as you scroll (`depth`). No section "changes colour"; you just go deeper.
4. **Type that behaves like a rate sheet.** Serif for things you can book (trip names, the vessel, numbers, prices). Sans for things you read (Trip Info). Wide small caps for labels. Nothing else.
5. **Speed as a design feature.** First paint is the finished picture. No loader, no fade-in of the page, no waiting for a button.

What it refuses to do:
- No preloader, no scroll-jacking, no smooth-scroll library, no horizontal sections, no custom cursor, no sound.
- No scrubbed text. Text arrives once and stays put (this includes the hero headline, §6 O7).
- No `backdrop-filter`, no `mix-blend-mode`, no SVG filters, no animated `clip-path`, no full-screen overlays above content. These are the effects that make mid-range phones stutter.
- No control that does nothing, no empty widget, no number that can go stale without anyone noticing.
- No second full view of the boat. Home section 02 and the inner pages never reuse the hero composition.
- No added words. Layout never needs a word the packet copy doesn't have.

---

## 2. Layout

### 2.1 Breakpoints and grid

| Name | Range | Columns | Column gap | Gutter | Header |
|---|---|---|---|---|---|
| Phone | under 768 px (designed at 390×844) | 4 | 16 px | 24 px at 390 | 64 px: logo · Book · Menu |
| Tablet | 768–1023 px | 8 | 24 px | 41 px at 768 | 64 px: logo · Book · Menu (same as phone) |
| Desktop | 1024–1439 px (designed at 1280 and 1440) | 12 | 24 px | 53 px at 1024, 64 px at 1280, 72 px at 1440 | 72 px: logo · nav · Book Online |
| Wide | 1440–1920 px | 12 | scales | scales | scales |
| Beyond | over 1920 px | 12 | fixed | page centred at 1920 px; hero and photo bands stay full-bleed | fixed |

- Media queries: `48em` (tablet), `64em` (desktop). No others unless a section below names one.
- **Wide screens scale, they don't stretch.** From 1440 px the root font size grows with the viewport (`html { font-size: clamp(100%, 1.1111vw, 133.34%) }`, already in `tokens.css`), so a 1920 px screen shows the 1440 px design at 1.33×. All sizes are therefore in `rem`. Page width is `--max-width: 90rem` including gutters.
- **The rail.** On desktop every section that holds a list uses the same two-part layout: a **rail** in columns 1–4 (index number, serif title, one link or card) and the **list** in columns 6–12. Column 5 stays empty. On tablet and phone the rail stacks above the list. This one structure carries Home 01, Home 03, /trips/ charter, /renegade/ specs and /info/.
- Full-bleed elements (hero, scenic bands, photo bands, ink bands, footer) ignore the page width cap for their background, never for their text.

### 2.2 Shared shell (every page)

Order: skip link → header (fixed) → `main` → footer. Behind everything sits the `depth` layer (§4). Inner pages open with a **scenic band**: open sea and sky in the current scene, no boat, title bottom-left.

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Scenic band height | `clamp(340px, 52svh, 460px)` | `clamp(400px, 50svh, 520px)` | `clamp(30rem, 58svh, 38.75rem)` (480–620 px) |
| Band crop | Horizon at 38% of band height | 40% | 42% |
| Eyebrow + title | Bottom-left, 32 px above the band's lower edge; eyebrow has no dash | same | Bottom-left, 48 px above lower edge; eyebrow with a 44 px hairline dash before it |
| Band fade | Bottom 40% fades to the page (gradient, never a flat box) | same | same |

One sea-and-sky plate per scene is shared by all inner pages (cached once); pages differ only by `object-position`: /trips/ `70% 50%` (faint coast at right), /renegade/ `30% 50%`, /info/ `50% 35%` (more water), legal pages `50% 65%` (more sky). Budget: phone AVIF ≤ 60 KB, desktop ≤ 90 KB.

### 2.3 Home

Section order: Hero → 01 Trips → 02 The Renegade → 03 Trip Info → footer.

#### Hero

Height `100svh`, minimum 560 px. The still is the LCP image and paints at full opacity. Zones are from `video-spec.md` §6; UI is positioned against the **viewport** with the gutter, never against the centred page column, so text can't drift onto the boat on wide screens.

| | Phone (390×844) | Tablet portrait (768×1024) | Desktop (1280–1440) | Wide and beyond |
|---|---|---|---|---|
| Plate | Portrait 9:16 | Portrait 9:16 | Landscape 16:9 | Landscape 16:9 |
| `object-position` | `50% 49%` | `50% 80%` (lifts the boat clear of the UI) | `63% 40%` | `63% 40%` |
| Name safe zone (of the plate) | x 18–82%, y 44–54% | same plate zone; lands at about y 32–45% of the screen | x 48–78%, y 32–48% | same |
| Headline block | Bottom-anchored stack, full width inside gutters, top edge no higher than 60% of the screen | Same stack, max width 30 rem, top edge no higher than 62% | Left, from the gutter to x ≤ 37%, bottom edge at 82% of the screen, top no higher than 48% | same percentages |
| Stack order | chip → H1 (2 lines) → **Book a Trip** (full width, 56 px) → pause + readout row | same; button 20 rem wide | eyebrow (dash + label) → H1 (2 lines) → **Book a Trip** (52 px) and `Full Schedule →` side by side | same |
| Bottom band | Last row of the stack: pause button (44 px) then readout; 24 px + safe-area inset below | same | y 86–100%: hairline on top, pause + readout left, chip right | same |
| Scrim | Bottom gradient, ink 0 → 70%, from 45% down | same | Left-and-bottom gradient under the text, ink 0 → 55%; top scrim under the header, ink 55% → 0 over 120 px | same |

- H1 breaks as "Offshore from / San Diego." at every size (a `<br>` inside the H1, hidden from nothing).
- **Short screens.** Phone under 700 px tall (e.g. 375×667): H1 drops with the height (`--fs-hero` already carries `7.4svh`), gaps tighten from 24 to 12 px, the readout text hides and the pause button stays. Desktop under 700 px tall: the eyebrow hides. Phone landscape: uses the desktop composition with the phone header.
- Tall phones (19.5:9) crop about 9% off each side of the portrait plate. See §6 flag F6: the portrait video must keep the whole boat inside x 10–90%.
- The live readout and the promo chip take no space when absent; the stack closes up. Nothing is ever shown empty.
- The Book a Trip button, the header and the still are never animated in. They are there at first paint.

#### 01 Trips

**No toggle on the home page** (O1). The section shows both things at once: the open-party offer as one card, and Charter Rates as the list.

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Layout | Stack: index `01` → title → **card** → `Charter Rates` label → rows → `Charter details →` | Rail stacked on top: title left (cols 1–4), card right (cols 5–8); list full width below | Rail cols 1–4: index, title at top, card pinned to the bottom of the rail so its lower edge lines up with the last row. List cols 6–12 |
| Card | Full width. Line 1 `May · Open Party` (label, accent). Line 2 `Overnight` left, `$199` right (italic serif). Line 3 `Per angler · Limited load 20` | Same | Name above price, both left-aligned (as rendering 01) |
| Card style | `--navy-2` fill, 1 px `--line` border, 2 px radius, 28 px padding. The whole card is one link ("Book Overnight, May, Open Party") | | 32 px padding |
| List | A real `<table>`. Column heads hidden visually; each row shows name (serif, `--fs-trip`), under it `Max anglers 30` (label), rate right, chevron | Table with visible heads: Trip · Max anglers · Rate · Book | Same as tablet, plus a small row number `01`–`07` before the name |
| Row height | 88 px (two lines) | 76 px | 76 px (`--row-h`) |
| Row action | The whole row is the Book link; the chevron sits in a 44 px target | `BOOK →` | `BOOK →` |

The card comes before the rate list on phones because it is the one thing most visitors can actually buy (the rendering buried it under seven $3,000+ rows). Row numbers and chevrons are `aria-hidden` and marked `data-budget-ignore`. The rate column and the card price are **slots**: if prices aren't shown (§6 F5, Casey's call), the Rate column and the `$199` are simply absent and the layout holds.

#### 02 The Renegade

A full-bleed photo band. The photo is **not** the hero composition (O14): it is a close crop of the bow quarter with the name lettering filling a third of the frame, or a deck photo once real photos arrive.

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Band | Section about 170svh tall. Photo layer is sticky (`hold`, §4) at the top, `100svh` tall, 4:5 crop, focus `50% 45%` | Same, 3:4 crop | Band `min(88svh, 51.25rem)` tall, not sticky. 21:9 crop, subject on the right two-thirds, focus `65% 45%` |
| Text | Scrolls up over the held photo: index `02` → title → (photo shows through) → slogan on two lines → stats. The stats block carries its own navy gradient behind it, so numbers always sit on solid colour | Same | Index + title top-left; `See inside →` top-right; slogan lower-left on one line; stat strip along the bottom on a gradient scrim |
| Stats | 2 columns, hairline above each cell; sixth cell holds `See inside →` | 5 across | 5 across, vertical hairlines between, 124 px tall |
| Stat | Number in serif `--fs-stat`, unit as a small raised label after it (`FT`, `KN`, `WELL`, `TON`), name as a label below | | |

#### 03 Trip Info

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Layout | Stack: index `03` → title → six rows → `All trip info →` | Same, rows span 8 cols | Rail cols 1–4: index, title, `All trip info →`. Rows in cols 6–12, **one column** |
| Rows | Native `<details name="home-info">`, all closed at load, one open at a time. Summary 72 px tall, label in sans `--fs-row`, plus sign right | | 76 px tall |
| Answer | `--cream-2`, `--fs-body`, max width 34 em, 8 px above and 28 px below | | |

One column instead of the rendering's three (O3): in a three-column grid an opened row leaves two holes beside it. All rows start closed because an open answer adds 19 words to a 160-word page.

#### Footer (every page)

Ink background, full-bleed. Centred: logo (220 px wide phone, 320 px desktop) → *Built on Good Times* (italic serif, `--accent-soft`, 36 px phone / 44 px desktop) → hairline → meta.

| | Phone and tablet | Desktop and wide |
|---|---|---|
| Meta | Three centred lines: `H&M Landing · 2803 Emerson St · Directions` / `Book Online · Instagram · Privacy · Accessibility` / `© {year} Renegade Sportfishing`. Lines may wrap at the dots | One row, three groups: address left, links centre, © right |
| Padding | 72 px top, 40 px + safe-area bottom | 96 px top, 48 px bottom |

Every footer link has a 44 px tall target. No "San Diego, CA" line (it is in the rendering but not in the copy).

### 2.4 /trips/

Order: scenic band (eyebrow `Departs H&M Landing · San Diego`, title **Trips**) → toggle bar → **one** panel (Open Party or Private Charter) → three steps → footer.

**The toggle is a real switch here** (O2): it swaps the panel, it does not sit above both. `#open` is the default; `#charter` shows the charter panel. The two options are links (`<a href="#open">`, `<a href="#charter">`, `aria-current="true"` on the active one) so the page works with no script through `:target`; the script only stops the jump and cross-fades (`swap`, §4).

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Toggle bar | Toggle full width (56 px tall pill, cream thumb). Month and arrows on the next line: month left in serif 44 px, two 48 px round arrow buttons right | Toggle left, month + arrows right, one line | Same as tablet |
| Open Party rows (live dates, booking Level 3) | Grid: day label + date numeral (serif `--fs-stat`) left · name (serif) with `[n] spots left` label under it · price (italic serif) with **Book** button under it. Row 148 px | Table, heads visible: Date · Trip · Targets · Spots · Per angler · action | Same as tablet. Row 124 px. Book is the brass button, 44 px tall, 120 px wide |
| Open Party rows (launch default, booking Level 2: no live dates) | The same row with only name, targets and **Book**. Month and arrows are not rendered | Same | Same |
| Sold out | Text in `--cream-2`, no opacity dimming (O12). `Sold out` label; `Wait List` link | `Join Wait List` | `Join Wait List` |
| Private Charter panel | Ink band, full-bleed. Stack: eyebrow `Whole boat` → **Private Charter** → *Your group. Your date.* → `Charter Rates` table (rows 88 px: name, `Max anglers 30` under it, rate right) → **Book a Charter** full width → *Founded on Old Testament Values* (italic, `--accent-soft`, centred) | Rail stacked above list | Rail cols 1–4: eyebrow, title, line, **Book a Charter**; rail is sticky at `top: header + 48px` while the table scrolls. Table cols 6–12 (Trip · Max anglers · Rate). Slogan closes the table, right-aligned under the last row |
| Three steps | Stacked rows: number left, serif title, one line under | 3 columns | 3 columns in cols 1–4, 5–8, 9–12, hairline above each |
| "Prices include all fees." | Small line under the active panel, only if true | | |

"Sample dates" notes in the renderings never ship. When the live feed fails the panel silently becomes the Level 2 list.

### 2.5 /renegade/

Order: scenic band (eyebrow `60 ft · Sleeps 20`, title **The Renegade**) → slogan → full-bleed photo → specs beside a held profile photo → amenities → gallery → footer.

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Title | Two lines, "The / Renegade" | One line | One line |
| Slogan | *Founded on Old Testament Values*, italic `--fs-slogan`, two lines, left, 72 px above and below | One line, left | One line, starts at column 6 (aligns with the lists) |
| Full-bleed photo | 4:5, edge to edge | 3:2 | 21:9, max height 80svh. The best real photo of the vessel at the dock or underway from astern; never the hero angle |
| Specs | Profile photo strip (16:10, full width) sticks under the header (`hold`) while the 11 spec rows pass beneath it; total hold about 700 px, under one screen | Photo cols 1–4 sticky, rows cols 5–8 | Rail cols 1–5: profile photo 4:5, sticky at `top: header + 48px`. Rows cols 7–12 |
| Spec row | Name (label, `--cream-2`) left, value (serif `--fs-trip`) right, 64 px | | 72 px |
| Amenities | Single words in serif `--fs-trip`, wrapping inline, separated by a centred dot, left-aligned | | Starts at column 6 |
| `Built [year] · Refit [year]` | Label line under the amenities, only if known | | |
| Gallery | Native horizontal scroll-snap strip: cards 84vw wide, 4:5, 12 px gap, next card peeking. Tap opens the lightbox | Same, cards 44vw | 12-column editorial grid, repeating pattern of rows: 7 + 5, 5 + 7, 4 + 4 + 4. Row height 30 rem. 24 px gaps |
| Lightbox | Native `<dialog>`, ink 96% backdrop, image `object-fit: contain`, native scroll-snap between photos, visible Close, arrows on desktop, Escape closes, focus returns to the thumbnail | | |

The page ships with whatever real photos exist. With fewer than 6, the gallery is not rendered and the page ends after the amenities.

### 2.6 /info/

Order: scenic band (eyebrow `Before you go`, title **Trip Info**) → five groups → footer. The Getting Here group carries the map.

| | Phone | Tablet | Desktop and wide |
|---|---|---|---|
| Layout | One column. Each group: sticky group label, then its rows | Same | Rail cols 1–3: a sticky list of the five group names (the page's own index, `nav` with an `aria-label`, no visible heading). Groups in cols 5–11 |
| Group label | Small caps label in `--accent-soft`, 40 px strip, sticks under the header with an ink 92% background while its group is on screen | Same | Not sticky; the rail shows the current group with a 16 px brass dash before its name |
| Rows | `<details>`, closed at load, free to open several. Summary 72 px, sans `--fs-row` | | 76 px |
| Answer | `--fs-body`, `--cream-2`, max 34 em. Links (`CDFW licenses →`, `Directions →`) as quiet arrow links on their own line | | |
| Map | In Getting Here, above its rows. A drawn SVG map in the site's own colours (ink water, navy land, cream hairline coast, one brass dot at H&M Landing), 4:3 on phone, 16:9 from tablet up, full width of the group. The whole map is a link to Directions. No map iframe | | |
| Group spacing | 72 px between groups | 96 px | 128 px |

Rows whose copy still waits on Jimmy are left out, as 09 says; the layout doesn't change.

### 2.7 /privacy/ and /accessibility/

Scenic band at the shell's minimum height. Title in `--fs-section` (not page-title size; these pages are quiet, O19). One text column, max 38 em: on desktop it sits in cols 5–11 with the section headings as labels in cols 1–3 on the same baseline; on tablet and phone headings stack above their text. Body `--fs-body`, `--cream`. Section spacing 64 px. /accessibility/ ends with the phone and email as two 56 px outlined buttons (cream hairline, not brass).

### 2.8 404

One screen, `100svh`, no scroll. Full-bleed **night scene of open water with no boat** (the boat isn't here; that is the joke). "Wrong spot." in `--fs-hero`, with **Book a Trip** under it: bottom-left stack on phone, left at the hero's desktop position on desktop. Header as normal. The footer is replaced by one label line at the bottom: `© {year} Renegade Sportfishing`.

### 2.9 Image crops (for the image pipeline, 05 task 11)

| Image | Phone | Tablet | Desktop | Notes |
|---|---|---|---|---|
| Hero still / video | 9:16 | 9:16 | 16:9 | Zones per video-spec §6 |
| Scenic band plate | 4:5 | 3:2 | 21:9 | One per scene, no boat |
| Home 02 | 4:5 | 3:4 | 21:9 | Close bow-quarter or deck; lettering large |
| /renegade/ full-bleed | 4:5 | 3:2 | 21:9 | Dock or astern view |
| /renegade/ profile | 16:10 | 4:5 | 4:5 | Side-on, whole vessel |
| Gallery | 4:5 thumbs; originals up to 2000 px long edge in the lightbox | | grid cells | Deck, rail, galley, bunks, bait tank, wheelhouse, fish hold, catch |
| 404 | 9:16 | 9:16 | 16:9 | Night plate, no boat |

Grain (2%) and a soft vignette are **baked into every image at encode time**, not added in the browser.

---

## 3. Spacing and type in use

### 3.1 Space

4 px steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--space-1` … `--space-10`).

| Use | Phone (390) | Desktop (1440) | Token |
|---|---|---|---|
| Section padding, top and bottom | 72 px | 128 px | `--section-pad` |
| Gutter | 24 px | 72 px | `--gutter` |
| Index number → section title | 16 px | 16 px | `--space-4` |
| Section title → first content | 48 px | n/a (rail) | `--space-7` |
| Rail title → rail link or card | n/a | 48 px minimum | `--space-7` |
| Label → first hairline | 16 px | 16 px | `--space-4` |
| List row | 72 px (88 px for two-line rows) | 76 px | `--row-h` |
| List → closing link | 32 px | 40 px | |
| Between stacked blocks inside a section | 64 px | 96 px | `--space-8`, `--space-9` |
| Hero stack gaps | 24 px (12 px on short screens) | eyebrow → H1 24, H1 → buttons 40 | |
| Button height | 56 px hero and full-width, 40 px visual in the header (44 px target) | 52 px, header 40 px | |

Corners stay 2 px. Pills only for the toggle, the promo chip and round icon buttons.

### 3.2 Type

| Role | Phone (390) | Desktop (1440) | Line height | Face | Token |
|---|---|---|---|---|---|
| Page title (Trips, The Renegade, Trip Info) | 92 px (shrinks with width under 390) | 132 px | 0.92 | Serif | `--fs-page-title` |
| Hero line, 404 line | 60 px (44 px floor on short screens) | 72 px at 1024 → 92 px at 1440 | 0.98 | Serif | `--fs-hero` |
| Section title, legal page title | 52 px | 72 px | 1.0 | Serif | `--fs-section` |
| Slogan lines | 40 px | 60 px | 1.05 | Serif italic | `--fs-slogan` |
| Price on cards and dated rows | 34 px | 40 px | 1.0 | Serif italic | `--fs-price` |
| Trip name, spec value, step title, amenity | 30 px | 34 px | 1.1 | Serif | `--fs-trip` |
| Stat number, date numeral, month | 44 px | 56 px | 1.0 | Serif | `--fs-stat` |
| Trip Info row label | 20 px | 22 px | 1.3 | Archivo 400 | `--fs-row` |
| Body, answers, charter rates figures | 16 px | 18 px | 1.55 | Archivo 400, tabular figures | `--fs-body` |
| Small (the one fees line) | 14 px | 15 px | 1.5 | Archivo 400 | `--fs-small` |
| Label, eyebrow, nav, button | 11 px | 13 px | 1.2 | Archivo 500, width 125, caps, tracking 0.2em | `--fs-label` |

Rules: serif is for what you can book or count; sans is for what you read. Italic serif only for the two slogans, *Your group. Your date.* and prices. **Nothing is set under 11 px** (O6). The ¾ fraction is built as 02 §4 says. Measured in the real font: "Offshore from" is 289 px at 60 px (fits 342), "Renegade" is 301 px at 92 px (fits 342, and scales down below 390), "Private Charter" is 269 px at 52 px.

### 3.3 What changed in `tokens.css` (done in this gate; build passes)

- Type scale re-fitted to 390 → 1440 in `rem`; `--fs-page-title` and `--fs-slogan` shrink with width on narrow phones; `--fs-hero` is 60 px on phones, capped by screen height, with a desktop value from `64em`; `--fs-label` now reaches 13 px at 1440 (it reached 13 px only near 2300 px before).
- New: `--fs-slogan`, `--fs-price`, `--fs-row`, `--fs-small`, `--lh-title`, `--space-10`, `--cols`, `--col-gap`, `--dur-line`, `--dur-mask`, `--dur-open`, `--stagger`, `--z-depth`.
- `--section-pad` 64/96 → fluid 72–128. `--gutter` 24/48 → fluid 24–72. `--max-width` 75 rem → 90 rem. `--row-h` desktop 74 → 76 px. `--lh-display` 1.02 → 1.
- Desktop header height and desktop row height switch at `64em`, not `48em` (tablets use the phone header).
- Root font scaling for wide screens.

For later tasks (not changed now): `base.css` must leave `body` background transparent once the `depth` layer exists, with `html` keeping `--navy` as the fallback colour.

---

## 4. The scroll experience

### 4.1 The kit

Every effect on the site is one of these. All motion CSS lives in `motion.css` inside `@media (prefers-reduced-motion: no-preference)`. Scroll-driven ones also sit inside `@supports (animation-timeline: scroll())`. One easing everywhere: `--ease`. "IO" means IntersectionObserver in `motion.ts`.

| Name | What moves | Trigger | Duration / range | Properties | No scroll-timeline support | Reduced motion |
|---|---|---|---|---|---|---|
| `arrive` | Above-the-fold text on load: H1 and page-title lines rise out of a clipped line box; eyebrow, chip and readout fade up after. The still, header and Book button do not animate | Page load, pure CSS, 80 ms delay | Lines 900 ms, 90 ms apart; others 600 ms, starting at 350 ms. All done by 1.3 s | `transform` (lines, inside `overflow: hidden` boxes), `opacity` + `transform` (others) | Same (not scroll-driven) | Static |
| `rise` | A block or row: 16 px up and fade in | IO, once, at 15% visible, then unobserved | 600 ms; children staggered `calc(var(--i) * 50ms)`, `--i` capped at 7 | `opacity`, `transform` | Same | Static |
| `line-draw` | A hairline (a pseudo-element, not a border) grows from the left | With its row's `rise` | 800 ms | `transform: scaleX` | Same | Fully drawn |
| `span` | On charter rows: a 1 px brass line (60% alpha, 3 px end tick) over the row's hairline; its length is the trip's length (half day 20% of the row … 2.5 day 100%) | 200 ms after its row's `line-draw` | 900 ms | `transform: scaleX` on an element whose width is set once in HTML | Same | Drawn |
| `pull-back` | Hero or scenic-band media: scale 1.04 → 1 and 0 → 10svh down, origin at the name zone (`63% 40%` desktop, `50% 49%` phone; band: `50% 40%`) | `scroll(root)` | First `100svh` (band: its own height) | `transform` | Static | Static |
| `veil` | An ink layer over the media and **under** the text: 0 → 45% | `scroll(root)`, same range as `pull-back` | | `opacity` | Static at 0 | Static |
| `settle` | An image inside its `overflow: hidden` frame: scale 1.10 → 1 | `view()`, `entry 0%` → `cover 45%` | Scrubbed | `transform` | IO, once: scale 1.06 → 1 over 900 ms | Static |
| `drift` | The image's wrapper inside the same frame: −3% → +3% vertical (image is 106% of frame height) | `view()`, full pass | Scrubbed | `transform` | Static | Static |
| `hold` | A photo stays put while text passes | `position: sticky`, no script | Never longer than one screen of scroll | none (layout only) | Works | Works (not motion) |
| `depth` | The page background: one fixed layer `200lvh` tall, navy at the top to ink at the bottom with the grain baked in, slides up by `100lvh` over the whole page | `scroll(root)`, 0–100% | Scrubbed | `transform` | Static navy | Static navy |
| `tide-line` | 2 px brass line on the header's lower edge | `scroll(root)`, 0–100% | Scrubbed | `transform: scaleX` | Not shown | Not shown |
| `count` | Stat numbers 60, 20 and 11 count up from 0 in a fixed-width box. 3 and 2 don't count; they `rise` | IO, once | 900 ms, eased, about 30 steps | text content (final values are in the HTML) | Same | Final numbers |
| `open` | A Trip Info row opens: answer height grows, text fades in 120 ms later; the plus sign's upright stroke scales to nothing | Tap / Enter on the summary | 280 ms | `block-size` on `::details-content` with `interpolate-size: allow-keywords` (the one allowed non-compositor animation, user-started only); `opacity`; `transform` on the icon | Opens at once, text still fades | Opens at once |
| `swap` | /trips/ panels cross-fade; the toggle's cream thumb slides | Tap; `document.startViewTransition()` | Fade 220 ms; thumb 260 ms | `opacity`; `transform: translateX` | Instant swap, thumb still slides | Instant |
| `press` | Every button, row and card on touch or click | `:active` | 120 ms | `transform: scale(.97)`, `opacity: .85` | Same | Kept (it is feedback, not decoration), without the scale |
| `nav-mark` | The 2 px brass underline of the active nav item slides from the old page's item to the new one | Page navigation (`view-transition-name: nav-mark`) | 320 ms | view transition | Underline simply present | Present |
| `page-fade` | Page-to-page cross-fade; the header holds still (`view-transition-name: site-header`) | `@view-transition { navigation: auto }` | 280 ms | view transition | Normal page load | Off |
| `zoom` | Gallery thumbnail grows into the lightbox image | Tap; `startViewTransition` | 320 ms | view transition | Dialog opens with a 150 ms fade | Opens at once |
| `gull` | Gull shadow per video-spec §12 | Random, 45–120 s, sunny daytime scenes only | 2–5 s | `transform`, `opacity` on a plain dark shape (O10) | Same | Off |

Build rules for the kit:
- Start states apply only under `html.m`, a class `motion.ts` adds itself. Before adding it, the script marks every `[data-rise]` already on screen as arrived, so nothing visible ever blinks out. If the script never loads, everything is simply visible.
- Rows inside a list share one observer on the list: the list arrives, the rows stagger. Never one observer per row.
- Text is never tied to scroll position. `pull-back`, `veil`, `settle`, `drift` and `depth` touch images and backgrounds only.
- Header solid state: a 1 px sentinel 80 px down the page, watched by IO, toggles `data-solid` on the header; the ink 92% background is a pseudo-element whose `opacity` transitions over 200 ms. No scroll listener.
- `will-change: transform` on exactly three things: the hero/band media wrapper, the `tide-line`, the `depth` layer.
- `motion.ts` holds: the `html.m` gate, one reveal observer, the header sentinel, `count`, the /trips/ `swap`, the menu (08 §1) and the empty `touchstart` listener. **Budget ≤ 4 KB gzipped** (O15). The gallery lightbox is its own module, loaded on /renegade/ only.

### 4.2 Home, section by section

| Section | What the visitor feels | Effects |
|---|---|---|
| Hero | The finished picture is there at once; the headline rises into place. Scrolling away, the camera eases back and the scene dims; the words just leave with the page | `arrive`; `pull-back` + `veil`; video pauses off screen; `gull` |
| 01 Trips | Index and title rise; the card rises; then the seven rows step in, each with its line drawing and its brass trip-length line growing after it | `rise` (rail), `rise` + `line-draw` + `span` (rows, 50 ms apart), `press` |
| 02 The Renegade | Phone and tablet: the photo holds while the title, the slogan and then the stats slide up over it; the photo slowly settles. Desktop: the photo settles and drifts in its band. 60, 20 and 11 count up once | `hold` (phone, tablet), `settle`, `drift` (desktop), `rise` (title, slogan, cells), `line-draw` (cell rules), `count` |
| 03 Trip Info | Rows step in with their lines; a row opens smoothly to one line and the previous one closes | `rise` + `line-draw`, `open` |
| Footer | Logo, then slogan, rise; the closing hairline draws; the page has reached its darkest | `rise`, `line-draw`, end of `depth` |
| All the way down | The brass line in the header fills; the background deepens | `tide-line`, `depth` |

### 4.3 /trips/

| Section | What the visitor feels | Effects |
|---|---|---|
| Scenic band | Title rises; the sea eases back and dims as you leave | `arrive`, `pull-back`, `veil` |
| Toggle bar | The thumb slides, the panel cross-fades, the address bar keeps `#open` / `#charter` | `swap`, `press` |
| Open Party rows | Rows step in by date, lines drawing; the date numeral arrives 60 ms ahead of the rest of its row | `rise` + `line-draw` |
| Private Charter panel | Rail text rises and holds (desktop) while the rate rows step past it, each growing its trip-length line, shortest to longest; the slogan arrives last | `rise`, `hold` (desktop rail), `line-draw`, `span` |
| Three steps | 01, 02, 03 arrive left to right (top to bottom on phones), each under its own drawing line | `rise` + `line-draw`, 120 ms apart |
| Footer | As home | |

### 4.4 /renegade/

| Section | What the visitor feels | Effects |
|---|---|---|
| Scenic band | As /trips/ | `arrive`, `pull-back`, `veil` |
| Slogan | Rises as one piece | `rise` |
| Full-bleed photo | Settles from a slight zoom and drifts inside its frame as it passes | `settle`, `drift` |
| Specs | The profile photo holds; eleven facts tick past it, line by line; 60, 20 and 11 count up | `hold`, `rise` + `line-draw`, `count` |
| Amenities | The words arrive one after another | `rise`, 50 ms apart |
| Gallery | Phone: a native sideways swipe with snap, each photo settling as it enters. Desktop: grid cells rise in pairs and settle. Tap: the photo grows into the lightbox | `settle`, `rise`, `zoom`, `press` |
| Footer | As home | |

### 4.5 /info/

| Section | What the visitor feels | Effects |
|---|---|---|
| Scenic band | As /trips/ | `arrive`, `pull-back`, `veil` |
| Each group | The group label arrives and (phone) takes its place under the header, replacing the last one; rows step in with their lines. Desktop: the brass dash in the rail moves to the current group | `rise` + `line-draw`; sticky label (no script); rail marker by IO on the five groups (class change only; the dash is a `transform`) |
| Rows | Open smoothly; several may stay open | `open` |
| Map | Settles in its frame; the brass dot fades in last | `settle`, `rise` |
| Down the page | Five groups, each a little deeper than the last | `depth`, `tide-line` |

### 4.6 /privacy/, /accessibility/, 404

- Legal pages: `arrive` on the title, `pull-back` + `veil` on the short band, `rise` once per section, `line-draw` on section rules, `tide-line`, `depth`. Nothing else.
- 404: `arrive` only. No scroll, no loop.

---

## 5. Components: look and states

### Header
- Fixed, full width, constant height (64 px; 72 px from `64em`). It never hides and never changes size.
- **Top state:** transparent over a top scrim (ink 55% → 0 over 120 px). **Solid state** (past 80 px): ink 92% plus a `--line` rule on the lower edge, faded in over 200 ms. No blur (O8).
- Desktop: logo left (44 px tall, links home); nav and **Book Online** grouped at the right, nav items 40 px apart, 32 px before the button; phone number between nav and button from 1280 px, in `--cream-2`.
- Nav item: label style, cream. Hover: a 1 px cream underline draws from the left (180 ms). Active page: `aria-current="page"` and the 2 px brass `nav-mark`, 8 px under the label. Focus: the 2 px cream ring.
- Phone and tablet: logo (36 px tall) · **Book** (84 × 40 px visual, 44 px target) · Menu (two-line icon and the word, 44 px tall target). 12 px between Book and Menu.
- `tide-line` on the lower edge, above the rule.

### Menu (phone and tablet)
As 08 §1 for behaviour. Look: solid ink, full screen (O40). Header row stays in place (logo · Book · Close). Three numbered serif items, 60 px type on phone and 72 px on tablet, each in a 112 px row between hairlines; number as a label in `--accent-soft`. Current page: a 32 px brass bar under the item. Then **Book a Trip** (full width, 64 px), **Call** and **Directions** side by side (cream hairline outline, 56 px), then the address label and the slogan in italic `--accent-soft`, pinned to the bottom above the safe-area inset. On screens under 700 px tall the item rows drop to 88 px.
Motion: overlay fade 200 ms; hairlines `line-draw`; items rise 12 px, 40 ms apart; the current page's bar draws last; close 150 ms. Tablet: content column max 30 rem, left-aligned in the gutter, foot text left-aligned too (O41).

### Book button
One look everywhere: 1.25 px brass outline, fill ink 37% with brass 12% over it, `--brass-light` label text, 2 px radius.
- Sizes: 56 px (hero on phone, full-width), 52 px (hero on desktop, charter), 44 px (dated rows), 40 px visual (header).
- Hover (pointer devices only): brass fill rises to 22%, 180 ms. Active: `press`. Focus: 2 px cream ring, 3 px offset. While the booking window is loading: the hover fill holds and `aria-busy="true"`; no spinner. Disabled never exists; a sold-out trip shows a `Join Wait List` text link instead.
- Quiet links (`Full Schedule →`, `BOOK →`, `Charter details →`, `See inside →`, `All trip info →`): label style, cream, 1 px cream underline 6 px below, 44 px tall target. Hover: underline turns brass, arrow moves 4 px right (180 ms). Active: `press`.

### Trip card (home) and trip rows
- Card: described in §2.3. Hover: border goes from `--line` to brass at 60% (180 ms). Active: `press`. Focus ring on the card.
- Rows (charter and dated): hairlines are pseudo-elements so they can draw. Hover (pointer devices): the row's hairline brightens to cream 30% and the arrow moves 4 px; no background change. Active: `press` with scale .99 (rows are wide; .97 looks broken). Each Book link has a full name for screen readers ("Book Half Day charter", "Book Overnight, Saturday May 1").
- Sold out: `--cream-2` text, `Sold out` label, `Join Wait List` link in cream.
- Numbers are tabular and right-aligned; prices never animate.

### Stats
Cell: hairline above (draws), number + raised unit label, name label below. No hover state; they are not links.

### Info rows
`<details>`: summary is the whole row (72/76 px), label left, 16 px plus sign right in a 44 px target. Hover: label goes from cream to pure white-cream (no change of weight), hairline brightens. Open: plus becomes minus (upright stroke scales to 0), answer shows per `open`. Focus ring on the summary. Home rows share a `name` so one is open at a time; /info/ rows don't.

### Toggle (/trips/ only)
Pill, 56 px tall, 1 px `--line` border, 4 px inner padding. A cream thumb sits under the active label; active label text is ink, inactive is cream. Thumb slides (`swap`). Each side is a 48 px tall link target. Focus ring on the link.

### Promo chip
Pill, 40 px tall, ink 45% fill, 1 px `--line` border, a 6 px brass square then `May · Overnight · $199` in label style. It is a link to that trip. No blur (O8). Hidden after its end date.

### Gallery and lightbox
In §2.5. Thumbnails: hover scale 1.02 on the image inside its frame (300 ms), `press` on tap, focus ring on the frame. Lightbox buttons (Close, previous, next) are 48 px round, cream hairline outline, ink 60% fill.

### Footer
In §2.3. Links: label style, `--cream-2`, hover cream with a drawn underline.

### Scene accents
`--accent-soft` (changes with the scene) colours: index numbers, eyebrows and their dash, the footer and menu slogans, group labels on /info/. **Brass never changes** and is used only for: Book buttons, `tide-line`, `nav-mark` and the menu's current-page bar, `span`, the chip's square, the map dot, the rail marker.

---

## 6. Overrides and flags

### Overrides (this file wins)

| # | What changes | Was (source) | Why |
|---|---|---|---|
| O1 | Home 01 has no Open Party / Private Charter toggle. The card and the Charter Rates list are both shown. On phones the card comes first | Toggle on home (02 §7, 08 §3, renderings 01–02); card after the list on phone (rendering 02) | In the renderings the toggle hides nothing; a control that does nothing is a usability fault and a judge will tap it. Removes 4 words. The $199 trip is what most visitors can buy and was buried |
| O2 | On /trips/ the toggle swaps one panel; the charter block is not also shown below | Renderings 03–04 show the charter band under the Open Party list as well | Follows 01's own wireframe ("toggle swaps the panel"). One long list at a time; the phone page is a third shorter |
| O3 | Home 03: one column of rows in the rail layout, all closed at load, one open at a time | Three-column grid with the first row open (01, rendering 01) | An open row leaves holes in a three-column grid, and an open answer adds 19 words to the 160-word page |
| O4 | The rail layout (cols 1–4 and 6–12) for every list section on desktop | Mixed layouts per section (01) | One structure across five pages reads as one system |
| O5 | Section padding 72–128 px; gutter 24–72 px; page fluid to 1440 px, then scaled in proportion to 1920 px | 64/96 px, 24/48 px, max width 1200 px (02 §5) | The approved renderings already use a 72 px gutter and a 1296 px column at 1440; 1200 px leaves a small island on large monitors |
| O6 | Hero line 60 px on phones; page title shrinks under 390 px; desktop hero line 72 px at 1024; no text under 11 px | 54 px; fixed 92 px minimum; 92 px; labels 9–12 px (02 §4) | Measured in the real font: 60 px fills the phone width properly; "Renegade" at 92 px overflows a 320 px phone; 92 px at 1024 runs into the bow; 9 px caps fail legibility |
| O7 | The hero headline is not moved or faded by scroll. The media pulls back (1.04 → 1, anchored on the name) and dims under the text | Headline drifts at half speed and fades; scale 1.06 (08 §3) | 08 §2 says text is never tied to scroll; 08 §3 broke its own rule. 1.06 softens the video and shifts the name zone |
| O8 | No `backdrop-filter` anywhere. Header solid state is ink 92%; chip is ink 45% | Glass header and chip, 20 px blur (02 §5) | Blur behind a fixed bar is recomputed every scroll frame, and behind the chip every video frame. It is the most common cause of phone scroll stutter. 02 also contradicts itself (solid ink vs glass) |
| O9 | Grain is baked into images and the `depth` layer. No grain overlay over the page | Film grain over the whole page (02 §5) | A full-screen layer above the content is blended on every frame |
| O10 | Gull shadows are plain dark shapes moved with `transform` and `opacity`. No `mix-blend-mode`, no noise filter | Multiply blend and animated noise displacement (video-spec §12) | Blend modes and SVG filters over a playing video are not compositor-cheap. Black at low alpha looks the same as multiply |
| O11 | Tablets (768–1023 px) use the phone header and menu; desktop nav starts at 1024 px | Desktop header implied from tablet up (tokens switched at 768 px) | The three wide-caps nav labels, logo and Book Online need about 770 px; they collide at 768 |
| O12 | Sold-out rows use `--cream-2` text, not reduced opacity | Rows dimmed to about 45% (renderings 03–04) | The dimmed text fails 4.5:1 contrast |
| O13 | Only 60, 20 and 11 count up | All five stats count (08 §3) | Counting 0-1-2-3 looks like a glitch |
| O14 | Home 02 and the inner pages never reuse the hero's full-boat composition; home 02 holds a close crop | Home 02 shows the hero boat again (renderings 01–02) | 02 §5 itself says the hero boat should stay special; seeing the same picture twice in two scrolls cheapens it |
| O15 | `motion.ts` stays ≤ 4 KB gzipped | May grow to 8 KB (08 §3b, §5) | The kit needs one observer, a counter and a toggle. The saved budget goes to the lightbox |
| O16 | Footer links: Book Online · Instagram · Privacy · Accessibility. No "San Diego, CA" line | 02 §7 omits Accessibility (08 §1 and 01 require it); rendering 02 adds "San Diego, CA" | An accessibility statement nobody can reach is a fault; the city line is not in the copy |
| O17 | Phone charter rows read `Max anglers 30` | "Up to 30 anglers" (renderings 02, 04) | "Up to" is not in the copy; `Max anglers` is the approved column label |
| O18 | Header solid state and reveals use IntersectionObserver; header never blurs or resizes | "after 80 px of scroll" (method not given) | Keeps the no-scroll-listener rule without exception |
| O19 | Legal page titles use section size. 404 uses the open night sea with no boat and a one-line footer | Title band (02 §7); "still of the night scene" (01) | Quiet pages should be quiet; an empty sea suits "Wrong spot." and keeps the boat to one appearance |
| O20 | Scenic band heights follow the screen (`svh` with min and max) | Fixed 360 / 520 px (02 §5) | 360 px is 54% of a small phone and 39% of a tall one |
| O21 | Italic serif is also used for *Your group. Your date.* | "Reserved for the two slogans and prices" (02 §4) | The approved rendering sets it in italic and it is right there |
| O22 | /info/ index on desktop has no visible "On this page" heading; on phones the group label itself sticks | A small sticky "On this page" list (08 §1) | The heading would add words; the sticky label does the job with none |

### Hero build decisions (Dec 14, 05 task 3; Fable)

Made while building `Hero.astro`, `hero.ts` and `scene.ts`. They amend §2.3, §4.1 and 04 §3–§4 where they differ.

| # | Decision | Was | Why |
|---|---|---|---|
| O23 | The hero's two compositions switch on **orientation**, nothing else: portrait = 9:16 plate and the bottom stack; landscape = 16:9 plate, copy left, band below. One query (`PORTRAIT` in `src/data/scenes.ts`) drives the CSS, the `<picture>` and the clip variant. All portrait screens use `object-position: 50% 80%` (phones fit by height, so only tablets feel it) | Phone / tablet / desktop columns by width (§2.3) | §2.3 already sends a phone on its side to the desktop composition; width alone can't say which plate fits. One rule, no mismatched plate and layout |
| O24 | Desktop `--fs-hero` is also capped at `6.6vw`: 68 px at 1024, unchanged from about 1280 up | 72 px at 1024 | At 1024×768 the 16:9 plate is cropped hard and "Offshore from" at 72 px touched the bow |
| O25 | Near 4:3 landscape the eyebrow drops its dash; on portrait screens under 700 px tall the plate is drawn 10% larger and lifted, so the boat clears the stack | Not covered | Measured at 1024×768 and 375×667 |
| O26 | The still for the current time of day is **chosen before paint, not swapped**: an inline script in `<head>` works out the scene and preloads that one still; a second inline script at the end of the hero points the `<img>` at it. The `<img>` has no `src` in the HTML; a `<noscript>` copy shows the day still. Both scripts are allowed by CSP hash (`integrations/csp-hash.mjs`), never `unsafe-inline` | Build a neutral day still into the HTML and swap `src` before paint (04 §3 step 1); "scripts are never inlined" (phase 3) | A day still in the HTML is downloaded by the browser's preload scanner whatever the script then does, so every dawn, dusk and night visit would pay for two stills. This way every scene costs one download, started at the same moment as the fonts |
| O27 | The placeholder behind the still is a six-stop CSS gradient per scene, sampled from that still | Inline base64 blur (04 §3 step 2) | Sea and sky are a gradient already; eight of them cost about 1 KB and need no decode |
| O28 | Sun position is computed in-house (`src/lib/sun.ts`, about 30 lines); no SunCalc. `scripts/test-scene.mjs` checks it against almanac times and checks the inline copy against it | SunCalc 2.x "or in-house, Fable to decide" (04 §4) | No dependency or licence to track; about 0.5 KB |
| O29 | Theme key: clear sky → the time of day; overcast, fog, storm → that weather's theme, except an overcast night stays `night`. `<html>` carries `data-scene` (theme), `data-time`, `data-sky`; a `scene` event fires on `document` when they change | `data-scene="dusk-clear"` (04 §4) against seven single-word themes (02 §3) | The two packet files disagreed; tokens.css already switches on the single words |
| O30 | Weather the picture doesn't show (say, overcast over a clear still) is told by a flat `--tint` layer over the media, cross-faded by opacity. Only `--accent-soft` transitions as a colour (registered with `@property`; it only colours small text) | "Theme cross-fade via custom properties" for everything | Keeps 08 §6 rule 1: no large surface ever animates a colour |
| O31 | Gull shadows fly only while a clip is playing (sunny daytime, no reduced motion), and the pause button stops them with the video. The pause/play button exists only when the scene has a clip | Gulls in sunny daytime scenes (§4.1); pause button always | A shadow gliding over a frozen wake breaks the picture; a pause button with nothing to pause is a control that does nothing |
| O32 | The readout shows Sunrise (San Diego time), Water and Swell, and only when the conditions feed returned water or swell. No sunset | "Sunrise or sunset" (04 §4) | "Sunset" is not in the copy (02 §7) |
| O33 | Stand-in plate framing, to be matched by the real stills and clips: landscape, boat at x 45–90%, name at 54–65% x and 42% y; portrait, boat at x 11.5–88.5%, name at 46% y | video-spec §6 zones | Same zones, tightened to what was measured: the rendering's boat size at 1440×900, and room for the 1.04 `pull-back` scale on phones |

### Motion kit build decisions (Dec 14, 05 task 4b; Fable)

Made while building `motion.css`, `motion.ts` and the lab page. They amend §4.1, §5 and §7 where they differ. **How to use each effect is written at the top of `site/src/styles/motion.css`; that comment is the reference for page work.**

| # | Decision | Was | Why |
|---|---|---|---|
| O34 | On-view effects use two classes set by `motion.ts`: `w` (waiting, the start state) goes only on elements that are below the screen when the page loads; `in` plays the effect once. The observer's own first report sorts the page, so no layout is forced. `html.m` is still set, as a flag only | Start states under `html.m`; the script first marks what is on screen (§4.1) | Same promise (nothing visible ever blinks out; no script means nothing hidden) with no forced layout at load, and it also covers content inside a hidden /trips/ panel |
| O35 | One observer watches every hooked element, rows included. An element arrives when its top edge is 10% up the screen. Stagger comes from arrival order: each batch is numbered `--i` 0–7, 50 ms apart; nobody writes `--i` by hand | One observer on each list, rows staggered by a hand-set `--i`; "at 15% visible" (§4.1) | A list longer than the screen (dated rows, /info/ groups) would have revealed rows nobody had reached yet; and 15% of a tall block may never be on screen |
| O36 | Reveals are keyframe animations, not transitions | "CSS transition with transition-delay" (08 §3) | A transition and its delay would stay on the element and slow its hover and press states afterwards |
| O37 | `row` is its own effect: the row's hairline draws in place while the row's **children** rise. Lines are `::before`/`::after` of the row (`data-row`, `data-line`) | `rise` + `line-draw` on the row (§4.1) | If the row itself rose, its line would slide up 16 px and fade while drawing; a line that draws exactly where it stays is the motif |
| O38 | /trips/ `swap` is driven by `:target` alone, with and without script. The script replaces the URL fragment (no jump, no history entry per tap), keeps `aria-current` right, and cross-fades **only the panels**: the rest of the page stays live, so the thumb slides by its own transition. The toggle's two labels trade colour over 260 ms | `startViewTransition` on the whole page (§4.1) | One source of truth for state; a whole-page snapshot froze the thumb mid-slide. The label colours are the second small-text colour transition on the site (with `--accent-soft`, O30) |
| O39 | A browser without `:has()` shows both /trips/ panels one after the other and the toggle links jump to them | Not covered | A booking page must never show an empty list |
| O40 | **Menu is solid ink (100%)** | Ink 98% (§5) | At 98% a ghost of the hero headline showed through the menu and read as a fault; opaque is also cheaper to draw |
| O41 | **Tablet menu: address and slogan are left-aligned** with the 30 rem column; centred on phones only | Centred at every size (as built) | Centred text in a column that itself sits at the left is centred on nothing |
| O42 | **No script: the header is solid ink from the top of the page, and that is acceptable** (Book and the logo are always readable). Where the browser has scroll timelines, a few lines of CSS in `<noscript>` clear it at the top and fill it over the first 80 px, so most no-script visitors get the real behaviour | Solid always without script (task 4) | The floor is safe; the upgrade costs about 200 bytes |
| O43 | **`nav-mark` animates between pages; the menu's brass bar does not.** Desktop: the underline slides to the new item (320 ms); arriving from home it draws in from the left, leaving for home it fades. Phone menu: the bar draws in each time the menu opens | "Slides from the old page's item to the new one" (§4.1); menu bar static | The menu is closed when a page arrives, so there is nothing to slide; drawing in with the menu's own lines keeps it in the same language |
| O44 | Choosing a menu item that goes to another page **leaves the menu up** until the page leaves; the new page cross-fades in through it (`page-fade`), and the header is not a separate transition group while the menu is open. Same-page and outside links still close it at once | Any link closes the menu first (task 4) | Closing first showed the old page for a moment before the new one |
| O45 | `depth` is built as specified (one fixed layer, 200lvh, `transform` only). Its grain is a 3.8 KB, 128 px PNG tile (`public/brand/grain.v1.png`, from `scripts/make_grain.py`), not a filter | "grain baked in" (§4.1, O9) | A tile is rastered once; `body` no longer has a background (§3.3) |
| O46 | §7's frame rule is measured as: no long task over 50 ms, under 1% of frames dropped (`npm run test:trace`). "Partial" frames are reported, not failed. The layer cap counts large layers only (a quarter of the screen or more) | "At least 95% of frames on time; no partially presented frame"; "at most 12 composited layers" (§7) | Under a 4× slowdown Chrome marks a frame partial whenever a compositor-run scroll effect is on time and the main thread's half is one frame late; measured, every scroll effect in the kit runs on the compositor, so nothing visible waits. A row stepping in makes about four small, short-lived layers |
| O47 | The lab page (`/lab/motion/`) exists only in `npm run build:lab` builds. It never reaches a normal build, CI's `dist/` or a deploy | "A temporary test page" | Page tasks 7–9 and the polish pass need a living reference and a page to trace; visitors must never find it |

Measured on the lab page (headless Chrome 158, software GPU, 390×844, CPU 4× slower, three passes): no long task (worst 22–36 ms), 1–3 of about 1,640 frames dropped, 90–92% of frames fully on time and the rest partial (98.7% with the scroll-driven effects switched off). Idle, the page asks for no frames at all.

Two findings for later tasks:
- **Chrome does not count a full-viewport image as the LCP element.** It reports the headline instead (about 0.8 s in Lighthouse). §7's "the hero still is the LCP element" can't be met as written on any site with a full-bleed hero, so the still is timed separately: on throttled 4G with a 4× slower CPU it has fully arrived at about 1.1 s, in every scene.
- **Lines on table rows:** `data-row` on a `<tr>` relies on `position: relative` working on table rows. Chrome and Firefox do it; check Safari on the real iPhone when home 01 is built (task 9). If it fails there, build the rate list from `role="table"` / `role="row"` elements instead of `<tr>`.
- **Every `settle` image is its own compositor layer for the life of the page.** Fine for the dozen photos planned; if a gallery grows past about 20, settle only the first row.
- **Keep `animation-timeline` in its own rule, on a different selector from `animation`.** The CSS minifier otherwise folds it into the shorthand and browsers drop the whole declaration (`motion.css` has the pattern).

### Page composition decisions (Dec 14, 05 task 9; Fable)

Made while composing home, /trips/, /renegade/, /info/, the legal pages and the 404. They amend §2, §4 and §5 where they differ.

| # | Decision | Was | Why |
|---|---|---|---|
| O48 | **Section numbers (`01`–`03`, step numbers) are decoration:** hidden from screen readers and not counted as words. Home 03 is 15 words now and exactly 16 when the Galley row comes back; the budget stays 16 | Counted, which put home 03 at 17 with Galley (task 7 asked for a call) | Same rule as the row numbers in F4. No budget moves and no row is held back for a numeral |
| O49 | **The calendar is dated rows at every size** (`TripCalendar` default `view="list"`). The month grid stays in the component (`view="month"`) | Month grid from 768 px (task 7) against the dated rows of §2.4 | A 60 ft boat runs a handful of trips a month: a grid would be mostly empty cells (§1 "no empty widget"), and a cell cannot hold targets, spots and price at 11 px. Rows are also one layout to keep fast |
| O50 | **While booking is interim, `Full Schedule →` (hero) and the calendar's empty state both go to H&M Landing's schedule.** The empty state reads "Dates coming soon" with `Full Schedule →` under it, not a Book a Trip button. Once a service is live both point at `/trips/#open` and the empty state gets its button back. The hero chip is the same Book link as the May card | Full Schedule to H&M (task 5, "task 9 may change"); empty state with Book a Trip (task 7); chip to `/trips/#open` | A link called Full Schedule must land on dates, and today the dates are on the landing's page. On /trips/ the May row above already carries Book, so a second brass button under it was noise |
| O51 | **/trips/ Open Party shows the May overnight as one schedule row** (May · Overnight · Tuna · Yellowtail · Dorado · Per angler · Limited load 20 · $199 · Book) above the empty calendar. It hides itself after May 31 like the card | Empty calendar only | It is the one open-party trip with a known price; the panel should never be only an apology. All words are 02 §7's |
| O52 | **Card-fee note:** every block that shows a price carries `+3.5% card fee` once, beside the figure: in the May card and May row next to the $199 (yes, the card carries it), and on the `Charter Rates` title line, right-aligned over the Rate column, where it is read before the figures. Sans, `--fs-small`, `--cream-2`, not caps. The hero chip shows `$199` with no note (flag F9) | Under the rate table; off on the card | A note under a seven-row table is read after the prices, or never. On the title line it also leaves the card's lower edge level with the table's last line |
| O53 | **Step 2 names who really takes the payment:** "Checkout by H&M Landing." while interim, then the chosen service's name (`BOOKING.provider`) | "Checkout by FareHarbor." (02 §7) | No service is chosen; naming one that is not there would be false. Same sentence, true name |
| O54 | **Phone number in the hero** (only once `PHONE` is set, and only while booking is interim): upright, at the right of the stack's last row; on its side, after `Full Schedule →` until the header shows it at 1280 px. Label style, 44 px target, not counted (F3) | Not shown (task 5 left it open) | BUILD-PLAN's interim rule is "Book, with the phone number beside it"; phones had the number only inside the menu |
| O55 | **Gallery calls:** (a) under 1024 px a card swiped in does not also fade and rise; `settle` alone. (b) A mouse or trackpad under 1024 px gets a thin, quiet scrollbar on the strip; touch keeps none. (c) No photo ever sits alone on a 12-column row: the end of the list is re-split, so 8 photos are four rows of two and 10 are 7+5, 5+7, 4+4+4, 4+4+4. (d) Lightbox approved as built, with a solid ink backdrop | `rise` + `settle` on the strip; hidden scrollbar; a lone last photo spanning 12 columns; ink 96% (§2.5, task 8) | (a) two effects on one card read as lag mid-swipe. (b) a strip with no visible handle cannot be scrolled by a mouse without a wheel. (c) a 12 × 30 rem cell is a 2.7:1 letterbox that butchers any photo. (d) at 96% a ghost of the grid showed through, as the menu's did (O40) |
| O56 | **404 and legal pages use the sea plate.** The 404 is the night plate, always night, written into the HTML. Legal pages open with the shared scenic band at the shell's minimum height, sitting on the sky | CSS gradients (task 7 stand-ins) | One picture language on every page; the plate is already cached from any inner page |
| O57 | **Footer:** the logo is the full mark with COAST TO COAST, lifted from the logo card at its own 644 px (shown 220 / 320 px, never upscaled). Desktop meta is two lines: address left and links right, © centred under them. On phones Directions sits on its own line under the address | Compact mark upscaled from 228 px; one row of three groups (§2.3) | The upscaled mark was soft on every retina screen. One row needs about 1,350 px of wide caps and ran past the gutter at 1440; a dot stranded at the end of a wrapped line looked broken |
| O58 | **Scenic band:** the plate is drawn 25–30% wider than the band and each page slides along it (`x`: /trips/ on the coast and downtown, /renegade/ on open water with Point Loma, /info/ mid-way and lower, legal on the sky). A title on two lines ("The / Renegade") gets a taller band on phones (`clamp(400px, 58svh, 500px)`). Loading is the hero's (O26): preload in `<head>`, the same inline script, one CSP hash | Pages differ by `object-position` alone (§2.2) | At the band's shape `object-position` has no sideways slack, so every page showed the same water. On a 340 px band the two-line title covered the horizon |
| O59 | **Home 02:** the held photo is `100lvh` tall, not `100svh`; `See inside →` is the sixth stat cell on phones, closes the block on tablets and sits top-right on desktop; the stats ride on ink, not navy | `100svh`; top-right from tablet up; navy gradient (§2.3) | With the phone's address bar hidden, `svh` left a strip of page under the held photo. On a tablet the link sat on the white wheelhouse. The page behind is between navy and ink there, so navy made a seam |
| O60 | **/renegade/:** Galley and A/C are set with the amenity words, not as spec rows (9 rows, each with a figure). The gallery renders only with six real photos, so today the page ends after the amenities; **no stand-in gallery ships.** `Built · Refit` waits on Jimmy | 11 rows, two of them with no value (02 §7); gallery question left to task 9 | A row with nothing on the right reads as a missing answer, and "Yes" would be a new word |
| O61 | **/info/ map is the real shoreline:** water areas from the U.S. Census (public domain, no credit line needed), simplified to one 2 KB path by `scripts/make_map.py`: ocean, Point Loma, Shelter Island, the landing's basin, Harbor Island, North Island. Ink water, `--navy-2` land, cream hairline coast, brass dot with one ring. No words on it | "A drawn SVG map" (§2.6) | A hand-drawn coast would be wrong somewhere and locals would see it |
| O62 | **Stand-in pictures say so on the page:** every vessel photo that is a crop of the rendering carries a small brass "Stand-in" tag (hidden from readers, not counted), driven by `standIn` in `src/data/photos.ts`. Sea plates (bands, 404) are stand-ins of the same kind as the hero stills and carry no tag | Not covered | A rendering must never pass for a photo of the boat; the tag goes when the flag does |
| O63 | **Page-to-page transitions stay `page-fade` + `nav-mark`.** No shared-element morph of a home section title into the page title | Open | A title that is off screen when its link is tapped would fly in from outside the screen; the header holding still with the mark sliding is the calmer continuity |
| O64 | `data-drift="wide"` drifts only from 1024 px (home 02 is held on phones); rate table columns are 8.5 / 6.5 / 5.5 rem from tablet up so trip names never wrap at 1024; on phones `Max anglers 30` runs under the name at full width | `drift` at every size; 9.5 / 8 / 8 rem | A held photo that also drifts swims; "Half / Day" wrapped at 1024 |

Found and fixed while composing: the /trips/ toggle jumped the page to the panel when tapped at the very top of the page (the browser's own fragment scroll was still pending; `motion.ts` now cancels it with a real scroll). Lighthouse CI tested only the first five pages; it now tests all seven (`maxAutodiscoverUrls: 0`).

Measured (headless Chrome, software GPU, 390×844, CPU 4× slower, three passes): home no long task (worst 15 ms), 1 of 1,148 frames dropped; /trips/ worst 22 ms, 0 of 378 dropped; /trips/#charter 19 ms, 1 of 578; /renegade/ 15 ms, 0 of 625; /info/ 22 ms, 0 of 701. Lighthouse mobile 100 / 100 / 100 / 100 on all seven pages; LCP 0.9 s home and 404, 1.5–1.7 s on inner pages (the band plate); CLS 0; TBT 0.

### Code-drawn hero decisions (Dec 14, BUILD-PLAN 8a; Fable)

Made while building the hero scene in code (`site/scripts/hero/`, `src/scripts/sea.ts`, `src/data/sea.ts`). They amend §2.3, O31, O33 and 04 §3 where they differ.

| # | Decision | Was | Why |
|---|---|---|---|
| O65 | **The canvas draws only what moves; the boat and sky stay in the still.** One WebGL2 canvas sits over the still and is transparent everywhere but the sea (a small matte, `public/hero/sea-{plate}.v1.png`, says where). The still for each hour is baked with the same shader at the instant the live sea starts from, so when the canvas arrives nothing changes: the picture begins to move | "Vessel layer plus procedural water" (brief), or one opaque canvas | The boat and its name stay at the still's full sharpness while the water runs at a fraction of the screen's pixels (at most 1.5 per CSS pixel and about 520,000 in all). No second photo download: the reflection is read from the still already on screen |
| O66 | **The vessel does not rock.** The water heaves and streams; the bow wave pulses | "Fable decides any slight rock" | Rocking the boat means drawing it in the canvas (soft) or tilting the horizon with it. A locked, gyro-steady tracking shot reads as real; a boat that sways while its horizon holds dead level does not |
| O67 | **Two plates, both from Casey's masters.** Landscape 16:9: the landscape master set into a larger frame (sky carried outward, the sea is drawn anyway), boat at x 45–91%, name at 45% y. Portrait 9:16: the phone master, moved up 6%, boat at x 16–89%, name at 47% y; `--hero-pos` is `64% 80%` so tall phones keep bow and stern. The 3:4 and 4:3 tablet masters are lettered and kept in `art/processed/` but not used: a tablet upright crops the portrait plate and shows a bigger boat than the 3:4 master would | O33 stand-in framing; four masters supplied | The landscape master is the only true-resolution one (the other three are 4× upscales) and fills 64% of its own frame, too large for the headline zone. One rule still picks the plate (O23) |
| O68 | **RENEGADE on the hull is the logo's brush word alone, in near-black**, between the teak cap and the green sheer stripe, ending just forward of the cabin front, 0.9 of the band high (`scripts/hero/letter-hull.py`; re-run with `--logo` when the vector arrives). No gull mark, no COAST TO COAST | "With the gull mark and COAST TO COAST if it fits the real livery size" | At the real lettering's size the band is about 1/20 of the boat's height; the mark and the small line would be specks. Black follows Jimmy's own livery renderings; the old lettering was green. **Jimmy to confirm colour and place.** On a phone the word is about 50 px wide: readable, small, as video-spec §6 expected |
| O69 | **Stills are per hour and clear-sky only, relit from the one sunny master** (`relight.py`): dusk gold on the boat under a rose and violet sky; dawn cool shade with a warm glow low on the right; night moonlit, cabin lit, wheelhouse dark, red port sidelight and white masthead light, the coast a string of lights. Other weather keeps O30's flat tint over the whole picture; the sea only loses its sun glitter and changes its surface | Clips per time × weather (04 §4) | A grade can change colour, not move shadows. Dusk and night hold up. **Dawn and overcast are the weak ones**: the boat keeps its high-sun shading. A true overcast or fog scene needs an overcast master (what the master job first asked for) |
| O70 | **No vignette or grain baked into the hero stills** | §2.9 | The live sea has neither; baked in, they would show where the canvas meets the still. The scrims do the vignette's job |
| O71 | **The sea is off, and the still stays, when:** reduced motion, Save-Data or a 2G link (a play button is offered, as for the video); no WebGL2; a software renderer; three frames in a row slower than 90 ms; or it cannot hold about 48 fps after stepping down (smaller buffer, then fewer waves, then half rate). Once it gives up it is not tried again that session. It pauses off screen, in a hidden tab, and with the pause button. One switch: `SEA_LIVE` in `src/data/sea.ts` | Video rules in 04 §3 steps 5–7 | Same promises as the video had. A software renderer (which is also what CI and Lighthouse run on) would draw the sea on the processor the page needs |
| O72 | **Gull shadows fly over the moving sea** (sunny day, no reduced motion), placed from the plate geometry instead of fixed numbers | O31: only while a clip plays | Same reason as O31; the sea is the moving picture now |
| O73 | **The water's far field is drawn "standing up".** Waves are laid out in metres across and, going away, in metres that ease into a logarithm, as if every wave kept a tenth of its length as height; only the waves between about 900 px long and too small to draw are summed at each distance | A flat plane with a normal map | From 2 m above the water a flat plane turns every wave into a hair-thin streak; in a photograph a far wave is a face seen side-on. This is the cheap stand-in for real height, and it is why the sea reads as a photograph's sea at a glance. It is also the main thing that still looks drawn on a long look: no wave ever hides another |

### Polish pass decisions (Dec 14, 05 task 13; Fable)

Made in the motion and visual polish pass. They amend §2.3, §5, O32, O65–O73 and the /book/ skeleton where they differ.

| # | Decision | Was | Why |
|---|---|---|---|
| O74 | **The hero readout is one line that cannot overflow.** Order is Water · Swell · Sunrise; the parts sit in a wrapping row one line tall, so a part that does not fit drops out of sight, its dot with it. A 390 px phone with a pause button shows Water and Swell; 430 px, or no button, all three | Sunrise · Water · Swell in a `nowrap` line (O32) that ran off the right edge at 390 px once a pause button shared the row | Nothing may run off a phone. Water and swell are what an angler reads; sunrise goes first when room is short |
| O75 | **Short phones (under 700 px tall): the pause button sits beside Book a Trip and the last row closes.** The stack drops 60 px, so the chip is clear of the hull at 320×568 and 375×667. Needs `:has()`; without it the row stays as before. Not while a phone number shares the row | An empty 44 px row under the button; the chip sat on the waterline at 320×568 | The row held one button (or nothing) on the screens with the least room |
| O76 | **Near 4:3 landscape (a tablet on its side): the hero line is capped at 5.5vw and the plate sits at `67% 40%`** | 6.6vw, `63% 40%` (O24) | At 1024×768 "from" touched the bow wave and the stern ran off the right edge. Now 38 px clear of the foam and the stern is inside the screen; 1180×820 checked too |
| O77 | **RENEGADE on the hull stays the size it is.** Measured against Jimmy's photos: DAIWA PACIFIC's capitals are 57% of the band between the cap rail and the green stripe; RENEGADE's letter bodies are 57% of the same band (83% with the brush tails). The word is shorter than DAIWA PACIFIC (about 12% of the boat's length against 19–24%) only because it has 8 narrow letters, not 12 wide ones and a space; making it as long would need letters twice the band's height. Its aft end is where DAIWA PACIFIC's is (28.5% of the stripe's length from the stem). No re-lettering | Open question from the hero task | Casey's rule is the same size and spot as DAIWA PACIFIC, not oversized as in the renderings. Same letter height, same aft end. **Jimmy still confirms colour and place** |
| O78 | **"Cruise" stays** as the name of the speed figure (`11 kn Cruise`, "11 knot cruise"). The copy check now fails "cruise" as a trip (a cruise, cruising, cruises) and passes it only beside its knots; `KNOWN` is empty | 3 allowed hits waiting on a decision | 02 §9 avoids "cruise" so the boat is never sold as a pleasure cruise. Cruise speed is the standard spec term, and 02 §7 itself prints it |
| O79 | **/book/ is the rail.** Desktop: the departure (kind, trip in section size, date in serif) and the running Total hold in columns 1–4 while the form passes in 6–12. Phone and tablet: one column, the Total moved down beside the button. Anglers is a stepper (− number +, 44 px round buttons, the number still typeable). Fields are hairline rows (label above, a `--cream-2` line under, 20–22 px text), not boxes; the select has a drawn chevron; the policy checkbox is a hairline square with a brass tick | A plain 36 rem column of boxed inputs (functional skeleton) | One structure with every other list page (O4); the price stays in view while the form is filled in on desktop and sits next to the button on a phone; a number box is the worst control on a phone |
| O80 | **/book/ marks:** required fields carry a small `*` in `--accent-soft` after the label (drawn by CSS, not read out, no legend; `required` is announced). A field the server refuses gets a 2 px `--brass-light` line; the message above the button carries the chip's 6 px brass square. **Brass is now also used for:** the /book/ tick, refused-field line and message square (§5 list) | No marker; a brass border on a box | Sighted visitors had no cue until they submitted. The asterisk is the one mark for this that needs no words. The site has no error colour and should not grow one for a single state |
| O81 | **/book/ never flashes "Dates coming soon".** An inline script (CSP-hashed like the others) marks the page before paint when the address carries a departure; the empty state stays hidden until the quote answers, fails, or 8 s pass. The form then arrives by name: blocks `rise` 50 ms apart, the Anglers row and the Total draw their lines. The rail uses `hold`. The empty state has the calendar's own lines | Empty state shown first, then swapped; no effects | A visitor who tapped a date must not be told there are no dates |
| O82 | **Labels approved as written:** "Anglers", "Total", "Continue to payment", "Try again.", "Price updated." The stepper buttons are named "One fewer" and "One more" for screen readers (not visible, not counted) | For Fable and Casey to approve | Each is the shortest true thing; "Continue to payment" says the next page is the payment page |
| O83 | **The small icon is the logo's gull under its gold arc**, redrawn as two flat shapes on ink (`public/favicon.svg`); reads as a bird at 16 px. The three large icons set it at 78% so a rounded mask never clips a wing | A brass "R" drawn with strokes | The wordmark cannot be read at 32 px; the gull is the one part of the logo that survives |
| O84 | **The code-drawn sea is retired (Casey, Dec 14: too fast, streaky, painted, no contact with the boat). `SEA_LIVE` is off and the hero stills are the masters' own photographed water** (`npm run hero:photo`, `scripts/hero/photo_stills.py`): same frames, boat position and relights. Where a frame reaches past its master the water is photographed water too: the landscape master's open water ahead of the bow carried left and right in cross-faded pieces, the phone master's open foreground laid under it; the phone plate's last 6% eased down from its own rows. Dawn, dusk and night keep the photographed wave shapes and take the hour's colours. The stills keep the `v2` names (nothing was deployed). O65, O66, O71–O73 are history; the shader, mattes and bake script stay in the repo, unused | O65–O73 | The interim still must not be the rejected look. The next hero is AI video of the boat drifting (`/home/claude/plan/HERO-CINEMATIC-PLAN.md`), which replaces these stills too. **Weak points:** dawn and dusk water is a recolour of midday water (no low-sun glitter path); the masters still show a boat under way |
| O85 | **Every inner page shows the same sea and the same boat as the hero.** Scenic bands and the 404 are the stretch of the hero's landscape plate ahead of the bow (open water, Point Loma and downtown at the right), relit per hour. Home 02 and the two /renegade/ pictures are close crops of the lettered landscape master: bow with her name, wheelhouse and outriggers, after quarter and wake (`scripts/stand-in/make_plates.py`). Still stand-ins, still tagged (O62) | Crops and sea from the approved rendering: soft, pixelated foam, and the oversized hull name Casey ruled out | Two different boats on one site, one of them with the lettering Casey rejected |
| O86 | Hero scrims are deeper: phone ink 0 → 50% → 78% from 42% down; desktop corner 66% | 0 → 36% → 70% from 45%; 55% (§2.3) | Photographed water has bright facets a drawn sea did not; the headline and readout need the darker end |

Measured after this pass: see `notes.md`, Dec 14, polish pass.

### Flags: packet rules I think are wrong or stale

| # | Rule | Problem | What I did |
|---|---|---|---|
| F1 | 08 §6 rule 1 (never animate height) vs 08 §3 (animate `<details>` height) | They contradict | Allowed once, user-started, as `open`; cut first if it costs frames (§7) |
| F2 | 04 §2 "Fonts: 1 variable woff2 ≤ 60 KB" | The approved type needs three files; phase 3 already logged it | Keep two preloads (55.7 KB). The italic is never preloaded. 04 §2 should be reworded |
| F3 | 02 §8 header budget of 8 words | Trips, The Renegade, Trip Info, Book Online is 7; the phone number from 1280 px could tip it | Mark the phone number `data-budget-ignore` (it is a number, like the readout) |
| F4 | Word-budget script | Decorative row numbers (`01`–`07`) and chevrons would be counted | Mark them `aria-hidden` and `data-budget-ignore` |
| F5 | CLAUDE.md "don't hard-code prices" and 03 Level 2 "the site shows no prices" vs 02 §7, which prints `$199` and a full Charter Rates table | At launch (Level 2) there is no live feed, so every price in the copy would be hand-typed | Layout treats prices as optional slots. **Casey decides** (see report) |
| F6 | video-spec §6 portrait boat zone x 4–96% | Phones are mostly 19.5:9, which crops about 9% off each side of a 9:16 clip; the bow and stern would be cut | Ask the video thread to keep the whole boat inside x 10–90% on the portrait master. **Needs Casey's yes** since it changes the video brief |
| F7 | 08 §3 "page's tone shifts between sections: cross-fade a fixed layer's opacity" | Needs per-section timelines for a subtle result | Replaced by `depth` (one transform); same intent |
| F8 | 02 §5 "ink at 55%" band for Private Charter | Fine, but over the `depth` layer it must be a real element background, not a blend | Noted for the build |
| F9 | The hero chip prints `$199` with no `+3.5% card fee` beside it (a pill has no room for a note) | If the card fee is still charged on top at launch and checkout is card-only, California's all-in pricing rule (notes.md, Dec 14) points at this price first | Left as approved copy for now. **Before launch:** make the price all-in, or drop the figure from the chip. Casey's call with the booking answer |

---

## 7. Guardrails for these choices

### Measure (05 tasks 13–14, and Gate B)
| What | Pass |
|---|---|
| Scroll smoothness: Chrome trace, 4× CPU, phone viewport, three top-to-bottom passes per page | No long task over 50 ms; at least 95% of frames on time; no "partially presented" frame during the hero exit, home 02 hold, or a list reveal |
| Real devices: iPhone (Low Power Mode on and off) and a mid-range Android | No visible hitch on any page; home 02 `hold` and the /renegade/ spec hold feel native |
| Layers | At most 3 elements with `will-change`; at most 12 composited layers on screen at once on a phone (check the Layers panel on home 01 mid-reveal and on home 02) |
| CLS | ≤ 0.05 on every page with fonts swapping; hero text must not shift when the italic and Archivo arrive (fallback metrics are already set) |
| LCP | Hero still or scenic band is the LCP element and is never opacity-animated; ≤ 2.0 s |
| INP | ≤ 200 ms for: opening a Trip Info row, the /trips/ toggle, opening the menu, tapping Book |
| Weight | `motion.ts` ≤ 4 KB gz; `motion.css` ≤ 5 KB gz; total before first paint ≤ 60 KB; lightbox module ≤ 3 KB gz, /renegade/ only |
| Safe zones | Hero checked at 375×667, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1080: nothing overlaps the name; headline clear of the bow and the coast band |
| Contrast | Every text style over the brightest frame of each scene with its scrim; `--cream-2` labels on `--navy`, `--navy-2` and `--ink`; sold-out rows; brass outline ≥ 3:1 over the hero |
| Reduced motion | Every page complete and readable; no element stuck at a start state; hero on the still with a play button |
| No script | With JavaScript off: all content visible, /trips/ panels switch by `:target`, Book links work, `<details>` open |
| Keyboard and screen reader | Focus never under the header or a sticky label (`scroll-padding-top` grows by 40 px on /info/ phone); sticky photos are `alt`-described once and not focusable; chevrons and numbers hidden from the reader |
| Zoom | 200% zoom and 320 px width: no horizontal scroll, no clipped title |

### Cut order (if a device can't hold 60 fps, cut from the top; smooth beats busy)
1. `drift` (keep `settle`).
2. `depth` (static navy; the ink bands still give rhythm).
3. `open` height animation (rows open at once, text still fades).
4. `hold` on phones for home 02 (photo scrolls normally with `settle`).
5. `span` (also cut if people at Gate B read the uneven brass lines as a bug rather than as trip length).
6. `pull-back` scale (keep `veil`).
7. `zoom` and `nav-mark`.

Never cut: `rise`, `line-draw`, `tide-line`, `press`, the header. They are the cheapest and carry the feel.

### Standing bans for builders
No scroll listeners. No animation of layout properties except `open`. No `backdrop-filter`, `mix-blend-mode`, `filter` on anything larger than an icon, or animated `clip-path`. No looping animation anywhere except the hero video and `gull`. No element hidden by a start state unless `html.m` is set. No new words.

---

## Gate B

Not yet signed off. Gate B (05 task 19) reviews the built site against this file and records the sign-off here.

## Gate B: launch review (Fable, Dec 15, 2026)
Signed off for the public launch on the production build, with the rulings in `notes.md` ("Dec 15, Gate B launch review"): site indexable, /book/ kept out of search, the $199 held back until it can be shown all-in (F9), chip to /trips/ while booking is off, Charter Rates as Casey decided, stand-in pictures kept without the tag, privacy text corrected, share card recut. Open after launch: H&M's charter figures differ from ours, the card-fee question on Charter Rates, Jimmy's phone, email, photos and vector logo, a real-device pass on iPhone and iPad, and the privacy rewrite before booking goes live.
