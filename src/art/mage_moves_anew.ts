// THE MAGE MOVES ANEW: her tap in three waves, her hold, her roll, her beam, struck, and her fall. Pictures only: her stance, her runs, her lengths, and WHEN
// each blow lands and is over are today's (art/moves3.ts: the Wave goes on picture 5 and is over at 14, the Orb on 8 and over at 20). Painted by
// art/mage_moves_anew_paint.ts, baked by tools/mage_moves_bake.ts. Nothing of the game imports it.
//   WAVE ONE    swept from low: the staff's head dragged round low behind her, then a stride into it and up across her
//   WAVE TWO    out of that twist: she steps through and the staff is thrust from the shoulder to the end of her arm, one line from her back toe to the stone
//   WAVE THREE  from there: turned over her head, up on her toes, and cut down with all her weight; it stops a hand above the floor
//   ORB         she takes hold of the staff's light and drags an orb out of it like something heavy, all her weight against it, swings it round and shoves it off
//   ROLL        one hand on her hat, over her shoulder, and up; the hat sits crooked for a moment
//   BEAM        both hands on the staff, leaning into it as into a storm; the longer it pours the further it pushes her back on her heels
//   FALL        the light goes out of the staff first; she looks at it, and sits down with it
// What she wears comes after her (`Loose`), stepped 120 times a second.
import { MU_BODY, MU_MOVES } from './mage_up_moves';
import { STILL } from './mage_moves_anew_paint';
import type { Loose } from './mage_moves_anew_paint';
import { GRIP_SPEED, RUN_STANCE, STAFF_DOWN, UNITS_PER_TILE, run } from './moves3';
import type { Gait } from './moves3';
import { about, add, bonesAt, dot, heading, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';

const FR = 1 / 30, D = Math.PI / 180, B = MU_BODY;
export const MM_BODY = B;
/** What a pose of hers says besides her bones. `grip`: how far up the staff from her right hand her left holds it (none: it is free). `hat`: 1, her left hand is on her hat. */
interface More { tuck: number; crook: number; cock: number; slide: number; dim: number; blow: number; orb: number; pull: number; hat: number }
type P = Partial<Bones & More> & { grip?: number };
interface K { f: number; p: P }
const at = (f: number, ...p: P[]): K => {
  const o: P = Object.assign({}, ...p);
  // (the last word on her left hand holds: a free hand let go of the staff, a hand on the staff is not free)
  for (const x of p) { if (x.grip !== undefined) o.grip = x.grip; else if (x.lhx !== undefined) o.grip = undefined; }
  return { f, p: o };
};
/** Her right hand, where it is on the figure's own floor, and the way the staff's head points: round to her left, and up. */
const H = (x: number, y: number, z: number, az: number, el: number, slide = 0, re = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, slide, re });
const F = (x: number, y: number, z: number, le = 0): P => ({ lhIn: 2, lhx: x, lhy: y, lhz: z, le });
const G = (grip: number, le = 0): P => ({ grip, le });
/** (an ankle lifted as the heel comes up `deg` over the ball of the foot) */
const toes = (deg: number): number => (deg > 0 ? B.ball * Math.sin(deg * D) + B.ankle * (Math.cos(deg * D) - 1) : 0);
const FL = (x: number, y: number, z = 0, heel = 0, turn = 6, knee = 5): P => ({ lfx: x, lfy: y, lfz: z + toes(heel), lfp: heel, lft: turn, lk: knee });
const BR = (x: number, y: number, z = 0, heel = 0, turn = -40, knee = -28): P => ({ rfx: x, rfy: y, rfz: z + toes(heel), rfp: heel, rft: turn, rk: knee });

/** A foot turning on its ball, which stands at (x, y) of the floor (from where the foot stands at rest), the heel up `heel`. */
const PL = (x: number, y: number, heel: number, turn: number, knee: number): P => { const far = B.ball * Math.cos(heel * D); return FL(x - Math.cos(turn * D) * far, y - Math.sin(turn * D) * far, 0, heel, turn, knee); };
const PR = (x: number, y: number, heel: number, turn: number, knee: number): P => { const far = B.ball * Math.cos(heel * D); return BR(x - Math.cos(turn * D) * far, y - Math.sin(turn * D) * far, 0, heel, turn, knee); };

const REST: Bones = MU_MOVES.mstand.rest, TOWN: Bones = MU_MOVES.mtown.rest;
/** A pose of the game's own (her guard, her town stance), its hands told as mine are. */
function told(q: Bones): P {
  const s = solve(B, q as Posed);
  const d = s.point, o: P = { ...q, rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], wAz: Math.atan2(d[1], d[0]) / D, wEl: Math.asin(d[2]) / D };
  if (q.lhIn === 3) o.grip = q.lhx;
  else Object.assign(o, { lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] });
  return o;
}
export const GUARD: P = told({ ...REST });
const TOWNP: P = told({ ...TOWN });

const BONES = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'draw', 'out', 'gale'] as const;
const MORE = ['tuck', 'crook', 'cock', 'slide', 'dim', 'blow', 'orb', 'pull', 'hat'] as const;
const OWN = ['hx', 'hy', 'hz', 'gx', 'gy', 'gz', 'dx', 'dy', 'dz', 'grip', 'held'] as const;
const FIELDS = [...BONES, ...MORE, ...OWN] as const;
type N = Record<(typeof FIELDS)[number], number>;

export interface MageMove {
  name: string; long: number; round?: boolean;
  /** The blow, the picture the next may begin at (30 a second). */
  hit?: number; next?: number;
  /** How far the game has carried her (her own lengths, the way she faces). */
  travel?: (t: number) => number;
  /** How fast its pictures are shown. */
  fps: number;
  pose: (t: number) => N;
}
/** Everything of hers at a moment: bones, skeleton, and what hangs loose. */
export interface MageAt { q: Posed; s: Skeleton; loose: Loose; orb: number }

