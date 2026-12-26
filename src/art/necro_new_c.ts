// THE NECROMANCER, DESIGNED NEW, C: THE DEAD HOLD HER CROWN. She as a solid of flat pieces under one light (art/anew_solid.ts), standing.
// Not in the game. The pictures: tools/necro_new_c_look.ts, docs/audit/2026-12-25/necromancer-new/C.
// WHO SHE IS: a tall, cold, upright queen in burial cloth. Out of the black hollow of her fallen hood two great arms of bone reach up behind her neck, and
// their hands hold her crown, or are it: of each three fingers stand up as its points, the thumb lies on her brow as its band, and the little fingers are hooked
// into each other behind her head; between them burns the one small cold flame of the dead, and lights the bones from within. Her cloak is black without and pale linen
// within, closed over her breast by a finger bone; two fingers of her right hand lie on it. In her left she holds the scythe planted before her.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { FRIEND_RIM } from './hero3_knight';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { WU_SPIN, turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const pol = (az: number, r: number, z: number, x0 = 0): V3 => [x0 + Math.cos(az * D) * r, Math.sin(az * D) * r, z];
const FWD: V3 = [1, 0, 0], LEFT: V3 = [0, 1, 0], UP: V3 = [0, 0, 1];

export const NC_CANVAS = { w: 260, h: 220, ax: 110, ay: 176 };

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ------------------------------------------------------------------------------------
/** The cloak without: black cloth, a cold hard light on the backs of its folds. */
const BLACK = ramp7('#05040f', '#0e0c24', '#1d1c42', '#353870', '#6a74ac', '#aab4dc', '#eef2ff');
/** ... within: old linen, ivory in the light, lilac in the shade. */
const LINEN = ramp7('#22143c', '#46305e', '#77648e', '#ac9cb6', '#d8cbd0', '#f2e9dd', '#fffaf0');
/** Her gown: dark wine. */
const GOWN = ramp7('#0c0616', '#1e0a24', '#380f32', '#5a1a40', '#823250', '#b4666e', '#e8bcb2');
const BONE = ramp7('#1c1034', '#3f2c52', '#74597a', '#ad9292', '#dcc8ae', '#f7ecd2', '#fffef4');
const SKIN = ramp7('#2c1a48', '#5c4676', '#9882aa', '#cdbbd0', '#ecdfe8', '#fbf5f8', '#ffffff');
const HAIR = ramp7('#05051a', '#0a0c26', '#11143a', '#1c2456', '#2f3e7c', '#5468a6', '#a4b6e0');
const WOOD = ramp7('#0a0616', '#170d24', '#24122b', '#43273e', '#6a434c', '#a27a6c', '#dcc0a0');
const STEEL = ramp7('#0b1026', '#1e2846', '#3a4a70', '#6379a0', '#9cb2cc', '#d8e6f2', '#ffffff');
/** The friend's light. */
const CYAN = ramp7('#063048', '#0c5a74', '#1490a8', '#22d0e0', '#7cf4f0', '#d4fffa', '#ffffff');
const LIPS = ramp7('#260a26', '#401032', '#5e1a44', '#7e2c54', '#9c4668', '#bc7086', '#dca4b0');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0a0820'));

interface Mats { cloak: number; lining: number; hollow: number; gown: number; bone: number; fold: number; clasp: number; skin: number; face: number; throat: number; hair: number; wood: number; steel: number; edge: number; flame: number; iris: number; ink: number; lips: number; tint: number; band: number }
function mats(b: Solid7): Mats {
  return {
    cloak: b.stuff({ ramp: BLACK, gain: 1.7, lift: -0.16, steps: [0, 0, 1, 2, 3, 4, 5], whole: 9, takes: 0.5 }),
    lining: b.stuff({ ramp: LINEN, gain: 1.5, lift: 0.2, steps: [2, 2, 3, 3, 4, 5, 5], whole: 8, seam: 1.0, takes: 0.8 }),
    hollow: b.stuff({ ramp: LINEN, gain: 1.0, lift: -0.3, steps: [0, 0, 0, 1, 1, 2, 2], whole: 6, takes: 0.2 }),
    gown: b.stuff({ ramp: GOWN, gain: 1.5, lift: -0.02, steps: [1, 2, 2, 3, 3, 4, 4], whole: 7, seam: 1.2, takes: 0.5 }),
    bone: b.stuff({ ramp: BONE, gain: 1.45, lift: -0.03, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, takes: 0.9, glows: true, paint: (u, _v, t) => (u < 0.2 ? -Math.max(0, t - 2) : 0) }),
    band: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], whole: 4, takes: 0.3, glows: true }),
    fold: b.stuff({ ramp: BONE, gain: 1.2, lift: -0.26, steps: [1, 1, 2, 2, 3, 3, 4], whole: 3, takes: 0, glows: true }),
    clasp: b.stuff({ ramp: BONE, gain: 1.45, lift: 0.06, steps: [2, 2, 3, 3, 4, 5, 6], whole: 3, seam: 0.8, takes: 0 }),
    skin: b.stuff({ ramp: SKIN, gain: 1.3, lift: 0.12, steps: [1, 2, 2, 3, 4, 5, 5], least: 1, whole: 3, seam: 0.8, takes: 0.4 }),
    face: b.stuff({ ramp: SKIN, gain: 1.0, lift: 0.32, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.1 }),
    throat: b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.12, steps: [2, 2, 2, 3, 3, 4, 4], least: 2, whole: 4, takes: 0.2 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.6, lift: -0.08, steps: [0, 1, 1, 2, 3, 4, 5], whole: 5, takes: 0.4 }),
    wood: b.stuff({ ramp: WOOD, gain: 1.6, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], whole: 4, bold: 1.2, takes: 0.6 }),
    steel: b.stuff({ ramp: STEEL, gain: 1.5, lift: 0.1, steps: [1, 2, 3, 3, 4, 5, 6], whole: 5, bold: 1.2, takes: 0.3 }),
    edge: b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.8, paint: (_u, _v, t) => (t >= 4 ? 5 : 3) - t }),
    flame: b.stuff({ ramp: CYAN, takes: 0, glows: true, paint: (u, _v, t) => (u < 0.34 ? 5 : u < 0.7 ? 4 : 3) - t }),
    iris: b.stuff({ ramp: CYAN, takes: 0 }),
    ink: b.stuff({ ramp: INK, takes: 0 }),
    lips: b.stuff({ ramp: LIPS, takes: 0 }),
    tint: b.stuff({ ramp: SKIN, takes: 0 }),
  };
}

