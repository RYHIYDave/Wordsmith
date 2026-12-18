THE GUNSLINGER'S GAME-SIZE FILMS PASS at 49fc64c6c
THE GUNSLINGER'S GAME-SIZE FILMS FAIL at 0c0ccf7d3: 1 fault
THE GUNSLINGER'S RELOAD PASSES EVERY RULE at cbdd5d1d0
THE GUNSLINGER'S STANDING, GLIDE AND RUNNING PASS EVERY RULE at aedf7e733
THE GUNSLINGER PASSES EVERY RULE at 34b7db3dc
THE GUNSLINGER'S SHOT FAILS at 199a68fd5: 4 faults
THE TAP PASSES EVERY RULE at a3794d990

## The game-size films at 49fc64c6c (design/heroes6-moves-spellslinger)

THE GUNSLINGER'S GAME-SIZE FILMS PASS at 49fc64c6c

Judged: the five animated PNGs, spellslinger_<film>_game.png, every frame. Fault 1 of 0c0ccf7d3 is mended.

- His colours, every frame of all five: I drew his own frames again from the commit's code (standing 78, the glide 30, running
  14, the tap 47, the reload 58, facing you, as the films show him) and laid each over its place in the film. Every pixel where
  he is solid was compared: standing 272,582, the glide 96,316, running 141,618, the tap 81,268, the reload 113,907. Differing:
  0 in all five. So the dark hat and boots and the bright cyan of his pistols and gem are his own, exactly. (They are truer than
  the old packed gifs at cbdd5d1d0, whose skin and cyan were themselves a step off; pictures in spellslinger/films_49fc/, the
  old gif left, the animated PNG middle, the new gif right: the glide frame 20, the tap frame 15, the reload frame 19.)
- Today's Brawler in all five: red headband with long tails, brown vest, grey-blue trousers; his own stance in standing, the
  tap and the reload, his own run in the glide and running (the middle frame of each, apng_middle_frames.png).
- Every title and line inside the picture, all five.
- No frame lost: standing 156, the glide 60, running 84, the tap 47, the reload 58, stored as 30, 30 and 40 ms in
  turn (5.2, 2.0, 2.8, 1.57 and 1.93 s round: 30 frames a second exactly), looping.
- The gifs: within 5 steps of the PNGs (the tap 6) on every pixel of every frame, measured, and on his solid pixels never more
  than 12 off his own frames: at a glance they read the same.

## The game-size films at 0c0ccf7d3 (design/heroes6-moves-spellslinger)

THE GUNSLINGER'S GAME-SIZE FILMS FAIL at 0c0ccf7d3: 1 fault

Looked at: all five _game.gif films (standing 156 frames, the glide 60, running 84, the tap 47, the reload 58), each one against
the same film at cbdd5d1d0, frame by frame. Pictures in spellslinger/films_0c0c/: one frame of each new film whole, and for
each film the gunslinger cut out, old on the left and new on the right (standing frame 52, the glide frame 18, running frame 28,
the tap frame 15, the reload frame 19). The Brawler's own frames were drawn again from the commit's code (60 standing, 16
running) and measured.

What passes:
- The man beside him is today's Brawler in all five: red headband with long tails, brown vest, grey-blue trousers. His own
  stance in standing, the tap and the reload; his own run in the glide and running. The code draws him with the same painter
  the game's sheets are baked from (src/dev/sculpt_veteran.ts and veteran_moves.ts, which tools/godot_veteran.ts bakes).
- Feet on the floor, no seam or box round him: every one of his 76 frames lies wholly inside the piece of his canvas that is cut
  out (widest reach 26 px left, 23 px right, 68 px up, 7 px down of his feet, against a cut of 44, 44, 96 and 8), so nothing of
  him is cut off by a straight edge. The thin dark line down the middle of the glide is the line between the two floors, each
  moving at its own man's pace; it was there before and is not round him.
- Every title and line sits inside the picture, in all five (looked at, and the film maker now stops if one would run off).
- The gunslinger's own drawing is not changed: the code diff touches only the Brawler's part, and the maker reports his frames
  byte-identical.

Fault 1. The gunslinger's colours changed in all five films, most in the reload. Each film is packed into one palette of 256
colours; with the Brawler's browns, reds and skin added, the gunslinger's colours are packed to other, nearby colours. Measured
on his half of the picture, every frame: standing about 61,000 pixel-times moved more than 24 steps in a channel, the glide
about 4,300 moved more than 60, running about 44,000, the tap about 75,000, the reload about 164,000. Seen by eye at 2x:
- the reload: his black hat and boots come out brown, his cream shirt and cape paler with a cyan cast, his skin paler;
- the glide, running, the tap, standing: the bright cyan of the wand tips, the gem at his neck and the glints, (34,208,224),
  comes out a duller grey-cyan, (90 to 97, 194 to 196, 207 to 210), and his skin and coat a step off.
