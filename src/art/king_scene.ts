// THE KING'S ENTRANCE, MOVING: SOMETHING SITS ON HIS CHEST. The scene by its one clock (seconds from its start), out of the pieces of
// art/king_entrance.ts. Baked by tools/bake_king_entrance.ts, played by godot/scripts/boss_cines/gking.gd. He is his fight's own figure all
// through (art/king.ts), and ends on his fight's own first picture, dot for dot in his pose.
//
//   THE CURTAINS are dragged back by no hands; faces in the folds. HE LIES THERE; the thing on him, his crown on, his sword held upright before
//   it like a king on a coin, its point on his breastplate; it turns its eyes from him to you, and goes on sitting. "Music! Music!" The bird's
//   key turns twice; its spring jumps out. The thing looks from the bird back to you. HE HEAVES: his fist comes up round its neck, and he
//   comes up out of the pillows with his whole weight, one foot down on the step, sheet and pillow flying, the thing held high at his arm's
//   length, his other hand tearing the crown off it. It runs out between his fingers as grey fog; the crown is on him, the sword is in his hand,
//   he stands there a king for one breath. Then two thin hands come over his shoulder, and a face beside his crown. He does not notice.

import { BED, BED as Bd, IN_BED, KE_CANVAS, blanket, cry, curtain, dais, frame, hipH, himBits, layGrains, posed, posts, reachTo, surface, thing, thingAt, thingFog } from './king_entrance';
import type { Face, Pose, ThingPose } from './king_entrance';
import { GOLD as OLDGOLD, ROYAL as CLOTH } from './floor19';
import { CROWN_HEAD, FOG, GOLD, KING_BODY as B, KING_REST, SWORD, crownAt, hushRiding } from './king';
import type { HushPose } from './king';
import { KING } from './king_moves';
import { hash } from './kit';
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { paintBits, posedOfMob } from './new_mobs3';
import type { Bit, Put } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import { about, add, bonesAt, cross, dot, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Key3, Posed, Skeleton, V3 } from './skeleton';
import { Px } from '../engine/px';

