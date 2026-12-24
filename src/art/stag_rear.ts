// THE HOLLOW STAG REARS: a painting of its own for the great moment of his entrance (floor 9; godot/scripts/boss_cines/stag.gd, `REAR`).
// Not his fight's solids bent into a pose: he is modelled here for this one view, from the side and a little from the front, in the
// picture's own axes (x toward the hero, y up from the floor, z to the eye), his muscles run into one another under one hide, and painted
// in dots in his fight's own colours. In his ribs, on a chain from his spine, an old iron lantern; its light is the one warm thing.
import { Px } from '../engine/px';
import { INK } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { ANTLER, BONE, HIDE, HOLLOW, MANE, MOSS } from './hollow_stag';
import { DEAD, HANG } from './stag_scene';

export type P3 = readonly [number, number, number];
type P2 = readonly [number, number];
const D = Math.PI / 180;
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const h1 = (i: number, s: number): number => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const mix3 = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const plus = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rgb = (h: string): P3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** The picture: dots, and where in it the floor point he stands on is. */
export const REAR = { w: 300, h: 268, ax: 118, ay: 222 } as const;
/** The lantern's gold, from its heart out. */
export const GOLD: Ramp = ['#7a4a22', '#b8752e', '#e2a044', '#f6cf74', '#fff2b8'];
const HOOF: Ramp = ['#17131c', '#2a2430', '#443a48', '#665864', '#8e7e86'];
const IRON: Ramp = ['#0b090d', '#17131a', '#2a242c', '#453c44', '#6a5e62'];

/** How he stands: his joints. A leg: the joint at the body, stifle or elbow, hock or knee, fetlock, the hoof's tip. */
export interface Rear {
  /** His spine, over his rump and at his withers. */
  rump: P2; withers: P2;
  hindNear: P3[]; hindFar: P3[]; foreNear: P3[]; foreFar: P3[];
  /** The top of his neck, his crown, his nose. */
  crest: P3; poll: P3; nose: P3;
  /** The lantern swung out toward the hero, degrees. */
  swing: number;
  /** How bright it burns, 0 to 1. */
  glow: number;
  // --- what the scene adds (src/art/stag_rear_move.ts); none of it given: the still it began as ---
  /** Turned toward the eye: 0 his side, 90 his front. The joints are then said along him (forward, up, toward the eye as he stands side on). */
  yaw?: number;
  /** How much lower the picture has what is nearer the eye (the floor's own slant is half). */
  tilt?: number;
  /** His withers and his rump rolled to one side, dots. */
  sway?: readonly [number, number];
  /** Each foreleg's shoulder gone forward and up with its step: near, far. */
  shoulders?: readonly [P2, P2];
  /** His antlers rolled, degrees; pressed down by his head's lowering (1 as they are). */
  crownRoll?: number; crownHigh?: number;
  /** His jaw, 0 shut, 1 wide. */
  jaw?: number;
  /** What hangs from him blown or left behind: dots, toward the hero. */
  drag?: number;
  /** How far he breathes in: dots. */
  breath?: number;
  /** In the dark of the tree: 0 to 1; and his eyes lit in it. */
  dark?: number; eyes?: number;
  /** His antlers still a tree's branches: their bark grey (1), and no pink round him (`plain` 1). */
  bark?: number; plain?: number;
  /** How many of the tree's boughs grow on his antlers still, of twelve: they break off one by one. */
  boughs?: number;
  /** No grass round his hind hooves. */
  bare?: boolean;
}
/** THE THREE he was chosen from: `coiled` is his. */
export const POSES: Record<'side' | 'tall' | 'coiled', Rear> = {
  side: { rump: [-30, 56], withers: [6, 104], hindNear: [[-20, 55, 10], [6, 46, 14], [-22, 31, 12], [-19, 10.5, 12], [-10, 1.2, 13]], hindFar: [[-14, 57, -9], [18, 49, -10], [-3, 34, -11], [4, 14, -11], [13, 5, -11]],
    foreNear: [[26, 90, 12], [54, 94, 15], [60, 74, 15], [52, 64, 15]], foreFar: [[30, 98, -9], [62, 108, -12], [74, 92, -12], [69, 82, -12]], crest: [26, 128, 3], poll: [36, 140, 5], nose: [60, 128, 11], swing: 8, glow: 1 },
  tall: { rump: [-16, 62], withers: [-6, 118], hindNear: [[-9, 59, 10], [13, 48, 14], [-12, 33, 12], [-6, 10.5, 12], [3, 1.2, 13]], hindFar: [[-3, 60, -9], [25, 52, -10], [8, 36, -11], [17, 14, -11], [26, 5, -11]],
    foreNear: [[16, 104, 12], [42, 116, 15], [52, 98, 15], [46, 87, 15]], foreFar: [[18, 112, -9], [44, 132, -12], [60, 122, -12], [58, 111, -12]], crest: [2, 138, 3], poll: [10, 148, 5], nose: [34, 155, 11], swing: 8, glow: 1 },
  coiled: { rump: [-33, 58], withers: [-3, 110], hindNear: [[-17, 60, 11], [8, 52, 15], [-30, 35, 13], [-20, 10.5, 13], [-11, 1.2, 14]], hindFar: [[-10, 61, -9], [22, 53, -10], [-3, 37, -11], [10, 14, -11], [19, 5, -11]],
    foreNear: [[23, 88, 13], [52, 97, 16], [57, 70, 16], [48, 60, 16]], foreFar: [[27, 100, -9], [59, 117, -12], [74, 95, -12], [68, 83, -12]], crest: [11, 134, 3], poll: [23, 148, 5], nose: [46, 128, 18], swing: 10, glow: 1 },
};

// --- the solids ---
type Mat = 'hide' | 'far' | 'mane' | 'skull' | 'antler' | 'rib' | 'hoof' | 'strip' | 'moss' | 'twig' | 'ear';
interface Rod { a: P3; b: P3; ra: number; rb: number; /** Flattened to the eye by this. */ flat?: number }
/** A part: its solids melted together by `k`; seamed with ink where it stands in front of another. */
interface Part { mat: Mat; k: number; rods: Rod[]; tone?: number; box: [number, number, number, number] }
const distRod = (r: Rod, x: number, y: number, z: number): number => {
  const bx = r.b[0] - r.a[0], by = r.b[1] - r.a[1], bz = r.b[2] - r.a[2];
  const px = x - r.a[0], py = y - r.a[1], pz = z - r.a[2];
  const q = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-6));
  const f = r.flat ?? 1;
  return Math.hypot(px - bx * q, py - by * q, (pz - bz * q) * f) - (r.ra + (r.rb - r.ra) * q);
};
interface Barrel { c: P3; d: P2; n: P2 }
const inEgg = (B: Barrel, o: P3, r: P3, x: number, y: number, z: number): number => {
  // (an egg on his own axes: along his spine, from it to his belly, across him)
  const px = x - B.c[0], py = y - B.c[1];
  const u = (px * B.d[0] + py * B.d[1] - o[0]) / r[0], v = (px * B.n[0] + py * B.n[1] - o[1]) / r[1], w = (z - o[2]) / r[2];
  const k = Math.hypot(u, v, w);
  return (k - 1) * Math.min(r[0], r[1], r[2]);
};

