// THE SNOW (a land in pictures only; nothing of the game imports it): what its figures are built with. The same kit as the open dunes'
// monsters' (src/art/desert_kit.ts, branch art/desert-dunes), without its motion: when both are on one branch, one of them can go.
// `f` forward, `l` to its left, `u` up; `yaw` 90 faces right across the screen, 135 up and right, 45 down and right, -45 down and left.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';

export const D = Math.PI / 180;
export const TAU = Math.PI * 2;
export const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
/** SEVEN TONES (snow_light.ts): a list of five and the seven it stands for. Named ones have colours of their own; others go between their own. */
export const SEVEN = { on: false };
const SEVENS = new Map<Ramp, readonly string[]>();
export function ramp7(...c: string[]): Ramp { const five = [c[0], c[1], c[3], c[4], c[6]] as unknown as Ramp; SEVENS.set(five, c); return five; }
export function seven(r: Ramp): readonly string[] {
  let s = SEVENS.get(r);
  if (!s) {
    s = Array.from({ length: 7 }, (_, i) => { const k = (i * 2) / 3, a = Math.min(3, Math.floor(k)), t = k - a; return '#' + [1, 3, 5].map((o) => Math.round(parseInt(r[a].slice(o, o + 2), 16) * (1 - t) + parseInt(r[a + 1].slice(o, o + 2), 16) * t).toString(16).padStart(2, '0')).join(''); });
    SEVENS.set(r, s);
  }
  return s;
}
export const shadeOf = (r: Ramp, k: number): string => (SEVEN.on ? seven(r)[Math.max(0, Math.min(6, Math.round(k * 1.5)))] : r[Math.max(0, Math.min(4, Math.round(k)))]);
export const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const mod = (a: number, n: number): number => ((a % n) + n) % n;

export interface Canvas { w: number; h: number; ax: number; ay: number }

/** A turn and a move of a part of a figure, and the way back. */
export interface Seg { to: (q: V3) => V3; way: (v: V3) => V3; back: (p: V3) => V3 }
export const STILL: Seg = { to: (q) => q, way: (v) => v, back: (p) => p };
/** Turned about `piv`: pitched forward `lean`, leant over to its left `roll`, turned to its left `twist` (degrees), then moved `by`; on `on`. */
export function seg(piv: V3, lean: number, roll: number, twist: number, by: V3 = [0, 0, 0], on: Seg = STILL): Seg {
  const r = (v: V3): V3 => {
    const cl = Math.cos(lean * D);
    const sl = Math.sin(lean * D);
    const cr = Math.cos(roll * D);
    const sr = Math.sin(roll * D);
    const ct = Math.cos(twist * D);
    const st = Math.sin(twist * D);
    const f1 = v[0] * cl + v[2] * sl;
    const u1 = -v[0] * sl + v[2] * cl;
    const l2 = v[1] * cr + u1 * sr;
    const u2 = -v[1] * sr + u1 * cr;
    return [f1 * ct - l2 * st, f1 * st + l2 * ct, u2];
  };
  const X = r([1, 0, 0]);
  const Y = r([0, 1, 0]);
  const Z = r([0, 0, 1]);
  const o = add(piv, by);
  return {
    to: (q) => on.to(add(r(sub(q, piv)), o)),
    way: (v) => on.way(r(v)),
    back: (p) => {
      const v = sub(on.back(p), o);
      return add([dot3(v, X), dot3(v, Y), dot3(v, Z)], piv);
    },
  };
}

/** A joint between two ends of limbs `la` and `lb` long, bent toward `hint` (never stretched: `reach` first). */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  const dir = norm(ab);
  const d = Math.max(Math.abs(la - lb) + 0.5, Math.min(len3(ab), la + lb - 0.3));
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  return add(add(a, mul(dir, x)), mul(norm(sub(hint, mul(dir, dot3(hint, dir)))), h));
}
export function reach(from: V3, to: V3, most: number): V3 {
  const v = sub(to, from);
  const l = len3(v);
  return l <= most ? to : add(from, mul(v, most / l));
}

