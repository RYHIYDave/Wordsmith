# The Guardian (the red troll, redrawn), his swing: CHECKS

## The force card (`node tools/force_card.mjs force_1.json force_2.json force_3.json`, then `--strengths`, the whole output, unedited; also `CARD.txt`)

```

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 1
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               1.92  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               1.93  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.05  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS                0.3  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.19  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.16  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.37  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 0.59 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.3 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               1.72  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               1.85  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS                 12  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 1: BOSS: PASS (21 of 21); the body alone: PASS; at the line: 0; exceptions: 0
This is the arithmetic only. The eye lines of ATTACK_STANDARD.md section 5 belong to a checker who did not draw it.

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 2
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               2.41  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.36  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.42  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.37  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.19  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.18  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.27  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 0.87 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.36 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               3.36  >= 0.75  smear or trail along the strike, of its height [film]
  PASS                2.3  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS               14.4  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 2: BOSS: PASS (21 of 21); the body alone: PASS; at the line: 0; exceptions: 0
This is the arithmetic only. The eye lines of ATTACK_STANDARD.md section 5 belong to a checker who did not draw it.

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               3.02  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.86  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS                1.5  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.45  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.19  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               3.19  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.26  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.2 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.44 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               4.65  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               2.76  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS               17.4  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3: BOSS: PASS (21 of 21); the body alone: PASS; at the line: 0; exceptions: 0
This is the arithmetic only. The eye lines of ATTACK_STANDARD.md section 5 belong to a checker who did not draw it.

FORCE CARDS: 3 of 3 pass


THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1
  strength 1 by itself: PASS (21 of 21)
  PASS  strikePath: 1.93 -> 2.36 -> 2.86 (each at least 1.2 times the one before)
  PASS  bodyRange: 0.3 -> 0.37 -> 0.45 (each at least 1.2 times the one before)
  PASS  smear: 1.72 -> 3.36 -> 4.65 (each at least 1.2 times the one before)
  PASS  burst: 1.85 -> 2.3 -> 2.76 (each at least 1.2 times the one before)
  PASS  thrownPx: 12 -> 14.4 -> 17.4 (each at least 1.2 times the one before)
  strength 2 by itself: PASS (21 of 21)
  strength 3 by itself: PASS (21 of 21)
THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1: PASS
```

## His height (the main chat's ruling 2 of 19 Dec 2026)

H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.

## Where it stands: ATTACK STOPPED at step 2 (one of my own tests fails on the main chat's poses)

The main chat's key poses of 19 Dec 2026 (`main_chat/`, from claude/happy-shannon-jfjx0w 680e2e53a) are ported as they are
(`src/art/guardian_swing_keys.ts`; `gdSwing`). The port is proved by `tests/guardian_swing_port.test.ts`: poseAt on each of the 35
frames at each strength gives the pose in `main_chat/poses_strength_<k>.json` to three decimals, with his right fist and elbow, the
club's head and both legs (3 of 3 PASS). No pose is changed from the main chat's: NONE.

The test that fails: `tests/brute2.test.ts`, "brute2 guard swing: the club never turned in his fist on its own (the back of his hand
turns no more than 60 degrees a frame)". The back of his right hand (the normal of the plane of his forearm and the club, in his
trunk's frame) turns, frame to frame, at every strength (all turns over 45 degrees):

| | frame 3 | frame 4 | frame 17 | frame 18 (CONTACT) | frame 22 |
|---|---|---|---|---|---|
| strength 1 | 60.9 | 54.3 | 50.7 | 152.6 | 50.4 |
| strength 2 | 61.0 | 54.7 | | 155.8 | 46.0 |
| strength 3 | 61.2 | 55.3 | | 144.2 | |

Frame 3 is 1 degree over, and a change of a degree or so in the fall's key would cure it. Frame 18 is not a small change: between
the strike's first frame and contact the club goes round from out at his right (and up) to dead ahead while his forearm comes
forward, so the back of his hand turns over by 144 to 156 degrees in one frame (the club rolled over in his fist). The main chat's
fact 5 says the club lies where its key asks on every frame (the wrist's 29 to 105 degrees off the forearm is kept); this test asks
something more: that the hand does not turn over in a frame. A cure would change the strike's club or fist (the strike's path and
its fastest step ride on them, with margins of 1.212 to 1.220 between strengths), which is more than "the smallest amount". So, as
the brief says: stopped here; nothing worked round.

Everything else was carried on so that the main chat has the whole picture:
- The whole card at each strength: PASS (21 of 21), and `--strengths`: PASS. Unrounded: the strike's path 1.932 -> 2.357 -> 2.858
  (1.220 and 1.212 times); the body 0.303 -> 0.369 -> 0.448 (1.218 and 1.212 times), as the main chat's.
