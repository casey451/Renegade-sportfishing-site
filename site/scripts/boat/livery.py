#!/usr/bin/env python3
"""The Renegade's livery on our own boat pictures (Casey, Dec 17: "the home screen boat graphics. Change what we
have to look like this one", then, asked which part: "The boat's paint job").

What goes on the boat, as on Jimmy's Version 23 rendering (../art/v23/boat.webp):
  hull         one lockup, stacked as Jimmy stacks it (Casey, Dec 18, with a screenshot of the hero: "put the bird
               part under renegade on the bottom and have it more positioned like Jimmy did"): the brush RENEGADE in
               black on top, the bird between its two mustard wedges centred under the word, COAST TO COAST under
               that. On the hull side below the rub rail, toward the bow, in the wedge above the bow's spray rail,
               about 0.7 of the hull side's depth high, the scale Jimmy gives it against his hull (his Version 51
               rendering, ../art/v51/renegade-offshore-antennas.webp, and boat.webp). Ours is a longer, lower hull,
               so the block is shorter along it than his; nothing is stretched to make up for that.
               (Dec 17's version ran the bird beside the word. Retired.)
  aft cabin    the same lockup, small, centred on the clean panel aft of the cabin windows: across, between the
               last window and the pipe; up and down, between the fitting under the roof and the vent strip
               (Casey, Dec 18: "Make the logo on the top of the boat more centered on that section").
  rub rail     and boot stripe: green becomes black (the real boat has no green on her).

Jimmy's own artwork, nothing retyped or redrawn (../art/v23/, read only, never written):
  wordmark.png   the brush RENEGADE (the SPORTFISHING line under it is left off, as on the boat)
  bird.png       the bird (the two slivers of the logo's arc in its top corners are left off)
  boat.webp      COAST TO COAST in the boat's own serif capitals, and the two wedges, lifted as mattes from the
                 rendering's hull. The official logo files set the line in a plain sans in mustard, under an arc;
                 the boat does not, and the boat is what Casey pointed at.
This is the ONE exception to the "scaled in proportion and nothing else" rule for Jimmy's artwork (CLAUDE.md):
on the hull the pieces are laid in perspective and take the picture's light, as paint does. Hull livery only.

Paint, not a sticker: the mattes are multiplied into the picture, so the hull's shading, the water's light
playing on it and the picture's grain all show through, and the edges are as soft as the picture's own.

Usage (from site/):  python3 -I scripts/boat/livery.py [--only master,rest]
  master  ../art/master/renegade-master-landscape-v1.webp  ->  ../art/processed/renegade-master-landscape-livery-v3.webp
          (the old serif name ChatGPT put on that master is painted out first, as letter-hull.py did)
  rest    ../art/boat/at-rest-golden-blank.webp            ->  ../art/boat/at-rest-golden-livery-v3.webp
          (the dusk loop's start still, Runway round 3 "still-golden-l", scaled to 3840, no lettering)
Then scripts/boat/make_boat.py cuts the pages' pictures from those two. The hero loops are lettered frame by
frame with the same mattes and paint (outside the repo: /home/claude/rw/livery/, notes.md "Dec 17, the livery").
Needs numpy, opencv-python, Pillow.
"""
import argparse
import importlib.util
import os
import sys

import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
V23 = os.path.join(ROOT, 'art', 'v23')

BLACK = np.array([0.085, 0.075, 0.07], np.float32)  # B, G, R: the black paint as a fraction of the white hull under it
MUSTARD = np.array([0.31, 0.55, 0.79], np.float32)  # the wedges, measured on boat.webp against its own white hull
STRENGTH = 0.97


# ---- the pieces ------------------------------------------------------------------------------------------
def _trim(a, pad=6, th=0.02):
    ys, xs = np.where(a > th)
    return np.pad(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], pad)


def _fit(a, w):
    """Scaled in proportion to width w."""
    h = round(a.shape[0] * w / a.shape[1])
    return cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA if w < a.shape[1] else cv2.INTER_LANCZOS4).clip(0, 1)


