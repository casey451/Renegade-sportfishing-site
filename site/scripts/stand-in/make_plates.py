#!/usr/bin/env python3
"""Stand-in plates for page composition (05 task 9). NOT launch photos.

Two families, both cut from the approved rendering by way of make_hero_stills.py (nothing under mockup/ is
written):

  sea     public/plates/sea-{time}-{l|p}{width}.v1.{avif,webp}
          Open sea and sky with the faint coast and NO boat, one per time of day. Every inner page's scenic
          band and the 404 (always night) use these (DESIGN-DECISIONS §2.2, §2.8, §2.9). Same procedural sea
          as the hero stand-ins; replaced with the hero stills when the real plates arrive (phase 8).
  vessel  public/plates/stand-in/{name}-{l|p|w}{width}.v1.{avif,webp}
          Close crops of the rendering's boat for home 02 and /renegade/ (never the hero's full view, O14).
          They stand where Jimmy's photos go (packet/06, 07 Q20). The pages show a "Stand-in" tag on each
          while `standIn` is true in src/data/photos.ts.

Grain and a soft vignette are baked in (§2.9). Budgets: sea portrait AVIF <= 60 KB, landscape <= 90 KB (§2.2).
Needs: python3, numpy, opencv-python, Pillow >= 11.3 (AVIF).
Usage (from site/): python3 scripts/stand-in/make_plates.py [--preview DIR]
"""
import io, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import make_hero_stills as hero  # noqa: E402

OUT = os.path.join(SITE, 'public', 'plates')
V = 'v1'
HORIZON = 2257  # y of the horizon in the extended master


def sea_master():
    """The hero master's sea, sky and coast before the boat is laid in."""
    pad = hero.background()
    ext = pad.crop((1, 0, 2779, hero.H + hero.PADT))
    return hero.film(ext.resize((ext.width * 3 // 2, ext.height * 3 // 2), Image.LANCZOS))


def finish(a, size, time, vignette=0.26, grain=0.012):
    a = cv2.resize(a, size, interpolation=cv2.INTER_AREA if a.shape[1] >= size[0] else cv2.INTER_LANCZOS4)
    a = hero.grade(np.clip(a, 0, 1), time)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    a = a * (1 - vignette * np.clip(r - 0.6, 0, 1) ** 1.6)[..., None]
    n = cv2.GaussianBlur(np.random.default_rng(3).standard_normal((h, w)).astype(np.float32), (0, 0), 0.6)
    return Image.fromarray((np.clip(a + n[..., None] * grain, 0, 1) * 255).astype(np.uint8))


def write(im, name, avif_max, webp_max=None, q_hi=62):
    q, data = hero.encode(im, 'avif', avif_max, q_hi)
    open(os.path.join(OUT, name + '.avif'), 'wb').write(data)
    line = f'{name + ".avif":38s} q{q} {len(data) / 1000:.1f} KB'
    if webp_max:
        wq, wdata = hero.encode(im, 'webp', webp_max, 80)
        open(os.path.join(OUT, name + '.webp'), 'wb').write(wdata)
        line += f'   webp q{wq} {len(wdata) / 1000:.1f} KB'
    print(line)


# ---- sea: frames in master px (x0, y0, x1, y1). Horizon at 41% of the landscape plate, 42% of the portrait one.
# Landscape runs from the open water left of Point Loma to past downtown, so a page can sit on the coast or off it.
SEA = {
    'l': ((560, HORIZON - 492, 3360, HORIZON + 708), [(1920, 823), (1280, 549)], 88_000),
    'p': ((1500, HORIZON - 630, 2700, HORIZON + 870), [(1080, 1350), (720, 900)], 58_000),
}

# ---- vessel: frames in the rendering's px (add EX0, EY0); sizes; AVIF limit for the largest
VESSEL = {
    # home 02: the bow quarter, the name filling about a third of the frame; sea and skyline at the left for the text
    'bow-l': ((650, 560, 1950, 1117), [(1920, 823), (1280, 549)], 110_000),
    'bow-p': ((1150, 230, 1990, 1350), [(810, 1080)], 70_000),
    # /renegade/ full-bleed: wheelhouse, radar and outriggers against the sky
    'rig-l': ((1300, 150, 2460, 647), [(1920, 823), (1280, 549)], 100_000),
    'rig-p': ((1500, 0, 2164, 830), [(800, 1000)], 60_000),
    # /renegade/ specs: the after quarter and the wake
    'quarter-p': ((1920, 400, 2620, 1275), [(800, 1000)], 70_000),
    'quarter-w': ((1780, 560, 2660, 1110), [(800, 500)], 45_000),
}

if __name__ == '__main__':
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    os.makedirs(os.path.join(OUT, 'stand-in'), exist_ok=True)
    sea = sea_master()
    for time in ('dawn', 'day', 'dusk', 'night'):
        for key, ((x0, y0, x1, y1), sizes, limit) in SEA.items():
            for i, size in enumerate(sizes):
                im = finish(sea[y0:y1, x0:x1], size, time)
                if prev and i == 0: im.save(f'{prev}/sea-{time}-{key}.jpg', quality=88)
                write(im, f'sea-{time}-{key}{size[0]}.{V}', limit if i == 0 else limit * 0.6, (limit * 1.3) if i == 0 else None)
    ext = hero.master()
    for name, ((x0, y0, x1, y1), sizes, limit) in VESSEL.items():
        for i, size in enumerate(sizes):
            im = finish(ext[hero.EY0 + y0:hero.EY0 + y1, hero.EX0 + x0:hero.EX0 + x1], size, 'dawn', vignette=0.2)
            if prev and i == 0: im.save(f'{prev}/{name}.jpg', quality=88)
            write(im, f'stand-in/{name}{size[0]}.{V}', limit if i == 0 else limit * 0.6, (limit * 1.3) if i == 0 else None)
