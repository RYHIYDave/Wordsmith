# The Guardian (the red troll, redrawn), his slam: CHECKS

## The force card (`node tools/force_card.mjs docs/art/attacks/guardian/slam/force.json`, the whole output, unedited; also `CARD.txt`)

```

THE FORCE CARD: the Guardian (the red troll, redrawn), his slam
class BOSS; its measure: the Foreman's roughing-out smash, third sweep; the figure's height 49; the struck one 31; read in the view: facing you, turned right (his painted side 0, yaw 45)
the points: from the sculpt: tools/guardian_force_points.ts; made: redrawn
the beats the tool found: the wind-up begins at frame 0; TOP is frame 23 (the frame the strike sets off from); CONTACT is frame 25; the move ends at frame 34
 PART 1, THE BODY ALONE (every effect and the game's answer left out):
  PASS               2.33  >= 0.5   the wind-up moves the weapon: its path from READY to TOP, of its height [standard]
  PASS               11.5  >= 3     the wind-up is this many times as long as the strike [standard]
  PASS                yes  yes      it lands at speed: the weapon's last step before CONTACT is a strike's step, not a creep [standard]
  PASS                  2  <= 4     the strike: frames from TOP to CONTACT [measure]
  PASS               2.42  >= 1.34  THE STRIKE'S PATH: how far the weapon travels from TOP to CONTACT, of its height [measure]
  PASS               1.77  >= 0.46  THE STRIKE'S FASTEST STEP: the furthest the weapon moves in one frame, of its height [measure]
  PASS                yes  yes      no stutter: no step inside the strike is under half of both the step before and the step after [standard]
  PASS                yes  yes      the weapon's fastest step of the whole move is inside the strike [standard]
  PASS               0.49  >= 0.24  THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height [measure]
  PASS               0.06  <= 0.5   at CONTACT the weapon is on the target (distance, of the struck one's height) [standard]
  PASS                yes  yes      the game lands the hit on the CONTACT frame (one frame either way) [standard]
  PASS                  5  >= 5     buried: frames the weapon stays where it landed (within a tenth of its height) [standard]
  PASS               0.33  <= 0.5   nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike's fastest (no snap back, no one-frame heave) [standard]
  PASS                  9  >= 8     the blow is given time: frames from CONTACT to the end of the move [standard]
  told, not judged: at TOP the weapon is 1.13 of its height behind his chest (away from the target); it is held at TOP 12 frames; in the strike the chest goes 0.48 toward the target; the wind-up is 23 frames
  told, not judged: a stop part-way through the wind-up, away from TOP: 0 frames (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)
 PART 2, THE SHOW AND THE GAME'S ANSWER:
  PASS               2.56  >= 0.75  smear or trail along the strike, of its height [film]
  PASS               2.02  >= 1.55  burst where it lands, of its height [film]
  PASS                0.1  >= 0.1   the hold at the hit, seconds [game]
  PASS                  5  >= 5     the screen's kick [game]
  PASS                 12  >= 12    the struck one thrown, game px [game]
  PASS                yes  yes      the struck one flashes [standard]
FORCE CARD: the Guardian (the red troll, redrawn), his slam: BOSS: PASS (20 of 20); the body alone: PASS; at the line: 0; exceptions: 0
This is the arithmetic only. The eye lines of ATTACK_STANDARD.md section 5 belong to a checker who did not draw it.

FORCE CARDS: 1 of 1 pass
```

## His height (the main chat's ruling 2 of 19 Dec 2026)

H stays 49 for every card of the redrawn Guardian (the main chat's ruling of 19 Dec 2026). It is taken to the top of his standing figure (the hump of his shoulders stands above his skull, which is at 42.5), and it is the HARDER number: every size comes out smaller with 49 than with 42.5, so a card that passes at 49 passes at 42.5.

## 2.1 to 2.5, the plan

**2.1 The move.** The slam is the live Guardian's own move in the game (`slam`, shown as his list `attack`:
`godot/scripts/monster_moves.gd`): a redraw, not a new move. Its list (35 frames) and its hit (frame 25; windup 0.85 s) are the
game's and unchanged.

