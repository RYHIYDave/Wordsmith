// WHAT IS THE CANTOR'S IN HIS GORGE, painted anew with him (his fight done over): the frame of bells, the great horn, the singing stones, his chant cut in
// the wall, of his own bronze, bone and wood and under his own light. Each stands where today's piece stands (src/art/floor8.ts), by the same anchor.
// Baked by tools/bake_cantor_gorge.ts; laid by godot/scripts/look.gd only while his new fight is on.
// The piece's own space: x down the picture to the right, y up it to the right, z up, in dots.
import { RAMPS, ANEW_CANVAS, anewStage, bellSolid } from './cantor_anew';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import type { Px } from '../engine/px';

/** The canyon's own rock, as his sand is coloured. */
const ROCK = ramp7('#3a2230', '#5a3438', '#7c4a40', '#a0644c', '#c4845c', '#e0a878', '#f8d8a8');
const h1 = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
type M = Record<'WOOD' | 'IRON' | 'BRONZE' | 'HOLLOW' | 'BONE' | 'ROCK' | 'CLOTH' | 'LIN', number>;
class Piece {
  b = new Solid7();
  m: M;
  constructor() {
    const s = (ramp: (typeof RAMPS)[keyof typeof RAMPS], o = {}): number => this.b.stuff({ ramp, gain: 1.15, edge: true, ...o });
    this.m = { WOOD: s(RAMPS.wood, { lift: 0.02 }), IRON: s(RAMPS.iron), BRONZE: s(RAMPS.bronze, { spark: 6 }), HOLLOW: s(RAMPS.hollow, { gain: 0.4 }), BONE: s(RAMPS.bone, { lift: 0.03 }), ROCK: s(ROCK, { lift: 0.02 }), CLOTH: s(RAMPS.mantle, { lift: 0.08 }), LIN: s(RAMPS.lining) };
  }
  tube = (name: string, m: number, ps: readonly (readonly [V3, number])[], n = 7, ref: V3 = [0.31, 0.95, 0.1], cap: readonly [boolean, boolean] = [true, true]): void => this.b.loft(name, m, along(ps.map(([p, r]) => ({ p, x: r, y: r })), ref, n), { cap });
  /** A rag knotted to it, hanging, torn at its hem. */
  rag(name: string, at: V3, w: V3, long: number, seed: number): void {
    const rows = [0, 0.35, 0.7, 1].map((u, i) => [-1, -0.4, 0.3, 1].map((v, j): V3 => add(add(at, mul(w, v * (1 + 0.25 * u))), [0.8 * Math.sin(i + j * 2 + seed), 0, -long * u * (i === 3 ? 0.78 + 0.4 * h1(j, seed) : 1)])));
    this.b.loft(name, this.m.CLOTH, rows, { open: true, back: this.m.LIN });
  }
}
/** Rock, four-sided, its edges worn; `f`: how far each height is drawn in. */
function slab(q: Piece, name: string, c: V3, x: V3, y: V3, z: number, seed: number, n = 5, lean: V3 = [0, 0, 0]): void {
  const cut = [[-1, -0.7], [-0.72, -1], [0.7, -1], [1, -0.66], [1, 0.7], [0.68, 1], [-0.7, 1], [-1, 0.72]];
  q.b.loft(name, q.m.ROCK, Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = (i === n ? 0.8 : 1) - 0.06 * u; return cut.map(([a, e], j): V3 => { const w = k * (0.93 + 0.12 * h1(j + seed, i)); return add(add(c, mul(lean, u)), add(add(mul(x, a * w), mul(y, e * w)), [0, 0, z * u + (i === n ? 3 * (h1(j, seed + 9) - 0.5) : 0)])); }); }), { cap: [false, true], dk: (i) => (i % 2 ? -0.05 : 0.03) });
}

