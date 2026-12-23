// THE OSSUARY AMALGAMATION'S ENTRANCE (floor 4): THE HALL IS EMPTY, AND THEN IT STANDS UP. What is drawn for it alone, and seen in
// it alone (nothing of its fight reads this file; its fight's pictures are as they were).
//   THE POUR: the bones of the hall come over the floor to one spot and the heap climbs on itself, arms coming out of it that haul
//     up more (`pour`).
//   THE CROWN: its whole heap reared up on end to near twice the height it lies at in its fight, a great split of a maw wide open
//     high in its front, its six great arms and the dead's own flung open round it like a crown (`crown`).
//   Then it comes down on its arms as its fight has it (art/amalgam_action.ts, its own pictures).
// Its body is the fight's own (art/bosses3.ts amalgamBits: the same lumps, bones, skulls, maw, arms), its lumps and arms put
// elsewhere, so that one can go over into the other with nothing seen to change.
// The loose bones that pour: LOOSE, five kinds, each painted once at a few turns, thrown along ways laid out beforehand.
import { AM_KIT, OSS } from './bosses3';
import type { AmFrame, AmLimb } from './bosses3';
import { amalgamActionMob } from './amalgam_action';
import { eyesOf, faceAlong, paintBits, skull, sphere } from './new_mobs3';
import type { Bit, Mob, MobCanvas, Moment } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Canvas } from './mkit';
import { hash } from './kit';
import { FLAME } from './mkit';
import type { Painted } from './kit';

const K = AM_KIT;
const D = Math.PI / 180;
const TAU = Math.PI * 2;
const UPV: V3 = [0, 0, 1];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
type Put = (part: string, piece: string, shape: Bit['shape']) => void;

/** A shape of its heap: each of its eight lumps (forward, to its left, up; half-sizes; tipped back, degrees), in the fight's own order. */
export interface Shape {
  lumps: ReadonlyArray<{ at: V3; r: V3; back?: number }>;
}
/** STOOD UP: a wide foot of bones, a narrow waist, great shoulders its arms come out of, the maw in its breast, the crowd of skulls over it, its hump the crown of it. */
export const STOOD: Shape = {
  lumps: [
    { at: [-6, 0, 10], r: [56, 58, 15] }, // its foot
    { at: [-10, 0, 60], r: [35, 39, 58] }, // its trunk
    { at: [16, 0, 124], r: [33, 51, 42], back: 4 }, // its breast, the maw in it
    { at: [2, 0, 174], r: [25, 31, 24] }, // its top, leaning out over what stands before it
    { at: [-6, -46, 137], r: [25, 27, 25] }, // its right shoulder
    { at: [-6, 46, 137], r: [25, 27, 25] }, // its left
    { at: [-22, -24, 22], r: [32, 32, 24] }, // what it drags, drawn in under it
    { at: [-20, 26, 20], r: [30, 30, 22] },
  ],
};
/** HALF MADE: a steep heap still climbing on itself, no shoulders yet. */
export const HALF: Shape = {
  lumps: [
    { at: [0, 0, 9], r: [66, 72, 14] },
    { at: [-6, 6, 34], r: [44, 47, 36] },
    { at: [16, -12, 24], r: [36, 42, 25] },
    { at: [-12, 14, 74], r: [29, 28, 32] },
    { at: [4, -44, 20], r: [32, 28, 20] },
    { at: [2, 46, 26], r: [30, 28, 24] },
    { at: [-34, -14, 26], r: [34, 32, 28] },
    { at: [-46, 14, 10], r: [30, 28, 12] },
  ],
};

/** Its heap in a shape, turned `turn` degrees toward its left on the floor. */
export function frameOf(shape: Shape, m: Moment, turn: number, grown: number): AmFrame {
  const f0 = norm([m.s.chest[0][0], m.s.chest[0][1], 0], [1, 0, 0]);
  const a0 = turn * D;
  const f: V3 = [f0[0] * Math.cos(a0) - f0[1] * Math.sin(a0), f0[0] * Math.sin(a0) + f0[1] * Math.cos(a0), 0];
  const l: V3 = [-f[1], f[0], 0];
  const O: V3 = [m.s.pelvis[0], m.s.pelvis[1], 0];
  const at = (fw: number, lf: number, z: number): V3 => add(O, add(add(mul(f, fw), mul(l, lf)), [0, 0, z]));
  const tip = (v: V3, th: number): V3 => {
    const a = dot(v, f);
    return add(add(mul(f, a * Math.cos(th) - v[2] * Math.sin(th)), mul(l, dot(v, l))), [0, 0, a * Math.sin(th) + v[2] * Math.cos(th)]);
  };
  const lumps = shape.lumps.map((L, i) => {
    const th = (L.back ?? 0) * D;
    return { c: at(L.at[0], L.at[1], L.at[2] * grown), r: [L.r[0], L.r[1], L.r[2] * grown] as V3, seed: K.LUMPS[i].seed, ax: [tip(f, th), tip(l, th), tip(UPV, th)] as const, th };
  });
  const onLump = (i: number, deg: number, v: number, out = 1): V3 => {
    const L = lumps[i];
    const k = Math.sqrt(Math.max(0, 1 - v * v));
    return add(L.c, add(add(mul(L.ax[0], Math.cos(deg * D) * k * L.r[0] * out), mul(L.ax[1], Math.sin(deg * D) * k * L.r[1] * out)), mul(L.ax[2], v * L.r[2] * out)));
  };
  const normalOn = (i: number, p: V3): V3 => {
    const L = lumps[i];
    const d = sub(p, L.c);
    return norm(add(add(mul(L.ax[0], dot(d, L.ax[0]) / L.r[0] ** 2), mul(L.ax[1], dot(d, L.ax[1]) / L.r[1] ** 2)), mul(L.ax[2], dot(d, L.ax[2]) / L.r[2] ** 2)), UPV);
  };
  const inHeap = (p: V3): boolean =>
    lumps.some((L) => {
      const d = sub(p, L.c);
      return (dot(d, L.ax[0]) / L.r[0]) ** 2 + (dot(d, L.ax[1]) / L.r[1]) ** 2 + (dot(d, L.ax[2]) / L.r[2]) ** 2 <= 1;
    });
  return { O, f, l, heave: 1, lean: 0, apart: 0, lumps, at, onLump, normalOn, inHeap, rimOf: () => 0, tilt: (v, i) => tip(v, lumps[i].th), rear: 1 };
}

