// Weather map (Dec 15): turns one live reading for San Diego into what the hero shows.
// The Worker (worker/conditions.ts) sends plain readings; this file is the only place that decides what they
// mean. The hero (src/scripts/hero.ts, wx.ts), the Worker's `sky`, the lab page and the tests all read it.
// The table in notes.md ("Dec 15, live weather") is this file in words: change a number here, change it there.
// No imports that run: the Worker and the node tests load this file as it is.
import type { Sky } from './scenes';

/** What /api/conditions.json answers. Every field is optional; a missing one means "not known". */
export interface Conditions {
  /** The theme (and the old clients' only weather): worked out by `skyOf` below. */
  sky?: Sky;
  /** Cloud, from the METAR layers: 0 clear, 1 few, 2 scattered, 3 broken, 4 overcast or sky obscured. */
  cloud?: number;
  /** Falling now, as the airport's sensor grades it. */
  precip?: Precip;
  thunder?: boolean;
  /** What is cutting visibility, if anything. */
  obsc?: Obsc;
  /** Visibility in statute miles (the airport reports at most 10). */
  visMi?: number;
  /** Sustained wind and gust, knots; direction the wind comes FROM, degrees true. */
  windKt?: number;
  gustKt?: number;
  windDeg?: number;
  /** Relative humidity, percent. */
  humidity?: number;
  tempF?: number;
  /** Significant wave height (feet) and dominant period (seconds) at the Point Loma South buoy; water temperature. */
  swellFt?: number;
  periodS?: number;
  waterF?: number;
  updated?: string;
}

export type Precip = 'drizzle' | 'light' | 'moderate' | 'heavy';
export type Obsc = 'fog' | 'mist' | 'haze' | 'smoke';
export const PRECIPS: readonly Precip[] = ['drizzle', 'light', 'moderate', 'heavy'];
export const OBSCS: readonly Obsc[] = ['fog', 'mist', 'haze', 'smoke'];

/** The one condition the hero shows, worst first (the order of `wxOf`). */
export type Wx =
  | 'thunder'
  | 'rain-heavy'
  | 'rain'
  | 'rain-light'
  | 'drizzle'
  | 'smoke'
  | 'fog'
  | 'mist'
  | 'haze'
  | 'overcast'
  | 'partly'
  | 'clear';
export type Wind = 'light' | 'breezy' | 'windy';
export type SeaState = 'calm' | 'moderate' | 'choppy';

export interface Weather {
  wx: Wx;
  sky: Sky;
  wind: Wind;
  /** Dry wind off the desert: clear, warm, dusty at the horizon. Only ever with `clear`, `partly` or `haze`. */
  santaAna: boolean;
  sea: SeaState;
  /** 0–1: how thick the fog, mist, haze or smoke is, from visibility. */
  thick: number;
  /** Knots, for the slant of the rain and the pace of whatever drifts. */
  windKt: number;
  /** How hard it is raining, when it is (a thunderstorm can be dry at the field). */
  rain?: Precip;
}

// ---- Thresholds (all in one place) ------------------------------------------------------------------
export const T = {
  /** Visibility, miles. Under 1: fog (the aviation line for "fog"; 04 §5). Under 5 with mist reported: mist.
   *  Under 7 with nothing falling: haze (the METAR line for reporting HZ, BR and FU is 6 miles or less). */
  fogMi: 1,
  denseFogMi: 0.25,
  mistMi: 5,
  hazeMi: 7,
  /** Cloud classes: scattered is "partly cloudy"; broken and overcast take the overcast picture. */
  partly: 2,
  overcast: 3,
  /** Wind, knots (Beaufort): 11 is force 4, small waves and fairly frequent white horses; 17 is force 5,
   *  many white horses. A gust of 22 counts as windy whatever the mean. */
  breezyKt: 11,
  windyKt: 17,
  windyGustKt: 22,
  /** Santa Ana: wind from the land (north-north-east round to east-south-east), dry air, and some wind. */
  santaAnaFrom: 10,
  santaAnaTo: 110,
  santaAnaHumidity: 25,
  santaAnaKt: 8,
  santaAnaGustKt: 15,
  /** Sea state from wind and waves. Moderate: wind 10 kt or waves 4 ft. Choppy: wind 17 kt, a 25 kt gust, waves
   *  7 ft, or waves of 5 ft that come 8 seconds apart or less (short and steep). */
  seaModerateKt: 10,
  seaModerateFt: 4,
  seaChoppyKt: 17,
  seaChoppyGustKt: 25,
  seaChoppyFt: 7,
  seaSteepFt: 5,
  seaSteepS: 8,
} as const;

