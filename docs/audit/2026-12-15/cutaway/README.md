# Walls cut away, mended (behind a switch that is off)

**What was wrong.** When you walk behind a wall, the game cuts a soft window through it so you can see yourself. In three places the window showed the wrong thing behind the wall:

- **Floor 2.** There was nothing drawn under the prison's walls. Where the window opened, you saw stepped black holes with the torches' glows floating in them.
- **Floor 19, the King's throne hall.** The low dark tops of the walls round the dais were too small for the window to pick up. It cut the wall faces but left the tops whole, so black stepped blocks hung in the air round the fight. One of them covered the hero, all but his sword.
- **Floor 17, the Prince's hall.** The same fault on the near wall: its uncut tops showed as light-grey and black squares notched into the wall.

**What the mend does.**

- **Floor 2** (and floor 1, which is built the same way): the floor's own stone is now laid under every wall and inside the thick wall blocks. Each tile takes the stone of the ground beside it. A whole wall hides it. A wall cut away shows the floor it stands on, and the torches' glows lie on that floor.
- **Floors 17 and 19** (and every later floor): the low tops of the walls now fade with the walls in the window.

Nothing you can walk on changes, and no picture was redrawn. All of this is behind a switch, `CUTAWAY_CLEAN`, which is **off**. The game stays exactly as it is until you say yes.

**What is not changed, on floor 17.** The audit also called the Prince's near wall "a huge flat grey see-through slab". The see-through part is the same soft window every floor opens round the hero, and it stays. The slab's flat grey look is the wall's own picture: its tops are bare grey, a separate audit finding for art. What this mend removes is the fault in it, the grey and black notches.

## Before and after (the same spot, the phone's screen)

| Where | Before | After |
|---|---|---|
| Floor 2, first map, a spot behind the cell rows | ![](f2_floor2v3_spot1_before.jpg) | ![](f2_floor2v3_spot1_after.jpg) |
| Floor 2, first map, another spot | ![](f2_floor2v3_spot3_before.jpg) | ![](f2_floor2v3_spot3_after.jpg) |
| Floor 2, second map | ![](f2_floor2v3_n2_spot1_before.jpg) | ![](f2_floor2v3_n2_spot1_after.jpg) |
| Floor 2, second map, the big black hole | ![](f2_floor2v3_n2_spot2_before.jpg) | ![](f2_floor2v3_n2_spot2_after.jpg) |
| Floor 19, the King's fight | ![](f19_king_hall_2_before.jpg) | ![](f19_king_hall_2_after.jpg) |
| Floor 19, the block over the hero | ![](f19_king_hall_3_before.jpg) | ![](f19_king_hall_3_after.jpg) |
| Floor 19, by the throne | ![](f19_king_hall_5_before.jpg) | ![](f19_king_hall_5_after.jpg) |
| Floor 17, the Prince's near wall | ![](f17_prince_hall_1_before.jpg) | ![](f17_prince_hall_1_after.jpg) |
| Floor 17, another spot | ![](f17_prince_hall_3_before.jpg) | ![](f17_prince_hall_3_after.jpg) |
| Floor 1, a floor that was right (no change but under the window) | ![](f1_floor1v4_spot0_before.jpg) | ![](f1_floor1v4_spot0_after.jpg) |
| Floor 7, a floor that was right (no change) | ![](f7_spot0_before.jpg) | ![](f7_spot0_after.jpg) |

(On floors 17 and 19 the boss is asleep where his own walk left him, so he stands in a slightly different place in each picture. On floor 7 the monsters stand where they wandered.)

## Frame cost

Each spot was measured over 90 frames, with the switch off and then on. The test machine draws with software, not a graphics chip, so its times swing by about 15% from one run to the next. The draw calls and primitives are the steadier measure.

- **Draw calls:** the same, within one, on floors 1, 2, 7 and 17. On floor 19 they move by up to 20 of about 200, up at some spots and down at others.
- **Primitives:** up 1% to 4% on floor 2, from the ground under the walls. That ground is drawn only round the hero, where the window can open, never the whole floor.
- **Frame times:** within the machine's swing.

The low wall tops are faded without a shader of their own (an earlier try that gave them one cost more draw calls).

Columns: spot | where (tiles) | off: mean / worst ms | off: draw calls | off: primitives | on: mean / worst ms | on: draw calls | on: primitives