So the gunslinger in these films is not the gunslinger as he was; the maker's own count ("0 of 62,383,680 pixels changed") was
taken before the colour packing, and the films as saved are not the same. Mend: give each film enough colours that his do not
move (for example, a palette taken from his frames first and the Brawler's added after, or two palettes kept apart), then
compare the saved gifs, not the frames before packing.

Also seen, not a fault: the reload film has 58 frames, one more than before (57).


The first shot (the tap) at a3794d990, design/heroes6-moves-spellslinger, judged with the new check, Movement 11 "Held the natural
way" (his word, 18 Dec, 12:51 Eastern: “I think you put things at weird angles so that the player will be able to see them clearly
but it's not natural.”), and the dispatcher's rulings of 14:52 (an end-on fist is as small as it looks; a smear along the blade's
true path). Not blocking the tap, as before: faults 6 and 7 (from behind the wands do not read; one wand only) are notes for his
eight sides, and standing, the glide and the run keep their old fists. The history is below.

Ruling recorded (dispatcher, 12:12 Eastern): a fist split only by the grip of the thing it holds is ONE fist; so from behind, frame 3, the right fist (a piece above the grip, the block below it) is not a fault. Nothing else in the tap fails. Not blocking the tap, as noted below: faults 6 and 7 (from behind the wands do not read; one wand only) stay as notes for his eight sides, and standing, the glide and the run keep their old too-big fists (fault 5 there).

Two sides only (facing you, and turned a quarter round, "from behind"); the other six not drawn.
Faults 6 and 7 are for his films the owner has already judged (“The gunslinger is good.”): to be mended when his eight sides are drawn; by the dispatcher's ruling they do not block the tap. What blocks the tap is fault 5, his hands.

Fault 5 (his hands). Faults 1, 2 and 4 withdrawn (my mistake: his "from behind" is a quarter turn); fault 3 mended. Corrected counts: at 4bbfe743a, 2 faults (3 and 5); at fd4aae186, 2 faults (3 and 5).

# The Spellslinger: the second check (review/heroes6-a)

What was checked:
- Branch design/heroes6-idle-spellslinger at 4bbfe743a: docs/mockups/heroes6_idles/spellslinger/ spellslinger_idle.gif (78
  frames), spellslinger_walk.gif (30) and spellslinger_run.gif (14), each facing you and from behind. Also the three _game.gif
  films (156, 60 and 84 frames), at the game's size beside the Brawler, shown 3×.
- Every frame of the idle, walk and run was pulled out and looked at on sheets of every frame, front and back, then close-ups at
  twice the gif of anything doubtful. The gif shows the art's own pixels each doubled (measured).
- The _game films were sampled (frames 0, 10 and 20), then shrunk to the game's own pixels for the phone-size look.
- Measured by script over every frame of all six gifs: pink and gold pixels.

The owner's words on him: “The gunslinger is good.” He named no fault. Three were found.

## The rules

| Rule | Result | How checked |
| --- | --- | --- |
| Pixels 1, crisp pixels | PASS (measured, every frame) | His frames made again without captions by the branch's own spellslinger_idle.ts (at fd4aae186; the idle, walk and run are unchanged from 4bbfe743a): 412 frames, idle, walk, run and tap, both ways. Every pixel whole or empty but the one-pixel see-through edge of light, which also runs in the one-pixel gaps between his parts. |
| Pixels 4, light from the upper left, three tones | PASS (looked) | Coat, hat and cape lit from the upper left in every frame of the sheets. |
| Pixels 5, indigo seam, cyan edge | PASS (looked) | One-pixel cyan edge round him in every frame. The coat's hem and folds also carry pale cyan highlights (see the notes). |
| Pixels 7, soft shadow | PASS (looked) | A soft oval under him in every frame, front and back. |
| Colour 3 / pillar 4, only cyan glows | PASS (measured, every frame of all six gifs) | No pink or gold pixel. |
| Heroes 1, a body of his own | PASS (looked) | Long-coated, hat, a dancer's stance; his own build beside the Brawler. Not measured bone by bone. |
| Heroes 2, bold shapes | PASS (looked) | Hat, mantle, long coat. |
| Heroes 5, cloth moves | PASS (looked) | The coat's skirt swings in the walk and run and stirs in the idle. |
| Heroes 6, clean bodies | **FAIL** | Fault 3. |
| Heroes 7, truly turned | **FAIL** | Faults 1 and 2. |
| Movement 1, 3, 9 | not in this film | No attack in these films. His tap shot is being drawn on design/heroes6-moves-spellslinger, which is not on the remote yet. |
| Movement 4, loose things follow | PASS (looked) | Coat tails trail the step. |
| Movement 5, slick | PASS (looked at the sheets) | No jump seen between frames or at the loops. Not played back frame against frame by script. |
| Movement 6, alive when still | PASS (looked) | The idle breathes and plays the pistols: down to the hip (frames 29 to 47), up by the hat (48 to 60). |
| Movement 8, feet grip the floor | PASS (measured) | The script's own grip measure, run here at fd4aae186: the most any toe or heel slides while down is 0.042 units in the walk, 0 in the run and 0 in the tap. |
| Movement 10, real fists and wrists | **FAIL** | Fault 5. |
| Animations 1, 3, 5, 8 | not in this film | No attack or effect. |
| Approval 6, at the phone's size | PASS (looked, sampled) | spellslinger/s4_phone_size_beside_brawler.png: idle, walk and run at the game's own pixels beside the Brawler. He reads at a glance. |
| Approval 9, real shapes | PASS (looked) | |
| Approval 10, beside the Brawler at the game's size | PASS (looked, sampled frames 0, 10, 20 of each _game film) | The same grain and size as the Brawler. |
| Approval 11, a real action | not in this film | |

## The faults

1. **Standing: facing you and from behind are not the same pose (Heroes 7).**
   - Frames 0 to 27 and 63 to 77 of the idle, facing you: arms crossed over his chest, a pistol in each hand, one pointing out
     to either side.
   - The same frames from behind: his right arm is raised with its pistol up by his hat, and his left hand's pistol is nowhere
     to be seen.
   - (Frames 29 to 60 agree: his right hand drops to the hip, then comes up by the hat, on his right side from both views.)
   - Close-up: spellslinger/s1_idle_not_turned_f00.png (frame 0, facing you on the left, from behind on the right, the gif ×3).
2. **Walking and running: the pistol that leads changes hands between the two views (Heroes 7).**
   - Facing you, his LEFT arm (the far shoulder) is stretched forward with its pistol, and his right hand holds the second
     pistol low by his hip.
   - From behind, his RIGHT arm (the near shoulder) is the one stretched forward, and the second pistol does not show.
   - Every frame of the walk (0 to 29) and of the run (0 to 13).
   - Close-up: spellslinger/s2_walk_lead_hand_switches_f00.png (walk frame 0, facing you on the left, from behind on the right,
     the gif ×2).
3. **Running, from behind: his hand and pistol are drawn over the back of his coat with no arm to them (Heroes 6, clean bodies).**
   - Run frames 6 and 7, from behind: the pink hand sits inside the coat's outline at the hip, the pistol sticking out to the
     side. The forearm that should lead to it is not there.
   - The arm passes inside the coat while the hand is drawn on the outside of it.
   - (Frames 10 and 12 show the whole arm, as it should be.)
   - Close-up: spellslinger/s3_run_hand_through_coat_f06-07.png (run frames 6, 7, 10, 12 from behind, the gif ×2).

## Seen, not counted as faults (for his maker to judge)

- His coat's hem and folds carry many pale cyan highlights besides the one-pixel edge. At the phone's size he reads lighter and
  brighter than the Brawler beside him, almost as if his coat glows. Cyan is the friend's colour, so it breaks no rule as such.

## fd4aae186 (the maker's branch design/heroes6-moves-spellslinger): the recheck

What changed: one new film, the TAP (the snap shot, left then right, 42 frames, facing you and from behind, with a straw man as the
target). The standing, walking and running films are not made again on this branch (their gifs are the same files), and the
script's changes add the moves only, so faults 1 to 3 above **still stand**, unchanged. The branch's earlier commits had more moves
(reload, fan, roll, struck, falling); the maker took them out of the folder at fd4aae186 (one move first), so they were not checked.

What was checked in the tap: all 42 frames, both ways, on the maker's own sheet of every frame (review_tap.png, 3 times the game's
size); close-ups of frames 1, 11, 12 and 26 from the film (spellslinger_tap.gif). Measured over every frame: no pink or gold pixel
(the straw man's tan included).

**4. New fault, Heroes 7, the tap: his right arm is not the same arm turned round.**
   - Facing you, in the ready (frame 1) and through the left-hand shot (to about frame 20), his right hand hangs by his hip, the
     pistol pointing down.
   - From behind, over the same frames, the same right arm (the near one, drawn over his coat) is held straight out at waist to
     chest height, the pistol pointing at the straw man.
   - It is the same mismatch as fault 2 in the walk and the run.
   - Close-up: spellslinger/fd4a_tap_right_arm_not_turned_f1-11-12-26.png (frames 1, 11, 12, 26; facing you on the left, from
     behind on the right).

**What passes in the tap (looked, every frame on the sheet):**
- Movement 1, 3, 9: a real wind-up (cocked by the ear, sunk back, frames 5 to 10), one smeared strike frame (11), the impact with
  the arm locked (12), the muzzle kicked up after (13 to 15), and back to the hip; the same for the right hand (21 to 30).
- Approval 11: a real action at a real target, with named key poses (the maker's commit names them: ready, wind-up, strike,
  impact, follow-through, recover).
- Animations 1, 3, 5: the shot bursts on the straw man and rocks him back. Animations 8: the smear and the flash are pixel art.
- Colour 3: every glow cyan.
- Heroes 6: nothing seen passing through his body or coat in the tap, the right arm's cross in front of the chest (frame 26)
  included.

**Movement 8 in the tap: PASS (measured):** the script's grip measure gives 0 slide for every foot while down.
**Movement 10 in the tap: FAIL**, fault 5 (below).

5. **His hands are blobs, not hands (Movement 10), in every film, both ways (found at 4bbfe743a, still at fd4aae186).**
   - In close-up at five times the art's own pixels (the frames without captions), each hand round a pistol grip is two to four
     pixels of skin colour: no fingers round the grip, no thumb over it, no knuckles, no wrist to read. Facing you in the idle the
     two crossed hands are lost in the pistols; from behind the hand is a dot at the end of the sleeve.
   - The owner's words of 8 Dec, on a hand like this: “You’re just giving his a circle as a hand”.
   - Close-up: spellslinger/s5_hands_no_fingers_idle-walk-run-tap.png (idle 0 and 40, walk 0, run 6, tap 11 and 25; facing you
     above, from behind below; the art ×5).

**Approval 6 and 10, the tap at the game's size beside the Brawler: PASS (sampled, frame 12 of spellslinger_tap_game.gif only).**
The shot, the arm and the burst on the straw man read; he stands about the Brawler's height and holds up beside him. His pale cyan
coat lights still read brighter than the Brawler (as noted for 4bbfe743a). Close-up:
spellslinger/fd4a_tap_beside_brawler_game_size_f12.png.

Newly broken in the films already checked: nothing (they are unchanged).

## 87077eca5 (the maker's branch, next commit): the recheck, and a correction

**Correction: faults 1, 2 and 4 withdrawn (Heroes 7 now PASS).** His film's "from behind" is him turned a quarter round (90°),
as the Brawler's back view is, not half round; spellslinger_idle.ts paints both views from the same pose, only turned. I judged
them as if half round. His maker's turntable (turntable_stand_glide.png: 0, 23, 45, 68, 90 degrees) shows the same wand staying in
the same fist all the way, standing and gliding. For the tap, which the turntable does not show, I made the tap again here turned
45° (TURN=45, the script's own switch): the right hand goes from low by his hip (0°) to out before him (90°) step by step: an arm
reaching toward the eye, seen from above, shows low. Close-up: spellslinger/8707_tap_turned_0-45-90_f1-12-26.png.

**Fault 3, run from behind, frames 6 and 7: MENDED.** Made again here at 87077eca5 and looked at ×5, frames 5 to 8: the arm that
swings back now shows from the shoulder down to the fist past his hip, a sleeve of its own beside the coat, not a hand pasted on
it. Close-up: spellslinger/8707_run_back_f5-8_before_after.png (fd4aae186 above, 87077eca5 below). Feet still grip (the script's
measure, run here: 0 in the run).

**Fault 5, his hands (Movement 10): STILL FAILS.** Unchanged. His maker's own note says so: "At the game's size a fist is three or
four pixels; the thumb and the grip through the fist show, the fingers as separate marks do not." The maker also asks for a close
look at the wrists of standing frames 1 to 28 (a turn of up to 56° that may be to the side); with fists of two to four pixels a
wrist's bend cannot be read in the picture, which is part of this fault.

Newly broken: nothing seen. The idle, walk and tap are as at fd4aae186.

## 87077eca5: each side of his turntable judged alone

turntable_stand_glide.png (standing and gliding, turned 0, 23, 45, 68 and 90 degrees; 0 and 90 are his two films), each cut out alone
at about six times the art's pixels. Asked of each: are his twin wands there to see, is his face there to see, does a wand or an
arm lie across his face?

| Turned | Standing | Gliding |
| --- | --- | --- |
| 0 (his film facing you) | PASS: both wands, face | PASS |
| 23 | PASS: face; the second wand only a few cyan pixels at his chest | PASS |
| 45 | PASS: one wand up by his face, the other held in the cross | PASS: both wands |
| 68 | **FAIL**: the raised fist and wand stand over his face; one wand only | **FAIL**: one wand only |
| 90 (his film "from behind") | **FAIL**: the one wand to see is a stub by his hat brim; the other not seen | **FAIL**: one wand only, the other hidden behind the coat |

6. **Standing, turned 68 to 90 (his "from behind"): the wands do not read** (Heroes 2). The one wand seen is a stub by the hat's
   brim, at 68 its fist over his face; the second is not seen.
7. **Gliding and running from behind: one wand only** (Heroes 2; the owner's pick of what he is known by: “The twin bone wands
   (Recommended)”). Doubtful, so counted: the second wand is truly hidden behind his coat at that turn, but from that side he does
   not read as a man with twin wands.
With fault 5 (his hands), three faults at 87077eca5.
Close-up: spellslinger/8707_turntable_each_side_x6.png.

## Hands, by the dispatcher's list (18 Dec, 10:54 Eastern; Movement 10)

Judged at eight times the game's pixels, on frames made by the maker's own script without captions (the raw frames are at the
game's grain: the Brawler drawn by the same script measures about 7 by 8 for his fist, as the list says). A number listed as
failing is the list's number: 1 size, 2 shape, 3 marks (knuckle row and crease, thumb, tone apart), 4 the handle through the fist,
5 a wrist, 6 an open hand, 7 measured hold.

Frames looked at: tap 1 (ready) and 12 (impact), facing you and from behind; and, as before, idle 0 and 40, walk 0, run 6, tap 11
and 25 at five times (s5_hands_no_fingers_idle-walk-run-tap.png).

- **Both fists, every frame looked at: FAIL 1, 2, 3, 4, 5.** Each is about 3 by 3 pixels of skin colour: under 5 across for a hero known
  by his wands (1), a lump not a flat-knuckled block (2), no lit knuckle row, no crease, no thumb mark (3). The wand is seen leaving
  the fist toward the muzzle; where it enters the fist on the other side is not seen in most frames (4: doubtful, so counted as a
  FAIL). The sleeve meets the hand with no cuff or narrowing (5: FAIL).
- 7: by the maker's measures (wand fixed in the fist; wrists at most 56 degrees off the forearm, the maker unsure whether that is to
  the side). With a fist of 3 by 3 the wrist cannot be read in the picture.
- This is fault 5 above, said by the list's numbers. The count is unchanged.
Close-up: spellslinger/hands_x8_tap1-12_front_back.png.

A new tap (a revolver's shot) is expected from his maker; it will be judged in full, both views, every frame, when it comes.

## a0516d00e (the maker's branch, next commit): the new tap, judged in full, and his remade hands

What was checked: every frame of the new tap (47, a revolver's shot, left then right), facing you and from behind, made here by the
branch's own spellslinger_idle.ts with the straw man, on sheets at twice the game's pixels; hands at six times in tap frames 1, 6,
12, 14, 27 and 40, both views. Measured over every frame of all four films (idle 78, walk 30, run 14, tap 47; both views): every
pixel whole or empty but the see-through edge; no pink or gold; feet slide at most 0.023 standing, 0.042 gliding, 0 running, 0 in
the tap (the script's own grip measure, run here).

**The tap, every rule but the hands: PASS (looked, every frame both views).**
- Movement 1, 3, 9 and Approval 11: a real draw (he sinks and turns side-on, frames 2 to 10), one strike frame with the flash
  and the bullet to the straw man's chest (12; the right hand's at 27), a recoil that kicks the wand up and rocks the shoulder
  (13 to 18; 28 to 33), and the roll back to the hip while the other hand draws. Aimed level at the straw man in both views.
- Animations 1, 3, 5, 8: the burst on the straw man and his rock back read; the flash, streak and smoke are pixel art.
- Heroes 6: nothing seen through his body or coat; the raised arm clears the hat from behind (12 to 17).
- Colour 3: every glow cyan.

**Fault 5, his hands: STILL FAILS (remade, better, not yet to the list).**
- Now blocky fists with a lit knuckle row and a crease, a lighter thumb along the top and the coat's cuff at the wrist (2, 3 and 5
  pass where the fist is seen whole). Seen whole they are 4 to 7 game pixels.
- 1, size: FAILS. By the maker's own table (CHECKS.md), the fist is under 4 pixels in many frames of every film (standing from
  behind: in every frame the right fist is seen), mostly where his own arm, body or hat covers part of it.
- 3, marks: FAILS. By the maker's own table, the knuckle marks and the thumb read only in some views at the game's size.
- 4, the handle in and out: FAILS: the grip is seen going in and coming out in some frames only (the maker says so too).
- Also: the maker writes them as "about twice life". The ruling allows "about a third bigger than life". Facing you at the hips
  (tap 3 to 10) the two fists stand out as big pink blocks, near the size of his face. Counted under this fault, not apart.
Close-ups: spellslinger/a051_hands_x6_tap_front.png, spellslinger/a051_hands_x6_tap_back.png; every frame:
spellslinger/a051_tap_every_frame_front.png, spellslinger/a051_tap_every_frame_back.png.

**Faults 6 and 7 (from behind the wands do not read; one wand only):** unchanged, and as ruled they do not block the tap.

So at a0516d00e: the tap passes everything but his hands; his hands still fail 1, 3 and 4.

## 087c1117e (the maker's branch, next commit): the hands' marks darker and lighter

What changed: tones only. The thumb two tones lighter, the finger rows and crease a tone darker; the fists' size and place are
unchanged. The tap made again here and its hands looked at at six times (frames 6, 14, 27, both views).

- 3, marks: better. Where the fist is seen whole the thumb now shows as a light row along its top and the knuckle crease reads
  (tap 14 facing you, tap 27 from behind). Where it is partly covered (tap 6 from behind) the marks are still not there to see.
- 1, size, and 4, the grip in and out: unchanged, still FAIL (by the maker's own table, which he says stands as at a0516d00e; and
  tap 6 from behind shows the grip leaving the fist on one side only).
- The fists facing you at his hips (tap 3 to 10) still stand out as large pink blocks, now ridged with dark rows.

Fault 5 still fails (1 and 4; 3 where the fist is covered). Faults 6 and 7 stand, not blocking the tap. Nothing newly broken.
Close-up: spellslinger/087c_hands_x6_tap6-14-27.png.

## 48d8c54db (the maker's branch, next commit): the tap's hands by the clearer ruling (A to D), and the films' words

THE TAP DOES NOT YET PASS: its hands fail ruling A (too big: wider than his own face, and over twice life). Everything else in the
tap passes (as at a0516d00e), and the words now pass.

How checked: the tap made again here from the branch's script (47 frames, both views). Every patch of his skin colours measured by
script in every frame (its width and height in game pixels); the face facing you measures 8 to 9 across and 5 to 6 down. Close-ups
at eight times of tap 12, 26 and 30 facing you and 16, 22 and 35 from behind; the two tap films' words read at frame 30.

**A, how big: FAIL.** The ruling: a fist up to about twice life, as the Brawler's (about 7 by 8 on a figure 66 tall), "no bigger",
and "never read as a mitt: no wider than the hero's own face".
- Facing you, the right fist at the level and in the kick, frames 27 to 41: 13 to 14 pixels across by 9 to 11 down, half again as
  wide as his face (8 to 9). At eight times (tap 30) it is a broad pink mitt beside his face.
- Facing you, the left fist at the level and in the kick, frames 12 to 24: 10 to 12 across by 8 to 11 down, wider than his face.
- Facing you at the hips, frames 1 to 11 and 42 to 47: each fist 5 to 8 across but 12 to 14 down, near twice the Brawler's 8.
- From behind, where seen whole: 9 to 13 across in frames 9 to 17 and 27 to 31.
- Where he is smallest the maker's turned wrists did bring every whole fist to at least 4 by 5 (my measure agrees: the smallest
  whole fists, from behind at the hip, are 4 by 9). So the lower bound passes; the upper does not.

**B, part-covered hands: PASS** (looked): what shows of the left fist behind the right or his body is a corner or an edge, not a dot.
**C, the marks: PASS where the fist is seen whole at eight times** (knuckle row, crease, a lighter thumb, the cuff), though on the
broad fists facing you (tap 27 to 41) the knuckle row is faint on so much flat pink, which is part of why they read as mitts.
**D, the handle in and out from the side: PASS** (looked: tap 16, 22, 35 from behind; tap 12 facing you).

**The words: PASS.** spellslinger_tap.gif reads "The Spellslinger: TAP, a spell-shot from each wand in turn" / "one tap, one shot:
drawn from the hip, fired, kicked back; left wand, then right"; spellslinger_tap_game.gif reads "The Spellslinger: TAP" and "the
game's size on floor 1, shown 3x; the Brawler on the left". Nothing stale ("thrown ... like a cross" is gone), no sketch number.

So at 48d8c54db: fault 5 (hands) fails only on A, in the frames above; faults 6 and 7 stand as notes for his eight sides.
Close-ups: spellslinger/48d8_hands_x8_mitts.png; words: spellslinger/48d8_tap_films_words_f30.png.

## 76cc0b739 (the maker's branch, next commit): the glide's left fist; standing, glide and run by A to D

What changed: the glide's left wrist turned a little in, so that fist is never under 4 by 5. The tap is unchanged (its films made
again identical), so **the tap still fails ruling A as written for 48d8c54db** (fists wider than his face, over twice life).

