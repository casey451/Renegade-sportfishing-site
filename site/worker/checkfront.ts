// Checkfront API v3.0, server to server (Casey, Dec 14, 2026: Checkfront is the booking service; packet/checkfront-setup.md).
// The browser never talks to Checkfront and never sees the key, the secret, a SLIP or a price it could change: it talks
// to our own routes (worker/api.ts), and everything it sends is checked here again.
//
//   GET  /api/trips.json       departures for our calendar, in the provider-neutral `Availability` shape (booking.ts)
//   POST /api/book/quote       { id, guests }            → rated item query → SLIP → booking/session → the session's total
//   POST /api/book/form        {}                        → booking/form, reduced to the fields a customer fills in
//   POST /api/book/create      { session, total, form }  → session re-read and checked → booking/create → payment URL
//
// With no secrets configured every route answers as if nothing were for sale: trips.json is `[]` (the calendar keeps its
// empty state) and the book routes answer 503 `{ "error": "unavailable" }`. Nothing here throws to the caller.
//
// ── What the code relies on, and where it comes from ────────────────────────────────────────────────────────────────
// Read Dec 14, 2026 from https://checkfront-api.readthedocs.io/ (overview/auth, overview/requests, overview/response,
// overview/getting_started, ref/item, ref/booking/session, ref/booking/form, ref/booking/create, guide/how_to) and from
// Checkfront's own PHP SDK (github.com/Checkfront/PHP-SDK: lib/CheckfrontAPI.php, examples/cart/{Cart,create,index}.php).
// VERIFIED in those sources:
//   • Base URL `https://<host>/api/3.0/…` (SDK `api_url`; ref pages). Token pair = HTTP Basic, API Key as username, API
//     Secret as password (overview/auth). Headers `Accept: application/json`, `X-Forwarded-For: <client IP>`,
//     `X-On-Behalf: off` = act as a customer (overview/requests; the SDK cart example uses token auth with `off`).
//   • GET params are a query string; POST bodies are application/x-www-form-urlencoded, arrays as `param[adults]=2`,
//     `form[customer_name]=…` (overview/requests; SDK uses http_build_query). session_id may be a param or a cookie.
//   • Every response has `request.status`, "OK" on success (overview/response). Critical errors (bad credentials) have
//     none of the usual fields. HTTP 429 with `Retry-After` when throttled (getting_started). A migrated account can
//     answer 301 to a bookingplatform.app address (overview/auth): treated as a failure here; update CHECKFRONT_HOST.
//   • GET item (list) answers `items` keyed by item id (SDK cart index.php reads `$response['items']`, each with
//     `rate.slip`, `rate.available`); GET item/{id} answers `item`. Rated query params: `start_date`, `end_date`
//     (YYYYMMDD in the examples), `param[<id>]=<n>`, `item_id` (comma list), `rules` ('soft').
//     `item.rate`: `status` ("AVAILABLE"), `available`, `slip`, `sub_total` ("130.00"), `dates` keyed YYYYMMDD with
//     `status` ("A"), `price` {param: n}, `stock` {T total, B booked, A available, MinA}, `sub_total` (number).
//   • POST booking/session with `slip` (or `slip[]`) → `booking.session.id`, `.total`, `.sub_total`, `.tax_total`,
//     `.due`, `.item` keyed by line id ("1", package add-ons "1.1"…), each with `item_id`, `slip`, `available`.
//     GET booking/session?session_id=… reads it back.
//   • GET booking/form → `booking_form_ui` keyed by field id (plus `msg`, `errors`, `mode`, `_cnf`), each
//     `{ value, define: { required, mask?, layout: { lbl, type, options?, customer: { form, required } } } }`;
//     `booking_policy` is `{ body (HTML), fields: { customer_tos_agree: {…checkbox} } }`.
//   • POST booking/create with `session_id` and `form[...]`; success is `request.status == 'OK'` and the URL to send the
//     customer to (payment or invoice) is `request.data.url`; failure detail is `request.error.details` (SDK create.php).
// ASSUMED (not shown in the docs; check against the real account at go-live, packet/checkfront-setup.md):
//   • A rated query over a date RANGE fills `rate.dates` for every day in it, whatever the range's own `rate.status`.
//     The calendar is built from those per-day entries; a day with stock.T > 0 is a departure.
//   • Per-day `sub_total` for one guest is the per-angler price (open party) or the flat price (charter item).
//   • The booking id on create is `request.data.booking_id` (fallbacks: `request.data.id`, `booking.booking_id`, `booking.id`).
//   • The guest-count parameter id is `guests` unless CHECKFRONT_PARAM says otherwise (the account's own param id).
//   • Taxes: none configured. The calendar price is the per-day sub_total (+ the fee below), so a tax would be missed there;
//     the book page's total is the session's `total`, which includes tax.
// Fee (03, SB 478: a price shown must include mandatory fees): CHECKFRONT_FEE_PERCENT is Casey's fee decision. "0" = the
// 3% is absorbed (or already inside Checkfront's prices); "3" = it is added for the customer, so every price we show is
// raised by 3%. UNSET = no decision yet: trips.json carries no prices and the book routes refuse (503), so no price
// without its fee can ever be shown.

