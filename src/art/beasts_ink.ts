// THE WALKING BEASTS (the jungle's second floor, a proof): how its pictures are painted. Nothing of the game imports this file.
// Solids melted into one another (distance fields), seen as the game's one camera sees (from above at 30 degrees, no vanishing point), one
// dot to a picture pixel; leaves, moss and hanging things laid over them dot by dot with a depth of their own; lit once, by one sun, with
// every shadow true; then put into steps of light, a list of colours to a stuff, broken where two steps meet. No smoothing anywhere.
// Measures: tiles. a: across the screen to the right; b: along the ground toward the eye; z: up.
export type V3 = readonly [number, number, number];
export type RGB = readonly [number, number, number];
export const PXA = 45.255, PXB = 22.627, PXZ = 39.192;
export const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
export const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const mul = (p: V3, k: number): V3 => [p[0] * k, p[1] * k, p[2] * k];
export const dot = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const len = (p: V3): number => Math.hypot(p[0], p[1], p[2]);
export const norm = (p: V3): V3 => mul(p, 1 / (len(p) || 1));
export const mix3 = (p: V3, q: V3, k: number): V3 => add(mul(p, 1 - k), q, k);
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const ramp = (s: string): RGB[] => s.trim().split(/\s+/).map(hex);

/** A run of numbers that is always the same for a seed. */
export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TAB = new Float32Array(4096), PERM = new Uint16Array(8192);
{ const r = rng(77); for (let i = 0; i < 4096; i++) (TAB[i] = r()), (PERM[i] = i); for (let i = 4095; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t; } for (let i = 0; i < 4096; i++) PERM[i + 4096] = PERM[i]; }
const lat = (x: number, y: number, z: number): number => TAB[PERM[PERM[PERM[x & 4095] + (y & 4095)] + (z & 4095)]];
export const h3 = (x: number, y: number, z = 0): number => lat(Math.floor(x), Math.floor(y), Math.floor(z));
/** Noise, 0 to 1. */
export function vn(x: number, y: number, z = 0): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let u = x - X, v = y - Y, w = z - Z;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = lat(X, Y, Z), b = lat(X + 1, Y, Z), c = lat(X, Y + 1, Z), d = lat(X + 1, Y + 1, Z);
  const e = lat(X, Y, Z + 1), f = lat(X + 1, Y, Z + 1), g = lat(X, Y + 1, Z + 1), h = lat(X + 1, Y + 1, Z + 1);
  const p = (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v, q = (e + (f - e) * u) * (1 - v) + (g + (h - g) * u) * v;
  return p + (q - p) * w;
}
export const fbm = (x: number, y: number, z = 0): number => vn(x, y, z) * 0.55 + vn(x * 2.1 + 7, y * 2.1, z * 2.1) * 0.29 + vn(x * 4.3, y * 4.3 + 3, z * 4.3) * 0.16;
/** Plates: how near the edge between two of them (0 on it), and which. */
export const cell = { d: 0, id: 0 };
export function plates(x: number, y: number, z: number): void {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let a = 9, b = 9, id = 0;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const n = lat(X + i, Y + j, Z + k), m = lat(X + i + 31, Y + j, Z + k), o = lat(X + i, Y + j + 57, Z + k);
    const d = Math.hypot(X + i + n - x, Y + j + m - y, Z + k + o - z);
    if (d < a) (b = a), (a = d), (id = lat(X + i + 5, Y + j + 9, Z + k)); else if (d < b) b = d;
  }
  cell.d = b - a; cell.id = id;
}

export interface Prim {
  k: number; g: number; mat: number; blend: number; carve: boolean; tag: number;
  c: V3; X: V3; Y: V3; Z: V3; r: V3; e: V3; ra: number; rb: number;
  /** (a rod that holds all of it) */
  A: V3; B: V3; R: number;
  /** (how far from its middle anything of it lies) */
  S: number;
}
export interface Group { disp?: (x: number, y: number, z: number) => number; bump: number; /** (only throws shade, and hides) */ ghost?: boolean }
export interface Ctx { x: number; y: number; z: number; nx: number; ny: number; nz: number; ramp: readonly RGB[]; add: number; k: number; bump: number; wet: number; flat: number; prim: Prim | null; tag: number; glow: number }
export type Stuff = { ramp: readonly RGB[]; paint?: (c: Ctx) => void };

