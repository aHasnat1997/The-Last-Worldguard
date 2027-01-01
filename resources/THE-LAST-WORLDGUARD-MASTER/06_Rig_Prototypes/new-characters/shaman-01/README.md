# Character 01 — Shaman (name TBD)

First vertical slice for **The Last Worldguard**, built 30 Dec 2026.
Detailed rig as requested: every element moves — headdress feathers (2
groups), mask tassels (2), loincloth (3-segment cloth chain), side skirts
(2), belt sash + stone plate, armband, forearm wraps, ankle wraps, staff,
orb glow and eye glow are separate parts, most on spring secondary motion.

## Open the preview

Open `preview.html` in a browser (keep it next to the `parts/` folder).
Buttons play Idle, Walk, Dash, Guard, Light, Heavy slam, Launcher, Hit,
KO, Victory and the full **Clash Combo** (dash → light → launcher → air
chase → slam) against a training dummy, with hitstop, slash arcs, dust
and screen shake. Tick *Show skeleton* to see all 33 pivots and bones;
drag *Explode parts* to pull the rig apart piece by piece.

## Contents

- `design.png` — neutral pose, transparent, 1024×1536, facing right
- `parts/` — 33 numbered PNGs, back-to-front, all on the same full canvas;
  stacking them in order reproduces the design (97.3% pixel coverage
  measured; remainder is feather-edge scraps)
- `rig.json` — bone hierarchy, pivots, rotation limits, spring parameters,
  two-bone IK chains, weapon grip/striking points, effect colors
- `character.txt` — art-guide notes: joints, ground line, loose parts
- `animations.json` — 12 clips with guide timings; launcher/air-chase are
  proposed additions for the clash-loop feel
- `effects/` — 9 hard-edged sheets in guide frame sizes (slash arc, punch
  burst, small/heavy hit, guard sparks, gathering power, flying shot,
  ground burst, dust), repaint colors `#8F1F14 / #FF7A1C / #FFF0B8`
- `preview.html` — playable rig test, no build step

## Known v1 limits (fix in polish pass)

- Hidden areas under cloth/armor are approximated, not fully repainted;
  extreme bends can show small gaps at shoulder and hip.
- Front thigh/shin have no painted skin under the loincloth.
- Design is 1024×1536, below the guide's ~2400 px hero height; redraw or
  upscale before final production.
- Name, planet and element still TBD; confirm art rights before release.
