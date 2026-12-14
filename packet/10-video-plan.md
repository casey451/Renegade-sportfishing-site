# Hero video plan: who makes the videos, in what order, and the checks before paying

`../video-spec.md` is the creative brief: shot, camera, framing, safe zones, prompts (§9), loop method (§8), file sizes and encode commands (§10), and the realism checklist (§11). This file turns it into a plan Claude Code can run, step by step, with Casey's yes at every point that costs money or opens an account.

Where the two disagree on page motion, **08-interaction-and-navigation.md wins**: no mouse parallax and no scroll parallax on the video itself; the scroll "pull-back" in 08 §3 replaces both. Everything else about the video follows video-spec.md.

---

## Hard rules for Claude Code

1. **Never sign up, log in, accept terms, pay, buy credits or start a generation without Casey's yes in the chat, for that exact step.** A yes for the test round is not a yes for full production.
2. API keys come only from Casey, are kept in a local `.env` file that is in `.gitignore`, and are never committed, printed or pasted into a doc.
3. Every paid step is announced first with what it buys and the estimated cost, for example: "Run the test round: 9 clips, about $20 on Runway. OK?"
4. The site launches with the **still image** (poster). Video is an upgrade that can land after launch, so video work never blocks the build.

---

## Step 0. Checks before any money is spent (Claude Code does the reading, Casey decides)

Read the current pages and report back in a short table, with links:
- **HappyWan commercial license:** can a business use HappyWan output in paid advertising and on its website, and who owns the output? Check both Alibaba's terms and, if HappyWan is used inside Runway, Runway's terms for third-party models. video-spec §2 marks this **not verified**.
- **Fallback tools' terms:** Seedance 2.5 (through Runway or fal) and Kling 4.0 (Kuaishou keeps a broad license to user content; check that's acceptable).
- **Price per second today** on Runway and fal for the three models, and whether Runway's app (not just its API) offers HappyWan.
- **Leaderboard re-check:** Artificial Analysis image-to-video leaderboard on the day. If a different model now leads clearly, say so.

Done when: Casey has picked a tool, or said "use your recommendation". Default recommendation: **HappyWan through Runway**, with **Seedance 2.5** as fallback and **Kling 4.0** as second fallback. If HappyWan's license is unclear or bars commercial use, Seedance 2.5 becomes the first choice.

---

## Step 1. Keyframe stills (no cost, Claude Code)

- Build the first-and-last-frame stills per video-spec §7: landscape 1920×1080 and portrait 1080×1920, real Daiwa Pacific hull shape and stripes, **RENEGADE** at the real lettering size, the San Diego coast band where §5 and §6 put it. Make a with-name and a no-name version.
- Start from the mockup plate method in `../mockup/source/plate.py` (it already places the coast, horizon and boat) and improve it: full-resolution boat photos from Jimmy when they arrive (06-content-inventory), and the vector logo for the name.
- Fable reviews the keyframes for framing against the safe zones before anything is generated (they become the site's poster images too).

Done when: 2 keyframes (dawn-clear landscape and portrait) pass the §11 still checks and Fable signs off on framing.

---

## Step 2. Test round ("bake-off"), about $20 to $40, needs Casey's yes

- One variant only: **dawn, clear**, landscape, 10 s, 1080p.
- 3 takes each on HappyWan, Seedance 2.5 and Kling 4.0, per video-spec §2 (9 clips; drop any tool whose license failed Step 0), same keyframe as first and last frame, prompt from video-spec §9 (shared block + dawn-clear line + avoid list).
- Score every take with the §11 checklist. The three that matter most: the boat holds still in frame, the bow wave and wake look right for 11 knots, the coastline doesn't move or melt. Then the name: frame by frame, no warping.
- Report to Casey: the best take as a short MP4 he can watch on his phone, plus a one-line score per take.

Done when: one take passes, Casey says it looks real, and that take's tool becomes the production tool. If none passes after two prompt revisions, stop and report before spending more.

---

## Step 3. Launch set, needs Casey's yes on the cost

Make **4 variants × 2 orientations = 8 clips** first: dawn, day, dusk and night, all clear weather. That covers every visit at launch (bad weather falls back to the clear clip for that time, per 04 §4). Rough cost from video-spec §7: about $2 a take, 4 takes per clip, so about $60 to $80.

Then, only if Casey wants it, the weather set (overcast, fog, storm × 4 times × 2 orientations = 24 more clips, about $200 to $250).

For each clip:
1. Generate 3 to 5 takes from its keyframe.
2. If the name warps: regenerate from the no-name keyframe and track the name on in post (video-spec §7 step 4).
3. Loop per video-spec §8: same first and last frame, trim repeated frames, check with ffmpeg `ssim` between last and first frame, watch 20 loops on a phone. Fallbacks: half-swap crossfade, or still sky-and-coast plate. Never ping-pong.
4. Grade all clips together so they feel like one film.

---

## Step 4. Encode for the web (no cost, Haiku)

Per video-spec §10: AV1 first, then HEVC (`hvc1`), then H.264, no audio, `+faststart`. Targets: desktop 2 to 3 MB, phone 1 to 2 MB. Posters as AVIF with WebP fallback, 80 to 150 KB. If a file is over target, lower quality in small steps before dropping resolution, and check the bow wave doesn't turn to mush. Versioned names (`dawn-clear.v1.av1.mp4`), uploaded to the R2 bucket per 04 §1 and §3.

Done when: every file is within size, plays on an iPhone (Safari) and an Android (Chrome), and the site picks the right one at each time of day.

---

## Step 5. Final video review (Fable)

Fable watches every clip in the site, on phone and desktop, against the §11 checklist and the page design (text contrast over the brightest frame, the name clear of the headline). Anything that fails goes back to Step 3 for that clip only.

---

## If Casey makes the videos himself (no API)

Claude Code writes him a one-page guide, in plain steps, for the tool he picked:
1. Sign in to the tool's website (his account, his choice to sign up).
2. Choose **image to video**, the model named in Step 0.
3. Upload the keyframe (Claude Code gives the exact file, for example `keyframes/dawn-clear-landscape.png`) as the **first frame**, and the same file as the **last frame**.
4. Set length 10 seconds, resolution 1080p, no audio.
5. Paste the prompt (Claude Code gives the exact text for that clip).
6. Generate 3 takes, download all three, and drop them in the repo's `video/raw/` folder (or send them in chat).
7. Claude Code then does the checking, looping, encoding and upload, and tells him which takes passed.

The guide has one screenshot-free checklist per clip so he can do them one at a time.

---

## Open items for the video

- Full-resolution photos of the boat and the vector logo (06-content-inventory). The keyframes can start from the current photos, but the name looks best from the vector file.
- HappyWan license (Step 0).
- Whether to make the weather set at all (Step 3).
