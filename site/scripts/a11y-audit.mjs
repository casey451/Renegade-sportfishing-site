// Accessibility audit (05 task 15; 04 §7; DESIGN-DECISIONS §7). Slower and wider than `npm run test:axe`, so not part
// of `npm test`; run it before Gate B and after any visual change. Build first. Uses system Chrome (CHROME_PATH or
// the "chrome" channel). Usage: node scripts/a11y-audit.mjs [distDir] [--only=axe,keys,contrast,reflow,motion,names]
//
//   axe       every page at 320, 390, 768 and 1440 px in each scene (dawn, day, dusk, night: the clock is set), with
//             motion reduced; then states: phone menu open, every Trip Info row open, /charters/, /book/ with
//             the form showing (booking API mocked), and the page scrolled to the end with motion ON (no element
//             caught mid-fade is judged: we wait for each reveal to finish).
//   contrast  every text node axe cannot judge (text over a photo or gradient: hero, scenic bands, home 02) is measured
//             against the real pixels behind it, glyphs hidden, in the dawn and day scenes (the brightest frames).
//             Pass: the darkest 2% of background pixels still give 4.5:1 (3:1 for large text, 24 px or 18.66 px bold).
//   keys      Tab through every page at 390 and 1440: the skip link comes first and moves focus to <main>; every stop
//             shows a visible focus ring; no stop is hidden under the fixed header; Tab gets back out of the page
//             (no trap); the phone menu keeps focus inside, closes on Escape and gives focus back to the Menu button.
//   reflow    320 × 256 (1280 × 1024 at 400%) and 640 × 512 (200%), plus WCAG 1.4.12 text spacing: no sideways
//             scroll, no clipped text box, the header covers under half of a 256 px tall screen.
//   motion    reduced motion: no text left invisible or off its place; no animation running.
//   names     one h1, no skipped heading levels, landmarks, every link/button/image/field named, lang set; links with
//             the same name must go to the same place (WebAIM's common failures).
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const args = process.argv.slice(2);
const dist = resolve(args.find((a) => !a.startsWith('--')) ?? 'dist');
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const want = (k) => !only.length || only.includes(k);
const pagesArg = (args.find((a) => a.startsWith('--pages=')) ?? '').slice(8).split(',').filter(Boolean);
const pick = (list) => (pagesArg.length ? list.filter((p) => pagesArg.some((q) => p === q || (q !== '/' && p.startsWith(q)))) : list);
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  let file = resolve(dist, '.' + p);
  let status = 200;
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) [file, status] = [resolve(dist, '404.html'), 404];
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// Dec 17, evening: v23's structure. One page of each kind of head and layout, over each of the three sea views.
const PAGES = ['/', '/open-party/', '/charters/', '/trips/', '/renegade/', '/experience/', '/story/', '/crew/', '/faq/', '/policies/', '/contact/', '/maxxn/', '/info/', '/book/', '/privacy/', '/accessibility/', '/missing-page/'];
const WIDTHS = [320, 390, 768, 1440];
const H = { 320: 568, 390: 844, 768: 1024, 1440: 900 };
// San Diego, Dec 14 2026 (PST = UTC−8): the clock decides the scene (boot.js). Checked below against data-time.
const SCENES = { dawn: '2026-12-14T15:05:00Z', day: '2026-12-14T20:00:00Z', dusk: '2026-12-15T00:55:00Z', night: '2026-12-15T06:00:00Z' };
const CONDITIONS = { sky: 'clear', tempF: 64, swellFt: 12, periodS: 14, waterF: 61, updated: '2026-12-14T19:55:00Z' };
// /book/ with the form showing (the same mocks as scripts/book-check.mjs).
const BOOK = '/book/?id=101-20270501';
const QUOTE = { session: 'q4l8v2c0ab7k3m9n1p5r6s8t2u', trip: 'overnight', kind: 'open-party', date: '2027-05-01', guests: 1, max: 14, total: 199 };
const FIELDS = [
  { id: 'customer_name', label: 'Name', type: 'text', required: true },
  { id: 'customer_tos_agree', label: 'I have read and agreed to the Terms of Service', type: 'checkbox', required: true, policy: 'Trips depart on time.' },
  { id: 'customer_email', label: 'E-mail', type: 'email', required: true },
  { id: 'customer_phone', label: 'Phone', type: 'tel', required: false },
  { id: 'passport', label: 'Passport for Mexico waters?', type: 'select', required: true, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
];

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' };
const browser = await chromium.launch({ ...launch, args: ['--no-sandbox'] });
let failures = 0;
const fail = (msg) => (failures++, console.error(`FAIL ${msg}`));
const ok = (msg) => console.log(`ok   ${msg}`);
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function open(path, { width = 390, scene = 'day', reduce = true, forced = false, scale = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: H[width] ?? Math.round(width * 0.8) }, deviceScaleFactor: scale, reducedMotion: reduce ? 'reduce' : 'no-preference', forcedColors: forced ? 'active' : 'none' });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(SCENES[scene]));
  await page.route('**/api/conditions.json', (r) => r.fulfill({ json: CONDITIONS }));
  await page.route('**/api/trips.json', (r) => r.fulfill({ json: [] }));
  await page.route('**/api/book/*', async (r) => {
    const name = new URL(r.request().url()).pathname.split('/').pop();
    r.fulfill({ json: name === 'quote' ? QUOTE : name === 'form' ? { fields: FIELDS } : { error: 'unavailable' } });
  });
  await page.goto(base + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  return { ctx, page };
}
const label = (o) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join(' ');

