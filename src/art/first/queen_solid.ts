// THE TOOL UNDER TWO OF THE FOUR NEW QUEENS (art/first/queen_c.ts, queen_d.ts). Numbers in, dots out; it knows nothing of either.
// The painter is the one the other two queens are painted with (branch art/queen-reimagined, heroes6/queen_solid.ts), so that all four are of one brush:
//   - ONE LIGHT from the upper left of the picture, her own sharp shadow on herself; THE SKY: how much of it each place sees, so that folds and what lies under a chin go dark
//     by themselves; each stuff in its own few tones, the colour turning as it darkens; one dot, one tone; no crumbs; THE THIN DARK LINE OF ALL HEROES (`INK`, one dot, laid as
//     art/anew_solid.ts lays it): under her and to her right where she ends, and where one part ends before another; none along a fold; what belongs together (`Clay.kin`)
//     shares one line and parts within it by light and shade; what flies from a blow has none; round it all one dot of the friend's light.
// What is added here:
//   - A SCULPTOR (`Mass`): balls, limbs and wedges that GROW INTO EACH OTHER, cut into and cut off, their skin found and laid as one form: a hand is one hand, a crown grows out of a brow;
//   - CLOTH THAT REALLY HANGS (`hang`): woven, pinned where it is held, drawn by its weight and by slow water, kept off her body; its folds are its own;
//   - POLISHED PLATE (`steel`): it throws back a bright sky, a dark land and a paler floor;
//   - LINES LAID ON A FORM (`Clay.line`): the ground edge of a blade, the hem of a mantle: seen only where that form is.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; one up is one dot of the picture.
import { Px, rgba } from '../../engine/px';
import { edge } from '../kit';
import { FRIEND_RIM } from '../hero3_knight';
import { project, add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export type { V3 };
export { add, cross, dot, len, lerp3, mul, norm, sub };
export type RGB = readonly [number, number, number];
export const ramp = (...c: string[]): RGB[] => c.map((h) => rgba(h).slice(0, 3) as unknown as RGB);
export const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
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
export type Rot = readonly [V3, V3, V3];
/** Her own ways turned: first to her left (`yaw`), then up (`pitch`: her chin), then over to her left (`roll`). Forward, left, up. */
export function ways(yaw: number, pitch = 0, roll = 0): Rot {
  const f0 = turn([1, 0, 0], [0, 0, 1], yaw), l0 = turn([0, 1, 0], [0, 0, 1], yaw), f1 = turn(f0, l0, -pitch), u1 = turn([0, 0, 1], l0, -pitch);
  return [f1, turn(l0, f1, roll), turn(u1, f1, roll)];
}
/** Three ways square to each other: `z` as told, `x` as near `ref` as it can be. */
export function frame(z0: V3, ref: V3): { z: V3; x: V3; y: V3 } {
  const z = norm(z0), x = norm(sub(ref, mul(z, dot(ref, z))), norm(cross(z, [0.31, 0.9, 0.2])));
  return { z, x, y: cross(z, x) };
}
/** Two bones of these lengths from `a` toward `b`, bent toward `pole`: where the joint is, and where it really ends. */
export function reach(a: V3, b: V3, la: number, lb: number, pole: V3): { mid: V3; end: V3 } {
  const d0 = sub(b, a), l = Math.min(la + lb - 0.05, Math.max(Math.abs(la - lb) + 0.05, len(d0))), d = norm(d0), k = (la * la - lb * lb + l * l) / (2 * l), h = Math.sqrt(Math.max(0, la * la - k * k));
  const p = norm(sub(pole, mul(d, dot(pole, d))), norm(cross(d, [0.3, 0.2, 0.9])));
  return { mid: at3(a, d, k, p, h), end: at3(a, d, l) };
}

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
/** How long a line is. */
export const long = (p: readonly V3[]): number => { let s = 0; for (let i = 1; i < p.length; i++) s += len(sub(p[i], p[i - 1])); return s; };
/** A list of numbers read smoothly at 0 to 1. */
export function read(v: readonly number[], t: number): number {
  if (v.length === 1) return v[0];
  const x = clamp(t) * (v.length - 1), i = Math.min(v.length - 2, Math.floor(x)), f = x - i, a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], d = v[Math.min(v.length - 1, i + 2)];
  const m0 = (c - a) / 2, m1 = (d - b) / 2, f2 = f * f, f3 = f2 * f;
  return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * c + (f3 - f2) * m1;
}
/** Points read smoothly at 0 to 1. */
export const readP = (p: readonly V3[], t: number): V3 => [read(p.map((q) => q[0]), t), read(p.map((q) => q[1]), t), read(p.map((q) => q[2]), t)];

// ---- what she is made of ---------------------------------------------------------------------------------------------------------------------
/** What a stuff's own painter is told of a dot. `n`: the way it faces (her space); `e`: the same as the eye sees it (right, up the picture, toward the eye). */
export interface Dot { v: number; u: number; w: number; p: V3; n: V3; e: V3; tag: number; x: number; y: number; lit: number; sky: number }
export interface Stuff {
  /** Its tones, dark to light. */
  ramp: readonly RGB[];
  /** What the light is worth on it: tone = (lift + light * gain) of all its tones. */
  gain?: number; lift?: number;
  /** The sun's share and the sky's (1 and 1). */
  sun?: number; sky?: number;
  /** In her own shadow this much of the sun still reaches it (0: none), so that its folds are seen there too. */
  through?: number;
  /** Where one tone ends and the next begins (0 to 1, one less than its tones); none: evenly. */
  cuts?: readonly number[];
  /** Polished: from this much of a mirror's answer on, `shine` tones more. */
  gloss?: number; shine?: number;
  /** Polished plate: how much of its light is what it throws back (0 to 1). */
  steel?: number;
  /** How many tones lighter its edge is where it ends toward the light. */
  rim?: number;
  /** A scrap smaller than this goes to what is round it (dots). */
  whole?: number;
  /** Thin things count for more in a dot than they fill. */
  bold?: number;
  /** It throws no shadow on the rest of her (false). */
  casts?: boolean;
  /** It burns: no shadow on it and none from it; its tone is what `paint` says, or the middle one. */
  glows?: boolean;
  /** Lowest and highest tone the light may give it. */
  least?: number; most?: number;
  /** How far it goes down where a form as light as itself ends before it (tones; 1). 0: never. */
  part?: number;
  /** Its own marks: a change of tone (a number), or a tone to be taken as it is, whatever the light ([tone]), or another stuff's tone ([tone, stuff]). */
  paint?: (d: Dot) => number | readonly [number] | readonly [number, number] | null;
}
export interface Lay { back?: number; tag?: number; ghost?: boolean; /** Planes with hard edges rather than a skin the light turns over. */ hard?: boolean; closed?: boolean }
interface Line { part: number; pts: readonly V3[]; how: LineHow; loose: number }
/** What a line does to the dots it runs over: one tone (`tone`), or so many tones up or down (`add`) but at least as far as `to`, so that it does not break up where two tones meet; `ink`: of another stuff. */
export interface LineHow { tone?: number; add?: number; to?: number; ink?: number }

