// WHAT GOES ON BEYOND AND BELOW the king's tomb (solid/deep.ts): a crypt under the crypt: arcades of two storeys, a stair that goes down into
// black water, stone kings tall as houses, the moon in the water.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { h2 } from './solid/shapes';
import { king } from './king_tomb';

const mx = Math.max, mn = Math.min, ab = Math.abs;
/** An arcade along u, 0.75 to either side of its line, its arches three wide, a second row over them. */
function arcade(u: number, w: number, z: number, s: number): number {
  const n = Math.floor(u / 3), g = wrap(u, 3) - 1.5, h = h2(n, s, 1) < 0.25 ? 2.95 + 0.5 * Math.round(h2(Math.floor(u), s, 2) * 2) : 5.7;
  const a1 = mx(ab(g) - 0.98, z > 1.9 ? Math.hypot(g, z - 1.9) - 0.98 : -1), v = wrap(u, 1.5) - 0.75, a2 = mx(ab(v) - 0.45, 3.55 - z, z > 4.5 ? Math.hypot(v, z - 4.5) - 0.45 : -1);
  let e = mx(ab(w) - 0.75, z - h, -a1, -a2);
  e = mn(e, mx(ab(w) - 0.87, ab(z - 3.25) - 0.13), mx(ab(ab(g) - 1.5) - 0.26, ab(w) - 0.95, z - mn(h, 2.9)));
  return h > 5 ? mn(e, mx(ab(w) - 0.9, ab(z - h + 0.1) - 0.14)) : e;
}
export const TOMB_DEEP: Deep = {
  top: 7.6,
  moon: [1010, 250, 44],
  shafts: [[8, 11.5, 4.4], [19.5, 4, 3.4], [15, 20.5, 3.2]],
  near: (x, y, z, far) => {
    let d = arcade(x, y - 5, z, 1);
    if (far) return d;
    d = mn(d, arcade(y, x - 17, z, 2));
    if (y > 5 && y < 15) d = mn(d, mx(ab(x - 4) - 1.15, z - mx(0, 5.4 - Math.floor((y - 5) * 2) * 0.32), 5 - y, y - 15) * 0.42);
    for (const [a, b, s] of [[9.5, 10.5, 5.4], [9.5, 18.5, 5.4], [21.8, 13, 6]]) {
      const u = about(x, a), w = about(y, b), g = s / 1.7;
      if (ab(u) > 2.6 || ab(w) > 2.6) { d = mn(d, mx(ab(u), ab(w)) - 1.3); continue; }
      d = mn(d, mx(ab(u) - 1.15, ab(w) - 1.05, z - 0.8), mx(ab(u) - 0.95, ab(w) - 0.85, z - 1.05), king(-u / g, w / g, (z - 1.05) / g, 0) * g * 0.85);
    }
    return d;
  },
};
