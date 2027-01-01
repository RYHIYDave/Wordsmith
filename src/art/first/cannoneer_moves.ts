// THE CANNONEER DRAWN LARGE: ALL HE DOES (keys; thirty pictures a second), on his bones (cannoneer_bones.ts), out of how he stands (cannoneer_stands.ts).
// WHO MOVES HERE: a huge laughing pirate to whom half a ton of iron is a toy, who enjoys every bang and plants his feet like a wall. BOTH SHOTS OF HIS COMBO COME FROM THE HIP, so that his face is free:
// the gun is never higher than his breast. What the iron does to him is told by the BODY: it shoves him a step; it turns him halfway round; it ploughs him backwards through the dust.
// x is the way he faces, y to his left. Told in hands' breadths of a man of 62 dots; `S` makes his of it.
import { CF_BARREL, CF_BUILD, cfIron, gunAt, poseCf, toes, toldByGun } from './cannoneer_bones';
import type { CfMove, CfPosed, K, Pose } from './cannoneer_bones';
import { CF_MOVES, CF_REST, GOES, going } from './cannoneer_stands';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';

const S = 1.25;
/** His feet, from under his own hips' middle line: so far ahead, so far out to the left. */
const L = (x: number, y: number, z = 0, up = 0, turn = 16, knee = 14): Pose => ({ lfx: x * S, lfy: y * S - 3.4, lfz: z * S + (up > 0 ? toes(up) : 0), lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -34, knee = -26): Pose => ({ rfx: x * S, rfy: y * S + 3.4, rfz: z * S + (up > 0 ? toes(up) : 0), rfp: up, rft: turn, rk: knee });
/** The gun's tiller from the middle of his chest; its way (round to his left, and up); its roll. `GF`: on the floor's own measure. `GL`: by his chest's own ways. */
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx: gx * S, gy: gy * S, gz: gz * S, gaz, gel, grl, gf: 0, gl: 0 });
const GF = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx: gx * S, gy: gy * S, gz, gaz, gel, grl, gf: 1, gl: 0 });
const GL = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx: gx * S, gy: gy * S, gz: gz * S, gaz, gel, grl, gf: 0, gl: 1 });
/** A free hand, from the middle of his chest; open, its palm this way, or a fist. */
const lh = (lx: number, ly: number, lz: number, lp: Pose['lp'] = null): Pose => ({ l: 'free', lx: lx * S, ly: ly * S, lz: lz * S, lp });
const rh = (rx: number, ry: number, rz: number, rp: Pose['rp'] = null): Pose => ({ r: 'free', rx: rx * S, ry: ry * S, rz: rz * S, rp });
const cos = (a: number): number => Math.cos((a * Math.PI) / 180), sin = (a: number): number => Math.sin((a * Math.PI) / 180);
/** What a key does not say for itself. */
const DRAWN: Pose = { pz: -1.6, px: -1, py: 0, yaw: -10, roll: 0, twist: -2, pitch: -6, bend: -3, side: 0, hunch: 4, shrug: 0, faceTurn: 4, faceUp: 0, faceTilt: 0, ...L(8, 2), ...R(-8, -2), ...G(18, -15, -13, 82, 7, 175), l: 'over', ou: 25, oa: 130, r: 'gun', le: 0, re: 0, em: 0.35 };

