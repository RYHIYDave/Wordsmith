// FLOOR 6'S BOSS, THE UNFINISHED, DRAWN ANEW: his body in his three states and the painter of flat stone pieces that shows him
// (tools/unfinished_drawn.ts draws his fight's pages with it). NOTHING OF IT IS IN THE GAME: the game's is unfinished2_sculpt.ts.
//   ONE BODY, THREE STATES. The finished king is always there; over him lies the wall's own rock, block by block, on his bones. RAW: all
//     of it (group A and B). HALF DONE: A is gone. FINISHED: B too. So what breaks off him in the fight is what one saw on him.
//   ONE STONE: the hard blue grey stone of his own wall (art/quarry_anew.ts, its ramp HARD), in every state. What changes is its surface:
//     broken, chiselled, polished (more depth between its tones, one hard white edge where the sun strikes).
//   THE MASON'S LINES: the cuts still to be made, straight, thin, red gold: a plane through the rock on one bone, seen where it comes out.
//     They and his eyes are the only light on him.
// HOW HE IS PAINTED: convex pieces with edges, seen as the game's camera sees (from above at 30 degrees), a dot to a picture dot; one low
// sun from the left with his own shadow on him; nine tones, blue and violet in the dark; no smoothing.
// Measures: dots. x to the screen's right, y up, z along the ground toward the eye. A tile is 45.25 across.
export type V = [number, number, number];
export type M3 = [V, V, V];
export interface Frame { o: V; m: M3 }
export type RGB = [number, number, number];
export type State = 'raw' | 'half' | 'done';

export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V): V => mul(a, 1 / (Math.hypot(...a) || 1));
export const mix = (a: V, b: V, k: number): V => add(mul(a, 1 - k), b, k);
/** A frame's three axes are the matrix's columns: `m[0]` its x, `m[1]` its y, `m[2]` its z. */
export const app = (m: M3, v: V): V => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]];
export const mm = (a: M3, b: M3): M3 => [app(a, b[0]), app(a, b[1]), app(a, b[2])];
export const at = (f: Frame, v: V): V => add(f.o, app(f.m, v));
export const rotX = (a: number): M3 => [[1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)]];
export const rotY = (a: number): M3 => [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)]];
export const rotZ = (a: number): M3 => [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
export const ID: M3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const hash = (a: number, b = 0, s = 0): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
export function noise(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t: number): number => t * t * (3 - 2 * t), a = f(u), b = f(v);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
}
export const fbm = (x: number, y: number, s: number): number => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 3) * 0.3 + noise(x * 4.3, y * 4.3, s + 7) * 0.15;

export const enum Mat { Raw, Hewn, Polish, Floor, Break, Eye, Dark, Wood, Iron, Rock }
/** How much bigger he stands than his numbers here: raw, as tall as today's boss to a dot (266). */
export const TALL = 1.247;
const HARD: RGB[] = [[20, 20, 44], [32, 33, 62], [48, 51, 84], [66, 69, 104], [96, 92, 124], [128, 120, 140], [160, 150, 160], [196, 186, 184], [236, 226, 212]];
/** The same stone polished: the raw one's tones, turning to violet and indigo a little sooner. */
const POL: RGB[] = [[18, 17, 42], [29, 28, 60], [44, 43, 82], [62, 60, 104], [90, 84, 124], [120, 111, 140], [152, 141, 158], [194, 183, 184], [240, 231, 216]];
const DUST: RGB[] = [[28, 34, 66], [38, 47, 80], [44, 58, 94], [58, 76, 109], [80, 92, 120], [158, 142, 134], [200, 178, 145], [218, 197, 158], [236, 218, 182]];
const BREAK: RGB[] = [[30, 32, 60], [44, 48, 80], [62, 68, 100], [84, 88, 118], [118, 112, 136], [156, 144, 150], [192, 178, 172], [222, 208, 194], [246, 236, 218]];
const WOOD: RGB[] = [[32, 26, 56], [50, 38, 72], [74, 52, 80], [102, 70, 80], [132, 92, 84], [164, 118, 90], [194, 148, 106], [220, 180, 134], [240, 212, 170]];
const IRON: RGB[] = [[22, 22, 46], [32, 34, 64], [46, 50, 84], [64, 70, 104], [88, 94, 124], [118, 122, 144], [154, 154, 166], [196, 194, 192], [238, 234, 222]];
/** The light in him: the quarry's own FIRE (quarry_anew.ts), the same the cult's runes burn with: plum at its rim, hot pink, gold at its heart. */
const EYE: RGB[] = [[246, 106, 112], [255, 200, 140], [255, 250, 228]], CUT_IN: RGB = [255, 200, 140], CUT: RGB = [226, 34, 98], GLOW: RGB = [226, 44, 104];
/** THE SHADE SIDE HAS ITS OWN TONES, as many as the lit one: 0 the deep of a crack, 1 to 4 the stone in blue shade; and three more where the floor's sun strikes up from
 *  below (`BOUNCE`). In each ramp they stand behind the nine lit ones: SH + 0 to 4, BO + 0 to 2. */
const SH = 9, BO = 14;
const dusk = (r: RGB[], k: number, cool: number): RGB[] => [...r, ...([[27, 28, 56], [44, 48, 82], [60, 66, 102], [79, 84, 120], [103, 106, 140]] as RGB[]).map((c, i): RGB => [c[0] + k * i - cool, c[1] + k * i - cool, c[2] + k * i]), ...([[96, 80, 110], [128, 100, 116], [164, 128, 122]] as RGB[]).map((c): RGB => [c[0] + k * 2, c[1] + k * 2, c[2] + k * 2])];
const HARD2 = dusk(HARD, 0, 0), POL2 = dusk(POL, 1, 3), BREAK2 = dusk(BREAK, 3, 0), WOOD2 = [...WOOD, WOOD[0], WOOD[1], WOOD[2], WOOD[3], WOOD[4], WOOD[3], WOOD[4], WOOD[5]] as RGB[], IRON2 = dusk(IRON, 2, 2);
const RAMP: RGB[][] = [HARD2, HARD2, POL2, dusk(DUST, 1, 1), BREAK2, EYE, HARD2, WOOD2, IRON2, HARD2];
/** THE SAME DOTS IN THE HALL'S SUN AND IN ITS SHADE: what each tone of a ramp is there. In the sun he is honey and rose, his far side the quarry's blue shade with the floor's
 *  warmth on it; in the shade what looks up has a cold clear light of the sky. */
const IN_SUN: RGB[] = [[40, 32, 64], [58, 50, 86], [84, 70, 102], [112, 88, 108], [146, 110, 116], [188, 150, 132], [222, 188, 148], [244, 218, 178], [255, 246, 222], [30, 27, 60], [50, 50, 92], [68, 72, 116], [88, 95, 138], [116, 120, 158], [104, 80, 112], [138, 100, 112], [180, 134, 116]];
const IN_SHADE: RGB[] = [[28, 30, 58], [40, 46, 80], [58, 68, 106], [76, 90, 130], [96, 114, 154], [122, 144, 184], [152, 176, 212], [184, 206, 234], [218, 232, 246], [22, 24, 50], [38, 43, 78], [52, 60, 98], [68, 78, 118], [90, 103, 143], [70, 66, 102], [90, 80, 112], [112, 96, 120]];
const lean = (r: RGB[], m: number): RGB[] => r.map((c, i): RGB => (m === Mat.Polish ? (i > 4 && i < SH ? [c[0], c[1] - 2, c[2] + 6] : [c[0] - 2, c[1] - 4, c[2] + 4]) : m === Mat.Break ? [Math.min(255, c[0] + 7), Math.min(255, c[1] + 7), Math.min(255, c[2] + 5)] : c));
/** Every colour of his own there is (its glow on it too), and what it is in the sun and in the shade: `dress()` for the bake. */
export function dress(): Map<number, [RGB, RGB]> {
  const o = new Map<number, [RGB, RGB]>(), key = (c: number[]): number => (Math.floor(c[0]) & 255) | ((Math.floor(c[1]) & 255) << 8) | ((Math.floor(c[2]) & 255) << 16), glow = (c: number[], b: number): RGB => c.map((q, i) => Math.floor(Math.min(255, q * (1 - b) + GLOW[i] * b))) as RGB;
  for (const m of [Mat.Raw, Mat.Break, Mat.Polish]) RAMP[m].forEach((c, i) => { for (const b of [0, 0.55, 0.4, 0.16]) { const k = key(glow(c, b)); if (!o.has(k)) o.set(k, [glow(lean(IN_SUN, m)[i], b), glow(lean(IN_SHADE, m)[i], b)]); } });
  return o;
}
export const RAMPS = { HARD, POL, DUST, BREAK };