|spot|at|off ms|off calls|off prims|on ms|on calls|on prims|
|---|---|---|---|---|---|---|---|
| f2_floor2v3_spot0 | (13.5, 38.5) | 99.3 / 135.0 | 240 | 14172 | 113.3 / 196.7 | 241 | 14388 |
| f2_floor2v3_spot1 | (32.5, 26.5) | 116.3 / 140.7 | 180 | 12138 | 111.9 / 128.7 | 180 | 12546 |
| f2_floor2v3_spot2 | (33.5, 42.5) | 121.7 / 149.0 | 330 | 14680 | 128.4 / 177.1 | 331 | 14892 |
| f2_floor2v3_spot3 | (31.5, 18.5) | 116.0 / 148.0 | 190 | 12418 | 115.8 / 158.7 | 190 | 12792 |
| f2_floor2v3_n2_spot0 | (30.5, 52.5) | 100.0 / 154.6 | 374 | 15852 | 91.6 / 135.6 | 375 | 16056 |
| f2_floor2v3_n2_spot1 | (49.5, 42.5) | 135.7 / 189.7 | 224 | 11950 | 129.8 / 164.6 | 225 | 12344 |
| f2_floor2v3_n2_spot2 | (50.5, 55.5) | 130.3 / 177.3 | 438 | 16182 | 134.2 / 198.9 | 439 | 16512 |
| f2_floor2v3_n2_spot3 | (48.5, 34.5) | 124.0 / 169.9 | 210 | 11852 | 139.5 / 254.3 | 209 | 12388 |
| f1_floor1v4_spot0 | (117.5, 64.5) | 61.5 / 82.7 | 105 | 19014 | 75.0 / 102.1 | 105 | 19094 |
| f1_floor1v4_spot1 | (128.5, 65.5) | 56.3 / 75.4 | 75 | 18814 | 56.0 / 63.5 | 75 | 18860 |
| f7_spot0 | (303.5, 23.5) | 60.2 / 119.3 | 196 | 4654 | 56.8 / 75.7 | 196 | 4654 |
| f7_spot1 | (298.5, 30.5) | 54.5 / 80.1 | 217 | 4904 | 56.9 / 79.8 | 217 | 4870 |
| f19_king_hall_0 | (56.5, 29.5) | 59.2 / 74.7 | 187 | 7948 | 67.2 / 107.6 | 194 | 7684 |
| f19_king_hall_1 | (55.5, 32.5) | 67.6 / 93.3 | 213 | 4082 | 67.9 / 107.6 | 218 | 4082 |
| f19_king_hall_2 | (52.5, 36.5) | 66.6 / 92.5 | 244 | 4230 | 72.9 / 107.1 | 250 | 4232 |
| f19_king_hall_3 | (60.5, 31.5) | 58.1 / 71.0 | 208 | 3898 | 62.6 / 82.6 | 228 | 3940 |
| f19_king_hall_4 | (54.5, 27.5) | 59.5 / 74.8 | 230 | 4016 | 61.9 / 89.3 | 217 | 3942 |
| f19_king_hall_5 | (56.5, 22.5) | 66.3 / 94.5 | 165 | 12628 | 65.2 / 91.3 | 178 | 13700 |
| f17_prince_hall_0 | (128.5, 34.5) | 90.0 / 133.6 | 402 | 9162 | 87.2 / 116.9 | 402 | 9162 |
| f17_prince_hall_1 | (127.5, 37.5) | 101.7 / 181.8 | 408 | 11858 | 99.6 / 131.3 | 409 | 8658 |
| f17_prince_hall_2 | (125.5, 36.5) | 99.8 / 147.7 | 418 | 8696 | 98.1 / 137.1 | 432 | 10922 |
| f17_prince_hall_3 | (121.5, 41.5) | 102.1 / 142.8 | 425 | 9978 | 101.0 / 154.8 | 427 | 9878 |
| f17_prince_hall_4 | (121.5, 32.5) | 99.4 / 171.8 | 424 | 10444 | 91.2 / 113.9 | 426 | 10138 |
| f17_prince_hall_5 | (127.5, 32.5) | 92.4 / 111.7 | 415 | 10214 | 87.9 / 103.7 | 401 | 9144 |

## Checks (each run once, alone, with its own save folder)

- The pictures and the costs: `--only=cutaway --phone=1266x585 --touch=1`, with `--cutawayclean=0` and then `--cutawayclean=1` (check_cutaway.gd). Last lines: `CUTAWAY DONE (off)` and `CUTAWAY DONE (on)`, with no script errors.
- Floor 2's own black-holes walk, with the switch on: `--only=floor2holes --cutawayclean=1`. Last line: `F2HOLES OK: 305 stops, 0 with a hole, 0 holes`.
- See-through on floor 19, with the switch on: `--only=seeone --floor=19 --cutawayclean=1`. Last line: `SEEONE floor 19 (full): 96 frames, at most 19 things seen through at once, the monster's window open at most 1.00, at most 1 dropped things seen through`.
- No baked art was made again: no picture file changed.