// --- WHAT IS IN WHAT: the gun against his trunk, his thighs and his head
type Lump = { c: V3; r: readonly [V3, V3, V3]; h: V3 };
/** His body as eggs, as thick as he is painted (cannoneer.ts). */
export function lumpsOf(s: Skeleton): Lump[] {
  const o: Lump[] = [
    { c: add(s.pelvis, mul(s.hips[2], 3)), r: s.hips, h: [13.4, 14.6, 9] },
    { c: add(lerp3(s.waist, s.ribs, 0.45), mul(s.belly[0], 3)), r: s.belly, h: [14.4, 16, 9] },
    { c: add(s.ribs, mul(s.chest[2], 6)), r: s.chest, h: [13.6, 17, 11] },
    { c: add(s.head, mul(s.face[2], -1)), r: s.face, h: [8.4, 7.6, 9] },
  ];
  for (const [a, b] of [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const) {
    const u = norm(sub(b, a)), x = norm(cross([0, 1, 0.01], u)), y = cross(u, x);
    o.push({ c: lerp3(a, b, 0.55), r: [u, y, x], h: [len(sub(b, a)) * 0.62, 8.6, 9] });
  }
  return o;
}
/** How deep an egg, made fatter by `r`, has a point in it, and the way out. */
function inEgg(e: Lump, p: V3, r: number): { deep: number; out: V3 } {
  const d = sub(p, e.c), q = [0, 1, 2].map((i) => dot(d, e.r[i]) / (e.h[i] + r)), k = Math.hypot(q[0], q[1], q[2]);
  if (k >= 1) return { deep: 0, out: [0, 0, 0] };
  const g = [0, 1, 2].map((i) => q[i] / (e.h[i] + r)), out = norm(add(add(mul(e.r[0], g[0]), mul(e.r[1], g[1])), mul(e.r[2], g[2])), [0, -1, 0]);
  return { deep: (1 - k) * (Math.min(e.h[0], e.h[1], e.h[2]) + r), out };
}
/** The gun in him: how deep at the worst, and the way out of it. */
export function gunIn(p: CfPosed, free = false): { deep: number; out: V3; what: number } {
  let deep = 0, out: V3 = [0, 0, 0], what = -1;
  void free;
  const E = lumpsOf(p.s);
  for (let x = 2; x <= 46; x += 4) E.forEach((e, i) => { const q = inEgg(e, gunAt(p.gun, x), Math.max(2.4, cfIron(x))); if (q.deep > deep) { deep = q.deep; out = q.out; what = i; } });
  return { deep, out, what };
}
/** (so far the iron is pressed into shirt and trousers as he carries it at his hip) */
const SOFT = 6.5;
/** BOTH HANDS ON THE IRON, AND THE IRON NOT IN HIM. He is as wide as two men, and what a narrow man reaches he does not: the gun is brought nearer, and his left hand back along it, till both arms
 * reach it with a little bend left in them; and out of his belly and his thighs. */
function held(p: Pose): Pose {
  if (p.gf || p.gl) return p;
  const o: Pose = { ...p }, arm = (CF_BUILD.upperArm + CF_BUILD.foreArm) * 0.955, least = Math.min(15, p.ou ?? 25);
  for (let i = 0; i < 120; i++) {
    const a = poseCf({ name: '', n: 1, keys: [{ f: 0, p: o }] }, CF_REST, 0, false), g = a.gun, l = norm(cross([0, 0, 1], g.u), [0, 1, 0]), up = cross(g.u, l), w = ((o.oa ?? 130) * Math.PI) / 180, ou = o.ou ?? 25, r = cfIron(ou) + 1.5;
    const Lh: V3 = o.l === 'gun' ? gunAt(g, o.lu ?? 16, o.lv ?? 11, o.lw ?? 0) : add(gunAt(g, ou), add(mul(up, Math.cos(w) * r), mul(l, Math.sin(w) * r))), Rh = gunAt(g, o.ru ?? -1.8, o.rv ?? 0, o.rw ?? 0);
    const over = (sh: V3, t: V3): V3 => { const d = sub(sh, t), k = len(d) - arm; return k > 0 ? mul(norm(d), k) : [0, 0, 0]; };
    const off = (h: V3, t: V3): V3 => { const d = sub(h, t); return len(d) > 0.4 ? d : [0, 0, 0]; };
    const onL = o.l === 'over' || o.l === 'gun', onR = (o.r ?? 'gun') === 'gun';
    const dl = onL ? add(over(a.s.shoulderL, Lh), off(a.s.handL, Lh)) : ([0, 0, 0] as V3), dr = onR ? add(over(a.s.shoulderR, Rh), off(a.s.handR, Rh)) : ([0, 0, 0] as V3);
    const q = gunIn(a), push: V3 = q.deep > SOFT ? mul(q.out, (q.deep - SOFT) * 0.7) : [0, 0, 0];
    if (len(dl) + len(dr) < 0.05 && q.deep <= SOFT + 0.1) break;
    if (len(dl) > 0.05 && o.l === 'over' && ou > least) o.ou = Math.max(least, ou - 0.25);
    const m = add(mul(add(dl, dr), 0.4), push); o.gx = (o.gx as number) + m[0]; o.gy = (o.gy as number) + m[1]; o.gz = (o.gz as number) + m[2];
  }
  return o;
}
/** HIS LEGS ARE AS LONG AS THEY ARE: a foot put farther than a leg goes comes in toward him over the floor till his leg is just straight (it is never left hanging over its place). */
const LEG = CF_BUILD.thigh + CF_BUILD.shank - 0.5;
/** HE STANDS LIKE A GATE: both boots seen from each of the eight sides. They hide one another where the line from foot to foot lies along the eye's; the eye stands at every eighth of a turn, so that line
 * is laid half-way between two of them (a lunge: 22 degrees off his way; a gate: 67), whichever is nearer, and the feet as far apart as `FEET_APART`. */
const FEET_APART = 56;
function gate(o: Record<string, number>): void {
  if (o.lkUp || o.rkUp || o.lfz > 24 || o.rfz > 24) return;
  const w = CF_BUILD.stance, dx = o.lfx - o.rfx, dy = o.lfy - o.rfy + 2 * w, mx = ((o.lfx + o.rfx) / 2) * 0.5 + (o.px + 1) * 0.5, my = ((o.lfy + o.rfy) / 2) * 0.6 + o.py * 0.4, far = Math.max(FEET_APART, Math.hypot(dx, dy)), a = (Math.atan2(dy, dx) * 180) / Math.PI, to = (a > 31 && a < 90 ? 67.5 : Math.round((a - 22.5) / 45) * 45 + 22.5) * (Math.PI / 180);
  const hx = (Math.cos(to) * far) / 2, hy = (Math.sin(to) * far) / 2;
  o.lfx = mx + hx; o.lfy = my + hy - w; o.rfx = mx - hx; o.rfy = my - hy + w;
}
export function stood(p: Pose): Pose {
  const o = { ...p } as Record<string, number>; gate(o);
  const s = poseCf({ name: '', n: 1, keys: [{ f: 0, p }] }, CF_REST, 0, false).s;
  for (const [k, e, hip] of [['l', 1, s.hipL], ['r', -1, s.hipR]] as const) {
    const x = o[`${k}fx`] - hip[0], y = e * CF_BUILD.stance + o[`${k}fy`] - hip[1], z = CF_BUILD.ankle + o[`${k}fz`] - hip[2], flat = Math.hypot(x, y), most = Math.sqrt(Math.max(1, LEG * LEG - z * z));
    if (flat > most) { o[`${k}fx`] = hip[0] + (x / flat) * most; o[`${k}fy`] = hip[1] + (y / flat) * most - e * CF_BUILD.stance; }
  }
  return o as unknown as Pose;
}
/** A key: his seat's numbers in the same measure as his feet's. */
const at = (f: number, ...p: Pose[]): K => { const o = Object.assign({}, DRAWN, ...p) as Pose; for (const k of ['px', 'py', 'pz'] as const) o[k] = (o[k] as number) * S; return { f, p: held(stood(o)) }; };
/** A key told from how he stands. */
const ah = (f: number, ...p: Pose[]): K => ({ f, p: Object.assign({}, ...p) as Pose });
const H0 = CF_REST as Required<Pose>;
/** The gun at his hip as he stands, moved from there: forward, to his left, up; its mouth to his left and up (dots). */
const HIP = (x = 0, y = 0, z = 0, az = 0, el = 0): Pose => ({ gx: H0.gx + x, gy: H0.gy + y, gz: H0.gz + z, gaz: H0.gaz + az, gel: H0.gel + el, grl: 0, gf: 0, gl: 0 });

// ---------------------------------------------------------------------------------------------
// CANNONBALL: TWO SHOTS, BOTH FROM THE HIP. The shot goes off in picture 10 of each.
/** ONE. He rocks back onto his hind foot, the iron hauled back along his hip, the fore boot up; stamps, hips and belly first, and it goes off level at his hip. It SHOVES HIM BACK A STEP: the gun runs
 * back through his fists, his seat goes back over a heel that has to find new ground. */
/** (and while the next is on its way into the gun he has begun to wind himself up behind it) */
const END1: Pose = { ...L(0, 11, 0, 0, 26, 30), ...R(-20, -12, 0, 0, -60, -52), px: -14, pz: -11, yaw: -52, twist: -26, pitch: 4, bend: 9, faceTurn: 0, ...G(-9, -18, -14, -28, -2, 0), em: 0.5 };
const WIND1: Pose = { ...L(13, 2, 8, -16, 10, 14), ...R(-16, -4, 0, 0, -62, -48), px: -16, pz: -9, yaw: -64, twist: -36, pitch: -12, bend: -6, side: 6, faceTurn: 0, ...G(-22, -18, -10, 8, -4, 0), em: 0.9 };
const SHOT1: Pose = { ...L(25, 0, 0, 0, 10, 14), ...R(-19, 6, 0, 40, -26, -18), px: 8, pz: -12, yaw: -12, twist: 2, pitch: 14, bend: 2, faceTurn: 0, faceUp: 2, ...G(6, -19, -13, 2, 3, 0), em: 1 };
const kicked1 = (f0 = 0): K[] => [
  at(f0 + 10, SHOT1),
  at(f0 + 11, SHOT1, { ...L(25, 2, 0, -12, 10, 14), ...R(-21, 4, 0, 16, -42, -30), px: -2, pz: -7, yaw: -34, twist: -20, pitch: -8, bend: -6, faceUp: 6, ...G(-5, -19, -13, 0, 9, 0), em: 0.8 }),
  at(f0 + 12.6, { ...L(8, 10, 1, -24, 20, 26), ...R(-22, -11, 3, 0, -54, -46), px: -12, pz: -6, yaw: -50, twist: -32, pitch: -18, bend: -10, side: 5, faceTurn: 0, faceUp: 8, ...G(-17, -19, -12, 0, 20, 0), em: 0.6 }),
  at(f0 + 16, { ...L(4, 11, 2, -20, 22, 28), ...R(-26, -12, 0, 0, -58, -48), px: -18, pz: -9, yaw: -54, twist: -32, pitch: -12, bend: -4, side: 5, faceTurn: 0, faceUp: 5, ...G(-13, -19, -14, 2, 13, 0) }),
  at(f0 + 21, { ...L(1, 11, 0, 0, 24, 30), ...R(-25, -12, 0, 0, -58, -48), px: -18, pz: -12, yaw: -50, twist: -26, pitch: 2, bend: 7, faceTurn: 0, ...G(-8, -19, -14, 2, 4, 0) }),
  at(f0 + 27, END1, { yaw: -48, ...G(-7, -19, -14, -6, 2, 0), pz: -12 }), at(f0 + 32, END1),
];
const home = (f0: number): K[] => [at(f0 + 38, { ...L(8, 2.6, 0, 0, 22, 26), ...R(-14, -3, 3, 6, -42, -40), px: -6, pz: -6, yaw: -28, twist: -24, pitch: 2, bend: 7, ...G(-3, -17, -14, 4, 5, 0) }), ah(f0 + 44)];
const TAP1: CfMove = { name: 'tap1', n: 44, hit: 10, chain: 32, keys: [
  ah(0),
  at(2.8, { ...L(11, 2, 3, -6, 14, 18), ...R(-12, -3, 0, 0, -52, -44), px: -7, pz: -5, yaw: -40, twist: -26, pitch: -4, bend: 2, side: 3, ...G(-9, -17.5, -12, 6, 1, 0), em: 0.6 }),
  at(6.2, WIND1, { px: -13, pz: -8 }), at(9, WIND1, { ...L(16, 2, 7, -16, 10, 14), px: -18, pz: -10, yaw: -70, twist: -38 }),
  ...kicked1(), ...home(0),
] };
/** TWO, THE GREATER. Down on his hams, all of him coiled to his right behind the iron, his left shoulder at the foe and his grin over it; he comes up and out of it, as wide as a door, and the kick takes
 * the gun and him with it HALFWAY ROUND to his right on his hind heel, the fore leg flying round after; he lands it with his head thrown back, LAUGHING. */
const COIL2: Pose = { ...L(17, 2, 0, 6, 0, 8), ...R(-16, -5, 0, 0, -88, -70), px: -17, pz: -17, yaw: -88, twist: -44, pitch: 2, bend: 12, side: 6, faceTurn: -4, faceUp: 2, ...G(-22, -10, -12, -146, -20, 0), ou: 20, em: 1 };
const SWING2: Pose = { ...COIL2, ...L(26, 3, 5, -10, 10, 16), ...R(-22, -2, 0, 10, -66, -50), px: -3, pz: -16, yaw: -46, twist: -28, ...G(-4, -22, -14, -66, -9, 0) };
const SHOT2: Pose = { ...L(30, 4, 0, 0, 14, 20), ...R(-23, 7, 0, 38, -28, -18), px: 9, pz: -17, yaw: -4, twist: 6, pitch: 12, bend: -6, faceTurn: 0, faceUp: 8, ...G(10, -19, -14, 2, 2, 0), re: -24, em: 1 };
/** Turned round by it: `a` how far to his right. The gun at his hip goes round with him. */
const round = (a: number, out: number, el: number, more: Pose): Pose => { const x = out, y = -19; return { yaw: -a * 0.74, twist: -a * 0.26, ...G(x * cos(a) + y * sin(a), -x * sin(a) + y * cos(a), -12, -a + 4, el, 0), ...more }; };
const LAND2: Pose = { ...L(6, -10, 0, 0, -40, -34), ...R(-21, 4, 0, 0, -128, -108), px: -9, py: -3, pz: -8, ...round(114, 8, -16, {}), gaz: -70, pitch: 4, roll: -4, bend: -10, faceTurn: -36, faceUp: 20, ...lh(20, 4, -17), em: 0.4 };
/** (still laughing he is on his way round again: out of this he goes home, or into the next shot) */
const TURNED: Pose = { ...L(9, -5, 0, 0, -26, -18), ...R(-18, 1, 0, 0, -108, -92), px: -9, py: -2, pz: -10, ...round(92, 0, -10, {}), gaz: -72, pitch: 2, bend: -2, faceTurn: -22, faceUp: 12, l: 'over', ou: 18, oa: 60, em: 0.5 };
const kicked2 = (): K[] => [
  at(10, SHOT2),
  at(11, SHOT2, { ...L(30, 4, 1, -14, 12, 18), ...R(-24, 3, 0, 12, -54, -42), px: -2, pz: -10, pitch: -12, bend: -12, faceUp: 10, ...round(26, -8, 2, {}), em: 0.8 }),
  at(13, { ...L(25, -1, 8, -20, -4, 0), ...R(-20, -4, 0, 6, -92, -76), px: -8, py: -1, pz: -7, ...round(60, -6, -4, {}), gaz: -52, pitch: -12, roll: -6, bend: -12, faceTurn: -10, faceUp: 10, ...lh(27, 12, 4), em: 0.6 }),
  at(15.8, { ...L(15, -8, 9, -12, -30, -24), ...R(-21, 2, 0, 4, -122, -102), px: -11, py: -3, pz: -6, ...round(98, 0, -9, {}), gaz: -76, pitch: -2, roll: -8, bend: -12, faceTurn: -30, faceUp: 12, ...lh(28, -2, 0), em: 0.5 }),
  at(18.6, LAND2, { pz: -13, bend: 4, faceUp: 6, ...round(124, 4, -20, {}), gaz: -80 }),
  at(21.5, LAND2), at(26.5, LAND2, { ...round(108, 8, -12, {}), gaz: -66, faceUp: 22 }), at(32, TURNED),
];
const back2: K[] = [
  at(39, { ...L(9, 2, 0, 0, 18, 22), ...R(-10, -2, 3, 6, -52, -44), px: -4, pz: -5, yaw: -28, twist: -26, pitch: 2, bend: 7, ...G(-3, -17, -14, 2, 5, 0) }), ah(45),
];
/** THE SAME, TURNED THE OTHER WAY, to his left: painted from the three sides where his back would hide the gun (front left, left, back left); so that from every side one sees what he holds, low, its barrel
 * out past his body, and his laugh. */
const LAND2L: Pose = { ...L(-9, -30, 0, 0, 150, 140), ...R(9, 30, 0, 0, 70, 60), px: -1, py: 2, pz: -8, ...round(-114, 6, -14, {}), gaz: 128, pitch: 4, roll: 6, bend: -10, faceTurn: 40, faceUp: 20, ...lh(-20, 5, -15), em: 0.4 };
const TURNEDL: Pose = { ...L(1, -16, 0, 0, 104, 96), ...R(2, 18, 0, 0, 38, 32), px: -4, py: 1, pz: -10, ...round(-84, -2, -8, {}), gaz: 90, pitch: 3, bend: -1, faceTurn: 26, faceUp: 12, l: 'over', ou: 18, oa: 70, em: 0.5 };
const kicked2L = (): K[] => [
  at(10, SHOT2),
  at(11, SHOT2, { ...L(28, 4, 0, -10, 24, 28), ...R(-20, -4, 2, 12, -20, -16), px: 2, pz: -10, pitch: -12, bend: -12, faceUp: 10, ...round(-26, -6, 4, {}), em: 0.8 }),
  at(13.6, { ...L(18, 4, 0, -6, 70, 66), ...R(-9, 4, 8, 0, 14, 14), px: -5, py: 1, pz: -7, ...round(-58, -3, -4, {}), gaz: 62, pitch: -8, roll: 6, bend: -12, faceTurn: 10, faceUp: 10, ...lh(-16, 20, 2), em: 0.6 }),
  at(17, { ...L(2, -4, 0, 0, 120, 110), ...R(2, 16, 8, 0, 42, 36), px: -4, py: 2, pz: -6, ...round(-92, 1, -8, {}), gaz: 98, pitch: -2, roll: 8, bend: -12, faceTurn: 32, faceUp: 12, ...lh(-24, 6, -2), em: 0.5 }),
  at(20.4, LAND2L, { pz: -13, bend: 4, faceUp: 6, ...round(-122, 4, -20, {}), gaz: 136 }),
  at(23, LAND2L), at(26.5, LAND2L, { ...round(-108, 6, -12, {}), gaz: 120, faceUp: 22 }), at(32.6, TURNEDL),
];
const back2L: K[] = [
  at(39.5, { ...L(8, 0, 0, 0, 40, 40), ...R(-7, 0, 4, 4, -24, -20), px: -4, pz: -6, yaw: -8, twist: -10, pitch: 2, bend: 7, ...G(-3, -17, -14, 16, 4, 0), ...lh(12, 10, -10) }), ah(46),
];
const INTO2 = (): K[] => [at(3.1, COIL2, { ...L(8, 7, 4, 0, 14, 20), ...R(-20, -9, 0, 0, -72, -60), px: -16, pz: -13, yaw: -66, twist: -33, bend: 10, ...G(-13, -16, -13, -80, -8, 0) }), at(5.8, COIL2, { ...R(-20, -5, 0, 0, -84, -66), px: -19, pz: -17, yaw: -82, twist: -41, ...G(-19, -12, -12, -120, -16, 0) }), at(7.8, COIL2, { ...R(-20, -5, 0, 0, -88, -70), px: -24, pz: -18.6 }), at(9, SWING2)];
const TAP2: CfMove = { name: 'tap2', n: 45, hit: 10, chain: 32, keys: [at(0, END1), ...INTO2(), ...kicked2(), ...back2] };
const TAP2L: CfMove = { ...TAP2, name: 'tap2l', n: 46, keys: [...TAP2.keys.filter((k) => k.f < 10), ...kicked2L(), ...back2L] };
/** THE NEXT ONE OUT OF THAT TURN: the kick has wound him up like a spring; he sinks into it and lets it go: round to his front again, the gun at his hip, and bang. `1b` the first shot again, `2b` the greater
 * (FINISHER). He never swings through his own front to wind up on the other side. */
const WOUND1: Pose = { ...L(13, 1, 4, 0, -6, 2), ...R(-18, 0, 0, 0, -96, -80), px: -17, py: -1, pz: -14, ...round(104, -6, -10, {}), gaz: -86, pitch: 4, bend: 9, faceTurn: -14, faceUp: 4, ou: 18, oa: 60, em: 0.9 };
const WOUND1L: Pose = { ...L(9, -6, 5, 0, 76, 70), ...R(-8, 9, 0, 0, 14, 12), px: -9, py: 1, pz: -15, ...round(-84, -4, -12, {}), gaz: 92, pitch: 5, bend: 10, faceTurn: 24, faceUp: 4, ou: 18, oa: 70, em: 0.9 };
const TAP1B: CfMove = { name: 'tap1b', n: 44, hit: 10, chain: 32, keys: [at(0, TURNED), at(4, WOUND1, { pz: -12 }), at(7.6, WOUND1), ...kicked1(), ...home(0)] };
const TAP2B: CfMove = { name: 'tap2b', n: 45, hit: 10, chain: 32, keys: [at(0, TURNED), at(4, WOUND1, { pz: -15, ...round(112, -5, -12, {}), gaz: -104 }), at(7.6, COIL2, { px: -19, pz: -18.6 }), at(9, SWING2), ...kicked2(), ...back2] };
const TAP1BL: CfMove = { ...TAP1B, name: 'tap1bl', keys: [at(0, TURNEDL), at(4, WOUND1L, { ...L(5, -11, 3, 0, 90, 84), ...R(-3, 14, 0, 0, 26, 22), pz: -13 }), at(7.6, WOUND1L), ...kicked1(), ...home(0)] };
const TAP2BL: CfMove = { ...TAP2B, name: 'tap2bl', n: 46, keys: [at(0, TURNEDL), at(4, WOUND1L, { ...L(5, -11, 3, 0, 90, 84), ...R(-3, 14, 0, 0, 26, 22), pz: -15 }), at(7.6, WOUND1L, { pz: -19, bend: 15, ...round(-92, -5, -14, {}), gaz: 102 }), ...kicked2L(), ...back2L] };

// ---------------------------------------------------------------------------------------------
// THE BARREL. The gun stamped on its butt at his right side; a barrel as high as his belt in a BEAR HUG, he bent back under it like a bow, his cheek at the staves; and down it goes at his feet with a
// thump that goes through all of him. (`kf`: on the floor's measure; from the picture after the thump the game draws the barrel, at BARREL_AT, as it was in his arms.)
export const BARREL_AT = [33, 2] as const;
const BY_HIM: Pose = { ...GF(-8, -27, 9.2, 0, 86, 0), gs: 1 };
const KG = (kx: number, ky: number, kz: number, kaz = 0, kel = 90): Pose => ({ k: 1, kf: 1, kx, ky, kz, kaz, kel });
/** (the same from the middle of his chest: in his arms) */
const KC = (kx: number, ky: number, kz: number, kaz = 0, kel = 90): Pose => ({ k: 1, kf: 0, kx, ky, kz, kaz, kel });
const ARMS = (cl: number, cr: number, cz: number, crz = cz): Pose => ({ l: 'cask', r: 'cask', cl, cr, cz, crz });
const HUG: Pose = { ...BY_HIM, yaw: 0, twist: 0, faceTurn: 0, hunch: 8, less: 1 };
const DOWN: Pose = { ...HUG, ...L(12, 8, 0, 0, 42, 46), ...R(6, -9, 0, 0, -44, -48), px: -1, pz: -15, pitch: 16, bend: 24, faceUp: 6, ...KG(BARREL_AT[0], BARREL_AT[1], CF_BARREL.half), ...ARMS(98, 98, 3), kl: 0.01 };
const fetch: K[] = [
  ah(0),
  at(4.2, { ...BY_HIM, ...L(9, 5), ...R(-8, -4), px: -2, pz: -4, yaw: 10, twist: 8, pitch: 2, bend: 8, faceTurn: 12, r: 'gun', ru: 22, rv: 8, rw: 0, ...lh(0, 21, -10, [0, 0, -1]) }),
  at(6.8, { ...HUG, ...L(7, 8, 0, 0, 52, 56), ...R(-9, -5, 0, 10, 0, -4), px: 0, py: 2, pz: -14, yaw: 42, twist: 30, pitch: 14, bend: 20, faceTurn: 30, ...KC(16, 14, -18, 60, 88), ...ARMS(92, 92, 1) }),
  at(8.6, { ...HUG, ...L(12, 7, 0, 0, 34, 40), ...R(-9, -6, 0, 0, -40, -44), px: -6, pz: -8, yaw: 16, twist: 10, pitch: -14, bend: -8, faceTurn: 6, faceUp: 8, ...KC(25, 7, -14, 20, 102), ...ARMS(92, 92, 0) }),
  at(10.4, { ...HUG, ...L(15, 7, 5, -14, 30, 36), ...R(-10, -7, 0, 0, -46, -50), px: -11, pz: -6, yaw: 2, twist: 2, pitch: -31, bend: -20, faceUp: 18, ...KC(26, 1, -11, 180, 70), ...ARMS(90, 90, 0) }),
];
const HOLD: CfMove = {
  name: 'hold', n: 40, hit: 13, swings: true, keys: [
    ...fetch,
    at(13, DOWN), at(14.6, DOWN, { pz: -18, bend: 30, faceUp: -4, ...ARMS(98, 98, 7) }), at(18, DOWN, { pz: -13.6, bend: 21, faceUp: 10 }),
    // (he lets go of it, his fists on his knees, and up he comes, pleased)
    at(24, DOWN, { k: 0, ...R(0, -7, 0, 0, -44, -48), pz: -9, px: -6, pitch: 4, bend: 8, faceUp: 4, ...lh(13, 15, -12), ...rh(13, -15, -12) }),
    at(29.5, { ...BY_HIM, ...L(9, 4), ...R(-8, -4), px: -3, pz: -4, yaw: -6, twist: -4, pitch: -3, bend: 2, faceUp: 6, less: 1, r: 'gun', ru: 22, rv: 8, rw: 0, ...lh(12, 14, -9) }),
    at(35, { ...L(8, 4), ...R(-7, -4), px: -2, pz: -4, yaw: -14, twist: -14, pitch: -2, bend: 2, less: 1, ...G(-1, -17, -11, 6, 20, 0), ...lh(15, 4, -7, [0, -0.7, -0.7]) }),
    ah(40, { less: 1 }),
  ],
};
/** HARD BOOT: no sooner down than his boot is in it: six pictures after the thump, a foot as long as a loaf, heel first, all his weight behind it. */
export const BOOT_AT = 19;
const HOLD_BOOT: CfMove = {
  name: 'hold_boot', n: 44, hit: 13, swings: true, keys: [
    ...fetch,
    at(13, DOWN, { ...R(-22, -5, 1, 50, -24, -22), pz: -13, px: -3, pitch: 12, bend: 18 }),
    at(15.4, { ...BY_HIM, ...L(4, 4, 0, 0, 40, 40), ...R(-25, -3, 14, 66, -16, -14), px: -4, pz: -7, yaw: 10, twist: -14, pitch: -6, bend: 10, rkUp: -20, faceUp: -2, less: 1, ...KG(BARREL_AT[0], BARREL_AT[1], CF_BARREL.half), kl: 0.04, ...lh(18, 20, -2, [0.8, 0, -0.6]), ...rh(13, -22, -4, [0.8, 0, -0.6]) }),
    at(16.8, { ...BY_HIM, ...L(4, 4, 0, 0, 40, 40), ...R(-26, -3, 15, 68, -16, -14), px: -4, pz: -7, yaw: 10, twist: -14, pitch: -6, bend: 10, rkUp: -20, faceUp: -2, less: 1, ...KG(BARREL_AT[0], BARREL_AT[1], CF_BARREL.half), kl: 0.04, ...lh(18, 20, -2, [0.8, 0, -0.6]), ...rh(13, -22, -4, [0.8, 0, -0.6]) }),
    at(BOOT_AT, { ...BY_HIM, ...L(2, 4, 0, 0, 50, 46), ...R(18, 1, 14, -50, -6, -6), px: -10, pz: -5, yaw: 30, twist: -8, pitch: -24, bend: -6, rkUp: 20, faceUp: 10, less: 1, ...KG(BARREL_AT[0], BARREL_AT[1], CF_BARREL.half), k: 0, ...lh(8, 26, 2), ...rh(-4, -26, -2) }),
    at(21.4, { ...BY_HIM, ...L(2, 4, 0, 0, 50, 46), ...R(31, 2, 22, -42, -6, -6), px: -7, pz: -4, yaw: 36, twist: -10, pitch: -29, bend: -10, rkUp: 20, faceUp: 14, less: 1, ...lh(5, 27, 5), ...rh(-8, -25, 0) }),
    at(27.5, { ...BY_HIM, ...L(3, 4, 0, 0, 44, 42), ...R(20, -3, 6, -18, -14, -16), px: 2, pz: -8, yaw: 16, twist: -4, pitch: 2, bend: 6, faceUp: 2, less: 1, ...lh(15, 20, -8), ...rh(10, -20, -8) }),
    at(33, { ...BY_HIM, ...L(6, 4), ...R(4, -5, 0, 0, -36, -38), px: 0, pz: -6, yaw: -4, twist: -4, pitch: 2, bend: 5, less: 1, r: 'gun', ru: 22, rv: 8, rw: 0, ...lh(13, 13, -9) }),
    at(38.5, { ...L(8, 4), ...R(-4, -4, 2, 0), px: -1, pz: -4, yaw: -14, twist: -14, pitch: -2, bend: 2, less: 1, ...G(-1, -17, -11, 6, 20, 0), ...lh(15, 4, -7, [0, -0.7, -0.7]) }),
    ah(44, { less: 1 }),
  ],
};

// ---------------------------------------------------------------------------------------------
// THE ROLL: over his left shoulder, the gun hugged along his right side: a cask going down a ramp. Nine pictures over, four up out of it.
type V2 = [number, number];
const HUGGED: Pose = { ...GL(7, -15, -2, 48, 8, 10), l: 'over', ou: 20, oa: 36 };
function over(f: number, a: number, high: number, tuck: number, x = 0): K {
  // (`a`: how far over he has gone; `high`: how high the middle of him is; `tuck`: how far his legs are drawn in)
  const t = a + 24, c: V2 = [sin(t) * 10, cos(t) * 10], px = x - c[0], pz = high - c[1] - 27.2;
  const foot = (fw: number, dn: number): V2 => [px + fw * cos(a + 20) - dn * sin(a + 20), pz + 27.2 - fw * sin(a + 20) - dn * cos(a + 20)];
  const [lx, lz] = foot(8 + tuck * 7, 20 - tuck * 9), [rx, rz] = foot(5 + tuck * 7, 21 - tuck * 8);
  return at(f, { px, pz, pitch: a, bend: 24 + tuck * 22, yaw: -16, twist: -30, shrug: 0.6, roll: -14 * sin(Math.min(180, a)), faceUp: -(a + 40 + tuck * 10), faceTurn: 0, ...HUGGED,
    lfx: lx * S, lfy: -1, lfz: Math.max(0, lz - 2.8) * S, lfp: a * 0.9, lft: 10, lk: 12, lkUp: -a - 10, rfx: rx * S, rfy: 1, rfz: Math.max(0, rz - 2.8) * S, rfp: a * 0.9, rft: -10, rk: -12, rkUp: -a - 10 });
}
const ROLL: CfMove = {
  name: 'roll', n: 13, local: true, ground: 'on', keys: [
    ah(0),
    over(1, 40, 25, 0.3, 4), over(2, 88, 20, 0.8, 4), over(3, 132, 18.5, 1, 2), over(4, 178, 19, 1, 0), over(5, 224, 19, 1, 0), over(6, 268, 18.5, 1, 0), over(7, 302, 19.6, 0.8, 0), over(8.2, 330, 21, 0.55, 0),
    at(10, { ...L(12, 3, 0, 0, 20, 24), ...R(-11, -3, 0, 24, -30, -28), px: -2, pz: -15, yaw: -24, twist: -28, shrug: 0.4, pitch: 368, bend: 18, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 384, ...HUGGED }),
    ah(13, { pitch: 360, faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 }),
  ],
};
/** THE BELLY FLOP (Kickback turns his roll into it): two running steps, and he throws himself flat out, LOW over the floor, arms before him like a boy on ice, and comes down on his belly, three men heavy, and
 * slides. No leap: his belly is never higher than his knee was. */
function sprawl(f: number, o: { x: number; high: number; a: number; back: number; under: number; wide: number; legs?: number }, ...more: Pose[]): K {
  const u: V2 = [-sin(o.a), -cos(o.a)], w: V2 = [cos(o.a), -sin(o.a)], ax = o.x + u[0] * o.back + w[0] * o.under, az = o.high + u[1] * o.back + w[1] * o.under, d = o.legs ?? 0;
  return at(f, { px: o.x, py: 0, pz: o.high - 27.2, pitch: o.a, bend: 0, yaw: 0, twist: 0, roll: 0, side: 0, faceTurn: 0, faceUp: 0, shrug: 0,
    lfx: ax * S, lfy: o.wide - 2, lfz: (az - 2.8 + d) * S, lfp: o.a * 1.1, lft: 12, lk: 12, lkUp: -o.a, rfx: ax * S, rfy: -o.wide + 2, rfz: (az - 2.8 - d) * S, rfp: o.a * 1.1, rft: -14, rk: -12, rkUp: -o.a }, ...more);
}
const BESIDE = (x: number, y: number, z: number, az = 0, el = 0, rl = 0): Pose => ({ ...G(x, y, z, az, el, rl), r: 'gun' });
const FLOP: CfMove = {
  name: 'cannonball', n: 35, hit: 23, ground: 'up', swings: true, flow: { soft: 8.5 }, keys: [
    ah(0),
    at(3, { ...L(20, 2, 5, -10, 10, 12), ...R(-15, -2, 0, 34, -14, -12), px: 2, pz: -6, yaw: -18, twist: -12, pitch: 16, bend: 10, faceUp: 4, ...BESIDE(-3, -19, -12, 6, 2), ...lh(13, 14, -8) }),
    at(6.5, { ...L(13, 2, 0, 0, 10, 12), ...R(-18, -2, 9, 56, -10, -8), px: 3, pz: -10, yaw: -10, twist: -10, pitch: 24, bend: 14, faceUp: 8, ...BESIDE(-5, -19, -11, 6, 8), ...lh(-4, 19, -10) }),
    at(10, { ...L(-16, 2, 6, 60, 8, 8), ...R(15, -2, 0, 0, -12, -14), px: 4, pz: -14, yaw: -6, twist: -4, pitch: 34, bend: 20, faceUp: 20, ...BESIDE(-8, -19, -8, 4, 10), ...lh(-6, 19, -4) }),
    at(12, { ...L(-19, 2.5, 10, 66, 8, 8), ...R(4, -2, 0, 24, -12, -12), px: 6.5, pz: -12.6, yaw: -3, twist: -2, pitch: 46, bend: 12, faceUp: 20, ...BESIDE(-8.5, -19, -4, 3, 8), ...lh(9, 20, -14) }),
    at(15, { ...L(-20, 3, 14, 70, 8, 8), ...R(-12, -2, 0, 58, -12, -12), px: 9, pz: -11, yaw: 0, twist: 0, pitch: 58, bend: 4, faceUp: 20, ...BESIDE(-9, -19, 0, 2, 6), ...lh(20, 15, 14, [0, 0, -1]) }),
    sprawl(18, { x: 1, high: 24, a: 80, back: 25, under: -3, wide: 9 }, { bend: -14, faceUp: -6 }, BESIDE(-9, -19, 4, 0, 4), lh(10, 17, 20, [0, 0, -1])),
    sprawl(21, { x: -1, high: 20, a: 86, back: 25, under: -5, wide: 11 }, { bend: -18, faceUp: -4 }, BESIDE(-11, -19, 4, -2, 4), lh(8, 20, 18, [0, 0, -1])),
    sprawl(23, { x: -2, high: 11, a: 90, back: 25, under: 1, wide: 12 }, { bend: 2, faceUp: -30, shut: 1 }, BESIDE(-12, -20, -2, -3, 0), lh(6, 24, 10, [0, 0, -1])),
    sprawl(24.4, { x: -2, high: 10, a: 90, back: 25, under: 1, wide: 13 }, { bend: 3, faceUp: -34, shut: 1 }, BESIDE(-12, -20, -3, -3, 0), lh(6, 25, 8, [0, 0, -1])),
    sprawl(27, { x: -1, high: 12, a: 84, back: 22, under: 6, wide: 10 }, { bend: -6, faceUp: -8 }, BESIDE(-11, -20, -3, 0, -2), { l: 'floor', lx: 26, ly: 20, lz: 3, lp: [0, 0, -1] }),
    at(30, { ...L(6, 3, 0, 20, 16, 18), ...R(-11, -3, 0, 40, -24, -22), px: -6, pz: -15, yaw: -10, twist: -8, pitch: 46, bend: 16, faceUp: 6, ...BESIDE(-6, -20, -8, 4, 2), l: 'floor', lx: 27, ly: 16, lz: 4, lp: [0, 0, -1] }),
    at(32.6, { ...L(9, 3, 0, 0, 18, 22), ...R(-9, -3, 0, 12, -32, -30), px: -4, pz: -10, yaw: -22, twist: -18, pitch: 18, bend: 12, faceUp: 0, ...BESIDE(-3, -18, -12, 6, 0), ...lh(16, 8, -10) }),
    ah(35),
  ],
};

// ---------------------------------------------------------------------------------------------
// BROADSIDE. He loads: the butt stamped down, a ball in, and all of him on the rammer. Then the iron at his hip, his legs wide, HE DIGS IN and leans on it; and it ploughs him backwards.
const POST: Pose = { ...GF(21, -7, 9.2, 0, 87, 0), gs: 1 };
const OVER_GUN: Pose = { ...POST, l: 'gun', lu: 30, lv: 7.4, ...L(10, 5, 0, 0, 30, 34), ...R(-5, -5, 0, 0, -36, -38), yaw: 0, twist: 0, faceTurn: 0 };
/** On the rammer: how deep its head is, and he with it. */
const down = (dd: number, pz: number, more: Pose = {}): Pose => ({ ...OVER_GUN, px: -1, pz, pitch: 12, bend: 20, faceUp: -8, d: 1, dd, l: 'rod', r: 'rod', rh: 23, ...more });
const upOn = (dd: number, more: Pose = {}): Pose => ({ ...OVER_GUN, ...L(10, 4, 0, 22, 26, 32), ...R(-5, -4, 0, 26, -32, -34), px: 4, pz: -1, pitch: 0, bend: -2, faceUp: 8, d: 1, dd, l: 'rod', r: 'rod', rh: 17, ...more });
const BIG_IN: CfMove = {
  name: 'big_in', n: 24, hit: 6, keys: [
    ah(0),
    at(3.4, { ...L(9, 4, 0, 12, 24, 28), ...R(-7, -4, 0, 12, -32, -32), px: -2, pz: 0, yaw: -10, twist: -8, pitch: -8, bend: -8, faceUp: 4, ...G(6, -14, 0, 20, 66, 0), ou: 18, em: 0.4 }),
    at(7, { ...OVER_GUN, px: 0, pz: -11, pitch: 12, bend: 18, faceUp: -2, em: 0.4 }, { r: 'gun', l: 'gun', ru: 26, rv: -7.4, rw: 0 }),
    at(9.2, { ...OVER_GUN, px: 0, pz: -6, yaw: -12, pitch: 2, bend: 6, faceUp: -6, ...rh(0, -21, -14) }),
    at(13.6, { ...OVER_GUN, px: 0, pz: -3, pitch: 2, bend: 8, faceUp: -10, ...rh(20, -9, 9), b: 1, bd: 0 }),
    at(14.6, { ...OVER_GUN, px: 0, pz: -4, pitch: 3, bend: 9, faceUp: -12, ...rh(20, -9, 7), b: 1, bd: 6 }),
    at(16, { ...upOn(2), px: 2, pz: -2, pitch: 0, bend: 2, faceUp: 0, em: 0.45 }),
    at(17.8, upOn(1, { em: 0.45 })), at(20.4, down(15, -7, { em: 0.5 })), at(21.4, down(15.5, -8, { em: 0.5 })), at(24, down(15, -6.5, { em: 0.45 })),
  ],
};
const ram = (name: string, wild: number, em: number): CfMove => ({
  name, n: 24, hit: 18, loop: true, keys: [
    at(0, down(15, -6.5, { em })), at(5, down(14, -5.5, { em: em + 0.05, bend: 14, faceUp: 4, faceTurn: 10 })),
    at(10, upOn(6 - wild * 3, { em })), at(14, upOn(2, { em: em + 0.05 }), wild > 0.5 ? { pz: 0.6, px: 5, pitch: -3, bend: -6, faceUp: 14 } : { pz: 0, px: 4 }),
    at(18, down(16 + wild, -8 - wild * 2, { em: em + 0.2, bend: 22 + wild * 3 })), at(20, down(16 + wild, -9 - wild * 2, { em: em + 0.15, bend: 24 + wild * 3 })), at(24, down(15, -6.5, { em })),
  ],
});
const BIG_1 = ram('big_1', 0, 0.5), BIG_2 = ram('big_2', 1, 0.7);
/** DUG IN behind it: the iron at his hip and up, his left hand pressing it down, the fore leg bent, the hind one a strut, all his weight forward against what will come. */
const DUG: Pose = { ...L(23, 5, 0, 0, 20, 28), ...R(-25, -6, 0, 0, -58, -46), px: 3, pz: -17, yaw: -36, twist: -18, pitch: 18, bend: 8, faceTurn: 0, faceUp: 4, ...G(-2, -19, -13, 0, 14, 0), ou: 24, oa: 80, em: 1 };
const BIG_3: CfMove = { name: 'big_3', n: 16, loop: true, keys: [
  at(0, DUG), at(2, DUG, { px: 2.4, pz: -17.6, bend: 9 }), at(4, DUG, { px: 3.2, pz: -17 }), at(6, DUG, { px: 2.2, pz: -18, bend: 10, faceUp: 6 }), at(8, DUG, { px: 3, pz: -17.2 }), at(10, DUG, { px: 2.3, pz: -18, bend: 10 }), at(12, DUG, { px: 3.1, pz: -17.1, faceUp: 6 }), at(14, DUG, { px: 2.4, pz: -17.7 }), at(16, DUG),
] };
/** THE RECOIL: the gun jumps, its butt past his hip; both boots stay down and plough, toes up, heels in, his seat thrown back behind them, all of him bent over the iron he will not let go of. The game
 * carries him back meanwhile. `k`: how hard. */
const PLOUGH: Pose = { ...L(2, 9, 0, -22, 22, 30), ...R(11, -11, 0, -22, -26, -30), px: -13, pz: -15, yaw: -24, twist: -16, pitch: 20, bend: 22, faceTurn: 0, faceUp: 8, ...G(-11, -19, -12, -8, 16, 0), ou: 20, oa: 80, shut: 1, em: 0.6 };
const BIG_GO: CfMove = { name: 'big_go', n: 20, hit: 3, swings: true, keys: [
  at(0, DUG), at(2, DUG, { px: 7, pz: -19, pitch: 22, bend: 12 }), at(3, DUG, { px: 9, pz: -17, pitch: 14, ...G(4, -19, -12, 0, 14, 0) }),
  at(4, { ...L(27, 5, 0, -8, 18, 26), ...R(-14, -7, 0, -6, -44, -40), px: -5, pz: -14, yaw: -32, twist: -20, pitch: 2, bend: 6, faceTurn: 0, faceUp: 8, ...G(-9, -19, -11, -6, 24, 0), ou: 20, oa: 80, shut: 1, em: 0.8 }),
  at(6, PLOUGH), at(10, PLOUGH, { px: -15, pz: -16.5, bend: 25, ...G(-10, -19, -13, -6, 12, 0) }), at(13, PLOUGH, { px: -11, pz: -15, pitch: 14, bend: 17, ...G(-9, -19, -13, -4, 12, 0) }),
  at(16, { ...L(20, 5, 0, 0, 20, 28), ...R(-8, -7, 2, 0, -46, -42), px: 0, pz: -13, yaw: -30, twist: -22, pitch: 6, bend: 12, faceTurn: 0, ...G(-5, -18, -12, 3, 12, 0) }),
  at(20, { ...L(15, 4, 0, 0, 22, 30), ...R(-15, -5, 0, 0, -48, -44), px: -4, pz: -10, yaw: -30, twist: -24, pitch: 0, bend: 6, faceTurn: 0, faceUp: 4, ...G(-5, -18, -13, 3, 8, 0) }),
] };
/** THE LAST STEP'S: it almost takes him off his feet: the gun stands on end, both heels dug in ahead of him, he hangs far back against it, his left arm flung out low, clutching at the air; then a boot comes down behind, WHAM, and he has
 * caught it. */
const FLUNG: Pose = { ...L(13, 7, 0, -30, 18, 26), ...R(8, -9, 0, -28, -34, -38), px: -13, pz: -14, yaw: -30, twist: -20, pitch: -36, bend: -8, side: 8, faceTurn: 0, faceUp: 22, ...G(2, -21, -8, -52, 50, 0), ...lh(-6, 25, -13, [0, 0, -1]), em: 0.6 };
const BIG_GO_3: CfMove = { name: 'big_go_3', n: 30, hit: 3, swings: true, keys: [
  at(0, DUG), at(2, DUG, { px: 7, pz: -20, pitch: 24, bend: 14 }), at(3, DUG, { px: 9, pz: -17, pitch: 12, ...G(4, -19, -12, 0, 16, 0) }),
  at(4, { ...L(29, 5, 2, -20, 18, 26), ...R(-12, -7, 0, -8, -44, -40), px: -7, pz: -11, yaw: -34, twist: -22, pitch: -14, bend: -2, faceTurn: 0, faceUp: 14, ...G(-6, -19, -10, -22, 30, 0), ...lh(17, 4, -5), shut: 1, em: 0.8 }),
  at(6.8, FLUNG, { pz: -11, ...lh(8, 24, -7) }), at(11.5, FLUNG, { pitch: -42, pz: -16, px: -14, ...lh(-9, 25, -11, [0, 0, -1]) }), at(15, FLUNG, { ...L(14, 7, 5, -16, 18, 26), pitch: -20, bend: 0, pz: -14, ...lh(3, 26, -10, [0, 0, -1]) }),
  at(20.4, { ...L(22, 5, 0, 0, 20, 28), ...R(-4, -8, 0, 0, -44, -42), px: 4, pz: -17, yaw: -28, twist: -18, pitch: 14, bend: 22, faceTurn: 0, faceUp: 0, ...G(-4, -18, -11, 3, 12, 0), ...lh(16, 20, -10, [0, 0, -1]) }),
  at(24.5, { ...L(18, 5, 0, 0, 20, 28), ...R(-12, -7, 2, 0, -46, -42), px: 0, pz: -12, yaw: -30, twist: -22, pitch: 4, bend: 10, faceTurn: 0, ...G(-5, -18, -13, 3, 8, 0) }),
  at(30, { ...L(15, 4, 0, 0, 22, 30), ...R(-15, -5, 0, 0, -48, -44), px: -4, pz: -10, yaw: -30, twist: -24, pitch: 0, bend: 6, faceTurn: 0, faceUp: 4, ...G(-5, -18, -13, 3, 8, 0) }),
] };
/** And after it he laughs, where he stopped. */
const MIRTH: Pose = { ...L(13, 4, 0, 0, 24, 32), ...R(-12, -5, 0, 0, -46, -42), px: -5, pz: -6, yaw: -28, twist: -24, pitch: -8, bend: -8, faceTurn: 0, faceUp: 20, ...G(4, -22, -15, -50, 46, 0), ...lh(1, 20, -19), em: 0.35 };
const BIG_END: CfMove = { name: 'big_end', n: 32, swings: true, keys: [
  at(0, { ...L(15, 4, 0, 0, 22, 30), ...R(-15, -5, 0, 0, -48, -44), px: -4, pz: -10, yaw: -30, twist: -24, pitch: 0, bend: 6, faceTurn: 0, faceUp: 4, ...G(-5, -18, -13, 3, 8, 0) }),
  at(7, MIRTH), at(17, MIRTH, { faceUp: 18 }), at(27, { ...L(10, 3, 0, 0, 24, 30), ...R(-8, -4, 2, 0, -40, -38), px: -3, pz: -5, yaw: -22, twist: -24, pitch: 0, bend: 5, ...G(-2, -16, -13, 4, 7, 0) }), ah(32),
] };

/** LOADED AS HE WALKS: two thirds of his pace. The gun upright against his right shoulder in the crook of that arm, its mouth at nobody; his left hand drives the rammer home once every second step, as
 * his weight comes down on the right foot. The third step: loaded, the rammer away, both arms round the iron and the match burning. */
export const WALKS = 2 / 3, STEPS2 = 24;
const HITS = 0.56;
const rams = (u: number): number => { u = ((u % 1) + 1) % 1; const e = (k: number): number => k * k * (3 - 2 * k); return u < 0.34 ? 0 : u < HITS ? Math.pow((u - 0.34) / (HITS - 0.34), 2.2) : u < 0.68 ? 1 : 1 - e((u - 0.68) / 0.32); };
const SHOULDERED: Pose = { ...G(5, -17, -17, 34, 52, 0), r: 'gun', ru: -1.8 };
const loading = (name: string, wild: number, em: number, loaded = false): CfMove => {
  const m = going(name, STEPS2, GOES * WALKS, { ...CF_REST, yaw: -14, twist: -14 }, { wide: 6, lift: 5, heel: 44, lean: loaded ? 1 : 2, hunch: 4, sink: 5, bob: 1.5, sway: 6, swing: 4, bears: 0.54 }, (_st, ro, u) => {
    const k = loaded ? 0 : rams(u), since = (((u - HITS) % 1) + 1) % 1, jolt = loaded ? 0 : Math.exp(-since * 14), up = loaded ? 0 : 1 - k;
    return { ...SHOULDERED, gz: -17 * S - jolt, gaz: 34 + ro * 2, pitch: (loaded ? -2 : -4 * up + 4 * k + jolt * 3), bend: (loaded ? 2 : -up * (2 + wild * 2) + k * 7 + jolt * 4), side: ro * 5 - k * 3, em, ...(loaded ? { l: 'over', ou: 27, oa: 120 } : { d: 1, dd: 3 + (11 + wild) * k, l: 'rod', rh: 19 }) } as Pose;
  });
  for (const k of m.keys) k.p.pz = (k.p.pz as number) - (loaded ? 0 : 1.6 * rams(k.f / STEPS2));
  return m;
};
const BIG_WALK = loading('big_walk', 0, 0.5), BIG_WALK_2 = loading('big_walk_2', 1, 0.7), BIG_WALK_3 = loading('big_walk_3', 0, 1, true);

// ---------------------------------------------------------------------------------------------
// STRUCK: it is like hitting a barrel: he rocks, takes one step, and comes back with his jaw out.
const STRUCK_F: CfMove = { name: 'struck_f', n: 12, swings: true, keys: [
  ah(0), ah(1, { px: -6, pz: -6, pitch: -6, bend: -2, faceUp: 14, ...HIP(-1, -0.6, 2, 0, 4) }),
  at(3, { ...L(11, 4, 3, -14, 24, 28), ...R(-20, -4, 1, 0, -46, -42), px: -14, pz: -6, yaw: -24, twist: -30, pitch: -16, bend: -10, side: 4, faceUp: 20, faceTilt: 10, ...G(-4, -17, -10, 0, 16, 0), shut: 1 }),
  at(5, { ...L(9, 4, 0, 0, 24, 28), ...R(-22, -4, 0, 0, -48, -44), px: -13, pz: -10, yaw: -24, twist: -28, pitch: 2, bend: 7, faceUp: 4, ...G(-4, -17, -13, 2, 6, 0) }),
  at(8, { ...L(8, 4, 0, 0, 24, 30), ...R(-15, -4, 2, 8, -40, -38), px: -4, pz: -7, yaw: -20, twist: -26, pitch: 9, bend: 12, faceUp: -2, ...G(-2, -16, -13, 4, 2, 0) }), ah(12),
] };
const STRUCK_B: CfMove = { name: 'struck_b', n: 12, swings: true, keys: [
  ah(0), ah(1, { px: 5, pz: -6, pitch: 4, bend: -6, faceUp: 14, ...HIP(0, -0.6, 0.6, 0, 2) }),
  at(3, { ...L(22, 4, 2, -6, 20, 26), ...R(-9, -4, 0, 30, -30, -32), px: 11, pz: -8, yaw: -18, twist: -24, pitch: 16, bend: 18, faceUp: -10, ...G(0, -17, -12, 4, 2, 0), shut: 1 }),
  at(5, { ...L(24, 4, 0, 0, 20, 26), ...R(-8, -4, 0, 34, -28, -30), px: 12, pz: -12, yaw: -18, twist: -24, pitch: 13, bend: 20, faceUp: -6, ...G(0, -17, -13, 4, 2, 0) }),
  at(8, { ...L(15, 4, 2, 0, 24, 30), ...R(-7, -4, 0, 6, -36, -36), px: 4, pz: -6, yaw: -22, twist: -26, pitch: 2, bend: 6, faceTurn: -40, ...G(-2, -16, -13, 4, 5, 0) }), ah(12),
] };
/** HIS FALL: a wall coming down. He rocks, looks at the gun; his knees go, one, then the other; and he goes over forward full length, flat, the gun out of his fist before him. */
const KNEES: Pose = { ...L(-12, 4, 0, 50, 18, 20), ...R(-14, -4, 0, 50, -22, -24), px: 0, pz: -19, yaw: -6, twist: -8, pitch: 2, bend: 10, lkUp: -62, rkUp: -62 };
const FLAT = (high: number, more: Pose): Pose => sprawl(0, { x: 4, high, a: 89, back: 26, under: 1, wide: 11 }, { roll: 0, bend: 3, faceUp: -12, faceTurn: 30, shut: 1, em: 0 }, { ...GF(24, -28, 9.2, -14, 0, 0), ...rh(6, -22, 14, [0, 0, -1]), ...lh(4, 23, 12, [0, 0, -1]) }, more).p;
const FALL: CfMove = { name: 'fall', n: 60, ground: 'up', keys: [
  ah(0), at(3, { ...L(10, 4, 0, -8, 24, 28), ...R(-16, -4, 0, 0, -44, -40), px: -11, pz: -5, yaw: -22, twist: -28, pitch: -14, bend: -8, faceUp: 20, ...G(-3, -17, -11, 2, 14, 0), shut: 1 }),
  at(9, { ...L(12, 4, 0, 0, 24, 28), ...R(-12, -4, 0, 0, -42, -40), px: 0, pz: -9, yaw: -22, twist: -24, pitch: 10, bend: 16, faceUp: -14, ...G(-2, -17, -14, 4, -8, 0), em: 0.2 }),
  at(15, { ...L(10, 4, 0, 0, 24, 28), ...R(-14, -4, 0, 50, -24, -26), rkUp: -50, px: -2, pz: -17, yaw: -18, twist: -18, pitch: 6, bend: 14, faceUp: -16, ...G(0, -17, -13, 6, -14, 0), em: 0.1 }),
  at(20, KNEES, { ...G(2, -17, -14, 8, -12, 0), faceUp: -10 }), at(22, KNEES, { pz: -20, bend: 16, ...G(3, -17, -14, 8, -16, 0), faceUp: -18 }),
  at(29, KNEES, { pitch: -6, bend: -2, faceUp: 20, shut: 1, ...G(4, -17, -14, 8, -14, 0), em: 0 }),
  at(33, KNEES, { px: 4, pz: -15, pitch: 40, bend: 6, faceUp: -6, shut: 1, ...G(10, -17, -4, 4, -24, 0), ...lh(10, 20, 4, [0, 0, -1]), em: 0 }),
  { f: 36, p: FLAT(11, { ...GF(24, -27, 12, -10, 4, 0) }) }, { f: 37.6, p: FLAT(10, {}) }, { f: 40, p: FLAT(12, { faceUp: -6 }) }, { f: 43, p: FLAT(10.4, {}) }, { f: 60, p: FLAT(10.4, {}) },
] };
/** (a habit: it slips, and he heaves it up again off his thigh) */
const HITCH: CfMove = { name: 'stand2', n: 36, swings: true, keys: [
  ah(0), ah(8, { pz: H0.pz - 3.6, bend: 11, faceUp: -6, ...HIP(0.4, -0.2, -2, 0, -5) }), ah(12, { pz: H0.pz - 5, bend: 13, faceUp: -10, ...HIP(0.4, -0.4, -2.4, 0, -6) }), ah(15, { pz: H0.pz + 2.6, bend: 0, pitch: -3, faceUp: 4, ...HIP(-0.6, -1, 5, -2, 13) }),
  ah(19, { pz: H0.pz - 3.4, bend: 9, ...HIP(0, -0.2, -1, 0, -2) }), ah(25, { pz: H0.pz - 0.4, side: 3, faceTilt: 8 }), ah(36),
] };
/** PICKED, on his card: the gun tossed up at his hip, caught, his boot stamped behind it; and he laughs. */
const READY: CfMove = { name: 'ready', n: 46, swings: true, keys: [
  ah(0), ah(5, { pz: H0.pz - 4, bend: 12, faceUp: -4, ...HIP(0.4, -0.2, -2, 0, -5) }), at(10, { ...L(9, 5, 0, 10, 26, 30), ...R(-6, -4, 7, -6, -34, -36), px: -3, pz: 0, yaw: -16, twist: -18, pitch: -8, bend: -8, faceUp: 8, ...G(-2, -17, -7, 4, 34, 0) }),
  at(14, { ...L(11, 5, 0, 0, 26, 30), ...R(-11, -5, 0, 0, -44, -42), px: -3, pz: -12, yaw: -24, twist: -24, pitch: 4, bend: 12, ...G(-3, -18, -15, 4, 0, 0) }),
  at(21, MIRTH), at(33, MIRTH, { faceUp: 18 }), ah(46),
] };

// ---------------------------------------------------------------------------------------------
// BETWEEN HIS WALK UNDER LOAD AND ALL ELSE. `f0`: where in the walk's round, 0 or 12, whichever foot is before him.
const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o: Record<string, unknown> = { ...(k < 0.5 ? a : b) }, x = a as Record<string, unknown>, y = b as Record<string, unknown>, z = CF_REST as Record<string, unknown>;
  for (const n of new Set([...Object.keys(x), ...Object.keys(y)])) { const p = x[n] ?? z[n] ?? 0, q = y[n] ?? z[n] ?? 0; if (typeof p === 'number' && typeof q === 'number') o[n] = p + (q - p) * k; }
  return o as Pose;
};
const FEET = ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'lk', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'rk'] as const;
const feetOf = (p: Pose): Pose => Object.fromEntries(FEET.map((n) => [n, (p as Record<string, number>)[n] ?? (CF_REST as Record<string, number>)[n]])) as Pose;
const NOTHING: Pose = { d: 0, b: 0, k: 0 };
const lift = (name: string, from: Pose, to: CfMove, f0: number, w: number[]): CfMove => {
  const a = toldByGun({ ...CF_REST, ...from, ...NOTHING }, CF_REST), n = w.length;
  return { name, n, swings: true, keys: [...w, 1].map((k, i) => { const z = to.keys[(f0 + i) % STEPS2].p, b = toldByGun(z, CF_REST); return { f: i, p: { ...mix(a, b, k), ...feetOf(z), vx: 0, ...(k >= 0.8 && z.d ? { d: 1, dd: z.dd, b: 0 } : NOTHING) } as Pose }; }) };
};
const stop = (name: string, from: CfMove, f0: number, to: Pose, w: number[], step = 6, lands = 0.55): CfMove => {
  const z0 = from.keys[f0].p, a = toldByGun(z0, CF_REST), b = toldByGun({ ...CF_REST, ...to }, CF_REST), fa = feetOf(z0) as Record<string, number>, fb = feetOf(to) as Record<string, number>;
  return { name, n: w.length, swings: true, keys: [...w, 1].map((k, i) => {
    const p = mix(a, b, k) as Record<string, number>, n = w.length, t = i / n, s1 = Math.min(1, t / lands), s2 = Math.max(0, (t - 0.5) / 0.5), e = (x: number): number => x * x * (3 - 2 * x), back = f0 === 0 ? 'r' : 'l', fore = f0 === 0 ? 'l' : 'r';
    for (const [sd, q] of [[back, s1], [fore, s2]] as const) for (const c of ['fx', 'fy', 'fz', 'fp', 'ft', 'k']) { const nm = sd + c; p[nm] = fa[nm] + (fb[nm] - fa[nm]) * e(q); if (c === 'fz') p[nm] += Math.sin(Math.PI * q) * step * (sd === back ? 1.3 : 0.7); }
    return { f: i, p: { ...(p as unknown as Pose), vx: 0, ...(to.d && (k > 0.7 || z0.d) ? { d: 1 } : NOTHING) } };
  }) };
};
const UP = [0.06, 0.2, 0.42, 0.64, 0.82, 0.94], RAMS = at(0, down(15, -6.5, { em: 0.5 })).p, BRACED = at(0, DUG).p;
const LIFTS = [0, 12].map((f0) => lift(`big_lift_${f0}`, CF_MOVES.run.keys[f0 === 0 ? 0 : 10].p, BIG_WALK, f0, UP));
const TAKES = [lift('big_take', RAMS, BIG_WALK, 1, UP), lift('big_take_3', BRACED, BIG_WALK_3, 1, UP)];
const SETS = [0, 12].flatMap((f0) => [stop(`big_set_${f0}`, BIG_WALK, f0, RAMS, [0, 0.2, 0.5, 0.78, 0.95]), stop(`big_set_3_${f0}`, BIG_WALK_3, f0, BRACED, [0, 0.2, 0.5, 0.78, 0.95])]);
const PLANTS = [0, 12].map((f0) => stop(`big_plant_${f0}`, BIG_WALK_3, f0, BRACED, [0.12, 0.35, 0.62, 1], 15, 0.8));

