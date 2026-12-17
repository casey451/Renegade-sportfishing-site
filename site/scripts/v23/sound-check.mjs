// The song (src/scripts/sound.ts), checked in Chrome or WebKit. Usage, after a build:
//   node scripts/v23/sound-check.mjs [--engine webkit]
// A first visit with sound refused until a gesture (the browsers' default for real visitors): nothing is fetched
// on load; the first click starts it; the button shows it; the next page carries on from the saved second;
// Mute stops it, is remembered, and nothing starts or is fetched again; the button plays it again on request.
// The welcome cue (the card under the Music button): shown on a first visit and only once, placed inside the
// screen and clear of the headline and Book, closed by a start anywhere; Play Music starts the song; No Sound and
// Escape mute for good with nothing fetched; never after a mute; shown, still, with reduced motion; folds away
// when the first screen has scrolled by.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';

const args = process.argv.slice(2);
const engine = args.includes('--engine') ? args[args.indexOf('--engine') + 1] : 'chromium';
const dist = resolve('dist');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4' };
const server = createServer((req, res) => { // no byte ranges on purpose: like Workers static assets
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
const browser = engine === 'webkit' ? await webkit.launch() : await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=document-user-activation-required'] });
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${engine}: ${what}`); if (!ok) failed++; };

const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
let fetched = 0;
page.on('request', (r) => r.url().endsWith('.m4a') && fetched++);
page.on('pageerror', (e) => check(false, `script error: ${e.message}`));
await page.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
// what the page's own Audio element is doing
await page.addInitScript(() => {
  const A = window.Audio;
  window.Audio = function (...a) { const el = new A(...a); (window.__audios ??= []).push(el); return el; };
});
const cueState = (pg) => pg.evaluate(() => {
  const el = document.querySelector('[data-cue]');
  const r = el.getBoundingClientRect();
  const hit = (sel) => { const o = document.querySelector(sel)?.getBoundingClientRect(); return !!o && !el.hidden && r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom; };
  return { open: !el.hidden && getComputedStyle(el).display !== 'none', role: el.getAttribute('role'), label: el.getAttribute('aria-label'), modal: el.getAttribute('aria-modal'), fixed: getComputedStyle(el).position === 'fixed',
    buttons: [...el.querySelectorAll('button')].map((b) => b.textContent.trim()), inside: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.top >= 0 && r.bottom <= innerHeight,
    covers: hit('h1') || hit('.hero .book') || hit('.book--head') || hit('[data-menu-btn]'), seen: localStorage.getItem('rs-music-cue'), off: localStorage.getItem('rs-music'), focus: document.activeElement?.matches('[data-sound]') ? 'music' : document.activeElement?.textContent?.trim().slice(0, 12) };
});
const state = () => page.evaluate(() => { const a = (window.__audios ?? [])[0]; const b = document.querySelector('[data-sound]'); return { pressed: b?.getAttribute('aria-pressed'), hidden: b?.hidden, label: b?.getAttribute('aria-label'), playing: !!a && !a.paused && a.src.startsWith('blob:'), t: a?.currentTime ?? 0, vol: a?.volume, off: localStorage.getItem('rs-music') }; });

await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(1500);
let s = await state();
check(fetched === 0 && !s.playing && s.pressed === 'false' && !s.hidden && s.label === 'Music', `first visit: nothing fetched, silent, Music button shown, not pressed (${JSON.stringify(s)}, fetched ${fetched})`);
let c = await cueState(page);
check(c.open && c.role === 'dialog' && c.label === 'Music' && c.modal === null && c.fixed && c.buttons.join('|') === 'Play Music|No Sound' && c.inside && !c.covers, `first visit: the welcome cue is open, a labelled non-modal dialog, fixed, inside the screen, clear of the headline and Book (${JSON.stringify(c)})`);

await page.locator('h1').click(); // a click anywhere
await page.waitForFunction(() => document.querySelector('[data-sound]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 }).catch(() => {});
await page.waitForFunction(() => (window.__audios?.[0]?.currentTime ?? 0) > 2, null, { timeout: 20000 }).catch(() => {});
s = await state();
check(fetched === 1 && s.playing && s.pressed === 'true' && s.t > 1 && s.vol <= 0.33, `first click: fetched once, playing, button pressed, volume ${s.vol?.toFixed(2)} at ${s.t.toFixed(1)} s`);
check(!(await cueState(page)).open, 'the cue closes when the song starts by a click elsewhere');

// keyboard: the button is reachable and is a toggle button
const kb = await page.evaluate(() => { const b = document.querySelector('[data-sound]'); b.focus(); return document.activeElement === b && b.tagName === 'BUTTON'; });
check(kb, 'Music button takes keyboard focus');

await page.goto(base + '/trips/', { waitUntil: 'load' });
await page.waitForTimeout(1200);
s = await state();
if (!s.playing) { await page.locator('h1').click(); await page.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0; }, null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(800); s = await state(); console.log(`     (${engine} waited for a tap on the new page)`); }
check(s.playing && s.t > 2.2, `next page: carries on from the saved second, not from the top (${s.t.toFixed(1)} s)`);

await page.locator('[data-sound]').focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
s = await state();
check(!s.playing && s.pressed === 'false' && s.off === 'off', 'Mute (keyboard): stops, button not pressed, choice saved');

const before = fetched;
await page.goto(base + '/renegade/', { waitUntil: 'load' });
await page.waitForTimeout(800);
await page.locator('h1').click();
await page.waitForTimeout(1200);
s = await state();
check(!s.playing && fetched === before && s.pressed === 'false', 'after Mute: another page and a click start nothing and fetch nothing');

await page.locator('[data-sound]').click();
await page.waitForFunction(() => document.querySelector('[data-sound]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);
s = await state();
check(s.playing && s.off === null, 'the button plays it again and clears the mute');
await context.close();

// Reduced motion: no self-start, even on a click elsewhere; the button still works
const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const p2 = await calm.newPage();
let f2 = 0;
p2.on('request', (r) => r.url().endsWith('.m4a') && f2++);
await p2.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
await p2.goto(base + '/story/', { waitUntil: 'load' });
await p2.locator('h1').click();
await p2.waitForTimeout(1000);
check(f2 === 0 && (await p2.locator('[data-sound]').getAttribute('aria-pressed')) === 'false', 'reduced motion: no self-start, nothing fetched');
await p2.waitForTimeout(600);
c = await cueState(p2);
const still = await p2.evaluate(() => { const st = getComputedStyle(document.querySelector('[data-cue]')); return st.transitionDuration.split(',').every((d) => parseFloat(d) < 0.001) && st.opacity === '1' && st.transform === 'none'; });
check(c.open && c.inside && !c.covers && still, `reduced motion: the cue is shown, without movement, and a click elsewhere started nothing (${JSON.stringify(c)})`);
const box = await p2.evaluate(() => { const b = document.querySelector('[data-sound]').getBoundingClientRect(); const k = document.querySelector('.book--head').getBoundingClientRect(); const n = document.querySelector('.site-nav').getBoundingClientRect(); return { w: b.width, gapBook: k.left - b.right, gapNav: b.left - n.right }; });
check(box.w >= 40 && box.gapBook >= 8 && box.gapNav >= 0, `desktop header: the button sits between the nav and Book Online (${JSON.stringify(box)})`);
await calm.close();

// The welcome cue by itself: each answer on a fresh visitor, phone and desktop.
const fresh = async (width, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, ...opts });
  const pg = await ctx.newPage();
  const n = { fetched: 0 };
  pg.on('request', (r) => r.url().endsWith('.m4a') && n.fetched++);
  pg.on('pageerror', (e) => check(false, `script error: ${e.message}`));
  await pg.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const el = new A(...a); (window.__audios ??= []).push(el); return el; }; });
  const open = async (path) => { await pg.goto(base + path, { waitUntil: 'load' }); await pg.waitForTimeout(1600); return cueState(pg); };
  return { ctx, pg, n, open };
};
for (const width of [390, 1440]) {
  // Play Music
  let v = await fresh(width);
  c = await v.open('/');
  check(c.open && c.inside && !c.covers && v.n.fetched === 0, `${width}: cue open on a first visit, inside the screen, covering no headline or button, nothing fetched`);
  await v.pg.locator('[data-cue-play]').click();
  await v.pg.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0.3; }, null, { timeout: 20000 }).catch(() => {});
  c = await cueState(v.pg);
  check(!c.open && v.n.fetched === 1 && c.off === null && (await v.pg.locator('[data-sound]').getAttribute('aria-pressed')) === 'true', `${width}: Play Music starts the song through the Music button's own start (fetched once, button pressed), cue closed`);
  c = await v.open('/trips/');
  check(!c.open && c.seen === '1', `${width}: not shown a second time`);
  await v.ctx.close();

  // No Sound
  v = await fresh(width);
  await v.open('/');
  await v.pg.locator('[data-cue-no]').click();
  await v.pg.waitForTimeout(300);
  c = await cueState(v.pg);
  check(!c.open && c.off === 'off' && v.n.fetched === 0, `${width}: No Sound closes it, the mute is saved, nothing fetched`);
  await v.pg.locator('h1').click();
  await v.pg.waitForTimeout(900);
  c = await v.open('/renegade/');
  await v.pg.locator('h1').click();
  await v.pg.waitForTimeout(700);
  check(!c.open && v.n.fetched === 0, `${width}: after No Sound, taps and another page start nothing and show no cue`);
  await v.ctx.close();
}
// Keyboard: the cue follows the Music button in the tab order, traps nobody, and Escape answers No Sound.
{
  const v = await fresh(1440);
  await v.open('/');
  await v.pg.locator('[data-sound]').focus();
  await v.pg.keyboard.press('Tab');
  const a = await cueState(v.pg);
  await v.pg.keyboard.press('Tab');
  const b = await cueState(v.pg);
  await v.pg.keyboard.press('Tab');
  const out = await v.pg.evaluate(() => !document.querySelector('[data-cue]').contains(document.activeElement));
  await v.pg.keyboard.press('Shift+Tab');
  await v.pg.keyboard.press('Escape');
  await v.pg.waitForTimeout(200);
  c = await cueState(v.pg);
  check(a.focus === 'Play Music' && b.focus === 'No Sound' && out && !c.open && c.off === 'off' && c.focus === 'music' && v.n.fetched === 0, `keyboard: Tab from the Music button reaches Play Music, then No Sound, then leaves (no trap); Escape closes it as No Sound and focus returns to the Music button (${a.focus}, ${b.focus}, ${out}, ${JSON.stringify(c)})`);
  await v.ctx.close();
}
// Never after a mute; Save-Data still starts on a tap; folds away once the first screen has scrolled by.
{
  let v = await fresh(390);
  await v.pg.addInitScript(() => localStorage.setItem('rs-music', 'off'));
  c = await v.open('/');
  check(!c.open && c.seen === null, 'a visitor who muted before is never shown the cue');
  await v.ctx.close();
  v = await fresh(390);
  await v.pg.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' }, configurable: true }));
  c = await v.open('/');
  await v.pg.locator('h1').first().click(); await v.pg.waitForTimeout(3000);
  check(v.n.fetched > 0, 'Save-Data (Casey, Dec 17): a tap still starts the song');
  await v.ctx.close();
  v = await fresh(390);
  await v.open('/');
  await v.pg.evaluate(() => scrollTo(0, innerHeight * 1.2));
  await v.pg.waitForTimeout(400);
  c = await cueState(v.pg);
  check(!c.open && c.off === null, 'the cue folds away once the first screen has scrolled by (no mute set)');
  await v.ctx.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
