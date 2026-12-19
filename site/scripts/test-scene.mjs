// Checks the scene maths (04 §4). Usage: node scripts/test-scene.mjs
//  1. src/lib/sun.ts against published sunrise and sunset times for San Diego.
//  2. src/scripts/boot.js (the copy that runs inline before paint) against sun.ts, every 7 minutes for a year,
//     so the still that boot.js preloads is always the one scene.ts would have chosen.
//  3. boot.js's hero poster (data-still) against sceneFor() in src/data/scenes.ts, for every time and sky.
//  3b. The weather map (src/data/weather.ts): every named reading lands on its condition, the sea-state and wind
//     thresholds, which picture each time and sky borrows, and that every poster the data names is on disk.
//  4. If the hero loops are present locally (public/hero/video/), every file named in scenes.ts exists and
//     its `codecs` string matches the file's own av1C / hvcC / avcC box (the strings ffprobe's fields give).
//  5. Scenery (src/data/photos.ts): every band plate (view × time × shape × width), the wake's posters and the closing pictures are on
//     disk and carry the "generated" label; the wake loop's files match their codecs strings when present; wake.ts
//     keeps the Safari rule.
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { sun, sunrise } from '../src/lib/sun.ts';
import { CODECS, LOOPS, PORTRAIT, clipDir, clipVersion, PICTURES, SCENES, SEA_CLIPS, STILLS, STILL_TABLE, STILL_VERSION, baseFor, sceneFor } from '../src/data/scenes.ts';
import { CLOSERS, PICS, SEA, VIEWS, WAKE, closeSet, picSet, seaSet, wakeFiles, wakeSet } from '../src/data/photos.ts';
import { PRESETS, T, seaOf, showsWx, weatherOf, wxOf } from '../src/data/weather.ts';

let failed = false;
/** A media query that can never match (`not all`): Version 52 has no 9:16 plate. */
const matchMediaNever = (q) => q !== 'not all';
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
  const P = JSON.stringify(['(orientation: portrait)', '/hero/{s}-p', '', '/hero/{s}-l', '', STILL_TABLE]);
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

