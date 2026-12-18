# The Assassin: checked against the art rulebook (18 Dec 2026)

This checks the films as they now stand, with both daggers held blade down. The hands were also mended to the dispatcher's ruling
on hands at a hero's size (18 Dec, 10:54 Eastern).

There are two films: standing ready (78 frames) and running (11 frames). Each is drawn facing you and facing away (truly turned).

## What was looked at

Every frame of both films, from both sides, is on four sheets at four times the game's size. Each frame was looked at on them.
- `checks/every_idle_front.png`
- `checks/every_idle_back.png`
- `checks/every_run_front.png`
- `checks/every_run_back.png`

Also looked at:
- `checks/hands_closeups.png`: each hand, each view, at eight times the game's size, where it is smallest and where its blade is
  most tilted.
- The game-size films beside the Brawler: `assassin_idle_game.gif` and `assassin_walk_game.gif`.

## What measured it, over every frame

- `rule_checks.py`: pixels, colours, bone lengths, joints, feet, and change from frame to frame.
- `measure.ts`: the daggers and the hands, seen and clipping. Numbers in `daggers/measure_after.json`.
- `hands.ts`: the hands by the ruling: size in game pixels, and the dagger seen on both sides of the fist. Numbers in
  `checks/hands_measure.json`.
- `turn_proof.ts`: where the lower fist is from each side.

## The table

| Rule | Standing film | Running film | How it was checked | Frames that fail |
| --- | --- | --- | --- | --- |
| His word: both daggers blade down | PASS | PASS | Measured. No blade points up, except the low dagger in the air during the flip (frames 22 to 27), which is thrown end over end. | none |
| Both daggers seen in every frame | PASS | PASS | Measured: the pixels that change when each dagger is left out. Fewest, lead and low: standing, 11 and 13 facing you, 17 and 10 facing away; running, 26 and 19 facing you, 40 and 18 facing away. | none |
| Pixels 1, crisp | PASS | PASS | Measured. The only see-through pixels in any frame are the cyan edge of light, which is see-through on purpose. | none |
| Pixels 4, light from upper left, three tones | PASS | PASS | Looked, every frame. | none |
| Pixels 5, no black outline, indigo seams, cyan edge | PASS | PASS | Looked, every frame. | none |
| Pixels 7, soft shadow | PASS | PASS | Looked. The film maker puts a soft oval under him in every frame (`film.py`). | none |
| Colour 3 / pillar 4, only cyan glows | PASS | PASS | Measured: 0 pink and 0 gold pixels in all 178 pictures. | none |
| Heroes 1, a body of his own | PASS | PASS | Looked, and beside the Brawler at the game's size. Measured: the knees always bend forward. | none |
| Heroes 2, bold shapes | PASS | PASS | Looked. | none |
| Heroes 5, cloth moves | PASS | PASS | Looked. The cape trails in the run and stirs as he stands. | none |
| Heroes 6, clean bodies | PASS | PASS | Measured, all 178 pictures: no blade, hand, thumb or forearm passes into his head, hood, body, legs, cape or other arm. Also looked. | none |
| Heroes 7, truly turned | PASS (answered) | PASS (answered) | Measured. See answer 2. | none |
| Movement 1, 3, 9 | not in these films | not in these films | There is no blow in either film. | none |
| Movement 4, loose things follow | PASS | PASS | Looked. | none |
| Movement 5, slick | PASS | PASS | Measured: the share of him that changes from frame to frame. Standing: usually 0.08 to 0.09; most at the quick cross, 46 to 47 (0.52 and 0.54); the seam from 77 to 0 is 0.07 to 0.08. Running: usually 0.53 to 0.58, at most 0.64; the seam from 10 to 0 is 0.49 to 0.58. | none |
| Movement 6, alive when still | PASS | n/a | Looked. He breathes, flips and catches the low dagger, crosses the blades and scrapes them. | none |
| Movement 8, feet grip the floor | PASS | PASS | Measured from the toes. Standing: still (0.000). Running: back at the carry speed of 6.01 a frame, with at most 0.07 of slip. Nothing sinks into the floor. | none |
| Movement 10, real fists and wrists (by the ruling on hands) | **FAIL**, 2 frames | PASS | See the hand ruling below. | standing, facing away, left hand: 38 and 46 |
| Animations 1, 3, 5, 8 | not in these films | not in these films | There is no attack or effect. | none |
| How art is made 6, at the phone's size | PASS | PASS | Looked at the game-size films. The daggers, his shape and now his fists read. | none |
| How art is made 7, every check, every frame, from both sides | PASS | PASS | This whole table. The checks are scripts run by hand (above). They are not in the game's test suite, because this is a mock-up. | none |
| How art is made 9, real shapes | PASS | PASS | Looked. | none |
| How art is made 10, beside the Brawler at the game's size | PASS | PASS | Looked. His fists are now of a weight with the Brawler's. | none |
| How art is made 11, how an animation is made | PASS (its hard limits) | PASS (its hard limits) | Measured: no stretch (0.000), elbows 48 to 136 degrees standing and 83 to 133 running, and no slide in the hand. There is no attack yet, so it has no named action or key poses. | none |

