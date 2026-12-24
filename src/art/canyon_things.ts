// WHAT STANDS IN ECHO CANYON (art/canyon_anew.ts is the place): each thing at the size it has always had beside him (docs/audit/2026-12-23/scale), in the
// place's own stuffs and light. The cult's camp, its supply road, the dry wood; what can be opened or broken; and the canyon's own great pieces, let
// into its walls: the wall of wind pipes, the road halfway up with its wagons.
import * as A from './solid/world';
import type { Obj } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Thing } from './king_tomb';
import { area, turn } from './yard_anew';

export type Put = Parameters<typeof A.add>[0];
export const ROCK = 0, CREAM = 1, SAND = 2, WOOD = 3, CLOTH = 4, IRON = 5, BONE = 6, SCRUB = 7, ROPE = 8, FIRE = 9, MIST = 10, SKULL = 11, BRONZE = 12, STONE = 13;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** (while a thing is stood: the number all its parts bear, so that they are one piece) */
let one = 0;
export const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1]): Obj => A.add({ f, m, box: b, stand, d, id: stand && one ? one : undefined });

const beam = (x: number, y: number, z: number, a: number[], b: number[], r: number): number => { // (square: between two points, upright or lying)
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = Math.hypot(ux, uy, uz), px = x - a[0], py = y - a[1], pz = z - a[2], t = (px * ux + py * uy + pz * uz) / l;
  const fx = px - (ux * t) / l, fy = py - (uy * t) / l, fz = pz - (uz * t) / l;
  return mx(mx(ab(fx), ab(fy), ab(fz)) * 0.9 + Math.hypot(fx, fy, fz) * 0.1 - r, -t, t - l) * 0.85;
};

/** The cult's shrieking skull, flat, half a unit high: its slanting eyes and its long mouth are what is not there. */
const skullOn = (a0: number, z0: number): boolean => {
  const a = ab(a0), z = z0;
  if (z > 0.02 ? Math.hypot(a / 0.21, (z - 0.02) / 0.25) > 1 : a > 0.19 + z * 0.24 || z < -0.32) return false;
  if (Math.hypot((a - 0.092) / 0.062, (z - 0.035 + a * 0.35) / 0.072) < 1) return false;
  return !(z < -0.085 && z > -0.275 && a < 0.07 + z * 0.08);
};

function banner(X: number, Y: number): void {
  put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X - 0.32) - 0.42, oct(y - Y, z - 2.6, 0.035))), WOOD, [X - 0.15, Y - 0.06, 0, X + 0.76, Y + 0.06, 2.75], true, X + Y);
  put((x, y, z) => mx(ab(x - X - 0.36) - 0.3, ab(y - Y - 0.03 * Math.sin(x * 14 + z * 2)) - 0.02, z - 2.56, 0.8 + 0.4 * noise(x * 8, 3, 5) - z) * 0.8, (x, _y, z) => (skullOn((x - X - 0.36) * 0.8, (z - 1.95) * 0.7) ? BONE : CLOTH), [X + 0.04, Y - 0.07, 0.75, X + 0.68, Y + 0.07, 2.58], true, X + Y + 0.02);
}

function brazier(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.15 + (z - 0.72) * 0.55), 0.72 - z, z - 0.98); for (let k = 0; k < 3; k++) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1) * 0.1, Math.sin(k * 2.1) * 0.1, 0.78], [Math.cos(k * 2.1) * 0.3, Math.sin(k * 2.1) * 0.3, 0], 0.03, 0.03)); return q; }, (x, y, z) => (z > 0.93 && Math.hypot(x - X, y - Y) < 0.24 ? FIRE : IRON), [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 1], true, X + Y);
  A.lamp(X, Y, 1.1, 1.2, 1);
}

function tent(X: number, Y: number, along: 'x' | 'y'): void {
  const K = 0.84, V0 = turn(X, Y, along), V = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K) * K), M = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K));
  put(V((u, w, z) => mx(ab(u) - 0.95, (ab(w) * 1.35 + z - 1.5 + 0.06 * Math.sin(u * 5)) * 0.58, -mx(ab(w) * 1.7 + z - 1.05, 0.7 - u))), V((u, w, z) => (ab(w) * 1.7 + z < 1.06 && u > 0.68 ? 1 : 0)) as unknown as F3, area(X, Y, along, 0.95, 1.15, 0, 1.55), true, X + Y);
  const o = A.objsNow()[A.objsNow().length - 1], g = M((u, w, z) => (skullOn(u * 0.62 + 0.05, (z - 0.82) * 0.62) && w !== 0 ? BONE : CLOTH));
  o.m = g;
  put(V((u, w, z) => mx(mn(ab(u - 0.95), ab(u + 0.95)) - 0.04, ab(ab(w) * 1.35 + z - 1.52) * 0.58 - 0.035, z - 1.85)), WOOD, area(X, Y, along, 1.02, 1.2, 0, 1.85), true, X + Y + 0.02);
}

export const gateLeaf = (X: number, Y: number, open: boolean): Put[] => [{
  f: (x, y, z) => mx(ab(x - X) - 0.66, open ? ab(y - Y + 0.88) - 0.03 : ab(y - Y + 0.42) - 0.06, z > 1.35 ? Math.hypot(x - X, z - 1.35) - 0.66 : -z),
  m: open ? CLOTH : (x, _y, z) => (skullOn((x - X) * 0.62, (z - 1.05) * 0.62) ? SKULL : ab(((x - X) / 0.33 + 20.5) % 1 - 0.5) < 0.06 ? IRON : WOOD),
  stand: true, d: X + Y - 0.17, box: [X - 0.7, Y - 1, 0, X + 0.7, Y - 0.3, 2.05],
}];

export function altar(X: number, Y: number): Put[] {
  return [{ f: (x, y, z) => mn(mx(ab(x - X) - 0.86, ab(y - Y) - 0.36, z - 0.62, -mx(ab(ab(((x - X + 0.255) / 0.51 + 9) % 1 - 0.5) * 0.51) - 0.13, ab(y - Y) - 0.16, 0.5 - z)), mx(ab(x - X) - 0.95, ab(y - Y) - 0.45, z - 0.14)), m: IRON, stand: true, d: X + Y, box: [X - 0.96, Y - 0.46, 0, X + 0.96, Y + 0.46, 0.64] }];
}

