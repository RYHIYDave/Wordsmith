// WHAT IS LOOSE ON THE GLADIATOR: his leather strips, his cloth's two tongues, the long hair of his crest. The sheets are the Warrior helper's cloth (art/warrior-first,
// first_cloth.ts), a copy of his own; the hair (`Strand`) and `GfLoose`, all of it together, are his.
// CLOTH THAT HANGS AND FOLLOWS: sheets of points, each hung along its upper edge from
// something that moves, pulled down by their weight, held to their lengths, blown by the wind he makes and by a little of its own, kept out of his legs and
// off the floor. A move is stepped through once, 240 times a second; every picture of it, from every side, takes its cloth from there.
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** What cloth cannot go through: a rod with a round end, thick `ra` at `a`, `rb` at `b`. */
export interface Rod { a: V3; b: V3; ra: number; rb: number }
export interface SheetOf { cols: number; rows: number; /** how long it is; how much wider at its foot */ long: number; flare: number; /** how stiff against folding (0 to 1) */ stiff?: number; /** how heavy the air is on it */ air?: number }
/** What a moment gives it: where its upper edge is (`cols` points), the way it leaves there, what is in its way, the wind (lengths a second). */
export interface Now { top: readonly V3[]; out: readonly V3[]; rods: readonly Rod[]; wind: V3; /** how high the floor is */ floor?: number }
type P3 = [number, number, number];

export class Hung {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  private readonly links: [number, number, number, number][] = [];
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
      const push = add(mul(n, f * 5.2 * air), mul(rel, 1.1 * air));
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      a[0] += v[0] * dt + push[0] * dt * dt; a[1] += v[1] * dt + push[1] * dt * dt; a[2] += v[2] * dt + (push[2] - G) * dt * dt;
    }
    for (let j = 0; j < C; j++) { q[j] = [...p[j]] as P3; p[j] = [...now.top[j]] as P3; }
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
        for (const r of now.rods) {
          const ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(a, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t, o = sub(a, c), l = len(o);
          if (l < rad) { const m = l < 1e-3 ? 0 : rad / l, to = l < 1e-3 ? add(c, mul(now.out[k % C], rad)) : add(c, mul(o, m)); a[0] = to[0]; a[1] = to[1]; a[2] = to[2]; }
        }
        if (a[2] < floor) { a[2] = floor; const b = q[k]; b[0] += (a[0] - b[0]) * 0.5; b[1] += (a[1] - b[1]) * 0.5; }
      }
    }
  }
  /** Its rows of points now. */
  rows(): V3[][] {
    const { cols: C, rows: R } = this.of;
    return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (__, j) => [...this.p[i * C + j]] as unknown as V3));
  }
}
const mulsum = (p: readonly V3[]): V3 => mul(p.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / p.length);

/** A LOCK OF LONG HAIR: a chain of points from its root, pushed out the way it grows, pulled down a little, blown, kept off his back. */
export class Strand {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  constructor(readonly long: number, readonly n: number, root: V3, way: V3, readonly heavy = 1) {
    for (let i = 0; i < n; i++) { const a = add(root, mul(way, (long * i) / (n - 1))); this.p.push([...a] as P3); this.q.push([...a] as P3); }
  }
  step(root: V3, way: V3, rods: readonly Rod[], wind: V3, dt: number): void {
    const { n, p, q } = this, seg = this.long / (n - 1);
    for (let i = 1; i < n; i++) {
      const a = p[i], b = q[i], k = i / (n - 1), rest = add(root, mul(way, seg * i)), v: V3 = [(a[0] - b[0]) / dt, (a[1] - b[1]) / dt, (a[2] - b[2]) / dt];
      // (hair of a horse, bound at its root: it springs back to the way it grows, the less the further out)
      const hold = 260 * (1 - k) ** 1.5, f = add(add(mul(sub(wind, v), 6.5), mul(sub(rest, a), hold)), [0, 0, -300 * this.heavy]);
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      a[0] += v[0] * dt + f[0] * dt * dt; a[1] += v[1] * dt + f[1] * dt * dt; a[2] += v[2] * dt + f[2] * dt * dt;
    }
    q[0] = [...p[0]] as P3; p[0] = [...root] as P3;
    for (let pass = 0; pass < 6; pass++) for (let i = 1; i < n; i++) {
      const A = p[i - 1], C = p[i], d = sub(C as unknown as V3, A as unknown as V3), l = len(d) || 1e-4, e = (l - seg) / l, ha = i === 1 ? 0 : 0.5, hb = 1 - ha;
      A[0] += d[0] * e * ha; A[1] += d[1] * e * ha; A[2] += d[2] * e * ha; C[0] -= d[0] * e * hb; C[1] -= d[1] * e * hb; C[2] -= d[2] * e * hb;
      if (i > 1) for (const r of rods) {
        const ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(C as unknown as V3, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t, o = sub(C as unknown as V3, c), h = len(o);
        if (h < rad && h > 1e-3) { const m = rad / h; C[0] = c[0] + o[0] * m; C[1] = c[1] + o[1] * m; C[2] = c[2] + o[2] * m; }
      }
    }
  }
  points(): V3[] { return this.p.map((a) => [...a] as unknown as V3); }
}
