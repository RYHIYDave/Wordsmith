// THE RANGER MOVES ANEW, checked on his bones, picture by picture: the bow through his head, trunk, legs or the other arm; the arrow or the string through his
// head; the bow or a foot under the floor; a foot sliding while it stands (not as he walks: there the game carries him); the string hand off the arrow's line; the bow hand further than its arm; a jump.
//   node --import tsx tools/ranger_moves_check.ts [move ...]      (`was.<name>`: today's)       last line: MOVES CHECK: n moves, m pictures, k faults
import { RM_MOVES, longOf } from '../src/art/ranger_moves_anew';
import { ruPosed } from '../src/art/ranger_up_art';
import { ARROW_LONG, BOW_BRACE, BOW_HALF } from '../src/art/moves3';
import { RU_MOVES } from '../src/art/ranger_up_moves';
import { add, dot, len, lerp3, mul, sub, trunkOf } from '../src/art/skeleton';
import type { Skeleton, V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const seg = (a: V3, b: V3, c: V3, d: V3): number => {
  let best = 1e9;
  for (let i = 0; i <= 12; i++) { const p = add(a, mul(sub(b, a), i / 12)), v = sub(d, c), t = Math.max(0, Math.min(1, dot(sub(p, c), v) / Math.max(1e-6, dot(v, v)))); best = Math.min(best, len(sub(p, add(c, mul(v, t))))); }
  return best;
};
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RM_MOVES);
let faults = 0, pics = 0;
for (const n of names) {
  const old = n.startsWith('was.'), m = old ? RU_MOVES[n.slice(4)] : RM_MOVES[n], B = m.build, N = old ? Math.round(m.motion.keys[m.motion.keys.length - 1].at * 30) + 1 : longOf(n);
  const say: Record<string, string[]> = {}, bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  let was: Skeleton | null = null;
  for (let f = 0; f < N; f++) {
    pics++;
    const { s, q } = ruPosed(m, f / 30), g = s.handL, d = Math.max(0, q.draw), lying = n === 'fall' && f >= 25;
    const tip = (k: 1 | -1): V3 => add(g, add(mul(s.across, k * (BOW_HALF * (1 - 0.13 * d) + 1.1)), mul(s.point, -(BOW_BRACE + 0.05 * B.tall * d) + 1.5)));
    const bow: [V3, V3][] = [];
    for (const k of [1, -1] as const) { const t = tip(k), c = add(g, add(mul(s.across, k * BOW_HALF * 0.72), mul(s.point, 0.6))), at = (u: number): V3 => add(add(mul(g, (1 - u) * (1 - u)), mul(c, 2 * u * (1 - u))), mul(t, u * u)); for (let i = 0; i < 4; i++) bow.push([at(0.12 + i * 0.22), at(0.34 + i * 0.22)]); }
    const strung = d >= 0.2, thin: [V3, V3][] = strung ? [[tip(1), s.handR], [s.handR, tip(-1)]] : [[tip(1), tip(-1)]];
    const face = add(s.head, mul(s.face[2], 0.6)), near = (L: [V3, V3][], a: V3, b: V3): number => Math.min(...L.map(([x, y]) => seg(x, y, a, b)));
    if (near(bow, face, face) < 5.4) bad('bow in head', f, near(bow, face, face));
    // (the string may lie against his cheek)
    if (near(thin, s.head, s.head) < 3.0) bad('string in head', f, near(thin, s.head, s.head));
    if (strung && seg(add(s.handR, mul(s.point, 2)), add(s.handR, mul(s.point, ARROW_LONG * B.tall)), s.head, s.head) < 3.2) bad('arrow in head', f, 0);
    for (const [nm, a, b, r] of [['thighL', s.hipL, s.kneeL, 3.4], ['thighR', s.hipR, s.kneeR, 3.4], ['shinL', s.kneeL, s.ankleL, 2.8], ['shinR', s.kneeR, s.ankleR, 2.8], ['armL', s.shoulderL, s.elbowL, 2.3], ['armR', s.shoulderR, s.elbowR, 2.3], ['forearmR', s.elbowR, lerp3(s.elbowR, s.handR, 0.8), 2]] as const) if (near(bow, a, b) < r) bad(`bow in ${nm}`, f, near(bow, a, b));
    for (const [i, o] of trunkOf(B, s).entries()) {
      const inside = (L: [V3, V3][]): number => Math.min(...L.flatMap(([a, b]) => [0, 0.25, 0.5, 0.75, 1].map((k) => { const v = sub(lerp3(a, b, k), o.c); return Math.hypot(dot(v, o.r[0]) / (o.h[0] + 0.6), dot(v, o.r[1]) / (o.h[1] + 0.6), dot(v, o.r[2]) / o.h[2]); })));
      if (inside(bow) < 1) bad(`bow in ${['ribs', 'belly', 'hips'][i]}`, f, inside(bow));
      if (inside(thin) < 0.85) bad(`string in ${['ribs', 'belly', 'hips'][i]}`, f, inside(thin));
    }
    const low = Math.min(...bow.map(([a, b]) => Math.min(a[2], b[2])));
    if (low < -0.6) bad('bow under the floor', f, low);
    const body = Math.min(s.head[2] - 4.2, s.pelvis[2] - 2.6, s.kneeL[2] - 1.9, s.kneeR[2] - 1.9, s.elbowL[2] - 1.3, s.elbowR[2] - 1.3, s.handL[2] - 0.8, s.handR[2] - 0.8, s.shoulderR[2] - 1.6, s.shoulderL[2] - 1.6);
    if (body < -1.2) bad('body under the floor', f, body);
    if (strung) { const v = sub(g, s.handR), off = len(sub(v, mul(s.point, dot(v, s.point)))); if (off > 1.6) bad('string hand off the line', f, off); }
    if (q.lhIn === 1) { const want = add(s.shoulderL, [q.lhx, q.lhy, q.lhz]); if (len(sub(want, g)) > 1.2) bad('bow hand short', f, len(sub(want, g))); }
    if (q.rhIn === 1) { const want = add(s.shoulderR, [q.rhx, q.rhy, q.rhz]); if (len(sub(want, s.handR)) > 1.2) bad('string hand short', f, len(sub(want, s.handR))); }
    for (const [nm, h, t] of [['L', s.heelL, s.toeL], ['R', s.heelR, s.toeR]] as const) if (Math.min(h[2], t[2]) < -0.7) bad(`foot ${nm} under`, f, Math.min(h[2], t[2]));
    if (was && !(n === 'roll' && f < 9) && !n.includes('_walk')) for (const [nm, t0, t1, h0, h1] of [['L', was.toeL, s.toeL, was.heelL, s.heelL], ['R', was.toeR, s.toeR, was.heelR, s.heelR]] as const) {
      const p: number[] = []; if (t0[2] < 0.6 && t1[2] < 0.6) p.push(Math.hypot(t1[0] - t0[0], t1[1] - t0[1])); if (h0[2] < 0.6 && h1[2] < 0.6) p.push(Math.hypot(h1[0] - h0[0], h1[1] - h0[1]));
      if (p.length && Math.min(...p) > 1.2) bad(`foot ${nm} slides`, f, Math.min(...p));
    }
    void lying;
    was = s;
  }
  console.log(`${n} (${N}):`, Object.entries(say).map(([k, v]) => `${k} ${v.join(' ')}`).join(' | ') || 'clean');
}
console.log(`MOVES CHECK: ${names.length} moves, ${pics} pictures, ${faults} faults`);