/** The eye's three ways: right, up, and out toward it. */
const EU: V3 = [0, -0.5, 0.8660254], EO: V3 = [0, 0.8660254, 0.5];
const T = PXA;

export class Scene {
  prims: Prim[] = [];
  groups: Group[] = [];
  stuffs: Stuff[] = [];
  /** Leaves' dots: place, way they face, stuff, how much lighter, tag. */
  dots: number[] = [];
  sun: V3 = norm([-0.62, 0.16, 0.76]);
  stuff(s: Stuff): number { this.stuffs.push(s); return this.stuffs.length - 1; }
  group(g: Partial<Group> = {}): number { this.groups.push({ bump: 0, ...g }); return this.groups.length - 1; }
  private put(p: Partial<Prim>, o: Opt): Prim {
    const q: Prim = { k: 0, g: o.g ?? this.groups.length - 1, mat: o.mat, blend: o.blend ?? 0.3, carve: !!o.carve, tag: o.tag ?? 0, c: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], r: [1, 1, 1], e: [0, 0, 0], ra: 0, rb: 0, A: [0, 0, 0], B: [0, 0, 0], R: 1, S: 0, ...p };
    q.S = q.k === 0 ? Math.max(...q.r) : q.R;
    this.prims.push(q);
    return q;
  }
  ell(c: V3, x: V3, y: V3, z: V3, o: Opt): Prim {
    const r: V3 = [len(x), len(y), len(z)], X = norm(x), Y = norm(y), Z = norm(z);
    // (its longest way is the rod that holds it)
    const m = r[0] >= r[1] && r[0] >= r[2] ? 0 : r[1] >= r[2] ? 1 : 2, W = [X, Y, Z][m], s = Math.max(...r.filter((_, i) => i !== m));
    return this.put({ k: 0, c, X, Y, Z, r, A: add(c, W, r[m] - s), B: add(c, W, s - r[m]), R: s }, o);
  }
  rod(a: V3, b: V3, ra: number, rb: number, o: Opt): Prim { return this.put({ k: 1, c: a, e: sub(b, a), ra, rb, A: a, B: b, R: Math.max(ra, rb) }, o); }
  line(pts: readonly V3[], r: readonly number[], o: Opt): void { for (let i = 0; i + 1 < pts.length; i++) this.rod(pts[i], pts[i + 1], r[i], r[i + 1], o); }
  box(c: V3, x: V3, y: V3, z: V3, round: number, o: Opt): Prim {
    const r: V3 = [len(x), len(y), len(z)];
    return this.put({ k: 2, c, X: norm(x), Y: norm(y), Z: norm(z), r, ra: round, A: c, B: c, R: len(r) }, o);
  }
  /** A slab: an ellipse seen from over it (x, y), z thick, its edge rounded. */
  slab(c: V3, x: V3, y: V3, z: V3, round: number, o: Opt): Prim {
    const r: V3 = [len(x), len(y), len(z)];
    return this.put({ k: 3, c, X: norm(x), Y: norm(y), Z: norm(z), r, ra: round, A: c, B: c, R: Math.hypot(Math.max(r[0], r[1]), r[2]) }, o);
  }
  dot(p: V3, n: V3, mat: number, up = 0, tag = 0): void { this.dots.push(p[0], p[1], p[2], n[0], n[1], n[2], mat, up, tag); }

  // THE DISTANCE of a place from what is in a list; `hit` is what is nearest.
  hit = -1;
  dist(list: Int32Array | number[], x: number, y: number, z: number): number {
    const P = this.prims, G = this.groups;
    let best = 1e9, who = -1, g = -1, d = 1e9, w = -1;
    const n = list.length;
    for (let i = 0; i <= n; i++) {
      const p = i < n ? P[list[i]] : null;
      if (p === null || p.g !== g) {
        if (g >= 0 && w >= 0) {
          const f = G[g].disp;
          if (f && d < 0.7 + best) d += f(x, y, z);
          if (d < best) (best = d), (who = w);
        }
        if (p === null) break;
        g = p.g; d = 1e9; w = -1;
      }
      const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
      let v: number;
      if (p.k !== 1) {
        // (too far off to matter: not asked further)
        const o = Math.sqrt(dx * dx + dy * dy + dz * dz) - p.S;
        if (o > (p.carve ? p.blend : 0.75) && (p.carve ? o > p.blend - d : o > Math.min(d, best + 0.4) + p.blend)) continue;
      }
      if (p.k === 1) {
        const e = p.e, q = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
        let t = q > 0 ? (dx * e[0] + dy * e[1] + dz * e[2]) / q : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ux = dx - e[0] * t, uy = dy - e[1] * t, uz = dz - e[2] * t;
        v = Math.sqrt(ux * ux + uy * uy + uz * uz) - (p.ra + (p.rb - p.ra) * t);
      } else {
        const X = p.X, Y = p.Y, Z = p.Z, r = p.r;
        const lx = dx * X[0] + dy * X[1] + dz * X[2], ly = dx * Y[0] + dy * Y[1] + dz * Y[2], lz = dx * Z[0] + dy * Z[1] + dz * Z[2];
        if (p.k === 0) {
          const a = lx / r[0], b = ly / r[1], c = lz / r[2], k0 = Math.sqrt(a * a + b * b + c * c);
          const a1 = a / r[0], b1 = b / r[1], c1 = c / r[2], k1 = Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1);
          v = k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1], r[2]);
        } else if (p.k === 2) {
          const a = Math.abs(lx) - r[0] + p.ra, b = Math.abs(ly) - r[1] + p.ra, c = Math.abs(lz) - r[2] + p.ra;
          const ax = a > 0 ? a : 0, bx = b > 0 ? b : 0, cx = c > 0 ? c : 0;
          v = Math.sqrt(ax * ax + bx * bx + cx * cx) + Math.min(Math.max(a, b, c), 0) - p.ra;
        } else {
          const a = lx / r[0], b = ly / r[1], k0 = Math.sqrt(a * a + b * b), a1 = a / r[0], b1 = b / r[1], k1 = Math.sqrt(a1 * a1 + b1 * b1);
          const e = (k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1])) + p.ra, c = Math.abs(lz) - r[2] + p.ra;
          const ex = e > 0 ? e : 0, cx = c > 0 ? c : 0;
          v = Math.sqrt(ex * ex + cx * cx) + Math.min(Math.max(e, c), 0) - p.ra;
        }
      }
      const k = p.blend;
      if (p.carve) {
        const h = k > 0 ? Math.max(k - Math.abs(d + v), 0) / k : 0;
        if (-v > d) w = list[i];
        d = Math.max(d, -v) + h * h * k * 0.25;
      } else {
        const h = k > 0 ? Math.max(k - Math.abs(d - v), 0) / k : 0;
        if (v < d) w = list[i];
        d = Math.min(d, v) - h * h * k * 0.25;
      }
    }
    this.hit = who;
    return best;
  }
}
export interface Opt { mat: number; blend?: number; g?: number; carve?: boolean; tag?: number }

