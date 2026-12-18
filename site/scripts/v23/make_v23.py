#!/usr/bin/env python3
"""Jimmy's real pictures and logos (Version 23 handoff, Dec 17 2026) -> the files the site serves.

Originals: ../art/v23/ (the 37 files exactly as supplied, with manifest.csv and SHA256SUMS; never edited).
Rules (Casey, Dec 17; v23 guide "Image and identity rules"): a derivative is the original SCALED IN PROPORTION
and nothing else. No crop, no grain, no vignette, no retouching, no generated pixels. Everything here goes
through encode-images.py --plain with no --crop.

The one operation that is not a plain resize, and why: the three logos are supplied on a solid black field
(opaque files). The site is midnight navy, so a black box would show around them. `key_black` turns that black
field into transparency: alpha = the brightest channel, colour = pixel / alpha. Laid back over black it gives
the supplied picture again to within rounding (the script checks this and stops if any pixel differs by more
than 2 of 255). No lettering, bird or line is redrawn or moved.

Writes (from site/):  python3 -I scripts/v23/make_v23.py [--only NAME,NAME]
  public/v23/{name}-{width}.v1.{avif,webp}     pictures, product tiles and enlarged views
  public/v51/{name}-{width}.v1.{avif,webp}     the Version 51 pictures (Dec 18): the drone, Captain Johnny
  public/brand/{logo,logo-full,maxxn,bird}-…   logos
  public/favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png   the supplied bird on the site's ink
  public/og/share.v2.jpg                        1200 x 630 share card: the full official logo on ink
Needs numpy and Pillow (with AVIF).
"""
import argparse
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(os.path.dirname(SITE), 'art', 'v23')
SRC51 = os.path.join(os.path.dirname(SITE), 'art', 'v51')
PUB = os.path.join(SITE, 'public')
ENC = os.path.join(SITE, 'scripts', 'encode-images.py')
INK = (7, 17, 28)

# name: (original, widths, AVIF budget in KB for the widest, WebP budget)
# The exterior boat rendering (boat.webp) is NOT made: it is on no page (Casey, Dec 17: "Dont use this. Use the
# images we made."). The boat's outside is our own picture, scripts/boat/make_boat.py. The original stays in art/v23/.
PICTURES = {
    'galley': ('galley.webp', [600, 900, 1132], 110, 170),
    'bunks': ('interior.webp', [720, 1080, 1536], 110, 180),
    'jimmy': ('owner.webp', [480, 800, 1206], 110, 170),
    'fred': ('fred.webp', [480, 900], 100, 150),
    'jason': ('jason.jpeg', [480, 800, 1206], 110, 170),
    'family-1970s': ('family-1970s.webp', [600, 900, 1206], 90, 130),
}
# Version 51 (Dec 18, packet/13-v51-changes.md): Jimmy's two new pictures, from ../art/v51/, by the same rule: a
# plain resize in proportion and nothing else. Written to public/v51/.
# His new exterior rendering (renegade-offshore-antennas.webp) is NOT made: Casey kept our own boat (Dec 18: "Keep
# our video"), and it is a different boat from the one in the hero, so it stays in the archive like boat.webp.
PICTURES_V51 = {
    'drone': ('drone-scouting.webp', [600, 900], 70, 100),
    'johnny': ('captain-johnny.webp', [480, 945], 100, 150),
}
# MAXXN: 17 tiles. Tile widths, then the enlarged view at the original's own width (capped by its size).
PRODUCTS = {
    'hat-front': 'maxxn-black-front.webp', 'hat-side': 'maxxn-black-side.webp', 'hat-both': 'maxxn-black-both.webp',
    'windbreaker': 'maxxn-windbreaker.webp', 'socks': 'maxxn-crew-socks.webp',
    'pack-front': 'pack-front.jpeg', 'pack-side': 'pack-side.jpeg', 'pack-back': 'pack-back.jpeg',
    'last-call': 'last-call.jpeg', 'stealing-beer': 'stealing-beer.jpeg', 'desert-to-deep-water': 'desert-to-deep-water.jpeg',
    'baja-dweller': 'baja-dweller.webp', 'lay-days': 'lay-days.webp', 'watering-hole': 'watering-hole.jpeg',
    'gear-bag': 'shirt1.webp', 'hoodie': 'shirt5.webp', 'boys-are-back': 'shirt2.webp', 'coastal-tee': 'shirt3.webp', 'sink-em': 'shirt4.webp',
}
PRODUCT_WIDTHS = [400, 720, 1200]  # 1200 is skipped where the original is narrower; its own width is added instead
LOGOS = {  # name: (original, widths)
    'logo': ('renegade-lockup.webp', [200, 400]),          # compact: header
    'logo-full': ('renegade-official.webp', [440, 880]),   # full mark with the faith line: footer, share card
    'maxxn': ('maxxn-official.webp', [480, 960]),
}


