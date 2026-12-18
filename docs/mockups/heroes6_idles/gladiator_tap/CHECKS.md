# The Gladiator's TAP: the thrust from behind his shield. The art rulebook's checks, by his maker

## His sword arm (18 Dec 2026, the dispatcher's messages of 21:08 and 21:09 UTC)

**The guard (f0–f2, f21–f36)** is as in the stance's CHECKS.md ("His guard arm"): the elbow swung out, the hand 4 out
toward his right hip, down at his side from in front with no wing. From behind, the sleeve still lies over the lower right of
his back (NO).

**The wind-up and rip back (f3–f20)** stay the approved pose. The dispatcher's two conditions were checked at 8x in every one of
those frames (the block at the foot of `clipping_8x.png`):
- (a) OUTSIDE HIS TRUNK, measured on the sculpt (the sleeve's surface against the trunk's surface, below the armpit).
  - As approved it sank in by up to 1.9 (the upper arm, f3–f9 and f15–f22) and 2.3 (the forearm at f16).
  - LIFTED OUT the least way that clears 0.5: the elbow swung out about the line from shoulder to hand, with the hand and
    blade left where they were (`ARM_LIFT`, 19–28° in f3–f9 and f14–f20).
  - At the strike (f10–f13) the arm is near straight, so a swing moves nothing. There the hand is carried 3 out to his right
    (`ARM_OUT`; 1.5 at f9 and f14). The blade still goes into the straw (checks ALL OK).
  - Clear of the trunk by: f3 0.7, f4 0.8, f5–f8 0.6, f9 0.7, f10–f13 0.5, f14 3.1, f15 0.8, f16 0.6, f17 1.6, f18 0.9,
    f19 0.8, f20 0.7.
  - The top of the sleeve meets him at the armpit, as in the guard.
- (b) READS AS HIS ARM: 17 of the 18 frames PASS on the dispatcher's ground: "his sword arm drawn back, seen before his
  back; clear of the trunk by N".
  - **f15 FAILS:** a dark band (the arm in shadow) runs across his back above the quilted elbow, and the two do not read as
    one arm from the shoulder guard to the fist. It was so as approved too. Doubtful, so failed.

REMADE: the films, the game-size film, the three every-frame sheets, `checks.txt` (ALL OK), `hands_8x.png`,
`clipping_8x.png` (13 places at 7 frames, both views, 182 PASS; plus the 18-frame arm block, 17 PASS, 1 FAIL).

**VERDICT: every rule PASSES.** The strike's smear shows from in front and from behind.

