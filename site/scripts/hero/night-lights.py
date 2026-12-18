"""Where the Renegade's night lights sit in the night loop, frame by frame (Dec 18): the data the hero's night
lighting is placed with. Usage (from site/): python3 -I scripts/hero/night-lights.py [--debug OUT_DIR]

Jimmy, Dec 18: "for night feature we will have stern underwater color changing lights, natural lighting in the
galley and red lights in the wheel house." Casey: keep our hero video. So the light is laid over OUR night loop
in code (src/scripts/lights.ts, hero.css, the `stern-lights` effect in motion.css), and it has to stay on the
boat while she rides the swell. This script measures, from the loops themselves (the local copy in
public/hero/video/, the H.264 encodes), and writes src/data/hero-lights.json:

  { "fps": 24, "p": { "frames": 225, "step": 3,
      "wheel":  [[[x, y], ...], ...]   the wheelhouse windows (dark panes of the upper house), frame 1
      "galley": [[[x, y], ...], ...]   the lit lower-cabin windows on the house side, frame 1
      "stern":  [x, y]                 the hull's aft corner at the waterline, frame 1
      "hull":   n                      the hull's length, bow to stern, as a part of the plate's width
      "keel":   [x, y]                 a point on the waterline one hull-height forward of it (the waterline's slope)
      "pose":   [[a, b, c, d, e, f], ...] }, "l": { ... } }

  x and y are fractions of the plate (0 0 top left). `pose` is the boat's place in every `step`th frame relative
  to frame 1: a point (x, y) of frame 1 is at (a x + c y + e, b x + d y + f) in that frame (the order of a CSS
  matrix()). The loop closes, so the pose after the last entry is the first.

How: the windows are found in frame 1 by what they are (dark panes ringed by the white upper house; warm lit
panes under them), the stern as the aft end of the hull's white side, then the rigid upper boat is tracked
through the loop (an affine fit by ECC, each frame started from the one before, smoothed over the loop's seam).
Run again whenever the night loop is replaced, then look at the --debug pictures: the outlines must sit on the
windows and the cross on the stern's waterline in every sheet. `npm run test:scene` fails if the data is missing
or does not match the loop's length. Needs ffmpeg, numpy, opencv-python, scipy."""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import gaussian_filter1d

SITE = Path(__file__).resolve().parents[2]
VIDEO = SITE / "public" / "hero" / "video" / "renegade-livery-v4-upload"
OUT = SITE / "src" / "data" / "hero-lights.json"
SIZE = {"p": (720, 1280), "l": (1920, 1080)}
STEP = 3      # every third frame is kept (8 a second); lights.ts eases between them
WITHIN = 0.05  # the hull's side ends within this much of the plate's width under the bulwark's lit edge
debug = Path(sys.argv[sys.argv.index("--debug") + 1]) if "--debug" in sys.argv else None


def frames(file: Path, w: int, h: int) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(file), "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def quad(mask: np.ndarray, grow: float) -> np.ndarray:
    """A blob as a few corner points (its convex outline, simplified), grown by `grow` px to the pane's edge."""
    pts = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]
    hull = cv2.convexHull(np.vstack(pts))
    poly = cv2.approxPolyDP(hull, 0.03 * cv2.arcLength(hull, True), True).reshape(-1, 2).astype(np.float64)
    c = poly.mean(axis=0)
    d = poly - c
    return c + d * (1 + grow / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1))


