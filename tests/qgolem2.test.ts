// THE QUARRY GOLEM REDRAWN (art/qgolem2_sculpt.ts, art/qgolem2_moves.ts): the hard limits of How art is made 11, measured on every frame
// of every move it has, before it is shown: its arms never stretched (no fist asked for further than its arm reaches), its feet never
// sliding on the floor, its fists never inside its body; its moves as long as the game's lists, landing on the game's moments.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARM_FORE, ARM_UP, REACH, jointsOf, shoulderOf, trunkOf } from '../src/art/qgolem2_sculpt';
import type { QgPose } from '../src/art/qgolem2_sculpt';
import { BOULDER, HAMMER, QG_CLIPS, poseAt } from '../src/art/qgolem2_moves';
import { sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const frames = (name: string): { i: number; q: QgPose }[] => {
  const c = QG_CLIPS[name];
  return Array.from({ length: c.frames }, (_, i) => ({ i, q: poseAt(c, i / c.fps) }));
};

test('qgolem2: its lists as long as the game has them (godot/assets/monsters/lists.json "qgolem")', () => {
  const want: Record<string, [number, number]> = { idle: [16, 8], walk: [12, 8], attack: [61, 30], die: [27, 20], reel: [10, 30], setOff: [19, 30], halt: [19, 30], throw: [82, 30], rolling: [12, 26.197812521451517] };
  for (const [k, [n, fps]] of Object.entries(want)) {
    assert.equal(QG_CLIPS[k].frames, n, `${k} frames`);
    assert.ok(Math.abs(QG_CLIPS[k].fps - fps) < 1e-6, `${k} fps ${QG_CLIPS[k].fps}`);
  }
  // (its hammer lands on the game's moment; its boulder let go on the game's)
  assert.equal(QG_CLIPS.attack.slam, HAMMER.hit);
  assert.equal(QG_CLIPS.throw.boulderUntil, BOULDER.hurl);
});

for (const name of Object.keys(QG_CLIPS).filter((n) => n !== 'rolling')) {
  test(`qgolem2 ${name}: every arm its own length, never stretched`, () => {
    for (const { i, q } of frames(name)) {
      const J = jointsOf(q);
      for (const s of [1, -1] as const) {
        const { top, elbow, fist } = J.arm[s];
        assert.ok(Math.abs(len(sub(elbow, top)) - ARM_UP) < 0.3, `${name} ${i}: upper arm ${len(sub(elbow, top)).toFixed(2)}`);
        assert.ok(Math.abs(len(sub(fist, elbow)) - ARM_FORE) < 0.3, `${name} ${i}: forearm ${len(sub(fist, elbow)).toFixed(2)}`);
        // (a fist asked for further than its arm reaches would be pulled short of where its move means it: never)
        const asked = len(sub(s > 0 ? q.handL : q.handR, shoulderOf(q, s)));
        assert.ok(asked <= REACH + 0.6, `${name} ${i}: ${s > 0 ? 'left' : 'right'} fist asked ${asked.toFixed(1)} from its shoulder (its reach ${REACH.toFixed(1)})`);
      }
    }
  });
  test(`qgolem2 ${name}: its fists never inside its body`, () => {
    for (const { i, q } of frames(name)) {
      if ((q.burst ?? 0) > 0) continue;
      const T = trunkOf(q);
      const J = jointsOf(q);
      for (const s of [1, -1] as const) {
        const f = J.arm[s].fist;
        // (its chest and belly: a box about its chest's own lengths)
        const c = T([0, 0, 0]);
        const fw = sub(T([1, 0, 0]), c);
        const lw = sub(T([0, 1, 0]), c);
        const uw = sub(T([0, 0, 1]), c);
        const v = sub(f, c);
        const loc = [v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2], v[0] * lw[0] + v[1] * lw[1] + v[2] * lw[2], v[0] * uw[0] + v[1] * uw[1] + v[2] * uw[2]];
        const inside = Math.abs(loc[0]) < 11 && Math.abs(loc[1]) < 14 && loc[2] > 40 && loc[2] < 68;
        assert.ok(!inside, `${name} ${i}: ${s > 0 ? 'left' : 'right'} fist inside its body at ${loc.map((x) => x.toFixed(1)).join(',')}`);
      }
    }
  });
  test(`qgolem2 ${name}: its feet grip the floor (a foot on it does not slide)`, () => {
    const c = QG_CLIPS[name];
    let prev: QgPose | null = null;
    for (const { i, q } of frames(name)) {
      if (prev && (q.burst ?? 0) <= 0) {
        for (const k of ['footL', 'footR'] as const) {
          const a = prev[k];
          const b = q[k];
          if (a[2] <= 4.05 && b[2] <= 4.05) {
            const by = c.carry ? c.carry(i / c.fps) - c.carry((i - 1) / c.fps) : 0;
            const moved = Math.hypot(b[0] - a[0] + by, b[1] - a[1]);
            assert.ok(moved < 0.6, `${name} ${i}: ${k} slid ${moved.toFixed(2)}`);
          }
        }
      }
      prev = q;
    }
  });
}