export class Clay {
  readonly P: number[] = [];
  readonly N: number[] = [];
  readonly U: number[] = [];
  readonly m: number[] = [];
  readonly back: number[] = [];
  readonly of: number[] = [];
  readonly tag: number[] = [];
  readonly ghost: number[] = [];
  readonly stuffs: Stuff[] = [];
  readonly names: string[] = [];
  readonly lines: Line[] = [];
  /** What belongs together and shares one dark line: the family of a part, by its name (its own name without its number, if none is told). */
  kin: Readonly<Record<string, string>> = {};
  family(name: string): string { const bare = name.replace(/[-\d]+$/, ''); return this.kin[name] ?? this.kin[bare] ?? bare; }
  private byName = new Map<string, number>();
  get count(): number { return this.m.length; }
  stuff(s: Stuff): number { return this.stuffs.push(s) - 1; }
  part(name: string): number { let n = this.byName.get(name); if (n === undefined) { n = this.names.push(name) - 1; this.byName.set(name, n); } return n; }
  tri(name: string, m: number, a: V3, b: V3, c: V3, o: Lay = {}, n?: readonly [V3, V3, V3], uv: readonly number[] = [0, 0, 1, 0, 0, 1]): void {
    const f = cross(sub(b, a), sub(c, a));
    if (len(f) < 1e-9) return;
    const g = norm(f), [na, nb, nc] = n ?? [g, g, g];
    this.P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.N.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
    this.U.push(uv[0], uv[1], uv[2], uv[3], uv[4], uv[5]);
    this.m.push(m); this.back.push(o.back ?? -1); this.of.push(this.part(name)); this.tag.push(o.tag ?? 0); this.ghost.push(o.ghost ? 1 : 0);
  }
  quad(name: string, m: number, a: V3, b: V3, c: V3, d: V3, o: Lay = {}, n?: readonly [V3, V3, V3, V3], u: readonly [number, number, number, number] = [0, 0, 1, 1]): void {
    const g = n ?? ((): readonly [V3, V3, V3, V3] => { const f = norm(cross(sub(c, a), sub(d, b))); return [f, f, f, f]; })();
    this.tri(name, m, a, b, c, o, [g[0], g[1], g[2]], [u[0], u[1], u[2], u[1], u[2], u[3]]);
    this.tri(name, m, a, c, d, o, [g[0], g[2], g[3]], [u[0], u[1], u[2], u[3], u[0], u[3]]);
  }
  /** One flat piece of any number of corners. */
  flat(name: string, m: number, pts: readonly V3[], o: Lay = {}): void { for (let i = 1; i < pts.length - 1; i++) this.tri(name, m, pts[0], pts[i], pts[i + 1], o); }
  /** A skin over rows of points; u along the rows' order, w along a row. Soft unless `hard`. `uv`: its own numbers for a point instead. */
  skin(name: string, m: number, rows: readonly (readonly V3[])[], o: Lay & { uv?: (i: number, j: number) => readonly [number, number] } = {}): void {
    const R = rows.length, C = rows[0].length, last = o.closed ? C : C - 1, P = (i: number, j: number): V3 => rows[i][((j % C) + C) % C];
    const N = o.hard ? null : rows.map((_, i) => rows[i].map((__, j) => {
      const dj = o.closed ? sub(P(i, j + 1), P(i, j - 1)) : sub(rows[i][Math.min(C - 1, j + 1)], rows[i][Math.max(0, j - 1)]);
      let di = sub(rows[Math.min(R - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]), nn = cross(di, dj);
      if (len(nn) < 1e-6) { di = sub(rows[Math.min(R - 1, i + 2)][j], rows[Math.max(0, i - 2)][j]); nn = cross(di, dj); }
      return norm(nn);
    }));
    const uv = o.uv ?? ((i: number, j: number): readonly [number, number] => [i / (R - 1), j / last]);
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < last; j++) {
      const k = (j + 1) % C, a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), [ua, wa] = uv(i, j), [ub, wb] = uv(i + 1, j), [uc, wc] = uv(i + 1, j + 1), [ud, wd] = uv(i, j + 1);
      this.tri(name, m, a, b, c, o, N ? [N[i][j], N[i + 1][j], N[i + 1][k]] : undefined, [ua, wa, ub, wb, uc, wc]);
      this.tri(name, m, a, c, d, o, N ? [N[i][j], N[i + 1][k], N[i][k]] : undefined, [ua, wa, uc, wc, ud, wd]);
    }
  }
  /** A limb along a line: `rx` its half-width toward `ref`, `ry` across, read along it; `n` round; `bump`: further out at an angle. */
  tube(name: string, m: number, pts: readonly V3[], rx: readonly number[], o: Lay & { ry?: readonly number[]; ref?: V3; n?: number; steps?: number; bump?: (t: number, deg: number) => number; square?: number; caps?: boolean; spin?: number } = {}): V3[][] {
    const n = o.n ?? 10, S = o.steps ?? Math.max(4, (pts.length - 1) * 5), q = even(pts, S), ry = o.ry ?? rx, ref = o.ref ?? [0, 0, 1], sq = o.square ?? 2;
    let X: V3 = norm(ref);
    const rows = q.map((p, i) => {
      const t = norm(sub(q[Math.min(S, i + 1)], q[Math.max(0, i - 1)]));
      // (the way its broad side faces is carried along the line, so that it never flips)
      const w0 = i === 0 ? ref : o.ref ? lerp3(X, ref, 0.35) : X;
      let x = sub(w0, mul(t, dot(w0, t)));
      if (len(x) < 0.05) x = sub(X, mul(t, dot(X, t)));
      X = norm(x, norm(cross(t, [0.3, 0.9, 0.2])));
      const Y = cross(t, X), k = i / S, a = read(rx, k), b = read(ry, k);
      return Array.from({ length: n }, (_, j) => {
        const deg = (j / n) * 360 + (o.spin ?? 0), c = Math.cos(deg * D), s = Math.sin(deg * D), r = Math.pow(Math.pow(Math.abs(c), sq) + Math.pow(Math.abs(s), sq), -1 / sq) * (1 + (o.bump?.(k, deg) ?? 0));
        return at3(p, X, c * a * r, Y, s * b * r);
      });
    });
    this.skin(name, m, rows, { ...o, closed: true });
    if (o.caps !== false) for (const [r, first] of [[rows[0], true], [rows[S], false]] as const) {
      const c = mul(r.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / n);
      for (let j = 0; j < n; j++) this.tri(name, m, c, r[first ? (j + 1) % n : j], r[first ? j : (j + 1) % n], o, undefined, [first ? 0 : 1, 0.5, first ? 0 : 1, 0.5, first ? 0 : 1, 0.5]);
    }
    return rows;
  }
  /** Dots along a line laid on the part `name`: seen where that part is seen, within `loose` of it toward the eye or away. */
  line(name: string, pts: readonly V3[], how: LineHow, loose = 1.2): void { this.lines.push({ part: this.part(name), pts, how, loose }); }
}

