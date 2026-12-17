#!/usr/bin/env python3
"""Our own pictures of the boat (Dec 17), for the three places a page shows her outside the hero: home 02,
/renegade/ and /story/. Casey, Dec 17, on Jimmy's supplied exterior rendering: "Dont use this. Use the images we
made. This one looks cheap". So these are cut from the pictures the hero was made from: one boat on every page.

They are AI-made pictures (src/data/photos.ts `SHOTS`, `OURS`: made 'ai'). Every file carries the IPTC "generated"
label (encode-images.py --ai; `npm run test:scene` checks it) and the page prints "Rendering" on each. Never call
one a photo.

  bow       home 02, held full-bleed under the title: the bow quarter underway, her name large, the far skyline.
            From ../art/processed/renegade-master-landscape-lettered-v1.webp (Casey's lettered master, the same
            frames the stand-in crops used until Dec 17).
            public/boat/bow-l-{1280,1920}.v1.avif + bow-l-1920.v1.webp   21:9  AVIF 110 KB (1280: 68), WebP 145
            public/boat/bow-p-810.v1.{avif,webp}                         3:4   AVIF 70 KB, WebP 91
            A soft vignette, no baked grain (the page lays its own grain over everything).
  underway  /story/: the whole boat underway, in daylight. Same master. 3:2.
  at-rest   /renegade/: the whole boat lying to at golden hour, the city far off. From
            ../art/boat/at-rest-golden.webp: the start frame of the hero's dusk loop at 4K (Runway task in
            /home/claude/rw/assets.txt, round 3 "still-golden-l"), with RENEGADE laid on the bow exactly as on the
            loop (same letter shape and paint, rw/work/let.py). 3:2.
            public/boat/{underway,at-rest}-{720,1080,1600}.v1.{avif,webp}   AVIF 120 KB at 1600, WebP 190
            No vignette, no grain: they sit on the page as prints, whole (components/Pic.astro).

Usage (from site/):  python3 -I scripts/boat/make_boat.py [--only bow-l,at-rest]
Needs Pillow with AVIF, numpy. Slow (AVIF speed 3).
"""
import argparse
import os
import subprocess
import sys
import tempfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(os.path.dirname(HERE))
ART = os.path.join(os.path.dirname(SITE), 'art')
OUT = os.path.join(SITE, 'public', 'boat')
ENCODER = os.path.join(SITE, 'scripts', 'encode-images.py')
LETTERED = os.path.join(ART, 'processed', 'renegade-master-landscape-lettered-v1.webp')  # 3840 x 1920
GOLDEN = os.path.join(ART, 'boat', 'at-rest-golden.webp')                                # 3840 x 2160

# name: (master, box in the master's px (x0, y0, x1, y1), widths, AVIF KB for the widest, WebP KB, encoder flags, WebP only at the widest)
JOBS = {
    'bow-l': (LETTERED, (280, 1026, 2200, 1849), [1280, 1920], 110, 145, ['--vignette', '0.2', '--grain', '0'], True),
    'bow-p': (LETTERED, (1150, 320, 2350, 1920), [810], 70, 91, ['--vignette', '0.2', '--grain', '0'], False),
    'underway': (LETTERED, (930, 0, 3810, 1920), [720, 1080, 1600], 120, 190, ['--plain'], False),
    'at-rest': (GOLDEN, (700, 60, 3800, 2127), [720, 1080, 1600], 120, 190, ['--plain'], False),
}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--only', help='comma-separated names, e.g. bow-l,at-rest')
    a = p.parse_args()
    for name in (a.only.split(',') if a.only else JOBS):
        master, box, widths, avif, webp, flags, webp_widest_only = JOBS[name]
        with tempfile.TemporaryDirectory() as tmp:
            crop = os.path.join(tmp, name + '.png')
            Image.open(master).convert('RGB').crop(box).save(crop)
            cmd = [sys.executable, '-I', ENCODER, crop, OUT, '--name', name, '--sizes', ','.join(map(str, widths)),
                   '--budget-kb', str(avif), '--webp-budget-kb', str(webp), '--scale-budget', '--ai', *flags]
            done = subprocess.run(cmd, capture_output=True, text=True)
        if done.returncode:
            sys.exit(f'FAILED {name}\n{done.stderr}')
        if webp_widest_only:  # the page asks for WebP only as the fallback <img>
            for w in widths[:-1]:
                os.remove(os.path.join(OUT, f'{name}-{w}.v1.webp'))
        print(done.stderr, file=sys.stderr)


if __name__ == '__main__':
    main()
