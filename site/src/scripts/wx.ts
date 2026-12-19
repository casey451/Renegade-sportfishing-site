// Live weather over the hero (Dec 15): what the picture itself does not show. Loaded by hero.ts only when the
// reading calls for it (a plain clear or overcast day never downloads this file).
//
// The rule (packet/hero-cinematic-plan.md §3.5): code may add what sits BETWEEN the camera and the scene:
// falling rain, fog, haze, smoke, the shadow of a cloud or a gust on the water, a far flash of lightning. Code
// never repaints the scene: no drawn clouds, no drawn waves. A rougher sea or a storm sky is a clip (scenes.ts).
//
// Layers, back to front, all inside the hero's media wrapper so they pull back with the picture on scroll:
//   grade   a flat colour, by opacity: dims the picture under rain, smoke or a grey night
//   shade   cloud shadows (partly cloudy) or gust patches (wind): flat dark colour seen through a drifting
//           noise mask, on the water only (the vessel cut out), in two bands so the far one is flatter and slower
//   veil    fog / haze / rain curtain: one gradient, densest at the horizon, masked with the boat's outline so
//           the coast and the far sea go first and the vessel last (depth, not a wash). `near` is the same
//           gradient unmasked and thinner: the air between the camera and the boat.
//   bank    drifting fog banks at the horizon (noise mask again)
//   flash   sheet lightning far off: a soft glow in the cloud, one or two pulses, never more than 2 a second
//   rain    a 2D canvas: three depths of streaks (length = speed × shutter, as a camera records them) and
//           the pocks they make on the water. The only layer that runs script per frame.
// Not here, on purpose: drops on the "lens". Tried (blurred patches that come and go) and cut: in a still they
// pass, in motion a patch that appears from nothing reads as a glitch, and it costs a blur over video on phones.
// Everything but the canvas is one static layer moved or faded by transform and opacity (08 §6 rule 1).
// Stopped whenever the hero is off screen, the tab is hidden or the visitor pressed pause (hero.ts `sync`).
// Reduced motion, Save-Data, a slow link or a refused autoplay: the still layers only (grade, veil, a fog bank
// that does not move): no falling rain, no flash, no drift.
import '../styles/wx.css';
import type { Plate, Time } from '../data/scenes';
import type { Precip, Weather, Wx } from '../data/weather';

/** Where things are in Jimmy's starboard renderings (Version 52; scripts/v52/make_v52.py prints them), as fractions
 *  of the plate: horizon, the hull's foot, stern and bow. One 16:9 plate; `p` is not in use (scenes.ts PORTRAIT). */
const L = { aspect: 16 / 9, hz: 0.655, foot: 0.8, x0: 0.312, x1: 0.966 };
const GEO: Record<Plate, { aspect: number; hz: number; foot: number; x0: number; x1: number }> = { l: L, p: L };

type RGB = string; // "r g b"
type ByTime = Record<Time, RGB>;
/** Colours of the air, by hour: fog and rain take the light of the sky they hang in. */
const AIR: Record<'fog' | 'rain' | 'haze' | 'smoke' | 'dust' | 'dark', ByTime> = {
  fog: { day: '206 212 216', dawn: '168 164 174', dusk: '150 142 150', night: '22 29 40' },
  rain: { day: '146 157 166', dawn: '96 100 114', dusk: '84 86 100', night: '12 17 26' },
  haze: { day: '208 204 194', dawn: '214 184 168', dusk: '216 170 126', night: '30 34 44' },
  smoke: { day: '170 146 118', dawn: '168 136 112', dusk: '166 124 92', night: '34 30 28' },
  dust: { day: '224 204 170', dawn: '226 188 158', dusk: '230 170 116', night: '34 34 40' },
  dark: { day: '16 22 30', dawn: '14 17 28', dusk: '14 16 26', night: '4 7 12' },
};
/** Streak colour and strength by hour: rain is seen by the light behind it, so it nearly vanishes at night. */
const STREAK: Record<Time, [RGB, number]> = {
  day: ['232 238 242', 1],
  dawn: ['214 214 226', 0.8],
  dusk: ['220 210 208', 0.8],
  night: ['170 190 214', 0.5],
};

