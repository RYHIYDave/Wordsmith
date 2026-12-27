// WHAT IS SET DOWN ON THE LEDGE ROAD (ledge_anew.ts), each thing as large beside him as it is today: the cult's watch-forts with their altars, braziers and
// banners; what the road's people left (rails, cairns, a cart gone over, a bridge fallen away); what the great vulture left (bones, feathers, her nest,
// and a ledge full of what she has carried home). What can be opened, broken, trodden on or falls away is a `Mover`, step by step.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import * as G from './solid/land';
import * as SL from './solid/slate';
import type { Obj } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Mover, Thing } from './king_tomb';
import { area, turn } from './yard_anew';
import type { Q } from './ledge_anew';

export const ROAD = 0, SLATE = 1, SNOW = 2, STONE = 3, WOOD = 4, IRON = 5, ROPE = 6, CLOTH = 7, BONE = 8, BRONZE = 9, FIRE = 10, MIST = 11, GOLD = 12, SKULL = 13, FEATHER = 14, HIDE = 15, PINE = 16, CLAY = 17, HOLE = 18, CYAN = 19;
type Put = Parameters<typeof A.add>[0];
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
/** (while a thing is stood: the number all its parts bear, so that they are one piece) */
let one = 0;
/** (TODAY'S SIZE of a thing, measured on today's floor, against the shape as it is told here: about its foot (x, y), how large) */
const SIZE: Record<string, number> = { "the cult's cage for the flock": 0.58, "the captives' cage": 0.75, "the cult's perch": 0.9, "the cult's feather standard": 0.84, 'a dead snag': 0.86, cairn: 0.82, 'snow drift': 0.55, 'a dead vulture': 0.75, "the cult's supply cart, gone over": 0.58, 'a pack mule, picked clean': 0.75, rockfall: 0.75, 'a viewing stone': 0.88, "a vulture's nest": 0.78, 'a wind-bent pine': 0.75, 'flowers in the rock': 0.8 };
let sized: [number, number, number] | null = null;
function make(f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1], v?: F3): Put {
  const id = stand && one ? one : undefined;
  if (!sized) return { f, m, box: b, stand, d, id, v };
  const [X, Y, k] = sized, at = (g: F3): F3 => (x, y, z) => g(X + (x - X) / k, Y + (y - Y) / k, z / k);
  return { f: (x, y, z) => at(f)(x, y, z) * k, m: typeof m === 'number' ? m : at(m), box: b.map((q, i) => (i % 3 === 2 ? q * k : i % 3 ? Y + (q - Y) * k : X + (q - X) * k)), stand, d: stand ? X + Y + (d - X - Y) * k : d, id, v: v && at(v) };
}
const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = b[0] + b[1], v?: F3): Obj => A.add(make(f, m, b, stand, d, v));
const round = (X: number, Y: number, r: number, z0: number, z1: number): number[] => [X - r, Y - r, z0, X + r, Y + r, z1];
const beam = (x: number, y: number, z: number, a: number[], b: number[], r: number): number => { // (square: between two points, upright or lying)
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = Math.hypot(ux, uy, uz), px = x - a[0], py = y - a[1], pz = z - a[2], t = (px * ux + py * uy + pz * uz) / l;
  const fx = px - (ux * t) / l, fy = py - (uy * t) / l, fz = pz - (uz * t) / l;
  return mx(mx(ab(fx), ab(fy), ab(fz)) * 0.9 + Math.hypot(fx, fy, fz) * 0.1 - r, -t, t - l) * 0.85;
};
const skullOn = (a0: number, z0: number): boolean => {
  const a = ab(a0), z = z0;
  if (z > 0.02 ? Math.hypot(a / 0.21, (z - 0.02) / 0.25) > 1 : a > 0.19 + z * 0.24 || z < -0.32) return false;
  if (Math.hypot((a - 0.092) / 0.062, (z - 0.035 + a * 0.35) / 0.072) < 1) return false;
  return !(z < -0.085 && z > -0.275 && a < 0.07 + z * 0.08);
};
function block(X: number, Y: number, r: number, h: number, s: number, z0 = 0, stand = true, m = STONE, d = X + Y): void {
  const t = (h2(s, 3) - 0.5) * 0.7, c = Math.cos(t), q = Math.sin(t), k = r * (0.75 + 0.35 * h2(s, 4)), g = h2(s, 5) * 0.5 + 1.1, w = r * 1.5;
  put((x, y, z) => { const a = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c; return mx(ab(a) - r, ab(b) - k, z - z0 - h, z0 - z, (a / r + b / k + ((z - z0) / h) * 0.9 - g - 0.95) * r * 0.5, -(mx(ab(z - z0 - h * 0.62) - 0.02, 0)) - 9); }, m, [X - w, Y - w, z0, X + w, Y + w, z0 + h], stand, d);
}

function banner(X: number, Y: number): void {
  put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X - 0.32) - 0.42, oct(y - Y, z - 2.6, 0.035))), WOOD, [X - 0.15, Y - 0.06, 0, X + 0.76, Y + 0.06, 2.75], true, X + Y);
  put((x, y, z) => mx(ab(x - X - 0.36) - 0.3, ab(y - Y - 0.03 * Math.sin(x * 14 + z * 2)) - 0.02, z - 2.56, 0.8 + 0.4 * noise(x * 8, 3, 5) - z) * 0.8, (x, _y, z) => (skullOn((x - X - 0.36) * 0.8, (z - 1.95) * 0.7) ? BONE : CLOTH), [X + 0.04, Y - 0.07, 0.75, X + 0.68, Y + 0.07, 2.58], true, X + Y + 0.02);
}

function brazier(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.15 + (z - 0.72) * 0.55), 0.72 - z, z - 0.98); for (let k = 0; k < 3; k++) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1) * 0.1, Math.sin(k * 2.1) * 0.1, 0.78], [Math.cos(k * 2.1) * 0.3, Math.sin(k * 2.1) * 0.3, 0], 0.03, 0.03)); return q; }, (x, y, z) => (z > 0.93 && Math.hypot(x - X, y - Y) < 0.24 ? FIRE : IRON), [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 1], true, X + Y);
  A.lamp(X, Y, 1.1, 1.6, 1);
}

function tent(X: number, Y: number, along: 'x' | 'y'): void {
  const K = 0.84, V0 = turn(X, Y, along), V = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K) * K), M = (f: F3): F3 => V0((u, w, z) => f(u / K, w / K, z / K));
  put(V((u, w, z) => mx(ab(u) - 0.95, (ab(w) * 1.35 + z - 1.5 + 0.06 * Math.sin(u * 5)) * 0.58, -mx(ab(w) * 1.7 + z - 1.05, 0.7 - u))), V((u, w, z) => (ab(w) * 1.7 + z < 1.06 && u > 0.68 ? 1 : 0)) as unknown as F3, area(X, Y, along, 0.95, 1.15, 0, 1.55), true, X + Y);
  const o = A.objsNow()[A.objsNow().length - 1], g = M((u, w, z) => (skullOn(u * 0.62 + 0.05, (z - 0.82) * 0.62) && w !== 0 ? BONE : CLOTH));
  o.m = g;
  put(V((u, w, z) => mx(mn(ab(u - 0.95), ab(u + 0.95)) - 0.04, ab(ab(w) * 1.35 + z - 1.52) * 0.58 - 0.035, z - 1.85)), WOOD, area(X, Y, along, 1.02, 1.2, 0, 1.85), true, X + Y + 0.02);
}

function altar(X: number, Y: number): Put[] {
  return [{ f: (x, y, z) => mn(mx(ab(x - X) - 0.86, ab(y - Y) - 0.36, z - 0.62, -mx(ab(ab(((x - X + 0.255) / 0.51 + 9) % 1 - 0.5) * 0.51) - 0.13, ab(y - Y) - 0.16, 0.5 - z)), mx(ab(x - X) - 0.95, ab(y - Y) - 0.45, z - 0.14)), m: STONE, stand: true, d: X + Y, box: [X - 0.96, Y - 0.46, 0, X + 0.96, Y + 0.46, 0.64] }];
}

function chest(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => {
    const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
    return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  };
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? GOLD : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}

function obelisk(X: number, Y: number, along: 'x' | 'y', marked: boolean): void {
  const V = turn(X, Y, along), l = 1.75;
  put(V((u, w, z) => { const k = 0.44 - (u + l) * 0.075; return mx(ab(w) - k, ab(z - 0.2 - k) - k, -l - u, (u - l + 0.35) * 0.75 + mx(ab(w), ab(z - 0.2 - k)) * 1.0 - 0.22, u - l); }), V((u, w, z) => (marked && ab(w) < 0.16 && z > 0.5 && ab(((u + 5) % 0.9) - 0.45) < 0.2 ? 1 : 0)) as unknown as F3, area(X, Y, along, l + 0.05, 0.5, 0.18, 1.1), true, X + Y);
  const o = A.objsNow()[A.objsNow().length - 1], g = V((u, w, z) => (marked && ab(w) < 0.17 && z > 0.6 && ab(((u + 5) % 0.9) - 0.45) < 0.2 ? SKULL : STONE));
  o.m = g;
  put(V((u, w, z) => mn(mx(Math.hypot(((u + 5.4) % 0.9) - 0.45, z - 0.1) - 0.1, ab(w) - 0.7, ab(u) - 1.5))), WOOD, area(X, Y, along, 1.6, 0.7, 0, 0.2), true, X + Y - 0.05);
}

