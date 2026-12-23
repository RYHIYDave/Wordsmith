// THE SHAMBLING MUMMIES OF THE PYRAMID (small, the crowd): light, dry, nearly empty. A skull, ribs with the dark between them, limbs of
// bone in brown linen wound layer over layer and torn through, embers far back in the sockets. FIVE BUILDS, known apart by outline:
//   bare     its ribs open, its skull bare on one side, a band blown from its arm
//   (each its own linen, pale: they are seen on the painted river, pyramid_river.ts)
//   gilded   a broad collar of beads; a gilded mask and its striped headcloth still on, the gilt split, one eye burning through the split
//   dragger  also carries an oxhide shield, strapped to its left arm
//   onearm   the left arm gone at the shoulder, its bands hanging from the stump; its head fallen over to that side
//   dragger  wound over head and all but one eye; its leg's band unrolled, trailing behind it over the floor
//   shroud   bowed under a torn shroud over its head and back
import { Px } from '../engine/px';
import { dot } from './desert_show';
import { ENEMY_RIM, FLAME } from './mkit';
import type { Ramp } from './kit';
import { add, cross, mul, norm, project, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, crack, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, linear, mod, planted, seg, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Frame, ManPose } from './desert_kit';
import { chips, dustOut, letGo, smoke } from './tomb_show';
import { BONES, GILT, HOLLOW, LAPIS, LINEN, UNDER, layers, linen, openHand, trail } from './tomb_kit';

export const MU_CANVAS: Canvas = { w: 300, h: 280, ax: 150, ay: 190 };
export const MU_BUILDS = ['bare', 'gilded', 'onearm', 'dragger', 'shroud'] as const;
export type MuBuild = (typeof MU_BUILDS)[number];
const RED: Ramp = ['#32101e', '#6a1e26', '#a8382a', '#d8603a', '#f6a468'];
const HIDE: Ramp = ['#2a2034', '#776a80', '#c0b0a8', '#f2e8d2', '#fffdf2'];
const FRAME: Frame = { hipU: 25, hipOut: 3.3, thigh: 12.8, shin: 12.4, waist: [0, 0, 28], shoulder: [0, 7.8, 41], neck: [0.8, 0, 43], armUp: 12, armFore: 12.5 };
/** (a stuff a step lighter, its darkest left dark: on the floor's brown they are seen by it) */
const pale = (r: Ramp): Ramp => r.map((c, i) => (i === 0 ? c : mixHex(c, r[i + 1] ?? '#fffaf0', i === 1 ? 0.35 : 0.5))) as unknown as Ramp;
const mixHex = (a: string, b: string, k: number): string => '#' + [1, 3, 5].map((o) => Math.round(lerp(parseInt(a.slice(o, o + 2), 16), parseInt(b.slice(o, o + 2), 16), k)).toString(16).padStart(2, '0')).join('');
/** (each one's linen of its own age: so a crowd is not of one tone) */
const AGED: Record<MuBuild, Ramp> = {
  bare: ['#231a30', '#665870', '#ab9a96', '#eaddc0', '#fffbea'], gilded: ['#2a1a28', '#76584f', '#bf9a70', '#f2d8a2', '#fff6d8'], onearm: ['#221a2c', '#64525e', '#ac948a', '#ead2b0', '#fff3da'],
  dragger: ['#28182a', '#744a4c', '#bd8264', '#f0be8a', '#ffe9c4'], shroud: ['#1f1a2c', '#5c5262', '#a0928a', '#e0d2b8', '#fcf4de'],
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
  /** COMING OUT OF A WALL: how far before it (its own lengths) the wall's face is (-999: no wall); the plaster swollen, 0 to 1; its pieces
   *  thrown, frames ago (under 0: none). */
  wall: number;
  bulge: number;
  burst: number;
  /** TORN OPEN, frames ago (under 0: whole). */
  torn: number;
  /** THE PRIEST'S BANDS on it, 0 slack to 1 tight (under 0: none). */
  bands: number;
  /** IT SMOKES: the moment (under 0: it does not). */
  smoke: number;
}
/** WAITING: hung from its own shoulders, one higher than the other, its head too heavy for it; one hand come up before its chest. */
export const MU_STAND: MuPose = {
  hip: [-1, 1.4, -1.6], hips: [-8, 6, 6], chest: [19, -11, -10], head: [-22, 15, 14], handR: [-3, -20, 27], handL: [18, 12, 33], footR: [-4, -5, 2.4], footL: [5, 4, 2.4], outR: -28, outL: 4,
  elbowR: [-0.8, -0.7, 0], elbowL: [-0.2, 1, -0.4], jaw: 0.55, curl: 0.5, wind: [-0.7, 0.1, 0], flap: 0, fall: [0, 0], dead: 0, wall: -999, bulge: 0, burst: -1, torn: -1, bands: -1, smoke: -1,
};
/** THE LAST TWO STEPS: all of it thrown after its two hands, off the back foot, its skull laid back and its jaw dropped. */
export const MU_LUNGE: MuPose = {
  hip: [8, 0, -7], hips: [16, 0, 10], chest: [30, 0, 8], head: [-60, 8, -4], handR: [46, -17, 40], handL: [44, 9, 57], footR: [-19, -5, 5], footL: [17, 5, 2.4], toeR: 50, outR: -14, outL: 4,
  elbowR: [0, -1, -0.5], elbowL: [0, 0.8, -0.8], jaw: 1, curl: 0.62, wind: [-1.5, 0.1, 0.5], flap: 1, fall: [0, 0], dead: 0, wall: -999, bulge: 0, burst: -1, torn: -1, bands: -1, smoke: -1,
};

