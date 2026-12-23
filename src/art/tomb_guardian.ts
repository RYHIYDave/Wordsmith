// THE GUARDIAN OF THE PYRAMID (big: near four times the hero's height): a seated king of sunlit stone in a row of seated kings, his hands
// on his knees, one like the other; till he has been passed. Then he burns through his own cracks and stands up out of his throne, and
// slabs of its back stay fast to his. Carved, not heaped: he keeps a statue's planes, its square kilt, its striped headcloth, its beard,
// and moves only where the stone has split: at his neck, his shoulders, elbows, waist, hips and knees, each joint open and lit from
// within. His flat hand is as broad as a man is high.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, project, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, STILL, TAU, clamp01, crack, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, linear, mod, planted, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose, Seg } from './desert_kit';
import { GILT, LAPIS, REDDLE, grow, openHand, sign } from './tomb_kit';
import { chips, dustOut } from './tomb_show';
import { dot } from './desert_show';

/** He and his brothers and their thrones, of the size they were first built. */
export const GU_SIZE = 1.1;

export const GU_CANVAS: Canvas = { w: 600, h: 520, ax: 300, ay: 340 };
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
  /** His throne with him: 0 none, 1 whole, 2 broken; how far from him it stands (f). */
  chair: number;
  chairAt: number;
  /** What of the throne's back is on his own, 0 none, 1. */
  slabs: number;
  /** The hand he strikes with turned broad to the eye, 0 to 1. */
  broad: number;
  /** A pillar's drum in his arms: its middle; is it there (0, 1). */
  drum: V3;
  has: number;
  /** HALF HIS FACE BROKEN OFF (1): the left of it and of its cloth, dark within, fire in its cracks. */
  half?: number;
  /** Stone broken off, frames ago (under 0: none). */
  chips: number;
}
/** IN HIS THRONE: as he was carved. */
export const GU_SEAT: GuPose = {
  hip: [-12, 0, -30], hips: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], handR: [3, -15, 79], handL: [3, 15, 79], footR: [38, -14, 17], footL: [38, 14, 17], outR: 0, outL: 0,
  elbowR: [-1, -0.35, -0.2], elbowL: [-1, 0.35, -0.2], kneeR: [1, 0, 1], kneeL: [1, 0, 1], wake: 0, seated: true, palmR: [0, 0, -1], palmL: [0, 0, -1], wayR: [1, 0, -0.16], wayL: [1, 0, -0.16], curlR: 0.22, curlL: 0.22, dust: 0, at: 0, brother: 0, chair: 1, chairAt: 0, slabs: 0, broad: 0, drum: [40, 0, 60], has: 0, chips: -1,
};
/** RISEN: one foot dragged forward, bowed at the neck to look for who woke him, his hands half open. */
export const GU_STAND: GuPose = {
  hip: [0, 0, -4], hips: [3, 2, 6], chest: [7, -2, -10], head: [2, 0, 14], handR: [2, -62, 74], handL: [32, 50, 82], footR: [-14, -18, 10], footL: [22, 17, 10], outR: -14, outL: 8,
  elbowR: [-0.8, -0.7, 0], elbowL: [-0.7, 0.8, 0], wake: 1, seated: false, palmR: [0.2, 0.9, 0], palmL: [0.2, -0.9, -0.2], wayR: [0.1, 0, -1], wayL: [0.2, 0, -1], curlR: 0.5, curlL: 0.6, dust: 0.5, at: 0, brother: 0, chair: 0, chairAt: 0, slabs: 1, broad: 0, drum: [40, 0, 60], has: 0, chips: -1,
};
/** THE HAND OVER HIM: all of him reared back on his rear foot, the other come off the floor for the step it will bring down, his chest an arch,
 *  one open palm turned broad over his head against the ceiling, the other hand held out over the place. */
export const GU_TOP: GuPose = {
  ...GU_STAND, hip: [-12, 0, -10], hips: [-12, -3, -16], chest: [-22, -6, -18], head: [26, 4, 30], handR: [-52, -50, 212], handL: [58, 42, 126], footR: [-30, -20, 10], footL: [34, 17, 24], toeR: 0, toeL: -16, outR: -40, outL: 4,
  elbowR: [-0.5, -1, 0.2], elbowL: [0, 1, -0.3], palmR: [1, 0, -0.1], palmL: [0.4, 0, -1], wayR: [-0.05, -0.1, 1], curlR: 0.02, curlL: 0.35, dust: 1, at: 7, broad: 1,
};
/** IT IS DOWN: one knee driven into the floor, his whole weight gone through a straight arm into the flat of his hand before it; his other
 *  fist braced on his thigh; his face up, on the one he struck at. */
export const GU_DOWN: GuPose = {
  ...GU_STAND, hip: [14, 0, -46], hips: [20, 0, 10], chest: [26, 0, 12], head: [-46, 0, -20], handR: [97, -14, 11], handL: [38, 27, 62], footR: [-34, -19, 14], footL: [46, 21, 10], toeR: 62, toeL: 0, outR: -12, outL: 10,
  elbowR: [0, -1, 0.3], elbowL: [-0.6, 1, 0.3], kneeR: [0.6, 0, -1], kneeL: [1, 0.25, 0.7], palmR: [0, 0, -1], palmL: [0, -0.3, -1], wayR: [1, 0, 0], curlR: 0, curlL: 1.35, dust: 1, at: 12, broad: 0,
};
export const guHand = (Q: GuPose): V3 => jointsOf(FRAME, Q).arm.R.fist;

