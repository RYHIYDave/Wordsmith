// THE JACKALS OF THE OPEN DUNES (small, in big packs): sand-coloured, a black cape of hair from the neck to the tail; lean, high in the
// shoulder and falling away to a narrow rump, ribs showing, a thin muzzle carried low, and the one thing to know them by: TWO GREAT
// RAGGED EARS standing straight up. (The hounds are black, square and cropped; the fog wolves pale, their ears laid back, their legs
// lost in fog.) Its paws are set by the pose, each leg bent to reach its own, so that they grip the floor when it walks.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, bend, hash, mod, reach, seg, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';

export const JK_CANVAS: Canvas = { w: 200, h: 170, ax: 100, ay: 120 };
const FUR: Ramp = ['#5a3440', '#8e5a4c', '#c89468', '#ecca98', '#fbeccb'];
const BLACK: Ramp = ['#0e0a16', '#191322', '#2a2133', '#433849', '#75697a'];
const PALE: Ramp = ['#6e5058', '#a88a80', '#dcc6a8', '#f6ead0', '#fffaea'];
const FANG: Ramp = ['#6a5a50', '#a89a86', '#d8ccb4', '#f6f0dc', '#ffffff'];
const MAW: Ramp = ['#2a0614', '#3e0a1c', '#5e142a', '#8a2438', '#b83a4a'];

export interface JkPose {
  /** Its body moved, pitched nose down (+), leant, turned (degrees); its back's middle arched up. */
  at: V3;
  pitch: number;
  roll: number;
  arch: number;
  /** Its body drawn out (1 as it stands). */
  long: number;
  /** Its neck and head: bowed (+ down), turned; its jaws open 0 to 1; its ears laid back 0 to 1. */
  neck: number;
  turn: number;
  gape: number;
  ears: number;
  tail: number;
  /** Its paws: fore left, fore right, hind left, hind right. */
  paws: readonly [V3, V3, V3, V3];
}
export const JK_STAND: JkPose = {
  at: [0, 0, 0], pitch: 0, roll: 0, arch: 0, long: 1, neck: 16, turn: 0, gape: 0.12, ears: 0, tail: -62,
  paws: [[13, 3.6, 1.2], [8, -3.6, 1.2], [-15, 3.6, 1.2], [-19, -3.4, 1.2]],
};
/** ITS LEAP: stretched out flat in the air, forelegs flung at him, hind legs still driving, jaws wide. */
export const JK_LEAP: JkPose = {
  at: [4, 0, 17], pitch: -17, roll: 0, arch: 1.5, long: 1.14, neck: -8, turn: 0, gape: 1, ears: 0.55, tail: 14,
  paws: [[50, 5, 47], [46, -5.5, 40], [-36, 4.4, 14], [-39, -4.4, 19]],
};

/** AT A RUN, belly to the sand. */
export const JK_RUN: JkPose = {
  at: [0, 0, -4], pitch: 2, roll: 0, arch: 1, long: 1.12, neck: 22, turn: 0, gape: 0.35, ears: 0.4, tail: -8,
  paws: [[30, 3.6, 7], [24, -3.6, 2], [-30, 3.6, 6], [-23, -3.4, 1.2]],
};

