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
const LEAD: Partial<Record<K, number>> = { px: -0.9, py: -0.9, pz: -0.9, yaw: -0.9, lean: -0.7, side: -0.7, twist: -0.4, bend: -0.4, tilt: -0.4, arch: -0.3, nod: -0.3, wl: -0.4, wr: -0.4, wu: 0.6, fan: 1.5, lfx: -0.9, lfy: -0.9, rfx: -0.9, rfy: -0.9, lfz: -0.9, rfz: -0.9, lfp: -0.9, rfp: -0.9 };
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
const TWO: Bit = { lon: 1, ls: 55, ere: 0 };
const COIL1: Bit = { ...TWO, px: -9, py: -2, pz: -7, yaw: -34, twist: -40, lean: 16, side: 4, bend: 8, tilt: -2, arch: -14, nod: 0, hy: 6, hu: 4, ha: -98, hr: 14, hz: 37, sa: -228, se: 2, sr: -92, fold: 0.12, lfx: -12, lfy: 12, lft: 50, rfx: 9, rfy: -7, rft: -20, rfp: 20, wl: 0.12, wr: 0.1 };
const HIT1: Bit = { px: 13, py: 0, pz: -11, yaw: 14, twist: 20, lean: 24, side: -4, bend: 12, tilt: 0, arch: -26, hy: 0, hu: 8, ha: -14, hr: 31, hz: 30, sa: -50, se: -17, sr: -92, fold: 0.5, rfx: 28, rfy: -8, rfp: 0, lfx: -18, lfy: 26, lft: 86, lfp: 18, wl: 0.7, wr: 0.72 };
const OVER1: Bit = { px: 15, pz: -11, yaw: 30, twist: 40, lean: 20, bend: 8, ha: 52, hr: 25, hz: 33, sa: 50, se: -10, sr: -94, fold: 0.85, wl: 0.62, wr: 0.66 };
const LEFT: Bit = { ...TWO, rfx: 28, rfy: -8, rft: -20, lfx: -18, lfy: 26, lft: 86, px: 12, py: 2, pz: -10, yaw: 36, twist: 46, lean: 16, side: 2, bend: 4, arch: -16, hy: 4, hu: 6, ha: 84, hr: 18, hz: 38, sa: 142, se: -4, sr: -84, fold: 0.9, lfp: 18, wl: 0.2, wr: 0.3 };
const LEFT2: Bit = { ...LEFT, px: 11, yaw: 38, ha: 88, sa: 150, se: -2, sr: -70, wl: 0.12, wr: 0.18 };
const COIL2: Bit = { px: -4, py: 5, pz: -13, yaw: 50, twist: 48, lean: 22, side: 10, bend: 8, arch: -18, hy: 2, hu: 2, ha: 104, hr: 14, hz: 34, sa: 262, se: -16, sr: -272, fold: 0.15, rfx: 27, lfx: -14, lfp: 18, wl: 0.05, wr: 0.15 };
const HIT2: Bit = { px: 15, py: 0, pz: -2, yaw: -16, twist: -22, lean: 2, side: -8, bend: -4, tilt: 2, arch: -6, hy: 0, hu: 10, ha: 14, hr: 31, hz: 50, sa: 34, se: 3, sr: -272, fold: 0.5, lfx: 30, lfy: 6, lfp: 0, lft: 8, rfx: -8, rfy: -8, rfp: 34, wl: 0.55, wr: 0.6 };
const OVER2: Bit = { px: 17, pz: 1, yaw: -32, twist: -40, lean: -4, bend: -8, ha: -58, hr: 26, hz: 54, sa: -58, se: 8, sr: -268, fold: 0.8, wl: 0.55, wr: 0.5 };
const RIGHT: Bit = { ...TWO, lfx: 30, lfy: 6, lft: 8, lfp: 0, rfx: -8, rfy: -8, rft: -20, px: 15, py: -2, pz: 0, yaw: -36, twist: -46, lean: -2, side: -4, bend: -4, arch: -10, hy: 2, hu: 8, ha: -92, hr: 19, hz: 50, sa: -150, se: 6, sr: -268, fold: 0.85, rfp: 28, wl: 0.28, wr: 0.2 };
const RIGHT2: Bit = { ...RIGHT, px: 14, ha: -96, sa: -158, se: 7, sr: -276, wl: 0.2, wr: 0.14 };
const COIL3: Bit = { px: 4, py: -5, pz: -17, yaw: -92, twist: -52, lean: 26, side: 6, bend: 12, tilt: 0, arch: -10, nod: 0, hy: -38, hu: 0, ha: -142, hr: 15, hz: 33, sa: -300, se: -4, sr: -90, fold: 0.1, lfx: 27, lfy: 4, lft: -40, rfx: -10, rfy: -14, rft: -70, rfp: 24, wl: 0.8, wr: 0.85 };
const HIT3: Bit = { px: 9, py: 4, pz: -13, yaw: 14, twist: 26, lean: 8, fan: 0.3, side: 8, bend: 2, tilt: 2, arch: -10, nod: 0, hy: 0, hu: 6, ha: -20, hr: 33, hz: 44, sa: -44, se: 2, sr: -104, fold: 0.58, lfx: -12, lfy: 35, lft: 104, lfp: 14, rfx: 25, rfy: -8, rft: -14, rfp: 0, wl: 1, wr: 1, wu: 0 };
const OVER3: Bit = { px: 11, py: 4, yaw: 40, twist: 46, ha: 60, hr: 26, hz: 44, sa: 76, se: 4, sr: -96, fold: 0.9, wl: 1, wr: 1, wu: 6 };
const ROUND3: Bit = { px: 10, py: 4, pz: -11, yaw: 58, twist: 50, lean: 8, side: 4, ha: 104, hr: 18, hz: 45, sa: 196, se: 12, sr: -86, fold: 1, hy: 14, wl: 0.8, wr: 0.85 };
const ROUND4: Bit = { ...ROUND3, px: 10, pz: -10, yaw: 50, twist: 44, ha: 108, hr: 17, sa: 212, se: 15, sr: -78, wl: 0.5, wr: 0.55 };
/** Home from her left: the blade goes on round before her, low, the left hand lets go last. */
const HOME: Bit = { ...REST };
const back1: Key[] = [{ f: 43, p: { ...REST, ha: 20, hr: 24, hz: 36, sa: 50, se: -24, sr: -40, fold: 0.5, lon: 1, ls: 57, px: 6, pz: -4, yaw: 12, twist: 14, lfx: -2, lfp: 10, rfx: 14, wl: 0.1, wr: 0.1 } }, { f: 51, p: HOME }];

