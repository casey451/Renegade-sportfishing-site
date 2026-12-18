// Checks on Jimmy's Version 23 content (Dec 17). Usage, after a build: node scripts/test-v23.mjs [distDir]
//  1. The proposed 2027 schedule (src/data/schedule.ts) is exactly the 96 rows of v23's Open_Party_2027_Preview.csv
//     (packet/v23/): id, departure, return, price, load.
//  2. The originals in ../art/v23/ are untouched: every file matches the SHA-256 in v23's own manifest.csv.
//  3. Every picture the built pages ask for under /v23/ and /brand/ is on disk.
//  4. The 1970s family photo and the tribute are on /where-it-started/ and on no other page.
//  5. The Starlink sentence is exact on the four pages v23 names (Experience, The Renegade, Private Charters, FAQ).
//  6. /maxxn/ has 17 tiles, three hat views, no gray reference hat, no price.
//  7. /innovation/ has no picture in its content; the drone range keeps every condition.
//  8. The launch special's card total is the amount plus trips.ts CARD_FEE_PERCENT; no phone or email on /contact/.
//  9. No page uses the old stand-in files or the old drawn logo files.
// 10. Jimmy's exterior boat rendering is on no page and not in public/ (Casey, Dec 17: "Dont use this. Use the
//     images we made."); home 02, /renegade/ and /story/ each show our own boat picture, labelled "Rendering".
// 11. The livery (Casey, Dec 17: "Make sure the other renderings of the boat on other pages match"): every picture
//     of our boat a page asks for is a livery version: hero posters v4 or later, /boat/ pictures v2 or later, hero
//     loops v3 or later. No older boat file is left in public/. Every picture on every page comes from a folder
//     this check knows (LIVERY_FOLDERS: which show the boat and which do not), so a new one cannot slip past it.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { PROPOSED } from '../src/data/schedule.ts';
import { EMAIL, PHONE, PROMO, PROMO_PRICE } from '../src/data/site.ts';
import { CARD_FEE_PERCENT } from '../src/data/trips.ts';

const dist = process.argv[2] ?? 'dist';
const root = new URL('../', import.meta.url).pathname;
let failed = false;
const fail = (m) => { console.error(`FAIL ${m}`); failed = true; };
const ok = (m) => console.log(`ok   ${m}`);

