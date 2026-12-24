// THE DROWNED EYE, HIS NEW BODY (floor 10): a drowned giant, waist deep in the fen. A crown of wreckage on his back, a head that is one shut maw split from
// the crown to the belly, his eye the end of his tongue, a belly of glass with the drowned in it, small eyes all over him. Not in the game: only the
// pictures' tool asks for him (tools/eye_giant_sheet.ts).
//
// His own space: X across the picture, Y up from the water, Z toward the camera; a length across is a dot. The camera looks down at 30 degrees, as the game's.
import { R7, type RGB3 } from './eye_anew';

type V = [number, number, number];
type RGB = RGB3;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => {
  const u = cl((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seven = (s: string): readonly RGB[] => s.split(' ').map(hex);
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const h3 = (x: number, y: number, z: number): number => {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
function vn(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = lerp(lerp(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), lerp(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v);
  const b = lerp(lerp(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), lerp(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v);
  return lerp(a, b, w);
}

// HIS FOUR MATERIALS, and the raw flesh within
const HIDE = seven('#05070d #0b1218 #122023 #1b322f #2a4a3c #4b6f4e #93ab74');
const GLASS = seven('#0a1214 #142420 #223a28 #3b5a30 #66803c #a5ab52 #ecdf92');
const TOOTH = R7.tooth;
const WOOD = seven('#07060b #110e15 #1f1920 #32272a #4c3a34 #73563f #a88659');
const IRON = seven('#06070c #0e1119 #191d27 #2a2c33 #453c38 #704a33 #a9754a');
const UNDER = seven('#0a0a10 #181420 #2c222c #46343a #6b5048 #967558 #cdb083');
const RAG = seven('#0a0a12 #17161f #292530 #403a3f #5f5650 #86796a #b3a68a');
const RAW = R7.raw;
const MAW = seven('#07030c #16071a #300d24 #56162b #8a2a2c #c4502f #f29a4e');
const TONGUE = seven('#0b0613 #1b0c22 #33132c #541f32 #7c3338 #a85a48 #dba27c');
const LID = R7.lid;
const GOLD = seven('#1c1412 #3d2414 #744217 #b4701e #eba632 #ffd866 #fff6c4');
const SICK = seven('#0d1a10 #1c3514 #375c17 #5f8a1c #97bd2c #d0e654 #f8ffc0');
const IRIS = seven('#2a0614 #6e1022 #c02a20 #f0601c #ffa02a #ffd650 #fff8c8');
const DUSK: RGB = hex('#cfe0d8');

const M = { hide: 0, glass: 1, tooth: 2, wood: 3, iron: 4, rag: 5, raw: 6, maw: 7, tongue: 8, lid: 9, eye: 10, arm: 11, rope: 12 } as const;

export interface Tube { pts: V[]; r0: number; r1: number; mat: number; under?: V; eyes?: number; seed?: number; club?: number; }
export interface Pose {
  /** How far his head has split, 0 to 1. */
  open: number;
  /** The way he faces, turned about his own height; how he leans (across and toward the camera, by height). */
  yaw?: number;
  lean?: [number, number];
  /** Sunk this deep. */
  sink?: number;
  tubes: Tube[];
  tongue?: V[];
  /** The middle of the eye's ball is the tongue's end. Its look, across and up; how far its lids are open. */
  look?: [number, number];
  lids?: number;
  eyeR?: number;
  /** His small eyes: open 0 to 1; and the light in his belly, its strength and how sick it is; in his throat. */
  small?: number;
  belly?: number;
  sick?: number;
  throat?: number;
  bulge?: number;
  /** His clock, seconds: everything that moves of itself goes round once in LOOP, so that a loop of him closes. */
  t?: number;
  /** His end: how far he has melted, 0 to 1; and how far the light in him has gone out. */
  melt?: number;
  /** A tone lower all over (under the water). */
  dim?: number;
  /** His small eyes only told (`anchors`), not painted: the game lays them on. */
  lidsOnly?: boolean;
  /** His tongue, his eye and his tentacles alone (seen from inside him, or trailing). */
  only?: boolean;
  /** The great eye without its tongue. */
  bareEye?: boolean;
  /** Without what stands behind. */
  bare?: boolean;
}
export interface Pic { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray; z: Float32Array; eye?: [number, number]; mouth?: [number, number]; /** his small eyes: across, down, how large, their slant, which */ anchors?: number[][]; /** places of his own on the picture */ at?: Record<string, [number, number]>; }

export const LOOP = 3.2;
const C30 = Math.cos(Math.PI / 6);
/** A point of the world on the picture, from his middle at the water. */
export const seen = (p: V): [number, number] => [p[0], p[2] * 0.5 - p[1] * C30];

export function spline(pts: V[], n: number): V[] {
  const out: V[] = [];
  const P = (i: number): V => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(f));
    const t = f - i;
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    out.push([0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)) as V);
  }
  return out;
}
interface Seg { a: V; b: V; ab: V; l2: number; r0: number; r1: number; s0: number; s1: number; }
interface TubeS { segs: Seg[]; c: V; R: number; mat: number; len: number; under: V[]; t: Tube; pts: V[]; rad: number[] }
function tubeOf(t: Tube): TubeS {
  const n = t.mat === M.arm ? 34 : 22;
  const pts = spline(t.pts, n);
  let len = 0;
  const at = [0];
  for (let i = 1; i <= n; i++) at.push((len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])));
  const rad = at.map((s) => {
    const k = s / len;
    return lerp(t.r0, t.r1, Math.pow(k, 0.85)) * (1 + 0.05 * Math.sin(k * 19 + (t.seed ?? 0)));
  });
  const segs: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1];
    const ab: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    segs.push({ a, b, ab, l2: ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1, r0: rad[i], r1: rad[i + 1], s0: at[i], s1: at[i + 1] });
  }
  const c: V = [0, 0, 0];
  for (const p of pts) for (let m = 0; m < 3; m++) c[m] += p[m] / pts.length;
  let R = 0;
  pts.forEach((p, i) => (R = Math.max(R, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + rad[i])));
  // (its underside: inside of its curl, else as told)
  const under = pts.map((p, i): V => {
    const a = pts[Math.max(0, i - 3)], b = pts[Math.min(n, i + 3)];
    let u: V = [a[0] + b[0] - 2 * p[0], a[1] + b[1] - 2 * p[1], a[2] + b[2] - 2 * p[2]];
    const U = t.under ?? [0, -0.3, 1];
    const l = Math.hypot(...u);
    u = [u[0] * 0.1 + U[0] * 1.5, u[1] * 0.1 + U[1] * 1.5, u[2] * 0.1 + U[2] * 1.5];
    void l;
    const T: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const tl = Math.hypot(...T) || 1;
    const d = (u[0] * T[0] + u[1] * T[1] + u[2] * T[2]) / tl / tl;
    u = [u[0] - T[0] * d, u[1] - T[1] * d, u[2] - T[2] * d];
    const ul = Math.hypot(...u) || 1;
    return [u[0] / ul, u[1] / ul, u[2] / ul];
  });
  return { segs, c, R, mat: t.mat, len, under, t, pts, rad };
}

const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): number => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
  const k0 = Math.sqrt(a * a + b * b + c * c);
  const k1 = Math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2);
  return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(rx, ry, rz);
};

/** One soldier of the drowned: his middle, how he is turned, how he swims. */
interface Man { c: V; rot: number; tilt: number; k: number; seed: number }
const MEN: Man[] = [
  { c: [-20, 62, 51], rot: 0.15, tilt: 0.12, k: 1.3, seed: 1 },
  { c: [42, 54, 45], rot: -0.35, tilt: -0.5, k: 1.18, seed: 2 },
  { c: [-62, 46, 36], rot: 0.5, tilt: -0.35, k: 1.1, seed: 3 },
  { c: [68, 72, 22], rot: -0.4, tilt: 0.4, k: 0.95, seed: 4 },
  { c: [12, 28, 48], rot: 0.1, tilt: -0.95, k: 1.1, seed: 5 },
  { c: [-32, 18, 46], rot: 0.3, tilt: 0.95, k: 1.05, seed: 6 },
  { c: [52, 14, 40], rot: -0.3, tilt: 0.45, k: 1, seed: 7 },
  { c: [10, 86, 38], rot: 0, tilt: 2.8, k: 0.9, seed: 8 },
  { c: [-50, 86, 22], rot: 0.3, tilt: 0.7, k: 0.9, seed: 9 },
  { c: [28, 92, 4], rot: -0.2, tilt: -0.9, k: 0.8, seed: 10 },
  { c: [-78, 72, 4], rot: 0.6, tilt: 1.9, k: 0.85, seed: 11 },
  { c: [-2, 0, 38], rot: 0.4, tilt: 2.5, k: 0.95, seed: 12 },
];