export interface Built { parts: Part[]; B: Barrel; ribs: { s: number; whole: boolean; belly: P3 }[]; hook: P3; lamp: P2; cut: (x: number, y: number, z: number) => number; to: (p: P3) => P3; from: (x: number, y: number, z: number) => P3; lean: number }
/** Everything of him, stood as `P` says. */
export function built(P: Rear): Built {
  const parts: Part[] = [];
  const yaw = (P.yaw ?? 0) * D, cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = P.tilt ?? 0;
  const [swayW, swayR] = P.sway ?? [0, 0];
  const roll = (f: number): number => swayR + (swayW - swayR) * cl((f - P.rump[0]) / Math.max(12, P.withers[0] - P.rump[0]), -0.3, 1.6);
  /** From along him to the picture; and back. */
  const to = (p: P3): P3 => { const l = p[2] + roll(p[0]); const z = p[0] * sy + l * cy; return [p[0] * cy - l * sy, p[1] - tilt * z, z]; };
  const from = (x: number, y0: number, z: number): P3 => { const f = x * cy + z * sy; return [f, y0 + tilt * z, z * cy - x * sy - roll(f)]; };
  const [shN, shF] = P.shoulders ?? [[0, 0], [0, 0]];
  const drag = P.drag ?? 0;
  const put = (mat: Mat, k: number, rods0: Rod[], tone = 0, inView = false): void => {
    const rods = inView ? rods0 : rods0.map((r) => ({ ...r, a: to(r.a), b: to(r.b) }));
    const box: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9];
    for (const r of rods) for (const [p, q] of [[r.a, r.ra], [r.b, r.rb]] as const) { box[0] = Math.min(box[0], p[0] - q - k); box[1] = Math.min(box[1], p[1] - q - k); box[2] = Math.max(box[2], p[0] + q + k); box[3] = Math.max(box[3], p[1] + q + k); }
    parts.push({ mat, k, rods, tone, box });
  };
  const line = (pts: P3[], rs: number[], flat?: number): Rod[] => pts.slice(1).map((b, i) => ({ a: pts[i], b, ra: rs[i], rb: rs[i + 1], flat }));
  const L = Math.hypot(P.withers[0] - P.rump[0], P.withers[1] - P.rump[1]);
  const d: P2 = [(P.withers[0] - P.rump[0]) / L, (P.withers[1] - P.rump[1]) / L];
  const n: P2 = [d[1], -d[0]];
  const on = (s: number, v: number, z = 0): P3 => [P.rump[0] + d[0] * s + n[0] * v, P.rump[1] + d[1] * s + n[1] * v, z];
  const c = on(L * 0.56, 19 + (P.breath ?? 0) * 0.5);
  const B: Barrel = { c, d, n };
  // his trunk: deep in the chest, drawn in at the belly, heavy behind
  const hip = P.hindNear[0], stifle = P.hindNear[1];
  put('hide', 7, [
    { a: on(6, 15), b: on(L * 0.42, 16), ra: 14.5, rb: 14 },
    { a: on(L * 0.45, 17), b: on(L * 0.82, 21), ra: 15 + (P.breath ?? 0) * 0.6, rb: 19 + (P.breath ?? 0) * 0.5 },
    { a: on(L * 0.9, 20, 0), b: on(L * 0.98, 32, 2), ra: 16, rb: 10 },
    // (his near haunch, folded: the great muscle of it, and the thigh run down to his stifle)
    { a: hip, b: mix3(hip, stifle, 0.45), ra: 18, rb: 13.5 },
    { a: mix3(hip, stifle, 0.45), b: stifle, ra: 13, rb: 7.5 },
  ]);
  const hind = (J: P3[], far: boolean): void => {
    const [h, st, hk, ft, tip] = J;
    const m: Mat = far ? 'far' : 'hide';
    const heel = plus(hk, [-4.6, 4.6, 0]);
    if (far) put(m, 5, [{ a: h, b: st, ra: 13, rb: 7.5 }]);
    put(m, 2.6, [
      { a: plus(st, [0, 0, 0]), b: mix3(st, hk, 0.45), ra: 7.4, rb: 5.6 }, { a: mix3(st, hk, 0.4), b: hk, ra: 5.4, rb: 3.3 },
      // (the string of his heel, the hock's hard point)
      { a: mix3(st, hk, 0.42), b: heel, ra: 3, rb: 1.6 }, { a: heel, b: hk, ra: 2.3, rb: 3.4 },
      { a: hk, b: mix3(hk, ft, 0.5), ra: 3.7, rb: 2.7 }, { a: mix3(hk, ft, 0.5), b: ft, ra: 2.6, rb: 3.1 },
      { a: ft, b: mix3(ft, tip, 0.45), ra: 3.2, rb: 2.7 },
    ]);
    foot(mix3(ft, tip, 0.42), tip, far);
    put('hoof', 0.4, [{ a: plus(ft, [-2.6, -0.6, 1]), b: plus(ft, [-4.2, -3, 1]), ra: 1.3, rb: 0.6 }], far ? -0.6 : 0);
  };
  /** A split hoof: two toes side by side, a cleft between; steep in front, flat under. */
  const foot = (a: P3, tip: P3, far: boolean): void => {
    const v: P2 = [tip[0] - a[0], tip[1] - a[1]];
    const l = Math.hypot(...v) || 1;
    const u: P2 = [v[0] / l, v[1] / l], side: P2 = [-u[1], u[0]];
    // (its front runs straight down to the toe; its sole lies along the way the toe points when it stands)
    const toe = (o: number, z: number, tone: number): void => put('hoof', 1, [
      { a: plus(a, [side[0] * o, side[1] * o, z]), b: plus(tip, [side[0] * o * 0.5, side[1] * o * 0.5, z]), ra: 3, rb: 0.9 },
      { a: plus(a, [side[0] * (o - 1), side[1] * (o - 1), z]), b: plus(tip, [side[0] * (o * 0.5 - 2.6) - u[0] * 4, side[1] * (o * 0.5 - 2.6) - u[1] * 4, z]), ra: 2.6, rb: 1.3 }], tone);
    toe(1.8, -2, far ? -0.7 : -0.3);
    toe(-0.6, 2, far ? -0.2 : 0.4);
  };
  hind(P.hindFar, true);
  hind(P.hindNear, false);
  const fore = (J: P3[], far: boolean): void => {
    const [e, kn, ft, tip] = J;
    const m: Mat = far ? 'far' : 'hide';
    const s0 = far ? on(L * 0.94, 24, -9) : on(L * 0.99, 23, 12);
    const sm = far ? shF : shN;
    const sh: P3 = [s0[0] + sm[0], s0[1] + sm[1], s0[2]];
    put(m, 4, [
      { a: sh, b: e, ra: far ? 9 : 11, rb: 8 }, { a: e, b: mix3(e, kn, 0.45), ra: 9, rb: 5.4 }, { a: mix3(e, kn, 0.45), b: kn, ra: 5.4, rb: 3.3 },
      { a: kn, b: plus(kn, [0.6, 0.6, 0]), ra: 4.4, rb: 4.1 },
    ]);
    put(m, 1.6, [{ a: plus(kn, [0.6, -1, 0]), b: mix3(kn, ft, 0.5), ra: 3.4, rb: 2.3 }, { a: mix3(kn, ft, 0.5), b: ft, ra: 2.3, rb: 3 }, { a: ft, b: mix3(ft, tip, 0.45), ra: 3, rb: 2.6 }]);
    foot(mix3(ft, tip, 0.36), tip, far);
  };
  fore(P.foreFar, true);
  fore(P.foreNear, false);
  // his neck, arched; the winter mane on it in long locks
  const root = on(L * 1.0, 14, 2);
  const mid = mix3(root, P.crest, 0.55);
  put('mane', 5, [{ a: root, b: mid, ra: 14.5, rb: 11 }, { a: mid, b: P.crest, ra: 11, rb: 8.5 }, { a: P.crest, b: plus(P.poll, [-3, -4, -1]), ra: 8.5, rb: 6.5 }], -0.35);
  const spine: P3[] = [on(L * 0.9, 9, 2), root, mid, P.crest, plus(P.poll, [-3, -4, 0])];
  const wide = [13, 14.5, 11, 8.5, 7];
  // (seen from before him, the other side of his neck too)
  for (const far of (P.yaw ?? 0) > 12 ? [1, -1] : [1]) for (let row = 0; row < 7; row++) for (let j = 0; j < 7; j++) {
    const q = 3.9 - row * 0.42 + 0.12 * h1(row * 9 + j, 4);
    const i = Math.min(3, Math.floor(q));
    const at = mix3(spine[i], spine[i + 1], q - i);
    const R = wide[i] + (wide[i + 1] - wide[i]) * (q - i);
    // (round his neck from its back to his throat)
    const ph = (-78 + j * 30 + 14 * h1(row * 7 + j, 1)) * D;
    const a: P3 = [at[0] + Math.sin(ph) * R * 0.8, at[1] - Math.sin(ph) * R * 0.32, at[2] * far + far * Math.cos(ph) * R * 0.86];
    const long = 10 + 6 * h1(row * 7 + j, 2) + (j > 3 ? 5 : 0);
    const b: P3 = [a[0] + Math.sin(ph) * 5 - 1.5 + drag * (0.6 + 0.5 * h1(row + j * 3, 14)), a[1] - long + Math.abs(drag) * 0.25, a[2] + far * Math.cos(ph) * 1.6];
    const m: P3 = [(a[0] + b[0]) / 2 + Math.sin(ph) * 3, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 1.4 * far];
    put('mane', 0.8, line([a, m, b], [3.4, 2.9, 0.5]), 0.75 * (h1(row * 5 + j, 3) - 0.5));
  }
  // his long skull
  const f = P.nose, p = P.poll;
  const fl = Math.hypot(f[0] - p[0], f[1] - p[1]);
  const fd: P2 = [(f[0] - p[0]) / fl, (f[1] - p[1]) / fl];
  const fu: P2 = [-fd[1], fd[0]];
  const hd = (s: number, u: number, z: number): P3 => { const g = fu[0] * 1; return [p[0] + fd[0] * s * fl + g * u, p[1] + fd[1] * s * fl + fu[1] * u, p[2] + (f[2] - p[2]) * s + z]; };
  put('ear', 1, line([hd(-0.05, 1, 5), hd(-0.4, -4, 8), hd(-0.75, -9, 7)], [2, 3, 0.6], 1.6));
  // (his far ear, over his brow as he is side on; from before him the twin of the near one)
  const ek = cl(((P.yaw ?? 0) - 12) / 40);
  put('ear', 1, line([mix3(hd(0.02, 7, -4), hd(-0.05, 1, -5), ek), mix3(hd(-0.1, 14, -5), hd(-0.4, -4, -8), ek), mix3(hd(-0.12, 20, -5), hd(-0.75, -9, -7), ek)], [2, 2.6 + 0.4 * ek, 0.5], 1.6), -0.8);
  put('skull', 1.5, [{ a: hd(0.1, -6, 0), b: hd(0.42, -6.4 - 4 * (P.jaw ?? 0), 0), ra: 3.4, rb: 2.2 }, { a: hd(0.42, -6.4 - 4 * (P.jaw ?? 0), 0), b: hd(0.9 - 0.12 * (P.jaw ?? 0), -3.6 - 10 * (P.jaw ?? 0), 0), ra: 2.2, rb: 1.2 }], -1.3);
  // (a broad brow, a ridge over each eye, then narrow and long to a blunt end)
  put('skull', 2.4, [{ a: hd(-0.02, 0.4, -2), b: hd(0.2, 0.6, -1), ra: 7.4, rb: 6.6 }, { a: hd(0.2, 0.6, -1), b: hd(0.46, 0.4, 0), ra: 6.4, rb: 3.7 }, { a: hd(0.46, 0.4, 0), b: hd(0.92, 0, 0), ra: 3.7, rb: 2.9 }, { a: hd(0.92, 0, 0), b: hd(1.02, -0.8, 0), ra: 2.9, rb: 2.3 }]);
  // BOTH HIS ANTLERS, broad to the eye: each a beam thrown out and up, six points on it, and what grew on them while they were branches
  const crown = (s: 1 | -1): void => {
    // (they are laid in the picture's own plane, whichever way he is turned: never edge on)
    const o: P3 = to(hd(-0.12, s > 0 ? 5.5 : -1.5, s > 0 ? -4 : 5));
    const cr = Math.cos((P.crownRoll ?? 0) * D), sr = Math.sin((P.crownRoll ?? 0) * D), high = P.crownHigh ?? 1;
    const at = (x: number, y: number, z = 0): P3 => { const X = s * x, Y = y * high; return [o[0] + X * cr + Y * sr, o[1] - X * sr + Y * cr, o[2] + z]; };
    const z = s > 0 ? -5 : 5;
    const hung = (x: number, y: number, by: number, l: number): P3 => plus(at(x, y, z + 2), [by, -l, 0]);
    const beam = [at(0, 0), at(9, 6, z * 0.4), at(24, 13, z), at(38, 25, z), at(44, 40, z * 0.6), at(40, 53, 0)];
    put('antler', 1.2, line(beam, [4.4, 3.7, 3.3, 2.9, 2.3, 0.7]), s > 0 ? -0.15 : 0.1, true);
    const tine = (a: P3, b: P3, c0: P3, r: number): void => put('antler', 1, line([a, b, c0], [r, r * 0.72, 0.5]), s > 0 ? -0.1 : 0.15, true);
    tine(at(5, 3), at(9, 15, 4), at(6, 26, 6), 2.4);
    tine(at(18, 10.5, z), at(19, 23, z + 3), at(14, 35, z + 5), 2.5);
    tine(at(31, 19, z), at(30, 32, z + 3), at(25, 46, z + 4), 2.4);
    tine(at(41, 30, z), at(52, 33, z), at(58, 42, z), 2.1);
    tine(at(44, 40, z), at(52, 47, z), at(55, 56, z), 1.9);
    const twig = (a: P3, b: P3, c0: P3): void => put('twig', 0.5, line([a, b, c0], [0.95, 0.7, 0.45]), 0, true);
    twig(at(13, 8.5, z + 2), at(16, 2, z + 2), at(22, -1, z + 2));
    twig(at(29, 17, z + 2), at(36, 13, z), at(41, 14, z));
    twig(at(19, 22, z), at(24, 26, z), at(24, 31, z));
    twig(at(8.5, 14, 4), at(3, 18, 4), at(2, 23, 4));
    twig(at(30, 33, z), at(35, 38, z), at(34, 43, z));
    // (the tree's boughs on them: each crooked, forked, thinner than his own points)
    const BOUGHS = [[24, 13, 34, 4, 46, 8], [38, 25, 50, 20, 63, 27], [12, 7, 14, 24, 8, 40], [30, 18, 20, 34, 22, 52], [44, 40, 34, 52, 36, 66], [40, 32, 56, 44, 66, 58]] as const;
    BOUGHS.forEach(([x0, y0, x1, y1, x2, y2], i) => {
      if (i * 2 + (s > 0 ? 0 : 1) >= (P.boughs ?? 0)) return;
      const j = (n: number): number => 5 * (h1(i + (s > 0 ? 0 : 9), n) - 0.5);
      const m = at(x1 + j(71), y1 + j(72), z + 3), e = at(x2 + j(73), y2 + j(74), z + 3);
      put('twig', 0.6, line([at(x0, y0, z + 1), m, e], [1.7, 1.2, 0.5]), 0, true);
      for (const [q, side] of [[0.3, 1], [0.62, -1]] as const) { const a = mix3(m, e, q), dx = e[0] - m[0], dy = e[1] - m[1]; put('twig', 0.5, line([a, plus(a, [dx * 0.3 - dy * 0.34 * side, dy * 0.3 + dx * 0.34 * side, 0])], [0.9, 0.45]), 0, true); }
    });
    // (moss, hung from the beam)
    for (const [x, y, l] of [[20, 9, 13], [23, 10, 8], [35, 20, 15], [44, 36, 8], [10, 5, 7]] as const) put('moss', 0.6, line([hung(x, y, 0, 0), hung(x, y, 0.6 * s, l * 0.55), hung(x, y, drag * 0.8, l)], [2, 1.5, 0.4]), 0.5 * (h1(x, 6) - 0.5), true);
  };
  crown(1);
  crown(-1);
  // HIS RIBS, bare like the staves of a barrel; two of them long snapped, and there the lantern shows
  const ribs: Built['ribs'] = [];
  for (let i = 0; i < 5; i++) {
    const s = [-19.5, -11.5, -3, 7.5, 16.5][i];
    const whole = i !== 2 && i !== 3;
    const wn = 17 + 1.3 * i, bow = 15 + 0.7 * i;
    const arc = (q: number): P3 => {
      const a = q * 180 * D;
      const v = -Math.cos(a) * wn - 0.5, w = Math.sin(a) * bow, u = s + 3 - 6 * q + 1.5 * Math.sin(q * 3.14);
      return [c[0] + d[0] * u + n[0] * v, c[1] + d[1] * u + n[1] * v, w + 1];
    };
    const run = (a: number, b: number, r0: number, r1: number): void => { const m = 7; put('rib', 0.8, line(Array.from({ length: m + 1 }, (_, k) => arc(a + ((b - a) * k) / m)), Array.from({ length: m + 1 }, (_, k) => r0 + ((r1 - r0) * k) / m))); };
    if (whole) run(0.13, 1.0, 1.9, 1.5);
    else { run(0.13, i === 2 ? 0.24 : 0.28, 1.9, 0.8); run(i === 2 ? 0.7 : 0.67, 1.0, 0.8, 1.6); }
    ribs.push({ s, whole, belly: to(arc(0.98)) });
  }
  const cut = (X: number, Y: number, Z: number): number => { const [x, y, z] = from(X, Y, Z); return Math.min(inEgg(B, [0, 0, 0], [25.5, 15.5, 12.5], x, y, z), inEgg(B, [0, 6, 13], [25.5, 21, 17], x, y, z)); };
  // (his backbone, worn through along his back)
  for (let i = 0; i < 8; i++) put('rib', 0.6, [{ a: on(L * 0.2 + i * 5.2, 1.6 + 0.4 * Math.abs(i - 4), 2), b: on(L * 0.2 + i * 5.2 + 1, 0.2 + 0.4 * Math.abs(i - 4), 3), ra: 2.1, rb: 1.2 }], -0.3);
  // the hide hung from him in strips, and moss
  const strips: [P3, number, number, Mat][] = [];
  const lip = (u: number, v: number, z: number): P3 => [c[0] + d[0] * u + n[0] * v, c[1] + d[1] * u + n[1] * v, z];
  strips.push([lip(-23, 4, 13), 17, 3, 'strip'], [lip(-24, 10, 11), 11, 2.4, 'moss'], [lip(-23, 15, 8), 20, 2.8, 'strip'], [lip(-18, 18, 3), 13, 2.2, 'strip'], [lip(19, -9, 14), 9, 2.2, 'strip'], [lip(23, 2, 15), 8, 2.4, 'moss'], [lip(24, 9, 15), 11, 2.4, 'strip']);
  const mid2 = (a: P3, b: P3, k: number, dy: number, dz: number): P3 => plus(mix3(a, b, k), [0, dy, dz]);
  const N = P.foreNear, F = P.foreFar;
  strips.push([mid2(N[0], N[1], 0.25, -6, 3), 15, 2.4, 'strip'], [mid2(N[0], N[1], 0.55, -4, 3), 10, 2, 'moss'], [mid2(F[0], F[1], 0.5, -4, 2), 14, 2.2, 'strip'], [mid2(F[0], F[1], 0.75, -3, 2), 8, 1.7, 'moss']);
  strips.push([[hip[0] - 14, hip[1] - 3, 14], 14, 2.8, 'strip'], [[hip[0] - 3, hip[1] - 12, 25], 12, 2.4, 'moss']);
  strips.forEach(([a, l, r, mat], i) => put(mat, 0.7, line([a, [a[0] + 1 - 2 * h1(i, 8), a[1] - l * 0.55, a[2] + 1.5], [a[0] - 1.5 + 3 * h1(i, 9) + drag, a[1] - l + Math.abs(drag) * 0.3, a[2] + 1]], [r, r * 0.85, 0.5], 1.8), 0.5 * (h1(i, 5) - 0.5)));
  // his short tail, lifted
  put('hide', 2, line([[hip[0] - 13, hip[1] + 1, 0], [hip[0] - 20, hip[1] - 1, 0], [hip[0] - 23, hip[1] - 9, 0]], [4.4, 3.4, 0.7]), 0.3);
  // (hung from his spine over the gap: from higher up it the more he is reared)
  const steep = cl(d[1] / 0.866);
  const hook = to(on(L * 0.56 + 23 * steep, 2 - 7 * (1 - steep), 2));
  const lamp: P2 = [hook[0] + Math.sin(P.swing * D) * 26, hook[1] - Math.cos(P.swing * D) * 26];
  return { parts, B, ribs, hook, lamp, cut, to, from, lean: Math.atan2(n[1], n[0] * cy) / D };
}

