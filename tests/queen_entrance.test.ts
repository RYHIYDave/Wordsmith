// THE CARRION QUEEN'S ENTRANCE (src/art/queen_scene.ts): what the eye would catch and the game's own check cannot.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { test } from 'node:test';
import { Q2_CANVAS, Q2_SCALE, queen2Bits, queen2Painted, standPose } from '../src/art/carrion_queen2';
import { paintEntrance } from '../src/art/carrion_queen2_entrance';
import * as S from '../src/art/queen_scene';
import { spun } from '../src/art/warrior_up';

test("her last picture is her fight's own first, dot for dot", () => {
  const a = paintEntrance(S.sceneBody(S.LONG), 0, S.turnAt(S.LONG), S.litAt(S.LONG), Q2_CANVAS).px;
  const b = queen2Painted('stand', 0).px;
  const off = a.d.reduce((n: number, v: number, i: number) => n + (v !== b.d[i] ? 1 : 0), 0);
  assert.equal(off, 0);
});

test('a planted foot does not slide while she turns over it', () => {
  for (const other of [false, true]) {
    let slid = 0;
    for (const i of [0, 1] as const) {
      let was: readonly number[] | null = null;
      for (let s = S.LAND; s < S.LONG; s += 1 / 60) {
        const f = S.sceneBody(s, other).feet[i];
        const deg = other ? -90 - S.turnAt(s) : S.turnAt(s);
        const at = spun(f, deg);
        if (was && at[2] < 0.01 && was[2] < 0.01) slid = Math.max(slid, Math.hypot(at[0] - was[0], at[1] - was[1]));
        was = at;
      }
    }
    assert.ok(slid < 0.05, `slid ${slid}`);
  }
});

test('in each beat her shoulder leads, then her elbow, then her wrist', () => {
  const top = (from: (b: ReturnType<typeof S.bonesAt>) => readonly number[]): number => {
    let best = -9;
    let at = 0;
    for (let s = S.BEATS; s < S.BEATS + S.BEAT * 0.8; s += 0.005) {
      const z = from(S.bonesAt(s, 1))[2];
      if (z > best) [best, at] = [z, s];
    }
    return at;
  };
  const arm = top((b) => b.hum);
  const fore = top((b) => b.fore);
  const hand = top((b) => b.hand);
  assert.ok(arm < fore && fore < hand, `${arm} ${fore} ${hand}`);
});

test('once down, nothing of her is under the rock, and her legs reach her feet', () => {
  for (let s = S.LAND; s <= S.LONG; s += 1 / 20) {
    const P = S.sceneBody(s);
    for (const b of queen2Bits(P, s)) {
      if (b.shape.k === 'rod') assert.ok(Math.min(b.shape.a[2], b.shape.b[2]) > -2 * Q2_SCALE, `${s.toFixed(2)} ${b.part} ${b.piece}`);
      if (b.piece === 'tarsus' && b.shape.k === 'rod') {
        const L = Math.hypot(...b.shape.a.map((v, k) => v - (b.shape as { b: readonly number[] }).b[k])) / Q2_SCALE;
        assert.ok(L < 46, `${s.toFixed(2)} her shank ${L.toFixed(1)} long`);
      }
    }
  }
  assert.ok(standPose(0));
});
