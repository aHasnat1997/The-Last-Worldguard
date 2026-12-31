"""Cuts poses out of a drawn sheet with a magenta background.

The pack has frames that are already cut, but by a fixed grid and a hard edge:
some poses lost their body and most lost their glow. This starts again from the
sheets. It needs only numpy and Pillow.
"""
import numpy as np
from PIL import Image, ImageDraw

# How see-through a pixel may be before it counts as solid. Light colors are
# usually glow, dark ones are ink or cloth.
SOLID_DARK, SOLID_LIGHT = 0.55, 0.78
NOISE = 0.06
# A channel that is almost full or empty says little, and its noise would look like glow.
MIN_ROOM = 90
# Smaller scraps are dirt, in pixels.
MIN_SCRAP = 14
# A scrap this far from a body belongs to nothing, in pixels.
MAX_GAP = 60
INK = 0.35
MIN_BODY = 9000
# Fainter pixels are not kept, so noise never makes a picture bigger.
GLOW = 0.05
# Heroes without green never have more green than this share of their red or blue.
MAX_GREEN = 0.9


def read_background(pixels):
    """Finds the background color of every pixel. It changes slowly across a sheet."""
    height, width, _ = pixels.shape
    border = np.concatenate([pixels[:6].reshape(-1, 3), pixels[-6:].reshape(-1, 3),
                             pixels[:, :6].reshape(-1, 3), pixels[:, -6:].reshape(-1, 3)])
    middle = np.median(border, axis=0)
    ys, xs = np.mgrid[0:height:8, 0:width:8]
    samples = pixels[::8, ::8].reshape(-1, 3)
    near = np.abs(samples - middle).max(axis=1) < 26
    plane = np.c_[np.ones(near.sum()), xs.ravel()[near] / width, ys.ravel()[near] / height]
    fit, *_ = np.linalg.lstsq(plane, samples[near], rcond=None)
    ys, xs = np.mgrid[0:height, 0:width]
    return fit[0] + fit[1] * (xs / width)[..., None] + fit[2] * (ys / height)[..., None]


def find_least_opacity(pixels, back):
    """Finds how solid a pixel must be when its hero has no green.

    A shadow on skin or white cloth looks like half see-through green in front
    of the pink. Without green in the hero, only a more solid pixel explains it.
    """
    green = pixels[..., 1] / MAX_GREEN
    red_side = (green - pixels[..., 0]) / back[..., 0] + 1
    blue_side = (green - pixels[..., 2]) / back[..., 2] + 1
    return np.clip(np.minimum(red_side, blue_side), 0, 1)


def remove_background(image, has_green=True):
    """Returns the sheet as RGBA from 0 to 1. Glow stays see-through instead of turning pink."""
    pixels = np.asarray(image.convert("RGB")).astype(np.float32)
    back = np.clip(read_background(pixels), 1, 254)
    # The least opacity that explains the color, for any color in front of the background.
    least = np.maximum((pixels - back) / np.maximum(255 - back, MIN_ROOM),
                       (back - pixels) / np.maximum(back, MIN_ROOM)).max(axis=2)
    light = np.clip((pixels[..., 0] / back[..., 0] - 0.5) / 0.4, 0, 1)
    solid = SOLID_DARK + (SOLID_LIGHT - SOLID_DARK) * light
    alpha = np.clip((least - NOISE) / (solid - NOISE), 0, 1)
    if not has_green:
        # The background itself must stay empty, so faint pixels are left alone.
        alpha = np.where(alpha > INK, np.maximum(alpha, find_least_opacity(pixels, back)), alpha)
    front = back + (pixels - back) / np.maximum(alpha, 0.05)[..., None]
    # A solid pixel keeps its own color, or light smoke would turn green.
    own = np.clip((alpha - 0.8) / 0.15, 0, 1)[..., None]
    front = np.clip(front + (pixels - front) * own, 0, 255)
    # Whatever is still pink is background shining through an edge.
    red, green, blue = front[..., 0], front[..., 1], front[..., 2]
    spill = np.maximum(0, np.minimum(red, blue) - green - 10)
    # Smoke becomes white again, anything darker loses the pink.
    white = np.clip((green - 90) / 90, 0, 1)
    green += spill * white
    blue -= spill * (1 - white)
    red -= spill * 0.7 * (1 - white) * (alpha < 0.98)
    return np.dstack([front / 255, alpha])


