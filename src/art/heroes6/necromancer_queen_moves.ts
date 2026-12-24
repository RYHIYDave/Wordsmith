// THE QUEEN'S MOVES: the Necromancer's own (necromancer_moves.ts: their times, their blows, their reach), held by the body he picked. She is a head taller, so
// hands and scythe are lifted with her shoulders; and SHE STANDS STRAIGHT: her back gives up most of its bow, and turning from the hips, the arm and the scythe
// do what the bow did. What is her own is keyed anew: how she stands, glides, sends out her dead, sits down.
import { clock, MOVES, book } from './necromancer_moves';
import type { K, Move } from './necromancer_moves';
import type { Canvas, Painted, Pose } from './necromancer';
import { QREST, paintQueen } from './necromancer_queen';
import type { QueenAround } from './necromancer_queen';
import { bladeLineOf } from './necromancer_queen';
import type { V3 } from '../skeleton';
import type { WuSide } from '../warrior_up';

/** How much higher her shoulders are, and how much further up the haft she holds it (the haft is longer by that). */
export const LIFT = 12, GRIP = 30;
const held = (k: K): K => {
  const o: K = { ...k };
  if (k.gz !== undefined) o.gz = k.gz + LIFT + (k.thrown ? 8 : 0);
  if (k.lz !== undefined) o.lz = k.lz + LIFT;
  if (k.hr !== undefined) o.hr = k.hr + GRIP;
  if (k.hl !== undefined) o.hl = k.hl + GRIP;
  if (k.thrown && (k.px ?? 0) > 10) o.gx = (k.gx ?? 0) + 8;
  if (k.pz !== undefined && k.pz < 0) o.pz = k.pz * 0.5;
  if (k.pitch !== undefined) o.pitch = k.pitch * (k.pitch > 0 ? 0.5 : 0.8);
  if (k.bend !== undefined) o.bend = k.bend * (k.bend > 0 ? 0.35 : 0.8);
  if (k.hp !== undefined) o.hp = k.hp * 0.7 - 2;
  if (k.hy !== undefined && k.az === undefined && k.gx === undefined) o.hy = k.hy * 0.7;
  return o;
};
/** The scythe in a level swing: the haft points round to `az`, the right hand `r` from her middle and `off` degrees behind it; `side`: the blade's point leads to her left (1) or to her right (-1). */
const swing = (az: number, off: number, r: number, z: number, el: number, side: number, more: K = {}): K => ({ az, el, roll: side > 0 ? 0 : 180, gx: r * Math.cos(((az - off) * Math.PI) / 180), gy: r * Math.sin(((az - off) * Math.PI) / 180), gz: z, pol: 1, gr: r, off, hr: 46, hl: 32, on: 1, ...more });
/** GLIDING: as she stands, leaned into it from the hem, the scythe carried clear of the floor before her, the gown drawn out behind her in one piece. */
const GLIDE: K = { pitch: 5, bend: -4, pz: 1, sx: -11, flare: 1.02, gx: 16.5, gz: 45, hr: 40, lx: 10.5, lz: 41 };
/** (in a town: her free hand on her breast) */
const TOWN: K = { lx: 7.5, ly: 1.5, lz: 45 };
/** THE SEAT: she sits down on nothing as on a throne: her back straight, her chin up, the scythe upright beside her knee, the soul on her lap's hand. */
const SEAT: K = { sit: 1, pz: -12, px: -5, pitch: -3, bend: -2, hp: -3, gx: 14, gy: -11, gz: 53, hr: 41, lx: 14, ly: 5, lz: 49 };
// (where the first reap ends, drawn through to her left; where the second ends, back at her right)
const LEFT: K = { ...swing(70, 58, 15, 41, 8, 1), px: 9, pz: -2.5, yaw: 26, twist: 22, pitch: 4, bend: 2, hy: 6 };
const RIGHT: K = { ...swing(-78, 24, 17, 41, 10, -1), px: 9, pz: -2.5, yaw: -26, twist: -20, pitch: 3, bend: 1, hy: -6 };

