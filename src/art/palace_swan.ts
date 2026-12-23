// THE PALACE'S SMALL ONES ANEW: THE WILD SWAN of the Swan Gardens (floor 16). Behind PALACE_SMALL_ANEW, off. What it is is as it was
// (art/garden_swans.ts, his picks: the court's own swans gone wild, knee-high, in flocks, “Wings raised in threat”, “Not a goose or duck”); how it
// is built is new: THE NECK FIRST, always as long as it is, an S even in sleep; the wings two sails with feathers of their own; white that is
// violet and indigo in its own shadow; the black mask, the orange bill; brambles and duckweed on it; one in two with a torn wing.
import { D, clamp01, dot3, hash, len3, lerp, lerp3, seg } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { lay, light, rgb } from './cult_light';
import type { Lit } from './cult_light';
import { begin } from './cult_anew';
import type { Px } from '../engine/px';

export const ST = {
  plume: ['#17123e', '#322a6c', '#5c549c', '#9892c4', '#d2cadc', '#f8efdf', '#fffdf6'],
  under: ['#120e34', '#262058', '#463e84', '#746ca8', '#a8a0c6', '#d6cedc', '#f4eee6'],
  bill: ['#4a1030', '#7e2030', '#bc3e24', '#ec6a1e', '#ff9434', '#ffc05c', '#ffe8a4'],
  jet: ['#04030c', '#0a0818', '#141028', '#241c40', '#3e3460', '#6a6090', '#b4b0d4'],
  thorn: ['#160a20', '#2c1430', '#4e2438', '#7a3e3a', '#a66444', '#cc9054', '#ecc484'],
  weed: ['#0a1c2c', '#123c3c', '#1e6444', '#3a8e42', '#6cb844', '#a8dc58', '#e2f69c'],
} as const;
export type SwanWho = 'swan' | 'swant';
export const SWAN_CANVAS: Canvas = { w: 230, h: 190, ax: 110, ay: 122 };
/** A WING, the left one: its elbow, its bend (the wrist), its end, from its shoulder; the way its arm's feathers hang and its hand's. */
export interface Wing { elb: V3; wri: V3; tip: V3; sec: V3; pri: V3 }
export interface SwanPose {
  at: V3;
  lean: number;
  roll: number;
  yaw: number;
  /** Its neck: two points it bends by and where its head is, from its root in the body's own lengths (its length stays its own). */
  n1: V3;
  n2: V3;
  n3: V3;
  /** Its head: nose up (less than 0) or down, leant, turned; the bill open, 0 to 1. */
  head: V3;
  gape: number;
  L: Wing;
  R: Wing;
  footL: V3;
  footR: V3;
  eyes: number;
  /** Feathers thrown off it: how far they have flown (0 none, 1 down), how many (0 to 1). */
  burst: number;
  many: number;
  dead: number;
}
const w = (elb: V3, wri: V3, tip: V3, sec: V3, pri: V3): Wing => ({ elb, wri, tip, sec, pri });
/** Folded along the back; half up, as a swan sails at you; up like two sails; thrown out wide; beaten down. */
export const FOLD = w([-6, 1.6, 0.4], [3, 2.0, -0.4], [-6, 1.6, 1.4], [-1, -0.06, -0.16], [-1, -0.2, 0.1]);
export const BUSK = w([-3.6, 3, 4.4], [4, 4.6, 9], [-4, 4.8, 11.5], [-0.35, 0.08, 0.94], [-0.95, 0.06, 0.3]);
export const SAIL = w([-2, 3.6, 6], [2.6, 5.6, 15], [-1.4, 7, 22.5], [-0.97, 0.04, 0.24], [-0.62, 0.16, 0.8]);
export const WIDE = w([0.6, 6, 2.4], [3, 14, 6], [0, 22, 7], [-1, 0.16, -0.1], [-0.7, 0.9, 0]);
export const DOWN = w([1, 5.6, -0.6], [4, 13, -3.4], [3, 19, -8], [-0.95, 0.3, -0.24], [-0.6, 0.72, -0.62]);
export const NECK = 25;
export const SWAN_REST: SwanPose = {
  at: [0, 0, 0], lean: 0, roll: 0, yaw: 0, n1: [9, 0, 3], n2: [-6, 0, 15], n3: [5.6, 0, 23], head: [10, 0, 0], gape: 0, L: BUSK, R: BUSK, footL: [1.6, 3.4, 0.8], footR: [-2, -3.4, 0.8], eyes: 1, burst: 0, many: 0, dead: 0,
};
/** Its neck's points, its root to its head, just as long as it is however it is bent. */
export function neckOf(Q: SwanPose): V3[] {
  const N = 12;
  const at = (k: number): V3 => { const a = (1 - k) ** 3, b = 3 * k * (1 - k) ** 2, c = 3 * k * k * (1 - k), d = k ** 3; void a; return add(add(mul(Q.n1, b), mul(Q.n2, c)), mul(Q.n3, d)); };
  const pts = Array.from({ length: N + 1 }, (_, i) => at(i / N));
  let L = 0;
  for (let i = 0; i < N; i++) L += len3(sub(pts[i + 1], pts[i]));
  return pts.map((p) => mul(p, NECK / (L || 1)));
}
export const swanBody = (Q: SwanPose) => seg([0, 0, 9], Q.lean, Q.roll, Q.yaw, Q.at);
const ROOT: V3 = [8.4, 0, 11.4];
/** Where its bill's end is, and its right wing's bend (the points of its blow). */
export const billAt = (Q: SwanPose): V3 => { const n = neckOf(Q); return swanBody(Q).to(add(ROOT, add(n[n.length - 1], [6 * Math.cos(Q.head[0] * D), 0, -6 * Math.sin(Q.head[0] * D)]))); };
const armOf = (W0: Wing, s: number): { sh: V3; elb: V3; wri: V3; tip: V3 } => {
  const m = (v: V3): V3 => [v[0], v[1] * s, v[2]];
  const sh: V3 = [3.6, 3.6 * s, 13];
  const elb = add(sh, mul(norm(m(W0.elb)), 6.6));
  const wri = add(elb, mul(norm(sub(add(sh, m(W0.wri)), elb)), 10.2));
  const tip = add(wri, mul(norm(sub(add(sh, m(W0.tip)), wri)), 8.6));
  return { sh, elb, wri, tip };
};
export const bendAt = (Q: SwanPose): V3 => swanBody(Q).to(armOf(Q.R, -1).wri);

