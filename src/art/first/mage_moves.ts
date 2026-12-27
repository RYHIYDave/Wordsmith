// THE MAGE, FIRST AMONG ALL: HOW SHE MOVES when she strikes. Three casts in turn, no one like the one before, each from where the last one ended.
// How many, when the blow goes (picture 5, 30 a second), when the next may begin (14), how strong and how far stay as they are; the pictures are new.
//   Her own room: x the way she faces, y to her left, z up, picture dots. A pose names her bones (art/skeleton.ts); between two poses everything goes on one
//   smooth way (no key is a stop). What hangs on her follows by itself (art/first/mage_hang.ts).
import { about, add, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';
import { GUARD, MAGE_BUILD, MORE0, staffOf } from './mage_bones';
import type { MageKey, MageMove, More } from './mage_bones';
import { Loose } from './mage_hang';
import type { Hang } from './mage_hang';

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
  /** Her left hand free, spread `open`; or on the staff. */
  const F = (x: number, y: number, z: number, open = 1, le = 0): P => ({ lhIn: 2, lhx: x, lhy: y, lhz: z, open, le });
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
    o.yaw = n.yaw + turn;
    Object.assign(o, { rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], wAz: q.wAz, wEl: q.wEl });
    if (n.held > 0.5) o.grip = n.grip; else Object.assign(o, { lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] });
    return o;
  }
  // WHAT HANGS LOOSE, through a whole move, kept: one state at every 120th of a second
  const HANGS = new WeakMap<Move, Loose[]>();
  const STEP = 1 / 120;
  function hangsOf(m: Move): Loose[] {
    let all = HANGS.get(m);
    if (all) return all;
    const count = Math.round(m.long / STEP), one = (l: Loose, i: number, rounds: number): void => {
      const t = i * STEP, { s, n } = bonesOf(m, t), go = m.travel ? m.travel(t) - m.travel(Math.max(0, t - STEP)) : 0;
      l.step(s, n, STEP, go, m.round ? (rounds * i) / count : undefined);
    };
    let l: Loose;
    const from = m.after?.();
    if (from) { const h = hangsOf(from.m); l = h[Math.min(h.length - 1, Math.round((from.f * FR) / STEP))].copy(); }
    else { l = new Loose(b); const { s, n } = bonesOf(m, 0); l.lay(s); if (!m.round) for (let i = 0; i < 180; i++) l.step(s, n, STEP); }
    const gusts = Math.max(1, Math.round(m.long * 0.7));
    if (m.round) for (let r = 0; r < Math.max(2, Math.ceil(2.4 / m.long)); r++) for (let i = 1; i <= count; i++) one(l, i, gusts);
    all = [l.copy()];
    for (let i = 1; i <= count; i++) { one(l, i, gusts); all.push(l.copy()); }
    HANGS.set(m, all);
    return all;
  }
  /** Everything of hers at a moment of a move. */
  function mageAt(m: Move, t0: number): { q: Posed; s: Skeleton; n: N; hang: Hang; staff: ReturnType<typeof staffOf> } {
    const t = m.round ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), { q, s, n } = bonesOf(m, t), h = hangsOf(m);
    return { q, s, n, hang: h[Math.min(h.length - 1, Math.round(t / STEP))].seen(clamp(n.power / 3), clamp(n.open)), staff: staffOf(s, n.slide) };
  }
  return { at, H, F, G, L, R, toes, move, bonesOf, poseAt, mageAt };
}
// ---------------------------------------------------------------------------------------------
// HER THREE CASTS
const T = tools(MAGE_BUILD, GUARD), { at, H, F, G, L, R, move, poseAt } = T;
export const mageAt = T.mageAt;
/** The blow, and the picture the next may begin at. */
export const HIT = 5, NEXT = 14;
const g0 = solve(MAGE_BUILD, GUARD as Posed);
/** Her guard, its hands told as mine are (from her own floor); `turn`: the same, once round more. */
const guard = (turn = 0): P => ({ ...GUARD, yaw: GUARD.yaw + turn, rhIn: 2, rhx: g0.handR[0], rhy: g0.handR[1], rhz: g0.handR[2], lhIn: 2, lhx: g0.handL[0], lhy: g0.handL[1], lhz: g0.handL[2] });
const HOME = guard();
/** A blast of the cast in her face, `k` strong: two pictures of it lay hair and robe flat behind her. */
const BLAST = (k: number): P => ({ windX: -2400 * k, windY: 0, windZ: 420 * k, rise: 0.5 });
const CALM: P = { windX: -160, windY: 6, windZ: 10, rise: 0 };
/** What goes up from the floor round her as her power gathers. */
const UP = (k: number): P => ({ windX: -120, windY: 0, windZ: 1100 * k, rise: 1.4 * k });

