// THE GLADIATOR'S MOVES: HOW POSES BECOME PICTURES. A move is a handful of poses of his bones, thirty pictures a second, with a smooth way between them, and a foot that stands still while he turns on it.
// The poses themselves: gladiator_moves.ts (sword and shield), gladiator_two.ts (two swords), gladiator_life.ts (struck, falling, rolling, in town). Lengths in them are written for a man of 53 dots
// and grow with his build (`U`).
import { aimFor, solve } from '../skeleton';
import { hipSword } from './gladiator_hip';
import type { Posed, V3 } from '../skeleton';
import { GF_BODY as BUILD, gfPosed as posed } from './gladiator_bones';
import { GF_STAND } from './gladiator_gait';
import type { GfArms, GfBones, GfPosed } from './gladiator_bones';

/** A pose of his blows: the bones', and which foot stands still while he turns on it (1 the left, -1 the right, 0 none). */
export interface GBones extends GfBones { pin: number; /** the right hand has the hilt of the sword in the loop at his hip (gladiator_hip.ts): where it is and how the sword points is not said but found */ hilt?: number }
/** (a blow begins and ends in the first picture of how he stands) */
export const REST: GBones = { ...GF_STAND.at(0), pin: 0 };
export const FPS = 30, U = BUILD.tall / 53;
type P = Partial<GBones>;
export interface Key { f: number; p: P; /** arrives at speed (a blow): not flattened here */ through?: boolean }
export interface Move { keys: readonly Key[]; rest: GBones; n: number; hit?: number; loop?: boolean; /** two swords: 'two' */ arms?: GfArms; /** how far over the floor one round of it carries him, tiles */ stride?: number;
  /** HE FLOWS (1 January 2027: “Too jumpy”, “Too stiff”): the body does it in order, hips first, the weapon last (`LEAD`); the pictures in which it all comes together: his blows, and what he snatches or lets go. */ order?: readonly number[];
  /** A piece of a longer one, cut out of it: nothing stops where it is cut. */ of?: Move; from?: number;
  /** Its bones said picture by picture, not by keys (a catch laid over a run or a blow). */ bones?: (f: number) => GBones;
  /** What of his is in the air, and what he has of the crowd's, picture by picture (gladiator_arena.ts). */ also?: (p: GfPosed, f: number, m: Move) => GfPosed }
/** HIPS, THEN CHEST, THEN ARM, THEN WEAPON: so many pictures each is ahead of the arm, away from a blow; at the blow itself all are there together. */
const LEAD: Record<string, number> = { px: 1.3, py: 1.3, pz: 1.1, yaw: 1.5, pitch: 1.1, roll: 1.1, twist: 0.7, bend: 0.6, side: 0.6, faceTurn: 0.4, faceUp: 0.4, wAz: -0.8, wEl: -0.8, wRoll: -0.8, lAz: -0.8, lEl: -0.8, lRoll: -0.8, sAz: -0.5, sEl: -0.5 };
const apart = (m: Move, f: number): number => { let w = 1; for (const h of m.order ?? []) { const d = f - h; w = Math.min(w, d <= 0 ? (-d - 2) / 4 : (d - 1) / 4); } return Math.max(0, w) * Math.min(1, Math.max(0, f) / 3, Math.max(0, m.n - f) / 3); };
/** Those that do not go smoothly: as the earlier key has it. */
const STEPS = new Set(['shield', 'helm', 'pin', 'hilt', 'lhIn', 'rhIn', 'prop', 'stow', 'laidSword', 'laidShield']);
const LONG = /^(p[xyz]|[lr][hf][xyz]|o[xyz]|tz)$/;
const grown = (p: P): P => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, LONG.test(k) ? (v as number) * U : v])) as P;

