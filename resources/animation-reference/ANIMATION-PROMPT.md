# Task: give my existing character this animation and effects quality

You are working in my existing 2D browser fighting game. Upgrade how my **current characters move** and add matching **combat effects**. Build every character in a shared package, `packages/characters`, and use that package in `apps/game`. The folder that contains this file, `animation-reference/`, holds the finished motion I want matched.

**The bundle is a motion reference, not a character replacement.** The rock fighter shown in it must never appear in my game.

## 1. Rules

### Keep my character
- Keep the face, hair, body proportions, clothes, weapon, accessories, colours, line style and shading exactly as they are now.
- Do not copy the reference fighter's body, flame hair, glowing cracks, trousers, wraps or palette.
- Do not add clothes, props or powers my character does not have.
- Do not take art from other games or the web. If art is missing, stop and ask me.

### All characters
- "My character" in this file means **each character my game has now**. Every rule applies to each one.
- Do not invent new characters. If I add one later, it must be an original design or art I supply.

### Keep my game
Do not change:
- controls, key bindings, input buffering or combo rules
- damage, health, hitbox sizes, cooldowns, move speeds or jump physics
- server code, network messages, match rules, UI, menus or arenas
- the names or meaning of existing game states

My game has different controls and systems from the reference demo. **Take only pose, timing, feel and effects from the reference.** Never port its controls, partner AI or physics.

If a visual goal seems to need a gameplay change, do not make it. List it in your report.

### Code standards
- Follow the repo's existing structure, naming and libraries. I expect React for UI and Phaser for the game, but check.
- DRY. No component or module over 500 lines. Full JSDoc on exported functions, classes and types.
- Animation and effect settings live in data files, not scattered through scenes.
- Add no dependency without asking.

## 2. What is in the bundle

| Path | Use |
|---|---|
| `metadata/poses.json` | **Main source.** Joint positions and angles for all 300 frames of 27 animations |
| `metadata/animations.json` | Frame counts, FPS, loops, event frames |
| `metadata/vfx.json` | Effect frame size, columns, origin, FPS, trigger |
| `effects/*.png` | Ten transparent effect spritesheets, ready to use |
| `pose-sheets/*.png` | Every frame of each move in order, left to right, top to bottom. Open these to see the poses |
| `previews/*.gif` | The motion playing |
| `code/reference-rig.js` | How poses, easing, limb bending and secondary motion were made. Read, do not ship |
| `code/reference-demo.js` | How effects, hit-stop and shake were triggered. Read, do not ship |
| `code/sprite-player.js` | Small Canvas player. Not needed if the game uses Phaser |

### Reading `poses.json`
- `joints` are pixels from the ground point between the feet: **+x is forward, -y is up**. The fighter faces right and stands 339 px tall.
- "Near" limbs are on the viewer's side, "far" limbs are behind the body.
- Angles are in degrees, clockwise positive. 0 points forward, 90 points down, -90 points up.
- `boneLengths` gives the reference limb lengths.

Useful fields in `pose`:

| Field | Meaning |
|---|---|
| `lean`, `cu` | Torso lean, extra chest bend |
| `yaw` | Chest turn in radians: 0 faces the viewer, about 1.57 is side-on |
| `head` | Head angle relative to the chest |
| `a1`, `a2` / `b1`, `b2` | Near / far upper arm and forearm angles |
| `as`, `bs` | Near / far forearm stretch, up to about 1.18 at impact |
| `st` | Torso squash and stretch, about 0.92 to 1.08 |
| `ex` | Face: 0 focused, 1 shouting, 2 in pain |
| `fl` | Strength of the reference fighter's fire. Ignore it |

## 3. Step 1: inspect first and report

Before you change anything, find out and tell me briefly:
1. Which file or code draws the current character, and in what form (see the table below).
2. Which game states exist and which animation each one plays now.
3. How long each attack lasts, and the exact moment a hit is registered.
4. Whether hits are decided on the client or the server.
5. Which way the art faces, its height in pixels, and where its ground point is.
6. A list of every character in the game now, with its id and where its files are.
7. How existing workspace packages are set up, and whether anything like `packages/characters` already exists. If it does, extend it.

Then choose the method that fits:

| Current character | Method |
|---|---|
| Drawn in code | Give its drawing functions the joints from `poses.json` and draw each frame from them |
| Separate body parts, atlas, or Spine / DragonBones | Keep the parts and rig. Build new animations by retargeting the poses |
| One flat image | Cut it into parts, set pivots, fill hidden areas using only its existing colours and details, then rig it |
| Finished frame-by-frame sheets | You cannot create new poses from these alone. Improve timing, events, hit-stop and effects, then tell me which poses need new art |

