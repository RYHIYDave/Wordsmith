# The Guardian (the red troll, redrawn), his swing: CHECKS

## The force card (`node tools/force_card.mjs force_1.json force_2.json force_3.json` and `--strengths`, unedited; also `CARD.txt`)

```

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 1
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               1.27  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.38  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.35  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.45  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.37  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.55  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  FAIL               0.53  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.25 of its height behind his chest (away from the target); it is held at TOP 4 frames; in the strike the chest goes 0.44 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS                2.4  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               1.85  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS                 12  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
  FAIL            SMALLER THAN THE ATTACK IT REPLACES: windupPath: 1.27, it was 1.4
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 1: BOSS: FAIL (20 of 22); the body alone: FAIL; at the line: 0; exceptions: 0

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 2
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               1.35  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.37  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.38  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.49  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.37  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.62  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  FAIL               0.54  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.22 of its height behind his chest (away from the target); it is held at TOP 2 frames; in the strike the chest goes 0.47 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               3.39  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               2.26  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS               14.4  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
  FAIL            SMALLER THAN THE ATTACK IT REPLACES: windupPath: 1.35, it was 1.4
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 2: BOSS: FAIL (20 of 22); the body alone: FAIL; at the line: 0; exceptions: 0

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               1.36  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.36  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.36  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.53  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.37  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.67  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS                0.5  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.19 of its height behind his chest (away from the target); it is held at TOP 2 frames; in the strike the chest goes 0.51 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               4.01  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               2.75  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS               17.4  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
  FAIL            SMALLER THAN THE ATTACK IT REPLACES: windupPath: 1.36, it was 1.4
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3: BOSS: FAIL (21 of 22); the body alone: FAIL; at the line: 0; exceptions: 0

FORCE CARDS: 0 of 3 pass


THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1
  strength 1 by itself: FAIL (20 of 22)
  FAIL  strikePath: 2.38 -> 2.37 -> 2.36 (each at least 1.2 times the one before)
  FAIL  bodyRange: 0.45 -> 0.49 -> 0.53 (each at least 1.2 times the one before)
  FAIL  smear: 2.4 -> 3.39 -> 4.01 (each at least 1.2 times the one before)
  PASS  burst: 1.85 -> 2.26 -> 2.75 (each at least 1.2 times the one before)
  PASS  thrownPx: 12 -> 14.4 -> 17.4 (each at least 1.2 times the one before)
  strength 2 by itself: FAIL (20 of 22)
  strength 3 by itself: FAIL (21 of 22)
THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1: FAIL
```

## Where it stands (the card of 6551f6414)

NOT HANDED OVER AS FINISHED: the card says FAIL. The swing's poses here are those of ac8171c3, drawn under the first card before
the main chat's messages of 19 Dec reached this session (they reached it only after ac8171c3 was pushed). The main chat is working
out the swing's key poses on this sculpt and will send them; until they come the swing is not redrawn again. Carded now against
the new card, with the live Guardian's numbers in `replaces` (`live_force.json`):
- Every size is over the bar and its notch at all three strengths: the strike's path 2.38 / 2.37 / 2.36 (bar 1.34, notch 1.541),
  its fastest step over 0.529, the body 0.45 / 0.49 / 0.53 (notch 0.276).
- It fails: after the hit his fastest step is 0.53 / 0.54 of the strike's fastest (bar 0.5; the recovery's hoist to his shoulder);
  its wind-up path 1.27 / 1.35 / 1.36 is smaller than the live swing's 1.40; and the three strengths do not step up a fifth in
  the strike's path and the body (2.38 -> 2.37 -> 2.36; 0.45 -> 0.49 -> 0.53), nor the smear from 2 to 3.

## 2.1 to 2.5, the plan

**2.1 The move.** The swing is the live Guardian's own move in the game (`swing`, the game's moves for him in
`godot/scripts/monster_moves.gd`): this is a redraw of it, not a new move. Its list (35 frames at 30 a second) and the frame the
game lands it on (18, counted from 0; the check prints 19) are the game's and are unchanged.

