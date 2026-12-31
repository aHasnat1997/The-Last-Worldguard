"""Puts pictures on one sheet and writes down where they are."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

PACK = Path(__file__).resolve().parents[3] / "resources" / "THE-LAST-WORLDGUARD-MASTER"
# No phone or computer refuses a picture of this width.
SHEET_WIDTH = 4096
EFFECT_WIDTH = 2048
GAP = 2
QUALITY = 74
# Phones get a smaller sheet. `src/heroes/types.ts` has the same number.
SMALL_SHEET = 0.7
# Effects that stand on the ground hang from their lower edge, the others from their middle.
GROUNDED = {"eruption", "ultimate", "ground_0", "ground_1", "ground_2", "ground_3",
            "dust_land", "dust_dash", "wave", "explosion"}


def to_image(picture):
    """Turns numbers from 0 to 1 into a picture."""
    return Image.fromarray((picture * 255).round().astype(np.uint8))


def save_sheet(pictures, frames, folder, name, width=SHEET_WIDTH, has_small=False):
    """Packs pictures in rows and saves the sheet with a list of its parts, and a small copy for phones."""
    places, x, y, row = {}, 0, 0, 0
    for key, picture in sorted(pictures.items(), key=lambda item: -item[1].height):
        if x + picture.width > width:
            x, y, row = 0, y + row + GAP, 0
        places[key] = (x, y)
        x += picture.width + GAP
        row = max(row, picture.height)
    sheet = Image.new("RGBA", (width, y + row))
    for key, place in places.items():
        sheet.paste(pictures[key], place)
    (folder / "assets").mkdir(parents=True, exist_ok=True)
    path = folder / "assets" / f"{name}.webp"
    sheet.save(path, quality=QUALITY, alpha_quality=80, method=5)
    if has_small:
        small = sheet.resize((round(sheet.width * SMALL_SHEET), round(sheet.height * SMALL_SHEET)), Image.LANCZOS)
        small.save(folder / "assets" / f"{name}-small.webp", quality=QUALITY, alpha_quality=80, method=5)
    lines = ",\n".join(f'  "{key}": {json.dumps({"x": places[key][0], "y": places[key][1], **frame})}'
                       for key, frame in frames.items())
    (folder / f"{name}.json").write_text(f"{{\n{lines}\n}}\n")
    print(path.relative_to(folder.parent), sheet.size, path.stat().st_size // 1024, "KB")


def save_effects(cut, folder, name):
    """Saves the pictures of effects."""
    pictures, frames = {}, {}
    for key, (picture, _, _) in cut.items():
        image = pictures[key] = to_image(picture)
        top = -image.height if key in GROUNDED else -image.height / 2
        frames[key] = {"width": image.width, "height": image.height, "scale": 1,
                       "left": -image.width / 2, "top": top}
    save_sheet(pictures, frames, folder, name, EFFECT_WIDTH)
