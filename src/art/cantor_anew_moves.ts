// HIS MOVES, WITH THE WHOLE BODY (the Cantor painted again, art/cantor_anew.ts): every time, reach and number as art/cantor.ts has it
// (CANTOR_WALK, CANTOR_STRIKE, CANTOR_SHOUT, CANTOR_COPIES, CANTOR_ROCKFALL, CANTOR_DIE: the game's rules read those); only how he gets there is new:
//   THE STRIKE: the staff heaved to the sky in both hands, he goes up on his toes and arches back; HELD; two frames, and all his length lies in the lunge.
//   THE SHOUT: a breath that bends him backward and opens his pipes; HELD; then he is bent over his knees and the nine of them are laid at you like guns.
//   THE COPIES: the bell rung three times over his head, his hips thrown under each stroke.
//   THE ROCKFALL: the staff rammed into the rock and left standing there, both his arms thrown UP to the rim.
//   HIS DEATH: bent back round one note; the pipes go from the outside in; his robe goes to ribbons; the bell rolls on alone.
import { CANTOR, CANTOR_BODY, CANTOR_COPIES, CANTOR_DIE, CANTOR_REEL_LONG, CANTOR_REST, CANTOR_ROCKFALL, CANTOR_SHOUT, CANTOR_STAND_LONG, CANTOR_STRIKE, CANTOR_WALK, FOOT0, G0, HAND0, LHAND0, STAFF_LONG, byCurves, carried, curve, curve3, holding, offShoulder, planted, staffOf } from './cantor';
import { momentOf } from './new_mobs3';
import type { Mob, MobMove, Moment } from './new_mobs3';
import { LOOK0, bellAt, paintAnew } from './cantor_anew';
import type { AnewPicture, Look } from './cantor_anew';
import type { Stage } from './skin';
import type { WuSide } from './warrior_up';
import { add, dot, heading, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Motion, Posed, V3 } from './skeleton';

const B = CANTOR_BODY, R = CANTOR_REST, D = Math.PI / 180;
type P = Partial<Bones>;
type Track = ReadonlyArray<readonly [number, number]>;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => { const v = clamp01(k); return v * v * (3 - 2 * v); };
const whole = (p: P): Posed => ({ ...R, ...p }) as Posed;
/** His stand's first moment: what every move begins and ends in. */
const Q0 = CANTOR.stand.motion.keys[0].pose as P;
const q0 = (k: keyof Bones): number => (Q0[k] as number | undefined) ?? (R[k] as number);
const c = (pts: Track): ((t: number) => number) => curve(pts);
const ring = (tau: number, k: number): number => (tau < 0 ? 0 : k * Math.exp(-tau * 3.4) * Math.sin(tau * 24));

