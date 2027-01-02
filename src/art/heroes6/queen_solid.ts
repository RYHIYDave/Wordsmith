// THE PAINTER UNDER THE THREE NEW QUEENS (heroes6/queen_dragon.ts, queen_raven.ts, queen_carried.ts): a figure as a heap of three-cornered pieces,
// painted as the game's best figures are (art/demon_solid.ts, art/anew_solid.ts), with what those two taught:
//   - ONE LIGHT from the upper left of the picture, her own sharp shadow on herself;
//   - THE SKY: how much of it each place sees (looked up from forty ways), so that folds, the inside of a cloak and what lies under a chin go dark by themselves;
//   - each stuff has its own tones, dark to light, the colour turning as it darkens; a dot has one tone, no blur;
//   - THE THIN DARK LINE OF ALL HEROES (`INK`, one dot, as art/anew_solid.ts lays it): under her and to her right where she ends, and where one part ends before another, on the farther of the two; none along a
//     fold; what belongs together is one part (`Clay.kin`: a wing, all her plumage, a scythe with its blade); none on what flies from a blow (`Clay.bare`, `Stamp.loose`);
//   - within a part forms part by light and shade: the farther one goes a tone or two down in its OWN colour;
//   - HER OWN COLD LIGHT FROM BELOW, as the Demon has his fire (art/demon_solid.ts): on every plane that looks down at it, in four steps with edges, the stronger the nearer the floor;
//   - no crumbs: a scrap of a tone smaller than its stuff allows goes to what is round it;
//   - round the whole of her one dot of the friend's light, as round every hero.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; one up is one dot of the picture.
import { Px, rgba } from '../../engine/px';
import { edge } from '../kit';
import { FRIEND_RIM } from '../hero3_knight';
import { viewOf } from '../skin';
import type { PaintView } from '../skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export type { V3 };
export { add, cross, dot, len, lerp3, mul, norm, sub };
export type RGB = readonly [number, number, number];
export const ramp = (...c: string[]): RGB[] => c.map((h) => rgba(h).slice(0, 3) as unknown as RGB);
export const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** `a` along x from `c`, `b` along y, `e` along z. */
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => [c[0] + x[0] * a + (y ? y[0] * b : 0) + (z ? z[0] * e : 0), c[1] + x[1] * a + (y ? y[1] * b : 0) + (z ? z[1] * e : 0), c[2] + x[2] * a + (y ? y[2] * b : 0) + (z ? z[2] * e : 0)];
/** `v` turned `deg` round the unit `k`. */
export function turn(v: V3, k: V3, deg: number): V3 {
  const a = deg * D, c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v);
  return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
}
/** A number of its own for each pair (0 to 1), always the same. */
export const rnd = (a: number, b = 0): number => { const x = Math.sin(a * 127.1 + b * 311.7 + 13.37) * 43758.5453; return x - Math.floor(x); };

// ---- lines -----------------------------------------------------------------------------------------------------------------------------------
/** A smooth line through points (centripetal, so that it never loops at a short step), `n` steps between two of them. */
export function curve(p: readonly V3[], n = 6): V3[] {
  if (p.length < 3) { const o: V3[] = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) o.push(lerp3(p[i], p[i + 1], k / n)); o.push(p[p.length - 1]); return o; }
  const out: V3[] = [], L = p.length - 1, P = (i: number): V3 => (i < 0 ? sub(mul(p[0], 2), p[1]) : i > L ? sub(mul(p[L], 2), p[L - 1]) : p[i]);
  for (let i = 0; i < L; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], st = (u: V3, v: V3): number => Math.max(1e-4, Math.sqrt(len(sub(u, v))));
    const t1 = st(a, b), t2 = t1 + st(b, c), t3 = t2 + st(c, d), mix2 = (u: V3, v: V3, x0: number, x1: number, t: number): V3 => lerp3(u, v, (t - x0) / (x1 - x0));
    for (let k = 0; k < n; k++) {
      const t = t1 + ((t2 - t1) * k) / n, A1 = mix2(a, b, 0, t1, t), A2 = mix2(b, c, t1, t2, t), A3 = mix2(c, d, t2, t3, t);
      out.push(mix2(mix2(A1, A2, 0, t2, t), mix2(A2, A3, t1, t3, t), t1, t2, t));
    }
  }
  out.push(p[L]);
  return out;
}
/** The same line in `n` equal steps along its length. */
export function even(p: readonly V3[], n: number): V3[] {
  const q = curve(p, 12), l = [0];
  for (let i = 1; i < q.length; i++) l.push(l[i - 1] + len(sub(q[i], q[i - 1])));
  const all = l[l.length - 1], out: V3[] = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const at = (all * i) / n;
    while (j < q.length - 2 && l[j + 1] < at) j++;
    out.push(lerp3(q[j], q[j + 1], clamp((at - l[j]) / Math.max(1e-6, l[j + 1] - l[j]))));
  }
  return out;
}
/** A list of numbers read smoothly at 0 to 1. */
export function read(v: readonly number[], t: number): number {
  if (v.length === 1) return v[0];
  const x = clamp(t) * (v.length - 1), i = Math.min(v.length - 2, Math.floor(x)), f = x - i, a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], d = v[Math.min(v.length - 1, i + 2)];
  const m0 = (c - a) / 2, m1 = (d - b) / 2, f2 = f * f, f3 = f2 * f;
  return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c + (f3 - f2) * m1;
}

