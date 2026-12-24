// Checks on Jimmy's Version 23 content (Dec 17). Usage, after a build: node scripts/test-v23.mjs [distDir]
//  1. The proposed 2027 schedule (src/data/schedule.ts) is exactly the 96 rows of v23's Open_Party_2027_Preview.csv
//     (packet/v23/): id, departure, return, price, load.
//  2. The originals in ../art/v23/ are untouched: every file matches the SHA-256 in v23's own manifest.csv.
//  3. Every picture the built pages ask for under /v23/ and /brand/ is on disk.
//  4. The 1970s family photo and the tribute are on /where-it-started/ and on no other page (Jimmy's own account
//     on /crew/ names Uncle Burnt since Version 51; no other page does).
//  5. The Starlink sentence is exact on the four pages v23 names (Experience, The Renegade, Private Charters, FAQ).
//  6. /maxxn/ has 17 tiles, three hat views, no gray reference hat, no price.
//  7. /innovation/ shows Jimmy's drone picture and no other (Version 51, Dec 18; it was text only), never a picture
//     of the boat; the drone range keeps every condition.
//  8. The launch special's card total is the amount plus trips.ts CARD_FEE_PERCENT; no phone or email on /contact/.
//  9. No page uses the old stand-in files or the old drawn logo files.
// 10. Version 52 (Dec 18): Jimmy's four final renderings of the remodelled boat are untouched in ../art/v52/ and
//     are the boat on home, /renegade/, /story/ and /charters/, whole and labelled "Rendering"; his earlier exterior
//     renderings and our AI pictures of the boat as she was are on no page and not in public/.
// 11. Every picture of the boat a page asks for is a Version 52 one (hero pictures v52 or later, public/v52/), one
//     16:9 hero plate, no older boat file left in public/. Every picture on every page comes from a folder this
//     check knows (LIVERY_FOLDERS: which show the boat and which do not), so a new one cannot slip past it.
// 13. Version 51 (Dec 18, packet/13-v51-changes.md): the three originals in ../art/v51/ are untouched; Jimmy's new
//     exterior rendering is on no page; the drone and Captain Johnny are where v51 puts them; every proposed trip
//     carries the Book Now button in waiting and no link; the MAXXN x Renegade promotion and "Redefining
//     Sportfishing" are on home; the full logo stands under the hero picture and nowhere else but the promotion.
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
  for (const [url] of html.matchAll(/\/(?:v23|v51|brand|og|boat)\/[\w.-]+\.(?:avif|webp|png|jpg)/g)) {
    files++;
    if (!existsSync(join(root, 'public', url))) fail(`${page} asks for ${url}, which is not in public/`);
  }
}
if (!failed) ok(`${files} references to Jimmy's pictures and logos, every file on disk`);

