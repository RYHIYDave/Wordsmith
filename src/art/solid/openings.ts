// WHAT THE ONE LIGHT PASSES before it falls into a place: shapes on the floor's own plane, open or not (world.ts `light` draws them into its
// mask). A grate, a fallen vault with roots in it, a vault whose ribs still hang, and chains that hang across any of them.
import { AX, AY, LX, LY } from './world';
import type { Opening } from './world';
import { h2, noise } from './shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs;
export type Kind = 'fallen' | 'grate' | 'ribs';
/** A chain hanging in the light: where its shadow begins from the middle (tiles), how long it is, what it ends in. */
export type Hung = { x: number; y: number; long: number; end: 'ring' | 'hook' | 'none' };

/** Links as they lie on the floor from a to b (their shadow): whether (x, y) is under one. */
export function linkAt(x: number, y: number, ax: number, ay: number, long: number, end: Hung['end'], big = 1): boolean {
  const l0 = Math.hypot(AX, AY), ux = -AX / l0, uy = -AY / l0, t = (x - ax) * ux + (y - ay) * uy, off = (x - ax) * -uy + (y - ay) * ux;
  if (t < 0 || t > long + 1.2 * big) return false;
  if (t > long) {
    const q = t - long;
    if (end === 'none') return false;
    const e = Math.hypot(q - 0.42 * big, off);
    if (end === 'ring') return e < 0.46 * big && e > 0.28 * big;
    // (a hook: a shank, then round and back, its point up)
    if (ab(off) < 0.085 * big && q < 0.45 * big) return true;
    const f = Math.hypot(q - 0.55 * big, off - 0.24 * big);
    return f < 0.33 * big && f > 0.16 * big && !(q < 0.55 * big && off > 0.24 * big && q < 0.32 * big);
  }
  const s = 0.6 * big, n = Math.floor(t / s), f = (t / s - n - 0.5) * s, w = (n & 1 ? 0.085 : 0.23) * big, e = Math.hypot(mx(0, ab(f) - 0.17 * big), off);
  return e < w && !(w > 0.12 * big && e < 0.1 * big);
}

