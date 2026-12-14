#!/usr/bin/env python3
"""Gallery encoder (05 task 8). Turns one photo into the files the Gallery component asks for.

For each photo it writes, next to each other in OUT_DIR:
  NAME-W.v1.avif / .webp    the whole photo, long edge at most 2000 px (lightbox, desktop grid cells)
  NAME-tW.v1.avif / .webp   a 4:5 crop around the focal point (phone and tablet strip)
The widths follow the same rule as `fullWidths()` / `thumbWidths()` in src/data/gallery.ts: keep the two in step.
Then it prints the entry to paste into src/data/gallery.ts (write the alt text yourself: it is the caption).

Grain and vignette (DESIGN-DECISIONS §2.9) belong to the image pipeline (05 task 11); this only resizes and encodes.
Needs Pillow >= 11.3 (AVIF).
Usage (from site/): python3 scripts/encode_gallery.py PHOTO OUT_DIR [--focal X Y] [--name NAME]
  e.g. python3 scripts/encode_gallery.py ~/jimmy/deck.jpg public/gallery --focal 50 40
"""
import argparse, json, os
from PIL import Image, ImageOps

VERSION = 'v1'
LONG_EDGE = 2000
THUMB_MAX = 1080
AR = 4 / 5


def rnd(x):  # JavaScript's Math.round for positive numbers (Python's round() rounds halves to even)
    return int(x + 0.5)


def full_widths(w, h):
    top = rnd(w * min(LONG_EDGE, max(w, h)) / max(w, h))
    return [x for x in (640, 1280) if x < top] + [top]


def thumb_box(w, h, fx=50, fy=50):
    """Largest 4:5 box inside the photo, centred on the focal point (percent) as far as the edges allow."""
    if w / h > AR:
        cw, ch = rnd(h * AR), h
    else:
        cw, ch = w, rnd(w / AR)
    x = min(max(rnd(w * fx / 100 - cw / 2), 0), w - cw)
    y = min(max(rnd(h * fy / 100 - ch / 2), 0), h - ch)
    return (x, y, x + cw, y + ch)


def thumb_widths(w, h):
    cw = rnd(h * AR) if w / h > AR else w
    top = min(THUMB_MAX, cw)
    return [x for x in (480, 720) if x < top] + [top]


def encode(img, path_base, mark=None):
    if mark: img = mark(img)
    img.save(path_base + '.avif', quality=52, speed=4)
    img.save(path_base + '.webp', quality=76, method=6)


def run(src, out, name, fx=50, fy=50, mark=None):
    img = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    w, h = img.size
    os.makedirs(out, exist_ok=True)
    for fw in full_widths(w, h):
        encode(img.resize((fw, rnd(h * fw / w)), Image.LANCZOS), os.path.join(out, f'{name}-{fw}.{VERSION}'), mark)
    crop = img.crop(thumb_box(w, h, fx, fy))
    for tw in thumb_widths(w, h):
        encode(crop.resize((tw, rnd(tw / AR)), Image.LANCZOS), os.path.join(out, f'{name}-t{tw}.{VERSION}'), mark)
    return {'width': w, 'height': h, 'crop': [fx, fy]}


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('photo'); p.add_argument('out')
    p.add_argument('--focal', nargs=2, type=float, default=[50, 50])
    p.add_argument('--name')
    a = p.parse_args()
    name = a.name or os.path.splitext(os.path.basename(a.photo))[0]
    info = run(a.photo, a.out, name, *a.focal)
    public = os.path.abspath(a.out).split(os.sep + 'public', 1)[-1]
    print(json.dumps({'src': f'{public}/{name}', 'alt': 'WRITE ME', **info}))
