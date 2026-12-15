# Renegade hero: the cinematic plan

Written by Fable, December 14, 2026. Research only: nothing in the site was changed. Prices and model rankings were read today and move weekly; re-check section 2 on the day money is spent.

## Status (Dec 14, 2026)

**Wired into the site (steps 11 and 18, code side).** The four finished scenes (day clear, day overcast, dusk clear, night clear), landscape and phone, AV1 / HEVC / H.264, are in the home hero:

- **Posters** (frame 1 of each loop, SSIM 0.983 to 0.988 against the decoded first frame) are the hero stills, `public/hero/{scene}-*.v3.*`, chosen before paint by time of day and the last known sky. Phone AVIF 59 to 115 KB (budget 120), desktop 141 to 145 KB (150).
- **Dawn has no clip:** it shows dusk clear (both are low sun, section 3.5). The offline dawn regrade is still to do; when it exists, add `dawn-clear` to `SCENES` and drop `BORROW.dawn`. Overcast at dusk or night, fog and storm show that hour's clear scene under the weather tint, as before.
- **Loading** as section 7: poster first; the loop is asked for only after the load event and idle, phone file on portrait screens, AV1 then HEVC then H.264 by `<source type>` with the codec strings read from the files; muted, looped, inline; 900 ms fade once playing; paused off screen and in a hidden tab; still only (with a play button) for reduced motion, Save-Data and 2G/3G links; a file that will not load leaves the poster and no button.
- **Delivery: R2** (04 §1). The loops are not in git and not in the Workers upload; the site reads them from `PUBLIC_MEDIA_BASE` (CLAUDE.md, "Hero video"). **Not yet uploaded: step 18 needs Casey's yes** for the bucket, the custom domain and the deploy. Until then the live site shows the posters only.
- **Gull shadows** still fly over the playing day-clear loop (`gull.ts`, unchanged). The retune for a stopped boat and the hull mask (step 16) are not done; `gull.ts` still places them from the old plate geometry.
- Still open: steps 12 (Fable's full check of the finished clips), 13 (Casey on his phone), 16, 17 (Jimmy), 18 (upload, Casey's yes), 19 (real phones), 20 (Gate B, delete the code sea).

## Summary for Casey

The code-drawn sea is retired. The hero becomes a short piece of real-looking video: the Renegade stopped and drifting, small chop slapping the hull, the boat gently rolling.

How we get there:

1. You make one new picture in ChatGPT: the same boat, stopped, no wake, blank hull.
2. An AI video tool turns that picture into a 10-second clip that loops. We test three models side by side and keep the best.
3. We add the RENEGADE name ourselves afterwards, so it can never wobble.
4. Gull shadows are added by the site, at random, so they never repeat.

Tool: **Runway** (one account holds all three models). OpenArt works too, but is the weaker route for us.

Cost: about **$95 to test**, about **$190 to $300 in total**. Each sign-up and payment needs your yes.

Nothing goes live until it passes my frame-by-frame check, then yours, then Jimmy's.

---

## 1. Why the code version failed, and what that tells us

Looking at the rejected frames (`/tmp/fr/sheet.png`, `/home/claude/screens/hero/`):

- The water is a texture sliding past as one sheet. Real waves travel as separate crests at different speeds.
- The foam is a band stuck to the hull, with no splash, no fall, no fade.
- The boat is a still photo. No roll, no heave, no wet waterline, no reflection, no shadow on the water. That is what reads as "pasted".
- The masters show a boat under way (bow wave, wake). A drifting boat has neither.

These are exactly the things image-to-video models are good at and a phone shader is not: water that touches the hull, a boat that moves with the swell, light that changes on the hull. So: video for everything that is in the shot, code only for what must stay random (gull shadows) and for loading.

One honest limit, up front: **the site cannot send 4K video.** Ten seconds of good 4K is 15 to 40 MB; the budget is 2 to 3 MB on desktop and 1 to 2 MB on phones (04 §2). What makes footage look like "real 4K camera footage" on a phone is correct motion, real-scale detail, natural grain and no AI tells, not pixel count. We generate at the best quality available and deliver 1080p (desktop) and 720p (phone).

---

## 2. Tools and models (read December 14, 2026)

### What the research says

