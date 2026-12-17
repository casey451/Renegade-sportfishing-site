// motion.ts (DESIGN-DECISIONS §4.1): one small module on every page. Budget ≤ 4 KB gzipped (O15).
// Holds: the header sentinel and the phone/tablet menu (08 §1, 05 task 4), and the on-view half of the
// motion kit (05 task 4b): the reveal observer (`w` → `in`), count, the /trips/ swap and the empty
// touchstart listener. What each hook looks like is in src/styles/motion.css; this file only says when.
// No scroll listeners (O18): the solid header is an IntersectionObserver on a sentinel 80px down the page.

const root = document.documentElement;
const header = document.querySelector<HTMLElement>('[data-header]');

if (header) {
  // Header solid state: ink 92% once the sentinel has left the top of the screen.
  const sentinel = document.querySelector('[data-header-sentinel]');
  if (sentinel) new IntersectionObserver(([e]) => header.toggleAttribute('data-solid', !e.isIntersecting)).observe(sentinel);

  // Menu: W3C APG disclosure (08 §1). The menu sits inside the header, so the header row (logo · Book ·
  // Close) stays usable; everything else on the page becomes inert while it is open.
  const button = header.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const menu = button && document.getElementById(button.getAttribute('aria-controls')!);
  if (button && menu) {
    const desktop = matchMedia('(min-width: 64em)');
    let inerted: HTMLElement[] = [];

    const set = (open: boolean, refocus = true) => {
      if (open === menu.classList.contains('is-open')) return;
      button.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      root.classList.toggle('menu-open', open);
      if (open) {
        inerted = [...document.body.children].filter((el): el is HTMLElement => el !== header && !(el as HTMLElement).inert) as HTMLElement[];
        for (const el of inerted) el.inert = true;
        menu.querySelector<HTMLElement>('a')!.focus();
      } else {
        for (const el of inerted) el.inert = false;
        inerted = [];
        if (refocus) button.focus();
      }
    };

    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
    // Choosing anything in the header or the menu closes it, except a link to another page of the site:
    // there the menu stays up until the page leaves, so the new page fades in through it (page-fade) and
    // the old page never flashes back. `pagehide` then closes it, so Back finds it closed.
    header.addEventListener('click', (e) => {
      const a = (e.target as Element).closest('a');
      if (a && (a.origin !== location.origin || a.pathname === location.pathname)) set(false);
    });
    addEventListener('pagehide', () => set(false, false));
    document.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        set(false);
      } else if (e.key === 'Tab') {
        // Keep focus in the header and menu: wrap at both ends instead of leaving for the browser's own UI.
        const items = [...header.querySelectorAll<HTMLElement>('a[href], button')].filter((el) => el.getClientRects().length);
        const first = items[0];
        const last = items[items.length - 1];
        const at = document.activeElement;
        if (e.shiftKey ? at === first || !header.contains(at) : at === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    });
    // The menu does not exist on desktop: if the window grows past 1024px while it is open, close it.
    desktop.addEventListener('change', () => desktop.matches && set(false, false));
  }
}

// More (desktop nav): a native <details>; here it only learns to close (Escape, a click outside, focus leaving).
const more = document.querySelector<HTMLDetailsElement>('[data-more]');
if (more) {
  const shut = (refocus = false) => {
    if (!more.open) return;
    more.open = false;
    if (refocus) more.querySelector('summary')!.focus();
  };
  document.addEventListener('click', (e) => more.contains(e.target as Node) || shut());
  more.addEventListener('keydown', (e) => e.key === 'Escape' && shut(true));
  more.addEventListener('focusout', (e) => e.relatedTarget && !more.contains(e.relatedTarget as Node) && shut());
}

// iOS Safari only shows :active (`press`) if the document has a touch listener (08 §3).
document.addEventListener('touchstart', () => {}, { passive: true });

// Things that keep themselves current with no rebuild (04 §10): the footer year, and anything past its `data-ends`.
for (const el of document.querySelectorAll<HTMLElement>('[data-year]')) el.textContent = '' + new Date().getFullYear();
for (const el of document.querySelectorAll<HTMLElement>('[data-ends]')) if (Date.now() >= Date.parse(el.dataset.ends!)) el.hidden = true;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// swap (/trips/): the panels switch by `:target`, so the page works without this. Here: no scroll jump,
// no history entry per tap, `aria-current` on the active link, and a cross-fade of the panels alone.
const tabs = [...document.querySelectorAll<HTMLAnchorElement>('[data-swap] .toggle a')];
if (tabs[0] && CSS.supports('selector(:has(a))')) {
  const sync = () => {
    const on = tabs.findIndex((a) => document.querySelector(a.hash)?.matches(':target,:has(:target)'));
    tabs.forEach((a, i) => (i === Math.max(on, 0) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  sync();
  addEventListener('hashchange', sync);
  for (const a of tabs)
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (a.hasAttribute('aria-current')) return;
      const y = scrollY;
      const go = () => {
        location.replace(a.hash);
        // The browser's own jump to the panel is still pending here and only a real scroll cancels it: at the very
        // top of the page `scrollTo(0, 0)` is not one, so nudge first (found on /trips/, task 9).
        scrollTo(0, y + 1);
        scrollTo(0, y);
        sync();
      };
      if (still || !document.startViewTransition) return go();
      root.classList.add('swap');
      document.startViewTransition(go).finished.finally(() => root.classList.remove('swap'));
    });
}

if (!still) {
  // count: 0 to the number in the HTML, 900 ms, eased; the box keeps its final width so nothing shifts.
  const count = (el: HTMLElement) => {
    const n = +el.textContent!;
    if (!(n >= 10)) return; // 3 and 2 don't count (O13)
    el.style.minWidth = el.offsetWidth + 'px';
    let t0 = 0;
    const tick = (t: number) => {
      const p = Math.min((t - (t0 ||= t)) / 900, 1);
      const v = '' + Math.round(n * (1 - (1 - p) ** 4));
      if (el.textContent !== v) el.textContent = v;
      if (p < 1) requestAnimationFrame(tick);
      else el.style.minWidth = '';
    };
    tick(0);
  };

  // One observer for every on-view effect. Its first report sorts the page without forcing a layout:
  // anything on or above the screen is left as it is; anything below it (or in a hidden panel) waits (`w`).
  // After that, whatever crosses the line 10% up the screen arrives (`in`), numbered in batch order so
  // rows that come in together step in one after another.
  const io = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const r = e.boundingClientRect;
        if (el.classList.contains('w')) {
          if (!e.isIntersecting) continue;
          el.style.setProperty('--i', '' + Math.min(i++, 7));
          el.classList.replace('w', 'in');
          if (el.hasAttribute('data-count')) count(el);
        } else if (!e.isIntersecting && (r.top >= innerHeight || !(r.width || r.height))) {
          el.classList.add('w');
          continue;
        }
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -10%' },
  );
  for (const el of document.querySelectorAll('[data-rise],[data-row],[data-line],[data-count],[data-settle]')) io.observe(el);
  root.classList.add('m');
}
