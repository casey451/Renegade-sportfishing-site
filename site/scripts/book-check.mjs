// /book/ in a real browser with a MOCKED booking API (no Checkfront, no Worker): renders the chosen departure and
// Checkfront's form fields, re-quotes on a guest change, blocks an incomplete form, sends exactly the server's total
// and the form, follows the payment URL, handles price-changed / rejected / unavailable / sold out, and passes axe.
// Usage (after `npm run build`): node scripts/book-check.mjs [distDir]. Uses system Chrome (CHROME_PATH, or the "chrome" channel).
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const dist = resolve(process.argv[2] ?? 'dist');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(dist, '.' + p);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) return void res.writeHead(404).end('not found');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
if (!existsSync(resolve(dist, 'book/index.html'))) {
  console.error('FAIL dist/book/index.html missing (run "npm run build" first)');
  process.exit(1);
}

const PAY = 'https://renegade-test.checkfront.com/reserve/booking/RNGD-280501?CFX=a1b2c3';
const FIELDS = [
  { id: 'customer_name', label: 'Name', type: 'text', required: true },
  { id: 'customer_tos_agree', label: 'I have read and agreed to the Terms of Service', type: 'checkbox', required: true, policy: 'Trips depart on time.' },
  { id: 'customer_email', label: 'E-mail', type: 'email', required: true },
  { id: 'customer_phone', label: 'Phone', type: 'tel', required: false },
  { id: 'passport', label: 'Passport for Mexico waters?', type: 'select', required: true, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
  { id: 'note', label: 'Note', type: 'textarea', required: false },
];
const quoteFor = (guests, total = 199 * guests) => ({ session: 'q4l8v2c0ab7k3m9n1p5r6s8t2u', trip: 'overnight', kind: 'open-party', date: '2027-05-01', guests, max: 14, total });

let failures = 0;
const check = (cond, what) => {
  if (cond) console.log(`ok   ${what}`);
  else {
    failures++;
    console.error(`FAIL ${what}`);
  }
};

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox'] });

/** A page with the API mocked by `api(name, body) → [status, json]`; records every call. */
async function open(path, api, viewport = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const calls = [];
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.route('**/api/book/*', async (route) => {
    const req = route.request();
    const name = new URL(req.url()).pathname.split('/').pop();
    const body = JSON.parse(req.postData() || '{}');
    calls.push({ name, body, method: req.method(), type: req.headers()['content-type'] });
    const [status, json] = await api(name, body);
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(json) });
  });
  await page.route('https://renegade-test.checkfront.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>pay</title>' }));
  await page.goto(base + path, { waitUntil: 'load' });
  return { ctx, page, calls, errors };
}
const happy = (name, body) =>
  name === 'quote' ? [200, quoteFor(body.guests)] : name === 'form' ? [200, { fields: FIELDS }] : [200, { booking: 'RNGD-280501', url: PAY }];
const visible = (page, sel) => page.locator(sel).isVisible();

