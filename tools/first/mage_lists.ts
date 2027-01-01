// THE MAGE'S LISTS FOR THE GAME (tools/first/bake.ts): she stands, she runs, her three casts. Her bones and poses: art/first/mage_bones.ts (stand, run) and mage_moves.ts (the casts);
// who paints them: mage_paint.ts. What flies from her, where it breaks and what it leaves in the floor is not in her pictures: godot/scripts/first/mage.gd.
import { RUN, STAND, staffOf } from '../../src/art/first/mage_bones';
import { HIT } from '../../src/art/first/mage_moves';
import { filmFor, paintedMage } from './mage_paint';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList, Room } from './bake';

/** Places in her own room, dots: the middle of each foot; her staff's crystal and her hand on it; hips and neck; her open hand. */
function roomOf(name: string, i: number): Room {
  const { s, more } = filmFor(name)[i], w = staffOf(s, more.slide);
  return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], trunk: [s.pelvis, s.neck] as readonly V3[], tip: w.crystal, root: s.handR, palm: s.handL };
}
const list = (name: string, n: number, more: Partial<FirstList> = {}): FirstList => ({ n, ...more, room: (i) => roomOf(name, i), shot: (side, i) => paintedMage(name, i, side) });
/** How far she goes in one round of her run, tiles: her pace over the floor (dots a second) times its length. */
const stride = ((RUN.pace ?? 190) * RUN.long) / 39.19;
export const HERO: FirstHero = {
  hero: 'mage', tall: 70,
  lists: {
    stand: list('stand', Math.round(STAND.long * 15), { fps: 15 }), run: list('run', Math.round(RUN.long * 30), { stride }),
    tap1: list('tap1', 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1, chips: 1, throw: 1.8 } }),
    tap2: list('tap2', 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1.1, chips: 1, throw: 2 } }),
    tap3: list('tap3', 28, { hit: HIT, blow: { way: [1, 0], hold: 2, shove: 1.4, chips: 1.4, throw: 2.6, high: 38, kick: 3 } }),
  },
};
