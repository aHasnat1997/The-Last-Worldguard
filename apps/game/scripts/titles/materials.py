"""What letters are made of. Every material takes letters as numbers from 0 to 1 and returns them changed.

All lengths are in pixels of the finished picture times `z`, the zoom.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def to_picture(values):
    return Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8))


def to_values(picture):
    return np.asarray(picture, dtype=np.float32) / 255


def blur(values, radius):
    return to_values(to_picture(values).filter(ImageFilter.GaussianBlur(radius)))


def step(low, high, values):
    """0 below `low`, 1 above `high`, and smooth between them."""
    part = np.clip((values - low) / (high - low), 0, 1)
    return part * part * (3 - 2 * part)


def noise(rng, shape, cell):
    """Soft random spots from 0 to 1. `cell` is their (width, height)."""
    small = rng.random((int(shape[0] / cell[1]) + 3, int(shape[1] / cell[0]) + 3), dtype=np.float32)
    return np.clip(to_values(to_picture(small).resize((shape[1], shape[0]), Image.BICUBIC)), 0, 1)


def shrink(letters, width):
    """Makes the letters thinner by `width` on every side."""
    picture = to_picture(letters)
    for _ in range(max(1, round(width / 4))):
        picture = picture.filter(ImageFilter.MinFilter(9))
    return to_values(picture)


def shatter(rng, shape, pieces, bend=0):
    """Breaks an area into pieces. Returns the distance to the next crack, and a random number for each piece."""
    scale = 4
    rows, columns = np.indices((shape[0] // scale, shape[1] // scale), dtype=np.float32) * scale
    if bend:
        aside, down = (noise(rng, rows.shape, (22, 22)) - 0.5 for _ in range(2))
        columns, rows = columns + aside * bend, rows + down * bend
    first, second = np.full(rows.shape, np.inf, np.float32), np.full(rows.shape, np.inf, np.float32)
    owner = np.zeros(rows.shape, np.int32)
    for index, (x, y) in enumerate(rng.random((pieces, 2)) * (shape[1], shape[0])):
        far = np.hypot(columns - x, rows - y)
        nearer = far < first
        second = np.where(nearer, first, np.minimum(second, far))
        first, owner = np.where(nearer, far, first), np.where(nearer, index, owner)
    size = (shape[1], shape[0])
    gap = np.asarray(Image.fromarray(second - first).resize(size, Image.BILINEAR))
    shade = np.asarray(Image.fromarray(rng.random(pieces, dtype=np.float32)[owner]).resize(size, Image.NEAREST))
    return gap, shade


def edge_points(rng, letters, count, side=None):
    """Random points on the outline as (x, y). `side` is "below" or "above" for only those edges."""
    down = np.diff(letters, axis=0, append=0)
    edge = {"below": down < -0.5, "above": down > 0.5, None: np.abs(down) > 0.5}[side]
    rows, columns = np.nonzero(edge)
    chosen = rng.choice(len(rows), min(count, len(rows)), replace=False)
    return np.stack([columns[chosen], rows[chosen]], 1).astype(float)


def add(letters, draw):
    """Draws more onto the letters. `draw` gets the pen."""
    picture = to_picture(letters)
    draw(ImageDraw.Draw(picture))
    return to_values(picture)


def blade(middle, angle, length, width):
    """A pointed leaf, feather or spark, as corners."""
    ahead, side = np.array([np.cos(angle), np.sin(angle)]), np.array([-np.sin(angle), np.cos(angle)])
    shape = [(0, 0), (0.25, 0.8), (0.55, 1), (0.8, 0.6), (1, 0), (0.8, -0.6), (0.55, -1), (0.25, -0.8)]
    return [tuple(middle + ahead * a * length + side * b * width / 2) for a, b in shape]


def fade_down(shape, start, end):
    """1 at the top and 0 at the bottom of each line of text. `start` and `end` are shares of the line."""
    part = (np.arange(shape[0]) / shape[0] * 2) % 1
    return (1 - step(start, end, part)).astype(np.float32)[:, None]


def wood(rng, letters, z):
    """Carved wood, where leaves grow."""
    grain = noise(rng, letters.shape, (5 * z, 190 * z)) * 0.7 + noise(rng, letters.shape, (12 * z, 420 * z)) * 0.3
    carved = letters * (0.25 + 0.75 * step(0.27, 0.36, grain))
    leaves = edge_points(rng, letters, 130)

    def draw(pen):
        for point in leaves:
            angle = -np.pi / 2 + rng.normal(0, 0.9)
            for turn in rng.choice([-0.6, 0, 0.6], rng.integers(1, 3), replace=False):
                pen.polygon(blade(point, angle + turn, rng.uniform(18, 46) * z, rng.uniform(9, 17) * z), fill=255)

    return add(carved, draw)


def lava(rng, letters, z):
    """Stone with glowing cracks, throwing embers."""
    wide, _ = shatter(rng, letters.shape, 110, 50 * z)
    fine, shade = shatter(rng, letters.shape, 480, 34 * z)
    stone = letters * step(3 * z, 7 * z, wide) * (0.35 + 0.65 * step(1 * z, 4 * z, fine)) * (0.78 + 0.22 * shade)
    embers = edge_points(rng, letters, 260, "above")

    def draw(pen):
        for x, y in embers:
            far = rng.exponential(38) * z
            size = max(1.5, 9 - far / z / 14) * rng.uniform(0.4, 1.3) * z
            middle = np.array([x + rng.normal(0, 14) * z, y - far])
            pen.polygon([tuple(middle + rng.normal(0, size, 2)) for _ in range(4)], fill=int(rng.uniform(150, 255)))

    return add(stone, draw)


def mist(rng, letters, z):
    """Letters that melt into mist, with stars."""
    cloud = noise(rng, letters.shape, (150 * z, 34 * z)) * 0.6 + noise(rng, letters.shape, (50 * z, 14 * z)) * 0.4
    solid = fade_down(letters.shape, 0.72, 1.12)
    melted = letters * step(0.0, 0.35, solid * 1.25 - cloud * (1 - solid) * 1.1 + 0.02)
    trail = np.roll(blur(letters, 16 * z), 20 * z, 1) * (1 - solid) * cloud * 0.8
    stars = rng.random((46, 2)) * (letters.shape[1], letters.shape[0])

    def draw(pen):
        for x, y in stars:
            size = min(26, rng.pareto(2.5) * 7 + 4) * z
            for dx, dy in ((size * 2, size * 0.22), (size * 0.22, size * 2)):
                pen.polygon([(x - dx, y), (x, y - dy), (x + dx, y), (x, y + dy)], fill=235)

    return add(np.maximum(melted, trail), draw)


def sand(rng, letters, z):
    """Old bone that the wind carries away, grain by grain."""
    wind = noise(rng, letters.shape, (120 * z, 7 * z)) * 0.6 + noise(rng, letters.shape, (30 * z, 5 * z)) * 0.4
    pits = noise(rng, letters.shape, (9 * z, 9 * z))
    # The wind comes from the left, so the right side of each letter wears off first.
    lee = letters - np.roll(blur(letters, 9 * z), -16 * z, 1)
    worn = letters * step(0.24, 0.3, wind + 0.12 - np.clip(lee, 0, 1) * 0.3) * (0.4 + 0.6 * step(0.16, 0.24, pits))
    grains = edge_points(rng, letters, 2600)

    def draw(pen):
        for x, y in grains:
            far = rng.exponential(46) * z
            size = rng.uniform(0.7, 2.6) * z
            y += rng.normal(0, 5) * z - far * 0.12
            pen.ellipse((x + far, y - size, x + far + size * 3, y + size), fill=int(rng.uniform(90, 230)))

    return add(worn, draw)


def ice(rng, letters, z):
    """Blocks of ice with flat sides and icicles."""
    drips = edge_points(rng, letters, 170, "below")

    def draw(pen):
        for x, y in drips:
            length, width = (rng.exponential(26) + 12) * z, rng.uniform(5, 11) * z
            pen.polygon([(x - width, y - 4 * z), (x + width, y - 4 * z), (x + width * 0.1, y + length)], fill=255)

    frozen = add(letters, draw)
    gap, shade = shatter(rng, letters.shape, 330)
    rim = frozen - shrink(frozen, 5 * z)
    return np.maximum(frozen * step(0.5 * z, 3 * z, gap) * (0.5 + 0.5 * shade), rim)


def eclipse(rng, letters, z):
    """Black letters in front of a light, so that only their edge shines."""
    rim = letters - shrink(letters, 7 * z)
    halo = blur(letters, 20 * z) * (1 - letters)
    veins, _ = shatter(rng, letters.shape, 260, 90 * z)
    inside = letters * (0.2 + 0.65 * (1 - step(1 * z, 5 * z, veins)))
    return np.maximum.reduce([rim, halo * 0.75, inside])


def cloud(rng, letters, z):
    """Engraved marble that stands in clouds, with feathers."""
    line = shrink(letters, 12 * z) - shrink(letters, 16 * z)
    marble = letters * (1 - 0.7 * np.clip(line, 0, 1))
    puffs = noise(rng, letters.shape, (110 * z, 44 * z)) * 0.65 + noise(rng, letters.shape, (36 * z, 20 * z)) * 0.35
    solid = fade_down(letters.shape, 0.82, 1.1)
    marble = marble * step(0.1, 0.55, solid * 1.4 - puffs * (1 - solid))
    feathers = rng.random((16, 2)) * (letters.shape[1], letters.shape[0])

    def draw(pen):
        for point in feathers:
            angle, length = rng.uniform(0, np.pi), rng.uniform(26, 58) * z
            pen.polygon(blade(point, angle, length, length * 0.24), fill=225)
            pen.line(blade(point, angle, length, 0)[0:5:4], fill=60, width=max(1, z))

    return add(marble, draw)


def lightning(rng, letters, z):
    """Letters split by a bolt that runs through each line."""
    height, width = letters.shape
    result = letters.copy()
    bolts = []
    for line in (0, 1):
        # Long and short runs in turn, as in a real bolt.
        xs = np.cumsum(rng.choice([22, 60, 130], 60, p=[0.4, 0.35, 0.25]) * z) - 60 * z
        ys = (line + 0.56) * height / 2 - xs * 0.045 + np.where(np.arange(len(xs)) % 2, 1, -1) * rng.uniform(4, 52, len(xs)) * z
        path = np.interp(np.arange(width), xs, ys)
        rows = np.arange(height)[:, None]
        here = (rows >= line * height // 2) & (rows < (line + 1) * height // 2)
        # The upper half jumps to the side.
        moved = np.roll(letters, 14 * z, 1)
        split = np.where(rows < path, moved, letters) * step(5 * z, 7 * z, np.abs(rows - path))
        result = np.where(here, split, result)
        bolts.append(list(zip(xs, ys)))
    tips = edge_points(rng, letters, 34)

    def draw(pen):
        for bolt in bolts:
            pen.line(bolt, fill=255, width=5 * z)
        for point in tips:
            angle, length = rng.uniform(-np.pi, 0), rng.uniform(10, 26) * z
            for part in range(rng.integers(3, 6)):
                turned = angle + (0.7 if part % 2 else -0.7)
                following = point + np.array([np.cos(turned), np.sin(turned)]) * length
                pen.line([tuple(point), tuple(following)], fill=255, width=max(1, round((3.4 - part * 0.6) * z)))
                point = following

    return add(result, draw)


def glass(rng, letters, z):
    """Church windows: glass in many pieces, held by lead."""
    gap, shade = shatter(rng, letters.shape, 300, 30 * z)
    frame = letters - shrink(letters, 7 * z)
    rows, columns = np.indices(letters.shape, dtype=np.float32)
    # Rays of the sun fall through from the upper left.
    rays = 0.5 + 0.5 * np.sin(np.arctan2(rows + height_of(letters) * 0.4, columns + 1) * 70)
    panes = letters * step(1.5 * z, 4.5 * z, gap) * (0.52 + 0.33 * shade + 0.15 * rays)
    return np.maximum(frame, panes)


def height_of(letters):
    return letters.shape[0]
