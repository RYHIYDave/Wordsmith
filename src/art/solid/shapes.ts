// SHAPES AND NUMBERS for a place made solid (world.ts): how far a point is from a thing's skin, below nothing inside it. Flat pieces with
// edges: boxes, eight-sided posts, tapers. They know nothing of any place.

export function h2(i: number, j: number, s = 0): number {
  let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 15), 1911520717);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function noise(x: number, y: number, s = 0): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v;
}

export type F3 = (x: number, y: number, z: number) => number;
const mx = Math.max, mn = Math.min, ab = Math.abs;
export const box = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): number => mx(ab(x - cx) - rx, ab(y - cy) - ry, ab(z - cz) - rz);
export const oct = (x: number, y: number, r: number): number => mx(ab(x), ab(y), (ab(x) + ab(y)) * 0.7071) - r;
/** A box standing on z0, wide (rx, ry) at its foot and k of that at its top. */
export const taper = (x: number, y: number, z: number, z0: number, z1: number, rx: number, ry: number, k: number): number => {
  const t = (z - z0) / (z1 - z0), s = 1 + (k - 1) * mn(1, mx(0, t));
  return mx(mx(ab(x) - rx * s, ab(y) - ry * s, (ab(x) / rx + ab(y) / ry - 1.45 * s) * mn(rx, ry) * 0.75) * 0.9, z0 - z, z - z1);
};
export function capsule(x: number, y: number, z: number, a: number[], b: number[], ra: number, rb: number): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9)));
  return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - (ra + (rb - ra) * t);
}

/** A chain from a to b, sagging: links turned by turns. */
export function chain(x: number, y: number, z: number, a: number[], b: number[], r: number): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = Math.hypot(ux, uy, uz);
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = mn(l, mx(0, (px * ux + py * uy + pz * uz) / l)), qx = px - (ux * t) / l, qy = py - (uy * t) / l, qz = pz - (uz * t) / l;
  const step = r * 3.1, i = Math.floor(t / step), f = t / step - i - 0.5;
  const flat = Math.hypot(qx, qy), up = ab(qz);
  const wide = i & 1 ? mx(flat - r, up - r * 0.45) : mx(flat - r * 0.45, up - r);
  return mx(wide, (ab(f) - 0.47) * step * 0.6);
}

/** A piece of something long and living: from a to b, thick ra, then rb. */
export type Limb = { a: number[]; b: number[]; ra: number; rb: number };
/** Roots: limbs with sinews that wind round them, ridges, not tubes. */
export function limbs(N: Limb[], u: number, w: number, z: number): number {
  let d = 9;
  for (const l of N) {
    const ux = l.b[0] - l.a[0], uy = l.b[1] - l.a[1], uz = l.b[2] - l.a[2], px = u - l.a[0], py = w - l.a[1], pz = z - l.a[2];
    const q = ux * ux + uy * uy + uz * uz + 1e-9, t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / q));
    const ex = px - ux * t, ey = py - uy * t, ez = pz - uz * t, r = l.ra + (l.rb - l.ra) * t;
    let e = Math.hypot(ex, ey, ez) - r;
    // (sinews that wind round it: ridges, not a tube)
    if (e < 0.12 && r > 0.06) {
      const an = Math.atan2(ey, ab(uz) > 0.3 * Math.sqrt(q) ? ex : ez) + t * 0.9;
      e += r * 0.26 * ab((((an / 6.2832) * 6 + 50) % 1) - 0.5) * 2 - r * 0.08;
    }
    if (e < d) d = e;
  }
  return d * 0.8;
}
