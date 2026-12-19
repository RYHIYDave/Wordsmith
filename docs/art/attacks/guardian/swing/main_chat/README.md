# The Guardian's swing: the main chat's key poses

For the Guardian's maker (`fix/guardian-redraw`) and the second checker. Made 19 Dec 2026 on the sculpt of `fix/guardian-redraw`
(`src/art/brute2_sculpt.ts`, the same file at 533e3ecab, ac8171c31 and 468834653), read through that branch's own `poseAt`.
This folder is working material: it leaves this branch once the swing is in the game.

## What is here

- `guardian_swing_keys.mjs`: the keys, as a function of the strength (1, 2 or 3) and `BR_STAND`. They are in the maker's own key
  form (`t` in seconds, `e: 'lin'` or eased, `p` a part of a pose; keys carry forward) and are read with the clip
  `{ long: 34 / 30, frames: 35, fps: 30, holds: [[0.3, 0.52]], strikes: [[0.533, 0.6]], guard: true, keys }`. The hit is on frame 18.
- `poses_strength_1.json`, `_2`, `_3`: what `poseAt` gives on each of the 35 frames, with his right fist, right elbow, the club's
  head and each leg's length from hip to ankle. A port is right when it gives these poses to three decimals.

## What each beat must read as

Judged on painted frames from all four sides, each side alone.

- **0 to 4, the fall.** The club's head tips off his right shoulder and falls to hang at his right side (frame 4), his knees
  giving under it, his back foot lifting.
- **5 to 8, the lift; 8 to 16, the coil (held: this is the warning).** His weight goes back and up onto his back foot, his front
  foot is drawn back on its toes, his chest winds away to his right, his head stays turned at the one he means to hit.
  - Strength 1: the club cocked out LEVEL AT HIS RIGHT, his fist at his right side, his chest wound 55 degrees, he upright.
  - Strength 2: his fist drawn back behind his right hip at chest height, the club pointing STRAIGHT BACK, level, his chest
    wound 69 degrees.
  - Strength 3: reared up and arched back, his fist far back and high, the club pointing back and UP 30 degrees, his chest
    wound 84 degrees.
  From every side the club shows its length and sticks out of his outline.
- **17 and 18, the strike (two frames).** His front foot strides, his hips drop and drive, the club comes round low.
  **Contact, frame 18:** dead ahead at a hero's chest, his arm straight (96 in 100), his weight over his front foot, his back heel up.
- **19 to 23, the carry.** The blow carries on round to his LEFT, LEVEL: his arm long through 19 and 20 so the club's head rides a
  wide arc, then his fist comes in across his body as his chest turns on through (80 / 88 / 96 degrees), and the club's head sinks
  as it slows. His fist stays under his chin; the club ends out at his left side, low.
- **24 to 33, back; 34, the stand.** The club's head swings back low across his front like a pendulum and is hoisted over at his
  right onto his shoulder; his back foot is drawn up under him first, then his front foot steps back.

Seen and left as they are (moving frames): frame 2, the club end-on from behind-right as it tips off his shoulder (his stand shows it
so too); strength 1's frame 17, the club end-on at his hip from the front-right; frames 25 and 26 from behind-right, the club hidden
before him; frames 29 and 30 from behind-left, the club's head seen over his head as it is hoisted beyond him; frames 29 to 31 from the
front-right, the club short as it comes across; frames 32 and 33 from behind-right, the club end-on as it comes onto his shoulder.

## Measured

