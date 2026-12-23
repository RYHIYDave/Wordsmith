// THE CENSOR'S ENTRANCE (floor 15): HE STRIKES THINGS OUT, AND LAST OF ALL HIS OWN NAME. His poses for it, on his own body
// (art/censor2_sculpt.ts); the page and the ink are art/censor_page.ts. Baked by tools/bake_censor_entrance.ts, played by
// godot/scripts/boss_cines/censor.gd. Nothing of the game imports this file.
//   Turned `yaw` degrees on the floor: 0 is square to the eye, 90 side-on, going to the right of the screen; the page hangs behind him, on
//   his left as he goes along it.
//   LINE    side-on, the brush across him at the height of his shoulder, both hands on it, elbows wide, its point on the page
//   LOW     the same, sunk into his skirts, on a line lower down
//   TURN    the brush lifted off, running; his covered face turned to you over his shoulder
//   BACK    square to you, wound up: hips and shoulders turned away, his weight on the side the brush is hauled out over
//   THROUGH the stroke struck: his whole body thrown across after it, the brush carried on past it and up
// The hands change places on the shaft between TURN and BACK: along the page the left leads, nearest the bristles; for the blow the right.

import type { CensorPose } from './censor2_sculpt';

export interface ScenePose {
  readonly pose: Partial<CensorPose>;
  readonly yaw: number;
}
const LINE: Partial<CensorPose> = {
  twist: 6, lean: 8, headTurn: 6, handR: [24, -15, 86], brushAt: [84, 24, 87], grip: 0.17, twoHand: 1, elbowR: [-0.2, -1, 0.1], elbowL: [0.2, 1, 0.1],
  ruff: 0.55, hip: [4, 0, -1], swing: [-7, 0, 0],
};
const TURN: Partial<CensorPose> = {
  twist: -12, lean: -4, headTurn: -62, headUp: 2, handR: [24, -16, 88], brushAt: [74, 14, 116], grip: 0.17, twoHand: 1, elbowR: [-0.2, -1, 0.1], elbowL: [0.2, 1, 0.3], ruff: 0.8,
};
const BACK: Partial<CensorPose> = {
  twist: -50, lean: -16, headTurn: 46, headUp: -4, handR: [0, -40, 112], brushAt: [-34, -110, 142], grip: 0.44, twoHand: -0.95, elbowR: [-0.6, -0.6, -0.8], elbowL: [0.8, 0.2, -0.3],
  ruff: 1, flare: 0.5, hip: [-4, -12, -4], swing: [0, 8, 0],
};
const THROUGH: Partial<CensorPose> = {
  twist: 52, lean: 8, headTurn: -44, headUp: 2, handR: [30, 34, 100], brushAt: [52, 112, 142], grip: 0.3, twoHand: -0.8, elbowR: [0.8, -0.3, -0.5], elbowL: [-0.3, 0.8, -0.8],
  ruff: 0.75, flare: 0.75, hip: [6, 16, -3], swing: [0, -16, 0],
};
export const POSES = {
  line: { pose: LINE, yaw: 78 },
  low: { pose: { ...LINE, lean: 20, hip: [6, 0, -16], flare: 0.35, handR: [28, -14, 78], brushAt: [84, 26, 56], headUp: -6 }, yaw: 82 },
  turn: { pose: TURN, yaw: 82 },
  back: { pose: BACK, yaw: -8 },
  through: { pose: THROUGH, yaw: 0 },
} as const satisfies Record<string, ScenePose>;

/** His canvas here: room for the brush hauled out to either side, and for the ink that runs off it. */
export const SCENE_CANVAS = { w: 380, h: 270, ax: 190, ay: 215 } as const;
