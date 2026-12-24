// THE NECROMANCER'S MOVES: keys of her body and her scythe (necromancer.ts `Pose`), thirty pictures a second. Every blow starts in the hips and the back, the
// scythe comes last and goes furthest, and its weight takes her on into the next. The gown is never keyed in a move played once: it is let hang and comes
// after her (`cloth`), stepped 120 times a second.
//   REAP ONE     coiled to her right, low across to her left
//   REAP TWO     out of that twist: she turns whole round on the spot, faster and faster, and the blade's outer side comes across
//   REAP THREE   up from behind her shoulder and over; the hook comes down behind whoever stands there, and she hauls it home
import { REST, SIDES, bladeLine, herBones, paintNecromancer } from './necromancer';
import type { Around, Canvas, Her, Painted, Pose, ScytheLook } from './necromancer';
import { dot, len, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import type { WuSide } from '../warrior_up';

export type K = Partial<Pose>;
export interface Move {
  keys: readonly (readonly [number, K])[];
  /** How many pictures; of a loop, how many before it begins again. */
  n: number; loop?: boolean;
  /** The picture in which the blow lands; the moves that may follow from its picture `next` on (after it she goes back to rest). */
  hit?: number; next?: number;
  /** Its gown is keyed (loops). */
  hung?: boolean;
  /** Where the blade cuts: from picture to picture (its sweep). */
  cut?: readonly [number, number];
}
const D = Math.PI / 180, cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
/** THE SCYTHE IN A LEVEL SWING: the haft points round to `az`; the right hand is `r` from her middle and `off` degrees behind it, so that the haft goes past her side. */
const reap = (az: number, off: number, r: number, z: number, el: number, more: K = {}): K => ({ az, el, roll: 0, gx: r * cos(az - off), gy: r * sin(az - off), gz: z, pol: 1, gr: r, off, hr: 17, hl: 4, on: 1, ...more });
/** (rest again after a whole turn to her right) */
const round = (p: K, n: number): K => ({ ...p, yaw: (p.yaw ?? 0) - 360 * n, hy: (p.hy ?? 0) - 360 * n, az: (p.az ?? REST.az) - 360 * n });

const END1: K = { ...reap(138, 52, 15, 25, 6), px: 9, pz: -5, yaw: 46, twist: 34, pitch: 7, bend: 6, side: -4, hy: 14 };
const END2: K = { ...reap(-490, 40, 15, 27, 14), px: 2, pz: -5, yaw: -398, twist: -24, pitch: 2, bend: 2, side: 3, hy: -366 };
const PULLED: K = { az: -10, el: 22, roll: 90, gx: 6, gy: -12, gz: 28, hr: 27, hl: 18, on: 1, px: -9, pz: -6, yaw: -40, twist: -22, pitch: -16, bend: -7, hy: 0, hp: 4 };

const STEP0: K = { az: -22, el: 171, roll: 90, gx: -3, gy: -13, gz: 33, hr: 24, hl: 10, on: 1, yaw: -34, twist: -24, hy: 0, px: 0, pz: -2, pitch: 4, bend: 0, side: 0, hp: 2 };
const STEP1: K = { ...STEP0, pz: -4, px: 2, pitch: 9, bend: 2, grow: 1 };
const STEP2: K = { ...STEP0, pz: -7, px: 4, pitch: 14, bend: 5, el: 168, grow: 2, gz: 34 };
const STEP3: K = { ...STEP0, pz: -9, px: 6, pitch: 19, bend: 8, el: 165, grow: 3, gz: 35, hp: -6 };
const FLUNG: K = { thrown: 1, grow: 0, px: 21, pz: -10, yaw: 28, twist: 36, pitch: 35, bend: 20, hy: 0, hp: -18, side: -4, gx: 19, gy: 0, gz: 27, on: 0, lx: -9, ly: 16, lz: 34, az: 0, el: 20, roll: 90, hr: 24, hl: 10 };
const AWAITS: K = { ...FLUNG, px: 4, pz: -4, yaw: -8, twist: -10, pitch: 5, bend: 2, hp: 0, gx: 18, gy: -8, gz: 36, lx: 4, ly: 13, lz: 26, side: 0 };

const hold = (step: K, wob: number, n = 16): Move => ({ n, loop: true, hung: true, keys: [0, 4, 8, 12, 16].map((f, i) => [f * n / 16, { ...step, sx: -3, flare: 1.1 + wob * 0.05, pz: (step.pz ?? 0) - [0, 0.7, 1.2, 0.7, 0][i] * (0.6 + wob), el: (step.el ?? 0) + [0, 1.2, 0.2, -1.2, 0][i] * wob, side: [0, 1.4, 0, -1.4, 0][i] * wob, sy: [0, 1.6, 0, -1.6, 0][i] }] as const) });
const go = (step: K): Move => ({
  n: 18, hit: 8, keys: [
    [0, step],
    [4, { ...step, pz: (step.pz ?? 0) - 2.5, px: (step.px ?? 0) - 15, pitch: -13, bend: -13, yaw: -50, twist: -36, el: (step.el ?? 0) + 5, gz: 34, hr: 22, hl: 10 }],
    [6, { ...step, pz: (step.pz ?? 0) - 4, px: (step.px ?? 0) - 18, pitch: -13, bend: -13, yaw: -50, twist: -36, el: (step.el ?? 0) + 8, gz: 33, gx: 2.5, gy: -12.5, hr: 22, hl: 11 }],
    [7, { ...step, px: 1, pz: -5, pitch: 6, bend: -6, yaw: -30, twist: -34, el: 128, az: -14, gx: 0, gz: 42 }],
    [7.9, { ...step, px: 7, pz: -4, pitch: 14, bend: 6, yaw: -4, twist: 0, el: 100, az: 0, gx: 10, gy: -8, gz: 46 }],
    [8, { ...FLUNG, px: 7, pz: -4, pitch: 14, bend: 6, yaw: -2, twist: 2, gx: 12, gy: -7, gz: 45 }],
    [9, { ...FLUNG, px: 16, pz: -8, pitch: 27, bend: 15, yaw: 18, twist: 22, gx: 20, gz: 38 }],
    [11, FLUNG],
    [13, { ...FLUNG, pz: -11.5, px: 22 }],
    [18, AWAITS],
  ],
});
const SEAT: K = { sit: 1, pz: -8, px: -5, pitch: -4, bend: -3, side: 0, yaw: 0, twist: 0, hy: 0, hp: -2, gx: 12, gy: -18, gz: 38, az: -60, el: 86, roll: 98, on: 0, lx: 15, ly: 9, lz: 27 };
const GLIDE: K = { pitch: 13, bend: -4, px: 0, pz: 0.5, sx: -11, sz: 1.5, flare: 1.06, hp: -4, gx: 12, gy: -20, gz: 34, az: -50, el: 91, roll: 108, hr: 26, lx: -11, ly: 14, lz: 29 };
/** (in a town the blade is no threat: the scythe stands close at her side, its blade turned from her, her free hand on her breast) */
const TOWN: K = { gx: 12, gy: -22, gz: 34, az: -60, el: 87, roll: 98, hr: 29, lx: 8.5, ly: -1, lz: 34 };

export const MOVES: Record<string, Move> = {
  stand: { n: 60, loop: true, hung: true, keys: [
    [0, {}], [15, { pz: 0.7, sy: 0.8, el: 86, lz: 36.6 }], [30, { pz: 1, sx: -0.8, flare: 1.05, lz: 37 }], [45, { pz: 0.4, sy: -0.8, el: 84, lz: 36.4 }], [60, {}],
  ] },
  // (now and then: she turns the blade in her hand and looks along it)
  habit1: { n: 60, hung: true, keys: [
    [0, {}], [10, { hy: -34, hp: -8, twist: -10 }], [20, { hy: -44, hp: -12, roll: 58, twist: -14, el: 83 }], [34, { hy: -44, hp: -12, roll: 140, twist: -14, el: 83 }], [46, { hy: -20, roll: 104, twist: -4 }], [60, {}],
  ] },
  // (or she lifts her open hand, palm up, and looks at what rises from it)
  habit2: { n: 60, hung: true, keys: [
    [0, {}], [12, { lx: 15, ly: 6, lz: 37, hy: 14, hp: 6, twist: 6 }], [24, { lx: 16, ly: 6, lz: 41, hy: 16, hp: -4, twist: 8, pz: 1.2 }], [40, { lx: 16, ly: 6, lz: 42, hy: 16, hp: -10, twist: 8, pz: 1.4 }], [50, { lx: 12, ly: 9, lz: 34, hy: 4, hp: 2 }], [60, {}],
  ] },
  run: { n: 20, loop: true, hung: true, keys: [
    [0, GLIDE], [5, { ...GLIDE, pz: 1.4, sy: 2.4, sx: -12.5, sz: 2.4 }], [10, { ...GLIDE, pz: 1.9, sx: -11.5 }], [15, { ...GLIDE, pz: 1.4, sy: -2.4, sx: -12.5, sz: 2.4 }], [20, GLIDE],
  ] },
  town_stand: { n: 60, loop: true, hung: true, keys: [
    [0, TOWN], [15, { ...TOWN, pz: 0.6, sy: 0.7 }], [30, { ...TOWN, pz: 1, hy: 8, flare: 1.04 }], [45, { ...TOWN, pz: 0.4, sy: -0.7, hy: 6 }], [60, TOWN],
  ] },
  town_walk: { n: 24, loop: true, hung: true, keys: [
    [0, { ...TOWN, pitch: 5, sx: -5 }], [6, { ...TOWN, pitch: 5, sx: -6, sy: 1.8, pz: 0.7 }], [12, { ...TOWN, pitch: 5, sx: -5, pz: 1 }], [18, { ...TOWN, pitch: 5, sx: -6, sy: -1.8, pz: 0.7 }], [24, { ...TOWN, pitch: 5, sx: -5 }],
  ] },
  tap1: { n: 30, hit: 8, next: 18, cut: [6.6, 11.5], keys: [
    [0, {}],
    [2, { ...reap(-112, 24, 19, 31, 36, { roll: 40 }), px: -4, pz: -3, yaw: -36, twist: -26, pitch: 2, on: 0.6, hr: 21, hl: 8 }],
    [4.5, { ...reap(-154, 28, 17, 27, 6), px: -10, pz: -6, yaw: -55, twist: -42, pitch: -3, bend: -3, side: 8, hy: -12 }],
    [6, { ...reap(-164, 28, 17, 27, 5), px: -12, pz: -7.5, yaw: -61, twist: -47, pitch: -5, bend: -5, side: 10, hy: -13 }],
    [7, { ...reap(-128, 36, 19, 26, 2), px: 0, pz: -9, yaw: -32, twist: -44, pitch: 11, bend: 3, side: 4, hy: -6 }],
    [8, { ...reap(-6, 32, 18, 22, -3), px: 18, pz: -10, yaw: 12, twist: 4, pitch: 29, bend: 17, side: -4, hy: 0, hp: -6 }],
    [9, { ...reap(34, 38, 17, 22, -1), px: 21, pz: -10, yaw: 30, twist: 20, pitch: 27, bend: 17, side: -6, hy: 5 }],
    [10.5, { ...reap(84, 45, 16, 23, 2), px: 21, pz: -9, yaw: 44, twist: 32, pitch: 21, bend: 15, side: -7, hy: 10 }],
    [13, { ...END1, az: 146, px: 14, pz: -6, pitch: 11 }],
    [18, END1],
    [24, { ...reap(60, 58, 17, 30, 52, { roll: 50 }), px: 4, pz: -2, yaw: 14, twist: 8, on: 0.3, hr: 22, hl: 10 }],
    [30, {}],
  ] },
  // (she winds herself up by turning: once whole round to her right on the spot, faster and faster, and out of the turn the blade's outer side comes across)
  tap2: { n: 32, hit: 9, next: 19, cut: [6, 12], keys: [
    [0, END1],
    [1.5, { ...reap(104, 48, 15, 30, 7), px: 6, pz: -8, yaw: 30, twist: 42, pitch: 6, bend: 5, side: -2, hy: 0 }],
    [3.5, { ...reap(35, 40, 16, 33, 8), px: 2, pz: -7, yaw: -58, twist: 36, pitch: 4, bend: 0, side: 6, hy: -70 }],
    [5.3, { ...reap(-34, 38, 17, 35, 9), px: -3, pz: -5, yaw: -132, twist: 32, pitch: 0, bend: -4, side: 11, hy: -160 }],
    [7, { ...reap(-84, 38, 17, 36, 9), px: -5, pz: -4, yaw: -205, twist: 30, pitch: -3, bend: -7, side: 12, hy: -262 }],
    [8, { ...reap(-214, 38, 18, 35, 5), px: 4, pz: -5, yaw: -290, twist: 20, pitch: 6, bend: 0, side: 9, hy: -330 }],
    [9, { ...reap(-368, 36, 18, 33, 0), px: 15, pz: -8, yaw: -372, twist: 0, pitch: 14, bend: 8, side: 6, hy: -360 }],
    [10.2, { ...reap(-418, 38, 17, 32, 2), px: 16, pz: -8, yaw: -390, twist: -14, pitch: 13, bend: 7, side: 6, hy: -362 }],
    [12, { ...reap(-466, 40, 16, 30, 8), px: 13, pz: -7, yaw: -400, twist: -24, pitch: 9, bend: 5, side: 5, hy: -365 }],
    [14, { ...END2, az: -496, px: 6 }],
    [19, END2],
    [25, round({ pol: 0.5, gr: 21, az: -78, el: 58, roll: 60, gx: 7, gy: -18, gz: 31, hr: 22, hl: 10, on: 0.3, yaw: -12, twist: -8, px: 1, pz: -2 }, 1)],
    [32, round({}, 1)],
  ] },
  tap3: { n: 32, hit: 9, next: 19, cut: [6.6, 9.6], keys: [
    [0, { ...END2, yaw: -38, hy: -6, az: -130 }],
    [3, { az: -60, el: 92, roll: 60, gx: 0, gy: -17, gz: 37, hr: 20, hl: 12, on: 1, px: -4, pz: -1, yaw: -40, twist: -24, pitch: -4, bend: -4, hy: 0 }],
    [6, { az: -6, el: 158, roll: 90, gx: 2, gy: -8, gz: 49, hr: 18, hl: 5, on: 1, px: -8, pz: 4, yaw: -24, twist: -20, pitch: -13, bend: -15, hy: 0, hp: 6 }],
    [7, { az: -5, el: 150, roll: 90, gx: 3, gy: -8, gz: 50, hr: 18, hl: 5, on: 1, px: -6, pz: 4, yaw: -18, twist: -16, pitch: -11, bend: -13, hy: 0, hp: 4 }],
    [8, { az: -3, el: 130, roll: 90, gx: 8, gy: -8, gz: 49, hr: 17, hl: 4, on: 1, px: 5, pz: 0, yaw: 0, twist: 2, pitch: 10, bend: 6, hy: 0 }],
    [9, { az: 0, el: 19, roll: 90, gx: 19, gy: -8, gz: 32, hr: 17, hl: 4, on: 1, px: 20, pz: -9, yaw: 14, twist: 12, pitch: 35, bend: 24, hy: 0, hp: -10 }],
    [10.5, { az: 0, el: 17, roll: 90, gx: 19, gy: -8, gz: 33, hr: 17, hl: 4, on: 1, px: 20, pz: -10, yaw: 12, twist: 10, pitch: 35, bend: 25, hy: 0, hp: -10 }],
    [14, PULLED],
    [19, { ...PULLED, px: -5, pz: -5, pitch: -6 }],
    [26, { az: -40, el: 58, roll: 94, gx: 8, gy: -18, gz: 31, hr: 26, hl: 15, on: 0.2, px: -1, pz: -1, yaw: -10, twist: -6 }],
    [32, {}],
  ] },
  hold: { n: 22, hit: 6, keys: [
    [0, {}],
    [3.5, { gz: 45, gx: 9, gy: -17, pz: 3, pitch: -6, bend: -8, hp: -8, lx: 6, ly: 12, lz: 38, el: 88 }],
    [5, { gz: 46, gx: 10, gy: -17, pz: 3.4, pitch: -7, bend: -8, hp: -8, lx: 5, ly: 13, lz: 40, el: 89 }],
    [6, { gz: 33.8, gx: 12, gy: -16, pz: -4.5, px: 2, pitch: 10, bend: 8, yaw: 10, twist: 12, lx: 21, ly: 6, lz: 38, el: 90, hp: -4 }],
    [8, { gz: 34.8, gx: 12, gy: -16, pz: -5.5, px: 3, pitch: 11, bend: 8, yaw: 10, twist: 14, lx: 22, ly: 6, lz: 40, el: 90, hp: -4 }],
    [14, { gz: 33.4, gx: 12, gy: -16, pz: -4, px: 2, pitch: 8, bend: 5, yaw: 8, twist: 10, lx: 21, ly: 7, lz: 39, el: 90 }],
    [22, {}],
  ] },
  roll: { n: 14, hung: true, keys: [
    [0, {}],
    [1, { shut: 0.7, tumble: 18, axis: 18, pz: -5, pitch: 26, bend: 20, gx: 11, gy: -14, gz: 28, az: -8, el: 24, roll: 40, hr: 26, hl: 14, on: 0, lx: 9, ly: 6, lz: 24 }],
    [2, { shut: 1, tumble: 58, axis: 19, pz: -10, pitch: 45, bend: 40, gx: 9, gy: -13.5, gz: 26, az: 0, el: 4, roll: 0, hr: 26, hl: 14, on: 0, lx: 9, ly: 6, lz: 24 }],
    [7, { shut: 1, tumble: 300, axis: 19, pz: -10, pitch: 45, bend: 40, gx: 9, gy: -13.5, gz: 26, az: 0, el: 4, roll: 0, hr: 26, hl: 14, on: 0, lx: 9, ly: 6, lz: 24 }],
    [9, { shut: 0.7, tumble: 360, axis: 19, pz: -9, pitch: 26, bend: 16, gx: 11, gy: -15, gz: 28, az: -14, el: 26, roll: 30, hr: 26, hl: 14, on: 0, lx: 9, ly: 6, lz: 28 }],
    [11, { shut: 0.15, tumble: 360, axis: 19, pz: -4, pitch: 10, bend: 4, az: -50, el: 66, roll: 86, flare: 1.35 }],
    [14, { tumble: 360, axis: 19 }],
  ] },
  big_in: { n: 12, keys: [[0, {}], [5, { az: -24, el: 124, roll: 92, gx: 2, gy: -16, gz: 38, hr: 24, hl: 11, on: 0.8, yaw: -26, twist: -20, pz: 1, pitch: -3 }], [10, { ...STEP0, pz: -4 }], [12, STEP0]] },
  big_0: hold(STEP0, 0), big_1: hold(STEP1, 0.15), big_2: hold(STEP2, 0.45), big_3: hold(STEP3, 1),
  // (from one step to the next: her dead fall, their bones climb, and the weight comes on her)
  big_up1: { n: 6, keys: [[0, STEP0], [3, { ...STEP1, grow: 0.7, pz: -7 }], [6, STEP1]] },
  big_up2: { n: 6, keys: [[0, STEP1], [3, { ...STEP2, grow: 1.7, pz: -10 }], [6, STEP2]] },
  big_up3: { n: 6, keys: [[0, STEP2], [3, { ...STEP3, grow: 2.7, pz: -12.5 }], [6, STEP3]] },
  big_go1: go(STEP1), big_go2: go(STEP2), big_go3: go(STEP3),
  big_wait: { n: 16, loop: true, hung: true, keys: [[0, AWAITS], [8, { ...AWAITS, pz: -5, gz: 37 }], [16, AWAITS]] },
  big_end: { n: 20, hit: 1, keys: [
    [0, AWAITS], [0.9, AWAITS],
    [1, { ...AWAITS, thrown: 0, az: -50, el: 60, roll: 90, hr: 18 }],
    [3, { az: -96, el: 74, roll: 100, gx: 4, gy: -20, gz: 36, px: -8, pz: -5, yaw: -44, twist: -28, pitch: -10, bend: -6, side: -4, lx: 9, ly: 12, lz: 32, on: 0, hr: 26 }],
    [7, { az: -140, el: 82, roll: 60, gx: 3, gy: -20, gz: 38, px: -8, pz: -7, yaw: -40, twist: -24, pitch: -6, bend: -2, on: 0, lx: 10, ly: 8, lz: 35 }],
    [20, {}],
  ] },
  struck_f: { n: 11, keys: [[0, {}], [1.5, { px: -8, pz: -2, pitch: -15, bend: -14, hp: 16, side: 5, yaw: 10, lx: 14, ly: 12, lz: 36, gx: 9, gy: -20 }], [3, { px: -10, pz: -4, pitch: -11, bend: -8, hp: -14, side: 4, yaw: 10, gx: 9, gy: -20 }], [7, { px: -2, pz: -2, pitch: 9, bend: 6, hp: -4, yaw: -12, twist: -8 }], [11, {}]] },
  struck_b: { n: 11, keys: [[0, {}], [1.5, { px: 8, pz: -3, pitch: 18, bend: 16, hp: -18, side: -4, yaw: -10, gx: 9 }], [3, { px: 10, pz: -5, pitch: 15, bend: 12, hp: 14, yaw: -10, gx: 9 }], [7, { px: 3, pz: -1, pitch: -6, bend: -5, hp: 0, yaw: 8 }], [11, {}]] },
  fall: { n: 60, hung: true, keys: [
    [0, {}], [2, { px: -7, pz: 1, pitch: -14, bend: -12, hp: 14, sx: 6, flare: 1.15, gx: 9, gy: -19 }], [6, { px: -6, pz: -1, pitch: -4, bend: -3, hp: -6, sx: 3, sit: 0.25 }],
    [15, SEAT], [18, { ...SEAT, pz: -6.4 }], [27, { ...SEAT, hp: 3, pz: -6.8 }],
    [30, { ...SEAT, hp: 4, gone: 0.05 }], [42, { ...SEAT, hp: 6, gone: 0.55, pz: -5.6 }], [52, { ...SEAT, hp: 8, gone: 0.96, pz: -5 }], [54, { ...SEAT, hp: 8, gone: 1, pz: -5 }], [60, { ...SEAT, hp: 8, gone: 1, pz: -5 }],
  ] },
};

const FIELDS = Object.keys(REST) as (keyof Pose)[];
type Curve = { t: number[]; v: number[]; d: number[] };
/** A BOOK OF MOVES: the keys and the pose they stand on, and how they are read. */
export function book(MOVES: Record<string, Move>, REST: Pose): { keyed: (name: string, f: number) => Pose; poseOf: (name: string, f: number) => Pose } {
const curves = new Map<string, Record<string, Curve>>();
/** (a line through the keys that never goes past them: monotone cubic) */
function curve(t: number[], v: number[], loop: boolean): Curve {
  const n = t.length, s = v.slice(1).map((x, i) => (x - v[i]) / Math.max(1e-6, t[i + 1] - t[i])), d = new Array<number>(n).fill(0);
  const lean = (a: number, b: number, ha: number, hb: number): number => (a * b <= 0 ? 0 : (3 * (ha + hb)) / ((2 * hb + ha) / a + (hb + 2 * ha) / b));
  for (let i = 1; i < n - 1; i++) d[i] = lean(s[i - 1], s[i], t[i] - t[i - 1], t[i + 1] - t[i]);
  if (loop && n > 2) d[0] = d[n - 1] = lean(s[n - 2], s[0], t[n - 1] - t[n - 2], t[1] - t[0]);
  return { t, v, d };
}
/** Her keyed pose at a picture (any fraction of one). */
function keyed(name: string, f: number): Pose {
  const m = MOVES[name];
  let c = curves.get(name);
  if (!c) {
    c = {};
    for (const k of FIELDS) c[k] = curve(m.keys.map((q) => q[0]), m.keys.map((q) => q[1][k] ?? REST[k]), !!m.loop);
    curves.set(name, c);
  }
  const x = m.loop ? ((f % m.n) + m.n) % m.n : Math.max(0, Math.min(m.keys[m.keys.length - 1][0], f)), out = {} as Pose;
  for (const k of FIELDS) {
    const q = c[k];
    let i = 0;
    while (i < q.t.length - 2 && x >= q.t[i + 1]) i++;
    if (k === 'thrown') { out[k] = q.v[x >= q.t[q.t.length - 1] ? q.t.length - 1 : i]; continue; }
    const h = q.t[i + 1] - q.t[i], u = (x - q.t[i]) / h, a = u * u, e = a * u;
    out[k] = q.v[i] * (2 * e - 3 * a + 1) + q.d[i] * h * (e - 2 * a + u) + q.v[i + 1] * (3 * a - 2 * e) + q.d[i + 1] * h * (e - a);
  }
  return out;
}
const cloths = new Map<string, Pick<Pose, 'sx' | 'sy' | 'sz' | 'wind' | 'flare'>[]>();
/** THE GOWN COMES AFTER HER: its hem on a spring behind her hips, its round behind her turning, flung out by it, lifted as she drops. One place a picture. */
function cloth(name: string): Pick<Pose, 'sx' | 'sy' | 'sz' | 'wind' | 'flare'>[] {
  let c = cloths.get(name);
  if (c) return c;
  const m = MOVES[name], at0 = keyed(name, 0), H = 1 / 120;
  let x = at0.px, y = at0.py, w = at0.yaw * 0.8, z = at0.pz * 0.4, vx = 0, vy = 0, vw = 0, vz = 0;
  c = [];
  for (let f = 0; f < m.n; f++) {
    const p = keyed(name, f);
    c.push({ sx: Math.max(-13, Math.min(13, x - p.px)), sy: Math.max(-9, Math.min(9, y - p.py)), sz: Math.max(-3, Math.min(8, z - p.pz * 0.4)) + Math.max(0, -p.pz) * 0.25, wind: Math.max(-95, Math.min(95, w - p.yaw)), flare: Math.min(1.85, 1 + Math.abs(vw) * 0.00042 + Math.max(0, z - p.pz * 0.4) * 0.05 + Math.max(0, -p.pz) * 0.02) });
    for (let i = 0; i < 4; i++) {
      const q = keyed(name, f + i / 4);
      vx += (260 * (q.px - x) - 15 * vx) * H; x += vx * H; vy += (260 * (q.py - y) - 15 * vy) * H; y += vy * H;
      vw += (210 * (q.yaw - w) - 17 * vw) * H; w += vw * H; vz += (170 * (q.pz * 0.4 - z) - 13 * vz) * H; z += vz * H;
    }
  }
  cloths.set(name, c);
  return c;
}
/** HER WHOLE POSE in a picture of a move. */
function poseOf(name: string, f: number): Pose {
  const p = keyed(name, f), m = MOVES[name];
  if (m.hung) return p;
  const c = cloth(name), i = Math.max(0, Math.min(c.length - 1, f)), a = c[Math.floor(i)], b = c[Math.min(c.length - 1, Math.floor(i) + 1)], k = i - Math.floor(i);
  return { ...p, sx: a.sx + (b.sx - a.sx) * k, sy: a.sy + (b.sy - a.sy) * k, sz: a.sz + (b.sz - a.sz) * k, wind: a.wind + (b.wind - a.wind) * k, flare: a.flare + (b.flare - a.flare) * k };
}
return { keyed, poseOf };
}
export const { keyed, poseOf } = book(MOVES, REST);
/** The clock of what drifts under her: once round in a loop, half a turn a second else. */
export const clock = (name: string, f: number): number => (MOVES[name].loop ? ((f / MOVES[name].n) * (MOVES[name].n > 40 ? 1 : 1)) % 1 : (f / 60) % 1);
/** HER, in picture `t` seconds into a move. A loop she stands in takes its light from its first picture. */
export function paintMove(name: string, t: number, side: WuSide, a: Around = {}, c?: Canvas, rim?: string | null): Painted {
  const f = t * 30, still = MOVES[name].loop && name !== 'run' && name !== 'town_walk' ? { p: poseOf(name, 0), a: { t: 0, ...a } } : undefined;
  return paintNecromancer(poseOf(name, f), side, { t: clock(name, f), ...a }, c, rim, still);
}
/** Where the blade's edge is at a moment of a move: root to tip. */
export const edgeAt = (name: string, f: number): V3[] => { const p = poseOf(name, f), h = herBones(p); return bladeLine(h.top, h.way, h.blade, p.grow); };

/** WHAT THE NUMBERS SAY OF A MOVE: a hand further than an arm, the scythe under the floor, the haft or the blade through her. */
export function faults(name: string, look: ScytheLook = 'plain'): string[] {
  const out: string[] = [], m = MOVES[name];
  const near = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), k = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))); return len(sub(p, [a[0] + ab[0] * k, a[1] + ab[1] * k, a[2] + ab[2] * k])); };
  for (let f = 0; f < m.n; f++) {
    const p = poseOf(name, f), h: Her = herBones(p);
    if (p.shut > 0.3 || p.gone > 0.2) continue;
    if (h.short > 0.4) out.push(`${name} ${f}: a hand ${h.short.toFixed(1)} beyond its arm`);
    if (p.thrown) continue;
    let low = 99, body = 99, where = '';
    const try1 = (q: V3, r: number, what: string): void => {
      low = Math.min(low, q[2] - r * 0.4);
      for (const [a, b, R, n] of [[h.pelvis, h.waist, 5, 'hips'], [h.waist, h.neck, 4, 'trunk'], [h.head, h.neck, 4.2, 'head'], [[h.pelvis[0] + p.sx * 0.5, h.pelvis[1] + p.sy * 0.5, 14] as V3, h.pelvis, 5.5, 'gown']] as [V3, V3, number, string][]) { const d = near(q, a, b) - R - r; if (d < body) { body = d; where = `${what} in her ${n}`; } }
    };
    for (let i = 0; i <= 20; i++) try1([h.butt[0] + h.way[0] * 58 * i / 20, h.butt[1] + h.way[1] * 58 * i / 20, h.butt[2] + h.way[2] * 58 * i / 20], 1, 'haft');
    for (const q of bladeLine(h.top, h.way, h.blade, p.grow, 8, look)) try1(q, 1.5, 'blade');
    if (low < -0.6) out.push(`${name} ${f}: ${low.toFixed(1)} under the floor`);
    if (body < -0.3) out.push(`${name} ${f}: ${where} ${(-body).toFixed(1)}`);
  }
  return out;
}
export { SIDES };
