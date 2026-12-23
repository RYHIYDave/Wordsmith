// THE WARRIOR PAINTED ANEW, the page his bake runs in (tools/warrior_anew_bake.mjs): the heroes' own bake page (bake_heroes_page.ts) with the switch
// of the new painter on (art/warrior_anew.ts), and of the class cards only his.
import { WARRIOR_ANEW, WA_TAILS } from '../art/warrior_anew';
import { groups } from './bake_heroes_page';

WARRIOR_ANEW.on = true;
groups.cards = groups.cards.filter((k) => k.cls === 'warrior');
(window as unknown as Record<string, unknown>).bakeTails = WA_TAILS;
