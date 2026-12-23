// The Prince's entrance as drawn (src/art/prince_scene.ts): every frame of his waltz and of the bow and the toss.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import test from 'node:test';
import { CANVAS, bitsOf, paintHim } from '../src/art/prince_entrance';
import { PRINCE_BODY as B, PRINCE_REST as R } from '../src/art/prince';
import { princeSolids } from '../src/art/prince_moves';
import * as S from '../src/art/prince_scene';
import { solve } from '../src/art/skeleton';
import type { Posed, V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';

const d = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const frames = [
  ...Array.from({ length: 60 }, (_, i) => ({ name: `waltz ${i}`, loop: true, ...S.waltzAt(i / 30) })),
  ...Array.from({ length: Math.round(S.LONG * 30) }, (_, i) => ({ name: `offer ${i}`, loop: false, ...S.offerAt(i / 30) })),
];
const bones = frames.map((f) => solve(B, { ...R, ...f.pose } as Posed));

test('his feet are never under the floor, and one of them is always on it', () => {
  bones.forEach((s, i) => {
    const low = [Math.min(s.toeL[2], s.heelL[2]), Math.min(s.toeR[2], s.heelR[2])];
    assert.ok(Math.min(...low) > -0.8, `${frames[i].name}: a foot ${Math.min(...low).toFixed(2)} under the floor`);
    assert.ok(Math.min(...low) < 0.8, `${frames[i].name}: in the air by ${Math.min(...low).toFixed(2)}`);
  });
});
test('a foot that is down does not slide', () => {
  for (let i = 1; i < bones.length; i++) {
    if (i === 60) continue;
    for (const t of ['toeL', 'toeR'] as const) if (bones[i][t][2] < 0.1 && bones[i - 1][t][2] < 0.1) assert.ok(d(bones[i][t], bones[i - 1][t]) < 1, `${frames[i].name}: ${t} slides ${d(bones[i][t], bones[i - 1][t]).toFixed(2)}`);
  }
});
test('no arm is stretched to its end, and no forearm or shin is in his body', () => {
  bones.forEach((s, i) => {
    for (const [a, e, h] of [[s.shoulderL, s.elbowL, s.handL], [s.shoulderR, s.elbowR, s.handR]] as const) assert.ok(d(a, h) / (d(a, e) + d(e, h)) < 0.985, `${frames[i].name}: an arm at ${(d(a, h) / (d(a, e) + d(e, h))).toFixed(3)}`);
    const { limbs, lumps } = princeSolids(s);
    for (const l of limbs.filter((q) => /^(fore|shin)/.test(q.name))) for (const m of lumps.filter((q) => q.name !== 'head')) for (let k = 0; k <= 10; k++) {
      const p = [0, 1, 2].map((c) => l.a[c] + ((l.b[c] - l.a[c]) * k) / 10 - m.c[c]);
      const q = m.rot.map((ax, c) => (p[0] * ax[0] + p[1] * ax[1] + p[2] * ax[2]) / m.h[c]);
      assert.ok(Math.hypot(q[0], q[1], q[2]) > 0.8, `${frames[i].name}: ${l.name} in his ${m.name}`);
    }
  });
});
test('a leg shows between the tails of his coat in every frame of the turn', () => {
  for (let i = 0; i < 60; i++) {
    const w = S.waltzAt(i / 30);
    const whole = paintHim(w.pose, w.say, S.TURN, 0, null);
    // (the same without his coat's tails: what of his legs and boots is his still when they are on)
    const { bits } = bitsOf(stage('front', CANVAS.ax, CANVAS.ay, CANVAS), w.pose, w.say);
    assert.ok(bits.some((b) => b.part.startsWith('boot')));
    let seen = 0;
    for (let k = 0; k < whole.d.length; k += 4) if (whole.d[k + 3] && ['8,8,12', '18,18,24', '30,30,38', '46,46,58', '70,70,90'].includes(`${whole.d[k]},${whole.d[k + 1]},${whole.d[k + 2]}`)) seen++;
    assert.ok(seen > 60, `waltz ${i}: only ${seen} dots of his boots seen`);
  }
});
test('the waltz goes round with no jump, and into the stroke', () => {
  const near = (a: Posed, b: Posed, by: number, n: string): void => { const [p, q] = [solve(B, a), solve(B, b)]; for (const k of ['handL', 'handR', 'head', 'kneeL', 'kneeR'] as const) assert.ok(d(p[k], q[k]) < by, `${n}: ${k} jumps ${d(p[k], q[k]).toFixed(1)}`); };
  const at = (p: object): Posed => ({ ...R, ...p }) as Posed;
  near(at(S.waltzAt(59 / 30).pose), at(S.waltzAt(0).pose), 7, 'round');
  near(at(S.waltzAt(0).pose), at(S.offerAt(0).pose), 0.6, 'the stroke');
});
