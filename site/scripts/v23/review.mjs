// Review of the Version 23 pages (Dec 17; evening: the site now follows v23's structure): every page at 375, 390,
// 768, 1024, 1152, 1280 and 1440 px, in Chrome or WebKit. Besides the checks below: home's first screen (the split from 992 px,
// the picture on top under it, the WHOLE boat inside the picture panel, the two buttons), the open-party
// filters (month and trip together, the count line, the empty state, Clear filters), the old addresses
// (/trips/#open, /trips/#charter) and the header (v23's eight items on one line from 1240 px, the menu under it). Checks, per page and width: no script errors, no failed requests, no sideways scroll, every
// real picture whole (its frame has the picture's own shape, so nothing is cropped), and on /maxxn/ the dialog's
// keyboard and focus behaviour and the hat switcher. Home, Dec 18: the weather card on the sky and the pause button,
// in each of the five pictures, clear of the boat (src/data/hero-sky.json); nothing else on the picture. Dec 18,
// Version 51: the full logo under the hero picture and the larger header logo, the night lights on the night picture
// only (on the boat, colour still under reduced motion), Book Now in waiting on every proposed trip.
// Saves full-page stills at 390 and 1440.
// Usage, after a build: node scripts/v23/review.mjs OUT_DIR [--engine webkit] [--dist dist] [--shots all]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { chromium, webkit } from 'playwright-core';

const SKY = JSON.parse(readFileSync(new URL('../../src/data/hero-sky.json', import.meta.url), 'utf8'));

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

