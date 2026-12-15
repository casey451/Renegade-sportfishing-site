// The wake loop on /trips/ (components/WakeBand.astro). The hero's rules (04 §3; hero.ts), for one clip:
// the picture is already there; the loop is fetched only when the band is near, after load; it is set by `src`
// (the first encode this browser can play, then the next if that fails: never <source> with preload="none",
// which Safari and every iPhone browser never load); it plays only on screen in a visible tab; reduced motion,
// Save-Data, a 2G/3G link, a refused autoplay or the visitor's own pause (shared with the hero) leave the still
// and a play button. A clip that cannot load at all leaves the still and no button.
const band = document.querySelector<HTMLElement>('[data-wake]');
const button = band?.querySelector<HTMLButtonElement>('[data-wake-pause]');
if (band && button && band.dataset.wake) {
  const files = JSON.parse(band.dataset.wake) as Record<'p' | 'l', { src: string; type: string }[]>;
  const holder = band.querySelector<HTMLElement>('[data-loop]')!;
  const portrait = matchMedia(band.dataset.portrait!);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const stored = () => {
    try {
      return localStorage.heroPaused === '1';
    } catch {
      return false;
    }
  };
  let playing = !(reduce.matches || net?.saveData || /2g|3g/.test(net?.effectiveType ?? '') || stored());
  let near = false;
  let inView = false;
  let dead = false;
  let video: HTMLVideoElement | undefined;

  const show = () => {
    button.hidden = dead;
    button.dataset.state = playing ? 'playing' : 'paused';
    button.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  };
  const sync = () => {
    if (!video) return;
    playing && inView && !document.hidden ? video.play().catch(() => {}) : video.pause();
  };
  const drop = () => {
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    video = undefined;
  };
  const load = () => {
    drop();
    const v = (video = document.createElement('video'));
    for (const name of ['muted', 'loop', 'playsinline']) v.setAttribute(name, '');
    v.muted = v.loop = v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.disablePictureInPicture = true;
    const list = files[portrait.matches ? 'p' : 'l'].filter((file) => v.canPlayType(file.type));
    let shown = false;
    const next = () => {
      if (v !== video || shown) return;
      const file = list.shift();
      if (!file) {
        drop();
        dead = true;
        playing = false;
        return show();
      }
      v.src = file.src;
      v.play().catch((e: Error) => {
        if (v !== video) return;
        if (e.name === 'NotAllowedError') {
          playing = false; // Low Power Mode, a data saver: a play button, not a broken player
          show();
        } else if (e.name === 'NotSupportedError' && v.src.endsWith(file.src)) next();
      });
    };
    v.addEventListener('error', () => shown || next());
    v.addEventListener(
      'playing',
      () => {
        shown = true;
        v.classList.add('is-on'); // motion.css `loop`
        show();
        sync();
      },
      { once: true },
    );
    holder.append(v);
    next();
  };
  const want = () => playing && near && !video && !dead && load();

  button.addEventListener('click', () => {
    playing = !playing;
    try {
      playing ? localStorage.removeItem('heroPaused') : (localStorage.heroPaused = '1');
    } catch {}
    near = true;
    want();
    show();
    sync();
  });
  // Fetch when the band is within a screen of view; play only while some of it shows.
  new IntersectionObserver(([entry]) => ((near ||= entry.isIntersecting), want()), { rootMargin: '100% 0px' }).observe(band);
  new IntersectionObserver(([entry]) => ((inView = entry.isIntersecting), sync())).observe(band);
  document.addEventListener('visibilitychange', sync);
  addEventListener('pageshow', (e) => e.persisted && sync());
  portrait.addEventListener('change', () => video && load());
  reduce.addEventListener('change', () => reduce.matches && ((playing = false), show(), sync()));
  // Nothing before the page has loaded; then the still shows a play button at once where motion is off.
  const start = () => (playing ? want() : show());
  document.readyState === 'complete' ? start() : addEventListener('load', start, { once: true });
}
