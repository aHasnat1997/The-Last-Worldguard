"""Makes the action sounds of the game.

Usage: python3 apps/game/scripts/make-effects.py [hit-light guard ...]
The recipes are in sounds/recipes.py. Sounds that are heard often get several
variants, `hit-light-1.mp3`, `hit-light-2.mp3` and so on, and the game mixes them.
Needs the same programs as make-music.py.
"""

import sys
import zlib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from sounds.dsp import write_mp3
from sounds.recipes import RECIPES, Workshop

OUTPUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "effects"
QUALITY = 5


def make(job):
    """Makes one variant of one sound."""
    name, variant = job
    recipe, _ = RECIPES[name]
    sound = recipe(Workshop(zlib.crc32(f"{name}-{variant}".encode())))
    path = OUTPUT / f"{name}-{variant}.mp3"
    write_mp3(sound, path, QUALITY)
    return path


def main():
    """Makes the sounds named on the command line, or all of them."""
    names = sys.argv[1:] or list(RECIPES)
    jobs = [(name, variant + 1) for name in names for variant in range(RECIPES[name][1])]
    with ProcessPoolExecutor(6) as pool:
        paths = list(pool.map(make, jobs))
    print(f"{len(paths)} sounds, {sum(path.stat().st_size for path in paths) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
