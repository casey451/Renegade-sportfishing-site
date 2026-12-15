// Scene data: which hero stills and clips exist. The scene system (src/scripts/scene.ts) picks a time of day
// and a sky; this file says what there is to show for it. Nothing here needs code changes elsewhere.

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export type Sky = 'clear' | 'overcast' | 'fog' | 'storm';
export type Theme = Time | 'overcast' | 'fog' | 'storm';
export type Plate = 'p' | 'l'; // portrait 9:16, landscape 16:9 (DESIGN-DECISIONS §2.3)

/** The one media query that decides composition, plate and clip variant. Mirrored in hero.css. */
export const PORTRAIT = '(orientation: portrait)';

// ---- Scenes with a picture of their own ------------------------------------------------------------
// The hero loops (packet/hero-cinematic-plan.md §3.5): four generated scenes. Every other time and sky borrows
// one: a time with no picture of its own uses the nearest (dawn is low sun, like dusk: the plan's dawn regrade
// of the dusk clip does not exist yet), and a sky with no picture of its own uses that time's clear one
// (04 §4), with the weather told by the tint over it (hero.ts). Each scene's poster is frame 1 of its loop.
export const SCENES = ['day-clear', 'day-overcast', 'dusk-clear', 'night-clear'] as const;
export type SceneKey = (typeof SCENES)[number];
export const BORROW: Partial<Record<Time, Time>> = { dawn: 'dusk' };

/** The picture shown for a time and sky: its own if there is one, else the borrowed time, else that time's clear one. */
export const sceneFor = (time: Time, sky: Sky): SceneKey => {
  const t = BORROW[time] ?? time;
  const own = `${t}-${sky}` as SceneKey;
  return SCENES.includes(own) ? own : (`${t}-clear` as SceneKey);
};

// ---- Stills ---------------------------------------------------------------------------------------
// One poster per scene, in public/hero/ as {scene}-{plate}{width}.{version}.{avif|webp}: frame 1 of that
// scene's loop, so the clip fades in over its own first frame. v3 (Dec 14): the finished loops' posters.
// The v2 photographed-water stills (scripts/hero/photo_stills.py) are retired. To replace: write new posters
// under a new version and bump it here.
export const STILL_VERSION = 'v3';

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
// {scene}.{plate}.v1.{codec}.mp4; `p` is 720 x 1280 (phones, held upright), `l` 1920 x 1080.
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
export const CLIP_VERSION = 'v1';
const encodes = (key: SceneKey, plate: Plate): ClipFile[] =>
  CODECS[plate].map(([codec, codecs]) => ({
    src: `${key}.${plate}.${CLIP_VERSION}.${codec}.mp4`,
    type: `video/mp4; codecs="${codecs}"`,
  }));

export const CLIPS: Partial<Record<SceneKey, Clip>> = MEDIA_BASE
  ? Object.fromEntries(SCENES.map((key) => [key, { l: encodes(key, 'l'), p: encodes(key, 'p') }]))
  : {};

/** The clip for a scene: the one whose poster is showing (sceneFor), if the build has clips. */
export const clipFor = (time: Time, sky: Sky): [key: SceneKey, clip: Clip] | undefined => {
  const key = sceneFor(time, sky);
  const clip = CLIPS[key];
  return clip && [key, clip];
};
