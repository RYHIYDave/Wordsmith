// THE PHARAOH'S PAINTER: a heap of flat pieces in the round, seen as the game's camera sees (from above at 30 degrees), one dot of it to a
// picture dot, lit from the upper left by the one shaft of sun in his hall, its own sharp shadow on itself, seven tones a material whose
// colour turns as it darkens, no smoothing. (The way of the salt worm, art/desert-salt-fight src/art/salt_worm.ts; materials of his own.)
// Measures: tiles. a: across the screen to the right; b: along the ground toward the eye; z: up. A tile across is 45.25 picture dots,
// toward the eye 22.63, up 39.19.
import { bay, rnd } from './endless_splash';

export type RGB = readonly [number, number, number];
export type V3 = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const ramp = (...s: string[]): readonly RGB[] => s.map(hex);
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const smooth = (t: number): number => t * t * (3 - 2 * t);
/** Value noise, 0 to 1. */
export function vn(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  const a = rnd(xi, yi, seed), b = rnd(xi + 1, yi, seed), c = rnd(xi, yi + 1, seed), d = rnd(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** A tone of a ramp by bands, dithered only where two bands meet. */
export function band(r: readonly RGB[], k: number, px: number, py: number, dither = 0.2): RGB {
  const v = clamp(k) * (r.length - 1), i = Math.floor(v);
  return r[Math.min(r.length - 1, i + (v - i > 0.5 + (bay(px, py) - 0.5) * dither ? 1 : 0))];
}
export const PXA = 45.255, PXB = 22.627, PXZ = 39.192;
export const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
export const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const mul = (p: V3, k: number): V3 => [p[0] * k, p[1] * k, p[2] * k];
export const dot = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const len = (p: V3): number => Math.hypot(p[0], p[1], p[2]);
export const norm = (p: V3): V3 => mul(p, 1 / (len(p) || 1));
export const mix = (p: V3, q: V3, k: number): V3 => add(mul(p, 1 - k), q, k);

/** A place and its three ways: x to his left, y before him, z up. */
export type Frame = { o: V3; x: V3; y: V3; z: V3 };
export const at = (F: Frame, x: number, y: number, z: number): V3 => add(add(add(F.o, F.x, x), F.y, y), F.z, z);
export const dir = (F: Frame, x: number, y: number, z: number): V3 => add(add(mul(F.x, x), F.y, y), F.z, z);
/** `F` moved to `o` and turned in itself: bent forward, leaned to his left, wound to his left (radians). */
export function turned(F: Frame, o: V3, pitch = 0, roll = 0, yaw = 0): Frame {
  let { x, y, z } = F;
  const spin = (p: V3, q: V3, a: number): [V3, V3] => [add(mul(p, Math.cos(a)), q, Math.sin(a)), add(mul(q, Math.cos(a)), p, -Math.sin(a))];
  [y, x] = spin(y, x, yaw);
  [z, y] = spin(z, y, pitch);
  [z, x] = spin(z, x, roll);
  return { o, x, y, z };
}

export const enum Mat { Linen, Skin, Gold, Lapis, Red, Fire, Bone, Resin, Stripe, Mask, Beetle, Void, Tile, Wood, Stone, Hot, Collar, Coffin, Edge, Skull, Hide, Rubble }
export const LINEN = ramp('#160c22', '#33203a', '#603f48', '#94694f', '#c59a62', '#e8cc90', '#fff4d0');
export const SKIN = ramp('#07060f', '#14101f', '#272032', '#43353f', '#6b564e', '#9d8565', '#dcc898');
export const GOLD = ramp('#1f0d2a', '#4a1c38', '#8a3c26', '#c8741c', '#f2ae2c', '#ffdf6c', '#fffbe2');
export const LAPIS = ramp('#0a0820', '#141138', '#20205e', '#2b358e', '#3d55c0', '#6f8ee6', '#d6def8');
export const RED = ramp('#1a0818', '#410f22', '#7c1c22', '#bb3826', '#ec7440', '#ffc088');
export const BONE = ramp('#1c1026', '#43283c', '#7a5450', '#b58c68', '#e2c694', '#fff2cc');
export const FIRE = ramp('#3a0d2c', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbe0');
export const BEETLE = ramp('#070512', '#100b20', '#1f1436', '#3a2150', '#7a3564', '#ff8a78');
export const TILE = ramp('#0a0a20', '#15163c', '#22245a', '#33388a', '#4c56b4', '#8894dc', '#d4d8f8');
export const STONE = ramp('#120c1e', '#2a1c30', '#4c3440', '#7a584c', '#aa8460', '#d8b684', '#f6e2b4');
const INK = hex('#0b0818');
export const RIM = hex('#ff4f8a');
export const RIM_A = 110;
/** Every colour he can be painted in (a picture of him is one byte a dot, its place in this list). */
const LIT_BY: readonly RGB[] = ramp('#5a1246', '#96205e', '#d83a74', '#ff7a80', '#ffc088');
export const INKS: readonly (readonly RGB[])[] = [LINEN, SKIN, GOLD, LAPIS, RED, BONE, FIRE, BEETLE, TILE, STONE, LIT_BY, [INK]];

type Tri = { p: [V3, V3, V3]; n: [V3, V3, V3]; uv: [number, number][]; m: Mat; s: number; k: number };
export class Solid {
  tris: Tri[] = [];
  dots: { p: V3; r: number; c: RGB }[] = [];
  /** what is laid now is painted this much darker */
  dark = 0;
  tri(a: V3, b: V3, c: V3, m: Mat, s = 0, uv: [number, number][] = [[0, 0], [1, 0], [0, 1]], n?: [V3, V3, V3]): void {
    if (!n) { const f = norm(cross(sub(b, a), sub(c, a))); n = [f, f, f]; }
    this.tris.push({ p: [a, b, c], n, uv, m, s, k: this.dark });
  }
  quad(a: V3, b: V3, c: V3, d: V3, m: Mat, s = 0): void {
    this.tri(a, b, c, m, s, [[0, 0], [1, 0], [1, 1]]);
    this.tri(a, c, d, m, s, [[0, 0], [1, 1], [0, 1]]);
  }
  /** A skin over (u, v), each 0 to 1; `keep`: which of its cells there are. */
  skin(nu: number, nv: number, f: (u: number, v: number) => V3, m: Mat, s = 0, flat = false, keep?: (u: number, v: number) => boolean): V3[][] {
    const P: V3[][] = [];
    for (let i = 0; i <= nu; i++) P.push(Array.from({ length: nv + 1 }, (_, j) => f(i / nu, j / nv)));
    const N = flat ? [] : P.map((row, i) => row.map((_, j) => norm(cross(sub(P[Math.min(nu, i + 1)][j], P[Math.max(0, i - 1)][j]), sub(P[i][Math.min(nv, j + 1)], P[i][Math.max(0, j - 1)])))));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      if (keep && !keep((i + 0.5) / nu, (j + 0.5) / nv)) continue;
      const q: [number, number][] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      for (const t of [[0, 1, 2], [0, 2, 3]]) {
        const c = t.map((k) => q[k]);
        this.tri(P[c[0][0]][c[0][1]], P[c[1][0]][c[1][1]], P[c[2][0]][c[2][1]], m, s, c.map(([a, b]) => [a / nu, b / nv]), flat ? undefined : (c.map(([a, b]) => N[a][b]) as [V3, V3, V3]));
      }
    }
    return P;
  }
  /** The same with a thickness, `inner` its other side; walled where it ends, at its broken edges too. */
  thick(nu: number, nv: number, f: (u: number, v: number) => V3, inner: (u: number, v: number) => V3, m: Mat, wall: Mat, s = 0, keep?: (u: number, v: number) => boolean, flat = false): void {
    const P = this.skin(nu, nv, f, m, s, flat, keep);
    const has = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < nu && j < nv && (!keep || keep((i + 0.5) / nu, (j + 0.5) / nv));
    const w = (i: number, j: number, i2: number, j2: number): void => this.quad(P[i][j], P[i2][j2], inner(i2 / nu, j2 / nv), inner(i / nu, j / nv), wall, s);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      if (!has(i, j)) continue;
      if (!has(i - 1, j)) w(i, j, i, j + 1);
      if (!has(i + 1, j)) w(i + 1, j, i + 1, j + 1);
      if (!has(i, j - 1)) w(i, j, i + 1, j);
      if (!has(i, j + 1)) w(i, j + 1, i + 1, j + 1);
    }
  }
  /** A rod from `p` to `q` of `n` flat sides, `r0` thick there and `r1` here; `wide`: flattened that much along `side`. */
  rod(p: V3, q: V3, r0: number, r1: number, n: number, m: Mat, s = 0, side: V3 = [0, 0, 1], wide = 1): void {
    const t = norm(sub(q, p)), x = norm(cross(t, Math.abs(dot(t, side)) > 0.95 ? [1, 0.2, 0] : side)), y = cross(t, x);
    const ring = (c: V3, r: number): V3[] => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return add(add(c, x, Math.cos(a) * r), y, Math.sin(a) * r * wide); });
    const A = ring(p, r0), B = ring(q, r1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.quad(A[i], A[j], B[j], B[i], m, s + i);
      this.tri(p, A[i], A[j], m, s + 20);
      this.tri(q, B[i], B[j], m, s + 21);
    }
  }
  /** A tube along `pts`, smooth, `r(t)` thick, flattened by `wide` along `side`; shut at both ends. */
  tube(pts: readonly V3[], r: (t: number) => number, m: Mat, s = 0, side: V3 = [0, 0, 1], wide = 1, n = 8, per = 5): void {
    const at2 = (u: number): V3 => { const q = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), k = q - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k)) as unknown as V3; };
    const N = (pts.length - 1) * per;
    this.skin(N + 2, n, (u, v) => {
      const i = Math.round(u * (N + 2)), t = clamp((i - 1) / N), t0 = norm(sub(at2(Math.min(1, t + 0.02)), at2(Math.max(0, t - 0.02))));
      const x = norm(cross(t0, Math.abs(dot(t0, side)) > 0.97 ? [1, 0.2, 0] : side)), y = cross(t0, x), a = v * Math.PI * 2, q = i === 0 || i === N + 2 ? 0 : r(t);
      return add(add(at2(t), x, Math.cos(a) * q), y, Math.sin(a) * q * wide);
    }, m, s);
  }
  /** A box: its middle, its three half sides. */
  box(c: V3, x: V3, y: V3, z: V3, m: Mat, s = 0, top: Mat = m): void {
    const v = (i: number, j: number, k: number): V3 => add(add(add(c, x, i), y, j), z, k);
    this.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), top, s);
    this.quad(v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1), m, s + 1);
    this.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), m, s + 2);
    this.quad(v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1), m, s + 3);
    this.quad(v(-1, -1, -1), v(-1, 1, -1), v(-1, 1, 1), v(-1, -1, 1), m, s + 4);
    this.quad(v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1), m, s + 5);
  }
  /** Everything from the piece `from` on, put through `f` (places) and `g` (ways). */
  move(from: number, f: (p: V3) => V3, g: (n: V3) => V3): void {
    for (let i = from; i < this.tris.length; i++) { const t = this.tris[i]; t.p = t.p.map(f) as [V3, V3, V3]; t.n = t.n.map(g) as [V3, V3, V3]; }
  }
  /** All of it `k` times as big. */
  size(k: number): void { this.move(0, (p) => mul(p, k), (n) => n); for (const d of this.dots) d.p = mul(d.p, k); }
  /** All of it turned about (0, 0): `yaw` 0 looks at the eye, more of it to the right of the screen; then set down at (a, b). */
  yaw(yaw: number, a = 0, b = 0, from = 0): void {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const g = (p: V3): V3 => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]];
    this.move(from, (p) => { const q = g(p); return [q[0] + a, q[1] + b, q[2]]; }, g);
    for (const d of this.dots) { const q = g(d.p); d.p = [q[0] + a, q[1] + b, q[2]]; }
  }
}

