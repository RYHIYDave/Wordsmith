// THE GREAT HAND, A HAND AT ONCE (stills only: art/fleshmancer_onearm.ts): the same four men's skins as the arm it sits on (art/fleshmancer_fight.ts `sewn`), but few and large
// shapes, so that it is a hand at the phone's size from every side: one broad back with one lit plane, four thick knuckles, fingers of three bones each apart from the next, a
// real thumb, and nothing of the arm's cords running on over it: they end at the wrist. It lies in one of three ways:
//   'open'  it stands on its spread fingers: every tip is ON the floor, wherever the wrist is, and the joints find their own bow under the weight;
//   'fist'  down on four thick knuckles, the thumb beside them;
//   a number, 0 spread to 1 shut: in the air.
// Lengths are his (art/skeleton.ts): x the way he faces, y to his left, z up.
import type { Solid7 } from './anew_solid';
import { along, ring } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { mixn, turn } from './fleshmancer_anew';
import { sewn, stitch } from './fleshmancer_fight';

const at = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };
const flat = (v: V3, or: V3 = [1, 0, 0]): V3 => norm([v[0], v[1], 0], or);
export interface HandLies {
  /** The wrist, the hand's way (wrist to knuckles), the way its back looks; how long from wrist to knuckles; whose: 1 his left. */
  w: V3; d: V3; n: V3; big: number; side: 1 | -1; how: 'open' | 'fist' | number;
  /** How far the fingers stand apart (1), and the four fingers' own shutting in the air, first to last. */
  spread?: number; each?: readonly number[]; thumb?: number;
  /** Which of the four men's skins: its back, its last finger, its thumb. */
  skins?: readonly [number, number, number];
}
/** The great hand, and where its tips are. */
export function handNow(b: Solid7, name: string, h: HandLies): V3[] {
  const S = sewn(b), B = h.big, d = norm(h.d), n = norm(sub(h.n, mul(d, dot(h.n, d))), [0, 0, 1]), a = norm(cross(n, d)), T = -h.side, [s0, s1, s2] = (h.skins ?? [1, 3, 0]).map((i) => S.skin[i]);
  const P = (u: number, v: number, z: number): V3 => at(h.w, d, u * B, a, v * T * B, n, z * B), tips: V3[] = [], sp = h.spread ?? 1, down = typeof h.how !== 'number';
  // --- ITS BACK: narrow at the wrist, broad at the knuckles, arched: a lit plane, a middle one, a dark one (`v`: 1 toward the thumb)
  const row = (u: number, wd: number, hi: number, lo: number, lean = 0): V3[] => [[1, -0.5], [1.05, 0.22], [0.7, 0.82], [0.22, 1.04], [-0.26, 1.0], [-0.72, 0.76], [-1.05, 0.12], [-0.98, -0.5], [-0.38, -1], [0.4, -1]].map(([v, z]) => P(u + lean * v, v * wd, z > 0 ? z * hi : z * lo));
  b.loft(`${name}back`, s0, [row(-0.16, 0.25, 0.22, 0.24), row(0.04, 0.3, 0.27, 0.27), row(0.3, 0.41, 0.31, 0.3), row(0.62, 0.52, 0.31, 0.28, 0.03), row(0.9, 0.56, 0.27, 0.22, 0.05), row(1.04, 0.52, 0.17, 0.15, 0.05)], { cap: [true, true], dk: (i, j) => [0.02, 0.05, 0.05, 0, -0.03, -0.07, -0.05, -0.1, -0.12, -0.12][j] - (i === 0 ? 0.04 : 0) });
  // (the ball of the thumb: one full muscle from the wrist's side, the web between it and the first finger)
  b.loft(`${name}ball`, s2, [[0.02, 0.2, 0.13], [0.2, 0.36, 0.2], [0.42, 0.45, 0.2], [0.62, 0.44, 0.12]].map(([u, v, r]) => ring(P(u, v, -0.06), mul(a, T * r * B * 0.9), mul(n, r * B), 8, undefined, 10)), { cap: [true, true], dk: (_i, j) => (j < 3 ? 0.03 : -0.05) });
  // (one seam slantwise over it, where two men meet, and four stitches of black thread, no two alike)
  { const A = P(0.16, 0.34, 0.3), C = P(0.5, -0.34, 0.33), t = norm(sub(C, A)); b.loft(`${name}seam`, S.groove, along([A, lerp3(A, C, 0.35), lerp3(A, C, 0.7), C].map((p, i) => ({ p: at(p, n, [0, 0.022, 0.02, 0][i] * B), x: 0.02 * B, y: 0.022 * B })), n, 4, 45), { cap: [true, true] });
    for (let k = 0; k < 4; k++) stitch(b, S.thread, at(lerp3(A, C, 0.16 + 0.22 * k), n, 0.03 * B), norm(at(cross(n, t), t, 0.5 * (hash(k, 3, 1) - 0.5))), n, (0.055 + 0.03 * hash(k, 1, 2)) * B, 0.02 * B); }
  // --- A FINGER through its four points: each bone thick at its joints, drawn in between; a hard pale plate over the joint; a broad cracked nail
  const finger = (nm: string, Q: readonly V3[], hinge: V3, r: number, sk: number): void => {
    for (let j = 0; j < 3; j++) {
      const p = Q[j], e = Q[j + 1], v = norm(sub(e, p)), up = norm(cross(v, hinge)), k = r * B * [1.1, 1.0, 0.88][j], L = Math.hypot(...sub(e, p));
      b.loft(`${nm}${j}`, sk, along([{ p: at(p, v, -k * 0.4), x: k * 0.78, y: k * 0.8 }, { p: at(p, v, k * 0.25), x: k * 1.04, y: k * 1.08 }, { p: at(p, v, L * 0.52), x: k * 0.86, y: k * 0.9 }, { p: at(e, v, -k * 0.2), x: k * (j === 2 ? 0.8 : 0.95), y: k * (j === 2 ? 0.86 : 0.98) }, { p: at(e, v, k * (j === 2 ? 0.45 : 0.2)), x: k * (j === 2 ? 0.42 : 0.5), y: k * (j === 2 ? 0.5 : 0.6) }], up, 7, 0), { cap: [true, true], dk: (i, y) => [0.05, -0.02, -0.1, -0.12, -0.12, -0.08, 0.02][y % 7] - (i === 0 ? 0.08 : 0) });
      const s = cross(up, v), K = (x: number, y: number, z: number): V3 => at(p, v, x * k, s, y * k, up, z * k);
      if (j) b.loft(`${nm}k${j}`, S.tendon, [[K(-0.75, -0.42, 0.72), K(-0.75, 0.42, 0.72)], [K(-0.1, -0.62, 1.12), K(-0.1, 0.62, 1.12)], [K(0.6, -0.4, 0.98), K(0.6, 0.4, 0.98)]], { open: true, dk: (i) => (i ? -0.12 : 0.04) });
      if (j === 2) { const N = (x: number, y: number, z: number): V3 => at(e, v, x * k, s, y * k, up, z * k); b.loft(`${nm}n`, S.nail, [[N(-0.95, -0.52, 0.86), N(-0.95, 0.52, 0.86)], [N(0.05, -0.6, 0.7), N(0.05, 0.6, 0.7)], [N(0.95, -0.42, 0.2), N(0.95, 0.34, 0.2)]], { open: true, back: S.groove, dk: (i) => (i ? -0.06 : 0.04) }); tips.push(at(e, v, k * 0.5)); }
    }
  };
  const LONG = [0.96, 1.08, 1.03, 0.84], R = [0.17, 0.178, 0.172, 0.152], F = flat(at(d, n, d[2] < -0.75 ? 0.9 : 0)), side: V3 = [-F[1], F[0], 0], toThumb = Math.sign(dot(side, a) * T) || 1;
  for (let i = 0; i < 4; i++) {
    const v = 0.4 - 0.27 * i, K = P(1.0 - 0.05 * Math.abs(i - 1.2), v, 0.03), L = [0.5, 0.35, 0.27].map((q) => q * LONG[i] * B), r = R[i], sk = i === 3 ? s1 : s0; let Q: V3[], hinge = mul(a, 1);
    if (h.how === 'open') {
      // (its tip on the floor; the last bone pressed flat; the two before it bow up, as they must who carry him)
      const g = ((16 - 17 * i) * sp * Math.PI) / 180, way = at(mul(F, Math.cos(g)), side, Math.sin(g) * toThumb), z = r * B * 0.8, far = Math.min(0.93 * (L[0] + L[1]), 0.7 * (L[0] + L[1]) + 0.35 * K[2]), J2: V3 = at([K[0], K[1], z * 1.25], way, far), k = reach(K, J2, L[0], L[1], [0, 0, 1]);
      Q = [K, k.mid, k.end, at([k.end[0], k.end[1], Math.max(z * 0.9, k.end[2] - L[2] * 0.45)], way, L[2] * 0.95)]; hinge = norm(cross([0, 0, 1], way));
    } else if (h.how === 'fist') {
      // (the first bone goes down onto its far end: that knuckle carries him; the other two are folded back under)
      const way = at(F, side, toThumb * (0.16 - 0.11 * i) * sp), z = r * B * 0.92, drop = Math.min(L[0] * 0.98, Math.max(2, K[2] - z)), run = Math.sqrt(Math.max(1, L[0] ** 2 - drop ** 2)), J1 = at([K[0], K[1], K[2] - drop], way, run); hinge = norm(cross([0, 0, 1], way));
      Q = [K, J1, at(J1, way, -L[1] * 0.96, [0, 0, 1], 0.4), at(J1, way, -L[1] * 0.75 - L[2] * 0.3, [0, 0, 1], L[2] * 0.7)];
    } else {
      const c = h.each?.[i] ?? h.how, dir = norm(at(d, a, T * (0.34 - 0.225 * i) * sp * (1 - 0.75 * c), n, 0.1 * (1 - c))), ax = norm(cross(norm(sub(n, mul(dir, dot(n, dir)))), dir)), q1 = turn(dir, ax, mixn(4, 74, c)), q2 = turn(q1, ax, mixn(12, 92, c)), q3 = turn(q2, ax, mixn(10, 66, c)), J1 = at(K, q1, L[0]), J2 = at(J1, q2, L[1]);
      Q = [K, J1, J2, at(J2, q3, L[2])]; hinge = ax;
    }
    finger(`${name}f${i}`, Q, hinge, r, sk);
    // (THE KNUCKLE: a thick boss of bone under tight skin, and the one short sinew that runs to it, gone by the middle of the hand)
    const kr = r * B * 1.12, u0 = norm(sub(Q[1], K)), kn = norm(at(n, sub(d, u0), 0.5)); b.ball(`${name}kn${i}`, s0, at(K, kn, r * B * 0.28), mul(d, kr * 0.98), mul(a, kr * 0.9), mul(n, kr * 0.92), 5, 8, 0.03);
    if (i < 3) b.loft(`${name}si${i}`, s0, along([{ p: P(0.56 + 0.05 * i, v * 0.76, 0.26), x: 0.01 * B, y: 0.02 * B }, { p: P(0.78, v * 0.88, 0.292), x: 0.03 * B, y: 0.05 * B }, { p: P(0.97, v * 0.98, 0.26), x: 0.04 * B, y: 0.07 * B }], n, 5, 0), { cap: [true, true], dk: (_i, j) => (j === 1 || j === 0 ? 0.05 : -0.05) });
  }
  // --- THE THUMB: two long bones out of its ball, thick, its own way
  const tr = 0.185, K = P(0.42, 0.48, -0.03), TL = [0.46, 0.36, 0.28].map((q) => q * B);
  if (h.how === 'open') {
    const g = (62 * sp * Math.PI) / 180, way = at(mul(F, Math.cos(g)), side, Math.sin(g) * toThumb), z = tr * B * 0.8, J2 = at([K[0], K[1], z * 1.2], way, Math.min(0.9 * (TL[0] + TL[1]), 0.72 * (TL[0] + TL[1]) + 0.3 * K[2])), k = reach(K, J2, TL[0], TL[1], [0, 0, 1]);
    finger(`${name}th`, [K, k.mid, k.end, at([k.end[0], k.end[1], z * 0.85], way, TL[2])], norm(cross([0, 0, 1], way)), tr, s2);
  } else if (h.how === 'fist') {
    // (beside them: down along the first finger, its tip on the floor before it)
    const way = norm(at(mul(F, 0.75), side, toThumb * 0.5)), J2 = at([K[0], K[1], tr * B * 0.95], way, 0.42 * B, side, toThumb * 0.16 * B), k = reach(K, J2, TL[0], TL[1], at(mul(side, toThumb), [0, 0, 1], 0.5));
    finger(`${name}th`, [K, k.mid, k.end, at(k.end, norm(at(F, side, -toThumb * 0.35, [0, 0, 1], -0.12)), TL[2])], norm(cross([0, 0, 1], way)), tr, s2);
  } else {
    const c = h.thumb ?? h.how * 0.8, dir = norm(at(mul(d, mixn(0.62, 0.75, c)), a, T * mixn(0.95, 0.2, c), n, mixn(-0.08, -0.6, c))), nn = norm(sub(at(n, a, T * 0.5), mul(dir, dot(at(n, a, T * 0.5), dir)))), ax = norm(cross(nn, dir)), q2 = turn(dir, ax, mixn(8, 38, c)), q3 = turn(q2, ax, mixn(6, 44, c)), J1 = at(K, dir, TL[0]), J2 = at(J1, q2, TL[1]);
    finger(`${name}th`, [K, J1, J2, at(J2, q3, TL[2])], ax, tr, s2);
  }
  void lerp3; void down;
  return tips;
}
