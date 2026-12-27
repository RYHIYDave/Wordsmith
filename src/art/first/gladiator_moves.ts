// THE GLADIATOR'S PLAIN CHAIN, NEW: a LINE, a WALL and a WHEEL. Poses of his bones, thirty pictures a second; each blow begins where the one before it ended.
//   ONE, THE LINE    a lunge from behind the shield: from the toe of his back foot to the point of the blade he is one straight line. Lands at 5 of 15.
//   TWO, THE WALL    the shield, coiled over his right hip, smashed out to his left with hips and shoulders: whoever stood there is aside. Lands at 5 of 16.
//   THREE, THE WHEEL he goes on the way the shield went, once round on the ball of his left foot, his back to the foe, stamps the right foot down before him, and the blade comes last, over the head and
//                    over the shield's rim. And then he opens his arms to them. Lands at 8 of 22.
// Counts, times and landings are the ones he had (src/art/heroes6/gladiator_moves.ts); no pose of it is. Lengths are written for a man of 53 dots and grow with his build (`U`).
import { solve } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';
import { BASE, BUILD, posed } from '../../../tools/first/gladiator_stand_in';
import type { GBones } from '../../../tools/first/gladiator_stand_in';

export type GPosed = ReturnType<typeof posed>;
export const FPS = 30, U = BUILD.tall / 53;
type P = Partial<GBones>;
export interface Key { f: number; p: P; /** arrives at speed (a blow): not flattened here */ through?: boolean }
export interface Move { keys: readonly Key[]; rest: GBones; n: number; hit?: number; loop?: boolean }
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
export const poseAt = (m: Move, f: number): GPosed => posed(at(m, f));

// ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** HIS STANCE, until the figure's own is there: wide on both feet, the shield foot out, chest up, the shield at his side with its face to the foe, the blade out and low on the other side. */
export const REST: GBones = { ...BASE, ...grown({
  px: -1, py: -0.6, pz: -4, yaw: -24, pitch: 0, twist: 2, bend: -5, side: 0, faceTurn: 0, faceUp: 6, faceTilt: 0,
  lhIn: 1, lhx: 11, lhy: 3, lhz: -9, le: 14, sAz: 10, sEl: 8, rhIn: 1, rhx: 1, rhy: -9, rhz: -13, re: 0, wAz: -34, wEl: 16, wRoll: 0,
  lfx: 9, lfy: 3.4, lft: 10, rfx: -8, rfy: -4.4, rft: -52, lk: 8, rk: -42,
}) };
const mv = (n: number, keys: Key[], hit?: number): Move => ({ rest: REST, keys, n, hit });
const k = (f: number, p: P, through = false): Key => ({ f, p, through });

/** After the first: he has come up out of the lunge, the right shoulder still forward, the blade before him, the shield arm swinging back in. */
const T1: P = { px: 5, py: 0, pz: -7, yaw: 14, pitch: 4, twist: 14, bend: 4, side: 0, faceTurn: 0, faceUp: 2, lhx: 5, lhy: 11, lhz: -6, le: 0, sAz: 58, sEl: 12, rhx: 14, rhy: -1, rhz: -5, re: 10, wAz: 6, wEl: 10, lfx: 14, lfy: 4, lft: 6, rfx: -9, rfy: -5, rft: -40, rfp: 8, rfz: 0.8, lk: 8, rk: -30 };
/** After the second: turned open to his left, the shield far out there, the sword high behind his head, the weight on the left foot, the right heel already up. */
const T2: P = { px: 7, py: 2.5, pz: -7.5, yaw: 36, pitch: 3, twist: 32, bend: -6, side: -10, faceTurn: 2, faceUp: 2, lhx: 1, lhy: 19, lhz: -3, le: 10, sAz: 88, sEl: 6, rhx: -8, rhy: -9, rhz: 9, re: 40, wAz: 168, wEl: 26, lfx: 14, lfy: 5, lft: 34, rfx: -10, rfy: -6, rft: -20, rfp: 26, rfz: 2.4, lk: 34, rk: -14 };

