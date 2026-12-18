// The song (src/scripts/sound.ts), checked in Chrome or WebKit. Usage, after a build:
//   node scripts/v23/sound-check.mjs [--engine webkit]
// A first visit with sound refused until a gesture (the browsers' default for real visitors): nothing is fetched
// on load; the first click starts it; the button shows it; the next page carries on from the saved second.
// A click on ANYTHING starts it (Casey, Dec 17, 15:47): the page, a button (Menu), a link (the next page plays).
// Mute stops it FOR THIS VISIT: nothing starts, is fetched or glows on any page of the visit; the button plays it
// again. A new visit (a new tab: fresh sessionStorage) glows and starts on a tap again. The old permanent flag
// (localStorage rs-music = off) is ignored and deleted.
// The glow (the `glow` effect of motion.css on the Music button): on while the song could play but is not playing;
// lit mustard with a ring radiating, quick for about 19 s and slower after that, never settling, on every page;
// off the moment a start goes ahead, on a mute and at the song's end; still (lit, a ring, no animation) with
// reduced motion, where a tap on anything still starts the song; it moves no layout and changes neither the
// button's name nor its pressed state. No welcome card is left.
// A browser whose refused play() never answers (Samsung Internet): the button glows and the first tap still starts it.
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
const glowState = (pg) => pg.evaluate(() => {
  const b = document.querySelector('[data-sound]');
  const h = getComputedStyle(b, '::before');
  const names = h.animationName.split(',').map((n) => n.trim());
  const list = (prop) => h[prop].split(',').map((v) => v.trim());
  const ring = names.every((n) => n === 'glow-ring') && names.length === 2;
  const seconds = ring ? list('animationDuration').map(parseFloat) : [];
  const r = b.getBoundingClientRect();
  return { glow: b.getAttribute('data-glow'), halo: h.content !== 'none' && parseFloat(h.borderTopWidth) >= 2, lit: getComputedStyle(b).backgroundColor, opacity: +h.opacity, names: names.join('+'), pulse: ring, seconds, times: ring ? list('animationIterationCount').join('+') : '0',
    perSecond: ring ? 1 / Math.min(...seconds) : 0, running: b.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
    label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), box: [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10).join(','),
    wide: document.documentElement.scrollWidth > document.documentElement.clientWidth, card: !!document.querySelector('[data-cue], .cue'), off: sessionStorage.getItem('rs-music-off'), old: localStorage.getItem('rs-music') };
});
const MUSTARD = 'rgb(214, 171, 60)';
// Where everything in the header bar sits, with the glow and with it taken off: the two must be the same.
const shift = (pg) => pg.evaluate(() => {
  const b = document.querySelector('[data-sound]');
  const boxes = () => [...document.querySelectorAll('.site-header__bar > *, h1')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(','); }).join('|');
  const g = b.getAttribute('data-glow');
  const lit = boxes();
  b.removeAttribute('data-glow');
  const plain = boxes();
  if (g !== null) b.setAttribute('data-glow', g);
  return lit !== plain;
});
const state = () => page.evaluate(() => { const a = (window.__audios ?? [])[0]; const b = document.querySelector('[data-sound]'); return { pressed: b?.getAttribute('aria-pressed'), hidden: b?.hidden, label: b?.getAttribute('aria-label'), playing: !!a && !a.paused && a.src.startsWith('blob:'), t: a?.currentTime ?? 0, vol: a?.volume, off: sessionStorage.getItem('rs-music-off'), old: localStorage.getItem('rs-music') }; });

await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(1500);
let s = await state();
check(fetched === 0 && !s.playing && s.pressed === 'false' && !s.hidden && s.label === 'Music', `first visit: nothing fetched, silent, Music button shown, not pressed (${JSON.stringify(s)}, fetched ${fetched})`);
let c = await glowState(page);
check(c.glow === '' && c.halo && c.lit === MUSTARD && c.pulse && c.times === '12+infinite' && c.perSecond < 1 && c.running >= 2 && c.label === 'Music' && c.pressed === 'false' && !c.wide && !c.card && !(await shift(page)), `first visit: the Music button is lit mustard and a ring radiates from it, 12 times at ${c.seconds[0]} s and then every ${c.seconds[1]} s without end (${c.perSecond.toFixed(2)} a second at most, limit 3); name and pressed state unchanged; nothing in the bar moves; no sideways scroll; no welcome card (${JSON.stringify(c)})`);

