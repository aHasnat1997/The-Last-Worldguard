# Character 2 — KANKAL, King of the Buried Sun (full game asset)
The Last Worldguard. Hand-drawn frames, transparent PNG, full character in every frame, no cut edges (audited: 0 cut frames of 128).

## Contents
- design.webp — legendary design
- clips/<move>/ — individual transparent frames per animation (42 clips, 128 drawn frames)
- sheets/<move>.png — sprite sheet per clip (768x640 per frame)
- animations.json — clip list, frame counts, loop flags, anchor
- previews/ — all-moves left-to-right GIFs (smooth + slow), batch GIFs, dodge, new moves

## Use in game
Frame size 768x640, anchor (384,576) feet center, facing right (flip X for left).
Run the game at 120fps; advance drawn frames every 2-6 ticks by move speed,
hold impact frames longer. Idle/walk/run/charge/dizzy loop. Effect color ember orange #FF7A1C.

## Clips
- idle: 3 frames
- walk: 2 frames
- walk_back: 1 frames
- run: 1 frames
- dash: 2 frames
- backdash: 1 frames
- dodge: 8 frames
- crouch: 1 frames
- block: 2 frames
- jump: 4 frames
- punch: 8 frames
- heavy_punch: 8 frames
- kick: 8 frames
- flying_kick: 8 frames
- combo: 6 frames
- normal_power: 3 frames
- super_power: 6 frames
- uppercut: 1 frames
- sweep: 1 frames
- air_punch: 1 frames
- air_kick: 1 frames
- dive: 1 frames
- throw: 2 frames
- taunt: 1 frames
- hit: 3 frames
- launched_fall: 3 frames
- knockdown: 1 frames
- getup: 1 frames
- dizzy: 1 frames
- guard_break: 1 frames
- charge: 1 frames
- intro: 1 frames
- death: 2 frames
- win: 2 frames
- ground_slam: 4 frames
- tornado_kick: 4 frames
- spirit_summon: 4 frames
- heal: 4 frames
- rage: 4 frames
- ultimate: 4 frames
- shoulder_charge: 4 frames
- elbow_back_kick: 4 frames