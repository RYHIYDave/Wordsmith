// WHAT STANDS IN THE PINEWOOD (floor 9; pinewood_anew.ts is its light, its ground and its trees): every thing the game's own dresser laid, by
// name (tools/floor9_things.json); the wood round it, tree by tree; the great thing and the three smaller; the two lairs; what moves.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';
import * as P from './pinewood_anew';
import type { Land9, Put } from './pinewood_anew';
import { BARK, BARKD, BERRY, BONE, BRASS, CAMP, DEAD, EARTH, FERN, FIRE, GLADE, GRASS, HALL, HEART, HIDE, IRON, LITTER, MOSS, PALE, RIVER, SERE, STONE, VIOLET, WOOD, YARD, ab, allowed, barkOf, clawed, death, far, fr, gathered, inGrove, hollowTrunk, hy, low, mn, mx, pine, put } from './pinewood_anew';

type V3 = number[];
const F = Math.SQRT1_2;
/** A square beam between two places. */
const beam = (x: number, y: number, z: number, a: V3, b: V3, r: number): number => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = hy(ux, uy, uz), px = x - a[0], py = y - a[1], pz = z - a[2], t = (px * ux + py * uy + pz * uz) / l;
  const fx = px - (ux * t) / l, fy = py - (uy * t) / l, fz = pz - (uz * t) / l;
  return mx(mx(ab(fx), ab(fy), ab(fz)) * 0.9 + hy(fx, fy, fz) * 0.1 - r, -t, t - l) * 0.85;
};
/** A shape told in its own way: u along it, w across; turned by `t`. */
const turned = (X: number, Y: number, t: number) => (f: F3): F3 => { const c = Math.cos(t), s = Math.sin(t); return (x, y, z) => f((x - X) * c + (y - Y) * s, -(x - X) * s + (y - Y) * c, z); };
const round = (X: number, Y: number, r: number, h: number, z0 = 0): number[] => [X - r, Y - r, z0, X + r, Y + r, h];
/** The cult's shrieking skull, flat, half a unit high (the quarry's, quarry_anew.ts). */
const skullOn = (a0: number, z: number): boolean => {
  const a = ab(a0);
  if (z > 0.02 ? hy(a / 0.21, (z - 0.02) / 0.25) > 1 : a > 0.19 + z * 0.24 || z < -0.32) return false;
  if (hy((a - 0.092) / 0.062, (z - 0.035 + a * 0.35) / 0.072) < 1) return false;
  return !(z < -0.085 && z > -0.275 && a < 0.07 + z * 0.08);
};
const grain = (u: number, z: number, s: number): number => (fr(z / 0.13 + 0.15 * Math.sin(u * 3 + s)) < 0.25 ? -0.7 : 0.15);

// --- the wood's own things ---
/** A pine that lies: its trunk from one place to another, stubs of boughs on it. */
function lying(ax: number, ay: number, bx: number, by: number, r: number, s: number, stand: boolean, d = (ax + ay + bx + by) / 2, z0 = 0): void {
  const l = hy(bx - ax, by - ay), t = Math.atan2(by - ay, bx - ax), V = turned(ax, ay, t), m = barkOf((ax + bx) / 2, (ay + by) / 2);
  const stubs = Array.from({ length: Math.floor(l / 0.7) }, (_, i) => { const u = 0.6 + i * 0.7, q = (h2(i, s, 1) - 0.5) * 2.4, o = 0.28 + 0.3 * h2(i, s, 2); return [[u, 0, z0 + r], [u + 0.18, Math.sin(q) * (r + o), z0 + r + Math.cos(q) * (r + o)]]; });
  const x0 = mn(ax, bx) - r - 0.6, x1 = mx(ax, bx) + r + 0.6, y0 = mn(ay, by) - r - 0.6, y1 = mx(ay, by) + r + 0.6;
  put(V((u, w, z) => { const rr = r * (1 - (0.45 * u) / l); let e = mx(hy(w, z - z0 - rr) - rr, -u, u - l); for (const q of stubs) e = mn(e, capsule(u, w, z, q[0], q[1], 0.05, 0.025)); return e * 0.92; }),
    (x, y, z) => { const c = Math.cos(t), q = Math.sin(t), u = (x - ax) * c + (y - ay) * q; return u < 0.03 || u > l - 0.03 ? WOOD : z > z0 + r * 1.2 && m === BARK && noise(x * 1.7, y * 1.7, s) > 0.5 ? MOSS : m; }, [x0, y0, z0, x1, y1, z0 + r * 2 + 0.55], stand, d,
    V((u, w, z) => (u < 0.03 ? (fr(hy(w, z - z0 - r) * 10) < 0.3 ? -0.7 : 0.4) : fr(Math.atan2(w, z - z0 - r) * 1.9 + 9) < 0.18 ? -1.1 : fr(u * 1.8 + 3 * h2(Math.floor(Math.atan2(w, z - z0 - r) * 1.9 + 9), s)) < 0.1 ? -0.9 : 0.1)));
}
/** THE FALLEN GIANT over the river: a pine as thick as a man is high, and its roots torn up with the ground in them, a wall as high as a house. */
function giant(ax: number, ay: number, bx: number, by: number, s: number, stand: boolean): void {
  lying(ax, ay, bx, by, 0.5, s, stand, undefined, 0.12);
  const t = Math.atan2(by - ay, bx - ax), V = turned(ax, ay, t), R: V3[][] = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4 + s, q = 0.7 + 0.35 * h2(i, s, 3), l = q + 0.5 + 0.5 * h2(i, s, 4); return [[-0.1, Math.cos(a) * 0.4, 1.0 + Math.sin(a) * 0.4], [-0.2 - 0.25 * h2(i, s, 5), Math.cos(a) * q, 1.0 + Math.sin(a) * q], [-0.05 - 0.6 * h2(i, s, 6), Math.cos(a + 0.4) * l, 1.0 + Math.sin(a + 0.4) * l]]; });
  put(V((u, w, z) => { const an = Math.atan2(z - 1.0, w); let e = mx(ab(u + 0.12) - 0.2 - 0.1 * Math.sin(an * 5 + s), hy(w, z - 1.0) - 1.15 - 0.16 * Math.sin(an * 4 + s) - 0.1 * Math.sin(an * 9), -z); for (const q of R) e = mn(e, capsule(u, w, z, q[0], q[1], 0.13, 0.09), capsule(u, w, z, q[1], q[2], 0.09, 0.025)); return e * 0.8; }),
    (x, y, z) => { const c = Math.cos(t), q = Math.sin(t), u = (x - ax) * c + (y - ay) * q, w = -(x - ax) * q + (y - ay) * c; let e = 9; for (const k of R) e = mn(e, capsule(u, w, z, k[0], k[1], 0.13, 0.09), capsule(u, w, z, k[1], k[2], 0.09, 0.025)); return e < 0.03 ? barkOf(ax, ay) : z < 1.9 && noise(x * 4, z * 4, s) > 0.72 ? STONE : EARTH; },
    [ax - 2.1, ay - 2.1, 0, ax + 2.1, ay + 2.1, 3.1], stand, ax + ay, (x, y, z) => (noise((x - y) * 2.6, z * 2.6, s) - 0.5) * 1.6 - 0.3);
}
/** THE HUNTER'S CABIN, and the pine that has grown straight up through its roof. */
function cabin(X: number, Y: number, s: number, stand: boolean): void {
  const rx = 1.35, ry = 1.05, H = 1.35, d = X + Y + ry * 0.4;
  put((x, y, z) => {
    const a = x - X, b = y - Y, log = 0.045 * ab(fr(z / 0.27) - 0.5) * 2, wall = mx(ab(a) - rx + log, ab(b) - ry + log, z - H - mx(0, ry - ab(b)) * 0.62), inn = mx(ab(a) - rx + 0.16, ab(b) - ry + 0.16, 0.05 - z);
    let e = mx(wall, -inn);
    // (its door hangs open to us, its window is broken)
    e = mx(e, -mx(ab(a + 0.45) - 0.34, 0.5 - b, z - 1.12), -mx(ab(b - 0.1) - 0.24, 0.6 - a, ab(z - 0.85) - 0.2));
    for (const [p, q] of [[1, 1], [1, -1], [-1, 1]]) e = mn(e, mx(ab(a - p * (rx + 0.1)) - 0.14, ab(b - q * (ry - 0.1)) - 0.1, z - H, 0.1 - ab(fr(z / 0.54) - 0.5) * 0.4));
    return mn(e, mx(ab(b - ry - 0.18) - 0.03, ab(a + 0.03 + (b - ry - 0.18) * 0.2) - 0.05, z - 0.0), beam(a, b, z, [-0.1, ry, 0.56], [0.12, ry + 0.52, 0.56], 0.05)) * 0.9;
  }, (x, y, z) => (ab(x - X) < rx - 0.12 && ab(y - Y) < ry - 0.12 && z < H + 0.5 ? HEART : z < 0.2 ? STONE : WOOD), [X - rx - 0.3, Y - ry - 0.3, 0, X + rx + 0.3, Y + ry + 0.7, 2.05], stand, d, (x, y, z) => (z < 0.2 ? -1.4 : fr(z / 0.27) < 0.17 ? -1.2 : (h2(Math.floor(z / 0.27), 1, s) - 0.5) * 0.7 + 0.1 + (noise((x - y) * 1.2, z * 7, s) > 0.66 ? -0.4 : 0)));
  const hole = (x: number, y: number): number => hy(x - X - 0.35, (y - Y + 0.1) * 0.9) - 0.42 - 0.1 * Math.sin(Math.atan2(y - Y, x - X) * 5);
  put((x, y, z) => { const b = ab(y - Y), t = 2.06 - b * 0.62, sag = 0.12 * Math.cos((x - X) * 1.1); return mx(mx(ab(z - t + sag) - 0.05, ab(x - X) - rx - 0.22, b - ry - 0.26) * 0.85, -hole(x, y)); }, (x, y) => (noise(x * 1.3, y * 1.3, s) > 0.52 ? MOSS : WOOD), [X - rx - 0.24, Y - ry - 0.3, 1.0, X + rx + 0.24, Y + ry + 0.3, 2.2], stand, d + 0.02,
    (x, y) => (fr(ab(y - Y) / 0.24) < 0.2 ? -1 : fr(x / 0.3 + (Math.floor(ab(y - Y) / 0.24) & 1) * 0.5) < 0.12 ? -0.7 : (h2(Math.floor(x / 0.3), Math.floor(ab(y - Y) / 0.24), s) - 0.5) * 0.8));
  pine(X + 0.35, Y - 0.1, 5.0, 0.47, s + 3, stand, 0, undefined, d + 0.04);
}
/** A deer that stands, side on to us: a deep chest, haunches, thin legs that bend at the hock, a neck that goes up from the shoulder, long ears, a white tail; its head turned
 *  to us, or down in the grass. `t` which way it stands, `k` how big. */
function deer(X: number, Y: number, t: number, up: boolean, horns: boolean, k: number): Put[] {
  const V = turned(X, Y, t), side = Math.cos(t) - Math.sin(t) > 0 ? 1 : -1; // (which of its sides is ours)
  const H: V3 = up ? [0.66, 0.05 * side, 1.52] : [0.86, 0.02, 0.36], N: V3 = up ? [0.76, 0.24 * side, 1.4] : [1.0, 0.04, 0.13];
  const body = (u: number, w: number, z: number): number => mn(
    hy((u - 0.26) / 0.3, w / 0.17, (z - 0.92) / 0.27) * 0.2 - 0.2, hy((u + 0.36) / 0.29, w / 0.18, (z - 0.95) / 0.26) * 0.2 - 0.2, capsule(u, w, z, [-0.36, 0, 0.98], [0.28, 0, 0.97], 0.17, 0.17));
  const neck = (u: number, w: number, z: number): number => mn(capsule(u, w, z, [0.36, 0, 0.98], [(0.36 + H[0]) / 2 + (up ? 0.06 : 0.1), 0, (0.98 + H[2]) / 2], 0.15, 0.1), capsule(u, w, z, [(0.36 + H[0]) / 2 + (up ? 0.06 : 0.1), 0, (0.98 + H[2]) / 2], H, 0.1, 0.08));
  const head = (u: number, w: number, z: number): number => mn(capsule(u, w, z, H, N, 0.09, 0.05), ...[-1, 1].map((q) => capsule(u, w, z, [H[0] - 0.03, H[1] + q * 0.06, H[2] + 0.05], up ? [H[0] - 0.1 + 0.02 * q, H[1] + q * 0.24, H[2] + 0.19] : [H[0] - 0.16, H[1] + q * 0.18, H[2] + 0.12], 0.045, 0.012)));
  const legs = (u: number, w: number, z: number): number => { let e = 9; for (const [a, b, s] of [[0.34, 0.09, 0], [0.24, -0.09, 0], [-0.44, 0.1, 1], [-0.34, -0.1, 1]]) e = mn(e, s ? mn(capsule(u, w, z, [a + 0.05, b, 0.86], [a + 0.08, b, 0.56], 0.13, 0.055), capsule(u, w, z, [a + 0.08, b, 0.56], [a - 0.05, b, 0.4], 0.05, 0.034), capsule(u, w, z, [a - 0.05, b, 0.4], [a, b, 0.03], 0.034, 0.03)) : mn(capsule(u, w, z, [a, b, 0.8], [a + 0.01, b, 0.42], 0.075, 0.036), capsule(u, w, z, [a + 0.01, b, 0.42], [a, b, 0.03], 0.034, 0.03))); return e; };
  const tail = (u: number, w: number, z: number): number => mn(capsule(u, w, z, [-0.63, 0, 1.06], [-0.72, 0, 0.86], 0.06, 0.03));
  const antler = (u: number, w: number, z: number): number => { let e = 9; if (horns) for (const q of [-1, 1]) for (const [a, b] of [[[0, 0.05, 0.06], [-0.16, 0.22, 0.34]], [[-0.16, 0.22, 0.34], [0.0, 0.34, 0.66]], [[-0.1, 0.16, 0.24], [0.13, 0.24, 0.4]], [[-0.13, 0.27, 0.46], [-0.26, 0.36, 0.62]]]) e = mn(e, capsule(u, w, z, [H[0] + a[0], H[1] + q * a[1], H[2] + a[2]], [H[0] + b[0], H[1] + q * b[1], H[2] + b[2]], 0.028, 0.016)); return e; };
  const S3 = (f: F3): F3 => V((u, w, z) => f(u / k, w / k, z / k) * k), m: F3 = V((u, w, z) => { const a = u / k, b = w / k, c = z / k; return tail(a, b, c) < 0.02 || (a < -0.56 && c > 0.72) ? PALE : antler(a, b, c) < 0.015 ? BONE : hy(a - N[0], b - N[1], c - N[2]) < 0.075 ? IRON : c < 0.74 && body(a, b, c) < 0.04 && ab(a) < 0.3 ? PALE : HIDE; });
  return [{ f: S3((u, w, z) => mn(body(u, w, z), neck(u, w, z), head(u, w, z), legs(u, w, z), tail(u, w, z), antler(u, w, z)) * 0.8), m, v: V((u, w, z) => { const c = z / k; return c < 0.46 ? -1.5 : (c < 0.8 ? -0.8 : -0.35) + (h2(Math.floor(u / k * 11), Math.floor(c * 11 + w * 3), 3) > 0.9 && c > 0.95 && u < 0.3 * k ? 1.3 : 0); }), stand: false, d: X + Y, box: round(X, Y, 1.15 * k, 2.25 * k) }];
}

