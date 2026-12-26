// A TREE OF THE TROLLS' CITY AS THEIR CHIEFTAIN TEARS IT OUT (troll_city.ts: his hall in the jungle): a smooth pale trunk with a bend in it, fins of root at its foot, and a broad
// flat roof of leaves in four heaps, creepers hanging from it. It stands at the edge of the clearing, it is in his hands, flies, lies and breaks as one and the same tree: the pine's
// place in chief_anew_things.ts, told the same way (`pineInto`): its root ball about `base`, its crown along `d`, `L` long, `shed` how much of its leaves is gone.
import { Solid7, along, ramp7 } from './anew_solid';
import { row } from './chief_anew';
import type { Mats } from './chief_anew';
import { CK } from './f9_bosses_sculpt';
import { hash } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
/** `standing`: in the ground, no ball of earth to be seen; `snapped`: broken off over it. */
export type How = 'torn' | 'standing' | 'snapped';
const HEAPS: [along: number, side: number, turn: number, wide: number, thick: number, leaves: number][] = [[0.93, 3, 0.5, 33, 15, 190], [0.77, 27, 0.2, 23, 11, 106], [0.8, 26, 2.5, 24, 11, 106], [0.72, 23, 4.4, 21, 10, 88]];
export function treeInto(b: Solid7, _M: Mats | null, base: V3, d0: V3, L = 118, shed = 0, how: How = 'torn', seed = 0): void {
  const d = norm(d0), x0 = norm(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), y0 = cross(d, x0), sp = seed * 1.9, x = at3(mul(x0, Math.cos(sp)), y0, Math.sin(sp)), y = cross(d, x);
  const bend = (k: number): V3 => at3(at3(base, d, k), x, 5.5 * Math.sin((k / L) * 3.1) * (seed % 2 ? -1 : 1)), P = (a: number, r: number, k: number): V3 => at3(bend(k), x, Math.cos(a) * r, y, Math.sin(a) * r);
  const leaf = b.stuff({ ramp: ramp7('#10303c', '#19503e', '#2c6e38', '#478e38', '#72ae40', '#acce4e', '#e6e67c'), gain: 1.5, lift: 0.07 });
  const bark = b.stuff({ ramp: ramp7('#221a30', '#3c2e40', '#5e4a4a', '#84695a', '#a98c6e', '#cbb08a', '#ead8b2'), gain: 1.45, lift: 0.04, paint: (u, v) => (hash(Math.floor(u * 26), Math.floor(v * 3), 16) < 0.24 ? -1 : 0) });
  const vine = b.stuff({ ramp: ramp7('#0b1c30', '#143832', '#235632', '#3c7434', '#5e923a', '#8cb046', '#c0d066'), gain: 1.4 });
  const top = 0.86 * L;
  b.loft('ptrunk', bark, along([row(P(0, 0, -4), 7.6), row(P(0, 0, 7), 5.6), row(P(0, 0, L * 0.3), 4.2), row(P(0, 0, L * 0.6), 3.6), row(P(0, 0, top), 2.4)], x, 8), { cap: [true, true] });
  // (fins of root, thin and high, down its foot)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4 + seed, r = how === 'standing' ? 11.5 + 4 * hash(i, 3, 291 + seed) : 11, o = P(a, 3.4, 15 + 9 * hash(i, 1, 291)), e = P(a, r, how === 'standing' ? -1 : -5), i0 = P(a, 3, -5), t = mul(norm(cross(sub(e, o), d)), 1.3);
    if (how === 'snapped') continue;
    b.tri(`fin${i}`, bark, add(o, t), add(e, t), add(i0, t), 0.04); b.tri(`fin${i}`, bark, sub(o, t), sub(i0, t), sub(e, t), -0.04);
    b.loft(`toe${i}`, bark, along([row(o, 1.6), row(P(a, r * 0.6, 4.5), 1.7), row(e, how === 'standing' ? 1.0 : 1.6)], d, 5), { cap: [true, true] });
  }
  if (how === 'snapped') {
    const flesh = b.stuff({ ramp: ramp7('#5a2a3a', '#8a4a3c', '#b87848', '#dca860', '#f2cc84', '#fce4ac', '#fff6d8'), gain: 1.4, lift: 0.08 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * Math.PI, r = i % 3 ? 4.6 : 1.8, o = P(a, r, 1); b.loft(`psp${i}`, flesh, along([row(o, 2.1), row(P(a, r * 1.05, -4 - 9 * hash(i, 1, 197)), 0.25)], x, 4), { cap: [true, true] }); }
  } else if (how === 'torn') {
    // (its root ball: red earth, torn, a paving stone still held in it; roots out of it every way)
    const soil = b.stuff({ ramp: ramp7('#26161e', '#42242a', '#623830', '#865036', '#a86c44', '#c68e5c', '#e2b482'), gain: 1.5, paint: (u, v) => (hash(Math.floor(u * 9), Math.floor(v * 30), 81) > 0.76 ? 1 : 0) });
    const stone = b.stuff({ ramp: ramp7('#2a2c38', '#444a54', '#666e6e', '#8a907e', '#a8aa90', '#c4c4a6', '#e6e0ca'), gain: 1.4 });
    b.ball('pball', soil, P(0, 0, -5), mul(x, 14), mul(y, 13), mul(d, 9), 5, 9);
    b.block('pflag', stone, P(2.2, 12, -7), mul(norm(at3(x, y, 0.4)), 5), mul(norm(at3(y, d, 0.7)), 4), mul(d, 1.6));
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + hash(i, 1, 192), r = 16 + 12 * hash(i, 2, 192), o = P(a, 7, -6), m = P(a + 0.15, r * 0.72, -8 - 5 * hash(i, 3, 192)), e = P(a + 0.4 * (hash(i, 4, 192) - 0.5), r, -11 - 12 * hash(i, 5, 192));
      b.loft(`proot${i}`, bark, along([row(o, 2.5), row(m, 1.6), row(e, 0.3)], d, 5), { cap: [true, true] });
      if (i % 3 === 0) b.ball(`pclod${i}`, soil, m, mul(x, 3.6), mul(y, 3.2), mul(d, 3), 3, 6);
    }
  }
  // THE ROOF: each heap on a bough of its own, broad leaves laid over one another from its middle out, their points hanging over its edge
  HEAPS.forEach(([k, off, turn, wide, thick, n], h) => {
    const a0 = turn + 0.5 * (hash(h, 1, 293 + seed) - 0.5), c = P(a0, off, k * L), R = wide * (0.92 + 0.16 * hash(h, 2, 293 + seed));
    if (h) b.loft(`bough${h}`, bark, along([row(P(a0, 2, (k - 0.26) * L), 2.3), row(at3(at3(P(a0, off * 0.55, (k - 0.13) * L), d, -2), d, 0), 1.9), row(at3(c, d, -2), 1.2)], d, 5), { cap: [true, true] });
    b.ball(`heap${h}`, leaf, at3(c, d, -1), mul(x, R * 0.74), mul(y, R * 0.74), mul(d, thick * 0.7), 4, 9, -0.4);
    for (let i = 0; i < n; i++) {
      if (hash(i, h, 194) < shed) continue;
      const v = 1 - 1.72 * ((i + 0.5) / n), a = i * 2.39996 + h, s = Math.sqrt(Math.max(0, 1 - v * v)), o: V3 = norm(at3(mul(x, Math.cos(a) * s), y, Math.sin(a) * s, d, v * 0.8 + 0.25)), lump = 0.86 + 0.24 * hash(Math.floor(a % 6.283 * 1.2), Math.floor(v * 3), 295 + h);
      const p = at3(at3(at3(c, x, Math.cos(a) * s * R * 0.84 * lump), y, Math.sin(a) * s * R * 0.84 * lump), d, v * thick * lump), out = norm(at3(mul(x, Math.cos(a)), y, Math.sin(a)));
      const way = norm(at3(at3(mul(out, 1), d, -0.34 - 0.5 * hash(i, 3, 296)), cross(d, out), (hash(i, 4, 296) - 0.5) * 1.3)), side = norm(cross(way, o)), len = 9.5 + 5 * hash(i, 5, 296), w = 2.9 + 1.0 * hash(i, 6, 296), dk = (hash(i, 7, 296) - 0.55) * 0.34 - (v < -0.12 ? 0.14 : 0);
      const m = at3(p, way, len * 0.45, o, 1.5), tip = at3(p, way, len, o, -2.2), l = at3(m, side, w, o, -1), r = at3(m, side, -w, o, -1), at = `lf${h}${i % 6}`, face = norm(at3(o, d, 0.35));
      b.tri(at, leaf, p, l, tip, dk + 0.1, -1, [0, 0, 1, 0, 0, 1], norm(at3(face, side, 0.3))); b.tri(at, leaf, p, tip, r, dk - 0.12, -1, [0, 0, 1, 0, 0, 1], norm(at3(face, side, -0.3)));
      void m;
    }
  });
  // (creepers off its boughs, a leaf here and there)
  for (const [h, a, l] of [[1, 0.3, 0.5], [2, 2.9, 0.36], [3, 4.7, 0.42]]) {
    const o = P(HEAPS[h][2], HEAPS[h][1] * 0.8, HEAPS[h][0] * L - 6), e = P(a, 9, (HEAPS[h][0] - l) * L), m = at3(mul(add(o, e), 0.5), x, Math.cos(a) * 5, y, Math.sin(a) * 5);
    b.loft(`cr${h}`, vine, along([row(o, 1.1), row(m, 1.0), row(e, 0.5)], x, 4), { cap: [true, true] });
    for (let i = 0; i < 4; i++) { const p = at3(mul(add(m, i & 1 ? o : e), 0.5), d, (i - 1.5) * 4), w = norm(at3(mul(x, Math.cos(i * 2.2)), y, Math.sin(i * 2.2), d, -0.6)), s = norm(cross(w, d)); b.tri(`crl${h}${i}`, leaf, p, at3(p, w, 4, s, 2), at3(p, w, 7), 0.1); b.tri(`crl${h}${i}`, leaf, p, at3(p, w, 7), at3(p, w, 4, s, -2), -0.05); }
  }
}
const big = (b: Solid7): Solid7 => { for (const t of b.tris as unknown as { p: V3[] }[]) t.p = t.p.map((q) => mul(q, CK)); return b; };
/** It by itself: in the air or lying; standing at the clearing's edge (`seed`: which of them); broken off, and the stump that leaves. */
export function treeSolid(base: V3, d: V3, shed = 0, how: How = 'torn', seed = 0, L = 118): Solid7 { const b = new Solid7(); treeInto(b, null, base, d, L, shed, how, seed); return big(b); }
export function treeStump(): Solid7 {
  const b = new Solid7(), bark = b.stuff({ ramp: ramp7('#221a30', '#3c2e40', '#5e4a4a', '#84695a', '#a98c6e', '#cbb08a', '#ead8b2'), gain: 1.45, lift: 0.04 }), flesh = b.stuff({ ramp: ramp7('#5a2a3a', '#8a4a3c', '#b87848', '#dca860', '#f2cc84', '#fce4ac', '#fff6d8'), gain: 1.4, lift: 0.08 });
  b.loft('stump', bark, along([row([0, 0, 0], 9), row([0, 0, 4], 6.6), row([0, 0, 13], 5.8)], [1, 0, 0], 8), { cap: [true, true] });
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4, c = Math.cos(a), s = Math.sin(a); b.loft(`toe${i}`, bark, along([row([c * 4, s * 4, 12], 1.8), row([c * 10, s * 10, 5], 2.0), row([c * 18, s * 18, 0], 0.9)], [0, 0, 1], 5), { cap: [true, true] }); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i % 3 ? 4.4 : 1.6; b.loft(`sp${i}`, flesh, along([row([Math.cos(a) * r, Math.sin(a) * r, 11], 2.1), row([Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 15 + 11 * hash(i, 1, 198)], 0.25)], [1, 0, 0], 4), { cap: [true, true] }); }
  return big(b);
}
