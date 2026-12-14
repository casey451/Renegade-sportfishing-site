// Gallery lightbox (05 task 8; DESIGN-DECISIONS §2.5, §5). Loaded by Gallery.astro on the first pointer, touch or
// focus inside the gallery, so pages pay nothing until someone reaches for a photo. Budget ≤ 3 KB gzipped (§7).
//
// The <dialog> and its slides are already in the HTML (closed, so its lazy images load nothing). This module:
// - opens it with showModal() (the page behind becomes inert; Tab stays in the dialog), at the tapped photo,
//   with the `zoom` view transition (motion.css): the thumbnail grows into the photo. Reduced motion: at once.
//   No view transitions: the dialog fades in over 150 ms (`.fade`, motion.css).
// - moves between photos by native scroll-snap swipe, the ← → Home End keys and the two arrow buttons;
// - says each photo's caption (its alt text) in a polite live region as it changes;
// - closes on Escape, the Close button, or a click beside the photo, shrinking the photo back into its
//   thumbnail and putting focus on that thumbnail (the one now showing, if the visitor moved on).
const still = matchMedia('(prefers-reduced-motion: reduce)');
const vt = 'startViewTransition' in document;
const root = document.documentElement;

interface G {
  dialog: HTMLDialogElement;
  track: HTMLElement;
  slides: HTMLElement[];
  frames: HTMLAnchorElement[];
  live: HTMLElement;
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  cur: number;
  /** A key or button scroll is under way: the swipe watcher ignores the slides it passes. */
  busy: number;
}
const all = new WeakMap<HTMLElement, G>();
const img = (g: G, i: number) => g.slides[i]?.querySelector('img');
const name = (el: HTMLElement | null | undefined, n = '') => el && (el.style.viewTransitionName = n);

// Fetch a slide's photo now (it is lazy while the dialog is closed).
function warm(g: G, i: number) {
  const im = img(g, i);
  if (im) im.loading = 'eager';
  return im;
}

function zoom(update: () => void, from?: HTMLElement | null, to?: HTMLElement | null) {
  if (still.matches || !vt) return update();
  name(from, 'zoom');
  root.classList.add('zt');
  document
    .startViewTransition(() => {
      name(from);
      update();
      name(to, 'zoom');
    })
    .finished.finally(() => {
      name(to);
      root.classList.remove('zt');
    });
}

function show(g: G, i: number, say: boolean) {
  g.cur = i;
  const n = g.slides.length;
  g.prev.setAttribute('aria-disabled', '' + !i);
  g.next.setAttribute('aria-disabled', '' + (i === n - 1));
  if (say) g.live.textContent = img(g, i)?.alt ?? '';
  warm(g, i + 1);
  warm(g, i - 1);
  // Keep the thumbnail of the photo on screen behind the dialog, so closing shrinks it back to the right place.
  g.frames[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function go(g: G, i: number) {
  i = Math.max(0, Math.min(i, g.slides.length - 1));
  if (i === g.cur) return;
  warm(g, i);
  clearTimeout(g.busy);
  g.busy = setTimeout(() => (g.busy = 0), 1500);
  g.track.scrollTo({ left: g.slides[i].offsetLeft, behavior: still.matches ? 'instant' : 'smooth' });
  show(g, i, true);
}

function close(g: G) {
  if (!g.dialog.open) return;
  const f = g.frames[g.cur];
  zoom(
    () => {
      g.dialog.close();
      f.focus({ preventScroll: true });
    },
    img(g, g.cur),
    f,
  );
}

function setup(el: HTMLElement): G {
  const dialog = el.querySelector('dialog')!;
  const q = <T extends HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const g: G = {
    dialog,
    track: q('[data-track]'),
    slides: [...dialog.querySelectorAll<HTMLElement>('[data-slide]')],
    frames: [...el.querySelectorAll<HTMLAnchorElement>('a[data-i]')],
    live: q('[data-live]'),
    prev: q('[data-prev]'),
    next: q('[data-next]'),
    cur: 0,
    busy: 0,
  };
  all.set(el, g);
  if (!vt) dialog.classList.add('fade');

  // A mouse over a thumbnail, or focus on it, fetches its full photo ahead of the click.
  const ahead = (e: Event) => {
    const a = (e.target as Element).closest<HTMLElement>('a[data-i]');
    if (a && (e as PointerEvent).pointerType !== 'touch') warm(g, +a.dataset.i!);
  };
  el.addEventListener('pointerover', ahead);
  el.addEventListener('focusin', ahead);

  // Swipes: the slide that is mostly on screen is the current one.
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) if (e.isIntersecting && dialog.open && !g.busy) {
        const i = g.slides.indexOf(e.target as HTMLElement);
        if (i !== g.cur) show(g, i, true);
      }
    },
    { root: g.track, threshold: 0.6 },
  );
  for (const s of g.slides) io.observe(s);
  g.track.addEventListener('scrollend', () => {
    clearTimeout(g.busy);
    g.busy = 0;
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close(g);
  });
  dialog.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('[data-prev]')) go(g, g.cur - 1);
    else if (t.closest('[data-next]')) go(g, g.cur + 1);
    else if (t.closest('[data-close]') || !t.closest('img, figcaption, button')) close(g);
  });
  dialog.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: g.cur - 1, ArrowRight: g.cur + 1, Home: 0, End: g.slides.length - 1 }[e.key];
    if (k === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go(g, k);
  });
  return g;
}

export async function open(el: HTMLElement, i: number) {
  const g = all.get(el) ?? setup(el);
  if (g.dialog.open) return;
  const im = warm(g, i)!;
  // Wait (briefly) for the photo, so the zoom lands on a picture rather than an empty box.
  await Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
  zoom(
    () => {
      g.dialog.showModal();
      g.track.scrollLeft = g.slides[i].offsetLeft;
      show(g, i, true);
    },
    g.frames[i],
    im,
  );
}
