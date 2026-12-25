// THE HEROES' REFLECTIONS PAINTED ANEW, the page their bake runs in (tools/warrior_anew_bake.mjs): the monsters' own bake page with the switches of the
// new painters on (art/warrior_anew.ts, ranger_anew.ts, mage_anew.ts, brawler_anew.ts): each reflection is painted by its own hero's painter (art/reflections_up.ts).
import { BRAWLER_ANEW } from '../art/brawler_anew';
import { MAGE_ANEW } from '../art/mage_anew';
import { RANGER_ANEW } from '../art/ranger_anew';
import { WARRIOR_ANEW } from '../art/warrior_anew';
import { TINKERER_ANEW } from '../art/tinkerer_anew';
import './bake_monsters_page';

BRAWLER_ANEW.on = WARRIOR_ANEW.on = RANGER_ANEW.on = MAGE_ANEW.on = TINKERER_ANEW.on = true;
