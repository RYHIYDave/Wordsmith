// THE PYRAMID'S FIVE, EACH STILL OF THEM BY NAME (tools/tomb_look.ts paints them to files): front 45, back 135, front left -45, back left 225.
import { Px } from '../engine/px';
import { Fig, hash } from './desert_kit';
import type { Canvas } from './desert_kit';
import { dot } from './desert_show';
import { FLAME } from './mkit';
import { project } from './skeleton';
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

/** THE SIGN THAT BURNS ON THE FLOOR under him, the priest's: strokes as if cut with a chisel, a gate of two hooked bars and a falling
 *  bolt between them; nobody's writing. Hot at the heart of a stroke, pink at its torn edge. `r`: its half breadth in lengths. */
export function burningSign(r = 52, C: Canvas = SC_CANVAS): Px {
  const px = new Px(C.w, C.h);
  // (two claws closing on him, each running out thin and barbed on its back; a crooked bolt through the middle)
  const S: [number, number, number, number, number][] = [];
  const cut = (pts: readonly (readonly [number, number])[], w: number): void => { for (let i = 0; i + 1 < pts.length; i++) S.push([...pts[i], ...pts[i + 1], w * (1 - (0.75 * i) / pts.length)]); };
  for (const m of [1, -1]) {
    const claw = Array.from({ length: 9 }, (_, i): readonly [number, number] => { const a = 0.5 + i * 0.29; const q = 0.98 - i * 0.052 + (i % 3 === 1 ? 0.05 : 0); return [Math.cos(a) * q * m, Math.sin(a) * q * m]; });
    cut(claw, 0.15);
    for (const i of [1, 3, 5]) cut([claw[i], [claw[i][0] * 1.2 - claw[i][1] * 0.16, claw[i][1] * 1.2 + claw[i][0] * 0.16]], 0.09);
    cut([[0.02 * m, 0.06 * m], [0.3 * m, -0.2 * m], [0.34 * m, 0.1 * m], [0.98 * m, -0.24 * m]], 0.12);
    cut([[-0.12 * m, 0.34 * m], [-0.3 * m, 0.5 * m]], 0.09);
  }
  const g = new Fig(0);
  for (let f = -1.1; f <= 1.1; f += 0.45 / r) for (let l = -1.1; l <= 1.1; l += 0.45 / r) {
    let d = 9;
    for (const [a, b, c, e, w] of S) {
      const k = Math.max(0, Math.min(1, ((f - a) * (c - a) + (l - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)));
      // (each stroke cut deep where it begins and running out thin)
      d = Math.min(d, Math.hypot(f - a - (c - a) * k, l - b - (e - b) * k) / (w * (1.15 - k * 0.55)));
    }
    d += (hash(Math.floor(f * r / 3), Math.floor(l * r / 3), 3) - 0.5) * 0.5;
    if (d > 2) continue;
    const q = project(g.W([f * r, l * r, 0]), 'front');
    const [x, y] = [Math.round(C.ax + q[0]), Math.round(C.ay + q[1])];
    if (d > 1.1) { if (hash(x, y, 4) < 0.5) dot(px, x, y, FLAME[0], 1, 150, true); continue; }
    dot(px, x, y, d < 0.42 ? FLAME[4] : d < 0.72 ? FLAME[3] : FLAME[2]);
  }
  return px;
}
TOMB_STILLS.sign = { C: SC_CANVAS, paint: () => burningSign() };
