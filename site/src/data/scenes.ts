// Scene data: which hero stills and clips exist. The scene system (src/scripts/scene.ts) picks a time of day
// and a sky; this file says what there is to show for it. Nothing here needs code changes elsewhere.

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export type Sky = 'clear' | 'overcast' | 'fog' | 'storm';
export type Theme = Time | 'overcast' | 'fog' | 'storm';
export type Plate = 'p' | 'l'; // portrait 9:16, landscape 16:9 (DESIGN-DECISIONS §2.3)
import type { SeaState } from './weather';

/** The one media query that decides composition, plate and clip variant. Mirrored in hero.css. */
export const PORTRAIT = '(orientation: portrait)';

// ---- Scenes with a picture of their own ------------------------------------------------------------
// The hero loops (packet/hero-cinematic-plan.md §3.5): four generated scenes. Every other time and sky borrows
// one (`baseFor`), and the weather the picture does not show is told in code over it (src/scripts/wx.ts):
//   a time with no picture of its own uses the nearest: dawn is low sun, like dusk (BORROW);
//   fog and storm take that time's overcast picture: both are grey, sunless skies;
//   a grey sky at dawn or dusk takes the DAY overcast picture, dimmed (GREY): overcast light has no direction,
//     so it grades honestly, where the golden loop under rain or fog would not (plan §3.5);
//   anything still missing takes that time's clear picture (a grey night is the night loop, darkened).
// Each scene's poster is frame 1 of its loop.
export const SCENES = ['day-clear', 'day-overcast', 'dusk-clear', 'night-clear'] as const;
export type SceneKey = (typeof SCENES)[number];
export const BORROW: Partial<Record<Time, Time>> = { dawn: 'dusk' };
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
// The four scene loops are all the same sea: light wind, small chop on a long low swell (`calm`). Rougher-water
// loops are named HERE and nowhere else (notes.md, "Dec 15, rough-water clips"):
//   1. name the sea states a scene has a loop for, e.g. `'day-overcast': ['choppy']`;
//   2. put the files beside the others as {scene}-{sea}.{l|p}.v4.{av1|hevc|h264}.mp4 (R2, and the local copy);
//   3. write their posters as {scene}-{sea}-{l1920,l1280,p1080,p720}.v5.{avif,webp} in public/hero/.
// `sceneFor` then picks them from the live wind and swell (thresholds: `T` and `seaOf` in weather.ts). A sea
// state with no loop uses the nearest calmer one that exists, down to the calm loop. `npm run test:scene`
// checks that every loop and poster named here is on disk.
export type Rough = Exclude<SeaState, 'calm'>;
export const SEA_CLIPS: Partial<Record<SceneKey, readonly Rough[]>> = { 'day-overcast': ['choppy'] };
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
// One poster per scene, in public/hero/ as {scene}-{plate}{width}.{version}.{avif|webp}: frame 1 of that
// scene's loop, so the clip fades in over its own first frame. v4 (Dec 17): the loops with the Renegade's livery
// (RENEGADE, the bird and COAST TO COAST on the hull side, the small lockup on the aft cabin, black rub rail).
// v3 (Dec 14, the small brush name on the bulwark) and the v2 photographed-water stills are retired and deleted;
// `npm run test:scene` fails if a v3 poster comes back. To replace: write new posters under a new version and bump it here.
export const STILL_VERSION = 'v5';

export const STILLS: Record<Plate, { w: number; h: number; avif: number[]; webp: number[]; sizes: string }> = {
  // `sizes` is the drawn width of a cover-fitted plate in a 100svh hero (vh, because svh in `sizes` is newer)
  p: { w: 1080, h: 1920, avif: [720, 1080], webp: [1080], sizes: 'max(100vw, 56.25vh)' },
  l: { w: 1920, h: 1080, avif: [1280, 1920], webp: [1920], sizes: 'max(100vw, 177.78vh)' },
};

/** srcset with `{s}` where the scene goes; the inline scripts fill it in before paint (boot.js, still.js). */
export const stillSet = (plate: Plate, format: 'avif' | 'webp') =>
  STILLS[plate][format].map((w) => `/hero/{s}-${plate}${w}.${STILL_VERSION}.${format} ${w}w`).join(', ');

// ---- Clips ----------------------------------------------------------------------------------------
// The loops are NOT in the repo (about 52 MB). They live on R2 (04 §1, §3 step 8) under versioned names
// {scene}.{plate}.v4.{codec}.mp4 (rougher water: {scene}-{sea}.{plate}.v4.{codec}.mp4, one folder down); `p` is 720 x 1280 (phones, held upright), `l` 1920 x 1080.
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
/** v4 (Dec 18): the livery as Jimmy lays it out (Casey: "put the bird part under renegade on the bottom and have
 *  it more positioned like Jimmy did"): on the hull RENEGADE with the bird between its wedges under it and COAST
 *  TO COAST under that, forward; on the aft cabin the small lockup centred on its panel. The four scene loops and
 *  the rougher-water ones alike. Retired, still on R2, never asked for: v3 (Dec 17, the bird beside the word), the
 *  scene loops' v1 (Dec 14) and the rougher-water loops' v2 (Dec 15), both with the small brush name on the bulwark. A replaced loop gets a new version here, never an overwrite. */
export const CLIP_VERSION = 'v4';
export const SEA_CLIP_VERSION = 'v4';
export const clipVersion = (key: PictureKey): string => ((SCENES as readonly string[]).includes(key) ? CLIP_VERSION : SEA_CLIP_VERSION);
/** Where the v4 loops sit under MEDIA_BASE (Dec 18): one folder, renegade-livery-v4-upload/, made to be dragged
 *  whole into hero/renegade-hero-videos/ on R2, as the v3 folder was on Dec 17: it holds the 24 scene loops, and
 *  its renegade-choppy-clips/ the 6 rougher-water ones. (v3 stays on R2 in renegade-livery-upload/.) The local copy in public/hero/video/ has the same two
 *  folders, so dev, the preview and scripts/test-scene.mjs read the same paths. PUBLIC_MEDIA_BASE is unchanged.
 *  (The retired v1 and v2 loops stay where they were, one level up; the wake has its own folder, photos.ts WAKE.) */
export const CLIP_DIR = 'renegade-livery-v4-upload/';
export const SEA_CLIP_DIR = `${CLIP_DIR}renegade-choppy-clips/`;
export const clipDir = (key: PictureKey): string => ((SCENES as readonly string[]).includes(key) ? CLIP_DIR : SEA_CLIP_DIR);
const encodes = (key: PictureKey, plate: Plate): ClipFile[] =>
  CODECS[plate].map(([codec, codecs]) => ({
    src: `${clipDir(key)}${key}.${plate}.${clipVersion(key)}.${codec}.mp4`,
    type: `video/mp4; codecs="${codecs}"`,
  }));

export const CLIPS: Partial<Record<PictureKey, Clip>> = MEDIA_BASE
  ? Object.fromEntries(PICTURES.map((key) => [key, { l: encodes(key, 'l'), p: encodes(key, 'p') }]))
  : {};

/** The clip for a scene: the one whose poster is showing (sceneFor), if the build has clips. */
export const clipFor = (time: Time, sky: Sky, sea: SeaState = 'calm'): [key: PictureKey, clip: Clip] | undefined => {
  const key = sceneFor(time, sky, sea);
  const clip = CLIPS[key];
  return clip && [key, clip];
};
