// INSIDE THE DROWNED EYE (floor 10, his third act; baked by tools/bake_giant.ts, brought alive by godot/scripts/act1/eye_belly_room.gdshader): his belly from within. A round hall of living flesh: ribs, wreck he
// swallowed, walls one sees light through; beyond them the fen, the obelisks and his own tentacles, huge and blurred; bile that rises from below.
// The same space and camera as src/art/eye_giant.ts: X across, Y up, Z toward the camera; a length across is a dot.
import { h3, type Pic } from './eye_giant';

type RGB = readonly [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seven = (s: string): RGB[] => s.split(' ').map(hex);
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export function vn(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = lerp(lerp(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), lerp(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v);
  const b = lerp(lerp(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), lerp(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v);
  return lerp(a, b, w);
}
const FLESH = seven('#0b0610 #1c0c1a #351626 #5a2630 #853f3c #b5684e #e6a980');
const BONE = seven('#161018 #342730 #5a4844 #857058 #b39c70 #dccb98 #fbf3d2');
const WOOD = seven('#0a070d #18121a #2c2224 #48352e #6d4f3b #976f4a #c79f6c');
const IRON = seven('#08080e #14161e #242832 #3c3c44 #61503f #93603a #cf935a');
const GLOW = seven('#120d14 #2c1a18 #5a3018 #965a1c #d18f2c #f4c24e #ffeda0');
const OUT = seven('#090c16 #101c28 #15303a #1e4a4a #35685a #6f9468 #b9c486');
const SICK = seven('#0e160c #1d3412 #365c16 #62901c #9cc42c #d6ea58 #fbffc8');
const DEAD = seven('#0d1410 #1d2f22 #34523a #557a4a #82a45c #b4cc7c #ecf4c0');

export interface Man { c: [number, number, number]; face: number; tilt?: number; arms?: [number, number]; k?: number; seed: number; legs?: number;
  /** Where he is in his step, 0 to 1 (none: he stands). */ stride?: number; /** What of him is under the ground is not painted. */ cut?: boolean }
export interface Room {
  /** The bile's level (his floor lies about 0), its light 0 to 1. */
  bile: number;
  men: Man[];
  t?: number;
  /** How far the gullet gapes, 0 to 1. */
  gullet: number;
  /** The men alone, nothing round them (thrown out of him). */
  only?: boolean;
  /** Baked for the game: no bile, his walls bare; what the shader wants of each dot beside it (`data`). */
  bare?: boolean;
  /** The light that comes through his skin. */
  day?: number;
}
/** Where one can stand to the last: [x, z, how wide, how high]; the first three stay dry whatever comes. */
export const ISLES: [number, number, number, number][] = [[-124, 40, 92, 35], [104, 66, 96, 36], [-4, -78, 82, 34], [206, -44, 72, 28], [-236, -62, 72, 26], [-14, 148, 70, 27], [246, 92, 60, 22], [-248, 94, 60, 21]];
/** HE EATS THE FLOOR (eye_feast.ts): his belly with nothing in it but itself: what lies in it is what he ate in the fight, and is laid there by the game. */
export const EMPTY = { on: false };
export const GULLET: [number, number, number] = [24, 166, -214];
const [RX, RY, RZ] = [372, 262, 262];
const CY = 16;
const C30 = Math.cos(Math.PI / 6);
const M = { floor: 0, wall: 1, rib: 2, wood: 3, iron: 4, bile: 5, man: 6, helm: 7, face: 8, bone: 9, gul: 10 } as const;

/** How high his belly's floor lies there. */
export const ground = (x: number, z: number): number => {
  // folds of his belly's floor, higher toward the walls; hummocks that stay dry the longest
  const e = Math.hypot(x / RX, z / RZ);
  let h = (vn(x * 0.022, 1, z * 0.03) - 0.5) * 22 + (vn(x * 0.06, 2, z * 0.08) - 0.5) * 8 + 62 * Math.max(0, e - 0.62) ** 1.3;
  if (!EMPTY.on) for (const [a, b, r, q] of ISLES) h += q * sm(r, r * 0.42, Math.hypot(x - a, (z - b) * 1.15));
  return h;
};
export function paintInside(room: Room, W: number, H: number, ax: number, ay: number): Pic & { lit: Float32Array; data: Uint8Array; mat: Uint8Array } {
  const t = room.t ?? 0;
  const pic = { w: W, h: H, ax, ay, d: new Uint8ClampedArray(W * H * 4), z: new Float32Array(W * H).fill(-1e9), lit: new Float32Array(W * H), data: new Uint8Array(W * H * 2), mat: new Uint8Array(W * H) };
  const cap = (x: number, y: number, z: number, a: readonly number[], b: readonly number[], r: number): number => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const k = cl(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz));
    return Math.hypot(x - a[0] - ux * k, y - a[1] - uy * k, z - a[2] - uz * k) - r;
  };
  const box = (x: number, y: number, z: number, hx: number, hy: number, hz: number): number => {
    const a = Math.abs(x) - hx, b = Math.abs(y) - hy, c = Math.abs(z) - hz;
    return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0);
  };
  const RIBS = [-3.02, -2.72, -2.28, -1.86, -1.27, -0.87, -0.43, -0.11];
  // planks, a cart, a mast, shields, spears: what would not dissolve
  const planks: { c: number[]; a: number; l: number; w: number }[] = [];
  for (let i = 0; i < 9; i++) planks.push({ c: [-138 + (h3(i, 1, 5) - 0.5) * 60 + i * 3, 0, 4 + i * 9], a: 0.12 + (h3(i, 2, 5) - 0.5) * 0.35, l: 34 + h3(i, 3, 5) * 26, w: 4.2 });
  for (let i = 0; i < 6; i++) planks.push({ c: [66 + i * 14, 0, 98 - i * 7], a: -0.5 + (h3(i, 4, 5) - 0.5) * 0.4, l: 26 + h3(i, 5, 5) * 20, w: 4 });
  if (EMPTY.on) planks.length = 0;
  for (const p of planks) p.c[1] = ground(p.c[0], p.c[2]) + 3.5;
  const sticks: { a: number[]; b: number[]; r: number; m: number }[] = [
    { a: [-318, 26, -62], b: [-206, 176, -146], r: 7, m: M.wood }, { a: [-296, 116, -92], b: [-204, 100, -120], r: 3.4, m: M.wood },
    { a: [276, 30, -92], b: [222, 158, -160], r: 5, m: M.wood }, { a: [310, 30, -40], b: [316, 122, -80], r: 3, m: M.wood },
  ];
  for (let i = 0; i < 9; i++) { const x = (i < 5 ? -196 : 40) + i * 20 + h3(i, 7, 5) * 14, z = -150 + h3(i, 8, 5) * 30; sticks.push({ a: [x, 18, z], b: [x + (h3(i, 9, 5) - 0.5) * 46, 74 + h3(i, 10, 5) * 44, z - 8], r: 1.9, m: M.wood }); }
  if (EMPTY.on) sticks.length = 0;
  const cart = { c: [122, ground(118, 50) + 21, 44], a: -0.35, roll: 0.24 };
  const shields: { c: number[]; r: number; n: number[] }[] = [
    { c: [-44, 0, 96], r: 14, n: [0.1, 0.95, 0.3] }, { c: [36, 0, 104], r: 12, n: [-0.3, 0.9, 0.3] }, { c: [-216, 0, 42], r: 15, n: [0.4, 0.75, 0.5] }, { c: [-292, 84, -112], r: 17, n: [0.7, 0.1, 0.7] }, { c: [306, 92, -104], r: 16, n: [-0.7, 0.1, 0.7] },
  ];
  if (EMPTY.on) shields.length = 0;
  for (const q of shields) if (q.c[1] === 0) q.c[1] = ground(q.c[0], q.c[2]) + 4;
  const G = GULLET;
  const gr = lerp(10, 40, room.gullet);
  let mat = 0, tag = 0;
  // (a dead man's walk: one foot dragged, the other thrown out before him)
  const leg = (s: number, g: number, X: number, Y: number, Z: number, st?: number): number[] => {
    if (st === undefined) return s < 0 ? [cap(X, Y, Z, [-3, 17, 0], [-4 - g * 2, 8, 3], 2.7), cap(X, Y, Z, [-4 - g * 2, 8, 3], [-4, 0, 0], 2.3)] : [cap(X, Y, Z, [3, 17, 0], [4 + g * 2, 8, 2], 2.7), cap(X, Y, Z, [4 + g * 2, 8, 2], [5, 0, -2], 2.3)];
    const p = st * Math.PI * 2 + (s > 0 ? Math.PI : 0), f = Math.sin(p) * 9, up = Math.max(0, Math.cos(p)) * (s > 0 ? 6 : 2.5);
    return [cap(X, Y, Z, [s * 3, 17, 0], [s * 4.5, 8.5 + up * 0.7, f * 0.5 + 3.5], 2.8), cap(X, Y, Z, [s * 4.5, 8.5 + up * 0.7, f * 0.5 + 3.5], [s * 4.5, up, f], 2.4)];
  };
  const wallAt = (x: number, y: number, z: number): number => {
    const a = x / RX, b = (y - CY) / RY, c = z / RZ;
    const k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / RX, b / RY, c / RZ);
    return k1 > 1e-9 ? (-k0 * (k0 - 1)) / k1 : 200;
  };
  const D = (x: number, y: number, z: number): number => {
    let d = 1e9;
    if (!room.only) {
    const w0 = wallAt(x, y, z);
    d = w0;
    mat = M.wall;
    if (w0 < 26) {
      const an = Math.atan2(z / RZ, x / RX);
      // (his skin hangs in long folds between the ribs)
      d -= Math.abs(vn(an * 7, y * 0.012, 3) - 0.5) * 9 + vn(an * 16, y * 0.03, 4) * 3;
    }
    if (w0 < 60) {
      const an = Math.atan2(z / RZ, x / RX);
      for (let i = 0; i < RIBS.length; i++) {
        let da = an - RIBS[i] - 0.05 * Math.sin(y * 0.018 + i);
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) > 0.25) continue;
        const rho = Math.hypot(x, z);
        const r = lerp(15, 6, cl((y - 10) / 230)) * (0.9 + 0.3 * vn(y * 0.05, i, 1)) - 9 * sm(196, 232, y);
        const e = (Math.hypot(da * rho, w0 - 7) - r) * 0.9;
        if (e < d) { d = e; mat = M.rib; tag = i; }
      }
    }
    // THE GULLET, high in the back of him: a ring of lips, drawn together
    {
      const vx = x - G[0], vy = y - G[1], vz = z - G[2];
      const rr = Math.hypot(vx, vy * 1.05, vz);
      if (rr < 110) {
        // (its way faces down and to the camera)
        const ny = -0.3, nz = 0.954;
        const al = vy * ny + vz * nz;
        const px = vx, py = vy - ny * al, pz = vz - nz * al;
        const q = Math.hypot(px, py, pz);
        const ang = Math.atan2(px, py * 0.95 + pz * 0.3);
        const lips = 7 + 3.4 * Math.sin(ang * 11 + vn(ang * 2, 1, 1) * 4);
        const ring = Math.hypot(q - gr - 14, al - 6) - lips - 8;
        const outer = Math.hypot(q - gr - 38, al - 0) - 13;
        const e = Math.min(ring, outer) * 0.75;
        if (e < d) { d = e; mat = M.gul; }
        // (a ring of teeth, leaning in: what goes down does not come up)
        if (q < gr + 26 && Math.abs(al - 8) < 24) {
          const n = 13, a1 = (Math.round((ang / (Math.PI * 2)) * n) / n) * Math.PI * 2;
          const off = Math.sin(ang - a1) * q, L = 15 + 9 * h3(Math.round((ang / (Math.PI * 2)) * n + 40) % n, 3, 3);
          const h1 = cl((gr + 9 - q) / L);
          const e = (Math.hypot(off, al - 14 - h1 * 6) - 4.2 * (1 - h1)) * 0.7;
          if (q < gr + 12 && q > gr + 9 - L && e < d) { d = e; mat = M.bone; }
        }
        const hole = Math.max(q - gr, -al - 60);
        if (q < gr + 4 && al < 14 && d < 4 && hole < 0) { d = Math.max(d, 3); }
      }
    }
    const g = (y - ground(x, z)) * 0.72;
    if (g < d) { d = g; mat = M.floor; }
    if (y < 260) {
      for (const p of planks) {
        const dx = x - p.c[0], dz = z - p.c[2];
        if (Math.abs(dx) > 62 || Math.abs(dz) > 40) continue;
        const ca = Math.cos(p.a), sa = Math.sin(p.a);
        const e = box(dx * ca + dz * sa, y - p.c[1] - Math.sin(dx * 0.05) * 1.2, -dx * sa + dz * ca, p.l * (0.85 + 0.15 * vn(z * 0.6, 1, p.l)), 1.6, p.w);
        if (e < d) { d = e; mat = M.wood; tag = 1; }
      }
      for (const o of sticks) { const e = cap(x, y, z, o.a, o.b, o.r); if (e < d) { d = e; mat = o.m; tag = 2; } }
      const cx = x - cart.c[0], cy = y - cart.c[1], cz = z - cart.c[2];
      if (!EMPTY.on && Math.hypot(cx, cy, cz) - 70 < d) {
        const ca = Math.cos(cart.a), sa = Math.sin(cart.a), cr = Math.cos(cart.roll), sr = Math.sin(cart.roll);
        const X0 = cx * ca + cz * sa, Z = -cx * sa + cz * ca;
        const X = X0 * cr + cy * sr, Y = -X0 * sr + cy * cr;
        let e = box(X, Y, Z, 38, 1.8, 19);
        for (const q of [-1, 1]) {
          e = Math.min(e, box(X, Y - 7, Z - q * 19, 38, 2.2, 1.2), box(X, Y - 13, Z - q * 19, 34, 1.6, 1.2), box(X - q * 36, Y - 7, Z, 1.4, 8, 19));
          for (const u of [-24, 0, 24]) e = Math.min(e, box(X - u, Y - 7, Z - q * 19, 1.6, 8, 1.8));
          const rr = Math.hypot(X + 14, Y + 3);
          const wh = Math.hypot(rr - 18, Z - q * 25) - 2.4;
          const an = Math.atan2(Y + 3, X + 14);
          const sp = Math.max(Math.abs(Math.sin(an * 4)) * rr / 4 - 1.1, rr - 18, Math.abs(Z - q * 25) - 1.2);
          e = Math.min(e, wh, sp);
          e = Math.min(e, cap(X, Y, Z, [38, 0, q * 10], [84, -12, q * 8], 1.9));
        }
        if (e * 0.9 < d) { d = e * 0.9; mat = M.wood; tag = 3; }
      }
      for (const q of shields) {
        const dx = x - q.c[0], dy = y - q.c[1], dz = z - q.c[2];
        const u = dx * q.n[0] + dy * q.n[1] + dz * q.n[2];
        const r = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - u * u));
        const e = Math.min(Math.max(r - q.r, Math.abs(u + r * r * 0.012) - 1.7) * 0.8, Math.hypot(r, u - 1) - 4.2);
        if (e < d) { d = e; mat = M.iron; tag = r > q.r - 2.8 || r < 5 ? 1 : 0; }
      }
    }
    }
    // THE DROWNED who wake
    for (const m of room.men) {
      const k = m.k ?? 1.12;
      const dx = x - m.c[0], dy = y - m.c[1], dz = z - m.c[2];
      if (Math.hypot(dx, dy - 20 * k, dz) - 34 * k > d) continue;
      const cf = Math.cos(m.face), sf = Math.sin(m.face), tl = m.tilt ?? 0;
      let X = (dx * cf - dz * sf) / k;
      const Z0 = (dx * sf + dz * cf) / k;
      const Y0 = dy / k;
      const Y = Y0, Z = Z0 - Math.max(0, Y0 - 14) * (0.35 + tl * 0.2);
      X -= Math.max(0, Y0 - 12) * tl * 0.5;
      const g1 = h3(m.seed, 1, 7), g2 = h3(m.seed, 2, 7);
      const [a1, a2] = m.arms ?? [g1, g2];
      let e = Math.min(cap(X, Y, Z, [0, 19, 0], [0, 28, 0], 5.6), ...leg(-1, g1, X, Y, Z, m.stride), ...leg(1, g2, X, Y, Z, m.stride));
      e = Math.min(e, cap(X, Y, Z, [-6.5, 29, 0], [-11, 24 + a1 * 10, 5], 2.3), cap(X, Y, Z, [-11, 24 + a1 * 10, 5], [-9, 20 + a1 * 24, 15], 1.9));
      e = Math.min(e, cap(X, Y, Z, [6.5, 29, 0], [11, 23 + a2 * 9, 5], 2.3), cap(X, Y, Z, [11, 23 + a2 * 9, 5], [9, 18 + a2 * 22, 16], 1.9));
      // (a rusted sword in some hands)
      let part: number = M.man;
      if (m.seed % 3 !== 0) { const s = cap(X, Y, Z, [9, 18 + a2 * 22, 16], [13, 36 + a2 * 20, 27], 1.1); if (s < e) { e = s; part = M.helm; } }
      // (what is left of his coat about his hips, a strap across him)
      if (part === M.man && Math.abs(X) < 7) { if (Y > 11 && Y < 18.5) part = M.wood; else if (Math.abs(X * 0.9 + Y - 24) < 1.2) part = M.helm; }
      const hd = Math.max(Math.hypot(X, (Y - 37) * 0.86, Z - 3) - 4.8, -99);
      if (hd < e) { e = hd; part = M.face; }
      const hl = Math.min(Math.max(Math.hypot(X, Y - 39, Z - 2) - 6, 38 - Y), cap(X, Y, Z, [-6.5, 38.6, 3], [6.5, 38.6, 3], 1.1));
      if (hl < e) { e = hl; part = M.helm; }
      if (e * k < d) { d = e * k; mat = part; tag = m.seed; }
    }
    if (room.only) return d * 0.5;
    if (room.bare) return d * 0.86;
    const B = room.bile + 0.7 * Math.sin(x * 0.06 + t * 2) * Math.cos(z * 0.07 - t);
    if (y - B < d) { d = y - B; mat = M.bile; }
    return d * 0.86;
  };
  const RYY = -0.5, RZZ = -C30, START = 400;
  const day = room.only ? 0.35 : room.day ?? 1;
  let shut = 0;
  /** What one sees through his skin: the fen's gold from below, his tentacles and the obelisks, blurred. */
  const beyond = (x: number, y: number, z: number): number => {
    const an = Math.atan2(z / RZ, x / RX);
    const u = an * 190, v = y;
    let b = 0.92 * Math.exp(-(((v - 34) / 110) ** 2)) + 0.3 * Math.exp(-(((v - 150) / 130) ** 2));
    b += 0.34 * (vn(u * 0.016, v * 0.02, t * 0.2) - 0.5) + 0.18 * Math.max(0, 1 - Math.abs(vn(u * 0.022 + 5, v * 0.045, t * 0.3) - 0.5) * 7) * Math.exp(-v / 130);
    // the obelisks: tall, straight, a burning seam up them
    shut = 0;
    for (const [o, h] of [[-392, 212], [-207, 226]]) { const e = Math.abs(u - o) - lerp(17, 10, v / h); const k1 = sm(5, -5, e) * sm(h + 8, h - 8, v); shut = Math.max(shut, k1); b *= 1 - 0.7 * k1; }
    // his own tentacles, thick as houses
    for (let i = 0; i < 3; i++) {
      const c = [-478, -330, -128][i] + [22, 40, 22][i] * Math.sin(v * 0.03 + i * 2 + t * 0.6) + v * [0.12, 0.3, -0.1][i];
      const w = lerp([26, 30, 24][i], 8, cl(v / 230));
      const k1 = sm(7, -7, Math.abs(u - c) - w); shut = Math.max(shut, k1 * 0.9); b *= 1 - 0.66 * k1;
    }
    return b * day;
  };
  const seam = (x: number, y: number, z: number): number => {
    const u = Math.atan2(z / RZ, x / RX) * 190;
    let s = 0;
    for (const [o, h] of [[-392, 212], [-207, 226]]) if (y > 40 && y < h - 20) s = Math.max(s, sm(6, 1, Math.abs(u - o - 2 * Math.sin(y * 0.05))));
    return s;
  };
  const LD = [-0.32, 0.55, 0.77];
  for (let k = 0; k < H; k++) for (let i = 0; i < W; i++) {
    const ox = i + 0.5 - ax, S = -(k + 0.5 - ay);
    const oy = S * C30 + START * 0.5, oz = -S * 0.5 + START * C30;
    // (his front is cut away: the look begins inside him)
    const [a0, b0, c0] = [ox / RX, (oy - CY) / RY, oz / RZ], [b1, c1] = [RYY / RY, RZZ / RZ];
    const A = b1 * b1 + c1 * c1, B = b0 * b1 + c0 * c1, C = a0 * a0 + b0 * b0 + c0 * c0 - 1;
    const q = B * B - A * C;
    const o = k * W + i;
    if (q <= 0 && !room.only) {
      // THE CUT: his flesh, thick, dark outward
      const out = Math.sqrt(Math.max(0, C - (B * B) / A));
      const f = out * 6 + (vn(i * 0.05, k * 0.05, 1) - 0.5) * 0.5 + (vn(i * 0.15, k * 0.15, 2) - 0.5) * 0.25;
      const c = f < 0.5 ? FLESH[4] : f < 0.95 ? FLESH[3] : f < 1.6 ? FLESH[2] : f < 2.6 ? FLESH[1] : FLESH[0];
      pic.d.set([c[0], c[1], c[2], 255], o * 4);
      pic.z[o] = -1e8;
      pic.data[o * 2 + 1] = 255;
      continue;
    }
    let s = room.only ? 0 : (-B - Math.sqrt(q)) / A + 14;
    if (!room.only) {
      // (where the cut goes through his floor: skin, fat, dark meat; the bile stands in it as behind glass)
      const y0 = oy + RYY * s, z0 = oz + RZZ * s, g0 = ground(ox, z0);
      if (y0 < g0 || (!room.bare && y0 < room.bile)) {
        const dn = Math.max(g0, room.bare ? -99 : room.bile) - y0;
        pic.data[o * 2 + 1] = 255;
        const wet = y0 > g0;
        const f = (room.bare ? g0 - y0 : dn) + (vn(i * 0.08, k * 0.08, 4) - 0.5) * 7;
        const c = wet ? SICK[dn < 1.5 ? 5 : f < 7 ? 3 : 2] : dn < 1.6 ? FLESH[5] : f < 6 ? FLESH[3] : f < 13 ? FLESH[4] : f < 22 ? FLESH[2] : f < 44 ? FLESH[1] : FLESH[0];
        pic.d.set([c[0], c[1], c[2], 255], o * 4);
        pic.z[o] = -1e8;
        continue;
      }
    }
    let hit = false;
    for (let n = 0; n < (room.only ? 280 : 130); n++) {
      const d = D(ox, oy + RYY * s, oz + RZZ * s);
      if (d < 0.3) { hit = true; break; }
      s += Math.max(0.4, d);
      if (s > 1000) break;
    }
    if (room.only && (!hit || (room.men[0]?.cut && oy + RYY * s < 0))) continue;
    const x = ox, y = oy + RYY * s, z = oz + RZZ * s;
    D(x, y, z);
    const m = hit ? mat : M.wall, tg = tag;
    const E = 1;
    let nx = D(x + E, y, z) - D(x - E, y, z), ny = D(x, y + E, z) - D(x, y - E, z), nz = D(x, y, z + E) - D(x, y, z - E);
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const dith = ((i ^ k) & 1 ? 0.5 : -0.5) * 0.03;
    let occ = 0;
    for (const r of [6, 15]) occ += cl(1 - D(x + nx * r, y + ny * r, z + nz * r) / (r * 0.86)) * 0.5;
    // LIT THROUGH THE SKIN: from the wall behind and from both sides; the bile from below
    const back = Math.max(0, -nz * 0.7 + ny * 0.25 + 0.25), side = Math.abs(nx) * 0.5;
    const lit = Math.max(0, nx * LD[0] + ny * LD[1] + nz * LD[2]);
    let v = 0.1 + (back * 0.42 + side * 0.4) * day + lit * 0.34 - occ * 0.45 + dith;
    const green = room.bare ? 0 : Math.exp(-Math.max(0, y - room.bile) / 26) * cl(0.55 - ny * 0.5) * sm(-6, 26, room.bile);
    const tone = (w: number): number => (w > 0.92 ? 6 : w > 0.72 ? 5 : w > 0.52 ? 4 : w > 0.34 ? 3 : w > 0.18 ? 2 : w > 0.04 ? 1 : 0);
    const spec = Math.max(0, ny * 0.86 + nz * 0.5) ** 26;
    let c: RGB;
    pic.mat[o] = m === M.wood && tg === 3 ? 99 : m;
    if (room.bare) pic.data[o * 2] = y < 44 ? cl((y + 20) * 3, 0, 191) : cl(192 + (y - 44) / 3.4, 192, 255);
    if (m === M.wall) {
      const b = beyond(x, y, z);
      const vein = Math.abs(vn(x * 0.03 + 3, y * 0.026, z * 0.03) - 0.5), v2 = Math.abs(vn(x * 0.075, y * 0.06, z * 0.075 + 7) - 0.5);
      const fold = nz * 0.12;
      const w = b * 0.92 + fold - occ * 0.3 + dith;
      const R = y > 120 && b < 0.5 ? OUT : GLOW;
      c = mix(R[tone(w)], FLESH[Math.max(1, tone(w * 0.8))], 0.34);
      if (shut > 0.2) c = mix(c, OUT[b > 0.3 ? 2 : 1], Math.round(shut * 4) / 4 * 0.72);
      const gq = Math.hypot(x - G[0], (y - G[1]) * 1.05, z - G[2]);
      if (gq < gr + 26) { c = FLESH[gq > gr + 14 ? 1 : 0]; }
      const sk = gq < gr + 26 ? 0 : seam(x, y, z);
      if (sk > 0.3) c = mix(c, hex('#ff5a7a'), 0.4 * sk);
      if (vein < 0.018) c = mix(c, FLESH[2], 0.72); else if (vein < 0.03) c = mix(c, FLESH[4], 0.4); else if (v2 < 0.016) c = mix(c, FLESH[3], 0.55);
      pic.lit[o] = b;
      if (room.bare) {
        // (what of the fen shines through there the shader says; here only his skin's own folds and veins)
        const k0 = cl((fold - occ * 0.3 + 0.5) * 59, 0, 59);
        pic.data[o * 2 + 1] = gq < gr + 26 ? 0 : 1 + Math.round(k0) + 60 * (vein < 0.018 ? 1 : vein < 0.03 ? 2 : v2 < 0.016 ? 3 : 0);
      }
    } else if (m === M.bile) {
      // THE BILE: its own light, scum, bubbles; a bright rim where it eats
      const dep = room.bile - ground(x, z);
      const n1 = vn(x * 0.045 + t * 0.4, z * 0.09, t * 0.5), n2 = Math.abs(vn(x * 0.07, z * 0.13 + t * 0.3, 5) - 0.5);
      let w = 0.36 + n1 * 0.32 + (n2 < 0.02 ? 0.2 : 0);
      if (dep < 1.8) w = 0.8; else if (dep < 5.5) w -= 0.2; else w -= 0.06;
      c = SICK[tone(w + dith)];
      const cell = [Math.floor(x / 15), Math.floor(z / 22)];
      const bx = (cell[0] + 0.2 + 0.6 * h3(cell[0], cell[1], 11)) * 15, bz = (cell[1] + 0.2 + 0.6 * h3(cell[0], cell[1], 12)) * 22;
      const br = 2 + 4 * h3(cell[0], cell[1], 13);
      const bd = Math.hypot(x - bx, (z - bz) * 0.6);
      if (h3(cell[0], cell[1], 14) > 0.76 && bd < br) c = bd > br - 1.1 ? SICK[5] : x < bx && z < bz ? SICK[6] : SICK[3];
      occ = 0;
    } else {
      let R: readonly RGB[] = FLESH;
      let wet = 0.7;
      if (m === M.floor) {
        const f = vn(x * 0.04, 3, z * 0.055);
        v += (Math.abs(vn(x * 0.07, 1, z * 0.1) - 0.5) * 2 - 0.4) * 0.3 + (f - 0.5) * 0.2;
        if (Math.abs(vn(x * 0.035, 5, z * 0.05) - 0.5) < 0.016) v -= 0.2;
        // (what lay in it: bones, small)
        if (vn(x * 0.16, 9, z * 0.2) > 0.955) { R = BONE; v += 0.12; }
        wet = 1;
      } else if (m === M.rib) { R = BONE; v += 0.02 + (vn(y * 0.03, tg, 2) - 0.5) * 0.34; if (vn(x * 0.09, y * 0.022, z * 0.09) > 0.72) { R = FLESH; v += 0.04; } wet = 0.5; }
      else if (m === M.wood) { R = WOOD; v += 0.06 + (h3(Math.floor(x * 0.3), Math.floor(z * 0.25), 3) - 0.5) * 0.16; wet = 0.15; }
      else if (m === M.iron) { R = tg ? IRON : WOOD; v += 0.1 + (vn(x * 0.3, y * 0.3, z * 0.3) - 0.5) * 0.3; wet = 0.5; }
      else if (m === M.man) { R = DEAD; v += (room.only ? 0.07 - Math.max(0, -nz) * 0.16 : 0.2) + (vn(x * 0.3, y * 0.2, z * 0.3) - 0.5) * 0.25; wet = 0.3; }
      else if (m === M.face) { R = DEAD; v += 0.34; wet = 0.2; }
      else if (m === M.helm) { R = IRON; v += 0.16 + (vn(x * 0.4, y * 0.4, z * 0.4) - 0.5) * 0.3; wet = 0.6; }
      else if (m === M.bone) { R = BONE; v += 0.3; } else if (m === M.gul) { v += 0.02 + room.gullet * 0.1; wet = 1; }
      c = R[tone(v)];
      if (room.only && (m === M.man || m === M.helm || m === M.face) && nx * -0.7 + ny * 0.62 + nz * 0.2 > 0.8) c = mix(c, hex('#dcefa8'), 0.5);
      if (green > 0.16) c = mix(c, SICK[green > 0.5 ? 4 : 3], Math.round(cl(green * 0.75) * 5) / 5);
      if (spec > 0.72 && wet > 0.4 && occ < 0.4 && vn(x * 0.2, y * 0.2, z * 0.2) > 0.52) c = mix(c, hex('#f0dcb4'), 0.6 * wet);
    }
    pic.d.set([c[0], c[1], c[2], 255], o * 4);
    pic.z[o] = -s;
  }
  // a dark line where one thing ends before another
  const src = new Uint8ClampedArray(pic.d);
  for (let k = 1; k < H - 1; k++) for (let i = 1; i < W - 1; i++) {
    const o = k * W + i;
    if (pic.z[o] < -1e7) continue;
    for (const n of [o - 1, o + 1, o - W, o + W]) if (pic.z[n] > -1e7 && pic.z[n] - pic.z[o] > 11) { for (let e = 0; e < 3; e++) pic.d[o * 4 + e] = src[o * 4 + e] * 0.4; break; }
  }
  // their eyes burn: two gold dots under each helmet
  for (const m of room.men) {
    const k = m.k ?? 1.12;
    for (const e of [-2.2, 2.2]) {
      const cf = Math.cos(m.face), sf = Math.sin(m.face), tl = m.tilt ?? 0;
      const Y = 36.4, X1 = e + (Y - 12) * tl * 0.5, Z1 = 8.2 + (Y - 14) * (0.35 + tl * 0.2);
      const wx = m.c[0] + (X1 * cf + Z1 * sf) * k, wy = m.c[1] + Y * k, wz = m.c[2] + (-X1 * sf + Z1 * cf) * k;
      const sx = Math.round(ax + wx), sy = Math.round(ay + wz * 0.5 - wy * C30);
      const o = sy * W + sx;
      if (sx < 1 || sy < 1 || sx >= W - 1 || sy >= H - 1) continue;
      if (Math.abs(-pic.z[o] - (START - (wy * 0.5 + wz * C30))) > 8) continue;
      pic.d.set([255, 214, 90, 255], o * 4);
    }
  }
  return pic;
}
