// THE PRISON'S DEAD, HOW THEY ARE PAINTED (behind the switch DEAD_ANEW, off: godot/scripts/act1/dead2.gd). Numbers in, colours out; nothing
// of the browser game reads this file. As the salt worm is painted: a true solid of flat pieces, seen as the game's camera sees (from
// above at 30 degrees), lit from the upper left with his own hard shadow on himself, seven tones a material whose colour turns as it darkens.
// Each dot is looked at in nine places and takes the piece most of them are of: so a rib a dot and a half thick is a clean line.
// Lengths: picture dots. A figure's own: f the way he faces, l to his left, u up; the floor's point under him is (0, 0, 0).
import { PICKED_COLOURS } from './picked_colours';
export type V3 = readonly [number, number, number];
export type RGB = readonly [number, number, number];
export const D = Math.PI / 180;
export const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
export const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const mul = (p: V3, k: number): V3 => [p[0] * k, p[1] * k, p[2] * k];
export const dot = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const len = (p: V3): number => Math.hypot(p[0], p[1], p[2]);
export const norm = (p: V3, or: V3 = [0, 0, 1]): V3 => { const l = len(p); return l > 1e-6 ? mul(p, 1 / l) : or; };
export const mix3 = (p: V3, q: V3, k: number): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const hash = (a: number, b = 0, s = 0): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as unknown as RGB;

/** A part's place: where its own (0, 0, 0) is and where its three ways point. */
export interface Fr { o: V3; x: V3; y: V3; z: V3 }
export const WORLD: Fr = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
export const way = (F: Fr, v: V3): V3 => add(add(mul(F.x, v[0]), F.y, v[1]), F.z, v[2]);
export const at = (F: Fr, v: V3): V3 => add(F.o, way(F, v));
/** A turn: pitched forward, leant to his left, turned to his left (degrees), on `on`, about `piv` of it. */
export function turned(on: Fr, piv: V3, lean: number, roll: number, twist: number): Fr {
  const cl = Math.cos(lean * D), sl = Math.sin(lean * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D), ct = Math.cos(twist * D), st = Math.sin(twist * D);
  const r = (v: V3): V3 => {
    const f = v[0] * cl + v[2] * sl, u = -v[0] * sl + v[2] * cl, l = v[1] * cr + u * sr;
    return way(on, [f * ct - l * st, f * st + l * ct, -v[1] * sr + u * cr]);
  };
  return { o: at(on, piv), x: r([1, 0, 0]), y: r([0, 1, 0]), z: r([0, 0, 1]) };
}
/** A place whose z runs along `z`, its x as near `x` as can be. */
export function along(o: V3, z: V3, x: V3): Fr {
  const Z = norm(z);
  const X = norm(sub(x, mul(Z, dot(x, Z))), Math.abs(Z[2]) < 0.9 ? norm(cross([0, 0, 1], Z)) : [1, 0, 0]);
  return { o, z: Z, x: X, y: cross(Z, X) };
}