export function chest(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  };
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? BRONZE : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}

export function breakable(what: string, X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), b0 = [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.85];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 8; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.65, b = y - Y - (h2(i, s, 1) - 0.5) * 0.65, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.16, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.045, z - 0.05 - 0.03 * (i & 1))); } return q; }, m: WOOD, stand: false, box: b0 }];
  if (what === 'barrel') return [{ f: (x, y, z) => mx(oct(x - X, y - Y, 0.25 + 0.055 * (1 - ((z - 0.36) / 0.36) ** 2)), z - 0.72, -mx(oct(x - X, y - Y, 0.22), 0.62 - z)) * 0.9, m: (x, y, z) => (z < 0.66 && z > 0.55 && Math.hypot(x - X, y - Y) < 0.225 ? IRON : ab(ab(z - 0.36) - 0.2) < 0.035 ? IRON : WOOD), stand: true, d: X + Y, box: b0 }];
  if (what === 'basket') return [{ f: (x, y, z) => { const r = Math.hypot(x - X, y - Y); return mn(mx(oct(x - X, y - Y, 0.19 + z * 0.16), z - 0.4), mx(r - 0.23, z - 0.56 + r * 0.6 - h2(Math.floor(x * 9), Math.floor(y * 9), 3) * 0.06) * 0.7); }, m: (_x, _y, z) => (z > 0.395 ? ROCK : ROPE), stand: true, d: X + Y, box: b0 }];
  if (what === 'crate') return [{ f: (x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(a - 0.27, b - 0.27, z - 0.52), mx(mx(a, b) - 0.31, 0.21 - mn(a, b), z - 0.56), mx(mx(a, b) - 0.31, mn(ab(z - 0.05), ab(z - 0.51)) - 0.05)); }, m: WOOD, stand: true, d: X + Y, box: b0 }];
  // (sacks, tied at the neck)
  return [{ f: (x, y, z) => { let q = 9; for (const [a, b, r] of [[-0.17, 0.05, 0.2], [0.17, 0.08, 0.19], [0, -0.13, 0.22]]) { const p = Math.hypot(x - X - a, y - Y - b); q = mn(q, mx(p - r * (z < 0.32 ? 1 : 1 - (z - 0.32) * 4.2), z - 0.42), mx(p - 0.07 - (z - 0.42) * 0.4, ab(z - 0.47) - 0.07)); } return q * 0.7; }, m: ROPE, stand: true, d: X + Y, box: b0 }];
}

/** A chip of a broken corner. */
export function chip(X: number, Y: number, z0: number, r: number, s: number, m: number): void {
  const t = h2(s, 3) * 3, c = Math.cos(t), q = Math.sin(t), k = r * (0.6 + 0.4 * h2(s, 4)), h = r * (0.8 + 0.5 * h2(s, 5));
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c, u = z - z0; return mx(ab(a) - r, ab(b) - k, u - h, -u, (a + b * 0.5 + u * 1.2 - r * 0.9) * 0.61, (-a + b + u * 0.8 - r * 1.1) * 0.61); }, m, [X - r * 1.5, Y - r * 1.5, z0, X + r * 1.5, Y + r * 1.5, z0 + h], false);
}

/** A block of cut stone, broken at one corner; `z0` what it lies on. */
export function block(X: number, Y: number, r: number, h: number, s: number, z0 = 0, stand = true, m = STONE, d = X + Y): void {
  const t = (h2(s, 3) - 0.5) * 0.7, c = Math.cos(t), q = Math.sin(t), k = r * (0.75 + 0.35 * h2(s, 4)), g = h2(s, 5) * 0.5 + 1.1, w = r * 1.5;
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c; return mx(ab(a) - r, ab(b) - k, z - z0 - h, z0 - z, (a / r + b / k + ((z - z0) / h) * 0.9 - g - 0.95) * r * 0.5, -(mx(ab(z - z0 - h * 0.62) - 0.02, 0)) - 9); }, m, [X - w, Y - w, z0, X + w, Y + w, z0 + h], stand, d);
}

/** A wheel in the plane (u, z): rim, hub, six spokes. */
const wheel = (u: number, w: number, z: number, r: number): number => {
  const q = Math.hypot(u, z), s = Math.atan2(z, u) / (Math.PI / 3), k = (s - Math.round(s)) * (Math.PI / 3);
  return mn(mx(ab(q - r + 0.045) - 0.045, ab(w) - 0.04), mx(q - 0.08, ab(w) - 0.07), mx(ab(Math.sin(k) * q) - 0.024, q - r, ab(w) - 0.03, -Math.cos(k)));
};
/** THE CULT'S SUPPLY WAGON: a long box on four wheels, a tilt of their purple over hoops, stores at its tail. `broken`: a wheel off, down on that corner.
 *  `z0`: what it stands on; `hang`: it hangs by its tail, nose down. */
