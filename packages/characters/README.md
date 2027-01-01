# Characters

The ten heroes of the game: their pictures, the drawings of their movements, and their effects. The package has only data, types and addresses of pictures. `apps/game` reads the data and draws it; this package never imports from `apps/`, React or Phaser.

Import only from `@The-Last-Worldguard/characters`.

| Path | What it has |
| --- | --- |
| `src/heroes/index.ts` | Every hero by id (`DRAWN_HEROES`), and the effects they share (`SHARED_EFFECTS`) |
| `src/heroes/<id>/` | One hero: `index.ts` (size, place of the hand, colors), `frames.json` and `effects.json` (where each drawing is on its sheet), `assets/` |
| `src/heroes/shared/` | The effects all heroes share, drawn in the colors of fire (`FIRE`) and repainted by the game |
| `src/heroes/types.ts` | What a hero consists of |
| `scripts/` | The import from the art pack, in Python |

## How the heroes work

Every movement is a whole drawing, so there are no joints. Each hero has:

- a sheet of 81 drawings, with the same names for every hero, so one table of movements in the game fits all of them
- the same sheet at 70 % of its size, for phones
- eight effects of their own
- a figure and a portrait for the menus
- `life.webp`, which says which parts of the figure hang loose, float and glow on the main page

## Import the drawings

The files are made from `resources/THE-LAST-WORLDGUARD-MASTER`. Never edit the sheets or their `.json` by hand.

```sh
python3 packages/characters/scripts/import-hero.py orun gorath --review /tmp
python3 packages/characters/scripts/import-effects.py
python3 packages/characters/scripts/make-life.py orun gorath --review /tmp
```

It needs Python with numpy and Pillow. `--review` writes a picture with every drawing on its line, to compare sizes. `make-life.py` reads `scripts/life.json`, which outlines the cloth, the floating pieces, the stiff weapons and the glowing places of each figure.

## Add a hero

1. Write `scripts/heroes/<id>.json`: the folder in the pack, the place of the face, sizes per sheet, cuts between drawings that touch, scraps to wipe away.
   - `hasGreen`: false for a hero without green. The import then removes the green that the pink paper leaves in shadows and smoke.
   - `isViolet`: for violet heroes, who would otherwise get red edges.
   - `isPale`: for heroes who are almost as light as the paper of their design.
   - `rim`: the color of a thin edge of light, for heroes darker than the grounds.
   - `counts`: sheets that do not have eight drawings.
2. Run the import with `--review` and correct the sizes until all heads match.
3. Outline the moving parts in `scripts/life.json` and run `make-life.py`.
4. Copy `src/heroes/orun/index.ts` and set the size, the chest, the place of the hand, how the ring of the super lies, and the colors.
5. Add the hero to `DRAWN_HEROES` in `src/heroes/index.ts`.
6. In `apps/game`, add the id to `src/types/hero.ts`. The type check then lists everything else the game needs, such as the name, the fighting style and the colors.

Ids are saved in players' browsers. If one ever changes or goes away, add it to `HEIRS` in `apps/game/src/stores/player-choices.ts`.
