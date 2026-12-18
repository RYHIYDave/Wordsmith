# The Spellslinger: every film checked against the art rulebook

## The reload (18 Dec, night): every rule checked for this move

His pick of 18 Dec for the first shot with the smock: “Yes, make the rest (Recommended)”; the reload first, alone. The kit
(`build/spellslinger-kit`, c0e417b9e, `heroes/spellslinger_class.gd` and its note): six shots, then a **1.5 s** reload in which
the tap fires nothing, and **as the wands snap full, a nova 2.2 tiles round him**. Drawn to that: the snap is frame 46 (1.5 s
at 30 frames a second), and the ring runs out along the floor to 2.2 tiles after it. The kit is not changed.

**The move** (`reload2At`; 58 frames, counted from 1):
- **1-7 tipped up:** both pistols brought in before his chest, muzzles to the sky, as a man opens a revolver.
- **8-12 shaken out:** one hard jolt down, his knees giving with it. Three spent charges drop from each pistol. They are
  flicked out to his sides, fall, and die on the floor beside his feet (frames 24 to 27).
- **13-33 spun:** twice round and a quarter on each hand, the far one a quarter turn behind, then caught up. It is made the
  way he whirls the one wand when he stands: his arm stirs the ring and the wand is never more than 45 degrees off his
  forearm. His fist never lets go (Movement 10).
- **34-41 cocked:** both drawn back high beside his shoulders, muzzles up and back, his weight coiled back and up.
- **42-46 snapped:** both thrown level at the straw man, quickest at the end and stopped dead. His weight is driven down
  through his legs and hips, and on the snap comes **the nova**.
- **46-55:** the ring bursts out along the floor from his feet to its full reach by frame 52 and is gone by frame 55. The
  kick of it bounces the fists up a little, and the hat's brim and the smock come a beat late. Then he settles.
