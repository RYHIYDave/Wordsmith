// THE MAGE, FIRST AMONG ALL: HOW SHE MOVES when she strikes. Three casts in turn, no one like the one before, each from where the last one ended.
// How many, when the blow goes (picture 5, 30 a second), when the next may begin (14), how strong and how far stay as they are; the pictures are new.
//   Her own room: x the way she faces, y to her left, z up, picture dots. A pose names her bones (art/skeleton.ts); between two poses everything goes on one
//   smooth way (no key is a stop). What hangs on her follows by itself (art/first/mage_loose.ts).
import { about, add, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';
import { GUARD, MAGE_BUILD, MORE0, staffOf } from './mage_bones';
import type { MageKey, MageMove, More } from './mage_bones';

export const FR = 1 / 30;
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** A pose: her bones and what art/first/mage_bones.ts `More` says besides. `grip`: how far up the staff from her right hand her left holds it (not said: it is free). */
export type P = Partial<Bones & More> & { grip?: number };
export interface K { f: number; p: P }
const MORE = Object.keys(MORE0) as (keyof More)[];
const BONES = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'draw', 'out'] as const;
const OWN = ['hx', 'hy', 'hz', 'gx', 'gy', 'gz', 'dx', 'dy', 'dz', 'grip', 'held'] as const;
const FIELDS = [...BONES, ...MORE, ...OWN] as const;
export type N = Record<(typeof BONES)[number] | keyof More | (typeof OWN)[number], number>;

export interface Move {
  name: string; long: number; round?: boolean; hit?: number; next?: number; fps: number;
  /** What she was doing just before: her loose things come from there. */
  after?: () => { m: Move; f: number };
  /** How far the game has carried her (dots, the way she faces). */
  travel?: (t: number) => number;
  pose: (t: number) => N;
}

/** The tools the poses are written with, on a body `b` and the stand `rest` it comes from. */
export function tools(b: Build, rest: Bones & More) {
  const toes = (deg: number): number => (deg > 0 ? b.ball * Math.sin(deg * D) + b.ankle * (Math.cos(deg * D) - 1) : 0);
  const at = (f: number, ...p: P[]): K => {
    const o: P = Object.assign({}, ...p);
    for (const x of p) { if (x.grip !== undefined) o.grip = x.grip; else if (x.lhx !== undefined) o.grip = undefined; }
    return { f, p: o };
  };
  /** Her right hand, where it is on her own floor, and the way the staff's stone points: round to her left, and up. */
  const H = (x: number, y: number, z: number, az: number, el: number, slide = 0, re = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, slide, re });
  /** Her left hand free, loosely closed, or `open` so far; or on the staff. */
  const F = (x: number, y: number, z: number, open = 0, le = 0): P => ({ lhIn: 2, lhx: x, lhy: y, lhz: z, open, le });
  const G = (grip: number, le = 0): P => ({ grip, le, open: 0, light: 0 });
  /** Her feet: from where each stands at rest (ahead, to the left, up); the heel lifted over the ball; turned; the knee's way. */
  const L = (x: number, y: number, z = 0, heel = 0, turn = 6, knee = 5): P => ({ lfx: x, lfy: y, lfz: z + toes(heel), lfp: heel, lft: turn, lk: knee });
  const R = (x: number, y: number, z = 0, heel = 0, turn = -40, knee = -28): P => ({ rfx: x, rfy: y, rfz: z + toes(heel), rfp: heel, rft: turn, rk: knee });
  /** The keys laid on one smooth way (monotone cubics). Hands are told from their shoulders, the staff's way as a direction. */
  function flow(keys: K[], round: boolean): (t: number) => N {
    const Y0 = keys.map(({ p }) => {
      const q = { ...rest, hunch: 0, shrug: 0, ...p, ...(p.grip !== undefined ? { lhIn: 3, lhx: p.grip, lhy: 0, lhz: 0 } : {}) } as Bones & P, s = solve(b, q as Posed), h = sub(s.handR, s.shoulderR), g = sub(s.handL, s.shoulderL), d = heading(q.wAz, q.wEl);
      const o = {} as N;
      for (const f of BONES) o[f] = (q[f] as number) ?? 0;
      for (const f of MORE) o[f] = (p[f] as number) ?? rest[f];
      [o.hx, o.hy, o.hz] = h; [o.gx, o.gy, o.gz] = g; [o.dx, o.dy, o.dz] = d;
      o.held = p.grip !== undefined ? 1 : 0; o.grip = p.grip ?? NaN;
      return o;
    });
    Y0.forEach((o, i) => { if (Number.isNaN(o.grip)) { const near = [Y0[i - 1], Y0[i + 1]].find((n) => n && n.held); o.grip = near ? near.grip : 0; } });
    const T0 = keys.map((k) => k.f * FR), n0 = T0.length, long = T0[n0 - 1] - T0[0];
    const T = round ? [...T0.slice(0, -1).map((t) => t - long), ...T0, ...T0.slice(1).map((t) => t + long)] : T0, n = T.length;
    const Y = {} as Record<string, number[]>, M = {} as Record<string, number[]>;
    for (const f of FIELDS) {
      const y0 = Y0.map((o) => o[f]), y = round ? [...y0.slice(0, -1), ...y0, ...y0.slice(1)] : y0;
      const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / (T[i + 1] - T[i])), m = y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
      for (let i = 0; i < n - 1; i++) {
        if (Math.abs(d[i]) < 1e-9) { m[i] = m[i + 1] = 0; continue; }
        const r = Math.hypot(m[i] / d[i], m[i + 1] / d[i]);
        if (r > 3) { m[i] *= 3 / r; m[i + 1] *= 3 / r; }
      }
      Y[f] = y; M[f] = m;
    }
    return (t0) => {
      const t = clamp(t0, T0[0], T0[n0 - 1]), o = {} as N;
      let i = 0;
      while (i < n - 2 && t > T[i + 1]) i++;
      const h = T[i + 1] - T[i], u = clamp((t - T[i]) / h);
      for (const f of FIELDS) o[f] = (2 * u ** 3 - 3 * u * u + 1) * Y[f][i] + (u ** 3 - 2 * u * u + u) * h * M[f][i] + (3 * u * u - 2 * u ** 3) * Y[f][i + 1] + (u ** 3 - u * u) * h * M[f][i + 1];
      // (a foot that stands elsewhere at the next key steps there: it is lifted on the way)
      for (const [x, y, z, p] of [['lfx', 'lfy', 'lfz', 'lfp'], ['rfx', 'rfy', 'rfz', 'rfp']] as const) {
        const far = Math.hypot(Y[x][i + 1] - Y[x][i], Y[y][i + 1] - Y[y][i]), low = Math.max(Y[z][i] - toes(Y[p][i]), Y[z][i + 1] - toes(Y[p][i + 1]));
        if (far > 1.5 && low < 3) o[z] = Math.max(o[z], toes(o[p]) + Math.min(6, 1.6 + far * 0.2) * Math.min(1, 14 * Math.sin(Math.PI * u)));
      }
      return o;
    };
  }
  const move = (name: string, keys: K[], o: Partial<Move> = {}): Move => ({ name, long: (keys[keys.length - 1].f - keys[0].f) * FR, fps: 30, pose: flow(keys, !!o.round), ...o });
  /** Her bones at a moment. */
  function bonesOf(m: Move, t: number): { q: Posed; s: Skeleton; n: N } {
    const n = m.pose(t), d = norm([n.dx, n.dy, n.dz]);
    const q = { ...rest } as Posed & Record<string, number>;
    for (const f of BONES) q[f] = n[f];
    Object.assign(q, { rhIn: 1, rhx: n.hx, rhy: n.hy, rhz: n.hz, lhIn: 1, lhx: n.gx, lhy: n.gy, lhz: n.gz, wAz: Math.atan2(d[1], d[0]) / D, wEl: Math.asin(clamp(d[2], -1, 1)) / D, wRoll: 0, prop: 0, pt: 0 });
    let s = solve(b, q);
    if (n.held > 0.001) {
      const g = lerp3(s.handL, add(s.handR, mul(s.point, n.grip)), clamp(n.held));
      Object.assign(q, { lhIn: 2, lhx: g[0], lhy: g[1], lhz: g[2] });
      s = solve(b, q);
    }
    return { q, s, n };
  }
  /** The whole pose of a move at a picture of it, as a key to begin another with (`turn`: the same pose, once round less or more). */
  function poseAt(m: Move, f: number, turn = 0): P {
    const { q, s, n } = bonesOf(m, f * FR), o: P = {};
    for (const k of BONES) (o as Record<string, number>)[k] = n[k];
    for (const k of MORE) (o as Record<string, number>)[k] = n[k];
    for (const k of ['yaw', 'lft', 'rft', 'lk', 'rk'] as const) o[k] = n[k] + turn;
    Object.assign(o, { rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], wAz: q.wAz, wEl: q.wEl });
    if (n.held > 0.5) o.grip = n.grip; else Object.assign(o, { lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] });
    return o;
  }
  /** Her bones and her staff at a moment of a move. */
  function mageAt(m: Move, t0: number): { q: Posed; s: Skeleton; n: N; staff: ReturnType<typeof staffOf> } {
    const t = m.round ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), { q, s, n } = bonesOf(m, t);
    return { q, s, n, staff: staffOf(s, n.slide) };
  }
  return { at, H, F, G, L, R, toes, move, bonesOf, poseAt, mageAt };
}
// ---------------------------------------------------------------------------------------------
// WHAT SHE DOES (docs/audit/2026-12-30/queue/hero_attacks.md, his picks): WILD POWER: the magic is almost too strong for her and she loves it; hair, hat and robe are thrown about by every cast.
//   WAVE (tap)      tap1 the staff in both hands swept to her left, tap2 back to her right, tap3 once right round with it: the wave peels off the staff's tip
//   NOVA (hold)     `nova`: she whirls the staff over and slams its butt into the ground; it pulses out
//   ORB (hold)      `orb`: cracked over her shoulder like a whip, the orb torn loose from the crystal
//   BALL, SPEAR     what two talents put in the Wave's place: a comet swung up off the floor; a lance thrust out with all of her behind it
//   BEAM (swipe and hold)  `big_in` `big_on` `big_walk` `big_end`: both hands on it like a hose that wants to get away; it blows her hair and the hem of her robe back
const T = tools(MAGE_BUILD, GUARD), { at, H, F, G, L, R, move, poseAt } = T;
export const mageAt = T.mageAt;
/** The Wave's blow, and the picture the next may begin at. */
export const HIT = 5, NEXT = 14;
const g0 = solve(MAGE_BUILD, GUARD as Posed);
/** Her guard, its hands told as mine are (from her own floor); `turn`: the same, once round more. */
const guard = (turn = 0): P => ({ ...GUARD, yaw: GUARD.yaw + turn, rhIn: 2, rhx: g0.handR[0], rhy: g0.handR[1], rhz: g0.handR[2], lhIn: 2, lhx: g0.handL[0], lhy: g0.handL[1], lhz: g0.handL[2] });
const HOME = guard();
/** A blast of the cast in her face, `k` strong: two pictures of it lay hair and robe flat behind her. */
const BLAST = (k: number): P => ({ windX: -2400 * k, windY: 0, windZ: 420 * k, rise: 0.5 });
/** The air her staff drags round after it: to her left (1) or right (-1). */
const ROUND = (k: number, way: number): P => ({ windX: -1300 * k, windY: 1500 * k * way, windZ: 300 * k, rise: 0.4 });
const CALM: P = { windX: -160, windY: 6, windZ: 10, rise: 0 };
/** What goes up from the floor round her as her power gathers. */
const UP = (k: number): P => ({ windX: -120, windY: 0, windZ: 1100 * k, rise: 1.4 * k });
const free: P = { light: 0, open: 0 };

