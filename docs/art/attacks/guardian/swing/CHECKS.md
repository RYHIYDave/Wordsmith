# The Guardian (the red troll, redrawn), his swing: CHECKS

## The force card (`node tools/force_card.mjs force_1.json force_2.json force_3.json`, then `--strengths`, the whole output, unedited; also `CARD.txt`)

```

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 1
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               1.94  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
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
  PASS               3.18  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.37  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 0.59 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.3 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS                1.8  >= 0.75  smear or trail along the strike, of its height [film]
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
  PASS               2.43  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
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
  told, not judged: at TOP the weapon is 0.86 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.36 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               3.25  >= 0.75  smear or trail along the strike, of its height [film]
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
  PASS               3.04  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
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
  PASS               4.79  >= 0.75  smear or trail along the strike, of its height [film]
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
  PASS  smear: 1.8 -> 3.25 -> 4.79 (each at least 1.2 times the one before)
  PASS  burst: 1.85 -> 2.3 -> 2.76 (each at least 1.2 times the one before)
  PASS  thrownPx: 12 -> 14.4 -> 17.4 (each at least 1.2 times the one before)
  strength 2 by itself: PASS (21 of 21)
  strength 3 by itself: PASS (21 of 21)
THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1: PASS
```

## His height (the main chat's ruling 2 of 19 Dec 2026)

H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.

## The second poses (the main chat's ruling on my stop at bbe99dd95, 19 Dec 2026)