// ONE, THE CRACK: the staff goes up over her shoulder and hangs down her back, her front knee comes up, her open hand finds the foe; then she strides out and cracks it over
// like a whip. It runs on down past her left hip and takes her shoulders round with it.
const TOP1: P = { ...L(3, -2, 9, 18, 2, 4), ...R(-13, 2, 0, 0, -64, -46), px: -9, py: -1, pz: -6, yaw: -72, twist: -30, pitch: -9, bend: -17, side: -4, faceUp: 6, power: 2.2, light: 1.6, ...UP(0.6), eyes: 0.7 };
const ON1: P = { ...L(30, -5, 0, 0, 4, 6), ...R(-13, 2, 0, 52, -28, -18), px: 13, py: 0, pz: -12, yaw: 14, twist: 14, pitch: 14, bend: 13, side: 0, faceUp: 4, power: 3, light: 0.5, eyes: 1, mouth: 0.6 };
export const tap1 = move('tap1', [
  at(0, HOME),
  at(1.2, TOP1, { ...L(12, -4, 3, 14, 2, 6), px: -6, yaw: -56, twist: -20, pitch: 0, bend: -4, power: 1.4 }, H(0, -17, 50, -14, 62, 4), F(23, 2, 55)),
  at(2.4, TOP1, { yaw: -68, twist: -28, bend: -12 }, H(-12, -14, 66, 176, 36, 10), F(24, -1, 58)),
  at(3.5, TOP1, H(-20, -12, 65, 176, -12, 14), F(24, -2, 60)),
  at(4, TOP1, { px: -8.5 }, H(-20.5, -12, 65, 176, -19, 14), F(24, -2, 59)),
  at(4.5, ON1, { ...L(22, -4, 5, -4, 4, 6), px: 3, pz: -8, yaw: -40, twist: -14, pitch: 4, bend: -6, power: 2.6 }, H(8, -13, 76, 174, 62, 14), F(14, 12, 52)),
  at(5, ON1, BLAST(0.9), H(45, -3, 57, 2, -7, 14), F(-16, 20, 46)),
  at(6, ON1, BLAST(0.7), { px: 15, pz: -13, yaw: 24, twist: 20, bend: 20, pitch: 16 }, H(37, 6, 41, 34, -30, 15), F(-15, 21, 48)),
  at(7.5, ON1, BLAST(0.3), { px: 14.5, pz: -13.5, yaw: 30, twist: 26, bend: 20, pitch: 13, power: 2 }, H(25, 17, 32, 72, -26, 13), F(-13, 22, 47)),
  at(10, ON1, CALM, { px: 12, pz: -12, yaw: 42, twist: 32, bend: 14, pitch: 9, power: 1.5, mouth: 0 }, H(5, 26, 33, 142, -10, 15), F(-14, 20, 44)),
  at(14, ON1, CALM, { px: 11, pz: -10.5, yaw: 45, twist: 33, bend: 10, pitch: 8, power: 1.3, mouth: 0, eyes: 0.4 }, H(-13, 18, 44, 196, 30, 18), F(-13, 19, 43)),
  at(19, HOME, { ...L(23, -5, 0, 0, 3, 6), ...R(-14, 2, 0, 20, -44, -30), px: 6, pz: -8, yaw: 4, twist: 8, bend: 8 }, H(21, 7, 38, 60, 6, 5), F(-2, 22, 46)),
  at(23, HOME, { px: 0, pz: -7, yaw: -34, twist: -10 }, H(12, -10, 33, 14, 0), F(17, 8, 54)),
  at(27, HOME),
], { hit: HIT, next: NEXT });

