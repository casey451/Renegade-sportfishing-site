// /api/conditions.json (04 §5): San Diego's sky, air and sea for the live hero, in the shape the site reads
// (`Conditions` in src/data/weather.ts, where every threshold that turns these readings into a picture lives):
//
//   { "sky": "overcast", "cloud": 4, "precip": "light", "visMi": 6, "windKt": 9, "gustKt": 17, "windDeg": 190,
//     "humidity": 88, "tempF": 59, "swellFt": 3.3, "periodS": 12, "waterF": 61, "updated": "2026-12-15T21:30:00.000Z" }
//
//   sky       clear | overcast | fog | storm: the theme, worked out from the rest (skyOf in weather.ts)
//   cloud     0 clear, 1 few, 2 scattered, 3 broken, 4 overcast or sky obscured
//   precip    drizzle | light | moderate | heavy: only while it is falling at the airport NOW
//   thunder   true while a thunderstorm is reported (at the field or in its vicinity)
//   obsc      fog | mist | haze | smoke      visMi  visibility, statute miles
//   windKt, gustKt, windDeg (direction the wind comes from), humidity (%), tempF
//   swellFt (significant wave height), periodS, waterF
//
// Every field is optional; a field we couldn't get is left out, and `{}` means "no data" (the client then shows a
// clear sky, a calm sea and no readout). Sunrise is not here: the client works it out from the clock
// (src/lib/sun.ts). `updated` is the time of the newest observation used.
//
// Sources: two U.S. government feeds, free, no key, no account. Each has its own timeout and try/catch, fetched in
// parallel:
//   NWS latest observation at KSAN (San Diego airport, 3 miles from H&M Landing): everything about the air.
//     The airport's sensor grades rain as light, moderate or heavy and files a new report when it starts or stops.
//   NDBC buoy 46232 (Point Loma South): wave height, dominant period, water temperature.
// Not used: Open-Meteo. Its free API is for non-commercial use only (open-meteo.com/en/terms, read Dec 15), and
// this is a business's site; it is also a forecast model, where these two are measurements.
//
// Cache (Cache API, per Cloudflare location): checked again after 5 minutes (2 when a source failed); for up
// to an hour after that the last result is served at once while a fresh one is fetched in the background.
// The answer itself may be kept by the browser for 2 minutes. So rain is on screen within a few minutes of the
// airport reporting it, and upstream sees at most one request per source per location every 5 minutes.
// A source that fails keeps its last good reading while that reading is recent enough (MAX_AGE).
// Nothing here throws: whatever happens, the route answers 200 with valid JSON.

import { OBSCS, PRECIPS, skyOf as skyFor, type Conditions, type Obsc, type Precip } from '../src/data/weather.ts';
import type { Sky } from '../src/data/scenes.ts';
export type { Conditions };

/** What one source gave, with the time it was observed (ms). */
interface Reading<T> {
  at: number;
  data: T;
}
type Air = Pick<Conditions, 'cloud' | 'precip' | 'thunder' | 'obsc' | 'visMi' | 'windKt' | 'gustKt' | 'windDeg' | 'humidity' | 'tempF'>;
interface Sea {
  swellFt?: number;
  periodS?: number;
  waterF?: number;
}
/** What the cache holds (not what the client gets). */
export interface State {
  checked: number;
  complete: boolean;
  air?: Reading<Air>;
  sea?: Reading<Sea>;
}

// NWS asks every client to identify itself with a way to reach the owner (api.weather.gov "Authentication").
// REPLACE the placeholder with the business email once Jimmy sends it (JIMMY-SETUP-GUIDE, account 4).
// Never Casey's personal address.
export const NWS_CONTACT = 'BUSINESS-EMAIL-PENDING';
export const USER_AGENT = `renegadesportfishingsd.com (https://renegadesportfishingsd.com, ${NWS_CONTACT})`;

