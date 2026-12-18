# The Gladiator's TAP: the thrust from behind his shield. The art rulebook's checks, by his maker

**VERDICT: FAIL, on one point: Movement 10, the shield hand from in front at f15 and f16.** As he comes off the lunge,
a 1- or 2-pixel bit of his left fist shows beside the main patch (8 and 7 pixels) at the shield's rim: a loose dot, by
ruling B. I tried holding the shield and turning its elbow (-14°, -18°, -24°). -14° is the best (it was 4 frames of loose
bits, now 2), but none of them clears it. Every other rule passes.

The dispatcher's decisions on 397768dd2, done:
1. FRONT VIEW, A FILM DEVICE ONLY. The scene is one scene, the straw man dead ahead, as before. In the films' "from in
   front" panel only (big and at the game's size), the straw man is laid over him at about a third of its strength
   (0.4), so he, his shield and his blade show through it. The streak and the straw burst are kept at full strength. The
   panel says so in plain words: "from in front (the straw man drawn faint so you can see the blow)". The game draws the
   straw man whole: `every_frame/tap_front.png` shows the frames as the game draws them, and
   `every_frame/tap_front_faint.png` as the film shows them. From behind is unchanged. (`tools/heroes6_tap_film.py`,
   `faint`; the straw-less frames come from `paintGladiatorAt(..., straw=false)`.)
2. THE SHIELD HAND, judged by ruling B: one joined patch of 3 or more pixels on the grip, or nothing, passes.
3. THE FILMS' WORDS: "The Gladiator: TAP, a thrust from behind his shield" / "one tap, one thrust into the straw man in
   front of him". The game film: "The Gladiator: TAP" / "the game's size on floor 1, and twice as big; the Brawler on the
   left". (That film shows him at the game's size and at twice it, so I wrote "twice as big", not "3x".)

His stance and run are bb0ece6b8's byte for byte (re-rendered and compared).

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
| Pixels 1: crisp pixels | PASS | Measured every frame, both views, as the game draws them: alpha only 0, 110, 255. (The faint straw man is the film's alone.) |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; cyan edge | PASS | Measured: darkest opaque pixel 16; the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | Laid by the film, as the game lays it. |
| Colour 3: only cyan glows | PASS | Measured: none of the enemy's pinks. The streak is cyan; the straw burst is straw paint. |
| Heroes 1, 2, 5 | PASS | Looked at: the crest whips back in the lunge and forward on the rip back; the loincloth is shaded as cloth (tap only). |
| Heroes 6: clean bodies | PASS | Measured every frame: gladius to his body 3.24, to his shield 8.10; shield to his body 2.52; sword arm 3.78. |
| Heroes 7: truly turned | PASS | One scene from two sides. |
| Movement 1: weight | PASS | A full lunge: front foot 10 ahead, hips 6.5 forward and 3 down, back heel up; the straw man knocked to 24°. |
| Movement 3: wind-up | PASS | Ten frames (0.33 s), the Warrior's tap's own. |
| Movement 4: loose things follow | PASS | The crest and loincloth. |
| Movement 5: slick | PASS | Measured, the blade's point a frame: wind-up 5.5–8.1 (eased, it was 19.3); the strike 29.1 in its one frame (Movement 9); held 0.0–0.4; rip back at most 15.6; mean 5.24. His body: mean 2.33. |
| Movement 8: feet grip | PASS | Measured: a foot on the floor moves at most 0.31 a frame; nothing below the floor (-0.04). |
| Movement 9: lightning strike | PASS | One frame from coiled to the point in the straw. |
| Movement 10: hands | **FAIL** | Sword hand PASS: at least 6×9, blocky, knuckles over a crease, the handle in and out, the wrap's end as a wrist, the blade's turn in the fist at most 80°. Shield hand by ruling B: from behind, f10–f14, one joined patch of 32, 29, 31, 30, 10 pixels on the grip: PASS. From in front, f10–f14, one patch of 13–15 (f14: 10): PASS. **f15: 8 + 1, f16: 7 + 2: a loose bit: FAIL.** |
| Animations 1: big and weighty | PASS | The lunge, the drive, the knock-back and the burst. |
| Animations 3: the blow reads | PASS | From behind: the blade long and level into the straw past his shield. From in front, with the film's faint straw man: the arm at full reach, the blade going down-right into the straw's chest, the streak and the burst. The blade is shorter there, pointing partly at the eye: that is the nature of that side. |
| Animations 5: impact | PASS | Straw bursts from the chest; the straw man is driven back on the blade and knocked to 24°. |
| Animations 8: effects are pixel art | PASS | The streak (f10) and the straw bits (f10–f17): crisp pixels. |
| The shield seen (the dispatcher's point 2) | PASS | From in front, with the faint straw man: the red shield held up before his chest and chin through the wind-up and the strike, the blade going in past its rim. From behind: its back at his left shoulder. |
| Made and approved 6, 7, 10 | PASS | The films at the game's size beside the Brawler; every frame in `every_frame/`. |
| Made and approved 11: key poses and limits | PASS | The key poses are named above. Measured every frame: the point goes 3.1–4.3 into the straw (f10–f13) and is out at f14 (4.5 clear); the blade's nearest to the post is 4.05; nothing goes through his body or shield. |

## His hands

- **Sword hand: PASS.** As in the table.
- **Shield hand: FAIL at f15–f16 from in front** (a 1–2 pixel loose bit beside the patch).
  - Measured: the fist alone in one flat colour in a scratch render, its joined patches counted.
  - Every other frame it is either unseen or one joined patch of at least 3 pixels on the grip.
- Close-ups at 8×: `hands_8x.png`, the loose one marked.

## Looked at, then measured

Every frame, both views, at 3× (`every_frame/`: from in front as the game draws it and as the film shows it, and from behind). The strike at 6×, the hands at 8×. The films big (`gladiator_tap.gif`)
and at the game's size beside the Brawler in his stance (`gladiator_tap_game.gif`).