// ONE, TO HER LEFT: her front foot comes off the floor, hips and shoulders wind away to her right, both hands drag the staff back behind her; she stamps down ahead and the crystal comes round
// through everything before her and drags her shoulders after it, round behind her left side.
const TOP1: P = { ...L(-25, -2, 0, 0, 56, 30), ...R(8, -2, 11, 22, -14, -10), px: -12, py: 0, pz: -9, yaw: -62, twist: -38, pitch: -6, bend: -8, side: 6, faceUp: 4, power: 2.2, ...free, ...UP(0.6), eyes: 0.7 };
const ON1: P = { ...L(-18, 0, 0, 50, 40, 22), ...R(32, -3, 0, 0, -2, -4), px: 13, py: 0, pz: -14, yaw: 14, twist: 14, pitch: 13, bend: 10, side: 0, faceUp: 6, power: 3, ...free, eyes: 1, mouth: 0.7 };
/** (`on`: her left hand lies on the staff from the start: when it follows hard on another cast. `_next`: the pictures of it the game takes then, till the two are one: godot/scripts/first/mage.gd) */
const TAP1 = (on: boolean): K[] => [
  at(0, HOME),
  at(1.6, TOP1, { ...R(13, -3, 6, 13, -9, -8), px: -9, yaw: -42, twist: -36, pitch: -1, bend: -3, power: 1.5 }, H(-5, -22, 50, -86, 8, 6), ...(on ? [G(-11)] : [F(9, 6, 42, 0.2), { light: 0.3 }])),
  at(2.4, TOP1, { px: -11, yaw: -56, twist: -38 }, H(-20, -20, 54, -138, 6, 10), on ? G(-14) : F(1, -2, 47)),
  at(4, TOP1, { px: -13 }, H(-31, -12, 57, -186, 2, 14), G(-15)),
  at(4.5, ON1, { ...R(27, -3, 4, -4, -4, -5), px: 1, pz: -11, yaw: -26, twist: -18, pitch: 4, bend: 0 }, H(6, -24, 55, -92, 0, 14), G(-15)),
  at(5, ON1, BLAST(0.7), H(45, -1, 52, 2, -5, 14), G(-15)),
  at(6, ON1, ROUND(0.8, 1), { px: 14, yaw: 26, twist: 22 }, H(41, 9, 52, 30, 0, 14), G(-15)),
  at(7.5, ON1, ROUND(0.5, 1), { px: 13.5, yaw: 40, twist: 32, pitch: 10, power: 2.2 }, H(27, 20, 53, 76, 6, 14), G(-15)),
  at(10, ON1, CALM, { ...L(-19, 0, 0, 40, 44, 26), px: 9, pz: -12, yaw: 54, twist: 40, pitch: 4, bend: 0, power: 1.6, mouth: 0.3 }, H(8, 26, 57, 118, 18, 14), G(-15)),
  at(14, ON1, CALM, { ...L(-20, 0, 0, 30, 48, 28), px: 4, pz: -11, yaw: 56, twist: 42, pitch: -1, bend: -5, power: 1.5, mouth: 0, eyes: 0.4 }, H(-2, 23, 62, 128, 40, 13), G(-14)),
  // (it hums in her hands: she sinks and draws it back a little, ready to go the other way)
  at(21, ON1, CALM, { ...L(-21, 0, 0, 22, 50, 29), px: 2, pz: -12.5, yaw: 58, twist: 42, pitch: -1, bend: -3, power: 1.8, mouth: 0, eyes: 0.5 }, H(-4, 22, 61, 131, 42, 13), G(-14)),
  at(27, ON1, CALM, { ...L(-22, 0, 0, 16, 51, 29), px: 0, pz: -12, yaw: 59, twist: 42, pitch: -1, bend: -4, power: 2, mouth: 0, eyes: 0.6 }, H(-5, 21, 63, 131, 46, 13), G(-14)),
];
export const tap1 = move('tap1', TAP1(false), { hit: HIT, next: NEXT }), tap1_next = move('tap1_next', TAP1(true), { hit: HIT, next: NEXT });