**2.2 The real action and the target.** A woodsman's two-handed overhead blow, splitting a log at his feet: the club hoisted up
his right side in both hands and cocked back above and behind the crown of his head, elbows up and wide, he up on his toes and
arched back, his head down, glaring from under his raised arms at the one he will strike; held, straining;
brought over and down in two frames; its head driven onto the floor dead ahead of him, where it lies crushed into the stone while
his weight goes onto it; then heaved free and laid back on his shoulder. The target: a hero 31 game px tall standing dead ahead
(along his facing) where the club's head lands; the point, his upright middle nearest the club's head (on the floor).
- READY (0): his stand, the club on his right shoulder.
- WIND-UP (1 to 11): the club tipped off his shoulder at his right and hoisted up his right side, outside his shoulder (1 to 8),
  his left hand coming to the haft low across his chest (5); cocked back above and behind his head, up on his toes, arching back,
  his head down.
- TOP (23, the tool's): the club cocked back above and behind his head, elbows up and wide, his trunk arched back, on his toes, his
  face forward of his arms, glaring at the one he will strike; held from 11, straining.
- STRIKE (23 to 25, two frames): over his head (24), then down onto the floor (25), his weight dropped into his knees.
- CONTACT (25): the club's head on the floor dead ahead, the game's hit frame.
- BURIED (25 to 30): it lies there, its head on the stone, five frames after the hit within a tenth of his height of where it
  landed; he leans his weight on it, his head up and his eyes on what he struck.
- HEAVE and RECOVERY (31 to 34): wrenched up out of the stone and swung back onto his shoulder over four frames, no step of it
  more than a third of the strike's fastest.

**2.3 Its class and its measure.** `BOSS`: the Foreman's roughing-out smash, third sweep (`docs/art/measure/cards/rough3.json`).

**2.4 Exceptions.** None. (The `ATTACK STOPPED` of ac8171c3 was against the first card's rows; under the card of 6551f6414 a
buried boss blow needs 5 buried frames and 8 after the hit, which its list holds.)

**2.5 What it replaces.** The live Guardian's slam (`live_force.json`, from the code that paints him: `tools/guardian_live_points.ts`;
`node tools/force_card.mjs --numbers live_force.json`): wind-up path 1.6, strike path 2.05, fastest step 0.86, body 0.34, buried 4,
held short of the top 0, after the hit 0.34 of the strike's fastest. In `replaces`: those, and smear, burst, hold, kick and throw.
Left out of `replaces`, for the main chat's ruling: the live strike's frame count (3; a timing, the bar allows 4) and its reach (0:
the live card's target is laid on the club's head).

## How the points are taken (4.4)

`tools/guardian_force_points.ts` (from the sculpt, the projection that paints him, his painted side 0, yaw 45, game px, (0, 0) his
floor point at frame 0; no carry). H = 49 game px, the main chat's (his skin's top to his soles, the plate left out); this script
reads 48 without the one row of outline over his back, 48.5 with it: within a tenth. The weapon: the middle of the club's head; the
chest: segsOf(Q).chest([0, 0, 40]). The smear (120.2 game px, frame 25) and the burst (99.0, frame 32) measured on the drawn frames
in the same view: each effect's own pixels are those that change when it alone is left out (`BR_FX_OFF`, for this measure only;
the burst: the cracks, the shock ring and its plume, the flash, the dust and the chips where it lands); the widest span across them.
The game's answer from the game's check log (`game.json`): held 0.1 s, kicked 5, thrown 12 game px, the hero flashes 0.12 s.

## His face (the second checker's FAIL of the slam of bbe99dd95, and the main chat's look, 19 Dec 2026)

The fault: from both front sides his arms hid his face through the lift and the hold (his head thrown back to look up at the club,
his face going up into his raised arms; the club lifted through the space in front of his face).

The cure (the main chat's aim): his head DOWN and forward, glaring from under his raised arms at the one he will strike (headUp 2 to
-7 through the lift and hold, was 18 to 45); his fists higher and further back, above and behind the crown of his head (his right
fist asked at 94 up, 16 to 17 back, 24 to his right; his arm's reach holds it at 77 up), his left elbow up and wide (`elbowL`, the
same way in every key of the lift and the hold; in every other key the way he bends it of himself, `elbowHint`, so nothing else of
him moved); the club lifted up his right side, outside his right shoulder (frames 3 to 8), his left hand coming to the haft low,
across his chest, under his chin (frame 5); the club tilted further back at TOP (its way (-0.5, 0.05, 0.86), was (-0.3, 0.08, 0.95))
with his hips 3.3 higher on his toes, so that its head is as high as before (119.5 of his lengths up, was 119.4) and further back;
the strike's first frame re-keyed and two club keys added to the lift (frames 7.5 and 10) so that his wrist turns the club no more
than 60 degrees a frame (the most now 58, frame 34).

