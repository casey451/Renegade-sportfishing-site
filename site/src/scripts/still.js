// Inline, last thing inside the hero (and the scenic band): runs before first paint. Points the still at what
// boot.js chose: {t} the time of day (band plates), {s} the scene poster (hero)
// (the preload it started is reused, so this costs no second download) and shows the promo chip only while
// its date is good. Without JavaScript the <noscript> still shows instead.
(function (s, t, v, i, e, n) {
  n = s.querySelectorAll('[data-srcset]');
  for (i = 0; (e = n[i++]); ) e.srcset = e.dataset.srcset.replace(/\{t\}/g, t).replace(/\{s\}/g, v);
  n = s.querySelectorAll('[data-ends]');
  for (i = 0; (e = n[i++]); ) e.hidden = Date.now() > Date.parse(e.dataset.ends);
})(document.currentScript.parentNode, document.documentElement.dataset.time || 'day', document.documentElement.dataset.still || 'day-clear');
