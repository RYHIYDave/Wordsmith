// WHAT IS LEFT OF THE QUARRY GOLEM: his own slabs, every one, let fall one after another on what lies there already (a map of heights), each where it comes
// to rest lowest. The top of his hump comes down last, whole, with its turf and the little pine on it. Nothing hangs: each rests on the floor or on another.
import { along, WORLD } from './dead_solid';
import { add, dot, hash, mul, norm, sub } from './mountain_solid';
import type { V3 } from './mountain_solid';
import { PIECES, SIZE, X } from './golem_right';
import { BED, goes, inFr } from './golem_right_stone';
import type { Go, Piece, Shape } from './golem_right_stone';

/** Which of his pieces fall as one. */
const HUMP = PIECES[0].rock;
const mid = (p: Piece): V3 => { const v = p.faces.flatMap((f) => f.v); return mul(v.reduce((a, b) => add(a, b)), 1 / v.length); };
const bundle = (p: Piece, i: number): string => {
  // (the masons' block lies as one; what hangs on a stone goes with it)
  if (p.m === X.dressed) return 'block';
  if (p.bone === 'jaw') return 'jaw';
  if (p.rock === 921) return mid(p)[1] > 25 ? 'left' : 'crown';
  if ((p.rock === HUMP && p.lay >= 6) || p.m === X.bark || p.m === X.needle) return 'crown';
  if (p.bone === 'head') return 'head';
  if (p.m === X.turf || p.m === X.iron) { const c = mid(p); return p.lay === -3 ? ['crown', 'crown', 'left', 'right', 'head'][p.seed] : p.m === X.iron || Math.abs(c[1]) < 17 ? 'crown' : c[1] > 0 ? 'left' : 'right'; }
  if (p.bone === 'chest' && p.rock === HUMP + 3 && p.lay >= 6) return 'left';
  if (p.bone === 'chest' && p.rock === HUMP + 4 && p.lay >= 5) return 'right';
  return `p${i}`;
};
const STEP = 1.5, HALF = 90;
const N = Math.ceil((2 * HALF) / STEP);
let DONE: Go[] | null = null;
/** How each piece has gone from where it stood to where it lies. */
export function lies(): Go[] {
  if (DONE) return DONE;
  const by = new Map<string, number[]>();
  PIECES.forEach((p, i) => { const k = bundle(p, i); by.set(k, [...(by.get(k) ?? []), i]); });
  const H = new Float32Array(N * N), out: Go[] = PIECES.map(() => WORLD);
  type Lot = { k: string; ids: number[]; c: V3; big: number; hard: number[] };
  const lots: Lot[] = [...by].map(([k, ids]) => { const hard = ids.filter((i) => PIECES[i].lay >= -1), v = (hard.length ? hard : ids).flatMap((i) => PIECES[i].faces.flatMap((f) => f.v)), lo = [0, 1, 2].map((a) => Math.min(...v.map((p) => p[a]))), hi = [0, 1, 2].map((a) => Math.max(...v.map((p) => p[a]))); return { k, ids, hard: hard.length ? hard : ids, c: [0, 1, 2].map((a) => (lo[a] + hi[a]) / 2) as unknown as V3, big: (hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2]) }; });
  const last = (k: string): number => (k === 'crown' ? 3 : k === 'head' ? 2 : k === 'left' || k === 'right' ? 1 : 0);
  lots.sort((a, b) => last(a.k) - last(b.k) || b.big - a.big);
  lots.forEach((L, n) => {
    const p0 = PIECES[L.ids[0]], cream = L.k === 'block';
    // (a slab comes to lie on its bed, or nearly; the squared block on its side, the head on its jaw's place, looking out)
    const t = L.k === 'crown' ? 0.17 : L.k === 'head' ? 0.3 : 0.24 * (hash(n, 3) - 0.3), ta = L.k === 'head' ? 0.4 : hash(n, 4) * 6.28, z: V3 = norm([Math.sin(t) * Math.cos(ta), Math.sin(t) * Math.sin(ta), Math.cos(t)]);
    const turn = L.k === 'crown' ? 0.2 : L.k === 'head' ? 0.35 : cream ? 0.5 : hash(n, 5) * 6.28, x: V3 = [Math.cos(turn), Math.sin(turn), 0];
    const from = cream ? { o: L.c, ...axes(p0) } : along(L.c, BED, [1, 0, 0]);
    // (the lower and upper side of it over each place of the floor, its middle at nothing)
    const g0 = goes(from, along([0, 0, 0], z, x)), pl = L.hard.map((i) => PIECES[i].faces.map((f) => { const nn = add(add(mul(g0.x, f.n[0]), g0.y, f.n[1]), g0.z, f.n[2]); return { n: nn, d: dot(nn, inFr(g0, f.v[0])) }; })), R = 42, foot: [number, number, number, number][] = [];
    for (let b = -R; b <= R; b += STEP) for (let a = -R; a <= R; a += STEP) {
      let lo = 1e9, hi = -1e9;
      for (const F of pl) { let l = -1e9, h = 1e9; for (const f of F) { const q = f.d - f.n[0] * a - f.n[1] * b; if (Math.abs(f.n[2]) < 1e-6) { if (q < 0) h = -1e9; } else if (f.n[2] > 0) h = Math.min(h, q / f.n[2]); else l = Math.max(l, q / f.n[2]); } if (l <= h) { lo = Math.min(lo, l); hi = Math.max(hi, h); } }
      if (hi > lo) foot.push([a, b, lo, hi]);
    }
    const low = Math.min(...foot.map((q) => q[2]));
    let best = { s: 1e9, x: 0, y: 0, z: 0 };
    const tries = L.k === 'crown' ? 9 : 90;
    for (let c = 0; c < tries; c++) {
      const a = hash(n, c, 6) * 6.283, r = L.k === 'crown' ? 1.5 * c / 3 : L.k === 'head' ? 30 + 7 * hash(n, c, 7) : 50 * Math.sqrt(hash(n, c, 7));
      let cx = Math.cos(a) * r * 1.05 - 2, cy = Math.sin(a) * r * 1.05;
      if (L.k === 'head') { const q = 0.35 + 0.5 * (hash(n, c, 8) - 0.5); cx = Math.cos(q) * r; cy = Math.sin(q) * r; }
      if (cream) { cx = 20 + 9 * hash(n, c, 7); cy = -34 - 5 * hash(n, c, 8); }
      let up = 0, m = 0;
      for (const [x1, y1, lo] of foot) { const i = Math.round((cx + x1 + HALF) / STEP), j = Math.round((cy + y1 + HALF) / STEP); if (i < 0 || j < 0 || i >= N || j >= N) { up = 1e6; break; } up = Math.max(up, H[j * N + i] - lo); }
      for (const [, , , hi] of foot) m = Math.max(m, hi + up);
      // (as low as it can, and not far out)
      const l = Math.hypot(cx, cy), s = m + 0.2 * l + 1.2 * Math.max(0, l - (L.big > 6000 ? 26 : 40));
      if (s < best.s) best = { s, x: cx, y: cy, z: Math.max(up - (L.k === 'crown' ? 12 : 2.6), Math.min(up, -low - 0.4)) };
    }
    for (const [x1, y1, , hi] of foot) { const i = Math.round((best.x + x1 + HALF) / STEP), j = Math.round((best.y + y1 + HALF) / STEP); H[j * N + i] = Math.max(H[j * N + i], hi + best.z); }
    const g = goes(from, along([best.x, best.y, best.z], z, x));
    for (const i of L.ids) out[i] = g;
  });
  return (DONE = out);
}
const axes = (p: Piece): { x: V3; y: V3; z: V3 } => { const f = [...p.faces].sort((a, b) => b.v.length - a.v.length), z = f[0].n, w = f.find((q) => Math.abs(dot(q.n, z)) < 0.2) ?? f[1], F = along([0, 0, 0], z, w.n); return { x: F.x, y: F.y, z: F.z }; };
export function heap(): Shape { const g = lies(); return { pieces: PIECES, go: (_, i) => g[i], at: () => WORLD, dots: [], shines: [], size: SIZE }; }
/** HIS LAYERS SLIDE OFF ONE ANOTHER: from how he stood (`from`, bone by bone) into the heap; `u` 0 to 1; the heap lies `off` from the floor's point under him.
 *  What bears the least goes first and furthest; the top of his hump rides down last on what is left under it. */