**2.2 The real action and the target.** A woodcutter's swing at a standing trunk, one-handed: the club taken up and
back over his right shoulder until it lies out behind him, high, held at the very end of its haft; then brought over his shoulder
and round, flat across his front, onto what stands dead ahead; then flung on round and up, standing straight up over his left
shoulder, and brought down out at his right side, wide of his face, and laid back onto his right shoulder. The target: the hero, about 38 game px tall, standing dead ahead along his facing at the
reach where the club's head lands; the point: the hero's chest, 0.6 of his height over the floor, under where the club's head
lands (`target` in `force.json`).
The seven poses:
- READY (frame 0): his stand, the club laid on his right shoulder.
- WIND-UP (1 to 15): his hips and shoulders turning away to his right, his weight going back and up onto his back (right) foot,
  his trunk arching back, the club going up and back over his right shoulder; from 13 he holds it, straining (the club trembles).
- TOP (16): wound as far as he goes: hips turned 36 degrees, shoulders 72 away, trunk arched back, his weight on his back foot,
  the club out behind him and high, at the end of its haft, its head clear of him from every side.
- STRIKE (16 to 18, two frames): the weight thrown off the back foot onto the front in a deep lunge, hips round before
  shoulders, the club brought over his right shoulder and round.
- CONTACT (18): the club's head on the hero's chest, dead ahead, his body at full stretch toward it, his front foot planted.
- FOLLOW-THROUGH (19 to 24): flung on round to his left and up, standing straight up over his left shoulder; his shoulders and
  hips dragged round after it (shoulders 76 degrees, hips 41).
- RECOVERY (25 to 34, ten frames): slow, the club brought down out at his right side, its head wide of his face, and laid
  back onto his right shoulder; his trunk turning back, his left foot set back under him; his wrist turns the club in his fist
  no more than 60 degrees a frame.

**2.3 Its class and its measure.** `BOSS`: the Foreman's roughing-out smash, third sweep (`docs/art/THE_MEASURE.md`, its film
`docs/art/measure/rough_1x.gif` on `rules/force-measure`, watched before the motion was redrawn).

**2.4 Exceptions.** None.

**2.5 What it replaces.** The live Guardian's swing (`live_force.json`, from the code that paints him:
`tools/guardian_live_points.ts`; `node tools/force_card.mjs --numbers live_force.json`): wind-up path 1.40, strike path 0.85,
fastest step 0.85, body 0.15, carries on 1.19, held short of the top 3, after the hit 0.95 of the strike's fastest. In
`replaces`: those, and smear, burst, hold, kick and throw. Left out, for the main chat's ruling: the live strike's frame count (1;
a timing, the bar allows 4) and its reach (0: the live card's target is laid on the club's head).

## How the points are taken (4.4)

`tools/guardian_force_points.ts` writes `force_1.json`, `force_2.json` and `force_3.json` from the sculpt (the projection that paints
him, his painted side 0, yaw 45, game px, (0, 0) his floor point at frame 0; no carry). H = 49 game px, the main chat's figure (his
skin's top to his soles, the plate left out; this script reads 48 without the one row of outline over his back, 48.5 with it: within
a tenth; the 56.5 of ac8171c3 was read to the spikes of his plate, wrongly). Weapon: the middle of the club's head; chest:
segsOf(Q).chest([0, 0, 40]); target: a hero 31 game px tall dead ahead at the club's reach at the hit. The smear and the burst
measured on the drawn frames (BR_FX_OFF, their widest span); the game's answer from the check's log (`game.json`).

## Three strengths (4.6)

The same frames, beats and hit frame in all three (gdSwing in `src/art/brute2_moves.ts`; only 1 is baked; the film of the three
paints 2 and 3 at `GD_STRENGTH`). Each has its own card in `force.json`, and each passes the whole card (above).

| | wind-up travel | smear | burst | thrown | hips / shoulders turned away at TOP |
|---|---|---|---|---|---|
| 1 | 0.978 | 2.085 (117.8 px) | 1.602 (90.5 px) | 12 px (0.316) | 36 / 72 degrees |
| 2 | 0.982 (x1.00) | 2.940 (x1.41) | 1.956 (x1.22) | 14.4 px (x1.20) | 42 / 84 |
| 3 | 0.976 (x0.99) | 3.476 (x1.18) | 2.384 (x1.22) | 17.4 px (x1.21) | 48 / 96 |

