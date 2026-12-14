// Live scene (04 §4): time of day from the sun, sky from /api/conditions.json, theme on <html>.
// Hooks for every other part of the site:
//   <html data-scene>  theme key that tokens.css switches on (dawn day dusk night overcast fog storm)
//   <html data-time>   dawn | day | dusk | night       <html data-sky>  clear | overcast | fog | storm
//   document 'scene' event, detail = Scene, whenever any of them changes
// The first paint never waits for this file: boot.js has already set time and theme from the clock.
import { sun, sunrise } from '../lib/sun';
import type { Sky, Theme, Time } from '../data/scenes';

export interface Conditions {
  sky?: Sky;
  tempF?: number;
  swellFt?: number;
  periodS?: number;
  waterF?: number;
  updated?: string;
}

export interface Scene {
  time: Time;
  sky: Sky;
  theme: Theme;
  /** Sun above +10° in a clear sky: the only time gull shadows fly (video-spec §12). */
  sunny: boolean;
  alt: number;
  az: number;
}

const SKIES = ['clear', 'overcast', 'fog', 'storm'];
const root = document.documentElement;

/** Thresholds from video-spec §5: below −6° night, above +10° day, between them dawn or dusk. */
export function sceneAt(ms: number, sky: Sky): Scene {
  const { alt, az, rising } = sun(ms);
  const time: Time = alt < -6 ? 'night' : alt > 10 ? 'day' : rising ? 'dawn' : 'dusk';
  // Weather themes replace the time themes, except that an overcast night is simply night (02 §3).
  const theme: Theme = sky === 'clear' || (sky === 'overcast' && time === 'night') ? time : sky;
  return { time, sky, theme, sunny: time === 'day' && sky === 'clear', alt, az };
}

/** Never rejects, never takes longer than `ms`: anything short of clean JSON is `null` (no weather, no readout). */
export async function fetchConditions(ms = 800): Promise<Conditions | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetch('/api/conditions.json', { signal: stop.signal });
    const c = res.ok ? ((await res.json()) as Conditions) : null;
    return c && typeof c === 'object' ? c : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** "6:42": sunrise on San Diego's clock, whatever the visitor's own time zone. */
export const sunriseText = (ms = Date.now()) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' })
    .format(sunrise(ms))
    .replace(/\s?[AP]M/, '');

/**
 * Starts the scene: one weather look-up, then `change` is called with the first scene and again whenever the
 * time of day or the sky moves on (checked every five minutes and when the tab comes back).
 */
export function startScene(change: (scene: Scene, conditions: Conditions | null) => void): void {
  let last = '';
  void fetchConditions().then((conditions) => {
    const sky: Sky = SKIES.includes(conditions?.sky as string) ? (conditions!.sky as Sky) : 'clear';
    try {
      sessionStorage.sky = sky + '|' + Date.now(); // lets boot.js paint the next page in this theme
    } catch {}
    const tick = () => {
      const scene = sceneAt(Date.now(), sky);
      const key = scene.time + scene.sky;
      if (key === last) return;
      last = key;
      root.dataset.scene = scene.theme;
      root.dataset.time = scene.time;
      root.dataset.sky = scene.sky;
      document.dispatchEvent(new CustomEvent('scene', { detail: scene }));
      change(scene, conditions);
    };
    tick();
    setInterval(tick, 3e5);
    document.addEventListener('visibilitychange', () => document.hidden || tick());
  });
}
