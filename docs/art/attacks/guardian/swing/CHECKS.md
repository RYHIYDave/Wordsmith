# The Guardian (the red troll, redrawn), his swing at strength 3: CHECKS

The owner picked strength 3 (19 Dec 2026, from the main chat's film of the three strengths). The game's swing is now strength 3
(`GD_SWING = gdSwing(3)`, `GD_STRENGTH.k` 3, `Brute2.SWING_STRENGTH` 3: the hero thrown 17.4 game px); strengths 1 and 2 stay in the
keys file and the port's test only. The poses are the main chat's THIRD key poses (`main_chat/`, from claude/happy-shannon-jfjx0w
85d3e3f6e; its README says what changed from the second poses and why, the numbers, and the main chat's own look at every frame
from all four sides at 8x, with its rulings), ported as they are (`src/art/guardian_swing_keys.ts`, only types added). No pose is
changed; frames 16 to 19 exactly as the main chat's.

THE CLOSE LOOK IS THE MAIN CHAT'S (`main_chat/README.md`, "The main chat's look"); the second checker makes the one independent look
next. None was made here, by the main chat's word.

## The force card at strength 3 (`node tools/force_card.mjs force_3.json`, then `--body force_3.json`, then `--strengths` once for the record; the whole output, unedited; also `CARD.txt`)

```

THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               3.04  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.98  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.55  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.45  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.19  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               0.72  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.25  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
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

FORCE CARDS: 1 of 1 pass


THE FORCE CARD: the Guardian (the red troll, redrawn), his swing, strength 3
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 16 (the frame the strike sets off from); CONTACT is frame 18; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               3.04  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS                  8  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.98  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.55  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.45  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.19  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  0  <= 1     going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames) [standard]
  PASS               0.72  >= 0.44  going through: how far the weapon carries on after CONTACT before it first stops, of its height [standard]
  PASS               0.25  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                 16  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.2 of its height behind his chest (away from the target); it is held at TOP 5 frames; in the strike the chest goes 0.44 toward the target; the wind-up is 16 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
FORCE CARD, THE BODY ALONE: the Guardian (the red troll, redrawn), his swing, strength 3: BOSS: PASS (15 of 15); at the line: 0; exceptions: 0
The body passes its numbers. Now a checker who did not draw it looks at the bare film (ATTACK_STANDARD.md section 5); part 2 comes after.

FORCE CARDS, THE BODY ALONE: 1 of 1 pass


THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1
  strength 1 by itself: PASS (21 of 21)
  PASS  strikePath: 2.05 -> 2.47 -> 2.98 (each at least 1.2 times the one before)
  PASS  bodyRange: 0.3 -> 0.37 -> 0.45 (each at least 1.2 times the one before)
  PASS  smear: 1.96 -> 3.28 -> 4.79 (each at least 1.2 times the one before)
  PASS  burst: 1.85 -> 2.3 -> 2.76 (each at least 1.2 times the one before)
  PASS  thrownPx: 12 -> 14.4 -> 17.4 (each at least 1.2 times the one before)
  strength 2 by itself: PASS (21 of 21)
  strength 3 by itself: PASS (21 of 21)
THREE STRENGTHS: the Guardian (the red troll, redrawn), his swing, strength 1: PASS
```

H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.

## The rows asked

| | |
|---|---|
| the port (`tests/guardian_swing_port.test.ts`, every frame at each strength to three decimals) | 3 of 3 |
| the whole card at strength 3 / the body alone | PASS (21 of 21) / PASS (15 of 15) |
| `--strengths`, for the record (unrounded) | the strike's path 2.0487 -> 2.4683 -> 2.9809; the body 0.3028 -> 0.3695 -> 0.4478 (the main chat's 2.0491 -> 2.4686 -> 2.9809 and 0.3028 -> 0.3693 -> 0.4476) |
| `tests/brute2.test.ts`, the swing's own tests (`--test-name-pattern "guard swing"`: arms, wrists, the back of his hand, the club never through him, his feet, the hide) | 7 of 7 |
| the back of his hand's biggest turn in a frame, strength 3 (limit 60) | 55.0, frame 3 |
| `tests/guardian_legs.test.ts` | 16 pass, 4 todo (his walk and the parked charge, not this swing); the swing at strength 3: longest leg 24.27 of 24.5 (frame 23), no toe under the floor |
| the game's check (`--only=guardian2`) | 15 of 15; the swing lands on its frame (19 as the check counts, his 18), film frame 198; FORCE swing held 0.1 s, kicked 5, knocked 17.4 game px |
| `tsc --noEmit` | clean in src |

`replaces` by the main chat's rulings 1 and 2 (in force_3.json): the live swing's wind-up path 1.40, strike path 0.85, fastest step
0.85, body 0.15, held short 3, after the hit 0.95, and the show's; left out the strike's frame count, the reach and the carry after
the hit.

## The pictures

`bare.gif` (strength 3, bare, four sides, 1x and 4x) and `beside_measure.gif` (shot in the game, the switch on, beside the Foreman's
third sweep, the hits on one frame), both at strength 3. The pictures of the second poses are deleted, not remade (the main chat's
word). The bake carries the swing at strength 3 (its bigger effects take a fifth sheet, `guardian4-4.png`). Switches stay off; the
slam and the charge are not touched.