Measured here by script on the standing, glide and run made again from the branch (every frame, both views; patches of his skin
colours, game pixels):
- The lower bound: no whole fist under 4 by 5 found in the glide or run; standing, the maker lists 7 frames of the whirl (31, 32,
  33, 37, 40, 43, 47) where the right fist is 4 by 4 to 4.5. That is a FAIL of A (his own count), in a film the owner has judged.
- The upper bound, the same as in the tap: facing you, the fists run 13 to 14 pixels tall in the glide (every frame) and the run
  (most frames), against the Brawler's 8; standing, facing you, the skin of the crossed fists spreads 12 to 13 across (frames 1
  to 7 and more), wider than his face; from behind, standing, 10 to 12 across in frames 22 to 28. Not looked at frame by frame at
  eight times; measured only. From behind in the glide and run the fists stay within 7 by 10.

So fault 5 (his hands) fails A in all four films: too big in most frames facing you, too small in the 7 standing frames the maker
lists. B, C, D pass where looked at. Faults 6 and 7 stand as notes.

## 53c3a29ba (the maker's branch, next commit): a wrist roll made ready, not used

Nothing drawn changes (the maker: a standing frame made again is the same to the byte; the script's only change is a roll left at
zero, read here in the diff). Not made again here. Everything above stands: the tap fails ruling A (fists wider than his face,
frames 12 to 41 facing you; over twice life tall at the hips), though the maker's commit says "TAP: every rule PASSES". The two
of us measure the same fists; the maker's table checks the lower bound (4 by 5) only, not "no bigger than about twice life" and
"no wider than the hero's own face".

