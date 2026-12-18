# The Gladiator: the art rulebook's checks, by his maker

His films as they now are (branch `design/heroes6-gladiator-arms`): STANDING (90 frames, 30 a second) and RUNNING (18
frames), each from in front and from behind. There is no walk for him yet (the game carries a hero at a run).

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
| Heroes 6: clean bodies | PASS | PASS | Looked at every frame. Measured (checkGladiator, game pixels): standing, gladius to body/arms/helm/crest 0.45, gladius to shield 3.87, shield to body 2.05, sword arm to body 4.72. Running: 2.23, 8.42, 3.86, 5.20. My own measure, which the old checks never made: the left forearm stays 1.10 and the fist 1.60 behind the shield's back in every frame. |
| Heroes 7: truly turned | PASS | PASS | Looked at: from behind the gladius is in his right hand and the shield on his left forearm, lit from the upper left. |
| Movement 1: weight | not in these films | not in these films | No blow or landing. His weight rolls foot to foot standing, and the run sinks on each landing. |
| Movement 3 / 9: wind-up, lightning strike | not in these films | not in these films | No attack yet. |
| Movement 4: loose things follow | PASS | PASS | Looked at: the crest lags and settles. |
| Movement 5: slick | PASS | PASS | Measured: standing, the biggest move between two frames is 8.41 against a mean of 1.45 (it was 15.52 at the start), in the throw up (f15–20), one clean arc. The biggest change in pixels is 1,191 against a mean of 460. Running: most 1.52 against a mean of 1.06. Both loops join with no jump (0.11, 1.12). Looked at: the throw up takes 10 frames (f10–20), the arm down 5 (f28–33), the sweep out 6, the return to guard 14. |
| Movement 6: alive when still | PASS | — | Breathes, rolls his weight, and has his habit: the sword thrown straight up to the crowd, held and pumped once, brought down; then a roar, chin up, head turned across the crowd, the shield kept worn on his bent arm. |
| Movement 8: feet grip the floor | PASS | PASS | Measured (checkGladiator): a foot down moves at most 0.00 a frame standing and 0.25 running. |
| Movement 10: real fists and wrists | PASS, with a note | PASS | Arms: elbows bend their own way in every frame (0 wrong), bones never stretch (0.000). The elbow no longer rolls over (it went 150–160° in five frames; now at most 39° across a 6-frame swing). The wrist rolls at most 64° across the sweep down. The blade is fixed in the fist: in the run it is at most 6.8° off its mean (it was 29.6°). The fist: fingers, knuckles and a thumb are built, and now have two dark creases between three finger bands and a lit knuckle row. NOTE: at the game's size the fist is about five pixels across. At 10× the creases show (`every_frame`, f064 standing), but whether they read as fingers to him is not sure. |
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
| 4. f29–31, the blade along his forearm on the way down | NOT SO | Looked at f28–36 at 6×: the blade stands above the fist and the forearm runs down from below it; they meet only at the fist. At f32–35 the blade passes upright in front of his helm's right edge, in front of it and not through it (gladius to helm 0.45 at the nearest, f12). |

## Not sure

- **The fist at the crest's top, not well above it** (point 1): it is as high as his arm reaches.
- **From behind in the roar the shield is hidden**, not seen from its back. It no longer misreads; whether he wants to see it from behind is his call.
- **The fist at the game's size** (above).
