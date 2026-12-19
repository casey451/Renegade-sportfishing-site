// Scene data: which hero stills and clips exist. The scene system (src/scripts/scene.ts) picks a time of day
// and a sky; this file says what there is to show for it. Nothing here needs code changes elsewhere.

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export type Sky = 'clear' | 'overcast' | 'fog' | 'storm';
export type Theme = Time | 'overcast' | 'fog' | 'storm';
export type Plate = 'p' | 'l'; // portrait 9:16, landscape 16:9 (DESIGN-DECISIONS §2.3)
import type { SeaState } from './weather';

/** The media query that would pick the 9:16 plate. Version 52 (Dec 18): Jimmy's renderings are 16:9 and are never
 *  cropped into another file, so there is ONE plate, `l`, at every size and this query never matches. hero.css
 *  shapes the picture panel so the whole boat is in it. (Until Dec 18 this was '(orientation: portrait)'; a 9:16
 *  plate may come back with the new hero loops, packet/14-hero-video-v52.md.) */
export const PORTRAIT = 'not all';

// ---- Scenes with a picture of their own ------------------------------------------------------------
// Version 52 (Dec 18). Jimmy: "we are doing a complete remodel on it … this is exactly how it will look when we
// are done". The boat is being rebuilt with a new, larger wheelhouse, so our AI loops showed the OLD boat and are
// retired. Until new loops are made from his renderings (packet/14-hero-video-v52.md) the hero shows the
// renderings themselves (../art/v52/, scaled and nothing else): his day starboard picture and his night starboard
// picture, chosen by San Diego's clock as before. Every other time and sky borrows one (`baseFor`), and the
// weather the picture does not show is told in code over it (src/scripts/wx.ts):
//   dawn and dusk have no picture of their own yet: they show the day picture;
//   overcast, fog and storm take that time's clear picture, graded by the weather layers.
// When the new loops exist, add their scenes here again (day-overcast, dusk-clear) and their posters; nothing
// else needs to change.
export const SCENES = ['day-clear', 'night-clear'] as const;
export type SceneKey = (typeof SCENES)[number];
export const BORROW: Partial<Record<Time, Time>> = { dawn: 'day', dusk: 'day' };
export const GREY: Partial<Record<Time, Time>> = {};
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
// Version 52: none yet (the rougher-water loop showed the old boat; a new one is in packet/14). Rougher-water
// loops are named HERE and nowhere else (notes.md, "Dec 15, rough-water clips"):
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
// One picture per scene, in public/hero/ as {scene}-l{width}.{version}.{avif|webp}. v52 (Dec 18): Jimmy's final
// renderings of the remodelled boat, scaled in proportion and nothing else (scripts/v52/make_v52.py). Everything
// older (v5 and before: our AI pictures of the boat as she was) is retired and deleted; `npm run test:v23` fails
// if one comes back. To replace: write new posters under a new version and bump it here.
export const STILL_VERSION = 'v52';

/** One plate, 16:9 (see PORTRAIT). `sizes` is the drawn width of the cover-fitted plate. */
export const STILLS: Record<'l', { w: number; h: number; avif: number[]; webp: number[]; sizes: string }> = {
  l: { w: 1920, h: 1080, avif: [960, 1280, 1920], webp: [1920], sizes: 'max(100vw, 177.78vh)' },
};

/** srcset with `{s}` where the scene goes; the inline scripts fill it in before paint (boot.js, still.js). */
export const stillSet = (_plate: Plate, format: 'avif' | 'webp') =>
  STILLS.l[format].map((w) => `/hero/{s}-l${w}.${STILL_VERSION}.${format} ${w}w`).join(', ');

// ---- Clips ----------------------------------------------------------------------------------------
// THERE ARE NO HERO LOOPS TODAY (`LOOPS` below). The old ones (v1 to v4, on R2) show the boat before her remodel
// and are never asked for again. The new ones will be made from Jimmy's renderings: packet/14-hero-video-v52.md.
// When they are on R2: name the folder and version below, set LOOPS to true, and re-measure the sky
// (scripts/hero/sky-bounds.py). Until then the hero is the rendering with the water's shimmer drawn over it
// (src/scripts/drift.ts).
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
/** The one switch for the hero loops. false since Dec 18 (Version 52): none exist of the remodelled boat. */
export const LOOPS = false;
/** The version the new loops will carry (packet/14). Retired, on R2, never asked for: v4, v3, v2, v1 (the old boat). */
export const CLIP_VERSION = 'v52';
export const SEA_CLIP_VERSION = 'v52';
export const clipVersion = (key: PictureKey): string => ((SCENES as readonly string[]).includes(key) ? CLIP_VERSION : SEA_CLIP_VERSION);
/** Where the new loops will sit under MEDIA_BASE: one folder, made to be dragged whole into
 *  hero/renegade-hero-videos/ on R2, its rougher-water loops in renegade-choppy-clips/ inside it. The local copy in
 *  public/hero/video/ has the same two folders. PUBLIC_MEDIA_BASE is unchanged. */
export const CLIP_DIR = 'renegade-v52-upload/';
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
