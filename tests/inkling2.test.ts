// THE INKLING REDRAWN (art/inkling2_sculpt.ts, art/inkling2_moves.ts): measured before it is shown: its lists as long as the game's,
// its rake landing on the game's moment (0.6 s, its claws down before it); its arms their own length, never stretched; a planted claw
// never sliding as it scuttles (Movement 8), the ground carried off as the game carries it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARM_FORE, ARM_UP, REACH, armsOf, shoulderOf } from '../src/art/inkling2_sculpt';
import { IK_CLIPS, LASH, poseAt } from '../src/art/inkling2_moves';
import { sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

test("inkling2: its lists as long as the game has them (godot/assets/monsters/lists.json \"inkling\"), its rake on the game's moment", () => {
  const want: Record<string, [number, number]> = { idle: [28, 10], walk: [10, 12], attack: [40, 30], die: [37, 20], reel: [12, 30], melt: [28, 30], rise: [34, 30] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(IK_CLIPS[k].frames, n, `${k} frames`);
    assert.equal(IK_CLIPS[k].fps, fps, `${k} fps`);
  }
  const q = poseAt(IK_CLIPS.attack, LASH.hit);
  assert.ok(q.handL[2] < 4 && q.handR[2] < 4 && q.handL[0] > 12, 'its claws down before it at the rake');
});

for (const name of Object.keys(IK_CLIPS)) {
  test(`inkling2 ${name}: its arms their own length; a planted claw never sliding`, () => {
    const c = IK_CLIPS[name];
    let prev: ReturnType<typeof poseAt> | null = null;
    for (let i = 0; i < c.frames; i++) {
      const q = poseAt(c, i / c.fps);
      const A = armsOf(q);
      for (const s of [1, -1] as const) {
        assert.ok(Math.abs(len(sub(A[s].elbow, A[s].top)) - ARM_UP) < 0.05, `${name} ${i}: upper arm`);
        const asked = len(sub(s > 0 ? q.handL : q.handR, shoulderOf(q, s)));
        if (q.melt < 0.3) assert.ok(asked <= REACH + 0.8, `${name} ${i}: claw asked ${asked.toFixed(1)} from its shoulder (reach ${REACH.toFixed(1)})`);
      }
      if (prev && name === 'walk') {
        const by = c.carry ? c.carry(i / c.fps) - c.carry((i - 1) / c.fps) : 0;
        for (const k of ['handL', 'handR'] as const) {
          const a = prev[k];
          const b = q[k];
          if (a[2] <= 1.25 && b[2] <= 1.25) assert.ok(Math.hypot(b[0] - a[0] + by, b[1] - a[1]) < 0.6, `${name} ${i}: ${k} slid`);
        }
      }
      prev = q;
    }
  });
}
void ARM_FORE;
