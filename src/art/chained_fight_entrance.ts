// THE CHAINED ONE OF THE NEW FIGHT IN HIS ENTRANCE, HE PULLS THE PILLARS DOWN: the same scene to the frame (art/chained_anew_entrance.ts), he a fifth larger as his fight
// has him, his chains its flat black forged iron; what he drags at the end of one is no ball but A BLOCK OF THE HALL'S STONE in an iron band, as the post of his fight:
// it lies on the floor in every picture, it scrapes after him, it never hangs. The two pillars are of his new hall (art/chained_fight_fx.ts paintColumn: dark drums
// of flat faces, bands of black iron, a worn groove, tallies as high as an arm reaches). Baked by tools/chained_fight_entrance_bake.ts.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { BLACK7, RUST7B, at3, clamp } from './chained_anew';
import type { CoFrame } from './chained_anew';
import { BROKEN, PILLAR, PILLAR_AT, RING_UP, landOf, leant, pieceAt, sceneStage } from './chained_pillars';
import type { Lean, SceneView } from './chained_pillars';
import { cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
export { BROKEN };
const TAU = Math.PI * 2, sq = (a: V3, u: V3): V3 => { const k = a[0] * u[0] + a[1] * u[1] + a[2] * u[2]; return norm(sub(a, mul(u, k)), norm(cross(u, Math.abs(u[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0]))); };
/** (lighter than the hall's by a tone: they stand behind him in the dark, and are the great thing of the scene) */
const DRUM7 = ramp7('#100c20', '#211b32', '#352c4a', '#4d4464', '#6b607e', '#90849c', '#bcb0c0');
const FRESH7 = ramp7('#241c30', '#3c3246', '#584c5c', '#786a74', '#9a8a8c', '#bcaca6', '#dccec2');

/** The block he drags: its middle where the ball's was, lying the way the chain comes to it. */
export function dragged(b: Solid7, m: { iron: number; stone: number; rust: number }, c0: V3, up: V3): void {
  const u = norm([up[0], up[1], 0.16] as V3, [1, 0, 0]), x = sq([0, 0, 1], u), y = cross(u, x), c: V3 = [c0[0], c0[1], 12.5];
  const st = b.stuff({ ramp: DRUM7, gain: 1.45, lift: 0.05, edge: true }), R = (z: number, r: number, k = 0, sd = 1): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i >> 1) + (i % 2 ? 0.07 : -0.07)) * (TAU / 4) + TAU / 8, q = r * 1.3 * (1 + k * (hash(i, sd, 41) - 0.5)); return at3(at3(c, u, z), x, Math.cos(a) * q, y, Math.sin(a) * q); });
  b.loft('dstone', st, [R(-17, 9, 0.4, 5), R(-14, 11.6, 0.2, 6), R(9, 11.4, 0.05), R(14, 9.8, 0.12, 2)], { cap: [true, true], dk: (i, j) => (j % 2 ? -0.06 : 0.03) + (i === 0 ? 0.08 : 0) });
  b.loft('dband', m.iron, [R(1, 11.6), R(1, 13), R(7, 13), R(7, 11.6)], { dk: (i) => (i === 1 ? 0.05 : 0) });
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + TAU / 8 + TAU / 8, o = at3(mul(x, Math.cos(a)), y, Math.sin(a)); b.block(`driv${i}`, m.rust, at3(at3(c, u, 4), o, 13.0), mul(o, 1), mul(cross(u, o), 1.3), mul(u, 1.3), 0.1); }
  const top = at3(c, u, 15);
  b.loft('dring', m.iron, along(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * TAU, p = at3(at3(top, u, 4 + Math.cos(a) * 6), y, Math.sin(a) * 6); return { p, x: 1.8, y: 1.8 }; }), x, 6), {});
}
/** A picture of him made his fight's: flat iron, the block. */
export const asFight = (f: CoFrame): CoFrame => { const q = f.ball; return { ...f, flat: true, ball: null, also: (b: Solid7, m: never, eye: V3) => { f.also?.(b, m, eye); if (q) dragged(b, m, q.c, q.up); } } as CoFrame; };