def find(f0: np.ndarray):
    """Frame 1: the galley's lit panes, the wheelhouse's dark panes, the stern at the waterline."""
    h, w = f0.shape[:2]
    b, g, r = (f0[..., i].astype(int) for i in range(3))
    lum = cv2.cvtColor(f0, cv2.COLOR_BGR2GRAY)
    # the lit panes: warm and bright. Panes of one window are joined across their mullion.
    warm = ((r > 150) & (r - b > 50)).astype(np.uint8)
    k = max(3, int(w * 0.006)) | 1
    joined = cv2.morphologyEx(warm, cv2.MORPH_CLOSE, np.ones((3, k), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(joined, 8)
    lit = sorted((i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > w * h * 2.2e-4), key=lambda i: cen[i][0])
    # the three on the house side are the aftmost three (the forward ones are the house front, half lit)
    lit = lit[-3:]
    # each as a four-cornered pane: its own width, and the row's top and foot (a line through the first and last
    # windows' own, so a pane half hidden by what stands inside the cabin is still whole)
    bx = [(st[i, 0] - 0.5, st[i, 0] + st[i, 2] - 0.5) for i in lit]
    (xa, xb) = (sum(bx[0]) / 2, sum(bx[-1]) / 2)
    row = lambda x, k: np.interp(x, [xa, xb], [st[lit[0], 1] + k * st[lit[0], 3] - 0.5, st[lit[-1], 1] + k * st[lit[-1], 3] - 0.5], left=None, right=None)
    line = lambda x, k: float(row(xa, k) + (row(xb, k) - row(xa, k)) * (x - xa) / (xb - xa))
    galley = [np.array([[l, line(l, 0)], [r_, line(r_, 0)], [r_, line(r_, 1)], [l, line(l, 1)]]) for l, r_ in bx]
    gx0 = min(st[i, 0] for i in lit); gx1 = max(st[i, 0] + st[i, 2] for i in lit)
    gy0 = min(st[i, 1] for i in lit); gh = max(st[i, 3] for i in lit)
    # the wheelhouse: dark panes in the white house above and forward of them, none touching the search box's edge
    x0, x1 = int(gx0 - (gx1 - gx0) * 0.75), int(gx1 - (gx1 - gx0) * 0.12)
    y0, y1 = int(gy0 - gh * 2.6), int(gy0 - gh * 0.25)
    box = (lum[y0:y1, x0:x1] < 72).astype(np.uint8)
    ko = max(2, round(w * 0.0042))  # thin dark lines over a pane (a handrail, an antenna's foot) are not the pane
    box = cv2.morphologyEx(box, cv2.MORPH_OPEN, np.ones((ko, ko), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(box, 4)
    panes, slivers = [], []
    for i in range(1, n):
        x, y, bw, bh, area = st[i]
        if x == 0 or y == 0 or x + bw == x1 - x0 or y + bh == y1 - y0: continue  # the sky, the roof's shadow
        if area < w * h * 0.5e-4: continue                                         # a fitting, an antenna foot
        (panes if area >= w * h * 1.1e-4 and bw >= bh * 0.8 else slivers).append(i)
    masks = {i: (lab == i).astype(np.uint8) for i in panes}
    for j in slivers:  # the part of a pane cut off by a handrail standing in front of it: back to its pane
        x, y, bw, bh, _ = st[j]
        gap = lambda i: min(abs(st[i, 0] - (x + bw)), abs(x - (st[i, 0] + st[i, 2])))
        near = sorted((i for i in panes if gap(i) < w * 0.008 and abs(st[i, 1] - y) < bh * 0.5 and bh > st[i, 3] * 0.6), key=gap)
        if near: masks[near[0]] |= (lab == j).astype(np.uint8)
    wheel = [quad(m_, 0.4) + (x0, y0) for m_ in masks.values()]
    wheel.sort(key=lambda q: q[:, 0].mean())
    # the stern: the aft end of the bulwark (the widest bright run under the house). Under it, down one column:
    # the black rub rail, the hull's grey side, the black boot stripe, the water. The waterline is the foot of the
    # boot stripe under the last run of hull side.
    side = (lum > 118).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(side, 8)
    hull = max((i for i in range(1, n) if st[i, 1] > gy0 + gh), key=lambda i: st[i, 2])
    hx, hy, hw, hh, _ = st[hull]
    m = lab == hull
    aft = hx + hw - 1

    def waterline(x: int) -> float:
        col = m[:, x]
        bottom = len(col) - 1 - int(np.argmax(col[::-1]))
        prof = lum[:, x - 2:x + 3].mean(axis=1)
        end, run, last = int(bottom + w * WITHIN), 0, bottom
        for y in range(bottom + 1, min(h, end)):
            run = run + 1 if prof[y] > 50 else 0
            if run >= h * 0.005: last = y
        y = last + 1
        while y < h - 1 and prof[y] > 12: y += 1   # the hull's rounded foot
        while y < h - 1 and prof[y] <= 12: y += 1  # the boot stripe
        return float(y)

    x_aft = aft - int(hw * 0.02)
    water = waterline(x_aft)
    fwd = int(aft - hw * 0.3)
    keel = (float(fwd), waterline(fwd))
    bottom = int(water)
    boat = (int(hx), int(y0 - gh), int(hx + hw), int(bottom))
    return galley, wheel, (float(aft), float(water)), (float(keel[0]), float(keel[1])), boat, hw / w


def track(fs: np.ndarray, boat) -> np.ndarray:
    """The boat in every frame relative to frame 1, as 2 x 3 affines in pixels (frame 1 -> frame i), smoothed."""
    x0, y0, x1, y1 = boat
    gray = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in fs]
    ref = gray[0][y0:y1, x0:x1]
    mask = cv2.dilate((ref > 100).astype(np.uint8), np.ones((9, 9), np.uint8)) * 255  # the white boat and its edges, not the sky or sea
    crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 80, 1e-6)
    T = np.eye(2, 3, dtype=np.float32)
    out = []
    for g in gray:
        try:
            _, T = cv2.findTransformECC(ref, g[y0:y1, x0:x1], T, cv2.MOTION_AFFINE, crit, mask, 5)
        except cv2.error:
            pass
        out.append(T.copy())
    Ts = np.array(out, np.float64)
    # from the box's own corner to the plate's
    o = np.array([x0, y0], np.float64)
    Ts[:, :, 2] += o - Ts[:, :, :2] @ o
    return gaussian_filter1d(Ts, 1.5, axis=0, mode="wrap"), Ts


data = {"fps": 24}
for plate, (w, h) in SIZE.items():
    fs = frames(VIDEO / f"night-clear.{plate}.v4.h264.mp4", w, h)
    galley, wheel, stern, keel, boat, length = find(fs[0])
    T, raw = track(fs, boat)
    n = np.array([w, h], np.float64)
    norm = lambda q: [[round(float(x) / w, 4), round(float(y) / h, 4)] for x, y in q]
    pose = []
    for t in T[::STEP]:
        # pixels -> fractions of the plate: x' = a x + c y + e, y' = b x + d y + f
        a, c, e = t[0, 0], t[0, 1] * h / w, t[0, 2] / w
        b, d, f = t[1, 0] * w / h, t[1, 1], t[1, 2] / h
        pose.append([round(float(v), 5) for v in (a, b, c, d, e, f)])
    data[plate] = {"frames": len(fs), "step": STEP, "wheel": [norm(q) for q in wheel], "galley": [norm(q) for q in galley],
                   "stern": norm([stern])[0], "hull": round(float(length), 4), "keel": norm([keel])[0], "pose": pose}
    move = np.array([t @ np.array([*stern, 1.0]) for t in T])
    print(f"{plate}: {len(fs)} frames, {len(wheel)} wheelhouse panes, {len(galley)} galley windows, stern {stern[0] / w:.3f} {stern[1] / h:.3f}; "
          f"the stern moves {np.ptp(move[:, 0]):.1f} x {np.ptp(move[:, 1]):.1f} px through the loop; smoothing took {np.sqrt(((T - raw)[:, :, 2] ** 2).sum(1).mean()):.2f} px RMS of jitter; "
          f"seam {np.abs(T[0] - T[-1])[:, 2].max():.2f} px")
    if len(wheel) != 3 or len(galley) != 3:
        sys.exit(f"{plate}: expected 3 wheelhouse panes and 3 galley windows; look at frame 1 and the thresholds in find()")
    if debug:
        debug.mkdir(parents=True, exist_ok=True)
        x0, y0, x1, y1 = boat
        cx0, cx1, cy0, cy1 = max(0, x0 - 20), min(w, x1 + 60), max(0, y0 - 10), min(h, int(stern[1] + 40))
        tiles = []
        for i in range(0, len(fs), max(1, len(fs) // 12))[:12]:
            im = fs[i].copy()
            A = T[i]
            warp = lambda q: (np.c_[np.array(q, np.float64), np.ones(len(q))] @ A.T).round().astype(np.int32)
            for q in wheel: cv2.polylines(im, [warp(q)], True, (60, 60, 255), 1, cv2.LINE_AA)
            for q in galley: cv2.polylines(im, [warp(q)], True, (120, 255, 120), 1, cv2.LINE_AA)
            s, kpt = warp([stern])[0], warp([keel])[0]
            cv2.drawMarker(im, tuple(int(v) for v in s), (255, 255, 0), cv2.MARKER_CROSS, 14, 1)
            cv2.line(im, tuple(int(v) for v in kpt), tuple(int(v) for v in s), (255, 255, 0), 1, cv2.LINE_AA)
            cv2.putText(im, str(i), (cx0 + 6, cy0 + 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA)
            tiles.append(im[cy0:cy1, cx0:cx1])
        rows = [np.hstack(tiles[i:i + 3]) for i in range(0, 12, 3)]
        cv2.imwrite(str(debug / f"night-lights-{plate}.jpg"), np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 88])

OUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")
print(f"wrote {OUT.relative_to(SITE)} ({OUT.stat().st_size} bytes)")
