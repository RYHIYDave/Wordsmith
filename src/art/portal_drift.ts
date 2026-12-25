// WHAT DRIFTS IN THE PORTAL'S LIGHT, and the hand that comes up out of it: true solids on the bench the things in the bag are painted on (art/items_bench.ts), turned over in
// the deep. Two lights: the town's braziers, warm, from before and below; the deep's own, cyan, from behind (Solid7.below, a stuff's `low` tones). tools/portal_shared.ts bakes them.
import { Px } from '../engine/px';
import { paint7 } from './anew_solid';
import { Smith, V, bench, poly, ramp7, turned } from './items_bench';
import type { Frame, P2, Ramp7, V3 } from './items_bench';

type W = (a: number, b: number, c: number) => V3;
/** The deep's light on anything: night, blue, cyan, white. */
const COLD = ramp7('#0a1030', '#10204c', '#1a3c78', '#2470a8', '#34acd0', '#86e2ea', '#e4fffa');
const mixed = (r: Ramp7, k: number): Ramp7 => r.map((c, i) => [0, 1, 2].map((j) => Math.round(c[j] * (1 - k) + COLD[i][j] * k)) as unknown as (typeof r)[number]);
const GOLD = ramp7('#1c0c20', '#40182a', '#78382c', '#b46a30', '#e8a848', '#ffd878', '#fff6cc'), IRON = ramp7('#120f24', '#242240', '#40405e', '#686a86', '#9896a8', '#ccc2b8', '#fff2dc'), HIDE = ramp7('#150a1c', '#2e1526', '#52262c', '#824234', '#b46a44', '#dc9c64', '#fcd8a0');
const OAK = ramp7('#170c1c', '#321a26', '#56302e', '#865038', '#b87c4c', '#dcae74', '#f8dcac'), BONE = ramp7('#1c1430', '#3c2e4c', '#6a5868', '#a08c84', '#d0bc9c', '#f0e2c0', '#fffaec'), RED = ramp7('#1c0820', '#460c30', '#7c1834', '#b42c34', '#e25038', '#fa8a54', '#ffd098');
const FELT = ramp7('#100c26', '#221a46', '#3a2c68', '#5c4488', '#8464a4', '#b48cb8', '#e8c4c8'), FIRE = ramp7('#7c2c18', '#b44c1c', '#e87c28', '#ffac40', '#ffd468', '#fff0a4', '#fffce4');

class Drift {
  readonly s = new Smith();
  w: W;
  constructor(w: W) {
    this.w = w;
    // (warm from before him and a little below; cold from behind and above)
    this.s.b.sun = 0.6; this.s.b.below = { from: [0.35, -0.85, 0.42] as unknown as V3, k: 0.86 };
  }
  stuff(r: Ramp7, metal = false): number { return (metal ? this.s.metal : this.s.mat).call(this.s, r, { low: mixed(r, 0.72), lows: 1, whole: 3 }); }
  f(x = 0, y = 0, z = 0): Frame { const w = this.w; return { P: (u, v, q = 0) => w(x + u, y + v, z + q), u: w(1, 0, 0), v: w(0, 1, 0), z: w(0, 0, 1) }; }
  /** Rings one over another: [height, half breadth, half depth, shift right, shift forward]. `lie`: along the way forward instead of up. */
  rings(m: number, rows: readonly (readonly number[])[], n = 8, turn?: number, lie = false): void { this.s.stack(m, lie ? (a, b, c) => this.w(a, c, b) : this.w, rows, n, turn === undefined ? {} : { turn }); }
  block(m: number, x: number, y: number, z: number, a: number, b: number, c: number): void { const w = this.w, o = w(x, y, z), d = (p: V3): V3 => [p[0] - o[0], p[1] - o[1], p[2] - o[2]] as unknown as V3; this.s.b.block(this.s.name('b'), m, o, d(w(x + a, y, z)), d(w(x, y + b, z)), d(w(x, y, z + c))); }
  ball(m: number, x: number, y: number, z: number, r: number, ry = r, rz = r): void { const w = this.w, o = w(x, y, z), d = (p: V3): V3 => [p[0] - o[0], p[1] - o[1], p[2] - o[2]] as unknown as V3; this.s.b.ball(this.s.name('o'), m, o, d(w(x + r, y, z)), d(w(x, y, z + rz)), d(w(x, y + ry, z)), 4, 7); }
  /** A limb through points [x, y, z, half breadth]. */
  limb(m: number, ps: readonly (readonly number[])[], n = 6): void {
    const at = ps.map((p) => this.w(p[0], p[1], p[2])), k = ps.map((p) => p[3]);
    const cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] as unknown as V3, un = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] as unknown as V3; };
    this.s.b.loft(this.s.name('l'), m, at.map((p, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)], t = un([b[0] - a[0], b[1] - a[1], b[2] - a[2]] as unknown as V3), X = un(cr(t, [0.21, 0.5, 0.83] as unknown as V3)), Y = cr(t, X); return Array.from({ length: n }, (_, j) => { const q = (j / n) * Math.PI * 2, c = Math.cos(q) * k[i], s = Math.sin(q) * k[i]; return [p[0] + X[0] * c + Y[0] * s, p[1] + X[1] * c + Y[1] * s, p[2] + X[2] * c + Y[2] * s] as unknown as V3; }); }), { cap: [true, true] });
  }
}

