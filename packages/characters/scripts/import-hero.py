"""Turns the drawn sheets of a hero into the pictures of the game.

Usage: python3 packages/characters/scripts/import-hero.py orun gorath [--review folder]

Every pose is cut from the original sheet, brought to one size and put on its
feet. `heroes/poses.json` says which drawing is which pose, and the same places
work for every hero. `heroes/<id>.json` has what differs: sizes, cuts between
poses that touch, sheets with another number of poses, nudges, and scraps to wipe away. Needs numpy and Pillow, nothing else.
"""
import argparse
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from cutting import cut_cells, cut_poses
from packing import PACK, save_effects, save_sheet, to_image
from pictures import save_pictures

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "src" / "heroes"
# The effects only this hero has, in the order of their sheet.
OWN_EFFECTS = ("projectile", "impact", "trail", "aura", "eruption", "spirit", "ring", "ultimate")
# The part of a body that is used to find its middle, from top to bottom.
TORSO = (0.38, 0.72)
# A flat edge this long, as a share of the height, is where the sheet or another pose cut a flame.
FLAT_EDGE = 0.12
# Pixels in which such an edge fades out.
SOFT_EDGE = 34
# A row with fewer dark pixels is a spark or a claw, not a foot.
FOOT_PIXELS = 7
# The red in violet, as a share of its blue.
VIOLET_RED = 0.66
# The edge of light around dark heroes: how wide and how strong it is.
RIM = 5
RIM_LIGHT = 0.55


def find_sheet(folder, name):
    """Finds the file of a sheet."""
    drawn = PACK / "02_Characters" / folder / "drawn_frames_and_sheets"
    if name == "celebration":
        return next((PACK / "04_Effects" / "celebration_drawn_sheets").glob(f"{folder[:2]}-*.webp"))
    return next(drawn.glob(f"{name}.webp"))


def find_body(picture):
    """Finds the solid, dark pixels. Light and glow are not part of a body."""
    light = picture[..., :3].max(axis=2)
    return (picture[..., 3] > 0.9) & (light < 0.72)


def find_feet(picture, kind, standing):
    """Finds the point between the feet, in pixels of the picture."""
    body = find_body(picture)
    rows = np.flatnonzero(body.sum(axis=1) >= FOOT_PIXELS)
    top, bottom = rows[0], rows[-1] + 1
    band = body[int(top + (bottom - top) * TORSO[0]):int(top + (bottom - top) * TORSO[1])]
    _, xs = np.nonzero(body if kind == "lying" else band)
    if kind != "air":
        return float(np.median(xs)), float(bottom)
    # In the air the legs are bent, so the middle of the body decides and not the feet.
    ys, _ = np.nonzero(body)
    return float(np.median(xs)), float(ys.mean() + standing)


def clean(picture, wipe, config):
    """Repairs what cutting leaves behind: scraps of other poses, flat edges and green light."""
    picture = picture.copy()
    height, width = picture.shape[:2]
    if wipe:
        left, top, right, bottom = wipe
        picture[int(top * height):int(bottom * height), int(left * width):int(right * width), 3] = 0
    fade = np.linspace(0, 1, SOFT_EDGE)
    if (picture[:, :3, 3] > 0.3).mean() > FLAT_EDGE:
        picture[:, :SOFT_EDGE, 3] *= fade
    if (picture[:, -3:, 3] > 0.3).mean() > FLAT_EDGE:
        picture[:, -SOFT_EDGE:, 3] *= fade[::-1]
    if not config["hasGreen"]:
        # Pink paper leaves green in smoke.
        picture[..., 1] = np.minimum(picture[..., 1], np.maximum(picture[..., 0], picture[..., 2]))
    if config.get("isViolet"):
        # Taking the pink away also takes blue, which turns violet cloth red. Gray stays gray.
        red, green, blue = picture[..., 0].copy(), picture[..., 1], picture[..., 2]
        picture[..., 2] = np.maximum(red, blue)
        picture[..., 0] = np.minimum(red, np.maximum(green, picture[..., 2] * VIOLET_RED))
    return picture


def add_rim(image, color):
    """Puts an edge of light behind a dark hero, who would be lost in front of a dark place."""
    canvas = Image.new("RGBA", (image.width + 2 * RIM, image.height + 2 * RIM))
    canvas.paste(image, (RIM, RIM))
    solid = canvas.getchannel("A").point(lambda alpha: 255 if alpha > 150 else 0)
    light = solid.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.4))
    rim = Image.new("RGBA", canvas.size, tuple(color) + (0,))
    rim.putalpha(light.point(lambda alpha: int(alpha * RIM_LIGHT)))
    rim.alpha_composite(canvas)
    return rim


