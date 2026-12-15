// Worker tests (05 task 6). Usage: npm run test:worker
// Fixtures: nws-ksan-clear-2026-12-14.json and ndbc-46232-2026-12-14.txt are REAL responses recorded on
// Dec 14, 2026 (21:30 UTC observation). The rain, fog, overcast and missing-value cases are the real payload
// with fields edited to what NWS and NDBC send in those conditions.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parseNws,
  parseNdbc,
  skyOf,
  airOf,
  refresh,
  toConditions,
  conditionsResponse,
  _reset,
  NWS_URL,
  NDBC_URL,
  USER_AGENT,
  FRESH,
  STALE,
  type CacheLike,
  type Fetch,
} from '../conditions.ts';
import worker from '../api.ts';

const fx = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
const NWS = JSON.parse(fx('nws-ksan-clear-2026-12-14.json'));
const NDBC = fx('ndbc-46232-2026-12-14.txt');
const NOW = Date.parse('2026-12-14T22:10:00Z');
const nws = (props: Record<string, unknown>) => ({ ...NWS, properties: { ...NWS.properties, ...props } });

/** What the recorded clear afternoon says about the air. */
const AIR = { cloud: 0, visMi: 10, windKt: 5, windDeg: 250, humidity: 22, tempF: 72 };

beforeEach(() => _reset());

// ---- Parsing ----------------------------------------------------------------------------------------

test('real NWS sample: clear, 72 °F', () => {
  assert.deepEqual(parseNws(NWS, NOW), { at: Date.parse('2026-12-14T21:30:00Z'), data: AIR });
});

test('real NDBC sample: newest row', () => {
  // 2026 12 14 21 26: WVHT 1.1 m, DPD 12 s, WTMP 21.4 °C
  assert.deepEqual(parseNdbc(NDBC, NOW), {
    at: Date.parse('2026-12-14T21:26:00Z'),
    data: { swellFt: 3.6, periodS: 12, waterF: 71 },
  });
});

test('sky mapping', () => {
  const p = NWS.properties;
  const sky = (o: Record<string, unknown>) => skyOf({ ...p, ...o });
  assert.equal(sky({}), 'clear');
  // light rain and drizzle are a grey sky with rain over it; the storm theme starts at moderate rain
  assert.equal(sky({ textDescription: 'Light Rain', presentWeather: [{ intensity: 'light', weather: 'rain', rawString: '-RA' }] }), 'overcast');
  assert.equal(sky({ textDescription: 'Rain', presentWeather: [{ intensity: null, weather: 'rain', rawString: 'RA' }] }), 'storm');
  assert.equal(sky({ textDescription: 'Thunderstorms', presentWeather: [] }), 'storm');
  // rain that fell in the last hour is not rain now
  assert.equal(sky({ precipitationLastHour: { value: 0.5, qualityControl: 'V' } }), 'clear');
  assert.equal(
    sky({
      textDescription: 'Fog/Mist',
      presentWeather: [{ weather: 'fog_mist', rawString: 'BR' }],
      visibility: { value: 805, qualityControl: 'V' },
      cloudLayers: [{ base: { value: 60 }, amount: 'VV' }],
    }),
    'fog',
  );
  // Haze/mist with good visibility under a marine layer is overcast, not fog
  assert.equal(
    sky({
      textDescription: 'Fog/Mist',
      presentWeather: [{ weather: 'fog_mist', rawString: 'BR' }],
      visibility: { value: 6437, qualityControl: 'V' },
      cloudLayers: [{ base: { value: 300 }, amount: 'OVC' }],
    }),
    'overcast',
  );
  assert.equal(sky({ textDescription: 'Mostly Cloudy', cloudLayers: [{ amount: 'FEW' }, { amount: 'BKN' }] }), 'overcast');
  assert.equal(sky({ textDescription: 'Partly Cloudy', cloudLayers: [{ amount: 'SCT' }] }), 'clear');
  assert.equal(sky({ textDescription: 'Overcast', cloudLayers: [] }), 'overcast');
  assert.equal(sky({ textDescription: '', cloudLayers: [], visibility: { value: null } }), undefined);
});

