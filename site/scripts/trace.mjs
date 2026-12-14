// Scroll trace (DESIGN-DECISIONS §7; 08 §6 rule 8). Scrolls a built page top to bottom three times at
// 390×844 with the CPU slowed 4×, the way a finger would (the compositor scrolls; no script scrolling), and
// reads Chrome's own trace:
//   long tasks   main-thread tasks over 50 ms while scrolling. Pass: none.
//   dropped      frames Chrome could not present at all. Pass: under 1%.
//   partial      frames where the scroll and the compositor-run effects were on time but the main thread's
//                half arrived a frame late. Reported, not failed: any page with a scroll-driven animation
//                shows some under a 4× slowdown, and nothing visible waits on them (every scroll effect in
//                the kit runs on the compositor). Watch the trend: a jump means main-thread work crept in.
// Headless Chrome draws with a software GPU, so these numbers are harsher than a phone's GPU would give;
// real phones are still checked by hand (05 task 14, Gate B).
// Usage: node scripts/trace.mjs [path=/lab/motion/] [distDir=dist]   (build first; the lab page needs `npm run build:lab`)
// TRACE_VERBOSE=1 adds the per-phase costs; TRACE_CSS='…' injects CSS, to switch one effect off and compare.
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const path = args[0] ?? '/lab/motion/';
const dist = resolve(args[1] ?? 'dist');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png' };

const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(dist, '.' + p);
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}${path}`;

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox'] });
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const res = await page.goto(url, { waitUntil: 'load' });
  if (!res?.ok()) throw new Error(`${url}: ${res?.status()}`);
  if (process.env.TRACE_CSS) await page.addStyleTag({ content: process.env.TRACE_CSS }); // for switching one effect off
  await page.waitForTimeout(1500);
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (height < 100) throw new Error('page does not scroll');

  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const events = [];
  cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'toplevel', 'cc', 'benchmark'] } });

  const t0 = Date.now();
  // Wheel ticks every frame: the compositor scrolls the page itself, as a finger would (no script scrolling).
  await page.mouse.move(195, 420);
  const wheel = async (to, step) => {
    for (let y = await page.evaluate(() => scrollY); step > 0 ? y < to : y > to; y += step) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(16);
    }
  };
  for (let pass = 0; pass < 3; pass++) {
    await wheel(height, 24); // down at about 1,400 px a second
    await page.waitForTimeout(400);
    await wheel(0, -120); // back to the top, fast
    await page.waitForTimeout(300);
    if (process.env.TRACE_VERBOSE) console.error(`pass ${pass + 1}: ${((Date.now() - t0) / 1000).toFixed(1)} s, y=${await page.evaluate(() => Math.round(scrollY))}`);
  }
  const seconds = (Date.now() - t0) / 1000;
  await cdp.send('Tracing.end');
  await done;

  // The page's renderer: the one whose main thread was busiest.
  const mainThreads = new Map();
  for (const e of events) if (e.name === 'thread_name' && e.args?.name === 'CrRendererMain') mainThreads.set(e.pid, e.tid);
  const isTask = (e) => e.name.endsWith('RunTask') && e.dur && mainThreads.get(e.pid) === e.tid;
  const byPid = new Map();
  for (const e of events) if (isTask(e)) byPid.set(e.pid, (byPid.get(e.pid) ?? 0) + e.dur);
  const pid = [...byPid].sort((a, b) => b[1] - a[1])[0][0];

  const tasks = events.filter((e) => isTask(e) && e.pid === pid);
  const long = tasks.filter((e) => e.dur > 50_000).map((e) => Math.round(e.dur / 1000));
  const worst = Math.round(Math.max(...tasks.map((e) => e.dur)) / 1000);
  // Chrome's own verdict per frame (what DevTools' Frames track shows): presented in full, in part, or dropped.
  const frames = { all: 0, partial: 0, dropped: 0 };
  for (const e of events) {
    const r = e.name === 'PipelineReporter' && e.pid === pid && e.args?.frame_reporter;
    if (!r) continue;
    if (r.state === 'STATE_PRESENTED_PARTIAL') frames.partial++;
    else if (r.state === 'STATE_DROPPED') frames.dropped++;
  }
  if (process.env.TRACE_VERBOSE) {
    const kinds = {};
    for (const e of events) {
      const r = e.name === 'PipelineReporter' && e.pid === pid && e.args?.frame_reporter;
      if (!r) continue;
      const k = `${r.state} smooth=${r.affects_smoothness} ${r.scroll_state} main=${r.has_main_animation} comp=${r.has_compositor_animation} raster=${r.checkerboarded_needs_raster} missing=${r.has_missing_content}`;
      kinds[k] = (kinds[k] ?? 0) + 1;
    }
    const cost = {};
    for (const e of events) {
      if (e.pid !== pid || !e.dur || mainThreads.get(e.pid) !== e.tid || e.name.endsWith('RunTask')) continue;
      const c = (cost[e.name] ??= { ms: 0, n: 0, over8: 0, max: 0 });
      c.ms += e.dur / 1000; c.n++; if (e.dur > 8000) c.over8++; c.max = Math.max(c.max, e.dur / 1000);
    }
    console.error(Object.entries(cost).sort((a, b) => b[1].ms - a[1].ms).slice(0, 14).map(([k, c]) => `${c.ms.toFixed(0).padStart(6)} ms  n=${c.n} over8ms=${c.over8} max=${c.max.toFixed(1)}  ${k}`).join('\n'));
    console.error(`main tasks over 16 ms: ${tasks.filter((e) => e.dur > 16000).length}, over 8 ms: ${tasks.filter((e) => e.dur > 8000).length}, of ${tasks.length}`);
    console.error(Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${String(n).padStart(5)}  ${k}`).join('\n'));
  }
  const sum = (names) => Math.round(events.filter((e) => names.includes(e.name) && e.pid === pid && e.dur).reduce((a, e) => a + e.dur, 0) / 1000);
  // Presented frames only: a frame with nothing to show is not a frame.
  frames.all = events.filter((e) => e.name === 'PipelineReporter' && e.pid === pid && e.args?.frame_reporter?.state === 'STATE_PRESENTED_ALL').length;
  const shown = frames.all + frames.partial + frames.dropped;
  const onTime = shown ? (100 * frames.all) / shown : 0;
  const out = {
    path, seconds: +seconds.toFixed(1), scrollHeight: height,
    frames: shown, onTime: frames.all, partial: frames.partial, dropped: frames.dropped, onTimePct: +onTime.toFixed(1),
    longTasksMs: long, worstTaskMs: worst,
    mainThreadBusyMs: Math.round(tasks.reduce((a, e) => a + e.dur, 0) / 1000), layoutMs: sum(['Layout']), styleMs: sum(['UpdateLayoutTree', 'RecalculateStyles']), paintMs: sum(['Paint', 'PrePaint', 'Layerize', 'Commit']),
  };
  console.log(JSON.stringify(out, null, 2));
  const droppedPct = shown ? (100 * frames.dropped) / shown : 100;
  if (long.length) { console.error(`FAIL ${long.length} long task(s) over 50 ms: ${long.join(', ')} ms`); ok = false; }
  if (droppedPct >= 1) { console.error(`FAIL ${droppedPct.toFixed(1)}% of frames dropped (limit 1%)`); ok = false; }
  if (ok) console.log(`ok   ${path}  no long tasks (worst ${worst} ms), ${frames.dropped} of ${shown} frames dropped, ${onTime.toFixed(1)}% fully on time`);
} finally {
  await browser.close();
  server.close();
}
process.exit(ok ? 0 : 1);
