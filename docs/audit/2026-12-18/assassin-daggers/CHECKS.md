# The Assassin: checked against the art rulebook (18 Dec 2026)

This checks the films as they now stand, with both daggers held blade down. The hands were also mended to the dispatcher's ruling
on hands at a hero's size (18 Dec, 10:54 Eastern).

There are two films: standing ready (78 frames) and running (11 frames). Each is drawn facing you and facing away (truly turned).

## What was looked at

Every frame of both films, from both sides, is on four sheets at four times the game's size (each of the game's pixels drawn 4 by 4).
Each frame was looked at on them.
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
- `thumbs.ts`: how much of each thumb is seen, every frame (`checks/thumbs_seen.txt`).
- `turn_proof.ts`: where the lower fist is from each side.

## The table

| Rule | Standing film | Running film | How it was checked | Frames that fail |
| --- | --- | --- | --- | --- |
| His word: both daggers blade down | PASS | PASS | Measured. No blade points up, except the low dagger in the air during the flip (frames 22 to 27), which is thrown end over end. | none |
| Both daggers seen in every frame | PASS | PASS | Measured: the pixels that change when each dagger is left out. Fewest, lead and low: standing, 16 and 13 facing you, 16 and 11 facing away; running, 25 and 19 facing you, 38 and 16 facing away. | none |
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
| Movement 5, slick | PASS | PASS | Measured: the share of him that changes from frame to frame. Standing: usually 0.08 to 0.09; most at the quick cross, 46 to 47 (0.50 and 0.52); the seam from 77 to 0 is 0.06 to 0.07. Running: usually 0.55 to 0.58, at most 0.64; the seam from 10 to 0 is 0.49 to 0.58. | none |
| Movement 6, alive when still | PASS | n/a | Looked. He breathes, flips and catches the low dagger, crosses the blades and scrapes them. | none |
| Movement 8, feet grip the floor | PASS | PASS | Measured from the toes. Standing: still (0.000). Running: back at the carry speed of 6.01 a frame, with at most 0.07 of slip. Nothing sinks into the floor. | none |
| Movement 10, real fists and wrists (by the ruling on hands) | **FAIL** | **FAIL** (thumb) | See the hand ruling below: numbers 1, 3, 4 and 6 fail in some frames. | see below |
| Animations 1, 3, 5, 8 | not in these films | not in these films | There is no attack or effect. | none |
| How art is made 6, at the phone's size | PASS | PASS | Looked at the game-size films. The daggers, his shape and now his fists read. | none |
| How art is made 7, every check, every frame, from both sides | PASS | PASS | This whole table. The checks are scripts run by hand (above). They are not in the game's test suite, because this is a mock-up. | none |
| How art is made 9, real shapes | PASS | PASS | Looked. | none |
| How art is made 10, beside the Brawler at the game's size | PASS | PASS | Looked. His fists (about 6 by 6) are now near the Brawler's (about 7 by 8). | none |
| How art is made 11, how an animation is made | PASS (its hard limits) | PASS (its hard limits) | Measured: no stretch (0.000), elbows 48 to 136 degrees standing and 83 to 133 running, and no slide in the hand. There is no attack yet, so it has no named action or key poses. | none |

## The ruling on hands, number by number

### Scale corrected

The pictures are at the game's own grain: `film.py` lays them on the floor unscaled. So one picture pixel is one game pixel. The
second checker said so, and it is right.
- My first report (2b8c24213) counted two picture pixels to a game pixel. Its hand sizes in game pixels were half the truth, and its
  "four times" sheets were two times.
- At that report's 1.7 times, the fists were about 10 game pixels across, bigger than the Brawler's 7 by 8.
- Now the fists are 1.4 times their first size, about a third bigger, as the ruling allows. Most are about 6 by 6 game pixels of
  leather, not counting the seam round them.
- The sheets are now four times the game's size, and the close-ups eight times.

### What was mended

Nothing else of him changed.
- **Shape:** the fist is a block, its corners rounded only a little.
- **Colour:** the hand is in a worn, lighter tone of the glove's own green leather (`WORNGREENLEATHER`). The cuff keeps the dark
  glove tone and its first size, as a wrist.