export interface Look { flame: number; little: number }
export const LOOKS: Record<string, Look> = { c: { flame: 1, little: 1 }, three: { flame: 1, little: 0 }, dark: { flame: 0, little: 1 } };

/** Her joints as she stands (for the skeleton she will move on): both arms of the same two bones, the elbow where those lengths put it. */
const ARM = 14, SH = { L: [0, 6.8, 50.4] as V3, R: [0, -6.4, 50.2] as V3 }, HAND = { L: [24.6, 8.4, 49] as V3, R: [7.8, -1.8, 47.4] as V3 };
export const STAND = {
  neck: [-0.6, 0, 53.6] as V3, head: [0.7, 0, 67.2] as V3, brow: 70, arm: ARM,
  shoulderL: SH.L, elbowL: reach(SH.L, HAND.L, ARM, ARM, [-0.2, 0.5, -1]).mid, handL: HAND.L,
  shoulderR: SH.R, elbowR: reach(SH.R, HAND.R, ARM, ARM, [-0.7, -0.6, -0.65]).mid, handR: HAND.R,
  scythe: [HAND.L[0], HAND.L[1], 0] as V3,
};

/** Where the light comes from, in her own space, for one who looks from `eye` (the same light as anew_solid's). */
const lightOf = (eye: V3): V3 => { const to = norm([eye[0], eye[1], 0]), right = cross(UP, to); return norm(add(mul(right, -0.6), add(mul(to, 0.42), mul(UP, 0.68)))); };
/** A BONE, or any long thing, along `pts` with its half-widths: two flat sides to whoever looks, one to the light and one from it, `edge` where they meet (-1 the
 * lit edge, 1 the dark one). `flat`: how thick it is from front to back beside its width. */
function rod(b: Solid7, name: string, m: number, pts: readonly { p: V3; r: number }[], eye: V3, edge = 0.2, flat = 0.9): void {
  const L = lightOf(eye);
  const rings = pts.map((q, i) => {
    const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)].p, pts[Math.max(0, i - 1)].p)), e = sq(eye, t), c = cross(t, e), s = dot(c, L) > 0 ? mul(c, -1) : c;
    return [at3(q.p, s, -q.r), at3(q.p, s, q.r * edge, e, q.r * flat), at3(q.p, s, q.r), at3(q.p, e, -q.r * flat)];
  });
  b.loft(name, m, rings, { cap: [true, true] });
}
/** One bone of a finger: thick at both ends, slimmer between. */
function bone(b: Solid7, name: string, m: number, a: V3, c: V3, r0: number, rm: number, r1: number, eye: V3): void {
  const e = Math.min(0.24, 1.15 / len(sub(c, a))), at = (k: number, r: number): { p: V3; r: number } => ({ p: lerp3(a, c, k), r });
  rod(b, name, m, [at(0, r0 * 0.8), at(e, r0), at(e + 0.16, rm), at(0.72, rm), at(0.9, r1), at(1, r1 * 0.8)], eye);
}

/** THE HANDS OF THE DEAD. Each finger that stands: its way round her head at the knuckle and at the tip (degrees from her brow), how far it bows out, where
 * its tip is, how long it is. The two hands are a little different, so that from every side the points stand apart. */
