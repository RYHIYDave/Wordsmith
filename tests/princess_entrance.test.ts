// THE PRINCESS'S ENTRANCE (src/art/princess_scene.ts, princess_swans.ts): what the eye may miss, measured in every frame of it.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import { readFileSync, readdirSync } from 'node:fs';
import { PRINCESS_BODY as B, PRINCESS_REST, princessStand } from '../src/art/princess';
import * as S from '../src/art/princess_scene';
import { len, solve, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const FR = 1 / 30;
const frames = Array.from({ length: Math.round(S.LONG / FR) + 1 }, (_, i) => Math.min(S.LONG, i * FR));
type P = Record<string, number>;

test('her arms reach what her hands are on: never stretched, never short by more than a finger', () => {
  let worst = 0;
  let at = 0;
  for (const t of frames) {
    const p = S.herAt(t).pose as unknown as P;
    const s = S.skeletonOf(p as never);
    for (const [h, sh, x, y, z] of [[s.handL, s.shoulderL, p.lhx, p.lhy, p.lhz], [s.handR, s.shoulderR, p.rhx, p.rhy, p.rhz]] as const) {
      assert.ok(len(sub(h, sh)) <= B.upperArm + B.foreArm + 1e-6, `stretched at ${t}`);
      const d = len(sub(h, [x, y, z] as V3));
      if (d > worst) [worst, at] = [d, t];
    }
  }
  assert.ok(worst < 1.5, `a hand ${worst.toFixed(2)} off what it is on, at ${at.toFixed(2)} s`);
});

// (the quickest is the shake of the shirt, 6.6)
test('nothing of her jumps: no joint more than 7 lengths in a thirtieth of a second', () => {
  let was: ReturnType<typeof S.skeletonOf> | null = null;
  for (const t of frames) {
    const s = S.skeletonOf(S.herAt(t).pose);
    if (was) for (const k of ['pelvis', 'head', 'handL', 'handR', 'elbowL', 'elbowR'] as const) {
      const d = len(sub(s[k], was[k]));
      assert.ok(d < 7, `${k} ${d.toFixed(1)} at ${t.toFixed(2)} s`);
    }
    was = s;
  }
});

test('she ends in the first picture of her fight\'s own stand, facing him, at her own place', () => {
  const end = S.skeletonOf(S.herAt(S.LONG).pose);
  const own = solve(B, { ...PRINCESS_REST, ...princessStand().keys[0].pose } as never);
  for (const k of ['pelvis', 'head', 'handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const) assert.ok(len(sub(end[k], own[k])) < 0.6, `${k} ${len(sub(end[k], own[k])).toFixed(2)}`);
  assert.ok(len(S.offAt(S.LONG)) < 1e-6);
  assert.equal(S.degAt(S.LONG), S.DEG_HIM);
});

test('eleven swans; the nettles clear of them, of him and of her', () => {
  assert.equal(S.ELEVEN.length, 11);
  const mark: [number, number] = [(S.MARK[0] - S.MARK[1]) * 32, (S.MARK[0] + S.MARK[1]) * 16];
  for (const n of S.nettleBed([-30, 0], mark)) {
    assert.ok(Math.hypot(n.x, n.y * 2) > 16, `one on her place ${n.x} ${n.y}`);
    if (n.front) continue;
    assert.ok(Math.hypot(n.x - mark[0], (n.y - mark[1]) * 2) >= 44);
    for (const [x, y] of S.ELEVEN) assert.ok(Math.hypot(n.x - x, (n.y - y) * 1.9) >= 46);
  }
});

test('its sheets: none over 2,048 a side, at most 60 MB in memory; none in the game while the entrance is off',  () => {
  const on = /^static var PRINCESS_INTRO := true/m.test(readFileSync('godot/scripts/boss_cines/princess.gd', 'utf8'));
  let raw = 0;
  for (const f of readdirSync('godot/assets/monsters').filter((n: string) => /^princess_entrance_.*\.png$/.test(n))) {
    const b = readFileSync(`godot/assets/monsters/${f}`);
    const w = b.readUInt32BE(16);
    const h = b.readUInt32BE(20);
    assert.ok(w <= 2048 && h <= 2048, f);
    raw += w * h * 4;
  }
  assert.ok(raw <= 60e6 && (raw > 0) === on, `entrance ${on ? 'on' : 'off'}, ${(raw / 1e6).toFixed(1)} MB`);
});
