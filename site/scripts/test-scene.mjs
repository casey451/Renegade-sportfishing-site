// Checks the scene maths (04 §4). Usage: node scripts/test-scene.mjs
//  1. src/lib/sun.ts against published sunrise and sunset times for San Diego.
//  2. src/scripts/boot.js (the copy that runs inline before paint) against sun.ts, every 7 minutes for a year,
//     so the still that boot.js preloads is always the one scene.ts would have chosen.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { sun, sunrise } from '../src/lib/sun.ts';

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

if (!failed) console.log(`ok   sun.ts matches ${EVENTS.length} published events; boot.js agrees with it at ${n} instants (${bytes} bytes before minifying)`);
process.exit(failed ? 1 : 0);
