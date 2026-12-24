// THE OSSUARY AMALGAMATION FIGHTS AS BIG AS IT ARRIVES (floor 4's boss): the creature of its entrance (art/amalgam_scene.ts: a crown of ten arms
// round a burning mouth), painted for its fight at the size it fights in. Behind AMALGAM_GIANT, off. A heap of the dead that has got up on its hands,
// with a mouth: a trunk of bones laid all one way (from the mouth back over its hump, like the lie of a hide), the mouth at its end, four great arms
// that carry it, six that reach. ONE body: a pose bends its trunk (`trunk`) and says where each hand is, and everything on it goes along.
// Painted by art/anew_solid.ts: the place's light from the upper left, and the fire in its throat on all that faces it.
// Lengths: x the way it faces, y to its left, z up. The poses are told in its own lengths; SIZE of them is a picture dot, and it is painted at that
// size (its pieces are made smaller, never its dots).
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { at3, blade, clamp, deadHand, longBone, mixn, rib, skullSolid, sq, turn } from './amalgam_bones';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
/** Picture dots to one of its own lengths: standing it is 1.5 to 1.8 times the old heap (which is 177 by 119 dots, the middle of four sides), its crown as high as its entrance's 360. */
export const SIZE = 0.82;
export const AG_CANVAS = { w: 620, h: 600, ax: 310, ay: 440 };

// --- what it is made of (darkest first): bone is ivory, honey, violet and indigo, never white but where the light strikes it full ---
const IVORY = ramp7('#1a1238', '#382858', '#69527c', '#a5866f', '#d3ae74', '#edd49c', '#fff3cf');
const HONEY = ramp7('#170f34', '#30214f', '#573f66', '#86624f', '#b18750', '#d2ac6c', '#efd59c');
const OLD = ramp7('#130d2e', '#271b46', '#43315c', '#64496a', '#866769', '#aa8a74', '#cdb18e');
const TOOTH = ramp7('#2a1540', '#54305a', '#8f6470', '#c79f83', '#ecd3a2', '#fff0cc', '#fffbea');
const CORE = ramp7('#0b0720', '#0e0926', '#130c2e', '#1a1038', '#231542', '#2c1a4a', '#372052');
const GORGE = ramp7('#0c0418', '#1c0626', '#380a34', '#5e1040', '#8c184a', '#b8265a', '#e03c6a');
const BLACK = ramp7('#080414', '#080414', '#0a0518', '#0c061c', '#0c061c', '#0c061c', '#0c061c');
const FIRE7 = ramp7('#4c0c46', '#8a1058', '#d0246c', '#ff4f8a', '#ff9a5c', '#ffe08a', '#fffbea');
const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');

/** A ring of its trunk: its middle, half as high as it is there (`r`), half as broad (`s`). */
export interface Ring { p: V3; r: number; s: number }
export interface Arm {
  /** Where on the trunk it grows (along it 0 to 1; round it, degrees from its back, + its left). */
  u: number; v: number;
  /** Its hand (the wrist), and the way its elbow bends. */
  hand: V3; pole: V3;
  /** The hand's way and its back's way. */
  d: V3; n: V3;
  curl?: number; spread?: number;
  /** How thick, and its two lengths. */
  k: number; up: number; fore: number;
  /** The hand's size. */
  big: number;
  floor?: boolean;
}
export interface AgPose {
  /** Its rings from its foot to its neck; the last one is made of the mouth itself. */
  trunk: readonly Ring[];
  /** The mouth: its middle, the way it opens, how wide (0 shut, 1 as wide as it goes), its fire. */
  mouth: { p: V3; d: V3; open: number; s: number };
  heat: number;
  arms: Readonly<Record<string, Arm>>;
  /** Every skull's look: turned by so much (degrees), jaws open. */
  look?: number;
  jaws?: number;
  /** Its skulls bowed (degrees). */
  nod?: number;
  /** THE BREAST ON ITS RIGHT FLANK BROKEN OUTWARD like a door: 0 whole, 1 hanging open. */
  door?: number;
  /** IT COMES APART: this long since (seconds): every bone goes its own way, falls and lies. */
  apart?: number;
  /** Time, for the fire. */
  t?: number;
  /** THE GRASPING FAN: arms shot out over the floor from under it: each its way (degrees, + to its left), how far its fingers reach, and how high it is held (0: on the floor). */
  shot?: readonly (readonly [number, number, number])[];
  /** Bones thrown up or dragged along: where, how big, and a number of its own (its kind, its turn). */
  loose?: readonly (readonly [V3, number, number])[];
  /** How far the loose bones lie round its foot (0 none, 1 as its foot is broad). */
  drift?: number;
}

const UP: V3 = [0, 0, 1];
/** Arms by their kinds: the two great ones it stands on in front, the two behind, the six that reach. */
const FRONT = { k: 11.5, up: 66, fore: 62, big: 6.0 };
const HIND = { k: 9.6, up: 56, fore: 54, big: 5.0 };
const REACH = { k: 6.4, up: 50, fore: 48, big: 4.0 };
const LESS = { k: 5.4, up: 46, fore: 44, big: 3.5 };
const both = (name: string, a: Arm): Record<string, Arm> => {
  const f = (v: V3): V3 => [v[0], -v[1], v[2]];
  return { [`${name}L`]: a, [`${name}R`]: { ...a, v: -a.v, hand: f(a.hand), pole: f(a.pole), d: f(a.d), n: f(a.n) } };
};

