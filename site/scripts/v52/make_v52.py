#!/usr/bin/env python3
"""Jimmy's final exterior renderings (Version 52, Dec 18 2026) -> the files the site serves.

Jimmy, Dec 18: "we are doing a complete remodel on it … this is exactly how it will look when we are done". His
four renderings (../art/v52/, never edited) ARE the boat on this site from now on: the hero's picture until the
new hero loops are made from them (packet/14-hero-video-v52.md), and the boat on every inner page.

The rule for Jimmy's pictures holds: a derivative is the original SCALED IN PROPORTION and nothing else. No crop,
no grain, no vignette, no retouching, no generated pixels (encode-images.py --plain, no --crop). The night
renderings are 1536 px wide; the hero's 1920 px night poster is that picture scaled up (Lanczos), nothing more.

Writes (from site/):  python3 -I scripts/v52/make_v52.py [--only posters,pics,masks]
  public/hero/{day-clear,night-clear}-l{960,1280,1920}.v52.avif and -l1920.v52.webp   the hero's two pictures
  public/v52/{name}-{width}.v1.{avif,webp}     the four renderings for the inner pages (photos.ts PICS)
  public/hero/wx-boat-l.v2.webp                where the boat is, as transparency, for the weather veils (wx.css)
  public/hero/water-l.v52.webp                 where open water is (white) and is not (black: sky, shore, boat),
                                               feathered: the mask of the hero's water shimmer (src/scripts/drift.ts)
Both starboard renderings are the same frame to the pixel (checked here), so one mask serves day and night.
Needs numpy, opencv-python and Pillow (with AVIF).
"""
import argparse
import os
import subprocess
import sys
import tempfile

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(os.path.dirname(SITE), 'art', 'v52')
PUB = os.path.join(SITE, 'public')
ENC = os.path.join(SITE, 'scripts', 'encode-images.py')

DAY = 'Renegade_Daytime_Clean_Cabin_4K.png'
NIGHT = 'Renegade_Night_Starboard_Matched_Lighting.png'
# the hero: scene -> original. 04 §2: phone AVIF <= 120 KB (the 960 and 1280 files), desktop AVIF <= 150 KB.
POSTERS = {'day-clear': DAY, 'night-clear': NIGHT}
POSTER_WIDTHS = [960, 1280, 1920]
POSTER_BUDGET = {960: 70, 1280: 105, 1920: 150}
VERSION = 'v52'  # STILL_VERSION in src/data/scenes.ts
# inner pages: name -> (original, widths, AVIF budget in KB for the widest, WebP budget)
PICS = {
    'boat-day': (DAY, [720, 1080, 1600, 2160], 190, 300),
    'boat-day-port': ('Renegade_Day_Sky_Matched_Port_4K.png', [720, 1080, 1600, 2160], 190, 300),
    'boat-night': (NIGHT, [720, 1080, 1536], 110, 180),
    'boat-night-port': ('Renegade_Night_Sky_Matched_Port.png', [720, 1080, 1536], 110, 180),
}

# ---- where things are in the starboard renderings (fractions of the picture; measured Dec 18) --------------
HORIZON = 0.655
BOAT_BOX = (0.29, 0.02, 0.99, 0.84)  # generous: GrabCut finds the outline inside it
CORE = [(0.36, 0.60, 0.92, 0.78), (0.50, 0.40, 0.78, 0.58)]  # surely boat: the hull side, the house


def encode(path, out, name, widths, budget=None, webp=None, version='v1'):
    cmd = [sys.executable, '-I', ENC, path, out, '--name', name, '--version', version, '--sizes', ','.join(map(str, widths)), '--plain']
    if budget:
        cmd += ['--budget-kb', str(budget), '--scale-budget']
    if webp:
        cmd += ['--webp-budget-kb', str(webp)]
    subprocess.run(cmd, check=True)


def posters():
    out = os.path.join(PUB, 'hero')
    with tempfile.TemporaryDirectory() as tmp:
        for scene, file in POSTERS.items():
            src = os.path.join(SRC, file)
            im = Image.open(src).convert('RGB')
            if im.width < 1920:  # the night rendering: scaled up in proportion, nothing else
                im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
                src = os.path.join(tmp, scene + '.png')
                im.save(src)
            assert abs(im.width / im.height - 16 / 9) < 0.002, f'{file} is not 16:9'
            for w in POSTER_WIDTHS:
                encode(src, tmp, scene, [w], POSTER_BUDGET[w], 230 if w == 1920 else None, VERSION)
                for fmt in ('avif', 'webp'):
                    made = os.path.join(tmp, f'{scene}-{w}.{VERSION}.{fmt}')
                    to = os.path.join(out, f'{scene}-l{w}.{VERSION}.{fmt}')
                    if fmt == 'avif' or w == 1920:
                        os.replace(made, to)
                        print(f'{os.path.basename(to)} {os.path.getsize(to)} bytes')


def pics():
    for name, (file, widths, budget, webp) in PICS.items():
        encode(os.path.join(SRC, file), os.path.join(PUB, 'v52'), name, widths, budget, webp)


