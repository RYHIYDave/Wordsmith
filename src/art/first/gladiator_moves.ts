// THE GLADIATOR'S PLAIN CHAIN, NEW: a LINE, a WALL and a WHEEL. Poses of his bones, thirty pictures a second; each blow begins where the one before it ended.
//   ONE, THE LINE    a lunge from behind the shield: from the toe of his back foot to the point of the blade he is one straight line. Lands at 5 of 15.
//   TWO, THE WALL    the shield, coiled over his right hip, smashed out to his left with hips and shoulders: whoever stood there is aside. Lands at 5 of 16.
//   THREE, THE WHEEL he goes on the way the shield went, once round on the ball of his left foot, his back to the foe, stamps the right foot down before him, and the blade comes last, over the head and
//                    over the shield's rim. And then he opens his arms to them. Lands at 8 of 22.
// Counts, times and landings are the ones he had (src/art/heroes6/gladiator_moves.ts); no pose of it is. Lengths are written for a man of 53 dots and grow with his build (`U`).
import { solve } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';
import { GF_BODY as BUILD, GF_REST, gfPosed as posed } from './gladiator_bones';
import type { GfBones, GfPosed } from './gladiator_bones';

/** A pose of his blows: the bones', and which foot stands still while he turns on it (1 the left, -1 the right, 0 none). */
export interface GBones extends GfBones { pin: number }
export const REST: GBones = { ...GF_REST, pin: 0 };
export const FPS = 30, U = BUILD.tall / 53;
type P = Partial<GBones>;
export interface Key { f: number; p: P; /** arrives at speed (a blow): not flattened here */ through?: boolean }
export interface Move { keys: readonly Key[]; rest: GBones; n: number; hit?: number; loop?: boolean; /** how far over the floor one round of it carries him, tiles */ stride?: number }
/** Those that do not go smoothly: as the earlier key has it. */
const STEPS = new Set(['shield', 'helm', 'pin', 'lhIn', 'rhIn', 'prop', 'stow', 'laidSword', 'laidShield']);
const LONG = /^(p[xyz]|[lr][hf][xyz]|o[xyz]|tz)$/;
const grown = (p: P): P => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, LONG.test(k) ? (v as number) * U : v])) as P;

