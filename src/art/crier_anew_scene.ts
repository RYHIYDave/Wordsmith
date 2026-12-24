// THE CRIER PAINTED ANEW, IN HIS ENTRANCE: THE SHOUT YOU CANNOT HEAR (art/crier_scene.ts says what it is and has its times: the same beats, on the very
// frames). Painted from one side alone, the scene's own (`SCENE_TURN`); baked by tools/crier_anew_scene_bake.ts; played by boss_cines/crier.gd.
import { ACT, BRISK, LONG, POP, SCENE_TURN } from './crier_scene';
import { TILE3 } from './new_mobs3';
import { turnedStage } from './warrior_up';
import { CN_CANVAS, clamp, mixn, paintCn, sm } from './crier_anew';
import type { CnFrame } from './crier_anew';
import { CN_MOVES, HALT, PACE, REST, SET_OFF, beats, frameOf, stoodAt } from './crier_anew_moves';
import type { Beat, CnMove, Pose } from './crier_anew_moves';
import { add, cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

const f = (n: number): number => n / 30;
const ROUND = CN_MOVES.walk.long, WALKS = 2;
/** His march, a little quicker than in his fight, as today's: setting off, two rounds, and the halt, one move from end to end. */
export const march: CnMove = {
  long: ACT, fps: 30, n: Math.round(ACT * 30), go: () => PACE * BRISK, drift: (t) => t,
  bell: (t) => [16 * Math.sin(t * 9.7), 8 * Math.sin(t * 9.7 + 1.4)],
  pose: (t) => {
    const u = t * BRISK;
    if (u < SET_OFF) return CN_MOVES.setOff.pose(u);
    if (u < SET_OFF + WALKS * ROUND) return CN_MOVES.walk.pose((u - SET_OFF) % ROUND);
    return CN_MOVES.halt.pose(Math.min(HALT, u - SET_OFF - WALKS * ROUND));
  },
};
/** Heels together, toes out, chest out, chin up. */
const STOOD: Partial<Pose> = { ...REST, lfx: 3, rfx: 2, lfy: -2.5, rfy: 2.5, lft: 32, rft: -32, pz: 0.4, bend: -9, pitch: -5, fu: 17, air: 0.3, jaw: 0.75, burn: 0.35, smoke: 0.8 };
const LIFTED: Partial<Pose> = { gd: 0, lp: 0, ca: -24, ce: 66, gr: 34, tw: 0, rhx: 27, rhy: 4, rhz: -9, lhx: 26, lhy: -4, lhz: -2, fu: 8, jaw: 0.5, smoke: 0.3, ro: 0.9, ru: -0.5, rb: 0.2, lo: 0.9, lu: -0.6, lb: 0 };
const LIPS: Partial<Pose> = { gd: 0, lp: 1, ca: 0, ce: 24, gr: 9.5, gl: 21, tw: 1, jaw: 0.35, smoke: 0, lo: 1, lu: -0.5, lb: 0, ro: 1, ru: -0.4, rb: 0, ft: 0, fr: 0, yaw: 0, twist: 0, px: -3, pitch: -4, bend: -5, fu: 14, air: 0, burn: 0.35 };
/** The breath, `k` of the way in: up on his toes by as much, bent back round it. */
const drawn = (k: number): Partial<Pose> => ({ ...LIPS, px: -3 - 9 * k, pz: 0.4 + 6.6 * k, pitch: -4 - 9 * k, bend: -5 - 13 * k, shrug: 0.5 * k, nx: 4 - k, nz: 15 - 1.5 * k, fu: 14 + 18 * k, ce: 24 + 23 * k, lfp: 26 * k, rfp: 26 * k, lfz: 3.4 * k, rfz: 3.4 * k, air: 1.08 * k, red: 0.75 * k * k, burn: 0.35 + 0.75 * k, lift: k });
const THROWN: Partial<Pose> = { ...LIPS, px: 26, pz: -17, pitch: 27, bend: 14, shrug: 0, nx: 11, nz: 9, fu: -1, ce: -3, lfx: 48, lfy: 1, lfp: 0, lfz: 0, lft: 6, rfx: -34, rfy: -1, rfp: 32, rfz: 5, rft: -26, lk: 6, rk: -14, air: -1, red: 1, burn: 1.25, out: 1, lift: 0, gale: 1 };
const TURN = -135 - SCENE_TURN;
const list: Beat[] = [
  [f(4), { ...STOOD, pz: 3, lfz: 3, rfz: 9 }], [f(7), { ...STOOD, pz: -3.4, fu: 9, air: 0.1, lfz: 0, rfz: 0 }, 'in'], [f(10), { ...STOOD, pz: 1.6, fu: 20, air: 0.4 }, 'out'], [f(13), STOOD],
  // (he looks you down, and up; clears his throat, and nothing comes)
  [f(19), { ...STOOD, fu: -14, ft: 8, nx: 7 }], [f(26), { ...STOOD, fu: 22, air: 0.5 }], [f(28), { ...STOOD, fu: 4, pz: -1, air: 0.0, bend: -1, red: 0.2, jaw: 1 }, 'in'], [f(30), { ...STOOD, fu: 14, air: 0.35, red: 0.2 }, 'out'],
  [f(32), { ...STOOD, fu: 2, pz: -1, air: -0.05, bend: 0, red: 0.3, jaw: 1 }, 'in'], [f(36), { ...STOOD, red: 0, bend: -6 }],
  [f(44), { ...STOOD, ...LIFTED, pz: -2, air: 0 }], [f(50), drawn(0)],
  // (in, and in: three great draughts, a held moment after each)
  [f(58), drawn(0.42)], [f(61), drawn(0.38)], [f(69), drawn(0.76)], [f(72), drawn(0.72)], [f(80), drawn(1)], [f(90), { ...drawn(1), px: -14, bend: -21 }], [f(104), { ...drawn(1), px: -14, bend: -21 }, 'lin'],
  [f(105), { ...THROWN, px: 6, pz: -7, pitch: 4, bend: -4, ce: 24, nx: 7, nz: 12, lfx: 38, lfz: 5, rfx: -26, rfp: 26, air: 0.1, fu: 12 }, 'lin'], [f(106), THROWN, 'lin'], [f(110), { ...THROWN, px: 29, pz: -19, pitch: 30 }, 'out'],
  [f(158), { ...THROWN, px: 25, gale: 0.75, burn: 0.9 }, 'lin'], [f(164), { ...THROWN, px: 18, pz: -13, pitch: 20, bend: 18, ce: -7, fu: -10, gale: 0, burn: 0.3, air: -0.8, red: 0.6 }],
  [f(171), { ...STOOD, ...LIFTED, px: 5, pz: -6, bend: 8, pitch: 6, air: -0.4, red: 0.3, lfx: 20, rfx: -12, rfp: 0, rfz: 0, lft: 20, rft: -24 }], [f(178), { ...STOOD, lfx: 5.5, rfx: -4, lfy: 1, rfy: -1, lft: 18, rft: -22, air: 0.35, fu: 22 }], [f(188), { pz: 1, air: 0.42, fu: 24 }],
  [f(192), { ...REST, spin: 0, fu: 16 }],
];
// (trembling full; and from the ninetieth picture on NOTHING AT ALL, till the shout)
const shake = (t: number): number => (t > f(80) && t < f(90) ? 1 - sm((t - f(86)) / f(4)) : 0), blow = (t: number): number => sm((t - f(106)) / 0.07) * (1 - sm((t - f(154)) / 0.13));
export const act: CnMove = {
  long: LONG - ACT, fps: 30, n: Math.round((LONG - ACT) * 30) + 1, drift: (t) => t,
  bell: (t) => [9 * Math.sin(t * 5.2) - 34 * blow(t), 6 * Math.sin(t * 4.1) + 12 * blow(t)],
  pose: beats(LONG - ACT, list, {
    air: (t) => 0.05 * Math.sin(t * 71) * shake(t), pz: (t) => 0.5 * Math.sin(t * 63) * shake(t), ce: (t) => 0.9 * Math.sin(t * 57) * shake(t) + 1.7 * Math.sin(t * 43) * blow(t), px: (t) => 1.0 * Math.sin(t * 47) * blow(t), burn: (t) => 0.1 * Math.sin(t * 31) * blow(t),
  }, { start: { ...CN_MOVES.halt.pose(HALT) }, end: { spin: TURN, air: 0.05, jaw: 0.72, burn: 0.36, smoke: 1 } }),
};
export const paintScene = (fr: CnFrame): ReturnType<typeof paintCn> => paintCn(fr, 'front', (st) => turnedStage(st, SCENE_TURN));
export const sceneFrame = (m: CnMove, i: number): CnFrame => frameOf(m, i);
/** Where the trumpet's rim is `t` seconds into `act`, and where his waistcoat's button is as it goes. */
export const rimAt = (t: number): V3 => { const g = stoodAt(act, t); return add(g.x.mp, mul(g.x.way, 97)); };
export function buttonFrom(): V3 { const g = stoodAt(act, POP - ACT), c = g.s.chest; return add(g.s.ribs, add(mul(c[0], 36), mul(c[2], 4))); }
void CN_CANVAS; void clamp; void mixn; void cross; void norm; void TILE3;