const T = 2.1, KN = 78.6;
const FINGERS: Readonly<Record<'L' | 'R', readonly { az0: number; az1: number; out: number; tip: number; long: number }[]>> = {
  L: [{ az0: 40, az1: 30, out: 10.6, tip: 9.0, long: 13.2 }, { az0: 90, az1: 91, out: 11.4, tip: 9.4, long: 16.2 }, { az0: 142, az1: 150, out: 10.6, tip: 8.6, long: 14.8 }],
  R: [{ az0: 42, az1: 33, out: 10.6, tip: 9.0, long: 13.8 }, { az0: 92, az1: 93, out: 11.4, tip: 9.4, long: 15.6 }, { az0: 144, az1: 152, out: 10.6, tip: 8.6, long: 14.2 }],
};
function crown(b: Solid7, m: Mats, look: Look, eye: V3): void {
  const X0 = -0.3, R0 = 7.4;
  for (const S of [1, -1]) {
    const w = S > 0 ? 'L' : 'R', P = (az: number, r: number, z: number): V3 => pol(S * az, r, z, X0), F = FINGERS[w];
    // one great forearm out of the hollow of the hood
    const wr: V3 = [-6.8, S * 3.4, 67];
    rod(b, `${w}arm`, m.bone, [{ p: [-7.6, S * 3.7, 49], r: 2.2 }, { p: [-7.1, S * 3.4, 56], r: 1.85 }, { p: [-6.8, S * 3.3, 62.6], r: 2.2 }, { p: [-6.7, S * 3.3, 65.4], r: 2.45 }], eye);
    // the bones of its back fan from the wrist round her head, one to each finger
    F.forEach((f, i) => {
      const kn = P(f.az0, R0 + 0.3, KN), q = add(wr, [0.2, S * (1.7 - i * 1.7), -0.4 + (i === 2 ? 0.8 : 0)]);
      const mid = P(mixn(Math.abs(Math.atan2(q[1] * S, q[0] - X0) / D), f.az0, 0.5), 8.0, mixn(q[2], KN, 0.46));
      rod(b, `${w}m${i}`, m.bone, [{ p: q, r: 1.7 }, { p: mid, r: 2.0 }, { p: lerp3(mid, kn, 0.7), r: 2.05 }, { p: kn, r: 2.2 }], eye);
      const p1 = P(mixn(f.az0, f.az1, 0.5), mixn(R0, f.out, 0.8), KN + f.long * 0.47), p2 = P(mixn(f.az0, f.az1, 0.8), f.out, KN + f.long * 0.78), p3 = P(f.az1, f.tip, KN + f.long);
      bone(b, `${w}f${i}a`, m.bone, kn, p1, T * 1.16, T * 0.98, T * 1.06, eye);
      bone(b, `${w}f${i}b`, m.bone, p1, p2, T * 1.08, T * 0.96, T * 1.02, eye);
      bone(b, `${w}f${i}c`, m.bone, p2, p3, T * 1.02, T * 0.92, T * 0.72, eye);
    });
    // the little finger: folded low behind her head, hooked into the other's, in the shade of the hand
    if (look.little) rod(b, `${w}l`, m.fold, [{ p: add(wr, [-0.6, -S * 1.3, 0.6]), r: 1.4 }, { p: [-8.6, S * 1.1, 69.6 + S * 0.5], r: 1.6 }, { p: [-8.4, -S * 1.2, 70.4 + S * 1.0], r: 1.3 }], eye);
    // the thumb: over her ear and laid on her brow
    const t0 = P(116, 6.9, 72.4), t1 = P(82, 7.0, 75.0), t2 = P(38, 6.7, 75.8), t3 = P(2, 6.5, 76.8);
    rod(b, `${w}t1`, m.band, [{ p: t0, r: 1.6 }, { p: t1, r: 1.9 }, { p: lerp3(t1, t2, 0.5), r: 1.75 }, { p: t2, r: 2.0 }], eye, 0.3);
    rod(b, `${w}t2`, m.band, [{ p: t2, r: 2.0 }, { p: lerp3(t2, t3, 0.5), r: 1.8 }, { p: t3, r: 1.2 }], eye, 0.3);
  }
  if (look.flame) {
    b.loft('flame', m.flame, along([{ p: [-0.6, 0, 77.4], x: 1.2, y: 1.2 }, { p: [-0.8, 0.1, 81], x: 2.8, y: 2.8 }, { p: [-0.4, 0.4, 84.6], x: 2.1, y: 2.1 }, { p: [0.2, -0.2, 91], x: 0.3, y: 0.3 }], FWD, 6, 30), { cap: [true, true] });
    b.glows.push({ a: [-0.6, 0, 79], b: [-0.3, 0, 87], r: 8, k: 1.0 });
  }
}

/**
 * THE CLOAK, column by column from the edge of its right front round her back to the edge of the left one: which way each goes (degrees from her front, to her
 * left) at her shoulders, at her elbows and on the floor; how far from her it stands on the floor; how deep it is sunk behind its neighbours, and from which
 * height down. What lies between a column and the next is a fold's BACK (narrow: the hard light), its flank, or the HOLLOW between two (black).
 */
