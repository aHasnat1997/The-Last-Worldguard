"""Turns the battlegrounds of the art pack into the pictures of the game.

Usage: python3 apps/game/scripts/import-grounds.py verdara agnis
Without names it imports all of them. Umbra also becomes the dark sky behind
the menus. Needs Pillow.
"""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

APP = Path(__file__).resolve().parents[1]
PACK = APP.parents[1] / "resources" / "THE-LAST-WORLDGUARD-MASTER" / "03_Battlegrounds" / "original"
OUTPUT = APP / "src" / "assets" / "grounds"
SIZE = (1600, 900)
PREVIEW = (480, 270)
MENU_SKY = "umbra"
# Behind text the picture has to be much darker, and its violet must not beat the red and brass.
MENU_LIGHT, MENU_COLOR = 0.6, 0.45
# The fighters have the colors of their home, so the place steps back a little.
LIGHT, COLOR = 0.78, 0.85
# Where the floor of each picture ends, as a share of its height. Below it is only a cliff.
FLOOR_ENDS = {
    "verdara": 0.92, "noctis": 0.82, "kharun": 0.92, "raktis": 0.87, "himara": 0.96,
    "umbra": 0.835, "celestia": 0.86, "vajra": 0.87, "agnis": 0.89, "sanctum": 0.88,
}
# In the game the floor has to end here, or the fighters would stand on the cliff.
# Their feet are at 812 of 900 (WORLD.ground in stage/camera.ts).
WANTED_END = 0.93


def crop_to_floor(picture, end):
    """Cuts off the bottom, and as much of both sides, so the shape stays the same."""
    share = min(1, end / WANTED_END)
    width, height = picture.size
    side = width * (1 - share) / 2
    return picture.crop((round(side), 0, round(width - side), round(height * share)))


if __name__ == "__main__":
    for path in sorted(PACK.glob("*.webp")):
        name = path.stem.split("-")[1]
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        picture = Image.open(path).convert("RGB")
        picture.resize(PREVIEW, Image.LANCZOS).save(OUTPUT / "previews" / f"{name}.webp", quality=80)
        quiet = ImageEnhance.Color(ImageEnhance.Brightness(picture).enhance(LIGHT)).enhance(COLOR)
        quiet = crop_to_floor(quiet, FLOOR_ENDS[name])
        quiet.resize(SIZE, Image.LANCZOS).save(OUTPUT / f"{name}.webp", quality=80, method=6)
        print(name, (OUTPUT / f"{name}.webp").stat().st_size // 1024, "KB")
        if name == MENU_SKY:
            dark = ImageEnhance.Color(ImageEnhance.Brightness(picture).enhance(MENU_LIGHT)).enhance(MENU_COLOR)
            sky = OUTPUT.parent / "backgrounds" / "space.webp"
            dark.resize(SIZE, Image.LANCZOS).save(sky, quality=80, method=6)
