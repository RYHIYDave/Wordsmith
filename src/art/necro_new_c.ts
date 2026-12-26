// THE NECROMANCER, DESIGNED NEW, C: THE DEAD HOLD HER CROWN. She as a solid of flat pieces under one light (art/anew_solid.ts), standing.
// Not in the game. The pictures: tools/necro_new_c_look.ts, docs/audit/2026-12-25/necromancer-new/C.
// WHO SHE IS: a tall, cold, upright queen in burial cloth. Two great hands of bone come up out of the cuffs of her cloak behind her neck and open above her
// brow: three fingers of each stand up as the points of her crown, the thumbs lie round her brow and the little fingers round the back of her head as its
// band; between them burns the one small cold flame of the dead. The cloak falls from those wrists: black without, pale linen within.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Solid7, along, ramp7, ring } from './anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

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
const turnV = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};
const pol = (az: number, r: number, z: number, x0 = 0): V3 => [x0 + Math.cos(az * D) * r, Math.sin(az * D) * r, z];
const FWD: V3 = [1, 0, 0], LEFT: V3 = [0, 1, 0], UP: V3 = [0, 0, 1];

export const NC_CANVAS = { w: 260, h: 220, ax: 110, ay: 176 };

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ------------------------------------------------------------------------------------
/** The cloak without: black cloth, a cold hard light on the backs of its folds. */
const BLACK = ramp7('#05040f', '#0e0c24', '#1d1c42', '#353870', '#6a74ac', '#aab4dc', '#eef2ff');
/** ... within: old linen, white in the light, wine and violet in its hollows. */
const LINEN = ramp7('#22123a', '#472a56', '#765676', '#a98a9a', '#d3c0ba', '#efe4d4', '#fffaf0');
/** Her gown: dark wine. */
const GOWN = ramp7('#0c0616', '#1e0a24', '#380f32', '#5a1a40', '#823250', '#b4666e', '#e8bcb2');
const BONE = ramp7('#1c1034', '#3f2c52', '#74597a', '#ad9292', '#dcc8ae', '#f7ecd2', '#fffef4');
const SKIN = ramp7('#2c1a48', '#5c4676', '#9882aa', '#cdbbd0', '#ecdfe8', '#fbf5f8', '#ffffff');
const HAIR = ramp7('#05051a', '#0a0c28', '#121640', '#1f2860', '#35468a', '#6076b4', '#a4b6e0');
const WOOD = ramp7('#0a0616', '#170d24', '#2a1732', '#43273e', '#6a434c', '#a27a6c', '#dcc0a0');
const STEEL = ramp7('#0b1026', '#1e2846', '#3a4a70', '#6379a0', '#9cb2cc', '#d8e6f2', '#ffffff');
/** The friend's light. */
const CYAN = ramp7('#063048', '#0c5a74', '#1490a8', '#22d0e0', '#7cf4f0', '#d4fffa', '#ffffff');
const LIPS = ramp7('#2a0a24', '#461230', '#6a1c3e', '#8c2c4c', '#a84660', '#c4707e', '#e0a4a8');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0a0820'));

