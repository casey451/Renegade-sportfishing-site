#!/usr/bin/env python3
"""Scenery plates (Dec 15): the sea-and-sky pictures behind every inner page's scenic band and the 404, and the
closing pictures of the home page and /info/.

Three views, each at the four times of day (src/data/photos.ts `VIEWS`):
  out   the way out: open sea toward the light (sun over the far coast at dawn, over open ocean at dusk, moon path)
  blue  open blue water, long swell, a marine layer bank on the horizon
  kelp  a kelp line on calm water, a low headland far off

Two closing pictures, one light each (src/data/photos.ts `CLOSERS`, components/CloseBand.astro):
  close-gull  home: a gull low over a long swell, late afternoon
  close-dusk  /info/: the far, low coast just after sunset, the pink band over the earth's shadow
  Same crops, widths and budgets as the band plates; the horizon sits in the middle of both crops.

They are AI-made scenery (Nano Banana 3 through Runway; task ids and prompts in notes.md, "Dec 15, scenery" and "Dec 15, closing pictures"):
sea, sky and light only. No boat, people, fish or gear, and never a picture of the Renegade herself. Every file
is labelled as generated inside the file (encode-images.py --ai). They are not photos and are never called photos.

Two steps:
  --masters SRC_DIR   grade the generated PNGs ({view}-{time}.png) into ../art/scenery/{view}-{time}.webp
                      (the only grades: GRADES below). Only needed when a picture is replaced.
  (always)            encode every master with scripts/encode-images.py into public/plates/:
                        {view}-{time}-l-{1280,1920}.v1.avif  + -l-1920.v1.webp   21:9, AVIF 90 KB (1280: 55), WebP 180
                        {view}-{time}-p-{720,1080}.v1.avif   + -p-1080.v1.webp   4:5,  AVIF 60 KB (720: 37), WebP 120
                      A soft vignette, no baked grain (the page lays its own grain over everything).
                      The horizon is put at the same height in every plate of a view (HORIZON), so a page's
                      `y` in ScenicBand holds for all four times.

Usage (from site/):  python3 -I scripts/scenery/make_scenery.py [--masters SRC_DIR] [--only out-dawn,close-gull]
Needs Pillow with AVIF, numpy. Slow (AVIF speed 3): the jobs run side by side.
"""
import argparse
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
MASTERS = os.path.join(os.path.dirname(SITE), 'art', 'scenery')
OUT = os.path.join(SITE, 'public', 'plates')
ENCODER = os.path.join(SITE, 'scripts', 'encode-images.py')
VERSION = 'v1'

VIEWS = ('out', 'blue', 'kelp')
TIMES = ('dawn', 'day', 'dusk', 'night')
CLOSERS = ('close-gull', 'close-dusk')
# Where the horizon sits in the 4:3 master (percent from the top) and where each crop is centred sideways.
# A closing picture is keyed by its whole name; the gull is in the middle of its master, the coast at the left of its.
HORIZON = {'out': 40.9, 'blue': 42.9, 'kelp': 40.1, 'close-gull': 50.0, 'close-dusk': 50.0}
FOCAL_X = {'out': {'l': 50, 'p': 64}, 'blue': {'l': 50, 'p': 46}, 'kelp': {'l': 50, 'p': 60},
           'close-gull': {'l': 50, 'p': 50}, 'close-dusk': {'l': 50, 'p': 34}}
# The landscape crop (21:9 of a 4:3 master) keeps 57% of the height: the horizon lands this far down it.
# A closing picture has no text over it and sinks into the footer below: its horizon sits in the middle (0.5).
L_HORIZON = 0.36


def key(name):
    return name if name in CLOSERS else name.split('-')[0]

# Grades applied to the generated picture, and nothing else. sat: colour kept (1 = all); gain: brightness;
# tint: RGB multipliers; sky: darkens the top of the frame toward this factor (a graduated filter).
GRADES = {
    # Moonlight has almost no colour: the generated night kelp kept its daylight amber.
    'kelp-night': {'sat': 0.38, 'gain': 0.9, 'tint': (0.94, 1.0, 1.08)},
    'out-night': {'gain': 0.92},
}


def grade(img, sat=1.0, gain=1.0, tint=(1, 1, 1), sky=1.0, horizon=0.4):
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    if sat != 1.0:
        luma = (a * (0.2126, 0.7152, 0.0722)).sum(axis=2, keepdims=True)
        a = luma + (a - luma) * sat
    a = a * gain * np.asarray(tint, np.float32)
    if sky != 1.0:
        h = a.shape[0]
        y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
        a = a * (sky + (1 - sky) * np.clip(y / horizon, 0, 1) ** 1.5)
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def make_masters(src, names):
    os.makedirs(MASTERS, exist_ok=True)
    for name in names:
        view = key(name)
        img = Image.open(os.path.join(src, name + '.png'))
        img = grade(img, horizon=HORIZON[view] / 100, **GRADES.get(name, {}))
        img.save(os.path.join(MASTERS, name + '.webp'), 'WEBP', quality=92, method=6)
        print('master', name, img.size, GRADES.get(name, ''), file=sys.stderr)


def encode(name, plate):
    view = key(name)
    master = os.path.join(MASTERS, name + '.webp')
    if plate == 'l':
        # centre of a crop that is 57.1% of the height with the horizon 36% down it
        keep = (9 / 21) / (3 / 4)
        focal_y = HORIZON[view] + (0.5 - (0.5 if name in CLOSERS else L_HORIZON)) * keep * 100
        args = ['--crop', '21:9', '--sizes', '1280,1920', '--budget-kb', '90', '--webp-budget-kb', '180']
    else:
        focal_y = 50
        args = ['--crop', '4:5', '--sizes', '720,1080', '--budget-kb', '60', '--webp-budget-kb', '120']
    cmd = [sys.executable, '-I', ENCODER, master, OUT, '--name', f'{name}-{plate}', '--version', VERSION,
           '--focal', str(FOCAL_X[view][plate]), f'{focal_y:.1f}', '--vignette', '0.16', '--grain', '0', '--scale-budget', '--ai', *args]
    done = subprocess.run(cmd, capture_output=True, text=True)
    if done.returncode:
        return f'FAILED {name}-{plate}\n{done.stderr}'
    # the pages ask for WebP only at the largest width (the fallback <img>)
    small = {'l': 1280, 'p': 720}[plate]
    extra = os.path.join(OUT, f'{name}-{plate}-{small}.{VERSION}.webp')
    if os.path.exists(extra):
        os.remove(extra)
    return '\n'.join(line for line in done.stderr.splitlines() if not line.startswith('file') and f'-{small}.{VERSION}.webp' not in line)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--masters', metavar='SRC_DIR', help='grade the generated PNGs in SRC_DIR into art/scenery/ first')
    p.add_argument('--only', help='comma-separated names, e.g. out-dawn,kelp-night')
    a = p.parse_args()
    names = a.only.split(',') if a.only else [f'{v}-{t}' for v in VIEWS for t in TIMES] + list(CLOSERS)
    if a.masters:
        make_masters(a.masters, names)
    jobs = [(n, plate) for n in names for plate in ('l', 'p')]
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 2) as pool:
        for report in pool.map(lambda job: encode(*job), jobs):
            print(report, file=sys.stderr)


if __name__ == '__main__':
    main()