/** The keys laid on one smooth way (monotone cubics: no key a stop, no swing past a key). Hands are told from their shoulders, the staff's way as a direction. */
function flow(keys: K[], round: boolean): (t: number) => N {
  const Y0 = keys.map(({ p }) => {
    const q = { ...REST, hunch: 0, shrug: 0, ...p, ...(p.grip !== undefined ? { lhIn: 3, lhx: p.grip, lhy: 0, lhz: 0 } : {}) } as Bones & P, s = solve(B, q as Posed), h = sub(s.handR, s.shoulderR), g = sub(s.handL, s.shoulderL), d = s.point;
    const o = {} as N;
    for (const f of BONES) o[f] = (q[f] as number) ?? 0;
    for (const f of MORE) o[f] = (p[f] as number) ?? 0;
    [o.hx, o.hy, o.hz] = h; [o.gx, o.gy, o.gz] = g; [o.dx, o.dy, o.dz] = d;
    o.held = p.grip !== undefined ? 1 : 0; o.grip = p.grip ?? NaN;
    return o;
  });
  // (a grip that ends or begins slides nowhere)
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
    // (A FOOT THAT GOES SOMEWHERE IS LIFTED: where a foot that stands at both keys stands elsewhere at the second, it steps there)
    for (const [x, y, z, p] of [['lfx', 'lfy', 'lfz', 'lfp'], ['rfx', 'rfy', 'rfz', 'rfp']] as const) {
      const far = Math.hypot(Y[x][i + 1] - Y[x][i], Y[y][i + 1] - Y[y][i]), low = Math.max(Y[z][i] - toes(Y[p][i]), Y[z][i + 1] - toes(Y[p][i + 1]));
      if (far > 1.2 && low < 3) o[z] = Math.max(o[z], toes(o[p]) + Math.min(5, 1.4 + far * 0.2) * Math.min(1, 14 * Math.sin(Math.PI * u)));
    }
    return o;
  };
}
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** Where her hand lies on her hat: on its brim before the cone, on her left. */
export function hatAt(s: Skeleton, crook: number): V3 {
  const [ff, fl, fu] = s.face;
  return add(s.head, about(add(add(mul(ff, 3.4), mul(fl, 6.2)), mul(fu, B.headR[2] * 1.22 + 1.9)), ff, crook));
}
/** Her bones at a moment (hands put where they belong: the left on the staff, on her hat, or free, and every way between). */
function bonesOf(m: MageMove, t: number): { q: Posed; s: Skeleton; n: N } {
  const n = m.pose(t), d = norm([n.dx, n.dy, n.dz]);
  const q = { ...REST } as Posed & Record<string, number>;
  for (const f of BONES) q[f] = n[f];
  Object.assign(q, { rhIn: 1, rhx: n.hx, rhy: n.hy, rhz: n.hz, lhIn: 1, lhx: n.gx, lhy: n.gy, lhz: n.gz, wAz: Math.atan2(d[1], d[0]) / D, wEl: Math.asin(clamp(d[2], -1, 1)) / D, wRoll: 0, prop: 0, pt: 0 });
  let s = solve(B, q);
  if (n.held > 0.001 || n.hat > 0.001) {
    let g = s.handL;
    if (n.held > 0.001) g = lerp3(g, add(s.handR, mul(s.point, n.grip)), clamp(n.held));
    if (n.hat > 0.001) g = lerp3(g, hatAt(s, n.crook), clamp(n.hat));
    Object.assign(q, { lhIn: 2, lhx: g[0], lhy: g[1], lhz: g[2] });
    s = solve(B, q);
  }
  return { q, s, n };
}

// ---------------------------------------------------------------------------------------------
// WHAT HANGS LOOSE: four springs, stepped 120 times a second through the whole move
interface Hang { robe: V3; cape: V3; tip: V3; hair: V3; turn: number; out: number }
const HANGS = new WeakMap<MageMove, Hang[]>();
const STEP = 1 / 120;
function hangsOf(m: MageMove): Hang[] {
  let all = HANGS.get(m);
  if (all) return all;
  all = [];
  const count = Math.round(m.long / STEP);
  const from = (t: number): { a: V3[]; yaw: number } => {
    const { s, n } = bonesOf(m, t), go = m.travel ? m.travel(t) : 0, w = (p: V3): V3 => [p[0] + go, p[1], p[2]];
    return { a: [w(s.pelvis), w(s.neck), w(add(s.head, mul(s.face[2], 8))), w(s.head)], yaw: n.yaw };
  };
  // (how stiff, how much it is slowed, how much of it is seen, how far at most)
  const KIND = [[430, 25, 0.8, 5.2], [420, 25, 0.8, 5.6], [300, 17, 0.8, 7], [260, 15, 0.9, 7]] as const;
  const first = from(0), P2 = first.a.map((p) => [...p]), V = first.a.map(() => [0, 0, 0]);
  let yaw = first.yaw, w = 0;
  for (let round = m.round ? 0 : 1; round < 2; round++) for (let i = 0; i <= count; i++) {
    const f = from(i * STEP);
    if (i === 0 && round === 1 && m.round) continue;
    const off = f.a.map((aim, k): V3 => {
      const [stiff, slow, seen, most] = KIND[k];
      for (let c = 0; c < 3; c++) { V[k][c] += ((aim[c] - P2[k][c]) * stiff - V[k][c] * slow) * STEP; P2[k][c] += V[k][c] * STEP; }
      const o = mul(sub(P2[k] as unknown as V3, aim), seen), far = len(o);
      return far > most ? mul(o, (most + (far - most) * 0.12) / far) : o;
    });
    w += ((f.yaw - yaw) * 300 - w * 19) * STEP; yaw += w * STEP;
    if (round === 1) all.push({ robe: off[0], cape: off[1], tip: off[2], hair: off[3], turn: clamp((yaw - f.yaw) * 0.75, -46, 46), out: clamp(Math.abs(w) * 0.0042, 0, 2.6) });
  }
  if (m.round) all.unshift(all[all.length - 1]);
  HANGS.set(m, all);
  return all;
}
export function mageAt(m: MageMove, t0: number): MageAt {
  const t = m.round ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  const { q, s, n } = bonesOf(m, t), hang = hangsOf(m), h = hang[Math.min(hang.length - 1, Math.round(t / STEP))];
  // (the gusts: once and a half round in half a second, whole in every round move)
  const gust = m.round ? (t / m.long) * Math.max(1, Math.round(m.long / 0.34)) : t / 0.34;
  return { q, s, orb: n.orb, loose: { ...STILL, robe: h.robe, cape: h.cape, tip: h.tip, hair: h.hair, turn: h.turn, out: h.out, blow: clamp(n.blow), gust, tuck: clamp(n.tuck), crook: n.crook, cock: n.cock, slide: n.slide, dim: clamp(n.dim), orb: Math.max(0, n.orb), pull: clamp(n.pull) } };
}
const move = (name: string, keys: K[], o: Partial<MageMove> = {}): MageMove => ({ name, long: (keys[keys.length - 1].f - keys[0].f) * FR, fps: 30, pose: flow(keys, !!o.round), ...o });
/** The whole pose of a move at a picture of it, as a key to begin another with. */
function poseAt(m: MageMove, f: number): P {
  const n = m.pose(f * FR), { q, s } = bonesOf(m, f * FR), o: P = {};
  for (const k of BONES) (o as Record<string, number>)[k] = n[k];
  for (const k of MORE) (o as Record<string, number>)[k] = n[k];
  Object.assign(o, { rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], wAz: q.wAz, wEl: q.wEl });
  if (n.held > 0.5) o.grip = n.grip; else Object.assign(o, { lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] });
  return o;
}

