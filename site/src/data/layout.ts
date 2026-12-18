// Layout facts shared by markup and the preload in <head> (Dec 17 evening). Not copy, not pictures.

/**
 * How wide the hero's poster is DRAWN, for `sizes` (Hero.astro, and boot.js's preload through Base.astro).
 * Since the hero took Version 23's layout the picture sits in its own panel: full width and a share of the
 * height under 992 px, the right 57% from there up (hero.css). The plate is cover-fitted in that panel:
 *   p (9:16, a device held upright): as wide as the panel;
 *   l (16:9): as wide as the panel, or 16:9 of its height where that is more (the split, about 46vw tall).
 */
export const HERO_SIZES = { p: '(min-width: 62em) 57vw, 100vw', l: '(min-width: 62em) 84vw, 100vw' } as const;
