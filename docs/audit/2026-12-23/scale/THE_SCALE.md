# THE SCALE: the new places' stones go back to today's size

23 December 2026. This comes before everything else a painter of places has in hand. No more baking at the old new sizes.

## What the owner said

“Something happened to the scale.  All the levels assets and block length got bigger.”

He is right, and every one of us passed it, the main chat first. The hero (58 dots) and the walking grid (a tile is 64 by 32 dots) are as they were.
What grew is the STONE: `proof.png` beside this page shows today, a new floor as he saw it, and the same screen with its stones back at today's size;
`today_x4.png` shows today's stones four times enlarged beside a ruler (each coloured piece of it is ten dots).

| | today | in the new floors |
|---|---|---|
| a wall's block, how high | 9 to 11 dots | 17 (floor 2), 24 (1, 3), 25 (4), 50 (5's temple); under the edge up to 67 |
| a wall's block, how long | 20 to 32 dots across | 23 to 115 |
| a paving stone | half a tile (32 by 16 dots); floor 1 one tile; cobbles 14 by 7 | two to four tiles |
| pillars | about 80 dots tall | about 130 |
| doors, arches, steps, niches, statues, wells, chests | as tall as he needs them | 1.3 to 2 times that |

The reason is a line of our own: "big shapes first", "few and big". It speaks of LIGHT AND SHADOW. It never spoke of the stones.

## The rule

1. EVERYTHING BUILT OR SET DOWN KEEPS TODAY'S SIZE AGAINST THE HERO: paving, wall blocks, planks, plates, battlements, pillars, doors, gates,
   arches, windows, grates, steps, niches, statues, tombs, wells, crates, barrels, carts, tables, lamps, trees, stones. Hold each against today's picture of the
   same place, dot for dot. Where today has no such thing, reckon it from the hero: a door is one and a half times as tall as he is, a statue stands no taller than he
   does (on a plinth to his hip), a barrel comes to his belt, a step comes to the middle of his shin.
2. IN THE PAINTERS' OWN MEASURE (a tile is 1, height 1 is 39.2 dots):
   - courses of a wall 0.24 to 0.29 high, its blocks 0.55 to 0.95 long; under the edge (z below 0) at most 0.36 high and 1.1 long;
   - paving as today's floor at that place: mostly 0.5 by 0.5, a few 0.5 by 1, never over 1 by 1; cobbles 0.22 to 0.3;
   - iron plates at most 1 by 0.5, their rivets every 0.25; planks as today's;
   - pillars at most 2.0 high and 0.2 thick, unless today's own at that place are taller; steps 0.12 to 0.15 high;
   - busts, jars, masks, bells in rows: as large as they would be beside him.
3. THE ONE EXCEPTION is the floor's ONE great thing (floor 1's brass king, floor 12's wall of jars as a whole, floor 6's stone king in the cliff at his hall's own size).
   The great thing may be large; the stones it lies among may not. A great thing made of small things (a wall of jars) is large by their NUMBER.
4. WHAT STAYS EXACTLY AS IT IS: the map, the walk, where walls stand and how high and thick they are, the light, the colours, the shadows' own shapes, the figures.

## How the picture stays as good as it is

- The light's and the shadows' shapes stay as large as they are: they are the big shapes. At a third of its size the picture must look the same as before; only enlarged
  does one see that the stones are smaller.
- There are more joints now, so each is quieter: about 1.0 under the stone's own tone where it was 1.3; the lit edge +0.55, the dark edge -0.3. One stone in eight
  differs by a tone; the rest are nearly alike. Moss in one joint of six, not in all.
- In full light a joint is one dot wide. In the shade it may go out altogether for some stones at a time.
- What was one large thing becomes two or three at the right size, not one small one in an empty wall: a bay of 3.6 tiles with one niche becomes bays of 2.5.

## The proof, before anything is baked whole

`docs/audit/2026-12-23/scale/floorN.png`: two places of the floor, each three times under one another: TODAY, NEW AS IT WAS, NEW AT TODAY'S SIZE; the same place, the same
camera, the hero and a pack in it, 1266 by 584 each; then one piece of wall and one of floor from all three, four times enlarged beside a ruler. Under it a line of
numbers in dots: a block's height and length, a paving stone, a pillar, a door, a statue: today | was | now. One screen takes fifteen seconds with
`npx tsx tools/godot_solid.ts <place> <laying> --at=x,y`: try there, not in the bake.

If it is right by your own eye against `proof.png`, go on without waiting: all layings baked again, the look picture and the film made again as before, and only
these checks: the ways open, the boss's entrance and one fight to his death, draw calls, megabytes. Report: `FLOOR N: TO SCALE` (its first line exactly so).

## A worked example

`king_tomb.patch` (for src/art/king_tomb.ts at 4593ac901) is the main chat's trial behind the third picture: the slabs cut 2.2 times as fine by the same function (its longest are still 1.36 long), the
courses at 0.29, the pillars at two thirds, the niches at 0.7 in bays of 2.5. It is a trial: the way up to the town with its two kings, the pilasters between the bays, the arches, doors,
chests, urns, tombs, torches and the Warden's gate are still at the large size in it.
