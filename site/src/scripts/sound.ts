// The song (Dec 17): "Closer to the Sun" by Slightly Stoopid, at Jimmy's request. Casey states he has the band's
// permission to use it (notes.md, Dec 17). Audio only: no player, one small Music button in the header.
//
// RULES (Casey: "Make it auto start with option to mute"; Fable's design):
//  - Starts by itself where the browser allows it, never before the page's load event. Where the browser refuses
//    sound that nobody asked for (most first visits), it starts at the visitor's first click, tap or key press.
//  - NOTHING is fetched before that: the 2.3 MB file is requested only once a start is really going ahead, so the
//    first screen and every performance budget are untouched. The probe that asks "may I play?" is a tenth
//    of a second of silence held in this file (no request).
//  - The Music button (Header.astro) is on every page: pressed = playing. It satisfies WCAG 1.4.2 (a way to stop
//    audio that runs over 3 seconds) and is near the start of the tab order. Its choice is remembered across pages
//    and visits (localStorage, guarded). Once someone turns it off it never starts by itself again.
//  - Full page loads: the position is saved and the next page picks up from there. Chrome lets it carry on by
//    itself; Safari waits for the first tap on the new page, then carries on from the same second. Never from the top.
//  - Plays once per visit, not a loop (v23: Jimmy took a song off once because it got in the way). When it has
//    ended it stays quiet until the button is pressed.
//  - Modest volume (0.32) after a 1.6 s fade-in. Separate from the hero video's pause.
//  - No self-start with Save-Data, on 2G/3G, or with reduced motion (a visitor who asked the page to stay still
//    is not surprised with sound either); the button still plays it on request.
//  - The file is fetched whole and played from memory (a blob), so it does not depend on the host answering
//    byte-range requests (Workers static assets do not; Safari wants them for streamed media: 04 §1).

const SRC = '/audio/closer-to-the-sun.v1.m4a';
const SILENT = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='; // 0.1 s of silence
const VOLUME = 0.32;
const OFF = 'rs-music'; // localStorage: 'off' once the visitor has muted
const AT = 'rs-music-at'; // sessionStorage: seconds played, or 'end'

const get = (s: 'local' | 'session', k: string) => { try { return window[`${s}Storage`].getItem(k); } catch { return null; } };
const set = (s: 'local' | 'session', k: string, v: string | null) => { try { v === null ? window[`${s}Storage`].removeItem(k) : window[`${s}Storage`].setItem(k, v); } catch { /* private mode: the choice lasts for this page */ } };

const button = document.querySelector<HTMLButtonElement>('[data-sound]');
if (button && typeof Audio === 'function') {
  const audio = new Audio();
  audio.preload = 'none';
  let blob: Promise<string> | undefined;
  let wanted = false; // the visitor (or the auto start) wants it playing
  let ready = false; // the real file is on the element
  let pressedAt = 0;

  const show = (on: boolean) => {
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Mute music' : 'Play music';
  };
  const fade = () => {
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1600)); // the first frame time can come before t0
      audio.volume = VOLUME * k; // iOS ignores volume: it simply starts at the phone's own level
      if (k < 1 && wanted) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const load = () => (blob ??= fetch(SRC).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)));

  // Start (or carry on). `byHand`: the visitor pressed the button, which also clears an earlier mute.
  const start = async (byHand = false) => {
    if (wanted) return;
    wanted = true;
    try {
      if (!ready) {
        // 1. Ask with silence. If the browser refuses unasked sound this throws and nothing has been fetched.
        audio.src = SILENT;
        await audio.play();
        // 2. Allowed: this element may now play. Fetch the song and put it on.
        const url = await load();
        if (!wanted) return;
        audio.src = url;
        ready = true;
        const at = get('session', AT);
        if (at && at !== 'end') audio.currentTime = +at || 0;
      } else if (audio.ended) audio.currentTime = 0;
      audio.volume = 0;
      await audio.play();
      if (byHand) set('local', OFF, null);
      set('session', AT, String(audio.currentTime));
      show(true);
      fade();
      disarm();
    } catch {
      wanted = false;
      show(false);
    }
  };
  const stop = (byHand = false) => {
    wanted = false;
    audio.pause();
    if (byHand) set('local', OFF, 'off');
    show(false);
  };

  // The first click, tap or key press anywhere starts it, where it could not start by itself.
  const first = (e: Event) => {
    if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test((e as KeyboardEvent).key)) return;
    if (button.contains(e.target as Node)) return; // the button speaks for itself
    start();
  };
  const EVENTS = ['click', 'touchend', 'keydown'] as const;
  const arm = () => EVENTS.forEach((t) => document.addEventListener(t, first, { passive: true }));
  const disarm = () => EVENTS.forEach((t) => document.removeEventListener(t, first));

  button.hidden = false;
  show(false);
  button.addEventListener('click', () => {
    if (performance.now() - pressedAt < 400) return;
    pressedAt = performance.now();
    disarm();
    wanted ? stop(true) : start(true);
  });
  audio.addEventListener('ended', () => { set('session', AT, 'end'); wanted = false; show(false); });
  const save = () => ready && !audio.ended && set('session', AT, String(audio.currentTime));
  audio.addEventListener('timeupdate', () => audio.currentTime % 5 < 0.3 && save());
  addEventListener('pagehide', save);

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const quiet = conn?.saveData || /(^|-)[23]g$/.test(conn?.effectiveType ?? '') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auto = get('local', OFF) !== 'off' && get('session', AT) !== 'end' && !quiet;
  if (auto) {
    const go = () => start().then(() => wanted || arm());
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
  }
}
