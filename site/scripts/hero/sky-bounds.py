"""Where the sky is free in each hero loop (Dec 18): the data the weather card is placed with.
Usage (from site/): python3 -I scripts/hero/sky-bounds.py [--debug OUT_DIR]

Casey, Dec 18: "Up here can we have some sort of semi transparent weather report", with a box drawn on the empty
sky left of the antennas. The card may sit on the sky and never on the boat, antennas included, in any frame of
any loop. This script measures that, per picture and plate, from the loops themselves (the local copy in
public/hero/video/, the H.264 encodes), and writes src/data/hero-sky.json:

  { "p": { "day-clear": { "left": [[x, y], ...], "right": [[x, y], ...] }, ... }, "l": { ... } }

  left   steps, x rising: something whose RIGHT edge is at or left of x may reach DOWN to y and no further
  right  steps, x falling: something whose LEFT edge is at or right of x may reach down to y
  (x and y are fractions of the plate, 0 0 at its top left.)

How: in every third frame and the last one, whatever is not smooth sky is marked (an edge, or a thin line that a
sideways median removes: the antennas); the marks of all frames are laid over each other, so the roll of the boat
through the loop is in them; the one big connected shape is kept (boat, sea, far shore: stars and stray cloud
edges fall away); its top edge, column by column, is the limit. A margin is taken off (MX sideways, MY down).
The far shore and the horizon count as "not sky" too: the card stays over open sky.

Run again whenever a loop is replaced or added (SEA_CLIPS in src/data/scenes.ts), then look at the --debug
pictures: the red line must clear every antenna. `npm run test:scene` fails if a picture is missing here.
Needs ffmpeg, numpy, opencv-python."""
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

SITE = Path(__file__).resolve().parents[2]
VIDEO = SITE / "public" / "hero" / "video"
OUT = SITE / "src" / "data" / "hero-sky.json"
# picture -> folder under public/hero/video/ (CLIP_DIR and SEA_CLIP_DIR in src/data/scenes.ts)
PICTURES = {
    "day-clear": "renegade-livery-v4-upload",
    "day-overcast": "renegade-livery-v4-upload",
    "dusk-clear": "renegade-livery-v4-upload",
    "night-clear": "renegade-livery-v4-upload",
    "day-overcast-choppy": "renegade-livery-v4-upload/renegade-choppy-clips",
}
SIZE = {"p": (720, 1280), "l": (1920, 1080)}
MX, MY = 0.014, 0.01  # margin kept clear of the measured outline, as fractions of the plate's width and height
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


def outline(file: Path, w: int, h: int) -> np.ndarray:
    """Top edge of everything that is not sky, per column, as a fraction of the height (1 = nothing there)."""
    acc = np.zeros((h, w), np.uint8)
    k = int(w * 0.022) | 1
    for g in frames(file, w, h):
        soft = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.0)
        med = cv2.medianBlur(cv2.GaussianBlur(g, (0, 0), 0.7), k).astype(np.float32)
        gx, gy = cv2.Sobel(soft, cv2.CV_32F, 1, 0), cv2.Sobel(soft, cv2.CV_32F, 0, 1)
        acc |= ((np.abs(soft - med) > 5) | (np.hypot(gx, gy) > 26)).astype(np.uint8)
    acc = cv2.morphologyEx(acc, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(acc, 8)
    big = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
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


data: dict[str, dict] = {"p": {}, "l": {}}
for name, folder in PICTURES.items():
    for plate, (w, h) in SIZE.items():
        file = VIDEO / folder / f"{name}.{plate}.v4.h264.mp4"
        top = outline(file, w, h)
        data[plate][name] = {"left": steps(top, "left"), "right": steps(top, "right")}
        print(name, plate, "left", data[plate][name]["left"][-3:], "right", data[plate][name]["right"][-3:])
        if debug:
            debug.mkdir(parents=True, exist_ok=True)
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(file), "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], check=True, capture_output=True).stdout
            pic = np.frombuffer(raw, np.uint8).reshape(h, w, 3).copy()
            for x in range(w):
                cv2.circle(pic, (x, int(top[x] * h)), 1, (0, 255, 0), -1)
            for side in ("left", "right"):
                edge = 0.0 if side == "left" else 1.0
                for x, y in data[plate][name][side]:
                    cv2.rectangle(pic, (int(edge * w), 0), (int(x * w), int(y * h)), (0, 0, 255), 2)
            cv2.imwrite(str(debug / f"sky-{name}-{plate}.jpg"), pic[: int(h * 0.7)])

OUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")
print("wrote", OUT.relative_to(SITE), OUT.stat().st_size, "bytes")
