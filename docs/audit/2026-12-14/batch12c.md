# Batch 12c for release/14-dec: report

On 7f1f90a55.

## What came in

- claude/happy-shannon-jfjx0w 1ffb74115, a fast-forward (its parent is 7f1f90a55), so no merge commit.
- 3 files, +6/-5.
- act3/quest1620.gd:53 now reads `static var CAPTAIN_CYAN := true`.
- This report is a documents-only commit on top of 1ffb74115, the only change after it.

## Checks on 1ffb74115

Each check was run alone, once, with its own data home and no argument. Both exited 0 with 0 script errors.

- **captaincyan:**
  - "CAPTAIN CYAN (on): the captain at (480.0, 198.0) on the screen, his edge { "cyan": 265, "pink": 1 }; the floor's
    recorded picture of him under him shown false; the knight beside him at (643.1943, 276.4028), { "cyan": 0, "pink": 352 };
    captain_after.png"
  - "CAPTAIN CYAN: right 3 / wrong 0"
  - Note: his edge counts 1 pink pixel against 265 cyan, not 0. The check counts that as right. I did not look into it and
    mended nothing.
- **captainknight:** "CAPTAIN KNIGHT: right 15 / wrong 0"
- **smokerun** (the dispatcher's addition):
  - Run on a scratch worktree of 8a9cdc157. check_smoke_run.gd and its main.gd hook were taken from check/smoke-run
    92845e95f for the run only, and NOT committed into the release.
  - One conflict in main.gd: the smokerun block beside safesave's. Both kept, in the worktree only.
  - Run alone, with its own data home: exit 0, 0 script errors.
  - "SMOKERUN 01 OK: the town, 10 s (212 MB of pictures)"
  - "SMOKERUN 02 OK: floor 1, a minute, the gear screen opened and shut (178 MB)"
  - "SMOKERUN 03 OK: floor 12, a minute (259 MB)"
  - "SMOKERUN 04 OK: floor 7, beside the Carrion Queen, her fight begun: pictures in memory 848 MB (on arriving 384 MB, 9 tiles off
    912 MB)"
  - "SMOKERUN: 4 checks, all OK"
  - The title and a new hero come before the town in this check, so they are covered by line 01.

## Found on the way

- godot/scripts/check_shelf_words.gd came in with fix/gold-sinks (3539ab883) without its own .uid. Godot's import made it:
  uid://d2so74j3bk1ph.
- It is committed on its own, before this report: a check's file, not the game.
- Every other .gd under godot/scripts has its .uid tracked.

## Switch sweep

On 1ffb74115: prints nothing.
