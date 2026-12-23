// THE SALT FLAT'S THREE, every pose they are shown in (step one: stills). tools/saltfolk_look.ts paints them.
import { Px } from '../engine/px';
import { BW_CANVAS, BW_LEAP, BW_REAR, BW_STRANDED, BW_SWIM, babyWorm } from './saltfolk_worm';
import { CR_CANVAS, CR_DOWN, CR_NAKED, CR_SHUT, CR_STAND, CR_TOP, saltCrab } from './saltfolk_crab';
import { WC_BEAT, WC_CANVAS, WC_OPEN, WC_SALT, WC_STAND, saltCultist } from './saltfolk_cultist';
import { drip, floorAt, ripples, splash, splinters, waterline } from './saltfolk_kit';
import type { Canvas } from './desert_kit';

type Paint = (yaw: number) => { px: Px };
export const SALT_POSES: Record<string, { C: Canvas; paint: Paint }> = {
  worm_swim: { C: BW_CANVAS, paint: (y) => { const { px } = babyWorm(y, BW_SWIM); waterline(px, 3, 2); return { px }; } },
  worm_rear: { C: BW_CANVAS, paint: (y) => babyWorm(y, BW_REAR) },
  worm_leap: { C: BW_CANVAS, paint: (y) => {
    const { px } = babyWorm(y, BW_LEAP);
    drip(px, 3);
    // (where it broke out of the water, behind it)
    const [x, v] = floorAt(y, -46, 0);
    splash(px, BW_CANVAS.ax + x, BW_CANVAS.ay + v, 0.17, 24, 0, 4, true);
    return { px };
  } },
  worm_stranded: { C: BW_CANVAS, paint: (y) => { const { px } = babyWorm(y, BW_STRANDED); splash(px, BW_CANVAS.ax, BW_CANVAS.ay, 0.09, 26, 0, 9, true); return { px }; } },
  crab_shut: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_SHUT) },
  crab_stand: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_STAND) },
  crab_top: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_TOP) },
  crab_down: { C: CR_CANVAS, paint: (y) => {
    const { px } = saltCrab(y, CR_DOWN);
    const [x, v] = floorAt(y, 56, -6);
    const [x0, v0] = floorAt(y, 0, -6);
    splash(px, CR_CANVAS.ax + x, CR_CANVAS.ay + v, 0.12, 20, 0, 2, true);
    splinters(px, CR_CANVAS.ax + x, CR_CANVAS.ay + v, x - x0, v - v0, 0.11, 62, 5);
    return { px };
  } },
  cult_stand: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_STAND) },
  cult_open: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_OPEN) },
  cult_beat: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_BEAT) },
  cult_salt: { C: WC_CANVAS, paint: (y) => saltCultist(y, WC_SALT) },
  crab_naked: { C: CR_CANVAS, paint: (y) => saltCrab(y, CR_NAKED) },
  fx_ripples: { C: { w: 240, h: 150, ax: 120, ay: 75 }, paint: (y) => { const px = new Px(240, 150); ripples(px, 120, 75, y, 84, 2); return { px }; } },
};
export function saltPose(name: string, yaw: number): { px: Px; C: Canvas } {
  const p = SALT_POSES[name];
  if (!p) throw new Error(`no pose ${name}`);
  return { px: p.paint(yaw).px, C: p.C };
}
