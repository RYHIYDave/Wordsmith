// THE PALACE'S SOLDIERS ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_palace_guards.ts, palace_guards_look.ts).
import { BODY, PLANK, SHARD, SOLDIERS, canvasOfSoldier, frameOfSoldier, heldRight, isGuard, isKnight, paintSoldier, restOfSoldier, sidesOfSoldier } from './palace_soldiers';
import type { SolPose, Soldier } from './palace_soldiers';
import { soldierLists, soldierPose } from './palace_soldiers_moves';
import type { CityClip } from './city_moves';
import { jointsOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { AT_REST } from './hushed_head';
import type { Px } from '../engine/px';

export interface SolPic { px: Px; C: Canvas; eyes: readonly (readonly [number, number])[]; fires: readonly (readonly [number, number])[]; dead: boolean }
/** WHICH FRAMES SHOW THE SHEET A BLADE SWEEPS: the frame, whose hand, over how many frames back. */
const SWEEPS: Partial<Record<string, readonly (readonly [number, 'R' | 'L', number])[]>> = {
  'mirror:attack': [[29, 'R', 1.6], [30, 'R', 1.4], [32, 'L', 1.6], [33, 'L', 1.4]], 'mirror:fan': [[26, 'R', 1.2]], 'footman:candelabrum': [[28, 'R', 1.6], [29, 'R', 1.2]],
  'knight:attack': [[34, 'R', 2.2], [35, 'R', 1.6]], 'knightless:attack': [[34, 'R', 2.2], [35, 'R', 1.6]],
};
const sweepOf = (who: Soldier, list: string, f: number): readonly (readonly [V3, V3])[] | null => {
  const s = SWEEPS[`${who}:${list}`]?.find((e) => e[0] === f);
  if (!s) return null;
  const c = soldierLists(who)[list], n = 12, long = who === 'mirror' ? SHARD.tip : isKnight(who) ? PLANK.tip : 20;
  return Array.from({ length: n + 1 }, (_, i) => { const p = heldRight(who, c.pose(f - s[2] * (1 - i / n))), J = jointsOf(frameOfSoldier(who), p); const h = J.arm[s[1]].fist, w = s[1] === 'R' ? p.tool ?? [0, 0, 1] : p.left; return [h, add(h, mul(norm(w as V3), long))] as const; });
};
void BODY;
const draw = (who: Soldier, side: number, q: SolPose, sweep: ReturnType<typeof sweepOf> = null): SolPic => {
  const yaw = sidesOfSoldier(who)[side];
  // (where the Hush goes on the picture: up, and behind him)
  const left = yaw === -45 || yaw === 225 || yaw === -90;
  const d = paintSoldier(who, yaw, { ...q, way: q.way[0] > 0.5 ? [left ? -q.way[0] : q.way[0], yaw === 135 || yaw === 225 ? -0.6 : 0.12] : left ? [-q.way[0], q.way[1]] : q.way }, canvasOfSoldier(who), sweep);
  return { px: d.px, C: canvasOfSoldier(who), eyes: d.eyes, fires: d.fires, dead: q.dead > 0.5 };
};
export { SOLDIERS };
export const restDraw = (who: Soldier, side: number): SolPic => draw(who, side, { ...restOfSoldier(who), ...(who === 'footman' || isGuard(who) ? AT_REST : {}) });
export const listsOf = (who: Soldier): Record<string, CityClip<SolPose>> => soldierLists(who);
export const drawList = (who: Soldier, list: string, f: number, side: number): SolPic => draw(who, side, soldierPose(who, list, f), sweepOf(who, list, f));
