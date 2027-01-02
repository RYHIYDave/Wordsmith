// CLOTH THAT HANGS AND FOLLOWS, for the heroes drawn large (art/warrior_first.ts his coat's flaps): sheets of points, each hung along its upper edge from
// something that moves, pulled down by their weight, held to their lengths, blown by the wind he makes and by a little of its own, kept out of his legs and
// off the floor. A move is stepped through once, 240 times a second; every picture of it, from every side, takes its cloth from there.
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

/** What cloth cannot go through: a rod with a round end, thick `ra` at `a`, `rb` at `b`. */
export interface Rod { a: V3; b: V3; ra: number; rb: number }
export interface SheetOf { cols: number; rows: number; /** how long it is; how much wider at its foot */ long: number; flare: number; /** how stiff against folding (0 to 1) */ stiff?: number; /** how heavy the air is on it */ air?: number; /** a panel sewn along its whole upper edge keeps to its own side of him: how strongly it goes back there when it is pushed aside (0) */ keeps?: number; /** how heavy the cloth is (1): what hangs before a runner must fall again before his next step */ heavy?: number }
/** What a moment gives it: where its upper edge is (`cols` points), the way it leaves there, what is in its way, the wind (lengths a second). */
export interface Now { top: readonly V3[]; out: readonly V3[]; rods: readonly Rod[]; wind: V3; /** how high the floor is */ floor?: number; /** how it clings to what it lies on (0: it slides off his thigh; 1: it goes with it) */ cling?: number; /** a blade that lies beside him: cloth stays on the side of it `n` points to (its root, its way, the line across it, how long, half how broad) */ wall?: { at: V3; t: V3; e: V3; n: V3; long: number; wide: number } }
type P3 = [number, number, number];

