// (THE UNFINISHED MADE AGAIN) His rulebook's Movement 10 (8 Dec 2026: “Arms bend only at the shoulder, elbow and wrist, the real way,
// and never stretch”): for every picture of every list, how far each hand is set beyond his arm's reach (his own lengths). The
// sculpture draws such a hand at the end of the arm reached out straight toward it; this says where the keys ask too much.
//   tsx tools/unfinished2_reach.ts
import { UF2_LISTS } from '../src/art/unfinished2_moves';
import type { UfPose } from '../src/art/unfinished2_sculpt';
import type { V3 } from '../src/art/skeleton';

const D = Math.PI / 180;
const PIV: V3 = [0, 0, 98];
const REACH = 60 + 58 - 0.5;
function shoulder(p: Partial<UfPose>, s: number): V3 {
  const cl = Math.cos((p.lean ?? 0) * D), sl = Math.sin((p.lean ?? 0) * D), ct = Math.cos((p.twist ?? 0) * D), st = Math.sin((p.twist ?? 0) * D);
  const cti = Math.cos((p.tilt ?? 0) * D), sti = Math.sin((p.tilt ?? 0) * D);
  const b = (p.breath ?? 0) * 2.2;
  const q: V3 = [2 - PIV[0], s * (s > 0 ? 64 : 62) - PIV[1], (s > 0 ? 172 : 169) + b * 0.6 - PIV[2]];
  const l0 = q[1] * cti - q[2] * sti;
  const u0 = q[1] * sti + q[2] * cti;
  const f1 = q[0] * cl + u0 * sl;
  const u1 = -q[0] * sl + u0 * cl;
  const hip = p.hip ?? [0, 0, 0];
  return [f1 * ct - l0 * st + PIV[0] + hip[0], f1 * st + l0 * ct + PIV[1] + hip[1], u1 + PIV[2] + hip[2]];
}
for (const L of UF2_LISTS) {
  let worst = 0;
  let at = -1;
  let n = 0;
  for (let i = 0; i < L.n; i++) {
    const p = L.at(i);
    if (p.gone) continue;
    for (const s of [-1, 1]) {
      const hand = (s > 0 ? p.handL : p.handR) as V3 | undefined;
      if (!hand) continue;
      const top = shoulder(p, s);
      const d = Math.hypot(hand[0] - top[0], hand[1] - top[1], hand[2] - top[2]) - (s > 0 ? 13 : 11);
      if (d > REACH) {
        n++;
        if (d - REACH > worst) { worst = d - REACH; at = i; }
      }
    }
  }
  console.log(`${L.name.padEnd(11)} ${n ? `${n} hands beyond reach, the worst ${worst.toFixed(1)} at picture ${at}` : 'all within reach'}`);
}
