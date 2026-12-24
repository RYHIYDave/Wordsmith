// THE STOKER PAINTED ANEW IN HIS ARRIVAL (art/side_arrivals_acts.ts: the same keys, the same beats, the same turn; godot/scripts/boss_cines/stoker.gd). His
// coals go in off the shovel; the burst behind him lights his one side; he comes round with his own doors open.
import { Px } from '../engine/px';
import { hash } from './kit';
import { ROUND_AT, STOKER_KEYS, STOKE, along, litBy, mirrored, stokerTurn } from './side_arrivals_acts';
import type { Shot } from './side_arrivals_acts';
import { paintAny } from './stoker_anew_fall';
import { SA_MOVES, moveFrame, standNow } from './stoker_anew_moves';
import type { SaMove } from './stoker_anew_moves';
import { numbersFn } from './stoker_moves';
import { ST_REST } from './stoker';
import { turnedStage } from './warrior_up';

const R = ST_REST as unknown as Record<string, number>;
export const ACT: SaMove = {
  ...SA_MOVES.idle, long: STOKE.long, fps: 30, n: Math.round(STOKE.long * 30) + 1, loop: false, num: numbersFn({ long: STOKE.long, keys: [...STOKER_KEYS.slice(0, -2), [3.3, standNow(0)], [STOKE.long, standNow(0)]] }),
  feet: (t) => { const up = (f: 'L' | 'R'): number => ROUND_AT.reduce((a, [t0, t1, g]) => a + (g === f && t > t0 && t < t1 ? 5 * Math.sin((Math.PI * (t - t0)) / (t1 - t0)) : 0), 0); return { lfz: (R.lfz ?? 0) + up('L'), rfz: (R.rfz ?? 0) + up('R') } as never; },
  say: (t) => { const d = along([[1.42, 0], [1.62, 1], [2.95, 1], [3.2, 0]], t); return { heat: along([[0, 0.3], [0.9, 0.12], [STOKE.burst, 0.18], [1.4, 1.25], [2.9, 1.25], [3.6, 0.5]], t), doorL: d, doorR: d, load: t < 0.5 ? 1 : t < 0.6 ? 0.5 : 0, hot: 0.12, left: t < 1.3 ? 2 : 0.3, smoke: 0.7, burst: t >= 1.5 && t < 2.1 ? { k: 1.2, since: t - 1.5 } : t >= 2.9 && t < 3.4 ? { k: 0.8, since: t - 2.9 } : null }; },
};
const shotAt = (t: number, turn: number): Shot => {
  const fr = moveFrame(ACT, t);
  if (fr.x.left === 2 && fr.x.spade) fr.x.gripL = fr.x.spade.way;
  const p = paintAny(fr, 'front', (st) => turnedStage(st, turn));
  return { px: p.px, ax: p.ax, ay: p.ay };
};
/** He, `t` into it, seen as the furnace stands (`mirror`: in the left far wall). */
export function stokerAnewShot(t: number, mirror: boolean): Shot {
  const a = stokerTurn(t), s = shotAt(t, mirror ? mirrored(a) : a), k = along([[STOKE.burst, 0], [1.38, 1], [2.5, 0.85], [3.3, 0]], t);
  if (k > 0) litBy(s.px, mirror ? -1 : 1, k * 0.8);
  return s;
}
/** His outline on the wall beside him (as side_arrivals_acts.ts stokerShade). */
export function stokerAnewShade(t: number, mirror: boolean, k: number): Shot {
  const s = shotAt(t, along([[1.3, 20], [2.5, -70]], t)), W = Math.ceil(s.px.w * k), H = Math.ceil(s.px.h * k + W / 2), out = new Px(W, H), ax = Math.round(s.ax * k), ay = Math.round(s.ay * k + W / 4);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const up = ay - y + (mirror ? (x - ax) / 2 : -(x - ax) / 2), X = Math.floor(s.ax + (x - ax) / k + (hash(0, Math.floor(up / 5), 4) - 0.5) * 1.6), Y = Math.floor(s.ay - up / k);
    // (his smoke throws none)
    if (X >= 0 && Y >= 0 && X < s.px.w && Y < s.px.h && s.px.d[(Y * s.px.w + X) * 4 + 3] === 255) out.set(x, y, '#120810');
  }
  return { px: out, ax, ay };
}