- **Marks:** a lit row of knuckles along the top of the fist with a dark band of curled fingers under it. The thumb is lit leather
  of its own stuff, so a seam is drawn between it and the fist.
- **The open hand (in the flip):** three fingers apart, and the thumb spread out from them.
- **Grip:** the grip is longer, so the dagger shows on both sides of the fist.
- **The cross:** on its way to the cross, the lead hand swings its blade forward and lifts higher over the hood, highest early on.
  So the bigger fist does not hide its blade, and the thumb stays clear of the hood.

### The table

Hand-frames are counted per hand per frame: 89 frames × 2 sides × 2 hands = 356, of which 312 are standing.

| Number | Standing | Running | How checked | Frames that fail |
| --- | --- | --- | --- | --- |
| 1. Size: at least 5 across and 4 down, in game pixels | **FAIL**, 3 of 312 hand-frames | PASS | Measured (`hands.ts`): the hand's own leather, every frame, both views, both hands. Every other hand-frame is at least 5 by 4. Most are 6 by 6. | standing, facing away, left: 38 (2 by 5) and 46 (3 by 5), passing behind his hood; standing, facing you, right: 37 (4 by 7) |
| 2. Shape: blocky, never a ball | PASS | PASS | Looked at the close-ups and the sheets. | none |
| 3. Marks: lit knuckle row with a dark band under; the thumb its own mark; the hand apart from what it holds | PASS facing you; **FAIL** facing away, some frames | PASS facing you; **FAIL** facing away, right hand | Knuckle row and tone: looked at the close-ups. The thumb: measured (`thumbs.ts`, `checks/thumbs_seen.txt`), its own pixels seen. Facing you: at least 2 in every frame of both films. Facing away, under 2 in the frames listed. There the thumb is likely on his far side, but that is not measured, so they are counted as fails. | standing, facing away: left 38, 39, 40, 46; right 1, 2, 10, 19, 77. Running, facing away, right: 1, 3 to 9 |
| 4. The handle seen going in and coming out | **FAIL**, 2 frames | PASS | Measured: the dagger is seen in two or more pieces, one on each side of the fist. It is not asked during the flip. | standing, facing away, left: 38 and 46 |
| 5. A wrist | PASS | PASS | Looked. The dark cuff is narrower than the fist. | none |
| 6. An open hand: thumb apart, fingertips as more than one mark | NOT SURE, counted **FAIL** | n/a | Looked, at 8x (close-ups "open, in the flip", frame 24, both sides). Three fingers are now drawn apart. From behind, dark lines between them show. From in front they mostly run together. | the flip, 20 to 30 |
| 7. Measured limits | PASS | PASS | Measured. The dagger is fixed in the fist: it is built through the fist, and at frame 0 each grip is inside its own fist by 1.58. It turns only with the wrist, at most 55 degrees. No bone stretches, and elbows bend the right way. | none |

## Answers to the second check (review/heroes6-a, of the old b8d628864)

1. **The upper dagger blade up: MENDED.** Both daggers are held blade down.
2. **Heroes 7, "the back view's arm is out at chest height": PASS, answered.**
   - It is the same pose, truly turned.
   - In his body, the lower fist is 2.0 above his hips from both sides (`turn_proof.ts`, frame 0).
   - On the screen it is 7.4 pixels below his hips facing you and 2.0 below facing away. The camera draws a hand that reaches
     forward lower from in front and higher from behind.
   - So it is at hip height on the screen from both sides, not at the chest. His head is drawn 17.6 pixels above his hips.
3. **Movement 10, "hands read as dark blobs": mostly MENDED.** They are no longer blobs. They are lit blocks with a knuckle row,
   apart from the hilt. Still failing: number 1 in 3 frames, number 4 in 2 frames, the thumb mark (3) in some frames facing away, and the open hand
   (6). See above.

## Not sure

- The marks (number 3) are judged by eye. The thumb is seen as its own lighter mark only where its side faces us. On the hanging
  low hand from behind, it is small.
- The "most tilted" close-ups show the frame where the blade is furthest from straight down. That is the turn of the wrist and
  forearm together, not of the wrist alone.

## Seen, not counted as a fault

In the run, his raised (lead) arm moves only a little: he keeps it up as a guard, so it does not pump. It was not changed, because
this job said movement must not change.