/** STANDING: up on its four hands, the mouth before it, a drift of bones dragged behind; two hands reach past the mouth, four over its hump. */
export const STANDS: AgPose = {
  trunk: [
    { p: [-88, 0, 8], r: 9, s: 34 },
    { p: [-66, 0, 34], r: 26, s: 46 },
    { p: [-40, 0, 72], r: 35, s: 52 },
    { p: [-8, 0, 100], r: 41, s: 60 },
    { p: [22, 0, 98], r: 39, s: 58 },
  ],
  mouth: { p: [62, 0, 90], d: [0.93, 0, 0.36], open: 0.8, s: 53 },
  heat: 1.1,
  drift: 0.9,
  arms: {
    ...both('front', { ...FRONT, u: 0.62, v: 74, hand: [54, 80, 15], pole: [-0.75, 0.75, 0.1], d: [0.9, 0.3, -0.3], n: [0.3, 0, 1], floor: true }),
    ...both('hind', { ...HIND, u: 0.33, v: 84, hand: [-46, 82, 13], pole: [-0.5, 0.8, 0.45], d: [0.45, 0.85, -0.28], n: [0, 0.3, 1], floor: true }),
    ...both('reach', { ...REACH, u: 0.86, v: 62, hand: [108, 82, 88], pole: [-0.2, 0.7, 0.8], d: [0.95, -0.25, -0.2], n: [0.1, 0.1, 1], curl: 0.12 }),
    topL: { ...LESS, u: 0.66, v: 24, hand: [36, 40, 166], pole: [-0.6, 0.5, 0.7], d: [0.75, 0.25, 0.65], n: [-0.6, 0, 1], curl: 0.2 },
    topR: { ...REACH, u: 0.6, v: -26, hand: [0, -56, 164], pole: [-0.7, -0.4, 0.3], d: [0.5, -0.2, 0.8], n: [-0.8, 0, 0.5], curl: 0.15 },
    backL: { ...LESS, u: 0.42, v: 40, hand: [-58, 66, 132], pole: [-0.4, 0.5, 0.2], d: [-0.4, 0.5, 0.7], n: [-0.5, 0, 0.6], curl: 0.3 },
    backR: { ...LESS, u: 0.4, v: -36, hand: [-70, -40, 142], pole: [-0.4, -0.5, 0.2], d: [-0.5, -0.1, 0.8], n: [-0.7, 0, 0.5], curl: 0.2 },
  },
};
/** THE CROWN: heaved up on end on the drift it dragged, every arm flung open round the mouth. */
export const CROWN: AgPose = {
  trunk: [
    { p: [-10, 0, 3], r: 64, s: 70 },
    { p: [-18, 0, 34], r: 46, s: 53 },
    { p: [-20, 0, 84], r: 33, s: 39 },
    { p: [-10, 0, 134], r: 42, s: 56 },
    { p: [8, 0, 166], r: 46, s: 63 },
  ],
  mouth: { p: [46, 0, 178], d: [0.95, 0, 0.3], open: 1, s: 56 },
  heat: 1.8,
  drift: 1,
  arms: {
    ...both('front', { ...FRONT, u: 0.62, v: 62, hand: [26, 118, 244], pole: [0, 0.8, -0.6], d: [0.15, 0.45, 0.9], n: [-1, 0, 0.2], spread: 1.25 }),
    ...both('hind', { ...HIND, u: 0.56, v: 98, hand: [58, 138, 156], pole: [0, 0.1, -1], d: [0.2, 0.95, 0.35], n: [-1, 0.1, 0.2], spread: 1.25 }),
    ...both('reach', { ...REACH, u: 0.8, v: 30, hand: [34, 52, 274], pole: [0, 0.9, 0.2], d: [0.1, 0.2, 1], n: [-1, 0, 0.1], spread: 1.2 }),
    ...both('top', { ...LESS, u: 0.62, v: 112, hand: [66, 104, 110], pole: [0.2, 0.5, -0.9], d: [0.4, 0.9, -0.15], n: [-0.6, 0, 0.8], spread: 1.2 }),
    backL: { ...LESS, u: 0.66, v: 14, hand: [-66, 20, 248], pole: [-1, 0.4, 0], d: [-0.2, 0.2, 1], n: [-1, 0, 0], spread: 1.2 },
    backR: { ...LESS, u: 0.6, v: -40, hand: [-62, -66, 226], pole: [-0.6, -0.8, 0], d: [-0.2, -0.4, 1], n: [-1, 0, 0], spread: 1.2 },
  },
};

/** THE GRASPING FAN, as it lands: thrown flat behind its arms, the mouth low over them. */
export const FAN: AgPose = {
  trunk: [
    { p: [-96, 0, 8], r: 10, s: 36 },
    { p: [-70, 0, 38], r: 27, s: 46 },
    { p: [-40, 0, 78], r: 35, s: 52 },
    { p: [-4, 0, 86], r: 40, s: 60 },
    { p: [28, 0, 70], r: 39, s: 58 },
  ],
  mouth: { p: [66, 0, 60], d: [0.95, 0, 0.32], open: 0.85, s: 54 }, heat: 1.7, drift: 0.9,
  shot: [[-60, 206, 0], [-43, 232, 0], [-25, 212, 0], [-8, 236, 0], [9, 214, 0], [26, 234, 0], [43, 208, 0], [60, 226, 0]],
  arms: {
    ...both('front', { ...FRONT, u: 0.62, v: 74, hand: [48, 98, 15], pole: [-0.8, 0.6, 0.5], d: [0.75, 0.6, -0.3], n: [0.3, 0, 1], floor: true }),
    ...both('hind', { ...HIND, u: 0.33, v: 84, hand: [-62, 88, 13], pole: [-0.3, 0.8, 0.6], d: [0.1, 0.95, -0.28], n: [0, 0.3, 1], floor: true }),
    ...both('reach', { ...REACH, u: 0.8, v: 50, hand: [70, 92, 148], pole: [-0.2, 0.7, 0.8], d: [0.45, 0.4, 0.8], n: [-0.8, 0.1, 0.6], spread: 1.2 }),
    ...both('top', { ...LESS, u: 0.66, v: 26, hand: [22, 44, 172], pole: [-0.6, 0.5, 0.7], d: [0.8, 0.2, 0.5], n: [-0.5, 0, 1], spread: 1.2 }),
    backL: { ...LESS, u: 0.42, v: 40, hand: [-56, 70, 142], pole: [-0.4, 0.5, 0.2], d: [-0.3, 0.5, 0.8], n: [-0.5, 0, 0.6] },
    backR: { ...LESS, u: 0.4, v: -36, hand: [-66, -48, 150], pole: [-0.4, -0.5, 0.2], d: [-0.4, -0.2, 0.9], n: [-0.7, 0, 0.5] },
  },
};
/** THE SLAM: the whole tower come down forward onto its two great palms, the mouth over them roaring up at him; what does not strike is flung back. */
export const SLAM: AgPose = {
  trunk: [
    { p: [-78, 0, 5], r: 26, s: 56 },
    { p: [-64, 0, 42], r: 34, s: 48 },
    { p: [-32, 0, 82], r: 36, s: 48 },
    { p: [2, 0, 92], r: 40, s: 60 },
    { p: [34, 0, 76], r: 41, s: 60 },
  ],
  mouth: { p: [75, 0, 68], d: [0.9, 0, 0.44], open: 1, s: 57 }, heat: 1.9, drift: 1,
  arms: {
    ...both('front', { ...FRONT, u: 0.66, v: 70, hand: [100, 72, 12], pole: [-0.2, 0.8, 0.75], d: [0.95, 0.2, -0.24], n: [0.2, 0, 1], floor: true, spread: 1.3 }),
    ...both('hind', { ...HIND, u: 0.46, v: 92, hand: [28, 112, 11], pole: [-0.5, 0.4, 0.9], d: [0.7, 0.7, -0.22], n: [0.1, 0.2, 1], floor: true, spread: 1.3 }),
    ...both('reach', { ...REACH, u: 0.78, v: 44, hand: [66, 92, 158], pole: [-0.5, 0.7, 0.5], d: [-0.1, 0.5, 0.9], n: [-1, 0, 0.4], spread: 1.2 }),
    ...both('top', { ...LESS, u: 0.66, v: 24, hand: [4, 40, 184], pole: [-0.8, 0.5, 0.3], d: [-0.5, 0.3, 0.85], n: [-0.9, 0, 0.1], spread: 1.2 }),
    backL: { ...LESS, u: 0.42, v: 40, hand: [-62, 72, 152], pole: [-0.5, 0.5, 0.2], d: [-0.6, 0.4, 0.7], n: [-0.7, 0, 0.4] },
    backR: { ...LESS, u: 0.4, v: -36, hand: [-74, -48, 156], pole: [-0.5, -0.5, 0.2], d: [-0.6, -0.2, 0.8], n: [-0.8, 0, 0.4] },
  },
};
/** DEVOUR: bowed to the floor, its under jaw laid on it, the mouth as wide as the cone's end; its hands rake the floor in toward it. */
export const DEVOUR: AgPose = {
  trunk: [
    { p: [-92, 0, 8], r: 14, s: 40 },
    { p: [-74, 0, 46], r: 28, s: 47 },
    { p: [-44, 0, 88], r: 35, s: 52 },
    { p: [-10, 0, 96], r: 42, s: 64 },
    { p: [20, 0, 74], r: 47, s: 78 },
  ],
  mouth: { p: [62, 0, 60], d: [0.88, 0, 0.48], open: 1.35, s: 90 }, heat: 2, drift: 0.9,
  arms: {
    ...both('front', { ...FRONT, u: 0.6, v: 66, hand: [52, 124, 11], pole: [-0.4, 0.6, 0.9], d: [0.95, 0.12, -0.16], n: [0.2, 0, 1], floor: true, curl: 0.25, spread: 1.2 }),
    ...both('hind', { ...HIND, u: 0.33, v: 84, hand: [-52, 92, 12], pole: [-0.3, 0.8, 0.6], d: [0.35, 0.9, -0.28], n: [0, 0.3, 1], floor: true }),
    ...both('reach', { ...REACH, u: 0.74, v: 40, hand: [72, 96, 146], pole: [-0.3, 0.7, 0.6], d: [0.6, 0.2, 0.7], n: [-0.7, 0, 0.7], curl: 0.15 }),
    ...both('top', { ...LESS, u: 0.62, v: 20, hand: [20, 40, 178], pole: [-0.7, 0.4, 0.8], d: [0.5, 0.1, 0.8], n: [-0.8, 0, 0.6], curl: 0.2 }),
    backL: { ...LESS, u: 0.42, v: 40, hand: [-58, 70, 148], pole: [-0.4, 0.5, 0.2], d: [-0.3, 0.5, 0.8], n: [-0.5, 0, 0.6] },
    backR: { ...LESS, u: 0.4, v: -36, hand: [-68, -48, 152], pole: [-0.4, -0.5, 0.2], d: [-0.4, -0.2, 0.9], n: [-0.7, 0, 0.5] },
  },
};

