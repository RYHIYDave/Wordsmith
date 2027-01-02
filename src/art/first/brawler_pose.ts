// HOW THE BRAWLER'S POSES ARE WRITTEN (his bones: art/first/brawler_bones.ts): each fist where it is wanted on the floor's own measure (forward, left, up) or from its
// shoulder, each elbow the way it points; a move is keys laid on one smooth line that never overshoots; the elbow follows the way it is told at every picture. Along the
// floor a move is written from where he stood when it began: what the rules carry him is taken out at the end, picture by picture, so that a foot that stands, stands.
import { add, dot, elbowFor, mul, norm, solve, sub } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';
import { BR_BODY, BR_STANCE, onBall, posed } from './brawler_bones';
import type { BrPose } from './brawler_bones';

export type P = Partial<BrPose> & { /** how large each fist is drawn (1) */ lBig?: number; rBig?: number };
export interface Hands { L?: V3; R?: V3; /** elbows, along his chest: forward, left, up */ eL?: V3; eR?: V3; /** measured from its own shoulder along his chest, not from the floor */ chest?: boolean | 'L' | 'R';
  /** AN ARM BY ITS TWO BONES, as the floor lies: the way from the shoulder to the elbow, the way from the elbow to the fist (for an elbow that strikes) */ uL?: V3; fL?: V3; uR?: V3; fR?: V3 }
/** One dense set of numbers: hands from their shoulders along his chest, elbows as ways. */
export type Full = Record<string, number>;
const B = BR_BODY;
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp',
  'lRoll', 'rRoll', 'lCock', 'rCock', 'lOpen', 'rOpen', 'lBig', 'rBig', 'eLx', 'eLy', 'eLz', 'eRx', 'eRy', 'eRz'] as const;
const inChest = (v: V3, s: Skeleton): V3 => [dot(v, s.chest[0]), dot(v, s.chest[1]), dot(v, s.chest[2])];
const outChest = (v: V3, s: Skeleton): V3 => add(add(mul(s.chest[0], v[0]), mul(s.chest[1], v[1])), mul(s.chest[2], v[2]));
/** The way an elbow stands off the line from its shoulder to its hand, along his chest. */
function elbowWay(s: Skeleton, left: boolean): V3 {
  const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, d = norm(sub(left ? s.handL : s.handR, sh)), v = sub(el, sh);
  return norm(inChest(sub(v, mul(d, dot(v, d))), s));
}
const G: Full = ((): Full => {
  const s = posed(BR_STANCE), l = inChest(sub(s.handL, s.shoulderL), s), r = inChest(sub(s.handR, s.shoulderR), s), a = elbowWay(s, true), b = elbowWay(s, false), q = BR_STANCE as unknown as Full;
  return { ...Object.fromEntries(FIELDS.map((f) => [f, q[f] ?? 0])), lhx: l[0], lhy: l[1], lhz: l[2], rhx: r[0], rhy: r[1], rhz: r[2], lBig: 1, rBig: 1, eLx: a[0], eLy: a[1], eLz: a[2], eRx: b[0], eRy: b[1], eRz: b[2] };
})();
/** His guard, in these numbers. */
export const GUARD: Full = G;