// ---- THE SCULPTOR: forms that grow into each other --------------------------------------------------------------------------------------------
/** How far a place is from a form's skin (inside: less than nothing). */
export type Form = (x: number, y: number, z: number) => number;
export const ball = (c: V3, r: number): Form => (x, y, z) => Math.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r;
/** An egg: half-lengths along three ways of its own. */
export function egg(c: V3, r: V3, w: Rot = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]): Form {
  const [a, b, d] = w, least = Math.min(r[0], r[1], r[2]);
  return (x, y, z) => {
    const px = x - c[0], py = y - c[1], pz = z - c[2], u = (px * a[0] + py * a[1] + pz * a[2]) / r[0], v = (px * b[0] + py * b[1] + pz * b[2]) / r[1], q = (px * d[0] + py * d[1] + pz * d[2]) / r[2];
    const k = Math.sqrt(u * u + v * v + q * q);
    if (k < 1e-6) return -least;
    const g = Math.sqrt((u / r[0]) ** 2 + (v / r[1]) ** 2 + (q / r[2]) ** 2);
    return (k * (k - 1)) / g;
  };
}
/** A limb: round, `ra` thick at `a` and `rb` at `b`; `flat`: how much thinner along the way `n` (1: round). */
export function limb(a: V3, b: V3, ra: number, rb: number, n?: V3, flat = 1): Form {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz || 1e-9, f = 1 / flat - 1;
  return (x, y, z) => {
    let px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * bx + py * by + pz * bz) / l2);
    px -= bx * t; py -= by * t; pz -= bz * t;
    if (n) { const k = (px * n[0] + py * n[1] + pz * n[2]) * f; px += n[0] * k; py += n[1] * k; pz += n[2] * k; return (Math.sqrt(px * px + py * py + pz * pz) - ra - (rb - ra) * t) * (flat < 1 ? Math.max(flat, 0.45) : 1); }
    return Math.sqrt(px * px + py * py + pz * pz) - ra - (rb - ra) * t;
  };
}
/** Limbs end to end along a line, their thickness read along it. */
export function bent(pts: readonly V3[], r: readonly number[], steps = 0, n?: V3, flat = 1): Form {
  const q = steps ? even(pts, steps) : pts, L = q.length - 1, fs = q.slice(1).map((p, i) => limb(q[i], p, read(r, i / L), read(r, (i + 1) / L), n, flat));
  return (x, y, z) => { let d = 1e9; for (const f of fs) d = Math.min(d, f(x, y, z)); return d; };
}
/** A block with its edges rounded by `r`: half-lengths along three ways of its own. */
export function block(c: V3, h: V3, w: Rot, r = 0.5): Form {
  const [a, b, d] = w;
  return (x, y, z) => {
    const px = x - c[0], py = y - c[1], pz = z - c[2], u = Math.abs(px * a[0] + py * a[1] + pz * a[2]) - h[0] + r, v = Math.abs(px * b[0] + py * b[1] + pz * b[2]) - h[1] + r, q = Math.abs(px * d[0] + py * d[1] + pz * d[2]) - h[2] + r;
    return Math.sqrt(Math.max(u, 0) ** 2 + Math.max(v, 0) ** 2 + Math.max(q, 0) ** 2) + Math.min(Math.max(u, v, q), 0) - r;
  };
}
/** Everything on that side of a plane through `c` that `n` points away from. */
export const behind = (c: V3, n: V3): Form => (x, y, z) => (x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2];
/** Grown together, `k` wide at the joint. */
export const grow = (k: number, ...fs: Form[]): Form => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) { const e = fs[i](x, y, z), h = Math.max(k - Math.abs(d - e), 0) / (k || 1e-9); d = Math.min(d, e) - h * h * k * 0.25; } return d; };
/** `a` with `b` cut out of it, the edge `k` round. */
export const cutOut = (k: number, a: Form, ...bs: Form[]): Form => (x, y, z) => { let d = a(x, y, z); for (const b of bs) { const e = -b(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / (k || 1e-9); d = Math.max(d, e) + h * h * k * 0.25; } return d; };
/** Only what is in both. */
export const both = (k: number, a: Form, ...bs: Form[]): Form => (x, y, z) => { let d = a(x, y, z); for (const b of bs) { const e = b(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / (k || 1e-9); d = Math.max(d, e) + h * h * k * 0.25; } return d; };
/** Thicker by a number, or by a number of its own at each place. */
export const fatter = (f: Form, by: number | Form): Form => (typeof by === 'number' ? (x, y, z) => f(x, y, z) - by : (x, y, z) => f(x, y, z) - by(x, y, z));

/** THE SKIN OF A FORM, found in a box of cells `cell` wide and laid as one part. The light turns softly over it. `uv`: two numbers of its own for a place. */
export function lay(c: Clay, name: string, m: number, f: Form, lo: V3, hi: V3, cell = 0.6, o: Lay & { uv?: (p: V3) => readonly [number, number]; matOf?: (p: V3) => number } = {}): void {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, B = 4;
  const val = new Float32Array(nx * ny * nz).fill(1e3), at = (i: number, j: number, k: number): number => (k * ny + j) * nx + i;
  // (only the blocks its skin may pass through are asked in full)
  const half = (B * cell * Math.sqrt(3)) / 2;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const d = f(lo[0] + (I + B / 2) * cell, lo[1] + (J + B / 2) * cell, lo[2] + (K + B / 2) * cell);
    const far = Math.abs(d) > half * 1.9 + cell;
    for (let k = K; k < Math.min(nz, K + B); k++) for (let j = J; j < Math.min(ny, J + B); j++) for (let i = I; i < Math.min(nx, I + B); i++) val[at(i, j, k)] = far ? d : f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  }
  // (one point in every cell the skin passes through, at the middle of where it crosses the cell's edges)
  const id = new Int32Array(nx * ny * nz).fill(-1), pts: V3[] = [], ns: V3[] = [], e = cell * 0.35;
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [val[at(i, j, k)], val[at(i + 1, j, k)], val[at(i, j + 1, k)], val[at(i + 1, j + 1, k)], val[at(i, j, k + 1)], val[at(i + 1, j, k + 1)], val[at(i, j + 1, k + 1)], val[at(i + 1, j + 1, k + 1)]];
    let s = 0;
    for (let q = 0; q < 8; q++) if (v[q] < 0) s |= 1 << q;
    if (s === 0 || s === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) { if (v[a] < 0 === v[b] < 0) continue; const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let p: V3 = [lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (k + z / n) * cell];
    const g = (q: V3): V3 => norm([f(q[0] + e, q[1], q[2]) - f(q[0] - e, q[1], q[2]), f(q[0], q[1] + e, q[2]) - f(q[0], q[1] - e, q[2]), f(q[0], q[1], q[2] + e) - f(q[0], q[1], q[2] - e)]);
    const g0 = g(p), off = clamp(f(p[0], p[1], p[2]), -cell * 0.5, cell * 0.5);
    p = at3(p, g0, -off);
    id[at(i, j, k)] = pts.length;
    pts.push(p); ns.push(g(p));
  }
  const four = (a: number, b: number, c2: number, d: number, flip: boolean): void => {
    if (a < 0 || b < 0 || c2 < 0 || d < 0) return;
    const w = flip ? [a, d, c2, b] : [a, b, c2, d], U = w.map((q) => o.uv?.(pts[q]) ?? [0, 0]), mm = o.matOf ? o.matOf(pts[w[0]]) : m;
    c.tri(name, mm, pts[w[0]], pts[w[1]], pts[w[2]], o, [ns[w[0]], ns[w[1]], ns[w[2]]], [U[0][0], U[0][1], U[1][0], U[1][1], U[2][0], U[2][1]]);
    c.tri(name, mm, pts[w[0]], pts[w[2]], pts[w[3]], o, [ns[w[0]], ns[w[2]], ns[w[3]]], [U[0][0], U[0][1], U[2][0], U[2][1], U[3][0], U[3][1]]);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = val[at(i, j, k)] < 0;
    if (v !== val[at(i + 1, j, k)] < 0) four(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v);
    if (v !== val[at(i, j + 1, k)] < 0) four(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v);
    if (v !== val[at(i, j, k + 1)] < 0) four(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v);
  }
}

// ---- CLOTH THAT HANGS --------------------------------------------------------------------------------------------------------------------------
export interface Solid { a: V3; b: V3; ra: number; rb: number }
export interface Hang {
  /** Threads across and down. */
  nu: number; nv: number;
  /** Where each crossing begins (u across, v down, 0 to 1), and its place on the cloth laid flat, in lengths. */
  from: (u: number, v: number) => V3;
  flat: (u: number, v: number) => readonly [number, number];
  /** What holds it: a crossing's place, or null where it is free. */
  held: (i: number, j: number) => V3 | null;
  /** What it may not go into; the floor under it. */
  solids?: readonly Solid[]; floor?: number;
  /** Its weight; the water it moves in: which way it goes at a place and a moment; how strongly that takes the cloth along (across its face, and along it). */
  weight?: number; water?: (p: V3, t: number) => V3; face?: number; along?: number;
  /** How stiff it is against bending (0 silk, 1 a heavy mantle). */
  stiff?: number;
  /** Seconds, steps a second; how often each step is mended. */
  secs?: number; rate?: number; mend?: number;
  /** Made calmer at the end: so many times each crossing goes toward the middle of those round it. */
  calm?: number;
  /** Keeps layers of it apart by this much (0: not asked). */
  apart?: number;
}
/** The cloth after it has hung: rows down, crossings across. */
export function hang(h: Hang): V3[][] {
  const { nu, nv } = h, n = (nu + 1) * (nv + 1), id = (i: number, j: number): number => j * (nu + 1) + i;
  const x = new Float64Array(n * 3), v = new Float64Array(n * 3), w = new Float64Array(n).fill(1);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = id(i, j), s = h.held(i, j), p = s ?? h.from(i / nu, j / nv); x[k * 3] = p[0]; x[k * 3 + 1] = p[1]; x[k * 3 + 2] = p[2]; if (s) w[k] = 0; }
  const A: number[] = [], B: number[] = [], L: number[] = [], S: number[] = [];
  const tie = (i: number, j: number, i2: number, j2: number, s: number): void => { if (i2 < 0 || j2 < 0 || i2 > nu || j2 > nv) return; const a = h.flat(i / nu, j / nv), b = h.flat(i2 / nu, j2 / nv); A.push(id(i, j)); B.push(id(i2, j2)); L.push(Math.hypot(a[0] - b[0], a[1] - b[1])); S.push(s); };
  const st = h.stiff ?? 0.3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { tie(i, j, i + 1, j, 1); tie(i, j, i, j + 1, 1); tie(i, j, i + 1, j + 1, 0.35); tie(i + 1, j, i, j + 1, 0.35); }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { tie(i, j, i + 2, j, 0.02 + 0.3 * st); tie(i, j, i, j + 2, 0.02 + 0.3 * st); if (st > 0.2) { tie(i, j, i + 4, j, 0.12 * st); tie(i, j, i, j + 4, 0.12 * st); } }
  const M = A.length, rate = h.rate ?? 90, dt = 1 / rate, steps = Math.round((h.secs ?? 5) * rate), mend = h.mend ?? 6, g = h.weight ?? 60, sol = h.solids ?? [], face = h.face ?? 3, along = h.along ?? 0.6;
  const old = new Float64Array(n * 3);
  const keepOff = (): void => {
    for (let k = 0; k < n; k++) {
      if (!w[k]) continue;
      const q = k * 3;
      if (h.floor !== undefined && x[q + 2] < h.floor) { x[q + 2] = h.floor; x[q] += (old[q] - x[q]) * 0.4; x[q + 1] += (old[q + 1] - x[q + 1]) * 0.4; }
      for (const s of sol) {
        const bx = s.b[0] - s.a[0], by = s.b[1] - s.a[1], bz = s.b[2] - s.a[2], px = x[q] - s.a[0], py = x[q + 1] - s.a[1], pz = x[q + 2] - s.a[2];
        const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9)), dx = px - bx * t, dy = py - by * t, dz = pz - bz * t, r = s.ra + (s.rb - s.ra) * t, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < r && d > 1e-6) { const m = (r - d) / d; x[q] += dx * m; x[q + 1] += dy * m; x[q + 2] += dz * m; }
      }
    }
  };
  for (let s = 0; s < steps; s++) {
    const T = s * dt;
    // (the water: it takes the cloth along where it meets its face)
    if (h.water) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = id(i, j);
      if (!w[k]) continue;
      const a = id(Math.max(0, i - 1), j) * 3, b = id(Math.min(nu, i + 1), j) * 3, c = id(i, Math.max(0, j - 1)) * 3, d = id(i, Math.min(nv, j + 1)) * 3, q = k * 3;
      const nn = norm(cross([x[b] - x[a], x[b + 1] - x[a + 1], x[b + 2] - x[a + 2]], [x[d] - x[c], x[d + 1] - x[c + 1], x[d + 2] - x[c + 2]]), [0, 0, 0]), f = h.water([x[q], x[q + 1], x[q + 2]], T);
      const rx = f[0] - v[q], ry = f[1] - v[q + 1], rz = f[2] - v[q + 2], e = (rx * nn[0] + ry * nn[1] + rz * nn[2]) * (face - along);
      v[q] += (nn[0] * e + rx * along) * dt; v[q + 1] += (nn[1] * e + ry * along) * dt; v[q + 2] += (nn[2] * e + rz * along) * dt;
    }
    for (let k = 0; k < n; k++) { const q = k * 3; old[q] = x[q]; old[q + 1] = x[q + 1]; old[q + 2] = x[q + 2]; if (!w[k]) continue; v[q + 2] -= g * dt; x[q] += v[q] * dt; x[q + 1] += v[q + 1] * dt; x[q + 2] += v[q + 2] * dt; }
    for (let it = 0; it < mend; it++) {
      for (let c0 = 0; c0 < M; c0++) {
        const c = it & 1 ? M - 1 - c0 : c0, a = A[c], b = B[c], wa = w[a], wb = w[b];
        if (wa + wb === 0) continue;
        const p = a * 3, q = b * 3, dx = x[q] - x[p], dy = x[q + 1] - x[p + 1], dz = x[q + 2] - x[p + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
        const f = ((d - L[c]) / d) * S[c] / (wa + wb);
        x[p] += dx * f * wa; x[p + 1] += dy * f * wa; x[p + 2] += dz * f * wa; x[q] -= dx * f * wb; x[q + 1] -= dy * f * wb; x[q + 2] -= dz * f * wb;
      }
      keepOff();
    }
    if (h.apart && s % 3 === 0) spread(x, w, n, nu, h.apart);
    for (let k = 0; k < n * 3; k++) v[k] = ((x[k] - old[k]) / dt) * 0.996;
  }
  for (let c = 0; c < (h.calm ?? 1); c++) {
    const was = x.slice();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = id(i, j);
      if (!w[k]) continue;
      const near = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a <= nu && b <= nv), side = i === 0 || i === nu, end = j === 0 || j === nv;
      const use = side && !end ? near.filter(([a]) => a === i) : end && !side ? near.filter(([, b]) => b === j) : side && end ? [] : near;
      if (use.length) for (let q = 0; q < 3; q++) x[k * 3 + q] += (use.reduce((t, [a, b]) => t + was[id(a, b) * 3 + q], 0) / use.length - was[k * 3 + q]) * 0.5;
    }
    keepOff();
  }
  return Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (__, i): V3 => { const k = id(i, j) * 3; return [x[k], x[k + 1], x[k + 2]]; }));
}
/** Crossings of far apart threads that have come too near each other, pushed off. */
function spread(x: Float64Array, w: Float64Array, n: number, nu: number, r: number): void {
  const box = new Map<number, number[]>(), key = (a: number, b: number, c: number): number => (a * 73856093) ^ (b * 19349663) ^ (c * 83492791), cell = (q: number): number => Math.floor(x[q] / r);
  for (let k = 0; k < n; k++) { const h = key(cell(k * 3), cell(k * 3 + 1), cell(k * 3 + 2)); const l = box.get(h); if (l) l.push(k); else box.set(h, [k]); }
  for (let k = 0; k < n; k++) {
    const a = k * 3, cx = cell(a), cy = cell(a + 1), cz = cell(a + 2), ki = k % (nu + 1), kj = Math.floor(k / (nu + 1));
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) for (const m of box.get(key(cx + i, cy + j, cz + l)) ?? []) {
      if (m <= k || (Math.abs((m % (nu + 1)) - ki) < 3 && Math.abs(Math.floor(m / (nu + 1)) - kj) < 3)) continue;
      const b = m * 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d >= r || d < 1e-6) continue;
      const s = w[k] + w[m];
      if (!s) continue;
      const f = ((r - d) / d / s) * 0.5;
      x[a] -= dx * f * w[k]; x[a + 1] -= dy * f * w[k]; x[a + 2] -= dz * f * w[k]; x[b] += dx * f * w[m]; x[b + 1] += dy * f * w[m]; x[b + 2] += dz * f * w[m];
    }
  }
}

