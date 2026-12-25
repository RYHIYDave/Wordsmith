// THE ROLLER AND THE THREE TURRETS AS THE GAME SHOWS THEM: every list of pictures of theirs, told as poses (art/tinkerer_machines.ts paints them; tools/tinkerer_roller_bake.ts
// lays them on sheets; godot/scripts/heroes/tinkerer_roller.gd and tinkerer_roller_look.gd play them). x the way he faces, y to his left, z up; his place on the floor is 0, 0.
import { WHEEL_R, at3, frame } from './tinkerer_machines';
import type { Foot, RollerPose, TurretPose } from './tinkerer_machines';
import { flow } from './tinkerer_machines_moves';
import { lerp3 } from './skeleton';
import type { V3 } from './skeleton';

const clamp = (v: number): number => Math.max(0, Math.min(1, v)), ease = (k: number): number => { const q = clamp(k); return q * q * (3 - 2 * q); };
/** Pictures a second of each list; `hits`: the pictures his six blows land in; how many pictures half a turn of the wheel has, and how far he leans in a bend. */
export const LISTS = { roll: 12, open: 8, openr: 8, fold: 6, stand: 56, punch: 29, down: 18 } as const;
export const FPS = { open: 30, openr: 30, fold: 30, stand: 15, punch: 30, down: 15 } as const;
export const HITS = [3, 7, 11, 15, 19, 24] as const;
export const LEANS = [0, 15, -15] as const;
/**
 * HIS GUARD, a boxer's, as on his page ("Beside her."): ONE FIST HIGH and well before his eye, THE OTHER LOW at his hip, that side's shoulder behind the other; between them his body.
 * `lead`: which fist is the high one (1 his left, -1 his right). So far apart in height that from none of the eight sides the two stand at one height or touch.
 */
const HIGH: V3 = [24, 20, 50], LOW: V3 = [4.5, 26.5, 16], SHOULDER = -20;
const guard = (e: number, lead = 1): V3 => (e === lead ? [HIGH[0], e * HIGH[1], HIGH[2]] : [LOW[0], e * LOW[1], LOW[2]]);
/** Seen from these sides his right is the fist that is high as he strikes, and first as he stands: so both are seen, and he between them. From before (BEFORE) he keeps them so, and
 * jabs at the air where he would change them: the other way round the two would stand beside one another before his eye. */
const RIGHT_HIGH: readonly string[] = ['frontL', 'sideL', 'backL'], BEFORE: readonly string[] = ['front', 'frontL'];
/** The other way round: his left what his right was. */
const flip = (v: V3): V3 => [v[0], -v[1], v[2]], flipF = (f: Foot): Foot => ({ ...f, p: flip(f.p), yaw: -(f.yaw ?? 0) });
const mirrored = (q: RollerPose): RollerPose => ({ ...q, yaw: -q.yaw, tilt: q.tilt && -q.tilt, twist: q.twist && -q.twist, look: q.look && flip(q.look), fistL: q.fistR && flip(q.fistR), fistR: q.fistL && flip(q.fistL), footL: q.footR && flipF(q.footR), footR: q.footL && flipF(q.footL) });
const stance = (lead = 1): readonly [Foot, Foot] => { const fore = (e: number): Foot => ({ p: [9, e * 6, 0], yaw: e * 4 }), hind = (e: number): Foot => ({ p: [-10, e * 9, 0], yaw: e * 14 }); return [lead > 0 ? fore(1) : hind(1), lead > 0 ? hind(-1) : fore(-1)]; };
/** Standing: so many bounces, a change of fists, as many again the other way round, and back (pictures). */
const BOUNCE = 11, CHANGE = 6, HALF = 28;

