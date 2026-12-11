// ACT 2, PART TWO, THE HIGH CITY: FLOOR 17: THE SILENT ORDER: their pictures as the game holds a monster (art/act1_figs/types.ts),
// the art chat's (art/silent_order.ts, silent_order_moves.ts; his yes, “Yes, that's the Order (Recommended)”), as handed over:
// makeOrderArt3(ORDER_GUEST), floor 17's dressing of the one design (cloaked guests at the ball): their stillness (stand), the run
// (walk), the hushing palm (attack), the knife and the rush (clips.moves), struck, and the mask cracking and the cloak falling
// empty (die). The knight's size.
import { ORDER_ON } from '../silent_order';
import { ORDER_ARMED, ORDER_GUEST, ORDER_MASK, makeOrderArt3 } from '../silent_order_moves';
import type { Act1Fig } from './types';
import { asDeclared } from '../facings_f17';
import { sidesOf } from '../../render/monster_sides';

export const FIG: Act1Fig | null = {
  make: () => asDeclared(sidesOf('order'), ORDER_GUEST, () => makeOrderArt3(ORDER_GUEST)),
  size: { top: 29, half: 9 },
  switches: [ORDER_ON],
  // (FLOOR 19, THE KEEP: the Order's armed last, cloaks over mail, a little taller and broader: Monster.form 1 there,
  // game/act1_rules/order.ts; their knife clip three knives fanned in the fist, his “A fan of three on 19 (Recommended)”)
  // (FLOOR 20, THE QUIET TOWER: the Order's last masks, only the mask floating where the face would be, held up by grey fog, the
  // cloak's shape barely there, faint by design: Monster.form 2 there)
  looks: [{ make: () => asDeclared(sidesOf('order:1'), ORDER_ARMED, () => makeOrderArt3(ORDER_ARMED)), size: { top: 30, half: 10 }, switches: [ORDER_ON] }, { make: () => asDeclared(sidesOf('order:2'), ORDER_MASK, () => makeOrderArt3(ORDER_MASK)), size: { top: 37, half: 9 }, switches: [ORDER_ON] }],
};
