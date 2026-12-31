"""Turns the sheets of the effects all heroes share into one sheet.

Usage: python3 packages/characters/scripts/import-effects.py
"""
from pathlib import Path

from cutting import cut_cells
from packing import PACK, save_effects

NAMES = {
    "sheet1-slash-punch": ("slash", "burst"),
    "sheet2-heavy-guard": ("heavy", "guard"),
    "sheet3-charge-shot": ("charge", "shot"),
    "sheet4-ground-dust-super": ("ground", ("dust_land", "dust_dash", "wave", "explosion")),
}

# Drawn in daylight, but all battlegrounds are dark.
DUST_LIGHT = 0.62
# Its color is that of sand. Closer to gray it fits red, violet and white ground as well.
DUST_COLOR = 0.4

if __name__ == "__main__":
    pictures = {}
    for sheet, rows in NAMES.items():
        cut = cut_cells(PACK / "04_Effects" / "shared_effects_drawn_sheets" / f"{sheet}.webp")
        names = [name for row in rows for name in (row if isinstance(row, tuple) else [f"{row}_{i}" for i in range(4)])]
        pictures.update(zip(names, cut))
    for name in ("dust_land", "dust_dash"):
        color = pictures[name][0][..., :3]
        gray = color.mean(axis=2, keepdims=True)
        color[:] = (gray + (color - gray) * DUST_COLOR) * DUST_LIGHT
    save_effects(pictures, Path(__file__).resolve().parent.parent / "src" / "heroes" / "shared", "effects")
