// THE CANNONEER DRAWN LARGE: WHAT HE DOES WITH HIS GUN (keys; thirty pictures a second). x is the way he faces, y to his left.
import type { CnMove, K, Pose } from '../heroes6/cannoneer_rig';
import { toes } from '../heroes6/cannoneer_rig';
import { CN_REST } from '../heroes6/cannoneer_moves';

const L = (x: number, y: number, z = 0, up = 0, turn = 16, knee = 14): Pose => ({ lfx: x, lfy: y, lfz: z + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -34, knee = -26): Pose => ({ rfx: x, rfy: y, rfz: z + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 0 });
const DRAWN: Pose = { pz: -1.6, px: -1, py: 0, yaw: -10, roll: 0, twist: -2, pitch: -6, bend: -3, side: 0, hunch: 0, shrug: 0, faceTurn: 4, faceUp: 0, faceTilt: 0, lfx: 8, lfy: 2, lfz: 0, lfp: 0, lft: 16, lk: 14, rfx: -8, rfy: -2, rfz: 0, rfp: 0, rft: -34, rk: -26, ...G(18, -15, -13, 82, 7, 175), l: 'under', r: 'gun', le: 0, re: 0, em: 0.35 };
const at = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, DRAWN, ...p) as Pose });
/** HOW HE STANDS (till his own bones say it): wide, one foot well before the other, so that both are seen from every side; the gun out at his right. */
export const CF_REST: Pose = { ...CN_REST, ...L(13, 0, 0, 0, 18, 18), ...R(-13, -1, 0, 0, -48, -40), px: -3, pz: -4.4, ...G(2, -20, -6, 4, 6, -60) };
/** A key told from how he stands. */
const ah = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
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

