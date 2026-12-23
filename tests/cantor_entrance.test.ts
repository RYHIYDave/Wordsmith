// THE CANTOR'S ENTRANCE SCENE (src/art/cantor_scene.ts): moves seen only in his entrance (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md).
// None strikes, so none has a force card (docs/art/ATTACK_STANDARD.md 10); every movement rule holds.
//   1. EVERY BOSS CHECK (src/art/boss_checks.ts) on each, every frame: nothing through him, feet that grip, nothing in the floor, no jerks;
//   2. his right hand never off his staff, neither arm stretched;
//   3. one move into the next with no jump, the walk's and the waits' last their first, and the last of all his fight's own stand;
//   4. never cyan.
//   run: npx tsx --test tests/cantor_entrance.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
import { CANTOR, staffOf } from '../src/art/cantor';
import { CANTOR_ENTRANCE as MOB, CS, stopOn } from '../src/art/cantor_scene';
import { checkBoss, findingsSaid } from '../src/art/boss_checks';
import { TILE3, paintMobOn, posedOfMob, skeletonAt } from '../src/art/new_mobs3';
import { sideStage } from '../src/art/mob_turned';
import type { Skeleton, V3 } from '../src/art/skeleton';
import { cantorShape } from './cantor_shape';

const test = nodeTest as (name: string, fn: () => void) => void;
const assert = nodeAssert as { ok(v: unknown, m?: string): void; equal(a: unknown, b: unknown, m?: string): void; deepEqual(a: unknown, b: unknown, m?: string): void };
const MOVES = Object.keys(MOB.more!);
const longOf = (k: string): number => { const q = MOB.more![k].motion.keys; return q[q.length - 1].at; };
const gap = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const JOINTS = ['pelvis', 'ribs', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const;
const apart = (a: Skeleton, b: Skeleton): number => Math.max(...JOINTS.map((j) => gap(a[j] as V3, b[j] as V3)));

test('every boss check on each of his moves', () => {
  const found = checkBoss(MOB, cantorShape(), MOVES).filter((f) => !(f.move === 'stop' && f.kind === 'slide'));
  assert.deepEqual(findingsSaid(found), []);
});
test('as he stops, his front foot stays where it came down (he still comes on: the checks above do not know how far)', () => {
  const x = (t: number): number => (skeletonAt(MOB, 'stop', t).ankleR as V3)[0] + stopOn(t) * TILE3;
  for (let t = 0; t <= CS.stop; t += 1 / 30) assert.ok(Math.abs(x(t) - x(0)) < 1.0, `${t.toFixed(2)}: ${(x(t) - x(0)).toFixed(2)}`);
});
test('his hand on his staff, his arms never stretched', () => {
  for (const k of MOVES) for (let t = 0; t <= longOf(k) + 1e-6; t += 1 / 30) {
    const s = skeletonAt(MOB, k, t);
    const q = posedOfMob(MOB, k, t);
    const { foot, up } = staffOf(s, q);
    const rel: V3 = [s.handR[0] - foot[0], s.handR[1] - foot[1], s.handR[2] - foot[2]];
    const on = rel[0] * up[0] + rel[1] * up[1] + rel[2] * up[2];
    assert.ok(gap(rel, [up[0] * on, up[1] * on, up[2] * on]) < 0.05, `${k} ${t.toFixed(2)}: his hand is on it`);
    assert.ok(gap(s.handR, [q.rhx, q.rhy, q.rhz]) < 0.6, `${k} ${t.toFixed(2)}: his arm reaches (${gap(s.handR, [q.rhx, q.rhy, q.rhz]).toFixed(2)} short)`);
  }
});
test('one move into the next with no jump', () => {
  const at = (k: string, t: number): Skeleton => skeletonAt(MOB, k, t);
  const joins: [string, number, string, number][] = [['idle', 0, 'idle', longOf('idle') - 1e-4], ['march', 0, 'march', CS.round - 1e-4], ['march', 0, 'stop', 0], ['stop', CS.stop, 'strike', 0],
    ['strike', CS.strike, 'lift', 0], ['lift', CS.lift, 'hold', 0], ['hold', 0, 'last', 0]];
  for (const [a, ta, b, tb] of joins) assert.ok(apart(at(a, ta), at(b, tb)) < 1.0, `${a} into ${b}: ${apart(at(a, ta), at(b, tb)).toFixed(2)}`);
  const end = apart(at('last', CS.last), skeletonAt(CANTOR, 'stand', 0));
  assert.ok(end < 0.6, `the last is his fight's stand: ${end.toFixed(2)}`);
});
test('never cyan', () => {
  for (const k of MOVES) {
    const d = paintMobOn(MOB, k, longOf(k) * 0.6, sideStage(MOB, 'toward')).px.d;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && d[i + 1] > d[i] + 40 && d[i + 2] > d[i] + 40) n++;
    assert.equal(n, 0, k);
  }
});
