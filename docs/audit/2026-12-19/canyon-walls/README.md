# The canyon walls (floor 8, Echo Canyon; floor 7, the Ledge Road)

His words, typed to the main chat on 18 Dec 2026 at about 23:30 Eastern: “The collision on canyon walls is bad”.

Branch `fix/canyon-walls`, from `main` at 0a446b77.

## What was wrong

Floors 7 and 8 are drawn by the outdoor painter (`src/art/terrain.ts`). It blurs the walkable tiles into a smooth field and paints floor wherever that field is above a wandering threshold, so the foot of the rock is a round, ragged line drawn over the tiles. The hero, though, was held off by the tiles themselves (`godot/scripts/floor_map.gd` `fits`), in three ways:

- **His body was blocked as a square.** Every tile its bounding square touched counted, so at a corner of the rock he stopped up to 0.42 of a tile away along the diagonal, against nothing.
- **Outward corners blocked square.** A whole tile of rock blocked with its square corners, where the painter rounds them off.
- **Half-tile runs blocked as teeth.** A straight wall built from alternating half tiles (cut corner to corner) blocked as a sawtooth, while the painter smooths it into a straight line. The teeth stood up to a tile out in front of the painted rock, and his body caught in the notches between them.

So he bumped into open ground beside the walls, and, sliding along a wall with the stick held into it, he stuttered and stopped dead at every step of the tiles.

## 1a. The wall he sees against the wall that stops him