// =============================================================================================
// THE STRIKE
/** When he lets go of the held height: two frames before the blow. */
export const STRIKE_LET = 0.92;
/** Where the staff's head is at the blow: the bell, flung out before it and to its right, comes down on the spot the game strikes. */
const HEAD_HIT: V3 = [95, -2, 9.5];
function strike(): Motion {
  const { long, warn, hit, freeze, skid } = CANTOR_STRIKE, H1 = hit + freeze, G = STRIKE_LET;
  const px = c([[0, 0], [0.14, -3], [warn, -6], [G, -9], [hit, 27], [H1, 27], [skid, 30], [1.5, 28], [1.86, 6], [long, 0]]);
  const pz = c([[0, 0], [0.14, -7], [warn, 4.5], [G, 6], [hit, -15], [H1, -15.5], [skid, -15], [1.5, -13], [1.86, -3], [long, 0]]);
  const pitch = c([[0, 0], [0.14, 10], [warn, -6], [G, -9], [0.955, 6], [hit, 27], [H1, 28], [skid, 29], [1.5, 25], [1.86, 6], [long, 0]]);
  const bend = c([[0, 0], [0.14, 14], [warn, -10], [G, -15], [0.96, 4], [hit, 27], [H1, 28], [skid, 29], [1.5, 24], [1.86, 4], [long, 0]]);
  const up = c([[0, 0], [0.14, -8], [warn, 14], [G, 16], [hit, 6], [H1, 7], [skid, 7], [1.5, 7], [1.86, 4], [long, 0]]);
  const turn = c([[0, 0], [warn, -q0('faceTurn')], [1.9, -q0('faceTurn')], [long, 0]]);
  const lfx = c([[0, 0], [G, 0], [hit, 40], [1.52, 40], [1.88, 0], [long, 0]]);
  const lfz = c([[0, 0], [G, 0], [0.95, 9], [hit, 0], [1.52, 0], [1.7, 8], [1.88, 0], [long, 0]]);
  // (up on his toes as he stands to his full height; his back foot's heel off the rock as he lies in the lunge)
  const toe = c([[0, 0], [0.2, 0], [warn, 24], [G, 28], [hit, 0], [long, 0]]);
  const rtoe = c([[0, 0], [0.2, 0], [warn, 24], [G, 28], [hit, 44], [1.5, 40], [1.8, 0], [long, 0]]);
  const draw = c([[0, q0('draw')], [warn, 0.6], [G, 0.8], [hit, 1], [H1, 1], [1.4, 0.55], [long, q0('draw')]]);
  const shiver = (t: number): number => (t > warn && t < G ? Math.sin((t - warn) * 60) * smooth((t - warn) / 0.3) : 0);
  const body = (t: number): P => ({
    px: px(t), pz: R.pz + pz(t) + 0.5 * shiver(t), pitch: R.pitch + pitch(t), bend: R.bend + bend(t), py: q0('py'), roll: q0('roll'),
    faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t),
    lfx: R.lfx + lfx(t), lfz: lfz(t), lfp: toe(t), rfp: rtoe(t),
    lhx: LHAND0[0], lhy: LHAND0[1], lhz: LHAND0[2], draw: draw(t),
  });
  const OVER: V3 = [4, 7, 32], LOW: V3 = [27, 4, 5];
  const hand = curve3([[0, HAND0], [0.14, [11, 0, -14]], [warn, OVER], [G, [1, 7, 33]]]);
  const headHit = solve(B, whole(body(hit)));
  const Hh = offShoulder(headHit, false, LOW);
  const Uh = norm(sub(HEAD_HIT, Hh)), Rh = len(sub(HEAD_HIT, Hh));
  const elUp = c([[0, 90], [0.14, 86], [warn, 95], [G, 105]]);
  const reach = c([[0, STAFF_LONG - G0], [0.14, 40], [0.36, 72], [warn, 84], [G, 84]]);
  const left = c([[0, 0], [0.12, 1], [1.5, 1], [1.8, 0], [long, 0]]);
  const elHit = Math.asin(Uh[2]) / D, az = Math.atan2(Uh[1], Uh[0]) / D;
  return { hit, keys: byCurves(long, 30, (t) => {
    const b = body(t), s = solve(B, whole(b));
    let H: V3, U: V3, G1: number;
    if (t < G) { H = offShoulder(s, false, hand(t)); U = heading(az * smooth(t / warn), elUp(t) + 1.1 * shiver(t)); G1 = STAFF_LONG - reach(t); }
    else if (t < hit) { const k = ((t - G) / (hit - G)) ** 1.5; H = offShoulder(s, false, lerp3([1, 7, 33], LOW, k)); U = heading(az, 105 + (elHit - 105) * k); G1 = STAFF_LONG - (84 + (Rh - 84) * k); }
    else if (t <= H1) { H = Hh; U = Uh; G1 = STAFF_LONG - Rh; }
    else {
      const k = smooth((t - 1.5) / 0.42);
      H = lerp3(offShoulder(s, false, LOW), offShoulder(s, false, HAND0), smooth((t - 1.45) / 0.6));
      const r2 = Rh + (STAFF_LONG - G0 - Rh) * smooth((t - 1.62) / 0.56);
      const hd = add(HEAD_HIT, [5 * smooth((t - H1) / 0.15), 0, 0]);
      U = norm(lerp3(norm(sub(hd, H)), [0, 0, 1], k));
      G1 = STAFF_LONG - r2;
      // (its foot never under the floor)
      const f = H[2] - U[2] * G1;
      if (f < 0) H = add(H, [0, 0, -f]);
    }
    return holding(b, H, U, G1, left(t), Math.max(1.5, G1 - 10));
  }) };
}

