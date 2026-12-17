// Review of the Version 23 pages (Dec 17): every new and changed page at 375, 390, 768, 1024 and 1440 px, in
// Chrome or WebKit. Checks, per page and width: no script errors, no failed requests, no sideways scroll, every
// real picture whole (its frame has the picture's own shape, so nothing is cropped), and on /maxxn/ the dialog's
// keyboard and focus behaviour and the hat switcher. Saves full-page stills at 390 and 1440.
// Usage, after a build: node scripts/v23/review.mjs OUT_DIR [--engine webkit] [--dist dist] [--shots all]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const out = resolve(args[0] ?? '/tmp/v23-review');
const dist = resolve(flag('--dist', 'dist'));
const engine = flag('--engine', 'chromium');
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  let file = resolve(dist, '.' + p);
  let status = 200;
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) [file, status] = [resolve(dist, '404.html'), 404];
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const WIDTHS = [375, 390, 768, 1024, 1440];
const PAGES = { home: '/', trips: '/trips/', charter: '/trips/#charter', renegade: '/renegade/', story: '/story/', started: '/where-it-started/', experience: '/experience/', innovation: '/innovation/', galley: '/galley/', crew: '/crew/', maxxn: '/maxxn/', reports: '/reports/', faq: '/faq/', policies: '/policies/', contact: '/contact/', info: '/info/' };
const launch = engine === 'webkit' ? () => webkit.launch() : () => chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const browser = await launch();
const problems = [];
const note = (m) => (problems.push(m), console.log('PROBLEM', m));

