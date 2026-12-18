THE TAP FAILS at ae5faa346: 1 fault: the strike, frame 10, from in front and from behind, shows no smear and no
after-images (Movement 9). The single cyan streak does not read as one at the game's size or at 6×. (da651d55, which
adds a smear, was not checked by me: time up.)
HIS STANCE AND RUN: PASS EVERY RULE at bb0ece6b (approved by the owner).

# The Gladiator: second check

**FAILS at ae5faa34: 1 fault, in his tap, by my eye**: no smear or after-images at the strike (Movement 9). His maker passes it with a single cyan streak; that is the dispatcher's call. Everything else in the tap passes, and his stance and run pass every rule they can show (unchanged since bb0ece6b).

Checked: branch `design/heroes6-idle-gladiator` at c8e6fa51, the films as last drawn: standing (90 frames) and running
(18 frames), each from in front and from behind. There is no walk on this branch. Every frame was painted by his own
film tool (`tools/heroes6_gladiator_film.ts`, the painter's own pixels on the Brawler's canvas), not taken from a gif.
I looked at every frame of both films from both sides on sheets at 3× the game's size, then at 6× to 10× wherever
something looked doubtful, and once at 1:1 (the phone's size).

## The rules

| Rule | Verdict | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame: the only alpha values are 0, 110 (the cyan edge) and 255. |
| Pixels 4: light from the upper left, three tones | PASS | Looked at every frame. The lit faces are up and left in both views. |
| Pixels 5: no black outlines; indigo seam; cyan edge | PASS | Measured: no opaque pixel darker than 12 in every frame; the edge is #22d0e0 everywhere. |
| Pixels 7: soft shadow | not in this film | The frames are the figure alone; the shadow is laid by the film or the game. |
| Colour 3 / Pillar 4: only cyan glows | PASS | Measured: none of the enemy's colours (#ff4f8a, #ff3a78, the flame ramp) in any frame. The shield's boss and the salute's sparkle are cyan. The red crest and shield are paint, not glow. |
| Heroes 1: his own body; head a third big | PASS (by eye) | Deep chest, low wide stance, not the Brawler's build. Height 81–84 px standing (the Brawler is 65–72), the crest included. |
| Heroes 2: bold shapes | PASS | Looked at 1:1. |
| Heroes 5: cloth moves | PASS (by eye) | The crest sways and trails his head in the run and the salute. |
| Heroes 6: clean bodies | FAIL | Fault 1. The maker measured the gladius and shield clear of him in 3D (`checks.txt`); I found no other clip by eye. |
| Heroes 7: truly turned | PASS (by eye) | From behind, the sword is still in his right hand and the shield on the far arm. |
| Movement 1: weight | not in this film | No blow or landing in a stance or a run. |
| Movement 3 / 9: wind-up, lightning strike | not in this film | No attack. |
| Movement 4: loose things follow | PASS (by eye) | The crest. |
| Movement 5: slick | FAIL | Fault 2. |
| Movement 6: alive when still | PASS | Breathes, rolls his weight, and has a habit of his own: the salute. |
| Movement 8: feet grip | measured by the maker only | His `checks.txt`: a foot down moves at most 0.00 (stance) and 0.25 (run) a frame. I did not measure it myself. |
| Movement 10: real fists and wrists | FAIL | Faults 3, 4, 5 and 6. |
| Animations 1, 3, 5 | not in this film | No attack or effect yet. The sparkle is the only effect. |
| Animations 8: effects are pixel art | PASS | The sparkle in frames 19–21 has crisp pixels. |
| Made and approved 6: phone size | looked | At 1:1 the shield still reads as a disc stuck on his fist (fault 4). |
| Made and approved 9: real shapes | FAIL | Fault 4. |
| Made and approved 10: beside the Brawler | PASS (by eye) | Same grain; neither finer nor rougher. |
| Made and approved 11: real action, key poses, limits measured | partly | The salute is a named action, and the maker measured bones and joints. Faults 1 and 2 pass those measures but still read wrong. |

## The faults

**1. STANDING, frames 16 to 25 (front): his sword arm is a stiff bar across his chest.** In the salute, the upper arm
and forearm lie flat across his chest at shoulder height as one straight log. No elbow shows, and the blade stands
straight up out of the fist at the middle of his chest. It reads as an arm through his chest, not a bent arm in front
of it. This is the "arm rotates weirdly" fault.
Close-up: `gladiator/idle_arm_across_then_snapped_out.png` (frames 18, 22, 25).

**2. STANDING, frames 25 to 28 (front): the arm snaps out in three frames.** From across his chest (frame 25), the arm is
flung straight out to his side with the sword hanging down (frame 28) in two frames. That is a jump, not a swing. The
maker's own check gives the same number: "the join moves no more than the frames do … mean 1.05, most 15.52" for the
stance, a frame moving 15 times the mean.
Close-up: same picture, frames 26, 27 and 28.

**3. STANDING, frames 28 to 58 (front): the arm held straight out sideways for a whole second, the sword hanging
straight down from the fist.** The arm is horizontal, and the wrist is bent a full right angle down to keep the blade
upright, for 31 frames. No wrist holds there at rest; it reads as an arm turned the wrong way round. The owner named
this fault too.
Close-up: `gladiator/idle_shield_disc_and_hanging_sword.png` (frames 30, 40, 50, 57).

**4. STANDING AND RUNNING, every frame from in front: the shield is a flat disc stuck on his fist.** The round shield
always faces the camera square-on. Its middle sits on his fist, with no forearm, strap or grip behind it, so it reads
as a plate glued to his hand. This is the owner's "plastered on his hand" fault.
Close-up: `gladiator/idle_shield_disc_and_hanging_sword.png`, the shield in every frame shown.

**5. RUNNING, all 18 frames (front): the sword waggles.** I measured the blade's angle on screen (the long axis of its
steel pixels) for every frame. It goes 18.7° (frame 0), 32.7° (frame 6), 24.1° (frame 9), 31.4° (frame 12) and
20.6° (frame 17). That is a 14° rock back and forth twice in every 18-frame loop, while the fist moves less. The blade
pivots about the hand instead of riding with it. This is the owner's "waggles way too much" fault.
On screen, the tip also runs onto the shield's lower rim in frames 3–6 and 12–15. The maker's 3D measure keeps them
7.34 apart, so this is a read problem, not a clip (it went with fault 5, mended at b5323724).
Close-up: `gladiator/run_sword_waggle.png` (frames 0, 3, 6, 9, 12, 15).