/** One flat face: its corners, its piece's number, the bone it hangs on (its marks and lines are in the bone's measure). */
interface Face { p: V[]; n: V; mat: Mat; piece: number; jit: number; frame: number; id: number; trim?: [number, number] }
/** A cut still to be made: the plane n.p = d in a frame's own measure, on that frame's raw rock. */
export interface Cut { frame: number; n: V; d: number; w?: number; in?: [V, number] }

export class Solid {
  faces: Face[] = [];
  frames: Frame[] = [{ o: [0, 0, 0], m: ID }];
  cuts: Cut[] = [];
  /** (while pieces are laid: from where to where, in their frame's height, a border is worked into them) */
  trim?: [number, number];
  n = 0;
  frame(f: Frame): number { this.frames.push(f); return this.frames.length - 1; }
  /** All of it `k` times as big about the middle of the ground (his marks and lines go with it). */
  scale(k: number): void {
    for (const f of this.faces) f.p = f.p.map((q) => mul(q, k));
    this.frames = this.frames.map((f) => ({ o: mul(f.o, k), m: f.m.map((a) => mul(a, 1 / k)) as M3 }));
  }
  /** The piece whose corners these are (in the frame's own measure). */
  hull(pts: V[], mat: Mat, frame = 0, seed = 0): void {
    const f = this.frames[frame], id = ++this.n, seen = new Set<string>(), c = mul(pts.reduce((a, b) => add(a, b), [0, 0, 0] as V), 1 / pts.length);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
      let n = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]));
      if (Math.hypot(...n) < 1e-5) continue;
      n = norm(n);
      let d = dot(n, pts[i]);
      if (dot(n, c) > d) { n = mul(n, -1); d = -d; }
      const on: number[] = [];
      let out = false;
      for (let q = 0; q < pts.length; q++) { const e = dot(n, pts[q]) - d; if (e > 0.02) { out = true; break; } if (e > -0.02) on.push(q); }
      if (out) continue;
      const key = on.join();
      if (seen.has(key)) continue;
      seen.add(key);
      const m = mul(on.reduce((a, q) => add(a, pts[q]), [0, 0, 0] as V), 1 / on.length), x = norm(sub(pts[on[0]], m)), y = cross(n, x);
      on.sort((a, b) => Math.atan2(dot(sub(pts[a], m), y), dot(sub(pts[a], m), x)) - Math.atan2(dot(sub(pts[b], m), y), dot(sub(pts[b], m), x)));
      this.faces.push({ p: on.map((q) => at(f, pts[q])), n: norm(app(f.m, n)), mat, piece: id, jit: hash(id + Math.round(n[0] * 2.4) * 7, Math.round(n[1] * 2.4) * 3 + Math.round(n[2] * 2.4) * 11, 5) - 0.5, frame, id: this.faces.length + 1, trim: this.trim });
    }
  }
  /** A block of the wall: `h` its halves; its corners not quite true, some broken off. */
  block(c: V, h: V, mat: Mat, frame = 0, seed = 1, o: { r?: M3; chip?: number; jit?: number; top?: number } = {}): void {
    const r = o.r ?? ID, pts: V[] = [], j = o.jit ?? 0.08, chip = o.chip ?? 0.35, s = Math.min(...h);
    for (let i = 0; i < 8; i++) {
      const g: V = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1], tp = g[1] > 0 ? o.top ?? 1 : 1;
      const q: V = [g[0] * h[0] * tp * (1 - j * hash(seed, i, 1)), g[1] * h[1] * (1 - j * hash(seed, i, 2)), g[2] * h[2] * tp * (1 - j * hash(seed, i, 3))];
      const cut = hash(seed, i, 4) < chip ? s * (0.35 + 0.75 * hash(seed, i, 6)) : 0;
      if (!cut) pts.push(add(c, app(r, q)));
      else for (let a = 0; a < 3; a++) { const w: V = [...q]; w[a] -= g[a] * Math.min(cut * (0.6 + 0.9 * hash(seed, i, 7 + a)), h[a] * 0.95); pts.push(add(c, app(r, w))); }
    }
    this.hull(pts, mat, frame, seed);
  }
  /** Rings of eight corners one above the other, each two a piece: [y, half width, half depth, middle x, middle z, how much corner is cut]. */
  loft(rings: number[][], mat: Mat, frame = 0, seed = 1): void {
    const R = rings.map(([y, w, d, cx = 0, cz = 0, k = 0.4]): V[] => {
      const a = w * k, b = d * k;
      return [[w - a, d], [w, d - b], [w, -d + b], [w - a, -d], [-w + a, -d], [-w, -d + b], [-w, d - b], [-w + a, d]].map(([x, z]) => [cx + x, y, cz + z] as V);
    });
    for (let i = 0; i + 1 < R.length; i++) this.hull([...R[i], ...R[i + 1]], mat, frame, seed + i);
  }
  /** A lump of quarry rock: longer than it is wide, its corners broken, here and there a side the saw left flat; the grain runs through it. */
  rock(c: V, size: number, seed: number, mat: Mat = Mat.Rock): void {
    const f = this.frame({ o: c, m: mm(rotY(hash(seed, 1) * 6.28), mm(rotX((hash(seed, 2) - 0.5) * 2.4), rotZ((hash(seed, 3) - 0.5) * 2.4))) }), k: V = [1.1 + 0.25 * hash(seed, 4), 0.72 + 0.25 * hash(seed, 5), 0.85 + 0.25 * hash(seed, 6)], p: V[] = [], saw = hash(seed, 7) > 0.45 ? 0.52 + 0.2 * hash(seed, 8) : 9;
    for (let i = 0; i < 17; i++) {
      const a = hash(seed, i, 11) * 6.283, y = 2 * hash(seed, i, 12) - 1, q = Math.sqrt(1 - y * y), u: V = [Math.cos(a) * q, y, Math.sin(a) * q], e = 0.62 / Math.max(Math.abs(u[0]), Math.abs(u[1]), Math.abs(u[2])) + 0.42 + 0.12 * hash(seed, i, 13), v: V = [u[0] * e * k[0] * size, u[1] * e * k[1] * size, u[2] * e * k[2] * size];
      if (v[0] > saw * size) v[0] = saw * size;
      p.push(v);
    }
    this.hull(p, mat, f, seed);
  }
  /** A broken stone. */
  stone(c: V, r: number, mat: Mat, seed: number, flat = 1, frame = 0): void {
    const p: V[] = [];
    const N = r > 14 ? 26 : 13; for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.4 + hash(seed, 1) * 6, q = Math.sqrt(1 - y * y), k = r * (N > 13 ? 0.76 + 0.3 * hash(seed, i, 2) : 0.78 + 0.3 * hash(seed, i, 2)); p.push(add(c, [Math.cos(a) * q * k * (N > 13 ? 0.9 + 0.3 * hash(seed, 9) : 1), y * k * flat, Math.sin(a) * q * k])); }
    this.hull(p, mat, frame, seed);
  }
}

// --- the painter ---
export const C30 = Math.sqrt(3) / 2;
export interface Dust { p: V; r: number; seed: number; tall?: number; k?: number; mat?: 0 | 1 }
/** A sheet that a hand has just swept: from root to tip in each place it was. */
export interface Sweep { a: V[]; b: V[]; seed: number; k?: number }
export interface Sprite { w: number; h: number; ax: number; ay: number; d: Uint8Array }
export interface Ground { tone(x: number, z: number, lit: boolean, sx: number, sy: number, under: number): RGB | null }
export interface View { w: number; h: number; mid: V; sun?: V; ground?: Ground | null; lit?: (p: V) => boolean; dust?: Dust[]; sweeps?: Sweep[]; sprites?: { s: Sprite; p: V }[]; back?: (sx: number, sy: number) => RGB; black?: boolean; lines?: number; clear?: boolean; amb?: number; /** the sun's own picture, dots a side (one figure needs far fewer than a scene) */ map?: number;
  /** pieces up to this number are lit whatever `lit` says; the light the ground's shades fall by; the raw rock painted as the wall that stands there */
  own?: number; cast?: V; vein?: Frame; wall?: (sx: number, sy: number) => RGB; glow?: { p: V; r: number }[] }
export const SUN: V = norm([-0.84, 0.5, 0.2]);

