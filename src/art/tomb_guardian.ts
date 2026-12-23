// THE GUARDIAN OF THE PYRAMID (big: near four times the hero's height): a seated king of sunlit stone in a row of seated kings, his hands
// on his knees, one like the other; till he has been passed. Then he burns through his own cracks and stands up out of his throne, and
// slabs of its back stay fast to his. Carved, not heaped: he keeps a statue's planes, its square kilt, its striped headcloth, its beard,
// and moves only where the stone has split: at his neck, his shoulders, elbows, waist, hips and knees, each joint open and lit from
// within. His flat hand is as broad as a man is high.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, STILL, crack, dot3, hash, jointsOf, lerp3, mod, shadeOf } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose, Seg } from './desert_kit';
import { GILT, LAPIS, REDDLE, openHand, sign } from './tomb_kit';

export const GU_CANVAS: Canvas = { w: 760, h: 620, ax: 380, ay: 430 };
export const STONE: Ramp = ['#221a34', '#54424e', '#94785f', '#cfae7c', '#f8e4b0'];
/** The throne's own stone, cooler and darker, so that he stands off it. */
const SEAT: Ramp = ['#17132a', '#332b46', '#5a4c5c', '#8a7670', '#b8a188'];
const FRAME: Frame = { hipU: 88, hipOut: 15, thigh: 41, shin: 40, waist: [0, 0, 99], shoulder: [1, 37, 148], neck: [3, 0, 157], armUp: 46, armFore: 44 };
export interface GuPose extends ManPose {
  /** Awake: 0 stone, 0.5 a crack of light along his eyes, 1 lit in every joint. */
  wake: number;
  /** Seated: his kilt lies over his thighs, and his throne is under him (drawn with him). */
  seated: boolean;
  /** His hands: the way each palm faces, the way its fingers go on from the wrist (none: along the forearm), how bent, how spread. */
  palmR: V3;
  palmL: V3;
  wayR?: V3;
  wayL?: V3;
  curlR: number;
  curlL: number;
  /** Dust running from him, 0 to 1, and the moment (frames). */
  dust: number;
  at: number;
  /** Which of the brothers: 0 himself; 1 his face broken away; 2 an arm gone; 3 whole. */
  brother: number;
}
/** IN HIS THRONE: as he was carved. */
export const GU_SEAT: GuPose = {
  hip: [-12, 0, -30], hips: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], handR: [3, -15, 79], handL: [3, 15, 79], footR: [38, -14, 17], footL: [38, 14, 17], outR: 0, outL: 0,
  elbowR: [-1, -0.35, -0.2], elbowL: [-1, 0.35, -0.2], kneeR: [1, 0, 1], kneeL: [1, 0, 1], wake: 0, seated: true, palmR: [0, 0, -1], palmL: [0, 0, -1], wayR: [1, 0, -0.16], wayL: [1, 0, -0.16], curlR: 0.22, curlL: 0.22, dust: 0, at: 0, brother: 0,
};
/** RISEN: one foot dragged forward, bowed at the neck to look for who woke him, his hands half open. */
export const GU_STAND: GuPose = {
  hip: [0, 0, -4], hips: [3, 2, 6], chest: [7, -2, -10], head: [2, 0, 14], handR: [2, -62, 74], handL: [32, 50, 82], footR: [-14, -18, 10], footL: [22, 17, 10], outR: -14, outL: 8,
  elbowR: [-0.8, -0.7, 0], elbowL: [-0.7, 0.8, 0], wake: 1, seated: false, palmR: [0.2, 0.9, 0], palmL: [0.2, -0.9, -0.2], curlR: 0.5, curlL: 0.6, dust: 0.5, at: 0, brother: 0,
};
/** THE HAND OVER HIM: a great step, all of him bent back and round behind one flat hand held up against the ceiling, the other flung out
 *  before him over the place. */
export const GU_TOP: GuPose = {
  hip: [6, 0, -7], hips: [-7, -4, -20], chest: [-16, -8, -24], head: [14, 4, 34], handR: [-34, -50, 222], handL: [66, 44, 128], footR: [-34, -22, 11], footL: [44, 17, 10], toeR: 14, outR: -40, outL: 4,
  elbowR: [-0.2, -1, 0.3], elbowL: [0, 1, -0.3], wake: 1, seated: false, palmR: [0.94, 0.1, -0.35], palmL: [0.4, 0, -1], wayR: [-0.1, -0.12, 1], curlR: 0.08, curlL: 0.35, dust: 1, at: 7, brother: 0,
};
/** IT IS DOWN: his whole weight gone over the front knee and through a straight arm into the flat of his hand, his other arm thrown up
 *  behind him, his face lifted over the blow. */
