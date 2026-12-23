// WHO LIVES IN THE LOGGING CAMP. The loggers: men with axes, their faces in cloths against the dust, leather aprons, sawdust on all of them;
// the big ones with log hooks on long poles; their dogs. The forest: hornets out of the felled trees, spirits wound of creepers, and THE
// FELLED ONE, a tree they cut that came back up on what is left of its branches, crown down, its sawn face turned to you, its own stump
// dragged behind it by the strip that never tore. Pictures only (tools/jungle_look.ts).
import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';
import { BARKG, IRON, LEAF, OLD, RAW, barky } from './jungle_camp';
import type { Thing } from './jungle_camp';
import { D, Fig, TAU, dot3, hash, jointsOf, lerp, lerp3, mod, seg, shadeOf, vnoise } from './jungle_kit';
import type { Canvas, Frame, ManPose } from './jungle_kit';

export const LINEN: Ramp = ['#2c2440', '#5a4a5c', '#94806e', '#ccb48c', '#f4e2b4'];
export const OCHRE: Ramp = ['#2c1a2a', '#5e3a30', '#96643a', '#c89450', '#eec882'];
export const SLATE: Ramp = ['#161632', '#2a2c50', '#464a70', '#6e7090', '#a4a2b4'];
const WRAP: Ramp = ['#1c1a30', '#3a3040', '#6a5248', '#a07c5c', '#d2ae80'];
export const APRON: Ramp = ['#1a0e1c', '#3a1e26', '#64382e', '#92583a', '#c48a54'];
const DUSTR: Ramp = ['#6e4030', '#a8682e', '#d8963e', '#f5c266', '#ffe6a8'];
export const HAIRS: readonly Ramp[] = [['#140e1e', '#2a1c26', '#4a322e', '#6e4c3a', '#987050'], ['#1e1a30', '#3c364a', '#686068', '#989090', '#c8c0b8'], ['#2c1420', '#5a2c22', '#924c28', '#c47c3c', '#eab468']];
export const SKINS: readonly Ramp[] = [['#5c363e', '#8c5a4e', '#b88066', '#d8a480', '#f0c8a4'], ['#6c4048', '#a26a5c', '#cc9478', '#e8b896', '#fcdcbc'], ['#3c2430', '#643e3c', '#8c5c48', '#b07e60', '#d4a680']];
const BURN: Ramp = ['#ff4f8a', '#ff4f8a', '#ff7aa0', '#ffb070', '#fff0a0'];
/** SAWDUST lying on whatever looks up. */
export const dusty = (ramp: Ramp, much: number, seed: number, own?: (h: Hit) => string | null) => (h: Hit): string | null => {
  const n = vnoise(h.p, 4.2, seed) * 0.65 + vnoise(h.p, 1.6, seed + 1) * 0.35;
  if (h.n[2] * 0.6 + n * 0.8 > 1.28 - 0.3 * much) return shadeOf(DUSTR, h.tone);
  const c = own ? own(h) : null;
  return c ?? (n < 0.26 ? shadeOf(ramp, h.tone - 1) : null);
};

