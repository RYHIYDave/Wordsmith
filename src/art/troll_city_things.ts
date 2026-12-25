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
const melt = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a - b)) / k; return mn(a, b) - h * h * k * 0.25; };
const cutOut = (a: number, b: number, k: number): number => { const h = mx(0, k - ab(a + b)) / k; return mx(a, -b) + h * h * k * 0.25; };
/** A block with its edges worn round. */
const block = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, w: number): number => {
  const a = mx(0, ab(x - cx) - rx + w), b = mx(0, ab(y - cy) - ry + w), c = mx(0, ab(z - cz) - rz + w);
  return hy(a, b, c) - w + mn(0, mx(ab(x - cx) - rx + w, ab(y - cy) - ry + w, ab(z - cz) - rz + w));
};
const egg = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): number => (hy((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * mn(rx, ry, rz);
/** A shape told in its own way, u along it, w across it, turned by `t`. */
export const turned = (X: number, Y: number, t: number) => (f: F3): F3 => { const c = Math.cos(t), s = Math.sin(t); return (x, y, z) => f((x - X) * c + (y - Y) * s, -(x - X) * s + (y - Y) * c, z); };
export const round = (X: number, Y: number, r: number, h: number, z0 = 0): number[] => [X - r, Y - r, z0, X + r, Y + r, h];
const at2 = (u: number, w: number): number => Math.atan2(w, u);

// ---------------------------------------------------------------------------------------------------------------------------------------- the stone heads
/** How a head is told: `u` across it to the right of the picture, `f` out of its face, `z` up. `broken`: which of its tusks is; `crack`: down the other cheek. */
type HeadLook = { broken: number; crack: number; ears: number; lids: number; horns: boolean };
const GREAT: HeadLook = { broken: 1, crack: 1, ears: 3, lids: 0.1, horns: true };
/** THE FACE. About 5.2 high from its jaw to its crown and 3.8 broad: a low skull, a brow like a lintel drawn down in the middle, eyes sunk under it, a broad flat nose, a jaw that stands out before the rest. */
const face = (Q: HeadLook) => {
  const cr: V3[] = [[0.98 * Q.crack, 2.62], [1.3 * Q.crack, 2.1], [1.06 * Q.crack, 1.62], [1.36 * Q.crack, 1.02], [1.2 * Q.crack, 0.3]];
  const crackAt = (u: number, z: number): number => { let e = 9; for (let i = 0; i < 4; i++) { const [a, b] = cr[i], [c, d] = cr[i + 1], px = u - a, pz = z - b, vx = c - a, vz = d - b, t = mn(1, mx(0, (px * vx + pz * vz) / (vx * vx + vz * vz))); e = mn(e, hy(px - vx * t, pz - vz * t) - (0.075 - 0.012 * i)); } return e; };
  const rock = (u: number, f: number, z: number): number => {
    const a = ab(u);
    // (skull, face and jaw: three great stones worn into one)
    let e = melt(block(u, f, z, 0, -0.25, 3.35, 1.72, 1.45, 1.5, 0.85), block(u, f, z, 0, 0.3, 2.0, 1.62, 1.22, 1.25, 0.42), 0.5);
    e = melt(e, block(u, f, z, 0, 0.6, 0.62, 1.82, 1.3, 0.72, 0.36), 0.34);
    // (cheekbones; the brow, drawn down over the nose; the nose, its wings broad)
    e = melt(e, egg(a, f, z, 1.18, 1.18, 1.86, 0.5, 0.52, 0.34), 0.26);
    const by = 2.98 - 0.34 * mx(0, 1 - a / 1.25) + 0.1 * mx(0, a - 1.2), bf = 1.62 - 0.18 * a * a * 0.62;
    e = melt(e, block(a, f, z, 0.86, bf - 0.18, by, 0.98, 0.5, 0.27, 0.2), 0.16);
    e = melt(e, block(u, f, z, 0, 1.52, 2.36, 0.3, 0.42, 0.5, 0.2), 0.2);
    e = melt(e, egg(u, f, z, 0, 1.72, 1.86, 0.5, 0.5, 0.36), 0.18);
    e = melt(e, egg(a, f, z, 0.46, 1.56, 1.78, 0.34, 0.4, 0.27), 0.12);
    // (hollows: eyes, nostrils, the mouth drawn down at its corners, a furrow from the nose to it, two over the brow)
    e = cutOut(e, egg(a, f, z, 0.8, 1.72, 2.42, 0.46, 0.62, 0.27), 0.1);
    e = cutOut(e, egg(a, f, z, 0.36, 2.12, 1.7, 0.15, 0.3, 0.115), 0.04);
    const mz = 1.24 - 0.13 * a * a;
    e = cutOut(e, mx(ab(z - mz) - 0.085, a - 1.42, 0.9 - f), 0.07);
    e = cutOut(e, mx(hy((a - 0.86 - (1.7 - z) * 0.34) / 0.07, 0) * 0.07 - 0.05, ab(z - 1.58) - 0.24, 1.1 - f), 0.08);
    e = cutOut(e, mx(ab(z - 3.62 + 0.2 * a) - 0.045, a - 1.0, 0.6 - f), 0.08);
    // (its eyes: two worn balls, their lids half down)
    e = mn(e, mx(egg(a, f, z, 0.8, 1.2, 2.4, 0.4, 0.34, 0.3), -9));
    e = mn(e, mx(egg(a, f, z, 0.8, 1.22, 2.42, 0.45, 0.38, 0.33), 2.5 - Q.lids - z));
    // (lower lip; teeth like blocks)
    e = melt(e, block(u, f, z, 0, 1.74, 0.94 - 0.1 * a * a, 1.25, 0.28, 0.13, 0.12), 0.12);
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
    // (a chip out of the brow, one out of the jaw)
    e = cutOut(e, egg(u, f, z, -1.5, 1.62, 3.2, 0.3, 0.3, 0.24), 0.05);
    e = cutOut(e, egg(u, f, z, 0.62, 1.96, 0.3, 0.42, 0.3, 0.3), 0.05);
    return e;
  };
  const tusk = (u: number, f: number, z: number): number => {
    let e = 9;
    for (const s of [-1, 1]) {
      const p = u * s, off = s === Q.broken;
      e = mn(e, capsule(p, f, z, [1.08, 1.7, 0.92], [1.22, 1.98, 1.46], 0.25, 0.22));
      if (!off) e = mn(e, capsule(p, f, z, [1.22, 1.98, 1.46], [1.42, 2.02, 2.02], 0.22, 0.15), capsule(p, f, z, [1.42, 2.02, 2.02], [1.5, 1.9, 2.52], 0.15, 0.05)); else e = mx(e, p > 0.6 ? z - 1.5 + 0.25 * (p - 1.2) + 0.05 * Math.sin(p * 30) : -9);
    }
    // (two small ones between them)
    for (const s of [-1, 1]) e = mn(e, capsule(u * s, f, z, [0.42, 1.84, 0.98], [0.46, 1.96, 1.36], 0.12, 0.05));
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
  const stone: F3 = (x, y, z) => { const [u, f, h] = own(x, y, z); return mx(mn(rock(u, f, h), tusk(u, f, h)), -crack(u, f, h)) * k * 0.78; };
  const R = 3.0 * k, H = (5.5 - sink) * k, puts: Put[] = [];
  puts.push({
    f: stone, box: round(X, Y, R, mx(0.4, H)), stand: false, d: X + Y,
    m: (x, y, z) => {
      const [u, f, h] = own(x, y, z);
      if (crack(u, f, h) < 0.035 && f > 0.3) return HEART;
      if (tusk(u, f, h) < rock(u, f, h)) return TUSK;
      // (moss where rain lies: on the crown, on the brow, on the lip and the nose; more of it low down)
      const n = noise(u * 2.1 + 5, f * 2.1 + h * 1.7, s) * 0.62 + noise(u * 6, h * 6 + f * 3, s + 1) * 0.38, top = rock(u, f, h + 0.07) > rock(u, f, h) + 0.045 ? 0.3 : 0;
      return n + top + mx(0, 0.5 - h) * 0.25 > 0.78 ? MOSS : STONE;
    },
    v: (x, y, z) => {
      const [u, f, h] = own(x, y, z), n = noise(u * 1.3, h * 1.5 + f, s + 2), g = noise(u * 5.5, h * 5.5 + f * 4, s + 3);
      // (three courses of blocks, their joints worn; streaks the rain has left under the brow; the eyes' hollows dark)
      const row = Math.floor(h / 1.28), jn = mn(ab(fr(h / 1.28) - 0.5) * -2 + 1, 1) < 0.028 || ab(fr(u / 1.5 + row * 0.37) - 0.5) > 0.489 ? -1.1 : 0;
      const eye = hy((ab(u) - 0.8) / 0.52, (h - 2.42) / 0.28) < 1 && f > 0.8 ? -1.5 : 0, rain = f > 0.9 && h < 2.6 && noise(u * 9, 3, s + 4) > 0.72 ? -0.5 : 0;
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
      [-0.55, -1.02, 0, 0.2, 0.1, 1], [-0.8, -1.28, 0, 0.17, 0.09, 2], [-1.05, -1.5, 0, 0.23, 0.12, 3], [-1.4, -1.8, 0, 0.2, 0.1, 4], [-1.9, -2.1, 0, 0.18, 0.1, 5], [-0.42, -0.8, 1.9, 0.12, 0.04, 6],
      [0.5, 0.92, 0, 0.21, 0.11, 7], [0.78, 1.22, 0, 0.18, 0.08, 8], [1.0, 1.46, 0, 0.24, 0.13, 9], [1.36, 1.75, 0, 0.19, 0.1, 10], [1.85, 2.1, 0, 0.18, 0.1, 11],
      [-0.2, -0.36, 3.25, 0.11, 0.05, 12], [0.08, 0.03, 3.0, 0.1, 0.04, 13], [0.3, 0.44, 2.95, 0.13, 0.05, 14], [-0.62, -0.62, 2.9, 0.12, 0.05, 15], [0.36, 0.62, 0.5, 0.15, 0.06, 16],
    ];
    for (const [a, b, h, r, q, w] of L) run(a, b, 5.3, h, r * hair, q * hair, w);
    // (thin ones that hang free from the brow and sway before nobody)
    for (const [u, h, l] of [[-1.35, 2.85, 0.9], [-1.1, 2.8, 0.55], [1.5, 2.9, 1.2], [0.62, 2.72, 0.3]]) seg.push({ a: [u, 1.75, h], b: [u + 0.04, 1.86, h - l], ra: 0.035, rb: 0.016 });
    // (out along the ground)
    for (let i = 0; i < 9; i++) { const an = -1.9 + i * 0.47, p = skin(an, 0.4), c = Math.sin(an), q = Math.cos(an), l = 0.5 + 0.7 * h2(i, s, 4); seg.push({ a: [p[0], p[1], 0.32], b: [p[0] + c * l * 0.5, p[1] + q * l * 0.5, 0.08], ra: 0.13, rb: 0.09 }, { a: [p[0] + c * l * 0.5, p[1] + q * l * 0.5, 0.08], b: [p[0] + c * l + 0.2 * Math.sin(i * 5), p[1] + q * l, -0.02], ra: 0.09, rb: 0.03 }); }
    // (by height, so that a dot asks only those near it)
    const B = 0.4, bins: (typeof seg)[] = Array.from({ length: 17 }, () => []);
    for (const g of seg) for (let i = mx(0, Math.floor((mn(g.a[2], g.b[2]) - 0.4 + 0.5) / B)); i <= mn(16, Math.floor((mx(g.a[2], g.b[2]) + 0.4 + 0.5) / B)); i++) bins[i].push(g);
    const roots = (u: number, f: number, h: number): number => { let e = 0.34; for (const g of bins[mx(0, mn(16, Math.floor((h + 0.5) / B)))]) { const d = capsule(u, f, h, g.a, g.b, g.ra, g.rb); if (d < e) e = d; } return e; };
    puts.push({ f: (x, y, z) => { const [u, f, h] = own(x, y, z); return roots(u, f, h) * k * 0.86; }, box: round(X, Y, 3.6 * k, 5.6 * k), stand: false, d: X + Y + 0.02,
      m: (x, y, z) => { const [u, f, h] = own(x, y, z); return noise(u * 3 + h, h * 2.2, s + 7) > 0.66 ? MOSS : BARK; }, v: (x, y, z) => { const [u, f, h] = own(x, y, z); return (fr(u * 7 + f * 5 + h * 0.8) < 0.24 ? -0.9 : 0.35) + (h2(Math.floor(h * 6), Math.floor(u * 5), s) - 0.5) * 0.5; } });
  }
  return { puts, hard: [X, Y, 2.05 * k] };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- columns, blocks, the gateway
const worn = (x: number, y: number, z: number, s: number): number => (noise((x - y) * 1.7, z * 2.1 + (x + y) * 0.8, s) - 0.5) * 1.3 + (noise((x - y) * 6, z * 6 + (x + y) * 3, s + 1) > 0.7 ? -0.55 : 0);
const mossy = (x: number, y: number, z: number, h: number, s: number): number => (noise(x * 2.2 + 3, y * 2.2 + z * 1.5, s) + (z > h - 0.12 ? 0.32 : 0) + mx(0, 0.4 - z) * 0.5 > 0.74 ? MOSS : STONE);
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
  const V = turned(X, Y, t), H = 0.58;
  const top = (u: number): number => { const a = ab(u); if (a < 1.5) return h + 0.72; const side = u < 0 ? 0 : 1, l = wall[side], c = Math.floor((a - 1.5) / 0.62); return a > 1.5 + l ? -1 : mx(0.4, h * (0.92 - 0.62 * ((a - 1.5) / l)) + (h2(c, side, s) - 0.5) * 0.9); };
  const cell = (u: number, z: number): [number, number, number] => { const j = Math.floor(z / H), k = u / 0.98 + (j & 1) * 0.5 + 0.13 * h2(j, s, 2), i = Math.floor(k); return [i, j, mn(mn(fr(k), 1 - fr(k)) * 0.98, mn(fr(z / H), 1 - fr(z / H)) * H)]; };
  return {
    f: V((u, w, z) => {
      const [i, j, g] = cell(u, z), out = 0.42 + 0.09 * h2(i, j, s + 3) - 0.07 * mx(0, 1 - g / 0.06);
      const lint = block(u, w, z - 0.05 * u, 0, 0, h + 0.36, 1.72, 0.62, 0.36, 0.08), hole = mx(ab(u) - 0.86 + 0.05 * z, z - h);
      return mn(mx(ab(w) - out, z - top(u) - 0.08 * noise(u * 5, 2, s), ab(u) - 1.5 - wall[u < 0 ? 0 : 1], -hole), mx(lint, -(ab(u - 0.3 + 0.16 * Math.sin(z * 9)) - 0.03))) * 0.82;
    }),
    m: V((u, w, z) => (ab(u) < 0.9 && z < h && ab(w) < 0.36 ? STONE : noise(u * 1.7 + 4, z * 1.7 + w * 2, s) + (z > top(u) - 0.16 ? 0.35 : 0) + mx(0, 0.5 - z) * 0.3 > 0.72 ? MOSS : STONE)),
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
/** A HUT: a floor on short legs, walls of split bamboo with a dark door toward us, and a great shaggy roof of palm leaves, layer over layer, that comes down almost to the ground. */
export function hut(X: number, Y: number, t: number, s: number, k = 1): Put[] {
  const V0 = turned(X, Y, t), V = (f: F3): F3 => V0((u, w, z) => f(u / k, w / k, z / k)), rx = 1.05, ry = 0.82, eave = 0.86, H = 2.05;
  const roofAt = (u: number, w: number, z: number): { e: number; l: number; a: number; g: number } => {
    // (four falls of leaves from a short ridge; the leaves' own ends hang ragged)
    const a = mx(0, ab(u) - 0.42), g = mx(a, ab(w)) , side = a > ab(w) ? 1 : 0, l = (H - z) / 0.74, along1 = side ? w : u;
    const layer = fr(l * 3.1), rag = 0.05 * ab(fr(along1 * 5.5 + Math.floor(l * 3.1) * 0.5 + h2(Math.floor(l * 3.1), side, s)) - 0.5) * 2;
    return { e: (g - l * 0.72 + 0.075 * layer + rag) * 0.68, l, a: along1, g };
  };
  const roof = (u: number, w: number, z: number): number => { const r = roofAt(u, w, z), hem = 0.72 - 0.13 * ab(fr(r.a * 3.4 + 0.2) - 0.5) * 2 - 0.1 * noise(r.a * 4, 1, s); return mx(r.e, hem - z, z - H - 0.12); };
  const wall = (u: number, w: number, z: number): number => mx(mx(ab(u) - rx, ab(w) - ry), z - 1.3, 0.16 - z) - 0.02 * Math.cos(u * 34) - 0.02 * Math.cos(w * 34);
  const door = (u: number, w: number, z: number): number => mx(ab(u + 0.12) - 0.34, 0.3 - w, z - 0.98, 0.18 - z);
  const legs = (u: number, w: number, z: number): number => mn(mx(hy(ab(u) - rx, ab(w) - ry) - 0.07, z - 1.4), mx(ab(u) - rx - 0.22, ab(w) - ry - 0.22, ab(z - 0.17) - 0.05));
  const tie = (u: number, w: number, z: number): number => mn(capsule(u, w, z, [-0.62, 0, H + 0.06], [0.62, 0, H + 0.06], 0.1, 0.1), capsule(u, w, z, [-0.55, 0.05, H], [-0.85, 0.12, H + 0.42], 0.04, 0.03), capsule(u, w, z, [-0.55, -0.05, H], [-0.8, -0.2, H + 0.36], 0.04, 0.03), capsule(u, w, z, [0.55, 0.05, H], [0.85, 0.16, H + 0.42], 0.04, 0.03), capsule(u, w, z, [0.55, -0.05, H], [0.86, -0.18, H + 0.34], 0.04, 0.03));
  const box = round(X, Y, 1.95 * k, 2.55 * k), d = X + Y;
  return [
    { f: V0((u, w, z) => mn(mx(wall(u / k, w / k, z / k), -door(u / k, w / k, z / k)), legs(u / k, w / k, z / k)) * 0.85 * k), m: V((u, w, z) => (door(u, w, z) < 0.05 && w < ry - 0.04 ? HEART : BAMBOO)), v: V((u, w, z) => (z < 0.24 ? -0.6 : fr((ab(w) > ry - 0.06 ? u : w) * 5.4) < 0.16 ? -1.3 : joints(z, Math.floor((ab(w) > ry - 0.06 ? u : w) * 5.4)))), stand: false, d, box },
    { f: V0((u, w, z) => mn(roof(u / k, w / k, z / k), tie(u / k, w / k, z / k)) * k), m: V((u, w, z) => (tie(u, w, z) < 0.03 ? BAMBOO : PALM)), v: V((u, w, z) => { const r = roofAt(u, w, z), i = Math.floor(r.l * 3.1), q = fr(r.a * 5.5 + i * 0.5 + h2(i, r.g === ab(w) ? 0 : 1, s)); return (fr(r.l * 3.1) < 0.24 ? -1.5 : 0.35) + (q < 0.16 ? -0.8 : q > 0.8 ? 0.5 : 0) + (h2(Math.floor(r.a * 5.5 + i * 0.5), i, s) - 0.5) * 1.1; }), stand: false, d: d + 0.02, box },
  ];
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
/** THE FIRE in its ring of broken paving, and over it the spit: two forked posts and a pole across; nothing on it (what he eats is in his hand). */
export function hearth(X: number, Y: number): Put[] {
  const a = 0.78 * F, r = 0.42;
  return [
    { f: (x, y, z) => { const q = hy(x - X, y - Y), an = at2(x - X, y - Y); return mn(mx(ab(q - r) - 0.12, z - 0.17 - 0.05 * h2(Math.floor((an / 6.2832) * 8 + 9), 2), ab(fr((an / 6.2832) * 8 + 9) - 0.5) * 0.33 - 0.145), mx(q - r * 0.7, z - 0.07), capsule(x, y, z, [X - r * 0.8, Y - 0.1, 0.08], [X + r * 0.5, Y + 0.08, 0.22], 0.055, 0.04), capsule(x, y, z, [X + 0.1, Y - r * 0.7, 0.08], [X - 0.1, Y + r * 0.6, 0.24], 0.055, 0.04)); }, m: (x, y, z) => { const q = hy(x - X, y - Y); return q > r - 0.125 ? STONE : z > 0.09 && q < 0.2 ? FIRE : BARK; }, v: (x, y, z) => (hy(x - X, y - Y) > r - 0.125 ? worn(x, y, z, 3) + 0.2 : -0.8), stand: false, d: X + Y, box: round(X, Y, 0.62, 0.4) },
    { f: (x, y, z) => { let e = capsule(x, y, z, [X - a * 1.25, Y + a * 1.25, 1.0], [X + a * 1.2, Y - a * 1.2, 1.06], 0.04, 0.034); for (const q of [-1, 1]) { const p = [X + a * q, Y - a * q]; e = mn(e, capsule(x, y, z, [p[0], p[1], 0], [p[0], p[1], 0.98], 0.06, 0.045), capsule(x, y, z, [p[0], p[1], 0.92], [p[0] + 0.1, p[1] + 0.1, 1.17], 0.036, 0.022), capsule(x, y, z, [p[0], p[1], 0.92], [p[0] - 0.1, p[1] - 0.1, 1.15], 0.036, 0.022)); } return e * 0.95; }, m: BARK, v: () => 0.4, stand: true, d: X + Y + 0.02, box: round(X, Y, 1.05, 1.25) },
  ];
}

// ---------------------------------------------------------------------------------------------------------------------------------------- the trees he tears out
/** A YOUNG JUNGLE TREE, `h` high: a smooth pale trunk with a bend in it on fins of root, and over it a flat, broad roof of leaves in three or four heaps; a creeper hangs from it. */
export function youngTree(X: number, Y: number, h: number, s: number): Put[] {
  const l = (h2(s, 1) - 0.5) * 0.7, at = (z: number): [number, number] => { const t = z / h; return [X + F * l * Math.sin(t * 2.6) * 0.5, Y - F * l * Math.sin(t * 2.6) * 0.5]; }, d = X + Y;
  const [tx, ty] = at(h * 0.84), H = [[0, 0, h * 0.93, 0.92, 0.46], [-0.72, 0.72, h * 0.8, 0.72, 0.36], [0.74, -0.74, h * 0.83, 0.74, 0.38], [0.36, 0.42, h * 0.75, 0.62, 0.3]].map(([a, b, z, r, t], i) => [tx + a * (0.85 + 0.3 * h2(i, s, 2)), ty + b * (0.85 + 0.3 * h2(i, s, 3)), z, r, t]);
  const limb = (x: number, y: number, z: number): number => {
    const [a, b] = at(mn(z, h * 0.86)), q = hy(x - a, y - b), an = at2(x - a, y - b);
    let e = mx(q - 0.15 + 0.05 * (z / h) - mx(0, 0.55 - z) * 0.55 * Math.pow(ab(Math.cos(an * 2.5 + s)), 3) - mx(0, 0.2 - z) * 0.25, z - h * 0.88);
    for (const c of H) e = mn(e, capsule(x, y, z, [tx, ty, h * 0.6], [c[0], c[1], c[2]], 0.075, 0.04));
    return e;
  };
  // (a creeper that hangs from one heap to the trunk's foot)
  const c0 = H[1], vine = (x: number, y: number, z: number): number => mn(capsule(x, y, z, [c0[0], c0[1], c0[2]], [c0[0] * 0.9 + X * 0.1, c0[1] * 0.9 + Y * 0.1, h * 0.34], 0.03, 0.025), capsule(x, y, z, [c0[0] * 0.9 + X * 0.1, c0[1] * 0.9 + Y * 0.1, h * 0.34], [X - 0.12, Y + 0.12, 0.3], 0.025, 0.025));
  // (leaves: each heap is of broad ones laid over each other, points down and out)
  const leafy = (x: number, y: number, z: number): [number, number, number] => {
    let e = 9, k = 0, w = 0;
    for (let i = 0; i < 4; i++) {
      const c = H[i], a = x - c[0], b = y - c[1], q = hy(a, b) / c[3], u = (z - c[2]) / c[4], an = at2(a, b), r = hy(q, u), ring = Math.floor((1.2 - u) * 3.2 + q * 1.4), n = 7 + ring, g = fr((an / 6.2832) * n + ring * 0.5 + h2(ring, i, s)), tip = ab(g - 0.5) * 2;
      const o = (r - 1 + 0.17 * tip + 0.1 * fr((1.2 - u) * 3.2 + q * 1.4)) * mn(c[3], c[4]) * 0.72 + (u < -0.35 ? (-0.35 - u) * 0.3 : 0);
      if (o < e) (e = o), (k = tip), (w = i * 7 + ring);
    }
    return [e, k, w];
  };
  const box = [X - 1.9, Y - 1.9, 0, X + 1.9, Y + 1.9, h * 1.12];
  return [
    { f: (x, y, z) => mn(limb(x, y, z), vine(x, y, z)) * 0.8, m: (x, y, z) => (vine(x, y, z) < limb(x, y, z) ? LEAF : z < 0.4 && noise(x * 5, y * 5, s) > 0.6 ? MOSS : BARK), v: (x, y, z) => (fr(z * 2.4 + 0.3 * noise(x * 6, y * 6, s)) < 0.1 ? -0.7 : 0.9) + (noise(x * 4, z * 3, s + 1) > 0.68 ? -0.8 : 0), stand: true, d, box },
    { f: (x, y, z) => (z < h * 0.5 ? h * 0.5 - z + 0.05 : leafy(x, y, z)[0]), m: LEAF, v: (x, y, z) => { const [, tip, w] = leafy(x, y, z); return (tip > 0.8 ? -1.3 : tip < 0.14 ? 0.9 : 0.1) + (h2(w, s, 5) - 0.5) * 1.3 + (z - h * 0.84) * 0.9; }, stand: true, d: d + 0.01, box },
  ];
}
