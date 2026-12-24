// THE CHAINED ONE'S HALL IN HIS NEW FIGHT: the cell of somebody chained up for years. Its ONE great thing is the floor his chain has worn round (paintRound). About it, out
// of the way of the fight, along the walls: other posts with who died on them, heaps of broken chain and manacles, a derrick with a winch and a cage on its hook, gnawed bones
// and his bowl, the straw he sleeps on, a drain, a guards' balcony high on the wall. All of the hall's own dark stone, black iron and dull bone (art/chained_anew.ts BLACK7).
// Baked by tools/chained_fight_fx_bake.ts, laid by godot/scripts/chained_fight_fx.gd. x the floor's x, y against the floor's y, z up; TILE of these to a tile.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import { BLACK7, IRONWORK, RUST7B, at3, chainOn, flatLink, turnv } from './chained_anew';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Pic } from './chained_fight_fx';
const TAU = Math.PI * 2;
export const TILE = 45.25;
const DRUM7 = ramp7('#0d0a1a', '#1b1628', '#2c2540', '#423a57', '#5d5470', '#80768f', '#aaa0b2');
/** Old bone, years on a prison's floor. */
const BONE7 = ramp7('#1c1428', '#372838', '#584248', '#7c6456', '#a08868', '#bea888', '#d8caac');
const STRAW7 = ramp7('#1c1024', '#36202c', '#583a34', '#7a563e', '#987450', '#b29266', '#cdb48a');
const WOOD7 = ramp7('#120a1a', '#261626', '#402630', '#5c3a36', '#7a5040', '#98694e', '#b88c68');
const RAG7 = ramp7('#120818', '#241024', '#3c1a2e', '#562838', '#703c44', '#8a5652', '#a87a6a');
const LAMP7 = ramp7('#803010', '#b85818', '#e88a20', '#ffb838', '#ffdc70', '#fff2b8', '#ffffff');
interface M { iron: number; rust: number; stone: number; bone: number; straw: number; wood: number; rag: number; dark: number; lamp: number; hot: number }
function solid(size: number, make: (b: Solid7, m: M) => void): Pic {
  const W = size * 2 + 1, b = new Solid7();
  const rust = b.stuff({ ramp: RUST7B, gain: 1.3, lift: -0.04, edge: true, steps: [0, 1, 1, 2, 3, 3, 4] });
  const m: M = { rust, iron: b.stuff({ ramp: BLACK7, gain: 1.4, lift: -0.06, edge: true, least: 1, bold: 1.35, steps: [0, 1, 2, 2, 3, 4, 4] }), stone: b.stuff({ ramp: DRUM7, gain: 1.4, lift: 0.04, edge: true }), bone: b.stuff({ ramp: BONE7, gain: 1.4, lift: 0.04, edge: true, least: 1, bold: 1.3 }), straw: b.stuff({ ramp: STRAW7, gain: 1.3, lift: 0.02, least: 1 }), wood: b.stuff({ ramp: WOOD7, gain: 1.4, lift: 0.02, edge: true }), rag: b.stuff({ ramp: RAG7, gain: 1.4, lift: 0 }), dark: b.stuff({ ramp: DRUM7, gain: 0.3, lift: -0.1 }), lamp: b.stuff({ ramp: LAMP7, glows: true, takes: 0, gain: 0.6, lift: 0.3 }), hot: rust };
  IRONWORK.flat = true; IRONWORK.rust = rust; IRONWORK.n = 0;
  make(b, m);
  IRONWORK.flat = false;
  const dr = paint7(b, stage('front', size, size, { w: W, h: W }), [], W, W, null);
  edge(dr.px, '#140e24');
  return { px: dr.px, ax: size, ay: size };
}
const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
/** A bar from `a` to `c`, square, `r` thick at each end. */
const bar = (b: Solid7, n: string, m: number, a: V3, c: V3, r0: number, r1 = r0, dk = 0): void => { const d = norm(sub(c, a)), x = norm(cross(d, Math.abs(d[2]) > 0.9 ? Y : Z)), y = cross(d, x), R = (p: V3, r: number): V3[] => [at3(p, x, r, y, r), at3(p, x, -r, y, r), at3(p, x, -r, y, -r), at3(p, x, r, y, -r)]; b.loft(n, m, [R(a, r0), R(c, r1)], { cap: [true, true], dk: (_i, j) => dk + (j % 2 ? -0.05 : 0.04) }); };
/** A long bone: knobs at its ends. */
const bone = (b: Solid7, n: string, m: number, a: V3, c: V3, r = 1.5): void => { bar(b, n, m, lerp3(a, c, 0.08), lerp3(a, c, 0.92), r * 0.85); for (const [i, p] of [a, c].entries()) b.ball(`${n}k${i}`, m, p, mul(X, r * 1.5), mul(Y, r * 1.5), mul(Z, r * 1.3), 2, 5); };
/** A skull of flat pieces, looking along `f`. */
function skull(b: Solid7, n: string, m: M, c: V3, f0: V3, up: V3, k = 1): void {
  const f = norm(f0), l = cross(up, f), P = (x: number, y: number, z: number): V3 => at3(at3(c, f, x * k), l, y * k, up, z * k);
  const R = (x: number, w: number, h: number, z = 0): V3[] => [[1, 0.35], [0.5, 1], [-0.5, 1], [-1, 0.35], [-0.8, -0.8], [0.8, -0.8]].map(([y, q]) => P(x, y * w, z + q * h));
  b.loft(n, m.bone, [R(-7, 3, 3, 1), R(-5, 5.4, 5, 1), R(1, 6, 5.6, 1), R(5, 4.8, 4.6, 0.6)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.04 : 0.04) });
  for (const s of [1, -1]) b.block(`${n}e${s}`, m.dark, P(5.2, s * 2.3, 0.2), mul(f, 0.7 * k), mul(l, 1.35 * k), mul(up, 1.5 * k), -0.5);
  b.block(`${n}n`, m.dark, P(5.4, 0, -2), mul(f, 0.5 * k), mul(l, 0.7 * k), mul(up, 0.8 * k), -0.5);
  b.block(`${n}j`, m.bone, P(2.6, 0, -5.4), mul(f, 2.6 * k), mul(l, 3.2 * k), mul(up, 1.1 * k), -0.08);
}
/** Somebody long dead, sat against what is behind him, his head on his chest; `hands`: where his irons hold them. */
function dead(b: Solid7, m: M, at: V3, f: V3, hands: readonly [V3, V3], lean: number, seed: number): void {
  const l = cross(Z, f), P = (x: number, y: number, z: number): V3 => at3(at3(at, f, x), l, y, Z, z), hip = P(2, 0, 4), neck = P(3.4, lean * 0.7, 27);
  b.block('hips', m.bone, hip, mul(f, 2.6), mul(l, 5.4), mul(Z, 2.6));
  for (let i = 0; i < 6; i++) b.block(`sp${i}`, m.bone, lerp3(add(hip, mul(Z, 3)), neck, i / 5.5), mul(f, 1.2), mul(l, 1.4), mul(Z, 1.5), -0.06);
  for (let i = 0; i < 5; i++) { const c = lerp3(hip, neck, 0.42 + i * 0.115), w = [5, 6.4, 6.9, 6.4, 4.8][i]; for (const s of [1, -1]) { if ((i + seed) % 5 === 1 && s > 0) continue; b.loft(`rib${i}${s}`, m.bone, along([0, 0.35, 0.7, 1].map((k) => { const a = k * 2.5; return { p: at3(at3(c, l, s * Math.sin(a) * w), f, (1 - Math.cos(a)) * 3.2 - 1, Z, -k * 2.4), x: 0.85, y: 1.1 }; }), Z, 4), { cap: [true, true] }); } }
  const sh = [at3(neck, l, 7.5, Z, -2.5), at3(neck, l, -7.5, Z, -2.5)];
  bar(b, 'coll', m.bone, sh[0], sh[1], 1);
  for (const i of [0, 1] as const) { const s = i ? -1 : 1, el = at3(lerp3(sh[i], hands[i], 0.5), l, s * 5, Z, -3); bone(b, `ua${i}`, m.bone, sh[i], el, 1.2); bone(b, `fa${i}`, m.bone, el, hands[i], 1); b.block(`ha${i}`, m.bone, at3(hands[i], Z, 2), mul(f, 1), mul(l, 1.6), mul(Z, 2.2), -0.05); cuff(b, `cu${i}`, m, hands[i], 3.1); }
  const kn = [P(16, 7, 12), P(20, -6, 3)], ft = [P(27, 8, 1.6), P(36, -9, 1.6)];
  for (const i of [0, 1]) { bone(b, `th${i}`, m.bone, P(3, i ? -4 : 4, 4), kn[i], 1.6); bone(b, `sh${i}`, m.bone, kn[i], ft[i], 1.4); b.block(`fo${i}`, m.bone, add(ft[i], mul(f, 2.6)), mul(f, 3.4), mul(l, 1.6), mul(Z, 1)); }
  // (rags of what he wore)
  b.loft('rag', m.rag, [[P(0, 6, 7), P(5, 5, 7), P(5, -5, 7), P(0, -6, 7)], [P(1, 7, 3), P(9, 6, 5), P(10, -6, 4), P(1, -7, 3)], [P(0, 6, 0.4), P(12, 8, 0.4), P(14, -7, 0.4), P(0, -8, 0.4)]], { dk: (_i, j) => (j % 2 ? -0.08 : 0.04) });
  skull(b, 'skull', m, at3(add(neck, mul(f, 3)), l, lean, Z, 3), add(f, [0, 0, -0.7]), norm(add(Z, add(mul(f, 0.7), mul(l, lean * 0.08)))), 0.95);
}
function cuff(b: Solid7, n: string, m: M, c: V3, r: number, n0: V3 = Z): void { const x = norm(cross(n0, Math.abs(n0[0]) > 0.9 ? Y : X)), y = cross(n0, x), R = (z: number, q: number): V3[] => ring(at3(c, n0, z), mul(x, q), mul(y, q), 7); b.loft(n, m.iron, [R(-1.3, r - 0.9), R(-1.3, r), R(1.3, r), R(1.3, r - 0.9)], {}); }
/** An old post with its ring, `h` high, chipped. */
function stump(b: Solid7, m: M, c: V3, h: number, r: number, seed: number): void {
  const R = (z: number, q: number, k = 0): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i >> 1) + (i % 2 ? 0.12 : -0.12)) * (TAU / 4) + TAU / 8, w = q * 1.3 * (1 - 0.14 * hash(i, seed, 7)); return add(c, [Math.cos(a) * w, Math.sin(a) * w, z + k * (hash(i, seed, 9) - 0.6)]); });
  b.loft('pbase', m.stone, [R(0, r + 4), R(5, r + 4), R(7, r)], { cap: [true, true] });
  b.loft('pshaft', m.stone, [R(7, r), R(h * 0.55, r - 0.6), R(h - 2, r - 1), R(h, r - 2.4, 7)], { cap: [false, true], dk: (i, j) => 0.08 * (hash(i, j, seed) - 0.5) });
  b.loft('pband', m.iron, [R(h * 0.72 - 2.4, r - 0.6), R(h * 0.72 - 2.4, r + 0.9), R(h * 0.72 + 2.4, r + 0.9), R(h * 0.72 + 2.4, r - 0.6)], { dk: () => -0.06 });
  // (tallies, scratched low down, as high as one on his knees reaches)
  for (let g = 0; g < 3; g++) for (let i = 0; i < 4; i++) bar(b, `ta${g}${i}`, m.bone, add(c, [r * 0.6 - 6 * g + i * 1.4 - 2, -r * 0.95 - 0.6, 14 + g * 5]), add(c, [r * 0.6 - 6 * g + i * 1.4 - 2, -r * 0.95 - 0.6, 18 + g * 5]), 0.35);
}
const lay = (a: V3, c: V3, sag: number, n = 18): V3[] => Array.from({ length: n }, (_, j) => { const k = j / (n - 1), p = lerp3(a, c, k); return [p[0], p[1], Math.max(1, p[2] - sag * 4 * k * (1 - k))]; });
/** 0, 1: a post with who died on it; 2: one whose irons are empty, and torn. */
export const paintDead = (kind: number): Pic => solid(78, (b, m) => {
  const f = norm(([[0.35, -1, 0], [1, -0.45, 0], [0.7, -0.7, 0]] as V3[])[kind]), l = cross(Z, f), h = [58, 50, 54][kind];
  stump(b, m, [0, 0, 0], h, 9.5, kind + 3);
  const tip: V3 = at3(at3([0, 0, 0], f, 12), Z, h * 0.72), o = { pitch: 5.6, long: 7.6, wide: 4.4, r: 0.85 };
  cuff(b, 'eye', m, at3(tip, f, 1), 3.4, l);
  if (kind < 2) {
    const H: [V3, V3] = kind ? [at3(at3([0, 0, 0], f, 19), l, 15, Z, 34), at3(at3([0, 0, 0], f, 26), l, -15, Z, 4)] : [at3(at3([0, 0, 0], f, 19), l, 13, Z, 37), at3(at3([0, 0, 0], f, 19), l, -13, Z, 33)];
    chainOn(b, 'c0', m, lay(tip, H[0], 2), [1, -1, 1], o); chainOn(b, 'c1', m, lay(tip, H[1], kind ? 6 : 3), [1, -1, 1], o);
    dead(b, m, at3([0, 0, 0], f, 13), f, H, kind ? 3.4 : -2.6, kind);
  } else {
    const e: V3 = [34, -26, 1.4]; chainOn(b, 'c0', m, lay(tip, e, 9), [1, -1, 1], o); cuff(b, 'open', m, add(e, [3, -2, 0.6]), 4.4, norm([0.2, 0.3, 1]));
    chainOn(b, 'c1', m, lay(tip, at3(at3([0, 0, 0], f, 15), l, -5, Z, 9), 0), [1, -1, 1], o);
    for (let i = 0; i < 9; i++) bar(b, `st${i}`, m.straw, [16 + 20 * hash(i, 1, 1), 10 - 26 * hash(i, 2, 1), 0.6], [24 + 22 * hash(i, 1, 1), 4 - 26 * hash(i, 2, 1) + 8 * hash(i, 3, 3), 0.8], 0.5);
  }
});
/** Broken chain and manacles thrown in a heap. */
export const paintHeap = (kind: number): Pic => solid(64, (b, m) => {
  const R = [30, 22][kind], H = [15, 10][kind];
  // (great links of his own chain's kind among the small ones, none lying as the next)
  for (let i = 0; i < [54, 30][kind]; i++) { const a = hash(i, kind, 1) * TAU, q = Math.sqrt(hash(i, kind, 2)), z = H * (1 - q * q) * (0.55 + 0.6 * hash(i, kind, 3)) + 1, big = i % 9 === 4 ? 1.45 : 1, t = norm([Math.cos(i * 2.4), Math.sin(i * 2.4), 0.5 * (hash(i, kind, 4) - 0.5)]), up = norm([0.7 * (hash(i, kind, 5) - 0.5), 0.7 * (hash(i, kind, 6) - 0.5), 1]); flatLink(b, `l${i}`, m.iron, [Math.cos(a) * q * R, Math.sin(a) * q * R, z], t, i % 3 ? up : cross(up, t), 11 * big, 6.4 * big, 1.15 * big, -0.03); }
  for (let i = 0; i < 3; i++) { const p: V3 = ([[14, -18, 3], [-20, -8, 2], [4, 6, H + 2]] as V3[])[i]; cuff(b, `mc${i}`, m, p, 5.4, norm([0.5 * (i - 1), 0.4, 1])); }
  chainOn(b, 'tail', m, [[R * 0.8, -4, 2], [R + 8, -12, 1], [R + 16, -8, 1], [R + 22, -16, 1]], [0, 0, 1], { pitch: 7, long: 9.6, wide: 5.6, r: 1.05 });
});
/** Gnawed bones, and the bowl he is fed from (1: without the bowl, a skull). */
export const paintBones = (kind: number): Pic => solid(44, (b, m) => {
  for (let i = 0; i < 9; i++) { const a = hash(i, kind, 11) * 3.1, c: V3 = [30 * (hash(i, kind, 12) - 0.5), 30 * (hash(i, kind, 13) - 0.5), 1.6 + 3 * hash(i, kind, 15)], L = 4 + 6 * hash(i, kind, 14), d: V3 = [Math.cos(a) * L, Math.sin(a) * L, 0]; bone(b, `bo${i}`, m.bone, sub(c, d), add(c, d), 1.1 + 0.4 * hash(i, kind, 16)); }
  if (kind) { skull(b, 'sk', m, [8, -8, 5.4], [0.9, -0.6, 0.1], Z, 0.9); return; }
  const c: V3 = [12, -14, 0]; b.loft('bowl', m.wood, [ring(add(c, [0, 0, 0.4]), [4, 0, 0], [0, 4, 0], 9), ring(add(c, [0, 0, 4]), [8, 0, 0], [0, 8, 0], 9), ring(add(c, [0, 0, 5.6]), [8.2, 0, 0], [0, 8.2, 0], 9), ring(add(c, [0, 0, 5.4]), [6.8, 0, 0], [0, 6.8, 0], 9), ring(add(c, [0, 0, 2.6]), [4.6, 0, 0], [0, 4.6, 0], 9)], { cap: [true, true], dk: (i) => (i > 2 ? -0.25 : 0) });
});
/** The straw he sleeps on: flat, trodden, the hollow of him in it; a rag of a blanket. */
export const paintStraw = (): Pic => solid(96, (b, m) => {
  for (let i = 0; i < 190; i++) { const a = hash(i, 1, 21) * TAU, q = Math.sqrt(hash(i, 2, 21)) * (0.72 + 0.4 * hash(i, 9, 21)), c: V3 = [Math.cos(a) * q * 74, Math.sin(a) * q * 38, 0], u = Math.max(0, 1 - ((c[0] + 4) / 46) ** 2 - ((c[1] - 2) / 15) ** 2), L = 7 + 8 * hash(i, 3, 21), w = 0.5 * Math.sin(i) + (u > 0 ? 0 : a), d: V3 = [Math.cos(w) * L, Math.sin(w) * L, 0], z = 0.7 + 3.2 * hash(i, 4, 21) * (1 - 0.8 * Math.min(1, u * 2)); b.loft(`s${i}`, m.straw, [[add(sub(c, d), [0, -0.9, z]), add(sub(c, d), [0, 0.9, z])], [add(add(c, d), [0, -0.7, z * 0.6]), add(add(c, d), [0, 0.7, z * 0.6])]].map((r) => [r[0], r[1]]), { open: true, dk: () => -0.1 - 0.16 * Math.min(1, u * 2) + 0.24 * (hash(i, 5, 21) - 0.5) }); }
  const B = (x: number, y: number, z: number): V3 => [x, y, z];
  b.loft('blan', m.rag, [[B(-58, -14, 1), B(-52, 6, 3), B(-46, 22, 1)], [B(-38, -18, 5), B(-34, 2, 3), B(-30, 20, 5)], [B(-24, -12, 1), B(-16, 4, 5), B(-20, 16, 1)]], { open: true, dk: (i, j) => 0.08 * (i - j) });
});
/** The drain, its bars, and what has gone down it. */
export const paintDrain = (): Pic => solid(40, (b, m) => {
  const R = 17, r = (q: number, z: number): V3[] => ring([0, 0, z], [q, 0, 0], [0, q, 0], 12);
  b.loft('hole', m.dark, [r(R, 0.5), r(R * 0.5, 0.4)], { cap: [false, true], dk: () => -0.6 });
  b.loft('rim', m.iron, [r(R + 3.6, 0.4), r(R + 3, 1.8), r(R, 1.8), r(R - 0.6, 0.4)], { dk: (_i, j) => (j % 3 ? 0 : -0.1) });
  for (let i = -2; i <= 2; i++) { const y = i * 6, x = Math.sqrt(R * R - y * y); if (i !== 1) bar(b, `b${i}`, m.iron, [-x, y, 1.6], [x, y, 1.6], 1.1); else { bar(b, 'b1', m.rust, [-x, y, 1.6], [-3, y - 1, 1], 1.1); bar(b, 'b1b', m.rust, [4, y + 2, 1.2], [x, y, 1.6], 1.1); } }
});
/** A derrick: a leaning post of timber, its arm out, a wheel to wind it, and on its hook a cage with somebody still in it. `side` 1: its arm to the right. */
export const paintDerrick = (side: number): Pic => solid(196, (b, m) => {
  const e: V3 = side > 0 ? [1, 0, 0] : [0, -1, 0], n: V3 = side > 0 ? [0, 1, 0] : [1, 0, 0], P = (x: number, y: number, z: number): V3 => at3(at3([0, 0, 0], e, x), n, y, Z, z), H = 176, A = 74;
  bar(b, 'foot', m.wood, P(-26, 0, 4), P(30, 0, 4), 4.4); bar(b, 'foot2', m.wood, P(0, -20, 4), P(0, 20, 4), 4.4);
  bar(b, 'mast', m.wood, P(0, 0, 4), P(0, 0, H), 5.4, 4.6); bar(b, 'arm', m.wood, P(-20, 0, H - 8), P(A + 8, 0, H + 6), 4.4, 3.6); bar(b, 'strut', m.wood, P(0, 0, H - 58), P(46, 0, H - 2), 3.2); bar(b, 'prop', m.wood, P(-24, 0, 6), P(0, 0, 62), 3);
  for (const z of [26, 98, H - 14]) b.block(`bd${z}`, m.iron, P(0, 0, z), mul(e, 6.4), mul(n, 6.4), mul(Z, 2.4), -0.05);
  // (the winch: a drum, a wheel with its handles)
  const D = (y: number, r: number): V3[] => ring(P(-3, y, 44), mul(e, r), mul(Z, r), 9);
  b.loft('drum', m.rust, [D(-13, 6.4), D(13, 6.4)], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.08 : 0.04) }); b.loft('wheel', m.iron, [D(-15, 13), D(-17.4, 13), D(-17.4, 10.6), D(-15, 10.6)], {}); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; bar(b, `sp${i}`, m.iron, P(-3, -16, 44), P(-3 + Math.cos(a) * 18, -16, 44 + Math.sin(a) * 18), 1.1); }
  const o = { pitch: 6.6, long: 9, wide: 5.2, r: 1 };
  chainOn(b, 'up', m, lay(P(3, 0, 48), P(4, 0, H - 4), 0, 24), [1, -1, 0.4], o); chainOn(b, 'dn', m, lay(P(A, 0, H), P(A, 0, 118), 0), [1, -1, 0.4], o);
  // (the cage)
  const c = (z: number, r: number): V3[] => ring(P(A, 0, z), mul(e, r), mul(n, r), 8), rim = (na: string, z: number, r: number): void => b.loft(na, m.iron, [c(z - 1.5, r - 0.8), c(z - 1.5, r + 1.2), c(z + 1.5, r + 1.2), c(z + 1.5, r - 0.8)], {});
  b.loft('floor', m.iron, [c(47, 15), c(50, 15)], { cap: [true, true], dk: () => -0.1 }); rim('r0', 50, 15); rim('r1', 78, 16); rim('r2', 98, 15);
  for (let i = 0; i < 8; i++) { const q = (z: number, r: number): V3 => at3(at3(P(A, 0, z), e, Math.cos((i * TAU) / 8) * r), n, Math.sin((i * TAU) / 8) * r); bar(b, `cb${i}`, m.iron, q(49, 15), q(98, 15), 0.9); bar(b, `ct${i}`, m.iron, q(98, 15), q(114, 2.5), 0.9); }
  const f: V3 = norm([0.7, -0.7, 0]); dead2(b, m, P(A, 0, 50), f);
});
/** (in the cage: folded up, a shin and an arm through its bars) */
function dead2(b: Solid7, m: M, at: V3, f: V3): void { const l = cross(Z, f), P = (x: number, y: number, z: number): V3 => at3(at3(at, f, x), l, y, Z, z); b.block('hips', m.bone, P(-5, 0, 3), mul(f, 2.4), mul(l, 4.6), mul(Z, 2.4)); for (let i = 0; i < 6; i++) b.block(`sp${i}`, m.bone, P(-6 + i * 0.6, 0, 6 + i * 3.6), mul(f, 1.1), mul(l, 1.4), mul(Z, 1.5)); for (let i = 0; i < 4; i++) for (const s of [1, -1]) bar(b, `rb${i}${s}`, m.bone, P(-5, 0, 13 + i * 3.4), P(1, s * 5.6, 11.5 + i * 3.4), 0.8); skull(b, 'sk', m, P(1, 2, 30), add(f, [0, 0, -0.5]), norm(add(Z, mul(l, 0.35))), 0.9); bone(b, 'th', m.bone, P(-4, 4, 4), P(8, 6, 16), 1.4); bone(b, 'sh', m.bone, P(8, 6, 16), P(11, 7, 2), 1.2); bone(b, 'th2', m.bone, P(-4, -4, 4), P(12, -5, 5), 1.4); bone(b, 'sh2', m.bone, P(12, -5, 5), P(17, -6, -14), 1.2); bone(b, 'ar', m.bone, P(-1, -7, 25), P(12, -9, 16), 1.1); bone(b, 'ar2', m.bone, P(12, -9, 16), P(20, -8, 6), 1); }
/** The guards' balcony, high on a back wall, that looks down on him: brackets, a rail, a lantern, a stool, two pikes. `side` 1: on the wall along the floor's x, -1: along its y. Its point
 * is the wall's foot under its middle. */