// TWO, TO HER RIGHT: she sinks back onto her left leg, the crystal low behind her; up off that leg, and it rips round the other way and rises, out high behind her right shoulder.
const END1 = poseAt(tap1, 27);
const TOP2: P = { ...L(-25, -1, 0, 0, 52, 30), ...R(15, -2, 8, 16, -2, -4), px: -11, py: 1, pz: -15, yaw: 62, twist: 42, pitch: -2, bend: 6, side: -8, faceUp: 4, power: 2.3, ...free, ...UP(0.6), eyes: 0.7 };
const ON2: P = { ...L(-14, 1, 0, 54, 30, 18), ...R(32, -3, 0, 0, -8, -8), px: 13, py: 0, pz: -9, yaw: -10, twist: -4, pitch: 2, bend: -7, side: 4, faceUp: 6, power: 3, ...free, eyes: 1, mouth: 0.8 };
export const tap2 = move('tap2', [
  at(0, END1),
  at(1.4, TOP2, { ...R(24, -3, 5, 8, -2, -4), px: -4, pz: -10, yaw: 60, bend: -4 }, H(-6, 17, 72, 128, 64, 13), G(-14)),
  at(3, TOP2, H(-28, 14, 46, 182, -12, 14), G(-15)),
  at(4, TOP2, { px: -12 }, H(-31, 12, 44, 187, -16, 14), G(-15)),
  at(4.5, ON2, { px: 2, pz: -12, yaw: 24, twist: 18, pitch: 2 }, H(8, 24, 48, 92, -8, 14), G(-15)),
  at(5, ON2, BLAST(0.7), H(42, 1, 66, -2, 20, 14), G(-15)),
  at(6, ON2, ROUND(0.8, -1), { px: 14, yaw: -20, twist: -12 }, H(40, -8, 64, -17, 15, 14), G(-15)),
  at(7.5, ON2, ROUND(0.5, -1), { px: 13, yaw: -36, twist: -24, pitch: 0, bend: -9, power: 2.2 }, H(32, -20, 61, -46, 5, 14), G(-14)),
  at(10, ON2, CALM, { ...L(-15, 1, 0, 46, 34, 20), px: 10, pz: -10, yaw: -50, twist: -34, pitch: -2, bend: -10, power: 1.7, mouth: 0.4 }, H(16, -28, 66, -93, 18, 13), G(-13)),
  at(14, ON2, CALM, { ...L(-16, 1, 0, 40, 40, 26), ...R(31, -3, 0, 0, -12, -12), px: 8, pz: -12, yaw: -58, twist: -38, pitch: -2, bend: -8, power: 1.6, mouth: 0, eyes: 0.5 }, H(-3, -26, 66, -152, 26, 12), G(-12)),
  at(21, ON2, CALM, { ...L(-17, 1, 0, 32, 42, 27), ...R(31, -3, 0, 0, -13, -12), px: 6, pz: -13.5, yaw: -60, twist: -38, pitch: -1, bend: -6, power: 1.9, mouth: 0, eyes: 0.5 }, H(-5, -25, 65, -155, 29, 12), G(-12)),
  at(27, ON2, CALM, { ...L(-17, 1, 0, 26, 43, 28), ...R(31, -3, 0, 0, -14, -13), px: 5, pz: -12.5, yaw: -62, twist: -38, pitch: -1, bend: -7, power: 2.1, mouth: 0, eyes: 0.6 }, H(-4, -24, 66, -158, 34, 12), G(-12)),
], { hit: HIT, next: NEXT, after: () => ({ m: tap1, f: 27 }) });

