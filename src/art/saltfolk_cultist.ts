// THE WORM'S CULTISTS (medium): people who pray to what is under the flat, and have stood in its water so long that their robes are white
// and stiff with salt to the hips. Black above, white below. The mask is made of the dead leaves of a young worm's mouth: the greatest hung
// over the face from brow to breast, teeth down its edges, a jagged crack of fire across it, NO EYES, as the worm has none; four more in a
// fan behind the head. (Never a tall shut point of a hood, never white cloth above, and never a face, dark or pale.) A long pole with a
// gaff's hook, hung with shells and bells. 
// A WORM LIVES IN HIM: his robe bursts from throat to hip and its neck, as thick as his chest, shoots out two and a half tiles, the mouth at its
// end; he hangs behind it like an empty coat on a hook.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import type { Px } from '../engine/px';
import { D, Fig, TAU, clamp01, crack, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, linear, mod, shadeOf } from './desert_kit';
import type { Canvas, Clip, Frame, ManPose } from './desert_kit';
import { INNER, ROSE, SALT, TOOTH, cube, cubePaint, curve, eyeOf, flower, flowerMats } from './saltfolk_kit';
import { WET, crystals, wormBody } from './saltfolk_worm';

export const WC_CANVAS: Canvas = { w: 460, h: 400, ax: 230, ay: 250 };
const BLACK: Ramp = ['#0a0612', '#191026', '#30203e', '#523a5e', '#8a6a8c'];
const ROPE: Ramp = ['#3a2030', '#6e4444', '#a87a5c', '#dcb484', '#fff0cc'];
const WOOD: Ramp = ['#1c1018', '#3a2228', '#5e3c38', '#8c6250', '#c09a78'];
const IRON: Ramp = ['#14101e', '#2e2a40', '#565270', '#9a94b0', '#efe8f4'];
const BRASS: Ramp = ['#3a200e', '#6e4414', '#b07c24', '#e8bc4a', '#fff0a0'];
const HAND: Ramp = ['#2a1c30', '#52405a', '#847088', '#b8a4b0', '#e8d8d8'];
const DRIED: Ramp = ['#2a1228', '#4c2438', '#74404a', '#9a5e5a', '#c48a78'];
const DEADSKIN: Ramp = ['#4c3450', '#8c6a7c', '#c8a8a4', '#ecd8c8', '#fff8ea'];

const MAN: Frame = { hipU: 30, hipOut: 3.4, thigh: 15.2, shin: 14.6, waist: [0, 0, 34], shoulder: [0, 8.6, 49], neck: [0.8, 0, 52], armUp: 13, armFore: 13 };

