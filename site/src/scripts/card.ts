// The weather card (Dec 18). Casey, with a box drawn on the empty sky left of the antennas: "Up here can we have
// some sort of semi transparent weather report. Thin I ing of jow it looks on a phone. Make it visually appealing".
// A small pane of smoked glass on the sky of the hero picture: a glyph, the air temperature, the condition, then
// wind, swell, water and the sun's next turn, and that it is live and how old the reading is. (It does not say
// "San Diego": the line under the picture does, and nothing is said twice in one screen, Casey, Dec 17.) Markup: Hero.astro (`.wxc`);
// looks: hero.css. Loaded by hero.ts only once a reading with something to show has arrived.
//
// Rules it keeps:
//  - Only what /api/conditions.json really sent (worker/conditions.ts). A missing value drops its line; with no
//    temperature the glyph and the condition stand alone; with nothing at all there is no card.
//  - Never on the boat, antennas included, in any frame of any loop: `fit` reads where the sky is free for the
//    picture showing (src/data/hero-sky.json, measured from the loops by scripts/hero/sky-bounds.py), works out
//    where that lands in the picture panel at this size (cover fit, object-position, and the pull-back effect's
//    1.04 at rest), and takes the first size of card that stays inside it: `data-tier` 1 (everything) down to
//    5 (a pill: glyph and temperature). No size fits: no card.
//  - The poster is the first thing painted: the card is filled and sized while invisible and fades in only once
//    the poster has loaded. It is absolutely placed, so nothing moves when it comes.
//  - A value that changes fades over in place (no movement). Reduced motion: no fade at all.
//  - Screen readers get one sentence (`[data-wxc-say]`); the drawn card is hidden from them, so nothing is read twice.
import type { Plate, Time } from '../data/scenes';
import type { Conditions, Weather, Wx } from '../data/weather';
import { sunTurn } from '../lib/sun';
import SKY from '../data/hero-sky.json';

type Steps = [number, number][];
const FREE = SKY as unknown as Record<Plate, Record<string, { left: Steps; right: Steps }>>;
/** The pull-back effect holds the picture at this scale until the page scrolls (motion.css, `pull-back`). */
export const PULL = 1.04;
/** Clear space kept between the card and the measured limit, CSS px (the limit already carries a margin). */
const GAP = 2;
const TIERS = 5;

const WORD: Record<Wx, string> = {
  thunder: 'Thunderstorm',
  'rain-heavy': 'Heavy rain',
  rain: 'Rain',
  'rain-light': 'Light rain',
  drizzle: 'Drizzle',
  smoke: 'Smoke',
  fog: 'Fog',
  mist: 'Mist',
  haze: 'Haze',
  overcast: 'Overcast',
  partly: 'Partly cloudy',
  clear: 'Clear',
};
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const DIR_WORDS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

// ---- Glyphs: 24 × 24, drawn in line, the sun, moon and bolt in mustard (class `a`) ----------------------
const SUN = '<circle class="a" cx="12" cy="12" r="4.2"/><path class="a" d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.35 5.35l1.5 1.5M17.15 17.15l1.5 1.5M5.35 18.65l1.5-1.5M17.15 6.85l1.5-1.5"/>';
const MOON = '<path class="a" d="M19.6 14.3A7.9 7.9 0 1 1 9.7 4.4a6.3 6.3 0 0 0 9.9 9.9z"/>';
const SUN_SMALL = '<circle class="a" cx="7.6" cy="7.9" r="2.7"/><path class="a" d="M7.6 2.4v1.3M2.1 7.9h1.3M3.7 4l.95.95M11.5 4l-.95.95M3.7 11.8l.95-.95"/>';
const MOON_SMALL = '<path class="a" d="M11.6 8.6A4.6 4.6 0 1 1 6 3a3.7 3.7 0 0 0 5.6 5.6z"/>';
const CLOUD = 'M7.2 18h9.9a3.9 3.9 0 0 0 .7-7.74 5.6 5.6 0 0 0-10.7-1.1A4.45 4.45 0 0 0 7.2 18z';
const cloud = (at = '') => `<path${at ? ` transform="${at}"` : ''} d="${CLOUD}"/>`;
const HIGH = 'translate(1.8 -1.4) scale(.85)'; // the cloud with room under it for what falls
const LOW = 'translate(4.4 4.2) scale(.8)'; // the cloud beside a small sun or moon
const LINES = '<path d="M3.5 13.2h12.5M19 13.2h1.5M6 17h14.5M3.5 20.8h9"/>';
const GLYPH: Record<Wx, (night: boolean) => string> = {
  clear: (n) => (n ? MOON : SUN),
  partly: (n) => (n ? MOON_SMALL : SUN_SMALL) + cloud(LOW),
  overcast: () => `<path d="M13.6 6.3a4.3 4.3 0 0 1 7 4.6"/>${cloud('translate(-1.2 1.4) scale(.94)')}`,
  haze: (n) => (n ? MOON_SMALL : SUN_SMALL) + LINES,
  mist: () => '<path d="M3.5 6h9M15.5 6h5M6 9.6h14.5"/>' + LINES,
  fog: () => cloud(HIGH) + '<path d="M4.5 17.6h15M7.5 21h9"/>',
  smoke: () => '<path d="M3.5 8.2c2.1-1.7 4.2-1.7 6.3 0s4.2 1.7 6.3 0c1.5-1.2 3-1.5 4.4-1M3.5 13.2c2.1-1.7 4.2-1.7 6.3 0s4.2 1.7 6.3 0c1.5-1.2 3-1.5 4.4-1M3.5 18.2c2.1-1.7 4.2-1.7 6.3 0s4.2 1.7 6.3 0c1.5-1.2 3-1.5 4.4-1"/>',
  drizzle: () => cloud(HIGH) + '<path class="d" d="M8.6 17.4v.01M12.4 17.4v.01M16.2 17.4v.01M10.5 20.6v.01M14.3 20.6v.01"/>',
  'rain-light': () => cloud(HIGH) + '<path d="M10.2 16.9l-1.1 3.2M14.6 16.9l-1.1 3.2"/>',
  rain: () => cloud(HIGH) + '<path d="M8.7 16.9l-1.2 3.5M12.6 16.9l-1.2 3.5M16.5 16.9l-1.2 3.5"/>',
  'rain-heavy': () => cloud(HIGH) + '<path d="M7.5 16.7l-1.6 4.6M10.9 16.7l-1.6 4.6M14.3 16.7l-1.6 4.6M17.7 16.7l-1.6 4.6"/>',
  thunder: () => cloud(HIGH) + '<path class="a" d="M12.9 14.9l-2.7 3.7h3.4l-1.7 3.3"/><path d="M7.4 17.2l-.8 2.3M17.4 17.2l-.8 2.3"/>',
};