export const GU_DOWN: GuPose = {
  hip: [26, 0, -40], hips: [22, 0, 10], chest: [38, 0, 4], head: [-50, -6, -46], handR: [106, -14, 15], handL: [-26, 74, 128], footR: [-38, -22, 15], footL: [58, 24, 10], toeR: 48, outR: -30, outL: 8,
  elbowR: [0, -0.8, 0.6], elbowL: [-0.4, 0.4, 1], kneeR: [1, -0.3, -0.2], wake: 1, seated: false, palmR: [0, 0, -1], palmL: [0.2, 0.9, 0.3], wayR: [1, 0, 0], curlR: 0, curlL: 0.45, dust: 1, at: 12, brother: 0,
};
export const guHand = (Q: GuPose): V3 => jointsOf(FRAME, Q).arm.R.fist;

const speck = (r: Ramp, h: Hit): string | null => {
  const n = hash(h.x, h.y, 17);
  return n < 0.045 ? shadeOf(r, h.tone - 1) : n > 0.975 ? shadeOf(r, h.tone + 1) : null;
};
/** Old paint on stone: there in some places, worn away in the rest. */
const worn = (q: V3, s: number, much: number): boolean => hash(Math.floor(q[0] / 5 + q[1] / 7), Math.floor(q[2] / 5), s) * 0.6 + hash(Math.floor(q[1] / 2), Math.floor(q[2] / 2), s + 1) * 0.4 < much;

/** THE THRONE: a block seat with signs of the tomb's own down its sides, a tall back, a step for his feet. `broken`: he has torn free of it. */
export function throne(g: Fig, broken: boolean, seed = 0): void {
  const st = g.sc.mat({
    ramp: SEAT, crease: 0.25,
    paint: (h) => {
      const q = g.own(h);
      const side = Math.abs(q[1]) > 32.5;
      if (h.prim.tag === 'seat' && side && q[2] > 14 && q[2] < 47 && q[0] > -34 && q[0] < 16) {
        const [x, y] = [(q[0] + 34) / 12.5, (q[2] - 14) / 11];
        if (mod(y, 1) < 0.08 || mod(x, 1) < 0.05) return shadeOf(SEAT, h.tone - 1.4);
        const k = Math.floor(x) + Math.floor(y) * 5 + seed;
        if (sign(k * 7, mod(x, 1), mod(y, 1))) return worn(q, 5, 0.6) ? shadeOf(k % 3 ? GILT : REDDLE, h.tone - 0.4) : shadeOf(SEAT, h.tone - 1.3);
        return null;
      }
      if (h.prim.tag === 'back' && mod(q[2], 21) < 1.1) return shadeOf(SEAT, h.tone - 1.2);
      return crack(q, 26) < 0.7 ? shadeOf(SEAT, h.tone - 1.5) : speck(SEAT, h);
    },
  });
  g.box(st, 'step', [16, 0, 4], [44, 38, 4.5], 1);
  g.box(st, 'seat', [-9, 0, 29], [27, 33.5, 22], 1.4, 0.3, 'seat');
  if (!broken) g.box(st, 'back', [-37, 0, 73], [7, 33.5, 68], 1.6, 0.3, 'back');
  else {
    // (torn: its back snapped off at two heights, its front edge gone, slabs lying)
    g.box(st, 'back', [-37, 17, 52], [7, 16.5, 44], 1.6, 0.3, 'back');
    g.box(st, 'back', [-37, -17, 36], [7, 16.5, 26], 1.6, 0.3, 'back');
    g.boxOn(st, 'tooth', [-37, 9, 97], [6.6, 0, 0], [0, 7, 3], [0, -4, 9], 1.2, 0.2);
    g.boxOn(st, 'fall1', [2, -50, 7], [15, 6, 1], [-5, 12, 3], [0, -1, 5], 1.4, 0);
    g.boxOn(st, 'fall2', [38, 45, 6], [9, -5, 0], [4, 8, 2], [0, -1, 5], 1.4, 0);
    g.boxOn(st, 'fall3', [-24, -46, 5], [7, 3, 0], [-2, 6, 0], [0, 0, 5], 1.2, 0);
  }
}