/** How she stands at the end of each, all of her: what comes next begins there. */
const all = (...q: Bit[]): Pose => Object.assign({}, REST, ...q) as Pose;
const END1 = all(COIL1, HIT1, OVER1, LEFT, LEFT2), END2 = all(END1, COIL2, HIT2, OVER2, RIGHT, RIGHT2), END3 = all(END2, COIL3, HIT3, OVER3, ROUND3, ROUND4);

export const MOVES: Record<string, Move> = {
  tap1: move(52, [{ f: 0, p: {} }, { f: 2, p: { lon: 0.3, px: -2 } }, { f: 5, p: { ...TWO, lon: 0.92, px: -5, yaw: -20, twist: -24, lean: 14, side: -4, ha: -80, hr: 18, hz: 37, sa: -138, se: -18, sr: -40, fold: 0.1, lfx: -5, rfx: 5, rfp: 8 } }, { f: 8, p: COIL1, lead: 0.4 }, { f: 9, p: { sa: -184, ha: -80, hr: 20, fold: 0.2 } }, { f: 10, p: HIT1, lead: 0.4 }, { f: 13, p: OVER1 }, { f: 18, p: LEFT }, { f: 22, p: LEFT2 }, { f: 37, p: { ...LEFT2, px: 9.5, pz: -9, ha: 91, sa: 156, se: 1, hz: 39, wl: 0.06, wr: 0.1 } }, ...back1], { hit: 10 }),
  tap2: move(52, [{ f: 0, p: LEFT2 }, { f: 4, p: { ...LEFT2, px: 7, pz: -12, sa: 178, se: 26, sr: -182, ha: 98, hr: 17, hz: 44, fold: 0.5, yaw: 44 } }, { f: 8, p: COIL2, lead: 0.4 }, { f: 9, p: { sa: 200, ha: 84, hr: 20, fold: 0.2 } }, { f: 10, p: HIT2, lead: 0.4 }, { f: 13, p: OVER2 }, { f: 18, p: RIGHT }, { f: 22, p: RIGHT2 }, { f: 37, p: { ...RIGHT2, px: 12.5, ha: -99, sa: -163, se: 9, hz: 51, wl: 0.12, wr: 0.08 } }, { f: 44, p: { ...REST, px: 5, ha: -62, hr: 23, hz: 43, sa: -84, se: -6, sr: -326, fold: 0.4, yaw: -12, twist: -12, lon: 0.4, ls: 58, lfx: 14, rfx: -3, rfp: 8, wl: 0.06, wr: 0.06 } }, { f: 51, p: { ...HOME, sr: -360 } }], { hit: 10 }, END1),
  tap3: move(58, [{ f: 0, p: RIGHT2 }, { f: 4, p: { ...RIGHT2, pz: -8, yaw: -62, twist: -50, lean: 10, hy: -18, ha: -118, hr: 17, hz: 48, sa: -222, se: 27, sr: -180, fold: 0.5, px: 9, wl: 0.4, wr: 0.45 } }, { f: 9, p: COIL3, lead: 0.4 }, { f: 10, p: { sa: -222, ha: -106, hr: 20, fold: 0.22 } }, { f: 11, p: HIT3, lead: 0.4 }, { f: 14, p: OVER3 }, { f: 19, p: ROUND3 }, { f: 25, p: ROUND4 }, { f: 39, p: { ...ROUND4, px: 9, pz: -8, yaw: 46, sa: 217, se: 17, wl: 0.3, wr: 0.36 } }, { f: 47, p: { ...REST, px: 5, pz: -3, yaw: 14, twist: 8, ha: 34, hr: 24, hz: 38, sa: 70, se: -20, sr: -46, fold: 0.55, lon: 0.9, ls: 57, lfx: -3, lfp: 8, rfx: 12, wl: 0.15, wr: 0.15 } }, { f: 57, p: HOME }], { hit: 11 }, END2),
};

