// THE JACKAL-HEADED PRIESTS OF THE PYRAMID (medium): a head taller than the hero, thin and slow. No man: what is not cloth of him is black
// lacquer, a carved thing that walks. Known by outline: two tall ears and a long muzzle over a broad collar, a long pleated kilt, a cloak
// of thin linen to his heels, and in one long hand a staff higher than he is with a great gold fan of blades on it, a coal in its heart.
// The black head stands against the pale striped cloth that frames it: so it is read on the darkest floor.
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, crack, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, linear, mod, offRod, planted, seg, shadeOf, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose } from './desert_kit';
import { chips } from './tomb_show';
import { GILT, LAPIS, REDDLE, openHand } from './tomb_kit';

export const PR_CANVAS: Canvas = { w: 380, h: 340, ax: 190, ay: 245 };
const LACQUER: Ramp = ['#07060f', '#12101f', '#252339', '#57587a', '#f2e6cc'];
const FINE: Ramp = ['#3a2c42', '#8a7068', '#cbb192', '#f2e2bc', '#fffbea'];
const FRAME: Frame = { hipU: 38, hipOut: 3.7, thigh: 18.6, shin: 18.4, waist: [0, 0, 42], shoulder: [0, 9.2, 60], neck: [0.6, 0, 63], armUp: 17, armFore: 17.5 };
export interface PrPose extends ManPose {
  /** The staff's way up from his right fist; how far down it he holds it (its foot from his fist); the way its fan faces. */
  staff: V3;
  foot: number;
  face: V3;
  /** What burns in the fan, 0 to 1. */
  burn: number;
  /** His left hand: the way its palm faces; how far bent, how far spread. */
  palm: V3;
  curl: number;
  spread: number;
  wind: V3;
  jaw: number;
  fall: readonly [number, number];
  dead: number;
  /** His lacquer split, 0 to 1; its flakes falling, frames ago (under 0: none). */
  cracks: number;
  flakes: number;
}
/** The staff from foot to the middle of its fan. */
const LONG = 101;
/** WAITING: straight, grave, the staff stood on the floor, his long hand laid open before his collar. */
export const PR_STAND: PrPose = {
  hip: [0, 0, -0.8], hips: [0, 0, 0], chest: [2, 0, 0], head: [6, 0, -4], handR: [1, -23, 53], handL: [15, 6, 56], footR: [-4, -4, 2.6], footL: [6, 4, 2.6], outR: -16, outL: 8,
  elbowR: [-0.5, -1, -0.4], elbowL: [-0.2, 1, -0.6], staff: norm([0.02, -0.06, 1]), foot: 53, face: [1, 0, 0], burn: 0.35, palm: [-0.4, -0.7, 0.3], curl: 0.35, spread: 0.7, wind: [-0.12, 0, 0], jaw: 0, fall: [0, 0], dead: 0, cracks: 0, flakes: -1,
};
/** HE CALLS THE SIGN DOWN: a long step, all of him drawn up after the staff held as high as his arm goes; the other hand thrown out flat over
 *  the place, its fingers wide; his muzzle comes down to look along it. */
export const PR_CALL: PrPose = {
  hip: [5, 0, -5], hips: [-6, 0, -16], chest: [-13, 9, -22], head: [30, -6, 34], handR: [-3, -25, 91], handL: [44, 17, 57], footR: [-17, -7, 3.4], footL: [20, 5, 2.6], toeR: 16, outR: -38, outL: 4,
  elbowR: [0, -1, -0.2], elbowL: [0, 0.6, -0.9], staff: norm([0.3, -0.2, 1]), foot: 40, face: norm([1, 0.05, -0.2]), burn: 1, palm: [0.2, 0, -1], curl: 0.12, spread: 1.7, wind: [-0.75, -0.1, 0.25], jaw: 0.7, fall: [0, 0], dead: 0, cracks: 0, flakes: -1,
};
/** HE RAISES THEM: both arms drawn slowly up and out, the bands of the fallen running from his open hands. */
export const PR_RAISE: PrPose = {
  ...PR_CALL, hip: [2, 0, -4], hips: [-4, 0, 0], chest: [-12, 0, -4], head: [16, 0, 4], handR: [15, -30, 78], handL: [22, 31, 80], footR: [-9, -7, 2.6], footL: [11, 6, 2.6], staff: norm([-0.1, -0.35, 1]), foot: 44,
  palm: [0.7, 0, 0.7], curl: 0.5, spread: 1.5, burn: 0.8, wind: [-0.4, 0, 0.1], jaw: 0.3,
};
export const prHand = (Q: PrPose, s: 'R' | 'L'): V3 => jointsOf(FRAME, Q).arm[s].fist;

