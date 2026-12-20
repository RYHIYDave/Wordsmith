# The Guardian's swing: the main chat's THIRD key poses (19 Dec 2026)

Not in the game. Poses only, for the artist's branch (`fix/guardian-redraw`) to port as they are, at the owner's word.
This folder is deleted from the main chat's branch before that branch rides to `main`.

## The files

- `guardian_swing_keys.mjs`: the keys. `swingKeys(strength 1|2|3, BR_STAND)` gives `{ keys, holds, strikes, contact, endsOn }`.
  No environment reads; every number is in the file.
- `poses_strength_1.json`, `_2`, `_3`: the pose on every one of the 35 frames (the sculpt's `poseAt` at frame / 30), with his right
  fist, right elbow, the club's head and each leg's length, to three decimals. The same form as the second poses' files, so
  `tests/guardian_swing_port.test.ts` reads them as they are.

## Why a third set

The artist's port of the second poses (`ef85faa96`) matched every number, and its own close look failed it on two readings:

1. The carry after the hit: his fist lay against his jaw and tusk (front-right frames 21 to 24 at every strength, behind-left 19 to 24
   at strength 3). It read as a fist held up to his mouth.
2. The held wind-up from the front-left at strengths 1 and 2: his fist sat on the crown of his head with the club rising out of it.
   It did not read as a club cocked back behind him.

Both were right. Both are re-posed here.

## What changed, and what did not

- AFTER THE HIT (frames 19 to 26). His chest turns on to 102 degrees (108 at strength 3; it was 88 and 96), his head following. The
  club's head sinks low at his left (`HDZ`, `BDZ`). His head LIFTS as the club passes under it (`headUp` 38 on frames 19 and 20, easing
  to 26; he stands at 14) and his jaw nearly shuts. His eyes stay on the one he hit a frame longer (`headTurn` -45, -42). Frame 21's
  chest turn is 85 (87 at strength 3) so that his fist is within his reach. At strength 3 his hips turn to 46 (not 51) and keep 0.426 of his chest's turn
  on the way back, so that his trailing leg is not stretched.
- FRAME 19's CHEST IS NOT CHANGED (hip, lean, twist, hipTwist, roll): the card's body range is taken between frames 16 and 19.
- THE WIND-UP AT STRENGTHS 1 AND 2. The club is cocked straight BEHIND him (`W` 180), as at strength 3, in smaller sizes: strength 1
  his fist at [-33.3, -13.4, 51.4] from his hips, the club hanging 30 degrees down behind him; strength 2 at [-36.6, -13.4, 48.7], the
  club 4 degrees down; strength 3 as it was ([-42, -8, 59], raised 30).
- THE THREE STRENGTHS RE-BALANCED on the strike's first frame (17): at strength 1 his fist is raised (z 46) and the club re-aimed to
  [290, 12] (`RE` row 17); at strength 3 his fist is at [10, -43, 38] and the club raised 12 (was [12, -41, 39] and 22).
- HIS FREE LEFT HAND. On frames 22 to 25 and 29 the place asked lay past his arm's reach as his chest turns on (0.1 to 2.7 short). The
  table `HL` now asks the place his fist is drawn at. No picture changes (40 of the frames concerned, at strengths 1 and 3 from
  all four sides, were painted again: the same, pixel for pixel).