interface Col { a: readonly [number, number, number]; r: number; deep?: number; from?: number; next: 'back' | 'dim' | 'flank' | 'hollow'; /** How much further (or less far) its hem goes than its cloth. */ torn?: number; /** How long it keeps the way it has at her shoulders, going down (1: evenly). */ hold?: number }
const COLS: readonly Col[] = [
  { a: [-44, -52, -63], r: 14.6, next: 'dim' }, { a: [-50, -58, -68], r: 15.8, next: 'flank' }, { a: [-80, -84, -84], r: 17.2, next: 'dim' }, { a: [-89, -92, -92], r: 18, next: 'hollow' },
  { a: [-102, -104, -102], r: 16.4, deep: 4, from: 32, next: 'hollow' }, { a: [-118, -118, -112], r: 22, next: 'back', torn: 1.5 }, { a: [-127, -127, -120], r: 23.6, next: 'flank', torn: -1 },
  { a: [-146, -146, -141], r: 24, deep: 6, from: 42, next: 'hollow' }, { a: [-159, -157, -152], r: 33, next: 'back' }, { a: [-168, -166, -160], r: 37, next: 'flank', torn: 3 }, { a: [-180, -178, -169], r: 39, next: 'hollow', torn: -2 },
  { a: [-190, -190, -180], r: 37, deep: 6, from: 40, next: 'hollow', torn: 1.5 }, { a: [-200, -202, -188], r: 42, next: 'back', torn: 2.5 }, { a: [-210, -212, -198], r: 40, next: 'flank', torn: -2 }, { a: [-226, -226, -219], r: 32, next: 'hollow' },
  { a: [-238, -238, -236], r: 23, deep: 6, from: 36, next: 'hollow' }, { a: [-250, -245, -250], r: 21.5, next: 'back' }, { a: [-260, -253, -259], r: 20.8, next: 'flank' }, { a: [-284, -264, -275], r: 21.5, next: 'flank', hold: 0.35 },
  { a: [-314, -275, -299], r: 25.5, next: 'flank', hold: 0.3 },
];
const LEVELS = [51.8, 48.5, 44.5, 38, 26, 14, 5.5, 1.4] as const;
/** Where a column of it is, at a height, `out` lengths off its cloth. */
function fallOf(c: Col, z: number, out = 0): V3 {
  if (z > 52) {
    // (its upper end: over her shoulders to the neck)
    const k = clamp((z - 53.9) / 1.5), cs = Math.cos(c.a[0] * D), sn = Math.sin(c.a[0] * D);
    return [mixn(-1.2, -1.8, k) + cs * (mixn(5.8, 4.6, k) + out), sn * (mixn(7.4, 5.2, k) + out), z - mixn(0.6, 1.2, k) * Math.max(0, cs) ** 1.2];
  }
  const k = clamp(1 - z / 47), t = k ** mixn(1.35, 2.7, clamp((c.r - 17) / 26));
  const az = (z > 39 ? mixn(c.a[1], c.a[0], clamp((z - 39) / 13) ** (c.hold ?? 1)) : mixn(c.a[1], c.a[2], clamp((39 - z) / 39) ** 0.8)) * D, cs = Math.cos(az), sn = Math.sin(az);
  // (over both her arms, as far as they are under it, it stands a little wider)
  const sx = 7.0 + 2.8 * clamp((52 - z) / 26), sy = 9.4 + (sn < 0 ? 3.4 * clamp((52 - z) / 8) : 3.0 * clamp((53 - z) / 4) - 1.4 * clamp((46 - z) / 8)), body = 1 / Math.hypot(cs / sx, sn / sy);
  const sink = (c.deep ?? 0) * clamp(((c.from ?? 50) - z) / 26) ** 0.8, R = mixn(body, c.r, t) - sink * 0.9 + out + (z < 3 ? c.torn ?? 0 : 0);
  return [-1 + cs * R, sn * R, z];
}
const HEIGHTS = [55.4, 53.9, ...LEVELS] as const;
function cloak(b: Solid7, m: Mats, eye: V3): void {
  const LIT = { back: 0.05, dim: -0.1, flank: -0.23, hollow: -0.26 } as const, IN = { back: -0.08, dim: -0.04, flank: 0, hollow: 0.04 } as const, N = COLS.length;
  b.loft('cloak', m.cloak, HEIGHTS.map((z) => COLS.map((c) => fallOf(c, z))), { open: true, dk: (i, j) => (i < 1 ? 0 : i < 4 && COLS[j].next !== 'back' ? -0.2 : LIT[COLS[j].next]) });
  b.loft('lining', m.lining, HEIGHTS.map((z) => COLS.map((c) => fallOf(c, z, -0.7))), { open: true, dk: (i, j) => (j === N - 2 && i > 4 ? 0.2 : IN[COLS[j].next]) });
  // its two front edges, turned back over it with the lining out: they lie on its own planes
  const off = (p: V3, o: number): V3 => at3(p, norm([p[0] + 1, p[1], 0]), o);
  b.loft('lining', m.lining, HEIGHTS.map((z) => { const [p, q, r] = COLS.slice(0, 3).map((c) => fallOf(c, z)); return [off(lerp3(q, r, 0.5), 0.06), off(q, 0.06), off(p, 0.06), off(p, -0.8)]; }), { open: true, dk: () => 0.1 });
  // (the left one, thrown back by her arm, stands off it, broad and in the light)
  b.loft('lining', m.lining, HEIGHTS.map((z) => {
    const [p, q] = [COLS[N - 1], COLS[N - 2]].map((c) => fallOf(c, z)), c = lerp3(p, q, 0.6 * clamp((51 - z) / 5)), R = (v: V3): number => Math.hypot(v[0] + 1, v[1]);
    return [off(c, Math.max(0.3, R(p) - R(c) + 1.8 * clamp((46 - z) / 14))), off(p, 0.2), off(p, -0.8)];
  }), { open: true, dk: (i) => (i > 3 ? 0.42 : 0.16) });
  // THE HOOD, fallen back: a heavy pocket between her shoulder blades, its rim turned over, its hollow black; the arms of the dead come out of it
  const rim = (z: number, bk: number, w: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => {
    const a = (84 + (j * 192) / 8) * D, c = Math.cos(a), s = Math.sin(a);
    return [-3.0 + c * bk, s * w, z - k * Math.max(0, -c) ** 2] as V3;
  });
  b.loft('hood', m.cloak, [rim(55.8, 9.0, 7.6, 0.2), rim(54.0, 10.4, 9.4, 1.2), rim(49.2, 10.8, 8.8, 2.8), rim(43.4, 9.6, 5.6, 3), rim(38, 7.4, 1.4, 2.4)], { open: true, dk: (i, j) => (i === 0 ? 0.05 : 0) + [0, 0.05, 0.02, -0.08, -0.12, -0.12, -0.12, -0.12][j] });
  b.loft('rim', m.cloak, [rim(55.8, 9.1, 7.7, 0.2), rim(56.8, 8.2, 6.9, 0.2), rim(55.6, 7.4, 6.2, 0.2)], { open: true, dk: () => 0.1 });
  b.loft('hollow', m.hollow, [rim(55.9, 7.6, 6.4, 0.2), rim(50, 6.4, 6.0, 0)], { open: true });
  // what holds it: one finger bone put through both its edges, over her breast
  bone(b, 'toggle', m.clasp, [6.6, -4.9, 48.0], [6.6, 6.0, 49.3], 2.0, 1.3, 2.0, eye);
}

