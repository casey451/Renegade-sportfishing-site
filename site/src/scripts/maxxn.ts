// /maxxn/ only (Dec 17): the hat's view switcher and the enlarged-picture dialog. Without this script every
// tile is still a plain link to its full picture (v23: "Preserve the original links as a fallback").
// Dialog: a native <dialog> opened with showModal(), so the browser keeps focus inside it, closes it on Escape
// and puts focus back on the tile that opened it. It is named by its visible title. Close: the button (focused
// first), Escape, or a click on the dimmed page around the picture. The hat's three views can be switched inside
// the dialog as well; the switcher is hidden for every other product (v23: "belongs only to the hat").

interface View { avif: string; webp: string; src: string; alt: string; w: string; h: string; href: string }
// A hat button carries its view in data attributes; a tile's view is read from its own <picture> (no copy in the HTML).
const read = (el: HTMLElement): View => {
  if (el.dataset.avif) return { avif: el.dataset.avif, webp: el.dataset.webp!, src: el.dataset.src!, alt: el.dataset.alt!, w: el.dataset.w!, h: el.dataset.h!, href: el.dataset.href ?? el.dataset.src! };
  const img = el.querySelector('img')!;
  const href = (el as HTMLAnchorElement).href;
  return { avif: el.querySelector('source')!.srcset, webp: img.srcset, src: href, alt: img.alt, w: img.getAttribute('width')!, h: img.getAttribute('height')!, href };
};

const put = (pic: HTMLElement, v: View, sizes: string) => {
  const source = pic.querySelector('source')!;
  const img = pic.querySelector('img')!;
  source.sizes = img.sizes = sizes;
  source.srcset = v.avif;
  img.srcset = v.webp;
  img.src = v.src;
  img.alt = v.alt;
  img.width = +v.w;
  img.height = +v.h;
};
const press = (group: Element, i: number) => group.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));

const hat = document.querySelector<HTMLElement>('[data-hat]');
const views = hat ? [...hat.querySelectorAll<HTMLButtonElement>('[data-view]')].map(read) : [];
let hatAt = 0;
if (hat) {
  const main = hat.querySelector<HTMLAnchorElement>('[data-hat-main]')!;
  hat.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b, i) =>
    b.addEventListener('click', () => {
      hatAt = i;
      put(main, views[i], main.dataset.sizes!);
      main.href = views[i].href;
      press(hat.querySelector('[role=group]')!, i);
    }),
  );
}

const dialog = document.querySelector<HTMLDialogElement>('[data-mxd]');
if (dialog && typeof dialog.showModal === 'function') {
  const title = dialog.querySelector<HTMLElement>('[data-mxd-title]')!;
  const pic = dialog.querySelector<HTMLElement>('[data-mxd-pic]')!;
  const switcher = dialog.querySelector<HTMLElement>('[data-mxd-views]')!;
  const SIZES = '(min-aspect-ratio: 1/1) 90vh, 100vw';

  switcher.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => (put(pic, views[i], SIZES), press(switcher, i))));

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-mx]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const isHat = a.hasAttribute('data-mx-hat');
    title.textContent = a.dataset.name!;
    switcher.hidden = !isHat;
    if (isHat) {
      const i = a.hasAttribute('data-hat-main') ? hatAt : 0;
      put(pic, views[i], SIZES);
      press(switcher, i);
    } else put(pic, read(a), SIZES);
    dialog.showModal();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as Element).closest('[data-mxd-close]')) dialog.close();
  });
}
