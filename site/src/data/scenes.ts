// Scene data: which hero stills and clips exist. The scene system (src/scripts/scene.ts) picks a time of day
// and a sky; this file says what there is to show for it. Nothing here needs code changes elsewhere.

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export type Sky = 'clear' | 'overcast' | 'fog' | 'storm';
export type Theme = Time | 'overcast' | 'fog' | 'storm';
export type Plate = 'p' | 'l'; // portrait 9:16, landscape 16:9 (DESIGN-DECISIONS §2.3)

/** The one media query that decides composition, plate and clip variant. Mirrored in hero.css. */
export const PORTRAIT = '(orientation: portrait)';

// ---- Stills ---------------------------------------------------------------------------------------
// One still per time of day, in public/hero/ as {time}-{plate}{width}.{version}.{avif|webp}.
// v2: the lettered master vessel images with their own photographed water, one per time of day (O84):
// scripts/hero/letter-hull.py, then photo_stills.py (`npm run hero:photo`). The code-drawn sea (bake-stills.mjs,
// src/data/sea.ts) is retired. To replace: write new stills under a new version and bump it here.
export const STILL_VERSION = 'v2';

export const STILLS: Record<Plate, { w: number; h: number; avif: number[]; webp: number[]; sizes: string }> = {
  // `sizes` is the drawn width of a cover-fitted plate in a 100svh hero (vh, because svh in `sizes` is newer)
  p: { w: 1080, h: 1920, avif: [720, 1080], webp: [1080], sizes: 'max(100vw, 56.25vh)' },
  l: { w: 1920, h: 1080, avif: [1280, 1920], webp: [1920], sizes: 'max(100vw, 177.78vh)' },
};

/** srcset with `{t}` where the time of day goes; the inline scripts fill it in before paint. */
export const stillSet = (plate: Plate, format: 'avif' | 'webp') =>
  STILLS[plate][format].map((w) => `/hero/{t}-${plate}${w}.${STILL_VERSION}.${format} ${w}w`).join(', ');

// ---- Clips ----------------------------------------------------------------------------------------
// Optional. With no clip for a scene the still simply stays; nothing else changes.
// Files live on R2 (04 §3 step 8) with versioned names. For each plate list the encodes best-first
// (AV1, then HEVC, then H.264) with the exact `codecs` string ffprobe reports. Example:
//
//   'dusk-clear': {
//     l: [
//       { src: 'dusk-clear.l.v1.av1.mp4',  type: 'video/mp4; codecs="av01.0.08M.10"' },
//       { src: 'dusk-clear.l.v1.hevc.mp4', type: 'video/mp4; codecs="hvc1.1.6.L120.90"' },
//       { src: 'dusk-clear.l.v1.h264.mp4', type: 'video/mp4; codecs="avc1.640028"' },
//     ],
//     p: [ ...same three for the portrait master... ],
//   },
export const MEDIA_BASE = 'https://media.renegadesportfishingsd.com/hero/';

export interface ClipFile {
  src: string;
  type: string;
}
export type Clip = Record<Plate, ClipFile[]>;

export const CLIPS: Partial<Record<`${Time}-${Sky}`, Clip>> = {};

/** The clip for a scene: its own, else that time's clear clip (04 §4), else none. */
export const clipFor = (time: Time, sky: Sky): [key: string, clip: Clip] | undefined => {
  for (const key of [`${time}-${sky}`, `${time}-clear`] as const) {
    const clip = CLIPS[key];
    if (clip) return [key, clip];
  }
};