export function paintGiant(pose: Pose, W = 460, H = 340, ax = 230, ay = 270): Pic {
  const t = pose.t ?? 0;
  const TT = (t / LOOP) * Math.PI * 2;
  const melt = pose.melt ?? 0;
  // (his jaws grind)
  const open = pose.open > 0.3 ? pose.open + 0.035 * Math.sin(TT) + 0.018 * Math.sin(TT * 2 + 1) : pose.open;
  const yaw = pose.yaw ?? 0;
  const [lx, lz] = pose.lean ?? [0, 0];
  const sink = pose.sink ?? 0;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  // (the world into his own space, and back: turned about his height, leaned by it)
  const into = (x: number, y: number, z: number, o: V): void => {
    const Y = y + sink;
    const k = cl(Y / 200, 0, 1.4);
    let X = x - lx * k * k;
    const Z = z - lz * k * k;
    // (melting, he spreads and sinks into himself, in runs)
    const mm = melt > 0 ? melt * (0.75 + 0.5 * vn(X * 0.045, 3, Z * 0.045)) : 0;
    if (mm) X /= 1 + 0.5 * mm * cl(1 - Y / 150);
    o[0] = X * cyw - Z * syw;
    o[1] = mm ? Y / Math.max(0.12, 1 - 0.8 * mm) : Y;
    o[2] = X * syw + Z * cyw;
  };
  const out = (p: V): V => {
    const k = cl(p[1] / 200, 0, 1.4);
    return [p[0] * cyw + p[2] * syw + lx * k * k, p[1] - sink, -p[0] * syw + p[2] * cyw + lz * k * k];
  };
  const TH = 0.5 * open, PH = -0.72 * open;
  // (opened, the halves of his head unfold: a sixth larger than shut)
  const JS = 1 + 0.17 * cl(open);
  const [ct, st, cp, sp] = [Math.cos(TH), Math.sin(TH), Math.cos(PH), Math.sin(PH)];
  const HX = 12 * open, HY = 84;
  // (a jaw's own place: the shut head's right half; the left is its twin)
  const jaw = (ax0: number, y: number, z: number, o: V): void => {
    // ax0: across, away from the split on this side
    const X = (ax0 - HX) / JS, Y = (y - HY) / JS;
    const x1 = X * ct - Y * st, y1 = X * st + Y * ct;
    const zf = 6 + (z - 6 - 20 * open) / JS;
    o[0] = x1 * cp + (zf - 6) * sp;
    o[1] = y1 + HY;
    o[2] = -x1 * sp + (zf - 6) * cp + 6;
  };
  const unjaw = (q: V, s: number): V => {
    const x1 = q[0] * cp - (q[2] - 6) * sp, z = (q[0] * sp + (q[2] - 6) * cp) * JS + 6 + 20 * open;
    const y1 = q[1] - HY;
    return [s * ((x1 * ct + y1 * st) * JS + HX), (-x1 * st + y1 * ct) * JS + HY, z];
  };
  const skull = (x: number, y: number, z: number): number => {
    // (a long sagging hood: throat pouch, cheeks, a skull bowed over)
    let d = ell(x, y, z, 0, 124, 20, 43, 56, 40);
    d = smin(d, ell(x, y, z, 0, 194, 18, 47, 62, 42), 22);
    d = smin(d, ell(x, y, z, 0, 246, 30, 27, 34, 30), 20);
    return d;
  };
  const rimZ = (y: number): number => {
    // the split's own edge: the front of the shut head
    let z = 80;
    for (let i = 0; i < 40; i++) {
      const d = skull(0, y, z);
      if (d < 0.3) break;
      z -= d * 0.9;
    }
    return z;
  };
  interface Tooth { a: V; b: V; r: number }
  const teeth: Tooth[][] = [[], []];
  for (let s = 0; s < 2; s++) {
    let y = 92 + s * 4;
    let i = 0;
    while (y < 274) {
      const big = h3(i, s, 5);
      const L = ((y > 246 ? 9 : 13) + big * 14 * (y > 130 ? 1 : 0.7)) * (1 + 0.35 * open);
      const z = rimZ(y);
      teeth[s].push({ a: [3, y, z - 4], b: [-L * (0.72 - 0.05 * open), y - 2 + (h3(i, s, 6) - 0.62) * 9, z + 2 + L * 0.32], r: 2.6 + big * 1.9 });
      // (a second row behind)
      if (i % 2) teeth[s].push({ a: [8, y + 4, z - 17], b: [-L * 0.55, y + 2, z - 13], r: 2.4 });
      if (open > 0.3 && y > 118 && i % 3) teeth[s].push({ a: [5, y, 6 - 24 * Math.sqrt(Math.max(0, 1 - ((y - 192) / 82) ** 2))], b: [-L * 0.75, y - 3 + big * 4, 2 - 20 * Math.sqrt(Math.max(0, 1 - ((y - 192) / 82) ** 2))], r: 2.6 + big });
      y += 6.2 + big * 5;
      i++;
    }
  }
  const tubes = pose.tubes.map(tubeOf);
  const tongue = pose.tongue ? tubeOf({ pts: pose.tongue, r0: 19, r1: 12, mat: M.tongue, under: [0, -1, 0.4] }) : null;
  // (BARBS along the tongue, both sides of it, laid back: what it takes hold of does not slide off again)
  const barbs: { a: V; b: V; r: number }[] = [];
  if (tongue) for (let i = 3; i < tongue.pts.length - 3; i++) {
    const p = tongue.pts[i], g = tongue.segs[i], r = tongue.rad[i], U = tongue.under[i], l = Math.sqrt(g.l2);
    const T: V = [g.ab[0] / l, g.ab[1] / l, g.ab[2] / l];
    const B: V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]];
    for (const s of [-1, 1]) {
      if (h3(i, s, 41) > 0.86) continue;
      const L = 7 + h3(i, s, 42) * 8;
      const at1 = (k: number, back: number): V => [0, 1, 2].map((m) => p[m] + B[m] * s * k - T[m] * back - U[m] * k * 0.25) as V;
      barbs.push({ a: at1(r * 0.8, 0), b: at1(r + L, L * 0.9), r: 2.9 });
    }
  }
  const eR = pose.eyeR ?? 25;
  const EC: V = pose.tongue ? pose.tongue[pose.tongue.length - 1] : [0, 0, 0];
  const lids = pose.lids ?? 1;

  // THE WRECKAGE on his back: [what, from, to, thick]
  interface Stick { a: V; b: V; r: number; mat: number; tip?: number }
  const sticks: Stick[] = [];
  const boxes: { c: V; h: V; tilt: number; turn: number; mat: number; hollow?: boolean }[] = [];
  const sails: { a: V; b: V; w: number; h: number; seed: number }[] = [];
  if (!pose.bare) {
    const sw = Math.sin(TT - 0.9) * 3 + Math.sin(TT * 2) * 0.8;
    // the siege tower's top, over his left
    boxes.push({ c: [-122 + sw, 196, -42], h: [25, 40, 20], tilt: 0.2, turn: 0.45, mat: M.wood, hollow: true });
    // two broken masts and a yard, over his right
    sticks.push({ a: [84, 130, -40], b: [130 + sw, 258, -58], r: 5, mat: M.wood });
    sticks.push({ a: [92, 226, -44], b: [168 + sw, 196, -44], r: 3, mat: M.wood });
    sticks.push({ a: [128, 120, -30], b: [176 + sw, 212, -50], r: 3.6, mat: M.wood });
    sails.push({ a: [96, 224, -43], b: [160 + sw, 198, -43], w: 60, h: 52, seed: 3 });
    // the spears and pikes between, a crooked fan
    for (let i = 0; i < 15; i++) {
      const u = -72 + i * 10.4 + (h3(i, 1, 1) - 0.5) * 9;
      const L = 54 + h3(i, 2, 1) * 42;
      const ang = u * 0.0065 + (h3(i, 3, 1) - 0.5) * 0.35;
      const z = -52 - h3(i, 4, 1) * 14;
      sticks.push({ a: [u, 172, z], b: [u + Math.sin(ang) * L + sw, 172 + Math.cos(ang) * L, z - 6], r: 1.7, mat: M.wood, tip: h3(i, 5, 1) > 0.25 ? 1 : 0 });
    }
    // stakes out of his shoulders
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1;
      const u = s * (96 + i * 6);
      sticks.push({ a: [u, 150, -20], b: [u + s * (24 + i * 4), 196 + h3(i, 7, 1) * 24, -28], r: 2.4, mat: M.wood });
    }
  }
  const shields: { c: V; n: V; r: number }[] = pose.bare ? [] : [
    { c: [-88, 176, 12], n: [-0.35, 0.5, 0.8], r: 15 }, { c: [103, 170, 14], n: [0.45, 0.45, 0.77], r: 13 }, { c: [-112, 148, 18], n: [-0.6, 0.1, 0.8], r: 12 }, { c: [80, 188, 2], n: [0.2, 0.7, 0.68], r: 11 },
  ];
  // the chain across his breast, and its anchor (rings along it)
  const CH = pose.bare ? [] : spline([[-104, 170, 22], [-78, 140, 40], [-58, 108, 60], [-54, 84, 74]], 60);

  const FLAPS: number[][] = [];
  for (let i = 0; i < 15; i++) {
    if (h3(i, 9, 31) > 0.78) continue;
    const x = -84 + i * 12 + (h3(i, 1, 31) - 0.5) * 7;
    const mid = Math.exp(-((x / 34) ** 2));
    const top = 116 - Math.abs(x) * 0.12;
    FLAPS.push([x, top, top - (12 + h3(i, 2, 31) * 44 + Math.abs(x) * 0.36) * (1 - 0.55 * mid), 12 + 58 * Math.sqrt(Math.max(0, 1 - (x / 92) ** 2)), 4 + h3(i, 3, 31) * 3.5]);
  }
  // WHAT HANGS OFF HIS SHOULDERS down past his sides, into the water: strips of him, none alike
  const RAGS: number[][] = [];
  for (let i = 0; i < 11; i++) {
    const s = i % 2 ? 1 : -1, u = 66 + h3(i, 1, 51) * 44;
    RAGS.push([s * u, 128 - (u - 66) * 0.25, h3(i, 2, 51) < 0.4 ? -14 : 14 + h3(i, 3, 51) * 34, -8 + h3(i, 4, 51) * 46, 8 + h3(i, 5, 51) * 7, i, s * (4 + h3(i, 6, 51) * 16)]);
  }
  const q: V = [0, 0, 0], j: V = [0, 0, 0];
  let mat = 0, jawS = 0, tubeI = -1;
  const bulge = pose.bulge ?? 0;
  let part = 0;
  const sdMan = (x: number, y: number, z: number): number => {
    let best = 99;
    for (const m of MEN) {
      const dx = x - m.c[0] - Math.sin(TT + m.seed) * 3, dy = y - m.c[1] - Math.sin(TT + m.seed * 2) * 3, dz = z - m.c[2];
      const far = Math.sqrt(dx * dx + dy * dy + dz * dz) - 27 * m.k;
      if (far > best) continue;
      const a = m.tilt * 0.75 + Math.sin(TT + m.seed * 3) * 0.12;
      const ca = Math.cos(a), sa = Math.sin(a), cr = Math.cos(m.rot), sr = Math.sin(m.rot);
      let X = (dx * ca + dy * sa) / m.k;
      const Y = (-dx * sa + dy * ca) / m.k;
      let Z = dz / m.k;
      const X2 = X * cr + Z * sr;
      Z = -X * sr + Z * cr;
      X = X2;
      const cap = (ax1: number, ay1: number, az1: number, bx: number, by: number, bz: number, r: number): number => {
        const ux = bx - ax1, uy = by - ay1, uz = bz - az1;
        const k = cl(((X - ax1) * ux + (Y - ay1) * uy + (Z - az1) * uz) / (ux * ux + uy * uy + uz * uz));
        return Math.hypot(X - ax1 - ux * k, Y - ay1 - uy * k, Z - az1 - uz * k) - r;
      };
      // (they tread: arms and legs go slowly)
      const g = h3(m.seed, 1, 9) + 0.28 * Math.sin(TT * 2 + m.seed), g2 = h3(m.seed, 2, 9) + 0.28 * Math.sin(TT * 2 + 2 + m.seed * 2);
      let d = ell(X, Y, Z, 0, 2, 0, 5.4, 8, 3.8);
      let pt = 0;
      const head = ell(X, Y, Z, 0, 13.6, 0.8, 3.7, 4.6, 4);
      if (head < d) { d = head; pt = 1; }
      const helm = Math.min(ell(X, Y, Z, 0, 16.6, 0, 4.9, 3.8, 5), cap(-6.2, 15, 1, 6.2, 15, 1, 1)); // brimmed
      if (helm < d) { d = helm; pt = 2; }
      const hands = Math.min(Math.hypot(X + 13, Y - 9 - g * 17, Z - 6), Math.hypot(X - 15, Y + 5 - g2 * 22, Z - 5)) - 2.2;
      if (hands < d) { d = hands; pt = 1; }
      d = Math.min(d, cap(-5, 7, 0, -11, 2 + g * 13, 3, 1.9), cap(-11, 2 + g * 13, 3, -13, 9 + g * 17, 6, 1.6));
      d = Math.min(d, cap(5, 7, 0, 11, 1 + g2 * 9, 3, 1.9), cap(11, 1 + g2 * 9, 3, 15, -5 + g2 * 22, 5, 1.6));
      d = Math.min(d, cap(-2.6, -5, 0, -4 - g * 3, -14, 2, 2.3), cap(-4 - g * 3, -14, 2, -3 - g * 5, -23, -2, 1.8));
      d = Math.min(d, cap(2.6, -5, 0, 5 + g2 * 3, -13, 3, 2.3), cap(5 + g2 * 3, -13, 3, 4 + g2 * 7, -21, -3, 1.8));
      if (d * m.k < best) { best = d * m.k; part = d < Math.min(head, helm, hands) ? 0 : pt; }
    }
    return best;
  };
  /** The nearest of him to a point of the world; what it is in `mat`. */
  const D = (wx: number, wy: number, wz: number): number => {
    into(wx, wy, wz, q);
    const x = q[0], y = q[1], z = q[2];
    const X = Math.abs(x);
    let d = 1e9;
    if (!pose.only) {
    // HIS TRUNK: belly, waist, breast, hunched shoulders, his back
    const br = 1 + 0.03 * Math.sin(TT + 0.6);
    let b = ell(x, y, z, 0, 42, 14, 90 * br, 62 * br, 60 * br);
    b = smin(b, ell(x, y, z, 0, -34, 4, 104, 50, 72), 26);
    b = smin(b, ell(x, y, z, 0, 118, -14, 78, 52, 44), 20);
    const sh = ell(X, y, z, 86, 138, -14, 42, 34, 38);
    b = smin(b, sh, 24);
    b = smin(b, ell(x, y, z, 0, 150, -44, 88, 42, 34), 26);
    // (the hollow his opened throat goes down into)
    if (open > 0.05) b = -smin(-b, ell(x, y, z, 0, 128, 34, 40 * open, 58, 44), 8);
    if (b < 14) {
      // HIS SKIN HANGS: long folds that run down him and end in lips; nothing evenly spaced
      const clear = sm(112, 82, y) * sm(84, 66, X) * sm(-10, 14, z);
      const f = Math.abs(vn(x * 0.052 + 7, y * 0.012, z * 0.052) - 0.5) * 2;
      const f2 = Math.abs(vn(x * 0.12, y * 0.03 + 9, z * 0.12) - 0.5) * 2;
      const f3 = vn(x * 0.03, y * 0.06, z * 0.03 + 5);
      b += (3.6 - Math.min(1, f * 3) * 6 - Math.min(1, f2 * 2.4) * 2.2 - f3 * 4) * (1 - 0.86 * clear) * 0.8;
      if (bulge) {
        // A FACE AND TWO HANDS PRESS OUT against the skin from within
        const f1 = sm(0, 20, z) * bulge;
        const hx = x + 30, hy = y - 64;
        let p1 = 8 * Math.exp(-(hx * hx + hy * hy * 0.7) / 62);
        p1 -= 3.4 * (Math.exp(-((hx - 3) ** 2 + (hy - 2) ** 2) / 3.4) + Math.exp(-((hx + 3) ** 2 + (hy - 2) ** 2) / 3.4) + Math.exp(-(hx ** 2 / 5 + (hy + 5) ** 2 / 3)));
        for (const s of [-1, 1]) {
          p1 += 6 * Math.exp(-((hx - s * 19) ** 2 + (hy + 5) ** 2) / 26);
          for (let q = -1; q <= 1; q++) p1 += 3.4 * Math.exp(-((hx - s * 19 - q * 4) ** 2 / 2.2 + (hy - 3) ** 2 / 15));
        }
        b -= p1 * f1;
      }
    }
    d = b;
    mat = M.hide;
    // WHAT MELTS OFF HIS BREAST: long lips of hide hanging down over the glass, drops at their ends
    if (z > -10 && y < 130) {
      for (let i = 0; i < FLAPS.length; i++) {
        const o = FLAPS[i];
        if (Math.abs(x - o[0]) > 22) continue;
        const h = cl((o[1] - y) / (o[1] - o[2]));
        const zz = lerp(o[3] * 0.62, o[3], Math.min(1, h * 1.8)) - 2;
        const e = Math.hypot(x - o[0] - Math.sin(h * 4 + i) * 2.5, y - lerp(o[1], o[2], h), z - zz) - lerp(o[4], 2.2, Math.pow(h, 0.7)) - (h > 0.9 ? 1.8 : 0);
        if (e < d + 6) d = smin(d, e, 6);
      }
    }
    jawS = 0;
    tubeI = -1;
    if (open > 0.05 && ell(x, y, z, 0, 128, 34, 40 * open + 5, 63, 49) < 0 && b > -8 && y > 72) mat = M.maw;
    if (y < 140 && X > 40) for (const o of RAGS) {
      if (Math.abs(x - o[0]) > 40) continue;
      const h = cl((o[1] - y) / (o[1] - o[2]));
      const w = lerp(o[4], 3.4, Math.pow(h, 0.8)) * (0.8 + 0.4 * vn(y * 0.07, o[5], 2));
      const e = Math.hypot((x - o[0] - o[6] * h - Math.sin(y * 0.045 + o[5] + TT) * 3 * h) * 0.8, y - lerp(o[1], o[2], h), z - o[3]) - w - (h > 0.93 && o[2] > 0 ? 2.4 : 0);
      if (e < d + 10) { if (e < d) { mat = M.hide; jawS = 0; } d = smin(d, e * 0.9, 10); }
    }
    // HIS HEAD, one half after the other
    for (let s = -1; s <= 1; s += 2) {
      const xs = x * s;
      if (xs < -70 && open > 0.3) continue;
      jaw(xs, y, z, j);
      const jx = j[0], jy = j[1], jz = j[2];
      let k = skull(jx, jy, jz) * JS;
      if (k > d + 24) continue;
      const cav = ell(jx, jy, jz, 0, 186, 22, 35, 80, 30);
      const skin = k;
      if (k < 12) {
        const f = Math.abs(vn(jx * 0.06 + s * 9, jy * 0.013, jz * 0.06) - 0.5) * 2;
        const f2 = Math.abs(vn(jx * 0.13, jy * 0.03, jz * 0.13 + s * 5) - 0.5) * 2;
        k += (3 - Math.min(1, f * 3) * 5.2 - Math.min(1, f2 * 2.2) * 2) * sm(2, 16, jx);
        // (the lip of the split: a thick wet rim)
        k -= (1 + 4.5 * vn(jy * 0.09, jz * 0.09, s)) * Math.exp(-((jx - 3) ** 2) / 14);
        k += open * 7 * sm(0.55, 0.85, vn(jy * 0.075, 3, s * 5)) * sm(16, 2, jx) * sm(130, 170, jy);
      }
      let m: number = k > -2.6 ? M.hide : M.raw;
      const cut = -jx + 0.4;
      if (cut > k) { k = cut; m = open > 0.05 || jy < 250 ? M.raw : M.hide; }
      if (open > 0.05) {
        const c = -cav;
        if (c > k - 3) m = M.maw;
        k = -smin(-k, cav, 5);
      }
      if (skin > -3.5 && jx < (0.8 + 4.5 * vn(jy * 0.11, 1, s * 7)) * sm(278, 230, jy) && m === M.hide) m = M.raw;
      const nd = smin(d, k, y < 128 ? 14 : 6);
      if (k < d) { mat = m; jawS = s; }
      d = nd;
      // its teeth
      if (Math.abs(jx) < 40) {
        const T = teeth[s < 0 ? 0 : 1];
        for (const o of T) {
          if (Math.abs(jy - o.a[1]) > 16) continue;
          const ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], uz = o.b[2] - o.a[2];
          const h = cl(((jx - o.a[0]) * ux + (jy - o.a[1]) * uy + (jz - o.a[2]) * uz) / (ux * ux + uy * uy + uz * uz));
          const e = Math.hypot(jx - o.a[0] - ux * h, jy - o.a[1] - uy * h, jz - o.a[2] - uz * h) - o.r * (1 - h * 0.86);
          if (e < d) { d = e; mat = M.tooth; jawS = s; }
        }
      }
    }
    // THE WRECKAGE
    for (const o of sticks) {
      const ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], uz = o.b[2] - o.a[2];
      const h = cl(((x - o.a[0]) * ux + (y - o.a[1]) * uy + (z - o.a[2]) * uz) / (ux * ux + uy * uy + uz * uz));
      const tip = o.tip && h > 0.86 ? 1 + 2.1 * (1 - Math.abs(h - 0.9) / 0.1) * (h < 0.9 ? 1 - (0.9 - h) / 0.04 : 1) : 1;
      const e = Math.hypot(x - o.a[0] - ux * h, y - o.a[1] - uy * h, z - o.a[2] - uz * h) - o.r * Math.max(0.3, tip);
      if (e < d) { d = e; mat = o.tip && h > 0.84 ? M.iron : o.mat; }
    }
    for (const o of boxes) {
      const dx = x - o.c[0], dy = y - o.c[1], dz = z - o.c[2];
      const far = Math.sqrt(dx * dx + dy * dy + dz * dz) - 62;
      if (far > d) continue;
      const cz = Math.cos(o.tilt), sz = Math.sin(o.tilt), cy = Math.cos(o.turn), sy = Math.sin(o.turn);
      const bx = dx * cz - dy * sz * -1, by = dx * -sz + dy * cz;
      const X1 = bx * cy + dz * sy, Z1 = -bx * sy + dz * cy;
      const bb = (px: number, py: number, pz: number, hx: number, hy: number, hz: number): number => {
        const a = Math.abs(px) - hx, c = Math.abs(py) - hy, e = Math.abs(pz) - hz;
        return Math.hypot(Math.max(a, 0), Math.max(c, 0), Math.max(e, 0)) + Math.min(Math.max(a, c, e), 0);
      };
      const ax1 = Math.abs(X1), az1 = Math.abs(Z1);
      // four posts, floors, battlements gnawed off, planking with gaps
      let e = bb(ax1 - o.h[0], by, az1 - o.h[2], 2.6, o.h[1] + 4, 2.6);
      e = Math.min(e, bb(X1, by - 14, Z1, o.h[0] + 4, 2, o.h[2] + 4), bb(X1, by + 16, Z1, o.h[0], 2, o.h[2]));
      const cr = Math.floor((X1 + 40) / 9), crz = Math.floor((Z1 + 40) / 9);
      const topH = 31 + (h3(cr, crz, 21) > 0.45 ? 9 : 0) - h3(cr, 3, 22) * 6;
      const wall = Math.min(bb(X1, by - 23, az1 - o.h[2] - 3, o.h[0] + 4, Math.max(2, topH - 23), 1.4), bb(ax1 - o.h[0] - 3, by - 23, Z1, 1.4, Math.max(2, topH - 23), o.h[2] + 4));
      e = Math.min(e, wall);
      const pl = Math.floor((X1 + 50) / 6.5);
      if (h3(pl, Math.floor((by + 60) / 15), 23) > 0.3) e = Math.min(e, bb(X1, by + 14, az1 - o.h[2], o.h[0], 26, 1.2) + 0.6 * (Math.abs(((X1 + 50) / 6.5) % 1 - 0.5) > 0.42 ? 2 : 0));
      const pz = Math.floor((Z1 + 50) / 6.5);
      if (h3(pz, 2, 24) > 0.4) e = Math.min(e, bb(ax1 - o.h[0], by + 14, Z1, 1.2, 26, o.h[2]));
      // (a cross brace)
      const br = Math.abs(X1 * 0.77 + (by + 14) * 0.64) - 1.8;
      e = Math.min(e, Math.max(br, bb(X1, by + 14, Z1 - o.h[2] - 2, o.h[0], 26, 2)));
      e *= 0.7;
      if (e < d) { d = e; mat = M.wood; }
    }
    for (const o of sails) {
      const ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1];
      const h = cl((x - o.a[0]) / ux);
      const top = o.a[1] + uy * h, px = o.a[0] + ux * h;
      const len = o.h * (0.35 + 0.65 * vn(h * 5.3, 1, o.seed)) * (vn(h * 11, 4, o.seed) > 0.24 ? 1 : 0.3);
      const dn = top - y;
      const wob = Math.sin(dn * 0.09 + h * 7 + TT * 2) * 3 * (dn / 40);
      const e = Math.max(Math.abs(z - o.a[2] - wob) - 1, dn - len, -dn, Math.abs(x - px)) * 0.6;
      if (e < d) { d = e; mat = M.rag; }
    }
    for (const o of shields) {
      const dx = x - o.c[0], dy = y - o.c[1], dz = z - o.c[2];
      const up = dx * o.n[0] + dy * o.n[1] + dz * o.n[2];
      const r = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - up * up));
      const e = Math.max(r - o.r, Math.abs(up + r * r * 0.012) - 1.8) * 0.8;
      const boss = Math.hypot(r, up - 1) - 4.4;
      if (Math.min(e, boss) < d) { d = Math.min(e, boss); mat = boss < e || r > o.r - 2.6 ? M.iron : M.wood; }
    }
    if (CH.length && x < -34 && z > 5 && y < 184 && y > 50) {
      for (let i = 0; i < CH.length; i += 3) {
        const c = CH[i];
        const e = Math.hypot(x - c[0], y - c[1], z - c[2]) - (i % 2 ? 2.6 : 3.4);
        if (e < d) { d = e; mat = M.iron; }
      }
      // the anchor: shank, stock, arms
      const X1 = x + 54, Y1 = y - 60, Z1 = z - 73;
      const shank = Math.max(Math.abs(X1) - 2.2, Math.abs(Y1 - 6) - 19, Math.abs(Z1) - 2.2);
      const stock = Math.max(Math.abs(X1) - 11, Math.abs(Y1 - 20) - 2, Math.abs(Z1) - 2);
      const arc = Math.max(Math.abs(Math.hypot(X1, Y1 - 3) - 16) - 2.4, Y1 + 2, Math.abs(Z1) - 2.6);
      const e = Math.min(shank, stock, arc) * 0.85;
      if (e < d) { d = e; mat = M.iron; }
    }
    }
    // HIS TENTACLES (in the world's own space: some stand apart from him)
    for (let i = 0; i < tubes.length; i++) {
      const T = tubes[i];
      const far = Math.hypot(wx - T.c[0], wy - T.c[1], wz - T.c[2]) - T.R;
      if (far > d + 10) continue;
      let e = 1e9;
      for (const g of T.segs) {
        const h = cl(((wx - g.a[0]) * g.ab[0] + (wy - g.a[1]) * g.ab[1] + (wz - g.a[2]) * g.ab[2]) / g.l2);
        const c = Math.hypot(wx - g.a[0] - g.ab[0] * h, wy - g.a[1] - g.ab[1] * h, wz - g.a[2] - g.ab[2] * h) - (g.r0 + (g.r1 - g.r0) * h);
        if (c < e) e = c;
      }
      if (e < d) { mat = T.mat; tubeI = i; jawS = 0; }
      d = T.t.club ? smin(d, e, T.t.club) : Math.min(d, e);
    }
    if (tongue) {
      let e = 1e9;
      for (const g of tongue.segs) {
        const h = cl(((wx - g.a[0]) * g.ab[0] + (wy - g.a[1]) * g.ab[1] + (wz - g.a[2]) * g.ab[2]) / g.l2);
        const c = Math.hypot(wx - g.a[0] - g.ab[0] * h, wy - g.a[1] - g.ab[1] * h, wz - g.a[2] - g.ab[2] * h) - (g.r0 + (g.r1 - g.r0) * h);
        if (c < e) e = c;
      }
      // (rings of muscle, gathered)
      if (pose.bareEye) e = 99;
      if (e < d + 3) { d = Math.min(d, e); if (e <= d) { mat = M.tongue; tubeI = -2; } }
      if (e < 24) for (const o of barbs) {
        const ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], uz = o.b[2] - o.a[2];
        const h = cl(((wx - o.a[0]) * ux + (wy - o.a[1]) * uy + (wz - o.a[2]) * uz) / (ux * ux + uy * uy + uz * uz));
        const c = Math.hypot(wx - o.a[0] - ux * h, wy - o.a[1] - uy * h, wz - o.a[2] - uz * h) - o.r * (1 - h * 0.88);
        if (c < d) { d = c; mat = M.tooth; tubeI = -2; }
      }
      // THE GREAT EYE: its ball, thick lids drawn out to two corners
      const ex = wx - EC[0], ey = wy - EC[1], ez = wz - EC[2];
      const ball = ell(ex, ey, ez, 0, 0, 0, eR * 1.42, eR, eR);
      if (ball < d + 34) {
        const lid = ell(ex, ey, ez, 0, 0, -2, eR * (lids < 0.15 ? 2.05 : 1.74), eR * 1.2, eR * 1.14);
        // (what is between the lids, seen from the camera: up the picture)
        const pv = ey * C30 - ez * 0.5;
        const ux = ex / (eR * 1.56);
        const gap = eR * 0.92 * lids * Math.max(0, 1 - ux * ux) - Math.abs(pv - 1);
        const front = ey * 0.5 + ez * C30;
        const cutd = front > -4 ? -gap : 9;
        const L = Math.max(lid - 1.5 * Math.exp(-((cutd - 2) ** 2) / 6), -cutd * -1 < 0 ? -9 : -9, gap > 0 && front > -4 ? Math.min(gap, 12) : -99);
        if (L < d) { d = L; mat = M.lid; tubeI = -3; }
        if (ball < d) { d = ball; mat = M.eye; tubeI = -3; }
      }
    }
    return d * 0.82;
  };

  const pic: Pic = { w: W, h: H, ax, ay, d: new Uint8ClampedArray(W * H * 4), z: new Float32Array(W * H).fill(-1e9), anchors: [] };
  const put = (i: number, k: number, c: RGB): void => {
    const o = (k * W + i) * 4;
    pic.d[o] = c[0]; pic.d[o + 1] = c[1]; pic.d[o + 2] = c[2]; pic.d[o + 3] = 255;
  };
  const mats = new Int8Array(W * H).fill(-1);
  // the ray: down the picture's own depth
  const RY = -0.5, RZ = -C30;
  const START = 400;
  const N: V = [0, 0, 0];
  const throat = pose.throat ?? 0.8, belly = pose.belly ?? 1, sick = pose.sick ?? 0;
  const FIRE = sick > 0.5 ? SICK : GOLD;
  const LG: V = [0, 0, 0];
  const depth = (i: number, k: number): number => pic.z[k * W + i];
  const LD: V = [-0.5, 0.74, 0.45];
  for (let k = 0; k < H; k++) {
    for (let i = 0; i < W; i++) {
      const X = i + 0.5 - ax;
      const S = -(k + 0.5 - ay);
      // a point of the picture's plane: up the picture S; along the ray from START
      let s = 0;
      const ox = X, oy = S * C30 + START * 0.5, oz = -S * 0.5 + START * C30;
      let hit = false;
      let d = 0;
      for (let n = 0; n < 140; n++) {
        d = D(ox, oy + RY * s, oz + RZ * s);
        if (d < 0.35) { hit = true; break; }
        s += Math.max(0.45, d);
        if (s > 660) break;
      }
      const wy = oy + RY * s;
      if (!hit || wy < -22) continue;
      const wx = ox, wz = oz + RZ * s;
      D(wx, wy, wz);
      const m = mat, js = jawS, ti = tubeI;
      const E = m === M.eye ? 0.5 : 1.1;
      N[0] = D(wx + E, wy, wz) - D(wx - E, wy, wz);
      N[1] = D(wx, wy + E, wz) - D(wx, wy - E, wz);
      N[2] = D(wx, wy, wz + E) - D(wx, wy, wz - E);
      const nl = Math.hypot(N[0], N[1], N[2]) || 1;
      let nx = N[0] / nl, ny = N[1] / nl, nz = N[2] / nl;
      into(wx, wy, wz, q);
      const px = q[0], py = q[1], pz = q[2];
      const face = Math.max(0, ny * 0.5 + nz * C30);
      const dith = ((i & 1) ^ (k & 1) ? 0.5 : -0.5) * 0.022;
      // how shut in it is
      let occ = 0;
      for (const r of [5, 12]) occ += cl(1 - D(wx + nx * r, wy + ny * r, wz + nz * r) / (r * 0.82)) * (r === 5 ? 0.45 : 0.55);
      // THE DUSK, cold, from the upper left
      const lit = nx * LD[0] + ny * LD[1] + nz * LD[2];
      let shade = 1;
      if (lit > 0) {
        let r = 4;
        for (let n = 0; n < 14 && r < 90; n++) {
          const e = D(wx + nx * 2 + LD[0] * r, wy + ny * 2 + LD[1] * r, wz + nz * 2 + LD[2] * r);
          if (e < 0.4) { shade = 0; break; }
          shade = Math.min(shade, (6 * e) / r);
          r += Math.max(3, e);
        }
      }
      // THE GOLD UNDER THE WATER, before him and below
      LG[0] = -wx * 0.6; LG[1] = -(wy + 75); LG[2] = 95 - wz * 0.4;
      const gl = Math.hypot(...LG);
      const under = (nx * LG[0] + ny * LG[1] + nz * LG[2]) / gl;
      const climbs = Math.exp(-Math.max(0, wy) / 105);
      const w1 = TT;
      const n1 = vn(wx * 0.04 + Math.cos(w1) * 0.4, wy * 0.045, wz * 0.03 + Math.sin(w1) * 0.4);
      const net = Math.max(0, 1 - Math.abs(n1 - 0.5) * 7);
      let gold = Math.max(0, under * 1.1 + 0.12) * climbs * (0.55 + 0.75 * net) * (1 - occ * 0.6);
      // his open eye's and his throat's light on what is near
      let near = 0;
      if (tongue && m !== M.eye) {
        const vx = EC[0] - wx, vy = EC[1] - wy, vz = EC[2] + 24 - wz;
        const l = Math.hypot(vx, vy, vz);
        near = cl((nx * vx + ny * vy + nz * vz) / l + 0.25) * Math.exp(-l / 34) * lids;
      }
      const tone = (v: number): number => (v > 0.88 ? 6 : v > 0.66 ? 5 : v > 0.46 ? 4 : v > 0.28 ? 3 : v > 0.12 ? 2 : v > -0.04 ? 1 : 0);
      const dusk = lit > 0 ? lit * (0.16 + 0.84 * shade) : lit * 0.45;
      let v = 0.1 + dusk * 0.62 - occ * 0.42 + dith;
      let R: readonly RGB[] = HIDE;
      let c: RGB;
      let spec = 0.7;
      let seamFire = false;
      // THE GLASS OF HIM: how clear he is here
      let clear = 0;
      if ((m === M.hide || m === M.raw) && (js === 0 || py < 118)) {
        clear = sm(118, 84, py + (vn(px * 0.05, py * 0.05, 3) - 0.5) * 34) * sm(94, 68, Math.abs(px) + (vn(py * 0.05, 2, px * 0.03) - 0.5) * 22) * sm(-6, 26, pz);
        if (m === M.raw) clear *= 0.4;
      }
      if (m === M.hide && js !== 0) clear = Math.max(clear, 0.42 * sm(22, 9, Math.abs(px) - 60 * open) * 0);
      switch (m) {
        case M.hide: {
          const p1 = vn(px * 0.035, py * 0.035, pz * 0.035);
          v += (vn(px * 0.2, py * 0.06, pz * 0.2) - 0.5) * 0.2 + (p1 - 0.5) * 0.16;
          // (barnacles and old scars: a few)
          if (vn(px * 0.3, py * 0.3, pz * 0.3) > 0.83 && p1 > 0.5) { R = R7.barn; v += 0.05; }
          break;
        }
        case M.tooth: R = TOOTH; v += 0.42 + near * 0.3; if (vn(px * 0.5, py * 0.5, pz * 0.5) > 0.68) v -= 0.16; gold *= 0.7; break;
        case M.wood: {
          R = WOOD; v += 0.04 + (h3(Math.floor(px * 0.35 + pz * 0.2), Math.floor(py * 0.05), 3) - 0.5) * 0.2; spec = 0.35;
          if (vn(px * 0.06, py * 0.06, pz * 0.06) > 0.66) R = HIDE;
          break;
        }
        case M.iron: R = IRON; v += 0.1 + (vn(px * 0.3, py * 0.3, pz * 0.3) - 0.5) * 0.3; break;
        case M.rag: R = RAG; v = Math.abs(dusk) * 0.5 + 0.18 + (vn(px * 0.25, py * 0.04, 1) - 0.5) * 0.4 + dith; spec = 0; break;
        case M.raw: R = RAW; v += -0.12 + 0.12 * open + near * 0.35; spec = 1.1; break;
        case M.maw: {
          R = MAW;
          // ribs of his throat, lit from down in him
          const rib = Math.abs(vn(px * 0.04, py * 0.13, pz * 0.04) - 0.5) < 0.1 ? -0.16 : 0;
          const deep = Math.exp(-Math.max(0, py - 82) / 34);
          v = 0.06 + dusk * 0.18 - occ * 0.12 + rib + throat * deep * 1.05 + near * 0.55 + dith;
          spec = 0.9;
          break;
        }
        case M.tongue: {
          R = TONGUE;
          const T = tongue as TubeS;
          let bd = 1e9, sAt = 0;
          for (const g of T.segs) {
            const h = cl(((wx - g.a[0]) * g.ab[0] + (wy - g.a[1]) * g.ab[1] + (wz - g.a[2]) * g.ab[2]) / g.l2);
            const e = Math.hypot(wx - g.a[0] - g.ab[0] * h, wy - g.a[1] - g.ab[1] * h, wz - g.a[2] - g.ab[2] * h);
            if (e < bd) { bd = e; sAt = lerp(g.s0, g.s1, h); }
          }
          // (dark hide along its back, gathered in folds, veins; raw only below)
          const fold = Math.abs(((sAt / 8.5 + vn(wx * 0.12, wy * 0.12, wz * 0.12) * 0.9) % 1) - 0.5);
          if (vn(wx * 0.07, wy * 0.07, wz * 0.07) > 0.62) R = HIDE;
          v += 0.02 - (fold < 0.13 ? 0.26 : 0) + near * 0.25 + throat * 0.5 * Math.exp(-Math.max(0, py - 90) / 30) * (wz < 60 ? 1 : 0);
          spec = 1;
          break;
        }
        case M.lid: {
          R = LID;
          const pv0 = (wy - EC[1]) * C30 - (wz - EC[2]) * 0.5;
          if (lids < 0.15) {
            // (shut like a fist: folds drawn to its seam, his fire through it)
            const ux = (wx - EC[0]) / eR;
            const seam = pv0 + 3 - ux * ux * 4 + (vn(ux * 5, 1, 1) - 0.5) * 3;
            R = Math.abs(seam) < 9 + 5 * vn(ux * 4, 2, 2) ? LID : HIDE;
            v -= 0.1;
            if (Math.abs(vn(ux * 3.4, seam * 0.03, 3) - 0.5) < 0.09) v -= 0.3;
            if (Math.abs(seam) < 3.4) v -= 0.5;
            if (Math.abs(seam) < 1.7 * Math.max(0, 1 - (ux / 1.4) ** 2)) seamFire = true;
          }
          v += 0.12 + (Math.abs(vn((wx - EC[0]) * 0.06, pv0 * 0.33, 2) - 0.5) < 0.07 ? -0.2 : 0.02); spec = 1; break;
        }
        case M.arm: {
          const T = tubes[ti];
          let bi = 0, bd = 1e9, bh = 0;
          T.segs.forEach((g, gi) => {
            const h = cl(((wx - g.a[0]) * g.ab[0] + (wy - g.a[1]) * g.ab[1] + (wz - g.a[2]) * g.ab[2]) / g.l2);
            const e = Math.hypot(wx - g.a[0] - g.ab[0] * h, wy - g.a[1] - g.ab[1] * h, wz - g.a[2] - g.ab[2] * h) - (g.r0 + (g.r1 - g.r0) * h);
            if (e < bd) { bd = e; bi = gi; bh = h; }
          });
          const g = T.segs[bi];
          const sAt = lerp(g.s0, g.s1, bh), rr = lerp(g.r0, g.r1, bh);
          const U = T.under[bi];
          const cx = g.a[0] + g.ab[0] * bh, cy = g.a[1] + g.ab[1] * bh, cz = g.a[2] + g.ab[2] * bh;
          const rx = (wx - cx) / rr, ry = (wy - cy) / rr, rz = (wz - cz) / rr;
          const co = rx * U[0] + ry * U[1] + rz * U[2];
          const tl = Math.sqrt(g.l2);
          const B: V = [(g.ab[1] * U[2] - g.ab[2] * U[1]) / tl, (g.ab[2] * U[0] - g.ab[0] * U[2]) / tl, (g.ab[0] * U[1] - g.ab[1] * U[0]) / tl];
          const si = rx * B[0] + ry * B[1] + rz * B[2];
          const ph = Math.atan2(si, co);
          // its muscle runs along it
          const c0 = vn(ph * 1.7, sAt * 0.022, T.t.seed ?? 0);
          const bl = vn(wx * 0.05, wy * 0.05, wz * 0.05 + 3), pit = vn(ph * 3.4, sAt * 0.13, 9);
          v += (c0 - 0.5) * 0.46 - 0.05 + (bl - 0.5) * 0.3 - (pit > 0.72 ? 0.16 : pit < 0.2 ? -0.08 : 0);
          if (bl > 0.66) R = GLASS;
          const e = Math.cos(ph) + (vn(sAt * 0.06, ph, 4) - 0.5) * 0.4;
          if (e > lerp(0.72, 0.4, cl((sAt / T.len) * 2.2))) {
            // THE UNDERSIDE: glass flesh, two rows of suckers
            R = UNDER; v -= 0.02; clear = 0.35;
            const pitch = Math.max(5.5, rr * 0.62);
            const row = ph > 0 ? 1 : -1;
            const u = (sAt / pitch + (row > 0 ? 0.5 : 0)) % 1;
            const du = (u - 0.5) * pitch, dv = (Math.abs(ph) - 0.42) * rr;
            const dr = Math.hypot(du, dv) / (pitch * 0.42);
            if (dr < 0.5) { v -= 0.6; gold *= 0.3; } else if (dr < 1) v += 0.2;
          }
          spec = 1.1;
          break;
        }
        default: break;
      }
      if (m === M.eye) {
        // THE GREAT EYE: old ivory, a fire of an iris, a slit
        const ex = wx - EC[0], pv = (wy - EC[1]) * C30 - (wz - EC[2]) * 0.5;
        const [ex0, ey0] = pose.look ?? [0, -0.12];
        const au = ex - ex0 * eR, av = pv - ey0 * eR;
        const r = Math.hypot(au, av), ir = eR * 0.6;
        const lidSh = pv > eR * 0.92 * lids * Math.max(0, 1 - (ex / (eR * 1.56)) ** 2) - 4 ? 1 : 0;
        if (r < ir) {
          const ang = Math.atan2(av, au), qn = r / ir;
          const fib = vn(ang * 4.5 + 20, r * 0.14, 1);
          const slit = 3.1 * Math.sqrt(Math.max(0, 1 - (av / (ir * 0.96)) ** 2)) + 0.4;
          if (Math.abs(au) < slit) c = hex('#08030c');
          else {
            let b = qn > 0.93 ? 1 : qn > 0.8 ? 2 : qn > 0.62 ? 3 : qn > 0.42 ? 4 : 5;
            if (fib > 0.62) b++; else if (fib < 0.36) b--;
            if (av < 0) b++;
            b -= lidSh;
            c = IRIS[cl(b, 0, 6)];
            if (au < -slit - 1.5 && au > -slit - 6 && av > 3.5 && av < 8) c = hex('#fffdf0');
          }
        } else {
          const e = Math.hypot(ex / (eR * 1.5), pv / eR);
          const vein = Math.abs(vn(au * 0.13, av * 0.3, 7) - 0.5) < 0.02 + 0.05 * Math.max(0, e - 0.4);
          const tn = cl(Math.round(5.6 - Math.max(0, e - 0.25) * 3.4 - lidSh * 1.6), 1, 6);
          c = vein ? RAW[cl(tn - 1, 1, 5)] : R7.sclera[tn];
          if (r < ir + 5) c = mix(c, IRIS[3], 0.35);
        }
        put(i, k, c); pic.z[k * W + i] = -s; mats[k * W + i] = m;
        continue;
      }
      if (near > 0.1 && m !== M.maw && m !== M.raw && m !== M.tooth) v += near * 0.45;
      let tn = tone(v);
      c = R[tn];
      // gold from under the water, on it in steps
      const gb = gold > 0.86 ? 5 : gold > 0.64 ? 4 : gold > 0.44 ? 3 : gold > 0.26 ? 2 : gold > 0.13 ? 1 : 0;
      if (gb && m !== M.maw) {
        const a = GOLD[gb];
        c = [Math.min(255, c[0] + a[0] * 0.62), Math.min(255, c[1] + a[1] * 0.5), Math.min(255, c[2] + a[2] * 0.35)];
      }
      if (clear > 0.03 && m !== M.arm) {
        // INTO THE GLASS: on along the ray, past the skin, to the drowned; and the light in the depth of him
        let r = 5;
        let man = -1;
        const lim = 92;
        for (let n = 0; n < 40 && r < lim; n++) {
          const X1 = wx, Y1 = wy + RY * r, Z1 = wz + RZ * r;
          into(X1, Y1, Z1, j);
          const e = sdMan(j[0], j[1], j[2]);
          if (e < 0.5) { man = r; break; }
          r += Math.max(1, e * 0.9);
        }
        // (the light: a slow heart low in him; brightness by how near the ray goes to it, a cloud in it that turns)
        const cx = 0, cy = 34, cz = -4;
        into(wx, wy, wz, j);
        const vx = j[0] - cx, vy = j[1] - cy, vz = j[2] - cz;
        const al = -(vy * RY + vz * RZ);
        const dx = vx, dy = vy + RY * al, dz = vz + RZ * al;
        const dist = Math.sqrt(dx * dx * 0.5 + dy * dy * 0.85 + dz * dz);
        const cloud = vn(j[0] * 0.05 + Math.cos(TT) * 0.45, j[1] * 0.05, 5 + Math.sin(TT) * 0.45) * 0.6 + vn(j[0] * 0.12 + Math.sin(TT) * 0.4, j[1] * 0.12, 8 + Math.cos(TT) * 0.4) * 0.4;
        let B = belly * 1.2 * Math.exp(-(dist * dist) / 3000) * (0.42 + 0.62 * cloud);
        let seenB = B, manPart = 0, manLit = 0;
        const front0 = (a: number, b: number, e: number, l: number): number => (a * -0.3 + b * 0.5 + e * 0.8) / l;
        if (man >= 0) {
          // a man in it: black, his edge caught by the light; the deeper, the more of the haze before him
          const X1 = wx, Y1 = wy + RY * man, Z1 = wz + RZ * man;
          into(X1, Y1, Z1, j);
          const mx = sdMan(j[0] + 1, j[1], j[2]) - sdMan(j[0] - 1, j[1], j[2]);
          const my = sdMan(j[0], j[1] + 1, j[2]) - sdMan(j[0], j[1] - 1, j[2]);
          const mz = sdMan(j[0], j[1], j[2] + 1) - sdMan(j[0], j[1], j[2] - 1);
          const ml = Math.hypot(mx, my, mz) || 1;
          const back = ((cx - j[0]) * mx + (cy - j[1]) * my + (cz - 30 - j[2]) * mz) / ml / Math.hypot(cx - j[0], cy - j[1], cz - 30 - j[2]);
          const haze = sm(12, 100, man);
          sdMan(j[0], j[1], j[2]);
          manPart = part;
          manLit = cl(front0(mx, my, mz, ml) * 0.5 + 0.35 + back * 0.4) * (1 - haze * 0.6);
          const front = (mx * -0.3 + my * 0.5 + mz * 0.8) / ml;
          seenB = lerp(back > 0.25 ? 0.62 : front > 0.75 ? 0.17 : 0.04, B, haze * 0.62);
        }
        const bt = cl(Math.floor(seenB * 6.2 + dith * 5), 0, 6);
        const F = sick > 0.02 && sick < 0.98 ? GOLD.map((g, n) => mix(g, SICK[n], sick)) : FIRE;
        let g: RGB = bt === 0 ? GLASS[0] : bt === 1 ? mix(F[1], GLASS[2], 0.5) : F[bt];
        if (man >= 0 && seenB < 0.14) g = hex('#150c10');
        if (man >= 0 && manPart) g = mix((manPart === 2 ? IRON : UNDER)[cl(Math.round(manLit * 6.5 + (manPart === 1 ? 0.4 : 0)), 1, 6)], g, 0.22);
        // its skin over it: dark veins, a rim where one looks along it, folds
        const rim = Math.pow(1 - face, 2.2);
        const vein = Math.abs(vn(px * 0.06, py * 0.06, pz * 0.06 + 3) - 0.5) < 0.018 || Math.abs(vn(px * 0.13 + 4, py * 0.13, 6) - 0.5) < 0.012;
        const k1 = cl(clear * 1.25 - rim * 0.75 - (vein ? 0.34 : 0));
        const kk = Math.floor(k1 * 6 + 0.5 + dith * 6) / 6;
        c = mix(mix(GLASS[Math.min(6, tn)], c, 0.5), g, cl(kk));
        spec = 0.75;
      } else if (m === M.arm && clear > 0 && gb < 2) c = mix(c, GOLD[3], 0.12);
      // THIN FLESH and the lips' edges: lit through by the throat
      if ((m === M.raw) && throat > 0.3) c = mix(c, FIRE[4], 0.24 * throat * Math.exp(-Math.max(0, py - 90) / 40));
      // WET: small hard lights
      if (spec > 0 && occ < 0.6) {
        const r = 2 * lit;
        const s1 = (r * nx - LD[0]) * 0 + (r * ny - LD[1]) * 0.5 + (r * nz - LD[2]) * C30;
        const br = vn(px * 0.17, py * 0.1, pz * 0.17 + 9);
        if (shade > 0.35 && lit > 0.1) {
          if (s1 > 1.0 - 0.045 * spec && br > 0.5) c = DUSK;
          else if (s1 > 1.0 - 0.13 * spec && br > 0.36) c = mix(c, hex('#7f9c90'), 0.42);
        }
        const u2 = 2 * under;
        const s2 = ((u2 * ny - LG[1] / gl) * 0.5 + (u2 * nz - LG[2] / gl) * C30);
        if (under > 0.2 && climbs > 0.3 && s2 > 0.965 && br > 0.62 && clear < 0.1 && m !== M.hide) c = GOLD[6];
      }
      // into the water: he goes dark and gold under it
      if (seamFire) c = IRIS[5];
      // (his end: the light gone out of him, he runs and goes brown and black)
      if (melt > 0) { const g = (c[0] * 0.5 + c[1] * 0.4 + c[2] * 0.1) / 255; const q = seven('#050509 #0d0b12 #1b1419 #33221e #553625 #7e5530 #a97a42')[cl(Math.floor(g * 8 + dith * 6), 0, 6)]; c = mix(c, q, cl(melt * 1.5)); }
      if (pose.dim) c = mix(c, [6, 14, 20], pose.dim);
      if (wy < 3) c = mix(c, mix(GOLD[2], GLASS[1], 0.5), sm(3, -20, wy) * 0.9);
      put(i, k, c);
      if (wy < -4) pic.d[(k * W + i) * 4 + 3] = Math.round(255 * sm(-22, -4, wy));
      pic.z[k * W + i] = -s;
      mats[k * W + i] = m;
    }
  }
  // WHERE ONE PART ENDS BEFORE ANOTHER: a dark line on the farther
  const src = new Uint8ClampedArray(pic.d);
  for (let k = 1; k < H - 1; k++) for (let i = 1; i < W - 1; i++) {
    const o = k * W + i;
    if (!src[o * 4 + 3]) continue;
    let far = 0;
    for (const n of [o - 1, o + 1, o - W, o + W]) if (src[n * 4 + 3] && pic.z[n] - pic.z[o] > 13) far = 1;
    if (far && mats[o] !== M.eye) { const c: RGB = [src[o * 4], src[o * 4 + 1], src[o * 4 + 2]]; put(i, k, mix(c, hex('#05060c'), 0.72)); }
  }
  // HIS SMALL EYES: laid on him at their places, each looking at the hero
  const smallK = pose.small ?? 1;
  const eyeAt = (w: V, r: number, dirx: number, diry: number, seed: number): void => {
    const [sx, sy] = seen(w);
    const [X, Y] = [Math.round(sx + ax), Math.round(sy + ay)];
    if (X < 3 || Y < 3 || X >= W - 3 || Y >= H - 3) return;
    // (the depth there against the place's own)
    const zz = depth(X, Y);
    const st0 = START - (w[1] * 0.5 + w[2] * C30);
    if (Math.abs(-zz - st0) > 10) return;
    const l = Math.hypot(dirx, diry) || 1;
    const [ux, uy] = [dirx / l, diry / l];
    const op = cl(smallK * 1.6 - h3(seed, 3, 3) * 0.6) * (h3(seed, 8, 8) > 0.93 ? 0.3 : 1);
    pic.anchors?.push([sx, sy, r, Math.atan2(uy, ux), seed]);
    if (pose.lidsOnly) return;
    const R0 = Math.ceil(r + 3);
    for (let b = -R0; b <= R0; b++) for (let a = -R0; a <= R0; a++) {
      const [x, y] = [X + a, Y + b];
      if (x < 0 || y < 0 || x >= W || y >= H || !pic.d[(y * W + x) * 4 + 3]) continue;
      if (Math.abs(depth(x, y) - zz) > 9) continue;
      const u = (a * ux + b * uy) / r, v = (-a * uy + b * ux) / r;
      const lens = 0.66 * op * (1 - u * u);
      if (Math.abs(u) < 1.0 && Math.abs(v) < lens) {
        const ir = 0.56;
        const iu = u * r, iv = v * r;
        const e = Math.hypot(iu, iv) / r;
        let c = e < ir ? (v < -0.1 ? IRIS[4] : IRIS[5]) : GOLD[3];
        if (r > 5 && e > ir) c = R7.sclera[v < 0 ? 2 : 4];
        // (the slit stands across its opening, toward the ground)
        if (Math.abs(iu + 0.2) < (r > 4.4 ? 1.05 : 0.6) && Math.abs(iv) < r * 0.5) c = hex('#0a040c');
        else if (r > 3.6 && a === -Math.round(r * 0.35) && b === -1) c = hex('#fffbe0');
        put(x, y, c);
      } else if (Math.abs(u) < 1.25 && Math.abs(v) < lens + 0.32) {
        // its lids: a dark seam, a swollen wet edge over it
        put(x, y, Math.abs(v) < lens + (op < 0.12 ? 0.16 : 0.1) || Math.abs(u) > 1 ? hex('#0a0810') : v < 0 ? HIDE[op < 0.12 ? 6 : 5] : HIDE[4]);
      }
    }
  };
  if (smallK > -1 && !pose.only) {
    let id = 0;
    // on his jaws: down each side of the split, and scattered over the cheeks
    const onJaw = (s: number, x: number, y: number, r: number): void => {
      let z = 90;
      for (let n = 0; n < 50; n++) { const d = skull(x, y, z); if (d < 0.5) break; z -= d * 0.9; }
      const p = out(unjaw([x, y, z - 0.5], s));
      eyeAt(p, r, 0.3 * s + (h3(id, 1, 2) - 0.5) * 0.7, 1, id++);
    };
    for (const s of [-1, 1]) {
      const list: [number, number, number][] = [[20, 236, 4.2], [17, 214, 6.2], [32, 222, 3], [33, 200, 5], [21, 188, 3.6], [38, 178, 6.6], [24, 166, 4.6], [40, 154, 3.4], [26, 143, 5.6], [36, 130, 3.2], [22, 121, 3.6]];
      for (const [x, y, r] of list) onJaw(s, x + (h3(id, 4, 4) - 0.5) * 5, y + (h3(id, 5, 4) - 0.5) * 7 + s * 3, r);
    }
    // on his shoulders and breast
    const onBody = (x: number, y: number, r: number): void => {
      const w: V = [0, 0, 0];
      let s = 0;
      // (along his own forward)
      for (let n = 0; n < 70; n++) {
        const p = out([x, y, 110 - s]);
        const d = D(p[0], p[1], p[2]);
        w[0] = p[0]; w[1] = p[1]; w[2] = p[2];
        if (d < 0.6) break;
        s += Math.max(0.5, d);
      }
      if (mat !== M.hide) { id++; return; }
      eyeAt(w, r, 1, (h3(id, 1, 5) - 0.5) * 1.3, id++);
    };
    for (const s of [-1, 1]) for (const [x, y, r] of [[70, 168, 4], [88, 160, 6], [104, 146, 3.6], [76, 148, 3.2], [96, 128, 5], [74, 130, 4.4], [82, 108, 3.4], [66, 112, 3], [92, 106, 2.8]] as V[]) onBody(s * x + (h3(id, 6, 6) - 0.5) * 8, y + (h3(id, 7, 6) - 0.5) * 8, r);
    // in rows up the undersides of his tentacles
    for (const T of tubes) {
      const n = T.t.eyes ?? 0;
      for (let e = 0; e < n; e++) {
        const f = 0.12 + (0.74 * (e + 0.5 * h3(e, T.t.seed ?? 0, 7))) / n;
        const at = Math.min(T.pts.length - 2, Math.floor(f * T.segs.length));
        const p = T.pts[at], r = T.rad[at], U = T.under[at];
        const g = T.segs[at];
        const w: V = [p[0] + U[0] * r, p[1] + U[1] * r, p[2] + U[2] * r];
        const [a, b] = [seen(g.a), seen(g.b)];
        eyeAt(w, Math.max(2.6, r * (0.24 + 0.16 * h3(e, 2, 7))), b[0] - a[0], b[1] - a[1], id++);
      }
    }
  }
  // GOO: strings across the opened maw, spit off his lips, water off the wreckage and his arms
  const string = (a: [number, number], b: [number, number], sag: number, fat: number): void => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4 + sag);
    let last = '';
    for (let e = 0; e <= n; e++) {
      const f = e / n;
      const x = Math.round(lerp(a[0], b[0], f) + ax), y = Math.round(lerp(a[1], b[1], f) + 4 * sag * f * (1 - f) + ay);
      if (`${x},${y}` === last || x < 0 || y < 0 || x >= W || y >= H) continue;
      last = `${x},${y}`;
      if (mats[y * W + x] === M.eye || mats[y * W + x] === M.lid) continue;
      const c = R7.spit[f < 0.1 || f > 0.9 ? 5 : h3(e >> 2, 1, 3) > 0.7 ? 6 : 3 + (e & 1)];
      put(x, y, c);
      if ((f < 0.12 || f > 0.88 || Math.abs(f - 0.5) < 0.08) && fat && y + 1 < H) put(x, y + 1, R7.spit[3]);
    }
  };
  if (open > 0.4 && !pose.only && melt < 0.12) {
    for (const [yl, yr, sag, fat] of [[104, 100, 5, 1], [122, 114, 9, 1], [138, 142, 14, 0], [170, 156, 20, 1], [196, 188, 26, 0]]) {
      const a = seen(out(unjaw([-3, yl, rimZ(yl) + 3], -1))), b = seen(out(unjaw([-3, yr, rimZ(yr) + 3], 1)));
      string(a, b, sag, fat);
    }
  }
  // WATER RUNS OFF HIM: threads at their own places, each drop falling down its own
  for (let i = 3; i < W - 3; i++) {
    if (h3(i, 0, 77) < 0.52) continue;
    let ran = 0;
    for (let k = 2; k < H - 26 && ran < 3; k++) {
      const o = k * W + i;
      const m = mats[o];
      if (m < 0 || m === M.eye) continue;
      const fall = mats[o + W] < 0 || pic.z[o] - pic.z[o + W] > 16;
      if (!fall || h3(i, ran, 76) > 0.5) { if (fall) ran++; continue; }
      ran++;
      if (k > ay - 4) break;
      const L = 5 + Math.floor(h3(i, ran, 78) ** 2 * 30);
      const at0 = ((t / LOOP) * (1 + Math.floor(h3(i, ran, 80) * 3)) + h3(i, ran, 79)) % 1;
      const drop = Math.floor(at0 * (L + 6));
      for (let e = 1; e <= L; e++) {
        const y = k + e;
        if (y >= H - 1) break;
        const q = y * W + i;
        if (mats[q] === M.eye || mats[q] === M.tooth) break;
        const spit = m === M.raw || m === M.tooth || m === M.maw;
        if (e === drop || e === drop - 1) put(i, y, spit ? R7.spit[6] : hex('#b7cdb0'));
        else if (e < drop && e > drop - 7 && h3(i, e, 81) > 0.25) put(i, y, spit ? R7.spit[3] : HIDE[5]);
        else if (e < 3) put(i, y, spit ? R7.spit[2] : HIDE[4]);
      }
      k += 8;
    }
  }
  if (tongue) pic.eye = seen(EC);
  pic.mouth = seen(out([0, 110, 50]));
  pic.at = { mouth: pic.mouth, root: seen(out([0, 92, 20])), shl: seen(out([-92, 138, 0])), shr: seen(out([92, 138, 0])), belly: seen(out([0, 40, 60])), back: seen(out([0, 180, -50])) };
  return pic;
}