const n = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** The condition, worst first: what is falling, then what is in the air, then the cloud. */
export function wxOf(c: Conditions): Wx {
  const vis = n(c.visMi);
  if (c.thunder) return 'thunder';
  if (c.precip === 'heavy') return 'rain-heavy';
  if (c.precip === 'moderate') return 'rain';
  if (c.precip === 'light') return 'rain-light';
  if (c.precip === 'drizzle') return 'drizzle';
  if (c.obsc === 'smoke') return 'smoke';
  if (c.obsc === 'fog' || (vis !== undefined && vis < T.fogMi)) return 'fog';
  if (c.obsc === 'mist' && (vis === undefined || vis < T.mistMi)) return 'mist';
  if (c.obsc === 'haze' || (vis !== undefined && vis < T.hazeMi && c.obsc !== 'mist')) return 'haze';
  const cloud = n(c.cloud);
  if (cloud !== undefined) return cloud >= T.overcast ? 'overcast' : cloud >= T.partly ? 'partly' : 'clear';
  // an old cache entry or a reading with only `sky`
  return c.sky === 'storm' ? 'rain' : c.sky === 'fog' ? 'fog' : c.sky === 'overcast' ? 'overcast' : 'clear';
}

/** The picture and theme each condition takes (scenes.ts has a loop for clear and overcast; fog and storm borrow). */
export const SKY_OF: Record<Wx, Sky> = {
  thunder: 'storm',
  'rain-heavy': 'storm',
  rain: 'storm',
  'rain-light': 'overcast',
  drizzle: 'overcast',
  smoke: 'clear',
  fog: 'fog',
  mist: 'overcast',
  haze: 'clear',
  overcast: 'overcast',
  partly: 'clear',
  clear: 'clear',
};

export function seaOf(c: Conditions): SeaState {
  const wind = n(c.windKt) ?? 0;
  const gust = n(c.gustKt) ?? 0;
  const ft = n(c.swellFt) ?? 0;
  const s = n(c.periodS) ?? 99;
  if (wind >= T.seaChoppyKt || gust >= T.seaChoppyGustKt || ft >= T.seaChoppyFt || (ft >= T.seaSteepFt && s <= T.seaSteepS))
    return 'choppy';
  return wind >= T.seaModerateKt || ft >= T.seaModerateFt ? 'moderate' : 'calm';
}

export function weatherOf(c: Conditions | null | undefined): Weather {
  c ||= {};
  const wx = wxOf(c);
  // mist under a marine layer keeps the grey picture; mist in a clear sky keeps the clear one
  const cloud = n(c.cloud);
  const sky = wx === 'mist' && cloud !== undefined && cloud < T.overcast ? 'clear' : SKY_OF[wx];
  const windKt = n(c.windKt) ?? 0;
  const gust = n(c.gustKt) ?? 0;
  const wind: Wind = windKt >= T.windyKt || gust >= T.windyGustKt ? 'windy' : windKt >= T.breezyKt ? 'breezy' : 'light';
  const deg = n(c.windDeg);
  const rh = n(c.humidity);
  const santaAna =
    (wx === 'clear' || wx === 'partly' || wx === 'haze') &&
    deg !== undefined &&
    deg >= T.santaAnaFrom &&
    deg <= T.santaAnaTo &&
    rh !== undefined &&
    rh <= T.santaAnaHumidity &&
    (windKt >= T.santaAnaKt || gust >= T.santaAnaGustKt);
  const vis = n(c.visMi);
  let thick = 0;
  if (wx === 'fog') thick = vis === undefined ? 0.8 : clamp(1 - ((vis - T.denseFogMi) / (T.fogMi - T.denseFogMi)) * 0.45, 0.55, 1);
  else if (wx === 'mist') thick = vis === undefined ? 0.6 : clamp(1 - (vis - 1) / (T.mistMi - 1) * 0.6, 0.4, 1);
  else if (wx === 'haze' || wx === 'smoke') thick = vis === undefined ? 0.6 : clamp(1 - (vis - 2) / (T.hazeMi - 2) * 0.6, 0.4, 1);
  const out: Weather = { wx, sky, wind, santaAna, sea: seaOf(c), thick, windKt: Math.max(windKt, gust * 0.7) };
  if (PRECIPS.includes(c.precip as Precip)) out.rain = c.precip;
  return out;
}

