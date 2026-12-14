// STAND-IN gallery for the lab route only (/lab/gallery/renegade/, `npm run build:lab`). Never imported by a real page.
// Crops of the approved renderings, stamped STAND-IN, made by scripts/stand-in/make_gallery.py. A normal build
// deletes dist/gallery/stand-in/ (astro.config.mjs). Replace with real entries in gallery.ts.
import type { Photo } from './gallery';

export const STAND_IN: Photo[] = [
  { src: '/gallery/stand-in/underway', alt: 'Stand-in: the Renegade underway, bow quarter', width: 1792, height: 1280, crop: [62, 50] },
  { src: '/gallery/stand-in/wheelhouse', alt: 'Stand-in: the wheelhouse and upper deck', width: 860, height: 700, crop: [45, 45] },
  { src: '/gallery/stand-in/mast', alt: 'Stand-in: outriggers and radar mast', width: 768, height: 960, crop: [50, 50] },
  { src: '/gallery/stand-in/lettering', alt: 'Stand-in: the name on the bow', width: 800, height: 512, crop: [55, 50] },
  { src: '/gallery/stand-in/wake', alt: 'Stand-in: the wake off the stern', width: 640, height: 800, crop: [50, 55] },
  { src: '/gallery/stand-in/coast', alt: 'Stand-in: the coast at first light', width: 1060, height: 480, crop: [70, 45] },
  { src: '/gallery/stand-in/section', alt: 'Stand-in: the Renegade at dusk', width: 1320, height: 880, crop: [66, 55] },
  { src: '/gallery/stand-in/water', alt: 'Stand-in: open water off Point Loma', width: 1200, height: 420, crop: [50, 50] },
];
