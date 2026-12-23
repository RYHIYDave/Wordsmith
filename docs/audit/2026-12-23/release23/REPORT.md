RELEASE 23 DEC (2): NOT CLEAN

One check of (d) fails, and it is small: his life bar is not back on the first frame of the fight. Nothing crashes, nothing is left
behind, and his bar always comes back. Everything else passed. Whether to send it out as it is or with the mend is yours to say.

WRONG
1. The bar over his head comes back late (30 frames a second): the Unfinished 38 frames, 1.27 s; the Chained One and the Headsman
   8 frames, 0.27 s. He is safe for the first 0.6 s only, so on floor 6 there are about 0.7 s in which he could be hurt with no bar.
   In the nine scenesafe runs the earliest hurt after a scene played whole was 2.00 s (1.60 s after one cut short): not seen to happen.
   Where: boss_cine.gd:614 and act1/unfinished_cine.gd:97, `hero.bar_off = _k >= 0.05`: it follows the black bars as they ease away
   (the life globe and the buttons come back with them, as in the live game), not the hold.
   Smallest mend: `hero.bar_off = hero.scene_on and _k >= 0.05` in both. Tried on a scratch copy (played, died after, waypoint; both
   bosses): back 0 frames after. NOT laid on: release23/bar_back_at_once.patch. The bar would then come before the globe.
2. The bar is still drawn on the scene's first frame (1 frame, both): the scene's own step first runs on the next. Not worth a mend.

WEAK, NO FAULT IN PLAY
- docs/audit/2026-12-23/HELPERS.md is in the tree that goes out: not one of the four things, and it describes the way of working,
  which its own section 6 says stays out of the public repository. Mend: take it out.
- scene_safe.gd and check_scene_safe.gd are in without their .uid files; the import makes them. Five older checks lack theirs too.
- boss_cine.gd:17 says "OFF" of HERO_BAR_OFF; line 18 has it true. Words only.
- After a pause, the bag or the map in a scene the stick is let go: the thumb must be put down again. The scene did not cause that.

THE FEAR: IS HIS BAR EVER LEFT AWAY? No, in none of 10 ways: played through; paused; bag; large map; dies 3 frames after; falls in the
scene; waypoint in the scene; waypoint 3 frames after; the floor begun again in it; the boss dead in it. All of these for the Chained One
and the Unfinished; played, paused, dies after and waypoint for the Headsman. Death and Fight again give it back.
Last lines: HEROBAR: 16 checks, 0 wrong / 4, 0 / 8, 0 (Chained One); 16, 0 / 4, 0 / 8, 0 (Unfinished); 12, 0 (Headsman).
(The probe is mine: release23/check_herobar.gd.txt, real touches; its limits did not include when the bar comes back, item 1.)
The thumb's mark: away through the scene, back on the first frame of the fight. Thumb never lifted: he walks 0.27 to 0.33 s after; a tap
at 0.20 s strikes at 0.33 s (the scene's hold runs on 0.25 s). One film run missed the tap: touches go by the wall clock and
writing the film was slow; on the game's clock it struck.

THE CHECKS
a) 206 files changed: the four things, and HELPERS.md, HOW_TO_DRAW.md and the build note. No film, no stray file. Every changed .png has
   its .import and its imported picture; the import (10 min) printed no error. The mend's pictures are byte for byte the branch's.
   tsc: 30 errors, the same 30 as on the live commit.
b) floor3v4, floor3v4_n2, floor3v4_n3: BOSSINTRO: 26 checks, 0 wrong (each). Headsman: BOSSINTRO: 28 checks, 0 wrong. Retries in.
c) Chained One, Headsman: SCENESAFE: 17 checks, 0 wrong (Warrior, Mage), 19, 0 (Tinkerer).
   Unfinished: 15, 0 (Warrior, Mage), 17, 0 (Tinkerer).
d) above; films chained_thumb_down.mp4 and unfinished_thumb_down.mp4 (1266 x 584, sound), frames in bar_*_frames.jpg.
e) BOSS floor 1: dead true. BOSS floor 2: dead true. BOSS floor 3: dead true. No SCRIPT ERROR in any log.
   Floor 6: UF2FILM ... tore out true, held true, out true ... dead true (run without --touch=1: with it the check cannot walk him).
   Floor 9: its boss there is the Hollow Stag: "dead true, the fence gone ... the way on: opening".
   The Chieftain, --only=chieftain: 7 checks, 1 wrong with the 40 s written in it; 120 s on a scratch copy: CHIEFTAIN: 7 checks, 0 wrong.
   Floor 10: "his death and the way home; 12 of 13 steps ... not: carried". The live scripts print the same WRONG: the check is older
   than the gate of 15 Dec, since which the landing carries him nowhere. The gate's own check: F10GATE: 43 checks, 0 wrong.
f) CUT PICTURES: 153 files with pictures, 231234 frames; 0 cuts in 0 figures; 4 known and right. Stills mended_*.png: the Guardian's
   swing, the Unfinished tearing free, the Chieftain's club overhead, the Eye's slam: none sliced.
g) The 11 test files: every one "# fail 0".
h) A new Warrior on the autopilot, 60 s each, monsters at a fifth of their life and he not harmed (--only=autorun, no --touch=1):
   floor 1: 46 of 100 down, 0 stalls (live scripts 47 of 104, 0); floor 2: 70 of 266, 0 stalls (live scripts 45 of 227, 0):
   the floors are laid by chance, so the counts are not to be compared.

NOT CHECKED: a real phone, its speed and memory; the Chieftain's death; the sound by ear; the
films frame by frame through their middles (only the starts and ends); whole floors by hand; the Ranger, Warlock and Brawler in a scene.
Switches as they stand: BOSS_INTROS true, BOSS_INTROS_ON_RETRY false, HERO_BAR_OFF true. Nothing of the game was changed on this branch.
Time taken: 1 h 10 min.
