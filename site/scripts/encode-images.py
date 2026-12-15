#!/usr/bin/env python3
"""Image encoder (05 task 11). Turns one original into the AVIF and WebP sizes the site uses.

For each --sizes width it writes, into OUT_DIR:
  NAME-W.vN.avif and NAME-W.vN.webp
where W is the output width in px. The file names are the ones the components ask for
(src/data/scenes.ts, src/data/photos.ts, src/data/gallery.ts): {name}-{width}.{version}.{format}.

Steps, per original:
  1. Optional crop to a shape (--crop W:H), centred on the focal point (--focal X Y, percent of the frame).
  2. Resize to each width (never upscaled: a width above the crop's width is skipped with a warning).
  3. Grain and a soft vignette baked in (DESIGN-DECISIONS §2.9), unless --plain.
  4. Encode AVIF (speed 3, 4:2:0) and WebP (method 6). With --budget-kb (and --webp-budget-kb), the quality is
     lowered until the file fits the budget (04 §2: hero phone AVIF 120 KB, desktop AVIF 150 KB; plates 60 / 90 KB).
  5. With --ai, each file carries the IPTC label for a picture made by a generative model (XMP
     DigitalSourceType = trainedAlgorithmicMedia): the scenery plates (scripts/scenery/make_scenery.py).

Prints a size table. Writes only into OUT_DIR, which must not be under mockup/ or source-images/.
Pillow 11.3 or newer with AVIF support is needed.

Usage (from site/):
  python3 -I scripts/encode-images.py ORIGINAL OUT_DIR --name day --sizes 720,1080 --crop 9:16 --budget-kb 120
  python3 -I scripts/encode-images.py ORIGINAL public/brand --name logo --sizes 228 --plain
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image

FORBIDDEN = ('mockup', 'source-images')


def finish(img, vignette, grain):
    """Soft vignette and grain (DESIGN-DECISIONS §2.9). Same maths as scripts/stand-in/make_plates.py."""
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w]
    r = np.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)) / np.sqrt(2)
    if vignette:
        a = a * (1 - vignette * np.clip(r - 0.6, 0, 1) ** 1.6)[..., None]
    if grain:
        rng = np.random.default_rng(7)  # fixed seed: the same original always encodes the same grain
        a = a + rng.normal(0, 1, (h, w))[..., None] * grain
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def crop_to(img, ratio, focal):
    """Crop to ratio (w/h) around the focal point (percent), staying inside the frame."""
    w, h = img.size
    if w / h > ratio:  # too wide: keep full height
        cw, ch = round(h * ratio), h
    else:              # too tall: keep full width
        cw, ch = w, round(w / ratio)
    fx, fy = focal
    x0 = min(max(round(w * fx / 100 - cw / 2), 0), w - cw)
    y0 = min(max(round(h * fy / 100 - ch / 2), 0), h - ch)
    return img.crop((x0, y0, x0 + cw, y0 + ch))


# The IPTC way to say "made by a generative model" inside the file (Dec 15: the scenery plates). About 400 bytes.
AI_XMP = (
    b'<?xpacket begin="\xef\xbb\xbf" id="W5M0MpCehiHzreSzNTczkc9d"?>'
    b'<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    b'<rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" '
    b'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/>'
    b'</rdf:RDF></x:xmpmeta><?xpacket end="w"?>'
)
XMP = None  # set by --ai


def encode(img, fmt, quality, buf_path):
    extra = {'xmp': XMP} if XMP else {}
    if fmt == 'avif':
        img.save(buf_path, 'AVIF', quality=quality, speed=3, subsampling='4:2:0', **extra)
    else:
        img.save(buf_path, 'WEBP', quality=quality, method=6, **extra)
    return os.path.getsize(buf_path)


def fit(img, fmt, budget, path):
    """Highest quality (85 down to 30) that fits the byte budget; 30 if none fits. Found by halving."""
    size = encode(img, fmt, 85, path)
    if not budget or size <= budget:
        return 85, size
    lo, hi = 30, 84  # lo: the floor, used even when it does not fit
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if encode(img, fmt, mid, path) <= budget:
            lo = mid
        else:
            hi = mid - 1
    return lo, encode(img, fmt, lo, path)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('original')
    p.add_argument('out_dir')
    p.add_argument('--name', required=True, help='base name, e.g. day or logo')
    p.add_argument('--version', default='v1')
    p.add_argument('--sizes', required=True, help='comma-separated output widths in px, e.g. 720,1080')
    p.add_argument('--crop', help='shape as W:H, e.g. 9:16 or 4:5; omit to keep the original shape')
    p.add_argument('--focal', nargs=2, type=float, default=[50, 50], metavar=('X', 'Y'), help='focal point, percent')
    p.add_argument('--budget-kb', type=float, help='AVIF byte budget in KB (1 KB = 1000 bytes), for the widest size')
    p.add_argument('--webp-budget-kb', type=float, help='WebP byte budget in KB for the widest size (default: none, quality 85)')
    p.add_argument('--scale-budget', action='store_true', help='narrower sizes get less: budget x (width / widest) ^ 1.2')
    p.add_argument('--vignette', type=float, default=0.26)
    p.add_argument('--grain', type=float, default=0.012)
    p.add_argument('--plain', action='store_true', help='no vignette or grain (logos, icons, UI images)')
    p.add_argument('--ai', action='store_true', help='label the files as made by a generative model (IPTC, in XMP)')
    a = p.parse_args()
    global XMP
    XMP = AI_XMP if a.ai else None

    out_abs = os.path.abspath(a.out_dir)
    if any(part in FORBIDDEN for part in out_abs.split(os.sep)):
        sys.exit('refusing to write under mockup/ or source-images/ (approved reference files)')
    os.makedirs(out_abs, exist_ok=True)

    img = Image.open(a.original)
    img = img.convert('RGBA') if 'A' in img.getbands() else img.convert('RGB')
    if a.crop:
        cw, ch = (float(v) for v in a.crop.split(':'))
        img = crop_to(img, cw / ch, a.focal)
    budgets = {'avif': int(a.budget_kb * 1000) if a.budget_kb else None, 'webp': int(a.webp_budget_kb * 1000) if a.webp_budget_kb else None}
    widths = [int(v) for v in a.sizes.split(',')]

    print(f'{"file":34} {"px":>11} {"fmt":5} {"q":>3} {"bytes":>8}', file=sys.stderr)
    for w in widths:
        if w > img.width:
            print(f'skip {w} px: the crop is only {img.width} px wide (no upscaling)', file=sys.stderr)
            continue
        h = round(w * img.height / img.width)
        small = img.resize((w, h), Image.LANCZOS)
        if not a.plain:
            small = finish(small.convert('RGB'), a.vignette, a.grain)
        for fmt in ('avif', 'webp'):
            name = f'{a.name}-{w}.{a.version}.{fmt}'
            path = os.path.join(out_abs, name)
            budget = budgets[fmt]
            if budget and a.scale_budget:
                budget = int(budget * (w / max(widths)) ** 1.2)
            q, size = fit(small, fmt, budget, path)
            print(f'{name:34} {w}x{h:<6} {fmt:5} {q:>3} {size:>8}', file=sys.stderr)


if __name__ == '__main__':
    main()