import { TRIPS, type TripLength } from '../src/data/trips.ts';
import type { Availability, BookingKind } from '../src/scripts/booking.ts';
import { JSON_HEADERS, type CacheLike } from './conditions.ts';

export interface CheckfrontEnv {
  CHECKFRONT_HOST?: string;
  CHECKFRONT_KEY?: string;
  CHECKFRONT_SECRET?: string;
  /** The account's guest-count parameter id (Manage / Settings / Configure). Default `guests`. */
  CHECKFRONT_PARAM?: string;
  /** Casey's card-fee decision: "0" absorbed, "3" added for the customer. Unset = no prices, no booking. */
  CHECKFRONT_FEE_PERCENT?: string;
}
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
export interface Deps {
  fetch: Fetch;
  cache?: CacheLike;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
  /** ms; tests pass a small one. */
  timeout?: number;
}

export const TIMEOUT = 4000; // ms, reads (item, form, session)
export const CREATE_TIMEOUT = 8000; // ms, booking/create (Checkfront may talk to its payment gateway)
export const FRESH = 5 * 60e3; // trips.json and booking/form: refetched after 5 minutes
export const STALE = 60 * 60e3; // last good trips list served for up to an hour while Checkfront fails
export const HORIZON_DAYS = 186; // about six months of departures
export const CHUNK_DAYS = 31; // one rated query per month-sized range, in parallel
export const MAX_BODY = 16 * 1024; // bytes, POST bodies
export const MAX_GUESTS = 60; // sanity cap before the trip's own limit

const TZ = 'America/Los_Angeles';
const ID_RE = /^(\d{1,9})-(\d{8})$/; // our availability id: `<item_id>-<YYYYMMDD>`
const SESSION_RE = /^[A-Za-z0-9_-]{8,128}$/;

// ── Config ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Config {
  host: string;
  auth: string;
  param: string;
  feePercent: number | undefined;
}