interface Rain {
  /** Streaks per 100,000 CSS px² at three depths: far (fine), middle, near (soft and long). */
  n: [number, number, number];
  /** Fall speed, hero heights per second, of the far layer (the others are faster). */
  v: number;
  /** Pocks on the water per second per 100,000 px² of water. */
  pocks: number;
  alpha: number;
}
const RAIN: Record<Precip, Rain> = {
  drizzle: { n: [26, 0, 0], v: 0.55, pocks: 10, alpha: 0.5 },
  light: { n: [34, 5, 0], v: 1.0, pocks: 22, alpha: 0.62 },
  moderate: { n: [100, 16, 0.5], v: 1.15, pocks: 70, alpha: 0.7 },
  heavy: { n: [210, 36, 1.4], v: 1.3, pocks: 160, alpha: 0.8 },
};

interface Look {
  grade?: [RGB, number];
  /** [colour, strength 0–1, opacity at the top of the sky, opacity at the bottom edge] */
  veil?: [RGB, number, number, number];
  bank?: number;
  /** [opacity, seconds for the near band to cross] */
  shade?: [number, number];
  rain?: Precip;
  flash?: boolean;
}

/** The whole map: condition, hour, wind → layers. notes.md ("Dec 15, live weather") is this table in words. */
function lookFor(w: Weather, time: Time): Look {
  const t = w.thick;
  const night = time === 'night';
  // how much darker the storm makes it: all of it by day; at dawn and dusk the grey picture is already dimmed
  // for the hour (hero.css, .hero__dim); the night loop is dark as it is
  const dark = time === 'day' ? 1 : night ? 0.7 : 0.35;
  const look: Look = {};
  const by: Partial<Record<Wx, () => void>> = {
    partly: () => !night && (look.shade = [time === 'day' ? 0.5 : 0.36, 150]),
    overcast: () => night && (look.grade = [AIR.dark.night, 0.34]), // the grey night borrows the moonlit loop: take the sparkle down
    mist: () => {
      look.veil = [AIR.fog[time], 0.5 * t, 0.35, 0.1];
      look.bank = 0.22;
    },
    fog: () => {
      look.veil = [AIR.fog[time], 0.62 + 0.36 * t, 0.9, 0.3 + 0.25 * t];
      look.bank = 0.5;
    },
    haze: () => (look.veil = [AIR.haze[time], 0.55 * t, 0.2, 0.04]),
    smoke: () => {
      look.veil = [AIR.smoke[time], 0.5 + 0.4 * t, 0.7, 0.16];
      look.grade = [AIR.smoke[time], night ? 0.1 : 0.2]; // the sun itself is dimmed: the whole picture goes flat and warm
    },
    drizzle: () => {
      look.veil = [AIR.fog[time], 0.5, 0.4, 0.12];
      look.bank = 0.2;
      look.rain = 'drizzle';
    },
    'rain-light': () => {
      look.veil = [AIR.rain[time], 0.42, 0.3, 0.08];
      look.grade = [AIR.dark[time], 0.1 * dark];
      look.rain = 'light';
    },
    rain: () => {
      look.veil = [AIR.rain[time], 0.68, 0.45, 0.16];
      look.grade = [AIR.dark[time], 0.3 * dark];
      look.rain = 'moderate';
    },
    'rain-heavy': () => {
      look.veil = [AIR.rain[time], 0.92, 0.6, 0.3];
      look.grade = [AIR.dark[time], 0.4 * dark];
      look.rain = 'heavy';
    },
    thunder: () => {
      look.veil = [AIR.rain[time], 0.6, 0.5, 0.14];
      look.grade = [AIR.dark[time], 0.46 * dark];
      look.flash = true;
    },
  };
  by[w.wx]?.();
  if (w.wx === 'thunder' && w.rain) look.rain = w.rain;
  // Santa Ana: the picture stays clear; dust from the land sits low on the horizon
  if (w.santaAna && !look.veil) look.veil = [AIR.dust[time], night ? 0.14 : 0.3, 0.08, 0];
  // Wind on open water shows as dark ruffled patches running across it (the whitecaps themselves need a clip)
  if (w.wind !== 'light' && !night && !look.rain && w.wx !== 'fog')
    look.shade = [Math.max(look.shade?.[0] ?? 0, w.wind === 'windy' ? 0.42 : 0.3), w.wind === 'windy' ? 26 : 44];
  return look;
}

