// HE NEVER LETS GO OF HIS HORN: every picture of every list of his new fight, his end left out, asked for it.
//   node --import tsx tools/crier_horn.ts
// Said of each list: whether the horn is there in every picture; how far his right fist is from its middle at most; how far it slides through his fist, and turns, from one picture to the next; whether its mouth
// comes under the floor.
import { TRUMPET, rimOf } from '../src/art/crier_anew';
import { frameOf } from '../src/art/crier_anew_moves';
import { CF_LISTS, CF_MOVES } from '../src/art/crier_fight';
import { add, len, mul, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

let bad = 0, all = 0;
for (const l of CF_LISTS) {
  if (l === 'die') continue;
  const m = CF_MOVES[l];
  let gone = 0, off = 0, slid = 0, turned = 0, low = 99, was: { g: number; w: V3 } | null = null;
  for (let i = 0; i < m.n; i++) {
    all++;
    const fr = frameOf(m, i), x = fr.x;
    if (!(m.brass?.(i / m.fps) ?? true) || !(x.onR || x.onL)) gone++;
    const q = sub(fr.s.handR, x.mp), k = q[0] * x.way[0] + q[1] * x.way[1] + q[2] * x.way[2], d = len(sub(fr.s.handR, add(x.mp, mul(x.way, k))));
    off = Math.max(off, k < -1 || k > TRUMPET.long ? 99 : d);
    if (was) { slid = Math.max(slid, Math.abs(k - was.g)); turned = Math.max(turned, Math.acos(Math.min(1, was.w[0] * x.way[0] + was.w[1] * x.way[1] + was.w[2] * x.way[2])) * 180 / Math.PI); }
    was = { g: k, w: x.way };
    if (!m.tilt) low = Math.min(low, rimOf(x)[2], x.mp[2]);
  }
  if (gone || off > 6) bad++;
  console.log(`${l.padEnd(8)} ${String(m.n).padStart(3)} pictures: without his horn ${gone}; his fist off its middle ${off.toFixed(1)} at most; through his fist ${slid.toFixed(1)}, turned ${turned.toFixed(0)} degrees a picture at most${m.tilt ? '' : `; its lower end ${low.toFixed(1)} over the floor`}`);
}
console.log(`HORN: ${all} pictures in ${CF_LISTS.length - 1} lists, ${bad} lists in which he lets go of it`);
process.exit(bad ? 1 : 0);
