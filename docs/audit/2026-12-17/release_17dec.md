# release/17-dec: the evening update of 17 Dec 2026

By the clock: begun 16:47 UTC, report written 17:20 UTC.

## The tree

release/17-dec was made at the dispatcher's c07f349f3. `git ls-remote` showed claude/happy-shannon-jfjx0w at that same commit
before I began, and it holds main 430caf69a. No game file was touched by me; this report is the only commit on top. Godot's import
was run, and every .gd has its .uid.

## The two hand-settled places, read first

- heroes/kit.gd _step_shots (lines 677 to 682):
  - `h.bells_at_wall(n, float(p["r"]))`, then `if h.props != null and is_instance_valid(h.props): h.props.shot_stopped(n, h.RADIUS)`.
  - Both are byte for byte as on their own branches (06d3853dd and 572db84a1), each under its own comment, one after the other.
  - Right.
- main.gd (lines about 5760 to 5780):
  - The bellshots, bellrings and barrelshots blocks, each with its own quit() and return, and the bells block after them. All whole.
  - ONE THING OFF, a comment only: the line "# (THE BELLS, the city floors' event: check_bells.gd, `--floor=N`)" now stands above
    the bellshots block's comment, cut off from its own `if _arg("only") == "bells":`, which sits four blocks lower with no
    comment.
  - Nothing runs differently. Not mended (no game file touched by me); it wants moving down above the bells block.

## The runs

Each alone, with its own XDG_DATA_HOME, on the defaults. Every run exited 0 with 0 script errors.

a) The frame cap and the diagnostics page:
- framecap --android=1 (no --fixed-fps, so the cap is measured): "FRAMECAP: 5 checks, 0 wrong".
  - The game starts at Engine.max_fps 60, the hidden page's row 'CAPPED AT 60'.
  - The taps go 30, then no cap, then 60.
- framecap --touch=1 (no --fixed-fps): "FRAMECAP: 5 checks, 0 wrong".
  - Engine.max_fps 0, 'NO CAP'.
  - The taps go 60, then 30, then no cap.
- diagpage --touch=1: "DIAGPAGE: 20 checks, 0 wrong"
- diagpage --touch=1 --android=1: "DIAGPAGE: 20 checks, 0 wrong"

b) bellshots --floor=11: "BELLSHOTS: 8 checks, 0 wrong"

c) barrelshots --floor=11: "BARRELSHOTS: 5 checks, 0 wrong"

d) bells --floor=11, three runs:
- run 1: 12 OK, 0 WRONG
- run 2: 11 OK, 1 WRONG: "BELLS 09 WRONG: the ring knocks back what is near the bell" (the known flake)
- run 3: 12 OK, 0 WRONG
- Its last line each time: "BELLS 12 OK: come again, the clock run out: the Hush lifts (lost), the bells not rung silent again
  ([2, 0, 0, 0, 0]); 'The Hush lifts. The bells fall silent.'"
- No other line failed in any run.

e) props: its lines "CHEST: state 1, 3 things lie about", "URN: barrel state 1, its tile walkable 0 -> 1", and the last line
"WHIRL: 5 broken in all".

f) The smoke run (check_smoke_run.gd from check/smoke-run 92845e95f, in a scratch worktree, NOT committed):
- --cls=ranger: "SMOKERUN: 4 checks, all OK"
- --cls=mage: "SMOKERUN: 4 checks, all OK"

g) THE RULE's sweep: prints nothing.

## h) The look, at --phone=1266x585 --touch=1, floor 11 (docs/audit/2026-12-17/release/)

How the pictures were made:
- h1 is from --only=bellrings.
- h2 to h4 are from scratch copies of check_bell_shots.gd and check_barrel_shots.gd (not committed), with a snapshot added
  0.15 s into the shot and 0.3 s after it struck.

What each shows:
1. h1_bell_rings_round_its_foot.png: a Mage a step from the Muffled Bell. Its cyan rings lie round the bell's own foot, under its
   arch; "MUFFLED BELL / STRIKE TO BEGIN" stands over it.
2. h2_ranger_shot_starts_the_hush.png: the Ranger beside the Muffled Bell, his arrow just loosed at it. The message lines say "The
   Hush pours out of the Muffled Bell. Ring the 5 bells before it is too late!" The quest's line "THE CLAPPER / RING EVERY BELL IN
   TIME" is at the left. The bell's ring round its foot is cyan.
3. h3_the_hush_after_the_shot.png: 0.3 s after. The bar "RING THE BELLS 0 / 5 1:15" is at the top, the Hush's white ring spreads
   round the bell, and arrows point off-screen to the other bells.
   - The message lines repeat "The Hush pours out ..." three times, from the check's earlier shots in the same run, not from play.
4. h4_barrel_broken_by_arrow.png: the Ranger aiming along an axis, a barrel at the middle-right broken where it stood (staves and
   a heap of gold, a puff of dust).
   - An earlier frame of the same run (an urn at the foot of the screen) shows an urn breaking the same way.

## NOT RUN

- The whole suite.
- --only=bellrings with any switch.
- A real phone.

## NOT SURE OF

- The picture copy of bellshots, run at phone size with the snapshots, gave "BELLSHOTS: 8 checks, 1 wrong [4]": "the Mage's beam
  ... an awake bell: along rings, at an angle NOTHING".
- The plain run (b) gave 8 / 0. I take it to be the snapshots' pauses in the middle of the beam's bite (the beam is held, not
  thrown), not the game, but it was not run again to show it.