// THREE, ONCE RIGHT ROUND: the staff has her and she goes after it, right round on the ball of her front foot, the staff hugged to her; she comes out of the turn with the other foot ahead and both
// arms flung out to their ends. Hair and tails stand out round her like a wheel; it carries her on till she nearly goes over.
const END2 = poseAt(tap2, 27);
const ON3: P = { ...R(-17, -3, 0, 58, -30, -18), ...L(37, 3, 0, 0, 6, 6), px: 19, py: 0, pz: -19, yaw: -366, twist: -8, pitch: 17, bend: 8, side: -2, faceUp: 6, power: 3, ...free, eyes: 1, mouth: 1 };
export const tap3 = move('tap3', [
  at(0, END2),
  at(1, { ...END2, ...R(28, 5, 0, 24, -50, -60), ...L(-2, -8, 9, 30, -60, -60), px: 10, py: -2, pz: -5, yaw: -122, twist: -30, pitch: 3, bend: 2, side: 0, power: 1.8, ...UP(0.4) }, H(4, -15, 62, -186, 52, 11), G(-12)),
  at(2, { ...END2, ...R(26, 4, 0, 34, -130, -130), ...L(16, -14, 11, 20, -150, -150), px: 13, py: -1, pz: -3, yaw: -204, twist: -24, pitch: -2, bend: 0, side: 0, power: 2.2, ...UP(0.4) }, H(3, -4, 68, -220, 76, 12), G(-12)),
  at(3, { ...END2, ...R(8, -1, 1, 36, -210, -200), ...L(22, 6, 10, 14, -240, -250), px: -5, py: 1, pz: -6, yaw: -262, twist: 10, pitch: -8, bend: -4, side: 6, power: 2.6, ...UP(0.5), eyes: 0.8 }, H(-23, 12, 54, -196, 4, 15), G(-15)),
  at(4, { ...END2, ...R(-8, -3, 1, 34, -280, -270), ...L(17, 5, 10, 14, -292, -292), px: -14, py: 1, pz: -9, yaw: -284, twist: 30, pitch: -11, bend: -10, side: 8, power: 2.9, ...UP(0.5), eyes: 1 }, H(-35, 11, 53, -184, -6, 15), G(-15)),
  at(4.5, ON3, { ...L(31, 4, 4, -4, -330, -330), ...R(-14, -3, 1, 46, -330, -320), px: 6, pz: -11, yaw: -326, twist: 12, pitch: 2, bend: 0 }, H(10, 26, 52, -268, 0, 16), G(-15)),
  at(5, ON3, { ...L(37, 3, 0, 0, -354, -354), ...R(-16, -3, 0, 54, -390, -378) }, BLAST(1.1), H(56, 1, 54, -361, 3, 18), G(-16)),
  at(6, ON3, { ...L(37, 3, 0, 0, -354, -354), ...R(-15, -3, 0, 58, -390, -378), px: 21, pz: -20, yaw: -374, twist: -14, pitch: 19 }, ROUND(1.3, -1), H(54, -8, 54, -374, 4, 18), G(-16)),
  at(7.5, ON3, { ...L(37, 3, 0, 0, -354, -354), ...R(-13, -3, 4, 50, -394, -380), px: 20, pz: -18, yaw: -386, twist: -24, pitch: 14, bend: 4, power: 2.7 }, ROUND(1, -1), H(46, -19, 56, -393, 8, 17), G(-15)),
  at(10, ON3, { ...L(37, 3, 0, 0, -356, -356), ...R(-14, -4, 0, 36, -398, -384), px: 15, pz: -15, yaw: -400, twist: -34, pitch: 4, bend: -4, power: 2.2, mouth: 0.9 }, CALM, H(29, -30, 61, -433, 15, 15), G(-13)),
  at(14, ON3, { ...L(33, 2, 0, 0, -354, -352), ...R(-15, -4, 0, 26, -400, -388), px: 9, pz: -13, yaw: -414, twist: -36, pitch: -2, bend: -9, power: 1.8, mouth: 0.6, eyes: 0.6 }, CALM, H(6, -31, 62, -494, 22, 13), G(-12)),
  // (her feet come back under her, the right one ahead again; the staff stays where it is, behind her: the first sweep follows from there)
  at(20, guard(-360), { ...L(4, 2, 3, 14, -336, -342), ...R(0, -3, 3, 14, -376, -374), px: -3, pz: -8, yaw: -412, twist: -37, pitch: -2, bend: -6, power: 1.9, ...free, eyes: 0.5 }, H(-8, -24, 58, -494, 16, 12), G(-13)),
  at(27, guard(-360), { ...L(-22, -1, 0, 0, -306, -330), ...R(13, -3, 5, 12, -370, -369), px: -10, pz: -9, yaw: -414, twist: -37, pitch: -3, bend: -6, power: 2.1, ...free, eyes: 0.6 }, H(-16, -21, 54, -492, 8, 10), G(-14)),
], { hit: HIT, next: NEXT, after: () => ({ m: tap2, f: 27 }) });
/** SHE LETS IT BE: from the end of each cast back to where she stands (nineteen pictures; the game shows them when no other cast follows: godot/scripts/first/mage.gd). Both hands bring the staff round before
 *  her and down; there her left hand lets go and comes along one calm curve to where she carries the light, which kindles. */
const DONE = (name: string, m: Move, turn: number, a: P, f = 27): Move => move(name, [
  at(0, poseAt(m, f, turn)), at(3.5, HOME, a), at(8.5, HOME, { ...H(7, -14, 37, -8, 0, 2), px: -3.6, pz: -9.4 }, F(17, name === 'tap1_home' || name === 'spear_home' ? 13 : 5, 41, 0.15), { light: 0 }), at(14, HOME, { light: 0.25 }), at(18, HOME)], { after: () => ({ m, f }) });
export const tap1_home = DONE('tap1_home', tap1, 0, { ...R(26, -3, 2, 4, -4, -6), px: 1, pz: -10.5, yaw: 30, twist: 16, bend: 0, ...H(12, 15, 50, 72, 18, 8), ...G(-13) });
export const tap2_home = DONE('tap2_home', tap2, 0, { px: 0, pz: -10, yaw: -34, twist: -40, ...H(8, -20, 48, -66, 20, 7), ...G(-10) });
export const tap3_home = DONE('tap3_home', tap3, 360, { px: -5, pz: -10, yaw: -32, twist: -40, ...H(5, -20, 46, -72, 12, 6), ...G(-10) });
export const TAPS: Move[] = [tap1, tap2, tap3];

