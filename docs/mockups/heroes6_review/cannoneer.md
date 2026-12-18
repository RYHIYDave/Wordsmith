THE STILL FAILS at f54259480: 5 faults

THE OWNER'S WORD on this still, 18 Dec 2026, to the second checker: “The cannoneer is closer but still looks like a freak”.
Read as: better than the power-lifter still, but the body's proportions still read as wrong. What I see that makes him a
freak, looked at again in the six figures and in the shapes-only row of `cannoneer_massive.png`:
- A SMALL HEAD ON A HUGE BODY. His head is about the Brawler's size, but his trunk is nearly twice the Brawler's width
  (66 to 80 px wide against 37 to 40), so it reads as a pinhead. Heroes 1 asks for heads about a third bigger than life.
- APE ARMS. His arms hang out and down past his crotch, and his fists reach about his knees. The forearms are as thick as
  the upper arms, and the elbows bow out. In the shapes-only row the silhouette reads as a gorilla, not a man.
- NO NECK. The shoulders rise to his ears, and the neck is a flat square patch under the beard (fault 1 below).
- SHORT, SPLAYED LEGS. His legs stand in a wide A under a trunk that is taller than they are, knees in and feet far
  apart. It reads as a squat or a sumo stance, not a big man standing tall.
- Together: a man who carries barrels all day is broad and heavy, but his limbs and head are in proportion. Here
  everything but the trunk is too small or too long.
This is the fifth fault, the owner's own, and it outweighs the measured rules below.

(Written at 12:46 ET, after the dispatcher's messages of 10:38 to 12:29 reached me late, at 12:44. Judged by eye on
`cannoneer_massive.png` and `closeups/massive_6x.png` at f5425948, each of the six figures alone, at the game's size and
at 4× to 6×. Not measured by me: there was no time to paint the figures myself.)

FIVE QUESTIONS:
1. A massive man at a glance, not a blob, a giant or merely scaled up? **YES.** A barrel trunk, a round belly over a
   belt, thick arms hanging out from his sides, at the Brawler's height.
2. Tall and square, head up on a thick neck? **NO.** His shoulders are level and he stands square, but his neck reads as
   a flat square patch of skin under his beard, like a bib, in all six figures, not as a thick neck.
3. Facing you, his face as readable as the Brawler's? **NO.** His eyes are lost under the cap's brim (a dark pixel or
   two at 4×). The beard and moustache read; the eyes do not.
4. His shirt covers his trunk everywhere? **YES.** Stripes from shoulder to belt in all six figures; nothing shows
   through.
5. Both carries read at the game's size, each hand a hand? **NO** for the gun in one hand. At the game's size the gun
   hanging at his side reads as a grey lump against his leg, in both facings. On his shoulder it reads. His fists are
   blocky with a knuckle row at 6× (ruling A-D: pass).

THE FAULTS:
1. The neck reads as a flat square patch (question 2), all six figures.
2. The eyes are not seen (question 3), all three figures facing you and all three turned down-right.
3. The one-hand carry reads as a lump at the game's size (question 5), both facings.
4. Turned down-right with the gun on his shoulder, the gun's breech lies across the side of his face (Heroes 2; the
   dispatcher's "does a weapon lie across the face").

