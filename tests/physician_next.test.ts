// THE PHYSICIAN'S ENTRANCE, THE NEXT BED (src/art/physician_next.ts): his hands where they hold, his feet and his cane on the boards and never
// under them, no leap from one picture to the next, and his fight's own stand at its end.   node --import tsx --test tests/physician_next.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
import { caneOf, physicianStand, PH_BODY, PH_REST } from '../src/art/physician';
import { T, WRIST, caneEnd, deadAt, fromTable, himAt, onPicture, skeletonOf } from '../src/art/physician_next';
import { bonesAt, len, solve, sub } from '../src/art/skeleton';

const times = Array.from({ length: Math.round(T.OVER * 24) }, (_, i) => i / 24);
test('he holds the wrist till he lets it go, and takes the sheet by its edge', () => {
  for (const t of times.filter((q) => q < T.DROP)) assert.ok(len(sub(skeletonOf(himAt(t)).handL, fromTable(-135, WRIST))) < 1.5, `at ${t}`);
  assert.ok(deadAt(T.DROP - 0.01).held && !deadAt(T.SHEET).held);
  assert.equal(deadAt(T.COVER).over, 1);
});
test('his feet and his cane are never under the boards', () => {
  for (const t of times) {
    const q = himAt(t);
    const s = skeletonOf(q);
    for (const p of [s.toeL, s.toeR, s.heelL, s.heelR]) assert.ok(p[2] > -1.2, `a foot ${p[2].toFixed(1)} at ${t.toFixed(2)}`);
    if (q.cane) assert.ok(caneOf(s).tip[2] > -0.8, `the cane ${caneOf(s).tip[2].toFixed(1)} at ${t.toFixed(2)}`);
  }
});
test('nothing of him leaps: his head and his hands from one picture to the next', () => {
  let was: { h: [number, number]; l: [number, number]; r: [number, number] } | null = null;
  for (const t of times) {
    const q = himAt(t);
    const s = skeletonOf(q);
    const now = { h: onPicture(q.spin, s.head), l: onPicture(q.spin, s.handL), r: onPicture(q.spin, s.handR) };
    const far = (a: [number, number], b: [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (was) {
      assert.ok(far(now.h, was.h) < 9, `his head ${far(now.h, was.h).toFixed(1)} at ${t.toFixed(2)}`);
      assert.ok(far(now.l, was.l) < 17 && far(now.r, was.r) < 17, `a hand ${far(now.l, was.l).toFixed(1)} ${far(now.r, was.r).toFixed(1)} at ${t.toFixed(2)}`);
    }
    was = now;
  }
});
test('the cane is on the chain over the lamp all the while it has it, and he ends in his fight\'s stand', () => {
  // (the lamp's top is 88 over the boards as he hooks it, 72 or less as it comes off: boss_cines/physician.gd HIGH, _lamp_at; he stands 10 behind it)
  for (const t of times.filter((q) => q >= T.HOOK && q < T.FREE)) assert.ok(caneEnd(himAt(t))[1] < (t < T.GO ? -84 : -66), `the cane's end ${caneEnd(himAt(t))[1].toFixed(0)} at ${t.toFixed(2)}`);
  const a = skeletonOf(himAt(T.OVER));
  const b = solve(PH_BODY, bonesAt(physicianStand().keys, PH_REST, 0));
  for (const k of ['head', 'handL', 'handR', 'kneeL', 'kneeR', 'pelvis'] as const) assert.ok(len(sub(a[k], b[k])) < 0.6, `${k} ${len(sub(a[k], b[k])).toFixed(2)}`);
  assert.equal(himAt(T.OVER).cuffs, 0);
});