// --- the cult's ---
function banner(X: number, Y: number): void {
  put((x, y, z) => mn(oct(x - X, y - Y, 0.045), mx(ab(x - X - 0.32) - 0.42, oct(y - Y, z - 2.6, 0.035))), WOOD, [X - 0.15, Y - 0.06, 0, X + 0.76, Y + 0.06, 2.75], true, X + Y);
  put((x, y, z) => mx(ab(x - X - 0.36) - 0.3, ab(y - Y - 0.03 * Math.sin(x * 14 + z * 2)) - 0.02, z - 2.56, 0.8 + 0.4 * noise(x * 8, 3, 5) - z) * 0.8, (x, _y, z) => (skullOn((x - X - 0.36) * 0.8, (z - 1.95) * 0.7) ? BONE : VIOLET), [X + 0.04, Y - 0.07, 0.75, X + 0.68, Y + 0.07, 2.58], true, X + Y + 0.02);
}
function brazier(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.15 + (z - 0.72) * 0.55), 0.72 - z, z - 0.98); for (let k = 0; k < 3; k++) q = mn(q, capsule(a, b, z, [Math.cos(k * 2.1) * 0.1, Math.sin(k * 2.1) * 0.1, 0.78], [Math.cos(k * 2.1) * 0.3, Math.sin(k * 2.1) * 0.3, 0], 0.03, 0.03)); return q; }, (x, y, z) => (z > 0.93 && hy(x - X, y - Y) < 0.24 ? FIRE : IRON), round(X, Y, 0.36, 1), true, X + Y);
  A.lamp(X, Y, 1.1, 1.2, 1);
}
function tent(X: number, Y: number, along: boolean, k = 0.84, m = VIOLET, mark = true, stand = true): void {
  const V0 = turned(X, Y, along ? 0 : Math.PI / 2), V = (f: F3): F3 => V0((u, w, z) => f(u / k, w / k, z / k) * k), M = (f: F3): F3 => V0((u, w, z) => f(u / k, w / k, z / k));
  put(V((u, w, z) => mx(ab(u) - 0.95, (ab(w) * 1.35 + z - 1.5 + 0.06 * Math.sin(u * 5)) * 0.58, -mx(ab(w) * 1.7 + z - 1.05, 0.7 - u))), M((u, w, z) => (ab(w) * 1.7 + z < 1.06 && u > 0.68 ? HEART : mark && skullOn(u * 0.62 + 0.05, (z - 0.82) * 0.62) ? BONE : m)), round(X, Y, 1.2 * k, 1.55 * k), stand, X + Y, M((u, w) => (fr(u * 1.6 + 0.2 * Math.sin(w * 4)) < 0.2 ? -0.8 : 0.15)));
  put(V((u, w, z) => mx(mn(ab(u - 0.95), ab(u + 0.95)) - 0.04, ab(ab(w) * 1.35 + z - 1.52) * 0.58 - 0.035, z - 1.85)), WOOD, round(X, Y, 1.3 * k, 1.85 * k), stand, X + Y + 0.02);
}
/** The great tent of the siege: a round one, on one pole, higher than the rest; its flap thrown back. */
function siegeTent(X: number, Y: number, stand: boolean): void {
  const H = 1.8, R = 1.0, F3a = (x: number, y: number): number => Math.atan2((y - Y) - (x - X), (x - X) + (y - Y)); // (0 toward us)
  put((x, y, z) => { const q = hy(x - X, y - Y), an = F3a(x, y), r = R * (1 - z / H) + 0.05 * mx(0, 0.5 - z) + 0.035 * Math.cos(an * 9) * mn(1, z * 2 + 0.3); return mx((q - r) * 0.86, -z, -mx(ab(an) * mx(q, 0.3) - 0.26 + z * 0.2, r * 0.45 - q, z - 1.0)); }, (x, y, z) => { const an = F3a(x, y), q = hy(x - X, y - Y); return ab(an) * mx(q, 0.3) < 0.26 - z * 0.2 && z < 1.0 && q < R * (1 - z / H) - 0.06 ? HEART : z < 0.12 ? HIDE : skullOn((ab(an) - 0.95) * 0.8, (z - 0.72) * 0.8) ? BONE : VIOLET; }, round(X, Y, 1.4, H), stand, X + Y, (x, y) => (fr(F3a(x, y) * 1.43 + 0.5) < 0.16 ? -0.9 : 0.1));
  put((x, y, z) => mn(mx(hy(x - X, y - Y) - 0.045, z - H - 0.22), mx(hy(x - X, y - Y) - 0.09, ab(z - H + 0.08) - 0.05)), WOOD, [X - 0.12, Y - 0.12, H - 0.3, X + 0.12, Y + 0.12, H + 0.22], stand, X + Y + 0.01);
}
function fireRing(X: number, Y: number, cold: boolean, r = 0.34): void {
  put((x, y, z) => { const q = hy(x - X, y - Y), a = Math.atan2(y - Y, x - X); return mn(mx(ab(q - r) - 0.09, z - 0.15, ab(fr((a / 6.2832) * 9 + 9) - 0.5) * 0.24 - 0.09), mx(q - r * 0.6, z - 0.08), capsule(x, y, z, [X - r * 0.8, Y - 0.1, 0.08], [X + r * 0.5, Y + 0.08, 0.2], 0.05, 0.04), capsule(x, y, z, [X + 0.1, Y - r * 0.7, 0.08], [X - 0.1, Y + r * 0.6, 0.22], 0.05, 0.04)); }, (x, y, z) => { const q = hy(x - X, y - Y); return q > r - 0.1 ? STONE : z > 0.085 ? (cold ? BARKD : BARK) : cold ? IRON : FIRE; }, round(X, Y, r + 0.12, 0.3), false, X + Y);
  if (!cold) A.lamp(X, Y, 0.22, 1.4, 1);
}
/** The stockade that shuts the stronghold: sharpened pines in a row, two stouter by its gate, a walk over it; the cult's cloth on both sides. */
function stockade(X: number, Y: number): void {
  const d = X + Y - 0.2;
  put((x, y, z) => {
    const a = x - X, b = y - Y + 0.35, k = Math.round(a / 0.36), c = k * 0.36, h = 2.45 + 0.35 * h2(k, 3, 7), r = 0.175;
    let e = mx(hy(a - c, b - 0.05 * Math.sin(k * 2)) - mn(r, (h - z) * 0.45), z - h, ab(a) - 3.5, 0.72 - ab(a));
    // (two towers of laid logs, their ends crossed; a roof of boards on each)
    const t = ab(a) - 1.32, q = ab(b + 0.12), log = 0.05 * ab(fr(z / 0.29) - 0.5) * 2;
    e = mn(e, mx(ab(t) - 0.56 + log, q - 0.56 + log, z - 3.15, -mx(ab(t) - 0.4, q - 0.7, ab(z - 2.72) - 0.22), -mx(ab(t) - 0.7, q - 0.4, ab(z - 2.72) - 0.22)), mx(ab(ab(t) - 0.56) - 0.09, ab(q - 0.56) - 0.09, z - 3.15));
    e = mn(e, mx((mx(ab(t), q) * 1.15 + z - 4.1) * 0.62, 3.1 - z, mx(ab(t), q) - 0.8));
    return mn(e, mx(ab(a) - 0.95, ab(b) - 0.3, ab(z - 2.5) - 0.09), mx(ab(a) - 3.45, ab(b - 0.2) - 0.05, ab(ab(z - 1.2) - 0.55) - 0.06, 0.8 - ab(a))) * 0.9;
  }, (x, y, z) => (z > 3.1 ? MOSS : ab(ab(x - X) - 1.32) < 0.7 ? WOOD : z > 2.1 && ab(x - X) > 1.95 ? WOOD : BARK), [X - 3.55, Y - 1.3, 0, X + 3.55, Y + 0.38, 4.15], true, d, (x, _y, z) => (z > 3.1 ? (fr(z / 0.17) < 0.3 ? -0.9 : 0.1) : ab(ab(x - X) - 1.32) < 0.7 ? (fr(z / 0.29) < 0.2 ? -1.1 : 0) - 0.3 : fr((x - X) / 0.12) < 0.2 ? -0.7 : 0.1) + (ab(x - X) > 2 && fr(z * 1.7 + h2(Math.round((x - X) / 0.36), 1)) < 0.08 ? -0.8 : 0));
  for (const s of [-1, 1]) put((x, y, z) => mx(ab(x - X - s * 1.32) - 0.31, ab(y - Y - 0.16 - 0.03 * Math.sin(x * 12)) - 0.03, z - 2.2, 0.85 + 0.35 * noise(x * 7, 2, 6) - z) * 0.8, (x, _y, z) => (skullOn((x - X - s * 1.32) * 0.8, (z - 1.6) * 0.7) ? BONE : VIOLET), [X + s * 1.32 - 0.36, Y + 0.05, 0.8, X + s * 1.32 + 0.36, Y + 0.26, 2.25], true, d + 0.6);
}
const gateLeaf = (X: number, Y: number, open: boolean): Put[] => [{
  f: (x, y, z) => mx(ab(x - X) - 0.68, open ? ab(y - Y + 0.95) - 0.03 : ab(y - Y + 0.35) - 0.07, z - 2.36),
  m: open ? HEART : (x, _y, z) => (skullOn((x - X) * 0.55, (z - 1.25) * 0.55) ? BONE : ab(ab(z - 1.2) - 0.75) < 0.07 ? IRON : WOOD),
  v: (x) => (open ? -1 : fr((x - X) / 0.2) < 0.14 ? -1 : 0.1), stand: true, d: X + Y - 0.18, box: [X - 0.72, Y - 1, 0, X + 0.72, Y - 0.25, 2.4],
}];
function altar(X: number, Y: number): Put[] {
  return [{ f: (x, y, z) => mn(mx(ab(x - X) - 0.8, ab(y - Y) - 0.34, z - 0.62, 0.42 - z), mx(ab(ab(x - X) - 0.5) - 0.16, ab(y - Y) - 0.26, z - 0.45), mx(ab(x - X) - 0.9, ab(y - Y) - 0.42, z - 0.12)), m: STONE, v: (x, y, z) => (noise(x * 2, y * 2 + z * 3, 4) - 0.5) * 0.9, stand: true, d: X + Y, box: [X - 0.92, Y - 0.44, 0, X + 0.92, Y + 0.44, 0.64] }];
}