// ---------------------------------------------------------------------------------------------
// THE TAP: three waves. The blow on picture 5, over at 14, as today's Wave.
export const WAVE_HIT = 5, WAVE_OVER = 14;
/** (a stance to come back through, on the way to her guard: the feet close up under her) */
const back = (f: number, ...p: P[]): K => at(f, GUARD, ...p);

const COIL1: P = { ...FL(9, 1, 0, 30, 0, 8), ...PR(-13, -8, 0, -72, -54), px: -9, py: -1, pz: -13, yaw: -82, twist: -40, pitch: 2, bend: 20, side: 6, faceTurn: 2, faceUp: 2, draw: 2.4, gale: 0.5 };
const LOW1: P = { ...FL(24, 1, 0, 0, 10, 8), ...PR(-13, -8, 52, -14, -10), px: 11, py: 1, pz: -13.5, faceUp: 2, draw: 3 };
export const wave1 = move('wave1', [
  at(0, GUARD),
  // (the staff's head drops and swings back under, at her right side, like a bell's clapper)
  at(1.2, COIL1, { ...FL(9, 1, 2.4, 10, 0, 8), px: -5, pz: -7, yaw: -58, twist: -26, bend: 12, draw: 1.9 }, H(4, -19, 33, -14, -40, -6), G(-9)),
  at(2.2, COIL1, { ...FL(9, 1, 2, 24, 0, 8), px: -7.5, pz: -11, yaw: -72, twist: -34 }, H(-3, -21, 33, -150, -62, -11), G(-9)),
  at(3.3, COIL1, H(-14, -18, 27, -142, -18, 7), G(-12)),
  at(4, COIL1, { ...FL(15, 1, 3.6, -6, 4, 8), px: -5, yaw: -80, twist: -44 }, H(-16, -18, 27, -154, -17, 10), G(-12)),
  at(4.5, LOW1, { ...FL(20, 1, 4, 0, 6, 8), px: 4, ...PR(-13, -8, 40, -40, -28), yaw: -40, twist: -22, pitch: 10, bend: 18, gale: 0.8 }, H(15, -23, 27, -74, -15, 16), G(-12)),
  at(5, LOW1, { yaw: 4, twist: 12, pitch: 16, bend: 16, side: -2, gale: 1.4 }, H(30, -7, 27, -4, -14, 10), G(-12)),
  at(6, LOW1, { yaw: 28, twist: 24, pitch: 12, bend: 10, side: -4, gale: 1.3 }, H(27, 7, 32, 42, 6, 8), G(-8)),
  at(7.2, LOW1, { px: 12, pz: -11, yaw: 46, twist: 34, pitch: 6, bend: 2, side: -6, gale: 1 }, H(20, 17, 40, 88, 26, 6), G(-8)),
  at(9, LOW1, { px: 12, pz: -9.6, yaw: 58, twist: 40, pitch: 2, bend: -4, side: -7, draw: 2.4, gale: 0.6 }, H(7, 20, 46, 124, 44, 5), G(-8)),
  at(14, LOW1, { px: 11, pz: -10.4, yaw: 62, twist: 42, pitch: 2, bend: -2, side: -6, draw: 1.8, gale: 0.2 }, H(3, 18, 46, 138, 42, 4), G(-8)),
  back(19, { ...FL(19, 1, 0, 0, 6, 6), ...BR(-12, -2, 0, 26, -28, -20), px: 6, pz: -7, yaw: 18, twist: 12, pitch: 3, bend: 3 }, H(15, 6, 42, 84, 46), G(-3)),
  back(23, { ...FL(12, 0.7, 0, 0, 2, 3), ...BR(-9, -1, 0, 6, -42, -30), px: 2, pz: -4.4, yaw: -18, twist: -4 }, H(12, -5, 34, 22, 34), G(6)),
  at(27, GUARD),
], { hit: WAVE_HIT, next: WAVE_OVER });
const END1 = poseAt(wave1, WAVE_OVER);

