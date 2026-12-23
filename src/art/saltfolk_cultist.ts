// THE WORM'S CULTISTS (medium): people who pray to what is under the flat, and have stood in its water so long that their robes are white
// and stiff with salt to the hips. Black above, white below. The mask is made of the dead leaves of a young worm's mouth: the greatest hung
// over the face from brow to breast, teeth down its edges, a jagged crack of fire across it, NO EYES, as the worm has none; four more in a
// fan behind the head. (Never a tall shut point of a hood, never white cloth above, and never a face, dark or pale.) A long pole with a
// gaff's hook, hung with shells and bells. One of them opens his robe, and there the mouth is, alive.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, crack, dot3, hash, jointsOf, lerp3, mod, shadeOf } from './desert_kit';
import type { Canvas, Frame, ManPose } from './desert_kit';
import { INNER, ROSE, SALT, TOOTH, cube, cubePaint, flower, flowerMats } from './saltfolk_kit';

export const WC_CANVAS: Canvas = { w: 340, h: 300, ax: 170, ay: 220 };
const BLACK: Ramp = ['#0a0612', '#191026', '#30203e', '#523a5e', '#8a6a8c'];
const ROPE: Ramp = ['#3a2030', '#6e4444', '#a87a5c', '#dcb484', '#fff0cc'];
const WOOD: Ramp = ['#1c1018', '#3a2228', '#5e3c38', '#8c6250', '#c09a78'];
const IRON: Ramp = ['#14101e', '#2e2a40', '#565270', '#9a94b0', '#efe8f4'];
const BRASS: Ramp = ['#3a200e', '#6e4414', '#b07c24', '#e8bc4a', '#fff0a0'];
const HAND: Ramp = ['#2a1c30', '#52405a', '#847088', '#b8a4b0', '#e8d8d8'];
const DRIED: Ramp = ['#3a1c34', '#6a3a4c', '#9c6464', '#cc9a88', '#f0d0b4'];
const DEADSKIN: Ramp = ['#4c3450', '#8c6a7c', '#c8a8a4', '#ecd8c8', '#fff8ea'];

const MAN: Frame = { hipU: 30, hipOut: 3.4, thigh: 15.2, shin: 14.6, waist: [0, 0, 34], shoulder: [0, 8.6, 49], neck: [0.8, 0, 52], armUp: 13, armFore: 13 };

export interface WcPose extends ManPose {
  /** The pole: which fist it is in, the way it goes up from there, how much of it is under the fist, which way its hook looks. */
  pole: V3 | null;
  under: number;
  hook: V3;
  /** His robe torn open and what is in there: 0 none, 1 out of him as far as it goes. */
  maw: number;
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
  elbowR: [-0.5, -1, -0.4], elbowL: [-0.4, 1, -0.4], pole: norm([-0.05, -0.05, 1]), under: 40, hook: [1, 0.25, 0], maw: 0, salted: 0, sway: [-1, 0, 0], post: null,
};
/** HIS ROBE TORN OPEN, thrown back from the hips, and the mouth out of his breast at whoever stands there. */
export const WC_OPEN: WcPose = {
  ...WC_STAND, hip: [-3, 0, -3], hips: [-14, 0, 6], chest: [-22, 6, -8], head: [-20, 0, 6],
  handR: [-14, -23, 66], handL: [2, 27, 36], footR: [-13, -8, 2.4], footL: [12, 6, 2.4], elbowR: [-0.6, -1, -0.2], elbowL: [-0.7, 0.4, -0.5],
  pole: norm([-0.42, -0.42, 0.85]), under: 26, hook: [1, 0.2, 0.2], maw: 1, sway: [-3, 0, 0],
};
/** THE POST UP, both hands on it, before it comes down: BOOM. */
export const WC_BEAT: WcPose = {
  ...WC_STAND, hip: [-2, 0, 0.6], hips: [-6, 0, 0], chest: [-12, 0, 0], head: [-14, 0, 0],
  handR: [17, -3, 68], handL: [16, 3, 53], elbowR: [-0.2, -1, -0.1], elbowL: [-0.2, 1, -0.3], pole: null, post: norm([0.02, 0, 1]), sway: [-2, 0, 0],
};
/** DYING: down on his knees, his hands open before him, and the salt up over him. */
export const WC_SALT: WcPose = {
  ...WC_STAND, hip: [-2, 0, -15], hips: [4, 0, 0], chest: [10, -4, 6], head: [-22, 6, 6],
  handR: [17, -16, 33], handL: [19, 14, 37], footR: [-15, -6, 2.4], footL: [-14, 6, 2.4], kneeR: [1, 0, -0.4], kneeL: [1, 0, -0.4],
  pole: null, salted: 1, sway: [-1, 0, 0],
};