// --- the cult's ---
/** THE CLIFF WATCH-FORT: a square tower of the mountain's own slate, courses of it, snow on every top, a lookout of boards on its head under a roof, a lower wing on
 *  either side; its door (`gateLeaf`) under the cult's skull. (X, Y) the middle of its foot, its front to the lower left. */
function fort(X: number, Y: number): void {
  const d = X + Y - 0.2, c = X, joints = (u: number, z: number): number => { const q = Math.floor(z / 0.27 + 40), f = z / 0.27 + 40 - q, w = 0.55 + h2(q, 7) * 0.35, i = Math.floor(u / w + h2(q, 8)), g = (u / w + h2(q, 8) - i) * w, r = h2(i, q, 9); return (g < 0.03 || f < 0.1 ? -0.7 : 0) + (r < 0.12 ? -0.6 : r > 0.88 ? 0.5 : 0); };
  const wall: F3 = (x, y, z) => { const a = x - c, b = y - Y;
    const tower = mx(ab(a) - 1.15, ab(b + 1.3) - 1.2, z - 4.2), wing = mx(ab(ab(a) - 1.72) - 0.72, ab(b + 1.25) - 0.95, z - (a > 0 ? 2.3 : 2.9)), foot = mx(ab(a) - 1.24, ab(b + 1.3) - 1.29, z - 0.3), door = mx(ab(a) - 0.66, ab(b + 0.1) - 0.5, z > 1.35 ? hy(a, z - 1.35) - 0.66 : -1);
    return mx(mn(tower, wing, foot), -door, -mx(ab(a) - 0.14, ab(z - 3.1) - 0.34, -0.6 - b)); };
  put(wall, STONE, [X - 2.5, Y - 2.6, 0, X + 2.5, Y + 0.05, 4.25], true, d, (x, y, z) => joints(ab(y - Y + 0.1) < 0.12 || y - Y > -0.35 ? x : y, z));
  put((x, y, z) => mx(ab(hy(x - c, mx(0, z - 1.35)) - 0.76) - 0.11, ab(y - Y + 0.06) - 0.11, z - 2.2), STONE, [X - 0.9, Y - 0.2, 0, X + 0.9, Y + 0.08, 2.2], true, d + 0.01);
  // (snow on the wings and on the roof, thick, its edge hanging a little)
  put((x, y, z) => mn(mx(ab(ab(x - c) - 1.72) - 0.76, ab(y - Y + 1.25) - 0.99, ab(z - (x > c ? 2.36 : 2.96)) - 0.07 - 0.05 * noise(x * 3, y * 3, 5))), SNOW, [X - 2.55, Y - 2.3, 2.25, X + 2.55, Y - 0.2, 3.1], true, d);
  // (the lookout: boards on beams' ends, open under the roof)
  put((x, y, z) => { const a = ab(x - c), b = ab(y - Y + 1.3), k = mx(a - 1.4, b - 1.44); return mn(mx(k, ab(z - 4.24) - 0.07), mx(k, -mx(a - 1.32, b - 1.36), ab(z - 4.62) - 0.33), mx(ab(a - 1.3) - 0.07, ab(b - 1.34) - 0.07, z - 5.6, 4.2 - z), mx(ab(ab(a - 0.55) - 0.35) - 0.07, b - 1.5, ab(z - 4.1) - 0.08)); }, WOOD, [X - 1.45, Y - 2.85, 4, X + 1.45, Y + 0.25, 5.6], true, d + 0.02, (x, y) => (ab((((x + y) / 0.24 + 60) % 1) - 0.5) > 0.44 ? -1.1 : 0));
  put((x, y, z) => { const a = ab(x - c), b = ab(y - Y + 1.3); return mx((b * 0.62 + z - 6.5) * 0.85, 5.42 - z + b * -0.0, -(b * 0.62 + z - 6.32), a - 1.66, b - 1.72); }, (x, y, z) => (h2(Math.floor(x * 2.2), Math.floor((y - Y) * 2.2), 4) < 0.62 && z > 5.6 ? SNOW : WOOD), [X - 1.7, Y - 3.05, 5.3, X + 1.7, Y + 0.45, 6.6], true, d + 0.03);
  // (their colours hang on the tower)
  for (const s of [-1]) put((x, y, z) => mx(ab(x - c - s * 0.0) - 0.36, ab(y - Y + 0.05 - 0.02 * Math.sin(x * 14)) - 0.025, z - 4.0, 2.75 + 0.3 * noise(x * 8, 2, 6) - z) * 0.8, (x, _y, z) => (skullOn((x - c) * 0.72, (z - 3.42) * 0.62) ? BONE : CLOTH), [X - 0.4, Y - 0.1, 2.7, X + 0.4, Y + 0.02, 4.02], true, d + 0.02);
}
const gateLeaf = (X: number, Y: number, open: boolean): Put[] => [{
  f: (x, y, z) => mx(ab(x - X) - 0.64, open ? ab(y - Y + 0.55) - 0.03 : ab(y - Y + 0.24) - 0.06, z > 1.35 ? hy(x - X, z - 1.35) - 0.64 : -z),
  m: open ? HOLE : (x, _y, z) => (skullOn((x - X) * 0.62, (z - 1.05) * 0.62) ? SKULL : ab(((x - X) / 0.33 + 20.5) % 1 - 0.5) < 0.06 ? IRON : WOOD),
  stand: true, d: X + Y - 0.17, box: [X - 0.7, Y - 0.7, 0, X + 0.7, Y - 0.1, 2.05],
}];
/** A standard: a pole, a rod across it, a sheaf of her feathers hung from each end. */
function standard(X: number, Y: number): void {
  const d = X + Y;
  put((x, y, z) => mn(oct(x - X, y - Y, 0.05), mx(ab(x - X + (y - Y)) - 0.12, hy((x - X - (y - Y)) * 0.7 * 0, z - 2.45) - 0.045, ab(x - X - (y - Y)) - 0.8)), WOOD, round(X, Y, 0.42, 0, 2.95), true, d);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x0 = X + s * 0.36 + (h2(i, 3) - 0.5) * 0.12, y0 = Y - s * 0.36 + (h2(i, 4) - 0.5) * 0.12, l = 0.7 + 0.35 * h2(i, s + 5); put((x, y, z) => mx(hy(x - x0, y - y0) - 0.075 * mn(1, (2.45 - z) * 6) * mn(1, (z - 2.45 + l) * 3), z - 2.45, 2.45 - l - z) * 0.7, FEATHER, [x0 - 0.1, y0 - 0.1, 2.4 - l, x0 + 0.1, y0 + 0.1, 2.46], true, d + 0.01); }
  put((x, y, z) => mx(hy(x - X, y - Y, z - 2.98) - 0.17, -(hy(ab(x - X - (y - Y)) * 0.7 - 0.06, (x - X + (y - Y)) * 0.7 - 0.15, z - 2.99) - 0.05)), BONE, round(X, Y, 0.18, 2.8, 3.16), true, d + 0.02);
}
/** Where the cult feeds the birds: a post with a long arm, worn pale by claws, a dish of iron hung on it, rags of meat's cloth. */
function perchPost(X: number, Y: number): void {
  const d = X + Y;
  put((x, y, z) => mn(mx(ab(x - X) - 0.085, ab(y - Y) - 0.085, z - 2.9), beam(x, y, z, [X - 0.62, Y + 0.62, 2.62], [X + 0.62, Y - 0.62, 2.7], 0.065), beam(x, y, z, [X, Y, 1.95], [X + 0.42, Y - 0.42, 2.62], 0.045), mx(ab(x - X) - 0.2, ab(y - Y) - 0.2, z - 0.14)), WOOD, round(X, Y, 0.72, 0, 2.92), true, d);
  put((x, y, z) => mn(capsule(x, y, z, [X + 0.5, Y - 0.5, 2.65], [X + 0.5, Y - 0.5, 2.0], 0.018, 0.018), mx(hy(x - X - 0.5, y - Y + 0.5) - 0.05 - (z - 1.78) * 0.9, 1.78 - z, z - 1.98)), IRON, [X + 0.2, Y - 0.8, 1.7, X + 0.8, Y - 0.2, 2.7], true, d + 0.01);
  put((x, y, z) => mx(ab((x - X + 0.45) + (y - Y - 0.45)) - 0.03, ab(x - X + 0.45 - (y - Y - 0.45)) - 0.16, z - 2.62, 2.05 + 0.25 * noise(x * 9, y * 9, 3) - z) * 0.7, CLOTH, [X - 0.65, Y + 0.25, 2, X - 0.25, Y + 0.65, 2.65], true, d + 0.02);
}
/** The flock's cage: wicker and poles, its door hanging, feathers and a bone in it. */
function cage(X: number, Y: number, tall = 1.45): void {
  const g = (v: number): number => ab(((v / 0.2 + 20.5) % 1) - 0.5) * 0.2 - 0.024;
  put((x, y, z) => { const p = x - X, q = y - Y, a = ab(p), b = ab(q), w = mx(a, b), side = mx(ab(w - 0.56) - 0.024, g(a < b ? p : q), z - tall); return mn(q > 0.4 && ab(p) < 0.3 ? 9 : side, mx(w - 0.62, 0.5 - w, mn(ab(z - 0.06), ab(z - tall * 0.55), ab(z - tall)) - 0.055), mx(ab(a - 0.56) - 0.055, ab(b - 0.56) - 0.055, z - tall - 0.08), mx(w - 0.56, ab(z - tall) - 0.02, g(p + q))); }, WOOD, round(X, Y, 0.64, 0, tall + 0.1), true, X + Y);
  feathers(X, Y, 0.5, 5, Math.round(X * 13), X + Y - 0.02);
}