await page.locator('h1').click(); // a click anywhere
await page.waitForFunction(() => document.querySelector('[data-sound]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 }).catch(() => {});
await page.waitForFunction(() => (window.__audios?.[0]?.currentTime ?? 0) > 2, null, { timeout: 20000 }).catch(() => {});
s = await state();
check(fetched === 1 && s.playing && s.pressed === 'true' && s.t > 1 && s.vol <= 0.33, `first click: fetched once, playing, button pressed, volume ${s.vol?.toFixed(2)} at ${s.t.toFixed(1)} s`);
c = await glowState(page);
check(c.glow === null && !c.halo && c.pressed === 'true', `the glow is gone once the song plays (${JSON.stringify(c)})`);

// keyboard: the button is reachable and is a toggle button
const kb = await page.evaluate(() => { const b = document.querySelector('[data-sound]'); b.focus(); return document.activeElement === b && b.tagName === 'BUTTON'; });
check(kb, 'Music button takes keyboard focus');

await page.goto(base + '/open-party/', { waitUntil: 'load' });
await page.waitForTimeout(1200);
s = await state();
if (!s.playing) { await page.locator('h1').click(); await page.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0; }, null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(800); s = await state(); console.log(`     (${engine} waited for a tap on the new page)`); }
check(s.playing && s.t > 2.2, `next page: carries on from the saved second, not from the top (${s.t.toFixed(1)} s)`);
check((await glowState(page)).glow === null, 'next page, playing: no glow');

await page.locator('[data-sound]').focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
s = await state();
check(!s.playing && s.pressed === 'false' && s.off === '1' && s.old === null && (await glowState(page)).glow === null, 'Mute (keyboard): stops, button not pressed, saved for this visit only (sessionStorage; nothing in localStorage), no glow');

const before = fetched;
await page.goto(base + '/renegade/', { waitUntil: 'load' });
await page.waitForTimeout(800);
await page.locator('h1').click();
await page.waitForTimeout(1200);
s = await state();
check(!s.playing && fetched === before && s.pressed === 'false' && (await glowState(page)).glow === null, 'after Mute, same visit: another page and a click start nothing, fetch nothing and show no glow');

await page.locator('[data-sound]').click();
await page.waitForFunction(() => document.querySelector('[data-sound]').getAttribute('aria-pressed') === 'true', null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);
s = await state();
check(s.playing && s.off === null && (await glowState(page)).glow === null, 'the button plays it again and clears the mute; no glow while it plays');
await context.close();

// A mute is for the visit: the same browser, a new tab (fresh sessionStorage) glows and starts on a tap again.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const hook = () => { const A = window.Audio; window.Audio = function (...a) { const el = new A(...a); (window.__audios ??= []).push(el); return el; }; };
  const isPlaying = (pg) => pg.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0.3; }, null, { timeout: 20000 }).then(() => true, () => false);
  await ctx.addInitScript(hook);
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  const a = await ctx.newPage();
  await a.goto(base + '/', { waitUntil: 'load' });
  await a.waitForTimeout(1500);
  await a.locator('[data-sound]').click();
  await isPlaying(a);
  await a.waitForTimeout(450);
  await a.locator('[data-sound]').click();
  await a.waitForTimeout(300);
  const muted = await glowState(a);
  await a.close();
  const b = await ctx.newPage();
  let again = 0;
  b.on('request', (r) => r.url().endsWith('.m4a') && again++);
  await b.goto(base + '/', { waitUntil: 'load' });
  await b.waitForTimeout(1600);
  c = await glowState(b);
  await b.locator('h1').first().click();
  const ok = await isPlaying(b);
  check(muted.off === '1' && muted.glow === null && c.off === null && c.glow === '' && c.pulse && ok && again === 1, `a mute lasts for the visit only: a new visit glows again and a tap starts the song (muted ${muted.off}, new visit glow ${JSON.stringify(c.glow)}, playing ${ok})`);
  await ctx.close();
}