// 3b. the weather map
{
  const start = failed;
  const eq = (got, want, what) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };
  // each named reading → [condition, theme sky, wind, sea, Santa Ana]
  const WANT = {
    clear: ['clear', 'clear', 'light', 'calm', false], partly: ['partly', 'clear', 'light', 'calm', false],
    overcast: ['overcast', 'overcast', 'light', 'calm', false], mist: ['mist', 'overcast', 'light', 'calm', false],
    fog: ['fog', 'fog', 'light', 'calm', false], 'fog-dense': ['fog', 'fog', 'light', 'calm', false],
    drizzle: ['drizzle', 'overcast', 'light', 'calm', false], 'rain-light': ['rain-light', 'overcast', 'light', 'calm', false],
    rain: ['rain', 'storm', 'breezy', 'moderate', false], 'rain-heavy': ['rain-heavy', 'storm', 'windy', 'choppy', false],
    thunder: ['thunder', 'storm', 'windy', 'choppy', false], windy: ['clear', 'clear', 'windy', 'choppy', false],
    'santa-ana': ['clear', 'clear', 'windy', 'moderate', true], haze: ['haze', 'clear', 'light', 'calm', false],
    smoke: ['smoke', 'clear', 'light', 'calm', false], 'sea-moderate': ['clear', 'clear', 'breezy', 'moderate', false],
    'sea-choppy': ['partly', 'clear', 'windy', 'choppy', false],
  };
  for (const name of new Set([...Object.keys(PRESETS), ...Object.keys(WANT)])) {
    if (!PRESETS[name] || !WANT[name]) { fail(`weather preset ${name} is missing from PRESETS or from this test`); continue; }
    const w = weatherOf(PRESETS[name]);
    eq([w.wx, w.sky, w.wind, w.sea, w.santaAna], WANT[name], `preset ${name}`);
  }
  // no reading at all, and an old reading with only a sky: clear and calm, or that sky
  eq(weatherOf(null).wx, 'clear', 'no reading');
  eq([wxOf({ sky: 'storm' }), wxOf({ sky: 'fog' }), wxOf({ sky: 'overcast' })], ['rain', 'fog', 'overcast'], 'sky-only reading');
  // worst first: thunder over rain over smoke over fog over cloud
  eq(wxOf({ thunder: true, precip: 'heavy', obsc: 'fog' }), 'thunder', 'order');
  eq(wxOf({ precip: 'drizzle', obsc: 'fog', visMi: 0.5 }), 'drizzle', 'order');
  eq(wxOf({ visMi: 0.9, cloud: 0 }), 'fog', 'fog by visibility alone');
  eq(wxOf({ visMi: 6, cloud: 0 }), 'haze', 'haze by visibility alone');
  eq(wxOf({ visMi: 6, cloud: 4, obsc: 'mist' }), 'overcast', 'thin mist under cloud is just overcast');
  eq(weatherOf({ thunder: true }).rain, undefined, 'a dry thunderstorm has no rain');
  // sea state, just under and at each line
  eq(seaOf({ windKt: T.seaModerateKt - 1, swellFt: T.seaModerateFt - 0.1 }), 'calm', 'sea');
  eq(seaOf({ windKt: T.seaModerateKt }), 'moderate', 'sea');
  eq(seaOf({ swellFt: T.seaModerateFt, periodS: 14 }), 'moderate', 'sea');
  eq(seaOf({ windKt: T.seaChoppyKt }), 'choppy', 'sea');
  eq(seaOf({ windKt: 5, gustKt: T.seaChoppyGustKt }), 'choppy', 'sea');
  eq(seaOf({ swellFt: T.seaSteepFt, periodS: T.seaSteepS }), 'choppy', 'steep sea');
  eq(seaOf({ swellFt: T.seaSteepFt, periodS: 15 }), 'moderate', 'a long 5 ft swell is not chop');
  // Santa Ana needs all three: off the land, dry, and blowing
  eq(weatherOf({ cloud: 0, windKt: 12, windDeg: 60, humidity: 60 }).santaAna, false, 'santa ana: humid');
  eq(weatherOf({ cloud: 0, windKt: 12, windDeg: 280, humidity: 10 }).santaAna, false, 'santa ana: onshore');
  eq(weatherOf({ cloud: 0, windKt: 3, windDeg: 60, humidity: 10 }).santaAna, false, 'santa ana: no wind');
  // which reading shows anything over the picture
  const shows = (name, time) => showsWx(weatherOf(PRESETS[name]), time);
  eq([shows('clear', 'day'), shows('overcast', 'day'), shows('overcast', 'dusk'), shows('clear', 'night'), shows('windy', 'night'), shows('overcast', 'night')], [false, false, false, false, false, false], 'plain days and nights load no effects');
  eq([shows('partly', 'day'), shows('windy', 'day'), shows('santa-ana', 'day'), shows('fog', 'night'), shows('drizzle', 'dawn')], [true, true, true, true, true], 'weather loads the effects');
  // the picture each time and sky takes
  // v54 (Dec 18, night): six photoreal scenes made from Jimmy's starboard renderings; dawn has its own picture,
  // a grey dawn or dusk the day's grey loop, a night under cloud, fog or rain the grey night
  const PIC = {
    day: ['day-clear', 'day-overcast', 'day-overcast', 'day-overcast'],
    dusk: ['dusk-clear', 'day-overcast', 'day-overcast', 'day-overcast'],
    dawn: ['dawn-clear', 'day-overcast', 'day-overcast', 'day-overcast'],
    night: ['night-clear', 'night-overcast', 'night-overcast', 'night-overcast'],
  };
  for (const [time, want] of Object.entries(PIC))
    eq(['clear', 'overcast', 'fog', 'storm'].map((sky) => baseFor(time, sky)), want, `pictures at ${time}`);
  // sea-state loops: only for scenes that exist, and the calm picture when there is none
  for (const [key, list] of Object.entries(SEA_CLIPS)) {
    if (!SCENES.includes(key)) fail(`SEA_CLIPS names ${key}, which is not a scene`);
    for (const sea of list) if (!['moderate', 'choppy'].includes(sea)) fail(`SEA_CLIPS.${key}: ${sea} is not a sea state`);
  }
  for (const sea of ['calm', 'moderate', 'choppy']) {
    const key = sceneFor('day', 'clear', sea);
    if (!PICTURES.includes(key)) fail(`sceneFor(day, clear, ${sea}) = ${key}, which has no picture`);
  }
  // every poster the data names is in public/hero/
  let posters = 0;
  for (const key of PICTURES)
    for (const [plate, still] of Object.entries(STILLS))
      for (const format of ['avif', 'webp'])
        for (const w of still[format]) {
          posters++;
          const file = new URL(`../public/hero/${key}-${plate}${w}.${STILL_VERSION}.${format}`, import.meta.url);
          if (!existsSync(file)) fail(`missing poster ${file.pathname}`);
        }
  // Version 52 (Dec 18): the remodelled boat. Pictures are v52 or later, loops v52 or later; nothing older (the boat
  // as she was) may be named again. One 16:9 plate: Jimmy's renderings are never cropped into a 9:16 file.
  if (!(Number(STILL_VERSION.slice(1)) >= 52)) fail(`STILL_VERSION ${STILL_VERSION}: the pictures of the remodelled boat start at v52`);
  for (const key of PICTURES) if (!(Number(clipVersion(key).slice(1)) >= 54)) fail(`${key}: loop version ${clipVersion(key)}: the photoreal loops start at v54 (v52 and the old boat's are retired)`);
  if (Object.keys(STILLS).join() !== 'l' || matchMediaNever(PORTRAIT)) fail('scenes.ts: Version 52 has one 16:9 plate (STILLS.l) and PORTRAIT must never match');
  for (const name of ['wx-boat-l.v2.webp', 'wx-boat-l.v4.webp', 'water-l.v52.webp', 'wx-noise.v1.webp'])
    if (!existsSync(new URL(`../public/hero/${name}`, import.meta.url))) fail(`missing public/hero/${name} (python3 -I scripts/v52/make_v52.py --only masks)`);
  // the effects: nothing animates outside the no-preference block, and the lightning stays under 3 flashes a second
  const css = readFileSync(new URL('../src/styles/wx.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  if (/animation/.test(css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)')))) fail('wx.css: an animation outside prefers-reduced-motion: no-preference');
  const wx = readFileSync(new URL('../src/scripts/wx.ts', import.meta.url), 'utf8');
  const gap = Number(/flashTimer = window\.setTimeout\([^]*?\}, (\d+) \+/.exec(wx)?.[1]);
  if (!(gap >= 2000)) fail(`wx.ts: lightning must wait at least 2 s between flashes (found ${gap})`);
  if (!failed && !start) console.log(`ok   weather map: ${Object.keys(WANT).length} readings, thresholds, pictures for every time and sky, ${posters} posters on disk`);
}

