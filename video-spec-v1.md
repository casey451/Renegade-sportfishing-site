# Renegade hero video: realism spec and production brief

For: Claude Code (site build) and whoever runs the video generation tool.
Written: December 14, 2026. Prices and model rankings change fast, so re-check section 2 before spending.
Companion file: `notes.md` (same folder) holds the business and site decisions.

---

## 0. What this video is, in one paragraph

A quiet, cinematic, endlessly looping shot of the sportfishing boat **Renegade** drifting offshore of San Diego. The camera sits low, close to the waterline, looking up at the bow so the **RENEGADE** name on the hull is clearly readable. Swells lift the hull and slap gently against it. Now and then a rod tip flicks above the rail and a live bait arcs out and lands with a small splash; lines run from the rail down into the water. **No people are visible. No fish are caught.** It must look like real footage filmed by a good cinematographer, not AI. It must loop with no visible seam. The site picks the version that matches San Diego's real time of day and weather right now.

**Hard rules**
1. Nobody should be able to tell it is AI. Every rule below serves that.
2. No people visible on board (no faces, bodies or hands). Rod tips and line only.
3. The RENEGADE name is always readable and never covered by site UI.
4. Loop seam must be invisible.
5. Every version has a matching portrait (phone) version framed for the phone, not a crop.
6. Files as small as possible (targets in section 10).

---

## 1. The boat (fixed livery, settled by Casey on Dec 14)

Use the real boat's look, from the real DAIWA PACIFIC photos in `source-images/` (for example `23f36b75-image.jpg`, `26500764-image.jpg`, `72f3b486-image.jpg`), not the AI renderings.

- **Hull:** white / off-white, the same as the real Daiwa Pacific photos. 60 x 18 ft steel/fiberglass sportboat (hmlanding.com spec), sharp raked bow, high flared forward topsides.
- **Stripes:** keep the two dark green stripes seen in the real photos: a thin sheer stripe just under the name, and a boot stripe at the waterline.
- **Rail:** stainless pipe rail on stanchions running along the top of the bulwark, as in the real photos.
- **Name:** **RENEGADE** in the Renegade brush logotype (from the flyer/logo in `source-images/`), **in the same position and at the same size as the current "DAIWA PACIFIC" lettering**: on the forward topsides, just below the rail, above the green sheer stripe, on both sides. Do **not** copy the oversized lettering in the AI renderings. In the real photos the lettering is roughly a quarter of the hull's visible length; measure the real lettering height on the boat (likely around a foot or so, not verified) and match it.
- **Small "Dp" monogram** on the cabin front: replace with nothing, or a small Renegade seagull mark, same size and spot. Keep it subtle.
- **Superstructure:** white two-level cabin, dark wraparound windows, radar arch with a Furuno radome, tall whip antennas. These are mostly above frame in the hero but must be correct if visible.
- Nothing else carries text: no brand logos on reels, no other lettering.

**Why the name goes in post, not in the prompt:** AI video models garble text, and a flickering or misspelled name is the fastest way to look fake. See section 7.

---

## 2. Which video service to use (recommendation as of Dec 14, 2026)

### Recommendation
**Use Runway as the account, and generate with Alibaba's HappyWan model first, with Kling 4.0 as the backup.**

Why:
- **Realism:** On Artificial Analysis's image-to-video leaderboard (blind human votes, checked Dec 14, 2026), HappyWan is tied for #1 (Elo 1186, with audio; #1 on the silent board too). Kling 4.0 is #8 (Elo 1137). Google's Veo 3.1 has fallen to #34.
- **Seamless loops:** Both support **first and last frame (keyframe) control**, so you can feed the **same still as the first and last frame**, which is the clean way to make a true loop. HappyWan: 2 to 45 s clips, 480p/720p/1080p. Kling 4.0: 3 to 30 s, up to 10 keyframes, 720p/1080p.
- **One place, US terms:** Runway's API lists HappyWan, Kling 4.0, Seedance 2.5 and Gemini Omni side by side, so the bake-off below happens in one account with one bill. Runway says it does not claim ownership of your inputs or outputs, and commercial use is allowed on its plans (watermark removed from the Standard plan up).
- **Cost is small:** Runway's API lists HappyWan from $0.05/s and Kling 4.0 from $0.157/s. Alibaba's own HappyWan price is $0.20/s at 1080p, so a 10 s 1080p take is about $2. Kling 4.0 at 1080p on fal is $0.235/s, about $2.35 a take.

### How the leading options compare