// TWO, THE WHIRL: the staff has taken her shoulders round and she goes after it, right round on the ball of her front foot, the staff hugged to her; she comes out of the turn with
// her other foot in front and flings it flat from her side. Hair and tails stand out round her like a wheel.
const END1 = poseAt(tap1, NEXT);
const ON2: P = { ...L(-14, 3, 0, 52, 34, 22), ...R(31, -3, 0, 0, -6, -6), px: 12, py: 0, pz: -12, yaw: 372, twist: 10, pitch: 11, bend: 5, side: 4, faceUp: 4, power: 3, light: 0.6, eyes: 1, mouth: 0.6 };
export const tap2 = move('tap2', [
  at(0, END1),
  at(1, { ...END1, ...L(28, -5, 0, 24, 50, 60), ...R(-2, 8, 9, 30, 60, 60), px: 14, py: 2, pz: -5, yaw: 116, twist: 34, pitch: 3, bend: 4, side: 0, power: 1.6, ...UP(0.3) }, H(8, 14, 56, 176, 46, 12), F(4, 22, 50)),
  at(2, { ...END1, ...L(26, -4, 0, 34, 130, 130), ...R(16, 14, 11, 20, 150, 150), px: 15, py: 1, pz: -3, yaw: 198, twist: 26, pitch: -2, bend: 2, side: 0, power: 2, ...UP(0.3) }, H(4, 5, 66, 214, 72, 14), F(4, -14, 54)),
  at(3, { ...END1, ...L(8, 1, 1, 36, 210, 200), ...R(27, -6, 9, 10, 240, 250), px: 6, py: -1, pz: -7, yaw: 262, twist: -8, pitch: -8, bend: -4, side: -6, power: 2.4, ...UP(0.3), eyes: 0.8 }, H(-23, -8, 47, 192, -14, 15), F(14, -14, 56)),
  at(4, { ...END1, ...L(-6, 3, 1, 34, 280, 270), ...R(27, -5, 8, 0, 292, 292), px: 1, py: -1, pz: -9, yaw: 282, twist: -22, pitch: -9, bend: -4, side: -8, power: 2.7, ...UP(0.3), eyes: 1 }, H(-25, -11, 45, 188, -14, 15), F(20, -9, 57)),
  at(4.5, ON2, { ...R(30, -4, 3, -4, 330, 330), ...L(-12, 3, 1, 46, 330, 320), px: 7, pz: -10, yaw: 316, twist: -14, pitch: 2, bend: 0, side: -2 }, H(9, -30, 45, 268, -4, 15), F(10, 14, 58)),
  at(5, ON2, { ...R(31, -3, 0, 0, 354, 354), ...L(-14, 3, 0, 52, 394, 382) }, BLAST(0.9), H(47, -5, 53, 360, 3, 17), F(-20, 20, 60)),
  at(6, ON2, { ...R(31, -3, 0, 0, 354, 354), ...L(-14, 3, 0, 52, 394, 382), px: 14, yaw: 378, twist: 16, pitch: 10 }, BLAST(0.7), H(43, 2, 55, 382, 8, 16), F(-20, 18, 58)),
  at(7.5, ON2, { ...R(31, -3, 0, 0, 354, 354), ...L(-14, 3, 0, 50, 394, 382), px: 14, pz: -11, yaw: 384, twist: 26, pitch: 7, bend: 2, side: -2, power: 2 }, BLAST(0.3), H(34, 13, 58, 412, 14, 14), F(-15, 15, 52)),
  at(10, ON2, { ...R(31, -3, 0, 0, 354, 354), ...L(-14, 3, 0, 44, 394, 382), px: 13, pz: -10, yaw: 400, twist: 38, pitch: 2, bend: -5, side: -6, power: 1.5, mouth: 0 }, CALM, H(20, 21, 62, 456, 26, 13), F(-12, 12, 46)),
  at(14, ON2, { ...R(31, -3, 0, 0, 354, 354), ...L(-14, 3, 0, 36, 394, 382), px: 11, pz: -9, yaw: 402, twist: 36, pitch: 2, bend: -4, side: -6, power: 1.3, mouth: 0, eyes: 0.4 }, CALM, H(6, 19, 62, 498, 36, 12), F(-9, 14, 42)),
  at(19, guard(360), { ...R(20, -2, 0, 0, 330, 330), ...L(-6, 1, 3, 30, 372, 370), px: 8, pz: -7, yaw: 366, twist: 14, bend: 2 }, H(18, 8, 52, 440, 34, 5), F(6, 20, 46)),
  at(23, guard(360), { ...R(-6, 1, 2, 10, 305, 320), ...L(12, -5, 0, 0, 362, 366), px: 2, pz: -6.5, yaw: 326, twist: -6 }, H(13, -8, 37, 384, 12), F(18, 6, 54)),
  at(27, guard(360), { rft: GUARD.rft + 360, rk: GUARD.rk + 360, lft: GUARD.lft + 360, lk: GUARD.lk + 360 }),
], { hit: HIT, next: NEXT, after: () => ({ m: tap1, f: NEXT }) });