/** What hangs from his waist or his shoulders in pleats: panels side by side, falling, blown, kept off his legs. */
function pleats(g: Fig, J: Joints, m: number, piece: string, c0: V3, turn: (v: V3) => V3, from: number, to: number, n: number, r0: V3, r1: V3, long: number, wind: V3, torn = 0, keep = true): void {
  for (let i = 0; i < n; i++) {
    const a = lerp(from, to, (i + 0.5) / n) * D;
    const o = turn([Math.cos(a), Math.sin(a), 0]);
    const out = norm([o[0], o[1], 0]);
    const across: V3 = [-out[1], out[0], 0];
    const pts: V3[] = [];
    const w: number[] = [];
    for (let j = 0; j <= 6; j++) {
      const k = j / 6;
      const r = Math.hypot(Math.cos(a) * lerp(r0[0], r1[0], k), Math.sin(a) * lerp(r0[1], r1[1], k));
      let p = add(add(c0, mul(out, r)), add([0, 0, -long * k], mul(wind, k * k * long * 0.55)));
      if (keep) for (let t = 0; t < 3; t++) for (const s of ['R', 'L'] as const) for (const [A, B, q] of [[J.leg[s].hip, J.leg[s].knee, 6.6], [J.leg[s].knee, J.leg[s].ankle, 5.6]] as const) {
        const f = offRod(p, A, B);
        if (f.d < q) p = add(p, mul(norm(add(f.out, mul(out, 1.5))), (q - f.d) * 1.2));
      }
      pts.push([p[0], p[1], Math.max(1.2, p[2])]);
      w.push(((r * (Math.abs(to - from) * D)) / n) * 1.25 + 0.4);
    }
    g.strip(m, piece, pts, w, across, 0.55, torn ? torn * (0.5 + hash(i, 1, 5)) : 0, 'p' + (i % 2));
  }
}

