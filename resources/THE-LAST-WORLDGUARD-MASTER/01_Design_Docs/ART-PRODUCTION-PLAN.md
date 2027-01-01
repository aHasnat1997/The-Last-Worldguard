# The Last Worldguard — Art, Rig, Animation & Effects Production Plan

Prepared 30 Dec 2026 from `Story.md`, `ART-GUIDE.md`, `clash_loop.gif`,
`parts-example.png`, and the 10 character references Nexus supplied.

## Verdict

Yes — this can be done here, as art direction + technical art:

1. redesign / clean each hero into the guide's neutral pose,
2. cut the hero into numbered paper-puppet parts on one shared canvas,
3. repaint the hidden areas and round joint overlaps,
4. write `character.txt` with measured joints, ground line and effect colors,
5. build the shared animation set plus each hero's signature moves,
6. build recolorable effects sheets in the guide's exact frame sizes,
7. ship a playable preview so Nexus can judge the feel before the next hero.

What cannot be done honestly in one pass: turning all 10 flat references
straight into production rigs. They are 1035×1200 (the nun is 1024×1024,
front-facing, no transparency), posed with weapons already in hand, and
skirts, capes, wings and chains hide the limbs underneath. Slicing them
as-is would open gaps at every joint — exactly what the guide's 45° test
is meant to catch. Each hero needs a neutral-pose redraw first, then the
cut. That is normal production, not a blocker.

**Recommended order: one hero end-to-end first (vertical slice), prove the
pipeline and the clash feel, then batch the rest with the same template.**

## The clash feel, translated into rules

`clash_loop.gif` is 141 frames at 30 ms (about 4.2 s). Reading it frame by
frame, the feel Nexus wants is:

- **Dash-in, not walk-in.** Fighters cross the screen in a few frames.
- **Crescent smear arcs.** The weapon leaves a big pale arc; the arc, not
  the blade, is what the eye reads.
- **Launcher → air juggle → ground bounce.** One hit lifts, the next
  chases in the air, the body slams down with a dust ring.
- **Hitstop and recoil.** A freeze on contact, then the loser snaps back.
- **Secondary motion.** Cape, hair and cloth lag behind the body.
- **Dust and shockwave rings** on landings and heavy hits, hard-edged,
  never fog.
- **Readable silhouettes** at small size, wide static camera.

Important gap: the guide's shared move list is grounded (punches, kicks,
sweep, throw, powers). It has no launcher, air hit, juggle or ground
bounce. Without those states the game will not feel like the GIF no matter
how good the art is. **Recommendation: add five shared states — launcher,
air-hit, juggle-fall, ground-bounce, tech/get-up — with timings in the
same table style, before animating hero #1.**

Feel is also timing, not only drawings. Every attack keeps the guide's
four beats: wind-up the opposite way, longest clear hit pose, follow-
through too far, snap back. Hitstop (2–4 frames), a small screen shake on
heavy hits, dash afterimages and the smear arc are effects-layer work and
are in scope below.

## Roster audit

| Reference | Read | Rig difficulty | Main fixes before cutting |
| --- | --- | --- | --- |
| `character.png` (hooded nun) | Clean anime style, unlike the ink-painted rest; front-facing, gray background, no weapon, no name | Medium | Redraw in roster style, facing right, transparent, give her a weapon/role and a planet; decide store-rating level of the outfit |
| `chhaya.webp` (shadow reaper) | Floating gown, twin sickles, glowing eyes — strong silhouette | Easy–medium | No legs: use `gown` per guide; robe hem as loose part; both sickles as weapons; eye-glow effect |
| `kankal.webp` (skeleton brute) | Poster hero: skull pauldron, big curved blade, bulky readable shape | Medium–hard | Cape as loose part; armor overlaps at shoulder/hip; blade handle complete under fist |
| `raktima.webp` (red chain fighter) | Blood-red dress + armor, chains in both hands | Hard | Chain needs segment parts or smear poses, not one rigid piece; long hair and torn skirt as loose parts |
| `himani.webp` (red-cross knight) | Name suggests ice, art reads fallen paladin — mismatch | Hard | Rename or recolor to ice; huge pauldron, skirt hides legs (gown or redraw legs); sword grip |
| `timir.webp` (dark caped figure) | **Reads as Spawn** — mask pattern, high collar cape, chains, skull belt | Medium | **Must be redesigned before any commercial use** (guide §7 rights). Keep "darkness avatar" idea, change mask, collar, emblem, chains |
| `figure.webp` (angel) | White wings, halo, faceless hood, long sword | Hard | Each wing 2–3 segment parts; halo separate floating part; gown instead of legs; name/planet needed |
| `figure-3b698b2e.webp` (spear-and-shield woman) | Spartan crest, spear + round shield, back three-quarter pose | Medium | Redraw facing right; shield as second weapon part; crest as stiff loose part; name/planet needed |
| `figure-659834b1.webp` (tribal shaman) | Feather headdress, glowing staff — **this is the hero in `parts-example.png`** | Easiest | Joint map already exists in the example; legs and arms are visible; name/planet needed |
| `figure-a1bd8164.webp` (axe spartan) | Red crest, cloak, big axe; overlaps the spear woman's theme | Medium | Differentiate planet/element from the spear woman, or make one a skin; cloak loose part; name needed |