// NOVA: the staff goes up in both hands as high as she reaches, hair, hat and robe rising with what gathers in it; it tips over forward, the butt comes up behind her, over her head, and down into the
// floor with all her weight on it. What comes out of the ground throws her hair and hem up and outward and her head back: she laughs. She leans on it while it pulses, then heaves it free.
export const NOVA_HIT = 8;
/** The staff's crystal at so many degrees up from straight ahead, going on over her head. */
const V = (x: number, y: number, z: number, deg: number, slide = 0): P => { const e = ((((deg + 180) % 360) + 360) % 360) - 180; return Math.abs(e) <= 90 ? H(x, y, z, 0, e, slide) : H(x, y, z, 180, e > 0 ? 180 - e : -180 - e, slide); };
const RAISED: P = { ...L(4, 5, 0, 20, 24, 20), ...R(-10, -5, 0, 16, -36, -28), px: -3, py: 1, pz: 1, yaw: -14, twist: -8, pitch: -8, bend: -14, side: 0, faceTurn: 10, faceUp: 14, power: 1.9, ...free, ...UP(1.3), eyes: 0.8, mouth: 0.3 };
/** Down on it: she has stepped out wide, knees bent, all of her over the staff that stands in the floor beside her, clear of her face from before. */
const SLAM: P = { ...L(9, 9, 0, 0, 20, 30), ...R(-16, -6, 0, 34, -50, -40), px: 1, py: -2, pz: -21, yaw: -46, twist: -24, pitch: 24, bend: 16, side: 4, faceTurn: 22, faceUp: 6, power: 2.2, ...free, eyes: 1, mouth: 0.6 };
/** What bursts out of the ground beside her: up, and away from it. */
const OUT = (k: number): P => ({ windX: -1100 * k, windY: 200 * k, windZ: 1500 * k, rise: 1.8 * Math.min(1, k) });
const SX = 13, SY = -25;
export const nova = move('nova', [
  at(0, HOME),
  at(1.8, RAISED, { ...L(-5, 3.5, 4, 14, 32, 26), ...R(4, -4, 2, 10, -24, -18), px: -5, pz: -5, yaw: -24, twist: -32, pitch: 0, bend: -4, power: 1.6, ...UP(0.6) }, V(6, -15, 56, 74, -4), G(-9)),
  at(3.2, RAISED, { yaw: -26, twist: -26 }, V(0, -12, 74, 60, -8), G(-8)),
  at(4.6, RAISED, { ...L(6, 6, 2, 16, 24, 20), px: -7, pitch: -8, bend: -14, yaw: -36, twist: -32, power: 1.9 }, V(-7, -14, 76, -8, -10), G(-7)),
  at(6, RAISED, { ...L(7, 7, 5, 10, 22, 22), px: -8, pz: 0, pitch: -9, bend: -14, yaw: -42, twist: -36, power: 1.9 }, V(-9, -15, 76, -24, -11), G(-6.5)),
  at(6.5, RAISED, { ...L(8, 8, 5, 0, 22, 24), px: -5, pz: -3, pitch: 0, bend: -4, yaw: -48, twist: -38, power: 1.9 }, V(0, -19, 71, -80, -11), G(-6)),
  at(7, SLAM, { ...L(9, 9, 2, -4, 20, 28), px: -3, pz: -7, pitch: 7, bend: 0, yaw: -50, twist: -35 }, V(6, -22, 67, -138, -10), G(-6)),
  at(8, SLAM, OUT(0.8), V(SX, SY, 43, -271, -6), G(-8)),
  at(9, SLAM, OUT(1.3), { pz: -23, bend: 18, mouth: 0.8 }, V(SX, SY, 43, -271, -6), G(-8)),
  at(9.4, SLAM, OUT(1.2), { pz: -22, pitch: 14, bend: 6, faceUp: 12, power: 2.2, mouth: 1, yaw: -42 }, V(SX, SY, 43, -271, -6), G(-8)),
  // (one arm thrown open, the light leaping in it: she laughs at what she has done; and it comes down with the hand to where she carries it, while her right heaves the staff free)
  at(14.3, SLAM, OUT(1), { ...R(-16, -6, 0, 28, -50, -40), py: -2, pz: -18, yaw: -25, twist: -14, pitch: 6, bend: -2, side: 0, faceTurn: 10, faceUp: 12, power: 2.1, mouth: 1 }, V(SX, SY, 43, -270, -6), { ...F(20, 6, 43, 0.25, -10), light: 0.5, palmAz: 60, palmEl: 84 }),
  at(17.4, SLAM, OUT(0.8), { ...R(-16, -6, 0, 24, -50, -40), py: -2, pz: -15, yaw: -8, twist: -6, pitch: -2, bend: -10, side: -4, faceTurn: 4, faceUp: 12, power: 2.1, mouth: 1 }, V(SX, SY, 43, -270, -6), { ...F(7, 29, 61, 0.5, -10), light: 1.4, palmAz: 60, palmEl: 84 }),
  at(18.8, SLAM, OUT(0.6), { ...R(-16, -6, 0, 22, -50, -40), py: -2, pz: -15, yaw: -8, twist: -6, pitch: -2, bend: -10, side: -4, faceTurn: 4, faceUp: 12, power: 2.1, mouth: 1 }, V(SX, SY, 43, -270, -6), { ...F(7, 29, 61, 0.5, -10), light: 1.2, palmAz: 60, palmEl: 84 }),
  at(21, SLAM, OUT(0.3), { ...L(6, 8, 0, 0, 22, 29), ...R(-14, -5, 0, 18, -46, -36), py: -2, pz: -13.5, yaw: -22, twist: -17, pitch: 0, bend: -4, side: -2, faceTurn: 7, faceUp: 10, power: 1.8, mouth: 0.9 }, V(SX, SY + 2, 44, -271, -5), { ...F(12, 26, 54, 0.5, -4), light: 1.1, palmAz: 10, palmEl: 84 }),
  at(24, SLAM, { ...L(0, 6, 1, 4, 28, 27), ...R(-6, -4.5, 1, 14, -34, -28), px: 0, py: -1, pz: -11, yaw: -30, twist: -30, pitch: 4, bend: 2, side: 0, faceTurn: 4, faceUp: 6, power: 1.5, mouth: 0.5, eyes: 0.4, ...free }, V(13, -23, 42, -292, -3), { ...F(16, 19, 44, 0.5, 4), light: 1, palmAz: -50, palmEl: 84 }),
  at(26.3, HOME, { ...L(-9, 4, 3, 6, 40, 28), ...R(9, -3, 2, 6, -14, -12), px: -3, pz: -9, yaw: -12, twist: -38 }, V(11, -14, 38, -330), F(16, 16, 38.5, 0.5, 8)),
  at(30, HOME),
], { hit: NOVA_HIT, next: 20 });