function crown(d: Drift): void {
  const g = d.stuff(GOLD, true), dark = d.stuff(mixed(GOLD, 0.15).map((c) => [c[0] * 0.62, c[1] * 0.55, c[2] * 0.62]) as unknown as Ramp7), red = d.stuff(RED, true), N = 10, w = d.w;
  const at = (i: number, r: number, y: number): V3 => { const a = (i / N) * Math.PI * 2; return w(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let i = 0; i < N; i++) {
    const nm = `c${i % 2}`, up = 8.5 + (i % 2 ? 2.5 : 0), sag = i === 3 ? -5 : 0;
    d.s.b.quad(nm, g, at(i, 10.4, -6), at(i, 10, 1.5), at(i + 1, 10, 1.5), at(i + 1, 10.4, -6)); d.s.b.quad('in', dark, at(i, 8.8, -6), at(i + 1, 8.8, -6), at(i + 1, 8.6, 1.5), at(i, 8.6, 1.5));
    d.s.b.quad('rim', g, at(i, 10.4, -6), at(i + 1, 10.4, -6), at(i + 1, 8.8, -6), at(i, 8.8, -6), 0.1);
    d.s.b.tri(nm, g, at(i, 10, 1.5), at(i + 0.5, 11.2, up + sag), at(i + 1, 10, 1.5)); d.s.b.tri('in', dark, at(i, 8.6, 1.5), at(i + 1, 8.6, 1.5), at(i + 0.5, 11.2, up + sag));
    const a = ((i + 0.5) / N) * Math.PI * 2; if (i !== 3) d.ball(g, Math.cos(a) * 11.4, up + 0.8, Math.sin(a) * 11.4, 1.3);
    if (i % 2 === 0) d.ball(red, Math.cos(a) * 10.4, -2.2, Math.sin(a) * 10.4, 1.7, 2.1);
  }
}
function boot(d: Drift): void {
  const h = d.stuff(HIDE), cuff = d.stuff(mixed(HIDE, 0).map((c) => c.map((v) => Math.min(255, v * 1.18 + 6))) as unknown as Ramp7), sole = d.stuff(IRON), iron = d.stuff(GOLD, true);
  d.rings(h, [[-8, 4.2, 5.2, 0, -3], [-2, 3.9, 4.8, 0, -3.4], [5, 4.8, 5.4, 0, -3], [9.5, 5.2, 5.8, 0, -3]], 8);
  d.rings(cuff, [[7.4, 5.9, 6.6, 0, -3], [12, 6.6, 7.2, 0, -3], [12.4, 5.4, 6, 0, -3], [9, 4.6, 5.2, 0, -3]], 8);
  d.rings(h, [[-7.5, 4.3, 4.2, 0, -6.4], [-2, 4.6, 4.4, 0, -6], [4, 4.6, 3.2, 0, -7.4], [9, 4.0, 2.6, 0, -8], [11.6, 2.2, 1.8, 0, -8.6]], 8, undefined, true);
  d.block(sole, 0, -11.2, 2.4, 4.6, 0.9, 9.6); d.block(sole, 0, -12.4, -5.4, 4.2, 1.1, 2.8);
  d.block(sole, 0, -3.4, 0.6, 4.7, 1, 0.9); d.block(iron, 3.6, -3.4, 1.8, 1.4, 1.7, 0.6);
}
function lantern(d: Drift): void {
  const m = d.stuff(IRON, true), fire = d.s.told(FIRE, true), g = d.stuff(GOLD, true), f = (x: number, z: number): void => d.block(m, x, -1, z, 0.75, 7, 0.75);
  d.rings(m, [[-11, 7, 7], [-9.6, 7.4, 7.4], [-8, 6, 6]], 4, 45); for (const x of [-5, 5]) for (const z of [-5, 5]) f(x, z);
  // (the flame's own four sides: brightest low in the middle)
  for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const w = d.w, q = (u: number, y: number, k: number): V3 => w(a * k + -b * u, y, b * k + a * u); for (const [y0, y1, t0] of [[-8, -4, 4], [-4, 1, 6], [1, 6, 3]]) for (const [u0, u1, dt] of [[-4.2, -1.6, -2], [-1.6, 1.6, 0], [1.6, 4.2, -2]]) { const t = Math.max(1, t0 + dt); d.s.b.tri('fire', fire, q(u0, y0, 4.3), q(u1, y0, 4.3), q(u1, y1, 4.3), 0, -1, [t, 0, t, 0, t, 0]); d.s.b.tri('fire', fire, q(u0, y0, 4.3), q(u1, y1, 4.3), q(u0, y1, 4.3), 0, -1, [t, 0, t, 0, t, 0]); } }
  d.rings(m, [[6, 7.4, 7.4], [7.2, 7.8, 7.8], [11, 2.4, 2.4], [12.4, 1.8, 1.8]], 4, 45); d.block(g, 0, -1, 5.6, 5, 0.5, 0.3);
  d.limb(m, [[-3, 12, 0, 0.7], [-3.4, 15, 0, 0.7], [0, 17.4, 0, 0.7], [3.4, 15, 0, 0.7], [3, 12, 0, 0.7]], 5);
}
function chest(d: Drift): void {
  const o = d.stuff(OAK), m = d.stuff(IRON, true), g = d.stuff(GOLD, true), w = d.w;
  d.block(o, 0, -4, 0, 11, 5, 7);
  const N = 6, arc = (i: number, x: number, r = 1): V3 => { const a = Math.PI * (i / N); return w(x, 1.4 + Math.sin(a) * 6.6 * r, -Math.cos(a) * 7.2 * r); };
  for (let i = 0; i < N; i++) d.s.b.quad('lid', o, arc(i, -11), arc(i, 11), arc(i + 1, 11), arc(i + 1, -11), i % 2 ? 0.05 : -0.05);
  for (const x of [-11, 11]) for (let i = 0; i < N; i++) d.s.b.tri('lide', o, w(x, 1.4, 0), arc(i, x), arc(i + 1, x));
  for (const x of [-8, 8]) { for (let i = 0; i < N; i++) d.s.b.quad(`band${x}`, m, arc(i, x - 1.3, 1.08), arc(i, x + 1.3, 1.08), arc(i + 1, x + 1.3, 1.08), arc(i + 1, x - 1.3, 1.08)); d.block(m, x, -4, 0, 1.3, 5.3, 7.5); }
  d.block(m, 0, 1, 0, 11.4, 0.7, 7.5); d.block(g, 0, -0.6, 7.6, 2.4, 2.8, 0.7); d.block(m, 0, -1.2, 8.4, 0.7, 1.1, 0.3);
}
function bone(d: Drift): void {
  const b = d.stuff(BONE);
  d.limb(b, [[-9, -1, 0, 2.5], [-5, 0, 0, 2.0], [0, 0.6, 0.4, 1.8], [5, 0.2, 0, 2.0], [9, -1, 0, 2.6]], 7);
  for (const s of [-1, 1]) { d.ball(b, s * 11.2, 1.8, 0.8, 3.5, 3.2, 3.2); d.ball(b, s * 11, -3.4, -0.6, 3.2, 3, 3); }
}
function helmet(d: Drift): void {
  const m = d.stuff(IRON, true), g = d.stuff(GOLD, true), dark = d.s.told(ramp7('#07060f', '#07060f', '#07060f', '#07060f', '#07060f', '#07060f', '#07060f')), N = 10, w = d.w;
  // (a dent in its left side, as from a hammer)
  const rows: number[][] = [[-9, 8.2, 9], [-3, 8.6, 9.6], [3, 8.4, 9.2], [8, 6.2, 6.8], [11, 2.6, 2.8], [11.8, 0.4, 0.4]], R = rows.map(([y, a, b], i) => Array.from({ length: N }, (_, j) => { const q = ((j + 0.5) / N) * Math.PI * 2, in1 = (i === 2 || i === 3) && (j === 5 || j === 4) ? 0.62 : (i === 1 || i === 3) && j === 6 ? 0.86 : 1; return w(Math.cos(q) * a * in1, y - (in1 < 0.7 ? 1.4 : 0), Math.sin(q) * b * in1); }));
  d.s.b.loft('skull', m, R, { cap: [false, true] }); d.s.b.loft('hollow', dark, R.slice(0, 2).map((r, i) => r.map((_, j) => { const q = ((j + 0.5) / N) * Math.PI * 2; return w(Math.cos(q) * 7.6, i ? 0 : -9, Math.sin(q) * 8.4); })), { cap: [false, true] });
  d.rings(g, [[-10.2, 9.2, 10], [-8, 9.4, 10.2]], N); d.block(m, 0, -4.4, 9.8, 1.2, 5.4, 0.8); d.s.face(dark, [w(-5.4, -0.4, 8.9), w(-1.4, -0.8, 9.9), w(-1.4, -3, 9.9), w(-5.4, -2.6, 8.9)]); d.s.face(dark, [w(5.4, -0.4, 8.9), w(5.4, -2.6, 8.9), w(1.4, -3, 9.9), w(1.4, -0.8, 9.9)]);
  d.rings(g, [[1.2, 8.9, 9.8], [2.8, 8.8, 9.7]], N);
}
function sword(d: Drift): void {
  const m = d.stuff(IRON, true), g = d.stuff(GOLD, true), h = d.stuff(HIDE);
  const blade: P2[] = [[-3.1, 0], [-3, 11.5], [-1.2, 9.6], [0.2, 13.4], [1.4, 10.6], [2.9, 12.2], [3.1, 0]];
  for (const z of [1, -1]) { const w = d.w, f: Frame = { P: (u, v, q = 0) => w(u * z, v, q * z), u: w(1, 0, 0), v: w(0, 1, 0), z: w(0, 0, 1) }; d.s.plate(f, m, blade.map(([a, b]) => [a * z, b] as P2), 0.9, 1.1, 0); }
  d.block(g, 0, -1, 0, 7.6, 1.2, 1.5); d.ball(g, -7.8, -1.2, 0, 1.7); d.ball(g, 7.8, -1.2, 0, 1.7); d.rings(h, [[-10, 1.6, 1.4], [-2, 1.9, 1.6]], 6); d.ball(g, 0, -11.6, 0, 2.5);
}
function hat(d: Drift): void {
  const f = d.stuff(FELT), g = d.stuff(GOLD, true), b = d.stuff(HIDE);
  d.rings(f, [[-6.6, 9.4, 9.4], [-5.2, 14, 13.4], [-4.4, 13.8, 13.2], [-4.2, 6.8, 6.8]], 12);
  d.rings(f, [[-4.6, 7, 7], [1, 5.8, 5.8, 0.4], [6, 4.2, 4.2, 1.8], [10, 2.7, 2.7, 4.4], [12, 1.8, 1.8, 7.6], [11, 0.4, 0.4, 10.6]], 9);
  d.rings(b, [[-4.4, 7.5, 7.5], [-1.6, 6.9, 6.9, 0.2]], 9); d.block(g, 0.2, -3, 7.2, 2.2, 1.9, 0.6);
}
function chair(d: Drift): void {
  const o = d.stuff(OAK), r = d.stuff(RED);
  for (const [x, z, y] of [[-5.6, -5.6, -13], [5.6, -5.6, -13], [-5.6, 5.6, -13], [5.6, 5.6, -8.4]]) d.block(o, x, (y - 1) / 2, z, 1.15, (-1 - y) / 2, 1.15);
  d.block(o, 0, 0, 0, 7.2, 1.1, 7.2); d.block(r, 0, 1.5, 0.4, 5.8, 0.8, 5.6); for (const x of [-5.8, 5.8]) d.block(o, x, 7.4, -6.2, 1.15, 7.2, 1.1);
  d.block(o, 0, 12.6, -6.2, 5, 1.5, 0.8); d.block(o, 0, 8, -6.2, 5, 1.1, 0.7); d.block(o, 0, -8, -5.6, 5, 0.8, 0.8); d.block(o, -5.6, -7, 0, 0.8, 0.8, 5);
}
function shoe(d: Drift): void {
  const r = d.stuff(RED), g = d.stuff(GOLD, true), h = d.stuff(HIDE), dark = d.s.told(ramp7('#120814', '#120814', '#120814', '#120814', '#120814', '#120814', '#120814'));
  d.rings(r, [[-10, 3.2, 3.6, 0, 1.6], [-6, 4, 4.6, 0, 2], [0, 3.9, 3.6, 0, 0.4], [5, 4.3, 2.8, 0, -1.2], [10, 2.9, 2, 0, -2], [14, 0.5, 0.6, 0, -1]], 8, undefined, true);
  d.s.face(dark, [d.w(-2.6, 6.3, -7.6), d.w(-2.6, 3.4, 0.6), d.w(2.6, 3.4, 0.6), d.w(2.6, 6.3, -7.6)]); d.block(h, 0, -3.6, 3, 4.2, 0.7, 8.6); d.block(h, 0, -6, -7.4, 2.8, 3.2, 2.4); d.block(g, 0, 3.2, 3.6, 2.8, 0.7, 2.2);
}
export const KINDS: { name: string; build: (d: Drift) => void; size: number; tip: number }[] = [
  { name: 'crown', build: crown, size: 1.0, tip: 24 }, { name: 'boot', build: boot, size: 0.98, tip: 12 }, { name: 'lantern', build: lantern, size: 0.92, tip: 10 }, { name: 'chest', build: chest, size: 1.02, tip: 20 }, { name: 'bone', build: bone, size: 0.95, tip: 30 },
  { name: 'helmet', build: helmet, size: 0.98, tip: 14 }, { name: 'sword', build: sword, size: 1.0, tip: 16 }, { name: 'hat', build: hat, size: 0.9, tip: 18 }, { name: 'chair', build: chair, size: 0.9, tip: 16 }, { name: 'shoe', build: shoe, size: 1.0, tip: 18 }];