export const paintBalcony = (side: number): Pic => solid(226, (b, m) => {
  const e: V3 = side > 0 ? [1, 0, 0] : [0, 1, 0], n: V3 = side > 0 ? [0, -1, 0] : [1, 0, 0], P = (x: number, y: number, z: number): V3 => at3(at3([0, 0, 0], e, x), n, y, Z, z), F = 118, L = 84, D = 34;
  for (let i = 0; i < 9; i++) b.block(`pl${i}`, m.wood, P(-L + (i + 0.5) * (2 * L / 9), D / 2, F + 0.5 * (hash(i, 1, 31) - 0.5)), mul(e, L / 9 - 0.6), mul(n, D / 2), mul(Z, 2.2), 0.12 * (hash(i, 2, 31) - 0.5));
  bar(b, 'lip', m.iron, P(-L, D, F), P(L, D, F), 3);
  for (const x of [-L + 10, 0, L - 10]) { bar(b, `br${x}`, m.iron, P(x, 0, F - 40), P(x, D - 3, F - 3), 2.4); bar(b, `bh${x}`, m.iron, P(x, 0, F - 4), P(x, D, F - 4), 2.4); b.block(`wp${x}`, m.iron, P(x, 1, F - 40), mul(e, 4), mul(n, 1.6), mul(Z, 6)); }
  for (const z of [16, 30]) bar(b, `ra${z}`, m.iron, P(-L, D, F + z), P(L, D, F + z), z > 20 ? 1.7 : 1.1);
  for (let i = 0; i <= 14; i++) { const x = -L + (i * 2 * L) / 14; if (i === 9) { bar(b, 'bent', m.rust, P(x, D, F), P(x + 6, D + 5, F + 17), 1); continue; } bar(b, `po${i}`, m.iron, P(x, D, F), P(x, D, F + 30), i % 7 ? 0.9 : 2); }
  for (const x of [-L, L]) for (const z of [16, 30]) bar(b, `se${x}${z}`, m.iron, P(x, 0, F + z), P(x, D, F + z), 1.2);
  // (two pikes against the wall, a stool, a lantern on the rail, a coil of chain hung over it)
  for (const [i, x] of [-46, -36].entries()) { bar(b, `pk${i}`, m.wood, P(x, 14, F + 2), P(x + 6 + 5 * i, 2, F + 74), 1.1); bar(b, `pt${i}`, m.iron, P(x + 6 + 5 * i, 2, F + 74), P(x + 7.4 + 5 * i, 0, F + 88), 2.6, 0.3); }
  b.block('stool', m.wood, P(34, 16, F + 14), mul(e, 7), mul(n, 7), mul(Z, 1.6)); for (const [i, [x, y]] of ([[29, 11], [39, 11], [29, 21], [39, 21]] as const).entries()) bar(b, `sl${i}`, m.wood, P(x, y, F + 2), P(x, y, F + 13), 1.1);
  const q = P(8, D + 5, F + 21); bar(b, 'lh', m.iron, P(8, D, F + 31), P(8, D + 5, F + 30), 1); b.block('lb', m.iron, at3(q, Z, -6), mul(e, 3.6), mul(n, 3.6), mul(Z, 1)); b.block('lf', m.lamp, q, mul(e, 2.6), mul(n, 2.6), mul(Z, 5)); b.block('lt', m.iron, at3(q, Z, 6), mul(e, 3.8), mul(n, 3.8), mul(Z, 1.4));
  chainOn(b, 'coil', m, Array.from({ length: 24 }, (_, i) => { const a = (i / 23) * Math.PI * 1.9 + 0.6; return at3(at3(P(-20, D + 3, F + 14), e, Math.cos(a) * 9), Z, Math.sin(a) * 17); }), [1, -1, 0.4], { pitch: 6, long: 8.4, wide: 4.8, r: 0.95 });
});

