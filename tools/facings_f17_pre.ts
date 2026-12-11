// The switches the game puts on as it starts (src/dev/bake_monsters_page.ts, the same, in the same words): the sheets show the
// figures as the game and its bake have them.
import { ALL_OF_IT, useAllOfIt } from '../src/game/all_of_it';
import { ENEMY_MOVES, useEnemyMoves } from '../src/game/enemy_moves';
import { FLOOR_LOOKS, useFloorLooks } from '../src/game/floor_looks';
useEnemyMoves(ENEMY_MOVES.on);
useFloorLooks(FLOOR_LOOKS.on);
useAllOfIt(ALL_OF_IT.on);