/** Wound up out of her stand, where she taps again late (two and three), or out of the end of the third (one): only the pictures before the blow (godot/scripts/first/necromancer.gd says when). */
MOVES.in1 = move(10, [{ f: 0, p: END3 }, { f: 5, p: { ...TWO, px: 2, pz: -8, yaw: 12, twist: 8, ha: 30, hr: 22, hz: 40, sa: 96, se: -12, sr: -60, fold: 0.5, wl: 0.3, wr: 0.3 } }, { f: 8, p: { ...COIL1, sa: -20, ha: -60, hr: 20 }, lead: 0.4 }, { f: 9, p: { ...COIL1, sa: -60, ha: -72 } }], {}, END3);
MOVES.in2 = move(10, [{ f: 0, p: {} }, { f: 4, p: { ...TWO, px: 2, pz: -6, yaw: 20, twist: 22, ha: 20, hr: 23, hz: 46, sa: 84, se: 24, sr: -150, fold: 0.3, rfx: 14, lfx: -4, wl: 0.05, wr: 0.1 } }, { f: 8, p: COIL2, lead: 0.4 }, { f: 9, p: { sa: 200, ha: 84, hr: 20, fold: 0.2 } }]);
MOVES.in3 = move(11, [{ f: 0, p: {} }, { f: 5, p: { ...TWO, px: 2, pz: -8, yaw: -46, twist: -40, lean: 14, hy: -14, ha: -92, hr: 18, hz: 40, sa: -130, se: -4, sr: -40, fold: 0.3, lfx: 14, rfx: -4, rfy: -10, wl: 0.35, wr: 0.4 } }, { f: 9, p: COIL3, lead: 0.4 }, { f: 10, p: { sa: -222, ha: -106, hr: 20, fold: 0.22 } }]);

