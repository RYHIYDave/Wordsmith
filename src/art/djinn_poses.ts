// THE FIRE DJINN'S KEY POSES (art/djinn_body.ts paints them): each right on its own before the motion between them is made.
import type { Hand, Pose, V } from './djinn_body';

const hand = (at: V, dir: V, palm: V, curl = 0.12, spread = 1, pole: V = [0, -0.6, -1]): Hand => ({ at, dir, palm, curl, spread, pole });
const base = { mouth: 0, eyes: 1, heat: 0, swell: 1, root: [0, 0, 0] as V };

/** (1) He stands: arms wide, hands open, the whole width of the street his. */
export const STAND: Pose = {
  ...base, waist: [0.1, -0.1, 3.0], chest: [0, 0.2, 5.75], turn: [0, 0.12, 0], head: [0, 1.35, 7.5], headTurn: [0.1, -0.05, 0],
  L: hand([5.7, 1.9, 5.0], [0.78, 0.35, 0.5], [-0.5, 0.86, -0.1], 0.2, 1, [0.1, -0.5, -1]),
  R: hand([-5.5, 1.7, 6.7], [-0.6, 0.3, 0.75], [0.5, 0.86, 0.1], 0.2, 1, [-0.2, -0.5, -1]),
};
/** (2) Half out of a fire: one hand already on the ground, the other clawing up out of it. */
export const BURST: Pose = {
  ...base, mouth: 0.55, heat: 1.2, waist: [0.3, -0.6, -1.5], chest: [0.1, 0.35, 0.95], turn: [0.32, 0.5, 0.2], head: [-0.25, 2.1, 2.6], headTurn: [0.15, -0.05, 0.1], root: [0.3, -1, -4],
  L: hand([4.4, 2.6, 0.5], [0.35, 0.93, -0.12], [0.1, 0.1, -1], 0.16, 1, [0.6, -0.4, 1]),
  R: hand([-4.3, 1.4, 4.7], [-0.35, 0.55, 0.8], [0.4, 0.8, -0.45], 0.34, 1, [-1, -0.2, -0.1]),
};
/** (3) A burning stall over his head in both hands, his back bent like a bow. */
export const HEAVE: Pose = {
  ...base, mouth: 0.35, heat: 0.6, waist: [0, 0.9, 3.0], chest: [0, -0.3, 5.45], turn: [-0.12, -0.42, 0.05], head: [0, 0.65, 7.2], headTurn: [0.12, -0.05, 0.04],
  L: hand([3.3, -1.0, 9.0], [0.1, -0.15, 1], [-0.75, 0.5, 0.2], 0.3, 0.7, [1, 0.5, -0.1]),
  R: hand([-3.3, -1.0, 9.0], [-0.1, -0.15, 1], [0.75, 0.5, 0.2], 0.3, 0.7, [-1, 0.5, -0.1]),
};
/** (4) Both fists coming down. */
export const FISTS: Pose = {
  ...base, mouth: 0.6, heat: 0.8, waist: [0, 0.6, 2.9], chest: [0, 1.6, 4.9], turn: [0, 0.7, 0], head: [0, 3.05, 6.05], headTurn: [0.05, 0.12, 0],
  L: hand([2.2, 5.4, 3.4], [-0.1, 0.72, -0.7], [-0.25, -0.7, -0.7], 1, 0, [1, 0, 0.5]),
  R: hand([-2.2, 5.4, 3.4], [0.1, 0.72, -0.7], [0.25, -0.7, -0.7], 1, 0, [-1, 0, 0.5]),
};
/** (5) A breath of fire: his neck out, his jaw wide, his arms thrown back. */
export const BREATH: Pose = {
  ...base, mouth: 1, eyes: 0.8, heat: 1.4, swell: 1.05, waist: [0, -0.2, 2.9], chest: [0, 1.0, 5.2], turn: [0.05, 0.5, 0], head: [0, 2.8, 6.5], headTurn: [0.12, 0.08, 0],
  L: hand([5.6, -0.9, 4.3], [0.8, -0.3, -0.4], [0.3, 0.6, -0.7], 0.3, 1, [0.4, -1, 0.6]),
  R: hand([-5.5, -0.9, 5.3], [-0.85, -0.3, 0.2], [-0.3, 0.6, -0.7], 0.3, 1, [-0.4, -1, 0.6]),
};
/** (6) Burnt low: grey, his eyes small, his head hanging, his knuckles on the stones. */
export const LOW: Pose = {
  ...base, mouth: 0, eyes: 0.4, heat: 0.4, swell: 0.92, waist: [0.1, -0.35, 1.7], chest: [-0.1, 0.8, 3.3], turn: [0.12, 0.8, -0.1], head: [-0.2, 2.5, 3.9], headTurn: [0.15, 0.4, -0.22],
  L: hand([3.7, 2.8, 0.55], [0.3, 0.9, -0.2], [0, 0, -1], 0.45, 0.6, [1, -0.2, 0.5]),
  R: hand([-3.6, 2.6, 0.5], [-0.35, 0.9, -0.2], [0, 0, -1], 0.45, 0.6, [-1, -0.2, 0.5]),
};
export const KEYS: Record<string, Pose> = { stand: STAND, burst: BURST, heave: HEAVE, fists: FISTS, breath: BREATH, low: LOW };
