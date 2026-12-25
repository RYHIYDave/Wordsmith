// THE RIME SHADE AS PICKED: ITS LISTS (rime_picked.ts its paint). The live game's five at its own poses, as long and as fast (rime_shade_moves.ts: its stand, its drift, its breath, struck, its
// coming apart); and the three this set has beside them, on the same bones: not yet woken, waking, and struck down as it is thrown.
import type { CityClip } from './city_moves';
import { clip } from './city_moves';
import type { Drawn } from './city_small';
import { dyingMoment, momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { RIME_CANVAS, RIME_INKS, RIME_LIST, paintRimePicked } from './rime_picked';
import { RS_REST } from './rime_shade';
import { RIME_SHADE as M, RS_NAMES } from './rime_shade_moves';
import { Px } from '../engine/px';

export interface RimeMoment { m: Moment; asleep: boolean; dead: boolean }
const R = RS_REST;
/** Not yet woken: sunk down in its own fog, bent together, its hood on its breast, its icicles on the floor. */
const LOW = { pz: R.pz - 11, pitch: 30, bend: 34, hunch: 44, faceUp: -10, faceTilt: 8, lhx: 12, rhx: 10, lhz: -17, rhz: -18, lfz: 3, rfz: 3 };
const LOW2 = { ...LOW, pz: LOW.pz + 0.9, hunch: 41, bend: 32.5 };
const mv = (keys: MobMove['motion']['keys'], loop = false): MobMove => ({ name: RS_NAMES.stand, motion: loop ? { keys, loop: 0 } : { keys }, rest: R });
const doze = mv([{ at: 0, pose: LOW }, { at: 1.5, pose: LOW2, ease: 'io' }, { at: 3, pose: LOW, ease: 'io' }], true);
const wake = mv([{ at: 0, pose: LOW }, { at: 0.17, pose: { pz: R.pz + 5, pitch: 0, bend: 2, hunch: 16, faceUp: 16, lhx: 6, rhx: 5, lhy: 17, rhy: -17, lhz: -14, rhz: -15 }, ease: 'out' }, { at: 0.42, pose: {}, ease: 'io' }]);
/** Thrown: off its feet, its arms after it, over backward; and it comes apart in the air, as it always goes. */
const FLUNG = { px: -11, pz: R.pz + 8, pitch: -34, bend: -16, hunch: 6, faceUp: 30, lhx: 14, rhx: 13, lhy: 16, rhy: -16, lhz: 8, rhz: 5, lfx: 9, rfx: 6, lfz: 12, rfz: 10 };
const flung: MobMove = { ...mv([{ at: 0, pose: {} }, { at: 0.1, pose: FLUNG, ease: 'out' }, { at: 0.9, pose: { ...FLUNG, px: -18, pz: R.pz + 1, pitch: -44 }, ease: 'io' }]), name: RS_NAMES.dying };
const TORN = { ...M, dying: flung };
const of = (m: Moment, asleep = false): RimeMoment => ({ m, asleep, dead: !!m.dying });
export const rimePickedLists: Record<string, CityClip<RimeMoment>> = {
  idle: clip(24, 10, 3, (f) => of(momentOf(M, M.stand, f / 10)), { loop: true }),
  walk: clip(12, 10, 1, (f) => of(momentOf(M, M.walk, f / 10)), { loop: true }),
  attack: clip(76, 30, 4, (f) => of(momentOf(M, M.attack, f / 30, M.hit)), { hit: 25, sharp: [[23, 27]] }),
  die: clip(45, 20, 4, (f) => of(dyingMoment(M, f / 20)), { sharp: [[0, 2]] }),
  reel: clip(13, 30, 3, (f) => of(momentOf(M, M.reel, f / 30)), { sharp: [[0, 2]] }),
  doze: clip(30, 10, 10, (f) => of(momentOf(M, doze, f / 10), true), { loop: true }),
  wake: clip(13, 30, 3, (f) => of(momentOf(M, wake, f / 30), f < 2)),
  // (its own clock runs on ahead of its fall, so that it is gone by the end of it)
  fly: clip(24, 30, 4, (f) => { const t = f / 30, m = dyingMoment(TORN, t); return of({ ...m, t: f < 5 ? t : 0.17 + (t - 0.17) * 2.6 }); }, { sharp: [[0, 3]] }),
};
const hex = (c: readonly [number, number, number]): string => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
/** One look, as the live game has one. */
export const RIME_COLOURS = { ramps: Object.fromEntries(Object.entries(RIME_INKS).map(([n, r]) => [n, r.map(hex)])), swaps: [{}, {}, {}] as Record<string, string>[] };
export function drawnRime(q: RimeMoment, side: number, bare = false): Drawn {
  const p = paintRimePicked(q.m, side, bare, q.asleep), px = new Px(p.w, p.h);
  p.d.forEach((c, i) => { if (c) px.d.set(RIME_LIST.pal[c] as unknown as number[], i * 4); });
  return { px, C: RIME_CANVAS, eyes: q.dead ? [] : p.eyes.map((e) => e.p), dead: q.dead };
}