/** A DARK LINE ROUND ALL OF IT, one dot, outside its own edge. */
function lined(px: Px): void {
  const a = new Uint8Array(px.w * px.h);
  for (let i = 0; i < a.length; i++) a[i] = px.d[i * 4 + 3] > 100 ? 1 : 0;
  for (let y = 1; y < px.h - 1; y++) for (let x = 1; x < px.w - 1; x++) { const i = y * px.w + x; if (!a[i] && (a[i - 1] || a[i + 1] || a[i - px.w] || a[i + px.w])) dot(px, x, y, '#120914'); }
}
/** THE EMBER IN ITS SOCKET, where one is seen: white at its heart, its glow on the bone about it. */
function ember(px: Px, C: Canvas, p: readonly [number, number] | readonly number[]): void {
  const X = Math.round(C.ax + p[0]);
  const Y = Math.round(C.ay + p[1]);
  const lit: [number, number][] = [];
  const own = [3, 4].map((i) => parseInt(FLAME[i].slice(1), 16));
  for (let y = Y - 3; y <= Y + 3; y++) for (let x = X - 3; x <= X + 3; x++) { const o = (y * px.w + x) * 4; if (px.d[o + 3] && own.includes((px.d[o] << 16) + (px.d[o + 1] << 8) + px.d[o + 2])) lit.push([x, y]); }
  if (!lit.length) return;
  const mx = Math.round(lit.reduce((a, q) => a + q[0], 0) / lit.length);
  const my = Math.round(lit.reduce((a, q) => a + q[1], 0) / lit.length);
  for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) { const r = Math.hypot(x * 0.8, y * 1.1); if (r < 2.1) { const o = ((my + y) * px.w + mx + x) * 4; if (px.d[o + 3]) dot(px, mx + x, my + y, r < 0.9 ? '#fffbe0' : r < 1.7 ? FLAME[4] : FLAME[2]); } }
}

