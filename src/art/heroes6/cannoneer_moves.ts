// THE CANNONEER'S MOVES (the six new heroes, his part): bones and gun by keys, thirty pictures a second (art/heroes6/cannoneer_rig.ts). x is the way he
// faces, y to his left; the gun's own numbers beside them. He weighs what three men weigh and his gun a fourth: every move begins in his feet and seat,
// goes through the belly and the back, and the iron comes last; then the shot throws all of it the other way.
import type { CnMove, K, Pose } from './cannoneer_rig';
import { toes, toldByGun } from './cannoneer_rig';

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
/** What a key of the shots and of the great ones does not say for itself: his numbers as those were drawn on (they are the same to the dot, whatever his stand is). */
const DRAWN: Pose = { pz: -1.6, px: -1, py: 0, yaw: -10, roll: 0, twist: -2, pitch: -6, bend: -3, side: 0, hunch: 0, shrug: 0, faceTurn: 4, faceUp: 0, faceTilt: 0, lfx: 8, lfy: 2, lfz: 0, lfp: 0, lft: 16, lk: 14, rfx: -8, rfy: -2, rfz: 0, rfp: 0, rft: -34, rk: -26, ...G(18, -15, -13, 82, 7, 175), l: 'under', r: 'gun', le: 0, re: 0, em: 0.35 };
const at = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, DRAWN, ...p) as Pose });
/** A key told from HOW HE STANDS (the gun at his hip): what it does not say is his stand's. */
const ah = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
/** A free hand, from the middle of his chest; open, its palm this way, or a fist. */
const lh = (lx: number, ly: number, lz: number, lp: Pose['lp'] = null): Pose => ({ l: 'free', lx, ly, lz, lp });
const rh = (rx: number, ry: number, rz: number, rp: Pose['rp'] = null): Pose => ({ r: 'free', rx, ry, rz, rp });
const cos = (a: number): number => Math.cos((a * Math.PI) / 180), sin = (a: number): number => Math.sin((a * Math.PI) / 180);

/** HOW HE STANDS: planted wide, leaning back against what he carries: THE BREECH AT HIS RIGHT HIP, his right fist round the tiller behind it, the mouth forward and a little
 * down beside his right thigh; his left arm across before him, the hand laid over the barrel behind the mouth. His shoulder goes to it, and his chest with the shoulder. */
