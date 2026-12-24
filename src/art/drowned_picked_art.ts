// THE DROWNED AS PICKED: HIS PICTURES (drowned_picked.ts), at October's moments (drowned.ts, action_f9_fen.ts: his grab closes at 22 thirtieths, his retch
// comes at 25, he rises in 1.9 s), and the three lists the game asks for beside October's (mountain_two.gd): asleep, waking, struck down as he is thrown.
import { FROST_DROWNED as M } from './action_f9_fen';
import { DROWNED_REST } from './drowned';
import { CANVAS, LIST, paintDrowned } from './drowned_picked';
import { Body, steps } from './mountain2_solid';
import type { Clip, Entry } from './mountain2_solid';
import { dyingMoment, momentOf } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';

const R = DROWNED_REST;
/** ASLEEP: down on his haunches in his own wet, bent over, his hands on the floor, his fire out. */
const LOW = { pz: R.pz - 9, pitch: 34, bend: 34, faceUp: 2, faceTilt: -16, lk: 24, rk: -22, lhx: 9, rhx: 8, lhz: -15, rhz: -16, out: 1 };
const doze: MobMove = { name: 'The drowned sleeps', motion: { keys: [{ at: 0, pose: LOW }, { at: 1, pose: LOW }] }, rest: R };
const wake: MobMove = { name: 'The drowned wakes', motion: { keys: [{ at: 0, pose: LOW }, { at: 0.14, pose: { ...LOW, faceUp: 30, faceTilt: 10, out: 0 }, ease: 'out' }, { at: 0.42, pose: {}, ease: 'io' }] }, rest: R };
/** THROWN: flung back off his feet, arms after him; he comes down, and there goes the way he always goes, into water and weed. */
const flung: MobMove = { name: 'The drowned is thrown', motion: { keys: [{ at: 0, pose: {} }, { at: 0.07, pose: { px: -6, pz: R.pz + 9, pitch: -24, bend: -10, faceUp: 40, lhx: 9, rhx: 8, lhy: 9, rhy: -9, lhz: 2, rhz: 0, lfz: 9, rfz: 7, lfx: 6, rfx: 4, pt: 1, out: 0.2 }, ease: 'out' }, { at: 0.3, pose: { px: -9, pz: R.pz - 6, pitch: 4, bend: 20, faceUp: 12, lhx: 5, rhx: 4, lhy: 8, rhy: -8, lhz: -8, rhz: -10, lk: 20, rk: -20, out: 0.6 }, ease: 'in' }] }, rest: R };

interface List { frames: number; fps: number; at: (t: number) => Moment }
const of = (mv: MobMove, blur?: number) => (t: number): Moment => momentOf(M, mv, t, blur);
const more = M.more as Record<string, MobMove>;
export const LISTS: Record<string, List> = {
  idle: { frames: 26, fps: 10, at: of(M.stand) }, walk: { frames: 10, fps: 8, at: of(M.walk) }, attack: { frames: 58, fps: 30, at: of(M.attack, M.hit) }, die: { frames: 41, fps: 20, at: (t) => dyingMoment(M, Math.min(t, M.dieTime)) },
  reel: { frames: 15, fps: 30, at: of(M.reel, M.reel.blurAt) }, rise: { frames: 58, fps: 30, at: of(more.rise, more.rise.blurAt) }, retch: { frames: 67, fps: 30, at: of(more.retch, more.retch.blurAt) },
  doze: { frames: 1, fps: 1, at: of(doze) }, wake: { frames: 13, fps: 30, at: of(wake) }, fly: { frames: 25, fps: 30, at: (t) => (t < 0.3 ? momentOf(M, flung, t) : dyingMoment(M, 0.42 + (t - 0.3) * 3.2)) },
};
export const drownedMoment = (list: string, f: number): Moment => LISTS[list].at(f / LISTS[list].fps);

const HOLD: Record<string, (f: number) => number> = {
  idle: steps([0, 2]), attack: steps([0, 2], [12, 4], [20, 1], [25, 2], [34, 3]), die: steps([0, 2], [10, 2], [30, 11]), reel: steps([0, 1], [3, 3]), rise: steps([0, 3], [36, 4]), retch: steps([0, 3], [23, 1], [27, 2], [45, 4]), wake: steps([0, 2]), fly: steps([0, 2], [9, 3]),
};
export const DROWNED_CLIPS: Record<string, Clip> = Object.fromEntries(Object.entries(LISTS).map(([l, c]) => [l, {
  frames: c.frames, fps: c.fps, hold: HOLD[l], draw: () => new Body(),
  pic: (f: number, s: number) => { const p = paintDrowned(drownedMoment(l, f), s), a = Math.min(0.2, 0.1 * (p.eyes[0]?.k ?? 0)); return { w: p.w, h: p.h, x: -CANVAS.ax, y: -CANVAS.ay, d: p.d, shines: p.eyes.map((e) => ({ x: Math.round(e.p[0] - CANVAS.ax), y: Math.round(e.p[1] - CANVAS.ay), r: 1.5, color: '#ffb84c', a })) }; },
}]));
/** THREE OF THEM, for nothing: as he is; a redder, older robe; one greener, longer under. */
const turned = (to: readonly [number, number, number], how: Record<string, number>): Entry[] => LIST.pal.map((c, i) => { const k = i < 3 ? 0 : how[LIST.names[Math.floor((i - 3) / 7)]] ?? 0, l = (c[0] * 0.35 + c[1] * 0.45 + c[2] * 0.2) / 100; return [0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * (1 - k) + to[q] * l * k))).concat(c[3]) as unknown as Entry; });
export const DROWNED_LOOKS: Entry[][] = [turned([0, 0, 0], {}), turned([128, 78, 116], { robe: 0.22, cowl: 0.22, skin: 0.08 }), turned([80, 84, 128], { robe: 0.24, cowl: 0.24, stole: 0.3, skin: 0.12 })];