**Do not fake animation** by only sliding, rotating or scaling one whole image. If the art cannot support a pose, say so.

## 4. Step 2: retarget the motion

1. Measure my character's standing height and each limb length.
2. **Copy joint angles, not raw positions.** Rebuild each limb with my character's own bone lengths, so proportions never change.
3. Multiply body and foot offsets by `my leg length / reference leg length`.
4. Solve the legs from the feet with two-bone IK, so planted feet do not slide or sink.
5. Keep the ground point identical in every frame. Grounded feet stay on one baseline.
6. If my character holds a weapon, attach it to the hand and follow the forearm. Swing it through a natural arc and keep it out of the floor.
7. If chest turn (`yaw`) is not possible with my art, suggest it: move the near shoulder forward, the far shoulder back, and narrow the torso slightly.
8. Limbs must bend cleanly. No gaps at elbows, knees, shoulders or hips. Use overlapping joints or a bending mesh.
9. Render frames at the final display size or larger. Prefer baking them into spritesheets with a repeatable build script. Keep each sheet at or below 4096 x 4096.

### Secondary motion
Anything loose on my character (hair, cape, scarf, belt, cloth) should trail behind the body by one to three frames, overshoot, then settle. The verlet chains in `reference-rig.js` (`CH` and `simulate`) show the method. If nothing is loose, add nothing.

## 5. What makes it feel this way

- **Anticipation:** the body moves away from the target first. It coils, drops or leans back.
- **Very fast strike:** only one or two frames between wind-up and full extension.
- **Strong impact pose:** full reach, whole body committed, limb stretched up to 18%, back heel lifted.
- **Slow recovery:** the body settles back over several frames.
- **Whole-body power:** hips and chest turn into every strike. Never move only an arm.
- **Uneven spacing:** big gaps between frames in the strike, small gaps in wind-up and recovery. Do not space poses evenly.
- **Face:** focused normally, shouting on impact, in pain when hit.
- **Clean joins:** attacks begin and end very close to the idle pose.

## 6. Animation list and timing

Frame numbers start at 0.

| Animation | Frames | FPS | Loop | Attack start / impact / attack end / recovery start | What must read |
|---|---|---|---|---|---|
| `idle` | 12 | 12 | yes | | Breathing, slow weight shift |
| `idle_combat` | 10 | 15 | yes | | Lower, tighter guard, light bounce |
| `walk_forward` | 12 | 14 | yes | | Heel contact, toe push-off, guard up |
| `walk_backward` | 12 | 13 | yes | | Cautious, weight back |
| `run` | 10 | 18 | yes | | Strong forward lean, long stride |
| `jump_start` | 4 | 16 | no | | Deep crouch, then full stretch |
| `jump_air` | 8 | 12 | hold last | | Knees tuck, then reach for the ground |
| `landing` | 5 | 16 | no | ground contact 0 | Heavy squash, then rise |
| `crouch` | 5 | 16 | hold last | | Low guard |
| `dash` | 7 | 18 | no | | Low lunge |
| `attack_light` | 8 | 18 | no | 2 / 3 / 4 / 5 | Snappy lead jab |
| `attack_combo_02` | 10 | 18 | no | 3 / 4 / 5 / 6 | Rear cross with full body turn |
| `attack_combo_03` | 13 | 18 | no | 4 / 5 / 7 / 8 | Knee lift into a front kick |
| `attack_heavy` | 17 | 18 | no | 8 / 9 / 10 / 13 | Both arms overhead, then a ground slam |
| `uppercut` | 13 | 18 | no | 4 / 5 / 7 / 8 | Deep crouch, then an explosive rise |
| `special_attack` | 18 | 18 | no | 9 / release 10 / 11 / 13 | Charge from frame 2, two-hand thrust |
| `ultimate_attack` | 28 | 18 | no | 18 / 19 / 21 / 23 | Charge 4, roar 9, leap 14, huge slam |
| `block` | 5 | 18 | hold last | guard active 2 | Arms close in front of the face |
| `block_reaction` | 6 | 18 | no | impact 0 | Short push back, guard holds |
| `hit_reaction` | 8 | 16 | no | peak 1 | Head snaps first, body follows |
| `heavy_hit` | 10 | 16 | no | peak 2 | Folds forward, then staggers back |
| `knockback` | 9 | 16 | no | launch 0 | Slides back, digs in |
| `knockdown` | 12 | 16 | hold last | ground contact 6 | Airborne, hits the floor, small bounce |
| `get_up` | 12 | 15 | no | | Props on an arm, kneels, stands |
| `victory` | 16 | 14 | no | | Gathers, then raises both arms |
| `defeat` | 12 | 12 | hold last | | Drops to one knee, head down |
| `death` | 18 | 12 | hold last | ground contact 12 | Staggers, falls, goes still |