const D = Math.PI / 180;
const c01 = (v: number): number => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, v: number): number => {
  const k = c01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

// THE CLOCK
export const T = {
  CURTAINS: 0.4, OPEN: 1.7, LOOK: 1.9, BEG: 2.15, BIRD: 4.0, TK1: 4.28, TK2: 4.6, SPRING: 4.92, BACK: 5.25, HAND: 5.4, GRIP: 5.85, HEAVE: 6.0, HIGH: 6.24,
  TEAR: 6.42, CRUSH: 6.95, CATCH: 7.2, STAND: 7.55, HANDS: 8.0, FACE: 8.45, STEP: 9.0, FLOOR: 9.5, SINK: 9.5, FIGHT: 10.15, LONG: 10.4,
} as const;
/** Where his fight finds him, from the throne's place (his own lengths): the foot of the steps, facing down the hall. */
export const FOOT: V3 = [0, -86.22, 0];

// =============================================================================================
// THE CURTAINS

const FACES_L: Face[] = [{ s: 0.24, z: 130, w: 9.5, kind: 1 }, { s: 0.55, z: 78, w: 10.5, kind: 0 }, { s: 0.68, z: 140, w: 8, kind: 2 }];
const FACES_R: Face[] = [{ s: 0.3, z: 88, w: 10.5, kind: 2 }, { s: 0.62, z: 134, w: 9.5, kind: 1 }, { s: 0.74, z: 62, w: 8, kind: 0 }];
/** How far drawn: hauled in three pulls, each a heave and a drag, ring by ring. */
export function drawn(t: number): number {
  const u = c01((t - T.CURTAINS) / (T.OPEN - T.CURTAINS));
  return (sm(0, 0.3, u) * 0.24 + sm(0.32, 0.64, u) * 0.36 + sm(0.68, 1, u) * 0.4);
}
export function curtains(t: number): Px {
  const st = newStage();
  const k = drawn(t);
  const pull = t < T.CURTAINS ? 0 : 0.25 + 0.75 * Math.abs(Math.sin((c01((t - T.CURTAINS) / (T.OPEN - T.CURTAINS))) * Math.PI * 3)) * (1 - sm(T.OPEN - 0.1, T.OPEN + 0.2, t));
  const drag = t > T.OPEN + 0.2 ? 0 : pull * sm(T.CURTAINS - 0.05, T.CURTAINS + 0.1, t);
  // (the faces come a little further out of the cloth as it moves)
  const L = FACES_L.map((f) => ({ ...f, w: f.w * (0.94 + 0.1 * Math.sin(t * 2.1 + f.z)) }));
  const R = FACES_R.map((f) => ({ ...f, w: f.w * (0.94 + 0.1 * Math.sin(t * 1.8 + f.z)) }));
  curtain(st, { side: -1, edge: -50 * k, drag, faces: L });
  curtain(st, { side: 1, edge: 51.5 * k, drag, faces: k > 0.9 ? R.slice(0, 1) : R });
  return st.whole(null);
}

// =============================================================================================
// HIM

const HUNG = [-14, Bd.y0 - 4, Bd.mat - 1] as V3;
function lying(gasp: number, hand: V3 = HUNG, elbow: V3 = [-0.1, -0.7, 0.7]): Pose {
  let q: Pose = {
    px: -8, py: Bd.mid - 1, pz: Bd.mat + 10 - hipH, yaw: 0, pitch: -58 + 5 * gasp, roll: 0, twist: -12, bend: 4 + 3 * gasp, side: 0, hunch: 4, shrug: 0.25 * gasp,
    faceTurn: -42 - 8 * gasp, faceUp: 22 + 16 * gasp, faceTilt: 10, lfx: 40, lfy: Bd.mid, lfz: Bd.mat, rfx: 40, rfy: Bd.mid, rfz: Bd.mat, lft: 0, rft: 0, lkUp: 60, rkUp: 60, lk: 0, rk: 0,
  };
  q = reachTo(q, false, hand, elbow);
  return reachTo(q, true, [2, Bd.mid + 25, Bd.mat + 8], [-0.2, 1, 0.1]);
}
/** What the thing sits on: his breast, as it lifts with his breath. */
const SEAT = (gasp: number): V3 => [-1, Bd.mid - 1, 62 + 1.6 * gasp];
const SAT_F = norm([0.5, -0.86, 0]);
const K = 1.25;
/** Its neck from what it sits on (its own up along `u`). */
const neckOf = (c: V3, f: V3, u: V3): V3 => add(c, add(mul(f, 2.6 * K), mul(u, 15.5 * K)));

const FIST_HIGH: V3 = [-24, -44, 131];
/** THE HEAVE: up out of the pillows toward us, his weight on the foot on the step, the other knee driving over the bed's edge. */
function heaved(more: number): Pose {
  let q: Pose = {
    px: 0, py: -27, pz: 14 + 47 - hipH + 2 * more, yaw: -52, pitch: 9, roll: -5, twist: 10, bend: 6, side: -8, hunch: 4, shrug: 0.35,
    faceTurn: -78, faceUp: 30, faceTilt: -6,
    rfx: -8, rfy: -35 + B.stance, rfz: 7, rfp: 0, rft: -66, rk: -62, rkUp: 0, lfx: 27, lfy: -19 - B.stance, lfz: 27, lfp: 38, lft: -40, lk: -38, lkUp: 34,
  };
  q = reachTo(q, false, FIST_HIGH, [-0.4, 0.2, -1]);
  return reachTo(q, true, [2 + 12 * more, -40, 143 + 8 * more], [0.8, 0.2, -0.3]);
}
function standing(hand: V3, way: V3, left: V3, leftEl: V3 = [0.9, 0.3, -0.1]): Pose {
  let q: Pose = {
    px: 5, py: -29, pz: 10.5 + B.stance * 0 + 49.5 - hipH, yaw: -58, pitch: 1, roll: 0, twist: 8, bend: 2, side: 0, hunch: 3,
    faceTurn: -54, faceUp: 8, faceTilt: 0,
    lfx: 23, lfy: -25 - B.stance, lfz: 14, lft: -30, rfx: -10, rfy: -38 + B.stance, rfz: 7, rft: -84, lk: -34, rk: -78,
  };
  q = reachTo(q, false, hand, [-0.6, -0.2, -0.9]);
  q = reachTo(q, true, left, leftEl);
  return { ...q, ...aim(way) };
}
/** The way his blade points, said so that he lets it down round behind him by his right, never over his head. */
const aim = (w: V3): Pose => ({ wAz: Math.atan2(w[1], w[0]) / D - (w[1] > 0 ? 360 : 0), wEl: Math.asin(Math.max(-1, Math.min(1, w[2]))) / D });
/** His fight's own stand turned to face down the hall, at the foot of the steps. */
export function fightPose(): Pose {
  const q = { ...posedOfMob(KING, 'stand', 0) } as Posed;
  const R = (x: number, y: number): [number, number] => [y, -x];
  const st = B.stance;
  const out: Pose = { ...q };
  const [px, py] = R(q.px, q.py);
  out.px = px + FOOT[0];
  out.py = py + FOOT[1];
  out.yaw = q.yaw - 90;
  out.faceTurn = q.faceTurn - 90;
  // (a lean is measured along the scene's own axes, not his: turned a quarter to his right, his bow forward is a tip to the right)
  out.pitch = -q.roll;
  out.roll = q.pitch;
  out.bend = -q.side;
  out.side = q.bend;
  const foot = (x: number, y: number, side: number): [number, number] => {
    const [a, b] = R(x, y + side * st);
    return [a + FOOT[0], b + FOOT[1] - side * st];
  };
  [out.lfx, out.lfy] = foot(q.lfx, q.lfy, 1);
  [out.rfx, out.rfy] = foot(q.rfx, q.rfy, -1);
  out.lft = q.lft - 90;
  out.rft = q.rft - 90;
  out.lk = q.lk - 90;
  out.rk = q.rk - 90;
  // (his hands said from the floor, so that they come there from wherever they are)
  out.wAz = q.wAz - 90;
  const s = solve(B, posed({ ...q }));
  const at = (h: V3): V3 => [h[1] + FOOT[0], -h[0] + FOOT[1], h[2]];
  const turnV = (v: V3): V3 => [v[1], -v[0], v[2]];
  let w: Pose = { ...out, mixK: undefined, from: undefined, to: undefined } as Pose;
  w = reachTo(w, false, at(s.handR), turnV(sub(s.elbowR, lerp3(s.shoulderR, s.handR, 0.5))));
  return reachTo(w, true, at(s.handL), turnV(sub(s.elbowL, lerp3(s.shoulderL, s.handL, 0.5))));
}

const UPWAY = norm([-0.44, -0.2, 0.87]);
const KEYS: Key3[] = (() => {
  const neck = neckOf(SEAT(0.2), SAT_F, [0, 0, 1]);
  const grip = add(neck, [-9, -5, -1]);
  const coil = { ...lying(0.1, add(grip, [1, -1, -3]), [-0.5, -0.5, -0.6]), pitch: -62, faceUp: 20 };
  const H0 = heaved(0);
  const H1 = heaved(1);
  const up: V3 = [-31, -45, 93];
  const own: V3 = [20, -27, 121];
  const keys: Key3[] = [
    { at: 0, pose: lying(0) },
    { at: T.LOOK, pose: lying(0) },
    { at: T.BEG + 0.1, pose: lying(1) },
    { at: T.BEG + 0.75, pose: lying(0.35) },
    { at: T.BEG + 1.0, pose: lying(1) },
    { at: T.BIRD, pose: lying(0.2) },
    { at: T.HAND, pose: lying(0) },
    { at: T.GRIP - 0.12, pose: { ...lying(0.2, add(grip, [-7, -7, -3]), [-0.6, -0.5, -0.5]) } },
    { at: T.GRIP, pose: lying(0.1, grip, [-0.5, -0.5, -0.6]) },
    { at: T.HEAVE, pose: coil },
    { at: T.HIGH, pose: H0, ease: 'out' },
    { at: T.TEAR, pose: H1 },
    { at: T.CRUSH, pose: { ...H1, pz: (H1.pz as number) - 1.5, pitch: 6 } },
    // (the crown set on his own head; his right hand down onto the hilt as it falls)
    { at: T.CATCH, pose: standing([-24, -50, 92], norm([-0.3, -0.35, -0.89]), own, [1, 0.3, 0.2]) },
    { at: T.STAND, pose: standing(up, UPWAY, [31, -26, 70]) },
    { at: T.HANDS, pose: { ...standing(add(up, [0, 0, 1.5]), UPWAY, [32, -26, 69]), bend: 0, faceUp: 10 } },
    { at: T.STEP, pose: { ...standing(up, UPWAY, [31, -27, 68]), bend: 3 } },
  ];
  // DOWN THE STEPS: his right foot to the floor, his whole weight on it; the left after it; the sword let down behind him, dragged
  const F = fightPose();
  const st = B.stance;
  const A = keys[keys.length - 1].pose;
  const lifted: Pose = { ...A, px: 0, py: -42, pz: 58 - hipH, yaw: -66, bend: 5, side: 7, faceTurn: -66, rfx: -9, rfy: -56 + st, rfz: 13, rft: -86 };
  const down: Pose = { ...A, px: -4, py: -56, pz: 46 - hipH, yaw: -74, pitch: 3, roll: 8, bend: 5, side: 14, faceTurn: -76, faceUp: 4, rfx: -9, rfy: -66 + st, rfz: 0, rft: -92, lfx: 14, lfy: -30 - st, lfz: 9, lfp: 26, lft: -60, lk: -58 };
  const over: Pose = { ...F, px: 0, py: -72, pz: (F.pz as number) + 1, roll: 9, lfx: (F.lfx as number) + 1, lfy: (F.lfy as number) + 24, lfz: 9, lfp: 12, rfx: -9, rfy: -66 + st, rft: -92 };
  keys.push({ at: T.STEP + 0.26, pose: reachTo(reachTo({ ...lifted, ...aim(norm([-0.7, 0.05, 0.7])) }, false, [-36, -50, 80], [-0.7, 0.2, -0.7]), true, [29, -42, 62], [0.9, 0.3, 0]) });
  keys.push({ at: T.FLOOR, pose: reachTo(reachTo({ ...down, ...aim(norm([-0.8, 0.5, 0.2])) }, false, [-34, -60, 50], [-0.6, 0.4, -0.6]), true, [26, -62, 46], [0.9, 0.3, 0]), ease: 'in' });
  keys.push({ at: T.FLOOR + 0.35, pose: over });
  keys.push({ at: T.FLOOR + 0.58, pose: { ...F, pz: (F.pz as number) - 2.5, side: (F.side as number) + 4 }, ease: 'in' });
  // (his fight's own baked pictures of this side have his face and the Hush's turned further round to us: so they begin to turn as he settles, and the bed's
  // dust is over them as the one picture gives way to the other: boss_cines/gking.gd)
  keys.push({ at: T.FIGHT, pose: { ...F, faceTurn: -46 } });
  return keys;
})();
/** His pose at a moment; lying, he breathes: slow, caught, and let go. */
export function kingAt(t: number): Posed {
  const q = { ...bonesAt(KEYS, KING_REST, t) } as Posed;
  if (t < T.GRIP) {
    const b = Math.sin(t * 2.6) * (t > T.BEG && t < T.BIRD ? 0.4 : 1);
    q.pitch += 1.6 * b;
    q.bend += 0.8 * b;
  }
  return q;
}

// =============================================================================================
// THE THING, HIS CROWN, HIS SWORD

const TO_US: V3 = norm([0.3, -0.94, 0.16]);
const TO_HIM: V3 = norm([-0.93, -0.3, -0.1]);
const TO_BIRD: V3 = norm([0.86, -0.42, -0.3]);
const turn = (a: V3, b: V3, k: number): V3 => {
  const ang = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / D;
  return norm(about(a, norm(cross(a, b)), ang * k));
};
export function thingAtTime(t: number, s: Skeleton): ThingPose {
  let look = turn(TO_HIM, TO_US, sm(T.LOOK, T.LOOK + 0.35, t));
  if (t > T.BIRD) look = turn(TO_BIRD, TO_US, sm(T.BACK + 0.05, T.BACK + 0.3, t));
  // (his hand round its neck: it looks at that)
  const held = sm(T.GRIP - 0.03, T.GRIP + 0.06, t);
  if (t > T.GRIP - 0.1) look = turn(look, norm([-0.5, -0.85, 0.05]), sm(T.GRIP - 0.05, T.GRIP + 0.08, t) * (1 - sm(T.HEAVE, T.HIGH, t)));
  const kick = sm(T.HEAVE, T.HIGH, t) * (0.62 + 0.38 * Math.sin((t - T.HEAVE) * 17));
  const swing = sm(T.HEAVE, T.HIGH, t);
  const up = norm(lerp3([0, 0, 1], [0.12 + 0.07 * Math.sin((t - T.HIGH) * 9), 0.06, 1], swing));
  const f = SAT_F;
  const seat = SEAT(0.3 * Math.sin(t * 2.6));
  // (held: it is where his fist is)
  const c = lerp3(seat, sub(add(s.handR, mul([9, 5, 1], 1 - 0.35 * swing)), sub(neckOf([0, 0, 0], f, up), [0, 0, 0])), t > T.GRIP ? 1 : held);
  const l = cross(up, f);
  const at = (a: number, b: number, z: number): V3 => add(c, add(mul(f, a * K), add(mul(l, b * K), mul(up, z * K))));
  // its left hand high on the hilt, its right laid on his breast; held high: the left still on the hilt, the right clawing at his fingers
  const P: ThingPose = { c, f, look, up, k: K, handL: add(swordFree(t, c, f, l).pommel, [0, 0, -9]), handR: lerp3(at(8, -9, 4), add(s.handR, [-2, -5, 5]), Math.max(swing, held * 0.7)), kick, squeeze: held };
  return P;
}
/** His sword while it is not in his hand: upright before the thing, its point on his breastplate; hanging from its hand as it is held up; falling to his own. */
function swordFree(t: number, c: V3, f: V3, l: V3): { pommel: V3; way: V3 } {
  const stood = add(c, add(mul(f, 14), mul(l, 11.5)));
  const top: V3 = [stood[0], stood[1], stood[2] + SWORD.pommel + SWORD.guard + SWORD.blade - 3];
  const hung = sm(T.HEAVE, T.HIGH, t);
  const way0: V3 = norm([-0.03, 0.02, -1]);
  const way1 = norm([-0.2 + 0.12 * Math.sin((t - T.HIGH) * 7), -0.18, -1]);
  const hand1 = add(c, add(mul(l, 11 * K), add(mul(f, 9), [0, 0, 6 * K])));
  let p = lerp3(top, add(hand1, [0, 0, 8]), hung);
  if (t > T.CRUSH) {
    const k = c01((t - T.CRUSH) / (T.CATCH - T.CRUSH));
    const s = solve(B, kingAt(T.CATCH));
    p = lerp3(add(hand1, [0, 0, 8]), add(s.handR, mul(s.point, -SWORD.pommel)), k * k);
  }
  return { pommel: p, way: norm(lerp3(way0, way1, hung)) };
}
const flatTo = (st: Stage, way: V3): V3 => norm(cross(way, st.eye), [1, 0, 0]);

/** The great hand closed round its neck. */
function grip(put: Put, s: Skeleton, neck: V3, u: V3, gone: number): void {
  const from0 = sub(s.handR, neck);
  const from = norm(sub(from0, mul(u, dot(from0, u))), [-1, 0, 0]);
  const side = cross(u, from);
  const R = 7.2 * (1 - 0.42 * gone);
  const ring = (id: string, z: number, a0: number, a1: number, r: number): void => {
    let prev: V3 | null = null;
    for (let j = 0; j <= 5; j++) {
      const a = (a0 + ((a1 - a0) * j) / 5) * D;
      const p = add(neck, add(mul(u, z - 0.25 * j), add(mul(from, Math.cos(a) * R), mul(side, Math.sin(a) * R))));
      if (prev) put(id, id, { k: 'rod', a: prev, b: p, ra: r, rb: r * 0.92, ramp: GOLD });
      prev = p;
    }
  };
  put('grip', 'grip', { k: 'ball', c: add(neck, mul(from, R - 0.3)), ax: [mul(from, 3), mul(side, 5), mul(u, 5.8)], skin: GOLD });
  for (let i = 0; i < 4; i++) ring(`grip${i}`, 4.4 - i * 3, 22, 192, 1.75);
  ring('thumb', 2.6, -20, -150, 2);
}

/** One picture's worth of him and it, on a stage; what flies of grains. */
export interface Drawn { bits: Bit[]; grains: [V3, string, number][]; s: Skeleton }
export function bodies(st: Stage, t: number): Drawn {
  const q = kingAt(t);
  const bed = t < T.HEAVE;
  const s = solve(B, q);
  const P = thingAtTime(t, s);
  const A = thingAt(P);
  const own = t >= T.CATCH - 1e-6;
  // (the crown: on it; in his left hand; on him)
  const torn = sm(T.HIGH, T.TEAR, t);
  const onHim = t >= T.CATCH + 0.06;
  const W = swordFree(t, P.c, P.f, cross(P.up ?? [0, 0, 1], P.f));
  if (t >= T.HANDS - 0.01 || own) {
    // (his blade's flat kept to us as he raises it, going over to his fight's own way as he lets it down)
    let best = -1;
    const roll0 = q.wRoll;
    let r = 0;
    for (let k = -90; k < 90; k += 3) {
      const z = solve(B, { ...q, wRoll: k } as Posed);
      const flat = Math.abs(dot(norm(cross(z.point, z.across)), st.eye));
      if (flat > best + 1e-4) {
        best = flat;
        r = k;
      }
    }
    q.wRoll = mix(r, roll0, sm(T.STEP + 0.2, T.FIGHT - 0.1, t));
  }
  const climb = sm(T.HANDS, T.FACE + 0.35, t);
  const say = {
    dropped: () => (own ? null : { pommel: W.pommel, way: W.way, across: flatTo(st, W.way) }),
    crown: () => (onHim ? null : ('away' as const)),
    hush: () => (t >= T.HANDS ? climbing(solve(B, q), t, climb) : null),
  };
  const hold = t > T.GRIP - 0.06 && t < T.CATCH;
  // (what sways on him by his fight's own beat, come round to its start as his fight begins)
  const H = himBits(st, q, t < T.CATCH ? t : t - T.FIGHT, say, (p) => (bed ? IN_BED(p) : false) || (hold && /^handR/.test(p)));
  // (his mantle's hem lies on the step his heels are on, not down past it)
  const low = Math.min(H.s.heelL[2], H.s.heelR[2]);
  const up1 = 1 - sm(T.FLOOR + 0.12, T.FLOOR + 0.6, t);
  const out: Bit[] = H.bits.map((b) => {
    if (b.part !== 'mantle' || b.shape.k !== 'cloth' || up1 <= 0) return b;
    const [h, m, ...up] = b.shape.rings;
    const f = norm([H.s.hips[0][0], H.s.hips[0][1], 0], [1, 0, 0]);
    return { ...b, shape: { ...b.shape, rings: [{ ...h, c: add([h.c[0], h.c[1], mix(h.c[2], Math.max(h.c[2], low + 12), up1)], mul(f, -9 * up1)), u: mul(h.u, mix(1, 0.72, up1)), v: mul(h.v, mix(1, 0.86, up1)) }, { ...m, c: add(m.c, [0, 0, 5 * up1]) }, ...up] } };
  });
  const grains: [V3, string, number][] = t >= T.HANDS ? H.grains : [];
  const put: Put = (part, piece, shape) => out.push({ part, piece, shape });
  // his mouth: caught breath, the cry, the roar
  const mouth = Math.max(0.35, t > T.BEG - 0.1 && t < T.BIRD ? 0.55 + 0.45 * Math.abs(Math.sin((t - T.BEG) * 5.4)) : 0, t > T.HEAVE && t < T.CATCH ? 1 : 0) * (1 - sm(T.CATCH, T.STAND, t));
  if (mouth > 0.05) cry(put, H.s, mouth);
  const gone = sm(T.CRUSH - 0.1, T.CATCH - 0.03, t);
  const neck = neckOf(P.c, P.f, P.up ?? [0, 0, 1]);
  if (gone < 0.98) {
    const tb: Bit[] = [];
    thing((part, piece, shape) => tb.push({ part, piece, shape }), P);
    // (crushed: it is drawn in to his fist, and is only fog)
    out.push(...(gone > 0 ? tb.map((b) => shrunk(b, neck, 1 - gone)) : tb));
  }
  if (hold) grip(put, H.s, neck, P.up ?? [0, 0, 1], gone);
  if (t < T.HEAVE) grains.push(...thingFog(P, t));
  if (t > T.CRUSH - 0.1 && t < T.STAND + 0.5) grains.push(...running(neck, t));
  if (!onHim) {
    const cu0 = norm(add(A.hu, mul(A.hl, 0.12)));
    const L = add(H.s.handL, [-3, 1, 3.5]);
    const mine = H.s.face;
    const over = add(H.s.head, mul(mine[2], 8.4));
    const back = sm(T.CRUSH, T.CATCH, t);
    const c = lerp3(lerp3(A.crown, L, torn), over, back);
    const cu = norm(lerp3(lerp3(cu0, norm([0.35, 0, 1]), torn), mine[2], back));
    const cf0 = norm(lerp3(A.hf, mine[0], back));
    const cf = norm(sub(cf0, mul(cu, dot(cf0, cu))));
    const big = mix(1.1, 1, back);
    crownAt(put, c, cf, cross(cu, cf), cu, [CROWN_HEAD[0] * mix(1.18, 1, back), CROWN_HEAD[1] * mix(1.4, 1, back), CROWN_HEAD[2]], t, big, 'tCrown');
  }
  return { bits: out, grains, s: H.s };
}
/** A bit drawn in toward a point. */
function shrunk(b: Bit, to: V3, k: number): Bit {
  const P = (p: V3): V3 => lerp3(to, p, k);
  const x = b.shape;
  if (x.k === 'rod') return { ...b, shape: { ...x, a: P(x.a), b: P(x.b), ra: x.ra * k, rb: x.rb * k } };
  if (x.k === 'ball') return { ...b, shape: { ...x, c: P(x.c), ax: [mul(x.ax[0], k), mul(x.ax[1], k), mul(x.ax[2], k)] } };
  return b;
}
/** It runs out between his fingers: grey fog, falling, blown back over his shoulder. */
function running(from: V3, t: number): [V3, string, number][] {
  const out: [V3, string, number][] = [];
  for (let i = 0; i < 260; i++) {
    const t0 = T.CRUSH - 0.1 + 0.3 * hash(i, 1, 7951);
    const u = (t - t0) / (0.45 + 0.35 * hash(i, 2, 7951));
    if (u < 0 || u > 1) continue;
    const a = hash(i, 3, 7951) * Math.PI * 2;
    const v = 10 + 24 * hash(i, 4, 7951);
    const e = 1 - (1 - u) ** 2;
    const p = add(from, [Math.cos(a) * v * e + 34 * u * u, Math.sin(a) * v * 0.7 * e + 22 * u * u, (hash(i, 5, 7951) - 0.35) * 30 * e - 46 * u * u]);
    out.push([p, u < 0.35 ? FOG[4] : u < 0.7 ? FOG[3] : FOG[2], u < 0.6 ? 3 : 2]);
  }
  return out;
}
/** THE HUSH UP HIS BACK: first its hands, over his shoulders from behind; then its head, rising beside his crown to where it rides him. */
function climbing(s: Skeleton, t: number, k: number): HushPose {
  const h = hushRiding(s, t - T.FIGHT, [0, 0, 0]);
  const [cf, cl, cu] = s.chest;
  const hands = sm(T.HANDS, T.HANDS + 0.45, t);
  const face = sm(T.FACE - 0.1, T.FACE + 0.5, t);
  const settle = sm(T.STEP, T.FIGHT, t);
  const round = 22 * sm(T.FLOOR + 0.3, T.FIGHT, t);
  const face3 = h.face.map((v) => about(v, [0, 0, 1], round)) as unknown as typeof h.face;
  const low = (p: V3, by: number): V3 => add(p, add(mul(cu, -by * (1 - face)), mul(cf, -3 * (1 - face))));
  const over = (hand: V3, sh: V3, side: number): V3 => {
    // (from behind and below the shoulder, over its top, down to its hold)
    const top = add(sh, add(mul(cu, 12), add(mul(cf, 2), mul(cl, side * 2))));
    const under = add(sh, add(mul(cu, -10), mul(cf, -16)));
    return hands < 0.5 ? lerp3(under, top, hands * 2) : lerp3(top, hand, (hands - 0.5) * 2);
  };
  void k;
  return {
    ...h,
    face: face3,
    head: add(low(h.head, 44), mul(cl, 13 * (1 - settle))), shL: low(h.shL, 26), shR: low(h.shR, 26), chest: low(h.chest, 26), waist: low(h.waist, 14),
    elL: low(h.elL, 12 * (1 - hands)), elR: low(h.elR, 12 * (1 - hands)), handL: over(h.handL, s.shoulderL, 1), handR: over(h.handR, s.shoulderR, -1),
    bulk: mix(0.6, h.bulk, face),
  };
}

// =============================================================================================
// WHAT FLIES: the sheet flung off him, a pillow

const LINEN: Ramp = ['#5a5c6a', '#7c7e8c', '#a0a2ae', '#c4c6ce', '#e4e6ea'];
/** The sheet and the blanket, one cloth: thrown up off him as he comes, turning over in the air, down over the steps at his left. */
export function flung(st: Stage, t: number): void {
  const u = c01((t - T.HEAVE) / 1.05);
  if (u <= 0) return;
  const land = sm(0.55, 1, u);
  const mid: V3 = [mix(46, 37, sm(0.2, 0.95, u)) + 27 * Math.sin(Math.PI * c01(u)), mix(-46, -32, sm(0.4, 0.95, u)), 52 + 66 * 4 * u * (1 - u) * (1 - 0.3 * u) - 34 * land];
  const p = st.part();
  const a = mix(0.1, 1.5, sm(0, 0.8, u));
  surface(p, st, (x, y) => {
    const X = (x - 0.5) * 2;
    const Y = (y - 0.5) * 2;
    const wave = 11 * (1 - land) * Math.sin(X * 2.4 + u * 9) + 7 * (1 - land) * Math.sin(Y * 3.1 - u * 7 + 1);
    const w = mix(29 * sm(0, 0.2, u) + 4, 19, land);
    const d = mix(19 * sm(0, 0.16, u) + 4, 15.5, land);
    const px = mid[0] + X * w * Math.cos(a * 0.35) + Y * 6 * Math.sin(a);
    const py = mid[1] + Y * d;
    const drop = -((1 - land) * 14 * X * X);
    const g = groundAt(px, py);
    return [px, py, Math.max(g + 0.8 + heapZ(px, py) * land, mid[2] + wave + drop - land * 60)];
  }, (x, y, tone) => (x < 0.14 ? LINEN[tone] : y > 0.95 || y < 0.05 || x > 0.96 ? OLDGOLD[Math.min(4, tone + 1)] : CLOTH[Math.max(0, Math.min(4, tone))]), [0, -0.3, 1], 300, 260);
}
const heapZ = (x: number, y: number): number => 3.4 + 2.2 * Math.sin(x * 0.24 + y * 0.1 + 1);
/** (over the steps' edges it hangs from one to the next) */
const groundAt = (_x: number, y: number): number => (y > -15 ? 44 : 21 * c01((y + 44) / 28));
/** Where the cloth lies once down. */
export function heapPicture(): Px {
  const st = newStage();
  flung(st, 99);
  return onlyThis(st);
}
/**
 * A PILLOW: four corners drawn out to ears, its sides drawn in between them by its seam, plump, and dented where a head has lain; `c` its middle, `f`,
 * `l`, `u` its ways (half as long, half as wide, half as thick as they are long). `torn`: the seam at its foot split, dark in the split, down in it.
 */
function pillow(st: Stage, c: V3, f: V3, l: V3, u: V3, torn: boolean, dent = 0.55): void {
  const p = st.part();
  for (const side of [1, -1]) {
    surface(p, st, (a, b) => {
      const x = a * 2 - 1;
      const y = b * 2 - 1;
      const px = x * (1 - 0.2 * (1 - y * y)) * 1.12;
      const py = y * (1 - 0.17 * (1 - x * x)) * 1.1;
      const plump = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - y ** 4)));
      const lain = side > 0 ? dent * Math.exp(-((x + 0.1) ** 2) * 5 - ((y - 0.08) ** 2) * 4) : 0;
      const crease = 0.09 * Math.sin((Math.atan2(y, x) * 8) + 1) * (x * x + y * y);
      return add(c, add(mul(f, px), add(mul(l, py), mul(u, side * Math.max(0, plump - lain + crease * plump)))));
    }, (a, b, t) => {
      const x = Math.abs(a * 2 - 1);
      const y = Math.abs(b * 2 - 1);
      if (torn && a > 0.86 && Math.abs(b - 0.45) < 0.24 + 0.05 * Math.sin(b * 60)) return hash(Math.round(a * 60), Math.round(b * 30), 7981) < 0.4 ? LINEN[4] : '#23202e';
      if (x > 0.93 || y > 0.93) return LINEN[Math.max(0, t - 2)];
      // (the creases that run in from its corners)
      if (x * y > 0.42 && Math.abs(x - y) < 0.05) return LINEN[Math.max(0, t - 1)];
      return LINEN[Math.min(4, t + (torn ? 1 : 0))];
    }, mul(u, side), 110, 120);
  }
}
/** Where the flung pillow is, and how it lies, `u` of the way through its flight: over and over, end over end. */
function flight(u: number): { c: V3; f: V3; l: V3; w: V3 } {
  const c: V3 = [mix(-40, -96, u), mix(-6, -64, u), 60 + 88 * 4 * u * (1 - u) * 0.75 - 40 * u];
  const f = norm([Math.cos(u * 5 + 0.4), 0.35 * Math.sin(u * 3), Math.sin(u * 5 + 0.4)]);
  const l0 = norm(cross([0.1, 0.25, 1], f), [0, 1, 0]);
  return { c, f, l: l0, w: cross(f, l0) };
}
const FLY = 0.75;
export function pillowFlying(st: Stage, t: number): void {
  const u = (t - T.HEAVE) / FLY;
  if (u <= 0 || u >= 1) return;
  const P = flight(u);
  pillow(st, P.c, mul(P.f, 13), mul(P.l, 17), mul(P.w, 6.5), true);
}
/** Feathers out of its split seam: few, bent, each its own; thrown, then hanging in the air and rocking slowly down long after. */
export function down(t: number): [V3, string, number][] {
  const out: [V3, string, number][] = [];
  for (let i = 0; i < 17; i++) {
    const born = 0.1 + 0.5 * (i / 17) ** 1.4;
    const s = t - T.HEAVE - born * FLY;
    const life = 1.5 + 1.1 * hash(i, 2, 7961);
    if (s <= 0 || s > life) continue;
    const P = flight(born);
    const from = add(P.c, mul(P.f, 13));
    const a = hash(i, 3, 7961) * Math.PI * 2;
    const v = 10 + 26 * hash(i, 4, 7961);
    const e = 1 - Math.exp(-s * 6);
    const rock = s * (2.6 + 1.4 * hash(i, 6, 7961)) + i;
    const at = add(from, [Math.cos(a) * v * e + 3.5 * Math.sin(rock), Math.sin(a) * v * 0.6 * e - 6 * e, (6 + 20 * hash(i, 5, 7961)) * e - 13 * s]);
    // (a quill and its vane, bent, three to five dots long, tipping as it rocks)
    const tip = 0.9 * Math.cos(rock);
    const n = 3 + (i % 3);
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * 1.5;
      const q = add(at, [x * 0.62, x * 0.62, x * tip + 0.35 * x * x * 0.4]);
      if (q[2] > 1) out.push([q, k === 0 ? '#8f919e' : i % 4 === 0 ? '#c4c6ce' : '#e4e6ea', k === 0 || k === n - 1 ? 1 : 2]);
    }
  }
  return out;
}
function pillows(st: Stage, dented: boolean): void {
  const P: [V3, number, V3, number][] = [[[-46, Bd.mid - 12, 51], 8, [0.35, 0, 0.94], 15], [[-46, Bd.mid + 14, 51], 8, [0.35, 0, 0.94], 15]];
  if (dented) P.push([[-46, Bd.mid, 61], 6.5, [0.5, 0, 0.86], 17]);
  for (const [c, thick, up, w] of P) {
    const u = norm(up);
    pillow(st, c, mul(cross([0, 1, 0], u), 11), [0, w, 0], mul(u, thick), false, 0.35);
  }
}

