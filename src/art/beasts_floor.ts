// THE WALKING HERD (the jungle's second floor): nine beasts and the cliff he comes from, as ground to walk on. Nothing of the game imports
// this file: tools/godot_herd.ts bakes from it, godot/scripts/jungle/herd.gd shows it.
// ONE LIST SAYS WHAT A BACK IS (HERD, below): its outline (`lobes`), its ledges, what stands on it. The painter, the fence he walks inside
// and the map are all made from that list, so that what is seen is what can be walked on.
// A back's own measures, as beasts_body.ts: f along it to its head (left on the picture), l to its left (toward the eye), u up from the level
// he walks on; K tiles each. The way goes up the picture: from ledges toward the eye (l > 0) to ledges away from it (l < 0).
import { Scene, add, clamp, cross, dot, drop, fbm, frond, h3, hang, leaf, mix, mul, norm, ramp, render, rng, step, tuft, vn, plates, cell } from './beasts_ink';
import type { Ctx, Look, Picture, Prim, RGB, V3 } from './beasts_ink';
import { Frame, RAMPS, deadStuff, eyeStuff, fleshStuff, gumStuff, head, leafStuff, toothStuff } from './beasts_body';
import { MIST, SUNSET } from './beasts_herd';
import { tree as oldTree } from './beasts_walk';

export const YAW = 172, K = 0.78, FL = Frame.at([0, 0, 0], YAW, K);
/** How far two ledges lie over one another as they touch. */
export const OVER = 0.9;
/** [f, l, half its length, half its width] */
export type Lobe = readonly [number, number, number, number];
export interface Ledge { f: number; /** where it ends (its side by its sign) */ end: number; half: number; look: 'blade' | 'root' | 'trunk' }
/** [what, f, l, how much room it takes (0: none)] */
export type Thing = readonly [string, number, number, number];
export interface Beast {
  id: string; lobes: Lobe[]; near: Ledge[]; far: Ledge[]; seed: number; moss: number; slab: number;
  head: { f: number; u: number; k: number; apart?: boolean } | null; legs: number[]; things: Thing[]; pool?: Lobe;
}
const B = (f: number, end: number, half = 2.4, look: Ledge['look'] = 'blade'): Ledge => ({ f, end, half, look });
export const HERD: Beast[] = [
  // 0 THE CLIFF: a ledge of the forest's own rock; a fallen tree lies over to the first back
  { id: 'cliff', lobes: [[0, 2, 9, 4.6], [6, 5, 9, 5], [-7, 5, 8, 5]], near: [], far: [B(0, -9.4, 0.95, 'trunk')], seed: 5, moss: 0.05, slab: 1.5, head: null, legs: [],
    things: [['broad1', 7.4, 0.4, 0.5], ['fern1', -6.6, 0.2, 0.4], ['fern2', 4.0, -0.9, 0.4], ['broad2', -9.6, 3.2, 0.5], ['fern2', 11.6, 3.4, 0.4]] },
  // 1 A GROVE WITH A SPRING
  { id: 'spring', lobes: [[0, 0, 12.4, 5.6], [-5.5, 0.9, 7.2, 6.1]], near: [B(6.4, 8.0)], far: [B(-5, -8.0)], seed: 3, moss: 0.12, slab: 1, head: { f: 17.4, u: -4.4, k: 0.66 }, legs: [7.4, -1.2, -9.4], pool: [-0.4, 0.9, 3.0, 1.45],
    things: [['broad1', 3.6, -4.2, 0.5], ['broad2', 9.8, -3.4, 0.5], ['fern1', 0.3, -4.9, 0.4], ['broad1', -9.6, -3.9, 0.5], ['fern1', -12.0, -0.6, 0.4], ['fern2', 11.6, 1.7, 0.4], ['fern2', -8.0, 5.7, 0.4], ['stone1', 3.3, 1.4, 0.5]] },
  // 2 A BROKEN STAIR AND THREE PILLARS; the way forks
  { id: 'stair', lobes: [[0, 0, 13.4, 5.8], [5, -0.6, 7, 6.2]], near: [B(3, 8.2)], far: [B(8, -8.4), B(-9, -9.8)], seed: 11, moss: -0.08, slab: 1, head: { f: 18.2, u: -4.6, k: 0.66 }, legs: [8, -1.2, -10],
    things: [['pillar1', 4.4, -4.6, 0.6], ['pillar2', 1.4, -5.0, 0.6], ['pillar3', -1.6, -4.7, 0.6], ['stair', -4.6, -0.3, 1.5], ['fern2', 12.0, -1.6, 0.4], ['fern1', -12.4, -1.0, 0.4], ['fern2', -3.4, 5.4, 0.4], ['broad2', 12.0, 2.0, 0.5]] },
  // 3 THE THIN ONE, its ribs showing: long and narrow (short, and hard)
  { id: 'ribs', lobes: [[0, 0, 14, 3.6], [6, 0.2, 6, 4.0]], near: [B(-11, 6.2, 2.2)], far: [B(-5.6, -14.0, 1.1, 'root')], seed: 29, moss: -0.75, slab: 0.8, head: { f: 18, u: -4.8, k: 0.6 }, legs: [8.4, -0.6, -9],
    things: [['rib1', 9.0, -3.7, 0], ['rib2', 6.2, -3.9, 0], ['rib1', 3.4, -3.9, 0], ['rib2', 0.6, -3.7, 0], ['rib3', -7.6, -3.2, 0], ['rib1', -10.2, -2.7, 0], ['dead1', 11.8, -1.0, 0.4]] },
  // 4 THE VILLAGE that people once built up here (long, and rich)
  { id: 'village', lobes: [[0, 0, 13.4, 6.2], [-8, -0.6, 7.6, 6.4]], near: [B(10, 9.2)], far: [B(4.4, -8.6)], seed: 41, moss: -0.02, slab: 1.05, head: { f: 16.0, u: -5.4, k: 0.52 }, legs: [7.6, -1.6, -10],
    things: [['hut1', 1.6, -4.0, 1.5], ['awning1', 6.0, -4.2, 0.9], ['hut2', -11.4, -2.6, 1.4], ['awning2', -1.6, 3.6, 0.9], ['poles', 4.4, 0.0, 0.3], ['fire', -3.0, -0.4, 0.6], ['fern2', 11.4, -1.8, 0.4], ['totem', -8.4, 4.4, 0.5], ['fern2', -14.2, 1.6, 0.4]] },
  // 5 MUSHROOMS IN THE SHADE OF THE SHOULDER; the two ways meet
  { id: 'shroom', lobes: [[0, 0, 16.8, 5.8], [-6, 0.4, 9, 6.4]], near: [B(14.0, 7.6), B(-14.0, 8.6)], far: [B(2.4, -8.0)], seed: 53, moss: 0.0, slab: 1, head: { f: 22.4, u: -4.4, k: 0.92, apart: true }, legs: [10.5, -1, -12.4],
    things: [['cap1', 7.4, -4.0, 0.7], ['cap2', 9.6, -2.6, 0.5], ['cap1', -4.2, -4.3, 0.7], ['cap3', -1.4, -4.8, 0.4], ['cap2', -6.6, -4.6, 0.5], ['cap3', 5.4, -5.2, 0.4], ['cap2', -12.2, -2.2, 0.5], ['cap3', 3.6, 2.4, 0.4], ['cap3', -3.0, 3.4, 0.4], ['cap2', 1.4, 5.2, 0.5], ['cap3', -13.4, 1.6, 0.4]] },
  // 6 AN OLD WOUND, full of small lice; the way forks again
  { id: 'wound', lobes: [[0, 0, 13, 5.8], [4, 0.8, 7.6, 6.2]], near: [B(-4, 8.4)], far: [B(9, -8.4), B(-9, -9.8)], seed: 67, moss: -0.3, slab: 0.95, head: { f: 17.8, u: -4.4, k: 0.66 }, legs: [7.8, -1.2, -9.8],
    things: [['dead1', 5.4, -5.0, 0.4], ['dead2', -11.2, -2.4, 0.4], ['spear', 3.4, -2.9, 0.2], ['spear', -2.8, 3.0, 0.2], ['fern2', 12.2, 0.6, 0.4], ['dead2', -3.6, -5.2, 0.4]] },
  // 7 THE YOUNG ONE, low and restless (short, and hard)
  { id: 'young', lobes: [[0, 0, 8.6, 4.6]], near: [B(-6, 6.8, 2.0)], far: [B(-4.6, -12.6, 1.1, 'root')], seed: 71, moss: 0.3, slab: 0.7, head: { f: 11.6, u: -2.6, k: 0.56 }, legs: [5, -0.8, -6.2],
    things: [['fern2', 6.6, -2.6, 0.4], ['bloom', 3.6, -3.8, 0.3], ['bloom', -6.6, -2.4, 0.3], ['bloom', 5.6, 2.8, 0.3]] },
  // 8 THE NESTS (long, and rich)
  { id: 'nests', lobes: [[0, 0, 13, 6], [-6, -0.8, 8, 6.4]], near: [B(9.4, 9.2)], far: [B(6, -8.8)], seed: 83, moss: -0.1, slab: 1, head: { f: 15.8, u: -5.2, k: 0.54 }, legs: [7.6, -1.4, -9.8],
    things: [['nest1', 0.4, -3.4, 1.7], ['nest2', -10.6, -1.6, 1.5], ['nest2', 0.4, 3.6, 1.4], ['dead1', 9.4, -3.9, 0.4], ['broad2', -13.0, -3.0, 0.5], ['egg', -5.0, 1.2, 0.5], ['egg', 5.0, 0.6, 0.5], ['fern2', 11.6, -1.0, 0.4]] },
  // 9 THE BIGGEST: old trees, a road between standing stones to its neck; before it hangs the mouth
  { id: 'great', lobes: [[0, 0, 21, 7.6], [10, -0.4, 11, 7.8], [-9, 0.6, 10, 8.0]], near: [B(4.4, 9.6), B(-18.4, 9.6)], far: [], seed: 97, moss: -0.04, slab: 1.5, head: { f: 27.5, u: -6.4, k: 1.12 }, legs: [13, -1, -14.5],
    things: [['old1', -4.4, -6.4, 1.0], ['old2', 9.0, -6.8, 1.0], ['broad1', -15.6, -4.6, 0.5], ['menhir1', 11.0, -3.6, 0.6], ['menhir2', 14.6, -3.4, 0.6], ['menhir1', 18.0, -2.8, 0.6], ['menhir2', 18.2, 3.2, 0.6], ['menhir1', 4.6, -4.8, 0.6], ['fern1', 0.8, -6.6, 0.4], ['fern1', -19.6, -2.4, 0.4], ['broad2', -11.4, -6.4, 0.5], ['fern2', -4.4, 7.3, 0.4]] },
];
/** Who comes after whom: [from, which far ledge, to, which near ledge]. */
export const WAYS: readonly (readonly [number, number, number, number])[] = [[0, 0, 1, 0], [1, 0, 2, 0], [2, 0, 3, 0], [2, 1, 4, 0], [3, 0, 5, 0], [4, 0, 5, 1], [5, 0, 6, 0], [6, 0, 7, 0], [6, 1, 8, 0], [7, 0, 9, 0], [8, 0, 9, 1]];
/** THE HERD AS ALL OF THEM TOUCH: each one's middle in the first one's measures; and how far the two ways of a fork miss one another. */
export function laid(): { at: [number, number][]; miss: string[] } {
  const at: [number, number][] = [[0, 0]], miss: string[] = [];
  for (const [i, a, j, b] of WAYS) {
    const p = HERD[i].far[a], q = HERD[j].near[b], to: [number, number] = [at[i][0] + p.f - q.f, at[i][1] + p.end - q.end + OVER];
    if (!at[j]) at[j] = to; else if (Math.hypot(at[j][0] - to[0], at[j][1] - to[1]) > 1e-6) miss.push(`${HERD[i].id} > ${HERD[j].id}: f ${(to[0] - at[j][0]).toFixed(2)} l ${(to[1] - at[j][1]).toFixed(2)}`);
  }
  return { at, miss };
}
/** How far inside the outline a place is (1 its middle, 0 its edge, below 0 outside). */
export function inside(b: Beast, f: number, l: number): number {
  let v = -9;
  for (const [cf, cl, a, w] of b.lobes) v = Math.max(v, 1 - Math.hypot((f - cf) / a, (l - cl) / w));
  return v;
}
/** Where the outline runs at `f`, on the side `e`. */
export function edge(b: Beast, f: number, e: number): number {
  let v = 0;
  for (const [cf, cl, a, w] of b.lobes) { const q = 1 - ((f - cf) / a) ** 2; if (q > 0) v = Math.max(v, e * cl + w * Math.sqrt(q)); }
  return v * e;
}

