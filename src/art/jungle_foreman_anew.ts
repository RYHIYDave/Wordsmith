// THE FOREMAN PAINTED AS THE CAMP'S PEOPLE ARE (anew_solid.ts, flat pieces under one light, any side): the same man as jungle_foreman.ts, his bulk, his face, his
// two-man saw, and THE OTHER MAN'S GLOVES, still laced round the far grip, nobody in them. Everything of a pose is a number, the saw's bow too.
// HIS FIGHT, as poses (FORE): THE SWING, the saw alone in its long bow, singing. THE CUT: drawn to and fro through a standing trunk, which then falls on you. THE WHIP:
// both ends drawn together like a bow, one let go, and it comes round. AT HALF HIS LIFE the forest takes the other grip: now two pull, he is dragged as much as he drags,
// and the blade cuts both ways. Pictures only so far (tools/jungle_look.ts).
import { Solid7, along, ramp7, ring } from './anew_solid';
import type { Stuff } from './anew_solid';
import { limb } from './herd_folk_small';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { D, TAU, dot3, hash, jointsOf, len3, lerp3, mod, seg, vnoise } from './jungle_kit';
import type { Canvas, Frame, ManPose, Seg } from './jungle_kit';

const F: Frame = { hipU: 28, hipOut: 5.4, thigh: 18, shin: 17.2, waist: [0, 0, 31], shoulder: [0, 13.4, 47], neck: [2, 0, 50], armUp: 15, armFore: 14.6 };
export const LONG = 104;
/** The blade along its own bend: the same in every pose, however it is bowed. */
const ARC = 116;
const LINEN = ramp7('#271a40', '#51395a', '#86686e', '#ba9a80', '#dfc49a', '#f5e4ba', '#fffae6');
const DENIM = ramp7('#120f2c', '#242448', '#3c3f66', '#5a6086', '#8088a4', '#b0b4c0', '#e2dcd4');
const HIDE = ramp7('#120820', '#26112a', '#401d2c', '#64302c', '#8c4a32', '#ba7642', '#e8b270');
const BOOT = ramp7('#120a22', '#271832', '#43293a', '#664240', '#8e644c', '#ba9064', '#e6c492');
const SKIN = ramp7('#331832', '#62303e', '#94524a', '#c07c5e', '#dea47a', '#f3c89e', '#ffecd0');
const GREY = ramp7('#1c1832', '#3a3450', '#625c72', '#8e8890', '#bab4ae', '#dcd8cc', '#fbf8ee');
const DUST = ramp7('#6a3c4a', '#94584a', '#c07c44', '#e4a44c', '#f8c868', '#ffe49a', '#fff8d4');
const IRON = ramp7('#12102a', '#26264a', '#444870', '#6c7296', '#9ca2c0', '#d0d2e2', '#fffcf4');
const STEEL = ramp7('#141232', '#2a2a52', '#474c74', '#6a7490', '#929caa', '#c0c6c4', '#f4f0e0');
const RUSTY = ramp7('#3a1a30', '#6a2c34', '#9a4c38', '#c47a44', '#e6ac64', '#f8d694', '#fff2cc');
const PITCH = ramp7('#160a18', '#2e1622', '#4e2830', '#743e36', '#9a5e42', '#c28a58', '#e6bc80');
const HAFT = ramp7('#1e1028', '#44243a', '#744438', '#a86c3c', '#d49a50', '#f2c878', '#fff0b8');
const GLOVE = ramp7('#38162c', '#6e2c2a', '#a85426', '#dc8a2c', '#fab644', '#ffdc7c', '#fff6c8');
const ROPE = ramp7('#22163a', '#46304a', '#76584e', '#a88656', '#d2b270', '#f0dca0', '#fff8d8');
const BURN = ramp7('#c0206a', '#ff4f8a', '#ff4f8a', '#ff7a80', '#ffb070', '#fff0a0', '#fff8d0');
const HOLE = ramp7('#0c0418', '#0f061c', '#160a22', '#200e28', '#2c142e', '#3a1c34', '#4a263c');
const VINE = ramp7('#0a1030', '#142a4a', '#22504c', '#407440', '#78983e', '#b4bc54', '#ecea9c');
const WOODY = ramp7('#100e2a', '#221e40', '#3e3448', '#665048', '#94744e', '#c49e62', '#eed094');
const LEAFY = ramp7('#08102c', '#10244a', '#175058', '#28784a', '#5ca042', '#a8c848', '#f0f08c');
const BARK = ramp7('#0c0c28', '#1a1a3c', '#302c48', '#524450', '#7c6450', '#ac8c5c', '#dcc084');
const MOSS = ramp7('#0a1230', '#122c48', '#1c5048', '#3c7840', '#7ca23c', '#bcc850', '#f0ee94');
const RAW = ramp7('#4a1e34', '#7c3a34', '#b46838', '#e0964c', '#f8c470', '#ffe6a0', '#fff8d8');

