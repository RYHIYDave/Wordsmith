// CLOTH THAT HANGS AND FOLLOWS, for the heroes drawn large (art/warrior_first.ts his coat's flaps): sheets of points, each hung along its upper edge from
// something that moves, pulled down by their weight, held to their lengths, blown by the wind he makes and by a little of its own, kept out of his legs and
// off the floor. A move is stepped through once, 240 times a second; every picture of it, from every side, takes its cloth from there.
import { add, cross, dot, len, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

/** What cloth cannot go through: a rod with a round end, thick `ra` at `a`, `rb` at `b`. */
export interface Rod { a: V3; b: V3; ra: number; rb: number }
export interface SheetOf { cols: number; rows: number; /** how long it is; how much wider at its foot */ long: number; flare: number; /** how stiff against folding (0 to 1) */ stiff?: number; /** how heavy the air is on it */ air?: number; /** how soon a swing of it dies away (a second: this many times e) */ tame?: number }
/** What a moment gives it: where its upper edge is (`cols` points), the way it leaves there, what is in its way, the wind (lengths a second). */
export interface Now { top: readonly V3[]; out: readonly V3[]; rods: readonly Rod[]; wind: V3; /** how high the floor is */ floor?: number; /** a wave that runs down it from its upper edge, as in a flag: how strong, where it is in its round, how many of it lie on the cloth */ wave?: { k: number; at: number; n: number } }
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
    const { cols: C, rows: R } = this.of, air = this.of.air ?? 1, keep = Math.exp(-(this.of.tame ?? 0) * dt), G = 390, p = this.p, q = this.q, floor = now.floor ?? 0.7;
    for (let k = C; k < p.length; k++) {
      const a = p[k], b = q[k], i = Math.floor(k / C), j = k % C;
      const v: V3 = [(a[0] - b[0]) / dt, (a[1] - b[1]) / dt, (a[2] - b[2]) / dt];
      // (the wind on the face it turns to it; along it the air only drags a little)
      const l = p[i * C + Math.max(0, j - 1)], r = p[i * C + Math.min(C - 1, j + 1)], u = p[(i - 1) * C + j], d = p[Math.min(R - 1, i + 1) * C + j];
      const n = norm(cross(sub(r, l), sub(d, u)), [1, 0, 0]), rel = sub(now.wind, v), f = dot(rel, n);
      const push = [...add(mul(n, f * 5.2 * air), mul(rel, 1.1 * air))] as P3;
      if (now.wave) { const u = i / (R - 1), e = now.wave.k * Math.min(1, u * 1.6) * Math.sin(u * now.wave.n * Math.PI * 2 - now.wave.at); push[0] += n[0] * e; push[1] += n[1] * e; push[2] += n[2] * e; }
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      a[0] += v[0] * dt * keep + push[0] * dt * dt; a[1] += v[1] * dt * keep + push[1] * dt * dt; a[2] += v[2] * dt * keep + (push[2] - G) * dt * dt;
    }
    for (let j = 0; j < C; j++) { q[j] = [...p[j]] as P3; p[j] = [...now.top[j]] as P3; }
    const rods = now.rods.map((r) => { const dx = r.b[0] - r.a[0], dy = r.b[1] - r.a[1], dz = r.b[2] - r.a[2]; return { x: r.a[0], y: r.a[1], z: r.a[2], dx, dy, dz, dd: dx * dx + dy * dy + dz * dz || 1, ra: r.ra, dr: r.rb - r.ra }; });
    for (let pass = 0; pass < 7; pass++) {
      for (const [a, b, L, s] of this.links) {
        const A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dy, dz) || 1e-4, e = ((l - L) / l) * s;
        // (a fold may be shorter than its cloth, never much longer)
        if (s < 1 && l > L && s < 0.2) continue;
        const ha = a < C ? 0 : b < C ? 1 : 0.5, hb = b < C ? 0 : a < C ? 1 : 0.5;
        A[0] += dx * e * ha; A[1] += dy * e * ha; A[2] += dz * e * ha; B[0] -= dx * e * hb; B[1] -= dy * e * hb; B[2] -= dz * e * hb;
      }
      // (what is in its way, asked in every second pass and in the last: plain numbers, it is the slowest part)
      if (pass % 2) continue;
      for (let k = C; k < p.length; k++) {
        const a = p[k];
        for (const r of rods) {
          const px = a[0] - r.x, py = a[1] - r.y, pz = a[2] - r.z, t = Math.max(0, Math.min(1, (px * r.dx + py * r.dy + pz * r.dz) / r.dd)), ox = px - r.dx * t, oy = py - r.dy * t, oz = pz - r.dz * t, rad = r.ra + r.dr * t, l2 = ox * ox + oy * oy + oz * oz;
          if (l2 >= rad * rad) continue;
          const l = Math.sqrt(l2), o = now.out[k % C], m = l < 1e-3 ? rad : rad / l, cx = a[0] - ox, cy = a[1] - oy, cz = a[2] - oz;
          a[0] = cx + (l < 1e-3 ? o[0] : ox) * m; a[1] = cy + (l < 1e-3 ? o[1] : oy) * m; a[2] = cz + (l < 1e-3 ? o[2] : oz) * m;
        }
        if (a[2] < floor) { a[2] = floor; const b = q[k]; b[0] += (a[0] - b[0]) * 0.5; b[1] += (a[1] - b[1]) * 0.5; }
      }
    }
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