// ---- what she is made of ---------------------------------------------------------------------------------------------------------------------
/** What a stuff's own painter is told of a dot. */
export interface Dot { v: number; u: number; w: number; p: V3; n: V3; tag: number; x: number; y: number; lit: number; sky: number }
export interface Stuff {
  /** Its tones, dark to light. */
  ramp: readonly RGB[];
  /** What the light is worth on it: tone = (lift + light * gain) of all its tones. */
  gain?: number; lift?: number;
  /** The sun's share and the sky's (1 and 1). */
  sun?: number; sky?: number;
  /** Polished: from this much of a mirror's answer on, `shine` tones more. */
  gloss?: number; shine?: number;
  /** How many tones lighter its edge is where it ends toward the light. */
  rim?: number;
  /** A scrap smaller than this goes to what is round it (dots). */
  whole?: number;
  /** Thin things count for more in a dot than they fill. */
  bold?: number;
  /** It burns: no shadow on it and none from it; its tone is what `paint` says, or the middle one. */
  glows?: boolean;
  /** It throws no shadow on her (what she holds before her: its shadow would only cut her in pieces). */
  airy?: boolean;
  /** Lowest and highest tone the light may give it. */
  least?: number; most?: number;
  /** How far it goes down where a form as light as itself ends before it (tones; 1). 0: never. */
  part?: number;
  /** How strongly her own cold light from below takes on it (1; 0: not at all), how high up it finds it, and how much of its own colour stays in it (0.22). */
  cold?: number; reach?: number; tint?: number;
  /** Its own marks: a change of tone (a number), or a tone to be taken as it is, whatever the light ([tone]), or another stuff's tone ([tone, stuff]). */
  paint?: (d: Dot) => number | readonly [number] | readonly [number, number] | null;
}
export interface Tri { a: V3; b: V3; c: V3; na: V3; nb: V3; nc: V3; uv: readonly [number, number, number, number, number, number]; m: number; back: number; part: number; tag: number; ghost: boolean }

export interface Lay { back?: number; tag?: number; ghost?: boolean; /** Planes with hard edges rather than a skin the light turns over. */ hard?: boolean; closed?: boolean }

