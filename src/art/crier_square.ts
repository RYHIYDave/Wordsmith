// HIS THINGS ROUND HIS SQUARE (floor 11, the Crier's new fight): what tells, with nobody in it, that somebody here has cried a city silent. Along the edges only; none of it
// hides a blow. Painted by the same hand as he (anew_solid.ts), as large as a tile is `TILE3`. Baked by tools/crier_square_bake.ts; stood by godot/scripts/act2/crier_square.gd.
//   frame   the oak frame the town's great bell hung in: empty, its rope cut
//   heap    the small bells he has taken out of the houses, each with a rag tied round its mouth
//   stand   the block he cries from: stone steps, a red cloth over it, and on the desk a roll with nothing written on it
//   board   a board with his bills: white, no word on them, a mouth sewn shut
//   bill    one of them, on a wall
//   bench, down   a bench for those who must listen; one kicked over
import { Solid7, along, ramp7 } from './anew_solid';
import { hash } from './kit';
import { TILE3 as T } from './new_mobs3';
import { great } from './crier_fight';
import { add, norm } from './skeleton';
import type { V3 } from './skeleton';

const OAK = ramp7('#140e20', '#241a2c', '#3a2a36', '#564044', '#786056', '#a0866e', '#ccb492');
const IRONS = ramp7('#0a0820', '#161230', '#26203e', '#3a3252', '#5a4e6c', '#8c7c90', '#ccc0c4');
const STONES = ramp7('#1a1830', '#2a2840', '#404058', '#5a5c74', '#7a7c90', '#9ea0ae', '#c8cad0');
const REDS = ramp7('#200a22', '#3c1230', '#5e1c38', '#80283e', '#a03c48', '#bc5c58', '#d88c78');
const LINEN = ramp7('#2c2a40', '#484660', '#6c6a80', '#918f9c', '#b4b2b4', '#d2cfc6', '#ece8d8');
const HEMP = ramp7('#1e1826', '#382c34', '#5a4840', '#7e684e', '#a48c66', '#c6b088', '#e4d4b0');
const SLATE = ramp7('#1a0c20', '#34162c', '#502238', '#6c3044', '#8a4452', '#a86262', '#c88c80');
const INKY = ramp7('#08060e', '#0c0a14', '#120e1c', '#181224', '#20182c', '#2a2036', '#382c44');
type M = Record<'oak' | 'iron' | 'stone' | 'red' | 'linen' | 'hemp' | 'ink' | 'slate', number>;
const stuffs = (b: Solid7): M => ({
  oak: b.stuff({ ramp: OAK, gain: 1.45, lift: 0.02, edge: true, paint: (u, v) => (hash(Math.floor(v * 7), Math.floor(u * 3), 5) > 0.8 ? -1 : 0) }), iron: b.stuff({ ramp: IRONS, gain: 1.5, lift: 0.02, bold: 1.3 }),
  stone: b.stuff({ ramp: STONES, gain: 1.35, edge: true }), red: b.stuff({ ramp: REDS, gain: 1.4, lift: 0.02 }), linen: b.stuff({ ramp: LINEN, gain: 1.3, lift: 0.1 }), hemp: b.stuff({ ramp: HEMP, gain: 1.4, bold: 1.4 }), ink: b.stuff({ ramp: INKY, bold: 1.5 }), slate: b.stuff({ ramp: SLATE, gain: 1.4, edge: true }),
});
const box = (b: Solid7, n: string, m: number, x: number, y: number, z: number, lx: number, ly: number, lz: number): void => b.block(n, m, [x, y, z + lz / 2], [lx / 2, 0, 0], [0, ly / 2, 0], [0, 0, lz / 2]);
const beam = (b: Solid7, n: string, m: number, a: V3, c: V3, r: number, ref: V3 = [1, 0, 0]): void => b.loft(n, m, along([{ p: a, x: r, y: r }, { p: c, x: r, y: r }], ref, 4, 45), { cap: [true, true] });
const rope = (b: Solid7, m: number, ps: readonly V3[], r = 1.7): void => b.loft('rope', m, along(ps.map((p) => ({ p, x: r, y: r })), [1, 0.2, 0], 5), { cap: [true, true] });