export const MAT = M;
/** His arms and what stands in the water beside him, at rest. */
export function rest(t = 0): Tube[] {
  const a = Math.sin(t * 1.1) * 4;
  return [
    // his two arms: the one planted on the stone's edge, the other raised, its end hanging
    { pts: [[-88, 138, -6], [-132, 158, 4], [-178, 186 + a, 10], [-216, 170, 20], [-222, 128, 34], [-196, 104, 46], [-176, 118, 50], [-184, 134, 48]], r0: 31, r1: 5, mat: M.arm, under: [0.35, -0.5, 0.8], eyes: 7, seed: 1, club: 18 },
    { pts: [[88, 138, -6], [134, 150 - a, 4], [168, 116, 26], [166, 62, 58], [148, 18, 84], [112, 10, 104], [78, 14, 112], [60, 30, 112], [74, 42, 108]], r0: 32, r1: 6, mat: M.arm, under: [-0.5, 0.1, 0.8], eyes: 8, seed: 2, club: 18 },
    // the others stand in the water
    { pts: [[-138, -20, 52], [-146, 22, 52], [-136, 58, 56], [-108, 74, 64], [-92, 58, 72], [-104, 46, 74]], r0: 21, r1: 4, mat: M.arm, under: [0.6, 0, 0.8], eyes: 7, seed: 3 },
    { pts: [[208, -20, -30], [214, 34, -30], [200, 92, -30], [212, 142, -26], [238, 150, -18], [240, 128, -12]], r0: 17, r1: 4, mat: M.arm, under: [-0.5, 0, 0.8], eyes: 7, seed: 4 },
  ];
}
export const tongueRest = (t = 0): V[] => [[0, 88, 2], [12, 118, 22], [-16 + Math.sin(t) * 4, 154, 26], [-6, 186, 34], [2, 214, 56]];
