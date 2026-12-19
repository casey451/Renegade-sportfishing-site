// Scene data: which hero stills and clips exist. The scene system (src/scripts/scene.ts) picks a time of day
// and a sky; this file says what there is to show for it. Nothing here needs code changes elsewhere.

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export type Sky = 'clear' | 'overcast' | 'fog' | 'storm';
export type Theme = Time | 'overcast' | 'fog' | 'storm';
export type Plate = 'p' | 'l'; // portrait 9:16, landscape 16:9 (DESIGN-DECISIONS §2.3)
import type { SeaState } from './weather';

/** The media query that would pick a 9:16 plate. Version 52 (Dec 18): Jimmy's renderings are 16:9 and are never
 *  cropped into another file, so there is ONE plate, `l`, at every size and this query never matches. hero.css
 *  shapes the picture panel so the whole boat is in it. The Version 52 loops are 16:9 too (packet/14 §6): their
 *  `p` file is the SAME frame at 1280 x 720, picked by width (`SMALL`), not by this query. */
export const PORTRAIT = 'not all';
/** Screens that get the loop's smaller file ({scene}.p.…, 1280 x 720): phones. For the clip only; the poster,
 *  the masks, the weather card's sky and the layout are the same at every size. */
export const SMALL = '(max-width: 47.99em)';

// ---- Scenes with a picture of their own ------------------------------------------------------------
// Version 52 (Dec 18). Jimmy: "we are doing a complete remodel on it … this is exactly how it will look when we
// are done". The boat is being rebuilt with a new, larger wheelhouse, so our earlier AI loops showed the OLD boat
// and are retired.
// v54 (Dec 18, night; Casey, 19:47: "The videos need to look more realistic"): the loops are now made from
// PHOTOREAL AI EDITS of his starboard renderings (the same boat, in the same place in the frame: her shape and his
// livery measured against his rendering before any video was made), six scenes, all in the same frame:
//   day-clear       his day rendering re-photographed
//   dusk-clear      that frame relit to golden hour
//   day-overcast    that frame under a grey sky
//   dawn-clear      that frame at first light, before sunrise (new: dawn no longer borrows golden hour)
//   night-clear     his night rendering re-photographed (his lighting is in it)
//   night-overcast  that frame under low cloud, no moon or stars (new: a night under cloud, fog or rain)
// Every other time and sky borrows one (`baseFor`), and the weather the picture does not show is told in code
// over it (src/scripts/wx.ts):
//   a grey dawn or dusk takes the day's grey loop, dimmed by the weather layers;
//   fog and storm take that time's grey picture.
// His untouched renderings stay on the inner pages (public/v52/).
export const SCENES = ['day-clear', 'day-overcast', 'dusk-clear', 'dawn-clear', 'night-clear', 'night-overcast'] as const;
export type SceneKey = (typeof SCENES)[number];
/** A time with no picture of its own shows another's. None since v54: dawn has its own. */
export const BORROW: Partial<Record<Time, Time>> = {};
export const GREY: Partial<Record<Time, Time>> = { dawn: 'day', dusk: 'day' };
const has = (key: string): key is SceneKey => (SCENES as readonly string[]).includes(key);

/** The generated scene shown for a time and sky, before the sea state. */
export const baseFor = (time: Time, sky: Sky): SceneKey => {
  const t = BORROW[time] ?? time;
  const tries = [`${t}-${sky}`];
  if (sky !== 'clear') tries.push(`${t}-overcast`, `${GREY[time] ?? t}-overcast`);
  tries.push(`${t}-clear`);
  return tries.find(has) ?? 'day-clear';
};