const WIDTHS = [360, 375, 390, 412, 768, 1024, 1152, 1280, 1440]; // 360 and 412: the common Android widths (Casey's phone is 412)
const PAGES = { home: '/', open: '/open-party/', charters: '/charters/', trips: '/trips/', renegade: '/renegade/', story: '/story/', started: '/where-it-started/', experience: '/experience/', innovation: '/innovation/', galley: '/galley/', crew: '/crew/', maxxn: '/maxxn/', reports: '/reports/', faq: '/faq/', policies: '/policies/', contact: '/contact/', info: '/info/' };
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
      for (const img of document.querySelectorAll('.pic__frame img, .tile__pic img, .hat__main img, .pending__bird, .soon__bird, .mx__logo, .site-header__logo img, .footer__logo img, .hero__logo img, .collab__mark img')) {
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

  // /open-party/: the proposed schedule's month and trip buttons, the count line, the empty state, Clear filters
  where = 'open-party-filters';
  await page.goto(base + '/open-party/', { waitUntil: 'load' });
  const shown = () => page.evaluate(() => [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length);
  const t = await page.evaluate(() => ({ rows: document.querySelectorAll('.ps__row').length, shown: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, launch: !!document.querySelector('.launch') && !document.querySelector('.launch').hidden, book: document.querySelectorAll('.ps a').length, live: document.querySelector('[data-ps-live]').textContent }));
  if (t.rows !== 96 || t.shown !== 31 || !t.launch || t.book || t.live !== 'Proposed schedule · 31 departures') note(`${engine} ${width}: /open-party/ ${JSON.stringify(t)}`);
  // Dec 18 (Jimmy: "put the 'book now' button"; Casey: show "Booking opens soon"): every proposed trip carries the
  // Book Now button in waiting: a disabled button that says both, never a link, inside its row, 44 px tall.
  const bk = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.ps__row')].map((r) => ({ r, b: r.querySelector('button.ps__book') }));
    const seen = all.filter(({ r }) => r.getClientRects().length);
    return {
      all: all.length, with: all.filter(({ b }) => b && b.disabled && /^\s*Book Now\s+Booking opens soon\s*$/.test(b.textContent) && !b.hasAttribute('aria-label')).length,
      inRow: seen.every(({ r, b }) => { const R = r.getBoundingClientRect(), B = b.getBoundingClientRect(); return B.left >= R.left - 1 && B.right <= R.right + 1 && B.top >= R.top - 1 && B.bottom <= R.bottom + 1; }),
      tall: Math.min(...seen.map(({ b }) => Math.round(b.getBoundingClientRect().height))),
      spill: seen.filter(({ r }) => [...r.querySelectorAll('.ps__go, .ps__book, .ps__book-soon')].some((e) => e.scrollWidth > e.clientWidth + 1)).length,
    };
  });
  if (bk.all !== 96 || bk.with !== 96 || !bk.inRow || bk.tall < 44 || bk.spill) note(`${engine} ${width}: /open-party/ Book Now in waiting: ${JSON.stringify(bk)}`);
  await page.locator('.ps__m', { hasText: 'June' }).click();
  if ((await shown()) !== 13) note(`${engine} ${width}: June shows ${await shown()} dates, expected 13`);
  await page.locator('[data-k="full"]').click(); // June, Full Day: the four Tuesdays from June 8; the month is kept (v23)
  const juneFull = await page.evaluate(() => ({ n: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, month: document.querySelector('[data-m="6"]').getAttribute('aria-pressed'), count: document.querySelector('#dates-june .ps__count').textContent, live: document.querySelector('[data-ps-live]').textContent }));
  if (juneFull.n !== 4 || juneFull.month !== 'true' || juneFull.count !== '4 proposed' || juneFull.live !== 'Proposed schedule · 4 departures') note(`${engine} ${width}: June + Full Day: ${JSON.stringify(juneFull)}`);
  await page.locator('.ps__m', { hasText: 'May' }).click(); // May has no Full Day: v23's "No matching trips"
  const none = await page.evaluate(() => ({ n: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, none: !document.querySelector('[data-ps-none]').hidden, clear: !document.querySelector('[data-ps-clear]').hidden }));
  if (none.n !== 0 || !none.none || !none.clear) note(`${engine} ${width}: May + Full Day should be empty: ${JSON.stringify(none)}`);
  if (width === 390 || width === 1440) await page.screenshot({ path: `${out}/${engine}-open-party-none-${width}.jpg`, quality: 80 });
  await page.locator('[data-ps-clear]').click();
  const cleared = await page.evaluate(() => ({ n: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, none: !document.querySelector('[data-ps-none]').hidden, clear: !document.querySelector('[data-ps-clear]').hidden, focus: document.activeElement?.textContent }));
  if (cleared.n !== 96 || cleared.none || cleared.clear || cleared.focus !== 'All') note(`${engine} ${width}: Clear filters: ${JSON.stringify(cleared)}`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 0) note(`${engine} ${width}: /open-party/ with every date: sideways scroll ${over}px`);
  // after May 31, 2027 the special and the May dates are gone, nothing rolls forward
  await page.clock.setFixedTime(new Date('2027-06-02T20:00:00Z'));
  await page.goto(base + '/open-party/', { waitUntil: 'load' });
  const after = await page.evaluate(() => ({ launch: [...document.querySelectorAll('.launch')].some((l) => l.getClientRects().length), shown: [...document.querySelectorAll('.ps__row')].filter((r) => r.getClientRects().length).length, may: [...document.querySelectorAll('.ps__m')].some((b) => b.textContent === 'May' && b.getClientRects().length) }));
  if (after.launch || after.may) note(`${engine} ${width}: after May the special or May is still showing: ${JSON.stringify(after)}`);
  await page.goto(base + '/', { waitUntil: 'load' });
  if (await page.evaluate(() => [...document.querySelectorAll('.launch, .chip')].some((l) => l.getClientRects().length))) note(`${engine} ${width}: after May the special still shows on home`);
  await page.clock.setFixedTime(new Date('2026-12-17T20:00:00Z'));

  // the old address: /trips/#open and /trips/#charter go on to the pages they meant; /trips/ itself offers both
  where = 'old-addresses';
  for (const [from, to] of [['/trips/#open', '/open-party/'], ['/trips/#charter', '/charters/']]) {
    await page.goto(base + from, { waitUntil: 'load' });
    await page.waitForURL(`**${to}`, { timeout: 5000 }).catch(() => {});
    if (new URL(page.url()).pathname !== to) note(`${engine} ${width}: ${from} did not go on to ${to} (at ${page.url()})`);
  }
  await page.goto(base + '/trips/', { waitUntil: 'load' });
  const ways = await page.evaluate(() => [...document.querySelectorAll('main a.card')].map((a) => a.getAttribute('href')).join());
  if (ways !== '/open-party/,/charters/' || new URL(page.url()).pathname !== '/trips/') note(`${engine} ${width}: /trips/ should offer both pages: ${ways}`);

  // home: v23's first screen. The whole boat is in the picture panel; the special shows; the two buttons lead on.
  where = 'home-hero';
  await page.goto(base + '/', { waitUntil: 'load' });
  const hero = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)?.getBoundingClientRect();
    const pic = q('.hero__pic'), copy = q('.hero__copy'), img = document.querySelector('.hero__fill');
    // where the boat sits on the plate (hero.css; Version 52: Jimmy's starboard renderings, one 16:9 plate):
    // x 31.2–96.6%, y 3.2–81.5% (antenna tips to the foot of the hull)
    const [bx0, bx1, by0, by1] = [0.312, 0.966, 0.032, 0.815];
    const ar = 16 / 9;
    const scale = Math.max(pic.width / ar, pic.height); // the plate's drawn height (cover)
    const pw = scale * ar, ph = scale;
    const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const left = (pic.width - pw) * ox, top = (pic.height - ph) * oy;
    return {
      split: copy.right <= pic.left + 1, stacked: pic.bottom <= copy.top + 1, vw: document.documentElement.clientWidth,
      boat: [left + bx0 * pw, left + bx1 * pw, top + by0 * ph, top + by1 * ph].map(Math.round), pic: [Math.round(pic.width), Math.round(pic.height)],
      // everywhere she goes through the six v54 loops as she rides the swell (art/v54-loops/poses.json: measured
      // x 31.3–96.1%, y 1.1–82.6%, her outline and every antenna; half a percent added): x 30.8–96.6%, y 0.6–83.1%
      reach: [left + 0.308 * pw, left + 0.966 * pw, top + 0.006 * ph, top + 0.831 * ph].map(Math.round),
      buttons: [...document.querySelectorAll('.hero__actions a')].map((a) => a.getAttribute('href')).join(), h1: document.querySelector('.hero__h1').textContent.replace(/\s+/g, ' ').trim(),
      // Dec 17, 21:04 to 21:07 (Casey): no second logo under the header's, no "Rendering" label on the video (its alt
      // says it), the header's four controls inside the bar (what may lie on the picture: the Dec 18 check below)
      // Dec 18 (Jimmy: "If they can add renegade sportfishing under the boat"; Casey: "Yes, Jimmy's way"): exactly one
      // logo in the hero, the full mark, in the copy: after "San Diego, California", before the headline, whole,
      // and never on the picture
      logos: document.querySelectorAll('.hero img[src*="logo"]').length,
      logo: (() => {
        const img = document.querySelector('.hero__copy .hero__logo img'); if (!img) return null;
        const b = img.getBoundingClientRect(), e = q('.hero__eyebrow'), h = q('.hero__h1');
        return { full: /logo-full/.test(img.currentSrc || img.src), w: Math.round(b.width), shape: +(b.width / b.height / (img.naturalWidth / img.naturalHeight || 1)).toFixed(2), afterPlace: b.top >= e.bottom - 1, beforeHead: b.bottom <= h.top + 1,
          offPic: b.right <= pic.left + 1 || b.left >= pic.right - 1 || b.top >= pic.bottom - 1, in: b.left >= 0 && b.right <= document.documentElement.clientWidth };
      })(),
      headLogo: Math.round(q('.site-header__logo img').height),
      tag: /Rendering/.test(document.querySelector('.hero').innerText),
      alt: document.querySelector('.hero__fill').alt,
      picB: Math.round(pic.bottom),
      bar: q('.hero__bar') && [Math.round(q('.hero__bar').top), Math.round(q('.hero__bar').bottom)],
      head: [...document.querySelectorAll('.site-header__bar > :is(a, button)')].filter((e) => e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= document.documentElement.clientWidth && b.top >= 0 && b.bottom <= document.querySelector('.site-header').getBoundingClientRect().bottom + 1; }),
      actions: (() => { const [a, b] = [...document.querySelectorAll('.hero__actions a')].map((e) => e.getBoundingClientRect()); return Math.abs(a.top - b.top) < 2; })(),
      h1fits: [...document.querySelectorAll('.hero__line > span')].every((s) => s.scrollWidth <= s.parentElement.clientWidth + 1),
    };
  });
  const [b0, b1, b2, b3] = hero.boat;
  if (b0 < -2 || b1 > hero.pic[0] + 2 || b2 < -2 || b3 > hero.pic[1] + 2) note(`${engine} ${width}: hero: the boat is cut by the picture panel: boat ${hero.boat} in ${hero.pic}`);
  // ... and in every frame of the loops, not only at rest
  const [r0, r1, r2, r3] = hero.reach;
  if (r0 < -1 || r1 > hero.pic[0] + 1 || r2 < -1 || r3 > hero.pic[1] + 1) note(`${engine} ${width}: hero: the boat leaves the picture panel as she rocks in the loops: reach ${hero.reach} in ${hero.pic}`);
  // upright phones and tablets: sky over the antennas and clear water under the hull (Casey: "Water is cut off").
  // Jimmy's rendering has 3.2% of its height of sky over the antenna tips, no more: all of it must show.
  if (width < 992 && (b2 < hero.pic[0] * 0.015 || hero.pic[1] - b3 < hero.pic[0] * 0.07)) note(`${engine} ${width}: hero: too little sky or water around the boat: boat ${hero.boat} in ${hero.pic}`);
  // Dec 18 (Casey: "Up here can we have some sort of semi transparent weather report"): the weather card may sit on
  // the SKY of the picture, and the pause button too; nothing else may be on the picture, and neither may touch the
  // boat, antennas included, in any of the five pictures. Where the sky is free: src/data/hero-sky.json (measured
  // from the loops, scripts/hero/sky-bounds.py). Checked with the picture at rest both ways (plain, and drawn 1.04
  // times by the pull-back effect), with a reading answered for each picture.
  // v54 (Dec 18, night): six pictures (day, grey day, golden hour, first light, night, grey night), each frame 1 of
  // its photoreal loop. Grey and blowing shows the calm grey picture: there is no rougher-water loop (SEA_CLIPS).
  const FIVE = [
    ['day-clear', '2026-12-17T20:00:00Z', { cloud: 0, windKt: 5 }],
    ['day-overcast', '2026-12-17T20:00:00Z', { cloud: 4, windKt: 5 }],
    ['day-overcast', '2026-12-17T20:00:00Z', { cloud: 4, windKt: 19, gustKt: 26, swellFt: 7 }],
    ['dusk-clear', '2026-12-18T00:25:00Z', { cloud: 0, windKt: 5 }],
    ['dawn-clear', '2026-12-17T14:50:00Z', { cloud: 0, windKt: 5 }],
    ['night-clear', '2026-12-18T06:00:00Z', { cloud: 0, windKt: 5 }],
    ['night-overcast', '2026-12-18T06:00:00Z', { cloud: 4, windKt: 5 }],
  ];
  for (const [picture, when, reading] of FIVE) {
    where = `home-card ${picture}`;
    await page.clock.setFixedTime(new Date(when));
    await page.unroute('**/api/**');
    await page.route('**/api/**', (r) => (r.request().url().includes('conditions') ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ windDeg: 280, humidity: 65, swellFt: 3, periodS: 13, waterF: 64, tempF: 68, visMi: 10, updated: new Date(Date.parse(when) - 42 * 6e4).toISOString(), ...reading }) }) : r.fulfill({ status: 503, body: '' })));
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('.wxc.is-on') || matchMedia('(orientation: landscape) and (max-width: 61.99em)').matches, null, { timeout: 8000 }).catch(() => {});
    const c = await page.evaluate(({ SKY, PULL }) => {
      for (const a of document.querySelector('.wxc').getAnimations()) a.finish(); // the clock is held still here: end the fade by hand
      const pic = document.querySelector('.hero__pic'), P = pic.getBoundingClientRect(), img = document.querySelector('.hero__fill');
      const plate = 'l';
      const ar = 16 / 9;
      const ph = Math.max(P.width / ar, P.height), pw = ph * ar;
      const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const left = (P.width - pw) * ox, top = (P.height - ph) * oy;
      const [tx, ty] = getComputedStyle(document.querySelector('.hero__media')).transformOrigin.split(' ').map(parseFloat);
      const still = document.documentElement.dataset.still;
      const free = SKY[plate][still];
      const at = (x, y, s) => [tx + (left + x * pw - tx) * s, ty + (top + y * ph - ty) * s]; // a point of the plate, in the panel
      const rel = (e) => { const b = e.getBoundingClientRect(); return { l: b.left - P.left, t: b.top - P.top, r: b.right - P.left, b: b.bottom - P.top, w: b.width }; };
      const inSky = (b, side) => [1, PULL].every((s) => free[side].some(([x, y]) => { const [X, Y] = at(x, y, s); return (side === 'left' ? b.r <= X : b.l >= X) && b.b <= Y; }));
      // the boat's box on the plate (hero.css), with her reach through the loops, for what sits on the water
      const [bx0, bx1, by0, by1] = [0.308, 0.966, 0.006, 0.831];
      const offBoat = (b) => [1, PULL].every((s) => { const [X0, Y0] = at(bx0, by0, s), [X1, Y1] = at(bx1, by1, s); return b.r <= X0 || b.l >= X1 || b.b <= Y0 || b.t >= Y1; });
      const card = document.querySelector('.wxc'), pause = document.querySelector('[data-hero-pause]');
      pause.hidden = false; // this build has no loops: show the button where it would be
      const shown = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      const out = { still, plate, split: P.left > 1, sideways: matchMedia('(orientation: landscape) and (max-width: 61.99em)').matches };
      if (shown(card)) {
        const b = rel(card);
        out.card = { tier: card.dataset.tier, box: [b.l, b.t, b.r, b.b].map(Math.round), sky: inSky(b, 'left'), in: b.l >= 0 && b.t >= 0 && b.r <= P.width && b.b <= P.height, on: +getComputedStyle(card).opacity,
          spill: [...card.querySelectorAll('.wxc__place, .wxc__cond, .wxc__rows > div')].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
          say: card.querySelector('[data-wxc-say]').textContent, drawn: card.querySelector('.wxc__in').getAttribute('aria-hidden'), glyph: card.querySelector('svg').childElementCount };
      }
      const pb = rel(pause);
      out.pause = { box: [pb.l, pb.t, pb.r, pb.b].map(Math.round), onPic: pb.b > 0 && pb.t < P.height && pb.r > 0 && pb.l < P.width, clear: out.split ? offBoat(pb) : inSky(pb, 'right'), target: (() => { const a = getComputedStyle(pause, '::after'); return pb.w - parseFloat(a.left) - parseFloat(a.right); })() };
      // anything else laid on the picture: nothing may be
      const known = new Set(['hero__sway', 'hero__media', 'hero__dim', 'hero__tint', 'hero__veil', 'hero__seam', 'wxc']);
      out.extra = [...pic.children].filter((e) => ![...e.classList].some((k) => known.has(k))).map((e) => e.className || e.tagName);
      for (const e of document.querySelectorAll('.hero__bar *, .hero__copy *')) {
        if (e === pause || pause.contains(e) || !shown(e) || e.children.length) continue;
        const b = rel(e);
        if (b.w && b.b > 1 && b.t < P.height - 1 && b.r > 1 && b.l < P.width - 1) out.extra.push(e.className || e.tagName);
      }
      out.readout = shown(document.querySelector('[data-hero-readout]'));
      return out;
    }, { SKY, PULL: 1.04 });
    // Dec 18 (Jimmy: "stern underwater color changing lights, natural lighting in the galley and red lights in the
    // wheel house"): at night, and only at night, the lights are on the boat: three red panes and three warm ones
    // inside the boat's box, the pool of light at the stern, all in the picture's own layer and clear of the card.
    // This run asks for reduced motion: the colour must hold still (no animation running).
    // Version 52: OFF in every picture. Jimmy's night rendering has his lighting painted in (red wheelhouse, lit
    // galley, the light under the stern); ours, measured on the old boat, must not be laid over it.
    const nl = await page.evaluate(() => {
      const root = document.querySelector('.nl');
      if (!root || !root.classList.contains('is-on')) return { on: false };
      const P = document.querySelector('.hero__pic').getBoundingClientRect(), img = document.querySelector('.hero__fill');
      const plate = 'l';
      const ar = 16 / 9;
      const ph = Math.max(P.width / ar, P.height), pw = ph * ar;
      const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const left = P.left + (P.width - pw) * ox, top = P.top + (P.height - ph) * oy;
      const [bx0, bx1, by0, by1] = [0.312, 0.966, 0.032, 0.815];
      const box = (e) => e.getBoundingClientRect();
      const onBoat = (e) => { const b = box(e); return b.width > 2 && b.left >= left + bx0 * pw - 2 && b.right <= left + bx1 * pw + 2 && b.top >= top + by0 * ph - 2 && b.bottom <= top + by1 * ph + 2; };
      const card = document.querySelector('.wxc'), cb = card.getClientRects().length ? box(card) : null;
      const clear = (e) => { const b = box(e); return !cb || b.right <= cb.left || b.left >= cb.right || b.bottom <= cb.top || b.top >= cb.bottom; };
      const wheel = [...root.querySelectorAll('.nl__pane--wheel')], galley = [...root.querySelectorAll('.nl__pane--galley')], sea = root.querySelector('.nl__sea'), s = box(sea);
      return { on: true, inMedia: !!root.closest('.hero__media'), hidden: root.getAttribute('aria-hidden'), wheel: wheel.length, galley: galley.length, onBoat: [...wheel, ...galley].every(onBoat), clear: [...wheel, ...galley].every(clear),
        wheelOverGalley: Math.max(...wheel.map((e) => box(e).bottom)) <= Math.min(...galley.map((e) => box(e).top)) + 1,
        stern: [Math.round(s.left - left - 0.5 * (bx0 + bx1) * pw), Math.round(s.top - top - by0 * ph), Math.round(top + by1 * ph - s.top)], hues: root.querySelectorAll('.nl__hue').length,
        moving: root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.animationName).length, first: +getComputedStyle(root.querySelector('.nl__hue')).opacity };
    });
    if (nl.on || (await page.evaluate(() => !!document.querySelector('.nl')))) note(`${engine} ${width} ${picture}: our night lights are on; since Version 52 they are off in every picture`);
    // the shimmer's canvas is in the picture's own layer and only over water (under the horizon of the plate)
    const water = await page.evaluate(() => { const c = document.querySelector('.hero__water'); if (!c) return null; const b = c.getBoundingClientRect(), i = document.querySelector('.hero__pic').getBoundingClientRect(); return { inMedia: !!c.closest('.hero__media'), top: (b.top - i.top) / i.height, hidden: c.getAttribute('aria-hidden') }; });
    if (water && (!water.inMedia || water.hidden !== 'true' || water.top < 0.3)) note(`${engine} ${width} ${picture}: the water shimmer: ${JSON.stringify(water)}`);
    if (c.still !== picture) note(`${engine} ${width}: weather card: expected the ${picture} picture, got ${c.still}`);
    if (c.extra.length) note(`${engine} ${width} ${picture}: something else is laid on the hero picture: ${c.extra.join(', ')}`);
    if (c.sideways) {
      if (c.card || !c.readout) note(`${engine} ${width} ${picture}: on its side under the split the readings belong in the row under the picture: ${JSON.stringify(c)}`);
    } else {
      if (!c.card) note(`${engine} ${width} ${picture}: the weather card is not showing`);
      else if (!c.card.sky || !c.card.in || c.card.on < 0.99 || c.card.spill || c.card.drawn !== 'true' || !c.card.glyph || !/^San Diego weather, 42 minutes ago: (Clear|Overcast), 68 degrees\. Wind west at \d+ knots/.test(c.card.say)) note(`${engine} ${width} ${picture}: weather card: ${JSON.stringify(c.card)}`);
      if (c.readout) note(`${engine} ${width} ${picture}: the readings are shown twice (card and row)`);
      if (!c.pause.onPic || !c.pause.clear || c.pause.target < 44) note(`${engine} ${width} ${picture}: pause button: ${JSON.stringify(c.pause)}`);
    }
    if (picture === 'night-clear' && (width === 390 || width === 412 || width === 1440)) await page.screenshot({ path: `${out}/${engine}-home-card-${width}.jpg`, quality: 85 });
  }
  await page.unroute('**/api/**');
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  await page.clock.setFixedTime(new Date('2026-12-17T20:00:00Z'));
  const lg = hero.logo;
  if (hero.logos !== 1 || !lg || !lg.full || lg.w < 120 || Math.abs(lg.shape - 1) > 0.03 || !lg.afterPlace || !lg.beforeHead || !lg.offPic || !lg.in) note(`${engine} ${width}: hero: the full logo belongs under the picture, between the place and the headline, whole: ${JSON.stringify(hero.logo)} (${hero.logos} logos)`);
  // the header's logo, "a little larger" (Jimmy, Dec 18): 44 px on phones, 48 on tablets, 56 from 1024 px (at a 16 px root)
  if (hero.headLogo < (width < 768 ? 44 : width < 1024 ? 48 : 56)) note(`${engine} ${width}: the header's logo is ${hero.headLogo} px tall`);
  if (hero.tag || !/^Rendering of the Renegade/.test(hero.alt) || hero.head.includes(false) || !hero.actions) note(`${engine} ${width}: hero first screen: ${JSON.stringify(hero)}`);
  if ((width >= 992) !== hero.split || (width < 992) !== hero.stacked) note(`${engine} ${width}: hero layout: ${JSON.stringify(hero)}`);
  if (hero.buttons !== '/open-party/,/charters/' || hero.h1 !== 'A new standard in sportfishing.' || !hero.h1fits) note(`${engine} ${width}: hero copy: ${JSON.stringify(hero)}`);
  if (width === 390 || width === 412 || width === 1440) await page.screenshot({ path: `${out}/${engine}-home-first-screen-${width}.jpg`, quality: 85 });

  // header: v23's eight items on one line (from 1240 px) or the menu
  where = 'nav';
  await page.goto(base + '/story/', { waitUntil: 'load' });
  if (width >= 1240) {
    const m = await page.evaluate(() => { const links = [...document.querySelectorAll('.site-nav a')]; const tops = new Set(links.map((a) => Math.round(a.getBoundingClientRect().top))); const book = document.querySelector('.book--head').getBoundingClientRect(); return { n: links.length, lines: tops.size, right: Math.round(book.right), vw: document.documentElement.clientWidth, gap: Math.round(document.querySelector('.site-nav').getBoundingClientRect().left - document.querySelector('.site-header__logo').getBoundingClientRect().right), book: document.querySelector('.book--head').textContent.trim() }; });
    if (m.n !== 8 || m.lines !== 1 || m.right > m.vw || m.gap < 12 || m.book !== 'Book Now') note(`${engine} ${width}: header: ${JSON.stringify(m)}`);
  } else {
    const bar = await page.evaluate(() => ({ nav: !!document.querySelector('.site-nav').getClientRects().length, right: Math.round(document.querySelector('[data-menu-btn]').getBoundingClientRect().right), vw: document.documentElement.clientWidth }));
    if (bar.nav || bar.right > bar.vw) note(`${engine} ${width}: header bar: ${JSON.stringify(bar)}`);
    await page.locator('[data-menu-btn]').click();
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => ({ main: [...document.querySelectorAll('.menu__name')].map((n) => n.textContent).join(' | '), links: document.querySelectorAll('.menu a').length, over: document.querySelector('.menu').scrollWidth - document.querySelector('.menu').clientWidth, wide: [...document.querySelectorAll('.menu__name')].some((n) => n.getBoundingClientRect().right > document.documentElement.clientWidth - 8) }));
    if (m.main !== 'The Experience | The Boat | Open Party | Private Charters | Fish Counts | The Crew | MAXXN | Contact' || m.links < 17 || m.over > 0 || m.wide) note(`${engine} ${width}: menu: ${JSON.stringify(m)}`);
    if (width === 390 || width === 768) await page.screenshot({ path: `${out}/${engine}-menu-${width}.jpg`, quality: 80 });
    await page.keyboard.press('Escape');
  }
  await context.close();
}
await browser.close();
server.close();
console.log(problems.length ? `${problems.length} problem(s)` : `${engine}: all pages and widths clean`);
process.exit(problems.length ? 1 : 0);
