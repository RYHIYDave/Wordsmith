// THE PAINTER UNDER THE RANGER DRAWN LARGE (art/first/ranger.ts): the Warrior's own (art/first_paint.ts on art/warrior-first), taken over whole and
// kept here, so that neither hero waits for the other. Numbers in, dots out; it knows nothing of any hero.
// It has the best of its three elders and none of their ink: the solid of art/solid_anew.ts and art/anew_solid.ts (one light from the upper left, the
// figure's own shadow on itself with a sharp edge, sixteen looks at every dot, each dot of ONE part), the Demon's two lights (art/demon_solid.ts: what burns
// on him lights him), and what a man in steel wants besides:
//   - PLATES ARE ROUND, their steps of light are not: the way a plate faces turns smoothly over it, and the tone is cut from that in clear steps, so
//     that a light on a shoulder has the shape a painter would give it and not that of the net it is made of;
//   - STEEL IS NO CLOTH (`steel`): it has a lit sky over it, a dark land before it and a paler floor under it, and throws all three back;
//   - A WORN EDGE is a line of light where a plate ends toward the light; under it the next plate goes dark in its own colour. No black line anywhere;
//   - DEPTH: what is near the eye is a little lighter, what is far a little darker and colder (`far`);
//   - MARKS (`line`, `dot`): rivets, a slit, a seam: laid dot by dot on the part they belong to, seen only where it is.
// HOW A HERO IS BUILT WITH IT: `new Form()`, a stuff for each thing he is made of, `part(name, stuff)`, then `loft`, `sheet`, `quad`, `ball` ...; `paint(form, cam)`.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot of the picture.
import { Px, rgba } from '../../engine/px';
import { edge } from '../kit';
import { GRID, add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export type RGB = readonly [number, number, number];
export const rgb = (c: string): RGB => rgba(c).slice(0, 3) as unknown as RGB;
export const tones = (...c: string[]): readonly RGB[] => c.map(rgb);
export const mixed = (a: RGB, b: RGB, k: number): RGB => [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number): number => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

/** What a dot tells its stuff. `n`: the way it faces as the eye sees it (right, up the picture, toward the eye). */
export interface Look { nx: number; ny: number; nz: number; /** the light on it, 0 to 1, its own shadow counted in; and how much of it the light reaches */ nl: number; sun: number; /** how deep in a fold or behind something near (0 to 1) */ occ: number; /** where on its piece */ u: number; v: number; p: V3; /** the way its plane faces in the figure's own space */ w: V3; tag: number }
export interface Stuff {
  /** Its tones, darkest first. */
  tones: readonly RGB[];
  /** A number of its tones for how it is lit (0 the darkest). */
  shade: (d: Look) => number;
  /** How many tones lighter it is along an edge turned to the light; and how many darker just under what stands before it. */
  rim?: number;
  under?: number;
  /** It never goes darker than this one, nor lighter than that. */
  least?: number;
  most?: number;
  /** Counts for more than its share of a dot (thin things that must not break up). */
  bold?: number;
  /** A scrap of one tone smaller than so many dots takes the tone beside it (3). */
  whole?: number;
  /** It burns: no light, no shadow, and it throws none. */
  glows?: boolean;
  /** What burning things do to it (1; 0 nothing). */
  takes?: number;
  /** (THE LINE) It burns and yet is his (his feather): it carries the dark line as he does. What burns in the air about him has none. */
  lined?: boolean;
}
/** A line that burns and lights what faces it: `r` how far, `k` how strongly. */
export interface Lamp { a: V3; b: V3; r: number; k: number; hue?: readonly RGB[] }
export interface Lay { open?: boolean; cap?: readonly [boolean, boolean]; /** each piece one plane, no turning of the light over it */ hard?: boolean; /** only round it does the light turn: from ring to ring there is an edge */ ringed?: boolean; tag?: number; back?: Stuff; u?: readonly [number, number] }
type How = { tone?: number; add?: number; rgb?: RGB; wide?: number };
interface Mark { part: number; pts: readonly V3[]; how: How; loose: number }

const V0: V3 = [0, 0, 0];
export const at3 = (c: V3, x: V3, a: number, y: V3 = V0, b = 0, z: V3 = V0, e = 0): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * e, c[1] + x[1] * a + y[1] * b + z[1] * e, c[2] + x[2] * a + y[2] * b + z[2] * e];
/** `v` made square to `w` (a unit). */
export const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
export const mean = (...p: V3[]): V3 => mul(p.reduce((a, b) => add(a, b), V0), 1 / p.length);
/** A closed row of points round `c`: half-lengths `a` along `x` (`a2` the other way), `b` along `y`; `square`: 2 round, more squarer; `f`: each point's own share, by its angle. */
export function ring(c: V3, x: V3, a: number, y: V3, b: number, n: number, o: { square?: number; back?: number; f?: (deg: number) => number; turn?: number } = {}): V3[] {
  const s = o.square ?? 2;
  return Array.from({ length: n }, (_, i) => {
    const deg = (i / n) * 360 + (o.turn ?? 0), t = (deg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t);
    const k = Math.pow(Math.pow(Math.abs(co), s) + Math.pow(Math.abs(si), s), -1 / s) * (o.f ? o.f(((deg % 360) + 360) % 360) : 1);
    return at3(c, x, co * k * (co < 0 ? o.back ?? a : a), y, si * k * b);
  });
}
/** A bump of light over an angle: 1 at `at`, 0 from `wide` degrees off it. */
export const bump = (deg: number, at: number, wide: number): number => { const d = Math.abs(((deg - at + 540) % 360) - 180) / wide; return d < 1 ? (1 - d * d) ** 2 : 0; };

