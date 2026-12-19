// Layout facts shared by markup and the preload in <head> (Dec 17 evening). Not copy, not pictures.

/**
 * How wide the hero's picture is DRAWN, for `sizes` (Hero.astro, and boot.js's preload through Base.astro).
 * Version 52 (Dec 18): one 16:9 plate at every size (scenes.ts PORTRAIT), cover-fitted in the picture panel
 * (hero.css), which is always narrower than 16:9, so the plate is as wide as 16:9 of the panel's height:
 *   the split (from 992 px): the panel is at most 41vw tall: 73vw;
 *   upright under it: the panel is 70vw to 74vw tall, so the plate is drawn 124vw to 132vw wide. Declared at
 *     112vw: a 412 px phone at 1.75× then takes the 960 px file and not the 1280 px one for a few pixels; a 3×
 *     phone takes the 1280 or the 1920. The picture is the largest paint on a phone, so its weight is the LCP (04 §2);
 *   on its side under the split: as wide as the screen.
 * `p` is kept for boot.js's preload list; the 9:16 plate is not in use (it never matches).
 */
const HERO_L = '(min-width: 62em) 73vw, (orientation: portrait) 112vw, 100vw';
export const HERO_SIZES = { p: HERO_L, l: HERO_L } as const;

/**
 * The same for the page head's sea plate (ScenicBand.astro, Base.astro's preload). The 4:5 plate of a phone is
 * drawn 130% of the screen wide, under a deep shade and behind the title: it is declared at 96vw, so a 1.75× phone
 * takes the 720 px file (37 KB) and not the 1080 px one (60 KB); 3× phones take the 1080 either way. The plate is
 * the largest paint of every inner page, so this is their LCP. The 21:9 plate keeps photos.ts SEA.l.sizes.
 */
export const BAND_P_SIZES = '96vw';
