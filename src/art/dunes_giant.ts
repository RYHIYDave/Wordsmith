// THE FALLEN GIANT OF THE OPEN DUNES: a king of stone nobody remembers, in pieces. Numbers in, distances out: art/dunes.ts sets each
// piece in the sand, lights it and paints it. No writing on him, no real ruler's face, nothing of a real people's gods.
//   HOW HE IS HEWN: of chunks (`hull`: the flat-sided solid round a handful of points), put together and cut out of each other; where he
//   broke, the plane of the break is itself a field of flat splinters (`splint`). No ball and no tube anywhere.
//   HIS BLOCKS: he was built of courses, 0.27 of a tile high, their blocks 0.55 to 0.95 long, whatever his own size: that is what tells it.
// Measures: tiles; each piece in a frame of its own: x its right, y its front, z up as he stood.

import { rnd } from './endless_splash';

export type V3 = readonly [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const at = (a: V3, d: V3, k: number): V3 => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];

/** Hewn stone; the raw stone inside him, where he is broken; sand lying in him; what is carved a little darker (straps, sockets). */
export const enum Mat { Hewn, Raw, Sand, Band }
/** A flat-sided solid: its planes [nx, ny, nz, d], the ball it lies in. */
export interface Hull { p: Float64Array; c: V3; r: number; m: Mat }

/** The flat-sided solid round these points. */
export function hull(pts: readonly V3[], m: Mat = Mat.Hewn): Hull {
  const out: number[][] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const f = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]));
    const l = Math.hypot(...f);
    if (l < 1e-6) continue;
    let N: V3 = [f[0] / l, f[1] / l, f[2] / l], d = dot(N, pts[i]);
    let up = 0, down = 0;
    for (const q of pts) { const v = dot(N, q) - d; if (v > 1e-6) up++; else if (v < -1e-6) down++; }
    if (up && down) continue;
    if (up) (N = [-N[0], -N[1], -N[2]]), (d = -d);
    if (!out.some((o) => o[0] * N[0] + o[1] * N[1] + o[2] * N[2] > 0.99999 && Math.abs(o[3] - d) < 1e-4)) out.push([...N, d]);
  }
  const c: V3 = [0, 1, 2].map((a) => (Math.min(...pts.map((q) => q[a])) + Math.max(...pts.map((q) => q[a]))) / 2) as unknown as V3;
  return { p: Float64Array.from(out.flat()), c, r: Math.max(...pts.map((q) => Math.hypot(...sub(q, c)))), m };
}
/** Both sides at once: the points and the same with x turned over. */
const both = (pts: readonly V3[], m?: Mat): Hull => hull([...pts, ...pts.map((q): V3 => [-q[0], q[1], q[2]])], m);
const turned = (h: Hull): Hull => { const p = h.p.slice(); for (let i = 0; i < p.length; i += 4) p[i] = -p[i]; return { ...h, p, c: [-h.c[0], h.c[1], h.c[2]] }; };
/** One each side. */
const pair = (pts: readonly V3[], m?: Mat): Hull[] => { const h = hull(pts, m); return [h, turned(h)]; };
/** `n` points round `c`, square to `way`; `a` its half width along `side`, `b` the other way; `turn` in steps. */
function ring(c: V3, way: V3, side: V3, a: number, b: number, n = 8, turn = 0.5): V3[] {
  const w = norm(way), u = norm(at(side, w, -dot(side, w))), v = cross(w, u);
  return Array.from({ length: n }, (_, i) => { const t = ((i + turn) / n) * Math.PI * 2; return at(at(c, u, Math.cos(t) * a), v, Math.sin(t) * b); });
}
/** A limb, `n`-sided, from `a` to `b`. */
const limb = (a: V3, b: V3, ra: readonly [number, number], rb: readonly [number, number], n = 8, side: V3 = [1, 0, 0], m?: Mat, turn = 0.5): Hull =>
  hull([...ring(a, sub(b, a), side, ra[0], ra[1], n, turn), ...ring(b, sub(b, a), side, rb[0], rb[1], n, turn)], m);
/** What lies `more` over a chunk between two planes: a strap, a band. */
function band(h: Hull, more: number, way: V3, from: number, to: number, m: Mat = Mat.Band): Hull {
  const w = norm(way), p = Array.from(h.p);
  for (let i = 3; i < p.length; i += 4) p[i] += more;
  p.push(w[0], w[1], w[2], to, -w[0], -w[1], -w[2], -from);
  return { p: Float64Array.from(p), c: h.c, r: h.r + more + 0.1, m };
}
const box = (c: V3, a: number, b: number, h: number, m?: Mat, taper = 1, ch = 0.06): Hull => hull([-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].flatMap((k): V3[] => {
  const t = k > 0 ? taper : 1;
  return [[c[0] + i * (a * t - ch), c[1] + j * b * t, c[2] + k * h], [c[0] + i * a * t, c[1] + j * (b * t - ch), c[2] + k * h]];
}))), m);

/** A piece of him: what it is made of, what is cut out of that, where it broke off. */
export interface Piece {
  add: Hull[];
  cut: Hull[];
  /** laid on after the cutting: eyes, lids, lips, sand */
  over: Hull[];
  off: { n: V3; d: number; rough: number }[];
  reach: number;
  /** how much of its edges is chipped away (0..1) */
  worn: number;
  /** how high the sand is heaped against it (1: half a tile) */
  sand?: number;
}

// --- his head -----------------------------------------------------------------------------------------------------------------