The card of 6551f6414, the body alone, his painted side 0, H 49 (points taken as `tools/guardian_force_points.ts` takes them:
the middle of the club's head; `segsOf(Q).chest([0, 0, 40])`).

| | strength 1 | strength 2 | strength 3 | the live swing | the bar (with the notch) |
|---|---|---|---|---|---|
| the body alone | PASS (15 of 15) | PASS (15 of 15) | PASS (15 of 15) | | |
| the wind-up's path | 1.92 | 2.41 | 3.02 | 1.40 | 0.5 |
| THE STRIKE'S PATH | 1.93 | 2.36 | 2.86 | 0.85 | 1.34 (1.541) |
| the strike's fastest step | 1.05 | 1.42 | 1.50 | 0.85 | 0.46 (0.529) |
| THE BODY GOES WITH THE BLOW | 0.30 | 0.37 | 0.45 | 0.15 | 0.24 (0.276) |
| the strike, frames | 2 | 2 | 2 | 1 | 4 at most |
| after the hit, of the strike's fastest | 0.37 | 0.27 | 0.26 | 0.95 | 0.5 at most |
| carries on after the hit, as the tool counts | 3.16 | 3.18 | 3.19 | 1.19 | 0.59 |
| carries on after the hit, to its slowest frame (24) | 0.80 | 0.82 | 0.82 | 1.19 | |

The three strengths, unrounded: the strike's path 1.932 -> 2.357 -> 2.858 (1.220 and 1.212 times); the body 0.303 -> 0.369 ->
0.448 (1.218 and 1.212 times). The margins are thin: after any change, check the unrounded numbers.

At contact the club's head is 68.6 / 69.1 / 69.7 of his lengths ahead (2.33 / 2.35 / 2.37 tiles), 0.7 to his right of dead ahead, 23
up (a hero is 35 of these tall). The longest leg is 22.1 / 22.9 / 24.3 (frame 16, his right) of the 24.5 a leg has. The wrist never
turns the club: on every frame of all three strengths the club lies where its key asks.

## Facts the poses are built to

1. **The screen.** In his painted side 0 a point (x ahead, y to his left, z up, his own lengths) is drawn at
   `sx = 0.543 (x + y)`, `sy = 0.2715 (x - y) - 0.665 z` game px. He is painted 1.33 times his pose lengths (`GUARD_K`); a tile
   is 39.19 of the painted lengths.
2. **The game's reach.** The game begins this blow when the hero is within about 2.07 tiles and lands it within about 2.82. The
   club's head must land dead ahead at 2.2 to 2.4 tiles, at a hero's chest.
3. **Legs.** The sculpt draws a leg from hip to ankle however far apart a pose puts them: it STRETCHES a leg silently. A leg is
   24.5 long (thigh 12.5, shin 12). Measure hip to ankle (`jointsOf`) on every frame of every clip, and never let it pass 24.5.
4. **A foot on its toes.** A foot rocked onto its toes by `toe` (0 to 1, 50 degrees at 1) needs its ankle raised and moved forward,
   or its toes go under the floor: the `onToes` formula in the keys file.
5. **The wrist's rule.** The sculpt keeps the club 29 to 105 degrees off his forearm's line and turns it when a key asks otherwise.
   Every key here asks for a direction the wrist allows, so asked and got are the same on every frame. Keep it so.
6. **The four camera lines.** Seen from him the four painted sides' eyes are at 315 degrees (side 0, front-right), 225 (side 1,
   behind-right), 45 (side 2, front-left) and 135 (side 3, behind-left), each 30 degrees up. A club pointing within about 45 degrees
   of one of those lines, or of the line straight away from one, shows as a ball on his fist in that side. A HELD club keeps 45
   degrees or more from all eight; level and pointing dead ahead, to a side or straight back is the safe ground.
7. **His face from the front-left.** After the hit his chest is turned to his left and his head hangs low and forward. Anything at
   his left-front at the height of his chin or above (a fist, the haft, the club's head) lies at or on his face from the front-left.
   Four finishes with the club raised at his left were painted and turned down for this. The finish stays level and low.
8. **How the card counts the carry.** It adds the weapon's steps after the hit until the first step under a fiftieth of his
   height. This swing never quite stops before it turns back, so the tool's count runs on into the walk back (3.16 to 3.19). The
   true carry, to the slowest frame, is 0.80 to 0.82.

## Rulings (the main chat, 19 Dec 2026, before the swing is drawn: the standard's 2.4)

1. **`replaces`: the strike's frame count and the reach are left out,** as the maker asked. The live strike is one frame because
   the game's hit frame sits in the middle of its arc; the live card's target is laid on the club's head.
2. **`replaces`: the carry after the hit (`followPath`) is left out, for this swing.** The live swing's 1.19 is made of one
   strike-speed step after its hit frame (0.81 of its height; its pace after the hit is 0.95 of its fastest, and the bar is 0.5):
   its hit frame sits in the middle of its arc. A new swing must land at the end of its strike and be calm after, so that travel
   is in this swing's strike path instead (1.93 to 2.86 against 0.85). Strike and carry together are 2.7 to 3.7 of his height
   against the live 2.04. The standing bar for the carry (0.59) holds and is met by the true count (0.80 to 0.82). The report
   says so in its first line: `replaces: none smaller YES, but the carry after the hit, left out by the main chat's ruling of 19 Dec`.
3. **The charge stays parked.** It is a new kind of attack: three strengths of the gather and the launch, his pick. Its rows are
   ruled on after the swing is approved.
4. **The slam goes back for three mends, its sizes kept** (none smaller than at 468834653): both legs are longer than a leg on
   frames 10 to 23 (up to 26.7 of 24.5); his toes are under the floor on frames 8 to 23 (by up to 5.1); from the front-right the
   club's head is at his face on frame 31 and over it on frame 32: take the heave up at his right side.