/** A bill: `at` its middle, `r` to its right, `u` up it, `o` out of the wall; `rag`: which corner hangs. */
function bill(b: Solid7, m: M, at: V3, r: V3, u: V3, o: V3, w: number, h: number, k: number): void {
  const p = (x: number, y: number, z = 0.5): V3 => add(add(at, [r[0] * x * w + u[0] * y * h, r[1] * x * w + u[1] * y * h, r[2] * x * w + u[2] * y * h]), [o[0] * z, o[1] * z, o[2] * z]);
  const c = [p(-0.5, 0.5), p(0.5, 0.5), p(0.5, -0.5), p(-0.5, -0.5)] as V3[];
  if (k % 2) c[2] = p(0.36, -0.32, 3.4); else c[3] = p(-0.4, -0.38, 2.6);
  b.quad(`bill${k}`, m.linen, c[0], c[1], c[2], c[3], 0, m.linen);
  // (a mouth, sewn shut: two black lips and three stitches over them)
  // (large and plain, to be read from across the square)
  for (const s of [1, -1]) b.quad(`lip${k}${s}`, m.ink, p(-0.4, 0.05, 4.4), p(-0.14, 0.05 + 0.11 * s, 4.4), p(0.14, 0.05 + 0.11 * s, 4.4), p(0.4, 0.05, 4.4), 0, m.ink);
  for (let i = 0; i < 3; i++) { const x = -0.22 + i * 0.22; b.quad(`stitch${k}${i}`, m.ink, p(x - 0.035, 0.27, 5.0), p(x + 0.035, 0.27, 5.0), p(x + 0.035, -0.17, 5.0), p(x - 0.035, -0.17, 5.0), 0, m.ink); }
}

