// THE CRIER'S ENTRANCE (src/art/crier_scene.ts): what the eye would catch and the game's own check cannot.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { CR_BODY } from '../src/art/crier';
import { crierActionMob } from '../src/art/crier_action';
import { checkBoss } from '../src/art/boss_checks';
import type { BossShape } from '../src/art/boss_checks';
import { CR_SHAPE } from '../src/art/crier_moves';
import type { Posed, Skeleton } from '../src/art/skeleton';
import { plantOf } from '../src/art/bosses3';
import { momentOf, paintMobOn, posedOfMob } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import * as S from '../src/art/crier_scene';

const mob = S.crierSceneMob();
const FR = 1 / 30;

test("his last drawn pose is his fight's own stand, as his fight has him seen: within a dot or two all over", () => {
  const C = S.SCENE_CANVAS;
  const fight = crierActionMob();
  const c2 = sideCanvas(fight, 'sideL');
  const a = paintMobOn(mob, 'act', S.LONG - S.ACT, S.sceneStage()).px;
  const b = paintMobOn(fight, 'stand', 0, sideStage(fight, 'sideL')).px;
  const box = (p: { w: number; h: number; has(x: number, y: number): boolean }, ax: number, ay: number): number[] => {
    const o = [1e9, 1e9, -1e9, -1e9];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.has(x, y)) { o[0] = Math.min(o[0], x - ax); o[1] = Math.min(o[1], y - ay); o[2] = Math.max(o[2], x - ax); o[3] = Math.max(o[3], y - ay); }
    return o;
  };
  const [p, q] = [box(a, C.ax, C.ay), box(b, c2.ax, c2.ay)];
  p.forEach((v, i) => assert.ok(Math.abs(v - q[i]) <= 4, `${p} ${q}`));
});

test('nothing of him is under the floor, and a foot that is down does not slide', () => {
  let was: Record<string, readonly number[]> = {};
  for (let t = 0; t <= S.LONG - S.ACT; t += FR) {
    const q = posedOfMob(mob, 'act', t);
    const m = momentOf(mob, mob.more!.act, t);
    for (const side of ['L', 'R'] as const) {
      const toe = side === 'L' ? m.s.toeL : m.s.toeR;
      assert.ok(toe[2] > -1.5, `${t.toFixed(2)} ${side} toe ${toe[2].toFixed(1)}`);
      const p = plantOf(CR_BODY, side, q, mob.stand.rest);
      const now = [p.at[0], p.at[1], toe[2]];
      const w = was[side];
      // (as he is thrown into the shout his back foot is driven back along the stones: that one slides)
      const thrown = t > S.SHOUT_AT - S.ACT - 0.1 && t < S.SHOUT_AT - S.ACT + 0.07;
      if (w && !thrown && now[2] < 0.3 && w[2] < 0.3) assert.ok(Math.hypot(now[0] - w[0], now[1] - w[1]) < 1.2, `${t.toFixed(2)} ${side} slid ${Math.hypot(now[0] - w[0], now[1] - w[1]).toFixed(1)}`);
      was = { ...was, [side]: now };
    }
  }
});

test('the trumpet stays in his right hand, and at his lips from the breath to the end of the shout', () => {
  for (let t = S.LIPS + 0.04; t < S.SHOUT_END; t += FR) {
    const m = momentOf(mob, mob.more!.act, t - S.ACT);
    const b = S.bellNow(t);
    const mouth = b.rim.map((v, i) => v - b.way[i] * 56 * (94 / 70));
    const face = m.s.head.map((v, i) => v + m.s.face[0][i] * CR_BODY.headR[0] - m.s.face[2][i] * CR_BODY.headR[2] * 0.42);
    assert.ok(Math.hypot(...mouth.map((v, i) => v - face[i])) < 3, `${t.toFixed(2)}: ${Math.hypot(...mouth.map((v, i) => v - face[i])).toFixed(1)} off his lips`);
  }
});

test('through all of it nothing of him goes through him: his trumpet, his arms, his coat', () => {
  // (the game's own boss check, frame by frame; the mouthpiece may touch his lips)
  const shape = { ...CR_SHAPE, handovers: [], things: (_m: string, t: number, s: Skeleton, q: Posed) => CR_SHAPE.things!('shout', t, s, q) } as BossShape;
  const found = checkBoss(mob, shape, ['act']).filter((f) => f.kind === 'through' && f.by > 1.5);
  assert.deepEqual(found.map((f) => `${f.t.toFixed(2)} ${f.what} ${f.by.toFixed(1)}`), []);
});

test('nothing of the game reads his scene, and its switch is off', () => {
  assert.match(readFileSync('godot/scripts/boss_cines/crier.gd', 'utf8'), /static var CRIER_INTRO := false/);
  assert.ok(!readFileSync('src/art/crier_action.ts', 'utf8').includes('crier_scene'));
});
