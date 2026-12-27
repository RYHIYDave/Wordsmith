// THE FORWARD RULE, MEASURED ON C AND D (docs/art/RULEBOOK.md, the twenty, 12: a weapon points where its holder looks, from every side): in her own frame she faces along x, her left is y.
//   npx tsx tools/first/queen_forward.ts
// Of each stand: the way the POINT looks (the last fifth of the blade) at most 30 degrees off the way SHE looks, seen from above (and told for each of the eight pictures); each hand before her chest's plane or beside
// her hip, never behind it, and at most half her shoulders' breadth outside its shoulder; no elbow further out than its hand. Of each great swing's peak: the blow lands before her, at most 30 degrees off the way she
// looks (where its point is by then, and which way that looks, is told, not judged: a whirl is free while it turns). The limits are what is printed: nothing is let through beside them.
import { even, reach } from '../../src/art/first/queen_solid';
import type { V3 } from '../../src/art/first/queen_solid';
import * as C from '../../src/art/first/queen_c';
import * as D from '../../src/art/first/queen_d';
import { project } from '../../src/art/skeleton';

interface Pose { blade: readonly V3[]; headW: readonly [V3, V3, V3]; hip: V3; chest: V3; shL: V3; shR: V3; handR: V3; poleL: V3; poleR: V3 }
const deg = (a: number, b: number): number => Math.abs((((a - b) * 180) / Math.PI + 540) % 360 - 180), HIP = 7 /* how deep her hip goes back from its middle */;
let bad = 0;
const judge = (ok: boolean, t: string): string => { if (!ok) bad++; return `${ok ? 'ok ' : 'NOT'} ${t}`; };
const held = { C: (p: typeof C.STAND): V3 => even(p.spine, 40)[Math.round(p.hold * 40)], D: (p: typeof D.STAND): V3 => even(p.haft, 60)[Math.round(p.hold * 60)] };
for (const [who, what, q, near] of [['C', 'stand', C.STAND as Pose, held.C(C.STAND)], ['D', 'stand', D.STAND as Pose, held.D(D.STAND)], ['C', 'swing', C.SWING as Pose, null], ['D', 'swing', D.SWING as Pose, null]] as const) {
  const b = even(q.blade, 50), a = b[40], t = b[50], way: V3 = [t[0] - a[0], t[1] - a[1], t[2] - a[2]], look = q.headW[0], F = Math.atan2(look[1], look[0]), plan = deg(Math.atan2(way[1], way[0]), F);
  const sides = [-90, -45, 0, 45, 90, 135, 180, -135].map((s) => { const p = project(way, `turn${s}` as 'front'), l = project([look[0], look[1], 0], `turn${s}` as 'front'), n = Math.hypot(p[0], p[1]); return n < 4 ? 0 : deg(Math.atan2(p[1], p[0]), Math.atan2(l[1], l[0])); });
  const out: string[] = [];
  if (near) {
    const half = Math.abs(q.shL[1] - q.shR[1]) / 2, eL = reach(q.shL, near, 15.4, 14.2, q.poleL).mid, eR = reach(q.shR, q.handR, 15.4, 14.2, q.poleR).mid, back = q.hip[0] - HIP;
    out.push(judge(plan <= 30, `the point ${plan.toFixed(0)} degrees off the way she looks, from above (at most 30)`), `    in the eight pictures ${sides.map((v) => v.toFixed(0)).join(' ')}`,
      judge(near[0] >= back, `near hand at ${near[0].toFixed(1)}, her hip goes back to ${back.toFixed(1)}`), judge(near[1] - q.shL[1] <= half, `near hand ${(near[1] - q.shL[1]).toFixed(1)} outside its shoulder (at most ${half.toFixed(1)})`),
      judge(eL[1] <= near[1], `near elbow ${eL[1].toFixed(1)} out, its hand ${near[1].toFixed(1)}`),
      judge(q.handR[0] >= q.chest[0], `far hand ${(q.handR[0] - q.chest[0]).toFixed(0)} before her chest`), judge(q.shR[1] - q.handR[1] <= half, `far hand ${(q.shR[1] - q.handR[1]).toFixed(1)} outside its shoulder (at most ${half.toFixed(1)})`),
      judge(-eR[1] <= -q.handR[1], `far elbow ${(-eR[1]).toFixed(1)} out, its hand ${(-q.handR[1]).toFixed(1)}`));
  } else {
    const m = b.reduce((s, p) => [s[0] + p[0] / b.length, s[1] + p[1] / b.length, s[2] + p[2] / b.length] as V3, [0, 0, 0] as V3), at = (p: V3): [number, number] => [Math.hypot(p[0] - q.hip[0], p[1] - q.hip[1]), deg(Math.atan2(p[1] - q.hip[1], p[0] - q.hip[0]), F)], [far, off] = at(m), [pf, po] = at(t);
    out.push(judge(off <= 30, `the blow lands (the middle of the blade) ${far.toFixed(0)} dots from her, ${off.toFixed(0)} degrees off the way she looks (at most 30)`), `    its point is ${pf.toFixed(0)} dots from her, ${po.toFixed(0)} degrees off, and looks ${plan.toFixed(0)} degrees off (it turns)`);
  }
  console.log(`${who} ${what}\n  ${out.join('\n  ')}`);
}
console.log(bad ? `${bad} NOT as the rule says` : 'ALL FOUR AS THE RULE SAYS');
