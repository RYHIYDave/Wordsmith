// THE PYRAMID'S FIVE, EACH STILL OF THEM BY NAME (tools/tomb_look.ts paints them to files): front 45, back 135, front left -45, back left 225.
import { Px } from '../engine/px';
import { Fig, hash } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { dot } from './desert_show';
import { FLAME } from './mkit';
import { project } from './skeleton';
import type { V3 } from './skeleton';
import { MU_BUILDS, MU_CANVAS, MU_CLIPS, MU_LUNGE, MU_STAND, muJoints, mummy, wallHole } from './tomb_mummy';
import type { MuPose } from './tomb_mummy';
import { SC_CANVAS, running, scarabs, wave } from './tomb_scarabs';
import { CO_CANVAS, CO_CLIPS, CO_COILED, CO_OUT, CO_REAR, coChest, coJaws, cobra, jar, venom } from './tomb_cobra';
import type { CoPose } from './tomb_cobra';
import { PR_CALL, PR_CANVAS, PR_CLIPS, PR_RAISE, PR_STAND, prChest, prFeet, prFoot, priest } from './tomb_priest';
import type { PrPose } from './tomb_priest';
import { GU_CANVAS, GU_CLIPS, GU_DOWN, GU_SEAT, GU_SIZE, GU_STAND, GU_TOP, brokenFloor, emptyThrone, guChest, guDrum, guFeet, guPalm, guardian, handDust, pillar, rolling } from './tomb_guardian';
import type { GuPose } from './tomb_guardian';
import { BO_CANVAS, BO_FRAMES, FA_CANVAS, FA_KINDS, FA_STEPS, bound, fallen } from './tomb_fallen';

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
  TOMB_STILLS[`cobra_coiled_${s}`] = { C: CO_CANVAS, paint: () => cobra(yaw, CO_COILED).px };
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

/** THE SIGN THAT BURNS ON THE FLOOR under him, the priest's, nobody's writing: two claws closing on him, barbed on their backs, and a crooked
 *  bolt between them. IT GROWS over one second (`f` 0 to 30: the claws to 19, then the bolt), each stroke eaten into the stone from its root to
 *  its point; at 30 it takes: fire stands up out of all of it at once, in rags, and is gone by 48. `r`: its half breadth. */
