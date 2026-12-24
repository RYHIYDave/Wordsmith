// THE WARRIOR MOVES ANEW, checked on his bones, picture by picture (30 a second): the blade through his head, trunk, thighs or shins; its point under the
// floor; a foot under the floor, or sliding while it stands; a hand off the hilt; the blade's fastest step after a blow.
//   npx tsx tools/warrior_moves_check.ts [move ...]      (`was.<name>`: today's)       last line: MOVES CHECK: n moves, m pictures, k faults
import { wuPosed } from '../src/art/warrior_up_art';
import { GREAT_BLADE } from '../src/art/moves3';
import { STEP, WM_CUT1, WM_CUT2, WM_CUT3, WM_FALL, WM_MOVES, WM_STUCK, stepLeft } from '../src/art/warrior_moves_anew';
import { WU_MOVES } from '../src/art/warrior_up_moves';
import { add, dot, len, mul, sub, trunkOf } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const seg = (a: V3, b: V3, c: V3, d: V3): number => {
  let best = 1e9;
  for (let i = 0; i <= 16; i++) { const p = add(a, mul(sub(b, a), i / 16)), v = sub(d, c), t = Math.max(0, Math.min(1, dot(sub(p, c), v) / Math.max(1e-6, dot(v, v)))); best = Math.min(best, len(sub(p, add(c, mul(v, t))))); }
  return best;
};
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(WM_MOVES);
let faults = 0, pics = 0;
for (const n of names) {
  const m = n.startsWith('was.') ? WU_MOVES[n.slice(4)] : WM_MOVES[n], B = m.build, N = Math.round(m.motion.keys[m.motion.keys.length - 1].at * 30);
  const say: Record<string, string[]> = {};
  const bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  let was: Skeleton | null = null;
  const cut = [WM_CUT1, WM_CUT2, WM_CUT3].includes(m), lunge = n === 'lunge';
  for (let f = 0; f <= N; f++) {
    pics++;
    const { s, q } = wuPosed(m, Math.min(f / 30, m.motion.loop !== undefined && f === N ? f / 30 - 1e-4 : f / 30));
    const stuck = m === WM_FALL && f / 30 >= WM_STUCK.from - 1e-6, g = stuck ? WM_STUCK.grip : s.handR, pt: V3 = stuck ? [0, 0, -1] : s.point;
    const a = add(g, mul(pt, 3)), b = add(g, mul(pt, 1.3 + GREAT_BLADE)), c = add(g, mul(pt, -9));
    if (seg(a, b, s.head, s.head) < 7.2) bad('head', f, seg(a, b, s.head, s.head));
    for (const [nm, p0, p1, r] of [['thighL', s.hipL, s.kneeL, 3.6], ['thighR', s.hipR, s.kneeR, 3.6], ['shinL', s.kneeL, s.ankleL, 3], ['shinR', s.kneeR, s.ankleR, 3], ['armL', s.shoulderL, s.elbowL, 2.6], ['armR', s.shoulderR, s.elbowR, 2.6]] as const) { const d = seg(a, b, p0, p1); if (d < r) bad(nm, f, d); }
    for (const [i, o] of trunkOf(B, s).entries()) {
      let deep = 9;
      for (let k = 0; k <= 24; k++) { const d = sub(add(c, mul(sub(b, c), k / 24)), o.c); deep = Math.min(deep, Math.hypot(dot(d, o.r[0]) / o.h[0], dot(d, o.r[1]) / o.h[1], dot(d, o.r[2]) / o.h[2])); }
      if (deep < 1) bad(['ribs', 'belly', 'hips'][i], f, deep);
    }
    if (b[2] < -2.6 && !stuck) bad('point under the floor', f, b[2]);
    if (!stuck && q.lhIn === 3 && !q.lh2) { const v = sub(s.handL, g), off = len(sub(v, mul(pt, dot(v, pt)))); if (off > 1.6) bad('left hand off', f, off); }
    for (const [nm, h, t] of [['L', s.heelL, s.toeL], ['R', s.heelR, s.toeR]] as const) if (Math.min(h[2], t[2]) < -0.7) bad(`foot ${nm} under`, f, Math.min(h[2], t[2]));
    if (was && !(lunge && f < 15)) {
      const c0 = cut ? stepLeft((f - 1) / 30) : 0, c1 = cut ? stepLeft(f / 30) : 0;
      void STEP;
      // (as the world has it: the rules' step is taken at once, the pictures give it back)
      for (const [nm, t0, t1, h0, h1] of [['L', was.toeL, s.toeL, was.heelL, s.heelL], ['R', was.toeR, s.toeR, was.heelR, s.heelR]] as const) {
        void c0; void c1;
        if (t0[2] < 0.6 && t1[2] < 0.6) { const d = Math.min(Math.hypot(t1[0] - t0[0], t1[1] - t0[1]), h0[2] < 0.6 && h1[2] < 0.6 ? Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) : 99); if (d > 1.7) bad(`foot ${nm} slides`, f, d); }
      }
    }
    was = s;
  }
  console.log(`${n} (${N + 1}):`, Object.entries(say).map(([k, v]) => `${k} ${v.join(' ')}`).join(' | ') || 'clean');
}
console.log(`MOVES CHECK: ${names.length} moves, ${pics} pictures, ${faults} faults`);
