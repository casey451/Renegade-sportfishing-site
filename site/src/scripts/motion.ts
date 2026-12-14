// motion.ts (DESIGN-DECISIONS §4.1): one small module on every page. Budget ≤ 4 KB gzipped (O15).
// Holds so far (05 task 4): the header sentinel and the phone/tablet menu (08 §1).
// The scroll-motion task (05 task 4b) adds the rest here: the html.m gate, the reveal observer, count,
// the /trips/ swap and the empty touchstart listener.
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
    // Choosing anything in the header or the menu (an item, Book, Directions) closes it.
    header.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a')) set(false);
    });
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
