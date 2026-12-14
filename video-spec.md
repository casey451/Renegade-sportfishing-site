# Renegade hero video: realism spec and production brief (v2, cruising concept)

For: Claude Code (site build) and whoever runs the video generation tool.
Written: December 14, 2026. Prices and model rankings change fast, so re-check section 2 before spending.
Replaces: `video-spec-v1.md` (the earlier drifting-and-casting concept, kept for reference; its fishing-gear research is no longer needed for the hero).
Companion file: `notes.md` (same folder) holds the business and site decisions.

---

## 0. What changed from v1

Casey changed the hero on Dec 14:
- **The whole ship, underway, cruising.** No casting, no rods in use, no people visible (everyone is inside).
- **The boat stays fixed in the frame.** It is a tracking shot: the camera runs alongside at the boat's speed, so the water, bow wave, wake and spray move past while the boat holds its place on screen.
- **San Diego on the horizon.** The boat is about 7 to 8 miles offshore, with a faint outline of Point Loma and the city behind it.
- **Seagull shadows stay**, now passing over the water and across the hull.

Kept from v1: white hull and RENEGADE at the Daiwa lettering size, time-of-day and weather variants, phone versions, name safe zones, loop rules, file targets.

---

## 1. What this video is, in one paragraph

A calm, cinematic, endlessly looping tracking shot of the sportfishing boat **Renegade** cruising offshore of San Diego at about 10 to 11 knots. The camera runs alongside from slightly forward of the beam, low over the water, so we see the whole ship in a three-quarter bow view with the **RENEGADE** name readable on the forward hull. The boat holds still in the frame while the sea moves: bow wave curling white off the stem, water rushing aft along the hull, the wake spreading behind, the boat gently pitching and rolling over long swells. Far behind it, low on the horizon, is the faint outline of Point Loma and the San Diego skyline. No people. It must look like real footage shot from a chase boat, not AI, and loop with no visible seam. The site plays the version that matches San Diego's real time of day and weather.

**Hard rules**
1. Nobody should be able to tell it is AI.
2. No people visible anywhere (deck empty, cabin windows dark or reflective by day, warm-lit but empty by night).
3. The boat's position and size on screen stay fixed; only natural pitch, roll and heave.
4. The RENEGADE name is always readable and never covered by site UI.
5. Loop seam must be invisible.
6. Every version has a matching portrait (phone) version framed for the phone, not a crop.
7. Files as small as possible (section 10).

---

## 2. Which video service to use (re-checked Dec 14, 2026 for a tracking shot)

### Recommendation (unchanged, with one addition)
**Use Runway as the account and generate with Alibaba's HappyWan first. Add Seedance 2.5 to the test alongside Kling 4.0.**

Why HappyWan still leads for this shot:
- **Realism:** tied for #1 on Artificial Analysis's image-to-video leaderboard (blind human votes, viewed Dec 14, 2026). Seedance 2.5 is #3, Kling 4.0 is #8, Veo 3.1 has fallen to #34.
- **Holding a subject in frame during a camera move:** in a same-prompt crane-shot test by Flick (Dec 9, 2026, one take per model, and Flick sells the tool), HappyWan kept the subject in frame through the move while Kling 4.0 let her drop out of frame. Keeping the boat fixed on screen is exactly this skill.
- **Loop control:** supports first and last frame, so the same still can start and end the clip.
- **Cost:** Alibaba lists HappyWan at about $0.20/s at 1080p, so a 10 s take is about $2. Runway's API lists it from $0.05/s.

Why Seedance 2.5 joins the test: a Dec 8, 2026 comparison (PC Tech Mag) says testers rate Seedance 2.5 slightly higher for hitting exact first and last frames, which matters for the loop. That claim is attributed to unnamed testers, not the magazine's own test, so treat it as a lead to check, not a fact.

Kling 4.0 stays as the backup: first and last frames, up to 10 keyframes, 30 s clips, about $0.235/s at 1080p on fal. Kuaishou says Kling 4.0 has more stable motion for tracking and orbit shots (vendor claim). Commercial use allowed for paying members; Kuaishou keeps a broad license to use your content.