// ---------------------------------------------------------------------------------------------
// THE PLAIN ATTACK: three shots, each picked up out of the kick of the one before. The shot goes off in picture 10 of each, as long after its beginning as ever.
/** ONE, FROM THE HIP: he hauls the gun back behind him, the front foot up; stamps, and drives it out level: it goes off, and climbs, and his right shoulder with it. */
const END1: Pose = { ...L(15, 0, 0, 0, 14, 16), ...R(-19, -2, 0, 0, -58, -46), px: -7, pz: -10, yaw: -48, twist: -20, pitch: 6, bend: 6, faceTurn: 0, ...G(-12, -20, -13, -8, -16, 0), em: 0.5 };
const TAP1: CnMove = { name: 'tap1', n: 31, hit: 10, chain: 21, keys: [
  ah(0),
  at(3, { ...L(11, 1, 4, -8, 12, 14), ...R(-14, -2, 0, 0, -56, -44), px: -8, pz: -6, yaw: -48, twist: -18, pitch: -8, bend: -2, side: 4, ...G(-8, -20, -3, 5, 2, 0), em: 0.6 }),
  at(7, { ...L(12, 1, 9, -18, 8, 12), ...R(-14, -2, 0, 0, -62, -48), px: -12, pz: -9, yaw: -64, twist: -28, pitch: -13, bend: -8, side: 8, faceTurn: 0, ...G(-15, -20, 1, 3, -2, 0), em: 0.95 }),
  at(9, { ...L(22, 0, 3, -14, 6, 10), ...R(-14, -2, 0, 16, -46, -36), px: 0, pz: -8, yaw: -44, twist: -20, pitch: 0, bend: 2, faceTurn: 0, ...G(-7, -20, 1, 1, 0, 0), em: 1 }),
  at(10, { ...L(25, 0, 0, 0, 6, 10), ...R(-14, -2, 0, 32, -34, -24), px: 12, pz: -10, yaw: -20, twist: -4, pitch: 13, bend: 9, faceTurn: 0, ...G(5, -19, 1, 0, 2, 0), em: 1 }),
  at(11, { ...L(25, 0, 0, -10, 6, 10), ...R(-14, -2, 0, 18, -42, -32), px: 3, pz: -8, yaw: -36, twist: -18, pitch: -6, bend: -8, faceTurn: 0, faceUp: 2, ...G(-4, -21, 4, -6, 20, 0), em: 0.8 }),
  at(12.2, { ...L(25, 0, 1, -22, 8, 12), ...R(-16, -2, 1, 4, -54, -42), px: -7, pz: -7, yaw: -52, twist: -28, pitch: -18, bend: -13, side: 6, faceTurn: 0, faceUp: 4, ...G(-6, -23, 6, -16, 40, 0), em: 0.6 }),
  at(14, { ...L(23, 0, 1.5, -26, 10, 14), ...R(-19, -2, 0, 0, -60, -48), px: -11, pz: -9, yaw: -56, twist: -28, pitch: -20, bend: -12, side: 7, faceTurn: 0, faceUp: 3, ...G(-6, -24, 4, -20, 46, 0) }),
  at(17, { ...L(17, 0, 1, -12, 12, 14), ...R(-19, -2, 0, 0, -60, -48), px: -10, pz: -11, yaw: -54, twist: -24, pitch: -8, bend: -3, side: 4, faceTurn: 0, ...G(-9, -23, -4, -16, 18, 0) }),
  at(21, END1),
  at(26, { ...L(14, 0, 0, 0, 16, 17), ...R(-15, -1.5, 1.6, 4, -52, -42), px: -5, pz: -7, yaw: -40, twist: -26, pitch: 2, bend: 5, ...G(-4, -20, -10, -2, -4, -30) }),
  ah(31),
] };
/** TWO, THE SCOOP: the gun swings on behind him by its own weight; he walks through under it, the right foot first now, and it comes up from below; the kick takes it up over his left. */
const END2: Pose = { ...L(-15, 2, 0, 0, 40, 34), ...R(15, -1, 0, 0, -12, -14), px: -2, pz: -4, yaw: 14, twist: 6, pitch: -8, bend: -8, faceTurn: 0, faceUp: 6, ...G(-2, -7, 21, 14, 26, 0), em: 0.5 };
const TAP2: CnMove = { name: 'tap2', n: 31, hit: 10, chain: 21, keys: [
  at(0, END1),
  at(3, { ...L(15, 0, 0, 0, 14, 16), ...R(-14, -3, 5, 26, -50, -36), px: -5, pz: -10, yaw: -58, twist: -24, pitch: 12, bend: 10, faceTurn: 0, ...G(-19, -18, -10, -10, -34, 0), em: 0.7 }),
  at(6.4, { ...L(14, 1, 0, 0, 18, 18), ...R(8, -3, 9, -8, -24, -14), px: 0, pz: -9, yaw: -30, twist: -16, pitch: 10, bend: 10, faceTurn: 0, ...G(-13, -19, -14, -4, -40, 0), em: 0.95 }),
  at(8.8, { ...L(-8, 1, 0, 18, 24, 20), ...R(24, -2, 4, -14, -10, -10), px: 4, pz: -9, yaw: 6, twist: 2, pitch: 6, bend: 6, faceTurn: 0, ...G(4, -18, -11, 0, -18, 0), em: 1 }),
  at(10, { ...L(-14, 2, 0, 32, 26, 20), ...R(26, -2, 0, 0, -8, -10), px: 12, pz: -9, yaw: 26, twist: 12, pitch: 10, bend: 6, faceTurn: 0, ...G(13, -13, 0, 0, 4, 0), em: 1 }),
  at(11, { ...L(-14, 2, 0, 18, 32, 26), ...R(26, -2, 0, -10, -8, -10), px: 4, pz: -7, yaw: 34, twist: 18, pitch: -6, bend: -8, faceTurn: 0, faceUp: 2, ...G(9, -10, 6, 8, 24, 0), em: 0.8 }),
  at(12.2, { ...L(-16, 2, 1, 4, 42, 34), ...R(26, -2, 1, -22, -10, -12), px: -6, pz: -6, yaw: 44, twist: 24, pitch: -17, bend: -13, side: -6, faceTurn: 0, faceUp: 4, ...G(4, -4, 12, 24, 46, 0), em: 0.6 }),
  at(14, { ...L(-19, 2, 0, 0, 46, 38), ...R(24, -2, 1.5, -26, -12, -14), px: -9, pz: -8, yaw: 46, twist: 24, pitch: -20, bend: -12, side: -8, faceTurn: 0, faceUp: 4, ...G(2, -3, 14, 30, 54, 0) }),
  at(17, { ...L(-19, 2, 0, 0, 44, 36), ...R(18, -1, 1, -10, -12, -14), px: -6, pz: -7, yaw: 32, twist: 16, pitch: -14, bend: -10, side: -4, faceTurn: 0, faceUp: 6, ...G(0, -5, 18, 20, 40, 0) }),
  at(21, END2),
  at(26, { ...L(4, 1, 4, 0, 24, 24), ...R(5, -1, 0, 0, -30, -24), px: 0, pz: -3, yaw: -14, twist: -12, pitch: -2, bend: 0, ...G(4, -18, 4, 8, 14, -20) }),
  ah(31),
] };
/** THREE, THE GREAT ONE: he jerks the gun up over his head as he would a bar of iron, stands under it on his toes, and drops with it into a squat as wide as a door: it goes off at his belly,
 * and throws all of him back on his heels. */