// --- painting ---
const smin = (a: number, b: number, k: number): number => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const distPart = (p: Part, x: number, y: number, z: number): number => { let m = 1e9; for (const r of p.rods) m = m > 1e8 ? distRod(r, x, y, z) : smin(m, distRod(r, x, y, z), p.k); return m; };
const RAMPS: Record<Mat, Ramp> = { hide: HIDE, far: HIDE, mane: MANE, skull: BONE, antler: ANTLER, rib: BONE, hoof: HOOF, strip: HIDE, moss: HANG, twig: DEAD, ear: MANE };
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Which part is nearest the eye at each dot, how near, and the way its skin faces. */
export function traced(B: Built): { who: Int16Array; z: Float32Array; nx: Float32Array; ny: Float32Array; nz: Float32Array } {
  const { w, h, ax, ay } = REAR;
  const who = new Int16Array(w * h).fill(-1), z = new Float32Array(w * h).fill(-999);
  const nx = new Float32Array(w * h), ny = new Float32Array(w * h), nz = new Float32Array(w * h);
  B.parts.forEach((p, i) => {
    // (his hide, and only that, is cut open)
    const f = i === 0 ? (x: number, y: number, q: number): number => Math.max(distPart(p, x, y, q), -B.cut(x, y, q)) : (x: number, y: number, q: number): number => distPart(p, x, y, q);
    let near = -1e9, far = 1e9;
    for (const r of p.rods) { near = Math.max(near, r.a[2] + r.ra, r.b[2] + r.rb); far = Math.min(far, r.a[2] - r.ra, r.b[2] - r.rb); }
    for (let Y = Math.max(0, Math.floor(ay - p.box[3])); Y <= Math.min(h - 1, ay - p.box[1]); Y++) for (let X = Math.max(0, Math.floor(ax + p.box[0])); X <= Math.min(w - 1, ax + p.box[2]); X++) {
      const x = X + 0.5 - ax, y = ay - Y - 0.5, o = Y * w + X;
      let q = near + p.k;
      const stop = Math.max(far - p.k, z[o]);
      for (let n = 0; n < 60 && q > stop; n++) {
        const v = f(x, y, q);
        if (v < 0.12) {
          z[o] = q; who[o] = i;
          const e = 0.6;
          const gx = f(x + e, y, q) - f(x - e, y, q), gy = f(x, y + e, q) - f(x, y - e, q), gz = f(x, y, q + e) - f(x, y, q - e);
          const l = Math.hypot(gx, gy, gz) || 1;
          nx[o] = gx / l; ny[o] = gy / l; nz[o] = gz / l;
          break;
        }
        q -= Math.max(0.25, v * 0.8);
      }
    }
  });
  return { who, z, nx, ny, nz };
}

