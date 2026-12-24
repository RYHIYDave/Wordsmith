// THE BENCH THE THINGS IN THE BAG ARE PAINTED ON: the heroes' own light and paint (art/anew_solid.ts) with the eye square before the thing. A thing is told in
// the picture's own ways (`V`: right, up, toward the eye), one length = one dot times the thing's `k`, so the very solids of a hero's painter can be laid on it.
import { Px } from '../engine/px';
import { edge } from './kit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB, Stuff } from './anew_solid';
import { Sheet } from './skin';
import type { Stage } from './skin';
import { add, cross, dot, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type P2 = readonly [number, number];
export type Ramp7 = readonly RGB[];
/** The picture's up, and the way to the eye, in the painter's space (its eye looks down at 30 degrees). */
const UP: V3 = [0, -0.5, Math.sqrt(3) / 2], EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
export const V = (x: number, y: number, z = 0): V3 => [x, UP[1] * y + EYE[1] * z, UP[2] * y + EYE[2] * z];
/** The round its quality has always had. */
export const RIMS = ['#c8c8c8', '#6888f8', '#f8d858', '#f08030'] as const;

export function bench(k: number, cx: number, cy: number, size: number): Stage {
  const under = new Sheet(size, size), over = new Sheet(size, size), near = (p: V3): number => dot(p, EYE) * k;
  const at = (p: V3): [number, number] => [cx + p[0] * k, cy - dot(p, UP) * k];
  return { view: 'front', under, over, eye: EYE, back: [[1, 0, 0], mul(UP, -1), EYE], at, near, seen: (v: V3) => [v[0] * k, -dot(v, UP) * k, near(v)], part: () => new Sheet(size, size), whole: () => new Px(size, size) } as unknown as Stage;
}

/** A frame lying in the picture: `u` along `deg`, `v` to the left of it, `z` toward the eye. */
export interface Frame { P: (u: number, v: number, z?: number) => V3; u: V3; v: V3; z: V3 }
export const frame = (deg: number, x = 0, y = 0, z0 = 0, s = 1): Frame => {
  const c = Math.cos((deg * Math.PI) / 180) * s, n = Math.sin((deg * Math.PI) / 180) * s;
  return { P: (u, v, z = 0) => V(x + u * c - v * n, y + u * n + v * c, z0 + z * s), u: V(c, n), v: V(-n, c), z: V(0, 0, s) };
};
/** A frame turned in space: about the picture's up (`yaw`), then tipped toward the eye (`tip`), then leaned (`roll`). */
export const turned = (yaw: number, tip: number, roll = 0, x = 0, y = 0, z = 0): ((a: number, b: number, c: number) => V3) => {
  const [Y, T, R] = [yaw, tip, roll].map((d) => (d * Math.PI) / 180);
  return (a, b, c) => {
    const x1 = a * Math.cos(Y) + c * Math.sin(Y), z1 = -a * Math.sin(Y) + c * Math.cos(Y);
    const y2 = b * Math.cos(T) - z1 * Math.sin(T), z2 = b * Math.sin(T) + z1 * Math.cos(T);
    return V(x + x1 * Math.cos(R) - y2 * Math.sin(R), y + x1 * Math.sin(R) + y2 * Math.cos(R), z + z2);
  };
};

const area = (p: readonly P2[]): number => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
/** An outline drawn in by `d`. */
export function inset(p: readonly P2[], d: number): P2[] {
  const n = p.length;
  return p.map((q, i) => {
    const a = p[(i + n - 1) % n], c = p[(i + 1) % n];
    const e = (s: P2, t: P2): P2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]) || 1; return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; };
    const m = e(a, q), o = e(q, c), k = d / Math.max(0.45, 1 + m[0] * o[0] + m[1] * o[1]);
    return [q[0] + (m[0] + o[0]) * k, q[1] + (m[1] + o[1]) * k];
  });
}
function ears(p: readonly P2[]): [number, number, number][] {
  const left = p.map((_, i) => i), out: [number, number, number][] = [];
  const turn = (a: P2, b: P2, c: P2): number => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  while (left.length > 3) {
    let cut = left.findIndex((_, i) => {
      const a = left[(i + left.length - 1) % left.length], b = left[i], c = left[(i + 1) % left.length];
      return turn(p[a], p[b], p[c]) > 1e-9 && !left.some((q) => q !== a && q !== b && q !== c && turn(p[a], p[b], p[q]) >= 0 && turn(p[b], p[c], p[q]) >= 0 && turn(p[c], p[a], p[q]) >= 0);
    });
    if (cut < 0) cut = 0;
    out.push([left[(cut + left.length - 1) % left.length], left[cut], left[(cut + 1) % left.length]]);
    left.splice(cut, 1);
  }
  out.push(left as unknown as [number, number, number]);
  return out;
}

