# The Gladiator's TAP: the thrust from behind his shield. The art rulebook's checks, by his maker

His first fighting move, made alone by rule 11 ("one move is made and shown to you, and only on your yes are the rest
made the same way"). His stance and run are bb0ece6b8's exactly: their frames are the same byte for byte.

## The move

The thrust from behind the shield, the gladius's own blow, at a straw man set at his true reach. The straw man is to his
sword side, so the blow reads across the picture from both views. Straight at him, it would hide him from in front.

| Part | Frames | What he does |
| --- | --- | --- |
| READY | f0 | His guard, as in his stance. |
| WIND-UP | f1–f9 | His shield foot steps in toward the straw man, lifted off the floor and set down by f8. He turns 30° toward it. The shield is punched forward and up as cover. The sword hand is drawn back low by his hip, the elbow out. His hips coil back, his head goes down behind the rim, and the crest is thrown back (it lags his head). |
| STRIKE | f10 | One frame. The gladius is driven straight in past the shield's rim into the straw man's chest, the blade in line with his forearm. The back heel lifts on the ball of the foot (the leg drives) and his hips square, turned 65° from his guard. One cyan streak runs beside the blade. |
| FOLLOW-THROUGH | f10–f15 | His whole body goes on along the blow's line, the blade 1.9 further in, the shoulder past the shield. The straw man is rocked back from its foot and swings and settles (to f36). |
| RECOVER | f15–f36 | The blade is ripped back out (f15–f19). Then the showman: a roll of the wrist over and back (f19–f27), the chin lifted to the crowd and the head turned to it, a light step back into his guard on the toes (f20–f30). |

**Timing, the Warrior's tap in the game on main** (`godot/assets/heroes/clips.json`, warrior list 14, the tap, s 0): 37
frames at 30 a second, the blow landing 0.333 s in (frame 10). His tap uses the same: wind-up 10 frames (0.33 s),
the whole blow 37 frames (1.23 s).

## How it was checked

- **Looked at first.** Every frame, both views, at 3× (`every_frame/tap_front.png`, `every_frame/tap_back.png`). The
  strike and the hands at 8× (`hands_8x.png`). The films big (`gladiator_tap.gif`) and at the game's own size beside the
  Brawler (`gladiator_tap_game.gif`; the Brawler in his stance, as he has no tap here).
- **Then measured.**
  - His own checks: `checks.txt`, the tap's section.
  - The blade against the straw man and its post, in 3D, every frame.
  - The painted pixels of every frame.
  - The fist alone, painted in one flat colour in a scratch render and counted in every frame.

## The table

| Rule | Tap | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame, both views: alpha only 0, 110 (the cyan edge) and 255. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; cyan edge | PASS | Measured: darkest opaque pixel 16; the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | Laid by the film, as the game lays it. |
| Colour 3 / Pillar 4: only cyan glows | PASS | Measured: none of the enemy's pinks. The only effect, the streak, is cyan. The straw man is straw and wood paint. |
| Heroes 1, 2, 5 | PASS | Looked at. His own body, bold shapes, the crest and loincloth carried on by the move. |
| Heroes 6: clean bodies | PASS | Measured every frame: gladius to his body, arms, helm or crest 3.24 at the nearest; to his shield 8.17; shield to his body 3.92; sword arm to his body 3.99. |
| Heroes 7: truly turned | PASS | Looked at: from behind, the gladius stays in his right hand and the shield on his left forearm. |
| Movement 1: weight | PASS | The step in carries his weight onto the front foot. He sinks 1.6 into the blow, the back heel comes up and the hips drive forward. The straw man is rocked by the hit. |
| Movement 3: wind-up | PASS | Ten frames (0.33 s) of coil, the Warrior's own length. |
| Movement 4: loose things follow | PASS | Looked at: the crest is thrown back in the wind-up and on after the blow; the loincloth swings with his hips. |
| Movement 5: slick | PASS, with a note | Measured. His body (checkGladiator, every joint) moves 2.64 a frame on the mean, 18.77 at the most (the strike). The blade's point moves 5.64 a frame on the mean, 20.6 in the strike's one frame (f9 to f10), as Movement 9 asks. The quick flourishes: the rip back 10–14 a frame (f14–f18), the wrist roll 16.1 (f19 to f20). NOTE: in the wind-up (f3 to f4) the point moves 19.3 in a frame as the blade is turned toward the straw man. It reads as part of the draw back at 3×, but it is a fast frame. I tried holding the blade back (15.0 then), but from in front it hid the blade behind him for six frames, so I kept this. |
| Movement 8: feet grip the floor | PASS | Measured (checkGladiator): a foot on the floor moves at most 0.32 a frame. Nothing goes into the floor (-0.05 at the lowest). The stepping foot is in the air while it moves. |
| Movement 9: lightning strike | PASS | One frame from coiled to the point in the straw (f9 to f10). |
| Movement 10: hands (the ruling of 18 Dec, made clearer: whole fists at least 4 by 5, judged where seen whole) | PASS | See "His hands" below. Measured: bones stretch 0.000, 0 elbows wrong, 0 knees wrong. The blade is fixed in the fist and turns only with the wrist and the fist's set turn. |
| Animations 1: big and weighty | PASS | Looked at: the step, the drive and the rock of the straw man, at full stretch. |
| Animations 3: the blow reads | PASS, with a note | From behind it reads plainly: the shield up, the blade past its rim into the straw. From in front the blade points partly at the eye, so it is shorter. Its point and the streak reach the straw man. |
| Animations 5: impact | PASS | The straw man is rocked back 9° at the most and settles by f36. The streak marks the hit. |
| Animations 8: effects are pixel art | PASS | The streak is two crisp cyan lines beside the blade, on f10 only, drawn where neither figure is. |
| Made and approved 6, 7, 10 | PASS | The films at the game's size beside the Brawler; every frame in `every_frame/`. |
| Made and approved 11: key poses and limits measured | PASS | The key poses are named in the table above, with their frames. The limits are measured below. |

**The limits measured (rule 11), every frame, in 3D:**

- **The blade meets the straw man:** its point goes 3.0 into the straw chest the frame the blow lands. It stays in through
  f14 (1.1 to 3.0 in) and is out by f16.
- **Never the straw man's post:** the blade's nearest to the post is 4.45, at f10.
- **The straw man never into him:** its post and cross-bar stay 4.7 from his body and shield at the nearest (the gladius
  apart).
- **Nothing through his own body or his shield:** see Heroes 6 above.

## His hands

| Point | Sword hand (right) | How |
| --- | --- | --- |
| 1. Size, whole fists at least 4 by 5 | PASS | Measured every frame. From in front, at the smallest: 6×7 (f4), 6×9 (f3). From behind: 7×10 (f2). |
| 2. Blocky | PASS | Looked at at 8×. |
| 3. Marks | PASS | Lit knuckles over a crease, the tan apart from the steel. |
| 4. The handle in and out | PASS | Blade out of the top and pommel out of the bottom, where the fist is seen side-on. At the strike from in front the fist is seen end-on, along the blade, as a fist driving a blade at us is. |
| 5. A wrist | PASS | The leather wrap's end. |
| 6. Open hand | not in this move | |
| 7. Measured | PASS | Above. |

The shield hand (left) is seen only from in front, f5–f21, and only in part, behind the shield's rim (at most 24 game
pixels). It is never seen whole, so by the ruling it is not judged. It is shown in `hands_8x.png` all the same.

## Not sure

- **From in front, the blade is shorter than from behind**, as it points partly at the eye. I turned the blow between the
  two views so that each shows it.
- **The fast frame in the wind-up** (Movement 5's note).
- **The straw man** is my own: a post, a cross-bar, a bound bundle of straw and a sack head, in straw and wood paint.
