// THE ROOMS OF THE GREAT FURNACE, each with a character of its own (great_furnace.ts says which room is which): one comes in through cold ash and goes toward the
// heat. What stands in them stands ALONG THEIR WALLS, where nothing of the map's own is (doors, traps, chests, stairs, raised ground): each looks for its place itself.
import * as A from './solid/world';
import { box, capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import * as G from './great_furnace_kit';
import type { Frame } from './great_furnace_kit';
import * as X from './great_furnace_things';
import type { Mover, Room } from './great_furnace';

const { S } = A;
const { IRON, BRICK, SOOT, RUST, WOOD, ASH, BONE, COAL } = G, { put, part, rivet } = G;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** A room as it is furnished: F along its right far wall (u from its left corner), B along its left far wall; `heat` 0 (cold ash) to 1 (before his door). */
export type Where = {
  r: Room; F: Frame; B: Frame; W: number; H: number; heat: number; seed: number; movers: Mover[];
  /** Whether all of a box on the floor is free: floor, level, nothing of the map's there, nothing stood there yet, no door within reach. */
  free: (F: Frame, u0: number, w0: number, u1: number, w1: number, high?: number) => boolean;
  /** It is taken: nobody walks there. */
  take: (F: Frame, u0: number, w0: number, u1: number, w1: number) => void;
  /** Taken for what lies flat or hangs high: nothing else is put there, but one walks on it. */
  keep: (F: Frame, u0: number, w0: number, u1: number, w1: number) => void;
  /** The room's ground (0 flags, 1 iron, 2 broad slabs) and how much ash is blown about in it. */
  floor: (kind: number, ash: number) => void;
};
/** The free stretches of a far wall, `deep` tiles out from it and at least `long`, its wall `high` or more; the longest first. */
function runs(q: Where, F: Frame, deep: number, long: number, high = 2.3, up = 0): [number, number][] {
  const L = F === q.F ? q.W : q.H, out: [number, number][] = [], ok = (u: number): boolean => { const [x, y] = F.at(u + 0.5, -0.5); return A.wallHeight(Math.floor(x), Math.floor(y)) >= high + up * A.RAISE && q.free(F, u, 0, u + 1, deep, up); };
  for (let u = 0; u < L; u++) { if (!ok(u)) continue; let e = u; while (e < L && ok(e)) e++; if (e - u >= long) out.push([u, e]); u = e; }
  return out.sort((a, b) => b[1] - b[0] - a[1] + a[0]);
}
/** The longest free stretch of its two far walls (on raised ground too: its frame then stands on that). */
function best(q: Where, deep: number, long: number, high = 2.3): { F: Frame; a: number; b: number } | null {
  let o: { F: Frame; a: number; b: number } | null = null;
  for (const up of [0, 1]) for (const F of [q.F, q.B]) { const r = runs(q, F, deep, long, high, up)[0]; if (r && (!o || r[1] - r[0] > o.b - o.a + up)) o = { F: up ? G.frame(F.face, F.p, F.c, A.RAISE) : F, a: r[0], b: r[1] }; }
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
/** HOT COALS THROUGHOUT: `n` more heaps that burn, `r` round where there is room for that and smaller where there is not, a few coals rolled off each into the room;
 *  their light goes as wide as they are hot. */
function hot(q: Where, n: number, r: number, high: number, heat: number, more: Parameters<typeof X.hill>[8] = {}): void {
  for (let i = 0; i < n; i++) for (const k of [1, 0.8, 0.62, 0.46]) {
    const R = mx(0.75, r * (1 - 0.16 * i) * k), C = corners(q, R), s = Math.round(R * 100) + i * 7;
    if (!C.length) continue;
    const [u, w] = C[Math.floor(h2(q.seed, i, 21) * mn(3, C.length))], t = mn(1, R / r + 0.15), a = u < q.W / 2 ? 1 : -1, b = w < q.H / 2 ? 1 : -1;
    heap(q, [u, w], R, high * t * (1 - 0.12 * i), heat * (1 - 0.08 * i), { ash: 0.12, rim: 0.7 + heat * 0.75 * t, ...more });
    if (R > 1.1) X.crumbs(q.F, u + a * R * 0.95, w + b * R * 0.95, R * 0.7, q.seed + s, 0.1, heat * 0.8);
    break;
  }
}
/** A trough of coals `len` long by any wall that has room for it (shorter where it has not). */
function bed(q: Where, len: number, heat: number, more: Parameters<typeof X.trough>[6] = {}, o: Parameters<typeof place>[3] = {}): boolean {
  for (let l = len; l >= 4; l -= 2) { const p = place(q, l, 1.6, o); if (p) { X.trough(p.F, 0.35, l - 0.35, 0.8, q.seed + 80 + l, heat, { r: 1.8, half: 0.62, ...more }); return true; } }
  return false;
}
/** An iron tub full of it by a wall. */
function loaded(q: Where, n: number, heat: number): void {
  for (let i = 0; i < n; i++) { const p = spot(q, 3, 2, 11 + i) ?? spot(q, 2, 2, 11 + i); if (!p) return; X.tub(q.F, p[0] + 1.2, p[1] + 1, q.seed + 90 + i, heat, { load: 0.35 + 0.2 * h2(q.seed, i, 5) }); q.take(q.F, p[0], p[1], p[0] + 2.4, p[1] + 2); }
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
  if (m) { const c = m.F === q.F ? m.a + 2.6 : m.b - 2.6; X.plate(m.F, c, 2.1, 3.0, 0.2, [{ c, half: 1.2, z0: 0.34, z1: 0.9 }]); X.mouth(m.F, { c, half: 1.2, z0: 0.34, z1: 0.9 }, { deep: 1.9, k: 4, far: m.F.lift ? 4 : 13, wide: 0.42, ring: 0.28, out: 0.34, leaves: 2.15, seed: q.seed + 30 }); X.flue(m.F, c - 0.3, 0.45, 0.36, 2.8, 5.5); q.take(m.F, c - 2.3, 0, c + 2.3, 1.6); q.keep(m.F, c - 2.6, 0, c + 2.6, 6); }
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
  if (C.length > 3) heap(q, C[3], 1.5, 0.9, 0.7, { ash: 0.4 });
  // (two more stand loaded by the near walls, ready to go)
  for (const [u, w] of corners(q, 1.3).slice(0, 2)) if (q.free(q.F, u - 1.3, w - 1.3, u + 1.3, w + 1.3)) { X.tub(q.F, u, w, q.seed + Math.round(u), 0.85, { along: u < 4 || u > q.W - 4 ? 'w' : 'u' }); q.take(q.F, u - 0.9, w - 0.9, u + 0.9, w + 0.9); }
  // (where a terrace has the walls: what tubs there is room for, off the rails)
  if (!tipped || C.length < 2) { loaded(q, 3, 0.95); hot(q, 2, 1.7, 1.2, 0.85); }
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
      oven(F, c, k, F.lift ? 4 : 11.5 + (i % 2) * 1.5, q.seed + i, 0.98, i === n - 1 ? 0.8 : 1);
      X.flue(F, c + 0.25 - 0.5 * h2(q.seed, i, 4), 0.42, 0.33, 2.6, 5.5);
      X.heapAt(F, [c - 1.1, 0.3, c + 1.1, 1.7], { seed: q.seed + 20 + i, size: 0.7, ash: 0.2, high: (u, w) => { const t = Math.hypot((u - c) / 0.95, (w - 0.2) / 1.15); return t > 1 ? 0 : 0.42 * (1 - t ** 1.7); }, hot: (_u, w) => mx(0.15, 0.95 - w * 0.4) });
      q.take(F, c - 2, 0, c + 2, 1.7);
    }
    q.keep(F, a, 0, b, 4);
  } else for (let i = 0; i < 4; i++) {
    // (no wall high enough: stoves of iron, as many as there is room for)
    const p = place(q, 4, 2, { near: false });
    if (p) X.stove(p.F, { k: i === 1 ? 4 : 3, far: p.F.lift ? 1.7 : 10 + (i % 2) * 1.5, seed: q.seed + i });
  }
  const C = corners(q, 1.8);
  hot(q, 2, 1.8, 1.3, 0.95);
  if (C.length > 1) { const [u, w] = C[1]; if (q.free(q.F, u - 1.4, w - 1.4, u + 1.4, w + 1.4)) { X.tub(q.F, u, w, q.seed + 40, 0.9, { load: 0.4 }); q.take(q.F, u - 1, w - 0.8, u + 1, w + 0.8); } }
}
/** The mouth of a room's wall in the best place there is for it, `at` how far along that (0 to 1); null: nowhere. */
function ovenIn(q: Where, k: number, far: number, more: { half?: number; heat?: number; at?: number; F?: Frame; flue?: boolean } = {}): { F: Frame; c: number } | null {
  const half = more.half ?? 0.98, need = Math.ceil(half * 2 + 2.4), s = more.F ? ((r) => (r ? { F: more.F!, a: r[0], b: r[1] } : null))(runs(q, more.F, 2.4, need)[0]) : best(q, 2.4, need);
  if (!s) {
    // (no wall for it: a stove that stands by itself)
    const p = place(q, 4, 2, { near: false });
    if (!p) return null;
    X.stove(p.F, { k, far: p.F.lift ? 1.7 : far, seed: q.seed + 61, heat: more.heat });
    return { F: p.F, c: 2 };
  }
  const c = s.a + need / 2 + (s.b - s.a - need) * (more.at ?? 0.5), A0 = { c, half, z0: 0.34, z1: 0.86 };
  X.plate(s.F, c, half + 0.8, 1.8 + half, 0.2, [A0]);
  oven(s.F, c, k, s.F.lift ? mn(far, 4) : far, q.seed + 60 + Math.round(c), half, more.heat ?? 1);
  if (more.flue !== false) X.flue(s.F, c - 0.2, 0.42, 0.32, 1.7 + half, 5.4);
  q.take(s.F, c - half - 1.1, 0, c + half + 1.1, 1.5); q.keep(s.F, c - half - 1.3, 0, c + half + 1.3, 4);
  return { F: s.F, c };
}
/** A free box `du` by `dw` in the room, looked for along its walls first, the far ones before the near; its lower corner in F's measure; null: none. */
function spot(q: Where, du: number, dw: number, nth = 0): [number, number] | null {
  const o: [number, number, number][] = [];
  for (let w = 0; w + dw <= q.H; w++) for (let u = 0; u + du <= q.W; u++) { const e = mn(u, w, q.W - u - du + 0.4, q.H - w - dw + 0.4); if (e < 1 && q.free(q.F, u, w, u + du, w + dw)) o.push([u, w, e + h2(q.seed + nth, u * 31 + w) * 0.6]); }
  o.sort((a, b) => a[2] - b[2]);
  return o.length ? [o[0][0], o[0][1]] : null;
}
/** Room for something `len` long and `deep` deep by any wall of the room, the far ones first (`high`: only where a far wall stands so high); its own frame: u from 0 to
 *  `len`, w from 0 (the wall's side) to `deep`. `wall`: a far wall is behind it. Taken at once, but for `keepTo` tiles before it, only kept. */
