"""Relights the sunny day plate for dawn, dusk and night (used by make_plates.py).

The masters are one sunny midday picture. For the other hours the sky is rebuilt as that hour's gradient, keeping
the picture's own haze, cloud wisps and coast as ratios against the clear day sky; the boat is graded to the
hour's light; at night the cabin windows are lit from inside, the navigation lights come on (red sidelight on the
port side toward us, white masthead light) and the coast becomes a string of lights. The sea in these plates is
never seen (the shader draws it), so it is left alone.

What a grade cannot do: move shadows. The boat keeps its high-sun shading at every hour, which reads well at
dusk (sun behind the camera, as in the picture), acceptably at night, and least well at dawn and under cloud.
"""
import cv2
import numpy as np

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)

# Where the two lights sit, as fractions of each plate (measured on the day plates).
LIGHTS = {
    'l': dict(mast=(0.6757, 0.2335), side=(0.6035, 0.3245)),
    'p': dict(mast=(0.5056, 0.3120), side=(0.395, 0.3644)),
}


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(v, stops):
    """Piecewise-linear colour ramp over v (0 at the horizon, 1 at the top of the plate)."""
    xs = [s[0] for s in stops]
    return np.stack([np.interp(v, xs, [s[1][c] for s in stops]) for c in range(3)], -1).astype(np.float32)


def sky_model(day, boat, hz_px):
    """The clear day sky's colour on every row above the horizon (no boat, no coast, no wisps)."""
    H, W = day.shape[:2]
    rows = np.zeros((hz_px, 3), np.float32)
    free = boat[:hz_px] < 0.02
    for y in range(hz_px):
        px = day[y][free[y]]
        rows[y] = np.median(px, 0) if len(px) > 50 else rows[y - 1]
    ys = np.arange(hz_px)
    clean = ys < hz_px - int(0.05 * H)
    lo = max(0, hz_px - int(0.3 * H))
    for c in range(3):
        fit = np.poly1d(np.polyfit(ys[lo:][clean[lo:]], rows[lo:, c][clean[lo:]], 2))
        rows[:, c] = np.where(clean, cv2.GaussianBlur(rows[:, c].reshape(-1, 1), (0, 0), 8).ravel(), fit(ys))
    return rows


def blobs(points, shape, sigma, colour):
    out = np.zeros(shape[:2], np.float32)
    for x, y, k in points:
        if 0 <= int(y) < shape[0] and 0 <= int(x) < shape[1]:
            out[int(y), int(x)] += k
    out = cv2.GaussianBlur(out, (0, 0), sigma) * (2 * np.pi * sigma * sigma)
    return out[..., None] * np.asarray(colour, np.float32)