// ORB: it is there between her fingers and grows too big for them; the staff goes up over her shoulder and hangs down her back, her front knee comes up; then she strides out and cracks it over like a
// whip, and the orb tears loose from the crystal and flies to where she wants it. The staff runs on down past her left hip and takes her shoulders round with it.
export const ORB_HIT = 8;
const TOPO: P = { ...L(4, -2, 11, 20, 2, 4), ...R(-22, 2, 0, 0, -64, -46), px: -21, py: -1, pz: -9, yaw: -72, twist: -30, pitch: -16, bend: -20, side: -4, faceUp: 8, power: 2.6, light: 3.9, open: 0.42, palmAz: -62, palmEl: 18, ...UP(0.9), eyes: 0.9, mouth: 0.3 };
const ONO: P = { ...L(43, -5, 0, 0, 4, 6), ...R(-8, 2, 0, 58, -28, -18), px: 26.5, py: 0, pz: -20, yaw: 14, twist: 14, pitch: 26, bend: 18, side: 0, faceUp: 8, power: 3, light: 0, eyes: 1, mouth: 0.9 };
export const orb = move('orb', [
  at(0, HOME),
  at(2, TOPO, { ...L(12, -4, 3, 14, 2, 6), ...R(-16, 2, 0, 0, -58, -42), px: -8, yaw: -56, twist: -20, pitch: 0, bend: -4, power: 1.6, light: 1.5, open: 0.3 }, H(-11, -21, 48, -150, 66, 4), F(15, 7, 41, 0.3)),
  at(4, TOPO, { px: -14, yaw: -68, twist: -28, bend: -14 }, H(-16, -14, 66, 176, 36, 10), F(9, 3, 46, 0.42)),
  at(6, TOPO, H(-31, -12, 60, 176, -10, 14), F(2, 2, 47, 0.42)),
  at(7, TOPO, { px: -23.5, light: 4.4 }, H(-32, -12, 59, 176, -14, 14), F(1, 2, 47, 0.42)),
  at(7.5, ONO, { ...L(28, -4, 6, -4, 4, 6), px: 4, pz: -10, yaw: -40, twist: -14, pitch: 4, bend: -6, power: 2.8, light: 4.4, open: 0.42, palmAz: -40, palmEl: 10 }, H(8, -13, 76, 174, 62, 14), F(24, 7, 48, 0.42)),
  at(8, ONO, BLAST(1), { open: 0.3, palmAz: -10, palmEl: 30 }, H(57, -3, 49, 2, -4, 14), F(47, 13, 39, 0.3)),
  at(9, ONO, BLAST(0.9), { px: 27.5, pz: -21, yaw: 20, twist: 18, open: 0.1 }, H(52, 1, 42, 8, -6, 15), F(42, 13, 35, 0.1)),
  at(11, ONO, BLAST(0.5), { px: 25.5, pz: -20, yaw: 26, twist: 22, bend: 18, pitch: 21, power: 2.4 }, H(46, 8, 37, 26, -6, 14), G(-14)),
  at(14, ONO, CALM, { px: 18, pz: -17, yaw: 36, twist: 30, bend: 10, pitch: 13, power: 1.7, mouth: 0.6 }, H(31, 18, 40, 68, -2, 13), G(-14)),
  at(18, ONO, CALM, { ...L(38, -5, 0, 0, 4, 6), px: 14, pz: -15, yaw: 34, twist: 28, bend: 6, pitch: 8, power: 1.4, mouth: 0.2, eyes: 0.4 }, H(20, 20, 45, 96, 8, 11), G(-13)),
  at(22, HOME, { ...L(26, -5, 0, 0, 3, 6), ...R(-14, 2, 0, 20, -44, -30), px: 7, pz: -11, yaw: 14, twist: 14, bend: 8 }, H(20, 12, 42, 66, 8, 6), { ...F(19, 11, 42, 0.12), light: 0 }),
  at(26, HOME, { ...L(0, 0, 2, 10, 24, 18), ...R(6, -2, 2, 8, -20, -16), px: 0, pz: -7, yaw: -34, twist: -10 }, H(12, -10, 33, 14, 0), { ...F(18, 14, 39, 0.35), light: 0.1 }),
  at(30, HOME),
], { hit: ORB_HIT, next: 20 });
/** Hard on another cast: her left hand comes off the staff (`from`, ahead of her shoulder, across to her left, up: before her chest after a sweep; as she runs: RUN_HOLD) and is out before her with the light growing in it at the seventh picture. */
export const orbNext = (from: readonly [number, number, number]): Move => ({ ...orb, name: 'orb_next', pose: (t) => {
  const n = { ...orb.pose(t) }, { s } = T.bonesOf(orb, t), f = t * 30, u = clamp((f - 2) / 5), up = norm(sub(s.neck, s.ribs)), w = sub(s.shoulderL, s.shoulderR), ac = norm(sub(w, mul(up, w[0] * up[0] + w[1] * up[1] + w[2] * up[2])));
  const fo: V3 = [ac[1] * up[2] - ac[2] * up[1], ac[2] * up[0] - ac[0] * up[2], ac[0] * up[1] - ac[1] * up[0]], g = add(add(mul(fo, from[0]), mul(ac, from[1])), mul(up, from[2]));
  n.gx = g[0] + (n.gx - g[0]) * u; n.gy = g[1] + (n.gy - g[1]) * u; n.gz = g[2] + (n.gz - g[2]) * u; n.held = 0;
  n.light *= clamp((f - 4) / 3); n.open *= clamp((f - 2) / 3);
  return n;
} });
export const orb_next = orbNext([13, -6, 5]);

// BALL (a talent's, in the Wave's place): both hands, from low behind her right heel, up past her front foot and on over her left shoulder: a ball of it scooped up off the floor and hit.
const TOPB: P = { ...TOP1, pz: -14, pitch: 4, bend: 8, side: 10, yaw: -58, twist: -40 };
const ONB: P = { ...ON1, px: 9, pz: -10, pitch: -2, bend: -8, yaw: 18, twist: 16, faceUp: 12 };
const BALL_UP = (on: boolean): K[] => [
  at(0, HOME),
  at(1.4, TOPB, { ...R(14, -3, 4, 12, -8, -8), px: -8, pz: -11, yaw: -36, power: 1.5 }, H(-4, -23, 42, -74, 4, 6), ...(on ? [G(-11)] : [F(9, 4, 40, 0.15), { light: 0.2 }])),
  at(2.8, TOPB, { px: -12 }, H(-22, -21, 42, -146, -8, 12), G(-14)),
], BALL_ON = poseAt(move('ball', BALL_UP(true)), 2);
const BALL = (on: boolean): K[] => [
  ...BALL_UP(on),
  at(4, TOPB, { px: -13 }, H(-29, -15, 42, -180, -20, 14), G(-15)),
  at(4.5, ONB, { ...R(27, -3, 4, -4, -4, -5), px: 1, pz: -14, yaw: -24, twist: -18, pitch: 8, bend: 8 }, H(6, -22, 42, -88, -24, 12), G(-15)),
  at(5, ONB, BLAST(0.9), H(41, -2, 62, 2, 22, 14), G(-15)),
  at(6, ONB, BLAST(0.7), { px: 11, pz: -8, pitch: -6, bend: -12, yaw: 28, twist: 24 }, H(29, 12, 70, 44, 42, 14), G(-14)),
  at(7.5, ONB, BLAST(0.3), { px: 8, pz: -7, pitch: -8, bend: -14, yaw: 38, twist: 30, power: 2.2 }, H(11, 21, 63, 112, 34, 13), G(-13)),
  at(10, ONB, CALM, { px: 5, pz: -8, pitch: -5, bend: -9, yaw: 46, twist: 32, power: 1.6, mouth: 0.4, ...R(28, -3, 0, 0, -4, -4) }, H(0, 23, 57, 130, 30, 12), G(-13)),
  at(14, ONB, CALM, { ...L(-20, 0, 0, 28, 46, 27), ...R(26, -3, 0, 0, -4, -5), px: 2, pz: -9, pitch: -3, bend: -6, yaw: 42, twist: 28, power: 1.4, mouth: 0, eyes: 0.4 }, H(1, 22, 55, 124, 32, 10), G(-13)),
  // (up before her and over to her right: the next begins there)
  at(20, HOME, { ...L(-18, 2, 0, 10, 46, 29), ...R(24, -3, 0, 0, -6, -7), px: 0, pz: -9, yaw: 4, twist: -6, pitch: 0, bend: 0, power: 1.5 }, H(11, -12, 49, -10, 74, 7), G(-11)),
  at(27, BALL_ON, { power: 1.8 }),
];
export const ball = move('ball', BALL(false), { hit: HIT, next: NEXT }), ball_next = move('ball_next', BALL(true), { hit: HIT, next: NEXT });