export function sliding(from: (p: Piece) => Go, u: number, off: V3 = [0, 0, 0]): Go[] {
  const to = lies();
  return PIECES.map((p, i) => {
    const k = bundle(p, i), n = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), late = k === 'crown' ? 0.12 : k === 'head' ? 0.1 : k === 'left' || k === 'right' ? 0.06 : 0.26 * hash(n, 71) * (p.bone.startsWith('hand') || p.bone.startsWith('fore') ? 0.3 : 1);
    const long = k === 'crown' ? 0.88 : 0.56 + 0.14 * hash(n, 72), t = Math.max(0, Math.min(1, (u - late) / long)), a = from(p), b = to[i];
    if (t <= 0) return a;
    const c = CENTRE.get(k)!, c0 = inFr(a, c), c1 = add(inFr(b, c), off), out = 1 - (1 - t) ** 2, down = k === 'crown' ? t * t * (3 - 2 * t) : t * t;
    // (a stone that has hit hops once)
    const hop = t > 0.86 && k !== 'crown' ? 1.6 * Math.sin(((t - 0.86) / 0.14) * Math.PI) : 0, o: V3 = [c0[0] + (c1[0] - c0[0]) * out, c0[1] + (c1[1] - c0[1]) * out, c0[2] + (c1[2] - c0[2]) * down + hop];
    const mix = (x: V3, y: V3): V3 => norm([0, 1, 2].map((q) => x[q] + (y[q] - x[q]) * out) as unknown as V3, y), F = along(o, mix(a.z, b.z), mix(a.x, b.x)), v = add(add(mul(F.x, c[0]), F.y, c[1]), F.z, c[2]);
    return { x: F.x, y: F.y, z: F.z, o: t >= 1 ? add(b.o, off) : sub(o, v) };
  });
}
/** (the middle of each lot that falls as one) */
const CENTRE = new Map<string, V3>();
{ const by = new Map<string, V3[]>(); PIECES.forEach((p, i) => { const k = bundle(p, i); by.set(k, [...(by.get(k) ?? []), mid(p)]); }); for (const [k, v] of by) CENTRE.set(k, mul(v.reduce((a, b) => add(a, b)), 1 / v.length)); }