/** HIM, painted. `outline`: black on white, for judging the shape. */
export function rearPainted(P: Rear, outline = false): Px {
  const { w, h, ax, ay } = REAR;
  const B = built(P);
  const T = traced(B);
  const px = new Px(w, h);
  if (outline) { for (let i = 0; i < w * h; i++) px.d.set(T.who[i] >= 0 ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4); return px; }
  const put = (o: number, c: P3): void => { px.d[o * 4] = c[0]; px.d[o * 4 + 1] = c[1]; px.d[o * 4 + 2] = c[2]; px.d[o * 4 + 3] = 255; };
  const lamp: P3 = [B.lamp[0], B.lamp[1], B.hook[2] + 1];
  const sinYaw = Math.sin((P.yaw ?? 0) * D);
  const hideAt = (x: number, y: number, z: number): number => Math.max(distPart(B.parts[0], x, y, z), -B.cut(x, y, z));
  const crownAt = B.to(P.poll);
  const ribParts = B.parts.filter((p) => p.mat === 'rib');
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const o = Y * w + X;
    const i = T.who[o];
    if (i < 0) continue;
    const p = B.parts[i];
    const x = X + 0.5 - ax, y = ay - Y - 0.5, z = T.z[o];
    const nx = T.nx[o], ny = T.ny[o], nz = T.nz[o];
    const inside = i === 0 && B.cut(x, y, z) < 0.9;
    // the wood's cold light, from over him and behind his back; the bank of mist behind lights every edge turned up
    let v = 1.95 + 1.5 * (-0.5 * nx + 0.66 * ny + 0.42 * nz) + (p.tone ?? 0);
    if (nz < 0.45 && ny > 0.15 && nx < 0.55) v += 0.8;
    let ramp = RAMPS[p.mat], within = 0;
    if (p.mat === 'far') v -= 0.8;
    if (p.mat === 'skull') v += 0.5;
    if (p.mat === 'rib') v += 0.55;
    if (p.mat === 'antler') { v += 0.1; const ax1 = x - crownAt[0] + 23, ay1 = y - crownAt[1] + 152; ramp = (h1(Math.floor((ax1 * 0.8 + ay1 * 0.6) / 2.2) + 50 * Math.floor((ax1 * 0.6 - ay1 * 0.8) / 7), 3) > 0.62 - 0.7 * (P.bark ?? 0)) ? DEAD : ANTLER; }
    if (p.mat === 'moss') v += 0.35;
    if (inside) {
      // (his far ribs, from within)
      const [mx, my] = B.from(x, y, z);
      const u = (mx - B.B.c[0]) * B.B.d[0] + (my - B.B.c[1]) * B.B.d[1] + ((mx - B.B.c[0]) * B.B.n[0] + (my - B.B.c[1]) * B.B.n[1]) * 0.18;
      const r = ((u + 24) % 8.2 + 8.2) % 8.2;
      within = r < 3 ? 1 : 0;
      ramp = within ? MANE : HOLLOW; v -= within ? 0.2 : 0.8;
    }
    else if (p.mat === 'hide' || p.mat === 'far') {
      // (moss on what is turned up; the hide worn, its tufts lying down along him; bone where it is worn through)
      // (marks that lie on him and go with him: along his trunk and across it, as they were on the still)
      const [mx, my] = B.from(x, y, z);
      const u = (mx - B.B.c[0]) * B.B.d[0] + (my - B.B.c[1]) * B.B.d[1], q = (mx - B.B.c[0]) * B.B.n[0] + (my - B.B.c[1]) * B.B.n[1];
      const X1 = 5 + u * 0.5 + q * 0.866, Y1 = 72 + u * 0.866 - q * 0.5;
      const g = h1(Math.floor(X1 / 5 + Y1 / 9), Math.floor(Y1 / 4 - X1 / 11) + 7);
      const fine = h1(Math.floor((X1 + Y1 * 0.35) / 1.6), Math.floor((Y1 + h1(Math.floor(X1 / 2), 5) * 6) / 5));
      if (i === 0 && ny * 0.9 - 0.45 * nx + 0.15 * sinYaw * nz > 0.42 && g > 0.42 && fine > 0.2) { ramp = MOSS; v = v - 0.2 + 0.5 * fine; }
      else if (fine > 0.9) v += 0.5; else if (fine < 0.1) v -= 0.55;
    }
    // THE LANTERN'S LIGHT on what is turned to it and not behind his own hide
    let warm = 0;
    const lx = lamp[0] - x, ly = lamp[1] - y, lz = lamp[2] - z;
    const far = Math.hypot(lx, ly, lz);
    const facing = (nx * lx + ny * ly + nz * lz) / far;
    if (facing > 0 && p.mat !== 'antler' && far < 78) {
      let open = 1;
      for (let s = 2.5; s < far - 6 && open; s += 1.8) {
        const k = s / far;
        const qx = x + lx * k, qy = y + ly * k, qz = z + lz * k;
        if (hideAt(qx, qy, qz) < 0) open = 0;
        else if (far > 24) for (const r of ribParts) if (qx > r.box[0] && qx < r.box[2] && qy > r.box[1] && qy < r.box[3] && distPart(r, qx, qy, qz) < 0) { open = 0; break; }
      }
      warm = open * P.glow * Math.pow(facing, 0.7) * (inside ? Math.pow(cl(1 - far / 40), 1.1) * (within ? 1.15 : 0.6) : Math.pow(1 - far / 78, 0.8) * 1.15);
    }
    const t = cl(Math.round(v - 0.5 + (warm > 0.2 ? 0.4 : 0)), 0, 4);
    let c = rgb(ramp[t]);
    if (warm > 0.12) {
      const k = Math.floor(cl(warm * 5.2 + (bay(X, Y) - 0.5) * 0.45, 0, 4.99));
      if (k > 0) { const g = rgb(GOLD[k - 1]); c = mix3(c, g, [0, 0.42, 0.62, 0.8, 0.9][k]); }
    }
    put(o, [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])]);
  }
  // the ink between a part and what it stands before
  const ink = rgb(INK);
  const out: number[] = [];
  for (let Y = 1; Y < h - 1; Y++) for (let X = 1; X < w - 1; X++) {
    const o = Y * w + X;
    if (T.who[o] < 0) continue;
    const m = B.parts[T.who[o]].mat;
    for (const q of [o - 1, o + 1, o - w, o + w]) {
      if (T.who[q] < 0 || T.who[q] === T.who[o]) continue;
      const m2 = B.parts[T.who[q]].mat;
      const step = m === 'mane' && m2 === 'mane' ? 1.6 : m === 'antler' && m2 === 'antler' ? 5 : 1.4;
      if (T.z[q] - T.z[o] > step) { out.push(o); break; }
    }
  }
  for (const o of out) {
    // (a rib's edge toward the light in him is lit by it)
    let gold = 0;
    if (B.parts[T.who[o]].mat === 'rib') for (const q of [o - 1, o + 1, o - w, o + w, o - 2 * w, o + 2 * w]) if (T.who[q] === 0 && B.cut((q % w) + 0.5 - ax, ay - Math.floor(q / w) - 0.5, T.z[q]) < 0.9) gold = Math.max(gold, 1 - Math.hypot((q % w) - ax - lamp[0], ay - Math.floor(q / w) - lamp[1]) / 40);
    put(o, gold * P.glow > 0.15 ? rgb(GOLD[gold * P.glow > 0.6 ? 3 : gold * P.glow > 0.35 ? 2 : 1]) : ink);
  }
  face(px, P, B, T);
  lantern(px, P, B, T);
  // the moss and grass his hind hooves are pressed into, standing up round them
  if (!P.bare) for (const [J, n] of [[P.hindFar.map(B.to), 13], [P.hindNear.map(B.to), 17]] as const) for (let i = 0; i < n; i++) {
    const x = Math.floor(ax + J[4][0] - 13 + i * 1.25 + h1(i, 51)), y0 = Math.floor(ay - J[4][1] + 2 + 1.6 * h1(i, 52));
    const tall = 2 + Math.floor(4 * h1(i, 53) * (i < 3 || i > n - 5 ? 1.3 : 0.7));
    for (let k = 0; k < tall; k++) px.set(x + (k > 2 ? (i % 2 ? 1 : -1) : 0), y0 - k, k === tall - 1 ? MOSS[3] : i % 3 ? MOSS[2] : MOSS[1]);
  }
  if (P.dark) {
    const k = P.dark * 0.9, q = rgb('#12141b');
    for (let i = 0; i < w * h; i++) {
      if (!px.d[i * 4 + 3]) continue;
      if (T.who[i] >= 0 && /antler|twig|moss/.test(B.parts[T.who[i]].mat) && T.z[i] > -900 && ay - Math.floor(i / w) > crownAt[1] + 3) continue;
      for (let j = 0; j < 3; j++) px.d[i * 4 + j] = Math.round(px.d[i * 4 + j] + (q[j] - px.d[i * 4 + j]) * k);
    }
  }
  if ((P.eyes ?? 0) > 0.12) eyesLit(px, P, B);
  // his edge: the enemy's pink, one dot, round the whole of him
  const has = (X: number, Y: number): boolean => X >= 0 && Y >= 0 && X < w && Y < h && T.who[Y * w + X] >= 0;
  const pink0 = mix3(rgb(ENEMY_RIM), rgb('#1b2224'), P.plain ?? 0), pink: P3 = [Math.round(pink0[0]), Math.round(pink0[1]), Math.round(pink0[2])];
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (!has(X, Y) && !px.d[(Y * w + X) * 4 + 3] && (has(X - 1, Y) || has(X + 1, Y) || has(X, Y - 1) || has(X, Y + 1))) put(Y * w + X, +has(X - 1, Y) + +has(X + 1, Y) + +has(X, Y - 1) + +has(X, Y + 1) > 3 ? ink : pink);
  return px;
}

