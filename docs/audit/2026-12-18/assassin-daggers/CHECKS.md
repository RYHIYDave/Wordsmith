# The Assassin: checked against the art rulebook (18 Dec 2026)

This checks the films as they now stand, with both daggers held blade down. There are two films: standing ready (78 frames) and running
(11 frames). Each is drawn facing you and facing away (truly turned).

Every frame of both films, from both sides, is on four sheets at four times the game's size:
- `checks/every_idle_front.png`
- `checks/every_idle_back.png`
- `checks/every_run_front.png`
- `checks/every_run_back.png`

Each frame was looked at on those sheets. The game-size film beside the Brawler (`assassin_idle_game.gif` and
`assassin_walk_game.gif`) was also looked at.

These scripts did the measuring, over every frame:
- `rule_checks.py`: pixels, colours, bone lengths, joints, feet, and change from frame to frame;
- `measure.ts`: the daggers and the hands, seen and clipping (its numbers are in `daggers/measure_after.json`);
- `turn_proof.ts`: where the lower fist is.

## The table

| Rule | Standing film | Running film | How it was checked | Frames that fail |
| --- | --- | --- | --- | --- |
| His word: both daggers blade down | PASS | PASS | Measured. Standing: no blade points up except the low dagger in the air during the flip, which is thrown end over end. Running: none. | none (flip 22–27 is a throw) |
| Both daggers seen in every frame | PASS | PASS | Measured, as the pixels that change when each dagger is left out. Standing: at least 10 and 11 facing you, 9 and 9 facing away. Running: at least 24 and 18 facing you, 30 and 13 facing away. | none |
| Pixels 1, crisp | PASS | PASS | Measured. The only see-through pixels in any frame are the cyan edge of light, which is see-through on purpose. | none |
| Pixels 4, light from upper left, three tones | PASS | PASS | Looked, every frame. | none |
| Pixels 5, no black outline, indigo seams, cyan edge | PASS | PASS | Looked, every frame. | none |
| Pixels 7, soft shadow | PASS | PASS | Looked. The film maker puts a soft oval under him in every frame (`film.py`). | none |
| Colour 3 / pillar 4, only cyan glows | PASS | PASS | Measured: 0 pink and 0 gold pixels in all 178 pictures (89 frames, both sides). His eyes and the glints on the blades are cyan. | none |
| Heroes 1, a body of his own | PASS | PASS | Looked, and beside the Brawler at the game's size. Measured: the knees always bend forward (4.7 to 8.6 standing, 3.6 to 13.9 running; below 0 would be backward). | none |
| Heroes 2, bold shapes | PASS | PASS | Looked. | none |
| Heroes 5, cloth moves | PASS | PASS | Looked. The cape trails in the run and stirs as he stands. | none |
| Heroes 6, clean bodies | PASS | PASS | Measured, all 178 pictures: no blade passes into him, and no hand or forearm passes into his head, hood, body, legs, cape or other arm. Also looked. | none |
| Heroes 7, truly turned | PASS (answered) | PASS (answered) | Measured. See answer 2 below. | none |
| Movement 1, 3, 9 (weight; wind-up and follow-through; lightning strike) | not in these films | not in these films | There is no blow in either film. | none |
| Movement 4, loose things follow | PASS | PASS | Looked. The cape strands trail. | none |
| Movement 5, slick | PASS | PASS | Measured: the share of him that changes from frame to frame. Standing: usually 0.08. The cross is quick on purpose, with the most change at 46→47 (0.46 facing you, 0.49 facing away). The seam from 77 to 0 is 0.07. Running: usually 0.56 to 0.58, at most 0.64, and the seam from 10 to 0 is 0.51 to 0.58, so the loop has no jump. | none |
| Movement 6, alive when still | PASS | n/a | Looked. He breathes, flips and catches the low dagger, crosses the blades and scrapes them. | none |
| Movement 8, feet grip the floor | PASS | PASS | Measured from the toes. Standing: a foot on the floor moves 0.000 a frame. Running: a foot on the floor moves back at the game's carry speed of 6.01 a frame, with at most 0.07 of slip. | none |
| Movement 10, real fists and wrists | **FAIL** | **FAIL** | Measured: every bone keeps its length in every frame (0.000 off), so no arm stretches. Elbows bend 48 to 136 degrees standing and 83 to 133 running, one way only. Every blade turns only with its wrist. But looked: the hands do not read as hands. See answer 3. | every frame; worst at the cross, 37–46 |
| Animations 1, 3, 5 | not in these films | not in these films | There is no attack in either film. | none |
| Animations 8, effects are pixel art | not in these films | not in these films | There are no effects. | none |
| How art is made 6, at the phone's size | PASS | PASS | Looked at the game-size films (`*_game.gif`, the game twice over, as drawn on the phone). The daggers and his shape read. The hands do not (answer 3). | none |
| How art is made 7, every check in every frame, from both sides | PASS | PASS | This whole table, over every frame of both films from both sides. Also measured: nothing of him sinks into the floor (his lowest toe or heel is at 0.00, never below). The checks are scripts run by hand (above). They are not in the game's test suite, because this is a mock-up and not in the game. | none |
| How art is made 9, real shapes | PASS | PASS | Looked. One body, with the hood and limbs growing into each other. | none |
| How art is made 10, beside the Brawler at the game's size | PASS | PASS | Looked, `*_game.gif`. They are of a size, and both are friends lit in cyan. | none |
| How art is made 11, how an animation is made | **FAIL** (one part) | **FAIL** (one part) | The hard limits are measured and pass: no stretch, real joint angles, no slide in the hand (see Movement 10). There is no attack yet, so it has no named action, target or key poses. But its last point, that anything reading as a blob or hidden hand is sent back, fails on the hands (answer 3). | every frame; worst 37–46 |