const COIL2: P = { ...FL(16, 1, 0, 0, 34, 24), ...BR(-14, -3, 0, 46, 8, 6), px: 4, py: 3, pz: -15, yaw: 86, twist: 40, pitch: 4, bend: 12, side: -6, faceTurn: 14, faceUp: 2, draw: 2.5, gale: 0.5 };
const LINE2: P = { ...FL(-10, 2, 0, 62, 10, 6), ...BR(30, -3, 0, 0, -4, -4), px: 13, py: -1, pz: -13, yaw: 48, twist: 30, pitch: 20, bend: 12, side: 0, faceTurn: 0, faceUp: 0, draw: 3 };
export const wave2 = move('wave2', [
  at(0, END1),
  // (the staff's head falls behind her, swings under and comes up level at her shoulder)
  at(1.3, COIL2, { px: 7, pz: -13, yaw: 74 }, H(4, 25, 37, 148, -30, 9), G(-8)),
  at(2.5, COIL2, { pz: -15.5 }, H(-5, 22, 36, 178, -36, 12), G(-9)),
  at(4, COIL2, H(-8, 18, 43, 172, 14, 12), G(-9)),
  at(4.5, COIL2, { ...FL(4, 2, 3, 34, 22, 16), ...BR(8, -5, 6, 14, 2, 2), px: 7, pz: -11, yaw: 74, twist: 38, pitch: 10, bend: 10, faceTurn: 6 }, H(20, 20, 42, 92, 8, 18), G(-6)),
  at(5, LINE2, { gale: 1.5 }, H(48, -7, 41, -1, -4, 16), F(-8, 17, 40, -10)),
  at(6, LINE2, { px: 15, pz: -14, yaw: 54, twist: 34, gale: 1.4 }, H(50, -7, 40, -2, -4, 16), F(-13, 17, 38, -10)),
  // (IT KICKS: the staff bucks up in her one hand and throws her back off the line; she hangs on to it)
  at(7.5, LINE2, { px: 11, pz: -11, yaw: 42, twist: 26, pitch: 10, bend: -2, faceUp: 8, gale: 1.1, draw: 2.8 }, H(42, -9, 47, -4, 24, 13), F(-9, 19, 41, -10)),
  at(10, LINE2, { px: 7, pz: -8.5, yaw: 32, twist: 18, pitch: 1, bend: -10, faceUp: 14, gale: 0.6, draw: 2.4 }, H(29, -11, 53, -8, 58, 8), F(-8, 18, 42, -10)),
  at(14, LINE2, { px: 7, pz: -8.8, yaw: 28, twist: 14, pitch: 2, bend: -8, faceUp: 8, gale: 0.2, draw: 1.9 }, H(27, -12, 51, -10, 62, 6), F(-5, 18, 40, -10)),
  back(18, { ...FL(-4, 1.6, 2.2, 30, 8, 6), ...BR(16, -2.5, 1.6, 6, -18, -12), px: 6, pz: -7, yaw: 14, twist: 8 }, H(21, -13, 40, -6, 42, 4), F(8, 13, 36, -10)),
  back(22.5, { ...FL(5, 0.8, 0, 6, 2, 3), ...BR(-3, -1.5, 1.8, 6, -40, -28), px: 1.5, pz: -4.4, yaw: -16, twist: -2 }, H(9, -11, 29.5, 1, 12, 1), G(11)),
  at(27, GUARD),
], { hit: WAVE_HIT, next: WAVE_OVER });
const END2 = poseAt(wave2, WAVE_OVER);

const HANG3: P = { ...FL(9, 2, 0, 46, 4, 4), ...BR(-6, -2, 0, 48, -18, -12), px: -1, py: 1, pz: 5, yaw: -22, twist: -12, pitch: -9, bend: -20, side: -8, faceTurn: 0, faceUp: 6, draw: 2.8, gale: 0.6 };
const DOWN3: P = { ...FL(27, 1, 0, 0, 4, 8), ...BR(-14, -2, 0, 58, -8, -6), px: 12, py: 0, pz: -16, yaw: 8, twist: 6, pitch: 20, bend: 26, side: 0, faceTurn: 0, faceUp: -6, draw: 3 };
export const wave3 = move('wave3', [
  at(0, END2),
  at(1.2, HANG3, { ...FL(-3, 2, 1.5, 40, 8, 6), ...BR(14, -3, 4, 14, -10, -8), px: 6, pz: -5, yaw: 6, twist: 0, pitch: 2, bend: -4, side: -4 }, H(20, -11, 60, 34, 40, 10), F(16, 8, 54)),
  at(2.6, HANG3, { ...FL(8, 2, 1, 36, 4, 4), ...BR(-2, -3, 2, 40, -16, -12), pz: 2, bend: -14 }, H(5, -15, 68, 122, 62, 8), G(-7)),
  at(3.8, HANG3, H(-5, -13, 66, 192, 2, 8), G(-8)),
  at(4.4, HANG3, { ...FL(18, 1, 5, 10, 3, 8), ...BR(-11, -2, 0, 50, -12, -8), px: 6, pz: 0, yaw: -8, twist: -6, pitch: 6, bend: -10, side: -5, faceUp: 0 }, H(11, -12, 69, 200, 66, 6), G(-8)),
  at(5, DOWN3, { gale: 1.6 }, H(36, -6, 28, 3, -19, 4), G(-8)),
  at(6, DOWN3, { px: 13.5, pz: -18.5, yaw: 14, twist: 10, bend: 32, gale: 1.5 }, H(38, 2, 21, 20, -10, 7), G(-8)),
  // (its weight takes her on, round her front foot, bent double)
  at(8, DOWN3, { px: 13.5, pz: -18, yaw: 32, twist: 22, pitch: 17, bend: 31, side: -4, gale: 1 }, H(38, 13, 23, 56, -2, 7), G(-8)),
  at(10.5, DOWN3, { px: 13, pz: -16.5, yaw: 44, twist: 30, pitch: 14, bend: 27, side: -6, gale: 0.5, draw: 2.4 }, H(36, 19, 24, 90, 4, 7), G(-8)),
  at(14, DOWN3, { px: 12, pz: -15, yaw: 40, twist: 28, pitch: 12, bend: 24, side: -5, gale: 0.2, draw: 1.9 }, H(35, 18, 25, 88, 9, 7), G(-8)),
  back(18.5, { ...FL(20, 1, 0, 0, 3, 5), ...BR(-12, -2, 0, 24, -30, -22), px: 6, pz: -9, yaw: 6, twist: 6, pitch: 8, bend: 12 }, H(27, 1, 29, 30, 12, 0), G(-2)),
  back(23, { ...FL(12, 0.7, 1.8, 6, 1, 3), px: 1.5, pz: -4.6, yaw: -24 }, H(10, -9, 28, 0, 11, 0), G(8)),
  at(27, GUARD),
], { hit: WAVE_HIT, next: WAVE_OVER });