// ---- the picture -----------------------------------------------------------------------------------------------------------------------------
/** A picture laid by hand on a place of her: a face. Rows of letters, each a colour of `ink`; `.` leaves what is there, `-` takes it away. (`x`, `y`): the letter that lies on the place. */
export interface Stamp { on: V3; x: number; y: number; rows: readonly string[]; ink: Readonly<Record<string, string>>; /** Only over these parts (all, if not said). */ over?: RegExp; /** Lies on nothing nearer than its place by more than this. */ near?: number }
/** Where she is seen from: turned `spin` degrees to her left from facing down and to the right (-90: down and to the left; -135: to the left; 180: away, up and to the left); her floor point at (`ax`, `ay`). */
export interface View { spin: number; w: number; h: number; ax: number; ay: number }
export interface Painted { px: Px; part: Int32Array; stuff: Int32Array; tone: Int8Array; z: Float32Array; names: readonly string[]; at: (p: V3) => readonly [number, number] }

const S = 4;
/** Where the light comes from, by the picture: right, toward the eye along the floor, up. */
export const SUN: V3 = norm([-0.62, 0.44, 0.65]);
const LS = 3.5, SKY = 1.6;
/** The thin dark line of all heroes; how much nearer a part must be to end before another (dots); how short a bit of it is none. */
export const INK: RGB = [0x12, 0x0f, 0x2c];
const STEP = 0.7, BIT = 4;
/** A hole in the floor: its dark, and the near lip of it. */
const HOLE: readonly RGB[] = [[0x0a, 0x08, 0x18], [0x24, 0x1f, 0x3c]];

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
  constructor(P: readonly number[], use: readonly number[], readonly way: V3, private k: number) {
    this.x = norm(cross(Math.abs(way[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], way)); this.y = cross(way, this.x);
    const [xa, xb, xc] = this.x, [ya, yb, yc] = this.y, [wa, wb, wc] = way;
    let u1 = -1e9, v1 = -1e9;
    for (const t of use) for (let c = 0; c < 9; c += 3) { const i = t * 9 + c, u = P[i] * xa + P[i + 1] * xb + P[i + 2] * xc, v = P[i] * ya + P[i + 1] * yb + P[i + 2] * yc; if (u < this.u0) this.u0 = u; if (u > u1) u1 = u; if (v < this.v0) this.v0 = v; if (v > v1) v1 = v; }
    this.w = Math.ceil((u1 - this.u0) * k) + 5; const h = Math.ceil((v1 - this.v0) * k) + 5, w = this.w, u0 = this.u0, v0 = this.v0;
    const m = (this.m = new Float32Array(w * h).fill(-1e9)), q = new Float64Array(9);
    const put: Put = (i, z) => { if (z > m[i]) m[i] = z; };
    for (const t of use) {
      for (let c = 0; c < 9; c += 3) { const i = t * 9 + c; q[c] = (P[i] * xa + P[i + 1] * xb + P[i + 2] * xc - u0) * k + 2; q[c + 1] = (P[i] * ya + P[i + 1] * yb + P[i + 2] * yc - v0) * k + 2; q[c + 2] = P[i] * wa + P[i + 1] * wb + P[i + 2] * wc; }
      fill(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8], w, h, put);
    }
  }
  free(p: V3, bias: number): boolean {
    const i = Math.floor((dot(p, this.y) - this.v0) * this.k + 2) * this.w + Math.floor((dot(p, this.x) - this.u0) * this.k + 2);
    return !(this.m[i] > dot(p, this.way) + bias);
  }
}
/** Forty ways of the sky, evenly strewn, more from above. */
const WAYS: readonly V3[] = Array.from({ length: 40 }, (_, i) => { const z = 1 - ((i + 0.5) / 40) * 1.35, r = Math.sqrt(Math.max(0, 1 - z * z)), a = i * 2.399963; return norm([Math.cos(a) * r, Math.sin(a) * r, z]); });