// 4. the loops' codec strings, read from the files themselves
const videoDir = new URL('../public/hero/video/', import.meta.url);
if (!LOOPS) console.log('skip hero loop codec check: the hero loops are switched off (scenes.ts LOOPS)');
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
  for (const key of LOOPS ? PICTURES : [])
    for (const [plate, list] of Object.entries(CODECS))
      for (const [codec, codecs] of list) {
        const url = new URL(`${clipDir(key)}${key}.${plate}.${clipVersion(key)}.${codec}.mp4`, videoDir);
        if (!existsSync(url)) { fail(`missing ${url.pathname}`); continue; }
        const got = codecOf(readFileSync(url));
        files++;
        if (got !== codecs) fail(`${key}.${plate} ${codec}: file says ${got}, scenes.ts says ${codecs}`);
      }
  if (!failed && LOOPS) console.log(`ok   ${files} hero loops in public/hero/video/ match their codecs strings`);
  // 5. the wake loop (scenery), in its own folder
  const wake = ['l', 'p'].flatMap((plate) => wakeFiles(plate, './').map((file) => [file, new URL(file.src, videoDir)]));
  if (wake.every(([, url]) => existsSync(url))) {
    for (const [file, url] of wake) {
      const got = codecOf(readFileSync(url));
      if (!file.type.includes(`"${got}"`)) fail(`${file.src}: file says ${got}, photos.ts says ${file.type}`);
    }
    if (!failed) console.log(`ok   ${wake.length} wake loops in public/hero/video/${WAKE.dir} match their codecs strings`);
  } else console.log(`skip wake loop codec check: not all of public/hero/video/${WAKE.dir} is here`);
} else console.log('skip hero loop codec check: no public/hero/video/ (the loops are on R2, not in git)');

