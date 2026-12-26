// EVERYTHING THE TINKERER BUILDS COMES OUT OF ONE WORKSHOP: three turrets and three quick golems, drawn only (nothing of the game reads this). Five parts and no
// others: SHELLS of enamelled steel in her denim blue, chipped to bare steel at their edges; COPPER where something turns (and for a fist); ONE ROUND CYAN EYE whose
// iris turns to what it looks at; ONE HEXAGONAL NUT where her wrench winds it up; and THE SAME LEG, a curved blade of spring steel: it keeps its length, so that it bows
// the deeper the more weight comes on it. x runs to the right of the picture, y away from us, z up (the stage turned by 45); every pose is told in that room.
import { FRIEND_RIM } from './hero3_knight';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { stage } from './skin';
import type { Sheet } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
const ENAMEL = ramp7('#171c50', '#243172', '#365098', '#4e74b8', '#6c96d2', '#92b8e6', '#c4dcf4');
const STEEL = ramp7('#1f1b46', '#38366e', '#5a5e98', '#868cc0', '#b2bade', '#dde4f4', '#fffdf4');
const COPPER = ramp7('#340e28', '#64202c', '#963a2c', '#c65c32', '#e48448', '#f8b47c', '#ffe4c4');
const GUTS = ramp7('#14143a', '#1e2050', '#2b2f66', '#3b427e', '#505a98', '#6c78b2', '#98a4d0');
const BOMB = ramp7('#100f2c', '#1a1b44', '#282c5e', '#3a4078', '#565e98', '#8a94c4', '#e6ecfc');
const CYAN = ramp7('#0a3450', '#0c5878', '#1290ac', '#26c8da', '#74f0f0', '#d0fff8', '#ffffff');

