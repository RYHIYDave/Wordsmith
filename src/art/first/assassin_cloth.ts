// THE ASSASSIN'S CLOAK, as it moves: one sheet hung from his shoulders under the mantle, whole down to his hips and from there on in long points, each a
// strip of its own that hangs like smoke: light at its foot, never quite still. Stepped 240 times a second through a move; every picture of it, from every
// side, takes its cloth from there (`cloakThrough`). Drawn by art/first/assassin.ts. (The way of reckoning is the Warrior's coat's, art/first_cloth.ts.)
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export interface Rod { a: V3; b: V3; ra: number; rb: number }
/** THE POINTS, from his left shoulder round his back to his right one: how long each is from the shoulder to its tip, how wide it is among the others.
 * Short on his left, where the long back leg shows, longest over his right hip. */
export const POINTS: readonly { long: number; wide: number }[] = [
  { long: 33, wide: 0.9 }, { long: 50, wide: 1.0 }, { long: 42, wide: 0.9 }, { long: 64, wide: 1.25 }, { long: 52, wide: 0.9 }, { long: 65, wide: 1.15 }, { long: 48, wide: 1.0 },
];
/** Each strip has three lines of points; so many rows; from this row on it hangs by itself. */
export const LINES = 3, ROWS = 14, WHOLE = 6;
const COLS = POINTS.length * LINES;
/** What a moment gives it: its upper edge (`COLS` points, `edgeOf`), the way it leaves there, what is in its way, the wind (lengths a second). */
export interface Now { top: readonly V3[]; out: readonly V3[]; rods: readonly Rod[]; /** down his back: how it lies at the start */ down: V3; wind: V3; floor?: number; /** each point's length, if not `POINTS`' own (in town he wears it long) */ long?: readonly number[]; /** how much its points float and breathe (1; in town they only hang) */ floats?: number }
type P3 = [number, number, number];
/** Where along the upper edge (0 to 1) each of its columns is. */
export const ALONG: readonly number[] = ((): number[] => {
  const all = POINTS.reduce((s, p) => s + p.wide, 0), out: number[] = [];
  let at = 0;
  for (const p of POINTS) { for (let k = 0; k < LINES; k++) out.push((at + (p.wide * k) / (LINES - 1)) / all); at += p.wide; }
  return out;
})();