const ALL = [TAP1, TAP2, TAP1B, TAP2B, TAP2L, TAP1BL, TAP2BL, HOLD, HOLD_BOOT, ROLL, FLOP, BIG_IN, BIG_1, BIG_2, BIG_3, BIG_GO, BIG_GO_3, BIG_END, BIG_WALK, BIG_WALK_2, BIG_WALK_3, ...LIFTS, ...TAKES, ...SETS, ...PLANTS, STRUCK_F, STRUCK_B, FALL, HITCH, READY];
/** WHAT IS SUDDEN IN EACH, and only that: the shot and the two pictures it throws him in, the barrel's thump, the boot in it, what strikes him; all else flows (cannoneer_bones.ts `flowed`). */
const SHOOTS = [[8, 12.4]] as const;
export const SUDDEN: Record<string, readonly (readonly [number, number])[]> = { tap1: SHOOTS, tap1b: SHOOTS, tap1bl: SHOOTS, tap2: SHOOTS, tap2b: SHOOTS, tap2l: SHOOTS, tap2bl: SHOOTS, cannonball: [[22.4, 23.6]], hold: [[12.4, 13.4]], hold_boot: [[12.4, 13.4], [17.5, 19.5]], big_go: [[2, 4.5]], big_go_3: [[2, 4.5]], fall: [[34.5, 37]], struck_f: [[0.5, 2]], struck_b: [[0.5, 2]] };
export const CF_BLOWS: Record<string, CfMove> = Object.fromEntries(ALL.map((m) => [m.name, m.loop ? m : m.name === 'roll' ? { ...m, flow: { soft: 3.4, breath: 0 } } : { ...m, flow: { blow: SUDDEN[m.name], ...m.flow } }]));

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
/** HE LAUGHS: from where to where in a move, how loud. */
const LAUGHS: Record<string, readonly [number, number, number]> = { tap1: [12, 24, 0.45], tap1b: [12, 24, 0.45], tap2: [13, 36, 1], tap2b: [13, 36, 1], tap2l: [13, 36, 1], tap2bl: [13, 36, 1], tap1bl: [12, 24, 0.45], hold: [15, 29, 0.5], hold_boot: [18, 32, 0.9], big_end: [3, 23, 1], big_go: [5, 14, 0.6], big_go_3: [5, 15, 0.8], ready: [19, 38, 1] };
/** The iron hot inside after its shot, and when that was. */
const FIRES: Record<string, number> = { tap1: 10, tap1b: 10, tap2: 10, tap2b: 10, tap2l: 10, tap1bl: 10, tap2bl: 10, big_go: 3, big_go_3: 3 };
/** HIM IN A PICTURE OF A MOVE, with all a shot does to him: what hangs on him thrown, his eyes shut as it goes off, his laugh after it, belly and beard shaking, the gun hot inside. */
export function posed(m: CfMove, f: number): CfPosed {
  const p = poseCf(m, CF_REST, f), h = FIRES[m.name], ha = LAUGHS[m.name], o: CfPosed = { ...p };
  if (h !== undefined) { o.swing = sprung(m)[Math.min(m.n, Math.round(f))]; o.hot = along(f, [h - 0.6, 0], [h, 1], [h + 3, 0.8], [h + 14, 0]); o.shut = f >= h && f < h + 2; o.ember = f < h ? p.ember : along(f, [h, 0], [h + 12, 0], [Math.max(h + 13, m.n), CF_REST.em ?? 0.35]); }
  if (ha) {
    const [a, b, loud] = ha, k = loud * along(f, [a - 1.5, 0], [a + 1, 1], [b - 3, 1], [b, 0]), beat = Math.sin(((f - a) * 2 * Math.PI) / 5);
    o.roar = Math.max(h !== undefined ? along(f, [h - 2, 0], [h, 0.3], [h + 2, 0]) : 0, k * (0.8 + 0.2 * beat));
    if (k > 0 && m.name !== 'big_go' && m.name !== 'big_go_3') { const w = o.swing ?? [0, 0, 0]; o.swing = [w[0], w[1], w[2] + k * 2.4 * beat]; }
    if (k > 0.5) o.shut = true;
  }
  return o;
}
