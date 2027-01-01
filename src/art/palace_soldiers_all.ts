// THE PALACE'S SOLDIERS ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_palace_guards.ts, palace_guards_look.ts).
import { BODY_ONLY } from './body_only';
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
import { XBOW_CLIPS, xbowFrame } from './xbow_picked';
import { onCityCanvas } from './city_picked';

export interface SolPic { px: Px; C: Canvas; eyes: readonly (readonly [number, number])[]; fires: readonly (readonly [number, number])[]; dead: boolean }
/** WHICH FRAMES SHOW THE SHEET A BLADE SWEEPS: the frame, whose hand, over how many frames back. */
const MOWN = [[32, 'R', 1], [33, 'R', 1.8], [34, 'R', 2.1], [35, 'R', 2.4], [36, 'R', 2.6], [37, 'R', 2.5], [38, 'R', 2.2]] as const;
const SWEEPS: Partial<Record<string, readonly (readonly [number, 'R' | 'L', number])[]>> = {
  'mirror:attack': [[29, 'R', 1.6], [30, 'R', 1.4], [32, 'L', 1.6], [33, 'L', 1.4]], 'mirror:fan': [[26, 'R', 1.2]], 'footman:candelabrum': [[28, 'R', 1.6], [29, 'R', 1.2]],
  'knight:attack': [[34, 'R', 2.2], [35, 'R', 1.6]], 'knightless:attack': [[34, 'R', 2.2], [35, 'R', 1.6]],
  'knight:sweep': MOWN, 'knightless:sweep': MOWN,
};
const sweepOf = (who: Soldier, list: string, f: number): readonly (readonly [V3, V3])[] | null => {
  const s = SWEEPS[`${who}:${list}`]?.find((e) => e[0] === f);
  if (!s || BODY_ONLY.on) return null;
  const c = soldierLists(who)[list], n = list === 'sweep' ? 20 : 12, long = who === 'mirror' ? SHARD.tip : isKnight(who) ? PLANK.tip : 20;
  return Array.from({ length: n + 1 }, (_, i) => { const p = heldRight(who, c.pose(f - s[2] * (1 - i / n))), J = jointsOf(frameOfSoldier(who), p); const h = J.arm[s[1]].fist, w = s[1] === 'R' ? p.tool ?? [0, 0, 1] : p.left; return [h, add(h, mul(norm(w as V3), long))] as const; });
};
void BODY;
const draw = (who: Soldier, side: number, q: SolPose, sweep: ReturnType<typeof sweepOf> = null): SolPic => {
  const yaw = sidesOfSoldier(who)[side];
  // (where the Hush goes on the picture: up, and behind him)
  const left = yaw === -45 || yaw === 225 || yaw === -90;
  const d = paintSoldier(who, yaw, { ...q, way: q.way[0] > 0.5 ? [left ? -q.way[0] : q.way[0], yaw === 135 || yaw === 225 ? -0.6 : 0.12] : left ? [-q.way[0], q.way[1]] : q.way }, canvasOfSoldier(who), sweep, sweep?.length === 21);
  return { px: d.px, C: canvasOfSoldier(who), eyes: d.eyes, fires: d.fires, dead: q.dead > 0.5 };
};
export { SOLDIERS };
/** THE CROSSBOWMAN AS HE WAS PICKED (xbow_picked.ts), on a canvas of the set's size; his sides in the set's order are the same four. */
export const isPickedSoldier = (who: string): boolean => who === 'bowman';
const pickedBow = (list: string, f: number, side: number): SolPic => {
  const C = canvasOfSoldier('bowman'), p = xbowFrame(list, f, side), c = XBOW_CLIPS[list];
  return { px: onCityCanvas(p, C.w, C.h, C.ax, C.ay), C, eyes: (p.eyes ?? []).map(([x, y]) => [x + C.ax, y + C.ay] as const), fires: [], dead: c.of === 'dying' && c.at(f) > 1.0 };
};
export const restDraw = (who: Soldier, side: number): SolPic => draw(who, side, { ...restOfSoldier(who), ...(who === 'footman' || isGuard(who) ? AT_REST : {}) });
export const listsOf = (who: Soldier): Record<string, CityClip<SolPose>> => (isPickedSoldier(who) ? (XBOW_CLIPS as unknown as Record<string, CityClip<SolPose>>) : soldierLists(who));
export const drawList = (who: Soldier, list: string, f: number, side: number): SolPic => isPickedSoldier(who) ? pickedBow(list, f, side) : draw(who, side, soldierPose(who, list, f), sweepOf(who, list, f));