## 74cc27834 and 3db131d47 (the maker's "TAP:" commits): the tap's fists remade near a cube

THE TAP DOES NOT YET PASS, on one point only: ruling B. Facing you at his hips, where the wands cover the fists, what shows of them
is one or two loose skin pixels: frames 4 to 9 and 17 to 18. Everything else in the tap passes, the size included.

How checked: the tap made again here at 3db131d47 three ways, all from the branch's own script: as drawn; with each fist painted
one flat colour (FIST_TEST=1, the wand in place), so the fist's seen pixels can be counted; and the same with the wand left out
(FIST_TEST=2), so what only the wand covers is told apart from what his body covers. Every frame, both views, both fists measured;
the biggest, the smallest and the doubtful looked at at eight times.

- **A, size: PASS.** Seen whole (nothing of him over it), no fist in any frame is more than 7 on its long side or 6 on its short
  (biggest: 7 by 4, facing you, the right fist at the level, 27 to 38). With the wand left out, every fist not covered by his body
  is at least 4 by 5. No mitts: none wider than his face (8 to 9).
- **B, part-covered: FAIL in frames 4 to 9 and 17 to 18, facing you.** The wands at his hips point at us and cover the fists:
  what shows is one or two separate skin pixels (the right fist, frames 4, 5, 6, 17, 18: two pixels five rows apart, or one; the
  left, frames 6 to 9: one to four). At eight times they read as loose pink dots among the coat's lights
  (3db1_tap_hips_loose_dots_f4-5-7-17_x8.png). Elsewhere what shows of a covered fist is a block's edge or a strip over the cuff
  (from behind, the raised right fist 21 to 40 shows 5 or 6 by 3 over its own sleeve), or a single dark crease pixel (facing you,
  left, 28 and 40; from behind, left, 23), which does not read as a dot.