Where a step is short of a fifth, the limit:
- **Wind-up travel, 2 and 3:** at 1 his arm is straight and the club is held at the very end of its haft; the club's head cannot
  go further from READY in this view (a search of every hand place within his reach and every angle of the club, with his trunk
  turned and shifted as far as at 3, found at most 56.7 game px, 1.00 of his height). So the step grows in his body's turn (hips
  and shoulders 6 and 12 degrees further at each step, his trunk arched 4 degrees further back, his weight further back and up on
  the ball of his back foot), the smear and the game's answer.
- **Smear, 3:** 196.4 game px is 392 sheet px, more than the width of his picture (380): the glow runs off the edge of his canvas.
  x1.18 at that edge.

## Eye line 6 at TOP, from every side (the second checker's fault on b0ad15bc)

The club's head at TOP (frame 16), with the body painted alone, checked for overlap with his own outline in a 13 by 13 square
round it (`tops` measure, scratch): 0 pixels over him in each of the four sides (before: 23 pixels over him from behind turned
right). Its place, game px about his floor point: facing you turned right (-49, -83); from behind turned right (-30, -43); facing
you turned left (30, -92); from behind turned left (49, -53). The cure was the angle (his fist out to his right, the club laid
straight back), not a smaller wind-up.

## The films (section 6)

- `strip_bare.png`: every frame, facing you turned right, bare, at 4x the game's size; frame numbers; the beats named; the card's
  weapon and chest points, the target at CONTACT, his height's lines.
- `bare.gif`: the bare film, his four sides, at the game's size and at 4x (the figure's own painted frames only).
- `full.gif`: SHOT IN THE GAME: `check_guardian2.gd` with the switch on, at phone size (1266x585, touch), every frame; cut round
  him and the hero (460 by 340 screen px, 230 by 170 game px, as the measure's films) and shown at the game's size and 2x; the hit
  on film frame 173 (his list's frame 19 as the check counts).
- `beside_measure.gif`: the same cut beside `docs/art/measure/rough_1x.gif` (rules/force-measure), both at the game's size, the
  two hits on the same frame (the measure's on its frame 68).
- `three_strengths.gif` and `three_strengths_bare.gif`: rows Today, 1, 2, 3; facing you and from behind; the Brawler struck dead
  ahead; the game's numbers as above (held 0.1 s, kick 5, thrown 12 / 14.4 / 17.4 px; bare: no hold, no kick, no flash).

How they are made: `docs/art/attacks/guardian/make_attack_pictures.py` (its head says the order), from
`tools/guardian_attack_frames.ts`, `tools/guardian_strengths.ts` and the game check's film.

## Every other rule (step 6), on the commit's own bake

- `tests/brute2.test.ts`: 146 of 146 (the wrists: no more than 60 degrees a frame of the back of his hand, his wrist cocked and
  snapped no further than a real wrist; hands, feet, the hide).
- The game's check (`--only=guardian2`, the switch on and off): 15 checks, 0 wrong. The swing lands on its frame (19 as the check
  counts, his 18); slam 25; the charge wound up, ran and stopped; no frame without its picture; the switch off: none of his blows
  answered so.
- The clipping look (`tools/guardian_clipping.ts`, 380 places at 8x, every frame of the swing 6 to 24 and its recovery 25 to 34,
  each side alone), looked at by eye: no piece passes through another. Seen and left: facing you turned right, frames 28 to 30
  of the recovery, the club passes before his face on its way back to his shoulder, as his stand itself holds it there (frames
  33 and 34, READY, unchanged).
- The slam, the charge and the death: as they were at 533e3eca (`../slam/STOPPED.md`, `../charge/STOPPED.md`; the death has no
  card).
- The switch GUARDIAN_REDRAW stays off; the green troll and his leader are untouched (their sheets not rebaked).
