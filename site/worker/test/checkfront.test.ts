// Checkfront Worker tests (Dec 14, 2026). Usage: npm run test:worker
// Fixtures `cf-constructed-*.json` are CONSTRUCTED, not recorded: no Checkfront account exists. They follow the
// documented response formats (checkfront-api.readthedocs.io ref/item "Rated Response", ref/booking/session,
// ref/booking/form; overview/response) and, for booking/create, the fields Checkfront's PHP SDK cart example reads
// (`request.status`, `request.data.url`, `request.error.details`). Ids, names, prices and dates are made up. Re-check
// them against real responses at go-live (packet/checkfront-setup.md).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  config,
  mapItems,
  mapForm,
  loadTrips,
  tripsResponse,
  quote,
  form,
  create,
  checkInput,
  safePaymentUrl,
  formEncode,
  plain,
  sdOffset,
  readJson,
  _reset,
  FRESH,
  STALE,
  HORIZON_DAYS,
  CHUNK_DAYS,
  type Deps,
} from '../checkfront.ts';
import worker from '../api.ts';

const fx = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const RANGE = fx('cf-constructed-items-rated-range.json');
const RATED = fx('cf-constructed-item-101-rated.json');
const SOLDOUT = fx('cf-constructed-item-101-soldout.json');
const SESSION = fx('cf-constructed-session.json');
const FORM = fx('cf-constructed-booking-form.json');
const CREATE_OK = fx('cf-constructed-create-ok.json');
const CREATE_ERR = fx('cf-constructed-create-error.json');
const AUTH_ERR = fx('cf-constructed-auth-error.json');

const NOW = Date.parse('2027-04-20T19:00:00Z'); // noon in San Diego, Apr 20, 2027
const KEY = 'test-key-not-real';
const SECRET = 'test-secret-not-real';
const ENV = { CHECKFRONT_HOST: 'renegade-test.checkfront.com', CHECKFRONT_KEY: KEY, CHECKFRONT_SECRET: SECRET, CHECKFRONT_FEE_PERCENT: '0' };
const ITEMS = new Map([
  [101, { trip: 'overnight' as const, kind: 'open-party' as const, max: 20 }],
  [201, { trip: 'overnight' as const, kind: 'charter' as const, max: 20 }],
]);
const ORIGIN = 'https://renegadesportfishingsd.com';
const SESSION_ID = SESSION.booking.session.id as string;

interface Call {
  url: URL;
  method: string;
  headers: Record<string, string>;
  body: URLSearchParams;
}
type Handler = (c: Call) => Response | Promise<Response>;
const ok = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