- **C, marks: PASS** where the fist is seen whole, at eight times and more (27 and 41 facing you; 13, 15, 19 from behind): a lit
  knuckle row, a darker plum band under it, a lighter thumb pixel where its side faces us, the cuff.
- **D, the handle in and out: PASS** where the fist is side-on (from behind, 13 to 19; facing you, 27 to 38).
- Measured: every pixel whole or empty but the see-through edge; no pink or gold; feet do not slide (0).

So at 3db131d47: fault 5 (hands) fails in the tap only on B, frames 4 to 9 and 17 to 18 facing you. Standing, the glide and the
run keep their old, too-big fists (the maker's own CHECKS.md marks them FAIL): fault 5 there as before. Faults 6 and 7 stand as
notes for his eight sides.
Close-ups: 3db1_tap_hips_loose_dots_f4-5-7-17_x8.png, 3db1_tap_whole_fists_x24.png, 3db1_tap_part_covered_fists_x8.png.

## 81446fcea (the maker's branch, next commit): the hips mended; a few frames left

THE TAP DOES NOT YET PASS, on ruling B in four frames: where a wand covers a fist, what shows is two to four skin pixels in a thin
line or a speck, not a block: facing you, frames 20, 41 and 43 (the right fist); from behind, frame 12 (the right fist).

How checked: as for 3db131d47 (the tap made again three ways at 81446fcea: as drawn, fists marked, fists marked with the wand left
out; every frame, both views, both fists; the doubtful looked at at eight times).

- **Mended:** at the hips (facing you, 4 to 9 and 17 to 18) the wands now point out to his sides and the fists show whole, as
  blocks. That fault is gone.
- **A, size: PASS.** No fist over 7 on its long side or 6 on its short; with the wand left out, every fist not covered by his body
  is at least 4 by 5 (front 3 and 42, the left fist 3 wide, sit behind his coat).
- **B: FAIL**, four frames, all where his own wand covers the fist:
  - facing you, 20: two skin pixels, one over the other (the maker names this one too);
  - facing you, 41: three pixels in a thin upright line;
  - facing you, 43: four pixels in a small hook;
  - from behind, 12: four pixels in a thin upright line beside the wand.
  At eight times none reads as a block or a fist's edge; doubtful, so counted. The single dark crease pixels (facing you, left,
  29 and 39; from behind, left, 23) do not read as dots, as before.
- **C, D:** as at 3db131d47, PASS.
- Measured: every pixel whole or empty but the see-through edge; no pink or gold; feet 0.

Close-up: spellslinger/8144_tap_loose_pixels_f20-41-43_back12_x8.png (each: the picture, then the fist marked).

## b66a10db3 (the maker's branch, next commit): frame 20 mended; the others not

THE TAP DOES NOT YET PASS, on ruling B in five frames. Checked as before (made again three ways; every fist, every frame, both views;
the doubtful at eight times).

- Frame 20 facing you: MENDED (the fist no longer shows as two pixels).
- Still, where his own wand covers the right fist, what shows is a speck or a thin line of 2 to 5 skin pixels, not a block:
  - facing you, 18 (new: three pixels, a speck by the wand), 41 (three in an upright line) and 43 (four in a small hook);
  - from behind, 12 (four in an upright line) and 13 (five in a thin upright line, 2 by 4).
  The maker counts only fists showing 1 or 2 pixels as dots; at eight times these read as specks and slivers, not a fist's edge.
  Doubtful, so counted.
- A (size), C, D: PASS, as at 81446fcea. No fist over 7 by 6; every fist not covered by his body at least 4 by 5.
- Measured: crisp, no pink or gold, feet 0.

Close-up: spellslinger/b66a_tap_loose_pixels_x8.png (each: the picture, then the fist marked; tap 7 facing you, left, is shown as a
case that passes: five pixels in a small block).

## fcf9de2fe (the maker's branch, next commit): loose hand pixels painted over

What changed: every piece of a hand under 3 joined pixels is painted over as what lies next to it (noLooseFist). The maker quotes
a measure for ruling B as the dispatcher's: "what shows is nothing or one joined patch of at least 3 pixels". I have not had that
measure from the dispatcher myself.

Checked: the tap made again here (as drawn, and with the fists marked); the five frames I failed at b66a10db3 looked at again at
eight times and more (spellslinger/fcf9_tap_covered_fists_x24.png).

- 1- and 2-pixel specks: gone where I looked (frames 5, 18, 41, 43, 12 and 13).
- What remains in those frames, where his wand covers the right fist, is 3 or 4 skin pixels: facing you 18 (a short diagonal),
  41 (two skin pixels and a crease pixel in a line), 43 (a small hook); from behind 12 and 13 (a column of 3 or 4 beside the wand).
  By the measure the maker quotes (at least 3 joined) these pass. To my eye at eight times they still read as slivers, not a
  fist's edge. Doubtful, so I keep the tap's B as a FAIL in those five frames; if the dispatcher's measure is as quoted, they
  pass by it and the tap passes every rule.
