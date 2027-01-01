"""Makes maps of the ten planets, to be wrapped around turning balls.

They are painted by apps/game/scripts/make-planets.py, so a globe on the
website looks like the picture of the planet in the game.

Usage: python3 apps/web/scripts/make-globes.py verdara agnis
Without names it makes all of them. Needs numpy and Pillow.
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WEB = Path(__file__).resolve().parents[1]
OUTPUT = WEB / "src" / "assets" / "globes"
WIDTH = 1024

spec = importlib.util.spec_from_file_location("planets", WEB.parent / "game" / "scripts" / "make-planets.py")
planets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(planets)


def make_globe(name, land, sea, share, glow, seed):
    painting = Image.open(next(planets.PACK.glob(f"*-{name}-*.webp"))).convert("RGB")
    cut = lambda box: np.asarray(painting.crop(box), float) / 255
    glow = np.array([int(glow[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    # The clouds need a square, so the height is halved only at the end.
    share_across = (np.arange(WIDTH) + 0.5) / WIDTH
    around, up = np.meshgrid((share_across * 2 - 1) * np.pi, (share_across - 0.5) * np.pi)
    ball = np.stack([np.sin(around) * np.cos(up), np.sin(up), np.cos(around) * np.cos(up)], axis=-1)
    counted = np.abs(up) < 1.2
    surface = planets.paint_surface(ball, counted, cut(land), cut(sea), share, glow, seed, turns=(2, 2))
    picture = Image.fromarray((np.clip(surface, 0, 1) * 255).astype(np.uint8))
    return picture.resize((WIDTH, WIDTH // 2), Image.LANCZOS)


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[1:] or planets.PLANETS:
        path = OUTPUT / f"{name}.webp"
        make_globe(name, **planets.PLANETS[name]).save(path, quality=80, method=6)
        print(name, path.stat().st_size // 1024, "KB")