export class Clay {
  readonly tris: Tri[] = [];
  readonly stuffs: Stuff[] = [];
  readonly names: string[] = [];
  private byName = new Map<string, number>();
  /** Which parts are one, for the dark line: the first that fits names them; a part that fits none is one with its like (its name without its number). */
  kin: readonly (readonly [RegExp, string])[] = [];
  /** These have no line at all: what flies from a blow, a shadow on the floor. */
  bare: RegExp | null = null;
  family(name: string): string { return this.kin.find(([r]) => r.test(name))?.[1] ?? name.replace(/[-\d]+b?$/, ''); }
  /** Moved and turned as it is laid (a whole part put on a bone). */
  place: ((p: V3) => V3) | null = null;
  stuff(s: Stuff): number { return this.stuffs.push(s) - 1; }
  part(name: string): number { let n = this.byName.get(name); if (n === undefined) { n = this.names.push(name) - 1; this.byName.set(name, n); } return n; }
  tri(name: string, m: number, a: V3, b: V3, c: V3, o: Lay = {}, n?: readonly [V3, V3, V3], uv: Tri['uv'] = [0, 0, 1, 0, 0, 1]): void {
    const F = this.place;
    if (F) { a = F(a); b = F(b); c = F(c); if (n) { const z = F([0, 0, 0]); n = [sub(F(n[0]), z), sub(F(n[1]), z), sub(F(n[2]), z)]; } }
    const f = cross(sub(b, a), sub(c, a));
    if (len(f) < 1e-7) return;
    const g = norm(f);
    this.tris.push({ a, b, c, na: n?.[0] ?? g, nb: n?.[1] ?? g, nc: n?.[2] ?? g, uv, m, back: o.back ?? -1, part: this.part(name), tag: o.tag ?? 0, ghost: o.ghost ?? false });
  }
  quad(name: string, m: number, a: V3, b: V3, c: V3, d: V3, o: Lay = {}, n?: readonly [V3, V3, V3, V3], u: readonly [number, number, number, number] = [0, 0, 1, 1]): void {
    const g = n ?? ((): readonly [V3, V3, V3, V3] => { const f = norm(cross(sub(c, a), sub(d, b))); return [f, f, f, f]; })();
    this.tri(name, m, a, b, c, o, [g[0], g[1], g[2]], [u[0], u[1], u[2], u[1], u[2], u[3]]);
    this.tri(name, m, a, c, d, o, [g[0], g[2], g[3]], [u[0], u[1], u[2], u[3], u[0], u[3]]);
  }
  /** One flat piece of any number of corners. */
  flat(name: string, m: number, pts: readonly V3[], o: Lay = {}): void { for (let i = 1; i < pts.length - 1; i++) this.tri(name, m, pts[0], pts[i], pts[i + 1], o); }
  /** A skin over rows of points; u along the rows' order, w along a row. Soft unless `hard`. */
  skin(name: string, m: number, rows: readonly (readonly V3[])[], o: Lay = {}): void {
    const R = rows.length, C = rows[0].length, last = o.closed ? C : C - 1, P = (i: number, j: number): V3 => rows[i][((j % C) + C) % C];
    const N = o.hard ? null : rows.map((_, i) => rows[i].map((__, j) => {
      const dj = o.closed ? sub(P(i, j + 1), P(i, j - 1)) : sub(rows[i][Math.min(C - 1, j + 1)], rows[i][Math.max(0, j - 1)]);
      let di = sub(rows[Math.min(R - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]), nn = cross(di, dj);
      if (len(nn) < 1e-6) { di = sub(rows[Math.min(R - 1, i + 2)][j], rows[Math.max(0, i - 2)][j]); nn = cross(di, dj); }
      return norm(nn);
    }));
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < last; j++) {
      const k = (j + 1) % C;
      this.quad(name, m, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), o, N ? [N[i][j], N[i + 1][j], N[i + 1][k], N[i][k]] : undefined, [i / (R - 1), j / last, (i + 1) / (R - 1), (j + 1) / last]);
    }
  }
  /**
   * CLOTH AS A PAINTER LAYS IT: lines from where it is gathered to its hem, ridge and valley by turns. Each strip between two of them is one side of a fold: across it the
   * light does not change, along it slowly. No line, no lathe.
   */
  folds(name: string, m: number, lines: readonly (readonly V3[])[], o: Lay & { steps?: number; soft?: number } = {}): void {
    const n = o.steps ?? 18, L = lines.map((l) => even(l, n)), soft = o.soft ?? 0;
    const face = (j: number, i: number): V3 => { const A = L[j], B = L[j + 1], a = Math.max(0, i - 1), b = Math.min(n, i + 1); return norm(cross(sub(lerp3(A[b], B[b], 0.5), lerp3(A[a], B[a], 0.5)), sub(B[i], A[i])), [0, 0, 1]); };
    for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) {
      const f0 = face(j, i), f1 = face(j, i + 1), S = (k: number, q: number, f: V3): V3 => { if (!soft || k < 0 || k >= L.length - 1) return f; const g = face(k, q); return norm(add(mul(f, 1 - soft * 0.5), mul(g, soft * 0.5))); };
      this.quad(name, m, L[j][i], L[j][i + 1], L[j + 1][i + 1], L[j + 1][i], o, [S(j - 1, i, f0), S(j - 1, i + 1, f1), S(j + 1, i + 1, f1), S(j + 1, i, f0)], [i / n, j / (L.length - 1), (i + 1) / n, (j + 1) / (L.length - 1)]);
    }
  }
  /** A limb along a line: `rx` its half-width toward `ref`, `ry` across, read along it; `n` round; `bump`: further out at an angle. */
  tube(name: string, m: number, pts: readonly V3[], rx: readonly number[], o: Lay & { ry?: readonly number[]; ref?: V3; n?: number; steps?: number; bump?: (t: number, deg: number) => number; square?: number; caps?: boolean; spin?: number } = {}): V3[][] {
    const n = o.n ?? 10, S = o.steps ?? Math.max(4, (pts.length - 1) * 5), q = even(pts, S), ry = o.ry ?? rx, ref = o.ref ?? [0, 0, 1], sq = o.square ?? 2;
    let X: V3 = norm(ref);
    const rows = q.map((p, i) => {
      const t = norm(sub(q[Math.min(S, i + 1)], q[Math.max(0, i - 1)]));
      // (the way its broad side faces is carried along the line, so that it never flips)
      let x = sub(i === 0 ? ref : o.ref ? lerp3(X, ref, 0.35) : X, mul(t, dot(i === 0 ? ref : o.ref ? lerp3(X, ref, 0.35) : X, t)));
      if (len(x) < 0.05) x = sub(X, mul(t, dot(X, t)));
      X = norm(x, norm(cross(t, [0.3, 0.9, 0.2])));
      const Y = cross(t, X), k = i / S, a = read(rx, k), b = read(ry, k);
      return Array.from({ length: n }, (_, j) => {
        const deg = (j / n) * 360 + (o.spin ?? 0), c = Math.cos(deg * D), s = Math.sin(deg * D), r = Math.pow(Math.pow(Math.abs(c), sq) + Math.pow(Math.abs(s), sq), -1 / sq) * (1 + (o.bump?.(k, deg) ?? 0));
        return at3(p, X, c * a * r, Y, s * b * r);
      });
    });
    this.skin(name, m, rows, { ...o, closed: true });
    if (o.caps !== false) for (const [r, back] of [[rows[0], true], [rows[S], false]] as const) {
      const c = mul(r.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / n);
      for (let j = 0; j < n; j++) this.tri(name, m, c, r[back ? (j + 1) % n : j], r[back ? j : (j + 1) % n], o, undefined, [back ? 0 : 1, 0.5, back ? 0 : 1, 0.5, back ? 0 : 1, 0.5]);
    }
    return rows;
  }
  /** A lump: half-lengths along three ways, `shape` further out at an angle round its third way and a height on it (-1 to 1). */
  lump(name: string, m: number, c: V3, x: V3, a: number, y: V3, b: number, z: V3, e: number, o: Lay & { n?: number; up?: number; shape?: (deg: number, h: number) => number } = {}): void {
    const n = o.n ?? 12, U = o.up ?? 7, rows: V3[][] = [];
    for (let i = 0; i <= U; i++) {
      const h = -Math.cos((Math.PI * i) / U), r = Math.max(0.02, Math.sin((Math.PI * i) / U));
      rows.push(Array.from({ length: n }, (_, j) => { const deg = (j / n) * 360, k = r * (o.shape?.(deg, h) ?? 1); return at3(c, x, Math.cos(deg * D) * a * k, y, Math.sin(deg * D) * b * k, z, h * e); }));
    }
    this.skin(name, m, rows, { ...o, closed: true });
  }
}

