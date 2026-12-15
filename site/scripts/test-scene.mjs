// Checks the scene maths (04 §4). Usage: node scripts/test-scene.mjs
//  1. src/lib/sun.ts against published sunrise and sunset times for San Diego.
//  2. src/scripts/boot.js (the copy that runs inline before paint) against sun.ts, every 7 minutes for a year,
//     so the still that boot.js preloads is always the one scene.ts would have chosen.
//  3. boot.js's hero poster (data-still) against sceneFor() in src/data/scenes.ts, for every time and sky.
//  4. If the hero loops are present locally (public/hero/video/), every file named in scenes.ts exists and
//     its `codecs` string matches the file's own av1C / hvcC / avcC box (the strings ffprobe's fields give).
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { sun, sunrise } from '../src/lib/sun.ts';
import { BORROW, CLIP_VERSION, CODECS, SCENES, sceneFor } from '../src/data/scenes.ts';

let failed = false;
const fail = (msg) => { console.error(`FAIL ${msg}`); failed = true; };

// Almanac sunrise and sunset for San Diego (32.715 N, 117.161 W), to the minute. [instant of the event UTC, kind]
const EVENTS = [
  ['2026-06-21T12:41:00Z', 'rise'], ['2026-06-22T03:00:00Z', 'set'],
  ['2026-12-21T14:47:00Z', 'rise'], ['2026-12-22T00:47:00Z', 'set'],
  ['2027-03-20T13:53:00Z', 'rise'], ['2027-03-21T02:00:00Z', 'set'],
];
for (const [iso, kind] of EVENTS) {
  const t = Date.parse(iso);
  // at the published minute the sun's centre is within a quarter degree of the −0.833° horizon
  const { alt, rising } = sun(t);
  if (Math.abs(alt + 0.833) > 0.45) fail(`${kind} ${iso}: altitude ${alt.toFixed(2)}°, expected about −0.83°`);
  if (rising !== (kind === 'rise')) fail(`${kind} ${iso}: rising=${rising}`);
  if (kind === 'rise' && Math.abs(sunrise(t + 6 * 3600e3) - t) > 3 * 60e3) fail(`sunrise() for ${iso} is off by more than 3 minutes: ${new Date(sunrise(t + 6 * 3600e3)).toISOString()}`);
}
const noon = sun(Date.parse('2026-06-21T19:50:00Z')); // solar noon at the June solstice: 90 − 32.715 + 23.44
if (Math.abs(noon.alt - 80.72) > 0.3 || Math.abs(noon.az - 180) > 8) fail(`solstice noon: alt ${noon.alt.toFixed(2)} az ${noon.az.toFixed(1)}`);

const timeOf = (ms) => { const { alt, rising } = sun(ms); return alt < -6 ? 'night' : alt > 10 ? 'day' : rising ? 'dawn' : 'dusk'; };
const boot = readFileSync(new URL('../src/scripts/boot.js', import.meta.url), 'utf8').replace('__P__', '0');
const bytes = Buffer.byteLength(boot.replace(/^\s*\/\/.*$/gm, '').replace(/\s+/g, ' '));
let now = 0;
const dataset = {};
const ctx = vm.createContext({ Math, Date: { now: () => now }, document: { documentElement: { dataset } }, sessionStorage: {} });
const script = new vm.Script(boot);
let n = 0;
const seen = new Set();
for (now = Date.parse('2026-12-14T00:00:00Z'); now < Date.parse('2027-12-14T00:00:00Z'); now += 7 * 60e3, n++) {
  script.runInContext(ctx);
  seen.add(dataset.time);
  if (dataset.time !== timeOf(now) || dataset.scene !== dataset.time) { fail(`boot.js says ${dataset.time}, sun.ts says ${timeOf(now)} at ${new Date(now).toISOString()}`); break; }
}
if (seen.size !== 4) fail(`expected all four times of day over a year, saw ${[...seen]}`);