interface Mats { cloak: number; lining: number; hollow: number; gown: number; bone: number; skin: number; face: number; throat: number; hair: number; wood: number; steel: number; edge: number; flame: number; iris: number; ink: number; lips: number; tint: number; band: number }
function mats(b: Solid7): Mats {
  return {
    cloak: b.stuff({ ramp: BLACK, gain: 1.7, lift: -0.16, steps: [0, 0, 1, 2, 3, 4, 5], whole: 9, takes: 0.5 }),
    lining: b.stuff({ ramp: LINEN, gain: 1.5, lift: 0.17, steps: [2, 2, 3, 3, 4, 5, 5], whole: 8, takes: 0.8 }),
    hollow: b.stuff({ ramp: LINEN, gain: 1.0, lift: -0.3, steps: [0, 0, 0, 1, 1, 2, 2], whole: 6, takes: 0.2 }),
    gown: b.stuff({ ramp: GOWN, gain: 1.6, lift: -0.12, steps: [0, 1, 1, 2, 3, 4, 4], whole: 7, seam: 1.2, takes: 0.5 }),
    bone: b.stuff({ ramp: BONE, gain: 1.45, lift: -0.03, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, takes: 0.9, glows: true, paint: (u, _v, t) => (u < 0.2 ? -Math.max(0, t - 2) : 0) }),
    band: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], whole: 4, takes: 0.3, glows: true }),
    skin: b.stuff({ ramp: SKIN, gain: 1.3, lift: 0.12, steps: [1, 2, 2, 3, 4, 5, 5], least: 1, whole: 3, seam: 0.8, takes: 0.4 }),
    face: b.stuff({ ramp: SKIN, gain: 1.0, lift: 0.32, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.1 }),
    throat: b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.12, steps: [2, 2, 2, 3, 3, 4, 4], least: 2, whole: 4, takes: 0.2 }),
    hair: b.stuff({ ramp: HAIR, gain: 1.6, lift: -0.08, steps: [0, 1, 1, 2, 3, 4, 5], whole: 5, takes: 0.4 }),
    wood: b.stuff({ ramp: WOOD, gain: 1.6, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], whole: 4, bold: 1.2, takes: 0.6 }),
    steel: b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.08, steps: [1, 1, 2, 3, 4, 5, 6], whole: 5, bold: 1.2, takes: 0.3 }),
    edge: b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.8, paint: (_u, _v, t) => (t >= 4 ? 5 : 3) - t }),
    flame: b.stuff({ ramp: CYAN, takes: 0, glows: true, paint: (u, _v, t) => (u < 0.34 ? 5 : u < 0.7 ? 4 : 3) - t }),
    iris: b.stuff({ ramp: CYAN, takes: 0 }),
    ink: b.stuff({ ramp: INK, takes: 0 }),
    lips: b.stuff({ ramp: LIPS, takes: 0 }),
    tint: b.stuff({ ramp: SKIN, takes: 0 }),
  };
}

export interface Look { flame: number; }
export const LOOKS: Record<string, Look> = { c: { flame: 1 }, dark: { flame: 0 } };

/** Her joints as she stands (for the skeleton she will move on). */
export const STAND = {
  neck: [-0.6, 0, 53.6] as V3, head: [0.7, 0, 67.2] as V3, brow: 70,
  shoulderL: [0, 7.8, 51.4] as V3, elbowL: [5.5, 11.6, 41.4] as V3, handL: [20, 7.4, 49] as V3,
  shoulderR: [0, -7.0, 51.0] as V3, elbowR: [-2.0, -9.0, 41] as V3, handR: [7.6, -9.6, 33.6] as V3,
  scythe: [20, 7.4, 0] as V3,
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
  L: [{ az0: 40, az1: 30, out: 10.8, tip: 9.0, long: 14.6 }, { az0: 90, az1: 91, out: 11.6, tip: 9.4, long: 18 }, { az0: 142, az1: 150, out: 10.8, tip: 8.6, long: 16.4 }],
  R: [{ az0: 42, az1: 33, out: 10.8, tip: 9.0, long: 15.2 }, { az0: 92, az1: 93, out: 11.6, tip: 9.4, long: 17.4 }, { az0: 144, az1: 152, out: 10.8, tip: 8.6, long: 15.8 }],
};
function crown(b: Solid7, m: Mats, look: Look, eye: V3): void {
  const X0 = -0.3, R0 = 7.4;
  for (const S of [1, -1]) {
    const w = S > 0 ? 'L' : 'R', P = (az: number, r: number, z: number): V3 => pol(S * az, r, z, X0), F = FINGERS[w];
    // one great forearm out of the hollow of the hood
    const wr: V3 = [-7.2, S * 3.5, 67];
    rod(b, `${w}arm`, m.bone, [{ p: [-8.2, S * 4.0, 50], r: 2.3 }, { p: [-7.8, S * 3.8, 58], r: 2.0 }, { p: [-7.4, S * 3.6, 63.4], r: 2.4 }, { p: [-7.2, S * 3.5, 65.6], r: 2.6 }], eye);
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
    // the thumb: over her ear and laid on her brow
    const t0 = P(116, 6.9, 72.4), t1 = P(82, 7.0, 75.0), t2 = P(38, 6.7, 75.8), t3 = P(2, 6.5, 76.8);
    rod(b, `${w}t1`, m.band, [{ p: t0, r: 1.6 }, { p: t1, r: 1.9 }, { p: lerp3(t1, t2, 0.5), r: 1.75 }, { p: t2, r: 2.0 }], eye, 0.3);
    rod(b, `${w}t2`, m.band, [{ p: t2, r: 2.0 }, { p: lerp3(t2, t3, 0.5), r: 1.8 }, { p: t3, r: 1.2 }], eye, 0.3);
  }
  if (look.flame) {
    b.loft('flame', m.flame, along([{ p: [-0.6, 0, 77.4], x: 1.2, y: 1.2 }, { p: [-0.8, 0.1, 81], x: 2.8, y: 2.8 }, { p: [-0.4, 0.4, 85], x: 2.1, y: 2.1 }, { p: [0.2, -0.2, 92], x: 0.3, y: 0.3 }], FWD, 6, 30), { cap: [true, true] });
    b.glows.push({ a: [-0.6, 0, 79], b: [-0.3, 0, 87], r: 8, k: 1.0 });
  }
}