/** The hall's own floor, broken: its paving and the bed under it. */
const FLOOR7 = ramp7('#24101f', '#381a2a', '#502a33', '#6f3d3b', '#845041', '#986a4d', '#b78c68');
function broken(size: number, make: (b: Solid7, f: number, d: number) => void): Pic {
  const W = size * 2 + 1, b = new Solid7(), f = b.stuff({ ramp: FLOOR7, gain: 1.45, lift: 0.04, edge: true }), d = b.stuff({ ramp: FLOOR7, gain: 0.7, lift: -0.3 });
  make(b, f, d);
  const dr = paint7(b, stage('front', size, size, { w: W, h: W }), [], W, W, null); edge(dr.px, '#1c0c1a');
  return { px: dr.px, ax: size, ay: size };
}
/** Where the stone has come down: a hollow, its bed showing, and the paving round it broken into slabs that stand up on their outer or inner edge, each its own way; `kind` 0 great, 1 small. */
export const paintCrater = (kind: number): Pic => broken(112, (b, f, d) => {
  const R = [58, 34][kind], n = [11, 8][kind];
  const hole = (r: number, z: number, sd: number): V3[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU, q = r * (0.78 + 0.4 * hash(i, sd + kind, 51)); return [Math.cos(a) * q, Math.sin(a) * q, z]; });
  b.loft('hollow', d, [hole(R * 0.8, 0.3, 1), hole(R * 0.5, 0.2, 2), hole(R * 0.2, 0.1, 3)], { cap: [false, true], dk: (i, j) => -0.1 * i + 0.14 * (hash(i, j, 52) - 0.5) });
  for (let i = 0; i < n * 2; i++) {
    if (hash(i, kind, 50) < 0.3) continue;
    const a = (i / n) * TAU + 0.8 * (hash(i, kind, 53) - 0.5), o: V3 = [Math.cos(a), Math.sin(a), 0], t: V3 = [-o[1], o[0], 0], q = R * (i < n ? 0.6 + 0.3 * hash(i, kind, 54) : 0.95 + 0.3 * hash(i, kind, 54)), up = (i < n ? 0.15 + 0.95 * hash(i, kind, 55) ** 1.4 : 0.05 + 0.3 * hash(i, kind, 55)) * (hash(i, kind, 49) < 0.2 ? -0.4 : 1), w = R * (0.12 + 0.16 * hash(i, kind, 56)), l = R * (0.1 + 0.15 * hash(i, kind, 57));
    // (its near edge down in the hollow, its far one up)
    const sk = 0.7 * (hash(i, kind, 48) - 0.5), t2 = norm(add(t, mul(o, sk))), e = norm(add(sub(o, mul(t, sk)), mul(Z, up))), nn = norm(cross(e, t2)), c = at3([o[0] * q, o[1] * q, l * Math.abs(up) * 0.8 + 1], e, 0);
    const P = (x: number, y: number, z: number): V3 => at3(at3(c, e, x * l), t2, y * w, nn, z * 2.6), k = (j: number): number => 0.72 + 0.4 * hash(i, j + kind * 7, 58);
    b.loft(`sl${i}`, f, [[P(-k(1), -k(2), -1), P(k(3), -k(4), -1), P(k(5) * 1.1, 0.1, -1), P(k(6), k(7), -1), P(-k(8), k(9), -1)], [P(-k(1), -k(2), 1), P(k(3), -k(4), 1), P(k(5) * 1.1, 0.1, 1), P(k(6), k(7), 1), P(-k(8), k(9), 1)]], { cap: [true, true], dk: (_i, j) => -0.1 + 0.16 * (hash(i, 9, 59) - 0.5) + 0.08 * (hash(i, j, 59) - 0.5) });
  }
  // (cracks run on from it, forked, each with a lit lip; crumbs)
  for (let i = 0; i < n - 3; i++) { let p: V3 = [Math.cos(i * 1.31 + 0.3) * R * 0.9, Math.sin(i * 1.31 + 0.3) * R * 0.9, 0.3], a = i * 1.31 + 0.3; for (let j = 0; j < 4; j++) { a += 0.8 * (hash(i, j, 60) - 0.5); const q: V3 = add(p, [Math.cos(a) * R * 0.16, Math.sin(a) * R * 0.16, 0]), r = (4 - j) * 0.55; b.quad(`cr${i}${j}`, d, at3(p, [-Math.sin(a), Math.cos(a), 0], r), at3(q, [-Math.sin(a), Math.cos(a), 0], r * 0.6), at3(q, [-Math.sin(a), Math.cos(a), 0], -r * 0.6), at3(p, [-Math.sin(a), Math.cos(a), 0], -r), -0.3); p = q; } }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, q = R * (0.3 + 0.95 * hash(i, 1, 62)), k = 1.4 + 2.6 * hash(i, 2, 62); b.block(`cb${i}`, f, [Math.cos(a) * q, Math.sin(a) * q, k * 0.6], [k, k * 0.4, 0.3], [-k * 0.3, k * 0.8, 0.2], [0.3, 0.2, k * 0.6], 0.14 * (hash(i, 3, 62) - 0.5)); }
});
/** THE HOLE THE POST HAS LEFT: its rim of broken paving, some of it hanging over; within, the far wall in the light, course on course of rough blocks, two of them half out; on a ledge the
 * socket the post stood in, split; dark only below. */
