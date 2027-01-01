// THE GUNSLINGER'S ARMS (1 January 2027; the owner: “Remember to keep the wands outstretched at arms length. And keep the arms in line with the body straight out.”). An arm of his is never
// placed by its hand: a pose says WHERE THE ARM LOOKS, straight out from the shoulder, and the hand, the elbow and the wand follow: shoulder, elbow, fist and barrel are one line.
//   rAz rEl  the right arm: degrees to his left of the way he faces, degrees over level;  rR how far it is stretched (1: altogether);  rK how far the barrel is kicked up over the arm
//   lAz lEl lR lK  the left one's.     `aimed(pose)` is the pose as art/skeleton.ts has it.
import { GF_BODY as B, GF_REST } from './gunslinger_bones';
import { heading, mul } from '../skeleton';
import type { Bones } from '../skeleton';

export const ARM = B.upperArm + B.foreArm;
/** As far as an arm is stretched that is straight and still a living one: its elbow stands at 168 degrees. */
export const STRAIGHT = 0.994;
export interface Arms { rAz: number; rEl: number; rR: number; rK: number; lAz: number; lEl: number; lR: number; lK: number }
export type Pose = Omit<Bones, 'rhIn' | 'rhx' | 'rhy' | 'rhz' | 'lhIn' | 'lhx' | 'lhy' | 'lhz' | 'wAz' | 'wEl' | 'pAz' | 'pEl'> & Arms;

export function aimed(p: Pose): Bones {
  const r = mul(heading(p.rAz, p.rEl), ARM * p.rR), l = mul(heading(p.lAz, p.lEl), ARM * p.lR);
  // (a barrel past the upright is the same pistol turned on, not one held upside down)
  const over = (el: number): number => (Math.cos((el * Math.PI) / 180) < 0 ? 180 : 0);
  return { ...p, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], wAz: p.rAz, wEl: p.rEl + p.rK, wRoll: over(p.rEl + p.rK), pAz: p.lAz, pEl: p.lEl + p.lK, draw: over(p.lEl + p.lK) };
}
const { rhIn: _a, rhx: _b, rhy: _c, rhz: _d, lhIn: _e, lhx: _f, lhy: _g, lhz: _h, wAz: _i, wEl: _j, pAz: _k, pEl: _l, ...REST } = GF_REST;
/** HOW HE STANDS: the long line as approved, the weight behind, and both arms straight out ahead of him, aimed a little at the floor, so that from
 * behind his wands are seen beside his hat and never stand over it like two ears; a shot is level. */
export const STANCE: Pose = { ...REST, re: 0, le: 0, rfx: 19, rfy: 1, lfx: -21, lfy: 0.5, lk: 30, lft: 44, px: -3.2, yaw: 22, twist: 10, pitch: -7, bend: -4, rAz: -10, rEl: -18, rR: STRAIGHT, rK: 0, lAz: 10, lEl: -19, lR: STRAIGHT, lK: 0 };
