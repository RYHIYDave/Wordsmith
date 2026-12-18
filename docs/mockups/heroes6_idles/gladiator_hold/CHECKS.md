# The Gladiator's HOLD: the crowd's finisher. The art rulebook's checks, by his maker

**VERDICT: every rule PASSES but Heroes 6, which FAILS on the sculpt's measure (below); by eye every frame is clean.** The
shield is a solid disc in every frame. The ring of the cut shows at the game's size. The clipping look, by eye: 444 places,
444 pass.

## His guard arm, remade (18 Dec 2026, the dispatcher's correction of 22:04 UTC, after the second checker's three faults from behind)

**GUARD ARM: from behind the sleeve runs down the right edge of his back, the middle of his back bare, in standing, run, tap
and hold: YES; from in front no wing: YES; hold wind-up f1-f7 from behind, no sleeve on his back: YES.**

The dispatcher's earlier rulings of 21:52 UTC ("the guard arm passes in both views" and "a measured overlap that shows in
neither side is contact") are withdrawn by him and taken out of these files.

- THE FAULT (the second checker, from behind): the upper arm was drawn back 24 degrees from straight down, with the hand
  beside his hip, so the elbow lay behind his side. From behind it was the innermost point of the arm, over the top of his
  loincloth by his spine: an arm bent behind his back.