/** How many pictures each has of its turning over. */
export const TURNS = 16;
const WARM: V3 = [-0.62, 0.74, 0.08] as unknown as V3;
/** One of them, `n` of TURNS round, on a square of `box` dots; `k` dots to a length. */
export function drift(kind: number, n: number, box: number, k: number): Px {
  // (it goes round about its own upright and rocks, so that one sees over its rim and under it)
  const K = KINDS[kind], a = (n / TURNS) * Math.PI * 2, w = turned((n / TURNS) * 360 + 20, K.tip * Math.sin(a) + 14, 22 * Math.sin(a + 1.1)), d = new Drift(w);
  K.build(d);
  return paint7(d.s.b, bench(k * K.size, box / 2, box / 2, box), [], box, box, null, null, undefined, WARM).px;
}
type N3 = readonly [number, number, number];
const plus = (a: N3, b: N3, k = 1): N3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (a: N3): N3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, over = (a: N3, b: N3): N3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smooth = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
/** THE HAND: somebody's, in a riding glove, on an arm that goes down into the deep. It comes up, feels about along the rim, finds nothing it wants, and goes. A picture as large as the light's whole mouth. */
export const HAND = 34;
export function hand(n: number, W: number, H: number): Px {
  const t = n / HAND, out = smooth(t / 0.26) * (1 - smooth((t - 0.76) / 0.24)), feel = smooth((t - 0.2) / 0.12) * (1 - smooth((t - 0.72) / 0.1)), way = Math.sin((t - 0.24) * 13.5) * feel, d = new Drift((a, b, c) => V(a, b, c));
  const glove = d.stuff(HIDE), pale = d.stuff(HIDE.map((c) => c.map((v) => Math.min(255, v * 1.2 + 8))) as unknown as Ramp7), sleeve = d.stuff(FELT), g = d.stuff(GOLD, true);
  // (the bottom of the deep is up and to the right; the hand comes from there toward us, down and to the left, and goes along the rim)
  const deep: N3 = [12, 15, -70], palm: N3 = [12 + (-21 + way * 12) * out, 15 + (-20 - Math.abs(way) * 5) * out, -70 + 78 * out], big = 0.3 + 0.7 * out;
  const F = unit(plus([-0.55 + way * 0.75, -0.62, 0.5], [0, 0, 0])), S = unit(over(F, unit([0.35, 0.25, 0.9]))), U = over(S, F), at = (f: number, s: number, u: number): N3 => plus(plus(plus(palm, F, f * big), S, s * big), U, u * big);
  const limb = (m: number, L: (readonly [N3, number])[], sides = 6): void => d.limb(m, L.map(([p, r]) => [p[0], p[1], p[2], r]), sides);
  limb(sleeve, [[deep, 1.6], [plus(deep, plus(palm, deep, -1), 0.5), 3.4 * big + 0.8], [at(-15, 0, 0), 6.4 * big], [at(-11, 0, 0), 7.6 * big]], 8); limb(pale, [[at(-13, 0, 0), 6.4 * big], [at(-8, 0, 0), 7.8 * big], [at(-7, 0, 0), 6.2 * big]], 8);
  limb(glove, [[at(-9, 0, 0), 4.6 * big], [at(-3, 0, 0), 5.6 * big], [at(3, 0.4, 0), 6.2 * big], [at(6.4, 0.4, -0.4), 4.6 * big]], 8); limb(g, [[at(-6.4, 0, 0), 5.5 * big], [at(-5.2, 0, 0), 5.5 * big]], 8);
  for (let i = 0; i < 4; i++) {
    // (each finger goes on its own: they drum, one after another)
    const c = 0.35 + 0.3 * Math.sin(t * 34 - i * 1.15) * feel + (1 - out) * 0.9, s0 = (i - 1.5) * 3.3, l = [5.4, 6.4, 6, 4.8][i], spread = (i - 1.5) * 0.16 * feel, one = (a: number): N3 => unit(plus(plus([F[0] * Math.cos(a), F[1] * Math.cos(a), F[2] * Math.cos(a)], U, -Math.sin(a)), S, spread));
    const p0 = at(5.4, s0, 0.6), p1 = plus(p0, one(c * 0.35), l * big), p2 = plus(p1, one(c * 1.3), l * 0.8 * big), p3 = plus(p2, one(c * 2.1), l * 0.62 * big);
    limb(i % 2 ? glove : pale, [[p0, 2.1 * big], [p1, 1.95 * big], [p2, 1.7 * big], [p3, 1.0 * big]], 6);
  }
  const th = 0.5 + 0.3 * Math.sin(t * 21) * feel, q0 = at(-1.5, 5, 0), q1 = plus(q0, unit(plus(plus(F, S, 1.1), U, -0.2)), 6 * big), q2 = plus(q1, unit(plus(plus(F, S, 0.35), U, -th)), 5 * big); limb(glove, [[q0, 2.8 * big], [q1, 2.3 * big], [q2, 1.2 * big]], 6);
  const { px, z } = paint7(d.s.b, bench(1.34, H / 2, H / 2, H), [], H, H, null, null, undefined, WARM), o = new Px(W, H), off = (H - W) / 2;
  // (down there it is swallowed: four steps into the dark, the nearer the bottom of it the darker)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * H + x + off) * 4, j = (y * W + x) * 4; if (!px.d[i + 3]) continue; const q = z[y * H + x + off], k = q > -12 ? 0 : q > -26 ? 0.14 : q > -44 ? 0.36 : q > -64 ? 0.6 : 0.82; for (let c = 0; c < 3; c++) o.d[j + c] = Math.round(px.d[i + c] * (1 - k) + [9, 12, 38][c] * k); o.d[j + 3] = 255; }
  return o;
}
// --- WHAT IS THROWN OUT AFTER HIM ---------------------------------------------------------------------------------------------------------------------------
function helm(d: Drift): void {
  const m = d.stuff(IRON, true), g = d.stuff(GOLD, true), red = d.stuff(RED), dark = d.s.told(ramp7('#07060f', '#07060f', '#07060f', '#07060f', '#07060f', '#07060f', '#07060f')), w = d.w, N = 12;
  const R = [[-9.4, 8.4, 9.2], [-3, 8.8, 9.8], [3, 8.4, 9.4], [8, 6.3, 7], [11, 2.8, 3.1], [11.8, 0.4, 0.4]].map(([y, a, b]) => Array.from({ length: N }, (_, j) => { const q = ((j + 0.5) / N) * Math.PI * 2; return w(Math.cos(q) * a, y, Math.sin(q) * b); }));
  d.s.b.loft('skull', m, R, { cap: [false, true] }); d.s.b.loft('hollow', dark, [-9.2, -1].map((y) => Array.from({ length: N }, (_, j) => { const q = ((j + 0.5) / N) * Math.PI * 2; return w(Math.cos(q) * 7.6, y, Math.sin(q) * 8.4); })), { cap: [false, true] });
  d.rings(g, [[-10.6, 9.4, 10.2], [-8.4, 9.6, 10.4]], N); d.block(g, 0, 0.4, 9.2, 1.1, 7.6, 0.8);
  // (its slits, the breaths under them, and the crest from brow to neck)
  for (const s of [-1, 1]) { d.s.face(dark, [w(s * 1.6, 1.4, 10), w(s * 6, 1.8, 8.4), w(s * 6, -0.2, 8.5), w(s * 1.6, -0.8, 10.1)]); for (let i = 0; i < 3; i++) d.block(dark, s * (2.8 + i * 1.7), -4.6 - (i % 2), 9.3 - i * 0.7, 0.5, 0.9, 0.6); }
  const C: number[][] = []; for (let i = 0; i <= 8; i++) { const a = -0.35 + (i / 8) * 2.5; C.push([0, 1.5 + Math.cos(a) * 13.2, Math.sin(-a) * -13.4 * -1, 1.9 + 1.6 * Math.sin((i / 8) * Math.PI)]); } d.limb(red, C, 6);
}
function blade(d: Drift): void {
  const m = d.stuff(IRON, true), g = d.stuff(GOLD, true), h = d.stuff(HIDE), red = d.stuff(RED, true), pts: P2[] = [[-2.7, 0], [-2.5, 20], [0, 26], [2.5, 20], [2.7, 0]];
  for (const z of [1, -1]) { const w = d.w, f: Frame = { P: (u, v, q = 0) => w(u * z, v, q * z), u: w(1, 0, 0), v: w(0, 1, 0), z: w(0, 0, 1) }; d.s.plate(f, m, pts.map(([a, b]) => [a * z, b] as P2), 0.8, 1.2, 0); }
  d.block(g, 0, -1, 0, 7, 1.2, 1.5); d.ball(g, -7.4, -0.6, 0, 1.8); d.ball(g, 7.4, -0.6, 0, 1.8); d.rings(h, [[-9.4, 1.5, 1.4], [-2, 1.8, 1.6]], 6); d.ball(g, 0, -11, 0, 2.6); d.ball(red, 0, -11, 1.8, 1.3);
}
/** A small chest; `up`: how far its lid is thrown back, degrees. */
const casket = (up: number) => (d: Drift): void => {
  const o = d.stuff(OAK), m = d.stuff(IRON, true), g = d.stuff(GOLD, true), dark = d.stuff(OAK.map((c) => c.map((v) => Math.round(v * 0.45))) as unknown as Ramp7), w = d.w, N = 6, A = (up * Math.PI) / 180;
  // (the lid turns about its hinge, at the back)
  const L = (x: number, y: number, z: number): V3 => { const Y = y - 1.2, Z = z + 7.2, c = Math.cos(A), s = Math.sin(A); return w(x, 1.2 + Y * c + Z * s, -7.2 - Y * s + Z * c); }, arc = (i: number, x: number, r = 1): V3 => { const a = Math.PI * (i / N); return L(x, 1.4 + Math.sin(a) * 6.4 * r, -Math.cos(a) * 7.2 * r); };
  if (!up) d.block(o, 0, -4, 0, 11, 5, 7);
  else {
    for (const [x, y, z, a, b, c] of [[0, -4, 6.3, 11, 5, 0.8], [0, -4, -6.3, 11, 5, 0.8], [-10.2, -4, 0, 0.8, 5, 6], [10.2, -4, 0, 0.8, 5, 6], [0, -8.4, 0, 10, 0.6, 6]]) d.block(o, x, y, z, a, b, c);
    for (let i = 0; i < 17; i++) { const h = (k: number): number => { const s = Math.sin(i * 91.7 + k * 37.1) * 43758.5; return s - Math.floor(s); }; d.ball(g, -8 + 16 * h(1), -1 + 3.2 * h(2), -4.4 + 8.8 * h(3), 2.1, 1.1, 2.1); }
  }
  for (let i = 0; i < N; i++) { d.s.b.quad('lid', o, arc(i, -11), arc(i, 11), arc(i + 1, 11), arc(i + 1, -11), i % 2 ? 0.05 : -0.05); if (up) d.s.b.quad('in', dark, arc(i, -10, 0.86), arc(i + 1, -10, 0.86), arc(i + 1, 10, 0.86), arc(i, 10, 0.86)); }
  for (const x of [-11, 11]) for (let i = 0; i < N; i++) d.s.b.tri('lide', o, L(x, 1.4, 0), arc(i, x), arc(i + 1, x));
  for (const x of [-7.6, 7.6]) { for (let i = 0; i < N; i++) d.s.b.quad(`band${x}`, m, arc(i, x - 1.4, 1.08), arc(i, x + 1.4, 1.08), arc(i + 1, x + 1.4, 1.08), arc(i + 1, x - 1.4, 1.08)); d.block(m, x, -4, 7.2, 1.4, 5.3, 0.5); d.block(m, x, -9, 0, 1.4, 0.4, 7.4); }
  if (!up) { d.block(m, 0, 1, 0, 11.4, 0.7, 7.5); d.block(g, 0, -0.6, 7.6, 2.4, 2.8, 0.7); } else d.block(g, 0, -2.4, 7.4, 2.2, 1.8, 0.6);
};
const coin = (flat: boolean) => (d: Drift): void => {
  if (flat) { const w0 = d.w; d.w = (a, b, c) => w0(a, c, -b); }
  const BRIGHT = ramp7('#6a3622', '#9a5626', '#c48432', '#e4aa44', '#f8cc60', '#ffe694', '#fffade'), g = d.stuff(BRIGHT, true), n = d.stuff(BRIGHT.map((c) => c.map((v) => Math.round(v * 0.66))) as unknown as Ramp7), N = 14, w = d.w, ring = (r: number, z: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; return w(Math.cos(a) * r, Math.sin(a) * r, z); });
  d.s.b.loft('edge', g, [ring(5.4, -0.9), ring(5.4, 0.9)], { cap: [true, true] });
  // (a word's stroke on either face, so that one sees it turn)
  for (const z of [-1, 1]) { d.block(n, 0, 0, z * 1.1, 0.8, 3.2, 0.25); d.block(n, 1.2, 1.7 * z, z * 1.1, 1.6, 0.8, 0.25); }
};
/** Each piece's pictures, one list after another: turning over as it flies, then as it comes to lie. */
export const SPOILS: { name: string; box: number; k: number; views: { list: string; n: number; w: (i: number) => W; build: (i: number) => (d: Drift) => void }[] }[] = [
  { name: 'helm', box: 46, k: 1.12, views: [{ list: 'fly', n: 12, w: (i) => turned(i * 30 + 20, 24 * Math.sin((i / 12) * 6.283) + 10, i * 30), build: () => helm }, { list: 'lie', n: 3, w: (i) => turned(-34, 24, [-14, 9, 0][i]), build: () => helm }] },
  { name: 'sword', box: 64, k: 1.05, views: [{ list: 'fly', n: 16, w: (i) => turned(14, 12, i * 22.5), build: () => blade }, { list: 'lie', n: 4, w: (i) => turned(24, 10, 180 + [-13, 6, -4, 1][i] + 9), build: () => blade }] },
  { name: 'chest', box: 50, k: 1.18, views: [{ list: 'fly', n: 12, w: (i) => turned(i * 30 - 30, 26, 20 * Math.sin((i / 12) * 6.283)), build: () => casket(0) }, { list: 'lie', n: 6, w: () => turned(-30, 32, 0), build: (i) => casket([0, 24, 70, 128, 112, 118][i]) }] },
  { name: 'coin', box: 18, k: 1.15, views: [{ list: 'fly', n: 8, w: (i) => turned(i * 45, 20, i * 45), build: () => coin(false) }, { list: 'roll', n: 8, w: (i) => turned(38, 14, -i * 45), build: () => coin(false) }, { list: 'lie', n: 4, w: (i) => turned(30 + i * 40, 34, [34, -18, 9, 0][i]), build: () => coin(true) }] },
];
/** One of them; on the floor of the hall, its light from before and above. */
export function spoil(kind: number, list: number, i: number): Px {
  const S = SPOILS[kind], d = new Drift(S.views[list].w(i)); d.s.b.sun = 0.44; S.views[list].build(i)(d);
  return paint7(d.s.b, bench(S.k, S.box / 2, S.box / 2, S.box), [], S.box, S.box, null, null, undefined, [-0.42, 0.62, 0.66] as unknown as V3).px;
}
export { Drift, HIDE, IRON, GOLD, COLD, WARM, V, poly };