**How it was measured:**
- **The painted edge:** `tools/canyon_walls.ts` uses the painter's own `terrainOf` and `ground` with the floor's own look (`CANYON_LOOK` with its strongholds' carved doors; the Ledge Road's look).
- **The blocking edge:** the game's own `fits` for his body (radius 0.3), ported line for line. On 105,000 places of floor8v3 it agrees with the game's own `fits`, place for place, before and after the mend (`check_canyon_walls.gd --grid`, 0 differ).
- **Sampling:** every tenth of a tile, over each laying the game plays (floor8v3 and its _n1 to _n3; floor7v3 and its _n1 to _n3).
- **The gap:** for each place on the edge of where his middle may go, the distance to the painted rock less his radius. So 0 means his body touches the painted foot of the rock.
- **Left out:** places beside a prop, or beside a floor tile no one may stand on because something stands there (the stairs he arrives by, a stronghold's hall), are measured apart.

| Laying | Edge, tiles | Stopped short over 1/3 tile (share of the edge): before → after | Such stretches: before → after | Worst stop short, tiles: before → after | Body over painted rock, worst | 95% of the edge within |
|---|---|---|---|---|---|---|
| floor8v3 | 1136 | 14.5% → 3.2% | 277 → 75 | 1.00 → 0.70 | 0.2 → 0.2 | 0.52 → 0.30 |
| floor8v3_n1 | 1148 | 14.5% → 2.7% | 317 → 58 | 0.96 → 0.62 | 0.2 → 0.2 | 0.51 → 0.30 |
| floor8v3_n2 | 1107 | 14.3% → 3.1% | 271 → 74 | 1.00 → 0.69 | 0.2 → 0.2 | 0.52 → 0.30 |
| floor8v3_n3 | 1136 | 14.9% → 3.1% | 294 → 73 | 0.92 → 0.56 | 0.2 → 0.2 | 0.52 → 0.30 |
| floor7v3 | 1088 | 19.3% → 5.9% | 300 → 101 | 1.06 → 0.76 (lone half tiles aside; with them 3.10 → 2.93) | 0.2 → 0.2 | 0.60 → 0.37 |
| floor7v3_n1 | 1154 | 18.1% → 5.0% | 300 → 89 | 1.19 → 0.92 (with them 3.00 → 2.75) | 0.2 → 0.2 | 0.60 → 0.34 |
| floor7v3_n2 | 1068 | 17.7% → 4.5% | 291 → 74 | 0.91 → 0.60 (with them 3.95 → 4.03) | 0.2 → 0.2 | 0.59 → 0.33 |
| floor7v3_n3 | 1105 | 17.0% → 4.6% | 284 → 83 | 0.95 → 0.61 (with them 2.25 → 1.92) | 0.2 → 0.2 | 0.59 → 0.33 |

- **Never into the rock:** nowhere, before or after, does his body stand more than 0.2 of a tile over the painted rock. The fault was always the other way: stopped short in open ground.
- **Pictures:**
  - `from_above_floor8v3.png`, `from_above_floor7v3.png`: a stretch of each from above, before and after. Sand is painted floor, dark is painted rock. The line is where his middle may go: green where he touches the rock within a third of a tile, blue where he is stopped short.
  - `floor8v3_worst_places_before_after.png`: the five worst places of floor8v3 in the game itself, at the phone's size, the hero pushed into the wall.
- **The old layings:** floor8, floor8v2, floor7 and floor7v2 measure the same as the v3 layings (12.8% to 16.3% of the edge stopped short, worst 0.80 to 1.00). The game no longer lays them, and they were not run along.

## 1b. Moving along the walls

**How it was run:**
- **The check:** `godot/scripts/check_canyon_walls.gd` lays the laying, its monsters taken off. From one place on the wall in every block of 4 by 4 tiles the edge passes through, taking every third such place, the hero runs along the wall both ways.
- **The stick:** held 30, 45 and 60 degrees into the wall, set exactly as the phone's stick sets it (`touch.gd`: `auto_dir`, his way on the screen), for up to 3 seconds or 7 tiles. The wall's line is felt again every frame.
- **A snag:** a frame in which he went the stick's way less than a quarter of what was open to him. "Open to him" is the best of the ways within 80 degrees of the stick's that his body fits a step on. So a corner that closes in front of the stick is not a snag; a real body stops there too. Snags in a row count as one; one of 3 frames or more is a dead stop.

| Laying | Runs | Snags: before → after | Dead stops: before → after | Frames slowed: before → after |
|---|---|---|---|---|
| floor8v3 | 678 | 1411 → 1 | 416 → 0 | 24928 of 56555 (44%) → 1 of 48024 |
| floor7v3 | 606 | 1135 → 7 | 434 → 0 | 25922 of 52035 (50%) → 8 of 44976 |
| floor8v3_n1 | 678 | 1382 → 0 | 502 → 0 | 29114 of 57586 (51%) → 0 of 48596 |
| all three | 1962 | 3928 → 8 | 1352 → 0 | |

- **Where the snags were:** `snags_floor8v3_before_after.png` and `snags_floor7v3_before_after.png` show the whole floor from above, every snag marked (pink a dead stop, yellow a stutter), before and after. Every snag's place and frames are in `snags_<laying>_<before|after>.json`.
- **What is left after:** floor7v3's 7 snags are 1- and 2-frame stutters at two places: (230.3, 69.8), and (391.2, 131.7) at the floor's far edge.
- **The film:** `film_floor8v3_slide_before_after.gif` is the hero near where he arrives on floor 8 (from 242.7, 222.1), the stick held 45 degrees into the wall, at the phone's own size.
  - Before: 55 of 91 frames held, ending in a dead stop at (245.6, 224.3).
  - After: he goes 7 tiles along the wall in 61 frames, with no snag.

## 1c. The rest

- **Monsters in rock:** none. Every monster's starting place on floor8v3 (202), floor8v3_n1 (216) and floor7v3 (281) fits its body (up to 0.42), before and after.
- **Ways that look wide enough and are not:** what stopped him short is listed in 1a. Nowhere is a way blocked that looks open: the widest stop is a tile, at the lone half tiles below.
- **Shots:** they fly by the same `fits` (floor_map.gd `flies` asks it first), so they now pass the rounded corners exactly as he walks. Not measured on their own.
- **The roll, the Lunge, a blink:** these end by the same `fits` and `slide`, so they now end against the rounded rock as he does. Not measured on their own. The level's own check of rolls over the drop is in the section on checks below.
- **The hero hidden behind a wall:** the painter's own rule cuts away the cliffs toward the eye ("nothing it paints stands over the walkable floor", art/terrain.ts), so no painted wall stands over him. Seen in every picture here.
- **Loot and the quest piece:** not looked at in the time.

## 2. The mend (blocking only; nothing painted changes)

It is switched on only on floors 7 and 8: `floor_map.gd` `ROUND_ROCK`, on; `round_rock`, set on a floor of depth 7 or 8 with cut tiles and no heights. `--canyonwalls=0` runs without it.

- **`godot/scripts/floor_map.gd`, `fits` there:**
  - A tile of rock (or of the drop) holds his body off by its own shape: his body as a disc, not as the square of tiles it spans.
  - The wall half of a cut tile does the same.
  - Each corner of the rock that stands out into the floor is rounded 0.5 across. "Stands out" means less than half of a little ring round it is rock. That covers a whole tile's outward corner and each tooth of a run of half tiles.
  - A corner that does not stand out (along a straight run, or an inward corner) is left sharp. His middle can never be set on a tile of rock.
- **`godot/scripts/hero.gd`, `_round_rock`, on those floors:**
  - A step the rock holds to less than 70% of itself the way he goes is tried again, turned 20, 40, 60 and 80 degrees either way and shortened by the turn's cosine.
  - Each try is taken whole where his body fits at its end, and slid otherwise.
  - The try that takes him furthest the stick's way is taken.
  - So he slides on along the rock at the pace the stick asks along it.
- **Tools, for checking only:** `tools/canyon_walls.ts` (the measure) and `godot/scripts/check_canyon_walls.gd` with its line in `main.gd` (the run, the pictures, the film, the grid). Nothing of the game imports them.

## 3. Other levels

Nothing changes off floors 7 and 8: the mend is behind `round_rock`. As asked, 1b was still run, before and after, on 30 places of each:

| Floor | Runs | Snags: before / after | Dead stops: before / after | Frames: before / after |
|---|---|---|---|---|
| floor 9 (outdoor) | 180 | 301 / 301 | 114 / 114 | 15139 / 15139 |
| floor 1 (indoor, floor1v4) | 180 | 272 / 272 | 73 / 73 | 14448 / 14448 |

The same to the frame. Both floors have snags of their own: the square body at the tiles' corners is everywhere. They are not touched here, as they were not asked about.

**The level's own checks of walls:**
- **Run:** the shots over the gaps (`--only=shootover --cls=ranger`, which plays floor 7 and floor 10: rolls over the drop, arrows over the drop and over a real wall of rock), with the mend on: SHOOTOVER DONE 35/35.
- **Not run:** floor 10's walkways check (`f10walk`). Floor 10 is not touched.

## Still not right

- **Lone half tiles on floor 7:**
  - A few half tiles stand alone in open ground, with no rock round them: 6 on floor7v3, 1 on _n1, 4 on _n2, 8 on _n3, and 1 on floor8v3_n2.
  - The painter does not paint them, so each is an invisible bump up to 4 tiles across. `floor7v3_lone_half_tile.png` shows the hero beside one, at (158, 127).
  - Several lie by the lookouts, where the lookouts' dressing stands (the stones and rails drawn from the look, LOOKOUT_ART), so they may be holding him off things that are drawn there.
  - Not changed: to take them out without walking him through a drawn stone needs each one looked at.
- **Walls toward the eye:** along the near walls (toward the eye) the painted lip still stands 0.3 to 0.7 of a tile past where he stops, in the band of the near wall's shadow (the worst-places picture, w3 and w5). The blocking cannot follow the painted line closer without being made from the painting itself, a field baked per laying. That would be a rebuild of how the outdoor floors block, not a mend.
- **The other outdoor floors:** floors 6, 9 and 10 are painted by the same painter, so they likely have the same squares and teeth. Not touched, as they were not asked about.
- **The old browser game:** the TypeScript game's own `game.ts` `free` and `slide` (it shares the same rules) are not changed. The game played is the Godot one.