const FRAME: Frame = { hipU: 28, hipOut: 3.9, thigh: 14.4, shin: 13.8, waist: [0, 0, 31], shoulder: [0, 8.2, 44.5], neck: [0.6, 0, 47], armUp: 12, armFore: 12.4 };
export interface Look extends Partial<ManPose> {
  arm: V3;
  both?: number;
  tool: 'axe' | 'hook' | 'none';
  back?: number;
  shaft?: number;
  seed?: number;
  /** How broad, and how large all of him. */
  girth?: number;
  k?: number;
  look?: number;
  fall?: readonly [number, number];
}
export const MAN: Canvas = { w: 340, h: 300, ax: 170, ay: 220 };
export function woodsman(yaw: number, L: Look): Thing {
  const seed = L.seed ?? 1, k = L.k ?? 1, G = L.girth ?? [1, 1.12, 0.95][seed % 3];
  const g = new Fig(yaw, undefined, k);
  const way = norm(L.arm), handR = L.handR ?? ([8, -8, 34] as V3);
  if (L.fall) g.whole = seg([0, 0, 0], L.fall[0], L.fall[1], 0, [0, 0, 5]);
  const P: ManPose = { hip: [0, 0, -2], hips: [6, 0, 0], chest: [12, 0, 0], head: [-6, 0, 0], footR: [-9, -5, 2.6], footL: [10, 5, 2.6], elbowR: [-0.6, -0.8, -0.3], elbowL: [-0.2, 0.9, -0.6], ...L, handR, handL: L.both ? add(handR, mul(way, L.both)) : L.handL ?? [4, 12, 32] };
  if (L.look !== undefined) P.head = [P.head[0], P.head[1], Math.max(-70, Math.min(70, L.look - (yaw + P.hips[2] + P.chest[2])))];
  const J = jointsOf(FRAME, P);
  const cloth = [LINEN, OCHRE, SLATE, LINEN, OCHRE][seed % 5], trou = seed % 2 ? SLATE : OLD;
  const shirt = g.sc.mat({ ramp: cloth, paint: dusty(cloth, 0.75, seed, (h) => (h.prim.tag === 'sleeve' && vnoise(h.p, 3, seed + 5) < 0.3 ? shadeOf(cloth, h.tone - 1) : null)) });
  const pants = g.sc.mat({ ramp: trou, paint: dusty(trou, 0.4, seed + 1) });
  const hide = g.sc.mat({ ramp: APRON, paint: dusty(APRON, 0.55, seed + 2, (h) => { const q = g.own(h); return vnoise([q[0], q[1], q[2] * 0.3], 2.2, seed) < 0.24 ? shadeOf(APRON, h.tone + 1) : null; }) });
  const skin = g.sc.mat({ ramp: SKINS[seed % 3], meld: true });
  const hair = g.sc.mat({ ramp: HAIRS[(seed >> 1) % 3], paint: dusty(HAIRS[(seed >> 1) % 3], 0.7, seed + 3) });
  const wrapR = seed % 2 ? WRAP : SLATE;
  const wrap = g.sc.mat({ ramp: wrapR, paint: dusty(wrapR, 0.35, seed + 4, (h) => { const q = J.head.back(g.own(h)); return mod(q[2] + q[1] * 0.35, 2.6) < 0.6 ? shadeOf(wrapR, h.tone - 1) : null; }) });
  const wood = g.sc.mat({ ramp: ['#3a2020', '#6e4028', '#a46a38', '#d49c58', '#f6d08c'], crease: 0 });
  const iron = g.sc.mat({ ramp: IRON, crease: 0 }), edge = g.sc.mat({ ramp: ['#7c80a4', '#a8aac8', '#d2d0e4', '#f0ecf4', '#fffaf0'], crease: 0 });
  const eye = g.sc.mat({ ramp: BURN, crease: 0, paint: () => BURN[3] });
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s], a = out * D, t = toe * D, fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    g.cone(pants, 'leg' + s, hip, knee, 4.7 * G, 3.9 * G, 1.4); g.cone(pants, 'leg' + s, knee, lerp3(knee, ankle, 0.5), 3.9 * G, 3.6, 1.2);
    g.cone(hide, 'boot' + s, lerp3(knee, ankle, 0.42), ankle, 3.7, 2.8, 0.8); g.cone(hide, 'boot' + s, add(ankle, mul(fx, -1.4)), add(ankle, add(mul(fx, 6.6), [0, 0, -0.4])), 2.5, 2.0, 0.8);
  }
  g.ell(pants, 'hip', [0, 0, 28.5], [5.6 * G, 6.8 * G, 5], 1.6, undefined, J.hips);
  g.cone(shirt, 'body', [0, 0, 31], [0, 0, 37], 5.6 * G, 6.3 * G, 1.8, undefined, J.waist);
  g.ell(shirt, 'body', [0, 0, 40.5], [6.2 * G, 8.6 * G, 6.6], 2, undefined, J.chest);
  for (const s of [1, -1]) g.ell(shirt, 'body', [0, s * 7.6 * G, 44], [4.4, 4.2 * G, 4], 1.6, undefined, J.chest);
  // THE APRON: a bib on his chest, its skirt to the knees, tied behind
  for (const [a, b, w0, w1, s] of [[43.5, 38, 4.2, 5.2, J.chest], [38, 32, 5.2, 6.4, J.waist]] as const) { const f = 6.7 * G; const p = (y: number, u: number): V3 => s.to([f - Math.abs(y) * 0.12, y * G, u]); g.tri(hide, 'apron', p(-w0, a), p(w0, a), p(w1, b), 0.7, 0.3); g.tri(hide, 'apron', p(-w0, a), p(w1, b), p(-w1, b), 0.7, 0.3); }
  const kn = [J.leg.R.knee, J.leg.L.knee], top = [-6.4, -2.2, 2.2, 6.4].map((y) => J.hips.to([6.6 * G - Math.abs(y) * 0.25, y * G, 32]));
  const front = Math.max(kn[0][0], kn[1][0]);
  const hem = [-8, -2.8, 2.8, 8].map((y, i): V3 => { const n = i < 2 ? kn[0] : kn[1]; return [Math.max(n[0] + 5, lerp(front, 6, 0.35)) + (i % 3 ? 0.6 : -1), lerp(n[1], y, 0.6), Math.min(kn[0][2], kn[1][2]) - 5 + hash(seed, i, 4) * 3]; });
  for (let i = 0; i < 3; i++) { g.tri(hide, 'apron', top[i], top[i + 1], hem[i + 1], 0.7, 0.3); g.tri(hide, 'apron', top[i], hem[i + 1], hem[i], 0.7, 0.3); }
  g.ell(hide, 'belt', [0, 0, 32], [6.3 * G, 7.2 * G, 1.3], 0.2, undefined, J.hips);
  for (const s of ['R', 'L'] as const) {
    const { top: t, elbow, fist } = J.arm[s], wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(shirt, 'arm' + s, t, elbow, 4.1 * G, 3.6 * G, 1.4, 'sleeve'); g.ell(shirt, 'arm' + s, lerp3(elbow, wrist, 0.18), [3.9 * G, 3.9 * G, 3.6 * G], 0.6, 'sleeve');
    g.cone(skin, 'fore' + s, elbow, wrist, 3.0 * G, 2.2 * G, 1);
    g.hand(skin, 'hand' + s, wrist, fist, s === 'R' || L.both ? way : [0, 0.4, 1], 1, 1);
  }
  // THE HEAD: brow and burning eyes over a cloth wound across his mouth and nose, its ends behind him
  const H = J.head;
  g.cone(skin, 'face', [0, 0, 45.5], [1, 0, 51], 3.4, 3.4, 1, undefined, H);
  g.ell(skin, 'face', [1.0, 0, 55], [5.7, 5.4, 6], 1, undefined, H);
  g.ell(wrap, 'wrap', [1.7, 0, 51.8], [6.1, 6.0, 4.1], 0.5, undefined, H); g.ell(wrap, 'wrap', [6.4, 0, 52.9], [1.7, 1.7, 2], 1, undefined, H); g.ell(wrap, 'wrap', [-0.6, 0, 47.6], [5.6, 6.4, 2.6], 0.8, undefined, H);
  g.strip(wrap, 'wrapt', [[-5, 1, 51], [-8.6, 2.4, 50.4], [-12, 3, 47.6], [-14.4, 3, 43.6]].map((q) => H.to(q as unknown as V3)), [2.6, 2.8, 3.2, 3.2], norm([0.3, 1, 0.5]), 0.5, 3.4);
  for (const s of [1, -1]) { g.ell(eye, 'eye' + s, [6.2, s * 2.4, 56.2], [0.8, 1.2, 0.75], 0.05, undefined, H); g.ell(hair, 'brow' + s, [6.0, s * 2.6, 58], [1.0, 1.9, 0.8], 0.1, undefined, H); }
  if (seed % 3 === 0) { // a wide hat of plaited straw, its brim gone at one side
    const straw = g.sc.mat({ ramp: OCHRE, paint: dusty(OCHRE, 0.5, seed, (h) => { const q = H.back(g.own(h)); return mod(Math.hypot(q[0], q[1]) * 0.9 + q[2], 1.7) < 0.5 ? shadeOf(OCHRE, h.tone - 1) : null; }) });
    g.ell(straw, 'hat', [-0.4, 0, 60.4], [5.6, 5.6, 4.6], 0.6, undefined, H); g.ell(straw, 'hat', [-0.8, 0.8, 59.6], [10.4, 9.8, 1.1], 0.8, undefined, H);
  } else if (seed % 3 === 1) { g.ell(hair, 'hair', [-1.4, 0, 58], [5.8, 6.0, 5.2], 0.8, undefined, H); g.rod(hair, 'tail', [[-5.6, 0, 57], [-9.4, 0.8, 56], [-12, 1, 51.4]].map((q) => H.to(q as unknown as V3)), [2.4, 2.3, 0.6], 1); } else { g.ell(wrap, 'cap', [-0.8, 0, 59.4], [6.3, 6.3, 4.6], 0.6, undefined, H); g.ell(wrap, 'cap', [-3, -1, 62.4], [4.8, 4.6, 2.6], 1.4, undefined, H); }
  // WHAT HE HOLDS
  const Rf = J.arm.R.fist, w = L.both ? norm(sub(J.arm.L.fist, Rf)) : way, a = add(Rf, mul(w, -(L.back ?? 6))), b = add(Rf, mul(w, L.shaft ?? 30)), side = norm(cross(w, [0, 0, 1]), [0, 1, 0]);
  if (L.tool === 'axe') {
    g.cone(wood, 'haft', a, b, 1.05, 0.95, 0.1);
    // (its bit the way it falls)
    const e = norm(sub([0.5, 0, -1], mul(w, dot3([0.5, 0, -1], w)))), c = add(b, mul(w, -2));
    g.boxOn(iron, 'head', add(c, mul(e, 1.2)), mul(e, 3.4), mul(w, 2.2), mul(side, 1.3), 0.5);
    g.tri(iron, 'head', add(c, add(mul(e, 3), mul(w, 2.2))), add(c, add(mul(e, 3), mul(w, -2.2))), add(c, add(mul(e, 9.2), mul(w, 5.4))), 0.8, 0.3); g.tri(iron, 'head', add(c, add(mul(e, 3), mul(w, -2.2))), add(c, add(mul(e, 9.2), mul(w, 5.4))), add(c, add(mul(e, 9.2), mul(w, -5.8))), 0.8, 0.3);
    g.cone(edge, 'edge', add(c, add(mul(e, 9.4), mul(w, 5.6))), add(c, add(mul(e, 9.4), mul(w, -6))), 0.95, 0.95, 0.1);
  } else if (L.tool === 'hook') {
    g.cone(wood, 'haft', a, b, 1.25, 1.05, 0.1);
    const e = norm(sub([0.2, 0, -1], mul(w, dot3([0.2, 0, -1], w))));
    g.cone(iron, 'spike', add(b, mul(w, -4)), b, 1.6, 1.5, 0.2); g.cone(edge, 'spike2', b, add(b, mul(w, 11)), 1.4, 0.2, 0.2);
    const q = (x: number, y: number): V3 => add(b, add(mul(w, x), mul(e, y)));
    g.rod(iron, 'hook', [q(-9, 0), q(-7, 6), q(-1, 11), q(6, 11), q(9.5, 6.5)], [1.4, 1.5, 1.4, 1.2, 0.2], 0.5);
  }
  return { d: draw(g.sc, 'front', MAN.ax, MAN.ay, MAN, undefined, ENEMY_RIM), C: MAN, g };
}
/** (their blows and their work) */
export const MEN: Readonly<Record<string, Look>> = {
  high: { tool: 'axe', handR: [-3, -7, 60], arm: [-0.72, 0.1, 0.55], both: -9, chest: [-10, 0, 12], hips: [-4, 0, 8], head: [10, 0, -10], back: 13, shaft: 22, footR: [-12, -6, 2.6], footL: [10, 6, 2.6] },
  chop: { tool: 'axe', handR: [20, -2, 33], arm: [0.9, 0.12, -0.12], both: -8, chest: [34, 0, 14], hips: [16, 0, 6], hip: [5, 0, -5], head: [-22, 0, 0], back: 12, shaft: 22, footR: [-14, -5, 2.6], footL: [15, 5, 2.6], toeR: 34 },
  run: { tool: 'axe', handR: [11, -11, 30], arm: [0.45, 0.62, 0.62], both: 14, chest: [22, 0, -8], hips: [12, 0, 10], head: [-14, 0, 0], shaft: 28, footR: [15, -4, 5], footL: [-15, 4, 7], toeL: 42 },
  side: { tool: 'axe', handR: [2, -17, 36], arm: [-0.75, -0.5, 0.42], both: -8, chest: [6, 0, -46], hips: [6, 0, -22], head: [0, 0, 50], back: 12, shaft: 22, footR: [-10, -8, 2.6], footL: [11, 6, 2.6] },
  hook: { tool: 'hook', handR: [-4, -11, 34], arm: [0.97, 0.18, 0.02], both: 21, chest: [18, 0, -22], hips: [10, 0, -10], head: [-10, 0, 26], back: 30, shaft: 62, footR: [-15, -6, 2.6], footL: [13, 6, 2.6], toeR: 24, k: 1.24, girth: 1.28 },
  hookhigh: { tool: 'hook', handR: [0, -12, 48], arm: [0.86, 0.2, 0.36], both: 19, chest: [-4, 0, -26], hips: [0, 0, -12], head: [4, 0, 30], back: 28, shaft: 62, footR: [-14, -7, 2.6], footL: [11, 7, 2.6], k: 1.24, girth: 1.28 },
  hurt: { tool: 'axe', handR: [9, -16, 44], arm: [0.5, -0.6, 0.6], handL: [6, 17, 46], chest: [-26, 0, 10], hips: [-14, 0, 0], head: [18, 0, 0], hip: [-5, 0, -5], shaft: 28, footR: [-7, -6, 2.6], footL: [14, 6, 4], toeL: -26 },
};