// ---- Sea state (Dec 15): rougher water is a clip, never code ----------------------------------------
// Version 52: NONE. The rougher-water loop of the old boat is retired, and the take made for the remodelled boat
// on Dec 18 failed its gates (she travels 17% of the frame and pitches ten degrees, leaves the phone's picture
// panel and has no place to close a loop; notes.md "Dec 18, the Version 52 loops"), so grey and blowing shows the
// calm grey loop, as packet/14 §7 says. Rougher-water loops are named HERE and nowhere else (notes.md, "Dec 15,
// rough-water clips"):
//   1. name the sea states a scene has a loop for, e.g. `'day-overcast': ['choppy']`;
//   2. put the files beside the others as {scene}-{sea}.{l|p}.{version}.{av1|hevc|h264}.mp4 (R2, and the local copy);
//   3. write their posters as {scene}-{sea}-l{960,1280,1920}.{version}.{avif,webp} in public/hero/.
// `sceneFor` then picks them from the live wind and swell (thresholds: `T` and `seaOf` in weather.ts). A sea
// state with no loop uses the nearest calmer one that exists, down to the calm loop. `npm run test:scene`
// checks that every loop and poster named here is on disk.
export type Rough = Exclude<SeaState, 'calm'>;
export const SEA_CLIPS: Partial<Record<SceneKey, readonly Rough[]>> = {};
export type PictureKey = SceneKey | `${SceneKey}-${Rough}`;
/** Every picture there is: the scenes and their rougher-water versions. */
export const PICTURES: PictureKey[] = SCENES.flatMap((key) => [key, ...(SEA_CLIPS[key] ?? []).map((sea) => `${key}-${sea}` as const)]);

/** The picture shown for a time, sky and sea state. */
export const sceneFor = (time: Time, sky: Sky, sea: SeaState = 'calm'): PictureKey => {
  const base = baseFor(time, sky);
  const rough = SEA_CLIPS[base] ?? [];
  const pick = sea === 'calm' ? undefined : rough.includes(sea) ? sea : sea === 'choppy' && rough.includes('moderate') ? 'moderate' : undefined;
  return pick ? `${base}-${pick}` : base;
};

/** For boot.js, which paints before the weather is known: the calm picture for every time and sky. */
export const STILL_TABLE = Object.fromEntries(
  (['dawn', 'day', 'dusk', 'night'] as Time[]).map((t) => [
    t,
    Object.fromEntries((['clear', 'overcast', 'fog', 'storm'] as Sky[]).map((k) => [k, baseFor(t, k)])),
  ]),
) as Record<Time, Record<Sky, SceneKey>>;

// ---- Stills ---------------------------------------------------------------------------------------
// One picture per scene, in public/hero/ as {scene}-l{width}.{version}.{avif|webp}. v54 (Dec 18, night): frame 1
// of each v54 loop (scripts/v52/make_loop_posters.py, from ../art/v54-loops/), so a loop fades in over the
// picture it starts with; AI-made photoreal frames of Jimmy's renderings, labelled as generated inside the file.
// v53 was frame 1 of the Version 52 loops (made from his renderings as they are); v52 his two renderings themselves
// (they stay on the inner pages, public/v52/). Everything older (v5 and before: our AI pictures of the boat as she
// was) is retired and deleted; `npm run test:v23` fails if one comes back. To replace: write new posters under a
// new version and bump it here.
export const STILL_VERSION = 'v54';

/** One plate, 16:9 (see PORTRAIT). `sizes` is the drawn width of the cover-fitted plate. */
export const STILLS: Record<'l', { w: number; h: number; avif: number[]; webp: number[]; sizes: string }> = {
  l: { w: 1920, h: 1080, avif: [960, 1280, 1920], webp: [1920], sizes: 'max(100vw, 177.78vh)' },
};

/** srcset with `{s}` where the scene goes; the inline scripts fill it in before paint (boot.js, still.js). */
export const stillSet = (_plate: Plate, format: 'avif' | 'webp') =>
  STILLS.l[format].map((w) => `/hero/{s}-l${w}.${STILL_VERSION}.${format} ${w}w`).join(', ');

