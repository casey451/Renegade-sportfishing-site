// Trip calendar (client). Fills `TripCalendar.astro` from `loadAvailability()` (booking.ts): the one shape the
// Worker serves at /api/trips.json whatever the booking service. Loaded only when the calendar is live. With no
// dates, or if the feed fails, the server-rendered empty state simply stays (nothing here throws).
//
// Two views of the same departures, one visible at a time (CSS, `data-view`): a month grid (a real <table>, one
// row per week, a Book link inside each date that has a departure; keyboard is plain Tab order) and a list
// (rows, for phones). Every date is read from the ISO string's own date part, which carries the departure's
// San Diego offset, so the viewer's time zone never moves a trip to another day.
import { bookLink, loadAvailability, type Availability } from './booking';
import { TRIPS, usd } from '../data/trips';

const TZ = 'America/Los_Angeles';
const SPAN_MONTHS = 12;
const pad = (n: number) => String(n).padStart(2, '0');
const label = new Map(TRIPS.map((t) => [t.id, t.label]));

const sandiegoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
const noon = (iso: string) => new Date(iso + 'T12:00:00Z');
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(noon(iso));
const addMonths = (ym: string, n: number) => {
  const d = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
};
const daysIn = (ym: string) => new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

const soldOut = (a: Availability) => a.seatsOpen !== undefined && a.seatsOpen <= 0;

/** A Book (or Wait List) link for one departure. The same attributes bookLink() gives the server-built links, so
 *  a service with a popup (booking.ts Level 2) opens it from here too. */
function action(a: Availability, cls: string, text: string, date: string) {
  const link = el('a', cls);
  const props = bookLink({ trip: a.trip, kind: a.kind, date, availabilityId: a.id });
  for (const [k, v] of Object.entries(props)) if (v !== undefined) link.setAttribute(k, String(v));
  link.setAttribute('aria-label', `${soldOut(a) ? 'Join Wait List' : 'Book'}, ${label.get(a.trip) ?? ''}, ${fmt(date, { weekday: 'long', month: 'long', day: 'numeric' })}`);
  link.append(text);
  return link;
}

function monthGrid(ym: string, byDate: Map<string, Availability[]>) {
  const table = el('table', 'cal__grid');
  const head = table.createTHead().insertRow();
  for (const [short, long] of [['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday']]) {
    const th = el('th', 'cal__wd label');
    th.scope = 'col';
    const ab = el('abbr', undefined, short);
    ab.title = long;
    th.append(ab);
    head.append(th);
  }
  const body = table.createTBody();
  const lead = noon(ym + '-01').getUTCDay();
  const total = daysIn(ym);
  let row: HTMLTableRowElement | undefined;
  for (let i = 0; i < Math.ceil((lead + total) / 7) * 7; i++) {
    if (i % 7 === 0) row = body.insertRow();
    const day = i - lead + 1;
    const td = row!.insertCell();
    if (day < 1 || day > total) {
      td.className = 'cal__pad';
      continue;
    }
    const date = `${ym}-${pad(day)}`;
    td.className = 'cal__day';
    td.append(el('span', 'cal__n', String(day)));
    const deps = byDate.get(date);
    if (deps) {
      const ul = el('ul', 'cal__deps');
      for (const a of deps) {
        const li = el('li');
        const out = soldOut(a);
        const link = action(a, 'cal__dep' + (out ? ' cal__dep--out' : ''), '', date);
        link.append(el('span', 'cal__dep-name', label.get(a.trip)), el('span', 'cal__dep-note label', out ? 'Wait List' : a.seatsOpen !== undefined ? `${a.seatsOpen} left` : 'Book'));
        li.append(link);
        ul.append(li);
      }
      td.append(ul);
    }
  }
  return table;
}

function departureList(ym: string, byDate: Map<string, Availability[]>) {
  const ol = el('ol', 'cal__list');
  const dates = [...byDate.keys()].filter((d) => d.startsWith(ym)).sort();
  for (const date of dates) {
    for (const a of byDate.get(date)!) {
      const out = soldOut(a);
      const li = el('li', 'cal__row');
      li.setAttribute('data-row', '');
      const when = el('div', 'cal__when');
      when.append(el('span', 'cal__wk label', fmt(date, { weekday: 'short' })), el('span', 'cal__num serif', String(+date.slice(8))));
      const what = el('div', 'cal__what');
      what.append(el('span', 'cal__name serif', label.get(a.trip)));
      if (a.seatsOpen !== undefined) what.append(el('span', 'cal__spots label', out ? 'Sold out' : `${a.seatsOpen} spots left`));
      const go = el('div', 'cal__go');
      if (a.price !== undefined) go.append(el('span', 'cal__price', usd(a.price)));
      if (out) {
        const w = action(a, 'quiet cal__wait', '', date);
        w.append(el('span', 'cal__wait-long', 'Join Wait List'), el('span', 'cal__wait-short', 'Wait List'));
        go.append(w);
      } else go.append(action(a, 'book', 'Book', date));
      li.append(when, what, go);
      ol.append(li);
    }
  }
  return ol;
}

export async function mount(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>('[data-cal-bar]');
  const body = root.querySelector<HTMLElement>('[data-cal-body]');
  const empty = root.querySelector<HTMLElement>('[data-cal-empty]');
  const title = root.querySelector<HTMLElement>('[data-cal-month]');
  const prev = root.querySelector<HTMLButtonElement>('[data-cal-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-cal-next]');
  if (!bar || !body || !empty || !title || !prev || !next) return;

  const today = sandiegoToday();
  const first = today.slice(0, 7);
  const last = addMonths(first, SPAN_MONTHS - 1);
  root.setAttribute('aria-busy', 'true');
  const kind = root.dataset.kind || 'open-party';
  const all = (await loadAvailability({ from: today, to: `${last}-${pad(daysIn(last))}` })).filter((a) => !!a.start && a.kind === kind);
  root.removeAttribute('aria-busy');
  if (!all.length) return; // the empty state stays

  const byMonth = new Map<string, Map<string, Availability[]>>();
  for (const a of all.sort((x, y) => x.start.localeCompare(y.start))) {
    const date = a.start.slice(0, 10);
    const m = byMonth.get(date.slice(0, 7)) ?? new Map<string, Availability[]>();
    m.set(date, [...(m.get(date) ?? []), a]);
    byMonth.set(date.slice(0, 7), m);
  }

  let ym = [...byMonth.keys()].sort()[0];
  const show = (to: string) => {
    ym = to;
    title.textContent = fmt(ym + '-01', { month: 'long', year: 'numeric' });
    const dates = byMonth.get(ym);
    body.replaceChildren(...(dates ? [monthGrid(ym, dates), departureList(ym, dates)] : [el('p', 'cal__none serif', 'Dates coming soon')]));
    prev.disabled = ym <= first;
    next.disabled = ym >= last;
  };
  prev.addEventListener('click', () => show(addMonths(ym, -1)));
  next.addEventListener('click', () => show(addMonths(ym, 1)));
  show(ym);
  empty.hidden = true;
  bar.hidden = false;
  body.hidden = false;
}