export function wagon(X: number, Y: number, along: 'x' | 'y', broken: boolean, z0 = 0, stand = true, d = X + Y, hang = 0): void {
  const c = Math.cos(hang), s = Math.sin(hang), T = turn(X, Y, along), V = (f: F3): F3 => T((u, w, z1) => { const z = z1 - z0; if (!hang) return f(u, w, broken ? z + 0.1 * mx(0, w + 0.3) + 0.12 * mx(0, u) : z); const a = u, b = z - 0.35; return f(a * c - b * s, w, a * s + b * c + 0.35); });
  const reach = hang ? 1.35 : 1.0, B = hang ? area(X, Y, along, 1.0, 0.7, z0 - 1.05, z0 + 1.6) : area(X, Y, along, reach, 0.62, z0, z0 + 1.45);
  const bed = V((u, w, z) => { let q = mx(ab(u) - 0.78, ab(w) - 0.36, ab(z - 0.44) - 0.12, -mx(ab(u) - 0.72, ab(w) - 0.3, 0.42 - z)); q = mn(q, mx(ab(ab(u) - 0.5) - 0.04, ab(w) - 0.42, ab(z - 0.28) - 0.04)); return mn(q, mx(ab(u - 0.98) - 0.22, ab(w) - 0.035, ab(z - 0.3 + (u - 0.8) * 0.5) - 0.035)); });
  put(bed, WOOD, B, stand, d);
  put(V((u, w, z) => { let q = 9; for (const a of [-0.5, 0.5]) for (const b of [-0.44, 0.44]) if (!(broken && a > 0 && b > 0)) q = mn(q, wheel(u - a, w - b, z - 0.28, 0.28)); return q; }), V((u, _w, z) => { let q = 9; for (const a of [-0.5, 0.5]) q = mn(q, Math.hypot(u - a, z - 0.28)); return q > 0.225 || q < 0.075 ? IRON : WOOD; }), B, stand, d + 0.01);
  put(V((u, w, z) => { const r = Math.hypot(w, (z - 0.56) * 0.92); return mx(r - 0.44 - 0.02 * ab(Math.sin(u * 9.4)), 0.36 - r, ab(u + 0.08) - 0.6, 0.54 - z) * 0.9; }), V((u, w, z) => (skullOn((u + 0.08) * 0.9, (z - 0.74) * 0.95) && ab(w) > 0.2 ? BONE : ab((((u + 0.08) / 0.4 + 20.5) % 1) - 0.5) < 0.04 ? ROPE : CLOTH)), B, stand, d + 0.02);
  if (!hang) put(V((u, w, z) => mn(mx(ab(u + 0.88) - 0.13, ab(w + 0.08) - 0.2, ab(z - 0.62) - 0.12), mx(Math.hypot(u + 0.86, w - 0.22) - 0.13, z - 0.8, 0.46 - z))), V((_u, w) => (w > 0.08 ? ROPE : WOOD)), B, stand, d + 0.03);
  if (broken) put(T((u, w, z1) => wheel(u - 0.95, z1 - z0 - 0.05, w - 0.62, 0.27)), WOOD, area(X, Y, along, 1.3, 1.0, z0, z0 + 0.14), false);
}
/** THE CULT'S PALE STONE on its dray, roped. */
function dray(X: number, Y: number, along: 'x' | 'y'): void {
  const V = turn(X, Y, along), B = area(X, Y, along, 1.5, 0.55, 0, 1.0);
  put(V((u, w, z) => mn(mx(ab(u) - 1.12, ab(ab(w) - 0.26) - 0.06, ab(z - 0.26) - 0.05), mx(ab((((u + 5) / 0.45) % 1) - 0.5) * 0.45 - 0.06, ab(w) - 0.4, ab(z - 0.33) - 0.03, ab(u) - 1.1), mx(ab(u - 1.3) - 0.22, ab(w) - 0.035, ab(z - 0.2 + (u - 1.1) * 0.35) - 0.035), wheel(u + 0.75, ab(w) - 0.38, z - 0.18, 0.18), wheel(u - 0.7, ab(w) - 0.38, z - 0.18, 0.18))), WOOD, B, true, X + Y);
  put(V((u, w, z) => { const k = 0.33 - (u + 1.05) * 0.07; return mx(ab(w) - k, ab(z - 0.36 - k) - k, -1.05 - u, (u - 0.95) * 0.75 + mx(ab(w), ab(z - 0.36 - k)) * 0.8 - 0.15); }), V((u) => (ab((((u + 5) / 0.52) % 1) - 0.5) < 0.05 ? ROPE : BONE)), B, true, X + Y + 0.01);
}
/** The great horn, its mouth toward the way, on two forked props. */
function horn(X: number, Y: number, along: 'x' | 'y'): void {
  const V = turn(X, Y, along), B = area(X, Y, along, 1.3, 0.35, 0, 1.25), P = [[-1.2, 0, 1.12], [-0.5, 0, 0.8], [0.35, 0, 0.6], [1.0, 0, 0.72]], R = [0.05, 0.075, 0.12, 0.26];
  put(V((u, w, z) => { let q = 9; for (let i = 0; i < 3; i++) q = mn(q, capsule(u, w, z, P[i], P[i + 1], R[i], i === 2 ? 0.2 : R[i + 1])); return mx(mn(q, Math.hypot(u - 1.06, w, z - 0.74) - 0.27), -(Math.hypot(u - 1.26, w, z - 0.8) - 0.24)) * 0.8; }), V((u) => (u > 0.86 || ab(u + 0.1) < 0.04 || ab(u + 0.75) < 0.04 ? BRONZE : BONE)), B, true, X + Y);
  put(V((u, w, z) => mn(mx(ab(u + 0.62) - 0.035, ab(ab(w) - (0.75 - z) * 0.18) - 0.035, z - 0.8), mx(ab(u - 0.42) - 0.035, ab(ab(w) - (0.5 - z) * 0.25) - 0.035, z - 0.52))), WOOD, B, true, X + Y - 0.02);
}
/** One bell, its head at z. */
const bell = (a: number, b: number, t: number, r: number): number => { const h = r * 1.7, k = -t / h; return mx(Math.hypot(a, b) - r * (0.42 + 0.58 * mx(0, k) ** 1.6 + (k > 0.86 ? 0.14 : 0)), t, -h - t) * 0.8; };
function bells(X: number, Y: number, along: 'x' | 'y'): void {
  const V = turn(X, Y, along), B = area(X, Y, along, 0.85, 0.2, 0, 1.62);
  put(V((u, w, z) => mn(mx(ab(ab(u) - 0.7) - 0.05, ab(w) - 0.05, z - 1.5), mx(ab(u) - 0.84, ab(w) - 0.06, ab(z - 1.46) - 0.055), mx(ab(ab(u) - 0.7 + (1.46 - z) * 0.5 - 0.02) - 0.03, ab(w) - 0.03, 1.1 - z, z - 1.46))), WOOD, B, true, X + Y);
  put(V((u, w, z) => mn(bell(u, w, z - 1.36, 0.25), bell(u + 0.44, w, z - 1.38, 0.17), bell(u - 0.44, w, z - 1.38, 0.17))), BRONZE, B, true, X + Y + 0.01);
}
/** Stones with a hole through each, that sing in a wind. */
function singing(X: number, Y: number, s: number): void {
  for (const [a, b, h, w] of [[-0.24, 0.1, 1.35, 0.2], [0.2, -0.12, 1.05, 0.18], [0.3, 0.3, 0.7, 0.15]]) {
    const x0 = X + a, y0 = Y + b, l = (h2(s, h * 10) - 0.5) * 0.16;
    put((x, y, z) => { const p = x - x0 - l * z, q = y - y0; return mx(ab(p) - w * (1.15 - 0.3 * (z / h)), ab(q) - 0.12, z - h + ab(p) * 0.5, -mx(ab(q) - 0.3, Math.hypot(p, z - h * 0.68) - w * 0.42)) * 0.85; }, (_x, _y, z) => (ab(z - h * 0.4) < 0.05 ? CREAM : STONE), [x0 - 0.4, y0 - 0.14, 0, x0 + 0.4, y0 + 0.14, h], true, X + Y + b);
  }
}
function boulder(X: number, Y: number, s: number): void {
  const t = h2(s, 3) * 3, c = Math.cos(t), q = Math.sin(t);
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c, u = z - 0.2; return mx(ab(a) - 0.44, ab(b) - 0.36, u - 0.34, (ab(a) + ab(b)) * 0.7071 - 0.42, (ab(a) + u) * 0.7071 - 0.42, (ab(b) + u) * 0.7071 - 0.36, -z) * 0.9; }, STONE, [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, 0.56], true, X + Y);
  block(X + 0.52, Y + 0.28, 0.14, 0.2, s + 5);
}
/** DRY WOOD: a trunk that has turned as it died, bare boughs; `leaves`: a few dusty tufts still on it. */
export function deadTree(X: number, Y: number, z0: number, h: number, s: number, leaves: boolean, stand = true): void {
  const N: { a: number[]; b: number[]; r: number }[] = [], p0 = [X, Y, z0], p1 = [X + (h2(s, 1) - 0.5) * 0.24, Y + (h2(s, 2) - 0.5) * 0.24, z0 + h * 0.36], p2 = [p1[0] + (h2(s, 3) - 0.5) * 0.3, p1[1] + (h2(s, 4) - 0.5) * 0.3, z0 + h * 0.62];
  N.push({ a: p0, b: p1, r: 0.085 * h }, { a: p1, b: p2, r: 0.06 * h });
  const tips: number[][] = [];
  for (let i = 0; i < 6; i++) { const f = i < 2 ? p1 : p2, a = i * 1.15 + h2(s, i, 5) * 1.0, l = h * (0.26 + 0.18 * h2(s, i, 6)), t = [f[0] + Math.cos(a) * l, f[1] + Math.sin(a) * l, f[2] + l * (0.55 + 0.6 * h2(s, i, 7))]; N.push({ a: f, b: t, r: 0.034 * h }); tips.push(t); }
  const R = h * 0.62;
  put((x, y, z) => { let q = 9; for (const n of N) q = mn(q, capsule(x, y, z, n.a, n.b, n.r, n.r * 0.5)); return mn(q, mx(Math.hypot(x - X, y - Y) - 0.2 * h + (z - z0) * 0.9, z0 - z)) * 0.9; }, leaves ? WOOD : BONE, [X - R, Y - R, z0, X + R, Y + R, z0 + h * 1.2], stand, X + Y);
  if (leaves) put((x, y, z) => { let q = 9; tips.forEach((t, i) => { for (let k = 0; k < 3; k++) { const g = k * 2.1 + i, r = h * (0.07 + 0.04 * h2(s, i, 8 + k)); q = mn(q, mx(Math.hypot(x - t[0] - Math.cos(g) * 0.09, y - t[1] - Math.sin(g) * 0.09, (z - t[2] - k * 0.05) * 2.1) - r, (noise(x * 9, y * 9 + z * 8, 9) - 0.6) * 0.3)); } }); return q * 0.7; }, SCRUB, [X - R - 0.1, Y - R - 0.1, z0, X + R + 0.1, Y + R + 0.1, z0 + h * 1.3], stand, X + Y + 0.01);
}
/** Dry scrub: a low tuft of stalks. */
export function tuft(X: number, Y: number, z0: number, r: number, s: number, stand = true): void {
  const n = 9;
  put((x, y, z) => { let q = 9; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + h2(s, i) * 0.7, l = r * (0.7 + 0.5 * h2(s, i, 2)); q = mn(q, capsule(x, y, z, [X, Y, z0], [X + Math.cos(a) * l, Y + Math.sin(a) * l, z0 + r * (0.7 + 0.8 * h2(s, i, 3))], 0.035, 0.018)); } return q; }, SCRUB, [X - r * 1.3, Y - r * 1.3, z0, X + r * 1.3, Y + r * 1.3, z0 + r * 1.6], stand, X + Y);
}
function yucca(X: number, Y: number, s: number): void {
  tuft(X, Y, 0, 0.34, s);
  put((x, y, z) => mn(oct(x - X, y - Y, 0.025), mx(oct(x - X, y - Y, 0.08 - ab(z - 1.0) * 0.12), ab(z - 1.0) - 0.28)), (_x, _y, z) => (z > 0.72 ? BONE : WOOD), [X - 0.1, Y - 0.1, 0, X + 0.1, Y + 0.1, 1.3], true, X + Y + 0.01);
}
/** A steer's skull, lying: a long face, two horns. */
export function steer(X: number, Y: number, z0: number, s: number, k = 1): void {
  const t = h2(s, 1) * 6.28, c = Math.cos(t), q = Math.sin(t);
  put((x, y, z) => { const a = ((x - X) * c + (y - Y) * q) / k, b = (-(x - X) * q + (y - Y) * c) / k, u = (z - z0) / k; return mn(mx(ab(b) - 0.09 - mx(0, -a) * 0.12, ab(a) - 0.21, ab(u - 0.09) - 0.09, -(Math.hypot(a + 0.07, ab(b) - 0.085, u - 0.17) - 0.045)), capsule(a, ab(b), u, [-0.16, 0.1, 0.13], [-0.2, 0.3, 0.17], 0.035, 0.03), capsule(a, ab(b), u, [-0.2, 0.3, 0.17], [-0.1, 0.4, 0.32], 0.03, 0.012)) * k * 0.9; }, BONE, [X - 0.48 * k, Y - 0.48 * k, z0, X + 0.48 * k, Y + 0.48 * k, z0 + 0.36 * k], false);
}
/** The ribs of some great beast, half in the sand on a rim. */
export function ribs(X: number, Y: number, z0: number, along: 'x' | 'y', s: number): void {
  const V = turn(X, Y, along);
  put(V((u, w, z1) => { const z = z1 - z0; let q = mx(oct(w, z - 0.03, 0.05), ab(u) - 0.75); for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3, r = 0.42 - ab(i - 1.6) * 0.06; if ((i * 7 + s) % 5 === 0) continue; q = mn(q, mx(ab(Math.hypot(ab(w), z) - r) - 0.028, ab(u - a - (z * 0.12)) - 0.032, -z, 0.1 - ab(w) + (z > r * 0.8 ? 0.02 : -9))); } return q * 0.9; }), BONE, area(X, Y, along, 0.85, 0.5, z0, z0 + 0.5), false);
}
function driftwood(X: number, Y: number, s: number): void {
  const a = h2(s, 1) * 3.1, c = Math.cos(a), q = Math.sin(a), P = (t: number, w: number, z: number): number[] => [X + c * t - q * w, Y + q * t + c * w, z];
  put((x, y, z) => mn(capsule(x, y, z, P(-0.75, 0, 0.09), P(0.35, 0.05, 0.12), 0.09, 0.1), capsule(x, y, z, P(0.35, 0.05, 0.12), P(0.72, -0.12, 0.32), 0.07, 0.03), capsule(x, y, z, P(0.1, 0.05, 0.1), P(0.4, 0.36, 0.3), 0.05, 0.02), capsule(x, y, z, P(-0.4, 0, 0.1), P(-0.62, -0.26, 0.22), 0.04, 0.02)), BONE, [X - 0.9, Y - 0.9, 0, X + 0.9, Y + 0.9, 0.42], true, X + Y);
}
/** The cult's lookout: four legs braced, a ladder, a railed floor over it, a pennant. */
function lookout(X: number, Y: number): void {
  put((x, y, z) => {
    const a = x - X, b = y - Y, w = mx(ab(a), ab(b)), leg = mx(ab(ab(a) - 0.42 + z * 0.03) - 0.05, ab(ab(b) - 0.42 + z * 0.03) - 0.05, z - 3.1), t = ((z / 1.15) % 1) * 1.15, brace = mx(ab(w - 0.4) - 0.03, mn(ab(ab(a) < ab(b) ? a - 0.4 + t * 0.7 : b - 0.4 + t * 0.7), ab(ab(a) < ab(b) ? a + 0.4 - t * 0.7 : b + 0.4 - t * 0.7)) * 0.8 - 0.03, z - 2.4);
    return mn(leg, brace, mx(w - 0.54, ab(z - 2.42) - 0.06), mx(ab(w - 0.48) - 0.035, mn(ab(z - 2.75), ab(z - 3.02)) - 0.03), mx(ab(ab(a + 0.05) - 0.16) - 0.03, ab(b - 0.5) - 0.03, z - 2.7), mx(ab(a + 0.05) - 0.16, ab(b - 0.5) - 0.025, ab((((z + 0.1) / 0.27) % 1) - 0.5) * 0.27 - 0.025, z - 2.5), mx(oct(a + 0.4, b + 0.4, 0.03), z - 4.1, 2.9 - z)) * 0.9;
  }, WOOD, [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, 4.1], true, X + Y);
  put((x, y, z) => mx(ab(y - Y + 0.4 - 0.03 * Math.sin(x * 12)) - 0.02, ab(z - 3.9) - 0.15 + (x - X + 0.4) * 0.3, X - 0.4 - x, x - X - 0.05), CLOTH, [X - 0.42, Y - 0.46, 3.7, X + 0.08, Y - 0.34, 4.1], true, X + Y + 0.01);
}
/** A hoist at the wall's foot: a mast with an arm, a crate in its sling. */
function hoist(X: number, Y: number): void {
  put((x, y, z) => mn(beam(x, y, z, [X, Y, 0], [X, Y, 2.5], 0.07), beam(x, y, z, [X, Y, 2.35], [X + 0.85, Y + 0.2, 2.65], 0.05), beam(x, y, z, [X, Y, 1.7], [X + 0.45, Y + 0.1, 2.48], 0.035)), WOOD, [X - 0.1, Y - 0.1, 0, X + 0.95, Y + 0.3, 2.75], true, X + Y);
  put((x, y, z) => mn(capsule(x, y, z, [X + 0.82, Y + 0.2, 2.6], [X + 0.82, Y + 0.2, 1.55], 0.02, 0.02), mx(mx(ab(x - X - 0.82), ab(y - Y - 0.2)) - 0.235, mn(ab(x - X - 0.82), ab(y - Y - 0.2)) - 0.03, ab(z - 1.32) - 0.235)), ROPE, [X + 0.55, Y - 0.1, 1.05, X + 1.1, Y + 0.5, 2.62], true, X + Y + 0.02);
  put((x, y, z) => mx(ab(x - X - 0.82) - 0.22, ab(y - Y - 0.2) - 0.22, ab(z - 1.32) - 0.22), WOOD, [X + 0.58, Y - 0.04, 1.08, X + 1.06, Y + 0.44, 1.56], true, X + Y + 0.01);
}
const roll = (X: number, Y: number, s: number): Obj => { const V = turn(X, Y, s & 1 ? 'x' : 'y'); return put(V((u, w, z) => mn(mx(ab(u) - 0.55, ab(w) - 0.24, z - 0.05), mx(Math.hypot(u + 0.45, z - 0.09) - 0.1, ab(w) - 0.22))), V((u) => (u < -0.34 ? BONE : ab(u - 0.3) < 0.05 ? ROPE : CLOTH)), area(X, Y, s & 1 ? 'x' : 'y', 0.6, 0.26, 0, 0.2), false); };
/** THE STRONGHOLD'S DOOR IN THE CLIFF: a front cut out of the living rock: two square posts, a lintel with a steer's skull, a dark door. */
function door(X: number, Y: number): void {
  const d = X + Y - 0.25;
  put((x, y, z) => { const a = ab(x - X), b = y - Y; return mn(mx(ab(a - 0.92) - 0.24, ab(b + 0.25) - 0.35, z - 2.35), mx(a - 1.32, ab(b + 0.22) - 0.42, ab(z - 2.52) - 0.2), mx(a - 1.45, ab(b + 0.2) - 0.46, ab(z - 2.78) - 0.07), mx(a - 1.5, ab(b + 1.1) - 0.75, z - 2.72, -mx(a - 0.7, -0.75 - b, z - 2.32))); }, (_x, _y, z) => (ab(z - 2.78) < 0.075 || ab(z - 1.2) < 0.06 ? CREAM : ROCK), [X - 1.55, Y - 1.9, 0, X + 1.55, Y + 0.3, 2.86], true, d);
  put((x, y, z) => { const a = x - X, b = y - Y - 0.22, u = z - 2.56; return mn(mx(ab(a) - 0.1 - mx(0, u) * 0.25, ab(u) - 0.2, ab(b) - 0.09, -mx(ab(ab(a) - 0.06) - 0.035, ab(u - 0.07) - 0.04, 0.02 - b)), capsule(ab(a), b, u, [0.1, 0, 0.14], [0.36, 0, 0.18], 0.045, 0.035), capsule(ab(a), b, u, [0.36, 0, 0.18], [0.44, 0, 0.44], 0.035, 0.012)); }, BONE, [X - 0.5, Y + 0.1, 2.3, X + 0.5, Y + 0.34, 3.05], true, d + 0.02);
}