// --- hers ---
/** Black feathers dropped on the ground. */
function feathers(X: number, Y: number, R: number, n: number, s: number, d = 0): void {
  for (let i = 0; i < n; i++) { const a = h2(i, s, 1) * 6.28, r = R * Math.sqrt(h2(i, s, 2)), x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, t = h2(i, s, 3) * 6.28, c = Math.cos(t), q = Math.sin(t), l = 0.2 + 0.18 * h2(i, s, 4); put((x, y, z) => { const u = (x - x0) * c + (y - y0) * q, w = -(x - x0) * q + (y - y0) * c + u * u * 0.5; return mx(ab(u) - l, ab(w) - 0.065 * mn(1, (l - u) * 6), z - 0.035, -z) * 0.8; }, FEATHER, round(x0, y0, l + 0.08, 0, 0.05), false, d, (x, y) => (ab(-(x - x0) * q + (y - y0) * c) < 0.012 ? 2.4 : 0)); }
}
const skullAt = (X: number, Y: number, z0: number, r: number): F3 => (x, y, z) => { const p = x - X, q = y - Y, t = z - z0, u = (p - q) * 0.7071, w = (p + q) * 0.7071; return mn(mx(hy(u, w * 0.9, t) - r, -(hy(ab(u) - r * 0.4, w - r * 0.85, t - r * 0.02) - r * 0.32)), box(u, w, t, 0, r * 0.55, -r * 0.75, r * 0.5, r * 0.35, r * 0.35)); };
function boneHeap(X: number, Y: number, R: number, n: number, s: number, stand: boolean, z0 = 0): void {
  const d = X + Y;
  for (let i = 0; i < n; i++) { const a = h2(i, s, 11) * 6.28, r = R * Math.sqrt(h2(i, s, 12)), x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, t = h2(i, s, 13) * 3.14, l = 0.16 + 0.2 * h2(i, s, 14), z = z0 + 0.045 + (R - r) * 0.32 * h2(i, s, 15), p = [x0 - Math.cos(t) * l, y0 - Math.sin(t) * l, z], q = [x0 + Math.cos(t) * l, y0 + Math.sin(t) * l, z + 0.1 * h2(i, s, 16)];
    put((x, y, c) => mn(capsule(x, y, c, p, q, 0.034, 0.034), hy(x - p[0], y - p[1], c - p[2]) - 0.062, hy(x - q[0], y - q[1], c - q[2]) - 0.062), BONE, [x0 - l - 0.08, y0 - l - 0.08, z0, x0 + l + 0.08, y0 + l + 0.08, z + 0.2], stand, d); }
  const f = skullAt(X + R * 0.3, Y + R * 0.35, z0 + 0.15, 0.16); put(f, BONE, [X + R * 0.3 - 0.24, Y + R * 0.35 - 0.24, z0, X + R * 0.3 + 0.24, Y + R * 0.35 + 0.24, z0 + 0.35], stand, d + 0.02);
}
/** A row of ribs standing out of the ground along a backbone. */
function ribs(X: number, Y: number, along: 'x' | 'y', long: number, high: number, n: number, m: number, stand: boolean, z0 = 0): void {
  const V = turn(X, Y, along);
  put(V((u, w, z1) => { const z = z1 - z0; let q = mx(oct(w, z - 0.12, 0.09), ab(u) - long); for (let i = 0; i < n; i++) { const c = -long * 0.85 + (1.7 * long * i) / (n - 1), h = high * (0.65 + 0.35 * Math.sin(((i + 0.6) / n) * 3.14)), r = h * 0.62, a = hy(w, (z - h * 0.42) * 0.95); q = mn(q, mx(ab(a - r) - 0.035, ab(u - c - (z / h) * 0.12) - 0.045, -(ab(w) - 0.1) - (z > h * 0.75 ? 0 : 9))); } return mx(q, -z) * 0.85; }), m, area(X, Y, along, long + 0.2, high * 0.7, z0, z0 + high * 1.1), stand, X + Y);
}
/** Sticks laid round and round: a nest. `gone`: how much of it has fallen away. */
function nest(X: number, Y: number, R: number, high: number, gone: number, s: number): Put[] {
  const L: Put[] = [], d = X + Y, n = Math.round(84 * R);
  if (gone < 0.3) L.push(make((x, y, z) => { const r = hy(x - X, y - Y); return mn(mx(ab(r - R * 0.66 - z * 0.14) - R * 0.2, z - high * 0.6, -z), mx(r - R * 0.6, z - high * 0.22, -z)) * 0.8; }, WOOD, round(X, Y, R, 0, high * 0.75), true, d, (x, y, z) => -1.7 + (noise(Math.atan2(y - Y, x - X) * 7 + z * 6, z * 11, s) - 0.5) * 2.6));
  for (let i = 0; i < n; i++) {
    if (h2(i, s, 21) < gone) continue;
    const a = (i / n) * 6.283 * 5 + h2(i, s, 22) * 0.4, lay = (i / n) * high * 0.78 + 0.05, r = R * (0.8 + 0.14 * (i / n)) + (h2(i, s, 23) - 0.5) * 0.14, l = (0.3 + 0.34 * h2(i, s, 24)) * mn(1, R), t = a + 1.57 + (h2(i, s, 25) - 0.5) * 1.3, x0 = X + Math.cos(a) * r, y0 = Y + Math.sin(a) * r, k = 0.028 + 0.022 * h2(i, s, 26), tip = (h2(i, s, 27) - 0.35) * 0.42, m = h2(i, s, 28) < 0.12 ? BONE : WOOD;
    const p = [x0 - Math.cos(t) * l, y0 - Math.sin(t) * l, mx(0.03, lay - tip)], q = [x0 + Math.cos(t) * l, y0 + Math.sin(t) * l, lay + tip];
    L.push(make((x, y, z) => capsule(x, y, z, p, q, k, k * 0.6), m, [mn(p[0], q[0]) - 0.06, mn(p[1], q[1]) - 0.06, 0, mx(p[0], q[0]) + 0.06, mx(p[1], q[1]) + 0.06, mx(p[2], q[2]) + 0.07], true, d, () => (h2(i, s, 29) - 0.5) * 1.6 + 0.4));
  }
  return L;
}
/** A nest anywhere, not only on the ground: its foot at height `Z`. */
export function nestAt(X: number, Y: number, Z: number, R: number, s: number): void {
  for (const p of nest(X, Y, R, R * 0.7, 0, s)) A.add({ ...p, stand: false, f: (x, y, z) => (p.f as F3)(x, y, z - Z), v: p.v && ((x, y, z) => p.v!(x, y, z - Z)), box: [p.box[0], p.box[1], p.box[2] + Z, p.box[3], p.box[4], p.box[5] + Z] });
}
function deadBird(X: number, Y: number, s: number): void {
  const V = turn(X, Y, h2(s, 5) < 0.5 ? 'x' : 'y');
  // (lying on its back's side, one wing open, its neck bare; flat)
  put(V((u, w, z) => mx(hy(u / 1.5, w, z * 1.2) - 0.2, -z) * 0.8), FEATHER, round(X, Y, 0.4, 0, 0.26), false);
  put(V((u, w, z) => { const a = u + 0.1, b = w - 0.1; return mx(b - 0.95 + ab(a) * 0.5, -b, ab(a - b * 0.15) - 0.3 - 0.06 * ((b * 11) % 1), z - 0.07 - 0.03 * ((a * 9 + 9) % 1), -z) * 0.7; }), FEATHER, round(X, Y, 1.1, 0, 0.12), false, 0, V((u) => (((u * 9 + 90) % 1) < 0.2 ? -1.2 : 0.5)));
  put(V((u, w, z) => mn(capsule(u, w, z, [0.24, 0, 0.1], [0.56, -0.16, 0.05], 0.045, 0.035), hy(u - 0.62, w + 0.18, z - 0.06) - 0.065)), HIDE, round(X, Y, 0.75, 0, 0.2), false);
}
/** WHAT SHE HAS CARRIED HOME: a ledge of old bones, and bells among them, for whatever shone; one still hangs in its frame. */
const bell = (X: number, Y: number, z0: number, r: number, lean: number, way: number): F3 => (x, y, z) => { const a = x - X, b = y - Y, c = Math.cos(way), q = Math.sin(way), u0 = a * c + b * q, w = -a * q + b * c, cl = Math.cos(lean), sl = Math.sin(lean), u = u0 * cl + (z - z0) * sl, t = -u0 * sl + (z - z0) * cl, h = r * 1.55, k = t / h, e = hy(u, w), R = r * (k < 0.16 ? 1 + (0.16 - k) * 0.9 : k < 0.8 ? 0.98 - (k - 0.16) * 0.5 : 0.66 - (k - 0.8) * 1.9); return mn(mx(e - R, t - h, -t, -mx(e - R + r * 0.11, t - h * 0.86)), mx(hy(u, t - h - r * 0.12) - r * 0.18, ab(w) - r * 0.07)) * 0.8; };
function hoard(X: number, Y: number, s: number): void {
  const at = (i: number, R: number): [number, number] => { const a = -0.785 + (h2(i, s, 31) - 0.5) * 2 * 2.0, r = R * h2(i, s, 32); return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
  boneHeap(X - 0.5, Y - 0.2, 1.0, 26, s, false); boneHeap(X + 0.9, Y - 1.0, 0.75, 16, s + 3, false);
  ribs(X - 0.9, Y + 0.9, 'y', 0.85, 1.15, 7, BONE, false);
  for (const [a, b, r, l, w] of [[1.0, 0.0, 0.46, 0.16, 0.8], [0.15, 0.95, 0.32, 1.4, 2.2], [1.75, -0.75, 0.34, 1.3, 4.4], [0.95, 0.85, 0.22, 1.3, 5.2]]) put(bell(X + a, Y + b, r * (l > 1 ? 0.85 : 0.1), r, l, w), BRONZE, [X + a - r * 2, Y + b - r * 2, 0, X + a + r * 2, Y + b + r * 2, r * 2.4], false);
  const [fx, fy] = at(3, 0.3); void fx; void fy;
  feathers(X, Y + 0.2, 1.6, 9, s + 7);
}

// --- the road's ---
const POST = 0.78;
/** A post of the rail; ropes run from each to the next one. */
function railPost(X: number, Y: number, broken: boolean, h = POST): void {
  const s = Math.round(X * 31 + Y * 17), l = broken ? 0.3 + 0.25 * h2(s, 1) : h, a = (h2(s, 2) - 0.5) * 0.22 + (broken ? 0.2 : 0);
  put((x, y, z) => mx(ab(x - X - a * z) - 0.055, ab(y - Y + a * 0.4 * z) - 0.055, z - l - (broken ? (x - X) * 1.5 : 0)), WOOD, round(X, Y, 0.3, 0, l + 0.12), true, X + Y);
  if (!broken) put((x, y, z) => mx(ab(x - X - a * z) - 0.072, ab(y - Y + a * 0.4 * z) - 0.072, ab(z - l + 0.12) - 0.05), ROPE, round(X, Y, 0.2, l - 0.2, l), true, X + Y + 0.01);
}
function ropes(p: number[], q: number[]): void {
  const l = hy(q[0] - p[0], q[1] - p[1]);
  for (const [h, sag] of [[POST - 0.12, 0.1], [POST * 0.5, 0.07]]) put((x, y, z) => { const t = mx(0, mn(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / (l * l))); return (hy(x - p[0] - (q[0] - p[0]) * t, y - p[1] - (q[1] - p[1]) * t, z - h + sag * 4 * t * (1 - t)) - 0.028) * 0.9; }, ROPE, [mn(p[0], q[0]) - 0.05, mn(p[1], q[1]) - 0.05, h - sag - 0.05, mx(p[0], q[0]) + 0.05, mx(p[1], q[1]) + 0.05, h + 0.05], true, (p[0] + p[1] + q[0] + q[1]) / 2);
}
function cairn(X: number, Y: number, high: number, r0: number): void {
  let z0 = 0; const n = Math.round(high / 0.21);
  for (let i = 0; i < n; i++) { const r = r0 * (1 - (i / n) * 0.72), h = (high / n) * (0.8 + 0.4 * h2(i, Math.round(X * 7), 41)), t = h2(i, Math.round(Y * 7), 42) * 3, c = Math.cos(t), q = Math.sin(t), x0 = X + (h2(i, 3, 43) - 0.5) * 0.07, y0 = Y + (h2(i, 4, 43) - 0.5) * 0.07, z = z0; put((x, y, p) => { const a = ab((x - x0) * c + (y - y0) * q), b = ab(-(x - x0) * q + (y - y0) * c); return mx(a - r, b - r * 0.78, (a + b) * 0.7071 - r * 1.02, p - z - h, z - p); }, i === n - 1 ? SNOW : STONE, round(x0, y0, r * 1.3, z, z + h), true, X + Y, () => (h2(i, 9, 44) - 0.5) * 1.2); z0 += h - 0.01; }
}
function cartOver(X: number, Y: number): void {
  // (on its side, its floor to the wind, one wheel in the air, its sacks and a crate thrown out before it)
  const d = X + Y, V = turn(X, Y, 'x');
  put(V((u, w, z) => { const a = mx(ab(u) - 0.86, ab(w - 0.42 + z * 0.12) - 0.045, ab(z - 0.6) - 0.56), b = mx(ab(ab(u) - 0.83) - 0.04, ab(w - 0.12) - 0.34, ab(z - 0.6) - 0.54), c = mx(ab(u) - 0.86, ab(w - 0.12) - 0.34, ab(z - 0.06) - 0.05); return mn(a, b, c, beam(u, w, z, [0.8, 0.3, 0.9], [1.75, 0.1, 0.35], 0.05), beam(u, w, z, [0.8, 0.3, 0.3], [1.7, 0.34, 0.1], 0.05)); }), WOOD, [X - 1, Y - 0.4, 0, X + 1.85, Y + 0.6, 1.25], true, d, (x, _y, z) => (ab((((z) / 0.23 + 20) % 1) - 0.5) > 0.43 ? -1.2 : (h2(Math.floor(z / 0.23), Math.floor(x), 5) - 0.5) * 0.8));
  for (const [u0, z0, w0] of [[-0.45, 1.18, 0.62], [0.5, 0.42, 0.62]]) put(V((u, w, z) => { const p = u - u0, q = z - z0, r = hy(p, q), an = Math.atan2(q, p); return mx(ab(w - w0) - 0.045, mn(ab(r - 0.38) - 0.045, mx(r - 0.4, ab(((an / 6.2832) * 8 + 8.5) % 1 - 0.5) * r * 0.785 - 0.025), r - 0.08), -z); }), WOOD, [X + u0 - 0.45, Y + w0 - 0.06, 0, X + u0 + 0.45, Y + w0 + 0.06, z0 + 0.45], true, d + 0.03, () => 0.4);
  for (const [a, b, r] of [[-0.5, -0.55, 0.2], [0.05, -0.75, 0.22], [0.55, -0.5, 0.18]]) put((x, y, z) => mx(hy(x - X - a, (y - Y - b) * 1.25, z * 1.25 - r * 0.7) - r, -z) * 0.8, ROPE, round(X + a, Y + b, r + 0.05, 0, r * 1.5), true, d - 0.4);
}
function mule(X: number, Y: number): void {
  ribs(X, Y, 'x', 0.62, 0.72, 7, BONE, true);
  const d = X + Y; put(skullAt(X + 1.0, Y + 0.1, 0.15, 0.15), BONE, round(X + 1.0, Y + 0.1, 0.3, 0, 0.4), true, d + 0.02);
  put((x, y, z) => mn(capsule(x, y, z, [X + 0.65, Y, 0.16], [X + 0.95, Y + 0.08, 0.14], 0.06, 0.05), capsule(x, y, z, [X - 0.55, Y + 0.2, 0.06], [X - 0.95, Y + 0.55, 0.05], 0.045, 0.035), capsule(x, y, z, [X + 0.45, Y + 0.25, 0.06], [X + 0.5, Y + 0.7, 0.05], 0.045, 0.035)), BONE, [X - 1.1, Y - 0.2, 0, X + 1.1, Y + 0.8, 0.3], true, d + 0.01);
  put((x, y, z) => mx(ab(x - X + 0.05) - 0.34, ab(y - Y + 0.52) - 0.26, z - 0.4 - 0.05 * Math.sin(x * 11), -z), (x, _y, z) => (ab(x - X + 0.05 - 0.17) < 0.04 || ab(x - X + 0.22) < 0.04 || z < 0.05 ? WOOD : HIDE), [X - 0.42, Y - 0.8, 0, X + 0.32, Y - 0.24, 0.48], true, d - 0.3);
}
/** A dead snag, bare; or (`green`) a pine the wind has bent for a hundred years: all its branches blown to one side. */
function tree(X: number, Y: number, green: boolean): void {
  const d = X + Y, P = green ? [[0, 0, 0], [0.12, -0.12, 0.7], [0.42, -0.42, 1.3], [0.86, -0.86, 1.75]] : [[0, 0, 0], [-0.05, 0.05, 1.0], [0.1, -0.1, 1.9], [0.02, -0.02, 2.75]], b = [X - 1.0, Y - 1.75, 0, X + 1.75, Y + 1.0, 3];
  put((x, y, z) => { let q = 9; const p = (i: number): number[] => [X + P[i][0], Y + P[i][1], P[i][2]]; for (let i = 0; i < 3; i++) q = mn(q, capsule(x, y, z, p(i), p(i + 1), 0.13 - i * 0.03, 0.1 - i * 0.03)); if (!green) for (const [z0, a, l, up] of [[1.0, 0.7, 0.75, 0.55], [1.45, -1, 0.6, 0.6], [1.9, 0.9, 0.5, 0.4], [2.2, -0.8, 0.4, 0.35]]) q = mn(q, capsule(x, y, z, [X, Y, z0], [X + a * l, Y - a * l, z0 + up], 0.05, 0.02), capsule(x, y, z, [X + a * l * 0.6, Y - a * l * 0.6, z0 + up * 0.6], [X + a * l * 0.7, Y - a * l * 0.5, z0 + up * 1.6], 0.03, 0.015)); return q * 0.9; }, WOOD, b, true, d, (_x, _y, z) => (green ? -0.4 : 0.9) + (noise(z * 7, X, 5) - 0.5));
  if (green) for (const [a, z0, l, r] of [[0.95, 1.78, 0.85, 0.24], [0.6, 1.5, 0.7, 0.2], [0.3, 1.14, 0.55, 0.16]]) put((x, y, z) => { const u = ((x - X) - (y - Y)) * 0.7071, w = ((x - X) + (y - Y)) * 0.7071, c = u - a * 1.4142 * 0.75; return mx(ab(z - z0 - 0.05 * Math.sin(c * 9)) - r * mn(1, mx(0, (c + l * 0.5) * 3)) * mx(0, 1 - (c - 0.1) / l) * (0.55 + 0.45 * noise(c * 8, w * 8, 6)), ab(w) - 0.42 * mx(0.1, 1 - ab(c) / l), ab(c) - l) * 0.6; }, PINE, b, true, d + 0.02);
}
function perchRock(X: number, Y: number): void {
  // (a finger of slate, whitened by birds)
  put((x, y, z) => { const a = x - X - z * 0.1, b = y - Y + z * 0.06, w = 0.42 - z * 0.1 + (h2(Math.floor(z / 0.34), 3, 61) - 0.5) * 0.1; return mx(ab(a) - w, ab(b) - w * 0.8, (ab(a) + ab(b)) * 0.7071 - w * 1.05, z - 2.1 - a * 0.7) * 0.85; }, (_x, _y, z) => (z > 1.72 ? SNOW : SLATE), round(X, Y, 0.75, 0, 2.5), true, X + Y);
  boneHeap(X + 0.55, Y + 0.5, 0.25, 5, Math.round(X), true);
}
function flat(what: string, X: number, Y: number, s: number): boolean {
  switch (what) {
    case 'snow drift': put((x, y, z) => { const a = x - X + (y - Y) * 0.3, b = y - Y, r = hy(a / 0.95, b / 0.55) + (noise(x * 2.6 + s, y * 2.6, 6) - 0.5) * 0.75 + (noise(x * 9, y * 9, 7) - 0.5) * 0.2; return mx(z - 0.17 * (1 - r * r) * (0.75 + 0.5 * noise(x * 3, y * 3, 5)), r - 1, -z) * 0.45; }, SNOW, round(X, Y, 1.05, 0, 0.24), false, 0, () => 0.3); return true;
    case 'bones and feathers': boneHeap(X, Y, 0.42, 9, s, false); feathers(X, Y, 0.7, 5, s); return true;
    case 'a dead vulture': deadBird(X, Y, s); feathers(X, Y, 1.0, 4, s); return true;
    case 'flowers in the rock': for (let i = 0; i < 16; i++) { const x0 = X + (h2(i, s, 1) - 0.5) * 1.0, y0 = Y + (h2(i, s, 2) - 0.5) * 0.8; put((x, y, z) => mx(oct(x - x0, y - y0, i % 3 ? 0.05 : 0.09), z - (i % 3 ? 0.13 : 0.07), -z), i % 3 ? SNOW : PINE, round(x0, y0, 0.1, 0, 0.14), false, 0, () => 1.4); } return true;
    case 'a coil of rope': put((x, y, z) => { const q = hy(x - X, y - Y); let e = 9; for (let k = 0; k < 3; k++) e = mn(e, hy(q - 0.24 + k * 0.012, z - 0.045 - k * 0.075) - 0.045); return mn(e, capsule(x, y, z, [X + 0.15, Y + 0.2, 0.035], [X + 0.6, Y + 0.32, 0.035], 0.036, 0.036)); }, ROPE, round(X, Y, 0.64, 0, 0.26), false); return true;
    case 'a cold hearth': case 'a cold fire': put((x, y, z) => { const q = hy(x - X, y - Y), a = Math.atan2(y - Y, x - X), i = Math.floor((a / 6.2832) * 9 + 9); return mn(mx(ab(q - 0.38) - 0.1, z - 0.14 - 0.06 * h2(i, s), ab((((a / 6.2832) * 9 + 9) % 1) - 0.5) * 0.27 - 0.1, -z), mx(q - 0.3, z - 0.02, -z)); }, (x, y) => (hy(x - X, y - Y) < 0.29 ? HOLE : STONE), round(X, Y, 0.5, 0, 0.22), false); return true;
    case 'bedroll': put((x, y, z) => mn(mx(ab(x - X) - 0.62, ab(y - Y) - 0.27, z - 0.06, -z), mx(hy(y - Y, z - 0.1) - 0.1, 9), mx(hy(x - X + 0.58, z - 0.11) - 0.11, ab(y - Y) - 0.27)), (x) => (x < X - 0.44 ? HIDE : CLOTH), round(X, Y, 0.75, 0, 0.24), false); return true;
    case 'a feather caught on the rock': feathers(X, Y, 0.05, 1, s); return true;
    default: return false;
  }
}
function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17), d = X + Y;
  if (flat(what, X, Y, s)) return;
  switch (what) {
    case 'the cliff watch-fort': return fort(X, Y);
    case "the cult's brazier": return brazier(X, Y);
    case "the cult's banner": return banner(X, Y);
    case "the cult's watchfire": put((x, y, z) => { const q = hy(x - X, y - Y), a = Math.atan2(y - Y, x - X); return mn(mx(ab(q - 0.36) - 0.09, z - 0.16, ab((((a / 6.2832) * 9 + 9) % 1) - 0.5) * 0.25 - 0.09), mx(q - 0.2, z - 0.1), beam(x, y, z, [X - 0.25, Y, 0.06], [X + 0.1, Y, 0.45], 0.05), beam(x, y, z, [X + 0.2, Y + 0.15, 0.06], [X, Y - 0.05, 0.5], 0.05)); }, (x, y, z) => (hy(x - X, y - Y) < 0.25 && z > 0.05 ? FIRE : STONE), round(X, Y, 0.5, 0, 0.55), true, d); A.lamp(X, Y, 0.3, 2, 1); return;
    case "the cult's tent": return tent(X, Y, h2(s, 90) < 0.5 ? 'x' : 'y');
    case 'the half-cut obelisk': return obelisk(X, Y, 'x', true);
    case 'the skull standard':
      put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X) - 0.38, oct(y - Y, z - 1.75, 0.035))), WOOD, [X - 0.4, Y - 0.06, 0, X + 0.4, Y + 0.06, 2.3], true, d);
      for (const [a, z0] of [[0, 2.38], [-0.34, 1.5], [0.34, 1.54]]) put(skullAt(X + a, Y + 0.04, z0, 0.16), BONE, [X + a - 0.24, Y - 0.2, z0 - 0.22, X + a + 0.24, Y + 0.28, z0 + 0.18], true, d + 0.01);
      return;
    case 'stakes': for (let i = 0; i < 6; i++) { const x0 = X - 0.65 + i * 0.26, y0 = Y + (h2(i, 3) - 0.5) * 0.1; put((x, y, z) => capsule(x, y, z, [x0, y0 - 0.2, 0], [x0 + 0.06, y0 + 0.36, 1.05], 0.055, 0.012), WOOD, [x0 - 0.1, y0 - 0.3, 0, x0 + 0.2, y0 + 0.42, 1.08], true, d); } put((x, y, z) => beam(x, y, z, [X - 0.75, Y, 0.45], [X + 0.75, Y, 0.45], 0.045), WOOD, [X - 0.8, Y - 0.1, 0.38, X + 0.8, Y + 0.1, 0.52], true, d + 0.01); return;
    case "the captives' cage": return cage(X, Y, 1.66);
    case "the cult's cage for the flock": return cage(X, Y);
    case "the cult's feather standard": return standard(X, Y);
    case "the cult's perch": return perchPost(X, Y);
    case "the cult's supply cart, gone over": return cartOver(X, Y);
    case 'a pack mule, picked clean': return mule(X, Y);
    case 'cairn': return cairn(X, Y, 1.35, 0.3);
    case 'stones stacked small': cairn(X - 0.2, Y, 0.55, 0.15); cairn(X + 0.22, Y - 0.1, 0.4, 0.13); return;
    case 'rockfall': for (let i = 0; i < 7; i++) block(X + (h2(i, s, 1) - 0.5) * 1.1, Y + (h2(i, s, 2) - 0.5) * 0.9, 0.14 + 0.22 * h2(i, s, 3), 0.2 + 0.4 * h2(i, s, 4), i * 7 + s, 0, true, SLATE, d); return;
    case 'a perching rock': return perchRock(X, Y);
    case 'a dead snag': return tree(X, Y, false);
    case 'a wind-bent pine': return tree(X, Y, true);
    case "a vulture's nest": for (const p of nest(X, Y, 0.72, 0.5, 0, s)) A.add({ ...p, stand: false }); return;
    case 'a viewing stone':
      // (a slab on two blocks, to sit on and look out; or a pillar with a hole in it to look through)
      if (h2(s, 7) < 0.6) put((x, y, z) => mn(mx(ab(x - X) - 0.68, ab(y - Y) - 0.3, ab(z - 0.5) - 0.09), mx(ab(ab(x - X) - 0.45) - 0.13, ab(y - Y) - 0.22, z - 0.42)), STONE, [X - 0.7, Y - 0.32, 0, X + 0.7, Y + 0.32, 0.6], true, d);
      else put((x, y, z) => mx(ab(x - X) - 0.32 + z * 0.05, ab(y - Y) - 0.2 + z * 0.02, z - 1.75 - (x - X) * 0.4, -(hy(x - X, z - 1.25) - 0.13)), STONE, [X - 0.36, Y - 0.24, 0, X + 0.36, Y + 0.24, 1.9], true, d);
      return;
    case 'rope rail': return railPost(X, Y, false);
    case 'rope rail, broken': return railPost(X, Y, true);
    case "the lookout's rail": return railPost(X, Y, false, POST + 0.04);
    case "the lookout's rail, broken": railPost(X, Y, true); put((x, y, z) => beam(x, y, z, [X - 0.1, Y + 0.1, 0.06], [X + 0.7, Y - 0.25, 0.06], 0.045), WOOD, [X - 0.2, Y - 0.35, 0, X + 0.8, Y + 0.2, 0.12], false); return;
    case 'a streamer on a pole': put((x, y, z) => oct(x - X, y - Y, 0.05), WOOD, round(X, Y, 0.06, 0, 3.6), true, d); put((x, y, z) => { const u = (x - X) - (y - Y); const w = (x - X) + (y - Y); return mx(ab(w + 0.12 * Math.sin(u * 3)) - 0.04, u - 2.2 + 0.3 * noise(z * 9, 2, 5), -u, ab(z - 3.35 + u * 0.12 + 0.07 * Math.sin(u * 4)) - 0.2 + u * 0.05) * 0.6; }, (x, y) => (Math.floor(((x - X) - (y - Y)) / 0.42) & 1 ? BONE : CLOTH), [X - 0.1, Y - 1.2, 2.8, X + 1.2, Y + 0.1, 3.65], true, d + 0.01); return;
    default: return; // (what hangs on the mountain: `onWall`; what the hall inside has: its own look; what can be opened: a mover)
  }
}
/** What hangs on the mountain's foot over the road: iron rings with a chain, ice, a nest stuffed in a cleft. Hung where the rock is met above the spot. */
function onWall(t: Thing): void {
  const s = Math.round(t.x * 31 + t.y * 17);
  if (t.what === 'icicles in the wall') {
    // (each from a lip of the rock where one juts out over nothing, going in from the road: the first that is met overhead)
    for (let i = 0; i < 16; i++) {
      const a = (i - 7.5) * 0.17 + (h2(i, s, 3) - 0.5) * 0.08;
      if (h2(i, s, 4) < 0.35) continue;
      let hung = false;
      for (let r = 0; r < 3.4 && !hung; r += 0.08) {
        const p = t.x + 0.6 + a - r * 0.7071, q = t.y + 0.6 - a - r * 0.7071;
        if (SL.near(p, q, 0.5) < 0.03) break;
        for (let z = 0.6; z < 3.4; z += 0.05) if (SL.near(p, q, z) < 0.03) {
          const l = (0.2 + 0.75 * h2(i, s) * h2(i, s, 2)) * mn(1, z * 0.6);
          put((x, y, c) => mx(hy(x - p, y - q) - 0.05 * mx(0, (c - z + l) / l), c - z - 0.03, z - l - c) * 0.7, SNOW, [p - 0.07, q - 0.07, z - l, p + 0.07, q + 0.07, z + 0.03], false, 0, () => 1.4);
          hung = true;
          break;
        }
      }
    }
    return;
  }
  // (from over the road toward the rock, a step at a time)
  let X = t.x, Y = t.y, z0 = 1.5;
  for (let i = 0; i < 24 && SL.near(X, Y, z0) > 0.05; i++) (X -= 0.12), (Y -= 0.12);
  if (SL.near(X, Y, z0) > 0.05 || SL.near(X - 0.1, Y - 0.1, 1.7) > 0.1) return; // (the mountain is no higher than that there)
  if (t.what === 'iron rings in the wall') { for (const a of [-0.35, 0.35]) put((x, y, z) => { const u = ((x - X - a) - (y - Y + a)) * 0.7071, w = ((x - X - a) + (y - Y + a)) * 0.7071 - 0.1; return mn(hy(hy(u, z - 1.5) - 0.13, w) - 0.03, mx(oct(u, z - 1.64, 0.05), ab(w) - 0.14)); }, IRON, round(X + a, Y - a, 0.32, 1.2, 1.8), false); put((x, y, z) => { const u = ((x - X) - (y - Y)) * 0.7071, w = ((x - X) + (y - Y)) * 0.7071 - 0.12, t0 = mx(-0.5, mn(0.5, u)); return hy(u - t0, w, z - 1.02 - t0 * t0 * 1.4) - 0.03 - 0.014 * (Math.floor(u * 11 + 50) & 1); }, IRON, round(X, Y, 0.6, 0.9, 1.5), false); return; }
  for (const p of nest(X + 0.1, Y + 0.1, 0.42, 0.3, 0, s)) A.add({ ...p, stand: false, f: (x, y, z) => (p.f as F3)(x, y, z - 1.3), v: p.v && ((x, y, z) => p.v!(x, y, z - 1.3)), box: [p.box[0], p.box[1], 1.3, p.box[3], p.box[4], p.box[5] + 1.3] });
}