// Reduced motion: no self-start; the button is lit with a still ring, nothing animates; a click on anything starts it
const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const p2 = await calm.newPage();
let f2 = 0;
p2.on('request', (r) => r.url().endsWith('.m4a') && f2++);
await p2.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
await p2.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const el = new A(...a); (window.__audios ??= []).push(el); return el; }; });
await p2.goto(base + '/story/', { waitUntil: 'load' });
await p2.waitForTimeout(1500);
check(f2 === 0 && (await p2.locator('[data-sound]').getAttribute('aria-pressed')) === 'false', 'reduced motion: no self-start, nothing fetched');
c = await glowState(p2);
check(c.glow === '' && c.halo && c.lit === MUSTARD && c.names === 'none' && !c.pulse && c.running === 0 && c.opacity === 1 && c.label === 'Music' && c.pressed === 'false' && !(await shift(p2)), `reduced motion: the lit button and a still ring, no animation at all (${JSON.stringify(c)})`);
const box = await p2.evaluate(() => { const b = document.querySelector('[data-sound]').getBoundingClientRect(); const k = document.querySelector('.book--head').getBoundingClientRect(); const n = document.querySelector('.site-nav').getBoundingClientRect(); return { w: b.width, gapBook: k.left - b.right, gapNav: b.left - n.right }; });
check(box.w >= 40 && box.gapBook >= 8 && box.gapNav >= 0, `desktop header: the button sits between the nav and Book Online (${JSON.stringify(box)})`);
await p2.locator('h1').first().click();
const calmPlays = await p2.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0.3; }, null, { timeout: 20000 }).then(() => true, () => false);
check(calmPlays && f2 === 1 && (await glowState(p2)).glow === null, 'reduced motion: a click on anything starts the song and the glow goes out');
await calm.close();