const TAP3: CnMove = { name: 'tap3', n: 36, hit: 10, chain: 24, keys: [
  at(0, END2),
  at(3, { ...L(-10, 2, 0, 0, 34, 30), ...R(9, -1, 0, 0, -26, -22), px: 0, pz: -8, yaw: -6, twist: -4, pitch: -2, bend: 4, faceTurn: 0, faceUp: 8, ...G(0, -8, 16, 4, 14, 0), em: 0.7 }),
  at(6, { ...L(3, 1, 0, 24, 20, 18), ...R(-8, -1, 0, 26, -34, -28), px: -1, pz: 4, yaw: -8, twist: -4, pitch: -6, bend: -8, faceTurn: 0, faceUp: 14, ...G(-6, -8, 27, 0, 8, 0), em: 0.9 }),
  at(7.6, { ...L(14, 1, 11, -8, 18, 18), ...R(-12, -2, 0, 22, -44, -34), px: -2, pz: 3, yaw: -14, twist: -8, pitch: -8, bend: -8, faceTurn: 0, faceUp: 10, ...G(-6, -9, 27, 0, 5, 0), em: 1 }),
  at(9, { ...L(24, 1, 3, -8, 18, 20), ...R(-17, -2, 0, 8, -54, -44), px: 3, pz: -7, yaw: -18, twist: -10, pitch: 4, bend: 2, faceTurn: 0, faceUp: 2, ...G(8, -14, 10, 0, 2, 0), em: 1 }),
  at(10, { ...L(26, 1, 0, 0, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: 5, pz: -15, yaw: -22, twist: -10, pitch: 11, bend: 11, faceTurn: 0, faceUp: -2, ...G(9, -18, -2, 0, 1, 0), em: 1 }),
  at(11, { ...L(26, 1, 0, -14, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: -3, pz: -12, yaw: -34, twist: -20, pitch: -12, bend: -10, faceTurn: 0, faceUp: 4, ...G(0, -21, 5, -12, 30, 0), le: -8, em: 0.9 }),
  at(12.2, D, { ...L(26, 1, 2, -28, 20, 22), ...R(-20, -2, 0, 0, -62, -52), px: -10, pz: -10 }),
  at(14.6, D, { ...L(24, 1, 2.4, -32, 20, 22), ...R(-22, -2, 0, 0, -62, -52), px: -13, pz: -11.4, pitch: -30, ...G(-1, -24, 5, -33, 65, 0) }),
  at(17, D, { ...L(22, 1, 1.6, -22, 20, 22), ...R(-23, -2, 0, 0, -62, -52), px: -12, pz: -12.5, pitch: -20, bend: -10, ...G(0, -24, 3, -26, 50, 0) }),
  at(20, { ...L(20, 1, 0, 0, 20, 22), ...R(-22, -2, 0, 0, -60, -50), px: -6, pz: -14, yaw: -38, twist: -20, pitch: 6, bend: 10, faceTurn: 0, faceUp: -4, ...G(2, -20, -7, -8, 8, 0) }),
  at(24, { ...L(18, 1, 0, 0, 20, 22), ...R(-20, -2, 0, 0, -58, -48), px: -4, pz: -10, yaw: -36, twist: -22, pitch: 4, bend: 8, faceTurn: 0, ...G(1, -20, -8, 0, 4, -20) }),
  at(30, { ...L(15, 0.5, 0, 0, 18, 20), ...R(-16, -1.5, 1.6, 4, -52, -44), px: -4, pz: -6, yaw: -34, twist: -27, pitch: 1, bend: 5, ...G(1, -20, -7, 3, 5, -45) }),
  ah(36),
] };
export const CF_MOVES: Record<string, CnMove> = { stand: { name: 'stand', n: 1, keys: [ah(0), ah(1)] }, tap1: TAP1, tap2: TAP2, tap3: TAP3, A: still('A', A), B: still('B', B), C: still('C', C), D: still('D', D) };
