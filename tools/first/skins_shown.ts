// ONE PICTURE OF A HERO WITH ONE OF HIS UNIQUE WEAPONS, its blow's trail laid over it: for tools/first/skins_look.ts and the sheets.
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { frame as assassin } from '../../src/art/first/assassin_frames';
import type { Dagger } from '../../src/art/first/assassin_named';
import { CF_CANVAS } from '../../src/art/first/cleric';
import type { CfSide, Iron } from '../../src/art/first/cleric';
import { frame as cleric, seen } from '../../src/art/first/cleric_frames';
import { GF_CANVAS } from '../../src/art/first/gunslinger_bones';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import type { WandName } from '../../src/art/first/gunslinger_named';
import { listWith } from './spellslinger_lists';

export interface Seen { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
export function shownWith(hero: string, arm: string | undefined, move: string, i: number, side: string, bare = false): Seen {
  if (hero === 'assassin') return { ...AF_CANVAS, d: assassin(move, i, side as AfSide, bare, arm as Dagger | undefined).px.d as Uint8ClampedArray };
  if (hero === 'spellslinger') {
    const L = listWith(move, arm as WandName | undefined), d = new Uint8ClampedArray(L.shot(side as GfSide, i).d), o = bare ? null : L.over?.(side as GfSide, i);
    if (o) for (let k = 0; k < d.length; k += 4) if (o.d[k + 3]) for (let c = 0; c < 4; c++) d[k + c] = o.d[k + c];
    return { ...GF_CANVAS, d };
  }
  if (hero === 'cleric') return { ...CF_CANVAS, d: bare ? (cleric(move, i, side as CfSide, { iron: arm as Iron }).px.d as Uint8ClampedArray) : seen(move, i, side as CfSide, { iron: arm as Iron }) };
  throw new Error(hero);
}