// 1
const csv = readFileSync(join(root, '../packet/v23/Open_Party_2027_Preview.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
if (PROPOSED.some((p) => p.special && p.price !== PROMO.amount)) fail('schedule.ts: the May price must equal PROMO.amount');
if (PROPOSED.length !== 96 || csv.length !== 96) fail(`schedule: ${PROPOSED.length} dates, CSV ${csv.length}, expected 96`);
PROPOSED.forEach((p, i) => { const c = csv[i] ?? []; if (String(p.id) !== c[0] || p.departs !== c[1] || p.returns !== c[2] || String(p.price) !== c[5] || String(p.max) !== c[6]) fail(`schedule row ${i + 1} differs from the CSV: ${p.id} ${p.departs}`); });
if (!failed) ok('proposed schedule: 96 departures, each matching v23\'s CSV (31 May overnights, 65 June to October)');

// 2
const art = join(root, '../art/v23');
let n = 0;
for (const line of readFileSync(join(art, 'manifest.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1)) {
  const file = line.split(',')[0].split('/').pop();
  const sha = line.split(',').pop();
  if (!existsSync(join(art, file))) { fail(`art/v23/${file} is missing`); continue; }
  if (createHash('sha256').update(readFileSync(join(art, file))).digest('hex') !== sha) fail(`art/v23/${file} is not the file Jimmy supplied (hash differs)`);
  n++;
}
if (n !== 37) fail(`art/v23: ${n} originals, expected 37`);
else if (!failed) ok('37 originals in art/v23/ match v23\'s manifest hashes');

// pages
const pages = {};
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) { const rel = relative(dist, p).split(sep).join('/'); if (!rel.startsWith('lab/')) pages['/' + rel.replace(/index\.html$/, '')] = readFileSync(p, 'utf8'); }
  }
})(dist);
const text = (html) => html.replace(/<(script|style|svg|head|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ');
const main = (html) => /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';

// 3
let files = 0;
for (const [page, html] of Object.entries(pages)) {
  for (const [url] of html.matchAll(/\/(?:v23|brand|og|boat)\/[\w.-]+\.(?:avif|webp|png|jpg)/g)) {
    files++;
    if (!existsSync(join(root, 'public', url))) fail(`${page} asks for ${url}, which is not in public/`);
  }
}
if (!failed) ok(`${files} references to Jimmy's pictures and logos, every file on disk`);

// 4
for (const [page, html] of Object.entries(pages)) {
  const has = html.includes('family-1970s') || /Uncle Burnt/.test(text(html));
  if (page === '/where-it-started/' ? !html.includes('family-1970s') || !/In loving memory of Uncle Burnt/.test(text(html)) : has) fail(`${page}: the family photo and tribute belong on /where-it-started/ only`);
}
// 5
const WIFI = 'Starlink Wi-Fi is available on board. Fees may apply.';
for (const page of ['/experience/', '/renegade/', '/charters/', '/faq/']) if (!text(pages[page] ?? '').includes(WIFI)) fail(`${page}: the Starlink sentence is missing or altered`);
for (const [page, html] of Object.entries(pages)) if (/starlink|wi-?fi/i.test(text(html).split(WIFI).join(' ').replace('Is Wi-Fi available on the boat?', ' '))) fail(`${page}: Wi-Fi is mentioned outside the approved sentence`);
// 6
const mx = pages['/maxxn/'] ?? '';
const tiles = (mx.match(/class="tile__link/g) ?? []).length;
if (tiles !== 17) fail(`/maxxn/: ${tiles} tiles, expected 17`);
if ((main(mx).match(/data-view/g) ?? []).length !== 3) fail('/maxxn/: the hat needs its three views');
if (/maxxn-cap|waterproof|pullover/i.test(mx)) fail('/maxxn/: gray reference hat or an unsupported claim');
if (/\$\s?\d/.test(text(main(mx)))) fail('/maxxn/: a price is shown');
// 7
const inno = main(pages['/innovation/'] ?? '');
if (/<img|<picture|<video/.test(inno.replace(/<header class="band[\s\S]*?<\/header>/, ''))) fail('/innovation/: text only, no picture');
for (const word of ['up to two miles when permitted', 'weather', 'safety', 'visual-line-of-sight', 'regulations']) if (!text(inno).includes(word)) fail(`/innovation/: "${word}" is missing from the drone conditions`);
// 8
const cardTotal = Math.round(PROMO.amount * (100 + CARD_FEE_PERCENT)) / 100;
if (PROMO.cardFee === 'on-top' && !PROMO_PRICE.note.includes(cardTotal.toFixed(2))) fail(`launch special: card total should read ${cardTotal.toFixed(2)}`);
if (Date.now() < Date.parse(PROMO.ends)) for (const page of ['/', '/open-party/']) if (!text(pages[page]).includes(PROMO_PRICE.note)) fail(`${page}: the launch special's price line is missing`);
if (PROMO.ends !== '2027-06-01T07:00:00Z') fail('launch special must end with May 31, 2027 in San Diego and never roll forward');
if (!PHONE && !EMAIL && /href="(?:tel|mailto):/.test(pages['/contact/'])) fail('/contact/: a phone or email is shown before Jimmy verified one');
// 9
for (const [page, html] of Object.entries(pages)) if (/plates\/stand-in|logo-compact|logo-full\.v1|favicon\.svg|share\.v1/.test(html)) fail(`${page}: still uses a stand-in vessel crop or an old logo file`);
// 10
for (const [page, html] of Object.entries(pages)) if (/\/v23\/boat-/.test(html)) fail(`${page}: shows Jimmy's exterior boat rendering, which Casey took off the site (Dec 17)`);
if (readdirSync(join(root, 'public/v23')).some((f) => f.startsWith('boat-'))) fail('public/v23/ still holds the exterior boat rendering (boat-*): delete it, the original stays in art/v23/');
for (const [page, file] of [['/', '/boat/bow-p-'], ['/renegade/', '/boat/at-rest-'], ['/story/', '/boat/underway-']]) {
  const at = pages[page].indexOf(file);
  if (at < 0) { fail(`${page}: our boat picture (${file}*) is missing`); continue; }
  if (!/>Rendering</.test(pages[page].slice(at, at + 4000))) fail(`${page}: our boat picture must carry the label "Rendering" (it is AI-made, never a photo)`);
}
if (!failed) ok('the boat outside the hero: our own pictures on home, /renegade/ and /story/, each labelled Rendering; the supplied exterior rendering on no page');
// 10b (Dec 17, 21:06 and 21:07, Casey: "Dont need to see the same thing twice in one frame", "That video doent need
// to say rendering"): the header's logo is the only logo on a page; the hero video has no printed label, and its
// poster's alt text says what it is.
{
  const home = pages['/'];
  const from = home.indexOf('<section class="hero"');
  const hero = home.slice(from, home.indexOf('class="hero__copy"', from));
  if (from < 0 || !hero) fail('/: the hero was not found');
  if (/>Rendering</.test(hero)) fail('/: the hero video must not print "Rendering" (Casey, Dec 17); its alt text says it');
  if (!/alt="Rendering of the Renegade[^"]*"/.test(hero)) fail('/: the hero poster\'s alt text must say it is a rendering of the Renegade');
  for (const [page, html] of Object.entries(pages)) if (/logo-full/.test(html)) fail(`${page}: a second logo (the full mark) is back on the page; the header's logo is the only one (Casey, Dec 17)`);
  if (!failed) ok('one logo a screen; the hero video unlabelled on screen, named a rendering in its alt text');
}

// 11
// Where pictures live, and whether the boat's outside is in them. A folder that shows the boat names the first
// version that carries the livery. Looked at one by one on Dec 17 (notes.md "Dec 17, the livery").
const LIVERY_FOLDERS = {
  '/hero/': { boat: true, from: 4, what: 'hero posters' },          // {scene}-{l|p}{width}.vN; wx-* and sea-* are masks, no picture
  '/boat/': { boat: true, from: 2, what: 'our boat pictures' },     // bow, at-rest, underway
  '/plates/': { boat: false },                                       // sea-and-sky scenery, the wake, the closing pictures
  '/v23/': { boat: false },                                          // Jimmy's galley, bunk room, people, MAXXN (his exterior boat is barred by check 10)
  '/brand/': { boat: false },                                        // logos, the bird, the grain
  '/og/': { boat: false },                                           // the share card: the logo on ink
};
const IMG = /(?:https?:\/\/[\w.-]+)?(\/[\w/-]*\/)?([\w.{}-]+)\.(avif|webp|png|jpe?g|gif|svg)\b/g;
let boatRefs = 0;
const seenBoat = new Map();
for (const [page, html] of Object.entries(pages)) {
  for (const [url, dir = '/', name] of html.matchAll(IMG)) {
    if (/^https?:\/\/(?!renegadesportfishingsd\.com)/.test(url) && !/media\.renegadesportfishingsd\.com/.test(url)) continue; // someone else's picture (none today)
    const folder = Object.keys(LIVERY_FOLDERS).find((f) => dir === f || dir.endsWith(f));
    if (!folder) {
      if (dir === '/' && /^(favicon-32|icon-192|icon-512|apple-touch-icon)$/.test(name)) continue; // the bird on ink
      fail(`${page}: ${url} is in a folder the livery check does not know; say in LIVERY_FOLDERS whether it shows the boat`);
      continue;
    }
    const rule = LIVERY_FOLDERS[folder];
    if (!rule.boat || /^(wx-|sea-)/.test(name)) continue;
    boatRefs++;
    const v = Number(/\.v(\d+)$/.exec(name)?.[1]);
    if (!(v >= rule.from)) fail(`${page}: ${url} is a picture of the boat from before the livery (${rule.what} must be v${rule.from} or later)`);
    seenBoat.set(`${folder}${name.replace(/\{s\}/, '{scene}').replace(/-?\d+\.v\d+$/, '')}`, (seenBoat.get(`${folder}${name.replace(/\{s\}/, '{scene}').replace(/-?\d+\.v\d+$/, '')}`) ?? new Set()).add(page));
  }
  for (const [url, v] of html.matchAll(/[\w./:-]*\.[lp]\.v(\d+)\.(?:av1|hevc|h264)\.mp4/g)) if (!/wake-/.test(url) && Number(v) < 3) fail(`${page}: ${url} is a hero loop from before the livery (v3 or later)`);
  if (/\/gallery\/stand-in\//.test(html)) fail(`${page}: a stand-in gallery picture (the old boat) is on a real page; they are for the lab only`);
}
for (const f of readdirSync(join(root, 'public/hero'))) { const v = /-[lp]\d+\.v(\d+)\.(?:avif|webp)$/.exec(f); if (v && Number(v[1]) < 4) fail(`public/hero/${f}: a poster from before the livery is still in public/`); }
for (const f of readdirSync(join(root, 'public/boat'))) { const v = /\.v(\d+)\.(?:avif|webp)$/.exec(f); if (!v || Number(v[1]) < 2) fail(`public/boat/${f}: a boat picture from before the livery is still in public/`); }
if (existsSync(join(dist, 'gallery/stand-in'))) fail('dist/gallery/stand-in/ exists: the stand-in pictures of the old boat must not be in a normal build');
if (!boatRefs) fail('the livery check found no picture of the boat on any page: its pattern is broken');
if (!failed) ok(`livery: ${boatRefs} references to pictures of the boat on ${Object.keys(pages).length} pages, every one a livery version (${[...seenBoat].map(([k, v]) => `${k} on ${[...v].join(' ')}`).join('; ')})`);

// 12 (Dec 17, evening). The site follows v23's structure: its eight menu items in its order, then Book Now; every
// page of its list exists; every old address still answers; no link anywhere to H&M Landing's site or Instagram.
{
  const nav = [...(pages['/'].match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? '').matchAll(/<a [^>]*href="([^"]+)"[^>]*>\s*([^<]+?)\s*</g)].map((m) => `${m[2]}=${m[1]}`).join(' | ');
  const want = 'The Experience=/experience/ | The Boat=/renegade/ | Open Party=/open-party/ | Private Charters=/charters/ | Fish Counts=/reports/ | The Crew=/crew/ | MAXXN=/maxxn/ | Contact=/contact/';
  if (nav !== want) fail(`header menu is not v23's eight in order: ${nav}`);
  if (!/class="book book--head"[^>]*href="\/open-party\/"|href="\/open-party\/"[^>]*class="book book--head"/.test(pages['/'])) fail('Book Now in the header must open /open-party/ while booking is not live');
  for (const page of ['/', '/story/', '/where-it-started/', '/experience/', '/renegade/', '/innovation/', '/galley/', '/crew/', '/maxxn/', '/open-party/', '/charters/', '/reports/', '/faq/', '/policies/', '/contact/', '/trips/', '/info/', '/book/', '/privacy/', '/accessibility/']) if (!pages[page]) fail(`${page}: the page is missing`);
  for (const id of ['id="open"', 'id="charter"']) if (!pages['/trips/']?.includes(id)) fail(`/trips/ lost its old anchor (${id})`);
  for (const [page, html] of Object.entries(pages)) {
    if (/hmlanding\.com|instagram\.com/i.test(html)) fail(`${page}: links to H&M Landing's site or Instagram (Jimmy, Dec 17: never)`);
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (!pages[href] && !/\.(?:avif|webp|png|jpg|pdf|xml|webmanifest)$/.test(href) && !existsSync(join(dist, href))) fail(`${page}: link to ${href}, which is not a page`);
  }
  if (!failed) ok("v23's structure: eight menu items in its order and Book Now, every v23 page and every old address present, no dead link, no link to H&M Landing's site or Instagram");
}

if (!failed) ok(`v23 content: family photo on one page, Starlink sentence exact on 4 pages, 17 MAXXN tiles, text-only Innovation, launch special ${PROMO_PRICE.price} (${PROMO_PRICE.note}), ${Object.keys(pages).length} pages`);
process.exit(failed ? 1 : 0);
