// The three towns' grounds: how each is laid, and which dots of it can ever be seen (in the town's own dots: x (x - y) * 32, y (x + y) * 16).
import type { Alive } from '../src/art/yard_kit';
import { townGrounds } from '../src/art/town_grounds';
export const GROUNDS: Record<string, { lay: () => Alive; out: string; box: [number, number, number, number] }> = {
  town: { lay: townGrounds, out: 'godot/assets/town_anew', box: [-1088, -128, 2240, 1088] },
};
