// The code-drawn sea (BUILD-PLAN 8a): where the water is on each hero plate, and how it is lit in each scene.
// Geometry comes from scripts/hero/make_plates.py (hero-geometry.json); the looks below are tuned by eye against
// the relit plates. src/scripts/sea.ts draws with them; scripts/hero/bake-stills.mjs bakes the stills with them.
import geometry from './hero-geometry.json';
import type { Plate, Sky, Time } from './scenes';

/**
 * One switch for the live sea. OFF since Dec 14, 2026: Casey rejected the code-drawn sea (DESIGN-DECISIONS O84).
 * The hero is the still alone, and the stills are the masters' own photographed water (scripts/hero/photo_stills.py),
 * NOT baked with this shader, so turning this on again would not match them. The next hero is video.
 */
export const SEA_LIVE = false;

export const SEA_VERSION = 'v1';
export const matteFor = (plate: Plate) => `/hero/sea-${plate}.${SEA_VERSION}.png`;

export interface Geo {
  aspect: number;
  /** Horizon row, as a fraction of the plate's height. */
  horizon: number;
  /** Waterline: v = c0 + c1 q + c2 q² + c3 q³, q = u − mid, from the stem (u0) to the stern (u1). */
  water: { u0: number; u1: number; mid: number; c: number[] };
  /** Camera height in metres, focal length in plate heights. */
  cam: number[];
  /** Degrees the bow points toward the camera, off the picture plane. */
  heading: number;
  /** Boat box: left, top, right (fractions of the plate). */
  boat: number[];
}
export const GEO = geometry as Record<Plate, Geo>;

/** The moment the stills were baked at, in seconds: the live sea starts from the same instant, so the still simply begins to move. */
export const T0 = 20;
/** Speed the water passes at, m/s (about 9 knots: reads as underway, stays calm). */
export const FLOW = 4.6;
/** Waterline length, m. */
export const HULL = 17.5;

type RGB = [number, number, number];
export interface Look {
  skyH: RGB; // sky at the horizon, as the water mirrors it
  skyZ: RGB; // sky overhead
  deep: RGB; // the water's own colour
  haze: RGB; // what the far sea fades to
  hazeK: number; // per metre
  sun: [az: number, alt: number]; // degrees; az from straight ahead, clockwise
  sunC: RGB;
  glit: number; // glitter strength
  shin: number; // glitter tightness
  foam: RGB;
  rough: number; // wave steepness, 1 = a light breeze
  refl: number; // how much hull shows in the water
}

const day: Look = {
  skyH: [0.36, 0.52, 0.77], skyZ: [0.15, 0.31, 0.64], deep: [0.02, 0.085, 0.23], haze: [0.2, 0.33, 0.55], hazeK: 0.00005,
  sun: [160, 42], sunC: [1, 0.97, 0.9], glit: 0.5, shin: 260, foam: [0.96, 0.975, 1], rough: 1, refl: 0.75,
};
export const LOOKS: Partial<Record<`${Time}-clear`, Look>> = {
  'day-clear': day,
  'dawn-clear': {
    skyH: [0.98, 0.76, 0.6], skyZ: [0.3, 0.42, 0.62], deep: [0.03, 0.07, 0.13], haze: [0.62, 0.52, 0.5], hazeK: 0.00012,
    sun: [52, 5], sunC: [1, 0.72, 0.42], glit: 0.9, shin: 110, foam: [0.8, 0.76, 0.8], rough: 0.85, refl: 0.5,
  },
  'dusk-clear': {
    skyH: [0.93, 0.66, 0.6], skyZ: [0.3, 0.33, 0.56], deep: [0.035, 0.06, 0.13], haze: [0.6, 0.47, 0.52], hazeK: 0.0001,
    sun: [-150, 5], sunC: [1, 0.66, 0.4], glit: 0.4, shin: 120, foam: [1, 0.86, 0.74], rough: 0.9, refl: 0.55,
  },
  'night-clear': {
    skyH: [0.075, 0.105, 0.17], skyZ: [0.012, 0.022, 0.05], deep: [0.004, 0.01, 0.022], haze: [0.045, 0.065, 0.11], hazeK: 0.00012,
    sun: [-24, 13], sunC: [0.5, 0.6, 0.8], glit: 0.3, shin: 260, foam: [0.2, 0.25, 0.34], rough: 0.85, refl: 0.6,
  },
};

/**
 * The look for a scene. The stills exist per hour, in clear weather only (the masters are one sunny picture), and
 * the hero tells other weather with its flat tint over the whole picture (DESIGN-DECISIONS O30). So the sea keeps
 * the hour's clear look, which is what the still beside it shows, and only its surface answers the weather:
 * no sun glitter under cloud, flatter in fog, steeper in a storm.
 */
const SURFACE: Record<Sky, number> = { clear: 1, overcast: 1, fog: 0.6, storm: 1.45 };
export function lookFor(time: Time, sky: Sky): Look {
  const clear = LOOKS[`${time}-clear`] ?? day;
  return sky === 'clear' ? clear : { ...clear, glit: 0, rough: clear.rough * SURFACE[sky] };
}
