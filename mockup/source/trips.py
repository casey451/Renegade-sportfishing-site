import sys; sys.path.insert(0, '/home/user/mock/scripts')
from ui import *

DATES = [('Sat', '1', 8), ('Sat', '8', 0), ('Sat', '15', 14), ('Sat', '22', 20), ('Sat', '29', 6)]
RATES = [('Half Day', '30', '$3,000'), ('3/4 Day', '30', '$5,250'), ('Full Day', '25', '$6,875'), ('Overnight', '20', '$8,000'),
         ('1.5 Day', '20', '$12,000'), ('2 Day', '18', '$14,400'), ('2.5 Day', '18', '$18,000')]
STEPS = [('Pick a date', 'Open Party or Private Charter.'), ('Pay securely', 'Checkout by FareHarbor.'), ('Check in', 'At H&M Landing, 2803 Emerson St.')]

def chevron(p, x, y, d=1, a=220):
    p.line(x, y - 5, x + 5 * d, y, CREAM, a); p.line(x, y + 5, x + 5 * d, y, CREAM, a)

# =============================== DESKTOP
def desktop(out):
    W = 1440; p = Page(W, 3600, NAVY)
    BAND = 520
    p.paste(scene(W, BAND, 1.0, 1500, -380, warm=0.8, sharpen=False, vignette=0.3), 0, 0)
    p.scrim(0, 0, W, 140, INK, 0.5, 0.0)
    p.scrim(0, BAND - 220, W, 220, NAVY, 0.0, 1.0, 'v', 1.3)
    # header
    lg, lw = logo(54, compact=True); p.paste(lg, 48, 17)
    x = W - 48; bw = p.button(x, 24, 'BOOK ONLINE', h=40, padx=22, size=11, align='right'); x -= bw + 40
    for item in ['TRIP INFO', 'THE RENEGADE', 'TRIPS']:
        w = p.measure(item, 'wide', 11, 0.22)
        p.text(x - w, 38, item, 'wide', 11, CREAM, 235, track=0.22)
        if item == 'TRIPS': p.line(x - w, 58, x, 58, GOLD, 255, 1.5)
        x -= w + 36
    p.line(72, 262, 108, 262, ROSE, 200)
    p.label(122, 256, 'Departs H&M Landing · San Diego', 11, ROSE, 240)
    p.text(66, 280, 'Trips', 'serif', 132, CREAM)

    # toggle + month
    y = BAND + 40
    p.box(72, y, 340, 46, CREAM, 50, r=23)
    p.box(76, y + 4, 156, 38, None, 0, fill=CREAM, falpha=235, r=19)
    p.label(154, y + 17, 'Open Party', 11, NAVY, 255, align='center', track=0.16)
    p.label(320, y + 17, 'Private Charter', 11, CREAM, 220, align='center', track=0.16)
    p.text(W - 72 - 120, y + 2, 'May 2027', 'serif', 40, CREAM, align='right')
    for i, d in enumerate((-1, 1)):
        cx = W - 72 - 92 + i * 56
        p.box(cx, y + 2, 44, 44, CREAM, 60, r=22)
        chevron(p, cx + 20 - (d < 0) * -3 - (d > 0) * 2, y + 24, d)

    # date rows
    lx, lr = 72, W - 72
    hy = y + 110
    cols = {'date': lx, 'trip': lx + 170, 'fish': lx + 520, 'seats': lx + 800, 'price': lr - 170}
    p.label(cols['date'], hy, 'Date', 10, CREAM2); p.label(cols['trip'], hy, 'Trip', 10, CREAM2)
    p.label(cols['fish'], hy, 'Targets', 10, CREAM2); p.label(cols['seats'], hy, 'Spots', 10, CREAM2)
    p.label(cols['price'], hy, 'Per angler', 10, CREAM2, align='right')
    ry = hy + 28; RH = 104
    for dow, day, left in DATES:
        sold = left == 0
        a = 120 if sold else 255
        p.line(lx, ry, lr, ry, CREAM, 34)
        p.label(cols['date'], ry + 26, dow, 10, ROSE, 220 if not sold else 120)
        p.text(cols['date'] - 2, ry + 42, day, 'serif', 46, CREAM, a)
        p.text(cols['trip'], ry + 30, 'Overnight', 'serif', 36, CREAM, a)
        p.text(cols['fish'], ry + 42, 'Tuna · Yellowtail · Dorado', 'sans', 16, CREAM2, a)
        p.text(cols['seats'], ry + 42, 'Sold out' if sold else f'{left} left', 'sans', 16, CREAM if not sold else CREAM2, a)
        p.text(cols['price'], ry + 32, '$199', 'serif-i', 38, CREAM, a, align='right')
        if sold:
            p.label(lr, ry + 46, 'Join Wait List', 10, CREAM2, 200, align='right')
        else:
            p.button(lr, ry + 30, 'BOOK', h=44, padx=26, size=11, align='right')
        ry += RH
    p.line(lx, ry, lr, ry, CREAM, 34)
    p.text(lx, ry + 22, 'Sample dates. Live times, prices and seats come from the booking system.', 'sans', 12, CREAM2, 170)

    # private charter
    y2 = ry + 150
    p.rect(0, y2 - 80, W, 640, INK, 140)
    p.label(72, y2, 'Whole boat', 11, ROSE, 230)
    p.text(68, y2 + 22, 'Private Charter', 'serif', 72, CREAM)
    p.text(70, y2 + 112, 'Your group. Your date.', 'serif-i', 30, CREAM2)
    p.button(72, y2 + 190, 'BOOK A CHARTER', h=56, padx=32, size=12)
    tx, tr = 620, W - 72
    p.label(tx, y2 - 28, 'Charter Rates', 11, ROSE, 240); p.label(tx, y2 + 6, 'Trip', 10, CREAM2); p.label(tr - 250, y2 + 6, 'Max anglers', 10, CREAM2, align='right'); p.label(tr, y2 + 6, 'Rate', 10, CREAM2, align='right')
    yy = y2 + 32
    for n, a_, t in RATES:
        p.line(tx, yy, tr, yy, CREAM, 34)
        p.frac_text(tx, yy + 14, n, 'serif', 30, CREAM)
        p.text(tr - 250, yy + 20, a_, 'sans', 18, CREAM, 230, align='right')
        p.text(tr, yy + 20, t, 'sans', 18, CREAM, align='right')
        yy += 64
    p.line(tx, yy, tr, yy, CREAM, 34)

    # how it works
    y3 = yy + 150
    colw = (W - 144 - 96) / 3
    for i, (h, s) in enumerate(STEPS):
        cx = 72 + i * (colw + 48)
        p.line(cx, y3, cx + colw, y3, CREAM, 50)
        p.label(cx, y3 + 26, f'0{i+1}', 10, ROSE, 230)
        p.text(cx, y3 + 50, h, 'serif', 40, CREAM)
        p.text(cx, y3 + 104, s, 'sans', 16, CREAM2)

    # footer
    fy = y3 + 230; FH = 460
    p.rect(0, fy, W, FH, INK)
    lg, lw = logo(150); p.paste(lg, (W - lw) / 2, fy + 90)
    p.text(W / 2, fy + 274, 'Built on Good Times', 'serif-i', 34, ROSE, align='center')
    p.line(72, fy + 360, W - 72, fy + 360, CREAM, 30)
    p.label(72, fy + 392, 'H&M Landing · 2803 Emerson St · Directions', 10, CREAM2)
    p.label(W / 2, fy + 392, 'Book Online   ·   Instagram   ·   Privacy', 10, CREAM2, align='center')
    p.label(W - 72, fy + 392, '© 2027 Renegade Sportfishing', 10, CREAM2, align='right')
    p.im = p.im.crop((0, 0, W * S, (fy + FH) * S)); p.grain(0.02); p.save(out)