async function runAxe(page, where) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  for (const v of r.violations) fail(`${where} axe ${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`);
  return r;
}

/** Scrolls the page to the end and back in viewport steps, waiting for reveals to finish. */
async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 300) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(1200);
}

// ---------------------------------------------------------------------------------------------------- axe
if (want('axe')) {
  for (const scene of Object.keys(SCENES)) {
    for (const width of WIDTHS) {
      for (const path of PAGES) {
        const { ctx, page } = await open(path, { width, scene });
        const time = await page.evaluate(() => document.documentElement.dataset.time);
        if (time !== scene) fail(`${path} scene clock: wanted ${scene}, page shows ${time}`);
        const r = await runAxe(page, `${path} [${width} ${scene}]`);
        if (!r.violations.length) ok(`${path} [${width} ${scene}] axe clean`);
        await ctx.close();
      }
    }
  }
  // States.
  for (const width of [320, 390, 768]) {
    for (const path of ['/', '/info/', BOOK]) {
      const { ctx, page } = await open(path, { width });
      const btn = page.locator('[data-menu-btn]');
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForTimeout(200);
        const r = await runAxe(page, `${path} [${width}] menu open`);
        if (!r.violations.length) ok(`${path} [${width}] menu open: axe clean`);
      }
      await ctx.close();
    }
  }
  for (const width of WIDTHS) {
    for (const path of ['/', '/info/']) {
      const { ctx, page } = await open(path, { width });
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.name = '', d.open = true)));
      const r = await runAxe(page, `${path} [${width}] all rows open`);
      if (!r.violations.length) ok(`${path} [${width}] all rows open: axe clean`);
      await ctx.close();
    }
    for (const [path, what] of [['/charters/', 'charter rates'], [BOOK, 'form showing']]) {
      const { ctx, page } = await open(path, { width });
      if (path === BOOK) await page.waitForSelector('form input', { timeout: 4000 }).catch(() => fail(`${BOOK} [${width}] form never showed`));
      const r = await runAxe(page, `${path} [${width}] ${what}`);
      if (!r.violations.length) ok(`${path} [${width}] ${what}: axe clean`);
      await ctx.close();
    }
    for (const path of PAGES) {
      const { ctx, page } = await open(path, { width, reduce: false });
      await scrollThrough(page);
      const r = await runAxe(page, `${path} [${width}] motion on, scrolled to end`);
      if (!r.violations.length) ok(`${path} [${width}] motion on, scrolled to end: axe clean`);
      await ctx.close();
    }
  }
}

