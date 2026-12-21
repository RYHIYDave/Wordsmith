// THE HEADSMAN'S WHETSTONE (src/art/headsman2_whet.ts): a move seen only in his entrance, a proof of the path for drawing a boss a
// move of his own for his entrance (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). The art rulebook's checks that a move that
// does not strike must pass (a move that does not strike has no force card: docs/art/ATTACK_STANDARD.md 10):
//   1. nothing of the game's art imports it (it reaches the game only as baked pictures, behind BOSS_INTROS);
//   2. EVERY BOSS CHECK (src/art/boss_checks.ts), every frame, from in front and from behind: nothing through him or his coat, feet
//      that grip, nothing in the floor, nothing jerky; and it begins and ends where his moves do;
//   3. REAL HANDS ON REAL THINGS (Movement 10): his right hand never leaves the haft (the axe fixed in it); his left arm never
//      stretched; the stone outside the edge and on it all through the stroke, never through the blade; his left hand never in it;
//   4. every frame from the side it is baked from: nothing cyan, his pink edge, every pixel whole or empty but the edge, nothing cut
//      off; the effects (the sparks) drawn only with the effects on (the body first, bare: ATTACK_STANDARD 3).
//   run: npx tsx --test tests/headsman2_whet.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
// @ts-ignore
import * as nodeFs from 'node:fs';
// @ts-ignore
import * as nodePath from 'node:path';
import { checkBoss, findingsSaid, framesOf } from '../src/art/boss_checks';
import { H2_BODY, H2_CANVAS, axe2Of } from '../src/art/headsman2';
import { H2_SHAPE } from '../src/art/headsman2_moves';
import { A0, HEADSMAN_ENTRANCE, STONE_R, WHET, edgeOf, stoneAt, stoneOn } from '../src/art/headsman2_whet';
import { RIM_ALPHA } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { momentOf, paintMob, posedOfMob, skeletonAt } from '../src/art/new_mobs3';
import type { Bit } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { dot, len, sub } from '../src/art/skeleton';
import { rgba } from '../src/engine/px';

interface Assert {
  ok(value: unknown, message?: string): void;
  equal(actual: unknown, expected: unknown, message?: string): void;
}
const test: (name: string, fn: () => void) => void = nodeTest;
const assert: Assert = nodeAssert;
const fs = nodeFs as { readdirSync(p: string, o: { recursive: boolean }): string[]; readFileSync(p: string, e: string): string };
const path = nodePath as { join(...p: string[]): string };
const MOB = HEADSMAN_ENTRANCE;
const TIMES = framesOf(MOB, 'whet');

test('1. nothing of the game imports it', () => {
  const users: string[] = [];
  for (const f of fs.readdirSync('src', { recursive: true })) {
    if (!f.endsWith('.ts')) continue;
    if (/from ['"][^'"]*headsman2_whet['"]/.test(fs.readFileSync(path.join('src', f), 'utf8'))) users.push(f);
  }
  assert.equal(users.join(' '), '', 'game files that import it');
  assert.equal(TIMES.length, 13, 'its frames');
});

test('2. every boss check, every frame, from in front and from behind', () => {
  const found = checkBoss(MOB, H2_SHAPE, ['whet']);
  assert.equal(found.length, 0, findingsSaid(found).slice(0, 12).join('; '));
});

