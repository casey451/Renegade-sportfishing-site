#!/usr/bin/env python3
"""Stand-in hero stills, rebuilt from the approved rendering (mockup/05-hero-desktop.png).

These are NOT the launch photos. They exist so the hero, its budgets and its safe zones can be built
and measured before the real stills and video arrive (BUILD-PLAN phase 8). Replace them by dropping
real files into site/public/hero/ under the same names (or bump the version in src/data/scenes.ts).

How it works
  1. The sea, sky and coastline of the rendering are procedural (mockup/source/plate.py, fixed seeds),
     so they are regenerated here without the boat, the scrims or any UI.
  2. The boat, its wake and its reflection are lifted from the rendering wherever it differs from that
     clean background (scrims and vignette divided out first; header text bridged).
  3. One clean master is cropped to the two plates of DESIGN-DECISIONS §2.3 (landscape 16:9, portrait 9:16),
     graded per time of day, vignetted, grained and encoded to AVIF and WebP inside the 04 §2 budgets.

Nothing under mockup/ is written. Needs: python3, numpy, opencv-python, Pillow >= 11.3 (AVIF).
Usage: python3 scripts/stand-in/make_hero_stills.py [--preview DIR]     (run from site/)
"""
import io, json, os, sys
import numpy as np, cv2
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, '..', '..'))
MOCK = os.path.normpath(os.path.join(SITE, '..', 'mockup', '05-hero-desktop.png'))
OUT = os.path.join(SITE, 'public', 'hero')
VERSION = 'v1'

# ---- 1. background plate (from mockup/source/plate.py; same numbers, same seeds) -------------------
W0, H0 = 1080, 1392                    # size of the boat photo the rendering was built on
OX, PADR, PADB, PADT = 1500, 200, 700, 900
W, H = W0 + OX + PADR, H0 + PADB
HY = 605