/**
 * THE CLOAK, column by column from the edge of its right front round her back to the edge of the left one: which way each goes (degrees from her front, to her
 * left) at her shoulders, at her elbows and on the floor; how far from her it stands on the floor; how deep it is sunk behind its neighbours, and from which
 * height down. What lies between a column and the next is a fold's BACK (narrow: the hard light), its flank, or the HOLLOW between two (black).
 */
interface Col { a: readonly [number, number, number]; r: number; deep?: number; from?: number; next: 'back' | 'flank' | 'hollow' }
const COLS: readonly Col[] = [
  { a: [-44, -52, -63], r: 14.6, next: 'back' }, { a: [-50, -58, -68], r: 15.8, next: 'flank' }, { a: [-80, -84, -84], r: 17.2, next: 'back' }, { a: [-89, -92, -92], r: 18, next: 'hollow' },
  { a: [-102, -104, -102], r: 16.4, deep: 4, from: 32, next: 'hollow' }, { a: [-118, -118, -112], r: 22, next: 'back' }, { a: [-127, -127, -120], r: 23.6, next: 'flank' },
  { a: [-146, -146, -141], r: 24, deep: 6, from: 42, next: 'hollow' }, { a: [-159, -157, -152], r: 33, next: 'back' }, { a: [-168, -166, -160], r: 37, next: 'flank' }, { a: [-180, -178, -169], r: 39, next: 'hollow' },
  { a: [-190, -190, -180], r: 36, deep: 9, from: 40, next: 'hollow' }, { a: [-200, -202, -189], r: 44, next: 'back' }, { a: [-210, -212, -199], r: 43, next: 'flank' }, { a: [-226, -226, -219], r: 32, next: 'hollow' },
  { a: [-238, -238, -236], r: 23, deep: 6, from: 36, next: 'hollow' }, { a: [-250, -247, -250], r: 21.5, next: 'back' }, { a: [-259, -254, -259], r: 20.5, next: 'flank' }, { a: [-274, -264, -274], r: 19.6, next: 'flank' },
  { a: [-304, -278, -294], r: 21.5, next: 'flank' },
];
/** Its two front edges turned back over it, the lining out: the free edge of each. */
const TURNED: readonly [Col, Col] = [{ a: [-60, -66, -77], r: 17.2, next: 'flank' }, { a: [-272, -262, -277], r: 23.4, next: 'flank' }];
const LEVELS = [51.8, 47, 38, 26, 14, 5.5, 1.4] as const;
/** Where a column of it is, at a height, `out` lengths off its cloth. */
function fallOf(c: Col, z: number, out = 0): V3 {
  if (z > 52) {
    // (its upper end: over her shoulders to the neck)
    const k = clamp((z - 53.9) / 1.5), cs = Math.cos(c.a[0] * D), sn = Math.sin(c.a[0] * D);
    return [mixn(-1.2, -1.8, k) + cs * (mixn(5.8, 4.6, k) + out), sn * (mixn(7.4, 5.2, k) + out), z - mixn(0.6, 1.2, k) * Math.max(0, cs) ** 1.2];
  }
  const k = clamp(1 - z / 47), t = k ** mixn(1.35, 2.7, clamp((c.r - 17) / 26));
  const az = (z > 39 ? mixn(c.a[1], c.a[0], clamp((z - 39) / 13)) : mixn(c.a[1], c.a[2], clamp((39 - z) / 39) ** 0.8)) * D, cs = Math.cos(az), sn = Math.sin(az);
  // (over her right arm, which is under it, it stands a little wider)
  const sx = 7.0 + 2.8 * clamp((52 - z) / 26), sy = 9.4 + (sn < 0 ? 3.4 : 1.8) * clamp((52 - z) / 8), body = 1 / Math.hypot(cs / sx, sn / sy);
  const sink = (c.deep ?? 0) * clamp(((c.from ?? 50) - z) / 26) ** 0.8, R = mixn(body, c.r, t) - sink * 0.9 + out;
  return [-1 + cs * R, sn * R, z];
}
const HEIGHTS = [55.4, 53.9, ...LEVELS] as const;
function cloak(b: Solid7, m: Mats, eye: V3): void {
  const LIT = { back: 0.05, flank: -0.15, hollow: -0.2 } as const, IN = { back: -0.08, flank: 0, hollow: 0.04 } as const;
  b.loft('cloak', m.cloak, HEIGHTS.map((z) => COLS.map((c) => fallOf(c, z))), { open: true, dk: (i, j) => LIT[COLS[j].next] * clamp((i + 1) / 4, 0.4) });
  b.loft('lining', m.lining, HEIGHTS.map((z) => COLS.map((c) => fallOf(c, z, -0.7))), { open: true, dk: (_i, j) => IN[COLS[j].next] });
  for (const [free, fold, n] of [[TURNED[0], COLS[0], 'R'], [TURNED[1], COLS[COLS.length - 1], 'L']] as const) b.loft(`turned${n}`, m.lining, HEIGHTS.map((z, i) => [fallOf(free, z, 0.3 + 0.9 * clamp(i / 3)), fallOf(fold, z, 0.1)]), { open: true });
  // THE HOOD, fallen back: a heavy pocket between her shoulder blades, its rim turned over, its hollow black; the arms of the dead come out of it
  const rim = (z: number, bk: number, w: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => {
    const a = (84 + (j * 192) / 8) * D, c = Math.cos(a), s = Math.sin(a);
    return [-3.2 + c * bk, s * w, z - k * Math.max(0, -c) ** 2] as V3;
  });
  b.loft('hood', m.cloak, [rim(57.8, 9.2, 8.6, 1.8), rim(55.4, 10.6, 9.8, 2.4), rim(49.6, 10.8, 8.8, 3), rim(43.4, 9.6, 5.6, 3), rim(38, 7.4, 1.4, 2.4)], { open: true, dk: (i, j) => (i === 0 ? 0.05 : 0) + [0, 0.05, 0.02, -0.08, -0.12, -0.12, -0.12, -0.12][j] });
  b.loft('rim', m.cloak, [rim(57.8, 9.3, 8.7, 1.8), rim(58.7, 8.4, 7.8, 1.8), rim(57.6, 7.6, 7.0, 1.8)], { open: true, dk: () => 0.1 });
  b.loft('hollow', m.hollow, [rim(57.8, 7.8, 7.2, 1.8), rim(51, 6.4, 6.4, 1)], { open: true });
  // what holds it: one finger bone put through both its edges, over her breast
  bone(b, 'toggle', m.bone, [7.4, 5.6, 48.4], [7.4, -5.6, 48.4], 1.6, 1.2, 1.6, eye);
}

