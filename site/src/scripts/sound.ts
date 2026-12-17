// The song (Dec 17): "Closer to the Sun" by Slightly Stoopid, at Jimmy's request. Casey states he has the band's
// permission to use it (notes.md, Dec 17). Audio only: no player, one small Music button in the header.
//
// RULES (Casey: "Make it auto start with option to mute"; Fable's design):
//  - Starts by itself where the browser allows it, never before the page's load event. Where the browser refuses
//    sound that nobody asked for (most first visits), it starts at the visitor's first click, tap or key press
//    ON ANYTHING (Casey, Dec 17, 15:47 MST: "have the music start when anyone clicks on anything"): the page, a
//    link, a button, a form field; every page load where the song is not playing and has not been muted this visit.
//    Only the Music button is left out, because it is the toggle. A tap on a link starts it and the next page
//    carries it on (Chrome by itself; Safari at the next tap).
//  - NOTHING is fetched before that: the 2.3 MB file is requested only once a start is really going ahead, so the
//    first screen and every performance budget are untouched. The probe that asks "may I play?" is a tenth
//    of a second of silence held in this file (no request).
//  - The Music button (Header.astro) is on every page: pressed = playing. It satisfies WCAG 1.4.2 (a way to stop
//    audio that runs over 3 seconds) and is near the start of the tab order.
//  - A MUTE LASTS FOR THIS VISIT ONLY (Dec 17, 15:47; sessionStorage, guarded). Until then it was kept for good in
//    localStorage, and one mute while trying the site switched the glow and the tap-to-start off for ever (it
//    happened to Casey). Within the visit a mute holds on every page: no self-start, no start on a tap, no glow;
//    the button plays it again. A new visit (new tab or session) starts fresh. The old permanent flag is deleted
//    on sight and never read.
//  - Full page loads: the position is saved and the next page picks up from there. Chrome lets it carry on by
//    itself; Safari waits for the first tap on the new page, then carries on from the same second. Never from the top.
//  - Plays once per visit, not a loop (v23: Jimmy took a song off once because it got in the way). When it has
//    ended it stays quiet until the button is pressed.
//  - Modest volume (0.32) after a 1.6 s fade-in. Separate from the hero video's pause.
//  - Reduced motion: the song does not start by itself before the visitor has touched anything (someone who asked
//    the page to stay still is not surprised with sound either), but their tap on anything starts it like everyone
//    else's (Dec 17, 15:47: "anyone"), and once started it carries on across pages. Save-Data and 2G/3G do NOT
//    hold it back (Casey, Dec 17).
//  - THE GLOW (Dec 17; Casey 13:11: "That play music box is too intrusive. What about a pulsing glow on the mute
//    icon to start the music", then 15:47: "the volume speaker needs some sort of pulsing glow so it gets people
//    attention"; Fable's design): while the song could play but is not playing (not started or not carried on,
//    not muted this visit, not finished this visit), the Music button is lit: the `glow` effect in motion.css, put
//    on with `data-glow`. The button fills with mustard, a ring radiates from it like sonar and the speaker beats
//    with it, and it does not stop until the song plays or the visitor mutes (the rhythm eases after about 20 s on
//    each page). It goes out the moment a start goes ahead, on a mute and when the song ends, and comes back if a
//    start failed. Reduced motion: the lit button and a still ring, no movement. It adds no words, no element and
//    no request, and it changes neither the button's name nor its pressed state.
//  - The file is fetched whole and played from memory (a blob), so it does not depend on the host answering
//    byte-range requests (Workers static assets do not; Safari wants them for streamed media: 04 §1).

const SRC = '/audio/closer-to-the-sun.v1.m4a';
const SILENT = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='; // 0.1 s of silence
const VOLUME = 0.32;
const OFF = 'rs-music-off'; // sessionStorage: '1' once the visitor has muted, for this visit only
const AT = 'rs-music-at'; // sessionStorage: seconds played, or 'end'

const get = (s: 'local' | 'session', k: string) => { try { return window[`${s}Storage`].getItem(k); } catch { return null; } };
const set = (s: 'local' | 'session', k: string, v: string | null) => { try { v === null ? window[`${s}Storage`].removeItem(k) : window[`${s}Storage`].setItem(k, v); } catch { /* private mode: the choice lasts for this page */ } };

// Before Dec 17, 15:47 a mute was kept for good ('rs-music' in localStorage). It is never read again; clear it out,
// with the retired welcome card's flag.
set('local', 'rs-music', null);
set('local', 'rs-music-cue', null);

const button = document.querySelector<HTMLButtonElement>('[data-sound]');
if (button && typeof Audio === 'function') {
  const audio = new Audio();
  audio.preload = 'none';
  let blob: Promise<string> | undefined;
  let wanted = false; // the visitor (or the auto start) wants it playing
  let ready = false; // the real file is on the element
  let pressedAt = 0;
  let tapped = false; // a tap came while the load-time attempt was still waiting for an answer

  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let asked = false; // the load-time attempt is over, so the button may invite
  let over = false; // muted or played to the end on this page (kept here too: storage can be refused)

  // ---- the glow: the button invites a tap while the song could play but is not playing ----
  const can = () => !over && get('session', OFF) !== '1' && get('session', AT) !== 'end';
  // It pulses for as long as it is on (motion.css); nothing here ever settles it.
  const lit = (on: boolean) => button.toggleAttribute('data-glow', on && asked && !wanted && can());

  const show = (on: boolean) => {
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Mute music' : 'Play music';
    lit(!on);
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
  const start = async (byHand = false, gesture = false) => {
    if (wanted) return;
    wanted = true;
    lit(false); // a start is going ahead: the invitation has been answered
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
      if (byHand) { set('session', OFF, null); over = false; }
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
    if (byHand) { set('session', OFF, '1'); over = true; disarm(); } // muted: no tap starts it again this visit
    show(false);
  };

  // A click, tap or key press on anything starts it, where it could not start by itself: links, buttons and fields
  // included. Nothing is prevented or stopped, so the link still goes and the button still does its job.
  const first = (e: Event) => {
    if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test((e as KeyboardEvent).key)) return;
    if (button.contains(e.target as Node)) return; // the button speaks for itself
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
    wanted ? stop(true) : start(true);
  });
  audio.addEventListener('ended', () => { set('session', AT, 'end'); over = true; wanted = false; show(false); });
  const save = () => ready && !audio.ended && set('session', AT, String(audio.currentTime));
  audio.addEventListener('timeupdate', () => audio.currentTime % 5 < 0.3 && save());
  addEventListener('pagehide', save);

  // Dec 17 (Casey: "The music doesnt start when I tap on anything on the screen"): Save-Data and 2G/3G no longer
  // hold the song back. His phone had data saver on, so taps did nothing. Only a mute (or reduced motion) does now.
  // After load: listen for the first gesture on anything, and try to start; where the browser refuses, the button
  // glows until that gesture comes. Reduced motion: no try before a gesture unless the song is already under way
  // this visit; the button is lit, still, and a tap on anything starts it.
  const auto = !quiet || !!get('session', AT);
  const invite = () => { asked = true; wanted || show(false); };
  const go = () => { arm(); auto ? start().then(invite) : invite(); };
  if (can()) document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}