function fakeFetch(handler: Handler) {
  const calls: Call[] = [];
  const fetch = async (url: string, init: RequestInit = {}) => {
    const c: Call = {
      url: new URL(url),
      method: init.method ?? 'GET',
      headers: Object.fromEntries(Object.entries((init.headers ?? {}) as Record<string, string>).map(([k, v]) => [k.toLowerCase(), v])),
      body: new URLSearchParams(typeof init.body === 'string' ? init.body : ''),
    };
    calls.push(c);
    return handler(c);
  };
  return { fetch, calls };
}
function memCache() {
  const m = new Map<string, string>();
  return {
    store: m,
    match: async (k: Request) => (m.has(k.url) ? new Response(m.get(k.url)) : undefined),
    put: async (k: Request, r: Response) => void m.set(k.url, await r.text()),
  };
}
function deps(handler: Handler, extra: Partial<Deps> = {}) {
  const f = fakeFetch(handler);
  const pending: Promise<unknown>[] = [];
  const d: Deps & { calls: Call[]; pending: Promise<unknown>[] } = {
    fetch: f.fetch,
    cache: memCache(),
    now: () => NOW,
    waitUntil: (p) => void pending.push(p),
    timeout: 50,
    calls: f.calls,
    pending,
    ...extra,
  };
  return d;
}
/** Checkfront as the docs describe it, answering by path. */
const checkfront: Handler = (c) => {
  const p = c.url.pathname;
  if (p === '/api/3.0/item') return ok(RANGE);
  if (p === '/api/3.0/item/101') return ok(RATED);
  if (p === '/api/3.0/booking/session') return ok(SESSION);
  if (p === '/api/3.0/booking/form') return ok(FORM);
  if (p === '/api/3.0/booking/create') return ok(CREATE_OK);
  return ok({ error: 'not found' }, 404);
};
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { origin: ORIGIN, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const GOOD_FORM = { customer_name: 'Pat Angler', customer_email: 'pat@example.com', customer_tos_agree: true, passport: 'yes' };

beforeEach(() => _reset(ITEMS));

// ── Config ─────────────────────────────────────────────────────────────────────────────────────────────────────────

test('config: secrets missing or malformed → off; host normalised; fee parsed', () => {
  assert.equal(config({}), undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_SECRET: '' }), undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_HOST: 'not a host' }), undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_HOST: 'evil.com/path?x' }), undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_PARAM: 'guests]&x[' }), undefined);
  const c = config({ ...ENV, CHECKFRONT_HOST: 'https://Renegade-Test.checkfront.com/' })!;
  assert.equal(c.host, 'renegade-test.checkfront.com');
  assert.equal(c.auth, 'Basic ' + Buffer.from(`${KEY}:${SECRET}`).toString('base64'));
  assert.equal(c.param, 'guests');
  assert.equal(c.feePercent, 0);
  assert.equal(config({ ...ENV, CHECKFRONT_FEE_PERCENT: '3' })!.feePercent, 3);
  assert.equal(config({ ...ENV, CHECKFRONT_FEE_PERCENT: '' })!.feePercent, undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_FEE_PERCENT: 'lots' })!.feePercent, undefined);
  assert.equal(config({ ...ENV, CHECKFRONT_FEE_PERCENT: '45' })!.feePercent, undefined);
});

test('helpers: form encoding as PHP http_build_query, plain text, San Diego offset, payment URL guard', () => {
  assert.equal(
    decodeURIComponent(formEncode({ session_id: 'abc', form: { customer_name: 'A B' }, slip: ['1.2X', '3.4Y'], param: { guests: 2 } })),
    'session_id=abc&form[customer_name]=A+B&slip[]=1.2X&slip[]=3.4Y&param[guests]=2',
  );
  assert.equal(plain('<p>Hi <b>there</b> &amp; you</p><script>alert(1)</script><p>Next</p>'), 'Hi there & you\nNext');
  assert.equal(sdOffset('2027-01-15'), '-08:00');
  assert.equal(sdOffset('2027-07-15'), '-07:00');
  const c = config(ENV)!;
  assert.equal(safePaymentUrl('https://renegade-test.checkfront.com/reserve/x', c), 'https://renegade-test.checkfront.com/reserve/x');
  assert.equal(safePaymentUrl('/reserve/x', c), 'https://renegade-test.checkfront.com/reserve/x');
  assert.equal(safePaymentUrl('https://pay.checkfront.com/x', c), 'https://pay.checkfront.com/x');
  assert.equal(safePaymentUrl('http://renegade-test.checkfront.com/x', c), undefined);
  assert.equal(safePaymentUrl('https://evil.example/x', c), undefined);
  assert.equal(safePaymentUrl('https://checkfront.com.evil.example/x', c), undefined);
  assert.equal(safePaymentUrl('javascript:alert(1)', c), undefined);
});

// ── trips.json ─────────────────────────────────────────────────────────────────────────────────────────────────────