/** An arm of the crown: from which lump, round it, how far up; which way its hand is flung (degrees round from straight up, toward its left; and forward); its two bones; how thick. */
export interface Ray {
  name: string;
  li: number;
  deg: number;
  v: number;
  to: number;
  fwd: number;
  a: number;
  b: number;
  r: number;
}
export const CROWN: ReadonlyArray<Ray> = [
  { name: 'R3', li: 4, deg: -80, v: -0.35, to: -88, fwd: 0.35, a: 40, b: 46, r: 8.6 },
  { name: 'R2', li: 4, deg: -95, v: 0.4, to: -57, fwd: 0.2, a: 46, b: 54, r: 9.6 },
  { name: 'R1', li: 3, deg: -100, v: 0.2, to: -25, fwd: 0.15, a: 44, b: 54, r: 9.6 },
  { name: 'L1', li: 3, deg: 100, v: 0.2, to: 21, fwd: 0.15, a: 47, b: 57, r: 9.6 },
  { name: 'L2', li: 5, deg: 95, v: 0.4, to: 54, fwd: 0.2, a: 46, b: 54, r: 9.6 },
  { name: 'L3', li: 5, deg: 80, v: -0.35, to: 86, fwd: 0.35, a: 40, b: 46, r: 8.6 },
];
/** An arm flung out along its ray: its elbow bowed out and down, its claws curling in over what stands before it. */
export function rayArm(fr: AmFrame, R: Ray, open: number): AmLimb {
  const sh = fr.onLump(R.li, R.deg, R.v, 0.8);
  const a = R.to * D;
  const way = norm(add(add(mul(fr.l, Math.sin(a)), [0, 0, Math.cos(a)]), mul(fr.f, R.fwd)));
  const out = norm(add(mul(fr.l, Math.sign(R.to) * Math.cos(a)), [0, 0, -Math.abs(Math.sin(a))]));
  const { el, hand } = K.twoBone(sh, add(sh, mul(way, (R.a + R.b) * (0.62 + 0.33 * open))), R.a, R.b, out);
  return { name: R.name, sh, el, hand, r: R.r };
}
/** Between the great arms, the dead's own, thinner, reaching: the points of the crown between its rays. */
export const BETWEEN: ReadonlyArray<Ray> = [
  { name: 'b0', li: 3, deg: -40, v: 0.8, to: -9, fwd: 0.1, a: 30, b: 34, r: 3.8 },
  { name: 'b1', li: 3, deg: 40, v: 0.8, to: 5, fwd: 0.1, a: 24, b: 28, r: 3.4 },
  { name: 'b2', li: 4, deg: -120, v: 0.85, to: -41, fwd: 0, a: 32, b: 34, r: 3.8 },
  { name: 'b3', li: 5, deg: 120, v: 0.85, to: 38, fwd: 0, a: 32, b: 34, r: 3.8 },
  { name: 'b4', li: 4, deg: -90, v: 0.1, to: -73, fwd: 0.1, a: 33, b: 36, r: 3.6 },
  { name: 'b5', li: 5, deg: 90, v: 0.1, to: 70, fwd: 0.1, a: 33, b: 36, r: 3.6 },
];
/** ITS MAW, WIDE: a great ragged split across its breast (as its fight has it, turned some way to the eye), its lips long fangs, down its throat the fire: pink, and gold-white at the heart of it. */
export function mawBits(bits: Bit[], st: Stage, fr: AmFrame, t: number, o: { open: number; lit: number; small: number } = { open: 1, lit: 1, small: 1 }): void {
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  const B = fr.lumps[2];
  const cam = Math.atan2(dot(st.eye, fr.l), dot(st.eye, fr.f)) / D;
  const a = Math.max(-40, Math.min(40, cam * 0.6)) * D;
  const fa = norm(add(mul(fr.f, Math.cos(a)), mul(fr.l, Math.sin(a))));
  const la: V3 = [-fa[1], fa[0], 0];
  const ua = norm(add(UPV, mul(fa, -0.3)));
  const fo = norm(cross(la, ua));
  const out = 1 / Math.hypot(Math.cos(a) / B.r[0], Math.sin(a) / B.r[1]);
  const c = add(B.c, add(mul(fa, out * 0.88), [0, 0, -5]));
  // (no wider than the lump it is in: small, while that is)
  const fit = Math.min(1, B.r[1] / 51) * o.small;
  const wide = 43 * fit * (0.72 + 0.28 * o.open);
  const high = Math.max(2.5, 32 * fit * o.open);
  // (nothing of the heap lies across it: no bone, no skull before the fire)
  const over = (p: V3 | undefined): boolean => {
    if (!p) return false;
    const d = sub(p, c);
    return dot(d, fo) > -8 && Math.hypot(dot(d, la) / wide, dot(d, ua) / high) < 1.02;
  };
  const kept = bits.filter((x) => {
    const s = x.shape as unknown as { a?: V3; b?: V3; c?: V3 | string; p?: V3 };
    return x.part === 'heap' || !(over(s.a) || over(s.b) || over(Array.isArray(s.c) ? (s.c as V3) : undefined) || over(s.p));
  });
  bits.length = 0;
  for (const x of kept) bits.push(x);
  const lip = (x: number, s: number): number => high * Math.pow(Math.max(0, 1 - x * x), s > 0 ? 0.62 : 0.45) * (0.9 + 0.1 * Math.sin(x * 13 + s));
  put('maw', 'maw', {
    k: 'ball', c, ax: [mul(fo, 9 * fit), mul(la, wide), mul(ua, high)],
    skin: (u) => {
      if (u[0] < -0.2) return null;
      const z = u[2] * high;
      const e = lip(u[1], Math.sign(z)) - Math.abs(z);
      if (e < 0) return null;
      if (e < Math.min(3.2, high * 0.3)) return '#120d20';
      const n = 0.13 * Math.sin(u[1] * 19 + t * 9) + 0.1 * Math.sin(u[1] * 41 - t * 13);
      const h = Math.hypot(u[1] * 1.05, u[2] * 1.15 + 0.3) + n * (u[2] > 0 ? 1.6 : 0.6) + (1 - o.lit) * 0.9;
      if (h > 1.25) return '#120d20';
      return h < 0.27 ? FLAME[4] : h < 0.46 ? FLAME[3] : h < 0.68 ? FLAME[2] : h < 0.88 ? FLAME[1] : FLAME[0];
    },
  });
  for (const s of [1, -1]) {
    for (let i = 0; i <= 15; i++) {
      const x = ((i + 0.3 * hash(i, s + 5, 371)) / 15.3) * 1.9 - 0.95;
      const big = hash(i, s + 9, 371);
      const base = add(c, add(add(mul(la, x * wide), mul(ua, s * (lip(x, s) + 0.5))), mul(fo, (9 * Math.sqrt(Math.max(0, 1 - x * x)) + 0.5) * fit)));
      const L = (6 + 6 * big + (big > 0.65 ? 7 : 0)) * (1 - 0.45 * x * x) * fit * Math.min(1, 0.25 + 0.75 * o.open);
      put('teeth', 'maw', { k: 'rod', a: base, b: add(base, add(mul(ua, -s * L), add(mul(fo, 2.2), mul(la, (hash(i, s + 3, 371) - 0.5) * 3)))), ra: (big > 0.65 ? 2.7 : 2.0) * fit, rb: 0.3, ramp: OSS });
    }
  }
}
/** Long bones packed over the front of it, running up it as if still climbing: pale, so that it is seen in the dark. */
export function climbing(put: Put, fr: AmFrame, n: number, on: readonly number[], seed: number): void {
  for (let i = 0; i < n; i++) {
    const li = on[i % on.length];
    const p = fr.onLump(li, -125 + 250 * hash(i, 1, seed), -0.8 + 1.65 * hash(i, 2, seed), 1.0);
    if (p[2] < 3) continue;
    const nm = fr.normalOn(li, p);
    const side = norm(cross(UPV, nm), [0, 1, 0]);
    const way = norm(add(cross(nm, side), mul(side, (hash(i, 3, seed) - 0.5) * 2.2)));
    const L = 13 + 11 * hash(i, 4, seed);
    const a = add(p, mul(way, -L / 2));
    const b = add(add(p, mul(way, L / 2)), mul(nm, 1 + 2 * hash(i, 6, seed)));
    const r = 1.6 + 0.8 * hash(i, 5, seed);
    put('up', 'heap', { k: 'rod', a, b, ra: r, rb: r * 0.88, ramp: OSS });
    put('up', 'heap', { k: 'ball', c: a, ax: sphere(r * 1.55), skin: OSS });
    put('up', 'heap', { k: 'ball', c: b, ax: sphere(r * 1.5), skin: OSS });
  }
}
/** The bigger skulls on it, staring, the fire in them. */
export function starers(put: Put, st: Stage, fr: AmFrame, list: ReadonlyArray<readonly [number, number, number, number]>, t: number): void {
  list.forEach(([li, deg, v, r], i) => {
    const p = fr.onLump(li, deg, v, 0.98);
    const n = fr.normalOn(li, p);
    const look = faceAlong(norm(add(n, mul(st.eye, 0.5))), norm(add(UPV, mul(cross(UPV, n), (hash(i, 1, 391) - 0.5) * 0.9))));
    skull(st, put, `st${i}`, `st${i}`, add(p, mul(n, r * 0.2)), look, [r, r * 0.9, r * 0.92], OSS, eyesOf(st, look), 0.85 + 0.15 * Math.sin(t * 5 + i), i % 2 === 0, r);
  });
}