- A, C, D, the words, crisp, colour, feet: PASS, as before.

### fcf9de2fe judged by the dispatcher's final measure for ruling B (12:11 Eastern)

The measure: where his own wand or body covers part of a fist, PASS if nothing shows or ONE joined patch of at least 3 skin
pixels that touches the grip or the fist's own cuff; FAIL a piece of 1 or 2 pixels, a patch touching neither, or two separate
pieces of the same fist.

How checked, every frame (47), both views, both fists, not taking the maker's count: each fist's place taken from the frames made
with the fists marked (each fist one exact colour); in the picture as drawn, the fist's own colours (four skin tones and two
crease tones) inside that place gathered into joined pieces (touching at a side or a corner).

- Pieces under 3 pixels: none, in any frame or view.
- Two separate pieces of one fist: one frame-view only, **from behind, frame 3, the right fist**: a piece of 3 pixels at the cuff
  and a block of 10 under it, split by a dark row (the fist marked shows the same split). By the measure, a FAIL.
  Close-up: spellslinger/fcf9_tap_back3_fist_two_pieces_x16.png (the picture, then the fist marked; sixteen times).
- Frames 18, 41, 43 (facing you) and 12, 13 (from behind): one joined patch of 3 to 5 pixels each, on the grip: PASS by the
  measure, as the dispatcher ruled.
- The 28 repainted pixels (22 frame-views, against the same frames made from b66a10db3): every one is now the colour of what lies
  next to it (the dark seam, the coat's blue or grey, the wand); no pixel became empty (no hole). Three (from behind, frames 4,
  41 and 42) became the see-through cyan edge of light, continuing the edge line that runs through the gap there, as the edge
  runs in the one-pixel gaps between his parts elsewhere. Before and after: spellslinger/fcf9_repainted_before_after_x16.png.
- A, C, D, the words, crisp pixels, colour, feet: PASS, as before.

So the tap fails one point in one frame: from behind, frame 3, the right fist in two pieces. Faults 6 and 7 stay as notes for
his eight sides; standing, glide and run keep their old too-big fists (fault 5 there), which do not block the tap.

### fcf9de2fe: the dispatcher's ruling on frame 3 from behind

The dark row splitting the right fist from behind at frame 3 is the wand's own grip passing through the fist: the thumb's side of
the hand above it, the curled fingers below it. By the dispatcher's added clause (a fist split only by the grip of the thing it
holds is one fist), it passes. With that, nothing in the tap fails: THE TAP PASSES EVERY RULE at fcf9de2fe.

## a3794d990 (after 3f53add5b): bone wands; the forearm behind each wand at the start and end

His two changes of 18 Dec, 12:38: “Wands should look like bone” and “His right hand pistol sticks out to the side instead of
forward at the beginning and end of the animation”.

How checked: the tap made again here at a3794d990 (47 frames, facing you and from behind, with the straw man), every frame looked
at on sheets at three times (a379_tap_every_frame_front.png, a379_tap_every_frame_back.png); the first and last frames, the shot
and the kick at six times (a379_first_last_and_kick_x6.png); the game-size film beside the Brawler, frame 1 (a379_game_size_f1.png).
Measured over every frame: the hands by the dispatcher's measure for B (each fist's place from the fists-marked frames, its own
colours in the picture gathered into joined pieces): no piece under 3 pixels and no fist in two pieces, both views; no fist over 7
on a side; every pixel whole or empty but the edge of light; no pink or gold.

- **The wands read as bone: YES.** Pale ivory in three tones with a knuckle knob at the butt, at six times and at the game's size
  beside the Brawler; cyan only at the tip and in the shot.
- **First and last frames (1 and 47; and 45, 46), both views: YES.** Each forearm runs on into its wand in one line, forward at
  the straw man's chest; the upper arm by his side, the elbow bent; no wrist cocked, no arm out to the side (looked; the maker's
  line test, 4.3 degrees at most, agrees).
- **Movement 11, held the natural way, every frame, both views: PASS.** The draw from the ready, the level, the shot with the arm
  straight at the target (a pistol shot, the arm in line with the wand: aimed, not held out to show), the kick up and back, the roll
  back to the ready. Nothing turned toward the eye; where his body hides the far wand or fist, it stays hidden.
- **Hands (A to D, and the ruling on end-on fists): PASS.** Every fist seen whole is 4 by 5 or more and none over 7; the end-on
  right fist at rest from behind (4 by 4 or 4 by 3) is as small as it looks, not a ball; no piece under 3 joined pixels; the grip in
  and out where the fist is side-on.
- **Everything judged at fcf9de2fe: PASS again**: the action and its key poses, the shot to the chest, Movement 1, 3, 9, the
  burst on the straw man, Heroes 6, Colour 3, Pixels 1, the feet (0 slide), the films' words ("one tap, one shot: drawn from the
  hip, fired, kicked back; left wand, then right": drawn from the ready at the hip, true).

## 199a68fd5 (item 8: the mantle cut as a yoke; the clipping look first)

His shot made again here from the branch's own spellslinger_idle.ts at 199a68fd5, all 47 frames, both views, three ways: as
drawn, with the fists marked, and with the fists marked and the wand left out. Made again the same way at a3794d990 to set
beside it. The only change in the script is the mantle (MANTLE_YOKE: it now ends 3.6 below his neck, as wide as his shoulders).
Judged on my own crops, eight times, each view on its own (spellslinger/199a/: sheets of every frame, sheet_front_0/1 and
sheet_back_0/1; close-ups, old on the left and new on the right). The maker's own clipping look ("60 places, 60 pass") not
relied on. To tell what each bit of skin was, I made one more copy in my scratch folder alone, with the body's skin painted
by part (arm orange, body yellow; skin_*.png, the right of each pair). Nothing of the maker's branch was changed.

### The clipping look

| Place | Facing you | From behind |
| --- | --- | --- |
| Arms, sleeves and hands against the yoke | PASS: the arm lies in front of his chest, over the bib, as it would (front_12.png) | **FAIL** (fault 1): the near arm's shoulder lies over the yoke, at rest and in the draw and shot (0, 5, 10, 13, 17, 41, 46 looked at) |
| The yoke as cloth | PASS: a pale collar and bib round his neck, the clasp at its foot | **FAIL** (fault 2): 21 to 37, a flat pale square between two blue shoulder caps |
| Arms, sleeves and wands against coat, hat, beard | PASS: the raised hand and wand are clear of the hat's brim and the beard (front_21.png) | PASS |
| Belt and holsters | PASS: nothing through them | PASS: not seen |
| Skin inside cloth: the arm | **FAIL** (fault 3): 18 to 36, 3 to 6 px of bare arm in the near sleeve at the elbow | **FAIL** (fault 3): 24 to 37, 6 to 12 px of bare arm between the shoulder cap and the sleeve |
| Skin inside cloth: the body | **FAIL** (fault 4): 0 to 18 and 37 to 46, 5 to 11 px of bare body below his right fist, at the belt | PASS: none |
| Stray marks or corners | PASS: none seen beyond the above | PASS: none |

### The faults

