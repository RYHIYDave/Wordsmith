// THE HOLLOW STAG PAINTED ANEW (art/stag_anew.ts, stag_anew_moves.ts, stag_anew_scene.ts): the same fight, the same hooves on the same spots; his eye alone has its colours.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import { readFileSync } from 'node:fs';
import { EYE, bonesOf } from '../src/art/stag_anew';
import { SA_LISTS, SA_MOVES, chainsOf, poseAt, shownAs } from '../src/art/stag_anew_moves';
import { scenePose } from '../src/art/stag_anew_scene';
import { GORE9_HIT, CLOSE_HIT, pose9 } from '../src/art/stag_action';
import { T } from '../src/art/stag_scene_move';
import { len, sub } from '../src/art/skeleton';

const json = (f: string): any => JSON.parse(readFileSync(`godot/assets/monsters/${f}.json`, 'utf8'));
test('his lists are as long as today\'s, from every side', () => {
  const was = json('stag').lens[0] as number[], now = json('stag_anew').lens as number[][];
  assert.equal(now.length, 8);
  for (const l of now) assert.deepEqual(l, was);
  assert.deepEqual(SA_LISTS.map((l) => SA_MOVES[l].n), was);
});
test('the pictures his blows land on are painted for themselves', () => {
  for (const [l, t] of [['attack', GORE9_HIT], ['close', CLOSE_HIT], ['charge', 32 / 30]] as const) { const i = Math.round(t * 30); assert.equal(shownAs(l, i), i); assert.equal(shownAs(l, i - 1), i - 1); }
});
test('a hoof on the ground stands where today\'s does, and no leg is stretched', () => {
  for (const l of ['attack', 'charge', 'close', 'walk', 'stare'] as const) for (let i = 0; i < SA_MOVES[l].n; i++) {
    const t = i / 30, A = poseAt(l, t), B = pose9(l, t), J = bonesOf(A).legs;
    if (l !== 'close') B.feet.forEach((f, k) => { if (f[2] < 0.05) assert.ok(Math.abs(A.feet[k][0] - f[0]) < 1e-6, `${l} ${i} ${k}`); });
    J.forEach((L, k) => assert.ok(len(sub(L.j[2], L.j[0])) <= (k < 2 ? 34 : 40) * 1.051, `${l} ${i} leg ${k}`));
  }
});
test('what hangs from him is never flung longer than it is', () => {
  for (const c of chainsOf('attack')) for (const h of c) assert.ok(len(sub(h[h.length - 1], h[0])) < 32);
});
test('his eye\'s six colours are the first of the list', () => {
  assert.equal(new Set(EYE.map(String)).size, 6);
  const L = json('stag_anew_lists');
  assert.equal(L.eyes.length, 8);
  SA_LISTS.forEach((l, i) => assert.equal(L.eyes[0][i].length, SA_MOVES[l].n * 2));
});
test('the ribs are shut till he rears, and the scene ends on his fight\'s own stand', () => {
  assert.equal(scenePose(T.falls[1]).lid, 1);
  assert.equal(scenePose(6.5).lid, 0);
  const a = scenePose(T.end), b = poseAt('idle', 0);
  for (const k of ['x', 'z', 'pitch', 'neck'] as const) assert.ok(Math.abs(a[k] - b[k]) < 0.01, k);
});