def label(mask):
    """Numbers the connected parts of a mask, starting at 1."""
    parent = [0]

    def find(item):
        while parent[item] != item:
            parent[item] = parent[parent[item]]
            item = parent[item]
        return item

    result = np.zeros(mask.shape, np.int32)
    before = []
    for y, row in enumerate(mask):
        edges = np.flatnonzero(np.diff(np.r_[0, row.astype(np.int8), 0]))
        runs, at = [], 0
        for start, end in zip(edges[::2], edges[1::2]):
            number = 0
            while at < len(before) and before[at][1] < start:
                at += 1
            look = at
            while look < len(before) and before[look][0] <= end:
                other = find(before[look][2])
                if number:
                    parent[max(number, other)] = min(number, other)
                    number = min(number, other)
                else:
                    number = other
                look += 1
            if not number:
                number = len(parent)
                parent.append(number)
            result[y, start:end] = number
            runs.append((start, end, number))
        before = runs
    roots = np.array([find(item) for item in range(len(parent))])
    _, compact = np.unique(roots, return_inverse=True)
    return compact[result]


def get_boxes(labels):
    """Returns left, top, right, bottom and size of every part."""
    count = labels.max() + 1
    ys, xs = np.nonzero(labels)
    numbers = labels[ys, xs]
    boxes = np.zeros((count, 5), int)
    boxes[:, :2] = 1 << 20
    np.minimum.at(boxes[:, 0], numbers, xs)
    np.minimum.at(boxes[:, 1], numbers, ys)
    np.maximum.at(boxes[:, 2], numbers, xs)
    np.maximum.at(boxes[:, 3], numbers, ys)
    boxes[:, 4] = np.bincount(numbers, minlength=count)
    return boxes


def cut_cells(path, has_green=True):
    """Cuts a sheet of effects: four in a row, two rows. Sparks have no body to look for."""
    sheet = remove_background(Image.open(path), has_green)
    height, width = sheet.shape[:2]
    labels = label(sheet[..., 3] > INK)
    boxes = get_boxes(labels)
    owner = np.zeros(len(boxes), int)
    for number, (left, top, right, bottom, size) in enumerate(boxes[1:], 1):
        if size >= MIN_SCRAP:
            column, row = (left + right) * 2 // width, (top + bottom) // height
            owner[number] = row * 4 + column + 1
    return take(sheet, owner[labels], 8)


def cut_poses(path, count=8, lines=(), has_green=True):
    """Cuts a sheet into its poses, in reading order.

    `lines` are cuts between two poses that touch, as x1, y1, x2, y2.
    Returns the pictures as RGBA with the place of their top left corner.
    """
    sheet = remove_background(Image.open(path), has_green)
    ink = Image.fromarray(((sheet[..., 3] > INK) * 255).astype(np.uint8))
    pen = ImageDraw.Draw(ink)
    for line in lines:
        pen.line(line, fill=0, width=2)
    labels = label(np.asarray(ink) > 0)
    boxes = get_boxes(labels)
    # Bodies are the biggest parts, everything else flies around them.
    bodies = sorted(np.argsort(-boxes[:, 4])[:count], key=lambda n: (boxes[n, 1] + boxes[n, 3]) / 2)
    row = (count + 1) // 2
    order = [n for part in (bodies[:row], bodies[row:]) for n in sorted(part, key=lambda n: boxes[n, 0])]
    if boxes[order, 4].min() < MIN_BODY:
        raise SystemExit(f"{path}: two poses touch. Add a line between them. Boxes: {boxes[order].tolist()}")
    owner = np.zeros(len(boxes), int)
    for number in range(1, len(boxes)):
        left, top, right, bottom, size = boxes[number]
        if number in order:
            owner[number] = order.index(number) + 1
        elif size >= MIN_SCRAP:
            near = boxes[order]
            dx = np.maximum(0, np.maximum(near[:, 0] - right, left - near[:, 2]))
            dy = np.maximum(0, np.maximum(near[:, 1] - bottom, top - near[:, 3]))
            middle = np.abs((near[:, 0] + near[:, 2]) - (left + right)) / 2
            gap = np.hypot(dx, dy)
            if gap.min() <= MAX_GAP:
                owner[number] = int(np.argmin(gap * 1000 + middle)) + 1
    return take(sheet, owner[labels], count)


def take(sheet, owners, count):
    """Takes the pictures out of a sheet. `owners` has the number of the picture of every pixel."""
    # Soft glow belongs to the solid part it surrounds.
    owners = grow(owners, sheet[..., 3] > GLOW, 26)
    pictures = []
    for number in range(1, count + 1):
        mine = owners == number
        ys, xs = np.nonzero(mine)
        left, top, right, bottom = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        picture = sheet[top:bottom, left:right].copy()
        picture[..., 3] *= mine[top:bottom, left:right]
        pictures.append((picture, int(left), int(top)))
    return pictures


def grow(owners, allowed, steps):
    """Lets every part grow into the allowed pixels around it."""
    owners = owners.copy()
    for _ in range(steps):
        for axis, shift in ((0, 1), (0, -1), (1, 1), (1, -1)):
            moved = np.roll(owners, shift, axis)
            # Nothing comes in from the other side of the sheet.
            moved[(slice(None), 0 if shift > 0 else -1) if axis else (0 if shift > 0 else -1)] = 0
            free = (owners == 0) & allowed
            owners[free] = moved[free]
    return owners