- The show sized per strength: the smear 1.72 / 3.36 / 4.65 of his height; the burst 1.85 / 2.30 / 2.76 (the flash's and the
  shock ring's size now 1.24 times at each step, was 1.22: strength 3's step was 1.194); the game's answer held 0.1 s, kicked 5,
  thrown 12 / 14.4 / 17.4 game px, the hero flashes (the game's check log, `game.json`).
- `replaces` by the main chat's rulings 1 and 2: the live swing's wind-up path 1.40, strike path 0.85, fastest step 0.85, body 0.15,
  held short 3, after the hit 0.95, and the show's; LEFT OUT the strike's frame count, the reach, and the carry after the hit
  (`followPath`). The tool's count of the carry (3.16 / 3.18 / 3.19) runs on into the walk back (fact 8); the true carry, to its
  slowest frame (24): 0.80 / 0.82 / 0.82 of his height (the bar 0.59). Both in force_<k>.json's notes.
- Legs (the new test, every Guardian clip): the longest 22.1 / 22.9 / 24.3 of 24.5 (frame 16); no toe under the floor.
- The club's head and his head (`tools/guardian_head_clear.ts`: closer than 22 sheet px to the middle of his eyes, any side), for
  the main chat's eye, on its poses, unchanged: strength 1, frames 1, 19, 26, 33 from behind-right and 28, 29 from behind-left;
  strengths 2 and 3 also frame 5 from the FRONT-LEFT (9 and 17 px: the club's head beside his face as it is lifted into the coil)
  and frame 20 from behind-right. From behind "near his eyes" is the club's head behind or beside the back of his head.

## 2.1 to 2.5, the plan

- **2.1** The swing is the live Guardian's own move (`swing`, `godot/scripts/monster_moves.gd`), redrawn; its list (35 frames) and
  its hit (frame 18, the game's: windup 0.6 s) unchanged.
- **2.2** The real action, the target and the beats: the main chat's (`main_chat/README.md`, "What each beat must read as"): he
  rears up tall on his back leg, the club laid out behind him (held 8 frames: the warning), then in two frames strides and drops his
  whole weight into a round-house that lands dead ahead at a hero's chest, his arm straight; carried on round to his left, level,
  sinking; swung back low across his front and hoisted onto his shoulder.
- **2.3** `BOSS`: the Foreman's roughing-out smash, third sweep (`docs/art/measure/cards/rough3.json`).
- **2.4** Exceptions: none. Rulings of the main chat, 19 Dec 2026, before drawing: `main_chat/README.md`, "Rulings".
- **2.5** `replaces`: the live swing (`live_force.json`, from the code that paints him, `tools/guardian_live_points.ts`), as above.

## How the points are taken (4.4)

`tools/guardian_force_points.ts` writes `force_1.json`, `force_2.json`, `force_3.json` from the sculpt (his painted side 0, yaw 45,
game px, (0, 0) his floor point at frame 0; no carry). H 49 (the main chat's; read here 48 without the one row of outline over his
back, 48.5 with it). Weapon: the middle of the club's head; chest: segsOf(Q).chest([0, 0, 40]); target: a hero 31 game px tall dead
ahead at the club's reach at the hit. The smear and the burst measured on the drawn frames (each effect's own pixels: those that
change when it alone is left out, `BR_FX_OFF`; the widest span; its biggest frame); the game's answer from the check's log.

## The films and sheets

- `strip_bare.png`, `bare.gif` (strength 1, bare, four sides, 1x and 4x).
- `full.gif` (shot in the game, the switch on, at phone size; the hit on film frame 197) and `beside_measure.gif` (beside
  `docs/art/measure/rough_1x.gif`, the hits on one frame).
- `three_strengths.gif` and `three_strengths_bare.gif` (rows Today, 1, 2, 3); `three_strengths_bare_game_size.gif` (the three side by
  side, bare, at the game's size and at 2x, his four sides in rows).
- For the main chat's look: `sheet_strength<k>_side<v>.png`, every frame of each strength from each side, bare, 2x, a small frame
  number only (12 sheets).

## Every other rule, on this commit's bake

- `tests/brute2.test.ts`: 145 of 146 (the one above). `tests/guardian_legs.test.ts`: 16 pass, 4 todo (not this swing: see the
  slam's CHECKS.md). `tests/guardian_swing_port.test.ts`: 3 of 3.
- The game's check (`--only=guardian2`): 15 checks, 0 wrong; the swing lands on its frame (19 as the check counts, his 18).
- The clipping look (`tools/guardian_clipping.ts`, the swing's frames 6 to 24 from each side): crops made with this bake; judged by
  the eye of the checker (the main chat painted these poses and looked at every frame from all four sides).
- Switches stay off.
