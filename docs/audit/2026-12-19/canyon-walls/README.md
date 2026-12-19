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

It is switched on only on floors 7 and 8: `floor_map.gd` `ROUND_ROCK`, on; `round_rock`, set on a floor of depth 7 or 8 with cut tiles and no heights. `--canyonwalls=0` runs without it. (Round 1. The second round, below, widens it to floors 6 to 10.)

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

Nothing changes off floors 7 and 8: the mend is behind `round_rock`. (In round 1.) As asked, 1b was still run, before and after, on 30 places of each:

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
- **The other outdoor floors:** floors 6, 9 and 10 are painted by the same painter, so they likely have the same squares and teeth. Not touched, as they were not asked about. (Round 1. The second round, below, widens it to floors 6 to 10.)
- **The old browser game:** the TypeScript game's own `game.ts` `free` and `slide` (it shares the same rules) are not changed. The game played is the Godot one.

# The second round (19 Dec): the lone half tiles, floors 6, 9 and 10, the moves and the monsters

## The lone half tiles

These are tiles cut corner to corner that stand alone in open floor, with no rock round them. There are 24 in all, and each was looked at in the game at the phone's size (`lone_half_tiles_before_after.png`: the 11 places changed, each with the mend off on the left and on on the right, his body pressed toward the spot). Two numbers decide what each is painted as:
- the painted rock's blob that touches the tile (`tools/canyon_walls.ts` paints it as the game does);
- whether that blob joins a wall.

| Laying | Tiles | Painted as | Done |
|---|---|---|---|
| floor7v3 | (179, 115); (158, 127) | nothing | made floor: they block nothing |
| floor7v3 | (231, 85) and (232, 85) | a small round hole, 0.34 across its radius | it blocks as that disc |
| floor7v3 | (185, 110) and (185, 111) | a small round hole, radius 0.28 | it blocks as that disc |
| floor7v3_n1 | (60, 274) | nothing | made floor |
| floor7v3_n2 | (269, 45); (84, 187) | nothing | made floor |
| floor7v3_n2 | (89, 180) and (89, 181) | joined to the wall by the painter | left to the wall's own rounding |
| floor7v3_n3 | (263, 73) and (263, 74) | nothing | made floor |
| floor7v3_n3 | (172, 126) and (172, 127) | a round hole, radius 0.55 | it blocks as that disc |
| floor7v3_n3 | (163, 131) and (164, 131); (75, 176) and (75, 177) | joined to the wall | left to the wall's rounding |
| floor8v3_n2 | (151, 59) | joined to the wall | left to the wall's rounding |
| floor6v3_n2 | (58, 62) | joined to the wall | left to the wall's rounding |
| floor9 | (38, 82) | nothing | made floor |
| floor9_n3 | (36, 91) and (36, 92) | almost nothing (0.02 of a tile) | made floor |

- **Found:** 24. **Mended:** 16, of which 10 made floor and 6 (three pairs) made the small round hole that is drawn.
- **Left:** 8. The painter joins them to a wall, so they are no lone bump.
- **Where:** in the blocking (`floor_map.gd` LONE, a table by laying), not in the levels' data. It is the smaller change, and it leaves every level's own files as they are.
- **Proof:** on floors 7 and 8 no stretch now stops him short by more than a tile. The worst is 0.92 (floor7v3_n1), where it was 4.03.

## Floors 6, 9 and 10: the same mend

They are painted by the same painter, and they had the same fault (painted round, blocked square), so they now have the same mend (`floor_map.gd` ROUND_ROCK_FLOORS: 6 to 10). `--canyonwalls=0` turns it off on all five.

**1a, stopped short:**

| Laying | Edge, tiles | Stopped short over 1/3 tile: before → after | Stretches: before → after | Worst, tiles: before → after | Body over painted rock, worst: before → after |
|---|---|---|---|---|---|
| floor6v3 | 756 | 14.8% → 3.7% | 179 → 63 | 0.95 → 0.62 | 0.2 → 0.2 |
| floor6v3_n1 | 736 | 16.1% → 3.8% | 184 → 58 | 0.95 → 0.62 | 0.4 → 0.4 |
| floor6v3_n2 | 722 | 14.3% → 3.5% | 171 → 46 | 1.03 → 0.70 | 0.2 → 0.2 |
| floor6v3_n3 | 736 | 15.2% → 3.9% | 182 → 51 | 0.91 → 0.55 | 0.2 → 0.2 |
| floor9 | 599 | 18.2% → 5.0% | 152 → 56 | 1.21 → 0.62 | 0.2 → 0.2 |
| floor9_n1 | 584 | 16.8% → 4.3% | 150 → 50 | 0.90 → 0.56 | 0.4 → 0.4 |
| floor9_n2 | 582 | 14.5% → 4.1% | 140 → 43 | 0.92 → 0.59 | 0.2 → 0.2 |
| floor9_n3 | 596 | 17.1% → 3.6% | 171 → 43 | 1.41 → 0.62 | 0.4 → 0.4 |
| floor10v3 | 1389 | 16.9% → 4.9% | 376 → 135 | 1.09 → 0.76 | 0.4 → 0.4 |
| floor10v3_n1 | 1404 | 14.3% → 3.5% | 364 → 92 | 1.04 → 0.73 | 0.4 → 0.4 |
| floor10v3_n3 | 1406 | 16.8% → 5.2% | 382 → 135 | 0.95 → 0.59 | 0.4 → 0.4 |
| floor10v3_n4 | 1410 | 14.6% → 3.9% | 367 → 111 | 0.95 → 0.62 | 0.4 → 0.4 |