## The ruling on hands, number by number

The hands were mended as follows. Nothing else of him changed.
- **Size:** each fist is 1.7 times its first size (the ruling allows a hand drawn bigger than life).
- **Shape:** the fist is a block, its corners rounded only a little.
- **Colour:** the hand is in a worn, lighter tone of the glove's own green leather (`WORNGREENLEATHER`). The cuff keeps the dark
  glove tone and its first size, as a wrist.
- **Marks:** a lit row of knuckles along the top of the fist with a dark band of curled fingers under it, and the thumb in the
  lightest tone.
- **Grip:** the grip is longer, so the dagger shows on both sides of the fist.
- **The cross:** on its way to the cross, the lead hand swings its blade forward and lifts higher over the hood, so the bigger
  fist does not hide its blade.

Hand-frames below are counted per hand per frame: 89 frames × 2 sides × 2 hands = 356.

| Number | Standing | Running | How checked | Frames that fail |
| --- | --- | --- | --- | --- |
| 1. Size: at least 5 across and 4 down, in game pixels | **FAIL**, 2 of 312 hand-frames | PASS | Measured (`hands.ts`), every frame, both views, both hands. The fewest across are 5 or 6 everywhere except where the lead hand passes behind his hood, seen from behind. | standing, facing away, left: 38 (3 by 5) and 46 (3 by 5) |
| 2. Shape: blocky, never a ball | PASS | PASS | Looked at the close-ups and the sheets. A block with lightly rounded corners. | none |
| 3. Marks: lit knuckle row, dark band under it, thumb its own mark, hand apart from what it holds | PASS (not sure, see below) | PASS (not sure) | Looked at the close-ups. The lit row and the dark band show on every fist. The hand is plainly lighter than the near-black hilt. | none counted |
| 4. The handle seen going in and coming out | **FAIL**, 1 frame | PASS | Measured: the dagger is seen in two or more pieces, one on each side of the fist. It is not asked during the flip, when the dagger is in the air. | standing, facing away, left: 38 |
| 5. A wrist | PASS | PASS | Looked. The dark cuff is narrower than the fist. | none |
| 6. An open hand | PASS (looked) | n/a | Looked. In the flip (frames 19 to 31) the low hand is open under the flying dagger: a flat palm, the fingers and the thumb apart. | none counted |
| 7. Measured limits | PASS | PASS | Measured. The dagger is fixed in the fist (each grip sits 1.96 inside its own fist). It turns only with the wrist, at most 55 degrees. No bone stretches, and elbows bend the right way. | none |

## Answers to the second check (review/heroes6-a, of the old b8d628864)

1. **The upper dagger blade up: MENDED.** Both daggers are held blade down.
2. **Heroes 7, "the back view's arm is out at chest height": PASS, answered.**
   - It is the same pose, truly turned.
   - In his body, the lower fist is 2.0 above his hips from both sides (`turn_proof.ts`, frame 0).
   - On the screen it is 7.4 pixels below his hips facing you and 2.0 below facing away. The camera draws a hand that reaches
     forward lower from in front and higher from behind.
   - So it is at hip height on the screen from both sides, not at the chest. His head is drawn 17.6 pixels above his hips.
3. **Movement 10, "hands read as dark blobs": MENDED to the ruling, except 2 frames.** The two frames that still fail are 38 and 46
   from behind, where the lead hand passes behind his hood.

## Not sure

- The marks (number 3) are judged by eye. The thumb is seen as its own lighter mark only where its side faces us. On the hanging
  low hand from behind, it is small.
- The "most tilted" close-ups show the frame where the blade is furthest from straight down. That is the turn of the wrist and
  forearm together, not of the wrist alone.

## Seen, not counted as a fault

In the run, his raised (lead) arm moves only a little: he keeps it up as a guard, so it does not pump. It was not changed, because
this job said movement must not change.