test('mapItems: documented rated range → Availability (our items only, future days, sold out, charter)', () => {
  const list = mapItems(RANGE, config(ENV)!, ITEMS, '2027-04-20');
  assert.deepEqual(list, [
    { id: '101-20270501', trip: 'overnight', kind: 'open-party', start: '2027-05-01', price: 199, seatsOpen: 14, seatsMax: 20 },
    { id: '101-20270508', trip: 'overnight', kind: 'open-party', start: '2027-05-08', price: 199, seatsOpen: 0, seatsMax: 20 },
    { id: '201-20270509', trip: 'overnight', kind: 'charter', start: '2027-05-09', price: 8000 },
    { id: '101-20270515', trip: 'overnight', kind: 'open-party', start: '2027-05-15', price: 215, seatsOpen: 20, seatsMax: 20 },
    { id: '201-20270516', trip: 'overnight', kind: 'charter', start: '2027-05-16', price: 8000, seatsOpen: 0 },
  ]);
});

test('mapItems: fee added for the customer → every price raised; fee undecided → no prices at all', () => {
  const plus = mapItems(RANGE, config({ ...ENV, CHECKFRONT_FEE_PERCENT: '3' })!, ITEMS, '2027-04-20');
  assert.deepEqual(plus.map((a) => a.price), [204.97, 204.97, 8240, 221.45, 8240]);
  const none = mapItems(RANGE, config({ ...ENV, CHECKFRONT_FEE_PERCENT: '' })!, ITEMS, '2027-04-20');
  assert.equal(none.length, 5);
  assert.ok(none.every((a) => !('price' in a)));
});

test('mapItems: junk in, nothing out (never throws)', () => {
  const c = config(ENV)!;
  for (const junk of [null, 'x', 42, [], {}, { items: [] }, { items: { 101: { rate: { dates: { '2027-05-01': {} } } } } }, { items: { 101: { item_id: 101, rate: { dates: { 20270231: { status: 'A', stock: { T: 5, A: 5 } } } } } } }])
    assert.deepEqual(mapItems(junk, c, ITEMS, '2027-04-20'), []);
});

test('loadTrips: one rated query per month-sized range, authenticated as documented, deduplicated', async () => {
  const d = deps(checkfront);
  const list = (await loadTrips(config(ENV)!, d))!;
  assert.equal(list.length, 5);
  assert.equal(d.calls.length, Math.ceil(HORIZON_DAYS / CHUNK_DAYS));
  const first = d.calls[0];
  assert.equal(first.url.origin + first.url.pathname, 'https://renegade-test.checkfront.com/api/3.0/item');
  assert.equal(first.method, 'GET');
  assert.equal(first.headers.authorization, 'Basic ' + Buffer.from(`${KEY}:${SECRET}`).toString('base64'));
  assert.equal(first.headers['x-on-behalf'], 'off');
  assert.equal(first.headers.accept, 'application/json');
  assert.equal(first.headers['x-forwarded-for'], undefined); // a cached feed is not one visitor's request
  const q = first.url.searchParams;
  assert.equal(q.get('item_id'), '101,201');
  assert.equal(q.get('start_date'), '20270420');
  assert.equal(q.get('end_date'), '20270520');
  assert.equal(q.get('param[guests]'), '1');
  assert.equal(q.get('rules'), 'soft');
  assert.equal(d.calls.at(-1)!.url.searchParams.get('end_date'), '20271022');
});

test('trips.json: no secrets → [] with no call to anyone', async () => {
  const d = deps(() => assert.fail('must not fetch'));
  const res = await tripsResponse({}, d);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60');
  assert.deepEqual(await res.json(), []);
});

test('trips.json: no Checkfront item ids in trips.ts yet → [] with no call', async () => {
  _reset(new Map());
  const d = deps(() => assert.fail('must not fetch'));
  assert.deepEqual(await (await tripsResponse(ENV, d)).json(), []);
});

test('trips.json: cached 5 minutes, then refetched; secrets never in the body', async () => {
  let t = NOW;
  const d = deps(checkfront, { now: () => t });
  const res = await tripsResponse(ENV, d);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=300');
  const text = await res.text();
  assert.equal(JSON.parse(text).length, 5);
  assert.ok(!text.includes(KEY) && !text.includes(SECRET) && !text.includes('slip') && !text.includes('checkfront.com'));
  const n = d.calls.length;
  t += FRESH - 1;
  assert.equal((await (await tripsResponse(ENV, d)).json()).length, 5);
  assert.equal(d.calls.length, n, 'served from cache');
  t += 2;
  await tripsResponse(ENV, d);
  assert.equal(d.calls.length, 2 * n, 'refetched after 5 minutes');
});