/** THREE BELLS OF HIS OWN BRONZE on a frame of crooked timber, low to high. */
function bells(): Piece {
  const q = new Piece(), X = norm([1, 1, 0]), at = (l: number, z: number, o = 0): V3 => add(add(mul(X, l), mul([1, -1, 0], o)), [0, 0, z]);
  for (const s of [-1, 1]) {
    q.tube(`post${s}`, q.m.WOOD, [[at(s * 33, 0), 3.2], [at(s * 31, 22, s), 2.7], [at(s * 32, 48), 2.9], [at(s * 30, 74), 2.4]]);
    for (const o of [-1, 1]) q.tube(`foot${s}${o}`, q.m.WOOD, [[at(s * 32, 20), 1.5], [at(s * 33, 0, o * 9), 1.9]], 6);
    q.tube(`band${s}`, q.m.IRON, [[at(s * 31.5, 58), 3.6], [at(s * 31.5, 62), 3.6]]);
  }
  q.tube('beam', q.m.WOOD, [[at(-41, 68), 2.2], [at(-14, 72), 3.1], [at(12, 71), 3], [at(41, 75), 1.8]]);
  for (const [i, l, K, sw] of [[0, -17, 2.5, 0.1], [1, 6, 1.9, -0.08], [2, 22.5, 1.35, 0.12]] as const) {
    const top = at(l, 66 - K);
    q.tube(`cord${i}`, q.m.IRON, [[at(l, 74), 1.1], [top, 1.1]], 5);
    bellSolid(q.b, top, norm([sw, sw, -1]), i, 0.3, q.m, (n, m, ps, k, ref, cap) => q.tube(`${n}${i}`, m, ps, k, ref, cap), K);
  }
  q.rag('rag1', at(-31, 60, 2), mul(X, 4), 26, 1); q.rag('rag2', at(33, 66, 2), mul(X, 3), 18, 4);
  return q;
}
/** THE GREAT HORN: one long pipe of bone like those on his back, bound in iron, its bronze mouth down the canyon. */
function horn(): Piece {
  const q = new Piece(), pt = (t: number): V3 => [-58 + t * 122, 0, 25 + 15 * t * t * t - 7 * Math.sin(Math.PI * t)], r = (t: number): number => 2.4 + 5 * t ** 2.2;
  for (const [i, t] of [0.24, 0.66].entries()) { const p = pt(t); for (const o of [-1, 1]) q.tube(`leg${i}${o}`, q.m.WOOD, [[[p[0] + o * 2, o * 9, 0], 2], [[p[0], -o * 4, p[2] + r(t) + 5], 1.4]], 6); q.tube(`tie${i}`, q.m.IRON, [[[p[0] - 1.6, 0, p[2] - r(t) - 1], 2.6], [[p[0] + 1.6, 0, p[2] - r(t) - 1], 2.6]], 6); }
  q.tube('horn', q.m.BONE, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.84].map((t) => [pt(t), r(t)] as const), 9);
  for (const t of [0.16, 0.36, 0.57, 0.77]) q.tube(`ring${t}`, q.m.IRON, [[pt(t - 0.012), r(t) + 1], [pt(t + 0.012), r(t) + 1]], 9);
  const a = pt(0.82), d = norm(add(pt(1), mul(pt(0.86), -1))), up = norm([-d[2], 0, d[0]]), rr = (u: number, R: number): V3[] => ring(add(a, mul(d, u)), mul(up, R), [0, R, 0], 12);
  q.b.loft('mouth', q.m.BRONZE, [rr(0, 6), rr(8, 7), rr(15, 10), rr(20, 15), rr(21.5, 16.5)], { cap: [true, false], dk: (i, j) => (j === 4 && i > 1 ? -0.14 : 0) });
  q.b.loft('lip', q.m.BRONZE, [rr(21.5, 16.5), rr(21.7, 14)], { dk: () => 0.08 }); q.b.loft('in', q.m.HOLLOW, [rr(21.6, 14), rr(12, 6)], { cap: [false, true] });
  q.tube('blow', q.m.BRONZE, [[pt(-0.03), 3.6], [pt(0.02), 2.8]], 8);
  q.rag('rag', [pt(0.36)[0], 4, pt(0.36)[2] - 3], [5, 0, 0], 17, 3);
  return q;
}
/** THE SINGING STONES: the canyon's rock cut like pipes, each with its mouth, low to high; one lies fallen. */
function stones(): Piece {
  const q = new Piece();
  for (const [i, x, y, h, w] of [[0, -20, 6, 60, 9.5], [1, 2, 15, 76, 10.5], [2, 19, -4, 46, 8.5]] as const) {
    slab(q, `st${i}`, [x, y, 0], [w, 0, 0], [0, w, 0], h, i * 7 + 2, 6, [i - 1, 0, 0]);
    // (its mouths, as a pipe has them: a slit and a lip, on both sides that are seen)
    for (const [k, z] of [0.34, 0.68].entries()) for (const f of [0, 1]) {
      const n: V3 = f ? [0, -1, 0] : [1, 0, 0], s: V3 = f ? [1, 0, 0] : [0, 1, 0], c = add(add([x + (i - 1) * z, y, h * z], mul(n, w * 0.93)), mul(s, k ? -1 : 1));
      const R = w * (k ? 0.4 : 0.52), oval = (o: number, g: number): V3[] => ring(add(c, mul(n, o)), mul(s, R * g), [0, 0, R * g * 1.25], 10);
      q.b.loft(`l${i}${k}${f}`, q.m.ROCK, [oval(0.2, 1.34), oval(1.5, 1.2), oval(1.5, 1)], { dk: (_, j) => (j > 4 ? 0.16 : -0.1) });
      q.b.loft(`m${i}${k}${f}`, q.m.HOLLOW, [oval(1.4, 1), oval(1.3, 0.1)], { cap: [false, true] });
    }
    q.tube(`cap${i}`, q.m.IRON, [[[x + (i - 1) * 0.86, y, h * 0.86], w * 1.05], [[x + (i - 1) * 0.9, y, h * 0.9], w * 1.05]], 8);
  }
  slab(q, 'fallen', [-14, -24, 0], [15, 5, 0], [-2.5, 6.5, 0], 9, 31, 2);
  q.b.block('fm', q.m.HOLLOW, [-10, -23, 9.2], [5, 1.6, 0], [-0.8, 2.4, 0], [0, 0, 0.5]);
  q.rag('rag', [2 + 11, 14, 60], [0, 5, 0], 22, 6);
  return q;
}
/** HIS CHANT CUT IN THE WALL: a slab let into the rock, a rank of pipes at its head, under it lines of notes that climb and fall. It is seen straight on. */
function chant(): Piece {
  const q = new Piece(), R = norm([1, 1, 0]), N = norm([1, -1, 0]), at = (x: number, z: number, o = 0): V3 => add(add(mul(R, x), mul(N, o + 8)), [0, 0, z]);
  q.b.block('slab', q.m.ROCK, at(0, 76, 0), mul(R, 30), mul(N, 2.4), [0, 0, 39], -0.1);
  for (const [i, x, z, a, e] of [[0, 0, 116, 32, 3.4], [1, 0, 37, 32, 3], [2, -31, 76, 3, 38], [3, 31, 76, 3, 38]] as const) q.b.block(`rim${i}`, q.m.ROCK, at(x, z, 2), mul(R, a), mul(N, 2.6), [0, 0, e], 0.1);
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 4.6, h = 19 - Math.abs(i - 4) * 3.2; q.tube(`p${i}`, q.m.BONE, [[at(x, 89, 3.4), 1.5], [at(x, 89 + h, 3.4), 2]], 7); q.b.ball(`o${i}`, q.m.HOLLOW, at(x, 89.4 + h, 3.6), mul(R, 1.3), mul(N, 1.3), [0, 0, 0.6], 3, 6); }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) if (h1(i, row + 3) > 0.16) {
    const x = (i - 4) * 5.4 + h1(row, i), z = 80 - row * 11 + 2.4 * Math.sin(i * 0.9 + row * 1.9), tall = h1(i + 5, row) > 0.62;
    q.b.block(`n${row}${i}`, q.m.HOLLOW, at(x, z, 2.5), mul(R, 1.4), mul(N, 0.5), [0, 0, tall ? 3.2 : 1.5]);
    q.b.block(`k${row}${i}`, q.m.BONE, at(x + 0.4, z - (tall ? 3.9 : 2.2), 2.6), mul(R, 1.4), mul(N, 0.5), [0, 0, 0.6], -0.15);
  }
  return q;
}
/** Each: how it is made, and today's piece it stands in for: its picture's size and anchor (floor8.ts), by which it is found in a laying's list of pictures. */
export const GORGE = {
  bells: { make: bells, was: [96, 104, 48, 90] }, horn: { make: horn, was: [160, 84, 72, 62] }, stones: { make: stones, was: [104, 96, 52, 80] }, chant: { make: chant, was: [80, 130, 40, 120] },
} as const;
export function gorgePic(name: keyof typeof GORGE): { px: Px; ax: number; ay: number } {
  return { px: paint7(GORGE[name].make().b, anewStage('front'), [], ANEW_CANVAS.w, ANEW_CANVAS.h, null).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay };
}
