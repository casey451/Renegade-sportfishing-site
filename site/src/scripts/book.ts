// /book/ (client). Talks only to our Worker (worker/checkfront.ts):
//   POST /api/book/quote  { id, guests }           → { session, trip, kind, date, guests, max, total }
//   POST /api/book/form   {}                       → { fields: [{ id, label, type, required, options?, value?, policy? }] }
//   POST /api/book/create { session, total, form } → { booking, url }   then the browser goes to `url` (Checkfront payment)
// The total shown is always the server's (mandatory fees included); create is refused server-side if it no longer
// matches what Checkfront would charge, and the page then shows the new one. Nothing here throws: on any failure the
// page falls back to the server-rendered "Dates coming soon" and Full Schedule.
import { TRIPS, usd, type TripLength } from '../data/trips';

interface Quote {
  session: string;
  trip: TripLength;
  kind: 'open-party' | 'charter';
  date: string;
  guests: number;
  max: number;
  total: number;
}
interface Field {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'checkbox' | 'textarea';
  required: boolean;
  options?: { value: string; label: string }[];
  value?: string;
  policy?: string;
}

const ID_RE = /^\d{1,9}-\d{8}$/;
const KIND = { 'open-party': 'Open Party', charter: 'Private Charter' } as const;
const AUTOCOMPLETE: Record<string, string> = {
  customer_name: 'name',
  customer_email: 'email',
  customer_phone: 'tel',
  customer_address: 'street-address',
  customer_city: 'address-level2',
  customer_region: 'address-level1',
  customer_postal_zip: 'postal-code',
  customer_country: 'country',
};
const label = new Map(TRIPS.map((t) => [t.id, t.label]));
const longDate = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(iso + 'T12:00:00Z'));

