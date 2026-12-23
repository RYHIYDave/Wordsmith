// THE PHYSICIAN'S ENTRANCE (src/art/physician_scene.ts): the cane on the boards at the knock; no list jumping; the work a loop; his last picture his
// fight's stand; nothing of his at his hips but what his fight's stand has there.   npx tsx --test tests/physician_entrance.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
import { PH_BODY, PH_REST, physicianStand } from '../src/art/physician';
import { BLADE, FOLD, KNOCK, LISTS, ferruleAt, himAt } from '../src/art/physician_scene';
import type { List } from '../src/art/physician_scene';
import { bonesAt, solve } from '../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../src/art/skeleton';

const at = (l: List, t: number): Skeleton => solve(PH_BODY, { ...PH_REST, ...himAt(l, t).pose } as Posed);
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ends = (s: Skeleton): V3[] => [s.head, s.handL, s.handR, s.pelvis];

test('the ferrule is on the boards at the knock and while he leans in, and over them before it', () => {
  assert.ok(Math.abs(ferruleAt('struck', 0)[2] - 0.6) < 0.4);
  for (let t = 0; t <= 0.5; t += 0.05) assert.ok(Math.abs(ferruleAt('lean', t)[2]) < 2.5, `lean ${t}: ${ferruleAt('lean', t)[2]}`);
  assert.ok(ferruleAt('raise', KNOCK - 2 / 30)[2] > 25);
});
test('one list ends where the next begins, and his work goes round', () => {
  for (const [a, ta, b, tb] of [['raise', KNOCK, 'struck', 0], ['struck', 0, 'lean', 0], ['idle', 4, 'idle', 0]] as const)
    ends(at(a, ta)).forEach((p, i) => assert.ok(far(p, ends(at(b, tb))[i]) < 1.2, `${a} to ${b}: ${far(p, ends(at(b, tb))[i])}`));
});
test('nothing jumps inside a list but the knock and the cane going up and down', () => {
  for (const { name, fps, long } of LISTS)
    for (let i = 1; i < long * fps; i++) {
      const step = Math.max(...ends(at(name, i / fps)).map((p, k) => far(p, ends(at(name, (i - 1) / fps))[k])));
      assert.ok(step < (name === 'raise' ? 26 : 11), `${name} ${i}: ${step.toFixed(1)}`);
    }
});
test("he ends in his fight's own stand", () => {
  const s = solve(PH_BODY, bonesAt(physicianStand().keys, PH_REST, 0));
  ends(at('fold', FOLD)).forEach((p, i) => assert.ok(far(p, ends(s)[i]) < 1.5, `${i}: ${far(p, ends(s)[i])}`));
});
test('his hands stay at his chest and higher till the cane is planted, and the cane is never level at his waist', () => {
  for (const l of ['idle', 'look'] as const) for (let t = 0; t < 1.5; t += 0.05) for (const h of [at(l, t).handL, at(l, t).handR]) assert.ok(h[2] > at(l, t).pelvis[2] + 12, `${l} ${t}`);
  for (let t = BLADE - 0.2; t < FOLD; t += 0.02) {
    const s = at('fold', t);
    if (Math.abs(s.point[2]) < 0.5) assert.ok(s.handR[2] > s.pelvis[2] + 12, `fold ${t}: the hand ${s.handR[2] - s.pelvis[2]} over the hips, the cane level`);
  }
});
