"""Cut the site's two font files from Archivo (SIL Open Font License), Dec 17 restyle.

  python3 -I scripts/fonts/make_fonts.py SRC_DIR

SRC_DIR holds the Latin variable files of @fontsource-variable/archivo 5.3.1 (`npm pack @fontsource-variable/archivo`,
then `package/files/`): archivo-latin-wdth-normal.woff2 (weight and width axes) and archivo-latin-wght-normal.woff2.
Writes public/fonts/:
  archivo-display.v1.woff2  one fixed cut for headings: width 68, weight 860 (condensed, heavy; set in capitals)
  archivo-text.v1.woff2     text and labels: weight 400 to 800, normal width
Needs fonttools and brotli. Prints each file's size and the fallback metrics tokens.css uses.
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src = Path(sys.argv[1])
out = Path(__file__).resolve().parents[2] / 'public' / 'fonts'
DISPLAY = {'wdth': 68, 'wght': 860}

def save(font, name):
    # the source files are already Latin subsets; nothing more is removed
    font.flavor = 'woff2'
    path = out / name
    font.save(path)
    print(f'{name}: {path.stat().st_size} bytes')

d = instancer.instantiateVariableFont(TTFont(src / 'archivo-latin-wdth-normal.woff2'), DISPLAY)
t = instancer.instantiateVariableFont(TTFont(src / 'archivo-latin-wght-normal.woff2'), {'wght': (400, 800)})
for f, label in ((d, 'display'), (t, 'text')):
    hhea, upm, cmap, hmtx = f['hhea'], f['head'].unitsPerEm, f.getBestCmap(), f['hmtx']
    caps = sum(hmtx[cmap[ord(c)]][0] for c in 'OFFSHOREFROMSANDIEGOTHERENEGADETRIPS') / 36 / upm
    print(label, 'ascent', round(hhea.ascent / upm, 4), 'descent', round(-hhea.descent / upm, 4), 'gap', hhea.lineGap, 'mean cap advance', round(caps, 4))
save(d, 'archivo-display.v1.woff2')
save(t, 'archivo-text.v1.woff2')