export const paintHole = (): Pic => broken(74, (b, f, d) => {
  const st = b.stuff({ ramp: DRUM7, gain: 1.35, lift: 0.08, edge: true }), black = b.stuff({ ramp: DRUM7, gain: 0, lift: -0.6, takes: 0 }), RX = 34, n = 14;
  const at = (a: number, r: number, z: number): V3 => [Math.cos(a) * r, Math.sin(a) * r, z];
  // (the floor away: seen into, so all of it is drawn as a bowl whose near side is not there)
  b.loft('deep', black, [ring([0, 0, 0.1], [RX * 1.02, 0, 0], [0, RX * 1.02, 0], 14), ring([0, 0, 0.05], [2, 0, 0], [0, 2, 0], 14)], { cap: [false, true], dk: () => -1 });
  // (the wall across from us, course under course, each block its own way out of line; laid on the floor's plane as the eye sees down it)
  const eye = norm([1, -1, 0]), far = Math.atan2(-eye[1], -eye[0]);
  for (let c = 0; c < 4; c++) for (let i = 0; i < 7; i++) {
    const a = far + (i - 3 + (c % 2) * 0.5) * 0.37, wd = Math.cos(a - far); if (wd < 0.12) continue;
    const r0 = RX * (0.98 - c * 0.17 * wd - 0.03), out = hash(i, c, 81) < 0.16 ? 3.4 : 1.6 * hash(i, c, 82), o: V3 = [Math.cos(a), Math.sin(a), 0], t: V3 = [-o[1], o[0], 0], p = at(a, r0 - 2.6 - out * 0.4, 0.8 + 0.25 * c);
    b.block(`w${c}${i}`, c < 1 ? f : st, p, mul(o, 2.7), mul(t, 5.6 - 0.5 * c + 1.2 * hash(i, c, 83)), [0, 0, 0.7 + out * 0.3], [0.1, 0.1, -0.02, -0.18][c] + 0.16 * (hash(i, c, 84) - 0.5));
  }
  // (the socket on its ledge: a square bed, split through, one corner gone)
  const s0 = at(far, RX * 0.12, 0.9), ex: V3 = norm([0.96, 0.28, 0]), ey: V3 = [-ex[1], ex[0], 0];
  for (const [i, [x, y, w, h]] of ([[-8, 0, 2.6, 9.5], [8.4, 1.4, 2.6, 7], [0, 8, 6, 2.4], [-1.6, -8, 5, 2.4]] as const).entries()) b.block(`so${i}`, st, at3(at3(s0, ex, x), ey, y), mul(ex, w), mul(ey, h), [0, 0, 1.4], -0.06 + 0.1 * (hash(i, 3, 85) - 0.5));
  b.block('so4', st, at3(at3(s0, ex, 8), ey, -9, Z, 0.6), mul(norm([0.6, 0.8, 0]), 3.2), mul(norm([-0.8, 0.6, 0]), 2), [0.2, 0, 1.5], -0.02);
  // (the rim: slabs of the paving, some tipped in)
  for (let i = 0; i < n + 5; i++) { if (hash(i, 9, 86) < 0.16) continue; const a = (i / n) * TAU + 0.5 * hash(i, 1, 86), o: V3 = [Math.cos(a), Math.sin(a), 0], t: V3 = norm([-o[1], o[0], 0.1 * (hash(i, 2, 86) - 0.5)]), q = RX * (1.0 + 0.3 * hash(i, 3, 86)), tip = hash(i, 4, 86) < 0.35 ? -0.35 : 0.22 * hash(i, 5, 86), e = norm(add(o, mul(Z, tip))), k = 6 + 5 * hash(i, 6, 86), w = 6 + 4 * hash(i, 7, 86); b.block(`rm${i}`, f, [o[0] * q, o[1] * q, 1.6], mul(e, k * 0.62), mul(t, w), mul(norm(cross(e, t)), 1.7), -0.04 + 0.16 * (hash(i, 8, 86) - 0.5)); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = RX * (1.25 + 0.35 * hash(i, 1, 87)), k = 1.4 + 2 * hash(i, 2, 87); b.block(`cr${i}`, i % 3 ? f : st, at(a, q, k * 0.6), [k, 0.4, 0.2], [-0.4, k * 0.8, 0.1], [0.2, 0.1, k * 0.6]); }
  void d;
});
/** A piece of that floor in the air, turning over: `i` of 8 round, `kind` of 3. */
export const paintChunk = (i: number, kind: number): Pic => broken(16, (b, f) => { const a = (i / 8) * Math.PI, k = [7, 5, 3.4][kind], ax = norm([1, -0.6, 0.4]), T = (v: V3): V3 => turnv(v, ax, (a * 180) / Math.PI); b.loft('c', f, [-1, 1].map((z) => Array.from({ length: 5 }, (_, j) => { const g = (j / 5) * TAU; return T([Math.cos(g) * k * (0.75 + 0.5 * hash(j, kind, 65)), Math.sin(g) * k * 0.7, z * k * 0.32]); })), { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.06 : 0.04) }); });
/** A stretch of the furrow the stone grates into the floor, `w` of 16 ways on the SCREEN: broken along both its lips, deep in the middle. */
export function paintFurrow(w: number, kind: number): Pic {
  const W = 49, c = 24, px = new Px(W, W), a = (w / 16) * Math.PI, ux = Math.cos(a), uy = Math.sin(a), C = [[36, 16, 31], [56, 26, 42], [80, 42, 51], [152, 106, 77], [183, 140, 104]];
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = x - c, dy = y - c, l = dx * ux + dy * uy, q = -dx * uy + dy * ux, sg = Math.floor((l + 24) / 3), wd = 4.6 * (0.55 + 0.45 * Math.abs(ux)) * (0.8 + 0.5 * hash(sg, kind, 67)); if (Math.abs(l) > 9 + 2 * hash(Math.floor(q) + 9, kind, 68)) continue; const n = Math.abs(q); let t = -1; if (n < wd * 0.45) t = 0; else if (n < wd) t = q < 0 ? 1 : 2; else if (n < wd + 1.5 && q > 0 && hash(sg, kind, 69) < 0.72) t = hash(sg, kind, 70) < 0.3 ? 4 : 3; else if (n < wd + 3.4 && hash(Math.floor(l / 2) + 20, Math.floor(q / 2) + 20, 71 + kind) < 0.13) t = 3; if (t < 0) continue; const o = (y * W + x) * 4; for (let k = 0; k < 3; k++) px.d[o + k] = C[t][k]; px.d[o + 3] = 255; }
  return { px, ax: c, ay: c };
}