export class Cloak {
  readonly p: P3[] = [];
  private readonly q: P3[] = [];
  private readonly links: [number, number, number, number][] = [];
  private t = 0;
  constructor(now: Now) {
    const LONG = now.long ?? POINTS.map((p) => p.long);
    const at = (i: number, j: number): number => i * COLS + j;
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const L = (LONG[Math.floor(j / LINES)] * i) / (ROWS - 1), p = add(now.top[j], add(mul(now.out[j], 0.2 * L), mul(now.down, 0.85 * L)));
      this.p.push([...p] as P3); this.q.push([...p] as P3);
    }
    // (its width: at the hips so much wider than at the shoulders, a strip at its foot no wider than there)
    const total = 72;
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const st = Math.floor(j / LINES), dn = LONG[st] / (ROWS - 1), k = Math.min(1, i / WHOLE);
      if (i < ROWS - 1) this.links.push([at(i, j), at(i + 1, j), dn, 1]);
      if (i < ROWS - 2) this.links.push([at(i, j), at(i + 2, j), dn * 2, 0.1]);
      if (j % LINES < LINES - 1) {
        const top = len(sub(now.top[j + 1], now.top[j])), w = top + ((ALONG[j + 1] - ALONG[j]) * total - top) * k;
        this.links.push([at(i, j), at(i, j + 1), w, 0.8]);
        if (i < ROWS - 1) { const d = Math.hypot(dn, w); this.links.push([at(i, j), at(i + 1, j + 1), d, 0.2], [at(i, j + 1), at(i + 1, j), d, 0.2]); }
      } else if (j < COLS - 1 && i <= WHOLE) this.links.push([at(i, j), at(i, j + 1), 0, 1]);
    }
  }
  step(now: Now, dt: number): void {
    const p = this.p, q = this.q, floor = now.floor ?? 0.8, G = 330, light = now.floats ?? 1;
    this.t += dt;
    for (let k = COLS; k < p.length; k++) {
      const a = p[k], b = q[k], i = Math.floor(k / COLS), j = k % COLS, st = Math.floor(j / LINES), low = Math.max(0, (i - WHOLE) / (ROWS - 1 - WHOLE));
      const v: V3 = [(a[0] - b[0]) / dt, (a[1] - b[1]) / dt, (a[2] - b[2]) / dt];
      const l = p[k - (j % LINES ? 1 : 0)], r = p[k + (j % LINES < LINES - 1 ? 1 : 0)], u = p[k - COLS], d = p[Math.min(ROWS - 1, i + 1) * COLS + j];
      const n = norm(cross(sub(r, l), sub(d, u)), [1, 0, 0]);
      // (the breath of each point: a slow wave that runs down it)
      const ph = this.t * (2.1 + 0.23 * st) - i * 0.55 + st * 1.9, br = 30 * low * light, w: V3 = [now.wind[0] + br * Math.sin(ph), now.wind[1] + br * Math.cos(ph * 0.83 + 1), now.wind[2] + 16 * low * light * Math.sin(ph * 1.2 + 2)];
      const rel = sub(w, v), f = dot(rel, n), push = add(mul(n, f * 5), mul(rel, 1.5 + 1.6 * low));
      b[0] = a[0]; b[1] = a[1]; b[2] = a[2];
      // (the lower the lighter: a point hangs like smoke)
      a[0] += v[0] * dt + push[0] * dt * dt; a[1] += v[1] * dt + push[1] * dt * dt; a[2] += v[2] * dt + (push[2] - G * (1 - 0.72 * low * light)) * dt * dt;
    }
    for (let j = 0; j < COLS; j++) { q[j] = [...p[j]] as P3; p[j] = [...now.top[j]] as P3; }
    for (let pass = 0; pass < 8; pass++) {
      for (const [a, b, L, s] of this.links) {
        const A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dy, dz) || 1e-4;
        if (s < 1 && s > 0.3 && l < L * 1.0 && l > L * 0.55) continue;
        const e = ((l - (s > 0.3 && s < 1 && l < L ? L * 0.55 : L)) / l) * s, ha = a < COLS ? 0 : b < COLS ? 1 : 0.5, hb = b < COLS ? 0 : a < COLS ? 1 : 0.5;
        if (s < 0.15 && l > L) continue;
        A[0] += dx * e * ha; A[1] += dy * e * ha; A[2] += dz * e * ha; B[0] -= dx * e * hb; B[1] -= dy * e * hb; B[2] -= dz * e * hb;
      }
      for (let k = COLS; k < p.length; k++) {
        const a = p[k];
        for (const r of now.rods) {
          const ab = sub(r.b, r.a), t = Math.max(0, Math.min(1, dot(sub(a, r.a), ab) / (dot(ab, ab) || 1))), c = lerp3(r.a, r.b, t), rad = r.ra + (r.rb - r.ra) * t, o = sub(a, c), l = len(o);
          if (l < rad) { const to = l < 1e-3 ? add(c, mul(now.out[k % COLS], rad)) : add(c, mul(o, rad / l)); a[0] = to[0]; a[1] = to[1]; a[2] = to[2]; }
        }
        if (a[2] < floor) { a[2] = floor; const b = q[k]; b[0] += (a[0] - b[0]) * 0.35; b[1] += (a[1] - b[1]) * 0.35; }
      }
    }
  }
  rows(): V3[][] { return Array.from({ length: ROWS }, (_, i) => Array.from({ length: COLS }, (__, j) => [...this.p[i * COLS + j]] as unknown as V3)); }
}
export type Hang = readonly (readonly V3[])[];