test('3. real hands: the axe fixed in his right hand, his left arm never stretched, the stone on the edge and outside it, his hand never in the blade', () => {
  const B = H2_BODY;
  const reach = B.upperArm + B.foreArm;
  const along = (p: readonly number[]): number[] => {
    // (where p is beside the edge: how far out past it, along the way the edge faces; and how far along it from the far horn, 0 to 1)
    const d = sub(p as never, A0.horns[0] as never);
    const e = sub(A0.horns[1] as never, A0.horns[0] as never);
    return [dot(sub(p as never, A0.edge as never), A0.out), dot(d, e) / dot(e, e)];
  };
  const faults: string[] = [];
  for (const t of TIMES) {
    const s = skeletonAt(MOB, 'whet', t);
    const q = posedOfMob(MOB, 'whet', t);
    const a = axe2Of(s, q);
    if (t <= WHET.to + 0.01 && len(sub(a.edge, A0.edge)) > 0.01) faults.push(`@${t.toFixed(2)}: the axe moved in his hand (${len(sub(a.edge, A0.edge)).toFixed(2)})`);
    const arm = len(sub(s.handL, s.shoulderL));
    if (arm > reach + 0.01) faults.push(`@${t.toFixed(2)}: his left arm stretched to ${arm.toFixed(1)} (it is ${reach.toFixed(1)} long)`);
    const [out, k] = along(s.handL);
    // (the edge's middle bows out past its horns by a little: the hand outside the steel by its thickness all the same)
    if (out < -1.5 && k > -0.1 && k < 1.1) faults.push(`@${t.toFixed(2)}: his left hand ${(-out).toFixed(1)} inside the edge`);
    if (stoneOn(t)) {
      // (the stone's face on the edge: its middle off the edge's line by its thickness, and between the horns)
      // (its nearest point on the edge as drawn, bowed: the stone's middle that far off it, outside, by its thickness)
      const p = stoneAt(t).map((v, i) => v + A0.out[i] * STONE_R) as unknown as typeof A0.edge;
      let best = Infinity;
      let bk = 0;
      for (let i = -10; i <= 110; i++) {
        const d = len(sub(p, edgeOf(A0, i / 100)));
        if (d < best) [best, bk] = [d, i / 100];
      }
      const outside = dot(sub(p, edgeOf(A0, bk)), A0.out) > 0;
      if (!outside || Math.abs(best - STONE_R) > 1.5 || bk < -0.05 || bk > 1.05) faults.push(`@${t.toFixed(2)}: the stone ${best.toFixed(1)} from the edge (${outside ? 'outside' : 'INSIDE'}), ${bk.toFixed(2)} along it`);
    }
  }
  assert.equal(faults.length, 0, faults.slice(0, 10).join('; '));
});

test('4. painted from the front: nothing cyan, his pink edge, every pixel whole or empty but the edge, nothing cut off; the sparks only with the effects on', () => {
  const [pr, pg, pb] = rgba(ENEMY_RIM);
  const faults: string[] = [];
  for (const t of TIMES) {
    const p = paintMob(MOB, 'whet', t, 'front');
    const { w, h, d } = p.px;
    let rim = 0;
    let odd = 0;
    let x0 = w;
    let y0 = h;
    let x1 = -1;
    let y1 = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      if (d[i + 3] !== 255 && d[i + 3] !== RIM_ALPHA) odd++;
      // (cyan: blue and green well over red)
      if (d[i + 2] > d[i] + 60 && d[i + 1] > d[i] + 40) faults.push(`@${t.toFixed(2)}: cyan`);
      if (d[i + 3] === RIM_ALPHA && d[i] === pr && d[i + 1] === pg && d[i + 2] === pb) rim++;
      const x = (i / 4) % w;
      const y = Math.floor(i / 4 / w);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    if (odd || rim < 60) faults.push(`@${t.toFixed(2)}: ${odd} pixels neither whole nor empty, ${rim} of his edge`);
    const room = Math.min(x0, y0, w - 1 - x1, h - 1 - y1);
    if (room < 8) faults.push(`@${t.toFixed(2)}: ${room} pixels from the picture's edge`);
    assert.equal(`${w}x${h}`, `${H2_CANVAS.w}x${H2_CANVAS.h}`);
    const st = stage('front', H2_CANVAS.ax, H2_CANVAS.ay, H2_CANVAS);
    const mv = MOB.more!.whet;
    const sparksOf = (bare: boolean): number => MOB.bits(st, { ...momentOf(MOB, mv, t), bare }).filter((b: Bit) => b.part === 'sparks').length;
    if (sparksOf(true) !== 0) faults.push(`@${t.toFixed(2)}: sparks with the effects off`);
    if (t > WHET.from + 0.02 && t < WHET.to && sparksOf(false) === 0) faults.push(`@${t.toFixed(2)}: no sparks as the stone runs`);
  }
  assert.equal(faults.length, 0, faults.slice(0, 10).join('; '));
});