function gown(b: Solid7, m: Mats): void {
  const Z = (z: number, x = 0): V3 => [x, 0, z], N = 12;
  const row = (z: number, rx: number, ry: number, x = 0, f?: readonly number[]): V3[] => ring(Z(z, x), mul(FWD, rx), mul(LEFT, ry), N, f ? (_d, j) => f[j] : undefined, 15);
  // (from her breast to the hips it is on her; below, three great folds go down to the floor and spread on it)
  const F = [1.1, 0.94, 1.08, 0.94, 1.02, 0.98, 1.0, 1.0, 0.96, 1.06, 0.92, 1.12];
  const g = (k: number): number[] => F.map((v) => 1 + (v - 1) * k);
  // (the light on her: along the side of her breast, over the hip and down the forward knee; each plane by its place round her)
  const DK = [-0.22, -0.24, -0.2, -0.1, -0.1, -0.1, -0.1, -0.05, 0.1, 0.27, 0.02, -0.2];
  b.loft('gown', m.gown, [row(53.6, 2.6, 4.4, -0.4), row(51.8, 4.0, 7.4, -0.2), row(48, 4.8, 6.0, 0.5), row(43.8, 3.9, 4.8, 0.1), row(39.4, 3.1, 3.6), row(34, 4.4, 5.4, 0.2), row(27, 5.2, 5.9, 0.8, g(0.5)), row(13, 7, 7.6, 1.4, g(1)), row(4, 9.6, 9.6, 2, g(1.3)), row(0.6, 11.4, 11, 2.2, g(1.5))], { cap: [true, true], dk: (_i, j) => DK[j] });
  // a girdle of bone round her waist, a little lower before
  const gd = (o: number, dz: number): V3[] => Array.from({ length: N }, (_, j) => { const a = ((j / N) * 360 + 15) * D, c = Math.cos(a); return [c * (3.3 + o), Math.sin(a) * (3.9 + o), 39.6 - 1.6 * Math.max(0, c) + dz] as V3; });
  b.loft('girdle', m.bone, [gd(0.3, -1.3), gd(0.9, -1.0), gd(0.9, 0.9), gd(0.3, 1.2)], {});
}

/** Her hands. Fingers are lines on a hand of one piece: at this size four are two or three. `cut`: how far along `ax` from the hand's middle the lines lie. */
function fist(b: Solid7, name: string, ramp: number, g: V3, ax: V3, from: V3, r: number, cut: readonly number[]): void {
  const o = sq(from, ax), t = cross(ax, o), st = b.stuffs[ramp];
  const m = b.stuff({ ...st, whole: undefined, paint: (_u, _v, tn, p) => { const h = dot(sub(p, g), ax); return cut.some((c) => Math.abs(h - c) < 0.42) ? 1 - tn : 0; } });
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  // the back of the hand and the fingers in one wrap, from the wrist round the shaft
  const pal = (deg: number, k: number, wd: number): V3[] => [P(deg, r, -wd), P(deg, r, wd), P(deg, r + k, wd * 0.86), P(deg, r + k, -wd * 0.86)];
  b.loft(`${name}back`, ramp, [pal(-50, 2.0, 1.9), pal(-10, 2.6, 2.7), pal(38, 2.2, 2.9)], { cap: [true, true] });
  b.loft(`${name}fing`, m, [pal(38, 2.1, 2.9), pal(86, 1.8, 2.9), pal(140, 1.5, 2.8), pal(200, 1.1, 2.6)], { cap: [true, true] });
  b.loft(`${name}th`, ramp, [pal(-44, 1.9, 0.9), pal(-100, 1.6, 0.9), pal(-150, 1.3, 0.8)].map((q) => q.map((p) => add(p, mul(ax, 2.4)))), { cap: [true, true] });
}

function arms(b: Solid7, m: Mats): void {
  const J = STAND;
  for (const S of [1, -1]) {
    const w = S > 0 ? 'L' : 'R', sh = S > 0 ? J.shoulderL : J.shoulderR, el = S > 0 ? J.elbowL : J.elbowR, hd = S > 0 ? J.handL : J.handR;
    const u = norm(sub(el, sh)), f = norm(sub(hd, el)), back = sub(hd, mul(f, S > 0 ? 4.4 : 3.6));
    const R = (c: V3, d: V3, r: number, r2 = r): V3[] => { const a = sq(UP, d); return ring(c, mul(a, r), mul(cross(d, a), r2), 7); };
    b.loft(`up${w}`, m.gown, [R(add(sh, [0, -S * 1.6, 1]), u, 1.9), R(add(sh, mul(u, 1)), u, 2.4), R(lerp3(sh, el, 0.55), u, 2.2), R(el, norm(add(u, f)), 2.1)], { cap: [true, true] });
    b.loft(`fore${w}`, m.gown, [R(el, norm(add(u, f)), 2.1), R(lerp3(el, back, 0.5), f, 2.2), R(back, f, 1.9)], { cap: [true, true] });
    b.loft(`wrist${w}`, m.skin, [R(sub(back, f), f, 1.3), R(lerp3(back, hd, 0.7), f, 1.3)], { cap: [true, true] });
  }
}