/** What lies near each square of a plane looked along `w` (its two ways u and v): a list of solids to a square. */
class Grid {
  lists: Int32Array[] = [];
  constructor(s: Scene, readonly u: V3, readonly v: V3, readonly u0: number, readonly v0: number, readonly nu: number, readonly nv: number, readonly size: number, margin: number, use: (p: Prim) => boolean) {
    const L: number[][] = Array.from({ length: nu * nv }, () => []);
    s.prims.forEach((p, i) => {
      if (!use(p)) return;
      const au = dot(p.A, u), av = dot(p.A, v), bu = dot(p.B, u), bv = dot(p.B, v), R = p.R + margin + p.blend + size * 0.71;
      const x0 = Math.max(0, Math.floor((Math.min(au, bu) - R - u0) / size)), x1 = Math.min(nu - 1, Math.floor((Math.max(au, bu) + R - u0) / size));
      const y0 = Math.max(0, Math.floor((Math.min(av, bv) - R - v0) / size)), y1 = Math.min(nv - 1, Math.floor((Math.max(av, bv) + R - v0) / size));
      const du = bu - au, dv = bv - av, q = du * du + dv * dv;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const cu = u0 + (x + 0.5) * size - au, cv = v0 + (y + 0.5) * size - av, t = q > 0 ? clamp((cu * du + cv * dv) / q) : 0;
        if (Math.hypot(cu - du * t, cv - dv * t) < R) L[y * nu + x].push(i);
      }
    });
    this.lists = L.map((l) => Int32Array.from(l));
  }
  at(p0: number, p1: number, p2: number): Int32Array {
    const x = Math.floor((p0 * this.u[0] + p1 * this.u[1] + p2 * this.u[2] - this.u0) / this.size), y = Math.floor((p0 * this.v[0] + p1 * this.v[1] + p2 * this.v[2] - this.v0) / this.size);
    return x < 0 || y < 0 || x >= this.nu || y >= this.nv ? NONE : this.lists[y * this.nu + x];
  }
}
const NONE = new Int32Array(0);

