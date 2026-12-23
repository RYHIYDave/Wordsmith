// WHAT BURNS BELOW THE BLACK IRON PRISON (solid/deep.ts): the furnace itself, as large as a town. A sea of coals whose crust breaks; standing in it,
// lit from beneath, chimneys, a boiler, two wheels taller than houses, girders. Two pictures that repeat every 24 tiles.
import { K, ZPX } from './solid/world';
import type { Deep } from './solid/deep';
import { P, about, wrap } from './solid/deep';
import { box, h2, noise, oct } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, TOPZ = 8.6;
/** A wheel standing on its edge, its axle along v. */
const gear = (u: number, v: number, z: number, r: number): number => {
  const q = Math.hypot(u, z), t = Math.atan2(z, u) / 6.2832, sp = ab(((t * 6 + 60.5) % 1) - 0.5) * (6.2832 / 6) * q, tooth = ab(((t * 20 + 200.5) % 1) - 0.5) < 0.25 ? 0.38 : 0;
  return mn(mx(ab(q - r + 0.45) - 0.45 - tooth, ab(v) - 0.5), mx(sp - 0.26, q - r, ab(v) - 0.3), mx(q - 0.8, ab(v) - 0.75)) * 0.75;
};
function near(x: number, y: number, z: number): number {
  let d = 9;
  const at = (a: number, b: number, f: (u: number, v: number) => number, R: number): void => { const u = about(x, a), v = about(y, b), e = mx(ab(u), ab(v)) - R; d = mn(d, e > 1 ? e : f(u, v)); };
  for (const [a, b, r, h] of [[4, 5, 1.5, 7.6], [17.5, 15, 1.7, 7.0], [21, 3.5, 1.1, 5.4]]) at(a, b, (u, v) => {
    let q = mn(mx(oct(u, v, r * (1.12 - z * 0.03)), z - h), mx(oct(u, v, r * 1.35), z - 1.1), mx(oct(u, v, r * 1.2), ab(z - h + 0.25) - 0.25));
    for (const zb of [2.4, 4.2, 5.9]) if (zb < h - 0.6) q = mn(q, mx(oct(u, v, r * 1.16), ab(z - zb) - 0.13));
    return mx(q, -mx(oct(u, v, r * 0.7), h - 0.8 - z));
  }, 2.6);
  at(11, 5.5, (u, v) => mn(gear(u, v, z - 2.6, 3.9), mx(ab(ab(v) - 1.1) - 0.3, ab(u) - 0.9 + z * 0.12, z - 3.4)), 5);
  at(4.6, 16, (u, v) => gear(v, u, z - 1.2, 3.1), 4.4);
  at(12, 18.5, (u, v) => { let q = mx(oct(v, z - 1.9, 1.75), ab(u) - 3.4); for (const c of [-2.6, -0.9, 0.9, 2.6]) q = mn(q, mx(oct(v, z - 1.9, 1.9), ab(u - c) - 0.16)); return mn(q, mx(oct(u + 1.6, v, 0.5), ab(z - 4.4) - 1.6)); }, 4);
  // (girders from one end of it to the other)
  for (const [b, h] of [[10.6, 5.6], [22.3, 4.4]]) { const v = about(y, b); d = mn(d, mx(ab(v) - 0.5, ab(ab(z - h) - 0.55) - 0.1), mx(ab(v) - 0.12, ab(z - h) - 0.55, ab(ab(wrap(x, 2.4) - 1.2) - mn(1.1, ab(z - h + 0.55))) - 0.12) * 0.7); }
  return d;
}
/** The coals: plates of black crust as large as a room, the fire between them. */
function sea(x: number, y: number, dim: boolean): number {
  const g = 8, a = wrap(x) / (P / g), b = wrap(y) / (P / g), i = Math.floor(a), j = Math.floor(b);
  let d1 = 9, d2 = 9, id = 0;
  for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
    const m = wrap(i + p, g), n = wrap(j + q, g), e = Math.hypot(i + p + 0.1 + 0.8 * h2(m, n, 5) - a, j + q + 0.1 + 0.8 * h2(m, n, 6) - b);
    if (e < d1) (d2 = d1), (d1 = e), (id = h2(m, n, 7)); else if (e < d2) d2 = e;
  }
  const c = d2 - d1 + (noise(wrap(x) * 1.7, wrap(y) * 1.7, 8) - 0.5) * 0.13;
  const v = c < 0.05 ? 7 : c < 0.13 ? 5.4 : c < 0.26 ? 3.8 : id < 0.25 ? 3 : id < 0.75 ? 2.2 : 1.6;
  return dim ? v * 0.62 + 0.9 : v;
}
function dot(sx: number, sy: number, far: boolean): number {
  if (far) { const X = (sx + 0.5) * 2 + 420, Y = (sy + 0.5) * 2 + 260, s = Y / 16, q = X / 32; return 1 + Math.round(mn(8, sea((s + q) / 2, (s - q) / 2, true))); }
  const s = (sy + 0.5 + ZPX * TOPZ) / 16, q = (sx + 0.5) / 32, x = (s + q) / 2, y = (s - q) / 2, n = Math.sqrt(2 * K * K + 1), dx = -K / n, dy = -K / n, dz = -1 / n;
  let t = 0, got = false;
  for (let i = 0; i < 260 && t < TOPZ * n; i++) { const d = near(x + dx * t, y + dy * t, TOPZ + dz * t); if (d < 0.006) { got = true; break; } t += mx(0.006, mn(1.2, d * 0.7)); }
  if (!got) return 0;
  const px = x + dx * t, py = y + dy * t, pz = TOPZ + dz * t, e = 0.03;
  const nx = near(px + e, py, pz) - near(px - e, py, pz), ny = near(px, py + e, pz) - near(px, py - e, pz), nz = near(px, py, pz + e) - near(px, py, pz - e), l = Math.hypot(nx, ny, nz) || 1;
  // (lit from beneath: the lower, the brighter, in flat steps; its heads dark, an edge of ember on them)
  const low = Math.round((1 - mn(1, mx(0, pz / 6.4))) * 5) / 5, up = nz / l;
  const v = up > 0.6 ? 0.7 + low * 0.9 : 0.9 + low * low * 4.4 + (ny > nx ? 0.7 : 0) - up * 1.2;
  return 1 + mx(0, mn(8, Math.round(v)));
}
export const IRON_DEEP: Deep = { top: TOPZ, moon: null, shafts: [], near: (x, y, z) => near(x, y, z), dot };
void box;
