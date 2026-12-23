// THE SHAMBLING MUMMIES OF THE PYRAMID (small, the crowd): light, dry, nearly empty. A skull, ribs with the dark between them, limbs of
// bone in brown linen wound layer over layer and torn through, embers far back in the sockets. FIVE BUILDS, known apart by outline:
//   bare     its ribs open, its skull bare on one side, a band blown from its arm
//   gilded   a gilded mask and its striped headcloth still on, the gilt split, one eye burning through the split
//   onearm   the left arm gone at the shoulder, its bands hanging from the stump; its head fallen over to that side
//   dragger  wound over head and all but one eye; its leg's band unrolled, trailing behind it over the floor
//   shroud   bowed under a torn shroud over its head and back
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, hash, jointsOf, lerp3, mod, seg, shadeOf } from './desert_kit';
import type { Canvas, Frame, ManPose } from './desert_kit';
import { BONES, GILT, HOLLOW, LAPIS, LINEN, UNDER, layers, linen, openHand, trail } from './tomb_kit';

export const MU_CANVAS: Canvas = { w: 260, h: 200, ax: 130, ay: 140 };
export const MU_BUILDS = ['bare', 'gilded', 'onearm', 'dragger', 'shroud'] as const;
export type MuBuild = (typeof MU_BUILDS)[number];
const FRAME: Frame = { hipU: 25, hipOut: 3.3, thigh: 12.8, shin: 12.4, waist: [0, 0, 28], shoulder: [0, 7.8, 41], neck: [0.8, 0, 43], armUp: 12, armFore: 12.5 };
/** (each one's linen of its own age: so a crowd is not of one tone) */
const AGE: Record<MuBuild, Ramp> = {
  bare: LINEN, gilded: ['#2a1a20', '#644238', '#a47a52', '#dcb478', '#fae4ac'], onearm: ['#20151e', '#4e3a3a', '#847058', '#b8a27c', '#e2d0a4'],
  dragger: ['#241420', '#5c3230', '#985a3e', '#cc8a56', '#f0c48a'], shroud: ['#1e1620', '#463844', '#786458', '#ac9474', '#dcc69c'],
};
export interface MuPose extends ManPose {
  /** Its jaw, 0 shut to 1; how far its fingers are bent, 0 flat to 1. */
  jaw: number;
  curl: number;
  /** Where its loose bands blow, and their wave's moment. */
  wind: V3;
  flap: number;
  fall: readonly [number, number];
  dead: number;
}
/** WAITING: hung from its own shoulders, one higher than the other, its head too heavy for it; one hand come up before its chest. */
export const MU_STAND: MuPose = {
  hip: [-1, 1.4, -1.6], hips: [-8, 6, 6], chest: [19, -11, -10], head: [-22, 15, 14], handR: [-3, -20, 27], handL: [18, 12, 33], footR: [-4, -5, 2.4], footL: [5, 4, 2.4], outR: -28, outL: 4,
  elbowR: [-0.8, -0.7, 0], elbowL: [-0.2, 1, -0.4], jaw: 0.55, curl: 0.5, wind: [-0.7, 0.1, 0], flap: 0, fall: [0, 0], dead: 0,
};
/** THE LAST TWO STEPS: all of it thrown after its two hands, off the back foot, its skull laid back and its jaw dropped. */
export const MU_LUNGE: MuPose = {
  hip: [8, 0, -7], hips: [16, 0, 10], chest: [30, 0, 8], head: [-60, 8, -4], handR: [46, -17, 40], handL: [44, 9, 57], footR: [-19, -5, 5], footL: [17, 5, 2.4], toeR: 50, outR: -14, outL: 4,
  elbowR: [0, -1, -0.5], elbowL: [0, 0.8, -0.8], jaw: 1, curl: 0.62, wind: [-1.5, 0.1, 0.5], flap: 1, fall: [0, 0], dead: 0,
};

