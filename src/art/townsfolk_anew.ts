// THE TOWN'S FOUR PEOPLE PAINTED ANEW, with the tool under the new heroes (anew_solid.ts): solids of flat pieces, seven tones a stuff, each in THE LIGHT HE
// STANDS IN (`from`: the forge, his lamp, the ring at his feet, the moon at his window). Who each of them is does not change (docs/mockups/townsfolk/README.md
// has the owner's word on each); the outline and the paint do. ONE STANCE EACH, a still: their loops and what they do now and then are not made.
//   Space: x before him, y to his left, z up, in picture dots of depth (drawn at SIZE: as tall as the new heroes). `spin`: how he is turned (0 to the lower
//   right, -90 to the lower left). The floor point under him is at (AX, AY) of the picture.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB, Stuff } from './anew_solid';
import { stage } from './skin';
import { add, cross, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const SIZE = 0.87;
export const FOLK_CANVAS = { w: 160, h: 130, ax: 80, ay: 104 };
export type Folk = 'armourer' | 'mystic' | 'wordsmith' | 'stranger';
export interface FolkPicture { px: Px; ax: number; ay: number }

// --- stuffs: warm where a fire lights them, cold where the ring or the moon does
const HIDE = ramp7('#2a1230', '#4a1f38', '#7c3a3e', '#ac5c48', '#d48858', '#f2b47c', '#ffe2b0');
const DUSK = ramp7('#1c1236', '#2a1a4a', '#3c2660', '#523674', '#6c4a86', '#8a6498', '#b08cae');
const BROWN = ramp7('#241034', '#40203c', '#643540', '#8c5148', '#b47456', '#dc9c70', '#fbd0a0');
const PALE = ramp7('#2a1c40', '#4a3454', '#785a68', '#a88674', '#d4b48c', '#f4dcb0', '#fffae0');
const SNOWY = ramp7('#1a2050', '#2c3c74', '#4a669c', '#7c9cc0', '#aeccdc', '#dcf0f2', '#ffffff');
const TEALS = ramp7('#0e1236', '#132450', '#174066', '#1e6078', '#2f8a90', '#64b8a8', '#c4e0b4');
const COLDTEAL = ramp7('#0c1238', '#122254', '#183c70', '#205c8a', '#2f84a2', '#5cb4bc', '#b0e8de');
const APRON = ramp7('#1e0c2a', '#361630', '#562636', '#7c3c3a', '#a65a40', '#d28650', '#f8c07c');
const HOSE = ramp7('#120e2c', '#1e183e', '#2e2450', '#46345c', '#624a66', '#886a72', '#b89884');
const BOOT = ramp7('#140a22', '#26122e', '#40203a', '#5e3340', '#824c48', '#ae7454', '#dca878');
const VIOLET = ramp7('#1a0c3a', '#2a1454', '#42206e', '#5e2e88', '#80449c', '#ac6ca8', '#e4acb4');
const GOLD = ramp7('#301434', '#54243a', '#844238', '#b86c38', '#e29c48', '#ffcc70', '#fff2b8');
const SAND = ramp7('#24163c', '#40284e', '#6a4658', '#966a5c', '#c49268', '#eabc82', '#ffe8b4');
const BLUE = ramp7('#0e0e34', '#14184e', '#1c286c', '#26408c', '#365eaa', '#5c8cc8', '#a8d0e8');
const CLOAK = ramp7('#0e0c28', '#171438', '#231f4c', '#322d60', '#464276', '#6c6e9c', '#a8b4d0');
const MOONED = ramp7('#0e0c28', '#181438', '#26204c', '#382f62', '#544c80', '#8c90b8', '#dce8f0');
const COAT = ramp7('#120a26', '#201236', '#321c48', '#48295a', '#643e6e', '#8c6a90', '#bca8c0');
const STEEL = ramp7('#15143a', '#262852', '#40446e', '#666a8e', '#9a96a4', '#d8c4ac', '#fff4d8');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const HOT = ramp7('#8e2c26', '#c84a26', '#f07c30', '#ffb050', '#ffd880', '#fff4c0', '#ffffff');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0e0c24'));

const cloth = (ramp: readonly RGB[], more: Partial<Stuff> = {}): Stuff => ({ ramp, gain: 1.35, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.7, whole: 5, takes: 0.4, ...more });
type Row = readonly [c: V3, deep: number, half: number, fold?: number];
const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0];
const turnZ = (p: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]]; };