// --- STANDING, GOING ------------------------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
/** She stands and breathes, her weight on the left hip, the blade low before her; her head goes a little, slowly. `n` pictures at `fps`, without an end. */
const stands = (n: number, fps: number, q0: Bit = {}): Move => ({ frames: n, fps, loop: true, air: (t) => [-16 - 9 * sin((t * fps / n) * TAU * 2), 7 * sin((t * fps / n) * TAU), 2], pose: (t) => { const a = ((t * fps) / n) * TAU, q: Pose = { ...REST, ...q0 }; return { ...q, py: q.py + 0.5 * sin(a), pz: q.pz + 0.45 * sin(a * 2), side: q.side - 0.8 * sin(a), bend: q.bend - 1.1 * sin(a * 2), hz: q.hz + 0.9 * sin(a * 2 - 0.6), ha: q.ha + 0.7 * sin(a - 0.5), sa: q.sa + 1.3 * sin(a - 0.8), se: q.se + 0.9 * sin(a * 2 - 1), hy: q.hy + 2.5 * sin(a - 0.3), hu: q.hu + 1.2 * sin(a * 2 - 0.4), lz: q.lz + 0.5 * sin(a * 2), wl: 0.02 + 0.02 * sin(a * 2), wr: 0.02 + 0.02 * sin(a * 2) }; } });
/** A foot of hers over one round (`a` 0 to 1): on the floor it goes back as the floor does, then swings on, heel first up. */
function step(a0: number, far: number, high: number, down = 0.5): { x: number; z: number; p: number } {
  const a = ((a0 % 1) + 1) % 1;
  if (a < down) { const u = a / down; return { x: far * (0.5 - u), z: 0, p: u > 0.62 ? 46 * ((u - 0.62) / 0.38) ** 1.4 : u < 0.14 ? -12 * (1 - u / 0.14) : 0 }; }
  const u = (a - down) / (1 - down), k = u * u * (3 - 2 * u); return { x: far * (-0.5 + k), z: high * sin(Math.PI * Math.min(1, u * 1.08)) ** 1.2, p: 46 * (1 - u) ** 1.2 * (1 + 1.1 * sin(Math.PI * u)) - 12 * u ** 3 };
}
/** She runs: long, low and even, as if the gown carried her; breast and blade hardly rise, the blade low and ahead, feathers streaming. `n` pictures a round. */
const runs = (n: number, pace: number, q0: Bit, o: { far: number; high: number; down: number; bob: number }): Move => ({
  frames: n, fps: 30, loop: true, gone: (t) => pace * t, pose: (t) => {
    const a = (t * 30) / n, l = step(a, o.far, o.high, o.down), r = step(a + 0.5, o.far, o.high, o.down), c = a * TAU, q: Pose = { ...REST, ...q0 };
    return { ...q, lfx: q.px - 3 + l.x, lfz: l.z, lfp: l.p, lfy: 4, lft: 4, rfx: q.px - 3 + r.x, rfz: r.z, rfp: r.p, rfy: -4, rft: -4, pz: q.pz + o.bob * cos(c * 2 + 0.6), yaw: q.yaw - 9 * cos(c), twist: q.twist + 12 * cos(c), side: q.side + 2 * sin(c), ha: q.ha + 3 * cos(c), hz: q.hz + o.bob * 0.6 * cos(c * 2), sa: q.sa + 3 * cos(c - 0.5), se: q.se + 1.6 * cos(c * 2 - 0.7), lx: q.lx - 4 * cos(c), hy: q.hy - 1.5 * cos(c) };
  },
});
const RUN: Bit = { ere: -30, px: 4, py: -2, pz: -1.5, lean: 15, side: -3, bend: 3, tilt: 1, arch: -18, nod: 3, hy: 4, hu: 9, ha: -44, hr: 24, hz: 36, sa: -4, se: -33, lx: 4, ly: 4, lz: -20, hem: 0.5, slit: 1, fan: 0.65, stream: 0.85 };
MOVES.stand = stands(24, 10); MOVES.town_stand = stands(24, 10);
MOVES.run = runs(16, PACE * TILE, RUN, { far: PACE * TILE * (16 / 30) * 0.47, high: 12, down: 0.42, bob: 1.1 });
MOVES.town_run = runs(24, PACE * 0.55 * TILE, { ...RUN, px: 1, pz: -1, lean: 13, bend: 2, hz: 34, se: -36, hem: 5, slit: 0.7, stream: 0.35 }, { far: PACE * 0.55 * TILE * 0.8 * 0.56, high: 5, down: 0.56, bob: 0.9 });

