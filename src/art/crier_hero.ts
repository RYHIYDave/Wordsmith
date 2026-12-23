// THE HERO IN THE CRIER'S SHOUT (his entrance, src/art/crier_scene.ts): leaning into it, an arm before the face. The Warrior's only, so
// far, for the stills; nothing of the game imports this file.
import type { Bones } from './skeleton';
import { WU_REAR3, WU_REST } from './warrior_up_moves';

const BRACED: Bones = {
  ...WU_REST,
  px: 4, pz: -7, yaw: -14, pitch: 24, roll: 0, twist: 4, bend: 10, side: 0, faceTurn: 4, faceUp: -16, faceTilt: 6,
  lfx: 21, rfx: -25, rfp: 34,
  lhIn: 0, lhx: 13, lhy: -7, lhz: 9, le: 40,
  rhIn: 0, rhx: -5, rhy: -8, rhz: -17, re: 10, wAz: 200, wEl: -14, wRoll: 0, gale: 1,
};
export const HERO_BRACED = { ...WU_REAR3, name: 'The knight leans into the shout', rest: BRACED, motion: { keys: [{ at: 0, pose: {} }] } };
