// THE HOLLOW STAG PAINTED ANEW (art/stag_bull.ts, stag_bull_moves.ts, stag_anew_scene.ts): the same fight, the same times; the whole body in every move; his eye alone has its colours.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import { readFileSync } from 'node:fs';
import { IVORY, bullBones } from '../src/art/stag_bull';
import { SB_LISTS, SB_MOVES, carried, looseOf, poseAt, shownAs } from '../src/art/stag_bull_moves';
import { scenePose } from '../src/art/stag_anew_scene';
import { GORE9_HIT, CLOSE_HIT } from '../src/art/stag_action';
import { T } from '../src/art/stag_scene_move';
import { len, sub } from '../src/art/skeleton';

const json = (f: string): any => JSON.parse(readFileSync(`godot/assets/monsters/${f}.json`, 'utf8'));
test('his lists are as long as today\'s, from every side', () => {
  const was = json('stag').lens[0] as number[], now = json('stag_anew').lens as number[][];
  assert.equal(now.length, 8);
  for (const l of now) assert.deepEqual(l, was);
  assert.deepEqual(SB_LISTS.map((l) => SB_MOVES[l].n), was);
});
test('the pictures his blows land on are painted for themselves', () => {
  for (const [l, t] of [['attack', GORE9_HIT], ['close', CLOSE_HIT], ['charge', 32 / 30]] as const) { const i = Math.round(t * 30); assert.equal(shownAs(l, i), i); assert.equal(shownAs(l, i - 1), i - 1); }
});
test('no leg is stretched', () => {
  for (const l of SB_LISTS) for (let i = 0; i < SB_MOVES[l].n; i++) bullBones(poseAt(l, i / SB_MOVES[l].fps)).legs.forEach((L, k) => assert.ok(len(sub(L[2], L[0])) <= (k < 2 ? 46 : 44) * 1.12, `${l} ${i} leg ${k}: ${len(sub(L[2], L[0]))}`));
});
test('he never stands: from one tenth of a second to the next some part of him moves', () => {
  const at = (t: number): number[] => { const B = bullBones(poseAt('idle', t)); return [...B.H.at, ...B.H.q([0, 60, 90]), ...B.legs.flatMap((L) => [...L[4]]), ...B.W([20, 0, 100])]; };
  for (let t = 0; t < 2.4; t += 0.1) { const a = at(t), b = at(t + 0.1); assert.ok(Math.max(...a.map((v, i) => Math.abs(v - b[i]))) > 1.2, `${t.toFixed(1)}`); }
});
test('running, a hoof on the ground stays where it is', () => {
  for (const [k, a, b] of [[0, 0.54, 0.595], [2, 0.6, 0.66]] as const) { const x = (t: number): number => poseAt('walk', t).feet[k === 2 ? 3 : k][0] + carried('walk', t); assert.ok(Math.abs(x(a) - x(b)) < 5, `${k}: ${x(a)} ${x(b)}`); }
});
test('at the gore\'s height both his forefeet are off the earth, both hind ones on it; in the crash the other way about', () => {
  const g = poseAt('attack', 1.05).feet, c = poseAt('charge', 1.537 + 0.12 + 0.13).feet;
  assert.ok(g[0][2] > 20 && g[1][2] > 20 && g[2][2] < 1 && g[3][2] < 1);
  assert.ok(c[0][2] < 1 && c[1][2] < 1 && c[2][2] > 40 && c[3][2] > 40);
});
test('what hangs from him is flung, never longer than it is; the eye swings in its net, never out of it', () => {
  for (const l of ['attack', 'charge', 'walk'] as const) for (const L of looseOf(l)) { for (const h of L.hang) assert.ok(Math.abs(len([h[0], h[1], h[2] - 1]) - 1) < 1e-6); assert.ok(len(L.swing) <= 5.001); }
});
test('his eye\'s six colours are the first of the list; it turns up white only as he bellows', () => {
  assert.equal(new Set(IVORY.map(String)).size, 6);
  const L = json('stag_anew_lists');
  assert.equal(L.eyes.length, 8);
  SB_LISTS.forEach((l, i) => assert.equal(L.eyes[0][i].length, SB_MOVES[l].n * 2));
  assert.deepEqual(Object.keys(L.white), ['bellow']);
});
test('the ribs are shut till he rears, and the scene ends on his fight\'s own stand', () => {
  assert.equal(scenePose(T.falls[1]).lid, 1);
  assert.equal(scenePose(6.5).lid, 0);
  const a = scenePose(T.end), b = poseAt('idle', 0);
  for (const k of ['x', 'z', 'pitch', 'bend'] as const) assert.ok(Math.abs(a[k] - b[k]) < 0.01, k);
});