/** THE SCYTHE: a haft of dark wood, a little bent; the blade long and heavy, broad at its root, its edge alone in the friend's light; it reaches the way she looks. */
export const SCYTHE = { top: 98, blade: 50 } as const;
function scythe(b: Solid7, m: Mats): void {
  const at = STAND.scythe, bend = (z: number): number => { const k = z / SCYTHE.top; return 1.9 * Math.sin(k * Math.PI * 1.55) * (0.4 + 0.6 * k); };
  const H = (z: number): V3 => [at[0] - bend(50) + bend(z), at[1], z];
  b.loft('haft', m.wood, along([0.6, 14, 28, 42, 56, 70, 84, SCYTHE.top].map((z) => ({ p: H(z), x: 1.85, y: 1.85 })), FWD, 6, 0), { cap: [true, true] });
  b.loft('foot', m.steel, along([{ p: H(0.4), x: 1.4, y: 1.4 }, { p: H(5), x: 2.2, y: 2.2 }], FWD, 6), { cap: [true, true] });
  // the socket: two iron collars and the heel of the blade between them
  const q = H(SCYTHE.top);
  b.loft('ring1', m.steel, along([{ p: H(SCYTHE.top - 10.5), x: 2.4, y: 2.5 }, { p: H(SCYTHE.top - 8), x: 2.4, y: 2.5 }], FWD, 6), { cap: [true, true] });
  b.loft('ring2', m.steel, along([{ p: H(SCYTHE.top - 1.5), x: 2.4, y: 2.5 }, { p: H(SCYTHE.top + 1.8), x: 1.9, y: 2.0 }], FWD, 6), { cap: [true, true], dk: () => -0.14 });
  // the blade: its back, the line where it is ground, and the edge
  const N = 10, L = SCYTHE.blade, back: V3[] = [], mid: V3[] = [], cut: V3[] = [], low: V3[] = [], rib: V3[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, x = q[0] + 1.5 + (L - 1.5) * k, z = SCYTHE.top + 0.6 + 9.0 * Math.sin(k * 1.95) - 16.5 * k ** 2.3, wide = mixn(12.6, 0.5, k ** 1.2);
    const n: V3 = norm([-(9.0 * 1.95 * Math.cos(k * 1.95) - 38 * k ** 1.3) / L, 0, 1]);
    const p: V3 = [x, at[1], z];
    back.push(p); rib.push(at3(p, n, -Math.min(wide * 0.24, 2.4))); mid.push(at3(p, n, -wide * 0.64)); cut.push(at3(p, n, -Math.max(0.3, wide - 1.7))); low.push(at3(p, n, -wide));
  }
  b.loft('spine', m.steel, [back.map((p, i) => add(p, [0, 0.8 * (1 - i / N), 0])), back.map((p, i) => add(p, [0, -0.8 * (1 - i / N), 0]))], { open: true, dk: () => -0.34 });
  for (const S of [1, -1]) {
    const o = (l: V3[], y: number): V3[] => l.map((p, i) => add(p, [0, S * y * (1 - 0.92 * (i / N)), 0]));
    b.loft('rib', m.steel, [o(back, 0.7), o(rib, 1.5)], { open: true });
    b.loft('blade', m.steel, [o(rib, 0.9), o(mid, 1.1), o(cut, 0.45)], { open: true, dk: (i) => (i ? 0.12 : -0.12) });
    b.loft('edge', m.edge, [o(cut, 0.5), o(low, 0.1)], { open: true });
  }
}

/** HER FACE, dot by dot, as it is seen from before (three quarters), straight on, and from the side, and so to her left (never a mirror: the light stays): `x`, `y`: its upper left dot from the dot of her head's
 * middle. L l s d D: her skin from the light to the dark, H its one white; B brow, E the dark of the eye, C the light in it, c the same in the shade; P p her lips. */
