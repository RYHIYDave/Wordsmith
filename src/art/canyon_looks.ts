// THE SLOT CANYON'S OWN FOUR, EACH AS THE BAKE, THE PICTURES AND THE FORCE CARD ASK FOR IT (as art/desert_looks.ts has the dunes' six): the
// brown bat and the sandstone golem and the sand snake. The dust vulture is the game's own pictures in dust (tools/godot_bake_desert.ts).
import type { Px } from '../engine/px';
import { DESERT_SIDES } from './desert_kit';
import type { Kind } from './desert_looks';
import { SN_CANVAS, SN_CLIPS, snChest, snJaws, snake } from './canyon_snake';
import type { SnPose } from './canyon_snake';
import { CB_CANVAS, CB_CLIPS, brownBat, cbChest, cbMouth } from './canyon_bat';
import type { BtPose } from './bat2_sculpt';
import { CG_CANVAS, CG_CLIPS, CG_MORE, canyonGolem, cgChest, cgFeet, cgFist, cgSkull } from './canyon_golem';
import type { CgPose } from './canyon_golem';
import { SANDY, smearOf } from './desert_show';
import type { Clip } from './desert_kit';

const SIDES = DESERT_SIDES.map((s) => s.yaw) as unknown as readonly [number, number, number, number];
const kind = <P>(k: Kind<P>): Kind<never> => k as unknown as Kind<never>;
export const CANYON: Record<string, Kind<never>> = {
  bat: kind<BtPose>({ C: CB_CANVAS, yaws: SIDES, clips: CB_CLIPS, paint: brownBat, weapon: cbMouth, chest: cbChest, tall: () => 34 }),
  snake: kind<SnPose>({ C: SN_CANVAS, yaws: SIDES, clips: SN_CLIPS, paint: (y, p) => snake(y, p).px, weapon: snJaws, chest: snChest, tall: () => 40 }),
  golem: kind<CgPose>({ C: CG_CANVAS, yaws: SIDES, clips: CG_CLIPS, more: { peel: CG_MORE.peel }, paint: (y, p) => canyonGolem(y, p).px, weapon: cgFist, chest: cgChest, tall: cgSkull, feet: (p) => ({ at: cgFeet(p), down: 7 }) }),
};
export function canyonFrame(name: string, move: string, f: number, side: number, bare = false): Px {
  const K = CANYON[name] as unknown as Kind<unknown>;
  const c = K.clips[move as 'stand'] ?? K.more?.[move];
  if (!c) throw new Error(`${name} has no ${move}`);
  const px = K.paint(K.yaws[side], c.pose(f));
  if (bare || move !== 'attack') return px;
  if (name === 'golem') for (const m of [1, -1]) smearOf(px, K.C, K.yaws[side], CANYON.golem.clips.attack as unknown as Clip<CgPose>, f, 2, (p) => { const a = cgFist(p); return [[a[0], a[1] * m, a[2] + 13], [a[0], a[1] * m, a[2] - 13]]; }, SANDY);
  return px;
}
