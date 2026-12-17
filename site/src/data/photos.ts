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
//   the boat, her deck, cabins or gear, people, fish, a catch. Those are Jimmy's own pictures only (PICS below, gallery.ts).
//   WAKE: the one moving scenery picture, the wake at first light that closes /trips/ (components/WakeBand.astro).
//   CLOSERS: the still pictures that close the home page and /info/ the same way (components/CloseBand.astro).
//
// PICS (Dec 17): the real pictures from Jimmy's Version 23 handoff: the boat, galley and bunk-room renderings, the
// people, the 1970s family photo. They replaced the stand-in vessel crops (the old SHOTS list and
// public/plates/stand-in/, cut from the AI hero picture, are gone). Rules are with the list below.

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

// ---- real pictures (Jimmy's Version 23 handoff, Dec 17 2026) -------------------------------------------
// The boat, the galley, the bunk room, the people and the 1970s family photo, exactly as Jimmy supplied them
// (originals untouched in ../art/v23/; files public/v23/{name}-{width}.v1.{avif|webp} by scripts/v23/make_v23.py).
// RULES (v23 guide "Image and identity rules"; Casey, Dec 17):
//   - Scaled in proportion only. Never cropped: components/Pic.astro always shows the whole picture at its own
//     shape (faces, both people, the bow, the stern and the rail stay in frame). No grain, no vignette, no AI edits.
//   - `rendering: true` (the boat, the galley, the bunk room): designs of the planned remodel, not photographs.
//     Pic prints the label "Rendering" on them until post-remodel photos replace them; then set it to false.
//   - `family-1970s` is used on /where-it-started/ ONLY (scripts/test-scene.mjs checks no other page loads it).
//   - These replaced the stand-in vessel crops (public/plates/stand-in/, deleted Dec 17): `made` is 'supplied',
//     never 'ai', and nothing here is a stand-in.
export interface Pic {
  name: string;
  w: number;
  h: number;
  widths: number[];
  alt: string;
  made: 'supplied';
  rendering?: boolean;
}
export const PICS = {
  boat: { name: 'boat', w: 1448, h: 1086, widths: [720, 1080, 1448], alt: 'Rendering of the Renegade at the harbor, her name on the bow', made: 'supplied', rendering: true },
  galley: { name: 'galley', w: 1132, h: 1390, widths: [600, 900, 1132], alt: 'Rendering of the planned galley: dark walnut table, booth seating, counter stools and a television', made: 'supplied', rendering: true },
  bunks: { name: 'bunks', w: 1536, h: 1024, widths: [720, 1080, 1536], alt: 'Rendering of the planned bunk room: lit bunks on both sides of a centre aisle', made: 'supplied', rendering: true },
  jimmy: { name: 'jimmy', w: 1206, h: 1509, widths: [480, 800, 1206], alt: 'Jimmy Wilkie with his daughter', made: 'supplied' },
  fred: { name: 'fred', w: 900, h: 1600, widths: [480, 900], alt: 'Fred Redick aboard a sportfishing boat', made: 'supplied' },
  jason: { name: 'jason', w: 1206, h: 1592, widths: [480, 800, 1206], alt: 'Jason holding a dorado on deck', made: 'supplied' },
  family: { name: 'family-1970s', w: 1206, h: 1062, widths: [600, 900, 1206], alt: 'My mother in a yellow jacket and Uncle Burnt in a plaid shirt fishing side by side at the rail', made: 'supplied' },
} satisfies Record<string, Pic>;
export type PicName = keyof typeof PICS;
export const picSet = (p: Pic, format: 'avif' | 'webp') => p.widths.map((w) => `/v23/${p.name}-${w}.${V}.${format} ${w}w`).join(', ');
export const picSrc = (p: Pic) => `/v23/${p.name}-${p.widths[Math.min(1, p.widths.length - 1)]}.${V}.webp`;
