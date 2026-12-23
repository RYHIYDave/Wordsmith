// THE CAMEL RAIDER HIMSELF: one of the dunes' raiders in the same ink blue and blood red, wrapped to the eyes, with a hooked pole half as long
// again as he is. `riderInto` builds him into a figure (in his saddle: town_camel.ts); and, struck out of it, he fights on ON FOOT: his moves.
import type { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, dot3, easeIn, easeOut, jointsOf, keyed, lerp3, linear, mod, planted, seg, shadeOf, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose, Seg } from './desert_kit';
import { BRASSY, IRON, OXBLOOD, WOOD, loose, sized, thicken } from './town_kit';

const INKBLUE: Ramp = ['#090a1c', '#161d44', '#2a3a74', '#465aa4', '#8498d8'];
const HIDE: Ramp = ['#160e12', '#2c1c1e', '#4c3230', '#744e42', '#a0765e'];
const SKIN: Ramp = ['#1e1018', '#321c22', '#4e2e2e', '#6e443c', '#8c5e4e'];
export const MAN: Frame = { hipU: 27, hipOut: 3.9, thigh: 15, shin: 13.2, waist: [0, 0, 31], shoulder: [0, 8.4, 44], neck: [0.6, 0, 46.5], armUp: 12.5, armFore: 12.5 };
/** His pole, from its butt to its hook. */
export const RIDER_POLE = 112;
/** What blows on him, his pole (its way from his right fist; how much is behind it), whither his left hand's rein goes. */
export interface RiderHow { wind: V3; pole: V3; butt: number; rein?: V3; dead?: boolean }
export function riderInto(g: Fig, J: Joints, O: RiderHow): void {
  const W = O.wind;
  const brass = g.sc.mat({ ramp: BRASSY });
  const iron = g.sc.mat({ ramp: IRON, crease: 0.2 });
  const cord = g.sc.mat({ ramp: OXBLOOD });
  const dark = g.sc.mat({ ramp: HIDE });
  const wood = g.sc.mat({ ramp: WOOD, crease: 0 });
  const cloth = g.sc.mat({ ramp: INKBLUE, paint: (h: Hit) => { const q = J.chest.back(g.own(h)); return mod(q[2] * 0.9 + q[1] * 0.75, 4.2) < 0.9 ? shadeOf(INKBLUE, h.tone - 1) : null; } });
  const turban = g.sc.mat({ ramp: INKBLUE, paint: (h: Hit) => { const q = J.head.back(g.own(h)); const k = mod(q[2] + q[1] * 0.55 + q[0] * 0.2, 3.1); return k < 0.75 ? shadeOf(INKBLUE, h.tone - 1.4) : k > 2.3 ? shadeOf(INKBLUE, h.tone + 0.8) : null; } });
  const skin = g.sc.mat({ ramp: SKIN });
  const eyeM = g.sc.mat({ ramp: FLAME, crease: 0, paint: (h: Hit) => (O.dead ? SKIN[1] : FLAME[h.tone >= 2 ? 4 : 3]) });
  for (const s of ['R', 'L'] as const) {
    const q = J.leg[s];
    const mid = lerp3(q.hip, q.knee, 0.55);
    g.cone(cloth, 'mleg' + s, q.hip, mid, 4.6, 5.2, 1.6);
    g.cone(cloth, 'mleg' + s, mid, lerp3(q.knee, q.ankle, 0.2), 5.2, 4.4, 1.6);
    g.cone(dark, 'mshin' + s, lerp3(q.knee, q.ankle, 0.2), q.ankle, 3.0, 2.2, 0.8);
    const a = q.out * D;
    const t = q.toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    g.cone(dark, 'mfoot' + s, add(q.ankle, mul(fx, -1.4)), add(q.ankle, mul(fx, 6.5)), 2.3, 1.5, 0.7);
    g.cone(dark, 'mfoot' + s, add(q.ankle, mul(fx, 6.5)), add(add(q.ankle, mul(fx, 8.4)), [0, 0, 1.8]), 1.4, 0.5, 0.5);
  }
  g.ell(cloth, 'man', [0, 0, 27.5], [5.6, 6.8, 4.8], 1.6, undefined, J.hips);
  g.cone(cloth, 'man', [0, 0, 30], [0, 0, 36], 5.2, 6, 1.6, undefined, J.waist);
  g.ell(cloth, 'man', [0, 0, 40], [6, 8, 6.4], 2, undefined, J.chest);
  for (const s of [1, -1]) g.ell(cloth, 'man', [0, s * 7.6, 43.6], [4.4, 4, 3.8], 1.6, undefined, J.chest);
  g.ell(cord, 'sash', [0, 0, 29.6], [6.4, 7.6, 2.4], 0.4, undefined, J.hips);
  // (a belt across him, a brass buckle; his torn cape)
  for (let i = 0; i < 5; i++) { const q = (k: number): V3 => J.chest.to([6.0 - Math.abs(k - 2.5) * 0.5, -7 + k * 2.7, 45 - k * 2.5]); g.cone(dark, 'belt', q(i), q(i + 1), 1.1, 1.1, 0.1); }
  const lat = J.chest.way([0, 1, 0]);
  const cw = norm(add([-0.35, 0, -1], mul(W, 1.0)));
  for (const [y, long, wd] of [[-5.2, 22, 6.6], [0, 29, 7.4], [5.2, 24, 6.6]] as const) loose(g, cloth, 'cape' + (y ? 1 : 0), J.chest.to([-5.4, y, 45.4]), cw, long, wd, lat, 2.4, 6, y);
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(cloth, 'marm' + s, top, elbow, 4.0, 3.4, 1.4);
    g.cone(cloth, 'marm' + s, elbow, lerp3(elbow, wrist, 0.35), 3.4, 3.1, 1);
    g.cone(dark, 'mfore' + s, lerp3(elbow, wrist, 0.3), wrist, 2.6, 2.0, 0.6);
    g.hand(dark, 'mhand' + s, wrist, fist, s === 'R' ? O.pole : norm(sub(O.rein ?? add(fist, [0.2, 1, 0.4]), fist)), 1, s === 'R' ? 1.2 : 0.6);
  }
  const M = J.head;
  g.cone(cloth, 'mneck', [0, 0, 45], [0.8, 0, 49], 5, 4.6, 1.2, undefined, M);
  g.ell(turban, 'mask', [1.0, 0, 51.8], [5.1, 4.9, 5.4], 1, undefined, M);
  g.ell(turban, 'mask', [3.4, 0, 49.4], [3.2, 3.6, 3.2], 1.2, undefined, M);
  g.ell(skin, 'face', [4.7, 0, 52.4], [2.4, 4.3, 1.9], 0.2, undefined, M);
  for (const s of [1, -1]) g.ell(eyeM, 'meye' + s, [6.4, s * 1.9, 52.5], [1.1, 1.2, 0.8], 0.05, undefined, M);
  g.ell(turban, 'turban', [-0.6, 0, 57.4], [7.6, 7.8, 3.8], 0.8, undefined, M);
  g.ell(turban, 'turban', [-1.2, 0, 60.2], [5.8, 5.8, 3.6], 1.4, undefined, M);
  g.ell(brass, 'pin', [6.8, 0, 58], [0.9, 1.5, 1.6], 0.1, undefined, M);
  const tw = norm(add(W, [-0.2, 0, -0.35]));
  const ta = norm(cross(tw, lat), [0, 0, 1]);
  loose(g, turban, 'mtail1', M.to([-6, 2.4, 56]), tw, 28, 3.6, norm(add(ta, [0, 0.35, 0])), 3.2, 6, 0.4);
  loose(g, cord, 'mtail2', M.to([-6, -2.4, 55]), norm(add(tw, [0, -0.25, -0.3])), 22, 3, norm(add(ta, [0, -0.35, 0])), 2.6, 5, 2.2);
  // THE RIDER_POLE AND ITS HOOK: a sickle of iron as big as a man's head, a barb behind it, rags of red at its neck
  {
    const d = norm(O.pole);
    const at = (n: number): V3 => add(J.arm.R.fist, mul(d, n - O.butt));
    g.cone(wood, 'pole', at(0), at(RIDER_POLE - 6), 1.35, 1.1, 0.1);
    for (const n of [22, 60, 84]) g.cone(brass, 'ring' + n, at(n), at(n + 2.4), 1.9, 1.9, 0.1);
    g.cone(iron, 'sock', at(RIDER_POLE - 12), at(RIDER_POLE - 3), 2.0, 1.6, 0.2);
    // (the way it hooks: across the pole, back toward him at the end; down when the pole lies level)
    const o = norm(sub(Math.abs(d[2]) > 0.7 ? [1, 0, 0] : [0, 0.2, -1], mul(d, dot3(Math.abs(d[2]) > 0.7 ? [1, 0, 0] : [0, 0.2, -1], d))));
    const R = 12.5;
    const c = add(at(RIDER_POLE - 4), mul(o, R));
    const q = (a: number, r: number): V3 => add(c, add(mul(o, -Math.cos(a) * r), mul(d, Math.sin(a) * r)));
    const N = 12;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 3.9;
      const b = ((i + 1) / N) * 3.9;
      const w0 = 2.3 * (1 - i / N) + 0.4;
      const w1 = 2.3 * (1 - (i + 1) / N) + 0.4;
      g.tri(iron, 'hook', q(a, R - w0), q(a, R + w0), q(b, R + w1), 0.95, 0.2);
      g.tri(iron, 'hook', q(a, R - w0), q(b, R + w1), q(b, R - w1), 0.95, 0.2);
    }
    g.cone(iron, 'barb', at(RIDER_POLE - 6), add(at(RIDER_POLE - 9), mul(o, -7)), 1.4, 0.3, 0.2);
    for (const k of [0, 1, 2]) g.cone(cord, 'prag', at(RIDER_POLE - 14 - k * 1.5), add(at(RIDER_POLE - 15 - k * 1.5), mul(norm(add(add([0, 0, -1], O.wind), [0, (k - 1) * 0.3, 0])), 10 - k * 2)), 1.5, 0.7, 0.4);
  }
}