export const LIGHT = norm([-0.74, 0.22, 0.64]);
export const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
export type Picture = { w: number; h: number; x: number; y: number; d: Uint8Array };
type Buf = { w: number; h: number; z: Float32Array; t: Int32Array; u: Float32Array; v: Float32Array };
function raster(o: Solid, W: number, H: number, pr: (p: V3) => V3, low: number): Buf {
  const B: Buf = { w: W, h: H, z: new Float32Array(W * H).fill(-1e9), t: new Int32Array(W * H).fill(-1), u: new Float32Array(W * H), v: new Float32Array(W * H) };
  o.tris.forEach((t, n) => {
    if (t.p[0][2] < low && t.p[1][2] < low && t.p[2][2] < low) return;
    const a = pr(t.p[0]), b = pr(t.p[1]), c = pr(t.p[2]);
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) return;
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
      const u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, v = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const z = u * a[2] + v * b[2] + (1 - u - v) * c[2], q = y * W + x;
      if (z <= B.z[q]) continue;
      if (u * t.p[0][2] + v * t.p[1][2] + (1 - u - v) * t.p[2][2] < low) continue;
      B.z[q] = z; B.t[q] = n; B.u[q] = u; B.v[q] = v;
    }
  });
  return B;
}

export type Glow = { p: V3; r: number; k: number };
/** Where he goes to dust: under 0 gone; then a line that burns; then dried pale. */
export type Look = { rim?: boolean; g?: number; glows?: Glow[]; low?: number; dim?: number; dust?: (P: V3, x: number, y: number) => number; seam?: number };
/** `o` as the game's camera sees it, cut to its own size, its middle (0, 0) at a = b = z = 0. */
export function paint(o: Solid, L: Look = {}): Picture {
  const g = L.g ?? 1, low = L.low ?? 0, dim = L.dim ?? 0;
  const pr = (p: V3): V3 => [p[0] * PXA * g, (p[1] * PXB - p[2] * PXZ) * g, p[1] * EYE[1] + p[2] * EYE[2]];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const grow = (p: V3): void => { if (p[2] < low) return; const q = pr(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); };
  for (const t of o.tris) t.p.forEach(grow);
  for (const d of o.dots) grow(d.p);
  const ox = Math.floor(x0) - 4, oy = Math.floor(y0) - 4, W = Math.ceil(x1) + 4 - ox, H = Math.ceil(y1) + 6 - oy;
  const B = raster(o, W, H, (p) => { const q = pr(p); return [q[0] - ox, q[1] - oy, q[2]]; }, low);
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx), LS = 44;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  for (const t of o.tris) for (const p of t.p) { const u = dot(p, lx), v = dot(p, ly); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const SW = Math.ceil((u1 - u0) * LS) + 4, SH = Math.ceil((v1 - v0) * LS) + 4;
  const S = raster(o, SW, SH, (p) => [(dot(p, lx) - u0) * LS + 2, (dot(p, ly) - v0) * LS + 2, dot(p, LIGHT)], -99);
  const halfway = norm(add(LIGHT, EYE));
  const d = new Uint8Array(W * H * 4);
  const put = (q: number, c: RGB, a = 255): void => { d[q * 4] = c[0]; d[q * 4 + 1] = c[1]; d[q * 4 + 2] = c[2]; d[q * 4 + 3] = a; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, n = B.t[q];
    if (n < 0) continue;
    const t = o.tris[n], u = B.u[q], v = B.v[q], k3 = 1 - u - v;
    const l3 = (a: readonly V3[]): V3 => [a[0][0] * u + a[1][0] * v + a[2][0] * k3, a[0][1] * u + a[1][1] * v + a[2][1] * k3, a[0][2] * u + a[1][2] * v + a[2][2] * k3];
    const P = l3(t.p);
    let N = norm(l3(t.n));
    if (dot(N, EYE) < 0) N = mul(N, -1);
    const U = t.uv[0][0] * u + t.uv[1][0] * v + t.uv[2][0] * k3, V = t.uv[0][1] * u + t.uv[1][1] * v + t.uv[2][1] * k3;
    // (his own shadow on him, sharp; not on the cloth he pulls taut, which runs straight up into the light behind his own fist)
    const Q = add(P, N, 0.045);
    const X = clamp(Math.floor((dot(Q, lx) - u0) * LS + 2), 0, SW - 1), Y = clamp(Math.floor((dot(Q, ly) - v0) * LS + 2), 0, SH - 1);
    const shade = S.z[Y * SW + X] > dot(Q, LIGHT) + 0.05 && !(t.m === Mat.Linen && t.s >= 1100 && t.s < 1200) ? 0 : 1;
    // (the dark of every fold)
    let occ = 0;
    for (let i = 0; i < 16; i++) {
      const an = i * 0.3927, rr = (i % 2 ? 4 : 10) * g;
      const xx = x + Math.round(Math.cos(an) * rr), yy = y + Math.round(Math.sin(an) * rr);
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const dz = B.z[yy * W + xx] - B.z[q];
      if (dz > 0.07 && dz < 2.2) occ += 1 / 16;
    }
    const nl = dot(N, LIGHT);
    const diff = Math.max(0, nl) * (shade ? 1 : 0.16);
    const sky = N[2] * 0.5 + 0.5;
    // (what the floor throws back up at him, from the right: weak, and only on what is dark)
    const back = Math.max(0, dot(N, [0.8, 0.2, -0.3])) * 0.1;
    const k = 0.1 + 0.92 * diff + 0.12 * sky + back - 0.3 * occ - dim - t.k;
    const spec = shade ? Math.max(0, dot(N, halfway)) : 0;
    let c: RGB;
    let glowed = true;
    // (metal: what it shows is what stands round it: the shaft, the black hall, the floor's shine)
    const metal = (r: readonly RGB[], rough = 0): RGB => {
      const dn = rough ? rough * (vn(P[0] * 9 + t.s, (P[2] + P[1]) * 9, 21) - 0.5) : 0;
      const R = norm(sub(mul(N, 2 * dot(N, EYE)), EYE));
      const h = dot(R, LIGHT);
      let m = 0.15 + 0.5 * diff + 0.3 * step(0.25, 0.97, h) * (shade ? 1 : 0.2) + 0.07 * sky - 0.32 * occ - dim - t.k + dn;
      if (R[2] < -0.1 && R[2] > -0.75) m += 0.09;
      if (shade && h > 0.978) m = 1;
      return band(r, m, x, y, 0.16);
    };
    switch (t.m) {
      case Mat.Linen: {
        // (V across the strip, U along it: its edge worn pale, its tucked side black with resin, creases across it, a stain here and there)
        const id = t.s;
        let m = k + 0.07 + 0.16 * (rnd(id, 3, 31) - 0.5);
        if (V > 0.8) m -= 0.14;
        if (id >= 1100 && id < 1110) m += 0.2;
        const cr = vn(U * 14 + id * 3.1, V * 1.2, 32);
        if (cr > 0.72) m -= 0.11; else if (cr < 0.2) m += 0.05;
        const st = vn(P[0] * 1.7 + 9, P[2] * 1.7 + P[1], 33);
        const re = (id >= 1100 && id < 1200 ? 0.62 : 1) * st * 0.7 + V * 0.42 + 0.2 * vn(U * 30, V * 3 + id, 34);
        if (V < 0.14) m += 0.13;
        c = re > 0.93 ? band(SKIN, m * 0.92 + 0.1, x, y) : re > 0.84 ? band(LINEN, m - 0.17, x, y) : band(LINEN, m, x, y, 0.24);
        break;
      }
      case Mat.Skin: case Mat.Resin: case Mat.Hide: {
        // (drawn tight and dry: long wrinkles, a leather's dull shine)
        const wr = vn(P[0] * 7 + t.s, P[2] * 2.4 + P[1] * 7, 41) - 0.5;
        let m = k * 0.86 + 0.02 + 0.12 * wr;
        if (spec > 0.9) m += 0.16;
        if (spec > 0.968 && t.m === Mat.Resin) m = 0.95;
        // (cracked where it has dried; gone altogether here and there, and the bone looks out)
        const ck = Math.abs(vn(P[0] * 4.5 + t.s, P[2] * 3 + P[1] * 4.5, 46) - 0.5), pa = vn(P[0] * 2.1 + 3, P[2] * 2.1 + P[1] * 1.7, 47) + 0.3 * vn(P[0] * 8, P[2] * 8 + P[1] * 7, 48);
        if (ck < 0.03) m -= 0.2; else if (ck < 0.06) m += 0.1;
        c = t.m === Mat.Hide && pa > 0.86 ? band(BONE, k + 0.02, x, y) : t.m === Mat.Hide && pa > 0.81 ? band(SKIN, m - 0.25, x, y) : band(SKIN, m, x, y, 0.18);
        break;
      }
      case Mat.Gold: c = metal(GOLD, 0.1); break;
      case Mat.Stripe: c = Math.floor(t.s) % 2 ? metal(GOLD, 0.05) : band(LAPIS, k * 0.95 + (spec > 0.95 ? 0.3 : 0.02), x, y); break;
      case Mat.Lapis: c = band(LAPIS, k * 0.84 + (spec > 0.992 ? 0.14 : 0), x, y); break;
      case Mat.Red: c = band(RED, k + 0.04 + (spec > 0.95 ? 0.3 : 0), x, y); break;
      case Mat.Collar: {
        // (a row of long beads: V round the neck, its seed the row)
        const w = [26, 32, 24, 36, 28][t.s % 5], f = ((V * w) % 1 + 1) % 1, row = t.s % 6;
        if (f < 0.16) { c = band(GOLD, k * 0.35, x, y); break; }
        const bead = 0.16 * (0.5 - Math.abs(f - 0.45));
        c = row === 1 || row === 4 ? band(LAPIS, k * 0.84 + bead + (spec > 0.985 ? 0.14 : 0), x, y) : row === 3 ? band(RED, k * 0.8 + bead, x, y) : metal(GOLD, 0.06);
        break;
      }
      case Mat.Mask: {
        // (U, V: on his face, -1 to 1 each; what is laid into the gold: brows, the long eyes)
        const a = Math.abs(U), sd = V;
        c = metal(GOLD, 0.03);
        const brow = 0.43 + 0.13 * Math.sin(clamp((a - 0.1) / 0.75) * Math.PI * 0.8);
        if (a > 0.13 && a < 0.86 && Math.abs(sd - brow) < 0.036 + 0.02 * (1 - a)) c = band(LAPIS, k * 0.8, x, y);
        const ex = (a - 0.45) / 0.27, ey = sd - 0.235 - 0.03 * ex, lid = 0.095 * Math.sqrt(Math.max(0, 1 - ex * ex));
        if (Math.abs(ex) < 1.12 && Math.abs(ey) < lid + 0.038 && a > 0.15) c = LAPIS[0];
        if (a > 0.7 && a < 0.92 && Math.abs(ey) < 0.03) c = LAPIS[0];
        if (Math.abs(ex) < 0.92 && Math.abs(ey) < lid) c = Math.abs(ex + 0.05) < 0.36 ? LAPIS[0] : shade ? BONE[5] : BONE[2];
        if (sd < -0.36 && sd > -0.68 && a < 0.36 && Math.abs(sd + 0.52 - 0.05 * (a / 0.36) ** 2) < 0.02) c = GOLD[1];
        break;
      }
      case Mat.Fire: {
        // (what burns in him: hottest deep down, torn)
        const e0 = Math.hypot((U - 0.5) * 1.9, (V - 0.5) * 2.1), sw = P[0] * 3.1 + 0.9 * Math.sin(P[2] * 3.3), f = 0.86 - 0.62 * e0 ** 3 + 1.15 * (vn(sw + t.s, P[2] * 1.5 + 4, 51) - 0.5) + 0.5 * (vn(P[0] * 7, P[2] * 3.6, 53) - 0.5) + 0.2 * (vn(P[0] * 14, P[2] * 12, 52) - 0.5);
        c = band(FIRE, f, x, y, 0.25); glowed = false; break;
      }
      case Mat.Hot: c = FIRE[t.s % 7]; glowed = false; break;
      case Mat.Edge: c = band(GOLD, k + 0.34, x, y); break;
      case Mat.Skull: {
        // (old bone: the skin gone black and stuck to it in sheets, cracks)
        const pa = vn(P[0] * 3.3 + 4, P[2] * 3.3 + P[1] * 2, 43) + 0.25 * vn(P[0] * 11, P[2] * 11 + P[1] * 9, 44);
        const cr = Math.abs(vn(P[0] * 5 + 7, P[2] * 5 + P[1] * 4, 45) - 0.5);
        c = pa > 0.78 ? band(SKIN, k * 0.9, x, y) : band(BONE, k + 0.04 - (cr < 0.022 ? 0.3 : 0) - (pa > 0.72 ? 0.16 : 0), x, y);
        break;
      }
      case Mat.Bone: c = band(BONE, k + 0.16 + (spec > 0.95 ? 0.15 : 0), x, y); break;
      case Mat.Beetle: { let m = k * 0.72; if (spec > 0.955) m = 1; c = band(BEETLE, m, x, y, 0.15); break; }
      case Mat.Tile: c = band(TILE, Math.min(0.78, k) + 0.02 + (spec > 0.985 ? 0.08 : 0) + 0.06 * (rnd(t.s, 5, 61) - 0.5), x, y); break;
      case Mat.Stone: c = band(STONE, k + 0.12 * (vn(P[0] * 4, P[2] * 4 + P[1] * 4, 62) - 0.5), x, y, 0.3); break;
      case Mat.Rubble: c = band(STONE, k * 0.62 + 0.1 * (vn(P[0] * 6, P[2] * 6 + P[1] * 6, 64) - 0.5), x, y); break;
      case Mat.Wood: c = band(STONE, k - 0.06 + 0.14 * (vn(P[0] * 14, P[2] * 1.5 + t.s, 63) - 0.5), x, y); break;
      case Mat.Coffin: c = band(LINEN, k, x, y); break;
      default: c = INK;
    }
    // (the curse's own light on what is near it and turned to it: hard steps, only over what the sun leaves dark)
    if (glowed && L.glows && t.m !== Mat.Void && t.m !== Mat.Mask && t.m !== Mat.Beetle && t.m !== Mat.Edge) {
      let e = 0;
      for (const G of L.glows) { const w = sub(G.p, P), l = len(w); e += (G.k * Math.max(0, 0.12 + 0.88 * dot(N, mul(w, 1 / (l || 1))))) / (1 + (l / G.r) ** 2); }
      e *= 1 - 0.75 * occ;
      const lum = (c[0] * 0.4 + c[1] * 0.45 + c[2] * 0.15) / 255;
      const j = Math.floor(e * 5 + (bay(x, y) - 0.5) * 0.35 - 0.6) + (t.m === Mat.Skin || t.m === Mat.Resin || t.m === Mat.Hide || t.m === Mat.Linen ? -1 : t.m === Mat.Gold || t.m === Mat.Lapis ? -1 - ((t.s * 5) % 3 === 0 ? 1 : 0) - (V > 0.5 ? 1 : 0) : 0);
      if (j >= 0) { const G = LIT_BY[Math.min(t.m === Mat.Hide || t.m === Mat.Skin ? 0 : t.m === Mat.Gold || t.m === Mat.Lapis ? 1 : 4, j)], gl = (G[0] * 0.4 + G[1] * 0.45 + G[2] * 0.15) / 255; if (gl > lum * 0.92) c = G; }
    }
    const z = B.z[q], e = L.seam ?? 0.34;
    if (x && y && x < W - 1 && y < H - 1 && t.m !== Mat.Fire && t.m !== Mat.Hot && (B.z[q + 1] > z + e || B.z[q - 1] > z + e || B.z[q - W] > z + e || B.z[q + W] > z + e)) c = INK;
    if (L.dust) {
      const e2 = L.dust(P, x, y);
      if (e2 < 0) continue;
      if (e2 < 0.05) c = FIRE[5]; else if (e2 < 0.11) c = FIRE[4];
      else if (e2 < 0.5 && c !== INK) { const lum = (c[0] * 0.4 + c[1] * 0.45 + c[2] * 0.15) / 255; if (e2 < 0.3 || bay(x, y) > (e2 - 0.3) * 5) c = band(STONE, 0.24 + lum * 0.95, x, y); }
    }
    put(q, c);
  }
  if (L.rim) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const q = y * W + x, on = (i: number): boolean => d[i * 4 + 3] === 255;
    if (!d[q * 4 + 3] && (on(q - 1) || on(q + 1) || on(q - W) || on(q + W))) put(q, RIM, RIM_A);
  }
  for (const e of o.dots) {
    const p = pr(e.p), X = Math.round(p[0] - ox), Y = Math.round(p[1] - oy);
    for (let j = 0; j < e.r * g; j++) for (let i = 0; i < e.r * g; i++) {
      if (e.r > 2 && (j === 0 || j === e.r * g - 1) && (i === 0 || i === e.r * g - 1)) continue;
      const q = (Y + j) * W + X + i;
      if (X + i < 0 || X + i >= W || Y + j < 0 || Y + j >= H || p[2] < B.z[q]) continue;
      put(q, e.c);
    }
  }
  return { w: W, h: H, x: ox, y: oy, d };
}

/** What `o` throws on the floor, one byte a dot (1 where the light is kept off), as `paint` cuts it. The shaft falls steeper there than it
 * shows on him, or his shadow would reach up the wall. */
export function shadow(o: Solid): Picture {
  const F = norm([-0.52, 0.16, 0.84]);
  const pr = (p: V3): V3 => { const k = Math.max(0, p[2]) / F[2]; return [(p[0] - F[0] * k) * PXA, (p[1] - F[1] * k) * PXB, 0]; };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of o.tris) for (const p of t.p) { const q = pr(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const ox = Math.floor(x0) - 1, oy = Math.floor(y0) - 1, W = Math.ceil(x1) + 2 - ox, H = Math.ceil(y1) + 2 - oy;
  const B = raster(o, W, H, (p) => { const q = pr(p); return [q[0] - ox, q[1] - oy, 0]; }, -99), d = new Uint8Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = B.t[i] >= 0 ? 1 : 0;
  return { w: W, h: H, x: ox, y: oy, d };
}
