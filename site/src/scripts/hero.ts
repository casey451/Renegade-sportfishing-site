// Version 52 (Dec 18): the picture is a loop made from Jimmy's rendering of the remodelled boat, over its own
// first frame (scenes.ts). Where there is no loop (a build without clips, a loop that cannot load or decode) the
// water's shimmer (drift.ts) and the frame's slight rocking (the `sway` effect) move instead, under the same
// pause button; never both. The night lights are off (his lighting is in his picture).
// Hero (04 §3, DESIGN-DECISIONS §2.3 and §4): the still is already painted by the time this runs. This file
// adds, in order and only where allowed: the weather tint, the weather card on the sky (card.ts), the hero loop (or the retired
// moving sea, if SEA_LIVE were switched back on), the gull shadows and the live weather (rain, fog, haze, wind:
// wx.ts, loaded only when the reading calls for it).
// When the scene changes (day into golden hour, the marine layer burning off) the old picture cross-fades
// into the new one: the old poster fades out over the new, and the new loop fades in over the old.
// The still is the poster of the scene's loop (frame 1), so the loop fades in over its own first frame.
// The loop is asked for only after the page has loaded (the poster, the LCP element, is in) and the browser is
// idle; never with reduced motion, Save-Data or a slow link (a play button instead).
// Every step fails to "the still stays"; nothing here can leave the hero broken or empty.
import { clipFor, MEDIA_BASE, PORTRAIT, SMALL, sceneFor, type Clip } from '../data/scenes';
import { GEO, lookFor, matteFor, SEA_LIVE } from '../data/sea';
import { startScene, sunriseText, type Conditions, type Scene } from './scene';
import { showsWx } from '../data/weather';
import type { WxFx } from './wx';
import type { Card } from './card';
import type { Lights } from './lights';
import type { Drift } from './drift';
import type { Sea } from './sea';

/** The one picture the night lights are measured for (src/data/hero-lights.json). NONE since Version 52: Jimmy's
 *  night rendering has his lighting painted in (red wheelhouse, warm galley, the light under the stern), and our
 *  lights were measured on the old boat. If they return over a new night loop: measure it, then name it here. */