export const QUEEN_MOVES: Record<string, Move> = Object.fromEntries(Object.entries(MOVES).map(([n, m]) => [n, { ...m, keys: m.keys.map(([f, k]) => [f, held(k)] as const) }]));
const big = (n: string, f: (k: K, at: number) => K): void => { const m = QUEEN_MOVES[n]; QUEEN_MOVES[n] = { ...m, keys: m.keys.map(([at, k]) => [at, f(k, at)] as const) }; };
Object.assign(QUEEN_MOVES, {
  stand: { n: 60, loop: true, hung: true, keys: [[0, {}], [15, { pz: 0.4, lz: 40.6 }], [30, { pz: 0.8, sx: -0.6, lz: 41 }], [45, { pz: 0.3, lz: 40.5 }], [60, {}]] },
  // (now and then: she turns the blade a little in her hand and looks up along it)
  habit1: { n: 60, hung: true, keys: [[0, {}], [12, { hy: -10, hp: -8 }], [22, { hy: -12, hp: -10, roll: 72 }], [36, { hy: -12, hp: -10, roll: 112 }], [48, { hy: -4, roll: 94 }], [60, {}]] },
  // (or she lifts the soul before her and looks into it)
  habit2: { n: 60, hung: true, keys: [[0, {}], [14, { lx: 14, ly: 3.5, lz: 45, hy: 6, hp: 3 }], [26, { lx: 14.5, ly: 3.5, lz: 49, hy: 8, hp: -2, pz: 0.8 }], [42, { lx: 14.5, ly: 3.5, lz: 50, hy: 8, hp: -4, pz: 1 }], [52, { lx: 13, lz: 43, hy: 2 }], [60, {}]] },
  run: { n: 20, loop: true, hung: true, keys: [[0, GLIDE], [5, { ...GLIDE, pz: 1.8, sy: 1.2, sx: -12 }], [10, { ...GLIDE, pz: 2.2 }], [15, { ...GLIDE, pz: 1.8, sy: -1.2, sx: -12 }], [20, GLIDE]] },
  town_stand: { n: 60, loop: true, hung: true, keys: [[0, TOWN], [30, { ...TOWN, pz: 0.8, hy: 6 }], [60, TOWN]] },
  town_walk: { n: 24, loop: true, hung: true, keys: [[0, { ...TOWN, pitch: 2, sx: -5 }], [12, { ...TOWN, pitch: 2, sx: -6, pz: 0.8 }], [24, { ...TOWN, pitch: 2, sx: -5 }]] },
  // REAP ONE: coiled back over her right shoulder, then round and through what stands before her, the point first
  tap1: { n: 30, hit: 8, next: 18, cut: [6.2, 11], keys: [
    [0, {}],
    [2, { ...swing(-56, 4, 22.5, 50, 60, 1, { roll: 40, hr: 31, hl: 20 }), px: -3, pz: -1, yaw: -26, twist: -20, hy: 0, on: 0.6 }],
    [4.5, { ...swing(-136, 24, 16, 46, 24, 1), px: -8, pz: -3, yaw: -48, twist: -38, pitch: -3, bend: -3, side: 6, hy: -6 }],
    [6, { ...swing(-148, 26, 16, 46, 24, 1), px: -10, pz: -4, yaw: -54, twist: -44, pitch: -5, bend: -5, side: 8, hy: -6 }],
    [7, { ...swing(-112, 30, 18, 42, 12, 1), px: 2, pz: -5, yaw: -34, twist: -40, pitch: 5, bend: 1, side: 3, hy: -4 }],
    [8, { ...swing(-34, 32, 18, 35, -4, 1), px: 17, pz: -6, yaw: 4, twist: -4, pitch: 14, bend: 5, side: -3, hy: 0, hp: -4 }],
    [9, { ...swing(12, 40, 17, 35, -2, 1), px: 20, pz: -6, yaw: 20, twist: 12, pitch: 13, bend: 5, side: -4, hy: 2 }],
    [11, { ...swing(56, 52, 15, 37, 2, 1), px: 19, pz: -5, yaw: 32, twist: 24, pitch: 10, bend: 4, side: -4, hy: 5 }],
    [13.5, { ...LEFT, az: 76, px: 14 }], [18, LEFT],
    [24, { ...swing(24, 50, 16, 43, 58, 1, { roll: 60 }), px: 4, pz: -1, yaw: 8, twist: 4, on: 0.3 }], [30, {}],
  ] },
  // REAP TWO: the blade turned over in her hands, and back the same way, the point first again
  tap2: { n: 32, hit: 9, next: 19, cut: [7.2, 12], keys: [
    [0, LEFT],
    [3, { ...LEFT, ...swing(92, 60, 15, 46, 26, 1, { roll: 90 }), px: 4, yaw: 40, twist: 30, pitch: -2, bend: -3, side: -6, hy: 5 }],
    [6, { ...swing(116, 60, 15, 47, 26, -1), px: -4, pz: -3.5, yaw: 50, twist: 38, pitch: -4, bend: -4, side: -9, hy: 6 }],
    [7, { ...swing(122, 60, 15, 46, 24, -1), px: -5, pz: -4, yaw: 52, twist: 40, pitch: -4, bend: -4, side: -9, hy: 6 }],
    [8, { ...swing(94, 56, 16, 42, 12, -1), px: 5, pz: -5, yaw: 32, twist: 36, pitch: 5, bend: 1, side: -4, hy: 4 }],
    [9, { ...swing(34, 40, 18, 35, -3, -1), px: 17, pz: -6, yaw: -2, twist: 8, pitch: 14, bend: 5, side: 3, hy: 0, hp: -4 }],
    [10, { ...swing(-14, 32, 18, 35, -1, -1), px: 20, pz: -6, yaw: -20, twist: -10, pitch: 13, bend: 5, side: 4, hy: -2 }],
    [12, { ...swing(-60, 26, 17, 38, 4, -1), px: 18, pz: -5, yaw: -30, twist: -22, pitch: 9, bend: 3, side: 4, hy: -5 }],
    [14.5, { ...RIGHT, az: -86, px: 14 }], [19, RIGHT],
    [26, { ...swing(-24, 12, 22.5, 45, 64, -1, { roll: 120, hr: 33, hl: 22 }), px: 3, pz: -1, yaw: -8, twist: -6, on: 0.3 }], [32, {}],
  ] },
  // REAP THREE: up and back over her head, and down before her, the point first, hauled home
  tap3: { n: 32, hit: 9, next: 19, cut: [6.8, 9.8], keys: [
    [0, { ...RIGHT, yaw: -20 }],
    [1.5, { ...swing(-60, 12, 22, 47, 40, -1, { roll: 150, hr: 36, hl: 24 }), px: 4, pz: -1.5, yaw: -16, twist: -14, pitch: 0, hy: -3 }],
    [3, { az: -30, el: 80, roll: 110, gx: 17, gy: -12, gz: 53, hr: 38, hl: 26, on: 1, px: 0, pz: 0, yaw: -14, twist: -10, pitch: -3, bend: -3 }],
    [6, { az: 0, el: 150, roll: 90, gx: 5, gy: -6, gz: 64, hr: 46, hl: 34, on: 1, px: -8, pz: 3, yaw: -8, twist: -8, pitch: -12, bend: -12, hp: 2 }],
    [7, { az: 0, el: 146, roll: 90, gx: 6, gy: -6, gz: 65, hr: 46, hl: 34, on: 1, px: -7, pz: 3.5, yaw: -6, twist: -6, pitch: -11, bend: -11, hp: 1 }],
    [8, { az: 0, el: 104, roll: 90, gx: 13, gy: -6, gz: 61, hr: 46, hl: 34, on: 1, px: 6, pz: 0, pitch: 6, bend: 2 }],
    [9, { az: 9, el: 27, roll: 90, gx: 21, gy: -9, gz: 37, hr: 46, hl: 34, on: 1, px: 18, pz: -5, yaw: 4, twist: 4, pitch: 17, bend: 7, hp: -8 }],
    [10.5, { az: 10, el: 19, roll: 90, gx: 20, gy: -9, gz: 34, hr: 46, hl: 34, on: 1, px: 19, pz: -6, yaw: 5, twist: 5, pitch: 18, bend: 8, hp: -8 }],
    [14, { az: 9, el: 26, roll: 90, gx: 9, gy: -10, gz: 40, hr: 48, hl: 36, on: 1, px: 2, pz: -4, yaw: -16, twist: -12, pitch: -8, bend: -5, hp: 0 }],
    [19, { az: 7, el: 34, roll: 90, gx: 11, gy: -10, gz: 41, hr: 48, hl: 36, on: 1, px: 1, pz: -3, yaw: -12, twist: -8, pitch: -4, bend: -3 }],
    [24, { az: 2, el: 62, roll: 90, gx: 17, gy: -9.5, gz: 42, hr: 38, on: 0.3, pz: -1 }], [28, { az: 0, el: 82, roll: 90, gx: 17, gy: -8, gz: 42, hr: 41, on: 0.2, pz: -0.5 }], [32, {}],
  ] },
  // SHE SENDS OUT HER DEAD: the hand with the soul drawn back to her shoulder, then flung forward, the arm straight from it; nothing else in her moves
  hold: { n: 22, hit: 6, keys: [
    [0, {}], [3.5, { lx: 5, ly: 8, lz: 56, twist: 10, yaw: 4, pitch: -4, bend: -4, hp: -5, pz: 1.5 }], [5, { lx: 4, ly: 8.5, lz: 58, twist: 12, yaw: 4, pitch: -5, bend: -4, hp: -5, pz: 1.8 }],
    [6, { lx: 25.5, ly: 3, lz: 51, twist: -12, yaw: -6, pitch: 4, bend: 0, hp: -3, px: 3, pz: -1 }], [8, { lx: 26, ly: 2.5, lz: 52, twist: -14, yaw: -7, pitch: 4, bend: 0, hp: -3, px: 4, pz: -1.4 }], [14, { lx: 25, ly: 3, lz: 51, twist: -10, yaw: -6, pitch: 2, bend: -1, hp: -3, px: 2, pz: -0.8 }], [22, {}],
  ] },
  // THE ROLL: she drops forward, gown and crown gathered, the haft close along her, goes once round the line of her own body as a raven does, and stands
  roll: { n: 14, hung: true, keys: [
    [0, {}], [1.5, { shut: 0.6, tumble: 0.01, pitch: 34, bend: 6, pz: -6, px: -3, hp: -10, gx: 17, gy: -5.5, gz: 40, el: 60, hr: 44, lx: 14, ly: 4, lz: 36 }],
    [3, { shut: 1, tumble: 40, pitch: 56, bend: 3, pz: -10, px: -6, hp: -20, gx: 17, gy: -4.5, gz: 38, el: 34, hr: 52, hl: 40, on: 1 }],
    [8.5, { shut: 1, tumble: 340, pitch: 56, bend: 3, pz: -10, px: -6, hp: -20, gx: 17, gy: -4.5, gz: 38, el: 34, hr: 52, hl: 40, on: 1 }],
    [10.5, { shut: 0.5, tumble: 360, pitch: 30, bend: 2, pz: -6, px: -2, hp: -10, gx: 17, gy: -5.5, gz: 40, el: 62, hr: 44, on: 0.3 }], [12, { shut: 0.12, tumble: 360, pitch: 8, bend: 0, pz: -2, flare: 1.2, el: 84 }], [14, { tumble: 360 }],
  ] },
  big_end: { n: 20, hit: 1, keys: [
    [0, {}], [1, {}],
    [3, { gx: 12, gy: -9, gz: 46, el: 104, px: -6, pz: -3, yaw: -14, twist: -10, pitch: -8, bend: -4, lx: 9, ly: 6, lz: 42 }], [7, { gx: 14, gy: -8, gz: 43, el: 96, px: -5, pz: -2, yaw: -8, twist: -6, pitch: -4, bend: -2 }], [20, {}],
  ] },
  struck_f: { n: 11, keys: [[0, {}], [1.5, { px: -7, pz: -1, pitch: -12, bend: -10, hp: 10, yaw: 6, gx: 13 }], [3, { px: -8, pz: -2, pitch: -9, bend: -6, hp: -8, yaw: 6, gx: 13 }], [7, { px: -2, pz: -1, pitch: 4, bend: 2, yaw: -4 }], [11, {}]] },
  struck_b: { n: 11, keys: [[0, {}], [1.5, { px: 7, pz: -1.5, pitch: 11, bend: 8, hp: -12, yaw: -6 }], [3, { px: 8, pz: -2.5, pitch: 9, bend: 5, hp: 6, yaw: -6 }], [7, { px: 2, pz: -0.5, pitch: -4, bend: -3, yaw: 4 }], [11, {}]] },
  fall: { n: 60, hung: true, keys: [
    [0, {}], [2, { px: -6, pz: 1, pitch: -9, bend: -8, hp: 8, sx: 5, flare: 1.1 }], [6, { px: -5, pz: -1, pitch: -3, bend: -2, sx: 2, sit: 0.25 }], [15, SEAT], [18, { ...SEAT, pz: -10.8 }], [27, { ...SEAT, pz: -11.2 }],
    [30, { ...SEAT, hp: 0, gone: 0.05 }], [42, { ...SEAT, hp: 3, gone: 0.55 }], [52, { ...SEAT, hp: 5, gone: 0.96 }], [54, { ...SEAT, hp: 5, gone: 1 }], [60, { ...SEAT, hp: 5, gone: 1 }],
  ] },
} satisfies Record<string, Move>);
// THE HARVEST: wound up over her and behind her in the plane she faces, thrown straight forward; then both hands before her, waiting for it
for (const n of ['big_in', 'big_0', 'big_1', 'big_2', 'big_3', 'big_up1', 'big_up2', 'big_up3', 'big_go1', 'big_go2', 'big_go3', 'big_wait']) big(n, (k) => k.az === undefined ? k : k.thrown
  ? { ...k, az: 0, el: 90, roll: 90, ly: 7, lx: 10, lz: 42, gy: -4, yaw: (k.yaw ?? 0) * 0.5, twist: (k.twist ?? 0) * 0.6 }
  : { ...k, az: 0, roll: 90, gy: Math.max(-9, k.gy ?? -9), gx: Math.max(k.gx ?? 0, 3.5), yaw: (k.yaw ?? 0) * 0.55, twist: (k.twist ?? 0) * 0.6 });
