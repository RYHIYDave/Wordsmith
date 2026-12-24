// WHAT GOES WITH THE GIANT AMALGAMATION (art/amalgam_giant.ts), of the same bones by the same light: loose bones turning as they fly (six kinds), its
// own great hand bursting up out of the floor, the floor heaved on the way there, and broken where it comes down.
import { Px } from '../engine/px';
import { Solid7, paint7 } from './anew_solid';
import { AG_STUFF, SIZE } from './amalgam_giant';
import { at3, blade, clamp, deadHand, longBone, mixn, rib, skullSolid, sq, turn } from './amalgam_bones';
import { EIGHT_VIEW } from './facings_turn';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';

type Drawn = { px: Px; ax: number; ay: number };
const UP: V3 = [0, 0, 1];
const begin = (): { b: Solid7; ivory: number; honey: number; old: number; black: number } => {
  const b = new Solid7();
  b.fire = AG_STUFF.warm;
  return { b, ivory: b.stuff(AG_STUFF.ivory), honey: b.stuff(AG_STUFF.honey), old: b.stuff(AG_STUFF.old), black: b.stuff(AG_STUFF.black) };
};
const finish = (b: Solid7, view: keyof typeof EIGHT_VIEW, w: number, h: number, ax: number, ay: number, rim: string | null, floor = false): Drawn => {
  if (floor) {
    // (what is under the floor is not seen: each piece cut off at it)
    const keep = b.tris.filter((t) => t.p.some((p) => p[2] > 0));
    b.tris.length = 0;
    for (const t of keep) { t.p = t.p.map((p) => [p[0], p[1], Math.max(0, p[2])] as V3) as unknown as typeof t.p; b.tris.push(t); }
  }
  for (const t of b.tris) t.p = [mul(t.p[0], SIZE), mul(t.p[1], SIZE), mul(t.p[2], SIZE)];
  return { px: paint7(b, stage(EIGHT_VIEW[view], ax, ay, { w, h }), [], w, h, rim).px, ax, ay };
};
/** (six kinds of bone, and from the seventh on broken paving) */
export const KINDS = 8, TURNS = 8;
/** A loose bone: a skull, two thigh bones, a rib, a shoulder blade, a shin; `k` eighths round. */
export function looseBone(kind: number, k: number): Drawn {
  const { b, ivory, honey, old, black } = begin();
  const ax = norm([0.35, 0.8, 0.45 - 0.2 * kind]), an = k * 45 + kind * 20, R = (v: V3): V3 => turn(v, ax, an);
  if (kind >= 6) b.block('q', old, [0, 0, 0], mul(R([1, 0, 0]), kind === 6 ? 11 : 6.5), mul(R([0, 1, 0]), kind === 6 ? 7.5 : 6), mul(R(UP), 3), -0.1);
  else if (kind === 0) skullSolid(b, 's', { bone: ivory, black, fire: honey }, [0, 0, 0], R([1, 0, 0]), R([0, 1, 0]), R(UP), 0.35, 0, 1.55);
  else if (kind === 4) blade(b, 'b', honey, [0, 0, 0], mul(R([1, 0, 0]), 14), mul(R([0, 1, 0]), 10), R(UP), 2.6);
  else if (kind === 3) rib(b, 'r', ivory, [-1, -0.5, 0, 0.5, 1].map((q) => R([q * 15, 0, 8 * (1 - q * q)])), R(UP), 2.8, 1.8, 0.6);
  else { const L = [0, 17, 12, 0, 0, 14][kind], r = [0, 4.2, 3.4, 0, 0, 2.9][kind]; longBone(b, 'l', [ivory, ivory, honey, ivory, ivory, old][kind], R([-L, 0, 0]), R([L, 0, 0]), r, R(UP), 1.5); }
  return finish(b, 'toward', 60, 60, 30, 30, null);
}
/** Seconds since they burst out: the pictures of the arms of the dead. */
export const ARMS_AT = [0, 0.033, 0.067, 0.12, 0.3, 0.5, 0.7, 0.9, 1.0, 1.1, 1.2];
/** ITS OWN GREAT HAND up out of the floor under him (`kind` 0 its left, 1 its right): two bones as thick as those it stands on, the hand wide open, snatching shut as it reaches the top, dragged down again. */
export function floorArms(kind: number, t: number): Drawn {
  const { b, ivory, honey, old, black } = begin(), g = kind ? -1 : 1;
  const up = t < 0.12 ? mixn(0.3, 1, (t / 0.12) ** 0.7) : t < 0.85 ? 1 - 0.05 * Math.sin((t - 0.12) * 9) : Math.max(0.06, 1 - ((t - 0.85) / 0.4) ** 1.4), shut = clamp((t - 0.12) / 0.3);
  const k = 11.5, L = 92 * up, sway = 6 * Math.sin(t * 8), wr: V3 = [6 * g + 0.5 * sway, sway, L - 22], foot: V3 = [-9 * g, 0, -70], d = norm([0.16 * g, 0.05 * Math.sin(t * 9), 1]), sd: V3 = [0, 1, 0];
  longBone(b, 'u', kind ? honey : ivory, at3(foot, sd, k * 0.62), at3(wr, sd, k * 0.62), k * 0.66, sd, 2.5, 1.45);
  longBone(b, 'v', kind ? ivory : honey, at3(foot, sd, -k * 0.62), at3(wr, sd, -k * 0.62, d, -2), k * 0.56, mul(sd, -1), 2.5, 1.45);
  deadHand(b, 'h', ivory, wr, d, sq([1, 0.3 * g, 0], d), g, mixn(0, 0.5, shut) + 0.06 * Math.sin(t * 13), 7, 1.2);
  for (let i = 0; i < 9; i++) { const e = (j: number): V3 => { const a = (j / 9) * 2 * Math.PI, w = 25 * (0.8 + 0.4 * hash(j % 9, 7, kind)); return [Math.cos(a) * w, Math.sin(a) * w, 0.5]; }; b.tri('o', black, [0, 0, 0.5], e(i), e(i + 1), 0, 0); }
  // (the paving it threw up, lying tilted round the hole)
  for (let i = 0; i < 8; i++) {
    const h = (q: number): number => hash(i + kind * 9, q, 911), a = (i + 0.5 * h(1)) * 0.785, r = 25 + 10 * h(2) + 7 * clamp(t / 0.12), o: V3 = [Math.cos(a), Math.sin(a), 0], s = norm(cross(UP, o)), n = norm(at3(UP, o, -0.7 - 0.5 * h(3)));
    b.block(`p${i}`, old, [o[0] * r, o[1] * r, 4], mul(s, 8 + 5 * h(4)), mul(cross(n, s), 6 + 4 * h(5)), mul(n, 2), -0.1);
  }
  return finish(b, 'toward', 190, 210, 95, 160, ENEMY_RIM, true);
}
/** THE FLOOR HEAVED from under, where its arm runs on beneath: slabs on their edges round a back that rises (`i` 0 to 4: up, highest, sinking, lying). */
export const HEAVED = 5;
export function heaved(kind: number, i: number): Drawn {
  const { b, old, black } = begin(), up = [0.5, 1, 0.75, 0.4, 0.16][i];
  for (let q = 0; q < 6; q++) {
    const h = (k: number): number => hash(q + kind * 11, k, 733), a = q * 1.05 + 0.6 * h(1), r = 9 + 8 * h(2), o: V3 = [Math.cos(a), Math.sin(a), 0], s = norm(cross(UP, o)), n = norm(at3(UP, o, (0.5 + 0.8 * h(3)) * up));
    b.block(`p${q}`, old, [o[0] * r, o[1] * r, 2 + 17 * up * (0.6 + 0.6 * h(4))], mul(s, 9 + 5 * h(5)), mul(cross(n, s), 8 + 4 * h(6)), mul(n, 2.4), -0.1);
  }
  b.block('m', black, [0, 0, 4 * up], [15, 0, 0], [0, 15, 0], [0, 0, 3 * up + 0.3], -0.1);
  return finish(b, 'toward', 110, 100, 55, 65, null, true);
}
