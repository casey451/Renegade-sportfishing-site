// Review stills of the live weather (Dec 15): the real hero, forced into each condition on the lab page.
// Usage (from site/):
//   PUBLIC_MEDIA_BASE=/hero/video/ npm run build:lab       (the lab build WITH the local loops; never deployed)
//   node scripts/hero/wx-review.mjs OUT_DIR [--engine chromium|webkit] [--only phone|desktop] [--wx NAME,NAME] [--time day,night] [--query "rain=heavy&fog=1"] [--eval "JS"]
//   npm run build                                          (so dist/ is the real site again)
// Saves OUT_DIR/{wx}-{time}-{view}.jpg for every named reading in PRESETS (src/data/weather.ts) at day, and the
// conditions that change most with the hour at dawn, dusk and night too. Also prints, per page, what the hero decided (picture, theme, condition) and any script error.
// Needs Chrome (CHROME_PATH) or Playwright's WebKit (`npx playwright-core install webkit`).
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { PRESETS } from '../../src/data/weather.ts';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i < 0 ? fallback : args[i + 1];
};
const out = resolve(args[0] ?? '/tmp/weather-review');
const engine = arg('engine', 'chromium');
const only = arg('only');
const query = arg('query');
const probe = arg('eval'); // --eval "JS expression": run in each page and print the result (for debugging)
const dist = resolve('dist');
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };

// Static server with byte ranges (Safari will not play an MP4 without them).
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(dist, '.' + p);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end('not found');
  const size = statSync(file).size;
  const head = { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (m) {
    const start = m[1] ? +m[1] : size - +m[2];
    const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
    return createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...head, 'content-length': size });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/lab/hero/`;

const VIEWS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch({
        ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
        args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
      });

const names = arg('wx')?.split(',') ?? Object.keys(PRESETS);
const HOURS = arg('time')?.split(',');
/** Every condition by day; the ones the hour changes most at every hour. */
const hoursFor = (name) => HOURS ?? (['overcast', 'fog', 'rain', 'rain-heavy', 'thunder', 'haze', 'santa-ana', 'partly', 'clear', 'smoke', 'drizzle', 'mist'].includes(name) ? ['dawn', 'day', 'dusk', 'night'] : ['day']);
const shots = query ? [['custom', arg('time', 'day').split(',')[0], query]] : names.flatMap((name) => hoursFor(name).map((t) => [name, t, `wx=${name}`]));

let bad = 0;
try {
  for (const view of Object.keys(VIEWS)) {
    if (only && only !== view) continue;
    const ctx = await browser.newContext(VIEWS[view]);
    for (const [name, t, q] of shots) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(`${base}?time=${t}&${q}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.wx, null, { timeout: 15000 });
      // the loop, where this build has one and this engine can play it
      const video = await page.waitForFunction(() => document.querySelector('.hero__video.is-on'), null, { timeout: 12000 }).then(() => true, () => false);
      await page.waitForTimeout(3600); // poster and loop cross-fades, the layers' two-second fade, the headline
      if (name === 'thunder') {
        // hold one flash near its peak for the still
        await page.evaluate(() => {
          window.wx.flash();
          for (const a of document.querySelector('.wx__flash').getAnimations()) (a.pause(), (a.currentTime = 90));
        });
        await page.waitForTimeout(120);
      }
      const state = await page.evaluate(() => {
        const d = document.documentElement.dataset;
        const s = (sel) => +getComputedStyle(document.querySelector(sel)).opacity;
        return {
          still: d.still, scene: d.scene, time: d.time, sky: d.sky,
          rain: !!document.querySelector('.wx__rain'), veil: s('.wx__veil'), bank: s('.wx__bank'), shade: s('.wx__shade--near'), grade: s('.wx__grade'),
          dim: s('.hero__dim'), tint: s('.hero__tint'), button: !document.querySelector('[data-hero-pause]').hidden,
          shift: document.documentElement.scrollWidth - innerWidth,
        };
      });
      if (probe) console.log('  eval:', JSON.stringify(await page.evaluate(probe)));
      const file = `${out}/${name}-${t}-${view}${engine === 'webkit' ? '-webkit' : ''}.jpg`;
      await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
      if (errors.length || state.shift > 0) bad++;
      console.log(`${view} ${name} ${t}: video ${video ? 'playing' : 'no'} ${JSON.stringify(state)}${errors.length ? ' ERRORS ' + errors.join(' | ') : ''}`);
      await page.close();
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(bad ? `FAIL ${bad} page(s) with script errors or sideways scroll` : `ok   stills in ${out}`);
process.exit(bad ? 1 : 0);
