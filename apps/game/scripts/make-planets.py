"""Makes the ten planets as seen from space, out of the paintings of their battlegrounds.

The art pack has no planets. Each one here is wrapped in pieces of its own
painting, so stone, ice and lava have the same brush strokes as in the fight.

Usage: python3 apps/game/scripts/make-planets.py verdara agnis
Without names it makes all of them. Needs numpy and Pillow.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

APP = Path(__file__).resolve().parents[1]
PACK = APP.parents[1] / "resources" / "THE-LAST-WORLDGUARD-MASTER" / "03_Battlegrounds" / "original"
OUTPUT = APP / "src" / "assets" / "planets"
SIZE = 800
# Everything is painted larger first, which makes the edges smooth.
DETAIL = 2
RADIUS = 0.66
# The empty space above and below is cut off.
HEIGHT = 640
INK = np.array([13, 11, 14]) / 255
LIGHT = np.array([-0.5, -0.62, 0.61])

# land, sea: pieces of the painting as left, top, right, bottom of 1920 x 1080.
# share: how much of the planet is land. glow: the heroes' color, for air and ring.
PLANETS = {
    "verdara": dict(land=(820, 20, 1420, 330), sea=(520, 420, 900, 700), share=0.6, glow="#9fe8b0", seed=3),
    "noctis": dict(land=(300, 780, 1600, 900), sea=(250, 420, 900, 700), share=0.5, glow="#b18cff", seed=5),
    "kharun": dict(land=(420, 830, 1500, 1000), sea=(700, 120, 1250, 420), share=0.62, glow="#ffa04a", seed=8),
    "raktis": dict(land=(280, 20, 470, 420), sea=(480, 780, 1500, 920), share=0.48, glow="#ff4a62", seed=11),
    "himara": dict(land=(0, 340, 420, 720), sea=(350, 900, 1500, 1020), share=0.55, glow="#9feaff", seed=14),
    "umbra": dict(land=(250, 680, 1650, 860), sea=(560, 60, 1050, 400), share=0.7, glow="#8a5cff", seed=17),
    "celestia": dict(land=(120, 880, 900, 1020), sea=(300, 560, 1000, 760), share=0.4, glow="#ffe9a8", seed=21),
    "vajra": dict(land=(200, 860, 1500, 980), sea=(620, 40, 1050, 380), share=0.42, glow="#ffe14d", seed=24),
    "agnis": dict(land=(200, 740, 1700, 900), sea=(420, 530, 620, 700), share=0.68, glow="#ff6a2a", seed=27),
    "sanctum": dict(land=(330, 900, 1600, 1060), sea=(1050, 420, 1500, 660), share=0.52, glow="#fff0b8", seed=30),
}


def smooth(low, high, value):
    share = np.clip((value - low) / (high - low), 0, 1)
    return share * share * (3 - 2 * share)


def make_noise(points, seed, scale, octaves=5):
    """Cloudy values around 0.5 in space, so they have no seam on a ball."""
    side = len(points)
    # Clouds are soft, so a quarter of the points is enough and four times as fast.
    points = points[::DETAIL, ::DETAIL].astype(np.float32)
    lattice = np.random.default_rng(seed).random((32, 32, 32))
    total, weight = 0, 0
    for octave in range(octaves):
        spot = points * scale * 2**octave + 7.3 * octave
        cell = np.floor(spot).astype(int)
        part = spot - cell
        part = part * part * (3 - 2 * part)
        value = 0
        for corner in np.ndindex(2, 2, 2):
            index = (cell + corner) % 32
            near = np.prod(np.where(corner, part, 1 - part), axis=-1)
            value = value + near * lattice[index[..., 0], index[..., 1], index[..., 2]]
        total, weight = total + value / 2**octave, weight + 1 / 2**octave
    cloud = Image.fromarray((total / weight).astype(np.float32))
    return np.asarray(cloud.resize((side, side), Image.BICUBIC), float)


def sample(piece, x, y):
    """Reads a piece of painting as if it were repeated like in mirrors."""
    height, width = piece.shape[:2]
    column = np.abs((x % 2) - 1) * (width - 1)
    row = np.abs((y % 2) - 1) * (height - 1)
    return piece[row.astype(int), column.astype(int)]


def paint_surface(turned, counted, land, sea, share, glow, seed, turns=(1.7, 1.3)):
    """Paints the skin of a planet at points of a ball.

    counted: the points that count for the share of land. turns: how often the
    pieces repeat on the way around. Even numbers leave no seam at the back.
    """
    around = np.arctan2(turned[..., 0], turned[..., 2]) / np.pi
    up = np.arcsin(np.clip(turned[..., 1], -1, 1)) / np.pi

    height = make_noise(turned, seed, 1.7)
    middle = np.quantile(height[counted], 1 - share)
    bend = make_noise(turned, seed + 1, 3) * 0.35
    ground = sample(land, around * turns[0] + bend, up * 2.6 + bend)
    water = sample(sea, around * turns[1] + bend, up * 1.8 + bend)
    is_land = smooth(-0.004, 0.004, height - middle)[..., None]
    surface = water * (1 - is_land) * 0.85 + ground * is_land * 1.12
    # A coast of ink, like the outlines of the heroes, and light on the land behind it.
    coast = np.exp(-(((height - middle) / 0.0045) ** 2))[..., None]
    surface = surface * (1 - 0.75 * coast)
    lit_coast = np.exp(-(((height - middle - 0.014) / 0.007) ** 2))[..., None]
    surface = surface + glow * lit_coast * 0.22
    # Thin clouds that follow the turning of the planet.
    streams = make_noise(turned * [1, 3.2, 1], seed + 2, 2.1)
    clouds = smooth(0.56, 0.68, streams)[..., None] * 0.35
    return surface * (1 - clouds) + (glow * 0.5 + 0.5) * clouds


def make_planet(name, land, sea, share, glow, seed):
    painting = Image.open(next(PACK.glob(f"*-{name}-*.webp"))).convert("RGB")
    cut = lambda box: np.asarray(painting.crop(box), float) / 255
    glow = np.array([int(glow[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    side = SIZE * DETAIL
    axis = (np.arange(side) + 0.5) / side * 2 - 1
    x, y = np.meshgrid(axis, axis)

    # The ball. Beyond its edge the values of the edge continue.
    far = np.hypot(x, y) / RADIUS
    inside = np.minimum(far, 0.9999)
    ratio = inside / np.maximum(far, 1e-6)
    ball = np.stack([x / RADIUS * ratio, y / RADIUS * ratio, np.sqrt(1 - inside**2)], axis=-1)
    tilt = 0.35
    turned = np.stack(
        [
            ball[..., 0] * np.cos(tilt) + ball[..., 1] * np.sin(tilt),
            -ball[..., 0] * np.sin(tilt) + ball[..., 1] * np.cos(tilt),
            ball[..., 2],
        ],
        axis=-1,
    )
    surface = paint_surface(turned, far < 1, cut(land), cut(sea), share, glow, seed)

    lamp = np.clip((ball * LIGHT).sum(-1), -1, 1)
    # Two soft steps instead of an even fall, like the painted shadows.
    shade = 0.1 + 0.5 * smooth(-0.15, 0.25, lamp) + 0.5 * smooth(0.3, 0.75, lamp)
    surface = surface * shade[..., None] + INK * 0.35 * (1 - shade[..., None])
    rim = smooth(0.72, 1, far)[..., None] * smooth(-0.35, 0.5, lamp)[..., None]
    surface = surface + glow * rim * 0.55
    ball_alpha = smooth(1.004, 0.996, far)

    # Air that shines around the lit side.
    toward = (x * LIGHT[0] + y * LIGHT[1]) / np.maximum(np.hypot(x, y), 1e-6)
    air = np.exp(-np.maximum(far - 1, 0) * 15) * (0.22 + 0.4 * smooth(-0.6, 0.8, toward)) * (far >= 0.99)

    # A broken ring of stone, as every hero carries one.
    lean = -0.32
    along = x * np.cos(lean) + y * np.sin(lean)
    across = (-x * np.sin(lean) + y * np.cos(lean)) / 0.27
    ring_far = np.hypot(along, across)
    turn = np.arctan2(across, along)
    circle = np.stack([np.cos(turn) * 2, np.sin(turn) * 2, ring_far * 9], axis=-1)
    crumbs = make_noise(circle, seed + 3, 1.6, 4)
    gaps = make_noise(np.stack([np.cos(turn), np.sin(turn), turn * 0], axis=-1), seed + 4, 1.3, 2)
    band = np.minimum(smooth(0.8, 0.83, ring_far), smooth(0.99, 0.96, ring_far))
    solid = band * 0.68 + (crumbs - 0.5) * 1.5 - smooth(0.52, 0.68, gaps) * 0.35
    ring_alpha = smooth(0.4, 0.42, solid) * (band > 0)
    stone = sample(cut(land), turn * 1.6, ring_far * 5)
    ring_light = 0.55 + 0.5 * smooth(0.4, -0.8, np.sin(turn))
    ring = stone * ring_light[..., None] * 0.95 + glow * 0.16
    ring = ring * (0.25 + 0.75 * smooth(0.42, 0.5, solid)[..., None])
    is_front = across > 0
    # The planet's shadow falls on the ring behind it.
    ring = np.where((~is_front & (far < 1.25))[..., None], ring * 0.6, ring)

    color, alpha = np.broadcast_to(glow, surface.shape).copy(), air
    for layer, cover in (
        (ring, ring_alpha * ~is_front),
        (surface, ball_alpha),
        (ring, ring_alpha * is_front),
    ):
        total = cover + alpha * (1 - cover)
        mixed = layer * cover[..., None] + color * (alpha * (1 - cover))[..., None]
        color = mixed / np.maximum(total, 1e-6)[..., None]
        alpha = total
    pixels = np.dstack([np.clip(color, 0, 1), np.clip(alpha, 0, 1)]) * 255
    picture = Image.fromarray(pixels.astype(np.uint8), "RGBA").resize((SIZE, SIZE), Image.LANCZOS)
    edge = (SIZE - HEIGHT) // 2
    return picture.crop((0, edge, SIZE, SIZE - edge))


if __name__ == "__main__":
    for name in sys.argv[1:] or PLANETS:
        path = OUTPUT / f"{name}.webp"
        make_planet(name, **PLANETS[name]).save(path, quality=84, method=6)
        print(name, path.stat().st_size // 1024, "KB")
