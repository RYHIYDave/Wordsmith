// THE MAGE, FIRST AMONG ALL: HOW SHE MOVES when she strikes. Three casts in turn, no one like the one before, each from where the last one ended.
// How many, when the blow goes (picture 5, 30 a second), when the next may begin (14), how strong and how far stay as they are; the pictures are new.
//   Her own room: x the way she faces, y to her left, z up, picture dots. A pose names her bones (art/skeleton.ts); between two poses everything goes on one
//   smooth way (no key is a stop). What hangs on her follows by itself (art/first/mage_hang.ts).
import { about, add, heading, len, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';
import { Loose } from './mage_hang';
import type { Hang } from './mage_hang';

export const FR = 1 / 30;
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** What a pose says besides her bones. `grip`: how far up the staff from her right hand her left holds it (not said: it is free). */
export interface More { slide: number; charge: number; open: number; rise: number; gale: number }
export type P = Partial<Omit<Bones, 'gale'> & More> & { grip?: number };
export interface K { f: number; p: P }
const MORE = ['slide', 'charge', 'open', 'rise', 'gale'] as const;
const BONES = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'draw', 'out'] as const;
const OWN = ['hx', 'hy', 'hz', 'gx', 'gy', 'gz', 'dx', 'dy', 'dz', 'grip', 'held'] as const;
const FIELDS = [...BONES, ...MORE, ...OWN] as const;
export type N = Record<(typeof FIELDS)[number], number>;

/** The staff: how far its stone is from her right hand, and its foot, when her hand is where she carries it (`slide` moves her hand toward its foot). */
export const STAFF = { up: 46, down: 34 };

export interface Move {
  name: string; long: number; round?: boolean; hit?: number; next?: number; fps: number;
  /** What she was doing just before: her loose things come from there. */
  after?: () => { m: Move; f: number };
  /** How far the game has carried her (dots, the way she faces). */
  travel?: (t: number) => number;
  pose: (t: number) => N;
}

/** The tools the poses are written with, on a body `b` and the stand `rest` it comes from. */
export function tools(b: Build, rest: Bones) {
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
  const G = (grip: number, le = 0): P => ({ grip, le, open: 0 });
  /** Her feet: from where each stands at rest (ahead, to the left, up); the heel lifted over the ball; turned; the knee's way. */
  const L = (x: number, y: number, z = 0, heel = 0, turn = 6, knee = 5): P => ({ lfx: x, lfy: y, lfz: z + toes(heel), lfp: heel, lft: turn, lk: knee });
  const R = (x: number, y: number, z = 0, heel = 0, turn = -40, knee = -28): P => ({ rfx: x, rfy: y, rfz: z + toes(heel), rfp: heel, rft: turn, rk: knee });
  /** The keys laid on one smooth way (monotone cubics). Hands are told from their shoulders, the staff's way as a direction. */
  function flow(keys: K[], round: boolean): (t: number) => N {
    const Y0 = keys.map(({ p }) => {
      const q = { ...rest, hunch: 0, shrug: 0, ...p, ...(p.grip !== undefined ? { lhIn: 3, lhx: p.grip, lhy: 0, lhz: 0 } : {}) } as Bones & P, s = solve(b, q as Posed), h = sub(s.handR, s.shoulderR), g = sub(s.handL, s.shoulderL), d = heading(q.wAz, q.wEl);
      const o = {} as N;
      for (const f of BONES) o[f] = (q[f] as number) ?? 0;
      for (const f of MORE) o[f] = (p[f] as number) ?? (f === 'open' ? 1 : 0);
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
    Object.assign(q, { rhIn: 1, rhx: n.hx, rhy: n.hy, rhz: n.hz, lhIn: 1, lhx: n.gx, lhy: n.gy, lhz: n.gz, wAz: Math.atan2(d[1], d[0]) / D, wEl: Math.asin(clamp(d[2], -1, 1)) / D, wRoll: 0, prop: 0, pt: 0, gale: 0 });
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
      l.step(s, { rise: n.rise, gale: n.gale }, STEP, go, m.round ? (rounds * i) / count : undefined);
    };
    let l: Loose;
    const from = m.after?.();
    if (from) { const h = hangsOf(from.m); l = h[Math.min(h.length - 1, Math.round((from.f * FR) / STEP))].copy(); }
    else { l = new Loose(b); const { s, n } = bonesOf(m, 0); l.lay(s); if (!m.round) for (let i = 0; i < 180; i++) l.step(s, { rise: n.rise, gale: 0 }, STEP); }
    const gusts = Math.max(1, Math.round(m.long * 0.7));
    if (m.round) for (let r = 0; r < Math.max(2, Math.ceil(2.4 / m.long)); r++) for (let i = 1; i <= count; i++) one(l, i, gusts);
    all = [l.copy()];
    for (let i = 1; i <= count; i++) { one(l, i, gusts); all.push(l.copy()); }
    HANGS.set(m, all);
    return all;
  }
  /** Everything of hers at a moment of a move. */
  function mageAt(m: Move, t0: number): { q: Posed; s: Skeleton; n: N; hang: Hang; staff: { stone: V3; foot: V3 } } {
    const t = m.round ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), { q, s, n } = bonesOf(m, t), h = hangsOf(m);
    return { q, s, n, hang: h[Math.min(h.length - 1, Math.round(t / STEP))].seen(clamp(n.charge), clamp(n.open)), staff: staffOf(s, n.slide) };
  }
  return { at, H, F, G, L, R, toes, move, bonesOf, poseAt, mageAt };
}
/** Where the staff's stone and its foot are. */
export const staffOf = (s: Skeleton, slide: number): { stone: V3; foot: V3 } => ({ stone: add(s.handR, mul(s.point, STAFF.up + slide)), foot: add(s.handR, mul(s.point, -(STAFF.down - slide))) });
export { about, add, len, mul, norm, solve, standing, sub };