### Comparison table
| Model | Realism (AA image-to-video, Dec 2026) | First + last frame | Max res / length | Price (1080p, per sec) | Notes |
|---|---|---|---|---|---|
| **HappyWan** (Alibaba, Dec 7, 2026) | #1 tie, Elo 1186 | Yes | 1080p / 45 s | ~$0.20 (Alibaba) | Kept subject framed in a camera-move test; license terms not checked |
| **Seedance 2.5** (ByteDance) | #3, Elo 1158 | Yes (reported strongest on exact frames) | up to 4K / 30 s | from ~$0.20 (Runway) | BytePlus itself is not in the US; use it through Runway or fal |
| **Kling 4.0** (Kuaishou) | #8, Elo 1137 | Yes, plus up to 10 keyframes | 1080p / 30 s | ~$0.235 (fal) | Vendor claims stable tracking shots |
| **Gemini Omni Flash 1.2** (Google) | #21, Elo 1083 | Yes (3 to 10 s with frames set) | 720p native / 15 s | ~$0.104 | 720p native is too soft for a hero |
| **Google Veo 3.1** | #34, Elo 950 | Yes | 1080p / 8 s | $0.20 video-only | API previews shut down Oct 22, 2026; no Veo 4 |
| **Runway Gen-4.5** | not on board | Keyframes | 720p native / ~10 s | $0.12 | Low native res |
| **Luma Ray 3.2** | not on board | Loop feature, 5 s only | 1080p / 5 or 10 s | credits | Too short |
| **OpenAI Sora** | n/a | n/a | n/a | n/a | OpenAI announced on Mar 24, 2026 it is discontinuing Sora, app and API |

### Bake-off before committing (about $20 to $40)
1. Make the **Day / Clear** landscape keyframe still (section 7).
2. Run it through **HappyWan, Seedance 2.5 and Kling 4.0**, 3 takes each, 10 s, 1080p, same prompt, same still as first and last frame.
3. Score every take with the checklist (section 11), above all: boat holds still in frame, bow wave and wake look right at real speed, coastline stays put, loop seam.
4. Produce all variants with the winner. Jimmy watches the final; if a San Diego skipper sees nothing wrong, it passes.

### Not verified
HappyWan's commercial license terms; whether Runway's terms or the model maker's govern third-party models inside Runway; Runway app (not API) pricing for those models. Leaderboard ranks move weekly; re-check on the day.

### Honest alternative
Real footage is the surest way not to look AI. A chase-boat shoot of the real boat for one morning and one evening run past Point Loma would cover dawn, day and dusk; AI covers night, fog and storm.

---

## 3. The boat (fixed livery)

Use the real boat's look from the real DAIWA PACIFIC photos in `source-images/` (for example `23f36b75-image.jpg`, `26500764-image.jpg`, `72f3b486-image.jpg`), not the AI renderings. The current mockup hero (`mockup/05-hero-desktop.png`) shows the intended full-ship view.

- **Hull:** white / off-white, as in the real photos. 60 x 18 ft sportboat (hmlanding.com spec), raked bow, high flared forward topsides.
- **Stripes:** thin dark green sheer stripe under the name and green boot stripe at the waterline.
- **Rail:** stainless pipe rail on stanchions along the bulwark.
- **Name:** **RENEGADE** in the Renegade brush logotype, **same position and size as the current "DAIWA PACIFIC" lettering** (forward topsides, just below the rail, above the sheer stripe), both sides. Not the oversized lettering in the renderings.
- **Cabin "Dp" monogram:** remove, or a small Renegade seagull mark in the same spot.
- **Superstructure:** white two-level cabin, dark wraparound windows, radar arch with radome, whip antennas, as in the real photos.
- **Underway details:** deck empty; rods, if any, stowed upright in racks (or none); no flags flapping wildly; no visible exhaust smoke.
- No other text or logos.

---

## 4. The boat underway: what real looks like

**Speed.** H&M Landing lists the Daiwa Pacific's cruise at **11 knots**. Use 10 to 11 knots: about 5.3 to 5.7 m/s, so the water rushes past the hull at roughly one hull length every 3 to 3.5 seconds. That rate is the single best realism check for speed.