const TINES = 14;
/** His crown: a band, and tall flat tines, their tips cut slantwise; `whole(i)`: how much of tine i is left (0 none; under 1 broken off). */
function crown(c: V3, a: number, b: number, z: number, high: number, tall: number, seg: readonly number[], whole: (i: number) => number, thick = 0.3): { add: Hull[]; cut: Hull[] } {
  const add: Hull[] = [], cut: Hull[] = [];
  const spot = (t: number, k: number): [number, number] => [c[0] + Math.sin(t) * (a + k), c[1] + Math.cos(t) * (b + k)];
  for (const i of seg) {
    const t0 = ((i - 0.5) / TINES) * Math.PI * 2, t1 = ((i + 0.5) / TINES) * Math.PI * 2;
    const pts: V3[] = [];
    for (const [t, k] of [[t0, 0], [t1, 0], [t0, thick], [t1, thick]] as const) { const [x, y] = spot(t, k); pts.push([x, y, z], [x, y, z + high]); }
    add.push(hull(pts));
    // (two lips along it)
    for (const [z0, z1] of [[-0.02, 0.16], [high - 0.16, high + 0.02]]) {
      const lip: V3[] = [];
      for (const [t, k] of [[t0, 0], [t1, 0], [t0, thick + 0.09], [t1, thick + 0.09]] as const) { const [x, y] = spot(t, k); lip.push([x, y, z + z0], [x, y, z + z1]); }
      add.push(hull(lip, Mat.Band));
    }
    // (where a stone was set, and has been taken out)
    const mid = ((i) / TINES) * Math.PI * 2;
    const hole: V3[] = [];
    for (const [dt, dz] of [[-0.09, 0], [0.09, 0], [0, -0.2], [0, 0.2]] as const) { const [x, y] = spot(mid + dt, thick + 0.1), [x1, y1] = spot(mid + dt * 0.5, thick - 0.18); hole.push([x, y, z + high / 2 + dz * high * 1.3], [x1, y1, z + high / 2 + dz * high * 0.7]); }
    cut.push(hull(hole, Mat.Band));
    const k = whole(i);
    if (k <= 0) continue;
    const w = 0.36, h = tall * k, out = 0.42 * k;
    const tine: V3[] = [];
    for (const [dt, dz, narrow] of [[-w, 0, 1], [w, 0, 1], [-w, h * 0.72, 0.8], [w, h * (k < 1 ? 0.86 : 1), 0.8]] as const) {
      const lean = out * (dz / Math.max(0.01, h));
      const dir: V3 = [Math.sin(mid), Math.cos(mid), 0], s: V3 = [Math.cos(mid), -Math.sin(mid), 0];
      const [x, y] = spot(mid, 0);
      const base: V3 = [x + dir[0] * lean + s[0] * dt * a * 0.42 * narrow, y + dir[1] * lean + s[1] * dt * a * 0.42 * narrow, z + high + dz - 0.05];
      tine.push(at(base, dir, 0.04), at(base, dir, thick * (dz > 0 ? 0.62 : 0.95)));
    }
    add.push(hull(tine));
  }
  return { add, cut };
}

