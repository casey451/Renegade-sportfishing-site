// Booking facade (05 task 5; 03 Part A; BUILD-PLAN "Booking, end to end", Dec 14 update).
//
// The booking service is not chosen yet (FareHarbor, Checkfront or Xola, or our own on Stripe; notes.md,
// Dec 14). Everything the site knows about booking goes through this one file, so changing service is:
//   1. `BOOKING.provider` in src/data/site.ts (one line) plus that service's account ids beside it,
//   2. per-trip item ids in src/data/trips.ts (`booking`),
//   3. the domains listed in the adapter's `csp` added to public/_headers.
//
// Level 1 (always): every Book control is a real <a href> built at build time by `bookLink()`. It works
// with JavaScript off and if the service's script fails. Level 2 (a service with a popup checkout): the
// service's script is loaded only on first intent (pointer over, focus or touch on a Book link, or idle
// after load) and a click opens the popup instead of leaving the page. Level 3 (live dates): dates, seats
// and prices come only from our own Worker, `/api/trips.json`, in one shape whatever the service, so the
// calendar never talks to a service directly (and the CSP's connect-src stays 'self').
//
// Active now: `interim`. Every Book link goes to H&M Landing's page for the boat, same tab, and no third-party
// script is ever loaded. With `interim` this module ships no JavaScript at all (`needsScript` is false).

import { BOOKING, PHONE } from '../data/site';
import { CALENDAR_LIVE, TRIPS, type TripLength } from '../data/trips';

export type BookingKind = 'open-party' | 'charter';
export type BookingProvider = 'interim' | 'fareharbor' | 'checkfront' | 'xola';

export interface BookingRequest {
  /** Trip length; leave out for a general "Book" link (header, hero, menu). */
  trip?: TripLength;
  kind?: BookingKind;
  /** ISO date, `YYYY-MM-DD`, when the link is for one departure. */
  date?: string;
  /** The service's id for one departure (from `/api/trips.json`). */
  availabilityId?: string;
}

/** One departure, as the Worker serves it at `/api/trips.json` (Level 3), whatever the service. */
export interface Availability {
  id: string;
  trip: TripLength;
  kind: BookingKind;
  /** Departure and return, ISO with offset. */
  start: string;
  end?: string;
  /** Price the guest pays, USD, mandatory fees included (03, SB 478). Absent = not shown. */
  price?: number;
  seatsOpen?: number;
  seatsMax?: number;
}

export interface BookingAdapter {
  /** Level 1: the plain link. Must work with no script. */
  href(req: BookingRequest): string;
  /** Level 2: load the service's script. Present only for services with a popup checkout. */
  prepare?(): Promise<void>;
  /** Level 2: open the popup. Returns false if it could not, and the link is then followed as normal. */
  open?(req: BookingRequest): boolean;
  /** Domains the service needs in the CSP (public/_headers) before it is switched on. */
  csp?: Partial<Record<'script-src' | 'frame-src' | 'connect-src' | 'img-src' | 'style-src', string[]>>;
}

const tripIds = (trip: TripLength | undefined, kind: BookingKind = 'open-party') => {
  const ids = TRIPS.find((t) => t.id === trip)?.booking?.[BOOKING.provider as Exclude<BookingProvider, 'interim'>];
  return kind === 'charter' ? ids?.charter : ids?.openParty;
};

// Interim (active): H&M Landing's own page for the boat, open-trips tab. Verified Dec 14, 2026.
const interim: BookingAdapter = {
  href: () => BOOKING.interim.href,
};

// FareHarbor. TODO before switching on:
// - Ids: `BOOKING.fareharbor.shortname` and the two flow ids (open party, private charter) in site.ts; item
//   ids per trip length in trips.ts (`booking.fareharbor`), all from Jimmy's FareHarbor dashboard (03 Part A).
// - CSP: already allowed in public/_headers (fareharbor.com in script-src, frame-src, connect-src, img-src).
//   Test the Lightframe under it and add any domain it asks for (04 §9; ask on the demo call).
// - Check the FH.open option names against FareHarbor's current Lightframe docs.
let fh: Promise<void> | undefined;
const fareharbor: BookingAdapter = {
  href({ trip, kind = 'open-party', availabilityId }) {
    const { shortname, flows } = BOOKING.fareharbor;
    const flow = kind === 'charter' ? flows.charter : flows.openParty;
    const item = tripIds(trip, kind);
    const base = `https://fareharbor.com/embeds/book/${shortname}/`;
    const path = item ? `items/${item}/${availabilityId ? `availability/${availabilityId}/book/` : ''}` : '';
    return `${base}${path}?${item ? '' : 'full-items=yes&'}flow=${flow}`;
  },
  prepare: () =>
    (fh ||= new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://fareharbor.com/embeds/api/v1/';
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject();
      document.head.append(s);
    })),
  open({ trip, kind = 'open-party', availabilityId }) {
    const FH = (window as any).FH;
    if (!FH?.open) return false;
    const { shortname, flows } = BOOKING.fareharbor;
    const item = tripIds(trip, kind);
    FH.open({
      shortname,
      flow: kind === 'charter' ? flows.charter : flows.openParty,
      fallback: 'simple',
      ...(item && { items: [item], view: availabilityId ? { item, availability: availabilityId } : { item } }),
    });
    return true;
  },
  csp: { 'script-src': ['https://fareharbor.com'], 'frame-src': ['https://fareharbor.com'], 'connect-src': ['https://fareharbor.com'], 'img-src': ['https://fareharbor.com'] },
};