My stop at bbe99dd95 (the back of his hand turned 144 to 156 degrees in a frame at the hit) was upheld: the test stands (it carries
the owner's word of 11 Dec), the poses changed. The main chat's second poses (`main_chat/`, from claude/happy-shannon-jfjx0w
148bcc3a1; its README says what changed: the club trails his forearm from the strike through the carry and the swing back, his fist
carried low past his left hip, strength 1's chest turned on through 88 degrees) are ported as they are
(`src/art/guardian_swing_keys.ts`, only types added; `gdSwing`). No pose is changed from the main chat's: NONE.

- The port, `tests/guardian_swing_port.test.ts` against the three new pose files: 3 of 3 (every frame, every strength, to three
  decimals, with his right fist and elbow, the club's head and both legs).
- `tests/brute2.test.ts`: 146 of 146. The hand's biggest turn in a frame (the back of his right hand, the normal of the plane of his
  forearm and the club, in his trunk's frame), by my measure: 54.0 / 54.5 / 55.0, all on frame 3 (the club tipping off his
  shoulder); on the strike's two frames (17, 18) 32.4 and 31.8 / 16.9 and 20.3 / 11.4 and 12.1, as the main chat's.
- The whole card at each strength: PASS (21 of 21), the body alone PASS (15 of 15), `--strengths` PASS. Unrounded: the strike's
  path 1.932 -> 2.357 -> 2.857; the body 0.303 -> 0.369 -> 0.448 (1.218 and 1.212 times).
- The show sized per strength: the smear 1.80 / 3.25 / 4.79 of his height; the burst 1.85 / 2.30 / 2.76; the game's answer held
  0.1 s, kicked 5, thrown 12 / 14.4 / 17.4 game px, the hero flashes (the game's check log).
- `replaces` by the main chat's rulings 1 and 2, H 49: the live swing's wind-up path 1.40, strike path 0.85, fastest step 0.85,
  body 0.15, held short 3, after the hit 0.95, and the show's: none smaller at any strength. LEFT OUT the strike's frame count, the
  reach, and the carry after the hit (`followPath`). The tool's count of the carry (3.18 / 3.18 / 3.19) runs on into the walk back;
  the true carry, to its slowest frame (24): 0.82 of his height at each strength (the bar 0.59). Both in force_<k>.json's notes.
- Legs: the longest 22.11 / 22.93 / 24.26 of 24.5 (frame 16); no toe under the floor. `tests/guardian_legs.test.ts` 16 pass,
  4 todo (his walk and the parked charge, not this swing).
- `tests/guardian_grip.test.ts` 11 of 11 (the swing has no two-handed frame). `tsc --noEmit`: nothing in src.
- The game's check (`--only=guardian2`): 15 checks, 0 wrong; the swing lands on its frame (19 as the check counts, his 18), film
  frame 190; FORCE swing held 0.1 s, kicked 5, knocked 12 game px (14.4 and 17.4 at strengths 2 and 3).

### For the main chat's eye: `tools/guardian_head_clear.ts swing <k> 1-34`

Each fist, each forearm with its wrap and bracer, the club's shaft and its head, drawn alone against his face (brow to chin), over =
overlapping and nearer the eye by 3 px or more. The same at every strength:
- from the front-right (side 0): his face covered on frame 19 (his right forearm, as the blow carries on past his face);
- from the front-left (side 2): 0 frames;
- from behind (sides 1 and 3, his face turned away; the count there is of what is nearer the eye than the back of his head):
  behind-right frames 1, 2, 33 and 34 (the club on his shoulder at the start and the end, his stand's own), behind-left 0.

### The two things the main chat is not sure of, as they read to me (poses not changed)

1. **The held coil from the front-left, strengths 1 and 2** (`coil_front_left.png`, frame 12). At strength 1 his right arm is hidden
   behind his head and shoulders: his fist sits on the crown of his head and the club rises out of it up and to his right. At
   strength 2 the same, the club rising to the other side. At 4x it reads as a club held up over his head, the fist resting on his
   crown, not as a club cocked back behind him: nothing of his arm shows. At the game's size it reads as a club raised over his
   head. At strength 3 his arm shows raised behind him and the club reads as cocked back.
2. **The carry from the front-right** (`carry_front_right.png`, frames 19 to 24). At 19 and 20 his arm and the club are long ahead
   of him and read plainly. From 21 to 24 his forearm is hidden behind his turned body and only the fist shows, tucked against the
   underside of his jaw, the club running out from it: at 4x it reads more as a fist held up to his mouth than as an arm reaching
   across under a turned head; at strength 1 and 3 on frame 21 the tip of his tusk touches the top of the fist. At the game's size
   the fist and his jaw are one dark lump with the club coming out of it.

### The clipping look for the swing, by eye, each side alone (8x the sheet, round his right fist: `clip_strength<k>_side<v>.png`, shown at half)

Strength 3, frames 4, 8, 12, 17, 18, 19, 20, 21, 22, 24, 27, 30, all four sides; strengths 1 and 2, frames 17 to 24, the two front
sides. What I saw:
- Front-right, strength 3: 4, 8, 12, 17, 18, 19, 20 clean (the fist round the grip, the bracer on the forearm, nothing through
  anything). 21, 22, 24: the fist tucked under his jaw, the tusk's tip against the fist's top at 21; nothing shows through, but the
  tusk and the fist touch: DOUBTFUL, so FAIL by the rule. 27 clean. 30: the club's head passes in front of his chest beside his
  chin, nearer than he is: clean.
- Behind-right, strength 3: 4 to 18 clean. 19 and 20: the club's head over the hump of his left shoulder, beyond him: clean. 21 to
  24: the club's shaft and bands pass behind his left pauldron (the pauldron nearer, drawn over it), his fist under it: by depth
  right, nothing through. 27, 30 clean.
- Front-left, strength 3: 4: the club's head beside his left cheek, not over it (the face tool counts 0): clean. 8, 12, 17, 18, 19
  clean. 20 to 24: his forearm across his belly, the fist at his groin, the club running out over his front thigh to the right
  (nearer than the leg): clean. 27, 30 clean.
- Behind-left, strength 3: 4 to 18 clean. 19 to 24: the fist held right before his mouth, the club running out to the left; at 20
  his tusk is drawn over the edge of the fist: DOUBTFUL, so FAIL by the rule. 27: clean. 30: clean.
- Strengths 1 and 2, front-right, 17 to 24: as strength 3 (17 to 20 clean; 21 to 24 the fist under his jaw, at strength 1 frame 21
  the tusk's tip on the fist: DOUBTFUL, FAIL). Front-left, 17 to 24: 17 his forearm over the top of his head as the blow comes
  round (in front, clean); 18 clean; 19 and 20 the club's head drawn over his front foot (in front of it, at hip height: clean);
  21 to 24 as strength 3: clean.
So: clean everywhere but the fist against his jaw and tusk in the carry (frames 20 to 24, front-right and behind-left), which is the
main chat's second doubt seen from two sides.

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
- `full.gif` (shot in the game, the switch on, at phone size; the hit on film frame 190) and `beside_measure.gif` (beside
  `docs/art/measure/rough_1x.gif`, the hits on one frame).
- `three_strengths.gif` and `three_strengths_bare.gif` (rows Today, 1, 2, 3; facing you and from behind, turned right);
  `three_strengths_bare_side1.gif`, `_side2.gif`, `_side3.gif` (the same bare film from each other side alone, the same canvas and
  pace); `three_strengths_bare_game_size.gif` (the three side by side, bare, at the game's size and at 2x, his four sides in rows).
- For the main chat's look: `sheet_strength<k>_side<v>.png`, every frame of each strength from each side, bare, 2x, a small frame
  number only (12 sheets); `coil_front_left.png` (frame 12, each strength, from the front-left, at 4x and at the game's size);
  `carry_front_right.png` (frames 19 to 24, each strength, from the front-right, at 4x and at the game's size).

## Every other rule, on this commit's bake

- `tests/brute2.test.ts`: 146 of 146. `tests/guardian_legs.test.ts`: 16 pass, 4 todo. `tests/guardian_swing_port.test.ts`: 3 of 3.
  `tests/guardian_grip.test.ts`: 11 of 11.
- The game's check (`--only=guardian2`): 15 checks, 0 wrong.
- Switches stay off. The slam and the charge are not touched in this commit (the bake carries the slam as committed).
