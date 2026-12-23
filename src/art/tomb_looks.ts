// THE PYRAMID'S FIVE, EACH STILL OF THEM BY NAME (tools/tomb_look.ts paints them to files): front 45, back 135, front left -45, back left 225.
import { Px } from '../engine/px';
import { Fig, hash } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { dot } from './desert_show';
import { FLAME } from './mkit';
import { project } from './skeleton';
import type { V3 } from './skeleton';
import { MU_BUILDS, MU_CANVAS, MU_CLIPS, MU_LUNGE, MU_STAND, muJoints, mummy } from './tomb_mummy';
import type { MuPose } from './tomb_mummy';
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

// ------------------------------------------------------------------------------------------------ AS THE FILM, THE CARD AND THE BAKE ASK FOR THEM
export interface TombKind<P> {
  C: Canvas;
  clips: Record<string, Clip<P>>;
  /** How many frames a picture is held in a move (1 if not said), and the frames that are all pictures of their own. */
  hold: Record<string, number>;
  sharp?: Record<string, readonly [number, number]>;
  paint: (yaw: number, pose: P) => Px;
  weapon?: (pose: P) => V3;
  chest?: (pose: P) => V3;
  tall?: number;
  feet?: (pose: P) => V3[];
  /** (how high an ankle is over the floor it stands on: 2.4 if not said) */
  down?: number;
  /** What it strikes with in a move of its own. */
  weapons?: Record<string, (pose: P) => V3>;
  /** (only these of its four sides are ever seen in this move) */
  sides?: Record<string, readonly number[]>;
}
const kind = <P>(k: TombKind<P>): TombKind<never> => k as unknown as TombKind<never>;
const YAWS = [45, 135, -45, 225] as const;
export const TOMB: Record<string, TombKind<never>> = {};
const mid3 = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
for (const b of MU_BUILDS) TOMB[`mummy_${b}`] = kind<MuPose>({
  C: MU_CANVAS, clips: MU_CLIPS, paint: (y, p) => mummy(y, b, p).px, tall: 53,
  hold: { stand: 6, walk: 3, limp: 3, attack: 3, hang: 2, cling: 2, hurt: 2, die: 2, burn: 4, raised: 3, wall: 2 }, sharp: { attack: [16, 26] }, sides: { wall: [0, 2] },
  weapon: (p) => { const J = muJoints(p); return mid3(J.arm.R.fist, J.arm.L.fist); }, chest: (p) => muJoints(p).chest.to([0, 0, 39]), feet: (p) => { const J = muJoints(p); return [J.leg.R.ankle, J.leg.L.ankle]; },
});
export function tombFrame(name: string, move: string, f: number, side: number): Px {
  const K = TOMB[name] as unknown as TombKind<unknown>;
  const c = K.clips[move];
  if (!c) throw new Error(`${name} has no ${move}`);
  return K.paint(YAWS[side], c.pose(f));
}
