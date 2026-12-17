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
//  - No self-start with reduced motion (a visitor who asked the page to stay still is not surprised with sound
//    either); the button still plays it on request. Save-Data and 2G/3G do NOT hold it back (Casey, Dec 17).
//  - THE WELCOME CUE (Dec 17; Casey: "some sort of welcome pop up or something that when you click on starts the
//    music"; Fable's design): on a first visit where the song could not start by itself, a small card drops from
//    the Music button about a second after load: the song's name, "Play Music" and "No Sound". Not modal: it
//    covers no control and traps nobody. "Play Music" goes through `start` below (the one way the song starts).
//    "No Sound" and Escape are the same as muting: remembered, and no later tap starts it. A tap anywhere else
//    still starts the song, as before, and the card closes. It folds away once the first screen has scrolled by.
//    Shown ONCE per visitor (localStorage, and the session as a fallback), never after a mute, never when the
//    song started by itself or has already played. With reduced motion it IS shown, without movement: it asks, it does not surprise.
//  - The file is fetched whole and played from memory (a blob), so it does not depend on the host answering
//    byte-range requests (Workers static assets do not; Safari wants them for streamed media: 04 §1).

const SRC = '/audio/closer-to-the-sun.v1.m4a';
const SILENT = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='; // 0.1 s of silence
const VOLUME = 0.32;
const OFF = 'rs-music'; // localStorage: 'off' once the visitor has muted
const AT = 'rs-music-at'; // sessionStorage: seconds played, or 'end'
const SEEN = 'rs-music-cue'; // localStorage (and sessionStorage): the welcome cue has been shown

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
  let tapped = false; // a tap came while the load-time attempt was still waiting for an answer

  const show = (on: boolean) => {
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Mute music' : 'Play music';
    if (on) closeCue();
  };

  // ---- the welcome cue ----
  const cue = document.querySelector<HTMLElement>('[data-cue]');
  let cueTimer = 0;
  const place = () => {
    if (!cue) return;
    // Measured from where the card really lands (left 0, top 0), so it holds whatever box it is positioned in.
    cue.style.setProperty('--cue-left', '0px');
    cue.style.setProperty('--cue-top', '0px');
    const o = cue.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const left = Math.max(12, Math.min(b.right + 12 - o.width, vw - o.width - 12)); // right edge just past the button, inside the screen
    cue.style.setProperty('--cue-left', `${Math.round(left - o.left)}px`);
    cue.style.setProperty('--cue-top', `${Math.round(b.bottom + 12 - o.top)}px`);
    cue.style.setProperty('--cue-notch', `${Math.round(b.left + b.width / 2 - left - 5)}px`);
  };
  const past = () => scrollY > innerHeight * 0.9 && closeCue();
  // Escape answers the cue only when nothing else is open that Escape belongs to (the menu, More, a dialog).
  const esc = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.menu-open, dialog[open], details[data-more][open]') && noSound();
  function closeCue() {
    clearTimeout(cueTimer);
    if (!cue || cue.hidden) return;
    const had = cue.contains(document.activeElement);
    cue.classList.remove('is-open');
    cue.hidden = true;
    if (had) button.focus(); // focus goes to the control that now speaks for the song
    removeEventListener('resize', place);
    removeEventListener('scroll', past);
    document.removeEventListener('keydown', esc);
  }
  const openCue = () => {
    if (!cue || wanted || get('local', SEEN) || get('session', SEEN) || document.documentElement.classList.contains('menu-open')) return;
    set('local', SEEN, '1');
    set('session', SEEN, '1');
    cue.hidden = false;
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => cue.classList.add('is-open')));
    addEventListener('resize', place);
    addEventListener('scroll', past, { passive: true });
    document.addEventListener('keydown', esc);
  };
  const invite = () => { cueTimer = window.setTimeout(openCue, 900); };
  function noSound() { disarm(); stop(true); closeCue(); }
  cue?.querySelector('[data-cue-play]')?.addEventListener('click', () => { disarm(); closeCue(); start(true); });
  cue?.querySelector('[data-cue-no]')?.addEventListener('click', noSound);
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
  const start = async (byHand = false, gesture = false) => {
    if (wanted) return;
    wanted = true;
    try {
      if (!ready) {
        // 1. Ask with silence. If the browser refuses unasked sound this throws and nothing has been fetched.
        audio.src = SILENT;
        // Some phone browsers (Samsung Internet, Dec 17) never settle a refused play(): the promise just hangs, and
        // while it hung every tap was ignored. A probe that has not answered in time counts as a no.
        await Promise.race([audio.play(), new Promise((_, no) => setTimeout(() => no(new Error('no answer')), byHand || gesture ? 2500 : 700))]);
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
      try { audio.pause(); } catch { /* nothing playing */ }
      show(false);
      if (tapped && !gesture && !byHand) { tapped = false; start(false, true); } // that tap still counts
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
    if (button.contains(e.target as Node) || cue?.contains(e.target as Node)) return; // the button and the cue speak for themselves
    if (wanted) { tapped = true; return; }
    start(false, true);
  };
  // Capture phase on window, so no handler on the page can stop the tap reaching here; pointerup is the event a
  // touch grants permission on in Chromium browsers, touchend in Safari, click and keydown everywhere.
  const EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  const arm = () => EVENTS.forEach((t) => addEventListener(t, first, { passive: true, capture: true }));
  const disarm = () => EVENTS.forEach((t) => removeEventListener(t, first, { capture: true }));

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

  // Dec 17 (Casey: "The music doesnt start when I tap on anything on the screen"): Save-Data and 2G/3G no longer
  // hold the song back. His phone had data saver on, so taps did nothing. Only a mute (or reduced motion) does now.
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fresh = get('local', OFF) !== 'off' && get('session', AT) === null; // never muted, and not yet heard this visit
  const auto = get('local', OFF) !== 'off' && get('session', AT) !== 'end' && !quiet;
  // After load: try to start; where the browser refuses, wait for the first gesture and (first visit) offer the cue.
  // Reduced motion: no self-start and no start on a stray tap, but the cue may ask.
  const go = () => (auto ? (arm(), start().then(() => wanted || (fresh && invite()))) : fresh && invite());
  if (auto || fresh) document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}