/** What they share: a body's parts by where they are. */
class Man {
  readonly b = new Solid7();
  /** Cloth or a trunk: rings about upright or leaning middles; `n` round, `fold`: how deep every other corner lies. */
  tube(name: string, m: number, rows: readonly Row[], n = 10, o: { cap?: readonly [boolean, boolean]; turn?: number; face?: number; dk?: (i: number, j: number) => number } = {}): void {
    const f = turnZ(X, o.face ?? 0), l = turnZ(Y, o.face ?? 0);
    this.b.loft(name, m, rows.map(([c, d, h, k]) => ring(c, mul(f, d), mul(l, h), n, (_, j) => 1 + (k ?? 0) * (j % 2 ? -1 : 1), o.turn ?? 0)), { cap: o.cap ?? [true, true], dk: o.dk });
  }
  limb(name: string, m: number, ps: readonly (readonly [V3, number, number?])[], ref: V3 = X, n = 6): void {
    this.b.loft(name, m, along(ps.map(([p, x, y]) => ({ p, x, y: y ?? x })), ref, n, 30), { cap: [true, true] });
  }
  boot(S: string, m: number, heel: V3, deg: number, long = 11, high = 7, wide = 3.4): void {
    const f = turnZ(X, deg), l = turnZ(Y, deg), row = (x: number, w: number, h: number): V3[] => [[-1, 0], [-0.85, 0.7], [0, 1], [0.85, 0.7], [1, 0]].map(([a, z]) => add(add(heel, mul(f, x)), add(mul(l, a * w), [0, 0, z * h])));
    this.b.loft(`foot${S}`, m, [row(-2.4, wide * 0.7, high * 0.7), row(0.4, wide * 0.95, high), row(long * 0.45, wide * 1.05, high * 0.62), row(long * 0.8, wide * 0.95, high * 0.42), row(long, wide * 0.4, high * 0.2)], { cap: [true, true] });
  }
  /** A hand: its back, four fingers bent as one row with a cut between, a thumb. `to`: where the fingers point, `up`: the way its back looks; `bend`: 0 flat, 1 shut. */
  hand(S: string, m: number, at: V3, to: V3, up: V3, bend: number, side: number, k = 1): void {
    const f = norm(to), u = norm(sub(up, mul(f, up[0] * f[0] + up[1] * f[1] + up[2] * f[2]))), w = mul(cross(u, f), side), P = (a: number, b: number, c: number): V3 => add(at, add(mul(f, a * k), add(mul(w, b * k), mul(u, c * k))));
    const b = this.b;
    b.loft(`palm${S}`, m, [[P(-2.2, -1.9, -0.9), P(-2.2, -1.9, 0.9), P(-2.2, 1.9, 0.9), P(-2.2, 1.9, -0.9)], [P(1.9, -2.7, -1), P(1.9, -2.7, 1.1), P(1.9, 2.5, 1.1), P(1.9, 2.5, -1)]], { cap: [true, true] });
    for (const [n, y] of [[0, -1.5], [1, 1.2]] as const) {
      const e = 1.15, m1 = P(1.6, y, 0.2), m2 = P(1.6 + 3 * (1 - bend * 0.55), y, 0.2 - bend * 2.6), m3 = P(1.6 + 5.4 * (1 - bend), y, 0.2 - bend * 3.6 - 0.4);
      this.limb(`finger${S}${n}`, m, [[m1, 1.05 * k, e * k], [m2, 1 * k, e * k], [m3, 0.6 * k, 0.8 * k]], u, 5);
    }
    this.limb(`thumb${S}`, m, [[P(-0.8, 2.2, 0), 1.1 * k], [P(1.4, 4.1, -0.6 - bend), 0.95 * k], [P(3.4, 3.9 - bend * 1.6, -1 - bend * 1.4), 0.6 * k]], u, 5);
  }
  /** A head's skull and jaw: `c` its middle, turned `deg`. */
  head(m: number, c: V3, deg: number, k = 1, tilt = 0): (a: number, l: number, u: number) => V3 {
    const f = turnZ([Math.cos(tilt), 0, Math.sin(tilt)], deg), l = turnZ(Y, deg), u = turnZ([-Math.sin(tilt), 0, Math.cos(tilt)], deg), P = (a: number, y: number, z: number): V3 => add(c, add(mul(f, a * k), add(mul(l, y * k), mul(u, z * k))));
    const R = (z: number, a0: number, a1: number, y: number): V3[] => [P(a1, 0.38 * y, z), P(a1 * 0.62 + a0 * 0.1, y * 0.95, z), P(-a0 * 0.35, y, z), P(-a0, y * 0.5, z), P(-a0, -y * 0.5, z), P(-a0 * 0.35, -y, z), P(a1 * 0.62 + a0 * 0.1, -y * 0.95, z), P(a1, -0.38 * y, z)];
    this.b.loft('head', m, [R(-6.4, 1.6, 4.4, 2.6), R(-3.4, 4.4, 5.4, 4.6), R(0.4, 6, 5.6, 5.3), R(3.6, 5.8, 5.2, 5.1), R(6, 3.8, 3, 3.3)], { cap: [true, true] });
    return P;
  }
}
type Sitting = { spin: number; from: V3 };
const HOW: Record<Folk, Sitting> = {
  armourer: { spin: -90, from: [0.5, 0.75, 0.32] },
  mystic: { spin: -90, from: [-0.62, 0.55, 0.42] },
  wordsmith: { spin: -90, from: [-0.55, 0.62, 0.3] },
  stranger: { spin: 0, from: [0.72, 0.12, 0.68] },
};
function armourer(M: Man): void {
  const b = M.b, skin = b.stuff(cloth(HIDE, { least: 1, seam: 1 })), shirt = b.stuff(cloth(TEALS)), leather = b.stuff(cloth(APRON, { edge: true })), hose = b.stuff(cloth(HOSE)), boot = b.stuff(cloth(BOOT)), beard = b.stuff(cloth(PALE, { seam: 0.6, lift: 0.07, whole: 3 })), steel = b.stuff(cloth(STEEL, { spark: 10, takes: 0 })), wood = b.stuff(cloth(BOOT, { takes: 0 })), hot = b.stuff({ ramp: HOT, glows: true, takes: 0, paint: (_u, _v, t) => 5 - t }), ink = b.stuff({ ramp: INK });
  // his legs apart, his weight on the left
  M.boot('L', boot, [3, 8.5, 0], 18, 12.5, 8, 4.4); M.boot('R', boot, [-6, -8.5, 0], -28, 12.5, 8, 4.4);
  M.limb('shinL', hose, [[[3, 8.5, 5], 4.2], [[4, 8.2, 18], 5.6], [[1, 6.5, 33], 7.4]]);
  M.limb('shinR', hose, [[[-6, -8.5, 5], 4.2], [[-3.5, -8.4, 18], 5.6], [[-0.5, -6.5, 33], 7.4]]);
  // a barrel of a man
  M.tube('trunk', shirt, [[[0, 0, 29], 9.4, 10.6], [[1.2, 0, 37], 11.4, 12.2, 0.02], [[1, 0, 45], 10.6, 12.6, 0.02], [[0, 0, 52], 8.6, 12.8], [[-0.6, 0, 56.4], 5, 7.4]], 10, { turn: 18 });
  // the apron: over his breast, tied behind, to his shins, one great fold down it, a burnt corner
  const A = (z: number, r: number, h: number, w: number, o = 0): V3[] => [-1, -0.62, -0.22, 0.22, 0.62, 1].map((t, j) => { const a = t * w; return [1.2 + Math.cos(a) * r + o + (j % 2 ? 0.7 : -0.2) * (z < 30 ? 1.5 : 0.4), Math.sin(a) * h, z + (z < 20 ? (j === 1 ? 2.5 : j % 2) : 0)] as V3; });
  b.loft('apron', leather, [A(52, 9.4, 11.6, 0.62), A(45.5, 11.6, 13.6, 0.85), A(37.5, 12.6, 13.4, 1.3), A(30, 11.4, 12.8, 1.35), A(22, 11.8, 13.2, 1.2, 0.8), A(13, 11.6, 13.8, 1.1, 1.6)], { open: true });
  M.tube('belt', boot, [[[1.2, 0, 35.6], 12.9, 13.8], [[1.2, 0, 38.2], 13.1, 13.9]], 10, { cap: [false, false], turn: 18 });
  for (const s of [-1, 1]) M.limb(`strap${s}`, leather, [[[9.2, s * 6, 51], 0.9, 1.5], [[3.4, s * 6.6, 57], 0.9, 1.5], [[-5, s * 5, 55], 0.9, 1.5]], [0, 0, 1], 4);
  // his left arm before him, the tongs in it that hold the iron on the anvil
  const eL: V3 = [6, 17.5, 41], hL: V3 = [19, 11, 37.5];
  M.limb('sleeveL', shirt, [[[-1.5, 9.5, 54.5], 4.6], [[-0.2, 13.4, 51.5], 5.7], [lerp3([0, 13.8, 51], eL, 0.55), 5.3]], X, 8); M.limb('cuffL', shirt, [[lerp3([0, 13.8, 51], eL, 0.44), 5.9], [lerp3([0, 13.8, 51], eL, 0.66), 5.9]], X, 8);
  M.limb('upperL', skin, [[lerp3([0, 13.8, 51], eL, 0.5), 4.8], [eL, 4.6]], X, 8);
  M.limb('foreL', skin, [[eL, 4.9], [lerp3(eL, hL, 0.35), 4.7], [lerp3(eL, hL, 0.88), 3]], [0, 0, 1]);
  const tip: V3 = [36, 4, 33]; for (const s of [-1, 1]) M.limb(`tongs${s}`, steel, [[add(hL, [-6, 2 * s, 1.2]), 0.8], [lerp3(hL, tip, 0.62), 0.9], [add(tip, [-3, 1.7 * s, 0]), 0.9], [tip, 0.7]], [0, 0, 1], 4);
  M.hand('L', skin, hL, [0.4, -1, -0.35], [0.7, 0.2, 0.7], 1, 1, 1.25);
  // his right arm up behind his ear, the hammer over it: the blow about to fall
  const sR: V3 = [-1, -12, 54], eR: V3 = [-5, -21.5, 58.5], hR: V3 = [-1, -17.5, 72];
  M.limb('sleeveR', shirt, [[sR, 6.2], [lerp3(sR, eR, 0.5), 6.2], [lerp3(sR, eR, 0.78), 5.8]]); M.limb('cuffR', shirt, [[lerp3(sR, eR, 0.6), 6.5], [lerp3(sR, eR, 0.86), 6.3]]);
  M.limb('foreR', skin, [[eR, 4.9], [lerp3(eR, hR, 0.35), 4.8], [lerp3(eR, hR, 0.88), 3]]);
  const way = norm([-0.62, 0.42, 0.62] as V3), end = add(hR, mul(way, 15));
  M.limb('haft', wood, [[add(hR, mul(way, -5)), 1.2], [end, 1.3]], X, 5);
  M.hand('R', skin, hR, [0.72, -0.2, 0.66], [0.2, -1, 0.1], 1, 1, 1.25);
  const hx = norm([0.7, 0.1, 0.7] as V3), hy = norm(cross(way, hx)); b.block('hammer', steel, end, mul(hx, 6), mul(hy, 3.1), mul(way, 3.1)); b.block('hammerband', wood, end, mul(hx, 1.2), mul(hy, 3.5), mul(way, 3.5));
  // his head, bald, bent to the work; brows, a broken nose, ears; the beard to the middle of his breast
  M.limb('neck', skin, [[[-0.4, 0, 54], 5.4], [[1, 0, 59], 4.8]]);
  const P = M.head(skin, [2.4, 0.4, 63.4], -10, 1.06, -0.12);
  M.limb('nose', skin, [[P(5.2, 0, 1.6), 0.9], [P(7.6, 0, -1.5), 1.5], [P(5.6, 0, -2.2), 1.2]], Y, 5);
  for (const s of [-1, 1]) { M.limb(`brow${s}`, beard, [[P(6, s * 0.8, 1.9), 0.9], [P(5.2, s * 3.8, 2.3), 0.9], [P(2.8, s * 5, 1.4), 0.6]], [0, 0, 1], 4); M.limb(`ear${s}`, skin, [[P(-0.8, s * 5.3, 1.6), 1.5, 0.9], [P(-0.5, s * 5.4, -1.8), 1.1, 0.8]], X, 5); for (const e of [0, 0.7]) b.dot(P(5.7, s * (2 + e), 0.3), ink, 1, 'head', 0, 0, 4); }
  // (in five locks from his cheeks down, the longest in the middle, each lying over the next)
  const lock = (n: string, y0: number, y1: number, y2: number, z: number, a: number, w: number): void => M.limb(`beard${n}`, beard, [[P(3.4 + a * 0.2, y0, -2.2), 1.6, w], [P(6 + a, y1, -7.5), 2.2, w * 1.15], [P(7.4 + a, (y1 + y2) / 2, (z - 7.5) / 2 - 2), 2, w], [P(8 + a, y2, z), 0.6, w * 0.3]], X, 6);
  lock('A', -5, -7, -5.4, -17, -1.6, 2.6); lock('B', 5, 7, 5.6, -17.5, -1.6, 2.6); lock('C', -2.8, -3.8, -2.8, -23, 0, 2.8); lock('D', 2.8, 3.8, 2.6, -24, 0, 2.8); lock('E', 0, 0, -0.4, -28, 0.9, 2.8);
  for (const s of [-1, 1]) M.limb(`lip${s}`, beard, [[P(7, 0, -3.2), 1.4], [P(6.4, s * 3.2, -4.4), 1.5], [P(4.6, s * 5.4, -7.4), 0.7]], [0, 0, 1], 5);
  void hot;
}
function mystic(M: Man): void {
  const b = M.b, robe = b.stuff(cloth(VIOLET)), gold = b.stuff(cloth(GOLD, { seam: 0.5, spark: 8 })), skin = b.stuff(cloth(BROWN, { least: 2 })), dusk = b.stuff({ ramp: DUSK, gain: 0.8, lift: -0.16, takes: 0.25 }), wrap = b.stuff(cloth(SAND, { seam: 0.9 })), beard = b.stuff({ ramp: DUSK, gain: 1.7, lift: 0.0, takes: 0, seam: 0.8 }), light = b.stuff({ ramp: LIGHT, glows: true, takes: 0 }), caught = b.stuff(cloth(BROWN, { lift: 0.2, least: 4, takes: 0 })), red = b.stuff({ ramp: ramp7('#3a0a2a', '#6a1030', '#a01c38', '#d03844', '#f06a5a', '#ffaa90', '#ffe0d0'), takes: 0 });
  // the robe to the floor, five great folds; an over-robe open before, its edges gold
  M.tube('robe', robe, [[[0, 0, 0.5], 12, 13, 0.1], [[0, 0, 16], 9.8, 11, 0.09], [[0, 0, 32], 7.6, 8.8, 0.05], [[0.3, 0, 38], 7, 8.4, 0.02], [[0.3, 0, 47], 7.8, 10, 0.02], [[-0.3, 0, 53], 6.4, 10.4], [[-0.6, 0, 56.4], 3.8, 5.4]], 12);
  const O = (z: number, r: number, h: number, open: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 8; return [Math.cos(a) * r - 0.4, Math.sin(a) * h, z + (z < 6 ? (j % 2) * 1.6 : 0)] as V3; });
  b.loft('over', robe, [O(55, 6, 9.6, 0.5), O(47, 9.2, 11.4, 0.55), O(37, 8.6, 10.2, 0.6), O(20, 11.6, 13, 0.75), O(3, 13.8, 15.4, 0.85)], { open: true, dk: (_i, j) => (j % 2 ? -0.09 : 0.04), back: dusk });
  for (const s of [-1, 1]) M.limb(`edge${s}`, gold, [[55, 6, 9.6, 0.5], [47, 9.2, 11.4, 0.55], [37, 8.6, 10.2, 0.6], [20, 11.6, 13, 0.75], [3, 13.8, 15.4, 0.85]].map(([z, r, h, o]) => [[Math.cos(o) * r + 0.2, s * Math.sin(o) * h, z] as V3, 0.8, 1.1] as const), X, 4);
  M.tube('sash', gold, [[[0.2, 0, 35.4], 8, 9.6], [[0.2, 0, 39.6], 8, 9.6]], 12, { cap: [false, false] });
  for (const [y, z] of [[1.6, 23], [3.4, 27]]) M.limb(`end${y}`, gold, [[[8.4, y * 0.5, 37], 1, 1.4], [[9.6, y, 30], 0.7, 1.7], [[9.8, y * 1.3, z], 0.6, 2]], X, 4);
  // two chains on his breast, a red stone
  for (const [d, n] of [[46, 0], [42.5, 1]]) M.limb(`chain${n}`, gold, [[[3, 6, 53.4], 0.6], [[7.6, 3.4, d + 2], 0.6], [[8.6, 0, d], 0.7], [[7.6, -3.4, d + 2], 0.6], [[3, -6, 53.4], 0.6]], X, 4);
  b.ball('stone', red, [9.2, 0, 41.6], [1.4, 0, 0], [0, 1.5, 0], [0, 0, 1.7], 3, 6);
  // his right hand out over the wares, palm up, the crystal turning over it; his left on the cloth of his table
  const wide = (S: string, s: V3, e: V3, w: V3): void => { M.limb(`arm${S}`, robe, [[s, 4.6], [lerp3(s, e, 0.6), 4.8], [e, 5]]); b.loft(`sleeve${S}`, dusk, along([{ p: lerp3(s, e, 0.9), x: 5, y: 4.6 }, { p: lerp3(e, w, 0.5), x: 6.6, y: 5, o: -1 }, { p: lerp3(e, w, 0.9), x: 8.6, y: 5.4, o: -3 }], [0, 0, 1], 8), { cap: [true, false], back: robe, dk: (_i, j) => (j % 2 ? -0.07 : 0.03) }); };
  const eR: V3 = [5, -15, 43], hR: V3 = [18, -14, 47.5], eL: V3 = [4, 14.5, 42], hL: V3 = [17, 11.5, 37];
  wide('R', [-0.6, -9.6, 52.6], eR, hR); wide('L', [-0.6, 9.6, 52.6], eL, hL);
  for (const [S, e, h] of [['R', eR, hR], ['L', eL, hL]] as const) { M.limb(`wrist${S}`, skin, [[lerp3(e, h, 0.6), 2.5], [lerp3(e, h, 0.94), 2.1]]); M.limb(`cuff${S}`, gold, [[lerp3(e, h, 0.82), 2.7], [lerp3(e, h, 0.9), 2.7]]); }
  M.hand('R', skin, hR, [1, 0.12, 0.1], [0, 0, -1], 0.35, 1, 1.05); M.hand('L', skin, hL, [1, -0.25, -0.35], [0.2, 0, 1], 0.25, 1, 1.05);
  const c: V3 = [20, -14, 57.5]; b.loft('crystal', light, [[0.3, -5.5], [2.9, 0.6], [0.3, 5.5]].map(([r, z]) => ring(add(c, [0, 0, z]), mul(X, r), mul(Y, r), 5, undefined, 20)));
  b.stuffs[light].paint = (_u, v) => [light, v < 0.35 ? 5 : v < 0.7 ? 4 : 3];
  b.glows.push({ a: add(c, [0, 0, -3]), b: add(c, [0, 0, 3]), r: 9, k: 1 });
  // HIS FACE, IN THE SHADOW of the cloth's deep fold: violet, never black; what the lamp just reaches: the bridge of the nose, a cheekbone, the edge of his beard
  M.limb('neck', skin, [[[-0.4, 0, 54], 3.8], [[0.2, 0, 59], 3.5]]);
  const P = M.head(dusk, [1.4, 0, 62.4], 6, 0.98, 0.1);
  M.limb('nose', dusk, [[P(5.3, 0, 1.6), 0.7], [P(7.5, 0, -1.6), 1.25], [P(5.6, 0, -2.2), 1]], Y, 5);
  M.limb('bridge', caught, [[P(6.4, -0.3, 1.2), 1.2], [P(8.6, -0.3, -1.4), 1.6]], Y, 4);
  M.limb('cheek', caught, [[P(5.4, -3, -1.9), 1, 1.1], [P(4.4, -4.6, -1.2), 0.9, 1]], [0, 0, 1], 4);
  const B = (z: number, a: number, y: number): V3[] => [[1, 0], [0.7, 0.7], [0, 1], [-0.1, 0], [0, -1], [0.7, -0.7]].map(([p, q]) => P(p * a, q * y, z));
  b.loft('beard', beard, [B(-2.8, 5.9, 5), B(-5.6, 7, 4.7), B(-9, 7.2, 3.3), B(-12, 6.8, 0.7)], { cap: [false, true] });
  for (const s of [-1, 1]) b.dot(P(5.6, s * 2.3, 0.6), light, 4, 'head', 0, 0, 3);
  // THE WOUND CLOTH: three turns of it, each over the last, the front one low over his brow as a deep fold; its end round his neck and down his back
  const T = (z: number, a: number, y: number, slant: number, k = 1): V3[] => ring(P(-0.4, 0, z), mul(X, a * k), mul(Y, y * k), 10).map((p, j) => add(p, [0, 0, Math.cos((j / 10) * 6.2832) * slant]) as V3);
  b.loft('wrap0', wrap, [T(3.6, 6.6, 6, 0.8), T(5, 7, 6.4, 0.8), T(7.6, 6, 5.8, 0.6), T(9, 4, 4, 0.4)], { cap: [false, true] });
  const roll = (name: string, z0: number, tilt: number, r: number, R0: number, w: number): void => { b.loft(name, wrap, Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832, o: V3 = [Math.cos(a), Math.sin(a) * w, 0], c0 = add(P(-0.4, 0, z0 + Math.sin(a + tilt) * 1.7), mul(o, R0)); return ring(c0, mul(norm(o), r * 0.8), [0, 0, r], 5); })); };
  roll('wrap1', 5.6, 0.6, 1.9, 6.6, 0.92); roll('wrap2', 8, 3.4, 1.8, 5.2, 0.94); roll('wrap3', 9.8, 0.4, 1.5, 3, 0.96);
  // (the fold over his brow: it stands out before his face and throws the shadow)
  const F = (o: number, z: number, w: number): V3[] => [-1, -0.5, 0, 0.5, 1].map((t) => P(o - Math.abs(t) * 4, t * w, z - Math.abs(t) * 1.6));
  b.loft('fold', wrap, [F(6.2, 7.4, 6.6), F(8.6, 6.2, 7), F(8.6, 4.4, 6.9), F(6, 4, 6)], { open: true, back: dusk });
  M.limb('drape', wrap, [[P(-3.4, 5.6, 2), 1.8, 1], [P(-3, 6.2, -4), 2.2, 1.1], [P(-1.4, 6.6, -10.4), 2, 1.2], [P(3, 0, -16), 1.7, 1.2], [P(-0.6, -6.6, -11), 1.9, 1.2], [P(-4.6, -5.4, -8), 2.2, 1.3]], [0, 0, 1], 6);
  M.limb('tail', wrap, [[P(-6, 2, 3), 1.4, 3], [P(-9, 2.6, -8), 1.3, 3.6], [P(-9.6, 3, -22), 1, 3.8], [P(-10, 3.4, -27), 0.8, 3]], X, 6);
}
function wordsmith(M: Man): void {
  const b = M.b, coat = b.stuff(cloth(BLUE, { takes: 0.75 })), cowl = b.stuff(cloth(COLDTEAL, { takes: 0.6 })), beard = b.stuff(cloth(SNOWY, { lift: 0.05, takes: 0.3 })), skin = b.stuff(cloth(HIDE, { least: 1, lift: -0.02, takes: 0.45 })), shade = b.stuff({ ramp: DUSK, gain: 0.8, lift: -0.1, takes: 0.5 }), light = b.stuff({ ramp: LIGHT, glows: true, takes: 0 }), belt = b.stuff(cloth(BOOT)), boot = b.stuff(cloth(BOOT));
  /** His runes: strokes of light laid on the coat. */
  const rune = (at: V3, out: V3, k: number, n: number): void => { const o = norm(out), w = norm(cross([0, 0, 1], o)), P = (u: number, v: number): V3 => add(at, add(mul(w, u * k), add([0, 0, v * k], mul(o, 0.7)))); const L = [[[0, 3, 1.8, 0], [1.8, 0, 0, -3], [0, -3, -1.8, 0], [-1.8, 0, 0, 3]], [[-2, 0.4, 0, 3], [0, 3, 2, 0.4], [-0.1, -1.6, 0.1, -1.9]], [[-1.9, 2.6, 1.9, -2.6], [1.9, 2.6, -1.9, -2.6]]][n % 3]; L.forEach(([a, c, d, e], i) => M.limb(`rune${at[2]}${at[1]}${i}`, light, [[P(a, c), 0.55], [P(d, e), 0.55]], o, 4)); };
  M.boot('L', boot, [6, 4.2, 0], 8, 9, 5); M.boot('R', boot, [5, -4.6, 0], -10, 9, 5);
  // the long coat, buttoned to the belt, open below it; deep folds behind
  M.tube('under', shade, [[[0, 0, 2], 9, 9.6, 0.06], [[0, 0, 34], 6.6, 8, 0.02]], 10);
  const C = (z: number, r: number, h: number, open: number, x = 0): V3[] => Array.from({ length: 11 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 10; return [Math.cos(a) * r + x, Math.sin(a) * h, z + (z < 6 ? ((j % 2) * 1.8) : 0)] as V3; });
  b.loft('skirt', coat, [C(37, 7.4, 8.8, 0.1), C(28, 9, 10.4, 0.2), C(14, 11.6, 12.8, 0.3), C(1.6, 14, 15.2, 0.36, -0.8)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  M.tube('chest', coat, [[[0, 0, 35], 7.6, 8.8], [[0.4, 0, 46], 8, 10.2, 0.02], [[-1.4, 0, 53], 7, 10.4], [[-2, 0, 56.5], 4.4, 6]], 10, { turn: 18 });
  M.tube('belt', belt, [[[0, 0, 35], 8.4, 9.7], [[0, 0, 38], 8.4, 9.7]], 10, { cap: [false, false], turn: 18 });
  // runes: down both fronts of the skirts, one on the nearer sleeve
  for (const [z, n] of [[27, 0], [18, 1], [8.5, 2]] as const) for (const s of [-1, 1]) { const t = (37 - z) / 35, a = s * (0.62 + t * 0.22), r = 7.8 + t * 6.2, h = 9 + t * 6.2; rune([Math.cos(a) * r, Math.sin(a) * h, z], [Math.cos(a), Math.sin(a), 0], 1.1, n + (s > 0 ? 1 : 0)); }
  // the mantle on his shoulders, the hood up: short, heavy, its peak hanging down his back
  b.loft('mantle', cowl, [[57, 5, 6.2], [54, 8.4, 11.4], [48.5, 10.4, 13.8], [44.6, 11, 14.6]].map(([z, d, h]) => ring([-1.6, 0, z], mul(X, d), mul(Y, h), 12, (_, j) => 1 + (z < 50 ? 0.05 : 0) * (j % 2 ? -1 : 1))), { cap: [true, false], back: shade });
  // his arms before him: the right cupped under a small rune, the left over it, writing
  const arm = (S: string, s: V3, e: V3, h: V3): void => { M.limb(`arm${S}`, coat, [[s, 4.6], [e, 4.6]]); b.loft(`sleeve${S}`, shade, along([{ p: lerp3(s, e, 0.86), x: 4.8, y: 4.6 }, { p: lerp3(e, h, 0.45), x: 5.4, y: 4.6, o: -0.6 }, { p: lerp3(e, h, 0.8), x: 6.6, y: 4.8, o: -2 }], [0, 0, 1], 8), { cap: [true, false], back: coat }); M.limb(`wrist${S}`, skin, [[lerp3(e, h, 0.6), 2.3], [lerp3(e, h, 0.95), 2]]); };
  const eR: V3 = [3.5, -15.5, 41], hR: V3 = [15.5, -12, 41.5], eL: V3 = [3, 16, 41], hL: V3 = [14, 13.5, 47];
  arm('R', [-1.4, -10, 52], eR, hR); arm('L', [-1.4, 10, 52], eL, hL);
  M.hand('R', skin, hR, [0.86, 0.5, 0.05], [0, 0.1, -1], 0.4, 1, 1.05); M.hand('L', skin, hL, [0.8, -0.6, 0.1], [0.1, 0.1, 1], 0.45, 1, 1.05);
  const g: V3 = [20, -9.5, 48.5]; rune(g, [1, 0.2, 0], 1.25, 0); b.glows.push({ a: add(g, [0, 0, -2]), b: add(g, [0, 0, 2]), r: 11, k: 1.2 });
  // (the ring at his feet)
  b.glows.push({ a: [14, 16, -4], b: [14, -16, -4], r: 13, k: 0.95 });
  // his face, old: brow, a long nose, the beard to his belt
  const P = M.head(skin, [2.2, 0, 61.4], 0, 0.94, -0.14);
  M.limb('nose', skin, [[P(5.2, 0, 1.8), 0.8], [P(8, 0, -1.8), 1.3], [P(5.8, 0, -2.4), 1]], Y, 5);
  for (const s of [-1, 1]) { M.limb(`brow${s}`, beard, [[P(6.1, s * 0.9, 2), 0.8], [P(5.4, s * 4, 2), 0.9]], [0, 0, 1], 4); b.dot(P(5.6, s * 2.3, 0.3), light, 4, 'head', 0, 0, 3); }
  const B = (c: V3, a: number, y: number): V3[] => [[1, 0], [0.7, 0.6], [0, 1], [-0.5, 0.5], [-0.5, -0.5], [0, -1], [0.7, -0.6]].map(([p, q]) => add(c, [p * a, q * y, 0]));
  b.loft('beard', beard, [B(P(1.6, 0, -1.8), 5, 5.2), B(P(3, 0, -6), 5.6, 5.8), B([9.6, 0, 49], 4.4, 6.2), B([10.8, 0.2, 41.5], 3.6, 5), B([11, 0.6, 33.5], 1.8, 1.4)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.08 : 0.05) });
  for (const s of [-1, 1]) M.limb(`lip${s}`, beard, [[P(6.8, 0, -3.4), 1.2], [P(6.4, s * 3, -5), 1.3], [P(6, s * 4.4, -9.5), 0.6]], [0, 0, 1], 5);
  // (the hood: open round his face, its edge thick, a little light under it)
  const H = (x: number, z: number, y: number, hi: number, lo: number): V3[] => [-150, -112, -72, -36, 0, 36, 72, 112, 150].map((d) => { const a = (d * Math.PI) / 180, c = Math.cos(a); return P(x + (c < 0 ? 0.6 : 0) - Math.max(0, -c) * 2, Math.sin(a) * y, z + (c > 0 ? c * hi : c * lo)); });
  b.loft('hood', shade, [H(4.2, -0.6, 6.2, 7, 7), H(4.8, -0.6, 7.6, 8.8, 9), H(0.6, -0.4, 8.4, 9.6, 9.6), H(-5, -1, 7.4, 8, 9), H(-9, -4, 3.6, 3.6, 5)], { open: true, back: cowl });
  M.limb('peak', cowl, [[P(-7.4, 0, 1), 4.2], [P(-11, 0, -5), 3.2], [P(-12, 0, -12), 1.6]], Y, 6);
}
function stranger(M: Man): void {
  const b = M.b, coat = b.stuff(cloth(COAT)), cape = b.stuff(cloth(CLOAK, { seam: 1 })), skin = b.stuff(cloth(ramp7('#1c1440', '#2a2154', '#40346a', '#5c4c80', '#80709c', '#a89cbc', '#d8d4e0'), { least: 1 })), shade = b.stuff({ ramp: ramp7('#120e2c', '#181336', '#1f1942', '#282050', '#322a5e', '#443c74', '#5c568c'), gain: 0.7, lift: -0.16, takes: 0 }), leather = b.stuff(cloth(CLOAK, { lift: 0.01 })), scarf = b.stuff(cloth(ramp7('#160a2c', '#220e36', '#341442', '#4a1c4c', '#642c58', '#844468', '#b07888'))), gold = b.stuff(cloth(GOLD, { lift: 0.05 })), hose = b.stuff(cloth(CLOAK, { lift: -0.07, edge: true })), silver = b.stuff({ ramp: SNOWY, takes: 0 }), boot = b.stuff(cloth(MOONED, { lift: -0.05, edge: true, paint: (_u, _v, k, q) => (q[0] > 15.5 && q[2] < 6 ? Math.min(6, k + 3) - k : 0) })), cold = b.stuff({ ramp: SNOWY, takes: 0, paint: (_u, _v, k) => 4 - k });
  // HE LEANS: his shoulders on the wall behind him (22 back), his feet well out from it, one crossed over the other at the ankle, both on the floor
  const at = (z: number): number => 7 - (z / 56) * 21; // (how far forward his middle line is)
  M.boot('L', boot, [7, 3, 0], 6, 11, 9, 3.6); M.boot('R', boot, [12.5, 4.8, 0], 24, 11, 9, 3.6);
  M.limb('legL', hose, [[[at(20) + 2, 4.6, 20], 4.8], [[at(35), 4.4, 34], 6]]); M.limb('legR', hose, [[[at(20) + 6.5, 0.6, 20], 4.8], [[at(35) + 1, -4, 34], 6]]);
  M.limb('shaftL', boot, [[[7, 3, 5], 3.6], [[at(12) + 2.2, 4, 13], 4.2], [[at(20) + 2, 4.6, 20], 5.2]]); M.limb('shaftR', boot, [[[12.5, 4.6, 5], 3.6], [[at(12) + 7.4, 3, 13], 4.2], [[at(20) + 6.5, 0.6, 20], 5.2]]);
  // (one cold edge of the moon down the shin that is nearer to it)
  M.limb('shine', cold, [[[at(20) + 11.6, 0.2, 20], 0.5], [[at(12) + 11.8, 2.4, 13], 0.55], [[16, 4.4, 6.4], 0.5]], X, 4);
  // a long coat, belted; its skirts hang straight down from him, open over his knees
  const S = (z: number, x: number, r: number, h: number, open: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 8; return [Math.cos(a) * r + x, Math.sin(a) * h, z + (z < 14 ? (j % 2) * 2 : 0)] as V3; });
  b.loft('skirt', coat, [S(38, at(38), 7, 9, 0.12), S(27, at(29) - 1, 8.6, 11, 0.5), S(10, at(20) - 4, 9.4, 13.6, 0.85)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.04) });
  M.tube('trunk', coat, [[[at(35), 0, 35], 7, 9], [[at(45), 0, 45], 7.8, 10.2], [[at(52), 0, 52], 6.6, 10.6], [[at(56), 0, 55.6], 4.4, 6.4]], 10, { turn: 18 });
  M.tube('belt', leather, [[[at(36), 0, 36], 7.8, 9.8], [[at(38.4), 0, 38.4], 7.8, 9.8]], 10, { cap: [false, false], turn: 18 }); b.block('buckle', gold, [at(37) + 8, 0, 37.2], [0.5, 0, 0], [0, 1.8, 0], [0, 0, 1.6]);
  // the cloak off his shoulders, down behind him to the floor
  const K = (z: number, x: number, r: number, h: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = 1.15 + ((Math.PI * 2 - 2.3) * j) / 7; return [Math.cos(a) * r + x, Math.sin(a) * h, z] as V3; });
  b.loft('cloak', cape, [K(56, at(56), 6.4, 9), K(50, at(50) - 0.5, 9, 12.8), K(34, at(38), 9.6, 13.4), K(14, at(26), 10.4, 14), K(2, at(20) - 1, 11, 14.4)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  // his arms folded, one hand tucked away, the other on his sleeve
  const c = at(46), arm = (n: string, s: V3, e: V3, h: V3, r: number): void => { M.limb(`up${n}`, coat, [[s, r], [lerp3(s, e, 0.6), r], [e, r - 0.2]]); M.limb(`fore${n}`, coat, [[e, r - 0.2], [lerp3(e, h, 0.5), r - 0.4], [h, r - 1.2]], [0, 0, 1]); M.limb(`brace${n}`, leather, [[lerp3(e, h, 0.42), r + 0.1], [lerp3(e, h, 0.86), r - 0.5]], [0, 0, 1]); };
  arm('L', [at(52), 10.6, 52], [c + 5, 14.6, 41.5], [c + 11.6, -4, 44.4], 4.4); arm('R', [at(52), -10.6, 52], [c + 5, -14.6, 41], [c + 9.6, 4, 41], 4.4);
  M.hand('L', skin, [c + 11.6, -6.8, 45], [0, -1, 0.05], [1, 0, 0.35], 0.55, 1, 1.05);
  // the hood over his eyes; under it, where the moon comes, a cheek, a jaw, the corner of his mouth
  M.limb('neck', shade, [[[at(55), 0, 54], 3.8], [[at(59) + 1.6, 0, 59], 3.6]]);
  M.limb('scarf', scarf, [[[at(55) + 6, 4, 55], 2.2], [[at(55) + 7.4, 0, 53.4], 2.6], [[at(55) + 5.6, -5, 55.4], 2.3], [[at(55) - 1, -7, 57.4], 2.2], [[at(55) - 5, 0, 58], 2.2], [[at(55) - 1, 7, 57.4], 2.2], [[at(55) + 6, 4, 55.4], 2.2]], [0, 0, 1], 5);
  const P = M.head(shade, [at(63) + 4, 0, 62], -14, 0.96, -0.2);
  // (the hood is cloth: a crease over his brow, a heavy fold down its side, its end on his back)
  M.limb('crease', cape, [[P(3.4, -7.4, -8), 1.1], [P(6.2, -6.8, 0), 1.2], [P(8, -3, 5), 1.2], [P(8.4, 0, 6), 1.2], [P(8, 3, 5), 1.2], [P(6.2, 6.8, 0), 1.2], [P(3.4, 7.6, -8), 1.3]], [0, 0, 1], 4);
  M.limb('hang', cape, [[P(-6, 2, 1), 4], [P(-10, 2.6, -6), 3.4], [P(-11, 3, -13), 1.8]], Y, 6);
  M.limb('nose', shade, [[P(5.2, 0, 1.4), 0.7], [P(7.4, 0, -1.8), 1.2], [P(5.6, 0, -2.4), 0.9]], Y, 5);
  b.loft('jaw', skin, [[-4.2, 4.9, 3.6], [-5.6, 4.8, 3.2], [-7, 4.4, 2]].map(([z, a, y]) => [[0.98, 0.42], [0.55, 0.9], [-0.2, 1.05], [-0.2, -1.05], [0.55, -0.9], [0.98, -0.42]].map(([p, q]) => P(p * a + 0.5, q * y, z))), { cap: [false, true] });
  for (const s of [-1, 1]) b.dot(P(5.7, s * 2.1, 0.4), silver, 4, 'head', 0, 0, 3);
  const H = (x: number, z: number, y: number, hi: number, lo: number): V3[] => [-148, -108, -70, -34, 0, 34, 70, 108, 148].map((d) => { const a = (d * Math.PI) / 180, k = Math.cos(a); return P(x + Math.max(0, k) * 1.8 - Math.max(0, -k) * 2.4, Math.sin(a) * y, z + (k > 0 ? k * hi : k * lo)); });
  b.loft('hood', shade, [H(4.6, -1.4, 5.8, 5.2, 9), H(6, -1.2, 7.6, 7, 11.4), H(0.8, -0.4, 8.6, 9, 11.4), H(-4.6, -1, 7.8, 7.8, 10), H(-8, -3.6, 4, 4, 5)], { open: true, back: cape });
}
const MADE: Record<Folk, (M: Man) => void> = { armourer, mystic, wordsmith, stranger };
/** One of them, standing: his picture, and where the floor under him is in it. */
export function paintFolk(who: Folk): FolkPicture {
  const { w, h, ax, ay } = FOLK_CANVAS, M = new Man(), { spin, from } = HOW[who];
  MADE[who](M);
  const t0 = turnedStage(stage('front', ax, ay, { w, h }), spin), s = (p: V3): V3 => mul(p, SIZE), st = { ...t0, at: (p: V3) => t0.at(s(p)), near: (p: V3) => t0.near(s(p)) };
  return { px: paint7(M.b, st, [], w, h, null, null, from).px, ax, ay };
}