/** The dark of his eyes under their ridges, his nostril, the hollow of his cheek, his teeth: laid on his skull, dot by dot. */
function face(px: Px, P: Rear, B: Built, T: ReturnType<typeof traced>): void {
  const p = P.poll, f = P.nose;
  const fl = Math.hypot(f[0] - p[0], f[1] - p[1]);
  const a: P2 = [(f[0] - p[0]) / fl, (f[1] - p[1]) / fl], u: P2 = [-a[1], a[0]];
  const turned = (P.yaw ?? 0) > 34;
  for (let Y = 0; Y < px.h; Y++) for (let X = 0; X < px.w; X++) {
    const w = T.who[Y * px.w + X];
    if (w < 0 || B.parts[w].mat !== 'skull') continue;
    const m = B.from(X + 0.5 - REAR.ax, REAR.ay - Y - 0.5, T.z[Y * px.w + X]);
    const x = m[0] - p[0], y = m[1] - p[1];
    const s = (x * a[0] + y * a[1]) * (26 / fl), v = x * u[0] + y * u[1];
    // (turned to the eye: both eyes in the sides of his brow, both nostrils)
    const l = Math.abs(m[2] - p[2] - ((f[2] - p[2]) * s) / 26);
    const near = turned ? Math.hypot((s - 7.5) / 1.3, (v - 2.6) * 0.9, (l - 6.2) * 0.9) : Math.hypot((s - 7) / 1.25, v + 0.8), other = turned ? 99 : Math.hypot((s - 5.5) / 1.6, v - 6.4);
    const nose = turned ? Math.hypot((s - 23.6) / 1.9, (l - 1.9) * 1.2) : Math.hypot((s - 23.2) / 1.7, v - 0.6);
    let c: string | null = null;
    if (near < 2.7) c = '#050308';
    else if (near < 3.7) c = v > 0.4 && s < 8 ? '#c2b8cc' : '#5c5070';
    else if (other < 1.7) c = '#1a1222';
    else if (nose < 1.25) c = '#0f0a15';
    else if (!turned && s > 10.5 && s < 17 && Math.abs(v + 2.2 - (s - 10.5) * 0.12) < 0.55) c = '#5c5070';
    if (near < (turned ? 1.1 : 0.75)) c = '#f6cf74';
    if (c) px.set(X, Y, c);
  }
}

