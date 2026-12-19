#!/usr/bin/env python3
"""The weather veils' cut-out for the hero loops (v54, Dec 18 2026, night): public/hero/wx-boat-l.v4.webp.

The veils (rain, fog, haze: src/styles/wx.css) are cut away over the boat by a mask. v2 was the boat's outline in
Jimmy's rendering (make_v52.py --only masks): right for a still. In the loops she rides a swell (in the photoreal
loops of v54 she rises and falls by up to 4% of the frame's height and pitches three to five degrees), so a still
outline would leave a clear, rain-free edge of sky beside her whenever she leans away. v4 is what is boat in EVERY
measured frame of all six loops: v2 carried to each tracked pose (../art/v54-loops/poses.json) and the least of
them taken (v3 was the same for the four Version 52 loops). The veil then never opens on sky or water; at most it
crosses a few pixels of her edge, which is where weather between camera and boat belongs anyway.

Writes (from site/):  python3 -I scripts/v52/make_loop_mask.py
Run again when a loop is replaced (new poses first). Needs numpy, opencv-python and Pillow.
"""
import json
import os

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
HERO = os.path.join(SITE, 'public', 'hero')
POSES = os.path.join(os.path.dirname(SITE), 'art', 'v54-loops', 'poses.json')

v2 = np.asarray(Image.open(os.path.join(HERO, 'wx-boat-l.v2.webp')).convert('RGBA'))[..., 3].astype(np.float32) / 255
h, w = v2.shape
solid = 1 - v2  # 1 = boat
data = json.load(open(POSES))
k = w / data['size'][0]
least = solid.copy()
worst = 0.0
for scene, poses in data['poses'].items():
    for q in poses:
        m = np.array(q, np.float32).reshape(2, 3)
        m[:, 2] *= k
        there = cv2.warpAffine(solid, m, (w, h), flags=cv2.INTER_LINEAR)
        worst = max(worst, float(np.abs(there - solid).sum() / solid.sum()))
        least = np.minimum(least, there)
v = (np.clip(1 - least, 0, 1) * 255).astype(np.uint8)
path = os.path.join(HERO, 'wx-boat-l.v4.webp')
Image.fromarray(np.dstack([np.full_like(v, 255)] * 3 + [v]), 'RGBA').save(path, 'WEBP', quality=70, alpha_quality=70, method=6)
print(f'{os.path.basename(path)} {os.path.getsize(path)} bytes; the boat keeps {least.sum() / solid.sum():.1%} of the still outline; '
      f'a still outline would have been off by up to {worst:.1%} of its area')
