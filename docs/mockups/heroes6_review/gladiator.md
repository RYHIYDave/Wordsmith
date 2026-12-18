# The Gladiator: second check

**FAILS at c8e6fa51: 6 faults**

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
7.34 apart, so this is a read problem, not a clip, and is not counted.
Close-up: `gladiator/run_sword_waggle.png` (frames 0, 3, 6, 9, 12, 15).

**6. STANDING, frames 27 to 61 (front): the sword hand is a lump.** At 10×, the fist is a tan block between a white
ball (the pommel) and the crossguard. No fingers or thumb read, at any frame where it is seen side-on. Movement 10
asks for a palm, curled fingers and a thumb over the grip.
Close-up: `gladiator/idle_hand_no_fingers.png` (frames 28, 57, 59).