export const NWS_URL = 'https://api.weather.gov/stations/KSAN/observations/latest';
export const NDBC_URL = 'https://www.ndbc.noaa.gov/data/realtime2/46232.txt';

const MIN = 60e3;
export const FRESH = 5 * MIN; // serve as is
export const FRESH_PARTIAL = 2 * MIN; // when a source failed, try again sooner
export const STALE = 60 * MIN; // after FRESH, serve the old result while a new one is fetched
export const UPSTREAM_TIMEOUT = 2500; // ms, per source
/** Oldest reading still worth showing: KSAN reports hourly, the buoy every 30 minutes. */
export const MAX_AGE = { air: 3 * 60 * MIN, sea: 6 * 60 * MIN };

const round1 = (n: number) => Math.round(n * 10) / 10;
const cToF = (c: number) => (c * 9) / 5 + 32;
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

// ---- NWS ------------------------------------------------------------------------------------------

interface Quantity {
  value?: number | null;
  qualityControl?: string;
}
/** A measured value, unless missing or failed NWS quality control ("X" rejected, "Q" questioned). */
const qv = (q: unknown): number | undefined => {
  if (!q || typeof q !== 'object') return undefined;
  const { value, qualityControl } = q as Quantity;
  return qualityControl === 'X' || qualityControl === 'Q' ? undefined : num(value);
};

const COVER: Record<string, number> = { SKC: 0, CLR: 0, FEW: 1, SCT: 2, BKN: 3, OVC: 4, VV: 4 };
const MILE = 1609.344;
const KMH_PER_KT = 1.852;

/** What is falling, how hard, and what hangs in the air, from the METAR present-weather groups (or, when a
 *  report has none, from its words). Only what is at the field counts as falling: "in the vicinity" does not. */
function present(p: Record<string, unknown>): Pick<Air, 'precip' | 'thunder' | 'obsc'> {
  const out: Pick<Air, 'precip' | 'thunder' | 'obsc'> = {};
  const rank = (v: Precip) => PRECIPS.indexOf(v);
  const fall = (v: Precip) => (out.precip = out.precip && rank(out.precip) >= rank(v) ? out.precip : v);
  const WORST: Obsc[] = ['fog', 'smoke', 'mist', 'haze']; // when a report names two, the one that hides more
  const hang = (v: Obsc) => (out.obsc = out.obsc && WORST.indexOf(out.obsc) <= WORST.indexOf(v) ? out.obsc : v);
  const groups = Array.isArray(p.presentWeather) ? p.presentWeather : [];
  for (const g of groups) {
    if (!g || typeof g !== 'object') continue;
    const raw = String((g as any).rawString ?? '').toUpperCase();
    const word = String((g as any).weather ?? '').toLowerCase();
    const how = String((g as any).intensity ?? '').toLowerCase();
    const near = raw.startsWith('VC') || /vicinity/i.test(String((g as any).modifier ?? '')) || !!(g as any).inVicinity;
    if (/TS/.test(raw) || /thunder/.test(word)) out.thunder = true;
    if (near) continue;
    const heavy = raw.startsWith('+') || how === 'heavy';
    const light = raw.startsWith('-') || how === 'light';
    if (/RA|SH|SN|GR|GS|PL|IC|UP|SG/.test(raw) || /rain|shower|snow|hail|pellet|precip/.test(word)) fall(heavy ? 'heavy' : light ? 'light' : 'moderate');
    else if (/DZ/.test(raw) || /drizzle/.test(word)) fall(heavy ? 'light' : 'drizzle');
    if (/FG/.test(raw) || word === 'fog') hang('fog');
    else if (/BR/.test(raw) || /mist/.test(word)) hang('mist');
    else if (/FU/.test(raw) || /smoke/.test(word)) hang('smoke');
    else if (/HZ|DU|SA|VA/.test(raw) || /haze|dust|sand|ash/.test(word)) hang('haze');
  }
  if (!groups.length) {
    const text = typeof p.textDescription === 'string' ? p.textDescription : '';
    if (/thunder/i.test(text)) out.thunder = true;
    if (!/vicinity/i.test(text)) {
      if (/rain|shower|snow|hail|sleet|ice pellets|squall/i.test(text)) fall(/heavy/i.test(text) ? 'heavy' : /light/i.test(text) ? 'light' : 'moderate');
      else if (/drizzle/i.test(text)) fall('drizzle');
    }
    if (/smoke/i.test(text)) hang('smoke');
    else if (/mist/i.test(text)) hang('mist');
    else if (/\bfog\b/i.test(text)) hang('fog');
    else if (/haze|dust/i.test(text)) hang('haze');
  }
  return out;
}

