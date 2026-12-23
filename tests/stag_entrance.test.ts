// THE HOLLOW STAG'S ENTRANCE (src/art/stag_scene_move.ts): what can be measured of it. npx tsx --test tests/stag_entrance.test.ts
// @ts-ignore
import test from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { STAND0, stagPainted } from '../src/art/hollow_stag';
import { END, REAR_UP, T, himPainted, measured, poseAt, rootOf } from '../src/art/stag_scene_move';
import { turn } from '../src/art/hollow_stag';
import type { V3 } from '../src/art/skeleton';

const floor = (t: number, i: number): V3 => { const r = rootOf(t, 'r'); const p = turn(poseAt(t, 'r').feet[i], r.phi, 0, 0); return [p[0] + r.x, p[1] + r.y, p[2]]; };

test('1. a hoof on the floor stays on its spot, and none goes under it', () => {
  for (let i = 0; i < 4; i++) for (let t = T.open; t < T.end - 1 / 30; t += 1 / 60) {
    const a = floor(t, i), b = floor(t + 1 / 60, i);
    assert.ok(a[2] > -0.01, `hoof ${i} under the floor at ${t.toFixed(2)}`);
    if (a[2] < 0.05 && b[2] < 0.05) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.7, `hoof ${i} slides ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2)} at ${t.toFixed(2)}`);
  }
});
test('2. he comes out of the tree and never through its wood; no leg longer than its bones', () => {
  for (let t = T.opened - 0.2; t < T.end; t += 1 / 15) {
    const m = measured(t);
    assert.ok(m.gap > 1, `${m.what}: ${m.gap.toFixed(1)} at ${t.toFixed(2)}`);
    assert.ok(m.over < 3.6, `a leg ${m.over.toFixed(1)} too long at ${t.toFixed(2)}`);
  }
});
test('3. reared about fifty degrees and held; his last pose is his fight\'s own stand', () => {
  assert.ok(REAR_UP >= 45 && REAR_UP <= 55);
  assert.ok(T.down - T.up >= 0.85, 'held near a second');
  assert.ok(T.hit - T.down <= 0.16, 'and down quickly');
  assert.deepEqual(poseAt(T.end, 'r').feet, STAND0.feet);
  assert.equal(END.phi, 45);
  // (the last frame drawn before it differs little from it)
  const a = himPainted(T.end - 1 / 30, 'r', true).px;
  const b = stagPainted('stand', 0, 'sideR').px;
  const n = (p: { d: Uint8ClampedArray | Uint8Array }): number => { let k = 0; for (let i = 3; i < p.d.length; i += 4) if (p.d[i]) k++; return k; };
  assert.ok(Math.abs(n(a) - n(b)) / n(b) < 0.04, `${n(a)} dots, then ${n(b)}`);
});
test('4. nothing cyan on him, nothing cut off by his picture', () => {
  for (const side of ['r', 'l'] as const) for (const t of [0, 1.3, 2.6, 3.4, 4.4, 5.2, 5.6, 6.5, 7.1, 7.6]) {
    const p = himPainted(t, side, t >= T.out).px;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const i = (y * p.w + x) * 4;
      if (!p.d[i + 3]) continue;
      assert.ok(x > 0 && y > 0 && x < p.w - 1 && y < p.h - 1, `cut off at ${t}`);
      assert.ok(!(p.d[i + 1] > 150 && p.d[i + 2] > 150 && p.d[i] < 110), `cyan at ${t}`);
    }
  }
});