// SPEAR (a talent's, in the Wave's place): the staff drawn back behind her as far as she reaches, all her weight on the back leg, the other knee up, both hands on it; then the longest
// step she has: heel, hip, shoulder, arms, staff in one line, everything on her blown back. It bucks up in her hands; she hangs on to it.
const SPEAR_HIT = 6;
const TOPS: P = { ...L(-19, 4, 0, 0, 62, 46), ...R(11, -2, 13, 26, -6, -4), px: -16.5, py: 1, pz: -10, yaw: -64, twist: -36, pitch: -10, bend: -8, side: 4, faceUp: 4, power: 2.8, ...free, ...UP(1.2), eyes: 1, mouth: 0.2 };
const ONS: P = { ...L(-16.5, 5, 0, 54, 28, 14), ...R(33, -4, 0, 0, -6, -6), px: 12, py: 0, pz: -17.5, yaw: 46, twist: 24, pitch: 13, bend: 4, side: 0, faceUp: 6, power: 3, ...free, eyes: 1, mouth: 1 };
const SPEAR_UP = (on: boolean): K[] => [
  at(0, HOME),
  at(1.8, TOPS, { ...L(-15, 4, 0, 8, 54, 40), ...R(15, -3, 6, 14, -6, -4), px: -8, pz: -7, yaw: -38, twist: -36, pitch: -3, bend: -4, power: 2, ...UP(0.8) }, H(-2, -20, 53, -62, 20, 8), ...(on ? [G(-11)] : [F(9, 5, 43, 0.15), { light: 0.2 }])),
  at(3.2, TOPS, { px: -14 }, H(-17, -18, 56, -130, 10, 12), G(-14)),
], SPEAR_ON = poseAt(move('spear', SPEAR_UP(true)), 2);
const SPEAR = (on: boolean): K[] => [
  ...SPEAR_UP(on),
  at(5, TOPS, { px: -18.5 }, H(-32, -11, 55, -179, -4, 14), G(-15)),
  at(5.5, ONS, { ...L(-18, 5, 0, 22, 46, 30), ...R(27, -3, 7, -6, -6, -5), px: 0, pz: -12, yaw: -14, twist: -10, pitch: 2, bend: 0 }, H(8, -14, 70, 176, 70, 14), G(-14)),
  at(6, ONS, BLAST(1.25), H(47, -3, 56, 0, 2, 14), G(-15)),
  at(7, ONS, BLAST(1.35), { ...L(-14.5, 5, 0, 60, 26, 12), px: 14.5, pz: -18.5, pitch: 17 }, H(50, -3, 55, 0, 0, 16), G(-15)),
  at(8, ONS, BLAST(1.1), { ...L(-14.5, 5, 0, 60, 26, 12), px: 14.2, pz: -18.2, pitch: 15, power: 2.8 }, H(48, -4, 57, -1, 8, 14), G(-15)),
  at(10, ONS, BLAST(0.5), { ...L(-16, 5, 0, 44, 32, 18), ...R(32, -4, 0, -8, -8, -7), px: 9, pz: -14.5, yaw: 24, twist: 14, pitch: 2, bend: -6, power: 2.2, mouth: 0.5 }, H(34, -6, 60, -3, 36, 12), G(-14)),
  at(12.5, ONS, CALM, { ...L(-17, 5, 0, 24, 40, 26), ...R(24, -4, 0, 0, -12, -10), px: 4, pz: -11, yaw: 8, twist: 2, pitch: -3, bend: -10, power: 1.7, mouth: 0, eyes: 0.8 }, H(25, -9, 59, -8, 54, 10), G(-13)),
  at(15, ONS, CALM, { ...L(-17, 5, 0, 18, 42, 28), ...R(24, -4, 0, 0, -12, -10), px: 3.5, pz: -10, yaw: 2, twist: -4, pitch: -1, bend: -6, power: 1.4, mouth: 0, eyes: 0.5 }, H(22, -10, 54, -8, 48, 8), G(-12)),
  at(21, HOME, { ...L(-16, 3, 0, 8, 47, 32), ...R(20, -4, 0, 0, -8, -8), px: -1, pz: -8.6, yaw: -14, twist: -26, power: 1.5 }, H(13, -14, 46, -34, 6, 7), G(-11)),
  at(28, SPEAR_ON, { power: 1.9 }),
];
export const spear = move('spear', SPEAR(false), { hit: SPEAR_HIT, next: NEXT }), spear_next = move('spear_next', SPEAR(true), { hit: SPEAR_HIT, next: NEXT });
export const ball_home = DONE('ball_home', ball, 0, { px: -2, pz: -10, yaw: -30, twist: -40, ...H(7, -20, 42, -56, 4, 5), ...G(-10) });
export const spear_home = DONE('spear_home', spear, 0, { px: -3, pz: -9.5, yaw: -28, twist: -40, ...H(8, -19, 46, -46, 12, 6), ...G(-10) }, 28);