/** Cloud class 0–4 from the layers (the most covered one), or from the words when there are none. */
function cloudOf(p: Record<string, unknown>): number | undefined {
  const layers = Array.isArray(p.cloudLayers) ? p.cloudLayers : [];
  let cover = -1;
  for (const l of layers) cover = Math.max(cover, COVER[(l as any)?.amount] ?? -1);
  if (cover >= 0) return cover;
  const text = typeof p.textDescription === 'string' ? p.textDescription : '';
  if (/overcast/i.test(text)) return 4;
  if (/mostly cloudy|^cloudy/i.test(text)) return 3;
  if (/partly|scattered/i.test(text)) return 2;
  if (/few clouds|mostly clear|mostly sunny/i.test(text)) return 1;
  if (/clear|sunny|fair/i.test(text)) return 0;
  return undefined;
}

/** Everything one observation says about the air. Empty when it says nothing. */
export function airOf(p: Record<string, unknown>): Air {
  const data: Air = present(p);
  const vis = qv(p.visibility);
  if (vis !== undefined && vis >= 0) data.visMi = Math.round((vis / MILE) * 100) / 100;
  const cloud = cloudOf(p);
  if (cloud !== undefined) data.cloud = cloud;
  // No cloud report but a measured visibility: the automated station saw nothing overhead.
  else if (vis !== undefined && !data.precip && !data.obsc) data.cloud = 0;
  const wind = qv(p.windSpeed);
  if (wind !== undefined && wind >= 0 && wind < 400) data.windKt = Math.round(wind / KMH_PER_KT);
  const gust = qv(p.windGust);
  if (gust !== undefined && gust > 0 && gust < 400) data.gustKt = Math.round(gust / KMH_PER_KT);
  const deg = qv(p.windDirection);
  if (deg !== undefined && deg >= 0 && deg <= 360 && (data.windKt ?? 0) > 0) data.windDeg = Math.round(deg);
  const rh = qv(p.relativeHumidity);
  if (rh !== undefined && rh >= 0 && rh <= 100) data.humidity = Math.round(rh);
  const c = qv(p.temperature);
  if (c !== undefined && c > -30 && c < 55) data.tempF = Math.round(cToF(c));
  return data;
}

/** The theme sky of one observation (weather.ts decides), or undefined when it tells us nothing about the sky. */
export function skyOf(p: Record<string, unknown>): Sky | undefined {
  const { tempF, windKt, gustKt, windDeg, humidity, ...sky } = airOf(p);
  return Object.keys(sky).length ? skyFor(sky) : undefined;
}

/** NWS observation JSON → air reading, or null if it isn't one we can use. */
export function parseNws(json: unknown, now: number): Reading<Air> | null {
  const p = (json as any)?.properties;
  if (!p || typeof p !== 'object') return null;
  const at = Date.parse(p.timestamp);
  if (!Number.isFinite(at) || now - at > MAX_AGE.air || at - now > 15 * MIN) return null;
  const data = airOf(p);
  return Object.keys(data).length ? { at, data } : null;
}

// ---- NDBC -----------------------------------------------------------------------------------------

/**
 * NDBC realtime2 text (newest row first; "MM" = missing) → sea reading from the newest row with waves and the
 * newest with water temperature, each only if recent. Null if neither.
 */