/** THE WAY ON: a cleft in the rock, as high as two men, its mouth stopped with fallen slabs until he has fallen. `along`: the way its face runs. */
export function cleft(X: number, Y: number, along: 'x' | 'y', seen: boolean): void {
  const V = turn(X, Y, along), d = X + Y - 0.7;
  if (!seen) {
    // (where it lies on the near side: the two broken jambs of it, no higher than his chest, the way out between them)
    for (const [k, h] of [[-1.25, 1.15], [1.2, 0.85]]) put(V((u, w, z) => { const a = u - k, b = w - 0.5; return mx(mn(mx(ab(a) - 0.42, ab(b) - 0.5, z - h * 0.6), mx(ab(a - 0.08) - 0.26, ab(b + 0.1) - 0.32, z - h)), (ab(a) + ab(b)) * 0.7071 - 0.56) * 0.9; }), STONE, area(X, Y, along, 1.8, 1.1, 0, h), true, along === 'x' ? X + k + Y + 0.5 : X + Y - k + 0.5);
    return;
  }
  put(V((u, w, z) => { const half = 0.78 - z * 0.2 + (Math.floor(z / 0.44) & 1) * 0.07; return mx(mn(mx(ab(u) - 1.35, w - 0.1, -1.7 - w, z - 1.9), mx(ab(u + 0.25) - 0.95, w + 0.15, -1.7 - w, z - 2.5), mx(ab(u + 0.75) - 0.4, w + 0.35, -1.7 - w, z - 3.0), mx(ab(u - 1.2) - 0.34, w - 0.3, -1.3 - w, z - 1.1)), -mx(ab(u - 0.05) - half, z - 1.75, -1.25 - w)); }), ROCK, area(X, Y, along, 1.6, 1.75, 0, 3.05), true, d);
}
export function heap(X: number, Y: number, along: 'x' | 'y', left: number): Put[] {
  const out: Put[] = [];
  for (let i = 0; i < 9; i++) {
    if (i >= left) continue;
    const u = (h2(i, 3, 95) - 0.5) * 1.2, w = 0.05 + h2(i, 4, 95) * 0.5, z0 = i < 4 ? 0.42 : i < 7 ? 0.02 : 0.8, r = 0.27 + 0.12 * h2(i, 5, 95), t = h2(i, 6, 95) * 3, x0 = along === 'x' ? X + u : X + 0.4 - w * 0.7, y0 = along === 'x' ? Y - 0.3 + w * 0.7 : Y + u, c = Math.cos(t), q = Math.sin(t);
    out.push({ f: (x, y, z) => { const a = (x - x0) * c + (y - y0) * q, b = -(x - x0) * q + (y - y0) * c, e = z - z0 - r * 0.6 - a * 0.25; return mx(ab(a) - r, ab(b) - r * 0.8, ab(e) - r * 0.62, (a + b + e) * 0.577 - r * 0.95); }, m: STONE, stand: true, d: along === 'x' ? X + Y + 0.1 : X + Y + 0.5, box: [x0 - 0.55, y0 - 0.55, 0, x0 + 0.55, y0 + 0.55, z0 + 0.75] });
  }
  return out;
}

