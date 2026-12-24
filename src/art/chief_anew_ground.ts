// WHAT THE TROLL CHIEFTAIN'S GROUND GIVES, painted by the hand that paints him (art/chief_anew.ts), in the evening colours of the wood he lives in (chief_anew_things.ts
// pineInto): the slabs of turf and the clods that go up with him as he gets up (godot/scripts/boss_cines/warchief.gd), the pit he sat in; and for his end
// (godot/scripts/act1/chief_anew_end.gd) the skulls that roll off his heaps and the bird that comes down on his antler. Baked by tools/chief_anew_things_bake.ts.
import { Solid7, along, ramp7 } from './anew_solid';
import { at3, paintSolid, row } from './chief_anew';
import type { Shown } from './chief_anew';
import { hash } from './kit';
import { cross, norm } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180, C = { w: 360, h: 300, ax: 180, ay: 190 };
const SOIL = ramp7('#1e0c30', '#2b1438', '#3c1e46', '#5d3050', '#74403e', '#885232', '#a76837');
const TURF = ramp7('#221d48', '#2d3050', '#444a40', '#5f6732', '#837e36', '#a69539', '#c8b24a');
const DRY = ramp7('#3a2440', '#5a3a46', '#7e5648', '#a27a5a', '#c09c72', '#dcc294', '#f4e6c0');
const ROOT = ramp7('#271032', '#34163a', '#4a2242', '#6e3638', '#88482a', '#ad6132', '#d07c3c');
const STONE = ramp7('#271a40', '#34244e', '#5a4658', '#866d50', '#a88658', '#c79f64', '#e8cc94');
const BONE = ramp7('#2c2440', '#51465c', '#827678', '#b0a698', '#d6ceb8', '#f0ead6', '#fffff4');
const stuffs = (b: Solid7) => ({
  soil: b.stuff({ ramp: SOIL, gain: 1.5, lift: 0.02, paint: (u, v) => (hash(Math.floor(u * 7), Math.floor(v * 24), 81) > 0.78 ? 1 : 0) }),
  turf: b.stuff({ ramp: TURF, gain: 1.4, lift: 0.04 }), dry: b.stuff({ ramp: DRY, gain: 1.3 }), root: b.stuff({ ramp: ROOT, gain: 1.4, bold: 1.3 }),
  stone: b.stuff({ ramp: STONE, gain: 1.5, lift: 0.04 }), bone: b.stuff({ ramp: BONE, gain: 1.5, lift: 0.1 }), dark: b.stuff({ ramp: ramp7('#0e0820', '#0e0820', '#150c28', '#1c1230', '#241838', '#2c1e40', '#362648'), takes: 0 }),
});

/** A SLAB OF HIS SEAT torn out: `r` how far across, `h` how thick, tipped `tip` degrees up on the side `way`: broken edges, no two alike; its top grass, its broken side earth
 *  in steps, stones in it, roots out of its underside. */
