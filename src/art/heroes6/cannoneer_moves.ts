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
const at = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
/** A free hand, from the middle of his chest; open, its palm this way, or a fist. */
const lh = (lx: number, ly: number, lz: number, lp: Pose['lp'] = null): Pose => ({ l: 'free', lx, ly, lz, lp });
const rh = (rx: number, ry: number, rz: number, rp: Pose['rp'] = null): Pose => ({ r: 'free', rx, ry, rz, rp });
const cos = (a: number): number => Math.cos((a * Math.PI) / 180), sin = (a: number): number => Math.sin((a * Math.PI) / 180);

/** HOW HE STANDS: planted wide, belly out, leaning back against what he carries; the gun lies across him in both hands like a cask of ale. */
const HOLD_G = G(17.5, -14, -9, 80, 20, 60);
export const CN_REST: Pose = {
  ...L(8, 2), ...R(-8, -2), pz: -1.6, px: -1, yaw: -10, twist: -2, pitch: -6, bend: -3, faceTurn: 4, faceUp: 0, ...HOLD_G, l: 'gun', r: 'gun', le: 0, re: 0, em: 0.35,
};
/** He, once round to his right (the same pose, its turns said a whole turn on). */
const round = (p: Pose, d = -360): Pose => ({ ...p, yaw: (p.yaw ?? 0) + d, faceTurn: (p.faceTurn ?? 0) + d, gaz: (p.gaz ?? 0) + d, lft: (p.lft ?? 0) + d, lk: (p.lk ?? 0) + d, rft: (p.rft ?? 0) + d, rk: (p.rk ?? 0) + d });
/** The gun carried on his right shoulder, its mouth up behind him. */
const ON_SHOULDER = G(12.5, -15.5, 3, -174, 36, 0);

