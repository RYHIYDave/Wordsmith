// THE WARLOCK, HIS TWO NEW MOVES (24 Dec 2026): THE ROLL, in his own body, and HELLGATE, which he holds open walking. Painted as he is painted today (art/warlock_up_art.ts
// paintWarlockUp), on his own bones; baked by tools/demon_moves_bake.ts. Nothing of the game reads this file.
//   THE ROLL     the demon arm throws him: its claws bite the floor and haul him over it, his coat shut round him; he comes up behind it with his good hand on it again
//   HELLGATE     the arm thrust out over the place, claws spread; it burns hotter with each step and drags him lower and further after it; he holds it back with his good hand;
//                let go, it shuts its fist and tears upward, and throws him back
import type { Bones, Key3, Posed } from './skeleton';
import { bonesAt } from './skeleton';
import { paintWarlockUp } from './warlock_up_art';
import type { WuSide } from './warrior_up';
import type { Drawn } from '../dev/sculpt';
import { RUN_ROUND, STANCE, T, WARLOCK_B, clamp, clutch, curl, warlockRun } from '../dev/warlock_moves';
import type { WarlockMove } from '../dev/warlock_moves';

const FR = 1 / 30;
export interface WarlockMoveAnew extends WarlockMove { n: number }
type P = Partial<Bones>;
const claw = (x: number, y: number, z: number, e: number): P => ({ lhIn: 1, lhx: x * T, lhy: y * T, lhz: z * T, le: e });
const move = (name: string, n: number, keys: [number, P, ('own' | 'hold' | 'free')?, Key3['ease']?, P?][], more: Partial<WarlockMove> = {}): WarlockMoveAnew => ({
  name, n, loops: false, long: (more.loops ? n : n - 1) * FR, ...more,
  motion: { keys: keys.map(([f, p, hand = 'hold', ease = 'io', as]) => ({ at: f * FR, ease, ...(as ? { as } : {}), pose: { ...p, ...(hand === 'hold' ? clutch(p) : hand === 'own' ? clamp(p) : {}) } })) },
});

// ---- THE ROLL: nine pictures of way (0.30 s), four to come up out of it
const hipH = WARLOCK_B.ankle + WARLOCK_B.shank + WARLOCK_B.thigh;
/** Him shut in a ball that has turned `deg` forward, rolling on the floor (as art/moves3.ts `roll`). */
function ball(deg: number): P {
  const a = (deg * Math.PI) / 180, at = (f: number, u: number): [number, number] => [(Math.cos(a) * f + Math.sin(a) * u) * T, (-Math.sin(a) * f + Math.cos(a) * u) * T];
  const R = (13.8 + 4 * Math.max(0, -Math.cos(a))) * T, [hx, hz] = at(-4.5, -7.5), [fx, fz] = at(5.5, -7), [kx, kz] = at(11, 2), pz = R + hz;
  return {
    px: hx, pz: pz - hipH, pitch: deg, yaw: 0, twist: 0, roll: 0, side: 0, bend: 58, hunch: 40, shrug: 0.6, faceTurn: 0, faceUp: -deg - 108, faceTilt: 0,
    lfx: hx + fx, lfy: -1, lfz: Math.max(0, pz + fz - WARLOCK_B.ankle), lfp: deg + 30, lft: 0, lk: 4, lkUp: 55 - deg, rfx: hx + fx, rfy: 1, rfz: Math.max(0, pz + fz - WARLOCK_B.ankle), rfp: deg + 30, rft: 0, rk: -4, rkUp: 55 - deg,
    lhIn: 2, lhx: hx + kx, lhy: 5 * T, lhz: Math.max(2, pz + kz), le: 20, rhIn: 2, rhx: hx + kx, rhy: -4 * T, rhz: Math.max(2, pz + kz), re: 20,
  };
}
const down = (q: P): P => q;
export const WARLOCK_ROLL = move('Swipe: the roll', 13, [
  [0, { px: 3 * T, pz: -8 * T, pitch: 20, bend: 22, hunch: 50, faceUp: -8, lfx: 6 * T, rfx: -5 * T, ...claw(17, 3, -13, 50) }, 'free'],
  [1.4, down({ px: 5 * T, pz: -17 * T, pitch: 56, bend: 44, hunch: 44, faceUp: -70, yaw: 0, twist: 0, side: 0, lfx: 4 * T, lfy: 0, rfx: -3 * T, rfy: 0, rfp: 34, rfz: 4 * T, lhIn: 2, lhx: 17 * T, lhy: 4 * T, lhz: 2, le: 40, rhIn: 2, rhx: 13 * T, rhy: -5 * T, rhz: 3, re: 20 }), 'free', 'in'],
  ...[0, 1, 2, 3, 4, 5, 6].map((i): [number, P, 'free', Key3['ease'], P?] => [2 + i * 0.9, ball(86 + i * 46), 'free', 'lin', i === 6 ? ball(2) : undefined]),
  // (up on one knee, the arm flung out before him to stop him)
  [9, { px: 2 * T, pz: -13.5 * T, pitch: 16, bend: 20, hunch: 52, yaw: -8, faceUp: -2, lfx: 10 * T, lk: 10, rfx: -11 * T, rfz: 3.4 * T, rfp: 58, ...claw(16, 6, -10, 50) }, 'free', 'out'],
  [12, { px: 0.5 * T, pz: -3 * T, ...curl(10), faceUp: STANCE.faceUp - 2 }, 'own'],
], { fire: [[0, 4], [2 * FR, 1.2], [8 * FR, 1.2], [12 * FR, 4]], open: [[0, 0.8], [2 * FR, 0], [8 * FR, 0.8], [12 * FR, 0.1]] });