export function priest(yaw: number, pose: Partial<PrPose> = {}, C: Canvas = PR_CANVAS): Drawn {
  const Q = { ...PR_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = seg([0, 0, 0], Q.fall[0], Q.fall[1], 0, [0, 0, Math.max(Math.abs(Math.sin(Q.fall[0] * D)), Math.abs(Math.sin(Q.fall[1] * D))) * 6]);
  const J = jointsOf(FRAME, Q);
  const T = J.chest;
  const H = J.head;
  const lac = g.sc.mat({
    ramp: LACQUER, crease: 0.25,
    paint: (h) => {
      if (Q.cracks <= 0) return null;
      // (it splits from the breast outward; what burnt in him shows, then goes out)
      const q = (h.prim.piece === 'head' || h.prim.piece.startsWith('ear') ? H : T).back(g.own(h));
      const k = crack(q, 7.5);
      if (hash(Math.floor(q[1] / 9), Math.floor(q[2] / 9), 4) > Q.cracks * 1.3) return null;
      return k < 0.32 * Q.cracks + 0.1 ? (Q.dead > 0.9 ? GILT[1] : FLAME[4]) : k < 0.66 * Q.cracks ? (Q.dead > 0.9 ? LACQUER[0] : FLAME[2]) : null;
    },
  });
  const ear = g.sc.mat({ ramp: REDDLE, crease: 0.2 });
  const gold = g.sc.mat({ ramp: GILT, crease: 0.2 });
  const kilt = g.sc.mat({ ramp: FINE, crease: 0.3, paint: (h) => (h.prim.tag === 'p1' ? shadeOf(FINE, h.tone - 1) : null) });
  const cloak = g.sc.mat({ ramp: ['#2c1230', '#4e1c40', '#7e2c50', '#b24c5c', '#e08a74'], crease: 0.35, paint: (h) => (h.prim.tag === 'p1' ? shadeOf(['#2c1230', '#4e1c40', '#7e2c50', '#b24c5c', '#e08a74'], h.tone - 1) : g.own(h)[2] < 7.4 ? shadeOf(GILT, h.tone) : null) });
  const striped = g.sc.mat({ ramp: FINE, crease: 0.3, paint: (h) => { const q = H.back(g.own(h)); return mod(q[2] * 0.95 + Math.abs(q[1]) * 0.5, 3.4) < 1.3 ? shadeOf(LAPIS, h.tone) : null; } });
  const collar = g.sc.mat({
    ramp: GILT, crease: 0.15,
    paint: (h) => { const q = T.back(g.own(h)); const r = Math.hypot(q[0] * 1.25, q[1]); return r > 7 && r < 8.7 ? shadeOf(LAPIS, h.tone) : r > 9.7 && r < 10.9 ? shadeOf(REDDLE, h.tone) : mod(Math.atan2(q[1], q[0]) * 7, 1) < 0.16 ? shadeOf(GILT, h.tone - 1.4) : null; },
  });
  const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.dead > 0.5 ? LACQUER[1] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  const coal = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.dead > 0.5 ? GILT[0] : hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 3) < 0.3 ? FLAME[Q.burn > 0.6 ? 3 : 1] : FLAME[Q.burn > 0.6 ? 4 : 2]) });
  // (the coal in it lights its own blades)
  const fan = g.sc.mat({ ramp: GILT, crease: 0.1, paint: (h) => shadeOf(GILT, Math.max(2, h.tone + 0.6 + Q.burn * 0.6)) });
  const fan2 = g.sc.mat({ ramp: REDDLE, crease: 0.1, paint: (h) => shadeOf(REDDLE, h.tone + 0.8 + Q.burn * 0.8) });
  const wood = g.sc.mat({ ramp: ['#1c0c18', '#3c1c22', '#6c382c', '#a0603c', '#d09a64'], crease: 0 });

  // HIS LEGS, long and black, a gold ring over each foot
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s];
    const p = 'leg' + s;
    g.cone(lac, p, hip, knee, 3.7, 2.5, 1.2);
    g.cone(lac, p, knee, lerp3(knee, ankle, 0.35), 2.4, 2.6, 1);
    g.cone(lac, p, lerp3(knee, ankle, 0.35), ankle, 2.6, 1.5, 1);
    const a = out * D;
    const t = toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    g.cone(lac, p + 'f', add(ankle, mul(fx, -1.2)), add(ankle, add(mul(fx, 8.4), [0, 0, -1.2])), 2, 1.2, 0.8);
    g.cone(gold, 'ring' + s, lerp3(knee, ankle, 0.82), lerp3(knee, ankle, 0.92), 2.4, 2.4, 0.2);
  }
  // HIS KILT, long, in knife pleats, a broad gold girdle over it, its ends falling at his side
  g.ell(kilt, 'seat', [0, 0, 39], [5, 6.3, 4.4], 1, undefined, J.hips);
  const kc = J.hips.to([0, 0, 40.6]);
  pleats(g, J, kilt, 'kilt', kc, J.hips.way, -180, 180, 16, [5.2, 6.5, 0], [9.6, 10.8, 0], 27, mul(Q.wind, 0.7));
  g.ell(gold, 'girdle', [0, 0, 41.8], [5.8, 7, 1.9], 0.3, undefined, J.hips);
  const lp = J.hips.to([4, 6.2, 41]);
  g.strip(ear, 'tab', [lp, add(lp, [1.2, 1.4, -8]), add(add(lp, [1.2, 1.8, -17]), mul(Q.wind, 7))], [3.2, 3.6, 4.2], J.hips.way(norm([-0.6, 0.8, 0])), 0.6, 0);
  // HIS TRUNK, long and dry, black over the ribs
  g.cone(lac, 'body', [0, 0, 42], [0, 0, 50], 4, 4.6, 1.6, undefined, J.waist);
  g.ell(lac, 'body', [0, 0, 54.5], [4.7, 7, 6.8], 2.4, undefined, T);
  g.cone(lac, 'body', [0, -8, 59.6], [0, 8, 59.6], 2.8, 2.8, 2, undefined, T);
  // HIS CLOAK behind him from the shoulders to the heels
  pleats(g, J, cloak, 'cloak', T.to([-1.5, 0, 61]), T.way, 100, 260, 9, [6, 9.6, 0], [11, 15, 0], 55, mul(Q.wind, 0.8), 3, true);
  // THE COLLAR, broad as his shoulders
  g.ell(collar, 'collar', [0.8, 0, 60.8], [9.4, 11.8, 2.7], 0.6, undefined, T);
  g.ell(collar, 'collar', [3.2, 0, 58], [5.4, 8, 3.6], 1.4, undefined, T);
  // HIS HEAD: the muzzle long and level, the ears a hand high, edged with gold
  g.cone(lac, 'neck', [0, 0, 61], [1, 0, 68], 3, 2.8, 1, undefined, H);
  g.ell(lac, 'head', [1.4, 0, 72], [5.4, 4.3, 4.6], 1, undefined, H);
  g.cone(lac, 'head', [4, 0, 71.4], [15.6, 0, 69], 3.2, 1.7, 1.8, undefined, H);
  g.ell(lac, 'head', [5.4, 0, 73.4], [3, 3.4, 1.7], 1.4, undefined, H);
  g.ell(gold, 'nose', [17, 0, 69.7], [1.1, 1.3, 1], 0.3, undefined, H);
  const jw = seg([3, 0, 69], Q.jaw * 22, 0, 0, [0, 0, 0], H);
  g.cone(lac, 'jaw', [3.6, 0, 68.3], [13.8, 0, 66.7], 2, 1, 0.8, undefined, jw);
  if (Q.jaw > 0.2) for (const s of [1, -1]) { g.cone(gold, 'tooth' + s, H.to([14.4, s * 1.1, 68.4]), H.to([14.2, s * 1.1, 66]), 0.6, 0.15, 0); g.cone(gold, 'toothb' + s, jw.to([12, s * 1, 67.4]), jw.to([12.2, s * 1, 69.4]), 0.5, 0.15, 0); }
  for (const s of [1, -1]) {
    // (its eye long and gold-lined, drawn back toward the ear)
    g.ell(gold, 'lid' + s, [6, s * 3.2, 72.6], [3.3, 1, 1.5], 0.2, undefined, H);
    g.ell(eye, 'eye' + s, [6.6, s * 3.7, 72.6], [1.7, 0.95, 0.85], 0.05, undefined, H);
    const e0 = H.to([-0.6, s * 2.7, 75]);
    const e1 = H.to([-1.4, s * 5, 90.5]);
    const fw = H.way([1, s * 0.5, 0]);
    const sd = H.way(norm([-0.4, s, 0]));
    g.tri(lac, 'ear' + s, add(e0, mul(sd, -2.4)), add(e0, mul(sd, 3)), e1, 1.15, 0.5);
    g.tri(lac, 'ear' + s, add(lerp3(e0, e1, 0.35), mul(sd, -2.9)), add(lerp3(e0, e1, 0.35), mul(sd, 3)), e1, 1.15, 0.8);
    g.tri(ear, 'earin' + s, add(add(e0, mul(fw, 0.9)), mul(sd, -1)), add(add(e0, mul(fw, 0.9)), mul(sd, 1.7)), add(lerp3(e0, e1, 0.76), mul(fw, 0.9)), 0.6, 0.2);
    g.cone(gold, 'eare' + s, add(lerp3(e0, e1, 0.3), mul(sd, 3)), e1, 0.55, 0.6, 0.2);
    // THE STRIPED CLOTH that frames it, falling before each shoulder
    g.cone(striped, 'cloth', H.to([-2.4, s * 4.2, 73]), H.to([-1.2, s * 6.8, 65]), 2.8, 3, 2);
    g.box(striped, 'lap' + s, [4.4, s * 6, 58], [1.3, 2.5, 6.6], 0.9, 1, undefined, T);
  }
  g.ell(striped, 'cloth', [-3, 0, 72], [4.4, 5.6, 5.6], 2, undefined, H);
  g.cone(striped, 'cloth', H.to([-4.4, 0, 70]), T.to([-6.4, 0, 57]), 4.4, 3, 2.4);
  g.ell(gold, 'fillet', [-0.8, 0, 76], [4.4, 5.1, 1.2], 0.2, undefined, H);

  // HIS ARMS, thin, gold at the wrist and above the elbow
  const sd = norm(Q.staff);
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const y = s === 'L' ? 1 : -1;
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -3));
    g.cone(lac, 'arm' + s, top, elbow, 3, 2, 1.4);
    g.cone(lac, 'arm' + s, elbow, wrist, 2.1, 1.5, 0.8);
    g.cone(gold, 'band' + s, lerp3(top, elbow, 0.55), lerp3(top, elbow, 0.68), 3, 3, 0.2);
    g.cone(gold, 'cuff' + s, lerp3(elbow, wrist, 0.72), lerp3(elbow, wrist, 0.94), 2.4, 2.2, 0.2);
    if (s === 'R') g.hand(lac, 'handR', wrist, fist, sd, 1.1, 1);
    else openHand(g, lac, 'handL', wrist, fa, Q.palm, 1.05, Q.curl, Q.spread, 9.5, -1, gold);
    void y;
  }
  // THE STAFF, and on it THE FAN: nine gold blades about a burning coal, broad as his shoulders
  const fist = J.arm.R.fist;
  const S = (n: number): V3 => add(fist, mul(sd, n));
  const top = LONG - Q.foot;
  g.cone(wood, 'staff', S(-Q.foot + 2), S(top - 6), 1.05, 1.05, 0.1);
  for (const n of [-Q.foot + 2, -14, 14, 34]) g.cone(gold, 'st' + n, S(n - 1.2), S(n + 1.2), 1.7, 1.7, 0.1);
  const nf = norm(sub(Q.face, mul(sd, dot3(Q.face, sd))), [1, 0, 0]);
  const ac = cross(sd, nf);
  const c = S(top);
  g.ellOn(gold, 'boss', c, mul(ac, 5.6), mul(sd, 5.2), mul(nf, 1.7), 0.3);
  for (const s of [1, -1]) g.ellOn(coal, 'coal', add(c, mul(nf, s * 1.2)), mul(ac, 3.6), mul(sd, 3.3), mul(nf, 1.2), 0.1);
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) / 4) * 104 * D;
    const o = add(mul(sd, Math.cos(a)), mul(ac, Math.sin(a)));
    const t = cross(nf, o);
    const l = 15.5 - Math.abs(i - 4) * 0.8;
    const m0 = add(c, mul(o, 5));
    const m1 = add(c, mul(o, l * 0.72));
    g.tri(i % 2 ? fan2 : fan, 'fan' + i, m0, add(m1, mul(t, 2.5)), add(m1, mul(t, -2.5)), 0.7, 0.2);
    g.tri(i % 2 ? fan2 : fan, 'fan' + i, add(m1, mul(t, 2.5)), add(m1, mul(t, -2.5)), add(c, mul(o, l)), 0.7, 0.2);
  }
  // (its horns: two long blades curling up either side, that make its head broader than it is high)
  for (const s of [1, -1]) {
    const q: V3[] = [[2, -5], [11, -6], [18, 0], [20, 8], [17.6, 15]].map(([x, z]) => add(c, add(mul(ac, s * x), mul(sd, z))));
    g.rod(fan, 'horn' + s, q, [1.5, 1.7, 1.5, 1.1, 0.3], 0.5);
  }
  if (Q.flakes >= 0) { const fl = g.sc.mat({ ramp: LACQUER, crease: 0 }); chips(g, fl, T.to([6, 0, 54]), [1, 0, 0], Q.flakes, 14, 2.6, 26, 12, 9, 10); chips(g, fl, T.to([0, 0, 50]), [0.2, 0.9, 0], Q.flakes - 7, 9, 2.2, 22, 13, 9, 8); }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.9 ? null : ENEMY_RIM);
}