/** THE CLAWS OF A GREAT HAND flung open: five long fingers of three bones each, spread as wide as a hand goes, hooked in at their ends over what stands before it. */
export function greatHand(put: Put, part: string, arm: AmLimb, fr: AmFrame, open: number): void {
  const fd = norm(sub(arm.hand, arm.el));
  // (the palm turned forward, to what stands before it)
  const palm = norm(sub(fr.f, mul(fd, dot(fr.f, fd))));
  const side = cross(fd, palm);
  const r = arm.r * 0.3;
  const c = add(arm.hand, mul(fd, arm.r * 0.9));
  put(part, part, { k: 'ball', c, ax: [mul(fd, r * 3.4), mul(side, r * 3.2), mul(palm, r * 1.7)], skin: OSS, far: true });
  for (let i = 0; i < 5; i++) {
    const ang = (-58 + 29 * i + (i === 0 ? -22 : 0)) * (0.55 + 0.45 * open) * D;
    const way = add(mul(fd, Math.cos(ang)), mul(side, Math.sin(ang)));
    const L = arm.r * (i === 0 || i === 4 ? 1.05 : 1.35);
    const a = add(c, mul(way, r * 2.6));
    const b = add(a, mul(norm(add(way, mul(palm, 0.1))), L));
    const d = add(b, mul(norm(add(way, mul(palm, 0.55))), L * 0.85));
    const e = add(d, mul(norm(add(mul(way, 0.7), mul(palm, 1))), L * 0.7));
    put(part, part, { k: 'rod', a, b, ra: r * 0.95, rb: r * 0.8, ramp: OSS, far: true });
    put(part, part, { k: 'ball', c: b, ax: sphere(r * 1.15), skin: OSS, far: true });
    put(part, part, { k: 'rod', a: b, b: d, ra: r * 0.8, rb: r * 0.66, ramp: OSS, far: true });
    put(part, part, { k: 'ball', c: d, ax: sphere(r * 0.95), skin: OSS, far: true });
    put(part, part, { k: 'rod', a: d, b: e, ra: r * 0.66, rb: r * 0.2, ramp: OSS, far: true });
  }
}
/** (which lump, round it, how far up it, how big) */
export const STARERS: ReadonlyArray<readonly [number, number, number, number]> = [[2, -34, 0.72, 9], [2, -8, 0.8, 10], [2, 20, 0.76, 9.5], [2, 48, 0.62, 8], [2, -62, 0.55, 8], [3, -34, 0.0, 8], [3, 4, 0.2, 9.5], [3, 40, -0.05, 8], [3, -8, -0.55, 7], [4, -30, 0.35, 7.5], [5, 34, 0.3, 7.5], [4, -50, -0.4, 6.5], [5, 48, -0.45, 6.5], [1, -38, -0.1, 7.5], [1, 22, -0.25, 7], [1, -4, -0.5, 8], [0, -30, 0.7, 6.5], [0, 35, 0.7, 7]];
/** Its bits stood up, all its arms open round it (`open`, 0 drawn in to 1 flung wide). */
function crownBits(st: Stage, m: Moment, turn: number): Bit[] {
  const fr = frameOf(STOOD, m, turn, 1);
  const arms = CROWN.map((R) => rayArm(fr, R, 1));
  const bits = K.amalgamBits(st, { ...m, q: { ...m.q, draw: 1, pt: 1 }, ropes: { burn: [[1, 0, 0]] } }, { frame: fr, arms })
    .filter((b) => !(b.part === 'maw' || b.part === 'teeth' || b.part.startsWith('crowd') || b.part === 'drag' || b.part.startsWith('top') || b.part.startsWith('dead')));
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  for (const R of BETWEEN) {
    const a = rayArm(fr, R, 1);
    K.boneArm(put, `between${R.name}`, a.sh, a.el, a.hand, a.r, 1, OSS);
  }
  for (const a of arms) greatHand(put, `claw${a.name}`, a, fr, 1);
  climbing(put, fr, 250, [1, 2, 3, 2, 4, 5, 1, 0, 6, 7], 311);
    // (over its maw the crowd of the dead, and down its trunk)
  starers(put, st, fr, STARERS, m.t);
  footBits(put, st, fr, 60, 1);
  roots(put, fr, 1);
  mawBits(bits, st, fr, m.t);
  return bits;
}
/** ITS TRUNK, seen: great long bones run up it from its spread foot to under its breast, as roots run up a tree, pale, with the dead's skulls between (`k`, 0 to 1, how far up they have come). */
export function roots(put: Put, fr: AmFrame, k: number): void {
  if (k <= 0.02) return;
  for (let i = 0; i < 17; i++) {
    // (no two alike: some short, some long, leaning over one another, a gap where the dead look out)
    const a = (-120 + 240 * ((i + 1.5 * (hash(i, 1, 431) - 0.5)) / 16)) * D;
    const lean = (hash(i, 8, 431) - 0.5) * 0.9;
    const wide = 48 + 22 * hash(i, 2, 431);
    const knee = 38 + 9 * hash(i, 3, 431);
    const tall = 0.62 + 0.5 * hash(i, 9, 431);
    const p0 = fr.at(-8 + Math.cos(a) * wide, Math.sin(a) * wide * 1.04, 2 + 9 * hash(i, 4, 431));
    const p1 = fr.at(-9 + Math.cos(a + lean * 0.5) * knee, Math.sin(a + lean * 0.5) * knee, (24 + 24 * hash(i, 5, 431)) * tall);
    const p2 = fr.at(-7 + Math.cos(a + lean) * (knee - 1), Math.sin(a + lean) * (knee + 1), (62 + 28 * hash(i, 6, 431)) * tall);
    const r = 2.0 + 1.9 * hash(i, 7, 431);
    const part = `root${i % 6}`;
    const seg = (a0: V3, b0: V3, u: number, r0: number): void => {
      if (u <= 0) return;
      const b = add(a0, mul(sub(b0, a0), Math.min(1, u)));
      put(part, part, { k: 'rod', a: a0, b, ra: r0, rb: r0 * 0.85, ramp: OSS });
      for (const e of [a0, b]) put(part, part, { k: 'ball', c: e, ax: sphere(r0 * 1.45), skin: OSS });
    };
    seg(p0, p1, k * 2, r);
    seg(p1, p2, k * 2 - 1, r * 0.9);
  }
}
/** An armful of the dead in a hand, `k` of it. */
export function armful(put: Put, st: Stage, hand: V3, k: number): void {
  for (let i = 0; i < 9 * k; i++) longBone(put, `arm${i % 4}`, add(hand, [6 * (hash(i, 1, 377) - 0.5), 14 * (hash(i, 2, 377) - 0.5), 3 + 9 * hash(i, 3, 377)]), norm([hash(i, 4, 377) - 0.5, hash(i, 5, 377) - 0.5, 0.7 * (hash(i, 6, 377) - 0.4)]), 24, 1.9);
  if (k < 0.5) return;
  for (const [i, d] of ([[0, [6, -6, 14]], [1, [4, 9, 12]]] as const)) {
    const look = faceAlong(norm(add(st.eye, [0.3 - i, 0.4, 0])), norm([0.2 * i, 0.3, 1]));
    skull(st, put, `ak${i}`, `ak${i}`, add(hand, [...d]), look, [6.6, 5.9, 6.1], OSS, eyesOf(st, look), 0.8, true, 5);
  }
}
/** The loose bones and skulls lying round its foot. */
export function footBits(put: Put, st: Stage, fr: AmFrame, n: number, lit: number): void {
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, 331) * TAU;
    const d = 58 + 32 * hash(i, 2, 331);
    const p = fr.at(-4 + Math.cos(a) * d, Math.sin(a) * d, 1.6);
    if (i % 5 === 0) {
      const look = faceAlong(norm([Math.cos(i * 2.1), Math.sin(i * 2.1), 0.15]), UPV);
      skull(st, put, `ft${i}`, `ft${i}`, add(p, [0, 0, 2.4]), look, [4.2, 3.8, 3.9], OSS, eyesOf(st, look), i % 2 ? lit : 0, i % 3 === 0, 3);
    } else longBone(put, `ft${i % 7}`, p, norm([Math.cos(i * 1.7), Math.sin(i * 1.7), 0.08]), 11 + 6 * hash(i, 3, 331), 1.5);
  }
}
export function longBone(put: Put, part: string, c: V3, way: V3, L: number, r: number): void {
  const a = add(c, mul(way, -L / 2));
  const b = add(c, mul(way, L / 2));
  const sd = mul(norm(cross(way, UPV), [0, 1, 0]), r * 0.85);
  put(part, part, { k: 'rod', a, b, ra: r, rb: r * 0.9, ramp: OSS });
  for (const e of [a, b]) for (const s of [-1, 1]) put(part, part, { k: 'ball', c: add(e, mul(sd, s)), ax: sphere(r * 1.35), skin: OSS });
}

