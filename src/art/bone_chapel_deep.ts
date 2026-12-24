// WHAT GOES ON BEYOND AND BELOW the chapel of bones (solid/deep.ts): the charnel pit. Side naves sunk in it, their arches going away, a chandelier
// burning here and there in them, dimmer the farther it hangs; between them the dead of a thousand years as scree, and through the scree the
// furrow of something large that has gone by on its hands.
import type { Deep } from './solid/deep';
import { about, wrap } from './solid/deep';
import { h2, noise } from './solid/shapes';
import { skull } from './bone_chapel';

const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
/** An arcade along u: pointed arches three wide on clustered piers, a gallery of smaller ones over them. */
function nave(u: number, w: number, z: number, s: number): number {
  const n = Math.floor(u / 4), g = wrap(u, 4) - 2, h = h2(n, s, 1) < 0.3 ? 4.1 : 6.6;
  const pt = (a: number, zz: number, r: number, sp: number): number => (zz < sp ? ab(a) - r : hy(ab(a) + r * 0.7, zz - sp) - r * 1.7);
  const v = wrap(u, 2) - 1;
  let e = mx(ab(w) - 0.6, z - h, -pt(g, z, 1.35, 1.9), -mx(pt(v, z, 0.56, 5.1), 4.6 - z));
  e = mn(e, mx(ab(w) - 0.78, ab(z - 4.25) - 0.13), mx(ab(ab(g) - 2) - 0.42, ab(w) - 0.86, (ab(ab(g) - 2) + ab(w)) * 0.7071 - 0.75, z - mn(h, 4.2)));
  return e;
}
/** How high the scree lies. */
function scree(x: number, y: number): number {
  const p = (a: number): number => (a / 24) * 6.2832;
  let h = 0.85 + 0.55 * Math.sin(p(x) + 1) * Math.cos(p(y)) + 0.35 * Math.sin(p(x * 2 + y) + 2);
  // (the furrow: it goes round and comes back, its two banks thrown up)
  const c = about(y, 14.5 + 2.6 * Math.sin(p(x))), a = ab(c);
  h += a < 1.35 ? -0.75 * (1 - (a / 1.35) ** 2) : a < 2.3 ? 0.42 * Math.sin(((a - 1.35) / 0.95) * 3.14) : 0;
  return h;
}
const LIGHTS = [[4, 5, 3.3, 6.6], [16, 5, 3.3, 6.6], [19, 17, 3.3, 6.2], [6, 15.5, 3.3, 6.2], [10, 11, 3.3, 5.6]]; // (each over the middle of a bay; five, so that no passage over the pit is without one)
export const CHAPEL_DEEP: Deep = {
  top: 7.8, moon: null, shafts: [],
  near: (x, y, z, far) => {
    let d = mn(nave(x, y - 2, z, 1), nave(x, y - 8, z, 3));
    if (!far) d = mn(d, nave(y, x - 22, z, 2));
    d = mn(d, (z - scree(x, y)) * 0.62);
    // (great heads of stone, fallen among them: the size of it)
    for (const [a, b, r] of [[8.5, 19.5, 1.15], [15.5, 11.2, 0.8]]) { const u = about(x, a), v = about(y, b); if (ab(u) < 2 && ab(v) < 2) d = mn(d, skull((u - v) * 0.7071, ((u + v) * 0.7071) * 0.94 - (z - scree(a, b) - r * 0.4) * 0.3, (z - scree(a, b) - r * 0.4) * 0.94 + (u + v) * 0.7071 * 0.3, r)); }
    for (const [a, b, c] of LIGHTS) { const u = about(x, a), v = about(y, b), r = hy(u, v); d = mn(d, mx(ab(r - 1.15) - 0.09, ab(z - c) - 0.07), mx(ab(r - 1.15) - 0.07, ab(wrap(Math.atan2(v, u) * 1.91, 1) - 0.5) * 1.1 - 0.14, ab(z - c - 0.24) - 0.17), mx(ab(wrap(Math.atan2(v, u) * 0.955, 1) - 0.5) * r - 0.05, r - 1.15, ab(z - c) - 0.05), mx(r - 0.05, c - z)); }
    return d;
  },
  own: (x, y, z, nx, ny, nz, _v, far) => {
    for (const [a, b, c] of LIGHTS) if (hy(about(x, a), about(y, b)) < 1.35 && z > c - 0.1 && z < c + 0.42) return z > c + 0.08 ? 8 : far ? 5 : 6;
    const up = nz > 0.62, bone = z < scree(x, y) + 0.12 && z < 2.6;
    let v = up ? 2.7 : ny > nx ? 2.1 : 0.9;
    if (bone) {
      // (long bones lying all ways, skulls between: flat strokes, as large as they must be to be read)
      v = 2.0 + nz * 0.5 - nx * 0.9 + ny * 0.9;
      const c = Math.floor(x / 0.8), e = Math.floor(y / 0.8), t = h2(c, e, 5) * 3.14, a = wrap(x, 0.8) - 0.4, b = wrap(y, 0.8) - 0.4, u = a * Math.cos(t) + b * Math.sin(t), w = -a * Math.sin(t) + b * Math.cos(t), k = h2(c, e, 6);
      if (k < 0.5) { if (ab(w) < (ab(u) > 0.24 ? 0.1 : 0.055) && ab(u) < 0.36) v += 1.1; else if (ab(w + 0.1) < 0.05 && ab(u) < 0.34) v -= 0.7; }
      else if (k < 0.68) { const q = hy(u, w); if (q < 0.2) v += q > 0.05 && ab(ab(u) - 0.08) < 0.05 && w > 0 ? -1.2 : 1.3; }
      if (noise(x * 0.5, y * 0.5, 3) > 0.6) v += 0.3;
    } else if (!far && !up && wrap(z, 0.85) < 0.06) v -= 0.6;
    let lit = 0;
    for (const [a, b, c, r] of LIGHTS) { const u = about(x, a), w = about(y, b), q = hy(u, w, (c - z) * 0.8), f = (-u * nx - w * ny + (c - z) * nz) / (q + 0.01); if (q < r && f > 0) lit = mx(lit, (q < r * 0.42 ? 5 : q < r * 0.8 ? 3.9 : 1.6) * (0.45 + 0.55 * f)); }
    v += lit * 1.25;
    // (paler and calmer toward the bottom and the distance)
    const k = Math.round(mn(1, mx(0, 1 - z / 4.5)) * 3) / 3;
    v = v * (1 - k * 0.3) + 0.5 * k;
    return far ? mn(6, v * 0.5 + 1.3) : mn(7, v);
  },
};
