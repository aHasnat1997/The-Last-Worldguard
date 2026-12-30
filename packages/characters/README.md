# Characters

Every character of the game: pictures, joints, animations, and the effects of their hits. The package has only data, types and addresses of pictures. `apps/game` reads the data and draws it; this package never imports from `apps/`, React or Phaser.

Import only from `@The-Last-Worldguard/characters`.

| Path | What it has |
| --- | --- |
| `src/registry.ts` | Every character by id |
| `src/characters/<id>/` | One character: `index.ts`, `rig.ts` (parts and joints), `animations.ts` (what they do differently, for example with a weapon), `assets/` |
| `src/shared/motion/` | The poses all characters share, and the code that fits them to a character. `clips.json` comes from the reference, `own-clips.ts` has the movements the reference lacks, `weapon-moves.ts` the arms of characters who strike with a weapon, `sword-moves.ts` and `pole-moves.ts` everything that differs with a sword or a staff, `legs.ts` places feet, and `hover.ts` and `glide-clips.ts` carry characters without legs |
| `src/shared/effects/` | Effect sheets and their sizes. `cues.ts` says which animation shows which effect, when and where |
| `src/shared/impact.ts` | Hit-stop, shake and effects for each kind of hit, and for a guarded one |
| `scripts/build-motion.ts` | Copies poses from `resources/animation-reference` into `clips.json` |

Ronjoy, Surjo, Bijoya, Dipti, Jyoti and Himani have moved here so far. The other heroes are still in `apps/game`.

## How the animation works

Characters are not baked into spritesheets. Each one is a sheet of parts that the game bends and moves in real time, so movement is smooth at any frame rate and loose cloth reacts to it. The shared poses are angles. `retarget.ts` keeps the angles and uses the character's own limb lengths, so proportions never change.

## Add a character

Characters who float need only `straightLeg`, the length of their gown, in `rig.ts`. They then glide instead of walking and strike with the weapon instead of kicking. Use `GLIDE_CUES` and `GLIDE_TRAILS` for them, as Jyoti and Himani do.

1. Create `src/characters/<id>/` with `rig.ts` and these pictures in `assets/`: `figure.webp`, `portrait.webp` and `rig.webp` (the parts).
2. Export a `CharacterDefinition` from `index.ts`, as Ronjoy does. `createAnimations(rig, adaptations)` fits the shared animations; `EFFECT_CUES` and `TRAILS` are the shared effects. `colors` are the edge, middle and core of the effects: `FIRE` keeps the orange of the sheets, anything else repaints them. Dust and sparks keep their colors.
3. For a sword start with `SWORD_MOVES`, as Ronjoy does. For any other weapon in the leading hand, write its direction in every picture with `aim()`, as Surjo does. The game only keeps it out of the ground. For a staff or spear start with `createPoleMoves()`, `POLE_CUES` and `WEAPON_TRAILS`.
4. What the character does all the time, such as carrying a shield, belongs in a `Posture`, the third argument of `createAnimations`. Bijoya and Dipti have one, made with `createPosture()`. Jyoti and Himani use `lowerHand()` from `sword-moves.ts`, which keeps the sword hand away from the face. Himani also rests on her wide plates when she lies down.
5. Armor on a forearm gets `isRigid` on its picture in `rig.ts`, so it turns at the elbow in one piece instead of bending like skin.
6. Add the character to `src/registry.ts`.

Ids are saved in players' browsers, so never change one.

## Add an animation

1. Add its name to `AnimationName` in `src/types.ts`.
2. If the reference has it, add it to `CLIPS` in `scripts/build-motion.ts` and run `bun run build:motion` in this folder. If not, write its important poses in `src/shared/motion/own-clips.ts`.
3. In `apps/game`, connect it to a state in `src/features/fight/stage/clip-table.ts`. A power of only one fighting style belongs in `STYLE_CLIPS` there.

## Animations without a state

The game has no state for these, so they are ready but never shown:

- `run`: the game only dashes.
- `jump_start`: the rules leave the ground at once. Showing it would delay the jump.
- `block`: the rules know a guard only from the moment it stops a hit, which shows `block_reaction`.
- `idle_combat`: there is one way to stand.
- `attack_heavy`: the game has no slam on the ground that starts from standing.
