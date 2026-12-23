// THE PYRAMID'S FIVE, EACH STILL OF THEM BY NAME (tools/tomb_look.ts paints them to files): front 45, back 135, front left -45, back left 225.
import type { Px } from '../engine/px';
import type { Canvas } from './desert_kit';
import { MU_BUILDS, MU_CANVAS, MU_LUNGE, MU_STAND, mummy } from './tomb_mummy';
import { SC_CANVAS, running, scarabs, wave } from './tomb_scarabs';
import { CO_CANVAS, CO_JAR, CO_OUT, CO_REAR, cobra } from './tomb_cobra';
import { PR_CALL, PR_CANVAS, PR_RAISE, PR_STAND, priest } from './tomb_priest';
import { GU_CANVAS, GU_DOWN, GU_SEAT, GU_STAND, GU_TOP, emptyThrone, guardian } from './tomb_guardian';

export const SIDES = { f: 45, b: 135, fl: -45, bl: 225 } as const;
export interface Still { C: Canvas; paint: () => Px }
export const TOMB_STILLS: Record<string, Still> = {};
for (const [s, yaw] of Object.entries(SIDES)) {
  for (const b of MU_BUILDS) {
    TOMB_STILLS[`mummy_${b}_stand_${s}`] = { C: MU_CANVAS, paint: () => mummy(yaw, b, MU_STAND).px };
    TOMB_STILLS[`mummy_${b}_lunge_${s}`] = { C: MU_CANVAS, paint: () => mummy(yaw, b, MU_LUNGE).px };
  }
  TOMB_STILLS[`scarabs_run_${s}`] = { C: SC_CANVAS, paint: () => scarabs(yaw, running()).px };
  TOMB_STILLS[`scarabs_wave_${s}`] = { C: SC_CANVAS, paint: () => scarabs(yaw, wave()).px };
  TOMB_STILLS[`cobra_rear_${s}`] = { C: CO_CANVAS, paint: () => cobra(yaw, CO_REAR).px };
  TOMB_STILLS[`cobra_out_${s}`] = { C: CO_CANVAS, paint: () => cobra(yaw, CO_OUT).px };
  TOMB_STILLS[`cobra_jar_${s}`] = { C: CO_CANVAS, paint: () => cobra(yaw, CO_JAR).px };
  TOMB_STILLS[`priest_stand_${s}`] = { C: PR_CANVAS, paint: () => priest(yaw, PR_STAND).px };
  TOMB_STILLS[`priest_call_${s}`] = { C: PR_CANVAS, paint: () => priest(yaw, PR_CALL).px };
  TOMB_STILLS[`priest_raise_${s}`] = { C: PR_CANVAS, paint: () => priest(yaw, PR_RAISE).px };
  for (const i of [0, 1, 2, 3]) TOMB_STILLS[`guardian_seat${i}_${s}`] = { C: GU_CANVAS, paint: () => guardian(yaw, { ...GU_SEAT, brother: i }).px };
  TOMB_STILLS[`guardian_wakes_${s}`] = { C: GU_CANVAS, paint: () => guardian(yaw, { ...GU_SEAT, wake: 0.5, dust: 0.9, at: 5 }).px };
  TOMB_STILLS[`guardian_stand_${s}`] = { C: GU_CANVAS, paint: () => guardian(yaw, GU_STAND).px };
  TOMB_STILLS[`guardian_top_${s}`] = { C: GU_CANVAS, paint: () => guardian(yaw, GU_TOP).px };
  TOMB_STILLS[`guardian_down_${s}`] = { C: GU_CANVAS, paint: () => guardian(yaw, GU_DOWN).px };
  TOMB_STILLS[`throne_${s}`] = { C: GU_CANVAS, paint: () => emptyThrone(yaw).px };
}