export const SQUARE: Record<string, () => Solid7> = {
  frame: () => {
    const b = new Solid7(), m = stuffs(b), W = 1.45 * T, H = 3.1 * T;
    for (const s of [-1, 1]) {
      box(b, `sill${s}`, m.oak, 0, s * W, 0, 1.5 * T, 9, 8); box(b, `post${s}`, m.oak, 0, s * W, 8, 10, 10, H - 8);
      for (const q of [-1, 1]) beam(b, `brace${s}${q}`, m.oak, [q * 0.62 * T, s * W, 7], [q * 4, s * W, 1.5 * T], 3.6, [0, 1, 0]);
      beam(b, `knee${s}`, m.oak, [0, s * W, H - 0.95 * T], [0, s * (W - 0.8 * T), H + 2], 3.8);
      for (const z of [0.4 * T, 2.4 * T]) box(b, `band${s}${z}`, m.iron, 0, s * W, z, 12, 12, 5);
    }
    box(b, 'head', m.oak, 0, 0, H, 12, 2 * W + 34, 12);
    // (its own small roof of shingles: a bell-house, and nobody in it)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) {
      const y0 = (-W - 24) + j * (2 * W + 48) / 7, y1 = y0 + (2 * W + 48) / 7 - 0.6, u0 = i / 4, u1 = (i + 1.12) / 4, X = 0.78 * T, Z = H + 12, up = 0.62 * T, k = hash(i, j, 3 + s);
      if (k < 0.07) continue;
      b.quad(`tile${s}${i}${j}`, m.slate, [s * X * u0, y0, Z + up * (1 - u0) + 1], [s * X * u0, y1, Z + up * (1 - u0) + 1], [s * X * u1, y1, Z + up * (1 - u1) + 2.4], [s * X * u1, y0, Z + up * (1 - u1) + 2.4], (k - 0.5) * 0.22, m.slate);
    }
    for (const s of [-1, 1]) b.tri(`gable${s}`, m.oak, [0, s * (W + 10), H + 0.55 * T], [-0.6 * T, s * (W + 10), H + 10], [0.6 * T, s * (W + 10), H + 10], 0, m.oak);
    // (the two irons its crown hung in, empty; the wheel; the rope, cut)
    for (const s of [-1, 1]) { box(b, `iron${s}`, m.iron, 0, s * 9, H - 13, 6, 3, 13); box(b, `eye${s}`, m.iron, 0, s * 9, H - 16, 9, 4, 5); }
    b.loft('wheel', m.iron, [-2.5, 2.5].map((x) => Array.from({ length: 12 }, (_, i): V3 => [x + 9, 26 + Math.cos(i * Math.PI / 6) * 11, H - 5 + Math.sin(i * Math.PI / 6) * 11])), { cap: [true, true] });
    rope(b, m.hemp, [[10, 37, H - 4], [10, 37.5, H - 30], [11, 36, H - 58], [12, 38, H - 76]]);
    for (let i = 0; i < 4; i++) beam(b, `fray${i}`, m.hemp, [12, 38, H - 75], [12 + (i - 1.5) * 2, 38 + (i % 2 ? 3 : -2), H - 84], 0.8);
    // (and the rest of it, lying as it fell)
    const c = Array.from({ length: 22 }, (_, i): V3 => { const a = i * 0.62, r = 14 - i * 0.28; return [22 + Math.cos(a) * r, 34 + Math.sin(a) * r, 2 + i * 0.32]; });
    rope(b, m.hemp, [[34, 8, 1.8], [30, 20, 1.8], ...c], 2.0);
    return b;
  },
  heap: () => {
    const b = new Solid7(), m = stuffs(b);
    const L: readonly (readonly [number, number, number, number, number, number])[] = [[-8, -26, 0, 0.62, 0.25, -0.1], [-10, 24, 0, 0.7, -0.1, 0.12], [26, -4, 0, 0.5, 0.9, 0.5], [30, 34, 0, 0.4, 0.2, 0.9], [22, -40, 0, 0.36, 0.7, -0.8]];
    L.forEach(([x, y, z, k, tx, ty], i) => {
      const dn = norm([tx, ty, i % 3 === 2 ? -0.35 : -1] as V3), h = 56 * k, top: V3 = [x - dn[0] * h, y - dn[1] * h, z + 6 + Math.max(4, -dn[2] * h)];
      great(b, top, dn, [1, 0, 0], { k });
      // (its mouth stopped with a rag)
      const at = add(top, [dn[0] * h, dn[1] * h, dn[2] * h]), r = 27 * k;
      b.ball(`rag${i}`, i % 2 ? m.linen : m.red, at, [r * 0.86, 0, 0], [0, r * 0.86, 0], [0, 0, r * 0.62], 3, 7);
      rope(b, m.hemp, Array.from({ length: 9 }, (_, j): V3 => { const a = j * Math.PI / 4; return add(top, [dn[0] * h * 0.8 + Math.cos(a) * r * 0.9, dn[1] * h * 0.8 + Math.sin(a) * r * 0.9, dn[2] * h * 0.8]); }), 1.1);
    });
    return b;
  },
  stand: () => {
    const b = new Solid7(), m = stuffs(b);
    box(b, 'low', m.stone, 0, 0, 0, 1.7 * T, 2.3 * T, 9); box(b, 'mid', m.stone, -5, 0, 9, 1.3 * T, 1.9 * T, 9); box(b, 'top', m.stone, -10, 0, 18, 0.95 * T, 1.5 * T, 10);
    // (the cloth over it, in five falls)
    const X = -10 + 0.475 * T;
    for (let i = 0; i < 5; i++) { const y0 = (-0.5 + i * 0.2) * T, y1 = y0 + 0.2 * T, d = i % 2 ? 2.2 : 0.6, z = 7 - 3 * hash(i, 4, 1); b.quad(`fall${i}`, m.red, [X + 1, y0, 28.6], [X + 1, y1, 28.6], [X + 2 + d + 6, y1, z], [X + 8 - d, y0, z], i % 2 ? 0.12 : -0.1, m.red); }
    b.quad('cloth', m.red, [-10 - 0.4 * T, -0.5 * T, 28.8], [X + 1, -0.5 * T, 28.8], [X + 1, 0.5 * T, 28.8], [-10 - 0.4 * T, 0.5 * T, 28.8], 0, m.red);
    // (his desk, and the roll: white to its end)
    beam(b, 'leg', m.oak, [0, 0, 28], [0, 0, 60], 3.2); b.block('desk', m.oak, [2, 0, 63], [9, 0, 6], [0, 17, 0], [-1, 0, 1.6]);
    b.quad('roll', m.linen, [-6, -9, 61], [12, -9, 73], [12, 9, 73], [-6, 9, 61], 0.1, m.linen); b.quad('rollb', m.linen, [12, -9, 72], [15, -9, 40], [15, 9, 34], [12, 9, 72], 0, m.linen);
    b.quad('rollc', m.linen, [15, -9, 40], [26, -8, 30], [25, 9, 29], [15, 9, 34], -0.05, m.linen);
    return b;
  },
  board: () => {
    const b = new Solid7(), m = stuffs(b);
    for (const s of [-1, 1]) { box(b, `leg${s}`, m.oak, 0, s * 0.72 * T, 0, 6, 6, 1.95 * T); beam(b, `prop${s}`, m.oak, [-0.5 * T, s * 0.72 * T, 2], [-2, s * 0.72 * T, 1.3 * T], 2.4, [0, 1, 0]); }
    for (let i = 0; i < 4; i++) box(b, `plank${i}`, m.oak, 1.5, (i % 2 ? 1 : -1) * 1.5, 0.62 * T + i * 0.3 * T, 4, 1.62 * T, 0.28 * T);
    ([[-0.36, 1.22, 34, 40], [0.4, 1.16, 32, 42]] as const).forEach(([y, z, w, h], i) => bill(b, m, [4.4 + i * 0.7, y * T, z * T], norm([0, 1, 0.08 * (i - 1.5)] as V3), norm([0, -0.08 * (i - 1.5), 1] as V3), [1, 0, 0], w, h, i));
    return b;
  },
  bill: () => { const b = new Solid7(), m = stuffs(b); bill(b, m, [0.5, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0], 38, 46, 1); return b; },
  bench: () => { const b = new Solid7(), m = stuffs(b); for (const s of [-1, 1]) { box(b, `foot${s}`, m.oak, 0, s * 0.75 * T, 0, 13, 5, 15); } box(b, 'seat', m.oak, 0, 0, 15, 15, 2.0 * T, 4); return b; },
  down: () => { const b = new Solid7(), m = stuffs(b); b.block('seat', m.oak, [0, 0, 8], [1.9, 0, 0.5], [0, T, 0], [-1.5, 0, 7.6]); for (const s of [-1, 1]) b.block(`foot${s}`, m.oak, [9, s * 0.75 * T, 8], [7, 0, 1.6], [0, 2.5, 0], [-1.4, 0, 6.4]); return b; },
};