/** The arms that come out of the heap as it climbs: hauling, one flung up for more, two gripping the floor. */
const HAULERS: ReadonlyArray<{ name: string; li: number; deg: number; v: number; hand: V3; a: number; b: number; r: number; el: V3 }> = [
  { name: 'R1', li: 2, deg: -45, v: 0.35, hand: [62, -84, 0], a: 46, b: 52, r: 9.0, el: [0.2, -0.2, 1] },
  { name: 'L1', li: 5, deg: 55, v: 0.3, hand: [40, 118, 0], a: 46, b: 52, r: 9.0, el: [0.1, 0.1, 1] },
  { name: 'L2', li: 3, deg: 10, v: 0.8, hand: [36, 66, 136], a: 42, b: 50, r: 9.0, el: [-0.2, 0.3, 1] },
  { name: 'R2', li: 6, deg: -90, v: 0.5, hand: [-22, -122, 38], a: 42, b: 48, r: 8.4, el: [0, -0.2, 1] },
];
function pourBits(st: Stage, m: Moment, turn: number): Bit[] {
  const fr = frameOf(HALF, m, turn, 1);
  const arms: AmLimb[] = HAULERS.map((h) => {
    const sh = fr.onLump(h.li, h.deg, h.v, 0.8);
    const { el, hand } = K.twoBone(sh, fr.at(...h.hand), h.a, h.b, norm(add(add(mul(fr.f, h.el[0]), mul(fr.l, h.el[1])), [0, 0, h.el[2]])));
    return { name: h.name, sh, el, hand, r: h.r };
  });
  const bits = K.amalgamBits(st, { ...m, q: { ...m.q, draw: 0.1, pt: 1 }, ropes: { burn: [[0.8, 0, 0]] } }, { frame: fr, arms })
    // (no maw yet, and no crowd over it: it has not opened)
    .filter((b) => !(b.part === 'maw' || b.part === 'teeth' || b.part.startsWith('crowd') || b.part === 'drag' || b.part.startsWith('hang') || b.part.startsWith('top')));
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  climbing(put, fr, 170, [1, 2, 3, 4, 5, 1, 6, 3], 361);
  starers(put, st, fr, [[1, -30, 0.35, 8], [2, 15, 0.45, 8.5], [5, 20, 0.3, 7.5], [4, -30, 0.4, 7.5], [3, -20, 0.1, 7.5], [2, -40, 0.0, 7]], m.t);
  footBits(put, st, fr, 110, 1);
  // (what it has hauled up, an armful, about to go in at its top)
  {
    const a = arms[2];
    greatHand(put, 'clawL2', a, fr, 0.8);
    armful(put, st, a.hand, 1);
  }
  // (bones tumbling up over it, not yet of it)
  for (let i = 0; i < 46; i++) {
    const li = [1, 1, 2, 4, 5, 3, 6][i % 7];
    const p = fr.onLump(li, -100 + 200 * hash(i, 1, 351), -0.3 + 1.1 * hash(i, 2, 351), 1.06 + 0.12 * hash(i, 6, 351));
    longBone(put, `tm${i % 9}`, p, norm([hash(i, 3, 351) - 0.5, hash(i, 4, 351) - 0.5, hash(i, 5, 351) - 0.3]), 13 + 8 * hash(i, 7, 351), 1.7);
  }
  return bits;
}

