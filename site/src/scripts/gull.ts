// Gull shadows (video-spec §12, DESIGN-DECISIONS `gull` and O10): now and then the shadow of a gull slides
// over the water, across the hull and away. A plain dark shape moved with transform and opacity only: no
// blend mode, no filter. Loaded by hero.ts only while the sea (or a clip) is moving in a sunny daytime scene,
// never with reduced motion, and stopped by the pause button along with it.
import { GEO } from '../data/sea';
import type { Scene } from './scene';

const SHAPE =
  '<svg viewBox="-6 -6 112 52" aria-hidden="true"><path d="M0 14Q22 2 42 12 50 6 58 12 78 2 100 14 76 12 58 20 54 34 50 38 46 34 42 20 24 12 0 14Z" fill="#07111c" fill-opacity=".8" stroke="#07111c" stroke-opacity=".3" stroke-width="7" stroke-linejoin="round"/></svg>';

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Starts the flights; returns the function that stops them. */
export function startGulls(media: HTMLElement, scene: () => Scene, portrait: MediaQueryList): () => void {
  const gull = document.createElement('div');
  gull.className = 'hero__gull';
  gull.innerHTML = SHAPE;
  media.append(gull);
  let timer = 0;
  let flight: Animation | undefined;
  let side = Math.random() < 0.5 ? 1 : -1;

  const fly = () => {
    const { alt, az } = scene();
    // Where the hull sits on screen: the plate is cover-fitted, so map its hull point through object-position.
    const p = portrait.matches;
    const [ox, oy] = getComputedStyle(media).getPropertyValue('--hero-pos').split(' ').map((v) => parseFloat(v) / 100);
    const W = media.clientWidth;
    const H = media.clientHeight;
    const geo = GEO[p ? 'p' : 'l'];
    const ratio = geo.aspect;
    const h = Math.max(H, W / ratio);
    const w = h * ratio;
    const hullX = ((geo.boat[0] + geo.boat[2]) / 2) * w - (w - W) * (ox || 0.5);
    const hullY = (geo.water.c[0] - 0.045) * h - (h - H) * (oy || 0.5); // mid-topsides
    const boat = w * (geo.boat[2] - geo.boat[0]);

    // A gull keeping pace with the boat: a slow pass along its length, slightly diagonal, never the same twice.
    side = Math.random() < 0.7 ? -side : side;
    const tilt = (rand(-12, 12) * Math.PI) / 180;
    const run = boat * rand(0.95, 1.25); // half the path: starts and ends on open water
    const dx = Math.cos(tilt) * run * side;
    const dy = Math.sin(tilt) * run;
    const y = hullY + rand(-0.04, 0.05) * h;
    const span = boat * 0.075 * rand(0.8, 1.3);
    // Sun-matched: low sun stretches and thins the shadow, high sun keeps it short and firm.
    const stretch = Math.min(2.2, Math.max(1, 0.75 / Math.tan((alt * Math.PI) / 180)));
    const firm = Math.min(1, Math.max(0.55, Math.sin((alt * Math.PI) / 180) * 1.3));
    const turn = (az - 35) * 0.2 + (side < 0 ? 180 : 0) + (tilt * 180) / Math.PI;
    const at = (k: number) =>
      `translate(${hullX + dx * k - span / 2}px,${y + dy * k}px) rotate(${turn}deg) skewX(-12deg) scale(${stretch},1)`;
    const water = rand(0.04, 0.08) * firm;
    const hull = rand(0.12, 0.2) * firm;
    // the hull is the middle of the path; the shadow reads clearly on white paint and barely on water
    const edge = 0.5 - boat / (4 * run);

    gull.style.width = span + 'px';
    flight = gull.animate(
      [
        { transform: at(-1), opacity: 0 },
        { opacity: water, offset: 0.1 },
        { opacity: water, offset: edge - 0.03 },
        { opacity: hull, offset: edge + 0.03 },
        { opacity: hull, offset: 0.97 - edge },
        { opacity: water, offset: 1.03 - edge },
        { transform: at(1), opacity: 0 },
      ],
      { duration: rand(2600, 5000) },
    );
    if (Math.random() < 0.5)
      gull.firstElementChild!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.8)' }, { transform: 'scaleX(1)' }], {
        duration: 700,
        delay: rand(400, 1800),
        easing: 'ease-in-out',
      });
    timer = window.setTimeout(fly, rand(45, 120) * 1000);
  };

  timer = window.setTimeout(fly, rand(20, 60) * 1000);
  return () => {
    clearTimeout(timer);
    flight?.cancel();
    gull.remove();
  };
}