// --- what can be opened, broken or trodden on; the way on ---
function breakable(kind: string, X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), b0 = round(X, Y, 0.55, 0, 1.0), r = h2(s, 77), what = kind === 'urn' ? (r < 0.55 ? 'jar' : 'basket') : r < 0.6 ? 'crate' : 'sacks';
  if (broken) return [make((x, y, z) => { let q = 9; for (let i = 0; i < 9; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.75, b = y - Y - (h2(i, s, 1) - 0.5) * 0.75, t = h2(i, s, 2) * 3, l = what === 'jar' ? 0.1 : 0.17; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - l, ab(b * Math.cos(t) - a * Math.sin(t)) - (what === 'jar' ? 0.08 : 0.045), z - 0.05 - 0.03 * (i & 1), -z)); } return q; }, what === 'jar' ? CLAY : what === 'basket' ? FEATHER : what === 'sacks' ? ROPE : WOOD, b0, false)];
  const d = X + Y;
  if (what === 'jar') return [make((x, y, z) => { const e = hy(x - X, y - Y), R = z < 0.62 ? 0.13 + 0.15 * Math.sin(mn(1, (z + 0.08) / 0.7) * 3.0) : z < 0.74 ? 0.105 : 0.14; return mn(mx(e - R, z - 0.82, -z, -mx(e - 0.09, 0.5 - z)) * 0.75, mx(ab(hy(ab(x - X - (y - Y)) * 0.7071 - 0.17, z - 0.62) - 0.1) - 0.025, ab(x - X + y - Y) * 0.7071 - 0.03)); }, CLAY, b0, true, d, (_x, _y, z) => (ab(z - 0.42) < 0.03 || ab(z - 0.5) < 0.012 ? -1.4 : 0))];
  if (what === 'basket') return [make((x, y, z) => mx(oct(x - X, y - Y, 0.2 + z * 0.16), z - 0.42, -z), ROPE, b0, true, d, (x, y, z) => ((Math.floor(z * 14) + Math.floor(Math.atan2(y - Y, x - X) * 5)) & 1 ? -0.7 : 0.4)), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.8, x0 = X + Math.cos(a) * 0.12, y0 = Y + Math.sin(a) * 0.12, l = 0.18 + 0.13 * h2(i, s); return make((x, y, z) => { const t = (z - 0.36) / l; return mx(hy(x - x0 - Math.cos(a) * t * 0.14, y - y0 - Math.sin(a) * t * 0.14) - 0.06 * mn(1, (1 - t) * 3), z - 0.36 - l, 0.36 - z) * 0.8; }, FEATHER, round(x0, y0, 0.3, 0.36, 0.36 + l), true, d + 0.01, () => (i & 1 ? 0.8 : 0)); })];
  if (what === 'crate') return [make((x, y, z) => { const a = ab(x - X), b = ab(y - Y); return mn(mx(a - 0.29, b - 0.29, z - 0.55), mx(mx(a, b) - 0.33, 0.23 - mn(a, b), z - 0.59), mx(mx(a, b) - 0.33, mn(ab(z - 0.05), ab(z - 0.54)) - 0.05)); }, WOOD, b0, true, d)];
  return [make((x, y, z) => { let q = 9; for (const [a, b, r0] of [[-0.18, 0.06, 0.21], [0.18, 0.09, 0.2], [0, -0.14, 0.23]]) { const p = hy(x - X - a, y - Y - b); q = mn(q, mx(p - r0 * (z < 0.33 ? 1 : 1 - (z - 0.33) * 4.2), z - 0.44), mx(p - 0.07 - (z - 0.44) * 0.4, ab(z - 0.49) - 0.07)); } return q * 0.7; }, ROPE, b0, true, d)];
}
/** SPIKES in the road (solid_place.gd show_trap): an iron plate in it with nine holes; down, two of them about to come, up to their height. */
function trapSteps(h: { x: number; y: number; w: number; h: number }): Put[][] {
  const near3 = (a: number): number => a - mx(-1, mn(1, Math.round(a * 3))) / 3, steps: Put[][] = [];
  for (let k = 0; k <= 6; k++) {
    const L: Put[] = [], up = k === 0 ? 0 : k < 3 ? 0.05 + 0.06 * k : (0.74 * (k - 2)) / 4;
    for (let j = h.y; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) {
      const X = i + 0.5, Y = j + 0.5, b = (z: number): number[] => [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, z], hole = (x: number, y: number): number => hy(near3(x - X), near3(y - Y)) - 0.1;
      L.push(make((x, y, z) => mx(ab(x - X) - 0.49, ab(y - Y) - 0.49, z - 0.03, -z), (x, y) => (hole(x, y) < 0 ? HOLE : IRON), b(0.04), k > 2, X + Y - (k > 2 ? 0.5 : 0), (x, y) => (ab(ab(x - X) - 0.45) < 0.02 || ab(ab(y - Y) - 0.45) < 0.02 ? -2.4 : -1.7)));
      if (up) L.push(make((x, y, z) => mx(hy(near3(x - X), near3(y - Y)) - 0.066 * mn(1, ((up - z) / 0.74) * 2.6 + 0.1), z - up, -z), BONE, b(up), k > 2, X + Y, () => 1.6));
    }
    steps.push(L);
  }
  return steps;
}
/** THE WAYPOINT'S DAIS: a worn round of slate, its rings and its eight strokes burning cyan, the friend's own light. */
function dais(X: number, Y: number): void {
  const ring = (a: number, b: number): number => { const r = hy(a, b), th = Math.atan2(b, a), k = th / 0.7854 - Math.round(th / 0.7854), v = ab(k) * 0.7854 * r; return mn(ab(r - 0.92) - 0.035, ab(r - 0.3) - 0.03, mx(v - 0.028, 0.42 - r, r - 0.74), hy(r - 0.78, v) - 0.065); };
  put((x, y, z) => { const r = hy(x - X, y - Y); return mn(mx(r - 1.08, z - 0.09, -z), mx(r - 1.2, z - 0.04, -z)); }, (x, y, z) => (z > 0.075 && ring(x - X, y - Y) < 0 ? CYAN : STONE), round(X, Y, 1.22, 0, 0.1), false, 0, (x, y) => (ring(x - X, y - Y) < 0.05 ? -1.6 : -0.6));
}
/** THE CHIMNEY under her nest: a crack in the eyrie's floor that goes down through the mountain, iron rungs in its side. How dark it is at a spot is what the eye meets
 *  in it: its far side, the deeper the darker (HOLE's own tone: `holeTone`). */