// ---- THE STUFFS: large flat pieces with edges, a light side and a dark one, the colour turning as it darkens (gold, green, teal, indigo) -----
export const R = {
  moss: ramp('#0b0f2c #0e1d3e #10344a #15504a #2a6b45 #4d8543 #80a044 #b9b852 #e6d070 #fbeaa6'),
  leaf: ramp('#0a0e2a #0c1f40 #0e3a4c #155446 #2c6e42 #578a42 #8ba84a #c4bf5a #f0dc84'),
  hide: ramp('#0c0b22 #171734 #252644 #383a56 #525168 #716b74 #968a80 #bfae90 #e2cfa2 #f8ebc4'),
  earth: ramp('#150f28 #2a1c38 #452e42 #654548 #87604c #ab8156 #cda56a #e8c98a #f8e8b8'),
  stone: ramp('#0f0f2a #1e2140 #333856 #50566c #747880 #9c9a92 #c6bb9e #e6d6ae #faf0cc'),
  bone: ramp('#1c1430 #392a48 #5e4a5e #8a7474 #b5a08c #d8c7a4 #f0e4c0 #fffaea'),
  cloth: ramp('#1a0e2a #381a3c #5e2a48 #883f4a #b05f4c #d18a56 #eab974 #fae2a8'),
  wood: ramp('#130e26 #251a34 #3e2b3c #5c4144 #7e5c4c #a27e5a #c6a572 #e6cf98'),
  cap: ramp('#160c2c #2f1444 #532252 #80345a #ac4f5c #d07a62 #e8ab78 #f8d8a4 #fff2d4'),
  gill: ramp('#1c1836 #38304e #5c5064 #887a78 #b4a68c #dacca0 #f6ecc4'),
  flesh: ramp('#14081e #2a0c2c #481436 #6e2040 #963446 #ba5450 #d67e62 #ecac84 #fbdcb4'),
  water: ramp('#0a1434 #12284e #1e456a #346a86 #5f959c #9cbfae #d8dfc0 #fff8da'),
  pelt: ramp('#170f28 #2e1f38 #4e3642 #75564c #a07d5c #c8a672 #e8cd94 #faecc0'),
};
const L2: readonly [number, number] = [0.72, -0.42];
/** A cushion of moss, a slab, a cobble: pieces on the ground, each with its lit shoulder, its shaded one and a dark joint. Gives {d, id, k}. */
const pc = { d: 0, id: 0, k: 0 };
function piece(f: number, l: number, size: number, n: number, flat = 1.25): void {
  const x = f / size, y = (l * flat) / size, X = Math.floor(x), Y = Math.floor(y);
  let a = 9, b = 9, dx = 0, dy = 0, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const u = X + i + 0.12 + 0.76 * h3(X + i, Y + j, n), v = Y + j + 0.12 + 0.76 * h3(X + i, Y + j, n + 1), d = Math.hypot(u - x, v - y);
    if (d < a) { b = a; a = d; dx = x - u; dy = y - v; id = h3(X + i, Y + j, n + 2); } else if (d < b) b = d;
  }
  pc.d = b - a; pc.id = id; pc.k = dx * L2[0] + dy * L2[1];
}
export interface Paint { trod: (f: number, l: number) => number; sd: number; b: Beast }
function lawn(c: Ctx, f: number, l: number, P: Paint): void {
  // (thick cushions, two sizes; hollows between them; the light lies on the shoulder toward the sun)
  c.ramp = R.moss;
  const wob = 1.5 * (fbm(f * 0.7, l * 0.9, 4) - 0.5), w2 = 1.5 * (fbm(f * 0.7 + 9, l * 0.9, 8) - 0.5), fine = 0.22 * (vn(f * 7, l * 7, 6) - 0.5);
  piece(f + wob + fine, l + w2 + fine, mix(1.5, 3.0, step(0.35, 0.65, vn(f * 0.21, l * 0.3, P.b.seed))), P.b.seed); const big = pc.k, bd = pc.d, id = pc.id;
  piece(f - wob + fine, l + w2, 0.6, P.b.seed + 7); const sm = pc.k, sdn = pc.d;
  c.bump = 0.3 * big + 0.12 * sm + (id - 0.5) * 0.2 - 0.03;
  // (dark only under a cushion's shaded side, a lit lip on the other)
  if (bd < 0.14) c.bump += big < -0.12 ? -0.2 : big > 0.16 ? 0.08 : 0;
  if (sdn < 0.1 && sm < -0.1) c.bump -= 0.07;
  const n = vn(f * 11, l * 9, 3); if (n > 0.8) c.bump += 0.08; else if (n < 0.16) c.bump -= 0.06;
}
function ground(b: Beast): Paint {
  const wob = (f: number): number => 0.7 * Math.sin(f * 0.42 + b.seed);
  const way = (g: Ledge, f: number, l: number): number => {
    const e = Math.sign(g.end); if (l * e < -0.6) return 0;
    return 1.2 - Math.abs(f - g.f - 0.4 * Math.sin(l * 0.8 + b.seed)) / (0.95 + 0.1 * Math.abs(l));
  };
  const all = [...b.near, ...b.far], f0 = Math.min(...all.map((g) => g.f), -4), f1 = Math.max(...all.map((g) => g.f), b.id === 'great' ? 26 : 4);
  return { b, sd: b.seed * 7.3, trod: (f, l) => Math.max((1 - Math.abs(l - wob(f)) / (b.id === 'great' ? 2.0 : 0.95)) * (f > f0 - 1 && f < f1 + 1 ? 1 : 0), ...all.map((g) => way(g, f, l))) };
}
/** Hide where it falls away: great plates of slate one under another, each edge lit from the left, moss on the upper ones. */
function flank(c: Ctx, q: V3, b: Beast): void {
  const S = b.slab, w = fbm(q[0] / S, q[1] / S, q[2] / S);
  const grow = (c.nz - 0.36) * 1.3 + (fbm(q[0] * 0.5 + 40, q[1] * 0.5, q[2] * 0.7) - 0.5) * 1.9 + b.moss;
  plates((q[0] + w * 0.6) / (1.35 * S), (q[1] + w * 0.4) / (1.35 * S), (q[2] * 1.7 + 0.2 * q[0]) / (1.35 * S));
  if (grow > 0) { c.ramp = R.moss; c.bump = (cell.id - 0.5) * 0.12 + (vn(q[0] * 6, q[1] * 6, q[2] * 6) - 0.5) * 0.2 - (cell.d < 0.09 ? 0.16 : 0) - (grow < 0.06 ? 0.14 : 0); return; }
  c.ramp = R.hide;
  const crack = vn(q[0] * 0.9, q[1] * 0.9, q[2] * 1.4);
  c.bump = (cell.id - 0.5) * 0.3 + (vn(q[0] * 2.2, q[1] * 2.2, q[2] * 8) - 0.5) * 0.12;
  if (cell.d < 0.06 && crack > 0.42) c.bump -= 0.26; else if (cell.d < 0.15 && crack > 0.3) c.bump += 0.09;
}
const stoneStuff = { ramp: R.stone, paint: (c: Ctx): void => {
  if (c.nz * 0.5 + (fbm(c.x * 1.7 + 4, c.y * 1.7, c.z * 1.3) - 0.5) * 2.2 > 0.52) { c.ramp = R.moss; c.bump = (vn(c.x * 8, c.y * 8, c.z * 8) - 0.5) * 0.24; return; }
  c.bump = (vn(c.x * 3.4, c.y * 3.4, c.z * 5) - 0.5) * 0.16 + (vn(c.x * 15, c.y * 15, c.z * 15) > 0.82 ? -0.12 : 0);
} };
const plain = (r: readonly RGB[], grain: V3, amp: number) => ({ ramp: r, paint: (c: Ctx): void => { const v = vn(c.x * grain[0], c.y * grain[1], c.z * grain[2]); c.bump = (v - 0.5) * amp - (v < 0.2 ? amp * 0.4 : 0); } });
const WOUND: Lobe = [0.6, 0.2, 9.4, 1.7];

