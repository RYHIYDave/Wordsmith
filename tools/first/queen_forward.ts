// THE FORWARD RULE, MEASURED ON C AND D (docs/art/RULEBOOK.md, the twenty, 12: a weapon points where its holder looks, from every side): in her own frame she faces along x, her left is y.
//   npx tsx tools/first/queen_forward.ts
// Of each stand and of each great swing's peak: how far the way the POINT looks (the last fifth of the blade) is off the way SHE looks, seen from above, and in each of the eight pictures; of each stand too: how far each
// hand lies outside its shoulder (at most half her shoulders' breadth). A whirl is free while it turns (HELPERS.md): the swings are told, not judged.
import { even } from '../../src/art/first/queen_solid';
import type { V3 } from '../../src/art/first/queen_solid';
import * as C from '../../src/art/first/queen_c';
import * as D from '../../src/art/first/queen_d';
import { project } from '../../src/art/skeleton';

interface Pose { blade: readonly V3[]; headW: readonly [V3, V3, V3]; shL: V3; shR: V3; handR: V3 }
const deg = (a: number, b: number): number => Math.abs((((a - b) * 180) / Math.PI + 540) % 360 - 180);
let bad = 0;
const judge = (ok: boolean, t: string): string => { if (!ok) bad++; return `${ok ? 'ok ' : 'NOT'} ${t}`; };
const held = { C: (p: typeof C.STAND): V3 => even(p.spine, 40)[Math.round(p.hold * 40)], D: (p: typeof D.STAND): V3 => even(p.haft, 60)[Math.round(p.hold * 60)] };
for (const [who, what, q, near] of [['C', 'stand', C.STAND as Pose, held.C(C.STAND)], ['D', 'stand', D.STAND as Pose, held.D(D.STAND)], ['C', 'swing', C.SWING as Pose, null], ['D', 'swing', D.SWING as Pose, null]] as const) {
  const b = even(q.blade, 50), a = b[40], t = b[50], way: V3 = [t[0] - a[0], t[1] - a[1], t[2] - a[2]], look = q.headW[0], plan = deg(Math.atan2(way[1], way[0]), Math.atan2(look[1], look[0]));
  const sides = [-90, -45, 0, 45, 90, 135, 180, -135].map((s) => { const p = project(way, `turn${s}` as 'front'), l = project([look[0], look[1], 0], `turn${s}` as 'front'), n = Math.hypot(p[0], p[1]); return n < 4 ? 0 : deg(Math.atan2(p[1], p[0]), Math.atan2(l[1], l[0])); });
  const out = [what === 'stand' ? judge(plan <= 30, `the point ${plan.toFixed(0)} degrees off the way she looks (from above)`) : `the point ${plan.toFixed(0)} degrees off (it turns)`, `in the eight pictures ${sides.map((v) => v.toFixed(0)).join(' ')}`];
  if (near) { const half = Math.abs(q.shL[1] - q.shR[1]) / 2; out.push(judge(near[1] - q.shL[1] <= half + 0.5, `near hand ${(near[1] - q.shL[1]).toFixed(1)} outside its shoulder (at most ${half.toFixed(1)})`), judge(q.shR[1] - q.handR[1] <= half + 0.5, `far hand ${(q.shR[1] - q.handR[1]).toFixed(1)} outside, ${q.handR[0].toFixed(0)} before her`)); }
  console.log(`${who} ${what}\n  ${out.join('\n  ')}`);
}
console.log(bad ? `${bad} NOT as the rule says` : 'BOTH STANDS AS THE RULE SAYS');