export const enum M { Bone, Void, Teal, Red, Rust, Mail, Wood, Tooth, Pink, Shaft, Air, Gold, Shade, Stone, Wax, Ember, Fur, Skin, Oak, Flake }
const ramp = (...s: string[]): RGB[] => s.map(hex);
export const RAMPS: readonly RGB[][] = [
  ramp('#211a3c', '#43345f', '#725a78', '#a58f8c', '#d0bb98', '#ecdbb2', '#fff8e0'),
  ramp('#0d0a1c', '#130e26', '#1a1330', '#231a3a', '#2e2244', '#3a2b4e', '#463458'),
  ramp('#0c1636', '#103452', '#125668', '#17797e', '#2a9f92', '#62c8a8', '#baeecb'),
  ramp('#1c0a28', '#3c103a', '#691a42', '#9c2a40', '#cb473e', '#ea7c50', '#ffc28c'),
  ramp('#1c1230', '#371f3c', '#5c2f42', '#874442', '#ab6048', '#cc8a62', '#f0cfa4'),
  ramp('#131026', '#25213f', '#3a3a5c', '#585a7c', '#82829a', '#b2aab0', '#e6dacb'),
  ramp('#170f22', '#301d34', '#52323c', '#7a4c40', '#a4704a', '#cc9c64', '#f0d096'),
  ramp('#211a3c', '#5a4668', '#8d7680', '#bfa890', '#e2cfa6', '#f6e8c4', '#fffbec'),
  ramp('#7a1058', '#c0206a', '#ff4f8a', '#ff4f8a', '#ff86aa', '#ffc4d2', '#fff0f0'),
  ramp('#1c1230', '#3f2444', '#6d3a4a', '#a87a58', '#d6b27c', '#f2dca4', '#fff4d0'),
  ramp('#3a2c56', '#5a4668', '#8d7680', '#bfa890', '#e2cfa6', '#f6e8c4', '#fffbec'),
  ramp('#7a1058', '#c0206a', '#ff4f8a', '#ff8a5c', '#ffb84c', '#ffe08a', '#fffbe0'),
  // (the shade, which light eats: its two palest are the cold edge on the side away from the light)
  ramp('#05020d', '#0a0518', '#110925', '#1a0f35', '#282050', '#50598c', '#8d9cc4'),
  ramp('#17122a', '#2c2440', '#473a52', '#6b5a62', '#928072', '#bba98c', '#e8d9b4'),
  ramp('#3a1f3c', '#6e4450', '#a5795f', '#d2ac7c', '#ecd3a0', '#f8e9c4', '#fffbea'),
  // (what a fire near by lights)
  ramp('#3c103a', '#7a2440', '#b8443a', '#e87c3c', '#ffb050', '#ffd880', '#fff6d0'),
  ramp('#120a1a', '#22131f', '#381f28', '#543030', '#74483a', '#98684a', '#c6966a'),
  ramp('#1c0818', '#380c22', '#5c122a', '#861e2e', '#b43834', '#dc6440', '#f8a05c'),
  ramp('#0e0a18', '#1c1422', '#30222c', '#483234', '#64463c', '#866248', '#b48c60'),
  ramp('#1c1236', '#2a1c50', '#3a2a68', '#4c3a80', '#5e4c96', '#7464ac', '#9c90c8'),
];
export const RIM: RGB = hex('#ff4f8a');
export const RIM_A = 165;
/** Every colour of theirs in one list: 0 nothing, 1 the edge of light, then the ramps, seven by seven (a picture is one byte a dot). */
export const PALETTE: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [...RIM, RIM_A], ...RAMPS.flatMap((r) => r.map((c) => [...c, 255] as const)), ...PICKED_COLOURS];
/** How much of the light each stuff drinks: bone the least, so that it is what stands out of him. */
const SOAK = [0.03, 0, -0.14, -0.12, -0.16, -0.16, -0.1, 0, 0, 0, 0, 0, 0, -0.1, 0, 0, -0.08, 0, -0.06, 0];
const ink = (m: M, tone: number): number => 2 + m * 7 + Math.max(0, Math.min(6, tone));