const HOLD_G = G(2.6, -16.4, -13.9, 10, -16, 18);
/** The gun at his hip, moved from there: forward, to his left, up; its mouth to his left and up. */
const HIP = (x = 0, y = 0, z = 0, az = 0, el = 0): Pose => G(2.6 + x, -16.4 + y, -13.9 + z, 10 + az, -16 + el, 18);
export const CN_REST: Pose = {
  ...L(8, 2), ...R(-8, -2), pz: -1.3, px: -2.3, py: 2, yaw: -32, twist: -22, pitch: 0, bend: 4, side: 0.5, shrug: 0.6, faceTurn: 4, faceUp: 0, ...HOLD_G, l: 'over', ou: 24, oa: 39, r: 'gun', le: 0, re: -6, em: 0.35,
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
    ah(0),
    at(1.5, { ...L(8, 2, 2), ...R(-10, -2.5, 2.4, 0, -48, -36), px: -5, pz: -5, yaw: -34, twist: -10, pitch: -7, ...G(-3, -18.5, -5, 8, -9, 10), l: 'over', ou: 21, oa: 45, shrug: 0.4, em: 0.6 }),
    at(4.6, { ...L(9, 2, 5, -10, 6, 8), ...R(-13, -3, 0, 0, -64, -48), px: -11, pz: -8, yaw: -60, twist: -24, pitch: -10, bend: -4, side: 6, ...G(-10, -20, 3, 3, -3, 0), em: 0.85 }),
    at(6, { ...L(11, 2, 5, -10, 5, 8), ...R(-13, -3, 0, 8, -60, -44), px: -10, pz: -8.4, yaw: -58, twist: -26, pitch: -8, bend: -4, side: 6, ...G(-11, -20, 3.4, 3, -2, 0), em: 1 }),
    at(7, { ...L(22, 2, 0, 0, 4, 6), ...R(-12, -3, 0, 34, -34, -22), px: 14, pz: -6, yaw: -20, twist: -4, pitch: 9, bend: 6, ...G(3, -19, 7, 0, 3, 0), em: 1 }),
    at(8, { ...L(22, 2, 0, -10, 4, 6), ...R(-12, -3, 0, 20, -40, -28), px: 4, pz: -5, yaw: -30, twist: -14, pitch: -4, bend: -8, faceUp: -6, ...G(-3, -20, 3, 4, 10, 0), em: 0.7 }),
    at(9, { ...L(19, 2, 4, -22, 6, 8), ...R(-16, -3, 3, 0, -54, -40), px: -5, pz: -4, yaw: -50, twist: -24, pitch: -13, bend: -10, faceUp: -8, ...G(-7, -21, 3, 8, 22, 0) }),
    at(11, { ...L(12, 3, 5, -18, 8, 10), ...R(-25, -4, 0, 0, -62, -46), px: -14, pz: -7, yaw: -56, twist: -24, pitch: -14, bend: -6, faceUp: -4, ...G(-6, -22, -1, 2, 24, 0) }),
    at(13, { ...L(6, 3, 0, 0, 10, 10), ...R(-25, -4, 0, 0, -62, -46), px: -15, pz: -10.5, yaw: -54, twist: -18, pitch: -6, bend: 2, ...G(-2, -22, 1, -8, 27, 0) }),
    at(14.4, C1, { ...R(-21, -4, 3, 6, -60, -44), px: -13, pz: -9.4 }),
    at(16, C1),
    at(19.2, { ...L(8, 2.5, 0, 0, 14, 12), ...R(-12, -3, 2, 6, -46, -34), px: -4, pz: -4, yaw: -36, twist: -18, shrug: 0.35, py: 1, pitch: -3, ...G(1.5, -18.6, -7, 0, 2, 10), l: 'over', ou: 23, oa: 39 }),
    ah(22),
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
    at(19, round({ ...L(8, 2, 0, 0, 14, 12), ...R(-11, -2, 2, 6, -44, -32), px: -4, pz: -4, yaw: -24, twist: -15, shrug: 0.35, py: 1, pitch: -2, ...G(8, -16.4, -9, 12, -4, 24), l: 'over', ou: 23, oa: 39 })),
    ah(22, round(CN_REST)),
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
    at(17, { ...L(4, 2, 0, 0, 14, 16), ...R(-15, -3, 0, 0, -42, -32), px: -7, pz: -7, yaw: -24, twist: -12, shrug: 0.3, py: 0.8, pitch: -2, bend: 5, ...G(8, -16, -9, 14, 0, 24), em: 0.4 }),
    at(19, { ...L(5, 2, 0, 0, 14, 15), ...R(-12.6, -2.5, 2.4, 4, -39, -30), px: -5, pz: -5, yaw: -29, twist: -18, shrug: 0.5, py: 1.5, pitch: -1, bend: 4, ...G(4.4, -16.2, -12.4, 12, -11, 20), l: 'over', ou: 24, oa: 39 }),
    ah(20.4, { ...L(6, 2, 1.6, 0, 15, 15), ...R(-9, -2, 0, 0, -36, -28), px: -3, pz: -3.4 }),
    ah(22),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE HOLD: the gun stamped on its butt at his right side; a barrel as high as his belt fetched round from behind him in both arms, he leaning back under it, and down it goes with a
// thump; one slap on its lid. (`kf`: all of it on the floor's measure; from picture 13 the game draws the barrel, at BARREL_AT, as it was in his arms)
export const BARREL_AT = [29, 9] as const;
const BY_HIM: Pose = { ...GF(-9, -24, 6.2, 0, 84, 0), gs: 1 };
const K = (kx: number, ky: number, kz: number, kaz = 0, kel = 90): Pose => ({ k: 1, kf: 1, kx, ky, kz, kaz, kel });
const ARMS = (cl: number, cr: number, cz: number, crz = cz): Pose => ({ l: 'cask', r: 'cask', cl, cr, cz, crz });
const DOWN: Pose = { ...BY_HIM, ...L(9, 7, 0, 0, 40, 40), ...R(-9, -3, 0, 14, -34, -30), px: 3, pz: -12, yaw: 6, twist: 8, pitch: 12, bend: 20, faceTurn: 6, faceUp: -10, less: 1 };
const HOLD: CnMove = {
  name: 'hold', n: 25, hit: 10, keys: [
    ah(0),
    ah(1.2, { px: -2, pz: -2.6, yaw: -20, twist: -12, bend: 5, ...HIP(-4, -5, 1, -4, 48), ...lh(12, 6, -6, [0, -0.7, -0.7]) }),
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
    ah(21.5, { px: -1.6, pz: -3, yaw: -22, twist: -16, pitch: -3, bend: 2, less: 1, ...G(-1, -18.6, -9, 5, 14, 12), ...lh(17, -1, -3, [0, -0.7, -0.7]) }),
    ah(25, { less: 1 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE ROLL: over his left shoulder, the gun hugged to his chest: a cask going down a ramp. Nine pictures over, four up out of it.
// (along his right side as he folds up round it, so that its mouth is beside his knees and never between them)
const HUG: Pose = { ...GL(12, -11, -12, 60, -20, 10), l: 'over', ou: 23, oa: 39 };
function over(f: number, a: number, high: number, tuck: number, x = 0): K {
  // (`a`: how far over he has gone; `high`: how high the middle of him is; `tuck`: how far his legs are drawn in)
  const t = a + 24, c: V2 = [sin(t) * 10, cos(t) * 10], px = x - c[0], pz = high - c[1] - 27.2;
  const foot = (fw: number, dn: number): V2 => [px + fw * cos(a + 20) - dn * sin(a + 20), pz + 27.2 - fw * sin(a + 20) - dn * cos(a + 20)];
  const [lx, lz] = foot(8 + tuck * 7, 20 - tuck * 9), [rx, rz] = foot(5 + tuck * 7, 21 - tuck * 8);
  return at(f, { px, pz, pitch: a, bend: 24 + tuck * 22, yaw: -16, twist: -36, shrug: 0.6, roll: -14 * sin(Math.min(180, a)), faceUp: -(a + 40 + tuck * 10), faceTurn: 0, ...HUG,
    lfx: lx, lfy: -1, lfz: Math.max(0, lz - 2.8), lfp: a * 0.9, lft: 10, lk: 12, lkUp: -a - 10, rfx: rx, rfy: 1, rfz: Math.max(0, rz - 2.8), rfp: a * 0.9, rft: -10, rk: -12, rkUp: -a - 10 });
}
type V2 = [number, number];
const ROLL: CnMove = {
  name: 'roll', n: 13, local: true, ground: 'on', keys: [
    ah(0),
    over(1, 40, 25, 0.3, 4), over(2, 88, 20, 0.8, 4), over(3, 132, 18.5, 1, 2), over(4, 178, 19, 1, 0), over(5, 224, 19, 1, 0), over(6, 268, 18.5, 1, 0), over(7, 306, 20, 0.8, 0),
    at(9, { ...L(10, 2, 0, 0, 16, 16), ...R(-10, -2, 0, 24, -26, -20), px: -2, pz: -14, yaw: -24, twist: -30, shrug: 0.6, pitch: 368, bend: 18, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 384, ...HUG }),
    ah(13, { pitch: 360, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE CANNONBALL (what a talent turns his roll into, 26 Dec 2026): a boy going into a pond, three men heavy. Two running steps, a leap, knees and arms drawn in, the gun held by his
// right side; at the top of it he opens out, and comes down flat on his belly (picture 23); it throws him up once, a hand high, and he is on his feet.
/** Him in the air or on the floor, his length `a` degrees over forward, the middle of him `high`: his feet so far behind him (`back`), and drawn in under him (`in`), so far apart. */
function sprawl(f: number, o: { x: number; high: number; a: number; back: number; under: number; wide: number; legs?: number }, ...more: Pose[]): K {
  // (his feet from his hips: `back` along him, `under` toward his belly)
  const u: V2 = [-sin(o.a), -cos(o.a)], w: V2 = [cos(o.a), -sin(o.a)], ax = o.x + u[0] * o.back + w[0] * o.under, az = o.high + u[1] * o.back + w[1] * o.under, d = o.legs ?? 0;
  return at(f, { px: o.x, py: 0, pz: o.high - 27.2, pitch: o.a, bend: 0, yaw: 0, twist: 0, roll: 0, side: 0, faceTurn: 0, faceUp: 0, shrug: 0,
    lfx: ax, lfy: o.wide, lfz: az - 2.8 + d, lfp: o.a * 1.1, lft: 12, lk: 12, lkUp: -o.a, rfx: ax, rfy: -o.wide, rfz: az - 2.8 - d, rfp: o.a * 1.1, rft: -14, rk: -12, rkUp: -o.a }, ...more);
}
/** The gun by his right side, his right fist on its tiller: so far behind the middle of his chest, out from it and up; and its way. */
const BESIDE = (x: number, y: number, z: number, az = 0, el = 0, rl = 0): Pose => ({ ...G(x, y, z, az, el, rl), r: 'gun' });
const CANNONBALL: CnMove = {
  name: 'cannonball', n: 35, hit: 23, ground: 'up', swings: true, keys: [
    ah(0),
    // two running steps, lower and longer the second
    at(1.6, { ...L(15, 2, 7, -10, 10, 8), ...R(-13, -2, 0, 34, -14, -8), px: 1, pz: -4, yaw: -18, twist: -8, pitch: 14, bend: 10, faceUp: 4, ...BESIDE(-1, -18, -11, 6, 4, 14), ...lh(13, 12, -8) }),
    at(3.4, { ...L(13, 2, 0, 0, 10, 8), ...R(-16, -2, 9, 56, -10, -6), px: 3, pz: -7, yaw: -10, twist: -10, pitch: 20, bend: 12, faceUp: 8, ...BESIDE(-3, -18, -10, 6, 10, 14), ...lh(-4, 17, -10) }),
    at(5, { ...L(-14, 2, 6, 60, 8, 6), ...R(12, -2, 0, 0, -10, -8), px: 2, pz: -13, yaw: -8, twist: -4, pitch: 26, bend: 18, faceUp: 14, ...BESIDE(-6, -18, -8, 4, 16, 14), ...lh(-9, 17, -6) }),
    // off his right foot, the left knee thrown up before him
    at(6.4, { ...L(17, 2, 24, 14, 8, 6), ...R(-6, -2, 4, 62, -10, -8), px: 5, pz: 5, yaw: -4, twist: -4, pitch: -2, bend: -6, faceUp: 14, lkUp: 40, ...BESIDE(-3, -18, -8, 4, 26, 14), ...lh(11, 16, 16) }),
    // THE BALL: knees to his chest, his left arm round them, rolled up over his seat
    at(9, { px: 2, pz: 25, yaw: 0, twist: 0, pitch: -6, bend: 46, hunch: 14, faceUp: -6, shrug: 0.8, lfx: 14, lfy: -1, lfz: 44, lfp: 10, lft: 6, lk: 8, lkUp: 70, rfx: 13, rfy: 1, rfz: 43, rfp: 10, rft: -6, rk: -8, rkUp: 70, ...BESIDE(-8, -17, -9, 4, 24, 14), ...lh(18, 2, -11) }),
    at(12.4, { px: 2, pz: 31, yaw: 0, twist: 0, pitch: 34, bend: 48, hunch: 14, faceUp: -20, shrug: 0.8, lfx: 9, lfy: -1, lfz: 45, lfp: 50, lft: 6, lk: 8, lkUp: 30, rfx: 8, rfy: 1, rfz: 44, rfp: 50, rft: -6, rk: -8, rkUp: 30, ...BESIDE(-11, -17, -6, 4, 8, 14), ...lh(15, 2, -14) }),
    // he opens out, all of him at once
    sprawl(16, { x: -2, high: 50, a: 74, back: 23, under: -1, wide: 7 }, { bend: -8, faceUp: 4 }, BESIDE(-14, -17, 2, 0, 2, 10), lh(4, 25, 7, [0, 0, -1])),
    sprawl(19, { x: -4, high: 41, a: 86, back: 25, under: -4, wide: 11 }, { bend: -20, faceUp: 0 }, BESIDE(-15, -17, 4, -2, 4, 10), lh(6, 27, 9, [0, 0, -1])),
    sprawl(22, { x: -5, high: 20, a: 88, back: 25, under: -6, wide: 12 }, { bend: -22, faceUp: 0 }, BESIDE(-15, -17, 5, -2, 5, 10), lh(6, 27, 10, [0, 0, -1])),
    // FLAT: all of him at once on the stone
    sprawl(23, { x: -5, high: 10, a: 90, back: 25, under: 1, wide: 12 }, { bend: 2, faceUp: -30, shut: 1 }, BESIDE(-15, -18, -3, -3, 0, 10), lh(5, 27, -5, [0, 0, -1])),
    sprawl(24.2, { x: -5, high: 9.4, a: 90, back: 25, under: 1, wide: 13 }, { bend: 3, faceUp: -34, shut: 1 }, BESIDE(-15, -18, -4, -3, 0, 10), lh(5, 28, -6, [0, 0, -1])),
    // thrown up off it, his back bent, all four ends of him left behind
    sprawl(26, { x: -3, high: 20, a: 88, back: 23, under: 7, wide: 11 }, { bend: 16, faceUp: -16 }, BESIDE(-14, -18, -4, -3, -3, 10), lh(8, 24, -9, [0, 0, -1])),
    sprawl(27.6, { x: -3, high: 13, a: 78, back: 20, under: 9, wide: 8 }, { bend: 6, faceUp: -4 }, BESIDE(-13, -18, -4, 0, -2, 10), { l: 'floor', lx: 17, ly: 11, lz: 2, lp: [0, 0, -1] }),
    // up: one hand under him, his knees, his feet
    at(29.6, { ...L(3, 2, 0, 20, 10, 12), ...R(-9, -2, 0, 40, -20, -14), px: -8, pz: -14, yaw: -14, twist: -8, pitch: 48, bend: 18, faceUp: 6, ...BESIDE(-6, -18, -9, 6, 0, 14), l: 'floor', lx: 17, ly: 10, lz: 4, lp: [0, 0, -1] }),
    at(32, { ...L(8, 2, 0, 0, 14, 14), ...R(-9, -2, 0, 12, -30, -24), px: -4, pz: -9, yaw: -26, twist: -16, pitch: 16, bend: 12, faceUp: 0, ...BESIDE(0, -17, -13, 8, -6, 16), ...lh(16, 6, -10) }),
    ah(35),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE BIG ONE. The butt stamped down, a ball in, and all of him on the rammer: once, twice, three times. Then he crouches behind it and holds on.
const POST: Pose = { ...GF(21.5, -1, 6.2, 0, 86, 0), gs: 1 };
const OVER_GUN: Pose = { ...POST, l: 'gun', lu: 30, lv: 6.4, ...L(9, 3, 0, 0, 24, 24), ...R(-7, -3, 0, 0, -30, -28), yaw: 0, twist: 0, faceTurn: 0 };
/** On the rammer: how deep its head is, and he with it. */
const down = (dd: number, pz: number, more: Pose = {}): Pose => ({ ...OVER_GUN, px: -0.6, pz, pitch: 13, bend: 20, faceUp: -20, d: 1, dd, l: 'rod', r: 'rod', rh: 29.6, ...more });
const upOn = (dd: number, more: Pose = {}): Pose => ({ ...OVER_GUN, ...L(9, 3, 0, 26, 20, 22), ...R(-7, -3, 0, 30, -24, -24), px: 5, pz: 2, pitch: -5, bend: -8, faceUp: 14, d: 1, dd, l: 'rod', r: 'rod', rh: 12, ...more });
const BIG_IN: CnMove = {
  name: 'big_in', n: 24, hit: 6, keys: [
    ah(0),
    ah(1.7, { px: -1.4, pz: -1.6, yaw: -20, twist: -13, pitch: -4, bend: -1, shrug: 0.4, py: 1, ...HIP(3, 0.4, 4, 4, 34), ...lh(18, 3, -5, [0, -0.7, -0.7]) }),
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
const LAID: Pose = { ...GF(5.5, -17, 5.6, 0, 56, 0), gs: 1, ...L(5, 5, 0, 0, 34, 40), ...R(-19, -3, 0, 44, -24, -22), px: -11, pz: -13, yaw: -16, twist: -6, pitch: 6, bend: 14, side: -6, faceTurn: 24, faceUp: -10, faceTilt: -10, ...lh(3, 10, 12, [0, -1, 0]), r: 'gun', ru: 11, rv: 4, rw: 5, em: 1, shut: 1 };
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
    at(12, { ...L(12, 3, 2.4, 0, 20, 22), ...R(0, -4, 0, 0, -30, -30), px: 0, pz: -9, yaw: -12, twist: -8, pitch: 6, bend: 12, faceTurn: 0, l: 'free', lx: 12, ly: 12, lz: -10, ...G(6, -18, -8, 14, 4, 20) }),
    ah(16, { ...L(9, 2.4, 0, 0, 18, 16), ...R(-6, -3, 2, 0, -32, -28), px: -1, pz: -5, yaw: -27, twist: -20, bend: 9, ...HIP(1, -0.4, -0.6, 1, -2) }), ah(20),
  ],
};

/** What the game carries him in one picture (4.6 tiles a second, 27.7 of his lengths a tile). */
export const GOES = (4.6 * 32) / (2 / Math.sqrt(3)) / 30;

// ---------------------------------------------------------------------------------------------
// THE BIG ONE LOADED AS HE WALKS: two thirds of his pace, a heavy man's sure walk. The gun goes upright against his right shoulder in the crook of that arm, its mouth at nobody; his left hand drives the rammer home once every second step, as
// his weight comes down on the right foot, and all of him goes into it. The third step: loaded, the rammer away, both arms round the iron and the match burning.
/** What the game carries him in one picture of it; how many pictures two steps are; how long a foot stands, a share of them. */
export const WALKS = 2 / 3, STEPS2 = 24;
const STANDS = 0.54;
/** A foot at `u` of two steps, from where its ball is: down, it stays on its stone to a hundredth of a dot, its heel coming up behind him. */
const tread = (u: number, left: boolean): Pose => {
  u = ((u % 1) + 1) % 1;
  const far = GOES * WALKS * STEPS2 * STANDS, front = 19.6, turn = left ? 9 : -14, y = left ? -0.6 : 0.4;
  let ball: number, up: number, off = 0;
  if (u < STANDS) { const k = u / STANDS; ball = front - far * k; up = k < 0.1 ? -14 * (1 - k / 0.1) : k > 0.5 ? 52 * Math.pow((k - 0.5) / 0.5, 1.5) : 0; }
  else { const k = (u - STANDS) / (1 - STANDS), e = k * k * (3 - 2 * k); ball = front - far * (1 - e); up = 52 * (1 - Math.min(1, k * 1.25)) - 14 * Math.max(0, k * 2 - 1); off = Math.sin(Math.PI * Math.pow(k, 0.8)) * 5.2; }
  const a = (up * Math.PI) / 180, c = Math.cos((turn * Math.PI) / 180), x = ball - (7.4 * Math.cos(a) - 2.8 * Math.sin(a)) * c, z = (up > 0 ? toes(up) : 0) + off;
  return left ? { lfx: x, lfy: y, lfz: z, lfp: up, lft: turn, lk: 12 } : { rfx: x, rfy: y, rfz: z, rfp: up, rft: turn, rk: -14 };
};
/** How far home the rammer is at `u` (0: drawn up, 1: down): struck as the right foot takes him, held, drawn up slowly, a breath at the top. */
const HITS = 0.56;
const rams = (u: number): number => {
  u = ((u % 1) + 1) % 1;
  const e = (k: number): number => k * k * (3 - 2 * k);
  return u < 0.34 ? 0 : u < HITS ? Math.pow((u - 0.34) / (HITS - 0.34), 2.2) : u < 0.68 ? 1 : 1 - e((u - 0.68) / 0.32);
};
/** The gun carried so: its butt low by his right hip, its mouth up before his right shoulder, a little in toward his left hand. */
const SHOULDERED: Pose = { ...G(7, -19, -20, 40, 72, 0), r: 'gun', ru: 11, rv: 1, rw: -7 };
const loading = (name: string, wild: number, em: number, loaded = false): CnMove => {
  const keys: K[] = [], n = STEPS2;
  for (let f = 0; f <= n; f++) {
    const u = f / n, two = 4 * Math.PI, one = 2 * Math.PI, down = Math.cos((u - 0.06) * two), roll = Math.sin((u + 0.02) * one), late = Math.sin((u - 0.06) * one), k = loaded ? 0 : rams(u);
    // (the blow goes through him: `jolt`, all at once as it lands, gone in five pictures)
    const since = (((u - HITS) % 1) + 1) % 1, jolt = loaded ? 0 : Math.exp(-since * 14), up = loaded ? 0 : 1 - k;
    keys.push(ah(f, tread(u, true), tread(u + 0.5, false), SHOULDERED, {
      px: -0.4 + jolt * 1.2, py: 1.2 + roll * 2.6, pz: -4.4 - down * 1.5 - jolt * (1.4 + wild), pitch: loaded ? -2 : -3 * up * (1 + wild * 0.5) + 4 * k + jolt * 3, bend: loaded ? 3 : 2 - up * (3 + wild * 2) + k * 7 + jolt * 4,
      roll: -roll * 3.4, side: roll * 4.4 - k * 3 - jolt * 2, yaw: -26 + Math.cos((u + 0.02) * one) * 3, twist: -22 - Math.cos((u + 0.02) * one) * 3.4, shrug: 0.25 + jolt * 0.3, faceTurn: 2, faceUp: loaded ? 0 : -4 * k - 2, em,
    }, loaded ? { l: 'gun', lu: 25, lv: 2, lw: -6 } : { d: 1, dd: 3 + (11 + wild) * k, l: 'rod', rh: 23.6 + wild }, { gz: -20 - late * 0.5 - down * 0.4 - jolt * 0.8, gaz: 40 + roll * 2 }));
  }
  return { name, n, loop: true, swings: true, keys };
};
const BIG_WALK = loading('big_walk', 0, 0.5), BIG_WALK_2 = loading('big_walk_2', 1, 0.7), BIG_WALK_3 = loading('big_walk_3', 0, 1, true);

// ---------------------------------------------------------------------------------------------
// STRUCK: it is like hitting a barrel: he rocks, takes one step, and comes back with his jaw out.
const STRUCK_F: CnMove = {
  name: 'struck_f', n: 12, keys: [
    ah(0), ah(1, { px: -5, pz: -2.8, pitch: -4, bend: -4, faceUp: -12, ...HIP(0.4, -0.6, 1.6, 0, 3) }),
    ah(3, { ...L(10, 2, 3, -14), ...R(-17, -3, 2, 0, -44, -34), px: -11, pz: -5, yaw: -38, pitch: -10, bend: -8, side: 4, faceUp: 20, faceTilt: 10, ...HIP(0.6, -1.4, 3.4, -4, 11), shut: 1 }),
    ah(5, { ...L(8, 2), ...R(-20, -3, 0, 0, -46, -36), px: -12, pz: -9, yaw: -36, pitch: 0, bend: 4, faceUp: 4, ...HIP(0.6, -1, 1, -2, 2) }),
    ah(8, { ...R(-15, -3, 2, 10, -40, -32), px: -4, pz: -6, pitch: 8, bend: 12, faceUp: -12, ...HIP(1, -0.6, -0.6, 0, -3) }), ah(12),
  ],
};
const STRUCK_B: CnMove = {
  name: 'struck_b', n: 12, keys: [
    ah(0), ah(1, { px: 3, pz: -2.6, pitch: 4, bend: -6, faceUp: 14, ...HIP(0, -0.6, 0.6, 0, 2) }),
    ah(3, { ...L(20, 2, 2, -6), ...R(-8, -2, 0, 34, -30, -22), px: 11, pz: -7, pitch: 14, bend: 18, faceUp: -18, ...HIP(2, -1, 0.6, 0, -2), shut: 1 }),
    ah(5, { ...L(22, 2), ...R(-7, -2, 0, 40, -28, -20), px: 13, pz: -10, pitch: 12, bend: 20, faceUp: -10, ...HIP(2, -1, 0.4, 0, 2) }),
    ah(8, { ...L(15, 2, 2, 0), px: 4, pz: -5, yaw: -36, twist: -24, pitch: 0, bend: 2, faceTurn: -50, ...HIP(0, -1, 0.6, 0, 2) }), ah(12, {}),
  ],
};
/** HIS FALL: he sits down like a wall coming down; looks at the gun; pats it twice; and tips over sideways. */
const SAT: Pose = { ...L(20, 5, 1.4, -30, 24, 26), ...R(16, -6, 1, -26, -26, -28), px: -7, pz: -20.6, yaw: -8, twist: 0, pitch: -8, bend: 12, ...G(18.5, -14, -5, 82, 3, 175) };
const pat = (dz: number): Pose => ({ ...lh(20, 7, 3 + dz, [0, 0, -1]) });
const FALL: CnMove = {
  name: 'fall', n: 76, local: true, ground: 'up', keys: [
    ah(0),
    ah(2, { px: -5, pz: -3.6, pitch: -5, bend: -5, faceUp: 20, shut: 1, ...HIP(0.4, -0.6, 2, 0, 8) }),
    at(7, { ...L(12, 3, 0, -12, 18, 18), ...R(-4, -3, 0, 0, -30, -26), px: -9, pz: -8, yaw: -18, twist: -10, pitch: -2, bend: 2, faceUp: 6, ...G(13, -16.5, -11, 50, 6, 100) }),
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
  ah(0), ah(14, { pz: -2.6, bend: 6.4, ...HIP(0, 0, -0.5, 0, -1.2) }), ah(30, { px: -1.7, py: 2.8, pz: -1.7, yaw: -30.6, roll: -1.4, side: 2, bend: 3.4, ...HIP(0, -0.2, 0, 0, 0) }), ah(44, { px: -2, py: 2.4, pz: -2.8, bend: 6.4, ...HIP(0, 0, -0.5, 0, -1.2), faceTurn: -6 }), ah(60),
] };
/** (a habit: it slips, and he heaves it up again off his thigh) */
const STAND_HITCH: CnMove = { name: 'stand_hitch', n: 36, keys: [
  ah(0), ah(8, { pz: -4.2, bend: 9, faceUp: -10, ...HIP(0.4, -0.2, -1.6, 0, -4) }), ah(12, { pz: -5.6, bend: 11, faceUp: -14, ...HIP(0.4, -0.4, -2, 0, -5) }), ah(15, { ...L(8, 2, 0, 14), ...R(-8, -2, 0, 16), pz: 1.2, bend: -4, pitch: -3, faceUp: 2, ...HIP(-0.6, -1, 4.4, -2, 11) }),
  ah(19, { pz: -4.2, bend: 7, ...HIP(0, -0.2, -0.8, 0, -2) }), ah(25, { pz: -1.6, side: 2.5, faceTilt: 8 }), ah(36),
] };
/** (another: the gun up on his shoulder, and he wipes his brow with the back of his arm) */
const STAND_WIPE: CnMove = { name: 'stand_wipe', n: 56, keys: [
  ah(0), ah(2, { pz: -2.6, bend: 2, ...HIP(0, -1, 3, -1, 16) }), at(5, { ...G(7, -18, -5, 10, 62, 70), yaw: -22, twist: -10, pz: -3, bend: 1, ...lh(17, 6, 1) }), at(10, ON_SHOULDER, { pz: -2.6, yaw: -6, bend: -2, ...lh(15, 12, -6) }), at(18, ON_SHOULDER, { pz: -1.4, bend: -6, faceUp: 8, faceTurn: 8, ...lh(11, 8, 13), le: -34 }), at(24, ON_SHOULDER, { pz: -1.6, bend: -6, faceUp: 8, faceTurn: -4, ...lh(12, -1, 14), le: -34 }),
  at(30, ON_SHOULDER, { pz: -1.8, bend: -5, faceUp: 6, faceTurn: 10, ...lh(11, 9, 13), le: -34 }), at(38, ON_SHOULDER, { pz: -3, bend: 0, faceUp: 0, ...lh(12, 18, -10) }), at(47, { ...G(7, -18, -5, 10, 62, 70), yaw: -22, twist: -10, pz: -2.4, ...lh(16, 2, -2) }), ah(56),
] };
/** IN TOWN the same hold, his feet nearer one another: nobody is about to be shot at. */
const TOWN: Pose = { ...L(5, 1, 0, 0, 18, 16), ...R(-4, -1, 0, 0, -30, -22), pz: -0.7, px: -2, yaw: -30, bend: 3, ...HIP(0, 0, -0.4, 0, -2), faceTurn: 6 };
const TOWN_STAND: CnMove = { name: 'town_stand', loop: true, n: 60, keys: [
  ah(0, TOWN), ah(15, TOWN, { pz: -1.8, bend: 5.4, ...HIP(0, 0, -0.9, 0, -3) }), ah(30, TOWN, { py: 2.9, roll: -1.2, side: 2.2, bend: 2.4, faceTurn: 16 }), ah(46, TOWN, { py: 2.3, pz: -1.8, bend: 5.4, ...HIP(0, 0, -0.9, 0, -3), faceTurn: -8 }), ah(60, TOWN),
] };
/** HIS RUN: short for his weight and quick, rolling from side to side like a man with a cask on each arm; knees low, heels low. */
function going(name: string, n: number, base: Pose, o: { lean: number; hunch: number; sink: number; sway: number; yaw: number; twist: number; swing: number }, more: (step: number, roll: number) => Pose): CnMove {
  const keys: K[] = [], bears = 0.42, reach = (GOES * n * bears) / 2;
  const foot = (u: number, left: boolean): Pose => {
    u = ((u % 1) + 1) % 1;
    if (u < bears) { const k = u / bears, x = reach - 2 * reach * k + 1, up = k > 0.6 ? ((k - 0.6) / 0.4) * 44 : 0, z = up > 0 ? toes(up) : 0, dn = k < 0.12 ? -10 : 0; return left ? { lfx: x, lfy: -3, lfz: z, lfp: up || dn, lft: 6, lk: 8 } : { rfx: x, rfy: 3, rfz: z, rfp: up || dn, rft: -8, rk: -8 }; }
    const k = (u - bears) / (1 - bears), s = k * k * (3 - 2 * k), x = -reach + 2 * reach * s + 1, z = toes(44) * (1 - s) + Math.sin(Math.PI * k) * 6, p = 44 + 16 * Math.sin(Math.PI * Math.min(1, k * 1.6)) - 60 * s;
    return left ? { lfx: x, lfy: -3, lfz: z, lfp: p, lft: 6, lk: 8 } : { rfx: x, rfy: 3, rfz: z, rfp: p, rft: -8, rk: -8 };
  };
  for (let f = 0; f <= n; f++) {
    const u = f / n, step = Math.cos((u - 0.21) * 4 * Math.PI), roll = Math.sin((u + 0.04) * 2 * Math.PI), late = Math.cos((u - 0.29) * 4 * Math.PI);
    keys.push(ah(f, base, foot(u, true), foot(u + 0.5, false), { px: 0, py: 1.6 + roll * o.sway * 0.4, pz: -o.sink - step * 2, pitch: o.lean, bend: o.hunch + step * 1.5, roll: -roll * o.sway * 0.55, side: roll * o.sway * 0.9, yaw: o.yaw + Math.cos((u + 0.04) * 2 * Math.PI) * o.swing, twist: o.twist - Math.cos((u + 0.04) * 2 * Math.PI) * (o.swing + 1), faceTurn: 0, faceUp: 2 }, more(late, roll)));
  }
  return { name, n, loop: true, keys };
}
// (`st`: a beat behind his own step, so the gun is still sinking as he rises, and is caught)
const RUN = going('run', 16, CN_REST, { lean: 9, hunch: 5, sink: 4.2, sway: 7, yaw: -25, twist: -27, swing: 4 }, (st, ro) => HIP(1, -0.8 - ro * 0.4, 0.4 - st * 1.5, ro * 1.5, 1 - st * 3));
const TOWN_WALK = going('town_walk', 16, TOWN, { lean: 5, hunch: 4, sink: 3, sway: 5, yaw: -26, twist: -26, swing: 3 }, (st, ro) => HIP(0.6, -0.8 - ro * 0.3, 0 - st * 1.1, ro, 0 - st * 2.4));

/** PICKED, on his card: the gun tossed up on end from his hip, dropped into both arms, and his boot stamped behind it. */
const READY: CnMove = { name: 'ready', n: 34, keys: [
  ah(0, TOWN), ah(5, TOWN, { pz: -3.6, bend: 9, faceTurn: 0, faceUp: -4, ...HIP(0.4, -0.2, -1.4, 0, -4) }), ah(11, { ...G(6, -18, -2, 10, 66, 40), yaw: -20, twist: -10, shrug: 0.2, ...L(7, 2, 0, 0), ...R(-6, -2, 3, 8, -30, -24), pz: 0.6, bend: -8, ...lh(18, 5, 3) }),
  ah(15, { ...R(-9, -3, 5, 0), pz: -0.4, bend: -2, faceUp: 4, ...HIP(0.6, -1, 5, 0, 24) }), ah(18, { pz: -6, bend: 10, ...HIP(0.4, -0.4, -2, 0, -5), faceUp: -4 }), ah(21, { pz: -4.6, bend: 8, ...HIP(0, -0.2, -1, 0, -2) }), ah(27, { pz: -0.6, bend: 1, ...HIP(0, -0.4, 1, 0, 3), faceUp: 4 }), ah(34),
] };
// (in the shots his left fist is on the peg at the gun's side; it goes there from under the barrel as he winds up, and back as he comes home)
for (const [m, a, b] of [[TAP1, 1, 17], [TAP2, 0, 17], [TAP3, 0, 18]] as const) for (const k of m.keys) if (k.f >= a && k.f <= b && k.p.l === 'under') k.p.l = 'gun';
/** FITTED: what each key is moved by so that nothing of the gun is in him and both hands reach it (measured from the solid: tools/heroes6_cannoneer_hold.ts). */
const FIT: Record<string, [number[], Partial<Record<keyof Pose, number>>][]> = {
  big_walk: [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], { gx: 6.82, gy: -12.27, gz: -8.55, gaz: 13.27, gel: -12.02, grl: 84.93, yaw: -6.63, twist: -0.06, bend: -3.05, side: 4.08, shrug: 1.3, py: -0.77, le: 16.82, re: 1.29, ru: 4.08, rv: 2.76, rw: -2.08, rh: 6.64, pitch: 2.74, faceTurn: 7 }]],
  big_walk_2: [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], { gx: 10.29, gy: -12.28, gz: -8.36, gaz: 18.67, gel: -12.07, grl: 74.04, yaw: -0.68, twist: -4.45, bend: -0.95, side: 3.37, shrug: 1.9, py: -0.67, le: 18.62, re: 0.34, ru: 4.77, rv: 3.52, rw: -0.92, rh: 6.3, pitch: 4.55, faceTurn: 12 }]],
  big_walk_3: [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], { gx: -0.16, gy: -5.56, gz: -0.21, gaz: 7.66, gel: 0.41, grl: 13.35, yaw: 0.08, re: 10.41, ru: -1.18, rv: 7, rw: 0.35 }]],
  struck_b: [[[1], { gx: 0.8, gy: -0.7, gz: 0.2, gaz: 0.2, gel: 0.6, grl: -6.1, yaw: -0.7, twist: -0.4, shrug: 0.1, bend: 0.4, side: 0.2, py: 0.3, ou: -0.5, oa: 4.7, le: 3.4, re: -0.6 }], [[2], { gz: -0.3, gaz: 0.5, gel: 0.4, grl: -16.7, bend: -0.2, oa: 8.4, le: -7.8, re: 6.8 }], [[3], { gx: -0.4, gaz: 0.9, gel: -0.9, grl: -17, yaw: -0.5, shrug: -0.03, side: 0.3, py: -0.3, oa: 8.3, le: -5.4, re: -16.3 }], [[4], { gz: -0.3, gaz: -0.2, gel: 0.2, grl: -5.5, yaw: 0.7, twist: 0.7, shrug: 0.09, bend: 0.2, side: -0.3, py: 0.3, oa: 2, le: -3.7, re: -6.2 }]],
  struck_f: [[[1], { gx: 3.2, gz: 1.5, gaz: -0.8, gel: 0.5, grl: -13, yaw: -1, twist: -5.3, shrug: 0.29, bend: 3.5, side: 1.2, py: -0.5, ou: -0.3, oa: 0.7, le: 4.6, re: 28.1 }], [[2], { gx: 2.2, gz: 1, gaz: -1.3, gel: 0.9, grl: -19.3, yaw: -3.5, twist: -2.5, shrug: 0.15, bend: 1.2, side: 0.2, py: -0.3, ou: -0.3, oa: -6.4, le: -2.9, re: -3.9 }], [[3], { gx: 0.5, gy: -0.5, gz: 0.9, gaz: -3.5, gel: 3.3, grl: -13.6, yaw: -1.1, twist: -0.4, shrug: 0.06, bend: 1.5, side: 0.9, py: 0.4, ou: 0.3, oa: 7.4, le: 5.5, re: -9.8 }], [[4], { gx: 1, gy: -0.7, gz: -0.2, gaz: -2.3, gel: 0.8, grl: -7.2, yaw: -1.8, twist: -5.4, shrug: 0.04, bend: -0.6, side: -1.4, py: -0.4, ou: -0.4, le: 15.3, re: 17.4 }]],
  stand_hitch: [[[1], { gx: 0.5, gy: 0.2, gz: 2.2, gel: 0.9, grl: -3.7, twist: -0.6, bend: 0.4, side: -0.6, py: -0.2, oa: 3.8, le: -9.8, re: 0.7 }], [[2], { gx: 1.4, gz: 2.3, gaz: -0.4, gel: 2.9, grl: -4, yaw: -1.2, twist: -0.6, shrug: 0.06, bend: 0.2, side: 0.2, py: 0.3, oa: 1.4, le: -24.3, re: 2.5 }], [[3], { gx: 2.7, gy: -1.3, gz: -0.3, gaz: -1.6, gel: 0.2, grl: -10.1, twist: -0.6, shrug: 0.03, bend: 0.6, side: -0.6, py: 0.5, ou: -0.3, oa: 3.6, le: 5.2, re: -3.3 }], [[4], { gx: 1, gy: 0.3, gz: 0.8, gel: -0.3, grl: -3.4, yaw: -0.2, twist: -0.3, shrug: 0.07, bend: 1.7, side: -0.5, oa: 3.7, le: -1.8, re: -1.2 }], [[5], { gx: 0.2, gy: -0.6, gz: 0.2, gaz: -0.6, gel: 0.8, grl: -3.6, yaw: 0.4, twist: -0.6, shrug: 0.06, side: -0.3, py: 0.3, oa: 7.6, le: -3, re: 14.3 }]],
  roll: [[[1, 2, 3, 4, 5, 6, 7, 8], { gx: -2.1, gy: 1.5, gz: 16, gaz: 5.8, gel: 32.6, grl: 3.3, yaw: -2.3, twist: -12.2, shrug: 0.12, bend: 1.9, side: 2.8, ou: -2, oa: -19.3, le: -23.6, re: -1 }], [[8], { gx: 13.7, gy: 3.7, gz: -7.1, gaz: 2.2, gel: -13.7, grl: -16.1, side: 0.8, ou: 0.6, oa: 26, le: -30.9 }], [[8], { gx: -3.3, gy: 5.7, gz: 1.5, gaz: -11.9, gel: 9.2, grl: -17.8, yaw: -0.4, twist: 0.5, bend: -1.7, side: -1.3, py: 0.8, ou: -0.3, oa: 11.3, le: -7.9, re: 0.4 }], [[1], { gx: 6.3, gy: 5.6, gz: 4.7, gaz: 4.8, gel: -6.2, grl: -23.2, yaw: -1, twist: 2, shrug: -0.11, bend: -0.3, py: -0.2, oa: 25.2, le: -19.8, re: -5 }], [[2], { gx: 1.3, gy: -1.1, gz: 3.3, gaz: 3.8, gel: -4, grl: -3.6, yaw: -0.6, twist: 2.4, bend: 0.7, side: 0.4, oa: 3, le: 11.3, re: -1.3 }], [[3], { gx: -0.5, gy: -1.9, gz: -0.5, gaz: -4.4, gel: 6, yaw: 0.3, twist: 1.3, shrug: 0.03, bend: 0.7, side: 0.6, py: -0.5, ou: -0.4, oa: -11.1, le: -0.2, re: 5.9 }], [[4], { gx: 0.8, gy: -1.4, gz: 2.4, gaz: -3.5, gel: 5.8, grl: 0.3, twist: -2.4, shrug: 0.12, bend: -0.8, side: -0.3, py: 0.2, ou: -0.2, oa: -8.2, le: 5.1, re: 4 }], [[5], { gx: 0.3, gy: -1.8, gaz: -6.8, gel: 3.4, grl: -2.2, yaw: -0.4, twist: -1, shrug: 0.22, side: 1.1, py: 0.5, ou: 0.3, oa: -10.6, le: -3.7, re: -10.2 }], [[6], { gx: -0.4, gy: -1.2, gz: 0.3, gaz: -4.4, gel: -1, grl: -3.7, yaw: -0.4, twist: -1.1, shrug: -0.13, bend: -0.6, side: 1.2, oa: 9.2, le: -5.6, re: 11.2 }]],
  tap1: [[[11], { gx: 2, gy: 0.8, gz: -6, gaz: -6.6, gel: 7.1, grl: -60, yaw: 4.3, twist: 1.9, shrug: 0.06, bend: 4.1, side: -1.8, ou: -3, oa: 11.9, le: -45, re: -1.4 }], [[1], { gx: 5, gy: -1.1, gz: -2.1, gaz: -12, gel: 3.7, grl: -60, yaw: -1.8, twist: -2.2, shrug: 0.19, bend: 6.7, side: -5.4, ou: -1, oa: 6.3, le: -43.3, re: 1.5 }]],
  tap2: [[[11], { gx: 0.9, gy: 1.8, gz: -4.9, gaz: -12, gel: 14, grl: -60, yaw: -2.9, twist: -3.6, shrug: 0.05, bend: 2.2, side: 1.2, ou: -3, oa: -3.1, le: 45, re: -1.9 }]],
  town_walk: [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], { gx: 5, gy: -0.9, gz: 6, gaz: -1.1, gel: 3.9, grl: -21.3, yaw: -3.2, twist: -1.6, shrug: 0.1, bend: 1.5, side: 0.5, ou: -0.9, oa: 10.1, le: -23.5, re: -1.2 }]],
  run: [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], { gx: 4.7, gy: -0.9, gz: 5.8, gaz: -0.8, gel: 3.3, grl: -24.6, yaw: -2.7, twist: -0.9, shrug: 0.09, bend: 1.2, side: 0.4, ou: -0.8, oa: 14.5, le: -22, re: 0.3 }]],
  hold: [[[12], { gx: 5, gy: 0.4, gz: -4.7, gaz: -3.5, gel: -2.7, grl: -26.1, yaw: -1.1, twist: -0.7, shrug: -0.08, bend: 0.6, side: 0.6, le: -41.6, re: 0.4 }], [[1], { gx: 2.9, gy: 2, gz: 1, gaz: -12, gel: -14, grl: 9, yaw: 3.1, twist: -3.1, shrug: -0.5, bend: 2.6, side: -1.2, py: -1.3, oa: -2.1, le: -45, re: 3.2 }]],
  tap3: [[[9], { gx: 1.7, gy: -0.6, gz: -3, gaz: -3.4, gel: 0.5, grl: -21.5, yaw: 5, twist: -0.3, shrug: -0.24, bend: 2.3, side: 0.5, py: -0.2, oa: 7, le: -3, re: 9.7 }], [[10], { gx: 1.6, gy: 1.1, gz: -2.1, gaz: 1.1, gel: 5.7, grl: -58.8, yaw: -1, twist: -3.9, shrug: -0.17, bend: 0.6, side: 0.2, py: -0.5, ou: -2, oa: 0.7, le: -5, re: 5 }], [[11], { gx: 0.9, gy: -0.5, gz: 0.5, gaz: -1.6, gel: 1.6, grl: -18.3, yaw: -2.1, twist: -0.8, shrug: -0.06, bend: 1.5, side: -0.3, ou: 0.2, oa: 3, le: -0.5, re: 10.6 }]],
  ready: [[[0, 1], { gy: -0.3, gz: 0.7, gaz: 1.1, gel: 1.5, yaw: -0.6, twist: -0.8, bend: 0.4, ou: -0.3, oa: 1.2 }], [[3], { gx: 2.8, gy: -0.6, gaz: -0.5, gel: -0.5, grl: -1, yaw: -0.2, twist: -1.3, shrug: -0.11, bend: 1.6, side: 1, py: 0.4, ou: 0.7, oa: 9.8, le: -10, re: 0.6 }], [[4], { gx: 1.3, gy: -0.7, gz: 3.2, gaz: 1.8, gel: 1.9, grl: -16, yaw: -0.8, twist: -1, shrug: 0.04, bend: 1.2, side: 0.2, ou: 0.4, oa: -1.2, le: -8.8, re: -2.7 }], [[5], { gx: 1.2, gy: -0.4, gz: 1.5, gaz: 0.7, gel: 0.7, grl: -7.7, yaw: -1.3, twist: -1.2, shrug: -0.04, bend: -0.5, side: -0.9, ou: 0.2, oa: 9.3, le: 9.1, re: -11 }], [[6], { gx: -0.3, gy: -0.7, gz: -1.3, gel: 0.4, grl: -7.7, yaw: 0.6, twist: 0.3, bend: 1.1, side: -0.6, py: 0.2, ou: -0.3, oa: 6, le: 1.8, re: -9.1 }], [[1], { gx: 1.9, gy: -1, gz: 2.2, gaz: 0.9, gel: 4.6, grl: -13.1, yaw: -0.9, twist: -1, shrug: 0.04, bend: 2.1, side: 1, ou: 0.8, oa: -6, le: -24.2, re: -1.4 }], [[2], { gx: -0.4, gy: 0.2, gz: 0.7, gaz: -0.2, grl: -3.3, bend: 0.2, oa: 1.5, le: -4.7, re: -1.1 }]],
  town_stand: [[[0, 1, 2, 3, 4], { gz: 0.7, gaz: 1.1, gel: 1.5, yaw: -0.6, twist: -0.8, bend: 0.4, ou: -0.3, oa: 1.2 }], [[0, 1, 2, 3, 4], { gy: -0.3, grl: -0.3 }]],
  stand: [[[2], { gx: -0.4, gy: 0.3, gz: 0.4, gaz: 0.5, gel: 0.5, grl: -2.1, yaw: -0.2, twist: -0.3, bend: 0.2, oa: 0.4, le: -0.2 }]],
  stand_wipe: [[[9], { gx: 5, gz: 3.8, gaz: 3.5, gel: 2.9, grl: -3.9, yaw: -5.2, twist: -3.5, shrug: 0.04, bend: 2.5, side: 0.4, ou: 2.2, oa: 14.1, le: -44.9, re: -0.2 }], [[1], { gx: 2.7, gy: -0.8, gz: -0.6, gaz: -0.2, grl: -20.1, yaw: -0.6, twist: -0.5, bend: 0.4, side: 0.2, ou: 0.5, oa: -0.2, le: -17.1, re: -0.2 }]],
  big_in: [[[1], { gx: 0.8, gy: -2.5, gz: -1.8, gaz: -12, gel: -2.4, grl: -48.8, yaw: -0.5, twist: -0.3, bend: 0.3, le: -32.9, re: 0.3 }]],
  big_end: [[[3], { gx: -0.3, gaz: -1.5, gel: -0.3, grl: -6.6, twist: -0.2, side: -0.2, py: -0.2, oa: -0.7, le: -4.1, re: 0.5 }], [[4], { gx: 1.8, gy: -0.5, gz: 2, gaz: 1.6, gel: 3.6, grl: -14.3, yaw: -0.7, twist: -1.1, shrug: 0.06, bend: 1.1, side: 0.3, oa: 1.1, le: -17.4 }]],
  fall: [[[1], { gx: -1.4, gy: 0.4, gz: -1.2, gaz: -10.6, gel: -2.6, grl: -37, yaw: -8.2, twist: -7.8, shrug: 0.03, bend: 5.1, side: 7, py: -0.6, ou: -0.8, oa: 32.8, le: -41, re: -2.2 }], [[2], { gx: 1.5, gy: 0.8, gz: 6, gaz: -12, gel: 14, grl: 14.1, yaw: -9.7, twist: 7.4, shrug: 0.5, bend: 7, side: -7, py: 0.3, ou: -2, oa: 18.8, le: -39.2, re: -26.4 }]],
};
for (const m of [STAND, STAND_HITCH, STAND_WIPE, RUN, TOWN_STAND, TOWN_WALK, TAP1, TAP2, TAP3, HOLD, ROLL, BIG_IN, BIG_END, STRUCK_F, STRUCK_B, FALL, READY, BIG_WALK, BIG_WALK_2, BIG_WALK_3]) for (const [keys, by] of FIT[m.name] ?? []) for (const i of keys) {
  const p = (m.keys[i].p = { ...m.keys[i].p }) as Record<string, number>, was = CN_REST as unknown as Record<string, number>;
  for (const [k, v] of Object.entries(by)) p[k] = Math.round(((p[k] ?? was[k] ?? 0) + (v as number)) * 100) / 100;
}
// ---------------------------------------------------------------------------------------------
// BETWEEN THE WALK AND ALL ELSE (told here, after the fitting: each begins and ends in a pose already fitted). `f0`: where in the walk's round, 0 or 12, whichever foot is before him.
/** From one pose to another, `k` of the way. */
const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: Record<string, unknown> = { ...(k < 0.5 ? a : b) }, x = a as Record<string, unknown>, y = b as Record<string, unknown>, z = CN_REST as Record<string, unknown>;
  for (const n of new Set([...Object.keys(x), ...Object.keys(y)])) { const p = x[n] ?? z[n] ?? 0, q = y[n] ?? z[n] ?? 0; if (typeof p === 'number' && typeof q === 'number') o[n] = p + (q - p) * k; }
  return o as Pose;
};
const FEET = ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk'] as const;
const feetOf = (p: Pose): Pose => Object.fromEntries(FEET.map((n) => [n, (p as Record<string, number>)[n] ?? (CN_REST as Record<string, number>)[n]])) as Pose;
const NOTHING: Pose = { d: 0, b: 0, k: 0 };
/** The gun from where it is up to his shoulder, while he is already going: his feet are the walk's from the first picture. */
const lift = (name: string, from: Pose, to: CnMove, f0: number, w: number[], arc: Pose = {}): CnMove => {
  const a = toldByGun({ ...from, ...NOTHING }, CN_REST), n = w.length;
  return { name, n, swings: true, keys: [...w, 1].map((k, i) => {
    const z = to.keys[(f0 + i) % STEPS2].p, b = toldByGun(z, CN_REST), h = Math.sin(Math.PI * k), p = mix(a, b, k) as Record<string, unknown>;
    for (const [q, v] of Object.entries(arc)) p[q] = ((p[q] as number) ?? 0) + (v as number) * h;
    // (the rammer in his hand for the last of it)
    return { f: i, p: { ...p, ...feetOf(z), ...(k >= 0.8 && z.d ? { d: 1, dd: z.dd, b: 0 } : NOTHING) } as Pose };
  }) };
};
/** He stops: the foot that hangs comes down beside the other, and the gun with it. */
const stop = (name: string, from: CnMove, f0: number, to: Pose, w: number[], arc: Pose = {}, step = 5, lands = 0.55): CnMove => {
  const z0 = from.keys[f0].p, a = toldByGun(z0, CN_REST), b = toldByGun({ ...to, ...(to.d ? { d: 1, dd: to.dd } : {}) }, CN_REST), fa = feetOf(z0) as Record<string, number>, fb = feetOf(to) as Record<string, number>;
  return { name, n: w.length, swings: true, keys: [...w, 1].map((k, i) => {
    const h = Math.sin(Math.PI * k), p = mix(a, b, k) as Record<string, number>;
    for (const [q, v] of Object.entries(arc)) p[q] = (p[q] ?? 0) + (v as number) * h;
    // (first the foot behind, then, as that one bears him, the one before: neither slides)
    const n = w.length, t = i / n, s1 = Math.min(1, t / lands), s2 = Math.max(0, (t - 0.5) / 0.5), e = (x: number): number => x * x * (3 - 2 * x), back = f0 === 0 ? 'r' : 'l', fore = f0 === 0 ? 'l' : 'r';
    for (const [sd, q] of [[back, s1], [fore, s2]] as const) for (const c of ['fx', 'fy', 'fz', 'fp', 'ft', 'k']) { const nm = sd + c; p[nm] = fa[nm] + (fb[nm] - fa[nm]) * e(q); if (c === 'fz') p[nm] += Math.sin(Math.PI * q) * step * (sd === back ? 1.3 : 0.7); }
    return { f: i, p: { ...(p as unknown as Pose), ...(to.d && (k > 0.7 || z0.d) ? { d: 1 } : NOTHING) } };
  }) };
};
/** (his right hand goes round the outside of the iron between the rammer and the crook of his arm) */
const ROUND_IT: Pose = { rv: 9, rw: 4 };
const UP = [0.06, 0.2, 0.42, 0.64, 0.82, 0.94];
/** (the gun at his hip as he runs; on its foot before him as he rams; on its foot beside him, loaded) */
const LIFTS = [0, 12].map((f0) => lift(`big_lift_${f0}`, RUN.keys[f0 === 0 ? 0 : 8].p, BIG_WALK, f0, UP));
const TAKES = [lift('big_take', down(15, -4.5, { em: 0.5 }), BIG_WALK, 1, UP, ROUND_IT), lift('big_take_3', LAID, BIG_WALK_3, 1, UP)];
const SETS = [0, 12].flatMap((f0) => [stop(`big_set_${f0}`, BIG_WALK, f0, down(15, -4.5, { em: 0.5 }), [0, 0.2, 0.5, 0.78, 0.95], ROUND_IT), stop(`big_set_3_${f0}`, BIG_WALK_3, f0, LAID, [0, 0.2, 0.5, 0.78, 0.95])]);
/** LET GO: he swings round (the game turns him through the sides between), the gun coming down off his shoulder, his back foot up and STAMPED, and he is behind it. */
const PLANTS = [0, 12].map((f0) => stop(`big_plant_${f0}`, BIG_WALK_3, f0, LAID, [0.12, 0.35, 0.62, 1], { pz: 4.4, pitch: -9, roll: -3 }, 17, 0.8));

export const CN_MOVES: Record<string, CnMove> = Object.fromEntries([STAND, STAND_HITCH, STAND_WIPE, RUN, TOWN_STAND, TOWN_WALK, TAP1, TAP2, TAP3, HOLD, ROLL, CANNONBALL, BIG_IN, BIG_1, BIG_2, BIG_3, BIG_GO, BIG_END, STRUCK_F, STRUCK_B, FALL, READY, BIG_WALK, BIG_WALK_2, BIG_WALK_3, ...LIFTS, ...TAKES, ...SETS, ...PLANTS].map((m) => [m.name, m]));