/** THE FLOOR HE HAS WORN ROUND, the one great thing of his hall: the pit's own paving within his chain's reach, trodden hollow and smooth in a ring, the joints gone from it; the
 * furrows the stone has ground into it, round and round; the scores of the links out from the post; what broke at its rim. `R` tiles from its middle; one picture. */
export const ROUND_R = 6.1;
export function paintRound(): Pic {
  const hw = Math.ceil(ROUND_R * TILE) + 6, hh = Math.ceil(hw / 2) + 4, W = hw * 2 + 1, H = hh * 2 + 1, px = new Px(W, H);
  // (the hall's own lit floor, one step paler where he treads)
  const C = ['#2c1628', '#482434', '#5c3036', '#6f3d3b', '#845041', '#986a4d', '#b08462', '#cba480'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  // (furrows: [how far from the middle, where it begins, how far round it goes, how deep, its drift])
  const F = [[2.3, 0.3, 2.1, 1, 0.3], [2.75, 3.4, 1.7, 1, -0.24], [3.3, 2.0, 2.9, 2, 0.24], [3.6, 5.2, 2.2, 1, 0.3], [4.0, 4.0, 2.6, 2, 0.2], [4.25, 0.9, 1.9, 2, -0.22], [4.55, 2.6, 3.1, 3, 0.16], [4.8, 6.0, 2.3, 2, -0.2], [5.1, 0.5, 1.6, 1, 0.24], [5.15, 4.3, 1.5, 1, -0.16]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = (x - hw) / 32, sy = (y - hh) / 16, u = (sx + sy) / 2, v = (sy - sx) / 2, r = Math.hypot(u, v), a = (Math.atan2(v, u) + TAU) % TAU;
    // (the paving's slabs, as the hall lays them: half a tile by one)
    const row = Math.floor(v * 2 + 100), off = 0.5 * (row % 2), cu = Math.floor(u + off + 100), fu = u + off + 100 - cu, fv = v * 2 + 100 - row, h = (k: number): number => hash(cu, row, k), mu = cu - 100 - off + 0.5, mv = (row - 100 + 0.5) / 2, mr = Math.hypot(mu, mv);
    const edgeR = ROUND_R - 0.32 - 0.55 * h(1); if (mr > edgeR) continue;
    // (how worn: most where he goes round at his chain's end, and close about the post, where he turns)
    const w = Math.max(1 - Math.abs(mr - 4.25) / 1.75, 1 - Math.abs(mr - 1.3) / 1.0, 0);
    let t = 3 + (h(2) < 0.2 ? -1 : 0) + (w > 0.25 ? 1 : 0) + (w > 0.62 && h(3) < 0.8 ? 1 : 0) + (w > 0.8 && h(4) < 0.34 ? 1 : 0);
    const joint = fu < 0.035 || fv < 0.07;
    if (joint) t = w > 0.55 ? t - 1 : 1; else if (fv < 0.15 && w < 0.7) t += h(5) < 0.6 ? 1 : 0;
    // (hollowed: the ring's inner and outer lip, a step in the stone)
    for (const [q, d] of [[5.32, 1], [3.02, -1]] as const) { const wob = q + 0.05 * Math.sin(a * 7 + q) + 0.035 * Math.sin(a * 17), e = (r - wob) * d; if (e > 0 && e < 0.055) t = Math.max(1, t - 1); else if (e < 0 && e > -0.05) t += 1; }
    for (const [q, a0, long, deep, dr] of F) {
      const k = (((a - a0) % TAU) + TAU) % TAU; if (k > long) continue;
      const g = q + (dr * k) / 2 + 0.05 * Math.sin(k * 5 + q * 3) + 0.03 * Math.sin(k * 19 + q), e = r - g, taper = Math.min(1, k / 0.5, (long - k) / 0.7), wd = (0.03 + 0.032 * deep) * taper * (0.7 + 0.5 * hash(Math.floor(k * 9), Math.floor(q * 10), 6));
      if (Math.abs(e) < wd) t = Math.max(1, t - (e < wd * 0.2 ? 3 : 2)); else if (e > 0 && e < wd + 0.05 * taper) t = Math.min(7, t + 1); else if (e < 0 && e > -wd - 0.09 && hash(Math.floor(k * 14), Math.floor(q * 10), 8) < 0.22) t = 2;
    }
    // (scores of his links, out from the post, never straight)
    for (let i = 0; i < 13; i++) { const s0 = i * 0.483 + 0.2 * hash(i, 1, 9), from = 0.8 + 2.4 * hash(i, 2, 9), to = from + 0.7 + 1.5 * hash(i, 3, 9), b = s0 + 0.09 * Math.sin(r * 2.4 + i), da = Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI) * r; if (r > from && r < to && da < 0.022 && Math.floor(r * 9 + i) % 4) t = Math.max(1, t - 2); }
    // (years of him: dark about the post)
    if (r < 0.95 + 0.25 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 8)) t = Math.max(1, t - 1);
    const c = C[Math.max(0, Math.min(7, t))], o = (y * W + x) * 4; px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = 255;
  }
  return { px, ax: hw, ay: hh };
}