/** A DRIFT OF BONES lying in the empty hall, before any of it moves: a low heap, dead: no fire in it, no light in its skulls. */
export function driftBits(st: Stage, m: Moment, k: 0 | 1, full = 1): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  const far: V3 = [0, 0, -400];
  const L = (at: V3, r: V3): { at: V3; r: V3 } => ({ at, r });
  const none = L(far, [1, 1, 1]);
  const fr = frameOf({ lumps: k === 0
    ? [L([0, 0, 2], [34, 44, 9]), L([-4, 8, 8], [22, 26, 16]), L([4, -20, 5], [20, 20, 12]), none, none, none, none, none]
    : [L([0, 0, 2], [28, 34, 8]), L([-2, -6, 7], [20, 22, 13]), none, none, none, none, none, none] }, m, 0, 1);
  // (run empty as the flood takes it, from its top down: `full`)
  const low = 0.25 + 0.75 * full;
  for (const lump of fr.lumps as unknown as ReadonlyArray<{ c: [number, number, number]; r: [number, number, number] }>) {
    lump.c[2] *= low;
    lump.r[2] *= low;
    for (const i of [0, 1] as const) lump.r[i] *= 0.6 + 0.4 * full;
  }
  if (full > 0.2) for (const lump of fr.lumps) if (lump.c[2] > -100) put('heap', 'heap', { k: 'ball', c: lump.c, ax: [mul(fr.f, lump.r[0]), mul(fr.l, lump.r[1]), [0, 0, lump.r[2]]], skin: K.massSkin(Math.max(lump.r[0], lump.r[1]) / 3.4, lump.seed + k, 0) });
  const on = k === 0 ? [0, 1, 2, 0, 1] : [0, 1, 0];
  for (let i = 0; i < (k === 0 ? 150 : 100) * full; i++) {
    const li = on[i % on.length];
    const sd = 401 + k;
    const p = fr.onLump(li, hash(i, 1, sd) * 360, 0.05 + 0.9 * hash(i, 2, sd), 1.02);
    const n = fr.normalOn(li, p);
    const way = norm(cross(n, norm([hash(i, 3, sd) - 0.5, hash(i, 4, sd) - 0.5, 0.2])));
    longBone(put, `d${i % 11}`, add(p, mul(n, 1)), way, 13 + 8 * hash(i, 5, sd), 1.5);
  }
  for (let i = 0; i < (k === 0 ? 15 : 10) * full; i++) {
    const li = on[i % on.length];
    const p = fr.onLump(li, hash(i, 1, 411 + k) * 360, 0.1 + 0.8 * hash(i, 2, 411 + k), 1.05);
    const n = fr.normalOn(li, p);
    const look = faceAlong(norm(add(add(n, mul(st.eye, 0.4)), [hash(i, 3, 411) - 0.5, hash(i, 4, 411) - 0.5, 0])), norm(add(UPV, mul(cross(UPV, n), hash(i, 5, 411) - 0.5))));
    const r = 5.4 + 1.4 * hash(i, 6, 411);
    skull(st, put, `ds${i}`, `ds${i}`, add(p, mul(n, r * 0.35)), look, [r, r * 0.9, r * 0.92], OSS, eyesOf(st, look), 0, i % 2 === 0, 3);
  }
  return bits;
}