/** A GUARD DOG in full stretch: deep chest, haunches, hocks, paws; a collar of iron spikes; `gait` 0 gathered to 1 flung out. */
export function dog(yaw: number, gait: number, seed: number): Thing {
  const g = new Fig(yaw, undefined, 1.12);
  const coat: Ramp = seed % 2 ? ['#160f20', '#30212c', '#573a34', '#855a3e', '#b98a58'] : ['#12101f', '#262338', '#45404e', '#6e666c', '#a09690'];
  const pale: Ramp = ['#3a2830', '#6c4c42', '#a07a58', '#ccaa7c', '#f0d8a8'];
  const m = g.sc.mat({ ramp: coat, paint: dusty(coat, 0.5, seed, (h) => { const q = g.own(h); return q[2] < 10 + vnoise(h.p, 4, seed) * 6 && h.prim.tag === 'leg' ? shadeOf(pale, h.tone) : null; }) });
  const iron = g.sc.mat({ ramp: IRON, crease: 0 }), eye = g.sc.mat({ ramp: BURN, paint: () => BURN[3] }), tooth = g.sc.mat({ ramp: ['#a89888', '#d8ccb8', '#f4ead4', '#fff8e8', '#fffdf6'] }), maw = g.sc.mat({ ramp: ['#2a0c1a', '#4a1424', '#7a2434', '#a83c44', '#d06058'] });
  const j = lerp(-1, 1, gait);
  g.ell(m, 'body', [8, 0, 25], [9.5, 6.6, 8.6], 3); g.ell(m, 'body', [-4, 0, 26], [11, 5.2, 6], 4); g.ell(m, 'body', [-14, 0, 26.5], [7.6, 5.8, 7], 3);
  g.cone(m, 'body', [13, 0, 29], [20, 0, 34], 6, 4.8, 3);
  g.rod(m, 'tail', [[-20, 0, 29], [-28, 1, 32], [-35, 2, 37]], [2.2, 1.6, 0.6], 1);
  for (const s of [1, -1]) {
    const f = s > 0 ? 1 : 0.72, w = 4.6 * s;
    const el: V3 = [9 + 3 * j * f, w, 18.5], wr: V3 = [12 + 13 * j * f, w, 10 + 3 * f * Math.max(0, j)], pa: V3 = [15 + 17 * j * f, w, 2.4 + 5 * Math.max(0, j) * f];
    g.cone(m, 'fl' + s, [9, w, 26], el, 4.6, 3.2, 1.6, 'leg'); g.cone(m, 'fl' + s, el, wr, 3.0, 2.2, 1, 'leg'); g.cone(m, 'fl' + s, wr, pa, 2.1, 1.9, 0.8, 'leg'); g.ell(m, 'fl' + s, add(pa, [1.6, 0, -0.4]), [3.2, 2.3, 1.7], 0.6, 'leg');
    const kn: V3 = [-9 - 3 * j * f, w, 17], ho: V3 = [-19 - 9 * j * f, w, 11 + 2 * j], hp: V3 = [-18 - 17 * j * f, w, 2.2 + 3 * Math.max(0, j) * (1 - f) * 3];
    g.cone(m, 'hl' + s, [-14, w * 0.9, 26], kn, 6, 3.8, 2, 'leg'); g.cone(m, 'hl' + s, kn, ho, 3.6, 2, 1, 'leg'); g.cone(m, 'hl' + s, ho, hp, 1.9, 1.8, 0.8, 'leg'); g.ell(m, 'hl' + s, add(hp, [1.4, 0, -0.3]), [3.2, 2.3, 1.7], 0.6, 'leg');
  }
  g.ell(m, 'head', [23, 0, 37], [6, 5.4, 5.2], 1.6); g.cone(m, 'head', [26, 0, 37], [33, 0, 35.6], 3.6, 2.7, 1); g.ell(maw, 'maw', [29.5, 0, 32.8], [4, 2.2, 1.8], 0.1); g.cone(m, 'jaw', [25, 0, 32.6], [31.6, 0, 30], 2.4, 1.7, 0.4);
  for (const s of [1, -1]) { g.cone(tooth, 'fang', [31.5, s * 1.7, 33.6], [32, s * 1.7, 31], 0.7, 0.15, 0.1); g.cone(tooth, 'fang', [31, s * 1.4, 31], [31.4, s * 1.5, 33.4], 0.7, 0.15, 0.1); g.ell(eye, 'eye', [27, s * 3, 39.2], [0.9, 0.8, 0.8], 0.05); g.tri(m, 'ear' + s, [21, s * 4, 41], [18, s * 4.6, 38], [14, s * 7, 42], 0.9, 0.4); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, c: V3 = [17, 0, 31.4], q: V3 = [-0.4 * Math.cos(a), Math.sin(a), 0.9 * Math.cos(a)]; g.ell(iron, 'coll', add(c, mul(q, 5.8)), [1.5, 1.5, 1.5], 0.5); if (i % 2 === 0) g.cone(iron, 'spk', add(c, mul(q, 6.6)), add(c, mul(q, 10)), 1, 0.2, 0.1); }
  const C = { w: 200, h: 150, ax: 100, ay: 100 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM), C, g };
}
/** A HORNET as long as a man's arm, hung in the air (stand it high with `lift`). */
export function hornet(yaw: number, beat: number, k = 1): Thing {
  const g = new Fig(yaw, undefined, k);
  g.floor = false;
  const A: Ramp = ['#4a1c1c', '#944018', '#dc8420', '#ffc23c', '#fff0a0'], B: Ramp = ['#0e0a1c', '#1c1428', '#352434', '#5c4048', '#927068'];
  const am = g.sc.mat({ ramp: A, paint: (h) => { const q = g.own(h); return h.prim.tag === 'ab' && mod(q[0] * 0.8 + q[2] * 0.6 + 40, 4.4) < 2 ? shadeOf(B, h.tone) : null; } }), bm = g.sc.mat({ ramp: B }), eye = g.sc.mat({ ramp: BURN, paint: (h) => (h.tone > 2 ? BURN[3] : BURN[1]) });
  const wing = g.sc.mat({ ramp: ['#54507c', '#8a84ac', '#bcb4cc', '#e8dcd8', '#fff6e4'], paint: (h) => (vnoise(h.p, 1.7 * k, 3) < 0.4 ? '#7a749c' : null) });
  g.ell(bm, 'th', [0, 0, 0], [4.6, 4, 4], 1); g.ell(am, 'hd', [6.4, 0, 0.6], [3.2, 3.6, 3.2], 0.4); for (const s of [1, -1]) { g.ell(eye, 'e' + s, [8, s * 2.3, 1.6], [1.6, 1.2, 1.6], 0.1); g.rod(bm, 'an' + s, [[9, s, 3], [12, s * 2.4, 6], [15, s * 3.4, 5]], [0.6, 0.5, 0.4], 0.2); g.cone(bm, 'md' + s, [9, s * 1.2, -1.4], [11.4, s * 0.4, -2.8], 0.9, 0.3, 0.2); }
  g.rod(am, 'ab', [[-5, 0, -0.6], [-9, 0, -2.6], [-13, 0, -6.6], [-15, 0, -11]], [2.2, 4.4, 3.9, 1.4], 1.6, 'ab'); g.cone(bm, 'st', [-15, 0, -11], [-14.4, 0, -16.4], 0.8, 0.15, 0.2);
  for (const s of [1, -1]) { const u = lerp(-3, 12, beat); g.tri(wing, 'w' + s, [1, s * 2, 3.6], [2, s * 15, 4 + u], [-6, s * 13.5, 4 + u * 0.9], 0.35, 0.2); g.tri(wing, 'w' + s, [1, s * 2, 3.6], [-6, s * 13.5, 4 + u * 0.9], [-5, s * 5, 3.6], 0.35, 0.2); g.tri(wing, 'v' + s, [-1, s * 2, 3], [-7, s * 9.6, 3 + u * 0.5], [-10, s * 6.6, 3 + u * 0.4], 0.35, 0.2); for (let i = 0; i < 3; i++) g.rod(bm, 'l' + s + i, [[2 - i * 2.4, s * 2, -3], [2 - i * 3.6, s * 5, -5], [0 - i * 4.4, s * 5, -10]], [0.7, 0.55, 0.35], 0.2); }
  const C = { w: 110, h: 100, ax: 55, ay: 55 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM), C, g };
}

