// THE HUSH AS PICKED: ITS LISTS (hush_picked.ts its paint). The live game's eleven at its own poses, as long and as fast (hush_shapes_moves.ts: its hover, its drift, its grip, struck, its
// unravelling, its four glides round you, its two swoops); and the three this set has beside them, on the same bones: not yet woken, waking, and struck down as it is thrown.
import type { CityClip } from './city_moves';
import { clip } from './city_moves';
import type { Drawn } from './city_small';
import { HUSH_CANVAS, HUSH_COIL_CANVAS, HUSH_INKS, HUSH_LIST, paintHushCoils, paintHushPicked } from './hush_picked';
import { HS_REST } from './hush_shapes';
import { HS_NAMES, HUSH_SHAPE as M } from './hush_shapes_moves';
import { dyingMoment, momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { Px } from '../engine/px';

export interface HushMoment { m: Moment; asleep: boolean; dead: boolean }
const R = HS_REST, more = M.more as Record<string, MobMove>;
/** Not yet woken: sunk down over its own plume, its head on its breast, its arms hanging to the floor, its mouth shut. */
const LOW = { pz: R.pz - 9, pitch: 26, bend: 50, faceUp: -14, faceTilt: 10, lhx: 7, rhx: 5, lhz: -20, rhz: -21 };
const LOW2 = { ...LOW, pz: LOW.pz + 1, bend: 47 };
const mv = (keys: MobMove['motion']['keys'], loop = false): MobMove => ({ name: HS_NAMES.stand, motion: loop ? { keys, loop: 0 } : { keys }, rest: R, jaw: (t) => (loop ? 0 : 0.3 + 0.9 * Math.sin(Math.PI * Math.min(1, t / 0.42))) });
const doze = mv([{ at: 0, pose: LOW }, { at: 1.5, pose: LOW2, ease: 'io' }, { at: 3, pose: LOW, ease: 'io' }], true);
const wake = mv([{ at: 0, pose: LOW }, { at: 0.17, pose: { pz: R.pz + 6, pitch: 2, bend: 8, faceUp: 26, lhy: 14, rhy: -14, lhz: -13, rhz: -14 }, ease: 'out' }, { at: 0.42, pose: {}, ease: 'io' }]);
/** Thrown: over backward, its arms and its plume after it; and it unravels in the air. */
const FLUNG = { px: -11, pz: R.pz + 9, pitch: -36, bend: -14, faceUp: 34, lhx: 13, rhx: 12, lhy: 15, rhy: -15, lhz: 8, rhz: 4 };
const TORN = { ...M, dying: { ...mv([{ at: 0, pose: {} }, { at: 0.1, pose: FLUNG, ease: 'out' }, { at: 0.9, pose: { ...FLUNG, px: -18, pz: R.pz + 3, pitch: -46 }, ease: 'io' }]), name: HS_NAMES.dying } };
const of = (m: Moment, asleep = false): HushMoment => ({ m, asleep, dead: !!m.dying });
const glide = (g: string): CityClip<HushMoment> => clip(12, 10, 2, (f) => of(momentOf(M, more[g], f / 10)), { loop: true });
const swoop = (g: string): CityClip<HushMoment> => clip(52, 30, 4, (f) => of(momentOf(M, more[g], f / 30)), { hit: 22, sharp: [[21, 23]] });
export const hushPickedLists: Record<string, CityClip<HushMoment>> = {
  idle: clip(24, 10, 3, (f) => of(momentOf(M, M.stand, f / 10)), { loop: true }),
  walk: clip(12, 10, 1, (f) => of(momentOf(M, M.walk, f / 10)), { loop: true }),
  attack: clip(52, 30, 3, (f) => of(momentOf(M, M.attack, f / 30, M.hit)), { hit: 22, sharp: [[21, 23]] }),
  die: clip(41, 20, 2, (f) => of(dyingMoment(M, f / 20)), { sharp: [[0, 2]] }),
  reel: clip(13, 30, 3, (f) => of(momentOf(M, M.reel, f / 30)), { sharp: [[0, 2]] }),
  circleLeft: glide('circleLeft'), circleRight: glide('circleRight'), circleLeftFast: glide('circleLeftFast'), circleRightFast: glide('circleRightFast'),
  swoopLeft: swoop('swoopLeft'), swoopRight: swoop('swoopRight'),
  doze: clip(30, 10, 10, (f) => of(momentOf(M, doze, f / 10), true), { loop: true }),
  wake: clip(13, 30, 2, (f) => of(momentOf(M, wake, f / 30), f < 2)),
  fly: clip(24, 30, 3, (f) => { const t = f / 30, m = dyingMoment(TORN, t); return of({ ...m, t: f < 5 ? t : 0.17 + (t - 0.17) * 2.4 }); }, { sharp: [[0, 3]] }),
};
const hex = (c: readonly [number, number, number]): string => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
/** One look, as the live game has one. */
export const HUSH_COLOURS = { ramps: Object.fromEntries(Object.entries(HUSH_INKS).map(([n, r]) => [n, r.map(hex)])), swaps: [{}, {}, {}] as Record<string, string>[] };
/** Its fog round the hero, picture `f` of 24, 30 a second. */
export function drawnCoils(f: number, half: 'far' | 'near'): Drawn {
  const p = paintHushCoils(f / 30, half), px = new Px(p.w, p.h);
  p.d.forEach((c, i) => { if (c) px.d.set(HUSH_LIST.pal[c] as unknown as number[], i * 4); });
  return { px, C: HUSH_COIL_CANVAS, eyes: [], dead: true };
}
export function drawnHush(q: HushMoment, side: number, bare = false): Drawn {
  const p = paintHushPicked(q.m, side, bare, q.asleep), px = new Px(p.w, p.h);
  p.d.forEach((c, i) => { if (c) px.d.set(HUSH_LIST.pal[c] as unknown as number[], i * 4); });
  return { px, C: HUSH_CANVAS, eyes: q.dead ? [] : p.eyes.map((e) => e.p), dead: q.dead };
}