/** What a thing is built with. */
export class Smith {
  readonly b = new Solid7();
  private n = 0;
  constructor() { this.b.sun = 0.52; }
  name(s = 'p'): string { return `${s}_${this.n++}`; }
  /** A stuff as the heroes' are held: few tones, a dark line only where another piece stands before it. */
  mat(ramp: Ramp7, o: Partial<Stuff> = {}): number { return this.b.stuff({ ramp, gain: 1.45, lift: -0.07, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0.5, ...o }); }
  metal(ramp: Ramp7, o: Partial<Stuff> = {}): number { return this.mat(ramp, { gain: 1.65, lift: -0.17, steps: [1, 1, 2, 3, 4, 5, 6], ...o }); }
  /** What burns or is told in its tones outright: the tone is given with each piece. */
  told(ramp: Ramp7, glows = false): number { return this.b.stuff({ ramp, takes: 0, glows, bold: 1.3, paint: (u, _v, t) => Math.round(u) - t }); }
  /** A flat piece told in one tone. */
  tone(f: Frame, m: number, pts: readonly P2[], t: number, z = 0, nm = this.name('t')): void {
    const p = area(pts) < 0 ? [...pts].reverse() : pts;
    for (const [i, j, k] of ears(p)) this.b.tri(nm, m, f.P(...p[i], z), f.P(...p[j], z), f.P(...p[k], z), 0, -1, [t, 0, t, 0, t, 0]);
  }
  /** A plate: its outline at `z0`, chamfered by `bev` up to a flat face at `z1`. */
  plate(f: Frame, m: number, pts: readonly P2[], bev: number, z1: number, z0 = 0, dk = 0, nm = this.name()): void {
    const p = area(pts) < 0 ? [...pts].reverse() : pts, q = bev ? inset(p, bev) : p, n = p.length;
    if (z1 !== z0) for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.b.quad(nm, m, f.P(...p[i], z0), f.P(...p[j], z0), f.P(...q[j], z1), f.P(...q[i], z1), dk); }
    for (const [i, j, k] of ears(q)) this.b.tri(nm, m, f.P(...q[i], z1), f.P(...q[j], z1), f.P(...q[k], z1), dk);
  }
  /** One flat piece told by its corners. */
  face(m: number, pts: readonly V3[], dk = 0, nm = this.name()): void { for (let i = 1; i + 1 < pts.length; i++) this.b.tri(nm, m, pts[0], pts[i], pts[i + 1], dk); }
  /** A limb along points [x, y, z, half breadth, half depth]. */
  tube(m: number, ps: readonly (readonly number[])[], n = 6, o: { dk?: (i: number, j: number) => number; turn?: number; ref?: V3; nm?: string; cap?: boolean } = {}): void {
    this.b.loft(o.nm ?? this.name(), m, along(ps.map((p) => ({ p: V(p[0], p[1], p[2]), x: p[4] ?? p[3], y: p[3] })), o.ref ?? EYE, n, o.turn ?? 0), { cap: o.cap === false ? undefined : [true, true], dk: o.dk });
  }
  /** Rings one over another, turned in space: [height, half breadth, half depth, shift right, shift forward]. */
  stack(m: number, w: (a: number, b: number, c: number) => V3, rows: readonly (readonly number[])[], n = 8, o: { dk?: (i: number, j: number) => number; turn?: number; nm?: string; cap?: readonly [boolean, boolean] } = {}): void {
    this.b.loft(o.nm ?? this.name(), m, rows.map(([y, rx, rz, sx = 0, sz = 0]) => Array.from({ length: n }, (_, j) => { const a = ((j / n) * 360 + (o.turn ?? 180 / n)) * (Math.PI / 180); return w(sx + Math.cos(a) * rx, y, sz + Math.sin(a) * rz); })), { cap: o.cap ?? [true, true], dk: o.dk });
  }
  /** A cut stone: a girdle, a table, each side its own tone. */
  gem(f: Frame, m: number, pts: readonly P2[], bev: number, hi: number, z0 = 0): void {
    const p = area(pts) < 0 ? [...pts].reverse() : pts, q = inset(p, bev), n = p.length, nm = this.name('gem');
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, d = V3n(f, p[i], p[j]), t = d > 0.6 ? 6 : d > 0.15 ? 5 : d > -0.3 ? 3 : d > -0.75 ? 2 : 1;
      this.b.quad(nm, m, f.P(...p[i], z0), f.P(...p[j], z0), f.P(...q[j], z0 + hi), f.P(...q[i], z0 + hi), 0, -1, [t, 0, t, 0]);
    }
    for (const [i, j, k] of ears(q)) this.b.tri(nm, m, f.P(...q[i], z0 + hi), f.P(...q[j], z0 + hi), f.P(...q[k], z0 + hi), 0, -1, [4, 0, 4, 0, 4, 0]);
  }
}
/** How a side of a cut stone looks at the light, seen flat. */
function V3n(f: Frame, a: P2, b: P2): number {
  const d = sub(f.P(b[0], b[1]), f.P(a[0], a[1])), n = norm(cross(d, f.z));
  return -dot(n, V(-0.72, 0.69));
}

