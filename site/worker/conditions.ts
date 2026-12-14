// /api/conditions.json (04 §5): San Diego's sky, air and sea for the live hero, in the shape scene.ts reads
// (`Conditions` in src/scripts/scene.ts):
//
//   { "sky": "clear" | "overcast" | "fog" | "storm", "tempF": 64, "swellFt": 3.3, "periodS": 12, "waterF": 61,
//     "updated": "2026-12-14T21:30:00.000Z" }
//
// Every field is optional; a field we couldn't get is left out, and `{}` means "no data" (the client then shows a
// clear sky and no readout). Sunrise is not here: the client works it out from the clock (src/lib/sun.ts).
// `updated` is the time of the newest observation used.
//
// Sources, each with its own timeout and try/catch, fetched in parallel:
//   NWS latest observation at KSAN (San Diego airport): sky and air temperature.
//   NDBC buoy 46232 (Point Loma South): wave height, dominant period, water temperature.
//
// Cache (Cache API, per Cloudflare location): checked again after 10 minutes (2 when a source failed); for up
// to an hour after that the last result is served at once while a fresh one is fetched in the background.
// A source that fails keeps its last good reading while that reading is recent enough (MAX_AGE).
// Nothing here throws: whatever happens, the route answers 200 with valid JSON.

import type { Sky } from '../src/data/scenes.ts';

export interface Conditions {
  sky?: Sky;
  tempF?: number;
  swellFt?: number;
  periodS?: number;
  waterF?: number;
  updated?: string;
}

/** What one source gave, with the time it was observed (ms). */
interface Reading<T> {
  at: number;
  data: T;
}
interface Air {
  sky?: Sky;
  tempF?: number;
}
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
export const FRESH = 10 * MIN; // serve as is
export const FRESH_PARTIAL = 2 * MIN; // when a source failed, try again sooner
export const STALE = 60 * MIN; // after FRESH, serve the old result while a new one is fetched
export const UPSTREAM_TIMEOUT = 2500; // ms, per source
/** Oldest reading still worth showing: KSAN reports hourly, the buoy every 30 minutes. */
export const MAX_AGE = { air: 3 * 60 * MIN, sea: 6 * 60 * MIN };

const SKIES: readonly Sky[] = ['clear', 'overcast', 'fog', 'storm'];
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

const PRECIP = /rain|drizzle|shower|thunder|storm|snow|sleet|hail|ice pellets|squall|funnel|tornado/i;
const COVER: Record<string, number> = { SKC: 0, CLR: 0, FEW: 1, SCT: 2, BKN: 3, OVC: 4, VV: 4 };
const FOG_M = 1609.344; // 1 mile (04 §5)

/**
 * Sky from one observation, worst first: any precipitation or thunder → storm; visibility under a mile → fog;
 * broken or overcast cloud (or an obscured sky) → overcast; otherwise clear. Undefined when it tells us nothing.
 */
export function skyOf(p: Record<string, unknown>): Sky | undefined {
  const text = typeof p.textDescription === 'string' ? p.textDescription : '';
  const present = Array.isArray(p.presentWeather) ? p.presentWeather : [];
  const wx = present
    .map((w) => (w && typeof w === 'object' ? `${(w as any).weather ?? ''} ${(w as any).rawString ?? ''}` : ''))
    .join(' ');
  const precip1h = qv(p.precipitationLastHour);
  if (PRECIP.test(wx) || PRECIP.test(text) || (precip1h ?? 0) > 0) return 'storm';

  const vis = qv(p.visibility);
  if (vis !== undefined ? vis < FOG_M : /\bfog\b/i.test(text) && !/mist/i.test(text)) return 'fog';

  const layers = Array.isArray(p.cloudLayers) ? p.cloudLayers : [];
  let cover = -1;
  for (const l of layers) cover = Math.max(cover, COVER[(l as any)?.amount] ?? -1);
  if (cover >= 3) return 'overcast';
  if (cover >= 0) return 'clear';
  // No cloud report: fall back on the words.
  if (/overcast|mostly cloudy|^cloudy/i.test(text)) return 'overcast';
  if (/clear|sunny|fair|partly|few clouds|scattered/i.test(text)) return 'clear';
  return vis !== undefined ? 'clear' : undefined;
}

/** NWS observation JSON → air reading, or null if it isn't one we can use. */
export function parseNws(json: unknown, now: number): Reading<Air> | null {
  const p = (json as any)?.properties;
  if (!p || typeof p !== 'object') return null;
  const at = Date.parse(p.timestamp);
  if (!Number.isFinite(at) || now - at > MAX_AGE.air || at - now > 15 * MIN) return null;
  const data: Air = {};
  const sky = skyOf(p);
  if (sky) data.sky = sky;
  const c = qv(p.temperature);
  if (c !== undefined && c > -30 && c < 55) data.tempF = Math.round(cToF(c));
  return data.sky || data.tempF !== undefined ? { at, data } : null;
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
  if (air?.data.sky && SKIES.includes(air.data.sky)) out.sky = air.data.sky;
  for (const [k, v] of [
    ['tempF', air?.data.tempF],
    ['swellFt', sea?.data.swellFt],
    ['periodS', sea?.data.periodS],
    ['waterF', sea?.data.waterF],
  ] as const)
    if (num(v) !== undefined) out[k] = v;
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
const KEY = 'https://renegadesportfishingsd.com/__cache/conditions.v1';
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
    headers: { ...JSON_HEADERS, 'cache-control': good ? 'public, max-age=300' : 'public, max-age=60' },
  });
}

/** For tests only. */
export const _reset = () => {
  inFlight = null;
};