// Checkfront. TODO before switching on:
// - Ids: `BOOKING.checkfront.host` (the account's `<name>.checkfront.com`) in site.ts; item ids per trip
//   in trips.ts (`booking.checkfront`). Check the booking-page query names (item_id, start_date) on the demo.
// - Popup: Checkfront's booking "droplet" is an iframe of the same host; if wanted, add a `prepare`/`open`
//   like FareHarbor's. Until then Level 1 links (same tab) only, which need no CSP change.
// - Live dates: the API key and secret go in Cloudflare secrets for the Worker (`/api/trips.json`), never here.
// - CSP for a popup: script-src and frame-src `https://<host>.checkfront.com`.
const checkfront: BookingAdapter = {
  href({ trip, kind, date }) {
    const q = new URLSearchParams();
    const item = tripIds(trip, kind);
    if (item) q.set('item_id', String(item));
    if (date) q.set('start_date', date.replaceAll('-', ''));
    return `https://${BOOKING.checkfront.host}/reserve/${q.size ? `?${q}` : ''}`;
  },
  csp: { 'script-src': [`https://${BOOKING.checkfront.host}`], 'frame-src': [`https://${BOOKING.checkfront.host}`] },
};

// Xola. TODO before switching on:
// - Ids: `BOOKING.xola.seller` (seller id) in site.ts; experience ids per trip in trips.ts (`booking.xola`).
//   Check the checkout link format on the demo call.
// - Popup: Xola's checkout button script (xola.com) opens checkout in an iframe; if wanted, add a
//   `prepare`/`open` like FareHarbor's. Level 1 links need no CSP change.
// - Live dates: Jimmy grants API access from his Xola account; the key goes in Cloudflare secrets for the Worker.
// - CSP for a popup: script-src `https://xola.com`, frame-src `https://checkout.xola.app`, connect-src `https://xola.com`.
const xola: BookingAdapter = {
  href({ trip, kind }) {
    const item = tripIds(trip, kind);
    return `https://checkout.xola.app/index.html#seller/${BOOKING.xola.seller}${item ? `/experiences/${item}` : ''}?openExternal=true`;
  },
  csp: { 'script-src': ['https://xola.com'], 'frame-src': ['https://checkout.xola.app'], 'connect-src': ['https://xola.com'] },
};

// Fallback, own booking on Stripe (notes.md, Dec 14): add an adapter whose href is our own `/book/…` page.

const ADAPTERS: Record<BookingProvider, BookingAdapter> = { interim, fareharbor, checkfront, xola };
const adapter = ADAPTERS[BOOKING.provider];

/** True when the active service needs the client script (Level 2). False for `interim`: no JS shipped. */
export const needsScript = !!adapter.prepare;

/** The phone number to show beside Book while booking goes elsewhere; the header and menu already show it. */
export const bookingPhone = BOOKING.provider === 'interim' ? PHONE : undefined;

/** Level 1 link, built at build time: spread on an <a>. `{...bookLink({ trip: 'half', kind: 'charter' })}` */
export function bookLink(req: BookingRequest = {}) {
  return {
    href: adapter.href(req),
    'data-book': '',
    'data-book-trip': req.trip,
    'data-book-kind': req.kind,
    'data-book-date': req.date,
    'data-book-availability': req.availabilityId,
  };
}

/** "Full Schedule": H&M's open trips while interim; our own /trips/ page once a service is live. */
export const scheduleHref = BOOKING.provider === 'interim' ? BOOKING.interim.href : '/trips/#open';

/** Open booking from script (the calendar's date click). Popup if the service has one, else go to the link. */
export function openBooking(req: BookingRequest) {
  if (!adapter.open?.(req)) location.assign(adapter.href(req));
}

/** Level 3: departures in [from, to] (ISO dates). Empty until a service feeds the Worker (`CALENDAR_LIVE`). */
export async function loadAvailability(range: { from: string; to: string }): Promise<Availability[]> {
  if (!CALENDAR_LIVE) return [];
  try {
    const res = await fetch('/api/trips.json');
    if (!res.ok) return [];
    const list: Availability[] = await res.json();
    return list.filter((a) => a.start.slice(0, 10) >= range.from && a.start.slice(0, 10) <= range.to);
  } catch {
    return [];
  }
}

const reqOf = (a: HTMLElement): BookingRequest => {
  const d = a.dataset;
  return { trip: d.bookTrip as TripLength, kind: d.bookKind as BookingKind, date: d.bookDate, availabilityId: d.bookAvailability };
};

/** Level 2 wiring (client). Called only when `needsScript`; see BookingScript.astro. */
export function init() {
  const { prepare, open } = adapter;
  if (!prepare || !open) return;
  let busy: HTMLElement | undefined;
  const warm = (e: Event) => {
    if (!(e.target as Element).closest?.('[data-book]')) return;
    for (const t of ['pointerover', 'focusin', 'touchstart']) removeEventListener(t, warm, true);
    prepare().catch(() => {});
  };
  for (const t of ['pointerover', 'focusin', 'touchstart']) addEventListener(t, warm, { capture: true, passive: true });
  const idle = () => prepare().catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(idle, { timeout: 4000 });
  else setTimeout(idle, 2000);

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-book]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // Opened by the popup if its script is ready; otherwise show "loading" (08: aria-busy) and open it as soon
    // as it is, or follow the link if the script fails. A Book tap never does nothing.
    if (open(reqOf(a))) return e.preventDefault();
    e.preventDefault();
    if (busy) return;
    busy = a;
    a.setAttribute('aria-busy', 'true');
    prepare()
      .then(() => open(reqOf(a)) || location.assign(a.href))
      .catch(() => location.assign(a.href))
      .finally(() => {
        a.removeAttribute('aria-busy');
        busy = undefined;
      });
  });
}