// ---------------------------------------------------------------------------------------------------- contrast
const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
async function pngPixels(buf) {
  // Decode with the browser itself (no image library needed).
  const p = await decoder.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = new OffscreenCanvas(img.width, img.height); const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return Array.from(x.getImageData(0, 0, img.width, img.height).data);
  }, buf.toString('base64'));
  const out = []; for (let i = 0; i < p.length; i += 4) out.push([p[i], p[i + 1], p[i + 2]]);
  return out;
}
let decoder;
if (want('contrast')) {
  decoder = await (await browser.newContext()).newPage();
  const worst = [];
  for (const scene of ['dawn', 'day']) {
    for (const width of WIDTHS) {
      for (const path of pick(['/', '/open-party/', '/charters/', '/renegade/', '/info/', BOOK, '/privacy/', '/accessibility/', '/missing-page/'])) {
        const { ctx, page } = await open(path, { width, scene });
        if (path === BOOK) await page.waitForSelector('form input', { timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(300);
        const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        const targets = r.incomplete.flatMap((x) => x.nodes.map((n) => n.target[0]));
        for (const sel of new Set(targets)) {
          const el = page.locator(sel).first();
          if (!(await el.isVisible().catch(() => false))) continue;
          await el.evaluate((e) => e.scrollIntoView({ block: 'center' }));
          await page.waitForTimeout(120);
          const info = await el.evaluate((e) => {
            const cs = getComputedStyle(e);
            const rects = [];
            for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); rects.push(...[...r.getClientRects()].map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height }))); }
            const size = parseFloat(cs.fontSize); const bold = +cs.fontWeight >= 700;
            // Any colour syntax (oklab from color-mix, rgb, …) to sRGB bytes by painting one pixel.
            const cv = document.createElement('canvas'); cv.width = cv.height = 1;
            const cx = cv.getContext('2d', { willReadFrequently: true }); cx.fillStyle = cs.color; cx.fillRect(0, 0, 1, 1);
            const [r8, g8, b8, a8] = cx.getImageData(0, 0, 1, 1).data;
            return { color: `rgba(${r8}, ${g8}, ${b8}, ${a8 / 255})`, rects, large: size >= 24 || (bold && size >= 18.66), text: e.textContent.trim().slice(0, 40) };
          });
          if (!info.rects.length) continue;
          const m = info.color.match(/[\d.]+/g).map(Number);
          const fg = m.slice(0, 3); const alpha = m[3] ?? 1;
          await el.evaluate((e) => { e.dataset.a11yColor = e.style.color; e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); });
          await page.waitForTimeout(60);
          const ratios = [];
          for (const q of info.rects) {
            const clip = { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.max(1, Math.min(q.w, width - q.x)), height: Math.max(1, q.h) };
            if (clip.y + clip.height > (H[width] ?? 800) || clip.width < 1) continue;
            for (const px of await pngPixels(await page.screenshot({ clip }))) {
              const c = fg.map((v, i) => v * alpha + px[i] * (1 - alpha));
              ratios.push(ratio(c, px));
            }
          }
          await el.evaluate((e) => { e.style.color = e.dataset.a11yColor; e.style.removeProperty('text-shadow'); });
          if (!ratios.length) continue;
          ratios.sort((a, b) => a - b);
          const p2 = ratios[Math.floor(ratios.length * 0.02)]; const min = ratios[0];
          const need = info.large ? 3 : 4.5;
          const row = { path, scene, width, sel, text: info.text, p2: +p2.toFixed(2), min: +min.toFixed(2), need };
          worst.push(row);
          if (p2 < need) fail(`contrast ${path} [${width} ${scene}] "${info.text}" (${sel}): ${p2.toFixed(2)}:1 over the darkest-2% background (min ${min.toFixed(2)}), needs ${need}`);
        }
        await ctx.close();
      }
    }
  }
  // Lowest few per text, for the record.
  const by = new Map();
  for (const w of worst) { const k = `${w.path} ${w.text}`; if (!by.has(k) || by.get(k).p2 > w.p2) by.set(k, w); }
  console.log('contrast over photos, lowest per text (p2 = darkest 2% of the background, glyphs hidden):');
  for (const w of [...by.values()].sort((a, b) => a.p2 - b.p2)) console.log(`     ${String(w.p2).padStart(5)}:1 (min ${w.min}, needs ${w.need})  ${w.path} [${w.width} ${w.scene}] ${w.text}`);
}

