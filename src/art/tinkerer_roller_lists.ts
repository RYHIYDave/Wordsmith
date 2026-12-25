// THE ROLLER AND THE THREE TURRETS AS THE GAME SHOWS THEM: every list of pictures of theirs, told as poses (art/tinkerer_machines.ts paints them; tools/tinkerer_roller_bake.ts
// lays them on sheets; godot/scripts/heroes/tinkerer_roller.gd and tinkerer_roller_look.gd play them). x the way he faces, y to his left, z up; his place on the floor is 0, 0.
import { WHEEL_R, at3, frame } from './tinkerer_machines';
import type { Foot, RollerPose, TurretPose } from './tinkerer_machines';
import { flow } from './tinkerer_machines_moves';
import { lerp3 } from './skeleton';
import type { V3 } from './skeleton';

const clamp = (v: number): number => Math.max(0, Math.min(1, v)), ease = (k: number): number => { const q = clamp(k); return q * q * (3 - 2 * q); };
/** Pictures a second of each list; `hits`: the pictures his six blows land in; how many pictures half a turn of the wheel has, and how far he leans in a bend. */
export const LISTS = { roll: 12, open: 8, openr: 8, fold: 6, stand: 16, punch: 29, down: 18 } as const;
export const FPS = { open: 30, openr: 30, fold: 30, stand: 10, punch: 30, down: 15 } as const;
export const HITS = [3, 7, 11, 15, 19, 24] as const;
export const LEANS = [0, 15, -15] as const;
const GUARD = (e: number, b = 0): V3 => [17, e * 10.5, 33 + b];
const FEET: readonly [Foot, Foot] = [{ p: [-7, 8, 0], yaw: 8 }, { p: [7, -8, 0], yaw: -6 }];

function wheel(roll: number, lean: number, z = WHEEL_R): RollerPose { return { c: [0, 0, WHEEL_R * Math.cos((lean * Math.PI) / 180) + (z - WHEEL_R)], yaw: 0, roll, open: 0, tilt: lean }; }
/** Fists and feet told from the floor under him, carried with his body as he hops. */
function body(z: number, o: Partial<RollerPose> & { L?: V3; R?: V3; fl?: Foot; fr?: Foot; x?: number }): RollerPose {
  const up = z - 33, air = Math.max(0, z - 37), foot = (f: Foot, s: number): Foot => (air > 0.5 ? { p: [f.p[0] * 0.7 - 4, f.p[1] * 0.8, Math.max(f.p[2], air + 3 + s)], yaw: f.yaw, dip: 42 } : f), x = o.x ?? 0;
  const L = o.L ?? GUARD(1), R = o.R ?? GUARD(-1);
  return { c: [x, 0, z], yaw: 0, roll: 0, open: 1, dip: 6, look: [1, 0, -0.15], ...o, fistL: [L[0] + x, L[1], L[2] + up], fistR: [R[0] + x, R[1], R[2] + up], footL: foot(o.fl ?? FEET[0], 0), footR: foot(o.fr ?? FEET[1], 2) };
}
/** His blows: the right, the left and so on; the third and the sixth come from under, with all of him behind them. */
function punch(f: number): RollerPose {
  const arm = (e: number): V3 => {
    let v = GUARD(e);
    HITS.forEach((h, i) => {
      if ((i % 2 ? 1 : -1) !== e) return;
      const d = f - h, big = i === 2 || i === 5, out: V3 = big ? [46, e * 1.5, 55] : [49, e * 3.5, 35 + (i % 3) * 3], back: V3 = big ? [-8, e * 14, 16] : [-3, e * 14, 31];
      if (d > -4 && d <= -1) v = lerp3(v, back, ease((d + 4) / 2.6)); else if (d > -1 && d <= 0) v = lerp3(back, out, d + 1); else if (d > 0 && d < 4) v = lerp3(out, v, ease((d - (big ? 1.2 : 0.3)) / 2.6));
    });
    return v;
  };
  let twist = 0, dip = 8, z = 33, x = 0, side = 0, near = 99;
  HITS.forEach((h, i) => {
    const e = i % 2 ? 1 : -1, d = f - h, big = i === 2 || i === 5; if (Math.abs(d) < near) { near = Math.abs(d); side = e; }
    if (d > -4 && d < 3.6) { const k = d <= -1 ? -30 * ease((d + 4) / 2.6) : d <= 0 ? -30 + 62 * (d + 1) : 32 * (1 - ease(d / 3.6)); twist += -e * k * (big ? 1.15 : 0.75); x += d <= -1 ? -3 * ease((d + 4) / 3) : d <= 0 ? -3 + 11 * (d + 1) : 8 * (1 - ease(d / 3.6)); if (big) { dip += d < -1 ? 14 * ease((d + 4) / 2.6) : -24 * (1 - ease(d / 3.6)); z += d < -1 ? -6 * ease((d + 4) / 2.6) : 9 * (1 - ease((d - 0.6) / 3)); } }
  });
  if (f > 25.5) { const k = ease((f - 25.5) / 3); side = k > 0.5 ? 0 : side; }
  const st = (e: number): Foot => (side === 0 ? FEET[e > 0 ? 0 : 1] : e !== side ? { p: [9, e * 5, 0], yaw: 0 } : { p: [-13, e * 7, 6.5], yaw: 0, dip: 46 });
  return body(z, { x, dip, twist, L: arm(1), R: arm(-1), fl: st(1), fr: st(-1) });
}
const OPEN_Z = flow([[0, 34], [1, 45], [2.5, 53], [4, 47], [5, 36], [6, 28.5], [7, 31], [8, 33]]), FOLD_Z = flow([[0, 28], [1, 33], [2, 44], [3.5, 43], [5, 31], [6, 28]]);
export function rollerAt(list: keyof typeof LISTS, i: number, lean = 0): RollerPose {
  if (list === 'roll') return wheel((180 * i) / LISTS.roll, lean);
  if (list === 'punch') return punch(i);
  if (list === 'stand') { const b = Math.sin((i / LISTS.stand) * 2 * Math.PI), q = body(33 + 1.1 * b, { L: GUARD(1, -b), R: GUARD(-1, 0.8 * b), dip: 5 }); return { ...q, look: [1, 0.25 * Math.sin((i / LISTS.stand) * 2 * Math.PI + 1), -0.12] }; }
  if (list === 'open' || list === 'openr') {
    const [z] = OPEN_Z(i + 0.5), o = ease((i + 0.6) / 3.6), k = list === 'openr' ? 180 * (1 - ease((i + 0.6) / 4.6)) : 0, q = body(z, { open: o, dip: 4 + 14 * ease((i - 3.5) / 3) * (1 - ease((i - 5.6) / 2)) }), F = frame([0, 0, 0], k), T = (v: V3): V3 => at3([0, 0, 0], F.f, v[0], F.l, v[1], [0, 0, 1], v[2]);
    return { ...q, yaw: k, fistL: T(q.fistL as V3), fistR: T(q.fistR as V3), footL: { ...(q.footL as Foot), p: T((q.footL as Foot).p), yaw: ((q.footL as Foot).yaw ?? 0) + k }, footR: { ...(q.footR as Foot), p: T((q.footR as Foot).p), yaw: ((q.footR as Foot).yaw ?? 0) + k }, look: undefined };
  }
  if (list === 'fold') { const [z] = FOLD_Z(i + 0.5), o = 1 - ease((i - 0.4) / 3.6); return { ...body(z, { open: o, dip: 10 * o }), look: undefined }; }
  // (his time up: he folds, wobbles, tips over on his nut's side and his eye goes out)
  if (i < 5) return rollerAt('fold', i);
  const k = (i - 5) / 9, t = k < 0.35 ? Math.sin((k / 0.35) * Math.PI) * -9 : 80 * Math.min(1, ((k - 0.35) / 0.5) ** 2), a = (t * Math.PI) / 180;
  return { c: [0, 0, WHEEL_R * Math.cos(a) + 9 * Math.sin(Math.abs(a))], yaw: 0, roll: 0, open: 0, tilt: t, dim: clamp((i - 11) / 4) };
}