export function mummy(yaw: number, build: MuBuild, pose: Partial<MuPose> = {}, C: Canvas = MU_CANVAS): Drawn {
  const Q = { ...MU_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = seg([0, 0, 0], Q.fall[0], Q.fall[1], 0, [0, 0, Math.max(Math.abs(Math.sin(Q.fall[0] * D)), Math.abs(Math.sin(Q.fall[1] * D))) * 5]);
  const J = jointsOf(FRAME, Q);
  const T = J.chest;
  const H = J.head;
  const n = MU_BUILDS.indexOf(build);
  const R = AGE[build];
  const cloth = g.sc.mat({ ramp: R, crease: 0.45, paint: linen(R, 2.9, n + 1) });
  const under = g.sc.mat({ ramp: UNDER, crease: 0.4, paint: linen(UNDER, 2.4, n + 7) });
  const band = g.sc.mat({ ramp: R, crease: 0.15, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 3), 9) < 0.16 ? shadeOf(R, h.tone - 1) : null) });
  const bone = g.sc.mat({ ramp: BONES, crease: 0.45, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 4) < 0.1 ? shadeOf(BONES, h.tone - 1) : null) });
  const dark = g.sc.mat({ ramp: HOLLOW });
  const eye = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h) => (Q.dead > 0.5 ? HOLLOW[2] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });

  // ITS LEGS: bone, and what cloth is left on it
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s];
    const p = 'leg' + s;
    const e = n * 4 + (s === 'R' ? 1 : 2);
    g.cone(bone, p, hip, knee, 1.4, 1.2, 0.4);
    g.ellOn(bone, p, knee, [2, 0, 0], [0, 2, 0], [0, 0, 2.1], 0.6);
    g.cone(bone, p, knee, ankle, 1.3, 1.1, 0.4);
    layers(g, cloth, p + 'w', hip, lerp3(hip, knee, 0.9), 3.0, 2.2, 4, e, 0.16);
    layers(g, cloth, p + 'x', lerp3(knee, ankle, 0.16), ankle, 2.1, 1.8, 4, e + 20, 0.3);
    const a = out * D;
    const t = toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    g.cone(under, p + 'f', ankle, add(ankle, add(mul(fx, 2.4), [0, 0, -0.8])), 1.9, 1.7, 0.6, 'wrap');
    g.cone(under, p + 'f', add(ankle, add(mul(fx, 2.4), [0, 0, -0.8])), add(ankle, add(mul(fx, 7), [0, 0, -1.2])), 1.7, 1.1, 0.6, 'wrap');
  }
  // ITS TRUNK: hips bound thick, nothing in the waist but the spine, the ribs round the dark
  g.ell(cloth, 'hips', [0, 0, 26], [3.5, 5, 3], 1, 'wrap', J.hips);
  g.rod(bone, 'spine', [J.hips.to([-1.6, 0, 27]), J.waist.to([-1.4, 0, 32]), T.to([-2.6, 0, 37]), T.to([-1.4, 0, 44])], [1.4, 1.3, 1.4, 1.2], 0.6);
  const open = build === 'bare' || build === 'onearm';
  g.ell(open ? dark : cloth, 'chest', [0, 0, 38.6], open ? [3.4, 5.1, 5.4] : [4.1, 5.9, 5.2], 1, 'wrap', T);
  if (open) for (let i = 0; i < 4; i++) for (const s of [1, -1]) {
    const u = 42.6 - i * 2.75;
    const w = [5.6, 6.3, 6.1, 5.2][i];
    g.rod(bone, 'rib' + i + s, [T.to([-3.2, s * 1.2, u + 0.9]), T.to([-1.6, s * w * 0.86, u + 0.5]), T.to([1.6, s * w, u - 0.4]), T.to([4.4, s * w * 0.62, u - 1.4]), T.to([5, s * 1.4, u - 1.5])], [0.75, 0.85, 0.85, 0.8, 0.7], 0.3);
  } else {
    // (a hole torn in the wrappings, the dark and two ribs in it)
    g.ell(dark, 'hole', [3.2, -1.8, 36.6], [2, 2.5, 3], 0.3, undefined, T);
    for (const u of [38, 35.4]) g.rod(bone, 'ribh' + u, [T.to([4.6, -4.6, u + 0.4]), T.to([5.4, -1.6, u]), T.to([5.1, 0.8, u - 0.6])], [0.6, 0.65, 0.6], 0.2);
  }
  g.cone(cloth, 'girdle', [0.4, -6.4, 42.8], [0.2, 6.4, 42.8], 2.6, 2.6, 1, 'wrap', T);
  // (one band over the shoulder and across to the other hip, wide and slack)
  g.strip(band, 'sash', [T.to([-3.8, 5, 43.6]), T.to([0.6, 5.6, 45.6]), T.to([4.8, 3, 41.6]), T.to([5.9, -1, 37]), J.hips.to([4.6, -4.4, 29.4])], [3, 3.2, 3.4, 3.2, 3], T.way(norm([0.1, 0.72, 0.7])), 0.55, 0, 'band');
  g.strip(band, 'sashb', [T.to([-3.8, 5, 43.6]), T.to([-5, 1, 39.4]), J.waist.to([-4, -3.6, 33]), J.hips.to([-3.6, -4.8, 28])], [3, 3.2, 3, 2.8], T.way(norm([0, 0.7, 0.7])), 0.5, 2.5, 'band');

  // ITS ARMS
  const arms = build === 'onearm' ? (['R'] as const) : (['R', 'L'] as const);
  const W = norm(add(Q.wind, [0, 0, -0.55]));
  // (thrown forward, its bands stand out behind it)
  const FLY = Q.wind[0] < -1 ? 1.7 : 1;
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const { top, elbow, fist } = J.arm[s];
    const e = n * 5 + (s === 'R' ? 40 : 60);
    g.ellOn(cloth, 'sho' + s, top, T.way([3, 0, 0]), T.way([0, 3, 0]), T.way([0, 0, 2.9]), 1, 'wrap');
    if (!arms.includes(s as 'R')) {
      // (the stump: a splinter of bone and the bands that held the arm)
      g.cone(bone, 'stump', top, add(top, T.way([0.6, y * 3.4, -3.6])), 1.3, 0.5, 0.2);
      trail(g, band, 'st1', add(top, [0, y * 1.5, -1]), add(W, [0.1, 0.25, -0.5]), 19 * FLY, 2.8, 5, 2.4, 1.3 + Q.flap);
      trail(g, band, 'st2', add(top, [-1, y * 1.5, -1]), add(W, [-0.3, 0.45, -0.7]), 12, 2.2, 3, 1.6, 3 + Q.flap);
      continue;
    }
    const fa = norm(sub(fist, elbow));
    const wrist = add(fist, mul(fa, -2.4));
    g.cone(bone, 'arm' + s, top, elbow, 1.2, 1.1, 0.4);
    g.ellOn(bone, 'arm' + s, elbow, [1.6, 0, 0], [0, 1.6, 0], [0, 0, 1.6], 0.5);
    g.cone(bone, 'arm' + s, elbow, wrist, 1.15, 1, 0.4);
    layers(g, cloth, 'aw' + s, top, lerp3(top, elbow, 0.86), 2.3, 1.9, 3, e, 0.15);
    layers(g, cloth, 'fw' + s, lerp3(elbow, wrist, 0.14), lerp3(elbow, wrist, 0.94), 1.9, 1.7, 4, e + 9, 0.3);
    openHand(g, bone, 'hand' + s, wrist, add(fa, [0, 0, FLY > 1 ? 0.45 : -0.12]), FLY > 1 ? norm([0.8, -y * 0.2, -0.55]) : norm(add([0.2, -y * 0.35, -1], mul(fa, 0.1))), 1, Q.curl, 1.4, 6.4, (s === 'R' ? 1 : -1));
    const wild = s === 'R' ? 1 : 0.7;
    trail(g, band, 'tr' + s, lerp3(elbow, wrist, 0.55), add(W, [0, y * 0.18, 0]), ((build === 'bare' && s === 'R' ? 22 : 11) * wild + n) * FLY, 3, 5, 3, n * 1.4 + (s === 'R' ? 0 : 2) + Q.flap);
  }

  // ITS HEAD
  if (build === 'gilded') {
    const gilt = g.sc.mat({
      ramp: GILT, crease: 0.2,
      paint: (h) => {
        const q = H.back(g.own(h));
        if (h.prim.tag !== 'mask' || q[0] < 1) return hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 3) < 0.08 ? shadeOf(GILT, h.tone - 1) : null;
        // (split from the brow down through its left eye: what burns in there shows)
        const split = Math.abs(q[1] - 2.1 - Math.sin(q[2] * 1.7) * 0.7);
        if (split < 0.5 && q[2] > 45.6) return Q.dead > 0.5 ? GILT[0] : FLAME[q[2] > 50 && q[2] < 52 ? 4 : 2];
        for (const s of [1, -1]) if (Math.abs(q[1] - s * 2.1) < 1.6 && Math.abs(q[2] - 51) < 0.85) return Q.dead > 0.5 ? GILT[0] : Math.abs(q[1] - s * 2.1) < 0.8 ? FLAME[4] : '#1c0a20';
        if (Math.abs(q[2] - 53) < 0.5 && Math.abs(q[1]) > 0.8 && Math.abs(q[1]) < 4) return LAPIS[1];
        if (Math.abs(q[2] - 46.9) < 0.45 && Math.abs(q[1]) < 1.6) return GILT[1];
        return null;
      },
    });
    const striped = g.sc.mat({
      ramp: GILT, crease: 0.2,
      paint: (h) => { const q = H.back(g.own(h)); const k = q[2] > 50 ? mod(Math.abs(q[1]), 2.9) : mod(q[2], 2.9); return hash(Math.floor(q[1] / 1.8), Math.floor(q[2] / 2), 8) < 0.08 ? shadeOf(UNDER, h.tone) : k < 1.45 ? shadeOf(LAPIS, h.tone + 0.4) : null; },
    });
    g.cone(cloth, 'neck', [0.4, 0, 42.6], [0.8, 0, 46], 2.6, 2.6, 0.6, 'wrap', H);
    g.ell(gilt, 'mask', [1.8, 0, 49.6], [4.9, 4.7, 5.9], 0.6, 'mask', H);
    g.cone(gilt, 'mask', [6.3, 0, 51.2], [7.4, 0, 48.7], 0.6, 0.95, 0.8, 'mask', H);
    g.ell(striped, 'cloth', [-0.9, 0, 51.4], [5.4, 6.7, 6.2], 0.8, undefined, H);
    for (const s of [1, -1]) {
      g.box(striped, 'cloth', [-0.6, s * 6.3, 47], [2.3, 1.7, 5], 0.9, 1.6, undefined, H);
      if (s > 0) g.box(striped, 'lap' + s, [3.4, s * 4.9, 41.4], [0.9, 2, 4.4], 0.6, 0.6, undefined, T);
    }
  } else {
    const F2 = H;
    g.cone(bone, 'neck', [-0.4, 0, 42.4], [0.4, 0, 46.6], 1.4, 1.4, 0.5, undefined, F2);
    // (a skull: round behind, hollow at the cheek, its long jaw hanging)
    g.ell(bone, 'skull', [0, 0, 51.6], [5.2, 4.6, 4.7], 0.8, 'skull', F2);
    g.box(bone, 'skull', [3.4, 0, 48], [2.3, 2.6, 2.1], 1, 1.4, 'skull', F2);
    for (const s of [1, -1]) {
      g.ell(dark, 'soc' + s, [4.6, s * 2.05, 50.6], [1.35, 1.5, 1.6], 0.2, undefined, F2);
      if (!(build === 'dragger' && s > 0)) g.ell(eye, 'eye' + s, [5.6, s * 2.05, 50.5], [0.9, 1, 1], 0.05, undefined, F2);
    }
    g.ell(dark, 'nose', [5.7, 0, 48.7], [0.6, 0.7, 0.9], 0.1, undefined, F2);
    const jaw = seg([0.4, 0, 47.4], Q.jaw * 27, 0, 0, [0, 0, -Q.jaw * 0.7], F2);
    g.ell(dark, 'maw', [3, 0, 46.6 - Q.jaw], [2.4, 2.2, 0.7 + Q.jaw * 1.4], 0.1, undefined, F2);
    g.box(bone, 'jaw', [3.2, 0, 44.9], [2.5, 2.4, 0.95], 0.8, 0.3, 'jaw', jaw);
    for (const s of [1, -1]) g.cone(bone, 'jaw', [0.2, s * 2.8, 48], [2.6, s * 2.3, 45], 0.8, 0.8, 0.5, 'jaw', jaw);
    for (let i = -1; i <= 1; i++) g.box(bone, 'tooth' + i, [5.5, i * 1.35, 46.3], [0.4, 0.45, 0.8], 0.15, 0, undefined, F2);
    if (build === 'bare') {
      g.ell(cloth, 'wrap', [-0.9, 1.1, 52.4], [5.2, 4.7, 4.5], 0.4, 'wrap', F2);
      g.strip(band, 'chin', [F2.to([-1, 5, 52.6]), F2.to([1.4, 4.7, 47.6]), F2.to([2.4, 2.8, 43.6])], [2.8, 2.6, 2], F2.way([1, 0, 0.2]), 0.45, 2);
      trail(g, band, 'ht', F2.to([-5, 1.6, 51.6]), add(W, [-0.2, 0, 0.5]), 15 * FLY, 2.6, 7, 2, 1.1 + Q.flap);
    } else if (build === 'onearm') {
      g.ell(cloth, 'wrap', [-1.5, 0, 50.4], [4.7, 4.9, 3], 0.4, 'wrap', F2);
      trail(g, band, 'ht', F2.to([-5.4, -1.6, 50]), add(W, [-0.1, 0, 0.3]), 11 * FLY, 2.4, 6, 1.5, 2.1 + Q.flap);
    } else if (build === 'dragger') {
      g.ell(cloth, 'wrap', [-0.4, -0.3, 52], [5.6, 5.2, 5], 0.4, 'wrap', F2);
      g.strip(band, 'over', [F2.to([0, 5.6, 53.2]), F2.to([4.9, 3, 51]), F2.to([6, -0.2, 48]), F2.to([3.6, -3.7, 46]), F2.to([-1, -4.9, 46.4])], [3.4, 3.4, 2.8, 2.6, 2.4], F2.way(norm([0, -0.35, 1])), 0.6);
      // (its leg's band, unrolled yards of it, dragged after it)
      const an = lerp3(J.leg.R.knee, J.leg.R.ankle, 0.75);
      const pts: V3[] = [an];
      const wide: number[] = [2.8];
      const ac: V3[] = [[0, 0.5, 0.8]];
      for (let i = 1; i <= 13; i++) {
        const k = i / 13;
        pts.push([an[0] - 5 - 46 * k, an[1] - 1 + Math.sin(k * 10 + Q.flap) * (2 + 3 * k), Math.max(0.7, an[2] * (1 - k * 5) + Math.max(0, Math.sin(k * 19 + 1)) * 2)]);
        wide.push(3.2);
        ac.push(norm([Math.cos(k * 7 + Q.flap) * -0.5, 1, 0.25]));
      }
      g.strip(band, 'drag', pts, wide, ac, 0.45, 4, 'band');
    } else {
      // THE SHROUD: over its skull and down its back in torn tongues
      const sh = g.sc.mat({ ramp: R, crease: 0.4, paint: (h) => { const q = T.back(g.own(h)); return mod(q[1] * 1.1 + Math.sin(q[2] * 0.3), 3.4) < 0.7 ? shadeOf(R, h.tone - 1.2) : hash(Math.floor(h.x / 3), Math.floor(h.y / 3), 5) < 0.06 ? shadeOf(UNDER, h.tone) : null; } });
      g.ell(sh, 'shroud', [-1.5, 0, 52.3], [5.7, 5.8, 5.4], 0.6, undefined, F2);
      g.cone(sh, 'shroud', F2.to([-2.4, 0, 49]), T.to([-3.4, 0, 43]), 5.4, 6.6, 2);
      const back = norm(add(mul(Q.wind, 0.55), [-0.28, 0, -1]));
      for (const [y, l, w] of [[-7.6, 20, 5], [-3.6, 29, 5.6], [0.6, 25, 5.4], [4.6, 31, 5.4], [8, 17, 4.6]] as const) {
        const a0 = T.to([-3 - (7.6 - Math.abs(y)) * 0.35, y, 45]);
        const pts: V3[] = [];
        for (let i = 0; i <= 5; i++) { const k = i / 5; const p = add(add(a0, mul(back, l * k)), [-Math.sin(k * 3 + y) * 1.3, y * 0.14 * k, 0]); pts.push([p[0], p[1], Math.max(1, p[2])]); }
        g.strip(sh, 'shroud', pts, pts.map(() => w), norm(cross(back, cross(T.way([0, 1, 0]), back)), [0, 1, 0]), 0.7, 5);
      }
    }
  }
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
}