export interface Fore {
  hip: V3; hips: V3; chest: V3; head: V3; handR: V3; handL: V3; footR: V3; footL: V3; toeR: number; toeL: number; outR: number; outL: number; elbowR: V3; elbowL: V3;
  /** The saw: from the near grip, which way it goes; how it is bowed (its middle moved so far); which way its teeth look; how it rings. */
  way: V3; bow: V3; teeth: V3; ring: number; hoop: number;
  /** 1: his left hand is on the near grip too; 2: it has the far one, over the gloves; 0: free */
  left: number;
  /** The near grip's own way (the peg his hands are round). */
  peg: V3;
  /** Creepers on the far grip (0 to 1), and where they come from. */
  taken: number; from: V3;
  /** A trunk that stands where the saw goes through it: its middle on the ground (none: null); how far it is cut; how far it leans */
  trunk: V3 | null; cut: number; lean: number;
}
const S0: Fore = { hip: [0, 0, 8], hips: [-2, 0, -6], chest: [2, -3, -6], head: [4, 0, 34], handR: [21, -18, 45], handL: [6, 21, 33], footR: [-6, -10, 3], footL: [8, 10, 3], toeR: 0, toeL: 0, outR: -28, outL: 24, elbowR: [0, -0.9, -0.6], elbowL: [-0.8, 0.8, 0], way: [-0.99, 0, 0.02], bow: [2, 0, 23], teeth: [-0.1, -0.92, -0.34], ring: 0, hoop: 0, left: 0, peg: [0.35, -0.5, 0.8], taken: 0, from: [0, 0, 0], trunk: null, cut: 0, lean: 0 };
const P = (o: Partial<Fore>, on: Fore = S0): Fore => ({ ...on, ...o });
/** HIS POSES. */
export const FORE: Readonly<Record<string, Fore>> = {
  // he stands, the saw over his shoulder, both its ends hanging
  stands: S0,
  walks: P({ hip: [3, 0, 5], hips: [6, 0, 8], chest: [10, -3, -10], footR: [-17, -8, 7], toeR: 34, footL: [18, 8, 3], toeL: -10, bow: [2, 0, 27], ring: 2 }),
  // THE SWING: wound round behind him till the blade bends the wrong way; through; on round, the whole man after it
  swing_wound: P({ hip: [-9, -2, -1], hips: [2, 0, -36], chest: [6, -4, -58], head: [0, 0, 78], handR: [-12, -24, 45], footR: [-21, -11, 3], footL: [16, 10, 3], outR: -60, way: [-0.88, -0.44, 0.16], bow: [-6, 22, 10], teeth: [0.42, -0.82, -0.34], left: 1, peg: [0.15, 0.3, 0.94], elbowR: [-0.3, -1, 0.2], elbowL: [0.4, 0.4, -0.8] }),
  swing_mid: P({ hip: [0, -2, -2], hips: [8, 0, -10], chest: [16, 0, -16], head: [-8, 0, 24], handR: [14, -28, 43], footR: [-21, -11, 3], footL: [22, 10, 3], toeR: 18, way: [0.3, -0.95, -0.04], bow: [-26, -6, 6], teeth: [0.93, 0.3, 0.26], left: 1, peg: [0.1, 0.1, 1], elbowR: [-0.5, -0.8, -0.2] }),
  swing_lands: P({ hip: [12, 0, -5], hips: [18, 0, 12], chest: [24, 0, 18], head: [-20, 0, -14], handR: [36, -8, 44], footR: [-24, -10, 3], footL: [28, 9, 3], toeR: 40, way: [0.98, 0.1, -0.16], bow: [2, -30, 8], teeth: [-0.08, 0.9, 0.44], ring: 3, left: 1, peg: [0.1, 0.36, 0.93], elbowR: [-0.1, -1, -0.5], elbowL: [0, 1, -0.4] }),
  swing_on: P({ hip: [8, 5, -2], hips: [10, 0, 34], chest: [12, 4, 54], head: [-6, 0, -50], handR: [18, 24, 47], footR: [-15, -13, 3], footL: [22, 12, 3], toeR: 46, outL: 40, way: [-0.2, 0.97, 0.1], bow: [20, -8, 8], teeth: [-0.9, -0.2, 0.4], ring: 5, left: 1, peg: [0, 0, 1], elbowR: [0.5, 0, -0.6], elbowL: [-0.8, 0.5, 0] }),
  // THE CUT: a standing trunk before him; pulled home, leaning back on his heels; thrust out, on his toes. The dead man's end answers of itself
  cut_pull: P({ hip: [-12, 0, -8], hips: [-10, 0, -8], chest: [-14, 0, -12], head: [16, 0, 10], handR: [11, -13, 34], footR: [-14, -12, 3], footL: [16, 11, 3], toeL: -16, way: [1, 0.02, 0], bow: [0, 0, -3], teeth: [0, -0.9, -0.42], left: 1, peg: [0.05, 0.1, 1], trunk: [70, 0, 0], cut: 0.55, elbowR: [-0.8, -0.7, 0], elbowL: [-0.8, 0.7, 0] }),
  cut_push: P({ hip: [9, 0, -10], hips: [20, 0, 6], chest: [30, 0, 10], head: [-26, 0, 0], handR: [36, -7, 34], footR: [-22, -11, 3], footL: [20, 10, 3], toeR: 40, way: [1, 0.02, 0], bow: [0, 0, 4], teeth: [0, -0.9, -0.42], left: 1, peg: [0.05, 0.1, 1], trunk: [84, 0, 0], cut: 0.8, elbowR: [-0.3, -1, 0], elbowL: [-0.3, 1, 0] }),
  // (it goes: he has torn the saw out and turns his back on it, as one who has done it ten thousand times)
  cut_goes: P({ hip: [-7, 0, 0], hips: [-4, 0, -34], chest: [0, 0, -44], head: [4, 0, 62], handR: [-10, -24, 46], footR: [-18, -12, 3], footL: [8, 9, 3], outR: -50, way: [-0.86, -0.3, 0.4], bow: [-4, 0, 14], teeth: [-0.3, 0.2, -0.93], ring: 4, left: 0, peg: [0.4, 0.2, 0.9], trunk: [70, 0, 0], cut: 1, lean: 24, handL: [16, 12, 44], elbowR: [-0.4, -0.8, 0] }),
  // THE WHIP: both grips drawn together over his head, the blade a hoop behind him; one let go; it has come round
  whip_drawn: P({ hip: [-3, 0, 2], hips: [-6, 0, 0], chest: [-12, 0, 0], head: [14, 0, 0], handR: [12, -21, 64], handL: [12, 21, 64], footR: [-8, -15, 3], footL: [8, 15, 3], outR: -44, outL: 44, way: [0, 0.4, 0], bow: [-16, 0, 60], hoop: 16, teeth: [0.98, 0, 0.18], left: 2, peg: [0.9, -0.1, 0.4], elbowR: [-0.2, -1, -0.5], elbowL: [-0.2, 1, -0.5] }),
  whip_loose: P({ hip: [4, 0, -2], hips: [10, 0, -12], chest: [16, 0, -20], head: [-8, 0, 24], handR: [22, -24, 54], handL: [10, 26, 56], footR: [-16, -14, 3], footL: [20, 13, 3], toeR: 24, way: [0.34, 0.3, 0.86], bow: [-32, -10, 26], teeth: [0.8, -0.2, -0.5], ring: 6, left: 0, peg: [0.8, 0, 0.6], elbowR: [-0.2, -1, -0.4], elbowL: [-0.3, 1, 0.1] }),
  whip_round: P({ hip: [11, 0, -7], hips: [20, 0, 14], chest: [34, 6, 24], head: [-26, 0, -20], handR: [38, -4, 38], handL: [-8, 28, 50], footR: [-24, -12, 3], footL: [26, 12, 3], toeR: 44, way: [0.95, 0.26, -0.12], bow: [-2, -26, 2], teeth: [-0.24, 0.86, 0.42], ring: 9, left: 0, peg: [0.2, 0.1, 0.97], elbowR: [0, -1, -0.3], elbowL: [-0.8, 0.7, 0.2] }),
  // THE FOREST HAS THE OTHER GRIP: it drags him, his heels ploughing; he has it over his shoulder and drags the forest
  dragged: P({ hip: [-10, 0, -13], hips: [-24, 0, 0], chest: [-22, 0, 0], head: [30, 0, 0], handR: [18, -5, 38], footR: [16, -9, 3], footL: [24, 9, 3], toeR: -32, toeL: -28, way: [0.985, 0, 0.17], bow: [0, 0, -5], teeth: [0, -0.5, -0.86], ring: 1, left: 1, peg: [0, 0.2, 0.98], taken: 1, from: [240, 20, 60], elbowR: [-0.7, -0.8, -0.2], elbowL: [-0.7, 0.8, -0.2] }),
  drags: P({ hip: [10, 0, -6], hips: [22, 0, 0], chest: [20, 0, 8], head: [-22, 0, 0], handR: [27, -17, 43], footR: [-24, -9, 3], footL: [18, 9, 3], toeR: 46, way: [-0.98, -0.12, 0.12], bow: [2, -3, 15], teeth: [-0.1, -0.9, -0.4], ring: 1, left: 1, peg: [0.2, 0.7, 0.6], taken: 1, from: [-260, -20, 40], elbowR: [0.1, -1, -0.5], elbowL: [0.2, 1, -0.5] }),
};
export const FOREC: Canvas = { w: 1040, h: 780, ax: 520, ay: 540 };
export const K = 2.52;
/** Where the last one built had the middle of his blade's far half, the far grip, his chest (for the force card). */
export const marks = { tip: [0, 0, 0] as V3, chest: [0, 0, 0] as V3, long: 0 };

