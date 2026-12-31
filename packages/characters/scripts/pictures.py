"""Makes the pictures for menus out of the design of a hero."""
import numpy as np
from PIL import Image, ImageFilter

from cutting import get_boxes, label

FIGURE = (1035, 1200)
FACE = 256
# The designs stand on light gray. This far from it, a color belongs to the hero.
NEAR, FAR = 22, 74
# Smaller patches of gray are highlights, not gaps between arm and body.
MIN_GAP = 260
# White cloth and pale skin are almost the gray of the paper, so pale heroes need a finer look.
PALE_NEAR, PALE_FAR = 7, 26
# Their cloth can be as light as the paper, but it is warmer. A real gap has the paper's own tint.
MAX_TINT = 1.2


def cut_figure(design, is_pale):
    """Removes the gray around a figure and in the gaps between its limbs."""
    near, far = (PALE_NEAR, PALE_FAR) if is_pale else (NEAR - 4, FAR)
    pixels = np.asarray(design.convert("RGB")).astype(np.float32)
    border = np.concatenate([pixels[0], pixels[-1], pixels[:, 0], pixels[:, -1]])
    back = np.median(border, axis=0)
    distance = np.abs(pixels - back).max(axis=2)
    labels = label(distance < near)
    is_back = (get_boxes(labels)[:, 4] >= MIN_GAP)
    if is_pale:
        difference = pixels - back
        tint = np.bincount(labels.ravel(), (difference[..., 0] - difference[..., 2]).ravel())
        is_back &= np.abs(tint / np.maximum(np.bincount(labels.ravel()), 1)) < MAX_TINT
    is_back[0] = False
    mask = Image.fromarray((is_back[labels] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    # Only a thin seam next to the gray may be see-through, never the hero.
    soft = np.clip((distance - near) / (far - near), 0, 1)
    alpha = np.where(np.asarray(mask) > 0, soft, 1)
    front = np.clip(back + (pixels - back) / np.maximum(alpha, 0.1)[..., None], 0, 255)
    return Image.fromarray(np.dstack([front, alpha * 255]).round().astype(np.uint8))


def save_pictures(path, face, folder, is_pale):
    """Saves the figure and the face. `face` is the left and top edge and the size, in the design."""
    figure = cut_figure(Image.open(path), is_pale)
    left, top, size = face
    portrait = figure.crop((left, top, left + size, top + size)).resize((FACE, FACE), Image.LANCZOS)
    portrait.save(folder / "assets" / "portrait.webp", quality=88)
    body = figure.crop(figure.getbbox())
    zoom = min(FIGURE[0] / body.width, FIGURE[1] / body.height)
    body = body.resize((round(body.width * zoom), round(body.height * zoom)), Image.LANCZOS)
    canvas = Image.new("RGBA", FIGURE)
    canvas.paste(body, ((FIGURE[0] - body.width) // 2, FIGURE[1] - body.height))
    canvas.save(folder / "assets" / "figure.webp", quality=84, method=5)