test('what is falling, how hard, and what is in the air', () => {
  const p = NWS.properties;
  const air = (o: Record<string, unknown>) => airOf({ ...p, ...o });
  const wx = (...raw: string[]) => air({ presentWeather: raw.map((rawString) => ({ rawString })) });
  assert.equal(wx('-DZ').precip, 'drizzle');
  assert.equal(wx('DZ', 'BR').precip, 'drizzle');
  assert.equal(wx('DZ', 'BR').obsc, 'mist');
  assert.equal(wx('-RA').precip, 'light');
  assert.equal(wx('-SHRA').precip, 'light');
  assert.equal(wx('RA', 'BR').precip, 'moderate');
  assert.equal(wx('+RA').precip, 'heavy');
  assert.equal(wx('-RA', '+SHRA').precip, 'heavy'); // the hardest group wins
  assert.deepEqual([wx('+TSRA').precip, wx('+TSRA').thunder], ['heavy', true]);
  // showers or a storm near the field: nothing is falling HERE, but lightning shows
  assert.equal(wx('VCSH').precip, undefined);
  assert.deepEqual([wx('VCTS').precip, wx('VCTS').thunder], [undefined, true]);
  assert.equal(wx('FG').obsc, 'fog');
  assert.equal(wx('HZ').obsc, 'haze');
  assert.equal(wx('FU').obsc, 'smoke');
  assert.equal(wx('FU', 'HZ').obsc, 'smoke');
  // the API's own words, when a group has no raw string
  assert.equal(air({ presentWeather: [{ intensity: 'heavy', weather: 'rain' }] }).precip, 'heavy');
  assert.equal(air({ presentWeather: [{ intensity: 'light', weather: 'drizzle' }] }).precip, 'drizzle');
  assert.equal(air({ presentWeather: [{ weather: 'thunderstorms', rawString: 'TS' }] }).thunder, true);
  // no groups at all: the description
  assert.equal(air({ textDescription: 'Heavy Rain and Fog/Mist' }).precip, 'heavy');
  assert.equal(air({ textDescription: 'Light Drizzle' }).precip, 'drizzle');
  assert.equal(air({ textDescription: 'Smoke' }).obsc, 'smoke');
  assert.equal(air({ textDescription: 'Showers in Vicinity' }).precip, undefined);
  // wind, gust, direction, humidity, visibility, cloud
  const windy = air({
    windSpeed: { value: 37.04, qualityControl: 'V' },
    windGust: { value: 55.56, qualityControl: 'V' },
    windDirection: { value: 60, qualityControl: 'V' },
    relativeHumidity: { value: 8.6, qualityControl: 'V' },
    visibility: { value: 8046.72, qualityControl: 'V' },
    cloudLayers: [{ amount: 'FEW' }, { amount: 'SCT' }],
  });
  assert.deepEqual(windy, { visMi: 5, cloud: 2, windKt: 20, gustKt: 30, windDeg: 60, humidity: 9, tempF: 72 });
  // a calm report has no direction; a value that failed quality control is left out
  assert.equal(air({ windSpeed: { value: 0, qualityControl: 'V' } }).windDeg, undefined);
  assert.equal(air({ windSpeed: { value: 30, qualityControl: 'X' } }).windKt, undefined);
});

test('NWS: stale, rejected or broken observations', () => {
  assert.equal(parseNws(nws({ timestamp: '2026-12-14T17:00:00+00:00' }), NOW), null); // over 3 h old
  assert.equal(parseNws({}, NOW), null);
  assert.equal(parseNws(null, NOW), null);
  assert.equal(parseNws('<html>', NOW), null);
  const r = parseNws(nws({ temperature: { value: 22, qualityControl: 'X' } }), NOW);
  assert.deepEqual(r?.data, (({ tempF, ...rest }) => rest)(AIR));
});

test('NDBC: missing values fall back to older rows, then give up', () => {
  const head = NDBC.split('\n').slice(0, 2).join('\n');
  const rows = [
    '2026 12 14 21 56  MM   MM   MM    MM    MM    MM  MM     MM    MM    MM    MM   MM   MM    MM',
    '2026 12 14 21 26  MM   MM   MM   0.8     9   6.1 271     MM    MM    MM    MM   MM   MM    MM',
    '2026 12 14 20 56  MM   MM   MM   1.1    12   7.5 271     MM    MM  16.2    MM   MM   MM    MM',
  ];
  assert.deepEqual(parseNdbc([head, ...rows].join('\n'), NOW)?.data, { swellFt: 2.6, periodS: 9, waterF: 61 });
  const old = '2026 12 14 10 00  MM   MM   MM   0.8     9   6.1 271     MM    MM  16.0    MM   MM   MM    MM';
  assert.equal(parseNdbc([head, old].join('\n'), NOW), null); // over 6 h old
  assert.equal(parseNdbc('', NOW), null);
  assert.equal(parseNdbc('<!DOCTYPE html><html>Service Unavailable</html>', NOW), null);
  assert.equal(parseNdbc([head, rows[0]].join('\n'), NOW), null);
});