export const RISE_CANVAS: MobCanvas = { w: 520, h: 480, ax: 260, ay: 390 };
/** IT, IN A PICTURE OF ITS ENTRANCE (its list `stand` alone is painted). `turn`: how far its front is turned, toward its left, from the way its fight faces. */
export function amalgamRiseMob(which: 'crown' | 'pour' | 'drift' | 'drift2', turn: number): Mob {
  const base = amalgamActionMob();
  return {
    ...base,
    id: `amalgam+${which}`,
    canvas: RISE_CANVAS,
    aura: { ...base.aura, x: RISE_CANVAS.ax, y: RISE_CANVAS.ay - 90, r: 150 },
    bits: (st, m) => (which === 'crown' ? crownBits(st, m, turn) : which === 'pour' ? pourBits(st, m, turn) : driftBits(st, m, which === 'drift' ? 0 : 1)),
  };
}

// ---------------------------------------------------------------------------------------------
// THE LOOSE BONES, each kind painted once at LOOSE_TURNS turns of its tumble; its middle on the anchor.
export const LOOSE_KINDS = ['skull', 'long', 'ribs', 'pelvis', 'hand'] as const;
export type LooseKind = (typeof LOOSE_KINDS)[number];
export const LOOSE_TURNS = 8;
export const LOOSE_CANVAS: Canvas = { w: 56, h: 56, ax: 28, ay: 28 };
export function loosePainted(kind: LooseKind, turn: number, view: 'front' | 'frontL', rim: string | null, eyes = 0, big = 1): Painted {
  const C = LOOSE_CANVAS;
  const st = stage(view, C.ax, C.ay, C);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  const w = (turn / LOOSE_TURNS) * TAU;
  const e = st.eye;
  const s0 = norm(cross(UPV, e));
  const u0 = norm(cross(e, s0));
  /** Ways across the screen, turned by its tumble; and toward the eye. */
  const A = norm(add(mul(s0, Math.cos(w)), mul(u0, Math.sin(w))));
  const B = norm(add(mul(s0, -Math.sin(w)), mul(u0, Math.cos(w))));
  if (kind === 'skull') {
    const look = faceAlong(norm(add(e, mul(s0, 0.35))), B);
    skull(st, put, 'k', 'k', [0, 0, 0], look, [6.4 * big, 5.7 * big, 5.9 * big], OSS, eyesOf(st, look), eyes, true, 6);
  } else if (kind === 'long') longBone(put, 'k', [0, 0, 0], norm(add(A, mul(e, 0.25))), 20, 1.9);
  else if (kind === 'ribs') {
    for (let k = 0; k < 5; k++) {
      let last: V3 | null = null;
      for (let j = 0; j <= 8; j++) {
        const a = (j / 8) * Math.PI * 1.25 - 0.4;
        const size = 7.4 - Math.abs(k - 2) * 0.7;
        const p = add(add(mul(A, (k - 2) * 3.5), mul(B, Math.cos(a) * size)), mul(e, Math.sin(a) * 7));
        if (last) put('k', 'k', { k: 'rod', a: last, b: p, ra: 1.1, rb: 1.05, ramp: OSS });
        last = p;
      }
    }
    put('k', 'k', { k: 'rod', a: add(mul(A, -9), mul(B, 7)), b: add(mul(A, 9), mul(B, 7)), ra: 1.7, rb: 1.5, ramp: OSS });
  } else if (kind === 'pelvis') {
    for (const s of [-1, 1]) {
      put('k', 'k', { k: 'ball', c: add(mul(A, s * 4.8), mul(B, 1.9)), ax: [mul(norm(add(A, mul(B, s * 0.5))), 4.4), mul(norm(add(B, mul(A, -s * 0.5))), 5.6), mul(e, 1.6)], skin: OSS });
      put('k', 'k', { k: 'rod', a: add(mul(A, s * 4.6), mul(B, -2)), b: add(mul(A, s * 1.2), mul(B, -6)), ra: 1.6, rb: 1.3, ramp: OSS });
    }
    put('k', 'k', { k: 'ball', c: mul(B, 1), ax: [mul(A, 2.6), mul(B, 4.2), mul(e, 2.4)], skin: OSS });
  } else {
    K.boneArm(put, 'k', add(mul(A, -15), [0, 0, 30]), add(mul(A, -7), [0, 0, 30]), add(mul(A, 1), [0, 0, 30]), 2.2, 1, OSS);
    for (const b of bits) {
      const sh = b.shape as unknown as Record<string, V3>;
      for (const k of ['a', 'b', 'c']) if (Array.isArray(sh[k])) sh[k] = sub(sh[k], [0, 0, 30]);
    }
  }
  const lights = paintBits(st, bits, [0, 0, 0]);
  return { px: st.whole(rim), lights };
}

