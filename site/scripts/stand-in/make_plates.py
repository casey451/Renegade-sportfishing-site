#!/usr/bin/env python3
"""Stand-in plates for page composition (05 tasks 9 and 13). NOT launch photos.

Dec 15: the `sea` family is RETIRED. The scenic bands and the 404 now use the scenery plates
(scripts/scenery/make_scenery.py; src/data/photos.ts VIEWS). Run this script with `--only vessel`.

Two families, both cut from Casey's lettered master pictures (../art/processed/), the same pictures the hero
stills come from (scripts/hero/photo_stills.py), so every page shows one boat and one sea:

  sea     public/plates/sea-{time}-{l|p}{width}.v1.{avif,webp}
          Open sea and sky with the faint coast and NO boat, one per time of day: the stretch of the hero's
          landscape plate ahead of the bow, relit like the hero. Every inner page's scenic band and the 404
          (always night) use these (DESIGN-DECISIONS §2.2, §2.8, §2.9).
  vessel  public/plates/stand-in/{name}-{l|p|w}{width}.v1.{avif,webp}
          Close crops of the landscape master's boat for home 02 and /renegade/ (never the hero's full view,
          O14). They stand where Jimmy's photos go (packet/06, 07 Q20). The pages show a "Stand-in" tag on each
          while `standIn` is true in src/data/photos.ts.

Grain and a soft vignette are baked in (§2.9). Budgets: sea portrait AVIF <= 60 KB, landscape <= 90 KB (§2.2).
Needs: python3, numpy, opencv-python, Pillow >= 11.3 (AVIF).
Usage (from site/): python3 scripts/stand-in/make_plates.py [--preview DIR] [--only sea|vessel]
"""
import io, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(SITE, 'scripts', 'hero'))
import make_plates as mp  # noqa: E402
import photo_stills as ps  # noqa: E402

OUT = os.path.join(SITE, 'public', 'plates')
V = 'v1'


def encode(im, fmt, limit, q_hi):
    """Highest quality that fits the limit."""
    lo, hi, best = 12, q_hi, None
    while lo <= hi:
        q = (lo + hi + 1) // 2 if best else hi
        buf = io.BytesIO()
        im.save(buf, 'AVIF', quality=q, speed=3, subsampling='4:2:0') if fmt == 'avif' else im.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= limit:
            best, lo = (q, buf.getvalue()), q + 1
        else:
            hi = q - 1
    return best


def finish(a, size, vignette=0.26, grain=0.012):
    a = cv2.resize(a, size, interpolation=cv2.INTER_AREA if a.shape[1] >= size[0] else cv2.INTER_CUBIC)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    a = np.clip(a, 0, 1) * (1 - vignette * np.clip(r - 0.6, 0, 1) ** 1.6)[..., None]
    n = cv2.GaussianBlur(np.random.default_rng(3).standard_normal((h, w)).astype(np.float32), (0, 0), 0.6)
    return Image.fromarray((np.clip(a + n[..., None] * grain, 0, 1) * 255).astype(np.uint8))


def write(im, name, avif_max, webp_max=None, q_hi=62):
    q, data = encode(im, 'avif', avif_max, q_hi)
    open(os.path.join(OUT, name + '.avif'), 'wb').write(data)
    line = f'{name + ".avif":38s} q{q} {len(data) / 1000:.1f} KB'
    if webp_max:
        wq, wdata = encode(im, 'webp', webp_max, 80)
        open(os.path.join(OUT, name + '.webp'), 'wb').write(wdata)
        line += f'   webp q{wq} {len(wdata) / 1000:.1f} KB'
    print(line)


# ---- sea: windows on the hero's landscape plate, as fractions (x0, y0, x1, y1). Everything left of 0.44 is ahead
# of the bow. Horizon (0.4376 down the plate) at 41% of the landscape window and 42% of the portrait one. The
# landscape window runs from open water to past downtown, so a page can sit on the coast or off it.
HZ = 0.4376
SEA = {
    'l': ((0.0, HZ - 0.133, 0.425, HZ + 0.191), [(1920, 823), (1280, 549)], 88_000),
    'p': ((0.165, HZ - 0.242, 0.425, HZ + 0.336), [(1080, 1350), (720, 900)], 58_000),
}

# ---- vessel: frames in the landscape master's px (x0, y0, x1, y1); sizes; AVIF limit for the largest
VESSEL = {
    # home 02: the bow quarter with her name; sea and the far coast at the left for the text
    # (the desktop band shows about the middle 78% of bow-l and a phone the middle 62% of bow-p: the name sits inside both)
    'bow-l': ((290, 1030, 2190, 1844), [(1920, 823), (1280, 549)], 110_000),
    'bow-p': ((1150, 320, 2350, 1920), [(810, 1080)], 70_000),
    # /renegade/ full-bleed: wheelhouse, radar and outriggers against the sky
    'rig-l': ((1640, 250, 3540, 1064), [(1920, 823), (1280, 549)], 100_000),
    'rig-p': ((2010, 40, 2920, 1178), [(800, 1000)], 60_000),
    # /renegade/ specs: the after quarter and the wake
    'quarter-p': ((2830, 560, 3840, 1822), [(800, 1000)], 70_000),
    'quarter-w': ((2700, 1010, 3840, 1722), [(800, 500)], 45_000),
}

if __name__ == '__main__':
    arg = lambda name: sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
    prev, only = arg('preview'), arg('only')
    os.makedirs(os.path.join(OUT, 'stand-in'), exist_ok=True)
    if only != 'vessel':
        for time, img in ps.build('l').items():
            H, W = img.shape[:2]
            for key, ((x0, y0, x1, y1), sizes, limit) in SEA.items():
                crop = img[round(y0 * H):round(y1 * H), round(x0 * W):round(x1 * W)]
                for i, size in enumerate(sizes):
                    im = finish(crop, size)
                    if prev and i == 0: im.save(f'{prev}/sea-{time}-{key}.jpg', quality=88)
                    write(im, f'sea-{time}-{key}{size[0]}.{V}', limit if i == 0 else limit * 0.6, (limit * 1.3) if i == 0 else None)
    if only != 'sea':
        master = mp.load('l')
        for name, ((x0, y0, x1, y1), sizes, limit) in VESSEL.items():
            for i, size in enumerate(sizes):
                im = finish(master[y0:y1, x0:x1], size, vignette=0.2)
                if prev and i == 0: im.save(f'{prev}/{name}.jpg', quality=88)
                write(im, f'stand-in/{name}{size[0]}.{V}', limit if i == 0 else limit * 0.6, (limit * 1.3) if i == 0 else None)
