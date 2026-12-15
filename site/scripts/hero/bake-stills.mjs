// Bakes the hero stills (BUILD-PLAN 8a): draws the code-drawn sea over each relit plate with the very shader the
// site runs (src/scripts/sea.ts, at T0, full quality, 2x supersampled) and encodes the result as the LCP stills in
// public/hero/. Because the live sea starts from T0 too, the still on screen simply begins to move.
// Needs Chrome (CHROME_PATH, or Playwright's "chrome" channel) and, for encoding, python3 with Pillow (AVIF).
// Usage (from site/, after `python3 scripts/hero/make_plates.py`):
//   node scripts/hero/bake-stills.mjs                 all plates and times, then encode
//   node scripts/hero/bake-stills.mjs --only l-day    one; --t 23.5 another instant; --sky fog another sky
//   node scripts/hero/bake-stills.mjs --out DIR       PNGs to DIR, no encoding (for looking at)
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '../..');
const plates = resolve(site, '../art/plates');
const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const only = arg('only');
const out = arg('out');
const sky = arg('sky', 'clear');
const at = arg('t');
const outDir = resolve(out ?? resolve(plates, 'baked'));
mkdirSync(outDir, { recursive: true });

const SIZE = { l: [1920, 1080], p: [1080, 1920] };
const TIMES = ['dawn', 'day', 'dusk', 'night'];

const bundle = await build({
  stdin: {
    contents: `import { startSea } from './src/scripts/sea.ts'; import { GEO, T0, lookFor } from './src/data/sea.ts';
      window.bake = async (plate, time, sky, t) => {
        const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
        const [still, matte] = await Promise.all([load('/plates/' + plate + '-' + time + '.png'), load('/hero/sea-' + plate + '.v1.png')]);
        document.body.innerHTML = '<style>*{margin:0}img,canvas{position:absolute;inset:0;width:100vw;height:100vh;object-fit:cover}</style>';
        document.body.append(still);
        const canvas = document.createElement('canvas');
        document.body.append(canvas);
        const sea = startSea({ canvas, still, matte, geo: GEO[plate], look: lookFor(time, sky), fixed: { scale: 2, waves: 16 }, ready() {}, quit() {} });
        if (!sea || !sea.draw(t ?? T0)) throw new Error('WebGL2 not available');
        return true;
      };`,
    resolveDir: site,
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'iife',
});
const js = bundle.outputFiles[0].text;

const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body><script src="/bundle.js"></script>');
  if (p === '/bundle.js') return res.writeHead(200, { 'content-type': 'text/javascript' }).end(js);
  const file = p.startsWith('/plates/') ? resolve(plates, p.slice(8)) : resolve(site, 'public', '.' + p);
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': 'image/png' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const done = [];
try {
  for (const plate of Object.keys(SIZE)) {
    for (const time of TIMES) {
      const key = `${plate}-${time}`;
      if (only && !only.split(',').includes(key)) continue;
      const [width, height] = SIZE[plate];
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
      page.on('console', (m) => console.error('[page]', m.text()));
      await page.goto(url);
      await page.evaluate(([p, t, s, a]) => window.bake(p, t, s, a), [plate, time, sky, at ? Number(at) : null]);
      await page.waitForTimeout(200);
      const file = resolve(outDir, `${time}-${plate}${sky === 'clear' ? '' : '-' + sky}.png`);
      await page.screenshot({ path: file });
      await page.close();
      done.push(file);
      console.error('baked', file);
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (!out && !only) execFileSync('python3', ['-I', resolve(here, 'encode_stills.py')], { stdio: 'inherit' });