/** Undefined when the secrets are missing or malformed: every route then answers "nothing for sale". */
export function config(env: CheckfrontEnv): Config | undefined {
  const host = (env.CHECKFRONT_HOST ?? '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
  const key = (env.CHECKFRONT_KEY ?? '').trim();
  const secret = (env.CHECKFRONT_SECRET ?? '').trim();
  if (!key || !secret || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) return undefined;
  const param = (env.CHECKFRONT_PARAM ?? '').trim() || 'guests';
  if (!/^[a-z0-9_]{1,40}$/i.test(param)) return undefined;
  const feeRaw = (env.CHECKFRONT_FEE_PERCENT ?? '').trim();
  const fee = feeRaw === '' ? undefined : Number(feeRaw);
  return {
    host,
    auth: 'Basic ' + btoa(`${key}:${secret}`),
    param,
    feePercent: fee !== undefined && Number.isFinite(fee) && fee >= 0 && fee <= 10 ? fee : undefined,
  };
}

/** The Checkfront items the site sells, from src/data/trips.ts (`booking.checkfront`). Nothing else can be quoted. */
export function itemMap(): Map<number, { trip: TripLength; kind: BookingKind; max: number }> {
  const map = new Map<number, { trip: TripLength; kind: BookingKind; max: number }>();
  for (const t of TRIPS) {
    const ids = t.booking?.checkfront;
    for (const [kind, raw] of [['open-party', ids?.openParty], ['charter', ids?.charter]] as const) {
      const id = Number(raw);
      if (raw !== undefined && raw !== '' && Number.isInteger(id) && id > 0) map.set(id, { trip: t.id, kind, max: t.charterMaxAnglers });
    }
  }
  return map;
}

let itemsOverride: ReturnType<typeof itemMap> | undefined;
/** The items in force (tests can swap them: no Checkfront ids exist in trips.ts until the account does). */
const items = () => itemsOverride ?? itemMap();

// ── Small helpers ───────────────────────────────────────────────────────────────────────────────────────────────────

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[$,]/g, '')) : NaN;
  return Number.isFinite(n) ? n : undefined;
};
const obj = (v: unknown): Record<string, any> | undefined => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : undefined);
const cents = (n: number) => Math.round(n * 100) / 100;
/** The price the customer pays, mandatory fee included; undefined while the fee is not decided. */
export const allIn = (n: number, cfg: Config) => (cfg.feePercent === undefined ? undefined : cents(n * (1 + cfg.feePercent / 100)));

const ymd = (iso: string) => iso.replaceAll('-', ''); // 2027-05-01 → 20270501
const iso = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const sdToday = (now: number) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(now)); // YYYY-MM-DD
const addDays = (isoDate: string, n: number) => new Date(Date.parse(isoDate + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const validDate = (d: string) => /^\d{8}$/.test(d) && !Number.isNaN(Date.parse(iso(d) + 'T12:00:00Z')) && new Date(iso(d) + 'T12:00:00Z').toISOString().slice(0, 10) === iso(d);

/** Plain text from Checkfront's HTML snippets (policy body, error details): tags out, entities decoded, trimmed. */
export function plain(html: unknown, max = 2000): string {
  if (typeof html !== 'string') return '';
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<br\s*\/?>|<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, max);
}

// ── The one call to Checkfront ──────────────────────────────────────────────────────────────────────────────────────

export interface CallResult {
  ok: boolean;
  status: number;
  json?: Record<string, any>;
  retryAfter?: string;
}

/** Encode a flat or one-level-nested record the way PHP's http_build_query does (`form[customer_name]=…`). */
export function formEncode(data: Record<string, unknown>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) for (const x of v) q.append(`${k}[]`, String(x));
    else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) q.append(`${k}[${kk}]`, String(vv));
    else q.append(k, String(v));
  }
  return q.toString();
}

