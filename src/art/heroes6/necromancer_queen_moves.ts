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
const FREE = { gx: QREST.gx, gy: QREST.gy, gz: QREST.gz, az: QREST.az, el: QREST.el, roll: QREST.roll, hr: QREST.hr } as const;
/** GLIDING: straight as she stands, leaned into it from the hem, the scythe carried clear of the floor, the gown drawn out behind her in one piece. */
const GLIDE: K = { ...FREE, pitch: 5, bend: -4, pz: 1, sx: -11, flare: 1.02, gz: 45, hr: 39, lx: 14, ly: 11, lz: 43.5 };
const TOWN: K = { lx: 9, ly: 5, lz: 43 };
/** THE SEAT: she sits down on nothing as on a throne: her back straight, her chin up, one hand out on the scythe, the other laid on an arm that is not there. */
const SEAT: K = { ...FREE, sit: 1, pz: -12, px: -5, pitch: -3, bend: -2, hp: -3, gx: 4, gy: -20, gz: 53, hr: 41, lx: 14, ly: 12, lz: 43 };

export const QUEEN_MOVES: Record<string, Move> = Object.fromEntries(Object.entries(MOVES).map(([n, m]) => [n, { ...m, keys: m.keys.map(([f, k]) => [f, held(k)] as const) }]));
Object.assign(QUEEN_MOVES, {
  stand: { n: 60, loop: true, hung: true, keys: [[0, {}], [15, { pz: 0.4, lz: 44.1 }], [30, { pz: 0.8, sx: -0.6, lz: 44.5 }], [45, { pz: 0.3, lz: 44 }], [60, {}]] },
  run: { n: 20, loop: true, hung: true, keys: [[0, GLIDE], [5, { ...GLIDE, pz: 1.8, sy: 1.2, sx: -12 }], [10, { ...GLIDE, pz: 2.2 }], [15, { ...GLIDE, pz: 1.8, sy: -1.2, sx: -12 }], [20, GLIDE]] },
  town_stand: { n: 60, loop: true, hung: true, keys: [[0, TOWN], [30, { ...TOWN, pz: 0.8, hy: 6 }], [60, TOWN]] },
  town_walk: { n: 24, loop: true, hung: true, keys: [[0, { ...TOWN, pitch: 2, sx: -5 }], [12, { ...TOWN, pitch: 2, sx: -6, pz: 0.8 }], [24, { ...TOWN, pitch: 2, sx: -5 }]] },
  // SHE SENDS OUT HER DEAD: she lifts the hand with the soul to her shoulder, and flings it forward, the arm straight from it; nothing else in her moves
  hold: { n: 22, hit: 6, keys: [
    [0, {}], [3.5, { lx: -2, ly: 13, lz: 54, twist: 16, yaw: 6, pitch: -4, bend: -4, hp: -5, pz: 1.5 }], [5, { lx: -3, ly: 13, lz: 56, twist: 18, yaw: 6, pitch: -5, bend: -4, hp: -5, pz: 1.8 }],
    [6, { lx: 25, ly: 1, lz: 53, twist: -16, yaw: -10, pitch: 3, bend: -1, hp: -3, px: 2, pz: -1 }], [8, { lx: 26, ly: 0, lz: 54, twist: -18, yaw: -12, pitch: 3, bend: -1, hp: -3, px: 3, pz: -1.4 }], [14, { lx: 25, ly: 1, lz: 53, twist: -14, yaw: -10, pitch: 1, bend: -1, hp: -3, px: 2, pz: -0.8 }], [22, {}],
  ] },
  fall: { n: 60, hung: true, keys: [
    [0, {}], [2, { px: -6, pz: 1, pitch: -9, bend: -8, hp: 8, sx: 5, flare: 1.1 }], [6, { px: -5, pz: -1, pitch: -3, bend: -2, sx: 2, sit: 0.25 }], [15, SEAT], [18, { ...SEAT, pz: -10.8 }], [27, { ...SEAT, pz: -11.2 }],
    [30, { ...SEAT, hp: 0, gone: 0.05 }], [42, { ...SEAT, hp: 3, gone: 0.55 }], [52, { ...SEAT, hp: 5, gone: 0.96 }], [54, { ...SEAT, hp: 5, gone: 1 }], [60, { ...SEAT, hp: 5, gone: 1 }],
  ] },
} satisfies Record<string, Move>);
const B = book(QUEEN_MOVES, QREST as Pose);
/** Her whole pose in a picture of a move. (Where the haft's foot would go into the floor her hands slide down it: it stands on the floor.) */
export function queenPose(name: string, f: number): Pose {
  const p = B.poseOf(name, f), up = Math.sin((p.el * Math.PI) / 180), foot = p.gz + p.pz - p.hr * up;
  return foot < 0 && up > 0.35 && !p.thrown ? { ...p, hr: p.hr + foot / up, hl: p.hl + foot / up } : p;
}
export function paintQueenMove(name: string, t: number, side: WuSide, a: QueenAround = {}, c?: Canvas, rim?: string | null): Painted {
  const f = t * 30, still = QUEEN_MOVES[name].loop && name !== 'run' && name !== 'town_walk' ? { p: queenPose(name, 0), a: { t: 0, ...a } } : undefined;
  return paintQueen(queenPose(name, f), side, { t: clock(name, f), ...a }, c, rim, still);
}
/** Where her blade's edge is at a moment of a move, root to tip (what it sweeps is made of it: necromancer_sweep.ts). */
export const queenEdge = (name: string, f: number): V3[] => bladeLineOf(queenPose(name, f));