let crack: { x: number; y: number; along: 'x' | 'y'; s: number } | null = null;
const inCrack = (x: number, y: number): number => { if (!crack) return 9; const c = crack, u = (c.along === 'x' ? x - c.x : y - c.y) * c.s, w = c.along === 'x' ? y - c.y : x - c.x, bend = 0.12 * Math.sin(u * 3 + 1) + 0.06 * Math.sin(u * 7.3); return mx(ab(w - bend) - 0.5 * mn(1, (1.45 - ab(u)) * 1.5), ab(u) - 1.45); };
export function holeTone(x: number, y: number, z: number): number {
  if (!crack || z > 0.05 || inCrack(x, y) > 0.05) return 0.2;
  for (let t = 0.05; t < 4; t += 0.05) if (inCrack(x - A.K * t, y - A.K * t) > -0.01) {
    const u = crack.along === 'x' ? x : y, rung = ab(((t / 0.36) % 1) - 0.5) < 0.13 && ab(u - A.K * t - (crack.along === 'x' ? crack.x : crack.y)) < 0.3;
    return mx(0.1, 6.2 - t * 2.4 + (rung ? 2 : 0) + (noise(u * 4, t * 5, 7) - 0.5) * 1.2);
  }
  return 0;
}
function wayOn(o: { ref: { x: number; y: number }; dir: string }): Mover {
  const along: 'x' | 'y' = o.dir[0] === 'x' ? 'x' : 'y', s = o.dir[1] === '+' ? 1 : -1, X = o.ref.x + 0.5 + (along === 'x' ? -s : 0), Y = o.ref.y + 0.5 + (along === 'y' ? -s : 0);
  crack = { x: X, y: Y, along, s };
  const hole = make((x, y, z) => mx(inCrack(x, y), z - 0.012, -z) * 0.7, HOLE, round(X, Y, 1.7, 0, 0.02), false), d = X + Y;
  // (two posts of driftwood at its head, a rope between them and down)
  const posts = (): Put[] => { const p = (a: number, b: number): number[] => (along === 'x' ? [X + s * a, Y + b] : [X + b, Y + s * a]), [ax, ay] = p(1.55, -0.62), [bx, by] = p(1.55, 0.62); return [make((x, y, z) => mn(beam(x, y, z, [ax, ay, 0], [ax + 0.05, ay, 1.2], 0.07), beam(x, y, z, [bx, by, 0], [bx - 0.04, by, 1.3], 0.075)), WOOD, [mn(ax, bx) - 0.15, mn(ay, by) - 0.15, 0, mx(ax, bx) + 0.15, mx(ay, by) + 0.15, 1.32], true, ax + ay), make((x, y, z) => mn(capsule(x, y, z, [ax, ay, 0.95], [X, Y, 0.1], 0.03, 0.03), capsule(x, y, z, [bx, by, 1.0], [X, Y, 0.1], 0.03, 0.03)), ROPE, [mn(ax, bx, X) - 0.05, mn(ay, by, Y) - 0.05, 0, mx(ax, bx, X) + 0.05, mx(ay, by, Y) + 0.05, 1.05], true, ax + ay + 0.01)]; };
  return { kind: 'onward', i: 0, x: X, y: Y, steps: [nest(X, Y, 1.27, 1.0, 0, 9), [hole, ...nest(X, Y, 1.27, 1.0, 0.45, 9)], [hole, ...nest(X, Y, 1.27, 1.0, 0.75, 9)], [hole, ...nest(X, Y, 1.35, 0.9, 0.92, 9), ...posts()], [hole, ...posts()]] } as Mover;
}
/** THE BRIDGE FALLEN AWAY: it hangs from its two posts at the road's edge down the cliff, boards gone out of it, and the cart that was on it hangs in its ropes; it
 *  still swings. `k` -1 to 1: which way it is out. (X, Y) at the edge; it hangs before the cliff (`out`). */
