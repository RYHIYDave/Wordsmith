// THE CANNONEER DRAWN ANEW: HOW HE STANDS (three tries, the strongest kept), told on his bones (cannoneer_bones.ts).
import type { CfMove, Pose } from './cannoneer_bones';

const L = (x: number, y: number, z = 0, up = 0, turn = 26, knee = 34): Pose => ({ lfx: x, lfy: y, lfz: z, lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -30, knee = -36): Pose => ({ rfx: x, rfy: y, rfz: z, rfp: up, rft: turn, rk: knee });
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 0 });

/** ONE, THE LIFT: feet wide as at the bar, knees out over them, the gun at his right hip and out before him, his left shoulder pushed to the eye with the arm that bears it, his head low in front of his shoulders. */
export const LIFT: Pose = {
  ...L(-2, 4), ...R(5, -4), pz: -4.4, px: -3, py: 1.5, yaw: -24, twist: -33, pitch: 2, bend: 7, side: 0, hunch: 10, shrug: 0.45, faceTurn: -2, faceUp: -2,
  ...G(3, -20.5, -19, 5, 5), l: 'over', ou: 25, oa: 158, r: 'gun', le: 0, re: 0, em: 0.35,
};
/** TWO, THE HAUL: the iron drags him forward: a long step, both arms long, the mouth low before his front foot, his back a hump over it. */
export const HAUL: Pose = {
  ...L(12, 2), ...R(-14, -4), pz: -7, px: 1, py: 0, yaw: -20, twist: -39, pitch: 10, bend: 20, side: 4, hunch: 20, shrug: 0.6, faceTurn: 0, faceUp: 0,
  ...G(4, -17, -24, 8, -14), l: 'over', ou: 24, oa: 150, r: 'gun', le: 0, re: 0, em: 0.35,
};
/** THREE, ON THE SHOULDER: the gun along his right shoulder as a man carries a beam, his left hand up under it, his hip out the other way. */
export const BEAM: Pose = {
  ...L(4, 3), ...R(-5, -3), pz: -3.6, px: 0, py: 3, yaw: -30, twist: -16, pitch: -2, bend: 4, side: -6, hunch: 4, shrug: 0, faceTurn: 6, faceUp: 0,
  ...G(-4, -20, 7, 2, 10), l: 'over', ou: 26, oa: 180, r: 'gun', le: 0, re: 0, em: 0.35,
};
/** HOW HE STANDS: the first of the three. Every key of a move that does not say a number has this one's. */
export const CF_REST: Pose = LIFT;
export const still = (name: string, p: Pose): CfMove => ({ name, n: 1, keys: [{ f: 0, p }] });
export const TRIES: Record<string, Pose> = { lift: LIFT, haul: HAUL, beam: BEAM };
