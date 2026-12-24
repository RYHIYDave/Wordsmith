// THE WARRIOR MOVES ANEW, the page his bake runs in (tools/warrior_moves_bake.mjs): the heroes' own bake page with the new painter's switch on
// (art/warrior_anew.ts) and his new moves' (art/warrior_moves_anew.ts).
import { WARRIOR_ANEW, WA_TAILS } from '../art/warrior_anew';
import { WARRIOR_MOVES } from '../art/warrior_moves_anew';
import './bake_heroes_page';

WARRIOR_ANEW.on = true;
WARRIOR_MOVES.on = true;
(window as unknown as Record<string, unknown>).bakeTails = WA_TAILS;