export interface WcPose extends ManPose {
  /** The pole: which fist it is in, the way it goes up from there, how much of it is under the fist, which way its hook looks. */
  pole: V3 | null;
  under: number;
  hook: V3;
  /** His robe torn open, 0 to 1; the worm in him: how it lies, from his spine to its lips; which way it looks; how wide its mouth is. */
  maw: number;
  neck: readonly V3[];
  look: V3;
  gape: number;
  /** His off hand on the pole too (how far under the other). */
  both: number;
  bothUp: number;
  /** His bells' swing. */
  ring: number;
  /** Of salt and struck: seconds since he broke (below 0: whole). */
  broken: number;
  /** Turned to salt from the feet up (his own height, 0 to 1). */
  salted: number;
  /** Where his hem hangs to, off from under his hips. */
  sway: V3;
  /** The post two of them beat the floor with. */
  post: V3 | null;
}
/** WAITING: bowed a little under the mask, the pole planted beside him. */
export const WC_STAND: WcPose = {
  hip: [0, 0, 0], hips: [2, 0, 0], chest: [9, 0, 4], head: [-8, 0, 2],
  handR: [8, -19, 44], handL: [9, 8, 33], footR: [-2, -5, 2.4], footL: [3, 5, 2.4],
  elbowR: [-0.5, -1, -0.4], elbowL: [-0.4, 1, -0.4], pole: norm([-0.05, -0.05, 1]), under: 40, hook: [1, 0.25, 0], maw: 0, neck: [[0, 0, 40], [2, 0, 40], [3, 0, 40], [4, 0, 40], [5, 0, 40], [6, 0, 40]], look: [1, 0, 0], gape: 0, both: 0, bothUp: -13, ring: 0, broken: -1, salted: 0, sway: [-1, 0, 0], post: null,
};
/** HUNG BEHIND IT: what is in him has him by the spine; his arms, his knees and his head hang. */
export const WC_OUT: WcPose = {
  ...WC_STAND, hip: [-6, 0, -5], hips: [-20, 0, 0], chest: [-30, -8, 0], head: [30, 34, 22],
  handR: [-18, -17, 28], handL: [-22, 16, 25], footR: [-8, -6, 2.4], footL: [-2, 6, 2.4], elbowR: [-0.6, -0.6, 0.2], elbowL: [-0.6, 0.6, 0.2],
  pole: norm([-0.62, -0.42, 0.62]), under: 32, hook: [1, 0.2, 0.2], maw: 1, sway: [-1, 0, 0],
  neck: [[-7, 0, 36], [8, 0, 38], [32, 0, 46], [56, 0, 45], [78, 0, 36], [96, 0, 26]], look: [1, 0, -0.25], gape: 1,
};
/** THE POST OVER THEIR HEADS, both hands on it, he himself off the floor with it, all of him one line. */
export const WC_BEAT: WcPose = {
  ...WC_STAND, hip: [-1, 0, 19], hips: [-10, 0, 0], chest: [-18, 0, 0], head: [-20, 0, 0], footR: [-6, -5, 17], footL: [-4, 5, 15],
  handR: [9, -2, 101], handL: [11, 2, 91], elbowR: [0.4, -1, 0.2], elbowL: [0.4, 1, 0.1], pole: null, post: norm([0.06, 0, 1]), sway: [-2, 0, 0],
};
/** AND DOWN with it: bent double over it, his knees gone, his whole weight on it. */
export const WC_DOWN: WcPose = {
  ...WC_BEAT, hip: [-7, 0, -12], hips: [24, 0, 0], chest: [48, 0, 0], head: [-30, 0, 0], footR: [-4, -6, 2.4], footL: [1, 6, 2.4],
  handR: [19, -2, 41], handL: [19, 2, 31], elbowR: [-0.5, -1, -0.2], elbowL: [-0.5, 1, -0.3], post: norm([0, 0, 1]),
};
/** KNEELING, of salt, the neck still reaching up out of him. */
export const WC_SALT: WcPose = {
  ...WC_STAND, hip: [-3, 0, -14], hips: [-8, 0, 0], chest: [-20, -6, 0], head: [12, 34, 22],
  handR: [-10, -22, 26], handL: [-6, 24, 34], footR: [-15, -6, 2.4], footL: [-14, 6, 2.4], kneeR: [1, 0, -0.4], kneeL: [1, 0, -0.4],
  pole: null, maw: 1, sway: [-1, 0, 0], neck: [[-7, 0, 28], [5, 0, 30], [18, 0, 38], [24, 0, 54], [28, 0, 70], [40, 0, 82]], look: [0.8, 0, 0.6], gape: 1,
};

