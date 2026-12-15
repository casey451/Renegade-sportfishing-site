"""Encodes the baked hero stills (BUILD-PLAN 8a) into public/hero/ inside the 04 §2 budgets, and writes the
loading gradients (src/data/hero-placeholders.json). Run by bake-stills.mjs; or by hand:
    python3 -I scripts/hero/encode_stills.py
Reads ../art/plates/baked/{time}-{plate}.png (2x). Phone AVIF at most 120 KB, desktop AVIF at most 150 KB;
the smaller width reuses the larger one's quality. Needs numpy and Pillow with AVIF.
"""
import io
import json
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
BAKED = os.path.join(SITE, '..', 'art', 'plates', 'baked')
OUT = os.path.join(SITE, 'public', 'hero')
VERSION = 'v2'  # STILL_VERSION in src/data/scenes.ts
SIZES = {'l': [(1920, 1080), (1280, 720)], 'p': [(1080, 1920), (720, 1280)]}
AVIF_MAX = {'l': 146_000, 'p': 116_000}
WEBP_MAX = {'l': 190_000, 'p': 150_000}


def encode(im, fmt, limit, q_hi):
    """Highest quality that fits the limit."""
    lo, hi, best, first = 20, q_hi, None, True
    while lo <= hi:
        q = hi if first else (lo + hi) // 2
        first = False
        buf = io.BytesIO()
        if fmt == 'avif':
            im.save(buf, 'AVIF', quality=q, speed=3, subsampling='4:2:0')
        else:
            im.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= limit:
            best = (q, buf.getvalue())
            lo = q + 1
        else:
            hi = q - 1
    return best


if __name__ == '__main__':
    geometry = json.load(open(os.path.join(SITE, 'src', 'data', 'hero-geometry.json')))
    ph = {}
    for time in ('dawn', 'day', 'dusk', 'night'):
        for key in ('l', 'p'):
            src = Image.open(os.path.join(BAKED, f'{time}-{key}.png')).convert('RGB')
            q = None
            for i, size in enumerate(SIZES[key]):
                im = src.resize(size, Image.LANCZOS)
                if i == 0:
                    # six-stop gradient that stands behind the still while it loads (04 §3 step 2, O27)
                    rows = np.asarray(im).reshape(size[1], -1, 3).mean(1)
                    hz = geometry[key]['horizon']
                    ph.setdefault(time, {})[key] = [
                        [round(t * 100, 1), '#%02x%02x%02x' % tuple(int(v) for v in rows[min(size[1] - 1, int(t * size[1]))])]
                        for t in (0.02, hz * 0.6, hz - 0.03, hz + 0.02, (1 + hz) / 2, 0.98)
                    ]
                    q, data = encode(im, 'avif', AVIF_MAX[key], 80)
                    wq, wdata = encode(im, 'webp', WEBP_MAX[key], 84)
                    name = f'{time}-{key}{size[0]}.{VERSION}.webp'
                    open(os.path.join(OUT, name), 'wb').write(wdata)
                    print(f'{name:28s} q{wq} {len(wdata) / 1000:.1f} KB')
                else:
                    buf = io.BytesIO()
                    im.save(buf, 'AVIF', quality=q, speed=3, subsampling='4:2:0')
                    data = buf.getvalue()
                name = f'{time}-{key}{size[0]}.{VERSION}.avif'
                open(os.path.join(OUT, name), 'wb').write(data)
                print(f'{name:28s} q{q} {len(data) / 1000:.1f} KB')
    with open(os.path.join(SITE, 'src', 'data', 'hero-placeholders.json'), 'w') as f:
        json.dump(ph, f, indent=1)
        f.write('\n')