function wheel(roll: number, lean: number, z = WHEEL_R): RollerPose { return { c: [0, 0, WHEEL_R * Math.cos((lean * Math.PI) / 180) + (z - WHEEL_R)], yaw: 0, roll, open: 0, tilt: lean }; }
/** Fists and feet told from the floor under him, carried with his body as he hops. */
function body(z: number, o: Partial<RollerPose> & { L?: V3; R?: V3; fl?: Foot; fr?: Foot; x?: number }): RollerPose {
  const up = z - 33, air = Math.max(0, z - 37), foot = (f: Foot, s: number): Foot => (air > 0.5 ? { p: [f.p[0] * 0.7 - 4, f.p[1] * 0.8, Math.max(f.p[2], air + 3 + s)], yaw: f.yaw, dip: 42 } : f), x = o.x ?? 0;
  const L = o.L ?? guard(1), R = o.R ?? guard(-1), FEET = stance();
  return { c: [x, 0, z], yaw: 0, roll: 0, open: 1, dip: 6, twist: SHOULDER, look: [1, 0, -0.15], ...o, fistL: [L[0] + x, L[1], L[2] + up], fistR: [R[0] + x, R[1], R[2] + up], footL: foot(o.fl ?? FEET[0], 0), footR: foot(o.fr ?? FEET[1], 2) };
}
/** His blows: the right, the left and so on; the third and the sixth come from under, with all of him behind them. */
function punch(f: number): RollerPose {
  const arm = (e: number): V3 => {
    let v = guard(e);
    // (as the one strikes, the other is drawn back to his side: never two fists before him at once)
    HITS.forEach((h, i) => { const d = f - h; if ((i % 2 ? 1 : -1) !== e && d > -2.5 && d < 4.5) v = lerp3(v, [-8, e * 23, e > 0 ? 27 : 20], d <= 0 ? ease((d + 2.5) / 2.3) : 1 - ease((d - 1.6) / 2.6)); });
    HITS.forEach((h, i) => {
      if ((i % 2 ? 1 : -1) !== e) return;
      const d = f - h, big = i === 2 || i === 5, out: V3 = big ? [46, e * 1.5, 55] : [49, e * 3.5, 35 + (i % 3) * 3], back: V3 = big ? [-8, e * 14, 16] : [-3, e * 14, 31];
      if (d > -4 && d <= -1) v = lerp3(v, back, i ? ease((d + 4) / 2.6) : ease((d + 3) / 1.8)); else if (d > -1 && d <= 0) v = lerp3(back, out, d + 1); else if (d > 0 && d < 4) v = lerp3(out, v, ease((d - (big ? 1.2 : 0.3)) / 2.6));
    });
    return v;
  };
  const FEET = stance(); let rest = 1, twist = 0, dip = 8, z = 33, x = 0, side = 0, near = 99;
  HITS.forEach((h, i) => {
    const e = i % 2 ? 1 : -1, d = f - h, big = i === 2 || i === 5; if (Math.abs(d) < near) { near = Math.abs(d); side = e; }
    if (d > -4 && d < 3.6) { rest = Math.min(rest, d <= 0 ? 1 - ease((d + 3) / 2) : ease(d / 3.6)); const k = d <= -1 ? -30 * (i ? ease((d + 4) / 2.6) : ease((d + 3) / 1.8)) : d <= 0 ? -30 + 62 * (d + 1) : 32 * (1 - ease(d / 3.6)); twist += -e * k * (big ? 1.15 : 0.75); x += d <= -1 ? -3 * ease((d + 4) / 3) : d <= 0 ? -3 + 11 * (d + 1) : 8 * (1 - ease(d / 3.6)); if (big) { dip += d < -1 ? 14 * ease((d + 4) / 2.6) : -24 * (1 - ease(d / 3.6)); z += d < -1 ? -6 * ease((d + 4) / 2.6) : 9 * (1 - ease((d - 0.6) / 3)); } }
  });
  if (f > 25.5) { const k = ease((f - 25.5) / 3); side = k > 0.5 ? 0 : side; }
  const st = (e: number): Foot => (side === 0 ? FEET[e > 0 ? 0 : 1] : e !== side ? { p: [9, e * 5, 0], yaw: 0 } : { p: [-13, e * 7, 6.5], yaw: 0, dip: 46 });
  return body(z, { x, dip, twist: twist + SHOULDER * rest, L: arm(1), R: arm(-1), fl: st(1), fr: st(-1) });
}
/** He stands as a boxer does: light on his blades, a bounce every five or six pictures, his weight from one foot to the other; now and then a hop, and the other fist is the high one. */
function stand(i: number, before: boolean): RollerPose {
  const lead = i < HALF || before ? 1 : -1, n = i % HALF, k = n - (HALF - CHANGE), t = (n / BOUNCE) * 2 * Math.PI * 2, b = Math.abs(Math.sin(t / 2)), sway = Math.sin(t / 2);
  if (k < 0) {
    const live = Math.min(1, (HALF - CHANGE - n) / 2, (n + 1) / 2), q = (e: number): V3 => { const g = guard(e, lead), h = e === lead; return [g[0] + (h ? 1.6 : -1.2) * sway * live, g[1], g[2] + (h ? -1.5 : 1.3) * b * live]; };
    const [fl, fr] = stance(lead), up = (f: Foot, e: number): Foot => (e !== lead && b * live > 0.35 ? { ...f, p: [f.p[0], f.p[1], 2.4 * b * live], dip: 16 * b * live } : f);
    return { ...body(33 + 3.4 * b * live, { fl: up(fl, 1), fr: up(fr, -1), dip: 6 + 2 * sway * live, twist: lead * (SHOULDER + 5 * sway * live) }), fistL: q(1), fistR: q(-1), look: [1, 0.2 * Math.sin((i / 56) * 2 * Math.PI), -0.12] };
  }
  if (before) {
    // (a feint: down, up, and the high fist out and back)
    const j = [0.1, 0.7, 1, 0.75, 0.35, 0.1][k], z = 33 + [-2.5, 2, 4.5, 3, 0, -1.5][k], q = (e: number): V3 => { const g = guard(e); return e > 0 ? [g[0] + 15 * j, g[1] - 5 * j, g[2] - 2 * j] : [g[0] - 5 * j, g[1], g[2] + 2 * j]; }, [fl, fr] = stance();
    return { ...body(33, { dip: 7 + 5 * j, twist: SHOULDER - 14 * j, fl, fr: { ...fr, p: [fr.p[0], fr.p[1], 5 * j], dip: 34 * j } }), c: [3 * j, 0, z], fistL: q(1), fistR: q(-1) };
  }
  // (the change: down, a hop, and round: the high fist comes back low and wide, the low one goes up past his eye, before him; the feet cross in the air)
  const u = (k + 1) / (CHANGE + 0.5), w = ease(u), arc = Math.sin(u * Math.PI), z = 33 + [-3, 3, 8, 7, 1, -2.5][k], move = (e: number): V3 => { const a = guard(e, lead), z0 = guard(e, -lead), p = lerp3(a, z0, w); return e === lead ? [p[0] - 5 * arc, p[1] + e * 9 * arc, p[2]] : [p[0] + 8 * arc, p[1] - e * 5 * arc, p[2]]; };
  const A = stance(lead), B = stance(-lead), go = (j: 0 | 1): Foot => ({ p: at3(lerp3(A[j].p, B[j].p, w), [0, 0, 1], z > 34 ? z - 32 : 0), yaw: (A[j].yaw ?? 0) + ((B[j].yaw ?? 0) - (A[j].yaw ?? 0)) * w, dip: z > 34 ? 24 : 0 });
  return { c: [0, 0, z], yaw: 0, roll: 0, open: 1, dip: 6 + (k === 0 || k === 5 ? 6 : 0), twist: lead * SHOULDER * (1 - 2 * w), look: [1, 0, -0.12], fistL: move(1), fistR: move(-1), footL: go(0), footR: go(1) };
}
const OPEN_Z = flow([[0, 34], [1, 45], [2.5, 53], [4, 47], [5, 36], [6, 28.5], [7, 31], [8, 33]]), FOLD_Z = flow([[0, 28], [1, 33], [2, 44], [3.5, 43], [5, 31], [6, 28]]);
/** `side`: the side he is seen from. */
export function rollerAt(list: keyof typeof LISTS, i: number, lean = 0, side = 'side'): RollerPose { const q = poseAt(list, i, lean, BEFORE.includes(side)); return RIGHT_HIGH.includes(side) && list !== 'roll' && list !== 'down' ? mirrored(q) : q; }
function poseAt(list: keyof typeof LISTS, i: number, lean: number, before: boolean): RollerPose {
  if (list === 'roll') return wheel((180 * i) / LISTS.roll, lean);
  if (list === 'punch') return punch(i);
  if (list === 'stand') return stand(i, before);
  if (list === 'open' || list === 'openr') {
    const [z] = OPEN_Z(i + 0.5), o = ease((i + 0.6) / 3.6), k = list === 'openr' ? 180 * (1 - ease((i + 0.6) / 4.6)) : 0, q = body(z, { open: o, dip: 4 + 14 * ease((i - 3.5) / 3) * (1 - ease((i - 5.6) / 2)) }), F = frame([0, 0, 0], k), T = (v: V3): V3 => at3([0, 0, 0], F.f, v[0], F.l, v[1], [0, 0, 1], v[2]);
    return { ...q, yaw: k, fistL: T(q.fistL as V3), fistR: T(q.fistR as V3), footL: { ...(q.footL as Foot), p: T((q.footL as Foot).p), yaw: ((q.footL as Foot).yaw ?? 0) + k }, footR: { ...(q.footR as Foot), p: T((q.footR as Foot).p), yaw: ((q.footR as Foot).yaw ?? 0) + k }, look: undefined };
  }
  if (list === 'fold') { const [z] = FOLD_Z(i + 0.5), o = 1 - ease((i - 0.4) / 3.6); return { ...body(z, { open: o, dip: 10 * o }), look: undefined }; }
  // (his time up: he folds, wobbles, tips over on his nut's side and his eye goes out)
  if (i < 5) return poseAt('fold', i, 0, false);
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