// =============================================================================================
// THE PICTURES, each of its own layer

/** The bed's four posts alone: the last of it to go. */
export function postsPicture(): Px {
  const st = newStage();
  const bits: Bit[] = [];
  posts((part, piece, shape) => bits.push({ part, piece, shape }));
  paintBits(st, bits, [0, 0, 60]);
  return onlyThis(st);
}
/** A cloud of the thing's grey dust, `k` of the way through its life; `seed` its own shape. */
export function puffPicture(k: number, seed: number): Px {
  const W = 84;
  const px = new Px(W, 60);
  for (let y = 0; y < 60; y++) for (let x = 0; x < W; x++) {
    let best = -1;
    for (let i = 0; i < 7; i++) {
      const cx = 42 + (hash(i, seed, 7971) - 0.5) * 44 * (0.6 + 0.5 * k);
      const cy = 36 - (hash(i, seed, 7972) - 0.3) * 24 * (0.5 + 0.7 * k);
      const R = (9 + 9 * hash(i, seed, 7973)) * (0.6 + 0.6 * sm(0, 0.4, k));
      const e = ((x - cx) / R) ** 2 + ((y - cy) / (R * 0.8)) ** 2;
      if (e < 1) best = Math.max(best, 0.5 + 0.5 * (-(x - cx) / R - (y - cy) / R) * 0.7 + 0.2 * (1 - e));
    }
    if (best < 0 || hash(x >> 1, (y >> 1) + seed * 31, 7974) < 1.25 * sm(0.25, 1, k)) continue;
    px.set(x, y, FOG[best > 0.82 ? 4 : best > 0.52 ? 3 : best > 0.28 ? 2 : 1]);
  }
  return px;
}