const HEAD: Piece = (() => {
  const add: Hull[] = [], cut: Hull[] = [], over: Hull[] = [];
  // (the face: a long one, broad at the cheekbone, square in the jaw)
  add.push(both([[1.2, 1.45, 1.75], [1.55, 0.6, 1.75], [1.32, 1.78, 0.8], [1.74, 0.85, 0.7], [1.42, 1.7, -0.3], [1.8, 0.65, -0.35], [1.02, 1.62, -1.75], [1.5, 0.1, -1.7], [0.55, 1.8, -2.35], [0.82, 1.1, -2.72], [1.2, -0.3, -2.0]]));
  add.push(both([[1.72, 0.6, 1.5], [1.78, -1.2, 1.3], [1.15, -2.15, 0.9], [1.0, 0.95, 2.3], [1.0, -1.2, 2.45], [1.25, -1.95, -0.8], [1.62, 0.2, -1.1], [1.3, -1.5, -1.4]]));
  // (deep sockets under one heavy brow; in each the blank eye, a lid over it and one under)
  cut.push(...pair([[0.3, 1.0, 0.0], [1.42, 0.85, 0.02], [0.3, 1.0, 0.72], [1.42, 0.85, 0.72], [0.2, 2.6, -0.12], [1.62, 2.3, -0.1], [0.2, 2.6, 0.72], [1.62, 2.3, 0.74]]));
  over.push(...pair([[0.04, 2.2, 0.66], [0.04, 2.06, 1.04], [0.04, 1.5, 1.2], [1.3, 2.14, 0.88], [1.35, 1.8, 1.22], [1.78, 1.2, 0.74], [1.66, 1.1, 1.12], [1.5, 1.86, 0.66], [0.04, 1.5, 0.5]]));
  over.push(...pair([[0.34, 1.1, 0.3], [1.36, 1.05, 0.32], [0.62, 1.5, 0.52], [1.08, 1.46, 0.52], [0.62, 1.5, 0.08], [1.08, 1.46, 0.1], [0.7, 1.62, 0.3], [1.0, 1.58, 0.3], [0.6, 1.0, 0.7], [1.1, 1.0, 0.7], [0.6, 1.0, -0.1], [1.1, 1.0, -0.1]]));
  over.push(...pair([[0.24, 1.2, 0.72], [1.46, 1.1, 0.72], [0.55, 1.82, 0.72], [1.16, 1.76, 0.72], [0.55, 1.78, 0.5], [1.16, 1.72, 0.5], [0.24, 1.3, 0.34], [1.46, 1.15, 0.36], [0.7, 1.78, 0.56]]));
  over.push(...pair([[0.24, 1.3, 0.24], [1.46, 1.15, 0.22], [0.55, 1.72, 0.04], [1.16, 1.68, 0.04], [0.55, 1.7, -0.16], [1.16, 1.66, -0.16], [0.3, 1.0, -0.1], [1.4, 0.9, -0.1]]));
  // (the nose, its end gone)
  over.push(both([[0.2, 2.1, 0.85], [0.34, 1.5, 0.8], [0.22, 2.3, 0.2], [0.5, 1.6, -0.8], [0.27, 2.36, -0.3], [0.5, 1.9, -0.72], [0.34, 2.16, -0.76]]));
  over.push({ ...hull([[-0.26, 2.3, -0.24], [0.26, 2.3, -0.24], [-0.34, 2.06, -0.8], [0.34, 2.06, -0.8], [-0.18, 2.42, -0.36], [0.08, 2.5, -0.44], [0.24, 2.36, -0.5], [-0.24, 2.32, -0.68], [0.2, 2.27, -0.74]], Mat.Raw) });
  // (hollow cheeks; the mouth open, its lips)
  cut.push(...pair([[1.0, 1.82, -0.72], [1.85, 1.3, -0.62], [0.9, 1.78, -1.85], [1.7, 1.2, -1.8], [1.0, 2.4, -0.7], [2.2, 1.9, -0.6], [0.95, 2.4, -1.8], [2.0, 1.9, -1.75], [1.25, 1.33, -1.2]]));
  cut.push(both([[0.76, 0.5, -1.2], [0.4, 0.5, -1.06], [0.78, 2.7, -1.22], [0.34, 2.7, -1.1], [0.6, 0.5, -1.86], [0.6, 2.7, -1.86]], Mat.Band));
  over.push(both([[0.86, 1.4, -1.06], [0.3, 1.98, -0.9], [0.32, 2.14, -1.08], [0.84, 1.7, -1.24], [0.26, 2.04, -1.24], [0.3, 1.4, -0.84]]));
  over.push(both([[0.7, 1.4, -1.8], [0.26, 1.98, -1.78], [0.28, 2.1, -1.92], [0.66, 1.66, -2.0], [0.26, 1.92, -2.14], [0.3, 1.4, -2.1]]));
  over.push(both([[0.5, 1.72, -2.2], [0.44, 2.06, -2.36], [0.36, 2.02, -2.64], [0.64, 1.5, -2.72], [0.62, 1.3, -2.1]]));
  // (sand in his mouth: it lies to the side that is down)
  over.push(hull([[-0.72, 0.6, -1.1], [-0.72, 1.86, -1.16], [-0.62, 0.6, -1.86], [-0.6, 1.9, -1.82], [0.16, 0.6, -1.08], [-0.12, 1.8, -1.12], [0.3, 0.6, -1.84], [0.05, 1.76, -1.82]], Mat.Sand));
  // (his ears)
  add.push(...pair([[1.62, 0.3, 0.75], [2.0, 0.1, 0.85], [2.16, -0.5, 0.8], [1.7, -0.6, 0.7], [1.66, 0.35, -0.3], [1.92, 0.25, -0.72], [1.95, -0.1, -0.76], [2.16, -0.52, 0.2], [1.7, -0.5, -0.2]]));
  cut.push(...pair([[2.02, 0.02, 0.55], [2.05, -0.3, 0.6], [2.0, 0.08, -0.2], [2.04, -0.26, -0.1], [2.4, 0.1, 0.6], [2.4, -0.4, 0.7], [2.4, 0.2, -0.3], [2.4, -0.3, -0.2], [1.86, -0.1, 0.15]], Mat.Band));
  // (his hair: heavy cut locks, from under the crown to the nape, no two as long)
  for (let i = 0; i < 11; i++) {
    const t = ((i - 5) / 5) * 1.86, x = Math.sin(t) * 1.7, y = -0.45 - Math.cos(t) * 1.66;
    const low = -1.75 - 0.55 * rnd(i, 3, 5) - 0.35 * Math.cos(t);
    const w: V3 = [Math.cos(t), Math.sin(t), 0];
    add.push(hull([...ring([x * 0.97, y, 1.7], [0, 0, 1], w, 0.42, 0.34, 6, 0), ...ring([x * 1.04, y - 0.06, 0.1], [0, 0, 1], w, 0.47, 0.42, 6, 0), ...ring([x * 0.94, y, low], [0, 0, 1], w, 0.3, 0.26, 6, 0)]));
  }
  // (his crown: a piece of it broken out of the front: it lies elsewhere)
  const C = crown([0, -0.3, 0], 1.72, 1.86, 1.42, 0.74, 1.7, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], (i) => [0, 0.2, 0.42, 1, 0.3, 0.72, 1, 0.2, 0.85, 1, 0.5, 1, 0.3, 0][i]);
  over.push(...C.add);
  add.push(limb([0, -0.62, -4.6], [0, -0.5, -1.2], [1.42, 1.36], [1.16, 1.2]));
  // (a great piece gone from the back of his jaw)
  cut.push(hull([[-2.3, 0.6, -1.2], [-1.2, 1.3, -2.0], [-1.9, -0.5, -2.1], [-1.05, 0.2, -2.9], [-2.4, 1.4, -2.6], [-1.42, 0.6, -1.5]], Mat.Raw));
  return { add, cut, over, off: [{ n: norm([0.22, 0.3, -1]), d: 3.35, rough: 0.5 }], reach: 5.4, worn: 0.35 };
})();

// --- his hands ----------------------------------------------------------------------------------------------------------------