type Tri = { p: [V3, V3, V3]; n: V3; m: M; s: number; k: number; least: number };
export interface Mark { p: V3; m: M; tone: number; w: number; h: number; through: number; on?: M }
export class Solid {
  tris: Tri[] = [];
  marks: Mark[] = [];
  /** The piece being built (its number: what a seam is drawn between) and how much lighter or darker it is than its stuff. */
  s = 0;
  k = 0;
  /** What is under the floor is not drawn at all (one coming up out of it), not laid flat on it; nor what is behind a wall's face. */
  /** Steel answers the light whatever way it lies: never darker than this. */
  least = 0;
  /** Which part of him each piece is of; how far each part has gone from the floor, dot by dot (0 to 1). */
  part = '';
  readonly names = new Map<number, string>();
  gone = new Map<string, number>();
  /** What of him gives off a wider light than a socket (the sign on a shield). */
  lamps: V3[] = [];
  /** A fire in him: where, how far it lights what of him faces it, how strongly (`mute`: only its light on him, no glow of its own). */
  fires: { p: V3; r: number; k: number; mute?: boolean }[] = [];
  /** (one that is no longer: no enemy's edge of light round his bones) */
  dead = false;
  floorCut = false;
  cutBack = -1e9;
  tri(a: V3, b: V3, c: V3, m: M): void { this.tris.push({ p: [a, b, c], n: norm(cross(sub(b, a), sub(c, a))), m, s: this.s, k: this.k, least: this.least }); if (!this.names.has(this.s)) this.names.set(this.s, this.part); }
  quad(a: V3, b: V3, c: V3, d: V3, m: M): void { this.tri(a, b, c, m); this.tri(a, c, d, m); }
  mark(p: V3, m: M, tone: number, w = 1, h = 1, through = 1.6, on?: M): void { this.marks.push({ p, m, tone, w, h, through, on }); }
  /** A bone through points, its thickness at each, `n` flats round it. */
  rod(pts: readonly V3[], r: readonly number[], m: M, n = 6): void {
    let X: V3 = norm(cross(sub(pts[pts.length - 1], pts[0]), [0.31, 0.2, 0.93]), [1, 0, 0]);
    const rings = pts.map((p, i) => {
      const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
      X = norm(sub(X, mul(t, dot(X, t))), [1, 0, 0]);
      const Y = cross(t, X);
      return Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2; return add(add(p, X, Math.cos(a) * r[i]), Y, Math.sin(a) * r[i]); });
    });
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) this.quad(rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j], m);
    for (const [e, i] of [[0, 0], [rings.length - 1, pts.length - 1]] as const) for (let j = 0; j < n; j++) this.tri(rings[e][j], rings[e][(j + 1) % n], pts[i], m);
  }
  /** A rounded lump of flats, half-lengths `r` along `F`'s ways, its middle at `c` of it; `cut` leaves out what it says of its own (x, y, z). */
  ball(F: Fr, c: V3, r: V3, m: M, nu = 8, nv = 6, cut?: (q: V3) => boolean): void {
    const P = (i: number, j: number): V3 => { const a = (i / nu) * Math.PI * 2 + 0.2, b = (j / nv) * Math.PI; return [c[0] + r[0] * Math.sin(b) * Math.cos(a), c[1] + r[1] * Math.sin(b) * Math.sin(a), c[2] + r[2] * Math.cos(b)]; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      if (cut && cut(mul(add(add(q[0], q[1]), add(q[2], q[3])), 0.25))) continue;
      const w = q.map((v) => at(F, v));
      this.quad(w[0], w[1], w[2], w[3], m);
    }
  }
  /** A block, half-lengths `r`, its top drawn in by `t`. */
  box(F: Fr, c: V3, r: V3, m: M, t = 1): void {
    const v = (i: number, j: number, k: number): V3 => at(F, [c[0] + r[0] * i * (k > 0 ? t : 1), c[1] + r[1] * j * (k > 0 ? t : 1), c[2] + r[2] * k]);
    const f: [number, number, number][][] = [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]];
    for (const q of f) { const w = q.map((a) => v(...a)); this.quad(w[0], w[1], w[2], w[3], m); }
  }
  /** Rings one above another, each a rounded square (`sq` 0 round, 1 square) `rx` by `ry` at height `z`, its middle `x` forward: a helm, a cuirass. */
  shell(F: Fr, rings: readonly (readonly [z: number, rx: number, ry: number, x?: number])[], m: M, sq = 0, n = 12, cut?: (a: number, i: number) => boolean): void {
    const P = rings.map(([z, rx, ry, x0]) => Array.from({ length: n + 1 }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 + sq * (Math.min(1.36, 1 / Math.max(Math.abs(c), Math.abs(s))) - 1); return at(F, [(x0 ?? 0) + c * rx * k, s * ry * k, z]); }));
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) if (!cut || !cut(((j + 1) / n) * 360, i)) this.quad(P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j], m);
  }
  /** All of him larger. */
  grow(k: number): Solid {
    for (const t of this.tris) t.p = t.p.map((p) => mul(p, k)) as [V3, V3, V3];
    this.lamps = this.lamps.map((p) => mul(p, k));
    for (const e of this.fires) { e.p = mul(e.p, k); e.r *= k; }
    for (const e of this.marks) { e.p = mul(e.p, k); e.through *= k; }
    return this;
  }
  /** Cloth: rows of points, each row as many; `gone` says which of its squares are torn away. */
  cloth(rows: readonly (readonly V3[])[], m: M, gone?: (i: number, j: number) => boolean): void {
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) if (!gone || !gone(i, j)) this.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], m);
  }
}