// ------------------------------------------------------------------------------------------------ HIS MOVES
const STAND: Clip<PrPose> = {
  frames: 90, loop: true,
  pose: (f) => { const b = Math.sin((f / 90) * TAU); const c = Math.sin((f / 90) * TAU + 1.2); return { ...PR_STAND, chest: [2 - b * 1.6, 0, 0], head: [6 + c * 2, 0, -4 + b * 5], handL: [15, 6, 56 + b * 1.6], curl: 0.35 + c * 0.12, wind: [-0.12 - b * 0.04, 0, 0], burn: 0.35 }; },
};
/** HIS WALK, 60 frames a round: long slow steps, each foot set like a thing of weight; the staff's foot set down with every other one. */
export const PR_PACE = 0.5 * 39.19 / 30;
const WALK: Clip<PrPose> = {
  frames: 60, loop: true, carry: (f) => [f * PR_PACE, 0],
  pose: (f) => {
    const p = f / 60;
    const [r, ru] = stride(p, 0.62, PR_PACE * 60, 4.5);
    const [l, lu] = stride(p + 0.5, 0.62, PR_PACE * 60, 4.5);
    const [st, su] = stride(p + 0.42, 0.62, PR_PACE * 60, 6);
    const side = Math.cos((p - 0.1) * TAU);
    const u = 53 + su * 0.6;
    const way = norm([-(st * 0.012), 0, 1]);
    return { ...PR_STAND, hip: [1, -side * 1.2, -1.4 - 0.7 * Math.cos(p * 2 * TAU)], hips: [0, side * 2, -side * 6], chest: [4, -side * 2, side * 7], head: [5, 0, -side * 5], footR: [r, -4, 2.6 + ru], footL: [l, 4, 2.6 + lu], toeR: ru > 1 ? 14 : 0, toeL: lu > 1 ? 14 : 0, handR: [st * 0.5 + 3, -23, u], staff: way, foot: Math.max(40, (u - Math.max(1, su)) / way[2]), wind: [-0.6, side * 0.1, 0.02] };
  },
};
/** THE SIGN, 92 frames: he gathers, bowed, the staff drawn back; rises, slowly, all of him after it, his hand flung out over the place (the sign
 *  begins at 20); strains higher while it grows, one whole second; then the staff comes down with all of him behind it, its foot on the
 *  floor at 50 as the sign takes; stays bowed over it. */
