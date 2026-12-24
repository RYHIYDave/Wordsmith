// THE AMALGAMATION'S ENTRANCE, AS DRAWN (src/art/amalgam_scene.ts, amalgam_rise.ts): npx tsx --test tests/amalgam_entrance.test.ts
// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
// @ts-ignore
import { readFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { AM_KIT } from '../src/art/bosses3';
import { paintMobOn, posedOfMob, skeletonAt } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { amalgamActionMob } from '../src/art/amalgam_action';
import * as S from '../src/art/amalgam_scene';
import * as R from '../src/art/amalgam_rise';

const test = nodeTest as (name: string, fn: () => void) => void;
const assert = nodeAssert as { equal: (a: unknown, b: unknown, m?: string) => void; ok: (v: unknown, m?: string) => void };
const VIEWS = ['front', 'frontL'] as const;
const sideOf = (v: (typeof VIEWS)[number]): number => (v === 'front' ? 1 : -1);
const at = (t: number, v: (typeof VIEWS)[number]): Px => {
  const mob = S.amalgamSceneMob(t, sideOf(v));
  return paintMobOn(mob, 'stand', 0, sideStage(mob, v)).px;
};
const edge = (p: Px): number => {
  let n = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if ((x === 0 || y === 0 || x === p.w - 1 || y === p.h - 1) && p.d[(y * p.w + x) * 4 + 3]) n++;
  return n;
};
const cyan = (p: Px): number => {
  let n = 0;
  for (let i = 0; i < p.d.length; i += 4) if (p.d[i + 3] && p.d[i + 1] > p.d[i] + 40 && p.d[i + 2] > p.d[i] + 40) n++;
  return n;
};
const box = (p: Px): { h: number; w: number } => {
  let y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  return { h: y1 - y0 + 1, w: x1 - x0 + 1 };
};

test('nothing of it is cut off by its picture, and nothing on it is cyan', () => {
  for (const v of VIEWS) for (const t of [0.1, 1, 1.6, 2.1, 2.9, 3.5, 3.98, 4.1, 4.16, S.HIT, 4.5, 4.9]) {
    const p = at(t, v);
    assert.equal(edge(p), 0, `${v} ${t}: dots on its picture's edge`);
    assert.equal(cyan(p), 0, `${v} ${t}: cyan`);
  }
});

test('the crown is held near its full 360 dots high, more than twice its fight stand', () => {
  const own = amalgamActionMob();
  for (const v of VIEWS) {
    const h = box(at(3.3, v)).h;
    const f = box(paintMobOn(own, 'stand', 0, sideStage(own, v)).px).h;
    assert.ok(h >= 345 && h > 2 * f, `${v}: ${h} high, its fight's stand ${f}`);
  }
});

test("its last picture is its fight's own stand, where its fight stands", () => {
  const own = amalgamActionMob();
  for (const v of VIEWS) {
    const mob = S.amalgamSceneMob(S.SETTLED, sideOf(v));
    const a = at(S.SETTLED, v);
    const b = paintMobOn(own, 'stand', 0, sideStage(own, v)).px;
    const ca = sideCanvas(mob, v), cb = sideCanvas(own, v);
    let all = 0, off = 0;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const X = x - cb.ax + ca.ax + S.SHIFT * 32 * sideOf(v), Y = y - cb.ay + ca.ay + S.SHIFT * 16;
      if (X < 0 || Y < 0 || X >= a.w || Y >= a.h) continue;
      const i = (y * b.w + x) * 4 + 3, j = (Y * a.w + X) * 4 + 3;
      if (!a.d[j] && !b.d[i]) continue;
      all++;
      if (!a.d[j] !== !b.d[i]) off++;
    }
    assert.ok(off / all < 0.03, `${v}: ${off} of ${all} dots of its outline differ`);
  }
});

test('no hand is under the floor, and every arm keeps its bones (it comes out of the heap, and goes over into its fight, no other time)', () => {
  for (const side of [1, -1]) {
    const len = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const long = new Map<string, number>();
    for (let t = 0; t <= S.SETTLED; t += 1 / 30) for (const a of S.armsAt(t, side)) {
      assert.ok(a.hand[2] >= 0, `${a.name} ${t.toFixed(2)}: hand ${a.hand[2]}`);
      if (a.grown < 1 || t > S.HIT) continue;
      const L = len(a.sh, a.el);
      const was = long.get(a.name);
      if (was !== undefined) assert.ok(Math.abs(L - was) < 0.5, `${a.name} ${t.toFixed(2)}: its upper bone ${L} was ${was}`);
      long.set(a.name, L);
    }
  }
});

test('the skull: whole in its picture, its eyes lit only when they are lit', () => {
  for (const v of VIEWS) for (const o of [0, 45, 90, 180, 270]) {
    assert.equal(edge(R.rolledSkull(v, o, 0, 0).px), 0);
    assert.equal(R.rolledSkull(v, o, 0, 0).lights.length, 0);
  }
  for (const v of VIEWS) assert.ok(R.rolledSkull(v, 0, 1, 1).lights.length >= 3, `${v}: both its eyes seen as it looks up`);
});

test('the times the game plays it by are the ones it is drawn by', () => {
  const g = readFileSync('godot/scripts/amalgam_entrance_times.gd', 'utf8');
  for (const [n, v] of [['HIT', S.HIT], ['US', S.US], ['SETTLED', S.SETTLED], ['SHIFT', S.SHIFT]] as const) assert.equal(Number(new RegExp(`const ${n} := ([0-9.]+)`).exec(g)?.[1]), v);
});

test("its last word, in its fight's own body: every hand set down again on the floor where its fight has it, none under it, its mouth heaved up clear of its stand, nothing cut off or cyan", () => {
  const up = S.amalgamHeaveMob();
  const mv = up.more?.heave as { feet: (t: number) => Record<string, number>; ropes: (t: number) => Record<string, readonly (readonly number[])[]> };
  const arms = (t: number) => AM_KIT.amArms(AM_KIT.amFrame(skeletonAt(up, 'heave', t), posedOfMob(up, 'heave', t)), posedOfMob(up, 'heave', t), mv.ropes(t) as never);
  for (let t = 0; t <= S.HEAVE_LONG; t += 1 / 30) for (const a of arms(t)) assert.ok(a.hand[2] >= -0.01, `${a.name} ${t.toFixed(2)}: ${a.hand[2]}`);
  // (reared, all six are on the floor still: it stands on them)
  for (const a of arms(0.7)) assert.ok(a.hand[2] < 0.2, `${a.name} reared: ${a.hand[2]} over the floor`);
  for (const t of [0, S.HEAVE_LONG]) for (const a of arms(t)) for (const i of [0, 1, 2] as const) assert.ok(Math.abs(a.hand[i] - AM_KIT.PLANT[a.name][i]) < 0.6, `${a.name} at ${t}: ${a.hand}`);
  for (const v of VIEWS) {
    const h = (t: number): number => { const p = paintMobOn(up, 'heave', t, sideStage(up, v)).px; assert.equal(edge(p), 0); assert.equal(cyan(p), 0); return box(p).h; };
    const low = h(0);
    assert.ok(h(0.62) > low * 1.25, `${v}: reared ${h(0.62)}, at rest ${low}`);
  }
});