// ---------------------------------------------------------------------------------------------
// THE TAP: three shots. Each kick throws him back a step and he makes the next one out of it.
/** ONE, FROM THE RIGHT: the gun under his right arm, his seat sunk behind it, hip and shoulder thrown in. */
const C1: Pose = { ...L(6, 3, 0, 0, 10, 10), ...R(-17, -4, 0, 0, -60, -44), px: -10, pz: -8, yaw: -46, twist: -14, pitch: -4, bend: 2, ...G(0, -21, -6, -14, 8, 0), em: 0.5 };
const TAP1: CnMove = {
  name: 'tap1', n: 22, hit: 5, chain: 14, keys: [
    at(0),
    at(3, { ...L(9, 2, 4, -8, 6, 8), ...R(-12, -3, 0, 0, -62, -46), px: -8, pz: -7, yaw: -50, twist: -18, pitch: -8, bend: -2, side: 5, ...G(-4, -21, -1, 4, -3, 0), em: 0.8 }),
    at(4, { ...L(17, 2, 3, -6, 4, 6), ...R(-12, -3, 0, 14, -50, -36), px: 0, pz: -6, yaw: -30, twist: -14, pitch: 4, bend: 2, ...G(1, -20, 1, 2, 0, 0), em: 1 }),
    at(5, { ...L(22, 2, 0, 0, 4, 6), ...R(-12, -3, 0, 34, -34, -22), px: 14, pz: -6, yaw: -16, twist: -4, pitch: 9, bend: 6, ...G(4, -19, 3, 0, 2, 0), em: 1 }),
    at(6, { ...L(22, 2, 0, -10, 4, 6), ...R(-12, -3, 0, 20, -40, -28), px: 4, pz: -5, yaw: -30, twist: -14, pitch: -4, bend: -8, faceUp: -6, ...G(-3, -20, 3, 4, 10, 0), em: 0.7 }),
    at(7, { ...L(19, 2, 4, -22, 6, 8), ...R(-16, -3, 3, 0, -54, -40), px: -5, pz: -4, yaw: -50, twist: -24, pitch: -13, bend: -10, faceUp: -8, ...G(-7, -21, 3, 8, 22, 0) }),
    at(9, { ...L(12, 3, 5, -18, 8, 10), ...R(-25, -4, 0, 0, -62, -46), px: -14, pz: -7, yaw: -56, twist: -24, pitch: -14, bend: -6, faceUp: -4, ...G(-6, -22, -1, 2, 24, 0) }),
    at(11, { ...L(6, 3, 0, 0, 10, 10), ...R(-25, -4, 0, 0, -62, -46), px: -15, pz: -10.5, yaw: -54, twist: -18, pitch: -6, bend: 2, ...G(-2, -22, -5, -8, 12, 0) }),
    at(14, C1),
    at(18, { ...L(8, 2.5, 0, 0, 14, 12), ...R(-12, -3, 2, 6, -46, -34), px: -4, pz: -4, yaw: -26, twist: -6, pitch: -5, ...G(11, -20, -8, 40, 14, 34) }),
    at(22),
  ],
};
/** TWO, FROM THE LEFT: the kick has his right shoulder; he goes with it, right round on his heel, the gun flung out before him, and it speaks as it comes round. */
const turn = (h: number, rel: number, el: number, lean: number, deep: number, out = 0): Pose => {
  // (`h`: the way his chest looks; the gun before it, pointing `rel` to his left of that; he hangs back from it)
  const x = 17 + out, y = -13;
  return { yaw: h + 14, twist: -14, pitch: -lean * cos(h), roll: lean * sin(h), px: -8 - cos(h) * 4, py: -sin(h) * 4, pz: -deep, ...G(x * cos(h) - y * sin(h), x * sin(h) + y * cos(h), -7, h + rel, el, 40) };
};
const C2: Pose = round({ ...L(9, 2, 0, 0, 10, 12), ...R(-15, -3, 0, 0, -50, -36), px: -9, pz: -8.5, yaw: -20, twist: -8, pitch: 0, bend: 4, faceTurn: 0, ...G(13, -16, -8, 26, 8, 30), em: 0.5 });
const TAP2: CnMove = {
  name: 'tap2', n: 23, hit: 7, chain: 16, keys: [
    at(0, C1),
    at(2, turn(-128, 52, 4, 8, 9), { ...L(0, -2, 5, 0, -80, -80), ...R(-14, -1, 0, 24, -130, -130), faceTurn: -60, em: 0.7 }),
    at(4, turn(-222, 74, 2, 12, 9.5, 2), { ...L(-16, -8, 4, 0, -190, -190), ...R(-12, 0, 0, 26, -230, -230), faceTurn: -270, em: 0.85 }),
    at(6, turn(-318, 78, 2, 10, 9, 2), { ...L(4, 0, 6, 0, -330, -330), ...R(-12, -1, 0, 28, -350, -350), px: -2, faceTurn: -352, em: 1 }),
    at(7, round({ ...L(20, 2, 0, 0, 0, 4), ...R(-12, -2, 0, 36, -20, -14), px: 14, pz: -7, yaw: 0, twist: -20, pitch: 6, bend: 8, side: 6, faceTurn: 0, ...G(9, -17, 1, 0, 2, 20), em: 1 })),
    at(8, round({ ...L(20, 2, 0, -12, 0, 4), ...R(-12, -2, 0, 16, -30, -20), px: 3, pz: -5, yaw: -14, twist: -24, pitch: -6, bend: -8, side: 8, faceTurn: 0, ...G(6, -18, 3, -6, 14, 20), em: 0.7 })),
    at(10, round({ ...L(13, 2, 5, -20, 4, 6), ...R(-22, -3, 0, 0, -50, -36), px: -11, pz: -5, yaw: -34, twist: -28, pitch: -15, bend: -10, side: 6, faceTurn: 0, faceUp: -6, ...G(4, -19, 3, -14, 30, 20), em: 0.6 })),
    at(12, round({ ...L(8, 2, 0, 0, 8, 10), ...R(-22, -3, 0, 0, -52, -38), px: -13, pz: -10.5, yaw: -30, twist: -18, pitch: -5, bend: 3, faceTurn: 0, ...G(8, -18, -4, 4, 16, 24), em: 0.5 })),
    at(16, C2),
    at(19, round({ ...L(8, 2, 0, 0, 14, 12), ...R(-11, -2, 2, 6, -44, -32), px: -4, pz: -4, yaw: -14, pitch: -4, ...G(16, -15, -8, 56, 15, 46) })),
    at(23, round(CN_REST)),
  ],
};
/** THREE, FROM THE CHEST: he drops behind it, and leaps: both feet off the floor, both arms out, the gun before his breast; and it throws him back whole. */
const TAP3: CnMove = {
  name: 'tap3', n: 23, hit: 6, chain: 17, keys: [
    at(0, { ...C2, ...round(C2, 360) }),
    at(4, { ...L(6, 1, 0, 0, 14, 16), ...R(-9, -2, 0, 20, -20, -18), px: -7, pz: -13, yaw: -20, twist: -6, pitch: 10, bend: 16, faceUp: 6, ...G(12, -11, -2, 8, 6, 20), em: 0.9 }),
    at(5, { ...L(8, 1, 0, 30, 8, 10), ...R(-9, -2, 0, 48, -16, -12), px: 3, pz: -4, yaw: -22, twist: -8, pitch: 10, bend: 6, faceUp: 2, ...G(13, -11, 1, 3, 2, 14), em: 1 }),
    at(6, { ...L(14, 1, 7, 34, 6, 10), ...R(-16, -2, 8, 56, -14, -8), px: 17, pz: 5, yaw: -26, twist: -12, pitch: 10, bend: 4, faceUp: 0, ...G(13.5, -13, 4, 0, 2, 10), em: 1 }),
    at(7, { ...L(17, 1, 11, 10, 6, 10), ...R(-6, -2, 9, 30, -14, -8), px: 5, pz: 7, yaw: -24, twist: -12, pitch: -8, bend: -10, faceUp: -4, ...G(9, -15, 3, 2, 10, 10), em: 0.7 }),
    at(9, { ...L(14, 2, 13, -26, 8, 12), ...R(2, -2, 9, -14, -20, -14), px: -8, pz: 4, yaw: -26, twist: -12, pitch: -22, bend: -12, faceUp: -8, ...G(8, -17, 4, 4, 30, 14) }),
    at(11, { ...L(6, 2, 3, -20, 12, 14), ...R(-16, -3, 0, 0, -40, -30), px: -15, pz: -5, yaw: -24, twist: -8, pitch: -13, bend: -4, ...G(10, -17, 0, 12, 22, 20) }),
    at(12.5, { ...L(3, 2, 0, 0, 14, 16), ...R(-18, -3, 0, 0, -44, -34), px: -14, pz: -13, yaw: -20, twist: -4, pitch: 2, bend: 10, faceUp: -4, ...G(13, -15, -7, 26, 8, 30) }),
    at(17, { ...L(4, 2, 0, 0, 14, 16), ...R(-15, -3, 0, 0, -42, -32), px: -7, pz: -7, yaw: -16, pitch: -3, bend: 2, ...G(16, -14, -8, 60, 14, 48), em: 0.4 }),
    at(20, { ...L(6, 2, 1.6, 0, 15, 15), ...R(-10, -2, 0, 0, -36, -28), px: -3, pz: -3.4 }),
    at(23),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE HOLD: gun up on his shoulder, a keg off his back over the other, slapped down as a man sets down a beer barrel.
const bent: Pose = { ...L(13, 3, 0, 0, 20, 24), ...R(-12, -3, 0, 30, -26, -20), px: 5, pz: -13, yaw: -30, twist: -14, pitch: 18, bend: 26, faceTurn: 24, faceUp: -20, ...G(10, -16, 4, -160, 34, 0) };
const HOLD: CnMove = {
  name: 'hold', n: 25, hit: 10, keys: [
    at(0),
    at(4, { ...ON_SHOULDER, px: 1, pz: -3.5, yaw: 8, twist: 10, pitch: -8, bend: -6, faceTurn: 24, ...lh(-9, 12, 12, [0, 0, -1]), le: -20 }),
    at(5, { ...ON_SHOULDER, px: 1, pz: -4, yaw: 8, twist: 10, pitch: -8, bend: -6, faceTurn: 24, l: 'keg', less: 1, k: 1, kx: -10, ky: 13, kz: 5, kaz: 0, kel: 90, le: -20 }),
    at(7.5, { ...ON_SHOULDER, ...L(12, 3, 3, 0, 18, 18), px: 2, pz: -1, yaw: -8, twist: -4, pitch: -4, bend: -2, faceTurn: 24, l: 'keg', less: 1, k: 1, kx: 9, ky: 19, kz: 8, kaz: 180, kel: 70 }),
    at(9, { ...bent, px: 4, pz: -7, pitch: 10, bend: 14, l: 'keg', less: 1, k: 1, kx: 18, ky: 17, kz: -8, kaz: 180, kel: 80 }),
    at(10, { ...bent, l: 'keg', less: 1, k: 1, kf: 1, kx: 27, ky: 19, kz: 6, kaz: 0, kel: 90, kl: 0.01 }),
    at(11, { ...bent, pz: -14.5, bend: 28, l: 'keg', less: 1, k: 1, kf: 1, kx: 27, ky: 19, kz: 6, kaz: 0, kel: 90, kl: 0.03 }),
    at(13, { ...bent, pz: -13, bend: 24, l: 'keg', less: 1, k: 1, kf: 1, kx: 27, ky: 19, kz: 6, kaz: 0, kel: 90, kl: 0.05 }),
    at(17, { ...ON_SHOULDER, ...L(11, 2.5), ...R(-10, -2, 0, 6, -32, -26), px: -1, pz: -5, yaw: -16, twist: -6, pitch: 0, bend: 4, faceTurn: 14, less: 1, ...lh(16, 14, -4) }),
    at(21, { px: -1, pz: -3, pitch: -6, bend: -2, less: 1, ...G(16, -15, -3, 100, 52, 40), ...lh(17, 5, 2) }),
    at(25, { less: 1 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE ROLL: over his left shoulder, the gun hugged to his chest: a cask going down a ramp. Nine pictures over, four up out of it.
const HUG = GL(13.5, -12, -3, 78, 34, 60);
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
  name: 'roll', n: 13, local: true, keys: [
    at(0),
    over(1, 40, 25, 0.3, 4), over(2, 88, 20, 0.8, 4), over(3, 132, 18.5, 1, 2), over(4, 178, 19, 1, 0), over(5, 224, 19, 1, 0), over(6, 268, 18.5, 1, 0), over(7, 306, 20, 0.8, 0),
    at(9, { ...L(10, 2, 0, 0, 16, 16), ...R(-10, -2, 0, 24, -26, -20), px: -2, pz: -14, yaw: -14, pitch: 368, bend: 18, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 384, ...HUG }),
    at(13, { pitch: 354, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE BIG ONE. The butt stamped down, a ball in, and all of him on the rammer: once, twice, three times. Then he crouches behind it and holds on.
const POST = GF(23, -1, 3.6, 0, 82, 0);
const OVER_GUN: Pose = { ...POST, ...L(9, 3, 0, 0, 24, 24), ...R(-7, -3, 0, 0, -30, -28), yaw: 0, twist: 0, faceTurn: 0 };
/** On the rammer: how deep its head is, and he with it. */
const down = (dd: number, pz: number, more: Pose = {}): Pose => ({ ...OVER_GUN, px: 1, pz, pitch: 16, bend: 18, faceUp: -24, d: 1, dd, l: 'rod', r: 'rod', ...more });
const upOn = (dd: number, more: Pose = {}): Pose => ({ ...OVER_GUN, ...L(9, 3, 0, 26, 20, 22), ...R(-7, -3, 0, 30, -24, -24), px: 3, pz: 1, pitch: -4, bend: -6, faceUp: 12, d: 1, dd, l: 'rod', r: 'rod', ...more });
const BIG_IN: CnMove = {
  name: 'big_in', n: 24, hit: 6, keys: [
    at(0),
    at(3.5, { ...L(9, 3, 0, 14, 20, 20), ...R(-7, -3, 0, 16, -30, -28), px: 0, pz: 0, yaw: -4, pitch: -10, bend: -10, faceUp: 10, ...G(17, -6, 2, 30, 78, 40), em: 0.4 }),
    at(6, { ...OVER_GUN, px: 2, pz: -11, pitch: 14, bend: 20, faceUp: -12, em: 0.4 }, { r: 'gun', l: 'gun', ru: 14, rv: -8, rw: 0 }),
    at(8, { ...OVER_GUN, px: 1, pz: -9, pitch: 10, bend: 14, faceUp: -8 }, { r: 'gun', l: 'gun', ru: 14, rv: -8, rw: 0 }),
    at(10, { ...OVER_GUN, px: 0, pz: -4, yaw: -10, pitch: 0, bend: 4, faceUp: -10, ...rh(4, -19, -12) }),
    at(12, { ...OVER_GUN, px: 1, pz: -2, pitch: 2, bend: 6, faceUp: -20, ...rh(24, -5, -1), b: 1, bd: 0 }),
    at(13, { ...OVER_GUN, px: 1, pz: -3, pitch: 4, bend: 8, faceUp: -22, ...rh(24, -6, -3), b: 1, bd: 6 }),
    at(15, { ...upOn(2), px: 1, pz: -3, pitch: 0, bend: 4, faceUp: 0, em: 0.45 }),
    at(17.5, upOn(1, { em: 0.45 })),
    at(20, down(19, -11, { em: 0.5 })),
    at(21, down(19.5, -12, { em: 0.5 })),
    at(24, down(19, -9.5, { em: 0.45 })),
  ],
};
const ram = (name: string, wild: number, em: number): CnMove => ({
  name, n: 24, hit: 17, loop: true, keys: [
    at(0, down(19, -9.5, { em })),
    at(5, down(18, -8, { em: em + 0.05, bend: 14, faceUp: 6, faceTurn: 10 })),
    at(10, upOn(6 - wild * 3, { em })),
    at(14, upOn(2, { em: em + 0.05 }), wild > 0.5 ? { ...L(9, 3, 7, 30, 20, 22), ...R(-7, -3, 8, 34, -24, -24), pz: 8, px: 6 } : { pz: 3, px: 4 }),
    at(17, down(20 + wild * 2, -12 - wild * 2, { em: em + 0.2, bend: 22 + wild * 5 }), wild > 0.5 ? { ...R(-7, -3, 5, 40, -24, -22) } : {}),
    at(18.5, down(20 + wild * 2, -13 - wild * 2, { em: em + 0.15, bend: 24 + wild * 5 })),
    at(24, down(19, -9.5, { em })),
  ],
});
const BIG_1 = ram('big_1', 0, 0.5), BIG_2 = ram('big_2', 1, 0.7);
/** Behind it, down on his haunches, his cheek turned away, both hands holding it to the floor. */
const LAID: Pose = { ...GF(4, -17, 3.8, 0, 56, 0), ...L(5, 5, 0, 0, 34, 40), ...R(-19, -3, 0, 44, -24, -22), px: -11, pz: -13, yaw: -16, twist: -6, pitch: 6, bend: 14, side: -6, faceTurn: 24, faceUp: -10, faceTilt: -10, ...lh(3, 10, 12, [0, -1, 0]), r: 'gun', ru: 13, rv: 5, rw: 3, em: 1, shut: 1 };
const BIG_3: CnMove = {
  name: 'big_3', n: 16, loop: true, keys: [
    at(0, LAID), at(2, LAID, { px: -11.6, pz: -13.6, bend: 15 }), at(4, LAID, { px: -10.8, pz: -13 }), at(6, LAID, { px: -11.8, pz: -14, bend: 16, faceTurn: 30 }), at(8, LAID, { px: -11, pz: -13.2 }), at(10, LAID, { px: -11.7, pz: -14, bend: 16 }), at(12, LAID, { px: -10.9, pz: -13.1, faceTurn: 27 }), at(14, LAID, { px: -11.6, pz: -13.7 }), at(16, LAID),
  ],
};
/** He, thrown: the gun gone up out of the floor and he behind it, his heels over his head; he comes down on his seat and slides. */
const seat: Pose = { ...L(20, 4, 3, -40, 20, 24), ...R(14, -5, 2, -36, -22, -26), px: -14, pz: -19.5, yaw: -12, twist: -4, pitch: -34, bend: 12, faceUp: 4 };
const BIG_GO: CnMove = {
  name: 'big_go', n: 18, hit: 3, keys: [
    at(0, LAID),
    at(2, LAID, { px: -13, pz: -16, bend: 22, side: -10, faceTurn: 40, faceUp: -20 }),
    at(3, LAID, { ...GF(3, -17, 3.6, 0, 58, 0), px: -13, pz: -14, bend: 10, faceTurn: 30, em: 1 }),
    at(4, { ...L(6, 5, 6, -10, 30, 36), ...R(-14, -3, 4, 30, -24, -22), px: -13, pz: -3, yaw: -18, twist: -10, pitch: -22, bend: -14, faceUp: 6, shut: 1, em: 0.8, ...G(9, -17, -8, 2, 66, 0), ru: 6, rv: 5, rw: 0 }),
    at(6, { ...L(14, 5, 22, -34, 20, 24), ...R(4, -4, 20, -20, -20, -20), px: -14, pz: 11, yaw: -20, twist: -10, pitch: -46, bend: -18, faceUp: 10, shut: 1, ...G(13, -17, 4, 6, 84, 0), em: 0.7 }),
    at(9, { ...L(18, 5, 31, -60, 20, 24), ...R(8, -4, 33, -40, -20, -20), px: -15, pz: 11, yaw: -20, twist: -8, pitch: -70, bend: -8, faceUp: 20, ...G(14, -13, 6, 50, 74, 30), em: 0.5 }),
    at(12, { ...L(20, 5, 22, -56, 20, 24), ...R(13, -4, 21, -44, -20, -20), px: -15, pz: -10, yaw: -16, twist: -6, pitch: -56, bend: 4, faceUp: 14, ...G(18, -14, 2, 66, 50, 40) }),
    at(13.5, seat, { ...G(17, -14, -5, 74, 26, 52), pz: -20.5 }),
    at(15, seat, { ...G(17, -14, -4, 74, 30, 52), pitch: -40, ...L(20, 4, 7, -44, 20, 24), ...R(14, -5, 6, -40, -22, -26) }),
    at(18, seat, { ...G(17, -14, -5, 76, 26, 54), pitch: -30 }),
  ],
};
const BIG_END: CnMove = {
  name: 'big_end', n: 20, keys: [
    at(0, seat, { ...G(17, -14, -5, 76, 26, 54), pitch: -30 }),
    at(4, seat, { ...G(18, -14, -7, 78, 18, 56), pitch: -14, bend: 16, faceTurn: 30, faceUp: -6 }),
    at(7, seat, { ...G(18, -14, -7, 78, 18, 56), pitch: -6, bend: 20, faceTurn: -30, faceUp: -6 }),
    at(10, { ...L(7, 4, 0, 0, 24, 26), ...R(4, -5, 0, 0, -26, -28), px: -8, pz: -17, yaw: -12, pitch: 14, bend: 26, faceTurn: 6, faceUp: 0, ...G(19, -14, -7, 80, 14, 58) }),
    at(14, { ...L(8, 3, 0, 0, 18, 18), ...R(-4, -3, 0, 0, -30, -28), px: -2, pz: -9, pitch: 8, bend: 12, ...G(18.5, -14, -8, 80, 16, 60) }),
    at(20),
  ],
};

// ---------------------------------------------------------------------------------------------
// STRUCK: it is like hitting a barrel: he rocks, takes one step, and comes back with his jaw out.
const STRUCK_F: CnMove = {
  name: 'struck_f', n: 12, keys: [
    at(0), at(1, { px: -4, pz: -3, pitch: -9, bend: -10, faceUp: -12, ...G(15, -15, -7, 80, 28, 60) }),
    at(3, { ...L(10, 2, 3, -14), ...R(-17, -3, 2, 0, -44, -34), px: -11, pz: -5, yaw: -20, pitch: -14, bend: -14, side: 6, faceUp: 20, faceTilt: 10, ...G(14, -15, -3, 76, 36, 60), shut: 1 }),
    at(5, { ...L(8, 2), ...R(-20, -3, 0, 0, -46, -36), px: -12, pz: -9, yaw: -18, pitch: -4, bend: 0, faceUp: 4, ...G(16, -14, -8, 80, 20, 60) }),
    at(8, { ...R(-15, -3, 2, 10, -40, -32), px: -3, pz: -6, pitch: 6, bend: 12, faceUp: -12, ...G(18.5, -14, -9, 80, 14, 60) }), at(12),
  ],
};
const STRUCK_B: CnMove = {
  name: 'struck_b', n: 12, keys: [
    at(0), at(1, { px: 4, pz: -3, pitch: 0, bend: -12, faceUp: 14 }),
    at(3, { ...L(20, 2, 2, -6), ...R(-8, -2, 0, 34, -30, -22), px: 11, pz: -7, pitch: 12, bend: 18, faceUp: -18, ...G(19, -14, -8, 78, 8, 60), shut: 1 }),
    at(5, { ...L(22, 2), ...R(-7, -2, 0, 40, -28, -20), px: 13, pz: -10, pitch: 10, bend: 20, faceUp: -10, ...G(18, -14, -9, 80, 12, 60) }),
    at(8, { ...L(15, 2, 2, 0), px: 4, pz: -5, yaw: -26, twist: -10, pitch: -4, bend: 0, faceTurn: -50, ...G(14, -19, -8, 62, 20, 60) }), at(12, {}),
  ],
};
/** HIS FALL: he sits down like a wall coming down; looks at the gun; pats it twice; and tips over sideways. */
const SAT: Pose = { ...L(20, 5, 1.4, -30, 24, 26), ...R(16, -6, 1, -26, -26, -28), px: -7, pz: -20.6, yaw: -8, twist: 0, pitch: -8, bend: 12, ...G(19, -13, -13, 82, 8, 60) };
const pat = (dz: number): Pose => ({ ...lh(23, 6, -3 + dz, [0, 0, -1]) });
const FALL: CnMove = {
  name: 'fall', n: 76, local: true, keys: [
    at(0),
    at(2, { px: -5, pz: -4, pitch: -10, bend: -12, faceUp: 20, shut: 1, ...G(15, -15, -6, 80, 28, 60) }),
    at(7, { ...L(12, 3, 0, -12, 18, 18), ...R(-4, -3, 0, 0, -30, -26), px: -9, pz: -8, pitch: -2, bend: 2, faceUp: 6 }),
    at(11, { ...L(16, 4, 0, -18, 22, 22), ...R(4, -4, 0, -6, -28, -28), px: -11, pz: -13, pitch: 0, bend: 6, faceUp: 0, ...G(18, -14, -9, 80, 16, 60) }),
    at(15, SAT, { pz: -21, pitch: -4, bend: 20, faceUp: -14 }),
    at(16.5, SAT, { ...L(20, 5, 6, -44, 24, 26), ...R(16, -6, 5, -40, -26, -28), pz: -20.2, pitch: -14, bend: 10, faceUp: -4 }),
    at(19, SAT), at(26, SAT, { bend: 14, faceUp: -30, faceTurn: 14 }),
    at(32, SAT, { bend: 16, faceUp: -36, faceTurn: 16 }, pat(6)),
    at(35, SAT, { bend: 17, faceUp: -38, faceTurn: 16 }, pat(0)), at(39, SAT, { bend: 16, faceUp: -36, faceTurn: 16 }, pat(6)), at(42, SAT, { bend: 17, faceUp: -38, faceTurn: 16 }, pat(0)),
    at(48, SAT, { bend: 18, faceUp: -30, faceTurn: 6, em: 0.2 }, pat(0)),
    at(53, SAT, { px: -6, py: -3, pz: -19, roll: 22, side: 10, bend: 14, faceUp: -20, faceTilt: 24, shut: 1, em: 0.1 }, pat(0)),
    at(58, { ...L(16, -3, 6, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -14, yaw: -8, twist: 0, roll: 80, side: 6, pitch: 0, bend: 14, faceUp: -10, faceTilt: 80, shut: 1, ...G(22, -9, -7, 84, 0, 60), ...lh(18, 3, 8), em: 0 }),
    at(60, { ...L(16, -3, 5, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -15.4, yaw: -8, twist: 0, roll: 84, side: 4, pitch: 0, bend: 14, faceUp: -10, faceTilt: 86, shut: 1, ...G(22, -9, -8, 84, 0, 60), ...lh(18, 3, 6), em: 0 }),
    at(76, { ...L(16, -3, 5, 10, 0, 0), ...R(14, -8, 0, 10, -14, -10), px: -4, py: -9, pz: -15.4, yaw: -8, twist: 0, roll: 84, side: 4, pitch: 0, bend: 14, faceUp: -10, faceTilt: 86, shut: 1, ...G(22, -9, -8, 84, 0, 60), ...lh(18, 3, 6), em: 0 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// STANDING AND GOING
const STAND: CnMove = { name: 'stand', loop: true, n: 60, keys: [
  at(0), at(14, { pz: -3, bend: 0, gz: -9.8, gel: 18 }), at(30, { px: 1, py: 1.4, pz: -2, yaw: -8, roll: -1.6, side: 2, bend: -4 }), at(44, { px: 0.4, py: 0.8, pz: -3.2, bend: 0, gz: -9.8, gel: 18, faceTurn: -6 }), at(60),
] };
/** (a habit: it slips, and he hitches it up with his belly) */
const STAND_HITCH: CnMove = { name: 'stand_hitch', n: 36, keys: [
  at(0), at(8, { pz: -4.5, bend: 6, pitch: -4, faceUp: -10, gz: -12, gel: 12 }), at(12, { pz: -6, bend: 8, pitch: -4, faceUp: -14, gz: -12.5, gel: 11 }), at(15, { ...L(8, 2, 0, 14), ...R(-8, -2, 0, 16), pz: 1.4, bend: -10, pitch: -8, faceUp: 2, gx: 17, gz: -4, gel: 30 }),
  at(19, { pz: -4.6, bend: 2, gz: -9.6, gel: 17 }), at(25, { pz: -1.8, side: 3, faceTilt: 8 }), at(36),
] };
/** (another: the gun up on his shoulder, and he wipes his brow with the back of his arm) */
const STAND_WIPE: CnMove = { name: 'stand_wipe', n: 56, keys: [
  at(0), at(10, ON_SHOULDER, { pz: -2.6, yaw: -6, bend: -2, ...lh(15, 12, -6) }), at(18, ON_SHOULDER, { pz: -1.4, bend: -6, faceUp: 8, faceTurn: 8, ...lh(11, 8, 13), le: -34 }), at(24, ON_SHOULDER, { pz: -1.6, bend: -6, faceUp: 8, faceTurn: -4, ...lh(12, -1, 14), le: -34 }),
  at(30, ON_SHOULDER, { pz: -1.8, bend: -5, faceUp: 6, faceTurn: 10, ...lh(11, 9, 13), le: -34 }), at(38, ON_SHOULDER, { pz: -3, bend: 0, faceUp: 0, ...lh(12, 18, -10) }), at(46, { ...G(16, -15, -3, 104, 50, 40), pz: -2.4, ...lh(16, 6, -2) }), at(56),
] };
const TOWN: Pose = { ...ON_SHOULDER, ...L(4, 1, 0, 0, 20, 16), ...R(-3, -1, 0, 0, -26, -20), px: -1, pz: -0.6, yaw: -4, twist: -2, pitch: -4, bend: -2, side: 2, faceTurn: 6, ...lh(9.5, 13, -1) };
const TOWN_STAND: CnMove = { name: 'town_stand', loop: true, n: 60, keys: [
  at(0, TOWN), at(15, TOWN, { pz: -1.8, bend: 1, gz: 2.4 }), at(30, TOWN, { py: 1.2, roll: -1.4, side: 3, bend: -3, faceTurn: 16 }), at(46, TOWN, { py: 0.4, pz: -1.8, bend: 1, gz: 2.4, faceTurn: -8 }), at(60, TOWN),
] };
/** What the game carries him in one picture (4.6 tiles a second, 27.7 of his lengths a tile). */
const GOES = (4.6 * 32) / (2 / Math.sqrt(3)) / 30;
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
const RUN = going('run', 16, CN_REST, { lean: 9, hunch: 5, sink: 4.2, sway: 7 }, (st, ro) => G(18.5, -14, -7 - st * 1.0, 78 + ro * 2, 24 - st * 2, 60));
const TOWN_WALK = going('town_walk', 16, TOWN, { lean: 3, hunch: 1, sink: 3, sway: 6 }, (st, ro) => ({ ...ON_SHOULDER, gz: 3 - st * 0.8, ...lh(3 + ro * 9, 19, -14 + Math.abs(ro) * 2) }));

export const CN_MOVES: Record<string, CnMove> = Object.fromEntries([STAND, STAND_HITCH, STAND_WIPE, RUN, TOWN_STAND, TOWN_WALK, TAP1, TAP2, TAP3, HOLD, ROLL, BIG_IN, BIG_1, BIG_2, BIG_3, BIG_GO, BIG_END, STRUCK_F, STRUCK_B, FALL].map((m) => [m.name, m]));
