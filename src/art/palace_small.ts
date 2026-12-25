// THE PALACE'S SMALL ONES ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_palace.ts, tools/palace_look.ts).
import { BUILDS, ROYAL_CANVAS, canvasOf, isRoyal, paintPalace, restOf } from './palace_folk';
import type { PalPose, Palace } from './palace_folk';
import { ghostOf, shadowOf } from './palace_shadow';
import { SWAN_CANVAS, SWAN_REST, paintSwan } from './palace_swan';
import type { SwanPose, SwanWho } from './palace_swan';
import { palaceLists, palacePose, swanClips } from './palace_moves';
import type { CityClip } from './city_moves';
import { YAWS } from './city_small';
import type { Drawn } from './city_small';
import type { Canvas } from './desert_kit';
import { D } from './desert_kit';
import { AT_REST } from './hushed_head';

export { YAWS };
export const PALACE_ALL = ['swan', 'swant', 'groom', 'gardener', 'lady', 'guest', 'armed', 'mask', 'princess', 'prince', 'queen', 'king'] as const;
export const isSwan = (w: string): w is SwanWho => w === 'swan' || w === 'swant';
/** Where a point of the floor `f` before it (`l` to its left) is on its picture. */
const floorAt = (C: Canvas, yaw: number, size: number, f: number, l: number): readonly [number, number] => {
  const a = yaw * D, x = Math.cos(a) * f - Math.sin(a) * l, y = Math.sin(a) * f + Math.cos(a) * l;
  // (its forward at yaw 0 is down and right on the floor's own grid; cult_light.ts R and U)
  const wx = (x + y) * Math.SQRT1_2, wy = (-x + y) * Math.SQRT1_2, k = size / 0.8660254;
  return [C.ax + (wx + wy) * Math.SQRT1_2 * k, C.ay - (-wx + wy) * Math.SQRT1_2 * 0.5 * k];
};
const draw = (who: Palace, side: number, q: PalPose): Drawn => {
  const seed = who.length * 13 + who.charCodeAt(1);
  if (!isRoyal(who)) {
    const left = side === 2 || side === 3, away = side === 1 || side === 3;
    const way: readonly [number, number] = q.way[0] > 0.5 ? [left ? -q.way[0] : q.way[0], away ? -0.6 : 0.12] : left ? [-q.way[0], q.way[1]] : q.way;
    const C = canvasOf(who);
    const d = paintPalace(who, YAWS[side], { ...q, way }, C);
    const dead = q.dead > 0.5;
    return { px: who === 'mask' ? ghostOf(d, q, C, seed) : d.px, C, eyes: d.eyes, dead };
  }
  const d = paintPalace(who, YAWS[side], q, ROYAL_CANVAS);
  const base = floorAt(ROYAL_CANVAS, YAWS[side], BUILDS[who].size, q.hip[0] + q.by[0], q.hip[1] + q.by[1]);
  const s = shadowOf(who, d, q, ROYAL_CANVAS, base, side === 0 || side === 2, seed);
  return { px: s.px, C: ROYAL_CANVAS, eyes: s.eyes, dead: q.dead > 0.5 };
};
export const restPalace = (who: string, side: number): Drawn => {
  if (isSwan(who)) { const r = paintSwan(who, YAWS[side], SWAN_REST); return { px: r.px, C: SWAN_CANVAS, eyes: r.eyes, dead: false }; }
  return draw(who as Palace, side, { ...restOf(who as Palace), ...(who === 'groom' || who === 'gardener' || who === 'lady' ? AT_REST : {}) });
};
export const listsOfPalace = (who: string): Record<string, CityClip<unknown>> => (isSwan(who) ? swanClips() : palaceLists(who as Palace)) as Record<string, CityClip<unknown>>;
export const drawPalace = (who: string, list: string, f: number, side: number): Drawn => {
  if (isSwan(who)) { const q: SwanPose = swanClips()[list].pose(f); const r = paintSwan(who, YAWS[side], q); return { px: r.px, C: SWAN_CANVAS, eyes: r.eyes, dead: q.dead > 0.5 }; }
  return draw(who as Palace, side, palacePose(who as Palace, list, f));
};
