import sys; sys.path.insert(0, '/home/user/mock/scripts')
from ui import *

W = 390; HERO = 844; G = 24
p = Page(W, 4300, NAVY)

def header(p, y=0, solid=False):
    if solid: p.rect(0, y, W, 68, INK)
    lg, lw = logo(36, compact=True)
    p.paste(lg, 18, y + 16)
    p.line(W - 82, y + 30, W - 66, y + 30, CREAM, 235, 1.5); p.line(W - 82, y + 37, W - 66, y + 37, CREAM, 235, 1.5)
    p.label(W - 18, y + 28, 'Menu', 10, CREAM, 240, align='right', track=0.16)
    p.button(W - 96, y + 16, 'BOOK', h=36, padx=16, size=10, align='right')
    if solid: p.line(0, y + 68, W, y + 68, CREAM, 26)

# ---------------- HERO
p.paste(scene(W, HERO, 0.39, -14, -2, warm=0.6), 0, 0)
p.scrim(0, 0, W, 120, INK, 0.55, 0.0)
p.scrim(0, 430, W, HERO - 430, INK, 0.0, 0.78, 'v', 1.2)
header(p)

chip = 'May  ·  Overnight  ·  $199'
cw = p.measure(chip.upper(), 'wide', 9.5, 0.16) + 40
p.glass(G, 482, cw, 32, tint=INK, talpha=70, outline_alpha=55, r=16)
p.rect(G + 15, 496, 5, 5, GOLD)
p.label(G + 27, 493, chip, 9.5, CREAM, 240, track=0.16)
p.text(G - 2, 530, 'Offshore from', 'serif', 54, CREAM)
p.text(G - 2, 584, 'San Diego.', 'serif', 54, CREAM)
p.button(G, 676, 'BOOK A TRIP', h=56, size=12, w=W - 2 * G)
p.box(G, 756, 30, 30, CREAM, 70, r=15)
p.rect(G + 11, 765, 2.5, 12, CREAM, 230); p.rect(G + 16.5, 765, 2.5, 12, CREAM, 230)
p.label(G + 42, 766, 'Sunrise 6:42 · Water 64° · Swell 3 ft', 9, CREAM, 215, track=0.12)
p.text(W / 2, 814, 'Still image. Stand-in for the hero video.', 'sans', 10, CREAM, 140, align='center')

# ---------------- TRIPS
y = HERO + 76
p.label(G, y, '01', 10, ROSE, 230)
p.text(G - 3, y + 18, 'Trips', 'serif', 56, CREAM)
ty = y + 100
p.box(G, ty, W - 2 * G, 44, CREAM, 50, r=22)
half = (W - 2 * G - 8) / 2
p.box(G + 4 + half, ty + 4, half, 36, None, 0, fill=CREAM, falpha=235, r=18)
p.label(G + 4 + half / 2, ty + 16, 'Open Party', 10, CREAM, 220, align='center', track=0.14)
p.label(G + 4 + half * 1.5, ty + 16, 'Private Charter', 10, NAVY, 255, align='center', track=0.14)
rows = [('Half Day', '30', '$3,000'), ('3/4 Day', '30', '$5,250'), ('Full Day', '25', '$6,875'), ('Overnight', '20', '$8,000'),
        ('1.5 Day', '20', '$12,000'), ('2 Day', '18', '$14,400'), ('2.5 Day', '18', '$18,000')]
p.label(G, ty + 70, 'Charter Rates', 10, ROSE, 240, track=0.16)
ry = ty + 100; RH = 78
for i, (n, a, t) in enumerate(rows):
    p.line(G, ry, W - G, ry, CREAM, 34)
    p.frac_text(G, ry + 10, n, 'serif', 30, CREAM)
    p.label(G, ry + 54, f'Up to {a} anglers', 9, CREAM2, 220, track=0.14)
    p.text(W - G - 26, ry + 27, t, 'sans', 17, CREAM, align='right')
    p.line(W - G - 8, ry + 31, W - G - 2, ry + 37, CREAM, 200); p.line(W - G - 8, ry + 43, W - G - 2, ry + 37, CREAM, 200)
    ry += RH
p.line(G, ry, W - G, ry, CREAM, 34)
cy = ry + 32
p.box(G, cy, W - 2 * G, 124, ROSE, 80, r=2, fill=NAVY2, falpha=150)
p.label(G + 20, cy + 22, 'May · Open Party', 9.5, ROSE, 240, track=0.16)
p.text(G + 18, cy + 46, 'Overnight', 'serif', 36, CREAM)
p.text(W - G - 20, cy + 46, '$199', 'serif-i', 36, CREAM, align='right')
p.label(G + 20, cy + 94, 'Per angler · Limited load 20', 9, CREAM2, 230, track=0.14)
p.link(G, cy + 160, 'Charter details', 11, CREAM)

