// THE CITY'S SMALL ONES ANEW, all six under their names: what the bake and the pictures ask (tools/godot_bake_city.ts, tools/city_look.ts).
import { FOLK_CANVAS, REST, paintFolk } from './city_folk';
import type { Folk } from './city_folk';
import { INK_CANVAS, INK_REST, RAT_CANVAS, RAT_REST, paintInkling, paintRat } from './city_beasts';
import { folkLists, folkPose, inkClips, ratClips } from './city_moves';
import type { CityClip } from './city_moves';
import type { Canvas } from './desert_kit';
import { AT_REST } from './hushed_head';
import type { Px } from '../engine/px';
/** Their four sides, as the game numbers them (baked_figure.gd side_of): front, back, front to the left, back to the left. */
export const YAWS = [45, 135, -45, 225] as const;
export interface Drawn { px: Px; C: Canvas; eyes: readonly (readonly [number, number])[]; dead: boolean }
export const restDraw = (who: string, side: number): Drawn => {
  if (who === 'rat') { const r = paintRat(YAWS[side], RAT_REST); return { px: r.px, C: RAT_CANVAS, eyes: r.eyes, dead: false }; }
  if (who === 'inkling') { const r = paintInkling(YAWS[side], INK_REST); return { px: r.px, C: INK_CANVAS, eyes: r.eyes, dead: false }; }
  const d = paintFolk(who as Folk, YAWS[side], { ...REST[who as Folk], ...(who === 'scribe' ? {} : AT_REST) });
  return { px: d.px, C: FOLK_CANVAS, eyes: d.eyes, dead: false };
};
export const listsOf = (who: string): Record<string, CityClip<unknown>> => (who === 'rat' ? ratClips() : who === 'inkling' ? inkClips() : folkLists(who as Folk)) as Record<string, CityClip<unknown>>;
export const drawCity = (who: string, list: string, f: number, side: number): Drawn => {
  if (who === 'rat') { const q = ratClips()[list].pose(f); const r = paintRat(YAWS[side], q); return { px: r.px, C: RAT_CANVAS, eyes: r.eyes, dead: q.dead > 0.5 }; }
  if (who === 'inkling') { const q = inkClips()[list].pose(f); const r = paintInkling(YAWS[side], q); return { px: r.px, C: INK_CANVAS, eyes: r.eyes, dead: q.dead > 0.5 }; }
  const q = folkPose(who as Folk, list, f);
  // (what goes out of his mouth goes the way he looks, on the picture)
  const left = side === 2 || side === 3, away = side === 1 || side === 3;
  const way: readonly [number, number] = q.way[0] > 0.5 ? [left ? -q.way[0] : q.way[0], away ? -0.6 : 0.12] : left ? [-q.way[0], q.way[1]] : q.way;
  const d = paintFolk(who as Folk, YAWS[side], { ...q, way });
  return { px: d.px, C: FOLK_CANVAS, eyes: d.eyes, dead: q.dead > 0.5 };
};