export function saltCultist(yaw: number, pose: Partial<WcPose> = {}, C: Canvas = WC_CANVAS, seed = 1): Drawn {
  const Q = { ...WC_STAND, ...pose };
  const g = new Fig(yaw);
  if (Q.both > 0 && Q.pole) {
    const J0 = jointsOf(MAN, Q);
    Q.handL = lerp3(Q.handL, add(J0.arm.R.fist, mul(norm(Q.pole), Q.bothUp)), Q.both);
  }
  const J = jointsOf(MAN, Q);
  const top = 74 + Q.hip[2];
  // (what the salt has taken of him: from the floor up, its edge ragged)
  const white = (h: Hit): boolean => {
    if (Q.salted <= 0) return false;
    const q = g.own(h);
    return q[2] * 0.8 + Math.max(0, q[0]) * 0.9 < Q.salted * top * 2 + (hash(h.x, 3, 2) - 0.5) * 5;
  };
  const crust = (h: Hit): string => {
    const k = crack(g.own(h), 8.5);
    return shadeOf(SALT, h.tone + (k < 0.75 ? -1.6 : k < 1.6 ? 1 : 0));
  };
  const saltable = (ramp: Ramp, paint?: (h: Hit) => string | null, o: Record<string, unknown> = {}): number => g.sc.mat({ ramp, ...o, paint: (h) => (white(h) ? crust(h) : paint ? paint(h) : null) });
  /** (a stuff of another's making, that the salt takes too) */
  const salted = (m: number): void => { const was = g.sc.mats[m].paint; g.sc.mats[m].paint = (h) => (white(h) ? crust(h) : was ? was(h) : null); };
  const hipU = J.hips.to([0, 0, 30])[2];
  const robe = saltable(BLACK, (h) => {
    const q = g.own(h);
    const a = Math.atan2(q[1], q[0]);
    if (h.prim.tag === 'skirt') {
      // (the salt line: up to his hips, higher in some folds than in others, thin at its top)
      const line = hipU * (0.8 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7 + seed));
      if (q[2] < line) return q[2] > line - 2.2 && hash(h.x, h.y, 4) < 0.5 ? null : crust(h);
    }
    return h.nl > 0.84 && hash(h.x, h.y, 9) < 0.35 ? BLACK[4] : null;
  });
  const sleeve = saltable(BLACK, (h) => (h.prim.tag === 'cuff' ? shadeOf(SALT, h.tone - (hash(h.x, h.y, 5) < 0.2 ? 1 : 0)) : null));
  const hide = saltable(HAND);
  const rope = saltable(ROPE, (h) => (mod(h.p[2] * 1.2 + (h.p[0] + h.p[1]) * 0.8, 2.4) < 0.8 ? shadeOf(ROPE, h.tone - 1.3) : null));
  const wood = saltable(WOOD);
  const iron = g.sc.mat({ ramp: IRON, crease: 0 });
  const brass = saltable(BRASS);
  const shell = saltable(TOOTH);
  const salt = g.sc.mat({ ramp: SALT, crease: 0.4, paint: cubePaint(SALT) });
  const rose = g.sc.mat({ ramp: ROSE, crease: 0.4, paint: cubePaint(ROSE) });
  const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.salted >= 0.98 ? SALT[1] : FLAME[h.tone >= 3 ? 3 : 2]) });

  // HIS ROBE, a stiff bell from the hips to the floor, in eleven hard folds; its hem broken and grown with cubes
  const c0 = J.hips.to([0, 0, 31]);
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const spread = Math.hypot(J.leg.R.ankle[0] - J.leg.L.ankle[0], (J.leg.R.ankle[1] - J.leg.L.ankle[1]) * 0.6) * 0.42;
  const cf: V3 = [feet[0] * 0.7 + c0[0] * 0.3 + Q.sway[0], feet[1] * 0.7 + c0[1] * 0.3 + Q.sway[1], Math.max(1, feet[2] - 1.4)];
  const kneel = hipU < 22;
  g.cone(robe, 'skirt', c0, lerp3(c0, cf, 0.55), 7.0, 9.0, 2, 'skirt');
  g.cone(robe, 'skirt', lerp3(c0, cf, 0.5), add(cf, [0, 0, 2]), 8.8, 10.2, 2, 'skirt');
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.2;
    const w: V3 = [Math.cos(a), Math.sin(a), 0];
    const r = 11.5 + 2.2 * hash(i, 1, seed) + spread * Math.abs(w[0]) + (kneel ? 4 : 0);
    const foot = add(add(cf, mul(w, r)), [0, 0, 1.6 * hash(i, 2, seed) - 0.6]);
    g.cone(robe, 'skirt', add(c0, mul(w, 4.6)), foot, 2.6, 3.4, 1.3, 'skirt');
    if (i % 3 !== 1) cube(g, i % 5 === 0 ? rose : salt, 'hem' + i, add(foot, mul(w, 1.6)), 2.2 + 1.7 * hash(i, 3, seed), 300 + i);
  }
  // HIS TRUNK, broad and bowed, a mantle over the shoulders
  g.ell(robe, 'body', [0, 0, 31], [6.4, 7.6, 5], 1.6, 'trunk', J.hips);
  g.cone(robe, 'body', [0, 0, 33], [0, 0, 42], 6.6, 7.0, 1.6, 'trunk', J.waist);
  g.ell(robe, 'body', [-0.5, 0, 46], [7, 9.4, 6.4], 2, 'trunk', J.chest);
  for (const s of [1, -1]) g.ell(robe, 'body', [-0.4, s * 8.4, 48.6], [4.8, 4.4, 4.2], 1.6, 'trunk', J.chest);
  g.ell(rope, 'belt', [0, 0, 33.4], [7.4, 8.4, 1.5], 0.3, undefined, J.hips);
  if (Q.maw < 0.3) for (const [y, l] of [[-3, 9], [-1, 12], [2.6, 7]] as const) {
    const a = J.hips.to([7.6, y, 32.6]);
    g.cone(rope, 'cord' + y, a, add(a, [0.8, 0, -l]), 0.6, 0.6, 0);
    g.ellOn(shell, 'shell' + y, add(a, [1, 0, -l - 1]), [1.2, 0, 0], [0, 1.7, 0], [0, 0, 2], 0);
  }
  // HIS ARMS, sleeves hanging wide at the wrist and white there
  for (const s of ['R', 'L'] as const) {
    const { top: t, elbow, fist } = J.arm[s];
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.8));
    g.cone(sleeve, 'arm' + s, t, elbow, 4.2, 4.0, 1.4);
    const cuff = lerp3(elbow, wrist, 0.72);
    g.cone(sleeve, 'arm' + s, elbow, cuff, 4.0, 4.4, 1);
    // (its open end hangs from the forearm)
    const down = sub([0, 0, -1], mul(fa, -fa[2]));
    for (const k of [0, 1]) g.cone(sleeve, 'arm' + s, lerp3(elbow, cuff, 0.55 + 0.35 * k), add(lerp3(elbow, cuff, 0.6 + 0.4 * k), mul(down, 6 + 4.5 * k)), 3.0, 1.7, 1.4, k ? 'cuff' : undefined);
    const held = s === 'R' ? Q.pole ?? Q.post : Q.post ?? (Q.both > 0.9 ? Q.pole : null);
    g.cone(hide, 'hand' + s, cuff, wrist, 2.2, 1.7, 0.4);
    if (held) g.hand(hide, 'hand' + s, wrist, fist, held, 1, Q.post ? 1.6 : 1);
    else {
      g.ellOn(hide, 'hand' + s, fist, mul(fa, 2.6), [0, 1.9, 0], [0, 0, 1.2], 0.6);
      for (let i = 0; i < 4; i++) g.cone(hide, 'hand' + s, add(fist, mul(fa, 1.5)), add(fist, add(mul(fa, 5.6), [0, (i - 1.5) * 1.5, -0.8])), 0.8, 0.45, 0.2, 'finger');
    }
  }
  // THE MASK: his hood a black hollow, the five leaves standing out round it, held to it by a cord
  const H = J.head;
  g.ell(robe, 'hood', [-0.4, 0, 58.6], [7.4, 6.8, 7.6], 1.4, 'hood', H);
  g.cone(robe, 'hood', [0, 0, 51], [-0.2, 0, 57], 6.6, 6.2, 1.6, 'hood', H);
  const F = H.way(norm([1, 0, 0]));
  const Up = H.way([0, 0, 1]);
  const Lt = H.way([0, 1, 0]);
  const stone = Q.salted >= 0.98;
  const M = flowerMats(g, stone ? SALT : DEADSKIN, stone ? SALT : DRIED);
  // (four leaves in a fan behind his head, to the sides and never straight up)
  flower(g, M, { at: H.to([-1, 0, 59]), F, U: Up, r: 7, long: 19, open: 0.92, angles: [-104, -46, 46, 104], teeth: 0.7 }, 'fan');
  // (and the greatest of them hung over his face from brow to breast: no eyes in it; it is cracked, and there is fire in the crack)
  const bone = g.sc.mat({ ramp: stone ? SALT : DEADSKIN, crease: 0.3, paint: (h) => (hash(h.x, Math.floor(h.y / 2), 8) < 0.1 ? shadeOf(stone ? SALT : DEADSKIN, h.tone - 1) : h.tone < 2 ? (stone ? SALT : DEADSKIN)[2] : null) });
  const line = (k: number): V3 => H.to([6.4 + 3.4 * Math.sin(k * 2.6) - 0.6 * k + 2.4 * k * k, 0, 67.5 - 27 * k]);
  const wide = (k: number): number => 7.8 * Math.sin(Math.PI * (0.24 + 0.74 * k)) ** 0.85;
  for (let i = 0; i < 10; i++) {
    const k = (i + 0.5) / 10;
    const d = norm(sub(line(k + 0.05), line(k - 0.05)));
    const n = norm(cross(Lt, d));
    const out = dot3(n, F) < 0 ? mul(n, -1) : n;
    for (const s of [1, -1]) {
      // (a keel down the middle: each half leans back from it)
      const w = norm(add(mul(Lt, s), mul(out, -0.45)));
      g.ellOn(bone, 'mask', add(line(k), mul(w, wide(k) * 0.5)), mul(d, 2.5), mul(w, wide(k) * 0.56), mul(out, 0.9), 0.4);
      if (i % 2 === 1) {
        const e = add(line(k), mul(w, wide(k) * 1.0));
        g.cone(shell, 'mt' + s, e, add(e, add(mul(w, 2.6), mul(d, 2.6))), 1.05, 0.2, 0);
      }
    }
  }
  // (the crack: a jag of it from one edge of his brow across to the other side, forked, never straight down the middle)
  const on = (k: number, l: number): V3 => { const n = norm(cross(Lt, sub(line(k + 0.05), line(k - 0.05)))); return add(add(line(k), mul(Lt, l)), mul(dot3(n, F) < 0 ? mul(n, -1) : n, 1.05 - Math.abs(l) * 0.4)); };
  for (const run of [[[0.03, 4.4], [0.17, 1.2], [0.27, 3.0], [0.43, -1.4], [0.53, 0.6], [0.72, -3.4]], [[0.43, -1.4], [0.36, -4.6]], [[0.27, 3.0], [0.36, 5.6]]] as const)
    for (let i = 0; i + 1 < run.length; i++) g.cone(eye, 'glint', on(run[i][0], run[i][1]), on(run[i + 1][0], run[i + 1][1]), 0.75, 0.6, 0);
  // HIS POLE, taller than he is: a gaff's hook at its head, under it a ring of shells and bells
  if (Q.pole) {
    const p = norm(Q.pole);
    const f = J.arm.R.fist;
    const at = (n: number): V3 => add(f, mul(p, n));
    const len = 92;
    const e = len - Q.under;
    g.rod(wood, 'pole', [at(-Q.under), at(-Q.under * 0.4), at(e * 0.5), at(e)], [1.2, 1.35, 1.3, 1.1], 0.4);
    const hk = norm(sub(Q.hook, mul(p, dot3(Q.hook, p))));
    const K = (x: number, y: number): V3 => add(at(e + y), mul(hk, x));
    g.rod(iron, 'hook', [K(0, -4), K(-1, 5), K(3, 13), K(11, 16), K(18, 11), K(19.5, 2)], [1.8, 2.0, 2.2, 2.1, 1.6, 0.3], 0.8);
    g.cone(iron, 'hook', K(1, 9), K(-8, 14), 1.6, 0.3, 0.6);
    g.ellOn(rope, 'bind', at(e - 4), mul(p, 3), mul(hk, 2), mul(cross(p, hk), 2), 0.2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      const r = add(at(e - 6), add(mul(hk, Math.cos(a) * 2), mul(cross(p, hk), Math.sin(a) * 2)));
      const l = 5 + 5 * hash(i, 1, 41);
      const sw = Math.sin(Q.ring * TAU + i) * 3.2 * (Q.ring ? 1 : 0);
      const o: V3 = add(r, [Math.cos(a) * 2.5 + sw, Math.sin(a) * 2.5 + sw * 0.4, -l]);
      g.cone(rope, 'st' + i, r, o, 0.45, 0.45, 0);
      if (i % 2) g.cone(brass, 'bell' + i, o, add(o, [0, 0, -3.4]), 1.1, 2.3, 0.2);
      else g.ellOn(shell, 'sh' + i, add(o, [0, 0, -1.6]), [1.3, 0, 0], [0, 2.1, 0], [0, 0, 2.4], 0);
    }
  }
  if (Q.post) {
    const p = norm(Q.post);
    const f = lerp3(J.arm.R.fist, J.arm.L.fist, 0.5);
    const at = (n: number): V3 => add(f, mul(p, n));
    g.rod(wood, 'pole', [at(-36), at(-16), at(30)], [5.6, 3.6, 1.8], 0.4);
    for (const n of [-33, -24]) g.ellOn(iron, 'band' + n, at(n), mul(p, 1.5), [5.7, 0, 0], [0, 5.7, 0], 0);
  }
  // THE WORM IN HIM: his robe burst from throat to hip, its edges thrown out, and the neck of it, ribbed and wet, out through the red
  if (Q.maw > 0.05) {
    const k = Q.maw;
    const wet = g.sc.mat({ ramp: INNER, crease: 0.4, paint: (h) => (white(h) ? crust(h) : null) });
    g.ell(wet, 'wound', [4.6, 0, 42], [3.4, 7.4 * k, 13], 0.5, undefined, J.chest);
    for (const s of [1, -1]) for (let i = 0; i < 7; i++) {
      const b = Math.sin(((i + 0.7) / 7.4) * Math.PI);
      const a = J.chest.to([5.4, s * (4.5 + 4 * k * b), 31 + i * 3.6]);
      const e = J.chest.to([6 + 5 * b * k + 2.5 * hash(i, s, 5), s * (6 + (8 + 4 * hash(i, s, 6)) * k * b), 30 + i * 3.8 + 3 * (hash(i, s, 7) - 0.5)]);
      g.cone(robe, 'flap' + s, a, e, 2.0, 0.5, 0.8, 'trunk');
    }
    const at = curve(Q.neck);
    const long = Q.neck.reduce((l, p, i) => (i ? l + Math.hypot(...sub(p, Q.neck[i - 1])) : 0), 0);
    // (thick as his chest where it leaves him, a little less behind its mouth)
    const rad = (t: number): number => 8.4 - 2.2 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5);
    if (long > 12) {
      const body = wormBody(g, at, rad, Math.max(4, Math.ceil(long / 4.2)), 'nk', 0, Math.max(3, long / 7));
      salted(body);
      const c0 = g.sc.mats.length;
      if (long > 40) crystals(g, at, rad, [-0.3, 0, 1], 7, 0.3, 0.9, 10, 'nc');
      for (let i = c0; i < g.sc.mats.length; i++) salted(i);
    }
    if (Q.gape > 0.05) {
      const raw = flowerMats(g, WET, INNER);
      for (const m of [raw.skin, raw.tooth, raw.throat]) salted(m);
      const own = eyeOf(g);
      const look = own[0] > 0 ? norm(add(norm(Q.look), mul(own, 0.22))) : norm(Q.look);
      flower(g, raw, { at: add(at(1), mul(look, 4.6)), F: look, U: [0, 0, 1], r: 9.6, long: 11 + 13 * Q.gape, open: Q.gape, turn: 0.5 }, 'maw');
    }
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.salted >= 0.98 ? null : ENEMY_RIM);
}