export function guardian(yaw: number, pose: Partial<GuPose> = {}, C: Canvas = GU_CANVAS): Drawn {
  const Q = { ...GU_SEAT, ...pose };
  const g = new Fig(yaw);
  const J: Joints = jointsOf(FRAME, Q);
  const T = J.chest;
  const H = J.head;
  const lit = Q.wake >= 0.9;
  const on: Record<string, Seg> = { body: T, chest: T, head: H, hips: J.hips };
  /** (how near a point is to a joint that has split open) */
  const seams: readonly (readonly [V3, number])[] = [[J.arm.R.top, 17], [J.arm.L.top, 17], [J.arm.R.elbow, 13], [J.arm.L.elbow, 13], [T.to([0, 0, 101]), 22], [J.leg.R.knee, 15], [J.leg.L.knee, 15], [T.to([12, 6, 132]), 18], [add(J.arm.R.fist, mul(Q.wayR ?? norm(sub(J.arm.R.fist, J.arm.R.elbow)), 14)), 15]];
  const stone = g.sc.mat({
    ramp: STONE, crease: 0.35,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const p = g.own(h);
      const q = (on[tag] ?? STILL).back(p);
      const k = crack(q, 21);
      if (k < 2.2) {
        if (lit) {
          let near = 9;
          for (const [c, r] of seams) near = Math.min(near, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) / r);
          if (near < 1.25) return k < 0.85 ? FLAME[4] : k < 1.5 ? FLAME[3] : FLAME[1];
          if (near < 1.8 && k < 0.95) return FLAME[2];
        }
        if (k < 0.75) return shadeOf(STONE, h.tone - 1.6);
      }
      if (tag === 'chest' && q[2] > 143 - Math.abs(q[1]) * 0.05 && q[2] < 156) {
        // (a broad collar cut into him, its paint half gone)
        const b = mod(q[2] - 143, 4.4);
        if (b < 0.9) return shadeOf(STONE, h.tone - 1.4);
        if (worn(q, 8, 0.55)) return shadeOf(Math.floor((q[2] - 143) / 4.4) % 2 ? LAPIS : GILT, h.tone);
      }
      // (his face, and the hand he strikes with, a tone clearer: what is looked at)
      return (tag === 'head' && q[0] > 8) || (lit && h.prim.piece.startsWith('handR')) ? shadeOf(STONE, h.tone + 0.8) : speck(STONE, h);
    },
  });
  const pleat = g.sc.mat({
    ramp: STONE, crease: 0.3,
    paint: (h) => {
      const q = J.hips.back(g.own(h));
      const k = h.prim.tag === 'lapk' ? q[1] : Math.abs(q[1]) > 18 ? q[0] : q[1];
      if (mod(k, 5) < 1.4) return shadeOf(STONE, h.tone - 1.5);
      return worn(q, 13, 0.3) ? shadeOf(GILT, h.tone) : speck(STONE, h);
    },
  });
  const striped = g.sc.mat({
    ramp: STONE, crease: 0.3,
    paint: (h) => {
      const q = (h.prim.tag === 'lap' ? T : H).back(g.own(h));
      // (over the crown its stripes run back from the brow; down its wings and its ends they lie across)
      const s = h.prim.tag === 'nem' && q[2] > 184 ? Math.abs(q[1]) + 2 : q[2];
      const b = mod(s, 7);
      if (b < 1.2 || (b > 3.6 && b < 4.6)) return shadeOf(STONE, h.tone - 1.5);
      if (worn(q, 21, 0.72)) return shadeOf(b < 3.6 ? LAPIS : GILT, h.tone);
      return speck(STONE, h);
    },
  });
  const gold = g.sc.mat({ ramp: GILT, crease: 0.2, paint: (h) => (hash(Math.floor(h.x / 3), Math.floor(h.y / 3), 6) < 0.25 ? shadeOf(STONE, h.tone) : null) });
  const dark = g.sc.mat({ ramp: ['#120a1c', '#120a1c', '#1e1028', '#2a1630', '#3a2038'] });
  const ember = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => shadeOf(FLAME, h.tone >= 2 ? 4 : h.tone >= 1 ? 3 : 2) });
  // (his eyes: pink about a gold heart, or on pale stone they are lost)
  const look = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => FLAME[Math.abs(Math.abs(H.back(g.own(h))[1]) - 5.9) < 2.2 ? 3 : 2] });
  const slabs = g.sc.mat({ ramp: SEAT, crease: 0.25, paint: (h) => { const q = T.back(g.own(h)); return mod(q[2], 21) < 1.1 || crack(q, 22) < 0.7 ? shadeOf(SEAT, h.tone - 1.4) : speck(SEAT, h); } });
  if (Q.seated) throne(g, false, Q.brother);

  // HIS LEGS: columns with a shin's edge, square feet
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s];
    const p = 'leg' + s;
    if (lit) g.ellOn(ember, 'jk' + s, knee, [9.6, 0, 0], [0, 9.4, 0], [0, 0, 9], 0);
    g.cone(stone, p, hip, lerp3(hip, knee, 0.9), 14.5, 11, 3);
    g.ellOn(stone, p + 'k', add(knee, mul(norm(sub(knee, mul(add(hip, ankle), 0.5)), [1, 0, 0]), 3.4)), [9.6, 0, 0], [0, 9.8, 0], [0, 0, 9.8], 2);
    g.cone(stone, p + 's', lerp3(knee, ankle, 0.14), lerp3(knee, ankle, 0.5), 10, 10.6, 3);
    g.cone(stone, p + 's', lerp3(knee, ankle, 0.45), ankle, 10.4, 8, 3);
    const a = (out * Math.PI) / 180;
    const t = (toe * Math.PI) / 180;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    const fy: V3 = [-Math.sin(a), Math.cos(a), 0];
    const fz = cross(fx, fy);
    g.boxOn(stone, p + 'f', add(ankle, add(mul(fx, 8), mul(fz, -3.2))), mul(fx, 17), mul(fy, 9), mul(fz, 5.4), 3, 3);
    for (let i = 0; i < 4; i++) g.boxOn(stone, p + 't' + i, add(ankle, add(add(mul(fx, 26 - i * (s === 'L' ? 1.6 : 1.6)), mul(fy, (s === 'L' ? -1 : 1) * (6.4 - i * 4.4) * 1)), mul(fz, -5))), mul(fx, 4.6), mul(fy, 1.9), mul(fz, 3.2), 1.5, 0.4);
  }
  // HIS KILT: square, stiff, pleated in the stone; over his thighs while he sits
  g.ell(pleat, 'kilt', [0, 0, 90], [16, 24, 12], 3, 'k', J.hips);
  for (const s of ['R', 'L'] as const) {
    const { hip, knee } = J.leg[s];
    const y = s === 'L' ? 1 : -1;
    const d = norm(sub(knee, hip));
    const k = Q.seated ? 0.86 : 0.7;
    const side = norm(cross(d, [0.02, 1, 0]), [1, 0, 0]);
    const ax = norm(cross(side, d));
    const m = lerp3(hip, knee, k / 2);
    g.boxOn(pleat, 'kilt', add(m, mul(ax, 0)), mul(d, 20.5 * k + 1), mul(ax, 15.5), mul(side, 15.5), 5, 4, Q.seated ? 'lapk' : 'k');
    void y;
  }
  // (its breadth before and behind, from side to side: a square of stone, no man's trousers)
  if (!Q.seated) for (const s of [1, -1]) g.boxOn(pleat, 'kilt', J.hips.to([s * 10, 0, 76]), J.hips.way([5, 0, 0]), J.hips.way([0, 24, 0]), J.hips.way([-s * 3, 0, 17]), 3, 3, 'lapk');
  g.ell(gold, 'belt', [0, 0, 98], [17.6, 24.4, 4], 0.6, undefined, J.hips);
  // HIS TRUNK: a wedge, narrow over the belt, square at the shoulders
  if (lit) g.ell(ember, 'jw', [0, 0, 103], [13, 17.4, 7], 0, undefined, J.waist);
  g.cone(stone, 'body', [0, 0, 108], [0, 0, 118], 15.4, 17.5, 4, 'body', T);
  g.box(stone, 'body', [1, 0, 134], [16.5, 27, 17], 9, 6, 'chest', T);
  for (const s of [1, -1]) g.ell(stone, 'body', [12.5, s * 12.5, 137], [7.6, 13, 9], 3, 'chest', T);
  g.cone(stone, 'body', [0, -28, 149], [0, 28, 149], 9.6, 9.6, 5, 'chest', T);
  // (what of his throne's back came away with him)
  if (!Q.seated) {
    g.boxOn(slabs, 'sl1', T.to([-20, 13, 141]), T.way([6, 0, 1]), T.way([0, 17, 3]), T.way([-1, -3, 24]), 1.6, 0.3);
    g.boxOn(slabs, 'sl2', T.to([-20, -18, 130]), T.way([5.5, 0, -1]), T.way([0, 13, -3]), T.way([1, 3, 17]), 1.6, 0.3);
    g.boxOn(slabs, 'sl3', T.to([-21, 14, 173]), T.way([5, 0, 1]), T.way([0, 9, 4]), T.way([-1, -4, 9]), 1.4, 0.3);
  }
  // HIS HEAD: the headcloth's broad wings, the long calm face, the beard
  if (lit) g.ell(ember, 'jn', [3, 0, 159], [9, 9.6, 5], 0, undefined, H);
  if (Q.brother !== 1) {
    g.cone(stone, 'neck', [2, 0, 160], [4, 0, 168], 9, 9, 2, 'head', H);
    g.ell(stone, 'face', [8.4, 0, 179.5], [13.6, 12.4, 16], 2, 'head', H);
    g.box(stone, 'face', [14, 0, 170], [6.8, 8, 5.4], 3.4, 4, 'head', H);
    g.box(stone, 'nose', [22, 0, 179.5], [3, 2.3, 5.4], 1, 1.4, 'head', H);
    g.ell(stone, 'nose', [22.8, 0, 175.4], [2.8, 3.6, 2], 1.4, 'head', H);
    g.ell(stone, 'lips', [20.6, 0, 170], [2.2, 4.8, 1.6], 0.6, 'head', H);
    for (const s of [1, -1]) {
      g.ell(stone, 'brow', [18.4, s * 5.8, 187], [3.6, 5.4, 1.5], 0.8, 'head', H);
      g.ell(dark, 'soc' + s, [18.8, s * 5.9, 182.8], [2.6, 4.8, 2.5], 0.2, undefined, H);
      if (Q.wake < 0.3) g.ell(stone, 'ball' + s, [19.2, s * 5.9, 182.4], [2.2, 4, 1.7], 0.1, 'head', H);
      else g.ell(look, 'eye' + s, Q.wake < 0.9 ? [21.2, s * 5.9, 181.8] : [20.4, s * 5.9, 182.4], [2.2, 4.8, Q.wake < 0.9 ? 1.3 : 2.1], 0, undefined, H);
    }
    g.boxOn(striped, 'beard', H.to([18, 0, 156.5]), H.way([2.7, 0, 0.7]), H.way([0, 3.6, 0]), H.way([-1.6, 0, 8.6]), 1.4, 0.3, 'head');
    g.ell(striped, 'nemes', [-3, 0, 191], [15, 16.4, 11], 3, 'nem', H);
    g.ell(gold, 'fillet', [2.8, 0, 193], [15, 14.6, 2.3], 0.4, undefined, H);
    // (a sun on his brow, broken across)
    g.ell(gold, 'sun', [17.6, 0, 198], [2, 4.4, 4.6], 0.3, undefined, H);
    for (const s of [1, -1]) {
      g.tri(striped, 'nemes', [-1, s * 11, 194], [-2, s * 25, 168], [0, s * 11, 164], 5.4, 3, 'nem', H);
      g.boxOn(striped, 'lap' + s, T.to([16.5, s * 14, 150]), T.way([3.2, 0, 1]), T.way([0, 6, 0]), T.way([-2, s * -1, 14]), 1.8, 0.4, 'lap');
    }
    g.cone(striped, 'nemes', H.to([-9, 0, 184]), T.to([-15, 0, 160]), 12, 7, 5, 'nem');
  } else {
    // (this brother's head is gone: a broken stump of a neck and one wing of the cloth)
    g.cone(stone, 'neck', [2, 0, 160], [3, 1, 167], 9.4, 7.4, 2, 'head', H);
    g.boxOn(stone, 'stub', H.to([1, -2, 170]), [5, 1, 1], [-1, 5, 1.6], [0, -1, 4], 1.4, 1, 'head');
    g.boxOn(striped, 'lap1', T.to([16.5, 14, 148]), T.way([3.2, 0, 1]), T.way([0, 6, 0]), T.way([-2, -1, 12]), 1.8, 0.4, 'lap');
  }
  // HIS ARMS
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const y = s === 'L' ? 1 : -1;
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -3));
    if (lit) g.ellOn(ember, 'js' + s, add(top, T.way([0, -y * 4, 0])), [11.4, 0, 0], [0, 11.4, 0], [0, 0, 11.4], 0);
    if (Q.brother === 2 && s === 'R') { g.boxOn(stone, 'armR', add(top, [0, -3, -4]), [8, 1, 2], [-1, 7, 2], [0, -3, 9], 3, 0.4, 'body'); continue; }
    g.ellOn(stone, 'arm' + s, add(top, T.way([0, y * 2, 0.6])), T.way([12.4, 0, 0]), T.way([0, 11, 0]), T.way([0, 0, 12.6]), 3);
    g.cone(stone, 'arm' + s, top, lerp3(top, elbow, 0.84), 11.6, 9, 4);
    if (lit) g.ellOn(ember, 'je' + s, elbow, [8.4, 0, 0], [0, 8.4, 0], [0, 0, 8.4], 0);
    g.cone(stone, 'fore' + s, lerp3(elbow, wrist, 0.12), lerp3(elbow, wrist, 0.45), 9, 10, 3);
    g.cone(stone, 'fore' + s, lerp3(elbow, wrist, 0.45), wrist, 10, 7.4, 3);
    g.cone(gold, 'cuff' + s, lerp3(elbow, wrist, 0.72), lerp3(elbow, wrist, 0.9), 10, 9.2, 0.4);
    g.cone(gold, 'ring' + s, lerp3(top, elbow, 0.5), lerp3(top, elbow, 0.62), 11.4, 11, 0.4);
    openHand(g, stone, 'hand' + s, wrist, (s === 'R' ? Q.wayR : Q.wayL) ?? fa, s === 'R' ? Q.palmR : Q.palmL, 4.6, s === 'R' ? Q.curlR : Q.curlL, s === 'R' && !Q.seated ? 1 : 0.3, 4.5, (s === 'R' ? 1 : -1));
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.wake >= 0.9 ? ENEMY_RIM : null);
  if (Q.dust <= 0) return d;
  // DUST off him: from his lap as he wakes, from every joint once he moves; threads that widen as they fall, breaking up
  const out = new Px(C.w, C.h);
  out.d.set(d.px.d);
  const from: [V3, number][] = Q.seated
    ? [[J.leg.R.knee, 12], [J.leg.L.knee, 12], [add(J.leg.R.knee, [4, 14, 4]), 9], [J.arm.R.fist, 9], [J.arm.L.fist, 9]]
    : [[J.arm.R.elbow, 8], [J.arm.L.elbow, 8], [J.arm.R.top, 11], [J.arm.L.top, 11], [J.leg.L.knee, 8], [J.leg.R.knee, 7], [J.arm.R.fist, 14]];
  const pale: Ramp = ['#6a5458', '#94785f', '#c4a478', '#e6caa0', '#fbeccc'];
  from.forEach(([o, w], n) => {
    for (let i = 0; i < 95 * Q.dust; i++) {
      const k = mod(hash(i, n, 22) + Q.at / 30, 1) ** 1.5;
      const s = w * (0.35 + k * 0.9);
      const p = d.st.at(g.W([o[0] + (hash(i, n, 23) - 0.5) * s * 2, o[1] + (hash(i, n, 24) - 0.5) * s * 2, o[2] * (1 - k)]));
      if (dot3([k, 0, 0], [1, 0, 0]) > 0.3 && hash(i, n, 26) < k * 0.5) continue;
      const long = 1 + Math.round((1 - k) * 4);
      const v = parseInt(shadeOf(pale, 1.4 + hash(i, n, 25) * 2.6).slice(1), 16);
      for (let l = 0; l < long; l++) {
        const [x, y] = [Math.round(p[0]), Math.round(p[1]) + l];
        if (x < 0 || y < 0 || x >= C.w || y >= C.h) continue;
        out.d.set([(v >> 16) & 255, (v >> 8) & 255, v & 255, 255], (y * C.w + x) * 4);
      }
    }
  });
  return { ...d, px: out };
}
/** HIS THRONE, broken, as he leaves it. */
export function emptyThrone(yaw: number, C: Canvas = GU_CANVAS): Drawn {
  const g = new Fig(yaw);
  throne(g, true);
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}