/** A finger from `a`: its joints one after another [way, how long, how thick], a nail at its end. */
function finger(a: V3, J: readonly (readonly [V3, number, number])[], side: V3, last: number, nail = true): Hull[] {
  const out: Hull[] = [];
  let p = a;
  J.forEach(([w, l, r], i) => {
    const q = at(p, norm(w), l), r1 = i + 1 < J.length ? J[i + 1][2] : last;
    // (each joint square, its corners cut; the knuckle a little proud)
    out.push(hull([...ring(at(p, norm(w), -0.08), w, side, r * 1.06, r * 0.98), ...ring(at(p, norm(w), l * 0.5), w, side, (r + r1) * 0.47, (r + r1) * 0.47), ...ring(at(q, norm(w), 0.06), w, side, r1 * 1.04, r1)]));
    if (i === J.length - 1 && nail) {
      const w1 = norm(w), back = cross(w1, norm(side));
      const c = at(at(q, w1, -0.34), back, -r1 * 0.98);
      out.push(hull([[-0.6, -0.4], [0.6, -0.4], [0.62, 0.34], [-0.62, 0.34], [0.3, 0.5], [-0.3, 0.5]].flatMap(([u, v]): V3[] => { const b = at(at(c, side, u * r1), w1, v); return [b, at(b, back, 0.14)]; }), Mat.Band));
    }
    p = q;
  });
  return out;
}
/** Palm up, the sand run into it, its fingers standing up round whoever walks in; the second broken off at its joint, its end fallen. */
const PALM: Piece = (() => {
  const add: Hull[] = [];
  // (the flat of it level, a step's height under where his own middle is said to be: whoever walks in stands on it)
  add.push(hull([[-1.95, -1.3, 0], [1.75, -1.6, 0], [-2.0, 1.7, 0], [1.9, 1.8, 0], [-1.5, -2.1, 0], [1.4, -2.2, 0], [-1.8, -1.3, -1.3], [1.7, -1.4, -1.3], [-1.7, 1.5, -1.3], [1.7, 1.6, -1.3]]));
  add.push(hull([[1.15, -2.0, 0.05], [2.2, -1.4, 0.2], [2.35, -0.3, 0.3], [1.5, -0.1, 0.05], [1.5, -1.4, 0.5], [1.95, -0.8, 0.62], [2.1, -1.4, -0.9], [1.2, -2.1, -0.9], [2.2, 0.0, -0.8], [0.9, -0.9, -0.1]]));
  add.push(hull([[-1.3, -2.0, 0.02], [-2.2, -1.4, 0.1], [-2.35, 0.6, 0.2], [-1.6, 0.4, 0.02], [-1.85, -1.4, 0.42], [-2.0, 0.2, 0.46], [-2.0, -1.4, -0.9], [-2.2, 0.6, -0.9], [-1.3, -2.1, -0.9]]));
  const F: [number, number, number, number][] = [[-1.66, 0.44, 0.9, -0.2], [-0.56, 0.5, 1.06, -0.06], [0.54, 0.52, 1.1, 0.06], [1.6, 0.48, 1.0, 0.18]];
  F.forEach(([x, r, l, s], i) => {
    const J: (readonly [V3, number, number])[] = [[[s * 0.9, 1.0, 0.42], 1.3 * l, r * 1.12], [[s * 0.6, 0.16, 1], 1.5 * l, r], [[-s * 0.2, -0.78, 0.62], 1.15 * l, r * 0.9]];
    add.push(...finger([x, 1.4, -0.3], i === 1 ? J.slice(0, 2) : J, [1, 0, 0], r * 0.74, i !== 1));
  });
  add.push(...finger([1.9, -0.9, 0.0], [[[1, 0.4, 0.5], 1.4, 0.6], [[-0.05, 0.4, 1], 1.35, 0.52]], [0.3, -1, 0.1], 0.38));
  // (the end that fell: it lies in the palm's mouth)
  add.push(...finger([-2.3, -3.2, 0.3], [[[1, -0.3, 0.06], 1.15, 0.46]], [0, 0.2, 1], 0.34));
  const wrist = limb([0, -4.9, -0.75], [0, -1.7, -0.6], [1.5, 1.05], [1.42, 0.8]);
  add.push(wrist, band(wrist, 0.16, [0, 1, 0], -3.6, -2.8), band(wrist, 0.26, [0, 1, 0], -3.4, -3.0));
  const cut = [hull([[-1.5, 3.9, 1.0], [0.0, 3.9, 1.4], [-1.5, 1.6, 1.45], [0.0, 1.6, 1.8], [-1.5, 3.9, 4], [0.0, 3.9, 4], [-1.5, 1.6, 4], [0.0, 1.6, 4]], Mat.Raw)];
  return { add, cut, over: [], off: [{ n: norm([0.2, -1, 0.15]), d: 4.35, rough: 0.5 }], reach: 6, worn: 0.4, sand: 0.35 };
})();
/** His other hand, shut round a staff that is broken off on both sides, on its forearm: x along the staff, y out over the knuckles, z up the arm. */
const FIST: Piece = (() => {
  const add: Hull[] = [];
  // (the back of the hand toward -y; the arm comes up from under it)
  add.push(hull([[-1.45, -1.0, -0.9], [1.45, -1.0, -0.9], [-1.62, -1.05, 1.0], [1.6, -1.05, 1.0], [-1.45, 0.5, -0.9], [1.45, 0.5, -0.9], [-1.55, 0.5, 1.1], [1.5, 0.5, 1.1], [-1.2, -1.25, 0.2], [1.2, -1.25, 0.2]]));
  for (let i = 0; i < 4; i++) {
    const x = -1.2 + i * 0.8, r = i === 0 ? 0.42 : 0.46, k = [0.9, 1.02, 1.06, 1][i];
    // (from the knuckle over the top, down the front, back in under: three flat runs, the knuckles between them proud)
    add.push(hull([...ring([x, -0.9, 0.95 * k], [0, 1, 0.12], [1, 0, 0], r, 0.42), ...ring([x, 0.7 * k, 1.28 * k], [0, 1, 0.12], [1, 0, 0], r, 0.42)]));
    add.push(hull([...ring([x, 0.72 * k, 1.5 * k], [0, 0.1, -1], [1, 0, 0], r, 0.42), ...ring([x, 1.16 * k, 0.8 * k], [0, 0.1, -1], [1, 0, 0], r * 1.02, 0.46), ...ring([x, 1.12 * k, -0.3], [0, 0.1, -1], [1, 0, 0], r * 0.96, 0.42)]));
    add.push(hull([...ring([x, 1.32 * k, -0.42], [0, -1, -0.1], [1, 0, 0], r * 0.94, 0.4), ...ring([x, 0.3, -0.56], [0, -1, -0.1], [1, 0, 0], r * 0.9, 0.36)]));
  }
  add.push(...finger([1.5, -0.7, -0.75], [[[0.5, 1, 0.25], 1.3, 0.52], [[-0.35, 1, 0.1], 0.95, 0.46], [[-1, 0.12, 0.05], 1.0, 0.42]], [0, 0, 1], 0.34));
  const staff = limb([-3.6, 0.5, 0.32], [4.6, 0.5, 0.32], [0.5, 0.5], [0.5, 0.5], 6, [0, 1, 0]);
  add.push(staff, band(staff, 0.13, [1, 0, 0], 2.6, 3.0), band(staff, 0.13, [1, 0, 0], -2.7, -2.4));
  const arm = hull([...ring([0, -0.3, -0.6], [0, 0, -1], [1, 0, 0], 1.12, 0.86), ...ring([0, -0.3, -1.7], [0, 0, -1], [1, 0, 0], 1.0, 0.86), ...ring([0, -0.45, -6.4], [0, 0, -1], [1, 0, 0], 1.6, 1.45)]);
  add.push(arm, band(arm, 0.18, [0, 0, 1], -3.5, -2.3), band(arm, 0.3, [0, 0, 1], -3.1, -2.7));
  return { add, cut: [], over: [], off: [{ n: norm([1, 0.25, 0.3]), d: 4.3, rough: 0.35 }, { n: norm([-1, 0.1, 0.4]), d: 3.2, rough: 0.35 }], reach: 6.8, worn: 0.4 };
})();