// BEAM: she braces, draws it back to her hip, rams it forward with both hands and it goes off; it all but takes the staff from her. Feet dug in, leaning into it with all she weighs, chin up,
// laughing; hair and the hem of her robe stand straight out behind her.
const STORM = (k: number): P => ({ windX: -1750 * k, windY: 0, windZ: 300 * k, rise: 0.15 });
const BRACE: P = { ...L(-28, -2, 0, 40, 40, 22), ...R(25, -3, 0, 0, -10, -12), px: 3, py: 0, pz: -18, yaw: -28, twist: -18, pitch: 22, bend: 6, side: 0, faceUp: 8, power: 2, ...free, eyes: 1, mouth: 0.9, ...STORM(1) };
const HOSE = (x: number, z: number, az = 0, el = 0, y = -12): P[] => [H(x, y, z, az, el, 7), G(17)];
export const BEAM_ON = 7;
const BIG_IN = (on: boolean): K[] => [
  at(0, HOME, on ? G(12) : {}),
  at(2.5, BRACE, { ...L(-25, 0, 0, 6, 50, 34), ...R(16, -3, 3, 10, -8, -8), px: -12, pz: -12, yaw: -44, twist: -30, pitch: 2, bend: 4, power: 1.8, mouth: 0.1, windX: -500, windZ: 500, rise: 0.8 }, ...HOSE(-6, 41, 0, 4, -15), ...(on ? [] : [{ ...F(12, -1, 42, 0.1), light: 0 }])),
  at(5, BRACE, { ...L(-28, -1, 0, 4, 52, 36), ...R(17, -3, 7, 16, -8, -8), px: -16, pz: -13, yaw: -48, twist: -32, pitch: -2, bend: 2, mouth: 0.2, windX: -900, windZ: 500, rise: 0.8 }, ...HOSE(-14, 41, 0, 5, -15)),
  at(6.2, BRACE, { ...R(22, -3, 4, 0, -8, -10), px: -2, pz: -15, pitch: 14 }, STORM(3), ...HOSE(8, 40, 0, 2)),
  at(BEAM_ON, BRACE, { px: 8, pz: -19, pitch: 26 }, STORM(4.5), ...HOSE(23, 38, 0, 0)),
  // (it goes off: it throws the staff up and back at her; she puts her weight against it)
  at(8.2, BRACE, { px: 4.5, pz: -17, pitch: 19, bend: 2, yaw: -32 }, STORM(4.5), ...HOSE(13, 43, 3, 8)),
  at(10, BRACE, STORM(2), ...HOSE(14, 38, 0, 3)),
];
export const big_in = move('big_in', BIG_IN(false), { next: 10 }), big_in_next = move('big_in_next', BIG_IN(true), { next: 10 });
/** `back`: how far it has pushed her, feet and all. */
const SHAKE = (f: number, x: number, z: number, az: number, el: number, back = 0, o: P = {}): K => at(f, BRACE, { ...L(-28 - back, -2, 0, 40, 40, 22), ...R(25 - back, -3, 0, 0, -10, -12) }, o, { px: 3 + x * 0.5 - back, pitch: 22 + x * 1.3, pz: -18 - z * 0.3 }, STORM(1 + 0.14 * Math.sin(f)), ...HOSE(14 + x - back, 38 + z, az, 3 + el));
/** Three seconds of it, 15 pictures a second; the last second goes round. It bucks, it climbs, it shoves her back, she digs in again and laughs. */
export const big_on = move('big_on', [
  SHAKE(0, 0, 0, 0, 0), SHAKE(4, -1.5, 1, 1.5, 2, 0.6), SHAKE(8, 0.5, -0.5, -1, -0.5, 1.2), SHAKE(13, -2, 2, 1, 3, 2.4, { faceUp: 10 }), SHAKE(18, 0.5, 0, -1.5, 0, 3), SHAKE(23, -3.5, 3.5, 2, 5, 5.2, { bend: 0, faceUp: 14, mouth: 1 }),
  SHAKE(29, 2, -0.5, 0, -1, 6, { bend: 9 }), SHAKE(34, -1, 1, 1.5, 1.5, 6), SHAKE(40, 0.5, 0, -1.5, 0, 6, { faceUp: 11, mouth: 1 }), SHAKE(46, -2, 1.5, 1, 2.5, 6, { faceUp: 14, mouth: 1 }), SHAKE(53, 1, -0.5, -1, -0.5, 6),
  SHAKE(60, 0, 0, 0, 0, 6), SHAKE(66, -2, 1.5, 1.5, 2.5, 6, { faceUp: 13, mouth: 1 }), SHAKE(73, 1, -0.5, -1.5, -0.5, 6), SHAKE(81, -2.5, 2, 1, 3, 6, { faceUp: 15, mouth: 1 }), SHAKE(90, 0, 0, 0, 0, 6),
], { fps: 15, after: () => ({ m: big_in, f: 10 }) });
// it stops: what she leaned on is gone: she pitches forward onto her front foot and hair, hat and hem fall forward past her, the staff jumps up; she has it again, throws her head back and the hair
// out of her face
export const big_end = move('big_end', [
  at(0, BRACE, STORM(0.9), ...HOSE(14, 38, 0, 3)),
  at(1, BRACE, { ...L(-26, -2, 0, 50, 40, 22), px: 7, pitch: 27, windX: 900, windZ: 60, rise: 0.2 }, ...HOSE(21, 40, 0, 10)),
  at(3, BRACE, { ...L(-18, -2, 1, 60, 40, 22), px: 14, pz: -18, pitch: 30, bend: 16, power: 1.6, mouth: 0.5, yaw: -20, twist: -8, windX: 1300, windZ: 120, rise: 0.3 }, H(31, -11, 47, 0, 26, 5), G(16)),
  at(5, BRACE, { ...L(-16, -2, 0, 54, 42, 24), px: 12, pz: -15, pitch: 18, bend: 8, power: 1.5, mouth: 0.6, yaw: -18, twist: -10, windX: 500, windZ: 60, rise: 0.2 }, H(28, -12, 54, -2, 46, 4), G(15)),
  at(9, BRACE, CALM, { ...L(-18, 0, 0, 34, 46, 28), px: 3, pz: -10, pitch: 0, bend: -9, yaw: -18, twist: -14, faceUp: 14, faceTilt: -8, power: 1.4, mouth: 0.9, windX: -700, windZ: 100 }, H(19, -11, 52, -2, 44, 3), G(13)),
  at(13, HOME, { ...L(-19, 1, 0, 14, 48, 31), ...R(20, -3, 0, 0, -8, -9), px: -3, pz: -8, pitch: 0, bend: -8, faceUp: 12, faceTilt: -8, power: 1.2, mouth: 0.6, windX: -300 }, H(13, -12, 44, 2, 26, 2), G(12)),
  at(17.5, HOME, { ...R(17, -3, 0, 0, -6, -8), px: -4, pz: -8.4 }, H(6, -12, 34, 2, 2), { ...F(18, 7, 41, 0.15), light: 0 }),
  at(23, HOME),
], { after: () => ({ m: big_in, f: 10 }) });

/** All of them by name. */
export const CASTS: Record<string, Move> = { tap1, tap2, tap3, nova, orb, ball, spear, big_in, big_on, big_end, tap1_next, ball_next, spear_next, orb_next, big_in_next, tap1_home, tap2_home, tap3_home, ball_home, spear_home };
/** What art/first/mage_more.ts poses her with besides. */
export const POSER = { ...T, HOME, CALM, BRACE, STORM, HOSE, guard };
/** A move of mine as art/first/mage_bones.ts tells one, so that her painter takes it: a key at every 60th of a second. */
export function told(m: Move): MageMove {
  const n = Math.round(m.long * 60), keys: MageKey[] = [];
  for (let i = 0; i <= n; i++) { const { q, n: v } = T.bonesOf(m, i / 60), pose: Record<string, unknown> = { ...q }; for (const k of MORE) pose[k] = v[k]; keys.push({ at: i / 60, pose: pose as MageKey['pose'], ease: 'lin' }); }
  return { name: m.name, rest: GUARD, keys, long: m.long, ...(m.round ? { loops: true } : {}), ...(m.hit !== undefined ? { hit: m.hit * FR } : {}) };
}
export { about, add, len, mul, norm, solve, standing, sub };
