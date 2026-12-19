# 15. Spending the remaining Runway credits

Dec 18, 2026, evening (Fable). **Nothing in this file has been bought or generated.** The coordinator session runs it and brings the files back to Fable for the gates. Balance: **1,872 credits**. Planned: **1,768**. Reserve: **104**.

## 0. What Casey asked for, and the rule it changes

- Casey, Dec 18, 19:43: "Use up all remaining credits to make the website as good as possible."
- Casey, Dec 18, 19:47: **"The videos need to look more realistic."** This is now the first call on the money, ahead of everything else.

**Why they do not look real.** Every loop starts from Jimmy's CG rendering, and a video model keeps the look of its first frame: water with one scale of ripple and no swell, a sky with no air in it, mirror gloss on the hull, painted caustics, no haze at the horizon, no grain. The motion is fine; the picture it moves is a render. So the fix is the start frame, not the video model.

**The rule this changes (logged as Casey's decision, as the coordinator relayed it):** "a derivative of Jimmy's renderings is the original scaled in proportion and nothing else: no AI edit" is lifted **for the hero loops and their posters only**. Their start frames may be re-photographed by an image model: the boat's design, shape, windows, antennas, rails and Jimmy's livery stay exactly his; only the photographic quality changes. Everything else in CLAUDE.md stands: inner pages keep his untouched renderings, labelled "Rendering"; nothing is laid on the boat; no people, fish or new boat design.

Two honest notes for the coordinator:
1. Casey's words were "more realistic". That the answer is an AI edit of Jimmy's renderings is our reading. Say it to Casey in one line when reporting, so the rule change is his in his own words.
2. Jimmy said of these renderings "this is exactly how it will look". He should see the photoreal day frame before it goes live (question 2 in §8).

## 1. Ranked list

| # | Item | What a visitor gains | Credits |
|---|---|---|---|
| 1 | **Photoreal start frames and all four hero loops again** (day, dusk, overcast, night) | Every visit: the hero reads as footage of a real boat, not a render | 1,491 (with a pool of two 4K retakes) |
| 2 | **A breezy-sea loop on the same approach** (`day-clear-moderate`) | Clear days with wind of 10 kt or more or 4 ft of swell (most San Diego afternoons): the sea matches the card. Also shown when a clear day is rougher still | 277 |
| | **Planned** | | **1,768** |
| | Reserve | | 104 |
| | **Total** | | **1,872** |

**Only if retakes in the pool are not needed** (each unspent retake frees 211), in this order:

| # | Item | Why | Credits |
|---|---|---|---|
| 3 | `night-overcast` loop | Coastal nights are often under the marine layer; today the "overcast" night shows a full moon and stars, dimmed | 244 |
| 4 | `day-overcast-moderate` loop | Grey and breezy, and stands in for grey and blowing | 244 |
| 5 | A true dawn (`dawn-clear`) | Dawn borrows golden hour: warm sun on the hull before the sun is up. Anglers look at 5 am, but the window is about 75 minutes | 244 |

**Dropped, and why:**
- **A true "choppy" loop** (wind 17 kt, 7 ft). Rare in San Diego, and the Dec 18 take shows what the model does with it (17% travel, 10° pitch). `sceneFor` already shows a `moderate` loop for a choppy reading, so item 2 covers it honestly: lively water, a boat that holds her place.
- **Upscaling the night rendering.** The photoreal edit of item 1 is made at 4K and replaces the 2.5× Lanczos frame; no separate upscale is bought.
- **A fog loop.** The fog veil over the grey loop is the better tool: fog varies by the reading, a clip cannot.
- **Loops on inner pages** (port renderings on home's Explore board, `/story/`). They were third on the list before Casey's 19:47 message. Now there is no money for them, and they would be AI video of his renderings on pages where the rule still says untouched. Padded 16:9 start frames exist if this comes back (`/home/claude/rw/v52-frames/{day,night}-port.start.3840x2160.png`, made free by `/home/claude/rw/scripts15/pad_port.py`, not yet looked at by eye). See question 1 in §8.

**Free, later, no credits:** grain matched to the footage on the posters; the phone file cropped to the boat's side (packet/14 §6) if 1280 px looks soft on a real phone.

## 2. Settings for every call

| | |
|---|---|
| Image edits | **Nano Banana 3 at 4K.** It made every earlier start frame without moving the boat by a pixel, which is the property that matters here. 2K cost 6; **read the 4K price with `estimate_cost` before the first call: stop and report if it is over 20.** The plan allows 12 each. Prompt enhancement off. |
| Video | Gemini Omni 1.2 Flash, image to video, start frame only, 16:9, 10 s, no audio, prompt enhancement off. Rehearsal 360p: 21. Take 4K: 211. Never 1080p (packet/14 §2). |
| Before the first call | Read the balance. Stop if any call would cost more than 1.5 times its line in §7. |

## 3. Item 1: photoreal start frames, then the four loops

### 3a. Day frame (the proof: finish 3a to 3c for day before buying anything for the other scenes)

- **Start from:** upload asset `77c4799f-5021-41e0-9a27-64579e122474` (Jimmy's day starboard rendering, 3840 × 2160).
- **Attempt A, one edit of the whole frame.** Prompt:

> Turn this 3D rendering into a real photograph of the same boat, taken from another boat with a full-frame camera and a 70 mm lens at f/8 in clear midday light. Keep the boat exactly as she is: the same position, size and angle in the frame, the same hull and wheelhouse shape, every window in the same place, all five antennas, the radar mast, both spotlights, every rail and stanchion, and all lettering and graphics on the hull, the cabin side and the wheelhouse front unchanged, sharp and readable. Change only what makes it look computer-made. The sea becomes real Pacific water: a long low swell with smaller wind ripples across it, uneven colour from deep blue to green, irregular sun glitter, a thin line of foam and wet shine where the water laps the hull, the boat's reflection broken and imperfect. The sky becomes a real sky: slightly paler toward the horizon, a faint band of marine haze over the distant coast, a few thin high clouds. The white paint looks like real marine paint in sunlight: soft, slightly uneven highlights, gentle shadow under the rails and the wheelhouse overhang, faint water light on the hull and no mirror gloss. The windows show dim, real reflections of sky. Natural contrast with soft highlight roll-off, true colour, fine film grain, very slight softness toward the corners. No new objects, no people, no birds, no other boats, no wake, no text.

- **Attempt B, if A changes the boat twice:** edit the surroundings only, then set Jimmy's boat back in code. Prompt: the same, with the sentence about paint and the sentence about windows replaced by "Do not repaint the boat: leave every pixel of her as it is." Back with Fable (free): his boat, from his rendering, is laid over the edit through her outline (`wx-boat-l.v2.webp`, feathered 2 px), with the frame's grain and a soft shadow line at the water. The boat is then his by construction.

**The boat check** (free, Fable, on every edited frame before any video is bought from it). Scale the edit to 3840 × 2160 and align it to Jimmy's frame on the upper boat (ECC, as `rw/v52/work/track.py`):

| Check | Pass |
|---|---|
| Offset and scale of the boat against his rendering | under 1 px; scale within 0.1% |
| Her outline above the waterline | 98.5% or more in common with his, nothing added outside it |
| Antennas, radar mast, spotlights | five, one, two; each within 2 px of his |
| Windows | every pane of the wheelhouse and all four galley windows, same count, corners within 2 px |
| Rails | every stanchion found again |
| Lettering: hull RENEGADE, bird, COAST TO COAST; cabin side; wheelhouse front | each patch 0.90 or more against his (edges, registered locally), and read at full size by eye |
| Nothing new | no people, birds, boats, wake, outriggers, text |

If only the lettering fails: lay his own lettering from his rendering back into the frame, in the frame's light (the route of notes.md "Repair", Dec 18). His artwork restored, nothing drawn. If the shape fails: one more attempt, then B.

**The realism check** (Fable, by eye at 1920 px and 390 px, beside his rendering and beside a frame of the retired photoreal loops): water with swell and ripple at more than one scale; a horizon with air in it; paint that is not a mirror; grain; no painted caustics; no HDR glow, no over-saturated blue. If it still reads as a render, change the prompt once (name what is still wrong) and retry.

### 3b. Dusk, overcast and night frames (only after the day loop of 3c has passed)

Dusk and overcast are edits of **the approved photoreal day frame**, so the boat sits identically in all three and one set of masks and limits serves them. Prompts: packet/14 §3, frames 3 and 4, word for word, with this added at the end of each: "Keep it a real photograph: the same lens, the same grain, real water with a low swell." The Runway stills `cee0cd45…` (dusk) and `04766012…` (overcast) are from the rendering and are not reused.

Night: **start from** asset `c6077d53-53d2-4791-9de9-43712dd2224c` (his night rendering), with the approved photoreal day frame as a second reference image if the tool takes one. Prompt:

> Turn this 3D rendering into a real night photograph of the same boat, taken from another boat on a tripod with a full-frame camera: a long exposure look without blur, real sensor grain in the dark sky. Keep the boat exactly as she is: the same position, size and angle, the same shape, every window, all five antennas, the radar mast, both spotlights, every rail, and all lettering and graphics unchanged, sharp and readable (the second image shows the same boat by day: use it for her exact detail and lettering, not for the light). Keep her lighting exactly: red light in the wheelhouse windows, warm light in the four galley windows, the blue strip and white downlights under the wheelhouse overhang, the bright white light in the water at the stern. Change only what makes it look computer-made. The sea becomes real night water: black-blue with a low swell, moonlight in broken irregular glints, the lit windows and the stern light reflected in long, wavering, imperfect streaks. The sky becomes a real night sky: the moon small and slightly glowing through thin cloud, far fewer and fainter stars, a faint glow over the distant coast. The white hull falls off naturally into shadow away from the lights. No new objects, no people, no other boats, no text.

Each frame passes the boat check (night against his night rendering scaled 2.5×, lights' colours within 10% of his) and the realism check.

### 3c. The loops

**Rehearse each at 360p (21)** from its approved frame; judge motion only: she stays put, nothing grows on her, the water moves like water and does not freeze or boil. One prompt fix and a second rehearsal are allowed for the day scene.

**Then the 4K take (211).** Order: day, then (after its gates) night, overcast, dusk.

**Base prompt (day):**

> Real 4K footage shot on a cinema camera, on a locked-off tripod, with a long lens in natural light; ungraded, not slow motion, not animation. The white sportfishing boat lies at rest on the open Pacific, engines off, and stays in the same place and at the same size in the frame for the whole shot. She moves the way a heavy boat really does on a low swell: a slow roll of one to two degrees and a slight rise and fall; she never turns and never travels. Her shape never changes: every antenna, rail, window and all the lettering and graphics on the hull and wheelhouse stay exactly as in the first frame, sharp and readable. The ocean has real physics: a long low swell passes under her, small wind ripples cross it, the sun glitter flickers irregularly, her reflection breaks and forms again, water laps and drains along the waterline. The sky and the distant coast do not change. No camera movement, no shake, no zoom, no cuts, no people, no birds, no other boats, no wake, no spray, no new objects, no text or captions.

**Swaps:**
- Night: replace the ocean sentence with "The ocean has real physics: a low dark swell passes under her, moonlight glints irregularly on small ripples, the white light at the stern wavers in the water, the reflections of the lit windows stretch and break." Add: "The red wheelhouse lights, the warm galley windows and the blue strip stay steady and do not flicker. The moon, the cloud and the stars do not move."
- Dusk: replace "the sun glitter flickers irregularly" with "warm golden-hour highlights slide irregularly over the ripples".
- Overcast: replace "the sun glitter flickers irregularly" with "there is no glitter, only a dull broken sheen"; add "The overcast stays even and still."

**Gates on each 4K take:** packet/14 §5.4 as it stands (thin structure in every 12th frame; lettering at 0, 25, 50, 75 and 100%; travel under 1.5% of the width; nothing new; night lights steady), plus:
- her whole reach stays inside x 27 to 98.5% and above y 1% of the plate (the phone's panel);
- **realism, moving:** Fable watches the loop at 1440 and 390 px beside today's loop of the same scene. It must read as footage. A take that passes the boat gates and still looks rendered is a fail.

**Finish** as on Dec 18 (notes.md): repair the wheelhouse-front lockup from frame 1 if it wobbles, loop, encode to the same six files a scene, BT.709. New names so nothing is overwritten: clips `v54`, posters `v54`, upload folder `renegade-v54-upload/`.

**Stop rule:** the pool holds two 4K retakes for the four scenes. A scene that fails twice keeps today's v52 loop. **If the day take fails the realism gate twice, stop item 1 there (about 500 spent) and report:** the approach is wrong and the rest of the money should not follow it.

**On the site (later, Fable; not part of the buying):** `CLIP_VERSION` and `STILL_VERSION` to `v54`; posters from the new first frames; `sky-bounds.py`, `make_loop_mask.py`, `poster-placeholders.py`; `art/v52-loops/` gets the new masters and poses; CLAUDE.md, DESIGN-DECISIONS and `test:v23` say what the hero now is; alt text stays "Rendering of the Renegade …" and no visible label; full `npm test` and `review.mjs` in Chrome and WebKit; R2 upload and the 206 check before `main`.

## 4. Item 2: the breezy-sea loop, `day-clear-moderate`

Why this and not "choppy": `seaOf` in `weather.ts` calls the sea moderate from 10 kt of wind or 4 ft of swell, which is an ordinary San Diego afternoon; today those visitors see glass under a card that says 12 knots. What failed on Dec 18 was asking the boat to roll eight degrees and take spray: the model drove her through the sea. Here the sea is lively and the boat barely answers it.

- **Start frame:** one edit of **the approved photoreal day frame** from 3a. Not the old choppy still `30901592…`: it has white water along the hull and a bow wave, which told the model she was under way. Prompt:

> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, and all lettering and graphics unchanged and sharp, the same camera, the same horizon, the same sky and sunlight. Change only the sea: a fresh afternoon sea breeze of 12 to 15 knots, the water a deeper blue and ruffled all over with short wind waves one to two feet high over the swell, small whitecaps scattered out to the horizon, the sun glitter broken into many small sparks, the hull's reflection broken into fragments. The boat lies still in it: no bow wave, no wake, no spray on her, only a thin line of foam lapping at the waterline. No new objects, no people, no birds, no text.

- **Boat check** as §3a, against the photoreal day frame.
- **Rehearsal 1 (360p, 21).** The base prompt of §3c with the motion and ocean sentences replaced by:

> She is a big, heavy boat and the small waves hardly move her: she rolls slowly, about two degrees each way, and does not pitch, does not turn, and does not travel forward or back; she stays in the same place and at the same size in the frame. The ocean has real physics: short wind waves run through the frame from right to left, behind her and in front of her, small whitecaps break and fade, the sun glitter sparks irregularly, water slaps lightly along the waterline. She makes no way: no bow wave, no wake, no spray over the bow.

- **Rehearsal 2 (21), only if she travels in 1:** the same prompt with **the start frame also given as the end frame**, if the model accepts one (a take that must come back to where it began cannot carry her off). Judge whether the water still moves freely; if it freezes toward the end, do not use it.
- **Rehearsal gates (measured at 360p with the tracker):** travel 2.5% of the width or less; roll 3.5° or less; scale change 2% or less; her box inside x 27 to 98.5%; a pair of moments a second apart in motion and within 20 px (at 1080p) in pose to close the loop on; whitecaps still there in the last second (the model relaxes the sea).
- **4K take (211)** only when a rehearsal passes. Gates: §3c's, with travel 2.5%, plus the realism gate. No retake is budgeted: one comes from the pool only if item 1 left it unspent. If it fails, breezy days keep the calm loop, as today.
- **Site:** `SEA_CLIPS = { 'day-clear': ['moderate'] }`, files `day-clear-moderate.{l|p}.v54.{codec}.mp4` and posters, its own weather mask if her reach leaves v3's, `sky-bounds.py`.

## 5. Items 3 to 5 (only from unspent retakes)

All three: start frame by one edit (12), boat check, rehearsal (21), 4K take (211), §3c's gates. No retake of their own.

**3. `night-overcast`.** Edit of the approved photoreal night frame:
> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, all lettering and graphics and all of her lights unchanged. Change only the sky and what it does to the water: no moon and no stars, a low unbroken marine layer, dark charcoal, faintly lit from below with a dull warm glow over the distant coast; the water black with no moonlight on it, only the boat's own lights reflected. No new objects, no people, no text.

Video: the night prompt, with "moonlight glints irregularly on small ripples" taken out and the last added sentence replaced by "The low cloud stays even and still. There is no moon and there are no stars." Site: add `night-overcast` to `SCENES`; `baseFor` already asks for it under cloud, fog, rain and storm at night.

**4. `day-overcast-moderate`.** Item 2's sea edit applied to the approved photoreal overcast frame ("the same grey overcast sky" for "the same sky and sunlight"; "a dull broken sheen" for the glitter). Video: item 2's prompt with the same swap. Site: `'day-overcast': ['moderate']`.

**5. `dawn-clear`.** Edit of the approved photoreal day frame:
> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, and all lettering and graphics unchanged and sharp, the same camera, the same horizon, the same distant coast. Change only the light: first light, fifteen minutes before sunrise, the sun still below the horizon behind the coast on the left; a low band of pale rose and apricot over the coast fading up into cool grey-blue, no sun in frame; the boat in soft, cool, shadowless light, her white hull slightly blue; the water glassy and slate blue with the rose of the sky lying on it at the left. No lights on, no new objects, no people, no birds, no text.

Video: the base prompt with "the sun glitter flickers irregularly" replaced by "the pale colour of the sky slides slowly over a glassy swell". Site: `dawn-clear` in `SCENES`, `BORROW` emptied.

## 6. Order of the run

1. Balance; `estimate_cost` for one 4K image edit and one 4K 10 s take.
2. Day frame (3a) → files to Fable → boat check and realism check.
3. Day rehearsal → Fable. Day 4K take → Fable → gates. **This is the proof.** Fail twice: stop and report.
4. Dusk, overcast, night frames → Fable. Their rehearsals, then their takes (night, overcast, dusk) → Fable.
5. Item 2: sea frame, rehearsal(s), take → Fable.
6. Count what is left above the reserve. Items 3, 4, 5 in that order while 244 remains.
7. Report the balance. The reserve is not spent without Casey's yes.

**Files Fable needs back** (any folder, these names): `{scene}.start.png` for every edit attempt, `{scene}.reh{1,2}.mp4`, `{scene}.4k.mp4`, with the Runway task ID of each.

## 7. Credits

| Line | Each | Count | Credits |
|---|---|---|---|
| **Item 1** | | | |
| Photoreal frames, 4K edits (day up to 3 attempts; dusk, overcast 2 each; night 3) | 12 (to confirm) | 10 | 120 |
| Rehearsals, 360p (four scenes, and a second for day) | 21 | 5 | 105 |
| 4K takes | 211 | 4 | 844 |
| Retake pool (the "one retry": two takes shared by four scenes) | 211 | 2 | 422 |
| Item 1 | | | **1,491** |
| **Item 2** | | | |
| Sea frame, up to 2 attempts | 12 | 2 | 24 |
| Rehearsals | 21 | 2 | 42 |
| 4K take (a retake only from item 1's unspent pool) | 211 | 1 | 211 |
| Item 2 | | | **277** |
| **Planned** | | | **1,768** |
| Reserve | | | 104 |
| **Total** | | | **1,872** |

If edits cost 6 as at 2K, 72 more is free; it goes to the ladder with the unspent retakes. Items 3 to 5 cost 244 each and are bought only from what is left above the reserve.

## 8. Questions for Casey (the coordinator asks; none blocks step 1)

1. **Inner pages.** Once the hero is photoreal, `/renegade/` shows the same view as a labelled CG rendering. Fable's judgement: leave the inner pages as they are for now (they are Jimmy's own pictures and say what they are). If Casey wants them to match, the new first frames can stand there at no cost; that is a second lifting of the rule and needs his word.
2. **Jimmy.** Show him the photoreal day frame before it ships: it is his design, re-photographed.
3. Confirm that "more realistic" covers re-photographing Jimmy's renderings by AI for the hero (§0).
