# The Gladiator: the art rulebook's checks, by his maker

## Down from the salute, f34 and f35 (18 Dec 2026, the dispatcher's note of 23:07 UTC)

**STANDING F34-F37: from behind the blade never lies over his helmet and the arm never over his upper back, f30-f38: YES;
f37 from in front, the end-on fist and blade one fist with the blade's tip, no checker: YES; other frames with the same
checker: 0 found, 0 mended; all other frames pixel for pixel as b47618b33: YES; the clipping look on the changed frames: 14
places, 14 pass.**

- THE FAULT: from behind, at f34 and f35, the blade lay back across his helmet and crest (leaning 41 and 18 degrees back,
  tip to the left), and the forearm sat over his upper back: an arm bent behind his head.
- THE MEND (`WRIST_ADD` in gladiator_moves.ts, the stance only): at f34 the wrist rolls 40 degrees more and cocks 40 more;
  at f35 it rolls 20 more and cocks 40 more. Nothing else changes.
- THE BLADE'S LEAN ON THE SCREEN, degrees from upright, + = tip to the right (forward, from behind):
  - from behind: f33 -8, f34 +7 (was -41), f35 +4 (was -18), f36 +8;
  - from in front: f33 +1, f34 +12, f35 +3, f36 +15;
  - its root from behind goes straight down his right side: (130,102), (130,109), (128,119), (127,129).
- LOOKED AT 8x, each frame alone, f30-f38 both views (`standing_f30-f38_down_from_salute.png`, back above, front below):
  - from behind: the sword upright at the right of his helmet at f33, then upright at his right with the fist coming down
    before his shoulder (f34), then his chest (f35), then by his hip (f36). It is never across the helmet, and the forearm
    is never over the middle of his back.
  - from in front: the sword upright before his right shoulder, coming down to his chest. No wing.
  - f37 from in front is the end-on fist as before: one fist with the blade's tip, no checker.
- SMOOTHNESS, the most any part moves frame to frame f33-f36: hand 7.35, elbow 9.84, blade tip 9.95. The stance's checks
  are unchanged.
- CLIPPING, at 8x (`clipping_f34_f35_8x.png`): f34 and f35, both views, 13 places and the sword fist (14 places): 56 crops,
  all pass.
- COMPARED with b47618b33, every frame, both views, every pixel's colour and alpha:
  - changed: the stance's f34 and f35 both views, and f37 from in front (the commit before);
  - everything else in the stance, the run, the tap and the hold is the same.
- REMADE: the standing film, its game-size film, and the standing every-frame sheets f0-44 (f45-89 unchanged).

## The end-on fist at f37 (18 Dec 2026, the dispatcher's note of 23:04 UTC)

**STANDING F37: the end-on fist and blade draw as one fist with the blade's tip, no checker: YES; other frames with the same
checker: 0 found, 0 mended; all other frames pixel for pixel as b47618b33: YES; the clipping look on the changed frames: 14
places, 14 pass.**

- THE CAUSE: at f37 from in front the blade points at the eye (10.5 degrees off it). The hilt's own parts (blade, guard, grip
  and pommel) and the fist round them then lie at one depth, and were drawn interleaved pixel by pixel: a checkered patch.
- THE MEND (`endOnFist` in gladiator_moves.ts, used wherever the blade is within 15 degrees of the eye):
  - The fist is drawn alone and laid whole, a solid block of its own paint and knuckles.
  - The blade, drawn alone, is laid in front of it by its inside only: where it points at the eye it is a short bright edge
    at the fist. Pointing away, the fist would hide it.
  - Nothing is interleaved.
  - Looked at 2x and 14x: a fist with the blade's bright tip at it (`clipping_f37_8x.png`, 13 places plus the fist itself).
- THE SEARCH, every frame of all his moves, both views, for a blade within 25 degrees of the eye or straight away from it:
  - the stance's f37 from in front (10.5 degrees);
  - the hold's f27 and f28 from in front (21 and 23 degrees).
  - None in the run or the tap, and none from behind.
  - Looked at 12x, the hold's two draw the blade as a solid foreshortened wedge beside the fist, with no checker. They are
    left as they were: the mend acts within 15 degrees only, so it does not touch them.