/** THE TRAP: a flat stone let into the bed, nine holes bored in it; out of them iron spikes: `k` 0 down, 1 and 2 as they tremble, 3 to 6 up and up. */
export function spikes(X: number, Y: number, k: number): Put[] {
  const at = (v: number, c: number): number => { const u = (v - c) * 3; return (u - mx(-1, mn(1, Math.round(u)))) / 3; }, h = [0, 0.05, 0.09, 0.3, 0.52, 0.7, 0.82][k];
  const slab: Put = { f: (x, y, z) => mx(mx(ab(x - X), ab(y - Y)) - 0.47, (ab(x - X) + ab(y - Y)) * 0.7071 - 0.6, z - 0.025, -0.05 - z), m: (x, y) => (Math.hypot(at(x, X), at(y, Y)) < 0.075 ? CLOTH : STONE), v: (x, y) => { const d = Math.hypot(at(x, X), at(y, Y)); return d < 0.075 ? -4 : d < 0.1 ? 0.4 : mx(ab(x - X), ab(y - Y)) > 0.43 ? -0.6 : -1.9; }, stand: false, d: X + Y - 0.6, box: [X - 0.48, Y - 0.48, -0.05, X + 0.48, Y + 0.48, 0.03] };
  if (!k) return [slab];
  const up: Put = { f: (x, y, z) => mx(Math.hypot(at(x, X), at(y, Y)) - 0.055 * mn(1, (h - z) / 0.3), z - h, mx(ab(x - X), ab(y - Y)) - 0.45) * 0.8, m: IRON, stand: k > 2, d: X + Y, box: [X - 0.45, Y - 0.45, 0, X + 0.45, Y + 0.45, h + 0.01] };
  return k > 2 ? [up, slab] : [slab, up];
}