def _put(canvas, a, x, y):
    h, w = a.shape
    canvas[y:y + h, x:x + w] = np.maximum(canvas[y:y + h, x:x + w], a)


_PIECES = None


def pieces():
    """word, bird, tag, wedges: mattes 0..1."""
    global _PIECES
    if _PIECES:
        return _PIECES
    w = np.asarray(Image.open(os.path.join(V23, 'wordmark.png')).convert('RGBA')).astype(np.float32) / 255
    al = w[..., 3]
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0.1).astype(np.uint8), 8)
    keep = np.zeros(al.shape, bool)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_TOP] < 90:  # RENEGADE's shapes start in the top rows; SPORTFISHING's start under them
            keep |= lab == i
    word = _trim(al * (cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0))

    b = np.asarray(Image.open(os.path.join(V23, 'bird.png')).convert('RGBA')).astype(np.float32) / 255
    cream = (b[..., 3] > 0.1) & (b[..., 2] > 0.7)  # the bird is cream; the arc's slivers are mustard
    n, lab, st, _ = cv2.connectedComponentsWithStats(cream.astype(np.uint8), 8)
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    bird = _trim(b[..., 3] * (cv2.dilate((lab == big).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0))

    s = 4  # the rendering's hull lettering, four times up
    im = np.asarray(Image.open(os.path.join(V23, 'boat.webp')).convert('RGB')).astype(np.float32) / 255
    c = cv2.resize(im[730:905, 640:1250], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
    lum = c.mean(2)
    white = cv2.GaussianBlur(cv2.dilate(lum, np.ones((61, 61), np.uint8)), (0, 0), 40)
    must = np.clip(((c.max(2) - c.min(2)) - 0.10) / 0.22, 0, 1)
    dark = np.clip((white - lum) / (white - 0.06), 0, 1) * (1 - must)
    dark = np.clip((dark - 0.06) / 0.86, 0, 1)
    tag = np.clip((dark[540:660, 560:1900] - 0.22) / 0.7, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((tag > 0.3).astype(np.uint8), 8)  # the letters; not the tip of the rendering's bird above them
    letters = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_HEIGHT] > 45])
    tag = tag * cv2.dilate(letters.astype(np.uint8), np.ones((7, 7), np.uint8))
    wedges = np.clip((must[395:535, 110:2340] - 0.3) / 0.6, 0, 1)
    _PIECES = word, bird, tag, wedges
    return _PIECES


WORD_W = 2190  # the art scale: RENEGADE this wide