export interface View { /** The picture's size, and where the ground's middle (0, 0, 0) lies in it. */ w: number; h: number; ox: number; oy: number }
export interface Look {
  view: View;
  /** How dark the shade is, how strong the sun, the light from the sky over it. */
  shade?: number; key?: number; sky?: number;
  /** How far hollows are felt (tiles). */
  ao?: number;
  /** The mist: how thick at a place (0 to 1), and its colours from the dark to the light. */
  mist?: (x: number, y: number, z: number) => number;
  mistRamp?: readonly RGB[];
  /** What is kept of it (else left clear): given the group (-1: a leaf) and the tag. */
  keep?: (g: number, tag: number) => boolean;
  /** Groups whose shade falling on what is not kept is told (`shade` in the picture). */
  casts?: (g: number) => boolean;
  /** A dark seam where one thing ends in front of another by so much (tiles). */
  seam?: number;
  /** The enemy's one edge of light round what is kept. */
  rim?: RGB;
  /** (none round these groups) */
  noRim?: (g: number) => boolean;
  /** No sun past this: how far a shadow is looked for (tiles). */
  far?: number;
  /** How much of the sun comes through the leaves far over a place (0 to 1). */
  gaps?: (x: number, y: number, z: number) => number;
  /** More light at a place (a lamp, the sky through a gap): added. */
  light?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
}
export interface Picture { w: number; h: number; d: Uint8ClampedArray; /** depth: larger is nearer the eye */ z: Float32Array; shade: Uint8Array; g: Int16Array; /** the tag of each dot */ t?: Int16Array }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

