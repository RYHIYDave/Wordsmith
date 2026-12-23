// THE OPEN DUNES' MONSTERS: the poses their first pictures show (tools/desert_look.ts): each standing from its four true sides, and its
// big moment from its best one.
import type { Px } from '../engine/px';
import { DESERT_SIDES } from './desert_kit';
import type { Canvas } from './desert_kit';
import { JK_CANVAS, JK_LEAP, JK_RUN, jackal } from './desert_jackal';
import { GB_BURST, GB_CANVAS, grub } from './desert_grub';
import { AH_DRAW, RD_CANVAS, RD_CUT, archer, raider } from './desert_raider';
import { DD_CANVAS, DD_THROUGH, dustDevil } from './desert_devil';
import { GS_CANVAS, GS_TOP, sandGiant } from './desert_giant';

type Look = () => (readonly [string, Px, Canvas])[];
const sides = (C: Canvas, of: (yaw: number) => Px): Look => () => DESERT_SIDES.map((s) => [`_${s.name}`, of(s.yaw), C] as const);
const one = (C: Canvas, of: () => Px): Look => () => [['', of(), C] as const];
export const DESERT_LOOKS: Record<string, Look> = {
  jackal: sides(JK_CANVAS, (y) => jackal(y).px),
  jackal_big: one(JK_CANVAS, () => jackal(75, JK_LEAP).px),
  grub: sides(GB_CANVAS, (y) => grub(y).px),
  grub_big: one(GB_CANVAS, () => grub(80, GB_BURST).px),
  raider: sides(RD_CANVAS, (y) => raider(y).px),
  raider_big: one(RD_CANVAS, () => raider(56, RD_CUT).px),
  archer: sides(RD_CANVAS, (y) => archer(y).px),
  archer_big: one(RD_CANVAS, () => archer(80, AH_DRAW).px),
  devil: sides(DD_CANVAS, (y) => dustDevil(y).px),
  // (its far sand and its near sand apart: the hero stands between them)
  devil_big: () => {
    const d = dustDevil(75, DD_THROUGH, true, 95);
    return [['_far', d.far as Px, DD_CANVAS], ['_near', d.px, DD_CANVAS]];
  },
  giant: sides(GS_CANVAS, (y) => sandGiant(y).px),
  giant_big: one(GS_CANVAS, () => sandGiant(48, GS_TOP).px),
  // (for the horde: each as he meets them, from its four sides)
  jrun: sides(JK_CANVAS, (y) => jackal(y, JK_RUN).px),
  jleap: sides(JK_CANVAS, (y) => jackal(y, JK_LEAP).px),
  gbite: sides(GB_CANVAS, (y) => grub(y, GB_BURST).px),
  rcut: sides(RD_CANVAS, (y) => raider(y, RD_CUT).px),
  adraw: sides(RD_CANVAS, (y) => archer(y, AH_DRAW).px),
};
