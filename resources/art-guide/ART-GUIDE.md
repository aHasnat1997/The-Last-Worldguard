# How to make a character for The Last Worldguard

This guide is for the person who makes the art. You need no code. You deliver pictures and a short text file. Claude, the coding assistant of this project, turns them into a playable character.

## What to deliver

| | What | Needed? |
| --- | --- | --- |
| 1 | **Design**: the whole hero in one picture | Yes |
| 2 | **Parts**: the same hero cut into pieces | Yes |
| 3 | **Notes**: joints, loose parts, weapon (`character.txt`) | Yes |
| 4 | **Animation**: key poses for moves that should be special | No, the game has a full set |
| 5 | **Effects**: own drawings for hits and powers | No, the game has a set and can recolor it |

If you only have the time for one thing, make the parts as good as possible. They decide how the hero looks in every move.

Put everything in one folder:

```
resources/new-characters/<name>/
├── design.png          the whole hero
├── parts/              one PNG for each part
├── character.txt       the notes from step 3
├── poses/              optional
└── effects/            optional
```

A layered PSD is welcome too, but please export the PNGs as well.

## 1. Design

- **Size:** draw the hero about 2400 pixels tall on a 3000 × 3000 canvas. Use a larger canvas for big wings or long weapons. The game makes it smaller.
- **Background:** transparent. No ground, no shadow, no glow around the hero.
- **Direction:** the hero looks to the **right**, turned a little towards the viewer. The game mirrors the picture for the other side, so avoid letters and numbers on the clothes.
- **Pose:** stand calmly. Arms hang down, a little away from the body. Legs are a little apart. No fighting pose: a bent arm in the drawing makes every other pose harder.
- **Style:** dark ink outlines of about 8 to 10 pixels, flat shadows in two or three tones, muted colors, and one bright accent color. No soft airbrush, no pixel art, no photo textures.
- **Light:** the same direction on every part, from above.
- **Shape:** the hero is small on a phone. The outline alone should show who it is.

Get the design approved before you cut it into parts. Changes are cheap now and expensive later.

## 2. Parts

The game moves a hero like a paper puppet. Each part is its own picture and turns around a joint.

![A hero with joints, and the same hero as separate parts](parts-example.png)

### The list

"Front" is the side nearer the opponent, so the right side of your picture. "Back" is the other side.

| Part | File name | Turns around |
| --- | --- | --- |
| Head with neck and hair | `head` | neck |
| Body from shoulders to waist | `body` | waist |
| Upper arms | `front-upper-arm`, `back-upper-arm` | shoulder |
| Forearms with hands | `front-forearm`, `back-forearm` | elbow |
| Thighs | `front-thigh`, `back-thigh` | hip |
| Shins | `front-shin`, `back-shin` | knee |
| Feet | `front-foot`, `back-foot` | ankle |
| Weapon | `weapon` | hand |
| Each loose piece: cape, skirt, long hair, wings, chain | `cape`, `skirt`, `hair` … | where it is sewn on |

A hero without legs, who floats, needs a `gown` instead of thighs, shins and feet.

### Six rules

1. **Same canvas for every part.** Export each part on the full canvas, at the place where it sits in the design. Do not crop and do not move it. All PNGs on top of each other must give the design again.
2. **Number the files from back to front:** `01-front-foot.png`, `02-front-shin.png` … The highest number lies on top.
3. **Overlap at every joint.** Let a part go on under its neighbor and end round, like a finger. The round end is as wide as the limb. Without it, a hole opens when the limb bends.
4. **Draw what is hidden.** Finish the chest behind the arm, the thigh behind the skirt, and the neck under the chin. All of it will show in some move.
5. **Nothing foreign on a part.** No piece of a sleeve on the chest, no skirt on the leg, no scraps at the edge. Close the ink outline on every side that can show.
6. **The weapon is complete.** Draw the whole handle, also under the fingers. The fist belongs to the forearm and lies over the handle.

### Check it yourself

Turn each part by 45 degrees around its joint in your drawing program. If you see a gap, a straight cut or a foreign scrap, the players will see it too.

## 3. Notes: `character.txt`

Copy this and fill it in. Measure positions in pixels from the top left corner of the canvas.

```
Name:
Replaces this hero, or is new:
Planet and element:
Who is this? (two sentences: strong, quick, proud, sad ...)

Ground line (y):
Joints (x, y):
  neck:
  waist:
  front shoulder:        back shoulder:
  front elbow:           back elbow:
  front hip:             back hip:
  front knee:            back knee:
  front ankle:           back ankle:
  hand on the weapon:
  end of the weapon that strikes:

Weapon: (none, sword, staff, spear ...) held in the front hand
Loose parts, and what they are made of:
  (cloth, cape, hair, wing, stiff crest, chain or smoke)
Effect colors: dark edge #______, main #______, bright middle #______
Artist, and the license of the art:
```

Joints may also be red dots in a separate picture, `joints.png`, on the same canvas.

## 4. Animation (optional)

Every hero gets the shared movements, fitted to their own body. Draw poses only for what should be special, for example the victory or a power.

**You do not draw every frame.** Draw the important poses, and the game fills in the rest at 60 pictures per second. Stick figures are enough. A short video or GIF of the movement also works.