def block():
    """The bird between the wedges, COAST TO COAST under them: (black, mustard)."""
    _, bird, tag, wedges = pieces()
    w = wedges.shape[1]
    k = np.zeros((420, w), np.float32)
    m = np.zeros_like(k)
    _put(m, wedges, 0, 45)
    b = _fit(bird, 600)
    _put(k, b, (w - 600) // 2 + 8, 0)
    _put(k, tag, (w - tag.shape[1]) // 2 + 10, b.shape[0] + 50)
    bottom = np.where((k + m).sum(1) > 0)[0].max() + 1
    return k[:bottom], m[:bottom]


def stack(tuck=70):
    """The lockup, on the hull and on the aft cabin alike (v51, Dec 18): RENEGADE over the block, the bird
    centred under the word, as Jimmy stacks them."""
    word = _fit(pieces()[0], WORD_W)
    k2, m2 = block()
    w, h = max(WORD_W, k2.shape[1]), word.shape[0] + k2.shape[0] - tuck
    k = np.zeros((h, w), np.float32)
    m = np.zeros_like(k)
    _put(k, word, (w - WORD_W) // 2, 0)
    _put(k, k2, (w - k2.shape[1]) // 2, word.shape[0] - tuck)
    _put(m, m2, (w - k2.shape[1]) // 2, word.shape[0] - tuck)
    return k, m


# ---- onto a picture --------------------------------------------------------------------------------------
def quad(cx, cy, h, aspect, slope, taper, fore):
    """The lockup's centre, its height at the forward end, its width over height, the top edge's fall going aft
    (dy/dx), how much the side narrows by the aft end, and how much the view shortens its length."""
    length = h * aspect * fore
    x0, x1 = cx - length / 2, cx + length / 2
    y0 = cy - h / 2 - slope * length / 2 * (1 + taper) / 2 + h * (1 - taper) / 4  # so the middle of the quad is (cx, cy)
    y1 = y0 + slope * length
    return [(x0, y0), (x1, y1), (x1, y1 + h * taper), (x0, y0 + h)]


def warp(shape, mats, q):
    """Mattes drawn on one canvas, laid into the quad q (TL, TR, BR, BL) of a picture of this shape."""
    hh, ww = shape
    h, w = mats[0].shape
    m = cv2.getPerspectiveTransform(np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32), np.array(q, np.float32))
    sc = h / max(1.0, float(np.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])))  # art px per picture px
    out = []
    for a in mats:
        if sc > 1:
            a = cv2.GaussianBlur(a, (0, 0), 0.45 * sc)
        out.append(cv2.warpPerspective(a, m, (ww, hh), flags=cv2.INTER_LINEAR))
    return out


def mattes(shape, lay):
    """(black, mustard) for a whole picture. lay: {'hull': {...}, 'cabin': {...}} in that picture's pixels."""
    ks, ms = stack()
    k = np.zeros(shape, np.float32)
    m = np.zeros(shape, np.float32)
    for part in ('hull', 'cabin'):
        c = lay.get(part)
        if c:
            k2, m2 = warp(shape, [ks, ms], quad(c['cx'], c['cy'], c['h'], ks.shape[1] / ks.shape[0], c['slope'], c['taper'], c['fore']))
            k, m = np.maximum(k, k2), np.maximum(m, m2)
    return k, m


def degreen(im, region=None):
    """The green rub rail and boot stripe become black. Keyed on the hue, pixel by pixel. im: float BGR 0..255."""
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    # green or teal paint: clearly more green than red, and not the blue of the sea or of a shadow on white
    green = np.clip((g - r - 9) / 16, 0, 1) * np.clip((g - b + 14) / 14, 0, 1)
    if region is not None:
        green = green * region
    lum = (0.114 * b + 0.587 * g + 0.299 * r) * 0.5
    return im * (1 - green[..., None]) + lum[..., None] * green[..., None] * np.array([1.0, 0.97, 0.95], np.float32)


def paint(im, k, m):
    """im: float BGR. Black, then mustard, multiplied in."""
    o = im * (1 - (k * STRENGTH)[..., None] * (1 - BLACK))
    return o * (1 - (m * STRENGTH)[..., None] * (1 - MUSTARD))


# ---- the hero's stills (the loops' day pictures): where the livery sits, in each still's own pixels ------------
# landscape 3840 x 2160, phone 2160 x 3840 (/home/claude/rw/renegade-drift-{landscape,phone}.jpg)
DRIFT = {
    'l': dict(hull=dict(cx=2175, cy=1389, h=142, slope=0.022, taper=0.93, fore=0.88),
              cabin=dict(cx=2873, cy=1027, h=72, slope=0.045, taper=0.98, fore=0.9)),
    'p': dict(hull=dict(cx=860, cy=1927, h=112, slope=0.019, taper=0.93, fore=0.88),
              cabin=dict(cx=1372, cy=1640, h=54, slope=0.03, taper=0.98, fore=0.9)),
}
# the underway master, 3840 x 1920
MASTER = dict(hull=dict(cx=1985, cy=1449, h=160, slope=0.03, taper=0.9, fore=0.88),
              cabin=dict(cx=2762, cy=1043, h=78, slope=0.075, taper=0.97, fore=0.9))


def _soften(k, m, s):
    return (cv2.GaussianBlur(k, (0, 0), s), cv2.GaussianBlur(m, (0, 0), s)) if s else (k, m)


def master():
    """The underway master: old serif name painted out, livery on."""
    spec = importlib.util.spec_from_file_location('lh', os.path.join(HERE, '..', 'hero', 'letter-hull.py'))
    lh = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(lh)
    cfg = lh.MASTERS['l']
    a = np.asarray(Image.open(os.path.join(ROOT, 'art', 'master', cfg['file'])).convert('RGB')).astype(np.float32) / 255
    h, w = a.shape[:2]
    x0, x1, cap, stripe = lh.band(a, cfg['horizon'])
    span = x1 - x0
    U = lambda x: (np.asarray(x, np.float32) - x0) / span
    # letter-hull.py's paint-out, unchanged: anything in the bulwark band darker than the paint around it is the old name
    fa, fb = cfg['paint_out']
    xa, xb = int(x0 + fa * span), int(x0 + fb * span)
    ya, yb = int(cap(U(xa)) - 4), int(stripe(U(xb)) + 2)
    X, Y = np.meshgrid(np.arange(xa, xb), np.arange(ya, yb))
    inside = (Y > cap(U(X)) + 7) & (Y < stripe(U(X)) - 3)
    patch = a[ya:yb, xa:xb]
    lum = patch.max(2)
    around = cv2.medianBlur((np.clip(lum, 0, 1) * 255).astype(np.uint8), 61).astype(np.float32) / 255
    dark = (lum < around - 0.035) & inside
    mask = cv2.dilate(dark.astype(np.uint8), np.ones((15, 15), np.uint8)) * inside.astype(np.uint8)
    fixed = cv2.inpaint((patch * 255).astype(np.uint8), mask * 255, 12, cv2.INPAINT_NS).astype(np.float32) / 255
    fixed = cv2.GaussianBlur(fixed, (0, 0), sigmaX=14, sigmaY=3)
    grain = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, patch.shape[:2]).astype(np.float32), (0, 0), 0.8) * 0.006
    feather = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 4)[..., None]
    a[ya:yb, xa:xb] = patch * (1 - feather) + (fixed + grain[..., None]) * feather

    im = a[..., ::-1] * 255
    region = np.zeros((h, w), np.float32)
    region[1150:1700, 1100:3750] = 1  # the hull; the sea outside it keeps its colour
    k, m = _soften(*mattes((h, w), MASTER), 0.8)
    out = paint(degreen(im, cv2.GaussianBlur(region, (0, 0), 8)), k, m)
    path = os.path.join(ROOT, 'art', 'processed', 'renegade-master-landscape-livery-v3.webp')
    Image.fromarray(np.clip(out[..., ::-1] + 0.5, 0, 255).astype(np.uint8)).save(path, quality=93, method=6)
    print(path, os.path.getsize(path) // 1024, 'KB', file=sys.stderr)


def rest():
    """The boat at rest at golden hour: the same pose as the landscape drift still, so the same layout."""
    im = cv2.imread(os.path.join(ROOT, 'art', 'boat', 'at-rest-golden-blank.webp')).astype(np.float32)
    h, w = im.shape[:2]
    region = np.zeros((h, w), np.float32)
    region[1150:1560, 1400:3720] = 1
    k, m = _soften(*mattes((h, w), DRIFT['l']), 0.7)
    out = paint(degreen(im, cv2.GaussianBlur(region, (0, 0), 8)), k, m)
    path = os.path.join(ROOT, 'art', 'boat', 'at-rest-golden-livery-v3.webp')
    Image.fromarray(np.clip(out[..., ::-1] + 0.5, 0, 255).astype(np.uint8)).save(path, quality=93, method=6)
    print(path, os.path.getsize(path) // 1024, 'KB', file=sys.stderr)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--only', default='master,rest')
    for name in ap.parse_args().only.split(','):
        {'master': master, 'rest': rest}[name]()
