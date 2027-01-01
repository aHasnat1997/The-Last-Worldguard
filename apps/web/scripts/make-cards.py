"""Makes the pictures that are shown when somebody shares a link, and the icons.

Each one has a hero on their own ground and the logo of the game. Search
engines and messengers want 1200 by 630.

Usage: python3 apps/web/scripts/make-cards.py
Needs numpy and Pillow.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

WEB = Path(__file__).resolve().parents[1]
ROOT = WEB.parents[1]
GROUNDS = ROOT / "apps" / "game" / "src" / "assets" / "grounds"
HEROES = ROOT / "packages" / "characters" / "src" / "heroes"
OUTPUT = WEB / "src" / "assets" / "cards"
SIZE = (1200, 630)
PLANETS = {
    "orun": "verdara", "gorath": "agnis", "chhaya": "noctis", "kankal": "kharun", "raktima": "raktis",
    "himani": "himara", "timir": "umbra", "aurelia": "celestia", "kallista": "vajra", "vesper": "sanctum",
}
# The card of the game: who, where from the left, and how high.
CROWD = (("raktima", 20, 560), ("timir", 900, 560), ("orun", 205, 610), ("kankal", 690, 610), ("aurelia", 420, 690))
ICONS = {"favicon-48.png": 48, "favicon-192.png": 192, "apple-touch-icon.png": 180}


def paint_ground(planet, darkness):
    ground = Image.open(GROUNDS / f"{planet}.webp").convert("RGB").resize((1200, 675), Image.LANCZOS).crop((0, 30, 1200, 660))
    across = np.linspace(0, 1, SIZE[0])[None, :, None]
    down = np.linspace(0, 1, SIZE[1])[:, None, None]
    light = (1 - darkness * (1 - across)) * (1 - 0.45 * down**2)
    return Image.fromarray((np.asarray(ground, float) * light).astype(np.uint8)).convert("RGBA")


def add_figure(card, hero, left, height, top=12):
    figure = Image.open(HEROES / hero / "assets" / "figure.webp").convert("RGBA")
    figure = figure.resize((round(figure.width * height / figure.height), height), Image.LANCZOS)
    shadow = Image.new("RGBA", figure.size, (8, 6, 8, 0))
    shadow.putalpha(figure.getchannel("A").filter(ImageFilter.GaussianBlur(16)).point(lambda value: value * 0.75))
    card.alpha_composite(shadow, (left, top))
    card.alpha_composite(figure, (left, top))


def add_logo(card, width, left, top):
    logo = Image.open(ROOT / "resources" / "logo.png").convert("RGBA")
    card.alpha_composite(logo.resize((width, round(logo.height * width / logo.width)), Image.LANCZOS), (left, top))


def save(card, name):
    path = OUTPUT / f"{name}.jpg"
    card.convert("RGB").save(path, quality=86, optimize=True, progressive=True)
    print(name, path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for hero, planet in PLANETS.items():
        card = paint_ground(planet, 0.6)
        add_figure(card, hero, 610, 606)
        add_logo(card, 500, 70, 106)
        save(card, hero)
    card = paint_ground("umbra", 0.1)
    for hero, left, height in CROWD:
        add_figure(card, hero, left, height, 4)
    shade = np.zeros((SIZE[1], SIZE[0], 4), np.uint8)
    shade[..., 3] = (np.clip((np.linspace(0, 1, SIZE[1]) - 0.45) / 0.45, 0, 1) * 225)[:, None]
    card.alpha_composite(Image.fromarray(shade))
    add_logo(card, 440, 380, 252)
    save(card, "game")
    icon = Image.open(ROOT / "resources" / "icon.png").convert("RGBA")
    for name, side in ICONS.items():
        icon.resize((side, side), Image.LANCZOS).save(WEB / "public" / name, optimize=True)