// 3. the poster boot.js picks before paint, with the sky the last page view left in sessionStorage
{
  const P = JSON.stringify(['(orientation: portrait)', '/hero/{s}-p', '', '/hero/{s}-l', '', SCENES, BORROW]);
  const hero = new vm.Script(readFileSync(new URL('../src/scripts/boot.js', import.meta.url), 'utf8').replace('__P__', P));
  const ds = {};
  const links = [];
  const store = {};
  const c = vm.createContext({
    Math, Date: { now: () => now }, sessionStorage: store, matchMedia: () => ({ matches: true }),
    document: { documentElement: { dataset: ds }, head: { appendChild: (l) => links.push(l) }, createElement: () => ({}) },
  });
  let checks = 0;
  for (now = Date.parse('2026-12-14T00:00:00Z'); now < Date.parse('2026-12-16T00:00:00Z'); now += 20 * 60e3)
    for (const sky of ['', 'clear', 'overcast', 'fog', 'storm']) {
      store.sky = sky ? `${sky}|${now - 60e3}` : '';
      links.length = 0;
      hero.runInContext(c);
      const want = sceneFor(timeOf(now), sky || 'clear');
      checks++;
      if (ds.still !== want || links[0]?.imageSrcset !== `/hero/${want}-p`) { fail(`boot.js poster ${ds.still} (${links[0]?.imageSrcset}), sceneFor says ${want}, ${sky || 'no sky'} at ${new Date(now).toISOString()}`); break; }
    }
  if (!failed) console.log(`ok   boot.js picks sceneFor's poster in ${checks} cases`);
}

// 4. the loops' codec strings, read from the files themselves
const videoDir = new URL('../public/hero/video/', import.meta.url);
if (existsSync(videoDir)) {
  const codecOf = (b) => {
    let i = b.indexOf('av1C');
    if (i > 0) {
      const [, x, y] = b.subarray(i + 4, i + 7);
      return `av01.${x >> 5}.${String(x & 31).padStart(2, '0')}${y >> 7 ? 'H' : 'M'}.${y & 32 ? 12 : y & 64 ? 10 : '08'}`;
    }
    if ((i = b.indexOf('hvcC')) > 0) {
      const c = b.subarray(i + 4);
      const flags = c.readUInt32BE(2);
      let rev = 0;
      for (let k = 0; k < 32; k++) rev = (rev * 2) + ((flags >>> k) & 1);
      const cons = [...c.subarray(6, 12)];
      while (cons.length && !cons.at(-1)) cons.pop();
      return [`hvc1.${['', 'A', 'B', 'C'][c[1] >> 6]}${c[1] & 31}`, rev.toString(16).toUpperCase(), `${c[1] & 32 ? 'H' : 'L'}${c[12]}`, ...cons.map((x) => x.toString(16).toUpperCase())].join('.');
    }
    i = b.indexOf('avcC');
    return 'avc1.' + [...b.subarray(i + 5, i + 8)].map((x) => x.toString(16).padStart(2, '0')).join('');
  };
  let files = 0;
  for (const key of SCENES)
    for (const [plate, list] of Object.entries(CODECS))
      for (const [codec, codecs] of list) {
        const url = new URL(`${key}.${plate}.${CLIP_VERSION}.${codec}.mp4`, videoDir);
        if (!existsSync(url)) { fail(`missing ${url.pathname}`); continue; }
        const got = codecOf(readFileSync(url));
        files++;
        if (got !== codecs) fail(`${key}.${plate} ${codec}: file says ${got}, scenes.ts says ${codecs}`);
      }
  if (!failed) console.log(`ok   ${files} hero loops in public/hero/video/ match their codecs strings`);
} else console.log('skip hero loop codec check: no public/hero/video/ (the loops are on R2, not in git)');

// The hero loop must never be a <video preload="none"> with <source> children: WebKit (Safari, every iPhone
// browser) does not start that download after play(), and the loop never shows (found live, Dec 15).
{
  const hero = readFileSync(new URL('../src/scripts/hero.ts', import.meta.url), 'utf8').replace(/\/\/.*|\/\*[^]*?\*\//g, '');
  if (/preload\s*=\s*['"]none|createElement\(['"]source/.test(hero)) fail('hero.ts: preload="none" or <source> on the hero loop (breaks Safari)');
  else console.log('ok   hero loop is loaded by src, without preload="none" (Safari)');
}

if (!failed) console.log(`ok   sun.ts matches ${EVENTS.length} published events; boot.js agrees with it at ${n} instants (${bytes} bytes before minifying)`);
process.exit(failed ? 1 : 0);