export const at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], b = 0, z: V3 = [0, 0, 0], e = 0): V3 => [c[0] + x[0] * a + y[0] * b + z[0] * e, c[1] + x[1] * a + y[1] * b + z[1] * e, c[2] + x[2] * a + y[2] * b + z[2] * e];
/** A frame: a place, its forward, its left, its up. */
export interface F3 { c: V3; f: V3; l: V3; u: V3 }
export const P = (F: F3, x: number, y: number, z: number): V3 => at3(F.c, F.f, x, F.l, y, F.u, z);
/** `yaw` round to the left, `dip` nose down, `roll` its left side up. */
export function frame(c: V3, yaw: number, dip = 0, roll = 0): F3 {
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(dip * D), sp = Math.sin(dip * D), f: V3 = [cy * cp, sy * cp, -sp], l0: V3 = [-sy, cy, 0], u0 = cross(f, l0), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  return { c, f, l: at3([0, 0, 0], l0, cr, u0, sr), u: at3([0, 0, 0], u0, cr, l0, -sr) };
}
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);
const hash = (a: number, b: number, s: number): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------------------------------------ THE FIVE PARTS
export class Shop {
  readonly b = new Solid7();
  private seeds = 0;
  /** (how large it is laid: 1 as told) */
  k = 1;
  readonly steel: number; readonly copper: number; readonly guts: number; readonly bomb: number; readonly spring: number; readonly teeth: number;
  constructor() {
    const b = this.b; b.sun = 0.58; b.dotsOwn = true;
    this.steel = b.stuff({ ramp: STEEL, gain: 1.45, lift: -0.02, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.4, whole: 3, edge: true, takes: 0 });
    this.spring = b.stuff({ ramp: STEEL, gain: 1.4, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, bold: 1.7, takes: 0 });
    this.copper = b.stuff({ ramp: COPPER, gain: 1.4, lift: 0.03, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, takes: 0 });
    this.guts = b.stuff({ ramp: GUTS, gain: 1.3, lift: 0, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.4, whole: 4, takes: 0 });
    this.bomb = b.stuff({ ramp: BOMB, gain: 1.6, lift: -0.02, steps: [0, 1, 2, 3, 4, 5, 6], seam: 0.4, whole: 4, spark: 8, takes: 0 });
    this.teeth = b.stuff({ ramp: STEEL, gain: 1.2, lift: 0.16, steps: [2, 2, 3, 4, 5, 6, 6], seam: 0.3, bold: 1.6, takes: 0 });
  }
  /** Enamel, chipped to the steel here and there along the rim of its own plate (`cu`, `cv`: how much of the plate's length and width a chip may take). */
  enamel(cu = 0.09, cv = 0.09, lift = 0.0): number {
    const s = ++this.seeds, steel = this.steel;
    return this.b.stuff({
      ramp: ENAMEL, gain: 1.55, lift, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.45, whole: 5, edge: true, takes: 0,
      paint: (u, v, t) => {
        const du = Math.min(u, 1 - u) / cu, dv = Math.min(v, 1 - v) / cv, w = du < dv ? Math.floor(v * 9) : Math.floor(u * 9) + 20;
        return Math.min(du, dv) < 1 && hash(w, du < dv ? (u < 0.5 ? 1 : 2) : v < 0.5 ? 3 : 4, s) > 0.86 ? [steel, Math.min(6, t + 1)] : 0;
      },
    });
  }
  /** A curved plate: `at` its surface (0 to 1 each way). */
  plate(name: string, m: number, at: (u: number, v: number) => V3, nu = 3, nv = 4, dk = 0): void {
    this.b.loft(name, m, Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => at(i / nu, j / nv))), { open: true, dk: () => dk });
  }
  /** A shell: a piece of an egg round `F`, from one way round to another (degrees, 0 forward, 90 left), from one height to another (-90 to 90). */
  shell(name: string, F: F3, r: V3, a0: number, a1: number, e0: number, e1: number, nu = 3, nv = 4, dk = 0, cu = 0.1, cv = 0.08): void {
    this.plate(name, this.enamel(cu, cv), (u, v) => { const e = (e0 + (e1 - e0) * u) * D, a = (a0 + (a1 - a0) * v) * D; return P(F, Math.cos(e) * Math.cos(a) * r[0], Math.cos(e) * Math.sin(a) * r[1], Math.sin(e) * r[2]); }, nu, nv, dk);
  }
  egg(name: string, m: number, F: F3, r: V3, nu = 5, nv = 8): void { this.b.ball(name, m, F.c, mul(F.f, r[0]), mul(F.l, r[1]), mul(F.u, r[2]), nu, nv); }
  /** A pipe or a cone between two places. */
  pipe(name: string, m: number, a: V3, z: V3, ra: number, rz: number, n = 8, ref: V3 = [0, 0, 1], flat = 1): void {
    const w = norm(sub(z, a)), X = sq(ref, w, norm(cross(w, [0.3, 0.9, 0.2]))), Y = cross(w, X);
    this.b.loft(name, m, [ring(a, mul(X, ra), mul(Y, ra * flat), n, undefined, 180 / n), ring(z, mul(X, rz), mul(Y, rz * flat), n, undefined, 180 / n)], { cap: [true, true] });
  }
  /** A tapered shell round a limb: enamel, open at both ends, with its guts showing there. */
  sleeve(name: string, a: V3, z: V3, ra: number, rz: number, ref: V3, flat = 1, n = 7): void {
    const w = norm(sub(z, a)), X = sq(ref, w), Y = cross(w, X), m = this.enamel(0.12, 0.0001), k = (s: number, r: number): V3[] => ring(lerp3(a, z, s), mul(X, r), mul(Y, r * flat), n, undefined, 180 / n);
    this.b.loft(name, m, [k(0, ra * 0.78), k(0.16, ra), k(0.62, (ra + rz) / 2 * 1.04), k(1, rz)], { cap: [true, true] });
  }
  /** (a nut's own steel, a little darker than the rest, so that its six sides show) */
  readonly dull = this.b.stuff({ ramp: STEEL, gain: 1.7, lift: -0.12, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 2, takes: 0 });
  joint(name: string, c: V3, r: number): void { this.b.ball(name, this.copper, c, [r, 0, 0], [0, r, 0], [0, 0, r], 4, 7); }
  /** THE LEG: from `h` to its toe at `t`, `f` the way the toe points, `long` its steel. It bows behind, and by as much as it has to. */
  blade(name: string, h: V3, t: V3, f: V3, long: number, wide = 5, side0?: V3): void {
    const A = sub(t, h), up = norm(sub(h, t)), back = mul(f, -1), side = side0 ?? norm(cross(f, up), norm(cross(f, [0, 0, 1]), [0, 1, 0]));
    const nrm = norm(cross(side, f)), n: V3 = dot(nrm, up) < 0 ? mul(nrm, -1) : nrm;
    const line = (b: number): V3[] => {
      const p1 = at3(add(h, mul(A, 0.34)), back, b * 0.95), p2 = at3(t, back, 2.5 + b * 1.0, n, b * 0.06), o: V3[] = [];
      for (let i = 0; i <= 9; i++) { const s = i / 9, q = 1 - s; o.push(at3(mul(h, q * q * q), p1, 3 * q * q * s, p2, 3 * q * s * s, t, s * s * s)); }
      return o;
    };
    const size = (l: V3[]): number => l.reduce((s, p, i) => (i ? s + len(sub(p, l[i - 1])) : 0), 0);
    let lo = 0, hi = 40;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (size(line(m)) < long) lo = m; else hi = m; }
    const l = line(lo); l.push(at3(t, f, 2.6, n, 0.35));
    const rows = l.map((p, i) => {
      const w = norm(sub(l[Math.min(l.length - 1, i + 1)], l[Math.max(0, i - 1)])), s = sq(side, w), o = cross(w, s), k = i / (l.length - 1), a = (wide / 2) * (1 - 0.18 * k), th = 0.75;
      return [at3(p, s, a, o, th), at3(p, s, -a, o, th), at3(p, s, -a, o, -th), at3(p, s, a, o, -th)];
    });
    this.b.loft(name, this.spring, rows, { cap: [true, true] });
    // (where it is clamped: a copper block over its root)
    const w = norm(sub(l[1], l[0]));
    this.b.block(name + 'c', this.copper, at3(l[0], w, 1.4), mul(w, 2.6), mul(sq(side, w), wide / 2 + 0.9), mul(cross(w, sq(side, w)), 1.9));
  }
  /** THE EYE: at `c`, looking along `n`; `to`: the way to what it looks at, on which its iris turns. */
  eye(name: string, c: V3, n: V3, r: number, to: V3, dim = 0): void {
    const x = sq([0, 0, 1], n, [1, 0, 0]), y = cross(n, x), hood = (k: number, z: number): V3[] => ring(at3(c, n, z), mul(x, r * k), mul(y, r * k), 12, undefined, 15);
    this.b.loft(name + 'b', this.steel, [hood(1.0, -2.6), hood(1.22, -0.4), hood(1.16, 1.5), hood(0.94, 1.7)], { cap: [true, false] });
    const w = norm(to, n), ix = Math.max(-1, Math.min(1, dot(w, x) * 1.2)) * r * 0.36, iy = Math.max(-1, Math.min(1, dot(w, y) * 1.2)) * r * 0.36;
    const m = this.b.stuff({
      ramp: CYAN, takes: 0, glows: true, seam: 0.3,
      paint: (_u, _v, t, p) => { const d = sub(p, c), a = dot(d, x), b = dot(d, y), e = Math.hypot(a - ix, b - iy) / r, o = Math.hypot(a, b) / r; return Math.round((e < 0.26 ? 6 : e < 0.52 ? 4 : e < 0.68 ? 0 : o > 0.84 ? 1 : a > 0 ? 3 : 2) * (1 - dim)) - t; },
    });
    const dome = (k: number): V3[] => ring(at3(c, n, 1.2 + (1 - k * k) * 1.6), mul(x, r * k * 0.97), mul(y, r * k * 0.97), 12, undefined, 15);
    this.b.loft(name, m, [dome(0.02), dome(0.4), dome(0.75), dome(1)], {});
  }
  /** THE NUT: at `c`, standing out along `n`, turned so far. */
  nut(name: string, c: V3, n: V3, r: number, turn = 0): void {
    const x = sq([0, 0, 1], n, [1, 0, 0]), y = cross(n, x), h = (k: number, z: number, t = turn): V3[] => ring(at3(c, n, z), mul(x, r * k), mul(y, r * k), 6, undefined, t);
    this.b.loft(name, this.dull, [h(1, -1), h(1.08, 0), h(1.08, r * 0.8), h(0.92, r * 0.98)], { cap: [true, true] });
    this.b.loft(name + 'h', this.guts, [h(0.56, r * 0.9), h(0.56, r * 1.05), h(0.46, r * 1.08)], { cap: [false, true] });
  }
  /** A round fist at the end of an arm: two halves of copper, closed, on a steel cuff. `f`: the way it strikes. */
  fist(name: string, c: V3, f: V3, r: number, ref: V3 = [0, 0, 1]): void {
    const u = sq(ref, f, [0, 1, 0]), l = cross(u, f), F: F3 = { c, f, l, u }, cap = (e0: number, e1: number, n: string): void => this.plate(name + n, this.copper, (a, v) => {
      const e = (e0 + (e1 - e0) * a) * D, w = v * 2 * Math.PI, cx = Math.cos(e) * Math.cos(w); return P(F, (cx > 0 ? Math.min(cx, 0.86) : cx * 0.92) * r * 1.05, Math.cos(e) * Math.sin(w) * r, Math.sin(e) * r * 0.98);
    }, 3, 10);
    this.egg(name + 'g', this.guts, F, [r * 0.93, r * 0.93, r * 0.9], 4, 8);
    cap(6, 88, 'a'); cap(-88, -6, 'b');
    this.pipe(name + 'c', this.steel, at3(c, f, -r * 1.25), at3(c, f, -r * 0.72), r * 0.56, r * 0.66, 8, u);
  }
  /** Steel tubes that slide out of one another, from `a` to `z`. */
  scope(name: string, a: V3, z: V3, r: number, n = 3): void { for (let i = 0; i < n; i++) this.pipe(`${name}${i}`, i % 2 ? this.guts : this.steel, lerp3(a, z, i / n), lerp3(a, z, (i + 1) / n + 0.02), r * (1 - i * 0.16), r * (1 - i * 0.16), 7); }
}

