"""Letters RENEGADE onto the hull of every master vessel image (BUILD-PLAN 8a).

The name goes where DAIWA PACIFIC is on the real boat: on the bulwark, between the teak cap rail and the green
sheer stripe, forward of the cabin front, at the real lettering's height (about 0.9 of the band for the whole
brush word, swashes included). It follows the hull: the band's two edges are found in the picture and the word
is drawn between them, so it narrows and tightens going aft exactly as the bulwark does. It is laid in like
paint: the hull's own shading and grain show through it and its edges are as soft as the picture's.

The gull mark and COAST TO COAST are left off: at the real livery size the whole band is about 1/20 of the
boat's height, and they would be specks. The word is lifted from Jimmy's logo card until the vector logo
arrives; then run it again with --logo FILE (a PNG or WebP of the word alone: dark on transparent, or light
on black as on the card; export the vector to a PNG about 2,000 px wide first).

Usage (from site/):  python3 -I scripts/hero/letter-hull.py [--logo FILE] [--ink R,G,B] [--only l,p,t34,t43]
Reads ../art/master/, writes ../art/processed/renegade-master-*-lettered-v1.webp (the three upscaled masters at
half size, which is still twice their real detail). Needs numpy, opencv-python, Pillow.
"""
import argparse
import os
import sys

import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
CARD = os.path.join(ROOT, 'source-images', '78ea0ace-image.jpg')
CARD_BOX = (200, 900, 880, 1130)  # the card's RENEGADE / SPORTFISHING block
OUT = os.path.join(ROOT, 'art', 'processed')

# Per master: file, horizon row, where the word ends going aft (as a fraction of the sheer stripe's length from
# the stem: just forward of the cabin front, as on the real boat), output scale, and whether an old name must
# be painted out first (ChatGPT lettered the landscape master in a plain serif).
MASTERS = {
    'l': dict(file='renegade-master-landscape-v1.webp', horizon=1242, aft=0.285, scale=1, paint_out=(0.07, 0.36)),
    'p': dict(file='renegade-master-phone-9x16-v1.webp', horizon=3866, aft=0.285, scale=0.5),
    't34': dict(file='renegade-master-tablet-3x4-v1.webp', horizon=3891, aft=0.285, scale=0.5),
    't43': dict(file='renegade-master-tablet-4x3-v1.webp', horizon=2703, aft=0.285, scale=0.5),
}
FILL = 0.9  # the word's full height (R's tail to the top of the swashes) over the band's height
DROP = 0.02  # centre of the word below the centre of the band, in band heights


