// THE CANNONEER DRAWN LARGE: WHAT HE DOES WITH HIS GUN (keys; thirty pictures a second), on his bones (cannoneer_bones.ts), out of how he stands (cannoneer_stands.ts).
// x is the way he faces, y to his left. Every shot is told in the same measure: hands' breadths of a man of 62 dots; `S` makes his of it.
import { CF_BUILD, cfIron, gunAt, poseCf, toes } from './cannoneer_bones';
import type { CfMove, CfPosed, K, Pose } from './cannoneer_bones';
import { CF_REST } from './cannoneer_stands';
import { add, cross, len, lerp3, mul, norm, sub } from '../skeleton';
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
  const o: Pose = { ...p }, arm = (CF_BUILD.upperArm + CF_BUILD.foreArm) * 0.955, least = Math.min(15, p.ou ?? 25);
  for (let i = 0; i < 90; i++) {
    const a = poseCf({ name: '', n: 1, keys: [{ f: 0, p: o }] }, CF_REST, 0, false), g = a.gun, l = norm(cross([0, 0, 1], g.u), [0, 1, 0]), up = cross(g.u, l), w = ((o.oa ?? 170) * Math.PI) / 180, ou = o.ou ?? 25, r = cfIron(ou) + 1.5;
    const L: V3 = add(gunAt(g, ou), add(mul(up, Math.cos(w) * r), mul(l, Math.sin(w) * r))), R = gunAt(g, -1.8);
    const over = (sh: V3, t: V3): V3 => { const d = sub(sh, t), k = len(d) - arm; return k > 0 ? mul(norm(d), k) : [0, 0, 0]; };
    // (and out of his belly, where his arm cannot go)
    const off = (h: V3, t: V3): V3 => { const d = sub(h, t); return len(d) > 0.4 ? d : [0, 0, 0]; };
    const dl = o.l === 'over' ? add(over(a.s.shoulderL, L), off(a.s.handL, L)) : ([0, 0, 0] as V3), dr = add(over(a.s.shoulderR, R), off(a.s.handR, R));
    if (len(dl) + len(dr) < 0.05) break;
    if (len(dl) > 0.05 && ou > least) o.ou = Math.max(least, ou - 0.25);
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
const D: Pose = { ...L(24, 1, 2, -30, 20, 22), ...R(-17, -2, 0, 0, -62, -52), px: -9, py: -3, pz: -11, yaw: -60, twist: -36, pitch: -28, bend: -16, side: 6, faceTurn: 0, faceUp: 7, ...G(5, -24, -10, -16, 55, 0), em: 1 };

// ---------------------------------------------------------------------------------------------
// THE PLAIN ATTACK: three shots, each picked up out of the kick of the one before. The shot goes off in picture 10 of each, as long after its beginning as ever.
/** ONE, FROM THE HIP: he hauls the gun back behind him, the front foot up; stamps, and drives it out level in one picture: it goes off, and climbs, and his right shoulder with it. */
const END1: Pose = { ...L(15, 0, 0, 0, 14, 16), ...R(-19, -2, 0, 0, -58, -46), px: -7, pz: -10, yaw: -50, twist: -24, pitch: 6, bend: 6, faceTurn: 0, ...G(-11, -20, -12, -14, -12, 0), em: 0.5 };
const TAP1: CfMove = { name: 'tap1', n: 31, hit: 10, chain: 21, keys: [
  ah(0),
  at(3, { ...L(11, 1, 4, -8, 12, 14), ...R(-15, -2, 0, 0, -56, -44), px: -9, pz: -6, yaw: -50, twist: -22, pitch: -8, bend: -2, side: 4, ...G(-9, -20, -3, 5, 4, 0), em: 0.6 }),
  at(6.5, { ...L(10, 1, 10, -18, 8, 12), ...R(-15, -2, 0, 0, -64, -50), px: -14, pz: -9, yaw: -68, twist: -36, pitch: -15, bend: -9, side: 8, faceTurn: 0, ...G(-17, -20, 1, 6, 6, 0), em: 0.9 }),
  at(9, { ...L(14, 1, 8, -18, 6, 10), ...R(-15, -2, 0, 6, -60, -46), px: -15, pz: -10, yaw: -74, twist: -40, pitch: -16, bend: -9, side: 9, faceTurn: 0, ...G(-19, -20, 1, 6, 5, 0), em: 1 }),
  at(10, { ...L(27, 0, 0, 0, 6, 10), ...R(-15, -2, 0, 36, -34, -24), px: 15, pz: -10, yaw: -18, twist: -2, pitch: 14, bend: 9, faceTurn: 0, ...G(8, -19, 1, 0, 2, 0), em: 1 }),
  at(11, { ...L(27, 0, 0, -10, 6, 10), ...R(-15, -2, 0, 22, -42, -32), px: 6, pz: -8, yaw: -36, twist: -18, pitch: -4, bend: -8, faceTurn: 0, faceUp: 2, ...G(3, -20, -3, -5, 18, 0), em: 0.8 }),
  at(12.4, { ...L(26, 0, 1, -22, 8, 12), ...R(-17, -2, 1, 6, -54, -42), px: -6, pz: -7, yaw: -56, twist: -32, pitch: -17, bend: -13, side: 6, faceTurn: 0, faceUp: 4, ...G(1, -23, -8, -10, 37, 0), em: 0.6 }),
  at(14.4, { ...L(23, 0, 1.5, -26, 10, 14), ...R(-20, -2, 0, 0, -60, -48), px: -12, pz: -9, yaw: -62, twist: -36, pitch: -20, bend: -12, side: 7, faceTurn: 0, faceUp: 3, ...G(0, -23, -8, -13, 45, 0) }),
  at(17.4, { ...L(17, 0, 1, -12, 12, 14), ...R(-20, -2, 0, 0, -60, -48), px: -11, pz: -11, yaw: -58, twist: -30, pitch: -8, bend: -3, side: 4, faceTurn: 0, ...G(-4, -22, -10, -12, 20, 0) }),
  at(21, END1),
  at(26, { ...L(9, 0.6, 0, 0, 18, 22), ...R(-10, -1.5, 1.6, 4, -46, -40), px: -5, pz: -7, yaw: -38, twist: -28, pitch: 3, bend: 6, ...G(-4, -19, -13, -4, -2, 0) }),
  ah(31),
] };
/** TWO, THE SWING: the gun goes on round behind him by its own weight and takes him with it, till his left shoulder looks at the foe and his face over it; then heel, hip, back, arms, and the iron last:
 * he comes round with it low and wide, the right foot first now, and as it lies level before him it goes off; the kick stands it on end at his shoulder and draws him up tall. */
const END2: Pose = { ...L(-13, 1, 0, 14, 34, 28), ...R(14, -1, 0, 0, -14, -16), px: 0, pz: -2, yaw: -4, twist: -10, pitch: -7, bend: -7, faceTurn: 0, faceUp: 4, ...G(9, -18, 1, -5, 56, 0), em: 0.5 };
const TAP2: CfMove = { name: 'tap2', n: 31, hit: 10, chain: 21, keys: [
  at(0, END1),
  at(3, { ...L(15, 0, 0, 0, 10, 14), ...R(-18, -3, 1, 10, -76, -56), px: -6, pz: -11, yaw: -68, twist: -34, pitch: 8, bend: 8, faceTurn: 0, ...G(-13, -17, -9, -74, -16, 0), em: 0.7 }),
  at(6, { ...L(15, 0, 0, 0, 4, 10), ...R(-15, -4, 5, 24, -92, -64), px: -11, pz: -12, yaw: -86, twist: -42, pitch: 0, bend: 8, side: -7, faceTurn: 0, ...G(-16, -11, -6, -138, -6, 0), em: 0.9 }),
  at(8, { ...L(15, 0.6, 0, 6, 0, 8), ...R(-6, -5, 8, 10, -80, -44), px: -12, pz: -12.6, yaw: -92, twist: -46, pitch: -4, bend: 8, side: -9, faceTurn: 0, ...G(-17, -9, -5, -162, 0, 0), em: 1 }),
  at(9, { ...L(4, 1, 0, 24, 14, 12), ...R(14, -5, 6, -10, -34, -20), px: 1, pz: -11, yaw: -34, twist: -36, pitch: 8, bend: 8, side: -2, faceTurn: 0, ...G(-5, -20, -8, -92, -14, 0), em: 1 }),
  at(10, { ...L(-14, 2, 0, 34, 28, 20), ...R(27, -2, 0, 0, -8, -10), px: 15, pz: -9, yaw: 20, twist: 8, pitch: 14, bend: 6, faceTurn: 0, ...G(13, -17, 0, 0, 3, 0), em: 1 }),
  at(11, { ...L(-14, 2, 0, 24, 32, 26), ...R(27, -2, 0, -8, -8, -10), px: 7, pz: -6, yaw: 12, twist: 2, pitch: -4, bend: -8, faceTurn: 0, faceUp: 2, ...G(11, -20, 2, -3, 19, 0), em: 0.8 }),
  at(13, { ...L(-15, 2, 0, 18, 38, 30), ...R(26, -2, 1, -20, -10, -12), px: -2, pz: -2, yaw: 0, twist: -8, pitch: -15, bend: -14, side: -3, faceTurn: 0, faceUp: 4, ...G(13, -20, -4, -6, 58, 0), re: -10, em: 0.6 }),
  at(15, { ...L(-17, 2, 0, 18, 40, 32), ...R(22, -2, 3, -26, -12, -14), px: -6, pz: 0.4, yaw: -8, twist: -16, pitch: -19, bend: -16, side: -4, faceTurn: 0, faceUp: 6, ...G(14, -20, -3, -10, 76, 0), re: -14 }),
  at(17.4, { ...L(-15, 1.5, 0, 16, 38, 30), ...R(17, -1.5, 1, -8, -13, -15), px: -3, pz: -1, yaw: -6, twist: -14, pitch: -12, bend: -10, side: -2, faceTurn: 0, faceUp: 6, ...G(14, -19, 0, -8, 68, 0), re: -10 }),
  at(21, END2),
  at(26, { ...L(2, 1.6, 4, 0, 24, 26), ...R(6, -1.6, 0, 0, -30, -28), px: 0, pz: -3, yaw: -14, twist: -20, pitch: -2, bend: 0, ...G(3, -18, -4, 2, 26, 0) }),
  ah(31),
] };
/** THREE, THE GREAT ONE: he heaves the gun up over his head and back as a woodcutter his axe, stands under it on his toes with one foot in the air, and brings it down, all his weight dropped after it into a
 * squat as wide as a door: as it lies level it goes off at his belly, and throws all of him back on his heels. */
const TAP3: CfMove = { name: 'tap3', n: 36, hit: 10, chain: 24, keys: [
  at(0, END2),
  at(3, { ...L(-9, 2, 0, 0, 34, 30), ...R(8, -1, 0, 0, -26, -22), px: 1, pz: -9, yaw: -8, twist: -10, pitch: 4, bend: 8, faceTurn: 0, faceUp: 4, ...G(5, -16, 5, -3, 46, 0), em: 0.7 }),
  at(4.4, { ...L(-3, 1.4, 4, 20, 28, 24), ...R(-1, -1, 0, 16, -30, -24), px: 0, pz: -1, yaw: -9, twist: -10, pitch: -3, bend: 0, faceTurn: 0, faceUp: 8, ...G(6, -17, 14, 0, 58, 0), em: 0.8 }),
  at(5.6, { ...L(2, 1, 2, 24, 20, 18), ...R(-9, -1, 0, 28, -34, -28), px: -2, pz: 5, yaw: -8, twist: -6, pitch: -8, bend: -9, faceTurn: 0, faceUp: 4, ...G(8, -14, 22, 0, 92, 0), ou: 14, le: 18, re: 18, em: 0.9 }),
  at(8, { ...L(13, 1, 13, -10, 16, 18), ...R(-13, -2, 0, 30, -44, -34), px: -7, pz: 6.4, yaw: -10, twist: -6, pitch: -14, bend: -14, faceTurn: 0, faceUp: 0, ...G(-4, -5, 31, 0, 152, 0), ou: 10, le: 40, re: 40, em: 1 }),
  at(9, { ...L(23, 1, 8, -12, 18, 20), ...R(-17, -2, 0, 16, -54, -44), px: -3, pz: 1, yaw: -14, twist: -8, pitch: -4, bend: -8, faceTurn: 0, faceUp: -2, ...G(-2, -6, 30, 0, 145, 0), ou: 11, le: 36, re: 36, em: 1 }),
  at(10, { ...L(28, 1, 0, 0, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: 9, pz: -15, yaw: -22, twist: -10, pitch: 13, bend: 11, faceTurn: 0, faceUp: -2, ...G(12, -18, -2, 0, 1, 0), em: 1 }),
  at(11, { ...L(28, 1, 0, -14, 18, 22), ...R(-19, -2, 0, 0, -58, -50), px: 1, pz: -12, yaw: -36, twist: -22, pitch: -10, bend: -10, faceTurn: 0, faceUp: 4, ...G(7, -21, -5, -6, 26, 0), le: -8, em: 0.9 }),
  at(12.4, D, { ...L(28, 1, 2, -28, 20, 22), ...R(-20, -2, 0, 0, -62, -52), px: -8, pz: -10 }),
  at(14.8, D, { ...L(25, 1, 2.4, -32, 20, 22), ...R(-23, -2, 0, 0, -62, -52), px: -14, pz: -11.4, pitch: -31, ...G(5, -24, -8, -20, 64, 0) }),
  at(17.4, D, { ...L(22, 1, 1.6, -22, 20, 22), ...R(-24, -2, 0, 0, -62, -52), px: -12, pz: -12.5, pitch: -20, bend: -10, ...G(4, -23, -9, -14, 44, 0) }),
  at(20.4, { ...L(20, 1, 0, 0, 20, 22), ...R(-23, -2, 0, 0, -60, -50), px: -6, pz: -14, yaw: -40, twist: -24, pitch: 7, bend: 11, faceTurn: 0, faceUp: -4, ...G(2, -20, -9, -8, 4, 0) }),
  at(24, { ...L(17, 1, 0, 0, 20, 24), ...R(-20, -2, 0, 0, -58, -48), px: -4, pz: -10, yaw: -36, twist: -26, pitch: 4, bend: 8, faceTurn: 0, ...G(1, -19, -11, 0, 3, 0) }),
  at(30, { ...L(8, 1.6, 0, 0, 22, 28), ...R(-9, -2, 1.6, 4, -44, -42), px: -4, pz: -6, yaw: -30, twist: -30, pitch: 3, bend: 7, ...G(2, -17, -13, 3, 4, 0) }),
  ah(36),
] };
export const CF_BLOWS: Record<string, CfMove> = { stand: { name: 'stand', n: 1, keys: [ah(0, CF_REST), ah(1, CF_REST)] }, tap1: TAP1, tap2: TAP2, tap3: TAP3, A: still('A', A), B: still('B', B), C: still('C', C), D: still('D', D) };

/** WHAT HANGS ON HIM GOES ON when he is stopped: his belly, his beard, his kegs on a spring of their own, driven by how his chest is thrown (dots, by picture). */
const SPRUNG = new Map<string, V3[]>();
export function sprung(m: CfMove): V3[] {
  let o = SPRUNG.get(m.name);
  if (o) return o;
  const chest = (f: number): V3 => { const p = poseCf(m, CF_REST, f, false).s; return lerp3(p.ribs, p.neck, 0.4); }, N = 6, c = Array.from({ length: m.n * N + 1 }, (_, i) => chest(i / N));
  const x = [0, 0, 0], v = [0, 0, 0]; o = [[0, 0, 0]];
  // (a third of a second to and fro, half of it gone in each; 4.4 dots at most)
  const w = (2 * Math.PI) / 9.5, damp = 0.16;
  for (let i = 1; i <= m.n * N; i++) {
    for (let k = 0; k < 3; k++) { const a = i > 1 ? (c[i][k] - 2 * c[i - 1][k] + c[i - 2][k]) * N * N : 0; v[k] += (-w * w * x[k] - 2 * damp * w * v[k] - a * 0.55) / N; x[k] += v[k] / N; }
    const l = Math.hypot(x[0], x[1], x[2]); if (l > 4.4) for (let k = 0; k < 3; k++) { x[k] *= 4.4 / l; v[k] *= 0.8; }
    if (i % N === 0) o.push([x[0], x[1], x[2]]);
  }
  SPRUNG.set(m.name, o);
  return o;
}
/** (straight lines from place to place) */
const along = (f: number, ...k: readonly (readonly [number, number])[]): number => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (f - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return k[k.length - 1][1]; };
/** HIM IN A PICTURE OF A MOVE, with all a shot does to him: what hangs on him thrown, his eyes shut as it goes off, his roar after it, the gun hot inside. */
export function posed(m: CfMove, f: number): CfPosed {
  const p = poseCf(m, CF_REST, f), h = m.hit;
  if (h === undefined) return p;
  const loud = m.name === 'tap3' ? 1 : m.name === 'tap2' ? 0.7 : 0.55;
  return { ...p, swing: sprung(m)[Math.min(m.n, Math.round(f))], shut: f >= h && f < h + 2, roar: loud * along(f, [h - 2, 0], [h, 0.35], [h + 2, 1], [h + 7, 1], [h + 11, 0]), hot: along(f, [h - 0.6, 0], [h, 1], [h + 3, 0.8], [h + 14, 0]),
    // (the match is spent with the shot; a new one glows as he comes home)
    ember: f < h ? p.ember : along(f, [h, 0], [h + 12, 0], [m.n, CF_REST.em ?? 0.35]) };
}
