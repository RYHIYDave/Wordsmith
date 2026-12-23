// WHAT BURNS BELOW THE BLACK IRON PRISON (solid/deep.ts): the furnace itself, as large as a town. A sea of coals whose crust breaks; standing in it,
// lit from beneath, chimneys, a boiler, two wheels taller than houses, girders. Two pictures that repeat every 24 tiles.
import { K, ZPX } from './solid/world';
import type { Deep } from './solid/deep';
import { P, about, wrap } from './solid/deep';
import { box, h2, noise, oct } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, TOPZ = 8.6;
/** A wheel standing on its edge, its axle along v. */
const gear = (u: number, v: number, z: number, r: number, by = 0): number => {
  const q = Math.hypot(u, z), t = Math.atan2(z, u) / 6.2832 + by, sp = ab(((t * 6 + 60.5) % 1) - 0.5) * (6.2832 / 6) * q, tooth = ab(((t * 18 + 200.5) % 1) - 0.5) < 0.25 ? 0.38 : 0;
  return mn(mx(ab(q - r + 0.45) - 0.45 - tooth, ab(v) - 0.5), mx(sp - 0.26, q - r, ab(v) - 0.3), mx(q - 0.8, ab(v) - 0.75)) * 0.75;
};
/** THE WHEEL THAT TURNS: the great one, at each of its steps (a step: a sixth of the way from one spoke to the next); -1: the place without it. Its box in the
 *  picture's dots. */
let turn = 0;
export const TURNS = 6, WHEEL = [-20, -60, 380, 330];
export const turned = (n: number): void => { turn = n < 0 ? -1 : n / 36; };
function near(x: number, y: number, z: number): number {
  let d = 9;
  const at = (a: number, b: number, f: (u: number, v: number) => number, R: number): void => { const u = about(x, a), v = about(y, b), e = mx(ab(u), ab(v)) - R; d = mn(d, e > 1 ? e : f(u, v)); };
  for (const [a, b, r, h] of [[4, 5, 1.5, 7.6], [17.5, 15, 1.7, 7.0], [21, 3.5, 1.1, 5.4]]) at(a, b, (u, v) => {
    let q = mn(mx(oct(u, v, r * (1.12 - z * 0.03)), z - h), mx(oct(u, v, r * 1.35), z - 1.1), mx(oct(u, v, r * 1.2), ab(z - h + 0.25) - 0.25));
    for (const zb of [2.4, 4.2, 5.9]) if (zb < h - 0.6) q = mn(q, mx(oct(u, v, r * 1.16), ab(z - zb) - 0.13));
    return mx(q, -mx(oct(u, v, r * 0.7), h - 0.8 - z));
  }, 2.6);
  at(11, 5.5, (u, v) => mn(turn < 0 ? 9 : gear(u, v, z - 2.6, 3.9, turn), mx(ab(ab(v) - 1.1) - 0.3, ab(u) - 0.9 + z * 0.12, z - 3.4)), 5);
  at(4.6, 16, (u, v) => gear(v, u, z - 1.2, 3.1), 4.4);
  at(12, 18.5, (u, v) => { let q = mx(oct(v, z - 1.9, 1.75), ab(u) - 3.4); for (const c of [-2.6, -0.9, 0.9, 2.6]) q = mn(q, mx(oct(v, z - 1.9, 1.9), ab(u - c) - 0.16)); return mn(q, mx(oct(u + 1.6, v, 0.5), ab(z - 4.4) - 1.6)); }, 4);
  // (girders from one end of it to the other)
  for (const [b, h] of [[10.6, 5.6], [22.3, 4.4]]) { const v = about(y, b); d = mn(d, mx(ab(v) - 0.5, ab(ab(z - h) - 0.55) - 0.1), mx(ab(v) - 0.12, ab(z - h) - 0.55, ab(ab(wrap(x, 2.4) - 1.2) - mn(1.1, ab(z - h + 0.55))) - 0.12) * 0.7); }
  return d;
}
/** A noise that repeats every 24 tiles, `g` of its cells to that. */
const around = (x: number, y: number, g: number, s: number): number => {
  const a = wrap(x) / (P / g), b = wrap(y) / (P / g), i = Math.floor(a), j = Math.floor(b), u = (a - i) ** 2 * (3 - 2 * (a - i)), v = (b - j) ** 2 * (3 - 2 * (b - j)), n = (p: number, q: number): number => h2(wrap(p, g), wrap(q, g), s);
  return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v;
};
/** COAL as far as one sees: lumps and slabs of it, unlike in size, black; a dull red in some of the gaps; few breaks that are bright, long dark between. */
function sea(x: number, y: number): number {
  const g = 15, a = wrap(x) / (P / g), b = wrap(y) / (P / g), i = Math.floor(a), j = Math.floor(b);
  let d1 = 9, d2 = 9, ex = 0, ey = 0;
  for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
    const m = wrap(i + p, g), n = wrap(j + q, g), k = h2(m, n, 7), u = a - (i + p + 0.1 + 0.8 * h2(m, n, 5)), v = b - (j + q + 0.1 + 0.8 * h2(m, n, 6)), t = k * 6.28, c = Math.cos(t), e = Math.sin(t), p1 = u * c - v * e, p2 = u * e + v * c, d = mx(ab(p1), ab(p2) * 1.15, (ab(p1) + ab(p2)) * 0.74) - 0.5 * k * k;
    if (d < d1) (d2 = d1), (d1 = d), (ex = u), (ey = v); else if (d < d2) d2 = d;
  }
  const heat = around(x, y, 4, 9) * 0.7 + around(x, y, 11, 10) * 0.3, c = d2 - d1;
  if (c < 0.08) return heat > 0.72 ? 6.4 : heat > 0.62 ? 4.6 : heat > 0.45 ? 2.8 : 1.4;
  if (c < 0.2 && heat > 0.64) return 3.4;
  return (heat > 0.64 ? 2 : 1) + (ex - ey * 0.4 < -0.12 ? 0.6 : 0) - (ex - ey * 0.4 > 0.25 ? 0.6 : 0);
}
/** THE FURNACE'S OWN DOORS, far down: a long low wall with eight mouths in it; Godot opens and shuts them (`DOORS`: the wall's line, its height, a
 *  mouth's middle, half its breadth, its height). */