export function turfSlabAnew(r: number, h: number, tip: number, way: number, s: number): Shown {
  const b = new Solid7(), M = stuffs(b), a = way * D, k = tip * D, N = 9;
  const U: V3 = [Math.cos(a) * Math.cos(k), Math.sin(a) * Math.cos(k), Math.sin(k)], V: V3 = [-Math.sin(a), Math.cos(a), 0], W = norm(cross(U, V)), P = (u: number, v: number, n: number): V3 => at3([0, 0, 0], U, u, V, v, W, n);
  const rim = Array.from({ length: N }, (_, i) => { const q = ((i + 0.7 * (hash(i, 1, s) - 0.5)) / N) * 360 * D, d = r * (0.62 + 0.62 * hash(i, 2, s)); return [Math.cos(q) * d, Math.sin(q) * d * 0.74] as const; });
  const O = (g: number, n: number, j = 0): V3[] => rim.map(([u, v], i) => P(u * (g + 0.13 * (hash(i, 3 + n, s + j) - 0.5)), v * (g + 0.13 * (hash(i, 4 + n, s + j) - 0.5)), n * (0.8 + 0.4 * hash(i, 5, s + j))));
  b.loft('soil', M.soil, [O(0.3, -h, 1), O(0.72, -h * 0.72, 2), O(0.9, -h * 0.34, 3), O(1.0, -1.5, 4)], { cap: [true, true], dk: (i, j) => (hash(i, j, s + 5) - 0.6) * 0.24 });
  // (the grass on it: three broad flats, one tone apart, hanging over the break)
  const lip = O(1.07, 0, 4), mid = rim.map(([u, v], i) => P(u * 0.5, v * 0.5, 3.4 + 2.4 * hash(i, 6, s))), top = P(0, 0, 4.6);
  lip.forEach((q, i) => { const j = (i + 1) % N, dk = (hash(i >> 1, 7, s) - 0.5) * 0.3; b.quad('turf', M.turf, q, lip[j], mid[j], mid[i], dk); b.tri('turf', M.turf, mid[i], mid[j], top, dk * 0.6); b.quad('turfe', M.turf, at3(q, W, -3.5 - 3 * hash(i, 8, s)), at3(lip[j], W, -3.5 - 3 * hash(j, 8, s)), lip[j], q, -0.2); });
  for (let i = 0; i < Math.round(r * 0.7); i++) {
    const q = hash(i, 11, s) * 6.3, d = Math.sqrt(hash(i, 12, s)) * 0.86, c = P(Math.cos(q) * r * d * 0.8, Math.sin(q) * r * d * 0.6, 2.4), l = 7 + 7 * hash(i, 13, s), lean = at3(W, U, hash(i, 14, s) - 0.5, V, hash(i, 15, s) - 0.5), e = norm(cross(lean, [0.7, -0.7, 0]));
    for (const z of [-1, 0, 1]) b.tri(`bl${i % 5}`, i % 4 ? M.turf : M.dry, at3(c, e, z * 1.8 - 1.5), at3(c, e, z * 1.8 + 1.5), at3(c, lean, l * (1 - 0.25 * Math.abs(z)), e, z * 3.4), 0.05 * z);
  }
  for (let i = 0; i < 4; i++) { const q = hash(i, 21, s) * 6.3, c = P(Math.cos(q) * r * 0.66, Math.sin(q) * r * 0.5, -h * 0.55), z = r * (0.1 + 0.09 * hash(i, 22, s)); b.ball(`st${i}`, M.stone, c, [z, 0, 0], [0, z * 0.8, 0], [0, 0, z * 0.7], 3, 5); }
  for (let i = 0; i < 9; i++) { const q = (i / 9) * 6.3 + hash(i, 23, s), c = P(Math.cos(q) * r * 0.7, Math.sin(q) * r * 0.52, -h * 0.75), m = at3(c, W, -5, [Math.cos(q), Math.sin(q), 0], 4), e = at3(m, [0, 0, -1], 6 + 11 * hash(i, 24, s), [Math.cos(q), Math.sin(q), 0], 5 * hash(i, 25, s)); b.loft(`rt${i}`, M.root, along([row(c, 1.7), row(m, 1.2), row(e, 0.3)], U, 4), { cap: [true, true] }); }
  return paintSolid(b, 'front', C, false);
}
/** A clod in the air, `r` across: a lump of earth in flat faces, a cap of grass still on some; or a stone. */
export function clodAnew(r: number, s: number): Shown {
  const b = new Solid7(), M = stuffs(b), q = hash(s, 1, 31) * 6.3, X: V3 = [Math.cos(q), Math.sin(q), 0.3], Y: V3 = [-Math.sin(q), Math.cos(q), 0.2], k = 0.7 + 0.4 * hash(s, 2, 31);
  b.ball('clod', s % 4 === 3 ? M.stone : M.soil, [0, 0, 0], at3([0, 0, 0], X, r), at3([0, 0, 0], Y, r * k), [0, 0, r * 0.75], 3, 6);
  if (s % 4 !== 3) { b.ball('bit', M.soil, at3([0, 0, 0], X, r * 0.8), [r * 0.5, 0, 0], [0, r * 0.45, 0], [0, 0, r * 0.4], 3, 5); for (let i = 0; i < 5; i++) { const o = i * 1.3 + q, c: V3 = [Math.cos(o) * r * 0.4, Math.sin(o) * r * 0.4, r * 0.55]; b.tri('gr', s % 2 ? M.turf : M.dry, at3(c, X, -1.8), at3(c, X, 1.8), at3(c, [Math.cos(o) * 0.6, Math.sin(o) * 0.6, 1], r * 0.9)); } }
  return paintSolid(b, 'front', C, false);
}
/** THE PIT HE SAT IN: the ground gone where he was: its far wall seen, layers of earth in it, a dark floor; a lip of turf rolled back round it, thicker here and gone there. */
export function pitAnew(): Shown {
  const b = new Solid7(), M = stuffs(b), N = 26, r = (i: number, s: number): number => 0.86 + 0.24 * hash(i % N, s, 41) + 0.06 * Math.sin(i * 0.9);
  const O = (rx: number, z: number, s: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI, q = rx * r(i, s); return [Math.cos(a) * q, Math.sin(a) * q, z]; });
  // (a hole seen from above: only its far side's wall is there to be seen, and its floor)
  const lip = O(62, 0.5, 1), a1 = O(55, -9, 2), a2 = O(47, -17, 3), a3 = O(38, -23, 4);
  for (const [p, q, dk, k] of [[lip, a1, 0.12, 0], [a1, a2, -0.08, 1], [a2, a3, -0.26, 2]] as const) for (let i = 0; i < N; i++) { const j = (i + 1) % N; b.quad(`wall${k}`, M.soil, q[i], q[j], p[j], p[i], dk + (hash(i, k, 42) - 0.5) * 0.24); }
  for (let i = 0; i < N; i++) b.tri('deep', M.dark, a3[i], a3[(i + 1) % N], [0, 0, -24]);
  for (let i = 0; i < N; i++) {
    if (hash(i, 1, 43) < 0.2) continue;
    const j = (i + 1) % N, h0 = 4 + 9 * hash(i, 2, 43), o = (q: V3, d: number, z: number): V3 => { const l = Math.hypot(q[0], q[1]); return [q[0] * (1 + d / l), q[1] * (1 + d / l), z]; };
    // (only beyond the hole and at its sides does it stand up; near us it lies low)
    const h = lip[i][0] - lip[i][1] > 30 ? h0 * 0.45 : h0;
    b.quad(`in${i % 6}`, M.soil, lip[i], lip[j], o(lip[j], 5, h * 0.8), o(lip[i], 5, h), 0.05);
    b.quad(`up${i % 6}`, M.turf, o(lip[i], 5, h), o(lip[j], 5, h * 0.8), o(lip[j], 15 + 6 * hash(j, 3, 43), 0.4), o(lip[i], 15 + 6 * hash(i, 3, 43), 0.4), (hash(i, 4, 43) - 0.5) * 0.3);
    if (i % 3 === 0) { const c = o(lip[i], 24 + 16 * hash(i, 5, 43), 2), z = 3 + 4 * hash(i, 6, 43); b.ball(`cl${i}`, M.soil, c, [z, 0, 0], [0, z * 0.8, 0], [0, 0, z * 0.6], 3, 5); }
    if (i % 4 === 1) b.loft(`rt${i}`, M.root, along([row(o(lip[i], 2, h * 0.6), 1.5), row(o(lip[i], -8, -3), 1.1), row(o(lip[i], -13, -11), 0.3)], [0, 0, 1], 4), { cap: [true, true] });
  }
  return paintSolid(b, 'front', C, false);
}
/** A skull off his heap, as it rolls: `deg` how far round. */
export function skullAnew(deg: number): Shown {
  const b = new Solid7(), M = stuffs(b), a = deg * D, F = norm([Math.cos(a) * 0.62, -Math.cos(a) * 0.78, Math.sin(a)] as V3), S = norm([0.78, 0.62, 0.12] as V3), U = cross(S, F), P = (x: number, y: number, z: number): V3 => at3([0, 0, 8], F, x, S, y, U, z);
  b.ball('sk', M.bone, P(-1.5, 0, 1.5), at3([0, 0, 0], F, 8), at3([0, 0, 0], S, 6.6), at3([0, 0, 0], U, 6.4), 5, 8);
  b.loft('jaw', M.bone, [[P(1, -4, -3), P(1, 4, -3), P(8, 3, -3), P(8, -3, -3)], [P(2, -3, -7.5), P(2, 3, -7.5), P(8.4, 2.4, -7), P(8.4, -2.4, -7)]], { cap: [true, true], dk: () => -0.06 });
  for (const e of [1, -1]) b.quad(`eye${e}`, M.dark, P(6.4, e * 0.9, -1.2), P(5.7, e * 5, -0.9), P(5.4, e * 4.8, 3.2), P(6.6, e * 1.1, 2.8), 0, -1);
  b.tri('nose', M.dark, P(8.2, -1.2, -3.4), P(8.2, 1.2, -3.4), P(7.2, 0, -0.8));
  return paintSolid(b, 'front', C, false);
}
/** THE BIRD, a jay: `wing` null, it sits (`look` which way its head is, -1 to 1; `bob` its tail); else on the wing, 0 up to 1 down. It comes from the right, facing left; `turn` 1: the other way. */
export function birdAnew(wing: number | null, look = 0, bob = 0, turn = 0): Shown {
  const b = new Solid7(), k = 1.25, f: V3 = turn ? [0.8, 0.6, 0] : [-0.6, -0.8, 0], s: V3 = [f[1], -f[0], 0], z: V3 = [0, 0, 1], up = wing === null ? 0.5 : 0.08, P = (x: number, y: number, h: number): V3 => at3([0, 0, 8.5 * k], f, x * k, s, y * k, z, h * k);
  const rust = b.stuff({ ramp: ramp7('#3a1c30', '#5c2c36', '#864a40', '#b06e4c', '#d0926a', '#e8b890', '#fae0c0'), gain: 1.4, lift: 0.06 }), dark = b.stuff({ ramp: ramp7('#120c22', '#1a142e', '#241d3c', '#33294c', '#4a3f62', '#6e6484', '#9a92aa'), gain: 1.4 });
  const pale = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.12 }), blue = b.stuff({ ramp: ramp7('#1c2450', '#28407c', '#3866a4', '#5490c4', '#80b8dc', '#b4dcee', '#e4f6fa'), gain: 1.4, lift: 0.08 });
  const ax = norm(at3(f, z, up)), top = cross(ax, s);
  b.loft('body', rust, along([row(P(-6, 0, -4 * up), 1.4), row(P(-3, 0, -2 * up), 3.6), row(P(1.5, 0, 0), 4.6), row(P(5, 0, 3.4 * up + 0.8), 3.4), row(P(6.6, 0, 5 * up + 1), 2)], z, 7), { cap: [true, true] });
  const h = P(7.4, look * 1.1, 7 * up + 2.4), d = norm(at3(f, s, look * 1.1, z, -0.1));
  b.ball('head', rust, h, at3([0, 0, 0], d, 3.9 * k), at3([0, 0, 0], cross(z, d), 3.2 * k), at3([0, 0, 0], z, 3.2 * k), 4, 7);
  b.tri('crest', dark, at3(h, d, 1, z, 3.6), at3(h, d, -4.5, z, 5.2), at3(h, d, -4, z, 1.6));
  b.loft('beak', dark, along([row(at3(h, d, 3.2 * k), 1.5), row(at3(h, d, 7.4 * k, z, -0.6), 0.2)], z, 4), { cap: [true, true] });
  for (const e of [1, -1]) { b.ball(`eye${e}`, dark, at3(h, d, 2.2 * k, cross(z, d), e * 2.9 * k), [0.9, 0, 0], [0, 0.9, 0], [0, 0, 0.9], 2, 4); b.tri(`mst${e}`, dark, at3(h, d, 3.2 * k, cross(z, d), e * 2.2 * k), at3(h, d, 0.2 * k, cross(z, d), e * 3 * k, z, -1), at3(h, d, 1 * k, cross(z, d), e * 2.6 * k, z, -3.6)); }
  // (its tail, long and dark, white over it)
  const t0 = P(-5, 0, -3 * up), td = norm(at3(at3([0, 0, 0], ax, -1), z, wing === null ? -0.25 + bob * 0.8 : 0.1));
  b.quad('rump', pale, at3(t0, s, -2.2), at3(t0, s, 2.2), at3(t0, td, 4, s, 2.6), at3(t0, td, 4, s, -2.6), 0.05); b.quad('tail', dark, at3(t0, td, 3.6, s, -2.5), at3(t0, td, 3.6, s, 2.5), at3(t0, td, 14, s, 3.6), at3(t0, td, 14, s, -3.6));
  for (const e of [1, -1]) {
    if (wing === null) { const q = P(3, e * 4, 2.2 * up + 1.6), w = P(-7, e * 3.2, -3 * up); b.tri(`w${e}`, dark, q, at3(q, z, -4.6), w); b.tri(`wb${e}`, blue, at3(q, z, -0.4, f, -0.8), at3(q, z, -3.4, f, -1), at3(q, f, -6.4, z, -3.4)); b.tri(`ww${e}`, pale, at3(q, f, -5, z, -2), at3(q, f, -5.6, z, -4.6), at3(q, f, -10, z, -4.4)); }
    else {
      // (one wing: arm, hand, fingers; blue at the bend, white in the middle, dark ends)
      const g = (62 - 104 * wing) * D, o: V3 = at3([0, 0, 0], s, e * Math.cos(g), z, Math.sin(g)), r0 = P(3, e * 3, 1.6), r1 = P(-3, e * 3, 1), m0 = at3(r0, o, 9 * k, f, 2), m1 = at3(r1, o, 9 * k, f, -3), e0 = at3(m0, o, 10 * k, f, -4), e1 = at3(m1, o, 8 * k, f, -4);
      b.quad(`wa${e}`, blue, r0, m0, at3(m0, f, -3.4), at3(r0, f, -3.4)); b.quad(`wm${e}`, pale, at3(r0, f, -3.2), at3(m0, f, -3.2), m1, r1); b.quad(`wh${e}`, dark, m0, e0, e1, m1); b.tri(`wf${e}`, dark, e0, at3(e0, o, 4, f, -5), e1, -0.05);
    }
  }
  if (wing === null) for (const e of [1, -1]) b.loft(`leg${e}`, dark, along([row(P(0, e * 1.7, -3), 0.8), row([P(1, e * 1.7, 0)[0], P(1, e * 1.7, 0)[1], 0], 0.7)], f, 4), { cap: [true, true] });
  void top;
  return paintSolid(b, 'front', C, false);
}