/** A FIGURE BEING BUILT in its own lengths: the solids of dev/sculpt.ts, placed by a part (`Seg`) and turned to the eye. */
export class Fig {
  readonly F: V3;
  readonly L: V3;
  /** (nothing of it goes under the floor) */
  floor = true;
  constructor(readonly yaw: number, readonly sc: Sculpt = new Sculpt(), readonly k = 1) {
    const a = yaw * D;
    const F0 = norm([1, -1, 0]);
    const L0 = norm([1, 1, 0]);
    this.F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
    this.L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  }
  /** All of it turned and moved as one (a body toppling, a turn in the air); the floor stays the floor. */
  whole: Seg = STILL;
  /** (a way, and a point, of its own lengths as the eye's stage has them) */
  private V = (q: V3): V3 => add(add(mul(this.F, q[0]), mul(this.L, q[1])), [0, 0, q[2]]);
  private X = (v: V3): V3 => mul(this.V(this.whole.way(v)), this.k);
  W = (q: V3): V3 => mul(this.V(this.whole.to(q)), this.k);
  /** A point of it as painted, in its own lengths. */
  own = (h: Hit): V3 => this.whole.back([dot3(h.p, this.F) / this.k, dot3(h.p, this.L) / this.k, h.p[2] / this.k]);
  private more(tag?: string, carve = false): Record<string, unknown> {
    return { tag, carve, cuts: this.floor ? [{ n: [0, 0, -1] as V3, o: 0 }] : undefined };
  }
  cone(m: number, piece: string, a: V3, b: V3, ra: number, rb: number, blend = 1, tag?: string, s: Seg = STILL): void {
    this.sc.cone(m, piece, this.W(s.to(a)), this.W(s.to(b)), ra * this.k, rb * this.k, blend * this.k, this.more(tag));
  }
  ell(m: number, piece: string, c: V3, r: V3, blend = 1, tag?: string, s: Seg = STILL, carve = false): void {
    this.sc.ell(m, piece, this.W(s.to(c)), [this.X(s.way([r[0], 0, 0])), this.X(s.way([0, r[1], 0])), this.X(s.way([0, 0, r[2]]))], blend * this.k, this.more(tag, carve));
  }
  /** (its three half-lengths along ways of their own) */
  boxOn(m: number, piece: string, c: V3, x: V3, y: V3, z: V3, round: number, blend = 0.6, tag?: string): void {
    this.sc.box(m, piece, this.W(c), [this.X(x), this.X(y), this.X(z)], round * this.k, blend * this.k, this.more(tag));
  }
  ellOn(m: number, piece: string, c: V3, x: V3, y: V3, z: V3, blend = 0.6, tag?: string): void {
    this.sc.ell(m, piece, this.W(c), [this.X(x), this.X(y), this.X(z)], blend * this.k, this.more(tag));
  }
  box(m: number, piece: string, c: V3, r: V3, round: number, blend = 0.6, tag?: string, s: Seg = STILL): void {
    this.boxOn(m, piece, s.to(c), s.way([r[0], 0, 0]), s.way([0, r[1], 0]), s.way([0, 0, r[2]]), round, blend, tag);
  }
  tri(m: number, piece: string, a: V3, b: V3, c: V3, thick: number, blend = 0.3, tag?: string, s: Seg = STILL): void {
    this.sc.tri(m, piece, this.W(s.to(a)), this.W(s.to(b)), this.W(s.to(c)), thick * this.k, blend * this.k, this.more(tag));
  }
  mark(p: V3, c: string, w = 1, h = 1, through = 1.5, dx = 0, dy = 0): void {
    this.sc.mark(this.W(p), c, w, h, dx, dy, through);
  }
  /** A ROD THROUGH POINTS, its thickness at each. */
  rod(m: number, piece: string, pts: readonly V3[], r: readonly number[], blend = 0.8, tag?: string): void {
    for (let i = 0; i + 1 < pts.length; i++) this.cone(m, piece, pts[i], pts[i + 1], r[i], r[i + 1], blend, tag);
  }
  /** A STRIP OF CLOTH through points, `wide` across at each along `across`, its end torn into two tongues of unlike length. */
  strip(m: number, piece: string, pts: readonly V3[], wide: readonly number[], across: V3 | readonly V3[], thick = 0.45, torn = 0, tag?: string): void {
    const ac = (i: number): V3 => (Array.isArray(across[0]) ? (across as readonly V3[])[i] : (across as V3));
    const at = (i: number, s: number): V3 => add(pts[i], mul(ac(i), (s * wide[i]) / 2));
    const n = pts.length;
    for (let i = 0; i + 1 < n; i++) {
      this.tri(m, piece, at(i, -1), at(i, 1), at(i + 1, 1), thick, 0.3, tag);
      this.tri(m, piece, at(i, -1), at(i + 1, 1), at(i + 1, -1), thick, 0.3, tag);
    }
    if (torn > 0) {
      const way = norm(sub(pts[n - 1], pts[n - 2]));
      const e = pts[n - 1];
      const A = ac(n - 1);
      const w = wide[n - 1] / 2;
      this.tri(m, piece, add(e, mul(A, -w)), add(e, mul(A, w * 0.1)), add(add(e, mul(A, -w * 0.7)), mul(way, torn)), thick, 0.3, tag);
      this.tri(m, piece, add(e, mul(A, w * 0.1)), add(e, mul(A, w)), add(add(e, mul(A, w * 0.75)), mul(way, torn * 0.55)), thick, 0.3, tag);
    }
  }
  /** A HAND CLOSED ROUND A HAFT (Movement 10): the palm behind it, four fingers over it, the thumb across them. `wrist` to `fist`. */
  hand(m: number, piece: string, wrist: V3, fist: V3, haft: V3, k = 1, haftR = 0.9): void {
    const h = norm(haft);
    // (his palm square to the haft, whatever way his forearm comes to it: the wrist takes the bend)
    const fw = sub(fist, wrist);
    const fa = norm(sub(fw, mul(h, dot3(fw, h))), [0, 0, 1]);
    const side = norm(cross(h, fa), [0, 1, 0]);
    const palm = add(fist, mul(fa, -(haftR + 0.2) * k));
    this.cone(m, piece, wrist, palm, 1.7 * k, 2.0 * k, 0.6);
    this.ellOn(m, piece, palm, mul(fa, 1.5 * k), mul(side, 1.7 * k), mul(h, 2.5 * k), 0.6);
    for (let i = 0; i < 4; i++) {
      const o = mul(h, (i - 1.5) * 1.15 * k);
      const a = add(add(fist, o), add(mul(side, (haftR + 0.8) * k), mul(fa, -0.6 * k)));
      const b = add(add(fist, o), add(mul(fa, (haftR + 0.75) * k), mul(side, 0.4 * k)));
      const c = add(add(fist, o), add(mul(fa, (haftR + 0.2) * k), mul(side, -(haftR + 0.5) * k)));
      this.cone(m, piece, a, b, 0.72 * k, 0.72 * k, 0.15, 'finger');
      this.cone(m, piece, b, c, 0.72 * k, 0.62 * k, 0.15, 'finger');
    }
    this.cone(m, piece, add(palm, mul(h, 2.2 * k)), add(add(fist, mul(h, 1.6 * k)), add(mul(fa, (haftR + 0.3) * k * 0.6), mul(side, -(haftR + 0.5) * k * 0.8))), 0.8 * k, 0.65 * k, 0.2, 'finger');
  }
}