export const PR_HIT = 50;
export const PR_SIGN = 20;
const CALL: Clip<PrPose> = {
  frames: 92, hit: PR_HIT,
  pose: (() => {
    const down = norm([0.1, -0.06, 1]);
    const b = keyed<PrPose>(PR_STAND, [
      [0, {}], [9, { hip: [-5, 0, -9], hips: [4, 0, -12], chest: [22, 0, -20], head: [-6, 0, 24], handR: [-10, -25, 50], staff: norm([-0.3, -0.12, 1]), foot: 45, handL: [16, 12, 46], curl: 0.9, spread: 0.3, wind: [0.1, 0, 0] }],
      [20, { ...PR_CALL, burn: 0.7 }], [36, { chest: [-16, 9, -24], handR: [-5, -24, 93], burn: 0.9, curl: 0.4 }], [47, { hip: [2, 0, -1], chest: [-20, 9, -26], head: [38, -6, 36], handR: [-8, -23, 96], staff: norm([0.12, -0.16, 1]), foot: 42, burn: 1, curl: 0.9, spread: 1.2, toeR: 22, wind: [-0.3, 0, -0.1] }],
      [48, { handR: [-7, -23, 97] }, linear], [49, { hip: [8, 0, -7], hips: [6, 0, -4], chest: [4, 0, -8], head: [10, 0, 10], handR: [16, -20, 66], staff: down, foot: 42 }, linear],
      [50, { hip: [12, 0, -15], hips: [18, 0, 0], chest: [26, 0, 0], head: [-26, 0, 0], handR: [27, -14, 42.6], foot: 42, handL: [25, 17, 27], elbowL: [-0.6, 1, 0.2], palm: [0, -1, 0], curl: 1.3, spread: 0.2, wind: [-0.9, 0, 0.7], jaw: 1 }, linear],
      [54, { hip: [12, 0, -18], chest: [31, 0, 0], handR: [27, -14, 42.2], wind: [-0.4, 0, 0.1], jaw: 0.6 }, easeOut], [66, { burn: 0.5, wind: [-0.2, 0, 0] }],
      [80, { hip: [3, 0, -5], hips: [4, 0, 0], chest: [10, 0, 0], head: [0, 0, 0], handR: [14, -20, 50], foot: 49, handL: [18, 9, 48], palm: PR_STAND.palm, elbowL: PR_STAND.elbowL, curl: 0.5, spread: 0.6, jaw: 0 }], [92, { ...PR_STAND }],
    ]);
    const R = planted(PR_STAND.footR, [[3, 9, [-14, -6, 2.6], 4], [47, 50, [-10, -7, 2.6], 5], [70, 80, PR_STAND.footR, 4]]);
    const L = planted(PR_STAND.footL, [[11, 19, [21, 5, 2.6], 7], [80, 90, PR_STAND.footL, 4]]);
    return (f) => { const q = b(f); const s = f > 22 && f < 48 ? Math.sin(f * 2.4) * 0.5 : 0; return { ...q, footR: R(f), footL: L(f), toeR: f > 49 && f < 70 ? 40 : f > 20 && f < 49 ? q.toeR : 0, handR: add(q.handR, [0, s, 0]) }; };
  })(),
};
/** HE RAISES THEM, 100 frames: both arms from the floor to over his head, as slow as a tide, his fingers closing on what he lifts. */
const RAISE: Clip<PrPose> = {
  frames: 100,
  pose: (() => {
    const b = keyed<PrPose>(PR_STAND, [
      [0, {}], [16, { hip: [3, 0, -13], hips: [14, 0, 0], chest: [28, 0, 0], head: [-30, 0, 0], handR: [22, -25, 42], staff: norm([-0.05, -0.1, 1]), foot: 40.5, handL: [27, 20, 29], palm: [0.2, 0, 1], elbowL: [-0.3, 1, -0.3], curl: 0.15, spread: 1.6, burn: 0.6, wind: [0, 0, 0] }],
      [22, { curl: 0.9 }], [62, { ...PR_RAISE, curl: 0.95, burn: 1 }], [72, { chest: [-17, 0, -4], handR: [13, -30, 82], handL: [20, 31, 85], jaw: 0.6 }], [82, {}], [100, { ...PR_STAND }],
    ]);
    const R = planted(PR_STAND.footR, [[4, 13, [-9, -7, 2.6], 4], [86, 96, PR_STAND.footR, 4]]);
    const L = planted(PR_STAND.footL, [[6, 15, [11, 6, 2.6], 4], [84, 94, PR_STAND.footL, 4]]);
    return (f) => { const q = b(f); const s = f > 24 && f < 80 ? Math.sin(f * 2.2) * 0.5 : 0; return { ...q, footR: R(f), footL: L(f), handL: add(q.handL, [0, s, 0]) }; };
  })(),
};
/** STRUCK, 16 frames: bent over the blow, the staff still in his fist. */
const HURT: Clip<PrPose> = { frames: 16, pose: keyed<PrPose>(PR_STAND, [[0, {}], [2, { hip: [-6, 0, -5], hips: [-8, 5, 14], chest: [-16, 8, 20], head: [-22, 10, 24], handL: [20, 26, 62], curl: 0.1, spread: 1.7, wind: [0.8, 0.2, 0.2], jaw: 0.9 }, easeOut], [8, { hip: [-3, 0, -7], hips: [6, 0, 0], chest: [20, 0, -4], head: [4, 0, 0], handL: [10, 4, 47], curl: 0.8, wind: [-0.4, 0, 0], jaw: 0.3 }], [16, { ...PR_STAND }]]) };
/** HIS END, 84 frames: both hands to the staff; he goes down along it, hand under hand, to his knees; his lacquer splits from the breast out and
 *  flakes away; his head goes down last, and what burnt in him is out. */
