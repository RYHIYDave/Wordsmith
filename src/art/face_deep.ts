// WHAT GOES ON BELOW the Hall of Faces (solid/deep.ts): more of it: galleries in two storeys, and between them heads of stone as high as houses.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { WHO, head } from './face_hall';

const mx = Math.max, mn = Math.min, ab = Math.abs;
function gallery(u: number, w: number, z: number): number {
  const g = wrap(u, 3) - 1.5, v = wrap(u, 1.5) - 0.75;
  const a1 = mx(ab(g) - 1.0, z > 1.9 ? Math.hypot(g, z - 1.9) - 1.0 : -1), a2 = mx(ab(v) - 0.46, 3.6 - z, z > 4.5 ? Math.hypot(v, z - 4.5) - 0.46 : -1);
  return mn(mx(ab(w) - 0.75, z - 5.5, -a1, -a2), mx(ab(w) - 0.9, ab(z - 3.25) - 0.13), mx(ab(w) - 0.92, ab(z - 5.5) - 0.15));
}
export const FACES_DEEP: Deep = {
  top: 7.6, moon: null, shafts: [[8, 11.5, 4.0], [19.5, 4, 3], [15, 20.5, 3]],
  near: (x, y, z, far) => {
    let d = mn(gallery(x, y - 4, z), gallery(y, x - 17, z));
    if (far) return d;
    for (const [a, b, s, q] of [[8.5, 11.5, 6, 2], [9.5, 19.5, 5, 1], [22, 13, 5.4, 6]]) {
      const u = about(x, a), w = about(y, b);
      if (ab(u) > 2.6 || ab(w) > 2.6) { d = mn(d, mx(ab(u), ab(w)) - 1.7); continue; }
      const k = (u + w) * 0.7071, g = (u - w) * 0.7071;
      d = mn(d, mx(ab(u) - 1.3, ab(w) - 1.3, z - 0.9), head(g / s, k / s, (z - 0.9) / s + 0.48, WHO[q]) * s * 0.8);
    }
    return d;
  },
};