// --- the canyon's own great pieces, let into a wall whose front is the line `p`, from u0 to u1 along it (`face` 'y': it looks to the lower left) ---
/** THE WALL OF WIND PIPES: a smooth breast of rock as tall as a house, bored through and through by the wind: tall slots over round holes, big and small, in
 *  ranks that rise to the middle, as an organ's do. */
export function windWall(face: 'x' | 'y', p: number, u0: number, u1: number, h: number): number[][] {
  const V = A.onFace(face, p), mid = (u0 + u1) / 2, half = (u1 - u0) / 2, holes: { u: number; z0: number; z1: number; r: number }[] = [];
  const n = Math.floor((u1 - u0 - 0.3) / 0.46);
  for (let i = 0; i < n; i++) { const u = u0 + 0.15 + (i + 0.5) * ((u1 - u0 - 0.3) / n), k = 1 - ab(u - mid) / half, r = 0.11 + 0.055 * k; holes.push({ u, z0: 0.95 - 0.25 * k, z1: 1.25 + (h - 2.0) * (0.25 + 0.75 * k), r }); if (i % 2 === 0) holes.push({ u: u + 0.23, z0: 0.42, z1: 0.42, r: 0.085 }); }
  put(V((u, w, z) => {
    let q = mx(ab(u - mid) - half + mx(0, z - h + 0.5) * 0.7, w - 0.14 + z * 0.03, -1.6 - w, z - h);
    if (q > 0.3) return q;
    for (const o of holes) { const d = Math.hypot(u - o.u, z - mn(o.z1, mx(o.z0, z))) - o.r; if (-d > q && w > -0.75) q = mx(q, mn(-d, w + 0.75)); }
    return q * 0.9;
  }), ROCK, A.faceBox(face, p, u0, -1.6, 0, u1, 0.16, h), false);
  return holes.filter((o) => o.z1 > o.z0).map((o) => [o.u, (o.z0 + o.z1) / 2]);
}
/** THE CULT'S ROAD HALFWAY UP: a shelf cut in the wall on props, two wagons on it, and one that went over the edge and hangs by its ropes. */
export function highRoad(face: 'x' | 'y', p: number, u0: number, u1: number, z: number): void {
  const V = A.onFace(face, p), at = (u: number, w: number): [number, number] => (face === 'y' ? [u, p + w] : [p + w, u]), along: 'x' | 'y' = face === 'y' ? 'x' : 'y', gap = u0 + (u1 - u0) * 0.62;
  // (the wall it is cut in: it stands back over the road, in two breasts of unlike height)
  put(V((u, w, q) => { const m = u0 + (u1 - u0) * 0.45; return mn(mx(u0 - 0.3 - u, u - m, w + 0.62, -2.6 - w, q - 4.35), mx(m - 0.3 - u, u - u1 - 0.3, w + 0.86, -2.6 - w, q - 5.2), mx(u0 - u, u - u1, w + 0.05, -2.6 - w, q - z + 0.1)); }), ROCK, A.faceBox(face, p, u0 - 0.3, -2.6, 0, u1 + 0.3, -0.04, 5.2), false);
  put(V((u, w, q) => mx(mx(u0 - u, u - u1), w - 0.75, -1.4 - w, ab(q - z + 0.16) - 0.16, -mx(ab(u - gap) - 0.5 - 0.12 * ((Math.floor(w * 5) & 1)), 0.05 - w))), ROCK, A.faceBox(face, p, u0, -1.4, z - 0.34, u1, 0.76, z), false);
  put(V((u, w, q) => { const a = ab((((u - u0) / 0.95) % 1) - 0.5) * 0.95; return mn(mx(a - 0.05, ab(w - 0.7 + (z - 0.3 - q) * 0.72) - 0.055, q - z + 0.28, z - 1.15 - q), mx(a - 0.05, ab(q - z + 0.36) - 0.05, w - 0.72, -w)); }), WOOD, A.faceBox(face, p, u0 + 0.05, -0.1, z - 1.18, u1 - 0.05, 0.78, z - 0.26), false);
  const w1 = at(u0 + 1.15, 0.12), w2 = at(u1 - 1.0, 0.12), w3 = at(gap, 0.62);
  wagon(w1[0], w1[1], along, false, z, false);
  if (u1 - gap > 2.6) wagon(w2[0], w2[1], along, false, z, false);
  wagon(w3[0], w3[1], along, false, z - 1.35, false, 0, 1.2);
  put((x, y, q) => mn(capsule(x, y, q, [w3[0] - (face === 'y' ? 0.2 : 0), w3[1] - (face === 'y' ? 0 : 0.2), z - 0.3], [...at(gap - 0.9, -0.1), z + 0.12], 0.028, 0.028), capsule(x, y, q, [w3[0], w3[1], z - 0.3], [...at(gap + 0.8, -0.1), z + 0.12], 0.028, 0.028)), ROPE, [mn(w3[0], w3[0]) - 1.3, w3[1] - 1.3, z - 0.4, w3[0] + 1.3, w3[1] + 1.3, z + 0.2], false);
}