const B = book(QUEEN_MOVES, QREST as Pose);
/** Her whole pose in a picture of a move. (Where the haft's foot would go into the floor her hands slide down it: it stands on the floor.) */
export function queenPose(name: string, f: number): Pose {
  const p = B.poseOf(name, f), up = Math.sin((p.el * Math.PI) / 180), foot = p.gz + p.pz - p.hr * up;
  return foot < 0 && up > 0.35 && !p.thrown ? { ...p, hr: p.hr + foot / up, hl: p.hl + foot / up } : p;
}
export function paintQueenMove(name: string, t: number, side: WuSide, a: QueenAround = {}, c?: Canvas, rim?: string | null): Painted {
  const f = t * 30, still = QUEEN_MOVES[name].loop && name !== 'run' && name !== 'town_walk' ? { p: queenPose(name, 0), a: { t: 0, ...a } } : undefined;
  // (as she sends for her dead the soul leaps up in her hand)
  const flame = name === 'hold' ? 1 + 0.75 * Math.max(0, Math.min(1, (f - 4) / 2)) * Math.max(0, Math.min(1, (20 - f) / 8)) : 1;
  return paintQueen(queenPose(name, f), side, { t: clock(name, f), flame, ...a }, c, rim, still);
}
/** Where her blade's edge is at a moment of a move, root to tip (what it sweeps is made of it: necromancer_sweep.ts). */
export const queenEdge = (name: string, f: number): V3[] => bladeLineOf(queenPose(name, f));
