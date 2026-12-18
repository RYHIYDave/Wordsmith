# The Cannoneer: second check

**FAILS at 15980b8a: 2 faults**

Checked: branch `design/heroes6-idle-cannoneer` at 15980b8a, the films as last drawn: standing (90 frames), walking
(28) and running (20), each from in front and from behind. Every frame was painted by his own film tool
(`tools/heroes6_cannoneer_idle.ts`, the painter's own pixels on the Brawler's canvas), not taken from the gifs.
I looked at every frame on sheets at 3× the game's size (the standing film at every third frame, then the doubtful
frames in full), at 5× to 10× on his shirt, arms and the hoist, and once at 1:1.

## The rules

| Rule | Verdict | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS | Measured every frame: the only alpha values are 0, 110 (the cyan edge) and 255. The cyan smoke is whole pixels. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; seam; cyan edge | PASS | Measured: the edge is #22d0e0 everywhere. The only near-black pixels (2 to 10 a frame, from the front) are inside the cannon's bore, which is a hole, not an outline. |
| Pixels 7: soft shadow | not in this film | The frames are the figure alone. |
| Colour 3 / Pillar 4: only cyan glows | PASS | Measured: none of the enemy's colours in any frame. The smoke out of the bore is cyan; the red cap is paint, not glow. |
| Heroes 1: his own body; head a third big | PASS (by eye) | A broad, hunched dock-hand build, not the Brawler's. |
| Heroes 2: bold shapes | PASS | Looked at 1:1. |
| Heroes 5: cloth moves | not in this film | His clothes are a tight shirt and trousers; nothing loose to move. |
| Heroes 6: clean bodies | FAIL | Fault 1. |
| Heroes 7: truly turned | PASS (by eye) | From behind, the cannon is still held in front of him in the same hands. |
| Movement 1, 3, 9: weight, wind-up, strike | not in this film | No attack. |
| Movement 4: loose things follow | PASS (by eye) | The smoke trails and settles. |
| Movement 5: slick | FAIL | Fault 2. |
| Movement 6: alive when still | PASS | Breathes, shifts his weight, and has a habit: he hoists the cannon and blows smoke out of it. |
| Movement 8: feet grip | not measured by me | His checks tool (`tools/heroes6_cannoneer_checks.ts`) was not run in this pass. |
| Movement 10: real fists and wrists | PASS (by eye) | At 6× his fists show knuckles round the cannon, and it does not slide. |
| Animations 1, 3, 5, 8 | not in this film | No attack. The smoke is crisp pixel art. |
| Made and approved 6: phone size | looked | Fault 1 reads at 1:1 as a bare stripe down his striped back. |
| Made and approved 9: real shapes | PASS (by eye) | |
| Made and approved 10: beside the Brawler | PASS (by eye) | Same grain. Height 71–77 px standing (the Brawler is 65–72); the owner has asked for him bigger. |
| Made and approved 11 | not judged | |

## The faults

**1. FROM BEHIND, EVERY FRAME OF STANDING, WALKING AND RUNNING: his arm comes out through the back of his shirt.** Seen
from behind, his near arm starts in the middle of his back, beside his neck, with striped shirt showing on both sides
of where it starts. It runs down his back to an elbow behind his waist, and the forearm must then pass through his
body to reach the cannon in front. The shoulder is inside the shirt, not at its armhole. This is the owner's
"shirt clipping" fault.
Close-ups: `cannoneer/from_behind_arm_through_shirt_standing.png` (frames 0, 30, 60),
`cannoneer/from_behind_arm_through_shirt_walking.png` (frames 0, 14),
`cannoneer/from_behind_arm_through_shirt_running.png` (frames 0, 10).

**2. STANDING, FROM IN FRONT, frames 45 to 48: the hoist jumps.** The cannon goes from low at his hip to up at his chest
in three frames. Frame 45→46 changes 1,930 pixels, the most in the film against a mean of 447. It reads as a jump,
not a heave with weight.
Close-up: `cannoneer/standing_hoist_jump.png` (frames 44 to 48).