/** Its stuffs, for whatever is painted of the same bones. */
export const AG_STUFF = { ivory: { ramp: IVORY, gain: 1.25, lift: 0.02, edge: true }, honey: { ramp: HONEY, gain: 1.2, edge: true }, old: { ramp: OLD, gain: 1.1, lift: -0.04 }, black: { ramp: BLACK, takes: 0 }, warm: WARM } as const;

const crv = (a: number, b: number, c: number, d: number, t: number): number => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/** The trunk's skin: where on it, and which way is out. */
function skinOf(P: AgPose): (u: number, v: number, lift?: number) => { p: V3; n: V3; t: V3 } {
  const M = P.mouth, mn = norm(M.d), mu = cross(mn, norm(sub([0, 1, 0], mul(mn, mn[1])))), hi = 13 + 22 * M.open, lo = 6 + 40 * M.open;
  // (it ends where the mouth begins, as high and as broad)
  const T = [...P.trunk, { p: at3(M.p, mn, -13, mu, (hi - lo) / 2), r: ((hi + lo) / 2) * 1.0, s: M.s * 0.99 }], n = T.length - 1;
  const at = (u: number): Ring => {
    const x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i;
    const g = (j: number): Ring => T[Math.max(0, Math.min(n, j))];
    const c = (f: (r: Ring) => number): number => crv(f(g(i - 1)), f(g(i)), f(g(i + 1)), f(g(i + 2)), k);
    return { p: [c((r) => r.p[0]), c((r) => r.p[1]), c((r) => r.p[2])], r: Math.max(2, c((r) => r.r)), s: Math.max(2, c((r) => r.s)) };
  };
  return (u, v, lift = 0) => {
    const r = at(u), t0 = norm(sub(at(Math.min(1, u + 0.03)).p, at(Math.max(0, u - 0.03)).p)), e = clamp((u - 0.62) / 0.3);
    // (toward the mouth it turns to face as the mouth does)
    const t = norm(lerp3(t0, mn, e * e * (3 - 2 * e)));
    const l = norm(cross(UP, Math.abs(t[2]) > 0.98 ? [1, 0, 0] : t));
    const side: V3 = l[1] < 0 ? mul(l, -1) : l;
    const up = norm(cross(t, side));
    const a = v * D;
    const q = at3(r.p, up, Math.cos(a) * r.r, side, Math.sin(a) * r.s);
    const nn = norm(at3(mul(up, Math.cos(a) / r.r), side, Math.sin(a) / r.s));
    return { p: at3(q, nn, lift), n: nn, t };
  };
}

/** As it comes apart (`apart`, seconds of its fall): when its brow's skulls leave the painted body, and by when all the rest lies. */
export const BROW_GOES = 0.3, ALL_DOWN = 1.42;
/** THE LIE OF ITS BONES, the same in every pose: big things first. */
const BLADES = [[0.3, -34, 21, 15, 12], [0.5, 6, 24, 17, -14], [0.44, 58, 22, 16, 8], [0.72, -44, 22, 16, 10], [0.18, 22, 20, 14, -10], [0.74, 34, 20, 15, -8], [0.56, -98, 19, 14, 0], [0.5, 112, 19, 14, 0], [0.24, 96, 20, 14, 6], [0.2, -92, 20, 14, -6]] as const;
const CAGES = [[0.62, -8, 26, 1], [0.34, 26, 30, -1], [0.4, -66, 28, 1], [0.7, 78, 26, -1], [0.56, 180, 34, 1], [0.27, 158, 30, 1]] as const;