/** A machine laid in its own size brought to the room's. */
function sized(s: Shop, k: number, told: Told, turn = 0, mid = 12): [Shop, Told] {
  if (turn) { const c = Math.cos(turn * D), w = Math.sin(turn * D), R = (p: V3): V3 => [p[0] * c + (p[2] - mid) * w, p[1], mid + (p[2] - mid) * c - p[0] * w]; for (const t of s.b.tris) { (t as { p: readonly [V3, V3, V3]; n: V3 }).p = [R(t.p[0]), R(t.p[1]), R(t.p[2])]; const n = t.n; (t as { n: V3 }).n = [n[0] * c + n[2] * w, n[1], n[2] * c - n[0] * w]; } }
  for (const t of s.b.tris) (t as { p: readonly [V3, V3, V3] }).p = [mul(t.p[0], k), mul(t.p[1], k), mul(t.p[2], k)];
  for (const f of s.b.stuffs) if (f.paint) { const g = f.paint; f.paint = (u, v, t, p) => g(u, v, t, mul(p, 1 / k)); }
  const o: Told = { ...told }; if (o.mouth) o.mouth = mul(o.mouth, k); if (o.eye) o.eye = mul(o.eye, k); if (o.horns) o.horns = [mul(o.horns[0], k), mul(o.horns[1], k)];
  return [s, o];
}
// ------------------------------------------------------------------------------------------------ THE TURRETS
/** `yaw`: the way it aims; `fire`: how far its blow has thrown it (0 at rest, 1 the picture of the shot, below 0 as it springs back); `lid`: how far the pot's lid is up; `load`: whether a shot lies ready. */
export interface TurretPose { yaw: number; fire: number; lid?: number; load?: number; look?: V3; spark?: number;
  /** 0 standing, 1 folded up as it is thrown; `turn` how far it has turned over, end over end (degrees). */
  fold?: number; turn?: number }
/** What a turret tells of itself: where its shot leaves it, and which way. */
export interface Told { mouth?: V3; way?: V3; eye?: V3; horns?: readonly [V3, V3] }

