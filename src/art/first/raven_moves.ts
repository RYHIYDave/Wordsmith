// WHAT THE RAVEN QUEEN DOES (1 January 2027; the owner's picks: docs/audit/2026-12-30/queue/hero_attacks.md), thirty pictures a second, told as poses of raven_bones.ts at their pictures; one smooth curve through
// all of them, never past one. Her hips go first, then her breast, then hands and scythe, her wings last.
//   REAP, three, both hands on it: ONE low, from behind her right hip flat over the floor to her left, a long lunge; TWO back again and up, backhanded, she rises tall out of it, the blade goes at shoulder height and
//   ends high behind her; THREE her back turned to them, then the whole of her unwinds, the blade goes nearly all the way round, both wings torn open.
//   THE DEAD: the free hand comes up before her breast, palm up, fingers bent, as one draws a string. BONEBURST: the scythe levelled at the spot, one line from her shoulder to its point.
//   THE HARVEST: wound up low behind her with both hands, let go flat; while it flies part of her feathers are ravens; she calls it back with the open hand.
import { REST, solve } from './raven_bones';
import type { Bit, Pose, Sk } from './raven_bones';
import { hangThrough } from './raven_hang';
import type { Hang } from './raven_hang';
import type { V3 } from '../heroes6/queen_solid';

export const TILE = 39.19, PACE = 4.6;
type K = keyof Pose;
export interface Key { f: number; p: Bit; /** how much sooner than her hands her body is there (1) */ lead?: number }
export interface Move { frames: number; fps: number; loop?: boolean; hit?: number; pose: (t: number) => Pose; gone?: (t: number) => number; air?: (t: number) => V3; before?: number; /** her scythe is not in her hands between these pictures */ thrown?: readonly [number, number]; shed?: (i: number) => number }
const LEAD: Partial<Record<K, number>> = { px: -0.9, py: -0.9, pz: -0.9, yaw: -0.9, lean: -0.7, side: -0.7, twist: -0.4, bend: -0.4, tilt: -0.4, arch: -0.3, nod: -0.3, wl: 1.2, wr: 1.2, wu: 1.2, fan: 1.5, lfx: -0.9, lfy: -0.9, rfx: -0.9, rfy: -0.9, lfz: -0.9, rfz: -0.9, lfp: -0.9, rfp: -0.9 };
const NAMES = Object.keys(REST) as K[];
/** One curve through the keys; each holds what the one before said, where it says nothing. */
export function through(keys: readonly Key[], fps = 30, round = false, from: Pose = REST): (t: number) => Pose {
  const P: Pose[] = []; let last = { ...from };
  for (const k of keys) { last = { ...last, ...k.p }; P.push(last); }
  const n = P.length, tan: Record<string, number[]> = {}, when: Record<string, number[]> = {};
  for (const c of NAMES) {
    const w = (when[c] = keys.map((k, i) => (i && i < n - 1 ? k.f + (LEAD[c] ?? 0) * (k.lead ?? 1) : k.f))), y = P.map((p) => p[c]), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-6, w[i + 1] - w[i])), ends = round && d[0] * d[n - 2] > 0 ? (d[0] + d[n - 2]) / 2 : 0;
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? ends : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
    tan[c] = m;
  }
  return (t: number): Pose => {
    const f = t * fps, out = {} as Record<K, number>;
    for (const c of NAMES) {
      const w = when[c]; let j = 0;
      while (j < n - 2 && f >= w[j + 1]) j++;
      const h = w[j + 1] - w[j], u = Math.max(0, Math.min(1, (f - w[j]) / h)), u2 = u * u, u3 = u2 * u;
      out[c] = (2 * u3 - 3 * u2 + 1) * P[j][c] + (u3 - 2 * u2 + u) * h * tan[c][j] + (-2 * u3 + 3 * u2) * P[j + 1][c] + (u3 - u2) * h * tan[c][j + 1];
    }
    return out as Pose;
  };
}
/** She breathes, whatever she does: `t` seconds. */
const breath = (q: Pose, t: number, k = 1): Pose => { const a = Math.sin(t * 2.2) * k; return { ...q, pz: q.pz + 0.35 * a, bend: q.bend - 0.9 * a, hz: q.hz + 0.45 * a, hu: q.hu + 0.5 * a }; };
const move = (frames: number, keys: readonly Key[], o: Partial<Move> = {}, from: Pose = REST): Move => { const at = through(keys, 30, !!o.loop, from); return { frames, fps: 30, pose: (t) => breath(at(t), t, 0.5), ...o }; };