/** Where the light lies broad on polished stone: half way between the sun and the eye. */
const GL = norm([-0.62, 0.34, 0.71]);
/** The border worked into crown, belt and hem: a mason's key, six to a turn. */
const KEY = ['111110', '100010', '101110'];
/** His veins, through body and mantle as one piece of rock: which way, how far off his middle, how thick. */
const VEINS: [V, number, number][] = [[norm([0.62, 0.5, 0.18]), 108, 1.7], [norm([0.8, -0.42, -0.1]), -58, 1.4], [norm([-0.35, 0.86, 0.3]), 86, 1.2]];

export function paint(s: Solid, v: View): Uint8Array {
  const { w, h } = v, L = v.sun ?? SUN, N = w * h, out = new Uint8Array(N * 4), z = new Float32Array(N).fill(-1e9), id = new Int32Array(N);
  const cx = w / 2 - v.mid[0], cy = h / 2 + v.mid[1] * C30 - v.mid[2] * 0.5;
  const see = (p: V): V => [p[0] + cx, cy - p[1] * C30 + p[2] * 0.5, p[2] * C30 + p[1] * 0.5];
  // (the sun's own eye: two axes across its light)
  const lx = norm(cross([0, 1, 0], L)), ly = cross(L, lx), SW = v.map ?? 1500, SO = SW / 2, sz = new Float32Array(SW * SW).fill(-1e9), sid = new Int32Array(SW * SW), m0: V = [v.mid[0], 0, v.mid[2]];
  const sunSees = (p0: V): V => { const p = sub(p0, m0); return [dot(p, lx) + SO, dot(p, ly) + SO, dot(p, L)]; };
  const fill = (P: V[], W: number, H: number, zb: Float32Array, ib: Int32Array, n: number): void => {
    for (let k = 1; k + 1 < P.length; k++) {
      const [a, b, c] = [P[0], P[k], P[k + 1]], ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(ar) < 1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) + 0.5)), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) + 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / ar, t = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / ar;
        if (u < -1e-4 || t < -1e-4 || u + t > 1.0001) continue;
        const d = a[2] + u * (b[2] - a[2]) + t * (c[2] - a[2]), q = y * W + x;
        if (d > zb[q]) { zb[q] = d; ib[q] = n; }
      }
    }
  };
  const EYEV: V = [0, 0.5, C30], K = v.cast ?? L, kx = norm(cross([0, 1, 0], K)), ky = cross(K, kx), cz = v.cast ? new Float32Array(SW * SW).fill(-1e9) : sz, ci = v.cast ? new Int32Array(SW * SW) : sid, foot = new Float32Array(SW * SW).fill(-1e9), fi = new Int32Array(SW * SW);
  const castSees = (p0: V): V => { const p = sub(p0, m0); return [dot(p, kx) + SO, dot(p, ky) + SO, dot(p, K)]; };
  for (const f of s.faces) {
    if (dot(f.n, EYEV) > 0) fill(f.p.map(see), w, h, z, id, f.id);
    if (f.mat !== Mat.Eye) fill(f.p.map(sunSees), SW, SW, sz, sid, f.id);
    if (v.cast) fill(f.p.map(castSees), SW, SW, cz, ci, f.id);
    if (Math.min(...f.p.map((q) => q[1])) < 24) fill(f.p.map((q) => [q[0] - m0[0] + SO, q[2] - m0[2] + SO, 1] as V), SW, SW, foot, fi, 1);
  }
  const place = (x: number, y: number, d: number): V => { const up = cy - (y + 0.5); return [x + 0.5 - cx, up * C30 + d * 0.5, -up * 0.5 + d * C30]; };
  const dark = (p: V, n: V | null, piece: number): boolean => {
    const q = sunSees(n ? add(p, n, 0.9) : p), i = Math.floor(q[1]) * SW + Math.floor(q[0]);
    if (q[0] < 0 || q[1] < 0 || q[0] >= SW || q[1] >= SW) return false;
    return sz[i] > q[2] + (sid[i] && piece && s.faces[sid[i] - 1].piece === piece ? 5 : 1.6);
  };
  /** (how much of something stands right over this dot of the ground, or beside it: 0, 1, 2) */
  const under = (p: V): number => {
    const x = Math.floor(p[0] - m0[0] + SO), y = Math.floor(p[2] - m0[2] + SO), g = (a: number, b: number): boolean => a >= 0 && b >= 0 && a < SW && b < SW && fi[b * SW + a] > 0;
    if (g(x, y)) return 2;
    for (const [d, k] of [[7, 2], [15, 1]]) for (let a = 0; a < 8; a++) if (g(x + Math.round(d * Math.cos(a * 0.785)), y + Math.round(d * 1.3 * Math.sin(a * 0.785)))) return k;
    return 0;
  };
  const shaded = (p: V): boolean => { const q = castSees(p), i = Math.floor(q[1]) * SW + Math.floor(q[0]); return q[0] >= 0 && q[1] >= 0 && q[0] < SW && q[1] < SW && cz[i] > q[2] + 1.6; };
  const set = (i: number, c: RGB, a = 255): void => { out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = a; };
  const isLit = v.lit ?? (() => true), hot = new Uint8Array(N), tone = new Int8Array(N).fill(-1), pos: (V | null)[] = v.glow || (v.lines ?? 1) > 0 ? new Array(N).fill(null) : [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, up = cy - (y + 0.5);
    // the ground: where the eye's way meets y = 0
    const gz = -up / 0.5, gd = gz * C30, onG = v.ground && (!id[i] || z[i] < gd);
    if (onG || !id[i]) {
      if (id[i] && z[i] < gd) id[i] = 0;
      if (v.black) { if (v.back) set(i, v.back(x, y)); continue; }
      const p: V = [x + 0.5 - cx, 0, gz], c = v.ground?.tone(p[0], gz, isLit(p) && !shaded(p), x, y, under(p));
      if (c) { set(i, c); z[i] = gd; pos[i] = p; } else if (v.back) set(i, v.back(x, y));
      continue;
    }
    if (v.black) { set(i, [22, 20, 34]); continue; }
    const f = s.faces[id[i] - 1], p = place(x, y, z[i]);
    pos[i] = p;
    if (f.mat === Mat.Eye) { set(i, EYE[f.jit > 0.28 ? 2 : 1]); hot[i] = 2; continue; }
    const nl = dot(f.n, L), lit = nl > 0.03 && (f.piece <= (v.own ?? 0) || isLit(p)) && !dark(p, f.n, f.piece), F = s.frames[f.frame], r = sub(p, F.o), q: V = [dot(r, F.m[0]), dot(r, F.m[1]), dot(r, F.m[2])];
    if (v.wall && f.mat === Mat.Raw) { const c = v.wall(x, y), g = f.n[1] > 0.6 ? 1.2 : f.n[0] > 0.3 ? 0.72 : f.n[0] < -0.85 ? 1.1 : 1; let e = g * (1 + 0.1 * f.jit); if (f.frame === 0) e = 1; set(i, [Math.min(255, c[0] * e), Math.min(255, c[1] * e), Math.min(255, c[2] * e)]); hot[i] = 3; continue; }
    let t = lit ? 4.35 + (f.mat === Mat.Polish ? 2.5 : 3.75) * nl : 1.5 + 1.5 * Math.max(0, f.n[1]) + 0.95 * Math.max(0, f.n[2]) + 0.25 * Math.max(0, f.n[0]) + 0.7 * Math.max(0, -f.n[0]) + (v.amb ?? 0);
    const t0 = t;
    t += (lit ? 1 : 1.35) * f.jit * (f.mat === Mat.Polish ? 0.22 : f.mat === Mat.Raw ? 1.0 : 0.75);
    if (f.mat === Mat.Dark) t = lit ? 2.2 : 0.4;
    // the surface: which way across the face
    const an = f.n, U = Math.abs(dot(an, F.m[1])) > 0.58 ? q[0] : q[1], W2 = Math.abs(dot(an, F.m[0])) > 0.58 ? q[2] : Math.abs(dot(an, F.m[1])) > 0.58 ? q[2] : q[0];
    if (f.mat === Mat.Raw || f.mat === Mat.Break || f.mat === Mat.Floor) {
      const g = fbm(W2 / 15 + f.piece * 3.1, U / 6, 4);
      if (g > 0.66) t -= lit && f.mat === Mat.Break ? 0.5 : 0.85; else if (g < 0.27) t += 0.7;
      if (f.mat === Mat.Raw && Math.abs(dot(an, F.m[1])) < 0.5) {
        // (the wall's own courses go on through him)
        const cy2 = Math.floor(q[1] / 8.6), jy = q[1] / 8.6 - cy2, jx = W2 / 23 + hash(cy2, 3) * 0.9;
        if (jy < 0.1 || jx - Math.floor(jx) < 0.05) t -= 1.1; else t += (hash(cy2, Math.floor(jx), 9) - 0.5) * 0.8;
      }
    } else if (f.mat === Mat.Hewn) {
      // the chisel's strokes: short, all one way on a face, in rows
      const sl = f.piece % 2 ? 0.7 : -0.7, a = U + W2 * sl, b = W2 - U * sl, row = Math.floor(b / 9), k = Math.floor(a / 3.4 + hash(row, f.piece, 1) * 9);
      if (((a / 3.4 + hash(row, f.piece, 1) * 9) % 1 + 1) % 1 < 0.34 && hash(k, row, f.piece) > 0.62) t -= 0.95;
    }
    let dim = 0;
    if (f.mat === Mat.Rock) { const g = q[1] / 4.6 + 1.6 * fbm(q[0] / 17, q[2] / 17, f.piece % 9), e = g - Math.floor(g), b = Math.floor(g); if (e < 0.2 && hash(b, f.piece % 7) > 0.3) t -= 0.95; else t += (hash(b, f.piece, 3) - 0.5) * 0.9; }
    if (f.mat === Mat.Polish) {
      const ra = app(F.m, [q[0], 0, q[2]]), sm = norm(add(mul(f.n, 0.42), norm(ra), 0.58)), gl = dot(sm, GL);
      if (lit) t += gl > 0.968 ? 2.7 : gl > 0.93 ? 1.6 : gl > 0.87 ? 0.7 : 0; else if (gl > 0.72) t += 0.6;
      const sl = f.piece % 2 ? 0.7 : -0.7, a = U + W2 * sl, b = W2 - U * sl, row = Math.floor(b / 11);
      if (((a / 4.5 + hash(row, f.piece, 1) * 9) % 1 + 1) % 1 < 0.26 && hash(Math.floor(a / 4.5 + hash(row, f.piece, 1) * 9), row, f.piece) > (lit ? 0.84 : 0.66)) t -= lit ? 0.55 : 0.8;
      if (v.vein) { const e = sub(p, v.vein.o), P2: V = [dot(e, v.vein.m[0]), dot(e, v.vein.m[1]), dot(e, v.vein.m[2])]; for (const [n, d, w] of VEINS) { const s0 = dot(n, P2) - d + 15 * (fbm(P2[1] / 34, (P2[0] + P2[2]) / 34, 7) - 0.5) + 5 * (noise(P2[1] / 7, P2[0] / 7, 3) - 0.5); if (Math.abs(s0) < w) { t += lit ? 0 : 1.05; dim = lit ? 2 : 0; } else if (Math.abs(s0 - 2) < w * 0.6) t += 0.5; } }
    }
    if (f.trim && (f.mat === Mat.Polish || f.mat === Mat.Hewn) && Math.abs(dot(an, F.m[1])) < 0.6) {
      const [y0, y1] = f.trim, e = (q[1] - y0) / (y1 - y0), u = Math.abs(dot(an, F.m[0])) > 0.7 ? q[2] : q[0];
      if (e > 0 && e < 1) { if (e < 0.17 || e > 0.83) t -= 1.3; else if (KEY[Math.min(2, Math.floor((e - 0.17) / 0.22))][((Math.floor(u / 1.9) % 6) + 6) % 6] === '1') t -= f.mat === Mat.Polish ? 1.5 : 1; else t += 0.4; }
    }
    const RR = RAMP[f.mat];
    let k = Math.floor(t);
    if (lit) k = Math.max(4, Math.min(8, k)) - dim;
    else {
      // (his shade: black only where a mark is cut into the deepest of it; and the sunny floor's warmth from below, on what looks down and on what stands near it)
      const cut = t < t0 - 0.7, up = p[1] / TALL, w = 1.5 * Math.max(0, 0.12 - f.n[1]) + (f.n[1] < 0.35 ? 1.15 * Math.exp(-up / 85) * (0.35 + 0.65 * Math.max(0, f.n[0] + 0.3 * f.n[2])) : 0) + 0.55 * f.jit - (f.mat === Mat.Break ? 0.3 : 0) + 0.3 * (fbm(p[0] / 13, p[1] / 9, 21) - 0.5);
      k = SH + Math.max(cut ? 0 : 1, Math.min(4, k));
      if (w > 0.42 && !v.amb) { const e = (w > 0.98 ? 2 : w > 0.66 ? 1 : 0) - (cut ? 1 : 0); k = e < 0 ? SH + 2 : BO + e; }
    }
    tone[i] = k;
    let c = RR[k];
    if ((f.mat === Mat.Raw || f.mat === Mat.Break) && (v.lines ?? 1) > 0) for (const u of s.cuts) if (u.frame === f.frame && Math.abs(dot(u.n, q) - u.d) < (u.w ?? 0.85) * Math.sqrt(Math.max(0.08, 1 - dot(app(F.m, u.n), f.n) ** 2)) && (!u.in || dot(u.in[0], q) < u.in[1])) { c = Math.abs(dot(u.n, q) - u.d) < 0.34 * (u.w ?? 0.85) * Math.sqrt(Math.max(0.08, 1 - dot(app(F.m, u.n), f.n) ** 2)) ? CUT_IN : CUT; hot[i] = 1; }
    set(i, c);
  }
  // edges: a light one where a piece's plane turns to the sun, a dark one where something nearer stands before it
  if (!v.black) {
    const was = out.slice(), same = (a: number, b: number): boolean => id[a] !== 0 && id[b] !== 0 && s.faces[id[a] - 1].piece === s.faces[id[b] - 1].piece;
    const lum = (i: number): number => was[i * 4] * 0.4 + was[i * 4 + 1] * 0.4 + was[i * 4 + 2] * 0.2;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!id[i] || hot[i]) continue;
      const f = s.faces[id[i] - 1], R = RAMP[f.mat], k0 = tone[i], shade = k0 >= SH, warm = k0 >= BO, k = shade ? (warm ? 2 : k0 - SH) : k0;
      if (k0 < 0 || f.mat === Mat.Dark) continue;
      const lf = i - 1, tp = i - w, rt = i + 1, bt = i + w;
      let d = 0;
      for (const o of [lf, tp]) if (id[o] !== id[i] && z[o] < z[i] + 2.5 && !(same(o, i) && dot(s.faces[id[o] - 1].n, f.n) > 0.86)) { if (!shade && (!same(o, i) || lum(o) <= lum(i))) d = f.mat === Mat.Polish ? Math.max(d, hash(x >> 2, y >> 2, 3) > 0.45 ? 1 : 0) : Math.max(d, 1); else if (shade && (z[o] < z[i] - 3 || (same(o, i) && dot(s.faces[id[o] - 1].n, f.n) < 0.8 && f.n[1] >= s.faces[id[o] - 1].n[1]))) d = Math.max(d, 1); }
      for (const o of [lf, tp, rt, bt]) if (id[o] !== id[i] && z[o] > z[i] + 2.5 && !same(o, i)) d = -1 - (!shade && k >= 5 ? 1 : 0);
      if (d) set(i, R[!shade ? Math.max(4, Math.min(8, k + d)) : warm ? (d > 0 ? Math.min(BO + 2, k0 + 1) : SH + 1) : SH + Math.max(0, Math.min(4, k + d))]);
    }
    // the ragged dark line round all of him, thin, a breath of the enemy's red in it
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (id[i]) continue;
      for (const o of [i - 1, i + 1, i - w, i + w]) if (id[o] && hot[o] !== 3 && z[o] > z[i] + 9 && s.faces[id[o] - 1].mat !== Mat.Floor && s.faces[id[o] - 1].mat !== Mat.Break) { set(i, v.clear ? [70, 26, 62] : [40, 20, 50]); break; }
    }
  }
  // the lines' own glow on the stone beside them (two dots, no more)
  if (!v.black) for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    if ((hot[i] && hot[i] < 3) || !id[i]) continue;
    let b = 0;
    for (const o of [i - 1, i + 1, i - w, i + w]) if (hot[o] && hot[o] < 3) b = Math.max(b, hot[o] === 2 ? 0.55 : 0.4);
    if (!b) for (const o of [i - 2, i + 2, i - 2 * w, i + 2 * w]) if (hot[o] && hot[o] < 3) b = Math.max(b, 0.16);
    if (b) for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.min(255, out[i * 4 + c] * (1 - b) + GLOW[c] * b);
  }
  // what stands on the ground besides him: the hero
  const sprite = (q: { s: Sprite; p: V }): void => {
    const g = see(q.p), x0 = Math.round(g[0] - q.s.ax), y0 = Math.round(g[1] - q.s.ay);
    for (let y = 0; y < q.s.h; y++) for (let x = 0; x < q.s.w; x++) {
      const X = x0 + x, Y = y0 + y, j = (y * q.s.w + x) * 4, a = q.s.d[j + 3] / 255;
      if (a < 0.05 || X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const i = Y * w + X, d = g[2] + (g[1] - Y) * 0.55;
      if (id[i] && z[i] > d + 4) continue;
      if (v.black) { if (a > 0.5) set(i, [40, 150, 170]); continue; }
      const o = i * 4;
      for (let c = 0; c < 3; c++) out[o + c] = out[o + c] * (1 - a) + q.s.d[j + c] * a;
      out[o + 3] = 255;
      if (a > 0.5) z[i] = d;
    }
  };
  if (!v.black) for (const q of v.sweeps ?? []) sweep(q);
  for (const q of v.sprites ?? []) sprite(q);
  function sweep(q: Sweep): void {
    const n = q.a.length - 1;
    for (let k = 0; k < n; k++) for (let a = 0; a < 90; a++) for (let b = 0; b <= 60; b++) {
      const u = (k + a / 90) / n, t = b / 60, A = mix(q.a[k], q.a[k + 1], a / 90), B = mix(q.b[k], q.b[k + 1], a / 90), p = mix(A, B, t), g = see(p), X = Math.floor(g[0]), Y = Math.floor(g[1]);
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const i = Y * w + X;
      if (z[i] > g[2] + 1) continue;
      const e = fbm(u * 9, t * 13, q.seed) + 0.16 * u + 0.14 * t;
      if (e < 0.66 - 0.12 * (q.k ?? 1)) continue;
      set(i, e > 0.78 ? [222, 212, 200] : e > 0.68 ? [158, 148, 160] : [100, 98, 130]);
    }
  }
  if (!v.black) for (const q of v.dust ?? []) {
    const g = see(q.p), tl = q.tall ?? 0.8, rr = q.r * 1.25;
    for (let y = Math.max(0, Math.floor(g[1] - rr * tl)); y < Math.min(h, g[1] + rr * tl * 0.7); y++) for (let x = Math.max(0, Math.floor(g[0] - rr)); x < Math.min(w, g[0] + rr); x++) {
      const i = y * w + x, dx = (x - g[0]) / q.r, dy = (y - g[1]) / (q.r * tl), d = Math.hypot(dx, dy * (dy > 0 ? 1.7 : 1)), n = fbm(x / 13, y / 9, q.seed);
      if (z[i] > g[2] + q.r * 0.6) continue;
      const e = 1.12 - d + (n - 0.5) * 1.9 - (1 - (q.k ?? 1));
      if (e < 0.42) continue;
      const li = -dx * 0.5 - dy * 0.6 + (n - 0.5) * 2.2, k = li > 0.55 ? 3 : li > 0.05 ? 2 : li > -0.5 ? 1 : 0;
      const T: RGB[] = q.mat === 1 ? [[52, 60, 96], [70, 82, 116], [94, 104, 134], [126, 130, 150]] : [[92, 92, 122], [138, 128, 138], [184, 168, 156], [222, 206, 180]];
      set(i, T[k]);
    }
  }
  return out;
}

