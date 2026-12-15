"""Stand-in share card and favicon PNGs (05 task 11, 04 §6).

Writes, from files already in public/ (nothing under mockup/ or source-images/ is read or written):
  public/og/share.v1.jpg        1200 x 630 Open Graph and Twitter card, cut from the day hero still
                                (public/hero/day-clear-l1920.v3.webp). A STAND-IN: replace with a share photo later.
  public/favicon-32.png         32 px PNG favicon
  public/apple-touch-icon.png   180 px apple-touch-icon (full bleed, navy)
  public/icon-192.png, public/icon-512.png   manifest icons (public/site.webmanifest)
The PNGs are rasterised from public/favicon.svg, so the browser tab icon and the PNG icons show the same mark:
the logo's gull under its gold arc, redrawn as two simple shapes so it reads at 16 px (Fable, 05 task 13). The
three large icons set the mark at 78% on the ink square, so a phone's rounded mask never clips a wing.
The wordmark (public/brand/logo-compact) is too wide to read at 32 px, so it is not used here.

Usage (from site/): python3 -I scripts/stand-in/make_share.py
Needs Pillow and the rsvg-convert command (librsvg).
"""
import os
import subprocess
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(HERE, '..', '..', 'public'))
STILL = os.path.join(PUBLIC, 'hero', 'day-clear-l1920.v3.webp')
SVG = os.path.join(PUBLIC, 'favicon.svg')
# Crop box in the 1920 x 1080 v3 still (the drifting boat: x 690-1848, antenna tips y 30, keel y 745): the whole
# vessel and its reflection, at the card's 1.905:1 shape (1520 x 798).
CROP = (400, 20, 1920, 818)
CARD = (1200, 630)


def share_card():
    out_dir = os.path.join(PUBLIC, 'og')
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, 'share.v1.jpg')
    img = Image.open(STILL).convert('RGB').crop(CROP).resize(CARD, Image.LANCZOS)
    img.save(out, 'JPEG', quality=84, progressive=True, optimize=True)
    print(f'{out}: {img.width}x{img.height}, {os.path.getsize(out)} bytes', file=sys.stderr)


def favicons():
    for size, name in [(32, 'favicon-32.png'), (180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')]:
        out = os.path.join(PUBLIC, name)
        svg = open(SVG).read()
        if size > 32:  # room around the mark for rounded and maskable icon shapes
            svg = svg.replace('<path', '<g transform="translate(3.52 3.2) scale(0.78)"><path', 1).replace('</svg>', '</g></svg>')
        subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), '-o', out], input=svg.encode(), check=True)
        print(f'{out}: {size}x{size}, {os.path.getsize(out)} bytes', file=sys.stderr)


if __name__ == '__main__':
    share_card()
    favicons()
