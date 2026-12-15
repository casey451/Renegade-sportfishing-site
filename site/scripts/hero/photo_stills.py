"""Hero stills from the masters' own photographed water (Dec 14, 2026: the code-drawn sea is retired).

Same frames, boat position and relights as make_plates.py, but nothing is drawn over the sea: the water in the
stills is the water in Casey's master pictures. Where a plate's frame reaches past its master, the sea is carried
outward from photographed water only:
  landscape  left and right of the master: the master's own open water from ahead of the bow, laid in as
             overlapping pieces (one wider, one turned round) and cross-faded at every join;
             below it: the open foreground water of the phone master (same scene, same light) in three
             overlapping pieces, each at its own size and one turned round so nothing repeats, colour-matched
             to the landscape master and blended in under the hull's reflection.
  portrait   the phone master's own last rows, eased downward over the bottom third (the 6% the frame adds).
Dawn, dusk and night: sky and boat from relight.py; the water keeps its photographed shapes and takes the hour's
colours (dark water, sky in the facets, foam in that hour's light).

Writes ../art/plates/baked/{time}-{plate}.png, then encode_stills.py puts them in public/hero/ inside the budgets.
Usage (from site/): python3 -I scripts/hero/photo_stills.py [--out DIR] [--only l,p] [--no-encode]
Needs numpy, opencv-python, Pillow. Reads ../art/processed/ (run letter-hull.py first).
"""
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_plates as mp  # noqa: E402
from relight import relight  # noqa: E402

LUMA = mp.LUMA
smoothstep = mp.smoothstep

# Each hour's water: darkest water, mid tone, the sky in the facets, foam, the haze at the horizon and how strong.
WATER = {
    'dusk': dict(deep=(0.035, 0.045, 0.1), mid=(0.11, 0.12, 0.23), sky=(0.64, 0.48, 0.54), foam=(1.0, 0.84, 0.72), haze=(0.62, 0.47, 0.52), k=0.55),
    'dawn': dict(deep=(0.04, 0.065, 0.12), mid=(0.2, 0.26, 0.38), sky=(0.9, 0.74, 0.64), foam=(0.8, 0.77, 0.8), haze=(0.66, 0.58, 0.58), k=0.55),
    'night': dict(deep=(0.006, 0.011, 0.024), mid=(0.02, 0.03, 0.055), sky=(0.085, 0.115, 0.18), foam=(0.2, 0.25, 0.34), haze=(0.045, 0.065, 0.11), k=0.6),
}
CLEAN_LEFT = 1000  # landscape master: columns of open water before the bow wave begins
# The phone master's foreground water under the landscape plate: (first frame column, scale, turned round, rows
# skipped). The scales differ so no wave appears twice at one size; 0.9 is the smallest that still reaches the
# bottom row. The two side pieces start lower in the phone picture, below its own hull's reflection; the middle
# piece keeps that reflection, which lands under this boat.
PIECES = [(-519, 1.12, True, 244), (1650, 0.9, False, 0), (3344, 1.0, False, 160)]
FEATHER = 250


def tri(m, period):
    """Mirror tiling: 0..period, back to 0, and again."""
    m = np.mod(m, 2 * period)
    return np.where(m < period, m, 2 * period - 1 - m)


def frame_day(plate):
    """The day picture in the plate's frame at source scale, boat matte and horizon row (frame px)."""
    P = mp.PLATES[plate]
    raw = mp.load(plate)
    boat_src, sky = mp.matte(raw.copy(), P)  # the copy takes make_plates' painted hull foot; the stills keep the photo's
    fx, fy, fw, fh = P['frame']
    full = dict(P, size=(fw, fh))
    return P, raw, mp.framed(raw, full, fill_sky=sky), mp.framed(boat_src, full), P['horizon'] - fy


