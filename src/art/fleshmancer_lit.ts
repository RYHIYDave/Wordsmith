// HIS OWN FIRE LIGHTS HIM (stills only: art/fleshmancer_onearm.ts): the skull burning on his staff is a lamp that stands somewhere, and whatever faces it takes its light: hood,
// shoulder, the ridge of the great arm. In four clean steps, near ones gold, far ones rose; each stuff keeps its own colour and goes warm in it, so that his red stays red and
// his bone stays bone; what stands between it and a plane keeps that plane dark. Nothing knows of it that does not ask (art/anew_solid.ts `Solid7.lamp`).
import type { RGB, Solid7 } from './anew_solid';
import { dot, len, mul, sub } from './skeleton';
import type { V3 } from './skeleton';

/** A fire: where, how far it carries, how strong; `skip`: the parts that throw no shadow from it (what holds it). */
export interface Fire { at: V3; r: number; k: number; skip?: RegExp }
const AX: readonly (readonly [V3, V3, V3])[] = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]];
const CUBE = 256;
/** What the fire makes of a stuff's own colour, by its step (0 none): tones lighter; times; and added. */
const UP = [0, 1, 1, 2, 3], TIMES: readonly RGB[] = [[1, 1, 1], [1.0, 0.83, 0.86], [1.07, 0.88, 0.76], [1.12, 0.96, 0.74], [1.1, 1.0, 0.8]], PLUS: readonly RGB[] = [[0, 0, 0], [9, 1, 8], [17, 6, 5], [26, 14, 4], [34, 24, 10]];
export const FIRE_STEP = [0.13, 0.27, 0.44, 0.66] as const;
export function litByFire(b: Solid7, fires: readonly Fire[], own?: (m: number, t: number, step: number) => RGB | null): void {
  const maps: (Float32Array[] | null)[] = fires.map(() => null);
  const see = (f: Fire): Float32Array[] => {
    const nm = b.parts(), cast = b.tris.filter((t) => !b.stuffs[t.m].glows && !(f.skip?.test(nm[t.g]) ?? false)).map((t) => t.p.map((p) => sub(p, f.at)));
    return AX.map(([n, x, y]) => {
      const m = new Float32Array(CUBE * CUBE);
      for (const tri of cast) {
        const q = tri.map((d) => [dot(d, x), dot(d, y), dot(d, n)] as V3);
        if (q.some((v) => v[2] < 0.6) || q.every((v) => v[0] > v[2]) || q.every((v) => v[0] < -v[2]) || q.every((v) => v[1] > v[2]) || q.every((v) => v[1] < -v[2])) continue;
        const [A, B, C] = q.map((v) => [(v[0] / v[2] + 1) * 0.5 * CUBE, (v[1] / v[2] + 1) * 0.5 * CUBE, 1 / v[2]]), d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        if (Math.abs(d) < 1e-9) continue;
        for (let Y = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)); Y <= Math.min(CUBE - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5)); Y++) for (let X = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)); X <= Math.min(CUBE - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5)); X++) {
          const px = X + 0.5 - A[0], py = Y + 0.5 - A[1], u = (px * (C[1] - A[1]) - (C[0] - A[0]) * py) / d, v = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / d;
          if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
          const z = A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * v, i = Y * CUBE + X; if (z > m[i]) m[i] = z;
        }
      }
      return m;
    });
  };
  /** How much of a fire a plane has. */
  const on = (k: number, P: V3, n: V3): number => {
    const f = fires[k], to = sub(f.at, P), d = len(to) || 1, nl = (dot(n, to) / d + 0.12) / 1.12;
    if (nl <= 0.03) return 0;
    const e = (f.k * (0.15 + 0.85 * nl)) / (1 + (d / f.r) ** 2);
    if (e < FIRE_STEP[0]) return 0;
    const seen = (maps[k] ??= see(f)), v = mul(to, -1), a = v.map(Math.abs), s = a[0] >= a[1] && a[0] >= a[2] ? (v[0] > 0 ? 0 : 1) : a[1] >= a[2] ? (v[1] > 0 ? 2 : 3) : v[2] > 0 ? 4 : 5, [, x, y] = AX[s], z = Math.max(a[0], a[1], a[2]);
    const X = Math.min(CUBE - 1, Math.floor((dot(v, x) / z + 1) * 0.5 * CUBE)), Y = Math.min(CUBE - 1, Math.floor((dot(v, y) / z + 1) * 0.5 * CUBE));
    return 1 / Math.max(1e-6, seen[s][Y * CUBE + X]) < z - 1.5 - 0.02 * z ? 0 : e;
  };
  b.lamp = (P, n, m, t) => {
    const s = b.stuffs[m]; if (s.glows) return null;
    let e = 0; for (let k = 0; k < fires.length; k++) e = Math.max(e, on(k, P, n));
    const step = e > FIRE_STEP[3] ? 4 : e > FIRE_STEP[2] ? 3 : e > FIRE_STEP[1] ? 2 : e > FIRE_STEP[0] ? 1 : 0, o = own?.(m, t, step);
    if (o) return o;
    if (!step) return null;
    const c = s.ramp[Math.min(6, t + (t === 0 ? Math.min(1, UP[step]) : UP[step]))], q = TIMES[step], p = PLUS[step], w = t === 0 ? 0.4 : 1;
    return [0, 1, 2].map((i) => Math.min(255, c[i] * q[i] + p[i] * w)) as unknown as RGB;
  };
}