/** His two eyes lit in the dark of the split. */
function eyesLit(px: Px, P: Rear, B: Built): void {
  const p = P.poll, f = P.nose, fl = Math.hypot(f[0] - p[0], f[1] - p[1]);
  const at = (l: number): P3 => { const k = 7 / fl; return B.to([p[0] + (f[0] - p[0]) * k + 2, p[1] + (f[1] - p[1]) * k + 2, p[2] + l]); };
  for (const s of [1, -1]) {
    const q = at(s * 6.4), X = Math.floor(REAR.ax + q[0]), Y = Math.floor(REAR.ay - q[1]);
    for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (Math.abs(dx) === 2 && dy !== (dx * s < 0 ? 0 : -1)) continue;
      if (Math.abs(dy) > (P.eyes ?? 0) * 1.5) continue;
      px.set(X + dx, Y + dy, dx === 0 && dy === 0 ? GOLD[4] : Math.abs(dx) === 2 ? GOLD[1] : GOLD[3]);
    }
  }
}

/** AN OLD IRON LANTERN on its chain: a ring, a pitched hood, four bars round glass, one flame, a foot. */
function lantern(px: Px, P: Rear, B: Built, T: ReturnType<typeof traced>): void {
  const { ax, ay, w } = REAR;
  const a = P.swing * D;
  const down: P2 = [Math.sin(a), -Math.cos(a)], side: P2 = [Math.cos(a), Math.sin(a)];
  const K = 1.18;
  const set = (s0: number, v0: number, c: string, over = false): void => {
    const s = s0 < 9 ? s0 : 8 + (s0 - 9) * K, v = v0 * K;
    const X = Math.floor(ax + B.hook[0] + down[0] * s + side[0] * v), Y = Math.floor(ay - (B.hook[1] + down[1] * s + side[1] * v));
    // (his whole ribs, and what is before them, pass in front of it)
    const o = Y * w + X;
    if (!over && T.who[o] >= 0 && T.z[o] > B.hook[2] + 7) return;
    px.set(X, Y, c);
  };
  for (let s = -4; s < 11; s += 0.5) set(s, Math.floor(s) % 3 === 0 ? 0.6 : 0, Math.floor(s) % 3 === 1 ? IRON[1] : IRON[4]);
  for (let s = 11; s <= 34; s += 0.25) for (let v = -7.5; v <= 7.5; v += 0.25) {
    const q = Math.abs(v);
    let c: string | null = null;
    if (s < 14) c = Math.abs(Math.hypot(s - 12.6, v) - 1.8) < 0.7 ? IRON[3] : null;
    else if (s < 18) { if (q < 1.4 + (s - 14) * 1.35) c = v < -1 ? IRON[4] : IRON[1]; }
    else if (s < 19.5) { if (q <= 7) c = IRON[3]; }
    else if (s < 31) {
      // (its glass: the gold of it, one flame in the middle, four bars)
      if (q > 6) c = null;
      else if (q > 5.2 || Math.abs(q - 2.7) < 0.42) c = IRON[0];
      else c = Math.hypot(v * 1.1, (s - 26) * 0.7) < 3.4 ? GOLD[3] : GOLD[2];
      const fh = (s - 20.5) / 9;
      if (fh > 0 && q < 2.3 * Math.sin(Math.PI * Math.pow(cl(fh), 1.7))) c = GOLD[4];
      if (q <= 6 && s > 30) c = IRON[2];
    } else if (s < 33) { if (q <= 7) c = s < 32 ? IRON[3] : IRON[1]; }
    else if (q < 4.5) c = IRON[1];
    if (c) set(s, v, c);
  }
}