## Answers to the second check (review/heroes6-a, of the old b8d628864)

### 1. The upper dagger blade up: MENDED

Both daggers are now held blade down, in a reverse grip.
- **The lead fist.** It is raised over and beside the hood, so its blade is seen from both sides. Its blade points down and
  outward: at most 51 degrees from straight down, standing.
- **The cross.** On the way to the cross, the lead fist is carried up over the hood (frames 36 to 37), so its blade stays seen from
  behind.

| Pictures | Blades pointing up (lead) | Fewest lead-blade pixels seen, facing away |
| --- | --- | --- |
| Before | 68 frames standing | 20 |
| After | 0 frames standing | 9 |

### 2. Heroes 7, “the back view's arm is out at chest height”: PASS, with reasons

The figure facing away is the same pose, truly turned (`Sculpt.spin`). It is not a second pose.

In his body, the lower fist is in the same place from both sides:
- 7.6 forward of his hips;
- 16.1 out to his right;
- 32.8 up, which is only 2.0 above his hips (`turn_proof.ts`, frame 0).

The hand reaches forward, and the game's camera looks down at an angle:
- **Facing you,** the fist reaches toward the camera, so it is drawn lower. It shows 7.4 pixels below his hips on the screen.
- **Facing away,** the fist reaches away from the camera, so it is drawn higher. It shows 2.0 pixels below his hips on the screen.

So it is at hip height on the screen from both sides, not at the chest: his head is drawn 17.6 pixels above his hips, facing away.
From behind, the arm shows out to his side because it reaches out to his right. A hand held forward always looks a few pixels
higher from behind on this camera, and the Brawler's back view is drawn the same way.

### 3. Movement 10, “hands read as dark blobs”: FAIL, NOT MENDED

The sculpt does have hands: a palm, fingers wrapped round the grip, a thumb over it, and knuckles. At the game's size, though, each
hand is a few pixels of the near-black glove. At the cross (frames 37 to 46), the two fists and blades read as one tangle across his
chest.

A mend needs one of two things:
- lighter glove tones, which is a colour change;
- or bigger fists, which is a body change.

This job said that body and colours must not change, so it is left for his word. These were not done.

## Seen, not counted as a fault

In the run, his raised (lead) arm moves only a little: he keeps it up as a guard, so it does not pump. The second check saw this too.
It was not changed, because this job said movement must not change.
