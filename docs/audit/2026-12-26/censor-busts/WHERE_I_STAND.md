# WHERE THE CENSOR STANDS, 26 Dec, 16:15 UTC (paused)

1. IN THE CODE: the six points of 04:45, the four of 04:25, the outlines of 13:01. Page: WHERE_I_STAND.jpg (him in the row; the swing; heads in flight; what a group breaks into; the bodies and the headless columns; the plain stroke).
2. THE LAST CHANGE, in this commit: no stroke of his runs straight up or down the picture any more, it stood there as a black pillar; he swings aside as he draws back. The Hush's ring begins in a point.
3. MEASURED WITH IT: twelve middling hands, none falls, the worst blow 29 %, plain strokes 16 of 100. "CENSCULP rules done: 0 wrong". NOT run with it: who keeps off and who never dodges (at 530370e544 none of 4 and 3 of 12 fell); the way round the busts (0 wrong at 6ac5190e32); the fight with my switch off (0 wrong) and his unit tests (41 of 43, the two as before), both at 530370e544.
4. THE TWO FILMS here are of 36422d1380, before that last change (close: seed 11, 114.8 s, 2 plain strokes to 14 great moves; far: seed 3, 109.9 s, 3 to 16). In the far one, 52 to 60 s, the black pillar is still to be seen. They are for work, not for showing.
5. THE PICTURES 1 to 8 here are older than all of this (6895565b1b): not to be shown.
6. NOT BEGUN: the order of 15:26 (the colossal heads, no beads, the stolen word). It lay unread till 16:07. So there are no stills of the colossal heads.
7. THAT LOOK OF 15:26 WAS AT THE FILMS OF 6895565b1b. Since then the heads are half as large again in flight, with three low bounces and black splashes, and what lies broken sinks back into the shade. The rows of beads are still there, all three kinds; so is the stolen word's red haze.
8. NEXT, in this order: the four colossal heads painted, standing, rolling, lying; the move; ink that runs out in place of every bead; the word wiped off the weapon; the sounds of censor_heads/; the three stills; then measure, choose the fights, both films.
9. HIS SOUNDS of censor_heads/ (thirteen, with HOW.md) are not in the game yet.
10. MY SWITCH is off for players. With it off only this looks different: the ink thrown in four of his first moves (combed, no line round it) and the beginning of the Hush's ring.

## What only I know

- A LANE OF INK SLOWS AS WIDE AS IT IS DRAWN (censor_sculpture_marks.gd `_slows` reads `w`). Its width, or one dice more or less in a frame of the marbles, makes another fight of the same seed. So: first the undrawn run against the chosen one (tools/cmp.sh; where they part: `--trail=1`), then the film.
- THROWN INK has numbers of its own in his pictures, 128 further on: that is how the game leaves the edge of light off it. After any change to his moves, in this order: censor_anew_again_bake.ts, censor_anew_more_bake.ts, censor_anew_night.ts, censor_swing_bake.ts (six minutes). The last one says where his brush and its ink are: a bust breaks only where they are seen on it.
- THE MARBLES: censor_busts_bake.ts, five and a half minutes for all, `only=` for a part. The first run on a new machine paints everything, because the kept pictures lie outside the repository.
- FOR THE COLOSSAL HEADS: `sculpt(i, false)` is a head alone; WHO 14 to 17 are the four that stand there now. As they roll they are pictures like `roll…`: eight ways, twelve turns, one byte a dot, at 50 dots about 1.5 MB for four. `RESTS` says in which turn a head lies with its face to be seen.
- THE LIGHT FROM THE FLOOR: `tell_light` tells censor_light.gd where the one stands that speaks for a group and how high its eyes are. A head that lies elsewhere only has to say its new place there. It also stands in the way by `at`, `r` and `great` (a square block): change them and call `_tiles()`.
- A HEAD THAT MEETS A WALL OR A GREAT ONE BREAKS (`_step_head`): the colossal ones must turn back there instead. `brace` (he drives the brush down, 36 pictures, eight sides) is baked and may do for the leaning.
- A STROKE THAT RUNS OUT along a lane exists already (censor_anew_marks.gd `_stroke`, its last number is how far it has run): the beads can go to it. They are drawn by `_wells_up` and `_beads_left`.
- tools/: my checks, small and rough. Copy them to /tmp/censor and run them from the repository: twelve.sh (the middling hand), farnever.sh, allseeds.sh and pick.sh (which fight to film), rend.sh (the film), hits.py (every second picture round each break), outl.py (dark lines).