// --- the trolls' ---
/** (pieces of the camp that his fight breaks: each stands, or lies in splinters) */
function splinters(X: number, Y: number, t: number, half: number, m: number, s: number): Put[] {
  const P0 = Array.from({ length: 9 }, (_, i) => [(h2(i, s, 1) - 0.5) * half * 2, (h2(i, s, 2) - 0.5) * 0.9, h2(i, s, 3) * 3, 0.24 + 0.3 * h2(i, s, 4), 0.05 + 0.09 * h2(i, s, 5)]), V = turned(X, Y, t);
  return [{ f: V((u, w, z) => { let e = 9; for (const q of P0) { const c = Math.cos(q[2]), n = Math.sin(q[2]); e = mn(e, capsule(u, w, z, [q[0] - c * q[3], q[1] - n * q[3], 0.05], [q[0] + c * q[3], q[1] + n * q[3], q[4]], 0.06, 0.035)); } return e; }), m, v: (x, y) => (noise(x * 5, y * 5, s) - 0.5) * 1.2, stand: false, d: X + Y, box: round(X, Y, half + 0.7, 0.3) }];
}
/** A stretch of palisade: whole trunks, bark on, axed to points, none as high as the next, lashed with hide. */
function palisade(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t);
  return [{ f: V((u, w, z) => { const k = mx(-2, mn(2, Math.round(u / 0.27))), h = 1.15 + 0.42 * h2(k, s, 1), l = (h2(k, s, 2) - 0.5) * 0.16; return mn(mx(hy(u - k * 0.27 - l * z, w - (h2(k, s, 3) - 0.5) * 0.1) - mn(0.135, mx(0, h - z) * 0.42), z - h), mx(ab(u) - 0.68, ab(w - 0.12) - 0.045, ab(ab(z - 0.62 - u * 0.1) - 0.2) - 0.045)) * 0.88; }), m: V((_u, w, z) => (w > 0.09 && ab(ab(z - 0.62) - 0.2) < 0.12 && w < 0.18 ? HIDE : z > 1.1 ? WOOD : BARK)), v: V((u, _w, z) => (fr(u / 0.09) < 0.22 ? -0.8 : 0.1) + (fr(z * 1.9 + Math.round(u / 0.27) * 0.37) < 0.09 ? -0.8 : 0)), stand: true, d: X + Y, box: round(X, Y, 0.95, 1.6) }];
}
/** A barricade: whatever they found, leaned together; points outward. */
function barricade(X: number, Y: number, t: number, s: number): Put[] {
  const V = turned(X, Y, t);
  return [{ f: V((u, w, z) => { let e = beam(u, w, z, [-0.85, 0.05, 0.5], [0.85, -0.05, 0.62], 0.075); for (let k = 0; k < 5; k++) { const a = -0.68 + k * 0.34, g = k & 1 ? 1 : -1; e = mn(e, capsule(u, w, z, [a, -0.42 * g, 0.02], [a + (h2(k, s, 1) - 0.5) * 0.2, 0.5 * g, 1.12 + 0.2 * h2(k, s, 2)], 0.075, 0.018)); } return mn(e, mx(ab(u - 0.3) - 0.26, ab(w - 0.02 + (z - 0.4) * 0.3) - 0.04, ab(z - 0.42) - 0.4)) * 0.9; }), m: V((u, w, z) => (ab(u - 0.3) < 0.24 && ab(w - 0.02 + (z - 0.4) * 0.3) < 0.055 && z < 0.8 ? HIDE : z > 0.92 ? WOOD : BARK)), stand: true, d: X + Y, box: round(X, Y, 1.0, 1.4) }];
}
/** A lean-to of poles and hides. */
function leanTo(X: number, Y: number, t: number, m: number): Put[] {
  const V = turned(X, Y, t);
  return [{ f: V((u, w, z) => mn(mx(ab(u) - 0.85 - 0.06 * Math.sin(z * 9), ab((w + 0.55) * 0.78 - (z - 0.05) * 0.62) - 0.035, z - 1.32, 0.02 - z), mx(ab(ab(u) - 0.72) - 0.05, ab(w - 0.52) - 0.05, z - 1.42), mx(ab(u) - 0.95, ab(w - 0.52) - 0.05, ab(z - 1.36) - 0.05), mx(ab(u) - 0.6, ab(w - 0.05) - 0.4, z - 0.1)) * 0.85), m: V((_u, w, z) => (z < 0.12 && w > -0.3 ? LITTER : w > 0.44 || z > 1.33 ? WOOD : m)), v: V((u, _w, z) => (fr(u * 1.25 + 0.15 * Math.sin(z * 5)) < 0.15 ? -1.1 : fr(z * 2.2 + (Math.floor(u * 1.25) & 1) * 0.5) < 0.1 ? -0.7 : 0.15)), stand: true, d: X + Y, box: round(X, Y, 1.15, 1.45) }];
}
/** The chieftain's seat: one great stone set on others, a stag's antlers behind it, bones before it. */
function seat(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.62, ab(b) - 0.46, z - 0.52, (ab(a) + ab(b)) * 0.7071 - 0.64), mx(ab(a) - 0.52 + mx(0, z - 1) * 0.4, ab(b + 0.42 + z * 0.08) - 0.16, z - 1.6), mx(ab(ab(a) - 0.62) - 0.15, ab(b + 0.05) - 0.36, z - 0.82)) * 0.88; }, (x, _y, z) => (z > 0.5 && noise(x * 3, z * 3, 5) > 0.62 ? MOSS : STONE), round(X, Y, 0.85, 1.65), true, X + Y, (x, y, z) => (noise(x * 2 + z, y * 2 + z, 6) - 0.5) * 1.2);
  put((x, y, z) => { const a = ab(x - X), b = y - Y + 0.46; let e = capsule(a, b, z, [0.1, 0, 1.5], [0.42, 0, 1.95], 0.05, 0.04); for (const q of [[0.42, 1.95, 0.72, 2.42], [0.3, 1.78, 0.62, 1.86], [0.42, 1.95, 0.4, 2.4]]) e = mn(e, capsule(a, b, z, [q[0], 0, q[1]], [q[2], 0.04, q[3]], 0.036, 0.016)); return e; }, BONE, [X - 0.8, Y - 0.6, 1.4, X + 0.8, Y - 0.3, 2.5], true, X + Y + 0.01);
}
function skullPole(X: number, Y: number): void {
  put((x, y, z) => mn(oct(x - X - 0.03 * z, y - Y, 0.045), capsule(x, y, z, [X - 0.3, Y + 0.02, 1.36], [X + 0.4, Y - 0.02, 1.5], 0.03, 0.025)), WOOD, [X - 0.45, Y - 0.12, 0, X + 0.45, Y + 0.12, 1.95], true, X + Y);
  for (const [a, z0, k] of [[0.06, 1.98, 1.15], [-0.28, 1.2, 0.8], [0.36, 1.3, 0.75]]) put((x, y, z) => { const p = (x - X - a) / k, q = (y - Y) / k, r = (z - z0) / k; return mn(mx(hy(p, q, r) - 0.15, -(hy(ab(p) - 0.055, q - 0.13, r) - 0.05)), box(p, q, r, 0, 0.04, -0.14, 0.08, 0.08, 0.06)) * k; }, BONE, [X + a - 0.2, Y - 0.2, z0 - 0.25, X + a + 0.2, Y + 0.2, z0 + 0.2], true, X + Y + 0.01, () => 0.5);
}
function bones(X: number, Y: number, s: number, big = 1): void {
  const Q = Array.from({ length: 8 }, (_, i) => [X + (h2(i, s, 1) - 0.5) * 0.85 * big, Y + (h2(i, s, 2) - 0.5) * 0.85 * big, h2(i, s, 3) * 3.1, (0.1 + 0.13 * h2(i, s, 4)) * big]);
  put((x, y, z) => { let e = 9; for (const q of Q) { const a = [q[0] - Math.cos(q[2]) * q[3], q[1] - Math.sin(q[2]) * q[3], 0.05], b = [q[0] + Math.cos(q[2]) * q[3], q[1] + Math.sin(q[2]) * q[3], 0.06]; e = mn(e, capsule(x, y, z, a, b, 0.028, 0.024), hy(x - a[0], y - a[1], z - 0.05) - 0.05, hy(x - b[0], y - b[1], z - 0.05) - 0.045); } return e; }, BONE, round(X, Y, 0.7 * big, 0.16), false, X + Y, () => 0.2);
}
/** Ribs that still stand, a back, a skull with its antlers: what is left of a deer. */
function carcass(X: number, Y: number, t: number): void {
  const V = turned(X, Y, t);
  put(V((u, w, z) => { let e = capsule(u, w, z, [-0.6, 0, 0.1], [0.5, 0.04, 0.12], 0.045, 0.04); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const a = -0.35 + i * 0.17; e = mn(e, capsule(u, w, z, [a, 0, 0.12], [a + 0.05, q * 0.2, 0.32], 0.024, 0.022), capsule(u, w, z, [a + 0.05, q * 0.2, 0.32], [a + 0.1, q * 0.13, 0.52 - i * 0.03], 0.022, 0.012)); } e = mn(e, capsule(u, w, z, [0.72, 0.05, 0.12], [0.95, 0.1, 0.07], 0.09, 0.045)); for (const q of [-1, 1]) e = mn(e, capsule(u, w, z, [0.7, q * 0.05, 0.18], [0.62, q * 0.34, 0.42], 0.026, 0.02), capsule(u, w, z, [0.62, q * 0.34, 0.42], [0.8, q * 0.46, 0.66], 0.02, 0.012), capsule(u, w, z, [0.64, q * 0.28, 0.36], [0.86, q * 0.3, 0.52], 0.018, 0.01)); return e; }), BONE, round(X, Y, 1.05, 0.7), false, X + Y, () => 0.4);
}