/** A drift at one of its fullnesses, on its own canvas. */
export const DRIFT_CANVAS: Canvas = { w: 200, h: 140, ax: 100, ay: 96 };
export const DRIFT_STAGES = [1, 0.8, 0.6, 0.4, 0.22, 0.08] as const;
export function driftPainted(k: 0 | 1, full: number): Painted {
  const st = stage('front', DRIFT_CANVAS.ax, DRIFT_CANVAS.ay, DRIFT_CANVAS);
  const lights = paintBits(st, driftBits(st, { s: { chest: [[1, 0, 0]], pelvis: [0, 0, 0] } } as unknown as Moment, k, full), [0, 0, 0]);
  return { px: st.whole(null), lights };
}

/** THE FLOOD: a roller of the dead going along the floor, bones and skulls climbing over one another in it, round and round: the head of a stream (high, skulls to the front of it) or a length of its body. WAVE_TURNS pictures round; it goes any way. */
export const WAVE_TURNS = 8;
export const WAVE_CANVAS: Canvas = { w: 130, h: 104, ax: 65, ay: 70 };
export function wavePainted(head: boolean, turn: number): Painted {
  const C = WAVE_CANVAS;
  const st = stage('front', C.ax, C.ay, C);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  const w = (turn / WAVE_TURNS) * TAU;
  const n = head ? 46 : 26;
  const wide = head ? 25 : 21;
  const high = head ? 24 : 12;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, 601) * TAU;
    const d = Math.sqrt(hash(i, 2, 601));
    // (each goes over the top of it and down its front in its own time)
    const ph = w + hash(i, 3, 601) * TAU;
    const x = Math.cos(a) * d * wide + 7 * Math.cos(ph);
    const y = Math.sin(a) * d * wide + 7 * Math.sin(ph * 1 + i);
    const z = 2.5 + (1 - d * d * 0.8) * high * (0.55 + 0.45 * Math.sin(ph)) + (i % 7 === 0 ? 7 * Math.max(0, Math.sin(ph)) : 0);
    if (i % (head ? 5 : 8) === 0) {
      const look = faceAlong(norm(add(st.eye, [0.7 * Math.sin(ph), 0.7 * Math.cos(ph), 0.2])), norm([Math.sin(ph) * 0.8, Math.cos(ph) * 0.5, 1]));
      const r = 5.6;
      skull(st, put, `w${i}`, `w${i}`, [x, y, z + 3], look, [r, r * 0.9, r * 0.92], OSS, eyesOf(st, look), 0, i % 2 === 0, 3);
    } else longBone(put, `w${i}`, [x, y, z], norm([Math.cos(ph + i), Math.sin(ph + i), 0.7 * Math.sin(ph * 1 + 1)]), 15 + 9 * hash(i, 4, 601), 1.7);
  }
  const lights = paintBits(st, bits, [0, 0, 0]);
  return { px: st.whole(null), lights };
}

