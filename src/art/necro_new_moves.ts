// THE NEW NECROMANCER'S LISTS (art/necro_new_b.ts paints her): what she does, thirty pictures a second.
import { restPose } from './necro_new_b';
import type { Pose } from './necro_new_b';

export interface MoveList {
  n: number;
  /** The picture it goes round from. */
  loop?: number;
  /** The picture its blow lands on, and when the next blow may begin (seconds). */
  hit?: number;
  next?: number;
  /** The sheet it is taken in with (one a side). */
  pack: string;
  town?: boolean;
  card?: boolean;
  /** Which picture is shown for picture `i` (where the eye does not miss it one is shown twice). */
  shown?: (i: number) => number;
  /** Her pose in picture `i`; `look`: where her head is turned as she stands, by the side she is seen from. */
  pose: (i: number, look: number) => Pose;
  /** Her light is taken from this picture of the list (while she stands, no tone jumps). */
  still?: number;
}
const standing = (n: number, pack: string, more: Partial<MoveList> = {}): MoveList => ({ n, loop: 0, pack, pose: (_i, look) => restPose(look), still: 0, shown: () => 0, ...more });
export const QUEEN: Record<string, MoveList> = {
  stand: standing(60, 'go'), run: standing(20, 'go'), town_stand: standing(60, 'town', { town: true }), town_walk: standing(24, 'town', { town: true }),
};