**Bow and stern waves.** The common hull-speed rule is about 1.34 x the square root of waterline length in feet (Wikipedia, "Hull speed"). For a waterline of roughly 50 to 55 ft (not measured; a 60 ft boat's waterline is shorter than its overall length) that is about 9.5 to 10 knots, so at 11 knots the boat runs right around its hull speed. Near hull speed the bow and stern waves reinforce each other and get large (same source). So:
- A **clear bow wave** curls off the stem and folds into white water along the forward third of the hull.
- A **trough** along the middle of the hull, so the green boot stripe shows more amidships.
- A **pronounced stern (quarter) wave** rolling off the stern, the stern sitting slightly lower (squat), white prop wash directly astern.
- No planing, no bow lifted clear of the water; this is a heavy displacement-style boat, not a speedboat.

**Wake.** In deep water a moving boat's wake spreads in a V with a half-angle of about **19.5 degrees** no matter the speed (Kelvin wake pattern, Wikipedia): two arms of feathery diagonal waves plus curved transverse waves inside the V. In a tracking shot from forward of the beam, most of the wake trails off frame behind the stern; what shows is the quarter wave and the first diagonal arm spreading toward camera-right.

**Motion in swell.** Long, gentle swells (San Diego's offshore waters are sheltered by the Channel Islands and Point Conception, with wave heights inside the Bight less than half the open ocean's; USGS). The boat:
- pitches 1 to 3 degrees and heaves gently as it rides over each swell, with a slow, irregular rhythm;
- rolls a few degrees, lagging the swell;
- now and then the bow meets a swell and throws a **soft sheet of spray** sideways off the flare; no slamming, no green water over the bow (keep it peaceful).

**Water.** Deep cobalt to navy offshore in sun, slate under cloud; foam lace and small bubbles streaming aft; real-size droplets for a 60 ft boat; real-time speed, never slow motion.

---

## 5. Where the camera is, and what San Diego looks like from there

### Position and heading
Put the camera (and the boat) about **7 nautical miles (8 statute miles) south-southwest of the tip of Point Loma**, around 32.56 N, 117.30 W, looking **north-northeast (bearing about 25 to 45 degrees)** at the boat, with the coast behind it. This is on the run between San Diego Bay and the Coronado Islands, where local boats often fish, so the angle is believable. (Positions here are my own calculation from approximate coordinates; good enough for an art direction, not navigation.)

The boat heads roughly northwest (home toward Point Loma), bow pointing frame-left, port side toward camera.

### What is visible on the horizon (calculated, camera 10 to 30 ft above water, standard refraction)
| Feature | Distance | Bearing from camera | Approx. visible height | Angle above horizon |
|---|---|---|---|---|
| Point Loma ridge and Old Point Loma Lighthouse (422 ft, NPS) | ~7.4 nmi | ~24 deg | ~125 m | ~0.5 deg |
| Point Loma tip (sea level) | ~7.0 nmi | ~25 deg | below horizon | 0 |
| Downtown San Diego towers | ~11.7 nmi | ~37 deg | ~130 m of ~150 m | ~0.33 deg |
| Coronado strand, Hotel del, condo towers | ~9.6 nmi | ~40 deg | 20 to 40 m | ~0.05 to 0.1 deg |
| Mount Soledad | ~17 nmi | ~9 deg | ~210 m | ~0.4 deg |
| Cowles Mountain and inland ridges | ~20 nmi | ~42 deg and right | 400 m and up | 0.6 to 1+ deg |

What that means on screen:
- **The whole coastline is a thin band less than about 1 degree tall** sitting right on the horizon. With an 85 mm look on a 1920 px frame that is roughly 30 to 80 px; a longer lens (135 to 200 mm look) makes it two to three times taller. That is the "brief outline" Casey described.
- From this angle (south-southwest), **downtown's towers appear about 12 degrees to the right of Point Loma, across the bay entrance**, above the low Coronado strand. From farther west (due southwest or west), Point Loma's ridge hides downtown, so keep the camera south-southwest.
- Left to right: the Point Loma ridge rising to its highest point near the old lighthouse and dropping to the tip, a gap at the bay entrance, the small downtown skyline cluster over the flat Coronado strand, and pale inland ridges and mountains behind.
- **Earth's curvature hides the bottom of everything:** the shoreline, beaches and the tip itself are below the horizon. Only the upper ridge, towers and mountains show. No surf line, no beach.
- **Haze:** at 7 to 20 nmi the coast is always softened, lower contrast and bluish. Crispest on clear winter days after rain; often gone entirely in the marine layer.
- Avoid: a big, detailed, close-up skyline; the Coronado Bridge as a hero feature (it is low and far, a faint arc at most); any landmark that doesn't exist.

### Light by time of day (from this heading)
- **Dawn:** the sun rises over the inland mountains, to the right of frame (east-northeast in June, east-southeast in December). The coast is a soft silhouette against a glowing sky; the boat is side-lit from the right; the name side is in gentle shade but readable.
- **Midday:** sun high; bright white hull, short shadows, sparkling water; coast pale and hazy.
- **Dusk:** the sun sets over the ocean behind and to the left of the camera, so warm gold light falls straight onto the boat's port side, the name, and the west-facing cliffs of Point Loma. The best-looking variant.
- **Night (moonlit):** silver-blue moonlight on the water; the coast becomes a low string of city lights with the downtown towers lit and a faint sky glow; Point Loma a dark ridge with few lights. The boat shows standard navigation lights (red sidelight on the port side facing camera, white masthead light) and warm, empty-looking cabin windows. **No lighthouse flash** (a flash on its own timing would expose the loop). Natural low-light grain, low contrast.

### Weather variants
- **Clear:** as above.
- **Overcast:** flat soft light, slate water, no glitter, coast muted gray.
- **Fog / marine layer:** San Diego's marine layer is cool ocean air trapped under warm air, thickest around sunrise and in May and June (10News San Diego). Coast hidden; at most the Point Loma ridge top just showing above a low fog bank. Visibility a few hundred yards, glassy water.
- **Storm (keep it calm enough to be cruising):** a rain squall: dark gray sky, rain dimpling the water, wind chop with scattered whitecaps, more pitching and spray. Coast hidden in rain.

### Which clip to play (logic for Claude Code)
SunCalc for San Diego (32.715 N, 117.161 W): sun below -6 degrees = Night; -6 to +10 degrees in the morning = Dawn, in the evening = Dusk; above +10 = Day. Weather from the National Weather Service API (api.weather.gov, free, no key, send a User-Agent), mapped to Clear / Overcast / Fog / Storm, cached about 15 minutes, defaulting to Clear if the call fails. Open-Meteo's free tier is non-commercial only. (The build packet already routes this through one small cached Worker.)

---

## 6. Camera and framing

### The shot
- **Tracking shot from a chase boat (or a low drone) running alongside at the boat's speed.** The boat holds its place in frame; the sea moves. A gyro-stabilized mount: no shake, no drift, no zoom. The boat's natural pitch, roll and heave are the only motion it has on screen.
- **Angle:** three-quarter bow view, about 30 to 40 degrees forward of the beam, bow toward frame-left, the whole ship in frame (bow to stern, rail to waterline, radar arch top).
- **Camera height:** about 6 to 10 ft above the water: low enough to feel heroic and keep the deck out of view, high enough that swell tops don't hide the waterline. A low angle makes a subject look bigger and more powerful (Adobe's guide to low-angle shots).
- **Lens:** 85 to 135 mm full-frame look from roughly 60 to 120 m away (landscape). A telephoto compresses distance and makes far objects look closer (StudioBinder), so it also lifts the San Diego outline. Portrait: longer (135 to 200 mm look).
- **Depth of field:** the whole boat sharp; the coast naturally soft from haze, not from blur.
- Natural 180-degree motion blur at 24 or 30 fps. No slow motion, no speed ramps, no lens-flare gimmicks.