// ---- HELLGATE. The three steps: how far the arm has him
const step = (k: number, t = 0): P => ({
  ...curl(-4 + 9 * k), px: (0.4 + 2.4 * k) * T, pz: STANCE.pz - (0.8 + 4.4 * k) * T + 0.3 * T * Math.sin(t), pitch: 2 + 7 * k, twist: STANCE.twist - 10 - 12 * k, yaw: STANCE.yaw + 8, roll: 1.4 * k * Math.sin(t * 3 + 1),
  lfx: (5 + 5 * k) * T, rfx: -(4.5 + 4.5 * k) * T, lk: 10, rk: -14, rfp: 6 + 10 * k, rfz: 1.2 * k * T,
  ...claw(18.6 + 0.6 * k, 1.5 + 0.5 * Math.sin(t * 3) * k, -3.5 - 3.5 * k + 0.7 * k * Math.sin(t * 4), 62), faceTurn: 0, faceUp: STANCE.faceUp - 1 - 2 * k,
});
const TAU = Math.PI * 2;
const loop = (k: number): [number, P, 'hold', Key3['ease']][] => Array.from({ length: 9 }, (_, i) => [i * 2, step(k, (i / 8) * TAU), 'hold', 'lin']);
export const WARLOCK_BIG: Record<string, WarlockMoveAnew> = {
  // (the claw hauled up and back over his shoulder; then thrown out over the place)
  big_in: move('Hellgate: he throws the arm out', 24, [
    [0, {}, 'own'],
    [7, { ...curl(-14), twist: STANCE.twist + 22, yaw: STANCE.yaw + 6, px: -2.4 * T, pz: STANCE.pz + 0.4 * T, pitch: -6, ...claw(-1, 11, 9, 60), faceUp: STANCE.faceUp + 10, faceTurn: -4 }],
    [9, { ...curl(-15), twist: STANCE.twist + 24, yaw: STANCE.yaw + 6, px: -2.8 * T, pz: STANCE.pz + 0.4 * T, pitch: -7, ...claw(-2, 11, 9.6, 60), faceUp: STANCE.faceUp + 10, faceTurn: -4 }],
    [12, { ...step(0.45), rhIn: 1, rhx: -9 * T, rhy: -8 * T, rhz: -11 * T, re: 30 }, 'free', 'lin'],
    [17, { ...step(0.2) }, 'hold', 'out'], [23, step(0)],
  ], { fire: [[0, 4], [9 * FR, 7], [12 * FR, 3], [23 * FR, 5]], open: [[0, 0], [9 * FR, 0.3], [12 * FR, 1], [23 * FR, 1]] }),
  big_1: move('Hellgate, the first step', 16, loop(0), { loops: true, fire: [[0, 5], [16 * FR, 5]], open: [[0, 1]] }),
  big_2: move('Hellgate, the second step', 16, loop(0.55), { loops: true, fire: [[0, 6.6], [16 * FR, 6.6]], open: [[0, 1]], blaze: [[0, 0.5], [1, 0.5]] }),
  big_3: move('Hellgate, the third step', 16, loop(1.05), { loops: true, fire: [[0, 8.4], [16 * FR, 8.4]], open: [[0, 1]], blaze: [[0, 1], [1, 1]] }),
  // (the fist shut and torn up out of it: he is thrown back on his heels)
  big_go: move('Hellgate: he tears it open', 5, [
    [0, step(0.6)],
    [2, { ...curl(-20), px: -2.5 * T, pz: STANCE.pz + 1.2 * T, pitch: -10, twist: STANCE.twist + 8, yaw: STANCE.yaw + 4, lfx: 6 * T, lfz: 2 * T, rfx: -7 * T, ...claw(9, 7, 17, 60), rhIn: 1, rhx: -8 * T, rhy: -9 * T, rhz: -8 * T, re: 30, faceUp: STANCE.faceUp + 14, faceTurn: 0 }, 'free', 'lin'],
    [4, { ...curl(-23), px: -4 * T, pz: STANCE.pz + 0.8 * T, pitch: -13, twist: STANCE.twist + 14, yaw: STANCE.yaw + 5, lfx: 5 * T, lfz: 3 * T, rfx: -9 * T, ...claw(5, 9, 18, 60), rhIn: 1, rhx: -9 * T, rhy: -10 * T, rhz: -7 * T, re: 30, faceUp: STANCE.faceUp + 16, faceTurn: 0 }, 'free'],
  ], { fire: [[0, 8], [2 * FR, 8], [4 * FR, 8]], open: [[0, 0.2], [2 * FR, 0]] }),
  big_end: move('Hellgate: he hauls it down again', 20, [
    [0, { ...curl(-23), px: -4 * T, pz: STANCE.pz + 0.8 * T, pitch: -13, twist: STANCE.twist + 14, yaw: STANCE.yaw + 5, lfx: 5 * T, lfz: 3 * T, rfx: -9 * T, ...claw(5, 9, 18, 60), rhIn: 1, rhx: -9 * T, rhy: -10 * T, rhz: -7 * T, re: 30, faceUp: STANCE.faceUp + 16, faceTurn: 0 }, 'free'],
    [5, { ...curl(-4), px: -4.5 * T, pz: STANCE.pz - 1.4 * T, pitch: -4, twist: STANCE.twist + 6, lfx: 4 * T, rfx: -9 * T, ...claw(9, 8, 7, 50), faceUp: STANCE.faceUp + 4 }],
    [11, { ...curl(13), px: -1.5 * T, pz: STANCE.pz - 1.6 * T, twist: STANCE.twist - 2, rfx: -6 * T, ...claw(10, 5, -6, 45), faceUp: STANCE.faceUp - 6 }],
    [19, {}, 'own'],
  ], { fire: [[0, 8], [6 * FR, 2], [19 * FR, 4]], open: [[0, 0], [5 * FR, 0.7], [15 * FR, 0]] }),
};
/** HE WALKS WHILE HE HOLDS IT: his own limping run at a third of its reach and height, his body and the arm as the second step has them. One round is `WALK_STRIDE` tiles. */
export const WALK_STRIDE = 0.8;
WARLOCK_BIG.big_walk = (() => {
  const run = warlockRun(), n = 24, keys: Key3[] = [], k = 0.4;
  for (let i = 0; i <= n; i++) {
    const q = bonesAt(run.keys, STANCE, (i / n) * RUN_ROUND) as Posed, s = step(0.5, (i / n) * TAU), low = Math.sin((i / n) * TAU);
    const p: P = { ...s, pz: (s.pz as number) + 0.5 * T * low, lfx: q.lfx * k + 2 * T, lfy: q.lfy, lfz: q.lfz * 0.55, lfp: q.lfp * 0.5, lft: q.lft, lk: q.lk, rfx: q.rfx * k - 1 * T, rfy: q.rfy, rfz: q.rfz * 0.45, rfp: q.rfp * 0.45, rft: q.rft, rk: q.rk, roll: q.roll * 0.6 };
    keys.push({ at: i * FR, ease: 'lin', pose: { ...p, ...clutch(p) } });
  }
  return { name: 'Hellgate held open, walking', n, loops: true, long: n * FR, motion: { keys, loop: 0 }, fire: [[0, 7], [1, 7]], open: [[0, 1]], blaze: [[0, 0.6], [1, 0.6]] };
})();
export const WARLOCK_MOVES_ANEW: Record<string, WarlockMoveAnew> = { roll: WARLOCK_ROLL, ...WARLOCK_BIG };
/** HIM AT PICTURE `f` of a move, from one of his eight sides. (in the ball his coat is flung in panels, as when he runs: hung, it would hang to the floor through him) */
export function paintWarlockAnew(m: WarlockMoveAnew, f: number, side: WuSide): Drawn {
  const over = m === WARLOCK_ROLL && f > 1.6 && f < 8.2;
  return paintWarlockUp(over ? { ...m, carry: 1 } : m, Math.min(f / 30, m.loops ? 1e9 : m.long) % (m.loops ? m.long : 1e9), side);
}