test('output omits what is missing; empty state is {}', () => {
  assert.deepEqual(toConditions(undefined, NOW), {});
  assert.deepEqual(toConditions({ checked: NOW, complete: false }, NOW), {});
  const c = toConditions(
    { checked: NOW, complete: false, air: { at: NOW - 60e3, data: { obsc: 'fog', visMi: 0.5 } } },
    NOW,
  );
  assert.deepEqual(c, { obsc: 'fog', visMi: 0.5, sky: 'fog', updated: new Date(NOW - 60e3).toISOString() });
  // a corrupt cache entry can't leak a bad value
  assert.deepEqual(toConditions({ checked: NOW, complete: true, air: { at: NOW, data: { precip: 'hail', obsc: 7, cloud: 'x', thunder: 'yes', sky: 'hail' } as any } }, NOW), {});
  // rain now: the theme and the grade both go out
  const rain = toConditions({ checked: NOW, complete: true, air: { at: NOW, data: { precip: 'heavy', cloud: 4, visMi: 1.5, windKt: 20 } } }, NOW);
  assert.deepEqual([rain.sky, rain.precip, rain.windKt], ['storm', 'heavy', 20]);
});

// ---- Fetching ---------------------------------------------------------------------------------------

type Handler = (url: string, init?: RequestInit) => Response | Promise<Response> | 'hang';
const fakeFetch = (h: Handler) => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const f: Fetch = (url, init) => {
    calls.push({ url, init });
    const r = h(url, init);
    if (r !== 'hang') return Promise.resolve(r);
    return new Promise((_, reject) =>
      init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))),
    );
  };
  return Object.assign(f, { calls });
};
const ok: Handler = (url) =>
  url === NWS_URL ? new Response(JSON.stringify(NWS)) : new Response(NDBC, { status: 206 });

test('both sources: full shape, NWS User-Agent, ranged NDBC request', async () => {
  const f = fakeFetch(ok);
  const s = await refresh(f, NOW);
  assert.equal(s.complete, true);
  assert.deepEqual(toConditions(s, NOW), {
    ...AIR,
    sky: 'clear',
    swellFt: 3.6,
    periodS: 12,
    waterF: 71,
    updated: '2026-12-14T21:30:00.000Z',
  });
  const nwsCall = f.calls.find((c) => c.url === NWS_URL)!;
  const h = nwsCall.init!.headers as Record<string, string>;
  assert.equal(h['user-agent'], USER_AGENT);
  assert.match(USER_AGENT, /renegadesportfishingsd\.com/);
  assert.doesNotMatch(USER_AGENT, /gmail|yahoo|icloud|hotmail/i);
  assert.equal((f.calls.find((c) => c.url === NDBC_URL)!.init!.headers as any).range, 'bytes=0-4095');
});

test('failures: 500, timeout, malformed JSON, network error → partial or empty, never throws', async () => {
  const cases: [string, Handler, object][] = [
    ['NWS 500', (u) => (u === NWS_URL ? new Response('err', { status: 500 }) : ok(u)), { swellFt: 3.6, periodS: 12, waterF: 71 }],
    ['NWS hangs', (u) => (u === NWS_URL ? 'hang' : ok(u)), { swellFt: 3.6, periodS: 12, waterF: 71 }],
    ['NWS malformed', (u) => (u === NWS_URL ? new Response('{"properties":') : ok(u)), { swellFt: 3.6, periodS: 12, waterF: 71 }],
    ['NDBC 503', (u) => (u === NDBC_URL ? new Response('down', { status: 503 }) : ok(u)), { ...AIR, sky: 'clear' }],
    ['NDBC throws', (u) => { if (u === NDBC_URL) throw new TypeError('network'); return ok(u); }, { ...AIR, sky: 'clear' }],
    ['all hang', () => 'hang', {}],
  ];
  for (const [name, h, want] of cases) {
    const t0 = Date.now();
    const s = await refresh(fakeFetch(h), NOW, undefined, 100);
    assert.ok(Date.now() - t0 < 1000, `${name}: timeout honoured`);
    const { updated, ...rest } = toConditions(s, NOW);
    assert.deepEqual(rest, want, name);
    assert.equal(s.complete, false, name);
  }
});

