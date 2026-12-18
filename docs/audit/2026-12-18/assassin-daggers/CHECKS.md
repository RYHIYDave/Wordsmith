# The Assassin: checked against the art rulebook (18 Dec 2026)

**Overall: FAIL.** Most of it passes; these points still fail:
- the hands' knuckle row at eight times;
- the open hand in the flip;
- the thumb, from behind, in some frames;
- the lead fist on its way into the cross, from behind;
- the handle through the fist at standing 35 and 38, from behind.

Each is in the tables below.

This checks the films as they now stand:
- both daggers held blade down;
- the hands mended to the dispatcher's ruling on hands as made clearer (18 Dec, after 11:36 Eastern);
- the raised fist moved so it no longer sits on the hood from behind.

There are two films: standing ready (78 frames) and running (11 frames). Each is drawn facing you and facing away (truly turned a
quarter round, as the Brawler's back is drawn). The pictures are at the game's own grain: one picture pixel is one game pixel.

## What was looked at

Every frame of both films, from both sides, was looked at on four sheets at four times the game's size:
- `checks/every_idle_front.png`
- `checks/every_idle_back.png`
- `checks/every_run_front.png`
- `checks/every_run_back.png`

Also looked at:
- `checks/hands_closeups.png`: each hand, each view, at eight times, where smallest seen whole and where its blade is most tilted.
  Also the cross from behind and the open hand in the flip.
- The game-size films beside the Brawler: `assassin_idle_game.gif` and `assassin_walk_game.gif`.

## What measured it, over every frame

- `rule_checks.py`: pixels, colours, bones, joints, feet, and change from frame to frame.
- `measure.ts`: daggers and hands, seen and clipping. Numbers in `daggers/measure_after.json`.
- `hands.ts`: hand size in game pixels (the hand's own leather), and the dagger seen on both sides of the fist. Numbers in
  `checks/hands_measure.json`.
- `thumbs.ts`: the thumb's own pixels seen. Results in `checks/thumbs_seen.txt`.
- `knob.ts`: from behind, the frames where the lead fist touches the hood. Results in `checks/fist_on_hood.txt`.
- `turn_proof.ts`: where the lower fist is from each side.

## The table

| Rule | Standing film | Running film | How it was checked | Frames that fail |
| --- | --- | --- | --- | --- |
| His word: both daggers blade down | PASS | PASS | Measured. No blade points up, except the low dagger in the air during the flip (22 to 27). | none |
| Both daggers seen in every frame | PASS (thin at 35) | PASS | Measured. Fewest pixels, lead and low: standing, 14 and 13 facing you, 3 and 11 facing away; running, 25 and 19 facing you, 47 and 16 facing away. The 3 is standing frame 35 from behind, as the lead blade starts across to the cross. Frame 36 has 8. | thin: standing 35 from behind (3 pixels) |
| Pixels 1, crisp | PASS | PASS | Measured. The only see-through pixels are the cyan edge of light. | none |
| Pixels 4 and 5, light, seams, edge | PASS | PASS | Looked, every frame. | none |
| Pixels 7, soft shadow | PASS | PASS | Looked (`film.py` lays it). | none |
| Colour 3 / pillar 4, only cyan glows | PASS | PASS | Measured: 0 pink and 0 gold pixels in all 178 pictures. | none |
| Heroes 1, 2, 5 | PASS | PASS | Looked. Measured: knees always bend forward. | none |
| Heroes 6, clean bodies | PASS | PASS | Measured: no blade, hand, thumb or forearm passes into him in any frame. | none |
| Heroes 7, truly turned | PASS | PASS | Measured (`turn_proof.ts`). The second checker withdrew its fault. | none |
| Movement 1, 3, 9 | not in these films | not in these films | There is no blow. | none |
| Movement 4, loose things follow | PASS | PASS | Looked. | none |
| Movement 5, slick | PASS | PASS | Measured. Standing: usually 0.08 of him changes a frame; most at the quick cross (46 to 47, 0.48 to 0.53); the seam 77 to 0 is 0.06 to 0.07. Running: 0.54 to 0.62; the seam 10 to 0 is 0.50 to 0.59. | none |
| Movement 6, alive when still | PASS | n/a | Looked. | none |
| Movement 8, feet grip the floor | PASS | PASS | Measured: still standing (0.000); running, at most 0.07 of slip a frame against the carry. | none |
| Movement 10, real fists and wrists | **FAIL** | **FAIL** | See the hand ruling below. | see below |
| Animations 1, 3, 5, 8 | not in these films | not in these films | There is no attack or effect. | none |
| How art is made 6, 7, 9, 10 | PASS | PASS | Looked at the game-size films and on all sheets. This table is check 7. His fists are near the Brawler's. | none |
| How art is made 11 | PASS (its hard limits) | PASS (its hard limits) | Measured: no stretch (0.000); elbows 48 to 136 degrees standing and 83 to 111 running; nothing slides in the hand. | none |
| The dispatcher's fault: the raised fist on the hood like a knob, from behind | **FAIL**, 2 frames | PASS | The guard was moved: the lead fist is out wide at shoulder height, beside the hood, its elbow out. The run's lead fist was moved the same way. Measured (`knob.ts`): from behind, the fist touches the hood only in standing 36 to 42 and 46. Looked at those: 37 to 46 is the cross, the fist at his cheek, partly hidden by his head (ruling B: not a fault). At 35 and 36, on the way to the cross, the fist passes over the top of the hood. | standing 35 and 36 from behind |

## The ruling on hands, as made clearer

### What was mended

- **Size:** each fist is 1.4 times its first size, within the ruling's "up to about twice life". Measured, the fists seen whole are
  most often 7 by 7 game pixels of leather. The Brawler's are about 7 by 8.
- **Shape:** a block with square corners.
- **Tone:** a worn, lighter tone of the glove's own green (`WORNGREENLEATHER`), plainly apart from the near-black hilt.
- **Knuckles:** a lit ridge of knuckles of its own stuff, the lightest green, across the back of the fist, with a darker band of
  curled fingers under it.
- **Thumb:** of its own stuff and tone.
- **Wrist:** the dark cuff kept small.
- **Grip:** longer, so it shows through the fist.
- **Open hand:** three fingers apart and the thumb spread out.

### The table

Hand-frames are counted per hand per frame: 356 in all.

| Number | Standing | Running | How checked | Frames that fail |
| --- | --- | --- | --- | --- |
| A. Size, where seen whole: at least 4 by 5, never a mitt | PASS | PASS | Measured (`hands.ts`). 352 of 356 hand-frames are at least 5 by 4. Of the other 4, three are the lead fist going behind his head at the cross from behind (standing 37, 38, 46): not seen whole, so not counted (B). The fourth is standing 37 facing you, the right hand by the left fist at the cross: 4 by 7 and part covered. Looked: none is a mitt. Most are 7 by 7, near his face's width but not wider. | none counted |
| B. What shows of a part-hidden hand is not a ball, blob or dot | **FAIL**, 2 frames | PASS | Looked at the sheets and the close-ups. | standing 35 and 36 from behind (see the knob row) |
| C. Marks at eight times, wherever the fist is seen whole | **FAIL** (the knuckle row) | **FAIL** (the knuckle row) | Looked at the close-ups. Tone apart from the hilt: PASS. Wrist: PASS. The thumb: its own pixels are seen in every frame facing you, at least 2 (`thumbs.ts`). Facing away it is under 2 in some frames, where it is mostly on his far side. The knuckle row: the lit ridge shows as light pixels across the fist in some fists (e.g. standing 37 and run 3, facing you). In others it is broken up by the seams round it, and does not read as a clean row of 2 or 3 lit pixels with a darker band under it. | knuckle row: many fists, both films; thumb: standing from behind, left 0, 30 and the cross; right 1, 2, 9, 10, 13, 19, 31, 62, 77; run from behind, right 1 and 3 to 9 (likely on the far side: not measured) |
| D. The handle in and out of the fist, where the fist is seen from its side | **FAIL**, 2 frames | PASS | Measured: the dagger seen on both sides of the fist. It is not asked during the flip. | standing 35 and 38 from behind |
| Blocky, never a ball | PASS | PASS | Looked. | none |
| The open hand: the thumb apart, fingertips as more than one mark | **FAIL** | n/a | Looked at eight times (frame 24, both sides). From behind, dark lines between the three fingers show. From in front they run together, and the thumb does not stand apart. | the flip, 20 to 30 |
| 7. Measured hold | PASS | PASS | Measured. The dagger is built through the fist and turns only with the wrist, at most 55 degrees. No bone stretches, and elbows bend the real way. | none |

## Answers to the second check (review/heroes6-a)

1. **Upper dagger blade up:** MENDED.
2. **Heroes 7:** withdrawn by the checker.
3. **Hands:** in part mended. See the hand tables above for what still fails.

## Seen, not counted as a fault

In the run, his raised (lead) arm moves little: he keeps it up as a guard.