### Name safe zone and UI zones (percent of frame, origin top-left)

Matches the current mockup hero (`mockup/05-hero-desktop.png`).

**Desktop landscape (16:9)**
| Zone | x | y | Rule |
|---|---|---|---|
| Nav bar | 0 to 100% | 0 to 9% | Transparent nav |
| Boat (whole ship) | 42 to 100% | 4 to 62% | Keep clear of opaque UI |
| **Name safe zone** | **48 to 78%** | **32 to 48%** | Nothing ever overlaps |
| **Coast band** (San Diego outline on the horizon) | 0 to 46% | 39 to 47% | Keep headline text off it |
| **Headline + Book Now** | **4 to 36%** | **50 to 82%** | Over open water, light scrim allowed; a short eyebrow line may sit at y 30 to 37% |
| Bottom band | 0 to 100% | 86 to 100% | Pause button, live readout |

**Phone portrait (9:16)**
The full ship in portrait needs a more bow-on angle (bow about 30 degrees off the camera line) so the boat is taller than it is wide.
| Zone | x | y | Rule |
|---|---|---|---|
| Nav bar | 0 to 100% | 0 to 8% | |
| Sky, coast band at the horizon | 0 to 100% | 8 to 34% (coast band about 29 to 34%, mostly beside the cabin) | Keep text off the coast band |
| Boat (whole ship) | 10 to 90% | 26 to 64% | Keep clear. Fable Dec 14: tall phones (19.5:9) crop about 9% off each side of a 9:16 clip, so 4 to 96% would cut the bow and stern |
| **Name safe zone** | **18 to 82%** | **44 to 54%** | Nothing ever overlaps |
| **Headline + Book Now** | **6 to 94%** | **68 to 92%** | Over water, bottom gradient scrim |
| Home indicator margin | 0 to 100% | 92 to 100% | |

