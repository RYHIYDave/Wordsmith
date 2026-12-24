// WHAT GOES ON BEYOND AND BELOW floor 5 (solid/deep.ts). Under the mine the open pit: benches cut one under another, timber galleries on
// their faces, ladders, bridges from one to the next, going down and down. Under the temple rows of his own, of stone, bowed, as high as houses.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { bowed } from './lair_mine';

const mx = Math.max, mn = Math.min, ab = Math.abs;
/** A bench of rock: wider at each step down. */
const bench = (u: number, v: number, z: number, r: number, q: number, top: number): number => {
  const n = mx(0, Math.floor((top - z) / 2.1)), at = (k: number): number => mx(ab(u) - r - k * 0.8, ab(v) - q - k * 0.8, (ab(u) + ab(v)) * 0.7071 - (r + q + k * 1.6) * 0.62, z - top + k * 2.1);
  return mn(at(n), at(n + 1), n ? at(n - 1) : 9);
};
/** A gallery along u: its deck, posts, a rail. */
const gallery = (u: number, w: number, z: number, half: number, h: number): number => mn(mx(ab(u) - half, ab(w) - 0.55, ab(z - h) - 0.09), mx(ab(wrap(u, 1.6) - 0.8) - 0.09, ab(ab(w) - 0.45) - 0.09, z - h - 0.7, ab(u) - half), mx(ab(u) - half, ab(ab(w) - 0.45) - 0.05, ab(z - h - 0.62) - 0.06));
const ladder = (u: number, w: number, z: number, z0: number, z1: number): number => mx(mn(mx(ab(ab(u) - 0.3) - 0.07, ab(w) - 0.07), mx(ab(wrap(z, 0.42) - 0.21) - 0.05, ab(u) - 0.3, ab(w) - 0.05)), z0 - z, z - z1);
/** Lanterns somebody left burning down there: [x, y, z, how far]. */
const LEFT = [[13.2, 5.2, 6.2, 4.6], [17.3, 12.4, 5.2, 3.6], [3.4, 9.7, 3.9, 4.0], [18.5, 16.5, 6.6, 3.8], [7.5, 19.5, 4.1, 3.4]];
export const PIT_DEEP: Deep = {
  top: 7.6, moon: null, shafts: [], course: [0.35, 0.8],
  own: (x, y, z, _nx, _ny, _nz, v, far) => { if (far) return null; let g = 0; for (const [a, b, c, r] of LEFT) { const d = Math.hypot(about(x, a), about(y, b), (z - c) * 0.8); if (d < r) g = mx(g, d < 0.22 ? 6 : Math.ceil((1 - d / r) * 4) * 1.15); } return v + g; },
  near: (x, y, z, far) => {
    let d = mn(bench(about(x, 5), about(y, 5), z, 2.4, 3.0, 7.1), bench(about(x, 17), about(y, 15), z, 3.0, 2.2, 6.2));
    if (far) return d;
    d = mn(d, bench(about(x, 7), about(y, 18.5), z, 1.5, 1.6, 3.6));
    d = mn(d, gallery(about(x, 11), about(y, 5), z, 4.2, 5.4), gallery(about(y, 10), about(x, 17), z, 3.4, 4.4), gallery(about(x, 5), about(y, 9.4), z, 3, 3.1), gallery(about(y, 5), about(x, 9.2), z, 3.4, 1.7));
    return mn(d, ladder(about(x, 6.6), about(y, 9.0), z, 0, 5.6), ladder(about(y, 13), about(x, 21.2), z, 0, 4.6), ladder(about(x, 15), about(y, 5.8), z, 0.2, 5.4));
  },
};
export const TEMPLE_DEEP: Deep = {
  top: 7.6, moon: null, shafts: [], course: [0.35, 0.8],
  // (a slit of the rift's light along the steps' middle; what stands beside it has it on its foot)
  own: (x, y, z, _nx, _ny, _nz, v, far) => { if (far) return null; const q = x * 0.2618, d = ab(about(y, 11) + 0.22 * Math.sin(q * 5) + 0.13 * Math.sin(q * 13 + 1)) + 0.12 * mx(0, Math.sin(q * 7 + 2)); return v + (d < 0.13 ? 4.6 : d < 0.42 ? 3 : d < 0.95 ? 2.4 : mx(0, Math.ceil((1 - Math.hypot(d, z * 0.8) / 6.5) * 2.2))); },
  near: (x, y, z, far) => {
    let d = 9;
    for (const [a, b] of far ? [[4, 4], [12, 4], [20, 4], [8, 16], [16, 16], [0, 16]] : [[4, 5], [12, 5], [20, 5], [4, 17], [12, 17], [20, 17]]) {
      const u = about(x, a), w = about(y, b), g = 5.6;
      if (ab(u) > 2.4 || ab(w) > 2.9) { d = mn(d, mx(ab(u) - 1.6, ab(w) - 2.1)); continue; }
      d = mn(d, mx(ab(u) - 1.55, ab(w) - 1.55, z - 0.7), bowed(u / g, (w + 0.5) / g, (z - 0.6) / g) * g * 0.8);
    }
    // (broad steps between the rows)
    const s = ab(about(y, 11)) - 1.4;
    return mn(d, mx(s, z - 0.5), mx(s + 0.6, z - 1.0), mx(s + 1.2, z - 1.5));
  },
};
