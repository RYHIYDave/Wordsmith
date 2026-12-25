// THE WARDEN'S MAUL, MEASURED FROM PICTURE TO PICTURE (art/warden2_holds.ts): how far its head moves from one drawing to the next in each
// list between two holds (his own lengths; its head is 27 across), the seams between those lists and what they lead into, and how far each fist is off.
//   npx tsx tools/warden2_holds_measure.ts [-v]
import { ALL_MOVES, HOLD_MOVES, JOIN, TAKE_FROM, headOf } from '../src/art/warden2_holds';
import { wardenJoints } from '../src/art/warden2_sculpt';
import type { Mv } from '../src/art/warden2_moves';
import { walkRaw } from '../src/art/warden2_moves';
const HEAD = 27;
const V = process.argv.includes('-v');
const far = (a: Mv, b: Mv): number => { const [p, q] = [headOf(a), headOf(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
let bad = 0;
const of = (n: string) => ALL_MOVES.find((m) => m.name === n)!;
const seam = (what: string, a: Mv, b: Mv): void => { const d = far(a, b); if (d > HEAD) bad++; const g = Math.hypot(...a.grip.map((v, i) => v - b.grip[i])); console.log(`seam ${what}: head ${d.toFixed(1)}, fist ${g.toFixed(1)}, hips ${Math.hypot(...a.hip.map((v, i) => v - b.hip[i])).toFixed(1)}, lean ${(b.lean - a.lean).toFixed(1)}`); };
for (const m of HOLD_MOVES) {
  let [most, at] = [0, 0];
  let [off, oa] = [0, ''];
  for (let f = 0; f < m.n; f++) {
    if (f) { const d = far(m.raw(f - 1), m.raw(f)); if (d > most) { most = d; at = f; } }
    const J = wardenJoints(m.at(f));
    for (const s of [1, -1] as const) { const e = Math.hypot(...J.arm[s].fist.map((v, i) => v - J.arm[s].want[i])); if (e > off) { off = e; oa = `${s > 0 ? 'L' : 'R'} ${f}`; } if (V && e > 0.5) console.log(`  ${m.name} ${f}: fist ${s > 0 ? 'L' : 'R'} off by ${e.toFixed(1)}`); }
    if (V) { const h = headOf(m.raw(f)); const g = m.at(f).grip; console.log(`  ${m.name} ${f}: head ${h.map((v) => v.toFixed(0))} grip ${g.map((v) => v.toFixed(0))} th ${m.raw(f).th.toFixed(0)}`); }
  }
  if (most > HEAD) { bad++; console.log(`WRONG: ${m.name}, the head`); }
  // (as far off as they are in the move itself: the left hand's two, and the lockdown held up)
  const as = m.name === 'attackD' ? 4.6 : m.name === 'summonD' ? 6.3 : m.name === 'dieL' ? 2.4 : 1;
  if (off > as) { bad++; console.log(`WRONG: ${m.name}, a fist off`); }
  console.log(`${m.name}: ${m.n} pictures, the head at most ${most.toFixed(1)} from one to the next (${at}); a fist off by at most ${off.toFixed(1)} (${oa})`);
}
seam('idle, take', of('idle').raw(0), of('take').raw(0)); seam('take, walk', of('take').raw(of('take').n - 1), walkRaw((TAKE_FROM + of('take').n / 2) % 12));
seam('walk, hold', walkRaw(3), of('hold').raw(0)); seam('walk, set', walkRaw(3), of('set').raw(0)); seam('set, idle', of('set').raw(of('set').n - 1), of('idle').raw(0));
seam('swing cut off, take', of('swing').raw(37), of('take').raw(0)); seam('lockdown cut off, take', of('lockdown').raw(64), of('take').raw(0));
seam('walk, swingD', walkRaw(3), of('swingD').raw(0)); seam('walk, lockD', walkRaw(3), of('lockD').raw(0)); seam('attackD, walk', of('attackD').raw(30), walkRaw(9)); seam('summonD, walk', of('summonD').raw(57), walkRaw(9));
for (const [n, [into, at]] of Object.entries(JOIN)) seam(`${n}, ${into}`, of(n).raw(of(n).n - 1), of(into).raw(at));
console.log(bad ? `WARDEN2 HOLDS: ${bad} WRONG` : 'WARDEN2 HOLDS: OK, no picture further than the width of the hammer from the one before it');