function tripod(s: Shop, F: F3, r: number, z: number, out: number, long: number, turn = 0, slide = 0, wide = 5, fold = 0): void {
  // (its feet stay where they were put, whichever way its head turns)
  for (let i = 0; i < 3; i++) {
    const a = (-62 + turn + i * 120) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], h = at3(P(F, 0, 0, z), d, r), t0 = at3([0, 0, 0], d, out), t1: V3 = [t0[0] + F.f[0] * slide, t0[1] + F.f[1] * slide, 0], in1 = at3(h, d, -1.5, [0, 0, 1], -6.5), t = fold ? lerp3(t1, in1, fold) : t1;
    s.joint(`hip${i}`, h, 3.2); s.blade(`leg${i}`, h, t, d, long * (1 - 0.62 * fold), wide);
  }
}
const TK = 0.53;
/** BOMBS: a fat open pot that leans back on its springs, a round bomb in its mouth, the lid resting on it like a cap. It squats as it fires, and the lid flaps up. */
export function bombs(q: TurretPose): [Shop, Told] {
  const s = new Shop(), k = q.fire, fo = q.fold ?? 0, B = frame([0, 0, 0], q.yaw), c: V3 = at3([0, 0, 21.5 - 8 * k - 7 * fo], B.f, -2 - 3 * k), F = frame(c, q.yaw, -50 - 7 * k - 34 * fo), L = 9.5, R = 13.4;
  tripod(s, { ...B, c }, 9.5, -5, 25, 28, 0, 0, 6.5, fo);
  s.b.loft('pot', s.guts, [ring(P(F, -L - 1, 0, 0), mul(F.l, 5), mul(F.u, 5), 10), ring(P(F, -L + 2, 0, 0), mul(F.l, R - 1.4), mul(F.u, R - 1.4), 10), ring(P(F, L - 1, 0, 0), mul(F.l, R - 1.6), mul(F.u, R - 1.6), 10)], { cap: [true, false] });
  const prof = (x: number): number => (x < 0.25 ? 6 + (R - 5) * Math.sin((x / 0.25) * 90 * D) : R + 1 - 1.6 * Math.max(0, x - 0.55)), wall = (n: string, a0: number, a1: number): void => s.plate(n, s.enamel(0.09, 0.09), (u, v) => { const a = (a0 + (a1 - a0) * v) * D, r = prof(u); return P(F, -L - 0.5 + u * (2 * L - 1.5), Math.sin(a) * r, Math.cos(a) * r); }, 4, 4);
  wall('sa', -57, 57); wall('sb', 63, 177); wall('sc', 183, 297);
  const lip = (r: number, x: number): V3[] => ring(P(F, L + x, 0, 0), mul(F.l, r), mul(F.u, r), 12);
  s.b.loft('lip', s.steel, [lip(R + 1.0, -2), lip(R + 2.2, -1.2), lip(R + 2.2, 1.4), lip(R - 1.0, 1.8), lip(R - 1.8, -2)], {});
  s.b.loft('pit', s.guts, [lip(R - 1.8, -3), lip(0.2, -3.4)], { dk: () => -0.35 });
  if ((q.load ?? 1) > 0) {
    // (a round bomb, its wick bent over to one side)
    const o = P(F, L + 2.4 - 8 * (1 - (q.load ?? 1)), 0, -0.6), w = norm(at3(at3([0, 0, 0], F.f, 0.55), F.u, 0.75, F.l, 0.5)), X = sq(F.f, w), Y = cross(w, X);
    s.egg('bomb', s.bomb, { c: o, f: X, l: Y, u: w }, [11.2, 11.2, 11.2], 7, 9);
    s.pipe('plug', s.steel, at3(o, w, 10.2), at3(o, w, 13), 3.6, 3.4, 6); s.pipe('wick', s.copper, at3(o, w, 13), at3(o, w, 17.5, X, 3.8), 1.6, 1.3, 5);
  }
  // (the lid: on a copper hinge at the back of the rim)
  const hinge = P(F, L + 0.6, 0, R + 2.6), w = (62 + 92 * (q.lid ?? 0.03)) * (1 - 0.5 * fo) * D, lf = at3([0, 0, 0], F.u, -Math.cos(w), F.f, Math.sin(w)), lu = cross(lf, F.l), G: F3 = { c: at3(hinge, lf, 12.6), f: lf, l: F.l, u: lu };
  s.pipe('hinge', s.copper, at3(hinge, F.l, -4), at3(hinge, F.l, 4), 2.4, 2.4, 7, F.u);
  s.b.loft('lidb', s.steel, [ring(at3(G.c, lu, 0.4), mul(lf, 13), mul(F.l, 13.6), 12), ring(at3(G.c, lu, -0.6), mul(lf, 12), mul(F.l, 12.6), 12)], { cap: [true, true] });
  s.plate('lid', s.enamel(0.16, 0.0001), (u, v) => { const a = v * 2 * Math.PI, r = 1 - u * 0.98; return at3(at3(G.c, lu, 0.6 + 3 * (1 - r * r)), lf, Math.cos(a) * 13.2 * r, F.l, Math.sin(a) * 13.8 * r); }, 3, 12);
  const e = P(F, 3.5, 0, -R - 2.6), n = mul(F.u, -1); s.eye('eye', at3(e, n, 0.8), norm(at3(n, F.f, 0.3)), 6.8, q.look ?? B.f);
  s.nut('nut', P(F, -2, R + 1, 1), F.l, 5.6, 10);
  return sized(s, TK, { mouth: P(F, L + 9, 0, 0), way: F.f, eye: e }, q.turn, 17);
}
/** BOLTS: a tall thin mast with a fork of two horns at its head. The mast whips forward as it fires. */
export function bolts(q: TurretPose): [Shop, Told] {
  const s = new Shop(), B = frame([0, 0, 0], q.yaw), k = q.fire, fo = q.fold ?? 0, c: V3 = at3([0, 0, 13 - 4 * fo], B.f, 1.5 * k), F: F3 = { ...B, c };
  tripod(s, F, 4.5, -1, 19, 21, 0, 0, 5.6, fo);
  s.egg('base', s.guts, F, [5, 5, 5], 4, 8);
  s.shell('ba', F, [6.4, 6.4, 6.4], -86, 86, -46, 58, 3, 5); s.shell('bb', F, [6.4, 6.4, 6.4], 94, 266, -46, 58, 3, 5);
  // (the mast: bent as a rod is, the more the higher)
  const lean = 7 - 0, bend = 21 * k, pts: V3[] = [], n = 6; let p = P(F, 0, 0, 5);
  const dir = (i: number): V3 => { const a = (-lean + (bend * (i + 1)) / n * 1.6) * D; return at3([0, 0, 0], F.f, Math.sin(a), F.u, Math.cos(a)); };
  pts.push(p); for (let i = 0; i < n; i++) { p = at3(p, dir(i), 5.0 - 4.85 * fo); pts.push(p); }
  s.joint('mj', P(F, 0, 0, 6), 3.4);
  const along = (a: number, z: number, ra: number, rz: number, m: number, name: string): void => s.b.loft(name, m, pts.slice(a, z + 1).map((v, i, l) => { const w = norm(sub(pts[Math.min(n, a + i + 1)], pts[Math.max(0, a + i - 1)])), X = sq(F.l, w), r = ra + ((rz - ra) * i) / Math.max(1, l.length - 1); return ring(v, mul(X, r), mul(cross(w, X), r), 7); }), { cap: [true, true] });
  along(0, 6, 1.9, 1.6, s.steel, 'mast'); along(1, 3, 3.1, 2.7, s.enamel(0.14, 0.0001), 'm1');
  // (the fork: two horns, as a tuning fork's, apart to left and right of the way it aims)
  const T = pts[n], w = dir(n - 1), fw = cross(F.l, w), tip: V3[] = [];
  s.joint('fj', T, 3.3);
  for (const e of [1, -1]) {
    const h = [[1.5, 1], [8.4, 1.2], [12.4, 5], [12.4, 10], [8.6, 14.5]].map(([y, z]) => at3(T, F.l, y * e * (1 - 0.12 * fo), w, z * (1 - 2 * fo) - 0.5 * fo)), R = [2.2, 2.3, 2.0, 1.6, 0.7];
    s.b.loft('horn' + e, s.spring, h.map((v, i) => { const d = norm(sub(h[Math.min(4, i + 1)], h[Math.max(0, i - 1)])), X = sq(fw, d); return ring(v, mul(X, R[i]), mul(cross(d, X), R[i]), 6); }), { cap: [true, true] });
    tip.push(h[4]);
  }
  s.eye('eye', P(F, 6, 0, 0.6), norm(at3(F.f, F.u, 0.12)), 5.8, q.look ?? B.f);
  s.nut('nut', P(F, -6, 0, 0), mul(F.f, -1), 4.6, 0);
  return sized(s, TK, { mouth: at3(T, w, 11), way: B.f, eye: P(F, 8, 0, 0), horns: [tip[0], tip[1]] }, q.turn, 14);
}
/** FLAMES: low and long, a round nozzle close over the floor with a pilot flame at its lip, the tank behind it. It digs its blades in and slides back as it fires. */
export function flames(q: TurretPose): [Shop, Told] {
  const s = new Shop(), k = q.fire, fo = q.fold ?? 0, B = frame([0, 0, 0], q.yaw), c: V3 = at3([0, 0, 17 - 2.5 * k - 4 * fo], B.f, -4 - 8 * k), F = frame(c, q.yaw, 4 - 9 * k), x1 = 1 - 0.62 * fo;
  tripod(s, { ...B, c: at3(c, B.f, -8) }, 9, -1, 22, 25, 0, -8 - 4 * k, 6.5, fo);
  // (the tank: an egg lying along its way)
  const T: F3 = { ...F, c: P(F, -10, 0, 3) };
  s.egg('tank', s.guts, T, [13, 9.6, 9.6], 5, 9);
  const G: F3 = { c: T.c, f: F.u, l: F.l, u: F.f };
  for (const [n, a0, a1] of [['ta', -57, 57], ['tb', 63, 177], ['tc', 183, 297]] as const) s.shell(n, G, [11.2, 11.2, 14.6], a0, a1, -78, 40, 4, 4);
  s.pipe('ring', s.steel, P(T, 9.4, 0, 0), P(T, 12, 0, 0), 9, 8, 10, F.u);
  // (its throat, then the nozzle: a round pipe with a jacket round it, its lip wide, its mouth a dark hole)
  const N = (x: number, r: number, z = -1): V3[] => ring(P(F, x * x1, 0, z), mul(F.l, r), mul(F.u, r), 12, undefined, 15);
  s.b.loft('neck', s.copper, [ring(P(T, 11.5, 0, -1), mul(F.l, 6), mul(F.u, 6), 12, undefined, 15), N(8, 4.6)], { cap: [true, true] });
  s.b.loft('nozzle', s.enamel(0.12, 0.0001), [N(8, 5.4), N(11, 6.9), N(19, 6.9), N(21, 6.2)], { cap: [true, false] });
  s.b.loft('lip', s.steel, [N(20.6, 6.2), N(23, 8.2), N(26, 9.4), N(27.4, 9.4), N(27.6, 7.2), N(22, 5.6)], {});
  s.b.loft('gorge', s.guts, [N(24.4, 6.4), N(23.8, 0.3)], { dk: () => -0.4 });
  // (the pilot flame: a small burner over the lip, a tongue of blue-white fire on it)
  s.pipe('burner', s.copper, P(F, 21 * x1, 0, 8.6), P(F, 27 * x1, 0, 11), 2.2, 1.7, 6, F.u);
  if (fo < 0.3) { const hot = s.b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.6, paint: (_u, _v, n) => 5 - n }), a = P(F, 27.5, 0, 11.4); s.b.loft('pilot', hot, [ring(a, mul(F.l, 1.6), mul(F.u, 1.6), 6), ring(at3(a, F.f, 1.8, F.u, 2.4), mul(F.l, 2.2), mul(F.f, 2), 6), ring(at3(a, F.f, 2.6 + (q.spark ?? 0), F.u, 7.5), mul(F.l, 0.3), mul(F.f, 0.3), 6)], { cap: [true, true] }); }
  const e = P(T, 3, 0, 13.8), n = norm(at3(F.f, F.u, 0.34)); s.joint('ej', at3(e, n, -3.4, F.u, -2.6), 3.8); s.eye('eye', e, n, 6.4, q.look ?? B.f);
  s.nut('nut', P(T, -13.6, 0, 0), mul(F.f, -1), 5.4, 0);
  return sized(s, TK, { mouth: P(F, 28, 0, -1), way: F.f, eye: e }, q.turn, 15);
}

