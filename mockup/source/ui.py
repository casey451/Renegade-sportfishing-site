import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 2  # render scale (retina)
FD = '/home/user/mock/fonts/'
FONTS = {
    'serif': FD + 'InstrumentSerif.ttf',
    'serif-i': FD + 'InstrumentSerif-Italic.ttf',
    'wide': FD + 'ArchivoX-500.ttf',
    'wide-b': FD + 'ArchivoX-600.ttf',
    'sans': FD + 'Archivo-400.ttf',
    'sans-m': FD + 'Archivo-500.ttf',
}
_fc = {}
def font(name, size):
    k = (name, size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FONTS[name], int(round(size * S)))
    return _fc[k]

INK = (7, 17, 28); NAVY = (12, 29, 46); NAVY2 = (19, 42, 64)
CREAM = (243, 235, 221); CREAM2 = (191, 182, 166); GOLD = (198, 161, 91); GOLDINK = (26, 18, 4); BRASSL = (220, 195, 145)  # brass #C6A15B, light brass #DCC391
ROSE = (233, 185, 138)

class Page:
    def __init__(self, w, h, bg=NAVY):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w * S, h * S), bg + (255,))
        self.d = ImageDraw.Draw(self.im)

    # ---- primitives (all coords in CSS px)
    def rect(self, x, y, w, h, fill, alpha=255):
        lay = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).rectangle([x * S, y * S, (x + w) * S - 1, (y + h) * S - 1], fill=fill + (alpha,))
        self.im.alpha_composite(lay)

    def line(self, x1, y1, x2, y2, fill=CREAM, alpha=36, width=1):
        lay = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).line([x1 * S, y1 * S, x2 * S, y2 * S], fill=fill + (alpha,), width=max(1, int(width * S)))
        self.im.alpha_composite(lay)

    def box(self, x, y, w, h, outline=CREAM, alpha=40, width=1, fill=None, falpha=0, r=2):
        lay = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).rounded_rectangle([x * S, y * S, (x + w) * S - 1, (y + h) * S - 1], radius=r * S,
                                              fill=(fill + (falpha,)) if fill else None,
                                              outline=outline + (alpha,) if outline else None, width=int(width * S))
        self.im.alpha_composite(lay)

    def paste(self, img, x, y):
        self.im.alpha_composite(img.convert('RGBA'), (int(x * S), int(y * S)))

    def measure(self, s, f, size, track=0.0):
        fo = font(f, size)
        if not track:
            return fo.getlength(s) / S
        return (sum(fo.getlength(c) for c in s) + track * size * S * (len(s) - 1)) / S

    def frac_text(self, x, y, s, f, size, fill=CREAM, alpha=255):
        """Like text() but draws a typeset 3/4 for the vulgar fraction, which the serif lacks."""
        if '¾' not in s:
            return self.text(x, y, s, f, size, fill, alpha)
        pre, post = s.split('¾', 1)
        w = self.text(x, y, pre, f, size, fill, alpha) if pre else 0
        small = size * 0.55
        self.text(x + w, y + size * 0.08, '3', f, small, fill, alpha)
        w += self.measure('3', f, small)
        self.text(x + w - size * 0.02, y + size * 0.02, '⁄' if False else '/', f, size * 0.8, fill, alpha)
        w += self.measure('/', f, size * 0.8) - size * 0.04
        self.text(x + w, y + size * 0.42, '4', f, small, fill, alpha)
        w += self.measure('4', f, small) + size * 0.06
        return w + self.text(x + w, y, post, f, size, fill, alpha)

    def text(self, x, y, s, f, size, fill=CREAM, alpha=255, track=0.0, align='left', baseline=False):
        """y is the top of the text box (ascender line) unless baseline=True."""
        fo = font(f, size)
        wdt = self.measure(s, f, size, track)
        if align == 'center': x = x - wdt / 2
        elif align == 'right': x = x - wdt
        lay = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        dl = ImageDraw.Draw(lay)
        anchor = 'ls' if baseline else 'la'
        if not track:
            dl.text((x * S, y * S), s, font=fo, fill=fill + (alpha,), anchor=anchor)
        else:
            cx = x * S
            for c in s:
                dl.text((cx, y * S), c, font=fo, fill=fill + (alpha,), anchor=anchor)
                cx += fo.getlength(c) + track * size * S
        self.im.alpha_composite(lay)
        return wdt

    def glass(self, x, y, w, h, blur=18, tint=INK, talpha=90, outline_alpha=40, r=2):
        X, Y, W, H = [int(v * S) for v in (x, y, w, h)]
        reg = self.im.crop((X, Y, X + W, Y + H)).filter(ImageFilter.GaussianBlur(blur * S / 2))
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, W - 1, H - 1], radius=r * S, fill=255)
        self.im.paste(reg, (X, Y), m)
        self.box(x, y, w, h, outline=CREAM, alpha=outline_alpha, fill=tint, falpha=talpha, r=r)

    def button(self, x, y, label, h=56, padx=30, size=13, w=None, align='left'):
        tw = self.measure(label, 'wide-b', size, 0.16)
        bw = w if w else tw + padx * 2
        if align == 'right': x = x - bw
        self.box(x, y, bw, h, outline=None, fill=INK, falpha=95, r=2)
        self.box(x, y, bw, h, outline=GOLD, alpha=255, width=1.25, fill=GOLD, falpha=30, r=2)
        self.text(x + bw / 2, y + h / 2 + size * 0.36, label, 'wide-b', size, BRASSL, track=0.16, align='center', baseline=True)
        return bw

    def label(self, x, y, s, size=11, fill=CREAM2, alpha=255, align='left', track=0.22):
        return self.text(x, y, s.upper(), 'wide', size, fill, alpha, track=track, align=align)

    def arrow(self, x, y, size=12, fill=CREAM, alpha=255):
        # thin right arrow, y = vertical center
        L = size
        self.line(x, y, x + L, y, fill, alpha, 1)
        self.line(x + L - 4, y - 4, x + L, y, fill, alpha, 1)
        self.line(x + L - 4, y + 4, x + L, y, fill, alpha, 1)

    def link(self, x, y, s, size=13, fill=CREAM, alpha=255, align='left'):
        w = self.measure(s.upper(), 'wide', size, 0.2)
        if align == 'right': x -= w + 22
        self.text(x, y, s.upper(), 'wide', size, fill, alpha, track=0.2)
        self.arrow(x + w + 10, y + size * 0.62, 12, fill, alpha)
        self.line(x, y + size * 1.55, x + w + 22, y + size * 1.55, fill, int(alpha * 0.35))
        return w + 22

    def scrim(self, x, y, w, h, color, a0, a1, direction='v', power=1.0):
        X, Y, W, H = [int(v * S) for v in (x, y, w, h)]
        if direction == 'v':
            t = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
        else:
            t = np.ones((H, 1)) * np.linspace(0, 1, W)[None, :]
        t = t ** power
        a = (a0 + (a1 - a0) * t) * 255
        lay = np.zeros((H, W, 4), np.uint8); lay[..., :3] = color; lay[..., 3] = np.clip(a, 0, 255)
        self.im.alpha_composite(Image.fromarray(lay, 'RGBA'), (X, Y))

    def grain(self, amount=0.022, seed=3):
        a = np.array(self.im).astype(np.float32)
        rng = np.random.default_rng(seed)
        n = rng.standard_normal(a.shape[:2]).astype(np.float32)
        n = cv2.GaussianBlur(n, (0, 0), 0.6)
        a[..., :3] += n[..., None] * amount * 255
        self.im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); self.d = ImageDraw.Draw(self.im)

    def save(self, path):
        self.im.convert('RGB').save(path, optimize=True)


