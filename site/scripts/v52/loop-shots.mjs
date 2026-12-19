import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';
const dist = resolve('dist'), out = process.argv[2], engine = process.argv[3] ?? 'chromium';
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.m4a': 'audio/mp4' };
const asked = [];
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = resolve(dist, '.' + p);
  if (!f.startsWith(dist) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  if (p.endsWith('.mp4')) asked.push(p);
  const size = statSync(f).size, r = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  const h = { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' };
  if (r) { const a = r[1] ? +r[1] : 0, b = r[2] ? Math.min(+r[2], size - 1) : size - 1; res.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); createReadStream(f, { start: a, end: b }).pipe(res); }
  else { res.writeHead(200, { ...h, 'content-length': size }); createReadStream(f).pipe(res); }
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await (engine === 'webkit' ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--autoplay-policy=no-user-gesture-required'] }));
const CASES = [['day', '2026-12-17T20:00:00Z', { cloud: 0, windKt: 5 }], ['night', '2026-12-18T06:00:00Z', { cloud: 0, windKt: 5 }], ['dusk', '2026-12-18T00:25:00Z', { cloud: 0, windKt: 5 }], ['overcast', '2026-12-17T20:00:00Z', { cloud: 4, windKt: 5 }], ['dawn', '2026-12-17T14:50:00Z', { cloud: 0, windKt: 5 }], ['night-overcast', '2026-12-18T06:00:00Z', { cloud: 4, windKt: 5 }], ['rain', '2026-12-17T20:00:00Z', { cloud: 4, windKt: 19, gustKt: 26, swellFt: 7, rain: 'moderate', precipIn: 0.1 }]];
for (const width of [390, 1440]) for (const [name, when, reading] of CASES) {
  if (process.argv[4] && !process.argv[4].split(',').includes(name)) continue;
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: width < 600 ? 2 : 1 });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.clock.install({ time: new Date(when) }); 
  await page.route('**/api/**', (r) => (r.request().url().includes('conditions') ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ windDeg: 280, humidity: 65, swellFt: 3, periodS: 13, waterF: 64, tempF: 68, visMi: 10, updated: new Date(Date.parse(when) - 42 * 6e4).toISOString(), ...reading }) }) : r.fulfill({ status: 503, body: '' })));
  asked.length = 0;
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.clock.resume();
  const ok = await page.waitForFunction(() => { const v = document.querySelector('video.hero__video.is-on'); return v && v.currentTime > 2.5; }, null, { timeout: 20000 }).then(() => true, () => false);
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => { const v = document.querySelector('video.hero__video'); return { still: document.documentElement.dataset.still, src: v?.currentSrc.split('/').pop(), on: v?.classList.contains('is-on'), t: v && +v.currentTime.toFixed(2), paused: v?.paused, size: v && [v.videoWidth, v.videoHeight], water: !!document.querySelector('.hero__water'), sway: document.querySelector('[data-hero-sway]').hasAttribute('data-run'), pause: document.querySelector('[data-hero-pause]').getAttribute('aria-label'), pauseHidden: document.querySelector('[data-hero-pause]').hidden, card: !!document.querySelector('.wxc.is-on'), veil: document.querySelectorAll('.wx__veil').length }; });
  console.log(engine, width, name, ok ? 'PLAYING' : 'NOT PLAYING', JSON.stringify(info), 'asked', [...new Set(asked.filter((a) => !/wake/.test(a)))].map((a) => a.split('/').pop()).join(','), errs.join('|'));
  await page.screenshot({ path: `${out}/${engine === 'webkit' ? 'webkit-' : ''}home-${width}-${name}.jpg`, quality: 88 });
  await ctx.close();
}
await browser.close(); server.close();