try {
  // A. No departure chosen: the empty state, and no API calls.
  {
    const { ctx, page, calls, errors } = await open('/book/', happy);
    await page.waitForTimeout(300);
    check(await visible(page, '[data-bk-off]'), 'no id: "Dates coming soon" shown');
    check(!(await visible(page, '[data-bk-form]')), 'no id: form hidden');
    check(calls.length === 0, 'no id: no API call');
    check(!errors.length, `no id: no console errors ${errors.join(' | ')}`);
    await ctx.close();
  }

  // B. Happy path.
  {
    const { ctx, page, calls, errors } = await open('/book/?id=101-20270501', happy);
    await page.locator('[data-bk-form]').waitFor({ state: 'visible' });
    check(!(await visible(page, '[data-bk-off]')), 'quote ok: empty state hidden');
    check((await page.locator('[data-bk-name]').textContent()) === 'Overnight', 'summary: trip name');
    check((await page.locator('[data-bk-kind]').textContent()) === 'Open Party', 'summary: kind');
    check((await page.locator('[data-bk-date]').textContent()) === 'Saturday, May 1, 2027', 'summary: date');
    check((await page.locator('[data-bk-total]').textContent()) === '$199', 'total: $199 for one angler');
    check((await page.getByLabel('Anglers').getAttribute('max')) === '14', 'anglers: max from the quote');
    const q0 = calls.find((c) => c.name === 'quote');
    check(q0 && q0.method === 'POST' && q0.type === 'application/json' && q0.body.id === '101-20270501' && q0.body.guests === 1, 'quote: POST JSON with id and guests 1');
    for (const f of FIELDS) check(await page.getByLabel(f.label, { exact: true }).count() === 1, `field rendered and labelled: ${f.label}`);
    check(await page.getByLabel('Name', { exact: true }).getAttribute('autocomplete') === 'name', 'autofill: name');
    check(await page.getByLabel('E-mail').getAttribute('type') === 'email', 'email field is type=email');
    check(await page.getByText('Trips depart on time.').isVisible(), 'policy text shown above its checkbox');

    await page.getByLabel('Anglers').fill('3');
    await page.waitForFunction(() => document.querySelector('[data-bk-total]')?.textContent === '$597', null, { timeout: 3000 }).catch(() => {});
    check((await page.locator('[data-bk-total]').textContent()) === '$597', 'guests 3: re-quoted, total $597');
    check(calls.filter((c) => c.name === 'quote').at(-1)?.body.guests === 3, 'guests 3: quote asked for 3');

    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.waitForTimeout(300);
    check(!calls.some((c) => c.name === 'create'), 'incomplete form: no create call (native validation)');

    await page.getByLabel('Name', { exact: true }).fill('Pat Angler');
    await page.getByLabel('E-mail').fill('pat@example.com');
    await page.getByLabel('Passport for Mexico waters?').selectOption('yes');
    await page.getByLabel('I have read and agreed to the Terms of Service').check();

    const ctxAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    for (const v of ctxAxe.violations) console.error(`     axe ${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
    check(!ctxAxe.violations.length, 'axe (phone, form filled): no violations');

    await Promise.all([page.waitForURL(PAY, { timeout: 5000 }).catch(() => {}), page.getByRole('button', { name: 'Continue to payment' }).click()]);
    const made = calls.find((c) => c.name === 'create');
    check(
      made &&
        made.body.session === 'q4l8v2c0ab7k3m9n1p5r6s8t2u' &&
        made.body.total === 597 &&
        made.body.form.customer_name === 'Pat Angler' &&
        made.body.form.customer_tos_agree === true &&
        made.body.form.passport === 'yes' &&
        made.body.form.customer_phone === '',
      'create: session, the server\'s total and the form values sent',
    );
    check(page.url() === PAY, 'create ok: browser goes to the payment URL');
    check(!errors.length, `happy path: no console errors ${errors.join(' | ')}`);
    await ctx.close();
  }

  // C. Price changed between quote and create: the new total is shown, nothing is booked.
  {
    let n = 0;
    const { ctx, page } = await open('/book/?id=101-20270501', (name, body) =>
      name === 'create' ? [409, { error: 'price-changed', total: 620 }] : name === 'quote' ? [200, quoteFor(body.guests, n++ ? 620 : 199)] : happy(name, body),
    );
    await page.locator('[data-bk-form]').waitFor({ state: 'visible' });
    await page.getByLabel('Name', { exact: true }).fill('Pat');
    await page.getByLabel('E-mail').fill('pat@example.com');
    await page.getByLabel('Passport for Mexico waters?').selectOption('no');
    await page.getByLabel('I have read and agreed to the Terms of Service').check();
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.getByText('Price updated.').waitFor({ timeout: 3000 }).catch(() => {});
    check((await page.locator('[data-bk-msg]').textContent()) === 'Price updated.', 'price changed: says so');
    check((await page.locator('[data-bk-total]').textContent()) === '$620', 'price changed: new total shown');
    check(page.url().startsWith(base), 'price changed: stays on the page');
    await ctx.close();
  }

  // D. Checkfront refuses: its reason is shown; a field the server flags is marked and focused.
  {
    const { ctx, page } = await open('/book/?id=101-20270501', (name, body) =>
      name === 'create' ? [422, { error: 'rejected', message: 'Please fill in Passport for Mexico waters?' }] : happy(name, body),
    );
    await page.locator('[data-bk-form]').waitFor({ state: 'visible' });
    await page.getByLabel('Name', { exact: true }).fill('Pat');
    await page.getByLabel('E-mail').fill('pat@example.com');
    await page.getByLabel('Passport for Mexico waters?').selectOption('no');
    await page.getByLabel('I have read and agreed to the Terms of Service').check();
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.waitForTimeout(400);
    check((await page.locator('[data-bk-msg]').textContent()) === 'Please fill in Passport for Mexico waters?', 'rejected: Checkfront\'s reason shown');
    check((await page.locator('[data-bk-msg]').getAttribute('role')) === 'status', 'messages are a status region');
    await ctx.close();
  }
  {
    const { ctx, page } = await open('/book/?id=101-20270501', (name, body) =>
      name === 'create' ? [400, { error: 'invalid', fields: ['customer_email'] }] : happy(name, body),
    );
    await page.locator('[data-bk-form]').waitFor({ state: 'visible' });
    await page.getByLabel('Name', { exact: true }).fill('Pat');
    await page.getByLabel('E-mail').fill('pat@example.com');
    await page.getByLabel('Passport for Mexico waters?').selectOption('no');
    await page.getByLabel('I have read and agreed to the Terms of Service').check();
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.waitForTimeout(400);
    check((await page.getByLabel('E-mail').getAttribute('aria-invalid')) === 'true', 'server-flagged field: aria-invalid');
    check(await page.getByLabel('E-mail').evaluate((e) => e === document.activeElement), 'server-flagged field: focused');
    check((await page.locator('[data-bk-msg]').textContent()) === 'Try again.', 'server-flagged field: message');
    await ctx.close();
  }

  // E. Not live / Worker can't quote: the empty state stays, the form never shows.
  for (const [label, api, text] of [
    ['unavailable', () => [503, { error: 'unavailable' }], 'Dates coming soon'],
    ['sold out', (name) => (name === 'quote' ? [409, { error: 'sold-out', available: 0 }] : [200, { fields: FIELDS }]), 'Sold out'],
    ['form down', (name, body) => (name === 'form' ? [503, { error: 'unavailable' }] : happy(name, body)), 'Dates coming soon'],
  ]) {
    const { ctx, page, errors } = await open('/book/?id=101-20270501', api);
    await page.waitForTimeout(500);
    check(await visible(page, '[data-bk-off]'), `${label}: empty state shown`);
    check(!(await visible(page, '[data-bk-form]')), `${label}: no form`);
    check((await page.locator('[data-bk-off-text]').textContent()) === text, `${label}: reads "${text}"`);
    check(!errors.length, `${label}: no console errors ${errors.join(' | ')}`);
    await ctx.close();
  }

  // F. Desktop axe with the form showing.
  {
    const { ctx, page } = await open('/book/?id=101-20270501', happy, { width: 1280, height: 800 });
    await page.locator('[data-bk-form]').waitFor({ state: 'visible' });
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    for (const v of violations) console.error(`     axe ${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
    check(!violations.length, 'axe (desktop, form showing): no violations');
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
process.exit(failures ? 1 : 0);