PLATE = None
PADT = 900
def plate():
    global PLATE
    if PLATE is None:
        PL = Image.open('/home/user/mock/work/plate.png').convert('RGB')
        PLATE = Image.new('RGB', (PL.width, PL.height + PADT))
        top = PL.crop((0, 0, PL.width, 1)).resize((PL.width, PADT))
        PLATE.paste(top, (0, 0)); PLATE.paste(PL, (0, PADT))
    return PLATE

def scene(w, h, sc, x0, y0, warm=0.0, sharpen=True, vignette=0.35):
    """Crop the plate so that source px (sx,sy) lands at screen (x0+sx*sc, y0+sy*sc). Returns RGBA at S."""
    OX = 1500
    px0 = (0 - x0) / sc + OX; py0 = (0 - y0) / sc
    px1 = (w - x0) / sc + OX; py1 = (h - y0) / sc
    im = plate().crop((int(px0), int(py0) + PADT, int(round(px1)), int(round(py1)) + PADT)).resize((w * S, h * S), Image.LANCZOS)
    if sharpen:
        im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=55, threshold=2))
    a = np.array(im).astype(np.float32) / 255
    # gentle film curve + warm/cool split
    a = np.clip(0.5 + (a - 0.5) * 1.07, 0, 1) * 0.93
    lum = a.mean(2, keepdims=True)
    a = a + warm * lum * np.array([0.035, 0.008, -0.03]) + (1 - lum) * np.array([-0.01, 0.0, 0.012])
    if vignette:
        H, W = a.shape[:2]
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        a *= (1 - vignette * np.clip(r - 0.55, 0, 1) ** 1.6)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')

LOGO = None
def logo(height, compact=False):
    global LOGO
    if LOGO is None:
        LOGO = Image.open('/home/user/mock/work/logo.png').convert('RGBA')
    lg = LOGO.crop((0, 0, LOGO.width, 270)) if compact else LOGO
    w = int(lg.width * height * S / lg.height)
    return lg.resize((w, int(height * S)), Image.LANCZOS), w / S
