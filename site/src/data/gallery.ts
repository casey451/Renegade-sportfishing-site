// /renegade/ gallery (05 task 8; DESIGN-DECISIONS §2.5). The list below is the whole gallery: add a photo here
// and it appears, in this order. With fewer than MIN photos the Gallery component renders nothing at all.
//
// Files: run `python3 scripts/encode_gallery.py PHOTO public/gallery --focal X Y` (from site/) for each original.
// It writes, under `src`:
//   `${src}-${w}.v1.avif|webp`   the whole photo, long edge ≤ 2000 px (lightbox; desktop grid cells)
//   `${src}-t${w}.v1.avif|webp`  a 4:5 crop around `crop` (phone and tablet strip)
// and prints the entry. The widths come from the photo's size by the rule in fullWidths()/thumbWidths(), which
// the encoder repeats: change both or neither.
//
// The alt text is also the lightbox caption, so write it as a short caption a person would want to read
// ("The galley", "Bait tank, loaded") and keep it to the approved terms (packet/02 §9).

export interface Photo {
  /** Path without size or extension, e.g. '/gallery/galley'. */
  src: string;
  /** Text alternative AND the lightbox caption. */
  alt: string;
  /** Size of the original as encoded (before the 2000 px cap). */
  width: number;
  height: number;
  /** Focal point in percent [x, y]: centre of the 4:5 thumb crop and of desktop grid cells. Default [50, 50]. */
  crop?: [number, number];
}

/** Gallery is left out below this many photos (DESIGN-DECISIONS §2.5). */
export const MIN = 6;

/** Real photos. Empty until Jimmy's originals arrive (packet/06, 07 Q20). Stand-ins live in gallery.stand-in.ts (lab only). */
export const GALLERY: Photo[] = [];

const V = 'v1';
const LONG_EDGE = 2000;
const THUMB_MAX = 1080;
const AR = 4 / 5;

export function fullWidths({ width: w, height: h }: Photo): number[] {
  const top = Math.round((w * Math.min(LONG_EDGE, Math.max(w, h))) / Math.max(w, h));
  return [...[640, 1280].filter((x) => x < top), top];
}

export function thumbWidths({ width: w, height: h }: Photo): number[] {
  const cw = w / h > AR ? Math.round(h * AR) : w;
  const top = Math.min(THUMB_MAX, cw);
  return [...[480, 720].filter((x) => x < top), top];
}

export const fullSet = (p: Photo, ext: 'avif' | 'webp') => fullWidths(p).map((w) => `${p.src}-${w}.${V}.${ext} ${w}w`).join(', ');
export const thumbSet = (p: Photo, ext: 'avif' | 'webp') => thumbWidths(p).map((w) => `${p.src}-t${w}.${V}.${ext} ${w}w`).join(', ');
export const largest = (p: Photo, ext: 'avif' | 'webp' = 'avif') => `${p.src}-${fullWidths(p).at(-1)}.${V}.${ext}`;
export const thumbSrc = (p: Photo) => {
  const ws = thumbWidths(p);
  return `${p.src}-t${ws[Math.min(1, ws.length - 1)]}.${V}.webp`;
};
export const fullSrc = (p: Photo) => {
  const ws = fullWidths(p);
  return `${p.src}-${ws[Math.min(1, ws.length - 1)]}.${V}.webp`;
};

/**
 * Desktop grid (≥ 64em): 12 columns in a repeating pattern of rows 7 + 5, 5 + 7, 4 + 4 + 4 (DESIGN-DECISIONS §2.5).
 * No photo is ever left alone on a row (task 9): a 12-column cell 30rem tall is a 2.7:1 letterbox that crops any
 * photo badly. The end of the list is re-split instead: three left before a pair row become 4 + 4 + 4, four left
 * before a triple row become two pair rows, two left become a pair. So 8 photos are four rows of two
 * (7 + 5, 5 + 7, 7 + 5, 5 + 7) and 10 are 7 + 5, 5 + 7, 4 + 4 + 4, 4 + 4 + 4.
 */
export function spans(n: number): number[] {
  const out: number[] = [];
  let flip = false; // the next pair row is 5 + 7
  const pair = () => {
    out.push(...(flip ? [5, 7] : [7, 5]));
    flip = !flip;
  };
  for (let r = 0; out.length < n; r++) {
    const left = n - out.length;
    if (left === 1) out.push(12); // only a gallery of one photo, which is never rendered (MIN)
    else if (r % 3 === 2 ? left === 3 || left > 4 : left === 3) out.push(4, 4, 4);
    else if (r % 3 === 2 && left === 4) (pair(), pair());
    else pair();
  }
  return out;
}

/**
 * `sizes` for the whole-photo set in a desktop grid cell. The cell is `span`/12 of the content width and 30rem
 * tall (30rem = 480 px up to 1440 px wide, then it grows with the root size, i.e. 33.3vw). A photo wider than the
 * cell's shape is cropped at the sides, so it must be fetched wider than the cell: take the larger of the two,
 * measured at 1024 px (the narrowest desktop, where 30rem is widest in vw).
 */
export function cellSizes(p: Photo, span: number): string {
  const byWidth = (span / 12) * 88; // content width ≈ 100vw − 2 gutters (≈ 6vw each at 1024)
  const byHeight = (480 / 1024) * 100 * (p.width / p.height);
  return `${Math.ceil(Math.max(byWidth, byHeight))}vw`;
}

/** `sizes` for the lightbox: the photo fits inside the screen (contain), so a tall photo on a wide screen is height-bound. */
export function boxSizes(p: Photo): string {
  return `(min-aspect-ratio: ${p.width}/${p.height}) ${Math.ceil(100 * (p.width / p.height))}vh, 100vw`;
}