test('trips.json: Checkfront failing → last good list for up to an hour (short cache), then []', async () => {
  let t = NOW;
  let up = true;
  const d = deps((c) => (up ? checkfront(c) : ok({}, 500)), { now: () => t });
  await tripsResponse(ENV, d);
  up = false;
  t += FRESH + 1000;
  const stale = await tripsResponse(ENV, d);
  assert.equal(stale.headers.get('cache-control'), 'public, max-age=60');
  assert.equal((await stale.json()).length, 5);
  t += STALE;
  assert.deepEqual(await (await tripsResponse(ENV, d)).json(), []);
});

test('trips.json: bad credentials, 429, malformed JSON, redirect, timeout, throwing fetch → [] and 200', async () => {
  const cases: Handler[] = [
    () => ok(AUTH_ERR, 401),
    () => ok({}, 429, { 'retry-after': '30' }),
    () => new Response('<html>oops</html>', { status: 200 }),
    () => new Response(null, { status: 301, headers: { location: 'https://x.bookingplatform.app/api/3.0/item' } }),
    (c) => new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })), 80)),
    () => {
      throw new Error('boom');
    },
  ];
  for (const h of cases) {
    _reset(ITEMS);
    const res = await tripsResponse(ENV, deps(h));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
  }
});

// ── POST guard ─────────────────────────────────────────────────────────────────────────────────────────────────────

test('POST guard: same origin, JSON, small bodies only', async () => {
  const status = async (r: Request) => {
    const x = await readJson(r);
    return 'res' in x ? x.res.status : 200;
  };
  assert.equal(await status(post('/api/book/form', {})), 200);
  assert.equal(await status(post('/api/book/form', {}, { origin: '' })), 403);
  assert.equal(await status(post('/api/book/form', {}, { origin: 'https://evil.example' })), 403);
  assert.equal(await status(post('/api/book/form', {}, { 'sec-fetch-site': 'cross-site' })), 403);
  assert.equal(await status(post('/api/book/form', {}, { 'content-type': 'application/x-www-form-urlencoded' })), 415);
  assert.equal(await status(post('/api/book/form', {}, { 'content-type': 'text/plain' })), 415);
  assert.equal(await status(post('/api/book/form', 'x'.repeat(20000))), 413);
  assert.equal(await status(post('/api/book/form', '{not json')), 400);
  assert.equal(await status(post('/api/book/form', '[1,2]')), 400);
});

// ── quote ──────────────────────────────────────────────────────────────────────────────────────────────────────────

test('quote: rated item → SLIP → session → all-in total; SLIP never reaches the browser', async () => {
  const d = deps(checkfront);
  const res = await quote(post('/api/book/quote', { id: '101-20270501', guests: 3 }), ENV, d);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const text = await res.text();
  assert.deepEqual(JSON.parse(text), { session: SESSION_ID, trip: 'overnight', kind: 'open-party', date: '2027-05-01', guests: 3, max: 14, total: 597 });
  assert.ok(!text.includes('slip') && !text.includes('X1-guests') && !text.includes(SECRET));
  const [rated, sess] = d.calls;
  assert.equal(rated.url.pathname, '/api/3.0/item/101');
  assert.equal(rated.url.searchParams.get('start_date'), '20270501');
  assert.equal(rated.url.searchParams.get('end_date'), '20270501');
  assert.equal(rated.url.searchParams.get('param[guests]'), '3');
  assert.equal(rated.headers['x-forwarded-for'], '203.0.113.7');
  assert.equal(sess.method, 'POST');
  assert.equal(sess.url.pathname, '/api/3.0/booking/session');
  assert.equal(sess.headers['content-type'], 'application/x-www-form-urlencoded');
  assert.deepEqual(sess.body.getAll('slip[]'), ['101.20270501X1-guests.3']);
});

