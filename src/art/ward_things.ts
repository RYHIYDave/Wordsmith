// WHAT STANDS AND LIES IN THE GATE WARD (floor 11 anew; the houses and the ground: ward_anew.ts): every named thing of the floor, built of flat pieces
// with edges, at the old look's size against the hero (1.5 high). NO PAPER AND NO WRITING: a proclamation is a black cloth, a notice board has none on it.
//   A thing is a list of parts, told about its own middle, `a` across its front, `b` out of it, `z` up; `turn` says which way its front looks
//   (0 toward +y, 1 toward +x, 2 toward -y, 3 toward -x).
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { box, capsule, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const fr = (v: number): number => v - Math.floor(v);
const SETT = 0, PLASTER = 1, OAK = 3, ASHLAR = 4, TILE = 5, GLASS = 7, LAMP = 8, WOOD = 9, RED = 10, CREAM = 11, BLUE = 12, IRON = 13, BRASS = 14, SHARD = 15, INK = 16, STRAW = 17, GREEN = 18;

/** What burns by itself: a stuff and the tone it burns at. */
let G = -1;
export const lampTone = (m: number, t: number): number => { G = t; return m; };
export function shine(m: number): void { if (m === LAMP) S.glow = G >= 0 ? G : 5.6; else if (G >= 0 && m === SHARD) S.glow = G; G = -1; }

/** THE PANES: where the light of the dome's pieces lies on the ground: its middle, how large (across, along), how it is turned (degrees), its colour (0 copper, 1 rose,
 *  2 violet), which of two sheets it moves with, and its corners cut off (0 to 1 each). Godot makes the picture of them. None on the Crier's square. */
export const PANES: number[][] = [
  // (the gate's street and the market)
  [19, 57.6, 11, 5.4, 6, 0, 0, 0.3, 0, 0.4, 0.2], [32.5, 52.5, 13.5, 7.6, -28, 0, 0, 0, 0.45, 0.25, 0.3], [35, 62.6, 10, 5.4, 16, 1, 1, 0.4, 0.2, 0, 0.35], [29, 45.5, 8, 5, 34, 2, 1, 0.2, 0.4, 0.3, 0],
  // (the great ward)
  [48, 57, 13, 7.4, -18, 0, 1, 0.3, 0, 0.4, 0.2], [59, 50.6, 9.5, 5.8, 24, 1, 0, 0, 0.4, 0.2, 0.45], [57, 66, 11, 5.6, -10, 0, 0, 0.4, 0.25, 0.1, 0.35], [69.5, 57.8, 12, 7.2, 15, 0, 1, 0.2, 0.45, 0.3, 0], [73, 66.5, 8, 5, -30, 2, 0, 0.4, 0, 0.3, 0.3], [44, 67, 8, 4.6, 28, 2, 0, 0.3, 0.3, 0, 0.4],
  // (the side squares and lanes)
  [50, 45, 12.5, 7.6, -20, 0, 1, 0.4, 0.1, 0.35, 0.2], [60.5, 44, 7.6, 5, 24, 1, 0, 0.1, 0.4, 0, 0.35], [45.5, 39, 9, 6, 14, 1, 0, 0.4, 0, 0.4, 0.2], [50.2, 31.5, 8, 4.4, 66, 0, 1, 0.3, 0.2, 0.4, 0.1], [52, 21.8, 12, 7.4, -18, 0, 0, 0.2, 0.4, 0.25, 0.3], [45.5, 23.5, 6, 4.2, 44, 2, 1, 0.3, 0, 0.4, 0.2],
  [28.6, 34.5, 10.5, 7, 16, 0, 1, 0, 0.45, 0.2, 0.4], [29.8, 41.5, 6, 4, 58, 1, 0, 0.4, 0.2, 0, 0.3], [53.4, 75.4, 7.5, 4.2, 64, 0, 0, 0.2, 0.4, 0.3, 0], [51, 83.6, 12.5, 8, -24, 0, 1, 0.4, 0.15, 0.3, 0.35], [56, 88, 6.5, 4.6, 20, 1, 0, 0.2, 0.4, 0, 0.3], [46.5, 79.5, 6.5, 4.4, 12, 2, 0, 0.3, 0, 0.4, 0.2],
];

type Part = { f: F3; m: number | F3; v?: number | F3 };
/** Parts put into the place: about (X, Y), turned; `b`: the box about the middle [half across, back, front, high]. */
function make(X: number, Y: number, turn: number, parts: Part[], half: number, back: number, front: number, high: number, o: Partial<Put> = {}): Put {
  const loc = (F: F3): F3 => (turn === 0 ? (x, y, z) => F(x - X, y - Y, z) : turn === 1 ? (x, y, z) => F(-(y - Y), x - X, z) : turn === 2 ? (x, y, z) => F(-(x - X), -(y - Y), z) : (x, y, z) => F(y - Y, -(x - X), z));
  const near = (a: number, b: number, z: number): Part => { let d = 1e9, q = parts[0]; for (const p of parts) { const e = p.f(a, b, z); if (e < d) (d = e), (q = p); } return q; };
  const f: F3 = (a, b, z) => { let d = 1e9; for (const p of parts) { const e = p.f(a, b, z); if (e < d) d = e; } return d; };
  const B = turn === 0 ? [X - half, Y - back, X + half, Y + front] : turn === 1 ? [X - back, Y - half, X + front, Y + half] : turn === 2 ? [X - half, Y - front, X + half, Y + back] : [X - front, Y - half, X + back, Y + half];
  return {
    f: loc(f), m: loc((a, b, z) => { const q = near(a, b, z); return typeof q.m === 'number' ? q.m : q.m(a, b, z); }), v: loc((a, b, z) => { const q = near(a, b, z); return 0.7 + (typeof q.v === 'function' ? q.v(a, b, z) : q.v ?? 0); }),
    box: [B[0], B[1], 0, B[2], B[3], high], stand: true, ...o,
  };
}
const P = (f: F3, m: Part['m'], v?: Part['v']): Part => ({ f, m, v });
const bx = (ca: number, cb: number, cz: number, ra: number, rb: number, rz: number): F3 => (a, b, z) => box(a, b, z, ca, cb, cz, ra, rb, rz);
const rod = (p: number[], q: number[], r: number, r2 = r): F3 => (a, b, z) => capsule(a, b, z, p, q, r, r2);
/** An eight-sided post or tub from z0 to z1, r wide at its foot, r2 at its top. */
const post = (ca: number, cb: number, z0: number, z1: number, r: number, r2 = r): F3 => (a, b, z) => mx(oct(a - ca, b - cb, r + (r2 - r) * mn(1, mx(0, (z - z0) / (z1 - z0)))), z0 - z, z - z1) * 0.92;
/** Something turned on a lathe: its breadth at each height. */
const turned = (z0: number, z1: number, R: (t: number) => number): F3 => (a, b, z) => mx(oct(a, b, R(mn(1, mx(0, (z - z0) / (z1 - z0))))), z0 - z, z - z1) * 0.7;
const planks = (n: number, along: 'a' | 'b' | 'z' = 'a'): F3 => (a, b, z) => { const u = along === 'a' ? a : along === 'b' ? b : z, k = Math.floor(u * n + 50); return (h2(k, n, 71) - 0.5) * 0.7 - (fr(u * n + 50) < 0.16 ? 0.9 : 0); };

// --- small stuff ---
function barrel(X: number, Y: number, broken: boolean): Put[] {
  const hoop: F3 = (_a, _b, z) => (ab(z - 0.16) < 0.035 || ab(z - 0.6) < 0.035 ? IRON : WOOD), st: F3 = (a, b) => (fr(Math.atan2(b, a) * 2.2) < 0.2 ? -0.7 : 0);
  if (!broken) return [make(X, Y, 0, [P(turned(0, 0.76, (t) => 0.2 + 0.07 * Math.sin(3.14 * t)), hoop, (a, b, z) => (z > 0.74 && hy(a, b) < 0.18 ? -1.2 + planks(8)(a, b, z) : st(a, b, z)))], 0.32, 0.32, 0.32, 0.8)];
  return [make(X, Y, 0, [0, 1, 2, 3, 4].map((k) => { const t = k * 1.3, c = Math.cos(t), s = Math.sin(t); return P((a, b, z) => box(a * c + b * s, -a * s + b * c, z, 0.17, 0.06, 0.04, 0.17, 0.045, 0.03 + 0.01 * k), WOOD, k * 0.2); }).concat([P((a, b, z) => mx(ab(hy(a + 0.1, b - 0.1) - 0.2) - 0.02, z - 0.05), IRON)]), 0.42, 0.42, 0.42, 0.2, { stand: false })];
}
function urn(X: number, Y: number, broken: boolean): Put[] {
  if (!broken) return [make(X, Y, 0, [P(turned(0, 0.72, (t) => (t < 0.1 ? 0.13 : t < 0.62 ? 0.13 + 0.15 * Math.sin((t - 0.1) * 3.0) : t < 0.84 ? 0.25 - 0.75 * (t - 0.62) : 0.13)), (_a, _b, z) => (ab(z - 0.42) < 0.05 ? CREAM : BLUE), (_a, _b, z) => (z > 0.7 ? -1.5 : 0.4))], 0.32, 0.32, 0.32, 0.76)];
  return [make(X, Y, 0, [0, 1, 2, 3, 4, 5].map((k) => { const t = k * 1.05, r = 0.1 + 0.14 * h2(k, 1, 72); return P((a, b, z) => taper(a - Math.cos(t) * r, b - Math.sin(t) * r, z, 0, 0.08 + 0.06 * h2(k, 2, 72), 0.09, 0.07, 0.3), k === 2 ? CREAM : BLUE, 0.4); }), 0.42, 0.42, 0.42, 0.2, { stand: false })];
}
/** A merchant's strongbox: oak, iron bands, a brass lock. */
function chest(X: number, Y: number, open: boolean): Put[] {
  const body: F3 = (a, b, z) => mx(box(a, b, z, 0, 0, 0.21, 0.38, 0.25, 0.21), open ? -mx(ab(a) - 0.32, ab(b) - 0.19, 0.1 - z) : -9);
  const lid: F3 = open ? (a, b, z) => mx(ab(a) - 0.4, ab((b + 0.32) * 0.94 + (z - 0.58) * 0.34) - 0.05, ab((z - 0.58) * 0.94 - (b + 0.32) * 0.34) - 0.24) : (a, b, z) => mx(ab(a) - 0.4, ab(b) - 0.27, 0.42 - z, z - 0.6 + b * b * 1.6);
  const m: F3 = (a, b, z) => (open && ab(a) < 0.33 && ab(b) < 0.2 && z < 0.4 ? INK : ab(a) < 0.07 && b > 0.2 && ab(z - 0.4) < 0.09 ? BRASS : ab(ab(a) - 0.26) < 0.045 || ab(z - 0.41) < 0.03 ? BRASS : OAK);
  return [make(X, Y, 0, [P((a, b, z) => mn(body(a, b, z), lid(a, b, z)), m, (a, b, z) => 0.8 + (m(a, b, z) === BRASS ? 0.8 : planks(5, 'z')(a, b, z) * 0.6))], 0.46, 0.62, 0.36, 0.95)];
}
const sacks: Part[] = [[-0.22, 0, 0.17], [0.2, 0.06, 0.15], [0, -0.1, 0.42]].map(([p, q, z0], k) => P((a, b, z) => (hy((a - p) / 1.15, (b - q) / 0.95, (z - z0) / 0.9) - 0.21) * 0.8, STRAW, (a, _b, z) => (z > z0 + 0.14 && ab(a - p) < 0.06 ? 0.8 : -0.1 * k)));
const crate = (p: number, q: number, z0: number, r: number, m = WOOD): Part => P(bx(p, q, z0 + r, r, r, r), m, (a, b, z) => (ab(ab(a - p) - r + 0.035) < 0.035 || ab(ab(z - z0 - r) - r + 0.035) < 0.035 || ab(ab(b - q) - r + 0.035) < 0.035 ? 0.7 : planks(7, 'z')(a, b, z) - 0.2));
const fruit = (p: number, q: number, z0: number, n: number, ra: number, rb: number, m: number): Part => P((a, b, z) => { const k = Math.round((a - p) / 0.1), l = Math.round((b - q) / 0.1); return ab(k) * 0.1 > ra || ab(l) * 0.1 > rb ? mx(ab(a - p) - ra, ab(b - q) - rb, z - z0) + 0.03 : hy(a - p - k * 0.1, b - q - l * 0.1, z - z0 - 0.03 * h2(k, l, n)) - 0.062; }, m, (a, b) => (h2(Math.round((a - p) / 0.1), Math.round((b - q) / 0.1), n + 1) - 0.4) * 1.4);
const basket = (p: number, q: number, m: number, n: number): Part[] => [P(post(p, q, 0, 0.26, 0.17, 0.22), STRAW, (a, b, z) => (fr(z * 11) < 0.35 !== fr(Math.atan2(b - q, a - p) * 3) < 0.5 ? -0.7 : 0.2)), fruit(p, q, 0.27, n, 0.16, 0.16, m)];

// --- the market ---
const COLOURS = [[RED, CREAM], [BLUE, CREAM], [GREEN, CREAM], [RED, STRAW]];
/** (`blown`: his entrance's: the awning lifted by the storm over its back beam and inside out, so far round, radians) */
function stall(n: number, smashed: boolean, blown = -0.4): Part[] {
  const [c1, c2] = COLOURS[n % 4], stripe: F3 = (a) => (fr((a + 4) / 0.36) < 0.5 ? c1 : c2), H = 1.62;
  if (smashed) return [
    P((a, b, z) => box(a, b * 0.92 + z * 0.38, z * 0.92 - b * 0.38, 0.05, 0.05, 0.3, 0.72, 0.36, 0.035), WOOD, planks(5)),
    P(rod([-0.7, -0.3, 0], [-0.5, -0.36, 1.05], 0.035), OAK), P(rod([0.66, -0.28, 0], [0.75, -0.3, 0.7], 0.035), OAK), P(rod([-0.6, 0.45, 0.04], [0.5, 0.2, 0.08], 0.035), OAK),
    P((a, b, z) => mx(ab(a - 0.1) - 0.62, ab(b - 0.12) - 0.4, ab(z - 0.42 + 0.35 * ab(a) + 0.14 * Math.sin(a * 7 + b * 3) + b * 0.25) - 0.025) * 0.55, stripe, (a, b) => 0.5 * Math.sin(a * 7 + b * 3)), fruit(-0.4, 0.5, 0.02, n, 0.2, 0.1, RED),
  ];
  const aw = (b: number): number => H - 0.1 - (b + 0.35) * 0.42;
  return [
    P(bx(0, 0.02, 0.36, 0.76, 0.3, 0.33), WOOD, planks(5)), P(bx(0, 0.04, 0.72, 0.82, 0.36, 0.03), WOOD, 0.6),
    ...[-0.78, 0.78].flatMap((s) => [P(bx(s, -0.32, 0.8, 0.035, 0.035, 0.8), OAK, 0.3), P(bx(s, 0.44, 0.6, 0.03, 0.03, 0.6), OAK, 0.3)]),
    // (its awning, striped, sloping to the front, a scalloped edge)
    ...(blown > -0.3 ? [P((a, b, z) => { const c = Math.cos(blown), s = Math.sin(blown), p = b + 0.36, q = z - 1.56, u = p * c + q * s, w = -p * s + q * c; return mx(ab(a) - 0.9 + 0.05 * u * u, -0.03 - u, u - 1.0 - 0.06 * Math.sin(a * 5), ab(w - 0.07 * u * Math.sin(a * 6 + blown * 5)) - 0.024) * 0.75; }, stripe, (a, b) => 0.5 + 0.5 * Math.sin(a * 6 + b * 3 + blown * 5))] : []),
    ...(blown > -0.3 ? [] : [P((a, b, z) => mx(ab(a) - 0.9, -0.42 - b, b - 0.6, ab(z - aw(b) + 0.03 * ab(Math.sin(a * 2)) ) - 0.022) * 0.85, stripe, 0.5),
    P((a, b, z) => mx(ab(a) - 0.9, ab(b - 0.6) - 0.02, z - aw(0.6), aw(0.6) - 0.1 - 0.07 * ab(Math.cos((a + 4) / 0.36 * 6.283)) - z), stripe, 0.1)]),
    fruit(-0.45, 0.08, 0.78, n * 3, 0.2, 0.2, [RED, GREEN, STRAW][n % 3]), n % 2 ? crate(0.32, 0.05, 0.74, 0.13) : P(post(0.35, 0.05, 0.74, 1.0, 0.1, 0.13), BRASS, 0.3), fruit(0.62, 0.12, 0.78, n * 5, 0.08, 0.16, [STRAW, RED, GREEN][n % 3]),
  ];
}
const wheelAt = (p: number, q: number, r: number): Part => P((a, b, z) => { const u = a - p, w = z - r, d = hy(u, w), t = Math.atan2(w, u); return mx(ab(b - q) - 0.03, mn(ab(d - r + 0.03) - 0.035, mx(d - r, ab(Math.sin(t * 4)) * d - 0.03), d - 0.06)) * 0.8; }, OAK, 0.4);
const cart: Part[] = [P((a, b, z) => mx(box(a, b, z, 0, 0, 0.55, 0.58, 0.3, 0.17), -box(a, b, z, 0, 0, 0.62, 0.53, 0.25, 0.17)), WOOD, planks(8, 'z')), wheelAt(0, 0.36, 0.34), wheelAt(0, -0.36, 0.34), P(rod([0.55, 0.24, 0.46], [1.05, 0.24, 0.3], 0.03), OAK), P(rod([0.55, -0.24, 0.46], [1.05, -0.24, 0.3], 0.03), OAK), P(rod([-0.5, 0, 0], [-0.5, 0, 0.4], 0.035), OAK), fruit(-0.05, 0, 0.6, 9, 0.44, 0.18, STRAW)];
const well = (tongues: boolean): Part[] => [
  P((a, b, z) => mx(oct(a, b, 0.56), -oct(a, b, 0.4), z - 0.56, -z), ASHLAR, (a, b, z) => { const t = Math.atan2(b, a) * 1.9 + (Math.floor(z / 0.19) & 1) * 0.5; return (h2(Math.floor(t), Math.floor(z / 0.19), 73) - 0.5) * 0.5 - (fr(z / 0.19) < 0.13 || fr(t) < 0.07 ? 0.8 : 0) + (z > 0.54 ? 0.5 : 0); }),
  P(post(0, 0, 0, 0.3, 0.41), INK, 0), P(bx(-0.5, 0, 0.8, 0.045, 0.045, 0.8), OAK, 0.3), P(bx(0.5, 0, 0.8, 0.045, 0.045, 0.8), OAK, 0.3), P(rod([-0.5, 0, 1.28], [0.5, 0, 1.28], 0.045), OAK, 0.5),
  P((a, b, z) => mx(ab(a) - 0.68, ab(z - 1.86 + ab(b) * 0.72) - 0.035, ab(b) - 0.42) * 0.8, TILE, (_a, b) => (fr(ab(b) / 0.14) < 0.2 ? -0.7 : 0.5)),
  // (a hundred clappers out of the city's bells, thrown in it, some stand up over its rim)
  ...(tongues ? [0, 1, 2, 3, 4, 5, 6].map((k) => { const t = k * 0.9, r = 0.1 + 0.14 * h2(k, 1, 74), x = Math.cos(t) * r, y = Math.sin(t) * r, l = 0.55 + 0.25 * h2(k, 2, 74); return P((a, b, z) => mn(capsule(a, b, z, [x, y, 0.2], [x * 2.1, y * 2.1, l], 0.025, 0.025), hy(a - x * 2.1, b - y * 2.1, z - l) - 0.075), IRON, 0.9); }) : [P(rod([0, 0, 0.5], [0, 0, 1.28], 0.018), STRAW), P(post(0, 0, 0.45, 0.68, 0.1, 0.13), WOOD, 0.3)]),
];
/** The herald in the middle of a square, a cloth bound over his mouth: stone, his trumpet lowered. */
const herald: Part[] = [
  P((a, b, z) => mn(mx(oct(a, b, 0.4), z - 0.14, -z), mx(ab(a) - 0.24, ab(b) - 0.24, z - 0.72, -z), mx(ab(a) - 0.29, ab(b) - 0.29, ab(z - 0.72) - 0.05)), ASHLAR, (_a, _b, z) => (ab(z - 0.42) < 0.02 ? -0.7 : 0.1)),
  P((a, b, z) => mn(taper(a - 0.07, b, z, 0.76, 1.26, 0.065, 0.075, 1.15), taper(a + 0.08, b + 0.03, z, 0.76, 1.26, 0.065, 0.075, 1.15)), ASHLAR, 0),
  P((a, b, z) => taper(a, b, z, 1.2, 1.72, 0.2, 0.13, 0.85), ASHLAR, (a) => 0.35 - (ab(a) < 0.02 ? 0.6 : 0)), P((a, b, z) => taper(a, b + 0.1, z, 0.86, 1.72, 0.26, 0.06, 0.8), ASHLAR, -0.5),
  P(rod([-0.2, 0.02, 1.64], [-0.29, 0.12, 1.34], 0.055), ASHLAR, 0.2), P(rod([0.2, 0.02, 1.64], [0.3, 0.14, 1.38], 0.055), ASHLAR, 0.2), P((a, b, z) => mn(capsule(a, b, z, [0.3, 0.16, 1.44], [0.36, 0.32, 0.92], 0.022, 0.03), capsule(a, b, z, [0.36, 0.32, 0.92], [0.375, 0.36, 0.8], 0.04, 0.11)), BRASS, 0.3),
  P((a, b, z) => hy(a / 0.9, b, (z - 1.86) / 1.2) - 0.105, (_a, _b, z) => (z < 1.86 && z > 1.77 ? INK : ASHLAR), 0.5), P((a, b, z) => mx(oct(a, b, 0.17 - mx(0, z - 1.95) * 0.8), 1.93 - z, z - 2.05), ASHLAR, 0.3),
];
const maypole: Part[] = [P(post(0, 0, 0, 0.24, 0.3, 0.24), ASHLAR, 0.2), P(post(0, 0, 0.2, 3.7, 0.06, 0.04), (a, b, z) => (fr(z * 1.4 + Math.atan2(b, a) / 6.283) < 0.5 ? CREAM : RED), 0.4), P((a, b, z) => (hy(hy(a, b) - 0.36, z - 3.3) - 0.055) * 0.9, GREEN, (a, b) => (fr(Math.atan2(b, a) * 3) < 0.4 ? 0.9 : 0)),
  ...[0, 1, 2, 3, 4, 5].map((k) => { const t = k * 1.047 + 0.3, c = Math.cos(t), s = Math.sin(t); return P((a, b, z) => { const r = a * c + b * s, w = -a * s + b * c, at = 0.36 + 0.42 * (3.3 - z) * (3.3 - z) * 0.09; return mx(ab(r - at) - 0.012, ab(w) - 0.05, z - 3.3, 0.9 + 0.5 * h2(k, 3, 75) - z) * 0.8; }, [RED, BLUE, CREAM][k % 3], 0.4); })];
const lampPost = (hood: boolean): Part[] => [P(post(0, 0, 0, 0.16, 0.14, 0.09), IRON, 0.4), P(post(0, 0, 0.1, 1.75, 0.035, 0.028), IRON, 0.9), P(rod([0, 0, 1.75], [0.24, 0.1, 1.82], 0.026), IRON, 0.9), P((a, b, z) => mx(ab(a - 0.24) - 0.085, ab(b - 0.1) - 0.085, ab(z - 1.6) - 0.12), () => lampTone(LAMP, 6.4)),
  P((a, b, z) => mn(mx(oct(a - 0.24, b - 0.1, 0.14 - mx(0, z - 1.72) * 0.9), 1.72 - z, z - 1.84), mx(ab(a - 0.24) - 0.1, ab(b - 0.1) - 0.1, ab(z - 1.47) - 0.02), ...[-1, 1].flatMap((s) => [-1, 1].map((t) => mx(ab(a - 0.24 - s * 0.09) - 0.014, ab(b - 0.1 - t * 0.09) - 0.014, ab(z - 1.6) - 0.13)))), IRON, 0.7), ...(hood ? [P((a, b, z) => mx(ab(a - 0.24) - 0.12, b + 0.03, -0.16 - b + 0.1, ab(z - 1.62) - 0.17), INK, 0.4)] : [])];

// --- the bells ---
/** Asleep, awake, ringing two ways: act2/bells.gd. */
const SWING = [0, 0, 0.42, -0.42];
const bellShape = (R: number, hangs: number, s: number): Part[] => {
  const c = Math.cos(s), n = Math.sin(s), at = (a: number, z: number): [number, number] => [a * c + (z - hangs) * n, hangs + -a * n + (z - hangs) * c], H = R * 2;
  return [P((a, b, z) => { const [u, w] = at(a, z), t = mn(1, mx(0, (hangs - w) / H)); return mx(oct(u, b, R * (0.42 + 0.2 * mn(1, t * 5) + 0.38 * t * t * t)), w - hangs, hangs - H - w) * 0.7; }, (a, _b, z) => { const w = at(a, z)[1], t = (hangs - w) / H; return t > 0.985 ? INK : BRASS; }, (a, _b, z) => { const t = (hangs - at(a, z)[1]) / H; return ab(t - 0.22) < 0.03 || ab(t - 0.84) < 0.03 ? 0.9 : 0; }),
    P((a, b, z) => { const [u, w] = at(a, z); return mn(hy(u, b, w - hangs + H + 0.02) - R * 0.24, box(u, b, w, 0, 0, hangs + 0.03, 0.05, 0.05, 0.06)); }, IRON, 0.6)];
};
const gag = (R: number, hangs: number): Part => P((a, b, z) => mx(oct(a, b, R * 1.16), ab(z - hangs + R * 1.55) - R * 0.42, -oct(a, b, R * 0.7)), INK, (a, b, z) => (fr((a + b) * 3 + z * 9) < 0.3 ? 0.9 : 0.2));
/** A small bell in a post with a little roof; the watch's hangs between two posts, a shrine's in a stone niche. */
const smallBell = (kind: number, s: number): Part[] => kind === 1
  ? [P((a, b, z) => mx(box(a, b, z, 0, -0.05, 0.86, 0.36, 0.2, 0.86), -mx(ab(a) - 0.23, -0.12 - b, z - 1.42 + a * a * 1.6, 0.72 - z)), ASHLAR, (a, b, z) => (fr(z / 0.27) < 0.08 ? -0.7 : 0) + (z > 1.6 ? 0.4 : 0)), P((a, b, z) => mx(ab(a) - 0.44 + mx(0, z - 1.74) * 1.4, ab(b + 0.05) - 0.27, 1.7 - z, z - 2.02), TILE, 0.4), P(bx(0, 0.16, 0.72, 0.3, 0.06, 0.05), ASHLAR, 0.5), ...bellShape(0.15, 1.34, s)]
  : kind === 2
    ? [P(bx(-0.42, 0, 0.95, 0.05, 0.05, 0.95), OAK, 0.4), P(bx(0.42, 0, 0.95, 0.05, 0.05, 0.95), OAK, 0.4), P(bx(0, 0, 1.76, 0.5, 0.05, 0.05), OAK, 0.7), P((a, b, z) => mx(ab(a) - 0.6, ab(z - 2.08 + ab(b) * 0.7) - 0.03, ab(b) - 0.32) * 0.8, TILE, 0.4), P(rod([-0.42, 0, 0.5], [-0.1, 0, 0.05], 0.03), OAK), P(rod([0.42, 0, 0.5], [0.1, 0, 0.05], 0.03), OAK), ...bellShape(0.2, 1.66, s)]
    : [P(rod([-0.34, -0.28, 1.72], [0.1, 0.04, 1.72], 0.03), IRON, 0.7), P(bx(-0.36, -0.3, 1.0, 0.05, 0.05, 1.0), OAK, 0.4), P(bx(-0.36, -0.3, 0.06, 0.14, 0.14, 0.06), ASHLAR, 0.3), ...bellShape(0.16, 1.68, s)];
const muffled = (s: number, asleep: boolean): Part[] => [...[-0.62, 0.62].flatMap((p) => [P(bx(p, 0, 1.15, 0.075, 0.075, 1.15), OAK, 0.4), P(rod([p, 0.05, 0.9], [p * 1.35, 0.42, 0], 0.045), OAK, 0.2), P(rod([p, -0.05, 0.9], [p * 1.35, -0.42, 0], 0.045), OAK, 0)]), P(bx(0, 0, 2.22, 0.8, 0.08, 0.075), OAK, 0.7), P((a, b, z) => mx(ab(a) - 0.92, ab(z - 2.66 + ab(b) * 0.66) - 0.035, ab(b) - 0.44) * 0.8, TILE, (_a, b) => (fr(ab(b) / 0.15) < 0.2 ? -0.7 : 0.4)), ...bellShape(0.42, 2.12, s), ...(asleep ? [gag(0.42, 2.12)] : [])];

// --- of the Hush and its Order ---
const board: Part[] = [P(bx(-0.42, 0, 0.75, 0.04, 0.04, 0.75), OAK, 0.4), P(bx(0.42, 0, 0.75, 0.04, 0.04, 0.75), OAK, 0.4), P(bx(0, 0.02, 1.0, 0.5, 0.03, 0.34), WOOD, planks(5, 'z')), P((a, b, z) => mx(ab(a) - 0.58, ab(z - 1.5 + ab(b) * 0.6) - 0.025, ab(b) - 0.18), TILE, 0.4), P((a, b, z) => mx(ab(a + 0.05) - 0.3, ab(b - 0.065) - 0.015, ab(z - 1.0) - 0.26 + 0.05 * Math.sin(a * 17)), INK, (a) => 0.6 * Math.sin(a * 12))];
const hatch: Part[] = [P((a, b, z) => box(a, b * 0.93 - z * 0.36, z * 0.93 + b * 0.36, 0, 0, 0.16, 0.42, 0.36, 0.05), WOOD, planks(5)), P((a, b, z) => mx(ab(a) - 0.48, ab(b) - 0.42, z - 0.1 - mx(0, -b) * 0.3), ASHLAR, 0.1), P((a, b, z) => mx(ab(ab(a) - 0.2) - 0.04, ab(b * 0.93 - z * 0.36) - 0.34, ab(z * 0.93 + b * 0.36 - 0.22) - 0.02), IRON, 0.6)];
const jars: Part[] = [P(bx(0, -0.05, 0.62, 0.42, 0.13, 0.04), OAK, 0.5), P(bx(0, -0.05, 1.1, 0.42, 0.13, 0.04), OAK, 0.5), P(bx(-0.42, -0.05, 0.75, 0.035, 0.14, 0.75), OAK, 0.3), P(bx(0.42, -0.05, 0.75, 0.035, 0.14, 0.75), OAK, 0.3), P(bx(0, -0.05, 0.12, 0.42, 0.13, 0.04), OAK, 0.4),
  ...[0.16, 0.66, 1.14].flatMap((z0, r) => [-0.27, 0, 0.27].map((p, k) => P((a, b, z) => mn(post(p, -0.03, z0, z0 + 0.24, 0.085, 0.09)(a, b, z), post(p, -0.03, z0 + 0.22, z0 + 0.3, 0.05)(a, b, z)), (_a, _b, z) => (z > z0 + 0.24 ? INK : (r * 3 + k) % 4 === 1 ? lampTone(LAMP, 3.6) : GLASS), 1.4)))];
const voices: Part[] = [crate(0, 0, 0, 0.26), ...[-0.12, 0.1].flatMap((p) => [-0.1, 0.12].map((q) => P(post(p, q, 0.5, 0.68, 0.07, 0.06), (_a, _b, z) => (z > 0.64 ? INK : lampTone(LAMP, 3.4 + p * 4)), 1)))];
const cloths: Part[] = [P(bx(0, 0, 0.13, 0.36, 0.22, 0.13), CREAM, (_a, _b, z) => (fr(z / 0.07) < 0.3 ? -0.9 : 0)), P(bx(-0.05, 0, 0.36, 0.28, 0.19, 0.1), INK, (_a, _b, z) => (fr(z / 0.07) < 0.3 ? -0.9 : 0.8)), P((a) => ab(ab(a) - 0.16) - 0.02, STRAW)].map((p, k) => (k === 2 ? P((a, b, z) => mx(ab(ab(a) - 0.16) - 0.02, ab(b) - 0.24, z - 0.47), STRAW, 0.4) : p));
const horn: Part[] = [P(post(0, 0, 0, 0.9, 0.1, 0.06), OAK, 0.4), P((a, b, z) => { const t = mn(1, mx(0, (b + 0.5) / 1.1)); return mx(oct(a, z - 1.08 - 0.12 * t, 0.05 + 0.2 * t * t * t + 0.03 * t), -0.5 - b, b - 0.6) * 0.75; }, (_a, b) => (b > 0.575 ? INK : BRASS), (_a, b) => (fr(b * 3) < 0.15 ? 0.9 : 0.1)), P(rod([-0.3, 0, 0], [0, 0, 0.7], 0.035), OAK), P(rod([0.3, 0, 0], [0, 0, 0.7], 0.035), OAK)];

// --- in the houses ---
const hearth: Part[] = [P((a, b, z) => mx(box(a, b, z, 0, -0.12, 0.62, 0.52, 0.26, 0.62), -mx(ab(a) - 0.3, -0.18 - b, z - 0.62 + a * a)), ASHLAR, (a, b, z) => (fr(z / 0.25) < 0.1 ? -0.8 : 0.2)), P(bx(0, -0.08, 1.26, 0.6, 0.32, 0.05), OAK, 0.6), P((a, b, z) => mx(ab(a) - 0.34 + mx(0, z - 1.3) * 0.06, ab(b + 0.2) - 0.18, 1.3 - z, z - 3.0), ASHLAR, 0), P((a, b, z) => mn(capsule(a, b, z, [-0.2, 0, 0.07], [0.2, 0.05, 0.1], 0.06, 0.05), capsule(a, b, z, [-0.1, 0.08, 0.05], [0.16, -0.06, 0.16], 0.05, 0.05)), () => lampTone(LAMP, 3.5))];
const dresser: Part[] = [P(bx(0, -0.05, 0.42, 0.42, 0.18, 0.42), OAK, (a, _b, z) => (ab(a) < 0.015 || ab(z - 0.6) < 0.015 ? -0.9 : 0.5)), P(bx(0, -0.16, 1.2, 0.4, 0.05, 0.4), OAK, 0.2), P(bx(0, -0.08, 1.2, 0.4, 0.12, 0.025), OAK, 0.7), ...[-0.24, 0, 0.24].map((p) => P((a, b, z) => mx(hy(a - p, z - 1.36) - 0.1, ab(b + 0.09) - 0.02), CREAM, 0.5)), P(post(-0.2, 0, 0.84, 1.0, 0.07), BLUE, 0.6)];
const table: Part[] = [P(bx(0, 0, 0.52, 0.42, 0.26, 0.035), WOOD, planks(6, 'b')), ...[-1, 1].flatMap((s) => [P(bx(s * 0.34, 0.18, 0.25, 0.035, 0.035, 0.25), OAK), P(bx(s * 0.34, -0.18, 0.25, 0.035, 0.035, 0.25), OAK)]), P(bx(0, 0.46, 0.27, 0.4, 0.08, 0.03), WOOD, 0.4), P(bx(0, 0.46, 0.13, 0.3, 0.04, 0.13), OAK), P(post(-0.15, 0.05, 0.55, 0.62, 0.1, 0.12), CREAM, 0.5), P(post(0.16, -0.04, 0.55, 0.62, 0.1, 0.12), CREAM, 0.5), P(post(0.02, -0.12, 0.55, 0.74, 0.055), BRASS, 0.6)];
const bed: Part[] = [P(bx(0, 0, 0.18, 0.4, 0.46, 0.14), OAK, 0.3), P((a, b, z) => mx(ab(a) - 0.37, ab(b) - 0.44, ab(z - 0.36) - 0.07 + 0.02 * Math.sin(a * 9 + b * 5)), (_a, b) => (b < -0.2 ? CREAM : RED), (a, b) => 0.4 * Math.sin(a * 9 + b * 5) + (ab(b + 0.2) < 0.03 ? 0.9 : 0)), P(bx(0, -0.47, 0.42, 0.42, 0.04, 0.42), OAK, 0.6), P(bx(0, -0.32, 0.46, 0.24, 0.1, 0.06), CREAM, 0.7)];

// --- what lies about ---
/** A piece of the dome that lies in the street: low, the wet grey of the paving it lies on, and along its upper break one cold edge. */
function shardInStreet(X: number, Y: number, n: number): Put {
  const L = [0, 1].map((k) => { const t = h2(n, k, 81) * 6.28, r = k ? 0.3 : 0.04, s = (k ? 0.13 : 0.3) + 0.06 * h2(n, k, 82); return { x: Math.cos(t) * r, y: Math.sin(t) * r, c: Math.cos(t * 2), s: Math.sin(t * 2), r: s, h: s * (0.7 + 0.3 * h2(n, k, 83)), lean: 0.6 + 0.4 * h2(n, k, 84) }; });
  const at = (l: (typeof L)[0], a: number, b: number): number => (a - l.x) * l.c + (b - l.y) * l.s;
  const f = (l: (typeof L)[0]): F3 => (a, b, z) => { const u = at(l, a, b), w = -(a - l.x) * l.s + (b - l.y) * l.c + z * l.lean; return mx(ab(w) - 0.05, ab(u) + z * 0.55 - l.r, z - l.h + u * 0.6) * 0.8; };
  const edge = (l: (typeof L)[0], a: number, b: number, z: number): boolean => l === L[0] && z - l.h + at(l, a, b) * 0.6 > -0.05;
  return make(X, Y, 0, L.map((l) => P(f(l), (a, b, z) => (edge(l, a, b, z) ? GLASS : SETT), (a, b, z) => (edge(l, a, b, z) ? 2.6 : -0.5))), 0.56, 0.56, 0.56, 0.5, { stand: true, d: X + Y });
}
/** A piece of the dome at the great shard's own foot: thick glass, tilted, its broken edge pink. */
function shardLies(X: number, Y: number, n: number): Put[] {
  const L = [0, 1, 2].map((k) => { const t = h2(n, k, 81) * 6.28, r = k ? 0.34 : 0.05, s = (k ? 0.17 : 0.34) + 0.08 * h2(n, k, 82); return { x: Math.cos(t) * r, y: Math.sin(t) * r, c: Math.cos(t * 2), s: Math.sin(t * 2), r: s, h: s * (1 + 0.5 * h2(n, k, 83)), lean: 0.35 + 0.4 * h2(n, k, 84) }; });
  const f = (l: (typeof L)[0]): F3 => (a, b, z) => { const u = (a - l.x) * l.c + (b - l.y) * l.s, w = -(a - l.x) * l.s + (b - l.y) * l.c + z * l.lean; return mx(ab(w) - 0.055, ab(u) + z * 0.55 - l.r, z - l.h + u * 0.6) * 0.8; };
  return [make(X, Y, 0, L.map((l) => P(f(l), (a, b, z) => { const u = (a - l.x) * l.c + (b - l.y) * l.s; return lampTone(SHARD, z - l.h + u * 0.6 > -0.06 ? 6.2 : u + z * 0.55 - l.r > -0.05 ? 4 : 1.4 + 1.7 * fr(u * 2.1 + z * 1.4)); })), 0.62, 0.62, 0.62, 0.72, { stand: true, d: X + Y })];
}
const flat = (X: number, Y: number, r: number, m: number, v: number, out: (a: number, b: number) => number): Put => ({ f: (x, y, z) => mx(out(x - X, y - Y), z - 0.012) * 0.8, m, box: [X - r, Y - r, 0, X + r, Y + r, 0.02], v: () => v });
const rubble = (X: number, Y: number, n: number): Put => make(X, Y, 0, Array.from({ length: 9 }, (_, k) => { const t = k * 2.4 + n, r = 0.04 + 0.05 * k, w = 0.17 - 0.011 * k, z0 = k < 3 ? 0.16 : 0, c = Math.cos(t * 3), s = Math.sin(t * 3); return P((a, b, z) => { const p = a - Math.cos(t) * r, q = b - Math.sin(t) * r; return box(p * c + q * s, -p * s + q * c, z + p * 0.2, 0, 0, z0 + w * 0.7, w * 1.2, w * 0.8, w * 0.7); }, k % 4 === 1 ? OAK : k % 4 === 3 ? TILE : ASHLAR, (h2(k, n, 85) - 0.5) * 0.8); }).concat([P(rod([-0.4, 0.2, 0.05], [0.3, -0.1, 0.62], 0.045), OAK, 0.4)]), 0.66, 0.66, 0.66, 0.75);

// --- on the walls (u along, w out, z up) ---
function onWall(face: 'x' | 'y', p: number, u: number, parts: Part[], half: number, out: number, z0: number, z1: number, more: Partial<Put> = {}): Put {
  const q = make(0, 0, 0, parts, half, 0, out, z1), on = A.onFace(face, p), sh = (f: F3): F3 => on((a, w, z) => f(a - u, w, z));
  return { ...q, f: sh(q.f), m: sh(q.m as F3), v: sh(q.v!), box: A.faceBox(face, p, u - half, 0, z0, u + half, out, z1), stand: false, ...more };
}
const bunting = (n: number, long = 1.45): Part[] => { const sag = (a: number): number => 1.98 - 0.16 * (1 - (a / long) ** 2), w = 0.29; return [P((a, b, z) => mx(hy(b - 0.24, z - sag(a)) - 0.014, ab(a) - long), OAK), P((a, b, z) => { const k = Math.floor(a / w), e = a - (k + 0.5) * w, top = sag((k + 0.5) * w); return mx(ab(b - 0.24) - 0.012, ab(e) - mx(0, 0.115 - (top - z) * 0.4), z - top, top - 0.28 - z, ab(a) - long) * 0.7; }, (a) => [RED, CREAM, BLUE, STRAW][(((Math.floor(a / w) + n) % 4) + 4) % 4], 0.6)]; };
const paperLamps = (n: number): Part[] => [P((a, b, z) => mx(hy(b - 0.24, z - 1.95 + 0.14 * (1 - (a / 1.1) ** 2)) - 0.012, ab(a) - 1.1), OAK), ...[-0.75, 0, 0.75].map((p, k) => { const z0 = 1.95 - 0.14 * (1 - (p / 1.1) ** 2) - 0.2; return P((a, b, z) => mx(hy((a - p) / 1, (b - 0.24) / 1, (z - z0) / 1.1) - 0.13, ab(z - z0) - 0.12), (_a, _b, z) => (ab(z - z0) > 0.1 ? INK : (k + n) % 3 === 1 ? lampTone(LAMP, 3 + (fr(z * 14) < 0.3 ? -1 : 0)) : [RED, CREAM, BLUE][k]), (_a, _b, z) => (fr(z * 14) < 0.3 ? -0.8 : 0.4)); })];
/** The Order's cloth: black, long, torn at its hem, a pale stroke across it. */
const banner: Part[] = [P(rod([-0.36, 0.2, 2.86], [0.36, 0.2, 2.86], 0.03), IRON, 0.8), P((a, b, z) => mx(ab(a) - 0.3 + 0.02 * Math.sin(z * 7), ab(b - 0.2 - 0.03 * Math.sin(a * 11 + z * 2)) - 0.015, z - 2.86, 1.2 + 0.24 * ab(Math.sin(a * 9 + 1)) - z) * 0.7, (a, _b, z) => (ab(z - 2.2 - a * 0.25) < 0.07 ? CREAM : INK), (a, _b, z) => 1.4 + 0.7 * Math.sin(a * 11 + z * 2))];
const strips = (n: number): Part[] => [-0.42, 0, 0.4].map((p, k) => { const t = 0.08 * (h2(n, k, 86) - 0.5) * 8, z0 = 1.15 + 0.2 * h2(n, k, 87); return P((a, b, z) => mx(ab(a - p + (z - z0) * t * 0.3) - 0.13, ab(b - 0.03) - 0.012, ab(z - z0) - 0.28 - 0.03 * Math.sin(a * 23)), INK, (a) => 1.0 + 0.5 * Math.sin(a * 14)); });
const sign = (n: number): Part[] => [P(rod([0, 0, 2.02], [0, 0.6, 2.02], 0.025), IRON, 0.8), P(rod([0, 0.02, 1.75], [0, 0.42, 2.02], 0.016), IRON, 0.8), P((a, b, z) => (n % 2 ? mx(ab(a) - 0.025, hy(b - 0.36, z - 1.68) - 0.22) : mx(ab(a) - 0.025, ab(b - 0.36) - 0.2, ab(z - 1.68) - 0.2 + 0.4 * mx(0, ab(b - 0.36) - 0.12))), (_a, b, z) => (hy(b - 0.36, z - 1.66) < 0.13 + 0.03 * Math.sin(b * 40) ? INK : n % 2 ? BRASS : BLUE), 0.7)];
const wallLamp: Part[] = [P(rod([0, 0, 1.62], [0, 0.24, 1.7], 0.022), IRON, 0.8), P(bx(0, 0.24, 1.5, 0.075, 0.075, 0.11), () => lampTone(LAMP, 6.2)), P((a, b, z) => mn(mx(oct(a, b - 0.24, 0.13 - mx(0, z - 1.62) * 0.8), 1.61 - z, z - 1.72), mx(ab(a) - 0.09, ab(b - 0.24) - 0.09, ab(z - 1.38) - 0.02)), IRON, 0.7)];
const house = P(bx(0, 0.02, 0.83, 0.4, 0.05, 0.83), OAK, 0.5);

type Ctx = { M: (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[], own?: boolean, like?: string) => void; roofs: { x: number; y: number; z: number; ridge: 'x' | 'y'; long: number; n: number }[]; wallAt: (i: number, j: number) => boolean; eave: (i: number, j: number) => number };
export function stand(layout: Layout, D: { things: [string, number, number, number, string][]; land: any }, C: Ctx): void {
  const { M } = C, add = (q: Put): void => { A.add(q); }, floor = (x: number, y: number): boolean => A.isFloor(Math.floor(x), Math.floor(y));
  /** Its back to the nearest wall. */
  const turnOf = (x: number, y: number): number => { for (let r = 1; r < 3; r++) { if (!floor(x, y - r)) return 0; if (!floor(x - r, y)) return 1; if (!floor(x, y + r)) return 2; if (!floor(x + r, y)) return 3; } return 0; };
  /** The front it hangs on: a wall behind it to the upper right, or to the upper left. */
  const hang = (x: number, y: number, parts: Part[], half: number, out: number, z0: number, z1: number): boolean => {
    const i = Math.round(x), j = Math.round(y);
    // (a house so low that its eaves are under it: what hangs is hung lower, under them)
    const low = (n: number, m: number): number => mn(0, C.eave(n, m) - 0.05 - z1 + (z1 > 2.5 ? 0.4 : 0)), drop = (d: number): Part[] => (d < 0 ? parts.map((p) => ({ f: (a, b, z) => p.f(a, b, z - d), m: typeof p.m === 'function' ? (a, b, z) => (p.m as F3)(a, b, z - d) : p.m, v: typeof p.v === 'function' ? (a, b, z) => (p.v as F3)(a, b, z - d) : p.v })) : parts);
    const at: 'x' | 'y' | '' = ab(y - j) < 0.05 && floor(x, j + 0.5) && !floor(x, j - 0.5) && C.wallAt(Math.floor(x), j - 1) ? 'y' : ab(x - i) < 0.05 && floor(i + 0.5, y) && !floor(i - 0.5, y) && C.wallAt(i - 1, Math.floor(y)) ? 'x' : '';
    if (at) { const d = at === 'y' ? low(Math.floor(x), j - 1) : low(i - 1, Math.floor(y)); lowered = d; if (z0 + d < 0) return false; parts = drop(d); z0 += d; z1 += d; }
    if (at === 'y') { add(onWall('y', j, x, parts, half, out, z0, z1)); return true; }
    if (at === 'x') { add(onWall('x', i, y, parts, half, out, z0, z1)); return true; }
    return false;
  };
  const jut = 0.12, lost: string[] = [];
  let lowered = 0, shards = 0;
  D.things.forEach(([name, x, y, , kind], n) => {
    if (name === 'barrel' && kind !== 'barrel') { barrel(x, y, false).forEach(add); return; }
    if (['barrel', 'urn', 'chest'].includes(kind) || name.includes('bell') || name.includes('firepot') || name === 'a jar of the Hush') return;
    const t = turnOf(x, y), is = (s: string): boolean => name.includes(s), put = (parts: Part[], half: number, back: number, front: number, high: number, turn = t, o: Partial<Put> = {}): void => add(make(x, y, turn, parts, half, back, front, high, o));
    if (is('city gate')) cityGate(add);
    else if (is('stall, smashed')) put(stall(n, true), 0.98, 0.6, 0.75, 1.15);
    // (the one his entrance's storm blows inside out: boss_cines/crier.gd STALL)
    else if (is('market stall') && ab(x - 83.6) + ab(y - 52.5) < 0.1) M('blown', 0, x, y, [-0.4, 0.25, 0.9, 1.55, 2.0].map((r) => [make(x, y, t, stall(n, false, r), 0.98, 1.0, 0.72, 2.65)]));
    else if (is('market stall')) put(stall(n, false), 0.95, 0.48, 0.66, 1.75);
    else if (is('sacks')) put(sacks, 0.55, 0.42, 0.42, 0.72);
    else if (is('herald')) put(herald, 0.52, 0.45, 0.52, 2.12, h2(n, 1, 88) < 0.5 ? 0 : 1);
    else if (is('handcart')) put(cart, 1.12, 0.45, 0.45, 0.82, t);
    else if (is('baskets')) put([...basket(-0.22, -0.06, RED, 3), ...basket(0.24, 0.08, GREEN, 5)], 0.52, 0.36, 0.36, 0.45);
    else if (is('trough')) put([P((a, b, z) => mx(box(a, b, z, 0, 0, 0.24, 0.62, 0.27, 0.24), -box(a, b, z, 0, 0, 0.4, 0.55, 0.2, 0.2)), ASHLAR, 0.2), P(bx(0, 0, 0.32, 0.56, 0.21, 0.06), GLASS, 2.4)], 0.68, 0.32, 0.32, 0.5);
    else if (is('hay')) put([P(bx(0, 0, 0.21, 0.4, 0.27, 0.21), STRAW, (a, b, z) => (ab(ab(a) - 0.2) < 0.02 ? -1.4 : (noise(a * 9, z * 22 + b * 9, 89) - 0.5) * 1.3))], 0.46, 0.33, 0.33, 0.46);
    // (few: one of three where today's look has them; all of them lie on open ground, so nothing shut goes unseen)
    else if (is('shard')) { if (shards++ % 3 === 0) add(shardInStreet(x, y, n)); }
    else if (is('rubble')) add(rubble(x, y, n));
    else if (is('ink spill')) add(flat(x, y, 0.8, INK, 0.6, (a, b) => hy(a, b * 1.1) - 0.36 - 0.24 * noise(Math.atan2(b, a) * 1.6 + 9, n, 90)));
    else if (is('notice board')) put(board, 0.62, 0.24, 0.24, 1.6);
    else if (is('hooded lantern') || is('street lamp')) { const o = make(x, y, 0, lampPost(is('hooded')), 0.42, 0.24, 0.3, 1.92, { lampSafe: true }); add(o); A.lamp(x + 0.24, y + 0.1, 1.6, 3.8, 0.95, { dark: true }); }
    else if (is('ink bars')) [-0.24, 0, 0.24].forEach((q) => add(flat(x, y + q, 0.9, INK, 0.7, (a, b) => mx(ab(a + 0.08 * Math.sin(q * 20)) - 0.6, ab(b) - 0.055 - 0.02 * Math.sin(a * 9)))));
    else if (is('hatch')) put(hatch, 0.52, 0.46, 0.46, 0.5);
    else if (is('maypole')) put(maypole, 0.85, 0.85, 0.85, 3.75, 0);
    else if (is('town well')) put(well(x < 47 && y < 50), 0.72, 0.6, 0.6, 1.95, 0);
    else if (is('crates')) put([crate(-0.12, 0, 0, 0.27), crate(0.32, 0.14, 0, 0.17), crate(-0.08, -0.02, 0.54, 0.19)], 0.52, 0.34, 0.38, 0.95);
    else if (is('hearth')) { put(hearth, 0.62, 0.42, 0.3, 3.02, 0, { lampSafe: true }); A.lamp(x, y + 0.25, 0.3, 4.2, 1.05); }
    else if (is('dresser')) put(dresser, 0.46, 0.26, 0.2, 1.65, 0);
    else if (is('tavern table')) put(table, 0.46, 0.3, 0.58, 0.78, 0);
    else if (is('rack of jars')) put(jars, 0.48, 0.24, 0.14, 1.55, t);
    else if (is('blank paper')) put(cloths, 0.42, 0.28, 0.28, 0.5);
    else if (is('stolen voices')) put(voices, 0.32, 0.32, 0.32, 0.72);
    else if (is('a bed')) put(bed, 0.46, 0.54, 0.5, 0.86, 0);
    else if (is('alarm horn')) put(horn, 0.36, 0.55, 0.66, 1.45, 0);
    else if (is('wall lantern')) { if (hang(x, y, wallLamp, 0.18, 0.42, 1.3, 1.76)) { const X = ab(x - Math.round(x)) < 0.05 && !floor(x - 0.5, y); A.lamp(x + (X ? 0.3 : 0), y + (X ? 0 : 0.3), 1.5 + lowered, 3.6, 0.9, { dark: true }); } else lost.push(`${name} ${x} ${y}`); }
    else if (is('festival bunting') && ab(x - 34.5) + ab(y - 44) < 0.1) add(onWall('y', 43.55, 37, bunting(n, 2.7), 2.75, 0.3, 1.5, 2.02)); // (across the open front of the broken house)
    else if (is('festival bunting')) { if (!hang(x, y, bunting(n), 1.5, 0.3, 1.5, 2.02)) lost.push(`${name} ${x} ${y}`); }
    else if (is('paper lanterns')) { if (!hang(x, y, paperLamps(n), 1.15, 0.42, 1.45, 2.0)) lost.push(`${name} ${x} ${y}`); }
    else if (is("Order's banner")) { if (!hang(x, y, banner, 0.42, 0.3 + jut, 1.15, 2.95)) lost.push(`${name} ${x} ${y}`); }
    else if (is('guild sign')) { if (!hang(x, y, sign(n), 0.12, 0.68, 1.4, 2.08)) lost.push(`${name} ${x} ${y}`); }
    else if (is("house's door")) { if (!hang(x, y, [house], 0.45, 0.1, 0, 1.7)) lost.push(`${name} ${x} ${y}`); }
    else if (is('proclamations')) { if (!hang(x, y, strips(n), 0.6, 0.08, 0.8, 1.7)) lost.push(`${name} ${x} ${y}`); }
    else if (is('rostrum')) add(rostrum(x, y));
    else if (is("last proclamation")) add(make(x, y, 0, [P((a, b, z) => mx(ab(a) - 0.5, ab(b) - 0.24, ab(z - 0.05 - 0.04 * Math.sin(a * 8 + b * 4)) - 0.03), RED, (a, b) => 0.7 * Math.sin(a * 8 + b * 4)), P(rod([0.5, -0.28, 0.06], [0.5, 0.28, 0.06], 0.045), BRASS, 0.6)], 0.62, 0.36, 0.36, 0.16, { stand: false }));
    else if (is("crier's gate")) crierGate(add);
    else if (is('body')) add(make(x, y, 0, [P((a, b, z) => taper(a, b, z, 0, 0.17, 0.4, 0.15, 0.6), BLUE, (a) => (ab(a - 0.1) < 0.03 ? -0.8 : 0.3)), P((a, b, z) => hy(a + 0.5, b + 0.02, z - 0.09) - 0.1, WOOD, 0.6), P(rod([-0.2, 0.12, 0.08], [0.0, 0.36, 0.05], 0.05), BLUE, 0.4), P(rod([0.35, 0.06, 0.07], [0.72, 0.16, 0.05], 0.06), OAK, 0.4), P(rod([0.35, -0.06, 0.07], [0.7, -0.14, 0.05], 0.06), OAK, 0.4)], 0.8, 0.45, 0.45, 0.24, { stand: false }));
    else lost.push(`${name} ${x} ${y}`);
  });
  if (lost.length) console.log('NOT STOOD:', lost.join(' | '));
  ruin(add);
  // chimneys, one to most roofs, on the ridge
  for (const q of C.roofs) if (h2(q.n, 7, 91) < 0.62) {
    const u = (h2(q.n, 8, 91) - 0.5) * (q.long - 1.6), x = q.x + (q.ridge === 'x' ? u : 0.0), y = q.y + (q.ridge === 'x' ? 0 : u), top = mn(5.3, q.z + 0.55);
    add({ f: (a, b, z) => mn(mx(ab(a - x) - 0.19, ab(b - y) - 0.19, z - top, q.z - 1 - z), mx(ab(a - x) - 0.24, ab(b - y) - 0.24, ab(z - top + 0.09) - 0.05), mx(oct(a - x, b - y, 0.08), z - top - 0.16, top - 0.2 - z)), m: (_a, _b, z) => (z > top + 0.01 ? TILE : ASHLAR), box: [x - 0.25, y - 0.25, q.z - 1, x + 0.25, y + 0.25, top + 0.17], v: (a, b, z) => 0.2 - (fr(z / 0.17) < 0.14 ? 0.6 : 0) + (a - x > 0.18 ? 0.8 : 0) });
  }
  // --- WHAT MOVES ---
  for (const p of layout.props as any[]) { const f = p.kind === 'chest' ? chest : p.kind === 'urn' ? urn : barrel; M('prop', p.i, p.x, p.y, [f(p.x, p.y, false), f(p.x, p.y, true)], true, p.kind); }
  const kinds = D.land.bells.bells.map((b: any) => { const q = D.things.find((t) => t[0].includes('bell') && ab(t[1] - b.x) + ab(t[2] - b.y) < 0.8); return !q ? 0 : q[0].includes('shrine') ? 1 : q[0].includes('watch') ? 2 : 0; });
  D.land.bells.bells.forEach((b: any, i: number) => M(`bell${i}`, 0, b.x, b.y, SWING.map((s) => [make(b.x, b.y, kinds[i] === 0 ? 0 : 0, smallBell(kinds[i], s), 0.62, 0.36, 0.36, 2.2)])));
  const m0 = D.land.bells.muffled;
  M('muffled', 0, m0.x, m0.y, SWING.map((s, k) => [make(m0.x, m0.y, 0, muffled(s, k === 0), 0.98, 0.5, 0.5, 2.75)]));
  (layout as any).hazards.forEach((q: any, i: number) => {
    const jar = D.things.some((t) => t[0] === 'a jar of the Hush' && Math.floor(t[1]) === q.x && Math.floor(t[2]) === q.y), pot = D.things.some((t) => t[0].includes('firepot') && Math.floor(t[1]) === q.x && Math.floor(t[2]) === q.y);
    M('trap', i, q.x + q.w / 2, q.y + q.h / 2, Array.from({ length: 7 }, (_, k) => (pot ? crater(q.x + 0.5, q.y + 0.5, k) : jar ? hushJar(q.x + 0.5, q.y + 0.5, k) : hornBlast(q, k))));
  });
  const on = (layout as any).ways.onward;
  M('onward', 0, on.x, on.y, Array.from({ length: 9 }, (_, k) => grate(on.x, on.y, k / 8)), false);
}

/** A tongue of the enemy's fire: torn, leaning. */
const tongue = (p: number, q: number, h: number, w: number, lean: number): F3 => (a, b, z) => { const t = z / h; return mx(ab(a - p - lean * t * t * h - 0.03 * Math.sin(z * 13 + p * 9)) - w * (1 - t) * (0.75 + 0.25 * Math.sin(z * 17 + q * 5)), ab(b - q) - w * 0.7 * (1 - t), z - h) * 0.6; };
/** A firepot's crater: broken stones round a hole, embers in it; about to burst it flares; then its fire stands up in it. */
function crater(X: number, Y: number, k: number): Put[] {
  const h = [0, 0.22, 0.36, 0.6, 0.95, 1.25, 1.45][k];
  const ring: Put = make(X, Y, 0, [P((a, b, z) => { const t = Math.atan2(b, a), d = hy(a, b), n = Math.floor((t / 6.283 + 0.5) * 9), r = 0.37 + 0.05 * h2(n, 1, 92); return mx(ab(d - r) - 0.075, z - 0.05 - 0.09 * h2(n, 2, 92), (0.06 - ab(fr((t / 6.283 + 0.5) * 9) - 0.5) * 0.12) * -1 + 0.0 > 0 ? 0 : -9) * 0.8; }, SETT, (a, b) => (h2(Math.floor((Math.atan2(b, a) / 6.283 + 0.5) * 9), 3, 92) - 0.3) * 1.0), P((a, b, z) => mx(hy(a, b) - 0.34, z - 0.015), (a, b) => { const e = noise(a * 9 + 5, b * 9, 93); return e > (k ? 0.45 : 0.6) ? lampTone(k ? SHARD : LAMP, k ? 6 : 1.4) : INK; }, 0)], 0.48, 0.48, 0.48, 0.2, { stand: false });
  if (!k) return [ring];
  const L = [[0, 0, 1, 0.12], [-0.17, 0.06, 0.7, 0.09], [0.16, 0.08, 0.76, 0.09], [0.07, -0.14, 0.6, 0.08], [-0.09, 0.16, 0.5, 0.07]].slice(0, k < 3 ? 3 : 5);
  return [ring, make(X, Y, 0, L.map(([p, q, u, w], n) => P(tongue(p, q, h * u, w, (h2(n, k, 94) - 0.5) * 0.5), (a, b, z) => { const t = z / (h * u); return lampTone(SHARD, t < 0.35 && ab(a - p) < w * 0.4 ? 8 : t < 0.7 ? 6.6 : 5.4); })), 0.55, 0.45, 0.45, 1.5)];
}
/** A jar of the Hush, half sunk in the stones: grey glass, stopped; it lifts its stopper and its silence stands up in it, pale rags with a pink edge. */
function hushJar(X: number, Y: number, k: number): Put[] {
  const up = [0, 0.05, 0.09, 0.2, 0.3, 0.36, 0.4][k], h = [0, 0, 0.12, 0.45, 0.8, 1.05, 1.2][k];
  const jar = make(X, Y, 0, [P(turned(0, 0.42, (t) => (t < 0.7 ? 0.2 + 0.05 * Math.sin(t * 4.4) : 0.13)), GLASS, (a, _b, z) => 1.2 + (a < -0.05 && z > 0.12 && z < 0.3 ? 1.4 : 0)), P((a, b, z) => mx(oct(a + up * 0.5, b, 0.11), 0.41 + up - z, z - 0.5 - up), INK, 0.8), P((a, b, z) => mx(ab(hy(a, b) - 0.33) - 0.045, z - 0.05), IRON, 0.5)], 0.42, 0.42, 0.42, 1.0);
  if (h <= 0) return [jar];
  return [jar, make(X, Y, 0, [[0, 0.02, 1, 0.16], [-0.2, 0.1, 0.72, 0.1], [0.2, 0.05, 0.8, 0.11], [0.02, 0.2, 0.55, 0.09]].map(([p, q, u, w], n) => P(tongue(p, q, h * u + 0.2, w, (h2(n, k, 95) - 0.5) * 0.7), (a, _b, z) => lampTone(SHARD, ab(a - p) > w * 0.55 * (1 - z / (h * u + 0.2)) ? 6 : 3.8))), 0.55, 0.45, 0.45, 1.45)];
}
/** The horn's breath over its three tiles: dust that leaps off the stones in ridges. */
function hornBlast(q: any, k: number): Put[] {
  const h = [0, 0.03, 0.06, 0.2, 0.42, 0.6, 0.7][k], X = q.x + q.w / 2, y0 = q.y;
  const mark: Put = { f: (x, y, z) => mx(ab(ab(x - X) - 0.36) - 0.035, ab(y - y0 - q.h / 2) - q.h / 2 + 0.06, z - 0.02), m: IRON, box: [q.x, y0, 0, q.x + q.w, y0 + q.h, 0.03], v: () => 0.6 };
  if (!k) return [mark];
  return [mark, ...Array.from({ length: q.h * 2 }, (_, n): Put => { const Y = y0 + 0.3 + n * 0.5, u = h * (0.7 + 0.3 * h2(n, k, 96)); return { f: (x, y, z) => { const e = ab(x - X) / 0.42, s = u * mx(0, 1 - e * e) * (0.75 + 0.25 * Math.sin(x * 21 + n * 2)); return mx(ab(y - Y + z * 0.25 + 0.12 * e * e) - 0.05 - z * 0.05, z - s, ab(x - X) - 0.42) * 0.55; }, m: (_x, _y, z) => lampTone(SHARD, z > u * 0.62 ? 6.6 : 3.4), box: [X - 0.45, Y - 0.35, 0, X + 0.45, Y + 0.3, 0.8], stand: true, d: X + Y }; })];
}
/** The grate in the middle of the Crier's square: a round of iron bars in a stone rim; it is thrown up at one side, slides off, and a stair goes down. */
function grate(X: number, Y: number, k: number): Put[] {
  const R = 0.92, rim: Put = make(X, Y, 0, [P((a, b, z) => mx(ab(hy(a, b) - R - 0.12) - 0.13, z - 0.035), ASHLAR, (a, b) => 0.5 - (fr((Math.atan2(b, a) / 6.283 + 0.5) * 14) < 0.07 ? 0.9 : 0))], 1.24, 1.24, 1.24, 0.06, { stand: false });
  // (the shaft: its far wall, and the steps that go down it)
  const shaft: Put = make(X, Y, 0, [P((a, b, z) => mx(hy(a, b) - R, z - 0.012), (a, b) => (ab(a - 0.1) < 0.4 && b - a * 0 > -0.75 + 0 && fr((b + 1) / 0.3) < 0.62 && b < 0.7 ? ASHLAR : INK), (a, b) => (b > -0.8 ? -0.9 - mx(0, b + 0.4) * 1.3 : -1.6))], 0.95, 0.95, 0.95, 0.03, { stand: false });
  const s = mx(0, k - 0.3) / 0.7, tilt = Math.sin(mn(1, k / 0.5) * 3.14) * 0.5, D = s * 1.75, c = Math.cos(tilt), n = Math.sin(tilt);
  const lid: Put = make(X, Y, 0, [P((a, b, z) => { const u0 = a + D + R, u = u0 * c + z * n - R, w = -u0 * n + z * c, d = hy(u, b), bar = mn(ab(fr((u + 5) / 0.23) - 0.5) * 0.23 - 0.045, ab(fr((b + 5) / 0.46) - 0.5) * 0.46 - 0.035); return mx(mn(ab(d - R + 0.06) - 0.07, bar), d - R, ab(w - 0.05) - 0.035) * 0.8; }, IRON, 0.9)], 3.0, 1.0, 1.0, 1.1, { stand: k > 0.02, d: X + Y - (k > 0.02 ? D * 0.5 : 0) });
  return [rim, shaft, lid].map((q) => ({ ...q, stand: false }));
}
/** The Crier's stand: three steps, a rail, a red cloth over it, and the hook the great bell hung from. */
const rostrum = (X: number, Y: number): Put => make(X, Y, 3, [P((a, b, z) => mn(mx(ab(a) - 0.62, ab(b + 0.05) - 0.5, z - 0.46, -z), mx(ab(a) - 0.4, ab(b - 0.55) - 0.12, z - 0.3, -z), mx(ab(a) - 0.4, ab(b - 0.75) - 0.12, z - 0.15, -z)), OAK, planks(5)), ...[-0.56, 0.56].flatMap((s) => [P(bx(s, -0.48, 0.85, 0.04, 0.04, 0.42), OAK, 0.4), P(bx(s, 0.4, 0.85, 0.04, 0.04, 0.42), OAK, 0.4), P(bx(s, -0.04, 1.24, 0.045, 0.5, 0.035), OAK, 0.7)]), P(bx(0, -0.5, 1.24, 0.6, 0.045, 0.035), OAK, 0.7), P((a, b, z) => mx(ab(a) - 0.44, ab(b + 0.55 + 0.02 * Math.sin(a * 13)) - 0.03, ab(z - 0.9) - 0.36 + 0.05 * Math.sin(a * 11)), RED, (a) => 0.6 * Math.sin(a * 13))], 0.72, 0.68, 0.95, 1.35);
/** Where the lane opens on his square: two stone posts, a bracket on each, the bells gone from them. */
function crierGate(add: (q: Put) => void): void {
  for (const y of [56.62, 60.4]) add(make(81.6, y, 0, [P((a, b, z) => mn(mx(ab(a) - 0.24, ab(b) - 0.24, z - 1.9), mx(ab(a) - 0.3, ab(b) - 0.3, ab(z - 1.92) - 0.06), mx(ab(a) - 0.3, ab(b) - 0.3, z - 0.24)), ASHLAR, (_a, _b, z) => 0.4 - (fr(z / 0.28) < 0.09 ? 0.7 : 0)), P((a, b, z) => mx(oct(a, b, 0.2 - (z - 1.98) * 0.7), 1.96 - z, z - 2.2), ASHLAR, 0.5), P(rod([0.2, 0, 1.5], [0.6, 0, 1.7], 0.03), IRON, 0.8), P((a, b, z) => ab(hy(a - 0.6, z - 1.6) - 0.07) + ab(b) * 0.5 - 0.02, IRON, 0.8)], 0.7, 0.32, 0.32, 2.25));
}
/** THE CITY'S BROKEN GATE: two towers of the wall, the arch between them split, its portcullis hanging by one corner; behind it the evening. */
function cityGate(add: (q: Put) => void): void {
  const block = (u: number, z: number, n: number): number => { const row = Math.floor(z / 0.28), s = u / 0.78 + (row & 1) * 0.5; return (h2(Math.floor(s), row, n) - 0.5) * 0.6 - (fr(z / 0.28) < 0.1 || fr(s) < 0.035 ? 0.8 : 0); };
  const tower = (Y: number, top: number, n: number): void => add({
    f: (x, y, z) => { const a = x - 11.1, b = y - Y, o = oct(a, b, 1.28), t = Math.atan2(b, a); return mn(mx(o - (z < 0.5 ? 0.1 : 0), z - top + (n === 2 ? 0.9 * mx(0, noise(a * 1.6 + 5, b * 1.6, 97) - 0.2) * 1.6 : 0)), mx(o - 0.14, ab(z - top + 0.42) - 0.12), mx(o - 0.14, -o - 0.22, z - top - 0.02, fr((t / 6.283 + 0.5) * 12) < 0.5 ? -9 : z - top + 0.3)) * 0.9; },
    m: (x, y, z) => { const a = x - 11.1, b = y - Y; return ab(b) < 0.09 && a > 0.9 && (ab(z - 2.6) < 0.34 || ab(z - 1.2) < 0.3) ? INK : ASHLAR; }, box: [9.7, Y - 1.45, 0, 12.55, Y + 1.45, top + 0.02],
    paint: (x, y, z, nx, _ny, nz) => { if (S.m === INK) return; S.v = (nx > 0.5 ? 1.5 : 0.9) + (nz > 0.7 ? 0 : block(Math.atan2(y - Y, x - 11.1) * 1.28, z, 98 + n)); },
  });
  tower(53.0, 5.2, 1); tower(60.1, 4.6, 2);
  // the arch, its crown broken out
  add({ f: (x, y, z) => mx(ab(x - 11.2) - 0.55, ab(y - 56.5) - 2.6, z - 3.3 - 0.7 * noise(y * 1.7, 3, 99), -mx(ab(y - 56.5) - 1.5, z - 1.5 - Math.sqrt(mx(0, 2.4 - (y - 56.5) ** 2)))) * 0.8, m: ASHLAR, box: [10.6, 54, 0, 11.8, 59, 4.1], paint: (_x, y, z, nx, _ny, nz) => { S.v = (nx > 0.5 ? 1.5 : 0.8) + (nz > 0.7 ? 0.2 : block(y, z, 97)); } });
  // (the portcullis, hanging)
  add({ f: (x, y, z) => { const b = (y - 55.2) * 0.96 + (z - 2.6) * 0.28, c = (z - 2.6) * 0.96 - (y - 55.2) * 0.28; return mx(ab(x - 11.9) - 0.05, mn(ab(fr((b + 5) / 0.36) - 0.5) * 0.36 - 0.045, ab(fr((c + 5) / 0.42) - 0.5) * 0.42 - 0.04), -0.4 - b, b - 2.0, c - 0.3, -1.3 - c - 0.2 * Math.sin(b * 17)) * 0.85; }, m: IRON, box: [11.75, 54.4, 0.9, 12.05, 57.6, 3.2], v: () => 1.2 });
  // THE EVENING BEHIND IT: a strip of burning sky over a black far hill
  add({ f: (x, y, z) => mx(ab(x - 10.5) - 0.04, ab(y - 56.5) - 1.6, z - 2.9), m: (_x, y, z) => lampTone(LAMP, z < 0.55 + 0.3 * noise(y * 1.7, 1, 100) ? 0.2 : z < 1.3 ? 5.2 : z < 1.9 ? 4.1 : 3.0), box: [10.4, 54.8, 0, 10.6, 58.2, 2.95] });
}
/** THE HOUSE A PIECE OF THE DOME CAME THROUGH: cut open to the street, its table still laid, the great shard standing in it to the rafters. */
function ruin(add: (q: Put) => void): void {
  const X = 37.4, Y = 42.0;
  // (what is left of its front: a stump of stone, broken, and one post)
  add({ f: (x, y, z) => mx(ab(y - 43.8) - 0.2, ab(x - 37) - 3, z - 0.42 - 0.95 * mx(0, noise(Math.floor(x * 1.6) * 0.7, 2, 101) - 0.35) * 2 + (ab(x - 37.2) < 1.1 ? 0.35 : 0)) * 0.8, m: ASHLAR, box: [34, 43.5, 0, 40, 44.05, 1.7], paint: (x, _y, z, _nx, ny, nz) => { const row = Math.floor(z / 0.27), s = x / 0.7 + (row & 1) * 0.5; S.v = (ny > 0.5 ? 0.8 : 0.4) + (nz > 0.7 ? 0.5 : (h2(Math.floor(s), row, 102) - 0.5) * 0.5 - (fr(z / 0.27) < 0.1 || fr(s) < 0.04 ? 0.8 : 0)); } });
  for (const [x, h, l] of [[34.2, 2.9, 0], [39.8, 2.2, 0.12]]) add({ f: (a, b, z) => mx(ab(a - x - l * z) - 0.07, ab(b - 43.75) - 0.07, z - h - (a - x) * 2), m: OAK, box: [x - 0.1, 43.6, 0, x + 0.45, 43.9, h + 0.2], v: () => 1 });
  add(make(35.6, 42.3, 0, table, 0.46, 0.3, 0.58, 0.78, { stand: false })); add(make(34.6, 40.4, 0, dresser, 0.46, 0.26, 0.2, 1.65, { stand: false }));
  // (the roof's beams, broken)
  for (const [p, q, h, k] of [[34.4, 41, 2.9, 1.9], [36.0, 40.4, 3.1, 1.2], [39.4, 40.8, 2.8, 1.5]]) add({ f: (x, y, z) => capsule(x, y, z, [p, q - 0.4, h], [p + 0.1, q + k, h - 0.9 * k * 0.6], 0.07, 0.06), m: OAK, box: [p - 0.2, q - 0.5, 0.5, p + 0.3, q + k + 0.1, h + 0.1], v: () => 0.9 });
  // THE SHARD
  const face = (x: number, y: number, z: number): [number, number] => { const a = (x - X) * 0.94 + (y - Y) * 0.34 - z * 0.24, b = -(x - X) * 0.34 + (y - Y) * 0.94 + z * 0.16; return [a, b]; };
  add({ f: (x, y, z) => { const [a, b] = face(x, y, z); return mx(ab(b) - 0.13, a - 1.5 + z * 0.12, -1.25 - a + z * 0.1, z - 4.3 + (a + 0.3) * 0.9, z - 5.2 - a * 1.6) * 0.8; }, m: (x, y, z) => { const [a, b] = face(x, y, z), e = mx(a - 1.5 + z * 0.12, -1.25 - a + z * 0.1, z - 4.3 + (a + 0.3) * 0.9, z - 5.2 - a * 1.6); return lampTone(SHARD, e > -0.09 || (ab(b) < 0.1 && e > -0.02) ? 7 : 1.7 + 2.2 * fr(a * 0.45 + z * 0.24) + (ab(fr(a * 0.45 + z * 0.24) - 0.5) < 0.02 ? 1.6 : 0)); }, box: [35.2, 40.3, 0, 40.2, 43.4, 4.6], d: X + Y });
  for (let k = 0; k < 7; k++) shardLies(X - 1.6 + k * 0.62, 42.9 + 0.5 * h2(k, 1, 103), 60 + k).forEach((q) => add({ ...q, stand: false }));
}
