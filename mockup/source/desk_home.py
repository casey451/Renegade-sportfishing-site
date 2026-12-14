import sys; sys.path.insert(0, '/home/user/mock/scripts')
from ui import *

W = 1440
HERO = 900
p = Page(W, 3800, NAVY)

# ---------------- HERO
p.paste(scene(W, HERO, 0.75, 500, -54, warm=0.6), 0, 0)
p.scrim(0, 0, W, 150, INK, 0.55, 0.0)                     # header legibility
p.scrim(0, 380, 700, HERO - 380, INK, 0.38, 0.0, 'h', 1.4)  # left text zone, over water only
p.scrim(0, HERO - 260, W, 260, NAVY, 0.0, 0.92, 'v', 1.6)  # melt into page

def header(p, y=0, solid=False):
    if solid: p.rect(0, y, W, 88, INK)
    lg, lw = logo(54, compact=True)
    p.paste(lg, 48, y + 17)
    x = W - 48
    bw = p.button(x, y + 24, 'BOOK ONLINE', h=40, padx=22, size=11, align='right')
    x -= bw + 40
    for item in ['TRIP INFO', 'THE RENEGADE', 'TRIPS']:
        w = p.measure(item, 'wide', 11, 0.22)
        p.text(x - w, y + 38, item, 'wide', 11, CREAM, 235, track=0.22)
        x -= w + 36
    if solid: p.line(0, y + 88, W, y + 88, CREAM, 26)
header(p)

x = 72
p.line(x, 476, x + 36, 476, ROSE, 200)
p.label(x + 50, 470, 'Sportfishing · H&M Landing', 11, ROSE, 240)
p.text(x - 4, 500, 'Offshore from', 'serif', 84, CREAM)
p.text(x - 4, 584, 'San Diego.', 'serif', 84, CREAM)
bw = p.button(x, 700, 'BOOK A TRIP', h=56, padx=34, size=12)
p.link(x + bw + 32, 723, 'Full Schedule', 12)

# bottom band
by = 828
p.line(48, by, W - 48, by, CREAM, 40)
p.box(48, by + 18, 36, 36, CREAM, 70, r=18)                       # pause
p.rect(62, by + 29, 3, 14, CREAM, 230); p.rect(68, by + 29, 3, 14, CREAM, 230)
p.label(100, by + 31, 'Sunrise 6:42   ·   Water 64°F   ·   Swell 3 ft @ 12 s', 11, CREAM, 215, track=0.18)
chip = 'May  ·  Overnight  ·  $199'
cw = p.measure(chip.upper(), 'wide', 11, 0.18) + 50
p.glass(W - 48 - cw, by + 16, cw, 40, tint=INK, talpha=70, outline_alpha=50, r=20)
p.rect(W - 48 - cw + 20, by + 34, 6, 6, GOLD)
p.label(W - 48 - cw + 34, by + 31, chip, 11, CREAM, 240, track=0.18)
p.text(W - 48, by - 26, 'Still image. Stand-in for the hero video.', 'sans', 11, CREAM, 150, align='right')

# ---------------- TRIPS
y0 = HERO + 110
p.label(72, y0, '01', 11, ROSE, 230)
p.text(68, y0 + 22, 'Trips', 'serif', 72, CREAM)
# toggle
ty = y0 + 130
p.box(72, ty, 340, 46, CREAM, 50, r=23)
p.box(232, ty + 4, 176, 38, None, 0, fill=CREAM, falpha=235, r=19)
p.label(154, ty + 17, 'Open Party', 11, CREAM, 220, align='center', track=0.16)
p.label(320, ty + 17, 'Private Charter', 11, NAVY, 255, align='center', track=0.16)

# May card
cy = ty + 92
p.box(72, cy, 340, 196, ROSE, 80, r=2, fill=NAVY2, falpha=150)
p.label(96, cy + 26, 'May · Open Party', 11, ROSE, 240)
p.text(94, cy + 52, 'Overnight', 'serif', 44, CREAM)
p.text(94, cy + 100, '$199', 'serif-i', 44, CREAM)
p.label(96, cy + 160, 'Per angler · Limited load 20', 10, CREAM2, 230)

# list
lx, lr = 520, W - 72
hy = y0 + 40
p.label(lx, hy - 34, 'Charter Rates', 11, ROSE, 240)
p.label(lx, hy, 'Trip', 10, CREAM2)
p.label(lr - 360, hy, 'Max anglers', 10, CREAM2, align='right')
p.label(lr - 170, hy, 'Rate', 10, CREAM2, align='right')
rows = [('Half Day', '30', '$3,000'), ('3/4 Day', '30', '$5,250'), ('Full Day', '25', '$6,875'), ('Overnight', '20', '$8,000'),
        ('1.5 Day', '20', '$12,000'), ('2 Day', '18', '$14,400'), ('2.5 Day', '18', '$18,000')]
