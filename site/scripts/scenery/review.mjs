// Stills of every scenic band at each time of day, the 404 and the wake, phone and desktop (Dec 15).
// Usage, after a build: node scripts/scenery/review.mjs OUT_DIR [--engine webkit] [--dist dist]
// With a build made with PUBLIC_MEDIA_BASE=/hero/video/ (local loops, served with byte ranges here) it also waits
// for the wake loop and reports which file plays.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const out = resolve(args[0] ?? '/tmp/scenery-review');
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
  const size = statSync(file).size;
  const head = { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' };
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (range && status === 200) {
    const start = range[1] ? +range[1] : size - +range[2];
    const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(status, { ...head, 'content-length': size });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// San Diego, Dec 14 2026: the clock decides the scene (boot.js), as in scripts/a11y-audit.mjs.
const TIMES = { dawn: '2026-12-14T15:05:00Z', day: '2026-12-14T20:00:00Z', dusk: '2026-12-15T00:55:00Z', night: '2026-12-15T06:00:00Z' };
const SIZES = { phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };
const PAGES = { trips: '/trips/', renegade: '/renegade/', info: '/info/', book: '/book/', privacy: '/privacy/' };
const launch = engine === 'webkit' ? () => webkit.launch() : () => chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const browser = await launch();
const problems = [];
for (const [size, viewport] of Object.entries(SIZES)) {
  for (const [time, iso] of Object.entries(TIMES)) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: size === 'phone' ? 2 : 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(iso));
    page.on('pageerror', (e) => problems.push(`${size} ${time}: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`${size} ${time}: failed ${r.url()}`));
    await page.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
    for (const [name, path] of Object.entries(PAGES)) {
      await page.goto(base + path, { waitUntil: 'load' });
      if ((await page.evaluate(() => document.documentElement.dataset.time)) !== time) problems.push(`${size} ${time}: clock gave another scene`);
      await page.evaluate(() => Promise.all([...document.querySelectorAll('.band img')].map((i) => i.decode())));
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${out}/${engine}-band-${name}-${time}-${size}.jpg`, quality: 85, clip: { x: 0, y: 0, width: viewport.width, height: Math.min(viewport.height, 700) } });
    }
    if (time === 'day') {
      await page.goto(base + '/no-such-page/', { waitUntil: 'load' });
      await page.evaluate(() => document.querySelector('.nf__sea img').decode());
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${out}/${engine}-404-${size}.jpg`, quality: 85 });
    }
    await context.close();
  }
  // the wake, with motion allowed: scroll to it, wait for the loop if this build has clips
  const context = await browser.newContext({ viewport, deviceScaleFactor: size === 'phone' ? 2 : 1 });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${size} wake: ${e.message}`));
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, body: '' }));
  await page.goto(base + '/trips/', { waitUntil: 'load' });
  await page.locator('.wake').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  await page.waitForFunction(() => { const i = document.querySelector('.wake img'); return i.complete && i.naturalWidth; });
  const clips = await page.evaluate(() => !!document.querySelector('[data-wake]').dataset.wake);
  let playing = 'no clips in this build (still only)';
  if (clips) {
    playing = await page.waitForFunction(() => { const v = document.querySelector('.wake video.is-on'); return v && v.currentTime > 0.5 && `${v.currentSrc.split('/').pop()} ${v.videoWidth}x${v.videoHeight} t=${v.currentTime.toFixed(1)}`; }, null, { timeout: 20000 }).then((h) => h.jsonValue(), () => 'DID NOT PLAY');
    if (playing === 'DID NOT PLAY') problems.push(`${size} wake loop did not play`);
  }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${engine}-wake-${size}.jpg`, quality: 85 });
  // the way into the picture: its top edge in the middle of the screen
  await page.evaluate(() => scrollTo(0, document.querySelector('.wake').getBoundingClientRect().top + scrollY - innerHeight * 0.55));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/${engine}-wake-top-${size}.jpg`, quality: 85 });
  console.log(`${engine} ${size} wake: ${playing}; sideways scroll: ${await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)}`);
  await context.close();
}
await browser.close();
server.close();
console.log(problems.length ? 'PROBLEMS\n' + problems.join('\n') : `ok   ${engine}: stills in ${out}`);
process.exit(problems.length ? 1 : 0);
