// THE HEADSMAN'S WHETSTONE: WHERE HE CAN HOLD HIS AXE (src/art/headsman2_whet.ts). Before anything was drawn, the grips tried by
// arithmetic: his right hand at a point before him, the haft at a way, the blade turned about it; kept only where the haft clears
// both his legs, his right hand is within his right arm's reach, both horns of the edge within his left's (his arm is 46 long),
// the blade clear of his head, and the spike off the floor. The best first. Nothing of the game imports it.
//   npx tsx tools/whet_grip_probe.ts
import { H2_BODY, axe2Of, axeWay } from '../src/art/headsman2';
import { H2_READY } from '../src/art/headsman2_moves';
import { about, add, cross, dot, heading, len, mul, norm, solve, sub } from '../src/art/skeleton';
import type { Posed, V3 } from '../src/art/skeleton';

const B = H2_BODY;
const R = H2_READY;
const segDist = (p: V3, a: V3, b: V3): number => {
  const ab = sub(b, a);
  const k = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab)));
  return len(sub(p, add(a, mul(ab, k))));
};
const segSeg = (a: V3, b: V3, c: V3, d: V3): number => {
  let m = 1e9;
  for (let i = 0; i <= 20; i++) m = Math.min(m, segDist(add(c, mul(sub(d, c), i / 20)), a, b));
  return m;
};
const out: [number, string][] = [];
for (const hx of [10, 16, 22])
  for (const hy of [-16, -20, -24])
    for (const hz of [48, 52, 56])
      for (const az of [20, 30, 40, 55])
        for (const el of [30, 40, 50])
          for (const r of [180, 210, 240]) {
            const pt = heading(az, el);
            const o = about(norm(cross(pt, [0, 0, 1])), pt, r);
            const q = { ...R, rhIn: 2, rhx: hx, rhy: hy, rhz: hz, ...axeWay(pt, o), draw: 1 } as Posed;
            const s = solve(B, q);
            const a = axe2Of(s, q);
            const far = len(sub(a.horns[0], s.shoulderL));
            const near = len(sub(a.horns[1], s.shoulderL));
            const head = Math.min(len(sub(a.edge, s.head)), len(sub(a.horns[0], s.head)), len(sub(a.eye, s.head)));
            const leg = Math.min(segSeg(s.hipR, s.kneeR, a.spike, a.eye), segSeg(s.kneeR, s.ankleR, a.spike, a.eye), segSeg(s.hipL, s.kneeL, a.spike, a.eye), segSeg(s.kneeL, s.ankleL, a.spike, a.eye));
            if (len(sub([hx, hy, hz], s.shoulderR)) > 43 || far > 40 || near > 40 || a.spike[2] < 2 || head < 22 || leg < 11) continue;
            const f = (v: readonly number[]): string => v.map((x) => x.toFixed(0)).join(',');
            out.push([a.edge[0] + leg, `hand ${hx},${hy},${hz} haft az ${az} el ${el} blade turned ${r}: edge ${f(a.edge)}, horns ${f(a.horns[0])} / ${f(a.horns[1])}, from his left shoulder ${far.toFixed(0)} / ${near.toFixed(0)}, clear of his legs by ${leg.toFixed(0)}`]);
          }
out.sort((a, b) => b[0] - a[0]);
console.log(out.slice(0, 15).map((o) => o[1]).join('\n'));
console.log(`${out.length} grips that pass`);