// --- his legs -----------------------------------------------------------------------------------------------------------------

/** A foot in its sandal, `shin` tiles of the leg over it; `strap`: how many times the thong goes round. */
function foot(shin: number, strap: number, lost: number): Piece {
  const add: Hull[] = [];
  const o: [number, number][] = [[-0.78, -2.35], [0.78, -2.35], [-1.05, -1.7], [1.05, -1.7], [-1.0, -0.1], [0.92, -0.1], [-1.5, 1.7], [1.4, 1.4], [-1.45, 3.1], [1.15, 2.6], [-0.9, 3.75], [0.3, 3.4]];
  add.push(hull(o.flatMap(([x, y]): V3[] => [[x, y, 0], [x, y, 0.42]]), Mat.Band));
  const body = hull([[-0.75, -2.05, 0.4], [0.75, -2.05, 0.4], [-0.62, -2.1, 1.3], [0.62, -2.1, 1.3], [-0.86, -1.3, 2.5], [0.86, -1.3, 2.5], [-0.8, 0.05, 2.45], [0.8, 0.05, 2.35], [-1.0, 1.1, 1.65], [0.8, 1.0, 1.35], [-1.3, 2.1, 1.0], [1.25, 1.75, 0.8], [-1.32, 2.15, 0.4], [1.3, 1.8, 0.4], [-0.95, -0.8, 0.4], [0.95, -0.8, 0.4]]);
  add.push(body);
  const T: [number, number, number, number][] = [[-0.98, 0.42, 1.5, 0.0], [-0.24, 0.3, 1.42, 0.02], [0.32, 0.28, 1.25, 0.04], [0.8, 0.26, 1.02, 0.07], [1.18, 0.24, 0.78, 0.1]];
  T.forEach(([x, r, l, s], i) => { if (i !== lost) add.push(...finger([x, 1.62 - i * 0.06, 0.42 + r], [[[s, 1, 0.1], l * 0.55, r * 1.06], [[s, 1, -0.22], l * 0.55, r * 1.02]], [-1, 0, 0], r * 0.8)); });
  const leg = hull([...ring([0, -0.62, 1.7], [0, 0, 1], [1, 0, 0], 0.9, 1.0), ...ring([0, -0.68, 3.1], [0, 0, 1], [1, 0, 0], 0.92, 1.02), ...ring([0, -0.95, 3 + shin], [0, 0, 1], [1, 0, 0], 1.35, 1.55)]);
  add.push(leg);
  for (const h of pair([[0.7, -0.4, 2.2], [1.08, -0.5, 2.25], [1.12, -0.75, 2.5], [0.7, -1.0, 2.6], [1.0, -0.9, 2.1], [0.8, -0.3, 2.65], [0.7, -0.8, 1.85]])) add.push(h);
  // (his straps: over the toes, over the instep, crossing up the leg)
  add.push(band(body, 0.12, [0, 1, 0.25], 1.45, 1.95), band(body, 0.12, [0, 0.78, 0.62], 1.18, 1.62), band(body, 0.1, [0, 0.95, 0.3], -1.35, -0.95));
  add.push(hull([[-0.72, 2.0, 1.1], [-0.5, 2.0, 1.1], [-0.74, 2.5, 0.8], [-0.5, 2.5, 0.8], [-0.72, 2.9, 0.4], [-0.52, 2.9, 0.4], [-0.72, 1.7, 0.6], [-0.5, 1.7, 0.6]], Mat.Band));
  for (let i = 0; i < strap; i++) for (const s of [-1, 1]) add.push(band(leg, 0.09, [0.62 * s, 0, 1], (2.95 + i * 1.15) / Math.hypot(0.62, 1), (3.25 + i * 1.15) / Math.hypot(0.62, 1)));
  return { add, over: [], cut: [hull([[0.9, -2.6, 0.5], [1.4, -1.5, 0.6], [0.55, -2.6, 1.5], [1.4, -2.6, 1.7], [0.8, -1.7, 0.9], [1.5, -2.6, 0.3]], Mat.Raw)], off: [{ n: norm([0.32, -0.18, 1]), d: 2.55 + shin, rough: 0.7 }], reach: 3.6 + shin, worn: 0.6 };
}
const FOOT = foot(2.6, 2, -1);
const SOLE = foot(1.5, 1, 3);
/** A knee, the leg bent: thigh and shin both going down into the sand; the hem of what he wore over the thigh. */
const KNEE: Piece = (() => {
  const add: Hull[] = [];
  const K: V3 = [0, 0, 4.7];
  const thigh = hull([...ring(at(K, [0, -0.2, -0.1], 1), [0, -0.72, -0.7], [1, 0, 0], 1.02, 0.95), ...ring([0, -2.0, 2.75], [0, -0.72, -0.7], [1, 0, 0], 1.38, 1.25), ...ring([0, -5.0, -0.6], [0, -0.72, -0.7], [1, 0, 0], 1.6, 1.5)]);
  const shin = hull([...ring([0, 0.05, 4.1], [0, 0.42, -1], [1, 0, 0], 0.95, 0.92), ...ring([0, 0.75, 2.6], [0, 0.42, -1], [1, 0, 0], 1.02, 1.1), ...ring([0, 2.0, -0.8], [0, 0.42, -1], [1, 0, 0], 0.74, 0.78)]);
  add.push(thigh, shin);
  // (the edge of the shinbone, the calf behind it, the kneecap: five flat faces and a rim)
  add.push(hull([[-0.24, 1.0, 3.9], [0.24, 1.0, 3.9], [-0.2, 2.86, -0.6], [0.2, 2.86, -0.6], [-0.6, 0.5, 3.6], [0.6, 0.5, 3.6], [-0.5, 2.2, -0.6], [0.5, 2.2, -0.6]]));
  add.push(hull([[-0.78, 0.0, 3.0], [0.78, 0.0, 3.0], [-0.95, -0.35, 2.1], [0.95, -0.35, 2.1], [-0.6, 0.75, 0.2], [0.6, 0.75, 0.2], [-0.8, 0.8, 2.9], [0.8, 0.8, 2.9], [-0.8, 1.0, 1.6], [0.8, 1.0, 1.6]]));
  add.push(hull([[-0.62, 0.35, 5.36], [0.62, 0.35, 5.36], [-0.82, 0.9, 4.95], [0.82, 0.9, 4.95], [-0.62, 1.12, 4.3], [0.62, 1.12, 4.3], [-0.42, 0.95, 3.75], [0.42, 0.95, 3.75], [-0.9, -0.1, 4.9], [0.9, -0.1, 4.9], [-0.85, 0.3, 4.0], [0.85, 0.3, 4.0], [-0.3, 1.24, 4.7], [0.3, 1.24, 4.7]]));
  // (the hem: heavy pleats, some broken short)
  const w = norm([0, -0.72, -0.7]);
  for (let i = 0; i < 9; i++) {
    const t = ((i - 4) / 4) * 1.75, r = 1.52, c = Math.cos(t), s = Math.sin(t);
    const upv = norm(cross([1, 0, 0], w));
    const o = (along: number, k: number, dt: number): V3 => { const q: V3 = [0, -2.05 + w[1] * along, 2.7 + w[2] * along]; const a: V3 = [Math.sin(t + dt) * k, 0, 0]; return at([q[0] + a[0], q[1], q[2]], upv, -Math.cos(t + dt) * k); };
    void c; void s;
    const from = -0.55 + 0.42 * rnd(i, 2, 9) + (i === 6 ? 0.8 : 0);
    add.push(hull([o(from, r + 0.12, -0.2), o(from, r + 0.34, 0.02), o(from, r + 0.12, 0.2), o(from, r - 0.4, -0.2), o(from, r - 0.4, 0.2), o(4.6, r + 0.42, -0.23), o(4.6, r + 0.7, 0.02), o(4.6, r + 0.42, 0.23), o(4.6, r - 0.2, -0.2), o(4.6, r - 0.2, 0.2)]));
  }
  const cut = [hull([[0.5, -0.9, 5.3], [1.5, 0.2, 4.7], [0.9, 0.6, 5.5], [1.6, -1.2, 5.6], [1.2, -0.9, 4.6], [1.7, 0.8, 5.4], [0.35, -0.2, 5.9]], Mat.Raw)];
  return { add, cut, over: [], off: [], reach: 6.6, worn: 0.5 };
})();

