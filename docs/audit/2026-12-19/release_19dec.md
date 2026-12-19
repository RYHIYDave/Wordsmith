RELEASE 19 DEC: NOT CLEAN: tsc (tests/brute2.test.ts line 119: 4 new type errors brought in by fix/guardian-redraw; src/ itself is clean)

Branch release/19-dec, from main 0a446b77fff7bbe9c8c4915e11b006d44c89541f. Nothing pushed to main.

## AT THE TOP: what is not clean, or not as wanted

1. NOT CLEAN: `tsc --noEmit -p tsconfig.json`. Run twice, the same both times. tsc is not clean on main either: 21 lines there, 20 of them "Cannot find name 'node:test'" (TS2591) in tests/*.test.ts, and 1 in tests/eyespawn2.test.ts(53). On the release, 13 more lines:
   - 9 more of the same TS2591 kind, from the three new test files (guardian_grip, guardian_legs, guardian_swing_port). These are the same kind main already has.
   - 4 new TS18048 errors at tests/brute2.test.ts(119,28), (119,32), (119,78) and (119,99): "'a' is possibly 'undefined'" and the same for 'b'. The cause: `assert.ok` there is meant to narrow `a` and `b`, but with node's types unresolved `assert` is untyped, so it narrows nothing. Installing @types/node for the run (not saved) did not change this, because tsconfig does not pick node's types up.
   - src/ has no errors. Guardian commit 03bf53f18 claims "tsc clean in src", and that holds; tsc over the whole of tsconfig (src and tests) does not come out clean. The tests themselves pass under tsx (see below). Not mended here: the main chat decides.
2. NOT AS WANTED (count only): `--only=pillarshots` wanted "69 shots, 0 fell short". It gave "PILLARSHOTS DONE: 75 shots, 0 fell short", twice, on two different layings of floor 10 (pillar 2 stood at 446.53,141.53 in the first run and 436.53,153.53 in the second). No shot fell short. The count is the number of places a hero can shoot from, and that likely changes with each laying of floor 10. This is a guess: I did not trace it.
3. NOT AS WANTED until the run was changed: `--only=f10walk`, run with the command line given (`--phone=1266x585 --touch=1`). Every walkway came out WRONG: the hero never moved (0% of his pace, "NOT ACROSS" at the place he started from). The first, full run also measured main's old floor (BEFORE) and showed the same 0%. I stopped it before it ran out of time. The second run, `--phase=after`, gave the same result.
   - The cause is how the check is run, not the floor. check_f10walk.gd steers the hero through `h.auto_dir`, and with `--touch=1` the touch layer writes over that every frame. check_canyon_walls.gd switches touch off itself (`M._touch.on = false`); check_f10walk.gd does not.
   - Run at phone size without `--touch=1`: "F10WALK: 39 of 39 OK" (narrowest 3.96 tiles, longest stop 0 frames, slowest crossing 96% of his pace, 0 monsters not across). This is exactly the canyon-walls report's line.
   - The check itself was not changed.
4. FAILS, BUT ON MAIN TOO: `node tools/unit.mjs --changed` (see below) failed one file, tests/first5_bosses.test.ts test 10. It failed again when run alone. The error: "chained: declared 8 sides (render/monster_sides.ts) but its art has no toward, frontL, sideL, backL, away, side". The same file run on main 0a446b77 fails the same test with the same error. The release changes none of monster_sides.ts, bestiary.ts, first5_bosses.test.ts or facings.md. It is older than this release.
5. The switch sweep found nothing unexpected (below).

## 1. The merges (in order, each branch at the head named, a merge commit each)

| | Branch | Head (checked) | Merge commit |
|---|---|---|---|
| a | fix/canyon-walls | 3e8d7c1c7f1bfe681af3cb6d54209c74127a28fd | 01ba617b7d9704b644f12c6aef17b7c15fec584f |
| b | fix/guardian-redraw | 03bf53f18e5f6ee45af6c2e9ae5fd9f6771998b9 | 164ac5747b2545f6467a8b21d4c2424157b3fdfa |
| c | claude/happy-shannon-jfjx0w | 6cd7a0be2257a05d2b097ff2493ee8a8e0df0840 | ad9cde6efaeab61f7951a48d635f963290a5a807 |
| d | fix/audit-bugs | a062f66bef568b5361d52eeaa3bc1400c878c4d4 | e1e4976ca2b8e4a7526730c9575bf760ef20bfb3 |
| e | fix/audit-pictures | aabadd063e5456d924f249577ffeb5b949c64b62 | 6a2bf073830f3123429928045338ccf5f69fa4e8 |
| f | fix/audit-floor5 | 5490f0eda4477162877b0fac3398a258a65fda2a | 866efa7bf636d127aec27d81c7909c5ed543530f |
| g | fix/audit-checks | 55a2b6ac1e44268d7f104c61c008163078954ecc | d70333d2730f6c01d692fb26c55b54c84b14a6ae |

Then my own commit: 603bae0d00d9fe930f7c8a87dceb2de6186a3ccc, godot/scripts/act1/brute2.gd `static var GUARDIAN_REDRAW := true`. That is the only line it changes. KILT_MEND stays false.

CONFLICTS: one. In c, docs/art/ATTACK_STANDARD.md (add/add, b against c). Settled by the rule: c's text wins (`git checkout --theirs`). c also changed docs/art/RULEBOOK.md and CLAUDE.md with no conflict. All other merges went through on their own. main.gd, monsters.gd and check_glows.gd merged with no conflict. I read main.gd's diff against main: each branch's `--only=` lines and command-line switch lines (`--canyonwalls`, `--criercalls`, `--aimreach`, floorcost, shutsame, bigpics, and so on) are all there, each once.

After the merges the game starts with no script error. "SCRIPT ERROR" and "Parse Error" appear in no run's output, except the first two canyon-walls runs. Those two were mine and missing the check's `--starts=` file (a Nil iterated at check_canyon_walls.gd:155); with the file given, both ran clean. A fresh `--import` was run once before the merges and once after (the guardian4 sheets came in).

## 2. The checks (each one's own last line, against what was wanted)

All game runs: `xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=<check> --shots=<abs dir> --phone=1266x585 --touch=1`. The one exception is f10walk, as said above.

**The canyon walls** (docs/audit/2026-12-19/canyon-walls/README.md)
- `--only=canyonwalls --lay=floor8v3 --starts=<file>`: "CWALL DONE floor8v3: 678 runs, 47924 frames; 1 snags (0 dead stops of 3 frames or more) at 1 tiles; 1 slow frames". Wanted, from its report: 678 runs, 1 snag, 0 dead stops, 1 slow frame. THE SAME.
- `--only=canyonwalls --lay=floor7v3 --starts=<file>`: "CWALL DONE floor7v3: 564 runs, 41478 frames; 8 snags (0 dead stops of 3 frames or more) at 3 tiles; 9 slow frames". Its report: 606 runs, 7 snags, 0 dead stops. The starts files were made with `tools/canyon_walls.ts <laying> --mend --starts`, taking every third place as the report did. On floor 7 that picked fewer places than the report's run, and 1 more stutter turned up; there were 0 dead stops either way.
- `--only=f10walk` (`--phase=after`, without `--touch=1`): "F10WALK: 39 of 39 OK". Wanted 39 of 39. See the top for the run with touch.
- `--only=shootover --cls=ranger`: "SHOOTOVER DONE 35/35". Wanted 35/35.

**The Guardian** (body of 03bf53f18)
- tests/brute2.test.ts whole: 146 tests, 146 pass, 0 fail.
- tests/guardian_grip.test.ts: 12 of 12. tests/guardian_legs.test.ts: 20 of 20. tests/guardian_swing_port.test.ts: 3 of 3. Each was run on its own, from the repository's root, with tsx.
- `tsc --noEmit -p tsconfig.json`: NOT CLEAN, see the top.
- The force cards (`node tools/force_card.mjs docs/art/attacks/guardian/...`):
  - swing/force_3.json: "BOSS: PASS (21 of 21)", 1 of 1 pass.
  - slam/force.json: "BOSS: PASS (20 of 20)", 1 of 1 pass.
  - charge/force.json: "BOSS: FAIL (21 of 23) ... exceptions: 4". It fails only on `replaces`, two rows: bodyRange 1.72 against 2.01, and holdShort 4 against 3. The owner's ruling is printed at the top of charge/CARD.txt ("let go for this charge on its two rows, bodyRange, holdShort"). AS EXPECTED.
- `--only=guardian2`, three runs, the switch on as the release has it (the check also runs its own switch-off half): "GUARDIAN2: 15 checks, 0 wrong", three times. Wanted 15 of 15. In each run the switch-on line reads "drawn from the redrawn figure (guardian4)".

**The small bugs**
- `--only=wayopen --wayopen=f03_crank_gear`: "WAYOPEN DONE (open on, come on): 1, 0 WRONG". Wanted "1, 0 WRONG".
- `--only=plaincall`: "PLAINCALL DONE (CRIER_CALLS off): 4, 0 WRONG". Wanted "4, 0 WRONG".
- `--only=pillarshots`: "PILLARSHOTS DONE: 75 shots, 0 fell short", twice. Wanted "69 shots, 0 fell short" (see the top).
- `--only=meldrate`: "MELDRATE DONE: 5, 0 WRONG". Wanted "5, 0 WRONG".
- `--only=aimreach`: "AIMREACH DONE (switch off): 3, 0 WRONG". Wanted the same.

**The big pictures**
- `--only=words --cases=reap5`: "REAP5: 20 checks, 0 wrong" (the line before it: "REAP5 20 OK"). Wanted 20 of 20.
- `--only=bigpics`, WS_BIG_FLOORS="7 10": "BIGPICS floor 7: 95 pictures and 1 viewports looked at, 0 over 4096 a side" and "BIGPICS floor 10: 95 pictures and 1 viewports looked at, 0 over 4096 a side". Wanted 0 and 0.

**Levels 4 and 5**
- `--only=shutsame`: "SHUTSAME: 2403999 calls, 0 different". Wanted "<calls> calls, 0 different".

**The checks branch**
- `--only=bells --floor=11`: "BELLS DONE 12 checks, 0 wrong". Wanted 12, 0 wrong.
- `--only=title`: "TITLE: 16 checks, 0 wrong". Wanted 16, 0 wrong.
- `--only=shootover --cls=ranger`: "SHOOTOVER DONE 35/35". Wanted 35/35.
- `--only=wordsui`, once: "WORDSUI: 62 lines, 1 wrong: [41]". This is within the known 1 to 3 wrong (37, 38, 41) and does not make the release unclean.

**`node tools/unit.mjs --changed`**
- It was run on commit 603bae0d. This fresh copy had no earlier checked commit, so plain `--changed` fell back to the whole suite (547 files). That run never started a test: `tsx` was not on PATH ("spawn tsx ENOENT"). The whole suite is ruled out, so it was run once as `--changed --since 0a446b77` (what changed since main, and the core), with node_modules/.bin on PATH.
- Its last line: "UNIT DONE 603bae0d00: 27 files, 26 passed, 1 failed (0 passed alone)".
- .unit/603bae0d00/summary.txt: 27 files, 463 tests, only what changed and the core, 520 files not run. The one failure is first5_bosses.test.ts test 10, which fails on main too (see the top).

## 3. The switch sweep (every `static var NAME := true|false`, and `const NAME := true|false`, in godot/scripts, against main)

Changed or added against main:
- act1/brute2.gd `GUARDIAN_REDRAW := true` (new; on, as asked)
- act1/brute2.gd `KILT_MEND := false` (new; off, as asked)
- floor_map.gd `ROUND_ROCK := true` (new; on, as fix/canyon-walls brings it; floors 6 to 10)
- monsters.gd `FAST_DOORS := true` (new). Note: it is a `const`, not a `static var`, so it cannot be switched from the command line.
- monsters.gd `CRIER_CALLS := false` (new; off, as asked)
- touch.gd `AIM_REACH := false` (new; off, as asked)

Nothing else differs. Also new, and a number rather than a switch: brute2.gd `static var SWING_STRENGTH := 3` (how far the Guardian's swing throws the hero; 3 is the strength his commit asks for).

## 4. In the release behind a switch that is off

- KILT_MEND (brute2.gd): the mend of the hide on the green troll and the chieftain. It is not the Guardian's; his is always mended.
- CRIER_CALLS (monsters.gd): a call on a floor whose own file lays no plain monster of that kind. Off, such a call makes nothing, as on main.
- AIM_REACH (touch.gd): the aim changing at once to a nearer target in reach. Off, the aim behaves as on main.
- Every other switch is as it is on main.

## 5. A look at the Guardian in the built game

Four pictures, in docs/audit/2026-12-19/release/: guardian_standing.png, guardian_mid_swing.png, guardian_mid_slam.png, guardian_mid_charge.png.
- Each is a whole phone frame (1266 x 584) from the running game, with a 3x close-up of him beside it.
- They are frames of the guardian2 check's own film from the first run on this release: the switch on, figure `guardian` drawn from guardian4, on the floor where the check found his charge lane (The Queen's Eyrie).
- Frames used: standing 140 (`idle`), mid swing 184 (`swing`), mid slam 84 (`attack`), mid charge 300 (`charge`).

What I saw:
- Standing: the redrawn troll, not the old one. He is bigger, red, with blue-steel shoulders and bracers, an iron band and a belt of hanging tongues. Seen from behind and to his side (he is turned toward the hero). Both feet are on the floor. The club is not in view from this side.
- Mid swing: his arm thrown out to his left, the spiked club held. The hand is closed on the haft below the head, not off it. The hero's figure stands just behind his shoulder. That is the two figures drawn in turn, not a part of him passing through himself. Feet on the floor.
- Mid slam: the club raised high over his shoulder, the hand on the haft under the head. Body, hide and legs whole. Feet on the floor.
- Mid charge: seen from the front quarter, bent low and running. The club is held over his shoulder in his fist, the hand on the haft. Feet on the floor at the run's line. The hero's blade overlaps his front, again two figures drawn in turn.
- In none of the four did I see a hand off the haft, a part of him passing through another, a foot under the floor, or the old troll.
- Limits of this look:
  - His name and its lock sign sit over his head in every frame, so his face can only be judged in the charge.
  - Three of the four are from behind or the side. The facings not pictured here were not looked at.
  - The game's own effects (the hero's hits, the telegraph under him) are in the frames as the player sees them.

## 6. What a player will notice

- THE RED TROLL (the Guardian, a lair's champion on floors 1 to 5 and 7 to 10) is redrawn: a third bigger, in iron, painted from four sides, with a new swing, slam and charge. His blows now throw the hero: the swing 17.4 game px, the slam 12 and the charge 20, each with a 0.1 s hold.
- THE OUTDOOR FLOORS 6 TO 10 (ROUND_ROCK): the hero slides along the rock walls instead of catching on them (on floor 8, snags 1411 down to 1, according to its report). Lone half tiles on floor 7 no longer block him where nothing is drawn.
- FLOOR 3: the spare crank gear's fault is mended. The gear is dropped by the Stoker as he falls, and the way on opens at the Chained's fall.
- FLOOR 10: a thin shot (an arrow, a thrown axe) now strikes the pillars where it is stopped, as a blow does.
- The bits of the melds' effects come at the same rate whatever the frame rate.
- Floor 5 and other floors with many doors run faster (FAST_DOORS).
- The reaping creatures' word pictures are laid in two rows. They look the same.
- The rest is checks and documents only (the art rules' newest text, CLAUDE.md, the checks' own mends).

## 7. Not run, and why

- f10walk's BEFORE half (main's old floor) was not run to its end. It is measured and reported, not judged, and it would have run out of time. It also could not move the hero with `--touch=1`.
- The whole unit suite was not run (ruled out). Only what changed since main and the core were run, as above.
- No films and no bake were run, and nothing was paid for.
- package-lock.json and the four stray .uid files left by the import (check_aim_reach, check_meld_rate, check_pillar_shots, check_plain_call) are not committed.