Proved: `tools/guardian_head_clear.ts attack 1 1-25` (each fist, each forearm with its wrap and bracer, the club's shaft and its
head, drawn alone with the eye's depth, against his face from brow to chin drawn alone; over = overlapping and nearer the eye):
- from the front-right (side 0): his face covered on 0 frames of 1 to 23; on 24 and 25 (the strike's two smeared frames: his left
  fist and forearm, his right forearm as he brings the club down);
- from the front-left (side 2): 0 frames of 1 to 23; 24 and 25 likewise.
(From behind, sides 1 and 3, his face is turned away: the tool's count there is of arms nearer the eye than the back of his face.)
Looked at: `face_side0.png` and `face_side2.png` (his head at 8x the sheet, every frame 1 to 25) and `face_side0_game_size.png`,
`face_side2_game_size.png` (the same frames, the whole of him, at the game's size): his brow, both eyes, his nose, mouth and tusks
clear from both front sides from frame 1 to 23; his arms above and behind his head, or beside it.

Not done (noted by the main chat, not a fault): his right hand's roll about the forearm (the checker's +142 to +147 at frames 3 to
6) is not steered with `elbowR`; the turn test passes (58 at most).

| | today's live slam | at bbe99dd95 | now |
|---|---|---|---|
| the strike's path | 2.05 | 2.30 | 2.42 |
| its fastest step | 0.86 | 1.69 | 1.77 |
| the body | 0.34 | 0.45 | 0.49 |
| the wind-up's path | 1.6 | 2.03 | 2.33 |
| buried, frames | 4 | 5 | 5 |
| after the hit, of the strike's fastest | 0.34 | 0.34 | 0.33 |
| the strike, frames | 3 | 2 | 2 |
| smear / burst, game px | 0 / 0 | 120.2 / 99.0 | 125.2 / 99.0 |
| his longest leg (of 24.5) | | 21.0 | 23.9 (frame 23) |

## The three mends of the main chat's ruling 4 (19 Dec 2026), its sizes kept

| | at 468834653 | now |
|---|---|---|
| his legs, longest from hip to ankle (frames 10 to 23) | 26.7 of 24.5 | 21.0 (frame 6); 20.9 at most in 10 to 23 |
| his toes under the floor (frames 8 to 23) | up to 5.1 | on 0 frames |
| the club's head across his head (tools/guardian_head_clear.ts, any side) | frames 31 and 32 from the front-right | on 0 frames |
| the strike's path / fastest step / the body | 2.30 / 1.69 / 0.45 | 2.30 / 1.69 / 0.45 |
| the wind-up's path / buried | 1.93 / 5 | 2.03 / 5 |
| after the hit, of the strike's fastest | 0.33 | 0.34 (live 0.34, bar 0.5) |

- His feet: up on their toes by the main chat's `onToes` (the ankle raised and brought forward so that the toes stay where they
  stood): 0.4 at frame 9, 0.6 at TOP's rise (11), 0.5 held to 23, flat again for the strike (24). Raised so, his legs no longer
  stretch.
- The hoist: the club's head tipped off his shoulder out at his right (a key at frame 1) and hoisted up at his right side (frame 3),
  wide of his face from the front-right and of his head from behind; it had passed up before his face.
- The heave: wrenched up out of the stone and swung up at his right side, wide of his head (frames 31 to 33), onto his shoulder.

## Every other rule, on this commit's bake

- `tests/brute2.test.ts`: 145 of 146; the slam's own tests all pass (his wrist turns the club no more than 60 degrees a frame); the
  one failure is the swing's (its CHECKS.md).
- `tests/guardian_legs.test.ts` (new, the main chat's facts 3 and 4: every Guardian clip, every frame; no leg longer than 24.5 from
  hip to ankle; no toe lower than it stands on a flat foot): 16 pass. 4 marked todo, not mended, the lists nobody handed back: his
  walk (toes under on frames 0, 5, 6 and 11, by up to 5.1: the shared walkPose); the charge, parked (its wind-up's toes under on
  frames 6 to 27, up to 9.6; its run's on 0, 1, 3, 4, up to 6.6; its stop's leg 34.2 long at frame 3).
- The game's check (`--only=guardian2`): 15 checks, 0 wrong; the slam lands on frame 25 (his 25 to 26); FORCE slam held 0.1 s,
  kicked 5, knocked 12 game px (he went 9.3, as far as the floor let him).
- The clipping look (`tools/guardian_clipping.ts`, the slam's frames 16 to 30 from each side, by eye): no piece through another.
- The films: `strip_bare.png`, `bare.gif`, `full.gif` (shot in the game, the switch on, film frame 76 the hit), `beside_measure.gif`.
