// THE SALT FLAT'S THREE, EACH AS THE BAKE, THE PICTURES AND THE FORCE CARD ASK FOR IT (as art/desert_looks.ts has the dunes' six).
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';
import { DESERT_SIDES } from './desert_kit';
import type { Kind } from './desert_looks';
import { BW_CANVAS, BW_CLIPS, BW_MORE, bwChest, bwFrame, bwJaws } from './saltfolk_worm';
import type { BwPose } from './saltfolk_worm';
import { CR_CANVAS, CR_CLIPS, CR_MORE, crChest, crClaw, saltCrab } from './saltfolk_crab';
import type { CrPose } from './saltfolk_crab';
import { WC_CANVAS, WC_CLIPS, WC_MORE, wcChest, wcFrame, wcHook } from './saltfolk_cultist';
import type { WcPose } from './saltfolk_cultist';

const SIDES = DESERT_SIDES.map((s) => s.yaw) as unknown as readonly [number, number, number, number];
const kind = <P>(k: Kind<P>): Kind<never> => k as unknown as Kind<never>;
export const SALTFOLK: Record<string, Kind<never>> = {
  worm: kind<BwPose>({ C: BW_CANVAS, yaws: SIDES, clips: BW_CLIPS, more: BW_MORE, paint: (y, p) => bwFrame(y, 'strand', 0, p), weapon: bwJaws, chest: bwChest, tall: () => 57 }),
  crab: kind<CrPose>({ C: CR_CANVAS, yaws: SIDES, clips: CR_CLIPS, more: CR_MORE, paint: (y, p) => saltCrab(y, p).px, weapon: crClaw, chest: crChest, tall: () => 25 }),
  cultist: kind<WcPose>({ C: WC_CANVAS, yaws: SIDES, clips: WC_CLIPS, more: WC_MORE, paint: wcFrame, weapon: wcHook, chest: wcChest, tall: () => 68 }),
};
export function saltFrame(name: string, move: string, f: number, side: number): Px {
  const K = SALTFOLK[name] as unknown as Kind<unknown>;
  const c = K.clips[move as 'stand'] ?? K.more?.[move];
  if (!c) throw new Error(`${name} has no ${move}`);
  const q = c.pose(f);
  return name === 'worm' ? bwFrame(K.yaws[side], move, f, q as BwPose) : K.paint(K.yaws[side], q);
}
export type { V3 };