// ---------------------------------------------------------------------------------------------
// THE SKULL that comes to his feet: rolling, rocking, lit, turned to look up at him, snatched back.
export const SKULL_CANVAS: Canvas = { w: 60, h: 60, ax: 30, ay: 40 };
export const SKULL_R = 7.7;
/** (the way it rolls, in the space of the front it is painted from: from where the thing will stand to the hero) */
const rollWay = (side: number): V3 => [Math.cos(20 * D), side * Math.sin(20 * D), 0];
/** `over`: how far it has rolled past where it lies, degrees; `look`: how far it has turned to look up at him; `eyes`: how lit. */
export function rolledSkull(view: 'front' | 'frontL', over: number, look: number, eyes: number): Painted {
  const C = SKULL_CANVAS;
  const st = stage(view, C.ax, C.ay, C);
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => { bits.push({ part, piece, shape }); };
  const d = rollWay(view === 'front' ? 1 : -1);
  const axis = norm(cross(UPV, d));
  const th = over * D;
  const spin = (v: V3): V3 => add(add(mul(v, Math.cos(th)), mul(cross(axis, v), Math.sin(th))), mul(axis, dot(axis, v) * (1 - Math.cos(th))));
  const eh = norm([st.eye[0], st.eye[1], 0]);
  const side = norm(cross(UPV, eh));
  // (lying: on its cheek, its face half to the eye, looking at nothing; then up at him)
  const f0 = norm(add(add(mul(eh, 1), mul(side, -0.12)), [0, 0, 0.12]));
  const u0 = norm(add(mul(side, 0.9), [0, 0, 0.5]));
  const f1 = norm(add(add(mul(d, 0.8), mul(eh, 0.6)), [0, 0, 0.62]));
  const mixv = (a: V3, b: V3, k: number): V3 => norm(add(mul(a, 1 - k), mul(b, k)));
  const r = SKULL_R;
  // (its eyes alight, its bone goes into their shade: they are the brightest thing in the hall)
  const bone = eyes > 0.5 ? K.DEEP_OSS : OSS;
  const face = faceAlong(spin(mixv(f0, f1, look)), spin(mixv(u0, norm([0.02, 0, 1]), look)));
  // (carried a little higher as its jaw comes under it, so that no part of it is in the floor)
  const under = Math.max(0, -(face[0][2] * 0.5 - face[2][2] * 1.05) - 0.72);
  const c: V3 = [0, 0, r * (0.95 + under)];
  const mid = eyesOf(st, face);
  skull(st, put, 'k', 'k', c, face, [r, r * 0.88, r * 0.9], bone, mid, 0, false, 3);
  // (NOT A BALL: its cheeks, and under them its jaw, long and narrow, the teeth clenched in it; turned to the eye with its face)
  {
    const a = mid * D;
    const f = add(mul(face[0], Math.cos(a)), mul(face[1], Math.sin(a)));
    const l = add(mul(face[1], Math.cos(a)), mul(face[0], -Math.sin(a)));
    const u = face[2];
    const on = (x: number, y: number, z: number): V3 => add(c, add(add(mul(f, x * r), mul(l, y * r)), mul(u, z * r)));
    for (const s of [-1, 1]) put('k', 'k', { k: 'ball', c: on(0.62, s * 0.5, -0.36), ax: sphere(r * 0.2), skin: bone });
    put('k', 'k', { k: 'ball', c: on(0.5, 0, -0.62), ax: [mul(f, r * 0.42), mul(l, r * 0.44), mul(u, r * 0.34)], skin: bone });
    put('k', 'k', { k: 'ball', c: on(0.52, 0, -1.02), ax: [mul(f, r * 0.42), mul(l, r * 0.46), mul(u, r * 0.26)], skin: bone });
    put('k', 'k', { k: 'rod', a: on(0.88, -0.36, -0.82), b: on(0.88, 0.36, -0.82), ra: r * 0.1, rb: r * 0.1, ramp: ['#0e0c24', '#0e0c24', '#0e0c24', '#0e0c24', '#0e0c24'] });
    for (let i = 0; i < 4; i++) put('k', 'k', { k: 'rod', a: on(0.95, -0.27 + 0.18 * i, -0.7), b: on(0.95, -0.27 + 0.18 * i, -0.94), ra: r * 0.055, rb: r * 0.05, ramp: bone });
  }
  if (eyes > 0.02) {
    for (const s of [-1, 1]) {
      const a = (mid + s * 29) * D;
      const p = norm([Math.cos(a) * Math.cos(0.3), Math.sin(a) * Math.cos(0.3), Math.sin(0.3)]);
      const w = add(add(mul(face[0], p[0]), mul(face[1], p[1])), mul(face[2], p[2]));
      if (dot(w, st.eye) < 0.12) continue;
      const at = add(c, mul(w, r * 0.86));
      put('k', 'k', { k: 'ball', c: at, ax: sphere(1.3 + 1.3 * eyes), skin: () => (eyes > 0.5 ? FLAME[2] : FLAME[1]) });
      if (eyes > 0.6) put('k', 'k', { k: 'ball', c: add(at, mul(st.eye, 1.4)), ax: sphere(1.25 * eyes), skin: () => FLAME[4] });
      put('k', 'k', { k: 'glow', p: at, c: '#ff4f8a', r: 8 * eyes, a: 0.5 * eyes });
    }
    put('k', 'k', { k: 'glow', p: c, c: '#ff3a78', r: 26 * eyes, a: 0.3 * eyes });
  }
  const lights = paintBits(st, bits, [0, 0, 0]);
  return { px: st.whole(null), lights };
}
