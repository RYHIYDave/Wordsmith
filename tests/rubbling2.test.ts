// THE RUBBLING REDRAWN (art/rubbling2_sculpt.ts, art/rubbling2_moves.ts): measured before it is shown: its lists as long as the game's,
// its bite on the game's moment (shut, landed 0.408 tiles on, at 0.42 s); its legs each their own length; its feet never sliding on
// the floor (Movement 8), the scuttle's carried off as the game carries it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEMUR, TIBIA, legsOf, TILE3 } from '../src/art/rubbling2_sculpt';
import { RB_BITE, RB_CLIPS, poseAt } from '../src/art/rubbling2_moves';
import { sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

test("rubbling2: its lists as long as the game has them (godot/assets/monsters/lists.json \"rubbling\"), its bite on the game's moment", () => {
  const want: Record<string, [number, number]> = { idle: [8, 8], walk: [8, 24], attack: [25, 30], die: [17, 20], reel: [9, 30], emerge: [22, 30] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(RB_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(RB_CLIPS[k].fps, fps, `${k} fps`);
  }
  const q = poseAt(RB_CLIPS.attack, RB_BITE.hit);
  assert.ok(q.lid < 0.05, 'its lid shut at the bite');
  assert.ok(Math.abs(q.ahead - 0.408 * TILE3) < 0.5, `landed ${q.ahead.toFixed(1)} on`);
});

for (const name of Object.keys(RB_CLIPS)) {
  test(`rubbling2 ${name}: its legs their own length, its feet gripping the floor`, () => {
    const c = RB_CLIPS[name];
    let prev: ReturnType<typeof poseAt> | null = null;
    for (let i = 0; i < c.frames; i++) {
      const q = poseAt(c, i / c.fps);
      if ((q.scatter ?? 0) > 0) {
        prev = null;
        continue;
      }
      for (const [j, l] of legsOf(q).entries()) {
        assert.ok(Math.abs(len(sub(l.knee, l.root)) - FEMUR) < 0.05, `${name} ${i} leg ${j}: femur ${len(sub(l.knee, l.root)).toFixed(2)}`);
        const reach = len(sub(l.foot, l.root));
        assert.ok(reach <= FEMUR + TIBIA, `${name} ${i} leg ${j}: its foot ${reach.toFixed(1)} from its root, out of its reach`);
      }
      if (prev) {
        const by = c.carry ? c.carry(i / c.fps) - c.carry((i - 1) / c.fps) : 0;
        q.feet.forEach((f, j) => {
          const a = prev!.feet[j];
          if (a[2] <= 0.05 && f[2] <= 0.05) {
            const moved = Math.hypot(f[0] - a[0] + by, f[1] - a[1]);
            assert.ok(moved < 0.6, `${name} ${i}: foot ${j} slid ${moved.toFixed(2)}`);
          }
        });
      }
      prev = q;
    }
  });
}