// --- the wood he stands against, and his light in it: in the game's own dots, one to two of his ---
const PALE = ['#33443f', '#4c5f5e', '#6b7d7b', '#8c9c99', '#adb9b5', '#c9d1cb', '#dde2da'] as const;
const step01 = (a: number, b: number, v: number): number => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export function soft(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const e = (v: number): number => v * v * (3 - 2 * v);
  const g = (i: number, j: number): number => h1(xi + i + 57 * (yi + j), seed);
  const fx = e(x - xi), fy = e(y - yi);
  return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy;
}
/** The mist's picture, in dots of the game (two of his). */
export const MIST = { w: 480, h: 172, ax: 240, ay: 157 } as const;
/**
 * THE MIST: a cold bank in the edge of the wood, every tone of it laid in dots; palest behind his head, going down toward where his light will fall;
 * the pines flat shapes in it, three deep, the nearest darkest, all their feet lost; its own foot torn into flat drifts over the grass.
 */
export function mistPainted(push = 0): Px {
  const { w, h, ax, ay } = MIST;
  const p = new Px(w, h);
  const rows = [{ n: 21, dark: 0.55, top: 26, tall: 100, wide: 13, s: 11 }, { n: 13, dark: 1.25, top: 8, tall: 118, wide: 17, s: 23 }, { n: 8, dark: 1.95, top: -26, tall: 160, wide: 23, s: 37 }];
  const trees = rows.map((R, k) => Array.from({ length: R.n }, (_, i) => ({ x: ((i + 0.15 + 0.7 * h1(i, R.s)) / R.n) * w, top: R.top + 34 * h1(i, R.s + 1), wide: R.wide * (0.75 + 0.5 * h1(i, R.s + 2)), tall: R.tall, dark: R.dark, lean: h1(i, R.s + 3) })).filter((t) => k < 2 || Math.abs(t.x - ax - 30) > 88));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = bay(x, y);
    const up = ay - y;
    const roll = soft(x / 40, y / 8, 3) - 0.5, fine = soft(x / 13, y / 3, 12) - 0.5;
    // (how much of the wood it hides: all of it behind him; torn at its top and along the grass)
    const thick = step01(156, 118, up + 26 * roll) * (up > 5 ? 1 : step01(-15, 5, up + 15 * roll + 9 * fine));
    if (thick < b) continue;
    const off = Math.hypot((x - ax - 2) / 118, (up - 74) / 92);
    let tone = 6.1 - 2.6 * step01(0.15, 1.35, off) - 0.75 * step01(30, 150, x - ax) + 0.9 * roll + 0.3 * fine;
    let dark = 0;
    for (const row of trees) for (const t of row) {
      const down = y - t.top;
      if (down < 0) continue;
      const q = down / t.tall;
      // (the pines blown over away from him, their tops the most)
      const tx = t.x + push * (t.x > ax ? 1 : -1) * Math.pow(Math.max(0, 1 - q), 1.5) * (0.7 + 0.6 * t.lean);
      if (Math.abs(x - tx) > t.wide * 1.4) continue;
      const tier = (down % 13) / 13;
      const saw = ((x * 7 + Math.floor(down / 13) * 5) % 3) * 0.7;
      const half = q < 0.8 ? 0.6 + t.wide * q * (0.55 + 0.6 * tier) - saw * (tier > 0.75 ? 1 : 0) : 1.6;
      if (Math.abs(x - tx) < half) dark = Math.max(dark, t.dark);
    }
    // (their feet lost in it, by dots)
    dark *= 1 - step01(62, 14, up + 12 * roll);
    tone = cl(tone - dark, 0, 5.99);
    const i = Math.floor(tone);
    const c = rgb(PALE[cl(i + (tone - i > 0.25 + 0.5 * bay(x + 1, y + 2) ? 1 : 0), 0, 6)]);
    p.d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
  }
  return p;
}
/** (the way his belly faces on the still, degrees) */
const LEAN = Math.atan2(-30, 52) / D;
/** The light's picture, in the same dots, round the point he stands at; and where the hero is in it (his dots). */
export const LIGHT = { w: 236, h: 132, ax: 34, ay: 112 } as const;
export const HERO_AT = { x: 203, y: -7, tall: 60 } as const;
const BEAM = ['#9c7c4a', '#c4974e', '#e6bd6c'] as const;
/**
 * HIS LIGHT IN THE MIST: out between his ribs, a blade to each gap and their dark between; dense at the ribs, ragged and broken where the mist thins,
 * gone a little behind the hero; the hero's own shape cut out of it behind him, and his shadow long on the grass.
 */