// ---------------------------------------------------------------------------------------------------- keys
if (want('keys')) {
  for (const width of [390, 1440]) {
    for (const path of PAGES.concat([BOOK])) {
      const { ctx, page } = await open(path, { width });
      if (path === BOOK) await page.waitForSelector('form input', { timeout: 4000 }).catch(() => {});
      const where = `${path} [${width}]`;
      const stops = [];
      let trapped = false;
      for (let i = 0; i < 120; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(40); // let the skip link slide in and the page scroll to the focus
        const s = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          const r = e.getBoundingClientRect();
          const cs = getComputedStyle(e);
          const header = document.querySelector('[data-header]');
          const inHeader = header?.contains(e);
          const drawn = (st) => (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 1) || (st.boxShadow && st.boxShadow !== 'none');
          const ring = drawn(cs) || drawn(getComputedStyle(e, '::after')) || drawn(getComputedStyle(e, '::before'));
          // Obscured (2.4.11): something else is on top of the middle of the focused element.
          const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), cy = Math.min(Math.max(r.top + Math.min(r.height / 2, 10), 1), innerHeight - 1);
          const top = document.elementFromPoint(cx, cy);
          const covered = !!top && !e.contains(top) && !top.contains(e) && !!header?.contains(top) && !inHeader;
          const name = (e.getAttribute('aria-label') || e.textContent || e.getAttribute('name') || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 30);
          return { tag: e.tagName.toLowerCase(), name, ring, under: covered, off: r.bottom < 0 || r.top > innerHeight, w: r.width, h: r.height, id: e.outerHTML.slice(0, 80) };
        });
        if (!s) break; // focus went back to the browser: no trap
        if (stops.length && s.id === stops[0].id) break; // wrapped around
        stops.push(s);
        if (i === 119) trapped = true;
      }
      if (trapped) fail(`${where} keyboard: 120 Tabs without leaving the page (trap?)`);
      if (!stops.length || !/skip/i.test(stops[0].name)) fail(`${where} keyboard: first stop is not the skip link (${stops[0]?.name})`);
      for (const s of stops) {
        if (!s.ring) fail(`${where} keyboard: no visible focus ring on <${s.tag}> "${s.name}"`);
        if (s.under) fail(`${where} keyboard: <${s.tag}> "${s.name}" focused under the fixed header`);
        if (s.off) fail(`${where} keyboard: <${s.tag}> "${s.name}" focused off screen`);
        if (s.w * s.h > 0 && (s.w < 24 || s.h < 24)) console.log(`note ${where} target under 24 px: <${s.tag}> "${s.name}" ${Math.round(s.w)}×${Math.round(s.h)}`);
      }
      console.log(`${stops.length ? 'ok  ' : 'FAIL'} ${where} tab order: ${stops.map((s) => s.name || s.tag).join(' › ')}`);
      // Skip link.
      await page.keyboard.press('Home');
      await page.evaluate(() => (document.activeElement?.blur(), scrollTo(0, 0)));
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const afterSkip = await page.evaluate(() => { const m = document.getElementById('main'); return { inMain: !!m && (m === document.activeElement || m.contains(document.activeElement) || location.hash === '#main'), top: m?.getBoundingClientRect().top, header: document.querySelector('[data-header]')?.getBoundingClientRect().bottom }; });
      if (!afterSkip.inMain) fail(`${where} skip link does not move to #main`);
      else ok(`${where} skip link reaches #main`);
      // Phone menu.
      const btn = page.locator('[data-menu-btn]');
      if (await btn.isVisible()) {
        await page.evaluate(() => scrollTo(0, 0));
        await btn.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(250);
        const expanded = await btn.getAttribute('aria-expanded');
        const inside = [];
        for (let i = 0; i < 14; i++) {
          await page.keyboard.press('Tab');
          inside.push(await page.evaluate(() => { const e = document.activeElement; return { inHeader: !!e?.closest('[data-header]'), name: (e?.textContent || '').trim().slice(0, 20) }; }));
        }
        const escaped = inside.filter((s) => !s.inHeader);
        const inert = await page.evaluate(() => [...document.querySelectorAll('main, footer')].every((e) => e.inert || e.closest('[inert]')));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
        const back = await page.evaluate(() => !!document.activeElement?.matches('[data-menu-btn]'));
        const closed = (await btn.getAttribute('aria-expanded')) === 'false';
        if (expanded !== 'true') fail(`${where} menu: aria-expanded not true when open`);
        if (escaped.length) fail(`${where} menu: Tab left the menu (${escaped.map((s) => s.name).join(', ')})`);
        if (!inert) fail(`${where} menu: page behind is not inert`);
        if (!closed || !back) fail(`${where} menu: Escape did not close it or return focus to Menu`);
        if (expanded === 'true' && !escaped.length && inert && closed && back) ok(`${where} menu: focus kept inside, page inert, Escape closes, focus back on Menu`);
      }
      await ctx.close();
    }
  }
}