export interface Light {
  /** A second, cold light: from where by the picture (right, toward the eye, up), how strong. */
  back?: { from: V3; k: number }; sun?: V3;
  /** The whole of her as one form: that much lighter toward the light, darker away, round a place, this many dots wide. */
  form?: { c: V3; r: number; k: number };
  /** Things that burn and light what faces them: a line, how far, how strong; the colours they give, dark to light. */
  lamps?: readonly { a: V3; b: V3; r: number; k: number; hue: readonly RGB[] }[];
  /** Where the floor has broken open under something: the middle of each hole, its half-width in dots, a number of its own. Dark, ragged, under everything, no edge of light in it. */
  holes?: readonly { c: V3; r: number; seed: number }[];
}

export function paint(clay: Clay, v: View, stamps: readonly Stamp[] = [], light: Light = {}, rim: string | null = FRIEND_RIM, lined = true): Painted {
  const { w: W, h: H, ax, ay } = v, view = `turn${v.spin}` as 'front', N = W * H, { P, U, m: MM, back: BB, of: OF, tag: TG, ghost: GH } = clay, NN = clay.N, n0 = clay.count;
  const e0 = project([1, 0, 0], view), e1 = project([0, 1, 0], view), e2 = project([0, 0, 1], view), rows: [V3, V3, V3] = [[e0[0], e1[0], e2[0]], [e0[1], e1[1], e2[1]], [e0[2], e1[2], e2[2]]];
  const right = norm([rows[0][0], rows[0][1], 0]), toward = norm([rows[1][0], rows[1][1], 0]), way = (f: V3): V3 => norm(add(mul(right, f[0]), add(mul(toward, f[1]), [0, 0, f[2]])));
  const eye = norm(add(mul(toward, Math.sqrt(0.75)), [0, 0, 0.5])), upP = norm(add(mul(toward, -0.5), [0, 0, Math.sqrt(0.75)]));
  const at = (p: V3): readonly [number, number] => [ax + dot(rows[0], p), ay + dot(rows[1], p)], near = (p: V3): number => dot(rows[2], p);
  const L = way(light.sun ?? SUN), half = norm(add(L, eye)), B = light.back ? way(light.back.from) : null;
  // ---- sixteen places a dot
  const sw = W * S, sh = H * S, Z = new Float32Array(sw * sh).fill(-Infinity), T = new Int32Array(sw * sh).fill(-1), Uu = new Float32Array(sw * sh), Vv = new Float32Array(sw * sh);
  const [r0, r1, r2] = rows, Q = new Float64Array(9);
  for (let t = 0; t < n0; t++) {
    if (GH[t]) continue;
    for (let c = 0; c < 9; c += 3) { const i = t * 9 + c, a = P[i], b = P[i + 1], d = P[i + 2]; Q[c] = (ax + a * r0[0] + b * r0[1] + d * r0[2]) * S; Q[c + 1] = (ay + a * r1[0] + b * r1[1] + d * r1[2]) * S; Q[c + 2] = a * r2[0] + b * r2[1] + d * r2[2]; }
    fill(Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], Q[6], Q[7], Q[8], sw, sh, (i, z, u, w) => { if (z > Z[i]) { Z[i] = z; T[i] = t; Uu[i] = u; Vv[i] = w; } });
  }
  const casts: number[] = [];
  for (let t = 0; t < n0; t++) if (!clay.stuffs[MM[t]].glows && clay.stuffs[MM[t]].casts !== false) casts.push(t);
  const sun = new Seen(P, casts, L, LS), sky = WAYS.map((d) => new Seen(P, casts, d, SKY)), glow = B ? new Seen(casts.length ? P : [], casts, B, 2.5) : null;
  // ---- each dot: whose it is, how much light it has
  const part = new Int32Array(N).fill(-1), stuff = new Int32Array(N).fill(-1), z1 = new Float32Array(N).fill(-Infinity), val = new Float32Array(N), who = new Int32Array(N).fill(-1), lit = new Float32Array(N), open = new Float32Array(N), nrm: V3[] = new Array(N), here: V3[] = new Array(N);
  const votes = new Map<number, number>(), heart = light.form ? at(light.form.c) : null, sl = Math.hypot(SUN[0], SUN[2]);
  const flipOf = new Int8Array(n0);
  for (let t = 0; t < n0; t++) { const i = t * 9; flipOf[t] = (NN[i] + NN[i + 3] + NN[i + 6]) * eye[0] + (NN[i + 1] + NN[i + 4] + NN[i + 7]) * eye[1] + (NN[i + 2] + NN[i + 5] + NN[i + 8]) * eye[2] < 0 ? 1 : 0; }
  const matOf = (t: number): number => (BB[t] >= 0 && flipOf[t] ? BB[t] : MM[t]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    votes.clear();
    let all = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const t = T[(y * S + j) * sw + x * S + i];
      if (t < 0) continue;
      const m = matOf(t), b = clay.stuffs[m].bold ?? 1, key = OF[t] * 256 + m;
      all += b;
      votes.set(key, (votes.get(key) ?? 0) + b);
    }
    if (all < 7.5) continue;
    let best = -1, most = 0;
    for (const [q, c] of votes) if (c > most) { most = c; best = q; }
    const m = best % 256, s = clay.stuffs[m], k = y * W + x;
    let sum = 0, cnt = 0, suns = 0, zz = 0, mid = -1, md = 1e9, nx = 0, ny = 0, nz = 0, px = 0, py = 0, pz = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = (y * S + j) * sw + x * S + i, t = T[q];
      if (t < 0 || OF[t] * 256 + matOf(t) !== best) continue;
      const u = Uu[q], w = Vv[q], r = 1 - u - w, a = t * 9, f = flipOf[t] ? -1 : 1;
      const nn = norm([(NN[a] * r + NN[a + 3] * u + NN[a + 6] * w) * f, (NN[a + 1] * r + NN[a + 4] * u + NN[a + 7] * w) * f, (NN[a + 2] * r + NN[a + 5] * u + NN[a + 8] * w) * f]);
      const pp: V3 = [P[a] * r + P[a + 3] * u + P[a + 6] * w, P[a + 1] * r + P[a + 4] * u + P[a + 7] * w, P[a + 2] * r + P[a + 5] * u + P[a + 8] * w], nl = dot(nn, L);
      if (nl > 0) { if (sun.free(at3(pp, nn, 0.35), 0.35 + 0.8 * (1 - nl))) { sum += nl; suns++; } else sum += nl * (s.through ?? 0); }
      cnt++; zz += Z[q]; nx += nn[0]; ny += nn[1]; nz += nn[2]; px += pp[0]; py += pp[1]; pz += pp[2];
      const e = (i - 1.5) ** 2 + (j - 1.5) ** 2;
      if (e < md) { md = e; mid = q; }
    }
    const n = norm([nx, ny, nz]), pt: V3 = [px / cnt, py / cnt, pz / cnt];
    let a = 0, b = 0;
    if (!s.glows) for (let i = 0; i < WAYS.length; i++) { const c = dot(n, WAYS[i]); if (c <= 0.02) continue; const g = c * (0.55 + 0.45 * WAYS[i][2]); b += g; if (sky[i].free(at3(pt, n, 0.8), 0.9 + 0.8 * (1 - c))) a += g; }
    const o = b > 0 ? a / b : 1, lamp = B && glow ? Math.max(0, dot(n, B)) * (glow.free(at3(pt, n, 0.4), 0.6) ? 1 : 0.1) * (light.back as { k: number }).k : 0;
    part[k] = Math.floor(best / 256); stuff[k] = m; z1[k] = zz / cnt; who[k] = mid; lit[k] = suns / cnt; open[k] = o; nrm[k] = n; here[k] = pt;
    let q = 0.64 * (s.sun ?? 1) * (sum / cnt) + (s.sky ?? 1) * o * (0.2 + 0.13 * n[2] + 0.05 * dot(n, eye)) + lamp;
    if (s.steel) {
      // (what a polished plate throws back: the way the eye's look goes on from it: a bright sky to the left and above, a dark land along the horizon, a paler floor under it)
      const d2 = 2 * dot(n, eye), rf: V3 = [n[0] * d2 - eye[0], n[1] * d2 - eye[1], n[2] * d2 - eye[2]], up = rf[2], side = -dot(rf, right);
      const thrown = up > 0.1 ? 0.34 + 0.5 * sm((up - 0.1) / 0.5) * (0.55 + 0.45 * sm((side + 0.5) / 1.1)) + 0.34 * sm((dot(rf, L) - 0.82) / 0.14) : up > -0.3 ? 0.05 + 0.1 * sm(side) : 0.17 + 0.16 * sm((-up - 0.3) / 0.6);
      q = mixn(q, thrown * (0.35 + 0.65 * o) * (0.5 + 0.5 * Math.max(lit[k], 0.25)), s.steel);
    }
    if (light.form && heart) q += light.form.k * clamp(((x - heart[0]) * SUN[0] - (y - heart[1]) * SUN[2]) / sl / light.form.r, -1, 1) * 0.5;
    if (s.gloss !== undefined && suns * 2 > cnt && dot(n, half) > s.gloss) q += (s.shine ?? 1) / s.ramp.length;
    val[k] = (s.lift ?? 0) + q * (s.gain ?? 1);
  }
  // ---- calmer: a dot's light leans to its own part's round it (never over an edge)
  let calm = val.slice();
  for (let pass = 0; pass < 2; pass++) {
    const was = calm; calm = was.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || clay.stuffs[stuff[k]].glows) continue;
      let s = was[k] * 2, c = 2;
      for (const j of [k - 1, k + 1, k - W, k + W]) if (part[j] === part[k] && stuff[j] === stuff[k] && Math.abs(was[j] - was[k]) < 0.11 && dot(nrm[j], nrm[k]) > 0.8) { s += was[j]; c++; }
      calm[k] = s / c;
    }
  }
  // ---- its tone
  const tone = new Int8Array(N).fill(-1), mark = new Uint8Array(N), ink = new Int32Array(N).fill(-1);
  const step = (s: Stuff, q: number): number => { if (!s.cuts) return Math.floor(q * s.ramp.length); let t = 0; while (t < s.cuts.length && q >= s.cuts[t]) t++; return t; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (part[k] < 0) continue;
    const s = clay.stuffs[stuff[k]], n = s.ramp.length;
    let t = s.glows ? n >> 1 : clamp(step(s, calm[k]), s.least ?? 0, s.most ?? n - 1);
    ink[k] = stuff[k];
    if (s.rim && !s.glows && lit[k] > 0.5) for (const j of [x > 0 ? k - 1 : -1, y > 0 ? k - W : -1]) if (j >= 0 && (part[j] < 0 || (part[j] !== part[k] && z1[k] - z1[j] > 1.2))) { t = Math.min(n - 1, t + s.rim); break; }
    if (s.paint) {
      const q = who[k], g = T[q] * 6, u = Uu[q], w = Vv[q], r = 1 - u - w, nn = nrm[k];
      const got = s.paint({ v: calm[k], u: U[g] * r + U[g + 2] * u + U[g + 4] * w, w: U[g + 1] * r + U[g + 3] * u + U[g + 5] * w, p: here[k], n: nn, e: [dot(nn, right), dot(nn, upP), dot(nn, eye)], tag: TG[T[q]], x, y, lit: lit[k], sky: open[k] });
      if (typeof got === 'number') t = clamp(t + got, 0, n - 1);
      else if (got) { mark[k] = 1; if (got.length === 2) { ink[k] = got[1]; t = clamp(got[0], 0, clay.stuffs[got[1]].ramp.length - 1); } else t = clamp(got[0], 0, n - 1); }
    }
    tone[k] = t;
  }
  // ---- no crumbs
  const EIGHT = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1];
  const crumbs = (): void => {
    const seen = new Uint8Array(N), small: number[][] = [], biggest = new Map<number, number>();
    for (let k0 = 0; k0 < N; k0++) {
      if (seen[k0] || part[k0] < 0 || mark[k0]) continue;
      const own = [k0]; seen[k0] = 1;
      for (let i = 0; i < own.length; i++) for (const d of [-1, 1, -W, W]) { const j = own[i] + d; if (j < 0 || j >= N || seen[j] || mark[j] || part[j] !== part[k0] || ink[j] !== ink[k0] || tone[j] !== tone[k0]) continue; seen[j] = 1; own.push(j); }
      const id = part[k0] * 256 + ink[k0];
      biggest.set(id, Math.max(biggest.get(id) ?? 0, own.length));
      if (own.length < (clay.stuffs[ink[k0]].whole ?? 5)) small.push(own);
    }
    small.sort((a, b) => a.length - b.length);
    for (const own of small) {
      if (own.length === biggest.get(part[own[0]] * 256 + ink[own[0]])) continue;
      const mine = new Set(own), v2 = new Map<number, number>();
      for (const k of own) for (const d of [-1, 1, -W, W]) { const j = k + d; if (j >= 0 && j < N && !mine.has(j) && !mark[j] && part[j] === part[k] && ink[j] === ink[k]) v2.set(tone[j], (v2.get(tone[j]) ?? 0) + 1); }
      let to = -1, most = 0; const was = tone[own[0]];
      for (const [t, c] of v2) if (c > most || (c === most && Math.abs(t - was) < Math.abs(to - was))) { most = c; to = t; }
      if (to >= 0) for (const k of own) tone[k] = to;
    }
  };
  crumbs();
  // (the edge of a patch: a dot that sticks out of it, or a notch in it, goes with most of the eight round it)
  for (let pass = 0; pass < 2; pass++) {
    const was = tone.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || mark[k] || clay.stuffs[ink[k]].glows) continue;
      let same = 0, all = 0; const v2 = new Map<number, number>();
      for (const d of EIGHT) { const j = k + d; if (part[j] !== part[k] || ink[j] !== ink[k] || mark[j]) continue; all++; if (was[j] === was[k]) same++; else v2.set(was[j], (v2.get(was[j]) ?? 0) + 1); }
      if (all < 6 || same > 2) continue;
      for (const [t, c] of v2) if (c >= 5) tone[k] = t;
    }
  }
  crumbs();
  // ---- THE DARK LINE where one part ends before another: on the farther of the two; a bit of it is none
  const fam = clay.names.map((n) => clay.family(n)), ruled = new Uint8Array(N);
  if (lined) {
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || clay.stuffs[stuff[k]].glows) continue;
      for (const j of [k - 1, k + 1, k - W, k + W]) if (part[j] >= 0 && fam[part[j]] !== fam[part[k]] && !clay.stuffs[stuff[j]].glows && z1[j] - z1[k] > STEP) { ruled[k] = 1; break; }
    }
    for (let k0 = 0; k0 < N; k0++) {
      if (ruled[k0] !== 1) continue;
      const own = [k0]; ruled[k0] = 2;
      for (let i = 0; i < own.length; i++) for (const d of EIGHT) if (ruled[own[i] + d] === 1) { ruled[own[i] + d] = 2; own.push(own[i] + d); }
      if (own.length < BIT) for (const k of own) ruled[k] = 0;
    }
  }
  // ---- WITHIN A FAMILY FORMS PART BY LIGHT AND SHADE: where a nearer form ends before one about as light, the farther goes down in its own colour along the edge
  const lum = (m: number, t: number): number => { const c = clay.stuffs[m].ramp[t]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
  {
    const was = tone.slice(), down: [number, number][] = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (part[k] < 0 || clay.stuffs[ink[k]].glows || mark[k] || ruled[k]) continue;
      const most = clay.stuffs[ink[k]].part ?? 1;
      if (!most) continue;
      let need = 0;
      for (const [d, side] of [[-1, 1], [-W, 1], [1, 0], [W, 0]] as const) {
        const j = k + d;
        if (part[j] < 0 || part[j] === part[k] || (lined && fam[part[j]] !== fam[part[k]]) || clay.stuffs[ink[j]].glows || z1[j] - z1[k] < (side ? 0.5 : 1.4)) continue;
        if (Math.abs(lum(ink[j], was[j]) - lum(ink[k], was[k])) < 26 && was[k] > 0) need = Math.max(need, side ? most : Math.max(1, most - 1));
      }
      if (need) down.push([k, Math.max(0, was[k] - need)]);
    }
    for (const [k, t] of down) tone[k] = t;
  }
  // ---- lines laid on a form
  for (const l of clay.lines) {
    const pts = l.pts.map((p) => { const [x, y] = at(p); return [x, y, near(p)] as const; }), laid = new Set<number>();
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0, q0] = pts[i - 1], [x1, y1, q1] = pts[i], steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let q = 0; q <= steps; q++) {
        const t = q / steps, x = Math.floor(x0 + (x1 - x0) * t), y = Math.floor(y0 + (y1 - y0) * t), k = y * W + x;
        if (x < 0 || y < 0 || x >= W || y >= H || laid.has(k) || ruled[k] || part[k] !== l.part || Math.abs(z1[k] - (q0 + (q1 - q0) * t)) > l.loose) continue;
        laid.add(k);
        if (l.how.ink !== undefined) ink[k] = l.how.ink;
        const top = clay.stuffs[ink[k]].ramp.length - 1;
        const was = tone[k], add0 = l.how.add ?? 0, to = l.how.to;
        tone[k] = clamp(l.how.tone ?? (to === undefined ? was + add0 : add0 < 0 ? Math.min(was + add0, to) : was + add0 >= to ? was + add0 : was >= to - 2 ? to : was), 0, top);
      }
    }
  }
  // ---- the picture
  const out = new Px(W, H), d = out.d, put = (k: number, c: RGB): void => { d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; };
  for (let k = 0; k < N; k++) if (part[k] >= 0) {
    const s = clay.stuffs[ink[k]];
    let c = s.ramp[tone[k]];
    if (light.lamps && !s.glows) for (const l of light.lamps) {
      const ab = sub(l.b, l.a), t = clamp(dot(sub(here[k], l.a), ab) / (dot(ab, ab) || 1)), to = sub(at3(l.a, ab, t), here[k]), far = len(to);
      if (far > l.r * 2) continue;
      const e = (l.k * Math.max(0, 0.2 + 0.8 * (dot(nrm[k], to) / (far || 1)))) / (1 + (far / l.r) ** 2), i = Math.round((tone[k] / (s.ramp.length - 1)) * (l.hue.length - 1));
      if (e > 0.5) c = mixRGB(c, l.hue[Math.min(l.hue.length - 1, i + 1)], 0.72); else if (e > 0.27) c = mixRGB(c, l.hue[i], 0.42);
    }
    put(k, ruled[k] ? INK : c);
  }
  for (const s of stamps) {
    const [fx, fy] = at(s.on), X = Math.round(fx) - s.x, Y = Math.round(fy) - s.y, zs = near(s.on);
    s.rows.forEach((r, j) => [...r].forEach((c, i) => {
      if (c === '.' || c === ' ') return;
      const x = X + i, y = Y + j, k = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      if (s.over && (part[k] < 0 || !s.over.test(clay.names[part[k]]))) return;
      if (s.near !== undefined && z1[k] - zs > s.near) return;
      if (c === '-') { d[k * 4 + 3] = 0; part[k] = -1; return; }
      const col = s.ink[c];
      if (!col) throw new Error(`no ink for ${c}`);
      put(k, rgba(col).slice(0, 3) as unknown as RGB);
      if (part[k] < 0) { part[k] = clay.part('stamp'); z1[k] = zs; }
    }));
  }
  // ---- THE DARK LINE where she ends: on the empty dot to the right of her and under her (not round what burns)
  if (lined) {
    const ends = (k: number): boolean => part[k] >= 0 && !(stuff[k] >= 0 && clay.stuffs[stuff[k]].glows), on: number[] = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (part[k] < 0 && (ends(k - 1) || ends(k - W))) on.push(k); }
    // (along a shallow bright edge it would be single dots, one a step: a bit of a line is none)
    const left = new Set(on);
    for (const k0 of on) {
      if (!left.delete(k0)) continue;
      const own = [k0];
      for (let i = 0; i < own.length; i++) for (const d of EIGHT) if (left.delete(own[i] + d)) own.push(own[i] + d);
      if (own.length >= BIT) for (const k of own) put(k, INK);
    }
  }
  if (rim) edge(out, rim);
  for (const h of light.holes ?? []) {
    const [cx, cy] = at(h.c), R = h.r * 1.5;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const k = y * W + x, dx = (x + 0.5 - cx) / h.r, dy = (y + 0.5 - cy) / (h.r * 0.5), a = Math.atan2(dy, dx), q = Math.hypot(dx, dy) / (1 + 0.2 * Math.sin(a * 3 + h.seed * 2.1) + 0.14 * Math.sin(a * 5 - h.seed * 1.3));
      if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || part[k] >= 0 || q > 1) continue;
      put(k, q > 0.74 && dy > 0 ? HOLE[1] : HOLE[0]);
    }
  }
  return { px: out, part, stuff: ink, tone, z: z1, names: clay.names, at };
}
export const mixRGB = (a: RGB, b: RGB, k: number): RGB => [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