const DIE: Clip<PrPose> = {
  frames: 84,
  pose: (() => {
    const way = norm([-0.02, 0.05, 1]);
    const foot: V3 = [17, -7, 1];
    const on = (h: number): V3 => add(foot, mul(way, h));
    const hold = (h: number): Partial<PrPose> => ({ handR: on(h), foot: h, staff: way, handL: on(h - 7), palm: [0, -1, 0], elbowL: [-0.2, 1, -0.4], elbowR: [-0.4, -1, -0.2], curl: 1.3, spread: 0.1 });
    const b = keyed<PrPose>(PR_STAND, [
      [0, {}], [4, { hip: [-6, 0, -4], hips: [-6, 0, 10], chest: [-15, 6, 12], head: [-26, 0, 14], jaw: 1, handL: [19, 14, 60], wind: [0.6, 0, 0.2], cracks: 0.1 }, easeOut], [13, { ...hold(56), hip: [2, 0, -8], hips: [8, 0, -8], chest: [14, 0, -8], head: [-10, 0, 0], wind: [-0.2, 0, 0], cracks: 0.35, burn: 0.8 }],
      [22, { ...hold(52), cracks: 0.5 }], [38, { ...hold(37), hip: [0, 0, -20.5], hips: [6, 0, -6], chest: [16, 0, -8], head: [-18, 0, 0], jaw: 0.6, cracks: 0.8, burn: 0.4 }, easeIn], [41, { hip: [0, 0, -19] }], [44, { hip: [0, 0, -21] }],
      [54, { head: [-26, 0, 6], jaw: 0.9, cracks: 1, burn: 0.2 }], [66, { ...hold(31), hips: [14, 0, -6], chest: [30, 0, -8], head: [44, 8, 0], jaw: 0.1, dead: 1, burn: 0 }], [69, { head: [38, 8, 0] }], [72, { head: [45, 8, 0] }], [84, {}],
    ]);
    const R = planted(PR_STAND.footR, [[24, 36, [-20, -6, 3.2], 4]]);
    const L = planted(PR_STAND.footL, [[27, 38, [-17, 6, 3.2], 4]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: 74 * Math.min(1, Math.max(0, (f - 24) / 12)), toeL: 74 * Math.min(1, Math.max(0, (f - 27) / 11)), kneeR: f > 24 ? [0.8, -0.2, -0.7] : [1, -0.35, 0], kneeL: f > 24 ? [0.8, 0.2, -0.7] : [1, 0.35, 0], flakes: f >= 40 ? f - 40 : -1, dead: f >= 60 ? 1 : 0 });
  })(),
};
export const PR_CLIPS = { stand: STAND, walk: WALK, attack: CALL, raise: RAISE, hurt: HURT, die: DIE };
export const prFoot = (Q: PrPose): V3 => add(jointsOf(FRAME, Q).arm.R.fist, mul(norm(Q.staff), -Q.foot));
export const prChest = (Q: PrPose): V3 => jointsOf(FRAME, Q).chest.to([0, 0, 56]);
export const prFeet = (Q: PrPose): V3[] => { const J = jointsOf(FRAME, Q); return [J.leg.R.ankle, J.leg.L.ankle]; };
