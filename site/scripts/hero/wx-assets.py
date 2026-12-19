"""RETIRED for the boat cut-out since Version 52 (Dec 18): wx-boat-l.v2.webp is made from Jimmy's rendering by
scripts/v52/make_v52.py --only masks. This script still made wx-noise.v1.webp, which is unchanged; do not run it
for the boat (its boxes are the old boat's).

Weather-effect assets for the hero (src/scripts/wx.ts). Usage: python3 -I scripts/hero/wx-assets.py [POSTER_DIR]

Writes into public/hero/:
  wx-boat-{l,p}.v1.webp   where the vessel is in the v3 posters, as transparency (opaque = sea and sky, clear =
                          boat), feathered. Fog, haze and rain veils are masked with it, so the far horizon
                          disappears before the boat does: depth, not a flat wash. One per plate: the boat is
                          in the same place in every scene (the union of the four scenes' outlines is used).
  wx-noise.v1.webp        a soft cloud pattern that repeats without a seam, as transparency: fog banks, cloud
                          shadows and wind patches are flat colours masked with it and moved by transform only.

Run again only when the posters change (new version name, as for every hero file). Needs numpy, opencv-python,
Pillow. POSTER_DIR defaults to public/hero/ (the l1920 and p1080 WebP posters)."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parents[2]
OUT = SITE / "public" / "hero"
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
SCENES = ["day-clear", "day-overcast", "dusk-clear", "night-clear"]
# Boat boxes in the v3 posters (x0, y0, x1, y1 as fractions), generous: GrabCut finds the outline inside them.
BOX = {"l": (0.345, 0.03, 0.985, 0.74), "p": (0.09, 0.22, 0.95, 0.56)}
# Mostly-sure boat: the hull and house, which every scene shares.
CORE = {"l": [(0.40, 0.40, 0.94, 0.68)], "p": [(0.17, 0.465, 0.89, 0.515), (0.40, 0.385, 0.70, 0.47)]}
SIZE = {"l": (480, 270), "p": (270, 480)}
NAME = {"l": "l1920", "p": "p1080"}


def boat(plate: str) -> np.ndarray:
    w, h = SIZE[plate]
    W, H = w * 2, h * 2
    union = np.zeros((H, W), np.float32)
    for scene in SCENES:
        img = cv2.imread(str(SRC / f"{scene}-{NAME[plate]}.v5.webp"))
        img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
        mask = np.full((H, W), cv2.GC_BGD, np.uint8)
        x0, y0, x1, y1 = BOX[plate]
        mask[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = cv2.GC_PR_BGD
        for x0, y0, x1, y1 in CORE[plate]:
            mask[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = cv2.GC_PR_FGD
        bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
        cv2.grabCut(img, mask, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
        union = np.maximum(union, ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.float32))
    union = cv2.morphologyEx(union, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    # Hull and house only: the antennas and rails are thinner than the fog is soft, and a cut-out around them
    # shows as a halo. Opening removes anything narrower than about 1.5% of the plate.
    k = max(3, int(W * 0.015)) | 1
    union = cv2.morphologyEx(union, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    union = cv2.erode(union, np.ones((3, 3), np.uint8))  # the edge sits just inside the hull: no bright rim
    union = cv2.GaussianBlur(union, (0, 0), W * 0.006)
    return cv2.resize(union, (w, h), interpolation=cv2.INTER_AREA)


def noise(w=320, h=160, seed=7) -> np.ndarray:
    """Fractal noise that tiles in both directions (summed periodic octaves), shaped into separate soft patches."""
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for cells in (2, 4, 8, 16):
        grid = rng.random((cells, cells * 2), dtype=np.float32)
        big = cv2.resize(np.tile(grid, (3, 3)), (w * 3, h * 3), interpolation=cv2.INTER_CUBIC)[h:2 * h, w:2 * w]
        out += big * amp
        total += amp
        amp *= 0.5
    out /= total
    out = (out - out.min()) / (out.max() - out.min())
    return np.clip((out - 0.42) / 0.36, 0, 1) ** 1.3


def save(alpha: np.ndarray, name: str, quality: int):
    a = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    rgba = np.dstack([np.full_like(a, 255)] * 3 + [a])
    path = OUT / name
    Image.fromarray(rgba, "RGBA").save(path, "WEBP", quality=quality, alpha_quality=quality, method=6)
    print(f"{name}: {path.stat().st_size} bytes, {a.shape[1]}x{a.shape[0]}")


for plate in ("l", "p"):
    save(1 - boat(plate), f"wx-boat-{plate}.v1.webp", 70)
save(noise(), "wx-noise.v1.webp", 72)
