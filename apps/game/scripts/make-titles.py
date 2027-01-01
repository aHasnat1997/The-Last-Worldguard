"""Paints the name of the game for the main page, in letters that fit each planet.

Usage: python3 apps/game/scripts/make-titles.py [verdara agnis ...]
Every picture is white on nothing. The page uses it as a stencil and pours the
colors of the player's hero through it. The fonts in titles/fonts have open
licenses, which are next to them. The game never loads them, only the pictures.
Needs numpy and Pillow.
"""
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from titles import brush, materials

FONTS = Path(__file__).resolve().parent / "titles" / "fonts"
OUTPUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "titles"
SIZE = (2260, 1020)
# Drawn larger and shrunk at the end, which makes the edges smooth.
ZOOM = 2
# The box of each word: left, top, right, bottom. The hero stands in the gap between left and right.
WORDS = {
    "THE": (250, 50, 850, 490),
    "LAST": (1290, 50, 2050, 490),
    "WORLD": (50, 545, 960, 975),
    "GUARD": (1290, 545, 2210, 975),
}


@dataclass(frozen=True)
class Style:
    """How the name looks on one planet."""

    font: str
    material: Callable
    # Leans to the right, and climbs to the right. Calm planets have neither.
    slant: float = 0.0
    climb: float = 0.0
    # The weight, for a font that has several.
    weight: int | None = None
    # Old church letters cannot be read in capitals only.
    is_mixed_case: bool = False


# Raktis is missing here, because its letters are painted with a brush.
STYLES = {
    "verdara": Style("CaesarDressing-Regular", materials.wood, climb=0.02),
    "agnis": Style("Piedra-Regular", materials.lava, slant=0.08, climb=0.035),
    "noctis": Style("CinzelDecorative-Black", materials.mist),
    "kharun": Style("MetalMania-Regular", materials.sand, slant=0.05, climb=0.02),
    "himara": Style("GermaniaOne-Regular", materials.ice),
    "umbra": Style("NewRocker-Regular", materials.eclipse, climb=0.02),
    "celestia": Style("Cinzel", materials.cloud, weight=900),
    "vajra": Style("TradeWinds-Regular", materials.lightning, slant=0.06, climb=0.045),
    "sanctum": Style("UnifrakturCook-Bold", materials.glass, is_mixed_case=True),
}


def write(style):
    """Sets the four words in the font. Each one fills its box, so that every planet has equally large letters."""
    font = ImageFont.truetype(str(FONTS / f"{style.font}.ttf"), 600)
    if style.weight:
        font.set_variation_by_axes([style.weight])
    sheet = Image.new("L", (SIZE[0] * ZOOM, SIZE[1] * ZOOM))
    for word, box in WORDS.items():
        text = word.title() if style.is_mixed_case else word
        left, top, right, bottom = font.getbbox(text)
        picture = Image.new("L", (right - left, bottom - top))
        ImageDraw.Draw(picture).text((-left, -top), text, font=font, fill=255)
        x, y, end, foot = (value * ZOOM for value in box)
        sheet.paste(picture.resize((end - x, foot - y), Image.LANCZOS), (x, y))
    # Leans and climbs around the middle.
    middle = (sheet.width / 2, sheet.height / 2)
    lean = (1, style.slant, -style.slant * middle[1], style.climb, 1, -style.climb * middle[0])
    return sheet.transform(sheet.size, Image.AFFINE, lean, Image.BICUBIC)


def paint(planet):
    if planet == "raktis":
        return brush.paint(SIZE, ZOOM)
    style = STYLES[planet]
    rng = np.random.default_rng(7)
    return materials.to_picture(style.material(rng, materials.to_values(write(style)), ZOOM))


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    for planet in sys.argv[1:] or [*STYLES, "raktis"]:
        alpha = paint(planet).resize(SIZE, Image.LANCZOS)
        picture = Image.new("RGBA", SIZE, (255, 255, 255, 0))
        picture.putalpha(alpha)
        file = OUTPUT / f"{planet}.webp"
        picture.save(file, quality=80, alpha_quality=90, method=6)
        print(planet, file.stat().st_size // 1024, "KB")