Only connect animations my game has a state for. Build the others if the art allows, leave them unconnected, and list them. Do not add new moves or buttons.

If my character attacks with a weapon, keep the timing and body mechanics but adapt the arms so each move suits that weapon.

### Fitting my game's timing
Do not change how long my attacks last or when they hit. Adjust the animation instead:
- Line up the animation's **impact frame** with the moment my game registers the hit.
- Scale the frames before impact and the frames after impact separately.
- If my attack is very short, remove wind-up or recovery frames first. Keep the impact pose.

## 7. Effects

Use the ten sheets in `effects/`. Read frame size, columns and origin from `vfx.json`. Keep effects separate from character frames.

**Scale:** `my character's on-screen height / 339 x the factor below`. **H** means my character's on-screen standing height.

| Trigger | Effect | Position | Factor |
|---|---|---|---|
| Light attack impact | `punch_burst` | At the striking hand | 0.7 |
| Combo 2 and 3 impact | `punch_burst` | At the striking hand or foot | 1.0 |
| Uppercut `attack_start` | `trail_uppercut` | Attacker's ground point | 1.0 |
| Heavy or ultimate `attack_start` | `trail_heavy` | Attacker's ground point | 1.0 |
| Confirmed light hit | `impact_small` | On the victim, about 0.46 H up | 1.05 |
| Confirmed heavy hit | `impact_heavy` | On the victim, about 0.46 H up | 1.1 |
| Blocked hit | `block_sparks` | In front of the guard | 1.1 |
| Heavy slam impact | `ground_burst` + `dust` | On the ground under the fists | 1.05 / 1.25 |
| Landing, knockdown contact | `dust` | On the ground | 1.05 |
| Special `charge_start` | `charge_aura` (loops) | At the charging hand | 1.05 |
| Special release | `meteor_projectile` (loops) + `punch_burst` | About 0.5 H forward, 0.5 H up | 1.1 |
| Ultimate roar | `impact_heavy` | Behind the chest | 1.5 |
| Ultimate slam | `ground_burst` + `impact_heavy` + `dust` | On the ground under the fists | 1.45 / 1.8 / 2.2 |

- Use `meteor_projectile` only if my game already has a projectile. My game controls its movement and collision.
- **The two trails follow the reference fighter's arm path.** If my character's reach or weapon differs, redraw them along the real path of my character's hand or blade tip. The `slash()` function in `reference-rig.js` shows how.
- The effects are orange fire. If that clashes with my character's existing colours or powers, recolour the **effects** to match and show me both versions. Never recolour the character.
- Mirror effects with the attacker. Use normal blending.
- Remove one-shot effects when they finish. Remove looping effects when the move ends **or is interrupted**.
- Reuse effect sprites from a pool.

## 8. Impact feel

Starting values. Put them in one config file.

| Hit | Hit-stop | Screen shake | Victim plays |
|---|---|---|---|
| Light | 0.06 s | 5 px | `hit_reaction` |
| Combo 2 | 0.08 s | 7 px | `hit_reaction` |
| Combo 3 | 0.11 s | 10 px | `heavy_hit` |
| Uppercut | 0.13 s | 12 px | `knockdown` |
| Heavy slam | 0.14 s | 13 px | `knockdown` |
| Special | 0.10 s | 9 px | `knockback` |
| Ultimate | 0.20 s | 26 px | `knockdown` |
| Blocked | 0.05 s | none | `block_reaction` |

- Shake values are the total range on a 640 px high stage. Scale them to mine and fade to nothing in about 0.3 s.
- The victim's reaction must follow the state my game already gives. Do not turn a normal hit into a knockdown if my rules do not.
- **Hit-stop is visual only.** Pause the two fighters' animations. Do not pause the scene, physics, timers, input, server simulation or network updates. Afterwards, catch up smoothly so the sprite and game state agree.
- Respect the player's reduced-motion setting: turn off shake.

## 9. Structure: `packages/characters`

Create one workspace package that holds all characters. `apps/game` imports from it and keeps no character art or animation data of its own.

Suggested layout. Adapt names and file types to the repo:

```
packages/characters/
  package.json
  README.md                  how to add a character
  src/
    index.ts                 the only public entry point
    registry.ts              every character, looked up by id
    types.ts                 CharacterDefinition, AnimationDefinition, EffectDefinition
    shared/
      motion/                reference poses and retargeting, used by all characters
      effects/               shared effect data and spritesheets
      impact.ts              hit-stop and shake values
    characters/
      <character-id>/
        index.ts             this character's definition
        animations.ts        frames, FPS, loops, events
        assets/              this character's spritesheets
  scripts/                   build script that bakes the spritesheets
  source/                    original art and rig files, not shipped to the browser
```

