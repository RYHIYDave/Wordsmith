// WHAT GOES ON BEYOND AND BELOW a place made solid (world.ts): two pictures laid end to end, 24 tiles each way (1536 by 768 dots), that slide
// slowly under the floor. A place gives a shape that repeats every 24 tiles (`near`), where the light comes down in it, and one round light that
// lies in the water. NO DOT IS DITHERED HERE: flat shapes that go paler and colder with distance, and the edge of the light is an edge.
import { AX, AY, K, LX, LY, LZ, ZPX } from './world';
import { h2, noise } from './shapes';

export const P = 24, PW = 1536, PH = 768;
/** What is nearest: how far, and whether it is the water. */
export type DeepShape = (x: number, y: number, z: number, far: boolean) => number;
/** `own`: a tone of the place's own for a dot (its lights and what they fall on), or null. */
export type Deep = {
  /** A deep with a light of its own: its dots (0 nothing, else 1 + its tone), in place of all below. */
  dot?: (sx: number, sy: number, far: boolean) => number;
  /** How high and how long the blocks are that its sides are jointed in; 0.7 by 1.7 if not told; the third: how broad the joints (0.05). */
  course?: [number, number, number?];
  /** A light of its own that lies in the near one's water: how many tones brighter, 0 none (then the far one is seen through it). */
  pool?: (x: number, y: number) => number;
  own?: (x: number, y: number, z: number, nx: number, ny: number, nz: number, v: number, far: boolean) => number | null; near: DeepShape; shafts: number[][]; moon: [number, number, number] | null; top: number };
const mx = Math.max, mn = Math.min, ab = Math.abs;
export const wrap = (v: number, n = P): number => v - Math.floor(v / n) * n;
/** From -12 to 12 about `a`, the short way round. */
export const about = (v: number, a: number): number => wrap(v - a + P / 2) - P / 2;
let D: Deep, far = false, row = 1;
export const layDeep = (d: Deep, f: boolean, mist: number): void => { D = d; far = f; row = mist; };
const near = (x: number, y: number, z: number): number => mn(z, D.near(wrap(x), wrap(y), z, far));
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, tm: number): number {
  let t = 0;
  for (let n = 0; n < 520 && t < tm; n++) { const d = near(x + dx * t, y + dy * t, z + dz * t); if (d < 0.006) return t; t += mx(0.006, mn(1.2, d * 0.62)); }
  return -1;
}
const shaft = (x: number, y: number, z: number): boolean => {
  for (const [a, b, r] of D.shafts) {
    const p = about(x + AX * z, a), q = about(y + AY * z, b);
    if (ab(p) < r && ab(q) < r * 0.8 && ab(wrap(p + r, r * 0.66) - r * 0.33) > 0.16) return true;
  }
  return false;
};
export function deepDot(sx: number, sy: number): number {
  if (D.dot) { const v = D.dot(sx, sy, far); return v ? row + v - 1 : 0; }
  // (the far one: the same place half as big, moved over)
  const X = far ? (sx + 0.5) * 2 + 420 : sx + 0.5, Y = far ? (sy + 0.5) * 2 + 260 : sy + 0.5;
  const s = (Y + ZPX * D.top) / 16, q = X / 32, x = (s + q) / 2, y = (s - q) / 2, n = Math.sqrt(2 * K * K + 1);
  const dx = -K / n, dy = -K / n, dz = -1 / n, t = march(x, y, D.top, dx, dy, dz, 15 * n);
  const put = (v: number): number => row + mx(0, mn(8, Math.round(v)));
  if (t < 0) return far ? put(1) : 0;
  const px = x + dx * t, py = y + dy * t, pz = D.top + dz * t;
  if (D.near(wrap(px), wrap(py), pz, far) > pz && pz < 0.05) {
    // (the near one's water lets the far one through, but where a light of its own lies in it)
    if (!far) { const w = D.pool ? D.pool(wrap(px), wrap(py)) : 0; return w > 0 ? put(1.15 + w) : 0; }
    const rip = Math.sin(Y * 0.75 + noise(X * 0.02, Y * 0.1, 2) * 9);
    if (D.moon) {
      const [mx0, my0, r] = D.moon, u = sx - mx0 + (rip > 0.5 ? 7 : 0) + noise(3, sy * 0.35, 4) * 12 - 6, v = sy - my0, q0 = Math.hypot(u, v);
      if (q0 < r && rip <= 0.93) return put(8 - mx(0, noise(sx * 0.045, sy * 0.045, 9) - 0.45) * 2.6 - (q0 > r - 6 ? 1 : 0));
      const gl = mx(0, 1 - ab(u) / (r + 4 + ab(v) * 0.35)) * mx(0, 1 - ab(v) / (r * 4.2)) * (rip > 0.25 ? 4.2 : 1.1);
      return put(1.15 + (rip > 0.9 ? 0.55 : 0) + gl + (q0 < r * 5 ? 0.5 : 0));
    }
    return put(1.15 + (rip > 0.9 ? 0.55 : 0));
  }
  const e = 0.03, nx = near(px + e, py, pz) - near(px - e, py, pz), ny = near(px, py + e, pz) - near(px, py - e, pz), nz = near(px, py, pz + e) - near(px, py, pz - e), nl = Math.hypot(nx, ny, nz) || 1;
  const face = (nx * LX + ny * LY + nz * LZ) / nl, up = nz / nl > 0.7;
  const lit = face > 0.03 && shaft(px, py, pz) && march(px + (nx / nl) * 0.06, py + (ny / nl) * 0.06, pz + (nz / nl) * 0.06, LX, LY, LZ, 9) < 0;
  // (three flat tones: its top, the side toward the light, the side away from it; paler step by step toward the water)
  let v = up ? 3.3 : ny > nx ? 2.6 : 1.2;
  const [ch, cl, cj = 0.05] = D.course ?? [0.7, 1.7], c = Math.floor(pz / ch);
  if (!far && !up && (wrap(pz, ch) < cj || wrap((ab(ny) > ab(nx) ? px : py) + h2(c, 3) * 2, cl) < cj)) v -= 0.6;
  const k = Math.round(mn(1, mx(0, 1 - pz / 4)) * 3) / 3;
  v = v * (1 - k * 0.5) + 1.7 * k * 0.5 + (lit ? 3.2 - k : 0);
  const o = D.own?.(wrap(px), wrap(py), pz, nx / nl, ny / nl, nz / nl, v, far);
  if (o !== undefined && o !== null) return put(o);
  return put(far ? v * 0.42 + 1.75 : v);
}