// ---------------------------------------------------------------------------------------------------- reflow
if (want('reflow')) {
  const SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
  for (const [w, h, what] of [[320, 256, '400%'], [640, 512, '200%'], [390, 844, 'text spacing'], [1440, 900, 'text spacing']]) {
    for (const path of PAGES.concat([BOOK])) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.clock.setFixedTime(new Date(SCENES.day));
      await page.route('**/api/**', (r) => r.fulfill({ json: /quote/.test(r.request().url()) ? QUOTE : /form/.test(r.request().url()) ? { fields: FIELDS } : /conditions/.test(r.request().url()) ? CONDITIONS : [] }));
      await page.goto(base + path, { waitUntil: 'load' });
      if (what.includes('spacing')) await page.addStyleTag({ content: SPACING });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.name = '', d.open = true)));
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth; // without the scroll bar
        const sideways = document.documentElement.scrollWidth > vw + 1;
        const clipped = [];
        for (const e of document.querySelectorAll('body *')) {
          if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
          if (e.closest('[aria-hidden="true"], .sr-only, .visually-hidden, [hidden]')) continue;
          const cs = getComputedStyle(e);
          if (cs.clipPath.startsWith('inset(50%') || (e.offsetWidth <= 1 && e.offsetHeight <= 1)) continue; // visually hidden on purpose
          const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!own) continue;
          if ((cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') clipped.push(e.textContent.trim().slice(0, 30));
          const rect = e.getBoundingClientRect();
          if (rect.right > vw + 1 && rect.width > 0 && !e.closest('[data-scroller], .gallery__track, [style*="overflow"]')) clipped.push(`off right: ${e.textContent.trim().slice(0, 30)}`);
        }
        const header = document.querySelector('[data-header]')?.getBoundingClientRect().height ?? 0;
        return { sideways, clipped: [...new Set(clipped)].slice(0, 6), header };
      });
      const where = `${path} [${w}×${h} ${what}]`;
      if (r.sideways) fail(`${where} scrolls sideways`);
      if (r.clipped.length) fail(`${where} clipped text: ${r.clipped.join(' | ')}`);
      if (h <= 256 && r.header > h / 2) fail(`${where} header takes ${Math.round(r.header)} px of ${h}`);
      if (!r.sideways && !r.clipped.length) ok(`${where} reflows (header ${Math.round(r.header)} px)`);
      await ctx.close();
    }
  }
}

// ---------------------------------------------------------------------------------------------------- motion
if (want('motion')) {
  for (const width of [390, 1440]) {
    for (const path of PAGES) {
      const { ctx, page } = await open(path, { width, reduce: true });
      await scrollThrough(page);
      const r = await page.evaluate(() => {
        const stuck = [];
        for (const e of document.querySelectorAll('main *, footer *')) {
          if (!e.offsetParent || e.closest('[hidden], [aria-hidden="true"], details:not([open]) > :not(summary)')) continue;
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          let o = 1; for (let p = e; p && p !== document.body; p = p.parentElement) o *= +getComputedStyle(p).opacity;
          if (o < 0.95) stuck.push(`${e.textContent.trim().slice(0, 25)} (opacity ${o.toFixed(2)})`);
        }
        const running = document.getAnimations().filter((a) => a.playState === 'running' && !(a.effect?.getTiming().iterations === Infinity && a.effect?.target?.closest?.('[aria-hidden="true"]'))).map((a) => `${a.animationName ?? a.constructor.name} on ${a.effect?.target?.className ?? '?'}`);
        return { stuck: stuck.slice(0, 6), running: running.slice(0, 6) };
      });
      const where = `${path} [${width}] reduced motion`;
      if (r.stuck.length) fail(`${where}: text not fully shown: ${r.stuck.join(' | ')}`);
      if (r.running.length) fail(`${where}: still animating: ${r.running.join(' | ')}`);
      if (!r.stuck.length && !r.running.length) ok(`${where}: all text shown, nothing moving`);
      await ctx.close();
    }
  }
}