/** ONE, THE LINE. */
const TAP1 = mv(15, [
  k(0, {}),
  // (down onto the back leg, the right shoulder all the way back, the point laid at them over the rim; the front foot is off the floor)
  k(4, { px: -10, py: -1, pz: -10, yaw: -58, pitch: -6, twist: -38, bend: 6, side: 8, faceTurn: 0, faceUp: 0, lhx: 13, lhy: 2, lhz: -4, le: 20, sAz: 2, sEl: 8, rhx: -14, rhy: -4, rhz: 3, re: 60, wAz: 0, wEl: 4, lfx: 8, lfy: 3.4, lfz: 5.5, lfp: -22, lft: 4, rfx: -10, rfy: -4, rft: -64, lk: 4, rk: -56 }),
  // (hips, shoulder, arm, blade: one line from the toe behind him to the point)
  k(5, { px: 13, py: 0, pz: -14, yaw: 34, pitch: 20, twist: 36, bend: 14, side: 0, faceTurn: 0, faceUp: 0, lhx: -10, lhy: 13, lhz: -2, le: 0, sAz: 128, sEl: 10, rhx: 20.4, rhy: 3, rhz: 0.6, re: 0, wAz: 0, wEl: 0, lfx: 25, lfy: 5, lft: 2, rfx: -15, rfy: -5, rft: -26, rfp: 44, rfz: 4, lk: 4, rk: -8 }, true),
  k(7, { px: 15, py: 0, pz: -15, yaw: 38, pitch: 22, twist: 40, bend: 15, side: 0, faceTurn: 0, faceUp: 0, lhx: -12, lhy: 12, lhz: 0, le: 0, sAz: 140, sEl: 12, rhx: 20.4, rhy: 3.6, rhz: 0, re: 0, wAz: 2, wEl: -1, lfx: 25, lfy: 5, lft: 2, rfx: -14, rfy: -5, rft: -24, rfp: 48, rfz: 4.6, lk: 4, rk: -6 }),
  // (a push off the front foot, and he is up behind his blade again)
  k(11, { ...T1, px: 6, pz: -10, lfx: 18, lfz: 2.6, lfp: -14, rfx: -10, rfp: 20, rfz: 2 }, true),
  k(15, T1),
], 5);
/** TWO, THE WALL. */
const TAP2 = mv(16, [
  k(0, T1),
  // (coiled the other way: the shield hugged over his right hip, the left shoulder at them, the blade drawn back behind him)
  k(4, { px: -4, py: -1.5, pz: -12, yaw: -56, pitch: 8, twist: -46, bend: 16, side: 4, faceTurn: 0, faceUp: 4, lhx: 5, lhy: -13, lhz: -8, le: 0, sAz: -40, sEl: 8, rhx: -13, rhy: -8, rhz: -4, re: 10, wAz: -166, wEl: 12, lfx: 10, lfy: 4, lfz: 4, lfp: -18, lft: -8, rfx: -9, rfy: -5, rft: -64, lk: -4, rk: -54 }),
  // (it hits before him: the forearm across his breast behind it, the shoulder behind that, the whole of him behind the shoulder)
  k(5, { px: 13, py: 0, pz: -11, yaw: -14, pitch: 18, twist: -10, bend: 14, side: 0, faceTurn: 0, faceUp: 0, lhx: 15, lhy: -7, lhz: 1, le: 74, sAz: 0, sEl: 6, rhx: -14, rhy: -9, rhz: 2, re: 20, wAz: -172, wEl: 16, lfx: 23, lfy: 6, lft: 8, rfx: -13, rfy: -6, rft: -40, rfp: 40, rfz: 3.6, lk: 8, rk: -20 }, true),
  // (and goes on, out to his left, to the end of the arm, and tears his chest open after it)
  k(7, { px: 14, py: 4, pz: -10, yaw: 42, pitch: 6, twist: 44, bend: -6, side: -14, faceTurn: 0, faceUp: 0, lhx: 2, lhy: 20, lhz: 3, le: 20, sAz: 84, sEl: 2, rhx: -10, rhy: -10, rhz: 7, re: 40, wAz: 170, wEl: 22, lfx: 23, lfy: 6, lft: 30, rfx: -12, rfy: -7, rft: -16, rfp: 46, rfz: 4.2, lk: 30, rk: -6 }, true),
  k(11, { ...T2, px: 8.5, lfx: 18, lfz: 1.6, lfp: -10 }, true),
  k(16, T2),
], 5);
/** THREE, THE WHEEL. How far he has gone round is said on its own (`spin`), so that hips, chest and arm come one after the other inside it. */
const TAP3 = mv(22, [
  k(0, { ...T2, pin: 1 }, true),
  // (round on the left foot: the right one leaves the floor, the shield leads, the blade is left behind)
  k(3, { pin: 1, spin: 96, px: 12, py: 1, pz: -9, yaw: 20, pitch: 8, twist: 26, bend: 6, side: -8, faceTurn: 66, faceUp: 0, lhx: 7, lhy: 16, lhz: -4, le: 10, sAz: 64, sEl: 8, rhx: -11, rhy: -10, rhz: 7, re: 40, wAz: 178, wEl: 20, lfx: 14, lfy: 5, lft: 10, rfx: 4, rfy: -13, rfz: 8, rft: -20, rfp: 34, lk: 16, rk: -10 }, true),
  // (his back to them, off the floor, wound up tight, the blade hanging down behind his shoulders: this is what it comes from)
  k(6, { pin: 1, spin: 244, oz: 5, px: 13, py: 1, pz: -4, yaw: -10, pitch: -4, twist: -20, bend: -18, side: -4, faceTurn: 74, faceUp: 8, lhx: 14, lhy: 4, lhz: -1, le: 20, sAz: 10, sEl: 12, rhx: -6, rhy: -5, rhz: 17, re: 70, wAz: -178, wEl: -14, lfx: 14, lfy: 3, lft: 0, lfp: 34, lfz: 2, rfx: 12, rfy: -11, rfz: 12, rft: -10, rfp: 34, lk: 6, rk: -6 }, true),
  k(7, { pin: 1, spin: 322, oz: 6, px: 17, py: 1, pz: -4, yaw: 0, pitch: 2, twist: 2, bend: -10, side: 0, faceTurn: 34, faceUp: 4, lhx: 9, lhy: 12, lhz: -3, le: 10, sAz: 50, sEl: 10, rhx: 0, rhy: -3, rhz: 20, re: 50, wAz: -178, wEl: 44, lfx: 14, lfy: 4, lft: 14, lfp: 40, lfz: 3, rfx: 24, rfy: -9, rfz: 9, rft: 0, rfp: -8, lk: 14, rk: 0 }, true),
  // (the foot stamps down, all of him over it, and the blade is there: over the rim)
  k(8, { pin: 1, spin: 360, px: 23, py: -1, pz: -13, yaw: 26, pitch: 18, twist: 34, bend: 20, side: 8, faceTurn: 0, faceUp: 2, lhx: -8, lhy: 17, lhz: -1, le: 0, sAz: 122, sEl: 8, rhx: 19, rhy: 2, rhz: 3, re: 30, wAz: 2, wEl: -8, lfx: 14, lfy: 5, lft: 36, lfp: 50, lfz: 4.6, rfx: 37, rfy: -8, rfz: 0, rft: 2, rfp: 0, lk: 26, rk: 2 }, true),
  // (and drags him on, down past his left knee)
  k(10, { spin: 360, px: 24.5, py: 1, pz: -16, yaw: 42, pitch: 26, twist: 46, bend: 26, side: 4, faceTurn: 0, faceUp: 6, lhx: -13, lhy: 14, lhz: 6, le: 0, sAz: 146, sEl: 4, rhx: 9, rhy: 11, rhz: -15, re: 20, wAz: 76, wEl: -30, lfx: 14, lfy: 5, lft: 40, lfp: 54, lfz: 5, rfx: 37, rfy: -8, rft: 2, lk: 30, rk: 2 }),
  // (off the front foot, up out of it and back, the arms going wide)
  k(12, { spin: 360, px: 12, py: 0, pz: -6, yaw: 18, pitch: 6, twist: 14, bend: -2, side: 4, faceTurn: -8, faceUp: 12, lhx: -3, lhy: 19, lhz: 4, le: 4, sAz: 92, sEl: 10, rhx: 13, rhy: -8, rhz: -6, re: 14, wAz: -10, wEl: 12, lfx: 11, lfy: 5, lft: 24, lfp: 20, lfz: 1.6, rfx: 14, rfy: -8, rfz: 5, rfp: 20, rft: -24, lk: 20, rk: -20 }, true),
  // (and there he is)
  k(14, { spin: 360, px: 0, py: -1, pz: -2.4, yaw: -10, pitch: -8, twist: -6, bend: -18, side: 3, faceTurn: -20, faceUp: 22, lhx: 4, lhy: 18, lhz: 1, le: 10, sAz: 44, sEl: 14, rhx: 2, rhy: -16, rhz: 10, re: 10, wAz: -82, wEl: 42, lfx: 11, lfy: 5, lft: 16, rfx: -9, rfy: -6, rft: -54, lk: 12, rk: -44 }),
  k(18, { spin: 360, px: -1, py: -1, pz: -1.4, yaw: -10, pitch: -10, twist: -6, bend: -21, side: 3, faceTurn: -26, faceUp: 26, lhx: 3, lhy: 18, lhz: 3, le: 10, sAz: 46, sEl: 18, rhx: 1, rhy: -16.5, rhz: 12.5, re: 10, wAz: -86, wEl: 54, lfx: 11, lfy: 5, lft: 16, rfx: -9, rfy: -6, rft: -54, lk: 12, rk: -44 }),
  k(22, { spin: 360 }),
], 8);
/** Home again, when no other blow follows. */
const HOME1 = mv(8, [k(0, T1), k(8, {})]), HOME2 = mv(8, [k(0, T2), k(8, {})]);
export const MOVES: Record<string, Move> = { tap1: TAP1, tap2: TAP2, tap3: TAP3, tap1_home: HOME1, tap2_home: HOME2 };
export type { Bones };