async function post<T>(name: 'quote' | 'form' | 'create', body: unknown): Promise<{ status: number; data: T & { error?: string; [k: string]: any } }> {
  try {
    const res = await fetch(`/api/book/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(body),
    });
    let data: any = {};
    try {
      data = await res.json();
    } catch {}
    return { status: res.status, data: data && typeof data === 'object' ? data : {} };
  } catch {
    return { status: 0, data: { error: 'network' } as any };
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean | undefined> = {}, text?: string) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  if (text) e.textContent = text;
  return e;
}

/** One field from Checkfront's form, labelled and wired for autofill. Ids are prefixed so they never clash with the page. */
function fieldEl(f: Field): HTMLElement {
  const id = `bk-f-${f.id}`;
  const common = { id, name: f.id, required: f.required, autocomplete: AUTOCOMPLETE[f.id] };
  // Required fields carry a small mark after the label: CSS on `.bk__req` (decoration; `required` is what is announced).
  const lab = (cls = '') => el('label', { class: (cls + (f.required ? ' bk__req' : '')).trim() || undefined, for: id }, f.label);
  if (f.type === 'checkbox') {
    const wrap = el('div', { class: 'bk__field' });
    if (f.policy) wrap.append(el('p', { class: 'bk__policy' }, f.policy));
    const row = el('div', { class: 'bk__check' });
    row.append(el('input', { ...common, type: 'checkbox', value: '1' }), lab());
    wrap.append(row);
    return wrap;
  }
  const wrap = el('div', { class: 'bk__field' });
  wrap.append(lab('label'));
  let input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  if (f.type === 'select') {
    input = el('select', { ...common, class: 'bk__input' });
    if (!f.value) input.append(el('option', { value: '' }));
    for (const o of f.options ?? []) input.append(el('option', { value: o.value, selected: o.value === f.value }, o.label));
    const box = el('span', { class: 'bk__select' }); // carries the chevron
    box.append(input);
    wrap.append(box);
    return wrap;
  } else if (f.type === 'textarea') {
    input = el('textarea', { ...common, class: 'bk__input', maxlength: '2000', rows: '3' });
  } else {
    input = el('input', { ...common, class: 'bk__input', type: f.type, maxlength: '200', inputmode: f.type === 'tel' ? 'tel' : undefined, value: f.value });
  }
  wrap.append(input);
  return wrap;
}

export async function mount(root: HTMLElement) {
  const off = root.querySelector<HTMLElement>('[data-bk-off]');
  const offText = root.querySelector<HTMLElement>('[data-bk-off-text]');
  const form = root.querySelector<HTMLFormElement>('[data-bk-form]');
  const guests = root.querySelector<HTMLInputElement>('#bk-guests');
  const fieldsBox = root.querySelector<HTMLElement>('[data-bk-fields]');
  const totalEl = root.querySelector<HTMLOutputElement>('[data-bk-total]');
  const msg = root.querySelector<HTMLElement>('[data-bk-msg]');
  const go = root.querySelector<HTMLButtonElement>('[data-bk-go]');
  if (!off || !offText || !form || !guests || !fieldsBox || !totalEl || !msg || !go) return;

  // `bk-wait` (set before paint by the page's inline script) keeps the empty state out of sight while we ask.
  const settle = () => document.documentElement.classList.remove('bk-wait');
  const params = new URLSearchParams(location.search);
  const id = params.get('id') ?? '';
  if (!ID_RE.test(id)) return settle(); // nothing chosen: the empty state stays
  const wanted = Math.max(1, Math.floor(Number(params.get('n')) || 1));

  root.setAttribute('aria-busy', 'true');
  const [q, f] = await Promise.all([post<Quote>('quote', { id, guests: wanted }), post<{ fields: Field[] }>('form', {})]);
  root.removeAttribute('aria-busy');
  if (q.status === 409 && q.data.error === 'sold-out') offText.textContent = 'Sold out';
  if (q.status !== 200 || f.status !== 200 || !Array.isArray(f.data.fields)) return settle();

  let quote = q.data as Quote;
  const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-bk-step]')];
  const show = (qq: Quote) => {
    quote = qq;
    root.querySelector('[data-bk-kind]')!.textContent = KIND[qq.kind] ?? '';
    root.querySelector('[data-bk-name]')!.textContent = label.get(qq.trip) ?? '';
    root.querySelector('[data-bk-date]')!.textContent = longDate(qq.date);
    guests.max = String(qq.max);
    guests.value = String(qq.guests);
    for (const b of steps) b.setAttribute('aria-disabled', String(b.dataset.bkStep === '1' ? qq.guests >= qq.max : qq.guests <= 1));
    totalEl.textContent = typeof qq.total === 'number' ? usd(qq.total) : '';
  };
  show(quote);
  fieldsBox.replaceChildren(...f.data.fields.map(fieldEl));
  off.hidden = true;
  form.hidden = false;
  settle();
  // The form arrives by name: each block rises 50 ms after the last, and the two ruled blocks draw their line
  // (motion.css `rise`, `line-draw`). The hooks are set here, not in the markup, so the page's observer never holds them back.
  [...form.querySelectorAll<HTMLElement>('[data-bk-in]'), ...fieldsBox.children]
    .sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1))
    .forEach((x, i) => {
      const e = x as HTMLElement;
      e.setAttribute('data-rise', '');
      if (e.dataset.bkIn === 'line') e.setAttribute('data-line', '');
      e.style.setProperty('--i', '' + Math.min(i, 7));
      e.classList.add('in');
    });

  let busy = false;
  let seq = 0;
  const setBusy = (on: boolean) => {
    busy = on;
    for (const x of [go, totalEl]) on ? x.setAttribute('aria-busy', 'true') : x.removeAttribute('aria-busy');
  };
  const say = (text: string) => (msg.textContent = text);

  // A new guest count → a new quote (new Checkfront session, new total). Latest answer wins.
  const requote = async (n: number) => {
    const mine = ++seq;
    setBusy(true);
    const r = await post<Quote>('quote', { id, guests: n });
    if (mine !== seq) return;
    setBusy(false);
    if (r.status === 200) {
      show(r.data as Quote);
      return true;
    }
    say(r.data.error === 'sold-out' ? 'Sold out' : 'Try again.');
    return false;
  };
  // The − and + buttons write the field and let its own listener do the rest.
  for (const b of steps)
    b.addEventListener('click', () => {
      const n = Math.min(Number(guests.max) || 1, Math.max(1, (Math.floor(Number(guests.value)) || 1) + Number(b.dataset.bkStep)));
      if (String(n) === guests.value) return;
      guests.value = String(n);
      guests.dispatchEvent(new Event('input', { bubbles: true }));
    });
  let timer: number | undefined;
  guests.addEventListener('input', () => {
    clearTimeout(timer);
    const n = Math.floor(Number(guests.value));
    if (!guests.checkValidity() || n === quote.guests) return;
    say('');
    timer = window.setTimeout(() => requote(n), 400);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    say('');
    for (const x of form.querySelectorAll('[aria-invalid]')) x.removeAttribute('aria-invalid');
    const values: Record<string, string | boolean> = {};
    for (const field of f.data.fields) {
      const input = form.elements.namedItem(field.id) as HTMLInputElement | null;
      if (input) values[field.id] = input.type === 'checkbox' ? input.checked : input.value;
    }
    setBusy(true);
    const r = await post<{ url?: string; booking?: string }>('create', { session: quote.session, total: quote.total, form: values });
    if (r.status === 200 && typeof r.data.url === 'string') {
      location.assign(r.data.url); // stays busy while the payment page loads
      return;
    }
    setBusy(false);
    if (r.data.error === 'price-changed' || r.data.error === 'expired') {
      if (await requote(quote.guests)) say(r.data.error === 'price-changed' ? 'Price updated.' : 'Try again.');
      return;
    }
    if (r.data.error === 'invalid' && Array.isArray(r.data.fields) && r.data.fields.length) {
      const bad = r.data.fields.map((x: string) => form.elements.namedItem(x) as HTMLElement | null).filter(Boolean) as HTMLElement[];
      for (const x of bad) x.setAttribute('aria-invalid', 'true');
      bad[0]?.focus();
    }
    // Checkfront's own reason when it gives one (its words, from Jimmy's account), else ours.
    say(r.data.error === 'rejected' && typeof r.data.message === 'string' && r.data.message ? r.data.message : 'Try again.');
  });
}
