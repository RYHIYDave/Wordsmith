// HOW THE LOBSTER AND THE CRANE MOVE (floor 13: art/lobster.ts, art/crane.ts). Each list is a pose for every moment of it; the rules strike by the times here
// (godot/scripts/act2/pair/lobster.gd, crane.gd). THE BODY DOES THE BLOW: weight first, then speed; the wind-up is the slow part.
import type { PaintView } from './skin';
import type { V3 } from './skeleton';
import { LB_FEET, LB_Z, paintLb } from './lobster';
import type { Arm, LbPose, Painted7 } from './lobster';
import { CR_FEET, CR_Z, paintCr } from './crane';
import type { CrPose } from './crane';

export interface Move {
  n: number;
  fps: number;
  /** Where every picture is its own (seconds); elsewhere two go together. */
  fine?: readonly (readonly [number, number])[];
  loop?: boolean;
}

// ================================================================ THE LOBSTER ================================================================
const TAIL0 = [6, 14, 20, 18, 10, 2];
/** His claws as he stands: low before him, on the ground, the cutter on his left, the crusher on his right. */
export const CUT0: Arm = { hand: [85, 31, -13], fwd: [1, -0.1, -0.02], up: [0, 0.4, 0.92], open: 0.12 };
export const CRUSH0: Arm = { hand: [84, -33, -10.5], fwd: [1, 0.12, -0.03], up: [0, -0.34, 0.94], open: 0.16 };
const ANTS0: [number, number][] = [[18, 44], [30, 34], [50, 12], [70, -12]];

const PERIOD = 2.4;
export function lbStand(t: number): LbPose {
  const a = (Math.PI * 2 * t) / PERIOD, s = Math.sin(a);
  const ant = (sd: number): [number, number][] => ANTS0.map(([r, u], i): [number, number] => [r + 14 * Math.sin(a + sd * 1.8 - i * 0.6) * (i / 3), u + (3 + 5 * i) * Math.sin(a + (sd > 0 ? 0 : 2.4) - i * 0.7) * 0.6]);
  return {
    x: 0, y: 0, z: LB_Z + 0.9 * s, yaw: 0, pitch: 0.8 * s, roll: 0,
    feet: LB_FEET.map((f): V3 => [f[0], f[1], f[2]]), loose: false,
    tail: TAIL0.map((d, i) => d + 2 * Math.sin(a - i * 0.5) * (i / 5)), wag: [0, 0, 0, 0, 0, 0], fan: 0.55 + 0.1 * s,
    arms: [{ ...CUT0, hand: [CUT0.hand[0], CUT0.hand[1], CUT0.hand[2] + 1 + s] }, { ...CRUSH0, hand: [CRUSH0.hand[0], CRUSH0.hand[1], CRUSH0.hand[2] + 1 - s] }],
    ants: [ant(1), ant(-1)], eyes: 1 + 0.12 * Math.sin(2 * a), stalk: 5 * s, glint: 0, chew: (t / PERIOD) * 2, alive: true,
  };
}

/** (to look at: up on his tail, both claws over his head) */
function lbRear(): LbPose {
  const P = lbStand(0);
  return { ...P, z: 72, x: -8, pitch: -66, feet: [[34, 40, -6], [34, -40, -6], [16, 48, -8], [16, -48, -8], [-6, 46, -10], [-6, -46, -10], [-26, 40, -14], [-26, -40, -14]], loose: true,
    tail: [30, 52, 66, 72, 66, 60].map((d) => d), fan: 1,
    arms: [{ hand: [92, 34, 10], fwd: [1, 0.2, 0.1], up: [0.1, 0.3, 1], open: 0.8 }, { hand: [88, -36, 10], fwd: [1, -0.2, 0.1], up: [0.1, -0.3, 1], open: 0.7 }], ants: [[[60, 30], [110, 30], [140, 10], [150, -10]], [[60, 30], [110, 30], [140, 10], [150, -10]]], eyes: 1.4 };
}
export const LB: Record<string, Move & { pose: (t: number) => LbPose }> = {
  idle: { n: 24, fps: 10, loop: true, pose: lbStand },
  rear: { n: 1, fps: 30, pose: lbRear },
};
// ================================================================ THE CRANE ================================================================
const CPERIOD = 3;
export function crStand(t: number): CrPose {
  const a = (Math.PI * 2 * t) / CPERIOD, s = Math.sin(a);
  return {
    x: 0, y: 0, z: CR_Z + 0.8 * s, yaw: 0, pitch: 0, roll: 0,
    head: [24 + s, 0, 57 + 0.6 * s], out: [1, 0, 0.12], in: [0.12, 0, 1], beak: [1, 0, -0.32], tilt: 0, gape: 0,
    open: 0, lift: 0, bend: 0, sweep: 0, twist: 0, flex: 0, feet: [CR_FEET[0], CR_FEET[1]], loose: false, grip: [0, 0], tail: 0, crown: 0.15, eye: 1, glint: 0, alive: true,
  };
}
const crOpen = (lift: number, bend: number, twist = 0, sweep = 0) => (): CrPose => ({ ...crStand(0), open: 1, lift, bend, twist, sweep, crown: 1, tail: 10, pitch: twist ? -24 : 0 });
export const CR: Record<string, Move & { pose: (t: number) => CrPose }> = {
  idle: { n: 30, fps: 10, loop: true, pose: crStand },
  wide: { n: 1, fps: 30, pose: crOpen(24, 10) },
  high: { n: 1, fps: 30, pose: crOpen(58, 18) },
  low: { n: 1, fps: 30, pose: crOpen(-14, -14) },
  face: { n: 1, fps: 30, pose: crOpen(34, 14, 60, 14) },
  beat: { n: 1, fps: 30, pose: crOpen(-2, -18, 52, 40) },
};
export type Who = 'lb' | 'cr';
export function pairPainted(who: Who, list: string, i: number, view: PaintView): Painted7 {
  return who === 'lb' ? paintLb(LB[list].pose(i / LB[list].fps), view) : paintCr(CR[list].pose(i / CR[list].fps), view);
}
