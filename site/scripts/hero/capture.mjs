// Frame captures of the hero lab (BUILD-PLAN 8a), for looking at the code-drawn sea without a phone in hand.
// Steps the sea's clock frame by frame (so the result is smooth however slow this machine draws), saves JPEG
// frames and joins them with ffmpeg (H.264). Also saves one still per hour.
// Usage (from site/, after `npm run build:lab`):
//   node scripts/hero/capture.mjs OUT_DIR [--seconds 8] [--fps 30] [--only phone|desktop] [--time day] [--sky clear] [--stills]
// Needs Chrome (CHROME_PATH, or Playwright's "chrome" channel) and ffmpeg. Run `npm run build` afterwards.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i < 0 ? fallback : args[i + 1];
};
const out = resolve(args[0] ?? 'capture');
const seconds = Number(arg('seconds', 8));
const fps = Number(arg('fps', 30));
const only = arg('only');
const time = arg('time', 'day');
const sky = arg('sky', 'clear');
const stillsOnly = args.includes('--stills');
const dist = resolve('dist');
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png' };

const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(dist, '.' + p);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end('not found');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/lab/hero/`;

const VIEWS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(view, t, s) {
  const ctx = await browser.newContext(VIEWS[view]);
  const page = await ctx.newPage();
  await page.goto(`${base}?time=${t}&sky=${s}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.sea && document.querySelector('.hero__sea.is-on'), null, { timeout: 30000 });
  await page.evaluate(() => window.sea.run(false));
  await page.waitForTimeout(1600); // the headline's arrival and the canvas fade are over
  return { ctx, page };
}

try {
  for (const view of Object.keys(VIEWS)) {
    if (only && only !== view) continue;
    for (const t of ['dawn', 'day', 'dusk', 'night']) {
      const { ctx, page } = await open(view, t, 'clear');
      await page.evaluate(() => window.sea.draw(23));
      await page.screenshot({ path: resolve(out, `still-${view}-${t}.jpg`), type: 'jpeg', quality: 92 });
      await ctx.close();
      console.error('still', view, t);
    }
    if (stillsOnly) continue;
    const frames = resolve(out, `frames-${view}`);
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    const { ctx, page } = await open(view, time, sky);
    for (let i = 0; i < seconds * fps; i++) {
      await page.evaluate((s) => window.sea.draw(20 + s), i / fps);
      await page.screenshot({ path: resolve(frames, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
    }
    await ctx.close();
    const size = VIEWS[view].viewport;
    const name = resolve(out, `hero-${view}-${size.width}x${size.height}-${time}${sky === 'clear' ? '' : '-' + sky}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', resolve(frames, 'f%04d.jpg'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-movflags', '+faststart', name]);
    console.error('video', name);
  }
} finally {
  await browser.close();
  server.close();
}
