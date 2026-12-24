// WHAT LIES DROWNED under the Sunken Fen (fen_anew.ts; seen only where the light that swims is: solid_place.gd SEA): a village's worth of it, on a
// bed that closes on itself every 48 tiles each way. Baked as one picture of 3072 by 768 dots (the next row down is the same, half its width on).
// Nine tones only: which colours they are is a matter of how far off the light is (fen_anew.ts LIT). Large shapes, then calm silt.
import { box, h2, noise, oct } from './solid/shapes';
import { K, ZPX } from './solid/world';

export const P = 48, DW = 3072, DH = 768;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const wrap = (v: number): number => v - Math.floor(v / P) * P, about = (v: number, a: number): number => wrap(v - a + P / 2) - P / 2;
type Thing = { x: number; y: number; r: number; f: (a: number, b: number, z: number) => number; v: number };
const T: Thing[] = [];
const turn = (t: number, f: Thing['f']): Thing['f'] => { const c = Math.cos(t), s = Math.sin(t); return (a, b, z) => f(a * c + b * s, -a * s + b * c, z); };
const rep = (u: number, p: number): number => (u / p - Math.floor(u / p) - 0.5) * p;
/** A house: its walls to the eaves, a roof with courses of slate, a hole in it, a chimney. */
const house = (x: number, y: number, t: number, l: number, w: number, s: number): void => { T.push({ x, y, r: l + w * 0.5 + 0.7, v: 0.5, f: turn(t, (a, b, z) => {
  const hi = 1.5 + w * 0.62, sl = (z - hi) * 0.78 + ab(b) * 0.62, hole = noise(a * 0.8 + s, z * 1.6 + (b > 0 ? 9 : 0), 3) > 0.7 ? 1 : 0;
  const roof = mx(ab(sl) - 0.09 - 0.03 * (rep(z, 0.34) / 0.34 + 0.5), ab(a) - l - 0.2, 1.2 - z, hole ? 0.06 : -1), raft = mx(ab(sl + 0.14) - 0.07, ab(rep(a, 0.8)) - 0.07, ab(a) - l, 1.2 - z);
  return mn(mx(ab(a) - l, ab(b) - w, z - 1.5, -mx(ab(a) - l + 0.25, ab(b) - w + 0.25)), mx(ab(ab(a) - l + 0.1) - 0.12, sl + 0.05, 1.3 - z), roof, raft, box(a, b, z, l * 0.55, w * 0.3, 1.9, 0.3, 0.3, hi * 0.5 + 0.15)) * 0.75;
}) }); };
house(8, 9, 0.12, 2.7, 1.7, 1); house(17.5, 6.5, 1.5, 2.2, 1.5, 2); house(40, 14, 1.72, 3.0, 1.8, 3); house(30, 30, 0.3, 2.5, 1.7, 4); house(11, 35, 1.35, 2.8, 1.6, 5); house(42, 40, 0.05, 2.2, 1.5, 6);
// (a bell as large as a man, on its side, half in the silt)
T.push({ x: 24, y: 17.5, r: 2.2, v: 1.2, f: (a, b, z0) => { const z = z0 - 0.55, u = a * 0.94 + z * 0.34, w = -a * 0.34 + z * 0.94, q = hy(b, w), r = 0.62 + 0.5 * mx(0, (u + 0.2) / 1.2) ** 2; return mn(mx(ab(q - r) - 0.09, ab(u) - 1.0), mx(q - r, ab(u + 0.95) - 0.12), mx(ab(q - r - 0.08) - 0.07, ab(u - 0.86) - 0.07), mx(hy(b, w) - 0.22, ab(u + 1.2) - 0.22)) * 0.75; } });
// (a cart; a boat; a well; a field gate in its fence; a street of great flags between the houses)
T.push({ x: 33, y: 8, r: 2.6, v: 0.8, f: turn(0.7, (a, b, z) => { const wh = (o: number): number => { const q = hy(a, z - 0.55), n = Math.atan2(z - 0.55, a) / 0.7854; return mx(ab(b - o) - 0.06, mn(ab(q - 0.55) - 0.07, mx(ab(n - Math.round(n)) * q * 0.78 - 0.05, q - 0.55))); }; return mn(mx(ab(a) - 1.2, ab(b) - 0.62, ab(z - 0.72) - 0.07, 0.03 - ab(rep(b, 0.3))), mx(ab(a) - 1.2, ab(ab(b) - 0.62) - 0.05, ab(z - 1.0) - 0.22), mx(ab(ab(b) - 0.4) - 0.05, ab(a - 1.9) - 0.75, ab(z - 0.5 + (a - 1.2) * 0.35) - 0.06), wh(0.75), wh(-0.75)) * 0.8; }) });
T.push({ x: 4, y: 24, r: 2.4, v: 0.7, f: turn(2.2, (a, b, z) => { const k = mx(0.03, 1 - (a / 2) ** 2), w = 0.75 * Math.sqrt(k); return mx(mx(ab(b) - w, ab(a) - 2, z - 0.6), -mx(ab(b) - w + 0.12, ab(a) - 1.8, 0.1 - z), -mx(ab(ab(rep(a, 0.8)) - 0.4) + 0.0 - 9, 0)) * 0.8; }) });
T.push({ x: 21, y: 27, r: 1.6, v: 0.9, f: (a, b, z) => mn(mx(oct(a, b, 0.95), z - 0.75, 0.6 - oct(a, b, 0)), mx(oct(a, b, 1.08), ab(z - 0.75) - 0.09, 0.58 - oct(a, b, 0))) * 0.85 });
T.push({ x: 25, y: 42, r: 8, v: 0.9, f: turn(0.35, (a, b, z) => { const gate = mx(ab(a) - 1.1, ab(b) - 0.06, mn(ab(rep(z, 0.36)) - 0.07, ab(ab(a) - 1.02) - 0.08, ab(z - 0.6 - a * 0.45) - 0.07), ab(z - 0.72) - 0.6), post = mx(mn(ab(ab(a) - 1.3), ab(rep(a - 1.3, 1.7))) - 0.13, ab(b) - 0.13, z - 1.4, ab(a) - 7.2), rail = mx(ab(b) - 0.05, mn(ab(z - 0.5), ab(z - 1.0)) - 0.08, 1.3 - ab(a), ab(a) - 7, noise(a * 0.7, 2, 6) > 0.68 ? 0.05 : -1); return mn(gate, post, rail) * 0.85; }) });
for (let i = 0; i < 9; i++) { const x = h2(i, 1) * P, y = h2(i, 2) * P; if (T.every((q) => hy(about(x, q.x), about(y, q.y)) > q.r * 0.8 + 1.4)) T.push({ x, y, r: 1.3, v: 0.4, f: turn(i, (a, b, z) => (mx(ab(a) + ab(b) * 0.4 - 0.9, ab(b) + ab(a) * 0.3 - 0.75, z - 0.55 + a * 0.3) * 0.75)) }); }
// (weed: long ribbons that lie all one way)
for (let i = 0; i < 26; i++) { const x = h2(i, 5) * P, y = h2(i, 6) * P; if (T.slice(0, 16).every((q) => hy(about(x, q.x), about(y, q.y)) > q.r + 0.6)) T.push({ x, y, r: 1.9, v: -0.4, f: (a, b, z) => { let d = 1; for (let n = 0; n < 7; n++) { const t = mx(0, a + 0.7), w = b - (h2(n, i, 7) - 0.5) * 1.3 - Math.sin(t * 3 + n) * 0.13; d = mn(d, mx(ab(w) - 0.075 * (1 - t / 2.6), ab(z - 0.12 - 0.5 * Math.sin(mn(1.6, t * 1.3))) - 0.05, -0.7 - a, a - 0.5 - h2(n, i, 8))); } return d * 0.6; } }); }

