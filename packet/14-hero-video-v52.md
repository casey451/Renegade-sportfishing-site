# 14. Hero video, Version 52: the loops of the remodelled boat

**Status, Dec 18 evening: the run is DONE** (Casey's yes; about 1,178 credits). Four loops shipped to `build` (day, night, dusk, overcast); the choppy take failed its gates and is not shipped; the upload to R2 is still Casey's to do. What happened at each step: `notes.md`, "Dec 18, evening: the Version 52 loops". The plan below is kept as written.

Dec 18, 2026 (Fable). *(As written before the run:)* **Nothing in this file has been bought or generated.** Every paid step needs Casey's yes in the chat for that step (CLAUDE.md). Balance today: 50 credits; Casey buys more before the run.

Why: Jimmy, Dec 18: "we are doing a complete remodel on it … this is exactly how it will look when we are done". The boat gets a new, much larger wheelhouse, so the loops on R2 (v1 to v4) show a boat that will no longer exist. Casey decided to remake the hero loops from Jimmy's final renderings. Until they exist the hero shows the renderings themselves with the water's shimmer drawn in code (DESIGN-DECISIONS §0d).

## 1. What we make

Five loops, each generated ONCE at 4K, 16:9. The phone file is the same frame scaled down, not a second generation (§6). That is the main saving against the first estimate of ten clips: the credits go into quality and retakes.

| # | Scene (`SCENES` key) | Shown when | Start frame |
|---|---|---|---|
| 1 | `day-clear` | day, clear or partly cloudy | Jimmy's day starboard rendering, untouched |
| 2 | `night-clear` | night, every sky | Jimmy's night starboard rendering, scaled up 2.5× |
| 3 | `dusk-clear` | golden hour (dawn borrows it) | image edit of the day frame: only the light changes |
| 4 | `day-overcast` | day under cloud, fog, rain (grey dawn and dusk too, dimmed) | image edit of the day frame: only the sky and light change |
| 5 | `day-overcast-choppy` | grey and blowing (wind 17 kt, gust 25 kt, waves 7 ft) | image edit of frame 4: only the sea changes |

All five are the starboard view, so the boat sits in the same place in every scene and one set of masks, sky limits and layout serves them all. The port renderings stay on the inner pages.

## 2. Model and settings (the same for every take)

| | |
|---|---|
| Model | **Gemini Omni 1.2 Flash** (`gemini-omni-1.2-flash`), image to video. It made every loop we shipped; at 4K it held five antennas, the rails and the coast through whole takes (notes.md, Dec 15). |
| Resolution | **4K** (3840 × 2160). Never 1080p: both 1080p takes of Dec 15 lost the boat's thin parts (outriggers grew, five antennas became seven or eight). |
| Ratio | 16:9, the renderings' own. No crop, no padding. |
| Duration | **10 s** a take. The loop cut from it is 6 to 8 s. |
| Input | Start frame only (no end frame: the loop is closed in post, §5). Prompt enhancement **off**. No audio. |
| Price (table read Dec 18) | 21 credits a second at 4K, plus 1 for the start frame: **211 a take**. Rehearsal at 360p: 2 a second: **21 a take**. |
| Fallback | If the model is unavailable or cannot hold the lettering in two takes: `happywan-prime` 4K (51 a second, 510 a take; top of the image-to-video board when we chose). That would cut the set to three scenes; stop and ask Casey first. |

Image edits for start frames 3, 4 and 5: **Nano Banana 3** at 2K (it made the Dec 15 start frames without moving the boat by a pixel). It cost 6 credits a still on Dec 15; image prices are not in today's table, so read the price with `estimate_cost` before the first one and stop if it is over 15.

## 3. Start frames

Files to upload are in `/home/claude/rw/v52-frames/` (made today, free):

- `day-clear.start.3840x2160.png`: Jimmy's `Renegade_Daytime_Clean_Cabin_4K.png`, byte for byte.
- `night-clear.start.3840x2160.png`: his `Renegade_Night_Starboard_Matched_Lighting.png` (1536 × 864) scaled 2.5× in proportion (Lanczos), nothing else. If the 4K take comes out soft, the next step is Runway's image upscaler on the original (read its price first); do not use an image model to "re-render" it: that redraws the boat.

Made in Runway, from the day frame, one image edit each (2K is enough; the video model takes it up to 4K):

**3. dusk-clear, start frame.** Prompt:
> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, and all lettering and graphics on the hull and wheelhouse unchanged and sharp, the same camera, the same horizon, the same distant coast. Change only the light: golden hour a few minutes before sunset, the sun low and out of frame behind the camera's left shoulder, warm light on the white hull, a clear sky graded from soft orange at the horizon to deep blue above, the calm water darker with warm highlights. No new objects, no people, no birds, no text.

**4. day-overcast, start frame.** Prompt:
> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, and all lettering and graphics on the hull and wheelhouse unchanged and sharp, the same camera, the same horizon, the same distant coast. Change only the weather: a full grey overcast, a low even marine layer with soft texture, flat shadowless light, the calm water grey-green with a dull, broken reflection of the hull and no sun glitter. No new objects, no people, no birds, no rain, no text.

**5. day-overcast-choppy, start frame** (edit of frame 4, once it has passed). Prompt:
> Keep this exact photograph: the same boat in the same position and size, every antenna, rail, window, and all lettering and graphics unchanged and sharp, the same camera, the same horizon, the same grey overcast sky. Change only the sea: 20 knots of wind, short steep seas four to six feet, whitecaps all the way to the horizon, spray blown off the crests, the horizon line uneven, the reflection of the hull broken up completely, white water along the waterline. No new objects, no people, no rain, no text.

Make it clearly rough: the video model relaxes the sea over a take, and a start frame that is only a little rough ends glassy (Dec 15).

**The boat check, before any video is bought from an edited frame** (free, as on Dec 15): scale the edit to 3840 × 2160, align it to the day frame on the rigid upper boat; the offset must be under 1 px; then look at the lettering at full size on the hull and the wheelhouse, count five antennas, and difference the boat's mask against the day frame. One retry per frame; if the second fails, fall back to grading the day frame in code (free: curves and a replaced sky are within what `scripts/hero/relight.py` did for the old plates) and say so in notes.md.

## 4. Video prompts

One prompt, with one sentence swapped per scene. The boat must do almost nothing: that is what keeps Jimmy's lettering and antennas whole, and what makes a seamless loop possible.

**Base prompt (day-clear):**
> Locked-off tripod shot, real 4K footage. The white sportfishing boat lies at rest on the open ocean, engines off, and stays in exactly the same place and at the same size in the frame for the whole shot. She rocks very gently, about one degree, on a long low swell. Her shape never changes: every antenna, rail, window and all the lettering and graphics on the hull and wheelhouse stay exactly as in the first frame, sharp and readable. Only the water moves: small ripples, slow sun glitter, the reflection of the hull shimmering and breaking softly, a little water lapping at the waterline. The sky and the distant coast do not change. No camera movement, no zoom, no cuts, no people, no birds, no other boats, no wake, no spray, no new objects, no text or captions.

**Swaps:**
- `night-clear`: replace the water sentence with: "Only the water moves: small dark ripples, moonlight glinting softly on them, the pool of blue-white light under the stern wavering in the water, the reflections of the lit windows shimmering." and add: "The red wheelhouse lights, the warm galley windows and the blue light under the cabin stay steady and do not flicker. The moon and stars do not move."
- `dusk-clear`: replace "slow sun glitter" with "warm golden-hour highlights sliding slowly over the ripples".
- `day-overcast`: replace the water sentence with: "Only the water moves: a slow grey-green swell with small ripples, a dull broken reflection of the hull, no glitter." and add "The overcast sky stays even and still."
- `day-overcast-choppy`: replace the rest and water sentences with: "She rolls about eight degrees each way and pitches in a short steep sea, staying in the same place and at the same size in the frame; spray comes over the bow now and then. Steep four to six foot seas with whitecaps run past from the right, spray blows off the crests, the horizon is uneven." Keep every other sentence. No rain in any prompt: rain stays code, so one grey choppy loop serves dry wind and every strength of rain.

## 5. Order of the run, gates, and how each loop is finished

1. **Balance.** Read it. Stop if it is under the first call's cost plus the reserve (§7).
2. **Rehearse at 360p** (21 each): day-clear first. Judge motion only (does she stay put, does the water loop plausibly, does anything grow on the boat). Adjust the prompt once if needed. Rehearse an edited scene only after its start frame has passed the boat check.
3. **Buy the 4K take** for a scene only when its rehearsal passes. Order: day-clear, night-clear, day-overcast, dusk-clear, day-overcast-choppy (the one most likely to need its retake goes last, so the others are safe).
4. **Gates on every 4K take** (plan §5 of `hero-cinematic-plan.md`, with Version 52's own):
   - five antennas, the radar mast, both spotlights and every rail in every 12th frame;
   - RENEGADE, the bird and COAST TO COAST readable and unchanged on the hull, the wheelhouse front and the cabin side, at full size, in frames at 0, 25, 50, 75 and 100%;
   - the boat's box moves less than 1.5% of the frame's width through the take (calm scenes), so she stays inside the hero panel and the weather mask;
   - nothing new: no people, birds, wake, outriggers, text;
   - night: the lights hold their colours and do not flicker.
5. **If lettering softens but the take is otherwise good: repair, don't re-buy.** The boat is rigid and nearly still, so her pose can be tracked through the take (`/home/claude/rw/livery/track.py`) and Jimmy's own hull and wheelhouse lettering, lifted from the start frame, laid back in every frame with the take's light (`comp.py`). This is the same free route that lettered the old loops; here it restores his artwork instead of adding ours.
6. **Loop** (as before, `rw/work/loop3.py`): cut where the boat's pose at the end matches the start (search the last third for the frame nearest frame 1 by the tracked pose), then cross-fade the WATER only over 1 s (24 frames) across the seam, the boat taken from one side. Check: the seam's frame-to-frame step is no larger than the median step between ordinary frames.
7. **Encode** (as before, `rw/work/finalize6.py`), 24 fps, no audio, `+faststart`:

   | File | Size | AV1 (libsvtav1) | HEVC (libx265, `hvc1`) | H.264 (libx264 high) | Target |
   |---|---|---|---|---|---|
   | `{scene}.l.v52.{av1,hevc,h264}.mp4` | 1920 × 1080 | 10-bit, CRF tuned to size | CRF tuned | CRF tuned | 2 to 3 MB each |
   | `{scene}.p.v52.{av1,hevc,h264}.mp4` | 1280 × 720 | same | same | same | 1 to 1.5 MB each |

   The poster of each scene is frame 1 of its loop: `public/hero/{scene}-l{960,1280,1920}.v53.{avif,webp}` (a new `STILL_VERSION`, because the frame is no longer Jimmy's untouched rendering), with the IPTC "generated" label.
8. **Upload folder: `renegade-v52-upload/`** (built at `/home/claude/rw/upload/renegade-v52-upload/`, a copy in `/mnt/user-data/outputs/`): the 24 scene loops (4 scenes × 2 sizes × 3 codecs), and the 6 `day-overcast-choppy.*` in its `renegade-choppy-clips/`. Casey drags the whole folder into `hero/renegade-hero-videos/` in the R2 dashboard, as with every set before. Then all 30 must answer `206` and `video/mp4` to a range request before `main` moves.
9. **Site, when the files are on R2** (`src/data/scenes.ts` is already set up for it): `SCENES` gets `day-overcast` and `dusk-clear` back (and `BORROW`, `GREY`, `SEA_CLIPS` as they were on Dec 17), `LOOPS = true`, `STILL_VERSION = 'v53'`; the phone file is chosen by screen width (see §6); the `codecs` strings in `CODECS` are read again from the new files (`npm run test:scene` checks them); `python3 -I scripts/hero/sky-bounds.py` with the loops named in its `LOOPS`; the weather mask re-made if the choppy boat leaves it; `drift.ts` and the `sway` effect then stand down by themselves under a playing loop (hero.ts) and stay as the fallback where the loop cannot play. Full `npm test` and `review.mjs` in Chrome and WebKit before anything ships.

## 6. Phone versions: the desktop clip, scaled. No second generation

**Yes, the phone file can come from the desktop master, and it should.** Since Version 52 the hero uses one 16:9 plate at every size: on a phone the picture panel is about 1.38 wide to 1 tall and shows the right three quarters of the frame, where the boat is. A separately generated 9:16 take would show a different boat pose, need its own masks and sky limits, and cost the same again.

- **Recommended:** `p` is the whole 16:9 loop scaled to **1280 × 720**. Same geometry as the desktop file and as the still under it, so every mask, the weather card's sky limits and the layout hold with no new code. On a 390 px phone at 3× the frame is drawn about 1,540 px wide: 1280 is honest for moving water.
- **Possible later, not needed now:** crop the master to the boat's side (x from 26% to 100%, all of its height: 2842 × 2160) and encode that at 1420 × 1080. It is a third sharper for the same bytes, but the hero would have to place a second shape of frame; only worth it if the scaled file looks soft on a real phone.
- hero.ts today picks `p` by orientation through `PORTRAIT`, which no longer matches anything. When the loops go in, pick `p` by width instead (`(max-width: 47.99em)`), for the clip only.

## 7. Credits

| Item | Each | Count | Credits |
|---|---|---|---|
| Start-frame edits (dusk, overcast, choppy), Nano Banana 3, 2K | 6 (to confirm) | 3 | 18 |
| Retry of one start frame | 6 | 2 | 12 |
| Rehearsals, 360p, 10 s | 21 | 5 | 105 |
| Second rehearsal after a prompt fix | 21 | 2 | 42 |
| 4K takes, 10 s | 211 | 5 | 1,055 |
| **Planned** | | | **1,232** |
| Reserve: one 4K retake and change | | | 268 |
| **Total to have on the account** | | | **1,500** |

Balance is 50 today, so Casey needs to add **about 1,450** (1,500 gives the full reserve on top of the 50).

Stop rules, as on Dec 15: read the balance before the first call; stop and report if any call costs more than 1.5 times its line here; never spend the reserve without Casey's yes; if two 4K takes of one scene fail the gates, stop on that scene and ship it as its nearest neighbour (dusk as day, choppy as overcast) rather than buy a third.

If the money is tight, the order of what to drop: choppy (232 with its rehearsal and still), then dusk (238). Day, night and overcast are the three that carry the site: 738 with rehearsals and one still.

## 8. What Casey is asked for

1. Credits on the Runway account: about 1,450 more.
2. A yes in the chat for the run (and it is a yes for this list only).
3. Afterwards, the upload: drag `renegade-v52-upload/` into `hero/renegade-hero-videos/` on R2.