def grad(stops, t):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,), np.float32)
    for i in range(len(stops) - 1):
        a, ca = stops[i]; b, cb = stops[i + 1]
        m = (t >= a) & (t <= b); f = ((t - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - f) + np.array(cb) * f
    return out / 255

def smooth_noise(n, scale, seed):
    r = np.random.default_rng(seed).standard_normal(n // scale + 3).astype(np.float32)
    return cv2.resize(r[None, :], (n, 1), interpolation=cv2.INTER_CUBIC)[0]

def background():
    ys = np.arange(H, dtype=np.float32)
    sky = grad([(0, (46, 74, 112)), (0.5, (112, 135, 166)), (0.78, (196, 178, 182)), (0.9, (228, 196, 180)),
                (0.965, (214, 190, 182)), (1, (150, 160, 182))], ys / HY)
    canvas = np.zeros((H, W, 3), np.float32); canvas[:] = sky[:, None, :]
    rng = np.random.default_rng(7)
    n = rng.standard_normal((H // 8 + 1, W // 60 + 1)).astype(np.float32)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC); n = cv2.GaussianBlur(n, (0, 0), 18, 9)
    band = np.exp(-((ys - HY * 0.80) / 90) ** 2)[:, None]
    canvas += (n * 0.03 * band)[..., None] * np.array([1, 0.9, 0.85])
    X = np.arange(W, dtype=np.float32)
    haze = np.array([150, 152, 172]) / 255
    def fill_profile(h, mix, blur=0.9):
        lay = np.zeros((H, W), np.float32)
        for x in np.where(h > 0.3)[0]:
            top = HY - h[x]; yi = int(np.floor(top))
            lay[yi + 1:HY + 1, x] = 1; lay[yi, x] = 1 - (top - yi)
        lay = cv2.GaussianBlur(lay, (0, 0), blur)
        return lay, sky[HY - 30] * (1 - mix) + haze * mix
    hm = np.clip(11 + 6 * smooth_noise(W, 140, 3) + 3 * smooth_noise(W, 40, 4), 3, None)
    hp = np.zeros(W, np.float32)
    xs = np.array([600, 760, 980, 1150, 1260, 1318, 1340]); hs = np.array([4, 15, 27, 25, 16, 4, 0])
    m = (X >= 600) & (X <= 1340); hp[m] = np.interp(X[m], xs, hs) + 1.2 * smooth_noise(W, 25, 5)[m]
    hp[1286:1289] = np.maximum(hp[1286:1289], hp[1286:1289] + 6)
    hc = np.zeros(W, np.float32)
    m = (X >= 1350) & (X <= 1900); hc[m] = 4.5 + 1.0 * smooth_noise(W, 30, 6)[m]
    for cxp, hh, ww in [(1402, 14, 7), (1412, 22, 6), (1421, 31, 5), (1430, 19, 8), (1441, 27, 6), (1450, 35, 4),
                        (1458, 24, 7), (1468, 17, 9), (1480, 29, 5), (1489, 20, 7), (1501, 12, 10), (1515, 9, 12)]:
        hc[cxp:cxp + ww] = np.maximum(hc[cxp:cxp + ww], hh)
    for h_, mix_ in ((hm, 0.2), (hp, 0.56), (hc, 0.5)):
        lay, col = fill_profile(h_, mix_)
        canvas = canvas * (1 - lay[..., None]) + col * lay[..., None]
    canvas += np.exp(-((ys - HY + 4) / 7.0) ** 2)[:, None, None] * np.array([0.06, 0.045, 0.03])
    N = 2048
    rng2 = np.random.default_rng(11)
    fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
    k = np.sqrt((fx * 3.2) ** 2 + (fy * 1.0) ** 2) + 1e-9
    spec = np.exp(-((k - 0.045) / 0.025) ** 2) + 0.35 * np.exp(-((k - 0.11) / 0.05) ** 2)
    spec[0, 0] = 0
    hf = np.real(np.fft.ifft2(np.fft.fft2(rng2.standard_normal((N, N))) * spec)).astype(np.float32)
    slope = np.roll(hf, -1, 0) - np.roll(hf, 1, 0)
    tex = slope / slope.std(); tex = np.sign(tex) * np.abs(tex) ** 0.75
    texb = cv2.GaussianBlur(tex, (0, 0), 2.5)
    th_, tw_ = tex.shape
    yy, xx = np.mgrid[HY + 1:H, 0:W].astype(np.float32)
    dd = yy - HY; cx = OX + 540
    u = ((xx - cx) * 260 / dd) % tw_; v = (70000 / dd) % th_
    T = cv2.remap(tex, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    Tb = cv2.remap(texb, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    near = np.clip(dd / 260, 0, 1)[..., None]
    T = Tb * (1 - np.clip(dd / 120, 0, 1)) + T * np.clip(dd / 120, 0, 1)
    base = grad([(0, (176, 174, 186)), (0.03, (132, 140, 160)), (0.12, (84, 104, 128)), (0.4, (44, 68, 92)),
                 (1, (26, 44, 62))], dd / (H - HY))
    amp = (0.014 + 0.062 * np.clip(dd / 220, 0, 1))[..., None]
    water = base + T[..., None] * amp * np.array([0.9, 1.0, 1.1])
    water += np.clip(T, 1.2, None)[..., None] * 0.02 * (1 - near) * np.array([1, 0.9, 0.85])
    wb = [water]
    for L in (7, 17, 35, 61):
        k_ = np.ones((1, L), np.float32) / L
        wb.append(cv2.filter2D(water, -1, k_, borderType=cv2.BORDER_REFLECT))
    lvl = np.clip(dd / 700, 0, 1) * 4
    lo = np.floor(lvl).astype(int); fr = (lvl - lo)[..., None]; hi = np.minimum(lo + 1, 4)
    wbs = np.stack(wb, 0); r_, c_ = np.indices(lo.shape)
    canvas[HY + 1:] = wbs[lo, r_, c_] * (1 - fr) + wbs[hi, r_, c_] * fr
    canvas[HY - 1:HY + 2] = cv2.GaussianBlur(canvas[HY - 3:HY + 4], (1, 5), 0)[2:5]
    pl = Image.fromarray((np.clip(canvas, 0, 1) * 255).astype(np.uint8))
    padded = Image.new('RGB', (W, H + PADT))                 # ui.py plate(): the top row repeated upward
    padded.paste(pl.crop((0, 0, W, 1)).resize((W, PADT)), (0, 0)); padded.paste(pl, (0, PADT))
    return padded

def film(im):
    """ui.py scene() grade, without its vignette."""
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=55, threshold=2))
    a = np.array(im).astype(np.float32) / 255
    a = np.clip(0.5 + (a - 0.5) * 1.07, 0, 1) * 0.93
    lum = a.mean(2, keepdims=True)
    return a + 0.6 * lum * np.array([0.035, 0.008, -0.03]) + (1 - lum) * np.array([-0.01, 0.0, 0.012])

# ---- 2. clean master in the rendering's pixel grid, extended to the whole plate --------------------
# Rendering frame: scene(1440, 900, sc=0.75, x0=500, y0=-54) at 2x, so plate px (833, 72) is its corner and 1 plate px = 1.5 px.
MW, MH = 2880, 1800
EX0, EY0 = 1248, 1458                  # where the rendering sits inside the extended master

def master():
    pad = background()
    ext = pad.crop((1, 0, 2779, H + PADT))
    ext = film(ext.resize((ext.width * 3 // 2, ext.height * 3 // 2), Image.LANCZOS))     # 4167 x 4488
    bg = ext[EY0:EY0 + MH, EX0:EX0 + MW]

    mock = np.array(Image.open(MOCK).convert('RGB')).astype(np.float32) / 255
    yy, xx = np.mgrid[0:MH, 0:MW].astype(np.float32)
    def unscrim(a, alpha, col):
        al = alpha[..., None]; return (a - np.array(col) / 255 * al) / np.maximum(1 - al, 0.05)
    INK, NAVY = (7, 17, 28), (12, 29, 46)
    # desk_home.py scrims, undone last-first: page melt, left text zone, header
    t = np.clip((yy - 1280) / 519, 0, 1) ** 1.6
    clean = unscrim(mock, np.where(yy >= 1280, 0.92 * t, 0), NAVY)
    t = np.clip(xx / 1399, 0, 1) ** 1.4
    clean = unscrim(clean, np.where((yy >= 760) & (xx < 1400), 0.38 * (1 - t), 0), INK)
    clean = unscrim(clean, np.where(yy < 300, 0.55 * (1 - yy / 299), 0), INK)
    r = np.sqrt(((xx - MW / 2) / (MW / 2)) ** 2 + ((yy - MH / 2) / (MH / 2)) ** 2)
    clean /= (1 - 0.35 * np.clip(r - 0.55, 0, 1) ** 1.6)[..., None]

    d = cv2.GaussianBlur(np.abs(clean - bg).max(2), (0, 0), 1.6)
    m = np.clip((d - 0.028) / 0.04, 0, 1)
    m = np.maximum(m, cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), 2.0))
    # keep only the boat's side of the frame: right of the headline, above the bottom band and its note
    m *= np.clip((xx - 1085) / 25, 0, 1) * np.clip((1585 - yy) / 140, 0, 1)
    band = (yy >= 38) & (yy <= 138) & (xx >= 1640)           # nav labels and the Book Online button
    m[band] = 0
    out = bg * (1 - m[..., None]) + np.clip(clean, 0, 1) * m[..., None]
    # bridge the antennas across that band: straight lines between where they enter and leave it
    def runs(y):
        on = np.where(d[y, 1300:2100] > 0.06)[0] + 1300
        return [] if not len(on) else [(g[0], g[-1]) for g in np.split(on, np.where(np.diff(on) > 3)[0] + 1)]
    top, bot = runs(36), runs(140)
    for a0, a1 in top:
        c = (a0 + a1) / 2
        best = min(bot, key=lambda b: abs((b[0] + b[1]) / 2 - c), default=None)
        if best is None or abs((best[0] + best[1]) / 2 - c) > 14: continue
        col = clean[36, a0:a1 + 1].mean(0); wd = max(1, a1 - a0 - 2)
        lay = np.zeros((MH, MW), np.float32)
        cv2.line(lay, (int(round(c)), 36), (int(round((best[0] + best[1]) / 2)), 140), 1.0, int(wd), cv2.LINE_AA)
        lay = cv2.GaussianBlur(lay, (0, 0), 0.8)[..., None] * 0.8
        out = out * (1 - lay) + col * lay
    ext = ext.copy(); ext[EY0:EY0 + MH, EX0:EX0 + MW] = out
    return ext

# ---- 3. plates, grades, encodes --------------------------------------------------------------------
# Frames in rendering px (x0, y0, x1, y1). Landscape: name at 54-65% x, 42% y; whole boat 45-90% x.
# Portrait: whole boat inside x 11.5-88.5% (DESIGN-DECISIONS F6, with room for the 1.04 pull-back scale at rest),
# name at 46% y (clear of the phone stack).
FRAMES = {'l': (-320, 130, 2880, 1930), 'p': (898, -666, 2788, 2694)}
SIZES = {'l': [(1920, 1080), (1280, 720)], 'p': [(1080, 1920), (720, 1280)]}
AVIF_MAX = {'l': 146_000, 'p': 116_000}      # budgets are 150 KB and 120 KB (04 §2); the smaller size reuses the quality
WEBP_MAX = {'l': 190_000, 'p': 150_000}

def grade(a, time):
    lum = (a * np.array([0.2126, 0.7152, 0.0722])).sum(2, keepdims=True)
    if time == 'dawn':
        return a
    if time == 'day':                         # cool the rose band to pale haze, lift, add a little colour
        warm = np.clip((a[..., :1] - a[..., 2:]) * 5 + 0.25, 0, 1) * 0.8
        a = a * (1 - warm) + lum * np.array([0.93, 0.98, 1.06]) * warm
        a = a * np.array([0.90, 0.99, 1.10])
        lum = (a * np.array([0.2126, 0.7152, 0.0722])).sum(2, keepdims=True)
        a = lum + (a - lum) * 1.18
        return np.clip(a, 0, 1) ** 0.88
    if time == 'dusk':                        # low gold light
        a = a * np.array([1.13, 0.94, 0.74])
        return np.clip(0.5 + (a - 0.5) * 1.06, 0, 1) ** 1.06
    if time == 'night':                       # moonlit: mostly luminance, blue-silver, held low
        a = lum + (a - lum) * 0.35
        return np.clip(a, 0, 1) ** 1.35 * np.array([0.34, 0.44, 0.66])
    raise ValueError(time)

def plate(ext, key, time, size):
    x0, y0, x1, y1 = FRAMES[key]
    crop = ext[EY0 + y0:EY0 + y1, EX0 + x0:EX0 + x1]
    a = cv2.resize(crop, size, interpolation=cv2.INTER_AREA)
    a = grade(np.clip(a, 0, 1), time)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    a = a * (1 - 0.30 * np.clip(r - 0.6, 0, 1) ** 1.6)[..., None]           # soft vignette, baked in (DESIGN-DECISIONS §2.9)
    n = cv2.GaussianBlur(np.random.default_rng(3).standard_normal((h, w)).astype(np.float32), (0, 0), 0.6)
    a = a + n[..., None] * 0.012                                              # grain, baked in
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def encode(im, fmt, limit, q_hi):
    """Highest quality that fits the limit."""
    lo, hi, best, first = 20, q_hi, None, True
    while lo <= hi:
        q = hi if first else (lo + hi) // 2; first = False; buf = io.BytesIO()
        if fmt == 'avif': im.save(buf, 'AVIF', quality=q, speed=3, subsampling='4:2:0')
        else: im.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= limit: best = (q, buf.getvalue()); lo = q + 1
        else: hi = q - 1
    return best

if __name__ == '__main__':
    ext = master()
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    os.makedirs(OUT, exist_ok=True)
    ph = {}
    for time in ('dawn', 'day', 'dusk', 'night'):
        for key in ('l', 'p'):
            q = None
            for i, size in enumerate(SIZES[key]):
                im = plate(ext, key, time, size)
                if prev and i == 0: im.save(f'{prev}/{time}-{key}.jpg', quality=88)
                if i == 0:      # six-stop gradient that stands behind the still while it loads (04 §3 step 2)
                    rows = np.array(im).reshape(size[1], -1, 3).mean(1)
                    hz = {'l': 0.385, 'p': 0.436}[key]
                    ph.setdefault(time, {})[key] = [[round(t * 100, 1), '#%02x%02x%02x' % tuple(int(v) for v in rows[min(size[1] - 1, int(t * size[1]))])]
                                                    for t in (0.02, hz * 0.6, hz - 0.03, hz + 0.02, (1 + hz) / 2, 0.98)]
                if i == 0:
                    q, data = encode(im, 'avif', AVIF_MAX[key], 70)
                    wq, wdata = encode(im, 'webp', WEBP_MAX[key], 82)
                    name = f'{time}-{key}{size[0]}.{VERSION}.webp'
                    open(os.path.join(OUT, name), 'wb').write(wdata); print(f'{name:28s} q{wq} {len(wdata) / 1000:.1f} KB')
                else:
                    buf = io.BytesIO(); im.save(buf, 'AVIF', quality=q, speed=3, subsampling='4:2:0'); data = buf.getvalue()
                name = f'{time}-{key}{size[0]}.{VERSION}.avif'
                open(os.path.join(OUT, name), 'wb').write(data); print(f'{name:28s} q{q} {len(data) / 1000:.1f} KB')
    with open(os.path.join(SITE, 'src', 'data', 'hero-placeholders.json'), 'w') as f:
        json.dump(ph, f, indent=1); f.write('\n')
