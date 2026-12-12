// FLOORS 5 TO 8: each figure seen first on one of them, painted from four sides (a monster) or eight (a boss: the floor's own, and
// the named side bosses with fights of their own), each truly turned (art/facings_turn.ts; the art rulebook's Monsters 9). How many
// each has is declared in render/monster_sides.ts, with the other floors'.
// Those already so are not here: floor 6's Unfinished made again and its Foreman (eight, their own bakes), floor 7's giant
// centipede (four, its own bake). Those another chat is redrawing are not here either (the quarry golem, the rubbling, the dust devil).

import type { ActorArt } from './actor_types';
import { turnedArt } from './facings_turn';
import { sidesOf } from '../render/monster_sides';

/** Floors 5 to 8's figures given their turned sides here. */
export const F05_08 = ['fleshmancer', 'keyblade', 'keyflame', 'firepot', 'chanter', 'vulture', 'queen', 'scorpion', 'cantor'] as const;

/** A figure's make function, giving the sides render/monster_sides.ts declares for it (its own two, as ever, if none). */
export function withTurns(figure: string, make: () => ActorArt): () => ActorArt {
  return () => {
    const n = sidesOf(figure);
    return n === 4 || n === 8 ? turnedArt(make, n) : make();
  };
}
