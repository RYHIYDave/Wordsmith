// THE TROLLS AND THE CULT'S TWO ANEW, all of them under their names: what the bake and the pictures ask (tools/godot_bake_trolls.ts, troll_look.ts).
import type { Px } from '../engine/px';
import { TROLL_CANVAS, paintTroll } from './troll_folk';
import type { Troll } from './troll_folk';
import { trollLists } from './troll_moves';
import { KIN_CANVAS, KIN_LISTS, paintKin } from './troll_cult';
import type { Kin } from './troll_cult';

export const TROLL_ALL = ['brute', 'guard', 'chief', 'firepot', 'chanter'] as const;
/** The sides in the game's own order (baked_figure.gd EIGHT_ORDER): front, back, toward, frontL, sideL, backL, away, side; how far each is turned to his left
 *  of facing down the screen and to the right. */
export const TURN8 = [0, 90, -45, -90, -135, 180, 135, 45] as const;
/** (four: front, back, front facing left, back facing left) */
export const TURN4 = [0, 90, -90, 180] as const;
export interface SmallDrawn { px: Px; C: { w: number; h: number; ax: number; ay: number }; eyes: [number, number][]; dead: boolean; glow?: [number, number] | null }
export const isTroll = (w: string): w is Troll => w === 'brute' || w === 'guard' || w === 'chief';
export interface AnyClip { frames: number; fps: number; loop?: boolean; step: number; sharp?: readonly (readonly [number, number])[] }
export const listsOf = (who: string): Record<string, AnyClip> => (isTroll(who) ? trollLists(who) : KIN_LISTS[who as Kin]);
export const drawTurned = (who: string, list: string, f: number, turn: number): SmallDrawn => {
  if (!isTroll(who)) {
    const q = KIN_LISTS[who as Kin][list].pose(f), r = paintKin(who as Kin, turn, q);
    return { px: r.px, C: KIN_CANVAS, eyes: r.eyes, dead: q.dead > 0.5, glow: r.glow };
  }
  const c = trollLists(who as Troll)[list], fr = c.pose(f), r = paintTroll(who as Troll, fr, turn);
  return { px: r.px, C: TROLL_CANVAS[who as Troll], eyes: r.eyes, dead: fr.q.rimless === true };
};
export const drawTroll = (who: string, list: string, f: number, side: number): SmallDrawn => drawTurned(who, list, f, TURN4[side]);