# ---------------- THE BOAT
y1 = cy + 236
BH = 560
p.paste(scene(W, BH, 0.36, 12, 60, warm=0.9, vignette=0.4), 0, y1)
p.scrim(0, y1, W, 170, NAVY, 0.95, 0.0, 'v', 1.1)
p.scrim(0, y1 + BH - 200, W, 200, NAVY, 0.0, 1.0, 'v', 1.2)
p.label(G, y1 + 40, '02', 10, ROSE, 230)
p.text(G - 3, y1 + 58, 'The Renegade', 'serif', 50, CREAM)
p.text(G - 2, y1 + BH - 134, 'Founded on', 'serif-i', 36, CREAM)
p.text(G - 2, y1 + BH - 92, 'Old Testament Values', 'serif-i', 36, CREAM)
stats = [('60', 'ft', 'Length'), ('20', '', 'Bunks'), ('11', 'kn', 'Cruise'), ('3', 'well', 'Bait tank'), ('2', 'ton', 'Fish hold')]
sy = y1 + BH + 10
cw2 = (W - 2 * G) / 2
for i, (n, u, l) in enumerate(stats):
    cx = G + (i % 2) * cw2; cyy = sy + (i // 2) * 96
    p.line(cx, cyy, cx + cw2 - (12 if i % 2 == 0 else 0), cyy, CREAM, 40)
    w = p.text(cx, cyy + 16, n, 'serif', 44, CREAM)
    if u: p.text(cx + w + 6, cyy + 36, u.upper(), 'wide', 10, CREAM2, track=0.16)
    p.label(cx, cyy + 66, l, 9, CREAM2, 230, track=0.16)
cx = G + cw2; cyy = sy + 2 * 96
p.line(cx, cyy, cx + cw2, cyy, CREAM, 40)
p.link(cx, cyy + 40, 'See inside', 11, CREAM)

# ---------------- BEFORE YOU GO
y2 = sy + 3 * 96 + 70
p.label(G, y2, '03', 10, ROSE, 230)
p.text(G - 3, y2 + 18, 'Trip Info', 'serif', 50, CREAM)
items = ['What to Bring', 'Passports & Permits', 'Fishing Licenses', 'Galley', 'Check-In', 'Weather & Cancellations']
ANS = "Photo ID, layers, a windproof jacket, non-slip shoes, hat, sunscreen and cash for the galley and tips."
def wrap(p, s, f, size, maxw):
    out, cur = [], ''
    for w in s.split():
        t = (cur + ' ' + w).strip()
        if p.measure(t, f, size) > maxw and cur: out.append(cur); cur = w
        else: cur = t
    out.append(cur); return out
iy = y2 + 100
for k0, it in enumerate(items):
    p.line(G, iy, W - G, iy, CREAM, 40)
    p.text(G, iy + 20, it, 'sans', 17, CREAM)
    pcx = W - G - 8; pcy = iy + 30
    p.line(pcx - 6, pcy, pcx + 6, pcy, CREAM, 200)
    if k0 == 0:
        lines = wrap(p, ANS, 'sans', 14.5, W - 2 * G - 24)
        for k, ln in enumerate(lines):
            p.text(G, iy + 60 + k * 23, ln, 'sans', 14.5, CREAM2)
        iy += 60 + len(lines) * 23 + 14
    else:
        p.line(pcx, pcy - 6, pcx, pcy + 6, CREAM, 200)
        iy += 60
p.line(G, iy, W - G, iy, CREAM, 40)

# ---------------- FOOTER
fy = iy + 80
FH = 430
p.rect(0, fy, W, FH, INK)
lg, lw = logo(104)
p.paste(lg, (W - lw) / 2, fy + 60)
p.text(W / 2, fy + 196, 'Built on Good Times', 'serif-i', 26, ROSE, align='center')
p.line(G, fy + 262, W - G, fy + 262, CREAM, 30)
p.label(W / 2, fy + 290, 'H&M Landing · 2803 Emerson St', 9, CREAM2, align='center', track=0.14)
p.label(W / 2, fy + 312, 'San Diego, CA', 9, CREAM2, align='center', track=0.14)
p.label(W / 2, fy + 340, 'Book Online  ·  Directions', 9, CREAM2, align='center', track=0.14)
p.label(W / 2, fy + 362, 'Instagram  ·  Privacy', 9, CREAM2, align='center', track=0.14)
p.label(W / 2, fy + 396, '© 2027 Renegade Sportfishing', 9, CREAM2, 180, align='center', track=0.14)

p.im = p.im.crop((0, 0, W * S, (fy + FH) * S))
p.grain(0.02)
p.save(sys.argv[1] if len(sys.argv) > 1 else '/home/user/mock/work/phone_home.png')