// --- THE DEAD GET UP: she draws them on a string -----------------------------------------------------------------------------------------------------
const LOW: Bit = { lx: 12, ly: 9, lz: -19, la: 4, le: -6, lr: 6, lb: 0.28, ele: 0 }, DRAWN: Bit = { lx: 13, ly: 11, lz: -10, la: 14, le: 30, lr: 4, lb: 0.5, ele: 10 };
MOVES.raise = move(30, [{ f: 0, p: {} }, { f: 4, p: { ...LOW, pz: -3, lean: 17, wl: 0.16, hu: 2 } }, { f: 11, p: { ...DRAWN, pz: 1, px: -2, lean: 7, bend: -3, side: -13, hu: 17, hy: 8, wl: 0.3, wr: 0.16 } }, { f: 16, p: { ...DRAWN, lz: -7, lb: 0.66, pz: 1.4, px: -2.4, lean: 6, hu: 18, wl: 0.28, wr: 0.14 } }, { f: 29, p: HOME }], { hit: 10 });
/** The same out of the end of a sweep (one of them fell to it): the left hand lets go of the shaft and draws; the scythe goes home meanwhile. */
const drawn = (from: Bit, sr = 0): Move => move(32, [{ f: 0, p: from }, { f: 6, p: { ...LOW, lon: 0, pz: -5, lean: 16, yaw: (from.yaw ?? 0) * 0.5, twist: (from.twist ?? 0) * 0.5, wl: 0.2, wr: 0.2 } }, { f: 13, p: { ...REST, ...DRAWN, sr, pz: 0, px: 1, lean: 8, bend: -3, side: -13, hu: 17, hy: 8, wl: 0.3, wr: 0.16, lfx: 4, rfx: 4, sa: -14, ha: -36 } }, { f: 18, p: { ...DRAWN, lz: -7, lb: 0.66, pz: 1.2, px: -2, lean: 6, hu: 18, sa: -5, ha: -39.2, lfx: 5, rfx: 1 } }, { f: 31, p: { ...HOME, sr } }], { hit: 9 }, { ...REST, ...from });
MOVES.raise1 = drawn(END1); MOVES.raise2 = drawn(END2, -360); MOVES.raise3 = drawn(END3);
// --- BONEBURST: levelled at the spot ------------------------------------------------------------------------------------------------------------------
const DRAW: Bit = { px: -6, py: 2, pz: -4, yaw: -26, twist: -24, lean: 8, side: -6, bend: 0, arch: -12, hy: 6, hu: 10, ha: -70, hr: 15, hz: 52, sa: -14, se: 20, sr: 10, fold: 0, lx: 10, ly: 6, lz: -14, la: 20, le: -20, lr: -40, lb: 0.6, lfx: -12, lft: 34, rfx: 7, rfp: 14, wl: 0.25, wr: 0.15 };
const LEVEL: Bit = { ere: 0, px: 9, py: 2, pz: -6, yaw: -38, twist: -34, lean: 12, side: -2, bend: 2, tilt: 2, arch: -16, nod: 4, hy: 0, hu: 8, ha: -14, hr: 36, hz: 56, sa: 0, se: -3, sr: 0, fold: 0, lx: -12, ly: 13, lz: -19, la: 150, le: -34, lr: 60, lb: 0.5, ele: 10, lfx: -18, lfy: 8, lft: 44, rfx: 27, rfy: -5, rft: 0, rfp: 0, wl: 0.85, wr: 0.15, wu: -10 };
MOVES.hold = move(30, [{ f: 0, p: {} }, { f: 4, p: DRAW }, { f: 6, p: LEVEL }, { f: 8, p: { ...LEVEL, px: 11, hr: 37, se: -5, hz: 55 } }, { f: 15, p: { ...LEVEL, px: 9, se: -4, wl: 0.7 } }, { f: 29, p: HOME }], { hit: 6 });
// --- THE HARVEST ---------------------------------------------------------------------------------------------------------------------------------------
/** DRAWN BACK AS BEFORE A THROW, deeper with each step: both hands on the shaft low across her hips, hips and shoulders turned off, the blade behind her right hip, seen broad from every side (never level before her throat: it read as a beak); the feathers lift as if the ravens woke in them. */
const WOUND = (k: number): Bit => ({ ...TWO, px: -6 - 2 * k, py: -1, pz: -9 - 3.5 * k, yaw: -54 - 5 * k, twist: -44 - 4 * k, lean: 19 + 3 * k, side: 4, bend: 9, tilt: 0, arch: -16, nod: 0, hy: 0, hu: 5, ls: 58, ha: -124, hr: 22, hz: 28 - k, sa: -162 - 4 * k, se: -7 + k, sr: 95, fold: 0.72 - 0.16 * k, lfx: -13 - 2 * k, lfy: 9, lft: 30, rfx: 14 + 3 * k, rfy: -8, rft: -16, rfp: 0, wl: 0.47 + 0.1 * k, wr: 0.34 + 0.08 * k, wu: -2 });
const shiver = (n: number, k: number): Move => ({ frames: n, fps: 30, loop: true, pose: (t) => { const a = ((t * 30) / n) * TAU, q: Pose = { ...REST, ...WOUND(k) }; return { ...q, pz: q.pz + 0.6 * sin(a) * (1 + k * 0.4), sa: q.sa + (1.2 + k) * sin(a * 2), se: q.se + (0.8 + k * 0.5) * cos(a * 2), hz: q.hz + 0.6 * sin(a + 1), wl: q.wl + 0.07 * sin(a * 2), wr: q.wr + 0.07 * sin(a * 2 + 0.9), wu: q.wu + 3 * sin(a + 0.5), twist: q.twist - 1.2 * sin(a) }; } });
MOVES.big_in = move(14, [{ f: 0, p: {} }, { f: 6, p: { ...TWO, lon: 0.9, px: -3, yaw: -26, twist: -22, ha: -88, hr: 19, hz: 34, sa: -84, se: -12, sr: 34, fold: 0.3, lfx: -6, rfx: 8 } }, { f: 13, p: WOUND(0) }]);
for (const k of [1, 2, 3]) { MOVES[`big_${k}`] = shiver(16, k - 1); if (k < 3) MOVES[`big_up${k}`] = move(7, [{ f: 0, p: WOUND(k - 1) }, { f: 6, p: WOUND(k) }], {}, { ...REST, ...WOUND(k - 1) }); }
const CREEP = 0.4 * PACE * TILE;
MOVES.big_walk = (() => { const w = runs(24, CREEP, { ...WOUND(0), pz: -8, hem: 5, slit: 0.6 }, { far: CREEP * 0.8 * 0.6, high: 4, down: 0.6, bob: 0.7 }); return w; })();
const FLUNG: Bit = { px: 5, py: 4, pz: -12, yaw: 24, twist: 34, lean: 24, side: 0, bend: 6, arch: -22, hy: 0, hu: 8, ha: 2, hr: 36, hz: 38, sa: -20, se: -4, sr: -92, fold: 0.8, lon: 0.3, rfx: 21, rfy: -8, rfp: 0, lfx: -17, lfy: 34, lft: 100, lfp: 14, fan: 0.4, wl: 1, wr: 1, wu: -6, ron: 1, rx: 24, ry: 9, rz: -8, ra: 12, re: 6, rr: 40, rb: 0.25, lx: -4, ly: 20, lz: -16, la: 120, le: -20, lr: 30, lb: 0.4, rft: -12 };
/** (her hand out after it, palm up, fingers bent: what flies is hers) */
const CALL: Bit = { px: 6, py: 2, pz: -5, yaw: -10, twist: -12, lean: 12, side: -4, bend: 0, arch: -14, hy: 0, hu: 12, lon: 0, ron: 0, rx: 19, ry: 3, rz: -11, ra: 4, re: 12, rr: 10, rb: 0.42, ere: 0, lx: 2, ly: 9, lz: -24, la: 10, le: -60, lr: -60, lb: 0.5, lfx: -12, lfy: 8, lft: 34, lfp: 10, rfx: 18, rfy: -5, wl: 0.7, wr: 0.62, wu: -14, ha: 2, hr: 36, sa: 10 };
MOVES.big_go = move(20, [{ f: 0, p: WOUND(2) }, { f: 3, p: { ...WOUND(2), px: -13, sa: -194, sr: 16, hz: 32, se: 2, fold: 0.7 } }, { f: 6, p: { ...WOUND(2), px: -17, pz: -19, yaw: -74, twist: -60, lean: 24, ha: -142, hr: 20, hz: 32, sa: -232, sr: -84, se: -2, fold: 0.6, wl: 0.85, wr: 0.75 }, lead: 0.4 }, { f: 8, lead: 0.4, p: { ...FLUNG, lon: 1, ron: 1, fold: 0.6, sa: -52, px: 10, hz: 32 } }, { f: 9, p: { ...FLUNG, ron: 0.1, lon: 0, px: 11 } }, { f: 12, p: { ...FLUNG, ron: 0, lon: 0, ry: 14, rz: -4, yaw: 30, twist: 40 } }, { f: 19, p: CALL }], { hit: 8, thrown: [9, 99], shed: (i) => Math.min(0.5, Math.max(0, (i - 7) * 0.1)) }, { ...REST, ...WOUND(2) });
MOVES.big_wait = { frames: 20, fps: 30, loop: true, thrown: [0, 99], shed: () => 0.5, pose: (t) => { const a = ((t * 30) / 20) * TAU, q: Pose = { ...REST, ...CALL }; return { ...q, rz: q.rz + 1.2 * sin(a), ry: q.ry + 1.5 * cos(a), rb: q.rb + 0.06 * sin(a + 1), pz: q.pz + 0.5 * sin(a), wl: q.wl + 0.05 * sin(a), wr: q.wr + 0.05 * cos(a), hu: q.hu + sin(a) }; } };
MOVES.big_end = move(28, [{ f: 0, p: CALL }, { f: 3, p: { ...CALL, ron: 1, ha: -8, hr: 33, hz: 52, sa: 60, se: 20, sr: 40, fold: 0.5, rs: 31, px: 7 } }, { f: 8, p: { ron: 1, px: -4, yaw: -24, twist: -24, pz: -5, ha: -70, hr: 20, hz: 44, sa: -60, se: 6, sr: 20, fold: 0.3, wl: 0.4, wr: 0.3, lfx: -8, lfp: 0, rfx: 10 } }, { f: 27, p: HOME }], { hit: 1, thrown: [0, 1], shed: (i) => Math.max(0, 0.5 - i * 0.08) }, { ...REST, ...CALL });
// --- THE ROLL, STRUCK, FALLING ------------------------------------------------------------------------------------------------------------------------
const BALL: Bit = { px: 2, pz: -20, lean: 52, bend: 40, arch: 22, side: -4, tilt: 2, hu: -52, hy: 0, ha: -52, hr: 16, hz: 26, sa: -88, se: 0, sr: 0, fold: 0, lx: 12, ly: -3, lz: -14, lfx: 9, lfy: 5, lfz: 7, lfp: 30, rfx: 7, rfy: -5, rfz: 5, rfp: 30, wl: 0, wr: 0, fan: 0.4, hem: 3, stream: 1 };
MOVES.roll = { ...move(14, [{ f: 0, p: { ...RUN } }, { f: 2, p: { ...BALL, over: 22, sr: 84, pz: -13, px: 6, lean: 38, bend: 24 } }, { f: 5, p: { ...BALL, over: 130, sr: 216 } }, { f: 8, p: { ...BALL, over: 250, sr: 338, pz: -22 } }, { f: 11, p: { ...BALL, over: 338, sr: 408, pz: -14, lean: 36, bend: 20 } }, { f: 13, p: { ...RUN, over: 360, sr: 360 } }], {}, { ...REST, ...RUN }), gone: (t) => 300 * t };
MOVES.struck_f = move(11, [{ f: 0, p: {} }, { f: 3, p: { px: -7, pz: -3, lean: -6, bend: -14, arch: -26, hu: 24, side: -8, ha: -48, hz: 40, se: -28, lfx: -10, wl: 0.4, wr: 0.34, lx: 12, ly: 6, lz: -14 } }, { f: 5, p: { px: -5, pz: -5, lean: 8, bend: 8, hu: 4, lfx: -11, wl: 0.25, wr: 0.2, se: -36 } }, { f: 10, p: HOME }]);
MOVES.struck_b = move(11, [{ f: 0, p: {} }, { f: 3, p: { px: 7, pz: -3, lean: 26, bend: 6, arch: -38, hu: 26, ha: -36, hz: 33, se: -50, rfx: 14, wl: 0.45, wr: 0.4, lx: 13, lz: -12 } }, { f: 5, p: { px: 6, pz: -5, lean: 24, bend: 8, hu: 4, rfx: 14, wl: 0.25, wr: 0.2 } }, { f: 10, p: HOME }]);
MOVES.fall = move(50, [{ f: 0, p: {} }, { f: 4, p: { px: -6, lean: -4, bend: -12, arch: -28, hu: 30, ha: -50, hr: 27, hz: 42, se: -24, wl: 0.6, wr: 0.6, lfx: -9 } },
  { f: 8, p: { px: -8, pz: -10, lean: 2, bend: 2, arch: -12, hu: 8, ron: 0.45, rx: 16, ry: -10, rz: -12, hz: 34, se: -20, lies: 1, wl: 0.5, wr: 0.45, lfx: -6, rfx: 8 }, lead: 0.2 },
  { f: 12, p: { ron: 0, pz: -18, over: -26, hz: 17, hr: 32, ha: -56, se: -12, sr: 40, sa: -12, hu: 0 } },
  { f: 17, p: { px: -14, pz: -32, lean: 0, side: -8, bend: -2, arch: -6, over: -62, rx: 4, ry: -20, rz: -12, ra: -60, re: -30, rb: 0.35, hz: 1.8, hr: 40, ha: -62, sa: -20, se: 0, sr: 88, wl: 0.8, wr: 0.8, lfx: 8, rfx: 10 } },
  { f: 21, p: { px: -18, pz: -46, lean: 0, side: -4, bend: 0, tilt: 2, arch: -4, nod: 2, over: -86, hu: 4, hy: 22, hz: 3.2, lx: 2, ly: 16, lz: -22, la: 40, le: -60, lr: 0, lb: 0.3, lfx: -12, lfz: 4, rfx: -14, rfz: 2, lfp: 40, rfp: 44, wl: 0.9, wr: 0.9, rz: -18 } },
  { f: 25, p: { pz: -45, over: -84, hz: 1.6 } }, { f: 30, p: { pz: -46.5, over: -87, hy: 26 } }, { f: 49, p: { hy: 28, wl: 0.86, wr: 0.86 } }]);