const FACES: Readonly<Record<string, { x: number; y: number; at: V3; rows: readonly string[] }>> = {
  front: { x: -2, y: -4, at: [0, 0, 0], rows: [
    '....LLlls',
    '...LLLlls',
    '..BBBLlBB',
    '.LECElHCE',
    '.LsslLHss',
    'LLLLLlHd.',
    'LLLLslHHs',
    'LLLssddd.',
    'LLssPPPs.',
    'lssLlpps.',
    'dssLLls..',
    '.dslls...',
    '..dds....',
  ] },
  toward: { x: -5, y: -4, at: [0, 0, 0], rows: [
    '..LLLLll..',
    '..LLLlll..',
    'LBBBLlBBBs',
    'LECELlECEs',
    'LsslHllsss',
    'LLLLHsllls',
    'LLLlHslsss',
    'lLLsddssss',
    'lLLlLllls.',
    '.lLPPPPls.',
    '.slLppsls.',
    '..slLlss..',
    '...ssss...',
  ] },
  frontL: { x: -6, y: -4, at: [0, 0, 0], rows: [
    'LLLl.....',
    'BBlBBB...',
    'CEHlECE..',
    'LlHLlssl.',
    'lLHLLLll.',
    'LLHLLLlls',
    '.HHlLLlls',
    '.ddLLLlss',
    '.PPPLllss',
    '.ppLLlssd',
    '..LLlssd.',
    '..llssd..',
    '...sdd...',
  ] },
  sideL: { x: -2, y: -6, at: [4.2, 0, -2.4], rows: [
    '.lL....',
    '.BBL...',
    '.CEl...',
    '.LssL..',
    '.lLLl..',
    'HLLLlls',
    'dssLLll',
    '.PPlLLl',
    '.ppLLll',
    '..LLLls',
    '..sllls',
    '...sss.',
  ] },
  side: { x: -4, y: -6, at: [4.2, 0, -2.4], rows: [
    '....Ll.',
    '...LBB.',
    '...lECL',
    '..LssL.',
    '..LLlL.',
    '.LLLlLH',
    '.LLlssd',
    'LLlsPP.',
    'LLllpp.',
    'slLLs..',
    'sslls..',
    '.sss...',
  ] },
};
function face(b: Solid7, m: Mats, way: string, H: V3): void {
  const F = FACES[way];
  if (!F) return;
  const K: Record<string, readonly [number, number]> = { H: [m.tint, 6], L: [m.tint, 5], l: [m.tint, 4], s: [m.tint, 3], d: [m.tint, 2], D: [m.tint, 1], B: [m.ink, 0], E: [m.ink, 0], C: [m.iris, 4], c: [m.iris, 3], P: [m.lips, 1], p: [m.lips, 3] };
  F.rows.forEach((r, j) => [...r].forEach((c, i) => { if (K[c]) b.dot(add(H, F.at), K[c][0], K[c][1], 'face', F.x + i, F.y + j, 9); }));
}
function head(b: Solid7, m: Mats, eye: V3): void {
  const J = STAND, H = J.head;
  // (her face a little toward whoever looks, as every hero's)
  const at = Math.atan2(eye[1], eye[0]) / D, look = Math.abs(at) < 100 ? clamp(at, -90, 90) * 0.22 : 0;
  const f: V3 = [Math.cos(look * D), Math.sin(look * D), 0.0], l: V3 = [-Math.sin(look * D), Math.cos(look * D), 0], u = UP;
  const P = (x: number, y: number, z: number): V3 => at3(H, f, x, l, y, u, z);
  const K = 1.12;
  b.loft('neck', m.throat, [ring(add(J.neck, [0.4, 0, -1.4]), [2.8, 0, 0], [0, 3.2, 0], 8, undefined, 22), ring(add(J.neck, [0.4, 0, 2.6]), [2.1, 0, 0], [0, 2.2, 0], 8, undefined, 22), ring(P(-0.6, 0, -3.8), mul(f, 2.2), mul(l, 2.3), 8, undefined, 22)], {});
  // what the neckline leaves bare: her collarbones
  for (const S of [1, -1]) b.tri('breast', m.throat, [-0.4, S * 4.9, 54.4], [3.4, 0, 54.4], [5.7, 0, 49.6], S > 0 ? -0.05 : 0.05);
  // chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its temple
  const Q = (x: number, y: number, z: number): V3 => P(x * K, y * K, z * K);
  const Z = [[-6.0, 3.5, 0.9, 2.8, 1.4, 0.8, 1.9], [-4.4, 4.2, 1.5, 2.8, 2.7, 0.0, 3.4], [-2.2, 4.5, 1.7, 2.7, 3.4, -0.4, 4.1], [0.0, 4.6, 2.0, 2.8, 4.2, -0.4, 4.5], [1.9, 4.3, 2.1, 2.7, 4.0, -0.4, 4.5], [3.8, 4.4, 2.1, 2.6, 3.7, -0.4, 4.3], [6.4, 3.6, 1.8, 2.0, 3.0, -0.4, 3.6]];
  b.loft('face', m.face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [Q(xe, we, z), Q(xc, wc, z), Q(xf, wf, z), Q(xf, -wf, z), Q(xc, -wc, z), Q(xe, -we, z)]), { open: true, dk: (i, j) => (i < 2 && (j === 1 || j === 3) ? -0.08 : 0) - (i < 1 ? 0.08 : 0) });
  b.tri('face', m.face, Q(0.8, 1.9, -6), Q(3.5, 0, -6.1), Q(0.8, -1.9, -6), -0.3);
  // the nose
  b.tri('face', m.face, Q(4.5, 0.3, 1.9), Q(5.9, 0, -1.3), Q(4.5, 1.1, -1.6), 0.06);
  b.tri('face', m.face, Q(4.5, -0.3, 1.9), Q(4.5, -1.1, -1.6), Q(5.9, 0, -1.3), -0.02);
  b.tri('face', m.face, Q(4.5, 1.1, -1.6), Q(5.9, 0, -1.3), Q(4.5, -1.1, -1.6), -0.24);
  face(b, m, Math.abs(at) > 100 ? '' : at < -68 ? 'side' : at < -22 ? 'front' : at < 22 ? 'toward' : at < 68 ? 'frontL' : 'sideL', H);
  // THE HAIR: parted in the middle, close to the head, down her neck behind, and down before both shoulders
  b.loft('fall', m.hair, [[[-2.6, 5.2, 62], [-4.6, 0, 62], [-2.6, -5.2, 62]], [[-3.0, 5.4, 56], [-5.0, 0, 56], [-3.0, -5.4, 56]], [[-3.0, 5.6, 51], [-5.0, 0, 51], [-3.0, -5.6, 51]]], { open: true, dk: () => -0.2 });
  const hr = (z: number, fr: number, bk: number, w: number, o = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, c = Math.cos(a); return Q(o + (c > 0 ? c * fr : c * bk), Math.sin(a) * w, z); });
  b.loft('hair', m.hair, [hr(-5.0, 0.2, 3.6, 4.0, -1.4), hr(-2, 0.4, 4.4, 5.0, -0.9), hr(1.4, 1.0, 4.8, 5.2, -0.4), hr(4.6, 3.4, 4.8, 5.0), hr(6.6, 3.4, 4.2, 4.2), hr(8, 1.4, 1.8, 1.6)], { cap: [true, true] });
  for (const S of [1, -1]) {
    b.loft('hair', m.hair, [[Q(4.4, S * 0.3, 6.4), Q(1, S * 4.8, 5.6)], [Q(4.0, S * 3.0, 4.6), Q(0.2, S * 5.4, 3.0)], [Q(2.3, S * 4.5, 0.6), Q(-0.8, S * 5.6, 0)], [Q(1.4, S * 4.0, -3.6), Q(-1.4, S * 5.0, -3.4)]], { open: true });
    b.loft(`lock${S}`, m.hair, along([{ p: Q(-0.2, S * 4.6, -1.6), x: 1.5, y: 1.3 }, { p: Q(0.6, S * 4.2, -7), x: 1.7, y: 1.4 }, { p: [3.2, S * 4.6, 53.6], x: 1.7, y: 1.6 }, { p: [5.2, S * 4.4, 49.6], x: 1.5, y: 1.5 }, { p: [5.6, S * 3.8, 44.6], x: 0.4, y: 0.4 }], FWD, 6, 30), { cap: [true, true] });
  }
}

