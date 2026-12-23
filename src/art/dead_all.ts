// THE PRISON'S DEAD, ALL OF THEM: every one's moves by name, and one of them at a frame (dead_moves.ts, dead_golem.ts, dead_shade.ts, dead_bat.ts).
import { CLIPS, frame } from './dead_moves';
import type { Look, Who } from './dead_bones';
import type { Solid } from './dead_solid';
import { GOLEM, golem } from './dead_golem';
export type Any = Who | 'golem';
export interface AnyClip { frames: number; fps: number; hit?: number; hold?: (f: number) => number; sides?: number; unused?: boolean }
export const ALL: Record<Any, Record<string, AnyClip>> = { ...CLIPS, golem: GOLEM };
export const LOOKS: Record<Any, readonly number[]> = { skeleton: [0, 1, 2], archer: [0, 1, 2], champion: [0], boneward: [0], marksman: [0], golem: [0, 1] };
export const drawn = (who: Any, n: number, move: string, f: number, v: number): Solid => (who === 'golem' ? golem(n, move, f, v) : frame({ who, n } as Look, move, f, v));