export interface WxFx {
  set(weather: Weather, time: Time): void;
  /** Start or stop everything that moves. */
  run(on: boolean): void;
  /** `false`: the still layers only (reduced motion, Save-Data, paused by the visitor). */
  motion(on: boolean): void;
  /** Something here moves when allowed to (so the hero shows its pause button). */
  readonly moving: boolean;
  fit(): void;
  /** Lab only: fire one lightning flash now. */
  flash(): void;
}

const el = (cls: string, parent: HTMLElement, tag = 'div') => {
  const e = document.createElement(tag);
  e.className = cls;
  parent.append(e);
  return e;
};

export function startWx(media: HTMLElement, portrait: MediaQueryList, lean: boolean): WxFx {
  // `hero__fill` gives the wrapper the still's own box (hero.css), so the masks line up with the picture
  const root = el('hero__fill wx', media);
  root.setAttribute('aria-hidden', 'true');
  if (lean) root.classList.add('is-lean');
  const grade = el('wx__grade', root);
  // the vessel's outline is cut out of the water shadows too: a cloud's shadow on the sea, not a bar across the hull
  const water = el('wx__water', root);
  const shadeFar = el('wx__shade wx__shade--far', water);
  const shadeNear = el('wx__shade wx__shade--near', water);
  el('', shadeFar, 'i');
  el('', shadeNear, 'i');
  const veil = el('wx__veil', root);
  const near = el('wx__veil wx__veil--near', root);
  const bank = el('wx__bank', root);
  el('', bank, 'i');
  const flashEl = el('wx__flash', root);
  let canvas: HTMLCanvasElement | undefined;
  let ctx: CanvasRenderingContext2D | null = null;

  let look: Look = {};
  let time: Time = 'day';
  let windKt = 0;
  let running = false;
  let allowed = true;
  let raf = 0;
  let flashTimer = 0;
  // the picture's place inside the wrapper, CSS px
  let W = 0;
  let H = 0;
  let hzY = 0;
  let footY = 0;
  let boatX0 = 0;
  let boatX1 = 0;

  const fit = () => {
    const g = GEO[portrait.matches ? 'p' : 'l'];
    W = root.clientWidth;
    H = root.clientHeight;
    if (!W || !H) return;
    const [ox, oy] = getComputedStyle(root).getPropertyValue('--hero-pos').split(' ').map((v) => parseFloat(v) / 100);
    const h = Math.max(H, W / g.aspect);
    const w = h * g.aspect;
    const left = -(w - W) * (Number.isFinite(ox) ? ox : 0.5);
    const top = -(h - H) * (Number.isFinite(oy) ? oy : 0.5);
    hzY = top + g.hz * h;
    footY = top + g.foot * h;
    boatX0 = left + g.x0 * w;
    boatX1 = left + g.x1 * w;
    root.style.setProperty('--hz', ((hzY / H) * 100).toFixed(2) + '%');
    if (canvas) {
      // One canvas pixel per CSS pixel on every screen. Rain on film is soft, so nothing is lost; a phone at 3×
      // would otherwise fill nine times the pixels each frame (measured Dec 15, 4× CPU throttle: 27 fps at
      // 1.5×, 52 fps at 1×, in software rendering).
      canvas.width = Math.round(W);
      canvas.height = Math.round(H);
    }
  };

  // ---- Rain ---------------------------------------------------------------------------------------
  // x, y in CSS px; each depth has its own speed, length, width and strength
  interface Drop {
    x: number;
    y: number;
    v: number;
  }
  const DEPTH = [
    { speed: 1, width: 0.8, alpha: 0.34 },
    { speed: 1.75, width: 1.2, alpha: 0.26 },
    { speed: 3.1, width: 2.6, alpha: 0.085 },
  ];
  const SHUTTER = 1 / 30; // seconds each frame "sees": a streak is as long as the drop falls in that time
  let drops: Drop[][] = [[], [], []];
  let pocks: { x: number; y: number; r: number; age: number }[] = [];
  let quality = 1; // falls if the device cannot keep up
  let slow = 0;
  let lastT = 0;
  let pockDebt = 0;

  const rainSpec = () => (look.rain ? RAIN[look.rain] : undefined);
  /** The slant: 10 knots leans the rain about 12°, capped at 32°. */
  const slant = () => Math.tan((Math.min(32, windKt * 1.2) * Math.PI) / 180);

  const seed = () => {
    const spec = rainSpec();
    drops = [[], [], []];
    pocks = [];
    if (!spec) return;
    const area = Math.min((W * H) / 1e5, 14); // a 4K monitor gets no more streaks than a laptop
    spec.n.forEach((per, i) => {
      const count = Math.round(per * area * quality);
      for (let k = 0; k < count; k++)
        drops[i].push({ x: Math.random() * (W + H * 0.7), y: Math.random() * H, v: spec.v * DEPTH[i].speed * (0.82 + Math.random() * 0.36) });
    });
  };

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const spec = rainSpec();
    if (!ctx || !spec) return;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    // three seconds of slow frames: draw fewer streaks rather than drop frames of the whole page
    slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 90 && quality > 0.3) {
      quality *= 0.6;
      slow = 0;
      seed();
    }
    const [rgb, strength] = STREAK[time];
    const k = slant();
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const d = DEPTH[i];
      ctx.beginPath();
      for (const p of drops[i]) {
        const fall = p.v * H * dt;
        p.y += fall;
        p.x -= fall * k;
        if (p.y > H) {
          p.y -= H + Math.random() * H * 0.2;
          p.x = Math.random() * (W + H * k);
        }
        const len = p.v * H * SHUTTER;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + len * k, p.y - len);
      }
      ctx.lineWidth = d.width;
      ctx.strokeStyle = `rgb(${rgb} / ${(d.alpha * spec.alpha * strength).toFixed(3)})`;
      ctx.stroke();
    }
    // Pocks: each drop that reaches the sea leaves a small bright ring for a tenth of a second. Smaller and
    // flatter toward the horizon; none on the vessel.
    const sea = Math.max(0, H - hzY);
    pockDebt += ((spec.pocks * quality * W * sea) / 1e5) * dt;
    while (pockDebt >= 1) {
      pockDebt--;
      const depth = Math.random() ** 1.6; // more of them far off, where a patch of sea is a sliver of screen
      const y = hzY + 3 + depth * (sea - 3);
      const x = Math.random() * W;
      if (y < footY && x > boatX0 && x < boatX1) continue;
      pocks.push({ x, y, r: 0.6 + depth * 3.4, age: 0 });
    }
    // drawn in three strokes, by age (young and bright, then fading), not one stroke per ring
    ctx.lineWidth = 0.9;
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let i = pocks.length - 1; i >= 0; i--) {
        const p = pocks[i];
        if (band === 0) p.age += dt;
        const life = p.age / 0.16;
        if (life >= 1) {
          pocks[i] = pocks[pocks.length - 1];
          pocks.pop();
          continue;
        }
        if (Math.min(2, Math.floor(life * 3)) !== band) continue;
        const r = p.r * (0.5 + life);
        ctx.moveTo(p.x + r, p.y);
        ctx.ellipse(p.x, p.y, r, r * 0.28, 0, 0, 6.2832);
      }
      ctx.strokeStyle = `rgb(${rgb} / ${(0.34 * (1 - (band + 0.5) / 3) * strength).toFixed(3)})`;
      ctx.stroke();
    }
  };

  // ---- Lightning ----------------------------------------------------------------------------------
  // Far sheet lightning: the cloud glows from inside, once or twice, and it is dark again. Two pulses at most,
  // 350 ms apart (under 3 flashes a second, WCAG 2.3.1), a soft-edged glow and never the whole screen white.
  const flash = () => {
    flashEl.style.setProperty('--fx', (12 + Math.random() * 76).toFixed(0) + '%');
    const twice = Math.random() < 0.55;
    const peak = 0.5 + Math.random() * 0.3;
    flashEl.animate(
      twice
        ? [{ opacity: 0 }, { opacity: peak, offset: 0.07 }, { opacity: peak * 0.2, offset: 0.3 }, { opacity: peak * 0.75, offset: 0.4 }, { opacity: 0 }]
        : [{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: 0 }],
      { duration: twice ? 1150 : 700, easing: 'ease-out' },
    );
  };
  const storm = () => {
    clearTimeout(flashTimer);
    if (!running || !allowed || !look.flash) return;
    flashTimer = window.setTimeout(() => {
      flash();
      storm();
    }, 7000 + Math.random() * 16000);
  };

  // ---- State --------------------------------------------------------------------------------------
  const apply = () => {
    const live = running && allowed;
    root.classList.toggle('is-still', !allowed);
    root.classList.toggle('is-paused', !live);
    cancelAnimationFrame(raf);
    raf = 0;
    if (live && look.rain) {
      if (!canvas) {
        canvas = el('wx__rain', root, 'canvas') as HTMLCanvasElement;
        ctx = canvas.getContext('2d');
        fit();
      }
      if (!drops[0].length) seed();
      lastT = performance.now();
      raf = requestAnimationFrame(draw);
    }
    // with motion off (or no rain) the canvas goes: a frozen frame of streaks reads as scratches
    if (canvas && (!allowed || !look.rain)) {
      canvas.remove();
      canvas = undefined;
      ctx = null;
      drops = [[], [], []];
    }
    storm();
  };

  const setLayer = (e: HTMLElement, opacity: number) => e.style.setProperty('--o', opacity.toFixed(3));

  fit();
  return {
    set(weather, t) {
      look = lookFor(weather, t);
      time = t;
      windKt = weather.windKt;
      setLayer(grade, look.grade?.[1] ?? 0);
      if (look.grade) grade.style.setProperty('--c', look.grade[0]);
      const v = look.veil;
      setLayer(veil, v ? v[1] : 0);
      // the unmasked share: thin air in front of the boat; thicker fog swallows more of the vessel
      setLayer(near, v ? v[1] * (0.26 + 0.3 * v[1]) : 0);
      if (v)
        for (const e of [veil, near, bank]) {
          e.style.setProperty('--c', v[0]);
          e.style.setProperty('--top', String(v[2]));
          e.style.setProperty('--bot', String(v[3]));
        }
      setLayer(bank, look.bank ?? 0);
      // fog drifts with the wind: a crossing takes two minutes in still air, under one in a breeze
      bank.style.setProperty('--s', Math.round(Math.max(45, 130 - windKt * 4)) + 's');
      const sh = look.shade;
      for (const e of [shadeFar, shadeNear]) {
        setLayer(e, sh ? sh[0] : 0);
        e.style.setProperty('--c', AIR.dark[t]);
        if (sh) e.style.setProperty('--s', sh[1] + 's');
      }
      flashEl.style.setProperty('--c', t === 'night' ? '186 204 255' : '232 236 255');
      seed();
      apply();
    },
    run(on) {
      if (on === running) return;
      running = on;
      apply();
    },
    motion(on) {
      if (on === allowed) return;
      allowed = on;
      apply();
    },
    get moving() {
      return !!(look.rain || look.bank || look.shade || look.flash);
    },
    fit,
    flash,
  };
}