### What goes where

| `packages/characters` | `apps/game` |
|---|---|
| Character art, spritesheets, rigs | Scenes, input, UI, networking |
| Animation data and event frames | Table mapping game states to animation names |
| Effect sheets and effect data | Animation controller and effects manager (Phaser code) |
| Types and the character registry | Hit detection, damage and movement |

### Package rules
- Set it up like the other packages in the repo: same scope and naming, TypeScript config, lint and build setup. Add it to `apps/game` as a workspace dependency.
- **Dependencies go one way:** `apps/game` imports `packages/characters`, never the reverse.
- Keep the package free of React, Phaser, networking and game rules. It exports data, types and asset URLs only.
- `apps/game` imports only from the package's public entry point, never from its inner files.
- Make the asset URLs work in both development and the production build. Check how the repo's bundler handles assets inside a workspace package.
- Load only the characters in the current match, not the whole roster.
- **Move, do not copy.** Move each existing character's art and data into the package, update the imports, then remove the old files once nothing uses them. Use `git mv` to keep history.
- Keep existing character ids unchanged, because saved data and the server may use them.
- Adding a character later should need only a new folder and one registry entry, with no change to scenes.

### Example of use in `apps/game`
Names are illustrative:

```ts
import { getCharacter } from '@my-scope/characters';

const character = getCharacter(player.characterId);
for (const [name, animation] of Object.entries(character.animations)) {
  this.load.spritesheet(`${character.id}:${name}`, animation.url, {
    frameWidth: animation.frameWidth,
    frameHeight: animation.frameHeight,
  });
}
```

Prefix texture and animation keys with the character id, so two characters never overwrite each other.

### Presentation only
The animation controller reads game state, plays animations and emits visual events. It never changes game state. Both players use the same system. An online opponent must animate from synced state alone, with no extra network messages.

### If the game uses Phaser
- Load the sheets with `load.spritesheet`, using each entry's `frameWidth` and `frameHeight`.
- Set the sprite origin to `originX / frameWidth, originY / frameHeight`. With `setFlipX(true)`, use `1 - originX / frameWidth` for x.
- For event frames, compare against the sheet's zero-based frame number, not `AnimationFrame.index`, which starts at 1.
- An event on frame 0 must fire when the animation starts.
- After a slow frame, fire every event that was passed, once each and in order.
- An interrupted attack must not fire its remaining events.

## 10. Order of work

**Phase 1: test, then stop**
1. Do the inspection in section 3.
2. Create `packages/characters` and connect it to `apps/game`.
3. Move **one** character into it: the default or most-used one. Build its `idle`, `walk_forward`, `attack_light` and `hit_reaction`.
4. Add `punch_burst`, `impact_small`, hit-stop and shake.
5. Show me a sheet of the frames beside my original character, and how to run it.
6. **Stop and wait for my approval.**

**Phase 2:** the same character's other attacks and their effects.

**Phase 3:** its movement, block, heavy hit, knockback, knockdown and get up, then victory, defeat and death.

**Phase 4:** every other character, one at a time, reusing the shared motion and effects. Show me each one before you start the next.

**Phase 5:** remove unused old files, then check performance.

## 11. Check before you say it is done

**Character**
- [ ] Looks the same as my original in every frame: face, clothes, colours, proportions, weapon
- [ ] No gaps, detached limbs, cropped parts or stray background pixels
- [ ] Nothing from the reference fighter's design appears

**Motion**
- [ ] Loops have no visible jump between the last and first frame
- [ ] Feet do not slide while walking at my game's current speed, or sink into the ground
- [ ] Each impact pose lines up with the moment the hit registers
- [ ] Left-facing and right-facing fighters both stand in the correct place

**Package**
- [ ] Every character lives in `packages/characters`, with no duplicate art left in `apps/game`
- [ ] The package imports nothing from `apps/`, React or Phaser
- [ ] Character ids are unchanged
- [ ] Development and production builds both load every sheet, with no missing files
- [ ] Shared motion, effects and impact values exist once, not once per character

**Game**
- [ ] Controls, damage, hit timing, speeds and network messages are unchanged. Confirm this from the diff
- [ ] Interrupted attacks leave no effects behind
- [ ] Both online clients show the correct animations
- [ ] Existing tests, type checks and lint pass
- [ ] Frame rate stays steady with both fighters and effects on screen

Look at the rendered frames yourself. Do not judge the animation from code alone.

**Report at the end:** what you changed, which files, which animations are finished, which are missing and why, and anything you could not test. Do not call an animation finished if it is a placeholder or a single moving image.
