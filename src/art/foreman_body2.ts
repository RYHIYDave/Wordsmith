// THE FOREMAN'S BODY FOR HIS FIGHT: the man of jungle_foreman_anew.ts (his yes stands: bulk, face, colours), without his saw: the game bends and paints that itself
// (godot/scripts/jungle/foreman_gear.gd), so that it is one length always, rings, and points where it strikes. What is new on him: the same work gloves as the pair on
// the far grip, laced; his hair short and wet, tied back with a bit of cord, his ears seen. Numbers of a pose: Body; his moves: foreman_moves2.ts.
import { Solid7, along, ramp7, ring } from './anew_solid';
import type { Stuff } from './anew_solid';
import { limb } from './herd_folk_small';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { D, TAU, dot3, hash, jointsOf, len3, lerp3, mod, seg, vnoise } from './jungle_kit';
import type { Canvas, Frame, ManPose, Seg } from './jungle_kit';

const F: Frame = { hipU: 28, hipOut: 5.4, thigh: 18, shin: 17.2, waist: [0, 0, 31], shoulder: [0, 13.4, 47], neck: [2, 0, 50], armUp: 15, armFore: 14.6 };
/** The blade along its own bend: the same in every pose. */
export const ARC = 116;
const LINEN = ramp7('#271a40', '#51395a', '#86686e', '#ba9a80', '#dfc49a', '#f5e4ba', '#fffae6');
const DENIM = ramp7('#120f2c', '#242448', '#3c3f66', '#5a6086', '#8088a4', '#b0b4c0', '#e2dcd4');
const HIDE = ramp7('#120820', '#26112a', '#401d2c', '#64302c', '#8c4a32', '#ba7642', '#e8b270');
const BOOT = ramp7('#120a22', '#271832', '#43293a', '#664240', '#8e644c', '#ba9064', '#e6c492');
const SKIN = ramp7('#331832', '#62303e', '#94524a', '#c07c5e', '#dea47a', '#f3c89e', '#ffecd0');
const GREY = ramp7('#1c1832', '#3a3450', '#625c72', '#8e8890', '#bab4ae', '#dcd8cc', '#fbf8ee');
const WET = ramp7('#1a1428', '#2e2436', '#4a3e4a', '#6c5e62', '#938682', '#bcb2a6', '#e4dccc');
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

export interface Body {
  hip: V3; hips: V3; chest: V3; head: V3; handR: V3; handL: V3; footR: V3; footL: V3; toeR: number; toeL: number; outR: number; outL: number; elbowR: V3; elbowL: V3;
  /** 1: his left hand is on the near grip too; 2: it has the far one; 0: free. */
  left: number;
  /** The near grip's own way (the peg his hands are round); `held` 0: he has nothing in his hand. */
  peg: V3; held: number;
  /** A hand whose glove has come off. */
  bareR: number; bareL: number;
}
export const BODYC: Canvas = { w: 460, h: 380, ax: 230, ay: 250 };
export const K = 2.52;
/** Where the last one built had his fist on the near grip, and his chest. */
export const at2 = { grip: [0, 0, 0] as V3, chest: [0, 0, 0] as V3 };