// 4
for (const [page, html] of Object.entries(pages)) {
  const t = text(html);
  const has = html.includes('family-1970s') || /In loving memory|Fair winds and following seas/.test(t) || (page !== '/crew/' && /Uncle Burnt/.test(t));
  if (page === '/where-it-started/' ? !html.includes('family-1970s') || !/In loving memory of Uncle Burnt/.test(t) : has) fail(`${page}: the family photo and tribute belong on /where-it-started/ only`);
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
{
  const pics = [...inno.replace(/<header class="band[\s\S]*?<\/header>/, '').matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  if (pics.length !== 1 || !/\/v51\/drone-/.test(pics[0]) || !/alt="Camera drone scouting offshore waters"/.test(pics[0])) fail(`/innovation/: one picture, Jimmy's drone (Version 51), with its alt text; found ${pics.length}`);
  if (/<video|\/boat\/|\/hero\//.test(inno.replace(/<header class="band[\s\S]*?<\/header>/, ''))) fail('/innovation/: no boat picture on this page (v23 guide 05)');
}
for (const word of ['up to two miles when permitted', 'weather', 'safety', 'visual-line-of-sight', 'regulations']) if (!text(inno).includes(word)) fail(`/innovation/: "${word}" is missing from the drone conditions`);
// 8
const cardTotal = Math.round(PROMO.amount * (100 + CARD_FEE_PERCENT)) / 100;
if (PROMO.cardFee === 'on-top' && !PROMO_PRICE.note.includes(cardTotal.toFixed(2))) fail(`launch special: card total should read ${cardTotal.toFixed(2)}`);
if (Date.now() < Date.parse(PROMO.ends)) for (const page of ['/', '/open-party/']) if (!text(pages[page]).includes(PROMO_PRICE.note)) fail(`${page}: the launch special's price line is missing`);
if (PROMO.ends !== '2027-06-01T07:00:00Z') fail('launch special must end with May 31, 2027 in San Diego and never roll forward');
if (!PHONE && !EMAIL && /href="(?:tel|mailto):/.test(pages['/contact/'])) fail('/contact/: a phone or email is shown before Jimmy verified one');
// 9
for (const [page, html] of Object.entries(pages)) if (/plates\/stand-in|logo-compact|logo-full\.v1|favicon\.svg|share\.v1/.test(html)) fail(`${page}: still uses a stand-in vessel crop or an old logo file`);
// 10 (Version 52, Dec 18). Jimmy: "we are doing a complete remodel on it … this is exactly how it will look when
// we are done". His four final renderings (art/v52/) ARE the boat: the hero's picture and the boat on home,
// /renegade/, /story/ and /charters/, each whole and labelled Rendering. His two earlier exterior renderings stay in
// the archive and on no page; our AI pictures of the boat as she was (public/boat/, the v5 posters) are gone.
{
  const V52 = {
    'Renegade_Daytime_Clean_Cabin_4K.png': 'ebb5bdea9b0f2a45eafefac7602881ddda4a31aabb0ddd3eef7eb4f1cb224006',
    'Renegade_Day_Sky_Matched_Port_4K.png': 'abef8503894fbc526fed8b5798ce972f03bea7e2ecc8c334cedee9ea7b892a9d',
    'Renegade_Night_Starboard_Matched_Lighting.png': '7c15ce15a76860e29b4de9be89caa07a4f2a680f7e1a6380ea2dd81142436331',
    'Renegade_Night_Sky_Matched_Port.png': '6fade1cae2479afd13a1970942ca1bdc6c95605c0fb76c66a076d7007068dac5',
  };
  const dir = join(root, '../art/v52');
  for (const [file, sha] of Object.entries(V52)) {
    if (!existsSync(join(dir, file))) fail(`art/v52/${file} is missing`);
    else if (createHash('sha256').update(readFileSync(join(dir, file))).digest('hex') !== sha) fail(`art/v52/${file} is not the file Jimmy supplied (hash differs)`);
  }
  if (readdirSync(dir).length !== 4) fail('art/v52/ holds Jimmy\'s four renderings and nothing else');
  for (const [page, html] of Object.entries(pages)) if (/\/v23\/boat-/.test(html)) fail(`${page}: shows Jimmy's first exterior rendering (Version 23), which Version 52 replaced`);
  if (readdirSync(join(root, 'public/v23')).some((f) => f.startsWith('boat-'))) fail('public/v23/ still holds the first exterior boat rendering (boat-*): delete it, the original stays in art/v23/');
  if (existsSync(join(root, 'public/boat'))) fail('public/boat/ is back: our AI pictures of the boat before her remodel must not be in public/');
  if (readdirSync(join(root, 'public/v52')).some((f) => !/^boat-(day|day-port|night|night-port)-\d+\.v1\.(avif|webp)$/.test(f))) fail('public/v52/ holds a file that is not one of the four renderings');
  for (const [page, file] of [['/', '/v52/boat-day-port-'], ['/renegade/', '/v52/boat-day-'], ['/story/', '/v52/boat-night-port-'], ['/charters/', '/v52/boat-night-']]) {
    const at = pages[page].indexOf(file);
    if (at < 0) { fail(`${page}: Jimmy's rendering of the boat (${file}*) is missing`); continue; }
    if (!/>Rendering</.test(pages[page].slice(at, at + 4000))) fail(`${page}: the boat's picture must carry the label "Rendering"`);
    if (!/class="pic__frame"/.test(pages[page].slice(Math.max(0, at - 600), at))) fail(`${page}: the boat's picture must be shown whole (components/Pic.astro)`);
  }
  if (!failed) ok('the boat (Version 52): 4 originals in art/v52/ untouched; Jimmy\'s renderings on home, /renegade/, /story/ and /charters/, whole and labelled Rendering; no older boat picture anywhere');
}
// 10b (Dec 17, 21:06 and 21:07, Casey: "Dont need to see the same thing twice in one frame", "That video doent need
// to say rendering"): the hero video has no printed label, and its poster's alt text says what it is. The logo
// rule changed on Dec 18 (below).
{
  const home = pages['/'];
  const from = home.indexOf('<section class="hero"');
  const hero = home.slice(from, home.indexOf('class="hero__copy"', from));
  if (from < 0 || !hero) fail('/: the hero was not found');
  if (/>Rendering</.test(hero)) fail('/: the hero video must not print "Rendering" (Casey, Dec 17); its alt text says it');
  if (!/alt="Rendering of the Renegade[^"]*"/.test(hero)) fail('/: the hero poster\'s alt text must say it is a rendering of the Renegade');
  // Dec 18 (Jimmy: "If they can add renegade sportfishing under the boat"; Casey: "Yes, Jimmy's way"): the full
  // mark stands under the hero picture, in the copy, between the place and the headline; and once more beside
  // MAXXN's in the promotion (Version 51). On no other page, and never on the picture.
  for (const [page, html] of Object.entries(pages)) if (page !== '/' && /logo-full/.test(html)) fail(`${page}: the full logo is on this page; it belongs under the home hero's picture and in the MAXXN x Renegade promotion only`);
  if (/logo-full/.test(hero)) fail('/: the full logo is on the hero picture; it belongs under it');
  const copy = home.slice(home.indexOf('class="hero__copy"', from), home.indexOf('</section>', from));
  if (!/San Diego, California[\s\S]*class="hero__logo"[\s\S]*logo-full[\s\S]*<h1/.test(copy)) fail('/: under the hero picture: "San Diego, California", the full Renegade Sportfishing logo, then the headline (Jimmy, Dec 18)');
  if ((home.match(/<img[^>]*logo-full/g) ?? []).length !== 2) fail('/: the full logo should be on home twice: under the hero picture and in the MAXXN x Renegade promotion');
  if (!failed) ok('the full logo under the hero picture and in the promotion only; the hero video unlabelled on screen, named a rendering in its alt text');
}

// 11
// Where pictures live, and whether the boat's outside is in them. Since Version 52 (Dec 18) every picture of the
// boat is one of Jimmy's four final renderings of her AFTER the remodel: the four in public/v52/, scaled and
// nothing else, and the hero's pictures (public/hero/), which since v54 (Dec 18, night; Casey: "The videos need to
// look more realistic") are frame 1 of the photoreal loops made from his two starboard renderings: the one place
// an AI edit of his pictures is allowed (CLAUDE.md). A page that asks for an older hero picture or loop (before
// v54: the Version 52 loops and the boat as she was), or for anything in /boat/, fails, and so does a folder not
// named here.
const LIVERY_FOLDERS = {
  '/hero/': { boat: true, from: 54, what: 'hero pictures' },        // {scene}-l{width}.vN; wx-*, water-* and sea-* are masks, no picture
  '/v52/': { boat: true, from: 1, what: "Jimmy's Version 52 renderings" }, // boat-day, boat-day-port, boat-night, boat-night-port
  '/plates/': { boat: false },                                       // sea-and-sky scenery, the wake, the closing pictures
  '/v51/': { boat: false },                                          // Version 51: the drone, Captain Johnny (its exterior boat is barred by check 13)
  '/v23/': { boat: false },                                          // Jimmy's galley, bunk room, people, MAXXN (its exterior boat is barred by check 10)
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
    if (!rule.boat || /^(wx-|sea-|water-)/.test(name)) continue;
    boatRefs++;
    const v = Number(/\.v(\d+)$/.exec(name)?.[1]);
    if (!(v >= rule.from)) fail(`${page}: ${url} is a retired picture of the boat (${rule.what} must be v${rule.from} or later)`);
    seenBoat.set(`${folder}${name.replace(/\{s\}/, '{scene}').replace(/-?\d+\.v\d+$/, '')}`, (seenBoat.get(`${folder}${name.replace(/\{s\}/, '{scene}').replace(/-?\d+\.v\d+$/, '')}`) ?? new Set()).add(page));
  }
  for (const [url, v] of html.matchAll(/[\w./:-]*\.[lp]\.v(\d+)\.(?:av1|hevc|h264)\.mp4/g)) if (!/wake-/.test(url) && Number(v) < 54) fail(`${page}: ${url} is a retired hero loop (the photoreal loops are v54 or later)`);
  if (/\/gallery\/stand-in\//.test(html)) fail(`${page}: a stand-in gallery picture (the old boat) is on a real page; they are for the lab only`);
}
for (const f of readdirSync(join(root, 'public/hero'))) { const v = /-[lp]\d+\.v(\d+)\.(?:avif|webp)$/.exec(f); if (v && Number(v[1]) < 54) fail(`public/hero/${f}: a retired hero picture (before v54) is still in public/`); }
if (/\/hero\/[\w{}-]*-p\d+\./.test(pages['/'])) fail('/: asks for a 9:16 hero plate; Version 52 has one 16:9 plate (Jimmy\'s renderings are never cropped into another file)');
if (existsSync(join(dist, 'gallery/stand-in'))) fail('dist/gallery/stand-in/ exists: the stand-in pictures of the old boat must not be in a normal build');
if (!boatRefs) fail('the livery check found no picture of the boat on any page: its pattern is broken');
if (!failed) ok(`the remodelled boat: ${boatRefs} references to pictures of the boat on ${Object.keys(pages).length} pages, every one Jimmy's Version 52 rendering or, in the hero, frame 1 of a photoreal loop made from it (${[...seenBoat].map(([k, v]) => `${k} on ${[...v].join(' ')}`).join('; ')})`);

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
    if (/hmlanding\.com|instagram\.com\/(?!fishrenegade\/)/i.test(html)) fail(`${page}: links to H&M Landing's site or an Instagram other than @fishrenegade (Jimmy, Dec 17; Casey, Dec 24)`);
    if (page !== '/404.html' && !html.includes('https://www.instagram.com/fishrenegade/')) fail(`${page}: no Instagram button in the footer (Casey, Dec 24)`);
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (!pages[href] && !/\.(?:avif|webp|png|jpg|pdf|xml|webmanifest)$/.test(href) && !existsSync(join(dist, href))) fail(`${page}: link to ${href}, which is not a page`);
  }
  if (!failed) ok("v23's structure: eight menu items in its order and Book Now, every v23 page and every old address present, no dead link, no link to H&M Landing's site or another Instagram, @fishrenegade in every footer but the one-line 404");
}

// 13
{
  const V51 = {
    'renegade-offshore-antennas.webp': 'e2c903db06e7b9c790ba9ca8e88ada09f4b32127eb8ad998ee9abc9ce562c997',
    'drone-scouting.webp': 'bab3ac826e66dfb2f000af6b9fc9ef90b8f108ad1312afd78ad29a61ddc4fee6',
    'captain-johnny.webp': 'de8f1670a9e7e3de692095f93edd0eefec76b9ce45e63fe33da4fc2b2a4d3bd8',
  };
  const dir = join(root, '../art/v51');
  for (const [file, sha] of Object.entries(V51)) {
    if (!existsSync(join(dir, file))) fail(`art/v51/${file} is missing`);
    else if (createHash('sha256').update(readFileSync(join(dir, file))).digest('hex') !== sha) fail(`art/v51/${file} is not the file Jimmy supplied (hash differs)`);
  }
  if (readdirSync(dir).length !== 3) fail('art/v51/ holds Jimmy\'s three files and nothing else');
  for (const [page, html] of Object.entries(pages)) if (/offshore-antennas|\/v51\/(?!drone-|johnny-)/.test(html)) fail(`${page}: shows a Version 51 picture that is not the drone or Captain Johnny (its exterior rendering is on no page: Version 52's replaced it)`);
  if (readdirSync(join(root, 'public/v51')).some((f) => !/^(drone|johnny)-\d+\.v1\.(avif|webp)$/.test(f))) fail('public/v51/ holds a file that is not the drone or Captain Johnny');
  const crew = text(main(pages['/crew/']));
  const order = ['Jimmy Wilkie', 'Where It Started', 'Captain Johnny', 'Second Captain', 'Fred Redick', 'Jason'].map((w) => crew.indexOf(w));
  if (order.includes(-1) || order.some((at, i) => i && at < order[i - 1])) fail(`/crew/: Version 51's order is the owner, Where It Started, Captain Johnny, the Second Captain's place, Fred, Jason (${order})`);
  if (!/\/v51\/johnny-[^>]*alt="Captain Johnny holding a tuna aboard a sportfishing boat"|alt="Captain Johnny holding a tuna aboard a sportfishing boat"[^>]*\/v51\/johnny-/.test(pages['/crew/'])) fail('/crew/: Captain Johnny\'s photo with its alt text');
  const home = pages['/'];
  const at = ['class="launch', 'class="collab', 'id="h-family"', 'id="h-redef"', 'id="h-explore"'].map((w) => home.indexOf(w));
  if (at.slice(1).includes(-1) || at.some((v, i) => i && v < at[i - 1] && at[i - 1] >= 0)) fail(`/: home's order is the hero, the launch special, the MAXXN x Renegade promotion, the family, Redefining Sportfishing, Explore (${at})`);
  if (!/\/v51\/drone-/.test(home) || !/href="\/innovation\/"[\s\S]{0,1500}Innovation on the Water/.test(home)) fail('/: the Innovation on the Water card with the drone picture');
  const collab = /<section class="collab[\s\S]*?<\/section>/.exec(home)?.[0] ?? '';
  const links = [...collab.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  if (links.join() !== '/maxxn/') fail(`/: the promotion's one link is Explore MAXXN (found ${links.join() || 'none'})`);
  if (/<form|<input|<button/.test(collab)) fail('/: the promotion takes no entries and sells nothing yet: no form or button in it');
  // Book Now on the proposed trips
  const rows = [...pages['/open-party/'].matchAll(/<li class="cal__row ps__row[\s\S]*?<\/li>/g)].map((m) => m[0]);
  const waiting = rows.filter((r) => /<button class="ps__book[^>]*\bdisabled\b[^>]*>[\s\S]*?Book Now<\/span>\s+<span[^>]*>Booking opens soon<\/span>\s*<\/button>/.test(r) && !/aria-label/.test(r) && !/<a\b/.test(r));
  if (!rows.length || waiting.length !== rows.length) fail(`/open-party/: every proposed trip carries the Book Now button in waiting ("Booking opens soon"), disabled, and no link: ${waiting.length} of ${rows.length}`);
  if (!failed) ok(`Version 51: 3 originals in art/v51/ untouched, the new exterior rendering on no page, the drone on home and /innovation/, Captain Johnny on /crew/, the promotion and Redefining Sportfishing on home, Book Now in waiting on ${rows.length} proposed trips`);
}

if (!failed) ok(`v23 content: family photo on one page, Starlink sentence exact on 4 pages, 17 MAXXN tiles, launch special ${PROMO_PRICE.price} (${PROMO_PRICE.note}), ${Object.keys(pages).length} pages`);
process.exit(failed ? 1 : 0);