// ------------------------------------------------------------------------------------------------ WHAT IS LEFT OF HIM
/** BROKEN, a figure of salt: every block of it where it stood, then out and down; seconds since the blow. */
function rubble(yaw: number, t: number, C: Canvas): Drawn {
  const g = new Fig(yaw);
  const salt = g.sc.mat({ ramp: SALT, crease: 0.4, paint: cubePaint(SALT) });
  const rose = g.sc.mat({ ramp: ROSE, crease: 0.4, paint: cubePaint(ROSE) });
  const neck = curve(WC_SALT.neck);
  for (let i = 0; i < 46; i++) {
    const h = (n: number): number => hash(i, n, 77);
    const a = h(1) * TAU;
    const p: V3 = i < 20 ? [Math.cos(a) * 11 * h(2) - 3, Math.sin(a) * 12 * h(2), 4 + h(3) * 16] : i < 32 ? [Math.cos(a) * 6 - 6, Math.sin(a) * 9, 20 + h(3) * 26] : add(neck((i - 31) / 15), [0, (h(2) - 0.5) * 8, (h(3) - 0.5) * 8]);
    const out = norm([p[0] * 0.5 + 8 * (h(4) - 0.5) + 2, p[1] + 9 * (h(5) - 0.5), 0], [1, 0, 0]);
    const v = 14 + 62 * h(6);
    const up = 10 + 90 * h(7);
    const land = (up + Math.sqrt(up * up + 4 * 330 * p[2])) / 660;
    const q = Math.min(t, land);
    const r = (i < 32 ? 4.6 : 3.8) * (0.7 + 0.7 * h(8)) * (1 - 0.35 * clamp01(t / land));
    cube(g, i % 7 === 3 ? rose : salt, 'r' + i, add(p, [out[0] * v * q, out[1] * v * q, Math.max(r * 0.6 - p[2], up * q - 330 * q * q)]), r, i + 500 + Math.floor((q / land) * 6) * 100);
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}

export const wcFrame = (yaw: number, Q: WcPose): Px => (Q.broken >= 0 ? rubble(yaw, Q.broken, WC_CANVAS) : saltCultist(yaw, Q)).px;
const pole = (Q: WcPose): V3 => jointsOf(MAN, Q).arm.R.fist;
/** His gaff's point; the foot of the post; the worm's jaws; his breast. */
export const wcHook = (Q: WcPose): V3 => {
  const p = norm(Q.pole ?? [0, 0, 1]);
  const h = norm(sub(Q.hook, mul(p, dot3(Q.hook, p))));
  return add(add(pole(Q), mul(p, 92 - Q.under + 11)), mul(h, 18));
};
export const wcPost = (Q: WcPose): V3 => add(lerp3(jointsOf(MAN, Q).arm.R.fist, jointsOf(MAN, Q).arm.L.fist, 0.5), mul(norm(Q.post ?? [0, 0, 1]), -36));
export const wcJaws = (Q: WcPose): V3 => add(Q.neck[5], mul(norm(Q.look), 9));
export const wcChest = (Q: WcPose): V3 => jointsOf(MAN, Q).chest.to([1, 0, 45]);

// ------------------------------------------------------------------------------------------------ HIS MOVES
const STAND: Clip<WcPose> = {
  frames: 48, loop: true,
  pose: (f) => { const a = (f / 48) * TAU; return { ...WC_STAND, hip: [0, Math.sin(a) * 1.6, Math.sin(a * 2) * 0.5], chest: [9 + Math.sin(a * 2) * 2, Math.sin(a) * 3, 4], head: [-8 + Math.sin(a * 2 - 0.8) * 3, Math.sin(a - 0.6) * 5, 2], ring: f / 48 }; },
};
/** WALKING, 32 frames a round, 34 of his own lengths: stiff in his salt, rolling from side to side as a bell does, the pole set down before
 *  him, leant on, and swung on. */
export const WC_GO = 34;
const WALK: Clip<WcPose> = {
  frames: 32, loop: true, carry: (f) => [(f / 32) * WC_GO, 0],
  pose: (f) => {
    const p = f / 32;
    const a = p * TAU;
    const step = (q: number): V3 => { const k = mod(q, 1); return k < 0.6 ? [10.2 - (k / 0.6) * 20.4, 0, 2.4] : [-10.2 + ((k - 0.6) / 0.4) * 20.4, 0, 2.4 + Math.sin(((k - 0.6) / 0.4) * Math.PI) * 4]; };
    const R = step(p);
    const L = step(p + 0.5);
    const foot = mod(p + 0.2, 1) < 0.6 ? 22 - (mod(p + 0.2, 1) / 0.6) * 20.4 : 1.6 + ((mod(p + 0.2, 1) - 0.6) / 0.4) * 20.4;
    const up = mod(p + 0.2, 1) < 0.6 ? 0.5 : 0.5 + Math.sin(((mod(p + 0.2, 1) - 0.6) / 0.4) * Math.PI) * 5;
    const fist: V3 = [11, -17, 45 + up * 0.6];
    const d = sub(fist, [foot, -19, up]);
    return { ...WC_STAND, hip: [0, Math.sin(a) * 2.6, Math.abs(Math.cos(a)) * 1.4 - 1], hips: [6, Math.sin(a) * 5, Math.cos(a) * 8], chest: [15, -Math.sin(a) * 6, -Math.cos(a) * 9], head: [-14, Math.sin(a) * 5, 4],
      footR: [R[0], -5, R[2]], footL: [L[0], 5, L[2]], handR: fist, handL: [7 + Math.cos(a) * 5, 9, 33], pole: norm(d), under: Math.hypot(...d), sway: [-2.5, 0, 0], ring: p * 2 };
  },
};
/** THE GAFF, 50 frames: the pole swept back over his right shoulder in both hands, his back to him; brought over and down past him (frame
 *  26); its hook bites; he drags it home. */
export const WC_HIT = 26;
const GAFF: Clip<WcPose> = {
  frames: 50, hit: WC_HIT,
  pose: (() => {
    const k = keyed<WcPose>(WC_STAND, [
      [0, {}], [6, { hip: [2, 0, -3], chest: [18, 0, 10], handR: [14, -12, 40], pole: norm([0.3, -0.1, 0.95]), under: 40, both: 1 }],
      [17, { hip: [-8, -2, -4], hips: [-10, 0, -30], chest: [-20, 0, -36], head: [4, 0, 50], handR: [-8, -13, 68], pole: norm([-0.86, -0.2, 0.46]), under: 34, hook: [-0.2, 0, 1], footR: [-14, -8, 2.4], footL: [10, 6, 2.4], bothUp: -11 }, easeOut],
      [23, { hip: [-10, -2, -4], chest: [-24, 0, -40], pole: norm([-0.93, -0.2, 0.3]) }],
      [26, { hip: [11, 0, -11], hips: [22, 0, 18], chest: [42, 0, 22], head: [-34, 0, -24], handR: [32, -5, 33], pole: norm([0.95, 0.06, -0.12]), under: 34, hook: [0, 0, -1], footL: [22, 6, 2.4] }, easeIn],
      [32, { hip: [11, 0, -12] }], [42, { hip: [-2, 0, -4], hips: [0, 0, 0], chest: [4, 0, 0], head: [-8, 0, 0], handR: [10, -12, 38], pole: norm([0.86, 0, 0.36]), footL: [6, 5, 2.4], footR: [-4, -5, 2.4] }],
      [46, { pole: norm([0.3, -0.05, 0.95]), hook: [1, 0.25, 0], both: 0 }], [50, { ...WC_STAND }],
    ]);
    return (f) => { const q = f > 23 && f < 26 ? k(f === 24 ? 23.2 : 25.1) : k(f); return { ...q, ring: f > 3 && f < 46 ? f / 9 : 0 }; };
  })(),
};
/** THE POST, 40 frames a round, BOOM on the 20th: up over his head and he off the floor after it, and down with all of him. */
export const WC_BOOM = 20;
const BOOM: Clip<WcPose> = {
  frames: 40, loop: true, hit: WC_BOOM,
  pose: (() => {
    const LOW: Partial<WcPose> = { hip: [-5, 0, -9], hips: [18, 0, 0], chest: [36, 0, 0], handR: [18, -2, 45], handL: [18, 2, 35] };
    const k = keyed<WcPose>({ ...WC_DOWN, ...LOW }, [[0, {}], [5, { hip: [-6, 0, -12], chest: [40, 0, 0], handR: [18, -2, 43], handL: [18, 2, 33] }], [15, { ...WC_BEAT, hip: [-1, 0, 15], footR: [-6, -5, 13], footL: [-4, 5, 11], handR: [9, -2, 97], handL: [11, 2, 87] }, easeOut], [19, { ...WC_BEAT }], [20, { ...WC_DOWN }, linear], [27, { hip: [-7, 0, -12.5] }], [40, LOW]]);
    return k;
  })(),
};
/** THE WORM OUT OF HIM, 78 frames: he clutches himself, bends over it, is thrown back; it bursts out and up over him (24), sways once from
 *  side to side, draws back, and SNAPS its whole length, two and a half tiles (frame 48); is dragged back in; he stands there shut. */
export const WC_SNAP = 48;
const N = (...p: V3[]): readonly V3[] => p;
const MAW: Clip<WcPose> = {
  frames: 78, hit: WC_SNAP,
  pose: (() => {
    const IN = N([-7, 0, 38], [-4, 0, 38], [-1, 0, 39], [2, 0, 40], [5, 0, 40], [8, 0, 41]);
    const k = keyed<WcPose>(WC_STAND, [
      [0, {}], [8, { hip: [-3, 0, -6], hips: [16, 0, 0], chest: [40, 0, 0], head: [10, 0, 0], handL: [12, 3, 34], neck: IN }], [14, { chest: [44, 6, 6] }],
      [18, { hip: [-2, 0, 0], hips: [-14, 0, 0], chest: [-30, 0, 0], head: [-24, 0, 0], handL: [-8, 26, 48], handR: [-6, -24, 44], pole: norm([-0.3, -0.3, 0.9]), maw: 0.35 }, easeIn],
      [22, { ...WC_OUT, neck: N([-7, 0, 36], [8, 0, 38], [21, 0, 48], [23, 0, 64], [23, 0, 80], [32, 0, 92]), look: [1, 0, 0.2], gape: 0.8 }, easeOut],
      [29, { neck: N([-7, 0, 36], [8, 0, 38], [22, 6, 46], [24, 15, 60], [24, 20, 75], [36, 20, 84]), look: [1, -0.3, -0.1], gape: 0.6 }],
      [37, { neck: N([-7, 0, 36], [8, 0, 38], [22, -5, 47], [22, -13, 62], [21, -15, 77], [33, -14, 86]), look: [1, 0.2, -0.1], gape: 0.9 }],
      [43, { neck: N([-7, 0, 36], [8, 0, 38], [17, 0, 50], [9, 0, 65], [1, 0, 79], [9, 0, 92]), look: [1, 0, -0.1], gape: 1, hip: [-15, 0, -5], chest: [-36, -4, 0] }],
      [45, { neck: N([-7, 0, 36], [8, 0, 38], [16, 0, 51], [6, 0, 66], [-4, 0, 80], [4, 0, 94]) }],
      [48, { ...WC_OUT, hip: [11, 0, -9], chest: [-22, -6, 0], neck: N([0, 0, 33], [14, 0, 35], [38, 0, 40], [60, 0, 39], [81, 0, 33], [99, 0, 25]) }, easeIn],
      [50, { gape: 0.3 }], [55, { neck: N([0, 0, 33], [14, 0, 34], [37, 0, 37], [58, 0, 36], [78, 0, 30], [96, 0, 22]) }],
      [66, { hip: [-4, 0, -3], neck: N([-7, 0, 37], [0, 0, 38], [6, 0, 39], [12, 0, 40], [18, 0, 40], [24, 0, 39]), gape: 0.4, look: [1, 0, -0.1] }, easeIn],
      [69, { neck: IN, gape: 0, maw: 0.6, hips: [10, 0, 0], chest: [26, 0, 0], head: [20, 10, 0] }], [78, { ...WC_STAND, neck: IN }],
    ]);
    return (f) => { const q = k(f > 45 && f < 48 ? (f === 46 ? 45.3 : 47.2) : f); return f > 7 && f < 17 ? { ...q, chest: [q.chest[0], q.chest[1] + (f % 2 ? 4 : -4), q.chest[2]], ring: f / 5 } : { ...q, ring: f / 12 }; };
  })(),
};
const REEL: Clip<WcPose> = { frames: 12, pose: keyed<WcPose>(WC_STAND, [[0, {}], [2, { hip: [-5, 0, -2], hips: [-10, 0, -10], chest: [-18, 8, -14], head: [-12, 14, 0], handL: [2, 19, 44], ring: 0.6 }, easeOut], [12, { ...WC_STAND, ring: 1 }]]) };
/** HIS END, 64 frames: it bursts out of him by itself and reaches up; his knees go; and the salt climbs, from his feet, over him, out along
 *  the neck to its lips. So he stands. */
const DIE: Clip<WcPose> = {
  frames: 64,
  pose: (() => {
    const k = keyed<WcPose>(WC_STAND, [
      [0, {}], [4, { hips: [-14, 0, 0], chest: [-28, 0, 0], head: [-20, 0, 0], handL: [-8, 24, 44], handR: [-6, -24, 42], pole: norm([-0.5, -0.4, 0.8]), maw: 0.4, neck: N([-7, 0, 38], [-2, 0, 38], [2, 0, 40], [6, 0, 41], [10, 0, 42], [14, 0, 44]) }, easeOut],
      [10, { ...WC_OUT, neck: N([-7, 0, 34], [6, 0, 36], [24, 4, 46], [30, 10, 62], [36, 10, 76], [50, 6, 82]), look: [1, -0.3, 0.2], gape: 1 }, easeOut],
      [20, { ...WC_SALT, neck: N([-7, 0, 28], [5, 0, 30], [22, -4, 36], [32, -9, 50], [38, -8, 65], [51, -4, 72]), look: [0.9, 0.3, 0.3] }],
      [32, { neck: N([-7, 0, 28], [5, 0, 30], [18, 2, 38], [23, 5, 54], [26, 4, 70], [37, 2, 81]), look: [0.8, 0, 0.5] }], [46, { ...WC_SALT }], [64, {}],
    ]);
    return (f) => ({ ...k(f), salted: clamp01((f - 14) / 46) });
  })(),
};
const BROKEN: Clip<WcPose> = { frames: 24, pose: (f) => ({ ...WC_SALT, salted: 1, broken: f / 30 }) };
export const WC_CLIPS = { stand: STAND, walk: WALK, attack: GAFF, hurt: REEL, die: DIE };
export const WC_MORE = { boom: BOOM, maw: MAW, broken: BROKEN };
void lerp; void linear;
