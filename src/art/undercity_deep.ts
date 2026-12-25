// WHAT GOES ON BEYOND AND BELOW the Undercity (solid/deep.ts): the old cistern the whole city stands on: rows of pillars in black-green water,
// arches from one to the next, vault behind vault; here and there a pillar still set round with burning jars, small as sparks.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { h2, noise } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
/** The pillars: [x, y, half as thick, how high, whether jars burn on it]. They stand far apart in open water, no two alike high. */
const P: [number, number, number, number, number][] = [[3, 9, 0.95, 5.2, 1], [10.5, 10.5, 0.8, 3.1, 0], [18.5, 8.5, 0.95, 5.8, 1], [6.5, 17.5, 0.85, 4.4, 1], [14.5, 19.5, 1, 5.6, 0], [21.8, 15.5, 0.8, 2.4, 0]];
/** One long arcade, two storeys, that has fallen in places. */
function arcade(u: number, w: number, z: number, s: number): number {
  const n = Math.floor(u / 4), g = wrap(u, 4) - 2, h = h2(n, s, 1) < 0.34 ? 2.9 + 0.5 * Math.floor(h2(Math.floor(u * 1.2), s, 2) * 3) : 5.9; // (fallen)
  let d = mx(ab(w) - 0.7, (z - h) * 0.5, -mx(ab(g) - 1.4, z > 2.2 ? Math.hypot(g, z - 2.2) - 1.4 : -9));
  d = mn(d, mx(ab(ab(g) - 2) - 0.75, ab(w) - 0.95, z - 0.6), mx(ab(w) - 0.82, ab(z - 4.3) - 0.14, (z - h) * 0.5));
  return d;
}
/** (all of it at half the size it is drawn at below, and so four times as many: his size is the measure, and it lies far down) */
const HALF = 2;
function near(x: number, y: number, z: number, far: boolean): number { return shape(wrap(x * HALF), wrap(y * HALF), z * HALF, far) / HALF; }
function shape(x: number, y: number, z: number, far: boolean): number {
  let d = arcade(x, y - 2.2, z, 4);
  if (far) return mn(d, arcade(y, x - 14, z, 6));
  for (const [a, b, r, top] of P) {
    const u = ab(about(x, a)), w = ab(about(y, b));
    if (u > 2.4 || w > 2.4) { d = mn(d, mx(u, w) - 1.6); continue; }
    d = mn(d, mx(u - r, w - r, (u + w) * 0.7071 - r * 1.15, (z - top + 0.3 * Math.floor(h2(Math.floor(x * 1.7), Math.floor(y * 1.7), 6) * 2.6)) * 0.55), mx(u - r - 0.3, w - r - 0.3, (u + w) * 0.7071 - r * 1.15 - 0.3, z - 0.55), mx(u - r - 0.12, w - r - 0.12, ab(z - 3.4) - 0.12, z - top + 0.8));
  }
  return d * 0.7;
}
/** How many tones brighter a place down there is by the lights in its pillars. */
const lights = (x0: number, y0: number, z0: number): number => {
  const x = wrap(x0 * HALF), y = wrap(y0 * HALF), z = z0 * HALF;
  for (const [a, b, r, , on] of P) {
    if (!on) continue;
    const u = about(x, a), w = about(y, b), q = Math.hypot(u, w);
    if (z <= 0) {
      // (it lies in the water before it, broken, straight down the screen)
      const t = (u + w) / 2, v = (u - w) / 2;
      if (t < r * 0.8 || t > 5 || ab(v) > r + 0.4) continue;
      const k = Math.floor(v / 0.3), n = noise((x + y) * 3.1, k * 5, 7);
      return ab(wrap(v, 0.3) - 0.15) < 0.12 - 0.02 * t && n > 0.3 + 0.12 * t ? 3.7 - 0.7 * t : 0;
    }
    if (q > 3.2) continue;
    const side = ab(u) > ab(w) ? w : u, skin = mx(ab(u), ab(w)) < r + 0.08;
    const i = Math.floor(side / 0.4 + 40), j = Math.floor((z - 0.8) / 0.95), h = wrap(z - 0.8, 0.95), v = ab(wrap(side, 0.4) - 0.2);
    if (skin && z > 0.8 && z < 2.7 && ab(side) < r * 0.8 && h < 0.42 && v < 0.12 - mx(0, h - 0.24) * 0.5 && h2(i + (ab(u) > ab(w) ? 9 : 0), j, a * 3) < 0.36) return 4.9;
    return skin && z < 2.9 ? 1.1 : z < 0.7 ? 1.1 : 0;
  }
  return 0;
};
export const CISTERN_DEEP: Deep = {
  top: 7.4, moon: null, shafts: [], near, course: [0.32, 0.8, 0.035],
  own: (x, y, z, _nx, _ny, _nz, v, far) => (far ? null : v + lights(x, y, z)), pool: (x, y) => lights(x, y, 0),
};