function place(q: Where, len: number, deep: number, o: { high?: number; near?: boolean; far?: boolean } = {}): { F: Frame; wall: number } | null {
  const mid = (n: number, L: number): number[] => { const m = Math.round((n - L) / 2), l: number[] = []; for (let i = 0; i <= n; i++) { if (m + i <= n - L && m + i >= 0) l.push(m + i); if (i && m - i >= 0 && m - i <= n - L) l.push(m - i); } return l; };
  if (o.far !== false) for (const up of [0, 1]) for (const F of h2(q.seed, len, 3) < 0.5 ? [q.F, q.B] : [q.B, q.F]) for (const u of mid(F === q.F ? q.W : q.H, len)) {
    if (!q.free(F, u, 0, u + len, deep, up)) continue;
    let w = 9;
    for (let i = 0; i < len; i++) { const [x, y] = F.at(u + i + 0.5, -0.5); w = mn(w, A.wallHeight(Math.floor(x), Math.floor(y))); }
    if (w < (o.high ?? 0)) continue;
    q.take(F, u, 0, u + len, deep);
    return { F: G.frame(F.face, F.p, F.c + u, up * A.RAISE), wall: w - up * A.RAISE };
  }
  if (o.near !== false && !o.high) for (const F of h2(q.seed, len, 4) < 0.5 ? [q.F, q.B] : [q.B, q.F]) for (const u of mid(F === q.F ? q.W : q.H, len)) {
    const D = (F === q.F ? q.H : q.W) - deep;
    if (!q.free(F, u, D, u + len, D + deep)) continue;
    q.take(F, u, D, u + len, D + deep);
    return { F: G.frame(F.face, F.p + D, F.c + u), wall: 0 };
  }
  return null;
}
/** The stuff of old iron and old cloth. */
const rough: F3 = (u, w, z) => (noise(u * 3 + 40, w * 3 + z * 2 + 40, 5) - 0.5) * 1.1;

