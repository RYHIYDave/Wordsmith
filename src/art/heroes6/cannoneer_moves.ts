// THE CANNONEER'S MOVES (the six new heroes, his part): bones and gun by keys, thirty pictures a second (art/heroes6/cannoneer_rig.ts). x is the way he
// faces, y to his left; the gun's own numbers beside them. He weighs what three men weigh and his gun a fourth: every move begins in his feet and seat,
// goes through the belly and the back, and the iron comes last; then the shot throws all of it the other way.
import type { CnMove, K, Pose } from './cannoneer_rig';
import { toes } from './cannoneer_rig';

const L = (x: number, y: number, z = 0, up = 0, turn = 16, knee = 14): Pose => ({ lfx: x, lfy: y, lfz: z + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -34, knee = -26): Pose => ({ rfx: x, rfy: y, rfz: z + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
/** The gun: its tiller from the middle of his chest; its way (round to his left, and up); its roll. */
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 0 });
/** The same standing on the floor's own measure. */
const GF = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 1, gl: 0 });
/** The same by his chest's own ways. */
const GL = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 1 });
/** His right foot turning on its ball where the first shot's kick set it down. */
const BR = (up: number, turn: number): Pose => { const c = Math.cos((up * Math.PI) / 180) * 7.4, a = (turn * Math.PI) / 180; return R(-13.3 - Math.cos(a) * c, -10.4 - Math.sin(a) * c, 0, up, turn, turn); };
const at = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
/** A free hand, from the middle of his chest; open, its palm this way, or a fist. */
const lh = (lx: number, ly: number, lz: number, lp: Pose['lp'] = null): Pose => ({ l: 'free', lx, ly, lz, lp });
const rh = (rx: number, ry: number, rz: number, rp: Pose['rp'] = null): Pose => ({ r: 'free', rx, ry, rz, rp });
const cos = (a: number): number => Math.cos((a * Math.PI) / 180), sin = (a: number): number => Math.sin((a * Math.PI) / 180);

/** HOW HE STANDS: planted wide, belly out, leaning back against what he carries; the gun lies across him in both hands like a cask of ale. */
const HOLD_G = G(18, -15, -13, 82, 7, 175);
export const CN_REST: Pose = {
  ...L(8, 2), ...R(-8, -2), pz: -1.6, px: -1, yaw: -10, twist: -2, pitch: -6, bend: -3, faceTurn: 4, faceUp: 0, ...HOLD_G, l: 'under', r: 'gun', le: 0, re: 0, em: 0.35,
};
/** He, once round to his right (the same pose, its turns said a whole turn on). */
const round = (p: Pose, d = -360): Pose => ({ ...p, yaw: (p.yaw ?? 0) + d, faceTurn: (p.faceTurn ?? 0) + d, gaz: (p.gaz ?? 0) + d, lft: (p.lft ?? 0) + d, lk: (p.lk ?? 0) + d, rft: (p.rft ?? 0) + d, rk: (p.rk ?? 0) + d });
/** The gun carried on his right shoulder, its mouth up behind him. */
/** (told as pointing the way he faces and past upright, so that on its way there it is tipped up and over, never swung round before him) */
const ON_SHOULDER = G(12.5, -15.5, 3, 6, 144, 180);