/** The block's shadow on the floor under it, so that it lies there: laid behind him on a picture already painted (`ax`, `ay` his place on it). */
export function shadeUnder(px: Px, f: CoFrame, rows: readonly (readonly number[])[], ax: number, ay: number): void {
  if (!f.ball) return;
  const { c, up } = f.ball, u = norm([up[0], up[1], 0] as V3, [1, 0, 0]), w: V3 = [-u[1], u[0], 0], P = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * TAU, k = Math.cos(a), q = Math.sin(a), r = Math.pow(Math.abs(k) ** 4 + Math.abs(q) ** 4, -0.25), X = c[0] + u[0] * k * r * 23 + w[0] * q * r * 19, Y = c[1] + u[1] * k * r * 23 + w[1] * q * r * 19;
    return [ax + rows[0][0] * X + rows[0][1] * Y, ay + rows[1][0] * X + rows[1][1] * Y + 1];
  }), ys = P.map((q) => q[1]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(px.h - 1, Math.max(...ys)); y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4;
    if (px.d[i + 3]) continue;
    let inside = false;
    for (let a = 0, b = P.length - 1; a < P.length; b = a++) if (P[a][1] > y !== P[b][1] > y && x < ((P[b][0] - P[a][0]) * (y - P[a][1])) / (P[b][1] - P[a][1]) + P[a][0]) inside = !inside;
    if (inside) { px.d[i] = 13; px.d[i + 1] = 8; px.d[i + 2] = 26; px.d[i + 3] = 150; }
  }
}

