# THE QUARRY'S WALLS, CUT AND BROKEN (floor 6)

Branch `art/quarry-walls`, base `art/floor6-anew` at 8b80d7d4f2c51646407de529b517144be15799d1. Read HELPERS.md and scale/THE_SCALE.md
beside this page first, then docs/audit/2026-12-23/scale/floor6.png in your checkout.

## Why

The owner about the new floors, 23 December: “Something happened to the scale.  All the levels assets and block length got bigger.” The
stones are back to size since. Then, about this very floor: “Are we getting any other updates to like the way like quarry walls are being
drawn in like to fix the perception? um, are they getting like more jagged corners? That sort of thing? Or is it just strictly each block is
going to be drawn better?”

He has seen something true. Our cliffs run in soft round lines (src/art/solid/land.ts smooths the edge twice, on purpose, so that a stair of
small steps becomes one slanting face). A smooth line tells the eye nothing about its size: a wall without a corner may be two men high or
twenty, and the hero looks tiny. A corner the size of one block says at once how big everything is.

This is a TRY for a picture. He sees it beside what we have, and says which one the game gets.

## What it is to look like

A quarry's wall is what is left when blocks have been taken out. So its outline is a stair of right angles, and every step of it is ONE BLOCK
of the size in THE_SCALE.md (0.55 to 0.95 long, 0.24 to 0.29 high).

1. FROM ABOVE: the edge of the floor and of every bench goes in and out in square notches of one or two blocks, along the stone's own two
   directions (the map's x and y). Where the map's edge runs slantwise it is a stair. No comb: notches come in groups, no two alike, and
   between the groups the edge runs straight for two to four tiles, sawn. No round corner is left near the way.
2. FROM THE SIDE: a face is not one sheet. It stands in lifts of two or three courses, each set back by a tenth to three tenths of a tile.
   Here and there one block is gone (a square dark hole, as deep as a block), one is half pried out, one stands proud, a course ends early.
   The upper edge is broken the same way: never one line from corner to corner.
3. BROKEN CORNERS: at about one corner in four the stone broke where it should have split: a slanting facet or two, a chip on the ledge below
   it, the pieces at its foot.
4. SOMETHING TO MEASURE HIM BY: on every screen two or three things everybody knows the size of, close to the walls and out of the way: a
   ladder against a lift, a mallet and a row of wedges still in the stone, a bucket, a stool, a coil of rope, a basket of chips. At the size
   they would have beside him, no bigger. Nothing on the open floor where one fights.
5. The light does the rest: each notch has its lit face and its hard blue side, with sharp edges, as the flat pieces of the salt worm have.

## What stays

- The map, the walk, the heights, the layout, the traps, the way in and out. The floor covers every tile one can walk on, and goes past the
  walk by at most three tenths of a tile: nobody may run against an edge he cannot see, or see ground he cannot step on.
- Nothing of it hides him: `highest` and `sight` in land.ts hold for whatever stands out.
- The light, the long shadows and their strips, all colours, the pines, the hoists, the far side of the pit, and HIM in his cliff with the hole
  he leaves. Only the walls near the way change; the far skyline may be hewn squarer if that costs nothing.
- The other floors that use land.ts are drawn as before: the new way is an option a place turns on.

## How

Quick looks at one screen (`tools/godot_solid.ts … --at=x,y`), never the whole laying, until it looks right. A cheap way in: the distance
fields stay as they are, but the edge line is taken from a map of blocks (each half tile of rim belongs to a block; the block is there or it is
gone, by `h2` and by groups) and not from the smoothed field. If you know a better one, take it.

Look at your own picture at one times first: is it a hewn wall, or is it noise? Big straight pieces and few sharp notches beat many small ones.

## Hand in

`docs/audit/2026-12-23/places/quarry_walls.png`: two places side by side (the two of scale/floor6.png, or better ones if they show the walls
badly), three rows: TODAY, NEW (8b80d7d4f), NEW WITH CUT WALLS; each the phone's picture as it is (1266 x 585), with the hero in it at the same
spot. Below them one corner of each, four times enlarged. And the four single pictures of the third row and the second, untouched, as
`quarry_walls_a1.png`, `_a2.png`, `_b1.png`, `_b2.png`.

Commit and push to `art/quarry-walls`, the first line exactly "QUARRY WALLS: STILLS", then what you did, what is weak, and how long the baking
of all four layings would take. Then end your turn: the answer comes as a message. Do not bake the layings before it.
