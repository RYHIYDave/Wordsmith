// THE BRAWLER DRAWN ANEW: HOW HE STANDS AND GOES. His guard and its bounce, his run, his stance in town.
import { BR_STANCE } from './brawler_bones';
import type { BrPose } from './brawler_bones';

/** Poses by name, for looking at. */
export const POSES: Record<string, BrPose> = {
  guard: BR_STANCE,
  up: { ...BR_STANCE, pz: -5, bend: 12 },
};
