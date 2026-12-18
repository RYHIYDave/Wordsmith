FAILS at 7112ba2c9: 4 faults

Two sides only (facing you, and turned a quarter round, "facing away"); the other six not drawn.

# The Assassin: the second check (review/heroes6-a)

What was checked:
- Branch design/heroes6-idle-assassin at b8d628864: docs/mockups/heroes6_idles/assassin/assassin_idle.gif (78 frames, standing
  ready) and assassin_walk.gif (11 frames, running), each facing you and facing away. There is no walking film on the branch, only
  the run.
- Every frame of both films was pulled out of the gifs and looked at on sheets of all 78 and all 11, at the gif's own size: the
  gif shows the art's own pixels each doubled (measured).
- Then close-ups at three times the gif of anything doubtful.
- Measured by script over every frame: pink and gold pixels; the cape's change from frame to frame in the run.

The owner's words on her: “Both daggers should be held blade down”. Found: the upper dagger (fault 1).

## The rules

| Rule | Result | How checked |
| --- | --- | --- |
| Pixels 1, crisp pixels | PASS (measured, every frame) | Her frames made again without captions by the branch's own film.ts at b8d628864 (78 idle and 11 run, both ways): every pixel whole or empty but the one-pixel see-through edge of light, which also runs in the one-pixel gaps between her parts. |
| Pixels 4, light from the upper left, three tones | PASS (looked) | Hood, sleeves and trousers lit from the upper left in every frame of both sheets. |
| Pixels 5, no black outline, indigo seam, cyan edge | PASS (looked) | One-pixel cyan edge round the whole figure in all 89 frames; seams indigo. |
| Pixels 7, soft shadow | PASS (looked) | A soft dark oval under her in every idle and run frame, front and back. |
| Colour 3 / pillar 4, only cyan glows | PASS (measured, every frame) | No pink or gold pixel in any of the 89 frames. Her eyes and blade glints are cyan. |
| Heroes 1, a body of her own, head a third big | PASS (looked) | Crouched, light, a hood and a big head. Not compared bone by bone with the other heroes. |
| Heroes 2, bold shapes | PASS (looked) | |
| Heroes 5, cloth moves | PASS (measured in the run, looked in the idle) | Back view: 23 to 35% of the cape changes from frame to frame in the run. In the idle the cape stirs little; it is a standing film. |
| Heroes 6, clean bodies | PASS (looked, every frame on sheets; close-ups at the cross 38 to 44) | Nothing seen passing through her body or cape. At the cross the hands are not readable (fault 3), so a clip there could hide in them. |
| Heroes 7, truly turned | PASS (by how the film is made, and looked at turned 45°) | Fault 2 withdrawn: see "Correction". |
| Movement 1, 3, 9 (weight; wind-up and follow-through; big wind-up, lightning strike) | not in this film | No attack in these films. The idle's flip, catch, cross and scrape are moves of the hands, not blows. |
| Movement 4, loose things follow | PASS (looked) | Cape strands trail in the run. |
| Movement 5, slick | PASS (looked at the sheets) | No jump between frames seen, nor at the loop (frame 77 to 0, frame 10 to 0). Not played back at speed frame against frame by script. |
| Movement 6, alive when still | PASS (looked) | The idle breathes and plays with the daggers (the flip, the catch, the cross, the scrape). |
| Movement 8, feet grip the floor | PASS (measured, every frame) | From film.ts's own bone record (checks.json), run here: in the idle both toes stay on one spot in all 78 frames; in the run each toe, while down (left 0 to 4, right 6 to 9), goes back 6.0 units a frame, which is the film's carry of 6.0: it grips. |
| Movement 10, real fists and wrists | **FAIL** | Faults 1 and 3. |
| Animations 1, 3, 5 (as wild as it will go; her own way; power you can see) | not in this film | Standing and running only. The idle's dagger play is lively. |
| Animations 8, effects are pixel art | not in this film | No effects. |
| Approval 6, at the phone's size | not in this film | No film at the game's size on this branch. The 2× gif was looked at. |
| Approval 9, real shapes | PASS (looked) | One body; the hood and limbs grow into each other. |
| Approval 10, beside the Brawler at the game's size | not in this film | No film beside the Brawler on this branch. |
| Approval 11, a real action, named key poses | not in this film | No attack yet. |

## The faults