export const DOORS = { y: 12, z: 2.6, first: 1.5, every: 3, half: 0.62, high: 1.5 };
function farAt(X: number, Y: number): number {
  // (the wall's face, its roof, then the coals)
  const face = (Y - 16 * DOORS.y + 0) / 1, q = X / 32;
  // (a row of them every twelve tiles)
  for (let n = -6; n <= 8; n++) {
    const y = DOORS.y + (P / 2) * n, x = q + y, z = ((x + y) * 16 - Y) / ZPX;
    if (z >= 0 && z < DOORS.z) {
      const u = wrap(x - DOORS.first + DOORS.every / 2, DOORS.every) - DOORS.every / 2, a = ab(u);
      if (a < DOORS.half && z < DOORS.high) return 0.4;
      if (a < DOORS.half + 0.14 && z < DOORS.high + 0.14) return 2.6;
      return ab(z - 2.1) < 0.12 ? 2 : a > 1.36 ? 1.9 : 1.2;
    }
    // (the roof, three deep, on the same height)
    const s = (Y + ZPX * DOORS.z) / 16, yy = (s - q) / 2;
    if (yy <= y && yy > y - 3) return ab(wrap((s + q) / 2, 3) - 1.5) < 0.08 ? 0.2 : 0.8;
  }
  void face;
  const s = Y / 16;
  return sea((s + q) / 2, (s - q) / 2) * 0.8 + 0.5;
}
function dot(sx: number, sy: number, far: boolean): number {
  if (far) { return 1 + Math.round(mx(0, mn(8, farAt((sx + 0.5) * 2 + 420, (sy + 0.5) * 2 + 260)))); }
  const s = (sy + 0.5 + ZPX * TOPZ) / 16, q = (sx + 0.5) / 32, x = (s + q) / 2, y = (s - q) / 2, n = Math.sqrt(2 * K * K + 1), dx = -K / n, dy = -K / n, dz = -1 / n;
  let t = 0, got = false;
  for (let i = 0; i < 260 && t < TOPZ * n; i++) { const d = near(x + dx * t, y + dy * t, TOPZ + dz * t); if (d < 0.006) { got = true; break; } t += mx(0.006, mn(1.2, d * 0.7)); }
  if (!got) return 0;
  const px = x + dx * t, py = y + dy * t, pz = TOPZ + dz * t, e = 0.03;
  const nx = near(px + e, py, pz) - near(px - e, py, pz), ny = near(px, py + e, pz) - near(px, py - e, pz), nz = near(px, py, pz + e) - near(px, py, pz - e), l = Math.hypot(nx, ny, nz) || 1;
  // (lit from beneath: the lower, the brighter, in flat steps; its heads dark, an edge of ember on them)
  const low = Math.round((1 - mn(1, mx(0, pz / 6.4))) * 5) / 5, up = nz / l;
  // (the wheel that turns stands out from what stands still: its rim and spokes catch the fire)
  const w0 = turn >= 0 ? gear(about(px, 11), about(py, 5.5), pz - 2.6, 3.9, turn) : 9, wheel = w0 < 0.02 ? (up > 0.6 ? 1.1 : 1.5) : 0;
  const v = wheel + (up > 0.6 ? 0.7 + low * 0.9 : 0.9 + low * low * 4.4 + (ny > nx ? 0.7 : 0) - up * 1.2);
  return 1 + mx(0, mn(8, Math.round(v)));
}
export const IRON_DEEP: Deep = { top: TOPZ, moon: null, shafts: [], near: (x, y, z) => near(x, y, z), dot };
void box;