const NIGHT: string = '';
const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero) {
  const $ = <T extends HTMLElement>(name: string) => hero.querySelector<T>(`[data-hero-${name}]`)!;
  const media = $('media');
  const sway = $('sway');
  const still = media.querySelector<HTMLImageElement>('img')!;
  const tint = $('tint');
  const button = $<HTMLButtonElement>('pause');
  const readout = $('readout');
  const cardEl = $('card');
  const portrait = matchMedia(PORTRAIT);
  const small = matchMedia(SMALL); // phones take the loop's 1280 x 720 file; nothing else depends on it
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const idle = (run: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1000 }) : setTimeout(run, 200);
  /** After the load event (the poster, the LCP element, is in), then idle: nothing competes with first paint. */
  const afterLoad = (run: () => void) =>
    document.readyState === 'complete' ? idle(run) : addEventListener('load', () => idle(run), { once: true });
  /** Motion is off by default where it costs the visitor: reduced motion, Save-Data, a 2G or 3G link. */
  const quiet = () => reduce.matches || !!net?.saveData || /2g|3g/.test(net?.effectiveType ?? '');
  const stored = () => {
    try {
      return localStorage.heroPaused === '1';
    } catch {
      return false;
    }
  };

  let scene: Scene | undefined;
  let conditions: Conditions | null = null; // the last reading, for the card when its module arrives
  let stillKey = document.documentElement.dataset.still || 'day-clear'; // boot.js chose it before paint
  let clipKey = '';
  const broken = new Set<string>(); // clips that could not load or decode this visit: not asked for again
  let clip: Clip | undefined;
  let video: HTMLVideoElement | undefined;
  let playing = false; // the visitor (or autoplay) wants motion
  let inView = true;
  let stopGulls: (() => void) | undefined;
  // The code-drawn sea (BUILD-PLAN 8a): needs WebGL2, and is not tried again in a session where it could not keep up.
  const lab = hero.dataset.lab !== undefined; // the test page: fixed quality, never gives up, stepped by hand
  let canSea = SEA_LIVE && 'WebGL2RenderingContext' in window;
  try {
    canSea &&= lab || !sessionStorage.seaOff;
  } catch {}
  let sea: Sea | undefined;
  let canvas: HTMLCanvasElement | undefined;
  let seaRun = 0;
  let liveOn = false; // something is moving on screen (the gulls fly only then)
  // Live weather (wx.ts). `fxOn`: the visitor has not said no to motion (quiet(), their own pause, a refused
  // autoplay); it is the loop's `playing` wish kept apart, because rain can fall over a still.
  let wx: WxFx | undefined;
  let wxLoad = false;
  let fxOn = !quiet() && !stored();
  // The weather card on the sky (card.ts, Dec 18): fetched with the first reading that has something to show.
  let card: Card | undefined;
  let cardLoad = false;
  // The Renegade's night lights (lights.ts, Dec 18): fetched when the night picture shows, placed by measured data.
  let lights: Lights | undefined;
  let lightsLoad = false;
  // The water's shimmer and the frame's rocking (drift.ts, Version 52): made after load, run while `fxOn`.
  let drift: Drift | undefined;
  // The lab page can hold the weather still for a capture (`?still`), as reduced motion would.
  const wxLab = lab ? new URLSearchParams(location.search) : undefined;

  /** Pause button: hidden until there is something to pause or play (never a control that does nothing). */
  const show = () => {
    button.hidden = !clip && !canSea && !wx?.moving && !drift;
    const on = clip || canSea ? playing : fxOn;
    button.dataset.state = on ? 'playing' : 'paused';
    button.setAttribute('aria-label', on ? 'Pause motion' : 'Play motion');
  };

  /** One place decides whether anything moves: wanted, on screen, tab visible (08 §6 rule 6). */
  const sync = () => {
    const run = playing && inView && !document.hidden;
    if (video) run ? video.play().catch(() => {}) : video.pause();
    sea?.run(run);
    wx?.motion(fxOn);
    wx?.run(fxOn && inView && !document.hidden);
    lights?.run(fxOn && inView && !document.hidden);
    // the shimmer and the rocking: never under a loop, playing or paused (the loop is the motion then)
    const moving = fxOn && inView && !document.hidden && !video && !clip && !!drift?.ok;
    drift?.run(moving);
    sway.toggleAttribute('data-run', moving);
    if (run && scene?.sunny && !reduce.matches && liveOn) {
      if (!stopGulls) {
        stopGulls = () => {}; // claimed while the module loads
        void import('./gull').then((m) => (stopGulls = stopGulls && m.startGulls(media, () => scene!, portrait)));
      }
    } else if (stopGulls) {
      stopGulls();
      stopGulls = undefined;
    }
  };

  const drop = (v = video) => {
    if (!v) return;
    v.pause();
    v.removeAttribute('src');
    v.replaceChildren();
    v.load(); // lets the browser free the decoder
    v.remove();
    if (v === video) {
      video = undefined;
      lights?.follow(undefined);
    }
  };

  const dropSea = () => {
    seaRun++;
    sea?.stop();
    canvas?.remove();
    sea = canvas = undefined;
    liveOn = false;
  };

  /** The sea could not start or could not keep up: back to the still for the rest of the session, and no button. */
  const noSea = () => {
    dropSea();
    canSea = playing = false;
    try {
      sessionStorage.seaOff = '1';
    } catch {}
    show();
    sync();
  };

  /** Lays the moving sea over the still: the shader, the matte and the still's own pixels, all fetched after first paint. */
  const loadSea = async () => {
    dropSea();
    const run = seaRun;
    const plate = portrait.matches ? 'p' : 'l';
    try {
      if (!still.complete || !still.naturalWidth) await new Promise((ok, no) => ((still.onload = ok), (still.onerror = no)));
      const [{ startSea }, picture, matte] = await Promise.all([
        import('./sea'),
        createImageBitmap(still),
        fetch(matteFor(plate)).then((r) => r.blob()).then(createImageBitmap),
      ]);
      if (run !== seaRun || !playing || !scene) return;
      const c = (canvas = document.createElement('canvas'));
      c.className = 'hero__fill hero__sea';
      c.setAttribute('aria-hidden', 'true');
      media.append(c);
      sea = startSea({
        canvas: c,
        still: picture,
        matte,
        geo: GEO[plate],
        look: lookFor(scene.time, scene.sky),
        fixed: lab ? { scale: Math.min(devicePixelRatio, 2), waves: 16 } : undefined,
        ready() {
          c.classList.add('is-on'); // fades in over the still it was baked from (hero.css)
          liveOn = true;
          sync();
        },
        quit: noSea,
      });
      if (!sea) return noSea();
      if (lab) (window as unknown as { sea: Sea }).sea = sea;
      show();
      sync();
    } catch {
      if (run === seaRun) noSea();
    }
  };

  /** Layers the clip over the still. Shown only once it is really playing; on any failure the still stays. */
  const load = () => {
    // SEA_LIVE is a build-time constant: while it is off the bundler drops the sea, its look table and its chunk.
    if (SEA_LIVE && canSea) return void loadSea();
    if (!clip) return;
    const old = video;
    const v = (video = document.createElement('video'));
    // Attributes as well as properties: older iOS reads the autoplay rules off the markup.
    for (const name of ['muted', 'loop', 'playsinline']) v.setAttribute(name, '');
    v.muted = v.loop = v.playsInline = true;
    // No `preload="none"` and no <source> children (Dec 15): WebKit never starts the download when play() is
    // called on a video that has both, so on Safari and every iPhone browser the loop never appeared. The file
    // is chosen here instead: the first encode this browser says it can play, set as `src`. This element only
    // exists once the loop is wanted, so there is nothing to hold back.
    v.preload = 'auto';
    v.className = 'hero__fill hero__video';
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.disablePictureInPicture = true;
    const key = (v.dataset.key = clipKey);
    const files = clip[small.matches ? 'p' : 'l'].filter((file) => v.canPlayType(file.type));
    let shown = false;
    let watch = 0;
    let stuck = 0;
    /** `refused`: autoplay was not allowed (Low Power Mode, a data saver): leave a play button, not a broken
     *  player. Otherwise no encode could load or decode: drop the clip for this visit, no button. */
    const fail = (refused = false) => {
      clearInterval(watch);
      if (v !== video) return;
      drop(v);
      playing = false;
      if (refused) fxOn = false; // Low Power Mode or a data saver said no to motion: the weather holds still too
      if (!refused) {
        broken.add(key);
        clip = undefined;
        setDrift(); // no loop this visit: the shimmer over the poster instead
      }
      show();
      sync();
    };
    /** Starts the next encode in the list (AV1, then HEVC, then H.264); none left: the still stays. */
    const next = () => {
      clearInterval(watch);
      if (v !== video || shown) return;
      const file = files.shift();
      stuck = 0;
      if (!file) return fail();
      v.src = MEDIA_BASE + file.src;
      // an abort is our own pause or the next encode taking over, not a refusal
      v.play().catch((e: Error) => {
        if (e.name === 'NotAllowedError') fail(true);
        else if (e.name === 'NotSupportedError' && v.src.endsWith(file.src)) next();
      });
      // A browser can say yes to an encode and then never show a frame of it. If two seconds of the loop are
      // in and still nothing has played while it should, move on to the next encode.
      watch = window.setInterval(() => {
        const got = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0;
        if (!shown && !v.paused && !document.hidden && got >= 2 && ++stuck > 2) next();
      }, 2000);
    };
    v.addEventListener('error', () => shown || next()); // this encode could not load or decode
    v.addEventListener(
      'playing',
      () => {
        shown = true;
        clearInterval(watch);
        // 900 ms fade over its own poster; a slower one over the scene it replaces (hero.css)
        if (old && old.dataset.key !== key) v.classList.add('hero__video--cross');
        v.classList.add('is-on');
        liveOn = true;
        lights?.follow(key === NIGHT ? v : undefined);
        if (old) setTimeout(() => drop(old), 2600);
        show();
        sync();
      },
      { once: true },
    );
    media.append(v);
    old?.pause(); // one decoder at a time
    next();
  };

  const setClip = () => {
    let found = canSea ? (['sea'] as const) : scene && clipFor(scene.time, scene.sky, scene.weather?.sea);
    if (found && broken.has(found[0])) found = undefined;
    if (found?.[0] === clipKey) return;
    clipKey = found?.[0] ?? '';
    clip = found?.[1];
    if (!clip && !canSea) {
      drop();
      playing = false;
    } else {
      // Autoplay only when nothing says not to: quiet() or the visitor's own earlier pause.
      playing = !quiet() && !stored();
      if (playing) return load(); // the button appears when the clip plays or is refused
    }
    show();
    sync();
  };

  /** The shimmer: fetched once the page has loaded and is idle, where WebGL is to be had. It starts by itself only
   *  where motion is welcome (`fxOn`); otherwise it waits under the play button. */
  const setDrift = () => {
    if (drift || clip || canSea) return;
    void import('./drift').then((m) => {
      drift = m.startDrift(media, still, lab);
      if (!drift) return;
      if (lab) (window as unknown as { drift: Drift }).drift = drift;
      show();
      // its two pictures arrive a moment later: look again until it can run
      const wait = setInterval(() => drift!.ok && (clearInterval(wait), sync()), 200);
      setTimeout(() => clearInterval(wait), 10000);
    }, () => {});
  };

  /** The readings: the card on the sky; on a phone held sideways, the caption under the picture (hero.css). */
  const fill = (c: Conditions | null) => {
    if (card) card.set(c, scene?.weather, scene!.time);
    else if (!cardLoad && c && [c.tempF, c.windKt, c.swellFt, c.waterF].some(Number.isFinite)) {
      cardLoad = true;
      void import('./card').then((m) => {
        card = m.startCard(cardEl, still, media, portrait, reduce);
        card.set(conditions, scene?.weather, scene!.time);
        if (lab) (window as unknown as { card: Card }).card = card;
      }, () => {});
    }
    const water = Number.isFinite(c?.waterF);
    const swell = Number.isFinite(c?.swellFt);
    if (!water && !swell) return void (readout.hidden = true); // no data, no readout (04 §4)
    const set = (name: string, value: unknown, on = true) => {
      const part = readout.querySelector<HTMLElement>(`[data-r="${name}"]`)!;
      part.hidden = !on;
      part.querySelector('b')!.textContent = String(value);
    };
    set('sunrise', sunriseText());
    set('water', Math.round(c!.waterF!), water);
    set('swell', Math.round(c!.swellFt!), swell);
    set('period', Math.round(c!.periodS!), swell && Number.isFinite(c!.periodS));
    readout.hidden = false;
  };

  /** The live weather: fetched only when this reading shows something (most San Diego days it does not). */
  const setWx = () => {
    const w = scene?.weather;
    if (!scene || !w) return;
    if (wx) wx.set(w, scene.time);
    else if (!wxLoad && (lab || showsWx(w, scene.time))) {
      wxLoad = true;
      void import('./wx').then((m) => {
        tint.classList.remove('is-on');
        wx = m.startWx(media, portrait, !!net?.saveData);
        wx.set(scene!.weather!, scene!.time);
        if (wxLab) (window as unknown as { wx: WxFx }).wx = wx;
        if (wxLab?.has('still')) fxOn = false;
        show();
        sync();
      }, () => scene && scene.theme !== scene.time && ((tint.dataset.scene = scene.theme), tint.classList.add('is-on'))); // no layers: the tint after all
    }
    show();
  };

  /** The night lights: on the night picture only (Jimmy, Dec 18). Fetched the first time it shows. */
  const setLights = () => {
    const on = stillKey === NIGHT;
    if (lights) lights.show(on);
    else if (on && !lightsLoad) {
      lightsLoad = true;
      void import('./lights').then((m) => {
        lights = m.startLights(media, still, portrait);
        if (video?.dataset.key === NIGHT && video.classList.contains('is-on')) lights.follow(video);
        const go = () => lights!.show(stillKey === NIGHT);
        // never before the poster: the lamps come on over a picture that is there
        still.complete && still.naturalWidth ? requestAnimationFrame(go) : still.addEventListener('load', go, { once: true });
        if (lab) (window as unknown as { lights: Lights }).lights = lights;
        sync();
      }, () => {});
    }
  };

  button.addEventListener('click', () => {
    playing = fxOn = !(clip || canSea ? playing : fxOn);
    try {
      playing ? localStorage.removeItem('heroPaused') : (localStorage.heroPaused = '1');
    } catch {}
    if (playing && !video && !sea) load();
    show();
    sync();
  });
  // the sea is drawn to the hero's own size: re-measure when it changes (address bar, rotation, window)
  new ResizeObserver(() => (sea?.fit(), wx?.fit(), card?.fit(), lights?.fit(), drift?.fit())).observe(hero);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  // Back from another page (Safari keeps the page whole, with its video paused): pick the loop up again.
  addEventListener('pageshow', (e) => e.persisted && sync());
  portrait.addEventListener('change', () => (wx?.fit(), card?.fit(), lights?.fit(), drift?.fit(), (video || sea) && load()));
  // reduced motion switched on while the page is open: stop (the visitor can still press play)
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    playing = fxOn = false;
    show();
    sync();
  });

  /** Swaps the poster with a cross-fade: a copy of the old picture stays on top and fades out once the new one is in. */
  const setStill = (key: string) => {
    const picture = still.parentElement!;
    const ghost = !reduce.matches && still.currentSrc ? (picture.cloneNode(true) as HTMLElement) : undefined;
    for (const el of hero.querySelectorAll<HTMLImageElement | HTMLSourceElement>('[data-srcset]'))
      el.srcset = el.dataset.srcset!.replace(/\{s\}/g, key);
    drift?.refresh();
    if (!ghost) return;
    const img = ghost.querySelector('img')!;
    img.removeAttribute('fetchpriority');
    img.classList.add('hero__ghost');
    picture.after(ghost);
    const fade = () => {
      img.classList.add('is-out'); // 1.8 s, hero.css
      setTimeout(() => ghost.remove(), 2000);
    };
    // the browser keeps showing the old picture in `still` until the new one has loaded
    still.addEventListener('load', fade, { once: true });
    still.addEventListener('error', fade, { once: true });
  };

  startScene((next, reading) => {
    scene = next;
    conditions = reading;
    const key = sceneFor(next.time, next.sky, next.weather?.sea);
    // A sky the picture does not show is told by the weather layers (wx.ts: grade, veil, rain). The flat tint
    // is only their stand-in: for a reading they have nothing for, and until they have loaded.
    const shown = key.split('-')[1] === next.sky || next.theme === next.time || !!wx || (!!next.weather && showsWx(next.weather, next.time));
    if (!shown) tint.dataset.scene = next.theme;
    tint.classList.toggle('is-on', !shown);
    if (key !== stillKey) {
      // the sky arrived, or the hour moved on: swap to that scene's poster (the old one stays until the new one
      // is ready); its clip follows in setClip and fades in over it
      stillKey = key;
      document.documentElement.dataset.still = key;
      setStill(key);
      if (sea) still.addEventListener('load', () => sea && load(), { once: true }); // the sea reads the new still
    }
    if (SEA_LIVE) sea?.look(lookFor(next.time, next.sky));
    fill(reading);
    setWx();
    setLights();
    afterLoad(setClip);
    afterLoad(setDrift);
  });
}