export const KINDS = ['bombs', 'bolts', 'flames'] as const;
export const T_LISTS = { stand: 1, shot: 12, open: 8, broke: 10, tumble: 8 } as const;
export const T_FPS = { shot: 30, open: 30, broke: 24, tumble: 24 } as const;
/** A turret's picture: `yaw` where it looks in the room (0 to the right of the picture). */
export function turretAt(kind: (typeof KINDS)[number], list: keyof typeof T_LISTS, i: number, yaw: number): TurretPose {
  const q: TurretPose = { yaw, fire: 0 };
  if (list === 'stand') return q;
  if (list === 'tumble') return { ...q, fold: 1, turn: i * 45 };
  if (list === 'open') { const k = [0.96, 0.78, 0.5, 0.2, 0.02, 0, 0, 0][i], b = [0, 0, 0, 0, 0.45, 0.2, -0.14, 0][i]; return { ...q, fold: k, fire: b, lid: 0.03 + 0.5 * Math.max(0, b) }; }
  if (list === 'broke') return { ...q, fold: ease((i - 1) / 6), fire: i < 2 ? 0.25 : 0 };
  // (the shot: the kick in the first picture, down through the legs, and up out of them again)
  const hold = kind === 'flames', fire = hold ? [0.7, 1, 0.92, 1, 0.92, 1, 0.9, 0.62, 0.25, -0.1, -0.06, 0][i] : [0.8, 1, 0.86, 0.6, 0.28, -0.04, -0.2, -0.16, -0.04, 0.07, 0.04, 0][i];
  return { ...q, fire, lid: kind === 'bombs' ? [0.75, 0.95, 0.95, 0.92, 0.85, 0.68, 0.45, 0.25, 0.1, 0.03, 0.03, 0.03][i] : undefined, load: kind === 'bombs' ? [0, 0, 0, 0, 0, 0.1, 0.35, 0.65, 0.9, 1, 1, 1][i] : 1, spark: hold ? [0, 1.5, -1][i % 3] : 0 };
}