/** The great pot over their fire: iron, black, as wide as a man is long, on three trunks; what cooks in it, and a thigh bone to stir it. */
function greatPot(X: number, Y: number): void {
  const top: V3 = [X, Y, 2.05];
  put((x, y, z) => { let e = 9; for (let k = 0; k < 3; k++) { const a = k * 2.094 + 2.62, c = Math.cos(a), n = Math.sin(a); e = mn(e, capsule(x, y, z, [X + c * 0.78, Y + n * 0.78, 0], [X - c * 0.1, Y - n * 0.1, 2.25], 0.06, 0.045)); } return mn(e, mx(hy(x - X, y - Y) - 0.13, ab(z - 1.98) - 0.09), mx(hy(x - X, y - Y) - 0.025, ab(z - 1.5) - 0.42)); }, (x, y, z) => (ab(z - top[2] + 0.07) < 0.12 && hy(x - X, y - Y) < 0.2 ? HIDE : z < 1.92 && hy(x - X, y - Y) < 0.05 ? IRON : BARK), round(X, Y, 0.95, 2.35), true, X + Y + 0.02);
  put((x, y, z) => { const a = x - X, b = y - Y, q = hy(a, b), g = hy(q / 0.5, (z - 0.82) / 0.42); return mn(mx((g - 1) * 0.4, z - 1.06, -mx(q - 0.4, 0.98 - z)), mx(hy(q - 0.46, z - 1.06) - 0.045), mx(ab(hy(q - 0.0, z - 1.0) - 0.47) - 0.02, 1.0 - z, ab(a - b) * 0.7071 - 0.025)) * 0.9; }, (x, y, z) => (z > 0.9 && z < 1.02 && hy(x - X, y - Y) < 0.39 ? MOSS : IRON), round(X, Y, 0.56, 1.5), true, X + Y + 0.03, (x, y, z) => (z > 0.9 && z < 1.02 && hy(x - X, y - Y) < 0.39 ? 1.2 : z < 0.62 ? 1.0 : ab(z - 0.84) < 0.03 ? 0.9 : 0.1));
  put((x, y, z) => mn(capsule(x, y, z, [X + 0.05, Y - 0.1, 0.95], [X + 0.42, Y - 0.42, 1.5], 0.04, 0.045), hy(x - X - 0.45, y - Y + 0.4, z - 1.53) - 0.075, hy(x - X - 0.4, y - Y + 0.47, z - 1.55) - 0.07), BONE, [X, Y - 0.6, 0.9, X + 0.6, Y, 1.65], true, X + Y + 0.035, () => 0.4);
}
/** A hide pegged out to dry in a frame of poles, legs and all; `t` which way it faces. */
function stretched(X: number, Y: number, t: number, s: number, k = 1): void {
  const V0 = turned(X, Y, t), V = (f: F3): F3 => V0((u, w, z) => f(u / k, w / k, z / k) * k), M = (f: F3): F3 => V0((u, w, z) => f(u / k, w / k, z / k)), d = X + Y;
  // (its outline: a body, four legs drawn out to the corners, a neck)
  const skin = (u: number, z: number): number => { let e = hy((u + 0.03 * Math.sin(z * 9 + s)) / 0.42, (z - 1.0) / 0.52) * 0.42 - 0.42; for (const q of [-1, 1]) e = mn(e, capsule(u, 0, z, [q * 0.24, 0, 1.3], [q * 0.62, 0, 1.6], 0.12, 0.05), capsule(u, 0, z, [q * 0.24, 0, 0.66], [q * 0.62, 0, 0.36], 0.12, 0.05)); return mn(e, capsule(u, 0, z, [0, 0, 1.4], [0.04, 0, 1.72], 0.13, 0.06)); };
  put(V((u, w, z) => mn(oct(ab(u) - 0.78, w, 0.055) + (z > 2.0 ? 9 : 0), mx(ab(u) - 0.92, oct(w, z - 1.86, 0.045)), mx(ab(u) - 0.88, oct(w, z - 0.22, 0.045)))), BARK, round(X, Y, 1.05 * k, 2.05 * k), true, d);
  put(V((u, w, z) => mn(mx(skin(u, z), ab(w - 0.05 * Math.sin(u * 3 + 1)) - 0.028) * 0.8, ...[-1, 1].flatMap((q) => [capsule(u, w, z, [q * 0.62, 0, 1.62], [q * 0.78, 0, 1.84], 0.016, 0.016), capsule(u, w, z, [q * 0.62, 0, 0.34], [q * 0.78, 0, 0.22], 0.016, 0.016)]))), M((u, _w, z) => (skin(u, z) > -0.07 ? PALE : HIDE)), round(X, Y, 0.95 * k, 1.95 * k), true, d + 0.02, M((u, _w, z) => (ab(u) < 0.035 ? -1.1 : fr(z * 2.6 + u * 0.8 + 0.1 * Math.sin(u * 11)) < 0.13 && ab(u) < 0.3 ? -0.7 : noise(u * 5, z * 5, s) > 0.62 ? 0.8 : 0.1)));
}
/** What he took from those who came before: shields, a helm, a blade that is bent, the cult's cloth, on a dead trunk by his seat. */
function trophies(X: number, Y: number, t: number): void {
  const V = turned(X, Y, t), d = X + Y;
  put(V((u, w, z) => mn(capsule(u, w, z, [0, 0, 0], [0.05, 0, 2.5], 0.13, 0.07), capsule(u, w, z, [0, 0, 1.55], [-0.72, 0.03, 2.0], 0.06, 0.03), capsule(u, w, z, [0.03, 0, 1.75], [0.74, 0.03, 2.25], 0.06, 0.03), capsule(u, w, z, [0.02, 0, 1.0], [0.6, 0.02, 1.3], 0.05, 0.03))), BARKD, round(X, Y, 0.95, 2.6), true, d);
  for (const [a, h, r, m, rim] of [[-0.5, 1.42, 0.33, BERRY, BRASS], [0.46, 0.86, 0.36, VIOLET, IRON], [-0.02, 2.02, 0.26, IRON, BRASS]]) put(V((u, w, z) => { const q = hy(u - a, z - h); return mx(q - r, ab(w - 0.17 + q * q * 0.5) - 0.045); }), V((u, _w, z) => { const q = hy(u - a, z - h); return q > r - 0.06 || q < 0.09 ? rim : m; }), round(X, Y, 0.95, 2.4), true, d + 0.02, V((u, _w, z) => (hy(u - a, z - h) < 0.09 ? 1.2 : ab(u - a) < 0.03 || ab(z - h) < 0.02 ? -0.7 : 0.3)));
  // (a helm on the other arm, its face a black slit; under it a sword, bent)
  put(V((u, w, z) => { const a = u - 0.62, c = z - 2.2; return mn(mx(hy(a, w - 0.05, c * 0.8) - 0.19, -0.2 - c, -mx(ab(c) - 0.03, 0.05 - w)), mx(ab(a) - 0.02, hy(w - 0.03, c - 0.02) - 0.26, -c)); }), V((u, _w, z) => (z > 2.36 ? VIOLET : IRON)), round(X, Y, 0.9, 2.55), true, d + 0.03, () => 0.7);
  put(V((u, w, z) => mn(capsule(u, w, z, [0.62, 0.08, 1.3], [0.68, 0.1, 0.85], 0.03, 0.028), capsule(u, w, z, [0.68, 0.1, 0.85], [0.86, 0.12, 0.42], 0.028, 0.01), mx(ab(u - 0.62) - 0.13, ab(z - 1.3) - 0.025, ab(w - 0.08) - 0.03))), V((_u, _w, z) => (z > 1.27 ? BRASS : IRON)), round(X, Y, 0.95, 1.5), true, d + 0.03, () => 0.9);
  put(V((u, w, z) => mx(ab(u + 0.62) - 0.17, ab(w - 0.05 - 0.03 * Math.sin(z * 8)) - 0.02, z - 1.98, 1.0 + 0.4 * noise(u * 9, 4, 3) - z) * 0.8), V((u, _w, z) => (skullOn((u + 0.62) * 1.5, (z - 1.62) * 1.3) ? BONE : VIOLET)), round(X, Y, 0.95, 2.0), true, d + 0.01);
}
/** The ribs of something far bigger than a deer, stood on end round the place where he sleeps: `t` which way they open. */
function campRibs(X: number, Y: number, t: number): void {
  const V = turned(X, Y, t);
  put(V((u, w, z) => { let e = 9; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const a = -0.75 + i * 0.5, h = 1.55 - 0.16 * i; e = mn(e, capsule(u, w, z, [a, q * 0.62, 0], [a + 0.05, q * 0.68, h * 0.6], 0.085, 0.07), capsule(u, w, z, [a + 0.05, q * 0.68, h * 0.6], [a + 0.1, q * 0.4, h], 0.07, 0.045), capsule(u, w, z, [a + 0.1, q * 0.4, h], [a + 0.16, q * 0.08, h * 1.1], 0.045, 0.014)); } return e * 0.9; }), BONE, round(X, Y, 1.3, 1.9), true, X + Y, (x, y, z) => (z < 0.3 ? -0.6 : fr(z * 3 + x) < 0.12 ? -0.5 : 0.3));
}
/** Where he lies: boughs and old needles pressed flat by his weight, hides over them; no higher than a hand, so that one walks over it. */
function bed(X: number, Y: number, s: number): void {
  put((x, y, z) => { const a = Math.atan2(y - Y, x - X), q = hy(x - X, y - Y); return mx(q - 1.35 - 0.1 * Math.sin(a * 7 + s) - 0.07 * Math.sin(a * 17), z - 0.05 - 0.1 * mn(1, q * q * 0.6)) * 0.7; }, (x, y) => (noise(x * 4, y * 4, s) > 0.66 ? DEAD : LITTER), round(X, Y, 1.6, 0.2), false, X + Y - 0.4, (x, y) => (fr((x * 0.8 + y * 0.3) * 6 + 2 * noise(x * 2, y * 2, s)) < 0.25 ? -1.2 : 0.2));
  rug(X - 0.35, Y + 0.2, 0.5, s + 1, 1.15); rug(X + 0.5, Y - 0.35, 2.2, s + 2, 0.95);
}
/** A pelt laid on the ground, its legs out, its head still on it. */
function rug(X: number, Y: number, t: number, s: number, k = 1): void {
  const V = turned(X, Y, t), out = (u: number, w: number): number => { let e = hy(u / 0.62, (w + 0.02 * Math.sin(u * 14 + s)) / 0.36) * 0.36 - 0.36; for (const a of [-0.42, 0.42]) for (const q of [-1, 1]) e = mn(e, capsule(u, w, 0, [a, q * 0.2, 0], [a * 1.5, q * 0.56, 0], 0.11, 0.06)); return mn(e, capsule(u, w, 0, [-0.55, 0, 0], [-0.98, 0.05, 0], 0.07, 0.02)); };
  put(V((u, w, z) => mn(mx(out(u / k, w / k) * k, z - 0.15) * 0.8, mx(hy((u / k - 0.72) / 0.2, (w / k) / 0.13, (z - 0.1) / 0.14) * 0.13 - 0.13))), V((u, w) => (out(u / k, w / k) > -0.05 && u / k < 0.6 ? PALE : u / k > 0.62 ? BARKD : HIDE)), round(X, Y, 1.15 * k, 0.28), false, X + Y - 0.2, V((u, w) => (ab(w) < 0.05 ? -0.9 : fr(u * 5 + 0.4 * Math.sin(w * 13)) < 0.25 ? -0.6 : 0.2)));
}
/** What he has eaten, thrown on one heap: skulls, thighs, a jaw. */
export const HEAPS: number[][] = [];
function boneHeap(X: number, Y: number, s: number): void {
  HEAPS.push([X, Y]);
  const Q = Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 0.62 * Math.sqrt(h2(i, s, 1)), h = mx(0.05, 0.42 * (1 - r / 0.62)); return [X + Math.cos(a) * r, Y + Math.sin(a) * r, h, h2(i, s, 3) * 3.1, 0.2 + 0.13 * h2(i, s, 4), (h2(i, s, 5) - 0.5) * 0.3]; });
  put((x, y, z) => { let e = mx(hy((x - X) / 0.6, (y - Y) / 0.6, z / 0.34) * 0.34 - 0.34); for (const q of Q) { const c = Math.cos(q[3]) * q[4], n = Math.sin(q[3]) * q[4], a = [q[0] - c, q[1] - n, q[2] - q[5] * 0.5], b = [q[0] + c, q[1] + n, q[2] + q[5]]; e = mn(e, capsule(x, y, z, a, b, 0.045, 0.038), hy(x - a[0], y - a[1], z - a[2]) - 0.08, hy(x - b[0], y - b[1], z - b[2]) - 0.07); } return e * 0.9; }, BONE, round(X, Y, 1.05, 0.85), true, X + Y, (x, y, z) => (z < 0.12 ? -0.9 : (noise(x * 7, y * 7 + z * 5, s) - 0.45) * 1.3));
  for (const [a, b, h, k] of [[0.12, 0.3, 0.38, 1.25], [-0.34, 0.34, 0.2, 1.0]]) put((x, y, z) => { const p = (x - X - a) / k, q = (y - Y - b) / k, r = (z - h) / k; return mn(mx(hy(p, q, r) - 0.15, -(hy(ab(p) - 0.06, q - 0.12, r) - 0.052)), box(p, q, r, 0, 0.04, -0.14, 0.08, 0.08, 0.06)) * k; }, BONE, [X + a - 0.26, Y + b - 0.26, h - 0.28, X + a + 0.26, Y + b + 0.26, h + 0.24], true, X + Y + 0.4, () => 0.7);
}