for (const width of WIDTHS) {
  const phone = width < 768;
  const context = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-17T20:00:00Z')); // midday in San Diego
  let where = '';
  page.on('pageerror', (e) => note(`${engine} ${width} ${where}: script error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/status of 503/.test(m.text()) && note(`${engine} ${width} ${where}: console: ${m.text()}`));
  page.on('requestfailed', (r) => !/favicon|icon-192/.test(r.url()) && !/abort|cancel/i.test(r.failure()?.errorText ?? '') && note(`${engine} ${width} ${where}: failed ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && !r.url().includes('/api/') && note(`${engine} ${width} ${where}: ${r.status()} ${r.url()}`));
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  for (const [name, path] of Object.entries(PAGES)) {
    where = name;
    await page.goto(base + path, { waitUntil: 'load' });
    // bring every lazy picture in, then look
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } // far sections lay out as they come near (/maxxn/)
      scrollTo(0, 0);
      for (const img of document.querySelectorAll('img[loading=lazy]')) img.loading = 'eager';
      await Promise.all([...document.images].filter((i) => i.currentSrc || i.src).map((i) => i.decode().catch(() => {})));
    });
    await page.waitForTimeout(120);
    const r = await page.evaluate(() => {
      const de = document.documentElement;
      const bad = [];
      for (const img of document.querySelectorAll('.pic__frame img, .tile__pic img, .hat__main img, .pending__bird, .soon__bird, .mx__logo, .site-header__logo img, .footer__logo img')) {
        const b = img.getBoundingClientRect();
        if (!b.width) continue; // in a section that is not laid out right now (content-visibility) or hidden
        if (!img.naturalWidth) { bad.push(`not loaded: ${img.currentSrc || img.src}`); continue; }
        const fit = getComputedStyle(img).objectFit;
        const box = b.width / b.height, own = img.naturalWidth / img.naturalHeight;
        if (fit !== 'contain' && Math.abs(box / own - 1) > 0.04) bad.push(`shape ${box.toFixed(3)} vs ${own.toFixed(3)} (${fit}): ${img.currentSrc}`);
        if (b.left < -1 || b.right > de.clientWidth + 1) bad.push(`outside the screen: ${img.currentSrc}`);
        const frame = img.closest('.pic__frame, .tile__pic');
        if (frame) { const f = frame.getBoundingClientRect(); if (Math.abs(f.width / f.height / own - 1) > 0.02) bad.push(`frame shape ${(f.width / f.height).toFixed(3)} vs ${own.toFixed(3)}: ${img.currentSrc}`); }
      }
      return { over: de.scrollWidth - de.clientWidth, bad, pics: document.querySelectorAll('.pic__frame img, .tile__pic img').length };
    });
    if (r.over > 0) note(`${engine} ${width} ${name}: sideways scroll ${r.over}px`);
    for (const b of r.bad) note(`${engine} ${width} ${name}: ${b}`);
    if (width === 390 || width === 1440 || args.includes('--shots')) {
      // a full-page still is taken from the top of the page: lay the far sections out for it
      await page.addStyleTag({ content: '*{content-visibility:visible!important}' });
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    }
    if (width === 390 || width === 1440 || args.includes('--shots')) await page.screenshot({ path: `${out}/${engine}-${name}-${width}.jpg`, quality: 80, fullPage: true });
  }

  // /maxxn/: tiles, dialog, hat switcher
  where = 'maxxn-dialog';
  await page.goto(base + '/maxxn/', { waitUntil: 'load' });
  const tiles = await page.locator('.tile__link').count();
  if (tiles !== 17) note(`${engine} ${width}: ${tiles} tiles, expected 17`);
  for (const i of [0, 4, 11, 16]) {
    const tile = page.locator('.tile__link').nth(i);
    await tile.scrollIntoViewIfNeeded();
    await tile.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const s = await page.evaluate(() => {
      const d = document.querySelector('dialog.mxd');
      const img = d.querySelector('img');
      return { open: d.open, title: d.querySelector('#mxd-title').textContent, labelled: d.getAttribute('aria-labelledby'), focusIn: d.contains(document.activeElement), focusOn: document.activeElement?.getAttribute('aria-label'), alt: img.alt, switcher: !d.querySelector('[data-mxd-views]').hidden };
    });
    if (!s.open || !s.title || !s.focusIn || s.focusOn !== 'Close' || !s.alt) note(`${engine} ${width}: dialog tile ${i}: ${JSON.stringify(s)}`);
    await page.locator('dialog.mxd img').evaluate((img) => img.decode().catch(() => {}));
    const whole = await page.evaluate(() => { const img = document.querySelector('dialog.mxd img'); const b = img.getBoundingClientRect(); return { fit: getComputedStyle(img).objectFit, w: b.width, h: b.height, vw: innerWidth, vh: innerHeight, nat: img.naturalWidth }; });
    if (whole.fit !== 'contain' || whole.w > whole.vw + 1 || whole.h > whole.vh + 1 || !whole.nat) note(`${engine} ${width}: dialog picture ${i}: ${JSON.stringify(whole)}`);
    // Tab stays inside the dialog
    for (let k = 0; k < 6; k++) await page.keyboard.press('Tab');
    if (!(await page.evaluate(() => document.querySelector('dialog.mxd').contains(document.activeElement) || document.activeElement === document.body))) note(`${engine} ${width}: focus left the dialog (tile ${i})`);
    if (i === 4 && (width === 390 || width === 1440)) await page.screenshot({ path: `${out}/${engine}-maxxn-dialog-${width}.jpg`, quality: 80 });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    const back = await page.evaluate((n) => ({ open: document.querySelector('dialog.mxd').open, back: document.activeElement === document.querySelectorAll('.tile__link')[n] }), i);
    if (back.open || !back.back) note(`${engine} ${width}: after Escape, tile ${i}: ${JSON.stringify(back)}`);
  }
  // hat: switch views on the page, then open, switch inside, close with the button
  where = 'maxxn-hat';
  const views = page.locator('.hat__views button');
  await views.nth(1).scrollIntoViewIfNeeded();
  await views.nth(1).click();
  const side = await page.evaluate(() => ({ src: document.querySelector('.hat__main img').currentSrc, pressed: [...document.querySelectorAll('.hat__views button')].map((b) => b.getAttribute('aria-pressed')).join() }));
  await page.waitForTimeout(400);
  if (!(await page.evaluate(() => document.querySelector('.hat__main img').currentSrc)).includes('hat-side') || side.pressed !== 'false,true,false') note(`${engine} ${width}: hat side view: ${JSON.stringify(side)}`);
  await page.locator('.hat__main').click();
  await page.waitForTimeout(150);
  const hat = await page.evaluate(() => { const d = document.querySelector('dialog.mxd'); return { open: d.open, switcher: !d.querySelector('[data-mxd-views]').hidden, src: d.querySelector('img').currentSrc || d.querySelector('img').src, title: d.querySelector('#mxd-title').textContent }; });
  if (!hat.open || !hat.switcher || !hat.src.includes('hat-side')) note(`${engine} ${width}: hat dialog: ${JSON.stringify(hat)}`);
  await page.locator('dialog.mxd [data-mxd-views] button').nth(2).click();
  await page.waitForTimeout(100);
  if (!(await page.evaluate(() => (document.querySelector('dialog.mxd img').currentSrc || '').includes('hat-both')))) note(`${engine} ${width}: hat dialog did not switch to Front & back`);
  if (width === 390 || width === 1440) await page.screenshot({ path: `${out}/${engine}-maxxn-hat-dialog-${width}.jpg`, quality: 80 });
  await page.locator('dialog.mxd [data-mxd-close]').click();
  if (await page.evaluate(() => document.querySelector('dialog.mxd').open)) note(`${engine} ${width}: Close button did not close the dialog`);

  // /trips/: proposed schedule months
  where = 'trips-months';
  await page.goto(base + '/trips/', { waitUntil: 'load' });
  const t = await page.evaluate(() => ({ rows: document.querySelectorAll('.ps__row').length, shown: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, launch: !!document.querySelector('.launch') && !document.querySelector('.launch').hidden, book: document.querySelectorAll('.ps a').length }));
  if (t.rows !== 96 || t.shown !== 31 || !t.launch || t.book) note(`${engine} ${width}: /trips/ ${JSON.stringify(t)}`);
  await page.locator('.ps__m', { hasText: 'June' }).click();
  const june = await page.evaluate(() => [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length);
  if (june !== 13) note(`${engine} ${width}: June shows ${june} dates, expected 13`);
  await page.locator('.ps__m', { hasText: 'All' }).click();
  const all = await page.evaluate(() => [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length);
  if (all !== 96) note(`${engine} ${width}: All shows ${all}, expected 96`);
  // after May 31, 2027 the special and the May dates are gone, nothing rolls forward
  await page.clock.setFixedTime(new Date('2027-06-02T20:00:00Z'));
  await page.goto(base + '/trips/', { waitUntil: 'load' });
  const after = await page.evaluate(() => ({ launch: [...document.querySelectorAll('.launch')].some((l) => l.getClientRects().length), shown: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, may: [...document.querySelectorAll('.ps__m')].some((b) => b.textContent === 'May' && b.getClientRects().length) }));
  if (after.launch || after.may) note(`${engine} ${width}: after May the special or May is still showing: ${JSON.stringify(after)}`);
  await page.goto(base + '/', { waitUntil: 'load' });
  if (await page.evaluate(() => [...document.querySelectorAll('.launch, .chip')].some((l) => l.getClientRects().length))) note(`${engine} ${width}: after May the special still shows on home`);
  await page.clock.setFixedTime(new Date('2026-12-17T20:00:00Z'));

  // header: More (desktop) or the menu (phone, tablet)
  where = 'nav';
  await page.goto(base + '/story/', { waitUntil: 'load' });
  if (width >= 1024) {
    await page.locator('[data-more] summary').click();
    const m = await page.evaluate(() => { const b = document.querySelector('.more').getBoundingClientRect(); return { open: document.querySelector('[data-more]').open, links: document.querySelectorAll('.more a').length, right: b.right, vw: document.documentElement.clientWidth, current: document.querySelector('.more [aria-current]')?.textContent }; });
    if (!m.open || m.links !== 9 || m.right > m.vw || m.current !== 'Our Story') note(`${engine} ${width}: More: ${JSON.stringify(m)}`);
    if (width === 1440) await page.screenshot({ path: `${out}/${engine}-more-${width}.jpg`, quality: 80, clip: { x: 0, y: 0, width, height: 560 } });
    await page.keyboard.press('Escape');
    if (await page.evaluate(() => document.querySelector('[data-more]').open)) note(`${engine} ${width}: Escape did not close More`);
  } else {
    await page.locator('[data-menu-btn]').click();
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => ({ links: document.querySelectorAll('.menu a').length, over: document.querySelector('.menu').scrollWidth - document.querySelector('.menu').clientWidth }));
    if (m.links < 16 || m.over > 0) note(`${engine} ${width}: menu: ${JSON.stringify(m)}`);
    if (width === 390 || width === 768) await page.screenshot({ path: `${out}/${engine}-menu-${width}.jpg`, quality: 80 });
    await page.keyboard.press('Escape');
  }
  await context.close();
}
await browser.close();
server.close();
console.log(problems.length ? `${problems.length} problem(s)` : `${engine}: all pages and widths clean`);
process.exit(problems.length ? 1 : 0);