/** A figure being built. */
export class Form {
  readonly stuffs: Stuff[] = [];
  readonly names: string[] = [];
  readonly of: number[] = [];
  /** Each part's own shift of tone (a far leg darker). */
  readonly shift: number[] = [];
  readonly marks: Mark[] = [];
  readonly lamps: Lamp[] = [];
  /** (THE RANGER ADDED: his string) A LINE JUST ONE DOT BROAD, however it lies, seen where nothing is before it: its points and its colour at each. */
  readonly wires: { pts: readonly V3[]; hue: readonly RGB[]; name: string }[] = [];
  // (each piece: three corners, three ways of facing, a place on its part for each, its part, its other side's stuff, its tag)
  readonly P: number[] = [];
  readonly N: number[] = [];
  readonly U: number[] = [];
  readonly part: number[] = [];
  readonly other: number[] = [];
  readonly tag: number[] = [];
  private now = -1;
  private num(s: Stuff): number { let i = this.stuffs.indexOf(s); if (i < 0) i = this.stuffs.push(s) - 1; return i; }
  /** What is laid from here on belongs to this part. One name, one part: no edge is ever drawn inside it. */
  begin(name: string, s: Stuff, shift = 0): number {
    const m = this.num(s);
    let i = this.names.indexOf(name);
    if (i < 0) { i = this.names.push(name) - 1; this.of.push(m); this.shift.push(shift); }
    return (this.now = i);
  }
  named(name: string): number { return this.names.indexOf(name); }
  tri(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3, ua: readonly number[] = [0, 0], ub: readonly number[] = [0, 0], uc: readonly number[] = [0, 0], tag = 0, back = -1): void {
    this.P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.N.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
    this.U.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    this.part.push(this.now); this.other.push(back); this.tag.push(tag);
  }
  flat(pts: readonly V3[], tag = 0, back?: Stuff): void {
    let n: V3 = V0;
    for (let i = 1; i < pts.length - 1; i++) n = add(n, cross(sub(pts[i], pts[0]), sub(pts[i + 1], pts[0])));
    n = norm(n);
    const b = back ? this.num(back) : -1;
    for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], n, n, n, [0, 0], [1, 0], [1, 1], tag, b);
  }
  /** A SKIN over rows of points (rings, unless `open`): the light turns smoothly over it, or not (`hard`, `ringed`). u along the rows, v along one. */
  loft(rows: readonly (readonly V3[])[], o: Lay = {}): void {
    const R = rows.length, C = rows[0].length, cols = o.open ? C - 1 : C, back = o.back ? this.num(o.back) : -1, [u0, u1] = o.u ?? [0, 1];
    const at = (i: number, j: number): V3 => rows[i][o.open ? Math.max(0, Math.min(C - 1, j)) : (j + C) % C];
    const du = (i: number): number => u0 + ((u1 - u0) * i) / (R - 1);
    // (which way the rows turn: a skin that is closed looks outward)
    let turnIn = 1;
    if (!o.open) {
      const c0 = mean(...rows[0]), c1 = mean(...rows[R - 1]);
      let s = 0;
      for (let i = 0; i < R - 1; i++) for (let j = 0; j < C; j += Math.max(1, C >> 2)) { const n = cross(sub(at(i + 1, j), at(i, j)), sub(at(i, j + 1), at(i, j))), mid = lerp3(c0, c1, (i + 0.5) / (R - 1)); s += dot(n, sub(at(i, j), mid)); }
      turnIn = s < 0 ? -1 : 1;
    }
    const face = (i: number, j: number): V3 => mul(norm(cross(sub(at(i + 1, j + 1), at(i, j)), sub(at(i, j + 1), at(i + 1, j))), V0), turnIn);
    const F: V3[][] = Array.from({ length: R - 1 }, (_, i) => Array.from({ length: cols }, (__, j) => face(i, j)));
    const f = (i: number, j: number): V3 => (i < 0 || i >= R - 1 ? V0 : o.open ? (j < 0 || j >= cols ? V0 : F[i][j]) : F[i][(j + C) % C]);
    const corner = (i: number, j: number, ci: number, cj: number): V3 => {
      if (o.hard) return F[i][j];
      // (the corner (ci, cj) of the piece (i, j): the mean of the planes that meet there)
      const rowsOf = o.ringed ? [i] : [ci - 1, ci];
      let n: V3 = V0;
      for (const a of rowsOf) for (const b of [cj - 1, cj]) n = add(n, f(a, b));
      return norm(n, F[i][j]);
    };
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < cols; j++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const na = corner(i, j, i, j), nb = corner(i, j, i + 1, j), nc = corner(i, j, i + 1, j + 1), nd = corner(i, j, i, j + 1);
      const ua = [du(i), j / cols], ub = [du(i + 1), j / cols], uc = [du(i + 1), (j + 1) / cols], ud = [du(i), (j + 1) / cols];
      this.tri(a, b, c, na, nb, nc, ua, ub, uc, o.tag ?? 0, back);
      this.tri(a, c, d, na, nc, nd, ua, uc, ud, o.tag ?? 0, back);
    }
    for (const [on, ri, w] of [[o.cap?.[0], 0, -1], [o.cap?.[1], R - 1, 1]] as const) {
      if (!on) continue;
      const r = rows[ri], c = mean(...r), out = norm(sub(c, mean(...rows[ri ? R - 2 : 1])), [0, 0, w]);
      for (let j = 0; j < C; j++) this.tri(c, r[j], r[(j + 1) % C], out, out, out, [du(ri), 0], [du(ri), 0], [du(ri), 0], o.tag ?? 0);
    }
  }
  /** A round body: half-lengths `x`, `y`, `z` (each a way and a length). */
  ball(c: V3, x: V3, y: V3, z: V3, nu = 7, nv = 12, tag = 0): void {
    const rows: V3[][] = [];
    for (let i = 0; i <= nu; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / nu, r = Math.max(0.02, Math.cos(a));
      rows.push(Array.from({ length: nv }, (_, j) => { const b = (j / nv) * Math.PI * 2; return at3(c, z, Math.sin(a), x, Math.cos(b) * r, y, Math.sin(b) * r); }));
    }
    this.loft(rows, { tag });
  }
  /** A tube along points, `r` thick at each (its two half-lengths, the first toward `ref`). */
  tube(ps: readonly V3[], r: readonly (number | readonly [number, number])[], ref: V3, n = 8, o: Lay = {}): void {
    this.loft(ps.map((p, i) => {
      const t = norm(sub(ps[Math.min(ps.length - 1, i + 1)], ps[Math.max(0, i - 1)])), x = sq(ref, t, sq([0.3, 0.9, 0.2], t)), y = cross(t, x), k = r[i], a = typeof k === 'number' ? k : k[0], b = typeof k === 'number' ? k : k[1];
      return ring(p, x, a, y, b, n);
    }), { cap: [true, true], ...o });
  }
  /** Marks: dots along a line on the part `name`, seen where that part is; a dot. */
  line(name: string, pts: readonly V3[], how: How, loose = 1.5): void { const part = this.named(name); if (part >= 0) this.marks.push({ part, pts, how, loose }); }
  dot(name: string, p: V3, how: How, loose = 1.5): void { this.line(name, [p], how, loose); }
}