test('a failed source keeps its last good reading while recent', async () => {
  const prev = await refresh(fakeFetch(ok), NOW);
  const later = NOW + 20 * 60e3;
  const s = await refresh(fakeFetch((u) => (u === NWS_URL ? new Response('', { status: 502 }) : ok(u))), later, prev);
  assert.equal(toConditions(s, later).sky, 'clear');
  const muchLater = NOW + 4 * 3600e3; // NWS reading now over 3 h old; buoy row still under 6 h
  const s2 = await refresh(fakeFetch(() => new Response('', { status: 502 })), muchLater, s);
  assert.deepEqual(Object.keys(toConditions(s2, muchLater)).sort(), ['periodS', 'swellFt', 'updated', 'waterF']);
});

// ---- Route and cache --------------------------------------------------------------------------------

const memCache = () => {
  const m = new Map<string, Response>();
  const c: CacheLike = {
    async match(k) {
      return m.get(k.url)?.clone();
    },
    async put(k, r) {
      m.set(k.url, r.clone());
    },
  };
  return Object.assign(c, { m });
};

test('route: 200 JSON; cached while fresh; stale served at once and refreshed in background', async () => {
  const cache = memCache();
  let now = NOW;
  const waits: Promise<unknown>[] = [];
  const f = fakeFetch(ok);
  const deps = { fetch: f, cache, now: () => now, waitUntil: (p: Promise<unknown>) => void waits.push(p) };

  let res = await conditionsResponse(deps);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type')!, /^application\/json/);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=120');
  assert.equal((await res.json()).sky, 'clear');
  assert.equal(f.calls.length, 2);

  now += FRESH - 1000; // still fresh: no upstream calls
  await conditionsResponse(deps);
  assert.equal(f.calls.length, 2);

  now += 2000; // stale: answered from cache, refresh handed to waitUntil
  res = await conditionsResponse(deps);
  assert.equal((await res.json()).waterF, 71);
  await Promise.all(waits);
  assert.equal(f.calls.length, 4);

  now += FRESH + STALE + 1000; // too old to serve: waits for the refresh
  await conditionsResponse(deps);
  assert.equal(f.calls.length, 6);
});

test('route: everything down → 200 {} with a short cache', async () => {
  const deps = {
    fetch: fakeFetch(() => new Response('', { status: 500 })),
    cache: memCache(),
    now: () => NOW,
    waitUntil: () => {},
  };
  const res = await conditionsResponse(deps);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60');
  assert.deepEqual(await res.json(), {});
});

test('route: broken cache and throwing fetch still answer 200', async () => {
  const deps = {
    fetch: () => {
      throw new Error('boom');
    },
    cache: {
      match: async () => new Response('not json'),
      put: async () => {
        throw new Error('quota');
      },
    },
    now: () => NOW,
    waitUntil: () => {},
  };
  const res = await conditionsResponse(deps as any);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {});
});

test('router: assets untouched, unknown /api 404, trips empty list, methods', async () => {
  const env = { ASSETS: { fetch: async (r: Request) => new Response(`asset ${new URL(r.url).pathname}`) } };
  const ctx = { waitUntil: () => {} };
  const go = (path: string, method = 'GET') => worker.fetch(new Request(`https://x.test${path}`, { method }), env, ctx);

  assert.equal(await (await go('/trips/')).text(), 'asset /trips/');
  const nf = await go('/api/nope.json');
  assert.equal(nf.status, 404);
  assert.deepEqual(await nf.json(), { error: 'not found' });
  const trips = await go('/api/trips.json');
  assert.equal(trips.status, 200);
  assert.deepEqual(await trips.json(), []);
  assert.equal((await go('/api/trips.json', 'POST')).status, 405);
  const head = await go('/api/trips.json', 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});