/** ONE BACK, without its legs; what stands on it stands apart, only its shade lies here. `HEAD`: the turning head's own pictures. */
export function floorBack(i: number, only?: 'head', turn = 0): { s: Scene; keep: (g: number) => boolean; look: Partial<Look> } {
  const b = HERD[i], s = new Scene(), fr = FL, k = K, r = rng(b.seed), sd = b.seed * 7.3, P = ground(b), cliff = b.id === 'cliff';
  s.sun = SUNSET;
  let up = fr, hdf = fr;
  const all = [...b.near, ...b.far];
  const hide = s.stuff({ ramp: R.hide, paint: (c) => {
    const q = fr.back([c.x, c.y, c.z]), top = c.nz > 0.8 && q[2] > -0.75 && (inside(b, q[0], q[1]) > -0.12 || all.some((g) => Math.abs(q[0] - g.f) < g.half + 0.4 && q[1] * Math.sign(g.end) > 0));
    if (!top) { flank(c, q, b); return; }
    const [f, l] = q;
    for (const g of all) if (g.look !== 'blade' && Math.abs(f - g.f) < g.half + 0.3 && l * Math.sign(g.end) > Math.abs(edge(b, g.f, Math.sign(g.end))) - 0.2) { c.ramp = R.hide; return; }
    if (b.pool) {
      const w = Math.hypot((f - b.pool[0]) / b.pool[2], (l - b.pool[1]) / b.pool[3]) + 0.45 * (fbm(f * 0.9, l * 1.1, sd) - 0.5);
      if (w < 0.8) { const v = vn(f * 0.8 + l * 0.6, l * 2.6, 3); c.ramp = R.water; c.k = 0.22; c.bump = w > 0.7 ? 0.04 : 0.16 + (v > 0.62 ? 0.42 : v > 0.5 ? 0.18 : 0) + (w < 0.25 ? 0.14 : 0); return; }
      if (w < 1.02) { piece(f, l, 0.75, 9); c.ramp = R.stone; c.bump = 0.3 * pc.k + (pc.id - 0.5) * 0.2 - (pc.d < 0.12 ? 0.3 : 0); return; }
    }
    if (b.id === 'wound') {
      // (torn hide, its edge curled and pale, old crust, raw flesh within in folds, holes where they live)
      const mid = WOUND[1] + 0.55 * Math.sin(f * 0.42 + 1), u = (f - WOUND[0]) / WOUND[2], y = l - mid, wide = WOUND[3] * Math.pow(Math.max(0, 1 - u * u), 0.7) * (0.8 + 0.5 * vn(f * 0.7, 3, 7)) + 0.35 * (vn(f * 2.6, l * 0.6, 9) - 0.5);
      const w = Math.abs(u) < 1 ? Math.abs(y) / Math.max(0.05, wide) : 9;
      if (w < 1) {
        // (sinews running along it, drawn tight; the deep dark down its middle; pale bands grown across where it began to heal)
        const line = vn(f * 0.55 + 0.4 * Math.sin(l * 2), l * 4.2, 8), band = Math.abs(((f + 0.5 * Math.sin(l * 1.7) + 40) / 3.1) % 1 - 0.5), y1 = y / Math.max(0.05, wide);
        c.ramp = R.flesh; c.wet = 0.55;
        c.bump = -0.3 + 0.3 * w + (line - 0.5) * 0.44 - (y1 < 0 ? 0.12 : -0.06); c.k = mix(0.3, 0.9, step(0.05, 0.75, w));
        if (band < 0.1 + 0.07 * w) { c.k = 0.95; c.bump = 0.06 + (0.1 - band) * 0.8 + (vn(f * 1.6, l * 5, 4) - 0.5) * 0.14; if (vn(f * 5, l * 5, 2) > 0.66) c.ramp = R.bone; }
        return;
      }
      if (w < 1.5 || (Math.abs(u) < 1.12 && Math.abs(y) < 0.3)) { c.ramp = w < 1.12 ? R.cap : R.hide; c.wet = 0; c.bump = (y > 0 ? 0.1 : -0.12) + (vn(f * 1.4, l * 3, 5) - 0.5) * 0.3 - (Math.abs(vn(f * 1.8 + l, l * 0.7, 3) - 0.5) < 0.05 ? 0.22 : 0); return; }
    }
    if (b.id === 'stair') {
      // (a paved court under the pillars, half its flags gone)
      const w = Math.max(Math.abs(f - 0.6) / 6.6, Math.abs(l + 2.4) / 2.5);
      if (w < 1) { const u = f / 1.05 + (Math.floor(l / 0.95) & 1) * 0.5, v = l / 0.95, X = Math.floor(u), Y = Math.floor(v), du = u - X, dv = v - Y, e = Math.min(du, 1 - du, dv, 1 - dv); if (h3(X, Y, 4) > 0.24 + 0.5 * w * w) { c.ramp = R.stone; c.bump = (h3(X, Y, 6) - 0.5) * 0.2 + (e < 0.07 ? -0.3 : e < 0.15 && (du > 0.8 || dv < 0.2) ? 0.12 : 0) + (vn(f * 4, l * 4, 2) > 0.74 ? -0.1 : 0); return; } }
    }
    if (c.prim && c.prim.tag === 77 && vn(f * 1.6, l * 1.1, 5) > 0.36) { c.ramp = R.bone; c.bump = -0.04 + (vn(f * 6, l * 3, 1) - 0.5) * 0.14; return; }
    const t = P.trod(f, l) + 0.75 * (fbm(f * 0.9 + sd, l * 1.1, 5) - 0.5), wild = fbm(f * 0.4 + sd, l * 0.7, 12);
    if (b.id === 'great' && t > 0.34 && f > 2) {
      // (a road of great worn stones to its neck)
      piece(f, l, 1.25, 31, 1.1); c.ramp = R.stone; c.bump = 0.1 + 0.26 * pc.k + (pc.id - 0.5) * 0.2 - (pc.d < 0.08 ? 0.34 : pc.d < 0.16 ? -0.08 : 0); if (pc.id > 0.9) lawn(c, f, l, P); return;
    }
    if (t > 0.36) {
      piece(f, l, 0.8, 17); c.ramp = b.id === 'ribs' ? R.pelt : R.earth;
      c.bump = 0.03 + 0.12 * pc.k + (pc.id - 0.5) * 0.09 - (t < 0.44 ? 0.13 : 0) + (vn(f * 7 + 9, l * 6, 4) > 0.83 ? 0.16 : 0) - (vn(f * 5, l * 5, 2) > 0.8 ? 0.12 : 0); return;
    }
    if (b.id === 'ribs') {
      // (thin hide drawn over the bones, worn through on the crowns of them; moss only in the hollows)
      if (c.prim && c.prim.tag === 77) { const worn = vn(f * 1.6, l * 1.1, 5); if (worn > 0.4) { c.ramp = R.bone; c.bump = -0.02 + (vn(f * 6, l * 3, 1) - 0.5) * 0.14 - (worn < 0.46 ? 0.2 : 0); return; } c.ramp = R.pelt; c.bump = 0.04; return; }
      if (wild > 0.52 && Math.abs(l) > 1.5) { lawn(c, f, l, P); return; }
      c.ramp = R.pelt; c.bump = -0.14 + (vn(f * 2.2, l * 6, 3) - 0.5) * 0.22; return;
    }
    if (b.id === 'nests' && wild > 0.5) { const v = vn(f * 9 + 4 * l, l * 5 - 3 * f, 3); c.ramp = R.pelt; c.bump = (v - 0.5) * 0.3 - 0.12; return; }
    if (wild > (b.moss > 0.2 ? 0.8 : 0.63 + b.moss * 0.4)) { piece(f, l, 1.3, 23); c.ramp = R.hide; c.bump = 0.26 * pc.k + (pc.id - 0.5) * 0.26 - (pc.d < 0.07 && (pc.k < 0 || pc.id > 0.6) ? 0.26 : 0); return; }
    lawn(c, f, l, P);
    c.bump += (wild - 0.42) * -0.5;
    if (b.id === 'shroom') c.bump -= 0.1;
  } });
  const m = { hide, gum: s.stuff({ ...gumStuff(fr), paint: (c) => gumStuff(up).paint(c) }), flesh: s.stuff(fleshStuff(fr)), tooth: s.stuff(toothStuff), eye: s.stuff({ ...eyeStuff(fr), paint: (c) => { eyeStuff(up, only === 'head' ? -0.42 * turn : 0).paint(c); if (only === 'head') c.glow = Math.max(c.glow, c.k > 0.5 ? c.glow + 0.16 * turn : 0); } }) };
  const body = s.group({ disp: (x, y, z) => { const q = fr.back([x, y, z]), flat = step(-0.9, -0.25, q[2]); return ((fbm(q[0] * 0.5 + sd, q[1] * 0.5, q[2] * 0.5) - 0.5) * mix(1.5, 0.1, flat) + 0.15 * Math.sin(q[2] * 2.9 + 3 * vn(q[0] * 0.5 + sd, q[1] * 0.5, 1)) * step(-1.2, -2.4, q[2])) * k; } });
  const O = (bl: number, mat = hide, g = body) => ({ mat, g, blend: bl * k });
  const E = (f: number, l: number, u: number, x: number, y: number, z: number, bl: number): void => { s.ell(fr.to(f, l, u), fr.way(x, 0, 0), fr.way(0, y, 0), fr.way(0, 0, z), O(bl)); };
  const lf = s.stuff({ ramp: R.leaf, paint: leafStuff.paint }), moss = s.stuff({ ramp: R.moss }), dead = s.stuff(deadStuff), st = s.stuff(stoneStuff), bark = s.stuff({ ramp: R.wood, paint: (c) => {
    // (bark in long ropes along it, deep dark between them, worn pale where it is trodden; moss in the lee)
    const q = fr.back([c.x, c.y, c.z]), rope = Math.abs(((q[0] + 0.35 * fbm(q[0] * 0.8, q[1] * 0.35, 3) + 0.7 * q[2]) * 2.3 + 40) % 1 - 0.5) * 2, v = vn(q[0] * 4, q[1] * 0.45, q[2] * 4), trodden = c.nz > 0.86 ? 1 : 0;
    c.bump = (rope < 0.2 ? -0.24 : rope > 0.7 ? 0.1 : 0) * (trodden ? 0.6 : 1) + (v - 0.5) * 0.3 - 0.1 + 0.06 * trodden - (vn(q[0] * 1.2, q[1] * 2.4, 5) > 0.84 ? 0.16 : 0);
    if (c.nz > 0.2 && fbm(q[0] * 0.9, q[1] * 0.6, 6) - 0.1 * trodden > 0.5) { c.ramp = R.moss; c.bump = (vn(q[0] * 6, q[1] * 6, 1) - 0.5) * 0.3 - 0.04; }
  } }), bone = s.stuff(plain(R.bone, [4, 4, 4], 0.2)), stick = s.stuff(plain(R.pelt, [9, 9, 9], 0.3));
  let parts: ReturnType<typeof head>['parts'] | null = null;
  const neck = (h0: NonNullable<Beast['head']>, yaw: number): void => {
    // (turned: `yaw` 0 to 1, the head lifted and brought round, its lid drawn up, its eye rolled back to him)
    const h = { ...h0, u: h0.u + 2.6 * yaw, f: h0.f - 1.2 * yaw };
    const hl = b.lobes[0][2], z = h.k / 0.66, tip = hl - 2;
    s.rod(fr.p([tip, 0, -2.9]), fr.p([h.f - 0.9 * z, 0, h.u + 0.7]), 3.3 * Math.min(1.5, z) * k, 2.9 * z * k, O(2.2));
    for (let j = 0; j < 4; j++) E(mix(tip + 2, h.f, j / 3.4), 0.3 * Math.sin(j * 2), mix(-0.2, h.u + 3.9 * z, j / 3), 0.9 * z, 0.8 * z, 0.8 * z, 0.5);
    hdf = Frame.at(fr.to(h.f, 0, h.u), YAW - 30 * yaw, k * h.k);
    const H = head(s, hdf, 1.2, only === 'head' ? mix(0.55, -0.35, yaw) : b.id === 'wound' ? 0.85 : b.id === 'great' ? 0.1 : 0.25, m, false); up = H.up; parts = H.parts;
    // THREE SKULLS OF ONE FAMILY: the broad one, as beasts_body.ts has it; a LONG one, its snout drawn out, a keel down the middle of it and a stump
    // of horn on its nose; and a HIGH one, domed in front, heavy in the cheek, a frill of slates standing up behind.
    const sk = { mat: m.hide, blend: 0.9 * hdf.k }, G = H.parts.up, V = (F: Frame, g: number, c: V3, x: number, y: number, z0: number, bl = 0.9): void => { s.ell(F.p(c), F.way(x, 0, 0), F.way(0, y, 0), F.way(0, 0, z0), { ...sk, g, blend: bl * hdf.k }); };
    if (['stair', 'ribs', 'nests'].includes(b.id)) {
      V(up, G, [10.6, 0, 3.0], 4.6, 3.9, 1.7, 1.6); V(hdf, H.parts.low, [14.6, 0, -1.7], 4.0, 4.4, 1.7, 1.4);
      for (let j = 0; j < 6; j++) V(up, G, [-2.4 + j * 2.2, 0, 6.9 - 0.42 * j], 1.5, 0.75, 1.15 - 0.08 * j, 0.5);
      s.rod(up.p([12.2, 0, 4.0]), up.p([13.6, 0, 7.4]), 1.0 * hdf.k, 0.28 * hdf.k, { mat: bone, g: G, blend: 0.4 * hdf.k });
    } else if (['village', 'young'].includes(b.id)) {
      V(up, G, [-0.6, 0, 6.0], 5.0, 4.9, 3.2, 1.8); V(up, G, [3.6, 0, 5.6], 2.6, 3.4, 1.7, 1.4);
      for (const e of [-1, 1]) V(up, G, [-1.6, e * 6.2, 1.6], 3.4, 1.7, 2.9, 1.2);
      for (let j = -3; j <= 3; j++) V(up, G, [-5.6 - 0.25 * Math.abs(j), j * 2.0, 8.4 - 0.55 * j * j], 0.85, 1.25, 2.5 - 0.16 * Math.abs(j), 0.35);
    }
    // (horns: long and branched on the one that carries nests, broken stumps on the one with the pillars, a crown of them on the greatest)
    const horn = (e: number, pts: V3[], ra: number): void => { const g = H.parts.up; for (let j = 0; j + 1 < pts.length; j++) s.rod(up.p([pts[j][0], e * pts[j][1], pts[j][2]]), up.p([pts[j + 1][0], e * pts[j + 1][1], pts[j + 1][2]]), ra * (1 - j / pts.length) * hdf.k, ra * (1 - (j + 1) / pts.length) * hdf.k, { mat: b.id === 'great' ? bark : bone, g, blend: 0.2 * hdf.k }); };
    for (const e of [-1, 1]) {
      if (b.id === 'nests') { horn(e, e < 0 ? [[-1.5, 3, 6], [-4, 5.5, 8.6], [-5.5, 7.8, 12], [-4.5, 8.8, 15.5]] : [[-1.5, 3, 6], [-2.6, 5.5, 8.2], [-1.2, 7.4, 9.6], [1.4, 8.2, 10.4]], 1.0); if (e < 0) { horn(e, [[-4.4, 6.1, 9.6], [-1.5, 7.6, 12], [0.4, 8, 14.6]], 0.6); horn(e, [[-5.3, 7.6, 11.6], [-8.4, 8.2, 13.6]], 0.5); } }
      if (b.id === 'stair') horn(e, [[-1.6, 3, 6], [-3.6, 4.8, 8.2], [-4.4, 5.6, 9.6], [-4.6, 5.8, 10]], 1.1);
      // (the near one broken off long ago: nothing hangs over the road he walks)
      if (b.id === 'great') horn(e, e < 0 ? [[0, 2.8, 5.6], [-2.6, 4.8, 9], [-6.4, 7.6, 11.6], [-10.6, 9.6, 12.4], [-14, 9.8, 11], [-15.6, 9.2, 8.8]] : [[0, 2.8, 5.6], [-1.6, 4.2, 7.8], [-2.8, 5.0, 9.2], [-3.1, 5.1, 9.6]], 1.35);
      if (b.id === 'village') horn(e, [[-2, 4, 5.8], [-3, 7, 6.6], [-1.6, 9.4, 5.6], [0.8, 10.4, 5.2]], 0.9);
    }
  };
  if (only !== 'head') {
    for (const [f, l, a, w] of b.lobes) {
      if (cliff) { s.slab(fr.to(f, l, -5), fr.way(a + 0.4, 0, 0), fr.way(0, w + 0.3, 0), fr.way(0, 0, 5), 0.6 * k, O(1)); continue; }
      E(f, l, -3.1, a * 0.93, w * 1.02, 2.8, 2);
      s.slab(fr.to(f, l, -0.9), fr.way(a + 0.45, 0, 0), fr.way(0, w + 0.35, 0), fr.way(0, 0, 0.95), 0.8 * k, O(1.1));
    }
    for (const g of all) {
      const e = Math.sign(g.end), at = Math.abs(edge(b, g.f, e)), end = Math.abs(g.end);
      if (g.look === 'blade') {
        // (THE LEDGE: a shoulder blade under worn hide, where flank meets flank)
        s.slab(fr.to(g.f, e * (end - 1.9), -0.75), fr.way(g.half + 0.35, 0, 0), fr.way(0, 2.0, 0), fr.way(0, 0, 0.8), 0.45 * k, O(0.5));
        s.box(fr.to(g.f, e * (at + end - 2.6) / 2, -0.75), fr.way(g.half + 0.2, 0, 0), fr.way(0, Math.max(0.6, (end - at) / 2 + 0.7), 0), fr.way(0, 0, 0.78), 0.4 * k, O(0.5));
        E(g.f, e * (at + 0.4), -2.3, g.half, 1.9, 1.6, 0.9);
      } else {
        // (A ROOT, or the fallen tree: a great limb laid out over the drop, trodden flat on top, stumps of branches at its sides)
        const w = g.half + 0.25, wood = s.group({ disp: (x, y, z) => (vn(x * 5, y * 2.2, z * 5) - 0.5) * 0.14 }), n = 7, a = at - 2.2;
        const p = (v: number): V3 => fr.to(g.f + (v > 0.92 || v < 0.05 ? 0 : 0.28 * Math.sin(v * 6 + b.seed)), e * mix(a, end - 0.35, v), -w * 0.92 - 0.02);
        for (let j = 0; j < n; j++) s.rod(p(j / n), p((j + 1) / n), w * k * (1.16 - 0.16 * (j / n)), w * k * (1.16 - 0.16 * ((j + 1) / n)), O(0.4, bark, wood));
        for (let j = 0; j < 5; j++) { const v = 0.3 + j * 0.15, c = p(v), side = j % 2 ? 1 : -1; s.rod(c, add(c, fr.way(side * (1.6 + 0.8 * h3(j, 2)), 0.4, 0.4 - 0.9 * h3(j, 4))), 0.36 * k, 0.12 * k, O(0.4, bark, wood)); }
        if (g.look === 'root') for (let j = 0; j < 5; j++) { const c = p(0.12 + 0.03 * j); s.line([c, add(c, fr.way((j - 2) * 1.0, -e * 1.2, 0.3)), add(c, fr.way((j - 2) * 1.7, -e * 2.7, -0.1))], [0.5 * k, 0.32 * k, 0.12 * k], O(0.4, bark, wood)); }
        for (let j = 0; j < 26; j++) { const v = r(), c = p(v); hang(s, add(c, fr.way((r() - 0.5) * 2 * w, 0, -w * 0.4)), 0.3 + 1.3 * r() * r(), moss, { wide: 0.04, leaves: 0.12, leafMat: lf }); }
      }
    }
    if (b.id === 'wound') for (let j = 0; j < 26; j++) {
      const e = j % 2 ? 1 : -1, u = -0.92 + 1.84 * ((j >> 1) / 12), f = WOUND[0] + u * WOUND[2], w = WOUND[3] * Math.pow(1 - u * u, 0.7) + 0.25, l = WOUND[1] + 0.55 * Math.sin(f * 0.42 + 1) + e * w;
      if (all.some((g) => Math.abs(f - g.f) < 1.6)) continue;
      s.ell(fr.to(f, l, 0.0), fr.way(0.95, 0.1 * e, 0), fr.way(0, 0.42, 0.1 * -e), fr.way(0, 0, 0.26 + 0.12 * h3(j, 2)), { mat: hide, g: body, blend: 0.3 * k });
    }
    // (haunches over each leg)
    for (const f of b.legs) for (const e of [-1, 1]) E(f, edge(b, f, e) - e * 0.2, -2.7, 2.3, 1.5, 2.3, 0.9);
    if (!cliff) {
      const tl = -(b.lobes[0][2] + 0.6), z = b.lobes[0][3] / 5.6, T = (a: V3, c: V3, ra: number, rb: number, bl: number): void => { s.rod(fr.p(a), fr.p(c), ra * k * z, rb * k * z, O(bl)); };
      T([tl, 0, -2.6], [tl - 2.4 * z, 0, -4.6], 2.0, 1.2, 1.6); T([tl - 2.4 * z, 0, -4.6], [tl - 3.6 * z, 0, -8], 1.2, 0.45, 0.8);
    }
    if (b.id === 'ribs') {
      const T = { mat: hide, g: body, blend: 0.3 * k, tag: 77 };
      for (let j = 0; j < 11; j++) {
        const f = 11.4 - j * 2.3; if (b.near.some((g) => Math.abs(f - 1.0 - g.f) < 1.6)) continue;
        for (const e of [1, -1]) { const w = Math.abs(edge(b, f, e)), p = (l: number, u: number, back: number): V3 => fr.to(f - back, e * l, u); s.line([p(0.5, -0.12, 0), p(w * 0.55, 0.06, 0.5), p(w - 0.1, -0.06, 1.3), p(w + 0.75, -1.5, 1.8), p(w + 0.7, -3.2, 2.0), p(w - 0.4, -4.8, 1.7)], [0.3 * k, 0.34 * k, 0.42 * k, 0.5 * k, 0.44 * k, 0.26 * k], T); }
      }
      for (let j = 0; j < 17; j++) { const f = 12.4 - j * 1.5; s.ell(fr.to(f, 0.1 * Math.sin(j * 2), -0.16), fr.way(0.5, 0, 0), fr.way(0, 0.52, 0), fr.way(0, 0, 0.34), T); }
    }
  }
  if (b.head && (!b.head.apart || only === 'head')) neck(b.head, turn);
  const solid = (p: Prim): boolean => p.g === body || (!!parts && (p.g === parts.up || p.g === parts.low));
  const on = (f: number, l: number): ReturnType<typeof drop> => { const p = fr.to(f, l, 0); return drop(s, p[0], p[1], 3, -9 * k, solid); };
  // what lies low on it (nobody ever walks behind it)
  if (only !== 'head') {
    if (b.id === 'nests') for (let j = 0; j < 130; j++) { const f = mix(-12, 11, r()), l = mix(-4.6, 4.6, r()), a = r() * 3.14; s.rod(fr.to(f, l, 0.03), fr.to(f + Math.cos(a) * 0.9, l + Math.sin(a) * 0.6, 0.06), 0.05, 0.03, { mat: r() > 0.8 ? bone : stick, g: s.group(), blend: 0 }); }
    if (b.id === 'village') for (let j = 0; j < 9; j++) { const f = -5.4 + j * 0.62, l = 2.2 + 0.3 * Math.sin(j); s.box(fr.to(f, l, 0.02), fr.way(0.26, 0.04 * (r() - 0.5), 0), fr.way(0, 1.5 + 0.3 * r(), 0), fr.way(0, 0, 0.07), 0.02, { mat: bark, g: s.group(), blend: 0 }); }
    if (b.id === 'great') for (let j = 0; j < 7; j++) { const f = -17 + j * 2.3, l = 3.6 + 1.6 * Math.sin(j * 2.2); s.slab(fr.to(f, l, 0.02), fr.way(0.8 + 0.4 * r(), 0, 0), fr.way(0, 0.6, 0), fr.way(0, 0, 0.16), 0.05, { mat: st, g: s.group(), blend: 0 }); }
  }
  const keepTo = s.groups.length;
  // THE SHADE OF WHAT STANDS ON IT
  if (only !== 'head') for (const [name, f, l] of b.things) {
    const e = on(f, l); if (!e || name === 'fire') continue;
    const t = stand(name), at = e.p;
    for (const p of t.prims) { const g = s.group({ ghost: true }); s.prims.push({ ...p, g, mat: 0, c: add(p.c, at), A: add(p.A, at), B: add(p.B, at) }); }
    for (let j = 0; j < t.dots.length; j += 9) s.dots.push(t.dots[j] + at[0], t.dots[j + 1] + at[1], t.dots[j + 2] + at[2], 0, 0, 1, -1, 0, 0);
  }
  // GRASS where the cushions end and at the rims; ferns; strings down the flanks
  const tipF = b.head ? b.head.f + 10 * b.head.k : b.lobes[0][2] + 4, bare = b.id === 'ribs' ? 0.25 : b.id === 'wound' || b.id === 'nests' ? 0.55 : 1;
  for (let j = 0; j < (only === 'head' ? 2600 : 5200); j++) {
    const f = mix(only === 'head' ? b.lobes[0][2] : -b.lobes[0][2] - 9, tipF, r()), l = mix(-9, 11, r()), v = inside(b, f, l), out = f > b.lobes[0][2] - 0.5;
    if (r() > bare || (!out && v < -0.06 && !cliff)) continue;
    const e = on(f, l); if (!e || e.n[2] < 0.35) continue;
    const q = fr.back(e.p), rim = out || v < 0.09, t = P.trod(q[0], q[1]), ledge = all.some((g) => Math.abs(q[0] - g.f) < g.half + 0.7 && q[1] * Math.sign(g.end) > 1.5);
    if (b.head && !out && t > 0.24) { if (j % 30 === 0) leaf(s, add(e.p, [0, 0, 0.02]), [Math.cos(j), Math.sin(j), 0], 0.2, 0.12, 0.1, dead); continue; }
    if (b.pool && Math.hypot((q[0] - b.pool[0]) / b.pool[2], (q[1] - b.pool[1]) / b.pool[3]) < 1.1) continue;
    if (b.id === 'wound' && Math.hypot((q[0] - WOUND[0]) / WOUND[2], (q[1] - WOUND[1]) / WOUND[3]) < 1.15) continue;
    if (b.id === 'stair' && Math.abs(q[0] - 0.6) < 6.4 && Math.abs(q[1] + 2.4) < 2.4 && r() > 0.25) continue;
    if (rim) {
      if (ledge) continue;
      tuft(s, e.p, e.n, 0.2 + 0.18 * r(), moss, r, { blades: 6, spread: 0.7 });
      if (j % 9 === 0) for (let q1 = 0; q1 < 6; q1++) { const a = q1 * 1.05 + r(); frond(s, e.p, [Math.cos(a), Math.sin(a), 0], 0.5 + 0.45 * r(), 0.6, lf, { rise: 0.7 }); }
      if (j % 29 === 0) for (let q1 = 0; q1 < 5; q1++) { const a = q1 * 1.26 + r(); leaf(s, e.p, [Math.cos(a), Math.sin(a), 0.8], 0.7 + 0.35 * r(), 0.34, 0.7, lf, { cut: 0.3 }); }
    } else { piece(q[0], q[1], 1.7, b.seed); if (pc.d < 0.22 && r() < 0.8) tuft(s, e.p, e.n, 0.13 + 0.13 * r(), moss, r, { blades: 5, spread: 0.6 }); }
  }
  for (let j = 0; j < 330; j++) {
    const jaw = !!parts && j % 4 === 0; if (only === 'head' && !jaw) continue;
    const a = mix(-1.4, 1.6, r()), hl = b.lobes[0][2], f = mix(-hl, hl, r());
    if (!jaw && b.near.some((g) => Math.abs(f - g.f) < g.half + 0.2)) continue;
    const p = jaw ? hdf.to(10.5 + 6.2 * Math.cos(a), 6.9 * Math.sin(a), -1.3) : fr.to(f, edge(b, f, 1) + 0.3 + 0.2 * r(), -1.3 - 2.0 * r());
    hang(s, p, 0.3 + (jaw ? 1.2 : 2.0) * Math.pow(vn(f * 0.9 + a * 3, 4 + b.seed), 2) * r() * 1.8, moss, { wide: 0.045, blow: 0.14, leaves: 0.08, leafMat: lf });
  }
  const shady = b.id === 'shroom' ? 0.1 : 0;
  return { s, keep: (g) => g === -1 || g < keepTo, look: { key: 0.8, sky: 0.2, ao: 0.55, seam: 0.4,
    gaps: (x, y, z) => mix(0.14, 1, step(0.4 + shady, 0.45 + shady, fbm(x * 0.15 + sd, y * 0.42 + z * 0.3, 3) + 0.05)),
    mist: (_x, _y, z) => clamp((cliff ? 1 : 0.85) * step(-1.9, cliff ? -5.4 : -6.2, z)), mistRamp: MIST.slice(1, 6) } };
}