// --- HOME: she comes down out of the sky on both her wings; they close as her feet are on the floor (by how high she is: godot/scripts/first/necromancer.gd) --------------------
MOVES.glide = move(20, [{ f: 0, p: { wl: 1, wr: 1, wu: 20, pz: 1, lean: 8, arch: -24, hu: 18, lx: 6, ly: 17, lz: -14, la: 60, le: -10, lr: 0, lb: 0.3, ele: 0, ha: -58, hr: 25, hz: 42, se: -30, lfx: -4, rfx: 3, lfp: 52, rfp: 46, lfz: 3, rfz: 5, fan: 0.6, hem: 2 } }, { f: 8, p: { wl: 1, wr: 1, wu: 6 } }, { f: 14, p: { wl: 0.75, wr: 0.75, wu: -10, pz: -4, lean: 14, lfp: 10, rfp: 10, lfz: 0, rfz: 0, lfx: 6, rfx: -3 } }, { f: 19, p: { ...HOME, wl: 0.3, wr: 0.3, pz: -1 } }]);

// --- SHE SWEEPS AS SHE GOES: her legs run on the way she goes (0 the way she looks, 2 away from it), breast, arms and scythe do the sweep; from its beginning to ten pictures after the blow ----------------------
for (const m of ['tap1', 'tap2', 'tap3']) for (const d of [0, 2]) {
  const T = MOVES[m], e = d ? -1 : 1, far = PACE * TILE * (16 / 30) * (d ? 0.34 : 0.42);
  MOVES[`${m}_walk${d}`] = { frames: T.hit! + 11, fps: 30, hit: T.hit, gone: (t) => e * PACE * TILE * 0.7 * t, pose: (t) => {
    const q = T.pose(t), a = (t * 30) / 16 + 0.1, l = step(a, far, 11, 0.44), r = step(a + 0.5, far, 11, 0.44), c = a * TAU, x = q.px * 0.3 - 1;
    return { ...q, px: q.px * 0.35, py: q.py * 0.4, pz: Math.max(-7, q.pz * 0.45) - 1.5 + 1.1 * cos(c * 2 + 0.6), yaw: q.yaw * 0.72, lean: q.lean * 0.8 + 2 * e, lfx: x + e * l.x, lfy: 4.5, lfz: l.z, lfp: l.p, lft: 6, rfx: x + e * r.x, rfy: -4.5, rfz: r.z, rfp: r.p, rft: -6, slit: 0.8, hem: 1.5, stream: 0.3 * (1 - Math.max(q.wl, q.wr)) * (d ? 0 : 1), fan: q.fan * 0.7 };
  } };
}

// --- shown ----------------------------------------------------------------------------------------------------------------------------------------
const kept = new Map<string, Hang[]>();
/** Picture `i` of move `m`: her pose, and how all that hangs on her hangs then. */
export function shotOf(m: string, i: number): { q: Pose; around: { hang: Hang; bare?: boolean; shed?: number } } {
  const M = MOVES[m]; let h = kept.get(m);
  if (!h) kept.set(m, (h = hangThrough(M)));
  return { q: M.pose(i / M.fps), around: { hang: h[Math.min(i, h.length - 1)], ...(M.thrown && i >= M.thrown[0] && i < M.thrown[1] ? { bare: true } : {}), ...(M.shed ? { shed: M.shed(i) } : {}) } };
}
export const boneAt = (m: string, i: number): Sk => solve(MOVES[m].pose(i / MOVES[m].fps));