Story fit: every hero is one planet's Worldguard, so each needs a planet,
an element, a battleground flavor and a stake personality (what their
people are starving for). Names Chhaya (shadow), Kankal (skeleton),
Raktima (blood-red) and Timir (darkness) already point at elements;
Himani (ice) does not match her art yet. The other five need names before
their `character.txt` can be finished.

## Per-hero deliverable (guide format, plus preview)

```
resources/new-characters/<name>/
├── design.png          neutral pose, facing right, transparent, ~2400 px tall
├── parts/              01-… numbered back-to-front, full shared canvas
├── character.txt       joints, ground line, loose parts, effect colors, license
├── poses/              signature-move key poses (wind-up / hit / follow / return)
├── effects/            hero-colored sheets in the guide's frame sizes
└── preview.gif         idle + light + heavy + launcher combo, clash timing
```

Quality gates before a hero is called done:

- [ ] All parts stacked reproduce `design.png` exactly.
- [ ] 45° joint test: no gaps, no straight cuts, no foreign scraps.
- [ ] Hidden areas painted (chest behind arm, thigh under skirt, neck).
- [ ] Weapon handle complete under the fist.
- [ ] Silhouette readable at phone size, in pure black.
- [ ] Combo preview feels like the GIF: dash, smear, hitstop, juggle, dust.

## Animation set (shared, fitted per hero)

Priority 1 — playable: idle, walk forward/back, dash, dash-back, crouch,
jump, land, guard, guard-crouch, light punch/kick, heavy punch/kick,
launcher, air-hit, juggle-fall, ground-bounce, get-up, light/heavy hit
reaction, KO, victory.

Priority 2 — depth: uppercut, low punch/kick, sweep, jumping punch/kick,
falling slam, throw, Power 1 (shot), Power 2 (rush), Power 3 (rising),
Super, time-up.

Timings follow the guide's table (hit frame and total duration per move);
the five new air states get timings in the same style, agreed before
animating.

## Effects set (shared, recolored per hero)

Slash arc / smear crescent, punch burst, small hit, heavy hit, guard
sparks, gathering power, flying shot, ground burst, dust, dash
afterimage, landing ring. Drawn hard-edged with ink outline, first frame
already big and bright, in the guide's repaint colors
(`#8F1F14` / `#FF7A1C` / `#FFF0B8`) so each hero's three effect colors
repaint the whole set. Signature effects (Chhaya's eye-glow, the shaman's
staff orb, Raktima's chain trail) are drawn per hero on top.

## Production order

1. **Vertical slice — tribal shaman** (joint map already exists) *or*
   Kankal if Nexus wants the poster hero first. Full parts, rig notes,
   Priority-1 animation, effects, combo preview.
2. Nexus judges the preview against `clash_loop.gif`. Adjust timing/smear
   once, here, where it is cheap.
3. Batch the remaining heroes with the proven template, easiest first:
   Chhaya → axe spartan → spear woman → Kankal → nun → Himani →
   Raktima → angel. Timir only after his redesign is approved.
4. Roster pass: names, planets, elements, effect colors, battleground
   flavor per hero, tied to the story's stake loop.

## Decisions needed from Nexus

1. First hero: shaman (fastest proof), Kankal (poster), or Chhaya?
2. Air juggle: add the five air states so it truly feels like the GIF?
3. Where does the game live — existing project/engine (Godot, Unity, web)
   that these folders drop into, or a standalone asset pack (zip) for now?
4. Commercial release or prototype? (Decides how urgently Timir is
   redesigned; the guide already says do not ship copied heroes.)