export const poly = (n: number, rx: number, ry: number, x = 0, y = 0, turn = 0): P2[] => Array.from({ length: n }, (_, i) => { const a = ((i / n) * 360 + turn) * (Math.PI / 180); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry] as const; });

/** `square`: told in a square of its own dots (a stone, a button), never fitted. */
/** `own`: its longest side in today's size, where that is not a slot's 39 (what lies on the ground). */
export interface Thing { build: (s: Smith) => void; rim: string | null; square?: number; own?: number }
/** THE TWO SIZES: the bag of today (a slot of 40 dots) and the new menus' (56 and 66). */
export const SMALL = 39, LARGE = 54;
/** The thing painted so that it, its rim and all, is `box` dots at its longest: its solid is made as large as that asks for, never the picture. */
export function paintThing(t: Thing, box = SMALL): Px {
  if (t.own) box = Math.round((t.own * box) / SMALL);
  if (t.square) return once(t, box / SMALL, Math.round((t.square * (box > SMALL ? 1.5 : 1))), [0, 0]);
  const n = box + 26;
  let k = (box / 41), at: P2 = [0, 0], got: Px | null = null;
  for (let i = 0; i < 7; i++) {
    const px = once(t, k, n, at), [x0, y0, x1, y1] = bounds(px), long = Math.max(x1 - x0, y1 - y0);
    const off: P2 = [(x0 + x1 - n) / 2, (y0 + y1 - n) / 2];
    const cut = x0 <= 1 || y0 <= 1 || x1 >= n - 1 || y1 >= n - 1;
    if (long <= box && !cut) got = crop(px, x0, y0, x1, y1);
    if (long === box && !cut) break;
    k *= cut ? 0.85 : Math.max(0.6, Math.min(1.6, (box - 2) / (long - 2))) * (long > box || i > 3 ? 0.992 : 1);
    at = [at[0] - off[0], at[1] + off[1]];
  }
  return got ?? once(t, k * 0.95, n, at);
}
function bounds(p: Px): [number, number, number, number] {
  let x0 = p.w, y0 = p.h, x1 = 0, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
  return [x0, y0, x1, y1];
}
function crop(p: Px, x0: number, y0: number, x1: number, y1: number): Px {
  const o = new Px(x1 - x0, y1 - y0);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) for (let c = 0; c < 4; c++) o.d[(y * o.w + x) * 4 + c] = p.d[((y + y0) * p.w + x + x0) * 4 + c];
  return o;
}
function once(t: Thing, k: number, n: number, at: P2): Px {
  const s = new Smith();
  t.build(s);
  const px = paint7(s.b, bench(t.square ? n / t.square : k, n / 2 + at[0], n / 2 - at[1], n), [], n, n, null).px;
  if (t.rim) edge(px, t.rim, 255);
  return px;
}
/** What a smith has built, painted on a stage of one's own, without a rim (menu_trees.ts). */
export const paintLike = (s: Smith, st: Stage, n: number): Px => paint7(s.b, st, [], n, n, null).px;
export { add, along, cross, mul, norm, ramp7, ring, sub };
export type { V3 };
