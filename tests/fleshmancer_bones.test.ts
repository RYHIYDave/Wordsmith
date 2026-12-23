// THE FLESHMANCER'S ENTRANCE, "YOUR BONES WILL SERVE" (src/art/fleshmancer_bones.ts): what the eye would miss in it.
//   node --import tsx --test tests/fleshmancer_bones.test.ts
// @ts-ignore
import test from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
import * as S from '../src/art/fleshmancer_bones';
import { FM_BODY } from '../src/art/fleshmancer';
import { fleshmancerActionMob } from '../src/art/fleshmancer_action';
import { posedOfMob } from '../src/art/new_mobs3';
import { solve } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
import type { Px } from '../src/engine/px';

const FR = 1 / 30;
const frames = (a: number, b: number): number[] => Array.from({ length: Math.round((b - a) * 30) + 1 }, (_, i) => a + i * FR);
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const JOINTS = ['pelvis', 'neck', 'head', 'handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const;
const touchesEdge = (p: Px): boolean => { const b = p.bounds(); return !!b && (b.x <= 0 || b.y <= 0 || b.x + b.w >= p.w || b.y + b.h >= p.h); };

test('1. nothing of the three, robed or bare, is under the floor', () => {
  for (let i = 0; i < 3; i++) {
    for (const t of frames(0, S.TORN)) low(S.robedNow(i, t).s, `robed ${i} ${t.toFixed(2)}`);
    for (const t of frames(S.TEAR, S.TURNED)) low(S.bonesNow(i, t, 0).s, `bones ${i} ${t.toFixed(2)}`);
  }
  function low(s: Skeleton, at: string): void {
    for (const j of ['handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'head', 'toeL', 'toeR'] as const) assert.ok(s[j][2] > -0.4, `${at}: ${j} at ${s[j][2].toFixed(2)}`);
  }
});

test('2. dragged up, no joint leaps: but for the tearing and the landing, none goes more than 5 of its lengths in a frame', () => {
  for (let i = 0; i < 3; i++) {
    let was = S.robedNow(i, 0).s;
    for (const t of frames(FR, S.TEAR - FR)) { const s = S.robedNow(i, t).s; for (const j of JOINTS) assert.ok(far(s[j], was[j]) < 5, `robed ${i} ${t.toFixed(2)} ${j}: ${far(s[j], was[j]).toFixed(1)}`); was = s; }
    was = S.bonesNow(i, S.TORN + 0.3, 0).s;
    for (const t of frames(S.TORN + 0.3 + FR, S.TURNED)) {
      const s = S.bonesNow(i, t, 0).s;
      const drops = t > S.DROP - 0.05 && t < S.GRABS(i) + 0.05;
      for (const j of JOINTS) assert.ok(far(s[j], was[j]) < (drops ? 9 : 5), `bones ${i} ${t.toFixed(2)} ${j}: ${far(s[j], was[j]).toFixed(1)}`);
      was = s;
    }
  }
});

test('3. he: his hands where he means them, no leap but in the tearing, and at its end the very stand of his fight', () => {
  let was = S.himNow(0).s;
  for (const t of frames(FR, S.STOOD)) {
    const s = S.himNow(t).s;
    const tears = t > S.GRIP && t < S.TORN + 0.05;
    for (const j of ['pelvis', 'neck', 'head', 'handL', 'handR'] as const) assert.ok(far(s[j], was[j]) < (tears ? 34 : 6), `${t.toFixed(2)} ${j}: ${far(s[j], was[j]).toFixed(1)}`);
    was = s;
  }
  const end = S.himNow(S.STOOD).s;
  const stand = solve(FM_BODY, posedOfMob(fleshmancerActionMob(), 'stand', 0));
  for (const j of ['pelvis', 'neck', 'head', 'handL', 'handR', 'elbowL', 'elbowR'] as const) assert.ok(far(end[j], stand[j]) < 0.6, `${j}: ${far(end[j], stand[j]).toFixed(2)} from his stand`);
});

test('4. his face is clear: his staff and his free hand are neither of them over his hood, till he takes hold and once he has torn', () => {
  for (const t of [...frames(0, S.GRIP), ...frames(S.TORN, S.QUIET)]) {
    const p = S.paintHim(t);
    const h = S.hoodAt(t);
    assert.ok(Math.hypot(p.skull[0] - h[0], p.skull[1] - h[1]) > 20, `${t.toFixed(2)}: the skull ${p.skull} at his hood ${h}`);
    assert.ok(Math.hypot(p.hand[0] - h[0], p.hand[1] - h[1]) > 13, `${t.toFixed(2)}: his hand ${p.hand} at his hood ${h}`);
  }
});

test('5. nothing is cut off by the edge of its picture, and nothing in it is cyan', () => {
  const look = (p: Px, at: string): void => {
    assert.ok(!touchesEdge(p), `${at}: cut off`);
    for (let i = 0; i < p.d.length; i += 4) if (p.d[i + 3] > 40) assert.ok(!(p.d[i + 1] > 150 && p.d[i + 2] > 150 && p.d[i] < 90), `${at}: cyan`);
  };
  for (let t = 0; t <= S.TURNED; t += 0.1) for (let i = 0; i < 3; i++) look(S.paintDead(i, t, -90).px, `dead ${i} ${t.toFixed(1)}`);
  for (let t = 0; t <= S.STOOD; t += 0.1) look(S.paintHim(t).px, `him ${t.toFixed(1)}`);
  for (let t = 0; t <= S.LOWER_LONG; t += 0.1) for (const d of [0, -135]) look(S.paintLower(t, d).px, `lower ${d} ${t.toFixed(1)}`);
  for (const t of frames(S.TEAR, S.ASH_GONE)) { const p = S.paintStream(t); if (p) look(p.px, `stream ${t.toFixed(2)}`); }
});

test('6. as baked: one sheet, no side over 4,096, as many dead as his raising calls up', () => {
  const d = JSON.parse(readFileSync('godot/assets/monsters/fleshmancer_entrance_bones.json', 'utf8')) as { sheets: string[]; dead: { R: number[][] }; places: number[][] };
  assert.equal(d.sheets.length, 1);
  const png = readFileSync(`godot/assets/monsters/${d.sheets[0]}`);
  assert.ok(png.readUInt32BE(16) <= 4096 && png.readUInt32BE(20) <= 4096);
  const n = Number(/const RAISE := \{"n": (\d+)/.exec(readFileSync('godot/scripts/fleshmancer.gd', 'utf8'))?.[1]);
  assert.equal(d.places.length, n);
  assert.equal(d.dead.R.length, n);
});
