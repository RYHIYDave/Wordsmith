// THE OPEN DUNES' SIX, EACH AS THE BAKE, THE FILM AND THE FORCE CARD ASK FOR IT: its canvas, its four true sides, its moves, its painter,
// and the points of it that are measured (its weapon, its chest, its feet), all in its own lengths about the floor point under it.
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';
import { DESERT_SIDES } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { JK_CANVAS, JK_CLIPS, JK_MORE, jackal, jkChest, jkJaws, jkPaws } from './desert_jackal';
import type { JkPose } from './desert_jackal';
import { GB_CANVAS, GB_CLIPS, gbChest, gbJaws, grub } from './desert_grub';
import type { GbPose } from './desert_grub';
import { DD_CANVAS, DD_CLIPS, ddFront, ddHeart, dustDevil } from './desert_devil';
import type { DdPose } from './desert_devil';
import { AH_CLIPS, AH_MORE, RD_CANVAS, RD_CLIPS, RD_MORE, ahChest, ahFeet, ahNock, ahSkull, archer, raider, rdChest, rdFeet, rdPoint, rdSkull } from './desert_raider';
import type { AhPose, RdPose } from './desert_raider';
import { GS_CANVAS, GS_CLIPS, gsChest, gsFeet, gsHead, gsJoints, gsSkull, sandGiant } from './desert_giant';
import type { GsPose } from './desert_giant';

import { PINKISH, SANDY, smearOf } from './desert_show';

export type Move = 'stand' | 'walk' | 'attack' | 'hurt' | 'die';
export interface Kind<P> {
  C: Canvas;
  /** The four ways it is painted: down right, up right, down left, up left. */
  yaws: readonly [number, number, number, number];
  clips: Record<Move, Clip<P>>;
  /** Moves only it has. */
  more?: Record<string, Clip<P>>;
  paint: (yaw: number, pose: P) => Px;
  /** What it strikes with, and the middle of its chest. */
  weapon: (pose: P) => V3;
  chest: (pose: P) => V3;
  /** How tall it stands to the top of its skull, on the picture. */
  tall: (pose: P) => number;
  /** Its feet as they are drawn, and how high each is when it is on the floor. */
  feet?: (pose: P) => { at: V3[]; down: number };
}
const SIDES = DESERT_SIDES.map((s) => s.yaw) as unknown as readonly [number, number, number, number];
const kind = <P>(k: Kind<P>): Kind<never> => k as unknown as Kind<never>;
export const DESERT: Record<string, Kind<never>> = {
  // (from behind, a few degrees more side-on: seen dead along its back from above, it looked to be climbing)
  jackal: kind<JkPose>({ C: JK_CANVAS, yaws: [52, 114, -52, 246], clips: JK_CLIPS, more: JK_MORE, paint: (y, p) => jackal(y, p).px, weapon: jkJaws, chest: jkChest, tall: () => 34, feet: (p) => ({ at: jkPaws(p), down: 1.1 }) }),
  grub: kind<GbPose>({ C: GB_CANVAS, yaws: SIDES, clips: GB_CLIPS, paint: (y, p) => grub(y, p).px, weapon: gbJaws, chest: gbChest, tall: () => 28 }),
  devil: kind<DdPose>({ C: DD_CANVAS, yaws: SIDES, clips: DD_CLIPS, paint: (y, p) => dustDevil(y, p).px, weapon: ddFront, chest: ddHeart, tall: (p) => p.high }),
  raider: kind<RdPose>({ C: RD_CANVAS, yaws: SIDES, clips: RD_CLIPS, more: RD_MORE, paint: (y, p) => raider(y, p).px, weapon: rdPoint, chest: rdChest, tall: rdSkull, feet: (p) => ({ at: rdFeet(p), down: 2.6 }) }),
  // (from behind, a few degrees round, so that the bow's bend shows past him)
  archer: kind<AhPose>({ C: RD_CANVAS, yaws: [45, 106, -45, 254], clips: AH_CLIPS, more: AH_MORE, paint: (y, p) => archer(y, p).px, weapon: ahNock, chest: ahChest, tall: ahSkull, feet: (p) => ({ at: ahFeet(p), down: 2.6 }) }),
  giant: kind<GsPose>({ C: GS_CANVAS, yaws: SIDES, clips: GS_CLIPS, paint: (y, p) => sandGiant(y, p).px, weapon: gsHead, chest: gsChest, tall: gsSkull, feet: (p) => ({ at: gsFeet(p), down: 9 }) }),
};

/** ONE FRAME OF ONE OF THEM as it is seen: its body, and the path of its blow behind it. */
export function desertFrame(name: string, move: string, f: number, side: number, bare = false): Px {
  const K = DESERT[name] as unknown as Kind<unknown>;
  const c = K.clips[move as Move] ?? K.more?.[move];
  if (!c) throw new Error(`${name} has no ${move}`);
  const px = K.paint(K.yaws[side], c.pose(f));
  if (bare || move !== 'attack') return px;
  const yaw = K.yaws[side];
  if (name === 'giant') smearOf(px, K.C, yaw, DESERT.giant.clips.attack as unknown as Clip<GsPose>, f, 2, (p) => { const a = gsHead(p); const h = gsJoints(p).arm.R.fist; return [[a[0] + (a[0] - h[0]) * 0.12, a[1] + (a[1] - h[1]) * 0.12, a[2] + (a[2] - h[2]) * 0.12], [h[0] + (a[0] - h[0]) * 0.4, h[1] + (a[1] - h[1]) * 0.4, h[2] + (a[2] - h[2]) * 0.4]]; }, SANDY);
  if (name === 'jackal') smearOf(px, K.C, yaw, DESERT.jackal.clips.attack as unknown as Clip<JkPose>, f, 2, (p) => { const a = jkJaws(p); return [[a[0], a[1], a[2] + 5], [a[0], a[1], a[2] - 6]]; }, PINKISH);
  return px;
}
/** The devil with whoever it runs through: its far sand and its near sand apart, him to be laid between them. */
export function devilApart(f: number, side: number): { far: Px; near: Px } {
  const K = DESERT.devil as unknown as Kind<DdPose>;
  const d = dustDevil(K.yaws[side], K.clips.attack.pose(f), true);
  return { far: d.far as Px, near: d.px };
}