On a phone the name will be small in a full-ship view. If it isn't readable on a 390 px wide screen in testing, frame the portrait version tighter (bow and forward half) and say so to Casey; the logo in the nav carries the brand either way.

Keep the same composition in every variant so the UI never moves. Use `object-fit: cover` with an `object-position` that keeps the name zone in view; test at 375x667, 390x844, 430x932, 1366x768, 1920x1080 and 2560x1080.

---

## 7. Production workflow

1. **Keyframe stills first**, one landscape 1920x1080 and one portrait 1080x1920 per variant, composed per section 6, using the real Daiwa Pacific photos for hull shape, stripes and rail. Boat mid-roll at its neutral attitude, no spray in the air.
2. **Name on the still:** paste the vector Renegade logotype at the real lettering size, matched to the hull's curve, light and grain. Keep a no-name version too.
3. **Generate:** image-to-video, **same still as first and last frame**, 10 s, 1080p, the variant prompt (section 9). 3 to 5 takes per variant.
4. **Check the name frame by frame.** If it warps or flickers at all, regenerate from the no-name still and add the name with a planar track in post (After Effects Mocha or DaVinci Resolve Fusion), riding the hull exactly with matching light, grain and motion blur.
5. **Check the coastline** stays fixed and doesn't melt or change shape. If it does, see the plate method in section 8.
6. **Loop** (section 8), **grade** all variants together, **encode** (section 10), **review** (section 11).

32 clips (16 variants x 2 orientations). At about $2 per take and 4 takes each, roughly **$250 to $350**, plus the bake-off.

---

## 8. Seamless loop method for a tracking shot

**Why first = last frame still works:** in a tracking shot the boat stays put, and the water is texture streaming past, so returning to the start frame is natural. The coast barely moves: at 11 knots the boat covers about 57 m in 10 s, and Point Loma is about 13 km away, so the coast would drift only about 0.25 degrees across the frame in the whole clip (my calculation). Holding the coast perfectly still is invisible to viewers and makes the loop clean. **So: coast fixed, water moving.**

**Primary method**
- Same keyframe as first and last frame; trim 1 to 3 frames at the end if it repeats the first frame.
- Clip length a whole multiple of the boat's pitch cycle (for example 10 s with a 5 s or 10 s swell rhythm), so the boat's attitude matches at the seam.
- Verify with ffmpeg `ssim`/`psnr` between the last and first frames and by watching 20 loops on a phone.

**Fallback 1: crossfade on a half-swap.** Split the clip in half, swap the halves, crossfade the new middle over 0.5 to 1.0 s where the water is busiest. Streaming white water hides a crossfade well.

**Fallback 2: separate background plate.** If the coastline or sky warps or wobbles in the generated clip:
1. Take a clean sky + coast plate from the keyframe still.
2. Roto the boat's superstructure where it crosses the horizon (Runway's or After Effects' roto tools), matte the sky above the horizon line.
3. Comp the still plate behind, add matching grain and haze. The sea and boat come from the video; the sky and coast are rock-steady.

**Loop rules**
- No spray burst within 1 s of the seam; at most one or two spray sheets per clip, at irregular times.
- No unique events that would repeat visibly: no birds in the video, no passing boats, no lighthouse flash, no sudden whitecap at the same spot.
- **Never ping-pong** (forward then reversed): reversed water flowing up the hull is instantly fake.
- The gull shadows are a separate overlay (section 12).

---

## 9. Prompts

Use with the keyframe still as first and last frame. Keep the shared block identical across variants; change only the variant line.

### Shared block
> Photoreal documentary footage from a gyro-stabilized camera on a chase boat running alongside at matching speed, long telephoto lens, camera six to ten feet above the water, three-quarter bow view of a white 60-foot San Diego sportfishing boat cruising at about 11 knots, bow toward frame left. The whole boat stays fixed in the same place in frame; only the sea moves past. Dark green sheer stripe and green boot stripe, stainless pipe rail along the bulwark, white two-level cabin, radar arch. Empty deck, no people anywhere, cabin windows dark. A white bow wave curls off the stem and folds into foam along the forward hull; water streams aft along the hull at real speed; a trough amidships; a rolling quarter wave and white prop wash at the stern; the wake spreads behind at a narrow angle. Long, gentle ocean swells; the boat pitches and rolls a few degrees and heaves softly, in an irregular rhythm; once, the bow meets a swell and throws a soft sheet of spray sideways. Deep blue open ocean. Far behind the boat, low on the horizon about eight miles away, the faint hazy outline of Point Loma's ridge and a small distant city skyline over a flat strand, with pale mountains behind; the coastline stays perfectly still. Real-time speed, natural motion blur, realistic scale, subtle film grain. The final frame matches the first frame exactly.