// ---------------------------------------------------------------------------------------------
// THE ORB. It goes on picture 8 and is over at 20, as today's.
export const ORB_HIT = 8, ORB_OVER = 20;
const DRAG: P = { ...FL(8, 2, 0, 0, 40, 30), ...PR(-14, -7, 0, -30, -22), px: -18, py: 4, pz: -15, yaw: 74, twist: 44, pitch: -4, bend: 12, side: -12, faceTurn: 24, faceUp: -2, draw: 3, gale: 0.7 };
const SHOVE: P = { ...FL(40, 2, 0, 0, 2, 4), ...PR(-12, -7, 66, -24, -16), px: 33, py: 1, pz: -13, yaw: -46, twist: -34, pitch: 17, bend: 10, side: 2, faceTurn: 0, faceUp: 0, draw: 1.6 };
export const orb = move('orb', [
  at(0, GUARD, { orb: 0 }),
  // (the staff stood up before her, its stone at her left hand; she takes hold of the light in it)
  at(2.4, { ...GUARD, ...FL(8, 1, 0, 0, 12, 10), px: 1, pz: -5, yaw: -8, twist: 4, pitch: 4, bend: 6, faceTurn: 10, faceUp: 4, draw: 2.8, gale: 0.4, orb: 0.12, pull: 0.3 }, H(15, -11, 32, 46, 46, -10), F(25, 2, 44)),
  // (and drags it out, leaning away from it with all she has: the staff bends over after it)
  at(4.6, DRAG, { px: -5, py: 3, pz: -10, yaw: 36, twist: 26, bend: 0, pitch: -16, side: -14, faceTurn: 30, faceUp: 4, orb: 0.6, pull: 1 }, H(17, -6, 33, 40, 50, -5), F(5, 24, 37, -6)),
  // (0.3 of a tile wider to her staff's side as it goes by behind her: from in front her hat would hide it)
  at(5.5, DRAG, { px: -12, py: 3.5, pz: -13, yaw: 58, twist: 36, bend: 7, pitch: -9, side: -13, faceTurn: 28, orb: 0.85, pull: 0.95 }, H(15, -4, 33, 38, 46, -5), F(-24, 7, 32, -6)),
  at(6.5, DRAG, { orb: 1, pull: 0.85 }, H(12, -2, 33, 36, 42, -5), F(-43, 11, 21, -6)),
  at(7, DRAG, { px: -18, yaw: 74, orb: 1.05, pull: 0.4 }, H(12, -3, 33, 30, 36, -5), F(-46, 7, 19, -6)),
  at(7.5, SHOVE, { ...FL(22, 2, 6, 0, 10, 10), ...PR(-14, -7, 44, -28, -18), px: 6, pz: -12, yaw: 20, twist: 12, pitch: 6, orb: 1.05, gale: 1 }, H(13, -22, 40, -70, 76, 6), F(14, 32, 34, 0)),
  at(8, SHOVE, { orb: 1, gale: 1.4 }, H(3, -19, 38, -164, 16, -4), F(74, 13, 53, 0)),
  at(9, SHOVE, { px: 34, pz: -14.5, pitch: 19, bend: 16, orb: 0, gale: 1.1 }, H(4, -20, 40, -172, 20, -2), F(63, 0, 36, 0)),
  // (her own weight carries her on: the back foot leaves the floor and has to be put down again)
  at(11.5, SHOVE, { ...BR(-10, -4, 7, 48, -30, -20), px: 34, pz: -12, pitch: 23, bend: 22, orb: 0, gale: 0.5 }, H(8, -21, 42, -178, 30, 0), F(53, -12, 20, 0)),
  at(15, SHOVE, { ...BR(12, -6, 4, 22, -34, -24), px: 27, pz: -10, pitch: 13, bend: 14, yaw: -36, twist: -20, orb: 0, gale: 0.2, draw: 1.3 }, H(18, -21, 38, -174, 84, 0), F(42, -4, 22, 0)),
  at(20, { ...GUARD, ...FL(27, 1.4, 0, 0, 2, 4), ...BR(11, -3, 0, 0, -44, -30), px: 18, pz: -6.5, yaw: -32, twist: -10, pitch: 7, bend: 6, orb: 0 }, H(22, -15, 32, -14, 40, 0), F(34, 4, 31)),
  back(25, { ...FL(13, 0.8, 2, 6, 0, 3), ...BR(-3, -1.5, 0, 0, -45, -31), px: 4, pz: -4.6, orb: 0 }, H(6, -9, 28, -4, 14, 0), G(11)),
  back(29, { orb: 0 }),
], { hit: ORB_HIT, next: ORB_OVER });

