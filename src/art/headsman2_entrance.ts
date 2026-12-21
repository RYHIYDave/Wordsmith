// THE HEADSMAN WITH HIS ENTRANCE'S MOVES (src/art/headsman2_scene.ts says the scene). His fight's Mob as it is, and the entrance's
// own moves beside his own, each from a file of its own; painted only by tools/godot_bake_entrance_move.ts. Nothing of the game's
// art imports it, so his fight and his release bake do not change.

import { HEADSMAN_2 } from './headsman2_moves';
import type { Bit, Mob } from './new_mobs3';
import { WHET_MOVE, WHET_NAME, whetBits } from './headsman2_whet';
import { LIST_MOVE, LIST_NAME, listBits2 } from './headsman2_list';
import { TURN_MOVE, TURN_NAME, turnBits } from './headsman2_turn';

/** Each entrance move's painter of what is his in it (the stone, the list, the sparks), by its move's name. */
const BITS: Record<string, (st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]) => Bit[]> = {
  [WHET_NAME]: whetBits,
  [LIST_NAME]: listBits2,
  [TURN_NAME]: turnBits,
};

/** HIM, WITH HIS ENTRANCE'S MOVES: the game's Headsman as he is, and these beside his moves. */
export const HEADSMAN_ENTRANCE: Mob = {
  ...HEADSMAN_2,
  more: { ...HEADSMAN_2.more, whet: WHET_MOVE, list: LIST_MOVE, turn: TURN_MOVE },
  bits: (st, m) => (m.move !== undefined && BITS[m.move] ? BITS[m.move](st, m) : HEADSMAN_2.bits(st, m)),
};
/** The entrance's own moves (not his fight's), in the order they play: the bake paints these and nothing else. */
export const ENTRANCE_MOVES = ['whet', 'list', 'turn'] as const;