def relight(day, boat, sea, hz, plate):
    H, W = day.shape[:2]
    hz_px = int(round(hz * H))
    rng = np.random.default_rng(21)
    sky = sky_model(day, boat, hz_px)
    up = np.arange(hz_px, dtype=np.float32)
    v = (1 - up / hz_px)[:, None]  # 0 at the horizon, 1 at the top
    u = (np.arange(W, dtype=np.float32) / W)[None, :]
    ratio = np.minimum(day[:hz_px] / np.maximum(sky[:, None, :], 0.02), 1.12)
    lum = day @ LUMA
    sky_lum = (sky @ LUMA)[:, None]
    # the coast and haze wisps: darker or greyer than the clear sky, in the band above the horizon, not boat
    coast = np.clip((sky_lum - lum[:hz_px]) / 0.12, 0, 1) * smoothstep(0.05, 0.0, v) * (1 - boat[:hz_px])
    b3 = boat[..., None]
    out = {'day': day}

    def compose(sky_new, boat_new):
        img = day.copy()
        img[:hz_px] = sky_new
        return img * (1 - b3) + boat_new * b3

    # ---- dusk: the sun low behind the camera and to its left. Gold light on the boat; opposite the sunset the sky
    # is rose at the horizon under a band of dusty violet, deepening to blue.
    g = ramp(v[:, 0], [(0, (0.86, 0.60, 0.58)), (0.06, (0.90, 0.64, 0.60)), (0.2, (0.72, 0.56, 0.66)), (0.5, (0.42, 0.42, 0.64)), (1, (0.2, 0.25, 0.5))])
    sky_new = g[:, None, :] * ratio ** 0.55
    sky_new = sky_new * (1 - coast[..., None] * 0.25) + coast[..., None] * 0.25 * np.array([0.78, 0.5, 0.4], np.float32)  # sunlit cliffs
    warm = np.array([1.0, 0.85, 0.67], np.float32)
    cool = np.array([0.66, 0.63, 0.76], np.float32)
    k = smoothstep(0.2, 0.8, lum)[..., None]
    boat_new = np.clip(day, 0, 1) ** 1.06 * (cool * (1 - k) + warm * k)
    out['dusk'] = compose(sky_new, boat_new)

    # ---- dawn: the sun just up, ahead and to the right, out of frame. A warm glow low on the right, cool blue
    # above; the side of the boat we see is turned away from it, lit by the sky.
    side = smoothstep(0.1, 1.0, u)  # toward the sun
    g = ramp(v[:, 0], [(0, (0.98, 0.76, 0.56)), (0.05, (0.98, 0.80, 0.62)), (0.22, (0.74, 0.74, 0.78)), (0.55, (0.46, 0.58, 0.78)), (1, (0.28, 0.42, 0.68))])
    cool = ramp(v[:, 0], [(0, (0.80, 0.72, 0.68)), (0.22, (0.62, 0.68, 0.78)), (0.55, (0.44, 0.56, 0.76)), (1, (0.28, 0.42, 0.68))])
    grad = cool[:, None, :] * (1 - side[..., None]) + g[:, None, :] * side[..., None]
    sky_new = grad * ratio ** 0.5
    sky_new *= 1 - coast[..., None] * 0.3  # the land is a soft silhouette against the glow
    shade = np.array([0.7, 0.73, 0.84], np.float32) * 0.86
    rim = (0.9 + 0.2 * side)[..., None] * np.array([1.06, 1.0, 0.94], np.float32)
    boat_new = np.clip(day, 0, 1) ** 1.05 * shade * rim
    out['dawn'] = compose(sky_new, boat_new)

    # ---- night: moonlight, the coast a low string of lights, the boat's windows and navigation lights on.
    g = ramp(v[:, 0], [(0, (0.07, 0.1, 0.165)), (0.1, (0.05, 0.075, 0.135)), (0.45, (0.025, 0.04, 0.085)), (1, (0.012, 0.02, 0.05))])
    sky_new = g[:, None, :] * ratio ** 0.35
    sky_new *= 1 - coast[..., None] * 0.55
    # city glow over the lit coast, and the lights themselves
    land = coast[: hz_px - int(0.004 * H)][-int(0.03 * H):].max(0)  # columns that really have land above the horizon line
    lit = coast * smoothstep(0.03, 0.004, v) * smoothstep(0.25, 0.5, cv2.GaussianBlur(land.reshape(1, -1), (0, 0), 6))
    glow = cv2.GaussianBlur(lit, (0, 0), 0.012 * H, borderType=cv2.BORDER_REPLICATE)
    sky_new += glow[..., None] * np.array([0.16, 0.11, 0.07], np.float32)
    ys, xs = np.where((lit > 0.25) & (rng.random(lit.shape) < 0.022))
    pts = [(x, y, rng.uniform(0.25, 1.0) ** 2) for x, y in zip(xs, ys)]
    tint = rng.random(len(pts))
    px = max(1.0, W / 2600)
    sky_new += blobs([p for p, t in zip(pts, tint) if t < 0.7], sky_new.shape, px, (1.0, 0.78, 0.48)) * 0.9
    sky_new += blobs([p for p, t in zip(pts, tint) if t >= 0.7], sky_new.shape, px, (0.85, 0.92, 1.0)) * 0.8
    # a few stars, thinning toward the horizon
    n = int(260 * W * hz_px / (3840 * 1000))
    stars = [(rng.uniform(0, W), yy, rng.uniform(0.05, 0.5) ** 2 * 1.6) for yy in rng.uniform(0, hz_px * 0.86, n) ** 1.0]
    sky_new += blobs(stars, sky_new.shape, px * 0.9, (0.85, 0.9, 1.0)) * smoothstep(0.1, 0.4, v)[..., None]

    moon = np.array([0.17, 0.21, 0.3], np.float32)
    boat_new = np.clip(day, 0, 1) ** 1.15 * moon
    # windows: the large dark panes of the cabin, above the horizon
    dark = ((lum < 0.2) & (boat > 0.6)).astype(np.uint8)
    dark[hz_px - int(0.01 * H):] = 0
    k, lab, st, _ = cv2.connectedComponentsWithStats(dark)
    light = np.zeros((H, W), np.float32)
    panes_found = [i for i in range(1, k) if st[i][4] > 0.00012 * W * H and st[i][4] > 0.5 * st[i][2] * st[i][3] and st[i][2] < 0.12 * W]
    mids = [st[i][1] + st[i][3] / 2 for i in panes_found]
    for i, mid in zip(panes_found, mids):
        # the wheelhouse above is kept dark at night (the skipper's night vision); the cabin below is lit
        upper = mid < min(mids) + 0.4 * (max(mids) - min(mids))
        light[lab == i] = 0.07 if upper else rng.uniform(0.7, 1.0)
    light = cv2.GaussianBlur(light, (0, 0), max(1.0, W / 2400))
    inside = cv2.GaussianBlur(rng.random((H // 24 + 1, W // 24 + 1)).astype(np.float32), (0, 0), 1.2)
    inside = cv2.resize(inside, (W, H), interpolation=cv2.INTER_CUBIC)
    lamp = np.array([1.0, 0.76, 0.44], np.float32)
    panes = light[..., None] * lamp * (0.5 + 0.9 * inside[..., None]) * (0.72 + 1.2 * lum[..., None])
    spill = cv2.GaussianBlur(light, (0, 0), 0.014 * H)[..., None] * lamp * 0.55
    boat_new = boat_new * (1 - light[..., None]) + panes + spill * np.clip(day, 0, 1) ** 1.2 * (1 - light[..., None])
    img = compose(sky_new, boat_new)
    L = LIGHTS[plate]
    mx, my = L['mast'][0] * W, L['mast'][1] * H
    sx, sy = L['side'][0] * W, L['side'][1] * H
    core, halo = 0.0016 * H, 0.011 * H
    img += blobs([(mx, my, 1)], img.shape, core, (1.0, 0.97, 0.9)) * 1.3 + blobs([(mx, my, 1)], img.shape, halo, (0.8, 0.82, 0.9)) * 0.16
    img += blobs([(sx, sy, 1)], img.shape, core, (1.0, 0.2, 0.14)) * 1.3 + blobs([(sx, sy, 1)], img.shape, halo, (1.0, 0.12, 0.08)) * 0.2
    out['night'] = img
    return out
