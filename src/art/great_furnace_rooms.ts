// THE ROOMS OF THE GREAT FURNACE, each with a character of its own (great_furnace.ts says which room is which): one comes in through cold ash and goes toward the
// heat. What stands in them stands ALONG THEIR WALLS, where nothing of the map's own is (doors, traps, chests, stairs, raised ground): each looks for its place itself.
import * as A from './solid/world';
import { box, capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import * as G from './great_furnace_kit';
import type { Frame } from './great_furnace_kit';
import * as X from './great_furnace_things';
import type { Mover, Room } from './great_furnace';

const { IRON, BRICK, SOOT, RUST, WOOD, ASH, BONE, COAL } = G, { put, part } = G;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** A room as it is furnished: F along its right far wall (u from its left corner), B along its left far wall; `heat` 0 (cold ash) to 1 (before his door). */
export type Where = {
  r: Room; F: Frame; B: Frame; W: number; H: number; heat: number; seed: number; movers: Mover[];
  /** Whether all of a box on the floor is free: floor, level, nothing of the map's there, nothing stood there yet, no door within reach. */
  free: (F: Frame, u0: number, w0: number, u1: number, w1: number) => boolean;
  /** It is taken: nobody walks there. */
  take: (F: Frame, u0: number, w0: number, u1: number, w1: number) => void;
  /** Taken for what lies flat or hangs high: nothing else is put there, but one walks on it. */
  keep: (F: Frame, u0: number, w0: number, u1: number, w1: number) => void;
  /** The room's ground (0 flags, 1 iron, 2 cinders) and how much ash is blown about in it. */
  floor: (kind: number, ash: number) => void;
};
/** The free stretches of a far wall, `deep` tiles out from it and at least `long`, its wall `high` or more; the longest first. */
function runs(q: Where, F: Frame, deep: number, long: number, high = 2.3): [number, number][] {
  const L = F === q.F ? q.W : q.H, out: [number, number][] = [], ok = (u: number): boolean => { const [x, y] = F.at(u + 0.5, -0.5); return A.wallHeight(Math.floor(x), Math.floor(y)) >= high && q.free(F, u, 0, u + 1, deep); };
  for (let u = 0; u < L; u++) { if (!ok(u)) continue; let e = u; while (e < L && ok(e)) e++; if (e - u >= long) out.push([u, e]); u = e; }
  return out.sort((a, b) => b[1] - b[0] - a[1] + a[0]);
}
/** The longest free stretch of its two far walls. */
function best(q: Where, deep: number, long: number, high = 2.3): { F: Frame; a: number; b: number } | null {
  let o: { F: Frame; a: number; b: number } | null = null;
  for (const F of [q.F, q.B]) { const r = runs(q, F, deep, long, high)[0]; if (r && (!o || r[1] - r[0] > o.b - o.a)) o = { F, a: r[0], b: r[1] }; }
  return o;
}
/** Places for something `ru` by `rw` in the room's corners and along its near walls, the corner nearest the eye last. */
function corners(q: Where, r: number): [number, number][] {
  const o: [number, number][] = [];
  for (const [u, w] of [[r, r], [q.W - r, r], [r, q.H - r], [q.W - r, q.H - r], [q.W / 2, q.H - r], [q.W - r, q.H / 2], [r, q.H / 2], [q.W / 2, r], [q.W * 0.3, r], [q.W * 0.7, r], [r, q.H * 0.3], [r, q.H * 0.7], [q.W * 0.25, q.H - r], [q.W * 0.75, q.H - r]]) if (q.free(q.F, u - r, w - r, u + r, w + r)) o.push([u, w]);
  return o;
}
/** A heap of coal in the first free place of `want` (by number), taken. */
function heap(q: Where, at: [number, number], r: number, high: number, heat: number, more: Parameters<typeof X.hill>[8] = {}): void {
  X.hill(q.F, at[0], at[1], r * 0.94, r * 0.9, high, heat, q.seed + Math.round(at[0] * 7 + at[1] * 3), more);
  q.take(q.F, at[0] - r * 0.8, at[1] - r * 0.8, at[0] + r * 0.8, at[1] + r * 0.8);
}
/** A SMALL MOUTH in a wall: an oven's door, its coals, its fan. `k` its light, 1 to 4. */
export function oven(F: Frame, c: number, k: number, far: number, seed: number, half = 0.98, heat = 1, leaves = 2.15): void {
  X.mouth(F, { c, half, z0: 0.34, z1: 0.86 }, { deep: 1.6, k, far, wide: 0.34, ring: 0.26, out: 0.3, leaves, heat, seed });
}

// --- the rooms ---
/** THE TUB YARD: rails along two walls, iron tubs heaped with glowing coals; one tipped over, its load across the floor; the mouth they are filled at. */
export function tubYard(q: Where): void {
  q.floor(1, 0.25);
  // (the mouth first: its light goes over half the yard)
  const m = best(q, 2.4, 5);
  if (m) { const c = m.F === q.F ? m.a + 2.6 : m.b - 2.6; X.plate(m.F, c, 2.1, 3.0, 0.2, [{ c, half: 1.2, z0: 0.34, z1: 0.9 }]); X.mouth(m.F, { c, half: 1.2, z0: 0.34, z1: 0.9 }, { deep: 1.9, k: 4, far: 13, wide: 0.42, ring: 0.28, out: 0.34, leaves: 2.15, seed: q.seed + 30 }); X.flue(m.F, c - 0.3, 0.45, 0.36, 2.8, 5.5); q.take(m.F, c - 2.3, 0, c + 2.3, 1.6); q.keep(m.F, c - 2.6, 0, c + 2.6, 6); }
  let tipped = false;
  for (const F of [q.F, q.B]) {
    const s = runs(q, F, 3.4, 5, 0)[0];
    if (!s) continue;
    const [a, b] = s, u0 = a + 0.5, n = mn(4, Math.floor((b - a - 0.8) / 2.5)), at = 1.5, k = F === q.F ? 0 : 5;
    X.rails(F, u0, b - 0.3, at);
    for (let i = 0; i < n; i++) { const c = u0 + 1.3 + i * 2.45 + (i > 1 ? 0.35 : 0); if (c > b - 1) break; X.tub(F, c, at, q.seed + i + k, [0.95, 0.75, 0.9, 0.6][(i + k) % 4], { load: 0.3 + 0.25 * h2(q.seed, i + k) }); q.take(F, c - 1, 0.7, c + 1, 2.3); }
    q.keep(F, a, 0, b, 2.6);
    // (the one that has gone over: off the rail, its load out into the room)
    for (const w of [2.7, 3.7, 5]) for (let c = b - 1.4; !tipped && c > a + 1.2; c -= 0.5) if (q.free(F, c - 1, w, c + 1, w + 3.6)) { X.tub(F, c, w + 0.7, q.seed + 9, 0.95, { tip: true }); q.take(F, c - 1.1, w, c + 1.1, w + 3.4); X.crumbs(F, c + 0.4, w + 4.3, 1.4, q.seed + 10, 0.12, 0.45); tipped = true; }
  }
  const C = corners(q, 1.9);
  if (C.length) heap(q, C[C.length > 2 ? 2 : 0], 1.8, 1.2, 0.8);
  if (C.length > 3) heap(q, C[3], 1.5, 0.8, 0.3, { ash: 0.7 });
  // (two more stand loaded by the near walls, ready to go)
  for (const [u, w] of corners(q, 1.3).slice(0, 2)) if (q.free(q.F, u - 1.3, w - 1.3, u + 1.3, w + 1.3)) { X.tub(q.F, u, w, q.seed + Math.round(u), 0.85, { along: u < 4 || u > q.W - 4 ? 'w' : 'u' }); q.take(q.F, u - 0.9, w - 0.9, u + 0.9, w + 0.9); }
}
/** THE ROW OF MOUTHS: three or four oven doors side by side in one wall, a flue up from each, their fans side by side on the floor. */
export function rowOfMouths(q: Where): void {
  q.floor(1, 0.2);
  const s = best(q, 2.4, 9);
  if (s) {
    const { F, a, b } = s, n = mx(2, mn(4, Math.floor((b - a) / 4.1))), step = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const c = a + step * (i + 0.5), k = [3, 4, 3, 3][i];
      X.plate(F, c, 1.75, 2.75, 0.2, [{ c, half: 0.98, z0: 0.34, z1: 0.86 }]);
      oven(F, c, k, 11.5 + (i % 2) * 1.5, q.seed + i, 0.98, i === n - 1 ? 0.8 : 1);
      X.flue(F, c + 0.25 - 0.5 * h2(q.seed, i, 4), 0.42, 0.33, 2.6, 5.5);
      X.heapAt(F, [c - 1.1, 0.3, c + 1.1, 1.7], { seed: q.seed + 20 + i, size: 0.7, ash: 0.2, high: (u, w) => { const t = Math.hypot((u - c) / 0.95, (w - 0.2) / 1.15); return t > 1 ? 0 : 0.42 * (1 - t ** 1.7); }, hot: (_u, w) => mx(0.15, 0.95 - w * 0.4) });
      q.take(F, c - 2, 0, c + 2, 1.7);
    }
    q.keep(F, a, 0, b, 4);
  }
  const C = corners(q, 1.8);
  if (C.length) heap(q, C[C.length > 2 ? 2 : 0], 1.7, 1.3, 0);
  if (C.length > 1) { const [u, w] = C[1]; if (q.free(q.F, u - 1.4, w - 1.4, u + 1.4, w + 1.4)) { X.tub(q.F, u, w, q.seed + 40, 0, { load: 0.3 }); q.take(q.F, u - 1, w - 0.8, u + 1, w + 0.8); } }
}
/** (till each has its own) */
export function plain(q: Where): void {
  q.floor(0, 0.4);
  const C = corners(q, 1.8);
  if (C.length) heap(q, C[0], 1.7, 1.2, 0.2 + 0.7 * q.heat);
  const s = best(q, 2.4, 4);
  if (s) { oven(s.F, (s.a + s.b) / 2, mn(4, 1 + Math.round(3 * q.heat)), 5 + 3 * q.heat, q.seed); q.take(s.F, (s.a + s.b) / 2 - 2, 0, (s.a + s.b) / 2 + 2, 1.7); }
}
void box; void capsule; void chain; void noise; void oct; void BRICK; void SOOT; void RUST; void WOOD; void ASH; void BONE; void COAL; void IRON; void put; void part;
type _F = F3;