export function render(s: Scene, L: Look): Picture {
  const { w, h, ox, oy } = L.view, N = w * h;
  const Z = new Float32Array(N).fill(-1e9), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N);
  const WHO = new Int32Array(N).fill(-1), MAT = new Int16Array(N).fill(-1), UP = new Float32Array(N), TAG = new Int16Array(N);
  const SZ = 16, S = SZ / T;
  // (the picture's plane: u across, v up, both in tiles)
  const grid = new Grid(s, [1, 0, 0], EU, -ox / T, (oy - h) / T, Math.ceil(w / SZ) + 1, Math.ceil(h / SZ) + 1, S, 0.3, (p) => !s.groups[p.g].ghost);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5 - ox) / T, v = (oy - y - 0.5) / T, tx = Math.floor((u - grid.u0) / S), ty = Math.floor((v - grid.v0) / S);
    const list = grid.lists[ty * grid.nu + tx];
    if (!list || list.length === 0) continue;
    let near = -1e9, far = 1e9;
    for (let i = 0; i < list.length; i++) { const p = s.prims[list[i]]; if (p.carve) continue; const R = p.R + 0.6 + p.blend * 0.3, a = dot(p.A, EO), b = dot(p.B, EO); near = Math.max(near, Math.max(a, b) + R); far = Math.min(far, Math.min(a, b) - R); }
    const bx = u, by = EU[1] * v, bz = EU[2] * v;
    let t = near, ok = false;
    for (let i = 0; i < 160 && t > far; i++) {
      const d = s.dist(list, bx, by + EO[1] * t, bz + EO[2] * t);
      if (d < 0.008) { ok = true; break; }
      t -= Math.max(d * 0.82, 0.008);
    }
    if (!ok) continue;
    const X = bx, Y = by + EO[1] * t, Q = bz + EO[2] * t, j = y * w + x, who = s.hit, e = 0.02;
    const d0 = s.dist(list, X, Y, Q);
    let nx = s.dist(list, X + e, Y, Q) - d0, ny = s.dist(list, X, Y + e, Q) - d0, nz = s.dist(list, X, Y, Q + e) - d0;
    const m = Math.hypot(nx, ny, nz) || 1;
    nx /= m; ny /= m; nz /= m;
    Z[j] = t; NX[j] = nx; NY[j] = ny; NZ[j] = nz; WHO[j] = who; MAT[j] = s.prims[who].mat; TAG[j] = s.prims[who].tag;
  }
  // THE LEAVES over them, and into the sun's own picture (what stands in its way)
  const sun = s.sun, SU = norm(cross([0, 0, 1], sun)), SV = cross(sun, SU);
  const D = s.dots, lu0 = -40, lv0 = -40, LN = 80 * 24, leaf = D.length ? new Float32Array(LN * LN).fill(-1e9) : null;
  for (let i = 0; i < D.length; i += 9) {
    const px = D[i], py = D[i + 1], pz = D[i + 2];
    if (leaf) {
      const a = Math.floor((px * SU[0] + py * SU[1] + pz * SU[2] - lu0) * 24), b = Math.floor((px * SV[0] + py * SV[1] + pz * SV[2] - lv0) * 24);
      if (a >= 0 && b >= 0 && a < LN && b < LN) leaf[b * LN + a] = Math.max(leaf[b * LN + a], px * sun[0] + py * sun[1] + pz * sun[2]);
    }
    // (only its shade: it stands in a picture of its own)
    if (D[i + 6] < 0) continue;
    const x = Math.floor(px * T + ox), y = Math.floor(oy - (py * EU[1] + pz * EU[2]) * T);
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const z = py * EO[1] + pz * EO[2], j = y * w + x;
    if (z <= Z[j]) continue;
    Z[j] = z; NX[j] = D[i + 3]; NY[j] = D[i + 4]; NZ[j] = D[i + 5]; MAT[j] = D[i + 6]; UP[j] = D[i + 7]; TAG[j] = D[i + 8]; WHO[j] = -2;
  }
  // THE LIGHT
  const lit = new Grid(s, SU, SV, -45, -45, 120, 120, 0.75, 0.05, () => true);
  const out = new Uint8ClampedArray(N * 4), shade = new Uint8Array(N), grp = new Int16Array(N).fill(-9);
  const c: Ctx = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, ramp: [], add: 0, k: 1, bump: 0, wet: 0, flat: 0, prim: null, tag: 0, glow: 0 };
  const AO = L.ao ?? 0.6, SHADE = L.shade ?? 0.3, KEY = L.key ?? 0.75, SKY = L.sky ?? 0.34, FAR = L.far ?? 26, HALF = norm(add(sun, EO));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x;
    if (MAT[j] < 0) continue;
    const t = Z[j], u = (x + 0.5 - ox) / T, v = (oy - y - 0.5) / T;
    c.x = u; c.y = EU[1] * v + EO[1] * t; c.z = EU[2] * v + EO[2] * t; c.nx = NX[j]; c.ny = NY[j]; c.nz = NZ[j];
    const who = WHO[j], g = who >= 0 ? s.prims[who].g : -1;
    grp[j] = g;
    const kept = !L.keep || L.keep(g, TAG[j]);
    if (!kept && !L.casts) continue;
    // (the sun: is anything in its way)
    let sunny = 1, by = -1;
    const ndl0 = c.nx * sun[0] + c.ny * sun[1] + c.nz * sun[2];
    if (ndl0 > 0 || who === -2) {
      const ll = lit.at(c.x, c.y, c.z);
      let q = 0.07;
      for (let i = 0; i < 70 && q < FAR && ll.length; i++) {
        const d = s.dist(ll, c.x + sun[0] * q + c.nx * 0.05, c.y + sun[1] * q + c.ny * 0.05, c.z + sun[2] * q + c.nz * 0.05);
        if (d < 0.012) { sunny = 0; by = s.prims[s.hit].g; break; }
        q += Math.max(d * 0.9, 0.03);
      }
      if (sunny && leaf) {
        const a = Math.floor((c.x * SU[0] + c.y * SU[1] + c.z * SU[2] - lu0) * 24), b = Math.floor((c.x * SV[0] + c.y * SV[1] + c.z * SV[2] - lv0) * 24);
        if (a >= 0 && b >= 0 && a < LN && b < LN && leaf[b * LN + a] > c.x * sun[0] + c.y * sun[1] + c.z * sun[2] + 0.16) sunny = 0.12;
      }
    }
    if (!kept) { if (sunny === 0 && L.casts!(by)) shade[j] = 1; continue; }
    if (sunny > 0 && L.gaps) sunny *= L.gaps(c.x, c.y, c.z);
    // (its hollows)
    let ao = 1;
    const list = grid.lists[Math.floor((v - grid.v0) / S) * grid.nu + Math.floor((u - grid.u0) / S)];
    if (list.length) for (let i = 1; i <= 3; i++) {
      const q = (AO * i * i) / 9, d = s.dist(list, c.x + c.nx * q, c.y + c.ny * q, c.z + c.nz * q);
      ao -= clamp((q - d) / q) * (0.42 - 0.07 * i);
    }
    ao = clamp(ao);
    const st = s.stuffs[MAT[j]];
    c.ramp = st.ramp; c.add = UP[j]; c.k = 1; c.bump = 0; c.wet = 0; c.flat = 0; c.glow = 0; c.prim = who >= 0 ? s.prims[who] : null; c.tag = TAG[j];
    if (st.paint) st.paint(c);
    const nl = c.nx * sun[0] + c.ny * sun[1] + c.nz * sun[2];
    const back = who === -2 ? 0.45 * Math.max(0, -nl) : 0;
    let e = SKY * (0.45 + 0.55 * clamp(c.nz * 0.5 + 0.5)) * (0.3 + 0.7 * ao) + KEY * Math.max(0, Math.max(nl, back)) * (SHADE * 0.2 + (1 - SHADE * 0.2) * sunny) * (0.6 + 0.4 * ao);
    if (L.light) e += L.light(c.x, c.y, c.z, c.nx, c.ny, c.nz) * (0.35 + 0.65 * ao);
    e = e * c.k + c.add * (0.35 + 0.65 * ao) + c.bump;
    if (c.wet > 0) { const s1 = Math.max(0, c.nx * HALF[0] + c.ny * HALF[1] + c.nz * HALF[2]); e += c.wet * Math.pow(s1, 22) * (0.25 + 0.75 * sunny); }
    e = Math.max(e, c.glow);
    const R = c.ramp, B = BAYER[(y & 3) * 4 + (x & 3)];
    let k = clamp(e) * (R.length - 0.01);
    const n = Math.max(0, Math.min(R.length - 1, Math.floor(k + B * 0.62)));
    let C = R[n];
    if (L.mist && L.mistRamp) {
      const m = L.mist(c.x, c.y, c.z);
      if (m > 0) { const q = clamp(Math.floor(m * 9 + B * 0.9 + 0.5) / 9), M = L.mistRamp[Math.max(0, Math.min(L.mistRamp.length - 1, Math.floor((0.25 + 0.75 * clamp(e)) * L.mistRamp.length + B)))]; C = [mix(C[0], M[0], q), mix(C[1], M[1], q), mix(C[2], M[2], q)]; }
    }
    out[j * 4] = C[0]; out[j * 4 + 1] = C[1]; out[j * 4 + 2] = C[2]; out[j * 4 + 3] = 255;
  }
  // THE SEAM: a dark dot on the further side of an edge
  const seam = L.seam ?? 0;
  if (seam > 0) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const j = y * w + x;
    if (!out[j * 4 + 3] || WHO[j] === -2) continue;
    const me = s.prims[WHO[j]]?.g;
    let other = false;
    for (const q of [j - 1, j + 1, j - w, j + w]) if (WHO[q] >= 0 && s.prims[WHO[q]].g !== me) other = true;
    const m = Math.max(WHO[j - 1] >= 0 ? Z[j - 1] : -1e9, WHO[j + 1] >= 0 ? Z[j + 1] : -1e9, WHO[j - w] >= 0 ? Z[j - w] : -1e9, WHO[j + w] >= 0 ? Z[j + w] : -1e9);
    if (m - Z[j] > (other ? seam : seam * 4)) for (let i = 0; i < 3; i++) out[j * 4 + i] = [14, 12, 36][i] * 0.6 + out[j * 4 + i] * 0.28;
  }
  if (L.rim) {
    const a = new Uint8Array(N);
    for (let j = 0; j < N; j++) a[j] = out[j * 4 + 3] ? 1 : 0;
    // (only where it ends against the open, not where something stands before it)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const j = y * w + x;
      if (a[j]) continue;
      for (const q of [j - 1, j + 1, j - w, j + w]) if (a[q] && Z[q] > Z[j] + 0.02 && !(L.noRim && L.noRim(grp[q]))) { out[j * 4] = L.rim[0]; out[j * 4 + 1] = L.rim[1]; out[j * 4 + 2] = L.rim[2]; out[j * 4 + 3] = 254; break; }
    }
  }
  return { w, h, d: out, z: Z, shade, g: grp, t: TAG };
}

