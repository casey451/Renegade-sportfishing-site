#!/usr/bin/env python3
"""The posters of the hero loops (v54, Dec 18 2026, night): frame 1 of each loop -> public/hero/.

Each hero loop was generated from a photoreal AI edit of one of Jimmy's starboard renderings (packet/15; Casey,
Dec 18, 19:47: "The videos need to look more realistic") and its poster is the loop's own first frame, so the loop
fades in over the picture it starts with. The first frames are kept in ../art/v54-loops/{scene}.png (1920 x 1080,
written by the loop cut; see notes.md "Dec 18, night: the photoreal loops"). They are AI-made frames of his boat,
not his untouched renderings: each file carries the IPTC "generated" label (encode-images.py --ai) and a new
STILL_VERSION (v54; v53 was frame 1 of the Version 52 loops). Scaled in proportion and nothing else: no crop, grain
or vignette.

Writes (from site/):  python3 -I scripts/v52/make_loop_posters.py [--only day-clear,…]
  public/hero/{scene}-l{960,1280,1920}.v54.avif and -l1920.v54.webp
Then: python3 -I scripts/hero/poster-placeholders.py and python3 -I scripts/hero/sky-bounds.py.
Budgets (04 §2): AVIF 70 KB at 960, 105 KB at 1280, 150 KB at 1920. Needs Pillow with AVIF.
"""
import argparse
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(os.path.dirname(SITE), 'art', 'v54-loops')
OUT = os.path.join(SITE, 'public', 'hero')
ENC = os.path.join(SITE, 'scripts', 'encode-images.py')
SCENES = ['day-clear', 'night-clear', 'dusk-clear', 'day-overcast', 'dawn-clear', 'night-overcast']  # SCENES in src/data/scenes.ts
WIDTHS = {960: 70, 1280: 105, 1920: 150}
VERSION = 'v54'  # STILL_VERSION in src/data/scenes.ts

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--only', help='comma-separated scenes')
only = p.parse_args().only
with tempfile.TemporaryDirectory() as tmp:
    for scene in SCENES:
        if only and scene not in only.split(','):
            continue
        src = os.path.join(SRC, scene + '.png')
        for w, kb in WIDTHS.items():
            cmd = [sys.executable, '-I', ENC, src, tmp, '--name', scene, '--version', VERSION, '--sizes', str(w), '--plain', '--ai',
                   '--budget-kb', str(kb), '--scale-budget']
            if w == 1920:
                cmd += ['--webp-budget-kb', '230']
            subprocess.run(cmd, check=True)
            for fmt in ('avif', 'webp'):
                if fmt == 'avif' or w == 1920:
                    to = os.path.join(OUT, f'{scene}-l{w}.{VERSION}.{fmt}')
                    os.replace(os.path.join(tmp, f'{scene}-{w}.{VERSION}.{fmt}'), to)
                    print(f'{os.path.basename(to)} {os.path.getsize(to)} bytes')