// ---- the picture -----------------------------------------------------------------------------------------------------------------------------
/** A picture laid by hand on a place of her: a face, a hand. Rows of letters, each a colour of `ink`; `.` leaves what is there. (`x`, `y`): the letter that lies on the place. */
export interface Stamp { on: V3; x: number; y: number; rows: readonly string[]; ink: Readonly<Record<string, string>>; /** Only over these parts (all, if not said). */ over?: RegExp; /** Lies on nothing nearer than its place by more than this. */ near?: number; /** Behind all of her: only where nothing is. */ behind?: boolean; /** Under these parts of hers. */ under?: RegExp; /** Which part of her it is, for the dark line (`Clay.kin`); nothing said: one of its own. */ kin?: string; /** Flies from a blow: no dark line. */ loose?: boolean }
export interface View { view: PaintView; w: number; h: number; ax: number; ay: number }
export interface Painted { px: Px; part: Int32Array; stuff: Int32Array; tone: Int8Array; z: Float32Array; names: readonly string[]; at: (p: V3) => readonly [number, number] }

const S = 4;
/** Where the light comes from, by the picture: right, toward the eye along the floor, up. */
export const SUN: V3 = norm([-0.62, 0.44, 0.65]);
const LS = 3.5, SKY = 1.6;
/** A hole of this many dots or fewer is none. */
const PINHOLE = 16;
/** Of a part that shows in several places, a place smaller than this is a scrap. */
const SCRAP = 9;
/** The thin dark line of all heroes; how much nearer a part must be to end before another (dots); how short a bit of the line is none. */
export const INK: RGB = [0x12, 0x0f, 0x2c];
const STEP = 0.7, BIT = 4;

/** Her cold light's four steps, faint to bright: the Demon's fire's, each leaning to the colour of the stuff it falls on. */
const COLD = ramp('#0a3c54', '#0f6880', '#1eaec4', '#86ecea');
const lean = (a: RGB, b: RGB, k: number): RGB => [Math.round(mixn(a[0], b[0], k)), Math.round(mixn(a[1], b[1], k)), Math.round(mixn(a[2], b[2], k))];