const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** "4:46 pm" on San Diego's clock, whatever the visitor's own time zone. */
const clock = (ms: number) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' }).format(ms).replace(/\s?([AP])M/, (_, h: string) => ` ${h.toLowerCase()}m`);

export interface Card {
  /** A new reading, or the same one under a new hour or picture. */
  set(c: Conditions | null, w: Weather | undefined, time: Time): void;
  /** The panel, the plate or the picture changed: choose the size again. */
  fit(): void;
}

export function startCard(card: HTMLElement, still: HTMLImageElement, media: HTMLElement, portrait: MediaQueryList, reduce: MediaQueryList): Card {
  const pic = card.parentElement!;
  const $ = (sel: string) => card.querySelector<HTMLElement>(sel)!;
  const say = $('[data-wxc-say]');
  const glyph = $('[data-wxc-glyph]');
  const row = (name: string) => $(`[data-wxc-row="${name}"]`);
  let stamp = 0; // when the reading was taken, ms
  let any = false;
  let seen = false; // faded in once

  /** Writes a value; one that changes while the card is showing fades over (never under reduced motion). */
  const put = (el: HTMLElement, text: string) => {
    if (el.textContent === text) return;
    el.textContent = text;
    if (seen && !reduce.matches && !card.hidden) el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
  };
  const line = (name: string, text: string | undefined, label?: string) => {
    const el = row(name);
    el.hidden = !text;
    if (label) put(el.querySelector('dt')!, label);
    if (text) put(el.querySelector('dd')!, text);
  };

  /** How old the reading is, as the card says it beside "Live" ("Now" inside ten minutes) and as it is read out.
   *  The airport reports hourly and the buoy every half hour, so most readings are some minutes old: say so. */
  const age = (): [shown: string, said: string] => {
    if (!stamp) return ['Now', 'now'];
    const min = Math.max(0, Math.round((Date.now() - stamp) / 6e4));
    if (min < 10) return ['Now', 'now'];
    if (min < 90) return [`${min} min ago`, `${min} minutes ago`];
    const hr = Math.round(min / 60);
    return [`${hr} hr ago`, `${hr} hours ago`];
  };
  /** The parts that move with the clock alone: the reading's age and the sun's next turn. */
  const clockwork = () => {
    if (!any) return;
    const turn = sunTurn(Date.now());
    const at = clock(turn.at);
    line('sun', at, turn.rise ? 'Sunrise' : 'Sunset');
    const [shown, said] = age();
    put($('[data-wxc-age]'), shown);
    say.textContent = say.dataset.lead!.replace('{age}', said) + ` ${turn.rise ? 'Sunrise' : 'Sunset'} at ${at}.`;
  };

  const set: Card['set'] = (c, w, time) => {
    const has = (k: keyof Conditions) => fin(c?.[k]);
    any = !!c && !!w && (has('tempF') || has('windKt') || has('swellFt') || has('waterF'));
    if (!any) return void (card.hidden = true); // no data, no card (04 §4)
    const night = time === 'night';
    const key = w!.wx + (night ? '-n' : '');
    if (glyph.dataset.wx !== key) {
      glyph.dataset.wx = key;
      glyph.innerHTML = GLYPH[w!.wx](night);
      if (seen && !reduce.matches) glyph.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    }
    const temp = $('[data-wxc-temp]');
    temp.hidden = !has('tempF');
    if (has('tempF')) put(temp.querySelector('b')!, String(Math.round(c!.tempF!)));
    put($('[data-wxc-cond]'), WORD[w!.wx]);

    const said: string[] = [`${WORD[w!.wx]}${has('tempF') ? `, ${Math.round(c!.tempF!)} degrees` : ''}.`];
    // wind: where it comes from and how hard; still air says so
    let wind: string | undefined;
    if (has('windKt')) {
      const kt = Math.round(c!.windKt!);
      const d = has('windDeg') && kt > 0 ? Math.round((((c!.windDeg! % 360) + 360) % 360) / 45) % 8 : -1;
      wind = kt < 1 ? 'Calm' : `${d < 0 ? '' : DIRS[d] + ' '}${kt} kt`;
      said.push(kt < 1 ? 'Wind calm.' : `Wind ${d < 0 ? '' : DIR_WORDS[d] + ' at '}${kt} knots${has('gustKt') && c!.gustKt! > kt ? `, gusts ${Math.round(c!.gustKt!)}` : ''}.`);
    }
    line('wind', wind);
    let swell: string | undefined;
    if (has('swellFt')) {
      const ft = Math.round(c!.swellFt!);
      const s = has('periodS') ? Math.round(c!.periodS!) : 0;
      swell = `${ft} ft${s ? ` · ${s} s` : ''}`;
      said.push(`Swell ${ft} feet${s ? ` every ${s} seconds` : ''}.`);
    }
    line('swell', swell);
    line('water', has('waterF') ? `${Math.round(c!.waterF!)}°` : undefined);
    if (has('waterF')) said.push(`Water ${Math.round(c!.waterF!)} degrees.`);
    stamp = c!.updated ? Date.parse(c!.updated) || 0 : 0;
    say.dataset.lead = `San Diego weather, {age}: ${said.join(' ')}`;
    clockwork();
    card.hidden = false;
    fit();
    // The poster first: the card comes in only once the picture under it is on screen.
    if (!seen) {
      const on = () => ((seen = true), card.classList.add('is-on'));
      still.complete && still.naturalWidth ? on() : still.addEventListener('load', on, { once: true });
    }
  };

  /** How far right and how far down the card may reach, per step of the free sky, in the panel's own pixels. */
  const room = (key: string): [number, number][] => {
    const plate: Plate = portrait.matches ? 'p' : 'l';
    const free = FREE[plate][key] ?? FREE[plate]['day-clear'];
    const W = pic.clientWidth;
    const H = pic.clientHeight;
    const ar = plate === 'p' ? 9 / 16 : 16 / 9;
    const ph = Math.max(W / ar, H); // cover
    const pw = ph * ar;
    const [px, py] = getComputedStyle(still).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const [ox, oy] = getComputedStyle(media).transformOrigin.split(' ').map(parseFloat);
    const left = (W - pw) * px;
    const top = (H - ph) * py;
    return free.left.map(([x, y]) => {
      const X = left + x * pw;
      const Y = top + y * ph;
      // at rest the picture may be drawn 1.04 times its size about the pull-back origin, or not: both must clear
      return [Math.min(X, ox + (X - ox) * PULL), Math.min(Y, oy + (Y - oy) * PULL)];
    });
  };

  // While one picture cross-fades into the next (hero.ts, about two seconds) both boats are on screen: the card
  // must clear both, then it is sized again for the new one alone.
  let shown = document.documentElement.dataset.still ?? '';
  let before = '';
  let settle = 0;
  const fit = () => {
    if (!any || !pic.clientWidth) return;
    const now = document.documentElement.dataset.still ?? '';
    if (now !== shown) {
      before = shown;
      shown = now;
      clearTimeout(settle);
      settle = window.setTimeout(() => ((before = ''), fit()), 3000);
    }
    card.hidden = false;
    const skies = [shown, before].filter(Boolean).map(room);
    for (let tier = 1; tier <= TIERS; tier++) {
      card.dataset.tier = String(tier);
      const right = card.offsetLeft + card.offsetWidth + GAP;
      const bottom = card.offsetTop + card.offsetHeight + GAP;
      if (card.offsetWidth && skies.every((steps) => steps.some(([x, y]) => right <= x && bottom <= y))) return;
    }
    card.hidden = true; // no clear sky big enough at this size: nothing on the picture
  };

  // the age and the sun's turn move on by themselves
  setInterval(() => document.hidden || clockwork(), 6e4);
  document.addEventListener('visibilitychange', () => document.hidden || clockwork());
  // the card is measured in its own type: measure again when the fonts are in
  void document.fonts?.ready.then(fit);
  return { set, fit };
}