// ------------------------------------------------------------------------------------------------ THE GOLEMS
/** A foot: the place of its toe, the way it points (round to the left), how far its toe points down. */
export interface Foot { p: V3; yaw?: number; dip?: number }
const toeWay = (q: Foot, yaw: number): V3 => frame([0, 0, 0], q.yaw ?? yaw, q.dip ?? 0).f;
/** A leg with a thigh: hip, thigh shell, knee, blade. */
function runner(s: Shop, n: string, hip: V3, foot: Foot, yaw: number, thigh: number, long: number, pole: V3, r: readonly [number, number], side: V3, wide = 5): V3 {
  const f = toeWay(foot, yaw), { mid } = reach(hip, foot.p, thigh, long * 0.9, pole);
  s.joint('hip' + n, hip, r[0] * 0.86); s.sleeve('thigh' + n, lerp3(hip, mid, 0.1), lerp3(hip, mid, 0.92), r[0], r[1], pole, 0.86); s.joint('knee' + n, mid, r[1] * 0.98);
  s.blade('leg' + n, mid, foot.p, f, long, wide, side);
  return mid;
}

// ---- THE ROLLER
/** `roll`: how far round he has rolled (degrees); `open`: 0 a wheel, 1 sprung open; `c` his hub; `tilt`: the wheel leans over to its left. */
export interface RollerPose { c: V3; yaw: number; roll: number; open: number; dip?: number; tilt?: number; footL?: Foot; footR?: Foot; fistL?: V3; fistR?: V3; look?: V3; twist?: number;
  /** His eye going out (0 lit, 1 dark). */
  dim?: number }
