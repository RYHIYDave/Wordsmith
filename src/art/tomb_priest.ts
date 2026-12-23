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
import { D, Fig, dot3, hash, jointsOf, lerp, lerp3, mod, offRod, seg, shadeOf } from './desert_kit';
import type { Canvas, Frame, Joints, ManPose } from './desert_kit';
import { GILT, LAPIS, REDDLE, openHand } from './tomb_kit';

export const PR_CANVAS: Canvas = { w: 340, h: 300, ax: 170, ay: 215 };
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
}
/** WAITING: straight, grave, the staff stood on the floor, his long hand laid open before his collar. */
export const PR_STAND: PrPose = {
  hip: [0, 0, -0.8], hips: [0, 0, 0], chest: [2, 0, 0], head: [6, 0, -4], handR: [1, -23, 53], handL: [15, 6, 56], footR: [-4, -4, 2.6], footL: [6, 4, 2.6], outR: -16, outL: 8,
  elbowR: [-0.5, -1, -0.4], elbowL: [-0.2, 1, -0.6], staff: norm([0.02, -0.06, 1]), foot: 53, face: [1, 0, 0], burn: 0.35, palm: [-0.4, -0.7, 0.3], curl: 0.35, spread: 0.7, wind: [-0.12, 0, 0], jaw: 0, fall: [0, 0], dead: 0,
};
/** HE CALLS THE SIGN DOWN: a long step, all of him drawn up after the staff held as high as his arm goes; the other hand thrown out flat over
 *  the place, its fingers wide; his muzzle comes down to look along it. */
export const PR_CALL: PrPose = {
  hip: [5, 0, -5], hips: [-6, 0, -16], chest: [-13, 9, -22], head: [30, -6, 34], handR: [-3, -25, 91], handL: [44, 17, 57], footR: [-17, -7, 3.4], footL: [20, 5, 2.6], toeR: 16, outR: -38, outL: 4,
  elbowR: [0, -1, -0.2], elbowL: [0, 0.6, -0.9], staff: norm([0.3, -0.2, 1]), foot: 40, face: norm([1, 0.05, -0.2]), burn: 1, palm: [0.2, 0, -1], curl: 0.12, spread: 1.7, wind: [-0.75, -0.1, 0.25], jaw: 0.7, fall: [0, 0], dead: 0,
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
      if (keep) for (let t = 0; t < 3; t++) for (const s of ['R', 'L'] as const) for (const [A, B, q] of [[J.leg[s].hip, J.leg[s].knee, 4.6], [J.leg[s].knee, J.leg[s].ankle, 4]] as const) {
        const f = offRod(p, A, B);
        if (f.d < q) p = add(p, mul(norm(add(f.out, mul(out, 0.9))), q - f.d));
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
  const lac = g.sc.mat({ ramp: LACQUER, crease: 0.25 });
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
  const top = 50;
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
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.5 ? null : ENEMY_RIM);
}
