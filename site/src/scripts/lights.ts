// The Renegade's night lights (Dec 18). Jimmy: "for night feature we will have stern underwater color changing
// lights, natural lighting in the galley and red lights in the wheel house." Casey: keep our hero video. So at
// night the light is laid over OUR night picture, in the picture's own layer (under the weather, under the card):
//   the stern    a pool of coloured light in the water under and behind the stern, with two bright sources at
//                the waterline; the colour moves teal, blue, violet, pink, green and round again, six seconds
//                each (the `stern-lights` effect in motion.css; with reduced motion it holds on teal);
//   the galley   warm white in the three lower-cabin windows, and a little of it on the house side;
//   the wheelhouse  red in its three panes, as a boat is lit to keep the crew's night sight.
// Looks: src/styles/lights.css. Loaded by hero.ts only when the night picture is showing.
//
// It stays on the boat: where the panes and the stern are, and how the boat moves through the loop, is DATA,
// measured from the night loop itself (src/data/hero-lights.json, written by scripts/hero/night-lights.py; run it
// again if the night loop is replaced). `fit` lays the plate's own box over the picture (cover fit and
// object-position, as the browser draws it); `follow` gives the lights the loop's own motion: the measured poses
// as keyframes, run on the compositor and held to the video's clock. With no loop (the poster, a refused video)
// they sit where the poster, frame 1, has the boat; a paused loop holds them where it stopped. Nothing here is a control or a word: the layer is hidden from screen readers.
import '../styles/lights.css';
import type { Plate } from '../data/scenes';
import DATA from '../data/hero-lights.json';

type Pt = [number, number];
type Pose = [number, number, number, number, number, number];
interface Measure { frames: number; step: number; wheel: Pt[][]; galley: Pt[][]; stern: Pt; hull: number; keel: Pt; pose: Pose[] }
const M = DATA as unknown as { fps: number } & Record<Plate, Measure>;
const ASPECT: Record<Plate, number> = { p: 9 / 16, l: 16 / 9 };
/** Jimmy's cycle, in order (r g b). */
const HUES = ['0 214 204', '36 116 255', '146 76 255', '255 64 176', '44 232 112'];

export interface Lights {
  /** On for the night picture, off (faded out) for any other. */
  show(on: boolean): void;
  /** The loop now playing over the poster, or none: the lights keep to its frames. */
  follow(video: HTMLVideoElement | undefined): void;
  /** The colour may move (false: the visitor's pause, off screen, a hidden tab). */
  run(on: boolean): void;
  /** The panel, the plate or the picture's placement changed. */
  fit(): void;
}

