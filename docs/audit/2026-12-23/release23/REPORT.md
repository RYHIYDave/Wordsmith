RELEASE 23 DEC (2): NOT CLEAN

Checked: 3ad2b152e2ff555424d4a4498bbf900b964829d1, with the memory mend. (It takes the place of the report on 0d90ba21, a6821c1fb.)
The update itself is sound but for one small thing (2). While trying the memory mend by hand I found a serious old fault (1): the live
game d5d9bd81 has it too, this update did not make it, and it can shut a player out of the very boss this update shows off.

WRONG
1. SERIOUS, OLD: AN INVISIBLE WALL IN THE CHAINED ONE'S GATEWAY (floor 3). Turn the forge crank, go home by the waypoint before he is
   beaten, come back: the fire is gone, the line says "The way is clear. Go on into the hall.", and the hero cannot walk in. Walked at
   with the stick on the live scripts and on this tree: stopped each time. The same on an endless level laid on floor 3.
   Why: each floor 3 layout file has the gateway's tiles at walk 0, and only furnace.gd `_bar(false)` opens them. furnace.gd:93-103
   returns early when the crank is already turned; on an endless level there is no furnace at all (main.gd:2893).
   Smallest mend: release23/gateway_open.patch, three lines and a comment in main.gd: the tiles opened as the floor is laid; a furnace
   that burns bars them itself. Tried on a scratch copy: he walks in after home and back, and on the endless level; he is still stopped
   while the furnace burns; FURNACESTEPS: 6 of 6 steps as they should be. NOT laid on.
   Not tried: the game shut and opened again on floor 3 (the same code lays the floor), and whether an evasive move gets him past.
2. SMALL: THE BAR OVER HIS HEAD COMES BACK LATE: 38 frames (1.27 s) into the fight after the Unfinished's opening, 8 frames (0.27 s)
   after the Chained One's and the Headsman's. He is safe for the first 0.6 s only; the earliest hurt seen was 2.00 s after a scene
   played whole. boss_cine.gd:614, act1/unfinished_cine.gd:97. Mend: release23/bar_back_at_once.patch, one line in each: back 0 frames
   after. NOT laid on. The bar is also still drawn on a scene's first frame (1 frame): not worth a mend.
   IS HIS BAR EVER LEFT AWAY? No, in none of 10 ways: played; paused; bag; map; dies right after; falls in the scene; waypoint in it
   and right after it; the floor begun again; the boss dead in it. The thumb's mark is back on the first frame of the fight.

WEAK, NO FAULT IN PLAY
- docs/audit/2026-12-23/HELPERS.md goes out with the tree: it describes the way of working, which its own section 6 keeps out of the
  public repository. Take it out.
- scene_safe.gd, check_scene_safe.gd and check_memory.gd are in without their .uid files (the import makes them).
- After "Fight again" the Chained One has no picture for his first 3 to 5 frames: asleep, 25 tiles off, outside the screen. Not seen.
- 6 to 22 MB of the entrance's own pictures stay in hand through his fight, as before the memory mend: by the look of it the broken
  stone left lying in the hall. Gone in town.

THE MEMORY MEND BY HAND (chained_changes_frames.jpg: the frames right after each change)
a) Entrance, then the fight through both changes, one run: 1,164 frames of him seen, none without a picture. The form he leaves is let go.
b) Fallen in his second form, up, in again, both changes: no picture missing where he can be seen.
c) Home by the waypoint in his second form: nothing of him held in town. Back in: stopped by the wall of 1. With both mends on a scratch
   copy: in through the gate, his entrance plays again, both changes, no picture missing.
CHAINED: 38 checks, 0 wrong. MEMFORMS: right 2 / wrong 0 (as it is), right 6 / wrong 0 (WS_FORMS_LEAVE=1). MEMLEFT, all 20 floors in
seven runs, floor 3 twice: right 21 / wrong 0 in all.

THE CHECKS (run again on 3ad2b152e, but for those marked *: what they read is the same in both commits)
a) 213 files against the live game: the five things, HELPERS.md, HOW_TO_DRAW.md, the build note. No film. *Every changed .png has its
   .import and its imported picture; the import printed no error. *tsc: 30 errors, the same 30 as live.
b) floor3v4, _n2, _n3: BOSSINTRO: 26 checks, 0 wrong (each). Headsman: BOSSINTRO: 28 checks, 0 wrong. Retries in.
c) SCENESAFE, Warrior / Mage / Tinkerer: Chained One 17, 17, 19 checks, 0 wrong; Headsman 17, 17, 19, 0 wrong; Unfinished 15, 15, 17, 0.
d) HEROBAR: 28 checks, 0 wrong (Chained One); 28, 0 (Unfinished); *12, 0 (Headsman). The probe does not judge WHEN the bar is back: 2.
   Thumb never lifted: he walks 0.27 to 0.33 s after; a tap at 0.20 s strikes at 0.33 s. *Films: chained_thumb_down.mp4,
   unfinished_thumb_down.mp4; frames: bar_*_frames.jpg.
e) BOSS floor 1, 2, 3: dead true. Floor 6: UF2FILM ... tore out true, held true, out true ... dead true. Floor 9 (the Hollow Stag): dead
   true. Floor 10: his death and the way home, 12 of 13 steps, not: carried: live says the same; the check is older than the gate of
   15 Dec (*F10GATE: 43 checks, 0 wrong). The Chieftain, 120 s on a scratch copy: CHIEFTAIN: 7 checks, 0 wrong.
   No SCRIPT ERROR in any run of the game's own checks. (Run 6, 9 and 10 WITHOUT --touch=1: with it 6 and 10 cannot walk him.)
f) *CUT PICTURES: 153 files with pictures, 231234 frames; 0 cuts in 0 figures. Stills: mended_*.png.
g) *The 11 test files: every one "# fail 0".
h) A new Warrior on the autopilot, 60 s: floor 1: 38 of 96 monsters down, 0 stalls; floor 2: 42 of 228, 0 stalls. (Monsters at a fifth
   of their life, he not harmed.)

NOT CHECKED: a real phone, its speed and memory; the import run again for the nine changed scripts; the Chieftain's death; the sound by
ear; the films' middles frame by frame; the Ranger, Warlock and Brawler in a scene.
Two runs were killed as the machine ran out of memory with six games open; the one that was a check (memforms) was run again, above.
The probes: check_herobar, check_forms3, check_gateway (.gd.txt). Nothing of the game was changed on this branch.
Switches: BOSS_INTROS true, BOSS_INTROS_ON_RETRY false, HERO_BAR_OFF true. Time taken: 2 h 20 min in all.
