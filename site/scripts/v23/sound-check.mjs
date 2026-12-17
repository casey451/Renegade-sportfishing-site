// The song (src/scripts/sound.ts), checked in Chrome or WebKit. Usage, after a build:
//   node scripts/v23/sound-check.mjs [--engine webkit]
// A first visit with sound refused until a gesture (the browsers' default for real visitors): nothing is fetched
// on load; the first click starts it; the button shows it; the next page carries on from the saved second;
// Mute stops it, is remembered, and nothing starts or is fetched again; the button plays it again on request.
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
const state = () => page.evaluate(() => { const a = (window.__audios ?? [])[0]; const b = document.querySelector('[data-sound]'); return { pressed: b?.getAttribute('aria-pressed'), hidden: b?.hidden, label: b?.getAttribute('aria-label'), playing: !!a && !a.paused && a.src.startsWith('blob:'), t: a?.currentTime ?? 0, vol: a?.volume, off: localStorage.getItem('rs-music') }; });

await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(1500);
let s = await state();
check(fetched === 0 && !s.playing && s.pressed === 'false' && !s.hidden && s.label === 'Music', `first visit: nothing fetched, silent, Music button shown, not pressed (${JSON.stringify(s)}, fetched ${fetched})`);

await page.locator('h1').click(); // a click anywhere
await page.waitForFunction(() => document.querySelector('[data-sound]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 }).catch(() => {});
await page.waitForFunction(() => (window.__audios?.[0]?.currentTime ?? 0) > 2, null, { timeout: 20000 }).catch(() => {});
s = await state();
check(fetched === 1 && s.playing && s.pressed === 'true' && s.t > 1 && s.vol <= 0.33, `first click: fetched once, playing, button pressed, volume ${s.vol?.toFixed(2)} at ${s.t.toFixed(1)} s`);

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

// Save-Data / reduced motion: no self-start, even on a click elsewhere; the button still works
const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const p2 = await calm.newPage();
let f2 = 0;
p2.on('request', (r) => r.url().endsWith('.m4a') && f2++);
await p2.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
await p2.goto(base + '/story/', { waitUntil: 'load' });
await p2.locator('h1').click();
await p2.waitForTimeout(1000);
check(f2 === 0 && (await p2.locator('[data-sound]').getAttribute('aria-pressed')) === 'false', 'reduced motion: no self-start, nothing fetched');
const box = await p2.evaluate(() => { const b = document.querySelector('[data-sound]').getBoundingClientRect(); const k = document.querySelector('.book--head').getBoundingClientRect(); const n = document.querySelector('.site-nav').getBoundingClientRect(); return { w: b.width, gapBook: k.left - b.right, gapNav: b.left - n.right }; });
check(box.w >= 40 && box.gapBook >= 8 && box.gapNav >= 0, `desktop header: the button sits between the nav and Book Online (${JSON.stringify(box)})`);
await calm.close();
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
