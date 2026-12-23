import { WD_STAND } from './warden2_sculpt';
import type { WnPose } from './warden_anew';
export const POSES: Record<string, Partial<WnPose>> = { stand: { ...WD_STAND } };