test('quote: card fee added → total raised; custom guest parameter used', async () => {
  const d = deps(checkfront);
  const res = await quote(post('/api/book/quote', { id: '101-20270501', guests: 3 }), { ...ENV, CHECKFRONT_FEE_PERCENT: '3', CHECKFRONT_PARAM: 'anglers' }, d);
  assert.equal((await res.json()).total, 614.91);
  assert.equal(d.calls[0].url.searchParams.get('param[anglers]'), '3');
});

test('quote: refuses anything not ours or not sane, before calling Checkfront', async () => {
  const d = deps(() => assert.fail('must not fetch'));
  for (const body of [
    {},
    { id: '101-20270501' },
    { id: '101-20270501', guests: 0 },
    { id: '101-20270501', guests: 2.5 },
    { id: '101-20270501', guests: 21 }, // over the trip's own limit
    { id: '101-20270501', guests: '3; drop' },
    { id: '999-20270501', guests: 1 }, // not one of our items
    { id: '101-20270231', guests: 1 }, // no such date
    { id: '101-20270101', guests: 1 }, // in the past
    { id: '101-20290101', guests: 1 }, // too far ahead
    { id: '101.20270501X1-guests.3', guests: 1 }, // a SLIP is never accepted from the browser
    { id: ['101-20270501'], guests: 1 },
  ])
    assert.equal((await quote(post('/api/book/quote', body), ENV, d)).status, 400, JSON.stringify(body));
});

test('quote: not configured or fee undecided → 503 unavailable, no call', async () => {
  const d = deps(() => assert.fail('must not fetch'));
  for (const env of [{}, { ...ENV, CHECKFRONT_FEE_PERCENT: '' }]) {
    const res = await quote(post('/api/book/quote', { id: '101-20270501', guests: 1 }), env, d);
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), { error: 'unavailable' });
  }
});

test('quote: sold out → 409; throttled → 503 busy with Retry-After; down → 503', async () => {
  const sold = await quote(post('/api/book/quote', { id: '101-20270501', guests: 1 }), ENV, deps(() => ok(SOLDOUT)));
  assert.equal(sold.status, 409);
  assert.deepEqual(await sold.json(), { error: 'sold-out', available: 0 });
  const busy = await quote(post('/api/book/quote', { id: '101-20270501', guests: 1 }), ENV, deps(() => ok({}, 429, { 'retry-after': '12' })));
  assert.equal(busy.status, 503);
  assert.equal(busy.headers.get('retry-after'), '12');
  assert.deepEqual(await busy.json(), { error: 'busy' });
  const down = await quote(post('/api/book/quote', { id: '101-20270501', guests: 1 }), ENV, deps(() => ok(AUTH_ERR, 403)));
  assert.equal(down.status, 503);
  // Session holding something else than our item (e.g. account misconfigured) → refused
  const odd = JSON.parse(JSON.stringify(SESSION));
  odd.booking.session.item['1'].item_id = 999;
  const bad = await quote(post('/api/book/quote', { id: '101-20270501', guests: 1 }), ENV, deps((c) => (c.url.pathname.endsWith('session') ? ok(odd) : checkfront(c))));
  assert.equal(bad.status, 503);
});

// ── form ───────────────────────────────────────────────────────────────────────────────────────────────────────────