// The glow by itself, on a fresh visitor, phone and desktop.
const fresh = async (width, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, ...opts });
  const pg = await ctx.newPage();
  const n = { fetched: 0 };
  pg.on('request', (r) => r.url().endsWith('.m4a') && n.fetched++);
  pg.on('pageerror', (e) => check(false, `script error: ${e.message}`));
  await pg.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const el = new A(...a); (window.__audios ??= []).push(el); return el; }; });
  const open = async (path) => { await pg.goto(base + path, { waitUntil: 'load' }); await pg.waitForTimeout(1600); return glowState(pg); };
  const playing = () => pg.waitForFunction(() => { const a = window.__audios?.[0]; return a && !a.paused && a.src.startsWith('blob:') && a.currentTime > 0.3; }, null, { timeout: 20000 }).then(() => true, () => false);
  return { ctx, pg, n, open, playing };
};
for (const width of [390, 1440]) {
  // the button itself starts the song and the glow stops with the press
  let v = await fresh(width);
  c = await v.open('/');
  check(c.glow === '' && c.pulse && c.running >= 2 && !c.wide && v.n.fetched === 0 && !(await shift(v.pg)), `${width}: first visit: glow on and pulsing, nothing fetched, nothing moved, no sideways scroll`);
  await v.pg.locator('[data-sound]').click();
  const atPress = (await glowState(v.pg)).glow;
  const ok = await v.playing();
  c = await glowState(v.pg);
  check(atPress === null && ok && c.glow === null && c.pressed === 'true' && v.n.fetched === 1 && c.off === null, `${width}: pressing the glowing button puts the glow out at once and starts the song (fetched once, button pressed)`);
  // mute: no glow now, none on the next page
  await v.pg.waitForTimeout(450);
  await v.pg.locator('[data-sound]').click();
  await v.pg.waitForTimeout(200);
  c = await glowState(v.pg);
  const next = await v.open('/open-party/');
  check(c.glow === null && c.pressed === 'false' && c.off === '1' && next.glow === null, `${width}: after a mute the glow stays off, here and on the next page`);
  await v.ctx.close();

  // not answered: the next page pulses again, and it is still pulsing a minute in
  v = await fresh(width);
  await v.open('/');
  c = await v.open('/charters/');
  await v.pg.evaluate(() => document.querySelector('[data-sound]').getAnimations({ subtree: true }).forEach((a) => { a.currentTime = 60000; }));
  await v.pg.waitForTimeout(200);
  const late = await glowState(v.pg);
  check(c.glow === '' && c.pulse && late.glow === '' && late.running >= 2 && v.n.fetched === 0, `${width}: a second page in the same visit pulses again, and a minute in it has not settled (${late.running} animations running)`);
  await v.ctx.close();

  // a click on a button that is not the Music button starts the song: Menu under 1240 px; from there up the bar has
  // no button but Music (v23's bar has no More), so a month button of the open-party schedule stands in
  v = await fresh(width);
  await v.open(width < 1240 ? '/' : '/open-party/');
  await v.pg.locator(width < 1240 ? '[data-menu-btn]' : '.ps__m[data-m="6"]').click();
  let ok2 = await v.playing();
  const did = await v.pg.evaluate((phone) => (phone ? document.querySelector('[data-menu-btn]').getAttribute('aria-expanded') === 'true' : document.querySelector('.ps__m[data-m="6"]').getAttribute('aria-pressed') === 'true'), width < 1240);
  check(ok2 && did && v.n.fetched === 1 && (await glowState(v.pg)).glow === null, `${width}: a click on a button starts the song, and the button still does its own job (playing ${ok2}, opened ${did})`);
  await v.ctx.close();

  // a click on a link: the link goes, and the song is playing on the page it leads to
  v = await fresh(width);
  await v.open('/');
  await Promise.all([v.pg.waitForURL('**/open-party/**'), v.pg.locator(width < 1240 ? 'main a[href="/open-party/"]' : '.site-nav a[href="/open-party/"]').first().click()]);
  ok2 = await v.playing();
  if (!ok2 && engine === 'webkit') { await v.pg.locator('h1').first().click(); ok2 = await v.playing(); console.log('     (webkit waited for a tap on the new page)'); }
  check(ok2 && (await glowState(v.pg)).glow === null, `${width}: a click on a link starts the song: it plays on the page the link leads to (playing ${ok2})`);
  await v.ctx.close();
}
// The old permanent mute is ignored and deleted; no glow once the song has ended; Save-Data still starts on a tap.
{
  let v = await fresh(390);
  await v.pg.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('rs-music', 'off'); } });
  c = await v.open('/');
  await v.pg.locator('h1').first().click();
  const ok = await v.playing();
  check(c.glow === '' && c.pulse && c.old === null && ok, `a visitor carrying the old permanent mute (localStorage rs-music = off): the flag is deleted, the glow shows and a tap starts the song (glow ${JSON.stringify(c.glow)}, flag ${c.old}, playing ${ok})`);
  await v.ctx.close();
  v = await fresh(390);
  await v.pg.addInitScript(() => sessionStorage.setItem('rs-music-at', 'end'));
  c = await v.open('/');
  check(c.glow === null && v.n.fetched === 0, 'once the song has played to its end this visit: no glow, nothing fetched');
  await v.ctx.close();
  v = await fresh(390);
  await v.pg.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' }, configurable: true }));
  c = await v.open('/');
  await v.pg.locator('h1').first().click(); await v.pg.waitForTimeout(3000);
  check(c.glow === '' && v.n.fetched > 0 && (await glowState(v.pg)).glow === null, 'Save-Data (Casey, Dec 17): the button glows and a tap still starts the song');
  await v.ctx.close();
}
// Samsung Internet (Dec 17): a refused play() that never answers. The button glows once the probe has timed out,
// and the first tap anywhere still starts the song.
{
  const v = await fresh(390);
  await v.pg.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { return navigator.userActivation?.hasBeenActive ? play.call(this) : new Promise(() => {}); };
  });
  c = await v.open('/');
  await v.pg.locator('h1').first().click();
  const ok = await v.playing();
  check(c.glow === '' && ok && (await glowState(v.pg)).glow === null, `a play() that never answers: the button glows after the probe times out and the first tap starts the song (${c.glow}, playing ${ok})`);
  await v.ctx.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
