// WHAT THE TROLLS BUILT, AND WHAT THEIR CHIEFTAIN HAS PUT UP IN IT (troll_city.ts is the place, its light and its ground): the great stone head and the two small ones, broken columns,
// a gateway, paving; his barricades of split bamboo and broken drums, two huts with roofs of palm, a hide on its frame, bones, the fire and its spit; the trees he can tear out.
// Trolls and nothing else: brow, nose, tusks, rough blocks laid on one another; no ornament, no sign, no steps to a god.
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type * as A from './solid/world';

export type Put = Parameters<typeof A.add>[0];
type V3 = number[];
export const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
export const fr = (v: number): number => v - Math.floor(v);
export const F = Math.SQRT1_2;
export const GRASS = 0, EARTH = 1, PAVE = 2, STONE = 3, MOSS = 4, TUSK = 5, HEART = 6, BARK = 7, LEAF = 8, BAMBOO = 9, PALM = 10, BONE = 11, HIDE = 12, FIRE = 13, STRAW = 14, FLAME = 15, CRIMSON = 16, EMBER = 17;

/** Two shapes grown into one another over `k`. */
export const melt = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a - b)) / k; return mn(a, b) - h * h * k * 0.25; };
export const cutOut = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a + b)) / k; return mx(a, -b) + h * h * k * 0.25; };
/** A block with its edges worn round. */
export const block = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, w: number): number => {
  const a = mx(0, ab(x - cx) - rx + w), b = mx(0, ab(y - cy) - ry + w), c = mx(0, ab(z - cz) - rz + w);
  return hy(a, b, c) - w + mn(0, mx(ab(x - cx) - rx + w, ab(y - cy) - ry + w, ab(z - cz) - rz + w));
};
export const egg = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): number => (hy((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * mn(rx, ry, rz);
/** A shape told in its own way, u along it, w across it, turned by `t`. */
export const turned = (X: number, Y: number, t: number) => (f: F3): F3 => { const c = Math.cos(t), s = Math.sin(t); return (x, y, z) => f((x - X) * c + (y - Y) * s, -(x - X) * s + (y - Y) * c, z); };
export const round = (X: number, Y: number, r: number, h: number, z0 = 0): number[] => [X - r, Y - r, z0, X + r, Y + r, h];
export const at2 = (u: number, w: number): number => Math.atan2(w, u);

// ---------------------------------------------------------------------------------------------------------------------------------------- the stone heads
/** How a head is told: `u` across it to the right of the picture, `f` out of its face, `z` up. `broken`: which of its tusks is; `crack`: down the other cheek. */
/** (`gape`: how far its jaw hangs down, its mouth then a cave; `late`: it stands in a low sun: nose and brow keep their stone) */
type HeadLook = { broken: number; crack: number; ears: number; lids: number; horns: boolean; gape: number; late: boolean };
const GREAT: HeadLook = { broken: 1, crack: 1, ears: 3, lids: 0.1, horns: true, gape: 0, late: false };
/** THE FACE. About 5.2 high from its jaw to its crown and 3.8 broad: a low skull, a brow like a lintel drawn down in the middle, eyes sunk under it, a broad flat nose, a jaw that stands out before the rest. */
const face = (Q: HeadLook) => {
  const cr: V3[] = [[0.98 * Q.crack, 2.62], [1.3 * Q.crack, 2.1], [1.06 * Q.crack, 1.62], [1.36 * Q.crack, 1.02], [1.2 * Q.crack, 0.3]];
  const crackAt = (u: number, z: number): number => { let e = 9; for (let i = 0; i < 4; i++) { const [a, b] = cr[i], [c, d] = cr[i + 1], px = u - a, pz = z - b, vx = c - a, vz = d - b, t = mn(1, mx(0, (px * vx + pz * vz) / (vx * vx + vz * vz))); e = mn(e, hy(px - vx * t, pz - vz * t) - (0.075 - 0.012 * i)); } return e; };
  // (what is of the lower jaw hangs down with it)
  const G = Q.gape, dn = (z: number): number => z + G;
  const rock = (u: number, f: number, z: number): number => {
    const a = ab(u);
    // (skull, face and jaw: three great stones worn into one)
    let e = melt(block(u, f, z, 0, -0.3, 3.1, 1.74, 1.4, 1.35, 0.9), block(u, f, z, 0, 0.3, 2.0, 1.64, 1.2, 1.25, 0.42), 0.5);
    e = melt(e, block(u, f, dn(z), 0, 0.86, 0.6, 1.96 - 0.1 * z, 1.36, 0.74, 0.34), 0.3);
    // (cheekbones; the brow, drawn down over the nose; the nose, its wings broad)
    e = melt(e, egg(a, f, z, 1.18, 1.18, 1.86, 0.5, 0.52, 0.34), 0.26);
    const by = 3.3 - 0.46 * mx(0, 1 - a / 1.35) + 0.12 * mx(0, a - 1.2), bf = 1.62 - 0.1 * a * a;
    e = melt(e, block(a, f, z, 0.86, bf - 0.18, by, 1.02, 0.56, 0.3, 0.17), 0.12);
    e = melt(e, block(u, f, z, 0, 1.52, 2.36, 0.3, 0.42, 0.5, 0.2), 0.2);
    e = melt(e, egg(u, f, z, 0, 1.86, 1.9, 0.56, 0.52, 0.4), 0.16);
    e = melt(e, egg(a, f, z, 0.6, 1.62, 1.8, 0.4, 0.44, 0.31), 0.1);
    // (hollows: eyes, nostrils, the mouth drawn down at its corners, a furrow from the nose to it, two over the brow)
    e = cutOut(e, egg(a, f, z, 0.92, 1.8, 2.56, 0.56, 0.7, 0.36), 0.08);
    e = cutOut(e, egg(a, f, z, 0.4, 2.2, 1.7, 0.18, 0.34, 0.125), 0.04);
    const mz = 1.27 - 0.14 * a * a;
    e = cutOut(e, G ? mx(z - mz - 0.12, mz - 0.12 - G - z, a - 1.3 + 0.3 * mx(0, mz - z - G * 0.5), -0.5 - f) : mx(ab(z - mz) - 0.12, a - 1.46, 0.9 - f), 0.06);
    e = cutOut(e, mx(hy((a - 0.86 - (1.7 - z) * 0.34) / 0.07, 0) * 0.07 - 0.05, ab(z - 1.58) - 0.24, 1.1 - f), 0.08);
    e = cutOut(e, mx(ab(z - 3.62 + 0.2 * a) - 0.045, a - 1.0, 0.6 - f), 0.08);
    // (its eyes: two worn balls, their lids half down)
    e = mn(e, egg(a, f, z, 0.92, 1.3, 2.44, 0.44, 0.4, 0.3));
    e = mn(e, mx(egg(a, f, z, 0.92, 1.33, 2.46, 0.5, 0.45, 0.35), 2.52 - Q.lids - z));
    // (lower lip; teeth like blocks)
    e = melt(e, block(u, f, dn(z), 0, 2.06, 1.02 - 0.07 * a * a, 1.34, 0.3, 0.17, 0.15), 0.12);
    // (ears: long, out to the side and up; one of them broken off short)
    for (const s of [-1, 1]) {
      const gone = Q.ears === 3 ? s > 0 : false, p = u * s;
      if (p < 1.1) continue;
      const t = (p - 1.5) / 1.35, w = 0.42 * (1 - mx(0, t) * 0.86);
      let q = mx(hy((z - 2.55 - t * 0.55) / 1, (f + 0.2 + t * 0.35) / 0.42) - w, gone ? p - 2.05 - 0.12 * Math.sin(z * 9) : p - 2.85) * 0.75;
      q = cutOut(q, mx(hy(z - 2.55 - t * 0.55, 0) - w * 0.55, 0.02 - f - t * 0.35, p - 2.6), 0.06);
      e = melt(e, q, 0.16);
    }
    if (Q.horns) for (const s of [-1, 1]) e = melt(e, capsule(u * s, f, z, [0.85, -0.1, 4.4], s < 0 ? [1.5, -0.2, 5.35] : [1.2, -0.15, 4.95], 0.3, s < 0 ? 0.17 : 0.24), 0.2);
    return e;
  };
  // THE TUSKS: out of the corners of the lower jaw, up past the upper lip, as thick as a man; one is broken off, its stump torn slantwise
  const tusk = (u: number, f: number, z0: number): number => {
    let e = 9; const z = dn(z0);
    for (const s of [-1, 1]) {
      const p = u * s;
      let q = melt(capsule(p, f, z, [1.16, 1.92, 0.7], [1.42, 2.3, 1.34], 0.43, 0.41), capsule(p, f, z, [1.42, 2.3, 1.34], [1.66, 2.36, 2.0], 0.41, 0.32), 0.1);
      q = melt(q, capsule(p, f, z, [1.66, 2.36, 2.0], [1.72, 2.16, 2.72], 0.32, 0.19), 0.08);
      q = mn(q, capsule(p, f, z, [1.72, 2.16, 2.72], [1.58, 1.9, 3.26], 0.19, 0.05));
      if (s === Q.broken) q = mx(q, p > 0.5 ? (z - 1.58 + 0.42 * (p - 1.4) - 0.3 * (f - 2.3) + 0.07 * Math.sin(p * 23) + 0.05 * Math.sin(f * 31)) * 0.8 : -9);
      e = mn(e, q);
    }
    // (four teeth between them, none like the other)
    for (const [a, h] of [[-0.62, 0.3], [-0.16, 0.2], [0.24, 0.34], [0.66, 0.22]]) e = mn(e, capsule(u, f, z, [a, 2.08, 1.06], [a * 1.04, 2.16, 1.14 + h], 0.13, 0.055));
    // (its mouth open: bad teeth in the upper jaw as well)
    if (G) for (const [a, h] of [[-0.86, 0.34], [-0.38, 0.22], [0.1, 0.4], [0.72, 0.26]]) e = mn(e, capsule(u, f, z0, [a, 1.6, 1.36], [a * 1.04, 1.66, 1.24 - h], 0.15, 0.06));
    return e;
  };
  return { rock, tusk, crackAt };
};
export type Head = { puts: Put[]; hard: number[] };
/** A head set down at (X, Y): `yaw` its face's turn from us (to the right of the picture above 0), `k` how big, `sink` how deep in the ground, `lean` over to a side, `back` tipped back; `hair`: the fig's roots over it. */
export function head(X: number, Y: number, yaw: number, k: number, sink: number, lean: number, back: number, s: number, hair: number, look: Partial<HeadLook> = {}): Head {
  const Q = { ...GREAT, ...look }, { rock, tusk, crackAt } = face(Q), cy = Math.cos(yaw), sy = Math.sin(yaw), cl = Math.cos(lean), sl = Math.sin(lean), cb = Math.cos(back), sb = Math.sin(back);
  // (world to its own way: u along the screen, f toward us; then its turn, its lean, its tip)
  const own = (x: number, y: number, z: number): V3 => {
    const a = (x - X) * F - (y - Y) * F, b = (x - X) * F + (y - Y) * F, u0 = (a * cy - b * sy) / k, f0 = (a * sy + b * cy) / k, z0 = z / k + sink;
    const u = u0 * cl + (z0 - 1.6) * sl, z1 = -u0 * sl + (z0 - 1.6) * cl + 1.6, f = f0 * cb + (z1 - 1) * sb, z2 = -f0 * sb + (z1 - 1) * cb + 1;
    return [u, f, z2];
  };
  const crack = (u: number, f: number, z: number): number => mx(crackAt(u, z) + 0.05 * Math.sin(z * 17), 0.35 - f);
  const stone: F3 = (x, y, z) => { const [u, f, h] = own(x, y, z); return mn(mx(rock(u, f, h), -crack(u, f, h)), tusk(u, f, h)) * k * 0.78; };
  const R = 3.0 * k, H = (5.5 - sink) * k, puts: Put[] = [];
  puts.push({
    f: stone, box: round(X, Y, R, mx(0.4, H)), stand: false, d: X + Y,
    m: (x, y, z) => {
      const [u, f, h] = own(x, y, z);
      if (tusk(u, f, h) < rock(u, f, h)) return TUSK;
      if (crack(u, f, h) < 0.035 && f > 0.3) return HEART;
      if (Q.gape && h < 1.42 - 0.14 * u * u && h > 0.98 - Q.gape && f < 1.62 && f > -0.7 && ab(u) < 1.4) return HEART;
      // (moss where rain lies: on the crown, on the brow, on the lip and the nose; more of it low down)
      const n = noise(u * 2.1 + 5, f * 2.1 + h * 1.7, s) * 0.62 + noise(u * 6, h * 6 + f * 3, s + 1) * 0.38, top = rock(u, f, h + 0.07) > rock(u, f, h) + 0.045 ? 0.3 : 0;
      const slot = ab(h - 1.27 + 0.14 * u * u) < 0.2 && ab(u) < 1.5;
      return !slot && n + top - (h < 2.4 && h > 0.6 ? 0.2 : 0) - (h > 2.6 && h < 3.6 && f > 1.0 ? 0.13 : 0) + mx(0, 0.4 - h) * 0.3 > 0.86 ? MOSS : STONE;
    },
    v: (x, y, z) => {
      const [u, f, h] = own(x, y, z), n = noise(u * 1.3, h * 1.5 + f, s + 2), g = noise(u * 5.5, h * 5.5 + f * 4, s + 3);
      // (three courses of blocks, their joints worn; streaks the rain has left under the brow; the eyes' hollows dark)
      const row = Math.floor(h / 1.28), jn = mn(ab(fr(h / 1.28) - 0.5) * -2 + 1, 1) < 0.028 || ab(fr(u / 1.5 + row * 0.37) - 0.5) > 0.489 ? -1.1 : 0;
      const ball = hy((ab(u) - 0.92) / 0.5, (h - 2.46) / 0.36), eye = ball < 1 && f > 1.3 && f < 1.8 ? (h > 2.5 - Q.lids ? 0.9 : hy((ab(u) - 0.88) / 0.13, (h - 2.36) / 0.13) < 1 ? -2.2 : 1.2) : hy((ab(u) - 0.92) / 0.66, (h - 2.56) / 0.42) < 1 && f > 0.8 ? -1.0 : ab(h - 1.27 + 0.14 * u * u) < 0.13 && ab(u) < 1.5 && f > 0.6 && f < 1.75 ? -2 : (hy(u / 0.85, (h - 1.95) / 0.5) < 1 && f > 1.7) || (f > 1.6 && h > 2.75 && h < 3.5) ? (Q.late ? -0.75 : 0.7) : 0, rain = f > 0.9 && h < 2.6 && noise(u * 9, 3, s + 4) > 0.72 ? -0.5 : 0;
      return (n - 0.5) * 1.3 + (g > 0.7 ? 0.45 : g < 0.26 ? -0.55 : 0) + jn + eye + rain + (tusk(u, f, h) < rock(u, f, h) ? 0.5 : 0);
    },
  });
  if (hair) {
    // THE FIG'S ROOTS: down over its crown like hair, parted by the brow, thick at the sides; one has gone into the cheek and split it
    const seg: { a: V3; b: V3; ra: number; rb: number }[] = [], solid = (u: number, f: number, h: number): number => mn(rock(u, f, h), tusk(u, f, h));
    const skin = (an: number, h: number): V3 => { let r = 3.4; const c = Math.sin(an), q = Math.cos(an); for (let i = 0; i < 70; i++) { const e = solid(c * r, q * r, h); if (e < 0.02) break; r -= mx(0.02, e * 0.7); if (r < 0.05) break; } return [c * r, q * r, h]; };
    const run = (a0: number, a1: number, h0: number, h1: number, r0: number, r1: number, w: number): void => {
      const n = Math.ceil((h0 - h1) / 0.34) + 1; let was: V3 | null = null, rw = r0;
      for (let i = 0; i <= n; i++) {
        const t = i / n, h = h0 + (h1 - h0) * t, an = a0 + (a1 - a0) * Math.sqrt(t) + 0.09 * Math.sin(i * 1.7 + w) + 0.05 * Math.sin(i * 0.8 + w * 3), p = skin(an, mn(h, 4.62)), r = r0 + (r1 - r0) * t;
        // (over the crown it comes from the foot of the trunk; below the jaw it goes out along the ground)
        const o = h > 4.62 ? [p[0] * mx(0.15, 1 - (h - 4.62) * 1.1), p[1] * mx(0.15, 1 - (h - 4.62) * 1.1), h] : h < 0.7 ? [p[0] * (1 + (0.7 - h) * 0.24), p[1] * (1 + (0.7 - h) * 0.24), h] : p;
        if (was) seg.push({ a: was, b: o, ra: rw, rb: r }); was = o; rw = r;
      }
    };
    const L: [number, number, number, number, number, number][] = [
      // (angle at the crown, at its end; where it ends; how thick there and there)
      [-0.75, -1.08, 0, 0.18, 0.1, 1], [-0.8, -1.28, 0, 0.17, 0.09, 2], [-1.05, -1.5, 0, 0.23, 0.12, 3], [-1.4, -1.8, 0, 0.2, 0.1, 4], [-1.9, -2.1, 0, 0.18, 0.1, 5], [-0.95, -1.12, 1.7, 0.12, 0.05, 6],
      [0.72, 1.04, 0, 0.2, 0.11, 7], [0.78, 1.22, 0, 0.18, 0.08, 8], [1.0, 1.46, 0, 0.24, 0.13, 9], [1.36, 1.75, 0, 0.19, 0.1, 10], [1.85, 2.1, 0, 0.18, 0.1, 11],
      [-0.3, -0.5, 3.5, 0.1, 0.05, 12], [0.12, 0.05, 3.55, 0.09, 0.04, 13], [0.36, 0.6, 1.75, 0.14, 0.09, 16],
    ];
    for (const [a, b, h, r, q, w] of L) run(a, b, 5.3, h, r * hair, q * hair, w);
    // (thin ones that hang free from the brow and sway before nobody)
    for (const [u, h, l] of [[-1.35, 2.85, 0.9], [-1.1, 2.8, 0.55], [1.5, 2.9, 1.2], [0.62, 2.72, 0.3]]) seg.push({ a: [u, 1.75, h], b: [u + 0.04, 1.86, h - l], ra: 0.035, rb: 0.016 });
    // (out along the ground)
    for (let i = 0; i < 9; i++) { const an = -1.9 + i * 0.47; if (ab(an) < 1.2) continue; const p = skin(an, 0.4), c = Math.sin(an), q = Math.cos(an), l = 0.5 + 0.7 * h2(i, s, 4); seg.push({ a: [p[0], p[1], 0.32], b: [p[0] + c * l * 0.5, p[1] + q * l * 0.5, 0.08], ra: 0.13, rb: 0.09 }, { a: [p[0] + c * l * 0.5, p[1] + q * l * 0.5, 0.08], b: [p[0] + c * l + 0.2 * Math.sin(i * 5), p[1] + q * l, -0.02], ra: 0.09, rb: 0.03 }); }
    // (by height, so that a dot asks only those near it)
    const B = 0.4, bins: (typeof seg)[] = Array.from({ length: 17 }, () => []);
    for (const g of seg) for (let i = mx(0, Math.floor((mn(g.a[2], g.b[2]) - 0.4 + 0.5) / B)); i <= mn(16, Math.floor((mx(g.a[2], g.b[2]) + 0.4 + 0.5) / B)); i++) bins[i].push(g);
    const roots = (u: number, f: number, h: number): number => { let e = 0.34; for (const g of bins[mx(0, mn(16, Math.floor((h + 0.5) / B)))]) { const d = capsule(u, f, h, g.a, g.b, g.ra, g.rb); if (d < e) e = d; } return e; };
    puts.push({ f: (x, y, z) => { const [u, f, h] = own(x, y, z); return roots(u, f, h) * k * 0.86; }, box: round(X, Y, 3.6 * k, 5.6 * k), stand: false, d: X + Y + 0.02,
      m: (x, y, z) => { const [u, f, h] = own(x, y, z); return noise(u * 3 + h, h * 2.2, s + 7) > 0.66 ? MOSS : BARK; }, v: (x, y, z) => { const [u, f, h] = own(x, y, z); const an = at2(f + 0.3, u); return (noise(an * 13, h * 1.3, s + 8) - 0.5) * 2.0 + (noise(an * 30, h * 2.2, s + 9) > 0.72 ? -0.7 : 0.15); } });
  }
  return { puts, hard: [X, Y, 2.05 * k] };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- columns, blocks, the gateway
export const worn = (x: number, y: number, z: number, s: number): number => (noise((x - y) * 1.7, z * 2.1 + (x + y) * 0.8, s) - 0.5) * 1.3 + (noise((x - y) * 6, z * 6 + (x + y) * 3, s + 1) > 0.7 ? -0.55 : 0);
export const mossy = (x: number, y: number, z: number, h: number, s: number): number => (noise(x * 2.2 + 3, y * 2.2 + z * 1.5, s) + (z > h - 0.12 ? 0.32 : 0) + mx(0, 0.4 - z) * 0.5 > 0.74 ? MOSS : STONE);
/** A COLUMN: drums of rock laid on one another, none quite over the last, broken off slantwise at `h`. */
export function column(X: number, Y: number, r: number, h: number, s: number, stand: boolean): Put {
  const dr = 0.62, off = (i: number, q: number): number => (h2(i, s, q) - 0.5) * 0.13 * (i ? 1 : 0), tilt = (h2(s, 9) - 0.5) * 0.9;
  return {
    f: (x, y, z) => {
      const i = mx(0, Math.floor(z / dr)), a = x - X - off(i, 1), b = y - Y - off(i, 2), g = fr(z / dr), q = r * (i ? 1 - 0.02 * i + 0.05 * h2(i, s, 3) : 1.16) - 0.05 * mx(0, ab(g - 0.5) * 2 - 0.62) / 0.38;
      return mx(oct(a, b, q) * 0.9, z - h - (a - b) * tilt - 0.12 * noise(a * 7, b * 7, s), -egg(a, b, z, r * 0.9, -r * 0.2, h * 0.62, 0.3, 0.3, 0.26)) * 0.85;
    },
    m: (x, y, z) => mossy(x, y, z, h, s), v: (x, y, z) => worn(x, y, z, s) + (fr(z / dr) < 0.07 ? -1.5 : 0) + (ab(fr(at2(x - X, y - Y) * 1.273) - 0.5) > 0.46 ? -0.4 : 0), stand, d: X + Y, box: round(X, Y, r * 1.3 + 0.1, h + 0.5),
  };
}
/** THE TUSK THAT IS BROKEN OFF the great head: as it fell, half sunk, its torn root toward us, its point out of the grass again. `t` which way it lies. */
export function fallenTusk(X: number, Y: number, t: number, s: number): Put {
  const V = turned(X, Y, t), P: V3[] = [[-1.15, 0.12, 0.12, 0.47], [-0.5, -0.05, 0.3, 0.42], [0.25, -0.08, 0.36, 0.33], [0.95, 0.1, 0.52, 0.21], [1.5, 0.36, 0.86, 0.05]];
  const at = (u: number, w: number, z: number): number => { let e = 9; for (let i = 1; i < P.length; i++) e = melt(e, capsule(u, w, z, P[i - 1], P[i], P[i - 1][3], P[i][3]), 0.06); return e; };
  return {
    f: V((u, w, z) => mx(at(u, w, z), -(u + 1.2 - 0.16 * Math.sin(w * 13) - 0.1 * Math.sin(z * 17)), -z) * 0.8), box: round(X, Y, 1.75, 1.05), stand: true, d: X + Y,
    m: V((u, w, z) => (z > at(u, w, z) + 0.05 && noise(u * 2.2 + 3, w * 2.6, s) + (z > 0.62 ? 0.12 : 0) + (z < 0.16 ? 0.25 : 0) > 0.76 ? MOSS : TUSK)),
    v: V((u, w, z) => (u < -1.0 ? (fr(hy(w - 0.1, z - 0.14) * 7) < 0.4 ? -1.4 : -0.3) : 0.35) + (ab(fr(u * 1.3 + 0.12 * Math.sin(w * 9 + z * 7)) - 0.5) > 0.47 ? -1.2 : 0) + (noise(u * 3, w * 3 + z * 3, s + 1) - 0.5) * 1.0),
  };
}
/** Drums of a fallen one, lying as they rolled. */
export function drums(X: number, Y: number, t: number, r: number, n: number, s: number, stand: boolean): Put {
  const V = turned(X, Y, t), D = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 0.74 + (h2(i, s, 1) - 0.5) * 0.1, (h2(i, s, 2) - 0.5) * 0.34, (h2(i, s, 3) - 0.5) * 0.7]);
  const own = (u: number, w: number): [number, number, number, number] => { let b = 9, at: [number, number, number, number] = [0, 0, 0, 0]; D.forEach(([a, c, q], i) => { const p = (u - a) * Math.cos(q) + (w - c) * Math.sin(q), v = -(u - a) * Math.sin(q) + (w - c) * Math.cos(q), e = ab(p) - 0.31; if (e < b) (b = e), (at = [p, v, i, 0]); }); return at; };
  return {
    f: V((u, w, z) => { let e = 9; for (const [a, c, q] of D) { const p = (u - a) * Math.cos(q) + (w - c) * Math.sin(q), v = -(u - a) * Math.sin(q) + (w - c) * Math.cos(q); e = mn(e, mx(oct(v, z - r * 0.82, r - 0.05 * mx(0, ab(p) - 0.2) / 0.1), ab(p) - 0.32)); } return mx(e, -z) * 0.85; }),
    m: V((u, w, z) => { const [p] = own(u, w); return ab(p) > 0.29 && z < r * 1.5 ? STONE : noise(u * 2.4 + 2, w * 2.4 + z * 2, s) + (z > r * 1.5 ? 0.34 : 0) > 0.72 ? MOSS : STONE; }), v: V((u, w, z) => { const [p, v] = own(u, w); return worn(u, w, z, s) + (ab(p) > 0.29 ? (hy(v, z - r * 0.82) < 0.07 ? -1.6 : 0.5) : 0); }), stand, d: X + Y, box: round(X, Y, n * 0.42 + 0.7, r * 2 + 0.1),
  };
}
/** A broken block or two in the grass. */
export function rubble(X: number, Y: number, k: number, s: number, stand = false): Put {
  const B = Array.from({ length: 3 }, (_, i) => [(h2(i, s, 1) - 0.5) * 1.0 * k, (h2(i, s, 2) - 0.5) * 1.0 * k, h2(i, s, 3) * 3, (0.16 + 0.2 * h2(i, s, 4)) * k, (0.13 + 0.12 * h2(i, s, 5)) * k, (0.1 + 0.18 * h2(i, s, 6)) * k, (h2(i, s, 7) - 0.5) * 0.5]);
  return { f: (x, y, z) => { let e = 9; for (const [a, b, t, p, q, h, l] of B) { const c = Math.cos(t), n = Math.sin(t), u = (x - X - a) * c + (y - Y - b) * n, w = -(x - X - a) * n + (y - Y - b) * c; e = mn(e, block(u, w, z - u * l, 0, 0, h * 0.8, p, q, h, 0.05)); } return e * 0.85; }, m: (x, y, z) => (z > 0.2 * k && noise(x * 3, y * 3, s) > 0.42 ? MOSS : STONE), v: (x, y, z) => worn(x, y, z, s) + 0.2, stand, d: X + Y, box: round(X, Y, 0.95 * k, 0.75 * k) };
}
/** A GATEWAY FOR TROLLS: two piers of rough blocks, a lintel no man could lift, cracked through; what was the wall beside it, broken down in steps no two alike. `t` which way its wall runs. */
export function gateway(X: number, Y: number, t: number, s: number, wall: [number, number] = [2.6, 2.2], h = 2.9): Put {
  const V = turned(X, Y, t), H = 0.86;
  const top = (u: number): number => { const a = ab(u); if (a < 1.5) return h + 0.72; const side = u < 0 ? 0 : 1, l = wall[side], c = Math.floor((a - 1.5) / 0.62); return a > 1.5 + l ? -1 : mx(0.5, h * (0.95 - 0.6 * ((a - 1.5) / l)) + (h2(c, side, s) - 0.5) * 0.7 - 0.12 * ab(fr((a - 1.5) / 0.62) - 0.5)); };
  const cell = (u: number, z: number): [number, number, number] => { const j = Math.floor(z / H), k = u / 1.3 + (j & 1) * 0.47 + 0.3 * h2(j, s, 2) + 0.05 * z, i = Math.floor(k), q = z / H + 0.06 * Math.sin(u * 1.7 + j) ; return [i, j, mn(mn(fr(k), 1 - fr(k)) * 1.3, mn(fr(q), 1 - fr(q)) * H) - 0.02 * noise(u * 7, z * 7, s)]; };
  return {
    f: V((u, w, z) => {
      const [i, j, g] = cell(u, z), out = 0.42 + 0.16 * h2(i, j, s + 3) - 0.13 * mx(0, 1 - g / 0.13);
      const lint = block(u, w, z - 0.07 * u, 0, 0, h + 0.4, 1.8 + 0.1 * noise(z * 4, w * 3, s), 0.6 + 0.05 * noise(u * 3, z * 3, s), 0.42, 0.16), hole = mx(ab(u) - 0.86 + 0.05 * z, z - h);
      return mn(mx(ab(w) - out, z - top(u) - 0.08 * noise(u * 5, 2, s), ab(u) - 1.5 - wall[u < 0 ? 0 : 1], -hole), mx(lint, -(ab(u - 0.3 + 0.16 * Math.sin(z * 9)) - 0.03))) * 0.82;
    }),
    m: V((u, w, z) => (ab(u) < 0.9 && z < h && ab(w) < 0.36 ? STONE : noise(u * 1.7 + 4, z * 1.7 + w * 2, s) * 0.7 + noise(u * 5, z * 5 + w * 5, s + 1) * 0.3 + (z > top(u) - 0.16 || z > h + 0.72 ? 0.2 : 0) + mx(0, 0.5 - z) * 0.3 > 0.72 ? MOSS : STONE)),
    v: V((u, w, z) => { const [i, j, g] = cell(u, z); return z > h && ab(u) < 1.72 ? worn(u, w, z, s) + 0.35 : worn(u, w, z, s) + (h2(i, j, s + 5) - 0.5) * 0.9 + (g < 0.03 ? -1.4 : 0); }), stand: false, d: X + Y, box: round(X, Y, mx(...wall) + 2.0, h + 1.1),
  };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- his camp
/** (bamboo: rods with a ring at every joint) */
const joints = (l: number, s: number): number => (fr(l / 0.36 + h2(s, 3)) < 0.1 ? -1.5 : fr(l / 0.36 + h2(s, 3)) < 0.2 ? 0.8 : 0.1);
/** A BARRICADE: a broken drum of a column for its foot, split bamboo leaned over it both ways, points outward, bound with a creeper. */
export function barricade(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t), n = 8, R = Array.from({ length: n }, (_, k) => { const a = -0.92 + (k * 1.84) / (n - 1), g = k & 1 ? 1 : -1; return [[a + (h2(k, s, 1) - 0.5) * 0.16, -0.44 * g, 0], [a + (h2(k, s, 2) - 0.5) * 0.44, 0.42 * g, 1.02 + 0.42 * h2(k, s, 3)]]; });
  const rods = (u: number, w: number, z: number): [number, number] => { let e = 9, i = 0; R.forEach(([a, b], k) => { const d = capsule(u, w, z, a, b, 0.07, 0.052); if (d < e) (e = d), (i = k); }); return [e, i]; };
  const drum = (u: number, w: number, z: number): number => mx(oct(w + 0.02, z - 0.27, 0.32), ab(u - 0.22) - 0.42, -z), tie = (u: number, w: number, z: number): number => mn(capsule(u, w, z, [-0.98, 0, 0.6], [0.98, 0, 0.7], 0.055, 0.055), capsule(u, w, z, [-0.7, 0.12, 0.52], [0.2, -0.1, 0.84], 0.03, 0.03), capsule(u, w, z, [-0.1, 0.12, 0.84], [0.8, -0.08, 0.5], 0.03, 0.03));
  return [{ f: V((u, w, z) => mn(rods(u, w, z)[0], drum(u, w, z), tie(u, w, z)) * 0.88), m: V((u, w, z) => { const a = rods(u, w, z)[0], b = drum(u, w, z), c = tie(u, w, z); return b < a && b < c ? (z > 0.46 ? MOSS : STONE) : c < a ? LEAF : BAMBOO; }),
    v: V((u, w, z) => { const [a, i] = rods(u, w, z), b = drum(u, w, z), c = tie(u, w, z); return b < a && b < c ? worn(u, w, z, s) : c < a ? -0.5 : joints(z * 1.15, i + s) + (h2(i, s, 7) - 0.5) * 1.1; }), stand: true, d: X + Y, box: round(X, Y, 1.15, 1.6) }];
}
/** What is left of one. */
export function splinters(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t), P = Array.from({ length: 12 }, (_, i) => [(h2(i, s, 1) - 0.5) * 2.1, (h2(i, s, 2) - 0.5) * 1.3, h2(i, s, 3) * 3, 0.24 + 0.34 * h2(i, s, 4), 0.05 + 0.1 * h2(i, s, 5)]);
  return [{ f: V((u, w, z) => { let e = 9; for (const q of P) { const c = Math.cos(q[2]), n = Math.sin(q[2]); e = mn(e, capsule(u, w, z, [q[0] - c * q[3], q[1] - n * q[3], 0.05], [q[0] + c * q[3], q[1] + n * q[3], q[4]], 0.055, 0.035)); } return e; }), m: BAMBOO, v: (x, y) => (noise(x * 5, y * 5, s) - 0.5) * 1.6, stand: false, d: X + Y, box: round(X, Y, 1.7, 0.3) }];
}
/** A LAIR: a heap no two of which are alike. A dead giant beast's ribs stand over it, bent and crooked, saplings are drawn down between them and tied; over that, whatever was to hand: hides
 *  with the hair on, leaves as large as doors, bark; split logs heaped against its foot. Its mouth is a black hole toward us; over the great one's hangs the beast's own skull.
 *  `t` which way its mouth looks (the way it runs back is the other), `wide` and `high` at the mouth, `long` how far back; `skull`: whether it has one. */
export function lair(X: number, Y: number, t: number, s: number, wide: number, high: number, long: number, skull: boolean): Put[] {
  const V = turned(X, Y, t), N = Math.max(4, Math.round(long / 0.52)), d = X + Y, R = mx(wide, long) + 1.0;
  // (each bow of ribs: how far back, how wide, how high, how far it leans over to a side)
  const bows = Array.from({ length: N }, (_, i) => { const k = i / (N - 1); return { u: 0.1 - long * k, w: wide * (1 - 0.42 * k * k) * (0.9 + 0.2 * h2(i, s, 1)), h: high * (1 - 0.46 * Math.pow(k, 1.4)) * (0.88 + 0.22 * h2(i, s, 2)), l: (h2(i, s, 3) - 0.35) * 0.5 * wide, bone: i % 2 === 0 || h2(i, s, 4) > 0.6 }; });
  /** (the arch at a place back in it: half its breadth at height z) */
  const arch = (u: number): { w: number; h: number; l: number } => { const q = mn(N - 1.001, mx(0, ((0.1 - u) / long) * (N - 1))), i = Math.floor(q), g = q - i, a = bows[i], b = bows[mn(N - 1, i + 1)], sag = 0.07 * Math.sin(g * Math.PI); return { w: a.w + (b.w - a.w) * g - sag * 1.2, h: a.h + (b.h - a.h) * g - sag * 2, l: a.l + (b.l - a.l) * g }; };
  const over = (u: number, w: number, z: number): number => { const a = arch(u), x = (w - a.l * mn(1, z / a.h)) / a.w, y = z / a.h; return (Math.pow(Math.pow(ab(x), 2.3) + Math.pow(mx(0, y), 2.3), 1 / 2.3) - 1) * mn(a.w, a.h) * 0.62; };
  // (the ribs: thick where they stand, thin at their tips, which cross over its back; five straight pieces a side)
  const ribs: { a: V3; b: V3; ra: number; rb: number; bone: boolean }[] = [];
  bows.forEach((q, i) => { for (const e of [-1, 1]) for (let k = 0; k < 6; k++) { const at = (g: number): V3 => { const an = g * (1.7 + 0.34 * h2(i, e + 3, s)), o = 1.1; return [q.u + 0.12 * Math.sin(g * 3 + i), e * Math.cos(an) * q.w * o + q.l * Math.sin(mn(1.57, an)), Math.sin(mn(an, 1.57)) * q.h * o + (an > 1.57 ? (an - 1.57) * 1.5 : 0)]; }; ribs.push({ a: at(k / 6), b: at((k + 1) / 6), ra: (q.bone ? 0.16 : 0.085) * (1 - 0.13 * k), rb: (q.bone ? 0.16 : 0.085) * (1 - 0.13 * (k + 1)), bone: q.bone }); } });
  const spine: V3[][] = bows.slice(1).map((q, i) => [[bows[i].u, bows[i].l, bows[i].h * 1.05], [q.u, q.l, q.h * 1.05]]);
  const frame = (u: number, w: number, z: number): [number, boolean] => { let e = 9, b = false; for (const q of ribs) { if (ab(u - q.a[0]) > 0.6) continue; const c = capsule(u, w, z, q.a, q.b, q.ra, q.rb); if (c < e) (e = c), (b = q.bone); } for (const q of spine) { const c = capsule(u, w, z, q[0], q[1], 0.09, 0.08); if (c < e) (e = c), (b = false); } return [e, b]; };
  /** What lies over it there: which patch, how far from that patch's edge, how high it lies over the others. */
  const patch = (u: number, w: number, z: number): { i: number; j: number; a: number; b: number; kind: number } => {
    const q = arch(u), an = Math.atan2(z / q.h, (w - q.l * mn(1, z / q.h)) / q.w) / Math.PI, j = Math.floor(an * 5 + 0.35 * Math.sin(u * 2.2 + s)), c = (0.1 - u) / 0.92 + 0.5 * (j & 1) + 0.2 * h2(j, s, 6), i = Math.floor(c);
    return { i, j, a: fr(c), b: fr(an * 5 + 0.35 * Math.sin(u * 2.2 + s)), kind: h2(i, j, s + 7) };
  };
  const skin = (u: number, w: number, z: number): number => {
    const p = patch(u, w, z), edge = mn(p.a, 1 - p.a, p.b, 1 - p.b), hem = 0.1 + 0.34 * noise(u * 2.6, w > 0 ? 3 : 9, s) + 0.08 * ab(fr(u * 4.2) - 0.5);
    return mx(ab(over(u, w, z) - 0.05 * h2(p.i, p.j, s + 8) - 0.05 * mn(1, edge * 6)) - 0.035, hem - z, u - 0.02 - 0.16 * noise(z * 2.4, w * 2.2, s + 2), -(u + long) - 0.25, p.kind > 0.94 ? 0.09 - edge * 0.5 : -9) * 0.62;
  };
  // WHAT IS IN IT, in the last of the light: its ribs, going on back into the dark; a floor trodden hard; a bed of furs, a roll at its head; a bone, gnawed, by the mouth
  const back = (u: number, w: number, z: number): number => mx(over(u, w, z) + 0.1, u + long * 0.8, -(u + long + 0.02), -z);
  const within: { a: V3; b: V3; r: number }[] = [];
  bows.forEach((q, i) => { if (i) for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { const at = (g: number): V3 => { const an = g * 1.62; return [q.u + 0.08 * Math.sin(g * 3 + i), e * Math.cos(an) * q.w * 0.88 + q.l * Math.sin(an), Math.sin(an) * q.h * 0.92]; }; within.push({ a: at(k / 5), b: at((k + 1) / 5), r: 0.105 - 0.008 * k }); } });
  const bow = (u: number, w: number, z: number): number => { let e = 9; for (const q of within) if (ab(u - q.a[0]) < 0.5) e = mn(e, capsule(u, w, z, q.a, q.b, q.r, q.r - 0.008)); return e; };
  const trod = (u: number, w: number, z: number): number => mx(over(u, w, z) + 0.02, z - 0.05 - 0.03 * noise(u * 3, w * 3, s), u - 0.12 - 0.3 * noise(w * 2, 3, s), -z - 0.2);
  const furs = (u: number, w: number, z: number): number => { const y = w - bows[1].l * 0.3, soft = 0.05 * noise(u * 7, w * 7 + z * 5, s + 31); return mn(melt(egg(u, y, z, -1.02, 0.1 * wide, 0.1, 0.62, 0.74 * wide, 0.27), egg(u, y, z, -0.78, -0.3 * wide, 0.12, 0.42, 0.4 * wide, 0.22), 0.12), egg(u, y, z, -1.2, 0.34 * wide, 0.42, 0.26, 0.34 * wide, 0.2)) + soft; };
  const gnawed = (u: number, w: number, z: number): number => { const a = [-0.16, 0.42 * wide, 0.12], b = [0.02, -0.02 * wide, 0.13]; let e = capsule(u, w, z, a, b, 0.055, 0.05); for (const q of [a, b]) for (const o of [-0.06, 0.06]) e = mn(e, hy(u - q[0] - o, w - q[1] - (q === a ? 0.05 : -0.05), z - q[2]) - 0.075); return e; };
  const inside = (u: number, w: number, z: number): [number, number] => { const L = [back(u, w, z), trod(u, w, z), bow(u, w, z), furs(u, w, z), gnawed(u, w, z)]; let k = 0; for (let i = 1; i < 5; i++) if (L[i] < L[k]) k = i; return [L[k], k]; };
  // (logs split and heaped against its two sides)
  const logs = Array.from({ length: 11 }, (_, i) => { const e = i & 1 ? 1 : -1, k = Math.floor(i / 2), u = -0.25 - k * long * 0.17, q = arch(u); return { a: [u - 0.7 + 0.3 * h2(i, s, 11), e * (q.w * 1.02 + 0.24 + 0.1 * (k & 1)) + q.l * 0.2, 0.13 + (k % 3 === 1 ? 0.24 : 0)], b: [u + 0.62, e * (q.w * 1.02 + 0.3 + 0.24 * h2(i, s, 12)) + q.l * 0.2, 0.12 + (k % 3 === 1 ? 0.26 : 0) + 0.2 * h2(i, s, 13)] }; });
  const heap = (u: number, w: number, z: number): number => { let e = 9; for (const q of logs) e = mn(e, capsule(u, w, z, q.a, q.b, 0.15, 0.13)); return e; };
  const sag = (u: number, w: number, z: number): number => { let e = 9; for (let i = 0; i < 4; i++) { const q = bows[mn(N - 1, i)], r = bows[mn(N - 1, i + 1)], a0 = 0.5 + 0.6 * i, m = (b: typeof q, an: number): V3 => [b.u, Math.cos(an) * b.w * 1.14 + b.l * Math.sin(an), Math.sin(an) * b.h * 1.12]; e = mn(e, capsule(u, w, z, m(q, a0), m(r, a0 + 0.5), 0.035, 0.03)); } return e; };
  const box = [X - R, Y - R, 0, X + R, Y + R, high * 1.35 + (skull ? 0.9 : 0.4)], out: Put[] = [];
  // (far from it nothing of it is asked: how far, at least)
  const near = (f: F3) => (u: number, w: number, z: number): number => { const g = mx(-(u + long + 1.3), u - 1.5, ab(w) - wide * 1.6 - 0.6, z - high * 1.4); if (g > 0.25) return g; const o = over(u, w, z); return o > 0.95 ? (o - 0.6) * 0.6 : f(u, w, z); };
  // (leaves as large as doors, thrown over it last: each hangs from its back down a side, its point free)
  const doors = Array.from({ length: 7 }, (_, i) => ({ u: -0.3 - long * 0.13 * i, e: i & 1 ? 1 : -1, a0: 1.5 - 0.3 * h2(i, s, 21), a1: 0.45 + 0.3 * h2(i, s, 22), w: 0.36 + 0.12 * h2(i, s, 23), q: (h2(i, s, 24) - 0.5) * 0.7, dry: h2(i, s, 25) > 0.62 }));
  const leafAt = (u: number, w: number, z: number): { e: number; y: number; t: number; dry: boolean } => {
    let e = 9, y = 0, t = 0, dry = false;
    for (const q of doors) {
      const a = arch(q.u), an = Math.atan2(z / a.h, ((w - a.l * mn(1, z / a.h)) / a.w) * q.e), k = (q.a0 - an) / (q.a0 - q.a1), c = u - q.u - q.q * k, half = q.w * Math.pow(mx(0, Math.sin(Math.PI * mn(1, mx(0, 0.12 + k * 0.88)))), 0.7);
      const f = mx(ab(over(u, w, z) - 0.17 - 0.14 * ab(c) / (q.w + 0.01) * -1 - 0.1 * k * k) - 0.03, (ab(c) - half - 0.05 * fr(k * 7)) * 0.8, (-k) * 0.7, (k - 1) * 0.7) * 0.6;
      if (f < e) (e = f), (y = c / q.w), (t = k), (dry = q.dry);
    }
    return { e, y, t, dry };
  };
  out.push({ f: V(near((u, w, z) => leafAt(u, w, z).e)), box, stand: false, d: d + 0.01, m: V((u, w, z) => (leafAt(u, w, z).dry ? PALM : LEAF)), v: V((u, w, z) => { const q = leafAt(u, w, z); return -0.5 + (ab(q.y) < 0.07 ? 1.4 : fr(q.t * 8 - ab(q.y) * 1.4) < 0.2 ? -0.9 : 0.2) + (q.y > 0 ? 0.4 : -0.3); }) });
  out.push({ f: V(near((u, w, z) => skin(u, w, z) * 0.9)), box, stand: false, d,
    m: V((u, w, z) => { if (over(u, w, z) < -0.02 && u < -0.9) return HEART; const p = patch(u, w, z); return p.kind < 0.4 ? HIDE : p.kind < 0.72 ? LEAF : p.kind < 0.86 ? PALM : BARK; }),
    v: V((u, w, z) => {
      const deep = over(u, w, z) < -0.02 ? 1.3 + 1.9 * mx(0, -u) : 0;
      if (deep && u < -0.9) return -0.4 - deep * 0.5;
      if (deep) return -deep + (noise(u * 5, z * 5 + w * 4, s + 9) > 0.6 ? -0.8 : 0);
      const p = patch(u, w, z), edge = mn(p.a, 1 - p.a, p.b, 1 - p.b), low = edge < 0.05 ? -1.5 : edge < 0.1 ? 0.5 : 0, n = noise(u * 5, z * 5 + w * 4, s + 9);
      if (p.kind < 0.4) return low + (n > 0.62 ? -1.3 : n > 0.55 ? -0.6 : 0.2) + (h2(Math.floor(u * 13), Math.floor((z + w) * 9), s) > 0.82 ? -0.7 : 0) + (p.kind < 0.2 ? -0.7 : 0.3);
      // (a leaf: its rib, the veins off it, a torn edge)
      if (p.kind < 0.86) { const y = p.b - 0.5; return low - 0.35 + (ab(y) < 0.035 ? 1.5 : fr(p.a * 6 - ab(y) * 5) < 0.2 ? -0.9 : 0.2) + (y > 0 ? 0.35 : -0.35) - (p.kind < 0.72 ? 0.5 : 0); }
      return low + (fr(p.b * 7 + 0.3 * Math.sin(u * 5)) < 0.22 ? -1.2 : 0.1) - 0.5;
    }) });
  out.push({ f: V(near((u, w, z) => mn(frame(u, w, z)[0], heap(u, w, z), sag(u, w, z)) * 0.86)), box, stand: false, d: d + 0.02,
    m: V((u, w, z) => { const [e, b] = frame(u, w, z), h = heap(u, w, z), g = sag(u, w, z); return g < e && g < h ? LEAF : h < e ? (z > 0.36 && noise(u * 3, w * 3, s) > 0.6 ? MOSS : BARK) : b ? BONE : BARK; }),
    v: V((u, w, z) => { const h = heap(u, w, z), [e, b] = frame(u, w, z); return h < e ? (fr((z + w) * 9) < 0.25 ? -0.9 : 0.2) + (h2(Math.floor(u * 3), 1, s) - 0.5) * 0.8 : b ? 0.1 + (noise(z * 4 + u * 3, w * 4, s) > 0.66 ? -0.9 : 0.25) : -0.5; }) });
  const TINT = [HEART, EARTH, BONE, HIDE, BONE];
  out.push({ f: V(near((u, w, z) => inside(u, w, z)[0] * 0.86)), box, stand: false, d: d + 0.015, m: V((u, w, z) => TINT[inside(u, w, z)[1]]),
    v: V((u, w, z) => { const k = inside(u, w, z)[1], far = mx(0, -u); return k === 0 ? -2.6 : k === 1 ? -1.2 - 1.6 * far + (noise(u * 8, w * 8, s) - 0.5) : k === 2 ? -0.6 - 1.7 * far : k === 3 ? -0.2 - 0.9 * far + 0.5 + (noise(u * 5 + w * 2, w * 15 - z * 9, s + 33) - 0.5) * 3.4 + (noise(u * 2, w * 2, s + 34) > 0.6 ? -1.1 : 0) + (z > 0.3 ? 0.8 : 0) : 0.9; }) });
  if (skull) {
    // THE BEAST'S SKULL over the mouth, looking down on who comes: broad between the eyes, a long snout, horns that go out and forward; one tooth is gone
    const q = bows[0], K = wide * 0.62, cz = q.h + 0.14, cw = q.l;
    const own = (u: number, w: number, z: number): V3 => { const a = (u - 0.28) / K, c = (z - cz) / K; return [a * 0.8 - c * 0.6, (w - cw) / K, a * 0.6 + c * 0.8]; };
    const bone = (u: number, w: number, z: number): number => {
      const [f, g, h] = own(u, w, z), a = ab(g);
      let e = melt(egg(f, g, h, 0, 0, 0.1, 0.52, 0.56, 0.42), block(f, g, h, 0.62, 0, -0.08, 0.56, 0.3 - 0.1 * mx(0, f - 0.4), 0.24, 0.16), 0.2);
      e = melt(e, egg(f, a, h, 0.3, 0.42, 0.08, 0.3, 0.2, 0.2), 0.1);
      e = cutOut(e, egg(f, a, h, 0.4, 0.36, 0.13, 0.17, 0.14, 0.2), 0.05); e = cutOut(e, egg(f, a, h, 1.1, 0.1, 0.06, 0.14, 0.06, 0.1), 0.03);
      for (let i = 0; i < 4; i++) if (!(i === 2 && g > 0)) e = mn(e, capsule(f, a, h, [0.55 + i * 0.17, 0.2 - 0.02 * i, -0.24], [0.58 + i * 0.18, 0.2 - 0.02 * i, -0.46 + 0.04 * i], 0.05, 0.015));
      return mn(e, capsule(f, a, h, [-0.05, 0.42, 0.26], [0.1, 1.02, 0.42], 0.16, 0.12), capsule(f, a, h, [0.1, 1.02, 0.42], [0.62, 1.36, 0.6], 0.12, 0.07), capsule(f, a, h, [0.62, 1.36, 0.6], [1.05, 1.28, 0.92], 0.07, 0.015)) * K;
    };
    out.push({ f: V((u, w, z) => { const g = hy(u - 0.5, w - cw, z - cz) - K * 1.95; return g > 0.3 ? g : bone(u, w, z) * 0.8; }), box, stand: false, d: d + 0.5, m: V((u, w, z) => { const [f, g, h] = own(u, w, z), a = ab(g); return hy((f - 0.4) / 0.19, (a - 0.36) / 0.155, (h - 0.13) / 0.22) < 1 || hy((f - 1.1) / 0.15, (a - 0.1) / 0.07, (h - 0.06) / 0.11) < 1 ? HEART : a > 0.6 ? TUSK : BONE; }), v: V((u, w, z) => { const [f, g, h] = own(u, w, z); return 0.5 + (noise(f * 5, g * 5 + h * 4, s) > 0.68 ? -0.9 : 0) + (ab(g) < 0.02 && f < 0.5 ? -1 : 0) + (ab(g) > 0.6 && fr(ab(g) * 9) < 0.25 ? -0.8 : 0); }) });
  }
  return out;
}
/** A HIDE STRETCHED TO DRY in a frame of poles: a great spotted one, its legs pulled to the corners. */
export function hideRack(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t), out = (u: number, z: number): number => { const a = ab(u), c = z - 0.98; return mx(hy(a / 0.62, c / 0.62) - 1, -9) * 0.5 - 0.16 * mx(0, 1 - hy(a - 0.62, ab(c) - 0.55) / 0.42) + 0.03 * Math.sin(a * 13 + c * 9); };
  return [
    { f: V((u, w, z) => mn(capsule(ab(u), w, z, [0.92, 0.1, 0], [0.8, -0.06, 1.95], 0.06, 0.045), capsule(u, w, z, [-1.02, -0.03, 1.72], [1.02, -0.03, 1.8], 0.05, 0.05), capsule(u, w, z, [-0.98, 0.07, 0.2], [0.98, 0.07, 0.24], 0.045, 0.045), capsule(ab(u), w, z, [0.6, 0, 1.5], [0.86, -0.02, 1.74], 0.018, 0.018), capsule(ab(u), w, z, [0.6, 0.04, 0.46], [0.9, 0.05, 0.24], 0.018, 0.018))), m: BAMBOO, v: V((u, _w, z) => joints(z + u * 0.4, 2)), stand: true, d: X + Y, box: round(X, Y, 1.15, 2.05) },
    { f: V((u, w, z) => mx(out(u, z), ab(w - 0.03 - 0.05 * Math.sin(u * 4 + z * 3)) - 0.022) * 0.75), m: HIDE, v: V((u, _w, z) => { const n = noise(u * 5 + 3, z * 5, s); return (n > 0.63 ? -2.2 : n > 0.56 ? -1 : 0.7) + (out(u, z) > -0.05 ? 0.9 : 0); }), stand: true, d: X + Y + 0.02, box: round(X, Y, 1.0, 1.75) },
  ];
}
export function bones(X: number, Y: number, s: number, big = 1): Put {
  const Q = Array.from({ length: 9 }, (_, i) => [X + (h2(i, s, 1) - 0.5) * 0.95 * big, Y + (h2(i, s, 2) - 0.5) * 0.95 * big, h2(i, s, 3) * 3.1, (0.1 + 0.14 * h2(i, s, 4)) * big]);
  return { f: (x, y, z) => { let e = 9; for (const q of Q) { const a = [q[0] - Math.cos(q[2]) * q[3], q[1] - Math.sin(q[2]) * q[3], 0.05], b = [q[0] + Math.cos(q[2]) * q[3], q[1] + Math.sin(q[2]) * q[3], 0.06]; e = mn(e, capsule(x, y, z, a, b, 0.03, 0.026), hy(x - a[0], y - a[1], z - 0.05) - 0.052, hy(x - b[0], y - b[1], z - 0.05) - 0.047); } return e; }, m: BONE, box: round(X, Y, 0.8 * big, 0.16), stand: false, d: X + Y, v: () => 0.2 };
}
/** What he has eaten, on one heap: ribs that stand, thighs, two skulls with horns. */
export function boneHeap(X: number, Y: number, s: number): Put[] {
  const Q = Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, r = 0.66 * Math.sqrt(h2(i, s, 1)), h = mx(0.05, 0.42 * (1 - r / 0.66)); return [X + Math.cos(a) * r, Y + Math.sin(a) * r, h, h2(i, s, 3) * 3.1, 0.2 + 0.14 * h2(i, s, 4), (h2(i, s, 5) - 0.5) * 0.3]; });
  const ribs = (x: number, y: number, z: number): number => { let e = 9; for (let i = 0; i < 5; i++) { const a = -0.34 + i * 0.17; e = mn(e, capsule(x - X, y - Y, z, [a + 0.2, -a - 0.1, 0.2], [a + 0.34, -a + 0.1, 0.74 - 0.05 * i], 0.034, 0.024), capsule(x - X, y - Y, z, [a + 0.34, -a + 0.1, 0.74 - 0.05 * i], [a + 0.2, -a + 0.24, 0.92 - 0.06 * i], 0.024, 0.012)); } return e; };
  const out: Put[] = [{ f: (x, y, z) => { let e = mn(hy((x - X) / 0.62, (y - Y) / 0.62, z / 0.34) * 0.34 - 0.34, ribs(x, y, z)); for (const q of Q) { const c = Math.cos(q[3]) * q[4], n = Math.sin(q[3]) * q[4], a = [q[0] - c, q[1] - n, q[2] - q[5] * 0.5], b = [q[0] + c, q[1] + n, q[2] + q[5]]; e = mn(e, capsule(x, y, z, a, b, 0.046, 0.038), hy(x - a[0], y - a[1], z - a[2]) - 0.08, hy(x - b[0], y - b[1], z - b[2]) - 0.07); } return e * 0.9; }, m: BONE, box: round(X, Y, 1.1, 1.05), stand: false, d: X + Y, v: (x, y, z) => (z < 0.12 ? -0.9 : (noise(x * 7, y * 7 + z * 5, s) - 0.45) * 1.3) }];
  for (const [a, b, h, k] of [[0.16, 0.32, 0.36, 1.35], [-0.36, 0.36, 0.2, 1.05]]) out.push({ f: (x, y, z) => { const p = (x - X - a) / k, q = (y - Y - b) / k, r = (z - h) / k, g = (p - q) * F, o = (p + q) * F; return mn(mx(hy(g, o, r) - 0.15, -(hy(ab(g) - 0.06, o - 0.13, r) - 0.052)), block(g, o, r, 0, 0.06, -0.13, 0.08, 0.1, 0.07, 0.03), capsule(ab(g), o, r, [0.12, 0, 0.08], [0.3, 0.02, 0.2], 0.035, 0.012)) * k; }, m: BONE, box: round(X + a, Y + b, 0.5, h + 0.4), stand: false, d: X + Y + 0.6, v: () => 0.7 });
  return out;
}
/** THE FIRE in its ring of broken paving, and over it the spit: two forked posts and a pole across. */
/** How high the bar of his spit lies. */
export const SPIT = 1.5;
export function hearth(X: number, Y: number): Put[] {
  const c = 1.22 * F, r = 0.42;
  return [
    { f: (x, y, z) => { const q = hy(x - X, y - Y), an = at2(x - X, y - Y); return mn(mx(ab(q - r) - 0.12, z - 0.17 - 0.05 * h2(Math.floor((an / 6.2832) * 8 + 9), 2), ab(fr((an / 6.2832) * 8 + 9) - 0.5) * 0.33 - 0.145), mx(q - r * 0.7, z - 0.07), capsule(x, y, z, [X - r * 0.8, Y - 0.1, 0.08], [X + r * 0.5, Y + 0.08, 0.22], 0.055, 0.04), capsule(x, y, z, [X + 0.1, Y - r * 0.7, 0.08], [X - 0.1, Y + r * 0.6, 0.24], 0.055, 0.04)); }, m: (x, y, z) => { const q = hy(x - X, y - Y); return q > r - 0.125 ? STONE : z > 0.09 && q < 0.2 ? FIRE : BARK; }, v: (x, y, z) => (hy(x - X, y - Y) > r - 0.125 ? worn(x, y, z, 3) + 0.2 : -0.8), stand: false, d: X + Y, box: round(X, Y, 0.62, 0.4) },
    // (the spit: two forked posts as thick as an arm, the bar across them; high and broad enough for a whole haunch, which Godot hangs on it: jungle/troll_city.gd)
    { f: (x, y, z) => { let e = capsule(x, y, z, [X - c * 1.2, Y + c * 1.2, SPIT], [X + c * 1.17, Y - c * 1.17, SPIT + 0.05], 0.045, 0.04); for (const q of [-1, 1]) { const p = [X + c * q, Y - c * q]; e = mn(e, capsule(x, y, z, [p[0], p[1], 0], [p[0], p[1], SPIT - 0.03], 0.085, 0.06), capsule(x, y, z, [p[0], p[1], SPIT - 0.1], [p[0] + 0.13, p[1] + 0.13, SPIT + 0.2], 0.045, 0.026), capsule(x, y, z, [p[0], p[1], SPIT - 0.1], [p[0] - 0.13, p[1] - 0.13, SPIT + 0.18], 0.045, 0.026)); } return e * 0.95; }, m: BARK, v: () => 0.4, stand: true, d: X + Y + 0.02, box: round(X, Y, 1.6, SPIT + 0.4) },
  ];
}