export function buildNecro(look: Look, eye: V3): Solid7 {
  const b = new Solid7(), m = mats(b);
  b.sun = 0.6;
  gown(b, m);
  cloak(b, m, eye);
  crown(b, m, look, eye);
  scythe(b, m);
  arms(b, m);
  const J = STAND, fL = norm(sub(J.elbowL, J.handL));
  fist(b, 'handL', m.skin, J.handL, UP, fL, 1.8, [-1.5, 0.1, 1.6]);
  // her right hand, raised to her breast: its fingers over the bone that closes her cloak, the thumb behind it
  {
    const w0 = J.handR, d: V3 = norm([0.14, 0.95, 0.2]), n: V3 = sq([0.92, -0.1, 0.38], d), a = cross(n, d);
    const st = b.stuffs[m.skin], hand = b.stuff({ ...st, whole: undefined, lift: 0.1, paint: (_u, _v, tn, p) => { const q = sub(p, w0), h = dot(q, a), l = dot(q, d); return l > 0.9 && (Math.abs(h - 0.95) < 0.4 || Math.abs(h + 0.75) < 0.4) ? 1 - tn : h < -1.5 && l < 3 ? -1 : 0; } });
    const pal = (h: number, lo: number, hi: number, th: number): V3[] => [[lo, -1], [lo, 1], [hi, 1], [hi, -1]].map(([p, q]) => at3(w0, d, h, a, p, n, q * th));
    b.loft('handR', hand, [pal(-2.8, -1.2, 1.2, 1.0), pal(-1.0, -2.3, 1.9, 1.2), pal(1.4, -2.5, 2.2, 1.3), pal(4.0, -2.0, 2.2, 0.9), pal(5.4, -0.4, 2.1, 0.7), pal(6.0, 0.4, 1.6, 0.4)], { cap: [true, true] });
    b.loft('handRth', m.skin, along([{ p: at3(w0, d, -0.6, a, 1.8, n, 0.4), x: 1.0, y: 1.0 }, { p: at3(w0, d, 1.8, a, 3.5, n, 0.5), x: 0.95, y: 0.95 }, { p: at3(w0, d, 3.6, a, 3.9, n, 0.4), x: 0.6, y: 0.6 }], n, 5), { cap: [true, true] });
  }
  head(b, m, eye);
  return b;
}

/** NO CRUMBS: one or two dots of a colour alone on a part (her face and her hands are drawn, and stay), or a scrap of a part alone among others, take the colour
 * they touch most. */
function sweep(d: Drawn7): void {
  const { px, piece, names } = d, W = px.w, o = px.d, keep = (r: RegExp): Set<number> => new Set(names.map((n, i) => (r.test(n) ? i : -1)));
  const col = (k: number): number => (o[k * 4] << 16) | (o[k * 4 + 1] << 8) | o[k * 4 + 2];
  for (const [same, least, own] of [
    [(a: number, b: number): boolean => piece[a] === piece[b], 5, keep(/^(face|edge|toggle)|th$/)], [(a: number, b: number): boolean => piece[a] === piece[b] && col(a) === col(b), 3, keep(/^(face|hand|edge|toggle)/)],
  ] as const) {
    const seen = new Uint8Array(piece.length);
    for (let k0 = W; k0 < piece.length - W; k0++) {
      if (seen[k0] || piece[k0] < 0) continue;
      const bit = [k0];
      seen[k0] = 1;
      for (let i = 0; i < bit.length; i++) for (const j of [bit[i] - 1, bit[i] + 1, bit[i] - W, bit[i] + W]) if (!seen[j] && piece[j] >= 0 && same(j, k0)) { seen[j] = 1; bit.push(j); }
      if (bit.length >= least || own.has(piece[k0])) continue;
      const votes = new Map<number, number>(), mine = new Set(bit);
      for (const k of bit) for (const j of [k - 1, k + 1, k - W, k + W]) if (!mine.has(j) && piece[j] >= 0 && !own.has(piece[j])) votes.set(j, 1);
      const by = new Map<number, number[]>();
      for (const j of votes.keys()) { const l = by.get(col(j)); if (l) l.push(j); else by.set(col(j), [j]); }
      const best = [...by.values()].sort((a, c) => c.length - a.length)[0];
      if (best) for (const k of bit) { for (let c = 0; c < 3; c++) o[k * 4 + c] = o[best[0] * 4 + c]; piece[k] = piece[best[0]]; }
    }
  }
}
/** She, standing, from one of the eight sides. */
export function paintNecro(side: WuSide, look: Look = LOOKS.c, rim: string | null = FRIEND_RIM): Drawn7 {
  const C = NC_CANVAS, st = turnedStage(stage('front', C.ax, C.ay, C), WU_SPIN[side].spin), d = paint7(buildNecro(look, st.eye), st, [], C.w, C.h, rim);
  sweep(d);
  return d;
}