**The 0.4 over painted rock:**
- It is there before the mend as after it, and the mend does not move it.
- It is one sample, a speck of painted rock a tenth of a tile across, at an inward corner: 1 such place on floor6v3_n1, 1 on floor9_n1, 2 on floor9_n3, and 2 to 7 on each laying of floor 10.
- Only there does his body stand over painted rock by more than 0.2, and only by that speck's tenth of a tile.

**1b, run along the walls** (as before; every third of the places):

| Laying | Runs | Snags: before → after | Dead stops: before → after |
|---|---|---|---|
| floor6v3 | 462 | 893 → 23 | 297 → 0 |
| floor9 | 354 | 606 → 24 | 232 → 0 |
| floor10v3 | 708 | 2330 → 36 | 269 → 0 |

**Floor 10's walkways:**
- **Which check:** the floor's own (`--only=f10walk`, all 39 parts), run with the mend on and with it off.
- **Result:** every line is the same both ways. 39 of 39 OK; narrowest 3.96 tiles; his longest stop 0 frames; his slowest crossing at 96% of his pace; monsters not across 0; the walking off the drawing by 0.12 at most.
- **Done:** nothing on the walkways got worse in any way, so floor 10 keeps the mend.
- **The shots over the gaps:** the floor's own check (`--only=shootover`) was run three times. Each run lays floor 7 its own way; all three drew its third laying (floor7v3_n3) and the same place over the drop.
  - **Mend on, first run:** 32 of 35.
  - **Mend off:** 32 of 35, with the same three wrong (26, 28, 29: an arrow over the drop that falls short at (302.7, 43.3)).
  - **Mend on, again:** 35 of 35.
  - **So:** those three come and go at that place whether the mend is on or off. They are not the mend's doing. Along that line (`--only=canyonwalls --lay=floor7v3_n3 --line=310.5,35.5,303.5,42.5`), nothing flying is stopped anywhere, with the mend on or off. (In round 1, on another laying, 35 of 35 with it on.)

## The roll, the Lunge and a blink; the monsters

**The moves:**
- **How tried:** from 35 places along the walls, each move was made 2.5 tiles out from the wall into it, straight and 45 degrees either side (into the corners and along the lip):
  - the roll by the swipe (`--swipehold=1`, its own switch);
  - the Lunge by its own way in;
  - a blink as the roll's blink is made (to the first wall, at once).
- **WRONG** if it ends with his body not fitting, his middle on a tile of rock or of the drop, or stuck (no quarter-tile step open any way round).
- **Results:**


| Floor | Roll | Lunge | Blink | Went more than 0.3 of a tile (roll / Lunge / blink) |
|---|---|---|---|---|
| floor6v3 | 105 tries, 0 wrong | 105, 0 | 105, 0 | 105 / 105 / 105 |
| floor7v3 | 105, 0 | 105, 0 | 105, 0 | 72 / 76 / 101 |
| floor8v3 | 105, 0 | 105, 0 | 105, 0 | 101 / 105 / 101 |
| floor9 | 105, 0 | 105, 0 | 105, 0 | 103 / 105 / 103 |
| floor10v3 | 132, 0 | 132, 0 | 132, 0 | 130 / 131 / 130 |

- **In all:** 1656 tries, 0 wrong. None ended in rock, over the drop or stuck.
- **Floor 7:** the shorter moves there are the lip. A roll or a Lunge into the drop stops at its edge, as it did before the mend.

**The monsters:** on floor 8, by where he arrives, the 6 monsters nearest were woken round him, and he ran along the wall with them after him for 30 seconds, each looked at every half second. 0 in rock and 0 stuck, with the mend on (and the same with it off).

## The rebuild (not done; for him to decide)

- **What it is:** a field of the painted floor, baked from the painter for each laying as the game is built (about 20 layings, a small file each). His body would be held off where the painted rock is, not off the tiles.
- **Time and risk:** about a day of work, with the measures here to prove it. The risk is in what else asks the tiles: the monsters' ways, the shots, the small map, a monster's step. These would still go by the tiles, and must be checked to agree.
- **What it buys:** along the walls toward the eye he stops 0.3 to 0.7 of a tile short of the painted lip today; that would close to within a tenth of a tile, everywhere. The snags are already gone without it.
