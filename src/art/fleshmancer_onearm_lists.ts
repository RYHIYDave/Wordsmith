// EVERY LIST OF HIS FIGHT WITH ONE GREAT ARM (godot/scripts/flesh_onearm.gd ONE_ARM, off), a picture at a time, for tools/flesh_onearm_bake.ts: his own moves on one arm
// (art/fleshmancer_onearm_moves.ts), and what he has had till now, his two arms, his swimming, his heart given (art/fleshmancer_fight_moves.ts), as it moves, in the new skin and his own fire's
// light (art/fleshmancer_onearm.ts inHisLight); and where the one goes over into the other, both in one list.
import type { FaFrame, FaMore } from './fleshmancer_anew';
import { FF_MOVES, HAND_GOES, PUTS_ON, fightFrame } from './fleshmancer_fight_moves';
import type { FightMove } from './fleshmancer_fight_moves';
import { inHisLight } from './fleshmancer_onearm';
import { ONE_MOVES, REEL, TILE, momentOf, pictureOf } from './fleshmancer_onearm_moves';
import type { OneMove } from './fleshmancer_onearm_moves';
import { staffClear } from './fleshmancer_onearm_staff';

export interface Listed {
  long: number; loop: boolean; on: number;
  /** So many a second, where they come evenly (the old rules ask for them so); 1: at `times`. */
  fps: number; times: readonly number[];
  /** Seen from this side only. */
  only?: 'toward';
  /** What of him is his great arm, or his two: apart from him, so that who stands between them is before the one and behind the other. */
  arm: RegExp | null;
  root: (t: number) => readonly [number, number, number];
  frame: (i: number, side: string) => { fr: FaFrame; o: FaMore };
  /** The great hand's knuckles over the floor, how high (tiles), and how much it stands. */
  hand: ((t: number) => readonly number[]) | null;
}
const ONE = /^(great|ghand|grib|stitch)/, TWO = /^(two|ulna|hoop|stitch|tw\d|yoke|stump|sk-?1?(cran|eye|crack|seam|nape|hollow|hinge|brow|cheek|face|tooth|throat|jaw|lt))/, still = (): readonly [number, number, number] => [0, 0, 0];
const mine = (m: OneMove): Listed => ({
  long: m.long, loop: !!m.loop, on: m.on ?? 0, fps: 1, times: m.times, arm: m.second ? TWO : ONE, root: m.root,
  frame: (i, side) => pictureOf(m, i, side, staffClear(m, side)),
  hand: (t) => { const a = momentOf(m, t).arm; return [...[0, 1, 2].map((k) => +((a.w[k] + 26 * a.d[k]) / TILE).toFixed(4)), +(a.stands ?? 1).toFixed(2)]; },
});
const old = (l: string, from = 0): Listed => {
  const m = FF_MOVES[l], i0 = Math.round(from * m.fps);
  return { long: m.long - from, loop: !!m.loop, on: 0, fps: m.fps, times: Array.from({ length: m.n - i0 }, (_, i) => i / m.fps), arm: m.two ? TWO : null, root: still, frame: (i) => { const { fr, o } = fightFrame(m, i0 + i); return { fr, o: inHisLight(fr, o) }; }, hand: null };
};
/** One of his moves on one arm at so many pictures a second, as the old rules count them. */
const even = (m: OneMove, fps: number, till: number): OneMove => ({ ...m, times: Array.from({ length: Math.ceil(till * fps - 1e-6) }, (_, i) => i / fps) });
/** The one, and after it the other. */
const then = (a: Listed, b: Listed, more: Partial<Listed>): Listed => ({ ...b, long: a.times.length / b.fps + b.long, fps: b.fps, times: Array.from({ length: a.times.length + b.times.length }, (_, i) => i / b.fps), frame: (i, side) => (i < a.times.length ? a.frame(i, side) : b.frame(i - a.times.length, side)), ...more });
/** HE FOLLOWS HIS HEART DOWN: the floor opens under him where he stands (the last pictures of `gives`, shown when it has risen: flesh_onearm_rules.gd). */
const LAST_ = FF_MOVES.gives, GOES_DOWN = 0.75, ease = (k: number): number => { const v = Math.min(1, Math.max(0, k)); return v * v * (3 - 2 * v); };
const down_: FightMove = { ...LAST_, long: GOES_DOWN, n: 11, back: false, two: undefined, pit: (t) => ({ r: 21 * ease(t / 0.16), seed: 5, lit: 1 }), pose: (t) => { const p = LAST_.pose(LAST_.long - 0.01), k = Math.max(0, (t - 0.12) / 0.6); return { ...p, pz: p.pz + 7 * Math.sin(Math.PI * Math.min(1, t / 0.2)) - 170 * k ** 2, bend: p.bend + 26 * ease(k * 1.6), heat: 1.6, jaw: 0.8 }; } };
const down = (): Listed => ({ ...old('gives'), long: down_.long, times: Array.from({ length: down_.n }, (_, i) => i / down_.fps), frame: (i) => { const { fr, o } = fightFrame(down_, i); return { fr, o: inHisLight(fr, o) }; } });
const cut = (a: Listed, till: number): Listed => ({ ...a, long: till, times: a.times.filter((t) => t < till - 1e-6) });
const BOTH = new RegExp(`${ONE.source}|${TWO.source}`), M = ONE_MOVES;
export const LISTED: Readonly<Record<string, Listed>> = {
  ...Object.fromEntries(['idle', 'walk', 'swing', 'throw', 'off', 'halt', 'turnL', 'turnR', 'rib', 'call', 'takes', 'reel', 'sink', 'burst', 'onback', 'idle1', 'walk1', 'turn1L', 'turn1R', 'leap', 'falls1'].map((l) => [l, mine(M[l])])),
  // (struck out of his stand he falls as he does struck out of his drinking: only how he comes to it is his own: flesh_onearm_rules.gd)
  reelS: { ...mine(M.reelS), times: M.reelS.times.filter((t) => t < REEL.down - 0.05) },
  puts: then(mine(even(M.puts, 14, PUTS_ON)), old('puts', PUTS_ON), { only: 'toward', arm: BOTH }),
  ...Object.fromEntries(['idle2', 'walk2', 'slapL', 'slapR', 'falls', 'calls'].map((l) => [l, old(l)])),
  // (his left hand shaken off; and that side drops)
  shakes: then(cut(old('shakes'), HAND_GOES), { ...mine(even(M.drops, 14, M.drops.long)), fps: 14 }, { arm: TWO, hand: null }),
  gives: then(old('gives'), down(), { only: 'toward', arm: TWO }),
  gives1: then(then(mine(even(M.gives1, 14, 0.62)), old('gives', 0.643), {}), down(), { only: 'toward', arm: TWO }),
  ...Object.fromEntries(['swims', 'stuck', 'doubled', 'bids'].map((l) => [l, old(l)])),
};
