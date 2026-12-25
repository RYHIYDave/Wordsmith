// THE WARRIOR'S ROLL, BIG MOVES AND NEW BLOWS, checked on his bones, picture by picture: the weapon through his head, trunk, legs; its end or a foot under
// the floor; a standing foot that slides (the rules' step and what the game carries him counted in); a hand off the haft; an arm stretched past its length.
//   npx tsx tools/warrior_moves_big_check.ts [arm.move ...]      last line: BIG CHECK: n moves, m pictures, k faults
import { BIG } from '../src/art/warrior_moves_anew_big';
import { BODY as B, BUTT, GREAT_BLADE, HIP, STEP, add, dot, isEmpty, len, mul, posed, sub, stepLeft } from '../src/art/warrior_moves_anew_kit';
import type { Arm } from '../src/art/warrior_moves_anew_kit';
import { onTake } from '../src/art/warrior_up_weapons';
import { trunkOf } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
void HIP;
const seg = (a: V3, b: V3, c: V3, d: V3): number => { let best = 1e9; for (let i = 0; i <= 20; i++) { const p = add(a, mul(sub(b, a), i / 20)), v = sub(d, c), t = Math.max(0, Math.min(1, dot(sub(p, c), v) / Math.max(1e-6, dot(v, v)))); best = Math.min(best, len(sub(p, add(c, mul(v, t))))); } return best; };
const want = process.argv.slice(2), names = want.length ? want : (Object.keys(BIG) as Arm[]).flatMap((a) => Object.keys(BIG[a]).map((m) => `${a}.${m}`));
let faults = 0, pics = 0;
for (const nm of names) {
  const [arm, mv] = nm.split('.') as [Arm, string], m = BIG[arm][mv], say: Record<string, string[]> = {}, away = !!m.rest.stow;
  const bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  let was: { s: Skeleton; w: number } | null = null;
  for (let f = 0; f <= m.n; f++) {
    pics++;
    const p = posed(m, f), s = p.s, empty = isEmpty(m, f) || away, stuck = m.stuck && f >= m.stuck.from, lift = m.lift?.(f) ?? 0;
    if (!empty) {
      const parts: [V3, V3, number, string][] = p.placed ? [[onTake(p.placed, [-11.5, 0, 0]), onTake(p.placed, [30, 0, 0]), 0.6, 'haft'], [onTake(p.placed, [17, 0, 0]), onTake(p.placed, [27, 0, 0]), 3.6, 'its head']] : [[add(s.handR, mul(s.point, 3)), add(s.handR, mul(s.point, 1.3 + GREAT_BLADE)), 0.4, 'blade']];
      for (const [a, b, r, w] of parts) {
        const h = seg(a, b, s.head, s.head); if (h < 6.4 + r) bad(`${w} in his helm`, f, h);
        for (const [n, x, y, R] of [['thighL', s.hipL, s.kneeL, 3.4], ['thighR', s.hipR, s.kneeR, 3.4], ['shinL', s.kneeL, s.ankleL, 2.6], ['shinR', s.kneeR, s.ankleR, 2.6]] as const) { const d = seg(a, b, x, y); if (d < R + r * 0.7) bad(`${w} in ${n}`, f, d); }
        for (const [i, o] of trunkOf(B, s).entries()) { let deep = 9; for (let k = 0; k <= 24; k++) { const d = sub(add(a, mul(sub(b, a), k / 24)), o.c); deep = Math.min(deep, Math.hypot(dot(d, o.r[0]) / (o.h[0] + r * 0.6), dot(d, o.r[1]) / (o.h[1] + r * 0.6), dot(d, o.r[2]) / (o.h[2] + r * 0.6))); } if (deep < 1) bad(`${w} in ${['ribs', 'belly', 'hips'][i]}`, f, deep); }
        // (a blow that ends in the floor goes a little into it)
        const low = Math.min(a[2], b[2]) - (w === 'its head' ? 0 : r); if (!stuck && low + lift < -3) bad(`${w} under the floor`, f, low);
      }
      if (!stuck && p.q.lhIn === 3 && arm !== 'sword') { const v = sub(s.handL, s.handR), off = len(sub(v, mul(s.point, BUTT - p.rightOn))); if (off > 1.5) bad('left hand off', f, off); }
      if (!stuck && p.q.lhIn === 3 && arm === 'sword') { const v = sub(s.handL, s.handR), off = len(sub(v, mul(s.point, dot(v, s.point)))); if (off > 1.6) bad('left hand off', f, off); }
    }
    for (const [n, h, t] of [['L', s.heelL, s.toeL], ['R', s.heelR, s.toeR]] as const) if (Math.min(h[2], t[2]) < -0.9 && !(m.ground && f >= m.ground[0] && f <= m.ground[1])) bad(`foot ${n} under`, f, Math.min(h[2], t[2]));
    for (const [n, h, a] of [['L', s.hipL, s.ankleL], ['R', s.hipR, s.ankleR]] as const) if (len(sub(a, h)) > (B.thigh + B.shank) * 1.0005) bad(`leg ${n} too short`, f, len(sub(a, h)));
    const w = (m.carried?.(f) ?? 0);
    if (was && !m.carried) for (const [n, t0, t1, h0, h1] of [['L', was.s.toeL, s.toeL, was.s.heelL, s.heelL], ['R', was.s.toeR, s.toeR, was.s.heelR, s.heelR]] as const) if (t0[2] < 0.6 && t1[2] < 0.6) { const d = Math.min(Math.hypot(t1[0] - t0[0], t1[1] - t0[1]), h0[2] < 0.6 && h1[2] < 0.6 ? Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) : 99); if (d > 1.8) bad(`foot ${n} slides`, f, d); }
    was = { s, w };
  }
  void STEP; void stepLeft;
  console.log(`${nm} (${m.n + 1}):`, Object.entries(say).map(([k, v]) => `${k} ${v.join(' ')}`).join(' | ') || 'clean');
}
console.log(`BIG CHECK: ${names.length} moves, ${pics} pictures, ${faults} faults`);
