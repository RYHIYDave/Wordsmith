// THE CITY'S SECOND HALF ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_city_two.ts, city_two_look.ts).
import { TREST, TWOS, TWO_CANVAS, paintTwo } from './city_two';
import type { Path, Two, TwoPose } from './city_two';
import { HOUND_CANVAS, paintHoundPicked } from './hound_picked';
import type { HoundMoment } from './hound_picked';
import { houndPickedLists } from './hound_picked_art';
import { twoLists, twoPath, twoPose } from './city_two_moves';
import type { CityClip } from './city_moves';
import { YAWS } from './city_small';
import type { Drawn } from './city_small';
import { AT_REST } from './hushed_head';
import { ORDERLY_CLIPS, orderlyFrame } from './orderly_picked';
import { WARDEN_CLIPS, wardenFrame } from './bookwarden_picked';
import { onCityCanvas } from './city_picked';
export { YAWS };
/** THOSE PAINTED AS THEY WERE PICKED (orderly_picked.ts, bookwarden_picked.ts), on a canvas of the set's size. */
const PICKED = { orderly: { clips: ORDERLY_CLIPS, frame: orderlyFrame }, keeper: { clips: WARDEN_CLIPS, frame: wardenFrame } } as const;
export const isPicked = (who: string): who is keyof typeof PICKED => who in PICKED;
const picked = (who: keyof typeof PICKED, list: string, f: number, side: number): TwoDrawnOne => {
  const C = TWO_CANVAS, p = PICKED[who].frame(list, f, side), c = PICKED[who].clips[list];
  return { px: onCityCanvas(p, C.w, C.h, C.ax, C.ay), C, eyes: (p.eyes ?? []).map(([x, y]) => [x + C.ax, y + C.ay]), dead: c.of === 'dying' && c.at(f) > 1.5, lamp: null };
};
export const TWO_ALL = ['hound', ...TWOS] as const;
export interface TwoDrawnOne extends Drawn { lamp: readonly [number, number] | null }
const draw = (who: Two, side: number, q: TwoPose, trail: Path = []): TwoDrawnOne => {
  // (what goes out of his mouth goes the way he looks, on the picture)
  const left = side === 2 || side === 3;
  const d = paintTwo(who, YAWS[side], { ...q, way: (who === 'watchman' || who === 'sergeant') && q.way[0] > 0.5 ? [left ? -q.way[0] : q.way[0], side === 1 || side === 3 ? -0.6 : 0.12] : left ? [-q.way[0], q.way[1]] : q.way }, TWO_CANVAS, trail);
  return { px: d.px, C: TWO_CANVAS, eyes: d.eyes, dead: q.dead > 0.5, lamp: d.lamp };
};
export const restTwo = (who: string, side: number): TwoDrawnOne => {
  if (who === 'hound') { const r = paintHoundPicked(houndPickedLists.idle.pose(0), side); return { px: r.px, C: HOUND_CANVAS, eyes: r.eyes, dead: false, lamp: null }; }
  return draw(who as Two, side, { ...TREST[who as Two], ...(who === 'watchman' || who === 'sergeant' ? AT_REST : {}) });
};
export const listsOfTwo = (who: string): Record<string, CityClip<unknown>> => (who === 'hound' ? houndPickedLists : isPicked(who) ? PICKED[who].clips : twoLists(who as Two)) as Record<string, CityClip<unknown>>;
export const drawTwo = (who: string, list: string, f: number, side: number): TwoDrawnOne => {
  if (who === 'hound') { const q: HoundMoment = houndPickedLists[list].pose(f), r = paintHoundPicked(q, side); return { px: r.px, C: HOUND_CANVAS, eyes: r.eyes, dead: !q.P.alive, lamp: null }; }
  if (isPicked(who)) return picked(who, list, f, side);
  return draw(who as Two, side, twoPose(who as Two, list, f), twoPath(who as Two, list, f));
};