export function lightPainted(P: Rear, power = 1, breath: { at: P2; q: number; big: number } | null = { at: [0, 0], q: 0.5, big: 1 }, shadow = 1, moved = 0): Px {
  const { w, h, ax, ay } = LIGHT;
  const p = new Px(w, h);
  const B = built(P);
  const L: P2 = [B.lamp[0] + moved, B.lamp[1]];
  // (his bars, each from its rib's own end, fanned; over the last of them his elbow)
  const ends = B.ribs.map((r): readonly number[] => [r.belly[0] + moved, r.belly[1]]).sort((a, b) => a[1] - b[1]);
  const top = ends[ends.length - 1], under = ends[ends.length - 2];
  ends.push([top[0] + (top[0] - under[0]) * 0.9, top[1] + (top[1] - under[1]) * 0.9]);
  // (the fan goes round with him as he comes down, and to and fro with the lantern)
  const fan = ends.map((_, i) => B.lean - LEAN - 47 + 14.4 * i - (P.swing - 10) * 0.45);
  const past = (i: number, x: number, y: number): number => { const v = Math.atan2(y - ends[i][1], x - ends[i][0]) / D - fan[i]; return v < -180 ? v + 360 : v > 180 ? v - 360 : v; };
  const set = (o: number, hex: string): void => { const c = rgb(hex); p.d.set([c[0], c[1], c[2], 255], o * 4); };
  // (a breath rolls out from where his nose was as he breathed it, spreads and thins: `q` of its life gone, `big` its size)
  const go = breath ? 1 - (1 - breath.q) * (1 - breath.q) : 0;
  const mouth: P2 = breath ? (breath.at[0] === 0 && breath.at[1] === 0 ? [P.nose[0] + 5, P.nose[1] - 4] : breath.at) : [0, 0];
  const puffs = !breath ? [] : Array.from({ length: 11 }, (_, i) => { const q = (i / 10) * (0.35 + 0.87 * go), g = 0.4 + 0.8 * go; return { x: mouth[0] + (50 * q + 14 * Math.max(0, breath.q - 0.5)) * breath.big, y: mouth[1] + 11 * q * q - 5 * Math.sin(q * 3) + 9 * (h1(i, 41) - 0.5) * (0.4 + q), r: (4 + 9 * q + 3 * h1(i, 43)) * g * breath.big, thin: (1.15 - 0.95 * Math.min(1, q)) * (breath.q <= 0.5 ? 1 : 2 * (1 - breath.q)) }; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x - ax + 0.5) * 2, Y = (ay - y - 0.5) * 2;
    const b = bay(x, y);
    const dx = X - L[0], dy = Y - L[1];
    const d = Math.hypot(dx, dy);
    const shade = Math.abs(Y - HERO_AT.y + 1.5 + (X - HERO_AT.x) * 0.045) - (5.5 + (X - HERO_AT.x) * 0.02);
    if (X > HERO_AT.x + 2 && shade < 0 && (1.05 - (X - HERO_AT.x) / 190) * shadow > b) { const c = rgb((X - HERO_AT.x) < 90 ? '#33443f' : '#4c5f5e'); p.d.set([c[0], c[1], c[2], 255], (y * w + x) * 4); continue; }
    // (his weight on the grass, under him)
    if (Math.pow((X + 2) / 44, 2) + Math.pow((Y - 1) / 9, 2) < 1.15 - b * 1.1 - 1.2 * (1 - shadow)) { set(y * w + x, '#33443f'); continue; }
    // HIS BREATH out of his nose, white where the light of the mist takes it, its under side in shadow
    let puff = 0, low = 0;
    for (const q of puffs) { const e = 1 - Math.hypot(X - q.x, (Y - q.y) * 1.25) / q.r; if (e > 0 && Math.min(1, e * 2.2) * q.thin > puff) { puff = Math.min(1, e * 2.2) * q.thin; low = (q.y - Y) / q.r; } }
    if (puff > b) { set(y * w + x, low > 0.3 + 0.3 * (b - 0.5) ? '#8c9c99' : '#f4f6ee'); continue; }
    if (dx < 6) continue;
    let k = 0;
    for (let i = 0; i + 1 < ends.length; i++) {
      const lo = past(i, X, Y), hi = -past(i + 1, X, Y);
      if (lo < 0 || hi < 0 || lo > 90 || hi > 90) continue;
      const q = lo / (lo + hi);
      const bar = 0.15 + 0.1 * (soft(d / 18, i * 7, 5) - 0.5) + 0.05 * step01(120, 320, d);
      if (q < bar || q > 1 - bar) continue;
      const long = [230, 270, 360, 330, 270][i];
      const e = Math.min(q - bar, 1 - bar - q) / (0.5 - bar);
      k = Math.pow(cl(1 - d / long), 1.05) * (0.62 + 0.42 * step01(0, 0.6, e));
    }
    k *= power;
    if (k <= 0) continue;
    k *= 0.78 + 0.5 * soft(X / 34 + 3, Y / 9, 21) - 0.35 * step01(0.55, 0.85, soft(X / 17, Y / 6, 31)) * step01(80, 220, d);
    k = Math.min(k, d < 50 ? 1 : 0.86);
    // (what falls on the grass lies in flat streaks)
    if (Y < 2) k *= (y & 1 ? 0.45 : 0.95) * step01(-30, 0, Y);
    // (behind the hero, his own dark)
    if (X > HERO_AT.x + 6) { const at = L[1] + (dy / dx) * (HERO_AT.x - L[0]); if (at > HERO_AT.y && at < HERO_AT.y + HERO_AT.tall - 4) k *= 0.12; }
    if (k * 1.12 < b) continue;
    const t = k + (bay(x + 2, y + 1) - 0.5) * 0.3;
    const c = rgb(BEAM[t > 0.66 ? 2 : t > 0.38 ? 1 : 0]);
    p.d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
  }
  return p;
}
