// Hero (04 §3, DESIGN-DECISIONS §2.3 and §4): the still is already painted by the time this runs. This file
// adds, in order and only where allowed: the weather tint, the live readout, the video and the gull shadows.
// Every step fails to "the still stays"; nothing here can leave the hero broken or empty.
import { clipFor, MEDIA_BASE, PORTRAIT, type Clip } from '../data/scenes';
import { startScene, sunriseText, type Conditions, type Scene } from './scene';

const hero = document.querySelector<HTMLElement>('[data-hero]');
if (hero) {
  const $ = <T extends HTMLElement>(name: string) => hero.querySelector<T>(`[data-hero-${name}]`)!;
  const media = $('media');
  const tint = $('tint');
  const button = $<HTMLButtonElement>('pause');
  const readout = $('readout');
  const portrait = matchMedia(PORTRAIT);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const idle = (run: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1000 }) : setTimeout(run, 200);
  const stored = () => {
    try {
      return localStorage.heroPaused === '1';
    } catch {
      return false;
    }
  };

  let scene: Scene | undefined;
  let time = document.documentElement.dataset.time;
  let clipKey = '';
  let clip: Clip | undefined;
  let video: HTMLVideoElement | undefined;
  let playing = false; // the visitor (or autoplay) wants motion
  let inView = true;
  let stopGulls: (() => void) | undefined;

  /** Pause button: hidden until there is something to pause or play (never a control that does nothing). */
  const show = () => {
    button.hidden = !clip;
    button.dataset.state = playing ? 'playing' : 'paused';
    button.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  };

  /** One place decides whether anything moves: wanted, on screen, tab visible (08 §6 rule 6). */
  const sync = () => {
    const run = playing && inView && !document.hidden;
    if (video) run ? video.play().catch(() => {}) : video.pause();
    if (run && scene?.sunny && !reduce.matches && video?.classList.contains('is-on')) {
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
    if (v === video) video = undefined;
  };

  /** Layers the clip over the still. Shown only once it is really playing; on any failure the still stays. */
  const load = () => {
    if (!clip) return;
    const old = video;
    const v = (video = document.createElement('video'));
    v.muted = v.loop = v.playsInline = true;
    v.preload = 'none';
    v.className = 'hero__fill hero__video';
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.disablePictureInPicture = true;
    const fail = () => {
      if (v !== video) return;
      drop(v);
      playing = false; // Low Power Mode and data savers refuse autoplay: leave a play button, not a broken player
      show();
      sync();
    };
    for (const file of clip[portrait.matches ? 'p' : 'l']) {
      const source = document.createElement('source');
      source.src = MEDIA_BASE + file.src;
      source.type = file.type;
      v.append(source);
    }
    v.lastElementChild?.addEventListener('error', fail);
    v.addEventListener(
      'playing',
      () => {
        v.classList.add('is-on'); // 900 ms fade, in hero.css
        if (old) setTimeout(() => drop(old), 1000);
        show();
        sync();
      },
      { once: true },
    );
    media.append(v);
    old?.pause(); // one decoder at a time
    v.play().catch((e: Error) => e.name === 'AbortError' || fail()); // an abort is our own pause, not a refusal
  };

  const setClip = () => {
    const found = scene && clipFor(scene.time, scene.sky);
    if (found?.[0] === clipKey) return;
    clipKey = found?.[0] ?? '';
    clip = found?.[1];
    if (!clip) {
      drop();
      playing = false;
    } else {
      // Autoplay only when nothing says not to: reduced motion, Save-Data, a 2G link, or the visitor's own earlier pause.
      playing = !reduce.matches && !net?.saveData && !/2g/.test(net?.effectiveType ?? '') && !stored();
      if (playing) return load(); // the button appears when the clip plays or is refused
    }
    show();
    sync();
  };

  const fill = (c: Conditions | null) => {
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

  button.addEventListener('click', () => {
    playing = !playing;
    try {
      playing ? localStorage.removeItem('heroPaused') : (localStorage.heroPaused = '1');
    } catch {}
    if (playing && !video) load();
    show();
    sync();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  portrait.addEventListener('change', () => video && load());

  startScene((next, conditions) => {
    scene = next;
    // A sky the picture does not show (overcast over a clear still) is told by a tint over the media.
    const [key] = clipFor(next.time, next.sky) ?? [];
    const shown = key === `${next.time}-${next.sky}` || next.theme === next.time;
    if (!shown) tint.dataset.scene = next.theme;
    tint.classList.toggle('is-on', !shown);
    if (next.time !== time) {
      // the hour moved on while the page was open: swap the still (the old one stays until the new one is ready)
      time = next.time;
      for (const el of hero.querySelectorAll<HTMLImageElement | HTMLSourceElement>('[data-srcset]'))
        el.srcset = el.dataset.srcset!.replace(/\{t\}/g, time);
    }
    fill(conditions);
    idle(setClip);
  });
}
