// THE CANNONEER DRAWN LARGE: WHAT HE DOES WITH HIS GUN (keys; thirty pictures a second), on his bones (cannoneer_bones.ts), out of how he stands (cannoneer_stands.ts).
// x is the way he faces, y to his left. Every shot is told in the same measure: hands' breadths of a man of 62 dots; `S` makes his of it.
import { CF_BUILD, cfIron, gunAt, poseCf, toes } from './cannoneer_bones';
import type { CfMove, K, Pose } from './cannoneer_bones';
import { CF_REST } from './cannoneer_stands';
import { add, cross, len, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

const S = 1.25;
/** His feet, from under his own hips' middle line: so far ahead, so far out to the left. */
const L = (x: number, y: number, z = 0, up = 0, turn = 16, knee = 14): Pose => ({ lfx: x * S, lfy: y * S - 3.4, lfz: z * S + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -34, knee = -26): Pose => ({ rfx: x * S, rfy: y * S + 3.4, rfz: z * S + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx: gx * S, gy: gy * S, gz: gz * S, gaz, gel, grl, gf: 0, gl: 0 });
const DRAWN: Pose = { pz: -1.6, px: -1, py: 0, yaw: -10, roll: 0, twist: -2, pitch: -6, bend: -3, side: 0, hunch: 4, shrug: 0, faceTurn: 4, faceUp: 0, faceTilt: 0, ...L(8, 2), ...R(-8, -2), ...G(18, -15, -13, 82, 7, 175), l: 'over', ou: 25, oa: 170, r: 'gun', le: 0, re: 0, em: 0.35 };
/** BOTH HANDS ON THE IRON. He is as wide as two men, and what a narrow man reaches he does not: the gun is brought nearer, and his left hand back along it, till both arms reach it with a little
 * bend left in them. */
function held(p: Pose): Pose {
  const o: Pose = { ...p }, arm = (CF_BUILD.upperArm + CF_BUILD.foreArm) * 0.955;
  for (let i = 0; i < 90; i++) {
    const a = poseCf({ name: '', n: 1, keys: [{ f: 0, p: o }] }, CF_REST, 0, false), g = a.gun, l = norm(cross([0, 0, 1], g.u), [0, 1, 0]), up = cross(g.u, l), w = ((o.oa ?? 170) * Math.PI) / 180, ou = o.ou ?? 25, r = cfIron(ou) + 1.5;
    const L: V3 = add(gunAt(g, ou), add(mul(up, Math.cos(w) * r), mul(l, Math.sin(w) * r))), R = gunAt(g, -1.8);
    const over = (sh: V3, t: V3): V3 => { const d = sub(sh, t), k = len(d) - arm; return k > 0 ? mul(norm(d), k) : [0, 0, 0]; };
    // (and out of his belly, where his arm cannot go)
    const off = (h: V3, t: V3): V3 => { const d = sub(h, t); return len(d) > 0.4 ? d : [0, 0, 0]; };
    const dl = o.l === 'over' ? add(over(a.s.shoulderL, L), off(a.s.handL, L)) : ([0, 0, 0] as V3), dr = add(over(a.s.shoulderR, R), off(a.s.handR, R));
    if (len(dl) + len(dr) < 0.05) break;
    if (len(dl) > 0.05 && ou > 15) o.ou = Math.max(15, ou - 0.25);
    const m = mul(add(dl, dr), 0.4); o.gx = (o.gx as number) + m[0]; o.gy = (o.gy as number) + m[1]; o.gz = (o.gz as number) + m[2];
  }
  return o;
}
/** A key: his seat's numbers in the same measure as his feet's. */
const at = (f: number, ...p: Pose[]): K => { const o = Object.assign({}, DRAWN, ...p) as Pose; for (const k of ['px', 'py', 'pz'] as const) o[k] = (o[k] as number) * S; return { f, p: held(o) }; };
/** A key told from how he stands. */
const ah = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
const still = (name: string, p: Pose): CfMove => ({ name, n: 1, keys: [at(0, p), at(1, p)] });

// THE GREAT MOMENT, THREE WAYS (flat black shapes, the strongest is kept)
/** A: HEELS IN. Both feet wide, the front heel ploughing, seat low, all of him thrown back behind a gun that has leapt to his shoulder. */
const A: Pose = { ...L(17, 9, 1.5, -24, 24, 26), ...R(-15, -11, 0, 0, -58, -50), px: -7, py: -2, pz: -10, yaw: -34, twist: -20, pitch: -20, bend: -14, side: 6, faceTurn: 0, faceUp: 8, ...G(-1, -19, 11, 2, 40, 0), em: 1 };
/** B: OVER HIS SHOULDER. The gun stands almost on end over him, his back a bow, one leg flung out before him. */
const B: Pose = { ...L(20, 7, 13, -36, 14, 16), ...R(-9, -9, 0, 0, -50, -44), px: -8, py: -4, pz: -9, yaw: -30, twist: -20, pitch: -30, bend: -16, side: 8, faceTurn: 4, faceUp: 16, ...G(-4, -17, 18, 8, 68, 0), em: 1 };
/** C: THE RAM. Down behind it and forward, the back leg one long strut, the left hand pressing the gun down. */
const C: Pose = { ...L(20, 10, 0, 0, 18, 22), ...R(-24, -9, 0, 26, -34, -24), px: 6, py: 1, pz: -13, yaw: -40, twist: -22, pitch: 16, bend: 8, side: 0, faceTurn: 0, faceUp: 0, ...G(6, -19, 0, 0, 16, 0), em: 1 };
/** D, KEPT: heels in and the gun up in one: the front heel ploughing far out, all of him thrown back, the gun leapt up past his head and out to his right. */
const D: Pose = { ...L(24, 1, 2, -30, 20, 22), ...R(-17, -2, 0, 0, -62, -52), px: -9, py: -3, pz: -11, yaw: -60, twist: -36, pitch: -28, bend: -16, side: 6, faceTurn: 0, faceUp: 7, ...G(-3, -27, -2, -44, 57, 0), em: 1 };

// ---------------------------------------------------------------------------------------------
// THE PLAIN ATTACK: three shots, each picked up out of the kick of the one before. The shot goes off in picture 10 of each, as long after its beginning as ever.
/** ONE, FROM THE HIP: he hauls the gun back behind him, the front foot up; stamps, and drives it out level: it goes off, and climbs, and his right shoulder with it. */
const END1: Pose = { ...L(15, 0, 0, 0, 14, 16), ...R(-19, -2, 0, 0, -58, -46), px: -7, pz: -10, yaw: -48, twist: -20, pitch: 6, bend: 6, faceTurn: 0, ...G(-12, -20, -13, -8, -16, 0), em: 0.5 };
const TAP1: CfMove = { name: 'tap1', n: 31, hit: 10, chain: 21, keys: [
  ah(0),
  at(3, { ...L(11, 1, 4, -8, 12, 14), ...R(-14, -2, 0, 0, -56, -44), px: -8, pz: -6, yaw: -48, twist: -18, pitch: -8, bend: -2, side: 4, ...G(-8, -20, -3, 5, 2, 0), em: 0.6 }),
  at(7, { ...L(12, 1, 9, -18, 8, 12), ...R(-14, -2, 0, 0, -62, -48), px: -12, pz: -9, yaw: -64, twist: -28, pitch: -13, bend: -8, side: 8, faceTurn: 0, ...G(-15, -20, 1, 3, -2, 0), em: 0.95 }),
  at(9, { ...L(22, 0, 3, -14, 6, 10), ...R(-14, -2, 0, 16, -46, -36), px: 0, pz: -8, yaw: -44, twist: -20, pitch: 0, bend: 2, faceTurn: 0, ...G(-7, -20, 1, 1, 0, 0), em: 1 }),
  at(10, { ...L(25, 0, 0, 0, 6, 10), ...R(-14, -2, 0, 32, -34, -24), px: 12, pz: -10, yaw: -20, twist: -4, pitch: 13, bend: 9, faceTurn: 0, ...G(5, -19, 1, 0, 2, 0), em: 1 }),
  at(11, { ...L(25, 0, 0, -10, 6, 10), ...R(-14, -2, 0, 18, -42, -32), px: 3, pz: -8, yaw: -36, twist: -18, pitch: -6, bend: -8, faceTurn: 0, faceUp: 2, ...G(-4, -22, 1, -8, 18, 0), em: 0.8 }),
  at(12.2, { ...L(25, 0, 1, -22, 8, 12), ...R(-16, -2, 1, 4, -54, -42), px: -7, pz: -7, yaw: -56, twist: -32, pitch: -16, bend: -12, side: 6, faceTurn: 0, faceUp: 4, ...G(-6, -25, -1, -24, 36, 0), em: 0.6 }),
  at(14, { ...L(23, 0, 1.5, -26, 10, 14), ...R(-19, -2, 0, 0, -60, -48), px: -11, pz: -9, yaw: -60, twist: -34, pitch: -18, bend: -11, side: 7, faceTurn: 0, faceUp: 3, ...G(-7, -26, -3, -30, 41, 0) }),
  at(17, { ...L(17, 0, 1, -12, 12, 14), ...R(-19, -2, 0, 0, -60, -48), px: -10, pz: -11, yaw: -54, twist: -24, pitch: -8, bend: -3, side: 4, faceTurn: 0, ...G(-9, -23, -4, -16, 18, 0) }),
  at(21, END1),
  at(26, { ...L(14, 0, 0, 0, 16, 17), ...R(-15, -1.5, 1.6, 4, -52, -42), px: -5, pz: -7, yaw: -40, twist: -26, pitch: 2, bend: 5, ...G(-4, -20, -10, -2, -4, -30) }),
  ah(31),
] };
/** TWO, THE SCOOP: the gun swings on behind him by its own weight; he walks through beside it, the right foot first now, and it comes up from below as a man throws a sack onto a cart: level, it goes off,
 * and the kick stands it on end at his shoulder, all of him drawn up tall after it. */
const END2: Pose = { ...L(-13, 1, 0, 14, 34, 28), ...R(14, -1, 0, 0, -14, -16), px: 0, pz: -2, yaw: -4, twist: -10, pitch: -7, bend: -7, faceTurn: 0, faceUp: 4, ...G(3, -21, 5, -10, 56, 0), em: 0.5 };
const TAP2: CfMove = { name: 'tap2', n: 31, hit: 10, chain: 21, keys: [
  at(0, END1),
  at(3, { ...L(15, 0, 0, 0, 14, 16), ...R(-14, -3, 5, 26, -50, -36), px: -5, pz: -10, yaw: -58, twist: -24, pitch: 12, bend: 10, faceTurn: 0, ...G(-17, -18, -10, -10, -34, 0), em: 0.7 }),
  at(6.4, { ...L(14, 1, 0, 0, 18, 18), ...R(8, -3, 9, -8, -24, -14), px: 0, pz: -9, yaw: -34, twist: -20, pitch: 12, bend: 10, faceTurn: 0, ...G(-11, -20, -12, -4, -40, 0), em: 0.95 }),
  at(8.8, { ...L(-8, 1, 0, 18, 24, 20), ...R(24, -2, 4, -14, -10, -10), px: 4, pz: -9, yaw: -6, twist: -6, pitch: 10, bend: 6, faceTurn: 0, ...G(4, -20, -9, 0, -18, 0), em: 1 }),
  at(10, { ...L(-15, 2, 0, 32, 26, 20), ...R(26, -2, 0, 0, -8, -10), px: 12, pz: -9, yaw: 16, twist: 8, pitch: 12, bend: 6, faceTurn: 0, ...G(12, -17, 0, 0, 3, 0), em: 1 }),
  at(11, { ...L(-15, 2, 0, 22, 32, 26), ...R(26, -2, 0, -8, -8, -10), px: 5, pz: -5, yaw: 8, twist: 0, pitch: -4, bend: -8, faceTurn: 0, faceUp: 2, ...G(10, -20, 2, -4, 26, 0), em: 0.8 }),
  at(12.2, { ...L(-16, 2, 0, 16, 38, 30), ...R(25, -2, 1, -20, -10, -12), px: -3, pz: -2, yaw: -2, twist: -10, pitch: -14, bend: -14, side: -3, faceTurn: 0, faceUp: 4, ...G(8, -23, 3, -14, 58, 0), em: 0.6 }),
  at(14, { ...L(-17, 2, 0, 18, 40, 32), ...R(22, -2, 3, -26, -12, -14), px: -5, pz: 0, yaw: -8, twist: -16, pitch: -18, bend: -15, side: -4, faceTurn: 0, faceUp: 6, ...G(7, -25, 4, -30, 80, 0) }),
  at(17, { ...L(-15, 1.5, 0, 16, 38, 30), ...R(17, -1.5, 1, -8, -13, -15), px: -3, pz: -1, yaw: -6, twist: -14, pitch: -12, bend: -10, side: -2, faceTurn: 0, faceUp: 6, ...G(5, -23, 5, -22, 72, 0) }),
  at(21, END2),
  at(26, { ...L(4, 1, 4, 0, 24, 24), ...R(5, -1, 0, 0, -30, -24), px: 0, pz: -3, yaw: -14, twist: -16, pitch: -2, bend: 0, ...G(3, -18, 0, 2, 26, -10) }),
  ah(31),
] };
/** THREE, THE GREAT ONE: he jerks the gun up over his head as he would a bar of iron, stands under it on his toes, and drops with it into a squat as wide as a door: it goes off at his belly,
 * and throws all of him back on his heels. */
const TAP3: CfMove = { name: 'tap3', n: 36, hit: 10, chain: 24, keys: [
  at(0, END2),
  at(3, { ...L(-10, 2, 0, 0, 34, 30), ...R(9, -1, 0, 0, -26, -22), px: 0, pz: -8, yaw: -6, twist: -6, pitch: 0, bend: 4, faceTurn: 0, faceUp: 6, ...G(4, -14, 12, 0, 34, 0), em: 0.7 }),
  at(6, { ...L(3, 1, 0, 24, 20, 18), ...R(-8, -1, 0, 26, -34, -28), px: -1, pz: 4, yaw: -8, twist: -4, pitch: -6, bend: -8, faceTurn: 0, faceUp: 14, ...G(-6, -10, 27, 0, 10, 0), em: 0.9 }),
  at(7.6, { ...L(14, 1, 11, -8, 18, 18), ...R(-12, -2, 0, 22, -44, -34), px: -2, pz: 3, yaw: -14, twist: -8, pitch: -8, bend: -8, faceTurn: 0, faceUp: 10, ...G(-6, -9, 27, 0, 5, 0), em: 1 }),
  at(9, { ...L(24, 1, 3, -8, 18, 20), ...R(-17, -2, 0, 8, -54, -44), px: 3, pz: -7, yaw: -18, twist: -10, pitch: 4, bend: 2, faceTurn: 0, faceUp: 2, ...G(8, -14, 10, 0, 2, 0), em: 1 }),
  at(10, { ...L(26, 1, 0, 0, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: 5, pz: -15, yaw: -22, twist: -10, pitch: 11, bend: 11, faceTurn: 0, faceUp: -2, ...G(9, -18, -2, 0, 1, 0), em: 1 }),
  at(11, { ...L(26, 1, 0, -14, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: -3, pz: -12, yaw: -34, twist: -20, pitch: -12, bend: -10, faceTurn: 0, faceUp: 4, ...G(0, -21, 5, -12, 30, 0), le: -8, em: 0.9 }),
  at(12.2, D, { ...L(26, 1, 2, -28, 20, 22), ...R(-20, -2, 0, 0, -62, -52), px: -10, pz: -10 }),
  at(14.6, D, { ...L(24, 1, 2.4, -32, 20, 22), ...R(-22, -2, 0, 0, -62, -52), px: -13, pz: -11.4, pitch: -30, ...G(-3, -27, 0, -50, 63, 0) }),
  at(17, D, { ...L(22, 1, 1.6, -22, 20, 22), ...R(-23, -2, 0, 0, -62, -52), px: -12, pz: -12.5, pitch: -20, bend: -10, ...G(-3, -26, -2, -36, 46, 0) }),
  at(20, { ...L(20, 1, 0, 0, 20, 22), ...R(-22, -2, 0, 0, -60, -50), px: -6, pz: -14, yaw: -38, twist: -20, pitch: 6, bend: 10, faceTurn: 0, faceUp: -4, ...G(2, -20, -7, -8, 8, 0) }),
  at(24, { ...L(18, 1, 0, 0, 20, 22), ...R(-20, -2, 0, 0, -58, -48), px: -4, pz: -10, yaw: -36, twist: -22, pitch: 4, bend: 8, faceTurn: 0, ...G(1, -20, -8, 0, 4, -20) }),
  at(30, { ...L(15, 0.5, 0, 0, 18, 20), ...R(-16, -1.5, 1.6, 4, -52, -44), px: -4, pz: -6, yaw: -34, twist: -27, pitch: 1, bend: 5, ...G(1, -20, -7, 3, 5, -45) }),
  ah(36),
] };
export const CF_BLOWS: Record<string, CfMove> = { stand: { name: 'stand', n: 1, keys: [ah(0, CF_REST), ah(1, CF_REST)] }, tap1: TAP1, tap2: TAP2, tap3: TAP3, A: still('A', A), B: still('B', B), C: still('C', C), D: still('D', D) };