// ---------------------------------------------------------------------------------------------
// THE TAP: three shots. Each kick throws him back a step and he makes the next one out of it.
/** ONE, FROM THE RIGHT: the gun under his right arm, his seat sunk behind it, hip and shoulder thrown in. */
const C1: Pose = { ...L(6, 3, 0, 0, 10, 10), ...R(-17, -4, 0, 0, -60, -44), px: -10, pz: -8, yaw: -46, twist: -14, pitch: -4, bend: 2, ...G(0, -21, 1, -12, 27, 0), em: 0.5 };
const TAP1: CnMove = {
  name: 'tap1', n: 22, hit: 7, chain: 16, keys: [
    at(0),
    at(1.5, { ...L(8, 2, 2), ...R(-10, -2.5, 2.4, 0, -48, -36), px: -5, pz: -5, yaw: -34, twist: -10, pitch: -7, ...G(6, -19, -5, 40, 6, 28), em: 0.6 }),
    at(4.6, { ...L(9, 2, 5, -10, 6, 8), ...R(-13, -3, 0, 0, -64, -48), px: -11, pz: -8, yaw: -60, twist: -24, pitch: -10, bend: -4, side: 6, ...G(-10, -20, 3, 3, -3, 0), em: 0.85 }),
    at(6, { ...L(11, 2, 5, -10, 5, 8), ...R(-13, -3, 0, 8, -60, -44), px: -10, pz: -8.4, yaw: -58, twist: -26, pitch: -8, bend: -4, side: 6, ...G(-11, -20, 3.4, 3, -2, 0), em: 1 }),
    at(7, { ...L(22, 2, 0, 0, 4, 6), ...R(-12, -3, 0, 34, -34, -22), px: 14, pz: -6, yaw: -20, twist: -4, pitch: 9, bend: 6, ...G(3, -19, 7, 0, 3, 0), em: 1 }),
    at(8, { ...L(22, 2, 0, -10, 4, 6), ...R(-12, -3, 0, 20, -40, -28), px: 4, pz: -5, yaw: -30, twist: -14, pitch: -4, bend: -8, faceUp: -6, ...G(-3, -20, 3, 4, 10, 0), em: 0.7 }),
    at(9, { ...L(19, 2, 4, -22, 6, 8), ...R(-16, -3, 3, 0, -54, -40), px: -5, pz: -4, yaw: -50, twist: -24, pitch: -13, bend: -10, faceUp: -8, ...G(-7, -21, 3, 8, 22, 0) }),
    at(11, { ...L(12, 3, 5, -18, 8, 10), ...R(-25, -4, 0, 0, -62, -46), px: -14, pz: -7, yaw: -56, twist: -24, pitch: -14, bend: -6, faceUp: -4, ...G(-6, -22, -1, 2, 24, 0) }),
    at(13, { ...L(6, 3, 0, 0, 10, 10), ...R(-25, -4, 0, 0, -62, -46), px: -15, pz: -10.5, yaw: -54, twist: -18, pitch: -6, bend: 2, ...G(-2, -22, 1, -8, 27, 0) }),
    at(14.4, C1, { ...R(-21, -4, 3, 6, -60, -44), px: -13, pz: -9.4 }),
    at(16, C1),
    at(19.2, { ...L(8, 2.5, 0, 0, 14, 12), ...R(-12, -3, 2, 6, -46, -34), px: -4, pz: -4, yaw: -26, twist: -6, pitch: -5, ...G(13, -19, -11, 46, 8, 90) }),
    at(22),
  ],
};
/** TWO, FROM THE LEFT: the kick has his right shoulder; he goes with it, right round on his heel, the gun flung out before him, and it speaks as it comes round. */
const turn = (h: number, rel: number, el: number, lean: number, deep: number, out = 0): Pose => {
  // (`h`: the way his chest looks; the gun before it, pointing `rel` to his left of that; he hangs back from it)
  const x = 19.5 + out, y = -12.5;
  return { yaw: h + 14, twist: -14, pitch: -lean * cos(h), roll: lean * sin(h), px: -8 - cos(h) * 4, py: -sin(h) * 4, pz: -deep, ...G(x * cos(h) - y * sin(h), x * sin(h) + y * cos(h), -3, h + rel, el, 40) };
};
const C2: Pose = round({ ...L(9, 2, 0, 0, 10, 12), ...R(-15, -3, 0, 0, -50, -36), px: -9, pz: -8.5, yaw: -20, twist: -8, pitch: 0, bend: 4, faceTurn: 0, ...G(13, -16, -3, 26, 10, 30), em: 0.5 });
const TAP2: CnMove = {
  name: 'tap2', n: 22, hit: 8, chain: 16, keys: [
    at(0, C1),
    at(2.6, turn(-128, 52, 4, 8, 9), { ...L(0, -2, 5, 0, -80, -80), ...BR(24, -130), faceTurn: -60, em: 0.7 }),
    at(5, turn(-222, 74, 2, 12, 9.5, 2), { ...L(-16, -8, 4, 0, -190, -190), ...BR(26, -230), faceTurn: -270, em: 0.85 }),
    at(7, turn(-318, 78, 2, 10, 9, 2), { ...L(4, 0, 6, 0, -330, -330), ...BR(28, -350), rfz: 5, px: -2, faceTurn: -352, em: 1 }),
    at(8, round({ ...L(20, 2, 0, 0, 0, 4), ...R(-12, -2, 0, 36, -20, -14), px: 14, pz: -7, yaw: 0, twist: -20, pitch: 6, bend: 8, side: 6, faceTurn: 0, ...G(6, -17, 6, 0, 3, 20), em: 1 })),
    at(9, round({ ...L(20, 2, 0, -12, 0, 4), ...R(-12, -2, 0, 16, -30, -20), px: 3, pz: -5, yaw: -14, twist: -24, pitch: -6, bend: -8, side: 8, faceTurn: 0, ...G(6, -18, 3, -6, 14, 20), em: 0.7 })),
    at(10, round({ ...L(17, 2, 4, -18, 2, 5), ...R(-17, -3, 3.4, 6, -40, -28), px: -5, pz: -4.6, yaw: -26, twist: -26, pitch: -12, bend: -10, side: 7, faceTurn: 0, faceUp: -4, ...G(4, -19, 3, -11, 24, 20), em: 0.6 })),
    at(11, round({ ...L(13, 2, 5, -20, 4, 6), ...R(-22, -3, 0, 0, -50, -36), px: -11, pz: -5, yaw: -34, twist: -28, pitch: -15, bend: -10, side: 6, faceTurn: 0, faceUp: -6, ...G(4, -19, 3, -14, 32, 20), em: 0.6 })),
    at(13, round({ ...L(8, 2, 0, 0, 8, 10), ...R(-22, -3, 0, 0, -52, -38), px: -13, pz: -10.5, yaw: -30, twist: -18, pitch: -5, bend: 3, faceTurn: 0, ...G(8, -18, -1, 4, 18, 24), em: 0.5 })),
    at(14.6, C2, { rfx: -19, rfz: 3, rfp: 4, px: -11, pz: -9 }),
    at(16, C2),
    at(19, round({ ...L(8, 2, 0, 0, 14, 12), ...R(-11, -2, 2, 6, -44, -32), px: -4, pz: -4, yaw: -14, pitch: -4, ...G(17, -16, -11.5, 62, 9, 130) })),
    at(22, round(CN_REST)),
  ],
};
/** THREE, FROM THE CHEST: he drops behind it, and leaps: both feet off the floor, both arms out, the gun before his breast; and it throws him back whole. */
const TAP3: CnMove = {
  name: 'tap3', n: 22, hit: 8, chain: 17, keys: [
    at(0, { ...C2, ...round(C2, 360) }),
    at(2, { ...round(C2, 360), ...L(8, 1.5, 0, 0, 12, 14), ...R(-12, -2.5, 2.6, 8, -36, -28), px: -8.4, pz: -11, pitch: 5, bend: 10, em: 0.7 }),
    at(5, { ...L(6, 1, 0, 0, 14, 16), ...R(-9, -2, 0, 20, -20, -18), px: -7, pz: -13, yaw: -20, twist: -6, pitch: 10, bend: 16, faceUp: 6, ...G(13, -11, 2, 8, 6, 20), em: 0.9 }),
    at(7, { ...L(8, 1, 0, 12, 12, 14), ...R(-9, -2, 0, 34, -18, -14), px: -8, pz: -13, yaw: -26, twist: -10, pitch: 12, bend: 18, faceUp: 8, ...G(11.5, -12, 2, 6, 4, 16), em: 1 }),
    at(8, { ...L(14, 1, 7, 34, 6, 10), ...R(-16, -2, 8, 56, -14, -8), px: 17, pz: 5, yaw: -26, twist: -12, pitch: 10, bend: 4, faceUp: 0, ...G(13.5, -13, 4, 0, 2, 10), em: 1 }),
    at(9, { ...L(17, 1, 11, 10, 6, 10), ...R(-6, -2, 9, 30, -14, -8), px: 5, pz: 7, yaw: -24, twist: -12, pitch: -8, bend: -10, faceUp: -4, ...G(9, -15, 3, 2, 10, 10), em: 0.7 }),
    at(11, { ...L(14, 2, 13, -26, 8, 12), ...R(2, -2, 9, -14, -20, -14), px: -8, pz: 4, yaw: -26, twist: -12, pitch: -22, bend: -12, faceUp: -8, ...G(8, -17, 4, 4, 30, 14) }),
    at(13, { ...L(6, 2, 3, -20, 12, 14), ...R(-16, -3, 0, 0, -40, -30), px: -15, pz: -5, yaw: -24, twist: -8, pitch: -13, bend: -4, ...G(10, -17, 0, 12, 22, 20) }),
    at(14.4, { ...L(3, 2, 0, 0, 14, 16), ...R(-18, -3, 0, 0, -44, -34), px: -14, pz: -13, yaw: -20, twist: -4, pitch: 2, bend: 10, faceUp: -4, ...G(13, -15, -4, 26, 12, 30) }),
    at(17, { ...L(4, 2, 0, 0, 14, 16), ...R(-15, -3, 0, 0, -42, -32), px: -7, pz: -7, yaw: -16, pitch: -3, bend: 2, ...G(17, -15, -11, 60, 9, 120), em: 0.4 }),
    at(19, { ...L(5, 2, 0, 0, 14, 15), ...R(-12.6, -2.5, 2.4, 4, -39, -30), px: -5, pz: -5, yaw: -13, ...G(17.6, -15, -12, 72, 8, 155) }),
    at(20.4, { ...L(6, 2, 1.6, 0, 15, 15), ...R(-9, -2, 0, 0, -36, -28), px: -3, pz: -3.4 }),
    at(22),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE HOLD: the gun stamped on its butt at his right side; a barrel as high as his belt fetched round from behind him in both arms, he leaning back under it, and down it goes with a
// thump; one slap on its lid. (`kf`: all of it on the floor's measure; from picture 13 the game draws the barrel, at BARREL_AT, as it was in his arms)
export const BARREL_AT = [29, 9] as const;
const BY_HIM = GF(-9, -24, 6.2, 0, 84, 0);
const K = (kx: number, ky: number, kz: number, kaz = 0, kel = 90): Pose => ({ k: 1, kf: 1, kx, ky, kz, kaz, kel });
const ARMS = (cl: number, cr: number, cz: number, crz = cz): Pose => ({ l: 'cask', r: 'cask', cl, cr, cz, crz });
const DOWN: Pose = { ...BY_HIM, ...L(9, 7, 0, 0, 40, 40), ...R(-9, -3, 0, 14, -34, -30), px: 3, pz: -12, yaw: 6, twist: 8, pitch: 12, bend: 20, faceTurn: 6, faceUp: -10, less: 1 };
const HOLD: CnMove = {
  name: 'hold', n: 25, hit: 10, keys: [
    at(0),
    at(2.5, { ...BY_HIM, ...L(8, 3), ...R(-9, -3), px: -1, pz: -4, yaw: 4, twist: 6, pitch: 0, bend: 6, faceTurn: 10, r: 'gun', ru: 26, rv: 6, rw: 0, ...lh(2, 20, -8, [0, 0, -1]) }),
    at(4, { ...BY_HIM, ...L(6, 6, 0, 0, 50, 46), ...R(-9, -4, 0, 10, 0, 0), px: -2, pz: -10, yaw: 52, twist: 38, pitch: 12, bend: 17, faceTurn: 20, less: 1, ...K(-6, 22.8, 20, 90, 87), ...ARMS(82, 82, 4) }),
    at(6.5, { ...BY_HIM, ...L(9, 7, 0, 0, 50, 46), ...R(-9, -4, 0, 8, -10, -8), px: -3, pz: -7, yaw: 42, twist: 22, pitch: -9, bend: -7, faceTurn: 6, less: 1, ...K(9.4, 20.6, 27.5, 240, 84), ...ARMS(78, 78, 4) }),
    at(8.5, { ...BY_HIM, ...L(9, 7, 0, 0, 40, 40), ...R(-9, -4, 0, 0, -26, -22), px: -4, pz: -7, yaw: 14, twist: 10, pitch: -11, bend: -8, faceTurn: 4, less: 1, ...K(18.2, 9.8, 27, 205, 83), ...ARMS(78, 78, 4) }),
    at(10, { ...DOWN, ...K(BARREL_AT[0], BARREL_AT[1], 14), ...ARMS(84, 84, 2), kl: 0.01 }),
    at(11, { ...DOWN, pz: -14, bend: 24, ...K(BARREL_AT[0], BARREL_AT[1], 14), ...ARMS(84, 84, 4), kl: 0.02 }),
    at(12, { ...DOWN, pz: -9, pitch: 4, bend: 8, ...K(BARREL_AT[0], BARREL_AT[1], 14), l: 'cask', cl: 84, cz: 7, ...rh(20, -4, 12, [0, 0, -1]), kl: 0.03 }),
    at(13, { ...DOWN, pz: -11, pitch: 14, bend: 16, l: 'cask', cl: 84, cz: 7, ...K(BARREL_AT[0], BARREL_AT[1], 14), k: 0, r: 'floor', rx: 27, ry: 7, rz: 30, rp: [0, 0, -1] }),
    at(15, { ...DOWN, pz: -7, pitch: 0, bend: 6, less: 1, ...lh(16, 14, -8, [0.6, 0, -0.8]), ...rh(17, -9, 0, [0, 0, -1]) }),
    at(18, { ...BY_HIM, ...L(8, 3), ...R(-9, -3), px: -1, pz: -4, yaw: -6, twist: -2, pitch: 0, bend: 6, less: 1, r: 'gun', ru: 24, rv: 6, rw: 0, ...lh(13, 8, -6) }),
    at(21.5, { px: -1, pz: -3, pitch: -4, bend: 0, less: 1, ...G(17, -15, -8, 60, 50, 178), ...lh(17, 6, -4) }),
    at(25, { less: 1 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE ROLL: over his left shoulder, the gun hugged to his chest: a cask going down a ramp. Nine pictures over, four up out of it.
const HUG = GL(18, -14.5, 1, 86, 6, 175);
function over(f: number, a: number, high: number, tuck: number, x = 0): K {
  // (`a`: how far over he has gone; `high`: how high the middle of him is; `tuck`: how far his legs are drawn in)
  const t = a + 24, c: V2 = [sin(t) * 10, cos(t) * 10], px = x - c[0], pz = high - c[1] - 27.2;
  const foot = (fw: number, dn: number): V2 => [px + fw * cos(a + 20) - dn * sin(a + 20), pz + 27.2 - fw * sin(a + 20) - dn * cos(a + 20)];
  const [lx, lz] = foot(8 + tuck * 7, 20 - tuck * 9), [rx, rz] = foot(5 + tuck * 7, 21 - tuck * 8);
  return at(f, { px, pz, pitch: a, bend: 24 + tuck * 22, yaw: -14, roll: -14 * sin(Math.min(180, a)), faceUp: -(a + 40 + tuck * 10), faceTurn: 0, ...HUG,
    lfx: lx, lfy: -1, lfz: Math.max(0, lz - 2.8), lfp: a * 0.9, lft: 10, lk: 12, lkUp: -a - 10, rfx: rx, rfy: 1, rfz: Math.max(0, rz - 2.8), rfp: a * 0.9, rft: -10, rk: -12, rkUp: -a - 10 });
}
type V2 = [number, number];
const ROLL: CnMove = {
  name: 'roll', n: 13, local: true, ground: 'on', keys: [
    at(0),
    over(1, 40, 25, 0.3, 4), over(2, 88, 20, 0.8, 4), over(3, 132, 18.5, 1, 2), over(4, 178, 19, 1, 0), over(5, 224, 19, 1, 0), over(6, 268, 18.5, 1, 0), over(7, 306, 20, 0.8, 0),
    at(9, { ...L(10, 2, 0, 0, 16, 16), ...R(-10, -2, 0, 24, -26, -20), px: -2, pz: -14, yaw: -14, pitch: 368, bend: 18, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 384, ...HUG }),
    at(13, { pitch: 354, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE BIG ONE. The butt stamped down, a ball in, and all of him on the rammer: once, twice, three times. Then he crouches behind it and holds on.
const POST = GF(21.5, -1, 6.2, 0, 86, 0);
const OVER_GUN: Pose = { ...POST, l: 'gun', lu: 30, lv: 6.4, ...L(9, 3, 0, 0, 24, 24), ...R(-7, -3, 0, 0, -30, -28), yaw: 0, twist: 0, faceTurn: 0 };
/** On the rammer: how deep its head is, and he with it. */
const down = (dd: number, pz: number, more: Pose = {}): Pose => ({ ...OVER_GUN, px: -0.6, pz, pitch: 13, bend: 20, faceUp: -20, d: 1, dd, l: 'rod', r: 'rod', rh: 29.6, ...more });
const upOn = (dd: number, more: Pose = {}): Pose => ({ ...OVER_GUN, ...L(9, 3, 0, 26, 20, 22), ...R(-7, -3, 0, 30, -24, -24), px: 5, pz: 2, pitch: -5, bend: -8, faceUp: 14, d: 1, dd, l: 'rod', r: 'rod', rh: 12, ...more });
const BIG_IN: CnMove = {
  name: 'big_in', n: 24, hit: 6, keys: [
    at(0),
    at(3.5, { ...L(9, 3, 0, 14, 20, 20), ...R(-7, -3, 0, 16, -30, -28), px: 0, pz: 0, yaw: -4, pitch: -10, bend: -10, faceUp: 10, ...G(17, -6, 2, 30, 78, 40), em: 0.4 }),
    at(6, { ...OVER_GUN, px: 1, pz: -9, pitch: 10, bend: 16, faceUp: 0, em: 0.4 }, { r: 'gun', l: 'gun', ru: 26, rv: -7, rw: 0 }),
    at(8, { ...OVER_GUN, px: 2, pz: -7.6, pitch: 9, bend: 12, faceUp: -8 }, { r: 'gun', l: 'gun', ru: 26, rv: -7, rw: 0 }),
    at(10, { ...OVER_GUN, px: 4, pz: -5, yaw: -10, pitch: 4, bend: 6, faceUp: -10, ...rh(4, -19, -12) }),
    at(12, { ...OVER_GUN, px: 4, pz: -3, pitch: 4, bend: 8, faceUp: -20, ...rh(20, -9, 1), b: 1, bd: 0 }),
    at(13, { ...OVER_GUN, px: 4, pz: -4, pitch: 5, bend: 9, faceUp: -22, ...rh(20, -9, -1), b: 1, bd: 6 }),
    at(15, { ...upOn(2), px: 4, pz: -3, pitch: 0, bend: 4, faceUp: 0, em: 0.45 }),
    at(17.5, upOn(1, { em: 0.45 })),
    at(20, down(15, -5, { em: 0.5 })),
    at(21, down(15.5, -6, { em: 0.5 })),
    at(24, down(15, -4.5, { em: 0.45 })),
  ],
};
const ram = (name: string, wild: number, em: number): CnMove => ({
  name, n: 24, hit: 18, loop: true, keys: [
    at(0, down(15, -4.5, { em })),
    at(5, down(14, -3.5, { em: em + 0.05, bend: 14, faceUp: 6, faceTurn: 10 })),
    at(10, upOn(6 - wild * 3, { em })),
    at(14, upOn(2, { em: em + 0.05 }), wild > 0.5 ? { ...L(9, 3, 7, 30, 20, 22), ...R(-7, -3, 8, 34, -24, -24), pz: 8, px: 6 } : { pz: 3, px: 4 }),
    at(18, down(16 + wild, -6 - wild, { em: em + 0.2, bend: 22 + wild * 2 }), wild > 0.5 ? { ...R(-7, -3, 5, 40, -24, -22) } : {}),
    at(20, down(16 + wild, -7 - wild, { em: em + 0.15, bend: 24 + wild * 2 })),
    at(24, down(15, -4.5, { em })),
  ],
});
const BIG_1 = ram('big_1', 0, 0.5), BIG_2 = ram('big_2', 1, 0.7);
/** Behind it, down on his haunches, his cheek turned away, both hands holding it to the floor. */
const LAID: Pose = { ...GF(5.5, -17, 5.6, 0, 56, 0), ...L(5, 5, 0, 0, 34, 40), ...R(-19, -3, 0, 44, -24, -22), px: -11, pz: -13, yaw: -16, twist: -6, pitch: 6, bend: 14, side: -6, faceTurn: 24, faceUp: -10, faceTilt: -10, ...lh(3, 10, 12, [0, -1, 0]), r: 'gun', ru: 11, rv: 4, rw: 5, em: 1, shut: 1 };
const BIG_3: CnMove = {
  name: 'big_3', n: 16, loop: true, keys: [
    at(0, LAID), at(2, LAID, { px: -11.6, pz: -13.6, bend: 15 }), at(4, LAID, { px: -10.8, pz: -13 }), at(6, LAID, { px: -11.8, pz: -14, bend: 16, faceTurn: 30 }), at(8, LAID, { px: -11, pz: -13.2 }), at(10, LAID, { px: -11.7, pz: -14, bend: 16 }), at(12, LAID, { px: -10.9, pz: -13.1, faceTurn: 27 }), at(14, LAID, { px: -11.6, pz: -13.7 }), at(16, LAID),
  ],
};
/** He, thrown: the gun gone up out of the floor and he behind it, his heels over his head; he comes down on his seat and slides. */
const heels: Pose = { ...L(17, 4, 0.6, -20, 22, 26), ...R(9, -6, 0.6, -18, -26, -30), px: -9, pz: -15, yaw: 16, twist: 10, pitch: -4, bend: 16, side: -10, faceTurn: 0, faceUp: 4, l: 'floor', lx: -15, ly: 25, lz: 3.4, lp: [0, 0, -1], ...G(12, -17, 1, 16, 30, 20), ru: -1.8, rv: 0, rw: 0 };
const BIG_GO: CnMove = {
  name: 'big_go', n: 18, hit: 3, ground: 'up', keys: [
    at(0, LAID),
    at(2, LAID, { px: -13, pz: -16, bend: 22, side: -10, faceTurn: 40, faceUp: -20 }),
    at(3, LAID, { ...GF(4.5, -17, 5.4, 0, 58, 0), px: -13, pz: -14, bend: 10, faceTurn: 30, em: 1 }),
    at(4, { ...L(6, 5, 6, -10, 30, 36), ...R(-14, -3, 4, 30, -24, -22), px: -13, pz: -3, yaw: -18, twist: -10, pitch: -22, bend: -14, faceUp: 6, shut: 1, em: 0.8, l: 'gun', ...G(13, -16, -8, 2, 66, 0), ru: 0, rv: 0, rw: 0 }),
    at(6, { ...L(14, 5, 22, -34, 20, 24), ...R(4, -4, 20, -20, -20, -20), px: -14, pz: 11, yaw: -20, twist: -10, pitch: -46, bend: -18, faceUp: 10, shut: 1, l: 'gun', ...G(13, -14, 3, 6, 84, 0), em: 0.7 }),
    at(9, { ...L(18, 5, 31, -60, 20, 24), ...R(8, -4, 33, -40, -20, -20), px: -15, pz: 11, yaw: -20, twist: -8, pitch: -70, bend: -8, faceUp: 20, l: 'gun', ...G(14, -13, 4, 50, 74, 30), em: 0.5 }),
    at(10.5, { ...L(18, 5, 9, -30, 20, 24), ...R(10, -5, 8, -26, -22, -26), px: -13, pz: -5, yaw: 4, twist: 4, pitch: -30, bend: 6, side: -6, faceUp: 8, ...G(15, -16, 4, 26, 56, 20), l: 'free', lx: -4, ly: 21, lz: -8, lp: [0, 0, -1] }),
    at(11.6, heels, { pz: -16 }), at(13, heels, { pz: -19, bend: 24, pitch: 2, px: -10 }), at(15.5, heels, { pz: -17, bend: 19, px: -7 }), at(18, heels, { px: -8, pz: -15 }),
  ],
};
const BIG_END: CnMove = {
  name: 'big_end', n: 20, keys: [
    at(0, heels, { px: -8, pz: -15 }),
    at(5, heels, { px: -8, pz: -14.4, bend: 18, faceTurn: 28, faceUp: -8, shut: 1 }), at(8, heels, { px: -8, pz: -14, bend: 17, faceTurn: -24, faceUp: -8, shut: 1 }),
    at(12, { ...L(12, 3, 2.4, 0, 20, 22), ...R(0, -4, 0, 0, -30, -30), px: 0, pz: -9, yaw: 0, twist: 2, pitch: 6, bend: 12, faceTurn: 0, l: 'free', lx: 6, ly: 22, lz: -14, ...G(16.5, -16, -8, 50, 14, 110) }),
    at(16, { ...L(9, 2.4, 0, 0, 18, 16), ...R(-6, -3, 2, 0, -32, -28), px: 0, pz: -5, pitch: 0, bend: 5, ...G(18.6, -15, -13.6, 80, 3, 172) }), at(20),
  ],
};

// ---------------------------------------------------------------------------------------------
// STRUCK: it is like hitting a barrel: he rocks, takes one step, and comes back with his jaw out.
const STRUCK_F: CnMove = {
  name: 'struck_f', n: 12, keys: [
    at(0), at(1, { px: -4, pz: -3, pitch: -9, bend: -10, faceUp: -12, ...G(19, -15, -11, 82, 12, 175) }),
    at(3, { ...L(10, 2, 3, -14), ...R(-17, -3, 2, 0, -44, -34), px: -11, pz: -5, yaw: -20, pitch: -14, bend: -14, side: 6, faceUp: 20, faceTilt: 10, ...G(18, -15, -8, 80, 20, 175), shut: 1 }),
    at(5, { ...L(8, 2), ...R(-20, -3, 0, 0, -46, -36), px: -12, pz: -9, yaw: -18, pitch: -4, bend: 0, faceUp: 4, ...G(18.4, -15, -12, 82, 7, 175) }),
    at(8, { ...R(-15, -3, 2, 10, -40, -32), px: -3, pz: -6, pitch: 6, bend: 12, faceUp: -12, ...G(19, -15, -13, 82, 4, 175) }), at(12),
  ],
};
const STRUCK_B: CnMove = {
  name: 'struck_b', n: 12, keys: [
    at(0), at(1, { px: 4, pz: -3, pitch: 0, bend: -12, faceUp: 14 }),
    at(3, { ...L(20, 2, 2, -6), ...R(-8, -2, 0, 34, -30, -22), px: 11, pz: -7, pitch: 12, bend: 18, faceUp: -18, ...G(20, -14.5, -11, 82, 0, 175), shut: 1 }),
    at(5, { ...L(22, 2), ...R(-7, -2, 0, 40, -28, -20), px: 13, pz: -10, pitch: 10, bend: 20, faceUp: -10, ...G(20.5, -14.5, -12, 82, 3, 175) }),
    at(8, { ...L(15, 2, 2, 0), px: 4, pz: -5, yaw: -26, twist: -10, pitch: -4, bend: 0, faceTurn: -50, ...G(16.5, -17, -11.5, 74, 9, 175) }), at(12, {}),
  ],
};
/** HIS FALL: he sits down like a wall coming down; looks at the gun; pats it twice; and tips over sideways. */
const SAT: Pose = { ...L(20, 5, 1.4, -30, 24, 26), ...R(16, -6, 1, -26, -26, -28), px: -7, pz: -20.6, yaw: -8, twist: 0, pitch: -8, bend: 12, ...G(18.5, -14, -5, 82, 3, 175) };
const pat = (dz: number): Pose => ({ ...lh(20, 7, 3 + dz, [0, 0, -1]) });
const FALL: CnMove = {
  name: 'fall', n: 76, local: true, ground: 'up', keys: [
    at(0),
    at(2, { px: -5, pz: -4, pitch: -10, bend: -12, faceUp: 20, shut: 1, ...G(19.5, -15, -10, 82, 12, 175) }),
    at(7, { ...L(12, 3, 0, -12, 18, 18), ...R(-4, -3, 0, 0, -30, -26), px: -9, pz: -8, pitch: -2, bend: 2, faceUp: 6 }),
    at(11, { ...L(16, 4, 0, -18, 22, 22), ...R(4, -4, 0, -6, -28, -28), px: -11, pz: -13, pitch: 0, bend: 6, faceUp: 0, ...G(19, -15, -11, 82, 8, 175) }),
    at(15, SAT, { pz: -21, pitch: -4, bend: 20, faceUp: -14 }),
    at(16.5, SAT, { ...L(20, 5, 6, -44, 24, 26), ...R(16, -6, 5, -40, -26, -28), pz: -20.2, pitch: -14, bend: 10, faceUp: -4 }),
    at(19, SAT), at(26, SAT, { bend: 14, faceUp: -30, faceTurn: 14 }),
    at(32, SAT, { bend: 16, faceUp: -36, faceTurn: 16 }, pat(6)),
    at(35, SAT, { bend: 17, faceUp: -38, faceTurn: 16 }, pat(0)), at(39, SAT, { bend: 16, faceUp: -36, faceTurn: 16 }, pat(6)), at(42, SAT, { bend: 17, faceUp: -38, faceTurn: 16 }, pat(0)),
    at(48, SAT, { bend: 18, faceUp: -30, faceTurn: 6, em: 0.2 }, pat(0)),
    at(53, SAT, { px: -6, py: -3, pz: -19, roll: 22, side: 10, bend: 14, faceUp: -20, faceTilt: 24, shut: 1, em: 0.1 }, pat(0)),
    at(58, { ...L(16, -3, 6, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -14, yaw: -8, twist: 0, roll: 80, side: 6, pitch: 0, bend: 14, faceUp: -10, faceTilt: 80, shut: 1, ...G(29, -10, -9, 88, 0, 60), ...lh(18, 3, 8), ...rh(19, -9, -5, [0, 0, -1]), em: 0 }),
    at(60, { ...L(16, -3, 5, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -15.4, yaw: -8, twist: 0, roll: 84, side: 4, pitch: 0, bend: 14, faceUp: -10, faceTilt: 86, shut: 1, ...G(30, -10, -10, 88, 0, 60), ...lh(18, 3, 6), ...rh(19, -9, -7, [0, 0, -1]), em: 0 }),
    at(76, { ...L(16, -3, 5, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -15.4, yaw: -8, twist: 0, roll: 84, side: 4, pitch: 0, bend: 14, faceUp: -10, faceTilt: 86, shut: 1, ...G(30, -10, -10, 88, 0, 60), ...lh(18, 3, 6), ...rh(19, -9, -7, [0, 0, -1]), em: 0 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// STANDING AND GOING
const STAND: CnMove = { name: 'stand', loop: true, n: 60, keys: [
  at(0), at(14, { pz: -3, bend: 0, gz: -13.9, gel: 5 }), at(30, { px: 1, py: 1.4, pz: -2, yaw: -8, roll: -1.6, side: 2, bend: -4 }), at(44, { px: 0.4, py: 0.8, pz: -3.2, bend: 0, gz: -13.9, gel: 5, faceTurn: -6 }), at(60),
] };
/** (a habit: it slips, and he hitches it up with his belly) */
const STAND_HITCH: CnMove = { name: 'stand_hitch', n: 36, keys: [
  at(0), at(8, { pz: -4.5, bend: 6, pitch: -4, faceUp: -10, gz: -15, gel: 2 }), at(12, { pz: -6, bend: 8, pitch: -4, faceUp: -14, gz: -15.4, gel: 1 }), at(15, { ...L(8, 2, 0, 14), ...R(-8, -2, 0, 16), pz: 1.4, bend: -10, pitch: -8, faceUp: 2, gx: 18, gz: -8, gel: 17 }),
  at(19, { pz: -4.6, bend: 2, gz: -13.8, gel: 5 }), at(25, { pz: -1.8, side: 3, faceTilt: 8 }), at(36),
] };
/** (another: the gun up on his shoulder, and he wipes his brow with the back of his arm) */
const STAND_WIPE: CnMove = { name: 'stand_wipe', n: 56, keys: [
  at(0), at(5, { ...G(16, -16, -3, 44, 72, 178), pz: -3, bend: 0, ...lh(16, 8, -2) }), at(10, ON_SHOULDER, { pz: -2.6, yaw: -6, bend: -2, ...lh(15, 12, -6) }), at(18, ON_SHOULDER, { pz: -1.4, bend: -6, faceUp: 8, faceTurn: 8, ...lh(11, 8, 13), le: -34 }), at(24, ON_SHOULDER, { pz: -1.6, bend: -6, faceUp: 8, faceTurn: -4, ...lh(12, -1, 14), le: -34 }),
  at(30, ON_SHOULDER, { pz: -1.8, bend: -5, faceUp: 6, faceTurn: 10, ...lh(11, 9, 13), le: -34 }), at(38, ON_SHOULDER, { pz: -3, bend: 0, faceUp: 0, ...lh(12, 18, -10) }), at(46, { ...G(16.5, -15, -4, 60, 66, 178), pz: -2.4, ...lh(18, 6, -2) }), at(56),
] };
const TOWN: Pose = { ...ON_SHOULDER, ...L(4, 1, 0, 0, 20, 16), ...R(-3, -1, 0, 0, -26, -20), px: -1, pz: -0.6, yaw: -4, twist: -2, pitch: -4, bend: -2, side: 2, faceTurn: 6, ...lh(9.5, 13, -1) };
const TOWN_STAND: CnMove = { name: 'town_stand', loop: true, n: 60, keys: [
  at(0, TOWN), at(15, TOWN, { pz: -1.8, bend: 1, gz: 2.4 }), at(30, TOWN, { py: 1.2, roll: -1.4, side: 3, bend: -3, faceTurn: 16 }), at(46, TOWN, { py: 0.4, pz: -1.8, bend: 1, gz: 2.4, faceTurn: -8 }), at(60, TOWN),
] };
/** What the game carries him in one picture (4.6 tiles a second, 27.7 of his lengths a tile). */
export const GOES = (4.6 * 32) / (2 / Math.sqrt(3)) / 30;
/** HIS RUN: short for his weight and quick, rolling from side to side like a man with a cask on each arm; knees low, heels low. */
function going(name: string, n: number, base: Pose, o: { lean: number; hunch: number; sink: number; sway: number }, more: (step: number, roll: number) => Pose): CnMove {
  const keys: K[] = [], bears = 0.42, reach = (GOES * n * bears) / 2;
  const foot = (u: number, left: boolean): Pose => {
    u = ((u % 1) + 1) % 1;
    if (u < bears) { const k = u / bears, x = reach - 2 * reach * k + 1, up = k > 0.6 ? ((k - 0.6) / 0.4) * 44 : 0, z = up > 0 ? toes(up) : 0, dn = k < 0.12 ? -10 : 0; return left ? { lfx: x, lfy: -3, lfz: z, lfp: up || dn, lft: 6, lk: 8 } : { rfx: x, rfy: 3, rfz: z, rfp: up || dn, rft: -8, rk: -8 }; }
    const k = (u - bears) / (1 - bears), s = k * k * (3 - 2 * k), x = -reach + 2 * reach * s + 1, z = toes(44) * (1 - s) + Math.sin(Math.PI * k) * 6, p = 44 + 16 * Math.sin(Math.PI * Math.min(1, k * 1.6)) - 60 * s;
    return left ? { lfx: x, lfy: -3, lfz: z, lfp: p, lft: 6, lk: 8 } : { rfx: x, rfy: 3, rfz: z, rfp: p, rft: -8, rk: -8 };
  };
  for (let f = 0; f <= n; f++) {
    const u = f / n, step = Math.cos((u - 0.21) * 4 * Math.PI), roll = Math.sin((u + 0.04) * 2 * Math.PI);
    keys.push(at(f, base, foot(u, true), foot(u + 0.5, false), { px: 0, py: roll * o.sway * 0.4, pz: -o.sink - step * 2, pitch: o.lean, bend: o.hunch + step * 1.5, roll: -roll * o.sway * 0.55, side: roll * o.sway * 0.9, yaw: -8 + Math.cos((u + 0.04) * 2 * Math.PI) * 7, twist: -Math.cos((u + 0.04) * 2 * Math.PI) * 9, faceTurn: 0, faceUp: 2 }, more(step, roll)));
  }
  return { name, n, loop: true, keys };
}
const RUN = going('run', 16, CN_REST, { lean: 9, hunch: 5, sink: 4.2, sway: 7 }, (st, ro) => G(18.8, -15, -11.4 - st * 1.0, 81 + ro * 2, 9 - st * 2, 175));
const TOWN_WALK = going('town_walk', 16, TOWN, { lean: 3, hunch: 1, sink: 3, sway: 6 }, (st, ro) => ({ ...ON_SHOULDER, gz: 3 - st * 0.8, ...lh(3 + ro * 9, 19, -14 + Math.abs(ro) * 2) }));

/** PICKED, on his card: the gun tipped up off his shoulder, dropped into both arms, and his boot stamped behind it. */
const READY: CnMove = { name: 'ready', n: 34, keys: [
  at(0, TOWN), at(5, TOWN, { pz: -3.4, bend: 5, faceTurn: 0, faceUp: -4 }), at(11, { ...G(16, -15.5, -1, 34, 88, 178), ...L(7, 2, 0, 0), ...R(-6, -2, 3, 8, -30, -24), pz: 0.6, bend: -8, ...lh(18, 5, 3) }),
  at(15, { ...R(-9, -3, 5, 0), pz: -0.4, yaw: -14, bend: -6, faceUp: 4, gz: -3, gel: 40 }), at(18, { pz: -6.5, bend: 7, gz: -14.4, gel: 2, faceUp: -4 }), at(21, { pz: -5, bend: 4, gz: -14, gel: 4 }), at(27, { pz: -0.6, bend: -6, gz: -12, gel: 10, faceUp: 4 }), at(34),
] };
// (in the shots his left fist is on the peg at the gun's side; it goes there from under the barrel as he winds up, and back as he comes home)
for (const [m, a, b] of [[TAP1, 1, 17], [TAP2, 0, 17], [TAP3, 0, 18]] as const) for (const k of m.keys) if (k.f >= a && k.f <= b && !k.p.l) k.p.l = 'gun';
export const CN_MOVES: Record<string, CnMove> = Object.fromEntries([STAND, STAND_HITCH, STAND_WIPE, RUN, TOWN_STAND, TOWN_WALK, TAP1, TAP2, TAP3, HOLD, ROLL, BIG_IN, BIG_1, BIG_2, BIG_3, BIG_GO, BIG_END, STRUCK_F, STRUCK_B, FALL, READY].map((m) => [m.name, m]));