export async function call(
  cfg: Config,
  deps: Deps,
  method: 'GET' | 'POST',
  path: string,
  data: Record<string, unknown> = {},
  opts: { ip?: string; timeout?: number } = {},
): Promise<CallResult> {
  const body = formEncode(data);
  const url = `https://${cfg.host}/api/3.0/${path}${method === 'GET' && body ? `?${body}` : ''}`;
  const headers: Record<string, string> = { accept: 'application/json', authorization: cfg.auth, 'x-on-behalf': 'off' };
  if (opts.ip) headers['x-forwarded-for'] = opts.ip;
  if (method === 'POST') headers['content-type'] = 'application/x-www-form-urlencoded';
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeout ?? deps.timeout ?? TIMEOUT);
  try {
    const res = await deps.fetch(url, { method, headers, body: method === 'POST' ? body : undefined, signal: ctl.signal, redirect: 'manual' });
    const status = res.status;
    if (status >= 300 && status < 400) {
      console.warn(`checkfront: ${path} answered ${status} (account moved? check CHECKFRONT_HOST)`);
      return { ok: false, status };
    }
    const text = (await res.text()).slice(0, 2_000_000);
    let json: Record<string, any> | undefined;
    try {
      json = obj(JSON.parse(text));
    } catch {}
    const ok = res.ok && json?.request?.status === 'OK';
    if (!ok) console.warn(`checkfront: ${method} ${path} → ${status}${json?.request?.status ? ` ${json.request.status}` : ''}`);
    return { ok, status, json, retryAfter: res.headers.get('retry-after') ?? undefined };
  } catch (e) {
    console.warn(`checkfront: ${method} ${path} failed (${(e as Error)?.name === 'AbortError' ? 'timeout' : 'network'})`);
    return { ok: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

// ── Cache (Cache API per Cloudflare location, as conditions.ts) ─────────────────────────────────────────────────────

interface Stored<T> {
  at: number;
  data: T;
}
const KEY = (name: string) => new Request(`https://renegadesportfishingsd.com/__cache/checkfront.${name}.v1`);

async function readCache<T>(deps: Deps, name: string): Promise<Stored<T> | undefined> {
  try {
    const hit = await deps.cache?.match(KEY(name));
    const s = hit ? ((await hit.json()) as Stored<T>) : undefined;
    return s && typeof s.at === 'number' && s.data !== undefined ? s : undefined;
  } catch {
    return undefined;
  }
}
async function writeCache<T>(deps: Deps, name: string, data: T) {
  try {
    await deps.cache?.put(
      KEY(name),
      new Response(JSON.stringify({ at: deps.now(), data }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' } }),
    );
  } catch {}
}

// ── /api/trips.json ─────────────────────────────────────────────────────────────────────────────────────────────────

/** San Diego's UTC offset on a date, `-08:00` or `-07:00`. */
export function sdOffset(isoDate: string): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(new Date(isoDate + 'T12:00:00Z'))
    .find((p) => p.type === 'timeZoneName')?.value;
  const m = /GMT([+-]\d{2}:\d{2})/.exec(part ?? '');
  return m ? m[1] : '-08:00';
}

/**
 * One rated `item` response (list form, `items` keyed by id; or single form, `item`) → departures.
 * A day is a departure when its stock total is above zero; sold out when nothing is available or its status isn't "A".
 */
export function mapItems(json: unknown, cfg: Config, map = items(), today = ''): Availability[] {
  const root = obj(json);
  const items = obj(root?.items) ?? (obj(root?.item) ? { [root!.item.item_id]: root!.item } : {});
  const out: Availability[] = [];
  for (const [key, raw] of Object.entries(items)) {
    const item = obj(raw);
    const id = num(item?.item_id) ?? num(key);
    const known = id !== undefined ? map.get(id) : undefined;
    const dates = obj(obj(item?.rate)?.dates);
    if (!known || !dates) continue;
    for (const [d, rawDay] of Object.entries(dates)) {
      const day = obj(rawDay);
      if (!day || !validDate(d) || (today && iso(d) < today)) continue;
      const stock = obj(day.stock);
      const total = num(stock?.T);
      if (!total || total <= 0) continue; // no departure that day
      const open = Math.max(0, Math.floor(num(stock?.A) ?? 0));
      const seatsOpen = day.status === 'A' ? open : 0;
      const a: Availability = { id: `${id}-${d}`, trip: known.trip, kind: known.kind, start: iso(d) };
      const sub = num(day.sub_total);
      const price = sub !== undefined && sub > 0 ? allIn(sub, cfg) : undefined;
      if (price !== undefined) a.price = price;
      if (known.kind === 'open-party') {
        a.seatsOpen = seatsOpen;
        a.seatsMax = Math.floor(total);
      } else if (seatsOpen === 0) a.seatsOpen = 0; // a charter is the whole boat: only "booked" matters
      out.push(a);
    }
  }
  return out.sort((x, y) => x.start.localeCompare(y.start) || x.trip.localeCompare(y.trip));
}

/** Every configured item, ~6 months ahead, in month-sized rated queries run in parallel. Null if any of them failed. */
export async function loadTrips(cfg: Config, deps: Deps): Promise<Availability[] | null> {
  const map = items();
  if (!map.size) return [];
  const today = sdToday(deps.now());
  const ranges: [string, string][] = [];
  for (let i = 0; i < HORIZON_DAYS; i += CHUNK_DAYS) ranges.push([addDays(today, i), addDays(today, Math.min(i + CHUNK_DAYS, HORIZON_DAYS) - 1)]);
  const results = await Promise.all(
    ranges.map(([from, to]) =>
      call(cfg, deps, 'GET', 'item', {
        item_id: [...map.keys()].join(','),
        start_date: ymd(from),
        end_date: ymd(to),
        param: { [cfg.param]: 1 },
        rules: 'soft',
      }),
    ),
  );
  if (results.some((r) => !r.ok)) return null;
  const seen = new Set<string>();
  const list: Availability[] = [];
  for (const r of results) for (const a of mapItems(r.json, cfg, map, today)) if (!seen.has(a.id)) seen.add(a.id), list.push(a);
  return list.sort((x, y) => x.start.localeCompare(y.start) || x.trip.localeCompare(y.trip));
}

let tripsInFlight: Promise<Availability[] | null> | null = null;

/** The route. Always 200 with a JSON array; `[]` when not configured or Checkfront is down with nothing cached. */
export async function tripsResponse(env: CheckfrontEnv = {}, deps?: Deps): Promise<Response> {
  const send = (list: Availability[], maxAge: number) =>
    new Response(JSON.stringify(list), { headers: { ...JSON_HEADERS, 'cache-control': `public, max-age=${maxAge}` } });
  const cfg = config(env);
  if (!cfg || !deps) return send([], 60);
  try {
    const now = deps.now();
    const prev = await readCache<Availability[]>(deps, 'trips');
    if (prev && now - prev.at < FRESH) return send(prev.data, 300);
    const job = (tripsInFlight ||= loadTrips(cfg, deps)
      .then(async (list) => {
        if (list) await writeCache(deps, 'trips', list);
        return list;
      })
      .finally(() => (tripsInFlight = null)));
    deps.waitUntil(job.catch(() => {}));
    const list = await job;
    if (list) return send(list, 300);
    if (prev && now - prev.at < FRESH + STALE) return send(prev.data, 60);
  } catch {}
  return send([], 60);
}

// ── Booking routes ──────────────────────────────────────────────────────────────────────────────────────────────────

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'checkbox' | 'textarea';
  required: boolean;
  options?: { value: string; label: string }[];
  value?: string;
  /** For the policy checkbox: the policy text it agrees to (plain text). */
  policy?: string;
}

const FIELD_ID = /^[a-z0-9_]{1,64}$/i;

/** booking/form → the fields a customer sees on the customer form, in Checkfront's order. */
export function mapForm(json: unknown): FormField[] | null {
  const ui = obj(obj(json)?.booking_form_ui);
  if (!ui) return null;
  const out: FormField[] = [];
  const add = (id: string, raw: unknown, policy?: string) => {
    const f = obj(raw);
    const define = obj(f?.define);
    const layout = obj(define?.layout);
    if (!layout || !FIELD_ID.test(id)) return;
    const customer = obj(layout.customer);
    if (customer && !Number(customer.form)) return; // not on the customer form
    if (Number(layout.sys) === 1 && id !== 'note' && !customer) return;
    const required = customer ? !!Number(customer.required) : !!Number(define?.required);
    const t = String(layout.type ?? 'text');
    const mask = String(define?.mask ?? '');
    const type: FormField['type'] =
      t === 'select' || t === 'radio' ? 'select'
      : t === 'checkbox' ? 'checkbox'
      : t === 'textarea' ? 'textarea'
      : mask === 'email' || id === 'customer_email' ? 'email'
      : id === 'customer_phone' ? 'tel'
      : 'text';
    const field: FormField = { id, label: plain(layout.lbl, 200) || id, type, required };
    if (type === 'select') {
      const opts = obj(layout.options);
      if (!opts) return;
      field.options = Object.entries(opts).map(([value, label]) => ({ value, label: plain(label, 200) }));
    }
    const v = f?.value;
    if ((typeof v === 'string' || typeof v === 'number') && String(v) !== '' && type !== 'checkbox') field.value = String(v).slice(0, 500);
    if (policy) field.policy = policy;
    out.push(field);
  };
  for (const [id, raw] of Object.entries(ui)) {
    if (['msg', 'errors', 'mode', '_cnf'].includes(id)) continue;
    if (id === 'booking_policy') {
      const p = obj(raw);
      const text = plain(p?.body);
      for (const [fid, fraw] of Object.entries(obj(p?.fields) ?? {})) add(fid, fraw, text);
      continue;
    }
    add(id, raw);
  }
  return out;
}

async function getForm(cfg: Config, deps: Deps): Promise<FormField[] | null> {
  const prev = await readCache<FormField[]>(deps, 'form');
  if (prev && deps.now() - prev.at < FRESH) return prev.data;
  const r = await call(cfg, deps, 'GET', 'booking/form');
  const form = r.ok ? mapForm(r.json) : null;
  if (form) {
    deps.waitUntil(writeCache(deps, 'form', form));
    return form;
  }
  return prev?.data ?? null;
}

/** Customer input checked against the form: only known fields, required ones present, sane lengths and formats. */
export function checkInput(fields: FormField[], input: unknown): { form: Record<string, string> } | { bad: string[] } {
  const given = obj(input) ?? {};
  const form: Record<string, string> = {};
  const bad: string[] = [];
  for (const f of fields) {
    const raw = given[f.id];
    let v = typeof raw === 'string' ? raw.trim() : typeof raw === 'boolean' ? (raw ? '1' : '') : typeof raw === 'number' ? String(raw) : '';
    if (f.type === 'checkbox') v = v && v !== '0' && v !== 'false' ? '1' : '';
    const max = f.type === 'textarea' ? 2000 : 200;
    if (!v) {
      if (f.required) bad.push(f.id);
      continue;
    }
    if (v.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) bad.push(f.id);
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad.push(f.id);
    else if (f.type === 'tel' && !/^[0-9+().\s-]{7,25}$/.test(v)) bad.push(f.id);
    else if (f.type === 'select' && !f.options?.some((o) => o.value === v)) bad.push(f.id);
    else form[f.id] = v;
  }
  return bad.length ? { bad } : { form };
}

interface Session {
  id: string;
  total: number;
  lines: { line: string; itemId: number }[];
}
export function mapSession(json: unknown): Session | null {
  const s = obj(obj(obj(json)?.booking)?.session);
  const id = typeof s?.id === 'string' && SESSION_RE.test(s.id) ? s.id : undefined;
  const total = num(s?.total);
  if (!id || total === undefined) return null;
  const lines = Object.entries(obj(s!.item) ?? {}).flatMap(([line, raw]) => {
    const itemId = num(obj(raw)?.item_id);
    return itemId === undefined ? [] : [{ line, itemId }];
  });
  return { id, total, lines };
}

/** A session we will book: at least one main line, every main line one of our items (add-on lines "1.1"… are packages). */
const sessionOk = (s: Session, map: ReturnType<typeof itemMap>) => {
  const main = s.lines.filter((l) => !l.line.includes('.'));
  return main.length === 1 && map.has(main[0].itemId) && s.total > 0;
};

/** Where create sends the customer: https on the account's own host or a checkfront.com host. Anything else is refused. */
export function safePaymentUrl(raw: unknown, cfg: Config): string | undefined {
  if (typeof raw !== 'string') return undefined;
  try {
    const u = new URL(raw, `https://${cfg.host}/`);
    if (u.protocol !== 'https:') return undefined;
    const h = u.hostname.toLowerCase();
    return h === cfg.host || h.endsWith('.checkfront.com') ? u.href : undefined;
  } catch {
    return undefined;
  }
}

// ── Request handling for the POST routes ────────────────────────────────────────────────────────────────────────────

const reply = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, 'cache-control': 'no-store', ...extra } });
const unavailable = (r?: CallResult) =>
  r?.status === 429
    ? reply({ error: 'busy' }, 503, { 'retry-after': /^\d{1,4}$/.test(r.retryAfter ?? '') ? r.retryAfter! : '30' })
    : reply({ error: 'unavailable' }, 503);