// 5. Scenery plates and the wake's posters: on disk, and labelled as generated inside the file.
{
  const pub = new URL('../public', import.meta.url).pathname;
  const names = [
    ...Object.keys(VIEWS).flatMap((view) => ['dawn', 'day', 'dusk', 'night'].flatMap((time) => ['p', 'l'].flatMap((plate) => ['avif', 'webp'].map((f) => seaSet(view, plate, f, time))))),
    ...['p', 'l'].flatMap((plate) => ['avif', 'webp'].map((f) => wakeSet(plate, f))),
    ...Object.keys(CLOSERS).flatMap((name) => ['p', 'l'].flatMap((plate) => ['avif', 'webp'].map((f) => closeSet(name, plate, f)))),
  ].flatMap((set) => set.split(', ').map((entry) => entry.split(' ')[0]));
  let n = 0;
  for (const name of names) {
    if (!existsSync(pub + name)) { fail(`missing ${name}`); continue; }
    n++;
    if (!readFileSync(pub + name).includes('trainedAlgorithmicMedia')) fail(`${name} has no "generated" label (encode-images.py --ai)`);
  }
  if ([...Object.values(VIEWS), ...Object.values(CLOSERS)].some((v) => v.made !== 'ai') || WAKE.made !== 'ai' || !SEA.p) fail('photos.ts: scenery must be marked made: ai');
  // the boat's outside (Version 52): Jimmy's four renderings, on disk, each marked a rendering
  for (const name of ['boatDay', 'boatPort', 'boatNight', 'boatNightPort']) {
    const p = PICS[name];
    if (!p || !p.rendering || p.dir !== '/v52/') { fail(`photos.ts: PICS.${name} must be a Version 52 rendering (rendering: true, dir /v52/)`); continue; }
    for (const f of ['avif', 'webp']) for (const entry of picSet(p, f).split(', ')) if (!existsSync(pub + entry.split(' ')[0])) fail(`missing ${entry.split(' ')[0]} (python3 -I scripts/v52/make_v52.py --only pics)`);
  }
  if (Object.values(PICS).some((p) => p.made !== 'supplied')) fail('photos.ts: PICS holds only Jimmy\'s supplied pictures');
  if (!failed) console.log(`ok   ${n} scenery plates, wake posters and closing pictures on disk, each labelled as generated; Jimmy's four Version 52 renderings on disk`);
  const wake = readFileSync(new URL('../src/scripts/wake.ts', import.meta.url), 'utf8').replace(/\/\/.*|\/\*[^]*?\*\//g, '');
  if (/preload\s*=\s*['"]none|createElement\(['"]source/.test(wake)) fail('wake.ts: preload="none" or <source> on the wake loop (breaks Safari)');
}

// The weather card (Dec 18) is placed by where the sky is free in each picture: every picture needs its measure.
{
  const sky = JSON.parse(readFileSync(new URL('../src/data/hero-sky.json', import.meta.url), 'utf8'));
  let bad = 0;
  for (const plate of Object.keys(STILLS))
    for (const key of PICTURES) {
      const f = sky[plate]?.[key];
      const steps = (a) => Array.isArray(a) && a.length > 0 && a.every(([x, y]) => x >= 0 && x <= 1 && y > 0.05 && y < 0.66);
      if (!f || !steps(f.left) || !steps(f.right)) { fail(`src/data/hero-sky.json has no measure for ${key} (${plate}): python3 -I scripts/hero/sky-bounds.py`); bad++; }
    }
  if (!bad) console.log(`ok   hero-sky.json: free sky measured for ${PICTURES.length} pictures`);
}

// The water's shimmer and the frame's rocking (Version 52): they move only where motion is allowed, and only water.
{
  const motion = readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  const before = motion.slice(0, motion.indexOf('@media (prefers-reduced-motion: no-preference)'));
  if (!/sway-roll/.test(motion) || /sway/.test(before)) fail('motion.css: the sway effect must be inside prefers-reduced-motion: no-preference');
  const heroCss = readFileSync(new URL('../src/styles/hero.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  if (/@keyframes|animation:/.test(heroCss)) fail('hero.css: no animation here; the frame\'s rocking is the sway effect in motion.css');
  const heroTs = readFileSync(new URL('../src/scripts/hero.ts', import.meta.url), 'utf8');
  if (!/const NIGHT: string = '';/.test(heroTs)) fail('hero.ts: the night lights are off since Version 52 (NIGHT must be empty): Jimmy\'s night rendering has its lighting painted in');
  else console.log('ok   sway moves only where motion is allowed; the night lights are off (Jimmy\'s night rendering carries its own)');
}

// DORMANT since Version 52: the night lights are off (hero.ts NIGHT). The checks below keep their data whole for
// the day they return over a new night loop.
// The night lights (Dec 18; Jimmy: stern underwater lights, a lit galley, a red wheelhouse) are placed by where
// the panes and the stern are in the night loop, frame by frame: the measure must be there, whole, and as long as
// the loop. Their colour may move only where motion is allowed.
{
  const lights = JSON.parse(readFileSync(new URL('../src/data/hero-lights.json', import.meta.url), 'utf8'));
  let bad = 0;
  const inPlate = (p) => Array.isArray(p) && p.length === 2 && p.every((v) => v > 0 && v < 1);
  for (const plate of ['p', 'l']) {
    const m = lights[plate];
    const why =
      !m ? 'no measure'
      : m.wheel?.length !== 3 || m.galley?.length !== 3 || ![...m.wheel, ...m.galley].every((q) => q.length >= 4 && q.every(inPlate)) ? 'the three wheelhouse panes and three galley windows'
      : !inPlate(m.stern) || !inPlate(m.keel) || !(m.hull > 0.3 && m.hull < 1) ? 'the stern, the waterline or the hull length'
      : m.pose?.length !== Math.ceil(m.frames / m.step) || !m.pose.every((t) => t.length === 6 && Math.abs(t[0] - 1) < 0.1 && Math.abs(t[3] - 1) < 0.1 && Math.abs(t[4]) < 0.1 && Math.abs(t[5]) < 0.1) ? 'the pose of every measured frame'
      : '';
    if (why) { fail(`src/data/hero-lights.json (${plate}): ${why}: python3 -I scripts/hero/night-lights.py`); bad++; continue; }
    const file = new URL(`../public/hero/video/${clipDir('night-clear')}night-clear.${plate}.${clipVersion('night-clear')}.h264.mp4`, import.meta.url);
    // the length is held against the night loop only while the lights are on: the dormant data was measured on the
    // old boat's loop, and the Version 52 night loop (171 frames) needs its own measure before they may return
    const lightsOn = !/const NIGHT: string = '';/.test(readFileSync(new URL('../src/scripts/hero.ts', import.meta.url), 'utf8'));
    if (LOOPS && lightsOn && existsSync(file)) {
      let frames = 0;
      try { frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', file.pathname]).toString().trim()); } catch {} // no ffprobe: the length is not checked
      if (frames && frames !== m.frames) { fail(`src/data/hero-lights.json (${plate}) was measured on a loop of ${m.frames} frames; the night loop has ${frames}: python3 -I scripts/hero/night-lights.py`); bad++; }
    }
  }
  const css = readFileSync(new URL('../src/styles/lights.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  if (/animation|@keyframes/.test(css)) { fail('lights.css: no animation here; the stern lights\' colour is the stern-lights effect in motion.css, inside prefers-reduced-motion: no-preference'); bad++; }
  const motion = readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  if (!/stern-hue/.test(motion) || /stern-hue/.test(motion.slice(0, motion.indexOf('@media (prefers-reduced-motion: no-preference)')))) { fail('motion.css: the stern-lights effect must be inside prefers-reduced-motion: no-preference'); bad++; }
  if (!bad) console.log('ok   hero-lights.json: wheelhouse, galley and stern measured through the night loop, both plates; the colour moves only where motion is allowed');
}

// The hero loop must never be a <video preload="none"> with <source> children: WebKit (Safari, every iPhone
// browser) does not start that download after play(), and the loop never shows (found live, Dec 15).
{
  const hero = readFileSync(new URL('../src/scripts/hero.ts', import.meta.url), 'utf8').replace(/\/\/.*|\/\*[^]*?\*\//g, '');
  if (/preload\s*=\s*['"]none|createElement\(['"]source/.test(hero)) fail('hero.ts: preload="none" or <source> on the hero loop (breaks Safari)');
  else console.log('ok   hero loop is loaded by src, without preload="none" (Safari)');
}

if (!failed) console.log(`ok   sun.ts matches ${EVENTS.length} published events; boot.js agrees with it at ${n} instants (${bytes} bytes before minifying)`);
process.exit(failed ? 1 : 0);