- COMPARED with b47618b33, every frame, both views, every pixel's colour and alpha:
  - only the stance's f37 from in front changed (28 pixels);
  - everything else in the stance, the run, the tap and the hold is the same.
  - checks.txt is unchanged.
- A NOTE ON EARLIER CLAIMS: the comparisons in my earlier commits used a check that, as I found now, looks only at the
  pixels' alpha. Redone on colour and alpha, each still holds:
  - cf90a4dbb: only the tap's f15-f22 changed;
  - f4eab2e07: only the hold's f0-f3 and f55-f59;
  - b47618b33: only the stance's f34-f44 and f54-f72; the run, the tap and the hold unchanged.

## The stance's two in-betweens (18 Dec 2026, the dispatcher's note of 22:40 UTC)

**STANDING TRANSITIONS: from behind the sleeve stays at the right edge of his back in every arm-down frame: NO; least elbow
measure 0.52 at frame 49; running, tap and hold unchanged pixel for pixel: YES; the clipping look: 780 places, 780 pass.**

The fault: two in-betweens of his standing habit still drew the elbow behind his back.
- f36-f37, down from the salute to the low rest: a V on his back.
- f59-f62, rising from the rest back to the guard: the sleeve across the middle of his lower back.

What was done (gladiator_moves.ts, `habitKeys` and `ARM_LIFT.idle`):
- DOWN FROM THE SALUTE (f34-f38):
  - The arm now comes down IN FRONT of his chest with the elbow low: the elbow is swung round so that it drops beside his
    ribs (`ARM_LIFT.idle` 40, 80, 120, 85, 20 at f34-f38).
  - It then sweeps out and down at his side to the rest: a new key at f38 (`SWEEP_MID`, the sweep's way out, lowered 7, an
    even pace).
  - From in front, the elbow never lifts out at his side: no wing.
  - The hand moves at most 7.35 a frame. checkGladiator's most in one frame is 8.41, as before (a first try jumped 17.46, and
    was mended).
- THE RISE TO THE GUARD (f54-f63):
  - A new key at f59.5 (`HANG_HAND`): the arm hangs nearly straight down at his side while the hand comes forward past his
    hip. Its body is the pose already there.
  - The new guard eases in from f54, as before.
  - From behind, the elbow stays at his side, and the forearm and hand travel forward, before his hip.
- No frame's arm enters his trunk: every stance frame clears it by 0.5 or more on the sculpt (least 0.61). The small swings
  in the guard (f5-f8) are as before.