function gown(b: Solid7, m: Mats): void {
  const Z = (z: number, x = 0): V3 => [x, 0, z], N = 12;
  const row = (z: number, rx: number, ry: number, x = 0, f?: readonly number[]): V3[] => ring(Z(z, x), mul(FWD, rx), mul(LEFT, ry), N, f ? (_d, j) => f[j] : undefined, 15);
  // (from her breast to the hips it is on her; below, three great folds go down to the floor and spread on it)
  const F = [1.1, 0.94, 1.08, 0.94, 1.02, 0.98, 1.0, 1.0, 0.96, 1.06, 0.92, 1.12];
  const g = (k: number): number[] => F.map((v) => 1 + (v - 1) * k);
  b.loft('gown', m.gown, [row(53.6, 2.6, 4.4, -0.4), row(51.8, 4.0, 7.4, -0.2), row(48, 4.7, 6.2, 0.4), row(43.8, 3.9, 4.9, 0.1), row(39.4, 3.1, 3.7), row(34, 4.4, 5.4, 0.2), row(27, 5.2, 5.9, 0.8, g(0.5)), row(13, 7, 7.6, 1.4, g(1)), row(4, 9.6, 9.6, 2, g(1.3)), row(0.6, 11.4, 11, 2.2, g(1.5))], { cap: [true, true] });
  // a girdle of bone, low on the hip before
  const gd = (o: number, dz: number): V3[] => Array.from({ length: N }, (_, j) => { const a = ((j / N) * 360 + 15) * D, c = Math.cos(a); return [c * (3.3 + o), Math.sin(a) * (3.9 + o), 39.6 - 1.6 * Math.max(0, c) + dz] as V3; });
  b.loft('girdle', m.bone, [gd(0.3, -1.3), gd(0.9, -1.0), gd(0.9, 0.9), gd(0.3, 1.2)], {});
}

