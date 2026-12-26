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
const LINEN = ramp7('#24123a', '#4a2a56', '#7d5878', '#b1909c', '#dcc8bc', '#f6ecd9', '#fffdf2');
/** Her gown: dark wine. */
const GOWN = ramp7('#0c0616', '#1e0a24', '#380f32', '#5a1a40', '#823250', '#b4666e', '#e8bcb2');
const BONE = ramp7('#1c1034', '#3f2c52', '#74597a', '#ad9292', '#dcc8ae', '#f7ecd2', '#fffef4');
const SKIN = ramp7('#2c1a48', '#5c4676', '#9882aa', '#cdbbd0', '#ecdfe8', '#fbf5f8', '#ffffff');
const HAIR = ramp7('#05051a', '#0a0c28', '#121640', '#1f2860', '#35468a', '#6076b4', '#a4b6e0');
const WOOD = ramp7('#0d0718', '#1e1128', '#38203a', '#583648', '#82585c', '#b08a7c', '#e0c8ac');
const STEEL = ramp7('#0b1026', '#1e2846', '#3a4a70', '#6379a0', '#9cb2cc', '#d8e6f2', '#ffffff');
/** The friend's light. */
const CYAN = ramp7('#063048', '#0c5a74', '#1490a8', '#22d0e0', '#7cf4f0', '#d4fffa', '#ffffff');
const LIPS = ramp7('#2a0a24', '#461230', '#6a1c3e', '#8c2c4c', '#a84660', '#c4707e', '#e0a4a8');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0a0820'));