export function stand(t: Thing): void { one = A.objsNow().length + 1 + A.W * A.H; thing(t); one = 0; }
function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y, along: 'x' | 'y' = h2(s, 90) < 0.5 ? 'x' : 'y';
  switch (what) {
    case "the cult's brazier": return brazier(X, Y);
    case "the cult's watchfire": put((x, y, z) => { const q = Math.hypot(x - X, y - Y), a = Math.atan2(y - Y, x - X); return mn(mx(ab(q - 0.34) - 0.09, z - 0.15, ab((((a / 6.2832) * 9 + 9) % 1) - 0.5) * 0.24 - 0.09), mx(q - 0.2, z - 0.1)); }, (x, y) => (Math.hypot(x - X, y - Y) < 0.22 ? FIRE : STONE), [X - 0.45, Y - 0.45, 0, X + 0.45, Y + 0.45, 0.2], false); A.lamp(X, Y, 0.18, 1.2, 1); return;
    case "the cult's banner": return banner(X, Y);
    case 'stakes':
      put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X) - 0.38, oct(y - Y, z - 1.75, 0.035))), WOOD, [X - 0.4, Y - 0.06, 0, X + 0.4, Y + 0.06, 2.3], true, d);
      for (const [a, z0] of [[0, 2.35], [-0.34, 1.45], [0.34, 1.5]]) put((x, y, z) => { const p = x - X - a, q = y - Y, r = z - z0; return mn(mx(Math.hypot(p, q, r) - 0.15, -(Math.hypot(ab(p) - 0.055, q - 0.13, r) - 0.045)), box(p, q, r, 0, 0.03, -0.14, 0.08, 0.08, 0.06)); }, BONE, [X + a - 0.17, Y - 0.17, z0 - 0.22, X + a + 0.17, Y + 0.17, z0 + 0.17], true, d + 0.01);
      return;
    case "the cult's tent": return tent(X, Y, along);
    case 'weapon rack': for (let i = 0; i < 4; i++) put((x, y, z) => capsule(x, y, z, [X - 0.45 + i * 0.28, Y + 0.25, 0], [X - 0.4 + i * 0.28, Y - 0.05, 1.7], 0.028, 0.028), (_x, _y, z) => (z > 1.42 ? IRON : WOOD), [X - 0.6, Y - 0.2, 0, X + 0.6, Y + 0.35, 1.72], true, d + 0.01); put((x, y, z) => mn(mx(ab(ab(x - X) - 0.6) - 0.05, ab(y - Y) - 0.05, z - 1.1), mx(ab(x - X) - 0.65, ab(y - Y) - 0.05, mn(ab(z - 0.95), ab(z - 0.4)) - 0.04)), WOOD, [X - 0.66, Y - 0.06, 0, X + 0.66, Y + 0.06, 1.1], true, d); return;
    case "the captives' cage": put((x, y, z) => { const a = ab(x - X), b = ab(y - Y), g = (v: number): number => ab(((v / 0.22 + 20.5) % 1) - 0.5) * 0.22 - 0.028, w = mx(a, b); return mn(mx(ab(w - 0.6) - 0.028, g(a < b ? x - X : y - Y), z - 1.6), mx(w - 0.66, 0.54 - w, mn(ab(z - 0.06), ab(z - 0.85), ab(z - 1.6)) - 0.06), mx(ab(a - 0.6) - 0.06, ab(b - 0.6) - 0.06, z - 1.66)); }, WOOD, [X - 0.67, Y - 0.67, 0, X + 0.67, Y + 0.67, 1.67], true, d); return;
    case "the waystation's gate": return door(X, Y);
    case "the cult's wagon": return wagon(X, Y, along, false);
    case "the cult's wagon, broken down": return wagon(X, Y, along, true);
    case 'an obelisk on its dray': return dray(X, Y, along);
    case "the cult's great horn": return horn(X, Y, 'x');
    case "a frame of the cult's bells": return bells(X, Y, 'x');
    case 'singing stones': return singing(X, Y, s);
    case 'red boulder': return boulder(X, Y, s);
    case 'juniper': return deadTree(X, Y, 0, 1.45, s, true);
    case 'dead juniper': return deadTree(X, Y, 0, 1.4, s, false);
    case 'sagebrush': return tuft(X, Y, 0, 0.32, s);
    case 'yucca': return yucca(X, Y, s);
    case 'driftwood': return driftwood(X, Y, s);
    case "the cult's lookout": return lookout(X, Y);
    case "the cult's hoist": return hoist(X, Y);
    case 'bedroll': roll(X, Y, s); return;
    case 'a cold fire': put((x, y, z) => { const q = Math.hypot(x - X, y - Y), a = Math.atan2(y - Y, x - X); return mn(mx(ab(q - 0.32) - 0.08, z - 0.13, ab((((a / 6.2832) * 9 + 9) % 1) - 0.5) * 0.24 - 0.085), mx(ab(x - X) - 0.2, ab(y - Y - (x - X) * 0.4) - 0.04, z - 0.09)); }, (x, y) => (Math.hypot(x - X, y - Y) < 0.22 ? IRON : STONE), [X - 0.42, Y - 0.42, 0, X + 0.42, Y + 0.42, 0.14], false); return;
    case 'offering bowl': put((x, y, z) => mn(mx(oct(x - X, y - Y, 0.16 - z * 0.06), z - 0.5), mx(oct(x - X, y - Y, 0.24), z - 0.1), mx(oct(x - X, y - Y, 0.14 + (z - 0.45) * 0.7), ab(z - 0.58) - 0.13, -mx(oct(x - X, y - Y, 0.2), 0.62 - z))), STONE, [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 0.72], true, d); put((x, y, z) => { let q = 9; for (const [a, b] of [[-0.08, 0.03], [0.09, 0.05], [0, -0.09]]) q = mn(q, Math.hypot(x - X - a, y - Y - b, z - 0.68) - 0.075); return q; }, BONE, [X - 0.2, Y - 0.2, 0.55, X + 0.2, Y + 0.2, 0.8], true, d + 0.01); return;
    case "the cult's cauldron": put((x, y, z) => { let q = 9; for (let k = 0; k < 3; k++) q = mn(q, capsule(x - X, y - Y, z, [Math.cos(k * 2.1 + 0.4) * 0.46, Math.sin(k * 2.1 + 0.4) * 0.46, 0], [0, 0, 1.5], 0.035, 0.03)); return q; }, WOOD, [X - 0.52, Y - 0.52, 0, X + 0.52, Y + 0.52, 1.56], true, d); put((x, y, z) => mn(mx(Math.hypot(x - X, y - Y, (z - 0.6) * 1.1) - 0.29, z - 0.72, -mx(Math.hypot(x - X, y - Y) - 0.22, 0.66 - z)), mx(ab(Math.hypot(x - X, y - Y) - 0.27) - 0.035, ab(z - 0.72) - 0.03), mx(oct(x - X, y - Y, 0.018), 0.7 - z, z - 1.45)), IRON, [X - 0.32, Y - 0.32, 0.28, X + 0.32, Y + 0.32, 1.46], true, d + 0.01); return;
    default: return;
  }
}