export function opening(cx: number, cy: number, r: number, kind: Kind, s: number, hung: Hung[] = []): Opening {
  const R = r * 1.5, b = { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R };
  const chains = (x: number, y: number): boolean => hung.some((c) => linkAt(x, y, cx + c.x, cy + c.y, c.long, c.end));
  if (kind === 'grate') {
    const rx = r * 1.12, ry = r * 0.8, th = 0.07 + r * 0.013, g = 0.66 + r * 0.13, bent = Math.floor(h2(s, 1) * 5) - 2;
    return { ...b, hull: (x, y) => ab(x - cx) < rx && ab(y - cy) < ry, f: (x, y) => {
      const u = x - cx, v = y - cy;
      if (ab(u) > rx || ab(v) > ry) return false;
      const n = Math.round(u / g), off = n === bent ? 0.28 * Math.sin((v / ry) * 1.6 + 1.2) : 0;
      if (ab(u - n * g - off) < th && !(n === -bent - 1 && v > 0.1)) return false; // (one bent, one broken out)
      return ab(v) > th + 0.01 && ab(ab(v) - ry * 0.55) > th && !chains(x, y);
    } };
  }
  const V: number[][] = [], N = 26;
  for (let i = 0; i < N; i++) { const a = ((i + 0.6 * h2(i, s)) / N) * 6.2832, q = r * (0.82 + 0.4 * noise(i * 0.42, s, 2) + (h2(i, s, 8) < 0.4 ? 0.13 : 0)); V.push([cx + Math.cos(a) * q * 1.12, cy + Math.sin(a) * q * 0.92]); }
  const B: number[][] = [];
  const grow = (x: number, y: number, a: number, w: number, d: number, sd: number): void => {
    for (let i = 0; i < 7 && w > 0.022; i++) {
      const l = 0.55 + 0.3 * h2(i, sd), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
      B.push([x, y, nx, ny, w, w * 0.86]);
      x = nx; y = ny; w *= 0.86; a += (h2(i, sd, 1) - 0.5) * 0.95;
      if (d < 4 && h2(i, sd, 2) < 0.72) grow(x, y, a + (h2(i, sd, 3) < 0.5 ? -1 : 1) * (0.55 + 0.5 * h2(i, sd, 4)), w * 0.66, d + 1, sd * 5 + i + 1);
    }
  };
  if (kind === 'ribs') {
    // (the vault's own ribs still hang there, broken off short; a root or two in the gaps)
    const kx = cx + (h2(s, 21) - 0.5) * r, ky = cy + (h2(s, 22) - 0.5) * r * 0.8;
    for (let i = 0; i < 5; i++) {
      const a = h2(s, 23) * 6 + i * 1.257, to = i === s % 5 ? 0.45 : 1;
      let x = cx + Math.cos(a) * r * 1.6, y = cy + Math.sin(a) * r * 1.4;
      const ex = x + (kx - x) * to, ey = y + (ky - y) * to, bow = (h2(i, s, 24) - 0.5) * 1.1;
      for (let q = 1; q <= 6; q++) { const t = q / 6, w = Math.sin(t * 3.14) * bow, nx = cx + Math.cos(a) * r * 1.6 * (1 - t) + (ex - cx) * t - Math.sin(a) * w, ny = cy + Math.sin(a) * r * 1.4 * (1 - t) + (ey - cy) * t + Math.cos(a) * w; B.push([x, y, nx, ny, 0.15, 0.13]); x = nx; y = ny; }
    }
  }
  const a0 = h2(s, 3) * 6.28;
  if (kind === 'fallen' && !hung.length) grow(cx + Math.cos(a0) * r * 1.2, cy + Math.sin(a0) * r, a0 + 3.14 + 0.35, 0.2, 0, s + 1);
  grow(cx + Math.cos(a0 + 2) * r * 1.2, cy + Math.sin(a0 + 2) * r, a0 + 5.1, 0.13, 1, s + 2);
  const hull = (x: number, y: number): boolean => {
    let inn = false;
    for (let i = 0, j = N - 1; i < N; j = i++) if (V[i][1] > y !== V[j][1] > y && x < ((V[j][0] - V[i][0]) * (y - V[i][1])) / (V[j][1] - V[i][1]) + V[i][0]) inn = !inn;
    return inn;
  };
  return { ...b, hull, f: (x, y) => {
    if (!hull(x, y) || chains(x, y)) return false;
    for (const q of B) {
      const ux = q[2] - q[0], uy = q[3] - q[1], t = mn(1, mx(0, ((x - q[0]) * ux + (y - q[1]) * uy) / (ux * ux + uy * uy)));
      if (Math.hypot(x - q[0] - ux * t, y - q[1] - uy * t) < q[4] + (q[5] - q[4]) * t) return false;
    }
    return true;
  } };
}

/** AN OPENING IN A WALL, for a light that comes in low from the side (setLight first): in the plane y = p (face 'y') or x = p, from u0 to u1 along it
 *  and z0 to z1 up; `f(u, z)` whether the light goes through it there. What it throws on the floor, and on whatever stands in its way, follows from that. */
export function gate(face: 'x' | 'y', p: number, u0: number, u1: number, z0: number, z1: number, f: (u: number, z: number) => boolean = () => true): Opening {
  const A = face === 'y' ? AY : AX, B = face === 'y' ? AX : AY, L = face === 'y' ? LY : LX, a = p + A * z0, b = p + A * z1, c0 = u0 + mn(B * z0, B * z1), c1 = u1 + mx(B * z0, B * z1);
  const inn = (x: number, y: number): boolean => { const w = face === 'y' ? y : x, z = (w - p) / A, u = (face === 'y' ? x : y) - B * z; return z >= z0 && z <= z1 && u >= u0 && u <= u1 && f(u, z); };
  const box = face === 'y' ? { x0: c0, x1: c1, y0: mn(a, b), y1: mx(a, b) } : { x0: mn(a, b), x1: mx(a, b), y0: c0, y1: c1 };
  // (a hair past its plane: the stones of the opening itself are lit too)
  return { ...box, f: inn, hull: () => false, to: (x, y) => { const t = (p - (face === 'y' ? y : x)) / L; return t > -0.5 ? mx(0.05, t - 0.12) : -1; } };
}
