"""Makes the pictures that say which parts of the large figures move.

Usage: python3 packages/characters/scripts/make-life.py [orun gorath ...] [--review folder]
In life.webp red is cloth, hair and feathers, which hang loose. Green is what
floats. Blue is what glows. The places are in life.json, as shares of the
picture. Needs numpy and Pillow.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SCRIPTS = Path(__file__).resolve().parent
HEROES = SCRIPTS.parent / "src" / "heroes"
LIFE_SIZE = (345, 400)


def make_life(parts):
    width, height = LIFE_SIZE
    rows, columns = np.indices((height, width))
    x, y = columns / width, rows / height

    def area(outline):
        picture = Image.new("L", LIFE_SIZE)
        ImageDraw.Draw(picture).polygon([(px * width, py * height) for px, py in outline], fill=255)
        return np.asarray(picture, dtype=np.float32) / 255

    def soften(values, radius):
        picture = Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8))
        return np.asarray(picture.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255

    cloth = np.zeros((height, width), dtype=np.float32)
    for part in parts["cloth"]:
        start, end = np.array(part["from"]), np.array(part["to"])
        way = end - start
        along = ((x - start[0]) * way[0] + (y - start[1]) * way[1]) / (way @ way)
        # Nothing moves where the cloth is sewn on, and most at the loose end.
        cloth = np.maximum(cloth, area(part["outline"]) * np.clip(along, 0, 1) ** 1.4 * part["strength"] / 1.2)
    floats = np.max([area(outline) for outline in parts["floats"]], axis=0)
    stiff = np.max([area(outline) for outline in parts["stiff"]], axis=0)
    keep = 1 - soften(stiff, 7)
    glow = np.zeros((height, width))
    for gx, gy, size in parts["glow"]:
        glow = np.maximum(glow, np.exp(-(((x - gx) * width) ** 2 + ((y - gy) * height) ** 2) / (size * height) ** 2))
    layers = [soften(cloth, 9) * keep, soften(floats, 6), glow]
    return Image.fromarray((np.stack(layers, -1) * 255).astype(np.uint8))


if __name__ == "__main__":
    arguments = sys.argv[1:]
    review = Path(arguments[arguments.index("--review") + 1]) if "--review" in arguments else None
    parts = json.loads((SCRIPTS / "life.json").read_text())
    for name in [name for name in arguments if name in parts] or list(parts):
        assets = HEROES / name / "assets"
        life = make_life(parts[name])
        life.save(assets / "life.webp", quality=90, method=6)
        if review:
            figure = Image.open(assets / "figure.webp").convert("RGB").resize((460, 533))
            Image.blend(figure, life.resize(figure.size), 0.5).save(review / f"life-{name}.png")
