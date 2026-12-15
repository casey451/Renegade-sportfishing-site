// Inline, in <head>, before the stylesheet: runs before first paint on every page (04 §3 step 1).
// It works out the time of day in San Diego from the clock alone, sets the theme, and on pages with a
// hero or scenic plate starts the download of that scene's still at once. Minified by Base.astro; the CSP
// hash is written into dist/_headers by integrations/csp-hash.mjs. Keep it under 1 KB.
// The solar maths is a copy of src/lib/sun.ts (scripts/test-scene.mjs checks they agree).
// P: 0, or [portrait media query, portrait srcset, portrait sizes, landscape srcset, landscape sizes], and on the
// hero page also [SCENES, BORROW] from src/data/scenes.ts: then the still is the scene's poster ({s}, sceneFor's
// rule, written to data-still for still.js); the band plates go by the time of day ({t}).
(function (P) {
  var d = document,
    e = d.documentElement,
    D = Math.PI / 180,
    S = Math.sin,
    C = Math.cos,
    n = Date.now() / 864e5 - 10957.5,
    g = (357.528 + 0.9856003 * n) * D,
    l = (280.46 + 0.9856474 * n + 1.915 * S(g) + 0.02 * S(2 * g)) * D,
    o = (23.439 - 4e-7 * n) * D,
    c = Math.asin(S(o) * S(l)),
    h = (280.46061837 + 360.98564736629 * n - 117.161) * D - Math.atan2(C(o) * S(l), C(l)),
    a = Math.asin(S(32.715 * D) * S(c) + C(32.715 * D) * C(c) * C(h)) / D,
    t = a < -6 ? 'night' : a > 10 ? 'day' : S(h) < 0 ? 'dawn' : 'dusk',
    k,
    w,
    i;
  try {
    // the sky from the last page view, if it is under 30 minutes old (scene.ts writes it)
    w = (sessionStorage.sky || '').split('|');
    if (Date.now() - w[1] < 18e5) k = w[0];
  } catch (x) {}
  e.dataset.time = t;
  e.dataset.scene = !k || k == 'clear' || (k == 'overcast' && t == 'night') ? t : k;
  if (P && P[5]) {
    w = (P[6][t] || t) + '-';
    e.dataset.still = w + (P[5].indexOf(w + k) < 0 ? 'clear' : k);
  }
  if (P) {
    i = matchMedia(P[0]).matches ? 1 : 3;
    w = d.createElement('link');
    w.rel = 'preload';
    w.as = 'image';
    w.type = 'image/avif';
    w.fetchPriority = 'high';
    w.imageSrcset = P[i].replace(/\{t\}/g, t).replace(/\{s\}/g, e.dataset.still);
    w.imageSizes = P[i + 1];
    d.head.appendChild(w);
  }
})(__P__);
