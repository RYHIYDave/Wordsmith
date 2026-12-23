# FLOORS 1, 2, 3, 4, 5 AND 15: TO SCALE

Six helpers, one floor each; your prompt says which floor is yours. The floor is painted, baked, joined and good. The owner looked at the new floors and said:
“Something happened to the scale.  All the levels assets and block length got bigger.” He is right. You put it right on your floor, and nothing else.

## Read first, whole

1. `docs/audit/2026-12-23/HELPERS.md` (on this branch; its last part is newest).
2. `docs/audit/2026-12-23/scale/THE_SCALE.md` with `proof.png` and `today_x4.png` beside it: the rule, its measure, how the picture stays as good, the proof asked for.
3. `docs/audit/2026-12-23/prison/HOW.md` (on feat/prison-whole): the place tool. Floor 15: the reports of art/floor15-look (its newest commits' messages).
4. For what the owner chose for your floor: `briefs/floors-2-to-5-anew.md` (your floor's part), floor 1: `briefs/prison-anew.md`. What he chose stays.

## Where you start, where you push

- Floors 1 to 5: from 3bbe17c42109902377b3522efa7664f85948c4e0 (feat/prison-whole: all five floors on the one tool, with the dead and the cult painted again). Switch
  `--prisonanew=1`, off. Floor 15: from cb1791d2f97d3a4c2adebec3aaac871624ef0c40 (art/floor15-look), `--placesanew=15`, off.
- You push only to the branch you were made with. You change ONLY your floor's painter, its own data and its baked files (and its film's script): the shared tool
  (src/art/solid/, tools/godot_solid.ts, godot/scripts/solid_place.gd) belongs to all; if it must change, make it an addition that alters no other floor, and say so.

## Your floor: where the sizes are (line numbers at 4593ac901, near enough at your start)

FLOOR 1, src/art/king_tomb.ts. `scale/king_tomb.patch` is a trial of the main chat that already gives the third picture of `proof.png`: take it, look at each part with your
own eyes, finish it. In it: slabs (`slab`, `floorSkin`), courses (`stoneSkin`), pillars, the bays' niches, statues, tombs and banners. Still large: the way up to the town with
its two kings and steps (`gateUp`), the pilasters between the bays and their broken ribs, `archway`, `doorway` and `leaf`, chest, urns, loose tombs, torches, roots, the Warden's gate and
hall with its cells. The longest slabs in the trial are still 1.36 of a tile: today's are one tile and nearly all alike. The brass king on the floor and the moon's great window stay as they are.

FLOOR 2, src/art/yard_anew.ts and src/art/row_anew.ts (the cell row's inside, a file of its own). Cobbles 0.62 (today's a third of that), walls' courses 0.44 by 0.72 to
1.32, the wall-walk's flags, roof tiles, battlements, buttresses, windows and their bars, doors and gate leaves, the wells, the waggon with its cage, the gallows; in the cell row rows of 0.5 with stones
0.7 to 1.2. The gallows' SHADOW over the yard is the light's and stays. The Headsman's block and his things stay as large as his entrance and his fight need them.

FLOOR 3, src/art/iron_prison.ts. The floor's plates, four tiles by two: today's floor there is paved in stones of half a tile; iron plates at most one tile by a half, rivets every
0.25. Courses `STOREY / 3` by 1.7 to 2.3, under the edge 1.1 by 2.6; the belts of iron every storey; grates and their bars, cells' doors, chains' links, braziers, hooks, cranks. The fire under the
grates and its light on the walls stay as large as they are. The great wheel in the deep is far away and stays. The Chained One's hall: his gate, furnace and chains are read by his entrance: say what you moved.

FLOOR 4, src/art/bone_chapel.ts. Grave slabs of two and three tiles, courses 0.65 by 1.35 to 1.95, niches 0.8 by 0.7, arches, the altar, the font, candles, the pews, urns,
coffins; the skulls in the walls: a skull is as large as the hero's own head (the great skulls of the arch over the hall may stay: they are carved). The wheel of bones that hangs over the
nave is the floor's one great thing and stays; what it is made of is bones of a man's size.

FLOOR 5, src/art/lair_mine.ts. The temple's flags of three tiles by two and 4.5 by 3, its courses 1.28 high and 2.6 to 3.6 long, 1.7 under the edge: the largest of all; steps, pillars, the gate;
in the mine: props, planks, rails, carts, lanterns, crates, tools, ladders. The threshold between mine and temple is the floor's great thing: it stays as a whole, its stones do not. The mirror in the temple's
floor stays: smaller flags each with its own tone make it live.

FLOOR 15, src/art/face_floor.ts, face_works.ts, face_hall.ts, face_deep.ts. The marble's slabs (today half a tile with small black squares at the corners: his floor is READ by them), panels, cases, windows,
doors, benches, easels. A BUST is as large as the hero's own head and shoulders would be on its plinth, no more; whole figures no taller than he is. The hall is great by the number of faces: where
one large bust stood, two or three stand. The dust sheets, the daubed windows and their streaks of light stay as large as they are.

## What stays, dot for dot

The map, the walk, the heights and places of walls, the light and its colours, the shadows' shapes, the figures, the switch, what moves. Nothing is made smaller to save work, nothing is taken away.

## The order

1. Your floor's sizes today, measured: ten blocks, ten paving stones, a pillar, a door, a statue or the like (from today's pictures at one times, `--prisonanew=0`).
2. The proof picture `scale/floorN.png` (two places, three rows each, the enlargements, the numbers). Enlarge the wall and the floor four times and compare with `today_x4.png` yourself. If it is
   right, go on at once.
3. All layings baked again (floor 2 with its cell row). The blink test on five screens a laying: at a third of its size the new picture beside the one before must look the same.
4. A film again, `scale/floorN.mp4`, 45 to 70 s, 1266 by 584, --touch=1 --phone=1266x585, with sound, the way the first film went: he comes in, a fight, the great thing, the boss's door. A hero who is played.
5. Checks, only these: the ways open on every laying (check_ways_open.gd is on release/23-dec if your start has none), the boss's entrance and one fight to his death, the quest things of the floor found and used,
   draw calls and megabytes before and after, one export if a file was added.

Report, its first line exactly `FLOOR N: TO SCALE` (N your floor), eight lines or more: the numbers today | was | now, what you decided, what is still weak, what was not checked. No paid generation. Work alone. Then end your turn.