THE RULES A STILL CAN SHOW (by eye only): Pixels 4 (light from the upper left) PASS; Pixels 5 (the cyan edge, no black
outline) PASS; Colour 3 (only cyan: the bore's glint) PASS; Heroes 1 (his own build; his head about the Brawler's size)
PASS; Heroes 6 (nothing through the shirt) PASS; Heroes 7 (the two facings truly turned, the gun in the same hand)
PASS; Movement 10 (fists, ruling A-D) PASS; Made and approved 10 (beside the Brawler: same grain) PASS. Pixels 1
(crisp) NOT MEASURED by me.
Close-up: `cannoneer/f5425948_massive_6x.png` (his maker's own 6× sheet, the six figures).

HIS FILMS (set aside by the owner), the old verdict:
# The Cannoneer: second check

**FAILS at 502687c3 (his films): 2 faults, both from behind.** His new massive build (ae7495b3) is only stills, no films yet; in those stills the arm from behind is mended (see the last section) (his maker's newest, which fails them himself): his arms read as coming out of his back and his head, and his right hand is hidden. From in front he passes. At 3adb3f5b I passed him, wrongly: the same fault was there, and I had first reported it and then withdrawn it. At 2baeca50: 3 faults (one of them, a hole in the vest behind his neck, I missed and his maker found). As last drawn, at 15980b8a: 3 faults (corrected below; my first count of 2 missed two, and the fault I then withdrew was reinstated at 502687c3).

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
| Heroes 6: clean bodies | FAIL | Faults 1a and 1b (see the correction; my fault 1 is struck out). |
| Heroes 7: truly turned | PASS (by eye) | From behind, the cannon is still held in front of him in the same hands. |
| Movement 1, 3, 9: weight, wind-up, strike | not in this film | No attack. |
| Movement 4: loose things follow | PASS (by eye) | The smoke trails and settles. |
| Movement 5: slick | FAIL | Fault 2. |
| Movement 6: alive when still | PASS | Breathes, shifts his weight, and has a habit: he hoists the cannon and blows smoke out of it. |
| Movement 8: feet grip | not measured by me in this pass | His checks tool was run later, at 2baeca50: see the last section. |
| Movement 10: real fists and wrists | PASS (by eye) | At 6× his fists show knuckles round the cannon, and it does not slide. |
| Animations 1, 3, 5, 8 | not in this film | No attack. The smoke is crisp pixel art. |
| Made and approved 6: phone size | looked | |
| Made and approved 9: real shapes | PASS (by eye) | |
| Made and approved 10: beside the Brawler | PASS (by eye) | Same grain. Height 71–77 px standing (the Brawler is 65–72); the owner has asked for him bigger. |
| Made and approved 11 | not judged | |

## CORRECTION to my first pass (made after the maker's report, 2baeca50)

My fault 1 below was wrong in what it pointed at. Looked at again at 10×, the bare tan shape down his back is his near
upper arm, hanging at his side as seen from behind at three-quarters. Its forearm is hidden behind his body, not
passing through it. That is drawn right, and it is struck out.

The real shirt faults at 15980b8a, which I missed and the maker found, are:
- **1a. The vest's back stood up through his bare shoulders.** From the front, a fleck of white and blue stripe sits on
  top of his near shoulder in every walking and running frame. From behind, the vest's front pokes past the
  shoulder's outline.
- **1b. His right upper arm goes into his side in the run**, in all 20 frames.

Measured with the maker's tool (`tools/heroes6_cannoneer_clip.ts`, from `design/heroes6-cannoneer-bigger`), run by me
on 15980b8a: "shirt adrift" (vest pixels cut off from the vest) 978 px from behind standing, 265 px walking from the
front, 477 px running from the front; "arm into the trunk at most 1.11" running, in every frame. (Its "skin through the
shirt" counts on this commit, 630 to 4,392 px, are inflated: they count his trapezius as skin the vest should cover,
which the old vest left bare on purpose.)
Seen: `cannoneer/15980b8a_vs_2baeca50_walk_shoulder.png`, walking from the front. Frames 0, 10 and 20 are the old
version, with the fleck on the near shoulder; frames 1, 11 and 21 are the same moments mended.

So at 15980b8a: **3 faults**: 1a (the shirt), 1b (the arm in the run) and 2 (the hoist).

## The faults

**1. (STRUCK OUT: see the correction above.) FROM BEHIND, EVERY FRAME OF STANDING, WALKING AND RUNNING: his arm comes out through the back of his shirt.** Seen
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

## 2baeca50 (the maker's mend, `design/heroes6-cannoneer-bigger`)

The vest now covers his trapezius, neck to armhole, as straps. In the run his right elbow is kept in. I painted every
frame again with his film tool at this commit (standing 90, walking 28, running 20, front and back), compared old and
new frame by frame at 6×, and ran his maker's two measuring tools.

- **The shirt (1a): MENDED, but for a few measured flecks.** No stripe fleck on the shoulder in any walking or running
  frame I looked at. Close-up: `cannoneer/15980b8a_vs_2baeca50_walk_shoulder.png`.
  The maker's clip tool still counts vest pixels cut off from the vest, 1 to 3 px a frame: standing frame 48 (1 px),
  walking from behind frame 8 (2 px), running from the front frames 0, 2, 3, 7, 8, 9, 10 and 18 (11 px in all). At 8×
  I could not pick these out by eye; they lie by the far strap beside his neck. **Counted as a fault, because it is
  measured**: `cannoneer/2baeca50_run_front_measured_flecks.png` (frames 0, 3, 9, 18).
- **The arm into his side in the run (1b): MENDED.** The clip tool: "arm into the trunk at most 0.00" in every film
  (was 1.11). His checks tool: arms clear of the gun by 0.9 at the least in the run.
- **Fault 2 (the hoist jumps, standing frames 45–48): STILL FAILS.** Unchanged: 45→46 changes 1,932 pixels against a
  mean of 448.
- **"Make him bigger": not done yet at this commit.** His height is the same, 71–77 px standing.
- **Feet grip (Movement 8), measured now:** his checks tool at this commit says "a planted foot slides at most 0.11 a
  frame" walking and 0.17 running. That is the maker's tool, run by me.
- **Nothing new broke** that I found.

## The fault I missed at 2baeca50

His maker found it, and I passed over it in the back frames I looked at. With the straps added, the old scoop at the
back of his neck became a ring: a hole in the vest, bare skin showing behind his cap in all 90 standing frames from
behind (1,710 px by his maker's measure). So at 2baeca50 he had 3 faults, not 2.

## 656e6400 (6a998b21: drawn 1.45 times bigger, the vest's back up to his neck; 4ff877b9, 656e6400: sheets and report)

I painted every frame again at this commit (standing 90, walking 28, running 20, front and back), looked at the
doubtful frames at 4× to 6×, and ran his maker's two measuring tools myself.

- **Bigger: done.** Standing he is now 101–110 px tall (was 71–77; the Brawler is 65–72), all of him inside the
  canvas in every frame. Same grain: whole pixels only (alpha 0, 110, 255).
- **The hole in the vest behind his neck: MENDED.** The vest's back comes up to his neck, whole, in every frame from
  behind. The clip tool: "a hole in the vest 0 px" in every film.
  Close-up: `cannoneer/656e6400_vest_back_whole.png` (standing from behind, frames 0, 30, 60).
- **The shirt and the arm (1a, 1b): stay mended.** Clip tool: skin through the shirt 0, arm into the trunk 0.00, in
  every film.
- **Vest flecks: STILL FAILS, small.** The clip tool: "run front (20 frames): … shirt adrift 3 px (worst 1) … frames
  with any: 3 [2, 3, 12]". His maker calls it the vest's back collar seen just under his cap as he runs. 1 px a frame;
  I could not see it as a fault by eye. **Counted, because it is measured.**
  Close-up: `cannoneer/656e6400_run_front_measured_flecks.png` (frames 2, 3, 12).
- **Fault 2 (the hoist jumps): STILL FAILS.** Standing, frames 45→46: in a single frame he rises out of his crouch and
  the cannon comes up from his thigh to his belly. 3,965 pixels change, against a mean of 964, the same ratio as
  before. A heavy gun snatched up in one frame has no weight (Movement 1, "something heavy is slow to start"; Movement
  5, nothing jumps).
  Close-up: `cannoneer/656e6400_hoist_jump.png` (frames 44 to 48).
- **His checks tool:** unchanged: arms clear of the gun 0.9 at the least, a planted foot slides at most 0.11 (walk)
  and 0.17 (run) a frame.
- **Nothing new broke** that I found.

## 6d5b87e2 (the heave six frames, not three)

He now drops into his knees over frames 34–41, heaves the gun up over 41–47, holds it to 49, and slams it down over
49–53. I painted his standing film again at this commit and looked at frames 38 to 54 one by one.

- **Fault 2 (the hoist jumps): MENDED.** The heave rises evenly over seven frames. It is no longer among the largest
  pixel steps. The largest now are the slam down, frames 49→52 (3,336 to 3,487 against a mean of 1,002), meant to be
  quick and the same each frame, not one leap.
  Close-up: `cannoneer/6d5b87e2_heave_six_frames.png` (frames 40 to 47).
- **The clip tool, standing:** 0 in every count, front and back. The walk and run are unchanged from 656e6400.
- **Still failing: the 3 px of vest flecks in the run** (frames 2, 3 and 12, from the front), as at 656e6400:
  measured, not seen by me.

## f964ddbf and 3adb3f5b (the gun clear of him; the smoke; his full table)

His maker found two more things at every earlier commit, which I missed:
- **The gun touched him**, at most 0.05 standing (frame 40) and 0.06 running (frame 8), once his maker measured the
  bronze bands rightly. Now 0.00 in every frame.
- **The smoke's last wisps broke into specks** of two or three pixels (standing, frames 79–82, both views). Now each
  puff goes whole before it fades.
  Close-up: `cannoneer/3adb3f5b_smoke_last_puffs.png` (frames 77 to 84). The last puffs are small but whole shapes.

**The 3 px in the run: answered, and I accept the answer.** In running frames 2, 3 and 12 from the front, one pixel of
the vest's back shows at his outline just past his near shoulder, cut off from the rest only by the shoulder's own ink
line. Looked at again at 8×, it is the far side of the vest seen past his neck as he leans into the run. That is drawn
right; nothing passes through anything. His maker tried three ways to remove it, and each made something worse. I
counted it only because the tool counts it, and the tool counts pixels set apart by ink, not things passing through.
Every measure of passing through reads 0. Withdrawn.
Close-up: `cannoneer/3adb3f5b_run_one_pixel_past_shoulder.png` (frames 2, 3, 12).

At 3adb3f5b I painted every frame again and ran his clip tool myself: skin through the vest 0, a hole in the vest 0,
arm into the trunk 0.00, arm into the head 0.00, the gun into him 0.00, in every frame of all six films (the vest
"adrift" 3 px as above). His checks: feet 0.11 walking, 0.17 running; arms clear of the gun. Nothing new broke that I
found. His own full table is `docs/mockups/heroes6_idles/cannoneer/CHECKS.md` on his branch.

## 502687c3 (hands to the ruling; his maker fails his back views)

His maker now fails every film from behind, by eye. **That is my first fault 1, which I withdrew on geometry, wrongly.**
The arm is not inside the shirt by any measure, but it reads as if it were, and the owner judges by eye. Reinstated.

- **1. FROM BEHIND, every frame of standing, walking and running: his near arm reads as coming out of the middle of his
  striped back, and in the heave (standing, frames 45–50) his far arm reads as growing from the back of his head.**
  Seen by me again at 4×: frames 47 and 49 most of all.
  Close-up: `cannoneer/502687c3_from_behind_arms.png` (standing from behind, frames 0, 45, 47, 49, 50).
- **2. FROM BEHIND, walking frames 10 and 14 and running frames 8 and 10: his right hand is hidden behind the gun, or a
  sliver** (his maker measures it at 3×10 and 4×5 px running). That fails the dispatcher's ruling on hands
  (Movement 10).
  Close-up: `cannoneer/502687c3_walk_from_behind_hand_hidden.png` (walking from behind, frames 10, 14).
- From in front: his hands repainted to the ruling (lit knuckle row, darker crease, the thumb apart). Passes, by his
  maker's measure and by my look at the films.
- His maker says it needs a new carry from behind ("turned 135 degrees it reads right"). The size is the owner's pick
  (A, B or C, `cannoneer_sizes.png` on his branch); the films stay at 1.45 until then.

## f02e41da, 901ebb5e, 665c80ba (a power lifter's build: one still picture, no films)

This is a new, massive build to the owner's reference, shown as a still from in front and from behind. There are no
films yet ("until his yes"), so the moving rules are not in it. In the still from behind, **his near arm still comes
out of the middle of his back** (fault 1 of 502687c3). His maker says the carry is not changed yet ("it is for the
films").
Close-up: `cannoneer/665c80ba_still_arm_from_behind.png`, his maker's own 6× still, front and back.

## 205e8a82, 4bb72f4c, ae7495b3 (the massive build from behind: stills)

His maker found the cause of fault 1: he stood turned 22° to his right, so from behind his right shoulder fell inside
the outline of his back. He now stands squarer (8°), with a round ball of shoulder muscle behind each joint. In the
new still from behind (`docs/mockups/heroes6_idles/cannoneer/cannoneer_powerlifter_behind.png` on his branch, at 1×,
3× and 6×), **his near arm now starts at a lit shoulder at the outer edge of his back. Fault 1 reads as mended in the
still.** His right hand from behind (fault 2) can only be judged in films. There are none for this build yet, so
"not in this film".

## cf12f801, f5425948 (the massive build: his face; stills)

Stills of his new build's face, from in front and from behind. Still no films, so the moving rules are "not in this
film". His films' verdict stays as at 502687c3, from behind; the still from behind reads right.
