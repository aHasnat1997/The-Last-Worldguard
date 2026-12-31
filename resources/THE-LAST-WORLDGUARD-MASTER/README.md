# THE LAST WORLDGUARD — MASTER ASSET PACK

Everything in one place. 1v1 planet-avatar fighting game: planets stake
resources, avatars fight 2 rounds home/away, winner takes the stake.

## Folder structure

- `01_Design_Docs/` — art production plan, legendary redesign bible,
  10 legendary character designs, fight keyframes.
- `02_Characters/` — one folder per Worldguard (01 Orun … 10 Sister Vesper):
  - `design.webp` — approved legendary design
  - `game_asset/` — 42 animation clips, sprite sheet per clip,
    animations.json (anchor/fps), README, previews.
    Orun 136 drawn frames, others 128 each. Transparent 768x640 frames.
  - `drawn_frames_and_sheets/` — every hand-drawn sheet + extracted
    transparent frames (frames-full/), audit 0 cut.
  - `winning_celebration/` — 8-frame heroic victory move, sprite sheet,
    celebration GIF (dark bg, depth blur, vibrant character).
  - `signature_vfx/` — 8 signature effects: projectile, impact,
    weapon trail, aura, ground eruption, spirit wave, ring, ultimate.
- `03_Battlegrounds/` — `original/` 10 home arenas 1920x1080;
  `readable_dark/` darkened/blurred versions for character readability.
- `04_Effects/` — shared effects pack (32 frames, 11 clips, recolorable),
  drawn sheets for shared/character/celebration effects.
- `05_UI_Prototype/` — playable HTML UI: Title, Select, Stake, VS,
  Fight, Victory, Planet. Open index.html.
- `06_Rig_Prototypes/` — paper-puppet rig proofs (shaman-01, orun-01:
  numbered parts, rig.json, character.txt, effects).
- `07_Previews_GIFs_Sheets/` — all preview GIFs and contact sheets:
  all-moves, batch, dodge, fight, celebration, battleground, VFX sheets.
- `08_Tools/` — builder/extractor scripts used to produce the pack.
- `09_Promo_Cards_Poster/` — 10 character cards (1200x1600, stats are a
  design proposal), all-10 cards sheet, and the all-10 roster poster.
  Added 31 Dec 2026; these were made after the first master zip.

## Roster
1 Orun (Verdara) · 2 Chhaya (Noctis) · 3 Kankal (Kharun) ·
4 Raktima (Raktis) · 5 Himani (Himara) · 6 Timir (Umbra) ·
7 Aurelia (Celestia) · 8 Kallista (Vajra) · 9 Gorath (Agnis) ·
10 Sister Vesper (Sanctum)

## Notes
- Frame anchor (384,576) characters / (384,320) effects, facing right.
- Honest fps: drawn frames on a timeline with holds, not unique 120fps.
- Nested per-character FINAL zips are NOT duplicated inside this master;
  their full contents are here in organized folders.