/** A hand given from its shoulder along the figure's own axes (1), said in the chest's own space, so that it goes with the chest between two keys. */
function inChest(q: GBones): GBones {
  if (!q.lhIn && !q.rhIn && !q.hilt) return q;
  const s = solve(BUILD, q as Posed), out = { ...q };
  const of = (h: V3, a: V3): V3 => [0, 1, 2].map((i) => (h[0] - a[0]) * s.chest[i][0] + (h[1] - a[1]) * s.chest[i][1] + (h[2] - a[2]) * s.chest[i][2]) as unknown as V3;
  if (q.lhIn) { [out.lhx, out.lhy, out.lhz] = of(s.handL, s.shoulderL); out.lhIn = 0; }
  if (q.rhIn) { [out.rhx, out.rhy, out.rhz] = of(s.handR, s.shoulderR); out.rhIn = 0; }
  if (q.hilt) {
    const w = hipSword(s), a = aimFor(w.way, w.edge);
    [out.rhx, out.rhy, out.rhz] = of(w.fist, s.shoulderR); out.rhIn = 0;
    // (the turn nearest to what the pose says)
    out.wAz = a.wAz + 360 * Math.round((q.wAz - a.wAz) / 360); out.wEl = a.wEl; out.wRoll = a.wRoll + 360 * Math.round(-a.wRoll / 360);
  }
  return out;
}
interface Laid { P: Record<string, number>[]; T: number[]; tan: Record<string, number[]> }
const LAID = new WeakMap<Move, Laid>();
function laid(m: Move): Laid {
  const have = LAID.get(m);
  if (have) return have;
  const Q = m.keys.map((k) => inChest({ ...m.rest, ...grown(k.p) }) as unknown as Record<string, number>), T = m.keys.map((k) => k.f), n = Q.length, tan: Record<string, number[]> = {};
  for (const f of new Set(Q.flatMap((q) => Object.keys(q)))) {
    if (STEPS.has(f)) continue;
    const y = Q.map((q) => q[f] ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / (T[i + 1] - T[i]));
    const t = y.map((_, i) => {
      const a = i ? d[i - 1] : m.loop ? d[n - 2] : NaN, b = i < n - 1 ? d[i] : m.loop ? d[0] : NaN;
      if (a !== a || b !== b) return m.keys[i].through ? (a !== a ? b : a) : 0;
      if (a * b <= 0) return 0;
      return m.keys[i].through ? Math.sign(a) * Math.min(3 * Math.min(Math.abs(a), Math.abs(b)), Math.max(Math.abs(a), Math.abs(b))) : (2 * a * b) / (a + b);
    });
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / d[i], b = t[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const k = 3 / Math.sqrt(r); t[i] = k * a * d[i]; t[i + 1] = k * b * d[i]; }
    }
    tan[f] = t;
  }
  const L = { P: Q, T, tan };
  LAID.set(m, L);
  return L;
}
function rawAt(m: Move, f: number): GBones {
  const { P: Q, T, tan } = laid(m), n = Q.length;
  if (m.loop) f = T[0] + ((((f - T[0]) % (T[n - 1] - T[0])) + (T[n - 1] - T[0])) % (T[n - 1] - T[0]));
  f = Math.max(T[0], Math.min(T[n - 1], f));
  if (f >= T[n - 1]) return { ...Q[n - 1] } as unknown as GBones;
  const span = (g: number): number => { let j = 0; while (j < n - 2 && g >= T[j + 1]) j++; return j; }, i0 = span(f), out: Record<string, number> = { ...Q[i0] }, w = m.order ? apart(m, f) : 0;
  for (const k of Object.keys(tan)) {
    const g = w && LEAD[k] ? Math.max(T[0], Math.min(T[n - 1], f + LEAD[k] * w)) : f, i = g === f ? i0 : span(g), h = T[i + 1] - T[i], u = (g - T[i]) / h;
    const a = Q[i][k] ?? 0, b = Q[i + 1][k] ?? 0, u2 = u * u, u3 = u2 * u;
    out[k] = a === b ? a : (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * tan[k][i] + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * tan[k][i + 1];
  }
  return out as unknown as GBones;
}
/** THE FOOT THAT STANDS (`pin`: 1 the left, -1 the right): the whole of him is moved so that its ball stays where it is; what that has moved him goes away again over the pictures in which none is pinned. */
const PINS = new WeakMap<Move, V3[]>();
function pins(m: Move): V3[] {
  const have = PINS.get(m);
  if (have) return have;
  const out: V3[] = [], free = Array.from({ length: m.n + 1 }, (_, i) => rawAt(m, i).pin);
  let off: V3 = [0, 0, 0], was: { foot: number; at: V3 } | null = null;
  for (let i = 0; i <= m.n; i++) {
    const q = rawAt(m, i), s = posed(q).s, ball = (k: number): V3 => (k > 0 ? s.toeL : s.toeR);
    if (q.pin) {
      const b = ball(q.pin);
      if (was && was.foot === q.pin) off = [was.at[0] - b[0], was.at[1] - b[1], 0];
      else was = { foot: q.pin, at: [b[0] + off[0], b[1] + off[1], 0] };
    } else {
      was = null;
      let left = 0;
      while (i + left < m.n && !free[i + left]) left++;
      const k = i + left >= m.n ? 1 - 1 / Math.max(1, left) : 1 - 1 / Math.max(3, left);
      off = [off[0] * k, off[1] * k, 0];
    }
    out.push(off);
  }
  PINS.set(m, out);
  return out;
}
export function at(m: Move, f: number): GBones {
  if (m.of) return at(m.of, f + (m.from ?? 0));
  if (m.bones) return m.bones(f);
  const q = rawAt(m, f);
  if (m.loop) return q;
  const p = pins(m), g = Math.max(0, Math.min(m.n, f)), i = Math.floor(g), j = Math.min(m.n, i + 1), u = g - i;
  return { ...q, ox: q.ox + p[i][0] * (1 - u) + p[j][0] * u, oy: q.oy + p[i][1] * (1 - u) + p[j][1] * u };
}
export function poseAt(m: Move, f: number): GfPosed {
  if (m.of) return poseAt(m.of, f + (m.from ?? 0));
  const p = posed(at(m, f), m.arms);
  return m.also ? m.also(p, f, m) : p;
}
/** Pictures `a` to `b` of a longer move, as a move of its own. */
export const piece = (of: Move, a: number, b: number, hit?: number): Move => ({ keys: of.keys, rest: of.rest, arms: of.arms, of, from: a, n: b - a, ...(hit === undefined ? {} : { hit: hit - a }) });

/** (a hand is said from its shoulder along his own axes; `in`: from his chest, as it lies there) */
export const k = (f: number, p: P, through = false): Key => ({ f, p: { ...('lhx' in p ? { lhIn: 1 as const } : {}), ...('rhx' in p ? { rhIn: 1 as const } : {}), ...p }, through });
export const mv = (n: number, keys: Key[], more: Partial<Move> = {}): Move => ({ rest: REST, keys, n, ...more });
export type { P };
