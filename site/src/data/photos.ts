// Pictures the pages are composed with (05 task 9), apart from the hero (scenes.ts) and the gallery (gallery.ts).
//
// SCENERY (Dec 15): sea, sky and light with no boat, for every inner page's scenic band and the 404
// (DESIGN-DECISIONS §2.2, §2.8). Three views (`VIEWS`), each at the four times of day, so a page keeps its own
// place on the water and still follows the clock like the hero. Files are
// public/plates/{view}-{time}-{plate}-{width}.v1.{avif|webp}, made by scripts/scenery/make_scenery.py from the
// masters in ../art/scenery/.
//   THEY ARE AI-MADE SCENERY, NOT PHOTOGRAPHS and not stand-ins for anything real: `made: 'ai'` below, the IPTC
//   "generated" label inside every file, and empty alt text (they are decoration). Never call them photos, never
//   caption them with a place name, and never use a generated picture for what a visitor would take as fact:
//   the boat, her deck, cabins or gear, people, fish, a catch. Those wait for Jimmy's photos (SHOTS, gallery.ts).
//   WAKE: the one moving scenery picture, the wake at first light that closes /trips/ (components/WakeBand.astro).
//   CLOSERS: the still pictures that close the home page and /info/ the same way (components/CloseBand.astro).
//
// SHOTS: photos of the vessel on home 02 and /renegade/. Every one is a STAND-IN today: a close crop of the
// lettered master picture (public/plates/stand-in/, scripts/stand-in/make_plates.py), never the hero's full view
// (O14). While `standIn` is true the page shows a small "Stand-in" tag on the picture. When Jimmy's originals
// arrive (packet/06, 07 Q20): encode them to the crops in DESIGN-DECISIONS §2.9, point `dir`/`name` at the new
// files, write the alt text and set `standIn: false`. Nothing else changes.

const V = 'v1';

// ---- scenery plates -------------------------------------------------------------------------------------
/** Under 768 px the band is nearly square and takes the 4:5 plate; from there up the 21:9 one. Mirrored in page.css. */
export const BAND_PORTRAIT = '(max-width: 47.99em)';

/** The views there are, and what each shows. All `made: 'ai'`: generated scenery (see the note at the top). */
export const VIEWS = {
  /** The way out: open sea toward the light. Sun over the far coast at dawn, over open ocean at dusk, a moon path at night. */
  out: { made: 'ai' },
  /** Open blue water: a long swell and a marine layer bank on the horizon. */
  blue: { made: 'ai' },
  /** A kelp line on calm water, a low headland far off. */
  kelp: { made: 'ai' },
} as const;
export type View = keyof typeof VIEWS;

export const SEA = {
  // `sizes`: the plate is drawn wider than the band (page.css `.band__fill`) so the picture can be placed sideways (`x`)
  p: { w: 1080, h: 1350, avif: [720, 1080], webp: [1080], sizes: '130vw' },
  l: { w: 1920, h: 823, avif: [1280, 1920], webp: [1920], sizes: 'max(125vw, 135vh)' },
} as const;

/** srcset with `{t}` where the time of day goes (filled before paint by the inline scripts), or a fixed time. */
export const seaSet = (view: View, plate: 'p' | 'l', format: 'avif' | 'webp', time = '{t}') =>
  SEA[plate][format].map((w) => `/plates/${view}-${time}-${plate}-${w}.${V}.${format} ${w}w`).join(', ');

// ---- the wake (/trips/) ---------------------------------------------------------------------------------
// One loop, one light (first light), like a photograph on the page: it does not follow the clock. The poster is
// frame 1 of the loop, in public/plates/; the loop itself is never in the repo (R2, like the hero loops:
// scenes.ts MEDIA_BASE, CLAUDE.md "Scenery"). `l` is 21:9 (from 768 px), `p` 4:5 (phones).
export const WAKE = {
  made: 'ai',
  name: 'wake-dawn',
  version: 'v1',
  /** Folder under MEDIA_BASE (R2: hero/renegade-hero-videos/renegade-scenery-clips/). */
  dir: 'renegade-scenery-clips/',
  p: { w: 1080, h: 1350, avif: [720, 1080], webp: [1080], sizes: '100vw' },
  l: { w: 1920, h: 823, avif: [1280, 1920], webp: [1920], sizes: '100vw' },
  /** `codecs` strings read from the files' own av1C / hvcC / avcC boxes (scripts/test-scene.mjs checks them). */
  codecs: {
    l: [['av1', 'av01.0.08M.10'], ['hevc', 'hvc1.1.6.L120.90'], ['h264', 'avc1.640028']],
    p: [['av1', 'av01.0.08M.10'], ['hevc', 'hvc1.1.6.L120.90'], ['h264', 'avc1.640028']],
  },
} as const;
export const wakeSet = (plate: 'p' | 'l', format: 'avif' | 'webp') =>
  WAKE[plate][format].map((w) => `/plates/${WAKE.name}-${plate}-${w}.${V}.${format} ${w}w`).join(', ');