// --- REAP ------------------------------------------------------------------------------------------------------------------------------------------
const TWO: Bit = { lon: 1, ls: 55 };
const COIL1: Bit = { ...TWO, px: -9, py: -2, pz: -7, yaw: -34, twist: -40, lean: 16, side: 4, bend: 8, tilt: -2, arch: -14, nod: 0, hy: 6, hu: 4, ha: -98, hr: 14, hz: 37, sa: -212, se: 2, sr: -92, fold: 0.12, lfx: -12, lfy: 9, lft: 40, rfx: 9, rfy: -7, rft: -20, rfp: 20, wl: 0.12, wr: 0.1 };
const HIT1: Bit = { px: 13, py: 0, pz: -14, yaw: 14, twist: 20, lean: 30, side: -4, bend: 12, tilt: 0, arch: -26, hy: 0, hu: 8, ha: -14, hr: 31, hz: 30, sa: -50, se: -17, sr: -92, fold: 0.5, rfx: 31, rfy: -7, rfp: 0, lfx: -22, lfy: 9, lfp: 38, wl: 0.5, wr: 0.42 };
const OVER1: Bit = { px: 15, pz: -14, yaw: 30, twist: 40, lean: 24, bend: 8, ha: 52, hr: 25, hz: 33, sa: 62, se: -10, sr: -94, fold: 0.85, wl: 0.45, wr: 0.5 };
const LEFT: Bit = { px: 12, py: 2, pz: -10, yaw: 36, twist: 46, lean: 16, side: 2, bend: 4, arch: -16, hy: 4, hu: 6, ha: 84, hr: 18, hz: 38, sa: 142, se: -4, sr: -84, fold: 0.9, lfp: 30, wl: 0.2, wr: 0.3 };
const LEFT2: Bit = { ...LEFT, px: 11, yaw: 38, ha: 88, sa: 150, se: -2, sr: -70, wl: 0.12, wr: 0.18 };
const COIL2: Bit = { px: 3, py: 5, pz: -13, yaw: 50, twist: 48, lean: 22, side: 10, bend: 8, arch: -18, hy: 2, hu: 2, ha: 104, hr: 14, hz: 34, sa: 206, se: -18, sr: 86, fold: 0.15, rfx: 27, lfx: -14, lfp: 18, wl: 0.05, wr: 0.15 };
const HIT2: Bit = { px: 15, py: 0, pz: -2, yaw: -16, twist: -22, lean: 2, side: -8, bend: -4, tilt: 2, arch: -6, hy: 0, hu: 10, ha: 22, hr: 30, hz: 50, sa: 48, se: 5, sr: 90, fold: 0.5, lfx: 30, lfy: 6, lfp: 0, lft: 8, rfx: -8, rfy: -8, rfp: 34, wl: 0.55, wr: 0.6 };
const OVER2: Bit = { px: 17, pz: 1, yaw: -32, twist: -40, lean: -4, bend: -8, ha: -58, hr: 25, hz: 57, sa: -68, se: 20, sr: 92, fold: 0.8, wl: 0.55, wr: 0.5 };
const RIGHT: Bit = { px: 15, py: -2, pz: 0, yaw: -36, twist: -46, lean: -2, side: -4, bend: -4, arch: -10, hy: 2, hu: 8, ha: -92, hr: 19, hz: 56, sa: -150, se: 30, sr: 84, fold: 0.85, rfp: 28, wl: 0.28, wr: 0.2 };
const RIGHT2: Bit = { ...RIGHT, px: 14, ha: -96, sa: -158, se: 32, sr: 70, wl: 0.2, wr: 0.14 };
const COIL3: Bit = { px: 4, py: -5, pz: -17, yaw: -92, twist: -52, lean: 26, side: 6, bend: 12, tilt: 0, arch: -10, nod: 0, hy: -38, hu: 0, ha: -142, hr: 15, hz: 33, sa: -292, se: -4, sr: -90, fold: 0.1, lfx: 27, lfy: 4, lft: -40, rfx: -10, rfy: -14, rft: -70, rfp: 24, wl: 0.3, wr: 0.42 };
const HIT3: Bit = { px: 12, py: 7, pz: -9, yaw: 20, twist: 28, lean: 10, side: 8, bend: 2, tilt: 2, arch: -10, nod: 0, hy: 0, hu: 6, ha: -20, hr: 31, hz: 44, sa: -44, se: 2, sr: -104, fold: 0.58, lfx: -16, lfy: 15, lft: 30, lfp: 36, rfx: 34, rfy: -6, rft: -6, rfp: 0, wl: 1, wr: 1, wu: 0 };
const OVER3: Bit = { px: 15, py: 6, yaw: 44, twist: 46, ha: 64, hr: 26, hz: 44, sa: 92, se: 4, sr: -96, fold: 0.9, wl: 1, wr: 1, wu: 6 };
const ROUND3: Bit = { px: 13, py: 3, pz: -7, yaw: 58, twist: 50, lean: 8, side: 4, ha: 104, hr: 18, hz: 45, sa: 196, se: 12, sr: -86, fold: 1, hy: 14, wl: 0.8, wr: 0.85 };
const ROUND4: Bit = { ...ROUND3, px: 11, yaw: 50, twist: 44, ha: 108, hr: 17, sa: 212, se: 15, sr: -78, wl: 0.5, wr: 0.55 };
/** Home from her left: the blade goes on round before her, low, the left hand lets go last. */
const HOME: Bit = { ...REST };
const back1: Key[] = [{ f: 27, p: { ...REST, ha: 20, hr: 24, hz: 36, sa: 50, se: -24, sr: -40, fold: 0.5, lon: 1, ls: 57, px: 6, pz: -4, yaw: 12, twist: 14, lfx: -2, lfp: 10, rfx: 14, wl: 0.1, wr: 0.1 } }, { f: 36, p: HOME }];