export class Hung {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  private readonly links: [number, number, number, number][] = [];
  private was: readonly Rod[] | null = null;
  private lain: Int8Array | null = null;
  constructor(readonly of: SheetOf, now: Now) {
    const { cols: C, rows: R, long, flare } = of, at = (i: number, j: number): number => i * C + j;
    // (its lengths, from how it would lie flat)
    const mid = mulsum(now.top);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const k = i / (R - 1), wide = 1 + flare * k, t = now.top[j], spread = add(mid, mul(sub(t, mid), wide));
      // (flung out at first, so that it falls over what is under it and not through it)
      const p = add([spread[0], spread[1], t[2]], add(mul(now.out[j], 0.86 * long * k), [0, 0, -0.5 * long * k]));
      this.p.push([...p] as P3); this.q.push([...p] as P3);
    }
    const width = (j: number): number => len(sub(now.top[j + 1], now.top[j]));
    const dn = long / (R - 1);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const k = i / (R - 1), wide = 1 + flare * k;
      if (j < C - 1) this.links.push([at(i, j), at(i, j + 1), width(j) * wide, 1]);
      if (i < R - 1) this.links.push([at(i, j), at(i + 1, j), dn, 1]);
      if (i < R - 1 && j < C - 1) { const d = Math.hypot(dn, width(j) * wide); this.links.push([at(i, j), at(i + 1, j + 1), d, 0.25], [at(i, j + 1), at(i + 1, j), d, 0.25]); }
      if (i < R - 2) this.links.push([at(i, j), at(i + 2, j), dn * 2, of.stiff ?? 0.12]);
      if (j < C - 2) this.links.push([at(i, j), at(i, j + 2), (width(j) + width(j + 1)) * wide, (of.stiff ?? 0.12) * 1.5]);
    }
  }
  step(now: Now, dt: number): void {
    const { cols: C, rows: R } = this.of, air = this.of.air ?? 1, G = 390, p = this.p, q = this.q, floor = now.floor ?? 0.7;
    for (let k = C; k < p.length; k++) {
      const a = p[k], b = q[k], i = Math.floor(k / C), j = k % C;
      const v: V3 = [(a[0] - b[0]) / dt, (a[1] - b[1]) / dt, (a[2] - b[2]) / dt];
      // (the wind on the face it turns to it; along it the air only drags a little)
      const l = p[i * C + Math.max(0, j - 1)], r = p[i * C + Math.min(C - 1, j + 1)], u = p[(i - 1) * C + j], d = p[Math.min(R - 1, i + 1) * C + j];
      const n = norm(cross(sub(r, l), sub(d, u)), [1, 0, 0]), rel = sub(now.wind, v), f = dot(rel, n);
      const push = [...add(mul(n, f * 5.2 * air), mul(rel, 1.1 * air))];
      if (this.of.keeps) {
        const o = now.out[j], s = Math.hypot(o[0], o[1]) || 1, tx = -o[1] / s, ty = o[0] / s, top = now.top[j], h = i / (R - 1), one = now.top[Math.min(C - 1, j + 1)], two = now.top[Math.max(0, j - 1)];
        const want = (j - (C - 1) / 2) * (Math.hypot(one[0] - two[0], one[1] - two[1]) / (j > 0 && j < C - 1 ? 2 : 1)) * this.of.flare * h, back = -this.of.keeps * h * ((a[0] - top[0]) * tx + (a[1] - top[1]) * ty - want);
        push[0] += tx * back; push[1] += ty * back;
      }
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      a[0] += v[0] * dt + push[0] * dt * dt; a[1] += v[1] * dt + push[1] * dt * dt; a[2] += v[2] * dt + (push[2] - G * (this.of.heavy ?? 1)) * dt * dt;
    }
    for (let j = 0; j < C; j++) { q[j] = [...p[j]] as P3; p[j] = [...now.top[j]] as P3; }
    const on = now.cling ? new Int8Array(p.length).fill(-1) : null;
    for (let pass = 0; pass < 7; pass++) {
      for (const [a, b, L, s] of this.links) {
        const A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dy, dz) || 1e-4, e = ((l - L) / l) * s;
        // (a fold may be shorter than its cloth, never much longer)
        if (s < 1 && l > L && s < 0.2) continue;
        const ha = a < C ? 0 : b < C ? 1 : 0.5, hb = b < C ? 0 : a < C ? 1 : 0.5;
        A[0] += dx * e * ha; A[1] += dy * e * ha; A[2] += dz * e * ha; B[0] -= dx * e * hb; B[1] -= dy * e * hb; B[2] -= dz * e * hb;
      }
      for (let k = C; k < p.length; k++) {
        const a = p[k];
        for (let i = 0; i < now.rods.length; i++) {
          const r = now.rods[i], ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(a, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t, o = sub(a, c), l = len(o);
          if (l < rad) { const m = l < 1e-3 ? 0 : rad / l, to = l < 1e-3 ? add(c, mul(now.out[k % C], rad)) : add(c, mul(o, m)); a[0] = to[0]; a[1] = to[1]; a[2] = to[2]; if (on) on[k] = i; }
        }
        if (now.wall) {
          const w = now.wall, r = sub(a, w.at), al = dot(r, w.t), d = dot(r, w.n);
          if (al > -8 && al < w.long + 2 && Math.abs(dot(r, w.e)) < w.wide + 2 && d < 2.1 && d > -9) { const m = 2.1 - d; a[0] += w.n[0] * m; a[1] += w.n[1] * m; a[2] += w.n[2] * m; }
        }
        if (a[2] < floor) { a[2] = floor; const b = q[k]; b[0] += (a[0] - b[0]) * 0.5; b[1] += (a[1] - b[1]) * 0.5; }
      }
    }
    // (what lies on him goes the way he goes: it holds there till more than its own weight pulls at it; what slips is braked)
    if (on && this.was && this.was.length === now.rods.length) for (let k = C; k < p.length; k++) {
      if (on[k] < 0) continue;
      const r = now.rods[on[k]], o = this.was[on[k]], a = p[k], b = q[k], ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(a, r.a), ab) / (dot(ab, ab) || 1))), v = sub(lerp3(r.a, r.b, t), lerp3(o.a, o.b, t)), f = now.cling as number;
      if (this.lain && this.lain[k] >= 0 && Math.hypot(a[0] - b[0] - v[0], a[1] - b[1] - v[1], a[2] - b[2] - v[2]) < 0.03 * f * (dt * 240) ** 2) { for (let x = 0; x < 3; x++) a[x] = b[x] + v[x]; continue; }
      for (let x = 0; x < 3; x++) b[x] += (a[x] - v[x] - b[x]) * f;
    }
    this.was = now.rods; this.lain = on;
  }
  /** Laid as it hung somewhere else, at rest. */
  lay(rows: readonly (readonly V3[])[]): void { rows.flat().forEach((v, k) => { this.p[k] = [...v] as P3; this.q[k] = [...v] as P3; }); }
  /** Its rows of points now. */
  rows(): V3[][] {
    const { cols: C, rows: R } = this.of;
    return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (__, j) => [...this.p[i * C + j]] as unknown as V3));
  }
}
const mulsum = (p: readonly V3[]): V3 => mul(p.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / p.length);