**6. STANDING, frames 27 to 61 (front): the sword hand is a lump.** At 10×, the fist is a tan block between a white
ball (the pommel) and the crossguard. No fingers or thumb read, at any frame where it is seen side-on. Movement 10
asks for a palm, curled fingers and a thumb over the grip.
Close-up: `gladiator/idle_hand_no_fingers.png` (frames 28, 57, 59).

## b5323724 (the maker's mend, `design/heroes6-gladiator-arms`, steps 1–3: ae906f35, 77d64f62, b5323724)

I painted every frame again with his film tool at this commit (standing 90, running 18, front and back). I looked at
every frame of the standing film from the front at 3×, the doubtful frames at 5× to 10×, and measured the run's blade.

- **Fault 3 (the arm held straight out with the sword hanging down): MENDED.** From frame 29 the arm hangs out and
  down at his side, the blade going on along the line of the forearm. No right-angle wrist.
  Close-up: `gladiator/b5323724_idle_arm_and_shield_mended.png` (frames 35, 45, 58).
- **Fault 4 (the shield a disc stuck on his fist): MENDED.** The shield now turns with his forearm, seen at a slant in
  most of the standing film, and the forearm shows behind it (same close-up). His maker's check: the shield nearest
  him 1.96 (was 1.08).
- **Fault 5 (the sword waggles in the run): MENDED.** Measured again the same way: the blade's angle on screen now
  stays between 22.6° and 30.6° (it was 18.7° to 32.7°). His maker's own figure: at most 6.8° off its mean direction
  (was 29.6°).
  Close-up: `gladiator/b5323724_run_sword_steady.png` (frames 0, 3, 6, 9, 12, 15).