### Avoid list (all variants)
> people, faces, silhouettes in windows, crew on deck, fishing, casting, rods in use, text, letters, logos, watermark, slow motion, speed ramp, camera shake, zoom, drone swoop, boat drifting across the frame, boat changing size, planing hull, bow out of the water, huge waves, green water over the bow, giant close-up skyline, detailed beaches or surf on the coast, lighthouse beam, birds, other boats, lens flare, glossy CGI, plastic hull, warped rails, extra masts, oversized droplets

### Variant lines

**Dawn**
- *Clear:* Just after sunrise, the sun low over the inland mountains to the right of frame; pastel peach and gold sky; the distant coast a soft blue silhouette; the boat side-lit from the right, soft cool shade on the name side; calm swell.
- *Overcast:* Early morning under an even gray cloud deck, soft cool light, blue-gray water, the coast a faint gray line.
- *Fog:* Thick marine-layer fog at first light, visibility a few hundred yards, no horizon and no coast, glassy calm water, moisture beading on the rail.
- *Storm:* Gray dawn rain squall, rain dimpling the water, wind chop with a few whitecaps, more pitching and spray, coast hidden in rain.

**Day**
- *Clear:* Midday sun high, bright white hull, short crisp shadows under the rail, cobalt water with sparkling sun glitter, the coast pale and hazy on the horizon.
- *Overcast:* Midday under flat gray overcast, soft shadowless light, slate-blue water, the coast a muted gray outline.
- *Fog:* Midday marine layer, bright diffuse white-gray haze, the sun a faint disc, coast hidden, calm water.
- *Storm:* Dark gray midday rain squall, steady rain on the water, stronger chop with whitecaps, the boat pitching through spray, wet glistening hull, coast hidden.

**Dusk**
- *Clear:* Golden hour, the sun low over the ocean behind the camera; warm gold light directly on the boat's side and on the distant cliffs of Point Loma; glowing amber water; long soft shadows on the hull.
- *Overcast:* Dusk under broken gray clouds with a thin band of orange low in the west, dim soft light, steel-blue water, coast faint.
- *Fog:* Dusk inside the marine layer, glowing warm-gray light, coast hidden, cabin windows starting to glow warm.
- *Storm:* Dark stormy dusk, heavy clouds lit faintly orange at the horizon, rain on the water, chop and spray, coast hidden.

**Night**
- *Clear:* Moonlit night, silver-blue moonlight and a moon glitter path on the water, deep navy ocean, the distant coast a low line of city lights with a small lit downtown skyline and a faint sky glow, Point Loma a dark ridge; red port running light and white masthead light on, warm-lit empty cabin windows; the bow wave and wake faintly lit by moonlight; natural low-light grain.
- *Overcast:* Night under cloud, no moon, the cloud base faintly lit orange-gray by the distant city, the boat lit by its running lights and cabin glow, dark water with faint highlights in the bow wave.
- *Fog:* Night in fog, running lights and cabin lights glowing in halos, coast hidden, glassy water.
- *Storm:* Night rain squall, rain streaks catching the running lights, wind chop, the boat pitching, coast hidden.

---

## 10. Files, formats and sizes (unchanged from v1)

| File | Size | Codec | Target |
|---|---|---|---|
| Desktop video | 1920x1080, 24 or 30 fps, ~10 s, no audio | AV1 MP4 | 2 to 3 MB |
| Desktop fallback | 1920x1080 | HEVC MP4 (`hvc1`), then H.264 MP4 | 3 to 4 MB |
| Phone video | 720x1280, portrait version | AV1 + HEVC/H.264 fallback | 1 to 2 MB |
| Desktop poster | 1920x1080 | AVIF (WebP fallback) | 80 to 150 KB |
| Phone poster | 1080x1920 | AVIF (WebP fallback) | 60 to 120 KB |
| Placeholder | ~32 px, blurred | inline base64 | under 1 KB |

Moving white water is harder to compress than the old drifting shot; if a file runs over target, lower CRF in small steps before dropping resolution, and check the bow wave doesn't turn to mush.