const GREEN: Ramp = [LEAF[1], LEAF[2], LEAF[4], LEAF[5], LEAF[6]].map((c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')) as unknown as Ramp;
const YOUNG: Ramp = ['#1a3a30', '#39662c', '#7a9e30', '#bccc48', '#f4ec90'];
/** Leaves grown out of a place, each a bent blade. */
function tuft(g: Fig, m: number, at: V3, out: V3, n: number, l: number, seed: number, spread = 1.1): void {
  for (let i = 0; i < n; i++) {
    const r: V3 = [hash(seed, i, 1) - 0.5, hash(seed, i, 2) - 0.5, hash(seed, i, 3) - 0.5], d = norm(add(out, mul(r, 2 * spread))), q = l * (0.65 + 0.6 * hash(seed, i, 4)), s = norm(cross(d, [r[1], 1, 0.3 + r[0]])), w = q * 0.27;
    const mid = add(at, mul(d, q * 0.5)), tip = add(add(at, mul(d, q)), [0, 0, -q * 0.28]);
    g.tri(m, 'lf' + (i % 5), at, add(mid, mul(s, w)), tip, 0.45, 0.2); g.tri(m, 'lf' + (i % 5), at, add(mid, mul(s, -w)), tip, 0.45, 0.2);
  }
}
/** A VINE SPIRIT: a body wound out of creepers, no face: a mane of leaves with a hollow in it, and in the hollow something that looks out. `reachy`: its long arms flung forward. */
export function vine(yaw: number, reachy: number, seed: number, k = 1.1): Thing {
  const g = new Fig(yaw, undefined, k);
  const v = g.sc.mat({ ramp: GREEN, paint: (h) => { const n = vnoise(h.p, 2.4, seed); return n < 0.33 ? shadeOf(GREEN, h.tone - 1) : n > 0.74 ? shadeOf(BARKG, h.tone + 1) : null; } }), w = g.sc.mat({ ramp: OLD, paint: barky(0.5, 0.35, seed) }), lf = g.sc.mat({ ramp: GREEN, crease: 0.15 }), yl = g.sc.mat({ ramp: YOUNG, crease: 0.1 });
  const dark = g.sc.mat({ ramp: ['#050814', '#050814', '#0a1020', '#0e1828', '#142030'], crease: 0 }), eye = g.sc.mat({ ramp: BURN, crease: 0, paint: () => BURN[3] });
  // the spine it is wound about: up from the ground, bowed forward
  const lean = 10 + reachy * 10, spine = (t: number): V3 => [Math.sin(t * 1.5) * lean * t, Math.sin(t * 5 + seed) * 2.2, 14 + t * 42];
  const rad = (t: number): number => 4.6 + 5.6 * Math.sin(Math.PI * clampk(t * 0.8 + 0.22)) ;
  for (let c = 0; c < 7; c++) { const pts: V3[] = [], rr: number[] = []; for (let i = 0; i <= 13; i++) { const t = i / 13, a = (c / 7) * TAU + t * (c % 2 ? 4.4 : -3.8), p = spine(t), q = rad(t) * (0.72 + 0.28 * Math.sin(c * 2 + t * 6)); pts.push([p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, p[2]]); rr.push(2.3 - t * 0.6 + (c % 3) * 0.35); } g.rod(c % 3 === 2 ? w : v, 'c' + c, pts, rr, 0.8); }
  // legs of root, three, planted
  for (let i = 0; i < 3; i++) { const a = [0.5, -0.9, 3.0][i] + (hash(seed, i, 5) - 0.5) * 0.5, x = Math.cos(a), y = Math.sin(a); for (const o of [-1.8, 1.8]) g.rod(o > 0 ? v : w, 'g' + i + o, [[x * 3, y * 3 + o, 18], [x * 9, y * 8 + o, 13], [x * 14, y * 12 + o * 0.6, 4], [x * 22, y * 17 + o * 2, 0.6]], [3.2, 2.8, 2.2, 0.6], 1); }
  // arms: ropes of creeper, two wound each, thorned, their ends lashing
  for (const s of [1, -1]) { const sh = add(spine(0.82), [2, s * 9, 0]), r = s > 0 ? reachy : reachy * 0.55; const end: V3 = add(sh, [16 + 30 * r, s * (13 - 8 * r), 6 - 10 * (1 - r)]); for (const o of [0, 1]) { const pts: V3[] = [], rr: number[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * 9 + o * Math.PI, p = add(lerp3(sh, end, t), [0, s * Math.sin(t * 3.1) * 7, Math.sin(t * Math.PI) * (12 - 18 * t)]), q = 2 * (1 - t * 0.7); pts.push(add(p, [0, Math.cos(a) * q, Math.sin(a) * q])); rr.push(2.5 - t * 2); } g.rod(o ? w : v, 'a' + s + o, pts, rr, 0.7); for (let i = 2; i < 11; i += 3) g.cone(w, 'th', pts[i], add(pts[i], [1.5, s * 2, 3.4]), 0.9, 0.1, 0.2); tuft(g, o ? yl : lf, pts[7], [0, s * 0.4, 0.8], 3, 8, seed + s * 3 + o); } }
  // THE HEAD: a mane of leaves bent over a black hollow
  const h = add(spine(1), [5, 0, 4]);
  g.ell(dark, 'hol', add(h, [4, 0, 0]), [6, 6.4, 7.4], 0.4);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, c = Math.cos(a), s = Math.sin(a); tuft(g, i % 4 === 0 ? yl : lf, add(h, [2.5, c * 6.6, s * 7.6]), [-0.55, c, s * 0.9 + 0.25], 3, 14 + (s > 0 ? 5 : 0), seed * 5 + i, 0.55); }
  tuft(g, lf, add(h, [-3, 0, 2]), [-1, 0, 0.5], 8, 17, seed + 60, 0.9);
  // (three glints, unlike in size, none beside its fellow: nothing like a face)
  for (const [y, z, r] of [[-2.6, 1.6, 1.5], [2.0, 3.2, 1.0], [0.9, -2.6, 0.8]] as const) g.ell(eye, 'gl' + y, add(h, [9.4, y, z]), [0.9, r, r * 0.75], 0.05);
  for (let i = 0; i < 6; i++) tuft(g, i % 2 ? lf : yl, add(spine(0.15 + i * 0.13), [Math.cos(i * 2.4) * 9, Math.sin(i * 2.4) * 9, 0]), [Math.cos(i * 2.4), Math.sin(i * 2.4), -0.2], 4, 10, seed + 80 + i);
  const C = { w: 300, h: 260, ax: 150, ay: 180 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM), C, g };
}
const clampk = (v: number): number => Math.max(0, Math.min(1, v));