// ------------------------------------------------------------------------------------------------ ON FOOT
export const RR_CANVAS: Canvas = { w: 520, h: 420, ax: 260, ay: 290 };
export const RR_BIG = 1.1;
export interface RrPose extends ManPose {
  pole: V3;
  butt: number;
  wind: V3;
  /** All of him: pitched forward, onto his left side, turned (degrees), and moved. */
  tip: readonly [number, number, number];
  go: V3;
  dead: number;
}
const whole = (Q: RrPose): Seg => seg([0, 0, 28], Q.tip[0], Q.tip[1], Q.tip[2], Q.go, sized(RR_BIG));
export const rrHook = (Q: RrPose): V3 => whole(Q).to(add(jointsOf(MAN, Q).arm.R.fist, mul(norm(Q.pole), RIDER_POLE - 8 - Q.butt)));
export const rrChest = (Q: RrPose): V3 => whole(Q).to(jointsOf(MAN, Q).chest.to([0, 0, 40]));
export const rrFeet = (Q: RrPose): V3[] => { const J = jointsOf(MAN, Q); return [whole(Q).to(J.leg.R.ankle), whole(Q).to(J.leg.L.ankle)]; };
export function riderAfoot(yaw: number, Q: RrPose): Drawn {
  const g = new Fig(yaw);
  g.whole = whole(Q);
  riderInto(g, jointsOf(MAN, Q), { wind: Q.wind, pole: Q.pole, butt: Q.butt, dead: Q.dead >= 1 });
  thicken(g, RR_BIG);
  return draw(g.sc, 'front', RR_CANVAS.ax, RR_CANVAS.ay, RR_CANVAS, undefined, Q.dead >= 1 ? null : ENEMY_RIM);
}
export const riderFrame = (yaw: number, Q: RrPose): Px => riderAfoot(yaw, Q).px;
/** AT BAY: low, the pole across him in both hands, the hook up behind his shoulder. */
export const RR_STAND: RrPose = {
  hip: [0, 0, -4], hips: [8, 0, -16], chest: [14, 0, -12], head: [-14, 0, 28], handR: [6, -16, 31], handL: [15, 9, 38], footR: [-10, -8, 2.6], footL: [10, 7, 2.6], outR: -40, outL: 8,
  elbowR: [-0.8, -0.7, 0.1], elbowL: [-0.2, 1, -0.5], pole: norm([-0.5, -0.62, 0.72]), butt: 44, wind: [-0.4, 0.1, 0.05], tip: [0, 0, 0], go: [0, 0, 0], dead: 0,
};
const S = RR_STAND;
const bay = (f: number): RrPose => { const a = (f / 40) * TAU; return { ...S, hip: [0, 0, -4 + Math.sin(a * 2) * 0.9], chest: [14 + Math.sin(a * 2) * 2.5, 0, -12], head: [-14, 0, 28 + Math.sin(a) * 6], wind: [-0.4 + Math.sin(a) * 0.15, 0.1, 0.05] }; };
export const RR_PACE = 3.6 * 39.19 / 30;
const runs = (f: number): RrPose => {
  const p = f / 16;
  const go = (RR_PACE * 16) / RR_BIG;
  const foot = (ph: number, y: number): V3 => { const [d, u] = stride(p + ph, 0.32, go, 9, 5); return [d + 3, y, 2.6 + u]; };
  return { ...S, hip: [3, 0, -5 + Math.sin(p * TAU * 2) * 1.6], hips: [18, 0, Math.sin(p * TAU) * 12], chest: [26, 0, -Math.sin(p * TAU) * 10 - 8], head: [-36, 0, 10], footR: foot(0, -5), footL: foot(0.5, 5), outR: -6, outL: 6, toeR: 10, toeL: 10, handR: [2, -16, 29 + Math.sin(p * TAU * 2)], handL: [17, 7, 36], pole: norm([-0.8, -0.35, 0.42]), wind: [-1.1, 0.05 + Math.sin(p * TAU) * 0.15, 0.3] };
};
/** THE HOOK ALL THE WAY ROUND, 44 frames: wound behind him till his back is to his man, then round at the end of both arms, low, a full half
 *  circle: 19. It carries him round after it, and he drags it home. */
