"""Paints the name of the game in brush lettering for the main page.

Usage: python3 apps/game/scripts/make-title.py
Every letter is a few strokes of a brush with many bristles, so no font is
used. The picture is white on nothing. The page uses it as a stencil and pours
the colors of the player's hero through it. Needs numpy and Pillow.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUTPUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "brand" / "title.webp"
SIZE = (2260, 1020)
# Drawn larger and shrunk at the end, which makes the edges smooth.
ZOOM = 2
SLANT = 0.24
# Each line: its text, the height and width of a letter, where its foot starts, and how it climbs.
LINES = [("THE LAST", 390, 206, (230, 520), 0.05), ("WORLD GUARD", 430, 186, (20, 985), 0.035)]
# The hero stands between the words, so they are this many letters apart.
GAP = 1.6
BRISTLES = 64
rng = np.random.default_rng(7)

# The strokes of each letter as points from the lower left (0, 0) to the upper right (1, 1), and their width.
LETTERS = {
    "A": [([(-0.02, -0.04), (0.28, 0.5), (0.62, 1.05)], 1), ([(0.6, 1.08), (0.72, 0.5), (0.88, -0.05)], 1.1), ([(0.08, 0.3), (1.0, 0.36)], 0.7)],
    "D": [([(0.12, 1.02), (0.12, 0.5), (0.1, -0.04)], 1.1), ([(-0.06, 0.96), (0.5, 1.0), (0.92, 0.68), (0.84, 0.24), (0.42, -0.02), (-0.06, 0.02)], 1)],
    "E": [([(0.12, 1.0), (0.1, 0.5), (0.1, 0.0)], 1.1), ([(0.02, 0.95), (0.95, 1.02)], 0.85), ([(0.1, 0.5), (0.74, 0.55)], 0.75), ([(0.0, 0.03), (0.95, 0.06)], 0.9)],
    "G": [([(0.95, 0.84), (0.6, 1.02), (0.2, 0.84), (0.06, 0.44), (0.24, 0.06), (0.62, 0.0), (0.88, 0.24), (0.9, 0.46)], 1), ([(0.5, 0.45), (1.06, 0.5)], 0.75)],
    "H": [([(0.12, 1.04), (0.1, 0.5), (0.06, -0.05)], 1.1), ([(0.9, 1.08), (0.86, 0.5), (0.84, -0.03)], 1.1), ([(0.0, 0.47), (0.96, 0.55)], 0.75)],
    "L": [([(0.14, 1.06), (0.12, 0.5), (0.1, 0.02)], 1.1), ([(-0.02, 0.03), (0.96, 0.08)], 0.95)],
    "O": [([(0.6, 1.02), (0.2, 0.86), (0.06, 0.46), (0.22, 0.06), (0.58, 0.0), (0.88, 0.32), (0.86, 0.78), (0.5, 1.03)], 1)],
    "R": [([(0.12, 1.02), (0.12, 0.5), (0.08, -0.05)], 1.1), ([(-0.05, 0.94), (0.5, 1.03), (0.88, 0.8), (0.7, 0.52), (0.14, 0.46)], 0.9), ([(0.38, 0.5), (0.66, 0.24), (1.0, -0.08)], 1)],
    "S": [([(0.96, 0.86), (0.6, 1.02), (0.18, 0.88), (0.22, 0.6), (0.72, 0.46), (0.84, 0.18), (0.46, -0.02), (-0.04, 0.12)], 1)],
    "T": [([(-0.08, 0.92), (1.1, 1.02)], 0.95), ([(0.52, 1.0), (0.48, 0.5), (0.44, -0.06)], 1.15)],
    "U": [([(0.12, 1.04), (0.06, 0.5), (0.16, 0.1), (0.5, 0.0), (0.82, 0.2), (0.88, 0.6), (0.9, 1.06)], 1)],
    "W": [([(0.04, 1.04), (0.1, 0.5), (0.2, -0.04)], 1), ([(0.18, -0.02), (0.38, 0.4), (0.56, 0.78)], 0.85), ([(0.55, 0.8), (0.62, 0.4), (0.72, -0.05)], 1), ([(0.7, -0.03), (0.9, 0.5), (1.14, 1.1)], 0.9)],
}


def bend(points, count=90):
    """Lays a smooth curve through the points."""
    p = np.array([2 * np.array(points[0]) - points[1], *points, 2 * np.array(points[-1]) - points[-2]], float)
    parts = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t = np.linspace(0, 1, count // (len(points) - 1), endpoint=False)[:, None]
        parts.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.concatenate([*parts, p[-2:-1]])


def wave(length, bumps):
    """A slow random line around 0."""
    return np.interp(np.linspace(0, 1, length), np.linspace(0, 1, bumps), rng.normal(0, 1, bumps))


def stroke(pen, path, width):
    """Pulls the brush along a path. Every bristle starts, ends and dries on its own."""
    steps = np.gradient(path, axis=0)
    length = np.hypot(*steps.T).sum()
    ahead = steps / np.maximum(1e-6, np.hypot(*steps.T))[:, None]
    # Half of the brush follows the path, half keeps the angle of the hand.
    side = np.stack([-ahead[:, 1], ahead[:, 0]], 1)
    count = len(path)
    along = np.linspace(0, 1, count)
    press = (0.8 + 0.3 * np.sin(np.pi * np.clip(along * 1.1, 0, 1))) * (1 + 0.05 * wave(count, 7))
    for offset in np.linspace(-1, 1, BRISTLES):
        lead, rest = rng.normal(0, 0.012) + 0.02 * offset, abs(rng.normal(0, 0.05))
        # The outer bristles leave the paper first, so that the stroke ends in a slant.
        first, last = max(0, lead + 0.02), 1 - rest * 0.8 - 0.05 * (offset + 1) / 2
        place = path + side * (offset * width * press + wave(count, 9) * width * 0.022)[:, None]
        reach = ahead * (rng.exponential(0.035) * length)
        inked = (along >= first) & (along <= last)
        # Towards the end the paint runs out, first in groups of bristles.
        wet = wave(count, 14) * 0.35 + rng.normal(0, 0.3) + 1.6 - along**3 * 1.5 - (abs(offset) > 0.9) * 0.5
        inked &= wet > 0.12
        size = max(1, int(width * 2 / BRISTLES * rng.uniform(1.6, 3.2)))
        runs = np.split(np.arange(count), np.flatnonzero(np.diff(inked.astype(int))) + 1)
        for run in runs:
            if len(run) > 2 and inked[run[0]]:
                pen.line([tuple(p) for p in place[run]], fill=255, width=size, joint="curve")
        # A few run on past the end.
        end = np.flatnonzero(inked)
        if len(end) and rng.random() < 0.35:
            tip = place[end[-1]]
            pen.line([tuple(tip), tuple(tip + reach[end[-1]])], fill=255, width=max(1, size // 2))


def splash(pen, path, width):
    """Lets drops fly off where the stroke ends."""
    tip, way = path[-1], path[-1] - path[-6]
    way = way / np.hypot(*way)
    for _ in range(rng.integers(2, 7)):
        far = rng.exponential(1.4) * width + width * 0.6
        x, y = tip + way * far + rng.normal(0, width * 0.7, 2)
        size = min(width * 0.2, rng.pareto(2.2) * width * 0.05 + 2)
        pen.ellipse((x - size * 1.4, y - size, x + size * 1.4, y + size), fill=255)


if __name__ == "__main__":
    sheet = Image.new("L", (SIZE[0] * ZOOM, SIZE[1] * ZOOM))
    pen = ImageDraw.Draw(sheet)
    for text, height, width, (x, foot), climb in LINES:
        start = x
        for letter in text:
            if letter == " ":
                x += width * GAP
                continue
            grow, base = rng.uniform(0.95, 1.08), foot - (x - start) * climb + rng.uniform(-12, 12)
            for points, thick in LETTERS[letter]:
                path = bend([(px + rng.normal(0, 0.012), py + rng.normal(0, 0.012)) for px, py in points])
                up = path[:, 1] * height * grow
                path = np.stack([x + path[:, 0] * width * 0.86 + up * SLANT, base - up], 1) * ZOOM
                half = height * 0.08 * thick * ZOOM
                stroke(pen, path, half)
                splash(pen, path, half)
            x += width * (0.8 if letter == "L" else 1.02)
    alpha = sheet.resize(SIZE, Image.LANCZOS)
    print("used", alpha.getbbox())
    picture = Image.new("RGBA", SIZE, (255, 255, 255, 0))
    picture.putalpha(alpha)
    picture.save(OUTPUT, quality=80, alpha_quality=70, method=6)
    print(OUTPUT.stat().st_size // 1024, "KB")