// --- his crown and his breast -------------------------------------------------------------------------------------------------

/** The front of his crown: a bent wall with its tines, some whole. */
const ARC: Piece = (() => {
  const seg = [-3, -2, -1, 0, 1, 2, 3];
  const C = crown([0, -2.6, 0], 2.55, 2.75, -0.4, 1.15, 3.1, seg, (i) => ({ '-3': 0.35, '-2': 1, '-1': 0.8, 0: 1, 1: 0.45, 2: 1, 3: 0 } as Record<string, number>)[String(i)] ?? 0, 0.5);
  return { ...C, over: [], worn: 0.6, off: [{ n: norm([1, -0.35, 0.3]), d: 3.0, rough: 0.5 }, { n: norm([-1, -0.5, 0.25]), d: 3.15, rough: 0.5 }], reach: 4.9 };
})();
/** Two tines and the bit of band they stood on. */
const TINE: Piece = (() => {
  const C = crown([0, -2.6, 0], 2.55, 2.75, -1.2, 1.15, 3.4, [0, 1], (i) => (i === 0 ? 1 : 0.62), 0.5);
  return { ...C, over: [], worn: 0.6, off: [{ n: norm([-1, 0, -0.5]), d: 1.0, rough: 0.45 }, { n: norm([0.9, -0.2, -0.75]), d: 2.05, rough: 0.5 }], reach: 4 };
})();
/** His breast and one shoulder: a broad collar of plates; where his neck was, a break; the arm gone above the elbow. */
const BREAST: Piece = (() => {
  const add: Hull[] = [], over: Hull[] = [];
  add.push(both([[2.5, 0.75, 1.2], [2.3, -0.95, 1.3], [1.1, 0.95, 1.95], [1.1, -0.8, 2.0], [2.55, 1.2, 0.3], [2.5, -1.3, 0.2], [1.2, 1.5, 0.6], [2.2, 1.25, -1.3], [1.0, 1.5, -0.9], [2.2, -1.3, -1.4], [1.7, 0.95, -3.6], [1.7, -1.1, -3.6]]));
  // (the two plates of his breast, a furrow between; under them the belly, in three)
  add.push(...pair([[0.1, 1.72, 0.9], [0.1, 1.86, -0.75], [2.25, 1.5, 0.7], [2.35, 1.5, -0.45], [1.5, 2.1, 0.0], [0.5, 2.08, 0.0], [1.6, 1.96, -0.8], [0.4, 1.98, -0.95], [1.2, 1.0, 1.1], [1.2, 1.0, -1.3]]));
  for (const [z0, z1, w] of [[-1.15, -1.85, 0.92], [-1.95, -2.6, 0.86], [-2.7, -3.5, 0.8]]) add.push(...pair([[0.08, 1.62, z0], [w, 1.5, z0], [0.08, 1.62, z1], [w * 0.95, 1.45, z1], [0.16, 1.8, (z0 + z1) / 2], [w * 0.8, 1.7, (z0 + z1) / 2], [0.08, 1, z0], [w, 1, z1]]));
  add.push(limb([0, 0.0, 1.6], [0, 0.15, 3.6], [1.22, 1.15], [1.08, 1.1]));
  // (the collar: a broad ring of plates over the shoulders, hanging in a bow on the breast)
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
    const t = ((i - 4) / 4) * 1.5, k0 = 1.28 + row * 0.66, k1 = k0 + 0.6;
    const o = (k: number, dt: number, lift: number): V3 => {
      const x = Math.sin(t + dt) * k * 1.16, z = 2.25 - Math.cos(t + dt) * k * 1.0;
      return [x, 1.72 + 0.3 * (z < 0.9 ? 1 : (2.2 - z) / 1.3) - 0.16 * x * x * 0.62 + lift, z];
    };
    if (row === 1 && (i === 2 || i === 7)) continue;
    over.push(hull([o(k0, -0.16, -0.9), o(k0, 0.16, -0.9), o(k1, -0.17, -0.9), o(k1, 0.17, -0.9), o(k0, -0.16, 0.12), o(k0, 0.16, 0.12), o(k1, -0.15, 0.26), o(k1, 0.15, 0.26)], row ? Mat.Hewn : Mat.Band));
  }
  const arm = hull([...ring([2.35, -0.1, 1.05], [0.6, 0, -1], [0, 1, 0], 1.2, 1.05), ...ring([3.1, -0.05, 0.2], [0.25, 0, -1], [0, 1, 0], 1.18, 1.0), ...ring([3.5, 0.1, -3.4], [0.1, 0, -1], [0, 1, 0], 0.95, 0.85)]);
  add.push(arm, band(arm, 0.16, [0.12, 0, 1], -1.35, -0.55), band(arm, 0.28, [0.12, 0, 1], -1.1, -0.8));
  return { add, cut: [], over, off: [{ n: norm([-0.2, 0.15, 1]), d: 2.75, rough: 0.6 }, { n: norm([-1, 0.05, 0.1]), d: 2.35, rough: 0.7 }, { n: norm([0.3, 0.1, -1]), d: 3.4, rough: 0.6 }], reach: 5.6, worn: 0.3 };
})();

