WAYS OPEN: DONE

Floor 3's invisible wall has no cousin: 438 cases on 72fd99b79, 0 wrong. So nothing of the game is mended here; only the check is new.
It lies on release/23-dec, not on fix/ways-open: this session may push to that branch only.

WHAT WAS WRONG, AND SINCE WHEN
| Floor | Where | What | Since | Now |
|---|---|---|---|---|
| 3, every laying | back home and down again, or the app closed, the crank turned | the Chained One's gateway not walked, nothing to be seen | 19 Dec 2026 (2b37b2a5e, "the spare crank gear": the furnace stays out on a return, and nobody opened the gateway) | mended in 72fd99b79 |
| 3, every laying | an endless level laid on it | the same | before 13 Dec 2026, the oldest commit to be seen here | mended in 72fd99b79 |

THE CHECK: godot --headless --path godot --fixed-fps 30 -- --only=waysopen [--floor=N] --shots=<dir> (check_ways_open.gd). About 93 minutes
of one core for all twenty, a floor at a time as you like; WS_WAYS_IN=1, the way in alone, under a third of that.
- Each floor laid by the game itself, on every laying it deals (49 in all): come down onto; back from a trip home, in each state the
  save keeps of that floor's quests; the save written, read back and gone down again; and an endless level laid on it.
- Then flooded with the hero's own body (its width, fences, ledges) from where he comes in to the boss; the boss met and struck dead; and
  from there to the way on once it has opened, and to the waypoint home.
- A lever's gate, the furnace's fire and the temple's door count as open only if the lever, the Stoker and crank, the two keybearers can
  be reached. A door shown open that cannot be walked is WRONG by itself. A word door is never counted as open.
IT FINDS WHAT IT IS FOR: on 3ad2b152e, before the mend, it says WRONG for floor 3 with the crank turned, with the task done and on an
endless level, and OK for the states before. And each state was proved to stand as the floor was laid (a second run, 0 wrong).

RESULT: floor 1: 20 cases; 2: 16; 3: 36; 4: 32; 5: 32; 6: 48; 7: 48; 8: 40; 9: 40; 10: 32; 11, 12, 15 to 19: 10 each; 13, 14, 20: 8 each.
0 wrong on every one; no SCRIPT ERROR. All of them: cases.txt. Word doors seal a room on floors 2, 3 and 4 and never the way to the boss.

WHAT IT DOES NOT SEE
- What closes while he plays, beyond the boss's own gate: a room that locks round a pack, the Keep's portcullises (counted as open: they
  wind up again by themselves), rubble the Foreman or the Unfinished leaves lying.
- The way out was walked in every state on today's laying of a floor, on its others with nothing begun, come down onto and endless.
- One state at a time, not every mixture. What no save keeps is laid anew each time and so checked as new: floor 5's keys, floor 4's
  breach, the Bells, the strongholds. Rooms off the main way (the cell row, the breach, the strongholds' halls) are not asked after.
- One endless level a laying, with no words burned on the gate. The bottom of the shaft (the last fight) and the towns are not in it:
  whether the town lets him down to each floor is another question.
- floor3v4_n1 is held back from new visits, and left out.
Switches: none. Files: godot/scripts/check_ways_open.gd, five lines and their comment in main.gd. Time taken: about 1 h 15 min.
