// THE OASIS TOWN'S FOUR (and the camel raider thrown out of his saddle), EACH AS THE BAKE, THE FILM AND THE FORCE CARD ASK FOR IT.
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';
import type { Canvas, Clip } from './desert_kit';
import { IM_CANVAS, IM_CLIPS, IM_MORE, imChest, imHand, impFrame } from './town_imp';
import { LZ_CANVAS, LZ_CLIPS, LZ_MORE, lizard, lzChest, lzFeet, lzJaws } from './town_lizard';
import { GD_CANVAS, GD_CLIPS, GD_MORE, gdChest, gdFeet, gdPoint, guardFrame } from './town_guard';
import { CM_CANVAS, CM_CLIPS, CM_MORE, camelFrame, cmMan, cmFeet, cmHook } from './town_camel';
import { RR_CANVAS, RR_CLIPS, RR_MORE, riderFrame, rrChest, rrFeet, rrHook } from './town_rider';

export interface TownKind {
  C: Canvas;
  yaws: readonly [number, number, number, number];
  clips: Record<string, Clip<never>>;
  more: Record<string, Clip<never>>;
  paint: (yaw: number, pose: never) => Px;
  weapon: (pose: never) => V3;
  chest: (pose: never) => V3;
  tall: number;
  feet?: (pose: never) => { at: V3[]; down: number };
}
const SIDES = [45, 135, -45, 225] as const;
type P = never;
const any = (k: unknown): TownKind => k as TownKind;
export const TOWN: Record<string, TownKind> = {
  imp: any({ C: IM_CANVAS, yaws: SIDES, clips: IM_CLIPS, more: IM_MORE, paint: impFrame, weapon: (p: { q: P }) => imHand(p.q), chest: (p: { q: P }) => imChest(p.q), tall: 34 }),
  lizard: any({ C: LZ_CANVAS, yaws: SIDES, clips: LZ_CLIPS, more: LZ_MORE, paint: (y: number, p: P) => lizard(y, p).px, weapon: lzJaws, chest: lzChest, tall: 24, feet: (p: P) => ({ at: lzFeet(p), down: 1.28 }) }),
  guard: any({ C: GD_CANVAS, yaws: SIDES, clips: GD_CLIPS, more: GD_MORE, paint: guardFrame, weapon: gdPoint, chest: gdChest, tall: 78, feet: (p: P) => ({ at: gdFeet(p), down: 3.08 }) }),
  camel: any({ C: CM_CANVAS, yaws: SIDES, clips: CM_CLIPS, more: CM_MORE, paint: camelFrame, weapon: cmHook, chest: cmMan, tall: 178, feet: (p: P) => ({ at: cmFeet(p), down: 0 }) }),
  rider: any({ C: RR_CANVAS, yaws: SIDES, clips: RR_CLIPS, more: RR_MORE, paint: riderFrame, weapon: rrHook, chest: rrChest, tall: 68, feet: (p: P) => ({ at: rrFeet(p), down: 2.86 }) }),
};
/** A clip's pose as one of its four sides has it (0 down right, 1 up right, 2 down left, 3 up left): a few moves lie over the other flank. */
export const clipOf = (name: string, move: string): Clip<never> => { const K = TOWN[name]; const c = K.clips[move] ?? K.more[move]; if (!c) throw new Error(`${name} has no ${move}`); return c; };
export function townFrame(name: string, move: string, f: number, side: number): Px {
  const K = TOWN[name];
  return K.paint(K.yaws[side], (clipOf(name, move).pose as (f: number, side: number) => never)(f, side));
}