export function jackal(yaw: number, pose: Partial<JkPose> = {}, C: Canvas = JK_CANVAS): Drawn {
  const Q = { ...JK_STAND, ...pose };
  const g = new Fig(yaw);
  const T = seg([0, 0, 22], Q.pitch, Q.roll, 0, Q.at);
  const k = Q.long;
  const N: V3 = [12 * k, 0, 26];
  const H = seg(N, Q.neck, 0, Q.turn, [0, 0, 0], T);
  const back = (h: Hit): V3 => T.back(g.own(h));
  const fur = g.sc.mat({
    ramp: FUR,
    crease: 0.26,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const [f, l, u] = back(h);
      if (tag === 'leg') return u < 7 ? shadeOf(BLACK, h.tone) : null;
      if (tag === 'head' || tag === 'muzzle') {
        const q = H.back(g.own(h));
        if (tag === 'muzzle' && q[2] < 25.6) return shadeOf(PALE, h.tone);
        return q[2] > 29.4 && Math.abs(q[1]) < 1.6 ? shadeOf(BLACK, h.tone + 1) : null;
      }
      // (THE BLACK CAPE: over its back and down its sides to a ragged edge, silver hairs in it)
      const edge = 23.4 + (hash(Math.floor(f / 1.7), 3, 5) - 0.5) * 3 - Math.max(0, f - 4) * 0.12 + Math.max(0, -f - 8) * -0.12;
      if (u > edge) return hash(Math.floor(f / 1.4), Math.floor((u - f * 0.3) / 1.6), 9) < 0.13 && h.tone > 1 ? BLACK[4] : shadeOf(BLACK, h.tone);
      // (its ribs)
      if (tag === 'chest' && f < 8 && f > -5 && u < 22 && mod(f + (u - 18) * 0.35, 2.9) < 0.95) return shadeOf(FUR, h.tone - 1.6);
      if (u < 14.5 && Math.abs(l) < 3.4) return shadeOf(PALE, h.tone);
      return null;
    },
  });
  const black = g.sc.mat({ ramp: BLACK, meld: true });
  const inner = g.sc.mat({ ramp: ['#4a2030', '#7a3a44', '#a85c58', '#c88070', '#e0a088'] });
  const maw = g.sc.mat({ ramp: MAW });
  const fang = g.sc.mat({ ramp: FANG });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => shadeOf(FLAME, h.tone >= 2 ? 4 : 3) });

  // ITS BODY: a deep narrow chest high at the shoulder, a waist drawn right up, a small rump lower than the shoulder
  g.ell(fur, 'body', [7 * k, 0, 20.5], [8.4 * k, 4.7, 7.4], 2.2, 'chest', T);
  g.cone(fur, 'body', [8 * k, 0, 24.6], [-3 * k, 0, 22.8 + Q.arch], 4.2, 3.2, 2.4, 'back', T);
  g.cone(fur, 'body', [-3 * k, 0, 22.8 + Q.arch], [-13 * k, 0, 19.6], 3.2, 3.9, 2.4, 'back', T);
  g.ell(fur, 'body', [-13.5 * k, 0, 18.8], [5, 3.9, 4.8], 2, 'rump', T);
  for (const s of [1, -1]) g.cone(fur, 'body', [9.5 * k, s * 3, 26.6], [10 * k, s * 3.8, 18], 2.6, 2.4, 1.8, 'shoulder', T);
  // (the hair along its neck and withers standing in ragged points)
  for (let i = 0; i < 8; i++) {
    const f = (16 - i * 3.3) * k;
    const u = i < 2 ? 28 - i * 0.2 : 28.4 - (i - 2) * 1.0 + (i > 3 ? Q.arch * 0.7 : 0);
    g.cone(black, 'crest', [f, 0, u - 1], [f - 3.4, (hash(i, 1, 4) - 0.5) * 1.4, u + 4.6 - i * 0.42], 1.5, 0.25, 0.5, 'crest', T);
  }
  // ITS NECK, ITS HEAD: a thin fox's muzzle
  g.cone(fur, 'body', [11 * k, 0, 25], H.back(H.to([19 * k, 0, 27.4])), 4.3, 2.9, 2, 'neck', T);
  g.cone(fur, 'body', [12 * k, 0, 25.6], [20 * k, 0, 27.4], 3.9, 2.9, 1.4, 'neck', H);
  const h0 = 22 * k;
  g.ell(fur, 'head', [h0, 0, 27.8], [4.2, 3.5, 3.4], 1.2, 'head', H);
  g.cone(fur, 'head', [h0 + 2.6, 0, 27.2], [h0 + 10.4, 0, 25.9], 2.2, 1.15, 1.1, 'muzzle', H);
  g.ell(black, 'nose', [h0 + 11.2, 0, 26.4], [1.1, 1.0, 0.9], 0.2, undefined, H);
  const J = seg([h0 + 0.6, 0, 25.8], Q.gape * 38 + 2, 0, 0, [0, 0, 0], H);
  g.cone(fur, 'jaw', [h0 + 1.4, 0, 25], [h0 + 8.8, 0, 24.7], 1.5, 0.8, 0.5, 'muzzle', J);
  if (Q.gape > 0.3) g.cone(maw, 'maw', H.back(J.to([h0 + 2, 0, 26])), [h0 + 7, 0, 25.4 - Q.gape * 2.2], 1.6, 0.8, 0.2, undefined, H);
  for (const s of [1, -1]) {
    g.cone(fang, 'fang', [h0 + 9, s * 0.9, 25.4], [h0 + 9.1, s * 0.8, 22.9], 0.55, 0.15, 0.1, undefined, H);
    if (Q.gape > 0.3) {
      g.cone(fang, 'fang', [h0 + 6, s * 1.2, 25.4], [h0 + 6, s * 1.1, 24], 0.5, 0.15, 0.1, undefined, H);
      g.cone(fang, 'fangj', [h0 + 8, s * 0.7, 25], [h0 + 8.1, s * 0.7, 27.4], 0.5, 0.15, 0.1, undefined, J);
    }
    // ITS EARS, the size of its head again, their edges torn
    const E = seg([h0 - 1.4, s * 2, 30], -14 - Q.ears * 52, s * 16, 0, [0, 0, 0], H);
    const a: V3 = [h0 + 0.8, s * 1.0, 29.6];
    const b: V3 = [h0 - 3.2, s * 3.4, 29.4];
    const tip: V3 = [h0 - 1.6, s * 2.6, 42.6];
    const mid: V3 = [h0 - 3.9, s * 3.6, 35.2];
    const nick: V3 = [h0 - 2.0, s * 3.0, 36.4];
    g.tri(black, 'ear' + s, a, b, mid, 0.75, 0.3, 'ear', E);
    g.tri(black, 'ear' + s, a, mid, nick, 0.75, 0.3, 'ear', E);
    g.tri(black, 'ear' + s, a, nick, tip, 0.75, 0.3, 'ear', E);
    g.tri(inner, 'in' + s, [a[0] + 0.5, a[1] + s * 0.4, 31], [b[0] + 1.6, b[1] - s * 0.4, 31], [tip[0] + 0.8, tip[1], 38.6], 0.75, 0.1, 'in', E);
    g.ell(eye, 'eye' + s, [h0 + 2.4, s * 2.35, 28.8], [1.2, 0.9, 0.85], 0.1, undefined, H);
  }
  // ITS TAIL: thin at the root, a bush, a black end; hung low
  const ta = Q.tail * D;
  const tr: V3 = [-17.5 * k, 0, 20.4];
  const tp = (n: number, sag = 0): V3 => T.to(add(tr, [-n * Math.cos(ta), Math.sin(n * 0.3) * 0.8, n * Math.sin(ta) - sag]));
  g.rod(fur, 'tail', [tp(0), tp(5), tp(10)], [1.6, 2.2, 2.7], 1, 'tail');
  g.rod(black, 'tail', [tp(10), tp(14), tp(18.5)], [2.7, 2.2, 0.4], 1, 'tail');
  // ITS LEGS: long, thin, black to the knee
  Q.paws.forEach((paw, i) => {
    const s = i % 2 ? -1 : 1;
    const fore = i < 2;
    const root = T.to(fore ? [10 * k, s * 3.6, 18] : [-13.5 * k, s * 3.3, 18]);
    const L1 = fore ? 9.4 : 9;
    const L2 = fore ? 10.2 : 11;
    const to = reach(root, paw, L1 + L2 - 0.3);
    const mid = bend(root, to, L1, L2, fore ? [-1, 0, 0.1] : [1, 0, 0.2]);
    const piece = 'leg' + i;
    g.cone(fur, piece, root, mid, fore ? 2.5 : 3.3, 1.5, 1.4, 'leg');
    // (behind, its hock: the shin bent back over the foot)
    const hock = fore ? to : add(add(mid, mul(sub(to, mid), 0.55)), mul(norm(sub(to, mid)), 0)), at = fore ? to : add(hock, [-2.2, 0, 0.6]);
    if (fore) g.cone(black, piece, mid, to, 1.45, 1.05, 1, 'leg');
    else {
      g.cone(fur, piece, mid, at, 1.6, 1.15, 1, 'leg');
      g.cone(black, piece, at, to, 1.2, 1.05, 0.8, 'leg');
    }
    const d = fore && Q.at[2] > 6 ? norm(sub(to, mid)) : ([1, 0, 0] as V3);
    g.cone(black, piece, to, add(to, mul(d, 2.2)), 1.35, 1.0, 0.5, 'leg');
  });
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
}