interface Mats { cloak: number; lining: number; hollow: number; gown: number; bone: number; skin: number; face: number; throat: number; hair: number; wood: number; steel: number; edge: number; flame: number; iris: number; ink: number; lips: number; tint: number; band: number }
function mats(b: Solid7): Mats {
  return {
    cloak: b.stuff({ ramp: BLACK, gain: 1.7, lift: -0.16, steps: [0, 0, 1, 2, 3, 4, 5], whole: 9, takes: 0.5 }),
    lining: b.stuff({ ramp: LINEN, gain: 1.35, lift: 0.14, steps: [1, 2, 2, 3, 4, 5, 6], whole: 8, takes: 0.8 }),
    hollow: b.stuff({ ramp: LINEN, gain: 1.0, lift: -0.3, steps: [0, 0, 0, 1, 1, 2, 2], whole: 6, takes: 0.2 }),
    gown: b.stuff({ ramp: GOWN, gain: 1.6, lift: -0.12, steps: [0, 1, 1, 2, 3, 4, 5], whole: 7, seam: 1.2, takes: 0.5 }),
    bone: b.stuff({ ramp: BONE, gain: 1.7, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, seam: 0.8, takes: 0.9 }),
    band: b.stuff({ ramp: BONE, gain: 1.4, lift: 0.1, steps: [1, 1, 2, 3, 4, 5, 6], whole: 3, seam: 0.8, takes: 0.3 }),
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
  shoulderL: [0, 7.8, 51.4] as V3, elbowL: [5.5, 11.6, 41.4] as V3, handL: [20, 6.5, 49] as V3,
  shoulderR: [0, -7.8, 51.4] as V3, elbowR: [-1.0, -11.0, 41] as V3, handR: [5.0, -12.4, 33] as V3,
  scythe: [20, 6.5, 0] as V3,
};

/** A long bone: thick at both ends, slimmer between; six flat sides. */
function bone(b: Solid7, name: string, m: number, a: V3, c: V3, r0: number, rm: number, r1: number, ref: V3, flat = 1): void {
  const at = (k: number, r: number): { p: V3; x: number; y: number } => ({ p: lerp3(a, c, k), x: r * flat, y: r });
  b.loft(name, m, along([at(0, r0 * 0.7), at(0.1, r0), at(0.32, rm), at(0.7, rm), at(0.9, r1), at(1, r1 * 0.7)], ref, 6, 30), { cap: [true, true] });
}

/** THE HANDS OF THE DEAD. Each finger that stands: its way round her head at the knuckle and at the tip (degrees from her brow), how far it bows out, where
 * its tip is, how long it is. The two hands are a little different, so that from every side the points stand apart. */
const T = 1.95, KN = 78.4;
const FINGERS: Readonly<Record<'L' | 'R', readonly { az0: number; az1: number; out: number; tip: number; long: number }[]>> = {
  L: [{ az0: 36, az1: 29, out: 10.6, tip: 9.2, long: 14 }, { az0: 88, az1: 90, out: 11.4, tip: 9.6, long: 17.6 }, { az0: 140, az1: 150, out: 10.6, tip: 8.8, long: 16 }],
  R: [{ az0: 38, az1: 32, out: 10.6, tip: 9.2, long: 14.6 }, { az0: 90, az1: 92, out: 11.4, tip: 9.6, long: 17 }, { az0: 142, az1: 152, out: 10.6, tip: 8.8, long: 15.4 }],
};
function crown(b: Solid7, m: Mats, look: Look): void {
  const X0 = -0.3, R0 = 7.2;
  for (const S of [1, -1]) {
    const w = S > 0 ? 'L' : 'R', P = (az: number, r: number, z: number): V3 => pol(S * az, r, z, X0), F = FINGERS[w];
    // the two bones of the forearm, out of the hollow of the hood
    for (const [n, dx, dy] of [['u', -0.5, 4.8], ['r', 0.3, 1.7]] as const) bone(b, `${w}arm${n}`, m.bone, [-8.0 + dx, S * (dy + 0.4), 51], [-7.4 + dx, S * dy, 66.4], 1.7, 1.35, 1.8, [0, S, 0]);
    // the back of the hand: one broad plate from the wrist round the head to the knuckles, a plane to each finger
    const ways = [24, 64, 114, 166];
    const plate = (k: number, off: number): V3[] => ways.map((az, i) => {
      const q: V3 = [-7.0, S * (6.4 - i * 1.9), 66], e = P(az, R0 + 0.4, KN - 0.4), p = lerp3(q, e, k), c = Math.hypot(p[0] - X0, p[1]) || 1, r = Math.max(c, 6.9) + off;
      return [X0 + ((p[0] - X0) / c) * r, (p[1] / c) * r, p[2]];
    });
    b.loft(`${w}back`, m.bone, [plate(0, -1.4), plate(0, 0.7), plate(0.45, 1.2), plate(1, 0.7), plate(1, -1.6)], { open: true });
    F.forEach((f, i) => {
      const kn = P(f.az0, R0 + 0.3, KN), p1 = P(mixn(f.az0, f.az1, 0.5), mixn(R0, f.out, 0.8), KN + f.long * 0.46), p2 = P(mixn(f.az0, f.az1, 0.8), f.out, KN + f.long * 0.77), p3 = P(f.az1, f.tip, KN + f.long);
      const ref = sub(p1, [X0, 0, p1[2]]);
      bone(b, `${w}f${i}a`, m.bone, kn, p1, T * 1.2, T * 0.95, T * 1.08, ref);
      bone(b, `${w}f${i}b`, m.bone, p1, p2, T * 1.08, T * 0.94, T * 1.0, ref);
      bone(b, `${w}f${i}c`, m.bone, p2, p3, T * 1.0, T * 0.88, T * 0.66, ref);
    });
    // the thumb: over her ear and laid on her brow
    const t0 = P(120, 6.8, 72.4), t1 = P(82, 6.9, 75.0), t2 = P(40, 6.6, 75.6), t3 = P(2, 6.4, 76.6);
    b.loft(`${w}t1`, m.band, along([{ p: t0, x: 1.6, y: 1.6 }, { p: t1, x: 1.85, y: 1.85 }, { p: lerp3(t1, t2, 0.5), x: 1.65, y: 1.65 }, { p: t2, x: 1.9, y: 1.9 }], UP, 6, 0), { cap: [true, true] });
    b.loft(`${w}t2`, m.band, along([{ p: t2, x: 1.9, y: 1.9 }, { p: lerp3(t2, t3, 0.5), x: 1.7, y: 1.7 }, { p: t3, x: 1.2, y: 1.2 }], UP, 6, 0), { cap: [true, true] });
  }
  if (look.flame) {
    b.loft('flame', m.flame, along([{ p: [-0.6, 0, 77.4], x: 1.0, y: 1.0 }, { p: [-0.8, 0.1, 80.6], x: 2.5, y: 2.5 }, { p: [-0.4, 0.4, 84.2], x: 1.9, y: 1.9 }, { p: [0.2, -0.2, 90.4], x: 0.3, y: 0.3 }], FWD, 6, 30), { cap: [true, true] });
    b.glows.push({ a: [-0.6, 0, 79], b: [-0.3, 0, 86], r: 8, k: 1.0 });
  }
}

/** THE CLOAK, by its great folds, from the free edge of its right front round her back to the left one. Each fold: which way it hangs from her shoulders,
 * which way and how far its back stands on the floor, half the width of that back there (degrees), how deep the hollow after it. */
interface Fold { a0: number; a1: number; r: number; w: number; deep: number }
const FOLDS: readonly Fold[] = [
  { a0: -92, a1: -100, r: 18, w: 7, deep: 5 },
  { a0: -128, a1: -128, r: 23, w: 8, deep: 7 },
  { a0: -164, a1: -160, r: 35, w: 6, deep: 9 },
  { a0: 160, a1: 170, r: 43, w: 6.5, deep: 9 },
  { a0: 124, a1: 130, r: 28, w: 9, deep: 7 },
  { a0: 88, a1: 88, r: 19, w: 8, deep: 4 },
];
/** Where a column of it is, at a height; `k`: 0 at her shoulders, 1 on the floor. */
function fallOf(a0: number, a1: number, r: number, z: number): V3 {
  const k = clamp(1 - z / 47), t = k ** mixn(1.35, 2.7, clamp((r - 17) / 26));
  const az = mixn(a0, a1, clamp(1 - z / 52) ** 0.8);
  const sx = 7.0 + 2.6 * clamp((52 - z) / 30), sy = 9.4 + 1.6 * clamp((52 - z) / 12);
  const c = Math.cos(az * D), s = Math.sin(az * D), body = 1 / Math.hypot(c / sx, s / sy);
  return [-1 + c * mixn(body, r, t), s * mixn(body, r, t), z];
}
const LEVELS = [51.6, 46, 36, 24, 13, 5.5, 1.4] as const;
function cloak(b: Solid7, m: Mats): void {
  // the columns: the turned-back edge, its fold line, then the hollow, the two edges of a fold's back, the hollow ... to the other edge
  type Col = { a0: number; a1: number; r: number; deep: number; lift: number; kind: 'edge' | 'back' | 'hollow' };
  const cols: Col[] = [];
  const d = (a: number, c: number, k = 0.5): number => { let q = c - a; while (q > 180) q -= 360; while (q < -180) q += 360; return a + q * k; };
  cols.push({ a0: -96, a1: -106, r: 19.6, deep: -2.0, lift: 1.4, kind: 'edge' }, { a0: -60, a1: -76, r: 15, deep: 0, lift: 0, kind: 'edge' }, { a0: -76, a1: -88, r: 16, deep: 3, lift: 0, kind: 'hollow' });
  FOLDS.forEach((f, i) => {
    const next = FOLDS[i + 1];
    cols.push({ a0: f.a0 + 4, a1: f.a1 + f.w, r: f.r, deep: 0, lift: 0, kind: 'back' }, { a0: f.a0 - 4, a1: f.a1 - f.w, r: f.r, deep: 0, lift: 0, kind: 'back' });
    if (next) cols.push({ a0: d(f.a0, next.a0), a1: d(f.a1, next.a1), r: (f.r + next.r) / 2, deep: f.deep, lift: 0, kind: 'hollow' });
  });
  cols.push({ a0: 70, a1: 70, r: 18, deep: 2, lift: 0, kind: 'hollow' }, { a0: 50, a1: 52, r: 21, deep: 0, lift: 0, kind: 'edge' }, { a0: 88, a1: 74, r: 25, deep: -2.0, lift: 1.4, kind: 'edge' });
  // (one way round: every column's way after the one before it)
  const un = (list: number[]): number[] => list.reduce<number[]>((o, a) => { const p = o.length ? o[o.length - 1] : a; let q = a; while (q - p > 180) q -= 360; while (q - p < -180) q += 360; o.push(q); return o; }, []);
  const a0 = un(cols.map((c) => c.a0)), a1 = un(cols.map((c) => c.a1));
  const rows: V3[][] = LEVELS.map((z) => cols.map((c, j) => {
    const sink = c.deep * clamp((51 - z) / 36) ** 0.8, p = fallOf(a0[j], a1[j], c.r - sink * 0.5, z), out = norm([p[0] + 1, p[1], 0]);
    return at3(p, out, -sink * 0.6 * clamp(z / 10, 0.35) + c.lift);
  }));
  // its upper end, over her shoulders to the neck
  const top = (z: number, sx: number, sy: number, x0: number, dip: number): V3[] => cols.map((_c, j) => {
    const c = Math.cos(a0[j] * D), s = Math.sin(a0[j] * D);
    return [x0 + c * sx, s * sy, z - dip * Math.max(0, c) ** 1.2] as V3;
  });
  rows.unshift(top(53.8, 5.8, 7.4, -1.2, 0.6));
  rows.unshift(top(55.4, 4.6, 5.2, -1.8, 1.2));
  b.loft('cloak', m.lining, rows, { open: true, back: m.cloak, dk: (i, j) => {
    const k = cols[j].kind, n = cols[Math.min(cols.length - 1, j + 1)].kind;
    return k === 'back' && n === 'back' ? 0.08 : i > 1 && (k === 'hollow' || n === 'hollow') ? -0.1 : 0;
  } });
  // THE HOOD, fallen back: a heavy pocket between her shoulder blades, its rim turned over, its hollow black; the arms of the dead come out of it
  const rim = (z: number, bk: number, w: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => {
    const a = (84 + (j * 192) / 8) * D, c = Math.cos(a), s = Math.sin(a);
    return [-3.2 + c * bk, s * w, z - k * Math.max(0, -c) ** 2] as V3;
  });
  b.loft('hood', m.cloak, [rim(57.6, 9.2, 8.8, 1.8), rim(55.6, 10.4, 9.8, 2.4), rim(50, 10.6, 8.8, 3), rim(43.4, 9.4, 5.6, 3), rim(38.6, 7.4, 1.6, 2.4)], { open: true, dk: (i, j) => (i === 0 ? 0.06 : 0) + [0, 0.06, 0, -0.04, -0.1, -0.12, -0.12, -0.12][j] });
  b.loft('rim', m.lining, [rim(57.6, 9.3, 8.9, 1.8), rim(58.5, 8.6, 8.2, 1.8), rim(57.6, 7.6, 7.2, 1.8)], { open: true });
  b.loft('hollow', m.hollow, [rim(57.8, 7.8, 7.4, 1.8), rim(52, 6.4, 6.4, 1)], { open: true });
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
  // THE HAIR: parted in the middle, close to the head, and down before both shoulders
  const hr = (z: number, fr: number, bk: number, w: number, o = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, c = Math.cos(a); return Q(o + (c > 0 ? c * fr : c * bk), Math.sin(a) * w, z); });
  b.loft('hair', m.hair, [hr(-5.0, 0.2, 3.6, 4.0, -1.4), hr(-2, 0.4, 4.4, 5.0, -0.9), hr(1.4, 1.0, 4.8, 5.2, -0.4), hr(4.6, 3.4, 4.8, 5.0), hr(6.6, 3.4, 4.2, 4.2), hr(8, 1.4, 1.8, 1.6)], { cap: [true, true] });
  for (const S of [1, -1]) {
    b.loft('hair', m.hair, [[Q(4.4, S * 0.3, 6.4), Q(1, S * 4.8, 5.6)], [Q(4.0, S * 3.0, 4.6), Q(0.2, S * 5.4, 3.0)], [Q(2.3, S * 4.5, 0.6), Q(-0.8, S * 5.6, 0)], [Q(1.4, S * 4.0, -3.6), Q(-1.4, S * 5.0, -3.4)]], { open: true });
    b.loft(`lock${S}`, m.hair, along([{ p: Q(-0.2, S * 4.6, -1.6), x: 1.5, y: 1.4 }, { p: Q(0.4, S * 4.4, -7), x: 1.7, y: 1.5 }, { p: [3.4, S * 5.0, 53.2], x: 1.8, y: 1.8 }, { p: [5.4, S * 5.0, 48], x: 1.8, y: 1.9 }, { p: [4.8, S * 4.4, 42], x: 1.3, y: 1.4 }, { p: [4.6, S * 4.1, 38], x: 0.3, y: 0.4 }], FWD, 6, 30), { cap: [true, true] });
  }
}

export function buildNecro(look: Look, eye: V3): Solid7 {
  const b = new Solid7(), m = mats(b);
  b.sun = 0.6;
  gown(b, m);
  cloak(b, m);
  crown(b, m, look);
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