/** A closed hand round a shaft: at `g` along `ax`, come to it from `from`. */
function fist(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r, -wd), P(deg, r, wd), P(deg, r + 2.2 * big, wd * 0.9), P(deg, r + 2.2 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-50, 2.0 * big), pal(0, 2.7 * big), pal(60, 2.8 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.42 * big;
    b.loft(`${name}f${i}`, m, along([50, 105, 160, 214].map((deg, j) => ({ p: P(deg, r + [1.7, 1.5, 1.2, 0.9][j] * big, h), x: 1.0 * big, y: 0.92 * big })), ax, 4, 45), { cap: [true, true] });
  }
  b.loft(`${name}th`, m, along([P(-44, r + 1.6 * big, 1.6 * big), P(-105, r + 1.4, 2.8 * big), P(-158, r + 1.0, 3.0 * big)].map((p, j) => ({ p, x: (1.25 - j * 0.2) * big, y: (1.25 - j * 0.2) * big })), ax, 4, 45), { cap: [true, true] });
}

function arms(b: Solid7, m: Mats): void {
  const J = STAND;
  for (const S of [1, -1]) {
    const w = S > 0 ? 'L' : 'R', sh = S > 0 ? J.shoulderL : J.shoulderR, el = S > 0 ? J.elbowL : J.elbowR, hd = S > 0 ? J.handL : J.handR;
    const u = norm(sub(el, sh)), f = norm(sub(hd, el)), back = sub(hd, mul(f, S > 0 ? 4.4 : 3.6));
    const R = (c: V3, d: V3, r: number, r2 = r): V3[] => { const a = sq(UP, d); return ring(c, mul(a, r), mul(cross(d, a), r2), 7); };
    b.loft(`up${w}`, m.gown, [R(add(sh, [0, -S * 1.6, 1]), u, 1.9), R(add(sh, mul(u, 1)), u, 2.8), R(lerp3(sh, el, 0.55), u, 2.4), R(el, norm(add(u, f)), 2.2)], { cap: [true, true] });
    b.loft(`fore${w}`, m.gown, [R(el, norm(add(u, f)), 2.2), R(lerp3(el, back, 0.5), f, 2.2), R(back, f, 1.9)], { cap: [true, true] });
    b.loft(`wrist${w}`, m.skin, [R(sub(back, f), f, 1.3), R(lerp3(back, hd, 0.7), f, 1.3)], { cap: [true, true] });
  }
}