1. **From behind, the near arm's shoulder lies over the yoke, not under it** (question 1, something through something). In
   frames 5 to 17, the draw and the shot, the round blue cap of the near shoulder covers the yoke's lower corner and two thirds of
   its height (back_5, back_10, back_13, back_17.png); at rest (0 and 41 to 46) it sits over the yoke's upper corner (back_0,
   back_41, back_46.png). A yoke lies on top of the shoulder, so the arm should come out from under its edge. Here the arm is
   drawn on the cloth's face. The old mantle had the same fault (the left of each pair); the cut has not mended it in this view.
2. **From behind, the yoke reads as a pale square patch, not cloth over his shoulders** (question 2, the cloth following the
   body). In 21 to 37 (back_21, back_27, back_30, back_35.png) it is a flat, nearly square block on his back: straight sides, a
   straight hem, a blue shoulder cap standing out on each side. Nothing of it runs over the shoulders. It reads as a panel sewn
   on, or a pack, more than a yoke. Doubtful, so counted.
3. **Bare arm shows through his sleeve** (question 3, skin inside cloth). From behind, 24 to 37: a skin patch of 6 to 12 px
   where the near upper arm leaves the shoulder cap, the sleeve not closing over it (skin_back30.png). Facing you, 18 to 36: 3 to 6
   px of skin in the middle of the near sleeve at the elbow (front30.png, skin_front30.png). The painted copy shows both are the
   arm of the body under the sleeve, not a hand or a cuff. **These were there at a3794d990 too, pixel for pixel, and I missed
   them when I passed the tap.**
4. **Bare body shows at his belt** (question 3). Facing you, 0 to 18 and 37 to 46: a patch of 5 to 11 px of skin below the
   right fist, between the coat's edge and the belt (front0.png, skin_front0.png: the yellow is the body's skin, not a hand). In
   the frames looked at it reads as a pink smudge on his hip. **Also there at a3794d990, and also missed by me then.**

### Everything judged before

- **Is he still plainly the same man at the game's size?** YES (game_size.png: a3794d990 and 199a68fd5 side by side at twice the
  game's pixels). Hat, beard, long blue coat, two bone wands. Facing you he looks a little slimmer at the shoulders; from behind,
  the cream patch is smaller. He is the same man.
- **Hands by the ruling: PASS.** The marked copy finds one place to look at: facing you, frame 13, the right fist shows in two
  pieces of 3 and 6 px (f13_fist.png). The grip alone runs between them: with the wand left out, the fist is one patch (the third
  picture). By the ruling of 12:12 it is one fist, 9 px, on the grip. The new cut shows the upper piece; at a3794d990 the old
  mantle hid it (f13_fist_a.png). Nothing else is flagged in the 94 frames.
- **Forearm behind each wand at the start and the end: PASS.** The script's own measure at 199a68fd5 is unchanged: frame 47,
  4.3 degrees each side. Fists, wands and arms are pixel for pixel as at a3794d990 wherever the mantle is not.
- **Target dead ahead, Movement 11, the fists' sizes: PASS**, unchanged from a3794d990: only the mantle's code changed.

## 34b7db3dc (the smock, third pass: the long mantle back, the cloth riding each arm, no skin under the clothes)

How I looked: his four films made again here from the branch's own spellslinger_idle.ts at 34b7db3dc (the shot, standing, the
glide, running; both views), four ways: as drawn; with the fists marked; with the fists marked and the wand left out; and, in my
scratch copy only, with his body's own surface painted by part (arm orange, leg magenta, trunk yellow) where it shows. Set beside
them: the same frames at 199a68fd5 (the yoke) and at a3794d990 (the first long mantle). Judged on my own crops, each view alone,
at eight times (spellslinger/34b7/: b_<frame> from behind and f_<frame> facing you, 199a68fd5 on the left, 34b7db3dc on the
right; tap_front_a/b and tap_back_a/b, every frame of the shot). The maker's clipping_8x.png not relied on. Nothing of the
maker's branch was changed.

Looked at: every one of the shot's 47 frames in both views on the sheets, and at eight times frames 0, 5, 10, 12, 15, 18, 22, 27,
30, 38, 41, 46 facing you and 0, 5, 10, 13, 17, 21, 24, 27, 30, 35, 41, 46 from behind. Standing 0, 10, ..., 70; the glide 0, 4,
..., 28; running 0, 2, ..., 12 and 13; both views at four times (idle_*, walk_*, run_*.png), and close-ups of standing 40 and 50,
the glide 0 and 12, running 6 and 8.

### My four faults of 199a68fd5

1. **From behind, the near shoulder on the cloth's face: MENDED.** In every frame looked at, the smock lies over both shoulders.
   The near arm comes out from under its edge, and when it lifts, the cloth goes up over it (b_0, b_10, b_13, b_24, b_30.png).
2. **The flat pale square between two blue shoulder caps: MENDED.** No blue cap stands outside the cloth in any frame. From
   behind in 21 to 37 the smock runs over both shoulders and out along the lifted arm to a cyan hem (b_21, b_27, b_30, b_35.png).
3. **Bare arm through the sleeve: MENDED.** Counted myself: skin-coloured pixels outside his head and his fists, every frame of
   all four films, both views: none but his face and neck (every patch found starts at his chin). The painted-by-part copy shows
   no arm surface anywhere (0 px).
4. **Bare body at the belt: MENDED.** The painted copy shows no trunk surface (0 px). What still shows of his body is his upper
   leg at the fork, below the belt (the shot facing you, 0 to 11, 5 to 11 px; standing facing you, about 13 px; the glide and
   running facing you, a few frames). It is now painted as his trousers and reads as trousers (leg_tap3.png, leg_idle0.png:
   as drawn on the left, painted copy on the right).

### The clipping look

| Place | Facing you | From behind |
| --- | --- | --- |
| Shoulders under the smock | PASS | PASS |
| Each arm where it leaves the smock's hem | PASS: the forearm out from under the cyan hem (f_12, f_15, f_22.png) | PASS (b_24, b_30.png) |
| The fold over the lifted arm | PASS: reads as the cape lifted with the arm, its hem across the arm | PASS: the same |
| Hem against chest, back, beard and hat | PASS: the beard lies over it; the hat clear | PASS |
| Elbows, sleeves, hands and wands against coat, smock, hat, beard | PASS | PASS |
| Belt, coat's front edges, holsters | PASS | PASS |
| Skin inside cloth | PASS: none | PASS: none |
| Stray marks, corners, squares | PASS (below) | PASS (below) |

Looked at twice:
- **The fold's edge as a dark line facing you** (the shot 27 and 38, f_27.png and f_38.png; the glide and running): a dark line
  runs from the shoulder to the hem where the cloth lies over the near arm hanging at his side. It follows the arm's shape and
  reads as the edge of the cloth over the arm, not as a seam or a patch. Passed.
- **A dark grey patch on the smock's back, 41 to 46** (b41z.png, sixteen times): the fold over the near arm in shadow, under
  the arm. It reads as shade on cloth. Passed.
- **From behind in the glide and running, the smock is a full, rounded pale block** from his hat to mid-back (run_b6_8.png).
  Beside the first long mantle (run_b_old_new.png: a3794d990, then 34b7db3dc, running 6 and the glide 16), it is the same shape,
  a little fuller. The first mantle had his near arm lying on its face; now the cloth covers the arm. It reads as a short cape
  worn over his shoulders. Passed.