// ---- WHAT STANDS ON THEM, each a picture of its own with its foot at 0 0 0 ----------------------------------------------------------------
const made = new Map<string, Scene>();
export function stand(name: string): Scene {
  const had = made.get(name); if (had) return had;
  const s = /^(fern|broad)/.test(name) || name === 'pillar1' || name === 'pillar2' ? oldTree(name) : build(name);
  // (the old ones in the new colours)
  for (const q of s.stuffs) { if (q.ramp === RAMPS.moss) q.ramp = R.moss; else if (q.ramp === RAMPS.leaf) q.ramp = R.leaf; else if (q.ramp === RAMPS.hide) q.ramp = R.wood; else if (q.ramp === RAMPS.stone) q.ramp = R.stone; }
  s.sun = SUNSET; made.set(name, s);
  return s;
}
function build(name: string): Scene {
  const s = new Scene(), n = Number(name.slice(-1)) || 1, kind = name.replace(/\d$/, ''), r = rng(name.length * 17 + n * 37 + name.charCodeAt(0));
  const moss = s.stuff({ ramp: R.moss }), lf = s.stuff({ ramp: R.leaf, paint: leafStuff.paint }), st = s.stuff(stoneStuff), wood = s.stuff(plain(R.wood, [8, 8, 2], 0.42)), bone = s.stuff(plain(R.bone, [5, 5, 3], 0.2)), stick = s.stuff(plain(R.pelt, [9, 9, 9], 0.36));
  const rough = (a: number, q: number) => (x: number, y: number, z: number): number => (fbm(x * q, y * q, z * q) - 0.5) * a;
  const pole = (a: V3, b: V3, w = 0.07, g = s.group()): void => { s.rod(a, b, w, w * 0.8, { mat: wood, g, blend: 0 }); };
  /** Cloth hung between points: a sheet of dots, sagging, torn at its lower edge, its stripes. */
  const sheet = (p: V3[], sag: number, tear: number, seed: number): void => {
    const [a, b, c, d] = p, U = Math.ceil(Math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.5, (b[2] - a[2]) * 0.87) * 62), V = Math.ceil(Math.hypot(d[0] - a[0], (d[1] - a[1]) * 0.5, (d[2] - a[2]) * 0.87) * 62), mat = s.stuff({ ramp: R.cloth });
    const at = (u: number, v: number): V3 => { const top = add(mul(a, 1 - u), b, u), low = add(mul(d, 1 - u), c, u), q = add(mul(top, 1 - v), low, v); return add(q, [0, 0, -1], sag * Math.sin(Math.PI * u) * (0.4 + 0.6 * v) + 0.06 * Math.sin(u * 14 + seed + v * 3) * v); };
    for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
      const u = i / U, v = j / V; if (v > 1 - tear * vn(u * 9, seed) || (vn(u * 7, v * 6, seed + 3) > 0.87 && v > 0.3)) continue;
      const e = 0.02, nn = norm(cross(add(at(u + e, v), at(u - e, v), -1), add(at(u, v + e), at(u, v - e), -1))), m = nn[2] < 0 ? mul(nn, -1) : nn;
      s.dot(at(u, v), m, mat, (Math.floor(u * 6) % 2 ? 0.05 : -0.09) + (v > 0.94 ? 0.1 : 0) + (vn(u * 30, v * 4, seed) - 0.5) * 0.08);
    }
  };
  if (kind === 'pillar') { const g = s.group({ disp: rough(0.16, 2.8) }); s.box([0, 0, 0.16], [0.6, 0, 0], [0, 0.6, 0], [0, 0, 0.34], 0.05, { mat: st, g, blend: 0.02 }); for (let j = 0; j < 2; j++) s.slab([0.04 * j, 0, 0.78 + j * 0.62], [0.4, 0, 0], [0, 0.4, 0], [0, 0, 0.31], 0.07, { mat: st, g, blend: 0.01 }); s.slab([1.1, 0.5, 0.3], [0, 0.3, 0.06], [0, 0, 0.4], [0.42, 0.1, 0], 0.07, { mat: st, g, blend: 0.01 }); s.slab([1.95, 0.75, 0.3], [0, 0.36, 0], [0, 0, 0.38], [0.36, 0.16, 0], 0.07, { mat: st, g, blend: 0.01 }); }
  else if (kind === 'stair') {
    const g = s.group({ disp: rough(0.14, 2.4) });
    // (it goes up away from the eye and to the right, toward nothing; one step fallen out, its top landing broken off)
    const D: V3 = norm([0.42, -0.9, 0]), S: V3 = [-D[1], D[0], 0];
    for (let j = 0; j < 7; j++) { const w = 1.2 - 0.05 * j - (j === 4 ? 0.4 : 0), z = 0.13 + j * 0.15, c = add(mul(D, -1.3 + j * 0.48), S, j === 4 ? 0.4 : 0); s.box([c[0], c[1], z], mul(D, 0.27), mul(S, w), [0, 0, z + 0.06], 0.04, { mat: st, g, blend: 0.02 }); }
    { const c = add(mul(D, 2.1), S, -0.25); s.box([c[0], c[1], 1.02], mul(D, 0.34), mul(S, 0.75), [0, 0, 1.1], 0.08, { mat: st, g, blend: 0.02 }); }
    for (const q of [-1, 1]) { const c = add(mul(D, -1.45), S, q * 1.42); s.box([c[0], c[1], 0.42], mul(D, 0.24), mul(S, 0.22), [0, 0, 0.5], 0.05, { mat: st, g, blend: 0.02 }); }
    s.slab([2.1, 1.5, 0.12], [0.5, 0.1, 0], [0, 0.36, 0], [0.02, 0, 0.16], 0.05, { mat: st, g: s.group({ disp: rough(0.12, 3) }), blend: 0 });
    for (let j = 0; j < 22; j++) hang(s, [-0.6 + r() * 2.6, 0.3 + 0.5 * r(), 0.3 + r() * 0.8], 0.2 + 0.5 * r(), moss, { wide: 0.04, leaves: 0.2, leafMat: lf });
  } else if (kind === 'stone') { const g = s.group({ disp: rough(0.3, 1.7) }); s.box([0, 0, 0.3], [0.62, 0.1, 0], [-0.1, 0.5, 0], [0.05, 0, 0.42], 0.12, { mat: st, g, blend: 0 }); s.box([0.75, 0.3, 0.12], [0.3, 0, 0], [0, 0.26, 0], [0, 0, 0.2], 0.08, { mat: st, g: s.group({ disp: rough(0.2, 2) }), blend: 0 }); }
  else if (kind === 'rib') {
    // (a rib of its own broken through the hide, bowed in over its back, its end worn to a splinter)
    const z = [1, 0.8, 0.6][n - 1], g = s.group({ disp: rough(0.05, 4) }), N = 14;
    const p = (u: number): V3 => [z * (1.75 * Math.pow(Math.sin(u * 1.5), 1.5) - 0.25 * u), 0.25 * u * z, z * (2.35 * Math.sin(u * 1.75) - 0.35 * u * u) - 0.1];
    const R1 = (u: number): number => z * (0.15 * (1 - u) + 0.025 + 0.03 * Math.sin(u * 3.1));
    for (let j = 0; j < N; j++) s.rod(p(j / N), p((j + 1) / N), R1(j / N), R1((j + 1) / N), { mat: bone, g, blend: 0.03 });
    // (its end broken off slantwise; hide torn round its foot)
    s.rod(p(0.97), add(p(1), [0.2 * z, 0, -0.16 * z]), 0.035 * z, 0.008, { mat: bone, g, blend: 0.02 });
    for (let j = 0; j < 5; j++) s.box([(j - 2) * 0.17, 0.1 * (j % 2), 0.0], [0.13, 0.03, 0], [0, 0.17, 0.02], [0.03 * (j - 2), 0, 0.07 + 0.05 * h3(j, 4)], 0.03, { mat: s.stuff(plain(R.hide, [5, 5, 5], 0.3)), g: s.group(), blend: 0 });
    for (let j = 0; j < 7; j++) hang(s, p(0.42 + 0.07 * j), (0.2 + 0.8 * r()) * z, moss, { wide: 0.035, leaves: 0.1, leafMat: lf });
  } else if (kind === 'dead') {
    const g = s.group({ disp: rough(0.09, 4) }), high = n === 1 ? 2.5 : 1.7, limb = (a: V3, w: V3, long: number, ra: number, deep: number): void => { const b: V3 = add(add(a, w, long), [0.12 * (r() - 0.5), 0, 0.1]); s.rod(a, b, ra, ra * 0.55, { mat: wood, g, blend: 0.05 }); if (deep) for (let j = 0; j < 2 + (r() > 0.5 ? 1 : 0); j++) limb(b, norm(add(w, [(r() - 0.5) * 2, (r() - 0.5) * 1.2, r() * 0.7])), long * 0.66, ra * 0.55, deep - 1); };
    limb([0, 0, -0.1], norm([0.12, 0, 1]), high * 0.45, 0.2, 3); for (let j = 0; j < 4; j++) s.rod([0, 0, 0.2], [0.5 * Math.cos(j * 1.6), 0.5 * Math.sin(j * 1.6), -0.1], 0.13, 0.05, { mat: wood, g, blend: 0.1 });
  } else if (kind === 'spear') { pole([0, 0, -0.1], [-0.5, 0, 1.9], 0.055); s.box([-0.02, 0, 0.1], [0.08, 0, 0], [0, 0.03, 0], [0, 0, 0.2], 0.01, { mat: bone, g: s.group(), blend: 0 }); sheet([[-0.44, 0.03, 1.7], [0.1, 0.03, 1.55], [0.12, 0.03, 1.15], [-0.36, 0.03, 1.3]], 0.05, 0.4, 3); }
  else if (kind === 'cap') {
    // (stem, gills, a cap with a lit crown and a dark rim, pale scales on it)
    const z = [1, 0.62, 0.34][n - 1], one = (x: number, y: number, k: number, lean: number): void => {
      const high = 1.9 * k, top: V3 = [x + lean * high, y, high], gs = s.group({ disp: rough(0.08 * k, 3 / k) }), stem = s.stuff(plain(R.gill, [6 / k, 6 / k, 1.4], 0.3));
      s.line([[x, y, -0.1], [x + lean * high * 0.3, y, high * 0.5], top], [0.26 * k, 0.18 * k, 0.22 * k], { mat: stem, g: gs, blend: 0.05 });
      s.slab([top[0] - lean * 0.3 * k, y, high * 0.74], [0.42 * k, 0, 0], [0, 0.42 * k, 0], [0, 0, 0.05 * k], 0.03 * k, { mat: stem, g: gs, blend: 0.05 * k });
      const capS = s.stuff({ ramp: R.cap, paint: (c) => { const dx = c.x - top[0], dy = c.y - y, a = Math.atan2(dy, dx), q = Math.hypot(dx, dy) / k; piece(a * 1.7 + 9, q * 2.2, 0.62, 3, 1); c.bump = (vn(a * 6, q * 3, 2) - 0.5) * 0.1 - (q > 0.98 ? 0.1 : 0); if (pc.id > 0.62 && pc.d > 0.24 && q < 0.95) { c.ramp = R.gill; c.bump += 0.12; } } });
      const g = s.group({ disp: rough(0.12 * k, 1.8 / k) });
      s.ell(add(top, [0, 0, 0.0]), [1.15 * k, 0, 0.1 * k], [0, 1.15 * k, 0], [-0.06 * k, 0, 0.72 * k], { mat: capS, g, blend: 0 });
      s.ell(add(top, [0, 0, -0.42 * k]), [1.3 * k, 0, 0], [0, 1.3 * k, 0], [0, 0, 0.5 * k], { mat: s.stuff({ ramp: R.gill, paint: (c) => { const a = Math.atan2(c.y - y, c.x - top[0]); c.bump = ((a * 9) % 1 + 1) % 1 < 0.4 ? -0.24 : 0.02; c.k = 0.7; } }), g, carve: true, blend: 0.06 * k });
    };
    one(0, 0, z, 0.06); if (n === 1) { one(0.95, 0.3, 0.46, 0.12); one(-0.7, 0.45, 0.3, -0.1); } if (n === 2) one(-0.6, 0.35, 0.34, -0.12); if (n === 3) { one(0.45, 0.2, 0.22, 0.1); one(-0.35, 0.3, 0.17, -0.1); }
  } else if (kind === 'hut') {
    // (a round hut on short legs, half its roof fallen in, its door dark)
    const g = s.group({ disp: rough(0.1, 2.2) }), thatch = s.stuff({ ramp: R.pelt, paint: (c) => { const v = vn(Math.atan2(c.y, c.x) * 16, c.z * 2.2, 2); c.bump = (v - 0.5) * 0.5 - (((c.z * 2.7) % 1 + 1) % 1 < 0.16 ? 0.2 : 0); } }), wall = s.stuff({ ramp: R.wood, paint: (c) => { const a = Math.atan2(c.y, c.x) * 9, v = ((a % 1) + 1) % 1; c.bump = (h3(Math.floor(a), 3) - 0.5) * 0.2 - (v < 0.13 ? 0.3 : 0) + (v > 0.8 ? 0.08 : 0); } });
    const w = n === 1 ? 1.25 : 1.05, high = n === 1 ? 1.25 : 1.0;
    s.slab([0, 0, high / 2 + 0.1], [w, 0, 0], [0, w, 0], [0, 0, high / 2 + 0.1], 0.06, { mat: wall, g, blend: 0 });
    s.box([-0.1, w, 0.42], [0.36, 0, 0], [0, 0.5, 0], [0, 0, 0.52], 0.1, { mat: s.stuff({ ramp: R.wood, paint: (c) => { c.k = 0.05; c.bump = -0.12; } }), g, carve: true, blend: 0.02 });
    for (let j = 0; j < 7; j++) { const v = j / 7, q = (w + 0.42) * (1 - v * 0.93); s.slab([0.04 * j, 0, high + 0.2 + v * 1.35], [q, 0, 0], [0, q, 0], [0, 0, 0.13], 0.09, { mat: thatch, g: s.group({ disp: rough(0.16, 4) }), blend: 0 }); }
    if (n === 2) s.ell([0.8, 0.5, 1.7], [0.7, 0, 0], [0, 0.8, 0], [0, 0, 0.6], { mat: s.stuff({ ramp: R.wood, paint: (c) => { c.k = 0.15; } }), g: s.groups.length - 1, carve: true, blend: 0.02 });
    for (let j = 0; j < 4; j++) pole([Math.cos(j * 1.6 + 0.6) * (w + 0.16), Math.sin(j * 1.6 + 0.6) * (w + 0.16), -0.1], [Math.cos(j * 1.6 + 0.6) * (w + 0.1), Math.sin(j * 1.6 + 0.6) * (w + 0.1), high + 0.35], 0.07);
    pole([0.24, 0, 1.4 + high], [0.42, 0, 2.3 + high], 0.05); for (let j = 0; j < 12; j++) { const a = r() * 6.28; hang(s, [Math.cos(a) * (w + 0.36), Math.abs(Math.sin(a)) * (w + 0.36), high + 0.12], 0.2 + 0.4 * r(), moss, { wide: 0.035 }); }
  } else if (kind === 'awning') {
    const w = 0.95; pole([-w, 0, -0.1], [-w - 0.1, 0, 1.75]); pole([w, 0.05, -0.1], [w + 0.05, 0, 1.6]); pole([-w, 1.1, -0.1], [-w - 0.05, 1.1, 1.15]); if (n === 1) pole([w, 1.1, -0.1], [w + 0.2, 1.1, 1.05]);
    sheet([[-w - 0.15, -0.05, 1.76], [w + 0.1, -0.05, 1.62], [w + (n === 1 ? 0.25 : -0.2), 1.3, n === 1 ? 1.0 : 0.35], [-w - 0.1, 1.3, 1.08]], 0.2, n === 1 ? 0.2 : 0.45, n * 5);
    s.box([0.1, 0.4, 0.2], [0.4, 0, 0], [0, 0.28, 0], [0, 0, 0.22], 0.03, { mat: s.stuff({ ramp: R.wood, paint: (c) => { c.add = 0.2; c.bump = Math.abs((c.x * 4) % 1) < 0.14 ? -0.16 : 0; } }), g: s.group(), blend: 0 }); s.ell([-0.55, 0.5, 0.22], [0.2, 0, 0], [0, 0.2, 0], [0, 0, 0.26], { mat: s.stuff(plain(R.cloth, [3, 3, 6], 0.2)), g: s.group(), blend: 0 });
  } else if (kind === 'poles') { pole([0, 0, -0.1], [0.1, 0, 2.9], 0.08); pole([-0.5, 0, 2.3], [0.6, 0, 2.5], 0.05); sheet([[-0.45, 0.03, 2.3], [0.05, 0.03, 2.4], [0.02, 0.03, 1.2], [-0.42, 0.03, 1.35]], 0.02, 0.4, 8); sheet([[0.16, 0.03, 2.42], [0.56, 0.03, 2.48], [0.6, 0.03, 1.7], [0.2, 0.03, 1.5]], 0.02, 0.5, 11); }
  else if (kind === 'fire') { const g = s.group(); for (let j = 0; j < 9; j++) { const a = j * 0.7; s.box([Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.06], [0.15 + 0.05 * h3(j, 2), 0, 0], [0, 0.13, 0], [0, 0, 0.12], 0.05, { mat: st, g, blend: 0 }); } for (let j = 0; j < 5; j++) { const a = j * 1.3; s.rod([Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.05], [Math.cos(a + 2.6) * 0.1, Math.sin(a + 2.6) * 0.1, 0.24], 0.075, 0.06, { mat: s.stuff({ ramp: R.wood, paint: (c) => { c.k = 0.4; } }), g: s.group(), blend: 0 }); } }
  else if (kind === 'chest') {
    // (a chest of dark wood bound with bronze, left by those who lived up here; 2: its lid thrown back)
    const br = s.stuff(plain(R.cloth, [4, 4, 4], 0.2)), g = s.group(), box = s.stuff({ ramp: R.wood, paint: (c) => { c.add = 0.06; c.bump = Math.abs(((c.z * 4.4) % 1) - 0.5) < 0.09 ? -0.2 : (vn(c.x * 3, c.y * 3, c.z * 14) - 0.5) * 0.2; } });
    s.box([0, 0, 0.26], [0.52, 0, 0], [0, 0.32, 0], [0, 0, 0.28], 0.04, { mat: box, g, blend: 0 });
    if (n === 1) s.ell([0, 0, 0.5], [0.54, 0, 0], [0, 0.34, 0], [0, 0, 0.24], { mat: box, g, blend: 0 });
    else { s.box([0, 0, 0.5], [0.44, 0, 0], [0, 0.25, 0], [0, 0, 0.12], 0.02, { mat: s.stuff({ ramp: R.wood, paint: (c) => { c.k = 0.08; } }), g, carve: true, blend: 0 }); s.box([0, -0.42, 0.74], [0.54, 0, 0], [0, 0.07, 0.02], [0, -0.08, 0.3], 0.05, { mat: box, g: s.group(), blend: 0 }); }
    for (const x of [-0.38, 0.38]) { const g1 = s.group(); s.box([x, 0, 0.27], [0.07, 0, 0], [0, 0.35, 0], [0, 0, 0.29], 0.02, { mat: br, g: g1, blend: 0 }); if (n === 1) s.ell([x, 0, 0.5], [0.07, 0, 0], [0, 0.37, 0], [0, 0, 0.27], { mat: br, g: g1, blend: 0 }); }
    s.box([0, 0.34, 0.46], [0.1, 0, 0], [0, 0.03, 0], [0, 0, 0.11], 0.02, { mat: br, g: s.group(), blend: 0 });
  } else if (kind === 'totem') { const g = s.group({ disp: rough(0.08, 5) }); s.rod([0, 0, -0.1], [0.06, 0, 2.2], 0.24, 0.2, { mat: wood, g, blend: 0 }); for (let j = 0; j < 3; j++) s.slab([0.02 * j, 0.03, 0.55 + j * 0.62], [0.33, 0, 0], [0, 0.31, 0], [0, 0, 0.1], 0.05, { mat: wood, g, blend: 0.03 }); s.rod([-0.62, 0, 2.05], [0.72, 0, 2.2], 0.09, 0.09, { mat: bone, g, blend: 0 }); for (let j = 0; j < 5; j++) hang(s, [-0.55 + j * 0.28, 0.08, 2.05 + j * 0.03], 0.3 + 0.5 * r(), stick, { wide: 0.04 }); }
  else if (kind === 'nest') {
    const w = n === 1 ? 1.6 : 1.25, high = 0.62;
    for (let j = 0; j < 210; j++) { const a = r() * 6.28, u = r(), q = w * (0.78 + 0.3 * Math.sin(u * 2.6)), t = a + 0.5 + 0.4 * r(), z = u * high; s.rod([Math.cos(a) * q, Math.sin(a) * q, z], [Math.cos(t) * q * (0.96 + 0.14 * r()), Math.sin(t) * q * (0.96 + 0.14 * r()), z + (r() - 0.4) * 0.26], 0.055 + 0.03 * r(), 0.03, { mat: r() > 0.86 ? bone : stick, g: j % 3 === 0 ? s.group() : Math.max(0, s.groups.length - 1), blend: 0 }); }
    s.slab([0, 0, 0.12], [w * 0.85, 0, 0], [0, w * 0.85, 0], [0, 0, 0.14], 0.05, { mat: stick, g: s.group({ disp: rough(0.1, 5) }), blend: 0 });
    for (let j = 0; j < (n === 1 ? 3 : 2); j++) s.ell([-0.4 + j * 0.62, -0.1 + 0.25 * (j % 2), 0.52], [0.3, 0, 0.06], [0, 0.29, 0], [-0.08, 0, 0.42], { mat: s.stuff({ ramp: R.bone, paint: (c) => { c.bump = vn(c.x * 9, c.y * 9, c.z * 9) > 0.74 ? -0.24 : 0; } }), g: s.group(), blend: 0 });
  } else if (kind === 'egg') { const g = s.group(), m = s.stuff({ ramp: R.bone, paint: (c) => { c.bump = vn(c.x * 9, c.y * 9, c.z * 9) > 0.74 ? -0.24 : 0; } }); s.ell([0, 0, 0.34], [0.44, 0, 0], [0, 0.4, 0], [0, 0, 0.4], { mat: m, g, blend: 0 }); s.ell([0.06, 0.1, 0.5], [0.36, 0, 0], [0, 0.33, 0], [0, 0, 0.4], { mat: m, g, carve: true, blend: 0.01 }); s.box([0, 0, 0.98], [0.7, 0, 0.1], [0, 0.7, 0], [-0.05, 0, 0.36], 0.02, { mat: m, g, carve: true, blend: 0 }); s.ell([0.75, 0.3, 0.08], [0.24, 0, 0], [0, 0.18, 0], [0, 0, 0.1], { mat: m, g: s.group(), blend: 0 }); }
  else if (kind === 'bloom') { for (let j = 0; j < 9; j++) { const a = j * 0.7 + r(); leaf(s, [0, 0, 0], [Math.cos(a), Math.sin(a), 0.7], 0.7 + 0.3 * r(), 0.26, 0.6, lf, {}); } for (let j = 0; j < 5; j++) { const a = j * 1.3, x = 0.4 * Math.cos(a), y = 0.3 * Math.sin(a), z = 0.8 + 0.5 * r(); s.rod([0, 0, 0], [x, y, z], 0.03, 0.02, { mat: moss, g: s.group(), blend: 0 }); const m = s.stuff({ ramp: R.cap }); for (let q = 0; q < 6; q++) leaf(s, [x, y, z], [Math.cos(q * 1.05), Math.sin(q * 1.05), 0.7], 0.26, 0.14, 0.4, m, { light: 0.1 }); } }
  else if (kind === 'menhir') { const g = s.group({ disp: rough(0.26, 1.5) }), high = n === 1 ? 1.35 : 1.0, t = n === 1 ? 0.12 : -0.16; s.box([t * high, 0, high - 0.1], [0.46, 0, 0], [0, 0.3, 0], [t * high, 0, high], 0.1, { mat: s.stuff({ ramp: R.stone, paint: (c) => { stoneStuff.paint(c); const u = c.x - t * c.z, a = Math.hypot(u, c.z - high * 1.25); if (c.ny > 0.5 && (Math.abs(a - 0.27) < 0.035 || (a < 0.05) || (Math.abs(u) < 0.03 && c.z < high * 1.0 && c.z > 0.5))) { c.ramp = R.stone; c.bump = -0.34; } } }), g, blend: 0 }); }
  else if (kind === 'old') {
    // (an old tree: a trunk like a tower of roots, a wide broken crown, curtains of moss)
    const g = s.group({ disp: (x, y, z) => (vn(x * 3, y * 3, z * 0.9) - 0.5) * 0.34 }), T: V3 = [n === 1 ? 0.3 : -0.35, 0, 3.6];
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + 0.3; s.line([[Math.cos(a) * 1.3, Math.sin(a) * 1.1, -0.15], [Math.cos(a) * 0.5, Math.sin(a) * 0.45, 0.9], T], [0.24, 0.34, 0.26], { mat: wood, g, blend: 0.25 }); }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.72 + r() * 0.5, R0 = i === 0 ? 0.2 : 1.5 + 1.1 * r(), c: V3 = add(T, [Math.cos(a) * R0, Math.sin(a) * R0 * 0.75, 0.3 + 1.0 * r()]), z = 0.75 + 0.42 * r();
      s.line([T, add(mul(add(T, c), 0.5), [0, 0, 0.18]), c], [0.2, 0.13, 0.07], { mat: wood, g, blend: 0.1 });
      s.ell(c, [z, 0, 0], [0, z, 0], [0, 0, z * 0.5], { mat: moss, g: s.group(), blend: 0 });
      for (let j = 0; j < 330; j++) { const u = r() * 6.28, v = r() * 1.4 - 0.4, h = Math.sqrt(Math.max(0, 1 - v * v)), d: V3 = [Math.cos(u) * h, Math.sin(u) * h, v]; leaf(s, add(c, [d[0] * z * 1.05, d[1] * z * 1.05, d[2] * z * 0.6]), norm(add(d, [0, 0, -0.4])), 0.24 + 0.14 * r(), 0.13, 0.4, lf, { up: norm(add(d, [0, 0, 0.8])), light: (r() - 0.5) * 0.16 - (v < 0 ? 0.08 : 0) }); }
      for (let j = 0; j < 4; j++) hang(s, add(c, [(r() - 0.5) * z * 1.5, 0.3 * r(), -z * 0.3]), 0.6 + 1.8 * r(), moss, { wide: 0.045, leaves: 0.1, leafMat: lf });
    }
  }
  return s;
}
export const STAND_V = { w: 420, h: 420, ox: 210, oy: 330 };
export function standing(name: string): Picture { return render(stand(name), { view: STAND_V, key: 0.8, sky: 0.22, ao: 0.4 }); }
export { cross, dot };
