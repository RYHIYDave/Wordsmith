# Release check, 23 Dec: NOT CLEAN

The game itself passed everything. One unit test of the Headsman's fails on this commit and passed on the live one.

Stood on ffb1703f (the live game d5d9bd81 and the Chained One's entrance). Nothing changed. No switch given to any run:
`xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- <check> --phone=1266x585 --touch=1`.

| What ran | Its own last line | SCRIPT ERROR |
|---|---|---|
| `--only=bossintro --bosskind=chained`, floor3v4, whole with retries | `BOSSINTRO: 26 checks, 0 wrong` | 0 |
| the same, film mode, floor3v4_n2 | `BOSSINTRO: 17 checks, 0 wrong` | 0 |
| the same, film mode, floor3v4_n3 | `BOSSINTRO: 17 checks, 0 wrong` | 0 |
| `--only=bossintro --bosskind=headsman` | `BOSSINTRO: 28 checks, 0 wrong` | 0 |
| `--only=boss --floor=3` | `BOSS floor 3: dead true` | 0 |
| `--only=boss --floor=2` | `BOSS floor 2: dead true` | 0 |
| `tests/chained_entrance.test.ts` | `# pass 9`, `# fail 0` | |
| `tests/headsman2_entrance.test.ts` | `# pass 9`, **`# fail 1`** | |
| `npx tsc --noEmit` | 30 errors, the same 30 as on d5d9bd81 | |

**The failing test.** `1. nothing of the game imports them`: `src/art/chained_scene.ts:24` takes `along1` from `./headsman2_scene`, and
the test (`tests/headsman2_entrance.test.ts:59`) lets no file of `src` but the Headsman's own import his. It passes on d5d9bd81, before
the Chained One's scene. No fault a player can meet: `chained_scene.ts` is only used by the bake, its sheets and its tests
(and `src/dev/chained_look_scene.ts`). To mend: move `along1` to a file of its own, or let the test allow `chained_scene.ts`. Not done
here: this check changes nothing.

**By itself.** Every entrance run printed, before the check touched anything, `switches as the run began: BOSS_INTROS true,
BOSS_INTROS_ON_RETRY false`. The check then sets BOSS_INTROS itself for its passes, so the default is proven by that line.

**One run made twice.** The first `--only=boss --floor=3` was killed (exit 137) as the machine ran out of memory with six games open at
once; it had printed no error. Run again with fewer beside it, it finished: the line above.

**The sheet** (`release-check/chained_entrance.png`, floor3v4_n2, film mode, six moments). Read at once: a chained prisoner hauling on
two pillars, the pillars cracking, the burst with him flung free, his line, his first step, his name over the fight. Arms thrown up at
the burst, not level; feet on the floor; nothing cut off or lost in the dark. Small: the box of "Mmmph... FREE..." touches his raised
hand. Only these six moments were looked at, not every frame.