// =============================================================================================
// THE SHOUT
function shout(): Motion {
  const { long, warn, lunge, hit } = CANTOR_SHOUT, G = 0.92;
  void lunge;
  const px = c([[0, 0], [warn, -13], [G, -18], [hit, 18], [1.12, 19], [1.44, 20], [1.5, 15], [1.8, 5], [long, 0]]);
  const pz = c([[0, 0], [warn, 2], [G, 1], [hit, -14], [1.12, -16], [1.5, -14], [1.8, -4], [long, 0]]);
  const pitch = c([[0, 0], [warn, -12], [G, -19], [hit, 31], [1.12, 33], [1.44, 32], [1.52, 22], [1.8, 6], [long, 0]]);
  const bend = c([[0, 0], [warn, -26], [G, -37], [hit, 33], [1.12, 36], [1.44, 35], [1.52, 24], [1.8, 5], [long, 0]]);
  const up = c([[0, 0], [warn, 26], [G, 34], [hit, 7], [1.12, 9], [1.44, 9], [1.8, 4], [long, 0]]);
  const turn = c([[0, 0], [0.3, -q0('faceTurn')], [1.8, -q0('faceTurn')], [long, 0]]);
  const lfx = c([[0, 0], [G, 0], [hit, 30], [1.6, 30], [1.88, 0], [long, 0]]);
  const lfz = c([[0, 0], [G, 0], [0.95, 8], [hit, 0], [1.6, 0], [1.74, 7], [1.88, 0], [long, 0]]);
  const rtoe = c([[0, 0], [G, 0], [hit, 34], [1.5, 34], [1.8, 0], [long, 0]]);
  const draw = c([[0, q0('draw')], [0.15, 0.4], [warn, 0.7], [G, 0.8], [hit, 1.2], [1.35, 1.1], [1.6, 0.5], [long, q0('draw')]]);
  // his left arm swept up and back as he fills; then thrown back behind him
  const lh = curve3([[0, LHAND0], [0.34, [12, 14, 6]], [warn, [-6, 20, 19]], [G, [-10, 20, 21]], [hit, [-10, 19, 13]], [1.4, [-12, 18, 15]], [1.8, [8, 6, 0]], [long, LHAND0]]);
  const rh = curve3([[0, HAND0], [warn, [9, -10, -8]], [G, [11, -10, -6]], [hit, [6, -14, 8]], [1.4, [4, -14, 8]], [1.8, [4, -10, -10]], [long, HAND0]]);
  const F: V3 = [FOOT0[0] + 2, FOOT0[1] - 6, 0];
  const shiver = (t: number): number => (t > warn && t < G ? Math.sin((t - warn) * 58) * smooth((t - warn) / 0.3) : t >= hit && t < 1.44 ? 1.3 * Math.sin(t * 83) : 0);
  return { hit, keys: byCurves(long, 30, (t) => {
    const l = lh(t);
    return planted({
      px: px(t), pz: R.pz + pz(t) + 0.4 * shiver(t), pitch: R.pitch + pitch(t), bend: R.bend + bend(t) + 0.5 * shiver(t), py: q0('py'), roll: q0('roll'),
      faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t), lfx: R.lfx + lfx(t), lfz: lfz(t), rfp: rtoe(t),
      lhx: l[0], lhy: l[1], lhz: l[2], draw: draw(t),
    }, rh(t), lerp3(FOOT0, F, smooth(t / 0.3) * (1 - smooth((t - 1.7) / 0.4))));
  }) };
}

// =============================================================================================
// THE COPIES
function copies(): Motion {
  const { long, raise, rings } = CANTOR_COPIES;
  // (each stroke: his hips thrown one way, the staff the other; the bell strikes at the end of it)
  const beat = c([[0, 0], [raise - 0.05, -0.8], [rings[0], 1], [0.665, -0.9], [rings[1], 1.1], [0.89, -1], [rings[2], 1.3], [1.2, 0.5], [1.5, 0], [long, 0]]);
  const pz = c([[0, 0], [0.16, -6], [raise, 5], [1.05, 5], [1.35, 1], [long, 0]]);
  const pitch = c([[0, 0], [0.16, 6], [raise, -5], [1.05, -6], [1.6, -1], [long, 0]]);
  const bend = c([[0, 0], [0.16, 9], [raise, -11], [1.05, -13], [1.6, -1], [long, 0]]);
  const up = c([[0, 0], [raise, 24], [1.1, 28], [1.6, 4], [long, 0]]);
  const turn = c([[0, 0], [raise, -q0('faceTurn')], [1.7, -q0('faceTurn')], [long, 0]]);
  const draw = c([[0, q0('draw')], [raise, 0.6], [0.55, 1], [1.15, 0.9], [1.6, 0.4], [long, q0('draw')]]);
  const lh = curve3([[0, LHAND0], [0.16, [10, 4, -10]], [raise, [6, 13, 18]], [1.1, [5, 14, 21]], [1.8, [10, 6, -2]], [long, LHAND0]]);
  const rh = curve3([[0, HAND0], [0.16, [9, -8, -9]], [raise, [6, -3, 32]], [1.1, [6, -3, 33]], [1.6, [7, -7, 4]], [long, HAND0]]);
  const hold = c([[0, G0], [0.12, G0 - 2], [raise, 16], [1.15, 16], [1.7, G0], [long, G0]]);
  const el = c([[0, 90], [raise, 86], [1.2, 86], [1.7, 90], [long, 90]]);
  return { keys: byCurves(long, 30, (t) => {
    const l = lh(t), k = beat(t);
    const b: P = {
      py: q0('py') + 5 * k, pz: R.pz + pz(t) - 1.6 * Math.abs(k), pitch: R.pitch + pitch(t), bend: R.bend + bend(t), roll: q0('roll') - 6 * k, side: 9 * k, twist: -10 * k,
      faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t), lhx: l[0], lhy: l[1] + 2 * k, lhz: l[2], draw: draw(t),
    };
    const u = norm([Math.cos(el(t) * D), 0.36 * k, 1]);
    return carried(b, rh(t), u, hold(t));
  }) };
}

