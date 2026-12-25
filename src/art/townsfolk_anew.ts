// THE TOWN'S FOUR PEOPLE PAINTED ANEW, with the tool under the new heroes (anew_solid.ts): solids of flat pieces, seven tones a stuff, each in THE LIGHT HE
// STANDS IN (`from`: the forge, his lamp, the ring at his feet, the moon at his window). Who each of them is does not change (docs/mockups/townsfolk/README.md
// has the owner's word on each); the outline and the paint do. A POSE is numbers (`Pose`): where hands, head, hips are, and how far he is turned; how it goes on in time is
// townsfolk_anew_moves.ts; baked by tools/town_folk_bake.ts, shown by godot/scripts/town_folk.gd. EACH IS TRULY TURNED, never mirrored.
//   Space: x before him, y to his left, z up, in picture dots of depth (drawn at SIZE: as tall as the new heroes). `spin`: how he is turned (0 to the lower
//   right, -90 to the lower left). The floor point under him is at (AX, AY) of the picture.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB, Stuff } from './anew_solid';
import { stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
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
/** What a pose is made of. Places are in his own space; angles in degrees. Nothing told: how he stands. */
export interface Pose {
  /** Turned about where he stands, from the way he works. */
  spin?: number;
  /** Breath, 0 out to 1 in. */
  br?: number;
  /** His weight, -1 on his right foot to 1 on his left; how far he leans forward from the hips. */
  sway?: number; lean?: number;
  /** His head: to his left, down. */
  yaw?: number; nod?: number;
  /** His hands, where their palms are; which way each points and looks, and how far shut. */
  L?: V3; R?: V3; Lto?: V3; Rto?: V3; Lup?: V3; Rup?: V3; Lshut?: number; Rshut?: number;
  /** What he holds, by who he is: the smith's hammer (`tool`, the way its head points from his hand), his tongs' far end (`tip`, none: he has none in hand) and whether the iron is in them;
   *  the mystic's crystal (how high over his palm, how far round) and a bottle in his left hand; the wordsmith's rune (how much of it is drawn, where, how big). */
  tool?: V3; tip?: V3 | null; iron?: boolean; up?: number; round?: number; bottle?: number | null; rune?: number; runeAt?: V3; runeBig?: number;
  /** The stranger's eyes: to his left, -1 to 1; shut. */
  eyes?: number; shut?: boolean;
  /** The hem's and the cloth's swing. */
  hem?: number;
}
/** Where an elbow is between a shoulder and a hand, bent toward `pole`. */
function elbow(s: V3, h0: V3, a: number, b: number, pole: V3): [V3, V3] {
  let to = sub(h0, s), d = len(to);
  if (d > (a + b) * 0.995) { to = mul(to, ((a + b) * 0.995) / d); d = len(to); }
  const u = norm(to), k = (a * a - b * b + d * d) / (2 * d), w = Math.sqrt(Math.max(0, a * a - k * k)), q = norm(sub(pole, mul(u, dot(pole, u))));
  return [add(add(s, mul(u, k)), mul(q, w)), add(s, to)];
}
type Sitting = { spin: number; from: V3 };
const HOW: Record<Folk, Sitting> = {
  armourer: { spin: -90, from: [0.5, 0.75, 0.32] },
  mystic: { spin: -90, from: [-0.62, 0.55, 0.42] },
  wordsmith: { spin: -90, from: [-0.55, 0.62, 0.3] },
  stranger: { spin: 0, from: [0.72, 0.12, 0.68] },
};
/** The light each stands in where he is not in the first town (picture: right, toward the eye, up): in the camp the smith has his field forge behind his right shoulder, the mystic the
 *  lamps of his wagon, the stranger the street lamp before him; the ring lies round the wordsmith as it does everywhere. */
const LIT_AT: Record<string, Partial<Record<Folk, V3>>> = {
  camp: { armourer: [0.64, 0.45, 0.42], mystic: [0.62, 0.52, 0.4], stranger: [0.62, 0.2, 0.74] },
  rim: { stranger: [0.62, 0.2, 0.74] },
};
let litAt: Partial<Record<Folk, V3>> = {};
export const standIn = (place: string): void => { litAt = LIT_AT[place] ?? {}; };
function armourer(M: Man, p: Pose): void {
  const b = M.b, skin = b.stuff(cloth(HIDE, { least: 1, seam: 1 })), shirt = b.stuff(cloth(TEALS)), leather = b.stuff(cloth(APRON, { edge: true })), hose = b.stuff(cloth(HOSE)), boot = b.stuff(cloth(BOOT)), beard = b.stuff(cloth(PALE, { seam: 0.6, lift: 0.07, whole: 3 })), steel = b.stuff(cloth(STEEL, { spark: 10, takes: 0 })), wood = b.stuff(cloth(BOOT, { takes: 0 })), hot = b.stuff({ ramp: HOT, glows: true, takes: 0, paint: (u) => [hotN, u > 0.75 ? 2 : u > 0.55 ? 3 : 5] }), ink = b.stuff({ ramp: INK });
  const hotN = hot;
  const br = p.br ?? 0, sw = (p.sway ?? 0) * 1.6, ln = p.lean ?? 0, up = (v: V3): V3 => [v[0] + Math.max(0, v[2] - 30) * ln * 0.4, v[1] + sw * Math.min(1, v[2] / 34), v[2] + (v[2] > 40 ? br * 0.7 : 0) - Math.max(0, v[2] - 30) * Math.abs(ln) * 0.08];
  // his legs apart, his weight on the left
  M.boot('L', boot, [3, 8.5, 0], 18, 12.5, 8, 4.4); M.boot('R', boot, [-6, -8.5, 0], -28, 12.5, 8, 4.4);
  M.limb('shinL', hose, [[[3, 8.5, 5], 4.2], [[4, 8.2 + sw * 0.5, 18], 5.6], [[1, 6.5 + sw, 33], 7.4]]);
  M.limb('shinR', hose, [[[-6, -8.5, 5], 4.2], [[-3.5, -8.4 + sw * 0.5, 18], 5.6], [[-0.5, -6.5 + sw, 33], 7.4]]);
  // a barrel of a man
  M.tube('trunk', shirt, [[up([0, 0, 29]), 9.4, 10.6], [up([1.2, 0, 37]), 11.4 + br * 0.5, 12.2 + br * 0.3, 0.02], [up([1, 0, 45]), 10.6 + br * 0.5, 12.6, 0.02], [up([0, 0, 52]), 8.6, 12.8], [up([-0.6, 0, 56.4]), 5, 7.4]], 10, { turn: 18 });
  // the apron: over his breast, tied behind, to his shins, one great fold down it, a burnt corner
  const A = (z: number, r: number, h: number, w: number, o = 0): V3[] => [-1, -0.62, -0.22, 0.22, 0.62, 1].map((t, j) => { const a = t * w; return up([1.2 + Math.cos(a) * r + o + (z > 30 ? br * 0.5 : 0) + (j % 2 ? 0.7 : -0.2) * (z < 30 ? 1.5 : 0.4) + (z < 26 ? (p.hem ?? 0) * (26 - z) * 0.1 : 0), Math.sin(a) * h, z + (z < 20 ? (j === 1 ? 2.5 : j % 2) : 0)]); });
  b.loft('apron', leather, [A(52, 9.4, 11.6, 0.62), A(45.5, 11.6, 13.6, 0.85), A(37.5, 12.6, 13.4, 1.3), A(30, 11.4, 12.8, 1.35), A(22, 11.8, 13.2, 1.2, 0.8), A(13, 11.6, 13.8, 1.1, 1.6)], { open: true });
  M.tube('belt', boot, [[up([1.2, 0, 35.6]), 12.9, 13.8], [up([1.2, 0, 38.2]), 13.1 + br * 0.4, 13.9]], 10, { cap: [false, false], turn: 18 });
  for (const s of [-1, 1]) M.limb(`strap${s}`, leather, [[up([9.2, s * 6, 51]), 0.9, 1.5], [up([3.4, s * 6.6, 57]), 0.9, 1.5], [up([-5, s * 5, 55]), 0.9, 1.5]], [0, 0, 1], 4);
  // HIS ARMS: a short sleeve rolled over the elbow's upper half, a bare forearm like a ham, a fist on what it holds
  const arm = (S: 'L' | 'R', s0: V3, h0: V3, pole: V3, to: V3, back: V3, shut: number): V3 => {
    const s = up(s0), [e, h] = elbow(s, h0, 15.5, 17, pole), k = S === 'L' ? 1 : -1, in0 = add(s, [-0.6, -k * 2.6, 1.2]);
    M.limb(`sleeve${S}`, shirt, [[in0, 4.6], [lerp3(s, e, 0.14), 5.8], [lerp3(s, e, 0.6), 5.3]], X, 8); M.limb(`cuff${S}`, shirt, [[lerp3(s, e, 0.5), 5.9], [lerp3(s, e, 0.72), 5.8]], X, 8);
    M.limb(`upper${S}`, skin, [[lerp3(s, e, 0.6), 4.7], [e, 4.6]], X, 8);
    M.limb(`fore${S}`, skin, [[e, 4.8], [lerp3(e, h, 0.35), 4.7], [lerp3(e, h, 0.9), 2.9]], [0, 0, 1]);
    M.hand(S, skin, h, to, back, shut, 1, 1.25);
    return h;
  };
  const tip = p.tip === undefined ? ([43, 5, 32.5] as V3) : p.tip, hL = arm('L', [-0.5, 11.4, 53.4], p.L ?? [20, 11, 37.5], [0.1, 0.55, -1], p.Lto ?? [0.4, -1, -0.35], p.Lup ?? [0.7, 0.2, 0.7], p.Lshut ?? 1);
  if (tip) {
    const w = norm(sub(tip, hL)), side = norm(cross(w, [0, 0, 1])), P = (a: number, y: number): V3 => add(add(hL, mul(w, a)), mul(side, y)), L = len(sub(tip, hL));
    for (const s of [-1, 1]) M.limb(`tongs${s}`, steel, [[P(-6, 1.8 * s), 0.8], [P(L * 0.62, 0.2 * s), 0.9], [P(L - 3, -1.6 * s), 0.9], [P(L, -0.5 * s), 0.7]], [0, 0, 1], 4);
    // (the iron: white at its end, held across the jaws)
    if (p.iron) { const c = add(tip, mul(w, 1.5)), q = norm(add(mul(side, 1), mul(w, 0.35))); b.block('iron', hot, add(c, mul(q, -4)), mul(q, 9), mul(norm(cross(q, [0, 0, 1])), 1.5), [0, 0, 1.4]); b.glows.length = 0; }
  }
  const way = norm(p.tool ?? ([0.9, 0.3, 0.05] as V3)), hR = arm('R', [-1, -11.4, 53.4], p.R ?? [12, -13, 36], [-0.25, -0.8, -0.35], p.Rto ?? norm(cross(way, [0, -1, 0.2])), p.Rup ?? [0.3, -1, 0.2], p.Rshut ?? 1);
  const end = add(hR, mul(way, 15));
  M.limb('haft', wood, [[add(hR, mul(way, -5)), 1.2], [end, 1.3]], [0, 1, 0], 5);
  // (the hammer's face is square to its way: down as it strikes)
  const hx = norm(cross([0, 1, 0.12], way)), hy = norm(cross(way, hx)); b.block('hammer', steel, end, mul(hx, 6), mul(hy, 3.1), mul(way, 3.1)); b.block('hammerband', wood, end, mul(hx, 1.2), mul(hy, 3.5), mul(way, 3.5));
  // his head, bald, bent to the work; brows, a broken nose, ears; the beard to the middle of his breast
  M.limb('neck', skin, [[up([-0.4, 0, 54]), 5.4], [up([1, 0, 59]), 4.8]]);
  const P = M.head(skin, up([2.4 + (p.nod ?? 7) * 0.06, 0.2, 63.6 - (p.nod ?? 7) * 0.05]), (p.yaw ?? -10), 1.06, -(p.nod ?? 7) / 57);
  M.limb('nose', skin, [[P(5.2, 0, 1.6), 0.9], [P(7.6, 0, -1.5), 1.5], [P(5.6, 0, -2.2), 1.2]], Y, 5);
  for (const s of [-1, 1]) { M.limb(`brow${s}`, beard, [[P(6, s * 0.8, 1.9), 0.9], [P(5.2, s * 3.8, 2.3), 0.9], [P(2.8, s * 5, 1.4), 0.6]], [0, 0, 1], 4); M.limb(`ear${s}`, skin, [[P(-0.8, s * 5.3, 1.6), 1.5, 0.9], [P(-0.5, s * 5.4, -1.8), 1.1, 0.8]], X, 5); for (const e of [0, 0.7]) b.dot(P(5.7, s * (2 + e), 0.3), ink, 1, 'head', 0, 0, 4); }
  // (in five locks from his cheeks down, the longest in the middle, each lying over the next)
  const lock = (n: string, y0: number, y1: number, y2: number, z: number, a: number, w: number): void => M.limb(`beard${n}`, beard, [[P(3.4 + a * 0.2, y0, -2.2), 1.6, w], [P(6 + a, y1, -7.5), 2.2, w * 1.15], [P(7.4 + a, (y1 + y2) / 2, (z - 7.5) / 2 - 2), 2, w], [P(8 + a, y2, z), 0.6, w * 0.3]], X, 6);
  lock('A', -5, -7, -5.4, -17, -1.6, 2.6); lock('B', 5, 7, 5.6, -17.5, -1.6, 2.6); lock('C', -2.8, -3.8, -2.8, -23, 0, 2.8); lock('D', 2.8, 3.8, 2.6, -24, 0, 2.8); lock('E', 0, 0, -0.4, -28, 0.9, 2.8);
  for (const s of [-1, 1]) M.limb(`lip${s}`, beard, [[P(7, 0, -3.2), 1.4], [P(6.4, s * 3.2, -4.4), 1.5], [P(4.6, s * 5.4, -7.4), 0.7]], [0, 0, 1], 5);
}
function mystic(M: Man, p: Pose): void {
  const b = M.b, robe = b.stuff(cloth(VIOLET)), gold = b.stuff(cloth(GOLD, { seam: 0.5, spark: 8 })), skin = b.stuff(cloth(BROWN, { least: 2 })), dusk = b.stuff({ ramp: DUSK, gain: 0.8, lift: -0.16, takes: 0.25 }), wrap = b.stuff(cloth(SAND, { seam: 0.9 })), beard = b.stuff({ ramp: DUSK, gain: 1.7, lift: 0.0, takes: 0, seam: 0.8 }), light = b.stuff({ ramp: LIGHT, glows: true, takes: 0 }), caught = b.stuff(cloth(BROWN, { lift: 0.2, least: 4, takes: 0 })), red = b.stuff({ ramp: ramp7('#3a0a2a', '#6a1030', '#a01c38', '#d03844', '#f06a5a', '#ffaa90', '#ffe0d0'), takes: 0 });
  const br = p.br ?? 0, sw = (p.sway ?? 0) * 1.5, ln = p.lean ?? 0, hm = p.hem ?? 0, up = (v: V3): V3 => [v[0] + Math.max(0, v[2] - 24) * ln * 0.4 + (v[2] < 24 ? hm * (24 - v[2]) * 0.05 : 0), v[1] + sw * Math.min(1, v[2] / 34), v[2] + (v[2] > 40 ? br * 0.7 : 0)];
  // the robe to the floor, five great folds; an over-robe open before, its edges gold
  M.tube('robe', robe, [[up([0, 0, 0.5]), 12, 13, 0.1], [up([0, 0, 16]), 9.8, 11, 0.09], [up([0, 0, 32]), 7.6, 8.8, 0.05], [up([0.3, 0, 38]), 7, 8.4, 0.02], [up([0.3, 0, 47]), 7.8, 10, 0.02], [up([-0.3, 0, 53]), 6.4, 10.4], [up([-0.6, 0, 56.4]), 3.8, 5.4]], 12);
  const O = (z: number, r: number, h: number, open: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 8; return up([Math.cos(a) * r - 0.4 + (z > 40 ? br * 0.4 : 0), Math.sin(a) * h, z + (z < 6 ? (j % 2) * 1.6 : 0)]); });
  b.loft('over', robe, [O(55, 6, 9.6, 0.5), O(47, 9.2, 11.4, 0.55), O(37, 8.6, 10.2, 0.6), O(20, 11.6, 13, 0.75), O(3, 13.8, 15.4, 0.85)], { open: true, dk: (_i, j) => (j % 2 ? -0.09 : 0.04), back: dusk });
  for (const s of [-1, 1]) M.limb(`edge${s}`, gold, [[55, 6, 9.6, 0.5], [47, 9.2, 11.4, 0.55], [37, 8.6, 10.2, 0.6], [20, 11.6, 13, 0.75], [3, 13.8, 15.4, 0.85]].map(([z, r, h, o]) => [up([Math.cos(o) * r + 0.2, s * Math.sin(o) * h, z]), 0.8, 1.1] as const), X, 4);
  M.tube('sash', gold, [[up([0.2, 0, 35.4]), 8, 9.6], [up([0.2, 0, 39.6]), 8, 9.6]], 12, { cap: [false, false] });
  for (const [y, z] of [[1.6, 23], [3.4, 27]]) M.limb(`end${y}`, gold, [[up([8.4, y * 0.5, 37]), 1, 1.4], [up([9.6, y + hm * 0.5, 30]), 0.7, 1.7], [up([9.8, y * 1.3 + hm * 1.4, z]), 0.6, 2]], X, 4);
  // two chains on his breast, a red stone
  for (const [d, n] of [[46, 0], [42.5, 1]]) M.limb(`chain${n}`, gold, [[up([3, 6, 53.4]), 0.6], [up([7.6, 3.4, d + 2]), 0.6], [up([8.6, 0, d]), 0.7], [up([7.6, -3.4, d + 2]), 0.6], [up([3, -6, 53.4]), 0.6]], X, 4);
  b.ball('stone', red, up([9.2, 0, 41.6]), [1.4, 0, 0], [0, 1.5, 0], [0, 0, 1.7], 3, 6);
  // his right hand out over the wares, palm up, the crystal turning over it; his left on the cloth of his table
  const wide = (S: string, s: V3, e: V3, w: V3): void => { M.limb(`arm${S}`, robe, [[s, 4.6], [lerp3(s, e, 0.6), 4.8], [e, 5]]); b.loft(`sleeve${S}`, dusk, along([{ p: lerp3(s, e, 0.9), x: 5, y: 4.6 }, { p: lerp3(e, w, 0.5), x: 6.6, y: 5, o: -1 }, { p: lerp3(e, w, 0.9), x: 8.6, y: 5.4, o: -3 }], [0, 0, 1], 8), { cap: [true, false], back: robe, dk: (_i, j) => (j % 2 ? -0.07 : 0.03) }); };
  const reach = (S: 'L' | 'R', h0: V3, to: V3, back: V3, shut: number): V3 => {
    const k = S === 'L' ? 1 : -1, s = up([-0.6, k * 9.6, 52.6]), [e, h] = elbow(s, h0, 13.5, 15.5, [-0.3, k * 0.75, -0.7]); wide(S, s, e, h);
    M.limb(`wrist${S}`, skin, [[lerp3(e, h, 0.6), 2.5], [lerp3(e, h, 0.96), 2.1]]); M.limb(`cuff${S}`, gold, [[lerp3(e, h, 0.82), 2.7], [lerp3(e, h, 0.9), 2.7]]); M.hand(S, skin, h, to, back, shut, 1, 1.05); return h;
  };
  const hR = reach('R', p.R ?? [18, -14, 47.5], p.Rto ?? [1, 0.12, 0.1], p.Rup ?? [0, 0, -1], p.Rshut ?? 0.35), hL = reach('L', p.L ?? [17, 11.5, 37], p.Lto ?? [1, -0.25, -0.35], p.Lup ?? [0.2, 0, 1], p.Lshut ?? 0.25);
  if (p.bottle !== undefined && p.bottle !== null) {
    // (a bottle by its neck, what is in it lagging behind the hand by so many degrees)
    const o = add(hL, [1.6, -0.6, 0.6]), tl = (p.bottle * Math.PI) / 180, ax: V3 = norm([Math.sin(tl) * 0.4, Math.sin(tl) * 0.5, 1]), at = (z: number): V3 => add(o, mul(ax, z)), g1 = b.stuff({ ramp: SNOWY, takes: 0, gain: 1.2 }), wine = b.stuff({ ramp: ramp7('#3a0f3e', '#64184e', '#9a2a5c', '#d04a68', '#f47a7a', '#ffb494', '#ffe6c8'), takes: 0, paint: (_u, v, t) => (v > 0.55 ? 1 : 0) + Math.max(0, 3 - t) });
    b.loft('glass', wine, [[-7.4, 2.4], [-6.2, 3.7], [-2.6, 3.7], [-0.8, 2.6]].map(([z, r]) => ring(at(z), mul(X, r), mul(Y, r), 7)), { cap: [true, true] });
    b.loft('neckglass', g1, [[-0.8, 2.6], [0.6, 1.2], [3.6, 1.2], [4.2, 1.7]].map(([z, r]) => ring(at(z), mul(X, r), mul(Y, r), 6)), { cap: [true, true] });
  }
  const c: V3 = add(hR, [2, 0, 10 + (p.up ?? 0)]); b.loft('crystal', light, [[0.3, -5.5], [2.9, 0.6], [0.3, 5.5]].map(([r, z]) => ring(add(c, [0, 0, z]), mul(X, r), mul(Y, r), 5, undefined, 20 + (p.round ?? 0))));
  b.stuffs[light].paint = (_u, v) => [light, v < 0.35 ? 5 : v < 0.7 ? 4 : 3];
  b.glows.push({ a: add(c, [0, 0, -3]), b: add(c, [0, 0, 3]), r: 9, k: 1 });
  // HIS FACE, IN THE SHADOW of the cloth's deep fold: violet, never black; what the lamp just reaches: the bridge of the nose, a cheekbone, the edge of his beard
  M.limb('neck', skin, [[up([-0.4, 0, 54]), 3.8], [up([0.2, 0, 59]), 3.5]]);
  const P = M.head(dusk, up([1.4 + (p.nod ?? 0) * 0.05, 0, 62.4 - Math.abs(p.nod ?? 0) * 0.03]), p.yaw ?? 6, 0.98, 0.1 - (p.nod ?? 0) / 57);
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
  M.limb('tail', wrap, [[P(-6, 2, 3), 1.4, 3], [P(-9, 2.6, -8), 1.3, 3.6], [add(up([-10, 3, 41]), [0, hm, 0]), 1, 3.8], [add(up([-10.6, 3.4, 35.6]), [0, hm * 1.8, 0]), 0.8, 3]], X, 6);
}
function wordsmith(M: Man, p: Pose, cold: boolean): void {
  const b = M.b, coat = b.stuff(cloth(BLUE, { takes: 0.75 })), cowl = b.stuff(cloth(COLDTEAL, { takes: 0.6 })), beard = b.stuff(cloth(SNOWY, { lift: 0.05, takes: 0.3 })), skin = b.stuff(cloth(HIDE, { least: 1, lift: -0.02, takes: 0.45 })), shade = b.stuff({ ramp: DUSK, gain: 0.8, lift: -0.1, takes: 0.5 }), light = b.stuff({ ramp: LIGHT, glows: true, takes: 0 }), mark = b.stuff({ ramp: cold ? BLUE.map((c, i) => BLUE[Math.min(5, i)]) : LIGHT, glows: true, takes: 0, paint: cold ? (_u, _v, t) => Math.max(0, 4 - t) : undefined }), belt = b.stuff(cloth(BOOT)), boot = b.stuff(cloth(BOOT));
  const br = p.br ?? 0, sw = (p.sway ?? 0) * 1.3, ln = p.lean ?? 0, hm = p.hem ?? 0, up = (v: V3): V3 => [v[0] + Math.max(0, v[2] - 24) * ln * 0.4 + (v[2] < 24 ? hm * (24 - v[2]) * 0.05 : 0), v[1] + sw * Math.min(1, v[2] / 34), v[2] + (v[2] > 40 ? br * 0.7 : 0)];
  /** His runes: strokes of light laid on the coat. */
  const rune = (at: V3, out: V3, k: number, n: number, m = mark, name = 'rune'): void => { const o = norm(out), w = norm(cross([0, 0, 1], o)), P = (u: number, v: number): V3 => add(at, add(mul(w, u * k), add([0, 0, v * k], mul(o, 0.7)))); const L = [[[0, 3, 1.8, 0], [1.8, 0, 0, -3], [0, -3, -1.8, 0], [-1.8, 0, 0, 3]], [[-2, 0.4, 0, 3], [0, 3, 2, 0.4], [-0.1, -1.6, 0.1, -1.9]], [[-1.9, 2.6, 1.9, -2.6], [1.9, 2.6, -1.9, -2.6]]][n % 3]; L.forEach(([a, c, d, e], i) => M.limb(`${name}${n}${at[1] > 0 ? 'l' : 'r'}${i}`, m, [[P(a, c), 0.55], [P(d, e), 0.55]], o, 4)); };
  M.boot('L', boot, [6, 4.2, 0], 8, 9, 5); M.boot('R', boot, [5, -4.6, 0], -10, 9, 5);
  // the long coat, buttoned to the belt, open below it; deep folds behind
  M.tube('under', shade, [[up([0, 0, 2]), 9, 9.6, 0.06], [up([0, 0, 34]), 6.6, 8, 0.02]], 10);
  const C = (z: number, r: number, h: number, open: number, x = 0): V3[] => Array.from({ length: 11 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 10; return up([Math.cos(a) * r + x, Math.sin(a) * h, z + (z < 6 ? ((j % 2) * 1.8) : 0)]); });
  b.loft('skirt', coat, [C(37, 7.4, 8.8, 0.1), C(28, 9, 10.4, 0.2), C(14, 11.6, 12.8, 0.3), C(1.6, 14, 15.2, 0.36, -0.8)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  M.tube('chest', coat, [[up([0, 0, 35]), 7.6, 8.8], [up([0.4, 0, 46]), 8 + br * 0.4, 10.2, 0.02], [up([-1.4, 0, 53]), 7, 10.4], [up([-2, 0, 56.5]), 4.4, 6]], 10, { turn: 18 });
  M.tube('belt', belt, [[up([0, 0, 35]), 8.4, 9.7], [up([0, 0, 38]), 8.4, 9.7]], 10, { cap: [false, false], turn: 18 });
  // runes: down both fronts of the skirts, one on the nearer sleeve
  for (const [z, n] of [[27, 0], [18, 1], [8.5, 2]] as const) for (const s of [-1, 1]) { const t = (37 - z) / 35, a = s * (0.62 + t * 0.22), r = 7.8 + t * 6.2, h = 9 + t * 6.2; rune(up([Math.cos(a) * r, Math.sin(a) * h, z]), [Math.cos(a), Math.sin(a), 0], 1.1, n + (s > 0 ? 1 : 0)); }
  // the mantle on his shoulders, the hood up: short, heavy, its peak hanging down his back
  b.loft('mantle', cowl, [[57, 5, 6.2], [54, 8.4, 11.4], [48.5, 10.4, 13.8], [44.6, 11, 14.6]].map(([z, d, h]) => ring(up([-1.6, 0, z]), mul(X, d), mul(Y, h), 12, (_, j) => 1 + (z < 50 ? 0.05 : 0) * (j % 2 ? -1 : 1))), { cap: [true, false], back: shade });
  // his arms before him: the right cupped under a small rune, the left over it, writing
  const arm = (S: string, s: V3, e: V3, h: V3): void => { M.limb(`arm${S}`, coat, [[s, 4.6], [e, 4.6]]); b.loft(`sleeve${S}`, shade, along([{ p: lerp3(s, e, 0.86), x: 4.8, y: 4.6 }, { p: lerp3(e, h, 0.45), x: 5.4, y: 4.6, o: -0.6 }, { p: lerp3(e, h, 0.8), x: 6.6, y: 4.8, o: -2 }], [0, 0, 1], 8), { cap: [true, false], back: coat }); M.limb(`wrist${S}`, skin, [[lerp3(e, h, 0.6), 2.3], [lerp3(e, h, 0.95), 2]]); };
  const reach = (S: 'L' | 'R', h0: V3, to: V3, back: V3, shut: number): V3 => { const k = S === 'L' ? 1 : -1, s = up([-1.4, k * 10, 52]), [e, h] = elbow(s, h0, 13, 15, [-0.35, k * 0.8, -0.6]); arm(S, s, e, h); M.hand(S, skin, h, to, back, shut, 1, 1.05); return h; };
  const hR = reach('R', p.R ?? [15.5, -12, 41.5], p.Rto ?? [0.86, 0.5, 0.05], p.Rup ?? [0, 0.1, -1], p.Rshut ?? 0.4); reach('L', p.L ?? [14, 13.5, 45], p.Lto ?? [0.8, -0.6, 0.1], p.Lup ?? [0.1, 0.1, 1], p.Lshut ?? 0.45);
  // (the small rune over his palm; or the one he draws in the air: its strokes one after another, then all of it, on its way)
  if (p.rune === undefined) { if (!cold) { const g: V3 = add(hR, [4.5, 2.5, 7 + (p.up ?? 0)]); rune(g, [1, 0.2 + 0.3 * Math.sin(((p.round ?? 0) * Math.PI) / 180), 0], 1.25 * Math.max(0.05, p.runeBig ?? 1), 0, light, 'held'); b.glows.push({ a: add(g, [0, 0, -2]), b: add(g, [0, 0, 2]), r: 11, k: 1.2 }); } }
  else if (p.rune > 0) {
    const g = p.runeAt ?? [24, 0, 50], k = p.runeBig ?? 1, D: V3[] = [[0, 0, 11], [0, 9, 0], [0, 0, -11], [0, -9, 0]], ways: number[][] = [[0, 1], [1, 2], [2, 3], [3, 0]], all = ways.length * Math.min(1, p.rune);
    ways.forEach(([m, n], i) => { const t = Math.min(1, all - i); if (t > 0) { const A0 = add(g, mul(D[m], k)), B0 = add(g, mul(D[n], k)); M.limb(`drawn${i}`, light, [[A0, 0.95 * k], [lerp3(A0, B0, t), 0.95 * k]], X, 4); } });
    if (p.rune >= 1) M.limb('heart', light, [[add(g, [0, 0, 2.4 * k]), 1.3 * k], [add(g, [0, 0, -2.4 * k]), 1.3 * k]], X, 4);
    b.glows.push({ a: add(g, [0, 0, -7 * k]), b: add(g, [0, 0, 7 * k]), r: 14 * k, k: 1.5 * Math.min(1, p.rune * 1.4) });
  }
  // (the ring at his feet)
  if (!cold) b.glows.push({ a: [14, 16, -4], b: [14, -16, -4], r: 13, k: 0.95 });
  // his face, old: brow, a long nose, the beard to his belt
  const P = M.head(skin, up([2.2 + (p.nod ?? 8) * 0.04, 0, 61.7 - (p.nod ?? 8) * 0.04]), p.yaw ?? 0, 0.94, -(p.nod ?? 8) / 57);
  M.limb('nose', skin, [[P(5.2, 0, 1.8), 0.8], [P(8, 0, -1.8), 1.3], [P(5.8, 0, -2.4), 1]], Y, 5);
  for (const s of [-1, 1]) { M.limb(`brow${s}`, beard, [[P(6.1, s * 0.9, 2), 0.8], [P(5.4, s * 4, 2), 0.9]], [0, 0, 1], 4); b.dot(P(5.6, s * 2.3, 0.3), mark, 4, 'head', 0, 0, 3); }
  const B = (c: V3, a: number, y: number): V3[] => [[1, 0], [0.7, 0.6], [0, 1], [-0.5, 0.5], [-0.5, -0.5], [0, -1], [0.7, -0.6]].map(([p, q]) => add(c, [p * a, q * y, 0]));
  b.loft('beard', beard, [B(P(1.6, 0, -1.8), 5, 5.2), B(P(3, 0, -6), 5.6, 5.8), B(lerp3(P(6, 0, -13), up([9.6, 0, 49]), 0.6), 4.4, 6.2), B(up([10.8, 0.2 + hm * 0.4, 41.5]), 3.6, 5), B(up([11, 0.6 + hm, 33.5]), 1.8, 1.4)], { cap: [false, true], dk: (_i, j) => (j % 2 ? -0.08 : 0.05) });
  for (const s of [-1, 1]) M.limb(`lip${s}`, beard, [[P(6.8, 0, -3.4), 1.2], [P(6.4, s * 3, -5), 1.3], [P(6, s * 4.4, -9.5), 0.6]], [0, 0, 1], 5);
  // (the hood: open round his face, its edge thick, a little light under it)
  const H = (x: number, z: number, y: number, hi: number, lo: number): V3[] => [-150, -112, -72, -36, 0, 36, 72, 112, 150].map((d) => { const a = (d * Math.PI) / 180, c = Math.cos(a); return P(x + (c < 0 ? 0.6 : 0) - Math.max(0, -c) * 2, Math.sin(a) * y, z + (c > 0 ? c * hi : c * lo)); });
  b.loft('hood', shade, [H(4.2, -0.6, 6.2, 7, 7), H(4.8, -0.6, 7.6, 8.8, 9), H(0.6, -0.4, 8.4, 9.6, 9.6), H(-5, -1, 7.4, 8, 9), H(-9, -4, 3.6, 3.6, 5)], { open: true, back: cowl });
  M.limb('peak', cowl, [[P(-7.4, 0, 1), 4.2], [P(-11, 0, -5), 3.2], [P(-12, 0, -12), 1.6]], Y, 6);
}
function stranger(M: Man, p: Pose): void {
  const b = M.b, dim = -0.13, coat = b.stuff(cloth(COAT, { lift: dim })), cape = b.stuff(cloth(CLOAK, { seam: 1, lift: dim })), skin = b.stuff(cloth(ramp7('#1c1440', '#2a2154', '#40346a', '#5c4c80', '#80709c', '#a89cbc', '#d8d4e0'), { least: 1 })), shade = b.stuff({ ramp: ramp7('#120e2c', '#181336', '#1f1942', '#282050', '#322a5e', '#443c74', '#5c568c'), gain: 0.7, lift: -0.16, takes: 0 }), leather = b.stuff(cloth(CLOAK, { lift: dim })), scarf = b.stuff(cloth(ramp7('#100e2c', '#171539', '#201e4a', '#2b2a5e', '#383a72', '#4a4e88', '#6a72a8'), { edge: true, lift: 0.02 })), face = b.stuff(cloth(ramp7('#2a2250', '#3a3064', '#4e437a', '#63578c', '#786b9a', '#9488ae', '#b4a8c4'), { least: 1, lift: 0.02 })), gold = b.stuff(cloth(GOLD, { lift: -0.12 })), hose = b.stuff(cloth(CLOAK, { lift: -0.16, edge: true })), ink = b.stuff({ ramp: INK }), glint = b.stuff({ ramp: ramp7(...Array.from({ length: 7 }, () => '#e6ecf4')) }), hide = ramp7('#120a22', '#20122e', '#301b3a', '#412846', '#563854', '#7c5c74', '#c4b8cc'), boot = b.stuff(cloth(hide, { lift: -0.22, edge: true, paint: (_u, _v, k, q) => (q[0] > 18.6 && q[2] > 3 && q[2] < 6 ? 6 - k : 0) })), cuff = b.stuff(cloth(hide, { lift: -0.03, edge: true }));
  // HE LEANS (lean.ts: what is behind him stands half a tile back): his back and shoulders on it, the heel of his right foot at its foot, the other foot a step out, its knee softly bent, both flat on
  // the floor. Nothing of him goes through it.
  const WALL = -25.6, br = p.br ?? 0, at = (z: number): number => -4.6 - z * 0.232, by = (x: number): number => Math.max(WALL, x);
  M.boot('R', boot, [-22.4, -5.6, 0], -22, 11.5, 8, 3.9); M.boot('L', boot, [-2.6, 3.6, 0], 12, 12, 8, 3.9);
  M.limb('legR', hose, [[[-12.6, -5.4, 17], 4.5], [[-10.6, -5.2, 24], 5], [[at(35), -4.4, 35], 6.3]]);
  M.limb('legL', hose, [[[-5.6, 4, 17], 4.5], [[-6.2, 4.2, 23.5], 5.1], [[at(35) + 1, 4.2, 35], 6.3]]);
  // (each boot as broad down to its ankle as a leg is: ankle, calf, the shaft's top folded over)
  const shaft = (n: string, foot: V3, knee: V3): void => { const q = (z: number): V3 => lerp3(foot, knee, z / 20); M.limb(`shaft${n}`, boot, [[q(3), 4.1], [q(7), 4.2], [q(13), 5.2], [q(18), 5]], X, 8); M.limb(`fold${n}`, cuff, [[q(15.2), 5.5], [q(19.2), 5.8]], X, 8); };
  shaft('R', [-21.2, -5.6, 0], [-11.8, -5.3, 20]); shaft('L', [-2.2, 3.7, 0], [-6, 4.1, 20]);
  // a long coat, belted; its skirts hang straight down from him, open over his knees
  const S = (z: number, x: number, r: number, h: number, open: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = open + ((Math.PI * 2 - open * 2) * j) / 8; return [by(Math.cos(a) * r + x), Math.sin(a) * h, z + (z < 14 ? (j % 2) * 2 : 0)] as V3; });
  b.loft('skirt', coat, [S(38, at(38), 7, 9, 0.12), S(27, at(29) + 1, 8.6, 11, 0.5), S(10, at(20) + 0.5, 9.4, 13.6, 0.85)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.04) });
  M.tube('trunk', coat, [[[at(35), 0, 35], 7, 9], [[at(45) + br * 0.3, 0, 45 + br * 0.3], 7.8 + br * 0.4, 10.2], [[at(52), 0, 52 + br * 0.6], 6.6, 10.6], [[at(56), 0, 55.6], 4.4, 6.4]], 10, { turn: 18 });
  M.tube('belt', leather, [[[at(36), 0, 36], 7.8, 9.8], [[at(38.4), 0, 38.4], 7.8, 9.8]], 10, { cap: [false, false], turn: 18 }); b.block('buckle', gold, [at(37) + 8, 0, 37.2], [0.5, 0, 0], [0, 1.8, 0], [0, 0, 1.6]);
  // the cloak off his shoulders, down behind him to the floor
  const K = (z: number, x: number, r: number, h: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = 1.15 + ((Math.PI * 2 - 2.3) * j) / 7; return [by(Math.cos(a) * r + x), Math.sin(a) * h, z] as V3; });
  b.loft('cloak', cape, [K(56, at(56), 6.4, 9), K(50, at(50) - 0.5, 9, 12.8), K(34, at(38), 9.6, 13.4), K(14, at(26), 10.4, 14), K(2, at(20) - 1, 11, 14.4)], { open: true, back: shade, dk: (_i, j) => (j % 2 ? -0.1 : 0.05) });
  // his arms folded, one hand tucked away, the other on his sleeve
  const c = at(46) + br * 0.5, arm = (n: string, s: V3, e: V3, h: V3, r: number): void => { M.limb(`up${n}`, coat, [[s, r], [lerp3(s, e, 0.6), r], [e, r - 0.2]]); M.limb(`fore${n}`, coat, [[e, r - 0.2], [lerp3(e, h, 0.5), r - 0.4], [h, r - 1.2]], [0, 0, 1]); M.limb(`brace${n}`, leather, [[lerp3(e, h, 0.42), r + 0.1], [lerp3(e, h, 0.86), r - 0.5]], [0, 0, 1]); };
  arm('L', [at(52), 10.6, 52], [c + 5, 14.6, 41.5], [c + 11.6, -4, 44.4], 4.4); arm('R', [at(52), -10.6, 52], [c + 5, -14.6, 41], [c + 9.6, 4, 41], 4.4);
  M.hand('L', skin, [c + 11.6, -6.8, 45], [0, -1, 0.05], [1, 0, 0.35], 0.55, 1, 1.05);
  // the hood over his eyes; under it a strip of skin in the moon: his brow, the bridge of his nose, a cheekbone
  M.limb('neck', shade, [[[at(55), 0, 54], 3.8], [[at(59) + 1.6, 0, 59], 3.6]]);
  const P = M.head(shade, [at(63) + 5 + (p.nod ?? 0) * 0.05, 0, 62 + br * 0.5 - (p.nod ?? 0) * 0.05], (p.yaw ?? -14), 0.96, -0.2 - (p.nod ?? 0) / 57);
  // (the hood is cloth: a crease over his brow, a heavy fold down its side, its end on his back)
  M.limb('crease', cape, [[P(3.4, -7.4, -8), 1.1], [P(6.2, -6.8, 0), 1.2], [P(8, -3, 5), 1.2], [P(8.4, 0, 6), 1.2], [P(8, 3, 5), 1.2], [P(6.2, 6.8, 0), 1.2], [P(3.4, 7.6, -8), 1.3]], [0, 0, 1], 4);
  M.limb('hang', cape, [[P(-6, 2, 1), 4], [P(-10, 2.6, -6), 3.4], [P(-11, 3, -13), 1.8]], Y, 6);
  M.limb('nose', face, [[P(5.4, 0, 2), 0.8], [P(7, 0, -1.2), 1.2], [P(6.4, 0, -2.6), 0.9]], Y, 5);
  b.loft('cheeks', face, [[2.9, 5.9, 5], [0.4, 6.4, 5.5], [-4, 6.2, 5.3]].map(([z, a, y]) => [[0.1, 1.05], [0.74, 0.92], [1, 0.42], [1, -0.42], [0.74, -0.92], [0.1, -1.05]].map(([u, q]) => P(u * a + 0.2, q * y, z))), { open: true });
  // (THE SCARF goes round and round: from ear to ear over his nose, down over his jaw, round his neck; folds that go round with it; one end over his shoulder. Cloth, of the hood's
  // blue: nothing in his face may be read as a mouth)
  const W = (z: number, a: number, y: number, tip = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const t = (j / 12) * Math.PI * 2, k = Math.cos(t); return P(k * a + 0.4, Math.sin(t) * y, z + k * tip); });
  b.loft('scarf', scarf, [W(-2.9, 7.2, 6.3, -0.2), W(-4, 8, 6.9, -0.6), W(-6.4, 7.4, 6.9, -1), W(-9.6, 8.6, 8.2, -1.8), W(-12.6, 7.6, 7.6, -1.4)], { cap: [false, false] });
  for (const [n, z, r, q] of [['A', -5.2, 0.9, 1.5], ['B', -8.2, 1.2, -1.2], ['C', -11.2, 1.4, 0.8]] as const) M.limb(`wind${n}`, scarf, [-108, -66, -24, 18, 60, 104].map((d) => { const t = (d * Math.PI) / 180; return [P(Math.cos(t) * 8.3 + 0.4, Math.sin(t) * 7.5, z - Math.cos(t) * 1 + (d / 104) * q), r, r * 0.8]; }), [0, 0, 1], 5);
  M.limb('scarfend', scarf, [[P(6.6, -4.6, -7), 2.6, 1.8], [P(9.6, -5.6, -11), 3, 1.8], [[at(48) + 11, -7, 48.5], 3.1, 1.5], [[at(46) + 10.6, -7.6, 45], 2.8, 1.1]], Y, 6);
  // (in that shade only his eyes catch any light: a dark hollow each, one bright dot in it)
  if (!p.shut) for (const s of [-1, 1]) for (const e of [1.1, 0]) { const y = s * (1.9 + e) + (p.eyes ?? 0) * 0.9; b.dot(P(6.5 - (y / 5.4) ** 2 * 1.8, y, s < 0 ? -1.2 : -0.5), e ? ink : glint, 1, 'cheeks', 0, 0, 20); }
  const H = (x: number, z: number, y: number, hi: number, lo: number): V3[] => [-148, -108, -70, -34, 0, 34, 70, 108, 148].map((d) => { const a = (d * Math.PI) / 180, k = Math.cos(a); return P(x + Math.max(0, k) * 1.8 - Math.max(0, -k) * 2.4, Math.sin(a) * y, z + (k > 0 ? k * hi : k * lo)); });
  b.loft('hood', shade, [H(4.6, -1.4, 5.8, 5.2, 9), H(6, -1.2, 7.6, 7, 11.4), H(0.8, -0.4, 8.6, 9, 11.4), H(-4.6, -1, 7.8, 7.8, 10), H(-8, -3.6, 4, 4, 5)], { open: true, back: cape });
}
type Maker = (M: Man, p: Pose, cold: boolean) => void;
const MADE: Record<Folk, Maker> = { armourer, mystic, wordsmith, stranger };
/** One of them in a pose, drawn; `cold`: the wordsmith while his ring is dark. `still`: a pose he has hardly left, whose light he keeps. */
export function drawFolk(who: Folk, p: Pose = {}, cold = false, still?: Pose): Drawn7 {
  const { w, h, ax, ay } = FOLK_CANVAS, M = new Man(), { spin } = HOW[who], from = litAt[who] ?? HOW[who].from;
  MADE[who](M, p, cold);
  let S: Man | undefined;
  if (still) MADE[who]((S = new Man()), { ...still, spin: p.spin }, cold);
  // (the light stays where it is as he turns: it is the picture's, not his)
  const t0 = turnedStage(stage('front', ax, ay, { w, h }), spin + (p.spin ?? 0)), s = (q: V3): V3 => mul(q, SIZE), st = { ...t0, at: (q: V3) => t0.at(s(q)), near: (q: V3) => t0.near(s(q)) };
  return paint7(M.b, st, [], w, h, null, S?.b, undefined, from);
}
export function paintFolk(who: Folk): FolkPicture { return { px: drawFolk(who).px, ax: FOLK_CANVAS.ax, ay: FOLK_CANVAS.ay }; }