### Hands, by the ruling

- The marked copy flags nothing in the shot's 94 frames (no piece of 1 or 2 px, no split fist; bcheck).
- **The far fist from behind, in the frames the maker names:** 5 px at 0 (one joined patch, on the grip), 4 at 1, 7 at 23,
  hidden whole at 24 and 41. At 42 and 43, 2 and 4 px of it fall where the smock does not cover it, but the maker's paint-over
  of loose fist pixels draws them as the dark outline. Nothing of the fist shows there (checked pixel by pixel). 5 px at 44 to 46.
  Hidden whole passes, so PASS.
- **The marks (C) and the handle in and out (D):** as at 199a68fd5: PASS. Only the mantle and the body's paint changed.

### Everything judged before

- **Forearm behind each wand at the start and the end:** the script's own measure at 34b7db3dc is unchanged: frames 1 and 45 to 47,
  4.3 degrees each side. PASS.
- **Target dead ahead, Movement 11, the fists' sizes:** unchanged. The poses and the shot's timing are not touched (the change is
  the mantle, the fold over each arm, and the colour the body under his clothes is painted). PASS.
- **Only cyan glows:** the fold's hem uses the same cyan as the mantle's hem. No other light was added. PASS.

### Is he the same man, and how his look has changed

- **The same man at the game's size: YES** (game_size.png, twice the game's pixels: a3794d990 then 34b7db3dc, the shot 0 and 30
  in both views and running 4). Hat, beard, long blue coat, bone wands.
- **The smock reads at a glance as a pale cloth worn over his shoulders: YES.**
- **In one line, for the owner:** the pale mantle is now a full cape that covers his chest and upper arms, where the first one
  was an open collar over a blue chest and blue arms; it lifts with his arms when he raises them, and from behind it is a little
  fuller than before.


## aedf7e733 (standing, the glide and running: the fists by the ruling, the titles)

How I looked: his standing (78), glide (30) and running (14) films made again here from the branch's own spellslinger_idle.ts
at aedf7e733, both views, three ways: as drawn; with the fists marked; with the fists marked and the wand left out. Set beside
the same films at 34b7db3dc. Judged on my own crops (spellslinger/aedf/: 34b7db3dc on the left of each pair).

What changed against 34b7db3dc: the fists and wands only. About 130 to 160 px a frame, all round his hands. The smock, body and
legs are as I passed them.

### The near fist rolled round its wand (Movement 11, held the natural way)

- **The glide (rolled 45) and running (rolled 60), from behind** (walk_back_fist.png, run_back_fist.png): the fist sits on top
  and the wand's butt hangs below it, the barrel level ahead. That is how a hand holds a pistol: grip down in the palm, barrel
  forward. It reads as a pistol carried at the ready, not a fist turned to be seen. From in front nothing shows of the roll
  (walk_front_fist.png). PASS, every frame looked at (the glide 0 to 28 every fourth; running 0 to 13 every second).
- **Standing, the hold by his hat (rolled 55), 50 to 60:** the wand stands up from his fist beside his hat, as a pistol is held
  up beside the head (idle_hold_front.png, idle_hold_back.png). PASS.

### Hands by the ruling

Counted on the marked copy, every frame of the three films, both views: no piece of a fist under 3 joined px, and no fist seen as
two or more pieces. A, C, D as the maker gives them and as seen at eight times.
- **From behind in the hold (standing 50 to 60):** the right fist shows as a thin hook round the wand's base, 14 px at 50 down to
  3 at 60 (frames counted from 0). It is one joined patch, on the grip, the rest hidden by his hat and shoulder (hold_fist16.png).
  Ruling B: PASS.
- **From behind, standing 31 to 34:** the left fist peeks past his body as one patch of 4 to 6 px, 2 wide (left33.png). One
  joined patch, the rest hidden by his body. Ruling B: PASS.
- **The whirl, standing 29 to 47, both views** (idle_whirl_front.png, idle_whirl_back.png): the fists end-on are as small as they
  look, and each reads as a fist on its wand, not a ball or a dot. PASS.

### The rest

- **The clipping look** on my own crops, both views, the three films (the sheets above, every fourth frame and the changed hands
  at eight times): the smock lies as cloth over his shoulders, the arms come from under its hem, and nothing passes through
  anything. PASS.
- **Skin outside face, neck and hands:** 0 in every frame of the three films (the script's own count, and the painted-by-part
  look of 34b7db3dc holds: the body's paint is unchanged).
- **At the game's own size:** he reads at a glance beside the Brawler (titles.png).
- **Titles in plain words:** "The Spellslinger: standing", "the glide", "The Spellslinger beside the Brawler: standing/running",
  the frame sheet and the tap's before-and-after picture. No sketch number or working word seen. PASS.
- **The tap:** none of its files changed in this commit (git's own list of changed files), and the maker gives its frames as
  byte-identical. I did not make the tap again here.

## cbdd5d1d0 (the reload)

What I cut and looked at:
- The reload made again here from the branch's own spellslinger_idle.ts, three ways: as drawn, with the fists marked, and with
  the fists marked and the wand left out.
- Every one of its 58 frames, each view alone, at three times (spellslinger/reload_cbdd/: front_a, front_b, back_a, back_b.png).
- The nova's frames 45 to 55 whole (front_ring, back_ring.png).
- His body against the ring at six times, 49 to 53, both views (ring_body.png).
- A frame of each film.

- **The pose it starts from and ends in:** frame 1 is the tap's last frame and frame 58 its first. I checked both pixel for pixel
  against the tap at 34b7db3dc: 0 px differ, both views. It is exactly his shooting stance, aimed dead ahead at the straw man.
- **The move:** tipped up (1 to 7), the jolt that throws out the spent charges (8 to 12), the two spins (13 to 33), cocked high
  (34 to 41), snapped level with the weight driven down (42 to 46), and the nova.
  - A big wind-up and a sharp snap.
  - The spins keep each wand in its fist.
- **Movement 11:** no pistol held still pointing at the eye. The cock and the snap are held as a man holds pistols.
- **The nova's ring:** a true round on the floor in both views (an even ellipse round his feet), cyan, growing out to its reach
  by 52 and gone by 55. Its far half is hidden behind him, not drawn over him (ring_body.png). Its sparks are pixel art. PASS.
- **The clipping look, every frame, both views:** the smock as cloth over his shoulders, lifting with the arms. The arms come from
  under its hem, and nothing passes through anything in the spins or the cock. PASS.
- **Skin outside face, neck and hands:** 0 in every frame (the script's own count).
- **Hands by the ruling:** on the marked copy, every frame, both views, no piece of a fist under 3 px and no fist in two pieces.
  The far fist from behind hides whole through much of the spin, which passes. PASS.
- **Glows:** cyan only.
- **The game-size film:**
  - He reads at a glance, the ring at its true reach.
  - The man beside him is still the old Brawler (a beard, a pale shirt, dark trousers), not today's game Brawler with the red
    headband and brown vest.
  - Every title sits inside the picture.
  - The "GAME-SIZE FILMS:" commit that is to put the game's Brawler there has not landed yet.