// =============================================================================================
// THE ROCKFALL
/** Between these his hand is off the staff: it stands by itself, rammed into the rock. */
export const ALONE = [0.5, 2.3] as const;
const RAM: V3 = [FOOT0[0] + 6, FOOT0[1] - 2, -2.5];
function rockfall(): Motion {
  const { long, plant, sing, hush } = CANTOR_ROCKFALL;
  const pz = c([[0, 0], [0.24, 5], [plant, -14], [0.5, -14], [sing, 4], [hush, 5.5], [2.2, -1], [long, 0]]);
  const px = c([[0, 0], [0.24, -3], [plant, 5], [0.5, 5], [sing, -4], [hush, -5], [2.2, 0], [long, 0]]);
  const pitch = c([[0, 0], [0.24, -5], [plant, 18], [0.5, 18], [sing, -8], [hush, -10], [2.2, 4], [long, 0]]);
  const bend = c([[0, 0], [0.24, -11], [plant, 22], [0.5, 22], [sing, -16], [hush, -20], [2.2, 3], [long, 0]]);
  const up = c([[0, 0], [0.24, 8], [plant, -4], [0.5, 0], [sing, 46], [hush, 50], [2.2, 4], [long, 0]]);
  const turn = c([[0, 0], [plant, -q0('faceTurn')], [2.3, -q0('faceTurn')], [long, 0]]);
  const draw = c([[0, q0('draw')], [plant, 0.6], [sing, 1.05], [hush, 1.05], [2.2, 0.4], [long, q0('draw')]]);
  // both arms up to the rim: up, never out
  const lh = curve3([[0, LHAND0], [0.5, [16, 8, -6]], [sing, [9, 5, 30]], [1.3, [6, 8, 33]], [hush, [4, 9, 34]], [2.2, [12, 5, 2]], [long, LHAND0]]);
  const rh = curve3([[0.5, [16, -8, -6]], [sing, [9, -5, 30]], [1.3, [6, -8, 33]], [hush, [4, -9, 34]], [2.2, [8, -8, 0]], [2.3, HAND0], [long, HAND0]]);
  const lift = c([[0, 0], [0.24, 18], [plant, RAM[2]]]);
  const shiver = (t: number): number => (t > sing && t < hush ? Math.sin((t - sing) * 52) * Math.min(1, (t - sing) / 0.2) : 0);
  return { keys: byCurves(long, 30, (t) => {
    const l = lh(t);
    const b: P = {
      px: px(t), pz: R.pz + pz(t) + 0.4 * shiver(t), pitch: R.pitch + pitch(t), bend: R.bend + bend(t), py: q0('py'), roll: q0('roll'),
      faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t) + 1.4 * shiver(t),
      lhx: l[0], lhy: l[1], lhz: l[2] + 0.6 * shiver(t), draw: draw(t),
    };
    if (t <= ALONE[0]) {
      const k = smooth(t / 0.24);
      const F: V3 = [FOOT0[0] + (RAM[0] - FOOT0[0]) * k, FOOT0[1] + (RAM[1] - FOOT0[1]) * k, t <= plant ? lift(t) : RAM[2]];
      const s = solve(B, whole(b));
      const G = t < 0.24 ? G0 + 4 * k : clamp01((t - 0.24) / 0.16) * -4 + G0 + 4;
      void s;
      return holding(b, add(F, [0, 0, G]), [0, 0, 1], G, smooth(t / 0.16), G - 10);
    }
    if (t < ALONE[1]) { const r = rh(t); return { ...b, rhIn: 0, rhx: r[0], rhy: r[1], rhz: r[2] + 0.6 * shiver(t) }; }
    // (he takes it up again, and stands it beside him)
    const k = smooth((t - ALONE[1]) / (long - ALONE[1]));
    const F = lerp3(RAM, FOOT0, k);
    return holding(b, add(F, [0, 0, G0 - RAM[2] * (1 - k)]), [0, 0, 1], G0 - RAM[2] * (1 - k));
  }) };
}
/** (from grip to air and back in a few frames, not in one: his right hand's way off the staff and to it) */

