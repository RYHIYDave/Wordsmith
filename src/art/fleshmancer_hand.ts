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
import { clamp, mixn, turn } from './fleshmancer_anew';
import { sewn, skinned, stitch } from './fleshmancer_fight';
import type { HandWay } from './fleshmancer_fight';
import { fleshLimb, fleshOf } from './fleshmancer_flesh';

const at = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };
const flat = (v: V3, or: V3 = [1, 0, 0]): V3 => norm([v[0], v[1], 0], or);
export interface HandLies {
  /** The wrist, the hand's way (wrist to knuckles), the way its back looks; how long from wrist to knuckles; whose: 1 his left. */
  w: V3; d: V3; n: V3; big: number; side: 1 | -1;
  /** (`stands`: on its way off the floor or down to it: 1 as 'open', 0 as the number `c`; `tips`: it goes on its finger ends, each told where: the four fingers', the thumb's) */
  how: 'open' | 'fist' | number | { stands: number; c: number } | { tips: readonly V3[] };
  /** How far the fingers stand apart (1), and the four fingers' own shutting in the air, first to last. */
  spread?: number; each?: readonly number[]; thumb?: number;
  /** Which of the four men's skins: its back, its last finger, its thumb. */
  skins?: readonly [number, number, number];
}
/** A FINGER OF FLESH through its four points: one skin from the knuckle to the tip, fuller at its joints and under its tip, a broad pale nail. `k`: how thick. Gives back its tip. */
export function fleshFinger(b: Solid7, nm: string, Q: readonly V3[], hinge: V3, k: number, sk: number): V3 {
  const F = fleshOf(b);
  const st: { p: V3; t: V3; w: number; h: number; o: number }[] = [], dir = [0, 1, 2].map((j) => norm(sub(Q[j + 1], Q[j]))), put = (j: number, u: number, w: number, hh: number, o = 0): void => { const t = u < 0.2 && j ? norm(add(dir[j - 1], dir[j])) : u > 0.92 && j < 2 ? norm(add(dir[j], dir[j + 1])) : dir[j]; st.push({ p: lerp3(Q[j], Q[j + 1], u), t, w: w * k, h: hh * k, o: o * k }); };
  put(0, -0.16, 0.82, 0.82); put(0, 0.06, 1.03, 1.03); put(0, 0.5, 0.97, 0.98); put(0, 0.94, 0.98, 0.99, 0.02); put(1, 0.5, 0.93, 0.94, 0.01); put(1, 0.94, 0.92, 0.93, 0.01); put(2, 0.5, 0.89, 0.9, -0.03); put(2, 0.86, 0.76, 0.78, -0.03); put(2, 1.06, 0.5, 0.52, -0.02); put(2, 1.16, 0.16, 0.18);
  const rows = st.map(({ p, t, w, h: hh, o }, i) => { const s = norm(sub(hinge, mul(t, dot(hinge, t)))), up = cross(t, s); return Array.from({ length: 9 }, (_, j) => { const g = ((j + 0.5 + 0.12 * (hash(i, j, 5) - 0.5)) / 9) * Math.PI * 2; return at(p, up, o + Math.cos(g) * hh, s, Math.sin(g) * w); }); });
  b.loft(nm, sk, rows, { cap: [true, true], dk: (i, j) => ((i === 3 || i === 5) && (j < 2 || j > 6) ? 0.03 : i > 7 ? -0.09 : 0) });
  const v = dir[2], s = norm(sub(hinge, mul(v, dot(hinge, v)))), up = cross(v, s), e = Q[3], N = (x: number, y: number, z: number): V3 => at(e, v, x * k, s, y * k, up, z * k);
  b.loft(`${nm}n`, F.nail, [[N(-0.95, -0.46, 0.76), N(-1.02, 0, 0.93), N(-0.95, 0.46, 0.76)], [N(-0.45, -0.5, 0.7), N(-0.45, 0, 0.88), N(-0.45, 0.5, 0.7)], [N(0.08, -0.36, 0.5), N(0.14, 0, 0.62), N(0.08, 0.36, 0.5)]], { open: true, back: F.seam }); return at(e, v, k * 0.5);
}
/** One finger was another's: where it is sewn on, just past the knuckle. */
export function sewnOn(b: Solid7, name: string, Q: readonly V3[], hinge: V3, k: number): void {
  const F = fleshOf(b), v = norm(sub(Q[1], Q[0])), c = at(Q[0], v, k * 0.95), s = norm(sub(hinge, mul(v, dot(hinge, v)))), up = cross(v, s), kk = k * 1.07, on = (g: number, x: number, o = 1): V3 => at(c, v, x, up, Math.cos(g) * kk * o, s, Math.sin(g) * kk * o);
  b.loft(`${name}ls`, F.vein, [-0.22, 0.22].map((x) => Array.from({ length: 12 }, (_q, j) => on((j / 12) * Math.PI * 2, x))));
  // (three stitches, on its back only: more of them, so small, is a blot)
  for (let j = 0; j < 3; j++) { const g = (j - 1) * 0.85 + 0.2 * hash(j, 1, 2); stitch(b, F.thread, on(g, 0, 0.98), v, norm(sub(on(g, 0), c)), 0.4 * kk, 0.45); }
}
/** From here on `b` is painted in flesh: every limb and hand of art/fleshmancer_fight.ts, too, with the bones where they were (his walk on two arms, his fight as it is). */
export function asFlesh(b: Solid7): void {
  const F = fleshOf(b);
  skinned.set(b, {
    limb: (name, Q, r, ref, seed, n) => (name.startsWith('stump') ? fleshLimb(b, name, Q, r, ref, seed, n, { cuts: [], whose: [1], shut: true, veins: false }) : fleshLimb(b, name, Q, r, ref, seed, n, { ...(name.startsWith('two') ? { elbow: 0.5, whose: name.endsWith('-1') ? [3, 1, 2, 0] : [1, 2, 3, 0], ribs: RIBBED } : name === 'yoke' ? { full: 0.5, veins: false } : name === 'great' ? { elbow: 0.6 } : {}) })),
    // (the great hand of his fight: its fingers are found as `greatHand` finds them, to the dot)
    hand: (name, h: HandWay) => {
      const B = h.big, d = norm(h.d), n = norm(sub(h.n, mul(d, dot(h.n, d))), [0, 0, 1]), a = norm(cross(n, d)), cu = (i: number): number => (typeof h.curl === 'number' ? h.curl : h.curl[i]), sp = h.spread ?? 1, tips: V3[] = [], T = -h.side;
      const sk = F.skin[0], P = (u: number, v: number, z: number): V3 => at(h.w, d, u * B, a, v * T * B, n, z * B); back(b, `${name}back`, sk, P);
      const chain = (nm: string, base: V3, dir: V3, nn: V3, L: number, bend: number, r: number, s: number): readonly V3[] => { const ax = norm(cross(nn, dir)), Q: V3[] = [base]; let v = dir; [0.46, 0.33, 0.25].forEach((q, j) => { v = turn(v, ax, j === 0 ? bend * 0.7 : bend); Q.push(at(Q[j], v, L * q * B)); }); tips.push(fleshFinger(b, nm, Q, ax, r * B, s)); return Q; };
      for (let i = 0; i < 4; i++) { const k = ((i - 1.5) / 1.5) * h.side, c = cu(i), dir = norm(at(d, a, k * 0.42 * sp * (1 - 0.7 * c), n, 0.12 * (1 - c))), base = at(h.w, d, 0.95 * B, a, k * 0.42 * B, n, 0.03 * B), nn = norm(sub(n, mul(dir, dot(n, dir)))), Q = chain(`${name}f${i}`, base, dir, nn, [0.82, 0.98, 0.94, 0.74][i] * 1.06, mixn(8, 78, c), 0.15, i === 3 ? F.skin[1] : sk); b.ball(`${name}back`, sk, at(base, n, 0.03 * B), mul(d, 0.17 * B), mul(a, 0.15 * B), mul(n, 0.15 * B), 5, 8, 0.03); if (i === 3) sewnOn(b, name, Q, norm(cross(nn, dir)), 0.15 * B); }
      const tc = h.thumb ?? cu(0) * 0.7, td = norm(at(mul(d, 0.7), a, -h.side * mixn(0.95, 0.25, tc), n, -0.55 * tc)), m = at(n, a, -h.side * 0.5); chain(`${name}th`, at(h.w, d, 0.3 * B, a, -h.side * 0.42 * B, n, -0.02 * B), td, norm(sub(m, mul(td, dot(m, td)))), 0.92, mixn(6, 40, tc), 0.17, sk);
      return tips;
    },
  });
}
/** His ribs round the upper arm. */
export const RIBBED = [0, 1, 2].map((i) => ({ u: 0.24 + 0.08 * i, g0: 36 + 8 * i, g1: 334 - 6 * i, r: 1.75 - 0.15 * i, lean: 0.03 }));
/** THE BACK AND THE BALL OF A HAND OF FLESH: broad planes that run out to the knuckles, hollow between them. `P`: how far along, across (1 toward the thumb), up. */
export function back(b: Solid7, all: string, sk: number, P: (u: number, v: number, z: number) => V3): void {
  const rib = (u: number, wd: number, hi: number, lo: number, k: number): V3[] => [[1.02, -0.45], [1.06, 0.2], [0.8, 0.78], [0.5, 0.98 - k], [0.25, 1.05], [0.0, 1.03 - k], [-0.26, 1.0], [-0.52, 0.86 - k], [-0.8, 0.66], [-1.05, 0.1], [-0.98, -0.5], [-0.4, -1], [0.4, -1]].map(([v, z]) => P(u + 0.05 * v * clamp(u), v * wd, z > 0 ? z * hi : z * lo));
  b.loft(all, sk, [rib(-0.2, 0.24, 0.22, 0.23, 0), rib(0.04, 0.3, 0.27, 0.27, 0), rib(0.32, 0.42, 0.31, 0.3, 0.02), rib(0.64, 0.52, 0.31, 0.28, 0.07), rib(0.9, 0.56, 0.27, 0.22, 0.16), rib(1.05, 0.52, 0.17, 0.15, 0.12)], { cap: [true, true] });
  b.loft(all, sk, [[0.02, 0.2, 0.13], [0.2, 0.36, 0.2], [0.42, 0.45, 0.2], [0.62, 0.44, 0.12]].map(([u, v, r]) => { const c = P(u, v, -0.06), X = sub(P(u, v + r * 0.9, -0.06), c), Y = sub(P(u, v, -0.06 + r), c); return ring(c, X, Y, 8, undefined, 10); }), { cap: [true, true] });
}
/** The great hand, and where its tips are. */
export function handNow(b: Solid7, name: string, h: HandLies): V3[] {
  // (IN FLESH, if the limb it sits on is: the same bones, one closed skin over them and one with the arm's; a finger that was another's, sewn on)
  const fl = skinned.has(b) ? fleshOf(b) : null, S = fl ? { skin: [fl.skin[0], fl.skin[0], fl.skin[0], fl.skin[1]], groove: fl.seam, thread: fl.thread, tendon: fl.skin[0], nail: fl.nail } : sewn(b), B = h.big, d = norm(h.d), n = norm(sub(h.n, mul(d, dot(h.n, d))), [0, 0, 1]), a = norm(cross(n, d)), T = -h.side, [s0, s1, s2] = (fl ? [0, 3, 0] : h.skins ?? [1, 3, 0]).map((i) => S.skin[i]), all = `${name}back`;
  const P = (u: number, v: number, z: number): V3 => at(h.w, d, u * B, a, v * T * B, n, z * B), tips: V3[] = [], sp = h.spread ?? 1, down = typeof h.how !== 'number';
  // --- ITS BACK: narrow at the wrist, broad at the knuckles, arched: a lit plane, a middle one, a dark one (`v`: 1 toward the thumb)
  const row = (u: number, wd: number, hi: number, lo: number, lean = 0): V3[] => [[1, -0.5], [1.05, 0.22], [0.7, 0.82], [0.22, 1.04], [-0.26, 1.0], [-0.72, 0.76], [-1.05, 0.12], [-0.98, -0.5], [-0.38, -1], [0.4, -1]].map(([v, z]) => P(u + lean * v, v * wd, z > 0 ? z * hi : z * lo));
  if (fl) back(b, all, s0, P); else b.loft(`${name}back`, s0, [row(-0.16, 0.25, 0.22, 0.24), row(0.04, 0.3, 0.27, 0.27), row(0.3, 0.41, 0.31, 0.3), row(0.62, 0.52, 0.31, 0.28, 0.03), row(0.9, 0.56, 0.27, 0.22, 0.05), row(1.04, 0.52, 0.17, 0.15, 0.05)], { cap: [true, true], dk: (i, j) => [0.02, 0.05, 0.05, 0, -0.03, -0.07, -0.05, -0.1, -0.12, -0.12][j] - (i === 0 ? 0.04 : 0) });
  // (the ball of the thumb: one full muscle from the wrist's side, the web between it and the first finger)
  if (!fl) b.loft(`${name}ball`, s2, [[0.02, 0.2, 0.13], [0.2, 0.36, 0.2], [0.42, 0.45, 0.2], [0.62, 0.44, 0.12]].map(([u, v, r]) => ring(P(u, v, -0.06), mul(a, T * r * B * 0.9), mul(n, r * B), 8, undefined, 10)), { cap: [true, true], dk: (_i, j) => (j < 3 ? 0.03 : -0.05) });
  // (one seam slantwise over it, where two men meet, and four stitches of black thread, no two alike)
  if (!fl) { const A = P(0.16, 0.34, 0.3), C = P(0.5, -0.34, 0.33), t = norm(sub(C, A)); b.loft(`${name}seam`, S.groove, along([A, lerp3(A, C, 0.35), lerp3(A, C, 0.7), C].map((p, i) => ({ p: at(p, n, [0, 0.022, 0.02, 0][i] * B), x: 0.02 * B, y: 0.022 * B })), n, 4, 45), { cap: [true, true] });
    for (let k = 0; k < 4; k++) stitch(b, S.thread, at(lerp3(A, C, 0.16 + 0.22 * k), n, 0.03 * B), norm(at(cross(n, t), t, 0.5 * (hash(k, 3, 1) - 0.5))), n, (0.055 + 0.03 * hash(k, 1, 2)) * B, 0.02 * B); }
  // --- A FINGER through its four points: each bone thick at its joints, drawn in between; a hard pale plate over the joint; a broad cracked nail
  const finger = (nm: string, Q: readonly V3[], hinge: V3, r: number, sk: number): void => {
    if (fl) { tips.push(fleshFinger(b, nm, Q, hinge, r * B, sk)); return; }
    for (let j = 0; j < 3; j++) {
      const p = Q[j], e = Q[j + 1], v = norm(sub(e, p)), up = norm(cross(v, hinge)), k = r * B * [1.1, 1.0, 0.88][j], L = Math.hypot(...sub(e, p));
      b.loft(`${nm}${j}`, sk, along([{ p: at(p, v, -k * 0.4), x: k * 0.78, y: k * 0.8 }, { p: at(p, v, k * 0.25), x: k * 1.04, y: k * 1.08 }, { p: at(p, v, L * 0.52), x: k * 0.86, y: k * 0.9 }, { p: at(e, v, -k * 0.2), x: k * (j === 2 ? 0.8 : 0.95), y: k * (j === 2 ? 0.86 : 0.98) }, { p: at(e, v, k * (j === 2 ? 0.45 : 0.2)), x: k * (j === 2 ? 0.42 : 0.5), y: k * (j === 2 ? 0.5 : 0.6) }], up, 7, 0), { cap: [true, true], dk: (i, y) => [0.05, -0.02, -0.1, -0.12, -0.12, -0.08, 0.02][y % 7] - (i === 0 ? 0.08 : 0) });
      const s = cross(up, v), K = (x: number, y: number, z: number): V3 => at(p, v, x * k, s, y * k, up, z * k);
      if (j) b.loft(`${nm}k${j}`, S.tendon, [[K(-0.75, -0.42, 0.72), K(-0.75, 0.42, 0.72)], [K(-0.1, -0.62, 1.12), K(-0.1, 0.62, 1.12)], [K(0.6, -0.4, 0.98), K(0.6, 0.4, 0.98)]], { open: true, dk: (i) => (i ? -0.12 : 0.04) });
      if (j === 2) { const N = (x: number, y: number, z: number): V3 => at(e, v, x * k, s, y * k, up, z * k); b.loft(`${nm}n`, S.nail, [[N(-0.95, -0.52, 0.86), N(-0.95, 0.52, 0.86)], [N(0.05, -0.6, 0.7), N(0.05, 0.6, 0.7)], [N(0.95, -0.42, 0.2), N(0.95, 0.34, 0.2)]], { open: true, back: S.groove, dk: (i) => (i ? -0.06 : 0.04) }); tips.push(at(e, v, k * 0.5)); }
    }
  };
  const LONG = [0.96, 1.08, 1.03, 0.84], R = [0.17, 0.178, 0.172, 0.152], F = flat(at(d, n, d[2] < -0.75 ? 0.9 : 0)), side: V3 = [-F[1], F[0], 0], toThumb = Math.sign(dot(side, a) * T) || 1;
  /** Its points and its hinge as it lies `how`; between two ways, between the two. */
  type Lies = { Q: V3[]; hinge: V3 }; type How = 'open' | 'fist' | number;
  /** On its end, as a spider's leg stands: out from the knuckle, a high knee, and the last bone straight down on its tip. */
  const onTip = (K: V3, T: V3, L: readonly number[], r: number): Lies => { const way = flat(sub(T, K), F), t = at(T, [0, 0, 1], r * 0.5), J2 = at(t, [0, 0, 1], L[2] * 0.93, way, -L[2] * 0.3), k = reach(K, J2, L[0], L[1], at([0, 0, 1], way, 0.25)); return { Q: [K, k.mid, k.end, at(k.end, norm(sub(t, k.end)), L[2])], hinge: norm(cross([0, 0, 1], way)) }; };
  const between = (one: (how: How) => Lies): Lies => { const w = h.how; if (typeof w !== 'object' || 'tips' in w) return one(typeof w === 'object' ? 0 : w); if (w.stands >= 0.999) return one('open'); if (w.stands <= 0.001) return one(w.c); const A = one(w.c), O = one('open'); return { Q: A.Q.map((q, j) => lerp3(q, O.Q[j], w.stands)), hinge: norm(lerp3(A.hinge, O.hinge, w.stands), A.hinge) }; };
  for (let i = 0; i < 4; i++) {
    const v = 0.4 - 0.27 * i, K = P(1.0 - 0.05 * Math.abs(i - 1.2), v, 0.03), L = [0.5, 0.35, 0.27].map((q) => q * LONG[i] * B), r = R[i], sk = i === 3 ? s1 : s0;
    const { Q, hinge } = typeof h.how === 'object' && 'tips' in h.how ? onTip(K, h.how.tips[i], L, r * B) : between((how) => { let Q: V3[], hinge = mul(a, 1);
    if (how === 'open') {
      // (its tip on the floor; the last bone pressed flat; the two before it bow up, as they must who carry him)
      const g = ((16 - 17 * i) * sp * Math.PI) / 180, way = at(mul(F, Math.cos(g)), side, Math.sin(g) * toThumb), z = r * B * 0.8, far = Math.min(0.93 * (L[0] + L[1]), 0.7 * (L[0] + L[1]) + 0.35 * K[2]), J2: V3 = at([K[0], K[1], z * 1.25], way, far), k = reach(K, J2, L[0], L[1], [0, 0, 1]);
      Q = [K, k.mid, k.end, at([k.end[0], k.end[1], Math.max(z * 0.9, k.end[2] - L[2] * 0.45)], way, L[2] * 0.95)]; hinge = norm(cross([0, 0, 1], way));
    } else if (how === 'fist') {
      // (the first bone goes down onto its far end: that knuckle carries him; the other two are folded back under)
      const way = at(F, side, toThumb * (0.16 - 0.11 * i) * sp), z = r * B * 0.92, drop = Math.min(L[0] * 0.98, Math.max(2, K[2] - z)), run = Math.sqrt(Math.max(1, L[0] ** 2 - drop ** 2)), J1 = at([K[0], K[1], K[2] - drop], way, run); hinge = norm(cross([0, 0, 1], way));
      Q = [K, J1, at(J1, way, -L[1] * 0.96, [0, 0, 1], 0.4), at(J1, way, -L[1] * 0.75 - L[2] * 0.3, [0, 0, 1], L[2] * 0.7)];
    } else {
      const c = h.each?.[i] ?? how, dir = norm(at(d, a, T * (0.34 - 0.225 * i) * sp * (1 - 0.75 * c), n, 0.1 * (1 - c))), ax = norm(cross(norm(sub(n, mul(dir, dot(n, dir)))), dir)), q1 = turn(dir, ax, mixn(4, 74, c)), q2 = turn(q1, ax, mixn(12, 92, c)), q3 = turn(q2, ax, mixn(10, 66, c)), J1 = at(K, q1, L[0]), J2 = at(J1, q2, L[1]);
      Q = [K, J1, J2, at(J2, q3, L[2])]; hinge = ax;
    }
    return { Q, hinge }; });
    finger(`${name}f${i}`, Q, hinge, r, sk);
    // (THE KNUCKLE: a thick boss of bone under tight skin, and the one short sinew that runs to it, gone by the middle of the hand)
    const kr = r * B * 1.12, u0 = norm(sub(Q[1], K)), kn = norm(at(n, sub(d, u0), 0.5)); if (fl) b.ball(all, s0, at(K, kn, r * B * 0.16, d, -0.02 * B), mul(d, kr * 1.12), mul(a, kr * 0.98), mul(n, kr * 0.98), 5, 8, 0.03); else b.ball(`${name}kn${i}`, s0, at(K, kn, r * B * 0.28), mul(d, kr * 0.98), mul(a, kr * 0.9), mul(n, kr * 0.92), 5, 8, 0.03);
    if (fl && i === 3) sewnOn(b, name, Q, hinge, r * B);
    if (i < 3 && !fl) b.loft(`${name}si${i}`, s0, along([{ p: P(0.56 + 0.05 * i, v * 0.76, 0.26), x: 0.01 * B, y: 0.02 * B }, { p: P(0.78, v * 0.88, 0.292), x: 0.03 * B, y: 0.05 * B }, { p: P(0.97, v * 0.98, 0.26), x: 0.04 * B, y: 0.07 * B }], n, 5, 0), { cap: [true, true], dk: (_i, j) => (j === 1 || j === 0 ? 0.05 : -0.05) });
  }
  // --- THE THUMB: two long bones out of its ball, thick, its own way
  const tr = 0.185, K = P(0.42, 0.48, -0.03), TL = [0.46, 0.36, 0.28].map((q) => q * B);
  { const { Q, hinge } = typeof h.how === 'object' && 'tips' in h.how ? onTip(K, h.how.tips[4], TL, tr * B) : between((how) => {
    if (how === 'open') {
      const g = (62 * sp * Math.PI) / 180, way = at(mul(F, Math.cos(g)), side, Math.sin(g) * toThumb), z = tr * B * 0.8, J2 = at([K[0], K[1], z * 1.2], way, Math.min(0.9 * (TL[0] + TL[1]), 0.72 * (TL[0] + TL[1]) + 0.3 * K[2])), k = reach(K, J2, TL[0], TL[1], [0, 0, 1]);
      return { Q: [K, k.mid, k.end, at([k.end[0], k.end[1], z * 0.85], way, TL[2])], hinge: norm(cross([0, 0, 1], way)) };
    }
    if (how === 'fist') {
      // (beside them: down along the first finger, its tip on the floor before it)
      const way = norm(at(mul(F, 0.75), side, toThumb * 0.5)), J2 = at([K[0], K[1], tr * B * 0.95], way, 0.42 * B, side, toThumb * 0.16 * B), k = reach(K, J2, TL[0], TL[1], at(mul(side, toThumb), [0, 0, 1], 0.5));
      return { Q: [K, k.mid, k.end, at(k.end, norm(at(F, side, -toThumb * 0.35, [0, 0, 1], -0.12)), TL[2])], hinge: norm(cross([0, 0, 1], way)) };
    }
    const c = h.thumb ?? how * 0.8, dir = norm(at(mul(d, mixn(0.62, 0.75, c)), a, T * mixn(0.95, 0.2, c), n, mixn(-0.08, -0.6, c))), nn = norm(sub(at(n, a, T * 0.5), mul(dir, dot(at(n, a, T * 0.5), dir)))), ax = norm(cross(nn, dir)), q2 = turn(dir, ax, mixn(8, 38, c)), q3 = turn(q2, ax, mixn(6, 44, c)), J1 = at(K, dir, TL[0]), J2 = at(J1, q2, TL[1]);
    return { Q: [K, J1, J2, at(J2, q3, TL[2])], hinge: ax };
  }); finger(`${name}th`, Q, hinge, tr, s2); }
  void down;
  return tips;
}
