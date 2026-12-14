// Inline, last thing inside the hero: runs before first paint. Points the still at the scene boot.js chose
// (the preload it started is reused, so this costs no second download) and shows the promo chip only while
// its date is good. Without JavaScript the <noscript> still shows instead.
(function (s, t, i, e, n) {
  n = s.querySelectorAll('[data-srcset]');
  for (i = 0; (e = n[i++]); ) e.srcset = e.dataset.srcset.replace(/\{t\}/g, t);
  n = s.querySelectorAll('[data-ends]');
  for (i = 0; (e = n[i++]); ) e.hidden = Date.now() > Date.parse(e.dataset.ends);
})(document.currentScript.parentNode, document.documentElement.dataset.time || 'day');