// --- a thing by its name ---
const camp: { n: string; at: [number, number]; up: Put[]; down: Put[] }[] = [];
function thing(name: string, X: number, Y: number, i: number): void {
  const is = (q: string): boolean => name.includes(q), s = Math.round(X * 31 + Y * 17), d = X + Y, along = h2(s, 90) < 0.5;
  const toCamp = Math.atan2(Y - CAMP[1], X - CAMP[0]) + Math.PI / 2;
  if (is('stockade gate')) stockade(X, Y);
  else if (is('altar of the words')) return; // (it goes with the gate: `hold`)
  else if (is('brazier')) brazier(X, Y);
  else if (is("cult's banner")) banner(X, Y);
  else if (is('ring of magic')) put((x, y, z) => { const q = hy(x - X, y - Y), an = Math.atan2(y - Y, x - X); return mx(mn(ab(q - 1.12) - 0.05, ab(q - 0.82) - 0.03, mx(ab(ab(fr((an / 6.2832) * 8) - 0.5) * 0.78 * q) - 0.03, ab(q - 0.97) - 0.13)), z - 0.02); }, VIOLET, round(X, Y, 1.25, 0.03), false, d, () => 0.9);
  else if (is('half-cut obelisk')) { const V = turned(X, Y, along ? 0 : Math.PI / 2); put(V((u, w, z) => { const k = 0.4 - (u + 1.5) * 0.07; return mx(ab(w) - k, ab(z - 0.14 - k) - k, -1.5 - u, (u - 1.2) * 0.75 + mx(ab(w), ab(z - 0.14 - k)) - 0.2, u - 1.5); }), V((u, w, z) => (ab(w) < 0.15 && z > 0.55 && ab(fr((u + 5) / 0.8) - 0.5) < 0.24 ? VIOLET : STONE)), round(X, Y, 1.55, 1.0), true, d, V((u, w) => (u < 0 ? 0.3 : (h2(Math.floor(u * 6), Math.floor(w * 6), 3) - 0.5) * 1.4 - 0.3))); put(V((u, w, z) => mx(hy(fr((u + 5.4) / 0.9) * 0.9 - 0.45, z - 0.08) - 0.08, ab(w) - 0.62, ab(u) - 1.4)), BARK, round(X, Y, 1.5, 0.17), true, d - 0.05); }
  else if (is('watchfire')) fireRing(X, Y, false);
  else if (is('cold fire')) fireRing(X, Y, true);
  else if (is("cult's tent")) tent(X, Y, along);
  else if (is('siege tent')) siegeTent(X, Y, true);
  else if (is('lean-to') && !is('troll')) for (const q of leanTo(X, Y, along ? 0 : -Math.PI / 2, VIOLET)) A.add(q);
  else if (is('skull standard')) { put((x, y, z) => mn(oct(x - X, y - Y, 0.05), mx(ab(x - X) - 0.45, oct(y - Y, z - 2.0, 0.035))), WOOD, [X - 0.46, Y - 0.07, 0, X + 0.46, Y + 0.07, 2.3], true, d); put((x, y, z) => { const p = x - X, q = y - Y, r = z - 2.38; return mn(mx(hy(p, q, r) - 0.22, -(hy(ab(p) - 0.08, q - 0.19, r) - 0.07)), box(p, q, r, 0, 0.05, -0.2, 0.11, 0.1, 0.08)); }, BONE, [X - 0.24, Y - 0.24, 2.05, X + 0.24, Y + 0.24, 2.62], true, d + 0.01, () => 0.4); for (const q of [-1, 1]) put((x, y, z) => mx(ab(x - X - q * 0.3) - 0.09, ab(y - Y - 0.02 * Math.sin(z * 9)) - 0.02, z - 1.98, 1.15 + 0.2 * noise(x * 9, q, 3) - z), VIOLET, [X + q * 0.3 - 0.1, Y - 0.05, 1.1, X + q * 0.3 + 0.1, Y + 0.05, 2], true, d + 0.02); }
  else if (is('cage')) put((x, y, z) => { const a = ab(x - X), b = ab(y - Y), g = (v: number): number => ab(fr(v / 0.22) - 0.5) * 0.22 - 0.028, w = mx(a, b); return mn(mx(ab(w - 0.6) - 0.028, g(a < b ? x - X : y - Y), z - 1.5), mx(w - 0.66, 0.54 - w, mn(ab(z - 0.06), ab(z - 0.8), ab(z - 1.5)) - 0.06), mx(ab(a - 0.6) - 0.06, ab(b - 0.6) - 0.06, z - 1.56)); }, WOOD, round(X, Y, 0.67, 1.57), true, d);
  else if (is('weapon rack')) { for (let k = 0; k < 4; k++) put((x, y, z) => capsule(x, y, z, [X - 0.45 + k * 0.28, Y + 0.25, 0], [X - 0.4 + k * 0.28, Y - 0.05, 1.6], 0.028, 0.028), (_x, _y, z) => (z > 1.32 ? IRON : WOOD), [X - 0.6, Y - 0.2, 0, X + 0.6, Y + 0.35, 1.62], true, d + 0.01); put((x, y, z) => mn(mx(ab(ab(x - X) - 0.6) - 0.05, ab(y - Y) - 0.05, z - 1.1), mx(ab(x - X) - 0.65, ab(y - Y) - 0.05, mn(ab(z - 0.95), ab(z - 0.4)) - 0.04)), WOOD, [X - 0.66, Y - 0.06, 0, X + 0.66, Y + 0.06, 1.1], true, d); }
  else if (is('offering bowl')) put((x, y, z) => { const q = hy(x - X, y - Y); return mn(mx(oct(x - X, y - Y, 0.22 - z * 0.1), z - 0.55), mx(q - 0.16 - (z - 0.5) * 0.8, 0.5 - z, z - 0.78, -mx(q - 0.12 - (z - 0.56) * 0.8, 0.6 - z))) * 0.85; }, (x, y, z) => (z > 0.5 ? (hy(x - X, y - Y) < 0.24 && z < 0.72 ? BERRY : BRASS) : STONE), round(X, Y, 0.4, 0.8), true, d);
  else if (is('war drum')) { put((x, y, z) => mx(hy(x - X, z - 0.62) - 0.36, ab(y - Y) - 0.3), (x, y, z) => (y - Y > 0.27 ? (skullOn((x - X) * 0.95, (z - 0.62) * 0.95) ? VIOLET : BONE) : ab(ab(y - Y) - 0.2) < 0.04 ? HIDE : WOOD), [X - 0.37, Y - 0.31, 0.25, X + 0.37, Y + 0.31, 1], true, d); put((x, y, z) => mx(ab(ab(x - X) - 0.36) - 0.04, ab(ab(y - Y) - 0.2) - 0.04, z - 0.6), WOOD, [X - 0.41, Y - 0.25, 0, X + 0.41, Y + 0.25, 0.6], true, d - 0.01); }
  else if (is('bedroll')) { const V = turned(X, Y, h2(s, 1) * 3); put(V((u, w, z) => mn(mx(ab(u) - 0.62, ab(w) - 0.27 - 0.02 * Math.sin(u * 9), z - 0.08), mx(hy(u + 0.55, z - 0.11) - 0.11, ab(w) - 0.24))), V((u) => (u < -0.42 ? HIDE : VIOLET)), round(X, Y, 0.8, 0.24), false, d, V((u) => (fr(u * 2.3) < 0.18 ? -0.8 : 0.1))); }
  else if (is('moonbeam')) return; // (Godot's: the light itself; `more.beam`)
  else if (is('standing stone')) {
    // (a slab set on end when the wood was young; four claws have gone down it)
    const t = (h2(s, 1) - 0.5) * 0.7 + Math.PI / 4, V = turned(X, Y, -t), h = 1.32 + 0.22 * h2(s, 2);
    put(V((u, w, z) => mx(ab(u + 0.03 * Math.sin(z * 5 + s)) - 0.4 + 0.05 * z, ab(w + 0.05 * z) - 0.19, z - h + 0.4 * u + 0.05 * Math.sin(u * 11), (u + z * 0.7 - 0.2 - h * 0.62) * 0.8, -mx(ab(fr((u + z * 0.22) / 0.15) - 0.5) * 0.15 - 0.028, ab(u + 0.05) - 0.225, 0.15 - w - 0.05 * z, ab(z - h * 0.56) - 0.24)) * 0.86), (x, y, z) => (z < 0.5 && noise(x * 3, z * 3 + y, s) > 0.45 ? MOSS : STONE), round(X, Y, 0.55, h + 0.2), true, d, (x, y, z) => (noise(x * 2 + z, y * 2 + z * 1.5, s) - 0.5) * 1.1);
  } else if (is('white dead tree')) deadWhite(X, Y, s);
  else if (is('mist, lying')) return; // (Godot's own, over the whole glade)
  else if (is('moonflowers')) for (let k = 0; k < 6; k++) { const a = X + (h2(k, s, 1) - 0.5) * 0.8, b = Y + (h2(k, s, 2) - 0.5) * 0.8, h = 0.16 + 0.16 * h2(k, s, 3); put((x, y, z) => { const p = x - a, q = y - b, an = Math.atan2(q, p); return mn(mx(hy(p, q) - 0.018, z - h), mx(hy(p, q) - 0.11 * (0.7 + 0.3 * Math.cos(an * 5)), ab(z - h - hy(p, q) * 0.4) - 0.022)) * 0.8; }, (_x, _y, z) => (z > h - 0.03 ? PALE : FERN), [a - 0.13, b - 0.13, 0, a + 0.13, b + 0.13, h + 0.09], false, a + b, () => 1.6); }
  else if (is("deer's bones")) carcass(X, Y, h2(s, 1) * 6);
  else if (is('barricade')) camp.push({ n: 'barricade', at: [X, Y], up: barricade(X, Y, toCamp, s), down: splinters(X, Y, toCamp, 0.8, BARK, s) });
  else if (is('palisade')) camp.push({ n: 'palisade', at: [X, Y], up: palisade(X, Y, toCamp, s), down: splinters(X, Y, toCamp, 0.75, BARK, s) });
  else if (is("troll's lean-to")) { const t = toCamp + Math.PI; camp.push({ n: 'lean-to', at: [X, Y], up: leanTo(X, Y, t, HIDE), down: [...splinters(X, Y, t, 0.8, BARK, s), { f: turned(X, Y, t)((u, w, z) => mx(ab(u) - 0.75 + 0.1 * Math.sin(w * 9), ab(w) - 0.5 + 0.08 * Math.sin(u * 8), z - 0.09 - 0.07 * Math.sin(u * 5 + w * 3)) * 0.7), m: HIDE, stand: false, d, box: round(X, Y, 1.0, 0.2) }] }); }
  else if (is('skull pole')) skullPole(X, Y);
  else if (is("chieftain's seat")) seat(X, Y);
  else if (is("trolls' fire")) { fireRing(X, Y, false, 0.5); greatPot(X, Y); }
  else if (is('gnawed bones')) bones(X, Y, s);
  else if (is('battering ram')) { const V = turned(X, Y, along ? 0 : Math.PI / 2); put(V((u, w, z) => { let e = mx(hy(w, z - 0.62) - 0.18, ab(u) - 1.02); for (const a of [-0.6, 0.6]) e = mn(e, mx(ab(ab(w) - 0.42 + z * 0.24) - 0.06, ab(u - a) - 0.06, z - 1.35), mx(ab(w) - 0.55, ab(u - a) - 0.05, ab(z - 0.32) - 0.05)); return mn(e, mx(ab(u) - 0.78, ab(w) - 0.05, ab(z - 1.3) - 0.05), mx(hy(w, z - 0.62) - 0.22, ab(u - 1.0) - 0.14)); }), V((u, w, z) => (u > 0.85 && hy(w, z - 0.62) < 0.24 ? IRON : hy(w, z - 0.62) < 0.22 ? BARK : WOOD)), round(X, Y, 1.5, 1.4), true, d); }
  else if (is('siege ladders')) { const V = turned(X, Y, h2(s, 1) * 3); put(V((u, w, z) => { let e = 9; for (const [o, h] of [[0, 0.05], [0.18, 0.13]]) { const b = w - o - u * 0.06 * (o ? 1 : -1); e = mn(e, mx(ab(ab(b) - 0.2) - 0.035, ab(z - h) - 0.035, ab(u) - 1.15), mx(ab(b) - 0.2, ab(fr(u / 0.27) - 0.5) * 0.27 - 0.028, ab(z - h) - 0.025, ab(u) - 1.12)); } return e; }), WOOD, round(X, Y, 1.25, 0.2), false, d, () => 0.2); }
  else if (is('drying rack')) { const V = turned(X, Y, along ? 0 : Math.PI / 2); put(V((u, w, z) => mn(mx(ab(ab(w) - 0.03 - (1.35 - z) * 0.22) - 0.035, ab(ab(u) - 0.72) - 0.035, z - 1.5), mx(ab(u) - 0.85, hy(w, z - 1.32) - 0.035))), WOOD, round(X, Y, 0.95, 1.5), true, d); put(V((u, w, z) => { const k = Math.floor(u / 0.44 + 0.5), a = u - k * 0.44; return mx(ab(a) - 0.17 + 0.05 * Math.sin(z * 11 + k), ab(w - 0.02 * Math.sin(z * 8 + k)) - 0.022, z - 1.3, 0.42 + 0.22 * h2(k, s, 1) + ab(a) * 0.5 - z, ab(u) - 0.66) * 0.8; }), V((u) => (Math.floor(u / 0.44 + 0.5) & 1 ? HIDE : BARK)), round(X, Y, 0.8, 1.32), true, d + 0.01, (x, y, z) => (z > 1.1 ? 0.6 : 0)); }
  else if (is('skull and antlers')) carcass(X, Y, h2(s, 1) * 6);
  else if (is('ferns')) for (let k = 0; k < 3; k++) low(0, X + (h2(k, s, 1) - 0.5) * 0.8, Y + (h2(k, s, 2) - 0.5) * 0.8, 0.7 + 0.3 * h2(k, s, 3), s + k, false);
  else if (is('bilberries')) low(1, X, Y, 1, s, false);
  else if (is('felled pines')) { const t = along ? 0 : Math.PI / 2, c = Math.cos(t), q = Math.sin(t); for (const [o, z, k] of [[-0.34, 0, 0], [0, 0, 1], [0.34, 0, 2], [-0.17, 0.29, 3], [0.17, 0.29, 4]]) lying(X - c * 1.1 - q * o, Y - q * 1.1 + c * o, X + c * (1.0 + 0.2 * h2(k, s)) - q * o, Y + q * (1.0 + 0.2 * h2(k, s)) + c * o, 0.17, s + k, true, d + z * 0.1 + o * 0.01, z); }
  else if (is('stump')) low(3, X, Y, 1, s, false);
  else if (is('young pine')) pine(X, Y, 1.75 + 0.35 * h2(s, 1), 0.08, s, true);
  else if (is('mossy boulder')) low(2, X, Y, 1, s, true);
  else if (is('fallen pine')) { const t = h2(s, 1) * 3.14, l = 1.35; lying(X - Math.cos(t) * l, Y - Math.sin(t) * l, X + Math.cos(t) * l, Y + Math.sin(t) * l, 0.17, s, true); }
  else if (is('pine snag')) snag(X, Y, 2.3 + 0.6 * h2(s, 1), s, true);
  else if (is('toadstools')) low(4, X, Y, 1, s, false);
  else if (is('river stones')) for (let k = 0; k < 4; k++) low(2, X + (h2(k, s, 1) - 0.5) * 0.9, Y + (h2(k, s, 2) - 0.5) * 0.9, 0.35 + 0.25 * h2(k, s, 3), s + k, false);
  else if (is('body')) return; // (the quest's own: act1/quest610.gd lays him there)
  else console.log('pinewood: nothing drawn for', name, i);
}
/** A pine long dead: a grey pole, its boughs broken short. */
function snag(X: number, Y: number, h: number, s: number, stand: boolean, m = BARKD, d = X + Y): void {
  const B = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + s, z = h * (0.3 + 0.62 * (i / 9)), l = (0.24 + 0.4 * h2(i, s, 1)) * (1.15 - i / 12); return [[X, Y, z], [X + Math.cos(a) * l, Y + Math.sin(a) * l, z + 0.12 - 0.2 * h2(i, s, 2)]]; });
  put((x, y, z) => { let e = mx(hy(x - X, y - Y) - 0.13 * (1.2 - (0.85 * z) / h) - mx(0, 0.2 - z) * 0.5, z - h + 0.2 * ab(fr((x - y) * 6) - 0.5)); for (const q of B) e = mn(e, capsule(x, y, z, q[0], q[1], 0.04, 0.014)); return e * 0.9; }, m, round(X, Y, 0.8, h + 0.1), stand, d, (x, y, z) => (fr(Math.atan2(y - Y, x - X) * 1.6 + z * 0.3) < 0.24 ? -0.9 : 0.3));
}
/** The glade's own dead trees: white, forked, all their boughs on one side, as the wind off the valley made them. */
function deadWhite(X: number, Y: number, s: number): void {
  const Q: V3[][] = [[[X, Y, 0], [X + 0.08, Y - 0.05, 0.9]], [[X + 0.08, Y - 0.05, 0.9], [X - 0.12, Y + 0.12, 1.7]], [[X - 0.12, Y + 0.12, 1.7], [X + 0.2, Y - 0.2, 2.5]]], r = [0.15, 0.11, 0.075];
  put((x, y, z) => { let e = 9; Q.forEach((q, i) => { e = mn(e, capsule(x, y, z, q[0], q[1], r[i], r[i] * 0.72)); }); for (let i = 0; i < 6; i++) { const z0 = 0.95 + i * 0.26, l = 0.75 - i * 0.05, a = [X + (i & 1 ? 0.02 : -0.06), Y + 0.03, z0], b = [X + l * (i & 1 ? 0.75 : 0.45), Y - l * (i & 1 ? 0.5 : 0.8), z0 + 0.42], c = [b[0] + 0.24, b[1] - 0.2, b[2] + 0.05 + 0.2 * h2(i, s)]; e = mn(e, capsule(x, y, z, a, b, 0.045, 0.026), capsule(x, y, z, b, c, 0.024, 0.01)); } return mn(e, mx(hy(x - X, y - Y) - 0.16 - mx(0, 0.2 - z) * 0.8, z - 0.3)); }, PALE, [X - 0.6, Y - 1.2, 0, X + 1.1, Y + 0.6, 2.85], true, X + Y, (x, y, z) => (fr((x - y) * 7 + z * 0.8) < 0.25 ? -1 : -0.2));
}

