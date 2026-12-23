// WHAT GOES ON BEYOND AND BELOW the king's tomb: a crypt under the crypt. Two pictures laid end to end (24 tiles each way), sliding
// slowly under the floor: near, arcades with stone kings between them; far, the same smaller and paler, and black water with the moon.
import { AX, AY, MIST, WATER, ZPX, h2, king, noise } from './king_tomb';

const P = 24;
export const PW = 1536, PH = 768;
const K = ZPX / 32;
const LL = Math.hypot(AX, AY, 1), LX = -AX / LL, LY = -AY / LL, LZ = 1 / LL;
const mx = Math.max, mn = Math.min, ab = Math.abs;
let far = false;
export const layDeep = (f: boolean): void => { far = f; };
const m = (v: number, n: number): number => v - Math.floor(v / n) * n;
const oct = (x: number, y: number, r: number): number => mx(ab(x), ab(y), (ab(x) + ab(y)) * 0.7071) - r;

let sea = false;
function near(x0: number, y0: number, z: number): number {
  const x = m(x0, P), y = m(y0, P);
  let d = z; sea = true;
  const put = (e: number): void => { if (e < d) { d = e; sea = false; } };
  // two arcades across, one along; each of two storeys, its top a walk
  const arc = (u: number, w: number, h: number, wide: number, s: number): number => {
    const n = Math.floor(u / 3), g = m(u, 3) - 1.5;
    if (h2(n, s, 1) < 0.25) h = 2.95 + 0.5 * Math.round(h2(Math.floor(u), s, 2) * 2);
    let e = mx(ab(w) - wide, z - h);
    const a1 = mx(ab(g) - 0.98, z > 1.9 ? Math.hypot(g, z - 1.9) - 0.98 : -1), a2 = mx(ab(m(u, 1.5) - 0.75) - 0.45, 3.55 - z, z > 4.5 ? Math.hypot(m(u, 1.5) - 0.75, z - 4.5) - 0.45 : -1);
    e = mx(e, -a1, -a2);
    e = mn(e, mx(ab(w) - wide - 0.12, ab(z - 3.25) - 0.13), mx(ab(ab(g) - 1.5) - 0.26, ab(w) - wide - 0.2, z - mn(h, 2.9)));
    return h > 5 ? mn(e, mx(ab(w) - wide - 0.15, ab(z - h + 0.1) - 0.14)) : e;
  };
  put(arc(x, y - 5, 5.7, 0.75, 1));
  if (far) return d;
  put(arc(y, x - 17, 5.7, 0.75, 2));
  // a stair that goes down into the water, and a causeway
  const st = x - 4;
  if (y > 5 && y < 15) put(mx(ab(st) - 1.15, z - Math.max(0, 5.4 - Math.floor((y - 5) * 2) * 0.32), 5 - y, y - 15) * 0.42);
  // stone kings, tall as houses, on their blocks in the water
  for (const [a, b, s] of [[9.5, 10.5, 5.4], [9.5, 18.5, 5.4], [21.8, 13, 6]]) {
    const u = m(x - a + 12, P) - 12, w = m(y - b + 12, P) - 12;
    if (ab(u) > 2.6 || ab(w) > 2.6) { put(mx(ab(u), ab(w)) - 1.3); continue; }
    put(mx(ab(u) - 1.15, ab(w) - 1.05, z - 0.8));
    put(mx(ab(u) - 0.95, ab(w) - 0.85, z - 1.05));
    const g = s / 1.7;
    put(king(-u / g, w / g, (z - 1.05) / g, 0) * g * 0.85);
  }
  return d;
}
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, tm: number): number {
  let t = 0;
  for (let n = 0; n < 260 && t < tm; n++) { const d = near(x + dx * t, y + dy * t, z + dz * t); if (d < 0.006) return t; t += mx(0.006, mn(1.2, d * 0.62)); }
  return -1;
}
/** Where the moon comes down there: a few great shafts, on the water's own plane. */
const shaft = (x: number, y: number, z: number): boolean => {
  const u = m(x + AX * z, P), v = m(y + AY * z, P);
  for (const [a, b, r] of [[8, 11.5, 4.6], [19.5, 4, 3.6], [15, 20.5, 3.4]]) {
    const p = m(u - a + 12, P) - 12, q = m(v - b + 12, P) - 12;
    if (Math.hypot(p, q) < r * (0.85 + 0.3 * h2(Math.floor((Math.atan2(q, p) + 4) * 2), a | 0)) && ab(m(p + q * 0.3, 1.35) - 0.68) > 0.12) return true;
  }
  return false;
};
export function deepDot(sx: number, sy: number): number {
  // (the far one: the same place half as big, moved over)
  const X = far ? (sx + 0.5) * 2 + 420 : sx + 0.5, Y = far ? (sy + 0.5) * 2 + 260 : sy + 0.5, top = 7.6;
  const s = (Y + ZPX * top) / 16, q = X / 32, x = (s + q) / 2, y = (s - q) / 2, n = Math.sqrt(2 * K * K + 1);
  const dx = -K / n, dy = -K / n, dz = -1 / n, t = march(x, y, top, dx, dy, dz, 15 * n);
  const par = (sx + sy) & 1;
  const put = (mat: number, v: number): number => { const i = Math.floor(v); return 1 + ROWS(mat) + mx(0, mn(8, v - i > 0.4 + 0.2 * par ? i + 1 : i)); };
  if (t < 0) return far ? put(MIST, 1) : 0;
  const px = x + dx * t, py = y + dy * t, pz = top + dz * t;
  near(px, py, pz);
  const water = sea && pz < 0.05;
  let air = 0;
  for (let i = 0; i < 12; i++) { const z = pz + 0.3 + i * 0.5; if (z > 6.4) break; if (shaft(px + K * (z - pz), py + K * (z - pz), z)) air += 0.12; }
  if (water) {
    if (!far) return 0;
    const rip = Math.sin(Y * 0.75 + noise(X * 0.02, Y * 0.1, 2) * 9);
    // (the moon lies in the water, broken by it)
    const mxx = sx - 1010 + (rip > 0.5 ? 7 : 0) + noise(3, sy * 0.35, 4) * 12 - 6, myy = sy - 250, q0 = Math.hypot(mxx, myy);
    const gl = q0 < 44 ? 8 - mx(0, noise(sx * 0.045, sy * 0.045, 9) - 0.45) * 2.6 - (q0 > 38 ? 1 : 0) : mx(0, 1 - ab(mxx) / (46 + ab(myy) * 0.35)) * mx(0, 1 - ab(myy) / 190) * (rip > 0.25 ? 4.2 : 1.1);
    if (q0 < 44 && !(rip > 0.93)) return put(MIST, gl);
    return put(MIST, 1.15 + (rip > 0.9 ? 0.55 : 0) + gl + air + mx(0, 1 - q0 / 300) * 1.2);
  }
  const e = 0.03, nx = near(px + e, py, pz) - near(px - e, py, pz), ny = near(px, py + e, pz) - near(px, py - e, pz), nz = near(px, py, pz + e) - near(px, py, pz - e), nl = Math.hypot(nx, ny, nz) || 1;
  const face = (nx * LX + ny * LY + nz * LZ) / nl;
  const lit = face > 0.03 && shaft(px, py, pz) && march(px + (nx / nl) * 0.06, py + (ny / nl) * 0.06, pz + (nz / nl) * 0.06, LX, LY, LZ, 9) < 0;
  let v = 1.7 + (1.5 * mx(0, nz) + 0.9 * mx(0, ny) - 0.5 * mx(0, nx)) / nl;
  // courses, only just seen
  const c = Math.floor(pz / 0.7), f = ab(ny) > ab(nx) ? px : py;
  if (nz / nl < 0.7 && (m(pz, 0.7) < 0.05 || m(f + h2(c, 3) * 2, 1.7) < 0.05)) v -= 0.7;
  if (lit) v += 2.4 + 1.8 * face;
  // the mist lies thicker the deeper it goes
  const k = mn(1, mx(0, 1 - pz / (far ? 5 : 3.4)));
  v = v * (1 - k * 0.75) + (far ? 1.9 : 1.55) * k + air;
  if (far) v = v * 0.42 + 1.45;
  else v = v * 1.2 + 0.1;
  if (!far && pz < 0.5 && h2(sx >> 1, sy >> 1, 7) * 0.5 > pz) return 0;
  return put(MIST, v);
}
const ROWS = (mat: number): number => (mat === WATER ? base[1] : base[0]);
const base = [0, 0];
export const setRows = (mist: number, water: number): void => { base[0] = mist - 1; base[1] = water - 1; };