- THE NEW GUARD (`GUARD_ARM` in gladiator_moves.ts; the body file is unchanged but for f15's lace):
  - The hand is carried a forearm's length in front of his right hip: 11 forward of the shoulder (it was 5.4), 3 to his
    right, 14 down.
  - The elbow swing is set so that the upper arm hangs from the shoulder straight down: in the stance 4 degrees AHEAD of
    straight down and 13 out; in the run 1 ahead and 15 out (it was 24 behind).
  - The forearm points forward and a little down. The blade keeps its aim.
  - It is used in the stance's guard (f0-f11, f54 on), the whole run, the tap's f0-f2 and f20 on, and the hold's f0-f7,
    f21-f40 and f54 on, eased into and out of the strikes.
  - The stance's turn back to guard now takes it from f54, not f62, so the arm comes in forward and not round behind him.
- MEASURED FROM BEHIND (the dispatcher's measure: the sword arm's pixels lying left of the middle column of his trunk's
  outline, at their own height; the trunk drawn without the arm):
  - 0 in every guard frame of the stance, the tap and the hold, and in the hold's f1-f7 and f30-f36.
  - 1-2 pixels in the run's f4 and f13-f16, and in the hold's f30. Each lies at the very top of the shoulder, where the
    trunk's outline is one pixel wide (his trapezius), not on his back.
- AND WHERE THE ELBOW SITS across his trunk from behind (0 = its left edge, 1 = its right edge):
  - stance 0.85-0.93, run 1.01-1.09, tap guard 0.91, hold f0-f7 0.74-1.00, hold f30-f36 0.91-1.21;
  - it was 0.66 in the old guard.
  - In the tap's ease back from the rip back (f21-f25) it is 0.69-0.83: there the approved rip back is still easing into
    the guard.
- LOOKED AT, OLD BESIDE NEW (`guard_arm_back.png`, `guard_arm_front.png`: standing 0, 8, 56, 72; run 0, 4, 8, 12; tap 0,
  15, 22, 30; hold 0, 2, 4, 6, 30, 33, 36, 57; at the game's own size, twice and 6x):
  - From behind, the sleeve hangs down the right edge of his back, and the forearm and fist reach forward beyond his outline
    to the right. The middle of his back is bare skin and strap.
  - From in front, the elbow is at his belt and the fist before his right hip, with no wing. He reads as the same man in the
    same guard.
- AGAINST HIS TRUNK (the sleeve's surface against the trunk's, on the sculpt, below the armpit): every frame of the stance,
  the run and the tap clears by 0.5 or more.
  - Least clearance: stance 0.55, run 0.55, tap 0.51.
  - Small swings out (`ARM_LIFT`) where needed: up to 6 degrees in the stance's turn back, none in the run.
  - The top of the sleeve meets him at the armpit, as an arm does.
- THE WIND-UP (fault 2), the dispatcher's cure, "the way a body does it":
  - His chest coils to his left sooner: at f4 it is turned 18 degrees further round than before. The fist is carried 4
    further in front of his belly and 3 higher, so the upper arm comes round his right side and across his FRONT.
  - The new guard eases out over f3-f8, with the hand already forward, so the elbow never goes behind him.
  - From behind, all that shows of the arm in f2-f7 is the shoulder guard and the top of the arm going round his right
    side (measure 0; elbow 0.74-1.00).
  - The coil at f12 and the cut (f10-f14) are as approved: that key is unchanged.
- THE WIND-DOWN (fault 3) and the ends: the new guard is eased in over f21-f30, held f30-f36 and eased out to f40 (and in
  again from f54). From behind, the sleeve runs down the right edge of his back.
- WHY HEROES 6 FAILS:
  - Measured on the sculpt, below the armpit, the upper arm still meets his chest where it crosses before him:
    - in the wind-up f4-f7, by up to 1.8;
    - in the cut f10-f14, by 0.37 (as approved).
  - It shows in no painted frame (the arm is drawn over the chest; the clipping look passes), and it is no longer on his
    back.
  - With the "contact" ruling withdrawn, it is reported as a fault of the measure.
  - What stands in the way: clearing it by swinging the elbow out takes 40-50 degrees, a wing. The deeper coil cleared
    f1-f3 but not f4-f7.
  - The wind-down (f30-f36) now clears by 1.06 to 3.09.
- checkGladiator: ALL OK (the gladius comes nearest the shield at 0.34, the sword arm nearest his trunk at 3.11).
- REMADE: the film, the game-size film, the three every-frame sheets, `checks.txt`, `hands_8x.png` and `clipping_8x.png`:
  14 frames, 13 places, both views (364), plus the shield and left arm f15-f34, both views (80). 444 places, 444 pass.

The dispatcher's three mends (on 81f585aa6), still done:
1. THE SHIELD IS NEVER AN EMPTY RING (`sculpt_crestbearer.ts`, `CrestMore.shieldBack`, the hold only).
   - Its back now has a solid inner face, a board of dark leather across the dish inside the rim.
   - Seen from its inner side it is a disc, with the rim round it and his forearm across it on its straps, his fist on the
     grip. Near edge-on it is a thick solid edge.
   - Looked at in every frame of the turn and the wind-down, f15-f34, both views, in `clipping_8x.png` (its third and
     fourth blocks).
   - At f15 from in front and f16 from behind, where it was a hoop with skin inside, it now shows rim, dark board, and
     forearm and fist across it.
   - The approved tap, stance and run do not have it switched on, so they are untouched.
2. THE RING OF STEEL (`steelRing` in gladiator_moves.ts).
   - Across the three cut frames the blade is drawn at every 2.5 degrees of the turn it has truly swept, full width, at
     chest height, so it draws one ring of steel round him.
   - The newest third is white, the one before pale cyan, the oldest cyan. It fades and thins over the freeze (f18-f20).
   - True to the view: where he is nearer the eye than the ring (its far half, behind him) he hides it. It is never over
     his face, helm, crest, shield or fists.
   - Each straw man bursts as the ring passes it.
   - The turn keeps its three frames: with the ring drawn, the sweep reads at the game's size, so I did not lengthen it.
3. THE BRAWLER STANDS OUTSIDE THE RING in the game-size film (stood 150 apart, the panel widened); the ring's marks no
   longer pass over him.


## The move

In the game: with the crowd's favour full, every enemy within 2 tiles is struck for 180% and the favour is spent. Three
straw men stand round him within his reach: one ahead, one to his left, one behind him to his right. Each stands exactly
where the blade truly passes on its frame (measured: the blade goes 3.75 into each straw chest on its frame).

| Part | Frames | What he does |
| --- | --- | --- |
| READY | f0 | His guard. |
| WIND-UP | f1–f14 | He sinks 3.8 and coils to his left: hips turned 38°, chest 22° more. The sword arm is wrapped across to his left hip, the blade back. The shield is tucked to his chest. |
| THE CUT | f14–f17 | A leaping spin to his right, 98° a frame for three frames, both feet off the floor (2.4). The sword arm is thrown straight out to his right at chest height, the blade level on its line. It goes through the straw man behind him to the right (f15), then to his left (f16), then ahead (f17). The shield is drawn in flat to his chest through the turn. |
| THE FREEZE | f17–f21 | Movement 7: he lands, sinks and holds, the arm out and the blade through the last straw man. The straw men are knocked over (30°) and swing back. |
| WIND-DOWN | f21–f34 | The last 66° of the turn walked round on his feet back to his facing, the arm coming in to his hip. |
| SHOWMAN'S FINISH | f34–f59 | The sword thrown straight up to the crowd (his approved habit), held and pumped once, the chin up; then down past his shoulder into his guard. |

## The clipping look, by eye: `clipping_8x.png`

Crops at 7×, from in front and from behind, at 13 places. Each is centred where cloth or armour meets his body or one part
crosses another:
- each shoulder with its strap or guard;
- the crest against helm and shoulder;
- each arm against his trunk;
- his back where the sword arm passes behind it;
- the shield against arm, chest and thigh;
- the sword against him and the shield;
- the belt and skirt against his thighs;
- each knee and greave, each sandal.

Taken at:
- the hold: the guard (f0), the wind-up (f2, f4, f6), coiled (f12), each cut frame, the freeze, the wind-down (f30, f33, f36),
  the finish and back to guard (f57);
- the hold's shield and left arm: every frame from f15 to f34.

The tap's crops are now in the tap's own `clipping_8x.png`.

Each crop was asked: does anything pass through anything; does each piece follow the body under it; is there any skin
inside cloth or armour, any piece standing off him, any stray corner. Doubtful counted as failed.

| | Crops | Pass |
| --- | --- | --- |
| HOLD, 13 places at 14 frames, from in front and behind | 364 | 364 |
| HOLD, the shield and left arm, f15-f34, both views | 80 | 80 |

## The table

| Rule | Hold | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame, both views: alpha only 0, 110, 255. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; cyan edge | PASS | Measured: darkest opaque pixel 16; the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | Laid by the film. |
| Colour 3: only cyan glows | PASS | Measured: no enemy pink. The smear is steel and cyan; the straw is paint. |
| Heroes 1, 2, 5 | PASS | Looked at: the crest whips round with the turn, the loincloth is shaded as cloth. |
| Heroes 6: clean bodies | **FAIL** (the sculpt's measure; by eye PASS) | Measured (checkGladiator): gladius to body 1.32, to shield 0.34; shield to body 0.87; sword arm 3.11. By eye, the clipping look: 444 of 444 pass; the shield a solid disc in every frame. On the sculpt the upper arm meets his chest where it crosses before him in the wind-up (f4-f7, up to 1.8) and the cut (f10-f14, 0.37): see the top. |
| Heroes 7: truly turned | PASS | He truly spins: the whole figure turns, never flipped. |
| Movement 1: weight | PASS | He sinks 3.8 into the coil, leaps the turn, and lands sinking 2.9; the straw men are knocked over. |
| Movement 3 / 9: wind-up, lightning strike | PASS | Wind-up 14 frames. The cut is three frames of 98° each. The ring of steel: the blade at every 2.5° of its true sweep, full width, newest white, older cyan, fading over the freeze; whole pixels; hidden by him where he is nearer the eye; never over his face, helm, crest, shield or fists. It reads at the game's size. |
| Movement 4: loose things follow | PASS | The crest and loincloth. |
| Movement 5: slick | PASS | Measured: his body moves 2.93 a frame on the mean, most 34.8 in the cut (Movement 9). Wind-up and wind-down eased over 14 and 13 frames. |
| Movement 7: the freeze | PASS | f17–f21 held as it lands. |
| Movement 8: feet grip | PASS | Measured: a foot on the floor moves 0.00 a frame; in the turn both feet are off the floor. Nothing below the floor. |
| Movement 10: hands | PASS | Mended by the hand rule (pieces under 3 joined pixels, small second pieces). The sword fist at its smallest seen is one piece of 3 (front f23, partly hidden behind him; ruling B) and 5 (behind, f5). The shield hand is on the grip. 0 elbows wrong, bones 0.000. `hands_8x.png`. |
| Movement 11 / NATURAL | PASS | Looked at every frame, both views: the arm out and the blade on its line through the cut; each straw man where the blade truly goes; the shield carried on the forearm and drawn in to the chest for the turn; nothing turned to the camera to be seen. |
| Animations 1: big and weighty | PASS | A leaping three-quarter turn with the arm at full stretch, three straw men thrown over. |
| Animations 3: the blow reads | PASS | From behind and from in front (with the film's faint straw men), the turn and the arm going through each straw man. |
| Animations 5: impact | PASS | Each straw man bursts and is knocked over, 30°, then swings and settles. |
| Animations 8: effects are pixel art | PASS | Crisp pixels. |
| Made and approved 6, 7, 10 | PASS | The films at the game's size beside the Brawler; every frame in `every_frame/`. |
| Made and approved 11: key poses and limits | PASS | Measured: the blade 3.75 into each straw man on its frame and out of it the frame before and after (3.13, 2.62 clear); the blade's nearest to any post 2.95; the straw men's middles 3.79 from him at the nearest. |

## Files

- `gladiator_hold.gif`: the films. From in front the straw men are drawn faint so you can see the cut (a film device,
  said under the panel); from behind they are whole.
- `gladiator_hold_game.gif`: at the game's size beside the Brawler, and twice as big.
- `every_frame/hold_front.png`, `every_frame/hold_front_faint.png`, `every_frame/hold_back.png`: every frame at 3×.
- `hands_8x.png`.
- `clipping_8x.png` (444 crops, at 7× to fit the page).
- `checks.txt`.
