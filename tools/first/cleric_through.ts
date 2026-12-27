// DOES HER SHIELD GO THROUGH HER?   npx tsx tools/first/cleric_through.ts [moves...]   For every picture of a blow: how deep the pane stands in her trunk, her head and her thighs, dots of her figure room.
// 0 or less: clear of her. More than 1.5 is printed with the place. Measured on the bones, so it is right for all eight sides at once.
import { add, dot, len, mul, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { CF_BODY as B, CF_SHIELD as S } from '../../src/art/first/cleric_bones';
import { FR, MOVES, poseOf } from '../../src/art/first/cleric_moves';
declare const process: { argv: string[] };
const names = process.argv.slice(2);
/** How deep a point stands in a flattened capsule (half as wide along `l`, as deep along `f`). */
const inCap = (p: V3, a: V3, b: V3, f: V3, l: V3, deep: number, half: number): number => {
  const ab = sub(b, a), u = Math.max(0, Math.min(1, dot(sub(p, a), ab) / Math.max(1e-6, dot(ab, ab)))), d = sub(p, add(a, mul(ab, u))), x = dot(d, f), y = dot(d, l), z = dot(sub(d, add(mul(f, x), mul(l, y))), sub(d, add(mul(f, x), mul(l, y)))) ** 0.5;
  const q = Math.hypot(x / deep, y / half, z / Math.min(deep, half)); return (1 - q) * Math.min(deep, half);
};
let bad = 0;
for (const n of names.length ? names : ['tap1', 'tap2', 'tap3']) {
  const line: string[] = [];
  for (let fr = 0; fr < 23; fr++) {
    const p = poseOf(MOVES[n], fr * FR), s = p.s, k = p.pane.s; let most = -99, where = '';
    if (k > 0.05) for (let v = -S.down; v <= S.up; v += 1.5) for (let u = -1; u <= 1.001; u += 0.1) {
      const wide = v > S.up * 0.8 ? 1 - (v - S.up * 0.8) / (S.up * 0.2) : v < -S.down * 0.3 ? 0.95 * (1 - (-v - S.down * 0.3) / (S.down * 0.7)) : 1; if (Math.abs(u) > wide) continue;
      const q = add(p.shield.c, add(mul(p.shield.l, u * S.half * k), mul(p.shield.u, v * k)));
      for (const [at, d] of [
        ['trunk', inCap(q, s.pelvis, s.waist, s.hips[0], s.hips[1], B.pelvisDeep, B.pelvisHalf)], ['trunk', inCap(q, s.waist, s.neck, s.chest[0], s.chest[1], B.ribDeep, B.ribHalf)],
        ['head', B.headR[1] - len(sub(q, s.head))], ['left thigh', inCap(q, s.hipL, s.kneeL, s.hips[0], s.hips[1], B.legR[0], B.legR[0])], ['right thigh', inCap(q, s.hipR, s.kneeR, s.hips[0], s.hips[1], B.legR[0], B.legR[0])],
      ] as const) if (d > most) { most = d; where = at; }
    }
    if (most > 1.5) { bad++; line.push(`  ${n} picture ${fr}: ${most.toFixed(1)} deep in her ${where} (the pane at ${(k * 100).toFixed(0)}% of its size)`); }
  }
  console.log(`${n}: ${line.length} of 23 pictures`); for (const l of line) console.log(l);
}
console.log(bad ? `THROUGH HER in ${bad} pictures` : 'CLEAR OF HER');