Safari plays AV1 only with AV1 hardware (iPhone 15 Pro and newer, M3 Macs, M4 iPad Pro); older devices need HEVC or H.264 (Bitmovin, Apr 2026). List sources AV1, then HEVC, then H.264, each with exact `type`/`codecs`.

```
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libsvtav1 -crf 38 -preset 4 -g 240 -pix_fmt yuv420p10le -movflags +faststart desktop_av1.mp4
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libx265 -crf 28 -tag:v hvc1 -pix_fmt yuv420p -movflags +faststart desktop_hevc.mp4
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libx264 -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart desktop_h264.mp4
```

Loading rules: `<video autoplay muted loop playsinline preload="none" poster=...>`, load only the matching variant after first paint; poster must look great alone because **iPhone Low Power Mode blocks autoplay** (WebKit bug 216887) and so do some data savers; respect `prefers-reduced-motion` and Save-Data (poster only); pause when off screen; pause button (WCAG 2.2.2, as in the packet); scroll-linked parallax on phones, no gyroscope; mouse parallax on desktop only.

---

## 11. Realism review checklist

**Boat in frame**
- [ ] Boat holds the same screen position and size the whole clip; only natural pitch, roll and heave
- [ ] Pitch and roll a few degrees, irregular rhythm, no jitter
- [ ] Hull shape, white color, green stripes, rail and cabin match the real Daiwa Pacific photos
- [ ] Rail stanchions straight and evenly spaced; no warping or merging parts
- [ ] RENEGADE crisp, correctly spelled, correct size and spot, rides the hull exactly every frame
- [ ] No people, silhouettes or hands anywhere; no other text or logos

**Water at speed**
- [ ] Water streams past at about one hull length every 3 to 3.5 s (10 to 11 kn)
- [ ] Bow wave curls off the stem into white water along the forward hull
- [ ] Trough amidships, quarter wave and prop wash at the stern; stern slightly squatted
- [ ] Wake spreads at a narrow V (about 19.5 degrees each side), not a wide fan
- [ ] Spray is occasional, soft and real-sized; no slamming
- [ ] No impossible flow (water climbing up, reversing, boiling, melting)

**Background**
- [ ] Coast is a thin, hazy band right on the horizon, under about 1 degree tall
- [ ] Point Loma ridge on the left, small downtown cluster to its right, flat strand, pale mountains; no beaches or surf visible
- [ ] Coast stays fixed and keeps its shape all clip
- [ ] Hidden entirely in fog and storm variants

**Light and camera**
- [ ] Light direction matches the variant (dawn from the right, dusk from behind the camera, night moon plus city lights)
- [ ] Night: red port light, white masthead light, warm empty windows, no lighthouse flash
- [ ] Natural motion blur and grain; nothing glossy or CGI; no slow motion
- [ ] Name in its safe zone in both orientations; coast band clear of text

**Loop**
- [ ] 20 loops in a row on a phone and desktop: no jump, flash, stutter, or repeating event noticed
- [ ] No spray burst near the seam; boat attitude matches at the seam

**Final test**
- [ ] Jimmy or another San Diego skipper finds nothing wrong
- [ ] Someone who doesn't know it's AI, asked "where was this filmed?", doesn't question it

---

## 12. Seagull shadows (separate overlay, not in the video)

Casey wants occasional seagull shadows passing over, on the water and across the hull. They live in a separate overlay the site triggers at random, so they never repeat on the loop.

**Build:** a soft, blurred gull silhouette (slim pointed wings, short body) as an SVG or CSS element, under 2 KB each, with `mix-blend-mode: multiply`, animated with CSS transforms. No extra video file.

**Behavior that reads as real on a moving boat**
- Gulls often follow boats, so relative to the boat (and our camera, which moves with it) a following gull is only slowly overtaking, falling back or sliding sideways. Make each shadow cross the frame **slowly, in about 2 to 5 seconds**, not zip across.
- Mostly travel along the boat's direction (frame-left or frame-right), with a slight diagonal; vary it each time.
- **Path:** start on the water, slide onto and across the white hull, then off onto the water again.
- **On the hull:** clearer, about 0.12 to 0.20 opacity, wings and body readable, skewed to the hull's angle.
- **On the water:** very faint, about 0.04 to 0.08 opacity, and broken up (displaced by a subtle animated noise filter, or broken into soft blotches), because shadows on a rippled sea barely show.
- A slow wing-flap pulse now and then, mostly gliding.
- Interval random, about **45 to 120 s**; vary size, path and angle; never the same twice in a row.
- **Sun-matched:** shadow offset and stretch follow the sun's azimuth and altitude from SunCalc relative to the fixed camera heading (about 25 to 45 degrees); sharper and shorter at midday, longer, softer and fainter near golden hour.
- **Only in sunny daytime variants:** Day/Clear, and Dawn/Clear and Dusk/Clear while the sun is above about +10 degrees. Never at night, overcast, fog or storm.
- Disable with `prefers-reduced-motion`.

