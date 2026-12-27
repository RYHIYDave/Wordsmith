// THE CANNONEER DRAWN LARGE: WHAT HE DOES WITH HIS GUN (keys; thirty pictures a second). x is the way he faces, y to his left.
import type { CnMove, K, Pose } from '../heroes6/cannoneer_rig';
import { toes } from '../heroes6/cannoneer_rig';
import { CN_REST } from '../heroes6/cannoneer_moves';

const L = (x: number, y: number, z = 0, up = 0, turn = 16, knee = 14): Pose => ({ lfx: x, lfy: y, lfz: z + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -34, knee = -26): Pose => ({ rfx: x, rfy: y, rfz: z + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 0 });
const DRAWN: Pose = { pz: -1.6, px: -1, py: 0, yaw: -10, roll: 0, twist: -2, pitch: -6, bend: -3, side: 0, hunch: 0, shrug: 0, faceTurn: 4, faceUp: 0, faceTilt: 0, lfx: 8, lfy: 2, lfz: 0, lfp: 0, lft: 16, lk: 14, rfx: -8, rfy: -2, rfz: 0, rfp: 0, rft: -34, rk: -26, ...G(18, -15, -13, 82, 7, 175), l: 'under', r: 'gun', le: 0, re: 0, em: 0.35 };
const at = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, DRAWN, ...p) as Pose });
export const CF_REST: Pose = CN_REST;
const still = (name: string, p: Pose): CnMove => ({ name, n: 1, keys: [at(0, p), at(1, p)] });

// THE GREAT MOMENT, THREE WAYS (flat black shapes, the strongest is kept)
/** A: HEELS IN. Both feet wide, the front heel ploughing, seat low, all of him thrown back behind a gun that has leapt to his shoulder. */
const A: Pose = { ...L(17, 9, 1.5, -24, 24, 26), ...R(-15, -11, 0, 0, -58, -50), px: -7, py: -2, pz: -10, yaw: -34, twist: -20, pitch: -20, bend: -14, side: 6, faceTurn: 0, faceUp: 8, ...G(-1, -19, 11, 2, 40, 0), em: 1 };
/** B: OVER HIS SHOULDER. The gun stands almost on end over him, his back a bow, one leg flung out before him. */
const B: Pose = { ...L(20, 7, 13, -36, 14, 16), ...R(-9, -9, 0, 0, -50, -44), px: -8, py: -4, pz: -9, yaw: -30, twist: -20, pitch: -30, bend: -16, side: 8, faceTurn: 4, faceUp: 16, ...G(-4, -17, 18, 8, 68, 0), em: 1 };
/** C: THE RAM. Down behind it and forward, the back leg one long strut, the left hand pressing the gun down. */
const C: Pose = { ...L(20, 10, 0, 0, 18, 22), ...R(-24, -9, 0, 26, -34, -24), px: 6, py: 1, pz: -13, yaw: -40, twist: -22, pitch: 16, bend: 8, side: 0, faceTurn: 0, faceUp: 0, ...G(6, -19, 0, 0, 16, 0), em: 1 };
/** D, KEPT: heels in and the gun up in one: the front heel ploughing far out, all of him thrown back, the gun leapt up past his head and out to his right. */
const D: Pose = { ...L(24, 1, 2, -30, 20, 22), ...R(-17, -2, 0, 0, -62, -52), px: -9, py: -3, pz: -11, yaw: -44, twist: -26, pitch: -28, bend: -16, side: 6, faceTurn: 0, faceUp: 4, le: -14, ...G(0, -24, 5, -30, 60, 0), em: 1 };
export const CF_MOVES: Record<string, CnMove> = { A: still('A', A), B: still('B', B), C: still('C', C), D: still('D', D) };