export const RR_HIT = 19;
const REAP = keyed<RrPose>(S, [
  [0, {}],
  [10, { hip: [-6, 0, -8], hips: [2, 0, -52], chest: [6, 0, -56], head: [-4, 0, 96], handR: [-18, -13, 36], handL: [-4, -14, 41], pole: norm([-0.86, -0.36, 0.5]), butt: 40, wind: [0.2, 0.3, 0] }],
  [17, { hip: [-9, 0, -10], chest: [0, 0, -64], pole: norm([-0.94, -0.12, 0.36]), handR: [-21, -11, 37] }],
  [17.9, { hip: [-1, 0, -9], hips: [10, 0, -18], chest: [16, 0, -20], head: [-12, 0, 30], handR: [-2, -22, 34], handL: [14, -10, 36], pole: norm([0.05, -1, 0]), butt: 26, wind: [-0.8, 0.8, 0.2] }, linear],
  [19, { hip: [11, 0, -11], hips: [18, 0, 30], chest: [28, 0, 34], head: [-28, 0, -56], handR: [26, -4, 31], handL: [12, 9, 36], pole: norm([1, 0.06, -0.15]), butt: 20, wind: [-0.9, -1, 0.3] }, linear],
  [24, { hips: [18, 0, 52], chest: [28, 0, 66], head: [-26, 0, -96], handR: [16, 19, 30], handL: [-8, 13, 36], pole: norm([0.12, 1, -0.12]), wind: [0.3, -1.1, 0.3] }, easeOut],
  [29, { hip: [8, 0, -12], pole: norm([-0.1, 1, -0.2]) }], [36, { hip: [2, 0, -7], hips: [10, 0, 4], chest: [18, 0, 6], head: [-18, 0, 0], handR: [12, -10, 33], handL: [16, 8, 39], pole: norm([-0.1, -0.3, 1]), butt: 38, wind: [-0.4, 0.2, 0] }], [44, { ...S }],
]);
const RF = planted([-10, -8, 2.6], [[2, 7, [-17, -7, 2.6], 4], [30, 37, [-10, -8, 2.6], 4]]);
const LF = planted([10, 7, 2.6], [[4, 9, [4, 6, 2.6], 4], [16.5, 18.9, [30, 4, 2.6], 7], [30, 37, [10, 7, 2.6], 5]]);
const reaps = (f: number): RrPose => ({ ...REAP(f), footR: RF(f), footL: LF(f), toeR: f > 17 && f < 31 ? 42 : 0 });
/** OUT OF THE SADDLE, 46 frames, told from under where the saddle was: backwards off the hump, all of him over once in the air, down on his
 *  shoulders, over again, and up onto his feet with the pole still in his hand. */