# =============================== PHONE
def phone(out):
    W = 390; G = 24; p = Page(W, 4200, NAVY)
    BAND = 360
    p.paste(scene(W, BAND, 0.8, 330, -330, warm=0.8, sharpen=False, vignette=0.3), 0, 0)
    p.scrim(0, 0, W, 110, INK, 0.5, 0.0)
    p.scrim(0, BAND - 180, W, 180, NAVY, 0.0, 1.0, 'v', 1.3)
    lg, lw = logo(36, compact=True); p.paste(lg, 18, 16)
    p.line(W - 82, 30, W - 66, 30, CREAM, 235, 1.5); p.line(W - 82, 37, W - 66, 37, CREAM, 235, 1.5)
    p.label(W - 18, 28, 'Menu', 10, CREAM, 240, align='right', track=0.16)
    p.button(W - 96, 16, 'BOOK', h=36, padx=16, size=10, align='right')
    p.label(G, 180, 'Departs H&M Landing', 9.5, ROSE, 240, track=0.18)
    p.text(G - 4, 198, 'Trips', 'serif', 92, CREAM)

    y = BAND + 20
    p.box(G, y, W - 2 * G, 44, CREAM, 50, r=22)
    half = (W - 2 * G - 8) / 2
    p.box(G + 4, y + 4, half, 36, None, 0, fill=CREAM, falpha=235, r=18)
    p.label(G + 4 + half / 2, y + 16, 'Open Party', 10, NAVY, 255, align='center', track=0.14)
    p.label(G + 4 + half * 1.5, y + 16, 'Private Charter', 10, CREAM, 220, align='center', track=0.14)
    my = y + 80
    p.text(G, my, 'May 2027', 'serif', 34, CREAM)
    for i, d in enumerate((-1, 1)):
        cx = W - G - 84 + i * 44
        p.box(cx, my + 2, 38, 38, CREAM, 60, r=19)
        chevron(p, cx + 17 - (d > 0) * 2 + (d < 0) * 3, my + 21, d)
    cy = my + 70
    for dow, day, left in DATES:
        sold = left == 0; a = 120 if sold else 255
        p.line(G, cy, W - G, cy, CREAM, 34)
        p.label(G, cy + 22, dow, 9, ROSE, 220 if not sold else 120, track=0.16)
        p.text(G - 1, cy + 36, day, 'serif', 40, CREAM, a)
        p.text(G + 66, cy + 20, 'Overnight', 'serif', 30, CREAM, a)
        p.label(G + 66, cy + 62, 'Sold out' if sold else f'{left} spots left', 9, CREAM2, a, track=0.14)
        p.text(W - G, cy + 18, '$199', 'serif-i', 30, CREAM, a, align='right')
        if sold:
            p.label(W - G, cy + 64, 'Wait List', 9, CREAM2, 200, align='right', track=0.14)
        else:
            p.button(W - G, cy + 56, 'BOOK', h=32, padx=16, size=9.5, align='right')
        cy += 108
    p.line(G, cy, W - G, cy, CREAM, 34)
    p.text(G, cy + 16, 'Sample dates.', 'sans', 11, CREAM2, 170)

    y2 = cy + 100
    p.rect(0, y2 - 50, W, 720, INK, 140)
    p.label(G, y2, 'Whole boat', 10, ROSE, 230)
    p.text(G - 3, y2 + 18, 'Private Charter', 'serif', 48, CREAM)
    p.text(G - 1, y2 + 76, 'Your group. Your date.', 'serif-i', 24, CREAM2)
    yy = y2 + 140
    for n, a_, t in RATES:
        p.line(G, yy, W - G, yy, CREAM, 34)
        p.frac_text(G, yy + 12, n, 'serif', 26, CREAM)
        p.text(W - G - 110, yy + 18, a_, 'sans', 15, CREAM2, align='right')
        p.text(W - G, yy + 18, t, 'sans', 15, CREAM, align='right')
        yy += 56
    p.line(G, yy, W - G, yy, CREAM, 34)
    p.label(G, y2 + 122, 'Charter Rates', 8.5, ROSE, 230, track=0.14); p.label(W - G - 110, y2 + 122, 'Max anglers', 8.5, CREAM2, 200, align='right', track=0.14)
    p.button(G, yy + 30, 'BOOK A CHARTER', h=56, size=12, w=W - 2 * G)

    y3 = yy + 170
    for i, (h, s) in enumerate(STEPS):
        p.line(G, y3, W - G, y3, CREAM, 50)
        p.label(G, y3 + 24, f'0{i+1}', 9, ROSE, 230)
        p.text(G + 40, y3 + 14, h, 'serif', 32, CREAM)
        p.text(G + 40, y3 + 58, s, 'sans', 14, CREAM2)
        y3 += 100
    fy = y3 + 40; FH = 430
    p.rect(0, fy, W, FH, INK)
    lg, lw = logo(104); p.paste(lg, (W - lw) / 2, fy + 60)
    p.text(W / 2, fy + 196, 'Built on Good Times', 'serif-i', 26, ROSE, align='center')
    p.line(G, fy + 262, W - G, fy + 262, CREAM, 30)
    p.label(W / 2, fy + 290, 'H&M Landing · 2803 Emerson St', 9, CREAM2, align='center', track=0.14)
    p.label(W / 2, fy + 312, 'San Diego, CA', 9, CREAM2, align='center', track=0.14)
    p.label(W / 2, fy + 340, 'Book Online  ·  Directions', 9, CREAM2, align='center', track=0.14)
    p.label(W / 2, fy + 362, 'Instagram  ·  Privacy', 9, CREAM2, align='center', track=0.14)
    p.label(W / 2, fy + 396, '© 2027 Renegade Sportfishing', 9, CREAM2, 180, align='center', track=0.14)
    p.im = p.im.crop((0, 0, W * S, (fy + FH) * S)); p.grain(0.02); p.save(out)

if __name__ == '__main__':
    desktop('/home/user/mock/work/desk_trips.png')
    phone('/home/user/mock/work/phone_trips.png')