// THREE, THE LUNGE, her great moment: the staff round over her head and drawn back behind her as far as she reaches, all her weight on the back leg, the other knee up, the open hand
// burning before her; hair and tails rise. Then the longest step she has: heel, hip, shoulder, arm, staff in one line, everything on her blown back.
const back360 = (p: P): P => ({ ...p, yaw: (p.yaw ?? 0) - 360, lft: (p.lft ?? 0) - 360, lk: (p.lk ?? 0) - 360, rft: (p.rft ?? 0) - 360, rk: (p.rk ?? 0) - 360 });
const END2 = back360(poseAt(tap2, NEXT));
const TOP3: P = { ...L(-19, 4, 0, 0, 62, 46), ...R(11, -2, 13, 26, -6, -4), px: -16.5, py: 1, pz: -10, yaw: -64, twist: -36, pitch: -10, bend: -8, side: 4, faceUp: 4, power: 2.8, light: 2.4, ...UP(1.2), eyes: 1, mouth: 0.2 };
const ON3: P = { ...L(-16.5, 5, 0, 54, 28, 14), ...R(33, -4, 0, 0, -6, -6), px: 12, py: 0, pz: -17.5, yaw: 46, twist: 24, pitch: 13, bend: 4, side: 0, faceUp: 6, power: 3, light: 1.4, eyes: 1, mouth: 1, palmAz: 150, palmEl: 20 };
export const tap3 = move('tap3', [
  at(0, END2),
  at(1.1, TOP3, { ...L(-14, 4, 0, 14, 44, 34), ...R(24, -3, 3, 8, -6, -5), px: 4, pz: -6, yaw: 6, twist: 16, pitch: 0, bend: -6, power: 1.7, light: 1, ...UP(0.8) }, H(12, 2, 78, 62, 34, 12), F(-2, 20, 52)),
  at(2.1, TOP3, { ...L(-15, 4, 0, 8, 54, 40), ...R(17, -3, 9, 20, -6, -4), px: -3, pz: -6, yaw: -34, twist: -12, pitch: -5, bend: -8, power: 2.1, light: 1.6, ...UP(1) }, H(7, -14, 76, -46, 30, 13), F(18, 10, 56)),
  at(3.2, TOP3, { px: -16 }, H(-22, -14, 56, -164, 4, 14), F(25, 1, 57)),
  at(4, TOP3, { px: -18.5 }, H(-28, -12, 51, -179, -6, 14), F(26, -1, 57)),
  at(4.5, ON3, { ...L(-18, 5, 0, 22, 46, 30), ...R(27, -3, 7, -6, -6, -5), px: 0, pz: -12, yaw: -14, twist: -10, pitch: 2, bend: 0, light: 2 }, H(6, -15, 74, 176, 70, 14), F(-2, 26, 62)),
  at(5, ON3, BLAST(1.25), H(47, -4, 58, 0, 3, 14), F(-24, 18, 64)),
  at(6, ON3, BLAST(1.35), { ...L(-14.5, 5, 0, 60, 26, 12), px: 14.5, pz: -18.5, pitch: 17 }, H(50, -4, 57, 0, 0, 16), F(-23, 17, 67)),
  at(7, ON3, BLAST(1.1), { ...L(-14.5, 5, 0, 60, 26, 12), px: 14.2, pz: -18.2, pitch: 15, power: 2.8 }, H(48, -5, 60, -1, 9, 14), F(-23, 17, 68)),
  // (it bucks up in her one hand; she hangs on to it)
  at(9, ON3, BLAST(0.5), { ...L(-16, 5, 0, 44, 32, 18), ...R(32, -4, 0, -8, -8, -7), px: 9, pz: -14.5, yaw: 36, twist: 20, pitch: 2, bend: -6, power: 2.2, mouth: 0.5 }, H(36, -8, 65, -3, 42, 12), F(-21, 18, 58)),
  at(11.5, ON3, CALM, { ...L(-17, 5, 0, 24, 40, 26), ...R(24, -4, 0, 0, -12, -10), px: 4, pz: -11, yaw: 16, twist: 8, pitch: -3, bend: -10, power: 1.7, mouth: 0, eyes: 0.8 }, H(25, -12, 65, -8, 72, 10), F(-19, 19, 48)),
  at(14, ON3, CALM, { ...L(-17, 5, 0, 18, 42, 28), ...R(24, -4, 0, 0, -12, -10), px: 3.5, pz: -10, yaw: 6, twist: 4, pitch: -1, bend: -6, power: 1.4, mouth: 0, eyes: 0.5 }, H(21, -13, 61, -172, 84, 8), F(-16, 20, 45)),
  at(19, HOME, { ...L(-6, 2, 4, 18, 14, 14), ...R(18, -2, 0, 0, -24, -18), px: 3, pz: -7, yaw: -24 }, H(18, -14, 47, -4, 40, 4), F(10, 14, 50)),
  at(23, HOME, { ...L(13, -5, 0, 0, 3, 6), ...R(-6, 1, 2, 8, -52, -38), px: -1, pz: -6.5 }, H(8, -12, 35, 1, 4), F(18, 5, 54)),
  at(27, HOME),
], { hit: HIT, next: NEXT, after: () => ({ m: tap2, f: NEXT }) });
export const TAPS: Move[] = [tap1, tap2, tap3];
void G;

/** A move of mine as art/first/mage_bones.ts tells one, so that her painter takes it: a key at every 60th of a second. */
export function told(m: Move): MageMove {
  const n = Math.round(m.long * 60), keys: MageKey[] = [];
  for (let i = 0; i <= n; i++) { const { q, n: v } = T.bonesOf(m, i / 60), pose: Record<string, unknown> = { ...q }; for (const k of MORE) pose[k] = v[k]; keys.push({ at: i / 60, pose: pose as MageKey['pose'], ease: 'lin' }); }
  return { name: m.name, rest: GUARD, keys, long: m.long, ...(m.round ? { loops: true } : {}), ...(m.hit !== undefined ? { hit: m.hit * FR } : {}) };
}
export { about, add, len, mul, norm, solve, standing, sub };