const flies = (f: number): RrPose => {
  const back = keyed({ x: 0, u: 96 }, [[0, { x: 0, u: 96 }], [7, { x: -34, u: 112 }, easeOut], [19, { x: -86, u: -12 }, easeIn], [22, { x: -94, u: -7 }], [26, { x: -108, u: -15 }], [36, { x: -132, u: 0 }, easeOut], [46, { x: -132, u: 0 }]])(f);
  const q = keyed<RrPose>(S, [
    [0, { chest: [-20, 0, 0], hips: [10, 0, 0], handR: [-6, -22, 52], handL: [2, 24, 50], footR: [16, -12, 14], footL: [18, 12, 18], pole: norm([-0.5, -0.8, 0.4]), butt: 50, tip: [0, 0, 0], wind: [1, 0, 0.2] }],
    [8, { tip: [-120, 0, 0], footR: [20, -9, 12], footL: [8, 9, 6] }, linear], [19, { tip: [-205, 0, 0], chest: [30, 0, 0], hips: [30, 0, 0], head: [30, 0, 0], footR: [14, -6, 14], footL: [16, 6, 16], handR: [4, -20, 34], handL: [12, 14, 36], pole: norm([-0.2, -1, 0.1]), wind: [0.2, 0, 1] }, linear],
    [27, { tip: [-318, 0, 0] }, linear], [36, { ...S, tip: [-360, 0, 0], hip: [0, 0, -13], chest: [36, 0, 0], handL: [10, 12, 6], pole: norm([-0.7, -0.6, 0.2]) }, easeOut], [46, { ...S, tip: [-360, 0, 0] }],
  ])(f);
  return { ...q, go: [back.x, 0, back.u] };
};
const hurts = keyed<RrPose>(S, [[0, {}], [2, { hip: [-6, 0, -3], hips: [-12, 0, 14], chest: [-24, 6, 26], head: [16, 0, 20], handR: [0, -22, 44], handL: [-4, 20, 44], wind: [0.9, 0, 0.3] }, linear], [6, { hip: [-3, 0, -9], chest: [28, 0, 0], head: [6, 0, 0] }], [13, { ...S }]]);
/** HIS DEATH, 40 frames: spun half round, down on a knee, he leans on his pole; it goes from under him, and he lies along it. */
const dies = (f: number): RrPose => {
  const q = keyed<RrPose>(S, [[0, {}], [3, { hip: [-5, 0, -3], chest: [-26, 0, 30], head: [20, 0, 20], handL: [-8, 20, 46], wind: [1, 0, 0.3] }, linear], [11, { hip: [2, 0, -15], hips: [10, 0, 0], chest: [30, 0, 0], head: [22, 0, 0], handR: [18, -8, 37], handL: [19, -3, 44], pole: norm([0.06, 0, 1]), butt: 38, wind: [-0.2, 0, -0.2] }], [20, { chest: [38, 0, 0], head: [30, 0, 0] }], [28, { tip: [80, 0, 14], go: [12, 0, -24.5], hip: [0, 0, -6], hips: [6, 0, 0], chest: [6, 0, 0], head: [0, 0, 40], handR: [10, -20, 44], handL: [8, 14, 52], pole: norm([-0.02, -0.2, 1]), butt: 30 }, easeIn], [30, { go: [12, 0, -23] }], [32, { go: [12, 0, -24.5], dead: 1 }], [40, {}]])(f);
  const k = Math.min(1, Math.max(0, (f - 20) / 8));
  const foot = (p: V3, to: V3): V3 => lerp3(p, to, k);
  return { ...q, footR: foot([-10, -8, 2.6], [-2, -6, 1]), footL: foot([10, 7, 2.6], [4, 6, 3]), toeR: k * 50 + (f > 8 ? 40 * (1 - k) : 0), toeL: k * 50 };
};
export const RR_CLIPS: Record<string, Clip<RrPose>> = {
  stand: { frames: 40, loop: true, pose: bay }, walk: { frames: 16, loop: true, carry: (f) => [f * RR_PACE, 0], pose: runs },
  attack: { frames: 45, hit: RR_HIT, pose: reaps }, hurt: { frames: 14, pose: hurts }, die: { frames: 41, pose: dies },
};
export const RR_MORE: Record<string, Clip<RrPose>> = { fly: { frames: 47, pose: flies } };
