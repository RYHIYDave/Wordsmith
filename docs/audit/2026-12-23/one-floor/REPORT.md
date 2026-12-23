```
ONE FLOOR: FINISHED

Behind ONE_FLOOR (godot/scripts/one_floor.gd), 0, off. --onefloor=1: the way out opens, the waypoint home in it. --onefloor=2: it rises
out of the floor. All else is the same for both. Nothing of the quests' own rules is changed; what the loop does to them: QUESTS.md.

SWITCH ON, on the code of this commit, their own last lines:
- The loop, floors 1 to 20 and an endless level, each ending, and floors 2, 6, 9, 19 left halfway: 46 runs, every one "0 WRONG []".
- An endless level left halfway: "ONEFLOOR DONE (onefloor 2): 7 things, 0 WRONG []".
- The app closed on floor 4 and opened again: "ONEFLOOR DONE (read): 3 things, 0 WRONG []".
SWITCH OFF, "ONEFLOOR DONE (onefloor 0): 4 things, 0 WRONG []", and the game's own checks:
- "QUESTGUARD: 119 checks, 0 wrong"; "WAYOPEN DONE (open on, come on): 17, 0 WRONG"; "EXITS: 7 checks, 0 wrong"; "CITYGATE: 17 of 17";
  "NIGHT DONE 6 checks, 0 wrong"; "TOWNSTAIRS DONE 14 checks, 0 wrong"; "ENDLESSANY: 9 checks, 0 wrong"; "VISITSAME: 23 checks, all OK";
  "SAVE: 11 things of the saved game read back, 11 as they were written".
- Six have wrong lines, the same ones on the starting commit ffb1703f, so older than this work: "BOSSRETRY: 192 checks, 1 wrong" (49);
  "STAIRSRULE: 72 checks, 13 wrong"; "WAY9 DONE (switch ON): 20 cases, 4 WRONG"; "CITYSTAIR: 12 of 15 as they should be; not: 8, 10, 12";
  "HIGHCITYFROMTOWN: 14 of 17 as they should be; not: 5, 11, 16"; CAGERIDE, no last line: it stops on a script error of its own on
  three of floor 5's four layings, the same three on both. CITYSTAIR gave 6 wrong once, on a busy machine, and 3 when run again.

CODE, new: godot/scripts/one_floor.gd, home_way.gd (the waypoint, its light, the way in), floor_keep.gd (a floor picked up again),
check_one_floor.gd; godot/assets/home_way/ (one sheet, 1024 x 351); src/art/home_way.ts; tools/godot_home_way.ts.
CODE, changed, in godot/scripts/: main.gd (go_home, way_down, floor_won, floor_reached, _build), save.gd, stairs.gd, ways.gd, waypoint.gd,
quest_guard.gd, look.gd, loot.gd, town.gd, city_stair.gd, guide.gd, minimap.gd, exit_names.gd, act1/quest610.gd.
NOT FOR THE RELEASE: docs/audit/2026-12-23/one-floor/, films and pictures, about 14 MB.

WEAK: under A, floors 3 and 5 to 20 share one plain ring and light, and on 8, 12 and 13 the ring hardly shows; they want drawing if A is
picked. Under B the cage's film (5) and the gate's drop (10) do not play. The four films are older than the line "The floor is won."
NOT KEPT in a floor picked up again: bodies, blows in flight, foes raised in a fight. A boss's fight, waves and Bells begin again whole.
NOT CHECKED: a phone, the frame rate, the sound by ear, a save from before this, a fall after the boss is dead, the pick-up on the other
floors (checked: 2, 3, 4, 5, 6, 9, 11, 13, 19, one endless level); check_quest1115, check_quest1620 and act1/check610, switch on or off.
Time: about three hours, two of them these last checks.
```