export const WHEEL_R = 28;
export function roller(q: RollerPose): [Shop, Told] {
  const s = new Shop(), o = Math.max(0, Math.min(1, q.open)), W = frame(q.c, q.yaw, 0, q.tilt ?? 0), mixA = (a: number, b: number): number => a + (b - a) * o, sh = frame(q.c, q.yaw, (q.dip ?? 0) * o, (q.tilt ?? 0));
  const spin = (a: number, r: number, y: number): V3 => at3(W.c, W.f, Math.cos(a * D) * r, W.l, y, W.u, Math.sin(a * D) * r);
  // (six shells: the rim; as he opens they slide over one another to his back)
  const R = mixA(WHEEL_R, 17.2), H = 9;
  for (let i = 0; i < 6; i++) {
    const roll = -q.roll, mid0 = 60 * i + 30 + roll, back = 88 + 23 * i, turnN = ((((mid0 - back) % 360) + 540) % 360) - 180, mid = o <= 0 ? mid0 : back + turnN * (1 - o), half = mixA(28.6, 17), r = R - 0.9 * o * (i % 2 ? 1 : 0) - (o > 0 ? 0.5 * o * Math.abs(i - 2.5) * 0.4 : 0), F = o > 0 ? sh : W;
    const pt = (a: number, rr: number, y: number): V3 => at3(F.c, F.f, Math.cos(a * D) * rr, F.l, y, F.u, Math.sin(a * D) * rr), hw = mixA(H, 9.5 - Math.abs(i - 2.2) * 0.7), m = s.enamel(0.09, 0.16);
    const cross5 = (a: number): V3[] => [pt(a, r - 5.4, hw), pt(a, r - 1.1, hw), pt(a, r + 0.9, hw * 0.62), pt(a, r + 0.9, -hw * 0.62), pt(a, r - 1.1, -hw), pt(a, r - 5.4, -hw)];
    s.b.loft('rim' + i, m, Array.from({ length: 5 }, (_, j) => cross5(mid - half + (2 * half * j) / 4)), { open: true });
    s.b.loft('rimi' + i, s.guts, Array.from({ length: 5 }, (_, j) => { const a = mid - half + (2 * half * j) / 4; return [pt(a, r - 5.2, hw * 0.98), pt(a, r - 5.6, 0), pt(a, r - 5.2, -hw * 0.98)]; }), { open: true });
  }
  // (his body: a ball whose eye is the hub; as he opens it turns to the front)
  const B = frame(q.c, q.yaw - 90 * (1 - o) + (q.twist ?? 0) * o, (q.dip ?? 0) * o, 0), r = 11.6 + 1.6 * o;
  s.egg('ball', s.guts, B, [r - 1.4, r - 1.4, r - 1.2], 5, 9);
  const G: F3 = { c: B.c, f: B.u, l: B.l, u: B.f };
  for (const [n, a0, a1] of [['a', -57, 57], ['b', 63, 177], ['c', 183, 297]] as const) s.shell('body' + n, G, [r, r, r], a0, a1, -62, 54, 4, 4);
  s.eye('eye', P(B, r - 1.4, 0, 0), B.f, 5.8, q.look ?? B.f, q.dim ?? 0); s.nut('nut', P(B, -r + 1.2, 0, 0), mul(B.f, -1), 5, q.roll);
  // (fists and legs: folded inside the rim, or out)
  for (const e of [1, -1] as const) {
    const n = e > 0 ? 'L' : 'R', a = -q.roll + (e > 0 ? 0 : 180), fold = spin(a, 16.4, -e * 0.5), want = (e > 0 ? q.fistL : q.fistR) ?? P(sh, 18, e * 13, 0), c = lerp3(fold, want, o), S = P(B, 1 * o, e * (r - 1) * o, 1), d = norm(sub(c, S), W.f);
    if (o > 0.25) { s.joint('sh' + n, S, 4.6); s.scope('arm' + n, S, at3(c, d, -7), 3.8, 3); }
    s.fist('fist' + n, c, o > 0.25 ? d : spin(a + 90, 1, 0).map((v, i) => v - W.c[i]) as unknown as V3, 7.2 + 1.6 * o, o > 0.25 ? [0, 0, 1] : W.l);
    const foot = (e > 0 ? q.footL : q.footR) ?? { p: [q.c[0], q.c[1], 0] }, hf = P(sh, -1, e * 6.4, -8.5);
    if (o > 0.35) { s.joint('hip' + n, hf, 3.8); s.blade('leg' + n, hf, lerp3(P(sh, 4, e * 6.4, -18), foot.p, Math.min(1, (o - 0.35) / 0.5)), toeWay(foot, q.yaw), 28 * Math.min(1, 0.5 + o * 0.5), 5.4, sh.l); }
    else { const k = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ a: a + 48 + i * 17, r: 12.5 + i * 1.65 })); s.b.loft('leg' + n, s.spring, k.map(({ a: w, r: h }) => [spin(w, h, 3), spin(w, h, -3), spin(w, h - 1.5, -3), spin(w, h - 1.5, 3)]), { cap: [true, true] }); }
  }
  return [s, { eye: P(B, r, 0, 0), mouth: q.fistR, way: B.f }];
}