// --- the wolf's den: what says whose glade it is (its fight: godot/scripts/act1/wolf_fight.gd) ---
/** Where it lives: the rock it cries from, the hollow it sleeps in; both at the glade's far edge. */
const den = { rock: [0, 0, 0], hole: [0, 0] };
/** THE ROCK: a great slab thrust up out of the ground aslant, its nose out over the glade, its back in the wood; lesser ones broken off round its foot. */
function cryRock(X: number, Y: number): void {
  const V = turned(X, Y, Math.PI / 4), T0 = (u: number): number => 0.8 + 0.26 * u;   // (u: toward us, w: across; its top rises toward us)
  const slab = (u: number, w: number, z: number): number => mx(z - T0(u) - 0.05 * noise(u * 1.6 + 3, w * 1.6, 5), T0(u) - 0.46 - 0.12 * (1 - u) - z, u * 0.93 + ab(w + 0.12) * 0.42 - 1.12, ab(w - 0.05 * u) - 0.98 + 0.16 * u, -u - 1.5);
  const foot = (u: number, w: number, z: number): number => mx(ab(w - 0.12) - 0.72 + 0.2 * z, u - 0.52 + 0.1 * z, -u - 1.3, z - 0.75, (ab(w - 0.12) + u) * 0.7071 - 0.74);
  const chip = (u: number, w: number, z: number, a: number, b: number, r: number, h: number, t: number): number => { const p = (u - a) * Math.cos(t) + (w - b) * Math.sin(t), q = (w - b) * Math.cos(t) - (u - a) * Math.sin(t); return mx(ab(p) - r, ab(q) - r * 0.7, (ab(p) + ab(q)) * 0.7071 - r * 0.92, z - h - p * 0.35); };
  put(V((u, w, z) => mn(slab(u, w, z), foot(u, w, z), chip(u, w, z, 0.75, 0.75, 0.3, 0.26, 0.5), chip(u, w, z, 0.55, -0.95, 0.36, 0.36, 2.2), chip(u, w, z, 1.1, -0.35, 0.17, 0.14, 1.1)) * 0.8),
    V((u, w, z) => (z > 0.2 && z < T0(u) - 0.1 && noise(u * 2 + 7, w * 2, 3) > 0.7 ? MOSS : STONE)), round(X, Y, 1.95, 1.3), true, X + Y + 0.3,
    V((u, w, z) => (z > T0(u) - 0.06 ? (u > 0.15 && ab(w) < 0.42 && ab(fr((w + u * 0.12) / 0.16) - 0.5) > 0.41 ? -1.6 : 0.5 + (noise(u * 2.4, w * 2.4, 9) > 0.6 ? 0.5 : 0)) : slab(u, w, z) < 0.03 ? (fr(z * 5 + w * 0.6) < 0.18 ? -1.2 : -0.1) : -0.9)));
}
/** THE HOLLOW: a dead pine whose roots stand arched over a dark hole, big enough for it to go in; the earth before it trodden bare. */
function hollowUnder(X: number, Y: number, up: number): void {
  const V = turned(X, Y, Math.PI / 4), h = mn(3.6, up);
  const R: V3[][] = [-1.25, -0.8, -0.42, 0.46, 0.86, 1.3].map((w, i) => [[-0.25, w * 0.22, 1.35], [0.36 + 0.1 * h2(i, 3, 5), w * 0.86, 0.98 + 0.12 * h2(i, 4, 5)], [0.78 - 0.25 * ab(w), w * 1.12, -0.05]]);
  put(V((u, w, z) => { let e = mx(hy(u + 0.35, w) - 0.44 + 0.1 * mn(2, z - 1), 1.05 - z, z - h + 0.3 * ab(fr(w * 4) - 0.5)); for (const q of R) e = mn(e, capsule(u, w, z, q[0], q[1], 0.17, 0.12), capsule(u, w, z, q[1], q[2], 0.12, 0.07)); return mn(e, mx(hy((u + 0.6) * 0.8, w * 0.72) - 1.0, z - 0.72 + 0.25 * hy(u + 0.6, w * 0.6), -(u + 0.05) * 1 - 2)) * 0.88; }),
    V((u, w, z) => (z > 1.0 || R.some((q) => mn(capsule(u, w, z, q[0], q[1], 0.17, 0.12), capsule(u, w, z, q[1], q[2], 0.12, 0.07)) < 0.03) ? BARKD : EARTH)), round(X, Y, 1.9, h), true, X + Y - 0.3,
    V((u, w, z) => (fr(Math.atan2(w, u + 0.35) * 1.7 + z * 0.4) < 0.2 ? -0.9 : 0.25)));
  put(V((u, w, z) => mx(hy(w * 0.82, (z - 0.3) * 1.0) - 0.62, ab(u - 0.3) - 0.14) * 0.8), HEART, round(X, Y, 1.4, 1.1), true, X + Y - 0.25, V((_u, w, z) => (hy(w * 0.82, z - 0.3) < 0.52 ? -3 : -1)));
  put(V((u, w, z) => mx(hy((u - 1.15) * 0.8, w * 0.7) - 0.75 - 0.12 * Math.sin(Math.atan2(w, u - 1.15) * 5), z - 0.03)), EARTH, round(X + 0.8, Y + 0.8, 1.7, 0.05), false, X + Y, (x, y) => (noise(x * 4, y * 4, 3) - 0.5) * 1.6 - 0.5);
}
/** One of its feet in the wet ground: a pad, four toes, the claws before them; as big as a man's two hands. */
function track(X: number, Y: number, t: number, k = 1): void {
  const V = turned(X, Y, t);
  put(V((u, w, z) => { let e = hy((u + 0.05) * 0.9, w) - 0.085; for (const [a, b] of [[0.085, -0.095], [0.13, -0.034], [0.13, 0.034], [0.085, 0.095]]) e = mn(e, hy((u - a) * 0.8, w - b) - 0.034, hy((u - a - 0.06) * 0.5, w - b * 1.12) - 0.012); return mx(e * k, z - 0.012); }), HEART, round(X, Y, 0.26, 0.03), false, X + Y, () => -0.6);
}
/** Hair of its, grey, torn off on the bark: long wisps, hanging. */
function hairOn(X: number, Y: number, r: number, s: number, z0 = 0.62): void {
  const Q: V3[][] = Array.from({ length: 7 }, (_, i) => { const a = Math.PI / 4 + (h2(i, s, 1) - 0.5) * 2.0, z = z0 + 0.42 * h2(i, s, 2), c = Math.cos(a), q = Math.sin(a), l = 0.16 + 0.16 * h2(i, s, 3); return [[X + c * r, Y + q * r, z], [X + c * (r + 0.06), Y + q * (r + 0.03) - 0.02, z - l * 0.6], [X + c * (r + 0.05) + 0.03, Y + q * (r + 0.06), z - l]]; });
  put((x, y, z) => { let e = 9; for (const q of Q) e = mn(e, capsule(x, y, z, q[0], q[1], 0.03, 0.024), capsule(x, y, z, q[1], q[2], 0.024, 0.006)); return e * 0.9; }, BERRY, round(X, Y, r + 0.3, z0 + 0.5), true, X + Y + 0.03, (_x, _y, z) => (fr(z * 9) < 0.3 ? 0.4 : 1.6));
}
/** A gnawed thigh or shoulder bone, whole, two knuckles at each end: as long as an arm. */
function gnawed(X: number, Y: number, t: number, l: number): void {
  const V = turned(X, Y, t);
  put(V((u, w, z) => mn(capsule(u, w, z, [-l, 0, 0.07], [l, 0.03, 0.08], 0.036, 0.032), hy(u + l, w - 0.05, z - 0.08) - 0.066, hy(u + l, w + 0.05, z - 0.08) - 0.06, hy(u - l, w - 0.04, z - 0.09) - 0.058, hy(u - l, w + 0.07, z - 0.08) - 0.05)), BONE, round(X, Y, l + 0.15, 0.2), false, X + Y, V((u) => (ab(fr(u * 11) - 0.5) > 0.4 ? -1.2 : 0.2)));
}
/** A great cage of ribs, higher than a man's knee: something larger than a deer lay down here. */
function greatRibs(X: number, Y: number, t: number): void {
  const V = turned(X, Y, t);
  put(V((u, w, z) => { let e = capsule(u, w, z, [-0.95, 0, 0.13], [0.9, 0.05, 0.16], 0.07, 0.055); for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const a = -0.72 + i * 0.24, k = 1 - ab(i - 2.5) * 0.09, hi = i === 4 && q > 0 ? 0.35 : 1; e = mn(e, capsule(u, w, z, [a, 0, 0.14], [a + 0.05, q * 0.4 * k, 0.42 * k], 0.042, 0.036)); if (hi === 1) e = mn(e, capsule(u, w, z, [a + 0.05, q * 0.4 * k, 0.42 * k], [a + 0.1, q * 0.24 * k, 0.82 * k], 0.036, 0.016)); } return e * 0.9; }),
    BONE, round(X, Y, 1.15, 0.95), true, X + Y, (_x, _y, z) => (z < 0.2 ? -0.9 : 0.2));
}
function theDen(taken: number[][], T: P.Thing9List): void {
  const [gx, gy] = [GLADE[0], GLADE[1]], F0 = Math.SQRT1_2;
  // (the first place behind the open ground, going up the screen; `o` tiles off to one side)
  const edge = (o: number, back: number, r: number): number[] | null => {
    for (let k = 2; k < 14; k += 0.25) { const x = gx - F0 * k + F0 * o, y = gy - F0 * k - F0 * o; if (!A.kindAt(Math.floor(x), Math.floor(y))) return null; if (far(x, y) > back && P.riverNear(x, y)[0] > RIVER + 1.4 && taken.every((q) => hy(q[0] - x, q[1] - y) > r)) return [x, y]; }
    return null;
  };
  // (nothing that stands before it, toward us)
  const open = (x: number, y: number): boolean => T.every((t) => !/standing stone|white dead tree/.test(t[0]) || ab(t[1] - t[2] - x + y) > 2.6 || t[1] + t[2] < x + y || t[1] + t[2] > x + y + 7);
  const first = (os: number[], back: number, r: number): number[] | null => { for (const need of [true, false]) for (const o of os) { const q = edge(o, back, r); if (q && P.wayNear(q[0], q[1]) > 2 && (!need || open(q[0], q[1]))) return q; } return null; };
  const rk = first([0, 1, -1, 2, -2, 3, -3], 0.7, 1.2) ?? [gx - 5, gy - 5];
  cryRock(rk[0], rk[1]); den.rock = [rk[0], rk[1], 1.02];
  taken.push([rk[0], rk[1], 1.9], [rk[0] + 1, rk[1] + 1, 1.3], [rk[0] - 0.8, rk[1] - 0.8, 0.9]);
  const hl = first([-5, 5, -6, 6, -4, 4, -7, 7], 0.8, 1.5);
  if (hl) {
    hollowUnder(hl[0], hl[1], mn(allowed(hl[0], hl[1], 0.8), 3.6)); den.hole = hl; taken.push([hl[0], hl[1], 1.9], [hl[0] + 1.1, hl[1] + 1.1, 1.1]);
    hairOn(hl[0] + 0.25, hl[1] + 0.25, 0.55, 5, 0.5);
    for (let i = 0; i < 5; i++) gnawed(hl[0] + 1.0 + 1.1 * h2(i, 2, 9), hl[1] + 1.0 + 1.3 * (h2(i, 3, 9) - 0.3), h2(i, 4, 9) * 3, 0.2 + 0.08 * h2(i, 5, 9));
    // (its way out into the glade, and back)
    for (const [ex, ey, sw] of [[gx, gy, 0.9], [rk[0] + 1.7, rk[1] + 1.7, -0.7]]) {
      const n = Math.floor(hy(ex - hl[0] - 1, ey - hl[1] - 1) / 0.55), a = Math.atan2(ey - hl[1] - 1, ex - hl[0] - 1);
      for (let i = 1; i < n; i++) { const u = i / n, b = sw * Math.sin(u * 3.1), side = (i & 1 ? 0.15 : -0.15), x = hl[0] + 1 + (ex - hl[0] - 1) * u - Math.sin(a) * (b + side), y = hl[1] + 1 + (ey - hl[1] - 1) * u + Math.cos(a) * (b + side); if (isFloor(Math.floor(x), Math.floor(y))) track(x, y, a + sw * Math.cos(u * 3.1) * 3.1 / mx(3, n * 0.55)); }
    }
  }
  // (what it has eaten, all round the open ground's edge, where nobody fights)
  let n = 0;
  for (let k = 0; k < 40 && n < 9; k++) {
    const a = k * 2.399 + 0.6, dx = Math.cos(a), dy = Math.sin(a); let r = 2;
    while (r < 14 && isFloor(Math.floor(gx + dx * r), Math.floor(gy + dy * r))) r += 0.25;
    const x = gx + dx * (r - 0.9), y = gy + dy * (r - 0.9);
    if (r < 4 || r > 13 || P.wayNear(x, y) < 1.3 || P.riverNear(x, y)[0] < 1.6 || !taken.every((q) => hy(q[0] - x, q[1] - y) > 1.1 + q[2] * 0.5)) continue;
    if (n === 1 && dx + dy < 0.2) greatRibs(x, y, h2(k, 7) * 3); else if (n % 3 === 0) bones(x, y, k * 5 + 1); else gnawed(x, y, h2(k, 8) * 3, 0.2 + 0.1 * h2(k, 9));
    if (n % 2) gnawed(x + 0.5, y - 0.35, h2(k, 6) * 3, 0.17);
    taken.push([x, y, 0.7]); n++;
  }
  for (const t of T) if (t[0].includes('white dead tree')) hairOn(t[1] + 0.04, t[2] - 0.02, 0.13, Math.round(t[1] * 7));
}

// --- the bridges: split logs across two trunks, low rails of poles ---
function bridge(b: Land9['bridges'][number]): void {
  // (it lies the way the stream is crossed; whole planks, each a hand wide, none quite straight)
  const V = turned(b.x, b.y, b.ang), L = b.len / 2 + 0.55, W = b.wide / 2 + 0.05, R = L + W;
  put(V((u, w, z) => { const k = Math.floor(u / 0.17), e = fr(u / 0.17) - 0.5, h = 0.13 * mx(0, 1 - (u / L) ** 2), l = W + 0.1 * (h2(k, 1, 5) - 0.5); return mn(mx(ab(e) * 0.17 - 0.076, ab(w) - l, ab(z - 0.03 - h) - 0.045, ab(u) - L), mx(ab(ab(w) - W + 0.22) - 0.09, z - 0.0 - h, ab(u) - L - 0.12)) * 0.9; }), V((_u, w, z) => (ab(w) > W - 0.02 && z < 0.02 ? BARK : WOOD)), [b.x - R, b.y - R, -0.2, b.x + R, b.y + R, 0.26], false, b.x + b.y, V((u, w) => (h2(Math.floor(u / 0.17), 2, 5) - 0.5) * 0.9 + (fr(w * 3 + h2(Math.floor(u / 0.17), 3) * 3) < 0.1 ? -0.7 : 0) - 0.1));
  for (const s of [-1, 1]) {
    const c = Math.cos(b.ang), n = Math.sin(b.ang), X = b.x - n * s * (W + 0.06), Y = b.y + c * s * (W + 0.06);
    put(V((u, w, z) => { const g = w - s * (W + 0.06); return mn(mx(ab(ab(u) - L * 0.86) - 0.05, ab(g) - 0.05, z - 0.62), mx(ab(u) - 0.05, ab(g) - 0.05, z - 0.66), capsule(u, g, z, [-L, 0, 0.5], [L, 0, 0.55], 0.04, 0.035)); }), BARK, [X - L - 0.1, Y - L - 0.1, 0, X + L + 0.1, Y + L + 0.1, 0.7], true, X + Y + (s > 0 ? 0.1 : -0.6));
  }
}