/**
 * CSRF and abuse guard for every POST: same origin only (Origin must equal ours; Sec-Fetch-Site, when sent, must be
 * same-origin), JSON only (a cross-site form can't send it without a preflight we never answer), small bodies.
 */
export async function readJson(req: Request): Promise<{ body: Record<string, any> } | { res: Response }> {
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  if (!origin || origin !== new URL(req.url).origin || (site && site !== 'same-origin')) return { res: reply({ error: 'forbidden' }, 403) };
  if (!/^application\/json\b/i.test(req.headers.get('content-type') ?? '')) return { res: reply({ error: 'invalid' }, 415) };
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > MAX_BODY) return { res: reply({ error: 'invalid' }, 413) };
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return { res: reply({ error: 'invalid' }, 413) };
    const body = obj(JSON.parse(text || '{}'));
    return body ? { body } : { res: reply({ error: 'invalid' }, 400) };
  } catch {
    return { res: reply({ error: 'invalid' }, 400) };
  }
}

const clientIp = (req: Request) => {
  const ip = req.headers.get('cf-connecting-ip') ?? '';
  return /^[0-9a-f:.]{3,45}$/i.test(ip) ? ip : undefined;
};

/** POST /api/book/quote { id, guests } → { session, trip, kind, date, guests, available, total }. */
export async function quote(req: Request, env: CheckfrontEnv, deps: Deps): Promise<Response> {
  const cfg = config(env);
  const parsed = await readJson(req);
  if ('res' in parsed) return parsed.res;
  if (!cfg || cfg.feePercent === undefined) return unavailable();
  const { id, guests } = parsed.body;
  const m = typeof id === 'string' ? ID_RE.exec(id) : null;
  const known = m ? items().get(Number(m[1])) : undefined;
  const n = typeof guests === 'number' ? guests : Number(guests);
  if (!m || !known || !validDate(m[2]) || !Number.isInteger(n) || n < 1 || n > Math.min(MAX_GUESTS, known.max)) return reply({ error: 'invalid' }, 400);
  const today = sdToday(deps.now());
  if (iso(m[2]) < today || iso(m[2]) > addDays(today, 400)) return reply({ error: 'invalid' }, 400);

  const ip = clientIp(req);
  const rated = await call(cfg, deps, 'GET', `item/${m[1]}`, { start_date: m[2], end_date: m[2], param: { [cfg.param]: n } }, { ip });
  if (!rated.ok) return unavailable(rated);
  const rate = obj(obj(rated.json?.item)?.rate);
  const slip = typeof rate?.slip === 'string' && rate.slip.length < 500 ? rate.slip : undefined;
  const available = Math.max(0, Math.floor(num(rate?.available) ?? 0));
  if (rate?.status !== 'AVAILABLE' || !slip) return reply({ error: 'sold-out', available }, 409);

  const sess = await call(cfg, deps, 'POST', 'booking/session', { slip: [slip] }, { ip });
  const s = sess.ok ? mapSession(sess.json) : null;
  if (!s || !sessionOk(s, items())) return unavailable(sess);
  return reply({
    session: s.id,
    trip: known.trip,
    kind: known.kind,
    date: iso(m[2]),
    guests: n,
    // Open party: no more anglers than seats left. Charter: the whole boat, so the boat's own limit.
    max: known.kind === 'open-party' ? Math.min(known.max, available || known.max) : known.max,
    total: allIn(s.total, cfg),
  });
}