// ---------------------------------------------------------------------------------------------
// THE ROLL: 3 tiles in nine pictures, and four to come up.
export const ROLL_GO = 9;
const HIP = B.ankle + B.shank + B.thigh;
/** Curled up and gone `a` degrees over, her middle `h` over the floor. The staff lies across her and goes over with her, a spoke that dips no lower than the floor. */
function curl(a: number, h: number, more: P = {}): P {
  const c = Math.cos(a * D), n = Math.sin(a * D), turn = (x: number, z: number): [number, number] => [x * c + z * n, -x * n + z * c];
  const [bx, bz] = turn(-4.5, -6.5), foot = (x: number, z: number): [number, number] => { const [X, Z] = turn(x, z); return [X, Math.max(0, h + Z - B.ankle)]; };
  const [lx, lz] = foot(3.5, -12), [rx, rz] = foot(-1.5, -13.5);
  return {
    px: bx, py: 0, pz: h + bz - HIP, pitch: a + 14, bend: 44, hunch: 24, yaw: -14, twist: -8, roll: 10, side: 8, faceTurn: 0, faceUp: -a - 54, lfx: lx, lfy: -1, lfz: lz, lfp: a + 25, lft: 4, rfx: rx, rfy: 1, rfz: rz, rfp: a + 35, rft: -4,
    lk: 4, rk: -4, lkUp: 46 - a, rkUp: 36 - a, tuck: 1, hat: 1, cock: -6, draw: 1.4,
    // (the staff at arm's length on her right, clear of her and of the floor: its head swings back past her as she goes over and round before her again)
    ...H(0, 0, 0, -100 - 58 * Math.sin((a - 60) * D * 0.75), 10 - 5 * Math.cos(a * D), 9 + 15 * clamp((195 - a) / 40) + 16 * clamp((a - 200) / 34), 0), rhIn: 1, rhx: 2, rhy: -18.5, rhz: 1 - 2 * Math.cos(a * D), ...more,
  };
}
const UP4: P = { ...FL(17, 1, 0, 0, 6, 6), ...BR(-11, -2, 0, 46, -16, -12), lfp: 360, rfp: 406, lkUp: -360, rkUp: -360, faceUp: -356, px: 3, pz: -13, yaw: -26, twist: -8, tuck: 0, draw: 1.6 };
/** (`from`: the stance it begins in, `to`: the one it ends in) */
const rolled = (from: P, to: P): K[] => [
  at(0, from),
  at(1.4, { ...FL(12, 0, 0, 0, 4, 4), ...BR(-14, 0, 0, 52, -8, -6), px: 4, pz: -14, yaw: -22, twist: -8, pitch: 36, bend: 28, hunch: 12, faceUp: -22, tuck: 0.25, hat: 0.75, cock: -4, draw: 1.4 }, H(18, -18.5, 20, -56, 9, 18), F(20, 7, 40)),
  at(3, curl(82, 15.5)), at(4.4, curl(150, 13.5)), at(5.8, curl(215, 13)), at(7.3, curl(290, 13.5)),
  at(9, UP4, { pitch: 370, bend: 14, hat: 1, crook: 16, cock: 4 }, H(15, -21, 24, -56, 10, 21), F(14, 8, 46)),
  at(10.5, UP4, { pz: -8.5, pitch: 366, bend: 7, hat: 0.35, crook: 24, cock: 3 }, H(11, -11, 26, -14, 15, 2), F(17, 8, 40)),
  at(12, { ...to, pitch: 360 + (to.pitch ?? 0), faceUp: -360, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360, crook: 22, cock: 2 }),
];
const GONE = { travel: (t: number): number => 3 * UNITS_PER_TILE * Math.min(1, t / (ROLL_GO * FR)) };
export const roll = move('roll', rolled(GUARD, GUARD), GONE);
/** In town: out of her town stance and into it. */
export const MM_ROLL_TOWN = move('roll_town', rolled(TOWNP, TOWNP), GONE);
/** The hat pushed straight again: what is shown after the roll if she stands (the game may leave it out: her stand has it straight). */
export const hat = move('hat', [
  at(0, GUARD, { crook: 22, cock: 2 }), at(5, GUARD, { crook: 24, cock: 2, faceUp: 8, hat: 0.1 }), at(9, GUARD, { crook: 20, faceTilt: -6, faceUp: 6, hat: 1 }), at(12, GUARD, { crook: -5, faceTilt: 5, hat: 1 }), at(15, GUARD, { hat: 1 }), at(21, GUARD),
]);