def card_word():
    """RENEGADE alone, lifted from the logo card: the four big shapes (R-E-N-E-G, A, D, E), as alpha 0..1."""
    a = np.asarray(Image.open(CARD).convert('RGB').crop(CARD_BOX)).astype(np.float32) / 255
    peak = a.max(2)
    n, lab, st, _ = cv2.connectedComponentsWithStats((peak > 0.35).astype(np.uint8))
    keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 3000 and st[i, cv2.CC_STAT_TOP] < 60]
    sel = np.isin(lab, keep)
    sel = cv2.dilate(sel.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0  # keep each shape's soft edge
    alpha = np.clip((peak - 0.1) / 0.6, 0, 1) * sel
    ys, xs = np.where(alpha > 0.05)
    return alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def file_word(path):
    im = Image.open(path)
    if im.mode in ('RGBA', 'LA') and np.asarray(im.getchannel('A')).min() < 250:
        alpha = np.asarray(im.getchannel('A')).astype(np.float32) / 255
    else:
        g = np.asarray(im.convert('L')).astype(np.float32) / 255
        alpha = g if np.median(g) < 0.5 else 1 - g  # light on dark, or dark on light
    ys, xs = np.where(alpha > 0.05)
    return alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def band(a, horizon):
    """The bulwark band: for each column of the sheer stripe, the teak cap's lower edge and the stripe's upper edge."""
    h, w = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    teal = ((r < 0.2) & (g > r + 0.08) & (g > b - 0.04) & (g < 0.6)).astype(np.uint8)
    teal[:horizon - int(0.02 * h)] = 0
    long = cv2.morphologyEx(cv2.dilate(teal, np.ones((3, 1), np.uint8)), cv2.MORPH_OPEN, np.ones((1, max(9, w // 50)), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(long)
    wide = [i for i in range(1, n) if st[i, cv2.CC_STAT_WIDTH] > w * 0.15]
    sheer = lab == min(wide, key=lambda i: st[i, cv2.CC_STAT_TOP])  # the upper of the two green stripes
    xs = np.where(sheer.any(0))[0]
    top = np.array([np.argmax(sheer[:, x]) for x in xs])
    teak = np.full(len(xs), -1)
    for i, (x, t) in enumerate(zip(xs, top)):
        col = a[max(0, t - int(0.08 * h)):t, x]
        hit = np.where((col[:, 0] - col[:, 2] > 0.14) & (col[:, 0] > 0.35))[0]
        if len(hit):
            teak[i] = t - len(col) + hit.max() + 1
    ok = teak > 0
    # Smooth curves through the edges (the hull is fair; the detections are not)
    u = (xs - xs[0]) / (xs[-1] - xs[0])
    stripe = np.poly1d(np.polyfit(u, top, 4))
    cap = np.poly1d(np.polyfit(u[ok], teak[ok], 4))
    return xs[0], xs[-1], cap, stripe


def letter(key, word, ink):
    m = MASTERS[key]
    a = np.asarray(Image.open(os.path.join(ROOT, 'art', 'master', m['file'])).convert('RGB')).astype(np.float32) / 255
    h, w = a.shape[:2]
    x0, x1, cap, stripe = band(a, m['horizon'])
    span = x1 - x0
    U = lambda x: (np.asarray(x, np.float32) - x0) / span
    soft = 1.0 if m['scale'] == 1 else 2.2  # the upscaled masters are about this much softer

    if m.get('paint_out'):
        fa, fb = m['paint_out']
        xa, xb = int(x0 + fa * span), int(x0 + fb * span)
        ya, yb = int(cap(U(xa)) - 4), int(stripe(U(xb)) + 2)
        X, Y = np.meshgrid(np.arange(xa, xb), np.arange(ya, yb))
        inside = (Y > cap(U(X)) + 7) & (Y < stripe(U(X)) - 3)
        patch = a[ya:yb, xa:xb]
        # Anything in the band darker than the paint around it is old lettering (with its soft halo)
        lum = patch.max(2)
        around = cv2.medianBlur((np.clip(lum, 0, 1) * 255).astype(np.uint8), 61).astype(np.float32) / 255
        dark = (lum < around - 0.035) & inside
        mask = cv2.dilate(dark.astype(np.uint8), np.ones((15, 15), np.uint8)) * inside.astype(np.uint8)
        fixed = cv2.inpaint((patch * 255).astype(np.uint8), mask * 255, 12, cv2.INPAINT_NS).astype(np.float32) / 255
        # Inpainting leaves faint ridges and no grain: smooth it along the hull, then lay the picture's grain back
        fixed = cv2.GaussianBlur(fixed, (0, 0), sigmaX=14, sigmaY=3)
        rng = np.random.default_rng(7)
        grain = cv2.GaussianBlur(rng.normal(0, 1, patch.shape[:2]).astype(np.float32), (0, 0), 0.8) * 0.006
        feather = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 4)[..., None]
        a[ya:yb, xa:xb] = patch * (1 - feather) + (fixed + grain[..., None]) * feather

    # Where the word sits: its aft end just forward of the cabin front, running forward from there.
    wh, ww = word.shape
    xe = x0 + m['aft'] * span
    bh = lambda x: stripe(U(x)) - cap(U(x))
    # logo px per picture px is wh / (FILL * band height); walk forward from the aft end until the word is used up
    xs = np.arange(int(xe), x0, -1, dtype=np.float32)
    lx_from_aft = np.cumsum(wh / (FILL * bh(xs)))
    xs_start = int(xs[np.searchsorted(lx_from_aft, ww)])
    cols = np.arange(xs_start - 4, int(xe) + 5, dtype=np.float32)
    lx = ww - np.interp(cols, xs[::-1], lx_from_aft[::-1], left=ww + 50, right=-50)
    ya, yb = int(cap(U(cols)).min()) - 2, int(stripe(U(cols)).max()) + 2
    rows = np.arange(ya, yb, dtype=np.float32)
    C, R = np.meshgrid(cols, rows)
    v = (R - cap(U(C))) / bh(C)  # 0 at the cap, 1 at the stripe
    ly = ((v - (0.5 + DROP)) / FILL + 0.5) * wh
    mapx = np.broadcast_to(lx, C.shape).astype(np.float32)
    scale = wh / (FILL * float(bh(cols).mean()))  # logo px per picture px
    pre = cv2.GaussianBlur(word, (0, 0), max(0.01, 0.5 * scale)) if scale > 1 else word
    alpha = cv2.remap(pre, mapx, ly.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.55 * soft)

    # Paint, not a sticker: the hull's light falls across the letters, its grain shows through, the coat is a touch uneven.
    xa = int(cols[0])
    patch = a[ya:yb, xa:xa + len(cols)]
    lum = patch @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    smooth = cv2.GaussianBlur(lum, (0, 0), 6 * soft)
    detail = np.clip(lum / np.maximum(smooth, 1e-3), 0.85, 1.15)
    shade = np.clip(smooth / np.median(smooth), 0.7, 1.3) ** 0.8
    rng = np.random.default_rng(11)
    coat = cv2.GaussianBlur(rng.normal(0, 1, lum.shape).astype(np.float32), (0, 0), 3 * soft)
    coat = 1 + 0.05 * coat / (np.abs(coat).max() + 1e-6)
    sky = np.array([0.55, 0.66, 0.85], np.float32)  # gloss paint picks up a little sky
    paint = (np.asarray(ink, np.float32) * shade[..., None] * coat[..., None] + 0.035 * sky) * detail[..., None]
    k = (alpha * 0.97)[..., None]
    a[ya:yb, xa:xa + len(cols)] = patch * (1 - k) + paint * k

    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    if m['scale'] != 1:
        out = out.resize((round(w * m['scale']), round(h * m['scale'])), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, m['file'].replace('-v1.webp', '-lettered-v1.webp'))
    out.save(path, quality=93, method=6)
    box = [xs_start, ya, int(xe), yb]
    print(f'{key}: word at x {box[0]}-{box[2]}, y {box[1]}-{box[3]} of {w}x{h}; band {bh(cols).mean():.0f} px; {path} {os.path.getsize(path) // 1024} KB', file=sys.stderr)
    return box


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--logo')
    ap.add_argument('--ink', default='0.07,0.075,0.085')
    ap.add_argument('--only', default='l,p,t34,t43')
    args = ap.parse_args()
    word = file_word(args.logo) if args.logo else card_word()
    for key in args.only.split(','):
        letter(key, word, [float(c) for c in args.ink.split(',')])
