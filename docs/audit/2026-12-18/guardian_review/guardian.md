THE GUARDIAN FAILS at 24c5ab1b4: 5 faults

## 24c5ab1b4 (the two mends: the swing's coil, the dropped club)

How I looked, on my own crops only (the maker's clipping_8x.png and its table not relied on): every frame cut straight out of
the game's own baked sheets at 24c5ab1b4 (`godot/assets/monsters/guardian4.json` and its three PNGs, at the art's full detail,
two pixels to a game pixel), each painted side alone, set on its floor point; the same cut from 1d107baf7 to set beside it.
Close-ups at four times the art (eight times the game) are in crops_24c5/. Sides: toward R, away R, toward L, away L (the
maker's order).

What changed, measured pixel by pixel against 1d107baf7: the swing, frames 2 to 19 in all four sides, and the death, frames 4 to
22 in all four sides. Nothing else (stand, walk, slam, charge wind, charge, charge stop: 0 pixels). Note: the maker says nothing
changed from the swing's frame 18 on; frames 18 and 19 (the strike) did change, in every side (1172 to 3881 px).

Looked at, at eight times: every swing frame 2 to 19 in all four sides (crops_24c5/sw8_<side>_<row><half>.png, side 0 to 3 as
above), and every death frame 1 to 22 in all four sides at four times (die_<side>_*.png). The films and the hands sheet, below.

### My two faults of 1d107baf7

1. **The club's head on the spiked plate, the swing's wind-up: MENDED.** In all four sides, every frame 2 to 17, the club's head
   is clear of the plate on his left shoulder (away R: the plate stands alone at the top left of him, sw8_1_*.png).
2. **The club lying along his back after the death: MENDED.** In all four sides, from frame 9 to 22, the club lies on the floor
   apart from his body, with floor between (die_0_20, die_1_21, die_2_20, die_3_21.png).

### The clipping look on the two remade moves

| Place | Toward R | Away R | Toward L | Away L |
| --- | --- | --- | --- | --- |
| Club against the plate (swing 2 to 17) | PASS | PASS | PASS | PASS |
| Club against head, back, shoulders (swing 2 to 17) | PASS | **FAIL** (fault 1) | **FAIL** (fault 2) | PASS |
| Club against head, the strike (swing 18, 19) | **FAIL** (fault 3), frame 18 | PASS | PASS | PASS |
| Fists on the haft (swing 2 to 17) | PASS: the right fist round the haft | not seen: under the club's head | PASS, but on his crown (fault 2) | PASS |
| Kilt and belt in the death | PASS | PASS | PASS | PASS |
| The hand letting go (death 4 to 8) | PASS | PASS | not seen (5 to 7), see fault 5 | PASS |
| Dropped club against body and floor (death 9 to 22) | PASS | PASS | PASS | PASS |
| The landing's dust (death 10 on) | PASS: at the club's butt | **FAIL** (fault 4) | none shown | **FAIL** (fault 4) |
| The club's fall (death 8 to 9) | **FAIL** (fault 5) | **FAIL** (fault 5) | **FAIL** (fault 5) | **FAIL** (fault 5) |

### The faults (all five new, made by the mends)

1. **From away facing right, the swing's wind-up (frames 5 to 17): the club reads as a round shield on his back, not as a club
   held back** (question 1, a thing lying on him; and the owner's standing word for big, weighty moves). The club points straight
   at the eye, so all that shows is its head, an end-on disc with its spikes, laid wholly inside the outline of his back and
   upper arm. No haft and no fist are seen; the forearm's iron comes out from under it (sw8_1_01, sw8_1_10, sw8_1_11,
   sw8_1_20.png; awayR_sw9.png and awayR_sw17.png, old on the left). From this side there is no wind-up to see. I judged the
   maker's caveat ("held behind him, nearer the eye") myself: it does not read as held. In frames 2 to 4 the haft and its band
   still run to his fist at the shoulder, and it reads as held (sw8_1_00.png).
2. **From toward you facing left, the swing's wind-up (frames 5 to 17): the club stands straight up out of the top of his
   head.** From frame 11 the right fist sits on his crown and the haft rises from it, so it reads as a club planted on his head
   (question 1). From this side the coil reads as a lift overhead, not a roundhouse drawn back (sw8_2_01.png, sw8_2_11.png,
   sw8_2_21.png).
3. **From toward you facing right, the strike's frame 18: the club's head, end-on, lies over his face**, covering his eye and
   cheek inside the outline of his head (question 1; towardR_sw18.png, old on the left, where it sat on top of his head). One
   frame at the strike, but it is changed by this mend.
4. **The death: the dust of the club's landing is left where the club used to land.** From away facing right, from frame 10,
   the dust rises at his right foot, well away from the new club (about 20 game pixels from its butt). From away facing left it
   rises on the bare floor between him and the club, nearer where the old club lay. From toward you facing right it is at the
   club's butt, as it should be (die11_all.png: each side old then new, frame 11; die_1_10.png, die_3_10.png). The sides
   disagree, and in two of them dust rises where nothing fell (question 3, a stray mark).
5. **The death: the club's fall does not read as a fall.** In every side it goes from his hand to lying on the floor in one
   frame (8 to 9, a twentieth of a second at the death's 20 a second), with nothing in the air between. From toward you facing
   left it is not seen at all from 5 to 7, peeks out behind the plate at 8, and lies on the floor well off to his right at 9
   (die_2_01.png, die_2_10.png). From toward you facing right it is held out level at his chest (5 to 8), then lies flat on the
   floor (die_0_01.png, die_0_10.png). Doubtful, so counted.

### The rest

- **Does the new coil still read as a big, heavy roundhouse wind-up?** From toward you facing right and from away facing left,
  YES: the club drawn far back and up behind his right shoulder, the fist round its haft (sw8_0_*.png, sw8_3_*.png). From away
  facing right and toward you facing left, NO: faults 1 and 2.
- **Is the target still dead ahead?** YES, as far as the swing goes: from frame 20 on nothing changed, and at the strike (19)
  the club is out before him in every side (sw18_others.png shows 18; the sheets 19).
- **The swing's wind-up, in one line, as the dispatcher asked (it goes back to its maker):** I see the same as the dispatcher:
  from away facing right a spiked disc in the middle of his back with no haft, and from toward you facing left a club standing
  bolt upright (my faults 1 and 2).
- **The other moves, by eye, every frame, all four sides** (stand 15, walk 12, slam 35, charge wind 28, charge 6, charge stop
  31; crops_24c5/all_<list>.png, the frames the film is made from, at the art's own size): unchanged since 1d107baf7 (0 px).
  The four sides agree in every list: the slam lifts the club overhead, brings it down before him onto the floor with its
  burst, and comes back the same in each side. The walk and the charge step evenly. The charge wind settles low, kicking dust,
  in each side. No frame jumps by eye, and nothing is through anything at this size. (These are the same frames I looked at in
  part, at eight times, at 1d107baf7.) From away facing right, the club carried in these lists shows end-on too, as a disc on
  his back with its band. It was that way at 1d107baf7 and I passed it then as a club carried over the shoulder. I note it here
  for the coil's redraw; it is not counted.
- **film_moves_big.gif** (369 frames, four sides at 3x): gone through by the frames it is made from. I matched every list's
  frames side by side and measured each step from frame to frame, in all four sides, and each loop's last frame against its
  first. Stand and walk loop without a pop (stand, the last frame to the first: 121 to 249 px against a median step of 432 to
  645; walk: about one step). The swing ends where it began (0 px). No step stands out in any list but the charge stop's,
  where his held poses change at a rush, as made. The sides disagree only in faults 1, 2 and 4. Not done: the gif
  watched at its own speed. It was judged from its frames.
- **film_game.gif**: at the phone's size he reads at a glance: a big red brute with his dark plate and club, well over the
  hero's size (two frames looked at, 41 and 151, and the film run through by its frames).
- **hands_8x.png (Movement 10)**: where a fist is seen, it is a real fist round the haft, with its knuckles and fingers: stand 1
  (every side's right fist), the slam 15 (all eight cells), charge wind 21 (the right fists). Where a cell shows no fist (stand 1
  toward R left fist; swing 13 away R right fist, under the club's head, fault 1; swing 13 away L right fist; swing 19 away L
  both; slam 26 away R both), nothing shows, which passes by ruling B. PASS.

THE GUARDIAN FAILS at 1d107baf7: 2 faults

# The Guardian (the red troll champion redrawn): the second check (review/heroes6-a)

Branch fix/guardian-redraw at 1d107baf7 (both switches, GUARDIAN_REDRAW and KILT_MEND, OFF); its pictures in
docs/audit/2026-12-18/guardian/. Judged against docs/art/RULEBOOK.md (main), the clipping look first, on my own crops: each frame
cut from the maker's three-times sheets, brought back to the game's pixels, and blown up eight times; each painted side alone
(from toward you facing right, from away facing right, from toward you facing left, from away facing left).

What I looked at, and what I did not:
- Every frame of every list on the maker's sheets, small (stand 15, walk 12, slam 35, swing 35, charge wind 28, charge 6, charge
  stop 31, die 22; four sides each).
- At eight times, on my own crops (saved in crops/): stand 1 and 8; walk 1, 4, 7, 10; the slam 1, 10, 16, 22, 25, 26, 28, 33;
  the swing 1, 8, 14, 17, 18, 19, 21, 30; the charge wind 1, 10, 20, 28; the charge 1, 3, 5; the charge stop 1, 8, 16, 28; the
  death 1, 6, 12, 18, 22; all four sides. Not every frame of each strike at eight times: between those frames I looked only at
  the small sheets.
- The kilt mend on the green troll and his leader (kilt_before_after.png, from behind, standing and walking).
- The maker's hands sheet (hands_8x.png).
- NOT DONE: the two films frame by frame (film_switch_on.gif, film_switch_off.gif). Not judged here.

## The clipping look

| Place | Result | Sides and frames |
| --- | --- | --- |
| Belt and kilt tongues against rump, thighs, knees | PASS | All four sides, stand, walk, slam, swing, charge: the belt on his hips, the tongues hanging outside him; from behind they cover his rump (the mend). |
| Spiked shoulder plate against arm, neck and head | PASS but for fault 1 | On his left shoulder in all four sides; clear of his head. |
| Club and its bands against head, back, shoulder, arms (carry and swing) | **FAIL** (fault 1) | From away facing right, the swing's wind-up. Elsewhere the club lies on his right shoulder or is held clear: toward you facing right the fist holds it before his face at the shoulder; from away facing left the fist grips it at his neck. |
| Forearm irons against his arms | PASS | Banded round the forearm, all four sides. |
| Tusks against his face | PASS | From toward you, both sides. |
| Arms against his trunk | PASS (looked) | In the swing's twist the left shoulder comes before his chest, as a twist brings it. |
| The death: everything against the floor and each other | **FAIL** (fault 2) | From toward you facing left. |
| Kilt mend, green troll and pack leader, from behind | PASS | The tongues hang right round the rump in stand and walk, where today's two flaps left it bare. |

## The faults

1. **From away facing right, the swing's wind-up (looked at frames 8 to 14): the club's head lies right on the spiked plate of
   his left shoulder**, the spikes running in under it, club and plate in one place (Heroes 6 / Monsters, clean bodies; question
   1). Doubtful, so counted. Close-up: crops/swing_doubts_x8.png (the first two figures).
2. **From toward you facing left, the death's last frames (18 to 22): his club ends lying along his back**, from his rump up over
   him, with no hand on it, where from the other three sides it drops to the floor beside him (question 3: a thing lying on a body
   that does not hold it; and the four sides do not show the same fall, Monsters 9). Doubtful, so counted. Close-up:
   crops/die_keyframes_x8_view.png (third row, last two figures).

## The other rules (looked at on the sheets and my crops)

- Monsters 9, four real paintings: PASS. The plate on his left shoulder and the club in his right hand on all four sides; no side
  a mirror of another (but the fall, fault 2).
- Monsters 6, glows pink to gold only: PASS. The club's bands burn pink to gold; nothing cyan. The strike smears are white, not
  a glow.
- Monsters 3, 4, 5: PASS. A third bigger than the green troll; wind-ups held (the slam's club overhead, the swing's coil); the
  club rests on his shoulder at a stand and a walk.
- Pixels 1, 4, 5, 7: PASS (looked; the edge his side's pink).
- Movement 1, 3, 9: PASS. The slam: club raised and held, then down in front of him with a smear along its path and a burst on
  the floor; the swing: coiled, one smeared frame, follow-through; the charge: wind, burst, skid.
- Movement 10, fists on the club: PASS (the maker's sheet: fists with finger rows round the grip). The sheet's cells are not
  labelled, so which frame each is could not be told; sampled.
- Movement 11, held the natural way: PASS (looked): the club carried on his shoulder, swung and slammed ahead of him in each side.
- Hits and deaths, Animations 1, 3, 5, 8: PASS on the sheets (but fault 2).
- How art is made 6, 7, 9, 10, 11: the films not gone through frame by frame (above), so 6 and 7 are NOT JUDGED here.
