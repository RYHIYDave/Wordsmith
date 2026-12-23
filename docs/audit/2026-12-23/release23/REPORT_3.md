RELEASE 23 DEC (3): CLEAN

Checked: 72fd99b79d188b263d8a9ab0dac1c7d662820dc4. Only what changed since the last report (4cfda1d43, on 3ad2b152e).
Against f016ef8c7 one file differs: main.gd, 8 lines beside the furnace. Against 3ad2b152e also the two lines of the life bar and its
comment, and HELPERS.md gone. Nothing else.

1. FLOOR 3'S GATEWAY, all four layings (floor3v4, _n1, _n2, _n3; _n1 is held back and dealt to no new visit), GATE3: 7 checks, 0 wrong
   each: the crank turned, home by the waypoint, back: he walks in, the entrance plays, the fight begins, the gate falls (its tiles shut)
   and rises as he dies. The same with the app closed after the crank: the run as save.gd writes it, through JSON, read back: he wakes in
   town, the quest "out", down by the waypoint: the same way through the code, and the same result. Then out by the door on his own feet.
2. AN ENDLESS LEVEL LAID ON FLOOR 3, all four, GATE3: 4 checks, 0 wrong each: no furnace, he walks in, the entrance plays, the boss
   strikes him, falls, the gate rises, the door opens, he walks down.
3. THE FURNACE BURNING, all four: he walks to 0.94 tiles short of the gateway's middle, leaps to 0.80 short, a shot stops 1.20 short.
   (My earlier word "still stopped" was of walking only; the leap and the shot are tried here for the first time.)
4. THE LIFE BAR, HEROBAR: 19 checks, 0 wrong each for the Chained One, the Headsman and the Unfinished: played through, paused in it, the
   boss dead in it, dead after, waypoint after: back 0 frames after he is let go (limit 1); in the scene away in every frame but the first.
   first_second_of_the_fight.jpg: the bar is over his head at once, the globe and the buttons 8 frames later with the black bars. It does
   not look like a fault. After the Unfinished the camera is still on the boss for the first half second: bar and hero come into view
   together.
5. BOSSINTRO, with the retries: Chained One 26 checks, 0 wrong; Headsman 28, 0; Unfinished 8, 0. SCENESAFE with the Warrior: 17, 0; 17, 0;
   15, 0. No SCRIPT ERROR. The memory runs were finished in the last report: MEMLEFT 21 right, 0 wrong.

WEAK, NO FAULT IN PLAY: scene_safe.gd, check_scene_safe.gd and check_memory.gd are still in without their .uid files.
NOT CHECKED: everything the last report says it did not check; the import on this commit (four scripts changed, no picture).
Two rounds of my own probe said WRONG at the door out: first it looked for a stairwell where floor 3 has a door, then the gear screen,
which opens by itself at a new word or level, held the game while it walked. Both mended in the probe; the last round is the one above.