export function parseNdbc(text: string, now: number): Reading<Sea> | null {
  const lines = text.split('\n');
  const head = lines[0]?.replace(/^#/, '').trim().split(/\s+/) ?? [];
  const col = (name: string) => head.indexOf(name);
  const [YY, MM, DD, hh, mm, WVHT, DPD, WTMP] = ['YY', 'MM', 'DD', 'hh', 'mm', 'WVHT', 'DPD', 'WTMP'].map(col);
  if ([YY, MM, DD, hh, mm].some((i) => i < 0) || (WVHT < 0 && WTMP < 0)) return null;

  const data: Sea = {};
  let at = 0;
  let waves = false;
  let water = false;
  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    const f = line.trim().split(/\s+/);
    const t = Date.UTC(+f[YY], +f[MM] - 1, +f[DD], +f[hh], +f[mm]);
    if (!Number.isFinite(t) || t - now > 15 * MIN) continue;
    if (now - t > MAX_AGE.sea) break; // rows run newest first
    const val = (i: number) => (i < 0 || f[i] === 'MM' ? undefined : num(parseFloat(f[i])));
    if (!waves) {
      const h = val(WVHT); // metres, significant wave height
      const p = val(DPD); // seconds, dominant period
      if (h !== undefined && h >= 0 && h < 20) {
        data.swellFt = round1(h * 3.28084);
        if (p !== undefined && p > 0 && p < 30) data.periodS = Math.round(p);
        waves = true;
        at = Math.max(at, t);
      }
    }
    if (!water) {
      const w = val(WTMP); // °C
      if (w !== undefined && w > -3 && w < 40) {
        data.waterF = Math.round(cToF(w));
        water = true;
        at = Math.max(at, t);
      }
    }
    if (waves && water) break;
  }
  return waves || water ? { at, data } : null;
}