// ---------------------------------------------------------------------------------------------
// THE BEAM: a channel of 3 seconds at most.
/** Leaning into it: `back`: how far it has pushed her back, 0 to 1. */
function braced(k: number, shake = 0): P {
  const u = 1 - k, mix = (a: number, b: number): number => a * u + b * k;
  // (0: all her weight thrown into it, the back leg straight; 1: driven back on her heels, both dug in before her, hanging on the staff)
  return {
    ...FL(mix(12, 11), 1, 0, 0, 4, 6), ...BR(mix(-19, -5), -3, 0, mix(20, 0), mix(-40, -34), -28), lfp: mix(0, -17), rfp: mix(20, -13), rfz: toes(mix(20, 0)) + 0.4 * k, lfz: 0.5 * k,
    px: mix(8, -11.5), py: 0, pz: mix(-12.5, -9.5) + shake * 0.4, yaw: mix(-42, -36), twist: -12, pitch: mix(30, -17), bend: mix(17, 15), side: 2, hunch: mix(4, 14),
    faceTurn: 0, faceUp: mix(-2, -8), draw: 3, gale: 1.6, blow: mix(0.86, 1), ...H(mix(13, -4), -11 + shake * 0.4, mix(27, 31) + shake, 1 + shake * 0.7, 1.5 - shake * 1.2, 0), ...G(13),
  };
}
export const big_in = move('big_in', [
  at(0, GUARD),
  // (she draws the staff back and sinks behind it; the air goes in before it goes out)
  at(3, { ...GUARD, ...BR(-13, -3, 2.5, 10, -48, -36), px: -5, pz: -8, yaw: -50, twist: -18, pitch: 2, bend: 10, draw: 2.4, gale: 0.1 }, H(-9, -11, 29, 2, 8, 0), G(13)),
  at(5.5, { ...GUARD, ...FL(9, 1, 1.5, -6, 4, 5), ...BR(-15, -3, 0, 0, -50, -38), px: -6, pz: -10, yaw: -54, twist: -20, pitch: 4, bend: 13, draw: 3, gale: 0.2, cock: 5 }, H(-11, -11, 28, 2, 4, 0), G(13)),
  at(7, braced(0), { px: 9, pz: -11.5, pitch: 25, blow: 0.55 }),
  at(9, braced(0), { blow: 0.9 }),
]);
/** 46 pictures at 15 a second: the 3 seconds it may last. The last 15 also go round (if anything lets her pour longer). */
export const BIG_ON_FPS = 15, BIG_ROUND = 30;
export const big_on = ((): MageMove => {
  // (how far back she has been pushed: she holds, a heel gives, she holds again, and at the end she is hanging on to it)
  const back = [[0, 0], [12, 0.06], [18, 0.3], [30, 0.36], [36, 0.64], [48, 0.7], [54, 0.95], [60, 1], [90, 1]] as const;
  const of = (f: number): number => { let i = 0; while (i < back.length - 2 && f > back[i + 1][0]) i++; const u = clamp((f - back[i][0]) / (back[i + 1][0] - back[i][0])); return back[i][1] + (back[i + 1][1] - back[i][1]) * u * u * (3 - 2 * u); };
  const N = 90, keys: K[] = [];
  // (the staff shakes in her hands, harder the longer: a shake that comes round every 10 pictures of the last 30)
  for (let f = 0; f <= N; f += 1.5) { const k = of(f), w = (0.35 + 0.75 * k) * (Math.sin((f / 7.5) * Math.PI * 2) + 0.55 * Math.sin((f / 3) * Math.PI * 2 + 1)); keys.push(at(f, braced(k, f === 0 ? 0 : w))); }
  return { ...move('big_on', keys, { fps: BIG_ON_FPS }) };
})();
const BEAM_PACE = 0.7;
/** She walks behind it: her run's own legs, lower and shorter, gripping the floor at the pace the game walks her in it (as art/mage_beam_walk.ts, of feat/swipe-hold-all). */
export const WALK_PERIOD = 24 / 30, WALK_STRIDE = GRIP_SPEED * BEAM_PACE * WALK_PERIOD;
export const big_walk = ((): MageMove => {
  const g0: Gait = { reach: 9, push: 11, kick: 3.4, lean: 16, hunch: 13, sink: 7.5, bob: 0.9, hips: 4, counter: 0, yaw: -40, twist: -10, look: -4, arms: () => ({ rhIn: 0, rhx: 2, rhy: 0.5, rhz: -15, wAz: 0, wEl: 1.5, lhIn: 3, lhx: 13, lhy: 0, lhz: 0 }) };
  const k = (GRIP_SPEED * BEAM_PACE * UNITS_PER_TILE * RUN_STANCE * WALK_PERIOD) / (g0.reach + g0.push), g: Gait = { ...g0, reach: g0.reach * k, push: g0.push * k };
  const m = run(g, WALK_PERIOD), keys: K[] = [], n = 16;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * WALK_PERIOD, q = bonesAt(m.keys, { ...REST, ...braced(0.35) } as Bones, t), s = solve(B, q), sway = Math.sin((i / n) * Math.PI * 4);
    // (her hands hold the staff where it is: her legs go, her aim does not)
    keys.push(at((i / n) * WALK_PERIOD * 30, { ...(q as P), hunch: 6, draw: 3, gale: 1.6, blow: 0.92 }, H(s.pelvis[0] + 3.5, -10.5, 27.5 + sway * 0.5, 1, 1.5 + sway * 0.5, 0), G(13)));
  }
  return move('big_walk', keys, { round: true });
})();
export const big_end = ((): MageMove => {
  const b = braced(0.6);
  return move('big_end', [
    at(0, b),
    // (what she leaned on is gone: she falls forward after it, the staff's head drops, she catches herself on it)
    at(2, b, { px: 7, pz: -11, pitch: 30, bend: 20, blow: 0.35, gale: 0.5, draw: 2.2, faceUp: -10 }, H(15, -10.5, 28, 1, -10, 0), G(13)),
    at(4.5, b, { ...FL(19, 1, 0, 0, 4, 6), ...BR(-15, -3, 0, 46, -24, -18), px: 12, pz: -12, pitch: 27, bend: 24, blow: 0, gale: 0.1, draw: 1.2, faceUp: -22 }, H(23, -9, 27, 2, -20, 0), G(13)),
    at(9, b, { ...FL(19, 1, 0, 0, 4, 6), ...BR(-13, -3, 0, 34, -30, -22), px: 10, pz: -11.5, pitch: 21, bend: 22, blow: 0, gale: 0, draw: 1, faceUp: -26 }, H(21, -9, 28, 2, -16, 0), G(13)),
    // (a breath, her hair out of her face, and she is up)
    at(14, { ...GUARD, ...FL(16, 1, 0, 0, 3, 4), ...BR(-10, -2, 2, 14, -40, -28), px: 5, pz: -6.5, pitch: 6, bend: 5, faceUp: 10, faceTurn: 8, draw: 1.1 }, H(12, -9, 28, 1, 6, 0), G(12)),
    at(20, GUARD),
  ]);
})();

// ---------------------------------------------------------------------------------------------
// STRUCK: 12 pictures, nothing of them longer than today's.
export const struck_f = move('struck_f', [
  at(0, GUARD),
  at(1.2, GUARD, { ...BR(-9, -1.4, 1.6, 14, -46, -32), px: -4, pz: -3.2, yaw: -40, pitch: -10, bend: -14, side: -6, faceUp: 4, faceTurn: 8 }, H(3, -16, 32, -22, 20, 0), F(17, 10, 34)),
  // (the head last, her hat half off it)
  at(3, GUARD, { ...FL(5, 1, 0, 0, 2, 3), ...BR(-17, -2.4, 0, 0, -50, -36), px: -9.5, pz: -5.5, yaw: -58, twist: -18, pitch: -13, bend: -13, side: -8, faceUp: 22, faceTurn: 12, faceTilt: 8, crook: -14, cock: -12 }, H(-4, -20, 36, -34, 22, 0), F(11, 15, 42)),
  at(6, GUARD, { ...FL(5, 1, 0, 0, 2, 3), ...BR(-17, -2.4, 0, 0, -50, -36), px: -8, pz: -9, yaw: -38, twist: -10, pitch: 6, bend: 12, faceUp: -10, crook: -9, cock: -4 }, H(-3, -12, 27, -6, 24, 0), G(9)),
  // (and forward again, angry)
  at(9, GUARD, { ...FL(6, 0.7, 0, 0, 1, 2), ...BR(-12, -1.6, 1.8, 10, -48, -34), px: -1.5, pz: -6, yaw: -34, twist: -10, pitch: 10, bend: 9, faceUp: -4, crook: -4, draw: 2 }, H(2, -10, 27, 0, 15, 0), G(11.5)),
  at(12, GUARD),
]);
export const struck_b = move('struck_b', [
  at(0, GUARD),
  at(1.2, GUARD, { ...FL(9, 0.5, 1.6, 6, 0, 2), px: 5, pz: -3, yaw: -22, pitch: 0, bend: -14, faceUp: 14 }, H(5, -14, 32, -24, 28, 0), F(20, 13, 38)),
  at(3, GUARD, { ...FL(20, 1, 0, 0, 2, 4), ...BR(-7, -1, 0, 40, -28, -20), px: 12, pz: -7.5, yaw: -6, twist: 4, pitch: 15, bend: 10, faceUp: 10, crook: 8, cock: 12 }, H(18, -16, 28, -34, 10, 0), F(31, 12, 32)),
  at(6, GUARD, { ...FL(20, 1, 0, 0, 2, 4), ...BR(-7, -1, 0, 26, -34, -24), px: 10, pz: -9.5, yaw: -26, twist: -20, pitch: 12, bend: 18, faceUp: -14, faceTurn: -16, crook: 4, cock: 6 }, H(17, -10, 26, -6, 4, 0), G(9)),
  at(9, GUARD, { ...FL(13, 0.8, 1.8, 6, 1, 3), ...BR(-7.5, -1, 0, 4, -44, -31), px: 4, pz: -6, yaw: -34, twist: -14, bend: 8, faceTurn: -10, draw: 2 }, H(9, -9, 27, -1, 12, 0), G(11.5)),
  at(12, GUARD),
]);