- **Fault 2 (the arm snaps out of the salute): STILL FAILS.** Frames 25 to 28: the blade upright before his face
  (25), then the arm flung out at his hip with the blade level (27), then fully out with the blade turned down (28).
  It goes in three frames, still a jump. His maker's own check now reads "the join moves no more than the frames do …
  mean 1.23, most 17.27": the largest single step is bigger than before (15.52). The pixels agree: the largest
  frame-to-frame changes are at 26→27 (1,347) and 58→61 (1,455, 1,408, 1,351), against a mean of 435.
  Close-up: `gladiator/b5323724_idle_snap_25_to_28.png`.
- **Fault 1 (the salute's arm a stiff bar across his chest): STILL FAILS, on the look.** The maker mended its cause, a
  roll of 150–160° at the shoulder, and kept the salute on purpose ("forearm across the chest"). Frames 16–25 still
  show a straight log across his chest at shoulder height with no elbow seen (frame 25 in the same close-up). I count
  it because it reads the same as before. If the owner approves the salute as a pose, this one falls away.
- **Fault 6 (the sword hand a lump): STILL FAILS.** At 10×, the fist is still a tan block between the pommel's white
  knob and the crossguard, with no fingers or thumb. In frame 28 the hand and the foreshortened blade make a pale
  scribble.
  Close-up: `gladiator/b5323724_idle_hand.png` (frames 28, 29, 57).
- **Nothing new broke** that I found. All his own checks pass at this commit.

## 562933a9 (the maker's next mend: the salute made a raise, the fist given fingers)

I painted every frame again at this commit (standing 90, running 18, front and back), looked at every standing frame
from the front at 3× and the raise, the way down and the fist at 4× to 10×, and measured.

- **Fault 1 (the salute's arm a bar across his chest): MENDED.** The salute is now a raise to the crowd. His arm is
  bent out to his right, the blade up beside his helm (frames 12–27). No straight limb lies across his chest. The
  blade touches the outline of his helm and crest on screen in frames 17, 23 and 26, but does not pass into them (his
  maker's check: the gladius nearest his helm or crest 0.24).
  Close-up: `gladiator/562933a9_raise.png` (frames 14, 17, 20, 23, 26).
- **Fault 2 (the snap out of the salute): MENDED.** The way down now takes 8 frames (27–36) and the return to guard 14.
  His maker's check: "most 7.81" against a mean of 1.13 (it was 17.27). The pixels: the largest frame-to-frame change
  is now 1,167 (frame 34→35) against a mean of 448, with no spike (it was 1,455).
  Close-up: `gladiator/562933a9_way_down_no_snap.png` (frames 27 to 36).
- **Fault 6 (the sword hand a lump): MENDED, with a note.** At 10×, the fist shows two dark creases between finger
  bands, a lit knuckle row and the thumb set off (clearest in frame 62, square-on). Side-on (frames 32–50) it is about
  five pixels, and the creases are all that can show at that size.
  Close-up: `gladiator/562933a9_fist.png` (frames 32, 40, 50, 62).
- **Faults 3, 4, 5 stay mended.** The run's blade angle is the same as at b5323724 (22.6° to 30.6°). The shield is
  still worn on his forearm (nearest 1.96).
- **Measured again:** alpha only 0, 110 and 255; the edge #22d0e0 alone; no enemy colours; all his own checks pass.
- **Nothing new broke** that I found.

## bc07c3f3 (the sword thrown up to the crowd; the shield kept worn)

- **The raise: changed and clean.** The sword is now thrown straight up on a long arm (frames 13–28), the blade on the
  arm's line to the sky, and comes down the same way by frame 33. In frames 16 and 32 the blade passes upright in front
  of his helm and crest. His maker's check keeps it 0.45 off them ("the gladius never enters his body, arms, helm or
  crest (nearest 0.45)"), so it passes in front, not through.
  Close-up: `gladiator/bc07c3f3_sword_thrown_up.png` (frames 16, 18, 20, 24, 28, 30, 32).
- **From behind, the loop over his crest: gone.** At 562933a9 his raised shield arm showed from behind as a brown
  hook over his crest (frames 36–57). I looked at it and judged it no fault, since it was clear of the crest by his
  maker's measure; the dispatcher counted it as one, and it reads badly. Now the shield stays behind his body from
  behind in every frame.
  Close-up: `gladiator/bc07c3f3_from_behind_no_loop.png` (frames 36, 42, 48, 54).
- **Slick:** his maker's check now reads "mean 1.45, most 8.41". The pixels: largest step 1,191 (frame 12→13)
  against a mean of 457. No spike.
- **Measured again:** alpha only 0, 110 and 255; edge #22d0e0 alone; no enemy colours; all his checks pass.
- **Nothing new broke** that I found.

## bb0ece6b (his fists a third bigger)

At the dispatcher's ruling on hands, his fists are drawn a third bigger than life. I painted every frame again and
looked at the fist at 8×.

- **The fist:** now blocky, with a lit knuckle row and a crease, the handle going in and out and the wrap at the
  wrist. His maker measures it at 7×7 px at the smallest from the front. This also settles my note on fault 6.
  Close-up: `gladiator/bb0ece6b_fist.png` (frames 0, 38, 50, 62).
- **Measured again:** his checks all pass (the gladius nearest his body, helm or crest 0.53); alpha only 0, 110 and
  255; edge #22d0e0 alone; no enemy colours; the largest pixel step 1,215 against a mean of 472.
- **Nothing new broke** that I found.

## a6f55279 (his tap: the thrust from behind his shield, one move first)

His first attack, 37 frames: ready (0); wind-up (1–9: the shield foot steps in, the shield punched forward); the
strike (10, one frame), the point into a straw man; follow-through (10–15); recover (15–36). I painted all 37 frames
from both sides, looked at every one at 3× and at frames 7–12 at 4× to 5×, and measured. His own checks pass ("tap
ALL OK": the gladius 3.24 from his body, the shield 3.92; feet 0.32; no bone stretches). Crisp pixels (0, 110, 255
only), the edge #22d0e0, no enemy colours: PASS. Nothing passes through him that I could see. But the move falls short
of the attack rules, a notch too low (Animations 1), in three ways:

- **1. THE STRIKE IS NOT A FLASH (Movement 9).** Frame 10 shows no smear, no after-images and no speed lines that I
  can see from either side (his maker writes of "one cyan streak"; it does not read at the game's size). Measured,
  the strike frame changes 1,925 px (frame 9→10). The wind-up's own steps are 1,327 and 1,512 (frames 2–4), so the
  strike does not stand apart from the wind-up as a lightning hit should.
  Close-ups: `gladiator/a6f55279_tap_strike_front.png` and `gladiator/a6f55279_tap_strike_back.png` (frames 7 to 12).
- **2. NO WIND-UP OF THE SWORD ARM (Movement 3, Movement 9 "big wind-up").** From in front, the blade already points
  at the straw man through the wind-up (frames 2–9), low by his hip; it never draws back. The thrust then only
  straightens the arm a short way. The coil is in his legs and shield, not in the arm that strikes.
  Close-up: `gladiator/a6f55279_tap_windup_front.png` (frames 0, 2, 4, 6, 8, 9).
- **3. NO POWER AT THE HIT (Animations 1 and 5).** The point goes into the straw and the straw man rocks 9°. Nothing
  flies off it (no straw, no dust, no flash), there is no shake, and nothing glows or crackles. Beside the Warrior's
  crescent and the Wave, it is a quiet blow.

Not counted: the left hand is only seen in part behind the shield's rim, as his maker says. That is right for a hand
gripping a shield from behind.

## 83e87c97 and 397768dd (the tap: a full lunge, dead ahead, the straw bursting)

Painted again: all 37 frames from both sides, and frames 6–17 looked at at 4×. His checks: tap ALL OK (gladius 3.24 from
his body; shield 2.82 from it; feet 0.31). The strike frame is the only fast one (his maker's numbers: the point moves
5.5–8.1 a frame in the wind-up, 29.1 in the strike).

- **My fault 2 (no wind-up of the sword arm): MENDED.** He drops into a full lunge, the fist held back at his hip
  through the wind-up, and the thrust drives the blade long and level into the straw (from behind, frames 10–12).
- **My fault 3 (no power at the hit): MENDED, mostly.** Straw bursts from the straw man's chest (frames 10–17), and it
  is driven back on the blade and knocked over to 24°. The burst is a scatter of small single pixels. It reads, but it
  is light.
- **1. STILL FAILS: no smear or after-images at the strike (Movement 9).** Frame 10, from either side, shows the blade
  at full reach with no smear or after-image I can see. His maker's "one cyan streak" does not read at this size.
- **2. FAILS (his maker's own): from in front, the straw man hides the blade and the shield at the blow** (frames
  10–14). Only a few pixels of blade show between his fist and the straw, and only the shield's top rim. The blow
  does not read from the front (Animations 3). His maker offers three ways to mend it, for the dispatcher to choose.
- **3. FAILS (his maker's own): his shield hand from behind, frames 10–13, is not readable as a fist** (Movement 10,
  the ruling on hands; about 30 px, seen in part on the grip). I agree from the close-up.
Close-ups: `gladiator/397768dd_tap_front.png` and `gladiator/397768dd_tap_back.png` (frames 6, 8, 9, 10, 11, 12, 14,
17).

## 2c826bce (the dispatcher's decisions on the tap)

His sculpt and moves are unchanged since 397768dd (only the film tool changed), so the frames are the same as I
checked there.
- **Fault 2 at 397768dd (from in front, the straw man hides the blow): SETTLED by the dispatcher's decision.** The
  straw man is drawn faint in the films' front panel only (a film device; the game draws it whole). Through it the
  arm at full reach, the blade in the straw chest, the streak and the burst show.
- **Fault 3 (the shield hand from behind): MENDED by ruling B** (one joined patch of 3 px or more on the grip): from
  behind 32, 29, 31, 30, 10 px (frames 10-14), by his maker's measure.
- **New by ruling B, his maker's own FAIL: from in front, frames 15 and 16, the shield hand shows a loose pixel**
  (patches 8+1 and 7+2). Counted.
- **Fault 1 (no smear or after-images at the strike): STILL FAILS, by my eye.** The frames are unchanged. The single
  cyan streak his maker drew does not read to me as the smear and after-images Movement 9 asks for. It is the
  dispatcher's call whether one streak is enough.

## ae5faa34 (the tap: hands mended to ruling B; the faint straw man 0.55)

Painted again: all 37 tap frames, both sides. Frames 10, 15 and 16 looked at at 6×.
- **The shield hand's loose pixel (frames 15-16, from in front): MENDED.** None is seen at 6×. His maker counts every
  frame: 0 pieces of a hand under 3 px, no fist in two pieces.
- **Fault 1 (no smear or after-images at the strike): STILL FAILS, by my eye, unchanged.** Frame 10 from in front shows
  the blade in the straw with no smear or after-image.
  Close-up: `gladiator/ae5faa34_tap_front_10_15_16.png`.

## da651d55 (a smear at the strike): NOT CHECKED by me, time up at 12:45 ET

His maker added a smear to the strike and fails it himself: "the strike's smear shows from behind but is hidden from
in front". I did not paint or look at this commit. My verdict stays as at ae5faa34 until it is checked.