export interface SwanDrawn { px: Px; lit: Lit; eyes: readonly (readonly [number, number])[] }
export function paintSwan(who: SwanWho, yaw: number, Q: SwanPose, C: Canvas = SWAN_CANVAS): SwanDrawn {
  const { fig: g, stuff, of } = begin(yaw);
  const S = swanBody(Q);
  const at = (p: V3): V3 => { const q = S.to(p); return [q[0], q[1], Math.max(0.5, q[2])]; };
  // (duckweed dried on its breast and its belly, a few flecks on its back)
  const plume = of({ tones: ST.plume, hollow: 0.26, least: 0.38, at: (p, n) => { const q = S.back([dot3(p, g.F), dot3(p, g.L), p[2]]); const c = hash(Math.floor(q[0] / 2.4), Math.floor(q[2] / 1.6) + Math.floor(q[1] / 2.6) * 9, 7); return c < 0.17 && q[2] < 9 && n[2] < 0.5 ? { as: weed } : { d: (c > 0.8 ? -0.7 : 0) + (n[2] < -0.2 ? -0.8 : 0) }; } });
  const weed = of({ tones: ST.weed, least: 0.3 });
  const neck = of({ tones: ST.plume, hollow: 0.2, least: 0.16 });
  const quills = [0, 1].map((o) => of({ tones: ST.plume, hollow: 0.2, least: 0.38, at: () => ({ d: o ? -0.55 : 0.1 }) }));
  const prim = [0, 1].map((o) => of({ tones: ST.under, hollow: 0.2, least: 0.42, at: () => ({ d: o ? 0.2 : 0.8 }) }));
  const bill = of({ tones: ST.bill, shine: 0.4, least: 0.44 });
  const jet = of({ tones: ST.jet, shine: 0.6 });
  const thorn = of({ tones: ST.thorn, least: 0.2 });
  // ITS BODY: a boat, deep in the breast, drawn up to a tail
  const E = (c: V3, r: V3, b = 2): void => g.ell(plume, 'body', c, r, b, undefined, S);
  E([4.6, 0, 9.6], [7.2, 5.6, 6.0]); E([-3.4, 0, 9.4], [8.6, 6.0, 5.4]); E([-10.4, 0, 11], [5.4, 3.8, 3.0]);
  for (const o of [-2.4, 0, 2.4]) g.tri(plume, 'tail', S.to([-12, o - 1.6, 11.6]), S.to([-12, o + 1.6, 11.6]), S.to([-20.4 + Math.abs(o) * 0.6, o * 1.5, 13.8]), 0.6, 0.3);
  // ITS WINGS
  for (const s of [1, -1]) {
    const W0 = s > 0 ? Q.L : Q.R;
    const a = armOf(W0, s);
    const P = (['sh', 'elb', 'wri', 'tip'] as const).map((k) => at(a[k]));
    const n = `wing${s}`;
    g.rod(plume, n, P, [3.0, 2.6, 2.3, 1.0], 1);
    const sd = norm([W0.sec[0], W0.sec[1] * s, W0.sec[2]]), pd = norm([W0.pri[0], W0.pri[1] * s, W0.pri[2]]);
    const torn = who === 'swant' && s > 0;
    const M = 13;
    for (let i = 0; i < M; i++) {
      const k = i / (M - 1);
      if (torn && (i === 5 || i === 6 || i === 9)) continue;
      // (from the shoulder to the end of its hand; the arm's feathers one way, the hand's opening like a fan)
      const seg3 = k * 3;
      const j = Math.min(2, Math.floor(seg3));
      const o = lerp3(P[j], P[j + 1], seg3 - j);
      const h = clamp01((k - 0.5) / 0.5);
      const dir = S.way(norm(lerp3(sd, pd, h ** 0.8)));
      const L = (k < 0.5 ? lerp(8.5, 12.5, k * 2) : lerp(12.5, 15.5, Math.sin(h * 2.2))) * (torn && i > 3 ? 0.62 + 0.3 * hash(i, 1, 3) : 1);
      const arm = norm(sub(P[j + 1], P[j]), [0, 0, 1]);
      const ac = norm(sub(arm, mul(dir, dot3(arm, dir))), [0, 0, 1]);
      const e0 = add(o, mul(dir, L));
      const e: V3 = [e0[0], e0[1], Math.max(0.5, e0[2])];
      const mid = lerp3(o, e, 0.7);
      const m = (h > 0.35 ? prim : quills)[i % 2];
      const wd = lerp(1.75, 1.35, h);
      g.tri(m, `${n}f${i}`, add(o, mul(ac, -wd)), add(o, mul(ac, wd)), add(mid, mul(ac, wd)), 0.42, 0.2);
      g.tri(m, `${n}f${i}`, add(o, mul(ac, -wd)), add(mid, mul(ac, wd)), add(mid, mul(ac, -wd)), 0.42, 0.2);
      g.tri(m, `${n}f${i}`, add(mid, mul(ac, -wd)), add(mid, mul(ac, wd)), e, 0.42, 0.2);
      // (the short ones that lie over their roots)
      if (i < M - 1 && !(torn && i > 4)) g.cone(quills[(i + 1) % 2], `${n}c${i >> 1}`, o, add(o, mul(dir, L * 0.36)), 1.7, 0.8, 0.5);
    }
  }
  // ITS NECK AND HEAD
  const pts = neckOf(Q).map((p) => at(add(ROOT, p)));
  g.rod(neck, 'neck', pts, pts.map((_, i) => lerp(3.1, 1.75, Math.min(1, (i / (pts.length - 1)) * 1.6))), 0.9);
  const hd = seg([0, 0, 0], Q.head[0], Q.head[1], Q.head[2], [0, 0, 0]);
  const c0 = pts[pts.length - 1];
  const H = (p: V3): V3 => { const q = add(c0, S.way(hd.way(p))); return [q[0], q[1], Math.max(0.5, q[2])]; };
  g.cone(neck, 'neck', c0, H([2.4, 0, 0.5]), 2.35, 2.2, 0.8);
  g.cone(jet, 'mask', H([3.4, 0, 0.3]), H([5.0, 0, 0]), 1.75, 1.4, 0.4);
  for (const s of [1, -1]) g.cone(jet, 'mask', H([4.2, s * 1.0, 0.3]), H([2.4, s * 2.05, 0.7]), 0.8, 0.5, 0.3);
  g.ellOn(jet, 'knob', H([5.2, 0, 1.6]), [1.25, 0, 0], [0, 1.2, 0], [0, 0, 1.25], 0.3);
  g.cone(bill, 'bill', H([5.2, 0, 0.1]), H([10.4, 0, -1.5]), 1.5, 0.95, 0.3);
  g.cone(jet, 'nail', H([10.4, 0, -1.6]), H([11, 0, -2]), 0.7, 0.5, 0);
  const jw = seg([0, 0, 0], Q.gape * 34, 0, 0, [0, 0, 0]);
  const J = (p: V3): V3 => H(add([4, 0, -0.9], jw.way(p)));
  g.cone(bill, 'jaw', J([0.4, 0, -0.2]), J([5.6, 0, -1.2]), 1.0, 0.65, 0.2);
  if (Q.gape > 0.3) g.cone(of({ tones: ST.thorn }), 'maw', H([5, 0, -1]), lerp3(H([8, 0, -1.4]), J([4, 0, -0.8]), 0.5), 0.9, 0.5, 0);
  // ITS LEGS: black, scaled, broad webs
  for (const s of [1, -1]) {
    const f = s > 0 ? Q.footL : Q.footR;
    const top = S.to([-1, s * 3, 6]);
    const kn: V3 = [(top[0] + f[0]) / 2 - 1.2, (top[1] + f[1]) / 2, (top[2] + f[2]) / 2 + 0.6];
    g.cone(jet, 'leg' + s, top, kn, 1.7, 1.05, 0.5); g.cone(jet, 'leg' + s, kn, f, 1.0, 0.9, 0.4);
    const up = clamp01((f[2] - 1.4) / 3) * (Q.dead > 0.5 ? 0.3 : 1);
    const t = (a: number, l: number): V3 => { const c = Math.cos(a), q = Math.sin(a); return add(f, [c * l * (1 - up * 0.4), q * l * (1 - up * 0.7), -0.3 - up * l * 0.8]); };
    const flo = (p: V3): V3 => [p[0], p[1], Math.max(0.35, p[2])];
    g.tri(jet, 'web' + s, f, flo(t(-0.55, 5)), flo(t(0, 5.8)), 0.5, 0.2); g.tri(jet, 'web' + s, f, flo(t(0, 5.8)), flo(t(0.55, 5)), 0.5, 0.2);
  }
  // THE BRAMBLE caught round it: a dark runner over the shoulders and under the neck, thorned, two leaves on it still
  const br: V3[] = [[10.6, 3.6, 8], [12.4, 0, 10.6], [9.4, -4.4, 12.6], [2, -5.4, 14.6], [-5, -5.8, 12.6]];
  g.rod(thorn, 'bramble', br.map(at), [0.8, 1.05, 1.05, 0.95, 0.6], 0.2);
  for (let i = 0; i < 6; i++) { const q = (i + 0.4) / 6 * 4, j = Math.floor(q); const p = lerp3(br[j], br[j + 1], q - j); const out = norm([p[0] * 0.05, p[1] || 0.3, p[2] - 9]); g.cone(thorn, 'bramble', at(p), at(add(p, add(mul(out, 2.4), [0.8, 0, 0]))), 0.6, 0.15, 0.1); }
  for (const p of [[10.8, -3, 12.4], [-1, -6, 15]] as const) g.ellOn(weed, 'leaf' + p[0], at(p), S.way([1.9, 0, 0.6]), S.way([0, 0.6, 0.4]), S.way([-0.4, 0, 1.3]), 0);

  const lit = light(g.sc, stuff, C.ax, C.ay, C.w, C.h, null, { rim: Q.dead < 0.5 });
  const own: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const eyes: [number, number][] = [];
  for (const s of [1, -1]) {
    const nn = S.way(hd.way(norm([0.3, s, 0.45])));
    if (dot3(own, add(add(mul(g.F, nn[0]), mul(g.L, nn[1])), [0, 0, nn[2]])) < 0.02) continue;
    const p = g.W(H([2.5, s * 2.1, 1.1]));
    if (Q.eyes > 0.3 && Q.dead < 0.5) { lay(lit, p, ['kk', 'kp'], { k: '#0a0818', p: '#ff4f8a' }, 2.6); const q = lit.at(p); eyes.push([q[0], q[1]]); } else lay(lit, p, ['kk'], { k: '#2a2048' }, 2.6);
  }
  // FEATHERS struck off it: they leap up and out, turn over, and are a long time coming down
  if (Q.many > 0 && Q.burst > 0) {
    const k = Q.burst, n = Math.round(26 * Q.many);
    const o = lit.at(g.W(S.to([0, 0, 10])));
    const gy = lit.at(g.W([0, 0, 0]))[1];
    for (let i = 0; i < n; i++) {
      const a = hash(i, 1, 61) * 6.283, v = 0.5 + 0.8 * hash(i, 2, 61);
      const out = 1 - (1 - Math.min(1, k * 2.4)) ** 3;
      const x = o[0] + Math.cos(a) * 27 * v * out + 5 * Math.sin(k * 9 + i);
      const fy = gy - 3 + Math.sin(a) * 13 * v;
      const y = Math.min(fy, o[1] + Math.sin(a) * 10 * out - 26 * v * out + 46 * Math.max(0, k - 0.12) ** 1.35 * (0.7 + 0.6 * hash(i, 3, 61)));
      const lain = y >= fy - 0.5, t = lain ? hash(i, 4, 61) * 3.1 : k * 11 + i * 2;
      const L = i % 4 === 0 ? 4 : i % 2 ? 3 : 2;
      const ux = Math.cos(t), uy = Math.sin(t) * (lain ? 0.4 : 0.8);
      for (let q = -L; q <= L; q++) {
        const wx = Math.abs(q) < L - 1 && L > 2 ? 1 : 0;
        for (let e = 0; e <= wx; e++) {
          const X = Math.round(x + ux * q + (Math.abs(uy) > 0.5 ? e : 0)), Y = Math.round(y + uy * q + (Math.abs(uy) > 0.5 ? 0 : e));
          if (X < 0 || Y < 0 || X >= C.w || Y >= C.h) continue;
          const c = rgb(ST.plume[lain ? (e ? 2 : 4) : e ? 3 : q < 0 ? 6 : 5]);
          lit.px.d.set([c[0], c[1], c[2], 255], (Y * C.w + X) * 4);
        }
      }
    }
  }
  void cross;
  return { px: lit.px, lit, eyes };
}
