// Sun position for the scene system (04 §4), written in-house instead of shipping SunCalc: about 30 lines,
// no dependency, no licence question. Low-precision Astronomical Almanac series, good to about 0.01° of
// altitude, which is far finer than the −6° and +10° scene thresholds need.
// src/scripts/boot.js carries a copy of the altitude maths (it runs inline, before paint);
// scripts/test-scene.mjs fails the build if the two ever disagree.

export const LAT = 32.715; // San Diego (video-spec §5)
export const LON = -117.161;

const R = Math.PI / 180;

export interface Sun {
  /** Degrees above the horizon (geometric, no refraction). */
  alt: number;
  /** Degrees clockwise from north. */
  az: number;
  /** True before local solar noon. */
  rising: boolean;
}

export function sun(ms: number, lat = LAT, lon = LON): Sun {
  const n = ms / 864e5 - 10957.5; // days since J2000.0
  const g = (357.528 + 0.9856003 * n) * R;
  const l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
  const e = (23.439 - 4e-7 * n) * R;
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const h = (280.46061837 + 360.98564736629 * n + lon) * R - Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
  const p = lat * R;
  return {
    alt: Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(h)) / R,
    az: (Math.atan2(-Math.sin(h), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(h)) / R + 360) % 360,
    rising: Math.sin(h) < 0,
  };
}

/** The sunrise a visitor means by "sunrise": this morning's by day, tomorrow's after dark. Epoch ms. */
export function sunrise(ms: number): number {
  const up = (t: number) => sun(t).alt > -0.833; // standard refraction plus the sun's radius
  let a = ms - 432e5;
  while (up(a) || !up(a + 3e5)) a += 3e5; // five-minute steps to the first crossing after 12 hours ago
  let b = a + 3e5;
  while (b - a > 2e4) {
    const m = (a + b) / 2;
    if (up(m)) b = m;
    else a = m;
  }
  return b;
}

/** The sun's next turn, for the weather card (Dec 18): tonight's sunset while it is up, the coming sunrise
 *  while it is down. `rise` says which; `at` is epoch ms, to within 20 seconds. */
export function sunTurn(ms: number): { rise: boolean; at: number } {
  const up = (t: number) => sun(t).alt > -0.833;
  const now = up(ms);
  let a = ms;
  for (let i = 0; i < 300 && up(a + 3e5) === now; i++) a += 3e5; // five-minute steps to the crossing (under a day away)
  let b = a + 3e5;
  while (b - a > 2e4) {
    const m = (a + b) / 2;
    if (up(m) === now) a = m;
    else b = m;
  }
  return { rise: !now, at: b };
}