// ---- THE BOXER
/** `p` his waist; `yaw`, `dip`, `roll` his chest's; `hips` his hips' way; fists and feet where they are in the room. */
export interface BoxerPose { p: V3; yaw: number; dip: number; roll?: number; hips?: number; footL: Foot; footR: Foot; fistL: V3; fistR: V3; look?: V3; aimL?: V3; aimR?: V3; high?: number }
const BK = 0.86;
export function boxer(q0: BoxerPose): [Shop, Told] {
  const o = (v: V3): V3 => mul(v, 1 / BK), q: BoxerPose = { ...q0, p: o(q0.p), footL: { ...q0.footL, p: o(q0.footL.p) }, footR: { ...q0.footR, p: o(q0.footR.p) }, fistL: o(q0.fistL), fistR: o(q0.fistR) };
  const s = new Shop(), hy = q.hips ?? q.yaw, H = frame(q.p, hy, q.dip * 0.35, (q.roll ?? 0) * 0.5), C0 = frame(q.p, (q.yaw + hy) / 2, q.dip * 0.8, q.roll ?? 0), C = frame(P(C0, 0, 0, 17), q.yaw, q.dip, q.roll ?? 0);
  // (hips: one shell, a copper waist)
  s.egg('pel', s.guts, { ...H, c: P(H, 0, 0, -2) }, [5, 6.4, 4.6], 4, 8);
  s.shell('pelf', { ...H, c: P(H, 0, 0, -2) }, [6.2, 7.8, 6], -88, 88, -50, 40, 3, 4); s.shell('pelb', { ...H, c: P(H, 0, 0, -2) }, [6.2, 7.8, 6], 92, 268, -50, 40, 3, 4);
  s.pipe('waist', s.copper, P(H, 0, 0, 2), P(C, -0.5, 0, -8), 3.6, 4.4, 8, H.f);
  // (chest: a keel: broad at the shoulders, narrow below: two shells and a collar)
  s.egg('core', s.guts, { ...C, c: P(C, 0, 0, 0) }, [6.6, 9, 9], 5, 8);
  const row = (z: number, x: number, y: number): readonly [number, number, number] => [z, x, y], prof = [row(-10, 4.2, 5), row(-4, 7.0, 8.4), row(3, 8.8, 11.4), row(9, 6.6, 11.4)], pl = (n: string, a0: number, a1: number): void => s.plate(n, s.enamel(0.09, 0.09), (u, v) => {
    const i = Math.min(2, Math.floor(u * 3)), k = u * 3 - i, a = (a0 + (a1 - a0) * v) * D, g = (j: number): number => prof[i][j] + (prof[i + 1][j] - prof[i][j]) * k; return P(C, Math.cos(a) * g(1), Math.sin(a) * g(2), g(0)); }, 3, 5);
  pl('chf', -84, 84); pl('chb', 96, 264);
  s.pipe('collar', s.steel, P(C, 0, 0, 8.4), P(C, 0.6, 0, 11), 7.4, 6, 10, C.f, 1.25);
  s.nut('nut', P(C, -8.2, 0, 2.5), mul(C.f, -1), 4.8, 0);
  // (no head: a lens in a shell, low between his shoulders)
  const look = norm(q.look ?? C.f), E = P(C, 4.5, 0, 14.5), n = norm(add(mul(C.f, 0.55), mul(look, 0.9))), hx = norm(cross([0, 0, 1], n)), hu = cross(n, hx), K: F3 = { c: at3(E, n, -3.6), f: n, l: hx, u: hu };
  s.joint('neck', P(C, 1.5, 0, 11), 4); s.egg('hood0', s.guts, K, [5.6, 5.4, 5.4], 4, 8); s.shell('hood', K, [7.2, 6.9, 7], 48, 312, -34, 84, 4, 7, 0, 0.12, 0.05); s.eye('eye', E, n, 5.0, look);
  // (arms: long; a blow shoots its fist out on a telescope)
  const U = 13.5, L = 12.5;
  for (const e of [1, -1] as const) {
    const nm = e > 0 ? 'L' : 'R', S = P(C, 0, e * 13, 5.5), fist = e > 0 ? q.fistL : q.fistR, v = sub(fist, S), far = len(v), pole = at3([0, 0, 0], [0, 0, 1], -1, C.l, e * 0.75, C.f, -0.35);
    const wrist = at3(fist, norm(v), -5.5), { mid, end } = reach(S, wrist, U, L, pole), out = len(sub(wrist, S)) > U + L - 0.5, d = norm(sub(fist, mid)), aim = (e > 0 ? q.aimL : q.aimR) ?? d;
    s.egg('pad' + nm, s.guts, { ...C, c: S }, [4.4, 4.4, 4.4], 4, 8); s.shell('padp' + nm, { ...C, c: S, f: C.l, l: mul(C.f, -1) }, [6.2, 6.2, 6.4], e > 0 ? -84 : 96, e > 0 ? 84 : 264, -22, 86, 3, 5);
    s.pipe('up' + nm, s.steel, S, mid, 2.7, 2.5, 7); s.joint('el' + nm, mid, 3.5);
    s.sleeve('fore' + nm, lerp3(mid, end, 0.06), lerp3(mid, end, 0.94), 3.7, 4.5, pole, 0.95);
    if (out && far > U + L + 6) s.scope('tele' + nm, end, wrist, 3.3, 3);
    s.fist('fist' + nm, fist, aim, 6.8);
    const foot = e > 0 ? q.footL : q.footR, hip = P(H, 0, e * 5.6, -4), ky = frame([0, 0, 0], ((foot.yaw ?? hy) + hy) / 2);
    runner(s, nm, hip, foot, hy, 15, 29, at3([0, 0, 0], ky.f, 1, ky.l, e * 0.15, [0, 0, 1], 0.1), [4.7, 3.3], ky.l, 5.2);
  }
  return sized(s, BK, { eye: E, way: look, mouth: q.fistR });
}