/** POST /api/book/form {} → { fields: FormField[] }. */
export async function form(req: Request, env: CheckfrontEnv, deps: Deps): Promise<Response> {
  const cfg = config(env);
  const parsed = await readJson(req);
  if ('res' in parsed) return parsed.res;
  if (!cfg || cfg.feePercent === undefined) return unavailable();
  const fields = await getForm(cfg, deps);
  return fields ? reply({ fields }) : unavailable();
}

/** POST /api/book/create { session, total, form } → { booking, url }. */
export async function create(req: Request, env: CheckfrontEnv, deps: Deps): Promise<Response> {
  const cfg = config(env);
  const parsed = await readJson(req);
  if ('res' in parsed) return parsed.res;
  if (!cfg || cfg.feePercent === undefined) return unavailable();
  const { session, total, form: input } = parsed.body;
  if (typeof session !== 'string' || !SESSION_RE.test(session) || typeof total !== 'number' || !Number.isFinite(total)) return reply({ error: 'invalid' }, 400);

  const fields = await getForm(cfg, deps);
  if (!fields) return unavailable();
  const checked = checkInput(fields, input);
  if ('bad' in checked) return reply({ error: 'invalid', fields: checked.bad }, 400);

  // Never trust the client's price: read the session back from Checkfront, check it holds one of our trips, and refuse
  // if what the customer would be charged is not what they were shown.
  const ip = clientIp(req);
  const sess = await call(cfg, deps, 'GET', 'booking/session', { session_id: session }, { ip });
  const s = sess.ok ? mapSession(sess.json) : null;
  if (!s || s.id !== session) return sess.ok ? reply({ error: 'expired' }, 409) : unavailable(sess);
  if (!sessionOk(s, items())) return reply({ error: 'invalid' }, 400);
  const shown = allIn(s.total, cfg)!;
  if (Math.abs(shown - total) > 0.005) return reply({ error: 'price-changed', total: shown }, 409);

  const made = await call(cfg, deps, 'POST', 'booking/create', { session_id: session, form: checked.form }, { ip, timeout: CREATE_TIMEOUT });
  if (!made.ok) {
    if (made.json?.request?.status && made.status < 500) {
      const message = plain(made.json?.request?.error?.details ?? made.json?.request?.error?.title, 300);
      return reply({ error: 'rejected', ...(message && { message }) }, 422);
    }
    return unavailable(made);
  }
  const data = obj(made.json?.request?.data) ?? {};
  const booking = obj(made.json?.booking) ?? {};
  const bookingId = [data.booking_id, data.id, booking.booking_id, booking.id].find((v) => typeof v === 'string' || typeof v === 'number');
  const url = safePaymentUrl(data.url ?? booking.url, cfg);
  if (!url) {
    console.warn('checkfront: booking/create answered OK without a usable payment URL');
    return reply({ error: 'unavailable', ...(bookingId !== undefined && { booking: String(bookingId) }) }, 502);
  }
  return reply({ ...(bookingId !== undefined && { booking: String(bookingId) }), url });
}

/** For tests only. */
export const _reset = (override?: ReturnType<typeof itemMap>) => {
  tripsInFlight = null;
  itemsOverride = override;
};