/** Whether a reading shows anything over the picture. False on a plain clear or overcast day (most San Diego
 *  days) and on a clear, partly cloudy or overcast night (v54: the grey night has its own loop): the hero then never downloads the effects (src/scripts/wx.ts, whose `lookFor` this mirrors). */
export const showsWx = (w: Weather, time: string): boolean =>
  !(
    (w.wx === 'clear' || w.wx === 'partly' || w.wx === 'overcast') &&
    !w.santaAna &&
    (time === 'night' || (w.wx !== 'partly' && w.wind === 'light'))
  );

/** The theme sky for a reading: what the Worker puts in `sky`. */
export const skyOf = (c: Conditions): Sky => weatherOf(c).sky;

// ---- Named readings (lab page, review stills, tests) ------------------------------------------------
// One believable San Diego reading per condition. /lab/hero/?wx=NAME answers the weather look-up with it.
const CALM = { windKt: 5, windDeg: 280, humidity: 65, swellFt: 3, periodS: 13, waterF: 64, tempF: 68, visMi: 10 };
export const PRESETS: Record<string, Conditions> = {
  clear: { ...CALM, cloud: 0 },
  partly: { ...CALM, cloud: 2 },
  overcast: { ...CALM, cloud: 4, humidity: 82, tempF: 63 },
  mist: { ...CALM, cloud: 4, obsc: 'mist', visMi: 3, humidity: 93, tempF: 61 },
  fog: { ...CALM, cloud: 4, obsc: 'fog', visMi: 0.5, humidity: 97, windKt: 3, tempF: 59 },
  'fog-dense': { ...CALM, cloud: 4, obsc: 'fog', visMi: 0.12, humidity: 100, windKt: 2, tempF: 58 },
  drizzle: { ...CALM, cloud: 4, precip: 'drizzle', obsc: 'mist', visMi: 4, humidity: 95, tempF: 60 },
  'rain-light': { ...CALM, cloud: 4, precip: 'light', visMi: 7, humidity: 88, windKt: 8, windDeg: 190, tempF: 59 },
  rain: { ...CALM, cloud: 4, precip: 'moderate', visMi: 4, humidity: 92, windKt: 13, gustKt: 20, windDeg: 190, swellFt: 5, periodS: 10, tempF: 58 },
  'rain-heavy': { ...CALM, cloud: 4, precip: 'heavy', visMi: 1.5, humidity: 96, windKt: 20, gustKt: 31, windDeg: 180, swellFt: 8, periodS: 9, tempF: 57 },
  thunder: { ...CALM, cloud: 4, precip: 'moderate', thunder: true, visMi: 3, humidity: 90, windKt: 16, gustKt: 27, windDeg: 170, swellFt: 6, periodS: 9, tempF: 62 },
  windy: { ...CALM, cloud: 1, windKt: 21, gustKt: 28, windDeg: 300, swellFt: 6, periodS: 8, tempF: 64 },
  'santa-ana': { ...CALM, cloud: 0, windKt: 14, gustKt: 24, windDeg: 60, humidity: 9, tempF: 84, swellFt: 2, periodS: 14 },
  haze: { ...CALM, cloud: 1, obsc: 'haze', visMi: 5, humidity: 55, tempF: 74 },
  smoke: { ...CALM, cloud: 0, obsc: 'smoke', visMi: 3, humidity: 18, windKt: 9, windDeg: 70, tempF: 86 },
  'sea-moderate': { ...CALM, cloud: 1, windKt: 12, swellFt: 5, periodS: 11 },
  'sea-choppy': { ...CALM, cloud: 2, windKt: 18, gustKt: 24, swellFt: 7, periodS: 8 },
};
