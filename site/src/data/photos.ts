// Pictures the pages are composed with (05 task 9), apart from the hero (scenes.ts) and the gallery (gallery.ts).
//
// SEA: open water and sky, no boat, one plate per time of day: every inner page's scenic band and the 404
// (DESIGN-DECISIONS §2.2, §2.8). Files are public/plates/sea-{time}-{plate}{width}.v1.{avif|webp}, made by
// scripts/stand-in/make_plates.py: the stretch of the hero's landscape plate ahead of the bow, relit like the
// hero (O85). Replace them with plates cut from the real footage (phase 8): same names, or bump the version.
//
// SHOTS: photos of the vessel on home 02 and /renegade/. Every one is a STAND-IN today: a close crop of the
// lettered master picture (public/plates/stand-in/, same script), never the hero's full view (O14). While `standIn`
// is true the page shows a small "Stand-in" tag on the picture. When Jimmy's originals arrive (packet/06, 07 Q20):
// encode them to the crops in DESIGN-DECISIONS §2.9, point `dir`/`name` at the new files, write the alt text and
// set `standIn: false`. Nothing else changes.

const V = 'v1';

// ---- sea plates -----------------------------------------------------------------------------------------
/** Under 768 px the band is nearly square and takes the 4:5 plate; from there up the 21:9 one. Mirrored in page.css. */
export const BAND_PORTRAIT = '(max-width: 47.99em)';

export const SEA = {
  // `sizes`: the plate is drawn wider than the band (page.css `.band__fill`) so each page can sit on its own stretch of coast
  p: { w: 1080, h: 1350, avif: [720, 1080], webp: [1080], sizes: '130vw' },
  l: { w: 1920, h: 823, avif: [1280, 1920], webp: [1920], sizes: 'max(125vw, 135vh)' },
} as const;

/** srcset with `{t}` where the time of day goes (filled before paint by the inline scripts), or a fixed time. */
export const seaSet = (plate: 'p' | 'l', format: 'avif' | 'webp', time = '{t}') =>
  SEA[plate][format].map((w) => `/plates/sea-${time}-${plate}${w}.${V}.${format} ${w}w`).join(', ');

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