/** Where a place comes on the picture, and the place on what is painted under a dot of it. */
export const onto = (v: View, p: V3): [number, number] => [p[0] * PXA + v.ox, v.oy + p[1] * PXB - p[2] * PXZ];

// ---- what grows -----------------------------------------------------------------------------------------------------------------------
/** A LEAF from `a` along `way`, `long` and `wide`, hanging by `sag`; `up` its face; `cut` slits it (a torn banana leaf). */
export function leaf(s: Scene, a: V3, way: V3, long: number, wide: number, sag: number, mat: number, o: { up?: V3; cut?: number; light?: number; tag?: number; fold?: number } = {}): void {
  const W = norm(way), up0 = o.up ?? [0, 0, 1], side = norm(cross(W, up0)), nU = Math.max(2, Math.ceil(long * T * 1.25)), light = o.light ?? 0;
  const seed = a[0] * 13.1 + a[1] * 7.7;
  for (let i = 0; i <= nU; i++) {
    const u = i / nU, c: V3 = add(add(a, W, long * u * (1 - 0.18 * sag * u)), [0, 0, -1], long * sag * u * u);
    const T1 = norm(add(W, [0, 0, -1], 2 * sag * u)), n0 = norm(cross(side, T1)), n = n0[2] < 0 ? mul(n0, -1) : n0;
    const prof = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.8) * wide * 0.5, nV = Math.ceil(prof * T * 1.25);
    for (let j = -nV; j <= nV; j++) {
      const v = nV ? j / nV : 0;
      if (o.cut && Math.abs(v) > 0.25 && h3(seed + Math.floor(u * 11 - Math.abs(v) * 1.6), v > 0 ? 3 : 8) < o.cut && ((u * 11 - Math.abs(v) * 1.6) % 1) > 0.62) continue;
      const fold = (o.fold ?? 0.35) * Math.abs(v), q = add(add(c, side, v * prof), n, fold * prof * 0.7);
      const nn = norm(add(n, side, -v * (o.fold ?? 0.35) * 1.4));
      // (its rib light, a dark line beside it, its veins)
      const rib = nV > 1 && j === 0 ? 0.16 : nV > 3 && j === 1 ? -0.07 : 0, vein = nV > 4 && ((u * nU - Math.abs(j) * 0.8) % 5 + 5) % 5 < 1 ? -0.05 : 0;
      s.dot(q, nn, mat, light + rib + vein, o.tag ?? 0);
    }
  }
}
/** A FROND: a rib that arches over and hangs, leaflets down both its sides. */
export function frond(s: Scene, a: V3, way: V3, long: number, sag: number, mat: number, o: { rise?: number; wide?: number; light?: number; tag?: number; gap?: number } = {}): void {
  const W = norm([way[0], way[1], 0]), rise = o.rise ?? 0.5, side = norm(cross(W, [0, 0, 1])), wide = o.wide ?? long * 0.24, n = Math.ceil(long * T);
  const at = (u: number): V3 => [a[0] + W[0] * long * (u - 0.2 * u * u * sag), a[1] + W[1] * long * (u - 0.2 * u * u * sag), a[2] + long * (rise * u - (rise * 0.6 + sag) * u * u)];
  const gap = o.gap ?? 3;
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = at(u);
    s.dot(c, [0, 0.3, 0.95], mat, (o.light ?? 0) + 0.06, o.tag ?? 0);
    if (i % gap) continue;
    const l = wide * Math.pow(Math.sin(Math.PI * clamp(0.1 + u * 0.88)), 0.7), t = norm(sub(at(Math.min(1, u + 0.02)), at(Math.max(0, u - 0.02))));
    for (const k of [-1, 1]) {
      const d = norm(add(add(mul(side, k), t, 0.55), [0, 0, -1], 0.28 + 0.5 * u)), m = Math.ceil(l * T * 1.1), nn = norm(add(cross(d, t)[2] * k > 0 ? cross(d, t) : mul(cross(d, t), -1), [0, 0, 1], 0.6));
      for (let q = 1; q <= m; q++) { const p = add(add(c, d, (l * q) / m), [0, 0, -1], l * 0.22 * (q / m) * (q / m)); s.dot(p, nn[2] < 0 ? mul(nn, -1) : nn, mat, (o.light ?? 0) + (q > m * 0.75 ? 0.07 : 0) + (k > 0 ? -0.04 : 0.03), o.tag ?? 0); }
    }
  }
}
/** SOMETHING HANGING (a vine, a string of moss) from `a`, thinner to its end, leaves or tufts on it. */
export function hang(s: Scene, a: V3, long: number, mat: number, o: { wide?: number; blow?: number; light?: number; leaves?: number; leafMat?: number; tag?: number } = {}): void {
  const n = Math.ceil(long * PXZ * 1.1), sd = a[0] * 9.3 + a[1] * 5.1, w0 = o.wide ?? 0.06;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = (vn(sd, u * 3) - 0.5) * 0.35 * u + (o.blow ?? 0) * u * u, c: V3 = [a[0] + x, a[1], a[2] - long * u];
    const w = w0 * (1 - 0.75 * u) * (0.7 + 0.6 * vn(sd + 9, u * long * 5)), k = Math.floor(w * T);
    for (let j = -k; j <= k; j++) s.dot(add(c, [j / T, 0.02, 0]), norm([j / (k + 1), 0.9, 0.25]), mat, (o.light ?? 0) + (h3(i * 0.6, j, sd) - 0.5) * 0.18, o.tag ?? 0);
    if (o.leaves && h3(i, sd) < o.leaves) { const q = h3(i, sd + 3) * 6.28; leaf(s, c, [Math.cos(q), Math.abs(Math.sin(q)), -0.4], 0.14 + 0.1 * h3(i, sd + 5), 0.1, 0.5, o.leafMat ?? mat, { light: o.light, tag: o.tag }); }
  }
}
/** Tufts of moss or grass: short blades standing out of a place. */
export function tuft(s: Scene, a: V3, n: V3, long: number, mat: number, r: () => number, o: { blades?: number; light?: number; spread?: number; tag?: number } = {}): void {
  for (let i = 0; i < (o.blades ?? 5); i++) {
    const q = r() * 6.28, sp = (o.spread ?? 0.5) * r(), w = norm(add(add(n, [0, 0, 1], 0.5), [Math.cos(q) * sp, Math.sin(q) * sp, 0])), l = long * (0.55 + 0.45 * r()), m = Math.max(1, Math.ceil(l * T)), b = add(a, [Math.cos(q), Math.sin(q), 0], 0.06 * r());
    for (let j = 0; j <= m; j++) { const u = j / m; s.dot(add(add(b, w, l * u), [Math.cos(q), Math.sin(q), -0.6], l * 0.4 * u * u), norm(add(n, [Math.cos(q) * 0.4, Math.sin(q) * 0.4, 0])), mat, (o.light ?? 0) + (u - 0.5) * 0.22, o.tag ?? 0); }
  }
}

/** The places on what has been built, over which things can be strewn: found by looking along `down` from over a place. */
export function drop(s: Scene, x: number, y: number, top: number, bottom: number, use?: (p: Prim) => boolean): { p: V3; n: V3; prim: Prim } | null {
  const list: number[] = [];
  s.prims.forEach((p, i) => {
    if (use && !use(p)) return;
    const dx = p.B[0] - p.A[0], dy = p.B[1] - p.A[1], q = dx * dx + dy * dy, t = q > 0 ? clamp(((x - p.A[0]) * dx + (y - p.A[1]) * dy) / q) : 0;
    if (Math.hypot(x - p.A[0] - dx * t, y - p.A[1] - dy * t) < p.R + 0.3) list.push(i);
  });
  if (!list.length) return null;
  let z = top;
  for (let i = 0; i < 120 && z > bottom; i++) {
    const d = s.dist(list, x, y, z);
    if (d < 0.01) {
      const prim = s.prims[s.hit], e = 0.03, n = norm([s.dist(list, x + e, y, z) - d, s.dist(list, x, y + e, z) - d, s.dist(list, x, y, z + e) - d]);
      return { p: [x, y, z], n, prim };
    }
    z -= Math.max(0.01, d * 0.85);
  }
  return null;
}