// =============================================================================================
// STRUCK
function reel(): Motion {
  const L = CANTOR_REEL_LONG;
  const px = c([[0, 0], [0.07, -8], [0.24, -13], [0.5, -4], [L, 0]]);
  const pz = c([[0, 0], [0.07, -2], [0.24, -7], [0.5, -2], [L, 0]]);
  const pitch = c([[0, 0], [0.07, -15], [0.26, -10], [0.5, 2], [L, 0]]);
  const bend = c([[0, 0], [0.07, -22], [0.28, -12], [0.5, 4], [L, 0]]);
  const side = c([[0, 0], [0.07, 9], [0.28, -5], [0.5, 0], [L, 0]]);
  const up = c([[0, 0], [0.07, 36], [0.26, 14], [0.5, -2], [L, 0]]);
  const turn = c([[0, 0], [0.07, 22], [0.3, -14], [0.55, -9], [L, 0]]);
  const rfx = c([[0, 0], [0.03, 0], [0.17, -17], [0.36, -17], [0.58, 0], [L, 0]]);
  const rfz = c([[0, 0], [0.03, 0], [0.1, 6], [0.17, 0], [0.36, 0], [0.47, 5], [0.58, 0], [L, 0]]);
  const lh = curve3([[0, LHAND0], [0.07, [4, 14, 20]], [0.3, [10, 10, 6]], [L, LHAND0]]);
  const rh = curve3([[0, HAND0], [0.07, [7, -12, -6]], [0.3, [9, -10, -9]], [L, HAND0]]);
  const draw = c([[0, q0('draw')], [0.04, 1], [0.3, 0.5], [L, q0('draw')]]);
  return { keys: byCurves(L, 30, (t) => {
    const l = lh(t);
    return planted({ px: px(t), pz: R.pz + pz(t), pitch: R.pitch + pitch(t), bend: R.bend + bend(t), side: side(t), py: q0('py'), roll: q0('roll'), faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t), rfx: R.rfx + rfx(t), rfz: rfz(t), lhx: l[0], lhy: l[1], lhz: l[2], draw: draw(t) }, rh(t));
  }) };
}

// =============================================================================================
// HIS DEATH
function die(): Motion {
  const { long, scream, shatter } = CANTOR_DIE;
  const pitch = c([[0, 0], [0.08, 10], [scream, -8], [0.9, -13], [shatter, -17], [long, -17]]);
  const bend = c([[0, 0], [0.08, 14], [scream, -16], [0.9, -26], [shatter, -32], [long, -32]]);
  const up = c([[0, 0], [scream, 38], [0.9, 46], [shatter, 50], [long, 50]]);
  const turn = c([[0, 0], [scream, -q0('faceTurn')], [long, -q0('faceTurn')]]);
  const pz = c([[0, 0], [0.08, -8], [scream, 1], [shatter, 2], [long, 2]]);
  const px = c([[0, 0], [scream, -4], [shatter, -9], [long, -9]]);
  const lh = curve3([[0, LHAND0], [0.08, [14, 4, -8]], [scream, [4, 14, 26]], [shatter, [-2, 14, 31]], [long, [-2, 14, 31]]]);
  const rh = curve3([[0, HAND0], [scream, [9, -12, -2]], [shatter, [12, -12, 4]], [long, [12, -12, 4]]]);
  const shake = (t: number): number => (t > scream && t < shatter ? Math.sin(t * 57) * (0.4 + 1.3 * clamp01((t - scream) / 1.0)) : 0);
  return { keys: byCurves(long, 30, (t) => {
    const l = lh(t);
    return planted({ px: px(t), pz: R.pz + pz(t) + 0.5 * shake(t), pitch: R.pitch + pitch(t), bend: R.bend + bend(t) + 0.8 * shake(t), py: q0('py'), roll: q0('roll') + shake(t), faceUp: q0('faceUp') + up(t), faceTurn: q0('faceTurn') + turn(t) + 2 * shake(t), lhx: l[0], lhy: l[1], lhz: l[2] + shake(t), draw: t < 0.1 ? q0('draw') + (1.1 - q0('draw')) * (t / 0.1) : 1.1 }, rh(t));
  }) };
}