def cut_sheet(job):
    """Cuts one sheet. Runs in its own process."""
    return cut_poses(*job)


def import_hero(hero, review):
    """Imports one hero."""
    table = json.loads((HERE / "heroes" / "poses.json").read_text())
    config = json.loads((HERE / "heroes" / f"{hero}.json").read_text())
    poses = {name: (kind, *place) for kind in ("ground", "air", "lying")
             for name, place in {**table[kind], **config.get(kind, {})}.items()}
    sheets = sorted({sheet for _, sheet, _ in poses.values()})
    counts = {"19": 4, "20": 4, **config.get("counts", {})}
    jobs = [(find_sheet(config["folder"], table["sheets"][str(sheet)]), counts.get(str(sheet), 8),
             config["cuts"].get(str(sheet), ()), config["hasGreen"]) for sheet in sheets]
    with ProcessPoolExecutor(max_workers=6) as pool:
        cut = dict(zip(sheets, pool.map(cut_sheet, jobs)))

    def get_scale(sheet, cell):
        scales = config["scales"]
        is_low = cell >= len(cut[sheet]) / 2
        return scales.get(f"{sheet}b" if is_low else "", scales.get(str(sheet), 1))

    idle, _, _ = cut[poses["idle"][1]][poses["idle"][2]]
    ys, _ = np.nonzero(find_body(idle))
    standing = find_feet(idle, "ground", 0)[1] - ys.mean()
    pictures, frames = {}, {}
    for name, (kind, sheet, cell) in poses.items():
        picture, _, _ = cut[sheet][cell]
        scale = get_scale(sheet, cell)
        x, y = find_feet(picture, kind, standing * scale)
        dx, dy = config["nudges"].get(name, (0, 0))
        image = to_image(clean(picture, config["wipes"].get(name), config))
        # Drawings that are bigger than the others would only cost memory.
        shrink = min(1, 1 / scale)
        if shrink < 0.97:
            image = image.resize((round(image.width * shrink), round(image.height * shrink)), Image.LANCZOS)
        size = shrink * scale
        # The rim makes the picture bigger on every side.
        edge = 0
        if "rim" in config:
            image = add_rim(image, config["rim"])
            edge = RIM / size
        pictures[name] = image
        frames[name] = {
            "width": image.width, "height": image.height, "scale": round(1 / size, 4),
            "left": round(-x / scale - dx - edge, 1), "top": round(-y / scale - dy - edge, 1),
        }
    folder = OUTPUT / hero
    save_sheet(pictures, frames, folder, "frames", has_small=True)
    effects = next((PACK / "04_Effects" / "character_vfx_drawn_sheets").glob(f"{config['folder'][:2]}-*.webp"))
    cells = [(clean(picture, None, config), *place) for picture, *place in cut_cells(effects, config["hasGreen"])]
    save_effects(dict(zip(OWN_EFFECTS, cells)), folder, "effects")
    save_pictures(PACK / "02_Characters" / config["folder"] / "design.webp", config["face"], folder, config.get("isPale", False))
    print(hero, len(frames), "poses")
    if review:
        show_review(pictures, frames, Path(review) / f"{hero}.jpg")


def show_review(pictures, frames, path):
    """Puts all poses on lines, so differences in size and place are easy to see."""
    cell, columns, zoom = (330, 330), 10, 0.5
    rows = -(-len(frames) // columns)
    board = Image.new("RGB", (cell[0] * columns, cell[1] * rows), (96, 110, 120))
    pen = ImageDraw.Draw(board)
    for index, (name, frame) in enumerate(frames.items()):
        x, y = index % columns * cell[0] + cell[0] // 2, index // columns * cell[1] + cell[1] - 24
        pen.line((x - 160, y, x + 160, y), fill=(255, 255, 255))
        pen.line((x, y - 270, x, y + 8), fill=(160, 190, 200))
        size = zoom * frame["scale"]
        image = pictures[name].resize((round(frame["width"] * size), round(frame["height"] * size)))
        board.paste(image, (round(x + frame["left"] * zoom), round(y + frame["top"] * zoom)), image)
        pen.text((x - 155, y + 6), name, fill=(255, 255, 255))
    board.save(path, quality=88)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("heroes", nargs="+")
    parser.add_argument("--review", help="Folder for a picture with every pose on its line.")
    options = parser.parse_args()
    for hero_id in options.heroes:
        import_hero(hero_id, options.review)