/** Where he is seen from: turned `spin` degrees to his left on the floor, the floor point under him at (`ax`, `ay`) of the picture. */
export interface Cam { spin: number; ax: number; ay: number; w: number; h: number; right: V3; up: V3; eye: V3; at: (p: V3) => readonly [number, number]; near: (p: V3) => number }
/** A length square to the eye is so many dots. */
export const SQUARE = 2 / Math.sqrt(3);
export function camera(spin: number, ax: number, ay: number, w: number, h: number): Cam {
  const a = (spin * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  // (as art/skeleton.ts project sees `front`, him turned first)
  const right: V3 = [(c + s) * Math.SQRT1_2, (c - s) * Math.SQRT1_2, 0], tow: V3 = [(c - s) * Math.SQRT1_2, (-s - c) * Math.SQRT1_2, 0];
  const eye: V3 = [tow[0] * Math.sqrt(0.75), tow[1] * Math.sqrt(0.75), 0.5], up: V3 = [-tow[0] * 0.5, -tow[1] * 0.5, Math.sqrt(0.75)];
  return { spin, ax, ay, w, h, right, up, eye, at: (p) => [ax + SQUARE * dot(p, right), ay - SQUARE * dot(p, up)], near: (p) => dot(p, eye) };
}
void GRID;

/** THE LIGHT, by the picture: to its left, up it, toward the eye. */
export const SUN: V3 = norm([-0.56, 0.58, 0.62]);

const S = 4;
export interface Painted { px: Px; /** how near the eye each dot is, the part it is of (-1 none), its tone */ z: Float32Array; part: Int32Array; tone: Int8Array; names: readonly string[] }
export interface PaintOpts { rim?: string | null; /** the whole of him as one body: lighter toward the light, darker away, round `c`, `r` dots big, by `k` tones */ form?: { c: V3; r: number; k: number }; /** what is further than `c` by `r` is a tone darker */ depth?: { c: V3; r: number; k: number }; sun?: V3; /** (THE RANGER ADDED) of the parts so named, a scrap that hangs on nothing is taken away */ tidy?: RegExp; /** of the parts so named, a few dots that come through what lies over them (an arrow's end through his cloak) are given to that; however many they are, if none of `rooted` (his quiver) is seen with them */ under?: RegExp; rooted?: RegExp;
  /** THE LINE OF ALL TWELVE HEROES (the owner's pick of 26 December 2026, shown them all both ways: “Yeah A for the lining”): one dot of this colour where he ends on the side away from the light, inside the friend's
   * edge, and where one part of him ends before another, as art/anew_solid.ts lays it on the live heroes: on the farther one, one dot, never two, none inside one part. `whole`: which parts are one thing (a hand, a
   * hat) and share one line. None: no line. */
  line?: { hue: RGB; whole: (name: string) => string } }

/** HIM, PAINTED. */
export function paint(f: Form, cam: Cam, o: PaintOpts = {}): Painted {
  const { w: W, h: H } = cam, N = W * H, n = f.part.length, L = o.sun ?? SUN;
  const out = new Px(W, H), zOut = new Float32Array(N).fill(-Infinity), partOut = new Int32Array(N).fill(-1), toneOut = new Int8Array(N).fill(-1);
  const done: Painted = { px: out, z: zOut, part: partOut, tone: toneOut, names: f.names };
  if (!n) return done;
  // --- every corner as the eye has it: across, up, near (lengths)
  const X = new Float32Array(n * 3), Y = new Float32Array(n * 3), Z = new Float32Array(n * 3);
  let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  const { right: R, up: Up, eye: E } = cam, P = f.P;
  for (let i = 0; i < n * 3; i++) {
    const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2];
    const x = a * R[0] + b * R[1] + c * R[2], y = a * Up[0] + b * Up[1] + c * Up[2];
    X[i] = x; Y[i] = y; Z[i] = a * E[0] + b * E[1] + c * E[2];
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const ox = Math.max(1, Math.floor(cam.ax + bx0 * SQUARE) - 1), oy = Math.max(1, Math.floor(cam.ay - by1 * SQUARE) - 1);
  const w = Math.min(W - 1, Math.ceil(cam.ax + bx1 * SQUARE) + 2) - ox, h = Math.min(H - 1, Math.ceil(cam.ay - by0 * SQUARE) + 2) - oy;
  if (w <= 0 || h <= 0) return done;
  const raster = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, RW: number, RH: number, each: (k: number, u: number, v: number) => void): void => {
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-7) return;
    const xa = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), xb = Math.min(RW - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yb = Math.min(RH - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy, u = ((by - cy) * px + (cx - bx) * py) / den, v = ((cy - ay) * px + (ax - cx) * py) / den;
      if (u < -1e-5 || v < -1e-5 || u + v > 1 + 1e-5) continue;
      each(y * RW + x, u, v);
    }
  };
  // --- what the light sees
  const lx = norm(cross([0, 1, 0], L)), ly = cross(L, lx), LG = 3;
  const LU = new Float32Array(n * 3), LV = new Float32Array(n * 3), LD = new Float32Array(n * 3);
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (let i = 0; i < n * 3; i++) {
    LU[i] = X[i] * lx[0] + Y[i] * lx[1] + Z[i] * lx[2]; LV[i] = X[i] * ly[0] + Y[i] * ly[1] + Z[i] * ly[2]; LD[i] = X[i] * L[0] + Y[i] * L[1] + Z[i] * L[2];
    if (LU[i] < u0) u0 = LU[i]; if (LU[i] > u1) u1 = LU[i]; if (LV[i] < v0) v0 = LV[i]; if (LV[i] > v1) v1 = LV[i];
  }
  const SW = Math.ceil((u1 - u0) * LG) + 6, SH = Math.ceil((v1 - v0) * LG) + 6, sz = new Float32Array(SW * SH).fill(-1e9);
  const glow = f.of.map((m) => !!f.stuffs[m].glows);
  for (let t = 0; t < n; t++) {
    if (glow[f.part[t]]) continue;
    const a = t * 3, b = a + 1, c = a + 2;
    raster((LU[a] - u0) * LG + 3, (LV[a] - v0) * LG + 3, (LU[b] - u0) * LG + 3, (LV[b] - v0) * LG + 3, (LU[c] - u0) * LG + 3, (LV[c] - v0) * LG + 3, SW, SH, (k, u, v) => {
      const d = u * LD[a] + v * LD[b] + (1 - u - v) * LD[c];
      if (d > sz[k]) sz[k] = d;
    });
  }
  const shaded = (x: number, y: number, z: number, bias: number): boolean => {
    const i = Math.floor((x * lx[0] + y * lx[1] + z * lx[2] - u0) * LG + 3), j = Math.floor((x * ly[0] + y * ly[1] + z * ly[2] - v0) * LG + 3);
    return i >= 0 && j >= 0 && i < SW && j < SH && sz[j * SW + i] > x * L[0] + y * L[1] + z * L[2] + bias;
  };
  // --- what the eye sees, sixteen places a dot
  const FW = w * S, FH = h * S, fz = new Float32Array(FW * FH).fill(-1e9), ft = new Int32Array(FW * FH).fill(-1), fu = new Float32Array(FW * FH), fv = new Float32Array(FW * FH);
  const sx = (x: number): number => (cam.ax + x * SQUARE - ox) * S, sy = (y: number): number => (cam.ay - y * SQUARE - oy) * S;
  for (let t = 0; t < n; t++) {
    const a = t * 3, b = a + 1, c = a + 2;
    raster(sx(X[a]), sy(Y[a]), sx(X[b]), sy(Y[b]), sx(X[c]), sy(Y[c]), FW, FH, (k, u, v) => {
      const z = u * Z[a] + v * Z[b] + (1 - u - v) * Z[c];
      if (z > fz[k]) { fz[k] = z; ft[k] = t; fu[k] = u; fv[k] = v; }
    });
  }
  // --- each dot: whose it is, and the mean of what is seen of that there
  const M = w * h, part = new Int32Array(M).fill(-1), stuff = new Int16Array(M).fill(-1), z1 = new Float32Array(M).fill(-1e9), looks: (Look | null)[] = new Array(M).fill(null);
  const votes = new Map<number, number>(), NN = f.N, UU = f.U;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    votes.clear();
    let full = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const t = ft[(y * S + j) * FW + x * S + i];
      if (t < 0) continue;
      const p = f.part[t], b = f.stuffs[f.of[p]].bold ?? 1;
      full += b;
      votes.set(p, (votes.get(p) ?? 0) + b);
    }
    if (full < 7.5) continue;
    let best = -1, most = 0;
    for (const [p, c] of votes) if (c > most) { most = c; best = p; }
    let nx = 0, ny = 0, nz = 0, w0 = 0, w1 = 0, w2 = 0, sun = 0, zz = 0, c = 0, mid = -1, off = 1e9, backs = 0, bm = -1;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = (y * S + j) * FW + x * S + i, t = ft[q];
      if (t < 0 || f.part[t] !== best) continue;
      const u = fu[q], v = fv[q], k = 1 - u - v, a = t * 9;
      let a0 = NN[a] * u + NN[a + 3] * v + NN[a + 6] * k, a1 = NN[a + 1] * u + NN[a + 4] * v + NN[a + 7] * k, a2 = NN[a + 2] * u + NN[a + 5] * v + NN[a + 8] * k;
      // (a sheet has two sides: the one that looks at the eye)
      const P0 = t * 9, e1x = P[P0 + 3] - P[P0], e1y = P[P0 + 4] - P[P0 + 1], e1z = P[P0 + 5] - P[P0 + 2], e2x = P[P0 + 6] - P[P0], e2y = P[P0 + 7] - P[P0 + 1], e2z = P[P0 + 8] - P[P0 + 2];
      let gx = e1y * e2z - e1z * e2y, gy = e1z * e2x - e1x * e2z, gz = e1x * e2y - e1y * e2x;
      if (gx * a0 + gy * a1 + gz * a2 < 0) { gx = -gx; gy = -gy; gz = -gz; }
      if (gx * E[0] + gy * E[1] + gz * E[2] < 0) { a0 = -a0; a1 = -a1; a2 = -a2; if (f.other[t] >= 0) { backs++; bm = f.other[t]; } }
      const vx = a0 * R[0] + a1 * R[1] + a2 * R[2], vy = a0 * Up[0] + a1 * Up[1] + a2 * Up[2], vz = a0 * E[0] + a1 * E[1] + a2 * E[2];
      nx += vx; ny += vy; nz += vz; w0 += a0; w1 += a1; w2 += a2;
      const X0 = (ox + (x * S + i + 0.5) / S - cam.ax) / SQUARE, Y0 = (cam.ay - oy - (y * S + j + 0.5) / S) / SQUARE, nl = vx * L[0] + vy * L[1] + vz * L[2];
      if (nl > 0 && !shaded(X0 + vx * 0.5, Y0 + vy * 0.5, fz[q] + vz * 0.5, 0.35 + 0.8 * (1 - nl))) sun++;
      zz += fz[q]; c++;
      const d = Math.abs(i - 1.5) + Math.abs(j - 1.5);
      if (d < off) { off = d; mid = q; }
    }
    const k = y * w + x, l = Math.hypot(nx, ny, nz) || 1, t = ft[mid], u = fu[mid], v = fv[mid], r = 1 - u - v, a = t * 9, b = t * 6, lw = Math.hypot(w0, w1, w2) || 1;
    nx /= l; ny /= l; nz /= l;
    part[k] = best; stuff[k] = backs * 2 > c ? bm : f.of[best]; z1[k] = zz / c;
    looks[k] = { nx, ny, nz, nl: Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sun: sun / c, occ: 0, u: UU[b] * u + UU[b + 2] * v + UU[b + 4] * r, v: UU[b + 1] * u + UU[b + 3] * v + UU[b + 5] * r,
      p: [P[a] * u + P[a + 3] * v + P[a + 6] * r, P[a + 1] * u + P[a + 4] * v + P[a + 7] * r, P[a + 2] * u + P[a + 5] * v + P[a + 8] * r], w: [w0 / lw, w1 / lw, w2 / lw], tag: f.tag[t] };
  }
  if (o.tidy) {
    const seen = new Uint8Array(M);
    for (let k0 = 0; k0 < M; k0++) {
      if (part[k0] < 0 || seen[k0]) continue;
      const g = [k0]; seen[k0] = 1; let all = true;
      for (let i = 0; i < g.length; i++) { const k = g[i], x = k % w, y = (k - x) / w; if (!o.tidy.test(f.names[part[k]])) all = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X2 = x + a, Y2 = y + b, j = Y2 * w + X2; if (X2 < 0 || Y2 < 0 || X2 >= w || Y2 >= h || seen[j] || part[j] < 0) continue; seen[j] = 1; g.push(j); } }
      if (all && g.length < 60) for (const k of g) part[k] = -1;
    }
  }
  if (o.under) {
    const seen = new Uint8Array(M), hid = (k: number): boolean => part[k] >= 0 && (o.under as RegExp).test(f.names[part[k]]);
    for (let k0 = 0; k0 < M; k0++) {
      if (seen[k0] || !hid(k0)) continue;
      const g = [k0], about = new Map<number, number>(); let open = false; seen[k0] = 1;
      for (let i = 0; i < g.length; i++) for (const d of [-1, 1, -w, w]) { const j = g[i] + d; if (j < 0 || j >= M || part[j] < 0) { open = true; continue; } if (hid(j)) { if (!seen[j]) { seen[j] = 1; g.push(j); } } else about.set(part[j], (about.get(part[j]) ?? 0) + 1); }
      // (only what one part has all round it)
      if (open || about.size !== 1 || g.length > (o.rooted && !g.some((k) => (o.rooted as RegExp).test(f.names[part[k]])) ? 140 : 14)) continue;
      for (let i = g.length - 1; i >= 0; i--) for (const d of [-1, 1, -w, w]) { let j = g[i] + d; while (j >= 0 && j < M && hid(j)) j += d; if (j >= 0 && j < M && part[j] >= 0) { part[g[i]] = part[j]; stuff[g[i]] = stuff[j]; looks[g[i]] = looks[j]; z1[g[i]] = z1[j]; break; } }
    }
  }
  // --- its tone
  const tone = new Int8Array(M).fill(-1), fixed = new Uint8Array(M), heart = o.form ? cam.at(o.form.c) : [0, 0], deepAt = o.depth ? cam.near(o.depth.c) : 0;
  const lit2 = Math.hypot(L[0], L[1]) || 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, p = part[k];
    if (p < 0) continue;
    const s = f.stuffs[stuff[k]], d = looks[k] as Look, top = s.tones.length - 1;
    if (s.glows) { tone[k] = clamp(Math.round(s.shade(d)), 0, top); fixed[k] = 1; continue; }
    let occ = 0;
    for (let i = 0; i < 12; i++) {
      const an = i * 0.5236, rr = i % 2 ? 2.2 : 4.4, xx = x + Math.round(Math.cos(an) * rr), yy = y + Math.round(Math.sin(an) * rr);
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || part[yy * w + xx] < 0) continue;
      const dz = z1[yy * w + xx] - z1[k];
      if (dz > 1 && dz < 12) occ += 1 / 12;
    }
    d.occ = occ;
    let v = s.shade(d) + f.shift[p];
    if (o.form) v += o.form.k * clamp((-(x + ox - heart[0]) * -L[0] - (y + oy - heart[1]) * L[1]) / lit2 / o.form.r, -1, 1);
    if (o.depth) v += o.depth.k * clamp((z1[k] - deepAt) / o.depth.r, -1, 1);
    // (where it ends toward the light, a line of light; under what stands before it, its own dark)
    let rim = 0, under = 0;
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]] as const) {
      const xx = x + dx, yy = y + dy, j = xx < 0 || yy < 0 || xx >= w || yy >= h ? -1 : yy * w + xx, toward = dx + dy < 0;
      if (j < 0 || part[j] < 0) { if (toward) rim = Math.max(rim, 1); continue; }
      const dz = z1[j] - z1[k];
      if (part[j] === p && stuff[j] === stuff[k]) { if (dz > 2.6) under = Math.max(under, 0.6); else if (dz < -2.6 && toward) rim = Math.max(rim, 1); continue; }
      if (toward && dz < -0.5) rim = Math.max(rim, 1);
      if (dz > 0.35 && !f.stuffs[stuff[j]].glows) under = Math.max(under, toward ? 1 : 0.7);
    }
    if (rim && !under) { const e = s.rim ?? 0; if (e) v += e * (d.sun > 0.3 || d.ny > 0.2 ? 1 : 0.5); }
    v -= under * (s.under ?? 1);
    tone[k] = clamp(Math.round(v), s.least ?? 0, Math.min(top, s.most ?? top));
  }
  // --- no crumbs: a scrap of a tone too small takes the tone it touches most
  for (let pass = 0; pass < 3; pass++) {
    const seen = new Uint8Array(M), small: number[][] = [], big = new Map<number, number>();
    const own: number[][] = [];
    for (let k0 = 0; k0 < M; k0++) {
      if (seen[k0] || part[k0] < 0 || fixed[k0]) continue;
      const g = [k0];
      seen[k0] = 1;
      for (let i = 0; i < g.length; i++) {
        const k = g[i], x = k % w;
        for (const j of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
          if (j < 0 || j >= M || seen[j] || fixed[j] || part[j] !== part[k0] || stuff[j] !== stuff[k0] || tone[j] !== tone[k0]) continue;
          seen[j] = 1; g.push(j);
        }
      }
      big.set(part[k0], Math.max(big.get(part[k0]) ?? 0, g.length));
      own.push(g);
    }
    for (const g of own) if (g.length < (f.stuffs[stuff[g[0]]].whole ?? 3) && g.length < (big.get(part[g[0]]) ?? 0)) small.push(g);
    if (!small.length) break;
    small.sort((a, b) => a.length - b.length);
    for (const g of small) {
      const mine = new Set(g), about = new Map<number, number>();
      for (const k of g) { const x = k % w; for (const j of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (j >= 0 && j < M && !mine.has(j) && !fixed[j] && part[j] === part[k] && stuff[j] === stuff[k]) about.set(tone[j], (about.get(tone[j]) ?? 0) + 1); }
      let to = -1, most = 0;
      for (const [t, c] of about) if (c > most || (c === most && Math.abs(t - tone[g[0]]) < Math.abs(to - tone[g[0]]))) { most = c; to = t; }
      if (to >= 0) for (const k of g) tone[k] = to;
    }
  }
  // --- where one part ends before another: on the farther one
  const ink = new Uint8Array(M), has = (k: number): boolean => { const q = f.stuffs[stuff[k]]; return !q.glows || !!q.lined; };
  if (o.line) {
    const of = f.names.map(o.line.whole), dep = new Float32Array(M), area = new Map<string, number>();
    for (let k = 0; k < M; k++) if (part[k] >= 0) area.set(of[part[k]], (area.get(of[part[k]]) ?? 0) + 1);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x;
      // (what is only a few dots of him keeps them)
      if (part[k] < 0 || !has(k) || (area.get(of[part[k]]) as number) < 14 || (f.stuffs[stuff[k]].bold ?? 1) > 2) continue;
      for (const j of [k - 1, k + 1, k - w, k + w]) if (part[j] >= 0 && of[part[j]] !== of[part[k]] && has(j)) dep[k] = Math.max(dep[k], z1[j] - z1[k]);
      if (dep[k] > 0.8) ink[k] = 1;
    }
    // (never two: of four dots in a square the one that lies least deep goes, him outside counted in where the line runs round him)
    const round = (k: number): boolean => part[k] < 0 && ((part[k - 1] >= 0 && has(k - 1)) || (k >= w && part[k - w] >= 0 && has(k - w)));
    for (let y = 1; y < h - 2; y++) for (let x = 1; x < w - 2; x++) {
      const q = [y * w + x, y * w + x + 1, (y + 1) * w + x, (y + 1) * w + x + 1];
      if (!q.every((k) => ink[k] || round(k))) continue;
      const own = q.filter((k) => ink[k]); if (own.length) ink[own.reduce((a, b) => (dep[a] <= dep[b] ? a : b))] = 0;
    }
    // (a scrap of a line is none)
    const seen = new Uint8Array(M);
    for (let k0 = 0; k0 < M; k0++) {
      if (!ink[k0] || seen[k0]) continue;
      const g = [k0]; seen[k0] = 1;
      for (let i = 0; i < g.length; i++) for (const d of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) { const j = g[i] + d; if (j >= 0 && j < M && ink[j] && !seen[j]) { seen[j] = 1; g.push(j); } }
      if (g.length < 4) for (const k of g) ink[k] = 0;
    }
  }
  // --- the marks
  const col = new Map<number, RGB>();
  for (const m of f.marks) {
    const at = (p: V3): readonly [number, number, number] => { const [x, y] = cam.at(p); return [x - ox, y - oy, cam.near(p)]; };
    const put = (x: number, y: number, z: number): void => {
      const xx = Math.floor(x), yy = Math.floor(y), k = yy * w + xx;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || part[k] !== m.part || Math.abs(z1[k] - z) > m.loose) return;
      if (m.how.rgb) { col.set(k, m.how.rgb); return; }
      const top = f.stuffs[stuff[k]].tones.length - 1;
      tone[k] = clamp(m.how.tone ?? tone[k] + (m.how.add ?? 0), 0, top);
    };
    const pts = m.pts.map(at);
    if (pts.length === 1) { const g = m.how.wide ?? 1; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) put(pts[0][0] + i - (g - 1) / 2, pts[0][1] + j - (g - 1) / 2, pts[0][2]); }
    const laid = new Set<number>();
    for (let i = 1; i < pts.length; i++) {
      const [a0, a1, a2] = pts[i - 1], [b0, b1, b2] = pts[i], steps = Math.max(1, Math.ceil(Math.max(Math.abs(b0 - a0), Math.abs(b1 - a1))));
      for (let q = 0; q <= steps; q++) {
        const t = q / steps, x = a0 + (b0 - a0) * t, y = a1 + (b1 - a1) * t, key = Math.floor(y) * 4096 + Math.floor(x);
        if (laid.has(key)) continue;
        laid.add(key);
        put(x, y, a2 + (b2 - a2) * t);
      }
    }
  }
  // --- its colour, and what burns on the planes that face it
  const d8 = out.d;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (part[k] < 0) continue;
    const s = f.stuffs[stuff[k]], d = looks[k] as Look;
    let c = ink[k] && o.line ? o.line.hue : col.get(k) ?? s.tones[tone[k]];
    if (!s.glows && !ink[k] && (s.takes ?? 1) > 0 && f.lamps.length && !col.has(k)) for (const l of f.lamps) {
      const ab = sub(l.b, l.a), t = clamp(dot(sub(d.p, l.a), ab) / (dot(ab, ab) || 1)), to = sub(add(l.a, mul(ab, t)), d.p), far = len(to);
      if (far > l.r * 2.5) continue;
      const e = ((s.takes ?? 1) * l.k * (0.25 + 0.75 * Math.max(0, dot(d.w, to) / (far || 1)))) / (1 + (far / l.r) ** 2), hue = l.hue ?? GLOW, i = Math.round((tone[k] / (s.tones.length - 1)) * (hue.length - 1));
      if (e > 0.5) c = mixed(c, hue[Math.min(hue.length - 1, i + 1)], 0.75); else if (e > 0.26) c = mixed(c, hue[i], 0.5);
    }
    const i = (y + oy) * W + x + ox;
    zOut[i] = z1[k]; partOut[i] = part[k]; toneOut[i] = tone[k];
    d8[i * 4] = c[0]; d8[i * 4 + 1] = c[1]; d8[i * 4 + 2] = c[2]; d8[i * 4 + 3] = 255;
  }
  if (o.line) {
    const at: number[] = [], him = (i: number): boolean => { const q = partOut[i]; if (q < 0) return false; const st = f.stuffs[f.of[q]]; return !st.glows || !!st.lined; };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (partOut[i] < 0 && (him(i - 1) || him(i - W))) at.push(i); }
    for (const i of at) { d8[i * 4] = o.line.hue[0]; d8[i * 4 + 1] = o.line.hue[1]; d8[i * 4 + 2] = o.line.hue[2]; d8[i * 4 + 3] = 255; }
  }
  for (const r of f.wires) {
    const at = r.pts.map((p) => { const [x, y] = cam.at(p); return [x, y, cam.near(p)] as const; }), last = at.length - 1, id = f.names.indexOf(r.name);
    for (let i = 0; i < last; i++) {
      const [a0, a1, a2] = at[i], [b0, b1, b2] = at[i + 1], steps = Math.max(1, Math.round(Math.max(Math.abs(b0 - a0), Math.abs(b1 - a1))));
      for (let q = 0; q <= steps; q++) {
        const t = q / steps, x = Math.floor(a0 + (b0 - a0) * t), y = Math.floor(a1 + (b1 - a1) * t), z = a2 + (b2 - a2) * t, k = y * W + x;
        if (x < 0 || y < 0 || x >= W || y >= H || (partOut[k] >= 0 && zOut[k] > z + 0.6)) continue;
        const c = mixed(r.hue[i], r.hue[i + 1], Math.round(t * 3) / 3);
        zOut[k] = z; partOut[k] = id; toneOut[k] = 0;
        d8[k * 4] = c[0]; d8[k * 4 + 1] = c[1]; d8[k * 4 + 2] = c[2]; d8[k * 4 + 3] = 255;
      }
    }
  }
  if (o.rim) edge(out, o.rim);
  return done;
}
/** The friend's light on a thing, by how light the thing is. */
export const GLOW = tones('#0b3a5c', '#0f6f8e', '#1fb0c6', '#5ce6ea', '#c8fffa');
export { add, cross, dot, len, lerp3, mul, norm, sub };
export type { V3 };