/** The four sides he is seen from: where his own forward and left point on the screen's floor (a to the right, b toward the eye). */
const H = Math.SQRT1_2;
export const SIDES: readonly { name: string; f: readonly [number, number]; l: readonly [number, number] }[] = [
  { name: 'front', f: [H, H], l: [H, -H] },
  { name: 'back', f: [H, -H], l: [-H, -H] },
  { name: 'frontL', f: [-H, H], l: [H, H] },
  { name: 'backL', f: [-H, -H], l: [-H, H] },
  // (the four between, for one the game shows from eight: baked_figure.gd EIGHT_ORDER)
  { name: 'toward', f: [0, 1], l: [1, 0] },
  { name: 'sideL', f: [-1, 0], l: [0, 1] },
  { name: 'away', f: [0, -1], l: [-1, 0] },
  { name: 'side', f: [1, 0], l: [0, -1] },
];
const LIGHT = norm([-0.58, 0.46, 0.68]);
/** Where the light comes from, in his own ways, from side `v`. */
export const lightOf = (v: number): V3 => { const S = SIDES[v]; return [LIGHT[0] * S.f[0] + LIGHT[1] * S.f[1], LIGHT[0] * S.l[0] + LIGHT[1] * S.l[1], LIGHT[2]]; };
/** Where the eye is, in his own ways, from side `v`: what looks at you looks there. */
export const eyeOf = (v: number): V3 => { const S = SIDES[v]; return [S.f[1], S.l[1], 0]; };
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
const ACROSS = 1.1547, NEAR = 0.57735;
/** A point of his, on the picture. */
export const shot = (p: V3, v: number): [number, number] => { const S = SIDES[v]; return [(p[0] * S.f[0] + p[1] * S.l[0]) * ACROSS, (p[0] * S.f[1] + p[1] * S.l[1]) * NEAR - p[2]]; };

export interface Picture { w: number; h: number; x: number; y: number; d: Uint8Array; eyes?: [number, number, number][]; hearths?: [number, number, number, number][] }
const N3 = 3;
interface Buf { w: number; h: number; z: Float32Array; t: Int32Array }
function raster(T: readonly [V3, V3, V3][], w: number, h: number): Buf {
  const B: Buf = { w, h, z: new Float32Array(w * h).fill(-1e9), t: new Int32Array(w * h).fill(-1) };
  for (let n = 0; n < T.length; n++) {
    const [a, b, c] = T[n];
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
      const u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, v = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const z = u * a[2] + v * b[2] + (1 - u - v) * c[2], q = y * w + x;
      if (z > B.z[q]) { B.z[q] = z; B.t[q] = n; }
    }
  }
  return B;
}