export const PIECES = { head: HEAD, palm: PALM, fist: FIST, foot: FOOT, sole: SOLE, knee: KNEE, arc: ARC, tine: TINE, breast: BREAST } as const;
export type PieceName = keyof typeof PIECES;

// --- how far a place is from him ----------------------------------------------------------------------------------------------

/** Flat splinters: a height that runs straight between the corners of a slanting net, -0.5 to 0.5. */
function splint(u: number, v: number, seed: number): number {
  const s = (u + v) * 0.366, i = Math.floor(u + s), j = Math.floor(v + s);
  const fx = u + s - i, fy = v + s - j;
  const a = rnd(i, j, seed), c = rnd(i + 1, j + 1, seed);
  if (fx > fy) { const b = rnd(i + 1, j, seed); return a + (b - a) * fx + (c - b) * fy - 0.5; }
  const b = rnd(i, j + 1, seed);
  return a + (b - a) * fy + (c - b) * fx - 0.5;
}
/** What a place finds: how far, which way the flat it is on looks, what it is, how near an edge and which way the flat beyond that looks. */
export interface Found { d: number; n: V3; m: Mat; edge: number; n2: V3; plane: number }
export const found = (): Found => ({ d: 99, n: [0, 0, 1], m: Mat.Hewn, edge: 9, n2: [0, 0, 1], plane: 0 });