/** A hand closed round wood: the heel of it behind (fw is the way the knuckles go), four fingers over and round, the thumb across them from the other side. */
export function grip(b: Solid7, n: string, m: number, c: V3, hold: V3, fw: V3, sde: V3, r: number): void {
  const at = (h: number, f: number, s: number): V3 => add(c, mul(add(add(mul(hold, h), mul(fw, f)), mul(sde, s)), r));
  b.loft('palm' + n, m, [[-4.6, 0.8], [-3.4, 1], [3.4, 1], [4.6, 0.8]].map(([h, w]) => [[-4.4, -1.6], [-4.4, 1.6], [-1.6, 3.6 * w], [1.6, 3.2 * w], [1.6, 1.4], [-1.4, -3 * w]].map(([f, s]) => at(h, f, s))), { cap: [true, true] });
  for (let i = 0; i < 4; i++) { const h = (i - 1.5) * 2.3, k = [0, 0.35, 0.3, -0.2][i]; limb(b, `fg${n}${i}`, m, [at(h, -0.6, 3), at(h, 2.6 + k, 2.4), at(h, 3.4 + k, -0.8), at(h * 0.96, 0.8, -3.3), at(h * 0.92, -1.2, -2.6)], [1.2 * r, 1.4 * r, 1.35 * r, 1.2 * r, 0.8 * r], 6); }
  limb(b, 'th' + n, m, [at(3.6, -3.4, -1), at(4, -1, -4), at(2.4, 1.8, -4.6), at(1, 3.2, -3.8)], [1.7 * r, 1.6 * r, 1.35 * r, 0.8 * r], 6);
}
export function foremanBody(q: Body, k = K): Solid7 {
  const b = new Solid7(), left = Math.round(q.left), peg = norm(q.peg);
  let du = 0;
  du = b.stuff({ ramp: DUST, lift: 0.08 });
  const dusted = (much: number, s: number, own?: Stuff['paint']): NonNullable<Stuff['paint']> => (u, v, t, p0) => { const p = mul(p0, 1 / k); if (t >= 3 && vnoise(p, 3.2, s) * 0.65 + vnoise(p, 1.3, s + 1) * 0.35 + (t - 3) * 0.05 > 0.95 - 0.3 * much) return [du, t]; return own ? own(u, v, t, p) : 0; };
  const shirt = b.stuff({ ramp: LINEN, lift: 0.04, gain: 1.2, edge: true, whole: 8, paint: dusted(0.55, 1, (_u, _v, _t, p) => { const n = vnoise([p[0] + p[2] * 0.4, p[1], p[2] * 0.5], 3.4, 7); return n < 0.27 ? -1 : 0; }) });
  const pants = b.stuff({ ramp: DENIM, lift: 0.02, gain: 1.2, edge: true, whole: 8, paint: dusted(0.3, 2, (_u, _v, _t, p) => (vnoise([p[0], p[1], p[2] * 0.4], 2.6, 8) < 0.26 ? -1 : 0)) });
  const hide = b.stuff({ ramp: HIDE, lift: 0.05, gain: 1.25, edge: true, gloss: 0.94, shine: 1, whole: 6, paint: dusted(0.4, 3, (_u, _v, _t, p) => { const n = Math.abs(vnoise([p[0] * 0.6 + p[2] * 0.5, p[1] * 0.6, p[2] * 0.4], 5, 9) - 0.5); return n < 0.012 ? 2 : n < 0.03 ? -2 : vnoise(p, 6, 10) < 0.3 ? -1 : 0; }) }), dark = b.stuff({ ramp: HIDE, lift: -0.16 });
  const boot = b.stuff({ ramp: BOOT, lift: 0.02, gain: 1.2, edge: true, gloss: 0.93, shine: 1, whole: 5, paint: dusted(0.3, 4) }), rope = b.stuff({ ramp: ROPE, bold: 1.4, paint: (u) => (mod(u * 14, 1) < 0.3 ? -1 : 0) });
  const skin = b.stuff({ ramp: SKIN, least: 1, lift: 0.03, gain: 1.2, whole: 4, paint: (_u, _v, _t, p0) => { const p = mul(p0, 1 / k), s = Math.abs(vnoise([p[0] * 0.5, p[1], p[2] * 0.5], 3.2, 12) - 0.5); return s < 0.012 ? 1 : 0; } });
  const wet = b.stuff({ ramp: WET, lift: -0.02, gain: 0.8, paint: (u, v, t) => { const x = v * 34 + Math.sin(u * 5 + v * 20) * 0.7; return mod(x, 1) < 0.34 ? -1 : hash(Math.floor(x), 3, 8) > 0.8 && t > 2 ? 1 : 0; } }), hair = b.stuff({ ramp: GREY, lift: 0.03, gain: 1.15, edge: true, paint: dusted(0.62, 14, (u, v) => (mod(v * 7 + u * 0.6, 1) < 0.24 ? -1 : 0)) }), iron = b.stuff({ ramp: IRON, gloss: 0.86, shine: 2 }), wood = b.stuff({ ramp: HAFT, lift: 0.05 });
  const eye = b.stuff({ ramp: BURN, lift: 0.5, bold: 2 }), pit = b.stuff({ ramp: SKIN, lift: -0.42 });
  const glove = b.stuff({ ramp: GLOVE, lift: 0.03, gain: 1.2, edge: true, whole: 4, paint: (_u, _v, _t, p) => (vnoise(mul(p, 1 / k), 2, 31) < 0.28 ? -1 : 0) });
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
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s], a = norm(sub(fist, elbow)), wrist = add(fist, mul(a, -3.6)), y = s === 'L' ? 1 : -1;
    b.ball('delt' + s, shirt, lerp3(top, elbow, 0.06), [7.2, 0, 0], [0, 7, 0], [0, 0, 7.4], 5, 9);
    b.loft('arm' + s, shirt, along([{ p: top, x: 7, y: 6.6 }, { p: lerp3(top, elbow, 0.4), x: 7, y: 6.4 }, { p: lerp3(top, elbow, 0.78), x: 6, y: 5.6 }], [0, 0, 1], 8, 22), { cap: [true, true], dk: (i, j) => (hash(i, j, y + 5) - 0.5) * 0.09 });
    for (const v of [0.66, 0.8]) b.loft(`roll${s}${v}`, shirt, along([{ p: lerp3(top, elbow, v), x: 7 - v, y: 6.7 - v }, { p: lerp3(top, elbow, v + 0.13), x: 6.7 - v, y: 6.4 - v }], [0, 0, 1], 8, 22), { cap: [true, true], dk: () => (v > 0.7 ? 0.06 : -0.02) });
    b.loft('fore' + s, skin, along([{ p: lerp3(top, elbow, 0.86), x: 5, y: 4.8 }, { p: elbow, x: 5.2, y: 5 }, { p: lerp3(elbow, wrist, 0.32), x: 5.9, y: 5.2 }, { p: lerp3(elbow, wrist, 0.7), x: 4.5, y: 4 }, { p: wrist, x: 3.6, y: 3.2 }], [0, 0, 1], 8, 22), { cap: [true, true] });
    if ((s === 'R' ? q.bareR : q.bareL) > 0.5) b.loft('band' + s, hide, along([{ p: lerp3(elbow, wrist, 0.66), x: 5.1, y: 4.7 }, { p: lerp3(elbow, wrist, 0.98), x: 4.3, y: 4 }], [0, 0, 1], 8, 22), { cap: [true, true] });
    const far = s === 'L' && left === 2, hold = s === 'R' || left === 1 ? peg : far ? [0.98, 0, 0.18] as V3 : norm(cross(a, [0.2, 0.3, 1]), [0, 1, 0]);
    const fw = norm(sub(a, mul(hold, dot3(a, hold))), [0, 0, 1]), sde = cross(hold, fw);
    const bare = (s === 'R' ? q.bareR : q.bareL) > 0.5; grip(b, s, bare ? skin : glove, fist, hold, fw, sde, 1.12);
    // (the glove's stiff cuff over his wrist, and the lace round it: as the other man's)
    if (!bare) {
      b.loft('gcuff' + s, glove, along([{ p: lerp3(elbow, wrist, 0.5), x: 5.9, y: 5.5 }, { p: lerp3(elbow, wrist, 0.74), x: 5, y: 4.7 }, { p: add(wrist, mul(a, 1.4)), x: 4.1, y: 3.8 }], [0, 0, 1], 8, 22, (i, d) => (i === 0 ? 1 + 0.06 * Math.sin(d * D * 3) : 1)), { cap: [true, true] });
      b.loft('gl' + s, rope, along([{ p: lerp3(elbow, wrist, 0.86), x: 5, y: 4.7 }, { p: lerp3(elbow, wrist, 0.98), x: 4.8, y: 4.5 }], [0, 0, 1], 8, 22), {});
    }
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
    blk('ear' + e, skin, H, [1.2, e * 7.2, 59.6], [1.8, 1.1, 2.7], 0.06); blk('earh' + e, pit, H, [1.5, e * 8.3, 59.5], [0.8, 0.2, 1.3]);
  }
  b.loft('nose', skin, [[9, 0, 63, 0.8], [11, 0.4, 60.6, 1.2], [12.4, 0.2, 57.8, 1.6], [10.4, 0, 56.6, 1.4]].map(([f, l, u, r]) => [[0, -r], [r * 0.9, -r * 0.35], [r * 0.9, r * 0.35], [0, r]].map(([x, y]) => H.to([f + x, l + y, u]))), { open: true, dk: (_i, j) => [-0.05, 0.05, -0.02][j] });
  // (hair: short, wet, combed back flat with his fingers, the ears free; at the nape a stub of a tail with a bit of cord round it)
  b.loft('hair', wet, [hr(-2.4, 57.2, 4.9, 5.6, 16, 0.12), hr(-1.5, 60.4, 6.1, 6.4, 16, 0.08), hr(-0.6, 63.6, 7.2, 7, 16, 0.08), hr(0, 66.4, 6.8, 6.5, 16, 0.08), hr(-0.3, 68.9, 5.1, 4.8, 16, 0.1), hr(-0.8, 70.2, 2.4, 2.2, 16)], { cap: [true, true], dk: (i, j) => (hash(j, i, 21) - 0.5) * 0.06 });
  // (locks of it hang free: over the brow, behind the ears, on the neck)
  for (const [a, c, e, r] of [[[6.4, -3.4, 66.6], [8.6, -4.4, 64.6], [8.5, -5, 62.4], 1.5], [[6.8, 0.6, 67.2], [9, 0.2, 65.6], [9.2, 1.4, 63.6], 1.5], [[6.2, 4, 66.6], [8.2, 5, 64.8], [7.8, 5.8, 62.6], 1.4], [[-1.6, 7, 62], [-2.6, 7.6, 58.6], [-2.4, 7.2, 55.2], 1.7], [[-1.6, -7, 62], [-2.6, -7.6, 58.6], [-2.4, -7.2, 55.2], 1.7], [[-6.4, 3.4, 61], [-7.6, 4, 57.4], [-7, 4.2, 54], 1.7], [[-6.4, -3.4, 61], [-7.6, -4, 57.4], [-7, -4.4, 54.6], 1.7]] as const) limb(b, 'lock' + a[1] + a[0], wet, [H.to(a as unknown as V3), H.to(c as unknown as V3), H.to(e as unknown as V3)], [r, r * 0.95, 0.3], 5);
  limb(b, 'tail', wet, [H.to([-6.6, 0, 61]), H.to([-9.4, 0.3, 58.4]), H.to([-10.6, 0.5, 54.6]), H.to([-9.8, 0.8, 50.4])], [2.4, 1.7, 2.5, 0.5], 6);
  limb(b, 'cord', rope, [H.to([-8.6, 0.2, 59.6]), H.to([-9.8, 0.35, 57.6])], [2.3, 2.3], 7);
  // (the beard: seven hanks from ear to ear, the middle ones to his breastbone; they hang, whatever his head does)
  const dn = (p: V3, w: V3): V3 => add(H.to(p), add(mul(H.way(w), 0.55), [0, 0, w[2] * 0.42]));
  for (const [f, l, u, r, len] of [[3, -6.6, 57.6, 2.2, 7], [6.4, -5, 55.4, 2.7, 10], [8.8, -2.6, 54.2, 2.9, 14], [9.8, 0.2, 53.8, 3.1, 17], [8.8, 2.8, 54.2, 2.9, 14.5], [6.4, 5, 55.4, 2.7, 10], [3, 6.6, 57.6, 2.2, 7]] as const) limb(b, 'beard' + l, hair, [H.to([f - 0.6, l, u + 1.6]), dn([f + 1.2, l * 1.02, u - 1], [0.4, 0, -len * 0.3]), dn([f + 0.8, l * 0.9, u - 1], [0.2, 0, -len * 0.7]), dn([f - 0.4, l * 0.7, u - 1], [-0.6, 0, -len])], [r, r * 1.12, r * 0.85, 0.4], 6);
  for (const e of [1, -1]) limb(b, 'tash' + e, hair, [H.to([11, e * 0.6, 56]), H.to([10.8, e * 3.2, 54.8]), H.to([9, e * 5.6, 51.8])], [1.4, 1.7, 0.4], 5);

  if (q.held > 0.5) limb(b, 'peg0', wood, [add(J.arm.R.fist, mul(peg, -6)), add(J.arm.R.fist, mul(peg, left === 1 ? 12.5 : 8))], [1.7, 1.5], 6);
  at2.grip = add(J.arm.R.fist, mul(peg, left === 1 ? 3 : 0)); at2.chest = J.chest.to([0, 0, 42]);
  b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [mul(t.p[0], k), mul(t.p[1], k), mul(t.p[2], k)] }; }); void seg; void TAU;
  return b;
}