def encode(path, out, name, widths, budget=None, webp=None, version='v1'):
    cmd = [sys.executable, '-I', ENC, path, out, '--name', name, '--version', version, '--sizes', ','.join(map(str, widths)), '--plain', '--scale-budget']
    if budget:
        cmd += ['--budget-kb', str(budget)]
    if webp:
        cmd += ['--webp-budget-kb', str(webp)]
    subprocess.run(cmd, check=True)


def key_black(path):
    """Black field -> transparency (see the note at the top). Returns an RGBA image; checks it against the original."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float64)
    alpha = a.max(axis=2)
    rgb = np.where(alpha[..., None] > 0, a * 255 / np.maximum(alpha[..., None], 1), 0)
    out = np.dstack([np.clip(np.rint(rgb), 0, 255), alpha]).astype(np.uint8)
    back = out[..., :3].astype(np.float64) * out[..., 3:4] / 255  # laid over black again
    worst = np.abs(back - a).max()
    if worst > 2:
        sys.exit(f'{path}: keyed logo differs from the original by {worst:.1f}/255')
    return Image.fromarray(out, 'RGBA')


def contain(img, box):
    """Scaled in proportion to fit inside box."""
    s = min(box[0] / img.width, box[1] / img.height)
    return img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)


def on_ink(img, size, box):
    canvas = Image.new('RGBA', size, INK + (255,))
    small = contain(img, box)
    canvas.alpha_composite(small, ((size[0] - small.width) // 2, (size[1] - small.height) // 2))
    return canvas.convert('RGB')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--only', help='comma-separated names (pictures, products, logos, "icons", "share")')
    a = p.parse_args()
    only = set(a.only.split(',')) if a.only else None
    want = lambda n: not only or n in only
    v23 = os.path.join(PUB, 'v23')
    brand = os.path.join(PUB, 'brand')

    for name, (file, widths, budget, webp) in PICTURES.items():
        if want(name):
            encode(os.path.join(SRC, file), v23, name, widths, budget, webp)
    for name, (file, widths, budget, webp) in PICTURES_V51.items():
        if want(name):
            encode(os.path.join(SRC51, file), os.path.join(PUB, 'v51'), name, widths, budget, webp)
    for name, file in PRODUCTS.items():
        if want(name):
            path = os.path.join(SRC, file)
            w = Image.open(path).width
            widths = [x for x in PRODUCT_WIDTHS if x < w] + ([w] if w <= 1400 else [1400])
            encode(path, v23, 'mx-' + name, sorted(set(widths)), 120, 190)

    with tempfile.TemporaryDirectory() as tmp:
        keyed = {}
        for name, (file, widths) in LOGOS.items():
            keyed[name] = key_black(os.path.join(SRC, file))
            if want(name):
                path = os.path.join(tmp, name + '.png')
                keyed[name].save(path)
                encode(path, brand, name, widths, 40, 60, version='v2')
        if want('bird'):
            encode(os.path.join(SRC, 'bird.png'), brand, 'bird', [160, 320, 459], 20, 30, version='v2')
        if want('icons'):
            bird = Image.open(os.path.join(SRC, 'bird.png')).convert('RGBA')
            for file, px in (('favicon-32.png', 32), ('apple-touch-icon.png', 180), ('icon-192.png', 192), ('icon-512.png', 512)):
                on_ink(bird, (px, px), (round(px * 0.84), px)).save(os.path.join(PUB, file), optimize=True)
            print('icons: the supplied bird, scaled, on ink', file=sys.stderr)
        if want('share'):
            card = on_ink(keyed['logo-full'], (1200, 630), (880, 470))
            out = os.path.join(PUB, 'og', 'share.v2.jpg')
            card.save(out, 'JPEG', quality=88, optimize=True, progressive=True)
            print(f'share.v2.jpg {os.path.getsize(out)} bytes', file=sys.stderr)


if __name__ == '__main__':
    main()