- **56-58:** his stance (the tap's first frame).
- **Frame 1 is the tap's last frame, and frame 58 its first, pixel for pixel, in both views** (measured: 0 pixels differ).

**The nova's ring at the kit's reach: YES.** Its radius is 2.2 tiles on the floor, a tile being 39.19 of his units (as the films
lay floor 1): 86.2 units. At the game's size it measures about 200 pixels across, 4.4 tiles on floor 1's own grid
(`spellslinger_reload_game.gif`). It is laid on the floor as sparks round a true circle, so it is true round on the floor in
both views (an ellipse on the picture, as the floor's tiles are). Where it passes behind him, he covers it.

**The canvas:** the reload is drawn on a wider canvas of its own (240 by 208, the figure where it always is), so that the ring
fits. It is made in a run of its own (`spellslinger_reload.py`). Each paint is told where its pixel would be on the heroes'
own canvas, so that his clothes' pixel patterns come out the same. Every other film is drawn exactly as before (measured:
standing, the glide, running and the tap 0 bytes differ, every frame, both views).

| Rule | The reload | How checked |
| --- | --- | --- |
| Pixels 1, crisp, no half pixels | PASS | Measured, every frame, both views: 0. |
| Pixels 4, light from the upper left, three tones | PASS | Looked at every frame. |
| Pixels 5, no black outlines; one-pixel cyan edge | PASS | Measured: 0 black pixels. The cyan edge all round, every frame. |
| Pixels 7, a soft shadow under him | PASS | The films. |
| Colour 3 and pillar 4, only cyan glows | PASS | Measured: 0 pink or gold pixels. The spent charges, the arcs, the snap's flare and the nova are all the friend's cyan. |
| Heroes 5, cloth moves and settles | PASS | Looked at: the coat's tails swung by the spin, flung back by the coil, thrown forward a beat after the snap, settling. |
| Heroes 6, clean bodies | PASS | Measured, every frame: 0 clips (wands against trunk, legs and coat; forearms against trunk and each other). Skin outside face, neck and hands: 0 px. Looked at, every frame, both views, at 8x: `clipping_8x_reload.png`, 116 frame-views, 232 places, 232 pass. Looked at twice: facing you, frames 41 and 42, the far wand behind his head shows its tip past his cheek under the brim, behind him, not through. From behind, frames 31 to 35, the far wand points out from behind his body, its fist hidden. |
| Heroes 7, truly turned | PASS | Both views truly turned. |
| Movement 1, weight | PASS | Looked at: he sinks with the jolt, coils back and up for the cock, and is driven down through his legs on the snap. |
| Movement 3, wind-up and follow-through | PASS | Wind-up: the cock (34-41). Strike: the snap (42-46). Follow-through: the nova's kick and settle (46-55). |
| Movement 4, loose things follow and settle | PASS | The smock, the coat's tails and the hat's brim come late, by two and three frames. |
| Movement 5, slick, nothing jumps | PASS | Looked at every frame; the ends join the tap's own frames exactly. |
| Movement 8, feet grip the floor | PASS | Measured: the most a foot slides while down is 0. |
| Movement 9, big wind-up, lightning strike | PASS | The cock takes 0.28 s, the snap 0.16 s, quickest at its end. |
| Movement 10, bones never stretch | PASS | Measured: 0 stretch. |
| Movement 10, joints bend the real way within real angles | PASS | Measured: elbows bend 29 to 142 degrees; knees 28 to 67; no knee bends backward; no elbow points forward (at most 0.12 of its bend). The cock first closed the elbows to 150; drawn a little further out, now 142. |
| Movement 10, the wand fixed in the fist, turning only at the wrist | PASS | One piece with the fist, turned only at the wrist, capped at 62 degrees off the forearm (45 in the spin). Reached 62 at most. |
| Movement 10, hands to the ruling A to D | PASS | `hands_8x_reload.png`: both fists in every frame, both views, at 8x. A: every whole fist 4 by 5 to 7 by 7, none over 7. B: no fist cut into two patches; 49 loose pixels in 25 frame-views painted as what covers them (`noLooseFist`). C and D by eye. Mended on the way: the right wand cut the left fist in two before his chest (fists set apart); the left fist seen side-on at 4 by 4 at the spin's end (rolled 50 degrees on its wand there, as the right one is in the glide). |
| Movement 11, held the natural way; nothing turned to the player | PASS | Measured: while a pistol is held still (turning under 8 degrees a frame), it never points within 35 degrees of the line to the eye (in the spin the muzzle passes nearer, moving fast; nearest 9.8 degrees). Mended on the way: the tipped-up pistols leaned toward the eye (now tipped back), the spin's end slowed pointing at the eye (it now ends a quarter turn on, muzzle up), and one settling frame (the homing begins after the kick). |
| Animations 1, 3 and 5 | PASS | A gunslinger's flourish: the shake, the spin, the snap and a ring of power along the floor. |
| Animations 8, effects are pixel art | PASS | The ring, the charges and the arcs are sculpted sparks, crisp, each with the friend's cyan halo. |
| Approval 6 and 10, at the game's size beside the Brawler | PASS | `spellslinger_reload_game.gif`. |
| Approval 7, the whole review, every frame, both views | PASS | `review_reload_front.png`, `review_reload_back.png`. |

**Every rule PASSES for the reload.**

**Not sure of:**
- The spent charges are small (one or two pixels with their halo) and fall in front of his dark coat. They read best as
  they land and die by his feet (frames 24 to 27).
- In the spin, from behind, the far fist is hidden behind his body in many frames: only its wand's arc shows.
- From behind, the snap levels both pistols up and to the right of the picture, where the straw man is: the game's back
  view looks along his facing from over his shoulder.


18 Dec 2026, branch `design/heroes6-moves-spellslinger`. **Second pass, after the dispatcher's word of 10:57:**
- The tap is made again as a revolver's shot.
- The hands are made to the ruling on hands, in all four films.

Films checked: **standing** (78 frames), **the glide** (walking, 30), **running** (14) and **the TAP** (47, two shots, left
then right). The reload, fan, roll, being hit and falling stay out of the folder: one move first.

## Standing, the glide and running: the hands by the ruling, the clipping look on every frame, plain titles (18 Dec, evening)

**In short.** Hands by the ruling A to D: standing **PASS**, the glide **PASS**, running **PASS** (each mended today, below).
The clipping look on every frame, both views, at 8x: 244 frame-views, 488 places, 488 pass. No sketch number or working word
in any title he sees. The tap is unchanged, pixel for pixel. Frames here are counted from 1, as on the `review_*.png` sheets.

### The hands, measured on the films as they are now

How: each fist drawn alone in a colour of its own, every frame, both views; for the size, the wand left out of the picture
(`FIST_TEST=2`, as for the tap); a fist counts as seen whole where it shows at least 55 in 100 of the most it shows in that
view; sizes are the art's own pixels (his face is 7 to 8 across). For what shows past the wand and his body, the same with the
wand in (`FIST_TEST=1`).

| Film | View | Left fist | Right fist |
| --- | --- | --- | --- |
| Standing | facing you | whole in 33 of 78: smallest 4 by 5 (frame 37), biggest 7 by 5 (45); otherwise under the right forearm | whole in 75 of 78: smallest 4 by 5 (1), biggest 7 by 6 (63) |
| Standing | from behind | never whole: behind his body, at most 6 pixels of it show | whole in 24 of 78: smallest 4 by 5 (40), biggest 7 by 7 (58) |
| The glide | facing you | whole in all 30: smallest 4 by 6 (3), biggest 7 by 5 (30) | whole in all 30: smallest 4 by 6 (2), biggest 7 by 5 (16) |
| The glide | from behind | hidden behind him in all 30 | whole in all 30: smallest 4 by 5 (1), biggest 6 by 5 (28) |
| Running | facing you | whole in 9 of 14: smallest 4 by 6 (9), biggest 7 by 5 (11); otherwise part-covered as it swings past his hip | whole in all 14: smallest 4 by 5 (6), biggest 7 by 5 (5) |
| Running | from behind | hidden in 13; in frame 2 one pixel, painted over (B) | whole in all 14: smallest 4 by 5 (5), biggest 6 by 5 (14) |

- **A, how big: PASS, PASS, PASS.** Every whole fist is at least 4 by 5 and none is over 7 or wider than his face.
  End-on fists, not counted for size, by the ruling (a fist seen end-on is as small as it truly looks): the whirl, standing
  facing you frames 31 (5 by 3) and 32 (4 by 4), and from behind frame 45 (4 by 4). By eye at 8x each is **one joined
  block with its lit finger rows, not a ball**.
- **B, part-covered hands: PASS, PASS, PASS.** No piece of a fist under 3 joined pixels, and no fist seen as two or more
  patches, in any frame or view.
- **C, the marks: PASS, PASS, PASS**, by eye at 8x: the lit knuckle or finger rows and the dark crease, the thumb a tone
  lighter, the skin apart from the bone grip, the coat's cuff at the wrist. Standing, frame 1, the right fist is in its own
  shade under the far forearm: its crease and cuff still read.
- **D, the grip in and out: PASS, PASS, PASS.** Where a fist is seen from its side, the grip shows above it and the butt
  below.
- Close-ups: `hands_8x_stand_glide_run.png`, 22 of them, each with the frame, the fist marked beside it, and one PASS line:
  the smallest whole fists, the end-on whirl, the part-covered fists and the frames that were mended.

**What was wrong this morning, and is mended** (the tap's frames are the same as before, pixel for pixel):
1. **Lone flecks of a fist (B).** Standing showed one or two loose pixels of a fist in 35 frame-views (the left fist
   tucked under the right forearm, facing you, and both fists from behind). Every film now has the tap's mend
   (`noLooseFist`): each piece of a fist under 3 joined pixels is painted as what covers the rest. Painted over: standing 72
   pixels in 48 of 156 frame-views, the glide 13 in 7 of 60, running 9 in 6 of 28.
2. **The fist cut in two by the wand (B), and 8 long (A), standing.** From behind, in the whirl and the hold by his hat,
   the bone barrel lay across the right fist and cut it into two or three patches (frames 43, 50, 55, 56, 57, 60). In the
   hold, the fist and its thumb were seen lengthways, 8 pixels long (facing you 57 and 59, from behind 50, 55 and 56). Now
   the fist is rolled round its wand, 15 degrees from the draw through the whirl, then 55 the other way in the hold, where
   the muzzle points at the sky. The wand's own way is not changed. Tried and measured first: rolls from -55 to +65 in the
   hold; this is the only one with no fist over 7, none cut in two and none hidden, in both views.
3. **Too small from behind (A), the glide and running.** From behind, the right fist was seen along its narrow side, 3 by 5
   or 4 by 4 in 7 frames of the glide and 8 of running. Now it is rolled on its wand, its grip turned out: 45 degrees in the
   glide, 60 running. Turning the muzzle out instead (3 amounts tried) did not mend it.

**Not sure of:**
- **The rolls tilt the wand in his fist.** In the glide (45 degrees) and running (60) the grip is turned out, a revolver
  canted. By my eye at 8x from behind, the butt now hangs below the fist as a pistol's grip does. Facing you, little
  changes. Whether a cant that large is "held the natural way" (Movement 11) is for another pair of eyes:
  `hands_8x_stand_glide_run.png`, the glide frames 1 and 6 and running frames 3 and 5 say "was".
- **From behind, in the hold by his hat** (standing frames 50 to 60), what shows of the right fist past the wand is a thin
  hook of 5 to 12 pixels round the wand's base. It passes the measure for B (one joined patch) but reads thin.
- **From behind, the left fist peeks past his body** as a patch of 2 by 2 in some standing frames (frame 33). It passes the
  measure for B (at least 3 joined pixels) but reads as a dot.

### The clipping look, every frame (`clipping_8x_standing.png`, `clipping_8x_glide.png`, `clipping_8x_running.png`)

Every frame, facing you and from behind, at 8x, from the hat's brim to below the holsters. Each is judged in the same two
places as the tap, with the same three questions.

| Film | Frames x views | Places | Pass |
| --- | --- | --- | --- |
| Standing | 78 x 2 | 312 | 312 |
| The glide | 30 x 2 | 120 | 120 |
| Running | 14 x 2 | 56 | 56 |
| **All three** | **244** | **488** | **488** |

- Measured as well, every frame: 0 clips; 0 skin outside face, neck and hands; 0 half, pink, gold or black pixels.
- Looked at twice: **standing, facing you, frames 50 to 60, his raised right arm.** The upper arm lies in front of the
  smock, the elbow toward you, the smock's edge behind it. It is the same as before today's change. From behind, the same
  frames show the smock over that shoulder. Pass.
- The older `clipping_8x.png` (the tap's every frame, and key frames of the other three) is made again from these films.
  Its tap tiles are unchanged; its frames are counted from 0.

### The titles he sees

Every film, game-size film, frame sheet and caption was gone through: standing, the glide, running and the tap.
- The films and game-size films of standing, the glide and running were titled "SPELLSLINGER 25-05: ...". They are now
  "The Spellslinger: standing", "The Spellslinger: the glide" and "The Spellslinger: running", and "The Spellslinger beside
  the Brawler: ..." at the game's size. The standing frame sheet is titled the same way.
- One picture's title carried a commit number: `tap_before_after_forearm.png`. Retitled in plain words; the picture under
  it is not touched.
- The tap's films and sheet already said "The Spellslinger: TAP ...": not remade. Made again from the same frames as a test,
  they came out byte for byte the same.
- Remade, as their titles (and fists) changed: the gifs, game-size gifs and frame sheet of standing, and the gifs and
  game-size gifs of the glide and running; `review_idle.png`, `review_walk.png`, `review_run.png`.

## The smock, third pass (after the second checker failed the yoke at 199a68fd5)

**The four faults of the yoke** (the second checker's, at `review/heroes6-a`, `spellslinger.md`, section "199a68fd5"):
1. From behind, the near arm's round shoulder drawn on the yoke's face.
2. From behind, frames 21 to 37, the yoke a flat pale square between two blue shoulder caps.
3. Bare arm skin through his sleeve.
4. Bare body skin at his belt.

**A. No skin but face, neck and hands.** Under his clothes, his body's own surface is now painted as the cloth over it:
- his arms as his coat's sleeves;
- his trunk as his dark shirt;
- his legs as his trousers.

So no gap between his clothes can show bare skin. Counted over every frame of every film, both views: skin-coloured pixels
outside his head (face, ears, neck) and his hands (wrist, fist, thumb):

| Film | Before (skin painted as skin) | Now |
| --- | --- | --- |
| Tap (47 frames x 2 views) | 384 px, most 11 in a frame | 0 |
| Standing (78 x 2), glide (30 x 2), running (14 x 2) | not counted | 0 |

**B. The smock is the long mantle again** (its first length, `MANTLE_YOKE.on` false: the pale cloth, its cyan hem, runes and
clasp), **worn on his shoulders, with the cloth over each arm riding with it** (`SMOCK` in `spellslinger_idle.ts`):
- Over each upper arm a fold of the same cloth runs from over the top of the shoulder out along the arm, wider than the arm
  and its sleeve. It is joined into the smock and ends across the arm at a cyan hem.
- At rest it lies inside the smock's own fall, so it is not seen.
- When an arm lifts, the cloth over it goes up with it, and the forearm comes out from under its hem.
- It is a piece of its own, so where it lies over the rest of the smock its edge is drawn whole, as a fold line.

**C. Nothing else changed:** body, hat, beard, coat, bone wands, the shot's poses and timing, the forward rest pose.

### The clipping look (`clipping_8x.png`, by eye, 8x)

What was looked at, facing you and from behind:
- every one of the tap's 47 frames;
- standing at frames 0, 10, ..., 70;
- the glide at 0, 4, ..., 28;
- running at 0, 2, ..., 12 and 13.

Each tile runs from the hat's brim to below the holsters, and is judged in two places:
- the shoulders under the smock, the arms where they leave its hem, its hem against chest, back, beard and hat, elbows,
  sleeves, and hands and wands;
- the belt, the coat's front edges and the holsters.

The three questions each time: (1) does anything pass through anything? (2) does the cloth lie on the body and move with the
limb, the limb coming out from under a hem? (3) is there skin inside cloth, cloth on a limb it does not cover, or a stray
corner, patch or square?

| Film | Frames x views | Places | Pass |
| --- | --- | --- | --- |
| Tap | 47 x 2 | 188 | 188 |
| Standing | 8 x 2 | 32 | 32 |
| The glide | 8 x 2 | 32 | 32 |
| Running | 8 x 2 | 32 | 32 |

Two things looked at twice:
- **A pale square by his hand, from behind, tap frames 40 and 41.** Painted again with the smock's parts in flat colours: it
  is not cloth. It is his other bone wand's butt.
- **Single dark pixels on the smock's face, facing you, tap frames 38 and 39.** These were seam dots where the fold over the
  near arm met the rest of the smock, both of one piece. Mended by making the fold a piece of its own: its edge is now a
  whole fold line.

**At the game's own size, from behind, tap frames 21 to 37:** the smock reads as cloth over his shoulders, the shooting arm
coming out from under it. He is plainly the man of the first films.

### Hands (`hands_8x_tap.png`, frames 1, 11, 13, 26, both views)

The fists are as they were, but where the longer smock now hides more of them from behind. Against the first long mantle
(a3794d990), ten from-behind views of his left (far) fist are a pixel smaller or hidden: tap frames 0, 1, 23, 24, 41 to 46,
24 and 41 hidden.

Remade with the new smock:
- the tap: `spellslinger_tap.gif`, `spellslinger_tap_game.gif`, `spellslinger_tap_frames.png`, `review_tap.png`,
  `hands_8x_tap.png`, `clipping_8x.png`;
- standing, the glide and running: their films, game-size films, frame sheets and review sheets;
- new: `smock_before_after_6x.png` (the first long mantle | the yoke | the new smock, tap frames 0, 12, 27, 32, both views).

Measured again on every frame (`spellslinger_review.py`): 0 half, pink, gold or black pixels. The rest line is within 4.3
degrees.

## His word of 18 Dec on the first shot: “His arms are clipping through his smock.  Easy catch you should’ve made”

**What was wrong.** Behind him at the shots (frames 11, 12, 13, 26, 27) and through each kick, the shooting arm's blue sleeve was
drawn across the face of his pale shoulder mantle, out of the middle of the cloth. Facing you, the arm crossed the mantle's
front edge the same way. The mantle was a stiff cone hung from his neck over his upper arms. It did not lift with an arm, so a
lifted arm went through it.

**What I did: the mantle is cut to a short YOKE** (`MANTLE_YOKE` in `spellslinger_idle.ts`: 3.6 below his neck, to the points
of his shoulders). His arms are free below it: a lifted arm comes out from under its edge at the shoulder point and never
crosses its face. I chose the yoke over a mantle that lifts with each arm. A stiff hung cloth over arms that fly up to shoot
would need cloth bent round each arm in every frame, and a yoke reads clean at the game's size. His look is otherwise kept: the
same pale cloth, its cyan hem and runes, its clasp, the bone wands and the forward rest pose.

The long coat: its sleeves are his arms' covering, with the cuff at the wrist. Its front edges, skirts, belt and holsters were
looked at against his arms, hands and wands in every frame (below).

The yoke is drawn by the same `duelist` as the standing, glide and run films. Those films were not remade here (only the tap
is in this job), so their pictures still show the long mantle.

### The clipping look (`clipping_8x.png`, by eye, 8x)

Crops at eight times, facing you and from behind, at frames 1 (rest), 7 (the draw), 11, 12, 13, 26, 27 (the shots), 17 and 32
(the top of each kick) and 41 (the return). Three regions each:
- the shoulders under the yoke, and the arms where they leave it;
- the elbows against the coat, and the hands and wands against the coat, hat and beard;
- the coat's front edges at his legs, and the holsters.

Under each crop, the three questions: (1) does anything pass through anything? (2) does the cloth follow the body and the limb
come out of a real opening or from under a hem? (3) is any sleeve or skin inside cloth, any cloth on a limb it does not cover,
any stray corner?

| Region | Places (10 frames × 2 views) | Pass |
| --- | --- | --- |
| Shoulders under the yoke; arms where they leave it | 20 | 20 |
| Elbows against the coat; hands and wands against coat, hat, beard | 20 | 20 |
| Coat front edges at his legs; the holsters | 20 | 20 |

Then all 47 frames, both views, at 3x (`review_tap.png`), for the same three questions: I went through every one and found no
arm, hand or wand through the yoke, the coat, the hat or the beard.

Measured again on every frame: 0 half, pink, gold or black pixels; no piece of a hand under 3 joined pixels (45 loose pixels
painted over); the rest line within 4.3 degrees.

Remade: `spellslinger_tap.gif`, `spellslinger_tap_game.gif`, `spellslinger_tap_frames.png`, `review_tap.png`,
`hands_8x_tap.png` (both fists, frames 1, 11, 13 and 26, both views, 8x) and `clipping_8x.png` (new).

## The tap, a revolver's shot (`tap3At`)

- **READY:** the wands low at his hips.
- **WIND-UP, the draw** (frames 1 to 10, 0.333 s):
  - His weight sinks 2.6 units and his chest turns side-on, 44 degrees, behind the wand.
  - The coat swings the other way.
  - The hand stays at the hip for the first four tenths of the draw, then snaps up to the level, aimed at the straw man's
    chest.
  - From halfway, cyan is drawn in to the tip (the tell).
- **STRIKE** (frame 11): the flash at the tip, a ring of runes, the spell-bullet away. It crosses to the straw man in two
  frames and bursts on his chest in rays.
- **FOLLOW-THROUGH, the recoil** (frames 11 to 20, 0.32 s):
  - The wand kicks up and back in two frames, the elbow thrown open, the wrist at its full 62 degrees.
  - He rocks back; his heel is driven down 0.9 units more.
  - The hat's brim is jolted up and the coat is flung back and up.
  - Cyan smoke curls off the tip, and the straw man rocks.
- **RECOVER:** rolled down to the hip while the right hand is already drawing (from frame 16). The right shot strikes at
  frame 26 and is home at the end.
- Nothing is wound up over his head; no wand or arm passes across his face.

## The hands (the ruling of 18 Dec, Movement 10)

`gunHand` in `../spellslinger_idle.ts`:
- **The fist:** a block shaped round the wand's grip, as a hand holds a revolver: the fingers down the grip, the knuckles to
  the front. It is 6.4 by 6 by 6 units, about twice life.
- **The front face:** lit in finger rows with dark lines between.
- **The knuckle row:** lit along the top front edge, with a dark crease behind it.
- **The thumb:** along the top of the grip, a tone lighter, on the side toward his middle.
- **The wrist:** the coat's cuff round it, wider than the wrist, so the hand is seen to narrow in.
- **The grip:** lengthened, so that it stands out of the fist above (under the cylinder) and below (the butt).

Close-ups at eight times, both hands and both views: `hands_8x_tap.png` (tap frames 1, 11, 13, 26) and
`hands_8x_stand_glide_run.png`.

(A record of the first measure, before the near-cube fist, in game pixels. It does not describe the films now: see "Standing,
the glide and running: the hands by the ruling" at the top.)

| Film | View | Left fist | Right fist |
| --- | --- | --- | --- |
| Glide | facing you | 3.5-4.5 by 6.5-7; under 4 in frames 5, 6 | 4.5-5 by 6.5-7 |
| Glide | from behind | hidden behind him | 4-4.5 by 5-6 |
| Running | facing you | 3-5 by 6.5-7; under 4 in frames 1, 2, 14 | 4-4.5 by 6.5-7 |
| Running | from behind | hidden in 9 frames, part-hidden in 5 | 4-5 by 5.5-6 |
| Tap | facing you | under 4 in 9 frames (8, 26, 28-31, 38-40, his own right arm before it) | under 4 in 7 frames (5, 7, 9-11, 15, 17) |
| Tap | from behind | hidden in 21, under 4 in 13 (behind his body, side-on) | under 4 in 12 |
| Standing | facing you | under 4 in 47 frames | under 4 in 7 |
| Standing | from behind | under 4 in all 63 seen | under 4 in 47 |

Most of the frames under 4 are where one of his own arms, his body or his hat is in front of part of the fist.
Standing has the arms crossed, a pose the dispatcher said to leave as it is.

## The tap's hands, by A to D (the ruling made clearer, 18 Dec, 11:18 and 11:37)

All sizes here are in the art's own pixels, as the checkers count them; his face is 7 to 8 of them across.

- **A, how big.** The fist is now near a cube: half-sizes 1.45 along the grip, 1.75 front to back and 1.8 across. Before,
  it was 3.2, 3.0 and 3.0, long and flat: broadside to the eye it was 13 to 14 across, bigger than his face, a mitt. Now no
  turn of the wrist shows it much thinner or wider.
  - Measured on every frame of the tap, both views. Each fist is drawn alone in a colour of its own, and the wand is left out
    of the picture for the count (`FIST_TEST=2`, ruling B: where the wand covers part of the fist, size is not counted).
  - A fist counts as seen whole where it shows at least 55 in 100 of the most it shows in that view (scratch script
    `rawm.py`).
  - Smallest whole fists (after the mend for B below):
    - right, facing you: 4 by 6 (frame 2);
    - left, from behind: 4 by 5 (frame 22).
  - Biggest whole fists:
    - left, facing you: 6 by 7 (frame 6);
    - right, facing you: 6 by 7 (frame 4);
    - left, from behind: 7 by 5 (frame 15);
    - right, from behind: 5 by 7 (frame 4).
  - None is over 7, and none is wider than his face.
  - One frame is under 4 by 5: the left fist facing you at frame 16, 4 by 4. It is pointed away from the eye in the kick,
    and its own cuff covers its back half, so ruling B applies.
- **B, part-covered hands: PASS.** The dispatcher's measure: where something covers part of a fist, what shows is nothing or
  one joined patch of at least 3 pixels. Counted: 0 frames with a piece of a hand (fist and thumb) under 3 joined pixels, in
  every frame and both views.
  - The second checker's fault at 3db131d47: facing you, frames 4 to 9 and 17 to 18, the wands at his hips pointed at us,
    covered the fists and left loose skin pixels. Mended in three parts:
    - at the hips the muzzles point out to his sides and a little down, not at the eye;
    - from the first frame of each draw the wrist starts to turn the muzzle toward the straw man, so that it never passes
      end-on to the eye (this mended frame 20);
    - each frame of the tap is drawn a second time with each hand in a colour of its own (`noLooseFist`). Any piece of a
      hand under 3 joined pixels (a sliver beside the grip, a lone crease pixel) is then painted as what lies next to it and
      covers the rest: the wand, the cuff or the coat.
  - 28 pixels in 22 of the 94 frame-views were painted over. The rest of each hand is untouched: the fists' size, marks,
    timing and the films' words are as they were.
  - Before and after at eight times: `hands_8x_tap_loose_mended.png` (facing you 5, 7, 8, 18; from behind 17, 28).
- **C, the marks**, at eight times (`hands_8x_tap.png`, frames 2, 5, 10, 12, 13, 15, 16, 19, 22, 26, 30 and 41, each with
  both hands, the numbers being the fist alone):
  - the lit knuckle row, or the lit finger rows on its front, and the dark crease;
  - the thumb a tone lighter along the top;
  - skin plainly apart from the black grip and the bone barrel;
  - the coat's cuff at the wrist.
- **D, the grip in and out.** The wand's cylinder is moved up off the fist, so that the fist is not buried under it.
  Where the fist is seen from its side, the black grip shows above it and the butt below; where it points at us or away,
  the fist hides the grip.
- Everything else as at 48d8c54d: the films' words, no clips (measured), the feet still, the wrist at most 62 degrees.

## Standing, the glide and running: their hands by A to D

Measured again on the films as they are now, and mended: see "Standing, the glide and running: the hands by the ruling" at
the top. Standing PASS, the glide PASS, running PASS. (This morning's verdicts here, standing FAIL in 7 frames of the whirl,
were of 4 by 4 fists seen end-on; by the ruling on end-on fists, size is not counted there.)

## How it was checked

- **Looked at, every frame, from in front and from behind**, three times the game's size: `review_idle.png`,
  `review_walk.png`, `review_run.png` and `review_tap.png` (made by `../spellslinger_review.py`). Close-ups at five times
  of anything doubtful; the films at the game's size beside the Brawler (`*_game.gif`) for the phone's size.
- **Measured, every frame** (`limitsOf`, `clipsOf` and `gripOf` in `../spellslinger_idle.ts`, and the review script):
  - bones: each arm and leg bone's length against its length at rest;
  - elbows and knees: how far each bends, and whether a knee ever bends backward;
  - wrists: how far each wand turns off its forearm;
  - clipping: the wands against his trunk in its coat, his legs, the coat's tails, his head and his hat's brim; his
    forearms against his trunk and against each other;
  - feet: the most a foot slides while it is down;
  - pixels: half pixels (neither whole nor empty, but the edge of light), pink or gold pixels, and black pixels.
- The figure "from behind" is the same figure turned 90 degrees, as the Brawler's is (`TURN` in `src/art/brawler_art.ts`).
  `turntable_stand_glide.png` shows it turned 0, 23, 45, 68 and 90 degrees: one figure, the same pose.

## The table

| Rule | Standing | Glide | Running | Tap | How checked |
| --- | --- | --- | --- | --- | --- |
| Pixels 1, crisp, no half pixels | PASS | PASS | PASS | PASS | Measured, every frame: 0 half pixels, front and back. |
| Pixels 4, light from the upper left, three tones | PASS | PASS | PASS | PASS | Looked at every frame. |
| Pixels 5, no black outlines; indigo seam; one-pixel cyan edge | PASS | PASS | PASS | PASS | Measured: 0 black pixels. Looked at: the cyan edge all round, every frame. |
| Pixels 7, a soft shadow under him | PASS | PASS | PASS | PASS | Looked at every frame. (The straw man he shoots at has none: he is a prop for the film, not the hero.) |
| Colour 3 and pillar 4, only cyan glows | PASS | PASS | PASS | PASS | Measured, every frame: 0 pink or gold pixels. Every light is cyan. |
| Heroes 1, a body of his own; head a third bigger | PASS | PASS | PASS | PASS | Looked at, and beside the Brawler at the game's size. |
| Heroes 2, bold shapes | PASS | PASS | PASS | PASS | Looked at. |
| Heroes 5, cloth moves and settles | PASS | PASS | PASS | PASS | Looked at: the coat's tails sway with the step, stream in the run, are thrown forward by the shot and flung back by the kick. |
| Heroes 6, clean bodies | PASS | PASS | PASS (mended) | PASS (re-judged by eye, 18 Dec, after his word on the smock: the mantle cut as a yoke; see the clipping look) | Measured, every frame: 0 clips. Looked at. Mended: running, from behind, frames 6 to 8, the arm that swung back lay along the coat and did not read (the second checker's fault 3); it now swings back past his hip, clear of the coat. |
| Heroes 7, truly turned | PASS | PASS | PASS | PASS | The second checker's faults 1 and 2, answered below: `turntable_stand_glide.png`. |
| Movement 1, weight | not an attack | PASS | PASS | PASS | Looked at. The tap: he sinks 2.6 units and turns side-on 44 degrees on the draw; the recoil rocks him back and drives his heel down. |
| Movement 3, wind-up and follow-through | not an attack | not an attack | not an attack | PASS | Looked at: the draw is frames 1 to 10, the strike 11, the recoil 11 to 20 and home 20 to 30 (the left shot); the right shot draws from 16, strikes at 26 and is home at 47. |
| Movement 4, loose things follow and settle | PASS | PASS | PASS | PASS | Looked at. |
| Movement 5, slick, nothing jumps (in a film and where it loops) | PASS | PASS | PASS | PASS | Looked at every frame and where each loops. The tap's strike is one frame, as Movement 9 asks. |
| Movement 6, alive when still | PASS | not still | not still | not still | Looked at: he breathes, shifts his weight, whirls a wand and blows the smoke off it. |
| Movement 8, feet grip the floor | PASS | PASS | PASS | PASS | Measured: the most a foot slides while down is 0.023 units standing, 0.042 gliding, 0 running, 0 in the tap (a unit is about a pixel). |
| Movement 9, big wind-up, lightning strike | not an attack | not an attack | not an attack | PASS | The draw takes 0.333 s, big in the body. The strike is one frame (the flash). The recoil takes 0.32 s, with the kick itself in two frames. |
| Movement 10, bones never stretch | PASS | PASS | PASS | PASS | Measured, every frame: 0 stretch in any arm or leg bone. |
| Movement 10, joints bend the real way within real angles | PASS | PASS | PASS | PASS | Measured, every frame: elbows bend 19 to 124 degrees, knees 23 to 112; no knee ever bends backward. |
| Movement 10, the wand fixed in the fist, turning only at the wrist | PASS | PASS | PASS | PASS | The fist is shaped round the wand's grip and is one piece with it, turned only at the wrist, capped at 62 degrees off the forearm. Measured at most: 56 standing, 44 gliding, 55 running, 62 in the tap (at the cap, the kick's top). See the note on wrists. |
| Movement 10, a hand to the ruling of 18 Dec (as made clearer at 11:18 and 11:37) | PASS (mended) | PASS (mended) | PASS (mended) | PASS | All four films have the near-cube fist. Standing, the glide and running measured and looked at on every frame, both views: see the top section. The tap's: see "The tap's hands, by A to D". |
| Animations 1, as big, wild, kinetic and weighty as it will go | not an attack | not an attack | not an attack | PASS | Looked at critically. The power is in the body (sink, side-on turn, the recoil's rock and heel), in the coat and hat jolted, and in the tell, the flash, the bolt with speed lines, the burst in rays, the smoke and the rocked straw man. None of it comes from an arm wound over his head. |
| Animations 3, wild in his own way | PASS | PASS | PASS | PASS | Looked at: a gunslinger's dance; the shot thrown like a boxer's cross. |
| Animations 5, power you can see | PASS | PASS | PASS | PASS | Looked at: the wands' cyan runes, streams behind the muzzles as he runs, the flash and the bolt. |
| Animations 8, effects are pixel art | PASS | PASS | PASS | PASS | The sparks are sculpted and lit like the rest, crisp. Each has a soft cyan halo under it, as the game's friend's glow is (`AURA`). |
| Approval 6, looked at as a phone shows it | PASS | PASS | PASS | PASS | Looked at the `_game` films, at the game's size beside the Brawler. |
| Approval 7, the whole review, every frame, front and back | PASS | PASS | PASS | PASS | The four `review_*.png` sheets. |
| Approval 9, real shapes | PASS | PASS | PASS | PASS | Looked at. The straw man and the bursts are shaped as the things they are: no plain balls (the first burst on the straw man read as a ball, and was mended to a point and rays). |
| Approval 10, beside the Brawler at the game's size | PASS | PASS | PASS | PASS | The `_game` films. |
| Approval 11, a real action, real target, named key poses, limits measured, looked at critically | n/a | n/a | n/a | PASS | The tap: a revolver's draw and shot, the target the straw man's chest. The key poses are READY, DRAW, STRIKE, RECOIL and RECOVER (`tap3At`), and the limits are as above. Looked at large and at the game's size. Mended on the way: the two fists bunched before his chest in the right shot (now turned side-on, 44 degrees), and a kick that came up by his face (now kicked out and back). |

**Every film: every rule PASSES.** (The hands of standing, the glide and running, which failed here this morning, are measured and mended: see the top section.)

## The second checker's faults (`review/heroes6-a`, `docs/mockups/heroes6_review/spellslinger.md`, at 4bbfe743a)

1. **Standing: facing you and from behind not the same pose (Heroes 7). Not a fault, I believe.** "From behind" is the same
   figure turned 90 degrees, as the Brawler's back view is. It shows him from his right side and behind, not straight from
   behind.
   - The near wand held up past his far shoulder in the cross stands by his hat seen from that side.
   - The far wand lies behind his chest.
   - `turntable_stand_glide.png` turns him round step by step: the same wand stays in the same fist all the way.
2. **Glide and run: the leading wand changes hands between the views (Heroes 7). Not a fault, I believe, for the same
   reason.** The left fist leads, out before him, in both views.
   - From 90 degrees it is seen past his chest on the far side; the right fist is at his hip, hidden behind his coat.
   - The turntable's second row shows it turning.
3. **Running, from behind, frames 6 and 7: a hand on the coat with no arm (Heroes 6). A fault, mended.** The fist swung
   back to his hip, its sleeve lying along the coat in the coat's own colour, so the arm did not read. Now the fist swings
   back past his hip as a runner's does, and the sleeve shows clear of the coat.
   - Every frame is looked at again in `review_run.png`.
   - Measured again: 0 clips, and the feet still do not slide.

Seen by the checker and not counted: his coat's hem carries pale cyan highlights, so he reads brighter than the Brawler.
Left as it is: cyan is the friend's colour, and the highlights are the edge of light and the coat's runes.

## Notes for another pair of eyes

- **Wrists.** Each wand is capped at 62 degrees off its forearm. The measure splits each turn into two parts, along the
  fist's two cross axes. One part reaches 56 degrees standing and 50 running. I could not settle which axis is the wrist's
  bend up and down (it may go to about 70) and which its bend to the side (only to about 20 to 30). If the 56 is to the side,
  it is more than a real wrist does. A close look at the fists of standing frames 1 to 28 is asked for.
- **The second checker's faults 5, 6 and 7.**
  - Fault 5, the hands: remade; now PASS in all four films (the top section, and "The tap's hands, by A to D").
  - Faults 6 and 7, from behind his wands do not read in the films he has called good: left as they are, at the
    dispatcher's word, for when his eight sides are drawn.

## His two changes of 18 Dec, 12:42 ("Close, small changes")

1. **"Wands should look like bone": done.** Both wands are now plainly bone (`BONE_WAND`):
   - pale ivory all through, three tones lit from the upper left, no grey steel;
   - the grip a knuckle-joint of the same bone, with a knuckle knob at its butt and a smaller knuckle part-way along;
   - longer and thicker, about 2 pixels thick and about 10 beyond the fist;
   - the cyan only at the tip and in the shot.
   By my own eye at the game size: **YES, they read as bone**, from in front and from behind
   (`tap_before_after_bone_forward.png`).
2. **"His right hand pistol sticks out to the side instead of forward at the beginning and end": done.** At rest, both wands
   are levelled forward at the straw man, a little low. Wherever a wand is levelled in the tap, it is levelled at the straw
   man's chest: the aim is worked out from the hand to the straw man in every frame. By my own eye at the game size:
   **YES, at the start and the end his right wand points forward at the straw man, in both views.**
   - The standing film has the same pose, its right wand out to the side: left for later, as asked; not remade now.

**Checks again, every frame, both views:** crisp pixels (0 half), 0 pink or gold, 0 black, no clips, the feet still. No piece
of a hand under 3 joined pixels: 15 loose pixels in 11 frame-views were painted as what covers them, by `noLooseFist`.

**One FAIL, ruling A (answered below by the ruling on end-on fists: size is not counted there):** from behind, the right fist at rest is now seen end-on, as its wand points forward and away. In 8
frames (12, 18, 19, 20, 25, 38, 43, 44) it is 4 by 4 or 4 by 3, short of 4 by 5. Pointing the wand lower (30 degrees below
the line to the straw man) leaves 3 such frames; it was not done, because his ask was forward at the straw man. It is left
for the dispatcher.

## His word of 18 Dec, 12:51 (by an earlier note 13:15, wrong): “I think you put things at weird angles so that the player will be able to see them clearly but it's not natural.”

- **Mended:** at rest (the first and last frames, and the frames easing into and out of them), both arms now hold their wands
  as a real man holds a pistol ready:
  - the upper arm hangs by his side and the elbow is bent;
  - the forearm and the wand are one straight line at the straw man's chest, with the wrist straight (`restH`; the wand at
    rest runs on along the forearm).
  - Before, the arm went out to the side and the wrist was cocked 30 to 50 degrees to turn the wand onto the target.
- **The line test, measured:** elbow to fist runs on along the wand to the straw man's chest within 4.3 degrees, both arms, in
  frames 1 and 45 to 47. In frames 2 and 3 the left draw has begun and his body turns, so the right wand is carried with it,
  still along its forearm, not yet levelled.
- **The ruling on end-on fists:** a fist seen end-on is as small as it truly looks; size is not counted there. Counted again:
  no piece of a hand under 3 joined pixels (40 loose pixels painted as what covers them). No half, pink, gold or black pixels;
  the feet still.
- **NATURAL** (everything held, carried and aimed as a real man would; nothing turned to the camera to be seen), judged by my
  own eye in both views at the game's size and at x4: **PASS.** The far wand and fist are covered where his body covers them.
- Before and after of the first frame, both views, at the game's size and at x4: `tap_before_after_forearm.png`.
- Not touched: the standing film; and in the tap, the draw, the shot, the kick, the bolt and the bone wands.
