#!/usr/bin/env python3
"""Stand-in gallery photos for the lab route only (05 task 8). NOT launch photos.

Jimmy's original photos don't exist yet (packet/06). To build and test the gallery and lightbox, this crops
eight pieces of the approved renderings into new files, stamps each one STAND-IN, and encodes them with
scripts/encode_gallery.py into site/public/gallery/stand-in/. The entries live in src/data/gallery.stand-in.ts and
are used only by /lab/gallery/renegade/ (`npm run build:lab`); a normal build deletes dist/gallery/stand-in/
(astro.config.mjs), so no stand-in ever ships. Nothing under mockup/ or source-images/ is written.
Usage (from site/): python3 scripts/stand-in/make_gallery.py
"""
import json, os, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
MOCK = os.path.normpath(os.path.join(SITE, '..', 'mockup'))
OUT = os.path.join(SITE, 'public', 'gallery', 'stand-in')
sys.path.insert(0, os.path.join(SITE, 'scripts'))
import encode_gallery  # noqa: E402

# name, rendering, crop box (x0, y0, x1, y1) in the rendering's pixels, focal point (%), alt
CROPS = [
    ('underway', '05-hero-desktop.png', (1088, 150, 2880, 1430), (62, 50), 'Stand-in: the Renegade underway, bow quarter'),
    ('wheelhouse', '05-hero-desktop.png', (1440, 300, 2300, 1000), (45, 45), 'Stand-in: the wheelhouse and upper deck'),
    ('mast', '05-hero-desktop.png', (1536, 150, 2304, 1110), (50, 50), 'Stand-in: outriggers and radar mast'),
    ('lettering', '05-hero-desktop.png', (1120, 704, 1920, 1216), (55, 50), 'Stand-in: the name on the bow'),
    ('wake', '05-hero-desktop.png', (2240, 700, 2880, 1500), (50, 55), 'Stand-in: the wake off the stern'),
    ('coast', '05-hero-desktop.png', (40, 420, 1100, 900), (70, 45), 'Stand-in: the coast at first light'),
    ('section', '01-home-desktop.png', (1560, 3900, 2880, 4780), (66, 55), 'Stand-in: the Renegade at dusk'),
    ('water', '05-hero-desktop.png', (1200, 1180, 2400, 1600), (50, 50), 'Stand-in: open water off Point Loma'),
]


def stamp(img):
    img = img.copy()
    d = ImageDraw.Draw(img)
    s = max(14, img.width // 22)
    font = ImageFont.load_default(size=s)
    text = 'STAND-IN'
    x0, y0, x1, y1 = d.textbbox((0, 0), text, font=font)
    pad = s // 2
    box = (pad, img.height - (y1 - y0) - pad * 3, pad * 3 + (x1 - x0), img.height - pad)
    d.rectangle(box, fill=(198, 161, 91))
    d.text((box[0] + pad - x0, box[1] + pad - y0), text, fill=(7, 17, 28), font=font)
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
    entries = []
    with tempfile.TemporaryDirectory() as tmp:
        for name, src, box, focal, alt in CROPS:
            path = os.path.join(tmp, name + '.png')
            Image.open(os.path.join(MOCK, src)).convert('RGB').crop(box).save(path)
            info = encode_gallery.run(path, OUT, name, *focal, mark=stamp)
            entries.append({'src': f'/gallery/stand-in/{name}', 'alt': alt, **info})
    for e in entries: print(json.dumps(e))


if __name__ == '__main__':
    main()
