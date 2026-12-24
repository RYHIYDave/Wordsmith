// THE WARDEN'S WRISTS, MEASURED (art/warden_anew_grips.ts): in each picture of each change of grip, how far each forearm is turned from its rest (a man turns
// his some 90 degrees either way), whether each fist reaches what it holds, how far the hammer's head goes from the picture before.
//   npx tsx tools/warden_grips_measure.ts [-v]
import { HEAVE, MOST, MOST_OPEN, SET, TAKE } from '../src/art/warden_anew_grips';
import { turnedOf } from '../src/art/warden_anew';
import type { WnPose } from '../src/art/warden_anew';
import { MAUL, wardenJoints } from '../src/art/warden2_sculpt';
let bad = 0;
const V = process.argv.includes('-v');
for (const [n, L] of [['take', TAKE], ['set', SET], ['heave', HEAVE]] as const) {
  const N = L.length;
  let [most, mo, off, step] = [0, 0, 0, 0];
  let was: number[] | null = null;
  for (let f = 0; f < N; f++) {
    const p: WnPose = L[f], J = wardenJoints(p), r = turnedOf(p, -1), l = p.handLWay ? turnedOf(p, 1) : 0, open = (p.openR ?? 0) > 0;
    const o = ([1, -1] as const).map((s) => Math.hypot(...J.arm[s].fist.map((v, i) => v - J.arm[s].want[i]))), h = p.grip.map((v, i) => v + p.haft[i] * (MAUL - p.gripR));
    const d = was ? Math.hypot(...h.map((v, i) => v - (was as number[])[i])) : 0;
    was = h;
    if (Math.abs(r) > (open ? MOST_OPEN : MOST) || Math.abs(l) > MOST) bad++;
    if (Math.max(...o) > 1) bad++;
    if (d > 27) bad++;
    if (open) mo = Math.max(mo, Math.abs(r)); else most = Math.max(most, Math.abs(r), Math.abs(l));
    off = Math.max(off, ...o); step = Math.max(step, d);
    if (V) console.log(`${n} ${f}: right turned ${r.toFixed(0)}${open ? ` open ${(p.openR ?? 0).toFixed(1)}` : ''}, left ${l.toFixed(0)}; fists off L ${o[0].toFixed(1)} R ${o[1].toFixed(1)}; elbow R ${J.arm[-1].elbow.map((v) => v.toFixed(0))}; head on by ${d.toFixed(0)}`);
  }
  console.log(`${n}: ${N} pictures; a forearm turned at most ${most.toFixed(0)} closed, ${mo.toFixed(0)} open; a fist off by at most ${off.toFixed(1)}; the head at most ${step.toFixed(1)} on`);
}
console.log(bad ? `WARDEN GRIPS: ${bad} WRONG` : 'WARDEN GRIPS: OK');