type Put = (i: number, z: number, u: number, v: number) => void;
function fill(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, W: number, H: number, put: Put): void {
  const d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  if (Math.abs(d) < 1e-9) return;
  const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5 - ax, py = y + 0.5 - ay, u = (px * (cy - ay) - (cx - ax) * py) / d, v = ((bx - ax) * py - px * (by - ay)) / d;
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
    put(y * W + x, az + (bz - az) * u + (cz - az) * v, u, v);
  }
}
/** What a far eye sees of her from one way: how far out toward it each place is. */
class Seen {
  private m: Float32Array; private w: number; private x: V3; private y: V3; private u0 = 1e9; private v0 = 1e9;
  constructor(tris: readonly Tri[], readonly way: V3, private k: number) {
    this.x = norm(cross(Math.abs(way[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], way)); this.y = cross(way, this.x);
    let u1 = -1e9, v1 = -1e9;
    for (const t of tris) for (const p of [t.a, t.b, t.c]) { const u = dot(p, this.x), v = dot(p, this.y); this.u0 = Math.min(this.u0, u); u1 = Math.max(u1, u); this.v0 = Math.min(this.v0, v); v1 = Math.max(v1, v); }
    this.w = Math.ceil((u1 - this.u0) * k) + 5; const h = Math.ceil((v1 - this.v0) * k) + 5, w = this.w;
    const m = (this.m = new Float32Array(w * h).fill(-1e9)), X = (p: V3): number => (dot(p, this.x) - this.u0) * k + 2, Y = (p: V3): number => (dot(p, this.y) - this.v0) * k + 2;
    for (const t of tris) fill(X(t.a), Y(t.a), dot(t.a, way), X(t.b), Y(t.b), dot(t.b, way), X(t.c), Y(t.c), dot(t.c, way), w, h, (i, z) => { if (z > m[i]) m[i] = z; });
  }
  free(p: V3, bias: number): boolean {
    const i = Math.floor((dot(p, this.y) - this.v0) * this.k + 2) * this.w + Math.floor((dot(p, this.x) - this.u0) * this.k + 2);
    return !(this.m[i] > dot(p, this.way) + bias);
  }
}
/** Forty ways of the sky, evenly strewn, more from above. */
const WAYS: readonly V3[] = Array.from({ length: 40 }, (_, i) => { const z = 1 - ((i + 0.5) / 40) * 1.35, r = Math.sqrt(Math.max(0, 1 - z * z)), a = i * 2.399963; return norm([Math.cos(a) * r, Math.sin(a) * r, z]); });

export interface Light { /** Her own cold light: from where by the picture (right, toward the eye along the floor, up), how strong, how tall she is (it is nearly gone up there). */ cold?: { from: V3; k: number; tall: number }; sun?: V3; /** The whole of her as one form: that much lighter toward the light, darker away, round a place, this many dots wide. */ form?: { c: V3; r: number; k: number } }

export function paint(clay: Clay, v: View, stamps: readonly Stamp[] = [], light: Light = {}, rim: string | null = FRIEND_RIM, lined = true): Painted {
  const { w: W, h: H, ax, ay } = v, { rows, eye } = viewOf(v.view), N = W * H, tris = clay.tris;
  const at = (p: V3): readonly [number, number] => [ax + dot(rows[0], p), ay + dot(rows[1], p)], near = (p: V3): number => dot(rows[2], p);
  const right = norm([rows[0][0], rows[0][1], 0]), toward = norm([rows[1][0], rows[1][1], 0]), way = (f: V3): V3 => norm(add(mul(right, f[0]), add(mul(toward, f[1]), [0, 0, f[2]])));
  const L = way(light.sun ?? SUN), half = norm(add(L, eye)), B = light.cold ? way(light.cold.from) : null;
  // (each stuff once more as the cold light finds it: its place in the list is its own and as many again)
  const own = clay.stuffs.length, stuffs: Stuff[] = [...clay.stuffs, ...clay.stuffs.map((s) => ({ ...s, ramp: COLD.map((q) => lean(q, s.ramp[Math.min(4, s.ramp.length - 1)], s.tint ?? 0.22)) }))];
  // ---- sixteen places a dot
  const sw = W * S, sh = H * S, Z = new Float32Array(sw * sh).fill(-Infinity), T = new Int32Array(sw * sh).fill(-1), U = new Float32Array(sw * sh), V = new Float32Array(sw * sh);
  tris.forEach((t, n) => {
    if (t.ghost) return;
    const a = at(t.a), b = at(t.b), c = at(t.c);
    fill(a[0] * S, a[1] * S, near(t.a), b[0] * S, b[1] * S, near(t.b), c[0] * S, c[1] * S, near(t.c), sw, sh, (i, z, u, w) => { if (z > Z[i]) { Z[i] = z; T[i] = n; U[i] = u; V[i] = w; } });
  });
  const casts = tris.filter((t) => !clay.stuffs[t.m].glows && !clay.stuffs[t.m].airy), sun = new Seen(casts, L, LS), sky = WAYS.map((d) => new Seen(casts, d, SKY)), glow = B ? new Seen(casts, B, 2.5) : null;
  // ---- each dot: whose it is, how much light it has
  const part = new Int32Array(N).fill(-1), stuff = new Int32Array(N).fill(-1), z1 = new Float32Array(N).fill(-Infinity), val = new Float32Array(N), who = new Int32Array(N).fill(-1), lit = new Float32Array(N), open = new Float32Array(N), below = new Float32Array(N), nrm: V3[] = new Array(N);
  const votes = new Map<number, number>();
  const heart = light.form ? at(light.form.c) : null, sl = Math.hypot(SUN[0], SUN[2]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    votes.clear();
    let all = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = T[(y * S + j) * sw + x * S + i];
      if (n < 0) continue;
      const t = tris[n], m = t.back >= 0 && dot(t.na, eye) + dot(t.nb, eye) + dot(t.nc, eye) < 0 ? t.back : t.m, b = clay.stuffs[m].bold ?? 1;
      all += b;
      const key = t.part * 256 + m;
      votes.set(key, (votes.get(key) ?? 0) + b);
    }
    if (all < 7.5) continue;
    let best = -1, most = 0;
    for (const [q, c] of votes) if (c > most) { most = c; best = q; }
    const m = best % 256, s = clay.stuffs[m], k = y * W + x;
    let sum = 0, cnt = 0, suns = 0, zz = 0, mid = -1, md = 1e9, nx = 0, ny = 0, nz = 0, px = 0, py = 0, pz = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = (y * S + j) * sw + x * S + i, n = T[q];
      if (n < 0) continue;
      const t = tris[n], flip = dot(t.na, eye) + dot(t.nb, eye) + dot(t.nc, eye) < 0, mm = t.back >= 0 && flip ? t.back : t.m;
      if (t.part * 256 + mm !== best) continue;
      const u = U[q], w = V[q], r = 1 - u - w;
      let nn = norm([t.na[0] * r + t.nb[0] * u + t.nc[0] * w, t.na[1] * r + t.nb[1] * u + t.nc[1] * w, t.na[2] * r + t.nb[2] * u + t.nc[2] * w]);
      if (flip) nn = mul(nn, -1);
      const P: V3 = [t.a[0] * r + t.b[0] * u + t.c[0] * w, t.a[1] * r + t.b[1] * u + t.c[1] * w, t.a[2] * r + t.b[2] * u + t.c[2] * w], nl = dot(nn, L);
      const free = nl > 0 && sun.free(add(P, mul(nn, 0.35)), 0.35 + 0.8 * (1 - nl));
      if (free) { sum += nl; suns++; }
      cnt++; zz += Z[q]; nx += nn[0]; ny += nn[1]; nz += nn[2]; px += P[0]; py += P[1]; pz += P[2];
      const e = (i - 1.5) ** 2 + (j - 1.5) ** 2;
      if (e < md) { md = e; mid = q; }
    }
    const n = norm([nx, ny, nz]), P: V3 = [px / cnt, py / cnt, pz / cnt];
    let a = 0, b = 0;
    if (!s.glows) sky.forEach((o, i) => { const c = dot(n, WAYS[i]); if (c <= 0.02) return; const g = c * (0.55 + 0.45 * WAYS[i][2]); b += g; if (o.free(add(P, mul(n, 0.8)), 0.9 + 0.8 * (1 - c))) a += g; });
    const o = b > 0 ? a / b : 1;
    if (B && glow && light.cold && !s.glows && P[2] < (s.reach ?? 1e3)) { const f = dot(n, B); if (f > 0) below[k] = f * (glow.free(add(P, mul(n, 0.5)), 0.7 + 0.8 * (1 - f)) ? 1 : 0.22) * light.cold.k * (s.cold ?? 1) * Math.max(0.12, 1.12 - 0.86 * (P[2] / light.cold.tall)); }
    part[k] = Math.floor(best / 256); stuff[k] = m; z1[k] = zz / cnt; who[k] = mid; lit[k] = suns / cnt; open[k] = o; nrm[k] = n;
    let q = 0.64 * (s.sun ?? 1) * (sum / cnt) + (s.sky ?? 1) * o * (0.2 + 0.13 * n[2] + 0.05 * dot(n, eye));
    if (light.form && heart) q += light.form.k * clamp(((x - heart[0]) * SUN[0] - (y - heart[1]) * SUN[2]) / sl / light.form.r, -1, 1) * 0.5;
    if (s.gloss !== undefined && suns * 2 > cnt && dot(n, half) > s.gloss) q += (s.shine ?? 1) / s.ramp.length;
    val[k] = (s.lift ?? 0) + q * (s.gain ?? 1);
  }
  // ---- calmer: a dot's light leans to its own part's round it (never over an edge)
  const calm = val.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (part[k] < 0 || clay.stuffs[stuff[k]].glows) continue;
    let s = val[k] * 2, c = 2;
    for (const j of [k - 1, k + 1, k - W, k + W]) if (part[j] === part[k] && stuff[j] === stuff[k] && Math.abs(val[j] - val[k]) < 0.11 && dot(nrm[j], nrm[k]) > 0.8) { s += val[j]; c++; }
    calm[k] = s / c;
  }
  // ---- its tone
  const tone = new Int8Array(N).fill(-1), mark = new Uint8Array(N), ink = new Int32Array(N).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (part[k] < 0) continue;
    const s = clay.stuffs[stuff[k]], n = s.ramp.length;
    let t = s.glows ? n >> 1 : clamp(Math.floor(calm[k] * n), s.least ?? 0, s.most ?? n - 1);
    ink[k] = stuff[k];
    if (s.rim && !s.glows && lit[k] > 0.5) for (const j of [x > 0 ? k - 1 : -1, y > 0 ? k - W : -1]) if (j >= 0 && (part[j] < 0 || (part[j] !== part[k] && z1[k] - z1[j] > 1.2))) { t = Math.min(n - 1, t + s.rim); break; }
    if (s.paint) {
      const q = who[k], g = tris[T[q]], u = U[q], w = V[q], r = 1 - u - w;
      const got = s.paint({ v: calm[k], u: g.uv[0] * r + g.uv[2] * u + g.uv[4] * w, w: g.uv[1] * r + g.uv[3] * u + g.uv[5] * w, p: [g.a[0] * r + g.b[0] * u + g.c[0] * w, g.a[1] * r + g.b[1] * u + g.c[1] * w, g.a[2] * r + g.b[2] * u + g.c[2] * w], n: nrm[k], tag: g.tag, x, y, lit: lit[k], sky: open[k] });
      if (typeof got === 'number') t = clamp(t + got, 0, n - 1);
      else if (got) { mark[k] = 1; if (got.length === 2) { ink[k] = got[1]; t = clamp(got[0], 0, clay.stuffs[got[1]].ramp.length - 1); } else t = clamp(got[0], 0, n - 1); }
    }
    tone[k] = t;
    // (her cold light: a step where it is stronger there than the light from above; along an edge that ends downward a step more; where it is faint it only tints the dark)
    if (below[k] > 0 && !mark[k]) {
      const j = y < H - 1 ? k + W : -1, foot = j < 0 || part[j] < 0 || (part[j] !== part[k] && z1[k] - z1[j] > 2);
      const f = below[k] + (foot && below[k] > 0.1 ? 0.12 : 0) - Math.max(0, calm[k] - 0.42) * 0.8, c = f > 0.94 ? 3 : f > 0.74 ? 2 : f > 0.5 ? 1 : f > 0.3 ? 0 : -1;
      if (c >= 0) { ink[k] = stuff[k] + own; tone[k] = c; }
    }
  }
  // ---- no crumbs
  const lum = (m: number, t: number): number => { const c = stuffs[m].ramp[t]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
  const EIGHT = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1];
  const crumbs = (): void => {
    const seen = new Uint8Array(N), small: number[][] = [], biggest = new Map<number, number>(), kin = (a: number, b: number): boolean => part[a] === part[b] && ink[a] % own === ink[b] % own;
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || part[k0] < 0 || mark[k0]) continue;
      const mass = [k0]; seen[k0] = 1;
      for (let i = 0; i < mass.length; i++) for (const d of [-1, 1, -W, W]) { const j = mass[i] + d; if (j < 0 || j >= N || seen[j] || mark[j] || part[j] !== part[k0] || ink[j] !== ink[k0] || tone[j] !== tone[k0]) continue; seen[j] = 1; mass.push(j); }
      const id = part[k0] * 256 + (ink[k0] % own);
      biggest.set(id, Math.max(biggest.get(id) ?? 0, mass.length));
      if (mass.length < (stuffs[ink[k0]].whole ?? 5)) small.push(mass);
    }
    small.sort((a, b) => a.length - b.length);
    for (const mass of small) {
      if (mass.length === biggest.get(part[mass[0]] * 256 + (ink[mass[0]] % own))) continue;
      const mine = new Set(mass), v2 = new Map<number, number>();
      for (const k of mass) for (const d of [-1, 1, -W, W]) { const j = k + d; if (j >= 0 && j < N && !mine.has(j) && !mark[j] && kin(j, k)) { const q = ink[j] * 8 + tone[j]; v2.set(q, (v2.get(q) ?? 0) + 1); } }
      let to = -1, most = 0; const was = lum(ink[mass[0]], tone[mass[0]]), off = (q: number): number => (q < 0 ? 1e9 : Math.abs(lum(q >> 3, q & 7) - was));
      for (const [t, c] of v2) if (c > most || (c === most && off(t) < off(to))) { most = c; to = t; }
      if (to >= 0) for (const k of mass) { ink[k] = to >> 3; tone[k] = to & 7; }
    }
  };
  crumbs();
  // (the edge of a patch: a dot that sticks out of it, or a notch in it, goes with most of the eight round it)
  for (let pass = 0; pass < 2; pass++) {
    const was = new Int32Array(N); for (let k = 0; k < N; k++) was[k] = ink[k] * 8 + tone[k];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || mark[k] || stuffs[ink[k]].glows) continue;
      let same = 0, all = 0; const v2 = new Map<number, number>();
      for (const d of EIGHT) { const j = k + d; if (part[j] !== part[k] || (was[j] >> 3) % own !== (was[k] >> 3) % own || mark[j]) continue; all++; if (was[j] === was[k]) same++; else v2.set(was[j], (v2.get(was[j]) ?? 0) + 1); }
      if (all < 6 || same > 2) continue;
      for (const [t, c] of v2) if (c >= 5) { ink[k] = t >> 3; tone[k] = t & 7; }
    }
  }
  crumbs();
  // ---- WITHIN A PART FORMS PART BY LIGHT AND SHADE: where a nearer form ends before one about as light, the farther goes down in its own colour along the edge (between two parts lies the dark line)
  const fam = clay.names.map((n) => clay.family(n)), none = clay.names.map((n) => !!clay.bare?.test(n));
  {
    const was = tone.slice(), down: [number, number][] = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || stuffs[ink[k]].glows || mark[k]) continue;
      const s = stuffs[ink[k]], most = s.part ?? 1;
      if (!most) continue;
      let need = 0;
      for (const [d, side] of [[-1, 1], [-W, 1], [1, 0], [W, 0]] as const) {
        const j = k + d;
        if (part[j] < 0 || part[j] === part[k] || (lined && fam[part[j]] !== fam[part[k]]) || stuffs[ink[j]].glows || z1[j] - z1[k] < (side ? 0.5 : 1.4)) continue;
        const a = lum(ink[j], was[j]), b = lum(ink[k], was[k]);
        if (Math.abs(a - b) < 26 && (was[k] > 0 || ink[k] >= own)) need = Math.max(need, side ? most : Math.max(1, most - 1));
      }
      if (need) down.push([k, was[k] - need]);
    }
    // (below the faintest of the cold light lies the stuff's own dark)
    for (const [k, t] of down) { if (t < 0 && ink[k] >= own) { ink[k] -= own; tone[k] = 1; } else tone[k] = Math.max(0, t); }
  }
  // ---- the picture
  const out = new Px(W, H), d = out.d, put = (k: number, c: RGB): void => { d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; };
  for (let k = 0; k < N; k++) if (part[k] >= 0) put(k, stuffs[ink[k]].ramp[tone[k]]);
  const by = new Int16Array(N).fill(-1);
  stamps.forEach((s, n) => {
    const [fx, fy] = at(s.on), X = Math.round(fx) - s.x, Y = Math.round(fy) - s.y, zs = near(s.on);
    s.rows.forEach((r, j) => [...r].forEach((c, i) => {
      if (c === '.' || c === ' ') return;
      const x = X + i, y = Y + j, k = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      if (s.behind && d[k * 4 + 3]) return;
      if (s.under && part[k] >= 0 && s.under.test(clay.names[part[k]])) return;
      if (s.over && (part[k] < 0 || !s.over.test(clay.names[part[k]]))) return;
      if (s.near !== undefined && z1[k] - zs > s.near) return;
      if (c === '-') { d[k * 4 + 3] = 0; part[k] = -1; by[k] = -1; return; }
      const col = s.ink[c];
      if (!col) throw new Error(`no ink for ${c}`);
      put(k, rgba(col).slice(0, 3) as unknown as RGB); by[k] = n;
      if (part[k] < 0) { part[k] = clay.part('stamp'); z1[k] = zs; }
    }));
  });
  // (NO PINHOLES: a scrap of the ground shut in between two parts of her, too small to be a gap one means, takes the deep tone of what lies farthest back round it)
  {
    const seen = new Uint8Array(N);
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || d[k0 * 4 + 3]) continue;
      const own = [k0]; seen[k0] = 1; let far = -1;
      for (let i = 0; i < own.length; i++) for (const e of [-1, 1, -W, W]) { const j = own[i] + e; if (j < 0 || j >= N) continue; if (d[j * 4 + 3]) { if (part[j] >= 0 && stuff[j] >= 0 && !stuffs[ink[j]].glows && (far < 0 || z1[j] < z1[far])) far = j; continue; } if (!seen[j]) { seen[j] = 1; own.push(j); } }
      if (own.length <= PINHOLE && far >= 0) for (const k of own) { put(k, stuffs[ink[far]].ramp[Math.max(0, tone[far] - 1)]); part[k] = part[far]; stuff[k] = stuff[far]; ink[k] = ink[far]; tone[k] = Math.max(0, tone[far] - 1); z1[k] = z1[far]; }
    }
  }
  // (NO SCRAPS: a few dots of a part that show by themselves between other parts, cut off from the rest of it, go to what is round them)
  {
    const of = (k: number): string => (by[k] >= 0 ? '' : fam[part[k]] ?? ''), seen = new Uint8Array(N), all: number[][] = [], big = new Map<string, number>();
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || !d[k0 * 4 + 3] || by[k0] >= 0 || part[k0] < 0 || none[part[k0]]) continue;
      const mass = [k0], name = of(k0); seen[k0] = 1;
      for (let i = 0; i < mass.length; i++) for (const e of EIGHT) { const j = mass[i] + e; if (j < 0 || j >= N || seen[j] || !d[j * 4 + 3] || part[j] < 0 || of(j) !== name) continue; seen[j] = 1; mass.push(j); }
      all.push(mass); big.set(name, Math.max(big.get(name) ?? 0, mass.length));
    }
    for (const mass of all) {
      if (mass.length >= SCRAP || (big.get(of(mass[0])) ?? 0) < mass.length * 4) continue;
      const mine = new Set(mass), round = new Map<number, number>(); let bare = 0;
      for (const k of mass) for (const e of [-1, 1, -W, W]) { const j = k + e; if (mine.has(j) || j < 0 || j >= N) continue; if (!d[j * 4 + 3]) { bare++; continue; } const c = (d[j * 4] << 16) | (d[j * 4 + 1] << 8) | d[j * 4 + 2]; round.set(c, (round.get(c) ?? 0) + 1); }
      let to = -1, most = 0, held = 0; for (const [c, n] of round) { held += n; if (n > most) { most = n; to = c; } }
      const near0 = mass.map((k) => [-1, 1, -W, W].map((e) => k + e).find((j) => !mine.has(j) && d[j * 4 + 3])).find((j) => j !== undefined);
      if (bare > held || near0 === undefined) { for (const k of mass) { d[k * 4 + 3] = 0; part[k] = -1; by[k] = -1; } continue; }
      for (const k of mass) { put(k, [to >> 16, (to >> 8) & 255, to & 255]); part[k] = part[near0]; by[k] = by[near0]; z1[k] = z1[near0]; }
    }
  }
  if (lined) {
    // ---- THE DARK LINE where one part ends before another, on the farther of the two. What is laid by hand lies before what it was laid on, but for the parts it was laid under, and the later before the earlier
    const all = d.slice(), of = (k: number): string => (by[k] >= 0 ? stamps[by[k]].kin ?? `laid${by[k]}` : fam[part[k]] ?? ''), free = (k: number): boolean => (by[k] >= 0 ? !!stamps[by[k]].loose : none[part[k]] || (stuff[k] >= 0 && !!clay.stuffs[stuff[k]].glows));
    const before = (j: number, k: number): boolean => {
      const a = by[j], b = by[k];
      if (a < 0 && b < 0) return z1[j] - z1[k] > STEP;
      if (a >= 0 && b >= 0) return stamps[a].behind || stamps[b].behind ? !!stamps[b].behind && (!stamps[a].behind || a < b) : a > b;
      return a >= 0 ? !stamps[a].behind && !stamps[a].under?.test(clay.names[part[k]]) : !!stamps[b].behind || !!stamps[b].under?.test(clay.names[part[j]]);
    };
    const rule = (on: number[]): void => {
      const left = new Set(on);
      for (const k0 of on) {
        if (!left.delete(k0)) continue;
        const own = [k0];
        for (let i = 0; i < own.length; i++) for (const e of EIGHT) if (left.delete(own[i] + e)) own.push(own[i] + e);
        if (own.length >= BIT) for (const k of own) put(k, INK);
      }
    };
    const inner: number[] = [], outer: number[] = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (!all[k * 4 + 3]) { if ([k - 1, k - W].some((j) => all[j * 4 + 3] && !free(j))) outer.push(k); continue; }
      if (!free(k) && [k - 1, k + 1, k - W, k + W].some((j) => all[j * 4 + 3] && !free(j) && of(j) !== of(k) && before(j, k))) inner.push(k);
    }
    // ---- and where she ends: on the empty dot to the right of her and under her
    rule(inner); rule(outer);
    // (one, two or three dots of a part that the line has cut off from the rest of it are line too)
    const dark = (k: number): boolean => d[k * 4] === INK[0] && d[k * 4 + 1] === INK[1] && d[k * 4 + 2] === INK[2], seen = new Uint8Array(N);
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || !all[k0 * 4 + 3] || by[k0] >= 0 || free(k0) || dark(k0)) continue;
      const mass = [k0], name = of(k0); let ends = 0; seen[k0] = 1;
      for (let i = 0; i < mass.length; i++) for (const e of [-1, 1, -W, W]) { const j = mass[i] + e; if (j < 0 || j >= N) continue; if (!d[j * 4 + 3]) { ends++; continue; } if (seen[j] || dark(j) || !all[j * 4 + 3] || by[j] >= 0 || of(j) !== name) continue; seen[j] = 1; mass.push(j); }
      if (mass.length < BIT && !ends) for (const k of mass) put(k, INK);
    }
  }
  if (rim) edge(out, rim);
  return { px: out, part, stuff: ink, tone, z: z1, names: clay.names, at };
}
