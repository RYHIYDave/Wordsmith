# THE HEADSMAN'S YARD (floor 2): NO HOLES IN THE GROUND, AND THE VIEW BESIDE IT RIGHT

Branch `fix/yard-ground-and-view`, from main 4d9ff58d0. Effort: high.
His words, 27 Dec 2026, to two pictures of his screen (`yard_seen_1.jpg`, `yard_seen_2.jpg` beside this file): “There are holes in the ground and the background seen on the left looks so wrong”

## 1. The holes in the ground (a fault: it goes out as soon as it is right)
What he sees as holes is moonlight. Between the battlements of the front walls it falls through in pale blue slivers along the foot of the wall, and by the passages it lies in torn pieces cut along whole paving
stones. It has the very blue of the sky, and the shade beside it is so dark that the lit ground looks like a broken slab over a pit.
WANTED: ONE FLOOR, seen through light and shade.
- No light through the gaps of the battlements: for the ground's light a wall's top is closed. No lit piece smaller than about two by two tiles anywhere on the ground.
- A shadow's edge is one calm straight line, its rim stepped two or three dots, running across the paving stones and never round them.
- Moonlit stone has the stone's own grey, a little cooler; never the colour of the sky. In the shade every paving stone and its joint can still be seen: no ground darker than 40 of 255 in the middle of a stone,
  and the step from shade to light at most half of today's.
- The fire bowls' warm light, the cells' barred stripes (they have his yes), the walls and their shadows on each other stay as they are.
CHECK all four layings and the cell row, every yard, passage and doorway, as pictures at the phone's size: would anybody take any piece for a hole, a puddle or a gap?

## 2. The view beside and below the yards (a new look: he sees a picture first)
Why it looks wrong: the yards are seen from above, the picture behind them from the side. It has a horizon, a moon, a castle with a grid of windows straight from ahead, a hill in stripes, a bridge whose pillars end
in nothing; stars stand BELOW the walls of the upper yards, and those walls end in flat blue shapes. The yards float in a painted sky.
WANTED: WHAT ONE REALLY SEES LOOKING DOWN FROM A CASTLE AT NIGHT, from the game's own camera (64 x 32 dots a tile, height 1 = 39.2 dots).
- No horizon, no moon, no stars, no sky, anywhere. The moon is known by its light alone, from the same side as on the walls.
- The yards' walls and buttresses stand on the castle's rock, and wall and rock go on down out of the picture (rule: no background is ever seen under a cliff; `tools/under_cliff.py` counts it).
- Beside and between them, far below: the lower castle and the prison's town, drawn in the SAME projection: roofs, chimneys, wall walks, small courts, stairs, a lane with a few lanterns, here and there a lit window. Much
  smaller than anything one walks on (a house 40 to 60 dots), the deeper the smaller, paler and calmer, thin mist lying in the lanes (its rims crisp and stepped, never a smooth smear).
- Quiet: three or four calm tones of night blue, large planes, nothing on it as light or as sharp as the yards' ground, so that the yards stand out at once and a fight is never disturbed.
- The lantern that goes over the far bridge may stay if its bridge stands on something and is seen from above as all else.
- It slides a little behind the yards as the view does today, and shows no edge and no repeat at any place one can stand, on a tablet too. Not bigger on disk or in memory than today's sheets.
- Everything else of the level stays: his gallows and scaffold, the ravens, the wind, the clouds' shadows over the stones (look whether they too tear the ground into pieces: if so, gentler).
FIRST ONE PICTURE: the room of his two pictures, new, at 2556 x 1179; look at it hard (what would a child say this is?), then the same room's neighbour with the upper yards behind it. Commit, push, tell the dispatcher, and go on with part 1
in all layings while he looks.

## Where
src/art/yard_anew.ts (the place, its moonlight), src/art/yard_deep.ts (what lies beyond, ROWS), godot/scripts/yard_anew.gd (`_lay_sky`, sky_at, sky_slides, the bridge's lantern), solid_place.gd; godot/assets/yard_anew/. Bake:
`npx tsx tools/godot_solid.ts yard ...` (`WS_NEAR="x,y"` bakes only the neighbourhood: use it for the first pictures). One place as a picture: `--only=allplaces --part=look --floor=2 --laying=floor2v3 --at=x,y --barefilm=1`
(floor2v3, _n1, _n2, _n3). A stuff or a function shared with other levels is not changed: add beside it. Level 7's rock that goes on down (src/art/ledge_deep.ts on main) shows how it was done there.

## The end
Part 1 alone as a commit of its own with its bakes (it goes out first, without part 2), part 2 behind it. Pictures: docs/audit/2026-12-27/yard/, now and new of the two places of his pictures, landscape. The floor walked once in each laying (stuck 0 times),
all scripts load. Report: commit messages beginning THE YARD'S GROUND: DONE and THE YARD'S VIEW: ONE PICTURE, later THE YARD'S VIEW: DONE; what is weak; one short message to the dispatcher each time.