export function saltCultist(yaw: number, pose: Partial<WcPose> = {}, C: Canvas = WC_CANVAS, seed = 1): Drawn {
  const Q = { ...WC_STAND, ...pose };
  const g = new Fig(yaw);
  const J = jointsOf(MAN, Q);
  const top = 74 + Q.hip[2];
  // (what the salt has taken of him: from the floor up, its edge ragged)
  const white = (h: Hit): boolean => Q.salted > 0 && g.own(h)[2] < Q.salted * top * 1.15 + (hash(h.x, 3, 2) - 0.5) * 5;
  const crust = (h: Hit): string => {
    const k = crack(g.own(h), 8.5);
    return shadeOf(SALT, h.tone + (k < 0.75 ? -1.6 : k < 1.6 ? 1 : 0));
  };
  const saltable = (ramp: Ramp, paint?: (h: Hit) => string | null, o: Record<string, unknown> = {}): number => g.sc.mat({ ramp, ...o, paint: (h) => (white(h) ? crust(h) : paint ? paint(h) : null) });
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
  const wood = g.sc.mat({ ramp: WOOD });
  const iron = g.sc.mat({ ramp: IRON, crease: 0 });
  const brass = saltable(BRASS);
  const shell = saltable(TOOTH);
  const salt = g.sc.mat({ ramp: SALT, crease: 0.4, paint: cubePaint(SALT) });
  const rose = g.sc.mat({ ramp: ROSE, crease: 0.4, paint: cubePaint(ROSE) });
  const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.salted >= 0.95 ? SALT[1] : FLAME[h.tone >= 3 ? 3 : 2]) });

  // HIS ROBE, a stiff bell from the hips to the floor, in eleven hard folds; its hem broken and grown with cubes
  const c0 = J.hips.to([0, 0, 31]);
  const feet = lerp3(J.leg.R.ankle, J.leg.L.ankle, 0.5);
  const spread = Math.hypot(J.leg.R.ankle[0] - J.leg.L.ankle[0], (J.leg.R.ankle[1] - J.leg.L.ankle[1]) * 0.6) * 0.42;
  const cf: V3 = [feet[0] * 0.7 + c0[0] * 0.3 + Q.sway[0], feet[1] * 0.7 + c0[1] * 0.3 + Q.sway[1], 1];
  const kneel = hipU < 22;
  g.cone(robe, 'skirt', c0, lerp3(c0, cf, 0.55), 7.0, 9.0, 2, 'skirt');
  g.cone(robe, 'skirt', lerp3(c0, cf, 0.5), add(cf, [0, 0, 2]), 8.8, 10.2, 2, 'skirt');
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.2;
    const w: V3 = [Math.cos(a), Math.sin(a), 0];
    const r = 11.5 + 2.2 * hash(i, 1, seed) + spread * Math.abs(w[0]) + (kneel ? 4 : 0);
    const foot = add(add(cf, mul(w, r)), [0, 0, 0.4 + 1.6 * hash(i, 2, seed)]);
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
    const held = s === 'R' ? Q.pole ?? Q.post : Q.post;
    g.cone(hide, 'hand' + s, cuff, wrist, 2.2, 1.7, 0.4);
    if (held) g.hand(hide, 'hand' + s, wrist, fist, held, 1, Q.post ? 1.6 : 1);
    else if (Q.maw > 0.3) g.hand(hide, 'hand' + s, wrist, fist, norm([0.5, 0.2, 1]), 1, 0.2);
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
  const stone = Q.salted >= 0.95;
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
      const o: V3 = add(r, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, -l]);
      g.cone(rope, 'st' + i, r, o, 0.45, 0.45, 0);
      if (i % 2) g.cone(brass, 'bell' + i, o, add(o, [0, 0, -3.4]), 1.1, 2.3, 0.2);
      else g.ellOn(shell, 'sh' + i, add(o, [0, 0, -1.6]), [1.3, 0, 0], [0, 2.1, 0], [0, 0, 2.4], 0);
    }
  }
  if (Q.post) {
    const p = norm(Q.post);
    const f = lerp3(J.arm.R.fist, J.arm.L.fist, 0.5);
    const at = (n: number): V3 => add(f, mul(p, n));
    g.rod(wood, 'pole', [at(-42), at(-20), at(20)], [5, 3.4, 1.7], 0.4);
    for (const n of [-39, -30]) g.ellOn(iron, 'band' + n, at(n), mul(p, 1.5), [5.7, 0, 0], [0, 5.7, 0], 0);
  }
  // WHAT IS UNDER HIS ROBE: the robe's two edges dragged apart, and out of the red between them the mouth, on a neck of its own
  if (Q.maw > 0.05) {
    const k = Q.maw;
    const raw = flowerMats(g, ['#4a2c5c', '#9a7098', '#dcbcc4', '#fbeae2', '#ffffff'], INNER);
    const wet = g.sc.mat({ ramp: INNER, crease: 0.4 });
    const c = J.chest.to([5.6, 0, 42]);
    g.ell(wet, 'wound', [5.4, 0, 41], [2.6, 5.2 * k, 8.6], 0.5, undefined, J.chest);
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
      const a = J.chest.to([6.6, s * (2.5 + 4.6 * k * Math.sin(((i + 0.6) / 5) * Math.PI)), 34 + i * 3.6]);
      const b = J.chest.to([10, s * (6.5 + 6 * k * Math.sin(((i + 0.6) / 5) * Math.PI)), 33 + i * 3.6]);
      g.cone(robe, 'flap' + s, a, b, 1.7, 0.9, 1, 'trunk');
    }
    const mid = add(c, [10 * k, 0, 3 * k]);
    const end = add(c, [20 * k, 0, 1 * k]);
    const neck = g.sc.mat({ ramp: ['#4a2c5c', '#9a7098', '#dcbcc4', '#fbeae2', '#ffffff'], paint: (h) => (h.n[2] < -0.1 ? shadeOf(INNER, h.tone) : null) });
    for (let i = 0; i <= 7; i++) {
      const q = i < 4 ? lerp3(c, mid, i / 4) : lerp3(mid, end, (i - 4) / 3);
      g.ellOn(neck, 'neck', q, [2.3, 0, 0], [0, 5.6, 0], [0, 0, 5.6], 0.5);
    }
    const E: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
    const own: V3 = [dot3(E, g.F), dot3(E, g.L), E[2]];
    flower(g, raw, { at: end, F: own[0] > 0 ? norm(add([1, 0, 0], mul(own, 0.5))) : [1, 0, 0.1], U: [0, 0, 1], r: 8.4, long: 12 + 12 * k, open: k, turn: 0.5 }, 'maw');
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.salted >= 0.95 ? null : ENEMY_RIM);
}
