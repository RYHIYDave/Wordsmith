// HOW THE TINKERER'S MACHINES STAND (drawn only): a pose or two of each, for the pictures of their outlines.
import type { BoxerPose, HoundPose, RollerPose, TurretPose } from './tinkerer_machines';
import { WHEEL_R } from './tinkerer_machines';
const t = (yaw: number, fire = 0, o: Partial<TurretPose> = {}): TurretPose => ({ yaw, fire, ...o });
const roll: RollerPose = { c: [0, 0, WHEEL_R], yaw: 0, roll: 20, open: 0 };
const ropen: RollerPose = { c: [0, 0, 39], yaw: -34, roll: 0, open: 1, dip: 8, footL: { p: [-13, 8, 3], dip: 20 }, footR: { p: [8, -3, 0] }, fistL: [35, 6, 46], fistR: [-16, -24, 34] };
const box: BoxerPose = { p: [0, 0, 38], yaw: -38, hips: -14, dip: 18, footL: { p: [13, 2, 0], yaw: -10 }, footR: { p: [-15, -5, 3], yaw: -30, dip: 24 }, fistL: [25, 2, 50], fistR: [16, -13, 46], look: [1, -0.3, 0] };
const hnd: HoundPose = { p: [12, 0, 38], yaw: -14, dip: -4, fl: { p: [24, 6, 0] }, fr: { p: [32, -10, 7], dip: 20 }, hl: { p: [-29, 13, 0] }, hr: { p: [-15, 2, 0] }, neckYaw: -14, neckUp: 36, gape: 52, look: [1, -0.4, 0] };
export const POSES: Record<string, [string, unknown]> = {
  bombs: ['bombs', t(-45)], bombs_f: ['bombs', t(-45, 1, { load: 0, lid: 0.95 })], bolts: ['bolts', t(-45)], bolts_f: ['bolts', t(-45, 1)], flames: ['flames', t(-45)], flames_f: ['flames', t(-45, 1)],
  wheel: ['roller', roll], roller: ['roller', ropen], boxer: ['boxer', box], hound: ['hound', hnd],
};