const bones = (n: Full): Posed => ({ ...BR_STANCE, ...(n as unknown as Bones), lhIn: 0, rhIn: 0 }) as Posed;
/** A pose: his guard (or `from`) and what changes in it. */
export function pose(q: P, w: Hands = {}, from: Full = G): Full {
  const n: Full = { ...from, ...(q as unknown as Full) };
  for (const L of [true, false]) {
    const at = L ? w.L : w.R, e = L ? w.eL : w.eR, k = L ? 'l' : 'r', E = L ? 'eL' : 'eR';
    if (at) {
      const s = solve(B, bones(n)), p = w.chest === true || w.chest === (L ? 'L' : 'R') ? at : inChest(sub(at, L ? s.shoulderL : s.shoulderR), s);
      n[k + 'hx'] = p[0]; n[k + 'hy'] = p[1]; n[k + 'hz'] = p[2];
    }
    const u = L ? w.uL : w.uR, f = L ? w.fL : w.fR;
    if (u && f) {
      const s = solve(B, bones(n)), a = norm(u), h = add(mul(a, B.upperArm), mul(norm(f), B.foreArm)), d = norm(h), p = inChest(h, s), v = norm(inChest(sub(a, mul(d, dot(a, d))), s));
      n[k + 'hx'] = p[0]; n[k + 'hy'] = p[1]; n[k + 'hz'] = p[2]; n[E + 'x'] = v[0]; n[E + 'y'] = v[1]; n[E + 'z'] = v[2];
    }
    if (e) { const v = norm(e); n[E + 'x'] = v[0]; n[E + 'y'] = v[1]; n[E + 'z'] = v[2]; }
  }
  return n;
}
/** The bones of one set of numbers. */
export function bonesOf(n: Full): BrPose & { lBig: number; rBig: number } {
  const q = bones(n), s = solve(B, q), one = (left: boolean): number => {
    const E = left ? 'eL' : 'eR', want = outChest([n[E + 'x'], n[E + 'y'], n[E + 'z']], s), t = { ...q, le: 0, re: 0 } as Posed;
    // (the way asked for as far as the arm allows it; twice, for the body may have pressed it out)
    const a = elbowFor(B, t, left, want, 0), s1 = solve(B, { ...t, [left ? 'le' : 're']: a } as Posed), got = outChest(elbowWay(s1, left), s1), ha = left ? s1.handL : s1.handR, d = norm(sub(ha, left ? s1.shoulderL : s1.shoulderR)), flat = norm(sub(want, mul(d, dot(want, d))));
    if (dot(got, flat) > 0.985) return a;
    const b = a - 14, c = a + 14, fit = (e: number): number => dot(outChest(elbowWay(solve(B, { ...t, [left ? 'le' : 're']: e } as Posed), left), s1), flat), fa = dot(got, flat), fb = fit(b), fc = fit(c);
    if (fb <= fa && fc <= fa) return a;
    const way = fb > fc ? -1 : 1;
    let best = a, k = fa;
    for (let e = 14; e <= 180; e += 14) { const v = fit(a + way * e); if (v < k - 0.02) break; if (v > k) { k = v; best = a + way * e; } }
    return best;
  };
  return { ...(q as unknown as BrPose), le: one(true), re: one(false), lBig: n.lBig, rBig: n.rBig };
}
/** A foot by its ball: where it is (forward, left, how high off the floor), how far its heel is up, the way its toes look, the way its knee looks and how far up. */
export const L = (x: number, y: number, z = 0, heel = 0, toes = 20, knee = 20, kneeUp = 0): P => ({ lfx: x, lfy: y - B.stance, lfz: z + (heel > 0 ? onBall(heel) : 0), lfp: heel, lft: toes, lk: knee, lkUp: kneeUp });
export const R = (x: number, y: number, z = 0, heel = 0, toes = -20, knee = -20, kneeUp = 0): P => ({ rfx: x, rfy: y + B.stance, rfz: z + (heel > 0 ? onBall(heel) : 0), rfp: heel, rft: toes, rk: knee, rkUp: kneeUp });

export interface K { f: number; q: Full }
/** All numbers of a move at a picture `f` (whole or not). */
export function between(keys: readonly K[], f: number): Full {
  const n = keys.length, T = keys.map((k) => k.f);
  if (f <= T[0]) return keys[0].q;
  if (f >= T[n - 1]) return keys[n - 1].q;
  let i = 0;
  while (i < n - 2 && f > T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = (f - T[i]) / h, a = 2 * u ** 3 - 3 * u ** 2 + 1, b = u ** 3 - 2 * u ** 2 + u, c = -2 * u ** 3 + 3 * u ** 2, e = u ** 3 - u ** 2, out: Full = {};
  const slope = (x: string, j: number): number => {
    // (monotone: a number that turns at a key rests there; one that goes on goes through)
    if (j <= 0 || j >= n - 1) return 0;
    const h0 = T[j] - T[j - 1], h1 = T[j + 1] - T[j], d0 = (keys[j].q[x] - keys[j - 1].q[x]) / h0, d1 = (keys[j + 1].q[x] - keys[j].q[x]) / h1;
    return d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  };
  for (const x of FIELDS) out[x] = a * keys[i].q[x] + b * h * slope(x, i) + c * keys[i + 1].q[x] + e * h * slope(x, i + 1);
  return out;
}
/** Carried `x` along the floor (and `y` to his left) since it began: the numbers as the game wants them, from where he is now. */
export const carried = (n: Full, x: number, y = 0): Full => ({ ...n, px: n.px - x, lfx: n.lfx - x, rfx: n.rfx - x, py: n.py - y, lfy: n.lfy - y, rfy: n.rfy - y });
export { B as BODY };
