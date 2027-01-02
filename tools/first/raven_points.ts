// DOES THE POINT OF HER SCYTHE FACE THE WAY SHE FACES (the owner's rule for every hero)? npx tsx tools/first/raven_points.ts: seen from above, the angle between the way her hips look and the line from the blade's root on the
// shaft to its point, in every picture in which she does not strike, and how far her head looks aside from them. More than 5 degrees fails, 10 while she glides or turns. An angle seen from above is the same from all eight
// sides; as the picture has it (foreshortened) it is told for each side for the first picture of each list.
import { SIDES, VIEW } from '../../src/art/first/raven';
import { points } from '../../src/art/first/raven_bones';
import { MOVES, boneAt } from '../../src/art/first/raven_moves';
import { viewOf } from '../../src/art/skin';
const D = 180 / Math.PI, near = (d: number): number => ((d + 540) % 360 + 360) % 360 - 180, LAST = 3;
const LISTS: [string, number, 'all' | 'home'][] = [['stand', 5, 'all'], ['town_stand', 5, 'all'], ['go', 5, 'all'], ['run', 10, 'all'], ['town_run', 10, 'all'], ['turn_l', 10, 'all'], ['turn_r', 10, 'all'], ['halt', 5, 'all'],
  ...['tap1', 'tap2', 'tap3', 'raise', 'raise1', 'raise2', 'raise3', 'hold', 'big_end', 'struck_f', 'struck_b', 'glide'].map((m): [string, number, 'home'] => [m, 5, 'home'])];
let bad = 0;
for (const [m, most, which] of LISTS) {
  const n = MOVES[m].frames, from = which === 'all' ? 0 : n - LAST; let worst = 0, at = from, head = 0;
  for (let i = from; i < n; i++) { const s = boneAt(m, i), hips = Math.atan2(s.hips[0][1], s.hips[0][0]) * D, off = near(points(s.s) - hips), h = near(Math.atan2(s.face[0][1], s.face[0][0]) * D - hips); if (Math.abs(off) > Math.abs(worst)) { worst = off; at = i; } if (Math.abs(h) > Math.abs(head)) head = h; }
  const ok = Math.abs(worst) <= most; if (!ok) bad++;
  const s = boneAt(m, from), eight = (SIDES as unknown as string[]).map((side) => { const R = viewOf(VIEW[side] as never).rows, on = (v: readonly number[]): number => Math.atan2(R[1][0] * v[0] + R[1][1] * v[1], R[0][0] * v[0] + R[0][1] * v[1]) * D; return Math.abs(near(on([s.s.tip[0] - s.s.joint[0], s.s.tip[1] - s.s.joint[1]]) - on(s.hips[0]))).toFixed(0); });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${m.padEnd(10)} ${which === 'all' ? `all ${n}` : `last ${LAST}`}: blade ${worst.toFixed(1)} (picture ${at}, at most ${most}), head ${head.toFixed(1)}; on the floor of the picture, eight sides: ${eight.join(' ')}`);
}
console.log(bad ? `FAIL: ${bad} lists` : 'PASS'); process.exit(bad ? 1 : 0);