def waterline(img):
    """The foot of the hull: the bottom of the black boot stripe, as a straight line (y = a x + b, in fractions).
    Dark things under the rail are the stripe, the lettering and patches of the reflection; the stripe is the one
    long straight run, so the line most of the dark runs' feet agree on (a small RANSAC) is it."""
    h, w = img.shape[:2]
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    pts = []
    y0 = int(0.72 * h)
    for x in range(int(0.34 * w), int(0.90 * w), max(1, w // 400)):
        col = (g[y0:int(0.84 * h), x] < 60).astype(np.int8)
        ends = np.where(np.diff(col) == -1)[0]  # the last dark row of each run
        pts += [(x / w, (y0 + e) / h) for e in ends]
    pts = np.array(pts)
    rng = np.random.default_rng(1)
    best = (0, 0.0, 0.0)
    for _ in range(4000):
        (xa, ya), (xb, yb) = pts[rng.choice(len(pts), 2, replace=False)]
        if abs(xb - xa) < 0.1:
            continue
        a = (yb - ya) / (xb - xa)
        b = ya - a * xa
        n = int((np.abs(pts[:, 1] - (a * pts[:, 0] + b)) < 0.003).sum())
        if n > best[0] and abs(a) < 0.15:
            best = (n, a, b)
    _, a, b = best
    keep = np.abs(pts[:, 1] - (a * pts[:, 0] + b)) < 0.004
    a, b = np.polyfit(pts[keep, 0], pts[keep, 1], 1)
    return float(a), float(b)


def masks():
    W, H = 960, 540
    day = cv2.imread(os.path.join(SRC, DAY))
    night = cv2.imread(os.path.join(SRC, NIGHT))
    d = cv2.resize(day, (W, H), interpolation=cv2.INTER_AREA)
    n = cv2.resize(night, (W, H), interpolation=cv2.INTER_AREA)
    # the two renderings are one frame: the same edges in the same place
    edge = lambda im: cv2.Canny(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 60, 150).astype(np.float32)
    (sx, sy), _ = cv2.phaseCorrelate(edge(d), edge(n))
    if abs(sx) > 0.5 or abs(sy) > 0.5:
        sys.exit(f'the day and night renderings are not the same frame (off by {sx:.2f}, {sy:.2f} px of {W}): they need a mask each')
    mask = np.full((H, W), cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = BOAT_BOX
    mask[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = cv2.GC_PR_BGD
    for x0, y0, x1, y1 in CORE:
        mask[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = cv2.GC_PR_FGD
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(d, mask, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    boat = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.float32)
    # GrabCut takes the hull's bright reflection for hull: everything under the boot stripe is water
    a, b = waterline(day)
    yy, xx = np.mgrid[0:H, 0:W]
    boat[yy / H > a * xx / W + b + 0.002] = 0
    boat = cv2.morphologyEx(boat, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    ys, xs = np.where(boat > 0)
    print(f'boat x {xs.min() / W:.3f} to {xs.max() / W:.3f}, y {ys.min() / H:.3f} to {ys.max() / H:.3f}; waterline y = {a:.4f} x + {b:.4f}; horizon {HORIZON}')

    def save(alpha, name, quality, size):
        al = cv2.resize(np.clip(alpha, 0, 1), size, interpolation=cv2.INTER_AREA)
        v = (al * 255).astype(np.uint8)
        path = os.path.join(PUB, 'hero', name)
        return v, path

    # 1. the weather veils' cut-out (as scripts/hero/wx-assets.py made it for the old posters): hull and house only,
    #    the edge just inside the hull, soft. Opaque = sea and sky, clear = boat.
    k = max(3, int(W * 0.015)) | 1
    solid = cv2.morphologyEx(boat, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    solid = cv2.GaussianBlur(cv2.erode(solid, np.ones((3, 3), np.uint8)), (0, 0), W * 0.006)
    v, path = save(1 - solid, 'wx-boat-l.v2.webp', 70, (480, 270))
    Image.fromarray(np.dstack([np.full_like(v, 255)] * 3 + [v]), 'RGBA').save(path, 'WEBP', quality=70, alpha_quality=70, method=6)
    print(os.path.basename(path), os.path.getsize(path), 'bytes')

    # 2. open water, for the shimmer: under the horizon, off the boat by a clear margin (the hull never moves), soft
    #    at the horizon and at the hull. White = water.
    water = (yy / H > HORIZON + 0.004).astype(np.float32)
    keep_off = cv2.dilate(boat, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    water[keep_off > 0] = 0
    water = cv2.GaussianBlur(water, (0, 0), W * 0.004)
    water[keep_off > 0] = 0  # the blur must not bring the hull's edge back in
    water[yy / H <= HORIZON] = 0
    v, path = save(water, 'water-l.v52.webp', 80, (640, 360))
    Image.fromarray(v, 'L').save(path, 'WEBP', quality=82, method=6)
    print(os.path.basename(path), os.path.getsize(path), 'bytes')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--only', help='comma-separated: posters, pics, masks')
    only = p.parse_args().only
    for name, run in (('posters', posters), ('pics', pics), ('masks', masks)):
        if not only or name in only.split(','):
            run()