The dispatcher's points of 12:47 and 13:22 Eastern, done:
1. THE SMEAR FROM IN FRONT (Movement 9), strike frame f10, fading on f11 (`smear`, `keepOff` in gladiator_moves.ts):
   - From in front it is drawn over his own sword arm and body where the thrust's path truly lies. It is masked off his
     face, his helm and crest, the shield and his fists: those parts are drawn alone and the smear never goes on them.
   - The after-images (three, each paler: #b8fff8, #aeacd0, #706e94) are the blade and the sword forearm at their true
     places between the frame before and the strike, along the blade's TRUE path, never bent or lifted to show. From in
     front they fan back up-left from the point toward his hip, as the path really runs.
   - A bright cyan glint at the point on the strike frame.
   - Four short cyan speed lines behind the sword hand along the thrust's true line (f11: one image, two dark-cyan lines).
   - Whole pixels only.
   - Judged at the game's size: from in front and from behind the strike reads as a flash with a trail, then the straw
     bursts.
   - Counted afterwards: the smear leaves each fist whole (front f10: sword fist one piece of 41, shield hand 13; f11: 43
     and 15).
2. NATURAL (his word, 12:51 Eastern: "I think you put things at weird angles so that the player will be able to see them
   clearly but it's not natural."). Looked at every frame, both views, at the game's size and at 3-4x:
   - The sword arm, the wrist and the blade are one line into the straw at the blow (blade in line with the forearm,
     level).
   - The wind-up draws the hand back low by the hip, the point toward the target, as a real thrust is cocked.
   - The shield is carried on the forearm before his chest.
   - MENDED, f14-f19: the shield had been held out wide and flat at shoulder height through the rip back (a hold put in
     only to hide a sliver of his hand). It is now carried before his chest as in the rest of the move. The hand's
     slivers are mended by the hand rule instead.
   - Nothing is turned to the camera to be seen.
3. The faint straw man in the film's front panel stays: a film device, said under the panel.

The dispatcher's two points on 2c826bcec, done:
1. THE HANDS MENDED, as the Spellslinger's maker did (ruling B). Each frame is drawn a second time with each fist in a
   flat colour of its own (`handMarks`, `CrestMore.handMark`). Any piece of a hand under 3 joined pixels, and any second
   piece of a fist under 5 beside its main one, is painted as what lies next to it and covers the rest: each pixel takes
   the commonest colour of its neighbours that are not hand (`mendHands`, the tap only).
   Counted afterwards, every frame, both views:
   - 23 pixels mended: the shield hand from in front f15 (1) and f16 (2); the rest single pixels of the sword fist beside
     its grip.
   - 0 pieces under 3 joined pixels; 0 fists in two pieces (back f14's 44 + 3 is mended to one).
   - Of the mended pixels, 0 left transparent (no hole), 0 turned to the cyan edge, and 0 in a colour not found beside it.
2. THE FAINT STRAW MAN raised from 0.4 to 0.55, so the eye finds it at once and his shield and blade still show through.
   The words under the panel are unchanged.

The dispatcher's decisions on 397768dd2, done:
1. FRONT VIEW, A FILM DEVICE ONLY. The scene is one scene, the straw man dead ahead, as before. In the films' "from in
   front" panel only (big and at the game's size), the straw man is laid over him at a little over half its
   strength (0.55), so he, his shield and his blade show through it. The streak and the straw burst are kept at full strength. The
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
| Heroes 6: clean bodies | PASS except f15 from behind (below) | Measured every frame: gladius to his body 2.75, to his shield 4.36; shield to his body 2.82; sword arm 6.16 (checkGladiator). The sleeve against his trunk on the sculpt: see "His sword arm" above. |
| Heroes 7: truly turned | PASS | One scene from two sides. |
| Movement 1: weight | PASS | A full lunge: front foot 10 ahead, hips 6.5 forward and 3 down, back heel up; the straw man knocked to 24°. |
| Movement 3: wind-up | PASS | Ten frames (0.33 s), the Warrior's tap's own. |
| Movement 4: loose things follow | PASS | The crest and loincloth. |
| Movement 5: slick | PASS | Measured, the blade's point a frame: wind-up 5.5–8.1 (eased, it was 19.3); the strike 29.1 in its one frame (Movement 9); held 0.0–0.4; rip back at most 15.6; mean 5.24. His body: mean 2.33. |
| Movement 8: feet grip | PASS | Measured: a foot on the floor moves at most 0.31 a frame; nothing below the floor (-0.04). |
| Movement 9: lightning strike | PASS | One frame from coiled to the point in the straw. On f10 (fading f11) the smear: three after-images of the blade and sword forearm along their true path, each paler; a cyan glint at the point; four speed lines behind the hand along the thrust; drawn over his arm and body but never his face, helm, shield or fists. At the game's size it reads as a flash with a trail, from in front and from behind, then the straw bursts. |
| NATURAL: everything held, carried and aimed as a real man would; nothing turned to the camera to be seen | PASS | Looked at every frame, both views, at the game's size and at 3-4×. The shield held out flat at f14-f19 is mended (above). |
| Movement 10: hands | PASS | Sword hand: at least 6×9, blocky, knuckles over a crease, the handle in and out, the wrap's end as a wrist, the blade's turn in the fist at most 80°. Shield hand by ruling B: from behind f10–f14 one piece of 32, 29, 31, 30, 10 pixels on the grip; from in front f10–f16 one piece of 7–15; else unseen. After mending: 0 pieces under 3, 0 fists in two pieces, every frame, both views. |
| Animations 1: big and weighty | PASS | The lunge, the drive, the knock-back and the burst. |
| Animations 3: the blow reads | PASS | From behind: the blade long and level into the straw past his shield. From in front, with the film's faint straw man: the arm at full reach, the blade going down-right into the straw's chest, the streak and the burst. The blade is shorter there, pointing partly at the eye: that is the nature of that side. |
| Animations 5: impact | PASS | Straw bursts from the chest; the straw man is driven back on the blade and knocked to 24°. |
| Animations 8: effects are pixel art | PASS | The streak (f10) and the straw bits (f10–f17): crisp pixels. |
| The shield seen (the dispatcher's point 2) | PASS | From in front, with the faint straw man: the red shield held up before his chest and chin through the wind-up and the strike, the blade going in past its rim. From behind: its back at his left shoulder. |
| Made and approved 6, 7, 10 | PASS | The films at the game's size beside the Brawler; every frame in `every_frame/`. |
| Made and approved 11: key poses and limits | PASS | The key poses are named above. Measured every frame: the point goes 3.1–4.3 into the straw (f10–f13) and is out at f14 (4.5 clear); the blade's nearest to the post is 4.05; nothing goes through his body or shield. |

## His hands

- **Sword hand: PASS.** **Shield hand: PASS** by ruling B, after mending (point 1 above).
- Close-ups at 8×: `hands_8x.png`. They include back f14, where the sword fist was in two pieces, and front f15–f16, where
  the shield hand's loose bits were mended into the rim.

## Looked at, then measured

Every frame, both views, at 3× (`every_frame/`: from in front as the game draws it and as the film shows it, and from behind). The strike at 6×, the hands at 8×. The films big (`gladiator_tap.gif`)
and at the game's size beside the Brawler in his stance (`gladiator_tap_game.gif`).
