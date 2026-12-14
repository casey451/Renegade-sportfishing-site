#!/usr/bin/env python3
"""Rebuilds public/brand/grain.v1.png, the 128px grain tile baked into the `depth` layer (motion.css; O9).
Four levels of black or white speckle at 1-4% alpha, fixed seed, so the file is the same every run.
Needs numpy and Pillow. Not part of the build. Run from site/: python3 scripts/make_grain.py"""
import numpy as np
from PIL import Image

levels = np.random.default_rng(7).integers(0, 4, (128, 128))
palette = np.array([[255, 255, 255, 7], [255, 255, 255, 2], [0, 0, 0, 3], [0, 0, 0, 9]], dtype=np.uint8)
tile = Image.fromarray(palette[levels], "RGBA").quantize(colors=4, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
tile.save("public/brand/grain.v1.png", optimize=True)