/** THE SCYTHE: a haft of dark wood, a little bent; the blade long and heavy, broad at its root, its edge alone in the friend's light; it reaches the way she looks. */
export const SCYTHE = { top: 98, blade: 47 } as const;
function scythe(b: Solid7, m: Mats): void {
  const at = STAND.scythe, bend = (z: number): number => { const k = z / SCYTHE.top; return 1.9 * Math.sin(k * Math.PI * 1.55) * (0.4 + 0.6 * k); };
  const H = (z: number): V3 => [at[0] - bend(50) + bend(z), at[1], z];
  b.loft('haft', m.wood, along([0.6, 14, 28, 42, 56, 70, 84, SCYTHE.top].map((z) => ({ p: H(z), x: 1.85, y: 1.85 })), FWD, 6, 0), { cap: [true, true] });
  b.loft('foot', m.steel, along([{ p: H(0.4), x: 1.4, y: 1.4 }, { p: H(5), x: 2.2, y: 2.2 }], FWD, 6), { cap: [true, true] });
  // the socket: two iron collars and the heel of the blade between them
  const q = H(SCYTHE.top);
  b.loft('ring1', m.steel, along([{ p: H(SCYTHE.top - 10.5), x: 2.4, y: 2.5 }, { p: H(SCYTHE.top - 8), x: 2.4, y: 2.5 }], FWD, 6), { cap: [true, true] });
  b.loft('ring2', m.steel, along([{ p: H(SCYTHE.top - 1.5), x: 2.4, y: 2.5 }, { p: H(SCYTHE.top + 1.5), x: 2.0, y: 2.1 }], FWD, 6), { cap: [true, true] });
  // the blade: its back, the line where it is ground, and the edge
  const N = 10, L = SCYTHE.blade, back: V3[] = [], mid: V3[] = [], cut: V3[] = [], low: V3[] = [], rib: V3[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, x = q[0] + 1.5 + (L - 1.5) * k, z = SCYTHE.top + 0.6 + 8.6 * Math.sin(k * 1.95) - 15 * k ** 2.3, wide = mixn(11.4, 0.5, k ** 1.25);
    const n: V3 = norm([-(8.6 * 1.95 * Math.cos(k * 1.95) - 34.5 * k ** 1.3) / L, 0, 1]);
    const p: V3 = [x, at[1], z];
    back.push(p); rib.push(at3(p, n, -Math.min(wide * 0.24, 2.4))); mid.push(at3(p, n, -wide * 0.64)); cut.push(at3(p, n, -Math.max(0.3, wide - 1.7))); low.push(at3(p, n, -wide));
  }
  for (const S of [1, -1]) {
    const o = (l: V3[], y: number): V3[] => l.map((p, i) => add(p, [0, S * y * (1 - 0.6 * (i / N)), 0]));
    b.loft('rib', m.steel, [o(back, 0.7), o(rib, 1.5)], { open: true });
    b.loft('blade', m.steel, [o(rib, 0.9), o(mid, 1.1), o(cut, 0.45)], { open: true, dk: (i) => (i ? 0.12 : -0.12) });
    b.loft('edge', m.edge, [o(cut, 0.5), o(low, 0.1)], { open: true });
  }
}

