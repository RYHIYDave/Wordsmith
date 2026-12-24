// THE CENSOR'S ENTRANCE (src/art/censor_scene.ts): what cannot be seen by looking at a film once.
//   node --import tsx --test tests/censor_entrance.test.ts
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
import { BRUSH_LONG, brushOf, nearer } from '../src/art/censor2_sculpt';
import * as M from '../src/art/censor_scene';
import type { V3 } from '../src/art/skeleton';

const F = 1 / 30;
const all = (from: number, to: number): number[] => Array.from({ length: Math.round((to - from) / F) }, (_, i) => from + i * F);
const handsOf = (s: number): { R: V3; L: V3 } => {
  const p = M.momentAt(s).pose;
  const B = brushOf(p);
  const R: V3 = [p.handR[0] + p.hip[0], p.handR[1] + p.hip[1], p.handR[2] + p.hip[2]];
  return { R, L: [0, 1, 2].map((i) => R[i] + B.axis[i] * p.twoHand * 30) as unknown as V3 };
};

test('1. at the page his brush is on the line, in every frame', () => {
  for (const s of all(-M.WORK, M.TURN)) {
    const m = M.momentAt(s);
    const tip = M.seen(brushOf(m.pose).tip, m.pose.turn);
    const q = s < 0 ? M.workAt(s + M.WORK) : M.tipAt(s);
    assert.ok(Math.hypot(tip[0] + m.feet - q.x, tip[1] - q.y) < 0.5, `${s.toFixed(2)} s`);
  }
});
test('2. no arm is longer than it is, and the butt of the brush never goes into him at the page', () => {
  for (const s of all(-M.WORK, M.LONG)) {
    const p = M.momentAt(s).pose;
    const { R, L } = handsOf(s);
    for (const [h, side] of [[R, -1], [L, 1]] as const) {
      const a = M.onBody(p, [-0.5, side * 21.5, 85 + p.breath]);
      assert.ok(Math.hypot(h[0] - a[0], h[1] - a[1], h[2] - a[2]) <= 41.05, `${s.toFixed(2)} s, side ${side}`);
    }
    if (s < M.TURN) assert.ok(brushOf(p).butt[0] - p.hip[0] > 2, `${s.toFixed(2)} s`);
  }
});
test('3. nothing jumps: his work comes round to where it began and goes on into the scene; his hands move by steps but where the screen is white', () => {
  const step = (a: number, b: number): number => {
    const [x, y] = [M.momentAt(a), M.momentAt(b)];
    const [p, q] = [M.seen(handsOf(a).R, x.pose.turn), M.seen(handsOf(b).R, y.pose.turn)];
    return Math.hypot(p[0] + x.feet - q[0] - y.feet, p[1] - q[1]);
  };
  for (const s of all(-M.WORK, M.STRIKE - F)) if (Math.abs(s + F - M.NAME) > F) assert.ok(step(s, s + F) < 16, `${s.toFixed(2)} s: ${step(s, s + F).toFixed(1)}`);
  assert.ok(step(-1e-4, 1e-4) < 1);
});
test('4. he stops half way through the third line, and is still before he looks round', () => {
  assert.ok(M.tipAt(M.C).x > M.LINE_X[0] + 60 && M.tipAt(M.C).x < M.LINE_X[1] - 60);
  assert.deepEqual(M.momentAt(M.C + 0.02).pose.handR, M.momentAt(M.TURN - 0.02).pose.handR);
});
test('5. ONE BRUSH through his haul, his stroke and what comes after: as long as ever, both hands on it; bigger only as it is nearer', () => {
  for (const s of all(M.HAUL, M.LONG)) {
    const p = M.momentAt(s).pose;
    const B = brushOf(p);
    assert.ok(Math.abs(Math.hypot(...B.tip.map((v, i) => v - B.butt[i])) - BRUSH_LONG) < 0.01);
    assert.ok(!p.noBrush && Math.abs(p.twoHand) * 30 > 27, `${s.toFixed(2)} s: both hands`);
    assert.ok(p.grip * BRUSH_LONG + p.twoHand * 30 > 1, `${s.toFixed(2)} s: his left hand is on the shaft`);
  }
  const k = (u: number): number => { const p = M.momentAt(M.STRIKE + u).pose; const h = [0, 1, 2].map((i) => p.handR[i] + p.hip[i]) as unknown as V3; return nearer(brushOf(p).base, h, p.turn, p.near ?? 0).k; };
  const mid = M.OUT + M.ACROSS / 2;
  for (let u = 0; u < M.OUT + M.ACROSS + 0.1; u += 1 / 60) assert.ok(k(u) <= k(mid) + 0.35, `${u.toFixed(3)} s`);
  assert.ok(Math.abs(k(0) - 1) < 0.01 && k(mid) > 2 && k(0.5) < 1.01);
});
test('6. the hair is on the letters from the first to the last, going one way, and he begins and ends as he read it', () => {
  let x = -Infinity;
  for (let u = M.OUT + 1 / 60; u < M.OUT + M.ACROSS + 1e-6; u += 1 / 60) {
    const p = M.momentAt(M.STRIKE + u).pose;
    const at = M.hairAt(p, p.turn);
    assert.ok(Math.abs(at[1] - M.NAME_Y) < 1 && at[0] >= x, `${u.toFixed(3)} s: ${at}`);
    if (x === -Infinity) assert.ok(at[0] < -176);
    x = at[0];
  }
  assert.ok(x > 176);
  const [a, b] = [M.momentAt(M.HAUL - 1e-4).pose, M.momentAt(M.HAUL + 1e-4).pose];
  assert.ok(Math.hypot(...brushOf(a).tip.map((v, i) => v - brushOf(b).tip[i])) < 1.5);
  assert.ok(Math.abs(a.headTurn + a.twist - b.headTurn - b.twist) < 1.5 && Math.abs(a.headUp - b.headUp) < 1 && Math.abs((a.headTilt ?? 0) - (b.headTilt ?? 0)) < 1);
});
