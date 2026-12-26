// THE GUNSLINGER'S LISTS for the game: which picture of which move stands where, how fast, and in which picture its blow lands. December's, picture for picture: the bake
// (tools/heroes6_spellslinger_bake.ts), its checks and its pages all read them here.
import { FR } from './spellslinger';
import type { Moment } from './spellslinger';
import { CROSSES, REST_LONG, RL2, RUN_LONG, TK3, WALK_CARRY, WALK_ROUND, crossedAt, homeAt, reload2At, reloadRunAt, restAt, runAt, shotsAt, walkAt } from './spellslinger_moves';
import { FALL_SECS, FAN, STOPS, fanAt, hitAt, hitBackAt, rollHere, sitAt, whirlAt, whirlInAt, whirlOutAt } from './spellslinger_more';
import { RUN_CARRY } from '../../dev/brawler_moves';

/** A tile of the floor, in his own lengths. */
export const TILE = 39.19;
/** How long after a shot the next one is drawn, seconds, as his first wands shoot: the hand that shot is on its way down by then. */
const GAP = TK3.draw + 0.5;
/** Out of his shooting stance into the one he stands in: so many pictures. */
const HOME = 8;
/** How much quicker than drawn the reload is played, so that it is over with the rules' second and a half, the sixth shot's kick before it. */
export const QUICK = 1.25;
export interface List { name: string; at: (i: number) => Moment; n: number; fps: number; loop?: boolean; pack: string; hit?: number; hand: 'l' | 'r' | 'both'; stride?: number; /** one set of pictures for all his sides: he turns right round */ once?: boolean }
const shot = (s1: 1 | -1, after: boolean) => (i: number): Moment => (i < 30 ? (after ? { ...shotsAt(i * FR + GAP, -s1 as 1 | -1, s1, GAP) } : shotsAt(i * FR, s1, 0, 0)) : homeAt((i - 29) / HOME));
/** His lists, in the order of the keys. DECEMBER'S, picture for picture: stand, glide, run, reload; tap1 is his first shot; tap2 and tap3 the same shot by the right and the left hand, drawn while the other comes down. */
export const LISTS: List[] = [
  { name: 'stand', at: (i) => restAt(i * FR), n: Math.round(REST_LONG / FR), fps: 30, loop: true, pack: 'stand', hand: 'r' },
  { name: 'glide', at: (i) => walkAt(i * FR), n: 30, fps: 30, loop: true, pack: 'glide', hand: 'r', stride: (WALK_CARRY * WALK_ROUND) / TILE },
  { name: 'run', at: (i) => runAt(i * FR), n: 14, fps: 30, loop: true, pack: 'run', hand: 'r', stride: (RUN_CARRY * RUN_LONG) / TILE },
  { name: 'tap1', at: shot(1, false), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'l' },
  { name: 'tap2', at: shot(-1, true), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'r' },
  { name: 'tap3', at: shot(1, true), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'l' },
  { name: 'reload', at: (i) => (i < 58 ? reload2At(i * FR) : homeAt((i - 57) / HOME)), n: 58 + HOME, fps: 30, pack: 'reload', hit: 45, hand: 'both' },
  // (the Fan: over the wand; then a beat a shot, three pictures each, begun as the hand strikes; then the hand let fall, and home)
  { name: 'hold', at: (i) => fanAt((i / 7) * (FAN.brace + 0.45 * FAN.each)), n: 8, fps: 30, pack: 'hold', hand: 'r' },
  { name: 'hold_on', at: (i) => fanAt(FAN.brace + (Math.floor(i / 3) + 0.45 + (i % 3) / 3) * FAN.each, 99), n: 18, fps: 30, loop: true, pack: 'hold', hand: 'r' },
  { name: 'hold_end', at: (i) => (i < 12 ? fanAt(FAN.brace + 6 * FAN.each + (i / 11) * FAN.after) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'hold', hand: 'r' },
  { name: 'roll', at: (i) => rollHere(i < 10 ? 0.03 + (i / 9) * 0.5 : 0.9 + (i - 9) * 0.07), n: 13, fps: 30, pack: 'roll', hand: 'r' },
  { name: 'struck_f', at: (i) => (i < 12 ? hitAt((i + 1) * FR) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'struck', hand: 'r' },
  { name: 'struck_b', at: (i) => (i < 12 ? hitBackAt((i + 1) * FR) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'struck', hand: 'r' },
  { name: 'big_in', at: whirlInAt, n: 10, fps: 30, pack: 'big', hand: 'both' },
  { name: 'big_on', at: whirlAt, n: 24, fps: 60, loop: true, pack: 'dance', hand: 'both', once: true },
  { name: 'big_end', at: (i) => (i < STOPS ? whirlOutAt(i) : homeAt((i - STOPS + 1) / HOME)), n: STOPS + HOME, fps: 30, pack: 'big', hand: 'both' },
  { name: 'fall', at: (i) => sitAt(i / 24), n: Math.round(FALL_SECS * 24) + 1, fps: 24, pack: 'fall', hand: 'r' },
  { name: 'stand2', at: crossedAt, n: 78 + 2 * CROSSES, fps: 30, pack: 'stand2', hand: 'r' },
  { name: 'reload_run', at: (i) => reloadRunAt(i * FR, QUICK), n: Math.ceil(RL2.settle / FR), fps: 30, pack: 'reload_run', hit: 45, hand: 'both' },
];