// ---------------------------------------------------------------------------------------------------- names
if (want('names')) {
  for (const path of PAGES.concat([BOOK])) {
    const { ctx, page } = await open(path, { width: 1440 });
    if (path === BOOK) await page.waitForSelector('form input', { timeout: 4000 }).catch(() => {});
    const r = await page.evaluate(() => {
      const vis = (e) => !e.closest('[hidden], [inert], [aria-hidden="true"]') && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
      const name = (e) => {
        if (e.getAttribute('aria-label')) return e.getAttribute('aria-label').trim();
        if (e.getAttribute('aria-labelledby')) return e.getAttribute('aria-labelledby').split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join(' ').trim();
        const clone = e.cloneNode(true);
        clone.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
        clone.querySelectorAll('img').forEach((i) => i.replaceWith(i.alt));
        return clone.textContent.replace(/\s+/g, ' ').trim();
      };
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => [+h.tagName[1], h.textContent.replace(/\s+/g, ' ').trim()]);
      const skipped = headings.filter((h, i) => i && h[0] > headings[i - 1][0] + 1).map((h) => h[1]);
      const landmarks = [...document.querySelectorAll('header, nav, main, footer, aside, [role=region], section[aria-label], section[aria-labelledby], form[aria-label]')].filter(vis).map((e) => `${e.tagName.toLowerCase()}${e.getAttribute('aria-label') ? `(${e.getAttribute('aria-label')})` : ''}`);
      const links = [...document.querySelectorAll('a[href], button')].filter(vis).map((e) => ({ name: name(e), href: e.href ?? '' }));
      const unnamed = links.filter((l) => !l.name).map((l) => l.href || 'button');
      const same = {};
      for (const l of links) if (l.href) (same[l.name.toLowerCase()] ??= new Set()).add(l.href.replace(/#.*$/, ''));
      const ambiguous = Object.entries(same).filter(([, s]) => s.size > 1).map(([n, s]) => `"${n}" → ${[...s].map((u) => new URL(u).pathname + new URL(u).search).join(', ')}`);
      const imgs = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.src);
      const fields = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter((f) => !f.labels?.length && !f.getAttribute('aria-label') && !f.getAttribute('aria-labelledby')).map((f) => f.name || f.id);
      return { lang: document.documentElement.lang, title: document.title, h1: headings.filter((h) => h[0] === 1).length, headings, skipped, landmarks: [...new Set(landmarks)], unnamed, ambiguous, imgs, fields, mains: document.querySelectorAll('main').length };
    });
    const where = path;
    if (r.lang !== 'en') fail(`${where} lang is "${r.lang}"`);
    if (r.h1 !== 1) fail(`${where} has ${r.h1} h1`);
    if (r.skipped.length) fail(`${where} skips a heading level at: ${r.skipped.join(', ')}`);
    if (r.mains !== 1) fail(`${where} has ${r.mains} <main>`);
    if (r.unnamed.length) fail(`${where} unnamed link/button: ${r.unnamed.join(', ')}`);
    if (r.imgs.length) fail(`${where} img without alt: ${r.imgs.join(', ')}`);
    if (r.fields.length) fail(`${where} field without label: ${r.fields.join(', ')}`);
    if (r.ambiguous.length) console.log(`note ${where} same link text, different places: ${r.ambiguous.join(' ; ')}`);
    console.log(`     ${where} "${r.title}" headings: ${r.headings.map((h) => `h${h[0]} ${h[1]}`).join(' / ')}`);
    console.log(`     ${where} landmarks: ${r.landmarks.join(', ')}`);
    await ctx.close();
  }
}

await browser.close();
server.close();
console.log(failures ? `\n${failures} failure(s)` : '\nall checks passed');
process.exit(failures ? 1 : 0);
