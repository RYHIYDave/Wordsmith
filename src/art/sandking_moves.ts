// THE KING OF THE OPEN DUNES, IN MOTION: every move he has, as a pose for every moment (30 to the second). Painted by
// art/sandking.ts, from any side. Nothing of the game imports this file.
//
// A move is said facing +x, his floor point at (0, 0) as it begins, and (but for the burrow, the coming up and the death) begins
// and ends as he stands. `hit`: the frame its blow lands. His legs' and arms' bones never change their length; a foot that is down
// stays where it is (`gait`); his tail is laid by the ways of its seven lengths, and held to the ground by `pin` while it is stuck.
//
// THE REAL ACTIONS (the attack standard, 2.2): the tail, a pickaxe swung over the head by a whole back, that sticks and is heaved
// out; the crusher, a gate slammed on a man; the spear, a harpooner's lunge; the sweep, a hammer thrower's turn.

import { CRUSH_AT, SPEAR_AT, skClaw, SK_FEET, SK_STAND, SK_Z, skClear, skLimbs, skReach, skSting, skTail, skWorld } from './sandking';
import type { Claw, SkPose, Spray } from './sandking';
import { hash } from './kit';
import type { V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl01(v) ** 2 * (3 - 2 * cl01(v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const F = 1 / 30;
export const lump = (x: number, y: number, s: number): number => { const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b); return mix(mix(hash(a, b, s), hash(a + 1, b, s), u), mix(hash(a, b + 1, s), hash(a + 1, b + 1, s), u), v); };

export type Ease = 'sm' | 'in' | 'out' | 'lin';
export type Part = Partial<Omit<SkPose, 'crusher' | 'spear'>> & { crusher?: Partial<Claw>; spear?: Partial<Claw> };
export interface Key { f: number; e?: Ease; p: Part }
const EASE: Record<Ease, (v: number) => number> = { sm, in: (v) => cl01(v) ** 2.2, out: (v) => 1 - (1 - cl01(v)) ** 2.2, lin: cl01 };

export const BASE: SkPose = { ...SK_STAND, bend: [0, 0, 0, 0, 0, 0, 0], t: 0 };
export const over = (a: SkPose, b: Part): SkPose => ({ ...a, ...b, crusher: { ...a.crusher, ...b.crusher }, spear: { ...a.spear, ...b.spear } });
const mixA = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((v, i) => mix(v, b[i], k));
const mixV = (a: V3, b: V3, k: number): V3 => mixA(a, b, k) as unknown as V3;
const mixC = (a: Claw, b: Claw, k: number): Claw => ({ elbow: mixV(a.elbow, b.elbow, k), wrist: mixV(a.wrist, b.wrist, k), way: mixV(a.way, b.way, k), part: mixV(a.part, b.part, k), open: mix(a.open, b.open, k) });
export function mixPose(a: SkPose, b: SkPose, k: number): SkPose {
  return {
    ...b, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: mix(a.yaw, b.yaw, k), pitch: mix(a.pitch, b.pitch, k), roll: mix(a.roll, b.roll, k),
    feet: a.feet.map((f, i) => mixV(f, b.feet[i], k)), tail: mixA(a.tail, b.tail, k), tailYaw: mix(a.tailYaw, b.tailYaw, k), bend: mixA(a.bend ?? BASE.bend!, b.bend ?? BASE.bend!, k),
    crusher: mixC(a.crusher, b.crusher, k), spear: mixC(a.spear, b.spear, k), hot: mix(a.hot, b.hot, k), under: mix(a.under ?? 0, b.under ?? 0, k), pour: mix(a.pour, b.pour, k),
  };
}
/** Keys, each saying what changes from the one before it. */
export function track(keys: Key[], from: SkPose = BASE): (f: number) => SkPose {
  let last = from;
  const all = keys.map((k) => ({ f: k.f, e: k.e ?? 'sm', p: (last = over(last, k.p)) }));
  return (f) => {
    if (f <= all[0].f) return all[0].p;
    for (let i = 1; i < all.length; i++) if (f <= all[i].f) return mixPose(all[i - 1].p, all[i].p, EASE[all[i].e]((f - all[i - 1].f) / (all[i].f - all[i - 1].f)));
    return all[all.length - 1].p;
  };
}
/** His tail follows itself: each length a little later than the one before it (`late` frames a length). */
export function lagged(at: (f: number) => SkPose, f: number, late: number): SkPose {
  const P = at(f);
  if (late <= 0) return P;
  return { ...P, tail: P.tail.map((_, i) => at(f - i * late).tail[i]), bend: P.bend!.map((_, i) => at(f - i * late).bend![i]) };
}
/** His breath and the slow wandering of his tail, as if it thought by itself: laid over any pose, `k` how much. */
function alive(P: SkPose, t: number, k: number): SkPose {
  const a = (t / 2) * TAU;
  return {
    ...P, z: P.z + 1.8 * k * Math.sin(a), pitch: P.pitch + 0.9 * k * Math.sin(a - 0.5),
    tail: P.tail.map((d, i) => d + k * (3.4 * Math.sin(a - i * 0.55) * (0.4 + i / 5) + 2.2 * Math.sin(2 * a + 1 - i * 0.7) * (i / 6))),
    bend: P.bend!.map((d, i) => d + k * 15 * Math.sin(a + 0.9 - i * 0.42) * (i / 6) ** 0.8),
    crusher: { ...P.crusher, open: P.crusher.open + 0.16 * k * Math.sin(a + 1.2), wrist: [P.crusher.wrist[0], P.crusher.wrist[1], P.crusher.wrist[2] + 2.5 * k * Math.sin(a + 0.5)] },
    spear: { ...P.spear, open: P.spear.open + 0.22 * k * Math.max(0, Math.sin(2 * a)) ** 3, wrist: [P.spear.wrist[0], P.spear.wrist[1], P.spear.wrist[2] + 2.5 * k * Math.sin(a + 2.4)] },
    hot: P.hot + 0.16 * k * Math.sin(2 * a),
  };
}
/** Hold the sting's point where it is while his body moves (his tail gives, its lengths never do). `yaw`: its plane, turned to it. */
export function pin(P: SkPose, tip: V3): SkPose {
  let Q: SkPose = { ...P, tail: P.tail.slice() };
  const root = skTail(P).pts[0];
  const plane = Math.atan2(tip[1] - root[1], tip[0] - root[0]) / D;
  Q.tailYaw = plane - P.yaw;
  Q.bend = P.bend!.map(() => 0);
  const c = Math.cos(plane * D), s = Math.sin(plane * D);
  for (let n = 0; n < 40; n++) {
    const now = skSting(Q).tip;
    const ex = (tip[0] - now[0]) * c + (tip[1] - now[1]) * s, ez = tip[2] - now[2];
    if (Math.hypot(ex, ez) < 0.15) break;
    const J = Q.tail.map((_, i) => { const T = { ...Q, tail: Q.tail.map((d, k) => (k === i ? d + 1 : d)) }, q = skSting(T).tip; return [(q[0] - now[0]) * c + (q[1] - now[1]) * s, q[2] - now[2]]; });
    let a = 0.4, b = 0, d = 0.4;
    for (const [u, v] of J) { a += u * u; b += u * v; d += v * v; }
    const det = a * d - b * b, lx = (d * ex - b * ez) / det, lz = (a * ez - b * ex) / det;
    Q = { ...Q, tail: Q.tail.map((v, i) => v + Math.max(-9, Math.min(9, J[i][0] * lx + J[i][1] * lz))) };
  }
  return Q;
}
/** Where a place of his standing frame is, his floor point at `h` (x, y, turned). */
export type Home = readonly [number, number, number];
const placed = (h: Home, p: V3): V3 => { const c = Math.cos(h[2] * D), s = Math.sin(h[2] * D); return [h[0] + p[0] * c - p[1] * s, h[1] + p[0] * s + p[1] * c, p[2]]; };
/**
 * HIS EIGHT FEET as he goes: the first left, second right, third left and fourth right together, then the other four; in each four
 * the hind foot a little before the fore, as a scorpion's are. A foot that is down never moves: it was put where he would be half
 * way through its step. `period`: seconds a cycle; `up`: the share of it a foot is in the air.
 */
const TURN = [0.08, 0.58, 0.54, 0.04, 0, 0.5, 0.46, 0.96];
export function gait(home: (t: number) => Home, t: number, period: number, up = 0.36, lift = 24): V3[] {
  return SK_FEET.map((r, i) => {
    const c = t / period - TURN[i], n = Math.floor(c), u = c - n;
    const downAt = (m: number): V3 => placed(home((m + TURN[i] + up + (1 - up) / 2) * period), r); // (foot down for the cycle m)
    const from = downAt(n - 1), to = downAt(n);
    if (u >= up) return to;
    const k = sm(u / up), far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [mix(from[0], to[0], k), mix(from[1], to[1], k), lift * Math.min(1, far / 30) * Math.sin(Math.PI * Math.min(1, (u / up) ** 0.85))];
  });
}
export const spray = (f: number, at: number, s: Omit<Spray, 't' | 'life'> & { life?: number }): Spray => ({ life: 0.7, ...s, t: (f - at) * F });
/** A hole in the ground with a lip round it, `k` how much of it is there. */
export const pit = (cx: number, cy: number, r: number, deep: number, lip: number, k: number) => (x: number, y: number): number => {
  const d = Math.hypot(x - cx, y - cy);
  if (d > r * 2.4) return 0;
  const rough = 1 + 0.6 * (lump((x - cx) / (r * 0.45) + 20, (y - cy) / (r * 0.45) + 20, 7) - 0.5);
  return k * (d < r ? lip * rough - (deep + lip) * (1 - d / r) ** 0.8 : lip * rough * Math.exp(-(((d - r) / (r * 0.42)) ** 2)));
};
/** His feet as he lunges: they step in under him with the blow (from `a`, all there by `b`), stand, and step back (`c` to `d`). */
const stepIn = (f: number, dx: number, a: number, b: number, c: number, d: number): V3[] => SK_FEET.map((r, i) => {
  // (the fore pair first as he goes in, the hind pair first as he comes back, so that no leg meets the next)
  const n = i >> 1, far = dx * [0.6, 0.8, 1, 1][n], wait = (b - a) * 0.16, u = cl01((f - a - n * wait - (i % 2) * wait * 0.5) / ((b - a) * 0.6));
  const v = cl01((f - c - (3 - n) * (d - c) * 0.17 - (i % 2) * (d - c) * 0.08) / ((d - c) * 0.38));
  return [r[0] + far * (sm(u) - sm(v)), r[1], (Math.sin(Math.PI * u) + Math.sin(Math.PI * v)) * Math.min(18, Math.abs(far) * 0.4)];
});
const tremble = (f: number, n: number, k: number): number => k * (hash(Math.floor(f), n, 91) - 0.5) * 2;

export interface SkMove { name: string; frames: number; hit?: number; loop?: boolean; pose: (f: number) => SkPose; who?: (f: number) => boolean | 'took'; endsOn?: 'through' | 'buried'; /** Where the hero stands to be struck (x). */ at?: number; /** How his floor point has moved by the end. */ to?: Home }

// ---------------------------------------------------------------------------------------------
// STAND, WALK

const stand: SkMove = { name: 'stand', frames: 60, loop: true, pose: (f) => ({ ...alive(BASE, f * F, 1), t: f * F, pour: 0.22 + 0.2 * Math.max(0, Math.sin((f / 60) * TAU)) }) };
/** One cycle of his walk: a second and a tenth, 74 forward. */
export const WALK = { period: 33 * F, stride: 74 };
function walking(home: (t: number) => Home, t: number, k: number): SkPose {
  const ph = (t / WALK.period) * TAU, h = home(t);
  const P: SkPose = { ...BASE, x: h[0], y: h[1], yaw: h[2] + 2.2 * k * Math.sin(ph), feet: gait(home, t, WALK.period), t, pour: 0.22 + 0.5 * k };
  P.z = SK_Z - 3 * k + 3.2 * k * Math.cos(2 * ph + 0.4);
  P.roll = 2.4 * k * Math.sin(ph + 0.5);
  P.pitch = -3 + 1.5 * k * Math.sin(2 * ph);
  P.tail = P.tail.map((d, i) => d + k * 4.5 * Math.sin(2 * ph - i * 0.6) * (0.3 + i / 6));
  P.bend = P.bend!.map((_, i) => k * 15 * Math.sin(ph - 0.6 - i * 0.5) * (i / 6));
  P.crusher = { ...P.crusher, wrist: [P.crusher.wrist[0] - 6 * k + 6 * k * Math.sin(ph), P.crusher.wrist[1], P.crusher.wrist[2] + 6 * k + 4 * k * Math.cos(2 * ph - 0.6)], open: P.crusher.open - 0.3 * k };
  P.spear = { ...P.spear, wrist: [P.spear.wrist[0] - 6 * k - 6 * k * Math.sin(ph), P.spear.wrist[1], P.spear.wrist[2] + 6 * k + 4 * k * Math.cos(2 * ph - 1)] };
  return P;
}
const loopHome = (t: number): Home => [(t / WALK.period) * WALK.stride, 0, 0];
/** The loop for the game: his floor point stays, his feet go back under him. */
const walk: SkMove = { name: 'walk', frames: 33, loop: true, pose: (f) => { const P = walking(loopHome, f * F, 1), x = P.x; return { ...P, x: 0, feet: P.feet.map((q): V3 => [q[0] - x, q[1], q[2]]) }; } };
/** Two cycles of it from a stand to a stand (the film). */
const go = 78;
const walkOn: SkMove = {
  name: 'walkOn', frames: go, to: [148, 0, 0],
  pose: (f) => { const T = go * F; const home = (t: number): Home => { const v = cl01(t / T); return [148 * (v < 0.15 ? v * v / 0.3 : v > 0.85 ? 0.85 - (1 - v) ** 2 / 0.3 : v - 0.075) / 0.85, 0, 0]; }; return walking(home, f * F, sm(f / 12) * sm((go - f) / 12)); },
};

// ---------------------------------------------------------------------------------------------
// THE TAIL STRIKE: drawn back slowly, his whole body sinking on its legs to load it; held, the sac glaring; four frames; stuck; heaved out

const S_HOLD = 27, S_TOP = 34, S_HIT = 38, S_FREE = 58, S_END = 92;
const wideL: Partial<Claw> = { elbow: [98, 118, 22], wrist: [110, 160, 18], way: [0.8, 0.56, 0.16], part: [-0.5, 0.84, 0.2], open: 1.15 };
const wideR: Partial<Claw> = { elbow: [96, -118, 22], wrist: [110, -158, 18], way: [0.8, -0.58, 0.14], part: [-0.5, -0.8, 0.3], open: 0.9 };
const tailFore = track([
  { f: 0, p: {} },
  { f: 7, e: 'sm', p: { x: 5, z: 47, tail: [122, 98, 70, 38, 0, -44, -84], hot: 1.1 } },
  { f: S_HOLD, p: { x: -32, z: 30, pitch: -7, tail: [137, 119, 109, 99, 76, 38, -4], hot: 1.7, pour: 0.6, crusher: wideL, spear: wideR } },
  { f: S_TOP, p: { x: -36, z: 28, pitch: -8, tail: [140, 122, 111, 101, 80, 44, 4], hot: 2.1 } },
  { f: S_TOP + 1, e: 'lin', p: { x: -18, z: 40, pitch: 2, tail: [118, 106, 104, 102, 90, 62, 28] } },
  { f: S_TOP + 2, e: 'lin', p: { x: 10, z: 49, pitch: 9, tail: [92, 76, 72, 74, 72, 58, 34] } },
  { f: S_TOP + 3, e: 'lin', p: { x: 36, z: 52, pitch: 13, tail: [68, 46, 30, 22, 16, 6, -14], pour: 1 } },
  { f: S_HIT, e: 'lin', p: { x: 56, z: 47, pitch: 12, tail: [50, 26, 8, -6, -20, -36, -62], crusher: { elbow: [94, 122, 24], wrist: [96, 148, 20], way: [0.6, 0.78, 0.1], open: 1.2 }, spear: { elbow: [92, -120, 22], wrist: [92, -166, 20], way: [0.55, -0.82, 0.08], open: 1 } } },
  { f: S_HIT + 6, e: 'out', p: { x: 72, z: 41, pitch: 8, hot: 1.5 } },
  { f: S_HIT + 9, p: { x: 74, z: 38, pitch: 6, hot: 0.5 } },
  // (stuck fast, the light in him sunk low: a heave that fails, S_LOOP, again and again if it missed him: the hero's chance; then one that does not)
  { f: S_HIT + 13, p: { x: 58, z: 44, pitch: -3 } },
  { f: S_HIT + 15, p: { x: 64, z: 41, pitch: 0 } },
  { f: S_FREE, p: { x: 50, z: 34, pitch: 0, hot: 0.6 } },
]);
const S_TIP = skSting(tailFore(S_HIT)).tip;
const S_OUT = pin(tailFore(S_FREE), S_TIP);
const tailAfter = track([
  { f: S_FREE, p: {} },
  { f: S_FREE + 9, e: 'out', p: { x: 6, z: 44, pitch: -8, tail: [104, 78, 54, 34, 14, -8, -36], pour: 1, hot: 0.9 } },
  { f: S_FREE + 21, p: { x: -4, z: 47, pitch: -4, tail: [132, 108, 82, 52, 18, -26, -66], pour: 0.6, hot: 1, crusher: BASE.crusher, spear: BASE.spear } },
  { f: S_END, p: BASE },
], S_OUT);
const tail: SkMove = {
  name: 'tail', frames: S_END + 1, hit: S_HIT, endsOn: 'buried', at: S_TIP[0],
  pose: (f) => {
    let P = f <= S_HIT ? tailFore(f) : f <= S_FREE ? pin(tailFore(f), S_TIP) : lagged(tailAfter, f, 0.8 * sm((f - S_FREE) / 6));
    if (f > S_HOLD - 3 && f < S_TOP) P = { ...P, x: P.x + tremble(f, 1, 0.8), tail: P.tail.map((d, i) => d + tremble(f, i + 2, 0.9)) };
    const k = f < S_HIT ? 0 : 1 - sm((f - S_END + 14) / 14);
    return {
      ...P, t: f * F, feet: stepIn(f, 50, S_TOP, S_HIT + 2, S_HIT + 13, S_FREE + 12),
      ...(k > 0 ? { ground: pit(S_TIP[0], 0, 50, 22, 17, k), heap: [{ c: [S_TIP[0], 0, 0] as V3, r: 112 }] } : {}),
      spray: f < S_HIT ? [] : [
        spray(f, S_HIT, { c: [S_TIP[0], 0, 8], r: 44, up: 205, front: 60, lean: 0.62, grains: 420, seed: 9, slabs: 13 }),
        spray(f, S_FREE, { c: [S_TIP[0], 0, 0], r: 26, up: 84, front: 44, lean: 0.5, grains: 160, seed: 12, slabs: 5 }),
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// THE CRUSHER'S SNAP: swung back wide open behind his shoulder, his body wound after it; round and shut; clamped; dragged off

const C_TOP = 22, C_HIT = 25, C_END = 62;
const snapAt = track([
  { f: 0, p: {} },
  { f: 17, p: { x: -26, y: 4, z: 36, yaw: 15, pitch: -6, roll: 5, crusher: { elbow: [92, 124, 62], wrist: [52, 122, 88], way: [-0.42, 0.74, 0.5], part: [-0.8, -0.35, 0.3], open: 1.5 }, spear: { wrist: [120, -120, 4], elbow: [100, -112, 20], way: [0.9, 0.4, 0.05] }, tail: [134, 114, 92, 64, 30, -12, -50], tailYaw: 10, hot: 1.4, pour: 0.6 } },
  { f: C_TOP, p: { x: -30, yaw: 18, z: 33, crusher: { wrist: [44, 122, 92] } } },
  { f: C_TOP + 1, e: 'lin', p: { x: -4, yaw: 8, z: 42, pitch: 2, roll: 0, crusher: { elbow: [88, 142, 38], wrist: [84, 150, 40], way: [0.42, 0.88, 0.2], part: [-0.88, 0.42, 0.2], open: 1.6 } } },
  { f: C_TOP + 2, e: 'lin', p: { x: 34, yaw: -6, z: 44, pitch: 7, roll: -4, crusher: { elbow: [116, 118, 16], wrist: [138, 106, 6], way: [0.93, 0.36, 0.0], part: [-0.36, 0.93, 0.14], open: 1.4 } } },
  { f: C_HIT, e: 'lin', p: { x: 60, y: -4, yaw: -10, z: 40, pitch: 9, roll: -5, crusher: { elbow: [118, 90, 6], wrist: [150, 58, 2], way: [1, 0.12, 0.2], part: [-0.12, 0.98, 0.16], open: 0.05 }, tail: [126, 101, 72, 40, 6, -30, -62], tailYaw: -6, pour: 1 } },
  { f: C_HIT + 5, e: 'out', p: { x: 64, z: 36 } },
  { f: C_HIT + 12, p: { x: 62, z: 37 } },
  { f: C_HIT + 22, p: { x: 14, yaw: -8, z: 42, pitch: 0, roll: 0, crusher: { elbow: [114, 104, 8], wrist: [142, 112, 0], way: [1, -0.04, 0.05], part: [0.04, 0.96, 0.16], open: 0.3 }, hot: 1.1, pour: 0.6 } },
  { f: C_END, p: BASE },
]);
const snap: SkMove = {
  name: 'snap', frames: C_END + 1, hit: C_HIT, endsOn: 'buried', at: 360,
  pose: (f) => {
    let P = lagged(snapAt, f, f < C_TOP ? 0.5 : f < C_HIT + 3 ? 0 : 0.7 * sm((f - C_HIT - 3) / 5));
    if (f > 15 && f < C_TOP) P = { ...P, crusher: { ...P.crusher, open: P.crusher.open + tremble(f, 1, 0.05) }, x: P.x + tremble(f, 2, 0.7) };
    // (he worries what he has hold of: a shake of the head from side to side)
    if (f > C_HIT + 3 && f < C_HIT + 13) { const w = Math.sin((f - C_HIT - 3) * 1.25) * sm((C_HIT + 13 - f) / 4); P = { ...P, yaw: P.yaw + 0.9 * w, roll: P.roll + 3 * w }; }
    return { ...P, t: f * F, feet: stepIn(f, 56, C_TOP, C_HIT + 2, C_HIT + 13, C_HIT + 26), spray: [spray(f, C_HIT, { c: [336, 0, 0], r: 60, up: 56, front: 12, lean: 0.9, grains: 150, seed: 31, life: 0.45 }), spray(f, C_TOP + 1, { c: [-74, 112, 0], r: 14, up: 44, front: 40, lean: 0.7, grains: 50, seed: 32, life: 0.4 }), spray(f, C_TOP + 1, { c: [-74, -112, 0], r: 14, up: 44, front: 40, lean: 0.7, grains: 50, seed: 33, life: 0.4 })] };
  },
};

// ---------------------------------------------------------------------------------------------
// THE SPEAR'S THRUST: drawn back along his flank, his right side with it; a harpooner's lunge, long, thin and quick (two frames, as a thrust is); on through; drawn home

const P_TOP = 19, P_HIT = 21, P_END = 55;
const thrustAt = track([
  { f: 0, p: {} },
  { f: 14, p: { x: -34, y: -4, z: 37, yaw: -17, pitch: -5, roll: -4, spear: { elbow: [70, -136, 66], wrist: [64, -126, 54], way: [1, 0.2, -0.06], open: 0.12 }, crusher: { wrist: [116, 130, 8], elbow: [98, 116, 18], way: [0.86, 0.5, 0.1], open: 1 }, tail: [134, 112, 88, 58, 24, -18, -58], tailYaw: -8, hot: 1.4, pour: 0.6 } },
  { f: P_TOP, p: { x: -38, z: 35, yaw: -20, spear: { wrist: [56, -126, 58], open: 0.02 } } },
  { f: P_TOP + 1, e: 'lin', p: { x: 8, z: 41, yaw: -4, pitch: 3, spear: { elbow: [100, -124, 18], wrist: [130, -110, 12], way: [1, 0.06, -0.04] } } },
  { f: P_HIT, e: 'lin', p: { x: 54, z: 38, yaw: 14, pitch: 6, roll: 4, spear: { elbow: [130, -80, 4], wrist: [192, -72, 0], way: [1, -0.13, 0.0], open: 0 }, crusher: { wrist: [96, 150, 14], elbow: [90, 122, 20], way: [0.5, 0.86, 0.1] }, tail: [126, 101, 72, 40, 6, -30, -62], tailYaw: 6, pour: 1 } },
  { f: P_HIT + 1, e: 'lin', p: { x: 72, yaw: 16 } },
  { f: P_HIT + 2, e: 'lin', p: { x: 84, yaw: 16.5 } },
  { f: P_HIT + 4, e: 'out', p: { x: 90, z: 35 } },
  { f: P_HIT + 9, p: { x: 88, z: 35 } },
  { f: P_HIT + 22, p: { x: 10, yaw: 2, z: 42, pitch: -2, roll: 0, spear: { elbow: [106, -114, 16], wrist: [136, -136, 4], way: [1, 0.08, 0] }, hot: 1.1, pour: 0.6 } },
  { f: P_END, p: BASE },
]);
const thrust: SkMove = {
  name: 'thrust', frames: P_END + 1, hit: P_HIT, endsOn: 'through', at: 424,
  pose: (f) => {
    let P = lagged(thrustAt, f, f < P_TOP ? 0.5 : f < P_HIT + 4 ? 0 : 0.7 * sm((f - P_HIT - 4) / 5));
    if (f > 12 && f < P_TOP) P = { ...P, x: P.x + tremble(f, 2, 0.7), spear: { ...P.spear, wrist: [P.spear.wrist[0] + tremble(f, 3, 1), P.spear.wrist[1], P.spear.wrist[2] + tremble(f, 4, 1)] } };
    return { ...P, t: f * F, feet: stepIn(f, 78, P_TOP, P_HIT + 3, P_HIT + 10, P_HIT + 26), spray: [spray(f, P_TOP + 1, { c: [-88, -112, 0], r: 16, up: 60, front: 52, lean: 0.8, grains: 70, seed: 41, life: 0.4 }), spray(f, P_TOP + 1, { c: [-88, 112, 0], r: 14, up: 48, front: 44, lean: 0.8, grains: 50, seed: 42, life: 0.4 }), spray(f, P_HIT, { c: [80, -120, 0], r: 16, up: 40, front: 36, lean: 0.9, grains: 60, seed: 43, life: 0.4 })] };
  },
};

// ---------------------------------------------------------------------------------------------
// THE TAIL SWEPT RIGHT ROUND HIM: the tail laid down behind, his body turned against it, wound; then the whole of him round after it, the
// tail a scythe a hand over the sand, and a wall of sand off it all the way

const W_TOP = 27, W_HIT = 31, W_ROUND = 45, W_LIE = 51, W_UP = 63, W_END = 88;
// (how far round he is, frame by frame: the first of the turn slow, the sweep itself some 50 degrees a frame, then dragged to a stop)
const ROUND: [number, number][] = [[0, 0], [8, 7], [18, 17], [21, 18], [23, 16], [24, 12], [25, 6], [26, -1], [W_TOP, -11], [28, -58], [29, -108], [30, -157], [W_HIT, -206], [32, -229], [33, -249], [34, -268], [35, -285], [37, -311], [39, -331], [41, -345], [43, -355], [W_ROUND, -360]];
const turned = (f: number): number => { for (let i = 1; i < ROUND.length; i++) if (f <= ROUND[i][0]) return mix(ROUND[i - 1][1], ROUND[i][1], i < 4 ? sm((f - ROUND[i - 1][0]) / (ROUND[i][0] - ROUND[i - 1][0])) : (f - ROUND[i - 1][0]) / (ROUND[i][0] - ROUND[i - 1][0])); return -360; };
const LOW = [184, 190, 186, 182, 180, 178, 177];
const sweepAt = track([
  { f: 0, p: {} },
  { f: 18, p: { x: -18, z: 37, pitch: 2, roll: 4, tail: LOW, bend: [2, 5, 9, 13, 17, 21, 24], hot: 1.5, pour: 0.7, crusher: { elbow: [96, 116, 14], wrist: [116, 146, 8], way: [0.9, 0.4, 0.08], open: 0.7 }, spear: { elbow: [94, -116, 16], wrist: [112, -144, 10], way: [0.9, -0.4, 0.06] } } },
  { f: 22, p: { x: -22, z: 31, roll: 5, hot: 1.8 } },
  { f: W_TOP, e: 'in', p: { x: -16, y: -6, z: 28, roll: -6, bend: [4, 11, 19, 27, 35, 42, 47], pour: 1 } },
  { f: W_HIT, e: 'lin', p: { x: 10, y: 4, z: 26, bend: [5, 13, 21, 29, 37, 44, 49] } },
  { f: 38, e: 'out', p: { x: 6, y: 2, roll: -4, bend: [4, 9, 14, 19, 24, 28, 31], hot: 1.2 } },
  // (spent: down on his belly, his tail lying where it stopped, his claws on the sand, the light in him sunk low: the hero's chance)
  { f: W_ROUND, p: { x: 0, y: 0, z: 27, roll: 0, bend: [0, -1, -2, -4, -6, -8, -9], hot: 0.8, pour: 0.7 } },
  { f: W_LIE, p: { z: 21, pitch: 3, hot: 0.42, pour: 0.3, crusher: { ...BASE.crusher, elbow: [108, 104, 14], wrist: [140, 134, 4], open: 0.4 }, spear: { ...BASE.spear, wrist: [138, -138, 2], open: 0.15 } } },
  { f: (W_LIE + W_UP) / 2, p: { z: 24, pitch: 2, hot: 0.5 } },
  { f: W_UP, p: { z: 21, pitch: 3, hot: 0.42 } },
  { f: W_UP + 13, p: { tail: [146, 128, 104, 74, 38, -4, -46], bend: BASE.bend, z: 44, pitch: -3, pour: 0.7, hot: 1 } },
  { f: W_END, p: BASE },
]);
const sweepPose = (f: number): SkPose => {
  const P = lagged(sweepAt, f, f > 18 && f < W_ROUND ? 0 : 0.5);
  const h = turned(f), c = Math.cos(h * D), s = Math.sin(h * D);
  // (his feet: planted as he winds against them; then they shove him off and are drawn up, and he goes round on his belly as on a wheel;
  // then set down again, one after another, to stop him)
  const feet = SK_FEET.map((r, i): V3 => {
    const off = sm((f - 23 - (i % 2)) / 4), on = sm((f - 38 - (i * 3) % 8) / 5);
    const [x, y] = placed([0, 0, h], [r[0] * 1.08, r[1] * 1.04, 0]);
    const up: V3 = [x, y, 11 + 3 * Math.sin(i * 2 + f)];
    return mixV(mixV(r, up, off), r, on);
  });
  return { ...P, x: P.x * c - P.y * s, y: P.x * s + P.y * c, yaw: P.yaw + h, feet, t: f * F };
};
const sweep: SkMove = {
  name: 'sweep', frames: W_END + 1, hit: W_HIT, endsOn: 'through', at: 462,
  pose: (f) => {
    // (a wall of sand off it all the way: one curtain where its point goes, one half way along it)
    const lines: { p: V3; up: number; t: number }[][] = [[], []];
    for (let g = Math.max(25, f - 15); g <= Math.min(f, 44); g += g > W_TOP - 1 && g < 36 ? 0.125 : 0.25) {
      const pts = skTail(sweepPose(g)).pts, fast = Math.min(1, Math.abs(turned(g) - turned(g - 1)) / 48);
      lines[0].push({ p: [pts[6][0], pts[6][1], 0], up: 16 + 92 * fast, t: (f - g) * F });
      lines[1].push({ p: [pts[4][0], pts[4][1], 0], up: 10 + 50 * fast, t: (f - g) * F });
    }
    const sprays: Spray[] = [];
    for (let g = 27; g <= Math.min(f, 40); g++) { const q = skTail(sweepPose(g)).pts[6]; sprays.push(spray(f, g, { c: [q[0], q[1], 0], r: 26, up: 8, front: 8, lean: 0, grains: g < 33 ? 34 : 16, seed: 50 + g, life: 0.02 }), spray(f, g, { c: [q[0], q[1], 0], r: 30, up: 95, front: 80, lean: 0, grains: g < 33 ? 22 : 8, seed: 90 + g, life: 0.001 })); }
    return { ...sweepPose(f), spray: sprays.map((q) => ({ ...q, t: q.t })), curtain: lines };
  },
};

// ---------------------------------------------------------------------------------------------
// HURT

const hurtAt = track([
  { f: 0, p: {} },
  { f: 2, e: 'lin', p: { x: -20, z: 39, pitch: -13, roll: 6, yaw: 6, tail: [134, 114, 90, 62, 28, -12, -50], hot: 2, pour: 1, crusher: { wrist: [110, 128, 26], elbow: [96, 116, 26], way: [0.8, 0.5, 0.4], part: [-0.5, 0, 0.8], open: 0.9 }, spear: { wrist: [108, -132, 24], elbow: [94, -116, 26], way: [0.8, -0.5, 0.36], open: 0.9 } } },
  { f: 7, p: { x: -14, z: 36, pitch: -6, roll: -4, yaw: -3, tail: [126, 101, 72, 40, 6, -30, -62] } },
  { f: 20, p: BASE },
]);
const hurt: SkMove = { name: 'hurt', frames: 21, pose: (f) => ({ ...lagged(hurtAt, f, 0.8), t: f * F, spray: [spray(f, 0, { c: [70, 0, 60], r: 26, up: 60, front: 50, lean: 0.8, grains: 90, seed: 71, life: 0.25 })] }) };

// ---------------------------------------------------------------------------------------------
// THE BURROW: he digs his fore legs in and goes down head first, as a whale does, his tail the last of him; the ground shut over him

const B_IN = 15, B_END = 56;
const DOWN = 118; // (the way his tail trails up behind him as he goes under)
const burrowAt = track([
  { f: 0, p: {} },
  { f: 11, p: { x: -16, z: 50, pitch: -15, tail: [132, 116, 92, 62, 28, -14, -54], hot: 1.4, pour: 0.8, crusher: { elbow: [104, 104, 30], wrist: [140, 118, 34], way: [0.94, -0.1, 0.34], open: 0.3 }, spear: { elbow: [102, -106, 30], wrist: [140, -120, 34], way: [0.94, 0.1, 0.3], open: 0 } } },
  { f: B_IN + 3, e: 'in', p: { x: 26, z: 24, pitch: 27, tail: [122, 106, 88, 66, 38, 4, -32], pour: 1, crusher: { elbow: [120, 74, 6], wrist: [172, 52, -14], way: [0.96, -0.24, -0.1], open: 0 }, spear: { elbow: [120, -76, 6], wrist: [172, -54, -14], way: [0.96, 0.24, -0.1] } } },
  { f: 28, e: 'lin', p: { x: 74, z: -62, pitch: 50, tail: [128, 122, 112, 100, 84, 62, 34] } },
  { f: 40, e: 'lin', p: { x: 142, z: -210, pitch: 60, tail: [DOWN, DOWN, DOWN, DOWN - 2, DOWN - 6, DOWN - 14, DOWN - 28] } },
  { f: B_END - 6, e: 'lin', p: { x: 226, z: -420, tail: [DOWN, DOWN, DOWN, DOWN, DOWN, DOWN - 2, DOWN - 6] } },
]);
const HOLE: V3 = [52, 0, 0];
const under = (P: SkPose, k: number, from: V3[]): V3[] => SK_FEET.map((r, i): V3 => mixV(from[i], skWorld(P, [r[0] * 0.75 - 10, r[1] * 0.78, -34 - 10 * (i % 2)]), k));
const burrow: SkMove = {
  name: 'burrow', frames: B_END + 1,
  pose: (f) => {
    const P = lagged(burrowAt, f, f > B_IN ? 0 : 0.6);
    // (his fore feet scrabble as they dig)
    const dig = sm((f - 4) / 5) * (1 - sm((f - 26) / 6));
    const feet = under(P, sm((f - 14) / 9), SK_FEET.map((q, i): V3 => { const c = Math.sin(f * 1.35 + i * 2.4) * dig * (i < 4 ? 1 : 0.35); return [q[0] + 16 * c, q[1] * (1 - 0.08 * dig), q[2] + (1 + 11 * Math.max(0, Math.cos(f * 1.35 + i * 2.4))) * dig]; }));
    const k = sm((f - 9) / 10) * (1 - sm((f - B_END + 12) / 12));
    return {
      ...P, feet, t: f * F, x: P.x + tremble(f, 1, 1.6 * sm((f - 12) / 6)), y: tremble(f, 2, 1.6 * sm((f - 12) / 6)),
      ground: pit(HOLE[0], 0, 104, 30, 19, k), heap: k > 0.02 ? [{ c: HOLE, r: 240 }] : [],
      spray: [14, 19, 24, 30, 36, 43, 50].map((a, i) => spray(f, a, { c: [HOLE[0] + (i > 3 ? 14 : 0), 0, 4], r: i > 3 ? 46 : 88, up: [70, 96, 104, 90, 70, 58, 40][i], front: [30, 38, 40, 40, 38, 34, 26][i], lean: 0.45, grains: 90, seed: 80 + i, slabs: i === 1 ? 6 : 0, life: 0.35 })),
    };
  },
};

// ---------------------------------------------------------------------------------------------
// THE RIPPLE: him under the sand, going forward from under (0, 0), turned `bend` degrees for every length of 100 he goes; the heads
// of the spears and the end of his red rag cutting the sand over him like a fin

export interface Way { x: number; y: number; yaw: number; turn: number; high: number }
export function rippleAt(w: Way, run: number): (x: number, y: number) => number {
  const c = Math.cos(w.yaw * D), s = Math.sin(w.yaw * D), k = (w.turn * D) / 100;
  return (X, Y) => {
    const dx = X - w.x, dy = Y - w.y;
    let x = dx * c + dy * s, y = -dx * s + dy * c;
    if (Math.abs(k) > 1e-5) { const R = 1 / k, a = Math.atan2(x * Math.sign(R), (R - y) * Math.sign(R)), r = Math.hypot(x, R - y); x = R * a; y = (Math.abs(R) - r) * Math.sign(R); }
    const a = Math.abs(y);
    if (x > 130 || x < -330 || a > 230) return 0;
    const q = Math.max(0, 1 - (x > 0 ? x / 62 : x / 120) ** 2 - (y / 74) ** 2);
    const slab = ((x + a * 0.35) / 27 + run / 27 + 0.12 * lump(y / 9, (x + run) / 40, 5)) % 1; // (the slabs stay behind on the ground as he goes on under them)
    let z = 58 * q ** 0.8 * (1 + 0.13 * (lump((x + run) / 17 + 9, y / 15 + 5, 5) - 0.5)) + 6.5 * (1 - ((slab + 1) % 1)) * Math.min(1, q * 2.2);
    for (let n = 0; n < 4; n++) {
      const d = (x - (84 - n * 60 - a * a * (0.0062 + n * 0.0006) - a * 0.35)) / (12 + n);
      z += (15 - n * 2.4) * Math.exp(-d * d) * Math.exp(-((a / 150) ** 2)) * (n ? sm((a - 44) / 30) : 1);
    }
    if (x < -100) z += sm((-100 - x) / 40) * sm((320 + x) / 120) * (7 * Math.exp(-(((a - 40) / 11) ** 2)) - 9 * Math.exp(-((y / 24) ** 2)));
    return z * w.high;
  };
}
/** Him under his ripple: only what stands out of it is seen. */
export function rippling(w: Way, run: number, f: number): SkPose {
  const P = over(BASE, { x: w.x + 46 * Math.cos(w.yaw * D), y: w.y + 46 * Math.sin(w.yaw * D), yaw: w.yaw, z: mix(-190, -62, w.high) + 2 * Math.sin(f * 0.5), pitch: -4, roll: 4 * Math.sin(f * 0.23) });
  const back: V3 = [w.x - 70 * Math.cos(w.yaw * D), w.y - 70 * Math.sin(w.yaw * D), 0];
  // (the sand parted by the shafts, and rolling off the mound's brow)
  const gust: Spray[] = [];
  for (let g = Math.floor(f / 3) * 3; g > f - 12; g -= 3) {
    const b = ((f - g) * F) * (314 * w.high), x = w.x + (38 - b) * Math.cos(w.yaw * D), y = w.y + (38 - b) * Math.sin(w.yaw * D);
    gust.push({ c: [x, y, 34 * w.high], r: 22, up: 30, front: 24, lean: 0.8, grains: 26, seed: 300 + (g / 3) % 40, t: (f - g) * F, life: 0.2 });
  }
  return { ...P, feet: SK_FEET.map((q): V3 => [q[0], q[1], -200]), t: f * F, pour: 0, ground: rippleAt(w, run), heap: [{ c: back, r: 262 }], spray: w.high > 0.5 ? gust : [] };
}
const R_FRAMES = 78, R_ROUND = 130;
/** A whole ring to his left, back to where he went down (the film: travelling, and turning). */
const travelAt = (f: number): { w: Way; run: number } => {
  const v = cl01(f / R_FRAMES), k = v < 0.12 ? v * v / 0.24 : v > 0.9 ? 0.88 - (1 - v) ** 2 / 0.2 + 0.05 - 0.04 : v - 0.06;
  const a = Math.min(1, k / 0.89) * 360, r = a * D;
  return { w: { x: R_ROUND * Math.sin(r), y: R_ROUND * (1 - Math.cos(r)), yaw: a, turn: 100 / R_ROUND / D, high: sm(f / 9) }, run: r * R_ROUND };
};
const travel: SkMove = { name: 'travel', frames: R_FRAMES, who: () => 'took', to: [0, 0, 360], pose: (f) => { const { w, run } = travelAt(f); return rippling(w, run, f); } };

// ---------------------------------------------------------------------------------------------
// THE COMING UP: the mound swells and bursts; his whole fore part flung up out of the ground, claws wide, legs clawing for the edge, a
// wall of sand round him falling off in sheets; then the tail whips out behind him and he comes down on his feet

const U_OUT = 9, U_APEX = 13, U_FALL = 23, U_DOWN = 28, U_END = 62;
const upL: Partial<Claw> = { elbow: [104, 128, 26], wrist: [112, 164, 40], way: [0.63, 0.78, -0.05], part: [0.26, -0.14, 0.96], open: 1.5 };
const upR: Partial<Claw> = { elbow: [102, -128, 26], wrist: [112, -162, 40], way: [0.3, -0.68, 0.66], part: [0.67, 0.65, 0.32], open: 1.8 };
export const BURIED = [236, 228, 220, 210, 200, 194, 190];
const upAt = track([
  { f: 0, p: { x: -30, z: -150, pitch: -46, tail: BURIED, hot: 2, under: 1.2, pour: 1, crusher: { elbow: [118, 70, 10], wrist: [160, 52, 10], way: [1, -0.15, 0], open: 0 }, spear: { elbow: [118, -70, 10], wrist: [160, -52, 10], way: [1, 0.1, 0], open: 0 } } },
  { f: U_OUT - 2, e: 'in', p: { z: -110 } },
  { f: U_OUT, e: 'lin', p: { x: -34, z: -22, pitch: -56 } },
  { f: U_APEX, e: 'out', p: { x: -34, z: 80, pitch: -60, crusher: upL, spear: upR } },
  { f: U_FALL - 3, p: { x: -28, z: 84, pitch: -56, tail: [206, 196, 186, 172, 154, 132, 110] } },
  { f: U_FALL, e: 'in', p: { z: 80, pitch: -45, tail: [172, 160, 148, 134, 112, 82, 50] } },
  { f: U_DOWN, e: 'in', p: { x: 4, z: 32, pitch: 8, tail: [126, 112, 98, 78, 50, 12, -26], crusher: { ...BASE.crusher, wrist: [140, 142, -8], open: 1.2 }, spear: BASE.spear, hot: 1.6, under: 0.5 } },
  { f: U_DOWN + 6, p: { x: 6, z: 37, pitch: 2, tail: [126, 101, 72, 40, 6, -30, -62] } },
  { f: U_DOWN + 17, p: { x: 0, z: 47, pitch: -4, tail: [131, 108, 80, 48, 12, -30, -68], pour: 0.7, hot: 1.1, under: 0 } },
  { f: U_END, p: BASE },
]);
const comeup: SkMove = {
  name: 'comeup', frames: U_END + 1, hit: U_OUT + 1,
  who: (f) => (f < U_OUT - 2 ? 'took' : true),
  pose: (f) => {
    const P = lagged(upAt, f, f < U_FALL ? 0 : f < U_DOWN + 2 ? 0.25 : 0.7);
    // (his fore six claw at the air and the lip; then all come down where they will stand)
    const land = sm((f - U_FALL - 1) / (U_DOWN - U_FALL - 1));
    const wave = SK_FEET.map((r, i): V3 => { const c = Math.sin(f * 0.95 + i * 2.1); return skWorld(P, [r[0] * 1.08 + (i < 4 ? 6 : -8) + 9 * c, r[1] * (0.94 + 0.05 * c), -56 + 10 * Math.cos(f * 0.95 + i * 2.1)]); });
    const feet = wave.map((q, i) => mixV(q, SK_FEET[i], land)).map((q): V3 => [q[0], q[1], q[2] + 24 * land * (1 - land)]);
    const swell = sm(f / (U_OUT - 1)), gone = sm((f - U_END + 20) / 20);
    const hole = pit(-14, 0, 122, 26, 20, 1 - gone), ripple = rippleAt({ x: 0, y: 0, yaw: 0, turn: 0, high: 1 + 0.45 * swell }, R_ROUND * TAU);
    const took = f < U_OUT - 2;
    return {
      ...(took ? rippling({ x: 0, y: 0, yaw: 0, turn: 0, high: 1 }, R_ROUND * TAU, f + R_FRAMES) : { ...P, feet }), t: f * F,
      ground: f < U_OUT - 1 ? ripple : hole, heap: [{ c: [-14, 0, 0] as V3, r: f < U_OUT - 1 ? 300 : 290 }],
      spray: [
        spray(f, U_OUT - 1, { c: [-14, 0, 4], r: 122, up: 270, front: 74, lean: 0.3, grains: 640, seed: 5, wall: 1, slabs: 18, life: 0.75 }),
        spray(f, U_OUT + 2, { c: [-14, 0, 4], r: 92, up: 200, front: 40, lean: 0.35, grains: 160, seed: 6, wall: 0.6, life: 0.6 }),
        spray(f, U_FALL - 1, { c: [-150, 0, 0], r: 34, up: 120, front: 90, lean: 0.6, grains: 120, seed: 7, slabs: 5, life: 0.45 }),
        spray(f, U_DOWN, { c: [0, 0, 0], r: 150, up: 66, front: 40, lean: 1.1, grains: 260, seed: 8, life: 0.5 }),
      ],
    };
  },
};

// ---------------------------------------------------------------------------------------------
// HIS DEATH: the tail strikes wild, into the sand and into nothing; his legs give, one after another; he settles; the desert takes him back

const X1 = 24, X1F = 37, X2 = 57, GIVE = 66, X_DOWN = 104, X_OUT = 112, X_COVER = 118, X_END = 202;
const deathFore = track([
  { f: 0, p: {} },
  { f: 2, e: 'lin', p: { x: -24, z: 38, pitch: -15, roll: 9, yaw: 7, tail: [142, 128, 108, 82, 48, 8, -26], hot: 2, pour: 1, crusher: { wrist: [104, 134, 28], elbow: [94, 118, 28], way: [0.7, 0.64, 0.4], part: [-0.55, 0.1, 0.79], open: 1.2 }, spear: { wrist: [104, -134, 26], elbow: [92, -118, 28], way: [0.74, -0.6, 0.36], open: 1 } } },
  { f: 11, p: { x: -30, z: 34, pitch: -9, roll: -5, yaw: 0, tail: [128, 104, 76, 44, 10, -28, -64] } },
  { f: 19, p: { x: -34, z: 34, pitch: -8, roll: 4, tailYaw: 4, tail: [138, 122, 112, 102, 80, 44, 4], hot: 1.9, yaw: 4 } },
  { f: 20, e: 'lin', p: { tail: [118, 106, 104, 102, 90, 62, 28], tailYaw: 6, yaw: 6, x: -20 } },
  { f: 21, e: 'lin', p: { tail: [94, 78, 74, 76, 72, 58, 34], tailYaw: 8, yaw: 9, x: -4, z: 42, pitch: 2 } },
  { f: 22, e: 'lin', p: { tail: [72, 50, 34, 26, 18, 6, -14], tailYaw: 7, yaw: 9, x: 8 } },
  { f: X1, e: 'lin', p: { tail: [52, 30, 10, -6, -22, -38, -62], tailYaw: 7, yaw: 10, x: 14, z: 42, pitch: 5, roll: 7 } },
  { f: X1F, p: { x: -4, z: 32, pitch: 1, roll: -5, yaw: 7 } },
]);
const X1T = ((): V3 => { const t = skSting(deathFore(X1)).tip; return [t[0], t[1], -9]; })();
const deathAft = track([
  { f: X1F, p: {} },
  { f: 47, e: 'out', p: { tail: [140, 126, 112, 98, 76, 42, 4], tailYaw: 4, yaw: 4, x: -28, z: 36, roll: -7, pitch: -9, hot: 1.5 } },
  { f: 51, p: { tail: [143, 130, 116, 102, 80, 48, 12], tailYaw: -2, yaw: -2 } },
  // (into nothing: it goes over and past, high, and drags him after it)
  { f: 53, e: 'lin', p: { tail: [116, 100, 94, 90, 80, 62, 40], tailYaw: -8, yaw: -10, x: -10 } },
  { f: X2, e: 'lin', p: { tail: [84, 52, 28, 14, 10, 14, 26], tailYaw: -15, yaw: -24, x: 16, y: -10, roll: 12, pitch: 5, z: 38 } },
  { f: 66, e: 'out', p: { tail: [84, 48, 18, -4, -14, -8, 4], tailYaw: -18, yaw: -27, roll: 8, hot: 1.1, crusher: { wrist: [128, 140, 0], elbow: [102, 112, 12], way: [0.96, 0.2, 0], part: [-0.1, 0.96, 0.3], open: 0.7 }, spear: { wrist: [126, -140, 2], elbow: [100, -112, 14], way: [0.96, -0.2, 0], open: 0.5 } } },
  { f: 84, p: { tail: [128, 118, 96, 70, 40, 10, -10], tailYaw: -6, yaw: -10, bend: [0, 4, 10, 16, 22, 28, 32], z: 33, roll: -9, pitch: -5, x: 8, y: 0, hot: 0.8 } },
  { f: X_DOWN - 4, e: 'in', p: { tail: [176, 186, 190, 186, 182, 180, 180], tailYaw: 2, yaw: -4, bend: [4, 12, 22, 34, 46, 58, 68], z: 23, roll: 4, pitch: 4, x: 14, hot: 0.55, pour: 0.6, crusher: { wrist: [142, 128, 0], elbow: [110, 104, 12], way: [1, 0.05, -0.04], part: [0, 1, 0.1], open: 0.5 }, spear: { wrist: [140, -128, -2], elbow: [108, -106, 10], way: [1, -0.06, -0.02], open: 0.3 } } },
  { f: X_DOWN, e: 'out', p: { z: 20, roll: 1, pitch: 1, tail: [184, 192, 189, 183, 180, 180, 180] } },
  { f: X_OUT, p: { hot: 0, pour: 0.2, crusher: { open: 0.75 } } },
  { f: X_END, p: { pour: 0.1 } },
], pin(deathFore(X1F), X1T));
const GIVES = [0, 3, 5, 6, 1, 4, 7, 2]; // (which goes when)
const death: SkMove = {
  name: 'death', frames: X_END + 1,
  pose: (f) => {
    let P = f <= X1 ? deathFore(f) : f <= X1F ? pin(deathFore(f), X1T) : lagged(deathAft, f, 0.7 * sm((f - X1F) / 5) * (1 - sm((f - 90) / 8)));
    // (each leg gives: its foot slides away out from under him, and his body drops to that side and catches)
    const feet = SK_FEET.map((q, i): V3 => { const k = cl01((f - GIVE - GIVES[i] * 4.4) / 6) ** 1.6, o = Math.hypot(q[0], q[1]); return [q[0] * (1 + (20 * k) / o), q[1] * (1 + (22 * k) / o), 0]; });
    for (let i = 0; i < 8; i++) { const u = (f - GIVE - GIVES[i] * 4.4) / 9; if (u > 0 && u < 1) { const j = Math.sin(u * Math.PI) * (1 - u); P = { ...P, z: P.z - 5 * j, roll: P.roll - Math.sign(SK_FEET[i][1]) * 6 * j, pitch: P.pitch + Math.sign(SK_FEET[i][0]) * 3 * j }; } }
    if (f > X_DOWN && f < X_OUT + 3) P = { ...P, tail: P.tail.map((d, i) => d + tremble(f, i, 1.2 * (i / 6))) };
    // (and the sand runs over him: he sinks, it rises, till only the spears and the red rag stand out)
    const c = cl01((f - X_COVER) / (X_END - 14 - X_COVER));
    const pitL = f < X1 ? 0 : 1 - sm((f - 96) / 30);
    const crater = pit(X1T[0], X1T[1], 44, 20, 15, pitL);
    const dune = (x: number, y: number): number => {
      const a = (x + 20) / 330, b = y / 220, e = Math.exp(-((a * a + b * b) ** 1.5));
      // (it comes from behind him: his tail goes first, then his back, his claws the last of him)
      const front = sm((c * 1.3 - (x + 0.12 * y + 420) / 760) * 3.4);
      return 58 * e * front * (1 + 0.12 * (lump(x / 34, y / 30, 5) - 0.5)) + 4.5 * e * front * Math.sin((x - y * 0.35) / 10 + 2 * lump(x / 60, y / 60, 9)) * c;
    };
    const sink = 54 * c ** 1.25;
    const heaps: { c: V3; r: number }[] = [];
    if (pitL > 0.02 && f >= X1) heaps.push({ c: [X1T[0], X1T[1], 0], r: 104 });
    if (c > 0.01) heaps.push({ c: [-20, 0, 0], r: 470 });
    P = { ...P, z: P.z - sink };
    return {
      ...P, feet: feet.map((q): V3 => [q[0], q[1], q[2] - sink]), t: f * F, alive: f < X_OUT,
      ground: (x, y) => (c > 0.01 ? Math.max(dune(x, y), crater(x, y)) : crater(x, y)), heap: heaps,
      spray: [
        spray(f, 0, { c: [70, 0, 60], r: 30, up: 70, front: 60, lean: 0.8, grains: 110, seed: 90, life: 0.25 }),
        spray(f, X1, { c: [X1T[0], X1T[1], 6], r: 40, up: 175, front: 56, lean: 0.62, grains: 320, seed: 91, slabs: 9 }),
        spray(f, X1F, { c: [X1T[0], X1T[1], 0], r: 24, up: 70, front: 40, lean: 0.5, grains: 110, seed: 92 }),
        ...GIVES.map((g, i) => spray(f, GIVE + g * 4.4 + 5, { c: [SK_FEET[i][0] * 1.2, SK_FEET[i][1] * 1.2, 0], r: 12, up: 26, front: 24, lean: 0.9, grains: 24, seed: 95 + i, life: 0.35 })),
        spray(f, X_DOWN - 1, { c: [0, 0, 0], r: 128, up: 60, front: 40, lean: 1.2, grains: 260, seed: 110, life: 0.65 }),
      ],
    };
  },
};

const cleared = (m: SkMove): SkMove => ({ ...m, pose: (f) => skClear(skReach(m.pose(f))) });
const ALL = { stand, walk, walkOn, tail, snap, thrust, sweep, hurt, burrow, travel, comeup, death };
export const SK_MOVES = Object.fromEntries(Object.entries(ALL).map(([k, m]) => [k, k === 'travel' ? m : cleared(m)])) as Readonly<Record<keyof typeof ALL, SkMove>>;
/** The most any leg is asked to stretch at a moment (1: not at all), for the checks. */
/** WHAT THE FIGHT READS OF HIM (tools/sandking_bake.ts writes it; the frames 30 to the second): when each blow lands, the stretch played round again while he is stuck or spent, how far off his floor point it lands (his own lengths). */
/** The way a blow's point goes as it strikes, every half frame from `from`: [ahead, left, up] of its point, and of a point `back` behind it
 *  in the limb: what the game trails after it (godot act4/sandking_fx.gd Smear). */
const path = (from: number, hit: number, two: (f: number) => [V3, V3]): { from: number; at: number[][] } => ({ from, at: Array.from({ length: (hit - from) * 2 + 1 }, (_, i) => two(from + i / 2).flat().map(Math.round)) });
export const SK_FIGHT = {
  tail: { top: S_TOP, hit: S_HIT, loop: [S_HIT + 9, S_HIT + 15], at: S_TIP[0], path: path(S_TOP, S_HIT, (f) => { const P = SK_MOVES.tail.pose(f); return [skSting(P).tip, skTail(P).pts[skTail(P).pts.length - 1]]; }) },
  snap: { top: C_TOP, hit: C_HIT, off: C_HIT + 13, at: 360, path: path(C_TOP, C_HIT, (f) => { const P = SK_MOVES.snap.pose(f); return [skClaw(P, 'crusher', CRUSH_AT), skClaw(P, 'crusher', 40)]; }) },
  thrust: { top: P_TOP, hit: P_HIT, at: 424, path: path(P_TOP, P_HIT, (f) => { const P = SK_MOVES.thrust.pose(f); return [skClaw(P, 'spear', SPEAR_AT), skClaw(P, 'spear', 130)]; }) },
  sweep: { top: W_TOP, hit: W_HIT, round: W_ROUND, loop: [W_LIE, W_UP], tail: Array.from({ length: W_ROUND - 23 }, (_, i) => skTail(sweepPose(24 + i)).pts.slice(1).concat([skSting(sweepPose(24 + i)).tip]).map((q) => [Math.round(q[0]), Math.round(q[1])])), from: 24 },
  burrow: { hole: HOLE[0], gone: 50 },
  comeup: { out: U_OUT - 2, hit: U_OUT + 1, down: U_DOWN },
  death: { cover: X_COVER, end: X_END },
};
/** The ripple baked: going along +x turned `yaw`, `i` of its four pictures (its slabs falling behind by a quarter each). */
export const ripplePic = (yaw: number, i: number): SkPose => rippling({ x: 0, y: 0, yaw, turn: 0, high: 1 }, (i * 27) / 4, 12 + i);
export const RIPPLE_PICS = 4;
export const shortAt = (P: SkPose): number => skLimbs(P).short;

/** A move's pose set down in the world: his floor point at `h` as it began. */
export function setDown(P: SkPose, h: Home): SkPose {
  if (!h[0] && !h[1] && !h[2]) return P;
  const c = Math.cos(h[2] * D), s = Math.sin(h[2] * D);
  const [x, y] = placed(h, [P.x, P.y, 0]);
  const g = P.ground;
  return { ...P, x, y, yaw: P.yaw + h[2], feet: P.feet.map((q) => placed(h, q)), ground: g ? (X, Y) => g((X - h[0]) * c + (Y - h[1]) * s, -(X - h[0]) * s + (Y - h[1]) * c) : undefined, heap: P.heap?.map((q) => ({ ...q, c: placed(h, q.c) })), spray: P.spray?.map((q) => ({ ...q, c: placed(h, q.c) })) };
}