/** A MAN-SHAPED FIGURE'S LENGTHS. */
export interface Frame {
  hipU: number;
  hipOut: number;
  thigh: number;
  shin: number;
  waist: V3;
  shoulder: V3;
  neck: V3;
  armUp: number;
  armFore: number;
}
export interface ManPose {
  /** His pelvis moved; his hips' and his chest's lean forward, roll to his left, turn to his left (degrees). */
  hip: V3;
  hips: V3;
  chest: V3;
  /** His head on his neck: bowed forward, leant, turned. */
  head: V3;
  handR: V3;
  handL: V3;
  /** His ankles; how far each foot is up on its toes (degrees); which way each points (degrees to his left). */
  footR: V3;
  footL: V3;
  toeR?: number;
  toeL?: number;
  outR?: number;
  outL?: number;
  kneeR?: V3;
  kneeL?: V3;
  elbowR?: V3;
  elbowL?: V3;
}
export interface Joints {
  hips: Seg;
  waist: Seg;
  chest: Seg;
  head: Seg;
  arm: Record<'R' | 'L', { top: V3; elbow: V3; fist: V3 }>;
  leg: Record<'R' | 'L', { hip: V3; knee: V3; ankle: V3; toe: number; out: number }>;
}
/** His joints at a pose: each fist and foot brought within his own reach (never a limb stretched). */
export function jointsOf(B: Frame, P: ManPose): Joints {
  const hips = seg([0, 0, B.hipU], P.hips[0], P.hips[1], P.hips[2], P.hip);
  const c = (k: number): V3 => [P.chest[0] * k, P.chest[1] * k, P.chest[2] * k];
  const waist = seg(B.waist, ...c(0.5), [0, 0, 0], hips);
  const chest = seg(B.waist, ...c(1), [0, 0, 0], hips);
  const head = seg(B.neck, P.head[0], P.head[1], P.head[2], [0, 0, 0], chest);
  const arm = {} as Joints['arm'];
  const leg = {} as Joints['leg'];
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1;
    const top = chest.to([B.shoulder[0], y * B.shoulder[1], B.shoulder[2]]);
    const fist = reach(top, s === 'L' ? P.handL : P.handR, B.armUp + B.armFore - 0.4);
    const eh = (s === 'L' ? P.elbowL : P.elbowR) ?? [-0.6, y * 0.6, -0.7];
    arm[s] = { top, fist, elbow: bend(top, fist, B.armUp, B.armFore, eh) };
    const hip = hips.to([0, y * B.hipOut, B.hipU - 1]);
    const ankle = reach(hip, s === 'L' ? P.footL : P.footR, B.thigh + B.shin - 0.4);
    const kh = (s === 'L' ? P.kneeL : P.kneeR) ?? [1, y * 0.35, 0];
    leg[s] = { hip, ankle, knee: bend(hip, ankle, B.thigh, B.shin, kh), toe: (s === 'L' ? P.toeL : P.toeR) ?? 0, out: (s === 'L' ? P.outL : P.outR) ?? y * 14 };
  }
  return { hips, waist, chest, head, arm, leg };
}
/** How far a point is from a rod, and the way out of it. */
export function offRod(p: V3, a: V3, b: V3): { d: number; out: V3 } {
  const ab = sub(b, a);
  const t = clamp01(dot3(sub(p, a), ab) / (dot3(ab, ab) || 1));
  const v = sub(p, add(a, mul(ab, t)));
  return { d: len3(v), out: norm(v, [1, 0, 0]) };
}