// =============================================================================================
// THE PROCESSION: today's own feet and staff; his weight goes down onto the staff as it is set down, and up over it
function walk(): Motion {
  const T = CANTOR_WALK.frames / CANTOR_WALK.fps, old = CANTOR.walk.motion.keys;
  return { loop: 0, keys: old.map((k) => {
    const a = (k.at / T) * Math.PI * 2, on = Math.max(0, Math.cos(((k.at - CANTOR_WALK.plant) / T) * Math.PI * 2));
    const p = k.pose as P;
    return { ...k, pose: { ...p, pz: (p.pz ?? R.pz) + 1.5 * Math.cos(2 * a) - 2.4 * on * on, roll: (p.roll ?? 0) * 1.5, bend: (p.bend ?? 0) + 5 * on * on - 1.5, pitch: (p.pitch ?? 0) + 2.5 * on * on, faceUp: (p.faceUp ?? 0) - 5 * on * on + 1 } };
  }) };
}

const mv = (m: MobMove, motion: Motion): MobMove => ({ name: m.name, rest: m.rest, motion, ...(m.period ? { period: m.period } : {}), ...(m.ground ? { ground: m.ground } : {}) });
/** HIM, with his new moves (the same names, lengths and blows). */
export const CANTOR_NEW: Mob = {
  ...CANTOR,
  attack: mv(CANTOR.attack, strike()), walk: mv(CANTOR.walk, walk()), reel: mv(CANTOR.reel, reel()), dying: mv(CANTOR.dying, die()),
  more: { shout: mv(CANTOR.more!.shout, shout()), copies: mv(CANTOR.more!.copies, copies()), rockfall: mv(CANTOR.more!.rockfall, rockfall()) },
};

