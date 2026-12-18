// Layout facts shared by markup and the preload in <head> (Dec 17 evening). Not copy, not pictures.

/**
 * How wide the hero's poster is DRAWN, for `sizes` (Hero.astro, and boot.js's preload through Base.astro).
 * Since the hero took Version 23's layout the picture sits in its own panel: full width and a share of the
 * height under 992 px, the right 57% from there up (hero.css). The plate is cover-fitted in that panel:
 *   p (9:16, a device held upright): as wide as the panel;
 *   l (16:9): as wide as the panel, or 16:9 of its height where that is more (the split, about 46vw tall).
 * The upright plate is declared a little under the panel's width (92vw): a 412 px phone at 1.75× then takes the
 * 720 px file (63 KB) and not the 1080 px one (115 KB) for 1 px; a 3× phone still takes the 1080. The poster is the
 * largest paint on a phone now that it no longer fills the whole screen, so its weight is the LCP (04 §2).
 */
export const HERO_SIZES = { p: '(min-width: 62em) 57vw, 92vw', l: '(min-width: 62em) 84vw, 100vw' } as const;

/**
 * The same for the page head's sea plate (ScenicBand.astro, Base.astro's preload). The 4:5 plate of a phone is
 * drawn 130% of the screen wide, under a deep shade and behind the title: it is declared at 96vw, so a 1.75× phone
 * takes the 720 px file (37 KB) and not the 1080 px one (60 KB); 3× phones take the 1080 either way. The plate is
 * the largest paint of every inner page, so this is their LCP. The 21:9 plate keeps photos.ts SEA.l.sizes.
 */
export const BAND_P_SIZES = '96vw';
