# The towns' edges, mended (behind a switch that is off)

**What was wrong.** The places audit of 13 Dec found two edges where the picture simply stops:

- **The castle hall (the first town).** Its floor and wall end in a straight up-and-down line beside the armourer, with flat dark blue beyond. The left side does the same.
- **The Shaft's Rim (the endless town).** The rock round the shaft stops in hard straight lines along the south and the east (and the west), with plain black beyond.

**What the mend does.** Along each cut edge, the place now fades into the dark beyond it, as the art rulebook asks ("the dark is part of the look", walls fading into the dark):

- **Castle hall:** a narrow band, so the floor and wall run off into shadow. You can walk to within half a tile of the edge, so the band is kept narrow, with most of its darkening on the outer side.
- **Rim:** a wide band all round, so the rock falls away into the dark like the rock round its shaft.

The fade sits under the place's own darkness and lights, so the night falls the same on both sides. Nothing you can walk on changes, and no picture was redrawn: it is drawn in code, in the place's own dark colour. It is behind a switch, `TOWN_EDGE`, which is **off**. The game stays exactly as it is until you say yes.

## Before and after (the same spot, the phone's screen)

| Where | Before | After |
|---|---|---|
| Castle hall, by the armourer (the audit's picture) | ![](town_spot2_before.jpg) | ![](town_spot2_after.jpg) |
| Castle hall, the right side, further down | ![](town_spot5_before.jpg) | ![](town_spot5_after.jpg) |
| Castle hall, the left side | ![](town_spot6_before.jpg) | ![](town_spot6_after.jpg) |
| Rim, the west | ![](rim_spot3_before.jpg) | ![](rim_spot3_after.jpg) |
| Rim, the east | ![](rim_spot5_before.jpg) | ![](rim_spot5_after.jpg) |
| Rim, the south-west | ![](rim_spot6_before.jpg) | ![](rim_spot6_after.jpg) |
| Rim, the south-east | ![](rim_spot8_before.jpg) | ![](rim_spot8_after.jpg) |

(The townsfolk and the hint bubbles move between the two pictures. The place is the same.)

## Checks (each run once, alone, with its own save folder)

- The pictures: `--only=townedge --phone=1266x585 --touch=1`, with `--townedge=0` and then `--townedge=1` (check_town_edge.gd), at the audit's nine spots in each town. Last lines: `TOWNEDGE DONE (off)` and `TOWNEDGE DONE (on)`, with no script errors.
- The town's own check, with the switch on: `--only=town --townedge=1`. No script errors. Last line: `TOWN: place town gold 68 bag 1 ring true words { "power": 0 } strike { "front": "power", "behind": "" }`.
- The Rim's own check, with the switch on: `--only=rim --townedge=1`. Last line: `GLOWS: 9 checks, 2 wrong` (02, the record stone's first notch, and 09, its notches at Endless 3). The same 2 are wrong with the switch off (`--townedge=0`), so they were already there on main before this change. They are about the stone's notches, not about drawing.
- No baked art was made again: no picture file changed.
