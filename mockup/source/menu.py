import sys; sys.path.insert(0, '/home/user/mock/scripts')
from ui import *
from PIL import Image
W = 390; H = 844; G = 24; PAD = 48; GAP = 56
CW = PAD * 2 + W * 2 + GAP; CH = 70 + H + 40
p = Page(CW, CH, (5, 9, 15))

def header(p, ox, oy, close=False):
    p.rect(ox, oy, W, 68, INK)
    lg, lw = logo(36, compact=True); p.paste(lg, ox + 18, oy + 16)
    if close:
        p.line(ox + W - 90, oy + 27, ox + W - 78, oy + 39, CREAM, 235, 1.5); p.line(ox + W - 90, oy + 39, ox + W - 78, oy + 27, CREAM, 235, 1.5)
        p.label(ox + W - 18, oy + 28, 'Close', 10, CREAM, 240, align='right', track=0.16)
    else:
        p.line(ox + W - 82, oy + 30, ox + W - 66, oy + 30, CREAM, 235, 1.5); p.line(ox + W - 82, oy + 37, ox + W - 66, oy + 37, CREAM, 235, 1.5)
        p.label(ox + W - 18, oy + 28, 'Menu', 10, CREAM, 240, align='right', track=0.16)
    p.button(ox + W - 104, oy + 16, 'BOOK', h=36, padx=16, size=10, align='right')

# ---- frame A: scrolled, sticky header with progress line
ax, ay = PAD, 70
home = Image.open('/home/user/mock/work/phone_home.png')
crop = home.crop((0, 1846 * S, W * S, (1846 + H) * S))
p.paste(crop, ax, ay)
header(p, ax, ay)
p.rect(ax, ay + 68, W * 0.46, 2, GOLD)
p.label(ax, 28, 'Scrolling: header stays, Book is one tap away', 10, CREAM2, 220, track=0.14)

# ---- frame B: menu open (full screen)
bx, by = PAD + W + GAP, 70
p.rect(bx, by, W, H, INK)
header(p, bx, by, close=True)
items = [('01', 'Trips', True), ('02', 'The Renegade', False), ('03', 'Trip Info', False)]
iy = by + 132
for n, t, act in items:
    p.line(bx + G, iy, bx + W - G, iy, CREAM, 36)
    p.label(bx + G, iy + 34, n, 10, ROSE, 230)
    p.text(bx + G + 46, iy + 16, t, 'serif', 44, CREAM)
    if act: p.rect(bx + G + 46, iy + 76, 28, 2, GOLD)
    iy += 96
p.line(bx + G, iy, bx + W - G, iy, CREAM, 36)
p.button(bx + G, iy + 40, 'BOOK A TRIP', h=56, size=12, w=W - 2 * G)
half = (W - 2 * G - 12) / 2
yb = iy + 112
for i, t in enumerate(['CALL', 'DIRECTIONS']):
    x = bx + G + i * (half + 12)
    p.box(x, yb, half, 48, CREAM, 70, r=2)
    p.label(x + half / 2, yb + 19, t, 10, CREAM, 240, align='center', track=0.18)
p.label(bx + W / 2, by + H - 118, 'H&M Landing · 2803 Emerson St', 9, CREAM2, align='center', track=0.14)
p.label(bx + W / 2, by + H - 96, 'San Diego, CA', 9, CREAM2, align='center', track=0.14)
p.text(bx + W / 2, by + H - 66, 'Founded on Old Testament Values', 'serif-i', 20, ROSE, align='center')
p.label(bx, 28, 'Menu open', 10, CREAM2, 220, track=0.14)
p.grain(0.015)
p.save(sys.argv[1] if len(sys.argv) > 1 else '/home/user/mock/work/menu_phone.png')
