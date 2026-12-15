"""Hero plates for the code-drawn scene (BUILD-PLAN 8a): from the lettered masters to what the bake step needs.

For each plate (l = landscape 16:9 from the landscape master, p = portrait 9:16 from the phone master) it writes:
  ../art/plates/{plate}-{time}.png     boat, sky and coast relit for dawn, day, dusk and night (the sea in these
                                       files is never seen: the water shader draws over it). Not committed.
  public/hero/sea-{plate}.v1.png       the matte the shader reads: R = sea (1 where water is drawn), G = boat.
  src/data/hero-geometry.json          horizon, waterline and boat box per plate, for the shader and the gulls.
Then `node scripts/hero/bake-stills.mjs` renders the water over each plate and encodes the stills.

The landscape master is 2:1 with the boat filling 64% of its width; the hero needs 16:9 with the boat at about
45% (DESIGN-DECISIONS O33), so the picture is set into a larger frame and the sky is carried outward (the sea
around it is drawn in code anyway). The phone master keeps its width and is moved up 6% (sky off the top, drawn sea
added below), which lifts the boat clear of the phone's headline stack.

Usage (from site/): python3 -I scripts/hero/make_plates.py [--debug]
Needs numpy, opencv-python, Pillow. Reads ../art/processed/ (run letter-hull.py first).
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
ROOT = os.path.normpath(os.path.join(SITE, '..'))
SRC = os.path.join(ROOT, 'art', 'processed')
PLATES_DIR = os.path.join(ROOT, 'art', 'plates')
LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)

# Measured on the lettered masters (source pixels). `cut` is where the photo's own foam begins on the hull; `water`
# is the waterline (the hull is painted on from one to the other, `boot` being the green boot stripe's height);
# `cam` is the camera's height in metres and focal length in plate heights, worked out from the boat's known
# length and `heading` (degrees the bow points toward the camera, off the picture plane). `frame` is the plate's window
# on the source (x, y, w, h); it may reach outside the picture.
PLATES = {
    'l': dict(
        file='renegade-master-landscape-lettered-v1.webp', horizon=1242, frame=(-1268, -90, 5411, 3044), size=(3840, 2160),
        stem=[(1222, 1450), (1255, 1550)], stern=[(3632, 1345), (3629, 1462), (3593, 1552)], boat_x=(1167, 3650), top=40, sheer=1345,
        cut=[(1262, 1588), (1320, 1586), (1380, 1558), (1600, 1558), (1660, 1578), (1720, 1590), (1960, 1596), (2020, 1618),
             (2200, 1630), (2450, 1634), (2500, 1630), (2800, 1606), (3000, 1597), (3300, 1572), (3590, 1552)],
        water=[(1262, 1600), (1600, 1626), (2000, 1640), (2450, 1638), (3000, 1600), (3400, 1578), (3600, 1558)],
        boot=[(1262, 30), (1960, 38), (2500, 32), (3000, 22), (3600, 12)], cam=(1.9, 1.5), heading=35,
    ),
    'p': dict(
        file='renegade-master-phone-9x16-lettered-v1.webp', horizon=1933, frame=(0, 230, 2160, 3840), size=(2160, 3840),
        stem=[(375, 2175), (410, 2275)], stern=[(1894, 2170), (1887, 2258)], boat_x=(340, 1930), top=1010, sheer=2125,
        cut=[(423, 2303), (470, 2303), (500, 2292), (600, 2292), (650, 2300), (700, 2306), (760, 2308), (790, 2316), (860, 2328),
             (1000, 2330), (1175, 2330), (1200, 2328), (1300, 2318), (1400, 2308), (1500, 2300), (1600, 2290), (1650, 2284),
             (1750, 2272), (1850, 2262), (1887, 2258)],
        water=[(423, 2312), (600, 2326), (860, 2334), (1175, 2332), (1400, 2310), (1650, 2286), (1890, 2258)],
        boot=[(423, 22), (1175, 22), (1500, 16), (1890, 10)], cam=(2.75, 1.22), heading=50,
    ),
}


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def load(plate):
    return np.asarray(Image.open(os.path.join(SRC, PLATES[plate]['file'])).convert('RGB')).astype(np.float32) / 255


def sky_rows(a, horizon, x0, x1):
    """The clear sky's colour on each row above the horizon: fitted where there is neither boat nor coast, carried down to the horizon."""
    h, w = a.shape[:2]
    cols = np.r_[0:max(8, x0 - 40), min(w - 8, x1 + 40):w] if x0 > 200 or x1 < w - 200 else np.r_[0:w]
    med = np.median(a[:horizon, cols], axis=1)
    ys = np.arange(horizon)
    clean = ys < horizon - int(0.045 * h)  # above the coast and the haze clouds
    out = np.empty((horizon, 3), np.float32)
    for c in range(3):
        fit = np.poly1d(np.polyfit(ys[clean][-int(0.3 * h):], med[clean][-int(0.3 * h):, c], 2))
        out[:, c] = np.where(clean, cv2.GaussianBlur(med[:, c].reshape(-1, 1), (0, 0), 6).ravel(), fit(ys))
    return out