export function startLights(media: HTMLElement, still: HTMLImageElement, portrait: MediaQueryList): Lights {
  const el = (cls: string, parent: HTMLElement, tag = 'div') => {
    const node = document.createElement(tag);
    node.className = cls;
    parent.append(node);
    return node;
  };
  const root = document.createElement('div');
  root.className = 'nl';
  root.setAttribute('aria-hidden', 'true');
  root.dataset.still = '';
  const plateEl = el('nl__plate', root);
  const sea = el('nl__sea', plateEl);
  const pool = el('nl__pool', sea);
  HUES.forEach((c, i) => el('nl__hue', pool, 'i').setAttribute('style', `--c:${c};--i:${i}`));
  const boat = el('nl__boat', plateEl);
  // under the weather layers (rain and fog veil the lights like the rest of the scene), over the loop
  media.insertBefore(root, media.querySelector('.wx'));

  let plate: Plate = 'p';
  let m = M.p;
  let pw = 0;
  let ph = 0;
  let video: HTMLVideoElement | undefined;

  /** A window pane: a box round its corners, cut to them. */
  const pane = (cls: string, q: Pt[]) => {
    const xs = q.map((p) => p[0]);
    const ys = q.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const node = el(cls, boat, 'i');
    const pct = (v: number) => (v * 100).toFixed(2) + '%';
    node.setAttribute(
      'style',
      `left:${pct(x0)};top:${pct(y0)};width:${pct(x1 - x0)};height:${pct(y1 - y0)};clip-path:polygon(${q.map(([x, y]) => `${pct((x - x0) / (x1 - x0))} ${pct((y - y0) / (y1 - y0))}`).join(',')})`,
    );
  };
  /** The light a row of panes throws on the white house round them: a soft patch over the row. */
  const spill = (cls: string, rows: Pt[][], grow: number) => {
    const all = rows.flat();
    const xs = all.map((p) => p[0]);
    const ys = all.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const gx = (x1 - x0) * grow * 0.45;
    const gy = (y1 - y0) * grow;
    el(cls, boat, 'i').setAttribute('style', `left:${((x0 - gx) * 100).toFixed(2)}%;top:${((y0 - gy) * 100).toFixed(2)}%;width:${((x1 - x0 + 2 * gx) * 100).toFixed(2)}%;height:${((y1 - y0 + 2 * gy) * 100).toFixed(2)}%`);
  };

  /** The boat's lights and the stern's point at one measured pose, as the two transforms that put them there. */
  const at = ([a, b, c, d, e, f]: Pose): [boat: string, sea: string] => {
    const [sx, sy] = m.stern;
    return [
      // fractions of the plate to its pixels on screen
      `matrix(${a},${(b * ph) / pw},${(c * pw) / ph},${d},${e * pw},${f * ph})`,
      `translate(${((a - 1) * sx + c * sy + e) * pw}px,${(b * sx + (d - 1) * sy + f) * ph}px)`,
    ];
  };
  /** Where the poster, frame 1, has the boat: the lights' place whenever no loop is running them. */
  const rest = () => {
    if (!pw) return;
    [boat.style.transform, sea.style.transform] = at(m.pose[0]);
  };

  // With the loop: the measured poses are the keyframes of two transform animations as long as the loop, run by
  // the browser's compositor like any other effect (nothing is written per frame from here), and held to the
  // loop's own clock: started from its time, stopped when it stops, and set right if the two drift apart.
  let run: Animation[] = [];
  let unhook = () => {};
  const stop = () => {
    unhook();
    unhook = () => {};
    for (const a of run) a.cancel();
    run = [];
  };
  const ride = (v: HTMLVideoElement) => {
    stop();
    if (!pw || !boat.animate) return rest();
    const frames = [...m.pose, m.pose[0]].map(at); // the loop closes: the last keyframe is the first again
    const duration = (m.frames / M.fps) * 1000;
    const opts = { duration, iterations: Infinity } as const;
    run = [boat.animate(frames.map(([t]) => ({ transform: t })), opts), sea.animate(frames.map(([, t]) => ({ transform: t })), opts)];
    const set = () => {
      const want = (v.currentTime * 1000) % duration;
      for (const a of run) {
        const off = (((Number(a.currentTime) - want) % duration) + duration * 1.5) % duration - duration / 2;
        const held = v.paused || v.seeking || v.readyState < 3;
        if (held || Math.abs(off) > 45) a.currentTime = want; // a held loop: exactly its frame; a running one: when more than a frame out
        held ? a.pause() : a.play();
      }
    };
    const names = ['playing', 'pause', 'waiting', 'seeked', 'timeupdate', 'ratechange'] as const;
    for (const n of names) v.addEventListener(n, set);
    unhook = () => names.forEach((n) => v.removeEventListener(n, set));
    set();
  };

  const fit = () => {
    const W = media.clientWidth;
    const H = media.clientHeight;
    if (!W || !H) return;
    const next: Plate = portrait.matches ? 'p' : 'l';
    if (next !== plate || !boat.childElementCount) {
      plate = next;
      m = M[plate];
      boat.replaceChildren();
      spill('nl__spill nl__spill--galley', m.galley, 0.9);
      spill('nl__spill nl__spill--wheel', m.wheel, 0.8);
      for (const q of m.galley) pane('nl__pane nl__pane--galley', q);
      for (const q of m.wheel) pane('nl__pane nl__pane--wheel', q);
      sea.style.left = (m.stern[0] * 100).toFixed(2) + '%';
      sea.style.top = (m.stern[1] * 100).toFixed(2) + '%';
    }
    const ar = ASPECT[plate];
    ph = Math.max(W / ar, H); // cover
    pw = ph * ar;
    const [px, py] = getComputedStyle(still).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    plateEl.style.cssText = `left:${((W - pw) * (Number.isFinite(px) ? px : 0.5)).toFixed(2)}px;top:${((H - ph) * (Number.isFinite(py) ? py : 0.5)).toFixed(2)}px;width:${pw.toFixed(2)}px;height:${ph.toFixed(2)}px;--L:${(m.hull * pw).toFixed(2)}px`;
    // the waterline's own slope at the stern (the boat is seen a little from ahead)
    const slope = Math.atan2((m.stern[1] - m.keel[1]) * ph, (m.stern[0] - m.keel[0]) * pw);
    pool.style.transform = `rotate(${slope.toFixed(4)}rad)`;
    video?.isConnected ? ride(video) : (stop(), rest());
  };

  const follow: Lights['follow'] = (v) => {
    video = v;
    v ? ride(v) : (stop(), rest());
  };

  fit();
  return {
    show(on) {
      if (on) fit();
      root.classList.toggle('is-on', on);
    },
    follow,
    run(on) {
      on ? root.removeAttribute('data-still') : (root.dataset.still = '');
    },
    fit,
  };
}
