"""Stand-in header logo, until Jimmy sends the vector logo (07 Q20, 06 content inventory).

Lifts the compact mark (RENEGADE / SPORTFISHING / brass arc / gull, without COAST TO COAST, as the renderings
use in the header) from Jimmy's logo card screenshot, turns the black card into transparency, and writes
public/brand/logo-compact.v1.{avif,webp} at 108 px tall. Replaced by an SVG of the
real vector logo: same place in Header.astro, new file name.

Usage (from site/): python3 -I scripts/stand-in/make_logo.py
Needs numpy and Pillow (with AVIF support). Reads ../source-images/ only; never writes there.
"""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(SITE, '..', 'source-images', '78ea0ace-image.jpg')
OUT = os.path.join(SITE, 'public', 'brand')
BOX = (226, 912, 846, 1206)  # compact mark on the card, measured; 620 x 294
HEIGHT = 108  # 3 x the 36 px phone logo, 2.5 x the 44 px desktop one

img = np.asarray(Image.open(SRC).convert('RGB').crop(BOX)).astype(np.float32) / 255
peak = img.max(axis=2)
# The card is black (JPEG noise up to about 0.04). Alpha from the brightest channel; colour un-premultiplied.
alpha = np.clip((peak - 0.06) / (0.62 - 0.06), 0, 1)
rgb = np.where(alpha[..., None] > 0, np.clip(img / np.maximum(peak, 1e-3)[..., None] * np.maximum(peak, 0.62)[..., None], 0, 1), 0)
rgba = np.dstack([rgb, alpha])
out = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')
w = round(out.width * HEIGHT / out.height)
out = out.resize((w, HEIGHT), Image.LANCZOS)

os.makedirs(OUT, exist_ok=True)
out.save(os.path.join(OUT, 'logo-compact.v1.webp'), quality=80, method=6)
out.save(os.path.join(OUT, 'logo-compact.v1.avif'), quality=55)
for ext in ('avif', 'webp'):
    p = os.path.join(OUT, f'logo-compact.v1.{ext}')
    print(f'{p}: {w}x{HEIGHT}, {os.path.getsize(p)} bytes', file=sys.stderr)