/** THE ASH YARD, where one comes in: pale ash from wall to wall, hills of dead clinker, great footprints that go on into the next room; two heaps with their last
 *  embers, and far off the first red mouth. */
export function ashYard(q: Where): void {
  q.floor(0, 1.4);
  ovenIn(q, 2, 6.5, { half: 0.9, heat: 0.62, at: 0.8 });
  hot(q, 2, 2, 1.2, 0.5, { ash: 0.6, rim: 0.8 });
  corners(q, 2.1).slice(0, 3).forEach(([u, w], i) => slag(q, u, w, [2, 1.7, 1.5][i], [1.5, 1.1, 0.8][i], i));
  for (let i = 0; i < 3; i++) { const p = spot(q, 2, 2, i); if (p) { X.hill(q.F, p[0] + 1, p[1] + 1, 0.8, 0.7, 0.4, i === 1 ? 0.4 : 0, q.seed + i, { ash: 0.95, rim: 0.5 }); q.take(q.F, p[0], p[1], p[0] + 2, p[1] + 2); } }
}
/** A hill of what is raked out: burnt lumps under grey ash, dead. */
function slag(q: Where, u: number, w: number, r: number, high: number, n: number): void {
  X.hill(q.F, u, w, r, r * 0.92, high, 0, q.seed + 50 + n, { size: 1.3, ash: 0.98 });
  q.take(q.F, u - r * 0.8, w - r * 0.8, u + r * 0.8, w + r * 0.8);
}
/** THE COAL STORE: black hills of cold coal up to the walls, held apart by bulkheads of old planks; one of them smoulders from within. */
export function coalStore(q: Where): void {
  q.floor(2, 0.12);
  ovenIn(q, 2, 7, { heat: 0.72, at: 0.95 });
  let n = 0;
  for (const F of [q.F, q.B]) for (const [a, b] of runs(q, F, 3.2, 4, 0)) {
    const m = mx(1, Math.round((b - a) / 4.6)), step = (b - a) / m;
    for (let i = 0; i < m; i++) {
      const c = a + (i + 0.5) * step, r = mn(2.6, step * 0.52);
      X.hill(F, c, 1.35, r, 1.95, 1.5 + 0.9 * h2(q.seed, n), n % 3 === 1 ? 0.62 : 0, q.seed + n, { size: 1.05, ash: n % 3 === 1 ? 0.3 : 0.08, rim: 1.1 }); n++;
      q.take(F, c - r * 0.8, 0, c + r * 0.8, 2.6);
      // (a bulkhead: two posts, five planks, none quite level)
      if (i) { const e = a + i * step; put(F, (u, w, z) => { const k = Math.floor(z / 0.34), g = z - k * 0.34; return mn(mx(ab(u - e) - 0.05, w - 2.5 + 0.12 * h2(k, n, 3), 0.02 - w, z - 1.7, 0.02 - g), mx(ab(u - e) - 0.11, mn(ab(w - 0.4), ab(w - 2.3)) - 0.1, z - 1.95 + 0.15 * (w > 1 ? 1 : 0))); }, WOOD, [e - 0.13, 0, 0, e + 0.13, 2.6, 2], { stand: true, d: e + 1.4, v: rough }); q.take(F, e - 0.6, 0, e + 0.6, 2.5); }
    }
    q.keep(F, a, 0, b, 3.2);
  }
  const s = spot(q, 3, 3);
  if (s) { X.hill(q.F, s[0] + 1.5, s[1] + 1.5, 1.6, 1.4, 1.2, 0.66, q.seed + 30, { ash: 0.1 }); q.take(q.F, s[0], s[1], s[0] + 3, s[1] + 3); }
  for (const [i, [u, w]] of corners(q, 2.2).slice(0, 4).entries()) { X.hill(q.F, u, w, 2.1, 1.95, [1.9, 1.4, 1.6, 1.1][i], 0, q.seed + 40 + i, { size: 1.05, ash: 0.08 }); q.take(q.F, u - 1.7, w - 1.7, u + 1.7, w + 1.7); }
  hot(q, 1, 1.8, 1.2, 0.62);
  X.crumbs(q.F, q.W * 0.45, q.H * 0.5, 2.2, q.seed + 31, 0.05, 0.45);
}
/** THE TOOL ROOM: his shovels and rakes in a rack along the wall, each as tall as he is; a trough of black water that steams; a grindstone in its frame. */
export function toolRoom(q: Where): void {
  q.floor(0, 0.35);
  ovenIn(q, 3, 9, { heat: 0.85 });
  bed(q, 8, 0.8);
  for (let i = 0; i < 2; i++) {
    const p = place(q, 7, 1.0);
    if (!p) break;
    rack(p.F, p.wall > 2.6, q.seed + i, i === 0);
  }
  const t = spot(q, 5, 2);
  if (t) { water(q, t[0] + 0.4, t[0] + 4.6, t[1] + 1); q.take(q.F, t[0], t[1], t[0] + 5, t[1] + 2); }
  const g = spot(q, 3, 2, 3);
  if (g) {
    // (the grindstone: a wheel of stone as high as a man's chest, in a trestle, a crank to it)
    const cu = g[0] + 1.5, cw = g[1] + 1;
    put(q.F, (u, w, z) => { const a = u - cu, b = w - cw, r = Math.hypot(a, z - 0.95); return mn(mx(r - 0.78, ab(b) - 0.17), mx(r - 0.1, ab(b) - 0.55), mx(ab(ab(b) - 0.36) - 0.07, ab(ab(a) - (0.95 - z) * 0.55 - 0.08) - 0.08, z - 1.1), mx(ab(ab(b) - 0.36) - 0.09, ab(a) - 0.75, ab(z - 0.12) - 0.08), mx(ab(b - 0.6) - 0.05, ab(a - 0.16) - 0.2, ab(z - 0.95) - 0.05)) * 0.95; }, (u, w, z) => (Math.hypot(u - cu, z - 0.95) < 0.79 && ab(w - cw) < 0.18 ? ASH : ab(w - cw) > 0.5 ? IRON : WOOD), [cu - 1, cw - 0.7, 0, cu + 1, cw + 0.7, 1.75], { stand: true, d: cu + cw, v: rough });
    q.take(q.F, g[0], g[1], g[0] + 3, g[1] + 2);
  }
  hot(q, 2, 1.8, 1.2, 0.75);
}
/** The rack: a beam his tools lean on, seven tiles of it, on arms out of the wall or on posts of its own. */
function rack(F: Frame, wall: boolean, seed: number, rake: boolean): void {
  put(F, (u, w, z) => mn(mx(ab(u - 3.4) - 3.3, ab(z - 2.4) - 0.1, ab(w - 0.24) - 0.08), mx(mn(ab(u - 0.3), ab(u - 3.4), ab(u - 6.5)) - 0.09, wall ? mx(ab(z - 2.28) - 0.08, w - 0.34, -w) : mx(z - 2.6, ab(w - 0.2) - 0.09)), mx(mn(ab(u - 0.3), ab(u - 3.4), ab(u - 6.5)) - 0.07, ab(z - 1.9 - (wall ? w : ab(w - 0.2)) * 1.1) - 0.07, w - 0.4, wall ? -w : 1.6 - z)), (_u, _w, z) => (z > 2.29 && z < 2.51 ? WOOD : IRON), [0, 0, 0, 6.8, 0.5, 2.62], { stand: true, d: 3.4, v: rough });
  X.shovels(F, 2.7, seed, 4, rake);
}
/** A trough of iron with black water in it; godot lets it steam (`STEAM`). */
export const STEAM: number[][] = [];
function water(q: Where, a: number, b: number, at: number): void {
  const m = (a + b) / 2, h = (b - a) / 2;
  put(q.F, (u, w, z) => { const o = mx(ab(u - m) - h, ab(w - at) - 0.62 + (0.6 - z) * 0.12); return mn(mx(o, -mx(o + 0.09, 0.42 - z), z - 0.6), mx(ab(o + 0.02) - 0.06, ab(z - 0.58) - 0.05), mx(ab(ab(u - m) - h * 0.6) - 0.07, ab(w - at) - 0.68, z - 0.2)); }, IRON, [a - 0.1, at - 0.75, 0, b + 0.1, at + 0.75, 0.66], { stand: true, d: m + at, paint: (u, w, z, _a, _b, nz) => { const inside = nz > 0.9 && z < 0.45 && z > 0.38; S.m = IRON; S.v = inside ? -2.1 + (noise(u * 0.9 + w * 2 + 30, w * 5 + 30, 5) > 0.68 ? 2.6 : 0) : rough(u, w, z) + 0.1; } });
  for (const u of [a + h * 0.5, b - h * 0.5]) { const [x, y] = q.F.at(u, at); STEAM.push([x, y, 0.5]); }
}
/** THE CAGES: a long trough of coals along the wall, and over it, on a rail of iron out of the wall, the old prison's cages on their chains, empty, turning a little. */
export function cages(q: Where): void {
  q.floor(1, 0.2);
  ovenIn(q, 3, 11);
  for (const [i, len] of [11, 8, 8].entries()) {
    const p0 = place(q, len, 3), p1 = p0 ? null : place(q, len - 2, 3), p = p0 ? { ...p0, len } : p1 ? { ...p1, len: len - 2 } : null;
    if (!p) continue;
    const F = p.F, L = p.len, u0 = 0.4, u1 = L - 0.4, at = 1.6, high = 3.3;
    X.trough(F, u0, u1, at, q.seed + i, 0.95, { r: 1.7, half: 0.72, high: 0.42 });
    // (the rail they hang from: on iron posts, one at each end and one between)
    put(F, (u, w, z) => mn(mx(ab(z - high) - 0.1, ab(w - at) - 0.07, u0 - u, u - u1), mx(ab(ab(z - high) - 0.09) - 0.025, ab(w - at) - 0.13, u0 - u, u - u1)), IRON, [u0, at - 0.15, high - 0.15, u1, at + 0.15, high + 0.15], { stand: true, d: (u0 + u1) / 2 + at });
    for (const c of [u0 + 0.12, (u0 + u1) / 2, u1 - 0.12]) for (const e of [-1, 1]) put(F, (u, w, z) => { const t = z / high, a = w - at - e * (1.05 - 0.95 * t); return mn(mx(ab(u - c) - 0.08, ab(a) - 0.09, z - high), mx(ab(u - c) - 0.16, ab(w - at - e * 1.05) - 0.18, z - 0.1)) * 0.95; }, IRON, [c - 0.2, mn(at, at + e * 1.3), 0, c + 0.2, mx(at, at + e * 1.3), high], { stand: true, d: c + at + e * 0.8 });
    const n = Math.floor((u1 - u0) / 2.4);
    for (let k = 0; k < n; k++) cage(q, F, u0 + (k + 0.5) * ((u1 - u0) / n) + (k === (n - 1) / 2 ? 0.45 : 0), at, high, 0.92 + 0.3 * h2(q.seed, k + i * 5), k + i * 5, k % 3 === 1);
  }
  hot(q, 2, 1.8, 1.3, 0.85);
}
function cage(q: Where, F: Frame, u0: number, at: number, high: number, z0: number, i: number, wide: boolean): void {
  const K = wide ? 0.86 : 0.74, steps = [-0.1, -0.05, 0, 0.05, 0.1].map((sw) => [part(F, (u, w, za) => {
    const t = (za - z0) / (high - z0), a = (u - u0 - sw * (1 - t) * 1.6) / K, b = (w - at) / K, z = (za - z0) / K, r = Math.hypot(a, b), R = z > 1.15 ? 0.46 * Math.sqrt(mx(0, 1 - ((z - 1.15) / 0.5) ** 2)) : 0.46, an = ab((((Math.atan2(b, a) / 6.2832) * 10 + 100.5) % 1) - 0.5) * 0.628 * r, door = a > 0.2 && b > -0.1 && b < 0.34 && z < 1.05;
    return mn(door ? 9 : mx(ab(r - R) - 0.036, an - 0.036, -z, z - 1.64) * 0.8, mx(r - 0.5, ab(z - 0.05) - 0.05), mx(ab(r - 0.47) - 0.038, mn(ab(z - 0.6), ab(z - 1.12)) - 0.034), chain(a, b, z, [0, 0, 1.64], [0, 0, (high - z0) / K], 0.075)) * K;
  }, IRON, [u0 - 0.75, at - 0.6, z0, u0 + 0.75, at + 0.6, high], { stand: true, d: u0 + at + 0.4 })]);
  A.add({ ...steps[2][0], ghost: true });
  const [x, y] = F.at(u0, at);
  q.movers.push({ kind: 'sway', i: q.movers.length, x, y, steps });
}
/** THE CHUTES: iron slides out of the wall high up, a hill of coal under each; now and then a load comes down (godot: `CHUTES`). */
export const CHUTES: number[][][] = [];
export function chutes(q: Where): void {
  q.floor(2, 0.1);
  let n = 0;
  for (const F of [q.F, q.B]) for (const [a, b] of runs(q, F, 4, 5, 3)) {
    if (n > 2) break;
    const c = (a + b) / 2, [x0, y0] = F.at(c, -0.5), h = mn(4.6, A.wallHeight(Math.floor(x0), Math.floor(y0)) - 0.3), hot = 0.55 + 0.2 * n;
    X.chute(F, c + 1.3, h, c - 0.2, 1.6, 2.35);
    X.hill(F, c - 0.4, 1.9, 2.3, 2.1, 1.7, hot, q.seed + n, { ash: 0.15 });
    q.take(F, c - 2.2, 0, c + 1.6, 3.4); q.keep(F, a, 0, b, 4.5);
    CHUTES.push([[...F.at(c + 1.3, 0.1), h], [...F.at(c - 0.2, 1.6), 2.4], [...F.at(c - 0.3, 1.8), 1.6]]);
    n++;
  }
  ovenIn(q, 4, 11); ovenIn(q, 3, 10);
  const s = spot(q, 3, 2);
  if (s) { X.tub(q.F, s[0] + 1.5, s[1] + 1, q.seed + 20, 0.85, { load: 0.4 }); q.take(q.F, s[0], s[1], s[0] + 3, s[1] + 2); }
  hot(q, 2, 2.1, 1.6, 0.88);
  X.crumbs(q.F, q.W * 0.5, q.H * 0.45, 2.4, q.seed + 21, 0.05, 0.6);
}
/** THE LONG FIRE: a bed of coals the whole length of the room, a way of iron over it in the middle. */
export function longFire(q: Where, c: { alongX: boolean; row: number; open0: number; open1: number; bridge: number }): void {
  q.floor(1, 0.05);
  const F = c.alongX ? q.F : q.B, o = c.alongX ? q.r.x : q.r.y, w = c.row - (c.alongX ? q.r.y : q.r.x) + 1;
  X.trough(F, c.open0 - o, c.bridge - o, w, q.seed, 1, { r: 1.7, half: 1, high: 0.4 }); X.trough(F, c.bridge + 1 - o, c.open1 - o, w, q.seed + 50, 1, { r: 1.7, half: 1, high: 0.4 });
  put(F, (u, v, z) => { const g = u - (c.bridge - o); return mx(-g + 0.02, g - 0.98, ab(v - w) - 1.15, z - 0.06); }, IRON, [c.bridge - o, w - 1.2, 0, c.bridge - o + 1, w + 1.2, 0.07], { v: (u, v) => (ab(((v / 0.24 + 400.5) % 1) - 0.5) < 0.12 ? -0.9 : 0.5) + 0 * u });
  ovenIn(q, 4, 7, { half: 0.9 });
  hot(q, 1, 1.4, 0.9, 0.95);
}
/** THE BELLOWS' ROOM: a pair of them, one either side of a mouth, that heave by turns; every coal of the room answers. */
export function bellowsRoom(q: Where): void {
  q.floor(1, 0.1);
  const s = best(q, 3.2, 13) ?? best(q, 3.2, 8);
  if (s) {
    const { F, a, b } = s, c = (a + b) / 2, two = b - a >= 13;
    X.plate(F, c, 2.4, 3.3, 0.24, [{ c, half: 1.4, z0: 0.36, z1: 1.1 }]);
    X.mouth(F, { c, half: 1.4, z0: 0.36, z1: 1.1 }, { deep: 2, k: 4, far: F.lift ? 4.5 : 14, wide: 0.44, ring: 0.32, out: 0.42, leaves: 2.1, seed: q.seed });
    X.flue(F, c - 0.5, 0.5, 0.4, 3.1, 5.4); X.flue(F, c + 0.8, 0.42, 0.26, 3.0, 5.4, RUST);
    X.heapAt(F, [c - 1.6, 0.4, c + 1.6, 2.2], { seed: q.seed + 1, size: 0.85, ash: 0.1, high: (u, w) => { const t = Math.hypot((u - c) / 1.45, (w - 0.3) / 1.6); return t > 1 ? 0 : 0.6 * (1 - t ** 1.7); }, hot: (u, w) => mx(0.15, 1 - w * 0.3 - ab(u - c) * 0.1) });
    q.take(F, c - 2.6, 0, c + 2.6, 2);
    for (const e of two ? [-1, 1] : [1]) {
      const n = q.movers.filter((m) => m.kind === 'bellows').length, L = 3.7, u0 = c + e * 2.9, G2: Frame = e > 0 ? F : flip(F);
      const v0 = e > 0 ? u0 : -u0;
      X.bellowsFrame(G2, v0, L, 1.5);
      const [x, y] = F.at(u0 + e * L / 2, 1.5);
      q.movers.push({ kind: 'bellows', i: n, x, y, steps: Array.from({ length: 6 }, (_, k) => X.bellows(G2, v0, L, 1.5, (k / 5) * 0.72, 1.18)) });
      q.take(F, mn(u0, u0 + e * (L + 0.2)) - 0.2, 0, mx(u0, u0 + e * (L + 0.2)) + 0.2, 2.9);
    }
    q.keep(F, a, 0, b, 5);
  }
  ovenIn(q, 4, 12);
  const t = place(q, 9, 1.4, { far: false });
  if (t) X.trough(t.F, 0.3, 8.7, 0.7, q.seed + 70, 1, { r: 2.0, half: 0.6 });
  for (const [i, at] of corners(q, 1.9).slice(0, 3).entries()) heap(q, at, 1.8, 1.3, [0.95, 0.8, 0.9][i], { ash: 0.1 });
}
/** The same wall's measure told the other way along. */
const flip = (F: Frame): Frame => ({ face: F.face, p: F.p, c: F.c, lift: F.lift, T: (f) => F.T((u, w, z) => f(-u, w, z)), B: (u0, w0, z0, u1, w1, z1) => F.B(-u1, w0, z0, -u0, w1, z1), at: (u, w) => F.at(-u, w), of: (x, y) => { const [u, w] = F.of(x, y); return [-u, w]; } });

