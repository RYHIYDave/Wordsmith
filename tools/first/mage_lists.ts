// THE MAGE'S LISTS FOR THE GAME (tools/first/bake.ts): she stands, she runs, her three casts. Her bones and poses: art/first/mage_bones.ts (stand, run) and mage_moves.ts (the casts).
// What flies from her, where it breaks and what it leaves in the floor is not in her pictures: godot/scripts/first/mage.gd.
import { MAGE_BUILD, RUN, STAND } from '../../src/art/first/mage_bones';
import type { MageMove } from '../../src/art/first/mage_bones';
import { HIT, TAPS, mageAt } from '../../src/art/first/mage_moves';
import type { Move } from '../../src/art/first/mage_moves';
import { paintedMage, runMove, standMove } from './mage_paint';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room } from './bake';

/** Places in her own room, dots: the middle of each foot; her staff's crystal and her hand on it; hips and neck. */
function roomOf(m: Move, i: number): Room {
  const { s, staff } = mageAt(m, i / m.fps);
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], tip: staff.crystal, root: s.handR, palm: s.handL };
}
const list = (m: Move, n: number, more: Partial<FirstList> = {}): FirstList => ({ n, fps: m.fps, ...more, room: (i) => roomOf(m, i), shot: (side, i) => paintedMage(m, i, side) });
void MAGE_BUILD; void (0 as unknown as MageMove);
/** How far she goes in one round of her run, tiles: her pace over the floor (art/first/mage_bones.ts RUN.pace, dots a second) times its length. */
const stride = ((RUN.pace ?? 190) * RUN.long) / 39.19;
export const HERO: FirstHero = {
  hero: 'mage', tall: 70,
  lists: {
    stand: list(standMove, Math.round(STAND.long * 15)), run: list(runMove, 17, { stride }),
    tap1: list(TAPS[0], 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1, chips: 1, throw: 1.8 } }),
    tap2: list(TAPS[1], 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1.1, chips: 1, throw: 2 } }),
    tap3: list(TAPS[2], 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1.4, chips: 1.4, throw: 2.6, high: 38, kick: 3 } }),
  },
};