export const newStage = (): Stage => stage('front', KE_CANVAS.ax, KE_CANVAS.ay, KE_CANVAS);
const onlyThis = (st: Stage): Px => st.whole(null);
/** The bed on the dais, made (its blanket and its pillows on it) or as he left it. */
export function bedOn(st: Stage, made: boolean): void {
  dais(st);
  frame(st, 0);
  if (made) blanket(st, 0);
  pillows(st, made);
}
const copy = (p: Px): Uint8ClampedArray => new Uint8ClampedArray(p.d);
/** What of `p` is not in `base`: the rest cleared. */
export function less(p: Px, base: Uint8ClampedArray): Px {
  for (let i = 0; i < p.d.length; i += 4) if (p.d[i] === base[i] && p.d[i + 1] === base[i + 1] && p.d[i + 2] === base[i + 2] && p.d[i + 3] === base[i + 3]) p.d[i + 3] = p.d[i] = p.d[i + 1] = p.d[i + 2] = 0;
  return p;
}
const BASE: Record<string, Uint8ClampedArray> = {};
export function base(which: 'dais' | 'made' | 'left'): Uint8ClampedArray {
  if (BASE[which]) return BASE[which];
  const st = newStage();
  if (which === 'dais') dais(st);
  else bedOn(st, which === 'made');
  return (BASE[which] = copy(st.whole(null)));
}
export function bedPicture(made: boolean): Px {
  const st = newStage();
  bedOn(st, made);
  return less(st.whole(null), base('dais'));
}
/** Him and the thing at a moment, and what flies: only what of it is seen, the bed's own picture left out. */
export function bodyPicture(t: number, fight = false): Px {
  const st = newStage();
  const made = t < T.HEAVE;
  // (on his feet and clear of the bed he is painted by himself, with his kind's own edge of light round him)
  const alone = t >= T.CRUSH + 0.1;
  if (!alone) bedOn(st, made);
  const b = bodies(st, t);
  if (!made && !alone) pillowFlying(st, t);
  paintBits(st, b.bits, b.s.pelvis);
  if (!made && !alone) flung(st, t);
  const px = st.whole(alone ? ENEMY_RIM : null);
  layGrains(px, st, b.grains);
  if (!made && !fight) layGrains(px, st, down(t));
  return alone ? px : less(px, base(made ? 'made' : 'left'));
}
/** The sheet alone, coming down, once he is painted by himself. */
export function sheetPicture(t: number): Px {
  const st = newStage();
  flung(st, t);
  return onlyThis(st);
}
export { BED, SAY };
const SAY = 'Music! Music!';
void len;