export const MOVES: Record<string, Move> = {
  tap1: move(37, [{ f: 0, p: {} }, { f: 3, p: { ...TWO, lon: 0.7, px: -4, yaw: -16, twist: -18, lean: 14, side: -4, ha: -72, hr: 19, hz: 37, sa: -92, se: -18, sr: -40, fold: 0.1, lfx: -5, rfx: 5, rfp: 8 } }, { f: 7, p: COIL1 }, { f: 9, p: HIT1 }, { f: 11, p: OVER1 }, { f: 15, p: LEFT }, { f: 20, p: LEFT2 }, ...back1], { hit: 9 }),
  tap2: move(38, [{ f: 0, p: LEFT2 }, { f: 4, p: { ...LEFT2, px: 7, pz: -12, sa: 176, se: -8, sr: 10, ha: 96, hr: 16, fold: 0.5, yaw: 44 } }, { f: 8, p: COIL2 }, { f: 10, p: HIT2 }, { f: 12, p: OVER2 }, { f: 16, p: RIGHT }, { f: 21, p: RIGHT2 }, { f: 29, p: { ...REST, px: 5, ha: -62, hr: 23, hz: 43, sa: -84, se: -6, sr: 34, fold: 0.4, yaw: -12, twist: -12, lon: 0.4, ls: 58, lfx: 14, rfx: -3, rfp: 8, wl: 0.06, wr: 0.06 } }, { f: 37, p: HOME }], { hit: 10 }, { ...REST, ...LEFT2 }),
  tap3: move(48, [{ f: 0, p: RIGHT2 }, { f: 4, p: { ...RIGHT2, pz: -8, yaw: -62, twist: -50, lean: 10, hy: -18, ha: -118, hr: 17, hz: 46, sa: -216, se: 16, sr: -6, fold: 0.5, px: 9, wl: 0.25, wr: 0.3 } }, { f: 9, p: COIL3 }, { f: 11, p: HIT3 }, { f: 13, p: OVER3 }, { f: 17, p: ROUND3 }, { f: 23, p: ROUND4 }, { f: 33, p: { ...REST, px: 5, pz: -3, yaw: 14, twist: 8, ha: 300, hr: 22, hz: 42, sa: 292, se: -6, sr: -30, fold: 0.5, lon: 0.5, ls: 58, lfx: -3, lfp: 8, rfx: 12, wl: 0.15, wr: 0.15 } }, { f: 47, p: { ...HOME, ha: 320.8, sa: 355 } }], { hit: 11 }, { ...REST, ...RIGHT2 }),
};

// --- shown ----------------------------------------------------------------------------------------------------------------------------------------
const kept = new Map<string, Hang[]>();
/** Picture `i` of move `m`: her pose, and how all that hangs on her hangs then. */
export function shotOf(m: string, i: number): { q: Pose; around: { hang: Hang; bare?: boolean; shed?: number } } {
  const M = MOVES[m]; let h = kept.get(m);
  if (!h) kept.set(m, (h = hangThrough(M)));
  return { q: M.pose(i / M.fps), around: { hang: h[Math.min(i, h.length - 1)], ...(M.thrown && i >= M.thrown[0] && i < M.thrown[1] ? { bare: true } : {}), ...(M.shed ? { shed: M.shed(i) } : {}) } };
}
export const boneAt = (m: string, i: number): Sk => solve(MOVES[m].pose(i / MOVES[m].fps));