export function burningSign(f = 29, r = 52, C: Canvas = SC_CANVAS): Px {
  const px = new Px(C.w, C.h);
  const S: [number, number, number, number, number, number, number][] = [];
  const cut = (pts: readonly (readonly [number, number])[], w: number, t0: number, t1: number): void => { const n = pts.length - 1; for (let i = 0; i < n; i++) S.push([...pts[i], ...pts[i + 1], w * (1 - (0.75 * i) / (n + 1)), t0 + ((t1 - t0) * i) / n, t0 + ((t1 - t0) * (i + 1)) / n]); };
  for (const m of [1, -1]) {
    const claw = Array.from({ length: 9 }, (_, i): readonly [number, number] => { const a = 0.5 + i * 0.29; const q = 0.98 - i * 0.052 + (i % 3 === 1 ? 0.05 : 0); return [Math.cos(a) * q * m, Math.sin(a) * q * m]; });
    cut(claw, 0.15, 0, 19);
    for (const i of [1, 3, 5]) cut([claw[i], [claw[i][0] * 1.2 - claw[i][1] * 0.16, claw[i][1] * 1.2 + claw[i][0] * 0.16]], 0.09, 3 + i * 2.4, 6 + i * 2.4);
    cut([[0.98 * m, -0.24 * m], [0.34 * m, 0.1 * m], [0.3 * m, -0.2 * m], [0.02 * m, 0.06 * m]], 0.12, 19, 29);
    cut([[-0.12 * m, 0.34 * m], [-0.3 * m, 0.5 * m]], 0.09, 25, 29);
  }
  const g = new Fig(0);
  const takes = f - 30;
  const at = (p: V3): [number, number] => { const q = project(g.W(p), 'front'); return [Math.round(C.ax + q[0]), Math.round(C.ay + q[1])]; };
  for (let a = -1.25; a <= 1.25; a += 0.45 / r) for (let l = -1.25; l <= 1.25; l += 0.45 / r) {
    let d = 9;
    let tip = 9;
    for (const [x0, y0, x1, y1, w, t0, t1] of S) {
      const done = Math.max(0, Math.min(1, (f - t0) / (t1 - t0)));
      if (done <= 0) continue;
      const k = Math.max(0, Math.min(done, ((a - x0) * (x1 - x0) + (l - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)));
      const q = Math.hypot(a - x0 - (x1 - x0) * k, l - y0 - (y1 - y0) * k) / (w * (1.15 - k * 0.35));
      if (q < d) d = q;
      if (done < 1) tip = Math.min(tip, Math.hypot(a - x0 - (x1 - x0) * done, l - y0 - (y1 - y0) * done));
    }
    d += (hash(Math.floor(a * r / 3), Math.floor(l * r / 3), 3) - 0.5) * 0.5;
    if (d > 2) continue;
    const [x, y] = at([a * r, l * r, 0]);
    if (takes > 3) { if (d < 1.1) dot(px, x, y, takes < 8 ? FLAME[1] : takes < 13 ? FLAME[0] : '#1c1020'); continue; }
    if (d > 1.1) { if (hash(x, y, 4) < 0.5) dot(px, x, y, FLAME[0], 1, 150, true); continue; }
    // (white where it is being cut just now)
    dot(px, x, y, tip < 0.09 || takes >= 0 ? (d < 0.8 ? '#fffbe0' : FLAME[4]) : d < 0.42 ? FLAME[4] : d < 0.72 ? FLAME[3] : FLAME[2]);
  }
  if (takes >= 0) for (let i = 0; i < 84; i++) {
    // THE FIRE: tongues of it off every stroke, broad at the root and torn at the point, let go of the floor as they rise
    const [x0, y0, x1, y1] = S[Math.floor(hash(i, 1, 51) * S.length)];
    const k = hash(i, 2, 51);
    const s = Math.max(0, (takes - hash(i, 4, 51) * 3) / 13);
    if (s > 1) continue;
    const high = (22 + hash(i, 3, 51) ** 2 * 78) * Math.min(1, 0.45 + takes / 4);
    const foot = high * s * 0.95;
    const bend = (hash(i, 5, 51) - 0.5) * 26;
    for (let u = foot; u < high; u += 1) {
      const q = (u - foot) / Math.max(1, high - foot);
      if (q > 0.45 && hash(i, Math.floor(u / 3), 6) < q * 0.5) continue;
      const w = Math.max(1, Math.round((9.5 - s * 5) * (0.35 + hash(i, 6, 51) * 0.65) * (1 - q) ** 0.9 * (0.8 + 0.35 * Math.sin(u * 0.45 + i))));
      const [x, y] = at([(x0 + (x1 - x0) * k) * r + Math.sin(u * 0.16 + i * 1.7 + takes * 0.6) * 5.5 * (0.25 + q) + bend * q * q, (y0 + (y1 - y0) * k) * r, u]);
      const c = q * 0.75 + s * 0.8;
      dot(px, x - (w >> 1), y, c < 0.22 ? '#fffbe0' : c < 0.5 ? FLAME[4] : c < 0.8 ? FLAME[3] : c < 1.1 ? FLAME[2] : FLAME[1], w);
    }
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
  // (three of them shuffle, two limp)
  C: MU_CANVAS, clips: Object.fromEntries(Object.entries(MU_CLIPS).filter(([m]) => m !== (b === 'onearm' || b === 'dragger' ? 'walk' : 'limp')).map(([m, c]) => [m === 'limp' ? 'walk' : m, c])), paint: (y, p) => mummy(y, b, p).px, tall: 53,
  hold: { stand: 6, walk: 3, attack: 3, hang: 2, cling: 2, thrown: 2, hurt: 2, die: 3, burn: 6, raised: 4, wall: 3 }, sharp: { attack: [16, 26] }, sides: { wall: [0, 2] },
  weapon: (p) => { const J = muJoints(p); return mid3(J.arm.R.fist, J.arm.L.fist); }, chest: (p) => muJoints(p).chest.to([0, 0, 39]), feet: (p) => { const J = muJoints(p); return [J.leg.R.ankle, J.leg.L.ankle]; },
});
TOMB.cobra = kind<CoPose>({
  C: CO_CANVAS, clips: CO_CLIPS, paint: (y, p) => cobra(y, p).px, tall: 62, hold: { stand: 10, up: 2, sway: 4, walk: 2, attack: 2, spit: 2, hurt: 2, die: 2 }, sharp: { attack: [20, 26], spit: [21, 27] }, weapon: coJaws, chest: coChest,
});
TOMB.priest = kind<PrPose>({
  C: PR_CANVAS, clips: PR_CLIPS, paint: (y, p) => priest(y, p).px, tall: 78, down: 2.6, hold: { stand: 9, walk: 3, attack: 3, raise: 4, hurt: 2, die: 3 }, sharp: { attack: [46, 53] }, weapon: prFoot, chest: prChest, feet: prFeet,
});
/** Things of theirs that are no one's body: the jar a cobra keeps, its spit. */
const still = (frames: number): Clip<number> => ({ frames, loop: true, pose: (f) => f });
TOMB.hole = kind<number>({ C: MU_CANVAS, clips: { stand: still(10) }, hold: {}, paint: (y, f) => wallHole(y, f), sides: { stand: [0, 2] } });
TOMB.fallen = kind<number>({ C: FA_CANVAS, clips: { stand: still(FA_KINDS * FA_STEPS) }, hold: {}, paint: (_y, f) => fallen(f), sides: { stand: [0] } });
TOMB.bound = kind<number>({ C: BO_CANVAS, clips: { stand: still(BO_FRAMES) }, hold: {}, paint: (_y, f) => bound(f), sides: { stand: [0] } });
TOMB.jar = kind<number>({ C: CO_CANVAS, clips: { stand: still(1) }, hold: {}, paint: (y) => jar(y).px });
TOMB.venom = kind<number>({ C: CO_CANVAS, clips: { stand: still(4) }, hold: {}, paint: (y, f) => venom(y, f) });
TOMB.sign = kind<number>({ C: SC_CANVAS, clips: { stand: { frames: 48, pose: (f) => f } }, hold: { stand: 2 }, paint: (_y, f) => burningSign(f), sides: { stand: [0] } });
TOMB.guardian = kind<GuPose>({
  C: GU_CANVAS, clips: GU_CLIPS, paint: (y, p) => guardian(y, p).px, tall: 200 * GU_SIZE, down: 10 * GU_SIZE,
  hold: { wake: 5, stand: 18, walk: 5, attack: 6, drum: 6, hurt: 4, felled: 4, die: 6 }, sharp: { attack: [53, 59], drum: [69, 75] }, sides: { seat: [0, 2], wake: [0, 2] },
  weapon: guPalm, weapons: { drum: guDrum }, chest: guChest, feet: guFeet,
});
/** HALF HIS FACE GONE: only what of each of his pictures is changed by it, to be laid over that picture. */
const halved = (y: number, p: GuPose): Px => {
  const a = guardian(y, p).px;
  const b = guardian(y, { ...p, half: 1 }).px;
  const out = new Px(a.w, a.h);
  for (let i = 0; i < a.w * a.h; i++) {
    const o = i * 4;
    if ([0, 1, 2, 3].every((k) => a.d[o + k] === b.d[o + k])) continue;
    if (b.d[o + 3]) out.d.set(b.d.subarray(o, o + 4), o); else dot(out, i % a.w, Math.floor(i / a.w), '#22142a');
  }
  return out;
};
TOMB.halfface = kind<GuPose>({
  C: GU_CANVAS, clips: Object.fromEntries(Object.entries(GU_CLIPS).filter(([m]) => !['seat', 'wake', 'looks'].includes(m))), paint: halved, hold: { stand: 18, walk: 5, attack: 6, drum: 6, hurt: 4, felled: 4, die: 6 }, sharp: { attack: [53, 59], drum: [69, 75] },
});
TOMB.guardhalf = kind<GuPose>({ C: GU_CANVAS, clips: { stand: GU_CLIPS.stand, attack: GU_CLIPS.attack }, hold: {}, paint: (y, p) => guardian(y, { ...p, half: 1 }).px });
TOMB.throne = kind<number>({ C: GU_CANVAS, clips: { stand: still(1) }, hold: {}, paint: (y) => emptyThrone(y).px, sides: { stand: [0, 2] } });
for (const i of [1, 2, 3]) TOMB[`brother${i}`] = kind<number>({ C: GU_CANVAS, clips: { stand: still(1) }, hold: {}, paint: (y) => guardian(y, { ...GU_SEAT, brother: i }).px, sides: { stand: [0, 2] } });
TOMB.drum = kind<number>({ C: GU_CANVAS, clips: { stand: still(6) }, hold: {}, paint: (y, f) => rolling(y, f) });
TOMB.pillar = kind<number>({ C: GU_CANVAS, clips: { stand: still(2) }, hold: {}, paint: (y, f) => pillar(y, f) });
TOMB.floor = kind<number>({ C: GU_CANVAS, clips: { stand: { frames: 60, pose: (f) => f } }, hold: { stand: 3 }, sharp: { stand: [0, 5] }, paint: (_y, f) => brokenFloor(f), sides: { stand: [0] } });
TOMB.dust = kind<number>({ C: GU_CANVAS, clips: { stand: { frames: 38, pose: (f) => f } }, hold: { stand: 2 }, paint: (_y, f) => handDust(f), sides: { stand: [0] } });
export function tombFrame(name: string, move: string, f: number, side: number): Px {
  const K = TOMB[name] as unknown as TombKind<unknown>;
  const c = K.clips[move];
  if (!c) throw new Error(`${name} has no ${move}`);
  return K.paint(YAWS[side], c.pose(f));
}
