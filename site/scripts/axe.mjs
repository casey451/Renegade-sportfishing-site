// Runs axe-core (WCAG 2.2 AA + best-practice rules) against every built page, at phone and desktop widths.
// Uses system Chrome (CHROME_PATH, or Playwright's "chrome" channel). Usage: node scripts/axe.mjs [distDir]
import { createServer } from 'node:http';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const dist = resolve(process.argv[2] ?? 'dist');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(dist, '.' + p);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox'] });
let violations = 0;
let checked = 0;
try {
  for (const file of htmlFiles(dist)) {
    const rel = '/' + relative(dist, file).split(sep).join('/');
    const url = base + rel.replace(/index\.html$/, '');
    for (const [label, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 800 }]]) {
      // Reduced motion: every reveal is at its final state, so axe judges the contrast of ALL the text (not only what is
      // above the fold) and never catches an element half-way through its fade (an intermittent failure otherwise).
      const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'load' });
      const { violations: v } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      checked++;
      if (v.length) {
        violations += v.length;
        for (const x of v) console.error(`FAIL ${rel} [${label}] ${x.id} (${x.impact}): ${x.help}\n     ${x.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      } else console.log(`ok   ${rel} [${label}] no axe violations`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (!checked) { console.error('FAIL no HTML files found (run "npm run build" first)'); process.exit(1); }
process.exit(violations ? 1 : 0);