- UNCHANGED: frames 0 to 4, the contact frame (the club's head 68.6 / 69.1 / 69.7 ahead, 0.71 to his right, 23.09 up), the way the club
  lies on the way back (frames 27 to 33), strength 3's wind-up, the stand.

## Measured

On the main chat's copy of the sculpt (`533e3ecab`) and of `tools/force_card.mjs` (`6551f6414`): the body alone, the card's side
(front-right), class BOSS, H 49. Run on this folder's clean file itself.

| | strength 1 | strength 2 | strength 3 | the bar |
|---|---|---|---|---|
| the card's rows (body alone) | PASS 15 of 15 | PASS 15 of 15 | PASS 15 of 15 | |
| hit path (strikePath), unrounded | 2.0491 | 2.4686 | 2.9809 | 1.541; each step 1.2 times: 1.2047, 1.2075 |
| body range, unrounded | 0.3028 | 0.3693 | 0.4476 | 0.276; each step 1.2 times: 1.2197, 1.2120 |
| fastest step (strikePeak) | 1.06 | 1.42 | 1.55 | 0.529 |
| wind-up path | 2.30 | 2.56 | 3.04 | 0.5 |
| strike | 2 frames | 2 frames | 2 frames | 4 at most |
| calm after | 0.37 | 0.27 | 0.25 | 0.5 at most |
| carry after the hit, contact to the slowest frame (24) | 0.74 | 0.74 | 0.74 | 0.59 (the second poses: 0.82) |
| longest leg, hip to ankle | 22.1 | 22.9 | 24.3 | 24.5 at most |
| the back of his hand's biggest turn in a frame | 54 | 54.5 | 55 | 60 at most (frame 3, as in the second poses) |
| his wrist's angle, least to most | 34 to 105 | 34 to 104 | 32 to 104 | the rule keeps 29 to 105 |
| the club into him, at the most | 0.3 | 0.3 | 1.8 | 3.5 (the test's); 1.8 is the haft's butt at his left thigh, frame 25 |

His right fist is where it is asked on every frame but 15 (1 short in the hold, by design, as before). His left fist is where it is
asked on frames 5 to 31 (0 to 4 and 32 to 34 are the stand's own hand). The club is never turned by the wrist's rule (asked is got).

THE MARGINS OF THE THREE STRENGTHS ARE TIGHT (1.2047 and 1.2075 against 1.2). Frames 16 to 19 must be ported exactly and not tuned.
The card's top of the strike is frame 16; the hit path is steps 17 and 18.

Not run here: the whole card with the game's effects (`fx`), the artist's own tests, the game's check.

## The main chat's look, and its rulings

Every frame, each of the four painted sides alone, at each strength (420 paints), and close crops (ten times the game's size) of his
jaw and fist on frames 19 to 29 and of his fist by his thigh on 23 to 27.

1. FRONT-RIGHT AND FRONT-LEFT: clear daylight between his jaw and his fist on every frame after the hit. His face is never covered.
   From 21 on, from the front-right, his back is turned and the club comes out at waist height.
2. BEHIND-LEFT, frames 19 to 25: his swinging (right) forearm crosses in front of his throat. Its bracer lies under his chin, their
   outlines meeting, and on 21 to 24 the tip of his lower tusk meets the bracer's top. In the round his fist is about 30 of his lengths
   below his eyes. RULED NATURAL: the finish of a one-handed forehand, his chin over the swinging arm. Judge there only this: nothing
   shows through, and his FIST is below and beyond the bracer, never at his mouth (on 19, one frame, the arm is long ahead and the
   fist's top is 2 to 3 game pixels under his tusk).
3. BEHIND-LEFT, frames 26 to 29 (the way back): his far fist passes behind his head (8 to 23 lengths beyond it). On 27 it shows just
   under his snout, on 28 it is half hidden, on 29 hidden, the club's head over his head. In-between frames, the same path as the second
   poses. RULED ACCEPTABLE.
4. THE CLUB END-ON, one frame each, where the round-house crosses a camera's line: front-right 17, behind-right 19, behind-left 29;
   on the way back front-right 29 and 30; behind-right 31 to 34 is the stand's own.
5. FRONT-LEFT 5 and 6: the club passes behind his head. BEHIND-RIGHT 21 to 25: the club is beyond his body, its head showing past his
   pauldron.
6. THE HELD WIND-UP (frame 12) from all four sides at each strength reads as a club drawn back behind him. From the front-left,
   strength 2 shows his arm raised behind him as strength 3 does; strength 1's fist sits beyond his far shoulder, the club pointing back.