/** A hand closed round wood: the heel of it behind (fw is the way the knuckles go), four fingers over and round, the thumb across them from the other side. */
function grip(b: Solid7, n: string, m: number, c: V3, hold: V3, fw: V3, sde: V3, r: number): void {
  const at = (h: number, f: number, s: number): V3 => add(c, mul(add(add(mul(hold, h), mul(fw, f)), mul(sde, s)), r));
  b.loft('palm' + n, m, [[-4.6, 0.8], [-3.4, 1], [3.4, 1], [4.6, 0.8]].map(([h, w]) => [[-4.4, -1.6], [-4.4, 1.6], [-1.6, 3.6 * w], [1.6, 3.2 * w], [1.6, 1.4], [-1.4, -3 * w]].map(([f, s]) => at(h, f, s))), { cap: [true, true] });
  for (let i = 0; i < 4; i++) { const h = (i - 1.5) * 2.3, k = [0, 0.35, 0.3, -0.2][i]; limb(b, `fg${n}${i}`, m, [at(h, -0.6, 3), at(h, 2.6 + k, 2.4), at(h, 3.4 + k, -0.8), at(h * 0.96, 0.8, -3.3), at(h * 0.92, -1.2, -2.6)], [1.2 * r, 1.4 * r, 1.35 * r, 1.2 * r, 0.8 * r], 6); }
  limb(b, 'th' + n, m, [at(3.6, -3.4, -1), at(4, -1, -4), at(2.4, 1.8, -4.6), at(1, 3.2, -3.8)], [1.7 * r, 1.6 * r, 1.35 * r, 0.8 * r], 6);
}
export function foremanAnew(q: Fore, k = K): Solid7 {
  const b = new Solid7(), left = Math.round(q.left), peg = norm(q.peg);
  let du = 0;
  du = b.stuff({ ramp: DUST, lift: 0.08 });
  const dusted = (much: number, s: number, own?: Stuff['paint']): NonNullable<Stuff['paint']> => (u, v, t, p0) => { const p = mul(p0, 1 / k); if (t >= 3 && vnoise(p, 3.2, s) * 0.65 + vnoise(p, 1.3, s + 1) * 0.35 + (t - 3) * 0.05 > 0.95 - 0.3 * much) return [du, t]; return own ? own(u, v, t, p) : 0; };
  const shirt = b.stuff({ ramp: LINEN, lift: 0.04, gain: 1.2, edge: true, whole: 8, paint: dusted(0.55, 1, (_u, _v, _t, p) => { const n = vnoise([p[0] + p[2] * 0.4, p[1], p[2] * 0.5], 3.4, 7); return n < 0.27 ? -1 : 0; }) });
  const pants = b.stuff({ ramp: DENIM, lift: 0.02, gain: 1.2, edge: true, whole: 8, paint: dusted(0.3, 2, (_u, _v, _t, p) => (vnoise([p[0], p[1], p[2] * 0.4], 2.6, 8) < 0.26 ? -1 : 0)) });
  const hide = b.stuff({ ramp: HIDE, lift: 0.05, gain: 1.25, edge: true, gloss: 0.94, shine: 1, whole: 6, paint: dusted(0.4, 3, (_u, _v, _t, p) => { const n = Math.abs(vnoise([p[0] * 0.6 + p[2] * 0.5, p[1] * 0.6, p[2] * 0.4], 5, 9) - 0.5); return n < 0.012 ? 2 : n < 0.03 ? -2 : vnoise(p, 6, 10) < 0.3 ? -1 : 0; }) }), dark = b.stuff({ ramp: HIDE, lift: -0.16 });
  const boot = b.stuff({ ramp: BOOT, lift: 0.02, gain: 1.2, edge: true, gloss: 0.93, shine: 1, whole: 5, paint: dusted(0.3, 4) }), rope = b.stuff({ ramp: ROPE, bold: 1.4, paint: (u) => (mod(u * 14, 1) < 0.3 ? -1 : 0) });
  const skin = b.stuff({ ramp: SKIN, least: 1, lift: 0.03, gain: 1.2, whole: 4, paint: (_u, _v, _t, p0) => { const p = mul(p0, 1 / k), s = Math.abs(vnoise([p[0] * 0.5, p[1], p[2] * 0.5], 3.2, 12) - 0.5); return s < 0.012 ? 1 : 0; } });
  const hair = b.stuff({ ramp: GREY, lift: 0.03, gain: 1.15, edge: true, paint: dusted(0.62, 14, (u, v) => (mod(v * 7 + u * 0.6, 1) < 0.24 ? -1 : 0)) }), iron = b.stuff({ ramp: IRON, gloss: 0.86, shine: 2 }), wood = b.stuff({ ramp: HAFT, lift: 0.05 });
  const eye = b.stuff({ ramp: BURN, lift: 0.5, bold: 2 }), pit = b.stuff({ ramp: SKIN, lift: -0.42 });
  const rustS = b.stuff({ ramp: RUSTY, lift: 0.1 }), pitch = b.stuff({ ramp: PITCH, lift: 0.06 });
  const steel = b.stuff({ ramp: STEEL, lift: -0.05, gain: 1.35, gloss: 0.93, shine: 1, paint: (u, v, t, p0) => { const p = mul(p0, 1 / k), n = vnoise(p, 8, 21) * 0.6 + vnoise(p, 2, 22) * 0.4; if (n > 0.72) return [rustS, t]; if (v > 0.9) return 1; return Math.abs(v - 0.34 - 0.04 * Math.sin(u * 40)) < 0.02 ? -1 : n < 0.36 ? -1 : vnoise([p[0] * 0.3, p[1] * 0.3, p[2] * 0.3], 3, 23) > 0.68 ? 1 : 0; } });
  const tooth = b.stuff({ ramp: STEEL, lift: 0.06, bold: 1.3, paint: (_u, _v, t, p0) => { const p = mul(p0, 1 / k), n = vnoise(p, 1.5, 24) * 0.6 + vnoise(p, 5, 25) * 0.4; return n < 0.44 ? [pitch, t] : n > 0.62 ? [du, t] : 0; } });
  // ---- his pose
  const M: ManPose = { ...q, handR: q.handR, handL: left === 1 ? add(q.handR, mul(peg, 6.4)) : q.handL };
  for (const e of ['R', 'L'] as const) { const a = ((e === 'R' ? M.toeR : M.toeL) ?? 0) * D, foot = e === 'R' ? M.footR : M.footL, low = Math.min(...[[-5, -3], [12, -3]].map(([x, z]) => -Math.sin(a) * x + Math.cos(a) * z)); if (foot[2] + low < 0) M[e === 'R' ? 'footR' : 'footL'] = [foot[0], foot[1], -low]; }
  const J = jointsOf(F, M), belt = (s: Seg, f: number, u: number, rf: number, rl: number, n = 10, fold = 0): V3[] => ring([f, 0, u], [rf, 0, 0], [0, rl, 0], n, fold ? (_d, j) => 1 + fold * (j % 2 ? 1 : -1) : undefined, 180 / n).map(s.to);
  const blk = (name: string, m: number, s: Seg, c: V3, r: V3, dk = 0): void => b.block(name, m, s.to(c), s.way([r[0], 0, 0]), s.way([0, r[1], 0]), s.way([0, 0, r[2]]), dk);
  // LEGS like posts, breeches bagged over tall boots, laced, iron cleats
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s], a = out * D, t = toe * D, fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)], sx: V3 = [-Math.sin(a), Math.cos(a), 0], ux = cross(fx, sx), at = (x: number, y: number, z: number): V3 => add(ankle, add(add(mul(fx, x), mul(sx, y)), mul(ux, z)));
    b.loft('thigh' + s, pants, along([{ p: hip, x: 8, y: 7.6 }, { p: lerp3(hip, knee, 0.4), x: 7.8, y: 7.4 }, { p: lerp3(hip, knee, 0.8), x: 6.4, y: 6.2 }, { p: knee, x: 6.2, y: 6 }, { p: lerp3(knee, ankle, 0.24), x: 6.6, y: 6.2 }, { p: lerp3(knee, ankle, 0.36), x: 5.6, y: 5.4 }], [1, 0, 0], 8, 22, (i, d) => 1 + 0.045 * Math.sin(d * D * 4 + i * 2)), { cap: [true, true] });
    b.loft('shaft' + s, boot, along([{ p: lerp3(knee, ankle, 0.28), x: 6, y: 5.8 }, { p: lerp3(knee, ankle, 0.42), x: 5.6, y: 5.3 }, { p: lerp3(knee, ankle, 0.75), x: 4.6, y: 4.4 }, { p: ankle, x: 4, y: 3.8 }], [1, 0, 0], 8, 22), { cap: [true, true] });
    b.loft('cuff' + s, hide, along([{ p: lerp3(knee, ankle, 0.27), x: 6.9, y: 6.7 }, { p: lerp3(knee, ankle, 0.4), x: 6.4, y: 6.1 }], [1, 0, 0], 8, 22), { cap: [true, true] });
    for (const v of [0.52, 0.68, 0.84]) b.loft('lace' + s + v, rope, along([{ p: lerp3(knee, ankle, v), x: 5.8 - v * 1.4, y: 5.6 - v * 1.4 }, { p: lerp3(knee, ankle, v + 0.045), x: 5.8 - v * 1.4, y: 5.6 - v * 1.4 }], [1, 0, 0], 8, 22), {});
    b.loft('foot' + s, boot, [[at(-5, -3.2, -3), at(-5, 3.2, -3), at(-4, 2.8, 3.4), at(-4, -2.8, 3.4)], [at(3, -4.2, -3), at(3, 4.2, -3), at(2.6, 3.2, 2.8), at(2.6, -3.2, 2.8)], [at(8, -4.2, -3), at(8, 4.2, -3), at(7.6, 3.2, 1), at(7.6, -3.2, 1)], [at(11.4, -2.6, -3), at(11.4, 2.6, -3), at(10.8, 2, -0.8), at(10.8, -2, -0.8)]], { cap: [true, true] });
    b.loft('sole' + s, dark, [[at(-5.4, -3.5, -3), at(-5.4, 3.5, -3), at(-5.4, 3.5, -1.8), at(-5.4, -3.5, -1.8)], [at(8, -4.5, -3), at(8, 4.5, -3), at(8, 4.5, -1.8), at(8, -4.5, -1.8)], [at(11.8, -2.8, -3), at(11.8, 2.8, -3), at(11.8, 2.8, -1.8), at(11.8, -2.8, -1.8)]], { cap: [true, true] });
    for (const o of [-1, 1]) limb(b, `cleat${s}${o}`, iron, [at(10.6, o * 1.7, -2.4), at(14.2, o * 2.1, -2.6)], [1.1, 0.3], 4);
  }
  // THE BODY: a back that has carried trunks, a belly that has fed it; the shirt in broad folds, open at the neck
  b.loft('hips', pants, [belt(J.hips, 0, 23.5, 6.6, 8.6), belt(J.hips, 0, 28.5, 8.6, 10.4), belt(J.hips, 0.4, 33, 8.4, 10)], { cap: [true, false] });
  b.loft('body', shirt, [belt(J.waist, 1, 31.6, 8.8, 10.4), belt(J.waist, 1.8, 35.5, 9.8, 11.4, 10, 0.02), belt(J.chest, 1, 40.5, 10.4, 13.6, 10, 0.02), belt(J.chest, -0.2, 45.6, 10, 15.2), belt(J.chest, -1.2, 49.6, 7.8, 12.2), belt(J.chest, -0.6, 52.2, 4.8, 6)], { cap: [false, true], dk: (i, j) => (hash(i, j, 3) - 0.5) * 0.1 });
  b.quad('neckv', skin, J.chest.to([8.6, -3.4, 48.6]), J.chest.to([8.6, 3.4, 48.6]), J.chest.to([10.5, 1, 43.6]), J.chest.to([10.5, -1, 43.6]));
  b.loft('belt', dark, [belt(J.hips, 0.4, 31, 10, 11.4), belt(J.hips, 0.4, 34.6, 10, 11.4)], {}); blk('buckle', iron, J.hips, [11, 0, 32.8], [0.8, 3, 2.6]);
  // THE PAD on his right shoulder where the saw has lain these thirty years; its straps round him
  b.loft('pad', hide, [[-1, -8, 53.6, 5.4], [0, -13, 52.8, 6.6], [0, -17.4, 49.4, 6.4], [0, -19.6, 44, 5]].map(([f, l, u, r]) => [-1, -0.4, 0.4, 1].map((v) => J.chest.to([f + v * r, l + (u < 46 ? 0 : 0), u - v * v * 1.8]))), { open: true, back: dark, dk: (i) => [0.05, 0, -0.05][i] });
  for (const [n, L] of [['f', [[4.6, -10, 52.6], [10.2, -3, 46.6], [11.6, 4, 40.6], [10.8, 9, 35]]], ['b', [[-5, -10, 52.6], [-10.4, -2, 46.6], [-9.6, 5, 40.6], [-8.4, 10, 35]]]] as const) b.loft('strap' + n, hide, L.map((p, i) => [-1.7, 1.7].map((v) => add(J.chest.to(p as unknown as V3), J.chest.way([0, v * 0.6, v * (i ? 1 : 0.4)])))), { open: true, dk: () => 0.06 });
  // THE APRON to his shins, split between the legs, heavy: broad planes, old cuts across them, stitched
  const kn = [J.leg.R.knee, J.leg.L.knee] as const, an = [J.leg.R.ankle, J.leg.L.ankle] as const, ys = [-1, -0.5, 0, 0.5, 1], bib = (s: Seg, u: number, w: number, f: number): V3[] => ys.map((y) => s.to([f - y * y * 2.2, y * w, u]));
  b.loft('bib', hide, [bib(J.chest, 44, 5.4, 12.4), bib(J.chest, 40, 7.4, 13), bib(J.waist, 35.4, 9, 13), bib(J.hips, 31.5, 10.6, 11.4)], { open: true, back: dark, dk: (_i, j) => [-0.03, 0.03, 0, -0.05][j] });
  for (const i of [0, 1]) {
    const o = i ? 1 : -1, hF = J.hips.to([10.4, o * 5.4, 31.5]), K0 = kn[i], low = lerp3(K0, an[i], 0.62), dir = norm([Math.max(0.55, 1 - Math.abs(K0[0]) * 0.012), o * 0.1, 0.3]);
    const row = (c: V3, w: number, d: number, z: readonly number[]): V3[] => [-1, -0.35, 0.35, 1].map((y, j) => add(add(c, mul(dir, d - (Math.abs(y) > 0.5 ? 2.2 : 0))), [0, y * w, z[j]]));
    b.loft('flap' + i, hide, [row(hF, 5.8, 0, [0, 0, 0, 0]), row(lerp3(hF, K0, 0.55), 6.8, 4.6, [0, 0, 0, 0]), row(add(K0, [0, 0, 1]), 7.4, 8.6, [0, 0, 0, 0]), row(low, 7.6, 9.6, [2 + hash(i, 1, 3) * 3, -1, 1.5, hash(i, 2, 3) * 4])], { open: true, back: dark, dk: (_r, j) => [-0.05, 0.05, -0.02][j] });
  }
  for (const y of [-7.4, -4.6, 6.2]) { const p = J.hips.to([11.8 - Math.abs(y) * 0.3, y, 35]); limb(b, 'wedge' + y, iron, [p, add(p, [0.6, 0, -7.6])], [2, 0.7], 4); }
  { const c = J.hips.to([-9.4, 3, 32]); limb(b, 'hatch', wood, [add(c, [-0.6, 4, 4]), add(c, [-1.4, -6, -12])], [1.1, 1.1], 5); b.block('hatchh', iron, add(c, [-1, 4.4, 5]), [0, 3.6, 1.4], [1.2, 0, 0], [0, -1, 2.4]); }
  // THE ARMS, thick as other men's legs, bare from the elbow, scarred; bands of hide at the wrists; hands that close
  const g0 = q.handR, bow = q.bow, wy = norm(q.way), wl = len3(q.way);
  const s0 = add(add(J.arm.R.fist, mul(peg, left === 1 ? 3 : 0)), mul(wy, 2)), rg0 = norm(cross(wy, norm(q.teeth)));
  // (steel does not stretch: both its ends held, only the bend gives; else all of it)
  const path = (t: number, w: number, m: number): V3 => add(add(add(add(s0, mul(wy, LONG * Math.min(1, wl) * t * w)), mul(bow, 4 * t * (1 - t) * m)), mul(wy, -q.hoop * Math.sin(t * TAU) * m)), mul(rg0, q.ring * Math.sin(t * Math.PI * 3) * t));
  const span = (w: number, m: number): number => { let n = 0; for (let i = 0; i < 40; i++) n += len3(sub(path((i + 1) / 40, w, m), path(i / 40, w, m))); return n; };
  let fit = 1; { let lo = 0.2, hi = 3; for (let i = 0; i < 24; i++) { fit = (lo + hi) / 2; if (span(left === 2 ? 1 : fit, fit) < ARC) lo = fit; else hi = fit; } }
  const saw = (t: number): V3 => path(t, left === 2 ? 1 : fit, fit);
  marks.long = span(left === 2 ? 1 : fit, fit);
  void g0;
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s], a = norm(sub(fist, elbow)), wrist = add(fist, mul(a, -3.6)), y = s === 'L' ? 1 : -1;
    b.ball('delt' + s, shirt, lerp3(top, elbow, 0.06), [7.2, 0, 0], [0, 7, 0], [0, 0, 7.4], 5, 9);
    b.loft('arm' + s, shirt, along([{ p: top, x: 7, y: 6.6 }, { p: lerp3(top, elbow, 0.4), x: 7, y: 6.4 }, { p: lerp3(top, elbow, 0.78), x: 6, y: 5.6 }], [0, 0, 1], 8, 22), { cap: [true, true], dk: (i, j) => (hash(i, j, y + 5) - 0.5) * 0.09 });
    for (const v of [0.66, 0.8]) b.loft(`roll${s}${v}`, shirt, along([{ p: lerp3(top, elbow, v), x: 7 - v, y: 6.7 - v }, { p: lerp3(top, elbow, v + 0.13), x: 6.7 - v, y: 6.4 - v }], [0, 0, 1], 8, 22), { cap: [true, true], dk: () => (v > 0.7 ? 0.06 : -0.02) });
    b.loft('fore' + s, skin, along([{ p: lerp3(top, elbow, 0.86), x: 5, y: 4.8 }, { p: elbow, x: 5.2, y: 5 }, { p: lerp3(elbow, wrist, 0.32), x: 5.9, y: 5.2 }, { p: lerp3(elbow, wrist, 0.7), x: 4.5, y: 4 }, { p: wrist, x: 3.6, y: 3.2 }], [0, 0, 1], 8, 22), { cap: [true, true] });
    b.loft('band' + s, hide, along([{ p: lerp3(elbow, wrist, 0.66), x: 5.1, y: 4.7 }, { p: lerp3(elbow, wrist, 0.98), x: 4.3, y: 4 }], [0, 0, 1], 8, 22), { cap: [true, true] });
    const far = s === 'L' && left === 2, hold = s === 'R' || left === 1 ? peg : far ? norm(q.teeth) : norm(cross(a, [0.2, 0.3, 1]), [0, 1, 0]);
    const fw = norm(sub(a, mul(hold, dot3(a, hold))), [0, 0, 1]), sde = cross(hold, fw);
    grip(b, s, skin, fist, hold, fw, sde, 1.12);
  }
  // THE HEAD, small on all that: weathered planes, deep sockets with a burning in them, a nose broken once; hair and beard grey, full of sawdust
  const no: V3 = [2, 0, 49], hk = 0.84, H: Seg = { to: (p) => J.head.to(add(no, mul(sub(p, no), hk))), way: (v) => mul(J.head.way(v), hk), back: J.head.back };
  const hr = (f: number, u: number, x: number, y: number, n = 10, rough = 0): V3[] => ring([f, 0, u], [x, 0, 0], [0, y, 0], n, rough ? (_d, j) => 1 + rough * (hash(j, Math.round(u), 9) - 0.4) : undefined, 180 / n).map(H.to);
  b.loft('neck', skin, [belt(J.chest, 0.4, 49, 6.4, 6.8, 8), hr(1.8, 56, 5.4, 5.6, 8)], {});
  b.loft('skull', skin, [hr(3.6, 52.6, 4.6, 4.8), hr(3.4, 55.4, 6.6, 6.2), hr(2.8, 59.4, 7, 6.6), hr(2.2, 63.4, 7, 6.6), hr(1.2, 67, 5.8, 5.6), hr(0.6, 69, 3, 3)], { cap: [true, true] });
  for (const e of [1, -1]) {
    blk('cheek' + e, skin, H, [8, e * 3.8, 57.4], [1.8, 2, 1.4], 0.05); blk('sock' + e, pit, H, [8.8, e * 3, 60.6], [0.9, 2.2, 1.5]); blk('eye' + e, eye, H, [9.5, e * 3, 60.4], [0.5, 1.15, 0.7]);
    b.loft('ridge' + e, skin, [[8.8, 0.6, 62.6], [9.8, 3, 63.2], [7.6, 6, 62]].map(([f, l, u]) => [[0, -1], [1, 0], [0, 1]].map(([x, z]) => H.to([f + x, e * l, u + z]))), { open: true, dk: () => 0.06 });
    b.loft('brow' + e, hair, [[10, 0.8, 62.4], [10.8, 3, 63.4], [8.8, 6, 62.8], [7.6, 7.4, 61.2]].map(([f, l, u], i) => [-1, 1].map((v) => H.to([f + 0.6, e * l, u + v * [0.7, 1.1, 0.9, 0.2][i]]))), { open: true });
    blk('ear' + e, skin, H, [1.8, e * 6.9, 59.4], [1.5, 0.8, 2.1]);
  }
  b.loft('nose', skin, [[9, 0, 63, 0.8], [11, 0.4, 60.6, 1.2], [12.4, 0.2, 57.8, 1.6], [10.4, 0, 56.6, 1.4]].map(([f, l, u, r]) => [[0, -r], [r * 0.9, -r * 0.35], [r * 0.9, r * 0.35], [0, r]].map(([x, y]) => H.to([f + x, l + y, u]))), { open: true, dk: (_i, j) => [-0.05, 0.05, -0.02][j] });
  // (hair: cropped over the brow, thick behind, three hanks on the neck)
  b.loft('hair', hair, [hr(-1.8, 57.4, 5.6, 7, 14, 0.3), hr(-0.9, 62, 7.2, 7.5, 14, 0.2), hr(0.2, 66.4, 7, 7, 14, 0.2), hr(-0.2, 69.8, 5.2, 5, 14, 0.24), hr(-0.8, 71.2, 2.2, 2.2, 14, 0.3)], { cap: [true, true], dk: (i, j) => (hash(i, j, 21) - 0.5) * 0.16 });
  for (const [o, l] of [[-5.4, 7], [-2.8, 12], [0.4, 14], [3.4, 11], [5.8, 8]] as const) limb(b, 'hank' + o, hair, [H.to([-4.6, o, 65]), H.to([-8.4, o * 1.15, 59]), H.to([-8.8, o * 1.3, 59 - l * 0.7]), H.to([-7.6, o * 1.4, 59 - l])], [2.8, 2.8, 2.1, 0.5], 6);
  // (the beard: seven hanks from ear to ear, the middle ones to his breastbone; they hang, whatever his head does)
  const dn = (p: V3, w: V3): V3 => add(H.to(p), add(mul(H.way(w), 0.55), [0, 0, w[2] * 0.42]));
  for (const [f, l, u, r, len] of [[3, -6.6, 57.6, 2.2, 7], [6.4, -5, 55.4, 2.7, 10], [8.8, -2.6, 54.2, 2.9, 14], [9.8, 0.2, 53.8, 3.1, 17], [8.8, 2.8, 54.2, 2.9, 14.5], [6.4, 5, 55.4, 2.7, 10], [3, 6.6, 57.6, 2.2, 7]] as const) limb(b, 'beard' + l, hair, [H.to([f - 0.6, l, u + 1.6]), dn([f + 1.2, l * 1.02, u - 1], [0.4, 0, -len * 0.3]), dn([f + 0.8, l * 0.9, u - 1], [0.2, 0, -len * 0.7]), dn([f - 0.4, l * 0.7, u - 1], [-0.6, 0, -len])], [r, r * 1.12, r * 0.85, 0.4], 6);
  for (const e of [1, -1]) limb(b, 'tash' + e, hair, [H.to([11, e * 0.6, 56]), H.to([10.8, e * 3.2, 54.8]), H.to([9, e * 5.6, 51.8])], [1.4, 1.7, 0.4], 5);

  // ------------------------------------------------------------------------------------ THE SAW
  const T0 = norm(q.teeth), N = 34, prof = (t: number): number => 3.6 + 3.2 * Math.sin(Math.PI * t) ** 0.8, up = (t: number): V3 => { const d = norm(sub(saw(Math.min(1, t + 0.01)), saw(Math.max(0, t - 0.01)))); return norm(sub(T0, mul(d, dot3(T0, d)))); };
  const E = (t: number, o: number, side = 0): V3 => { const u = up(t), d = norm(sub(saw(Math.min(1, t + 0.01)), saw(Math.max(0, t - 0.01)))); return add(add(saw(t), mul(u, o)), mul(cross(d, u), side)); };
  for (const s of [-0.35, 0.35]) b.loft('saw', steel, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, p = prof(t); return [-0.75, 0.1, 1].map((v) => E(t, v * p, s)); }), { open: true });
  // (its teeth in fives, as a hand is made: four long, then the short one that clears the cut; two are gone)
  const TN = 38;
  for (let i = 1; i < TN - 1; i++) { const m = mod(i, 5), t = (i + 0.5) / TN, w = 0.42 / TN, p = prof(t), gone = i === 14 || i === 27, l = gone ? 1.2 : m === 4 ? 2 : 4.8; b.tri('tooth' + (i % 2), gone ? steel : tooth, E(t - w, p - 0.4), E(t + w, p - 0.4), E(t + (m < 2 ? -w : w) * 0.5, p + l, (i % 2 ? 1 : -1) * 0.7)); }
  limb(b, 'peg0', wood, [add(J.arm.R.fist, mul(peg, -6)), add(J.arm.R.fist, mul(peg, left === 1 ? 12.5 : 8))], [1.7, 1.5], 6); b.block('ferr0', iron, saw(0.012), mul(wy, 2.6), mul(up(0.02), 3), mul(cross(wy, up(0.02)), 1.6));
  // THE OTHER MAN'S GLOVES, laced round the far grip, the cuffs torn open, empty
  const end = saw(1), dw = norm(sub(saw(1), saw(0.97))), u1 = mul(up(0.99), -1), P1 = add(end, mul(dw, 1.6)), sd1 = norm(cross(dw, u1));
  limb(b, 'peg1', wood, [add(P1, mul(u1, -5)), add(P1, mul(u1, 16))], [1.7, 1.5], 6); b.block('ferr1', iron, end, mul(dw, 2.6), mul(u1, 3), mul(sd1, 1.8));
  const glove = b.stuff({ ramp: GLOVE, lift: 0.03, gain: 1.2, edge: true, whole: 4, paint: (_u, _v, _t, p) => (vnoise(mul(p, 1 / k), 2, 31) < 0.28 ? -1 : 0) }), hole = b.stuff({ ramp: HOLE, lift: -0.1 }), rag = b.stuff({ ramp: DENIM, edge: true, lift: 0.04, paint: (u) => (mod(u * 5, 1) < 0.3 ? 2 : 0) });
  const hang = norm(add(dw, [0, 0, -0.4])); const cuffs: V3[][] = [];
  for (const [z, sg] of [[2.6, 1], [10, -1]] as const) {
    const c = add(P1, mul(u1, z)), wr = add(c, add(mul(hang, 5.6), mul(sd1, sg * 1.4))), cf = add(wr, add(mul(hang, 8.4), [0, 0, -2 - sg]));
    cuffs.push([lerp3(c, wr, 0.9), lerp3(wr, cf, 0.6), cf]);
    grip(b, 'g' + sg, glove, c, u1, mul(dw, -1), mul(sd1, -sg), 1.1);
    // (laced tight round fingers and wood, thirty years ago)
    for (const v of [-1.4, 0.4, 2.2]) { const pts = Array.from({ length: 10 }, (_, i): V3 => { const a = (i / 9) * TAU; return add(add(c, mul(u1, v + 0.5 * Math.sin(a))), add(mul(dw, 0.2 + Math.cos(a) * 5.6), mul(sd1, Math.sin(a) * 5.4))); }); limb(b, `gr${sg}${v}`, rope, pts, pts.map(() => 0.75), 4); }
    b.loft('gc' + sg, glove, along([{ p: lerp3(c, wr, 0.6), x: 3.4, y: 3.2 }, { p: wr, x: 3, y: 2.8 }, { p: lerp3(wr, cf, 0.5), x: 4.2, y: 3.8 }, { p: cf, x: 5, y: 4.6 }], u1, 8, 22, (i, d) => (i === 3 ? 1 + 0.16 * Math.sin(d * D * 3 + sg) : 1)), { cap: [true, false], back: hole }); { const e = norm(sub(cf, wr)); b.loft('gh' + sg, hole, [ring(add(cf, mul(e, -0.6)), mul(u1, 4.3), mul(sd1, 4), 8), ring(add(cf, mul(e, -0.8)), [0.1, 0, 0], [0, 0.1, 0], 8)], {}); }
    b.loft('gl' + sg, rope, along([{ p: lerp3(c, wr, 0.82), x: 3.8, y: 3.6 }, { p: lerp3(wr, cf, 0.12), x: 3.7, y: 3.5 }], u1, 8, 22), {});
    // (what is left of his sleeves)
    for (const o of [0, 1]) b.loft(`rg${sg}${o}`, rag, [cf, add(cf, add(mul(hang, 5), [0, 0, -2])), add(cf, add(mul(hang, 9), [0, 0, -8 - o * 3])), add(cf, add(mul(hang, 11), [0, 0, -15 - o * 3]))].map((p, i) => [-1, 1].map((v) => add(p, mul(sd1, (o - 0.5) * 4 + v * [2.2, 2.4, 1.9, 0.5][i])))), { open: true });
  }
  // THE FOREST ON THE OTHER GRIP: creepers grown into the empty gloves, drawn tight to where they come from
  if (q.taken > 0) {
    const vn = b.stuff({ ramp: VINE, lift: 0.1, gain: 1.2, edge: true, paint: (u, v) => (mod(u * 22 + v * 2, 1) < 0.14 ? -2 : 0) }), wn = b.stuff({ ramp: WOODY, lift: 0.08, gain: 1.2, edge: true, paint: (_u, v) => (mod(v * 4, 1) < 0.24 ? -1 : 0) }), lf = b.stuff({ ramp: LEAFY, lift: 0.14, gain: 1.15, paint: (_u, v) => (Math.abs(v - 0.5) < 0.07 ? 2 : 0) });
    const to = sub(q.from, P1), dir = norm(to), sA = norm(cross(dir, [0, 0, 1])), sB = cross(dir, sA);
    for (let c = 0; c < 5; c++) {
      const pts: { p: V3; x: number; y: number }[] = [], r = [3.4, 2.8, 3, 2.2, 2.4][c], a0 = c * 1.26, [w0, w1, w2] = cuffs[c % 2];
      // (it has crept into the empty gloves from behind: three come out of the cuffs, two are wound round them; the gloves themselves stay to be seen, holding on)
      if (c < 3) for (const [p, w] of [[w0, 1], [w1, 1.7], [w2, 2.4]] as const) pts.push({ p, x: w, y: w });
      else for (let i = 0; i <= 8; i++) { const t = i / 8, a = a0 + t * 9 * (c % 2 ? 1 : -1); pts.push({ p: add(lerp3(w1, w2, t * 1.2), add(mul(u1, Math.cos(a) * 5.6), mul(sd1, Math.sin(a) * 5.4))), x: 0.7 + 1.1 * t, y: 0.7 + 1.1 * t }); }
      const st = pts[pts.length - 1].p, go = sub(q.from, st);
      for (let i = 1; i <= 12; i++) { const t = i / 12, a = a0 + t * (4 + c), o = Math.min(1, t * 4); pts.push({ p: add(add(st, mul(go, t * q.taken)), add(add(mul(sA, (Math.cos(a) * (4 + t * 9)) * o), mul(sB, (Math.sin(a) * (4 + t * 9)) * o)), [0, 0, -14 * Math.sin(t * Math.PI) * (0.25 + (c % 3) * 0.25)])), x: r * (0.9 + 0.7 * t), y: r * (0.9 + 0.7 * t) }); }
      b.loft('vine' + c, c % 3 === 1 ? wn : vn, along(pts, [0.2, 0.3, 1], 6, 18), { cap: [true, true] });
      for (let i = pts.length - 10; i < pts.length; i += 3) { const p = pts[i].p, s = (i + c) % 2 ? 1 : -1, d = norm(add(mul(sA, s), [0, 0, 0.5])); b.loft(`vl${c}${i}`, lf, [0, 0.3, 0.7, 1].map((t, j) => [-1, 0, 1].map((v) => add(add(p, mul(d, t * 17)), add(mul(dir, v * [0.5, 5.4, 4.2, 0.2][j]), [0, 0, -t * t * 5 + (v ? 0 : 0.8)])))), { open: true, dk: (_i, j) => (j ? -0.05 : 0.06) }); }
    }
  }
  // THE TRUNK HE CUTS: bark, the cut in it raw and bleeding sawdust, a wedge open on the side it will fall to
  if (q.trunk) {
    const ms: number = b.stuff({ ramp: MOSS, lift: 0.06 }), bk = b.stuff({ ramp: BARK, lift: 0.06, gain: 1.25, edge: true, paint: (u, v, _t, p0) => { const p = mul(p0, 1 / k), x = v * 22 + (vnoise([p[0], p[1], p[2] * 0.35], 5, 5) - 0.5) * 1.6, c1 = Math.floor(x), g = mod(p[2] / 26 + hash(c1, 2, 6) * 3, 1), m = vnoise(p, 13, 9) * 0.6 + vnoise(p, 4, 10) * 0.4; if (m > 0.6) return [ms, _t]; return mod(x, 1) < 0.22 ? -1 : g < 0.05 ? -2 : hash(c1, Math.floor(p[2] / 26 + hash(c1, 2, 6) * 3), 4) > 0.66 ? 1 : 0; } }), raw = b.stuff({ ramp: RAW, lift: 0.08, paint: (_u, _v, _t, p0) => (vnoise([p0[0] / k, p0[1] / k * 0.3, p0[2] / k * 3], 3, 6) < 0.36 ? -1 : 0) });
    const R = 21, zc = 36, c = q.trunk, A = q.lean * D, top = (p: V3): V3 => { const x = p[0] - c[0] - R, z = p[2] - zc; return [c[0] + R + x * Math.cos(A) + z * Math.sin(A), p[1], zc - x * Math.sin(A) + z * Math.cos(A)]; }, rg = (z: number, r: number): V3[] => ring([c[0], c[1], z], [r, 0, 0], [0, r, 0], 16, (d) => 1 + 0.05 * Math.sin(d * D * 7)), gap = 2.2;
    b.loft('stump', bk, [rg(0, R * 1.35), rg(8, R * 1.1), rg(zc - gap, R)], {}); b.loft('stumpt', raw, [rg(zc - gap, R * 0.97), ring([c[0], c[1], zc - gap], [0.1, 0, 0], [0, 0.1, 0], 16)], {});
    b.loft('trunk', bk, [rg(zc + gap, R), rg(80, R * 0.97), rg(150, R * 0.94), rg(330, R * 0.9)].map((r) => r.map(top)), {}); b.loft('trunkt', raw, [rg(zc + gap, R * 0.97), ring([c[0], c[1], zc + gap], [0.1, 0, 0], [0, 0.1, 0], 16)].map((r) => r.map(top)), {});
    // (what still holds it, on the far side; less with every stroke)
    if (q.cut < 1) b.loft('holds', raw, [zc - gap, zc + gap].map((z) => ring([c[0] + R * (0.1 + q.cut * 0.7), c[1], z], [R * (1 - q.cut) * 0.9, 0, 0], [0, R * 0.8 * (1.2 - q.cut), 0], 10)), {}); else for (let i = 0; i < 9; i++) limb(b, 'tear' + i, raw, [[c[0] + R * 0.6 + hash(i, 1, 3) * 7, c[1] - 12 + i * 3, zc - gap - 1], [c[0] + R * 0.6 + hash(i, 1, 3) * 7, c[1] - 12 + i * 3, zc + 3 + hash(i, 2, 3) * 12]], [1.8, 0.3], 4);
  }
  marks.tip = mul(saw(0.98), k); marks.chest = mul(J.chest.to([0, 0, 42]), k);
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [mul(t.p[0], k), mul(t.p[1], k), mul(t.p[2], k)] }; }); void seg; void TAU;
  return b;
}
