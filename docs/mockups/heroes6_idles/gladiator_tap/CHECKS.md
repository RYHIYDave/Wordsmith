# The Gladiator's TAP: the thrust from behind his shield. The art rulebook's checks, by his maker

**VERDICT: FAIL.** Mended from the dispatcher's four points (on a6f55279c / 83e87c97b): the straw man now stands dead
ahead, the lunge is full, the blade is held three frames in the straw, the straw bursts and is knocked well back, and the
loincloth is shaded as cloth. Two rules still fail, and both are because the target is dead ahead with the eye in front:
the blade at the blow from in front (Animations 3), and the shield's face from in front at the blow (the dispatcher's
point 2). A third is doubtful, which counts as failed: the shield hand from behind, f10 to f13. See "What fails" at the end.

His stance and run are bb0ece6b8's exactly. The one shared change, the loincloth shaded as cloth, is switched on for the
tap only (`CrestMore.clothShade`).

## The move

ONE scene, seen from two sides. The straw man stands DEAD AHEAD along the way his hips face in his guard (level,
0.957 forward and 0.29 to his right, his measure), at his true reach. From in front it is down and right of him; from behind,
up and right. The thrust goes straight along his facing.

| Part | Frames | What he does |
| --- | --- | --- |
| READY | f0 | His guard. |
| WIND-UP | f1–f9 | The shield goes up between him and the straw man, covering his chest and chin, its rim toward it. He coils behind it, hips turned back 12°, head down. The sword hand is drawn back low by his hip. His front foot is lifted and carried forward (in the air f1–f9). |
| STRIKE | f10 | One frame: a full lunge. The front foot comes down 10 ahead and his hips drive 6.5 forward and drop 3. The back heel is up and the back leg drives. The gladius goes in past the shield's rim, level, 3.4 to 4.3 into the straw chest. The shield is raised higher still to cover his chest as he drops. One cyan streak along the blade's path, and straw bursts from the chest. |
| HELD | f10–f13 | Three frames at full reach in the straw, his weight still settling onto the front foot. The straw man is driven back on the blade. |
| RECOVER | f13–f36 | The blade is ripped back out (f13–f17). The straw man, knocked back to 24°, swings and settles. Then the showman: a roll of the wrist over and back, the chin lifted to the crowd, a light step back into his guard. |

**Timing**, as the Warrior's tap on main (`godot/assets/heroes/clips.json`, warrior list 14): 37 frames at 30 a second,
the blow at 0.333 s (f10). The follow-through hold (f10–f13) falls inside it.

## The table

| Rule | Tap | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame, both views: alpha only 0, 110, 255. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; cyan edge | PASS | Measured: darkest opaque pixel 16; the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | Laid by the film, as the game lays it. |
| Colour 3: only cyan glows | PASS | Measured: none of the enemy's pinks. The streak is cyan. The straw burst is straw paint and does not glow. |
| Heroes 1, 2, 5 | PASS | Looked at: the crest whips back in the wind-up and lunge and forward on the rip back; the loincloth swings. |
| Heroes 6: clean bodies | PASS | Measured every frame: gladius to his body 3.24, to his shield 6.69; shield to body 2.82; sword arm 4.60. |
| Heroes 7: truly turned | PASS | One scene from two sides: the same straw man, the same blow. |
| Movement 1: weight | PASS | A full lunge: the front foot 10 ahead, the hips 6.5 forward and 3 down, the back heel up, the straw man knocked back 24°. |
| Movement 3: wind-up | PASS | Ten frames (0.33 s), the Warrior's own. |
| Movement 4: loose things follow | PASS | Looked at: the crest and loincloth. |
| Movement 5: slick | PASS | Measured, the blade's point a frame: wind-up 5.5, 6.6, 7.5, 8.1 (EASED, was 19.3); the strike 29.1 in its one frame (Movement 9); held 0.0–0.4; rip back 15.1, 8.8, 15.6; recovery at most 10.5; mean 5.24. His body, every joint: mean 2.22. |
| Movement 8: feet grip | PASS | Measured (checkGladiator): a foot on the floor moves at most 0.31 a frame; nothing below the floor (-0.04). The stepping foot is in the air while it moves. |
| Movement 9: lightning strike | PASS | One frame from coiled to the point in the straw. |
| Movement 10: hands | **FAIL** | Sword hand: PASS (below). Shield hand: from behind, f10–f13, it is seen in part on the grip (about 30 game pixels) and does not read as a fist at 8× (doubtful counts as failed). |
| Animations 1: big and weighty | PASS | Looked at: the lunge, the drive, the knock-back and the burst. |
| Animations 3: the blow reads | **FAIL** | From behind: PASS, the blade runs long and level into the straw past his shield. From in front: FAIL. The straw man stands dead ahead, between him and the eye, and hides most of the blade at the blow. A few pixels of it show between his fist and the straw. |
| Animations 5: impact | PASS | The straw bursts from the chest and the straw man is driven back on the blade and knocked to 24°. |
| Animations 8: effects are pixel art | PASS | The streak (f10) and the straw bits (f10–f17) are crisp pixels, drawn only where neither figure is. |
| The dispatcher's point 2: the shield seen | **FAIL** from in front | The shield is up, covering his chest and chin, through the wind-up and the strike (measured: its middle 32 ahead and 37 up at the strike). From in front, at the strike, the straw man stands before it and only its top rim shows. From behind, its back shows at his left shoulder. |
| Made and approved 6, 7, 10 | PASS | The films at the game's size beside the Brawler; every frame in `every_frame/`. |
| Made and approved 11: key poses and limits | PASS | The key poses are named above. Measured every frame, in 3D: the point goes 3.1 to 4.3 into the straw f10–f13; the blade's nearest to the post is 4.05; nothing goes through his body or shield (Heroes 6). |

## His hands (the ruling: whole fists at least 4 by 5, judged where seen whole)

- **Sword hand: PASS.**
  - Size: at least 6×9 at its narrowest (front f3, back f16); fewest pixels 31 (front f5) and 25 (back f21).
  - Blocky, with a lit knuckle row over a crease.
  - The handle in and out where it is seen side-on.
  - The wrap's end as a wrist.
  - The blade fixed in the fist: its turn in the fist is at most 80°, the limit a real wrist gives.
- **Shield hand: FAIL** from behind, f10–f13, as in the table. From in front it is seen only in part behind the rim
  (15 pixels at most).
- Close-ups at 8×: `hands_8x.png`.

## What fails, and why

The target dead ahead, with the eye in front of him, puts the straw man between the eye and his blade and shield at the
moment of the blow. I made the straw man as slim as a straw man can be (a chest 10 across, the head and bar small). That
showed the shield's rim and a few pixels of blade, but not the blade at length or the shield's face.

What would mend it (a decision for the dispatcher):
- (a) The thrust driven a little across his body toward the eye's side. Not dead ahead; the old fault.
- (b) The target drawn behind him in the picture's order, for the front view only. Not one scene.
- (c) The tap from in front judged by what the game shows. In the game an enemy also stands there and hides the blade
  the same way.

The shield hand from behind needs its own fist work on the shield's grip.

## Looked at, then measured

Every frame, both views, at 3× (`every_frame/`). The strike at 6×, the hands at 8×. The films big (`gladiator_tap.gif`)
and at the game's size beside the Brawler in his stance (`gladiator_tap_game.gif`).