// ---- THE HOUND
/** `p` the middle of his chest; `yaw`, `dip` the chest's way; `rump` the way from chest to hips (round to the left, down); feet fore and hind; the neck's bend; the trap's gape (degrees). */
export interface HoundPose { p: V3; yaw: number; dip: number; roll?: number; rump?: number; rumpDip?: number; fl: Foot; fr: Foot; hl: Foot; hr: Foot; neckYaw?: number; neckUp?: number; gape: number; look?: V3 }
export function hound(q: HoundPose): [Shop, Told] {
  const s = new Shop(), C = frame(q.p, q.yaw, q.dip, q.roll ?? 0), Q0 = frame(q.p, q.yaw + (q.rump ?? 0), q.dip * 0.5 + (q.rumpDip ?? 0), (q.roll ?? 0) * 0.7), Q: F3 = { ...Q0, c: P(Q0, -31, 0, 1.5) };
  // (chest: deep, a keel under it)
  s.egg('core', s.guts, C, [11, 6.8, 11], 5, 8);
  const G: F3 = { c: P(C, 0, 0, 0), f: C.u, l: C.l, u: C.f };
  for (const [n, a0, a1] of [['a', -46, 46], ['b', 52, 176], ['c', 184, 308]] as const) s.shell('ch' + n, G, [11.4, 8.2, 13.6], a0, a1, -64, 58, 4, 4);
  // (waist: a thin bent spring of copper rings; rump: one round shell over the hips)
  const w0 = P(C, -11.5, 0, 3.4), w1 = P(Q, 8, 0, 1.6), wm = add(lerp3(w0, w1, 0.5), mul(C.u, 1.6));
  s.pipe('wa', s.copper, w0, wm, 4.4, 3.4, 8, C.u); s.pipe('wb', s.steel, wm, w1, 3.3, 3.9, 8, C.u);
  s.egg('rump', s.guts, Q, [8, 5.8, 7], 4, 8);
  const J: F3 = { c: Q.c, f: Q.u, l: Q.l, u: Q.f }; for (const [n, a0, a1] of [['a', -46, 46], ['b', 52, 160], ['c', 200, 308]] as const) s.shell('ru' + n, J, [8.2, 7.2, 10], a0, a1, -66, 60, 4, 4);
  s.nut('nut', P(C, -3, 0, 11), C.u, 4.8, 0);
  // (neck, eye, and the trap under it)
  const N0 = P(C, 11, 0, 5.5), K = frame([0, 0, 0], q.yaw + (q.neckYaw ?? 0), q.dip * 0.4 - (q.neckUp ?? 30)), Hd = at3(N0, K.f, 12.5), A = frame(Hd, q.yaw + (q.neckYaw ?? 0) * 1.25, q.dip * 0.3 + 6);
  s.joint('nj', N0, 4.4); s.sleeve('neck', at3(N0, K.f, 1), at3(N0, K.f, 11), 5, 4, C.u, 0.85); s.joint('hj', Hd, 4.2);
  const look = norm(q.look ?? A.f), en = norm(add(mul(A.f, 0.7), mul(look, 0.7))), ec = P(A, 3, 0, 8.2); s.egg('eg', s.guts, { ...A, c: at3(ec, en, -2.6) }, [4.6, 4.8, 4.8], 4, 8); s.shell('hood', { ...A, c: at3(ec, en, -4.4) }, [6.8, 6.6, 6.8], 56, 304, -30, 86, 4, 6, 0, 0.12, 0.05); s.eye('eye', ec, en, 4.9, look);
  // (a bear trap: two bows of steel on one pin, teeth between them)
  const pin = P(A, 1.5, 0, -2.4); s.pipe('pin', s.copper, at3(pin, A.l, -8.6), at3(pin, A.l, 8.6), 2.6, 2.6, 7, A.u);
  for (const e of [1, -1] as const) {
    const g = (e > 0 ? 0.42 : -0.58) * q.gape * D + e * 5 * D, jf = at3([0, 0, 0], A.f, Math.cos(g), A.u, Math.sin(g)), ju = cross(jf, A.l), bow = Array.from({ length: 9 }, (_, i) => { const a = (-90 + (180 * i) / 8) * D; return at3(pin, jf, 5 + Math.cos(a) * 14.5, A.l, Math.sin(a) * 8.6); });
    const line = [at3(pin, A.l, -8.6), ...bow, at3(pin, A.l, 8.6)], th = 1.5, hi = 1.8;
    s.b.loft('jaw' + e, s.steel, line.map((p, i) => { const w = norm(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), o = norm(cross(ju, w)); return [at3(p, o, th, ju, hi), at3(p, o, -th, ju, hi), at3(p, o, -th, ju, -hi), at3(p, o, th, ju, -hi)]; }), { cap: [true, true] });
    for (let i = 0; i < 7; i++) { const a = (-78 + 26 * i + (e > 0 ? 0 : 13)) * D; if (e < 0 && i === 6) continue; const b = at3(pin, jf, 5 + Math.cos(a) * 14.5, A.l, Math.sin(a) * 8.6), t: V3 = at3([0, 0, 0], jf, -Math.sin(a) * 2, A.l, Math.cos(a) * 2), tip = at3(b, ju, -e * 7.4), in2 = at3(b, jf, -Math.cos(a) * 1.8, A.l, -Math.sin(a) * 1.8); s.b.tri('tooth' + e + i, s.teeth, at3(add(b, t), ju, -e), at3(sub(b, t), ju, -e), tip); s.b.tri('tooth' + e + i, s.teeth, at3(in2, ju, -e), at3(add(b, t), ju, -e), tip); }
  }
  // (legs: a short shell, then the blade; the forelegs' joints bend back, the hind ones' forward)
  for (const [n, f, F, x, y, z, pole, th, lg] of [['FL', q.fl, C, 3, 7.6, -4, -1, 12, 27], ['FR', q.fr, C, 3, -7.6, -4, -1, 12, 27], ['HL', q.hl, Q, 0, 6.8, -1.5, 1, 14, 28], ['HR', q.hr, Q, 0, -6.8, -1.5, 1, 14, 28]] as const) runner(s, n, P(F, x, y, z), f, Math.atan2(F.f[1], F.f[0]) / D, th, lg, at3([0, 0, 0], F.f, pole, F.l, Math.sign(y) * 0.12), [n[0] === 'F' ? 4.6 : 5.6, 3.1], F.l, 4.8);
  return [s, { eye: ec, way: look, mouth: P(A, 12, 0, -3) }];
}

// ------------------------------------------------------------------------------------------------ PAINTED
export const ROOM = { w: 300, h: 260, ax: 150, ay: 190 };
export const roomStage = (size = ROOM): ReturnType<typeof stage> => turnedStage(stage('front', size.ax, size.ay, size), 45);
/** A machine painted round `at` (that place of the room lies at the canvas's foot point). */
export function paintShop(s: Shop, at: V3 = [0, 0, 0], size = ROOM, rim: string | null = FRIEND_RIM): Drawn7 {
  const o: V3 = [-at[0], -at[1], -at[2]], mv = (p: V3): V3 => add(p, o), b = s.b;
  if (at[0] || at[1] || at[2]) for (const t of b.tris) { (t as { p: readonly [V3, V3, V3] }).p = [mv(t.p[0]), mv(t.p[1]), mv(t.p[2])]; }
  for (const f of s.b.stuffs) if (f.paint && (at[0] || at[1] || at[2])) { const g = f.paint; f.paint = (u, v, t, p) => g(u, v, t, sub(p, o)); }
  const raw = stage('front', size.ax, size.ay, size), sheets: Sheet[] = [], p0 = raw.part; raw.part = (w) => { const p = p0(w); sheets.push(p); return p; };
  return paint7(b, turnedStage(raw, 45), sheets, size.w, size.h, rim, null);
}