// ---------------------------------------------------------------------------------------------
// HER FALL. The staff goes out, and she looks at it; then her legs go, and she sits down with it.
export const FALL_FPS = 15;
export const fall = ((): MageMove => {
  const g = 1.5;
  const SIT: P = { ...FL(17, 5, 0, -14, 26, 26), ...BR(9, -2, 0, -4, 34, 40), px: -7, py: 0, pz: -HIP + 4.4, yaw: -8, twist: 4, pitch: -6, bend: 24, side: 5, faceTurn: 10, faceUp: -14, lkUp: 48, rkUp: 34, dim: 1, draw: -0.4, gale: 0 };
  return move('fall', [
    at(0, GUARD),
    at(2 * g, GUARD, { ...BR(-14, -2, 0, 0, -48, -34), px: -6, pz: -4.5, yaw: -48, twist: -14, pitch: -9, bend: -13, faceUp: 16, draw: 2.8, crook: -10, cock: -8 }, H(0, -14, 36, -14, 44, 0), F(15, 11, 40)),
    // (the stone flickers)
    at(4 * g, GUARD, { ...BR(-14, -2, 0, 0, -48, -34), px: -5, pz: -6, yaw: -34, twist: -8, pitch: 3, bend: 6, faceUp: 2, dim: 0.75, draw: 0.6, crook: -6 }, H(3, -11, 33, 8, 40, 0), G(9)),
    at(5.4 * g, GUARD, { ...BR(-14, -2, 0, 0, -48, -34), px: -5, pz: -5.5, yaw: -30, twist: -6, pitch: 2, bend: 5, faceUp: 6, dim: 0.1, draw: 1.8, crook: -6 }, H(4, -11, 34, 14, 46, -4), G(9)),
    at(7 * g, GUARD, { ...BR(-13, -2, 0, 0, -48, -34), px: -4.6, pz: -5, yaw: -24, twist: -2, pitch: 1, bend: 5, faceUp: 14, faceTurn: 14, dim: 1, draw: 0, crook: -6 }, H(7, -9, 34, 24, 50, -7), G(8)),
    // (she brings it to her face, and looks)
    at(11 * g, GUARD, { ...BR(-12, -2, 0, 0, -46, -32), px: -4.2, pz: -4.4, yaw: -14, twist: 4, pitch: 0, bend: 7, faceUp: 10, faceTurn: 18, faceTilt: 4, dim: 1, draw: 0, crook: -6 }, H(11, -7, 33, 32, 54, -8), G(8)),
    at(15 * g, GUARD, { ...BR(-12, -2, 0, 0, -46, -32), px: -4.4, pz: -5.2, yaw: -12, twist: 4, pitch: 1, bend: 10, faceUp: 4, faceTurn: 18, faceTilt: 7, dim: 1, draw: 0, crook: -7 }, H(11, -7, 31.5, 32, 56, -5), G(8)),
    // (her knees give; the staff's foot is on the floor and she goes down along it)
    at(18.5 * g, SIT, { ...FL(12, 2, 0, 0, 18, 18), ...BR(-3, -3, 0, 14, 6, 14), px: -6, pz: -15, pitch: 4, bend: 18, faceUp: 0, faceTurn: 16, lkUp: 12, rkUp: 8 }, H(13, -10, 24, 20, 80, 8), G(7)),
    at(21 * g, SIT, { px: -8, bend: 22, faceUp: -12, cock: -6 }, H(11, -12, 16.5, -150, 82, 16), G(8)),
    at(25 * g, SIT, H(11, -12, 16, -160, 78, 16), G(8)),
    // (its dead head comes to rest against her shoulder, and hers on it; the hat over her eyes)
    at(31 * g, SIT, { px: -8.5, pitch: -12, bend: 19, side: 6, faceTurn: 10, faceTilt: 9, faceUp: -14, crook: 4, cock: -9, out: 0.35 }, H(9, -13, 15.4, -165, 72, 16), F(9, 7, 12)),
    at(40 * g, SIT, { px: -9, pitch: -13, bend: 21, side: 7, faceTurn: 8, faceTilt: 13, faceUp: -22, crook: 6, cock: -10, out: 1 }, H(8, -13, 14, -166, 70, 17.2), F(8, 7, 9)),
  ], { fps: FALL_FPS });
})();

export const MM_MOVES: Record<string, MageMove> = { wave1, wave2, wave3, orb, roll, hat, big_in, big_on, big_walk, big_end, struck_f, struck_b, fall };
export { GUARD as MM_GUARD, TOWNP as MM_TOWN, FR as MM_FR };
void STAFF_DOWN; void heading; void dot;
