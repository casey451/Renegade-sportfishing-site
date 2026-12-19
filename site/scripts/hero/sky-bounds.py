"""Where the sky is free in each hero picture (Dec 18): the data the weather card is placed with.
Usage (from site/): python3 -I scripts/hero/sky-bounds.py [--debug OUT_DIR]

Casey, Dec 18: "Up here can we have some sort of semi transparent weather report", with a box drawn on the empty
sky left of the antennas. The card may sit on the sky and never on the boat, antennas included. This script
measures that, per picture, and writes src/data/hero-sky.json:

  { "l": { "day-clear": { "left": [[x, y], ...], "right": [[x, y], ...] }, ... } }

  left   steps, x rising: something whose RIGHT edge is at or left of x may reach DOWN to y and no further
  right  steps, x falling: something whose LEFT edge is at or right of x may reach down to y
  (x and y are fractions of the plate, 0 0 at its top left.)

v54 (Dec 18, night): the hero's pictures are six loops made from photoreal edits of Jimmy's starboard renderings,
ONE 16:9 plate. Each is measured on its poster (frame 1, ../art/v54-loops/) and on every third frame of its
H.264 loop (LOOPS below, the local copy in public/hero/video/), laid over one another, so the boat's roll is in it.

How: whatever is not smooth sky is marked (an edge, or a thin line that a sideways median removes: the antennas);
the one big connected shape is kept (boat, sea, far shore: stars and stray cloud edges fall away); its top edge,
column by column, is the limit. A margin is taken off (MX sideways, MY down); it also covers the frame's slight
rocking (the `sway` effect: 1.2% larger, a fifth of a percent of heave, an eighth of a degree of roll).
At night the moon and its clouds are sky too, but bright: the card keeps to the left, where they are not.

Run again whenever a picture or loop is replaced or added, then look at the --debug pictures: the red line must
clear every antenna. `npm run test:scene` fails if a picture is missing here.
Needs numpy, opencv-python (and ffmpeg for loops)."""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

SITE = Path(__file__).resolve().parents[2]
ART = SITE.parent / "art" / "v54-loops"
VIDEO = SITE / "public" / "hero" / "video"
OUT = SITE / "src" / "data" / "hero-sky.json"
# picture -> its first frame (SCENES in src/data/scenes.ts)
PICTURES = {name: f"{name}.png" for name in ("day-clear", "day-overcast", "dusk-clear", "dawn-clear", "night-clear", "night-overcast")}
# picture -> its H.264 loop under public/hero/video/ (CLIP_DIR and CLIP_VERSION in scenes.ts)
LOOPS: dict[str, str] = {name: f"renegade-v54-upload/{name}.l.v54.h264.mp4" for name in PICTURES}
SIZE = (1920, 1080)
MX, MY = 0.024, 0.02  # margin kept clear of the measured outline, as fractions of the plate's width and height
EVERY = 3
debug = Path(sys.argv[sys.argv.index("--debug") + 1]) if "--debug" in sys.argv else None


def frames(file: Path, w: int, h: int):
    """Every EVERYth frame and the last, grey."""
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(file), "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        check=True, capture_output=True,
    ).stdout
    all_ = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
    keep = sorted(set(range(0, len(all_), EVERY)) | {len(all_) - 1})
    return [all_[i] for i in keep]


def outline(name: str, w: int, h: int) -> np.ndarray:
    """Top edge of everything that is not sky, per column, as a fraction of the height (1 = nothing there)."""
    acc = np.zeros((h, w), np.uint8)
    k = int(w * 0.022) | 1
    still = cv2.resize(cv2.imread(str(ART / PICTURES[name]), cv2.IMREAD_GRAYSCALE), (w, h), interpolation=cv2.INTER_AREA)
    if name in LOOPS and not (VIDEO / LOOPS[name]).exists():
        sys.exit(f"{VIDEO / LOOPS[name]} is not here: the loops are not in git; copy renegade-v54-upload/ into public/hero/video/ first")
    for g in [still] + (frames(VIDEO / LOOPS[name], w, h) if name in LOOPS else []):
        soft = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.0)
        med = cv2.medianBlur(cv2.GaussianBlur(g, (0, 0), 0.7), k).astype(np.float32)
        gx, gy = cv2.Sobel(soft, cv2.CV_32F, 1, 0), cv2.Sobel(soft, cv2.CV_32F, 0, 1)
        mark = ((np.abs(soft - med) > 5) | (np.hypot(gx, gy) > 26)).astype(np.uint8)
        mark = cv2.morphologyEx(mark, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        # the one big shape of THIS frame (boat, sea, far shore), then the frames laid over one another: marks
        # added up first would let the moon's clouds and a loop's grain join the boat across frames
        n, lab, st, _ = cv2.connectedComponentsWithStats(mark, 8)
        acc |= (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    big = acc
    return np.where(big.max(axis=0) > 0, np.argmax(big > 0, axis=0), h) / h


def steps(top: np.ndarray, side: str) -> list[list[float]]:
    """The staircase: how far down something may reach, by how far across it comes."""
    w = len(top)
    if side == "right":
        top = top[::-1]
    m = int(round(MX * w))
    run = np.minimum.accumulate(top)  # lowest allowed bottom for anything spanning from the edge to this column
    out: list[list[float]] = []
    first = 1.0  # the y a step began with: later columns join it while they are within 0.8% of that
    for i in range(0, w, max(1, w // 100)):
        x = max(0.0, (i - m) / w)  # the outline is this far away at least
        y = round(float(run[i]) - MY, 3)
        if y < 0.06:
            break
        if out and first - y < 0.008:
            out[-1] = [round(x, 3), y]  # same step, further across (and the lower of the two limits)
        else:
            out.append([round(x, 3), y])
            first = y
    if side == "right":
        out = [[round(1 - x, 3), y] for x, y in out]
    return out


data: dict[str, dict] = {"l": {}}
w, h = SIZE
for name in PICTURES:
    top = outline(name, w, h)
    data["l"][name] = {"left": steps(top, "left"), "right": steps(top, "right")}
    print(name, "left", data["l"][name]["left"], "right", data["l"][name]["right"])
    if debug:
        debug.mkdir(parents=True, exist_ok=True)
        pic = cv2.resize(cv2.imread(str(ART / PICTURES[name])), (w, h), interpolation=cv2.INTER_AREA)
        for x in range(w):
            cv2.circle(pic, (x, int(top[x] * h)), 1, (0, 255, 0), -1)
        for side in ("left", "right"):
            edge = 0.0 if side == "left" else 1.0
            for x, y in data["l"][name][side]:
                cv2.rectangle(pic, (int(edge * w), 0), (int(x * w), int(y * h)), (0, 0, 255), 2)
        cv2.imwrite(str(debug / f"sky-{name}.jpg"), cv2.resize(pic[: int(h * 0.75)], None, fx=0.5, fy=0.5))

OUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")
print("wrote", OUT.relative_to(SITE), OUT.stat().st_size, "bytes")