def matte(a, P):
    """Boat matte (soft, 0..1) on the source picture."""
    h, w = a.shape[:2]
    hz = P['horizon']
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = a @ LUMA
    X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    bx0, bx1 = P['boat_x']
    boat = np.zeros((h, w), np.float32)

    # Above the horizon: whatever is not sky. In the coast rows only bright white or dark things count (the coast is haze-coloured).
    sky = sky_rows(a, hz, bx0, bx1)
    d = np.abs(a[:hz] - sky[:, None, :]).max(2)
    up = smoothstep(0.05, 0.12, d)
    coast = (Y[:hz] > hz - 0.04 * h)
    strong = smoothstep(0.75, 0.85, a[:hz].min(2)) + smoothstep(0.3, 0.2, lum[:hz])
    up = np.where(coast, np.minimum(up, np.clip(strong, 0, 1)), up)
    up[:, :bx0 - 10] = 0
    up[:, bx1 + 10:] = 0
    up[:P['top'] - 10] = 0
    boat[:hz] = up

    # Below it: whatever is not sea, inside the stem, the stern and the cut line.
    sea = (b > r + 0.06) & (b > g + 0.05) & ((lum < 0.6) | (b > r + 0.15))
    cx, cy = zip(*P['cut'])
    cut = np.interp(X[0], cx, cy)
    # The stem and the transom are straight: fit each where the hull stands clean against the sea (above the bow
    # splash, above the wake), and carry the line down to the water.
    ns = cv2.morphologyEx((~sea).astype(np.uint8), cv2.MORPH_OPEN, np.ones((1, 9), np.uint8))
    def edge(y0, y1, x0, x1, first):
        pts = []
        for y in range(y0, y1, 2):
            hit = np.where(ns[y, x0:x1])[0]
            if len(hit):
                pts.append((y, x0 + (hit[0] if first else hit[-1])))
        k, m = np.polyfit(*zip(*pts), 1)
        return lambda yy: k * yy + m
    stem_line = edge(P['sheer'] + int(0.012 * h), int(cut[0]) - int(0.03 * h), bx0 - 20, bx0 + int(0.1 * w), True)
    stern_line = edge(P['sheer'] + int(0.012 * h), P['sheer'] + int(0.045 * h), bx1 - int(0.06 * w), bx1 + 20, False)
    if len(P['stern']) > 2:  # a transom with a knuckle: measured points instead of one line
        sy, sx = zip(*[(y, x) for x, y in P['stern']])
        stern_line = lambda yy: np.interp(yy, sy, sx)
    line = lambda pts, y: stem_line(y) if pts is P['stem'] else stern_line(y)
    # above the sheer stripe only deep-blue far water shows between the rails; grey-blue metal (the anchor) is boat
    low = (~(sea & (b > r + 0.18))).astype(np.float32)
    low[Y > P['sheer']] = 0
    low[(Y < cut[None, :] + 0.5) == False] = 0
    low[(Y > P['sheer']) & (X < line(P['stem'], Y) - 1)] = 0
    low[(Y > P['sheer']) & (X > line(P['stern'], Y) + 1)] = 0
    low[:, :bx0 - 10] = 0
    low[:, bx1 + 10:] = 0
    low[:hz] = 0
    # inside the hull everything is boat, whatever its colour (shadowed blue-greys, the wet stripe)
    inside = (X > line(P['stem'], Y)) & (X < line(P['stern'], Y))
    # The photo's own bow wave hides the hull's foot. Paint the hull on down to the waterline (white topsides, then
    # the green boot stripe) so that every bit of foam on screen is drawn, and moves.
    wx, wy = zip(*P['water'])
    water = np.maximum(np.interp(X[0], wx, wy), cut)
    bx, bh = zip(*P['boot'])
    boot = np.interp(X[0], bx, bh)
    xa, xb = int(stem_line(cut[int(wx[0])])), int(wx[-1])
    cols = np.arange(xa, xb)
    above = np.stack([a[int(cut[x]) - 9:int(cut[x]) - 3, x].mean(0) for x in cols])
    is_teal = (above[:, 0] < 0.3) & (above[:, 1] > above[:, 0] + 0.08)
    white = above.copy()
    white[is_teal] = np.nan
    for c in range(3):  # carry white paint across the columns where the cut sits in the stripe
        ok = ~np.isnan(white[:, c])
        white[:, c] = cv2.GaussianBlur(np.interp(cols, cols[ok], white[ok, c]).astype(np.float32).reshape(1, -1), (0, 0), 12).ravel()
    rng = np.random.default_rng(5)
    for i, x in enumerate(cols):
        c0, w1 = int(cut[x]) - 3, int(np.ceil(water[x])) + 3
        if w1 <= c0:
            continue
        yy = np.arange(c0, w1, dtype=np.float32)
        t = np.clip((yy - (water[x] - boot[x])) / boot[x], 0, 1)[:, None]  # 0 at the stripe's top, 1 at the water
        teal = np.array([0.03, 0.30, 0.27], np.float32) * (1 - t) ** 1.5 + np.array([0.0, 0.07, 0.07], np.float32)
        k = np.clip(yy - (water[x] - boot[x]) + 0.5, 0, 1)[:, None]
        fill = white[i][None, :] * (1 - 0.05 * np.clip((yy - c0) / 40, 0, 1))[:, None] * (1 - k) + teal * k
        fill += rng.normal(0, 0.006, (len(yy), 1)).astype(np.float32)
        blend = np.clip((yy - c0) / 3, 0, 1)[:, None]
        ok = (x > stem_line(yy)) & (x < stern_line(yy))
        a[c0:w1, x][ok] = (a[c0:w1, x] * (1 - blend) + fill * blend)[ok]
    hull = (Y > P['sheer']) & (Y < water[None, :]) & inside
    low[hull] = 1
    boat[hz:] = low[hz:]

    solid = (boat > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid)
    main = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    near = cv2.dilate((lab == main).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0  # keeps antennas and rail ends that touch
    boat *= near
    return np.clip(cv2.GaussianBlur(boat, (0, 0), 0.8), 0, 1), sky


def framed(img, P, fill_sky=None, sea=(0.08, 0.2, 0.36), interp=cv2.INTER_AREA):
    """Sets the source picture into the plate's frame at the plate's size. The frame may crop the picture or reach
    outside it: sky is carried outward, sea is flat (it is never seen)."""
    fx, fy, fw, fh = P['frame']
    W, H = P['size']
    h, w = img.shape[:2]
    if (fx, fy, fw, fh) == (0, 0, w, h):
        return cv2.resize(img, (W, H), interpolation=interp)
    chans = 1 if img.ndim == 2 else img.shape[2]
    big = np.zeros((fh, fw, chans), np.float32)
    src = img.reshape(h, w, chans)
    sx0, sy0, sx1, sy1 = max(0, fx), max(0, fy), min(w, fx + fw), min(h, fy + fh)  # the part of the picture in the frame
    ox, oy = sx0 - fx, sy0 - fy  # where it lands
    pw, ph = sx1 - sx0, sy1 - sy0
    if fill_sky is not None:
        hz = P['horizon']
        big[:] = np.asarray(sea, np.float32)
        rows = fill_sky[sy0:hz]  # clean sky colour per source row
        n_sky = hz - sy0
        # each row keeps the picture's own edge colour beside it, easing to the clean sky farther out (so the coast ends in haze)
        edge = 48
        left = src[sy0:hz, sx0:sx0 + edge].mean(1)
        right = src[sy0:hz, sx1 - edge:sx1].mean(1)
        for side, colour, x_from, x_to in (('l', left, 0, ox), ('r', right, ox + pw, fw)):
            n = x_to - x_from
            if n <= 0:
                continue
            t = np.linspace(1, 0, n) if side == 'l' else np.linspace(0, 1, n)
            t = smoothstep(0, min(1, 420 / n), t)[None, :, None]
            big[oy:oy + n_sky, x_from:x_to] = colour[:, None, :] * (1 - t) + rows[:, None, :] * t
        big[oy:oy + ph, ox:ox + pw] = src[sy0:sy1, sx0:sx1]
        if oy > 0:  # sky above the picture: carry the top rows' gradient upward
            ys = np.arange(300)
            top = big[oy:oy + 300].mean(1)
            for c in range(3):
                k, m = np.polyfit(ys, top[:, c], 1)
                up = m + k * np.arange(-oy, 0)
                row = cv2.GaussianBlur(big[oy:oy + 40, :, c].mean(0).reshape(1, -1), (0, 0), 25).ravel()
                big[:oy, :, c] = row[None, :] + (up - m)[:, None]
        rng = np.random.default_rng(3)
        pad = np.ones((fh, fw), bool)
        pad[oy:oy + ph, ox:ox + pw] = False
        pad[oy + n_sky:] = False
        big[pad] += (rng.normal(0, 0.004, (int(pad.sum()), 1))).astype(np.float32)
    else:
        big[oy:oy + ph, ox:ox + pw] = src[sy0:sy1, sx0:sx1]
    out = cv2.resize(big, (W, H), interpolation=interp)
    return out if chans > 1 else out.reshape(H, W)


def to_plate(P, pts):
    fx, fy, fw, fh = P['frame']
    return [[round((x - fx) / fw, 5), round((y - fy) / fh, 5)] for x, y in pts]


def waterline(P):
    """The waterline for the shader: v = c0 + c1 q + c2 q^2 + c3 q^3 with q = u - mid, between the stem (u0) and the stern (u1)."""
    pts = np.array(to_plate(P, P['water']))
    u0, u1 = pts[0, 0], pts[-1, 0]
    mid = (u0 + u1) / 2
    uu = np.linspace(u0, u1, 60)
    c = np.polyfit(uu - mid, np.interp(uu, pts[:, 0], pts[:, 1]), 3)[::-1]
    return dict(u0=round(float(u0), 5), u1=round(float(u1), 5), mid=round(float(mid), 5), c=[round(float(k), 5) for k in c])


def build(plate, debug=False):
    P = PLATES[plate]
    a = load(plate)
    boat_src, sky = matte(a, P)  # also paints the hull's foot into `a`
    day = framed(a, P, fill_sky=sky)
    boat = framed(boat_src, P)
    W, H = P['size']
    fx, fy, fw, fh = P['frame']
    hz = (P['horizon'] - fy) / fh
    Y = (np.arange(H, dtype=np.float32) + 0.5)[:, None] / H
    sea = np.clip((Y - hz) * H / 1.5 + 0.5, 0, 1) * (1 - boat)
    return P, a, day, boat, sea, hz, sky


def write_matte(plate, boat, sea):
    h, w = boat.shape
    small = (960, 540) if w > h else (540, 960)
    m = np.dstack([cv2.resize(sea, small, interpolation=cv2.INTER_AREA), cv2.resize(boat, small, interpolation=cv2.INTER_AREA), np.zeros(small[::-1], np.float32)])
    path = os.path.join(SITE, 'public', 'hero', f'sea-{plate}.v1.png')
    Image.fromarray((m * 255 + 0.5).astype(np.uint8)).quantize(64, dither=Image.Dither.NONE).save(path, optimize=True)
    return path


if __name__ == '__main__':
    debug = '--debug' in sys.argv
    os.makedirs(PLATES_DIR, exist_ok=True)
    geometry = {}
    for plate in PLATES:
        P, a, day, boat, sea, hz, sky = build(plate, debug)
        W, H = P['size']
        from relight import relight  # noqa: E402  (beside this file)
        for time, img in relight(day, boat, sea, hz, plate).items():
            Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(PLATES_DIR, f'{plate}-{time}.png'), compress_level=3)
        path = write_matte(plate, boat, sea)
        fx, fy, fw, fh = P['frame']
        geometry[plate] = dict(
            aspect=round(W / H, 5), horizon=round(hz, 5), water=waterline(P), cam=list(P['cam']), heading=P['heading'],
            boat=[round((P['boat_x'][0] - fx) / fw, 4), round((P['top'] - fy) / fh, 4), round((P['boat_x'][1] - fx) / fw, 4)],
        )
        print(f'{plate}: horizon {hz:.4f}, matte {os.path.getsize(path)} bytes', file=sys.stderr)
        if debug:
            vis = day.copy()
            vis[..., 0] = np.maximum(vis[..., 0], boat * 0.9)
            vis[..., 2] = np.maximum(vis[..., 2] * (1 - sea * 0.6), 0)
            vis[..., 1] = vis[..., 1] * (1 - sea * 0.6) + sea * 0.6
            Image.fromarray((np.clip(vis, 0, 1) * 255).astype(np.uint8)).save(f'/tmp/w/matte_{plate}.jpg', quality=88)
    with open(os.path.join(SITE, 'src', 'data', 'hero-geometry.json'), 'w') as f:
        json.dump(geometry, f, indent=1)
        f.write('\n')