THE ELBOW FROM BEHIND, all 90 frames (0 = his trunk's left edge, 1 = its right edge):
  - f0 0.91, f1 0.91, f2 0.91, f3 0.91, f4 0.91, f5 0.92, f6 0.92, f7 0.92, f8 0.92, f9 0.93
  - f10 0.96, f11 0.83, f12 0.84, f13 1.16, f14 1.11, f15 1.06, f16 1.03, f17 1.09, f18 0.97, f19 0.91
  - f20 0.89, f21 0.89, f22 0.89, f23 0.89, f24 0.88, f25 0.88, f26 0.88, f27 0.89, f28 0.89, f29 0.91
  - f30 0.97, f31 1.09, f32 1.03, f33 1.06, f34 1.11, f35 0.99, f36 1.01, f37 0.82, f38 0.93, f39 0.68
  - f40 0.68, f41 0.72, f42 0.73, f43 0.74, f44 0.74, f45 0.74, f46 0.74, f47 0.58, f48 0.54, f49 0.52
  - f50 0.52, f51 0.55, f52 0.61, f53 0.67, f54 0.64, f55 0.58, f56 0.61, f57 0.69, f58 0.79, f59 0.87
  - f60 0.90, f61 0.90, f62 0.85, f63 0.87, f64 0.90, f65 0.91, f66 0.92, f67 0.93, f68 0.93, f69 0.92
  - f70 0.92, f71 0.92, f72 0.92, f73 0.92, f74 0.92, f75 0.92, f76 0.92, f77 0.92, f78 0.92, f79 0.91
  - f80 0.91, f81 0.91, f82 0.91, f83 0.91, f84 0.91, f85 0.91, f86 0.91, f87 0.91, f88 0.91, f89 0.91
- Under 0.8, every one named:
  - f39-f57 (0.52-0.74), THE LOW REST and the pumped beat of the roar. This is the end pose the dispatcher called right; its
    arm is as approved. Its hand is carried 8.6 behind his shoulder, with the blade swept back low, so the arm hangs a little
    back. By eye its sleeve runs straight down the right side of his back. f54-f57 are its last frames as the rise begins:
    they went from 0.47-0.62 up to 0.58-0.69. That is why the first line says NO: the rest itself, not an in-between, is under
    0.8.
  - f58 (0.79): the first frame of the rise.
  - The salute's raised arm (f13-f35) is its own shape, as the dispatcher said.
- The in-betweens now: f34 1.11, f35 0.99, f36 1.01, f37 0.82, f38 0.93; f58 0.79, f59 0.87, f60 0.90, f61 0.90, f62 0.85,
  f63 0.87.

WHAT CHANGED, compared pixel by pixel with 720ea69d6:
- The run, the tap and the hold are unchanged in both views.
- In the stance, f34-f44 and f54-f72 changed:
  - the arm in f34-f38 and f54-f66;
  - only the crest and loincloth, which trail the body by a few frames, in f39-f44 and f67-f72.

THE CLIPPING LOOK on every changed frame (`clipping_transitions_8x.png`): 30 frames, 13 places, both views, at 8x, 780 places,
780 pass. `clipping_8x.png`'s stance rows for f45 and f85 are unchanged frames. Its rows for f64 and f72 are as they were
before this change, and are looked at anew in the transitions sheet.

## His guard arm, remade (18 Dec 2026, the dispatcher's correction of 22:04 UTC, after the second checker's three faults from behind)

**GUARD ARM: from behind the sleeve runs down the right edge of his back, the middle of his back bare, in standing, run, tap
and hold: YES; from in front no wing: YES; hold wind-up f1-f7 from behind, no sleeve on his back: YES.**

The dispatcher's earlier rulings of 21:52 UTC ("the guard arm passes in both views" and "a measured overlap that shows in
neither side is contact") are withdrawn by him and taken out of these files.

- THE FAULT (the second checker, from behind): the upper arm was drawn back 24 degrees from straight down, with the hand
  beside his hip, so the elbow lay behind his side. From behind it was the innermost point of the arm, over the top of his
  loincloth by his spine: an arm bent behind his back.
- THE NEW GUARD (`GUARD_ARM` in gladiator_moves.ts; the body file is unchanged but for f15's lace):
  - The hand is carried a forearm's length in front of his right hip: 11 forward of the shoulder (it was 5.4), 3 to his
    right, 14 down.
  - The elbow swing is set so that the upper arm hangs from the shoulder straight down: in the stance 4 degrees AHEAD of
    straight down and 13 out; in the run 1 ahead and 15 out (it was 24 behind).
  - The forearm points forward and a little down. The blade keeps its aim.
  - It is used in the stance's guard (f0-f11, f54 on), the whole run, the tap's f0-f2 and f20 on, and the hold's f0-f7,
    f21-f40 and f54 on, eased into and out of the strikes.
  - The stance's turn back to guard now takes it from f54, not f62, so the arm comes in forward and not round behind him.
- MEASURED FROM BEHIND (the dispatcher's measure: the sword arm's pixels lying left of the middle column of his trunk's
  outline, at their own height; the trunk drawn without the arm):
  - 0 in every guard frame of the stance, the tap and the hold, and in the hold's f1-f7 and f30-f36.
  - 1-2 pixels in the run's f4 and f13-f16, and in the hold's f30. Each lies at the very top of the shoulder, where the
    trunk's outline is one pixel wide (his trapezius), not on his back.
- AND WHERE THE ELBOW SITS across his trunk from behind (0 = its left edge, 1 = its right edge):
  - stance 0.85-0.93, run 1.01-1.09, tap guard 0.91, hold f0-f7 0.74-1.00, hold f30-f36 0.91-1.21;
  - it was 0.66 in the old guard.
  - In the tap's ease back from the rip back (f21-f25) it is 0.69-0.83: there the approved rip back is still easing into
    the guard.
- LOOKED AT, OLD BESIDE NEW (`guard_arm_back.png`, `guard_arm_front.png`: standing 0, 8, 56, 72; run 0, 4, 8, 12; tap 0,
  15, 22, 30; hold 0, 2, 4, 6, 30, 33, 36, 57; at the game's own size, twice and 6x):
  - From behind, the sleeve hangs down the right edge of his back, and the forearm and fist reach forward beyond his outline
    to the right. The middle of his back is bare skin and strap.
  - From in front, the elbow is at his belt and the fist before his right hip, with no wing. He reads as the same man in the
    same guard.
- AGAINST HIS TRUNK (the sleeve's surface against the trunk's, on the sculpt, below the armpit): every frame of the stance,
  the run and the tap clears by 0.5 or more.
  - Least clearance: stance 0.55, run 0.55, tap 0.51.
  - Small swings out (`ARM_LIFT`) where needed: up to 6 degrees in the stance's turn back, none in the run.
  - The top of the sleeve meets him at the armpit, as an arm does.
- REMADE: the stance and run films, the game-size films, the every-frame sheets, `checks.txt` (ALL OK), `hands_8x.png` and
  `clipping_8x.png` (stance 7 frames and run 4, 13 places, both views: 286 places, 286 pass).

## How they were checked

- **Every frame was looked at.** Both films, both views, on the sheets in `every_frame/` at 3× the game's size. Doubtful
  frames went to 6–10×: the sword hand, the shield, and the sweep into and out of the raise. Then the films were watched
  at the game's own size beside the Brawler (`gladiator_idle_game.gif`, `gladiator_walk_game.gif`).
- **Then measured.**
  - His own checks (`checks.txt`, src/dev/heroes6/gladiator_moves.ts `checkGladiator`): joints, bones, feet, clearances
    in 3D, and the loop's join.
  - Measures of my own on the painted pixels: alpha values, darkest pixel, edge colour, the enemy's colours, the change
    in pixels from frame to frame.
  - Measures in 3D: the blade's turn in the run, and the left forearm and fist against the shield's back.

## The table

| Rule | Standing | Running | How it was checked |
| --- | --- | --- | --- |
| Pixels 1: crisp pixels | PASS | PASS | Measured every frame: alpha only 0, 110 (the cyan edge) and 255. |
| Pixels 4: light from the upper left, three tones | PASS | PASS | Looked at every frame, both views: lit faces up and left. |
| Pixels 5: no black outlines; indigo seam; cyan edge | PASS | PASS | Measured every frame: darkest opaque pixel 16 (the indigo seam); the edge is #22d0e0 alone. |
| Pixels 7: a soft shadow | PASS | PASS | Laid by the film (and the game): a soft oval under him, seen in the films at the game's size. |
| Colour 3 / Pillar 4: only cyan glows | PASS | PASS | Measured: none of the enemy's pinks (#ff4f8a, #ff3a78) in any frame. The boss's mark and the raise's glint (f20–22) are cyan. Nothing gold glows: his bronze is paint. |
| Heroes 1: his own body; head a third big | PASS | PASS | Looked at: his own deep-chested column, not the Brawler's V. Unchanged by these mends. |
| Heroes 2: bold shapes | PASS | PASS | Looked at 1:1 and at 3×. |
| Heroes 5: cloth moves | PASS | PASS | Looked at: the crest and the loincloth sway and trail his head and hips. |
| Heroes 6: clean bodies | PASS | PASS | Looked at every frame. Measured (checkGladiator, game pixels): standing, gladius to body/arms/helm/crest 0.53, gladius to shield 5.79, shield to body 2.05, sword arm to body 7.76. Running: 3.24, 10.19, 3.86, 7.46. The sleeve against his trunk on the sculpt: see "His guard arm" above. |
| Heroes 7: truly turned | PASS | PASS | Looked at: from behind the gladius is in his right hand and the shield on his left forearm, lit from the upper left. |
| Movement 1: weight | not in these films | not in these films | No blow or landing. His weight rolls foot to foot standing, and the run sinks on each landing. |
| Movement 3 / 9: wind-up, lightning strike | not in these films | not in these films | No attack yet. |
| Movement 4: loose things follow | PASS | PASS | Looked at: the crest lags and settles. |
| Movement 5: slick | PASS | PASS | Measured: standing, the biggest move between two frames is 8.41 against a mean of 1.45 (it was 15.52 at the start), in the throw up (f15–20), one clean arc. The biggest change in pixels is 1,191 against a mean of 460. Running: most 1.52 against a mean of 1.06. Both loops join with no jump (0.11, 1.12). Looked at: the throw up takes 10 frames (f10–20), the arm down 5 (f28–33), the sweep out 6, the return to guard 14. |
| Movement 6: alive when still | PASS | — | Breathes, rolls his weight, and has his habit: the sword thrown straight up to the crowd, held and pumped once, brought down; then a roar, chin up, head turned across the crowd, the shield kept worn on his bent arm. |
| Movement 8: feet grip the floor | PASS | PASS | Measured (checkGladiator): a foot down moves at most 0.00 a frame standing and 0.25 running. |
| Movement 10: real fists and wrists (the dispatcher's ruling on hands, 18 Dec) | PASS | PASS | See "His hands" below: each of the ruling's 7 points. |
| Animations 1, 3, 5 | not in these films | not in these films | No attack or power effect yet. |
| Animations 8: effects are pixel art | PASS | — | The glint at the raise (f20–22) is crisp pixels in cyan. |
| Made and approved 6: phone size | PASS | PASS | Looked at the films at the game's own size. |
| Made and approved 7: the whole review | PASS | PASS | Every frame, both views: `every_frame/`. |
| Made and approved 9: real shapes | PASS | PASS | The shield is a worn shield now: a shallow dish with the thickness of planks under a bronze rim, strapped on the forearm, turning with it. It is no longer a disc on his fist. |
| Made and approved 10: beside the Brawler | PASS | PASS | Looked at in the game-size films: the same grain, neither finer nor rougher. |
| Made and approved 11: real action, key poses, limits measured | PASS | PASS | Named action: "the sword thrown up to the crowd" (f8 guard, f10 dip, f15 on the way past his right shoulder, f20 thrown up, f23–28 held and pumped once, f33 down past his shoulder, f39–53 the roar, f67 back to guard). Each pose was found by a measured search; the limits are measured every frame. |

## The second checker's faults (docs/mockups/heroes6_review/gladiator.md, branch review/heroes6-b)

| Fault | Now | How |
| --- | --- | --- |
| 1. The salute's arm a stiff bar across his chest | MENDED, by another pose | Measured: in the salute his elbow stood 0.6 of an upper arm ABOVE his shoulder: the bar. His fist holds the blade square across the grip, so an upright blade before his face wants a level forearm. The salute could not be made to read with an elbow. So, as the brief allows, he gives a simpler proud flourish: the blade raised high to the crowd, his arm bent out to his right, the blade up beside his helm and clear of it. |
| 2. The arm snaps out of the salute | MENDED | The raise comes down over 8 frames. Biggest move in a frame 7.81, was 17.27 at b5323724 and 15.52 before. The return to guard (58→61, also counted) now takes 14 frames. |
| 3. The arm out sideways, the sword hanging | MENDED | Confirmed by the checker at b5323724. The rest is now found with the blade held 70–115° to the forearm. |
| 4. The shield a disc on his fist | MENDED | Confirmed by the checker at b5323724. |
| 5. The run's sword waggles | MENDED | Confirmed by the checker at b5323724. |
| 6. The sword hand a lump | MENDED as far as five pixels allow | The creases and a lit knuckle row (above). See the note under Movement 10. |

## The dispatcher's four points (10:50 ET, on 562933a9)

| Point | Now | How |
| --- | --- | --- |
| 1. The raise small, the arm folded (f13–f28) | MENDED | The sword is thrown straight up on a long arm: f10 a small dip, f15 the fist passing his right shoulder, f20 the arm up, the blade carrying on the arm's line to the sky (blade 0.95 of straight up). Held f20–28, pumped once at f25.5, down by f33 the same way it went up. The elbow opens and closes once each way. The hold was mended so that the wrist does the rest: a new turn of the blade in the fist (`cock`, 65° at the top), so the blade lines up with the arm instead of standing square to it. LIMIT, measured: the fist reaches 13.3 over his head's middle, the crest's top stands about 15. His arm is at full stretch, so the fist is level with the crest's top and not well above it. The blade goes far above. |
| 2. From behind, the roar's shield a brown loop over his crest (f36–58) | MENDED | The shield is no longer thrown up. It stays on his bent arm in front of his chest, so from behind it is behind his body, as in his guard, and nothing shows over his crest. Looked at every frame from behind at 3× and f36–58 again at the game's size: no loop. |
| 3. From in front, the roar's arm straight out ending in the shield (f34–54) | MENDED | The roar now moves only his chest, chin, head and sword arm. His shield arm stays in his guard's bent elbow, lifted a little (8 up, 3 out, 2 forward): the forearm across the shield's back, the shield centred on the forearm, its rim no further out than his fist. Measured: shield to body 2.05 in every frame. The inside (strap, fist on the grip) does not show from in front at this turn. |
| 4. f29–31, the blade along his forearm on the way down | NOT SO | Looked at f28–36 at 6×: the blade stands above the fist and the forearm runs down from below it; they meet only at the fist. At f32–35 the blade passes upright in front of his helm's right edge, in front of it and not through it (gladius to body 0.53 at the nearest). |

## His hands, by the dispatcher's ruling (18 Dec, 10:54 ET)

His fists are now drawn a third bigger than life, as the ruling allows (`sculpt_crestbearer.ts`, F 1.12 → 1.49, his only).
Close-ups at 8×: `hands_8x.png`. They show each view of each film, at the frame where the fist is smallest and where it is
most turned. The size was measured by painting the fist alone in one flat colour in a scratch render and counting its game
pixels in every frame. The count leaves out what the grip and the arm cover.

| Point | Sword hand (right) | How |
| --- | --- | --- |
| 1. Size, at least 5 across | PASS | Measured every frame. Smallest standing in front: 7×7 (f38). Standing from behind: 8×6 (f14), 9×6 (f13). Running in front: 9×10. Running from behind: 7×9 (f2), 6×10 (f7). Before the change it was 5×3 (f13 from behind) and 4×6 (the run from behind). |
| 2. Blocky, never a ball | PASS | Looked at at 8×: a squared block, flat across the knuckles. |
| 3. Marks | PASS, thumb with a note | A lit knuckle row, a dark crease under it and the hand's tan plainly apart from the steel and the pommel. The thumb is a lit stroke over the grip. It shows as its own mark where its side faces us (f19, f20 behind); elsewhere it merges with the knuckle row. |
| 4. The handle in and out | PASS | Blade out of the top, pommel out of the bottom, in every close-up. |
| 5. A wrist | PASS | His forearm's dark leather wrap stops at the fist: a cuff. |
| 6. Open hand | not in these films | His hands are closed in every frame. |
| 7. Measured | PASS | The blade is fixed in the fist and turns only with the wrist (the turn in the fist is set per pose and eased, never more than 65°). Bones stretch 0.000, 0 elbows wrong (checks.txt). |

The left hand is inside the shield's grip in every frame and never seen: 0 pixels in every frame, both views, both films.

## Not sure

- **The fist at the crest's top, not well above it** (point 1): it is as high as his arm reaches.
- **From behind in the roar the shield is hidden**, not seen from its back. It no longer misreads; whether he wants to see it from behind is his call.
- **The fist at the game's size** (above).