// ---- Clips ----------------------------------------------------------------------------------------
// The v54 loops (Dec 18, night): six scenes, each a 6 to 8 s loop cut from one 4K take of a photoreal edit of
// Jimmy's rendering (packet/15-spend-remaining.md; how they were gated and closed: notes.md "Dec 18, night: the
// photoreal loops"). The Version 52 loops (made from his renderings as they are) are retired; the loops of the old
// boat (v1 to v4, on R2) are never asked for again. `LOOPS` below is the one switch: with it off, or where a loop
// cannot play, the hero is the poster with the water's shimmer over it (src/scripts/drift.ts).
// The loops are NOT in the repo. They live on R2 (04 §1, §3 step 8) under versioned names
// {scene}.{plate}.{version}.{codec}.mp4 (rougher water: {scene}-{sea}.…, one folder down).
// Where they are read from is decided at build time (astro.config.mjs, `__MEDIA_BASE__`):
//   PUBLIC_MEDIA_BASE set     that address, e.g. https://media.renegadesportfishingsd.com/hero/ once uploaded
//   unset, `npm run dev`      /hero/video/ (a local, git-ignored copy in public/hero/video/)
//   unset, `npm run build`    none: the stills only, as in CI (no clip, no button)
declare const __MEDIA_BASE__: string | undefined;
export const MEDIA_BASE = typeof __MEDIA_BASE__ === 'string' ? __MEDIA_BASE__ : '';

export interface ClipFile {
  src: string;
  type: string;
}
export type Clip = Record<Plate, ClipFile[]>;

/** Encodes best-first (AV1, then HEVC, then H.264), each with the `codecs` string read from the file's own
 *  av1C / hvcC / avcC box (checked by scripts/test-scene.mjs when the files are present). Same for every scene. */
export const CODECS: Record<Plate, [codec: string, codecs: string][]> = {
  l: [['av1', 'av01.0.08M.10'], ['hevc', 'hvc1.1.6.L120.90'], ['h264', 'avc1.640032']],
  p: [['av1', 'av01.0.05M.10'], ['hevc', 'hvc1.1.6.L93.90'], ['h264', 'avc1.64001f']],
};
/** The one switch for the hero loops. true since Dec 18, evening. `main` must not get the v54 commit before all 36
 *  files answer on R2 (CLAUDE.md "Hero video"). */
export const LOOPS = true;
/** The version the loops carry (packet/15). Retired, on R2, never asked for: v52 (his renderings as they are), and
 *  v4, v3, v2, v1 (the old boat). */
export const CLIP_VERSION = 'v54';
export const SEA_CLIP_VERSION = 'v54';
export const clipVersion = (key: PictureKey): string => ((SCENES as readonly string[]).includes(key) ? CLIP_VERSION : SEA_CLIP_VERSION);
/** Where the loops sit under MEDIA_BASE: one folder, made to be dragged whole into
 *  hero/renegade-hero-videos/ on R2, its rougher-water loops in renegade-choppy-clips/ inside it. The local copy in
 *  public/hero/video/ has the same two folders. PUBLIC_MEDIA_BASE is unchanged. */
export const CLIP_DIR = 'renegade-v54-upload/';
export const SEA_CLIP_DIR = `${CLIP_DIR}renegade-choppy-clips/`;
export const clipDir = (key: PictureKey): string => ((SCENES as readonly string[]).includes(key) ? CLIP_DIR : SEA_CLIP_DIR);
const encodes = (key: PictureKey, plate: Plate): ClipFile[] =>
  CODECS[plate].map(([codec, codecs]) => ({
    src: `${clipDir(key)}${key}.${plate}.${clipVersion(key)}.${codec}.mp4`,
    type: `video/mp4; codecs="${codecs}"`,
  }));

export const CLIPS: Partial<Record<PictureKey, Clip>> = LOOPS && MEDIA_BASE
  ? Object.fromEntries(PICTURES.map((key) => [key, { l: encodes(key, 'l'), p: encodes(key, 'p') }]))
  : {};

/** The clip for a scene: the one whose poster is showing (sceneFor), if the build has clips. */
export const clipFor = (time: Time, sky: Sky, sea: SeaState = 'calm'): [key: PictureKey, clip: Clip] | undefined => {
  const key = sceneFor(time, sky, sea);
  const clip = CLIPS[key];
  return clip && [key, clip];
};
