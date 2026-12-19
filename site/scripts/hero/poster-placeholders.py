"""Writes src/data/hero-placeholders.json: the six-stop gradient that stands behind the hero still while it
loads (04 §3 step 2, O27), one per time of day, sampled from the picture that time shows
(src/data/scenes.ts: since Version 52 dawn and dusk show the day picture; one 16:9 plate). Run from site/ after new posters go into public/hero/:
    python3 -I scripts/hero/poster-placeholders.py
Needs numpy and Pillow (WebP)."""
import json, os
import numpy as np
from PIL import Image

SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VERSION = 'v52'  # STILL_VERSION in src/data/scenes.ts
SHOWN = {'dawn': 'day-clear', 'day': 'day-clear', 'dusk': 'day-clear', 'night': 'night-clear'}
FILE = {'l': 'l1920'}

ph = {}
for time, scene in SHOWN.items():
    for plate, size in FILE.items():
        im = Image.open(os.path.join(SITE, 'public', 'hero', f'{scene}-{size}.{VERSION}.webp')).convert('RGB')
        im = im.resize((im.width // 8, im.height // 8), Image.LANCZOS)
        rows = np.asarray(im, dtype=np.float32).mean(1)
        h = len(rows)
        lum = rows @ np.array([0.2126, 0.7152, 0.0722])
        lo, hi = int(h * 0.15), int(h * 0.7)
        hz = (lo + int(np.argmax(np.abs(np.diff(lum[lo:hi]))))) / h  # the sharpest step in brightness: the horizon
        ph.setdefault(time, {})[plate] = [
            [round(t * 100, 1), '#%02x%02x%02x' % tuple(int(v) for v in rows[min(h - 1, int(t * h))])]
            for t in (0.02, hz * 0.6, hz - 0.03, hz + 0.02, (1 + hz) / 2, 0.98)
        ]
with open(os.path.join(SITE, 'src', 'data', 'hero-placeholders.json'), 'w') as f:
    json.dump(ph, f, indent=1)
    f.write('\n')
print('wrote src/data/hero-placeholders.json')