/** THE FELLED ONE. Its trunk goes up and forward from the broken crown it walks on; at its upper end the sawn face, pale, as wide as a table; behind it, by a strip of bark, its own stump, roots up. */
export function felled(yaw: number, seed = 3, k = 1): Thing {
  const g = new Fig(yaw, undefined, k);
  const bark = g.sc.mat({ ramp: ['#141226', '#2c2434', '#544038', '#846244', '#bc945a'], paint: barky(1, 0.34, seed) }), lf = g.sc.mat({ ramp: GREEN, crease: 0.15 }), dead = g.sc.mat({ ramp: ['#2a1a22', '#5a3426', '#94602c', '#c89440', '#ecc86c'], crease: 0.15 }), yl = g.sc.mat({ ramp: YOUNG, crease: 0.1 }), raw = g.sc.mat({ ramp: RAW }), fib = g.sc.mat({ ramp: ['#4a2824', '#8a5230', '#c08444', '#e8b86c', '#ffe4a8'], crease: 0.2 });
  const base: V3 = [-26, 0, 44], face: V3 = [44, 0, 88], ax = norm(sub(face, base)), Rr = 31, side: V3 = [0, 1, 0], up = norm(cross(ax, side)), U = up[2] < 0 ? mul(up, -1) : up;
  const glow = g.sc.mat({ ramp: BURN, crease: 0, paint: (h) => (vnoise(h.p, 3, 5) > 0.55 ? BURN[3] : BURN[1]) }), deep = g.sc.mat({ ramp: ['#1a0a18', '#1a0a18', '#2e101e', '#4a1822', '#5a2024'], crease: 0 });
  g.log(bark, 'trunk', base, face, Rr * 0.86, Rr, 3);
  // (two broken stubs on its back; a branch still in leaf)
  for (const [t, y, l] of [[0.35, 0.5, 20], [0.62, -0.7, 15]] as const) { const p = add(add(lerp3(base, face, t), mul(U, Rr * 0.7)), mul(side, y * Rr * 0.6)); g.log(bark, 'stub' + t, p, add(p, add(mul(U, l), mul(ax, -l * 0.6))), 6, 5, 2); }
  const bq = add(lerp3(base, face, 0.45), mul(U, Rr * 0.8)); g.rod(bark, 'br', [bq, add(bq, [-14, 4, 18]), add(bq, [-32, 9, 26])], [5, 3.6, 1.4], 2); for (let i = 0; i < 5; i++) tuft(g, i % 2 ? lf : dead, add(bq, [-14 - i * 5, 4 + i, 18 + i * 2]), [-0.3, i % 2 ? 0.7 : -0.7, 0.6], 4, 15, seed + i);
  // THE SAWN FACE: a split across it, jagged, wide where it is deepest, and the heat of it inside
  const on = (a: number, b: number, o = 0): V3 => add(add(face, mul(ax, o)), add(mul(side, a), mul(U, b)));
  const crack: readonly (readonly [number, number, number])[] = [[-29, 15, 0.8], [-22, 8, 2.4], [-13, 10, 2.8], [-6, 1, 3.4], [3, 3, 3.0], [9, -8, 3.2], [18, -7, 2.0], [26, -17, 0.8]];
  for (let i = 0; i + 1 < crack.length; i++) { const [a, b, r] = crack[i], [c, d, q] = crack[i + 1]; g.cone(deep, 'crk', on(a, b, -r * 0.35), on(c, d, -q * 0.35), r + 0.9, q + 0.9, 0.3); if (i > 0 && i < 6) g.cone(glow, 'glo', on(a, b - r * 0.2, 3.1), on(c, d - q * 0.2, 3.1), r * 0.34, q * 0.34, 0.1); }
  for (const [a, b, c, d] of [[-13, 10, -16, 24], [3, 3, 9, 22], [-6, 1, -12, -20], [9, -8, 7, -25]] as const) g.cone(deep, 'crk2', on(a, b), on(c, d), 1.5, 0.3, 0.2);
  // (splinters stood up along the hinge where it tore)
  for (let i = 0; i < 8; i++) { const a = -14 + i * 4; g.cone(raw, 'spl' + i, on(a, -Math.sqrt(Math.max(1, Rr * Rr * 0.8 - a * a)), -2), on(a * 1.1, -Math.sqrt(Math.max(1, Rr * Rr * 0.8 - a * a)) - 1, 5 + hash(seed, i, 6) * 13), 2.6, 0.3, 0.4); }
  // WHAT IT WALKS ON: the crown's great limbs, each with its elbow, broken ends dug in, the leaves going brown on them
  const legs: readonly (readonly V3[])[] = [[[6, 18, 56], [26, 42, 50], [38, 50, 24], [46, 54, 0]], [[6, -18, 56], [30, -40, 52], [48, -44, 26], [60, -46, 0]], [[-26, 16, 46], [-34, 44, 46], [-44, 54, 20], [-46, 60, 0]], [[-26, -16, 46], [-30, -44, 48], [-34, -58, 22], [-30, -66, 0]], [[-34, 4, 44], [-58, 8, 46], [-72, 14, 20], [-80, 16, 0]]];
  legs.forEach((p, i) => {
    // (no straight limb on it: knees, knots, an old bend in every length)
    const wob = (a: V3, b: V3, n: number): V3 => add(lerp3(a, b, 0.5), [(hash(seed + i, n, 31) - 0.5) * 15, (hash(seed + i, n, 32) - 0.5) * 15, (hash(seed + i, n, 33) - 0.3) * 13]);
    const w1 = wob(p[0], p[1], 1), w2 = wob(p[1], p[2], 2), w3 = wob(p[2], p[3], 3);
    g.rod(bark, 'leg' + i, [p[0], w1, p[1], w2, p[2], [w3[0], w3[1], Math.max(6, w3[2])], p[3]], [12.5, 9, 10.4, 6.6, 8, 5, 4.6], 3); for (const [q, r] of [[p[1], 6], [p[2], 5]] as const) g.log(bark, 'knot' + i, q, add(q, [-3 + i, p[1][1] > 0 ? 9 : -9, 10]), r, r * 0.8, 2); const e = p[3]; for (const o of [-1, 0, 1]) g.rod(bark, 'toe' + i, [lerp3(p[2], e, 0.75), add(e, [7 + Math.abs(o) * -3, o * 9, 2]), add(e, [13 - Math.abs(o) * 4, o * 15, -1])], [3.6, 2.6, 0.6], 1.4); const q = lerp3(p[1], p[2], 0.4); g.rod(bark, 'tw' + i, [q, add(q, [-6, p[1][1] > 0 ? 12 : -12, 8]), add(q, [-10, p[1][1] > 0 ? 24 : -24, 6])], [3.4, 2.2, 0.8], 1); for (const [n, m] of [[0, dead], [1, lf], [2, dead]] as const) tuft(g, m, add(q, [-4 - n * 3, (p[1][1] > 0 ? 1 : -1) * (8 + n * 8), 7]), [0, p[1][1] > 0 ? 0.6 : -0.6, -0.3], 5, 13, seed + 20 + i * 4 + n); });
  // THE STUMP IT DRAGS, on its side, roots in the air, and the strip that never tore
  const sc: V3 = [-112, 14, 20], sa = norm([0.75, 0.3, 0.2]);
  g.log(bark, 'stump', add(sc, mul(sa, -14)), add(sc, mul(sa, 16)), 22, 20, 2);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, o = add(mul(norm(cross(sa, [0, 0, 1])), Math.cos(a)), mul(norm(cross(sa, norm(cross(sa, [0, 0, 1])))), Math.sin(a))), b = add(add(sc, mul(sa, -13)), mul(o, 13)); g.rod(bark, 'rt' + (i % 4), [b, add(b, add(mul(sa, -11), mul(o, 11))), add(b, add(mul(sa, -15 - 8 * hash(seed, i, 8)), mul(o, 25)))], [6.6, 4, 0.9], 2); }
  for (const y of [-4, 3]) g.rod(fib, 'strip' + y, [add(base, [-12, y, -8]), [-62, y + 4, 20], [-84, y + 8, 14], add(sc, [18, y, 6])], [3.6, 2.4, 2.4, 3.4], 1);
  tuft(g, yl, add(sc, [0, 0, 20]), [0, 0, 1], 5, 12, seed + 70);
  const C = { w: 460, h: 330, ax: 250, ay: 220 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM), C, g };
}
/** Fresh shoots out of an old stump. */
export function shoots(n: number, l: number, seed: number): Thing {
  const g = new Fig(0), m = g.sc.mat({ ramp: YOUNG, crease: 0.1 }), w = g.sc.mat({ ramp: BARKG });
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(seed, i, 1), r = 6 + hash(seed, i, 2) * 14, h = l * (0.6 + hash(seed, i, 3) * 0.8), b: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0], t = add(b, [Math.cos(a) * 7, Math.sin(a) * 7, h]); g.rod(w, 's' + i, [b, lerp3(b, t, 0.5), t], [1.9, 1.5, 0.8], 0.6); for (let j = 1; j < 5; j++) tuft(g, m, lerp3(b, t, 0.3 + j * 0.17), [Math.cos(a + j * 2), Math.sin(a + j * 2), 0.4], 2, 11, seed + i * 7 + j, 0.5); }
  const C = { w: 160, h: 160, ax: 80, ay: 110 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C), C, g };
}