ry = hy + 26
RH = 74
for i, (n, a, t) in enumerate(rows):
    p.line(lx, ry, lr, ry, CREAM, 34)
    p.label(lx, ry + 31, f'{i+1:02d}', 10, CREAM2, 160)
    p.frac_text(lx + 44, ry + 20, n, 'serif', 34, CREAM)
    p.text(lr - 360, ry + 27, a, 'sans', 19, CREAM, 230, align='right')
    p.text(lr - 170, ry + 27, t, 'sans', 19, CREAM, 255, align='right')
    p.link(lr, ry + 30, 'Book', 11, CREAM, 230, align='right')
    ry += RH
p.line(lx, ry, lr, ry, CREAM, 34)
p.link(lx, ry + 36, 'Charter details', 12, CREAM)

# ---------------- THE BOAT
y1 = HERO + 920
BH = 760
p.paste(scene(W, BH, 0.6, 760, 40, warm=0.9, vignette=0.45), 0, y1)
p.scrim(0, y1, W, 220, NAVY, 0.9, 0.0, 'v', 1.2)
p.scrim(0, y1 + BH - 330, W, 330, INK, 0.0, 0.85, 'v', 1.3)
p.label(72, y1 + 70, '02', 11, ROSE, 230)
p.text(68, y1 + 92, 'The Renegade', 'serif', 72, CREAM)
p.text(68, y1 + BH - 268, 'Founded on Old Testament Values', 'serif-i', 58, CREAM)
stats = [('60', 'ft', 'Length'), ('20', '', 'Bunks'), ('11', 'kn', 'Cruise'), ('3', 'well', 'Bait tank'), ('2', 'ton', 'Fish hold')]
sx = 72; sy = y1 + BH - 150
p.line(72, sy - 18, W - 72, sy - 18, CREAM, 50)
colw = (W - 144) / 5
for i, (n, u, l) in enumerate(stats):
    cx = 72 + i * colw
    if i: p.line(cx, sy - 18, cx, sy + 86, CREAM, 40)
    nx = cx + (24 if i else 0)
    w = p.text(nx, sy, n, 'serif', 54, CREAM)
    if u: p.text(nx + w + 8, sy + 26, u.upper(), 'wide', 12, CREAM2, track=0.18)
    p.label(nx, sy + 64, l, 10, CREAM2, 230)
p.link(W - 72, y1 + 104, 'See inside', 12, CREAM, align='right')

# ---------------- BEFORE YOU GO
y2 = y1 + BH + 120
p.label(72, y2, '03', 11, ROSE, 230)
p.text(68, y2 + 22, 'Trip Info', 'serif', 72, CREAM)
items = ['What to Bring', 'Passports & Permits', 'Fishing Licenses', 'Galley', 'Check-In', 'Weather & Cancellations']
ANS = "Photo ID, layers, a windproof jacket, non-slip shoes, hat, sunscreen and cash for the galley and tips."
def wrap(p, s, f, size, maxw):
    out, cur = [], ''
    for w in s.split():
        t = (cur + ' ' + w).strip()
        if p.measure(t, f, size) > maxw and cur: out.append(cur); cur = w
        else: cur = t
    out.append(cur); return out
gx = 72; gw = (W - 144 - 2 * 48) / 3; gy = y2 + 150
OPEN_H = 96
for i, it in enumerate(items):
    cx = gx + (i % 3) * (gw + 48); cyy = gy + (i // 3) * (92 + OPEN_H)
    p.line(cx, cyy, cx + gw, cyy, CREAM, 40)
    p.text(cx, cyy + 28, it, 'sans', 20, CREAM)
    pcx = cx + gw - 10; pcy = cyy + 40
    p.line(pcx - 7, pcy, pcx + 7, pcy, CREAM, 200)
    if i == 0:
        for k, ln in enumerate(wrap(p, ANS, 'sans', 16, gw - 40)):
            p.text(cx, cyy + 74 + k * 26, ln, 'sans', 16, CREAM2)
    else:
        p.line(pcx, pcy - 7, pcx, pcy + 7, CREAM, 200)
p.line(gx, gy + 184 + OPEN_H, W - 72, gy + 184 + OPEN_H, CREAM, 40)

# ---------------- FOOTER
fy = y2 + 450 + OPEN_H
FH = 460
p.rect(0, fy, W, FH, INK)
lg, lw = logo(150)
p.paste(lg, (W - lw) / 2, fy + 90)
p.text(W / 2, fy + 274, 'Built on Good Times', 'serif-i', 34, ROSE, align='center')
p.line(72, fy + 360, W - 72, fy + 360, CREAM, 30)
p.label(72, fy + 392, 'H&M Landing · 2803 Emerson St · Directions', 10, CREAM2)
p.label(W / 2, fy + 392, 'Book Online   ·   Instagram   ·   Privacy', 10, CREAM2, align='center')
p.label(W - 72, fy + 392, '© 2027 Renegade Sportfishing', 10, CREAM2, align='right')

p.im = p.im.crop((0, 0, W * S, (fy + FH) * S))
p.grain(0.02)
p.save(sys.argv[1] if len(sys.argv) > 1 else '/home/user/mock/work/desk_home.png')