// ---- Fetching -------------------------------------------------------------------------------------

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** One upstream call with its own timeout. Throws on anything but a 2xx answer; callers catch. */
async function get(fetcher: Fetch, url: string, headers: Record<string, string>, ms: number): Promise<Response> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetcher(url, { headers, signal: stop.signal });
    if (!res.ok && res.status !== 206) throw new Error(`${url}: ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAir(fetcher: Fetch, now: number, ms: number): Promise<Reading<Air> | null> {
  try {
    const res = await get(fetcher, NWS_URL, { 'user-agent': USER_AGENT, accept: 'application/geo+json' }, ms);
    return parseNws(await res.json(), now);
  } catch {
    return null;
  }
}

async function fetchSea(fetcher: Fetch, now: number, ms: number): Promise<Reading<Sea> | null> {
  try {
    // The file holds 45 days (about 200 KB); the newest rows are at the top, so ask for the first 4 KB only.
    const res = await get(fetcher, NDBC_URL, { 'user-agent': USER_AGENT, range: 'bytes=0-4095' }, ms);
    const text = (await res.text()).slice(0, 8192);
    const lines = text.split('\n');
    if (lines.length > 1 && !text.endsWith('\n')) lines.pop(); // drop a row the range cut in half
    return parseNdbc(lines.join('\n'), now);
  } catch {
    return null;
  }
}

/** Fresh readings, keeping the previous one for a source that failed while it is still recent. */
export async function refresh(fetcher: Fetch, now: number, prev?: State, ms = UPSTREAM_TIMEOUT): Promise<State> {
  const [air, sea] = await Promise.all([fetchAir(fetcher, now, ms), fetchSea(fetcher, now, ms)]);
  const keep = <T>(r: Reading<T> | undefined, max: number) => (r && now - r.at <= max ? r : undefined);
  return {
    checked: now,
    complete: !!air && !!sea,
    air: air ?? keep(prev?.air, MAX_AGE.air),
    sea: sea ?? keep(prev?.sea, MAX_AGE.sea),
  };
}

/** The client's JSON from the cached state. Drops anything malformed, so a bad cache entry can't leak out. */
export function toConditions(s: State | undefined, now: number): Conditions {
  const out: Conditions = {};
  if (!s) return out;
  const air = s.air && now - s.air.at <= MAX_AGE.air ? s.air : undefined;
  const sea = s.sea && now - s.sea.at <= MAX_AGE.sea ? s.sea : undefined;
  const a = air?.data;
  if (a) {
    if (PRECIPS.includes(a.precip as Precip)) out.precip = a.precip;
    if (a.thunder === true) out.thunder = true;
    if (OBSCS.includes(a.obsc as Obsc)) out.obsc = a.obsc;
  }
  for (const [k, v] of [
    ['cloud', a?.cloud],
    ['visMi', a?.visMi],
    ['windKt', a?.windKt],
    ['gustKt', a?.gustKt],
    ['windDeg', a?.windDeg],
    ['humidity', a?.humidity],
    ['tempF', a?.tempF],
    ['swellFt', sea?.data.swellFt],
    ['periodS', sea?.data.periodS],
    ['waterF', sea?.data.waterF],
  ] as const)
    if (num(v) !== undefined) out[k] = v;
  // the theme: only when the observation said something about the sky itself
  if (out.precip || out.thunder || out.obsc || out.cloud !== undefined || out.visMi !== undefined) out.sky = skyFor(out);
  const at = Math.max(air?.at ?? 0, sea?.at ?? 0);
  if (at > 0 && Object.keys(out).length) out.updated = new Date(at).toISOString();
  return out;
}

// ---- Cache and route ------------------------------------------------------------------------------

export interface CacheLike {
  match(key: Request): Promise<Response | undefined>;
  put(key: Request, res: Response): Promise<void>;
}
export interface Deps {
  fetch: Fetch;
  cache?: CacheLike;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
  timeout?: number;
}

// Internal key; bump the version when State changes shape.
const KEY = 'https://renegadesportfishingsd.com/__cache/conditions.v2';
let inFlight: Promise<State> | null = null; // one refresh at a time per isolate

async function readState(cache: CacheLike | undefined): Promise<State | undefined> {
  try {
    const hit = await cache?.match(new Request(KEY));
    const s = hit ? ((await hit.json()) as State) : undefined;
    return s && typeof s === 'object' && num(s.checked) !== undefined ? s : undefined;
  } catch {
    return undefined;
  }
}

function update(deps: Deps, prev: State | undefined): Promise<State> {
  if (inFlight) return inFlight;
  const run = (async () => {
    const now = deps.now();
    const next = await refresh(deps.fetch, now, prev, deps.timeout);
    try {
      // Cloudflare keeps the entry for its own max-age; freshness is decided from `checked`, not by the cache.
      await deps.cache?.put(
        new Request(KEY),
        new Response(JSON.stringify(next), {
          headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' },
        }),
      );
    } catch {}
    return next;
  })().finally(() => {
    inFlight = null;
  });
  inFlight = run;
  return run;
}

export const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff',
} as const;

/** The route. Always 200 with valid JSON. */
export async function conditionsResponse(deps: Deps): Promise<Response> {
  let state: State | undefined;
  try {
    const now = deps.now();
    state = await readState(deps.cache);
    const age = state ? now - state.checked : Infinity;
    const fresh = state && age < (state.complete ? FRESH : FRESH_PARTIAL);
    if (!fresh) {
      const job = update(deps, state);
      deps.waitUntil(job.catch(() => {})); // finish and cache even if the visitor has gone
      if (!state || age >= (state.complete ? FRESH : FRESH_PARTIAL) + STALE) state = await job;
    }
  } catch {}
  const body = toConditions(state, deps.now());
  const good = state?.complete && Object.keys(body).length > 0;
  return new Response(JSON.stringify(body), {
    headers: { ...JSON_HEADERS, 'cache-control': good ? 'public, max-age=120' : 'public, max-age=60' },
  });
}

/** For tests only. */
export const _reset = () => {
  inFlight = null;
};