const G: Thing[][] = Array.from({ length: P * P }, () => []);
for (const t of T) for (let j = Math.floor(t.y - t.r - 1); j <= t.y + t.r + 1; j++) for (let i = Math.floor(t.x - t.r - 1); i <= t.x + t.r + 1; i++) G[wrap(j) * P + wrap(i)].push(t);
let hit: Thing | null = null;
const bed = (x: number, y: number): number => 0.35 * Math.sin((x / P) * 6.2832 * 2 + 1) * Math.sin((y / P) * 6.2832 * 2) + 0.18;
function near(x: number, y: number, z: number): number {
  x = wrap(x); y = wrap(y);
  let d = (z - bed(x, y)) * 0.9; hit = null;
  for (const t of G[Math.floor(y) * P + Math.floor(x)]) { const e = t.f(about(x, t.x), about(y, t.y), z); if (e < d) (d = e, hit = t); }
  return mn(0.8, d);
}
const TOPZ = 3.4;
export function dot(sx: number, sy: number): number {
  const s = (sy + 0.5 + ZPX * TOPZ) / 16, d = (sx + 0.5) / 32, X = (s + d) / 2, Y = (s - d) / 2, n = Math.sqrt(2 * K * K + 1), dx = -K / n, dz = -1 / n;
  const run = (x: number, y: number, z: number, a: number, b: number, c: number, far: number): number => { let t = 0; for (let i = 0; i < 150 && t < far; i++) { const e = near(x + a * t, y + b * t, z + c * t); if (e < 0.006) return t; t += mx(0.008, e * 0.9); } return -1; };
  const t = run(X, Y, TOPZ, dx, dx, dz, 9 * n), x = X + dx * t, y = Y + dx * t, z = TOPZ + dz * t;
  near(x, y, z); const h = hit, e = 0.02;
  let nx = near(x + e, y, z) - near(x - e, y, z), ny = near(x, y + e, z) - near(x, y - e, z), nz = near(x, y, z + e) - near(x, y, z - e); const l = hy(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  const ao = mn(1, 0.35 + 0.65 * (near(x + nx * 0.3, y + ny * 0.3, z + nz * 0.3) / 0.3)), lx = -0.68, ly = 0.27, lz = 0.68, f = nx * lx + ny * ly + nz * lz;
  const lit = f > 0.05 && run(x + nx * 0.05, y + ny * 0.05, z + nz * 0.05, lx, ly, lz, 6) < 0;
  let v: number;
  const wx = wrap(x), wy = wrap(y);
  if (h) v = h.v + 1.2 + (lit ? 2.6 * Math.sqrt(f) + 1.2 : 0) + nz * 0.5 + z * 0.4;
  else {
    // (silt, in long low waves; the street's flags under it)
    const w = mn(ab(about(wy, 21.5) + Math.sin(wx * 0.2618) * 1.5), ab(about(wx, 23) + Math.sin(wy * 0.2618) * 1.2));
    const q = noise(wx * 0.5, wy * 0.5, 9); // (its seam falls on the period's own edge, under silt)
    v = 2.4 + (lit ? 1.1 : -0.6) + (Math.sin((wx + wy) * 2.356 + q * 5) > 0.72 ? 0.5 : 0);
    if (w < 1.5 && q < 0.62) { const c = Math.floor(wx / 1.2 + 0.5 * (Math.floor(wy / 0.96) & 1)), g = mn(ab(rep(wx + 0.6 * (Math.floor(wy / 0.96) & 1), 1.2)), 9), gg = ab(rep(wy, 0.96)); v = g > 0.54 || gg > 0.43 ? 1.2 : v + 0.3 + h2(c, Math.floor(wy / 0.96)) * 0.5; }
  }
  return 1 + Math.round(mx(0, mn(8, v * ao)));
}
/** The net the light throws through moving water: bright threads between cells, 512 dots each way, closing on itself. */
export function net(px: number, py: number): number {
  const N = 6, x = (px / 512) * N, y = (py / 512) * N, i = Math.floor(x), j = Math.floor(y);
  let a = 9, b = 9;
  for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = ((i + p) % N + N) % N, d = ((j + q) % N + N) % N, e = hy(i + p + 0.15 + 0.7 * h2(c, d, 1) - x, j + q + 0.15 + 0.7 * h2(c, d, 2) - y); if (e < a) (b = a, a = e); else if (e < b) b = e; }
  return Math.round(255 * mx(0, 1 - (b - a) * 1.6));
}
