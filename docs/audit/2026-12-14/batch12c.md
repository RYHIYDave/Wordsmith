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

## Switch sweep

On 1ffb74115: prints nothing.