An attack needs four poses:

1. **Wind-up:** the body goes the *opposite* way first.
2. **Hit:** the longest, clearest pose. It must be readable as a black shape.
3. **Follow-through:** the weapon goes a little too far.
4. **Back to standing.**

Name them after the move: `heavy-punch-1-windup.png`, `heavy-punch-2-hit.png` …

### Moves you can design

The rules of the fight set these times, and the art has to follow them. They are in seconds. Quick heroes are a little faster and heavy ones a little slower.

| Move | Hit comes after | Whole move | Where it hits |
| --- | --- | --- | --- |
| Light punch | 0.08 | 0.30 | chest |
| Heavy punch | 0.17 | 0.53 | chest |
| Light kick | 0.12 | 0.37 | belly |
| Heavy kick | 0.20 | 0.60 | head |
| Uppercut | 0.15 | 0.62 | upwards |
| Low punch | 0.08 | 0.30 | belly |
| Low kick | 0.10 | 0.35 | feet |
| Sweep | 0.18 | 0.65 | feet, wide |
| Jumping punch | 0.08 | 0.45 | downwards |
| Jumping kick | 0.12 | 0.52 | downwards |
| Falling slam | 0.12 | 0.52 | downwards |
| Throw | 0.08 | 0.53 | close |
| Power 1, a shot | 0.20 to 0.28 | 0.60 to 0.73 | far |
| Power 2, a rush | 0.15 to 0.23 | 0.65 to 0.88 | moves forwards |
| Power 3, rising | 0.08 to 0.22 | 0.83 to 0.93 | upwards |
| Super | 0.40 to 0.47, after a pause of 0.57 | 1.30 to 1.77 | the big moment |

Other states you can design: standing, walking forwards and backwards, dash, dash back, crouch, jump, landing, guard, guard while crouching, light hit, heavy hit, strong hit, hit while crouching, fall, getting up, knockout, victory, and "time is up".

Standing and walking repeat forever, so the last pose has to lead back to the first.

**Please ask first** before you draw full frame-by-frame animation or make a rig in Spine or DragonBones. The game cannot play these today.

## 5. Effects (optional)

The simplest way: choose three colors in `character.txt`. The game repaints all shared effects with them.

For your own effects, draw a sheet:

| Effect | One frame (pixels) | Frames | Repeats | Fixed point in the frame |
| --- | --- | --- | --- | --- |
| Punch burst | 342 × 342 | 5 | no | 220, 171 |
| Small hit | 256 × 256 | 5 | no | the middle |
| Heavy hit | 428 × 428 | 6 | no | the middle |
| Guard sparks | 256 × 256 | 4 | no | the middle |
| Gathering power | 256 × 256 | 8 | yes | the middle |
| Flying shot | 342 × 342 | 8 | yes | 240, 171 |
| Burst from the ground | 512 × 512 | 9 | no | 256, 427, on the ground |
| Dust | 342 × 342 | 8 | no | 171, 293, on the ground |

- **Layout:** rows from left to right, at most five frames in a row, no space between frames. Single numbered PNGs are fine too.
- **Scale:** draw for a fighter who is 339 pixels tall. The game makes effects larger for taller heroes. You may draw everything at double size, as long as you say so.
- **Fixed point:** it stays at the same place in every frame. It is where the fist or the ground is.
- **Direction:** to the right.
- **Rhythm:** the first frame is already big and bright. Then it breaks up and becomes thin. It never fades like fog.
- **Style:** hard shapes with an outline, like the hero. No blur.
- **Colors:** for an effect the game can repaint, use dark red `#8F1F14`, orange `#FF7A1C` and cream `#FFF0B8`. Gray smoke and stones keep their color. If the effect should keep your own colors, write that in the notes.

## 6. If you use an AI picture tool

These tools give you one flat picture, not parts. That is fine for step 1. The parts still have to be cut and their hidden areas painted by hand. Start with something like this:

> Full body character for a 2D fighting game, [who it is, clothes, weapon], standing calmly, facing right in three-quarter view, arms hanging down away from the body, legs slightly apart, whole figure visible, dark ink outlines, flat cel shading with two tones, muted colors with one [color] accent, plain light gray background, no shadow, no text

Then ask for the same hero without the weapon, and for the weapon alone. That makes cutting much easier.

## 7. Rights

Deliver only art that you made, or that you may use in a game that is sold. Write the artist and the license into `character.txt`. Do not copy heroes from films, comics or other games, also not with other colors.

## Before you hand it over

- [ ] All parts on top of each other give the design again.
- [ ] Every part has its full canvas and a transparent background.
- [ ] Every joint has a round overlap, and the 45 degree test shows no gap.
- [ ] Hidden areas are drawn. No scraps of other parts are left.
- [ ] The weapon has its whole handle.
- [ ] `character.txt` is filled in, with the joints, the ground line and the license.

## What happens next

Tell Claude: *"The art for `<name>` is in `resources/new-characters/<name>`. Follow the art guide and make the hero playable."*

Claude then checks the parts and says what has to be redrawn, builds the puppet, fits the animations and effects, and shows a preview before anything replaces a hero. A completely new hero also needs decisions about name, planet, powers and strength. A new look for one of the ten heroes does not.
