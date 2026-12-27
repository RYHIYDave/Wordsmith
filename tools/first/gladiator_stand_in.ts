// A STAND-IN for the bones until src/art/first/gladiator.ts is there: a broad man of 72 dots, his shield and his sword. Only for posing.
import { about, add, buildOf, cross, dot, lerp3, mul, norm, solve, standing, sub } from '../../src/art/skeleton';
import type { Bones, Build, Posed, Rot, Skeleton, V3 } from '../../src/art/skeleton';
export const BUILD: Build = buildOf(66, 1.08, { shoulders: 1.6, chest: 1.5, depth: 1.2, waist: 1.05, hips: 1.12, legs: 1.0, arms: 1.06, limbs: 1.3, trunk: 1.02, pad: 0.8 });
export const SHIELD_R = 14, BLADE = 30;
export interface GBones extends Bones { spin: number; tumble: number; tz: number; ox: number; oy: number; oz: number; sAz: number; sEl: number; hold: number; shield: number; helm: number; pin: number; finger: number; open: number }
export const BASE: GBones = { ...standing(BUILD), spin: 0, tumble: 0, tz: 32, ox: 0, oy: 0, oz: 0, sAz: 20, sEl: 6, hold: 0, shield: 1, helm: 1, pin: 0, finger: 0, open: 0 };
const D = Math.PI / 180, heading = (az: number, el: number): V3 => [Math.cos(el * D) * Math.cos(az * D), Math.cos(el * D) * Math.sin(az * D), Math.sin(el * D)];
const sq = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const POINTS = ['pelvis', 'waist', 'ribs', 'back', 'neck', 'skull', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'heelL', 'heelR', 'toeL', 'toeR'] as const;
const ROTS = ['hips', 'belly', 'chest', 'upper', 'face'] as const;
export function posed(q: GBones): { s: Skeleton; q: GBones; shield: { c: V3; n: V3; up: V3; r: number } | null; blades: { hilt: V3; way: V3; edge: V3; long: number; hand: 'R' }[] } {
  const s0 = solve(BUILD, q as Posed), turn = (v: V3): V3 => about(v, [0, 0, 1], q.spin), s = { ...s0 } as { -readonly [K in keyof Skeleton]: Skeleton[K] };
  for (const k of POINTS) s[k] = add(turn(s0[k]), [q.ox, q.oy, q.oz]);
  for (const k of ROTS) s[k] = s0[k].map(turn) as unknown as Rot;
  s.point = turn(s0.point); s.across = turn(s0.across);
  const fd = norm(sub(s.handL, s.elbowL)), n = sq(turn(heading(q.sAz, q.sEl)), fd), c = add(lerp3(s.elbowL, s.handL, 0.62), mul(n, 4.2));
  void cross;
  return { s, q, shield: q.shield > 0.5 ? { c, n, up: fd, r: SHIELD_R } : null, blades: [{ hilt: s.handR, way: s.point, edge: s.across, long: BLADE, hand: 'R' }] };
}