1. **The upper dagger is held blade UP (the owner's words: both daggers blade down).**
   - Standing ready, frames 0 to 36 and 47 to 77, and every frame of the run (0 to 10), front and back.
   - Her left hand holds the dagger by her face with the blade pointing up and out, above the hood.
   - The lower dagger, in her right hand, is held blade down, as asked.
   - Close-up: assassin/a1_upper_dagger_blade_up_f00.png (frame 0, facing you, then facing away, the gif ×3).
2. **WITHDRAWN (see "Correction" at the end).** First written as: facing you and facing away are not the same pose turned round (Heroes 7).
   - Facing you, her right hand hangs low by her right hip, its dagger pointing down and out (frames 0 to 19, 47 to 77), and comes
     only to the waist for the flip and catch (20 to 30).
   - Facing away, the same right arm is held out straight in front of her at chest height in every frame (0 to 36, 47 to 77), with
     the dagger at the end of it.
   - Turned round for real, a hand low at the hip stays low at the hip.
   - Close-up: assassin/a2_front_back_not_the_same_pose_f20.png (frame 20, facing you on the left, facing away on the right, the gif ×2).
3. **Her hands are dark blobs, not hands (Movement 10: a palm, fingers round the grip, a thumb over it).**
   - Round the upper dagger's grip in every frame, and both hands in the cross (frames 37 to 46), are a few pixels of near-black
     with no fingers, thumb or knuckles to read.
   - At the cross the two blades and both fists become one tangle of dark and cyan pixels across her chest.
   - Close-ups: assassin/a1_upper_dagger_blade_up_f00.png (the left hand) and assassin/a3_hands_blobs_at_the_cross_f38-44.png
     (frames 38, 40, 42, 44, facing you, the gif ×3).

## Seen, not counted as faults (for her maker to judge)

- In the run, her raised arm barely moves: it shifts a pixel or two, frame to frame, by her face for the whole stride. A ready guard
  may be meant; a running arm usually pumps.

## Correction, 18 Dec (fault 2 withdrawn)

Fault 2 was my mistake. Her film's "facing away" is not her turned half round (180°) but a quarter round (90°), as the
Brawler's back view is: film.ts at b8d628864 paints both views from the same pose of the same frame, only turned (0° and 90°).
Seen a quarter round and from above, an arm reaching out toward the eye shows low by the hip, and from the side the same arm
shows held out at chest height. To be sure, her idle was made again here turned 45° (a scratch copy; nothing of the branch
changed): the hand and dagger go from one view to the other step by step.
Close-up: assassin/a2w_idle_turned_0-45-90_f0-20-40.png (idle 0, 20, 40; turned 0°, 45°, 90°; the art ×4).
Faults 1 (upper dagger blade up) and 3 (hands that are blobs) stand. Her maker's branch design/heroes6-assassin-daggers had
not appeared by this check.

## Each of her two sides judged alone

Both painted sides (0 and 90 degrees), cut out alone at four times (assassin/a2w_idle_turned_0-45-90_f0-20-40.png, left and right
columns). Facing you: both daggers there to see, her mask there to see, nothing across it. Facing away: both daggers there to see
(one above the hood, one at the end of her arm); nothing lies across her. No new fault. (The 45 degree column there is my own
render, not a side of hers.)

## Hands, by the dispatcher's list (18 Dec, 10:54 Eastern; Movement 10)

Judged at eight times the game's pixels, on frames made by the maker's own script without captions (the raw frames are at the
game's grain: the Brawler drawn by the same script measures about 7 by 8 for his fist, as the list says). A number listed as
failing is the list's number: 1 size, 2 shape, 3 marks (knuckle row and crease, thumb, tone apart), 4 the handle through the fist,
5 a wrist, 6 an open hand, 7 measured hold.

Frames looked at: standing 0 and 40 (the cross), facing you and facing away.

- **Both fists, every frame looked at: FAIL 1, 2, 3, 4, 5.** Each is two to four pixels of near-black green, the tone of her
  sleeve and of the dagger's grip (3), a lump not a block (2), under 5 across (1). No knuckle row, no crease, no thumb. The dagger
  is seen leaving the fist on one side only (4). No cuff or narrowing between sleeve and hand (5).
- This is fault 3 above, now said by the list's numbers. The count is unchanged.
Close-up: assassin/hands_x8_idle0-40_front_back.png.

## 3e875c553 (her maker's work, on audit/playthrough, docs/audit/2026-12-18/assassin-daggers/): the recheck

Where: her maker could not push a design branch; the work is on audit/playthrough (first at 2b8c24213, then a621fcfe4, newest
3e875c553), with assassin-daggers.patch to apply on b8d628864. Checked at 3e875c553: the patch applied to a scratch copy of
b8d628864 (nothing of any branch changed) and her films made again from its film.ts: 178 frames, standing 78 and running 11, both
views. Every frame looked at on sheets; hands at eight times (standing 0, 24, 38, 40, 46; running 3; facing you and facing away).
Measured: every pixel whole or empty but the see-through edge; no pink or gold. Judged by the hands ruling as made clearer
(11:19 Eastern: A size, B part-covered, C marks, D the handle).

**Now passes:**
- Fault 1, the upper dagger blade up: MENDED. Both daggers held blade down in every frame (the low one turns over in the air in
  the flip, 22 to 27, as it is thrown).
- The fists are no longer dark blobs: a lighter worn leather, a block, a dark cuff for a wrist; the low fist reads as a hand.
- Everything else as before (her maker's table agrees: pixels, colour, shadow, feet, clean bodies, slick).

**Fails, 4 faults at 3e875c553:**
3. **Facing away, the raised fist sits on top of her hood like a knob, its arm hidden** (ruling B: what shows must not read as a
   blob; Heroes 2). Standing frames 0 to 35 and 47 to 77; running too (running 3). A dark knob with one light dot above the hood.
4. **Facing you, the raised fist is a near-round dark knob with one white dot** (ruling C, the marks): no lit knuckle row, no
   darker finger band, no thumb to see at eight times. Standing 0 to 36 and 47 to 77, running every frame. The low fist has its
   marks; the raised one does not. Her maker's own table also counts the thumb missing facing away (standing left 38 to 40, 46;
   right 1, 2, 10, 19, 77; running right 1, 3 to 9): counted here too.
5. **The open hand in the flip (20 to 30): fingers run together facing you** (ruling 6). Her maker writes it "NOT SURE, counted
   FAIL"; doubtful, so a FAIL here too.
6. **The handle in and out (ruling D): standing, facing away, left hand, frames 38 and 46** the dagger is seen on one side of the
   fist only (her maker's measure; the fist is side-on there).
(Her maker's size fails, standing facing away 38 and 46 (2 to 3 by 5), are where the hood covers the fist: by ruling B not
counted for size; what shows there is a block's edge, not a dot.)

Close-ups: assassin/3e87_hands_x8.png; every frame facing away: assassin/3e87_idle_back_every_frame.png.

## 7112ba2c9 (audit/playthrough, her maker's next report): the recheck

Checked as before: the new assassin-daggers.patch applied to a scratch copy of b8d628864, her films made again (178 frames, both
views), every frame looked at on sheets, hands at eight times (standing 0, 24, 35; running 3; both views). Crisp; no pink or gold.

**Now passes:**
- The raised fist from behind is no longer a knob on the hood: it is held out wide beside the hood on its own forearm, elbow out,
  standing 0 to 34 and 47 to 77, and in the run (my fault 3 at 3e875c553, mended but for 35 and 36, below).
- Both daggers blade down; sizes within the clearer ruling (most fists about 7 by 7, none a mitt).

**Fails, 4 faults at 7112ba2c9** (her maker's own report fails the same four):
1. **The marks (ruling C).** At eight times the raised fist, facing you (standing 0, 24; running 3), is still a dark green lump
   with one light dot: the lit knuckle row is broken by the seams and does not read as a row with a darker band under it. From
   behind, the thumb shows under 2 pixels in many frames (her maker's count: standing left 0, 30 and the cross; right 1, 2, 9, 10,
   13, 19, 31, 62, 77; running right 1, 3 to 9).
2. **The open hand in the flip (20 to 30)**: facing you the fingers run together and the thumb does not stand apart (ruling 6).
3. **Standing 35 and 36 from behind, on the way into the cross:** the lead fist passes over the top of the hood (ruling B, a knob on
   the head), and the lead blade is a thin 3 pixels at 35.
4. **The handle in and out (ruling D):** seen on one side only, standing 35 and 38 from behind (her maker's measure).

Close-ups: assassin/7112_hands_x8.png; every frame from behind: assassin/7112_idle_back_every_frame.png.