// --- the rooms off the way ---
/** THE CLINKER HEAP: what is raked out of the fires, grey slag in fused lumps; an iron tub with no wheels left. */
export function clinker(q: Where): void {
  q.floor(2, 0.3);
  ovenIn(q, 2, 6.5, { heat: 0.6 });
  corners(q, 2).slice(0, 4).forEach(([u, w], i) => { X.hill(q.F, u, w, 1.95, 1.8, [1.5, 1.1, 1.0, 1.2][i], [0, 0.6, 0, 0.45][i], q.seed + i, { size: 1.45, ash: i & 1 ? 0.55 : 0.98 }); q.take(q.F, u - 1.6, w - 1.6, u + 1.6, w + 1.6); });
  const s = spot(q, 3, 4);
  if (s) { X.tub(q.F, s[0] + 1.5, s[1] + 1, q.seed + 9, 0.75, { tip: true }); q.take(q.F, s[0], s[1], s[0] + 3, s[1] + 4); }
  hot(q, 1, 1.6, 1, 0.65, { size: 1.3 });
}
/** THE WATER TANK: a round tank of riveted iron on legs, taller than he is, a pipe out of the wall into it, the trough it fills. */
export function waterTank(q: Where): void {
  q.floor(0, 0.15);
  const s = spot(q, 4, 4);
  if (s) {
    const cu = s[0] + 2, cw = s[1] + 2;
    put(q.F, (u, w, z) => { const r = Math.hypot(u - cu, w - cw), an = Math.atan2(w - cw, u - cu); return mn(mx(r - 1.45, 0.75 - z, z - 3.0), mx(r - 1.45 + mx(0, z - 3.0) * 1.7, 2.98 - z, z - 3.7), mx(r - 1.53, mn(ab(z - 0.9), ab(z - 1.85), ab(z - 2.85)) - 0.08), mx(mx(ab(ab(u - cu) - 1.0), ab(ab(w - cw) - 1.0)) - 0.12, z - 1.0), mx(rivet(an * 1.45, z - 1.85, 0.3) - 0.045, r - 1.57)) * 0.95; }, (u, w, z) => (noise(Math.atan2(w - cw, u - cu) * 3 + 20, z * 0.4, 5) > 0.64 && z > 0.8 && z < 3 ? RUST : IRON), [cu - 1.6, cw - 1.6, 0, cu + 1.6, cw + 1.6, 3.75], { stand: true, d: cu + cw, v: rough });
    q.take(q.F, s[0] + 0.4, s[1] + 0.4, s[0] + 3.6, s[1] + 3.6);
  }
  const t = spot(q, 5, 2, 1);
  if (t) { water(q, t[0] + 0.4, t[0] + 4.6, t[1] + 1); q.take(q.F, t[0], t[1], t[0] + 5, t[1] + 2); }
  ovenIn(q, 3, 8.5);
  bed(q, 6, 0.8);
  hot(q, 1, 1.8, 1.2, 0.75); loaded(q, 1, 0.8);
}
/** THE CHIMNEY'S FOOT: brick, round, four men could not reach about it; iron hoops; a mouth beside it. */
export function chimneyFoot(q: Where): void {
  q.floor(0, 0.45);
  const s = spot(q, 5, 5);
  if (s) {
    const cu = s[0] + 2.5, cw = s[1] + 2.5, R = 2.05, top = s[0] < 1.5 || s[1] < 1.5 ? 5.2 : 2.5, at = (z: number): number => R * (z < 0.5 ? 1.16 : 1.04 - z * 0.03);
    put(q.F, (u, w, z) => { const r = Math.hypot(u - cu, w - cw); return mn(mx(r - at(z), z - top, -mx(r - R * 0.7, top - 1.3 - z)), mx(r - at(z) - 0.09, mn(ab(z - 1.3), ab(z - 2.4), ab(z - 3.9)) - 0.08, z - top)) * 0.93; }, (_u, _w, z) => (mn(ab(z - 1.3), ab(z - 2.4), ab(z - 3.9)) < 0.085 ? IRON : BRICK), [cu - 2.5, cw - 2.5, 0, cu + 2.5, cw + 2.5, top], { stand: true, d: cu + cw, v: (u, w, z) => { const h = 0.265, n = Math.floor(z / h), l = 0.6, a = (Math.atan2(w - cw, u - cu) + 7) * R / l + (n & 1) * 0.5, i = Math.floor(a), f = (a - i) * l; return (h2(i, n, q.seed) - 0.5) * 0.7 - (mn(f, l - f) < 0.03 || (z % h) < 0.03 ? 0.8 : 0) - (z > top - 0.3 ? 0.4 : 0) - (Math.hypot(u - cu, w - cw) < R * 0.72 ? 2.4 : 0); } });
    q.take(q.F, s[0] + 0.3, s[1] + 0.3, s[0] + 4.7, s[1] + 4.7);
  }
  ovenIn(q, 3, 8.5);
  hot(q, 3, 2, 1.4, 0.8);
}
/** WHERE TUBS ARE MENDED: wheels in stacks, an anvil on its block, a furnace door off its hinges against the wall, two tubs with nothing in them. */
export function mending(q: Where): void {
  q.floor(1, 0.2);
  const d = best(q, 1.6, 4);
  if (d) {
    const c = d.a + 2;
    // (the door: half an arch of plate, leant there)
    put(d.F, (u, w, z) => { const y = w - 0.55 + z * 0.22, a = ab(u - c); return mn(mx(a - 1.15, ab(y) - 0.06, z > 1.3 ? Math.hypot(a, z - 1.3) - 1.15 : -9, 0.02 - z), mx(a - 1.15, ab(y - 0.05) - 0.08, mn(ab(z - 0.5), ab(z - 1.4)) - 0.1, z > 1.3 ? Math.hypot(a, z - 1.3) - 1.1 : -9), mx(Math.hypot(ab(((u - c) / 0.3 + 40.5) % 1 - 0.5) * 0.3, mn(ab(z - 0.5), ab(z - 1.4))) - 0.045, ab(y - 0.05) - 0.12, a - 1.05)) * 0.9; }, IRON, [c - 1.25, 0, 0, c + 1.25, 0.8, 2.5], { v: rough });
    q.take(d.F, c - 1.4, 0, c + 1.4, 1);
  }
  ovenIn(q, 3, 9);
  const s = spot(q, 3, 2);
  if (s) {
    const cu = s[0] + 0.9, cw = s[1] + 1;
    put(q.F, (u, w, z) => { let o = 9; for (const [a, b, n] of [[0, 0, 4], [0.95, 0.15, 2], [1.75, -0.2, 3]]) { const r = Math.hypot(u - cu - a, w - cw - b), k = mn(n - 1, mx(0, Math.floor(z / 0.17))), h = z - k * 0.17; o = mn(o, mx(ab(r - 0.3) - 0.12, ab(h - 0.08) - 0.07), mx(r - 0.1, ab(h - 0.08) - 0.08)); } return o * 0.9; }, RUST, [cu - 0.5, cw - 0.8, 0, cu + 2.3, cw + 0.8, 0.75], { stand: true, d: cu + cw + 0.9, v: rough });
    q.take(q.F, s[0], s[1], s[0] + 3, s[1] + 2);
  }
  const a = spot(q, 2, 2, 2);
  if (a) {
    const cu = a[0] + 1, cw = a[1] + 1;
    put(q.F, (u, w, z) => { const x = u - cu, y = w - cw; return mn(mx(oct(x, y, 0.42), z - 0.5), mx(ab(x) - 0.2 + (z - 0.7) * 0.1, ab(y) - 0.15, ab(z - 0.62) - 0.14), mx(ab(x) - 0.42, ab(y) - 0.18, ab(z - 0.86) - 0.12), mx(ab(y) - 0.17 + mx(0, x - 0.36) * 0.35, ab(x - 0.58) - 0.24, ab(z - 0.9) - 0.08 + mx(0, x - 0.4) * 0.14)); }, (_u, _w, z) => (z < 0.5 ? WOOD : IRON), [cu - 0.6, cw - 0.6, 0, cu + 0.95, cw + 0.6, 1], { stand: true, d: cu + cw, v: rough });
    q.take(q.F, a[0], a[1], a[0] + 2, a[1] + 2);
  }
  for (let i = 0; i < 2; i++) { const p = spot(q, 3, 2, 5 + i); if (p) { X.tub(q.F, p[0] + 1.5, p[1] + 1, q.seed + 20 + i, 0, { load: -0.2 }); q.take(q.F, p[0], p[1], p[0] + 3, p[1] + 2); } }
  // (the smith's own fire, long enough for an axle)
  bed(q, 6, 0.95, { half: 0.75, high: 0.5 }); hot(q, 1, 1.7, 1.1, 0.8);
}
/** WHERE THE FIREMEN SLEPT: pallets of sacking in a row by a small stove, a pair of boots to each, a bench. */
export function sleepers(q: Where): void {
  q.floor(0, 0.5);
  ovenIn(q, 3, 7.5, { half: 0.8 });
  for (let i = 0; i < 5; i++) { const s = spot(q, 2, 3, 0); if (!s) break; pallet(q, s[0] + 1, s[1] + 1.5, 0.62, 1.15, i); q.take(q.F, s[0], s[1], s[0] + 2, s[1] + 3); }
  // (they kept warm by what was left in the tubs)
  loaded(q, 2, 0.75); hot(q, 1, 1.7, 1, 0.6, { ash: 0.35 });
}
function pallet(q: Where, cu: number, cw: number, ru: number, rw: number, n: number): void {
  const s = q.seed + n * 7, top = (u: number, w: number): number => 0.2 + 0.12 * noise(u * 2.4 + 40, w * 2.4 + 40, s) + (w - cw < -rw * 0.55 ? 0.14 : 0);
  put(q.F, (u, w, z) => mn(mx(ab(u - cu) - ru + 0.05 * noise(w * 4 + 40, 1, s), ab(w - cw) - rw + 0.06 * noise(u * 4 + 40, 2, s), z - top(u, w)) * 0.8, mx(ab(ab(u - cu - ru - 0.2) - 0.1) - 0.07, ab(w - cw - rw * 0.6) - 0.16, z - 0.3 + (w - cw - rw * 0.6 > 0.02 ? 0.16 : 0))), (u, w) => (u > cu + ru + 0.02 ? WOOD : w - cw < -rw * 0.55 ? ASH : WOOD), [cu - ru - 0.1, cw - rw - 0.1, 0, cu + ru + 0.45, cw + rw + 0.1, 0.5], { stand: true, d: cu + cw, v: (u, w) => (noise(u * 5 + w * 2 + 40, w * 1.5 + 40, s) - 0.5) * 1.3 + (u > cu + ru + 0.02 ? -0.6 : 0.9) });
}
/** HIS DEN, the small room the wing ends in: a bed of sacking for a giant, his spare shovels, a small stove with its door open. */
export function den(q: Where): void {
  q.floor(1, 0.3);
  ovenIn(q, 4, 8, { half: 0.95 });
  const s = spot(q, 3, 5) ?? spot(q, 5, 3);
  if (s) { const long = q.free(q.F, s[0], s[1], s[0] + 3, s[1] + 5); pallet(q, s[0] + (long ? 1.4 : 2.4), s[1] + (long ? 2.5 : 1.5), long ? 1.25 : 2.2, long ? 2.3 : 1.25, 3); q.take(q.F, s[0], s[1], s[0] + (long ? 3 : 5), s[1] + (long ? 5 : 3)); }
  const w = best(q, 1.2, 3, 0);
  if (w) { X.shovels(w.F, w.a + 1.5, q.seed + 2, 2, false); q.take(w.F, w.a, 0, w.a + 3.2, 1); }
  hot(q, 1, 1.5, 0.9, 0.85);
}
/** A small room with a chest: a stove in its wall, two heaps. */
export function stove(q: Where): void {
  q.floor(q.seed % 2, 0.35);
  ovenIn(q, 3, 6.5, { half: 0.8, flue: false }) ?? ovenIn(q, 3, 6, { half: 0.6, flue: false });
  hot(q, 2, 1.5, 1, 0.75);
}
/** THE ASH PIT: ash by the cartload, and a rake in it. */
export function ashPit(q: Where): void {
  q.floor(2, 1.2);
  ovenIn(q, 2, 7, { heat: 0.7 });
  hot(q, 2, 1.9, 1.2, 0.6, { ash: 0.5 });
  corners(q, 2.1).slice(0, 3).forEach(([u, w], i) => slag(q, u, w, [2, 1.8, 1.6][i], [1.5, 1.1, 1.3][i], i));
  const w = best(q, 1.2, 3, 2.4);
  if (w) { X.shovels(w.F, w.a + 1.2, q.seed, 1, true); q.take(w.F, w.a, 0, w.a + 3, 1); }
}
/** A cell of the way's: crumbs, a heap in its corner. */
export function cell(q: Where): void {
  q.floor(2, 0.4);
  hot(q, 1, 1.1, 0.7, 0.75);
}
void box; void capsule; void SOOT; void BONE; void COAL; void S;
/** Which room is which, by the name its map gives it (tools/great_furnace_maps.ts). */
export const ROOM: Record<string, (q: Where) => void> = { ash: ashYard, store: coalStore, tubs: tubYard, mouths: rowOfMouths, bellows: bellowsRoom, cages, chutes, tools: toolRoom, tank: waterTank, clinker, mending, sleepers, den };