**Optional: a rare distant gull in the sky.** Only if it truly reads real in testing: a tiny (a few pixels), distant gull gliding across the sky band above the horizon, at most once every few minutes, as a small animated sprite. Hand-made flapping silhouettes look fake fast, so test it with someone who doesn't know about it; if anyone notices it as an effect, drop it. The shadows are the must-have.

---

## 13. Sources

Video services
- Artificial Analysis image-to-video leaderboard (viewed Dec 14, 2026): https://artificialanalysis.ai/video/leaderboard/image-to-video
- Runway API models and prices: https://docs.dev.runwayml.com/guides/models/
- HappyWan vs Kling 4.0 same-prompt tests (Flick, Dec 9, 2026): https://flick.art/blog/happywan-vs-kling-4
- HappyWan vs Seedance 2.5 vs Kling 4.0 vs Veo 3.1 (PC Tech Mag, Dec 8, 2026): https://pctechmag.com/2026/12/happywan-vs-seedance-2-5-vs-kling-4-0-vs-veo-3-1-which-ai-video-model-for-which-shot/
- HappyWan specs and pricing: https://kie.ai/blog/what-is-happywan
- Kling 4.0 (Kling blog, Sep 30, 2026): https://kling.ai/blog/kling-4-vs-3?tab=all ; fal: https://fal.ai/learn/tools/what-is-kling-4-0
- Kling 4.0 and Seedance 2.5 API prices (Oct 24, 2026): https://aireiter.com/blog/kling-4-0-api-pricing-fal-cost-vs-seedance-vidu
- Seedance 2.5 (BytePlus, Aug 6, 2026): https://byteplus.com/en/blog/dreamina-seedance2-5
- Gemini Omni and Veo status: https://geotoolbox.ai/blog/gemini-omni ; https://oakgen.ai/blog/veo-4-first-look-whats-new
- Luma Ray 3.2: https://help.artlist.io/hc/en-us/articles/38170367259933-Luma-Ray-3-2
- Sora discontinued (Engadget): https://www.engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html
- Commercial-use rules for Runway and Kling (HackerNoon, Aug 14, 2026): https://hackernoon.com/can-you-use-ai-generated-video-commercially-heres-the-checklist-tool-by-tool

Boat physics and geography
- Daiwa Pacific specs, 11 kn cruise: hmlanding.com/boat/daiwa-pacific (see notes.md)
- Hull speed: https://en.wikipedia.org/wiki/Hull_speed
- Kelvin wake angle: https://en.wikipedia.org/wiki/Kelvin_wake_pattern
- Horizon distance with refraction (SDSU): https://aty.sdsu.edu/explain/atmos_refr/horizon.html
- Old Point Loma Lighthouse at 422 ft (NPS): https://www.nps.gov/cabr/learn/historyculture/the-lighthouses-of-cabrillo-national-monument.htm
- SoCal wave climate (USGS): https://pubs.usgs.gov/publication/70033835
- Marine layer (10News San Diego): https://www.10news.com/weather/weather-news/what-is-the-marine-layer-and-why-does-it-clear-on-some-days-and-not-others
- Open-Meteo marine API terms: https://open-meteo.com/en/docs/marine-weather-api

Camera and web
- Low-angle shots (Adobe): https://www.adobe.com/creativecloud/video/hub/ideas/what-is-a-low-angle-shot
- Telephoto compression (StudioBinder): https://studiobinder.com/camera-shots/camera-lenses/telephoto-lens-shot
- AV1 on Apple devices (Bitmovin, Apr 2026): https://bitmovin.com/blog/apple-av1-support/
- iOS Low Power Mode blocks autoplay (WebKit bug 216887): https://bugs.webkit.org/show_bug.cgi?id=216887

**Estimates and calculations, not measured (flagged in the text):** the boat's waterline length and hull speed, camera position and horizon table (computed from approximate coordinates, building and hill heights, and standard refraction), coast drift over the loop, the RENEGADE lettering height, gull shadow behavior. Not verified: HappyWan license terms, Runway in-app pricing for third-party models, Seedance 2.5's first/last-frame accuracy, NWS API terms.