test('form: customer fields only, in order, with types, options, required and the policy as plain text', async () => {
  const d = deps(checkfront);
  const res = await form(post('/api/book/form', {}), ENV, d);
  assert.equal(res.status, 200);
  const { fields } = await res.json();
  assert.deepEqual(fields, [
    { id: 'customer_name', label: 'Name', type: 'text', required: true },
    { id: 'customer_tos_agree', label: 'I have read and agreed to the Terms of Service', type: 'checkbox', required: true, policy: "Trips depart on time.\nRefunds per the landing's policy & weather calls." },
    { id: 'customer_email', label: 'E-mail', type: 'email', required: true },
    { id: 'customer_phone', label: 'Phone', type: 'tel', required: false },
    { id: 'customer_country', label: 'Country', type: 'select', required: false, value: 'US', options: [{ value: 'US', label: 'United States' }, { value: 'MX', label: 'Mexico' }, { value: 'CA', label: 'Canada' }] },
    { id: 'passport', label: 'Passport for Mexico waters?', type: 'select', required: true, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
    { id: 'note', label: 'Note', type: 'textarea', required: false },
  ]);
  // cached: a second call does not reach Checkfront
  await Promise.all(d.pending);
  const n = d.calls.length;
  await form(post('/api/book/form', {}), ENV, d);
  assert.equal(d.calls.length, n);
  assert.equal(mapForm({ nope: 1 }), null);
});

test('checkInput: required, formats, options, lengths; unknown keys dropped', () => {
  const fields = mapForm(FORM)!;
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, evil_extra: 'x', customer_phone: ' 619-555-0100 ' }), {
    form: { customer_name: 'Pat Angler', customer_tos_agree: '1', customer_email: 'pat@example.com', customer_phone: '619-555-0100', passport: 'yes' },
  });
  assert.deepEqual(checkInput(fields, {}), { bad: ['customer_name', 'customer_tos_agree', 'customer_email', 'passport'] });
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, customer_tos_agree: false }), { bad: ['customer_tos_agree'] });
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, customer_email: 'nope' }), { bad: ['customer_email'] });
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, passport: 'maybe' }), { bad: ['passport'] });
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, customer_name: 'x'.repeat(201) }), { bad: ['customer_name'] });
  assert.deepEqual(checkInput(fields, { ...GOOD_FORM, customer_phone: 'call me' }), { bad: ['customer_phone'] });
  assert.deepEqual(checkInput(fields, 'junk'), { bad: ['customer_name', 'customer_tos_agree', 'customer_email', 'passport'] });
});

// ── create ─────────────────────────────────────────────────────────────────────────────────────────────────────────

test('create: session re-read and checked, then booking/create → booking id and payment URL', async () => {
  const d = deps(checkfront);
  const res = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: { ...GOOD_FORM, evil_extra: 'x' } }), ENV, d);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { booking: 'RNGD-280501', url: 'https://renegade-test.checkfront.com/reserve/booking/RNGD-280501?CFX=a1b2c3' });
  const read = d.calls.find((c) => c.url.pathname === '/api/3.0/booking/session')!;
  assert.equal(read.method, 'GET');
  assert.equal(read.url.searchParams.get('session_id'), SESSION_ID);
  const made = d.calls.find((c) => c.url.pathname === '/api/3.0/booking/create')!;
  assert.equal(made.method, 'POST');
  assert.equal(made.headers['x-forwarded-for'], '203.0.113.7');
  assert.equal(made.body.get('session_id'), SESSION_ID);
  assert.equal(made.body.get('form[customer_name]'), 'Pat Angler');
  assert.equal(made.body.get('form[customer_tos_agree]'), '1');
  assert.equal(made.body.get('form[passport]'), 'yes');
  assert.equal(made.body.get('form[evil_extra]'), null);
});

test('create: the client never sets the price: a different total → 409 with the real one, no booking made', async () => {
  const d = deps(checkfront);
  const res = await create(post('/api/book/create', { session: SESSION_ID, total: 1, form: GOOD_FORM }), ENV, d);
  assert.equal(res.status, 409);
  assert.deepEqual(await res.json(), { error: 'price-changed', total: 597 });
  assert.ok(!d.calls.some((c) => c.url.pathname.endsWith('/create')));
  // With the fee added, the shown total includes it
  const plus = await create(post('/api/book/create', { session: SESSION_ID, total: 614.91, form: GOOD_FORM }), { ...ENV, CHECKFRONT_FEE_PERCENT: '3' }, deps(checkfront));
  assert.equal(plus.status, 200);
});