/** DRY MUD: how near a point is to a crack between its plates (0 on it), plates about `size` across. */
export function crack(q: V3, size: number): number {
  const p: V3 = [q[0] / size, q[1] / size, q[2] / size];
  const c = [Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])];
  let a = 9;
  let b = 9;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const i = c[0] + x;
    const j = c[1] + y + (c[2] + z) * 37;
    const d = Math.hypot(i + hash(i, j, 1) - p[0], c[1] + y + hash(i, j, 2) - p[1], c[2] + z + hash(i, j, 3) - p[2]);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return (b - a) * size;
}
// ------------------------------------------------------------------------------------------------ MOTION
/** The game's tile in a figure's own lengths. */
export const TILE3 = 39.191835884530846;
export const FPS = 30;
export type Ease = (k: number) => number;
export const smooth: Ease = (k) => clamp01(k) ** 2 * (3 - 2 * clamp01(k));
export const easeOut: Ease = (k) => 1 - (1 - clamp01(k)) ** 3;
export const easeIn: Ease = (k) => clamp01(k) ** 2;
export const linear: Ease = (k) => clamp01(k);
/** Between two poses: every number and every point of them; what is no number is the first's till the second is reached. */
export function mix<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number' && typeof b === 'number') return (a + (b - a) * k) as T;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => mix(v, b[i], k)) as T;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) {
    const o: Record<string, unknown> = {};
    for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) o[n] = mix((a as Record<string, unknown>)[n], (b as Record<string, unknown>)[n], k);
    return o as T;
  }
  return k >= 1 ? b : a;
}
/** Key poses, each said by what is new in it, at frames of the move. */
export type Key<P> = readonly [number, Partial<P>, Ease?];
export function keyed<P>(base: P, keys: readonly Key<P>[]): (f: number) => P {
  let q = base;
  const all = keys.map(([t, p, e]) => ({ t, q: (q = { ...q, ...p }), e: e ?? smooth }));
  return (f) => {
    if (f <= all[0].t) return all[0].q;
    for (let i = 1; i < all.length; i++) if (f <= all[i].t) return mix(all[i - 1].q, all[i].q, all[i].e((f - all[i - 1].t) / (all[i].t - all[i - 1].t)));
    return all[all.length - 1].q;
  };
}
/** A FOOT THAT GRIPS (Movement 8): where it stands, and each step it takes: from one frame to another, to a place, so high. Between its
 *  steps it does not move at all. */
export type Step = readonly [from: number, till: number, to: V3, high?: number];
export function planted(at: V3, steps: readonly Step[]): (f: number) => V3 {
  return (f) => {
    let p = at;
    for (const [a, b, to, high] of steps) {
      if (f >= b) { p = to; continue; }
      if (f > a) {
        const k = (f - a) / (b - a);
        const q = lerp3(p, to, smooth(k));
        return [q[0], q[1], q[2] + Math.sin(k * Math.PI) * (high ?? 5)];
      }
      break;
    }
    return p;
  };
}
/** A foot in a walk at phase `p`: on the floor for `s` of the round, carried back under him at just the pace he goes forward (`go` a
 *  round), then lifted through to the front. How far from under its hip, and how high. */
export function stride(p: number, s: number, go: number, high: number, fling = 0): readonly [number, number, boolean] {
  const k = mod(p, 1);
  const half = (go * s) / 2;
  if (k < s) return [half - go * k, 0, true];
  const q = (k - s) / (1 - s);
  return [-half + 2 * half * smooth(q) - Math.sin(q * TAU) * fling, Math.sin(q * Math.PI) * high, false];
}
/** ONE MOVE OF ONE FIGURE. */
export interface Clip<P> {
  frames: number;
  loop?: boolean;
  /** Its pose at a frame (30 a second). */
  pose: (f: number) => P;
  /** How far the game carries it by then, its own lengths: forward, to its left. */
  carry?: (f: number) => readonly [number, number];
  /** The frame its blow lands on. */
  hit?: number;
}