/** (its joints, for what is measured of it) */
export const muJoints = (Q: MuPose): ReturnType<typeof jointsOf> => jointsOf(FRAME, Q);
export function mummy(yaw: number, build: MuBuild, pose: Partial<MuPose> = {}, C: Canvas = MU_CANVAS): Drawn {
  const Q = { ...MU_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = seg([0, 0, 0], Q.fall[0], Q.fall[1], 0, [0, 0, Math.max(Math.abs(Math.sin(Q.fall[0] * D)), Math.abs(Math.sin(Q.fall[1] * D))) * 5]);
  const J = jointsOf(FRAME, Q);
  const T = J.chest;
  const H = J.head;
  const n = MU_BUILDS.indexOf(build);
  const R = pale(AGED[build]);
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

  if (build === 'gilded') {
    // THE BROAD COLLAR: rows of beads, blue, gold and red, over its shoulders
    const beads = g.sc.mat({ ramp: LAPIS, crease: 0.1, paint: (h) => { const q = T.back(g.own(h)); const r = Math.hypot(q[0] * 1.25, q[1]); return shadeOf([GILT, LAPIS, RED, LAPIS][Math.floor(mod(r, 6.4) / 1.6)], h.tone + 0.5); } });
    g.cone(beads, 'collar', [0.8, 0, 40.6], [0.6, 0, 44.6], 7.6, 3.4, 0.6, undefined, T);
  } else if (build === 'dragger') {
    // THE SHIELD, tall, of spotted hide, on the outside of its left forearm: the arm goes behind it, a strap round the wrist
    const { elbow, fist } = J.arm.L;
    const c = T.back(add(lerp3(elbow, fist, 0.55), T.way([0.3, 2.6, 0])));
    const hide = g.sc.mat({ ramp: HIDE, crease: 0.1, paint: (h) => {
      const q = T.back(g.own(h)), tone = Math.max(1.8, h.tone), a = q[0] - c[0], b = q[2] - c[2], r = Math.hypot(a / 7.2, b / 9.6);
      if (r > 0.84) return shadeOf(GILT, tone - 0.6);
      if (Math.hypot(a, b) < 1.9) return shadeOf(GILT, tone + 0.4);
      return Math.sin(a * 0.75 + 1.4) + Math.cos(b * 0.6 + a * 0.35) > 0.75 ? shadeOf(RED, tone - 0.4) : shadeOf(HIDE, tone);
    } });
    g.ell(hide, 'shield', c, [7.2, 1.3, 9.6], 0.2, undefined, T);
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
      g.ell(dark, 'soc' + s, [4.6, s * 2.15, 50.6], [1.45, 1.85, 1.95], 0.2, undefined, F2);
      if (!(build === 'dragger' && s > 0)) g.ell(eye, 'eye' + s, [5.9, s * 2.15, 50.5], [1.1, 1.5, 1.45], 0.05, undefined, F2);
    }
    g.ell(dark, 'nose', [5.7, 0, 48.7], [0.6, 0.7, 0.9], 0.1, undefined, F2);
    const jaw = seg([0.4, 0, 47.4], Q.jaw * 27, 0, 0, [0, 0, -Q.jaw * 0.7], F2);
    g.ell(dark, 'maw', [3, 0, 46.6 - Q.jaw], [2.4, 2.2, 0.7 + Q.jaw * 1.4], 0.1, undefined, F2);
    g.box(bone, 'jaw', [3.2, 0, 44.9], [2.5, 2.4, 0.95], 0.8, 0.3, 'jaw', jaw);
    for (const s of [1, -1]) g.cone(bone, 'jaw', [0.2, s * 2.8, 48], [2.6, s * 2.3, 45], 0.8, 0.8, 0.5, 'jaw', jaw);
    for (let i = -1; i <= 1; i++) g.box(bone, 'tooth' + i, [5.5, i * 1.35, 46.3], [0.4, 0.45, 0.8], 0.15, 0, undefined, F2);
    if (build === 'bare') {
      // (its wrappings gone from it: a bare skull, one band under the jaw)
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
  if (Q.bands >= 0) {
    // THE BANDS THAT PULL IT UP, from its wrists, its shoulders and its back: slack on the floor, then as straight as strings
    const k = Q.bands;
    const to = (p: V3, i: number): V3 => [p[0] - 5 + i * 2.4, p[1] * 0.75, 92];
    const pulled = [J.arm.R.fist, build === 'onearm' ? J.arm.L.top : J.arm.L.fist, T.to([-4, 5, 42]), T.to([-4, -5, 42]), J.hips.to([-4, 0, 27])];
    pulled.forEach((p, i) => {
      const e = to(p, i);
      const pts: V3[] = [];
      for (let j = 0; j <= 8; j++) {
        const q = j / 8;
        const u = lerp(p[2], e[2], q * (0.15 + 0.85 * k));
        const sag = (1 - k) * Math.sin(q * 5 + i * 1.7) * 9;
        pts.push([lerp(p[0], e[0], q) + sag, lerp(p[1], e[1], q) + sag * 0.6, Math.max(1, u * k + (1 - k) * Math.max(1, p[2] * (1 - q * 1.6)))]);
      }
      g.strip(band, 'pull' + i, pts, pts.map((_, j) => 2.2 + (1 - k) * 0.8 + (j % 2) * 0.3), norm([Math.cos(i), Math.sin(i), 0]), 0.45);
    });
  }
  if (Q.torn >= 0) {
    const t = Q.torn;
    // IT TEARS OPEN: from the breast, the rest after it; all of it goes to rags and dust where it falls (what is left of it: tomb_fallen.ts)
    letGo(g, t, [0, 0, 30], (p, i) => (/^(sash|sashb|chest|girdle|hole|rib)/.test(p.piece) ? 0 : /^(sho|fw|aw|tr|st)/.test(p.piece) ? 1.5 + hash(i, 1, 3) * 2 : /^(arm|hand|stump)/.test(p.piece) ? 3 : /^(leg|hips)/.test(p.piece) ? 8 + hash(i, 2, 3) * 4 : 5), { out: 40, up: 52, melts: () => true });
    for (let i = 0; i < 9; i++) {
      // (its bands flung out, straightened by their own speed, then fallen)
      const a = (i / 9) * TAU + hash(i, 1, 5);
      const v = 50 + hash(i, 2, 5) * 80;
      const s = t / 30;
      const u = 34 + (50 + hash(i, 3, 5) * 70) * s - 150 * s * s;
      if (u < -14) continue;
      const w: V3 = [Math.cos(a), Math.sin(a), (u > 2 ? 0.7 - s * 2.4 : 0)];
      trail(g, band, 'fly' + i, [Math.cos(a) * (3 + v * Math.min(s, 0.55)), Math.sin(a) * (3 + v * Math.min(s, 0.55)), Math.max(1, u)], mul(w, -1), Math.min(6 + t * 4, 15 + hash(i, 4, 5) * 13) * (1 - clamp01((t - 24) / 12)), 2.9, 3, 3, i + t * 0.3, 2);
    }
    // (the last band, let fall by the air itself)
    const k = clamp01((t - 5) / 36);
    const pts: V3[] = [];
    for (let j = 0; j <= 9; j++) { const q = j / 9 - 0.5; pts.push([Math.sin(k * 9) * 7 * (1 - k) + q * 5, q * 25, Math.max(0.8, 58 * (1 - k) ** 1.15 + Math.sin(q * 5 + k * 12) * 4 * (1 - k))]); }
    if (t > 4) g.strip(band, 'last', pts, pts.map(() => 3.2), norm([0.8, 0.1, Math.cos(k * 7) * (1 - k)]), 0.5, 2.5);
  }
  if (Q.wall > -900) {
    const pl: Ramp = ['#4a3850', '#86707a', '#c4b09e', '#ece0c6', '#fffaea'];
    const plaster = g.sc.mat({ ramp: pl, crease: 0.2, paint: (h) => { const c = crack(g.own(h), 9); return c < 0.35 + Q.bulge * 0.45 && Q.bulge > 0.2 ? HOLLOW[1] : c < 0.9 ? shadeOf(pl, h.tone - 1.4) : hash(h.x, h.y, 5) < 0.05 ? shadeOf(pl, h.tone - 1) : null; } });
    if (Q.burst >= 0) chips(g, plaster, [Q.wall + 2, 0, 34], [1, 0, 0], Q.burst, 26, 3.6, 62, 3, 11, 20);
    if (Q.bulge > 0.02) {
      g.ell(plaster, 'bulge', [Q.wall, 0, 41], [8.5 * Q.bulge, 10.5, 15], 3);
      g.ell(plaster, 'bulge', [Q.wall, -4, 24], [5.5 * Q.bulge, 9, 13], 5);
      g.ell(plaster, 'bulge', [Q.wall, 8, 46], [10 * Q.bulge, 5, 6], 4);
    }
    // (nothing of it is seen that is still in the wall)
    for (const p of g.sc.prims) (p as { cuts?: { n: V3; o: number }[] }).cuts = [{ n: [0, 0, -1], o: 0 }, { n: mul(g.F, -1), o: -Q.wall }];
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead >= 1 || Q.torn > 6 || Q.wall > -900 && Q.bulge > 0 ? null : ENEMY_RIM);
  if (!(Q.wall > -900 && Q.bulge > 0) && Q.torn < 12) lined(d.px);
  if (Q.dead < 0.5) for (const s of [1, -1]) if (!(build === 'dragger' && s > 0) && !(build === 'gilded' && s < 0)) ember(d.px, C, project(g.W(H.to(build === 'gilded' ? [6.4, 2.1, 51] : [6.6, s * 2.15, 50.5])), 'front'));
  if (Q.torn >= 0) { dustOut(d.px, g, C, [-4, 0, 26], Q.torn, 34, 5, 0.6); dustOut(d.px, g, C, [-2, 0, 1], Q.torn - 9, 46, 6, 0.8); }
  if (Q.burst >= 0) dustOut(d.px, g, C, [Q.wall + 3, 0, 2], Q.burst - 6, 34, 8, 0.8);
  if (Q.smoke >= 0) smoke(d.px, g, C, [H.to([0, 0, 54]), H.to([2, 3, 49]), J.arm.R.top, J.arm.L.top, J.arm.R.elbow, J.arm.L.elbow, T.to([0, 0, 38])], Q.smoke, 40, 4);
  return d;
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
const PACE_A = 0.46 * 39.19 / 30;
const STAND: Clip<MuPose> = {
  frames: 60, loop: true,
  pose: (f) => {
    const a = Math.sin((f / 60) * TAU);
    const b = Math.sin((f / 60) * TAU + 1.3);
    const c = Math.sin((f / 30) * TAU);
    return { ...MU_STAND, hip: [-1, 1.4 + a * 1.2, -1.6 + b * 0.4], chest: [19 + b * 2.4, -11 + a * 3, -10 + b * 3], head: [-22 - b * 3, 15 + a * 6, 14 + c * 4], handR: [-3 + b * 1.4, -20, 27 + a], handL: [18 + a * 1.6, 12, 33 + b * 1.8], jaw: 0.5 + b * 0.2, flap: a * 0.5 };
  },
};
/** SHUFFLING, one foot set and the other scraped after it; 46 frames a round. */
const WALK: Clip<MuPose> = {
  frames: 46, loop: true, carry: (f) => [f * PACE_A, 0],
  pose: (f) => {
    const p = f / 46;
    const [r, ru] = stride(p, 0.58, PACE_A * 46, 3.4);
    const [l, lu] = stride(p + 0.5, 0.66, PACE_A * 46, 2.4);
    const side = Math.cos((p - 0.1) * TAU);
    const drop = Math.max(0, Math.sin((p + 0.06) * TAU));
    return {
      ...MU_STAND, hip: [1.5, -side * 1.7, -1.4 - drop * 1.8], hips: [-2, side * 6, -side * 10], chest: [22 + drop * 6, -side * 8, side * 14 - 4], head: [-26 - drop * 4, 10 + side * 9, 8 - side * 8],
      handR: [-3 + side * 4, -21, 28 - drop], handL: [18 - side * 6, 9, 35 + drop * 2], footR: [r, -4.6, 2.4 + ru], footL: [l - 1, 4.4, 2.4 + lu], toeR: ru > 1 ? 14 : 0, toeL: lu > 0.2 ? 26 : 0, outL: 22,
      jaw: 0.5, wind: [-0.8, 0.1, 0], flap: Math.sin(p * TAU) * 0.8,
    };
  },
};
/** THE OTHER GAIT: a leg that does not bend, thrown round in a half circle, all of it pitching over the good one; 56 frames a round. */
const LIMP: Clip<MuPose> = {
  frames: 56, loop: true, carry: (f) => [f * PACE_A, 0],
  pose: (f) => {
    const p = f / 56;
    const [r, ru, on] = stride(p, 0.52, PACE_A * 56, 2.2);
    const [l, lu] = stride(p + 0.5, 0.7, PACE_A * 56, 4.4);
    const side = Math.cos((p - 0.16) * TAU);
    return {
      ...MU_STAND, hip: [0, side * 3.2, -1.2 - Math.max(0, side) * 2.6], hips: [0, side * 11, side * 12], chest: [14 + Math.max(0, side) * 9, side * 12, -side * 16], head: [-16, -side * 15, side * 10],
      handR: [-4 - side * 4, -22 - side * 2, 28 + side * 3], handL: [15 + side * 9, 13, 36 - side * 6], footR: [r, -5 - (on ? 0 : 6 * Math.sin((r / (PACE_A * 28) + 0.5) * Math.PI)), 2.4 + ru], footL: [l, 4.6, 2.4 + lu], kneeR: [0.4, -1, 0], outR: -40,
      jaw: 0.4, curl: 0.35, wind: [-0.7, 0.2 * side, 0], flap: side,
    };
  },
};
/** THE LAST TWO STEPS, 54 frames: it sags back over its rear foot, both arms drawn behind it, its jaw falling (its warning, held and shaking
 *  from 10 to 17); one step, its arms still behind; on the second all of it goes after its hands (they are on him at 22); its weight
 *  hangs on what it has caught; it gathers its feet under it. */
export const MU_HIT = 22;
const GO: readonly number[] = [0, 3, 8, 14, 37, 62];
const goes = (f: number): number => { const x = Math.max(0, Math.min(5, f - 17)); const i = Math.min(4, Math.floor(x)); return lerp(GO[i], GO[i + 1], x - i); };
const RUSH: Clip<MuPose> = {
  frames: 54, hit: MU_HIT, carry: (f) => [goes(f), 0],
  pose: (() => {
    const back: Partial<MuPose> = { hip: [-6, 0, -6], hips: [-10, 0, -10], chest: [-17, 0, -12], head: [4, 10, 8], handR: [-20, -15, 32], handL: [-19, 14, 35], elbowR: [-0.4, -1, 0.5], elbowL: [-0.4, 1, 0.5], jaw: 1, curl: 1, wind: [-0.3, 0, -0.3] };
    const b = keyed<MuPose>(MU_STAND, [
      [0, {}], [10, back], [17, { ...back, hip: [-8, 0, -7.5], chest: [-24, 0, -14], handR: [-22, -15, 36], handL: [-21, 14, 39] }],
      [20, { hip: [4, 0, -5], hips: [12, 0, -6], chest: [8, 0, -10], head: [-26, 6, 4], handR: [-19, -17, 39], handL: [-18, 16, 43], wind: [-1.5, 0, 0.3] }, easeIn],
      [21, { hip: [7, 0, -6], hips: [15, 0, 4], chest: [22, 0, 0], head: [-46, 8, 0], handR: [22, -18, 50], handL: [22, 13, 60] }, linear],
      [22, { ...MU_LUNGE }, linear], [25, { hip: [11, 0, -11], chest: [38, 0, 4], handR: [43, -19, 33], handL: [43, 8, 42], wind: [-0.9, 0.1, 0] }, easeOut],
      [32, { hip: [9, 0, -10], hips: [14, 0, 6], chest: [34, 0, 0], handR: [32, -22, 33], handL: [35, 9, 38], curl: 1, wind: [-0.5, 0.1, -0.2] }],
      [44, { hip: [2, 0, -4], hips: [0, 4, 4], chest: [24, -6, -6], head: [-28, 12, 10], handR: [4, -24, 30], handL: [24, 11, 33], elbowR: MU_STAND.elbowR, elbowL: MU_STAND.elbowL, curl: 0.6 }], [54, { ...MU_STAND }],
    ]);
    const R = planted(MU_STAND.footR, [[17, 20, [43, -5, 2.4], 6], [34, 43, [58, -5, 2.4], 3]]);
    const L = planted(MU_STAND.footL, [[20, 22, [79, 5, 2.4], 5], [44, 52, [67, 4, 2.4], 3]]);
    return (f) => {
      const q = b(f);
      const c = goes(f);
      const own = (p: V3): V3 => [p[0] - c, p[1], p[2]];
      const shake = f > 9 && f < 18 ? Math.sin(f * 2.6) * 0.8 : 0;
      return { ...q, handR: add(q.handR, [0, shake, 0]), handL: add(q.handL, [0, shake, shake * 0.5]), footR: own(R(f)), footL: own(L(f)), toeR: f > 20 && f < 34 ? 46 : f > 33 && f < 43 ? 20 : 0, toeL: 0, flap: f * 0.4 };
    };
  })(),
};
/** ON HIM: hung by both hands from what it has caught (his arm, his belt: 17 before it, 38 high), its weight thrown back and down, tearing. */
export const MU_GRIP: V3 = [17, 0, 38];
const jerk = (f: number, n: number): number => { const k = mod(f, n) / n; return k < 0.2 ? smooth(k / 0.2) : 1 - smooth((k - 0.2) / 0.8); };
const HANG: Clip<MuPose> = {
  frames: 28, loop: true,
  pose: (f) => {
    const j = jerk(f, 14);
    const s = f < 14 ? 1 : -1;
    return { ...MU_STAND, hip: [-7 - j * 5, s * j * 2, -9 - j * 2], hips: [10, s * j * 5, s * j * 12], chest: [26 - j * 13, s * j * 7, s * j * 16], head: [-30 + j * 10, s * 9 * j, s * j * 12], handR: [17, -3.4, 37], handL: [17, 3.6, 40], elbowR: [-0.3, -1, -0.4], elbowL: [-0.3, 1, -0.4], footR: [2, -6, 2.4], footL: [6, 5, 2.4], jaw: 0.4 + j * 0.6, curl: 1, wind: [-0.4 - j * 0.6, s * 0.3 * j, 0.2 * j], flap: f * 0.3 };
  },
};
/** AT HIS LEGS: dragged along on its knees, both arms round his shin, its teeth in it. */
const CLING: Clip<MuPose> = {
  frames: 28, loop: true,
  pose: (f) => {
    const j = jerk(f, 14);
    const s = f < 14 ? 1 : -1;
    return { ...MU_STAND, hip: [-7 - j * 4, 0, -17.6], hips: [40, 0, s * j * 9], chest: [20 - j * 9, s * j * 7, s * j * 12], head: [-62 + j * 14, s * j * 15, 0], handR: [15, -4, 13], handL: [16, 4, 17], elbowR: [0, -1, 0.1], elbowL: [0, 1, 0.1], footR: [-27, -6, 3.4], footL: [-22, 6, 3.4], toeR: 76, toeL: 76, kneeR: [0.7, 0, -1], kneeL: [0.7, 0, -1], jaw: 1 - j * 0.8, curl: 1, wind: [-0.4, s * 0.3 * j, 0], flap: f * 0.3 };
  },
};
/** STRUCK, 14 frames: folded round the blow, its arms left behind, its bands thrown forward. */
const HURT: Clip<MuPose> = {
  frames: 14,
  pose: keyed<MuPose>(MU_STAND, [[0, {}], [2, { hip: [-6, 0, -4], hips: [-14, 6, 18], chest: [-20, 9, 24], head: [-32, -10, 20], handR: [18, -22, 44], handL: [22, 18, 48], jaw: 1, wind: [1.2, 0.3, 0.5] }, easeOut], [7, { hip: [-3, 0, -6], chest: [32, -6, -6], head: [-10, 16, 0], handR: [-2, -22, 25], handL: [17, 15, 27], wind: [-0.6, 0, -0.4] }], [14, { ...MU_STAND }]]),
};
/** TORN LOOSE FROM HIM, 34 frames: in two frames both its arms are flung out to its sides and its bands with them, its head thrown back, its feet
 *  off the floor (held so, 2 to 9); it comes down on its heels 46 further back, goes on over them, and hangs forward again. */
const THROWN: Clip<MuPose> = {
  frames: 34, carry: (f) => [-46 * easeOut(clamp01(f / 13)), 0],
  pose: (() => {
    const out: Partial<MuPose> = { hip: [-6, 0, 5], hips: [-20, 0, 6], chest: [-30, 0, 8], head: [-34, 6, 10], handR: [-3, -34, 60], handL: [1, 35, 57], elbowR: [-0.6, -0.3, -1], elbowL: [-0.6, 0.3, -1], footR: [5, -8, 9], footL: [16, 6, 13], toeR: -16, toeL: -24, kneeR: [1, -0.2, 0.2], kneeL: [1, 0.2, 0.2], jaw: 1, curl: 0.1, wind: [1.7, 0.2, 0.9] };
    const b = keyed<MuPose>(MU_STAND, [
      [0, { hip: [-7, 0, -8], chest: [10, 0, 0], head: [-20, 0, 0], handR: [17, -3.4, 37], handL: [17, 3.6, 40], curl: 1 }], [2, out, linear], [9, { ...out, hip: [-7, 0, 3], handR: [-6, -34, 55], handL: [-2, 35, 52], wind: [1.5, 0.2, 0.6] }],
      [13, { hip: [-8, 0, -12], hips: [-12, 0, 0], chest: [-6, 0, 4], head: [-6, 4, 6], handR: [6, -31, 34], handL: [10, 30, 34], footR: [-9, -7, 2.4], footL: [3, 6, 2.4], toeR: 0, toeL: 0, wind: [0.9, 0, 0.7] }, easeIn],
      [21, { hip: [-2, 0, -8], hips: [10, 4, 6], chest: [34, -6, -8], head: [0, 14, 10], handR: [2, -22, 22], handL: [16, 16, 25], wind: [-0.5, 0, -0.6] }], [34, { ...MU_STAND }],
    ]);
    return (f) => ({ ...b(f), flap: f * 0.5 });
  })(),
};
/** TORN OPEN, 48 frames. */
const DIE: Clip<MuPose> = {
  frames: 48,
  pose: (() => {
    const b = keyed<MuPose>(MU_STAND, [[0, { hip: [-4, 0, -2], hips: [-16, 0, 10], chest: [-26, 4, 16], head: [-30, 0, 10], handR: [6, -30, 52], handL: [10, 29, 55], jaw: 1, wind: [-1.2, 0, 0.8] }], [12, { hip: [-3, 0, -12] }]]);
    return (f) => ({ ...b(f), torn: f, dead: f > 3 ? 0.9 : 0 });
  })(),
};
/** IN THE SUN, 48 frames a round: one arm thrown over its face, the other beating at the light, it reels on its heels and smokes. */
const BURN: Clip<MuPose> = {
  frames: 48, loop: true,
  pose: (f) => {
    const a = Math.sin((f / 48) * TAU);
    const b = Math.sin((f / 24) * TAU + 0.6);
    const R = planted([-9, -6, 2.4], [[2, 10, [-13, -8, 2.4], 4], [27, 35, [-9, -6, 2.4], 4]]);
    const L = planted([6, 5, 2.4], [[14, 22, [2, 7, 2.4], 4], [38, 46, [6, 5, 2.4], 4]]);
    return { ...MU_STAND, hip: [-5 + b, a * 2, -6 + b], hips: [-10, a * 7, a * 10], chest: [-14 + b * 5, a * 9, 14 + a * 13], head: [16, -10 + a * 8, -22], handL: [15, -4, 53 + b * 1.4], elbowL: [0.6, 1, 0.5], handR: [4 + b * 9, -30, 45 + a * 9], elbowR: [-0.3, -1, -0.2], footR: R(f), footL: L(f), jaw: 1, curl: 0.3, wind: [-0.7, a * 0.3, 0.3], flap: a, smoke: f * 0.75 };
  },
};
/** PULLED UP BY THE PRIEST, 72 frames: it lies; its bands go tight first (6 to 14); it is drawn up by them backward, limp, its feet off the
 *  floor; hangs and turns; is let down on its feet, and its head comes up last. */
const RAISED: Clip<MuPose> = {
  frames: 72,
  pose: (() => {
    const LIE: Partial<MuPose> = { hip: [0, 0, -21], hips: [84, 0, 0], chest: [4, 0, 8], head: [-8, 0, 60], handR: [20, -21, 2.4], handL: [28, 15, 2.4], footR: [-24, -7, 3], footL: [-23, 7, 3], toeR: 84, toeL: 84, kneeR: [0, -1, 0], kneeL: [0, 1, 0], jaw: 0.2, curl: 0.3, wind: [0, 0, -1], dead: 0.9, bands: 0 };
    const b = keyed<MuPose>({ ...MU_STAND, ...LIE }, [
      [0, LIE], [5, {}], [12, { bands: 1, handR: [13, -19, 10], handL: [18, 14, 9] }, easeIn], [15, { chest: [-6, 0, 0] }],
      [30, { hip: [-3, 0, 2], hips: [22, 0, 0], chest: [10, 0, 0], head: [52, 16, 0], handR: [2, -17, 61], handL: [4, 15, 63], footR: [-8, -4, 10], footL: [-3, 4, 7], toeR: 62, toeL: 54, kneeR: [1, -0.3, 0], kneeL: [1, 0.3, 0], elbowR: [0, -1, 0.1], elbowL: [0, 1, 0.1], wind: [-0.2, 0, -1] }],
      [38, { hips: [6, 0, 14], chest: [4, 6, 16], hip: [-1, 0, 4], footR: [-4, -4, 9], footL: [0, 4, 8] }], [46, { hips: [4, 0, -12], chest: [6, -6, -14], dead: 0.9 }],
      [51, { hip: [0, 0, -6], hips: [0, 0, 0], chest: [22, 0, 0], footR: [-4, -5, 2.4], footL: [5, 4, 2.4], toeR: 0, toeL: 0, handR: [2, -18, 46], handL: [10, 14, 48], bands: 0.75 }, easeIn],
      [58, { ...MU_STAND, head: [40, 14, 0], bands: 0.15 }], [61, { bands: 0, dead: 0 }], [72, { head: MU_STAND.head }],
    ]);
    return (f) => { const q = b(f); return { ...q, bands: f > 60 ? -1 : q.bands, dead: f < 60 ? 0.9 : 0, flap: f * 0.2 }; };
  })(),
};
/** OUT OF THE PAINTED WALL, 84 frames, its floor point the place it ends on, 22 before the wall: the plaster swells and cracks (to 16); an arm
 *  through it; then all of it falls out with the wall's face about it, onto its hands; lies; gets up on its arms, a knee, its feet. */
const OUT: Clip<MuPose> = {
  frames: 84,
  pose: (() => {
    const IN: Partial<MuPose> = { hip: [-33, 0, 0], hips: [0, 0, 0], chest: [4, 0, 0], head: [-6, 0, 0], handR: [-24, -12, 34], handL: [-23, 11, 47], footR: [-34, -5, 2.4], footL: [-31, 4, 2.4], wall: -22, jaw: 1, curl: 0.4 };
    const ALL4: Partial<MuPose> = { hip: [-10, 0, -11], hips: [56, 0, 0], chest: [14, 0, 0], head: [-40, 10, 0], handR: [18, -10, 2.6], handL: [20, 10, 2.6], footR: [-31, -6, 3.4], footL: [-28, 6, 3.4], toeR: 74, toeL: 74, kneeR: [0.6, 0, -1], kneeL: [0.6, 0, -1], elbowR: [-0.5, -1, 0.2], elbowL: [-0.5, 1, 0.2] };
    const b = keyed<MuPose>({ ...MU_STAND, ...IN }, [
      [0, { bulge: 0 }], [6, { bulge: 0.45 }, easeOut], [9, { bulge: 0.4 }], [14, { bulge: 1 }, easeOut], [17, { bulge: 0.95, handL: [-22, 10, 48] }],
      [19, { handL: [-6, 9, 50], bulge: 0.9 }, linear], [25, { handL: [-8, 13, 40], chest: [8, 0, -10] }], [29, { chest: [2, 0, 6], handL: [-10, 12, 46] }],
      [33, { hip: [-23, 0, -2], hips: [16, 0, 0], chest: [30, 0, 0], head: [-20, 0, 0], handR: [4, -12, 40], handL: [6, 12, 42], bulge: 0 }, easeIn],
      [38, { ...ALL4, hip: [-8, 0, -17], hips: [78, 0, 0], chest: [8, 0, 4], head: [-20, 0, 20] }, easeIn], [40, { hip: [-8, 0, -15] }], [42, { hip: [-8, 0, -18], hips: [84, 0, 0], chest: [4, 0, 6] }], [50, {}],
      [59, ALL4], [66, { hip: [-6, 0, -9], hips: [26, 0, 0], chest: [24, 0, -8], handR: [14, -11, 8], handL: [17, 7, 21], footL: [5, 4, 2.4], toeL: 0, kneeL: [1, 0.3, 0] }],
      [76, { ...MU_STAND, wall: -22, head: [16, 15, 0], footR: [-4, -5, 2.4], toeR: 0, bulge: 0 }], [84, { head: MU_STAND.head }],
    ]);
    return (f) => { const q = b(f); return { ...q, wall: f > 46 ? -999 : -22, burst: f >= 18 ? f - 18 : -1, footL: f > 59 && f < 66 ? add(q.footL, [0, 0, Math.sin(((f - 59) / 7) * Math.PI) * 3]) : q.footL, footR: f > 66 && f < 76 ? add(q.footR, [0, 0, Math.sin(((f - 66) / 10) * Math.PI) * 6]) : q.footR, flap: f * 0.2 }; };
  })(),
};
export const MU_CLIPS = { stand: STAND, walk: WALK, limp: LIMP, attack: RUSH, hang: HANG, cling: CLING, thrown: THROWN, hurt: HURT, die: DIE, burn: BURN, raised: RAISED, wall: OUT };
void easeIn;

/** THE HOLES THEY LEAVE in the painted wall, ten of them: five breaches, no two alike, and each of them the other way round (`n` 0 to 9). The dark
 *  behind the plaster; its broken edge pale and thick; cracks run out from it; flaps of the painted face still hanging by a thread. Their
 *  floor point is the mummy's own, 22 before the wall. */
type Blob = readonly [l: number, u: number, rl: number, ru: number, lean?: number];
const BREACHES: readonly { blobs: readonly Blob[]; flaps: readonly (readonly [number, number, number, number])[]; cracks: readonly (readonly [number, number, number, number])[] }[] = [
  // a man's own shape, an arm put through beside it
  { blobs: [[0, 26, 11, 30], [1, 54, 7.5, 9], [13, 47, 5.5, 6]], flaps: [[-7, 58, 8, 12], [9, 42, 6, 8], [-11, 34, 5, 9]], cracks: [[2, 62, 8, 78], [18, 48, 29, 52], [-11, 20, -22, 12]] },
  // low and broad: it came out on its belly
  { blobs: [[-3, 14, 17, 17], [9, 20, 9, 13], [-12, 24, 6, 8]], flaps: [[-4, 33, 11, 10], [12, 33, 6, 11]], cracks: [[-2, 32, -9, 58], [-9, 58, -3, 70], [18, 22, 28, 34]] },
  // a long slant from the foot to over its head
  { blobs: [[-6, 14, 8, 16, 0.2], [0, 36, 8, 18, 0.34], [9, 60, 7, 13, 0.3]], flaps: [[1, 62, 6, 16], [-8, 34, 5, 7], [14, 50, 5, 12]], cracks: [[14, 72, 24, 80], [-13, 22, -24, 30]] },
  // one great piece fallen out, a small hole over it where a hand went first
  { blobs: [[2, 22, 13, 23], [-4, 38, 8, 9], [10, 61, 5, 5.5]], flaps: [[4, 44, 13, 9], [10, 66, 5, 6]], cracks: [[5, 47, 10, 56], [-9, 44, -20, 62], [14, 14, 25, 8]] },
  // broad at the foot and torn to a point
  { blobs: [[0, 10, 15, 12], [-3, 28, 11, 17], [-7, 50, 6, 13], [-10, 66, 2.6, 8]], flaps: [[4, 40, 9, 14], [-13, 46, 4, 9], [10, 20, 5, 8]], cracks: [[-10, 72, -8, 84], [8, 34, 22, 44]] },
];
export function wallHole(yaw: number, n = 0, C: Canvas = MU_CANVAS): Px {
  const px = new Px(C.w, C.h);
  const g = new Fig(yaw);
  const B = BREACHES[mod(n, 5)];
  const way = n >= 5 ? -1 : 1;
  const put = (l: number, u: number, c: string, out = 0): void => { const p = project(g.W([-22 + out, l * way * 1.3, u]), 'front'); dot(px, C.ax + p[0], C.ay + p[1], c, 1); };
  const inside = (l: number, u: number): number => {
    const e = (hash(Math.floor(u / 4), Math.floor(l / 5), 71 + n) - 0.5) * 4.4 + Math.sin(u * 0.45 + l * 0.2 + n) * 1.4;
    let d = -9;
    for (const [a, b, rl, ru, lean = 0] of B.blobs) { const q = l - a - (u - b) * lean; d = Math.max(d, (1 - Math.hypot(q / rl, (u - b) / ru)) * Math.min(rl, ru) + e * 0.6); }
    return d;
  };
  for (const [a, b, c, d] of B.cracks) for (let k = 0; k < 1; k += 0.02) { const w = Math.sin(k * 11 + a) * 1.5; put(a + (c - a) * k + w, b + (d - b) * k, k < 0.7 ? '#3a2a3c' : '#6c5660'); if (k < 0.4) put(a + (c - a) * k + w + 0.9, b + (d - b) * k, '#57444e'); }
  for (let l = -24; l <= 24; l += 0.4) for (let u = 1; u <= 80; u += 0.4) {
    const d = inside(l, u);
    if (d < 0) continue;
    // (the plaster's own thickness is seen on the edge that looks to us: under and beside)
    const lip = inside(l, u - 2.2) < 0.4 ? 3.4 : 2.1;
    put(l, u, d < 0.8 ? (hash(Math.floor(l / 3), Math.floor(u / 4), 6 + n) < 0.5 ? '#f4e6cc' : '#a48c80') : d < lip ? '#c4b09e' : d < lip + 1 ? '#4a3850' : hash(Math.round(l), Math.round(u), 5) < 0.06 ? HOLLOW[4] : HOLLOW[1]);
  }
  // THE PAINTED FACE STILL HANGING: a flap by its upper edge, swung a little out of the wall, its paint on it, dark under it
  B.flaps.forEach(([a, b, w, h], i) => {
    const swing = (hash(i, n, 31) - 0.5) * 0.7;
    const paint = [['#a8502c', '#7e3420'], ['#ead9b4', '#b99c74'], ['#2f56b4', '#1c2f78'], ['#d08a2c', '#8c4e20'], ['#2f7f60', '#1c5044']][Math.floor(hash(i, n, 32) * 5)];
    for (const pass of [0, 1]) for (let v = 0; v <= h * 1.35; v += 0.35) for (let q = -w * 0.65; q <= w * 0.65; q += 0.35) {
      const torn = h * 1.35 * (0.62 + 0.38 * hash(Math.floor((q + 20) / 2.2), i, 33 + n));
      const half = w * 0.65 * (1 - 0.25 * (v / h / 1.35));
      if (v > torn || Math.abs(q) > half) continue;
      const l = a + q + v * swing;
      if (!pass) { put(l + 0.8, b - v - 1.8, HOLLOW[0]); continue; }
      const edge = v > torn - 1.1 || Math.abs(q) > half - 0.7;
      put(l, b - v, edge ? '#d8c4a4' : v % 5 < 1.1 ? paint[1] : (Math.floor((q + 20) / 3) + i) % 4 === 0 ? '#ead9b4' : paint[0], 1.5 + v * 0.22);
    }
  });
  return px;
}
