// The three towns' grounds: how each is laid, and which dots of it can ever be seen (in the town's own dots: x (x - y) * 32, y (x + y) * 16).
import type { Alive } from '../src/art/yard_kit';
import { campGrounds } from '../src/art/camp_grounds';
import { RIM_PATCHES, rimGrounds, rimStill } from '../src/art/rim_grounds';
import { PATCHES, cityDone } from '../src/art/camp_moments';
import { townGrounds } from '../src/art/town_grounds';
export const GROUNDS: Record<string, { lay: () => Alive; out: string; box: [number, number, number, number];
  /** What of the grounds changes: each piece's steps, laid one by one over the whole (`done`: all of it as the picture itself has it). */
  patches?: { key: string; n: number; box: number[]; set: (k: number) => void }[]; done?: () => void }> = {
  town: { lay: townGrounds, out: 'godot/assets/town_anew', box: [-1088, -128, 2240, 1088] },
  // (as far as he can walk: out along both streets)
  camp: { lay: campGrounds, out: 'godot/assets/camp_anew', box: [-1344, 160, 2752, 1344], patches: PATCHES, done: cityDone },
  rim: { lay: rimGrounds, out: 'godot/assets/rim_anew', box: [-1088, -192, 2176, 1152], patches: RIM_PATCHES, done: rimStill },
};