def landscape():
    P, raw, big, boat, hz = frame_day('l')
    fx, fy, fw, fh = P['frame']
    h, w = raw.shape[:2]
    ox, oy = -fx, -fy
    bottom = oy + h  # first frame row below the master
    # 1. left and right of the master, on its own rows: its open water, mirrored at the edge
    rows = slice(hz, bottom)
    src_rows = slice(P['horizon'], h)
    # left: two pieces of that open water. A (set a quarter wider) cross-fades into the master's first 150 columns;
    # B (turned round, starting 150 columns in, so the join is no mirror) carries on to the frame's edge.
    sea_src = raw[src_rows]
    xs = np.arange(ox + 150, dtype=np.float32)
    b_cols = np.clip(CLEAN_LEFT - 1 - (xs - (ox - 1700)), 150, CLEAN_LEFT - 1)
    a_cols = np.clip((xs - (ox - 1100)) / 1.25, 0, CLEAN_LEFT - 1)
    yy = np.arange(sea_src.shape[0], dtype=np.float32)[:, None] + 0 * xs[None, :]
    pb = cv2.remap(sea_src, np.broadcast_to(b_cols, yy.shape).astype(np.float32), yy, cv2.INTER_LINEAR)
    pa = cv2.remap(sea_src, np.broadcast_to(a_cols, yy.shape).astype(np.float32), yy, cv2.INTER_CUBIC)
    ka = np.clip((xs - (ox - 1100)) / 250, 0, 1)[None, :, None]
    ext = pb * (1 - ka) + pa * ka
    km = np.clip((xs - ox) / 150, 0, 1)[None, :, None]
    big[rows, :ox + 150] = ext * (1 - km) + np.where(xs[None, :, None] >= ox, big[rows, :ox + 150], 0) * km
    # right: the stern is too close to the edge to mirror there, so open water from the left is laid in turned
    # round and cross-faded over the master's last 120 columns
    fade = 120
    n_right = fw - (ox + w) + fade
    patch = raw[src_rows][:, CLEAN_LEFT - 1 - np.arange(n_right)]
    k = np.clip(np.arange(n_right, dtype=np.float32) / fade, 0, 1)[None, :, None]
    x0 = ox + w - fade
    big[rows, x0:] = big[rows, x0:] * (1 - k) + patch * k
    # 2. the foreground: the phone master's open water under the whole width
    ph = mp.load('p')
    hp = mp.PLATES['p']['horizon']
    d0 = 540  # rows below the horizon where the phone water begins to show (under the hull's reflection)
    X, Y = np.meshgrid(np.arange(fw, dtype=np.float32), np.arange(hz + d0, fh, dtype=np.float32))
    fore = np.zeros((fh - hz - d0, fw, 3), np.float32)
    total = np.zeros((fh - hz - d0, fw, 1), np.float32)
    for start, scale, turned, skip in PIECES:
        col = (X - start) / scale
        inside = (col >= 0) & (col <= ph.shape[1] - 1)
        mapx = ((ph.shape[1] - 1 - col) if turned else col).astype(np.float32)
        mapy = (hp + (Y - hz + skip) / scale).astype(np.float32)
        assert mapy.max() < ph.shape[0] - 1, 'phone master has too little water for this frame'
        piece = cv2.remap(ph, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        wgt = (np.clip(np.minimum(col, ph.shape[1] - 1 - col) * scale / FEATHER, 0, 1) * inside)[..., None] + 1e-6 * inside[..., None]
        fore += piece * wgt
        total += wgt
    fore /= np.maximum(total, 1e-6)
    # match it to the landscape master where the two overlap (per channel, mean and spread)
    over = slice(0, bottom - (hz + d0))
    a_ref = big[hz + d0:bottom, ox:ox + w].reshape(-1, 3)
    b_ref = fore[over, ox:ox + w].reshape(-1, 3)
    gain = a_ref.std(0) / b_ref.std(0)
    fore = (fore - b_ref.mean(0)) * gain + a_ref.mean(0)
    d = (Y[:, :1] - hz)
    k = smoothstep(d0, (bottom - hz) - 6, d)[..., None]
    big[hz + d0:] = big[hz + d0:] * (1 - k) + fore * k
    return P, big, boat, hz


def portrait():
    P, raw, big, boat, hz = frame_day('p')
    fx, fy, fw, fh = P['frame']
    h, w = raw.shape[:2]
    have = h - P['horizon'] - 2  # rows of water in the master
    need = fh - hz  # rows of water in the frame
    d1 = int(have * 0.62)
    # below d1 the rows ease out: slope 1 falling evenly to m, so that the frame's last row is the master's last row
    L = need - d1
    m = 2 * (have - d1) / L - 1
    assert 0.3 < m <= 1, m
    d = np.arange(need, dtype=np.float32)
    t = np.clip((d - d1) / L, 0, 1)
    g = np.where(d < d1, d, d1 + L * (t - (1 - m) * t * t / 2))
    X, Y = np.meshgrid(np.arange(fw, dtype=np.float32), np.arange(need, dtype=np.float32))
    spread = (np.maximum(d, 1) / np.maximum(g, 1))[:, None]  # the same enlargement across as down the plane
    mapx = (fw / 2 + (X - fw / 2) / spread).astype(np.float32)
    mapy = (P['horizon'] + g[:, None] + 0 * X).astype(np.float32)
    water = cv2.remap(raw, mapx, mapy, cv2.INTER_CUBIC)
    keep = (d < d1)[:, None, None]
    big[hz:] = np.where(keep, big[hz:], water)
    return P, big, boat, hz


def grade_water(day, sea, hz_px, look):
    """The photographed water in another hour's colours: shapes from the picture, colours from the hour."""
    H, W = day.shape[:2]
    lum = day @ LUMA
    m = sea > 0.5
    lo, hi = np.percentile(lum[m][::97], [3, 97])
    t = np.clip((lum - lo) / (hi - lo), 0, 1.25)
    deep, mid, sky = (np.asarray(look[k], np.float32) for k in ('deep', 'mid', 'sky'))
    a = np.clip(t / 0.55, 0, 1)[..., None]
    b = np.clip((t - 0.55) / 0.7, 0, 1)[..., None]
    out = (deep * (1 - a) + mid * a) * (1 - b) + sky * b
    # foam: bright and colourless in the day picture
    white = smoothstep(0.5, 0.78, day.min(2))[..., None]
    out = out * (1 - white) + np.asarray(look['foam'], np.float32) * np.clip(lum, 0, 1)[..., None] ** 0.8 * white
    # haze toward the horizon
    d = (np.arange(H, dtype=np.float32) - hz_px)[:, None, None]
    hazed = np.exp(-np.clip(d, 0, None) / (0.022 * H)) * look['k']
    return out * (1 - hazed) + np.asarray(look['haze'], np.float32) * hazed


def build(plate):
    P, big, boat, hz = landscape() if plate == 'l' else portrait()
    W, H = P['size']
    day = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA if big.shape[1] >= W else cv2.INTER_CUBIC)
    boat = cv2.resize(boat, (W, H), interpolation=cv2.INTER_AREA)
    hzf = hz / big.shape[0]
    Y = (np.arange(H, dtype=np.float32) + 0.5)[:, None] / H
    sea = np.clip((Y - hzf) * H / 1.5 + 0.5, 0, 1) * (1 - boat)
    out = relight(day, boat, sea, hzf, plate)
    s3 = sea[..., None]
    for time, look in WATER.items():
        out[time] = out[time] * (1 - s3) + grade_water(day, sea, hzf * H, look) * s3
    return out


if __name__ == '__main__':
    arg = lambda name, default=None: sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else default
    out_dir = arg('out', os.path.join(mp.PLATES_DIR, 'baked'))
    os.makedirs(out_dir, exist_ok=True)
    for plate in arg('only', 'l,p').split(','):
        for time, img in build(plate).items():
            path = os.path.join(out_dir, f'{time}-{plate}.png')
            Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, compress_level=3)
            print('wrote', path, file=sys.stderr)
    if '--out' not in sys.argv and '--no-encode' not in sys.argv:
        subprocess.run([sys.executable, '-I', os.path.join(HERE, 'encode_stills.py')], check=True)