/** HER FACE, dot by dot, as it is seen from before (three quarters), straight on, and from the side: `x`, `y`: its upper left dot from the dot of her head's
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
  b.loft('breast', m.throat, [[[-0.5, 4.8, 54.2], [2.6, 0, 53.9], [-0.5, -4.8, 54.2]], [[2.4, 5.0, 52.4], [4.7, 0, 50.4], [2.4, -5.0, 52.4]]], { open: true });
  // chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its temple
  const Q = (x: number, y: number, z: number): V3 => P(x * K, y * K, z * K);
  const Z = [[-6.0, 3.5, 0.9, 2.8, 1.4, 0.8, 1.9], [-4.4, 4.2, 1.5, 2.8, 2.7, 0.0, 3.4], [-2.2, 4.5, 1.7, 2.7, 3.4, -0.4, 4.1], [0.0, 4.6, 2.0, 2.8, 4.2, -0.4, 4.5], [1.9, 4.3, 2.1, 2.7, 4.0, -0.4, 4.5], [3.8, 4.4, 2.1, 2.6, 3.7, -0.4, 4.3], [6.4, 3.6, 1.8, 2.0, 3.0, -0.4, 3.6]];
  b.loft('face', m.face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [Q(xe, we, z), Q(xc, wc, z), Q(xf, wf, z), Q(xf, -wf, z), Q(xc, -wc, z), Q(xe, -we, z)]), { open: true, dk: (i, j) => (i < 2 && (j === 1 || j === 3) ? -0.08 : 0) - (i < 1 ? 0.08 : 0) });
  b.tri('face', m.face, Q(0.8, 1.9, -6), Q(3.5, 0, -6.1), Q(0.8, -1.9, -6), -0.3);
  // the nose
  b.tri('face', m.face, Q(4.5, 0.3, 1.9), Q(5.9, 0, -1.3), Q(4.5, 1.1, -1.6), 0.06);
  b.tri('face', m.face, Q(4.5, -0.3, 1.9), Q(4.5, -1.1, -1.6), Q(5.9, 0, -1.3), -0.02);
  b.tri('face', m.face, Q(4.5, 1.1, -1.6), Q(5.9, 0, -1.3), Q(4.5, -1.1, -1.6), -0.24);
  face(b, m, Math.abs(at) < 100 ? (at < -68 ? 'side' : at < -22 ? 'front' : at < 22 ? 'toward' : '') : '', H);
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
  fist(b, 'handL', m.skin, J.handL, UP, fL, 1.9, 0.86);
  // her right hand: held low and open, its back up
  {
    const f = norm(sub(J.handR, J.elbowR)), d = norm(add(f, [0.5, 0, 0.3])), n = sq(UP, d), a = norm(cross(n, d)), w0 = J.handR;
    const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([p, q]) => at3(w0, d, h, a, p * wd, n, q * th));
    b.loft('handRpalm', m.skin, [pal(-1, 1.2, 0.8), pal(1.8, 2.0, 0.9), pal(3.4, 2.0, 0.8)], { cap: [true, true] });
    for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5, dir = norm(at3(d, a, k * 0.3)), ax = norm(cross(n, dir)), v1 = turnV(dir, ax, 14), v2 = turnV(dir, ax, 40), b0 = at3(w0, d, 3.2, a, k * 1.6), p1 = at3(b0, v1, 2.4), p2 = at3(p1, v2, 2.6); b.loft(`handRf${i}`, m.skin, along([{ p: b0, x: 0.85, y: 0.8 }, { p: p1, x: 0.8, y: 0.75 }, { p: p2, x: 0.45, y: 0.45 }], n, 4, 45), { cap: [true, true] }); }
  }
  head(b, m, eye);
  void len;
  return b;
}
