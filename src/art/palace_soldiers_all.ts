// THE PALACE'S SOLDIERS ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_palace_guards.ts, palace_guards_look.ts).
import { SOLDIERS, canvasOfSoldier, paintSoldier, restOfSoldier, sidesOfSoldier } from './palace_soldiers';
import type { SolPose, Soldier } from './palace_soldiers';
import { soldierLists, soldierPose } from './palace_soldiers_moves';
import type { CityClip } from './city_moves';
import type { Canvas } from './desert_kit';
import type { Px } from '../engine/px';

export interface SolPic { px: Px; C: Canvas; eyes: readonly (readonly [number, number])[]; fires: readonly (readonly [number, number])[]; dead: boolean }
const draw = (who: Soldier, side: number, q: SolPose): SolPic => {
  const yaw = sidesOfSoldier(who)[side];
  // (where the Hush goes on the picture: up, and behind him)
  const left = yaw === -45 || yaw === 225 || yaw === -90;
  const d = paintSoldier(who, yaw, { ...q, way: left ? [-q.way[0], q.way[1]] : q.way });
  return { px: d.px, C: canvasOfSoldier(who), eyes: d.eyes, fires: d.fires, dead: q.dead > 0.5 };
};
export { SOLDIERS };
export const restDraw = (who: Soldier, side: number): SolPic => draw(who, side, restOfSoldier(who));
export const listsOf = (who: Soldier): Record<string, CityClip<SolPose>> => soldierLists(who);
export const drawList = (who: Soldier, list: string, f: number, side: number): SolPic => draw(who, side, soldierPose(who, list, f));