/** How far (x, y, z), in the piece's own measure, is from it; with `f`, all that is there. */
export function pieceAt(P: Piece, x: number, y: number, z: number, seed: number, f?: Found): number {
  let best = 1e9, who = -1, bp = 0, b2 = -1, bi = 0;
  for (let k = 0; k < P.add.length; k++) {
    const h = P.add[k];
    const dx = x - h.c[0], dy = y - h.c[1], dz = z - h.c[2];
    const far = Math.sqrt(dx * dx + dy * dy + dz * dz) - h.r;
    if (far >= best) continue;
    const p = h.p;
    let m1 = -1e9, m2 = -1e9, i1 = 0, i2 = 0;
    for (let i = 0; i < p.length; i += 4) {
      const v = p[i] * x + p[i + 1] * y + p[i + 2] * z - p[i + 3];
      if (v > m1) (m2 = m1), (i2 = i1), (m1 = v), (i1 = i);
      else if (v > m2) (m2 = v), (i2 = i);
    }
    // (outside, off its corner: the ball's own distance may be the better)
    const v = far > m1 ? far : m1;
    if (v < best) (best = v), (who = k), (bp = i1), (b2 = i2), (bi = m1 - m2);
  }
  // (its edges chipped, here and there a bite out of them)
  let chip = 0;
  if (best < 0.4 && who >= 0 && bi < 0.3) {
    const q = splint(x * 1.7 + z * 1.1, y * 1.7 - z * 1.0, seed + 7) - 0.5 + 0.6 * P.worn;
    if (q > 0) chip = q * 0.5 * (1 - bi / 0.3);
  }
  let d = best + chip;
  let how = 0, ci = -1, cp = 0, ce = 9, c2 = 0;
  for (let k = 0; k < P.cut.length; k++) {
    const h = P.cut[k];
    const dx = x - h.c[0], dy = y - h.c[1], dz = z - h.c[2];
    if (h.r - Math.sqrt(dx * dx + dy * dy + dz * dz) < d) continue;
    const p = h.p;
    let m1 = -1e9, m2 = -1e9, i1 = 0, i2 = 0;
    for (let i = 0; i < p.length; i += 4) {
      const v = p[i] * x + p[i + 1] * y + p[i + 2] * z - p[i + 3];
      if (v > m1) (m2 = m1), (i2 = i1), (m1 = v), (i1 = i);
      else if (v > m2) (m2 = v), (i2 = i);
    }
    if (h.m === Mat.Raw) m1 += 0.22 * splint(x * 1.6 + y * 0.7, z * 1.6 - y * 0.9, seed + k);
    if (-m1 > d) (d = -m1), (how = 1), (ci = k), (cp = i1), (ce = m1 - m2), (c2 = i2);
  }
  // (what is laid on after)
  let oi = -1, op = 0, o2 = 0, oe = 9;
  for (let k = 0; k < P.over.length; k++) {
    const h = P.over[k];
    const dx = x - h.c[0], dy = y - h.c[1], dz = z - h.c[2];
    const far = Math.sqrt(dx * dx + dy * dy + dz * dz) - h.r;
    if (far >= d) continue;
    const p = h.p;
    let m1 = -1e9, m2 = -1e9, i1 = 0, i2 = 0;
    for (let i = 0; i < p.length; i += 4) {
      const v = p[i] * x + p[i + 1] * y + p[i + 2] * z - p[i + 3];
      if (v > m1) (m2 = m1), (i2 = i1), (m1 = v), (i1 = i);
      else if (v > m2) (m2 = v), (i2 = i);
    }
    const v = far > m1 ? far : m1;
    if (v < d) (d = v), (how = 3), (oi = k), (op = i1), (o2 = i2), (oe = m1 - m2);
  }
  for (let k = 0; k < P.off.length; k++) {
    const o = P.off[k];
    const v = dot(o.n, [x, y, z]) - o.d;
    if (v < d - o.rough) continue;
    const u = norm(cross(o.n, Math.abs(o.n[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1])), w = cross(o.n, u);
    const a = dot(u, [x, y, z]), b = dot(w, [x, y, z]);
    const q = v + o.rough * (splint(a * 0.8, b * 0.8, seed + 60 + k) + 0.45 * splint(a * 2.1, b * 2.1, seed + 70 + k));
    if (q > d) (d = q), (how = 2);
  }
  if (f) {
    f.d = d;
    f.edge = 9;
    if (how === 3) {
      const p = P.over[oi].p;
      f.m = P.over[oi].m;
      f.n = [p[op], p[op + 1], p[op + 2]];
      f.n2 = [p[o2], p[o2 + 1], p[o2 + 2]];
      f.edge = oe;
      f.plane = 3000 + oi * 97 + op;
    } else if (how === 1) {
      const p = P.cut[ci].p;
      f.m = P.cut[ci].m;
      f.n = [-p[cp], -p[cp + 1], -p[cp + 2]];
      f.plane = 1000 + ci * 40 + cp;
      f.edge = -ce;
      f.n2 = [-p[c2], -p[c2 + 1], -p[c2 + 2]];
    } else if (how === 2) f.m = Mat.Raw;
    else {
      const p = P.add[who].p;
      f.m = chip > 0.03 ? Mat.Raw : P.add[who].m;
      f.n = [p[bp], p[bp + 1], p[bp + 2]];
      f.n2 = [p[b2], p[b2 + 1], p[b2 + 2]];
      f.edge = bi;
      f.plane = who * 97 + bp;
    }
  }
  return d;
}
/** THE COURSES: at a place of him, on a flat that looks `n`: [how many picture dots to the nearest joint above or below it, to the joint beside it, the block's own number]. */
export function blockAt(x: number, y: number, z: number, n: V3, seed: number, scale: number): [number, number, number] {
  const flat = Math.abs(n[2]) > 0.75;
  const up = (flat ? y : z) * scale, side = (flat ? x : Math.abs(n[0]) > Math.abs(n[1]) ? y : x) * scale;
  const H = 0.27;
  const row = Math.floor(up / H), q = up / H - row;
  const L = 0.62 + 0.3 * rnd(row, 1, seed);
  const s = side / L + rnd(row, 2, seed), i = Math.floor(s), r = s - i;
  return [Math.min(q, 1 - q) * H * 39 * (q < 0.5 ? 1 : -1), Math.min(r, 1 - r) * L * 39, row * 131 + i * 17];
}