// --- what can be opened or broken ---
/** The hunter's basket, of split roots, with berries in it; or a keg bound with withies. */
function basket(X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17);
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 6; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.18, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.07, z - 0.05)); } return q; }, m: (x, y) => (noise(x * 5, y * 5, s) > 0.62 ? BERRY : HIDE), stand: false, d: X + Y, box: round(X, Y, 0.55, 0.12) }];
  return [{ f: (x, y, z) => { const a = x - X, b = y - Y, q = hy(a, b), r = 0.25 + 0.16 * Math.sin(mn(1, z / 0.5) * 2.2); return mn(mx(q - r, z - 0.48), mx(q - r - 0.03, ab(z - 0.46) - 0.04), mx(q - 0.27 - (0.58 - z) * 0.5, 0.45 - z, z - 0.57), mx(ab(hy(a, z - 0.46) - 0.32) - 0.025, ab(b) - 0.03, 0.46 - z)) * 0.85; }, m: (x, y, z) => (z > 0.49 && hy(x - X, y - Y) < 0.29 && ab(hy(x - X, z - 0.46) - 0.32) > 0.03 ? BERRY : HIDE), v: (x, y, z) => ((Math.floor(z / 0.085) + Math.floor(Math.atan2(y - Y, x - X) * 3.2)) & 1 ? 0.55 : -0.35), stand: true, d: X + Y, box: round(X, Y, 0.45, 0.85) }];
}
function keg(X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17);
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 7; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.8, b = y - Y - (h2(i, s, 1) - 0.5) * 0.8, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.26, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.06, z - 0.06)); } return q; }, m: WOOD, stand: false, d: X + Y, box: round(X, Y, 0.65, 0.1) }];
  return [{ f: (x, y, z) => { const q = hy(x - X, y - Y), r = 0.27 + 0.07 * Math.sin((z / 0.72) * 3.14); return mn(mx(q - r, z - 0.72, -mx(q - r + 0.05, 0.67 - z)), mx(q - r - 0.022, mn(ab(z - 0.16), ab(z - 0.56)) - 0.035)); }, m: (x, y, z) => (mn(ab(z - 0.16), ab(z - 0.56)) < 0.04 && hy(x - X, y - Y) > 0.27 ? BARK : WOOD), v: (x, y, z) => (z > 0.7 ? 0.4 : fr(Math.atan2(y - Y, x - X) * 1.9) < 0.14 ? -0.9 : 0.1), stand: true, d: X + Y, box: round(X, Y, 0.42, 0.74) }];
}
function strongbox(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => mn(mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9), open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, _y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? BRASS : WOOD; }, v: (_x, _y, z) => (fr(z / 0.12) < 0.16 ? -0.6 : 0.2), stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}
/** The hunters' pit: axed stakes that spring out of the needles. */
function stakes(q: any, k: number): Put[] {
  const top = [0.05, 0.12, 0.2, 0.42, 0.66, 0.8, 0.85][k], out: Put[] = [];
  for (let j = q.y; j < q.y + q.h; j++) for (let i = q.x; i < q.x + q.w; i++) out.push({ f: (x, y, z) => { let e = 9; for (let n = 0; n < 5; n++) { const a = [0.24, 0.76, 0.5, 0.24, 0.76][n], b = [0.24, 0.24, 0.5, 0.76, 0.76][n], l = (h2(n, i, j) - 0.5) * 0.25; e = mn(e, mx(hy(x - i - a - l * z, y - j - b) - mn(0.075, mx(0.004, (top - z) * 0.3)), z - top)); } return e * 0.9; }, m: (_x, _y, z) => (z > top - 0.22 ? WOOD : BARK), v: (_x, _y, z) => (z > top - 0.22 ? 1 : 0), stand: true, d: i + j + 1, box: [i, j, 0, i + 1, j + 1, top + 0.02] });
  return out;
}
/** THE WAY ON: two dead trunks bowed into a gate, and a knot of roots between them that draws apart when he has fallen. */
function gateOn(X: number, Y: number, alongX: boolean): void {
  for (const s of [-1, 1]) { const a = alongX ? X + s * 1.15 : X, b = alongX ? Y : Y + s * 1.15; clawed(a, b, 3.6, alongX ? X : X + 0.001, alongX ? Y + 0.001 : Y, 40 + s, true, 0, a + b); }
}
function knot(X: number, Y: number, alongX: boolean, k: number): Put[] {
  const o = k * 0.95, Q: V3[] = [];
  for (let i = 0; i < 9; i++) { const s = i & 1 ? 1 : -1, z0 = 0.05 + 0.2 * i, l = 1.35 * (1 - o * 0.85) * (0.8 + 0.3 * h2(i, 7)); Q.push([s * 1.15, 0, z0 * (1 - o * 0.5), s * (1.15 - l * 0.6), 0.16 * (h2(i, 3) - 0.5) * 2, (z0 + 0.25) * (1 - o * 0.6), s * (1.15 - l), 0.2 * (h2(i, 4) - 0.5), (z0 + 0.1 + 0.3 * h2(i, 5)) * (1 - o * 0.75)]); }
  return [{ f: (x, y, z) => { const u = alongX ? x - X : y - Y, w = alongX ? y - Y : x - X; let e = 9; for (const q of Q) e = mn(e, capsule(u, w, z, [q[0], q[1], q[2]], [q[3], q[4], q[5]], 0.13, 0.09), capsule(u, w, z, [q[3], q[4], q[5]], [q[6], q[7], q[8]], 0.09, 0.025)); return e * 0.9; }, m: BARKD, v: (x, y, z) => (fr((x + y) * 3 + z * 4) < 0.25 ? -0.9 : 0.2), stand: true, d: X + Y, box: round(X, Y, 1.5, 2.3) }];
}

