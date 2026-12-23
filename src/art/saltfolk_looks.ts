// THE SALT FLAT'S THREE, every pose they are shown in (step one: stills). tools/saltfolk_look.ts paints them.
import type { Px } from '../engine/px';
import { BW_CANVAS, BW_LEAP, BW_REAR, BW_STRANDED, BW_SWIM, babyWorm } from './saltfolk_worm';
import { CR_CANVAS, CR_DOWN, CR_NAKED, CR_SHUT, CR_STAND, CR_TOP, saltCrab } from './saltfolk_crab';
import { WC_BEAT, WC_CANVAS, WC_OPEN, WC_SALT, WC_STAND, saltCultist } from './saltfolk_cultist';
import type { Canvas } from './desert_kit';

type Paint = (yaw: number) => { px: Px };
export const SALT_POSES: Record<string, { C: Canvas; paint: Paint }> = {
  worm_swim: { C: BW_CANVAS, paint: (y) => babyWorm(y, BW_SWIM) },
  worm_rear: { C: BW_CANVAS, paint: (y) => babyWorm(y, BW_REAR) },
  worm_leap: { C: BW_CANVAS, paint: (y) => babyWorm(y, BW_LEAP) },
  worm_stranded: { C: BW_CANVAS, paint: (y) => babyWorm(y, BW_STRANDED) },
  crab_shut: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_SHUT) },
  crab_stand: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_STAND) },
  crab_top: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_TOP) },
  crab_down: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_DOWN) },
  cult_stand: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_STAND) },
  cult_open: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_OPEN) },
  cult_beat: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_BEAT) },
  cult_salt: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_SALT) },
  crab_naked: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_NAKED) },
};
export function saltPose(name: string, yaw: number): { px: Px; C: Canvas } {
  const p = SALT_POSES[name];
  if (!p) throw new Error(`no pose ${name}`);
  return { px: p.paint(yaw).px, C: p.C };
}