// =============================================================================================
// HOW HE IS BESIDES HIS BONES, MOVE BY MOVE
/** (after he is gone: his staff goes over to his right; the bell, off its crook, falls, bounces, rolls on before him in a bow, rocks, and tolls once more) */
export const BELL_ROLL = { land: 0.24, stop: 0.95, toll: 1.0 } as const;
let AT0: { hang: V3; down: V3 } | null = null;
function fallen(u: number, L: Look, cl: V3): Partial<Look> {
  const k = Math.min(1, (u / 0.42) ** 2), up = norm(lerp3(L.staff.up, norm([-0.55, -1, 0.03]), k - (u > 0.42 ? 0.05 * Math.sin(Math.PI * clamp01((u - 0.42) / 0.14)) : 0)));
  const foot: V3 = [L.staff.foot[0], L.staff.foot[1], L.staff.foot[2] * (1 - k) + 1.6 * k];
  AT0 ??= (() => { const b = bellAt({ staff: L.staff, swing: 0, fling: 0 }, cl); return { hang: b.hang, down: b.down }; })();
  const from = add(AT0.hang, mul(AT0.down, 5.5));
  const B0 = BELL_ROLL, r = 5.3, w = clamp01((u - B0.land * 0.5) / (B0.stop - B0.land * 0.5)), way = 1 - (1 - w) ** 2;
  const z = u < B0.land ? from[2] + (r - from[2]) * (u / B0.land) ** 2 : r + 9 * Math.max(0, Math.sin(Math.PI * Math.min(1, (u - B0.land) / 0.24))) * (u < B0.land + 0.24 ? 1 : 0);
  const a = 0.9 - 0.2 * way, at: V3 = [from[0] + 12 * Math.min(1, u / 0.24) + 26 * way, from[1] - 4 + 74 * way, z];
  const rock = u > B0.stop ? 0.5 * Math.exp(-(u - B0.stop) * 3) * Math.sin((u - B0.stop) * 19) : 0;
  const side = norm([Math.cos(a), Math.sin(a), -0.16]);
  const down = norm(lerp3(AT0.down, side, smooth(u / 0.22)));
  return { gone: true, staff: { foot, up }, loose: { at, down, roll: (78 * way) / r + rock }, clap: u > B0.toll ? 1.3 * Math.exp(-(u - B0.toll) * 3) * Math.cos((u - B0.toll) * 24) : Math.sin(u * 21) * (1 - w) };
}
const upTo = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));
const bump = (t: number, a: number, b: number, c1: number, d: number): number => upTo(t, a, b) * (1 - upTo(t, c1, d));
/** THE CROWN HAS WEIGHT: it goes where his back was a moment ago (to his left, and back), as far as so long a thing hangs behind. */
function lagOf(move: string, m: Moment): readonly [number, number] {
  const was = momentAnew(move, m.t - 0.09).s.chest[2], [cf, cl] = m.s.chest;
  const k = (v: number): number => Math.max(-0.42, Math.min(0.42, v * 0.75));
  return [k(dot(was, cl)), k(-dot(was, cf))];
}
export function lookOf(move: string, m: Moment): Look {
  const { s, q, t } = m;
  const L: Look = { ...LOOK0, t, come: m.come, lag: lagOf(move, m), sing: q.draw, staff: staffOf(s, q), flutter: t };
  const breath = Math.sin((t / CANTOR_STAND_LONG) * Math.PI * 2 - 0.4);
  const fwd: V3 = [s.hips[0][0], s.hips[0][1], 0];
  switch (move) {
    case 'stand':
      return { ...L, sing: 0.3 + 0.18 * breath, open: 0.16 + 0.16 * breath, swing: 0.1 * Math.sin((t / CANTOR_STAND_LONG) * Math.PI * 4), clap: 0.3 * Math.sin((t / CANTOR_STAND_LONG) * Math.PI * 4 - 0.8) };
    case 'walk': {
      const T = CANTOR_WALK.frames / CANTOR_WALK.fps, a = (t / T) * Math.PI * 2, tau = (((t - CANTOR_WALK.plant) % T) + T) % T;
      return { ...L, sing: 0.34 + 0.5 * Math.exp(-tau * 5), open: 0.1 + 0.25 * Math.exp(-tau * 4), shake: Math.exp(-tau * 7), swing: 0.16 * Math.sin(a * 2) + ring(tau, 0.6), clap: ring(tau - 0.03, 1.3), nod: [0.03 * Math.sin(a - 0.6), 0.03 * Math.cos(2 * a - 0.6)] };
    }
    case 'attack': {
      const S = CANTOR_STRIKE, held = bump(t, S.warn, S.warn + 0.1, STRIKE_LET - 0.02, STRIKE_LET);
      return { ...L, leftOn: t > 0.12 && t < 1.55, jaw: 0.75 * bump(t, STRIKE_LET, S.hit, 1.25, 1.6), open: 0.1 + 0.5 * held - 0.35 * bump(t, STRIKE_LET, S.hit, 1.1, 1.3), shake: 0.25 * held + (t > S.hit ? Math.exp(-(t - S.hit) * 7) : 0) + (t > 1.45 ? 0.8 * Math.exp(-(t - 1.45) * 8) : 0),
        swing: held * 0.3 * Math.sin(t * 50) + ring(t - S.hit, 0.4) + ring(t - S.hit - S.echo, 0.4), clap: held * Math.sin(t * 50 - 1) + (t >= S.hit ? Math.cos((t - S.hit) * 26) * Math.exp(-(t - S.hit) * 3) : 0),
        fling: 0.75 * bump(t, STRIKE_LET - 0.02, 0.96, 1.5, 1.8), nod: [0, 0.22 * bump(t, S.hit + 0.02, 1.1, 1.4, 1.75) - 0.12 * ring(t - S.hit, 1)] };
    }
    case 'shout': {
      const S = CANTOR_SHOUT, fill = bump(t, 0.05, S.warn, 0.93, 0.98), out = bump(t, 0.95, 1.0, 1.38, 1.5);
      return { ...L, jaw: 0.12 * fill + bump(t, 0.94, 1.0, 1.4, 1.6), open: 0.1 + 0.95 * fill + 0.45 * out, shake: 0.25 * upTo(t, S.warn, 0.9) * (t < 0.95 ? 1 : 0) + 1.2 * out + (t > S.back ? 0.8 * Math.exp(-(t - S.back) * 8) : 0),
        swing: 0.08 * Math.sin(t * 6) - 0.5 * out * Math.abs(Math.sin(t * 30)), clap: out * Math.sin(t * 34) + ring(t - S.back, 1),
        nod: [0, 0.05 * bump(t, 0.6, 0.9, 0.93, 0.975) - 0.75 * bump(t, 0.94, 0.995, 1.005, 1.06) + 0.3 * bump(t, 1.02, 1.1, 1.38, 1.62)], wind: add(mul(fwd, -11 * out), mul(fwd, 3.2 * fill * (t < 0.93 ? 1 : 0) + 7 * (t > S.back ? Math.exp(-(t - S.back) * 6) : 0))) };
    }
    case 'copies': {
      const C = CANTOR_COPIES, up = bump(t, 0.3, C.raise, 1.2, 1.6);
      const since = Math.min(...C.rings.map((r) => (t >= r ? t - r : 9)));
      const st = Math.exp(-since * 9);
      return { ...L, jaw: 0.65 * bump(t, C.raise, 0.55, 1.15, 1.5), open: 0.1 + 0.5 * up * st + 0.2 * up, shake: st, swing: up * 0.95 * Math.sin((t - C.rings[0]) * Math.PI * 2 * 4.35 + 1.3), clap: up * Math.sin((t - C.rings[0]) * Math.PI * 2 * 4.35 + 0.2) * 1.2 };
    }
    case 'rockfall': {
      const F = CANTOR_ROCKFALL, on = bump(t, F.sing - 0.1, F.sing + 0.08, F.hush, 2.15);
      const alone = t > ALONE[0] && t < ALONE[1];
      return { ...L, staff: alone ? { foot: RAM, up: norm([0, 0.012 * on * Math.sin(t * 60), 1]) } : L.staff, leftOn: t > 0.1 && t <= ALONE[0], jaw: on, open: 0.1 + 0.45 * bump(t, F.plant, F.sing, F.hush, 2.2), shake: (t > F.plant ? 0.8 * Math.exp(-(t - F.plant) * 8) : 0) + 0.9 * on,
        swing: ring(t - F.plant, 0.8) + 0.22 * on * Math.sin(t * 31), clap: ring(t - F.plant - 0.03, 1.4) + 0.8 * on * Math.sin(t * 31 - 1), wind: [0, 0, 5 * on] };
    }
    case 'reel': return { ...L, jaw: 0.55 * bump(t, 0, 0.05, 0.12, 0.42), open: 0.1 + 0.5 * Math.exp(-t * 6), shake: 2.2 * Math.exp(-t * 7), swing: ring(t, 0.7), clap: ring(t, 1.4), nod: [0.1 * Math.exp(-t * 5) * Math.sin(t * 20), -0.16 * bump(t, 0, 0.06, 0.1, 0.3)] };
    case 'dying': {
      const Dd = CANTOR_DIE;
      if (t >= Dd.shatter) return { ...L, ...fallen(t - Dd.shatter, L, s.chest[1]) };
      return { ...L, jaw: upTo(t, 0.05, 0.2) * 1.08, open: 0.1 + 0.7 * upTo(t, 0.05, Dd.scream) + 0.3 * upTo(t, 0.3, 1.0), shake: 0.5 + 1.2 * upTo(t, Dd.scream, 1.1), swing: 0.4 * Math.sin(t * 40), clap: Math.sin(t * 40 - 1),
        burst: Dd.burst.map((b) => (t >= b ? 1 : 0)), torn: upTo(t, 0.7, Dd.shatter) * 0.9, wind: [0, 0, 9 * upTo(t, 0.3, 1.2)] };
    }
  }
  return L;
}
const MOVES: Record<string, (m: Mob) => MobMove> = { stand: (m) => m.stand, walk: (m) => m.walk, attack: (m) => m.attack, reel: (m) => m.reel, dying: (m) => m.dying };
export function momentAnew(move: string, t: number): Moment { return momentOf(CANTOR_NEW, MOVES[move]?.(CANTOR_NEW) ?? CANTOR_NEW.more![move], t); }
/** The sides that see his back, and over which shoulder he looks there. */
const PEEK: Partial<Record<WuSide, 1 | -1>> = { back: 1, away: 1, backL: -1 };
/** One picture of him. */
export function anewAt(move: string, t: number, st: Stage, side?: WuSide): AnewPicture {
  const m = momentAnew(move, t), way = side ? PEEK[side] : undefined;
  // (with his back to us, once in each strike and each shout, as he fills or lifts, he looks round past his pipes; long over before the blow)
  const k = !way ? 0 : move === 'attack' ? way * bump(t, 0.02, 0.15, 0.28, 0.42) : move === 'shout' ? way * bump(t, 0.05, 0.19, 0.38, 0.54) : 0;
  return paintAnew(m.s, k ? { ...lookOf(move, m), peek: k } : lookOf(move, m), st);
}