// --- the wood, tree by tree ---
const eyes: number[][] = [];
/** Pines at the camp's far edge that stand by themselves: one can be torn out (its chieftain's fight). */
const pulls: { at: number[]; up: Put[] }[] = [];
function wood(L: Layout, T: P.Thing9List): { herd: Put[][]; herdAt: number[]; cabinAt: number[]; giantAt: number[] } {
  const { W, H } = A, taken: number[][] = T.filter((t) => t[3] || t[4] === 'piece').map((t) => [t[1], t[2], 1.0]), land = P.theLand();
  const clear = (x: number, y: number, r: number): boolean => taken.every((q) => hy(q[0] - x, q[1] - y) > r + q[2]);
  taken.push([land.exit.x, land.exit.y, 2.0], [land.holds[0].gx, land.holds[0].gy - 1, 3.2], [land.holds[0].gx - 2.6, land.holds[0].gy, 1.4], [land.holds[0].gx + 2.6, land.holds[0].gy, 1.4]);
  for (const b of land.bridges) taken.push([b.x, b.y, 2]);
  theDen(taken, T);
  const wet = (x: number, y: number, r: number): boolean => P.riverNear(x, y)[0] < RIVER + r;
  // THE THREE SMALLER, each where the wood behind the open ground has room for it and nothing hides it: on the far side, high on the screen
  const best = (score: (x: number, y: number) => number): number[] => { let b = -1e9, at = [0, 0]; for (let j = 4; j < H - 14; j++) for (let i = 4; i < W - 14; i++) { if (!A.kindAt(i, j) || isFloor(i, j)) continue; const v = score(i + 0.5, j + 0.5); if (v > b) (b = v), (at = [i + 0.5, j + 0.5]); } return b > -1e8 ? at : [0, 0]; };
  const start = land.arrive, seenFrom = (x: number, y: number): boolean => { let n = 0; for (let k = 2; k <= 5; k++) if (isFloor(Math.floor(x + k), Math.floor(y + k))) n++; return n >= 3; };
  const cabinAt = best((x, y) => (far(x, y) < 1.9 || far(x, y) > 3 || !seenFrom(x, y) || allowed(x, y, 1.6) < 4 || wet(x, y, 2.4) || death(x, y) > 0.3 || hy(x - YARD[0], y - YARD[1]) < 11 || hy(x - CAMP[0], y - CAMP[1]) < 16 || !clear(x, y, 2) ? -1e9 : -ab(hy(x - start.x, y - start.y) - 17)));
  if (cabinAt[0]) { cabin(cabinAt[0], cabinAt[1], 5, false); taken.push([cabinAt[0], cabinAt[1], 2.0], [cabinAt[0] + 1.6, cabinAt[1] + 1.6, 1.7], [cabinAt[0] + 3.2, cabinAt[1] + 3.2, 1.2]); }
  // (the giant lies over the stream where the stream comes out of the wood at the top of the screen)
  const giantAt = best((x, y) => { const r = P.riverNear(x, y); return r[0] > 0.3 || far(x, y) < 1.3 || far(x, y) > 5.5 || allowed(x, y, 1.6) < 2.6 || ab(P.nightAt(x, y) - 0.5) < 0.45 ? -1e9 : -far(x, y) - (seenFrom(x, y) ? 0 : 3) - hy(x - start.x, y - start.y) * 0.01; });
  if (giantAt[0]) { const a = giantAt[0], b = giantAt[1]; giant(a - 1.9, b + 1.75, a + 2.6, b - 2.4, 8, false); for (const k of [-1, 0, 1, 2]) taken.push([a + k * 1.1, b - k * 1.02, 0.9]); taken.push([a - 2, b + 1.8, 1.3]); }
  const herdAt = best((x, y) => (far(x, y) < 3 || far(x, y) > 5.4 || !isFloor(Math.floor(x + 5), Math.floor(y + 5)) || allowed(x, y, 1.5) < 5 || wet(x, y, 2.4) || death(x, y) > 0.35 || !clear(x, y, 3) || P.duskAt(x, y) > 0.02 || P.nightAt(x, y) > 0.02 || hy(x - YARD[0], y - YARD[1]) < 11 ? -1e9 : -ab(hy(x - start.x, y - start.y) - 30)));
  // (they stand on a lit clearing of their own: no tree in it, none before it but bare trunks)
  P.CLEARING[0] = herdAt[0]; P.CLEARING[1] = herdAt[1];
  if (herdAt[0]) taken.push([herdAt[0], herdAt[1], 2.6], [herdAt[0] + 1.6, herdAt[1] + 1.6, 2.0], [herdAt[0] + 3.2, herdAt[1] + 3.2, 1.8]);
  const R = -Math.PI / 4, spots = [[-1.35, 1.35, R + 0.15, 1, 0.92], [0.35, 0.45, R + Math.PI - 0.2, 0, 0.8], [-0.7, -0.3, R - 0.2, 0, 0.78], [1.3, -1.35, R + Math.PI + 0.15, 0, 0.82]];
  const herd = herdAt[0] ? [false, true].map((up) => spots.flatMap(([a, b, t, h, k]) => deer(herdAt[0] + a, herdAt[1] + b, t, up, !!h, k))) : [];
  // THE WOOD LOOKS BACK: hollow trunks at the far edge, few: one in the green, then nearer to one another; in the dead wood most
  const rims: number[][] = [];
  for (let j = 3; j < H - 13; j++) for (let i = 3; i < W - 13; i++) { const x = i + 0.5, y = j + 0.5; if (A.kindAt(i, j) && !isFloor(i, j) && far(x, y) < 1.8 && seenFrom(x, y) && allowed(x, y, 0.8) > 3 && !wet(x, y, 1.2) && clear(x, y, 0.8) && P.nightAt(x, y) < 0.1 && P.duskAt(x, y) < 0.1) rims.push([h2(i, j, 61), x, y]); }
  rims.sort((a, b) => a[0] - b[0]);
  for (const [, x, y] of rims) { const g = death(x, y), gap = g > 0.62 ? 7 : g > 0.3 ? 10 : 24; if (hy(x - start.x, y - start.y) < 9 || eyes.some((e) => hy(e[0] - x, e[1] - y) < gap)) continue; const e = hollowTrunk(x, y, Math.round(x * 7 + y), false); eyes.push([...e.map((v) => Math.round(v * 1000) / 1000), Math.round(g * 100) / 100]); taken.push([x, y, 0.9], [x + 1, y + 1, 0.7]); }
  for (let k = 0; k < 40 && pulls.length < 6; k++) {
    const a = k * 2.4, e = CAMP[2] + 0.2 + 0.12 * (k % 20), x = CAMP[0] + Math.cos(a) * e, y = CAMP[1] + Math.sin(a) * e, up = allowed(x, y, 0.7);
    if (!A.kindAt(Math.floor(x), Math.floor(y)) || far(x, y) > 1.3 || (isFloor(Math.floor(x), Math.floor(y)) && L.walk[Math.floor(y) * L.w + Math.floor(x)]) || up < 2.7 || wet(x, y, 0.9) || !clear(x, y, 0.5)) continue;
    pulls.push({ at: [x, y], up: gathered(() => pine(x, y, mn(up, 3.7), 0.3, k * 13 + 5, true, 0)) });
    taken.push([x, y, 0.75]);
  }
  // (one he can come to: open ground square before it, and an open way from there to his fire; where the first round found too few, more are looked for)
  const open9 = (x: number, y: number): boolean => [[0.42, 0.42], [-0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]].every(([p, q]) => isFloor(Math.floor(x + p), Math.floor(y + q)) && !!L.walk[Math.floor(y + q) * L.w + Math.floor(x + p)]);
  const comes = (x: number, y: number): boolean => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => [1.6, 1.85, 2.1, 2.35].some((d) => {
    const u = x - p * d, v = y - q * d, l = hy(u - CAMP[0], v - CAMP[1]);
    if (l > 7.2 || !open9(u, v)) return false;
    for (let t = 0.5; t < l - 2; t += 0.5) if (!isFloor(Math.floor(u + ((CAMP[0] - u) * t) / l), Math.floor(v + ((CAMP[1] - v) * t) / l))) return false;
    return true;
  }));
  let good = pulls.filter((q) => comes(q.at[0], q.at[1])).length;
  if (good < 3) {
    const more: number[][] = [];
    for (let j = -44; j <= 44; j++) for (let i = -44; i <= 44; i++) {
      const x = CAMP[0] + i * 0.25, y = CAMP[1] + j * 0.25;
      if (!A.kindAt(Math.floor(x), Math.floor(y)) || far(x, y) > 1.3 || (isFloor(Math.floor(x), Math.floor(y)) && L.walk[Math.floor(y) * L.w + Math.floor(x)]) || wet(x, y, 0.9) || !clear(x, y, 0.5) || !comes(x, y)) continue;
      const up = allowed(x, y, 0.7);
      if (up >= 2.0) more.push([(up < 2.7 ? 9 : 0) + (x + y - CAMP[0] - CAMP[1]) * 0.3 + 2 * h2(i, j, 79), x, y, up]);
    }
    more.sort((a, b) => a[0] - b[0]);
    for (const [, x, y, up] of more) {
      if (good >= 4) break;
      if (!clear(x, y, 1.6)) continue;
      pulls.push({ at: [x, y], up: gathered(() => pine(x, y, mn(up, 3.7), 0.3, pulls.length * 13 + 7, true, 0)) });
      taken.push([x, y, 0.75]); good++;
    }
  }
  // HE LIVES HERE: at the clearing's far edge, where nothing hides it and nobody walks, what he has hung up and stood on end; on its floor only what one walks over
  const wanted: [number, number, (x: number, y: number, t: number) => void][] = [
    [2.7, 1.3, (x, y, t) => trophies(x, y, t)], [2.2, 1.2, (x, y, t) => stretched(x, y, t, 3)], [2.0, 1.4, (x, y, t) => campRibs(x, y, t)], [2.2, 1.2, (x, y, t) => stretched(x, y, t, 8, 0.92)], [0.9, 1.1, (x, y) => boneHeap(x, y, 5)], [2.7, 1.2, (x, y, t) => trophies(x, y, t + 0.3)], [0.9, 1.1, (x, y) => boneHeap(x, y, 11)],
  ];
  let spots9: number[][] = [];
  for (let j = Math.floor(CAMP[1] - 12); j < CAMP[1] + 12; j++) for (let i = Math.floor(CAMP[0] - 12); i < CAMP[0] + 12; i++) {
    const x = i + 0.5, y = j + 0.5, r = hy(x - CAMP[0], y - CAMP[1]);
    if (!A.kindAt(i, j) || isFloor(i, j) && L.walk[j * L.w + i] || far(x, y) > 1.6 || r > 10 || wet(x, y, 1.0) || !clear(x, y, 0.5)) continue;
    // (seen best at the far side: up the screen, and near the middle of it)
    spots9.push([(x + y - CAMP[0] - CAMP[1]) + 0.6 * ab(x - y - CAMP[0] + CAMP[1]) + 0.4 * r + 1.5 * h2(i, j, 77), x, y, allowed(x, y, 0.8)]);
  }
  spots9.sort((a, b) => a[0] - b[0]);
  for (const [need, r, make] of wanted) {
    const q = spots9.find((v) => v[3] >= need);
    if (!q) continue;
    make(q[1], q[2], Math.atan2(CAMP[1] + 5 - q[2], CAMP[0] + 5 - q[1]) - Math.PI / 2);
    taken.push([q[1], q[2], r - 0.4]);
    spots9 = spots9.filter((v) => hy(v[1] - q[1], v[2] - q[2]) > r + 0.8);
  }
  const flat = (r0: number, r1: number, need: number, s: number): number[] | null => { let b = -1e9, at: number[] | null = null; for (let k = 0; k < 220; k++) { const a = h2(k, s, 1) * 6.283, r = r0 + (r1 - r0) * h2(k, s, 2), x = CAMP[0] + Math.cos(a) * r, y = CAMP[1] + Math.sin(a) * r; let ok = true; for (const [p, q] of [[0, 0], [need, 0], [-need, 0], [0, need], [0, -need]]) if (!isFloor(Math.floor(x + p), Math.floor(y + q))) ok = false; if (!ok || wet(x, y, 0.8) || !laid.every((q) => hy(q[0] - x, q[1] - y) > need + q[2]) || !T.every((t) => hy(t[1] - x, t[2] - y) > need + (t[3] ? 0.6 : 0.1))) continue; const v = -(x + y) * 0.2 + h2(k, s, 3) * 1.5; if (v > b) (b = v), (at = [x, y]); } return at; };
  const laid: number[][] = [];
  const nest = flat(3, 7, 1.3, 1) ?? flat(3, 7, 1.0, 2); if (nest) { bed(nest[0], nest[1], 4); laid.push([...nest, 1.5]); }
  for (let k = 0; k < 3; k++) { const q = flat(1.8, 6, 0.8, 10 + k); if (q) { rug(q[0], q[1], h2(k, 3, 5) * 6, k + 20, 1.05); laid.push([...q, 1.1]); } }
  for (let k = 0; k < 4; k++) { const q = flat(1.6, 7, 0.5, 20 + k); if (q) { bones(q[0], q[1], k + 40, 1.5); laid.push([...q, 0.8]); } }
  // the trees that shut a tile of the open ground: whatever has room there
  const plant = (x: number, y: number, s: number, rim: boolean, sort = -1): void => {
    const g = death(x, y), f = far(x, y), up = allowed(x, y, 1.0), dim = mn(1.1, mx(0, f - 2.2) * 0.22), hall = hy(x - HALL[0], y - HALL[1]), r = sort < 0 ? h2(s, 62) : [0.1, 0.6, 0.5, 0.7, 0.2, 0.85, 0.65][sort], night = P.nightAt(x, y);
    if (hall < 17 && g > 0.6 && f < 3.4 && up > 3.4) { clawed(x, y, 3.4 + 1.2 * h2(s, 63), HALL[0], HALL[1], s, false); return; }
    if (up > 3.1) {
      // (the first row: old pines, their trunks bare, so that one sees in between them; then the full ones)
      const old = f < 2.4 ? 0.36 + 0.14 * h2(s, 64) : f < 5 ? 0.24 : 0.1, h = mn(up, 5.2, 3.9 + 1.2 * h2(s, 65));
      if (g > 0.8 && r < 0.55) snag(x, y, h * 0.86, s, false); else if (g > 0.55 && r < 0.2) snag(x, y, h * 0.8, s, false); else pine(x, y, h, old, s, false, dim);
      return;
    }
    // (toward us: what grows here may not hide the ground; the further from it the higher)
    const h = up * (0.86 + 0.1 * h2(s, 66));
    if (h > 1.25) { if (g > 0.75 && r < 0.4) snag(x, y, h, s, false); else pine(x, y, h, 0.06, s, false, mn(0.7, dim)); return; }
    const k = rim ? 1 : 0.9, stand = rim;
    if (r < 0.34) low(1, x, y, k * (0.9 + 0.35 * h2(s, 67)), s, stand); else if (r < 0.56) low(2, x, y, k * (0.8 + 0.4 * h2(s, 67)), s, stand); else if (r < 0.8 || night > 0.5) low(0, x, y, k * 1.15, s, stand); else if (r < 0.92) low(3, x, y, 1.1, s, stand); else low(5, x, y, 1.2, s, false);
  };
  const done: number[][] = [], free = (x: number, y: number, r: number): boolean => { for (const q of done) if (ab(q[0] - x) < r && ab(q[1] - y) < r && hy(q[0] - x, q[1] - y) < r) return false; return true; };
  const st = L.walk, way0 = (L as any).ways?.a1?.start?.at, first = way0 ? [way0.x, way0.y] : [-9, -9];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const c = j * L.w + i, x = i + 0.5, y = j + 0.5;
    if (L.tiles[c] !== 1 || st[c] || !A.kindAt(i, j) || hy(x - first[0], y - first[1]) < 2.6 || T.some((t) => t[3] && ab(t[1] - x) < 1.1 && ab(t[2] - y) < 1.1) || (L as any).props.some((p: any) => p.tx === i && p.ty === j) || wet(x, y, 0.5) || P.onBridge(i, j) || !clear(x, y, 0.1)) continue;
    // (never two alike beside one another, nor in a line: beside a lane they would stand like a wall of stones)
    const q = i * 131 + j * 17, a = x + (h2(q, 81) - 0.5) * 0.5, b = y + (h2(q, 82) - 0.5) * 0.5;
    plant(a, b, q, true, (((i * 2 + j) % 7) + 7) % 7); done.push([a, b]);
  }
  for (let q = 0; q * 1.32 < H; q++) for (let p = 0; p * 1.32 < W; p++) {
    const s = p * 71 + q * 1013, x = (p + 0.5 * (q & 1) + 0.18 + 0.64 * h2(s, 1)) * 1.32, y = (q + 0.18 + 0.64 * h2(s, 2)) * 1.32, f = far(x, y);
    if (f < 0.55 || f > 26 || !A.kindAt(Math.floor(x), Math.floor(y)) || wet(x, y, 0.75) || !clear(x, y, 0.45) || !free(x, y, 1.02)) continue;
    // (gaps: the wood stands in groups)
    if (h2(s, 3) < 0.1 || (f < 2.2 && noise(x * 0.5, y * 0.5, 63) < 0.3) || hy(x - first[0], y - first[1]) < 2.6) { if (f < 4 && allowed(x, y, 0.6) > 0.55) low(h2(s, 4) < 0.6 ? 0 : 1, x, y, 0.9, s, false); continue; }
    inGrove(x, y, () => plant(x, y, s, false)); done.push([x, y]);
  }
  return { herd, herdAt, cabinAt, giantAt };
}
/** Where he came in: the old road, between two posts of the hunter's gate, its bar thrown down. */
function wayIn(X: number, Y: number, along: boolean): void {
  const V = turned(X, Y, along ? Math.PI / 2 : 0);
  put(V((u, w, z) => mn(mx(oct(ab(u) - 1.25, w, 0.11), z - 1.25 + 0.1 * u), mx(ab(ab(u) - 1.25) - 0.05, ab(w - 0.12) - 0.03, ab(z - 0.95) - 0.12))), V((_u, w, z) => (w > 0.085 && z < 1.1 && z > 0.8 ? BONE : WOOD)), round(X, Y, 1.75, 1.5), true, X + Y);
  put(V((u, w, z) => beam(u, w, z, [-1.1, 0.5, 0.06], [0.9, 0.95, 0.07], 0.06)), WOOD, round(X, Y, 1.6, 0.2), false);
}

/** The floor laid: its map as the game has it, and every named thing of it (tools/floor9_things.ts). */
export function layPinewood(layout: Layout, T: { things: P.Thing9List; land: Land9 }): Laid {
  P.ground(layout, T);
  camp.length = 0; eyes.length = 0; pulls.length = 0;
  const land = T.land, L = layout as any, solid = new Set((L.props as any[]).map((p) => `${Math.floor(p.x)},${Math.floor(p.y)}`)), inside = land.holds[0].inside;
  const mine = T.things.filter((t) => !solid.has(`${Math.floor(t[1])},${Math.floor(t[2])}`) && !(t[1] > inside.x - 4 && t[1] < inside.x + inside.w + 4 && t[2] > inside.y - 4 && t[2] < inside.y + inside.h + 8));
  mine.forEach(([name, x, y], i) => thing(name, x, y, i));
  for (const b of land.bridges) bridge(b);
  const s0 = L.ways.a1.start, alongX = String(L.ways.a1.dir).startsWith('y'), E = land.exit;
  wayIn(s0.at.x + (String(s0.dir).startsWith('x') ? 0.9 : 0), s0.at.y + (String(s0.dir).startsWith('x') ? 0 : 0.9), String(s0.dir).startsWith('x'));
  gateOn(E.x, E.y, alongX);
  const w = wood(layout, mine);
  const movers: Mover[] = [], M = (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[]): void => { movers.push({ kind, i, x, y, steps }); };
  for (const p of L.props) M('prop', p.i, p.x, p.y, p.kind === 'chest' ? [strongbox(p.x, p.y, false), strongbox(p.x, p.y, true)] : p.kind === 'urn' ? [basket(p.x, p.y, false), basket(p.x, p.y, true)] : [keg(p.x, p.y, false), keg(p.x, p.y, true)]);
  L.hazards.forEach((q: any, i: number) => { put((x, y, z) => mx(ab(x - q.x - q.w / 2) - q.w / 2 + 0.03, ab(y - q.y - q.h / 2) - q.h / 2 + 0.03, z - 0.03), LITTER, [q.x, q.y, 0, q.x + q.w, q.y + q.h, 0.04], false, q.x + q.y, (x, y) => (hy(fr(x * 2) - 0.5, fr(y * 2) - 0.5) < 0.16 ? -2.4 : (noise(x * 6, y * 6, 3) - 0.5) * 1.4 - 0.4)); M('trap', i, q.x + q.w / 2, q.y + q.h / 2, Array.from({ length: 7 }, (_, k) => stakes(q, k))); });
  const h = land.holds[0];
  for (const g of altar(h.altar.x, h.altar.y)) A.add(g);
  M('hold0', 0, h.gx, h.gy, [gateLeaf(h.gx, h.gy, false), gateLeaf(h.gx, h.gy, true)]);
  M('onward', 0, E.x, E.y, Array.from({ length: 7 }, (_, k) => knot(E.x, E.y, alongX, k / 6)));
  camp.forEach((c, i) => M('camp', i, c.at[0], c.at[1], [c.up, c.down]));
  pulls.forEach((c, i) => M('pull', i, c.at[0], c.at[1], [c.up]));
  if (w.herd.length) M('herd', 0, w.herdAt[0], w.herdAt[1], w.herd);
  A.seal();
  const at = (n: string): number[] => { const t = mine.find((q) => q[0].includes(n)); return t ? [t[1], t[2]] : [0, 0]; };
  return { movers, more: { hours: P.hours(), region: P.regions(), rw: A.W, rh: A.H, flows: [A.rowOf(P.RUN), A.rowOf(P.RUND)], eyes, beam: at('moonbeam'), glade: GLADE, den: { rock: den.rock, hole: den.hole, stands: mine.filter((q) => /standing stone|white dead tree/.test(q[0]) && hy(q[1] - GLADE[0], q[2] - GLADE[1]) < GLADE[2] + 2).map((q) => [q[1], q[2], q[0].includes('stone') ? 1 : 0]) }, camp: CAMP, hall: HALL, fire: at("trolls' fire"), camps: camp.map((c) => [c.n, ...c.at]), pulls: pulls.map((c) => c.at), herd: w.herdAt, cabin: w.cabinAt, giant: w.giantAt, pick: [DEAD, GRASS, SERE].map((m) => A.rowOf(m)) } } as unknown as Laid;
}