/** A hand given from its shoulder along the figure's own axes (1), said in the chest's own space, so that it goes with the chest between two keys. */
function inChest(q: GBones): GBones {
  if (!q.lhIn && !q.rhIn) return q;
  const s = solve(BUILD, q as Posed), out = { ...q };
  const of = (h: V3, a: V3): V3 => [0, 1, 2].map((i) => (h[0] - a[0]) * s.chest[i][0] + (h[1] - a[1]) * s.chest[i][1] + (h[2] - a[2]) * s.chest[i][2]) as unknown as V3;
  if (q.lhIn) { [out.lhx, out.lhy, out.lhz] = of(s.handL, s.shoulderL); out.lhIn = 0; }
  if (q.rhIn) { [out.rhx, out.rhy, out.rhz] = of(s.handR, s.shoulderR); out.rhIn = 0; }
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
  let i = 0;
  while (i < n - 2 && f >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = (f - T[i]) / h, out: Record<string, number> = { ...Q[i] };
  for (const k of Object.keys(tan)) {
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
  const q = rawAt(m, f);
  if (m.loop) return q;
  const p = pins(m), g = Math.max(0, Math.min(m.n, f)), i = Math.floor(g), j = Math.min(m.n, i + 1), u = g - i;
  return { ...q, ox: q.ox + p[i][0] * (1 - u) + p[j][0] * u, oy: q.oy + p[i][1] * (1 - u) + p[j][1] * u };
}
export const poseAt = (m: Move, f: number): GfPosed => posed(at(m, f));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
const mv = (n: number, keys: Key[], hit?: number): Move => ({ rest: REST, keys, n, hit });
/** (a hand is said from its shoulder along his own axes) */
const k = (f: number, p: P, through = false): Key => ({ f, p: { ...('lhx' in p ? { lhIn: 1 as const } : {}), ...('rhx' in p ? { rhIn: 1 as const } : {}), ...p }, through });

/** After the first: he has come up out of the lunge, the right shoulder and the right foot still forward, the blade before him, the shield arm swinging back in. */
const T1: P = { px: 4, py: 0, pz: -6.5, yaw: 18, pitch: 4, roll: 0, twist: 16, bend: 4, side: 0, faceTurn: 0, faceUp: 2, lhx: 4, lhy: 12, lhz: -7, le: 0, sAz: 62, sEl: 10, rhx: 14, rhy: -1, rhz: -5, re: 10, wAz: 6, wEl: 10, rfx: 13, rfy: -6.5, rft: -4, lfx: -9, lfy: 7, lft: 44, lfp: 8, lfz: 0.8, rk: -2, lk: 32 };
/** After the second: turned open to his left, the shield far out there, the sword high behind his head, the weight on the left foot, the right heel already up. */
const T2: P = { px: 6, py: 2.5, pz: -7.5, yaw: 36, pitch: 3, roll: 0, twist: 32, bend: -6, side: -10, faceTurn: 2, faceUp: 2, lhx: 1, lhy: 19, lhz: -3, le: 10, sAz: 88, sEl: 6, rhx: -1, rhy: -17, rhz: 9, re: 0, wAz: -140, wEl: 40, lfx: 13, lfy: 6.5, lft: 34, rfx: -10, rfy: -7.5, rft: -20, rfp: 26, rfz: 2.4, lk: 34, rk: -14 };

/** ONE, THE LINE. */
const TAP1 = mv(15, [
  k(0, {}),
  // (down onto the left leg, the right shoulder all the way back, the point laid at them over the rim; the right foot is off the floor)
  k(4, { px: -9, py: 0.5, pz: -10, yaw: -44, pitch: -6, roll: 0, twist: -44, bend: 6, side: 8, faceTurn: 0, faceUp: 0, lhx: 13, lhy: 2, lhz: -4, le: 20, sAz: 2, sEl: 8, rhx: -14, rhy: -4, rhz: 3, re: 60, wAz: 0, wEl: 4, rfx: 4, rfy: -5, rfz: 6, rfp: -22, rft: -8, lfx: -9, lfy: 5, lft: 30, lk: 26, rk: -8 }),
  // (hips, shoulder, arm, blade: one line from the toe behind him to the point)
  k(5, { px: 13, py: 0, pz: -14, yaw: 42, pitch: 22, roll: 0, twist: 32, bend: 14, side: 0, faceTurn: 0, faceUp: 0, lhx: -11, lhy: 13, lhz: 0, le: 0, sAz: 132, sEl: 10, rhx: 20.4, rhy: 3, rhz: 0.6, re: 0, wAz: 0, wEl: 0, rfx: 27, rfy: -9.5, rft: -6, lfx: -14, lfy: 10, lft: 56, lfp: 40, lfz: 3.6, rk: 0, lk: 26 }, true),
  k(7, { px: 15, py: 0, pz: -15, yaw: 46, pitch: 24, roll: 0, twist: 36, bend: 15, side: 0, faceTurn: 0, faceUp: 0, lhx: -13, lhy: 12, lhz: 2, le: 0, sAz: 142, sEl: 12, rhx: 20.4, rhy: 3.6, rhz: 0, re: 0, wAz: 2, wEl: -1, rfx: 27, rfy: -9.5, rft: -6, lfx: -13, lfy: 10, lft: 58, lfp: 44, lfz: 4.2, rk: 0, lk: 26 }),
  // (a push off the front foot, and he is up behind his blade again)
  k(11, { ...T1, px: 6, pz: -9, rfx: 18, rfz: 2.6, rfp: -14, lfx: -10, lfp: 20, lfz: 2 }, true),
  k(15, T1),
], 5);
/** TWO, THE WALL. */
const TAP2 = mv(16, [
  k(0, T1),
  // (the feet change; coiled the other way: the shield hugged over his right hip, the left shoulder at them, the blade drawn back behind him)
  k(4, { px: -15, py: -1, pz: -13, yaw: -66, pitch: 10, roll: 0, twist: -52, bend: 20, side: 4, faceTurn: 0, faceUp: 6, lhx: -13, lhy: -11, lhz: -12, le: 0, sAz: -100, sEl: -14, rhx: -12, rhy: -4, rhz: 6, re: 30, wAz: -188, wEl: 20, lfx: 2, lfy: 4, lfz: 7, lfp: -10, lft: -20, rfx: -10, rfy: -6, rft: -72, lk: -12, rk: -62 }),
  // (it hits before him: the forearm across his breast behind it, the shoulder behind that, the whole of him behind the shoulder)
  k(5, { px: 20, py: 0, pz: -11, yaw: -10, pitch: 20, roll: 0, twist: -8, bend: 14, side: 0, faceTurn: 0, faceUp: 0, lhx: 15, lhy: -3, lhz: 3, le: 74, sAz: 20, sEl: 8, rhx: -14, rhy: -9, rhz: 2, re: 20, wAz: -176, wEl: 16, lfx: 29, lfy: 9.5, lft: 8, rfx: -14, rfy: -10, rft: -40, rfp: 44, rfz: 4, lk: 8, rk: -20 }, true),
  // (and goes on, out to his left, to the end of the arm, and tears his chest open after it)
  k(9, { px: 18, py: 4, pz: -10, yaw: 42, pitch: 6, roll: 0, twist: 44, bend: -6, side: -14, faceTurn: 0, faceUp: 0, lhx: 4, lhy: 20, lhz: 3, le: 20, sAz: 100, sEl: 2, rhx: -2, rhy: -17, rhz: 7, re: 0, wAz: -150, wEl: 30, lfx: 29, lfy: 9.5, lft: 30, rfx: -13, rfy: -10, rft: -16, rfp: 48, rfz: 4.4, lk: 30, rk: -6 }, true),
  k(12, { ...T2, px: 8.5, lfx: 18, lfz: 1.6, lfp: -10 }, true),
  k(16, T2),
], 5);
/** THREE, THE WHEEL. How far he has gone round is said on its own (`spin`), so that hips, chest and arm come one after the other inside it. */
const TAP3 = mv(22, [
  k(0, { ...T2, pin: 1 }, true),
  // (round on the left foot: the right one leaves the floor, the shield leads, the blade is left behind)
  k(3, { pin: 1, spin: 104.0, px: 12, py: 1, pz: -9, yaw: 20, pitch: 8, twist: 26, bend: 6, side: -8, faceTurn: 66, faceUp: 0, lhx: 7, lhy: 16, lhz: -4, le: 10, sAz: 64, sEl: 8, rhx: -5, rhy: -15, rhz: 9, re: 30, wAz: -168, wEl: 4, lfx: 14, lfy: 5, lft: 10, rfx: 4, rfy: -13, rfz: 8, rft: -20, rfp: 34, lk: 16, rk: -10 }, true),
  // (his back to them, off the floor, wound up tight, the blade hanging down behind his shoulders: this is what it comes from)
  k(5, { pin: 1, spin: 205.0, oz: 3, px: 12.6, py: 1, pz: -5.6, yaw: 0, pitch: -2, roll: 0, twist: -10, bend: -12, side: -5, faceTurn: 72, faceUp: 5, lhx: 11, lhy: 9, lhz: -2, le: 16, sAz: 28, sEl: 11, rhx: -8, rhy: -10, rhz: 13, re: 56, wAz: -176, wEl: -20, lfx: 13, lfy: 3.4, lft: 3, lfp: 22, lfz: 1.2, rfx: 9, rfy: -12, rfz: 11, rft: -14, rfp: 34, lk: 9, rk: -8 }, true),
  k(6, { pin: 1, spin: 236.0, oz: 5, px: 12, py: 1, pz: -4, yaw: -14, pitch: -6, twist: -26, bend: -20, side: -4, faceTurn: 74, faceUp: 8, lhx: 14, lhy: 4, lhz: -1, le: 20, sAz: 10, sEl: 12, rhx: -7, rhy: -6, rhz: 15, re: 70, wAz: -178, wEl: -40, lfx: 13, lfy: 3, lft: 0, lfp: 34, lfz: 2, rfx: 12, rfy: -11, rfz: 12, rft: -10, rfp: 34, lk: 6, rk: -6 }, true),
  k(7, { pin: 1, spin: 316, oz: 6, px: 11, py: 1, pz: -3, yaw: 0, pitch: 0, twist: 2, bend: -14, side: 0, faceTurn: 38, faceUp: 4, lhx: 9, lhy: 12, lhz: -3, le: 10, sAz: 50, sEl: 10, rhx: -2, rhy: -3, rhz: 20, re: 50, wAz: -178, wEl: 40, lfx: 13, lfy: 4, lft: 14, lfp: 40, lfz: 3, rfx: 18, rfy: -9, rfz: 9, rft: 0, rfp: -8, lk: 14, rk: 0 }, true),
  // (the foot stamps down, all of him over it, and the blade is there: over the rim)
  k(8, { pin: 1, spin: 360, px: 17, py: -1, pz: -16, yaw: 26, pitch: 22, twist: 34, bend: 26, side: 8, faceTurn: 0, faceUp: 2, lhx: -9, lhy: 15, lhz: 7, le: 0, sAz: 122, sEl: 8, rhx: 16.5, rhy: 4, rhz: -1.5, re: 30, wAz: 2, wEl: -17, lfx: 13, lfy: 8, lft: 36, lfp: 52, lfz: 4.6, rfx: 31, rfy: -11, rfz: 0, rft: 2, rfp: 0, lk: 26, rk: 2 }, true),
  // (and drags him on, down past his left knee)
  k(10, { spin: 360, px: 18, py: 1, pz: -18, yaw: 44, pitch: 26, twist: 48, bend: 28, side: 4, faceTurn: 0, faceUp: 6, lhx: -12, lhy: 13, lhz: 9, le: 0, sAz: 146, sEl: 4, rhx: 2, rhy: 14, rhz: -13, re: 20, wAz: 166, wEl: -20, lfx: 13, lfy: 8, lft: 40, lfp: 54, lfz: 5, rfx: 31, rfy: -11, rft: 2, lk: 30, rk: 2 }, true),
  // (off the front foot, up out of it and back, the arms going wide)
  k(12, { spin: 360, px: 12, py: 0, pz: -9, yaw: 16, pitch: 8, twist: 10, bend: 2, side: 4, faceTurn: -4, faceUp: 10, lhx: -4, lhy: 19, lhz: 5, le: 4, sAz: 92, sEl: 10, rhx: 18, rhy: -3, rhz: -9, re: 14, wAz: 10, wEl: -10, lfx: 9, lfy: 5, lft: 24, lfp: 20, lfz: 1.6, rfx: 15, rfy: -9, rfz: 5, rfp: 20, rft: -24, lk: 20, rk: -20 }, true),
  // (and there he is)
  k(14, { spin: 360, px: 2, py: -1, pz: -3, yaw: 4, pitch: -6, twist: -16, bend: -16, side: 1, faceTurn: -10, faceUp: 18, lhx: 4, lhy: 18, lhz: 1, le: 10, sAz: 48, sEl: 14, rhx: 6, rhy: -18, rhz: 3, re: 10, wAz: -66, wEl: 24, lfx: -1, lfy: 8.5, lft: 34, rfx: 4, rfy: -8, rfz: 1.5, rfp: -10, rft: -20, lk: 30, rk: -18 }, true),
  k(16, { spin: 360, px: 0, py: -1, pz: -1.6, yaw: 6, pitch: -9, twist: -18, bend: -21, side: 0, faceTurn: -22, faceUp: 25, lhx: 3, lhy: 18, lhz: 3, le: 10, sAz: 50, sEl: 18, rhx: 2, rhy: -16, rhz: 12, re: 10, wAz: -80, wEl: 50, lfx: -6, lfy: 9.5, lft: 36, rfx: 5, rfy: -9, rft: -18, lk: 32, rk: -16 }),
  k(18, { spin: 360, px: 0, py: -1, pz: -1.4, yaw: 6, pitch: -9, twist: -18, bend: -21, side: 0, faceTurn: -26, faceUp: 26, lhx: 3, lhy: 18, lhz: 3.6, le: 10, sAz: 50, sEl: 18, rhx: 2, rhy: -16, rhz: 12.5, re: 10, wAz: -82, wEl: 54, lfx: -6, lfy: 9.5, lft: 36, rfx: 5, rfy: -9, rft: -18, lk: 32, rk: -16 }),
  k(22, { spin: 360 }),
], 8);
/** Home again, when no other blow follows. */
const HOME1 = mv(8, [k(0, T1), k(8, {})]), HOME2 = mv(8, [k(0, T2), k(8, {})]);
/** (HOW HE STANDS AND RUNS is the figure's; until it is there: he breathes, and a plain run.) STAND_IN */
const STAND: Move = { rest: REST, n: 60, loop: true, keys: [k(0, {}), k(30, { pz: REST.pz / U + 0.8, px: 0.6 }), k(60, {})] };
const RUN: Move = { rest: REST, n: 16, loop: true, keys: Array.from({ length: 17 }, (_, i): Key => { const c = Math.cos((i / 16) * 2 * Math.PI), s = Math.sin((i / 16) * 2 * Math.PI); return k(i, { px: 2, pz: -4 + 1.5 * Math.cos((i / 8) * 2 * Math.PI), yaw: -8 * c, twist: 14 * c, pitch: 12, bend: 2, side: 0, roll: 0, lfx: 15 * c, lfz: 5 * Math.max(0, -s), lfy: 2, lft: 4, lfp: c < 0 ? 40 : 0, lk: 4, rfx: -15 * c, rfz: 5 * Math.max(0, s), rfy: -2, rft: -4, rfp: c > 0 ? 40 : 0, rk: -4, lhx: 6 - 4 * c, lhy: 8, lhz: -10, rhx: 2 + 5 * c, rhy: -8, rhz: -13, wAz: -20, wEl: 10 }, true); }) };
export const MOVES: Record<string, Move> = { stand: STAND, run: RUN, tap1: TAP1, tap2: TAP2, tap3: TAP3, tap1_home: HOME1, tap2_home: HOME2 };
export type { Bones };