function bridge(X: number, Y: number, k: number): Put[] {
  const L: Put[] = [], e = 0.7071, at = (u: number, t: number): number[] => { const sw = k * 0.5 * (t / 4) * (t / 4) * 1.6, o = 0.42 + 0.35 * mn(1, t / 0.6) + t * 0.05; return [X + (u + sw) * e + o * e, Y - (u + sw) * e + o * e, 0.55 - t]; }, box2 = [X - 1.6, Y - 1.8, -4.4, X + 2.4, Y + 2.2, 0.7];
  for (const u of [-0.52, 0.52]) for (let i = 0; i < 9; i++) { const p = at(u, i * 0.5), q = at(u, i * 0.5 + 0.5); L.push(make((x, y, z) => capsule(x, y, z, p, q, 0.034, 0.034), ROPE, [mn(p[0], q[0]) - 0.05, mn(p[1], q[1]) - 0.05, q[2] - 0.05, mx(p[0], q[0]) + 0.05, mx(p[1], q[1]) + 0.05, p[2] + 0.05], false, 0, () => 0.6)); }
  for (let i = 1; i < 16; i++) { if ([4, 5, 9, 12].includes(i)) continue; const a = at(-0.56, i * 0.285), b = at(i === 7 ? 0.1 : 0.56, i * 0.285 + (h2(i, 5) - 0.5) * 0.14 + (i === 7 ? 0.35 : 0)); L.push(make((x, y, z) => beam(x, y, z, a, b, 0.06), WOOD, [mn(a[0], b[0]) - 0.1, mn(a[1], b[1]) - 0.1, mn(a[2], b[2]) - 0.1, mx(a[0], b[0]) + 0.1, mx(a[1], b[1]) + 0.1, mx(a[2], b[2]) + 0.1], false, 0, () => (h2(i, 6) - 0.5) * 1.6)); }
  // (the cart, nose down in the ropes)
  const c = at(0.05, 3.3), u0 = (x: number, y: number): number => ((x - c[0]) - (y - c[1])) * e, w0 = (x: number, y: number): number => ((x - c[0]) + (y - c[1])) * e - 0.3, tl = 0.5 + k * 0.12, ct = Math.cos(tl), st = Math.sin(tl);
  L.push(make((x, y, z) => { const p = u0(x, y), q = w0(x, y), r = z - c[2], u = p * ct + r * st, v = -p * st + r * ct; return mn(mx(ab(u) - 0.62, ab(q) - 0.36, ab(v) - 0.26, -mx(ab(u) - 0.55, ab(q) - 0.29, -0.18 - v)), beam(u, q, v, [0.6, 0.2, -0.1], [1.25, 0.2, -0.3], 0.045)); }, WOOD, [c[0] - 1.3, c[1] - 1.3, c[2] - 1, c[0] + 1.5, c[1] + 1.5, c[2] + 1], false, 0, (x, y, z) => (ab((((z - c[2]) * ct - u0(x, y) * st) / 0.19 + 20.5) % 1 - 0.5) > 0.42 ? -1.2 : 0.2)));
  for (const a of [-0.4, 0.4]) L.push(make((x, y, z) => { const p = u0(x, y), q = w0(x, y), r = z - c[2], u = p * ct + r * st - a, v = -p * st + r * ct + 0.26, R = hy(u, v), an = Math.atan2(v, u) + k; return mx(ab(ab(q) - 0.43) - 0.04, mn(ab(R - 0.3) - 0.04, mx(R - 0.3, ab(((an / 6.2832) * 8 + 8.5) % 1 - 0.5) * R * 0.785 - 0.022), R - 0.07)); }, WOOD, [c[0] - 1.2, c[1] - 1.2, c[2] - 1, c[0] + 1.4, c[1] + 1.4, c[2] + 0.8], false, 0, () => 0.5));
  void box2;
  return L;
}
export const BEATS = 7;
/** Where the road's edge lies open to the eye near a place, for the bridge: the nearest spot of it that falls sheer. */
export function edgeNear(x0: number, y0: number, R: number, open: (x: number, y: number) => boolean): number[] | null {
  let best: number[] | null = null, least = 1e9;
  for (let y = y0 - R; y <= y0 + R; y += 0.25) for (let x = x0 - R; x <= x0 + R; x += 0.25) {
    if (!isFloor(Math.floor(x), Math.floor(y)) || G.floorLine(x, y) < -0.5 || G.floorLine(x, y) > -0.3) continue;
    let ok = true;
    for (const u of [-1.6, -0.8, 0, 0.8, 1.6]) for (const o of [0.9, 1.8, 2.8]) if (!open(x + (u + o) * 0.7071, y + (o - u) * 0.7071)) ok = false;
    const q = hy(x - x0, y - y0);
    if (ok && q < least) (least = q), (best = [x, y]);
  }
  return best;
}