| Service / model | Realism (AA image-to-video, Dec 2026) | First + last frame (loop control) | Max res / length | API | Price (1080p, per sec) | Notes |
|---|---|---|---|---|---|---|
| **HappyWan** (Alibaba, released Dec 7, 2026) | #1 tie, Elo 1186 | Yes | 1080p / 45 s | Yes (Alibaba Model Studio, Runway, others) | ~$0.20 (Alibaba) | Newest; commercial terms not checked yet |
| **Kling 4.0** (Kuaishou) | #8, Elo 1137 | Yes, plus up to 10 keyframes | 1080p (10-bit HDR "coming soon") / 30 s | Yes (fal, Runway) | ~$0.235 (fal) | Commercial use allowed for paying members; Kuaishou keeps a broad license to use your content |
| **Seedance 2.5** (ByteDance) | #3, Elo 1158 | Not documented | up to 4K / 30 s | Yes (Runway, fal US; BytePlus itself not in the US) | from ~$0.20 (Runway) | Strong realism; loop control unconfirmed |
| **Gemini Omni Flash 1.2** (Google, replaced Veo in the Gemini app) | #21, Elo 1083 | Yes (3 to 10 s with frames set) | 720p native, 1080p/4K upscaled / 15 s | Yes (Gemini API) | ~$0.104 | Cheap; 720p native is a weakness for a hero |
| **Google Veo 3.1** | #34, Elo 950 | Yes | 1080p, 4K upscale / 8 s | Vertex AI | $0.20 video-only | Veo 3.1 API previews shut down Oct 22, 2026; no Veo 4 announced |
| **Runway Gen-4.5** (Runway's own) | not on the board | Keyframes | 720p native / ~10 s | Yes | $0.12 | Good physics reputation, low native res |
| **Luma Ray 3.2** | not on the board | Built-in loop, **5 s clips only** | 1080p, HDR export / 5 or 10 s | Yes | credits | Loop feature is neat but 5 s is too short |
| **OpenAI Sora** | n/a | n/a | n/a | n/a | n/a | OpenAI announced on Mar 24, 2026 it is discontinuing Sora, app and API |

### Bake-off before committing (about $20 to $40)
Leaderboards measure general realism, not water and boats specifically, and HappyWan is one week old. So run one cheap test first:
1. Make the **Day / Clear** landscape keyframe still (section 7, step 1).
2. Run it through **HappyWan, Kling 4.0 and Seedance 2.5** (Seedance only if its first/last-frame option shows up in Runway), 3 takes each, 10 s, 1080p, same prompt.
3. Score every take against the realism checklist (section 11). Pick the model that wins on water and hull motion, then produce every variant with that model.
4. Have Jimmy watch the winner. If a real San Diego skipper sees nothing wrong, it passes.

### What I could not verify
- HappyWan's commercial-use license terms, and whether Runway's own terms or the model maker's terms govern third-party models used inside Runway. Read both before paying.
- Runway's app subscription prices for third-party models (I saw API prices only).
- Whether Seedance 2.5 supports a last-frame input.
- Leaderboard ranks move weekly; re-check the board the day you generate.

### An honest alternative
The only way to be 100% sure nobody thinks it is AI is to film the real boat. A local videographer with a low camera on a chase boat for one morning and one evening would cover dawn, day and dusk. AI still covers night, fog and storm. Worth pricing if the AI takes fail the realism checklist.

---

## 3. San Diego fishing realism (what the anglers' gear actually looks like)

The hero shows a **stopped, drifting sportboat fishing live bait off the rail**. That is the classic San Diego sportboat scene.

**What is happening**
- The boat is stopped (engines idling or off), drifting **side-to** the swell. The crew throws live sardines or anchovies from the bait tank to hold fish near the boat ("chumming"); a few baits flick at the surface near the hull.
- Anglers stand shoulder to shoulder at the rail and **flyline** live baits: no weight, the bait is gently lobbed out and left to swim on a loose line (The Log, "Flylining 101," Jul 2025; Sport Fishing magazine).
- It is a short, soft **pitch**, not a big cast. Sport Fishing magazine compares live-bait casting to "a pitching wedge or putter": the goal is to get the bait away from the boat without killing it. Big 100+ yard casts are for metal "surface iron" jigs on 9 to 10 ft rods, not for flylining.

**Gear (for prompts and for the checklist)**
- **Rods:** live-bait rods about **7 to 8 ft** (Sport Fishing magazine; Point Loma Sportfishing lists a 7 ft rod for light bait). Fairly stiff, thin tips. Dark or neutral blanks, roller or ring guides.
- **Reels:** small **conventional (star or lever drag) reels**, not spinning reels. Live bait is cast in free spool with the thumb on the spool (Sport Fishing magazine; The Log).
- **Line:** **20 to 30 lb** for light bait, **40 lb** for yellowtail and tuna bait (Point Loma Sportfishing gear list). A 25 to 30 lb outfit for flylining sardines is the classic one-rod choice (Seaforth Sportfishing tackle notes). Many anglers use braid with a mono top shot.
- **Leader:** fluorocarbon or mono, nearly invisible (Point Loma Sportfishing; The Log).
- **Hook:** about **2/0** for sardines (Seaforth), small circle or J hook, hooked through the nose or collar. No weight.
- **Bait:** live sardine (about hand length) or anchovy (smaller). Silver-green back, flashes when it lands.

**What that means on camera (this is where AI gets it wrong)**
- Fishing line is **almost invisible**. On real footage you see it only as a thin glint where light catches it (backlit at dawn/dusk), and as the point where it cuts the water. Never thick, never rope-like, never neon.
- A pitch takes about a second: rod tip loads back slightly, flicks forward, the bait sails in a low arc maybe 10 to 30 yards out (my estimate) and lands with a **small, single splash**, then rings spread. Line settles in a gentle curve and sags with the drift.
- Rods are pointed out over the water at about 30 to 45 degrees up, tips bobbing slightly with the boat's roll.
- 3 to 6 rods visible along the rail is right; more looks crowded and fake.
- No fish fighting, no bent rods under load, no jumping fish.
- Night version: overnight trips fish under the boat's deck lights; warm light spills over the rail onto the water.

---

## 4. Water and sea state (San Diego offshore)

- **Swell source:** winter swells come from the north-northwest and west (Gulf of Alaska storms); summer swells come from the south-southwest; late-summer hurricane swells from the south (LibreTexts Oceanography, "Surfer's Guide to Wave Forecasting for San Diego County"; USGS SoCal wave climate study). Local wind swell has short **6 to 10 s** periods; ground swell is longer, 10 to 16+ s.
- **The waters off San Diego are sheltered.** The Channel Islands and Point Conception block much of the North Pacific swell, and wave heights inside the Bight run less than half of the open ocean to the west (USGS). So the hero should show **moderate, rolling swells, not big seas**: long smooth humps that lift and lower the boat, with small wind ripples on top. (My estimate for a nice fishing day: swell roughly 2 to 5 ft at 10 to 14 s. Have Jimmy confirm.)
- **Live reference:** CDIP buoys (Point Loma, Mission Bay West) at cdip.ucsd.edu show live height and period.

**What realistic water looks like next to the hull**
- Swells arrive in sets with an irregular rhythm, not a metronome. The hull rises and falls **a few feet slowly** and rolls a few degrees, with a lag behind each swell.
- Water climbs the hull, slaps, and drains back down the side in sheets; foam lace forms at the boot stripe and breaks up into small bubbles that drift aft.
- Small, soft spray only, never a big wave crash in clear weather.
- Offshore color: deep cobalt to navy blue in sun, slate gray under clouds, greenish only in shallow or plankton-rich water.
- Specular glitter from the sun; reflection of the white hull wobbling in the water near the waterline.
- **Scale tells:** droplets and foam must be at real size for a 60 ft boat. Oversized droplets make it look like a toy model.
- **Speed tells:** everything at real time. Slow-motion water looks like AI. No speed ramps.

**Loop tip:** make the clip length a whole multiple of the dominant swell period you prompt (for example 10 s clip with a 10 s swell), so the water returns to the same phase at the loop point.

---

## 5. Light, time of day and weather

### Camera heading (keep it the same in every variant)
The coast faces west, so the sun rises over land and sets over the ocean. **Point the camera roughly west-southwest** at the boat from offshore. Then:
- **Dawn:** the sun is behind the camera, low; soft pink-gold light falls on the hull front; pastel sky.
- **Midday:** sun high, overhead; short shadows under the rail; bright glitter; the whitest hull.
- **Dusk:** sun low in front of the camera, setting over the ocean behind the boat; gold rim light on the rail and rods, a glitter path on the water, hull partly in shadow but the name still readable.
- **Night (moonlit):** silver-blue moonlight, a moon glitter path, deep navy water, and **warm deck lights** spilling over the rail (overnight trips fish under lights). The name is lit by the deck light spill. Real night footage has some grain and lower contrast; do not make it crisp and HDR-bright.

### Weather variants
- **Clear:** as above.
- **Overcast:** flat, soft, shadowless light; gray-blue water; no glitter; lower contrast.
- **Fog / marine layer:** San Diego's marine layer forms when cool ocean air is capped by warm air above, and is thickest around sunrise and in May and June ("May Gray, June Gloom") (10News San Diego; Scripps). Visibility a few hundred yards, no horizon, soft white-gray all around, beads of moisture on the rail. Very calm water.
- **Storm (keep it fishable):** a real charter would not fish in a dangerous storm, so this is a **rain squall**: dark gray sky, steady rain dimpling the water, stronger wind chop with scattered whitecaps, larger swell, the boat rolls more. Lines are already in the water; at most one pitch. No lightning, no giant waves.

### Which clip to play (logic for Claude Code)
Use SunCalc (in the browser) for San Diego (32.715 N, 117.161 W):
- Sun altitude below -6 degrees: **Night**
- -6 to +10 degrees in the morning: **Dawn**
- -6 to +10 degrees in the evening: **Dusk**
- above +10 degrees: **Day**

Weather: map current conditions to Clear / Overcast / Fog / Storm. Use the **National Weather Service API** (api.weather.gov, free, no key; send a User-Agent) for San Diego's current conditions; check its terms before launch. Note: **Open-Meteo's free tier is for non-commercial use only** (its marine API page says so), so a charter business site would need Open-Meteo's paid key if you want its live swell numbers for the "Live from San Diego" readout. Cache the weather call (for example 15 minutes) and default to the Clear variant for the time of day if the call fails.

---

## 6. Camera and framing (no people, name always visible)

### Best-practice reasoning
- **Low angle** (camera below the subject, looking up) makes a subject seem bigger, taller and more powerful (Adobe's guide to low-angle shots). It also hides the deck: from near the waterline, the flared bow and bulwark block the view of the deck, so **anglers are naturally out of sight** and only rod tips and line show above the rail.
- **Telephoto lens** (70 mm and up) compresses space, making the swells behind the boat look closer and bigger and the scene more cinematic (StudioBinder). A long lens from farther away also keeps the hull and the name lettering free of wide-angle distortion.
- **Static camera.** A moving camera breaks loops. Use a camera that is effectively still, as if on a gyro-stabilized platform, while the boat moves with the swell. That is how real stabilized marine footage looks, and the moving boat against a still frame reads as real.

### The shot
- **Angle:** three-quarter bow view (forward quarter), bow pointing toward frame-left of camera, the near side's forward topsides and name facing camera.
- **Camera height:** about 2 to 4 ft above the water, slightly below the level of the name, tilted up a few degrees.
- **Distance and lens:** about 80 to 150 ft away, 85 to 135 mm full-frame look (landscape). Portrait: same position, longer lens (135 to 200 mm look) so the name fills the phone width.
- **Depth of field:** deep enough that the whole name is sharp; distant swells slightly soft.
- **Frame top:** cut just above the rail so only rod tips and line enter from the top edge. No heads, hats, hands or arms.
- **Shutter look:** natural 180-degree motion blur at 24 or 30 fps. No slow motion.
- **No lens flare gimmicks**, no drone-style motion, no handheld shake.

### Name safe zone and UI zones (percent of frame, origin top-left)

**Desktop landscape (16:9)**
| Zone | x | y | Rule |
|---|---|---|---|
| Nav bar | 0 to 100% | 0 to 9% | Transparent nav allowed |
| **Name safe zone** | **44 to 84%** | **28 to 46%** | Nothing ever overlaps; the RENEGADE name sits here |
| Rod tips and lines | 30 to 100% | 9 to 30% | Keep clear of opaque UI |
| Hull and waterline | 30 to 100% | 46 to 74% | Keep clear of opaque UI |
| **Headline + Book Now** | **4 to 32%** | **30 to 74%** | Left-side open water/sky, light scrim allowed |
| Bottom band | 0 to 100% | 86 to 100% | Scroll cue, "Live from San Diego" readout |

**Phone portrait (9:16)**
| Zone | x | y | Rule |
|---|---|---|---|
| Nav bar | 0 to 100% | 0 to 8% | |
| Rod tips and lines | 0 to 100% | 8 to 18% | |
| **Name safe zone** | **8 to 92%** | **18 to 32%** | Nothing ever overlaps |
| Hull and waterline | 0 to 100% | 32 to 56% | Keep clear of opaque UI |
| **Headline + Book Now** | **6 to 94%** | **62 to 92%** | Over the water, bottom gradient scrim allowed |
| Home indicator margin | 0 to 100% | 92 to 100% | Keep tap targets out |

Compose every keyframe so the name lands in its safe zone, and keep the same composition across all variants so the UI never has to move. Claude Code should use `object-fit: cover` with an `object-position` that keeps the name zone in view on odd screen ratios, and test at 375x667, 390x844, 430x932, 1366x768, 1920x1080 and 2560x1080.

---

## 7. Production workflow

1. **Make the keyframe stills first** (one landscape 1920x1080 and one portrait 1080x1920 per variant). Use a top image model or a 3D render, with the real Daiwa Pacific photos as the reference for hull shape, stripes and rail. All rods resting, lines in the water, no bait in the air.
2. **Put the name on the still yourself:** paste the vector Renegade logotype onto the keyframe in Photoshop (or similar), at the real lettering size, matching the hull's curve and lighting (slight perspective warp, light paint texture, match exposure and grain). Keep a version of each still **without** the name.
3. **Generate the clip:** image-to-video with the **same still as first and last frame**, 10 s, 1080p, the variant prompt from section 9. 3 to 5 takes per variant; keep the best.
4. **Check the name frame by frame.** If it stays crisp and undistorted, keep it. If it warps or flickers at all, regenerate from the no-name still and **add the name in post with a planar track** (After Effects Mocha, or DaVinci Resolve Fusion planar tracker), so it rides the hull's motion exactly, with matching light, grain, motion blur and a faint wobbly reflection in the water below it.
5. **Make the loop** (section 8).
6. **Grade all variants together** so they feel like one shoot.
7. **Encode** (section 10).
8. **Review** with the checklist (section 11) and Jimmy.

Total clips: 16 scene variants x 2 orientations = **32 clips**. At about $2 per 10 s take and 4 takes each, budget roughly **$250 to $350** in generation, plus the bake-off.

---

## 8. Seamless loop method

**Primary: identical first and last frame.** Feed the same keyframe still as start and end. The model must return to the exact starting pose. Then:
- Trim 1 to 3 frames at the end if the last frame is a near-duplicate of the first (otherwise you get a one-frame stutter).
- Verify: compare the last and first frames (ffmpeg `psnr`/`ssim` filter, or eyeball at 400%). Watch the loop 20 times in a row on a phone.

**Fallback: crossfade on a half-swap.** If the endpoints don't match closely:
1. Cut the clip in half and swap the halves (B then A), so the old start and end now meet in the middle.
2. Crossfade the middle join over 0.5 to 1.0 s (ffmpeg `xfade`), placed where the water is busiest and no cast is happening.
3. The new start and end are now a continuous frame pair from the original, so the loop point itself is perfect.

**Rules for the loop**
- No bait in the air and no cast starting within 1 s of the loop point.
- Casts happen at irregular times (for example at 2.1 s and 6.8 s), never evenly spaced, so the loop rhythm is not obvious.
- Swell phase matches at the loop point (clip length = multiple of swell period).
- **Never ping-pong** (play forward then reversed). Reversed water and reversed casts are instantly noticeable.
- No unique "event" that would repeat visibly every 10 s: no bird, no jumping fish, no big splash. The seagull is a separate overlay (section 12).

---

## 9. Prompts

Use with the keyframe still as first and last frame. Keep the shared block identical across variants and change only the variant line. Adjust wording to each tool's prompt style.

### Shared block (all variants)
> Photoreal documentary footage, shot on a cinema camera with a long telephoto lens, locked-off static camera from a gyro-stabilized platform two to four feet above the ocean surface, looking slightly up at the forward quarter of a white 60-foot San Diego sportfishing boat drifting stopped, side-to the swell, offshore. Dark green sheer stripe and green boot stripe, stainless pipe rail along the bulwark. The camera stays perfectly still; only the boat and water move. Moderate rolling ocean swells, about ten-second period, lift and lower the hull slowly and roll it a few degrees; water climbs the hull, slaps softly and drains back in sheets, with foam lace at the waterline and small bubbles drifting aft. Deep blue open ocean. Above the rail, four or five fishing rod tips point out over the water at a low angle, swaying gently with the roll. Thin, nearly invisible fishing lines run from the rod tips down into the water, visible only as faint glints. Twice during the shot, a single rod tip flicks forward in a short, soft underhand pitch and a small live sardine sails in a low arc and lands with one small splash, rings spreading. No people visible. Real-time speed, natural motion blur, realistic scale, subtle film grain. The final frame matches the first frame exactly.

### Negative prompt / avoid list (all variants)
> people, faces, hands, arms, heads, hats, crew, fish being caught, jumping fish, bent rods, thick or colored fishing line, ropes, text, letters, logos, watermark, slow motion, speed ramp, camera movement, drone shot, handheld shake, lens flare, cartoonish water, oversized droplets, giant waves, glossy CGI, plastic-looking hull, extra masts, distorted rails, birds

### Variant lines (append to the shared block)

**Dawn**
- *Clear:* Just after sunrise, sun low behind the camera; soft pink-gold light on the white hull, pastel peach and lavender sky, calm glassy swell with light ripples, cool blue shadows.
- *Overcast:* Early morning under an even gray cloud deck, soft cool light, blue-gray water, no shadows, very calm.
- *Fog:* Thick coastal marine-layer fog at first light, visibility a few hundred yards, no horizon, soft white-gray all around, glassy calm water, beads of moisture on the rail; the pitches are slower and quieter.
- *Storm:* Gray dawn rain squall, steady light rain dimpling the water, breezy wind chop with a few whitecaps, slightly larger swell, the boat rolls more; only one pitch.

**Day**
- *Clear:* Midday sun high overhead, bright white hull, short crisp shadows under the rail, cobalt-blue water with sparkling sun glitter, light breeze ripples on the swell.
- *Overcast:* Midday under a flat gray overcast, soft shadowless light, slate-blue water, lower contrast.
- *Fog:* Midday marine layer, bright diffuse white-gray haze, the sun a faint disc, visibility a few hundred yards, calm water.
- *Storm:* Dark gray midday rain squall, steady rain hitting the water, stronger wind chop with scattered whitecaps, larger swell, the boat rolls noticeably, wet glistening hull; only one pitch.

**Dusk**
- *Clear:* Golden hour, sun low over the ocean behind the boat, warm gold rim light along the rail and rod tips, a glittering sun path on the water, the hull in soft shade but clearly lit, lines glinting gold where they catch the light.
- *Overcast:* Dusk under broken gray clouds with a thin band of orange at the horizon, dim soft light, steel-blue water.
- *Fog:* Dusk inside the marine layer, glowing diffuse warm-gray light, no horizon, calm water, the deck lights just switched on.
- *Storm:* Dark stormy dusk, heavy gray clouds lit faintly orange from below at the horizon, rain dimpling the water, wind chop, the boat rolling; only one pitch.

**Night**
- *Clear:* Moonlit night, silver-blue moonlight and a moon glitter path on the water, deep navy ocean, warm white deck lights above the rail spilling light down the hull and onto the water beside it, the name area lit by that spill, natural low-light grain, low contrast.
- *Overcast:* Night under cloud cover, no moon, the scene lit only by the warm deck lights, dark water with lit patches near the hull.
- *Fog:* Night in fog, deck lights glowing in halos through the mist, visibility short, glassy water reflecting the light.
- *Storm:* Night rain squall, deck lights catching streaks of rain, wind chop, the boat rolling; no pitches, lines already in the water.

---

## 10. Files, formats and sizes

**Masters:** keep the best take of every variant as a high-quality ProRes or high-bitrate H.264 master. Never re-encode from a compressed web file.

**Web files per variant**
| File | Size | Codec | Target size |
|---|---|---|---|
| Desktop video | 1920x1080, 24 or 30 fps, ~10 s, no audio | AV1 in MP4 (or WebM) | 2 to 3 MB |
| Desktop fallback | 1920x1080 | HEVC (H.265) MP4 with `hvc1` tag, then H.264 MP4 last | 3 to 4 MB |
| Phone video | 720x1280 (portrait version, not a crop) | AV1, plus HEVC/H.264 fallback | 1 to 2 MB |
| Desktop poster | 1920x1080 | AVIF (WebP fallback) | 80 to 150 KB |
| Phone poster | 1080x1920 | AVIF (WebP fallback) | 60 to 120 KB |
| Tiny placeholder | ~32 px wide, blurred | inline base64 | under 1 KB |

**Why the fallbacks matter:** Safari plays AV1 only on devices with AV1 hardware (iPhone 15 Pro and newer, M3 Macs and newer, M4 iPad Pro); older iPhones need HEVC or H.264 (Bitmovin, Apr 2026). List sources in the `<video>` tag in this order: AV1, HEVC, H.264, each with an exact `type` and `codecs` string.

**Example encodes (ffmpeg; tune CRF until the size target is met)**
```
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libsvtav1 -crf 38 -preset 4 -g 240 -pix_fmt yuv420p10le -movflags +faststart desktop_av1.mp4
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libx265 -crf 28 -tag:v hvc1 -pix_fmt yuv420p -movflags +faststart desktop_hevc.mp4
ffmpeg -i master.mov -an -vf scale=1920:1080 -c:v libx264 -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart desktop_h264.mp4
```
No audio track at all (`-an`): smaller, and muted autoplay needs no sound anyway.

**Loading rules for Claude Code**
- `<video autoplay muted loop playsinline preload="none" poster="...">`, start loading only the one matching variant after first paint.
- Poster shows instantly and must look great on its own: **iPhone Low Power Mode blocks video autoplay** (WebKit bug 216887, still open), and so do some data-saver modes. Many phone visitors will only ever see the poster.
- Respect `prefers-reduced-motion` (poster only) and Save-Data (poster only).
- Pause the video when the hero scrolls out of view.
- Mobile motion: subtle scroll-linked parallax on the poster/video layer. **No gyroscope** (iOS asks for permission). Mouse parallax on desktop only.
- Swap the site's color theme with the variant (moonlit silver-blue at night, warm gold at dusk), as in `notes.md`.

---

## 11. Realism review checklist (pass every item, every variant)

**Water**
- [ ] Swell moves at real speed with an irregular rhythm, not a perfect metronome
- [ ] Hull rises, falls and rolls in step with the swell, with a natural lag
- [ ] Water slaps and drains off the hull in sheets; foam at the waterline breaks up and drifts aft
- [ ] Droplet and foam size look right for a 60 ft boat (not a model in a bathtub)
- [ ] No water flowing in impossible directions, no "boiling" texture, no melting surfaces
- [ ] Reflections and glitter match the sun or moon position

**Boat**
- [ ] Hull shape, white color, green stripes and rail match the real Daiwa Pacific photos
- [ ] Rail stanchions stay straight and evenly spaced; no warping, merging or extra parts
- [ ] RENEGADE name is crisp, correctly spelled, correct size and position, rides the hull exactly, every frame
- [ ] No other text or logos anywhere

**Fishing**
- [ ] No people, hands or arms visible in any frame
- [ ] 3 to 6 rods; tips sway with the roll; no rod changes length or vanishes
- [ ] Lines are thin glints, not ropes; they enter the water and sag naturally with the drift
- [ ] Each pitch: short soft flick, low arc, one small splash, ring spreads; no slow motion
- [ ] No fish caught, no bent rods

**Light and camera**
- [ ] Light direction and color match the variant and stay consistent all clip
- [ ] Camera is still; no drift, zoom or wobble
- [ ] Natural motion blur and grain; nothing looks glossy or CGI
- [ ] Name sits inside its safe zone in both orientations

**Loop**
- [ ] Watched 20 loops in a row on a phone and a desktop: no jump, flash, stutter or repeating "event" noticed
- [ ] No cast near the loop point; swell phase continuous

**Final test**
- [ ] Jimmy (or another San Diego skipper) watches it and finds nothing wrong
- [ ] Someone who doesn't know it's AI is asked "where was this filmed?" and doesn't question it

---

## 12. Seagull shadow (separate overlay, not in the video)

Casey asked for the occasional shadow of a seagull flying over. Putting it in the looped clip would make it repeat every 10 s, so it is a **separate overlay the site triggers at random**.

- **Build it as code, not video:** a soft, blurred gull silhouette (SVG shape or CSS blurred element, under 2 KB) with `mix-blend-mode: multiply` and low opacity, animated across the frame with a CSS transform over about **1.2 to 2.0 s**, a slight wing-flap scale pulse, and a faint easing. No extra video file, so it adds almost nothing to page weight.
- **Timing:** random interval, about every **45 to 120 s**, never twice in a row at the same spot or angle.
- **Where:** mainly across the **white hull** (around the hull zone, y 40 to 74% on desktop), where a shadow actually shows. On open water a bird's shadow is barely visible, so keep it very faint there.
- **Only in sunny daytime variants:** Day/Clear, plus Dawn/Clear and Dusk/Clear only while the sun is above about +10 degrees. Never at night, overcast, fog or storm.
- **Match the sun:** shadow travel direction and offset follow the sun azimuth from SunCalc relative to the fixed camera heading; softness and length grow as the sun gets lower (crisp-ish at midday, long and faint near golden hour); opacity about 0.10 to 0.18.
- **Shape:** a gull's shadow (long, slim pointed wings, short body), roughly the size a gull's shadow would cast on a hull at this distance. Keep it small and subtle; if anyone notices it consciously, it is too strong.
- Respect `prefers-reduced-motion` (disable it).

---

## 13. Sources

Video services
- Artificial Analysis image-to-video leaderboard (viewed Dec 14, 2026): https://artificialanalysis.ai/video/leaderboard/image-to-video
- Runway API model list and prices: https://docs.dev.runwayml.com/guides/models/
- HappyWan overview (release Dec 7, 2026, first/last frame, Alibaba pricing): https://kie.ai/blog/what-is-happywan and TechNode, Dec 8, 2026: https://technode.com/2026/12/08/alibaba-launches-happywan-video-model-with-45-second-generation-and-70-reference-inputs/
- Kling 4.0 specs (Kling blog, Sep 30, 2026): https://kling.ai/blog/kling-4-vs-3?tab=all ; fal overview: https://fal.ai/learn/tools/what-is-kling-4-0
- Kling 4.0 and Seedance 2.5 API prices (Oct 24, 2026): https://aireiter.com/blog/kling-4-0-api-pricing-fal-cost-vs-seedance-vidu
- Seedance 2.5 (BytePlus, Aug 6, 2026): https://byteplus.com/en/blog/dreamina-seedance2-5
- Gemini Omni Flash and Veo 3.1 status: https://geotoolbox.ai/blog/gemini-omni ; https://oakgen.ai/blog/veo-4-first-look-whats-new ; https://openrouter.ai/google/veo-3.1
- Luma Ray 3.2 (loop is 5 s only): https://help.artlist.io/hc/en-us/articles/38170367259933-Luma-Ray-3-2
- Sora discontinued: https://www.engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html
- Commercial-use rules for Runway and Kling (HackerNoon, Aug 14, 2026): https://hackernoon.com/can-you-use-ai-generated-video-commercially-heres-the-checklist-tool-by-tool
- Market overview (Tech Insider, updated Oct 2026): https://tech-insider.org/best-ai-video-generator-2026/

Fishing gear and technique
- Point Loma Sportfishing gear list: https://pointlomasportfishing.com/gear1.php
- Seaforth Sportfishing tackle suggestions (San Diego Fish Reports): https://www.sandiegofishreports.com/fish_reports/50252/tackle-suggestions.php
- "Flylining 101," The Log (Jul 3, 2025): https://thelog.com/?p=85387
- "How to Cast Offshore Conventional Reels," Sport Fishing: https://www.sportfishingmag.com/how-to-cast-offshore-conventional-reels
- Daiwa Pacific boat specs: hmlanding.com/boat/daiwa-pacific (see notes.md)

Ocean and weather
- San Diego swell climate (LibreTexts Oceanography): https://geo.libretexts.org/Bookshelves/Oceanography/Oceanography_101_(Miracosta)/10%3A_Waves/10.12%3A_Surfer's_Guide_to_Wave_Forecasting_for_San_Diego_County
- USGS Southern California wave climate: https://pubs.usgs.gov/publication/70033835
- CDIP live buoys: https://cdip.ucsd.edu
- Marine layer (10News San Diego): https://www.10news.com/weather/weather-news/what-is-the-marine-layer-and-why-does-it-clear-on-some-days-and-not-others
- Open-Meteo marine API terms: https://open-meteo.com/en/docs/marine-weather-api

Camera and web
- Telephoto compression (StudioBinder): https://studiobinder.com/camera-shots/camera-lenses/telephoto-lens-shot
- Low-angle shots (Adobe): https://www.adobe.com/creativecloud/video/hub/ideas/what-is-a-low-angle-shot
- AV1 on Apple devices (Bitmovin, Apr 2026): https://bitmovin.com/blog/apple-av1-support/
- iOS Low Power Mode blocks autoplay (WebKit bug 216887): https://bugs.webkit.org/show_bug.cgi?id=216887

**Not verified / estimates (flagged in the text):** actual RENEGADE lettering height on the boat, typical fishing-day swell height, bait pitch distance, HappyWan license terms, Runway in-app pricing for third-party models, Seedance 2.5 last-frame support, NWS API terms. Gull shadow sizing is a design estimate.