| Model | Blind-vote rank (image-to-video) | First + last frame | Max size / length | 9:16 | Price |
|---|---|---|---|---|---|
| **HappyWan** (Alibaba, Dec 7) | #1 tie, Elo 1186 | Yes | 1080p / 45 s | Yes | $0.20/s at 1080p |
| **Seedance 2.5** (ByteDance) | #3, 1158 | Yes | 4K listed on Runway's API; 4K not offered in the US on at least one host | Yes | about $0.57/s on the leaderboard's price column |
| **Kling 4.0** (Kuaishou) | #8, 1137 | Yes, plus up to 10 keyframes | 4K / 30 s (4K on Kling's own API; Runway lists 720p and 1080p) | Yes | from $0.157/s; 23.6 Runway credits/s at 1080p |
| Kling 4.5 Preview (Dec 10) | not ranked yet | Yes | 1080p / 45 s | Yes | $0.246/s at 1080p |
| MAGI-2 (Sand.ai) | #4, 1156 | not confirmed | 1080p | ? | cheap |
| Veo 3.1 (Google) | about #31 to #34 | Yes | 4K / 8 s | Yes | $0.20 to $0.40/s |
| Sora | discontinued (Mar 2026) | | | | |

Sources: [Artificial Analysis leaderboard](https://artificialanalysis.ai/video/leaderboard/image-to-video); [Runway API model list](https://docs.dev.runwayml.com/guides/models/); [Runway pricing](https://runway.com/pricing); [kie.ai on HappyWan](https://kie.ai/blog/what-is-happywan); [fal on Kling 4.0](https://fal.ai/learn/tools/what-is-kling-4-0); [Runware on Kling 4.5 Preview](https://runware.ai/docs/models/klingai-video-4-5-preview); [OpenRouter comparison](https://openrouter.ai/blog/insights/image-to-video-models-compared/); [Higgsfield realism roundup](https://higgsfield.ai/blog/most-realistic-ai-video-generators); [aliteq realism test](https://aliteq.com/best-realistic-ai-video-generator).

What I could and could not find about our actual shot:

- **Water.** ImagineArt's own HappyWan test (a vendor, one take each) judged a surfing clip believable, with water, spray and board moving correctly ([source](https://www.imagine.art/insights/what-is-happywan)). A BudgetPixel one-take test had both Kling 4.0 and Seedance 2.5 throw up water correctly, Kling's splash the bigger one ([source](https://budgetpixel.com/learn/kling-4-0-vs-seedance-2-5)). The only structured water test I found is from February 2026 and covers models two generations old ([Pulze](https://www.pulze.io/blog/ai-video-model-comparison)); its useful lesson is the failure list: flow too fast, unwanted camera motion. **Nobody has published a test of a boat drifting in chop.** Our test round is the evidence.
- **Lettering.** Mixed. In one test Kling 4.0 kept a small logo clear in every frame while Seedance 2.5 left it barely readable ([aliteq](https://aliteq.com/best-realistic-ai-video-generator)); in another, both models turned signs into made-up lettering ([BudgetPixel](https://budgetpixel.com/learn/kling-4-0-vs-seedance-2-5)). Kuaishou says Kling 4.0 keeps on-screen text stable ([fal](https://fal.ai/learn/tools/what-is-kling-4-0)); that is a maker's claim. Not good enough to trust with the boat's name.
- **Exact first and last frames.** Seedance 2.5 is reported slightly stronger, by unnamed testers ([PC Tech Mag](https://pctechmag.com/2026/12/happywan-vs-seedance-2-5-vs-kling-4-0-vs-veo-3-1-which-ai-video-model-for-which-shot/)). A lead, not a fact.

### Decision

**Runway account. HappyWan first, Kling 4.0 as the fallback, Seedance 2.5 as a short check.** All three in one place, same still, same prompt.

- HappyWan: top of the blind votes, first and last frame, cheapest of the three at 1080p, the only encouraging water result.
- Kling 4.0: best evidence on small text and rigid detail, start and end frames, and a 4K option if we ever want it.
- Seedance 2.5: two takes only, to check the "best at exact frames" claim. It costs roughly three times as much per second.
- If Kling 4.5 Preview is in the Runway app that day, two takes as a wildcard. It is four days old and unranked.
- Not Veo: 8-second cap and it has fallen far down the blind votes. Not MAGI-2: first and last frame unconfirmed.

**Why Runway:** it lists HappyWan, Kling 4.0, Seedance 2.5 and Topaz upscaling on its Pro and Max plans ([pricing](https://runway.com/pricing)); it has an API if we want to script later; and its terms claim no ownership of inputs or outputs and do not restrict commercial use on any plan (reported Aug 2026, [HackerNoon](https://hackernoon.com/can-you-use-ai-generated-video-commercially-heres-the-checklist-tool-by-tool); read Runway's own terms on the day).

### Is OpenArt a good route?

Usable, not preferred.

- For: one login for 100+ models; commercial use rights on Plus ($34/mo) and above; HappyWan is on it, half price on Pro and Wonder until Dec 21 ([pricing](https://openart.ai/pricing)).
- Against: the Starter plan lists no commercial rights. Credits are non-refundable. Its terms take a perpetual, sublicensable licence over what you upload and say prompts, reference images and outputs may be shared with partners ([terms](https://openart.ai/terms), dated July 2026). Per-model credit costs are not published on the pricing page; one October write-up puts five seconds of Seedance 2.5 at 720p at 650 credits ([DIY AI](https://diyai.io/ai-tools/video-generation/openart-pricing/)). I could not confirm that OpenArt exposes first-and-last-frame for HappyWan and Kling 4.0, and that feature is what makes the loop.
- Verdict: if you already have or prefer OpenArt, the same stills and prompts work there on the Pro plan ($56), provided the model's page shows a last-frame slot. Otherwise Runway.

### Licence position (not legal advice)

- No standalone HappyWan commercial licence exists; the host's terms govern. Alibaba's own terms allow use of outputs subject to law and bar training competing models ([Oakgen's check, Dec 9](https://oakgen.ai/blog/happywan-commercial-use)).
- Kling direct: paid members may use output commercially; Kuaishou keeps a broad licence to it ([HackerNoon](https://hackernoon.com/can-you-use-ai-generated-video-commercially-heres-the-checklist-tool-by-tool)). Through Runway, Runway's terms are what you agree to.
- **Still unverified:** whether Runway's terms add model-specific limits for partner models. Step 0 in section 8 reads this before any payment.

---

## 3. The pipeline

```
New drifting master stills (ChatGPT, blank hull)
  -> Fable checks them and frames them to the site's plates
  -> image-to-video, same still as first and last frame, 10 s, 1080p, no audio
  -> pick the take (checklist, section 5)
  -> stabilise the loop seam
  -> composite RENEGADE onto the hull (tracked)
  -> grade, grain
  -> poster still = frame 1 of the finished clip
  -> encode AV1, HEVC, H.264 for desktop and phone
  -> R2
  -> site: poster first, clip after first paint, gull shadows on top
```

### 3.1 Master stills

The current masters are wrong for this shot (bow wave, wake, frozen light pattern on the hull, sunny only; the phone one is a 4x upscale with a different boat angle). New ones are needed, **blank hull**, made in ChatGPT by Casey as before. Prompts in section 4. The still must be a quiet instant: no spray in the air, boat upright, because it is both the first and the last frame.

### 3.2 Lettering: blank hull, name added in post. Decided.

The name is the brand, it sits on a moving surface, and visitors watch the loop many times. One soft or swimming letter gives the whole thing away. The evidence on AI text stability is mixed, so the name never goes through the video model.

How:

1. Track the hull's flat forward topside through the clip. Tool: our own script (Python, OpenCV): feature tracks on the stripe edges, rail feet and scuppers, a planar homography per frame, refined by ECC alignment on the hull patch. The boat is rigid and barely moves, which is the easy case for a planar track.
2. Warp the logo word (from `letter-hull.py`, vector when Jimmy sends it) with that track and **multiply** it onto the hull, so the hull's own light, wet sheen and moving reflections show through the letters.
3. Match the clip's softness and add the clip's own grain over the letters.
4. If spray ever crosses the name, a difference matte keeps the spray in front.
5. Pass mark: track error under 0.3 px RMS at 1080p, and a 400% crop of the name looped 20 times shows no swim.

Fallback tool if the script cannot hold it: Blender's planar tracker (free, runs on Linux). Paid options (Mocha Pro, After Effects) are not needed.

One free experiment in the test round: a single take from the **lettered** still on the winning model. If the name holds to the same pass mark we may skip compositing for that model. I do not expect it to.

### 3.3 Loop

- Primary: same still as first and last frame. Trim the duplicate last frame.
- Known failure: motion eases to a stop at both ends, so the sea "breathes" once per loop. Check with optical flow: the mean water motion in the last 6 frames must match the first 6.
- Fallback: generate a 15 s take from the first frame only, find two frames about 10 s apart where the boat's pose matches (compare the boat region), cut there, and crossfade **the water only** over 0.75 s behind a boat matte. Never play it backwards.
- 10 s is the length. If Casey notices the repeat, go to 15 s at the same file size (the scene is calm enough to take it).

### 3.4 Upscale and denoise

- Master is the native 1080p output. No frame interpolation (24 fps stays 24; interpolated water smears).
- Upscaling to 4K then scaling back down is an A/B test on the winning take only, using the Topaz upscale included in Runway Pro and Max. Keep it only if, at delivered size, it adds real detail and no invented texture on the water. Default: off.
- Light temporal denoise before encoding, then grain put back by the encoder (section 7). Grain is what stops the water looking plastic at low bitrates.

### 3.5 Time of day and weather: what grades honestly and what does not

A grade can change colour. It cannot move shadows, add glitter, light a cabin or make rain.

| Scene | How | Honest? |
|---|---|---|
| Day, clear | its own clip | the hero; this one must be right first |
| Dusk, clear | its own clip, from a golden-hour master | yes |
| Dawn, clear | an offline regrade of the dusk clip (cooler, pinker) | yes: both are low sun; nobody can tell which side the sun is on |
| Overcast (any hour) | its own clip from a true overcast master, then offline grades for dawn, dusk dimness | yes: overcast light has no direction, so it grades well |
| Fog | the overcast clip under a veil that thickens toward the horizon and hides the coast | yes: fog is a veil |
| Storm | the overcast clip graded darker. **No rain.** | acceptable; fake rain is not, and a boat peacefully adrift in a squall is odd anyway |

**Dec 15 update (Casey: "if it's raining in San Diego, it'll be raining on the screen"):** rain, fog, haze, smoke, cloud shadows and far lightning are now drawn in code over the loops (`site/src/scripts/wx.ts`), as filmed weather looks: what sits between camera and scene, never a repainted scene. Fog and storm take the overcast clip; a grey dawn or dusk takes the day overcast clip, dimmed. Rougher water stays a clip. Full map and the clip list: `notes.md`, "Dec 15, live weather".
| Night | its own clip from a night master. If it fails two rounds: the night still, no motion | AI night footage is the riskiest; the still is a fine fallback |
| Sunny clip graded to dusk or night in the browser | **not done** | no: shadows and highlights stay midday |

So the launch set is **4 generated scenes** (day, dusk, overcast, night) in 2 shapes = **8 clips**. Everything else is an offline grade, encoded as its own file so the phone never runs a filter over video. The site already falls back from any missing scene to that hour's clear clip (`clipFor` in `scenes.ts`).

Order matters: **day clear, landscape and phone, is finished and approved before any other scene is started.**

### 3.6 Gull shadows: in the browser, not in the video. Decided.

Baked into a 10 s loop, a gull would cross every 10 seconds at the same spot, which is the opposite of "occasional". `gull.ts` already does random flights; it needs to be retuned for a stopped boat:

- A gliding gull passes a stopped boat at roughly 8 to 12 m/s, so the shadow crosses the 18 m hull in about 2 seconds and the frame in 3 to 5.
- Deep blue water barely shows a shadow. Make it clear on the white hull (masked to the hull, feathered, since the boat moves a few pixels), and very faint on the water, a little stronger over foam.
- Sunny scenes only, random gaps of 45 to 120 s, never with reduced motion, paused with the video.

### 3.7 Camera

"Shot from just off the boat" means a second small boat, low, close. A perfectly locked camera on open water looks composited; a camera that wanders breaks the page layout. So: gyro-steady with a very slight slow float, horizon level, boat within about half a percent of its place. The safe zones in `DESIGN-DECISIONS.md` and the plate geometry stay as they are.

---

## 4. Prompts

### 4.1 ChatGPT master stills (Casey)

Attach: the current landscape master with the name painted out (export a blank from `site/scripts/hero/letter-hull.py`), plus Jimmy's photos `23f36b75`, `26500764`, `72f3b486`. Ask for one image per message.

**A. Day, clear, landscape (the one that matters)**

> Edit the first attached image. Keep this exact boat, camera position, framing, horizon and distant coastline. Change only this: the boat is now stopped and drifting with its engines off. Remove the bow wave, the wake and all white water behind and beside it. The sea is open ocean in light wind: small chop one to two feet high over a long, low swell, deep blue, with fine natural texture that gets smaller toward the horizon. Where the hull meets the water show a thin, uneven line of foam and bubbles, a wet glossy band just above the waterline, a soft dark contact shadow under the flare of the bow, and a broken, rippled reflection of the white hull and green stripe in the water on the camera side. One small wave is just touching the hull amidships; no spray in the air. The boat sits level. Leave the side of the hull completely blank: no name, no letters, no logos anywhere. Remove the bright net-like light pattern on the hull; leave only a faint, soft glow of reflected light low on the hull. Nobody on board. Midday sun from behind the camera's left shoulder, short soft shadows under the rail. Real photograph, full-frame camera, 85 mm lens, f/8, 1/500 s, natural colour, slight haze, fine sensor grain, no HDR look, not oversaturated. 16:9, 3840 x 2160. The boat fills the right-hand 55% of the frame; open water lower left.

**B. Day, clear, phone**

> Using image A as the reference for the boat, sea and light, make a new vertical photograph, 9:16, 2160 x 3840, of the same stopped, drifting boat from the same side, turned slightly more bow-on so the whole boat fits. The boat spans about three quarters of the width, centred a little above the middle; clear sky above; the bottom 40% is open water with larger, clearly separate wavelets near the camera. The coastline is a thin, hazy band on the horizon, no taller than in image A. Blank hull, no letters. Same waterline detail: thin foam line, wet band, contact shadow, broken reflection. No wake, no bow wave, no spray in the air. Shot natively at this size, not enlarged from a smaller picture.

**C. Overcast** (repeat for landscape and phone)

> Edit image A [B]. Keep everything exactly where it is. Change only the weather: a high, even grey cloud deck, soft shadowless light, slate-blue water with no sun sparkle, the coast a faint grey line. The hull is a soft off-white with no hard shadows. Same chop.

**D. Golden hour**

> Edit image A [B]. Keep everything exactly where it is. Change only the light: twenty minutes before sunset, the sun low behind the camera, warm gold light on the side of the boat, long soft shadows under the rail, amber highlights on deep blue-violet water, a clear sky fading from pale gold at the horizon to soft blue. Not orange, not oversaturated.

**E. Night**

> Edit image A [B]. Keep everything exactly where it is. Change only the light: a clear night with a bright moon behind the camera. Silver-blue light on the hull, near-black water with a faint moon sparkle, the coast a thin string of small warm lights. Lower cabin windows glow warm and empty; the wheelhouse is dark. One white anchor light at the top of the mast. No red or green running lights (the boat is not under way). Natural low-light grain.

Fable checks each still against Jimmy's photos and overlays C, D, E on A: the boat outline must match within a few pixels (we re-align if it does not). A night or dusk still that fails goes to `relight.py` instead.

### 4.2 Image-to-video prompt, landscape

Settings: image to video; the blank-hull still as **first frame and last frame**; 10 s; 1080p; 16:9; audio off; any "enhance prompt" option off; camera motion "static" if there is a picker.

> Real documentary footage from a full-frame cinema camera with an 85 mm lens, filmed from a small boat a short distance away, camera about six feet above the water on a gyro-stabilised mount: almost still, with only a very slight slow float. Horizon level. A white 60-foot sportfishing boat lies stopped and drifting on the open ocean, engines off. It makes no wake and no bow wave and stays in the same place and at the same size in the frame. It rolls slowly and gently, about three degrees each way, one roll roughly every five seconds, and rises and falls slightly on a long, low swell; the tall antennas sway with the roll. Small wind chop, one to two feet high, moves across the water at natural, real-time speed as separate wavelets. Now and then a small wave slaps the side of the hull and throws a short burst of white spray no higher than the green stripe, which falls straight back; thin foam and bubbles form along the waterline and fade within a few seconds. The waterline rises and falls along the hull, leaving it wet and glossy just above the water. The hull's broken reflection shimmers in the water beside it and faint reflected light ripples across the white side. The distant coastline and the sky stay perfectly still. Midday sun, deep blue water with fine sparkle. Nobody on board. Real-time speed, natural motion blur, fine grain. The clip ends exactly as it began.

Avoid (use the negative-prompt box where there is one, otherwise add as a last sentence beginning "No"):

> wake, bow wave, propeller wash, boat moving forward, water streaming past, large waves, whitecaps, slow motion, time-lapse, pan, zoom, orbit, camera shake, people, birds, other boats, text, letters, logos, rain, lens flare, CGI look, oversaturated colour, changing coastline, bending rails or antennas

### 4.3 Image-to-video prompt, phone (9:16)

Same settings at 9:16. Same prompt with the first sentence changed to:

> Vertical real documentary footage from a full-frame cinema camera with a 135 mm lens, filmed from a small boat a short distance away, camera about six feet above the water on a gyro-stabilised mount: almost still, with only a very slight slow float.

and this added before "Midday sun":

> The water in the lower part of the frame is closest to the camera: its wavelets are larger and clearly separate, and they move no faster than the ones beside the boat.

For C, D, E swap the light sentence: "High even overcast, soft shadowless light, slate-blue water with no sparkle." / "Golden hour, low warm sun behind the camera, amber highlights on the water." / "Clear moonlit night, silver light, near-black water with a faint moon sparkle, warm cabin windows, no one inside."

### 4.4 Takes

- Test round: 4 takes each on HappyWan and Kling 4.0, 2 on Seedance 2.5 (landscape, day). Then 3 phone takes on each of the best two. One lettered-still take on the winner.
- Up to two prompt revisions on the winner, 3 takes each. If nothing passes after that, stop and report (section 9, plan B).
- Launch set: 5 takes per clip. Expect to keep about one in five.

---

## 5. Realism checklist (Fable, frame by frame)

Method: a contact sheet at 4 frames per second, 400% crops of the bow, waterline, name area and stern, optical-flow measurements with the hull as the ruler (18.3 m), then 20 loops at full speed on a phone. A take fails on any single "no".

**Scale and speed of the water**
- [ ] Wavelets beside the hull are 2 to 6 m long (a ninth to a third of the hull).
- [ ] A wavelet takes 6 s or more to travel the length of the hull. Under 3 s is the old "too fast" fault. (A 2 to 6 m wave travels at about 1.8 to 3 m/s.)
- [ ] Crests move separately and at different speeds. No sheet of texture sliding as one. No streaks.
- [ ] The long swell underneath takes 10 to 14 s per rise and fall.
- [ ] Texture gets finer toward the horizon; nothing boils, flickers or repeats.

**The boat's motion**
- [ ] Roll 2 to 5 degrees each way, period 4 to 6 s, smooth; the antenna tips move about half a metre and lead nothing.
- [ ] Heave under about a metre, in time with the swell passing under the boat, not against it.
- [ ] No forward motion, no wake, no bow wave, no prop wash, at any frame.
- [ ] Position and size in frame hold within half a percent; horizon stays level.

**Where hull meets water**
- [ ] Slaps come from waves that are visibly arriving. Spray stays below the green stripe (under about a metre).
- [ ] Spray obeys gravity: up and back down in under a second. Anything that hangs is slow motion.
- [ ] Foam appears where a wave hit, spreads, and fades in 2 to 5 s. No permanent band.
- [ ] The waterline moves up and down the boot stripe with the roll and leaves the hull wet.

**Light**
- [ ] A broken reflection of the hull in the water on the camera side, moving with the chop.
- [ ] A contact shadow under the bow flare; shadows under the rail stay consistent with one sun.
- [ ] Reflected light on the topsides shimmers; it is never a frozen pattern.

**Rigid parts (compare every frame to frame 1 after aligning the boat)**
- [ ] Same number of rail stanchions, windows and antennas in every frame; rails straight; nothing melts, merges or grows.
- [ ] Hull still blank before compositing: no invented letters or marks.
- [ ] Coastline and sky unchanged from frame 1.

**Name (after compositing)**
- [ ] Rides the hull with no swim at 400%; picks up the hull's light and wetness; grain matches.

**Loop**
- [ ] Last frame against first: SSIM 0.98 or better; water motion before and after the seam matches; no pause, pulse or jump across 20 loops.
- [ ] No single event (a big splash) memorable enough to be noticed repeating.

**Final**
- [ ] Casey, on his own phone: "that's real."
- [ ] Jimmy: nothing wrong with the boat or how it sits.
- [ ] Someone not told it is AI, asked where it was filmed, does not question it.

---

## 6. Cost, and who has to do what

### Cost basis

Runway, read today ([pricing](https://runway.com/pricing)): Pro $35/month with 2,250 credits; Max $95/month with 9,500 credits; HappyWan at 1080p 20 credits per second; Kling 4.0 at 1080p 23.6 credits per second; 4K upscaling unlimited on Pro and Max. Seedance 2.5's credit rate is not on the page; I assume about 57 credits per second from its leaderboard price ($34.12 a minute against HappyWan's $12.00). Extra credits can be bought, minimum 1,000, price not stated.

| Round | What | Credits | Cost |
|---|---|---|---|
| Test | HappyWan 4 + Kling 4.0 4 + Seedance 2 landscape takes, 6 phone takes, 1 lettered take, two revision rounds of 3, all 10 s | about 5,500 | **one month of Max: $95** (Pro is too small) |
| Launch set | 8 clips x 5 takes x 10 s, plus 30% retries | about 11,000 | about 4,000 left from month one, so **a second month, $95**, or a top-up |
| Total | | | **about $190; allow up to $300** if a scene needs extra rounds |

The API would be cheaper (about $0.20 to $0.25 per second, so roughly $50 to test and $110 to $170 for the launch set) but needs a developer account and a key, and leaves out the upscaler. Start in the app; move to the API only if we need volume.

ChatGPT stills: your existing plan, no new cost. Tracking, grading, encoding: our own scripts, free. R2: a few MB, effectively free.

Cancel the Runway plan after the launch set; downloads are ours to keep.

### Needs Casey's yes, one step at a time (CLAUDE.md)

1. Creating the Runway account.
2. Accepting Runway's terms (after the Step 0 terms read).
3. Paying for the Max plan.
4. Each generation batch, announced with its credit count first ("Test round, 16 takes, about 3,500 credits. OK?").
5. The second month or any top-up.
6. Uploading to R2 and deploying.

### Who does it

- **Casey himself:** types his own password and card number; makes the stills in ChatGPT (his account); watches the finalists on his phone; asks Jimmy to look.
- **Claude in Casey's browser, with a yes for each step above:** opens Runway, uploads stills, pastes prompts, sets the options, starts the batch, downloads the takes.
- **Claude alone:** everything else.

---

## 7. The code sea, and what loads when

### Code sea: retired, not kept as a fallback

A look that was rejected should not be what a visitor gets when the video cannot play. The fallback is the still, as 04 §3 always said.

- Now: set `SEA_LIVE` to `false` (one line, `site/src/data/sea.ts`). The current `v2` stills have the rejected sea baked in, so re-bake the stills straight from the lettered masters' own photographed water until the drifting stills exist.
- At Gate B, once the video is live: delete `src/scripts/sea.ts`, `src/data/sea.ts`'s looks, the sea mattes and `bake-stills.mjs`. Keep `gull.ts` (retuned, section 3.6), `letter-hull.py`, `relight.py`, the plate geometry and `hero.ts`'s clip path, which already does the right thing.
- Log as a new decision in `DESIGN-DECISIONS.md` §6 that supersedes O65 to O73.

### Loading on a phone

1. **Poster still first.** Frame 1 of the finished clip, per scene, AVIF, 120 KB or less. Chosen and preloaded before paint exactly as today. This is the only hero byte that counts toward LCP (2.0 s or less).
2. **After first paint and idle:** one video request (the element is made only then, with `src` set by script; never `preload="none"` with `<source>` children, which Safari does not load: notes.md Dec 15), the phone file for the current scene only.
3. **Fade in over 900 ms once it is really playing.** Because the poster is frame 1, the picture simply starts to move.
4. **Still only** (with a play button) for reduced motion, Save-Data and 2G. If iPhone Low Power Mode refuses autoplay, the still stays. Paused off screen and in a hidden tab. Pause button remembered.
5. **Gull script** loads only once the clip is playing in a sunny scene.

### Files

| File | Size | Target |
|---|---|---|
| Phone | 720 x 1280, 24 fps, 10 s | AV1 1 to 2 MB; HEVC and H.264 fallbacks |
| Desktop | 1920 x 1080, 24 fps, 10 s | AV1 2 to 3 MB; HEVC and H.264 3 to 4 MB |

- Container stays **MP4** for all three codecs, in the order AV1, HEVC, H.264, as `scenes.ts` already expects. Not WebM: Safari's support for it is the weakest link and MP4 covers every browser.
- AV1 with **synthesised film grain** (`film-grain` in SVT-AV1): the grain is added by the phone's decoder and costs almost nothing in bytes. It is the main reason calm water can look real at 2 Mbps.
- If chop turns to mush at budget, drop the frame size one step (desktop 1600 wide) before lowering quality further. A slightly smaller sharp picture beats a full-size smeared one.
- R2, versioned names, immutable caching, Cloudflare's Safari MP4 rules (04 §3 step 8).
- **A question for Casey, later:** very large desktop screens would look better with a 1440p file of about 5 to 6 MB. That breaks the 3 MB budget, so it stays off unless he says otherwise.

---

## 8. Order of work

| # | Step | Who | Model | Needs |
|---|---|---|---|---|
| 0 | Read Runway's current terms for partner models and its in-app credit rates for Seedance 2.5; re-check the leaderboard. Short table to Casey | Claude | Haiku reads, Fable decides | nothing |
| 1 | Turn `SEA_LIVE` off; interim stills from the masters' own water | Claude | Sonnet | nothing |
| 2 | Export the blank-hull landscape master; package the ChatGPT job (prompts A and B, three reference photos) | Claude | Haiku | nothing |
| 3 | Make stills A and B in ChatGPT | **Casey** | | his ChatGPT |
| 4 | Check A and B against Jimmy's photos and this plan; frame to the 16:9 and 9:16 plates; send back with exact notes if wrong | Fable | Fable | |
| 5 | Runway: account, terms, Max plan | **Casey types**, Claude drives | | **yes x3** |
| 6 | Test round, landscape day: 4 + 4 + 2 takes | Claude in Casey's browser | Sonnet | **yes** |
| 7 | Measure every take (flow speed, boat alignment, seam), build contact sheets | Claude | Opus writes the scripts once | |
| 8 | Score against section 5, pick the model, revise the prompt if needed | Fable | Fable | |
| 9 | Phone takes on the best two; lettered-still experiment | Claude in browser | Sonnet | **yes** |
| 10 | Loop fix, hull track and name composite, grade, grain on the winning landscape and phone takes | Claude | Opus builds, Fable checks the name at 400% | |
| 11 | Encode; poster stills from frame 1; test page in the lab build | Claude | Haiku | |
| 12 | Fable's full checklist on the finished day clips, phone and desktop | Fable | Fable | |
| 13 | **Casey watches on his phone.** Not right: back to 8 with his notes. Right: go on | **Casey** | | |
| 14 | Stills C, D, E in ChatGPT, both shapes | **Casey** | | |
| 15 | Launch set: dusk, overcast, night, 5 takes per clip; steps 7 to 12 for each; offline grades for dawn, fog, storm | Claude, Fable reviews | as above | **yes** (second month or top-up) |
| 16 | Retune `gull.ts` for a stopped boat; hull mask | Claude | Fable designs, Opus builds | |
| 17 | Jimmy looks at the day and dusk clips | **Casey sends, Jimmy answers** | | |
| 18 | Upload to R2, add `CLIPS` entries, bump the still version, deploy | Claude | Sonnet | **yes** (Cloudflare) |
| 19 | Real iPhone (Low Power on and off) and a mid-range Android; Lighthouse CI | Claude plus Casey's phone | | |
| 20 | Gate B: delete the code sea; update `video-spec.md` to v3, `packet/10`, `DESIGN-DECISIONS.md`, `notes.md`; cancel Runway | Fable, then Haiku | | Casey cancels or says yes |

Steps 0 to 2 can start now. Nothing before step 5 costs money.

---

## 9. If AI video does not pass

Stop after two prompt revisions on the best model and do not spend into the launch set. Then, in this order:

1. **Real footage of the real boat.** The surest way not to look AI. One calm morning, Jimmy shuts down a mile or two out and someone films from a skiff: a recent iPhone on a small gimbal, 4K, 24 fps, 60 seconds each from the landscape and upright positions. The same tracking script from section 3.2 paints out DAIWA PACIFIC and puts RENEGADE on, and the pose-matched loop cut from section 3.3 makes the loop. Worth asking Jimmy now, since it costs nothing and would also beat a passing AI clip. It needs a new line in `JIMMY-SETUP-GUIDE.md`.
2. **Kling 4.0 at 4K on Kling's own site**, scaled down, if the only fault was softness.
3. **The still.** A photoreal still of the drifting boat with the gull shadows over it is an honest hero. It is where the site stands until one of the above is right.

---

## 10. Not verified

- Runway's terms for partner models, and its in-app credit rate for Seedance 2.5 and price of extra credits.
- That HappyWan in the Runway app (not just the API) offers both first and last frame at 1080p in 9:16.
- That OpenArt exposes a last-frame slot for HappyWan and Kling 4.0, and their credit costs there.
- Any model's behaviour on this exact shot. There is no published boat-in-chop test; the keep rate of one in five is my estimate.
- Whether ChatGPT will hold the boat's shape exactly between edits A, C, D and E.
- The tracking script's 0.3 px target is a design goal until it is run on a real take.
- The boat-motion numbers (roll period, heave) are rules of thumb for a 60 x 18 ft hull, not measurements of this boat. Jimmy's eye is the check.