/** The loop's encodes for a plate, best first; empty when the build has no clips (CI, Lighthouse). */
export const wakeFiles = (plate: 'p' | 'l', base: string) =>
  base ? WAKE.codecs[plate].map(([codec, codecs]) => ({ src: `${base}${WAKE.dir}${WAKE.name}.${plate}.${WAKE.version}.${codec}.mp4`, type: `video/mp4; codecs="${codecs}"` })) : [];

// ---- the closing pictures (home, /info/) ----------------------------------------------------------------
// Stills that close a page the way the wake closes /trips/: full-bleed, one light each, sinking into the footer.
// With the wake they run through one day on the water: first light astern (/trips/), a gull over the swell in
// the afternoon (home, above the footer's own gull), the far coast at dusk on the way in (/info/, after "After
// the trip"). AI-made scenery under the same rules as the plates above; the gull is the one living thing in any
// of them, and it is scenery, not a promise. Masters ../art/scenery/close-{name}.webp; files
// public/plates/close-{name}-{l|p}-{width}.v1.{avif|webp} by scripts/scenery/make_scenery.py.
export const CLOSERS = {
  /** Home: a gull low over a long swell, late afternoon. */
  gull: { made: 'ai' },
  /** /info/: looking toward a far, low coast just after sunset, the pink band over the earth's shadow. */
  dusk: { made: 'ai' },
} as const;
export type Closer = keyof typeof CLOSERS;
export const CLOSE = {
  p: { w: 1080, h: 1350, avif: [720, 1080], webp: [1080], sizes: '100vw' },
  l: { w: 1920, h: 823, avif: [1280, 1920], webp: [1920], sizes: '100vw' },
} as const;
export const closeSet = (name: Closer, plate: 'p' | 'l', format: 'avif' | 'webp') =>
  CLOSE[plate][format].map((w) => `/plates/close-${name}-${plate}-${w}.${V}.${format} ${w}w`).join(', ');

// ---- vessel photos --------------------------------------------------------------------------------------
export interface Variant {
  /** Media query for this crop; the last variant has none and is the <img> itself. */
  media?: string;
  name: string;
  widths: number[];
  w: number;
  h: number;
  sizes: string;
}
export interface Shot {
  alt: string;
  standIn: boolean;
  dir: string;
  variants: Variant[];
}

const DIR = '/plates/stand-in/';

export const SHOTS = {
  /** Home 02: the bow quarter, the name large. Phone and tablet 3:4 (held full-screen), desktop 21:9. */
  bow: {
    alt: 'The bow of the Renegade, her name on the hull',
    standIn: true,
    dir: DIR,
    variants: [
      { media: '(min-width: 64em)', name: 'bow-l', widths: [1280, 1920], w: 1920, h: 823, sizes: 'max(100vw, 206vh)' },
      { name: 'bow-p', widths: [810], w: 810, h: 1080, sizes: 'max(100vw, 75vh)' },
    ],
  },
  /** /renegade/ full-bleed: 4:5 on phones, 21:9 from tablet up. Real photo: at the dock or underway from astern. */
  rig: {
    alt: 'Wheelhouse, radar and outriggers of the Renegade',
    standIn: true,
    dir: DIR,
    variants: [
      { media: '(min-width: 48em)', name: 'rig-l', widths: [1280, 1920], w: 1920, h: 823, sizes: '100vw' },
      { name: 'rig-p', widths: [800], w: 800, h: 1000, sizes: '100vw' },
    ],
  },
  /** /renegade/ specs: 16:10 strip on phones, 4:5 beside the list from tablet up. Real photo: side-on, whole vessel. */
  quarter: {
    alt: 'The after deck and wake of the Renegade',
    standIn: true,
    dir: DIR,
    variants: [
      { media: '(min-width: 48em)', name: 'quarter-p', widths: [800], w: 800, h: 1000, sizes: '(min-width: 64em) 38vw, 46vw' },
      { name: 'quarter-w', widths: [800], w: 800, h: 500, sizes: '100vw' },
    ],
  },
} satisfies Record<string, Shot>;

export const shotSet = (s: Shot, v: Variant, format: 'avif' | 'webp') =>
  (format === 'avif' ? v.widths : v.widths.slice(-1)).map((w) => `${s.dir}${v.name}${w}.${V}.${format} ${w}w`).join(', ');
export const shotSrc = (s: Shot, v: Variant) => `${s.dir}${v.name}${v.widths.at(-1)}.${V}.webp`;