const speck = (r: Ramp, h: Hit): string | null => {
  const n = hash(h.x, h.y, 17);
  return n < 0.045 ? shadeOf(r, h.tone - 1) : n > 0.975 ? shadeOf(r, h.tone + 1) : null;
};
/** Old paint on stone: there in some places, worn away in the rest. */
const worn = (q: V3, s: number, much: number): boolean => hash(Math.floor(q[0] / 5 + q[1] / 7), Math.floor(q[2] / 5), s) * 0.6 + hash(Math.floor(q[1] / 2), Math.floor(q[2] / 2), s + 1) * 0.4 < much;

/** THE THRONE: a block seat with signs of the tomb's own down its sides, a tall back, a step for his feet. `broken`: he has torn free of it. */
export function throne(g: Fig, broken: boolean, seed = 0, at = 0): void {
  const from = g.sc.prims.length;
  const st = g.sc.mat({
    ramp: SEAT, crease: 0.25,
    paint: (h) => {
      const q = add(g.own(h), [-at, 0, 0]);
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
  if (at) for (let i = from; i < g.sc.prims.length; i++) {
    const p = g.sc.prims[i];
    if (p.k === 'box') g.sc.prims[i] = { ...p, c: add(p.c, mul(g.F, at)) };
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
  if (Q.half) {
    // (what of his head is gone: over a jagged line from his brow to his jaw all of the left of it, a bite out of the cloth behind)
    const broke = (h: Hit): string | null | undefined => {
      if (!['head', 'nem'].includes(h.prim.tag ?? '') && h.prim.piece !== 'fillet') return undefined;
      const q = H.back(g.own(h));
      const line = -2.4 + Math.sin(q[2] * 0.55) * 1.6 + (hash(Math.floor(q[2] / 3), 4, 95) - 0.5) * 3 + Math.max(0, 172 - q[2]) * 0.5 + (h.prim.tag === 'nem' ? Math.max(0, -q[0] - 4) * 0.5 : 0);
      const d = Math.min(q[1] - line, 24 - Math.abs(q[2] - 181));
      if (d < 0) return undefined;
      if (d < 1.5) return STONE[4];
      const c = crack(q, 15);
      return c < 0.55 ? FLAME[4] : c < 1.3 ? FLAME[2] : d < 3 ? STONE[1] : h.tone > 2 ? '#3a2438' : '#22142a';
    };
    for (const i of [stone, striped, gold]) { const m = g.sc.mats[i]; const was = m.paint; g.sc.mats[i] = { ...m, paint: (h: Hit) => { const b = broke(h); return b === undefined ? (was ? was(h) : null) : b; } }; }
  }
  if (Q.chair > 0) throne(g, Q.chair > 1, Q.brother, Q.chairAt);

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
  if (Q.slabs > 0) {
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
    for (const s of Q.half ? [-1] : [1, -1]) {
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
  // (the palm turned some way toward the eye, whichever side of him it is on)
  const eyeWay: V3 = [Math.cos(yaw * Math.PI / 180), -Math.sin(yaw * Math.PI / 180), 0];
  const seen = dot3(eyeWay, [1, 0, 0]) >= 0 ? 1 : -1;
  const broad = norm(lerp3(norm(Q.palmR), norm(add([1, 0, 0], mul(eyeWay, 1.1 * seen))), Q.broad));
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
    openHand(g, stone, 'hand' + s, wrist, (s === 'R' ? Q.wayR : Q.wayL) ?? fa, s === 'R' ? broad : Q.palmL, 4.6, s === 'R' ? Q.curlR : Q.curlL, s === 'R' && !Q.seated ? 1 : 0.3, 4.5, (s === 'R' ? 1 : -1));
  }
  if (Q.has > 0) drumOf(g, Q.drum, [0, 1, 0], 0);
  if (Q.chips >= 0) chips(g, stone, Q.has > 0 ? add(Q.drum, [-6, 0, -14]) : [Q.chairAt - 20, 0, 90], Q.has > 0 ? [0.4, 0.2, 0] : [0.5, 0, 0], Q.chips, 22, 6.5, 70, 21, 30, 40);
  grow(g, GU_SIZE);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.wake >= 0.9 ? ENEMY_RIM : null);
  if (Q.chips >= 0) dustOut(d.px, g, C, Q.has > 0 ? [Q.drum[0], Q.drum[1], 40] : [Q.chairAt - 14, 0, 60], Q.chips, 62, 23, 1.4);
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
  grow(g, GU_SIZE);
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
}

// ------------------------------------------------------------------------------------------------ WHAT HE BREAKS
/** A PILLAR'S DRUM, painted in bands, broken at both faces; its axis `ax`, rolled `turn` (turns). */
const DRUM_R = 21;
export function drumOf(g: Fig, c: V3, ax: V3, turn: number): void {
  const A = norm(ax);
  const X = norm(cross(A, [0, 0, 1]), [1, 0, 0]);
  const Z = cross(X, A);
  const face = norm(sub(g.W(A), g.W([0, 0, 0])));
  const st = g.sc.mat({
    ramp: STONE, crease: 0.25,
    paint: (h) => {
      const v = sub(g.own(h), c);
      const a = dot3(v, A);
      const r = Math.hypot(dot3(v, X), dot3(v, Z));
      const w = Math.atan2(dot3(v, Z), dot3(v, X)) / TAU + turn;
      if (Math.abs(dot3(h.n, face)) > 0.72) return r > 17.5 ? shadeOf(STONE, h.tone - 1) : crack([dot3(v, X) + Math.cos(turn * TAU) * 9, a, dot3(v, Z) + Math.sin(turn * TAU) * 9], 11) < 0.9 ? shadeOf(STONE, h.tone - 1.6) : Math.abs(mod(w * 3, 1) - 0.5) < 0.05 ? shadeOf(STONE, h.tone - 1) : null;
      // (fluted stone, a gold band at each end and one of blue between, worn: what is left of them shows that it turns)
      if (Math.abs(a) > 10.6 || Math.abs(a) < 2.6) return hash(mod(Math.floor(w * 32), 4), 1, 3) < 0.3 ? null : shadeOf(Math.abs(a) > 10 ? GILT : LAPIS, h.tone);
      return mod(w * 16, 1) < 0.3 ? shadeOf(STONE, h.tone - 1.5) : null;
    },
  });
  const w0 = g.W([0, 0, 0]);
  const n = norm(sub(g.W(A), w0));
  const m = dot3(sub(g.W(c), w0), n) + dot3(w0, n);
  const from = g.sc.prims.length;
  g.cone(st, 'drum', add(c, mul(A, -40)), add(c, mul(A, 40)), DRUM_R, DRUM_R, 0);
  // (its faces cut flat, one of them broken slantwise)
  const t = norm(add(n, mul(norm(sub(g.W(X), w0)), 0.22)));
  g.sc.prims[from] = { ...g.sc.prims[from], cuts: [{ n: [0, 0, -1], o: 0 }, { n: mul(t, -1), o: -dot3(g.W(c), t) + 14.5 }, { n, o: m + 14.5 }] };
}
/** THE PILLAR HE TAKES IT FROM: a fluted shaft, and lying over it where it has slid the drum he wants (`f` 0); that gone, the shaft alone, its head broken
 *  in steps, a long split down it, its paint knocked off, crumbs of it about its foot (`f` 1). */
export function pillar(yaw: number, f: number, C: Canvas = GU_CANVAS): Px {
  const g = new Fig(yaw);
  const top = 78 - DRUM_R;
  const st = g.sc.mat({
    ramp: STONE, crease: 0.3,
    paint: (h) => {
      const v = g.own(h);
      if (h.n[2] > 0.72) return crack([v[0], v[1], 0], 8) < 1 ? shadeOf(STONE, h.tone - 2) : null;
      const w = Math.atan2(v[1], v[0]) / TAU;
      if (f && Math.abs(w * 40 + 7 + Math.sin(v[2] * 0.4) * 1.6) < 0.5 && v[2] > 14) return STONE[0];
      if (v[2] > 12 && v[2] < 17) return shadeOf(GILT, h.tone);
      if (v[2] > 19 && v[2] < 23) return shadeOf(LAPIS, h.tone);
      if (v[2] > top - 13 && v[2] < top - 5 && !(f && hash(Math.floor(w * 14), Math.floor(v[2] / 4), 3) < 0.55)) return shadeOf(v[2] > top - 10 ? GILT : LAPIS, h.tone);
      return mod(w * 16, 1) < 0.3 ? shadeOf(STONE, h.tone - 1.5) : null;
    },
  });
  // (stone broken or sawn off flat, or on a slant)
  const flat = (o: number, n: V3 = [0, 0, 1]): void => { const i = g.sc.prims.length - 1; g.sc.prims[i] = { ...g.sc.prims[i], cuts: [{ n: norm(n), o }, { n: [0, 0, -1], o: 0 }] }; };
  g.cone(st, 'base', [0, 0, 0], [0, 0, 20], 25, 24, 0);
  flat(9);
  if (!f) { g.cone(st, 'shaft', [0, 0, 6], [0, 0, top + 18], 19.5, 19, 0); flat(top); drumOf(g, [0, 0, 78], [0, 1, 0], 0); } else {
    // (what is left of its head: broken off on a slant in three pieces, the highest behind)
    g.cone(st, 'shaft', [0, 0, 6], [0, 0, top + 18], 19.5, 19, 0);
    flat(top - 15, [0.16, 0.1, 1]);
    for (const [a, q, u] of [[2.4, 10, -2], [3.9, 9, -8], [0.9, 11, -11]] as const) { g.cone(st, 'head' + a, [Math.cos(a) * q, Math.sin(a) * q, top - 34], [Math.cos(a) * q, Math.sin(a) * q, top + 18], 8.6, 8.2, 0); flat(top + u, [Math.cos(a * 3) * 0.3, Math.sin(a * 3) * 0.3, 1]); }
    for (let i = 0; i < 12; i++) { const a = hash(i, 1, 61) * TAU; const r = 2 + hash(i, 2, 61) ** 2 * 5; const q = 27 + hash(i, 3, 61) * 16; g.boxOn(st, 'crumb' + i, [Math.cos(a) * q, Math.sin(a) * q, r * 0.5], [Math.cos(a + 1) * r, Math.sin(a + 1) * r, 0], [-Math.sin(a + 1) * r * 0.8, Math.cos(a + 1) * r * 0.8, 0], [0, 0, r * 0.55], r * 0.15, 0); }
  }
  grow(g, GU_SIZE);
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null).px;
}
/** IT ROLLS: one eighth of its round (its strokes are eight), over and over. */
export function rolling(yaw: number, f: number, C: Canvas = GU_CANVAS): Px {
  const g = new Fig(yaw);
  drumOf(g, [0, 0, DRUM_R], [0, 1, 0], -f / 48);
  grow(g, GU_SIZE);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  for (let j = 0; j < 2; j++) dustOut(d.px, g, C, [-16 - j * 7, (j - 0.5) * 16, 1], 5 + mod(f * 2 + j * 5, 11), 17, 31 + j + Math.floor(f / 3) * 7, 0.5);
  return d.px;
}
/** THE FLOOR UNDER HIS HAND, `f` frames after: the slabs round it kicked up on edge and fallen back askew, cracks run out from it, hot at first. */
export function brokenFloor(f: number, C: Canvas = GU_CANVAS): Px {
  const FL: Ramp = ['#17101e', '#33252f', '#5a4444', '#80624f', '#a88462'];
  const g = new Fig(0);
  const s = f / 30;
  const under = new Px(C.w, C.h);
  for (let i = 0; i < 13; i++) {
    let a = (i / 13) * TAU + hash(i, 1, 3) * 0.4;
    const long = (62 + hash(i, 2, 3) * 74) * Math.min(1, 0.35 + s / 0.12);
    let [x, y] = [0, 0];
    for (let r = 0; r < long; r += 0.7) {
      if (r % 13 < 0.7) a += (hash(i, Math.floor(r / 13), 4) - 0.5) * 1.2;
      x += Math.cos(a) * 0.7;
      y += Math.sin(a) * 0.7;
      const p = project(g.W([x, y, 0]), 'front');
      const w = r < long * 0.35 ? 4 : r < long * 0.7 ? 3 : 2;
      dot(under, C.ax + p[0] - 1, C.ay + p[1], s < 0.1 ? FLAME[4] : s < 0.27 ? FLAME[r < long * 0.6 ? 3 : 2] : s < 0.5 && r < long * 0.5 ? FLAME[1] : FL[0], w);
    }
  }
  const st = g.sc.mat({ ramp: FL, crease: 0.3, paint: (h) => (crack(g.own(h), 9) < 0.5 ? shadeOf(FL, h.tone - 1) : hash(h.x, h.y, 6) < 0.05 ? shadeOf(FL, h.tone + 1) : null) });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + (hash(i, 3, 3) - 0.5) * 0.35;
    const r = 27 + hash(i, 4, 3) * 15;
    // (thrown up on its inner edge, over its rest, back)
    const peak = 0.55 + hash(i, 5, 3) * 0.75;
    const rest = 0.12 + hash(i, 6, 3) * 0.3;
    const k = s < 0.1 ? smooth(s / 0.1) * peak : s < 0.42 ? lerp(peak, rest, easeIn((s - 0.1) / 0.32)) : rest;
    const hop = s < 0.42 ? Math.sin(clamp01(s / 0.42) * Math.PI) * 9 * hash(i, 7, 3) : 0;
    const o: V3 = [Math.cos(a), Math.sin(a), 0];
    const t: V3 = [-o[1], o[0], 0];
    const l = 8 + hash(i, 8, 3) * 6;
    const out: V3 = [o[0] * Math.cos(k), o[1] * Math.cos(k), -Math.sin(k)];
    const up = cross(out, t);
    g.boxOn(st, 'slab' + i, add(mul(o, r), [0, 0, Math.sin(k) * l + 0.6 + hop]), mul(out, l), mul(t, 7 + hash(i, 9, 3) * 5), mul(up, 2.6), 0.8, 0);
  }
  chips(g, st, [0, 0, 4], [1, 0, 0], f, 14, 4.4, 60, 5, 26, 2);
  chips(g, st, [0, 0, 4], [-0.8, -0.6, 0], f, 12, 3.8, 60, 6, 26, 2);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
  for (let k = 0; k < C.w * C.h; k++) if (!d.px.d[k * 4 + 3] && under.d[k * 4 + 3]) d.px.d.set(under.d.subarray(k * 4, k * 4 + 4), k * 4);
  return d.px;
}
/** THE DUST the hand drives out from under it. */
export function handDust(f: number, C: Canvas = GU_CANVAS): Px {
  const px = new Px(C.w, C.h);
  const g = new Fig(0);
  dustOut(px, g, C, [0, 0, 1], f, 116, 41, 2.2, undefined, 1);
  dustOut(px, g, C, [0, 0, 3], f - 3, 78, 42, 1.4, undefined, 1);
  return px;
}

// ------------------------------------------------------------------------------------------------ HIS MOVES
const STAND: Clip<GuPose> = { frames: 90, loop: true, pose: (f) => { const b = Math.sin((f / 90) * TAU); const c = Math.sin((f / 90) * TAU + 1.1); return { ...GU_STAND, hip: [0, c * 1.4, -4 + b], chest: [7 - b * 2, -2 + c, -10], head: [2 + b * 1.5, 0, 14 + c * 8], handR: [2, -62, 74 + b * 2], handL: [32, 50, 82 + b * 2.4], at: (f / 90) * 30, dust: 0.4 }; } };
/** HE SITS AS HE WAS CARVED; and he wakes, 132 frames: dust from his lap (to 26); a crack of light along his eyes; his head comes round, stone
 *  grinding; his hands leave his knees and close on the throne's arms; he heaves himself up off it, its back breaking with him; (from there on the throne is a thing of its own, broken); one great
 *  step down before it, and he draws himself up to his height. */
const SITTING: Clip<GuPose> = { frames: 1, loop: true, pose: () => GU_SEAT };
export const GU_OUT = 62;
const wakes = (f: number): number => GU_OUT * smooth((f - 74) / 38);
const WAKE: Clip<GuPose> = {
  frames: 132, carry: (f) => [wakes(f), 0],
  pose: (() => {
    const b = keyed<GuPose>(GU_SEAT, [
      [0, {}], [10, { dust: 0.5 }], [26, { dust: 1, wake: 0.2 }], [27, { wake: 0.5 }, linear], [40, {}], [54, { head: [10, 0, 24], wake: 0.6 }],
      [64, { handR: [-4, -40, 62], handL: [-4, 40, 62], wayR: [0.4, 0, -1], wayL: [0.4, 0, -1], curlR: 0.8, curlL: 0.8, chest: [14, 0, 0], head: [-6, 0, 16] }], [73, { chest: [24, 0, 0], hips: [6, 0, 0], head: [-26, 0, 8], hip: [-10, 0, -31] }],
      [74, { wake: 1, seated: false, slabs: 1, chair: 2 }, linear], [88, { hip: [8, 0, -22], hips: [18, 0, -6], chest: [30, 0, -10], head: [-30, 0, 8], handR: [6, -56, 66], handL: [22, 52, 70], elbowR: [-0.8, -0.7, 0], elbowL: [-0.7, 0.8, 0], dust: 1.2 }, easeIn],
      [102, { ...GU_STAND, hip: [2, 0, -14], hips: [10, 0, 4], chest: [22, 0, -8], head: [-12, 0, 6], chair: 2, dust: 1.2 }], [118, { hip: [0, 0, -2], hips: [-4, 0, 0], chest: [-12, 0, 0], head: [6, 0, 0], handR: [-6, -66, 84], handL: [12, 62, 92], dust: 0.8 }], [132, { ...GU_STAND, chair: 2 }],
    ]);
    // (his feet in the hall's own place: off the throne's step, one and then the other)
    const R = planted(GU_SEAT.footR, [[92, 106, [GU_OUT - 14, -18, 10], 9]]);
    const L = planted(GU_SEAT.footL, [[78, 92, [GU_OUT + 22, 17, 10], 12]]);
    return (f) => {
      const q = b(f);
      const c = wakes(f);
      const own = (p: V3): V3 => [p[0] - c, p[1], p[2]];
      const grind = (f > 40 && f < 54) || (f > 64 && f < 80) ? Math.sin(f * 2.9) * 0.7 : 0;
      return { ...q, seated: f < 74, chair: f < 74 ? 1 : 0, slabs: f < 74 ? 0 : 1, wake: f < 27 ? 0 : f < 74 ? 0.5 : 1, footR: own(R(f)), footL: own(L(f)), chairAt: -c, hip: add(q.hip, [-c * (f < 88 ? 1 : 1 - smooth((f - 88) / 14)), grind, 0]), at: f, chips: f >= 74 ? f - 74 : -1 };
    };
  })(),
};
/** HIS WALK, 60 frames a round: a foot dragged free, carried, dropped; the whole of him comes down on it. */
export const GU_PACE = 0.72 * 39.19 / 30 / GU_SIZE;
const WALK: Clip<GuPose> = {
  frames: 60, loop: true, carry: (f) => [f * GU_PACE, 0],
  pose: (f) => {
    const p = f / 60;
    const go = GU_PACE * 60;
    const [r, ru] = stride(p, 0.64, go, 15);
    const [l, lu] = stride(p + 0.5, 0.64, go, 15);
    const sink = (k: number): number => { const q = mod(k, 1); return q < 0.5 ? Math.sin(Math.min(1, q / 0.13) * Math.PI * 0.5) * (1 - smooth((q - 0.13) / 0.36)) : 0; };
    const S = sink(p) + sink(p + 0.5);
    const side = Math.cos((p - 0.12) * TAU);
    return { ...GU_STAND, hip: [2, -side * 6, -4 - S * 7], hips: [4, side * 4, -side * 9], chest: [8 + S * 7, -side * 6, side * 15 - 2], head: [-4 - S * 5, side * 2, -side * 8 + 6], footR: [r - 2, -18, 10 + ru], footL: [l - 2, 17, 10 + lu], toeR: ru > 2 ? 14 : 0, toeL: lu > 2 ? 14 : 0, handR: [8 + side * 22, -58, 72 - S * 4], handL: [14 - side * 22, 55, 74 - S * 4], at: (f / 60) * 30, dust: 0.5 + S * 0.6 };
  },
};
/** THE FLAT HAND, 128 frames: he sinks and draws it back behind him; hauls it up, his weight going onto his rear foot, till he stands an arch
 *  under it, one foot off the floor (his warning, to 54); all of him comes down after it (56); it stays down, he leans on it (to 82); drags
 *  himself up off it. */
export const GU_HIT = 56;
const SLAM: Clip<GuPose> = {
  frames: 128, hit: GU_HIT,
  pose: (() => {
    const b = keyed<GuPose>(GU_STAND, [
      [0, {}], [14, { hip: [-6, 0, -16], hips: [10, 0, -14], chest: [18, -4, -26], head: [-20, 0, 32], handR: [-38, -58, 78], handL: [44, 40, 92], curlR: 0.3, dust: 0.8 }], [30, { hip: [-10, 0, -8], hips: [-4, 0, -16], chest: [-6, -6, -24], head: [4, 0, 34], handR: [-46, -70, 146], handL: [56, 42, 116], broad: 0.6, wayR: [-0.5, -0.4, 0.8] }],
      [43, GU_TOP], [54, { hip: [-17, 0, -12], hips: [-14, -3, -18], chest: [-28, -6, -20], head: [34, 4, 32], handR: [-66, -50, 206], dust: 1.2 }],
      [55, { hip: [2, 0, -14], hips: [0, 0, -4], chest: [-2, 0, -6], head: [4, 0, 6], handR: [-14, -44, 226], broad: 0.5, wayR: [0.3, 0, 1], handL: [48, 44, 96] }, linear], [56, { ...GU_DOWN, hip: [14, 0, -44] }, linear],
      [59, { hip: [15, 0, -48], chest: [28, 0, 12], head: [-50, 0, -20] }, easeOut], [66, {}], [82, { hip: [14, 0, -46], dust: 0.7 }],
      [92, { hip: [6, 0, -44], chest: [34, 0, 6], head: [-44, 0, -10], handR: [84, -18, 13], curlR: 0.5 }], [106, { hip: [0, 0, -14], hips: [12, 0, 4], chest: [24, 0, -6], head: [-22, 0, 6], handR: [42, -50, 54], handL: [34, 44, 74], wayR: [0.6, 0, -0.8], palmR: [0.2, 0.9, 0], curlR: 0.6, curlL: 0.8, kneeR: [1, -0.35, 0] }], [128, { ...GU_STAND, wayR: [0.1, 0, -1] }],
    ]);
    const R = planted(GU_STAND.footR, [[4, 14, [-30, -20, 10], 8], [55, 56, [-34, -19, 14], 0], [92, 106, [-10, -19, 10], 9], [112, 124, GU_STAND.footR, 7]]);
    const L = planted(GU_STAND.footL, [[36, 45, [34, 17, 24], 0], [54, 56, [46, 21, 10], 0], [108, 122, GU_STAND.footL, 9]]);
    return (f) => { const q = b(f); const s = f > 43 && f < 55 ? Math.sin(f * 2.3) * 0.9 : f > 84 && f < 104 ? Math.sin(f * 2) * 0.6 : 0; return { ...q, footR: R(f), footL: L(f), toeR: f >= 55 && f < 95 ? 62 : 0, toeL: f > 38 && f < 55 ? -16 : 0, handR: f < 56 || f > 84 ? add(q.handR, [0, s, 0]) : q.handR, at: f }; };
  })(),
};
/** THE DRUM, 124 frames: he takes a pillar's top drum in both arms; it does not give; it gives (34); he swings it down behind him and holds it
 *  there (his warning, to 70); bowls it along the floor with all of him behind it (it leaves him at 72). */
export const GU_BOWL = 72;
const BOWL: Clip<GuPose> = {
  frames: 124, hit: GU_BOWL,
  pose: (() => {
    const hug: Partial<GuPose> = { hip: [6, 0, -14], hips: [10, 0, 0], chest: [18, 0, 0], head: [-16, 0, 0], drum: [52, 0, 78] };
    const b = keyed<GuPose>({ ...GU_STAND, drum: [52, 0, 78] }, [
      [0, {}], [14, hug], [22, { hip: [4, 0, -16], chest: [16, 0, 8], hips: [8, 0, 6] }], [32, { hip: [2, 0, -12], chest: [6, 0, -12], hips: [2, 0, -8], head: [-4, 0, 4] }],
      [38, { hip: [-6, 0, -6], hips: [-8, 0, 0], chest: [-14, 0, -4], head: [8, 0, 0], drum: [40, -4, 104] }, easeOut], [48, { hip: [-6, 0, -8], chest: [-4, -6, -24], hips: [-2, 0, -14], drum: [26, -36, 96], head: [0, 0, 30] }],
      [60, { hip: [-16, 0, -26], hips: [14, 0, -26], chest: [20, -4, -34], head: [-28, 0, 56], drum: [-38, -46, 42] }], [70, { hip: [-22, 0, -29], hips: [16, 0, -30], chest: [22, -4, -38], drum: [-50, -46, 48] }],
      [71, { hip: [8, 0, -30], hips: [24, 0, -6], chest: [26, 0, -8], head: [-40, 0, 14], drum: [14, -34, 26] }, linear], [72, { hip: [30, 0, -36], hips: [32, 0, 16], chest: [30, 0, 16], head: [-56, 0, -28], drum: [92, -16, 22] }, linear],
      [77, { hip: [32, 0, -36], hips: [34, 0, 24], chest: [34, 0, 24], head: [-60, 0, -40] }, easeOut], [90, { hip: [28, 0, -32] }], [108, { hip: [4, 0, -10], hips: [8, 0, 6], chest: [14, 0, -4], head: [-10, 0, 6] }], [124, { ...GU_STAND }],
    ]);
    const R = planted(GU_STAND.footR, [[40, 56, [-30, -22, 10], 10], [71, 76, [-20, -22, 13], 3], [92, 108, GU_STAND.footR, 9]]);
    const L = planted(GU_STAND.footL, [[4, 12, [28, 19, 10], 6], [66, 72, [64, 20, 10], 8], [104, 120, GU_STAND.footL, 9]]);
    return (f) => {
      const q = b(f);
      const s = f > 14 && f < 34 ? Math.sin(f * 2.7) * 1.1 : f > 58 && f < 71 ? Math.sin(f * 2.3) * 0.8 : 0;
      const held = f < 34 ? add(q.drum, [0, s, 0]) : q.drum;
      const k = f < 14 ? smooth(f / 14) : f <= 72 ? 1 : f < 80 ? 1 : 1 - smooth((f - 80) / 30);
      // (his hands on the drum's two faces; the one that lets go last carries on after it)
      const gone = f > 72 ? Math.min(1, (f - 72) / 5) : 0;
      const on = (y: number): V3 => add(held, [-7, y * 19, -5]);
      const after: V3 = [118, 6, 58 + gone * 30];
      return {
        ...q, drum: held, has: f >= 10 && f <= 72 ? 1 : 0, handR: lerp3(GU_STAND.handR, f > 72 ? lerp3(on(-1), after, easeOut(gone)) : on(-1), k), handL: lerp3(GU_STAND.handL, f > 72 ? lerp3(on(1), [30, 66, 88], easeOut(gone)) : on(1), k),
        palmR: k > 0.5 && f <= 74 ? [0, 1, 0] : GU_STAND.palmR, palmL: k > 0.5 && f <= 74 ? [0, -1, 0] : GU_STAND.palmL, wayR: k > 0.5 && f <= 74 ? [1, 0, -0.1] : f > 72 && f < 92 ? [0.7, 0.1, 0.7] : [0.1, 0, -1], wayL: k > 0.5 && f <= 74 ? [1, 0, -0.1] : [0.1, 0, -1], curlR: f > 72 ? 0.3 : 0.25, curlL: 0.3,
        footR: R(f), footL: L(f), toeR: f > 71 && f < 92 ? 44 : 0, at: f, dust: 0.7, chips: f >= 34 && f <= 72 ? f - 34 : -1,
      };
    };
  })(),
};
const HURT: Clip<GuPose> = { frames: 16, pose: (() => { const b = keyed<GuPose>(GU_STAND, [[0, {}], [2, { hip: [-6, 0, -6], hips: [-4, 3, 8], chest: [-10, 6, 12], head: [-14, 6, 26], handL: [38, 60, 100], dust: 1.6 }, easeOut], [8, { hip: [-2, 0, -9], chest: [14, 0, -10], head: [8, 0, 6] }], [16, { ...GU_STAND }]]); return (f) => ({ ...b(f), at: f * 1.5 }); })() };
/** BROKEN DOWN, 44 frames: one knee, the other, both hands to the floor; he gets his chest up again. */
const KNEEL: Partial<GuPose> = {
  hip: [6, 0, -50], hips: [4, 0, 0], chest: [20, 0, -4], head: [-16, 0, 0], handR: [44, -40, 14], handL: [20, 52, 48], footR: [-36, -17, 12], footL: [-32, 17, 12], toeR: 66, toeL: 66, kneeR: [0.7, -0.1, -1], kneeL: [0.7, 0.1, -1], palmR: [0, 0, -1], palmL: [0.2, -0.9, -0.2], wayR: [1, -0.1, 0], wayL: [0.2, 0, -1], elbowR: [-0.2, -1, 0.2], curlR: 0.15, curlL: 0.6, dust: 0.5,
};
const FELLED: Clip<GuPose> = {
  frames: 44,
  pose: (() => {
    const b = keyed<GuPose>(GU_STAND, [[0, {}], [5, { chest: [-14, 6, 10], head: [-30, 0, 20], hip: [-4, 0, -4], dust: 1.6 }, easeOut], [15, { hip: [4, -4, -42], hips: [12, 6, 0], chest: [26, 8, 0], head: [-10, 0, 0], handR: [40, -44, 40], handL: [28, 50, 60], kneeR: [0.7, -0.1, -1] }, easeIn], [18, { hip: [4, -4, -40] }], [27, { ...KNEEL, hip: [8, 0, -52], chest: [40, 0, 0], head: [6, 0, 0], handL: [50, 38, 16], wayL: [1, 0.1, 0], palmL: [0, 0, -1], dust: 1.6 }, easeIn], [30, { hip: [8, 0, -50] }], [44, KNEEL]]);
    const R = planted(GU_STAND.footR, [[8, 15, [-36, -17, 12], 6]]);
    const L = planted(GU_STAND.footL, [[17, 27, [-32, 17, 12], 5]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: 66 * clamp01((f - 8) / 7), toeL: 66 * clamp01((f - 17) / 9), kneeL: f > 17 ? [0.7, 0.1, -1] : [1, 0.35, 0], at: f });
  })(),
};
/** ON HIS KNEES, NINE PICTURES AND NO MOVE: his head turned from his right (0) to his left (8): it goes wherever the hero goes. */
const LOOKS: Clip<GuPose> = { frames: 9, pose: (f) => ({ ...GU_STAND, ...KNEEL, head: [-16, (4 - f) * 1.5, (f - 4) * 17], chest: [20, 0, -4 + (f - 4) * 2.5], at: f * 3 }) as GuPose };
/** HIS END, 120 frames: from his knees he throws himself back, comes down sitting, slides till the wall has his back; draws up his knees, sets
 *  his hands on them as they were carved; his head comes level; the cracks go dark; last his eyes. */
export const GU_SITS: Partial<GuPose> = {
  hip: [-38, 0, -66], hips: [-4, 0, 0], chest: [2, 0, 0], head: [0, 0, 0], handR: [-24, -17, 62], handL: [-24, 17, 62], footR: [20, -15, 10], footL: [20, 15, 10], toeR: 0, toeL: 0, outR: -4, outL: 4, kneeR: [0.3, 0, 1], kneeL: [0.3, 0, 1], elbowR: [-1, -0.5, -0.2], elbowL: [-1, 0.5, -0.2],
  palmR: [0, 0, -1], palmL: [0, 0, -1], wayR: [1, 0, -0.35], wayL: [1, 0, -0.35], curlR: 0.35, curlL: 0.35,
};
const DIE: Clip<GuPose> = {
  frames: 120,
  pose: (() => {
    const b = keyed<GuPose>({ ...GU_STAND, ...KNEEL }, [
      [0, {}], [7, { chest: [-16, 4, 6], head: [-34, 0, 10], handR: [30, -58, 92], handL: [26, 58, 96], dust: 1.8 }, easeOut], [16, { hip: [0, 0, -30], hips: [-4, 0, 0], chest: [-6, 0, 0], head: [-10, 0, 0], handR: [6, -62, 70], handL: [6, 60, 70] }],
      [28, { hip: [-30, 0, -62], hips: [-8, 0, 0], chest: [10, 0, 0], head: [14, 0, 0], handR: [-46, -56, 14], handL: [-46, 56, 14], kneeR: [0.4, 0, 1], kneeL: [0.4, 0, 1], wayR: [0.6, -0.4, -0.2], wayL: [0.6, 0.4, -0.2], palmR: [0, 0, -1], palmL: [0, 0, -1], dust: 2 }, easeIn], [31, { hip: [-32, 0, -59] }], [35, { hip: [-38, 0, -66], chest: [16, 0, 0], head: [24, 0, 6] }],
      [52, { dust: 0.8 }], [72, { ...GU_SITS, head: [26, 0, 8] }], [88, { head: [0, 0, 0], dust: 0.5 }], [120, { dust: 0 }],
    ]);
    const R = planted(KNEEL.footR as V3, [[10, 22, [14, -16, 10], 10], [54, 66, [20, -15, 10], 4]]);
    const L = planted(KNEEL.footL as V3, [[14, 27, [18, 16, 10], 10], [58, 70, [20, 15, 10], 4]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: 66 * (1 - clamp01((f - 10) / 10)), toeL: 66 * (1 - clamp01((f - 14) / 10)), wake: f < 92 ? 1 : f < 108 ? 0.5 : 0, at: f });
  })(),
};
export const GU_CLIPS = { seat: SITTING, wake: WAKE, stand: STAND, walk: WALK, attack: SLAM, drum: BOWL, hurt: HURT, felled: FELLED, looks: LOOKS, die: DIE };
const big = (p: V3): V3 => mul(p, GU_SIZE);
export const guPalm = (Q: GuPose): V3 => { const a = jointsOf(FRAME, Q).arm.R; return big(add(a.fist, mul(norm(Q.wayR ?? sub(a.fist, a.elbow)), 13))); };
export const guDrum = (Q: GuPose): V3 => big(Q.drum);
export const guChest = (Q: GuPose): V3 => big(jointsOf(FRAME, Q).chest.to([2, 0, 138]));
export const guFeet = (Q: GuPose): V3[] => { const J = jointsOf(FRAME, Q); return [big(J.leg.R.ankle), big(J.leg.L.ankle)]; };