test('create: bad input → 400 naming the fields; bad session id → 400; foreign session → 400; expired → 409', async () => {
  const d = deps(checkfront);
  const missing = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: { customer_name: 'Pat' } }), ENV, d);
  assert.equal(missing.status, 400);
  assert.deepEqual(await missing.json(), { error: 'invalid', fields: ['customer_tos_agree', 'customer_email', 'passport'] });
  assert.ok(!d.calls.some((c) => c.url.pathname.endsWith('/create')));
  for (const body of [{ session: 'x', total: 597, form: GOOD_FORM }, { session: SESSION_ID, total: '597', form: GOOD_FORM }, { session: '../../x', total: 597, form: GOOD_FORM }])
    assert.equal((await create(post('/api/book/create', body), ENV, deps(checkfront))).status, 400);
  const odd = JSON.parse(JSON.stringify(SESSION));
  odd.booking.session.item['1'].item_id = 999;
  const foreign = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }), ENV, deps((c) => (c.url.pathname.endsWith('session') ? ok(odd) : checkfront(c))));
  assert.equal(foreign.status, 400);
  const other = JSON.parse(JSON.stringify(SESSION));
  other.booking.session.id = 'newsession0000000000000';
  const expired = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }), ENV, deps((c) => (c.url.pathname.endsWith('session') ? ok(other) : checkfront(c))));
  assert.equal(expired.status, 409);
  assert.deepEqual(await expired.json(), { error: 'expired' });
});

test("create: Checkfront refuses → 422 with its reason as plain text; no usable payment URL → 502; down → 503", async () => {
  const refused = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }), ENV, deps((c) => (c.url.pathname.endsWith('/create') ? ok(CREATE_ERR) : checkfront(c))));
  assert.equal(refused.status, 422);
  assert.deepEqual(await refused.json(), { error: 'rejected', message: 'Please fill in Passport for Mexico waters?' });
  const evil = JSON.parse(JSON.stringify(CREATE_OK));
  evil.request.data.url = 'https://evil.example/pay';
  const nourl = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }), ENV, deps((c) => (c.url.pathname.endsWith('/create') ? ok(evil) : checkfront(c))));
  assert.equal(nourl.status, 502);
  assert.deepEqual(await nourl.json(), { error: 'unavailable', booking: 'RNGD-280501' });
  const down = await create(post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }), ENV, deps((c) => (c.url.pathname.endsWith('/create') ? ok({}, 502) : checkfront(c))));
  assert.equal(down.status, 503);
  const timeout = await create(
    post('/api/book/create', { session: SESSION_ID, total: 597, form: GOOD_FORM }),
    ENV,
    deps((c) => (c.url.pathname.endsWith('/create') ? Promise.reject(Object.assign(new Error('t'), { name: 'AbortError' })) : checkfront(c))),
  );
  assert.equal(timeout.status, 503);
});

// ── Router ─────────────────────────────────────────────────────────────────────────────────────────────────────────

test('router: book routes are POST only; with no secrets they answer 503 and trips.json []', async () => {
  const env = { ASSETS: { fetch: async () => new Response('asset') } };
  const ctx = { waitUntil: () => {} };
  for (const r of ['quote', 'form', 'create']) {
    const get = await worker.fetch(new Request(`${ORIGIN}/api/book/${r}`), env, ctx);
    assert.equal(get.status, 405);
    assert.equal(get.headers.get('allow'), 'POST');
    const p = await worker.fetch(post(`/api/book/${r}`, { id: '101-20270501', guests: 1, session: SESSION_ID, total: 1, form: {} }), env, ctx);
    assert.equal(p.status, 503);
    assert.deepEqual(await p.json(), { error: 'unavailable' });
  }
  const cross = await worker.fetch(post('/api/book/quote', {}, { origin: 'https://evil.example' }), env, ctx);
  assert.equal(cross.status, 403);
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/api/book/nope`, { method: 'POST' }), env, ctx)).status, 404);
  assert.deepEqual(await (await worker.fetch(new Request(`${ORIGIN}/api/trips.json`), env, ctx)).json(), []);
});