// --- his body ---
export type Grip = 'fist' | 'open' | 'chisel' | 'hold' | 'dig';
export interface Hand { p: V; /** his wrist's place in the scene itself, in place of `p`; then `f` and `b` are the scene's too */ w?: V; f?: V; b?: V; g?: Grip; pole?: V }
export interface Foot { p: V; yaw?: number; pitch?: number; pole?: V }
export interface Pose {
  state: State; pos: V; yaw: number;
  /** his hips over the ground, and how far off his middle */ hip: number; hipX?: number; hipZ?: number;
  /** bent forward, turned, leaning to his left */ lean: number; twist?: number; side?: number; hipTwist?: number;
  /** his head against his yaw: up is less than 0 */ nod?: number; look?: number; tip?: number;
  R: Hand; L: Hand; fr: Foot; fl: Foot;
  /** rock groups gone in spite of the state, by name */ gone?: string[]; keep?: string[]; eyes?: boolean; lines?: boolean; seed?: number; mat?: Mat; size?: number;
}
const LEN = { thigh: 50, shin: 47, upper: 47, fore: 45 };

function limb(a: V, b: V, l1: number, l2: number, pole: V): V {
  const d = sub(b, a), D = Math.min(Math.hypot(...d), (l1 + l2) * 0.995), n = norm(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let q = sub(pole, mul(n, dot(pole, n)));
  if (Math.hypot(...q) < 0.05) q = cross(n, [1, 0, 0]);
  return add(add(a, n, x), norm(q), y);
}
/** A bone's frame: y runs from its far end back up to its root (so 0 is its root and it goes down to less than 0), z the way `front` points. */
function bone(a: V, b: V, front: V): Frame {
  const y = norm(sub(a, b)), z0 = sub(front, mul(y, dot(front, y))), z = norm(Math.hypot(...z0) < 0.05 ? cross([1, 0, 0], y) : z0);
  return { o: a, m: [cross(y, z), y, z] };
}
export interface Bones { [k: string]: Frame }

/** Him, added to a solid; gives back his bones (in dots, on the ground he stands on). */
export function him(s: Solid, P: Pose): Bones {
  const Y = rotY(P.yaw), root: Frame = { o: P.pos, m: Y }, B: Bones = { root }, S = P.state, tw = P.twist ?? 0, sd = P.side ?? 0;
  const mat: Mat = P.mat ?? (S === 'done' ? Mat.Polish : Mat.Hewn), W = (v: V): V => at(root, v), dir = (v: V): V => norm(app(Y, v));
  const pelvis: Frame = { o: W([P.hipX ?? 0, P.hip, P.hipZ ?? 0]), m: mm(mm(Y, rotY(P.hipTwist ?? tw * 0.3)), mm(rotX(P.lean * 0.42), rotZ(-sd * 0.4))) };
  const chestM = mm(mm(Y, rotY(tw)), mm(rotX(P.lean), rotZ(-sd))), mid = add(pelvis.o, add(mul(pelvis.m[1], 18), mul(chestM[1], 16)));
  const chest: Frame = { o: add(mid, chestM[1], 18), m: chestM };
  const HK = 1.24, headM = mm(mm(Y, rotY(P.look ?? tw * 0.4)), mm(rotX((P.nod ?? 0.1) - (S === 'raw' ? 0.16 : 0)), rotZ(-(P.tip ?? 0))));
  const neck = at(chest, [0, 25, 7]), head: Frame = { o: add(add(neck, headM[1], 9), headM[2], 5), m: headM };
  Object.assign(B, { pelvis, chest, head });
  const gone = new Set(P.gone ?? []), keep = P.keep ? new Set(P.keep) : null;
  /** (whether a group's rock still lies on him) */
  const rock = (name: string, g: 'A' | 'B'): boolean => (keep ? keep.has(name) : (S === 'raw' || (S === 'half' && g === 'B')) && !gone.has(name));
  const lines = P.lines ?? true, sd0 = P.seed ?? 0;
  const cut = (frame: number, n: V, d: number, lim?: [V, number]): void => { if (lines) s.cuts.push({ frame, n: norm(n), d, in: lim }); };

  // THE TRUNK
  const fp = s.frame(pelvis), fc = s.frame(chest), fh = s.frame({ o: head.o, m: headM.map((q) => mul(q, HK)) as M3 });
  s.loft([[-12, 19, 14], [-2, 24, 17], [8, 23, 16]], mat, fp, 10);
  s.trim = [7, 14]; s.loft([[7, 25, 18.5, 0, 0, 0.3], [14, 24, 18, 0, 0, 0.3]], mat, fp, 12); s.trim = undefined;
  s.block([0, 9, 19], [8, 7, 3], mat, fp, 13, { chip: 0, top: 0.7 });
  const mf = s.frame({ o: mid, m: chestM });
  s.loft([[-20, 20, 14, 0, 0, 0.5], [-6, 20, 14.5, 0, 1, 0.5], [6, 24, 17, 0, 1, 0.5]], mat, mf, 15);
  s.loft([[-16, 25, 17, 0, 0, 0.5], [2, 35, 20, 0, 0, 0.5], [18, 38, 19, 0, -1, 0.45], [27, 24, 14, 0, -1, 0.5]], mat, fc, 20);
  for (const q of [-1, 1]) s.hull([[q * 2, 17, 21], [q * 30, 19, 18], [q * 33, 6, 18], [q * 25, -5, 19], [q * 3, -3, 21.5], [q * 4, 4, 26], [q * 24, 6, 24.5], [q * 22, 15, 22], [q * 5, 15, 23]], mat, fc, 24 + q);
  // his collar: a broad ring of plates, a king's; and the mantle down his back
  for (const q of [-1, 1]) {
    s.hull([[0, 31, 13], [0, 21, 24], [q * 22, 22, 21], [q * 27, 30, 6], [q * 14, 34, 6], [0, 20, 19], [q * 20, 19, 16]], mat, fc, 30 + q);
    s.hull([[q * 14, 34, 4], [q * 28, 31, 4], [q * 30, 28, -14], [0, 34, -17], [0, 26, -20], [q * 28, 22, -19]], mat, fc, 34 + q);
  }
  const back = norm(add(mul(chestM[1], -0.72), [0, -1.1, 0])), cz = mul(chestM[2], -1);
  if (S !== 'raw') {
    const wide = [15, 9, 19, 7, 16, 12], deep = [7, 12, 5.5, 13, 6.5, 10], hem = S === 'half' ? [38, 30, 44, 26, 36, 22] : [62, 46, 63, 60, 41, 61], all = wide.reduce((a, b) => a + b, 0);
    let run = 0;
    for (let i = 0; i < 6; i++) {
      const u0 = run / all - 0.5, u1 = (run += wide[i]) / all - 0.5, um = (u0 + u1) / 2, a = at(chest, [0, 27, -17]), f1 = s.frame({ o: a, m: chestM }), loc = (p: V): V => { const q = sub(p, a); return [dot(q, chestM[0]), dot(q, chestM[1]), dot(q, chestM[2])]; };
      // (down his back at three heights: how wide the whole cloth is there, how far it stands off him)
      const lvl = [[0, 80, 0], [62, 92, 9], [62 + hem[i], 92 + 0.3 * hem[i], 9 + 0.1 * hem[i]]].map(([d, w, off]) => { const c = loc(add(add(a, back, Math.min(d, 62)), add(mul(norm(add(back, [0, -0.7, 0])), Math.max(0, d - 62)), mul(cz, off)))); return { c, w }; });
      const ringAt = (n: number, tilt = 0): V[] => { const { c, w } = lvl[n], dp = deep[i] * (0.55 + 0.3 * n), y = (x: number): number => (n === 0 ? -Math.abs(x) * 6 : 0); return [[u0, 0], [u1, 0], [u0 + (um - u0) * 0.35, -dp], [u1 - (u1 - um) * 0.5, -dp * 0.86], [u0, -2.5], [u1, -2.5]].map(([x, z]) => add(c, [x * w, y(x * 2) + tilt * (x - um) * w, z])); };
      s.hull([...ringAt(0), ...ringAt(1)], mat, f1, 40 + i);
      const yl = lvl[2].c[1]; s.trim = S === 'done' && hem[i] > 50 ? [yl + 1, yl + 10] : undefined;
      s.hull([...ringAt(1), ...ringAt(2, hem[i] > 50 ? 0 : i === 1 ? 0.9 : -0.8)], mat, f1, 46 + i); s.trim = undefined;
    }
  }

  if (!rock('hips', 'B')) {
    const dn2 = norm(add(mul(pelvis.m[1], -0.5), [0, -1, 0])), fb = s.frame({ o: at(pelvis, [0, 7, 20]), m: [app(Y, rotY(P.hipTwist ?? tw * 0.3)[0]), mul(dn2, -1), norm(cross(app(Y, rotY(P.hipTwist ?? tw * 0.3)[0]), mul(dn2, -1)))] });
    s.trim = [-56, -47]; s.hull([[-8, 0, 1], [8, 0, 1], [-8, 0, -2], [8, 0, -2], [-10, -56, 5], [10, -56, 5], [-10, -56, 2], [10, -56, 2], [0, -64, 5.5], [0, -10, 4]], mat, fb, 57); s.trim = undefined;
    s.hull([[-4, -14, 4.2], [4, -14, 4.2], [0, -8, 5], [-5, -40, 6], [5, -40, 6], [0, -50, 7], [0, -30, 7.5]], mat, fb, 58);
  }
  // THE HEAD: brow, nose, cheeks, a beard cut square, the crown
  s.loft([[-6, 11, 11, 0, -1, 0.4], [4, 14.5, 14, 0, -1, 0.4], [20, 15.5, 15, 0, -1, 0.4], [28, 13, 13, 0, -1, 0.4]], mat, fh, 60);
  s.loft([[-16, 9, 9], [-2, 10, 9]], mat, s.frame({ o: neck, m: chestM }), 64);
  s.hull([[-15, 21, 11], [15, 21, 11], [-14, 15.5, 16.5], [14, 15.5, 16.5], [-3, 14, 19.5], [3, 14, 19.5], [-13, 22, 13], [13, 22, 13], [0, 21, 16]], mat, fh, 66);
  s.hull([[-2.6, 16, 14], [2.6, 16, 14], [-4.2, 4, 14], [4.2, 4, 14], [-2, 5, 21.5], [2, 5, 21.5], [-1.4, 15, 18], [1.4, 15, 18]], mat, fh, 67);
  for (const q of [-1, 1]) {
    s.hull([[q * 5, 9, 14], [q * 14, 11, 9], [q * 15, 4, 8], [q * 6, 1, 14.5], [q * 9, 8, 16.5], [q * 12, 3, 13]], mat, fh, 68 + q);
    s.block([q * 7.8, 12, 13.2], [5, 2.8, 1], Mat.Dark, fh, 70, { chip: 0, jit: 0 });
    if ((P.eyes ?? true) && !(q < 0 && rock('face', 'A'))) s.hull([[q * 3.8, 10.6, 15.6], [q * 11.8, 14.2, 14.6], [q * 11.6, 10.8, 15], [q * 4.6, 9, 15.6], [q * 8, 12, 12]], Mat.Eye, fh, 5);
  }
  // (the mouth's dark, the lip, the beard in five cut strands stepping down)
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.1, e = Math.abs(i), l = [27, 22, 15][e], zf = 17.5 - e * 1.7;
    s.hull([[x - 3.3, 0, zf - 8], [x + 3.3, 0, zf - 8], [x - 3.3, 0, zf - 1], [x + 3.3, 0, zf - 1], [x * 0.86 - 3.2, -l * 0.5, zf + 2.6], [x * 0.86 + 3.2, -l * 0.5, zf + 2.6], [x * 0.7 - 3, -l, zf - 4], [x * 0.7 + 3, -l, zf - 4], [x * 0.7, -l - 2, zf + 1]], mat, fh, 74);
  }
  s.hull([[-9, 3.6, 13], [9, 3.6, 13], [-10, 0.2, 13], [10, 0.2, 13], [-3, 4, 17.6], [3, 4, 17.6], [-4, 1.4, 18.4], [4, 1.4, 18.4]], mat, fh, 79);
  for (const q of [-1, 1]) s.hull([[q * 14, 16, -8], [q * 16.5, 16, 4], [q * 16, -10, 4], [q * 14, -12, -8], [q * 12, 14, 6], [q * 11, -10, 7], [q * 10, 14, -12], [q * 10, -12, -12]], mat, fh, 80 + q);
  // the crown: a band and seven tall blades of stone, no two alike, the middle one highest
  s.trim = [20, 27.5]; s.loft([[20, 17, 17, 0, -1, 0.42], [27, 17.6, 17.6, 0, -1, 0.42]], mat, fh, 84); s.trim = undefined;
  const pts = 7;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a), zz = Math.sin(a), l = [33, 22, 27, 21, 21, 27, 22][i];
    if (rock('face', 'A') && x < -0.25) continue;
    const t: V = [-zz, 0, x], c: V = [x * 16.5, 26, zz * 16.5 - 1], o: V = [x, 0, zz], pt = (u: number, y: number, r: number): V => add(add(add(c, t, u), o, r), [0, 1, 0], y);
    s.hull([pt(-7.4, 0, -1.8), pt(7.4, 0, -1.8), pt(0, 0, 2), pt(-6.6, l * 0.42, 0.4), pt(6.6, l * 0.42, 0.4), pt(0, l * 0.36, 3.4), pt(1, l, 3.4), pt(-1, l * 0.9, 2)], mat, fh, 86 + i);
  }

  // THE LIMBS
  const out: Record<string, V> = {};
  for (const q of [-1, 1] as const) {
    // (q -1: his right, at the screen's left when he looks at you)
    const n = q < 0 ? 'R' : 'L', H = q < 0 ? P.R : P.L, Fo = q < 0 ? P.fr : P.fl;
    let sh = at(chest, [q * 39, 17, 0]);
    const wr = H.w ?? W(H.p), far = Math.hypot(...sub(wr, sh)), most = LEN.upper + LEN.fore;
    if (far > most * 0.96) sh = add(sh, norm(sub(wr, sh)), Math.min(12, far - most * 0.96));
    const reach = Math.hypot(...sub(wr, sh)) > most ? add(sh, norm(sub(wr, sh)), most * 0.995) : wr;
    const el = limb(sh, reach, LEN.upper, LEN.fore, app(Y, H.pole ?? [q * 0.7, -0.3, -0.8]));
    const front = app(Y, [0, 0.2, 1]), U = bone(sh, el, front), A = bone(el, reach, front);
    const fu = s.frame(U), fa = s.frame(A);
    out['wrist' + n] = reach;
    B['upper' + n] = U; B['fore' + n] = A;
    s.loft([[6, 11, 11], [-6, 14.5, 14, 0, 0, 0.5], [-22, 13, 14, 0, 1, 0.5], [-40, 9.5, 10], [-47, 9, 9.5]], mat, fu, 100 + q);
    // (his shoulder's two plates)
    s.hull([[q * -10, 17, 13], [q * -10, 17, -13], [q * 10, 14, 13], [q * 10, 14, -13], [q * 18, 2, 14], [q * 18, 2, -14], [q * -8, 1, 18], [q * -8, 1, -18], [q * 8, 1, 18], [q * 8, 1, -18]], mat, fu, 104 + q);
    s.hull([[q * -6, 3, 16], [q * -6, 3, -16], [q * 15, 3, 13], [q * 15, 3, -13], [q * 18, -11, 13], [q * 18, -11, -13], [q * -2, -12, 16.5], [q * -2, -12, -16.5], [q * 9, -13, 16.5], [q * 9, -13, -16.5]], mat, fu, 108 + q);
    s.loft([[6, 8, 8.5], [0, 10, 10.5], [-8, 9.5, 10]], mat, fa, 112);
    s.loft([[-6, 11, 11, 0, 0, 0.35], [-20, 12.5, 12, 0, 0, 0.35], [-38, 9.5, 9, 0, 0, 0.35]], mat, fa, 114);
    s.loft([[-37, 11, 10.5, 0, 0, 0.35], [-43, 10.5, 10, 0, 0, 0.35]], mat, fa, 118);
    // the hand: y runs back up its fingers, z out of its back
    const fd = H.f ? (H.w ? norm(H.f) : dir(H.f)) : mul(A.m[1], -1), hb = H.b ? (H.w ? norm(H.b) : dir(H.b)) : A.m[2], hz0 = sub(hb, mul(fd, dot(hb, fd))), hz = norm(Math.hypot(...hz0) < 0.05 ? cross(fd, [1, 0, 0]) : hz0), hy = mul(fd, -1);
    const HF: Frame = { o: reach, m: [cross(hy, hz), hy, hz] }, hf = s.frame(HF), g = H.g ?? 'fist';
    B['hand' + n] = HF;
    s.loft([[3, 7.5, 7.5], [-5, 9.5, 7]], mat, hf, 120);
    s.hull([[-9.5, -3, 5], [9.5, -3, 5], [-9.5, -3, -5], [9.5, -3, -5], [-11.5, -16, 5.5], [11.5, -16, 5.5], [-11, -15, -4.5], [11, -15, -4.5]], mat, hf, 121);
    // (the thumb's side: his palm looks to -z; the thumb lies toward the front of him when his arm hangs)
    const th = q < 0 ? 1 : -1;
    for (let i = 0; i < 4; i++) {
      const x = -8.6 + 5.75 * i, l = [9, 11, 11.5, 9.5][q < 0 ? 3 - i : i], w = 2.7;
      const seg = (a: V, b: V, r: number, r2: number): void => { const u = norm(sub(b, a)), v: V = [1, 0, 0], t = cross(u, v), c = (o: V, e: number): V[] => [add(add(o, v, e), t, e * 1.1), add(add(o, v, -e), t, e * 1.1), add(add(o, v, e), t, -e * 1.1), add(add(o, v, -e), t, -e * 1.1)]; s.hull([...c(a, r), ...c(b, r2)], mat, hf, 124 + i); };
      if (g === 'fist') { seg([x, -14, 1.5], [x, -22, 0.5], w, w); seg([x, -21.5, 0], [x, -20, -9], w, w * 0.95); seg([x, -20, -9], [x, -10, -8.5], w * 0.95, w * 0.85); }
      else if (g === 'open') { const sp = (i - 1.5) * 2.2; seg([x, -14, 1], [x + sp, -14 - l, 0], w, w * 0.95); seg([x + sp, -14 - l, 0], [x + sp * 1.7, -13 - l * 1.85, -4], w * 0.95, w * 0.75); }
      else if (g === 'chisel') { seg([x * 0.98, -14, 0.5], [x * 0.9, -14 - l, 0.3], w, w * 0.95); seg([x * 0.9, -14 - l, 0.3], [x * 0.8, -14 - l * 1.9, 0], w * 0.95, w * 0.7); }
      else { const k = g === 'dig' ? 0.75 : 1; seg([x * 1.05, -14, 1], [x * 1.1, -14 - l * 0.8, -3 * k], w, w * 0.95); seg([x * 1.1, -14 - l * 0.8, -3 * k], [x * 1.1, -16 - l * (g === 'dig' ? 1.7 : 1.2), -13 * k], w * 0.95, w * 0.8); }
    }
    const T = (a: V, b: V, r: number): void => { s.hull([[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([u, v]) => [add(a, [u * r * 0.7, u * r * 0.7, v * r]), add(b, [u * r * 0.55, u * r * 0.55, v * r * 0.85])] as V[]), mat, hf, 130); };
    if (g === 'fist') { T([th * 10, -8, -3], [th * 11, -16, -8], 3.4); T([th * 11, -16, -8], [th * 2, -18, -12], 3); }
    else if (g === 'chisel') T([th * 10, -6, -2], [th * 9, -17, -5], 3);
    else { T([th * 10, -6, -2], [th * 17, -13, -5], 3.4); T([th * 17, -13, -5], [th * 18, -20, g === 'open' ? -7 : -12], 2.9); }

    // the leg
    const hp = at(pelvis, [q * 14, -6, 0]), an = add(W(Fo.p), [0, 13, 0]), kn = limb(hp, an, LEN.thigh, LEN.shin, app(Y, Fo.pole ?? [q * 0.35, 0.1, 1]));
    const fw = app(mm(Y, rotY(Fo.yaw ?? q * 0.25)), [0, 0, 1]), TH = bone(hp, kn, fw), SN = bone(kn, an, fw), ft = s.frame(TH), fs = s.frame(SN);
    B['thigh' + n] = TH; B['shin' + n] = SN;
    s.loft([[4, 14, 15], [-14, 15.5, 16, 0, 1, 0.5], [-36, 12, 12.5], [-50, 11, 11]], mat, ft, 140);
    s.loft([[8, 9, 9, 0, 2], [0, 12, 12, 0, 3, 0.5], [-9, 10, 11, 0, 1]], mat, fs, 144);
    s.loft([[-7, 12, 12.5, 0, 0, 0.35], [-20, 13.5, 14.5, 0, -1, 0.35], [-42, 10, 10, 0, 0, 0.35]], mat, fs, 146);
    s.hull([[-3, 4, 15], [3, 4, 15], [-4, -8, 13], [4, -8, 13], [0, 0, 18], [-2, -40, 10], [2, -40, 10], [0, -38, 12]], mat, fs, 149);
    const FM = mm(mm(Y, rotY(Fo.yaw ?? q * 0.25)), rotX(Fo.pitch ?? 0)), FF: Frame = { o: W(Fo.p), m: FM }, ff = s.frame(FF);
    B['foot' + n] = FF;
    s.hull([[-11, 0, -13], [11, 0, -13], [-9, 15, -10], [9, 15, -10], [-9, 16, 6], [9, 16, 6], [-13, 0, 14], [13, 0, 14], [-11, 8, 15], [11, 8, 15]], mat, ff, 150);
    s.hull([[-13, 0, 12], [13, 0, 12], [-11, 9, 13], [11, 9, 13], [-10, 0, 28], [10, 0, 28], [-9, 5, 27], [9, 5, 27], [0, 0, 32], [0, 5, 30]], mat, ff, 151);
    // his kilt of stone plates, over the thigh
    const lift = norm(add(mul(TH.m[1], -1), [0, -0.75, 0]));
    for (let i = 0; i < 3; i++) {
      const a = [0.35, 1.2, 2.2][i], x = Math.sin(a) * 25 * q, zf = Math.cos(a) * 19, top = at(pelvis, [x, 6, zf]), o = norm(app(pelvis.m, [Math.sin(a) * q, 0, Math.cos(a)])), t = norm(cross([0, 1, 0], o)), dn = norm(add(lift, o, i === 0 ? 0.3 : 0.24)), l = [40, 36, 40][i], w = [10.5, 10, 11][i];
      const fk = s.frame({ o: top, m: [t, mul(dn, -1), norm(cross(t, mul(dn, -1)))] });
      s.trim = [-l + 0.5, -l + 9]; s.hull([[-w * 0.8, 0, 2], [w * 0.8, 0, 2], [-w * 0.8, 0, -3], [w * 0.8, 0, -3], [-w * 1.05, -l, 3], [w * 1.05, -l, 3], [-w * 1.05, -l, -2], [w * 1.05, -l, -2], [0, -l - 5, 3.5], [0, -8, 4.5]], mat, fk, 154 + i); s.trim = undefined;
    }

    // --- THE WALL'S ROCK ON HIM ---
    if (q > 0) {
      // THE ROCK ARM: a stack of the wall's blocks, its fist a boulder squarer than a fist
      if (rock('arm', 'A')) {
        s.block([5, 3, 0], [26.7, 22.0, 25.5], Mat.Raw, fu, 201 + sd0); s.block([3, -28, 1], [20.9, 17.4, 22.0], Mat.Raw, fu, 202 + sd0);
        s.block([2, -12, 0], [24.4, 13.9, 26.7], Mat.Raw, fa, 203 + sd0); s.block([0, -33, 1], [27.8, 13.9, 25.5], Mat.Raw, fa, 204 + sd0);
        s.block([6, -10, 14], [16.2, 10.4, 13.9], Mat.Raw, fa, 205 + sd0, { r: rotZ(0.12) });
        cut(fa, [1, 0.12, 0.35], 9); cut(fa, [-0.2, 1, 0.05], -21);
      }
      if (rock('fist', 'A')) {
        s.block([0, -15, -2], [28.5, 19.8, 24.8], Mat.Raw, hf, 206 + sd0, { chip: 0.6 }); s.block([-7, -31, -4], [14.9, 8.7, 19.8], Mat.Raw, hf, 207 + sd0); s.block([13, -29, -4], [11.2, 7.4, 17.4], Mat.Raw, hf, 208 + sd0);
        cut(hf, [1, 0, 0.12], 3);
      }
      if (rock('legL', 'B')) {
        s.block([3, -16, 0], [20, 14, 21], Mat.Raw, ft, 211 + sd0); s.block([2, -40, 1], [17, 11, 18], Mat.Raw, ft, 212 + sd0);
        s.block([2, -12, 0], [19, 13, 20], Mat.Raw, fs, 213 + sd0); s.block([1, -35, 0], [21, 12, 21], Mat.Raw, fs, 214 + sd0);
        s.block([1, 9, 6], [21, 10, 27], Mat.Raw, ff, 215 + sd0, { chip: 0.5 });
        cut(fs, [1, 0.18, 0.2], -5);
      }
    } else if (rock('legR', 'B')) {
      s.block([-3, -40, 1], [15, 10, 17], Mat.Raw, ft, 221 + sd0);
      s.block([-1, -13, 0], [18, 13, 20], Mat.Raw, fs, 222 + sd0); s.block([-2, -36, 0], [20, 12, 20], Mat.Raw, fs, 223 + sd0);
      s.block([-1, 9, 6], [20, 10, 26], Mat.Raw, ff, 224 + sd0, { chip: 0.5 });
      cut(fs, [-0.2, 1, 0.25], -24);
    }
  }
  // THE CLIFF ON HIS BACK: courses stepping up over his left shoulder, a ledge of it over his head: the highest thing on him
  if (rock('hump', 'A')) {
    s.block([31, 22, -15], [35.4, 16.5, 28.3], Mat.Raw, fc, 231 + sd0); s.block([45, 45, -20], [29.5, 14.2, 26.0], Mat.Raw, fc, 232 + sd0); s.block([14, 34, -36], [17.7, 13.0, 18.9], Mat.Raw, fc, 233 + sd0);
    s.block([50, 66, -24], [22.4, 13.0, 21.2], Mat.Raw, fc, 234 + sd0, { r: rotY(0.12) }); s.block([68, 57, -17], [10.6, 9.4, 14.2], Mat.Raw, fc, 235 + sd0); s.block([57, 83, -26], [10.6, 8.3, 11.8], Mat.Raw, fc, 236 + sd0);
    cut(fc, [1, 0.3, 0.05], 62, [[0, -1, 0], -14]);
  }
  if (rock('back', 'B')) {
    s.block([-2, 14, -29], [31, 14, 14], Mat.Raw, fc, 241 + sd0); s.block([4, -12, -27], [27, 13, 13], Mat.Raw, fc, 242 + sd0);
    s.block([14, 38, -28], [15, 10, 11], Mat.Raw, fc, 243 + sd0); s.block([2, -4, -20], [26, 13, 12], Mat.Raw, fp, 244 + sd0);
    cut(fc, [1, 0.1, 0], 4, [[0, 0, 1], -18]);
  }
  if (rock('chest', 'A')) {
    s.block([17, 6, 14], [23.8, 14.0, 16.2], Mat.Raw, fc, 251 + sd0); s.block([12, -17, 11], [25.9, 11.9, 15.1], Mat.Raw, fc, 252 + sd0); s.block([-14, -15, 9], [14.0, 9.7, 14.0], Mat.Raw, fc, 253 + sd0);
    cut(fc, [1, -0.45, 0.1], 5, [[0, 0, -1], -8]);
  }
  if (rock('hips', 'B')) {
    s.block([13, 0, 3], [20, 13, 20], Mat.Raw, fp, 261 + sd0); s.block([-15, -2, 1], [16, 11, 19], Mat.Raw, fp, 262 + sd0); s.block([10, -22, 12], [15, 12, 12], Mat.Raw, fp, 263 + sd0);
    cut(fp, [0.12, 1, 0.1], -6);
  }
  if (rock('face', 'A')) {
    s.block([-12, 17, -2], [11, 13, 18.5], Mat.Raw, fh, 271 + sd0); s.block([-13, -4, 0], [9, 9, 14], Mat.Raw, fh, 272 + sd0); s.block([-12, 28, -5], [9, 5, 12], Mat.Raw, fh, 273 + sd0, { r: rotZ(0.1) });
    cut(fh, [1, -0.12, 0], -10);
  }
  return B;
}
export const stand = (state: State, pos: V = [0, 0, 0], yaw = -0.4): Pose =>
  state === 'raw' ? { state, pos, yaw, hip: 88, hipZ: -10, lean: 0.62, side: 0.1, twist: 0.12, nod: 0.12, look: -0.02, R: { p: [-62, 62, 36], f: [0.1, -1, 0.25], b: [-1, 0, 0.3] }, L: { p: [74, 44, 34], f: [0, -1, 0.15], b: [1, 0, 0.3] }, fr: { p: [-27, 0, 12] }, fl: { p: [30, 0, -14] } }
  : state === 'half' ? { state, pos, yaw, hip: 98, lean: 0.24, twist: -0.12, side: 0, nod: 0.08, look: 0, R: { p: [-60, 82, 26], f: [0.1, -1, 0.3], b: [-1, 0, 0.2] }, L: { p: [60, 86, 22], f: [-0.1, -1, 0.3], b: [1, 0, 0.2] }, fr: { p: [-25, 0, 10] }, fl: { p: [27, 0, -12] } }
  : { state, pos, yaw, hip: 105, lean: 0.0, twist: -0.1, side: 0, nod: 0.05, look: 0, R: { p: [-52, 84, 14], f: [0.05, -1, 0.15], b: [-1, 0, 0.1], g: 'open' }, L: { p: [51, 85, 16], f: [-0.05, -1, 0.2], b: [1, 0, 0.1] }, fr: { p: [-19, 0, 14] }, fl: { p: [20, 0, -8] } };