/** Broken slate slid down against the mountain's foot: flat leaves on one another, the big ones furthest out. Out of such the small ones come. */
export function scree(X: number, Y: number, R: number, s: number): void {
  put((x, y, z) => { const r = hy(x - X, y - Y); return mx((z - R * 0.42 * (1 - r / R) - 0.05 * noise(x * 5, y * 5, s)) * 0.7, r - R, -z); }, SLATE, round(X, Y, R, 0, R * 0.5), false, 0, (x, y) => (noise(x * 6, y * 6, 8) - 0.5) * 1.8);
  for (let i = 0; i < 26; i++) {
    const a = h2(i, s, 51) * 6.283, q = R * (0.1 + 1.0 * Math.sqrt(h2(i, s, 52))), r = 0.07 + 0.13 * h2(i, s, 53) * (0.5 + q / R), x0 = X + Math.cos(a) * q, y0 = Y + Math.sin(a) * q, z0 = mx(0, R * 0.42 * (1 - q / R)) + 0.03, t = h2(i, s, 54) * 3, c = Math.cos(t), g = Math.sin(t), l = (h2(i, s, 55) - 0.5) * 0.7;
    put((x, y, z) => { const u = (x - x0) * c + (y - y0) * g, w = -(x - x0) * g + (y - y0) * c; return mx(ab(u) - r * 1.4, ab(w) - r, ab(z - z0 - u * l) - 0.045, (ab(u) + ab(w)) * 0.7071 - r * 1.35); }, h2(i, s, 56) < 0.14 ? SNOW : SLATE, [x0 - r * 1.7, y0 - r * 1.7, 0, x0 + r * 1.7, y0 + r * 1.7, z0 + 0.3], false, 0, () => (h2(i, s, 57) - 0.3) * 1.8);
  }
}

