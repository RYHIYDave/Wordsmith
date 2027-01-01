// WHAT IS LOOSE ON THE GLADIATOR: his leather strips and his cloth (`Drape`), the long hair of his crest (`Strand`). A strip is laid down from the belt a step at a time, over
// the thigh if one is in its way, so that it never folds up or goes through him; its swing is one spring of its own, shaken by how the belt goes and by the air.
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** What nothing loose can go through: a rod with a round end, thick `ra` at `a`, `rb` at `b`. */
export interface Rod { a: V3; b: V3; ra: number; rb: number }
type P3 = [number, number, number];
/** What a moment gives a sheet: where its upper edge is, the way out from him there, what is in its way, the air (lengths a second). */
export interface Edge { top: readonly V3[]; out: readonly V3[]; rods: readonly Rod[]; wind: V3; /** a strip's two edges go no further apart than so many times its breadth at the belt (none: as they will) */ most?: number }

export class Drape {
  private readonly off: P3 = [0, 0, 0];
  private readonly vel: P3 = [0, 0, 0];
  private was: V3 | null = null;
  /** `long`: from the belt to its foot, in `rows` steps; `stiff`: how fast it swings back; `flare`: how far it stands off him by itself. */
  constructor(readonly of: { long: number; rows: number; stiff: number; flare: number; air: number }) {}
  still(): void { this.off.fill(0); this.vel.fill(0); this.was = null; }
  step(e: Edge, dt: number): void {
    const mid = middle(e.top), v = this.was ? mul(sub(mid, this.was), 1 / dt) : ([0, 0, 0] as V3), { stiff, air } = this.of;
    this.was = mid;
    // (its foot stays behind while the belt goes; the air pushes it; it swings back past its place and settles)
    for (let i = 0; i < 3; i++) {
      this.vel[i] += (-stiff * this.off[i] - 7.5 * this.vel[i] + (e.wind[i] - v[i]) * air * (i === 2 ? 5 : 9)) * dt;
      this.off[i] = Math.max(-16, Math.min(16, this.off[i] + this.vel[i] * dt));
    }
  }
  /** Its rows of points now. */
  rows(e: Edge): V3[][] {
    const { long, rows: R, flare } = this.of, seg = long / (R - 1), C = e.top.length, lag = mul(this.off as unknown as V3, 1 / long);
    const col = e.top.map((t, j) => {
      // (what blows it against him does not blow it through him)
      const o = e.out[j], ps: V3[] = [t], blown = sub(lag, mul(o, 0.88 * Math.min(0, dot(lag, o))));
      let way = norm(add([0, 0, -1], mul(o, flare)));
      for (let i = 1; i < R; i++) {
        const k = i / (R - 1), d = norm(add(add(mul(way, 0.5), add([0, 0, -0.5], mul(o, 0.5 * flare))), mul(blown, 0.4 + 1.2 * k)));
        let p = add(ps[i - 1], mul(d, seg));
        for (const r of e.rods) p = outOf(r, p, o);
        way = norm(sub(p, ps[i - 1]), d);
        ps.push(add(ps[i - 1], mul(way, seg)));
      }
      return ps;
    });
    // (one cloth: no point goes its own way)
    if (C > 2) for (let pass = 0; pass < 2; pass++) for (let i = 1; i < R; i++) { const was = col.map((c) => c[i]); for (let j = 0; j < C; j++) col[j][i] = lerp3(was[j], mul(add(was[Math.max(0, j - 1)], was[Math.min(C - 1, j + 1)]), 0.5), 0.45); }
    // (`most`: a strip is one piece of leather: where a thigh has gone in between its two edges they come together again behind it)
    if (C === 2 && e.most) { const w = len(sub(e.top[1], e.top[0])) * e.most; for (let i = 1; i < R; i++) { const a = col[0][i], b = col[1][i], l = len(sub(b, a)); if (l > w) { const k = (1 - w / l) / 2; col[0][i] = lerp3(a, b, k); col[1][i] = lerp3(b, a, k); } } }
    return Array.from({ length: R }, (_, i) => col.map((c) => (c[i][2] < 0.7 ? [c[i][0], c[i][1], 0.7] : c[i])));
  }
}
const middle = (p: readonly V3[]): V3 => mul(p.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / p.length);
/** A point out of a rod, by the way that leads both off the rod and away from him. */
function outOf(r: Rod, p: V3, o: V3): V3 {
  const ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(p, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t, d = sub(p, c), l = len(d);
  if (l >= rad) return p;
  const way = norm(add(mul(norm(d, o), 0.6), o)), b = dot(d, way), q = -b + Math.sqrt(Math.max(0, b * b - l * l + rad * rad));
  return add(p, mul(way, q));
}
void cross;

/** A LOCK OF LONG HAIR: a chain of points from its root, pushed out the way it grows, pulled down a little, blown, kept off his back. */
export class Strand {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  constructor(readonly long: number, readonly n: number, root: V3, way: V3, readonly heavy = 1) {
    for (let i = 0; i < n; i++) { const a = add(root, mul(way, (long * i) / (n - 1))); this.p.push([...a] as P3); this.q.push([...a] as P3); }
  }
  /** `fwd`: the way his face looks: the hair is never blown or thrown before the place it is bound at. */
  step(root: V3, way: V3, rods: readonly Rod[], wind: V3, dt: number, fwd?: V3): void {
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
    // (however fast he goes: each piece as long as it is, and none before his face)
    for (let i = 1; i < n; i++) {
      const A = p[i - 1], C = p[i];
      if (fwd) { const over = dot(sub(C as unknown as V3, root), fwd) - 1.5; if (over > 0) for (let x = 0; x < 3; x++) C[x] -= fwd[x] * over; }
      const d = sub(C as unknown as V3, A as unknown as V3), l = len(d) || 1e-4;
      if (l > seg * 1.04 || l < seg * 0.7) for (let x = 0; x < 3; x++) C[x] = A[x] + (d[x] / l) * seg;
    }
  }
  points(): V3[] { return this.p.map((a) => [...a] as unknown as V3); }
}
