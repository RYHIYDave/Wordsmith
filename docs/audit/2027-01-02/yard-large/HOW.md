# The Axe Grinder: where it stands, for whoever goes on

THE MEASURE is `axe_grinder.png` here (commit 151db4676, the owner's yes): every pose is laid beside it at one size. He is still that picture, dot for dot, where nothing moves him.
DONE: the motion, bare: `motion/axe_grinder_bare.mp4` (19.5 s, each thing alone) and `motion/eight_sides.png` (the furthest pictures, all eight sides, four times enlarged). Nothing is baked; nothing of the game shows him.
NEXT, only after the word on the motion: the bake (four painted facings), the stone as a picture of its own, the red ground signs, sounds from what the game has, his row in who_lives, the yard played through.

## Files
- `src/art/axe_grinder.ts`: him. `AgPose` is all a moment says; `WORKING` is the pose of the picture; `AgPose.moved` is what motion adds (how each place of his spine is turned, his feet, his free hands, what hangs on him).
  `paintAg(pose, view, canvas)` paints him, `paintStone(stone, view)` the stone alone, `floorOf` shadow and foot marks for a picture. Places are forward, left, up, in dots BEFORE `AG_SIZE` (0.76).
- `src/art/axe_grinder_moves.ts`: his rig (`posed`), his moves as keys (`MOVES`: stand, walk, hew, roll, sparks, struck, fall; 30 pictures a second), `faults` (an arm or leg too short, one thing standing in another), `AG_ROOM` (the canvas
  they need, 400 x 330, foot at 200, 235), `WALK_STEP` (how far he comes a picture of his walk).
- `tools/axe_grinder_look.ts`: the picture from any side. `tools/axe_grinder_motion.ts <out> <move> <pictures> <sides> [times]`: pictures of a move; `FAULTS=1` prints what the numbers find wrong.
- `tools/axe_grinder_film.ts <out.mp4> [scene]`: the film (scenes by themselves can run side by side and be joined). `tools/axe_grinder_sheet.ts`: the eight sides; `FLAT=1` the outlines. `tools/axe_grinder_force.ts`: Hew's points for the card.
- `tools/axe_grinder_page.py`: the page of the first picture.

## The moves (pictures, 30 a second)
- stand 72, walk 36: both come round. Walk: 2.05 of his dots a picture, about 1.2 tiles a second as drawn.
- hew 104: the stone stands at 12; straight up at 37; down in two pictures, lands on 39; stays in the floor until 61; the stone is taken up again at 83. Card: 14 of 14, strike 2.65 of his height (bar 0.69), fastest step 1.50 (0.69), body 0.43 (0.21).
- roll 150: lets go at 32, has it again at 110. `loose(f)` is the stone while it is away: 250 dots out (about 4.8 tiles), back by another way. It goes out with a back-spin and so comes home without turning round: its grip is always on his side. 
  For the game: the throw is 0 to 47, the wait is 60 to 92, the catch 104 to 150.
- sparks 92: blade high over the stone 14 to 22, on it from 25 to 55, out of breath until 80. The farthest spark comes down about 3 tiles past the stone (4.4 from his feet).
- struck 17; fall 66, and then he lies.
- Every move begins and ends on the standing picture (stand's first differs from it by a few dots: what hangs on him still swings).

## Seen and left for the bake
- From exactly beside him (`side`, `sideL`) his beard stands out before his face like a beak in the black outline. It is so in the picture he has said yes to; the game's four facings do not show it.
- From `toward` and `away` the axe over his head is seen edge on, a thin stroke. Neither is one of the four.
- While the stone flies its light is taken as if it stood square (`paintStone`'s `lit`): without it its face jumps a tone at the far end.