/** All of it stood in the place; what moves, handed back. */
export function stand(q: Q, spots: { bridge: number[] | null; hoard: number[] | null }): { movers: Mover[]; more: Record<string, unknown> } {
  const L = q.layout as any;
  const inside = (t: Thing): boolean => q.holds.holds.some((h: any) => t.x > h.inside.x - 5 && t.x < h.inside.x + h.inside.w + 5 && t.y > h.inside.y - 7 && t.y < h.way.y + h.way.h + 4);
  const T = q.things.filter((t) => !inside(t));
  for (const t of T) { if (/ in the wall$/.test(t.what)) { onWall(t); continue; } one = A.objsNow().length + 1 + A.W * A.H; sized = SIZE[t.what] ? [t.x, t.y, SIZE[t.what]] : null; thing(t); one = 0; sized = null; }
  // (ropes from post to post, where two stand near enough)
  const rail = T.filter((t) => t.what === 'rope rail' || t.what === "the lookout's rail"), tied = new Set<string>();
  rail.forEach((a, i) => { const near = rail.map((b, j) => [hy(a.x - b.x, a.y - b.y), j]).filter(([l, j]) => j !== i && l < 1.9).sort((p, r) => p[0] - r[0]).slice(0, 2); for (const [, j] of near) { const k = i < j ? `${i},${j}` : `${j},${i}`; if (!tied.has(k)) (tied.add(k), ropes([a.x, a.y], [rail[j].x, rail[j].y])); } });
  if (spots.hoard) hoard(spots.hoard[0], spots.hoard[1], 5);
  if (L.waypoint) dais(L.waypoint.x, L.waypoint.y);
  const movers: Mover[] = [];
  for (const p of L.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [chest(p.x, p.y, false), chest(p.x, p.y, true)] : [breakable(p.kind, p.x, p.y, false), breakable(p.kind, p.x, p.y, true)] } as Mover);
  (L.hazards as any[]).forEach((h, i) => movers.push({ kind: 'trap', i, x: h.x + h.w / 2, y: h.y + h.h / 2, steps: trapSteps(h) } as Mover));
  for (const h of q.holds.holds) movers.push({ kind: 'hold', i: h.n, x: h.gx, y: h.gy, steps: [[...gateLeaf(h.gx, h.gy, false), ...altar(h.altar.x, h.altar.y)], gateLeaf(h.gx, h.gy, true)] } as Mover);
  movers.push(wayOn(L.ways.a1.way));
  if (spots.bridge) {
    const [X, Y] = spots.bridge;
    for (const u of [-0.52, 0.52]) { const x0 = X + u * 0.7071 + 0.12, y0 = Y - u * 0.7071 + 0.12; put((x, y, z) => mn(mx(ab(x - x0) - 0.1, ab(y - y0) - 0.1, z - 1.15), mx(ab(x - x0) - 0.13, ab(y - y0) - 0.13, ab(z - 0.62) - 0.07)), WOOD, round(x0, y0, 0.14, 0, 1.16), true, x0 + y0); }
    movers.push({ kind: 'bridge', i: 0, x: X, y: Y, steps: Array.from({ length: BEATS }, (_, i) => bridge(X, Y, (i / (BEATS - 1)) * 2 - 1)) } as Mover);
  }
  return { movers, more: { marks: L.waypoint ? [[L.waypoint.x, L.waypoint.y]] : [] } };
}