export function solidOf(P: AgPose, still?: boolean): Solid7 {
  void still;
  const b = new Solid7();
  b.fire = WARM;
  const ivory = b.stuff({ ramp: IVORY, gain: 1.25, lift: 0.02, edge: true }), honey = b.stuff({ ramp: HONEY, gain: 1.2, edge: true }), old = b.stuff({ ramp: OLD, gain: 1.1, lift: -0.04 });
  const tooth = b.stuff({ ramp: TOOTH, gain: 1.2, lift: -0.02, takes: 0.3, edge: true });
  const black = b.stuff({ ramp: BLACK, takes: 0 }), gorge = b.stuff({ ramp: GORGE, takes: 0, glows: true, paint: (u, _v, tn) => Math.round(u) - tn });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.5, paint: (u, v, tn) => Math.max(1, Math.round(u + 0.25 - 1.5 * Math.abs(v * 2 - 1) ** 1.6)) - tn });
  const core = b.stuff({ ramp: CORE, takes: 0.5 });
  const BONES = [ivory, honey, honey, old, ivory, honey, old] as const;
  const S = skinOf(P);
  // ---- the dark inside of the heap ----
  // (none of it, and no bone, stands in the open throat)
  const Mn = norm(P.mouth.d), Ml = norm(sub([0, 1, 0], mul(Mn, Mn[1]))), Mu = cross(Mn, Ml), Oh = 13 + 22 * P.mouth.open, Ol = 6 + 40 * P.mouth.open;
  const inside = (p: V3, k = 1): boolean => {
    const q = sub(p, P.mouth.p), f = dot(q, Mn), y = dot(q, Ml), z = dot(q, Mu), g = k * (f > 0 ? 1 : 1 + 0.0125 * f);
    return f < 14 && f > -62 && Math.hypot(y / (P.mouth.s * g), z / ((z > 0 ? Oh : Ol) * g)) < 1;
  };
  const cr = Array.from({ length: 21 }, (_, i) => Array.from({ length: 24 }, (_, j) => S((0.97 * i) / 20, j * 15, -9).p));
  for (let i = 0; i < 20; i++) for (let j = 0; j < 24; j++) {
    const q = [cr[i][j], cr[i + 1][j], cr[i + 1][(j + 1) % 24], cr[i][(j + 1) % 24]] as const;
    if (!q.some((p) => inside(p, 1.02))) b.quad('core', core, q[0], q[1], q[2], q[3]);
  }
  // ---- the long bones, all lying one way ----
  let n = 0;
  for (let row = 0; row < 7; row++) {
    const u0 = 0.02 + row * 0.142, many = [15, 17, 17, 17, 17, 18, 18][row];
    for (let i = 0; i < many; i++) {
      const h = (k: number): number => hash(row * 31 + i, k, 411);
      const v = ((i + 0.5 + 0.5 * (h(1) - 0.5)) / many) * 360 - 180, r = 2.7 + 2.9 * h(2) ** 2;
      const a = S(u0 - 0.02 + 0.05 * h(3), v, r * 0.2 - 1), c = S(Math.min(0.99, u0 + 0.17 + 0.05 * h(4)), v + 20 * (h(5) - 0.5), r * 0.6);
      if (Math.min(a.p[2], c.p[2]) < 1) { a.p = [a.p[0], a.p[1], Math.max(r, a.p[2])]; c.p = [c.p[0], c.p[1], Math.max(r, c.p[2])]; }
      if (inside(c.p) || inside(a.p) || inside(lerp3(a.p, c.p, 0.5))) { n++; continue; }
      longBone(b, `b${n++}`, BONES[Math.floor(h(6) * 7)], a.p, c.p, r, a.n, 2.5);
    }
  }
  // ---- broad plates: shoulder blades, calm places for the eye ----
  BLADES.forEach(([u, v, l, w, tw], i) => {
    const q = S(u, v, 3.5), x = turn(sq(mul(q.t, -1), q.n), q.n, tw), y = cross(q.n, x);
    blade(b, `bl${i}`, i % 3 === 1 ? honey : ivory, q.p, mul(x, l), mul(y, w * (i % 2 ? 1 : -1)), q.n, 3.2);
  });
  // ---- breasts of the dead: a bone down the middle, five ribs to a side, sprung away from the heap ----
  CAGES.forEach(([u, v, sp, way], c) => {
    if (P.door && c === 2) return;
    const m = c % 2 ? honey : ivory;
    rib(b, `cg${c}s`, m, [-0.1, -0.03, 0.04, 0.11].map((d) => S(u + d, v, 9).p), S(u, v).n, 3.6, 2.2, 0.8);
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
      const uu = u - 0.1 + i * 0.05, L = sp * (1 - 0.07 * Math.abs(i - 1.5));
      rib(b, `cg${c}${s}${i}`, m, [0, 0.3, 0.62, 0.86, 1].map((k) => S(uu - way * 0.05 * k * k, v + s * L * k, 9 + 3 * Math.sin(k * Math.PI) - 11 * k ** 3).p), S(uu, v + s * L * 0.5).n, 2.3, 1.5, 0.7);
    }
  });
  // ---- that breast broken open from within: the hole, torn, embers at its lip; its ribs swung out on their two hinges, those above and those below ----
  if (P.door) {
    const k = P.door, [u, v] = [0.43, -64], U = 0.17 * Math.min(1, 0.4 + k), V = 50 * Math.min(1, 0.4 + k), N = 14;
    const edge = (i: number, q: number, l: number): V3 => { const a = (i / N) * 2 * Math.PI, w = q * (0.86 + 0.28 * hash(i % N, 3, 97)); return S(u + Math.cos(a) * U * w, v + Math.sin(a) * V * w, l).p; };
    for (let i = 0; i < N; i++) {
      b.tri('hole', black, S(u, v, 17).p, edge(i, 0.8, 17), edge(i + 1, 0.8, 17), 0, 0);
      b.quad('hole', gorge, edge(i, 0.8, 17), edge(i, 1.08, 15), edge(i + 1, 1.08, 15), edge(i + 1, 0.8, 17), 0, 0, [4.4, 0, 2.4, 0]);
    }
    for (const g of [1, -1]) for (let i = 0; i < 6; i++) {
      const h = (q: number): number => hash(i + (g > 0 ? 6 : 0), q, 101), uu = u + U * 1.5 * (i / 5 - 0.5), H = S(uu, v + g * V, 11), I = S(uu, v + g * V * 0.4, 11), inn = norm(sub(I.p, H.p)), L = 46 + 18 * h(1), an = (38 + 96 * k + 26 * (h(2) - 0.5)) * D;
      // (each still bent as it lay: out along its hinge, the end curling back)
      const w = (q: number): V3 => { const a = an - 0.75 * q; return add(mul(inn, Math.cos(a)), mul(H.n, Math.sin(a))); };
      const p1 = at3(H.p, w(0), L * 0.4), p2 = at3(p1, w(0.6), L * 0.36), p3 = at3(p2, w(1.2), L * 0.3);
      rib(b, `dr${g}${i}`, h(3) < 0.4 ? honey : ivory, [H.p, p1, p2, p3], norm(cross(H.t, w(0.5))), 3.8, 2.4, 0.5);
    }
  }
  // ---- the broken ends that stand up along its hump: uneven, none like the next ----
  for (let i = 0; i < 9; i++) {
    const h = (k: number): number => hash(i, k, 77);
    const q = S(0.26 + 0.07 * i, (i % 2 ? 1 : -1) * (6 + 38 * h(1)), 0), L = 20 + 24 * h(2), r = 2.6 + 1.4 * h(3);
    const d = norm(at3(mul(q.n, 1), q.t, -0.75 - 0.4 * h(4), [0, 1, 0], 0.3 * (h(5) - 0.5)));
    b.loft(`sp${i}`, i % 3 ? honey : ivory, along([[0, 1.1], [0.55, 0.9], [0.82, 0.95], [1, 0.12]].map(([k, w]) => ({ p: at3(q.p, d, L * k), x: r * w, y: r * w })), q.t, 5, 20), { cap: [true, false] });
  }

  // ---- the loose bones round its foot, that it drags along ----
  const foot = P.trunk[0];
  if (P.drift) for (let i = 0; i < 40; i++) {
    const h = (k: number): number => hash(i, k, 203), a = (i / 40 + 0.03 * h(1)) * 2 * Math.PI, far = P.drift * (0.82 + 0.55 * h(2)), r = 2.4 + 2.2 * h(3) ** 2, L = 9 + 11 * h(4), w = a + (h(5) - 0.5) * 1.7;
    const c: V3 = [foot.p[0] + Math.cos(a) * Math.max(foot.r, 34) * far, foot.p[1] + Math.sin(a) * foot.s * far, r + (far < P.drift ? 5 : 0)];
    if (i % 9 === 4) { const k = 1.35 + 0.35 * h(6), f: V3 = norm([Math.cos(w), Math.sin(w), 0.15]); skullSolid(b, `d${i}`, { bone: h(7) < 0.5 ? honey : old, black, fire }, [c[0], c[1], 7 * k], f, norm(cross(UP, f)), cross(f, norm(cross(UP, f))), 0.1, 0, k); } else longBone(b, `d${i}`, BONES[Math.floor(h(8) * 7)], at3(c, [Math.cos(w), Math.sin(w), 0], -L), at3(c, [Math.cos(w), Math.sin(w), 0.12 * h(9)], L), r, UP, 1);
  }

  (P.loose ?? []).forEach(([c, k, id], i) => {
    const h = (q: number): number => hash(id, q, 307), f = norm([h(1) - 0.5, h(2) - 0.5, 0.9 * (h(3) - 0.5)]), l = sq([h(4) - 0.5, 0.4, h(5) - 0.4], f);
    if (id % 6 === 0) skullSolid(b, `l${i}`, { bone: id % 4 ? honey : ivory, black, fire }, c, f, l, cross(f, l), 0.4, 0, 1.25 * k);
    else longBone(b, `l${i}`, id % 3 ? ivory : honey, at3(c, f, -10 * k), at3(c, f, 10 * k), (2.2 + 1.6 * h(6)) * k, l, 1.5);
  });

  // ---- THE MOUTH ----
  const M = P.mouth, mn = norm(M.d), ml = norm(sub([0, 1, 0], mul(mn, mn[1]))), mu = cross(mn, ml), o = M.open;
  // (its upper lip an arch, its lower jaw dropped: broader than high, its corners low)
  const hiU = 13 + 22 * o, hiL = 6 + 40 * o, wide = M.s * (0.92 + 0.08 * o);
  const lip = (deg: number, k = 1, fwd = 0): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); const wob = 1 + 0.07 * Math.sin(deg * D * 3 + 0.9) + 0.05 * Math.sin(deg * D * 5 + 2.2); return at3(M.p, mu, (c > 0 ? c * hiU * (1 - 0.2 * Math.exp(-((deg * 1) ** 2) / 700)) : c * hiL) * k * wob, ml, Math.sign(s) * Math.abs(s) ** 0.85 * wide * k * wob, mn, fwd - 9 * Math.abs(s) ** 3); };
  // the throat: going in and narrowing, dark above, lit from below
  const dp = [0, -10, -24, -40, -54], kk = [1, 0.95, 0.8, 0.6, 0.3];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 24; j++) {
    const a = j * 15, c = a + 15, low = -Math.cos((a + 7.5) * D);
    const tn = clamp(1.4 + 1.9 * low + [0.6, 0.4, 0, -0.6][i] + (hash(i, j, 5) - 0.5) * 0.9, 0, 5);
    b.quad('gorge', gorge, lip(a, kk[i], dp[i]), lip(a, kk[i + 1], dp[i + 1]), lip(c, kk[i + 1], dp[i + 1]), lip(c, kk[i], dp[i]), 0, -1, [tn, 0, tn, 0]);
  }
  // (the far end of it)
  for (let j = 0; j < 24; j++) b.tri('gorge', gorge, at3(M.p, mn, -58), lip(j * 15, 0.3, -54), lip(j * 15 + 15, 0.3, -54), 0, -1, [0.4, 0, 0.4, 0, 0.4, 0]);
  // the fire: torn tongues standing in it, the hottest deepest and lowest, each its own height and lean
  if (P.heat > 0.05) for (const [lay, fwd, k, many, high, hot, cold] of [[0, -38, 0.66, 8, 1.0, 6.6, 3.2], [1, -25, 0.83, 11, 0.72, 6.1, 2.2], [2, -12, 0.95, 13, 0.42, 5.2, 1.6]] as const) {
    for (let i = 0; i < many; i++) {
      const h = (q: number): number => hash(i + lay * 20, q, 19), x = ((i + 0.5 + 0.7 * (h(1) - 0.5)) / many) * 2 - 1, t = (P.t ?? 0) * 6.28;
      const w = (1.5 / many) * (0.6 + 0.9 * h(2)), H = high * (0.34 + 0.86 * h(3) ** 1.3 + 0.14 * Math.sin(t * 2 + i * 2.1)) * Math.sqrt(Math.max(0.05, 1 - x * x)) * Math.min(1.3, 0.35 + 0.6 * P.heat);
      const F = (a: number, y: number): V3 => at3(M.p, ml, a * wide * k, mu, -hiL * k * Math.sqrt(Math.max(0.02, 1 - Math.min(1, a * a))) + y * (hiU + hiL) * k, mn, fwd + 1 - 9 * Math.abs(a) ** 3);
      const ln = 0.3 * (h(4) - 0.5), bend = 0.07 * (h(5) - 0.5 + 0.6 * Math.sin(t + i));
      const mid = (y: number): number => x + ln * y * y + bend * Math.sin(y * 6.5);
      const wd = [1.2, 1.0, 1.05, 0.72, 0.5, 0.26, 0.02];
      for (let q = 0; q < 6; q++) {
        const y0 = q / 6, y1 = (q + 1) / 6, c0 = mixn(hot, cold, y0 ** 1.3), c1 = mixn(hot, cold, y1 ** 1.3);
        b.quad(`fire${lay}`, fire, F(mid(y0) - w * wd[q], y0 * H), F(mid(y1) - w * wd[q + 1], y1 * H), F(mid(y1) + w * wd[q + 1], y1 * H), F(mid(y0) + w * wd[q], y0 * H), 0, -1, [c0, 0, c1, 1]);
      }
    }
  }
  // the jaws: no lip, but bones of all sizes driven in side by side along its edge, one over the end of the next, none like another
  const EDGE = [[-100, -66, 7.4, 0], [-74, -44, 6.0, 5], [-52, -14, 7.8, 1], [-22, 12, 5.6, 6], [4, 42, 7.6, 2], [34, 66, 6.2, 5], [58, 100, 7.6, 0], [94, 126, 8.6, 1], [118, 158, 7.0, 4], [150, 190, 9.2, 0], [182, 218, 7.2, 5], [210, 246, 8.8, 2], [238, 268, 6.4, 3]] as const;
  EDGE.forEach(([d0, d1, r, m], i) => {
    const k = 1.05 + 0.1 * (i % 2) + 0.05 * hash(i, 3, 71), f = i % 2 ? -4 : 2, ks = [0.55, 1.28, 1.2, 0.9, 0.84, 0.92, 1.2, 1.3, 0.5];
    b.loft(`j${i}`, BONES[m], along([0, 0.05, 0.14, 0.27, 0.5, 0.73, 0.86, 0.95, 1].map((q, n2) => { const a = mixn(d0, d1, q); return { p: lip(a, k, f), x: r * ks[n2] * 0.95, y: r * ks[n2] }; }), mn, 8, 22), { cap: [true, true] });
  });
  // (under the jaw the ends of them hang loose, long and short, over the trunk: no rim, no pot; only when it is reared: low, they would be so many little legs)
  if (M.p[2] > 125) for (let i = 0; i < 9; i++) {
    const h = (k: number): number => hash(i, k, 73), a = 180 + (i - 4) * 17 + 8 * (h(1) - 0.5), p = lip(a, 1.12, -2), L = 20 + 26 * h(2);
    const d = norm([mn[0] * -0.35 + 0.2 * (h(3) - 0.5), Math.sin(a * D) * 0.45 + 0.5 * (h(4) - 0.5), -1]), e = at3(p, d, L);
    if (e[2] > 6) longBone(b, `jh${i}`, BONES[Math.floor(h(5) * 7)], p, e, 2.8 + 2.4 * h(6), mn, 3);
  }
  // teeth: splinters of the dead, long and short, driven in; those above hang, those below stand
  const fang = (nm: string, deg: number, L: number, r: number, tw: number): void => {
    const p = lip(deg, 1.02, 5), inn = norm(sub(at3(M.p, ml, Math.sin(deg * D) * wide * 0.8), p)), d = norm(at3(inn, mn, 0.3, ml, tw));
    b.loft(nm, tooth, along([[-0.12, 1.2], [0.25, 1.1], [0.62, 0.74], [1, 0.08]].map(([k, w], i) => ({ p: at3(p, d, L * k, mn, i === 2 ? 1.8 : 0), x: r * w, y: r * w * 0.8 })), mn, 5, 18), { cap: [true, false] });
  };
  const bite = 0.55 + 0.45 * o;
  ([[-82, 11, 2.9], [-68, 19, 3.6], [-52, 13, 3.0], [-39, 30, 4.7], [-22, 17, 3.5], [-9, 24, 3.9], [7, 13, 3.0], [21, 33, 5.0], [38, 17, 3.4], [53, 25, 4.1], [70, 14, 3.1], [84, 10, 2.8]] as const).forEach(([a, L, r], i) => fang(`tu${i}`, a, L * bite, r, 0.35 * (hash(i, 3, 8) - 0.5)));
  ([[-102, 12, 3.0], [-117, 24, 4.2], [-133, 14, 3.2], [-147, 29, 4.7], [-163, 15, 3.4], [-177, 21, 3.7], [169, 12, 3.0], [155, 27, 4.6], [139, 15, 3.2], [123, 22, 4.0], [106, 11, 2.9]] as const).forEach(([a, L, r], i) => fang(`tl${i}`, a, L * bite, r, 0.35 * (hash(i, 6, 8) - 0.5)));
  // ---- its brow: seven skulls crowded over the mouth, shoulder to shoulder, none the head of it ----
  const mat = { bone: ivory, black, fire }, mat2 = { bone: honey, black, fire };
  const lk = P.look ?? 0, jw = P.jaws ?? 0.3;
  ([[-84, 1.45, -4], [-58, 1.7, 5], [-31, 1.95, 11], [-6, 1.65, 5], [17, 2.05, 12], [43, 1.75, 8], [69, 1.6, 0]] as const).forEach(([a, k, f], i) => {
    const c = lip(a, 1 + (9 + 7.4 * k) / Math.hypot(hiU * Math.cos(a * D), wide * Math.sin(a * D)), f - 7);
    const out = norm(sub(c, M.p)), up = norm(at3(mul(mu, 1), out, 0.5));
    const fw0 = turn(norm(at3(sq(mn, up), ml, 0.35 * Math.sin(a * D))), up, lk * (1 + 0.5 * hash(i, 9, 2)) + 14 * (hash(i, 8, 2) - 0.5));
    const nod = (P.nod ?? 0) * (0.8 + 0.4 * hash(i, 5, 2)) * D, fw = norm(add(mul(fw0, Math.cos(nod)), mul(up, -Math.sin(nod)))), top = norm(add(mul(up, Math.cos(nod)), mul(fw0, Math.sin(nod))));
    skullSolid(b, `s${i}`, i % 2 ? mat2 : mat, c, fw, cross(top, fw), top, jw * (0.4 + hash(i, 7, 2)), 0.8, k);
  });
  // (and others of the crowd, on its shoulders and its back)
  ([[0.78, -72, 1.5, 40], [0.66, 48, 1.7, -50], [0.5, -34, 1.75, 150], [0.3, 40, 1.6, 190], [0.36, -98, 1.5, 100], [0.14, -14, 1.55, 175], [0.46, 100, 1.5, -100], [0.6, 160, 1.7, 175], [0.42, 202, 1.85, 190], [0.26, 168, 1.6, 170]] as const).forEach(([u, v, k, yaw], i) => {
    if (P.door && i === 4) return;
    const q = S(u, v, 6 * k), up = norm(add(q.n, [0, 0, 0.7])), fw = turn(sq(q.t, up), up, yaw + lk);
    skullSolid(b, `t${i}`, i % 2 ? mat : mat2, q.p, fw, cross(up, fw), up, jw * hash(i, 6, 2), 0.5, k);
  });

  // ---- THE ARMS ----
  for (const [nm, A] of Object.entries(P.arms)) {
    const sh = S(A.u, A.v, A.k * 0.6), to = sub(A.hand, sh.p), dist = len(to), R = Math.min(dist, (A.up + A.fore) * 0.995), t = norm(to);
    if (dist > R + 0.5) (globalThis as { __agShort?: string[] }).__agShort?.push(`${nm} ${(dist - R).toFixed(0)}`);
    const x = (A.up * A.up - A.fore * A.fore + R * R) / (2 * R), y = Math.sqrt(Math.max(0, A.up * A.up - x * x)), pole = sq(A.pole, t);
    const el = at3(sh.p, t, x, pole, y), wr = at3(sh.p, t, R), k = A.k, side = A.v >= 0 ? -1 : 1;
    const m1 = nm.endsWith('L') ? ivory : honey, m2 = nm.endsWith('L') ? honey : ivory;
    // the upper arm: one great bone, two lesser bound to it
    const ut = norm(sub(el, sh.p)), a1 = sq(pole, ut), a2 = cross(ut, a1);
    longBone(b, `${nm}u`, ivory, at3(sh.p, ut, -k * 0.5), el, k * 0.86, a1, 2, 1.5);
    longBone(b, `${nm}u2`, m2, at3(sh.p, ut, 2, a1, -k * 0.7, a2, k * 0.95), at3(el, ut, -k * 1.3, a2, k * 1.0, a1, -k * 0.5), k * 0.55, a2, 2);
    longBone(b, `${nm}u3`, m1, at3(sh.p, ut, 2, a1, -k * 0.7, a2, -k * 0.95), at3(el, ut, -k * 1.6, a2, -k * 1.0, a1, -k * 0.5), k * 0.5, mul(a2, -1), 2);
    // the shoulder and the elbow: heads of joints as big as a skull
    b.ball(`${nm}sb`, honey, sh.p, mul(ut, k * 1.5), mul(a1, k * 1.6), mul(a2, k * 1.7), 5, 7);
    b.ball(`${nm}eb`, m1, at3(el, a1, k * 0.25), mul(ut, k * 1.15), mul(a1, k * 1.25), mul(a2, k * 1.35), 5, 7);
    // the forearm: two bones, the dark between them
    const ft = norm(sub(wr, el)), f1 = sq(A.n, ft), f2 = cross(ft, f1);
    longBone(b, `${nm}f`, m1, at3(el, f2, k * 0.62), at3(wr, f2, k * 0.62, ft, -k * 0.2), k * 0.66, f2, 2.5, 1.45);
    longBone(b, `${nm}f2`, m2, at3(el, f2, -k * 0.62, ft, -k * 0.6), at3(wr, f2, -k * 0.62, ft, -k * 0.2), k * 0.56, mul(f2, -1), 2.5, 1.45);
    deadHand(b, `${nm}h`, ivory, wr, norm(A.d), A.n, side, A.curl ?? 0.05, A.big, A.spread ?? 1, A.floor ? 0 : null);
    // (DRIVEN INTO THE FLOOR: a black hole where it goes in, the paving broken up round it; what is under the floor is not seen)
    if (wr[2] < 0) {
      const [p, q] = el[2] > 0 ? [el, wr] : [sh.p, el], f = clamp(p[2] / Math.max(1, p[2] - q[2])), c = lerp3(p, q, f), big = k * 2.1;
      for (let i = 0; i < 9; i++) { const e = (j: number): V3 => { const a = (j / 9) * 2 * Math.PI, w = big * (0.8 + 0.45 * hash(j % 9, 7, nm.length)); return [c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w, 0.5]; }; b.tri(`${nm}o`, black, [c[0], c[1], 0.5], e(i), e(i + 1), 0, 0); }
      for (let i = 0; i < 7; i++) {
        const h = (j: number): number => hash(i, j, 911 + nm.length), a = (i + 0.5 * h(1)) * 0.9, w = big * (1.15 + 0.35 * h(2)), o: V3 = [Math.cos(a), Math.sin(a), 0], y = norm(cross(UP, o)), nn = norm(at3(UP, o, -0.7 - 0.5 * h(3)));
        b.block(`${nm}q${i}`, old, [c[0] + o[0] * w, c[1] + o[1] * w, 4], mul(y, 7 + 5 * h(4)), mul(cross(nn, y), 6 + 4 * h(5)), mul(nn, 1.9), -0.1);
      }
      const keep = b.tris.filter((t) => t.p.some((z) => z[2] > 0));
      b.tris.length = 0;
      for (const t of keep) { t.p = t.p.map((z) => [z[0], z[1], Math.max(0, z[2])] as V3) as unknown as typeof t.p; b.tris.push(t); }
    }
  }
  // ---- the arms of the dead shot out over the floor from under it: forearm to forearm, hand over wrist, a broad hand clawed into the floor at the end ----
  (P.shot ?? []).forEach(([deg, far, high], i) => {
    // (not yet out from under it)
    if (far < 84) return;
    const hi = clamp(high / 60);
    const w: V3 = [Math.cos(deg * D), Math.sin(deg * D), 0], sd: V3 = [-w[1], w[0], 0], h = (q: number): number => hash(i, q, 61), big = 5.6 + 0.9 * h(1), k = 7.6 + 1.6 * h(2);
    const from: V3 = [0, 0, 0], end = far - 8.6 * big, st = 34, seg = 2;
    const at = (q: number): V3 => at3(from, w, mixn(st, end, q), sd, 9 * Math.sin(q * Math.PI * 1.1) * (i % 2 ? 1 : -1), UP, mixn(20 + 0.62 * high, 15 + high, q) + 13 * Math.sin(q * Math.PI) - 0.24 * high * Math.sin(q * Math.PI));
    for (let g = 0; g < seg; g++) {
      const a = at(g / seg), c = at((g + 1) / seg), t = norm(sub(c, a)), y = norm(cross(UP, t));
      longBone(b, `x${i}a${g}`, g ? ivory : honey, at3(a, y, k * 0.6), at3(c, y, k * 0.55), k * 0.68, y, 2, 1.45);
      longBone(b, `x${i}b${g}`, g ? honey : old, at3(a, y, -k * 0.6), at3(c, y, -k * 0.55), k * 0.56, mul(y, -1), 2, 1.45);
      b.ball(`x${i}j${g}`, g ? ivory : honey, at3(a, UP, 1), mul(t, k * 1.3), mul(y, k * 1.45), mul(cross(t, y), k * 1.15), 5, 7);
    }
    deadHand(b, `x${i}h`, ivory, at(1), norm(at3(w, UP, mixn(-0.1, 0.9, hi))), norm(at3(UP, w, -0.9 * hi)), deg > 0 ? -1 : 1, mixn(0.16, 0.42, hi), big, 0.95, hi > 0.12 ? null : 0);
  });
  // ---- the fire's light on all that faces it ----
  const g = P.heat * (0.55 + 0.6 * o);
  b.glows.push({ a: at3(M.p, ml, -wide * 0.5, mn, 10 + 16 * o, mu, -hiL * 0.2), b: at3(M.p, ml, wide * 0.5, mn, 10 + 16 * o, mu, -hiL * 0.2), r: 28 + 18 * o, k: 0.75 * g });
  // ---- fallen apart: each bone thrown from the middle of it, turning, down to the floor, and still ----
  if (P.apart) {
    const T = P.apart, mid: V3 = [P.trunk[2].p[0], 0, P.trunk[2].p[2] * 0.8], by = new Map<string, typeof b.tris>(), G = 760, names = b.partNames();
    // (a skull goes whole, and a hand on its wrist: not in crumbs)
    const whole = (n: string): string => /^(?:[std]\d+|l\d+)(?=[a-z])/.exec(n)?.[0] ?? /^.*?[LR]h(?=[a-z])/.exec(n)?.[0] ?? n;
    for (const t of b.tris) { const n = whole(names[t.g]), l = by.get(n); if (l) l.push(t); else by.set(n, [t]); }
    b.tris.length = 0;
    let g = 0;
    for (const [n, l] of by) {
      g++;
      if (/^(core|hole)/.test(n)) continue;
      // (THE SEVEN SKULLS OF ITS BROW fall last and by themselves, in the game: amalgam_giant.gd `skulls_down`; painted only till then)
      if (T >= BROW_GOES && /^s\d/.test(n)) continue;
      // (THE FIRE goes down with the mouth, shrinks, and is out before the last skull lies)
      if (/^(gorge|fire)/.test(n)) {
        const q = clamp((T - 0.45) / 0.75), z0 = P.mouth.p[2], down = Math.max(20, z0 - 380 * Math.max(0, T - 0.45) ** 2) - z0, s = (1 - q) ** 0.7;
        if (q >= 1 || (n === 'gorge' && T > 0.6)) continue;
        for (const t of l) { t.p = t.p.map((p) => [P.mouth.p[0] + (p[0] - P.mouth.p[0]) * s, P.mouth.p[1] + (p[1] - P.mouth.p[1]) * s, Math.max(0.5, z0 + down + (p[2] - z0) * s)] as V3) as unknown as typeof t.p; b.tris.push(t); }
        continue;
      }
      const h = (k: number): number => hash(g, k, 811), c = mul(l.reduce((a, t) => add(a, add(t.p[0], add(t.p[1], t.p[2]))), [0, 0, 0] as V3), 1 / (l.length * 3)), out = norm(sub(c, mid));
      const vel: [number, number, number] = [out[0] * (34 + 92 * h(1)) + 30 * (h(2) - 0.5), out[1] * (34 + 92 * h(1)) + 30 * (h(3) - 0.5), 60 + 170 * h(4) + 40 * out[2]];
      // (from the hands down: hands, forearms, upper arms; the trunk; the mouth; the skulls last)
      const arm = /^(?:front|hind|reach|top|back)[LR](.)/.exec(n)?.[1], late = arm ? { h: 0, f: 0.08, e: 0.12, u: 0.16, s: 0.24 }[arm]! + 0.09 * h(5) : /^s\d/.test(n) ? 9 : /^t\d/.test(n) ? 0.5 + 0.3 * h(5) : /^(j|tu|tl)\d/.test(n) ? 0.5 + 0.16 * h(5) : /^[dl]\d/.test(n) ? 0 : 0.28 + 0.26 * h(5), low = 3 + 3 * h(6), tt = Math.max(0, T - late), whole1 = Math.max(0.1, ALL_DOWN - late);
      // (thrown no higher than lets it lie when the last picture of it is painted)
      vel[2] = Math.min(vel[2], (low - c[2]) / whole1 + (G / 2) * whole1);
      const land = (vel[2] + Math.sqrt(vel[2] ** 2 + 2 * G * Math.max(0, c[2] - low))) / G, f = Math.min(tt, land), d: V3 = [c[0] + vel[0] * f, c[1] + vel[1] * f, Math.max(low, c[2] + vel[2] * f - (G / 2) * f * f)];
      const ax = norm([h(7) - 0.5, h(8) - 0.5, 0.6 * (h(9) - 0.5)]), an = (200 + 420 * h(10)) * f, go = (p: V3): V3 => { const q2 = add(d, turn(sub(p, c), ax, an)); return [q2[0], q2[1], Math.max(0.4, q2[2])]; };
      for (const t of l) { t.p = [go(t.p[0]), go(t.p[1]), go(t.p[2])]; t.n = turn(t.n, ax, an); b.tris.push(t); }
    }
    const left = clamp(1 - (T - 0.45) / 0.75);
    if (left > 0) b.glows.forEach((l) => { const dz = Math.min(0, -380 * Math.max(0, T - 0.45) ** 2); l.a = [l.a[0], l.a[1], Math.max(14, l.a[2] + dz)]; l.b = [l.b[0], l.b[1], Math.max(14, l.b[2] + dz)]; l.k *= left; });
    else b.glows.length = 0;
  }
  // ---- all of it at the size it is painted ----
  const z = (p: V3): V3 => mul(p, SIZE);
  for (const t of b.tris) t.p = [z(t.p[0]), z(t.p[1]), z(t.p[2])];
  b.glows.forEach((l, i) => { b.glows[i] = { a: z(l.a), b: z(l.b), r: l.r * SIZE, k: l.k }; });
  return b;
}

/** Its brow's seven skulls as it comes apart: [tiles ahead, tiles to its left, dots up]. */
export function browAt(P: AgPose): V3[] {
  const b = solidOf(P), names = b.partNames();
  return Array.from({ length: 7 }, (_, i) => { const l = b.tris.filter((t) => new RegExp(`^s${i}(?!\\d)`).test(names[t.g])); const c = mul(l.reduce((a, t) => add(a, add(t.p[0], add(t.p[1], t.p[2]))), [0, 0, 0] as V3), 1 / Math.max(1, l.length * 3)); return [+(c[0] / 39.19).toFixed(3), +(c[1] / 39.19).toFixed(3), Math.round(c[2])] as V3; });
}

export function paintAg(P: AgPose, view: PaintView, flat = false): Drawn7 {
  const C = AG_CANVAS;
  const d = paint7(solidOf(P), stage(view, C.ax, C.ay, C), [], C.w, C.h, flat ? null : ENEMY_RIM);
  return d;
}
