# The Gladiator's HOLD: the crowd's finisher. The art rulebook's checks, by his maker

**VERDICT: every rule PASSES.** The shield is a solid disc in every frame. The ring of the cut shows at the game's size.
The clipping look: 444 places, 444 pass.

The dispatcher's three mends (on 81f585aa6), done:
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

The tap: the dispatcher ruled the shape on his back "NOT a fault". My mend of it (8542544fb) is taken back. The approved
tap's body, frames and files are restored exactly as at 81f585aa6.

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
- the hold: the wind-up, each cut frame, the freeze, the wind-down and the finish;
- the hold's shield and left arm: every frame from f15 to f34;
- the tap: guard, wind-up, strike, held, rip back, finish and back to guard.

Each crop was asked: does anything pass through anything; does each piece follow the body under it; is there any skin
inside cloth or armour, any piece standing off him, any stray corner. Doubtful counted as failed.

| | Crops | Pass |
| --- | --- | --- |
| HOLD, 13 places, from in front and behind | 182 | 182 |
| HOLD, the shield and left arm, f15-f34, both views | 80 | 80 |
| TAP (approved, untouched), 13 places, both views | 182 | 182 (the shape on his back ruled not a fault) |

## The table

| Rule | Hold | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame, both views: alpha only 0, 110, 255. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; cyan edge | PASS | Measured: darkest opaque pixel 16; the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | Laid by the film. |
| Colour 3: only cyan glows | PASS | Measured: no enemy pink. The smear is steel and cyan; the straw is paint. |
| Heroes 1, 2, 5 | PASS | Looked at: the crest whips round with the turn, the loincloth is shaded as cloth. |
| Heroes 6: clean bodies | PASS | Measured (checkGladiator): gladius to body 0.80, to shield 1.35; shield to body 0.88; arm 3.72. By eye, the clipping look: 444 of 444 pass; the shield a solid disc in every frame. |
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