/** `o` seen from side `v`, cut to its own size, (0, 0) the floor's point under him; `rim`: the enemy's edge of light. */
export function paint(o: Solid, v: number, rim = true): Picture {
  const S = SIDES[v];
  const E = (p: V3): V3 => [p[0] * S.f[0] + p[1] * S.l[0], p[0] * S.f[1] + p[1] * S.l[1], p[2]];
  // (nothing of him under the floor)
  if (o.floorCut || o.cutBack > -1e8) {
    // (each flat cut at the plane, what is beyond it left out)
    const cut = (t: Tri, h: (p: V3) => number): Tri[] => {
      const g: V3[] = [];
      for (let i = 0; i < 3; i++) { const a = t.p[i], b = t.p[(i + 1) % 3], ha = h(a), hb = h(b); if (ha >= 0) g.push(a); if (ha * hb < 0) g.push(mix3(a, b, ha / (ha - hb))); }
      return g.length < 3 ? [] : g.length === 3 ? [{ ...t, p: [g[0], g[1], g[2]] }] : [{ ...t, p: [g[0], g[1], g[2]] }, { ...t, p: [g[0], g[2], g[3]] }];
    };
    if (o.floorCut) { o.tris = o.tris.flatMap((t) => cut(t, (p) => p[2])); o.marks = o.marks.filter((m) => m.p[2] > 0); }
    if (o.cutBack > -1e8) { o.tris = o.tris.flatMap((t) => cut(t, (p) => p[0] - o.cutBack)); o.marks = o.marks.filter((m) => m.p[0] > o.cutBack); }
    if (!o.tris.length) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1) };
  }
  const W = o.tris.map((t) => t.p.map((p) => E(p[2] < 0 ? [p[0], p[1], 0] : p)) as [V3, V3, V3]);
  const Nn = o.tris.map((t) => E(t.n));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const pr = (p: V3): V3 => [p[0] * ACROSS, p[1] * NEAR - p[2], dot(p, EYE)];
  const Q = W.map((t) => t.map((p) => { const q = pr(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); return q; }) as [V3, V3, V3]);
  const ox = Math.floor(x0) - 2, oy = Math.floor(y0) - 2, w = Math.ceil(x1) + 2 - ox, h = Math.ceil(y1) + 2 - oy;
  const B = raster(Q.map((t) => t.map((p) => [(p[0] - ox) * N3, (p[1] - oy) * N3, p[2]] as V3) as [V3, V3, V3]), w * N3, h * N3);
  // (the light's own view of him: his shadow on himself)
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx), LS = 2;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const LQ = W.map((t) => t.map((p) => { const q: V3 = [dot(p, lx), dot(p, ly), dot(p, LIGHT)]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); return q; }) as [V3, V3, V3]);
  const L = raster(LQ.map((t) => t.map((p) => [(p[0] - u0) * LS + 2, (p[1] - v0) * LS + 2, p[2]] as V3) as [V3, V3, V3]), Math.ceil((u1 - u0) * LS) + 5, Math.ceil((v1 - v0) * LS) + 5);
  const tone = new Float32Array(w * h), mat = new Int16Array(w * h).fill(-1), piece = new Int16Array(w * h), depth = new Float32Array(w * h).fill(-1e9), glow = new Float32Array(w * h);
  const fires = o.fires.map((e) => ({ ...e, p: E(e.p) }));
  let warm = 0;
  const kOf = (n: number, x: number, y: number, z: number): number => {
    warm = 0;
    // (the point itself, from where it is on the picture and how near)
    if (o.tris[n].m === M.Air || o.tris[n].m === M.Flake) return 0.55 + o.tris[n].k;
    const sx = (x + 0.5) / N3 + ox, sy = (y + 0.5) / N3 + oy;
    const a = sx / ACROSS, b = (sy + 2 * z) / (NEAR + 2 * EYE[1]), u = 2 * (z - b * EYE[1]);
    const P: V3 = [a, b, u];
    let N = Nn[n];
    if (dot(N, EYE) < 0) N = mul(N, -1);
    const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2);
    const shade = X >= 0 && Y >= 0 && X < L.w && Y < L.h && L.z[Y * L.w + X] > dot(P, LIGHT) + 1.5;
    const diff = Math.max(0, dot(N, LIGHT)), m = o.tris[n].m;
    for (const e of fires) { const v = sub(e.p, P), l = len(v); if (l < e.r) warm += e.k * (0.2 + 0.8 * Math.max(0, dot(N, v) / Math.max(l, 0.1))) * (1 - l / e.r) ** 1.35; }
    // (light eats the shade: what of it faces the light is its deepest)
    if (m === M.Shade) return clamp((shade ? 0.3 : 0.16) + 0.3 * (1 - diff) + o.tris[n].k, 0, 0.68);
    if (m === M.Pink) return o.tris[n].least || 0.5;
    // (a wing's skin is lit through, from whichever side the light comes)
    if (m === M.Skin) return (shade ? 0.12 : 0.2) + 0.5 * Math.abs(dot(Nn[n], LIGHT)) + o.tris[n].k;
    return Math.max(o.tris[n].least ? o.tris[n].least + o.tris[n].k : 0, (shade ? 0.1 + 0.2 * diff : 0.2 + 0.68 * diff) + 0.08 * Math.max(0, N[2]) + o.tris[n].k + SOAK[o.tris[n].m]);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const seen: { m: number; s: number; c: number; k: number; z: number; f: number }[] = [];
    let all = 0;
    for (let j = 0; j < N3; j++) for (let i = 0; i < N3; i++) {
      const X = x * N3 + i, Y = y * N3 + j, q = Y * w * N3 + X, n = B.t[q];
      if (n < 0) continue;
      all++;
      const t = o.tris[n];
      let e = seen.find((g) => g.m === t.m && g.s === t.s);
      if (!e) seen.push((e = { m: t.m, s: t.s, c: 0, k: 0, z: -1e9, f: 0 }));
      e.c++; e.k += kOf(n, X, Y, B.z[q]); e.f += warm; e.z = Math.max(e.z, B.z[q]);
    }
    if (all < 4) continue;
    if (o.gone.size) { const t = o.gone.get(o.names.get(seen.reduce((a, b) => (b.c > a.c ? b : a)).s) ?? ''); if (t && hash(x, y, 9) < t) continue; }
    // (what is nearer counts a little more; the dark inside him a little less)
    seen.sort((a, b) => b.c * (b.m === M.Void ? 0.7 : 1) + b.z * 0.02 - a.c * (a.m === M.Void ? 0.7 : 1) - a.z * 0.02);
    const g = seen[0], q = y * w + x;
    mat[q] = g.m; piece[q] = g.s; tone[q] = g.k / g.c; depth[q] = g.z; glow[q] = g.f / g.c;
  }
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (mat[q] < 0) continue;
    let k = tone[q];
    const nb = [x > 0 ? q - 1 : -1, y > 0 ? q - w : -1, x < w - 1 ? q + 1 : -1, y < h - 1 ? q + w : -1];
    // (where one piece of him ends in front of another: the farther one dark there; its own edge toward the light, light)
    let under = 0;
    for (const e of nb) if (e >= 0 && mat[e] >= 0 && piece[e] !== piece[q] && depth[e] > depth[q] + 2.2) under = Math.max(under, depth[e] - depth[q]);
    const lit = [nb[0], nb[1]].some((e) => e < 0 || mat[e] < 0 || (piece[e] !== piece[q] && depth[e] < depth[q] - 2));
    if (under > 0) k = Math.min(k - 0.22, 0.3);
    else if (lit && k > 0.42) k += 0.13;
    // (his outside on the side away from the light, dark: he stands out on a pale floor by his own shade, not by a line round him)
    const lee = [nb[2], nb[3]].some((e) => e < 0 || mat[e] < 0);
    if ((mat[q] < M.Pink || mat[q] > M.Shade) && lee) k = Math.min(k - 0.12, 0.38);
    if (mat[q] === M.Shade) {
      // (one flat of it before another: a dim cold edge there too, on the side away from the light)
      const lap = [nb[2], nb[3]].some((e) => e >= 0 && mat[e] === M.Shade && piece[e] !== piece[q] && depth[e] < depth[q] - 2.4);
      k = lee ? (nb[2] < 0 || mat[nb[2]] < 0 ? 0.88 : 0.74) : under > 0 ? 0 : lap ? 0.62 : Math.min(k, 0.56);
    }
    // (what a fire of his own lights takes the fire's colours)
    if (glow[q] > 0.2 && mat[q] !== M.Pink && mat[q] !== M.Gold && mat[q] !== M.Shade) { d[q] = ink(M.Ember, Math.floor(clamp(Math.max(glow[q] * 0.95, k * 0.75 + glow[q] * 0.35) - (under > 0 ? 0.18 : 0), 0, 0.999) * 7)); continue; }
    d[q] = ink(mat[q], Math.floor(clamp(k, 0, 0.999) * 7));
  }
  const eyes: [number, number, number][] = [];
  for (const e of o.marks) {
    let shown = false;
    const P = E(e.p), p = pr(P), X = Math.floor(p[0] - ox - (e.w - 1) / 2), Y = Math.floor(p[1] - oy - (e.h - 1) / 2);
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) {
      const xx = X + i, yy = Y + j, q = yy * w + xx;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || P[2] < 0) continue;
      if (depth[q] > p[2] + e.through) continue;
      if (e.through < 50 && mat[q] < 0 && e.through < 3) continue;
      if (e.on !== undefined && mat[q] !== e.on) continue;
      d[q] = ink(e.m, e.tone);
      shown = true;
    }
    if (shown && e.m === M.Pink && e.tone === 3) eyes.push([X + ox + e.w / 2, Y + oy + e.h / 2, 2]);
  }
  for (const e of o.lamps) {
    const P = E(e), p = pr(P), X = Math.floor(p[0] - ox), Y = Math.floor(p[1] - oy);
    if (X >= 0 && Y >= 0 && X < w && Y < h && depth[Y * w + X] < p[2] + 3) eyes.push([p[0], p[1], 5]);
  }
  // (his fire's own light on what is round him: a hearth's colour, wide)
  const hearths = o.fires.filter((e) => e.k > 0.25 && !e.mute).map((e): [number, number, number, number] => { const p = pr(E(e.p)); return [p[0], p[1], 34, Math.min(0.5, 0.52 * e.k)]; });
  if (rim && !o.dead) {
    // (only round the outside of him: never in the gaps between his ribs)
    const out = new Uint8Array(w * h), st = [0];
    out[0] = 1;
    while (st.length) {
      const q = st.pop()!, x = q % w, y = (q / w) | 0;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + i, Y = y + j, e = Y * w + X;
        if (X < 0 || Y < 0 || X >= w || Y >= h || out[e] || d[e] > 1) continue;
        out[e] = 1; st.push(e);
      }
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const q = y * w + x;
      if (d[q] || !out[q]) continue;
      const n = [q - 1, q + 1, q - w, q + w].filter((e) => d[e] > 1 && (d[e] < 2 + M.Air * 7 || (d[e] >= 2 + M.Shade * 7 && d[e] < 2 + M.Flake * 7))).length;
      if (n > 0 && n < 3) d[q] = 1;
    }
  }
  return { w, h, x: ox, y: oy, d, eyes, hearths };
}