// --- THE PILLARS ---------------------------------------------------------------------------------------------------------------------------------------------------
type M = { stone: number; fresh: number; iron: number; rust: number; dark: number; cut: number };
export interface Can { w: number; h: number; ax: number; ay: number }
function solid(view: SceneView, can: Can, make: (b: Solid7, m: M) => void): Px {
  const b = new Solid7(), m: M = {
    stone: b.stuff({ ramp: DRUM7, gain: 1.45, lift: 0.04, edge: true }), fresh: b.stuff({ ramp: FRESH7, gain: 1.4, lift: 0.02, edge: true }), iron: b.stuff({ ramp: BLACK7, gain: 1.45, lift: 0, edge: true, least: 1, bold: 1.3, steps: [0, 1, 2, 2, 3, 4, 5] }),
    rust: b.stuff({ ramp: RUST7B, gain: 1.3, lift: -0.02, edge: true }), dark: b.stuff({ ramp: DRUM7, gain: 0.3, lift: -0.2 }), cut: b.stuff({ ramp: ramp7('#4a4060', '#5a5070', '#6c6280', '#807690', '#968ca4', '#aca2b6', '#c4bac8'), gain: 0.8, lift: 0.02 }),
  };
  make(b, m);
  const px = paint7(b, sceneStage(view, can), [], can.w, can.h, null).px;
  edge(px, '#0d0a1a');
  return px;
}
const N = 12, { foot: F0, drum: DH, r: PR, footHalf: FH, capHalf: CH, tall: TALL, cap: CAP } = PILLAR;
/** A ring of a pillar, `z` up its own length. */
const round = (z: number, r: number, k: number, sd: number): V3[] => Array.from({ length: N }, (_, i) => { const a = ((i + 0.5) / N) * TAU, q = r * (1 - k * hash(i, sd, 13) ** 2); return [Math.cos(a) * q, Math.sin(a) * q, z]; });
const square = (z: number, r: number, sd: number): V3[] => Array.from({ length: 8 }, (_, i) => { const a = (((i >> 1) + (i % 2 ? 0.1 : -0.1)) * TAU) / 4 + TAU / 8, q = r * 1.36 * (1 - 0.1 * hash(i, sd, 5)); return [Math.cos(a) * q, Math.sin(a) * q, z]; });
type Put = (p: V3) => V3;
function drumOf(b: Solid7, m: M, i: number, put: Put, z0: number, z1: number, crack: number, ends = false): void {
  const R = (z: number, r: number, k: number, sd: number): V3[] => round(z, r, k, sd).map(put), r = PR - (i % 2) * 0.6;
  b.loft(`drum${i}`, m.stone, [R(z0, r - 1.9, 0.05, i), R(z0 + 1.7, r, 0.1, i), R((z0 + z1) / 2, r + 0.4, 0.05, i + 9), R(z1 - 1.7, r, 0.16, i + 20), R(z1, r - 1.9, 0.1, i + 20)], { cap: [true, true], dk: (k, j) => 0.1 * (hash(j, i, 3) - 0.5) + (k === 0 ? -0.08 : 0) });
  // (split: a black way up through its faces, and the new stone bright beside it)
  if (crack > 0.05) for (let q = 0; q < 2; q++) { const n = Math.round(6 * Math.min(1, crack)), a0 = -2.4 + q * 2.1 + i * 0.9; for (let j = 0; j < n; j++) { const a = a0 + 0.2 * (j % 2) + 0.12 * hash(i, j, 5), z = z0 + 3 + ((z1 - z0 - 6) * (j + 0.5)) / 6, e: V3 = [Math.cos(a), Math.sin(a), 0], w = cross([0, 0, 1], e), o = at3([0, 0, z], e, r + 0.2), W = 1.1 + 2.2 * crack * hash(i, j, 9); quadAt(b, 'crack', m.dark, put, o, w, W, j); quadAt(b, 'crackl', m.fresh, put, at3(o, w, W + 0.8, e, 0.05), w, 0.7, j); } }
  if (ends) for (const [z, s] of [[z0, -1], [z1, 1]] as const) b.loft(`end${i}${s}`, m.fresh, [R(z + s * 0.3, r - 2.6, 0.2, i + 40), R(z + s * 0.9, 0.5, 0, 1)], {});
}
function quadAt(b: Solid7, name: string, m: number, put: Put, o: V3, w: V3, W: number, j: number): void {
  const s = j % 2 ? 1.6 : -1.6;
  b.quad(name, m, put(at3([o[0], o[1], o[2] - 3.2], w, -W * 0.6 - s)), put(at3([o[0], o[1], o[2] - 3.2], w, W * 0.6 - s)), put(at3([o[0], o[1], o[2] + 3.2], w, W * 0.6 + s)), put(at3([o[0], o[1], o[2] + 3.2], w, -W * 0.6 + s)), 0, m);
}
function bandOf(b: Solid7, m: M, id: string, put: Put, z: number): void {
  const R = (h: number, r: number): V3[] => round(h, r, 0, 1).map(put);
  b.loft(`band${id}`, m.iron, [R(z - 4, PR), R(z - 4, PR + 2.2), R(z + 4, PR + 2.2), R(z + 4, PR)], { dk: () => -0.03 });
  for (let j = 0; j < 7; j++) { const a = (j / 7) * TAU + 0.2, e: V3 = [Math.cos(a), Math.sin(a), 0], c = put(at3([0, 0, z], e, PR + 2.6)), o = norm(sub(put(at3([0, 0, z], e, PR + 6)), c)), up = norm(sub(put(at3([0, 0, z + 4], e, PR + 2.6)), c)); b.block(`bolt${id}${j}`, m.rust, c, mul(o, 0.9), mul(cross(up, o), 1.4), mul(up, 1.4), 0.1); }
}
function footOf(b: Solid7, m: M): void { b.loft('foot', m.stone, [square(0, FH, 1), square(6, FH, 1), square(8, FH - 4, 2), square(F0, FH - 5, 2)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) }); }
/** Standing, or leaning as he hauls on it, from its own foot. */
export const pillar = (side: 'L' | 'R', l: Lean, view: SceneView, can: Can): Px => solid(view, can, (b, m) => {
  const at = PILLAR_AT[side], put: Put = (p) => { const q = leant(side, l, p); return [q[0] - at[0], q[1] - at[1], q[2]]; };
  footOf(b, m);
  for (let i = 0; i < 5; i++) drumOf(b, m, i, put, F0 + DH * i + (i ? 0.7 : 0), F0 + DH * (i + 1), l.crack * (i === 0 || i === 3 ? 1 : i === 4 ? 0.35 : 0.65));
  b.loft('cap', m.stone, [square(TALL - CAP, CH - 7, 3), square(TALL - CAP + 4, CH - 3, 3), square(TALL - CAP + 5, CH, 4), square(TALL, CH, 4)].map((r) => r.map(put)), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
  bandOf(b, m, 'a', put, F0 + DH + 5); bandOf(b, m, 'b', put, RING_UP);
  // (a groove worn round it, and the years: four and one across)
  b.loft('worn', m.dark, [round(F0 + DH * 2.42, PR - 1, 0, 2), round(F0 + DH * 2.44, PR + 0.7, 0, 2), round(F0 + DH * 2.5, PR + 0.7, 0, 2), round(F0 + DH * 2.52, PR - 1, 0, 2)].map((r) => r.map(put)), {});
  for (let row = 0; row < 6; row++) for (let g = 0; g < 3; g++) if (hash(row, g, side === 'L' ? 71 : 77) > 0.4) for (let i = 0; i < 5; i++) { const an = -2.3 + g * 0.8 + (i < 4 ? i * 0.09 : 0.14), z = 56 + row * 8, e: V3 = [Math.cos(an), Math.sin(an), 0]; quadAt(b, 'tally', m.cut, (p) => put(at3(p, e, 0.25)), at3([0, 0, z], e, PR + 0.4), cross([0, 0, 1], e), i < 4 ? 0.55 : 1.5, 0); }
  // (its ring, that his chain runs through)
  const W: V3 = norm(side === 'L' ? [0.95, -0.3, 0] : [0.95, 0.3, 0]), t = cross([0, 0, 1], W);
  b.loft('ring', m.iron, along(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * TAU; return { p: put(at3(at3([0, 0, RING_UP - 2], W, PR + 5), t, Math.cos(a) * 5.4, [0, 0, 1], Math.sin(a) * 5.4)), x: 1.7, y: 1.7 }; }), W, 6), {});
  // (grit off its joints as it leans)
  if (l.crack > 0.2) for (let i = 0; i < 14 * l.crack; i++) { const a = hash(i, 7, 1) * TAU, z = TALL * hash(i, Math.round(l.fwd * 10), 2), k = 1 + 1.6 * hash(i, 3, 3); b.block(`grit${i}`, m.fresh, put([Math.cos(a) * (PR + 3 + 9 * hash(i, 5, 5)), Math.sin(a) * (PR + 3), z]), [k, 0.3, 0], [0, k, 0.3], [0, 0, k]); }
});
const LANDED = [0.24, 0.31, 0.37, 0.42, 0.46, 0.5, 0.47];
/** Coming down behind him, each drum its own way. */
export const falling = (side: 'L' | 'R', t: number, from: Lean, view: SceneView, can: Can): Px => solid(view, can, (b, m) => {
  const at = PILLAR_AT[side], out = side === 'L' ? 1 : -1;
  footOf(b, m);
  for (let i = 0; i < 7; i++) {
    const p = pieceAt(view, side, i, t, from), c: V3 = [p.c[0] - at[0], p.c[1] - at[1], p.c[2]], u = p.u, x = sq([0.3, 0.2, 1], u), y = cross(u, x), h = DH / 2;
    const put = (z0: number): Put => (q) => at3(at3(c, x, q[0], y, q[1]), u, q[2] - z0);
    if (i < 5) {
      drumOf(b, m, i, put(h), 0, DH, t > LANDED[i] ? 1 : i === 0 || i === 3 ? 0.9 : 0.5, true);
      if (i === 1 || i === 4) bandOf(b, m, `f${i}`, put(h), i === 1 ? 5 : h * 2 - 10);
    } else b.block(`capf${i}`, m.stone, c, mul(u, CAP / 2), mul(x, CH * 0.9), mul(y, 11), 0.04);
    const a = t - LANDED[i];
    if (a > 0 && a < 0.75) for (let k = 0; k < 8; k++) {
      const h1 = hash(i * 20 + k, 11, 31), h2 = hash(i * 20 + k, 11, 32), z = 6 + (90 + 210 * hash(i * 20 + k, 11, 33)) * a - 420 * a * a;
      if (z < 1) continue;
      const q: V3 = [c[0] + (h1 - 0.75) * 120 * a, c[1] + (h2 - 0.3) * out * 150 * a, z], s = 1.6 + 3.8 * h1 * h1, w = norm([Math.cos(a * 9 + k), Math.sin(a * 9 + k), h2]), e = norm(cross(w, [h1, 0.3, 1]));
      b.block(`chip${i}${k}`, k % 3 ? m.stone : m.fresh, q, mul(w, s * 1.3), mul(e, s), mul(cross(w, e), s * 0.8), 0.05);
    }
  }
});
/** What is left when the dust has gone: drums broken to slabs, a band of iron, low and flat; walked over. */
export const rubble = (side: 'L' | 'R', view: SceneView, can: Can): Px => solid(view, can, (b, m) => {
  const seed = side === 'L' ? 11 : 47, out = side === 'L' ? 1 : -1;
  for (let i = 0; i < 40; i++) {
    const h1 = hash(i, seed, 81), h2 = hash(i, seed, 82), h3 = hash(i, seed, 83), big = i < 16, L = landOf(view, side, i % 7), s = big ? 8 + 7 * h3 : 1.6 + 3.6 * h3 * h3, n = 5 + Math.floor(hash(i, seed, 84) * 3), w0 = hash(i, seed, 85) * TAU, high = big ? 3 + 3 * h1 : 1.4 + h3;
    const c: V3 = [L[0] + (h1 - 0.5) * (big ? 28 : 74), out * (L[1] + (h2 - 0.5) * (big ? 28 : 84)), 0], P = (z: number, k: number): V3[] => Array.from({ length: n }, (_, j) => { const w = w0 + ((j + 0.5 * hash(i * 9 + j, seed, 86)) / n) * TAU, r = s * k * (0.62 + 0.5 * hash(i * 9 + j, seed, 87)); return [c[0] + Math.cos(w) * r * 1.2, c[1] + Math.sin(w) * r * 0.9, z + (big ? 1.6 * (hash(j, i, 4) - 0.5) : 0)]; });
    b.loft(`left${i}`, i % 4 === 1 ? m.fresh : m.stone, [P(0, 1), P(high * 0.7, 1), P(high, 0.82)], { cap: [false, true], dk: (_q, j) => (j % 2 ? -0.06 : 0.04) });
  }
  for (const k of [0, 1]) { const L = landOf(view, side, k ? 4 : 1), c: V3 = [L[0], out * L[1], 5]; b.loft(`leftband${k}`, m.iron, Array.from({ length: 9 }, (_, j) => { const a = 0.4 + (j / 8) * 4.4, o: V3 = [Math.cos(a), Math.sin(a), 0]; return ring(at3(c, o, 15), mul(o, 1.2), [0, 0, 4], 4); }), { cap: [true, true] }); }
});
void clamp; void lerp3;
