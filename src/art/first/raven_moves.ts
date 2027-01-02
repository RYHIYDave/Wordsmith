// WHAT THE RAVEN QUEEN DOES (1 January 2027; the owner's picks: docs/audit/2026-12-30/queue/hero_attacks.md), thirty pictures a second, told as poses of raven_bones.ts at their pictures; one smooth curve through
// all of them, never past one. Her hips go first, then her breast, then hands and scythe, her wings last.
// CHANGED 2 January 2027, his words on her film: “I don’t like the scythe being held upside down and down.  It makes the scythe head have to flip every swing and it may as well just be held normally.  And I don’t want
// her to walk I want her to glide like some dark energy is making her float.  But you can’t really know cause of her big robes.”
//   SHE HOLDS IT UPRIGHT in her right hand, the blade at the top and its point the way she looks; each move takes it from there (the shaft tips to her right, its edge is already the right way) and brings it back there.
//   SHE GLIDES: no step, no bob, no foot; the crown and the breast lean into the way, the robe and the feathers come after (`go`, `run`, `turn_l`, `turn_r`, `halt`), and she is carried into her blows.
//   REAP, three, both hands on it: ONE low, from behind her right hip flat over the floor to her left; TWO back again and up, backhanded, she rises tall out of it, the blade goes at shoulder height and
//   ends high behind her; THREE her back turned to them, then the whole of her unwinds, the blade goes nearly all the way round, both wings torn open.
//   THE DEAD: the free hand comes up before her breast, palm up, fingers bent, as one draws a string. BONEBURST: the scythe levelled at the spot, its point down on it.
//   THE HARVEST: wound up low behind her with both hands, let go flat; while it flies part of her feathers are ravens; she calls it back with the open hand.
import { REST, aimed, solve } from './raven_bones';
import type { Bit, Pose, Sk } from './raven_bones';
import { hangThrough } from './raven_hang';
import type { Hang } from './raven_hang';
import { MEND } from './raven_mend';
import type { V3 } from '../heroes6/queen_solid';

export const TILE = 39.19, PACE = 4.6;
type K = keyof Pose;
export interface Key { f: number; p: Bit; /** how much sooner than her hands her body is there (1) */ lead?: number }
export interface Move { frames: number; fps: number; loop?: boolean; hit?: number; pose: (t: number) => Pose; gone?: (t: number) => number; air?: (t: number) => V3; before?: number; /** her scythe is not in her hands between these pictures */ thrown?: readonly [number, number]; shed?: (i: number) => number; went?: (t: number) => V3; since?: number }
const LEAD: Partial<Record<K, number>> = { px: -0.9, py: -0.9, pz: -0.9, yaw: -0.9, lean: -0.7, side: -0.7, twist: -0.4, bend: -0.4, tilt: -0.4, arch: -0.3, nod: -0.3, wl: -0.4, wr: -0.4, wu: 0.6, fan: 1.5 };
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
/** WHAT COMES BEFORE: at its first picture her robe and feathers still fly as they did in picture `at` of the move before it. */
const out = (M: Move, was: Move, at: number): Move => ({ ...M, since: at / was.fps, pose: (t) => (t < 0 ? was.pose(Math.max(0, at / was.fps + t)) : M.pose(t)) });
const move = (frames: number, keys: readonly Key[], o: Partial<Move> = {}, from: Pose = REST): Move => { const at = through(keys, 30, !!o.loop, from); return { frames, fps: 30, pose: (t) => breath(at(t), t, 0.5), ...o }; };

// --- REAP ------------------------------------------------------------------------------------------------------------------------------------------
// (`sr`: with the shaft lying out the point looks the way the blade goes at -90 (to her left) and at 90 (to her right); upright, `sa` and `sr` turn it together: it looks the way she looks, a little outward, where sa + sr = -204.
//  Between two sweeps the shaft goes up over her and down on the other side, and its edge is the right way there; the head is never turned over where it lies. tools/first/raven_turn.ts measures it.)
/** ALL SHE DOES, with what tools/first/raven_mend.ts has found to mend (raven_mend.ts here: a pose or a key of a move by its name, and what of it is another), so that nothing goes through her. */
export function movesWith(mend: Readonly<Record<string, Bit>>): Record<string, Move> {
const P = (name: string, p: Bit): Bit => ({ ...p, ...mend[name] }), K = (name: string, keys: readonly Key[]): Key[] => keys.map((k) => ({ ...k, p: { ...k.p, ...mend[`${name} ${k.f}`] } }));
/** (both hands on it; where the left one comes from and goes to on its way: before her left side, never through her) */
const TWO: Bit = { lon: 1, rs: 31, ls: 55, ere: 0, ele: 0, lx: 9, ly: 7, lz: -19, la: 10, le: -30, lr: -60 };
const COIL1: Bit = P('COIL1', { ...TWO, px: -12, py: -2, pz: -4, yaw: -34, twist: -40, lean: 16, side: 4, bend: 8, tilt: -2, arch: -14, nod: 0, hy: 6, hu: 4, ha: -98, hr: 14, hz: 39, sa: -228, se: 2, sr: -92, fold: 0.12, tx: 8, ty: -2, tw: 24, wide: 1.1, wl: 0.12, wr: 0.1, wt: 1, wu: -12, wd: 0 });
const HIT1: Bit = P('HIT1', { px: 15.5, py: 0, pz: -7, yaw: 14, twist: 20, lean: 27, side: -4, bend: 13, tilt: 0, arch: -28, hy: 0, hu: 8, ha: -14, hr: 29, hz: 34, sa: -52, se: -14, sr: -102, fold: 0.5, tx: -22, ty: -5, tw: -34, wide: 1.25, wl: 0.08, wr: 0.85 });
const OVER1: Bit = P('OVER1', { px: 18, pz: -7, yaw: 30, twist: 40, lean: 22, bend: 8, ha: 76, hr: 26, hz: 34, sa: 50, se: -10, sr: -97, fold: 0.85, tx: -17, ty: -6, tw: 6, wl: 0.04, wr: 0.85 });
const LEFT: Bit = P('LEFT', { ...TWO, px: 15, py: 2, pz: -5, yaw: 36, twist: 46, lean: 16, side: 2, bend: 4, arch: -16, hy: 4, hu: 6, ha: 84, hr: 18, hz: 41, sa: 142, se: -2, sr: -84, fold: 0.9, tx: -8, ty: 0, tw: 22, wide: 1.1, wl: 0.05, wr: 0.1 });
const LEFT2: Bit = P('LEFT2', { ...LEFT, px: 13, yaw: 38, ha: 88, sa: 150, se: 2, sr: -76, tx: -6, tw: 8, wl: 0.05, wr: 0.05 });
const COIL2: Bit = P('COIL2', { px: -6, py: 5, pz: -8, yaw: 50, twist: 48, lean: 22, side: 10, bend: 8, arch: -18, hy: 2, hu: 2, ha: 120, hr: 17, hz: 38, sa: 262, se: -16, sr: -272, fold: 0.15, tx: 8, ty: 3, tw: -24, wide: 1.1, wl: 0.05, wr: 0.15, wt: 0, wu: -12 });
const HIT2: Bit = P('HIT2', { px: 18, py: 0, pz: 0, yaw: -16, twist: -22, lean: 2, side: -8, bend: -4, tilt: 2, arch: -6, hy: 0, hu: 10, ha: 14, hr: 33, hz: 50, sa: 34, se: 3, sr: -272, fold: 0.5, tx: -24, ty: 5, tw: 34, wide: 1.25, wl: 0.8, wr: 0.1 });
const OVER2: Bit = P('OVER2', { px: 20, pz: 2, yaw: -32, twist: -40, lean: -4, bend: -8, ha: -82, hr: 27, hz: 54, sa: -58, se: 8, sr: -268, fold: 0.8, tx: -18, ty: 5, tw: -6, wl: 0.8, wr: 0.05 });
const RIGHT: Bit = P('RIGHT', { ...TWO, px: 17, py: -2, pz: 1, yaw: -36, twist: -46, lean: -2, side: -4, bend: -4, arch: -10, hy: 2, hu: 8, ha: -92, hr: 19, hz: 51, sa: -150, se: 8, sr: -268, fold: 0.85, tx: -9, ty: 0, tw: -22, wide: 1.1, wl: 0.1, wr: 0.05 });
const RIGHT2: Bit = P('RIGHT2', { ...RIGHT, px: 15, ha: -96, sa: -158, se: 12, sr: -276, tx: -6, tw: -8, wl: 0.05, wr: 0.05 });
const COIL3: Bit = P('COIL3', { px: -2, py: -5, pz: -10, yaw: -92, twist: -52, lean: 26, side: 6, bend: 12, tilt: 0, arch: -10, nod: 0, hy: -38, hu: 0, ha: -156, hr: 18, hz: 36, sa: -300, se: -4, sr: -90, fold: 0.1, tx: 0, ty: 8, tw: 34, wide: 1.15, wl: 0.85, wr: 0.08 });
const HIT3: Bit = P('HIT3', { px: 14, py: 4, pz: -8, yaw: 14, twist: 26, lean: 10, fan: 0.3, side: 8, bend: 2, tilt: 2, arch: -10, nod: 0, hy: 0, hu: 6, ha: -20, hr: 34, hz: 45, sa: -44, se: 2, sr: -104, fold: 0.58, tx: -18, ty: -12, tw: -62, wide: 1.4, wl: 1, wr: 1, wu: -10 });
const OVER3: Bit = P('OVER3', { px: 16, py: 4, yaw: 40, twist: 46, ha: 98, hr: 25, hz: 46, sa: 76, se: 6, sr: -98, fold: 0.9, tx: -14, ty: -8, tw: -24, wide: 1.55, wl: 0.85, wr: 1, wu: -4 });
const ROUND3: Bit = P('ROUND3', { px: 14, py: 4, pz: -5, yaw: 58, twist: 50, lean: 8, side: 4, ha: 104, hr: 18, hz: 47, sa: 196, se: 20, sr: -90, fold: 0.9, hy: 14, tx: -6, ty: 0, tw: 34, wide: 1.35, wl: 0.06, wr: 0.8, wu: -4, wd: 1 });
const ROUND4: Bit = P('ROUND4', { ...ROUND3, px: 13, pz: -4, yaw: 50, twist: 44, ha: 106, hr: 18, sa: 208, se: 34, sr: -88, fold: 0.8, tx: -4, tw: 12, wide: 1.1, wl: 0.06, wr: 0.5 });
/** Home: the shaft goes up where the sweep has ended, upright she carries it over before her to her right, the left hand lets go; the point looks ahead again as it gets there. */
const HOME: Bit = { ...REST };
/** (from her left; the way round is told on from there) */
const HOME_L: Bit = { ...HOME, sa: REST.sa + 360 }, UP_L: Bit = P('UP_L', { ...REST, px: 6, pz: -2, yaw: 18, twist: 22, side: -6, ha: 62, hr: 23, hz: 46, sa: 196, se: 62, sr: -96, fold: 0.6, lon: 0.9, rs: 33, ls: 57, tx: -2, tw: 10, wl: 0.1, wr: 0.1 }), OVER_L: Bit = P('OVER_L', { ...REST, px: 2, yaw: 2, twist: 4, side: -13, ha: 8, hr: 29, hz: 47, sa: 276, se: 74, sr: -128, fold: 0.42, lon: 0.15, ls: 58, tw: 4, wl: 0.05, wr: 0.05 });
/** (from her right: her edge has gone that way, and brought up from there the head would have to be turned over; so she lets it swing slowly back before her, low, and it comes up on her other side with its edge right) */
const BACK_A: Bit = P('BACK_A', { ...REST, ...TWO, px: 9, yaw: -4, twist: -6, side: -8, ha: -44, hr: 31, hz: 45, sa: -76, se: 4, sr: -276, fold: 0.7, tx: -4, tw: 8, wl: 0.08, wr: 0.08 }), BACK_B: Bit = P('BACK_B', { ...BACK_A, px: 6, yaw: 18, twist: 18, ha: 16, hr: 33, hz: 44, sa: 10, se: 6, sr: -277, fold: 0.6, tw: 12 }), UP_B: Bit = P('UP_B', { ...REST, ...TWO, lon: 0.5, px: 4, yaw: 14, twist: 14, side: -12, ha: 24, hr: 32, hz: 46, sa: 62, se: 48, sr: -262, fold: 0.5, rs: 34, ls: 57, tw: 6 });
/** HOME FROM HER LEFT after the first: the way the blade came, slowly back round before her, low, and up on her right, where its edge is right again: the head is never turned over. */
const BACK_C: Bit = P('BACK_C', { ...REST, ...TWO, px: 9, yaw: 10, twist: 12, side: -8, ha: 34, hr: 32, hz: 45, sa: 48, se: 3, sr: -82, fold: 0.7, tx: -4, tw: -8, wl: 0.08, wr: 0.08 }), BACK_D: Bit = P('BACK_D', { ...BACK_C, px: 6, yaw: -12, twist: -14, ha: -18, hr: 33, hz: 45, sa: -28, se: 5, sr: -88, fold: 0.6, tw: -10 }), UP_D: Bit = P('UP_D', { ...REST, ...TWO, lon: 0.3, px: 3, yaw: -8, twist: -8, side: -12, ha: -34, hr: 32, hz: 46, sa: -60, se: 48, sr: -112, fold: 0.5, rs: 34, ls: 57, tw: -5 });
const back1: Key[] = [{ f: 41, p: BACK_C }, { f: 46, p: BACK_D }, { f: 51, p: UP_D }, { f: 56, p: HOME }, { f: 58, p: HOME }];

/** How she stands at the end of each, all of her: what comes next begins there. */
const all = (...q: Bit[]): Pose => Object.assign({}, REST, ...q) as Pose;
const END1 = all(COIL1, HIT1, OVER1, LEFT, LEFT2), END2 = all(END1, COIL2, HIT2, OVER2, RIGHT, RIGHT2), END3 = all(END2, COIL3, HIT3, OVER3, ROUND3, ROUND4);
/** Out of the hold: the head tips out to her right, its point still ahead. */
const TIP: Bit = P('TIP', { lon: 0.15, ele: 0, lx: 6, ly: 8, lz: -21, la: 10, le: -40, px: -2, ha: -58, hr: 25, hz: 46, sa: -62, se: 58, sr: -124, rs: 34, fold: 0.26 });

const MOVES: Record<string, Move> = {
  tap1: move(59, K('tap1', [{ f: 0, p: {} }, { f: 2, p: TIP }, { f: 5, p: { ...TWO, lon: 0.92, px: -7, yaw: -20, twist: -24, lean: 14, side: -4, ha: -82, hr: 18, hz: 42, sa: -140, se: 18, sr: -94, fold: 0.18, tx: 4, tw: 12 } }, { f: 8, p: COIL1, lead: 0.4 }, { f: 9, p: { sa: -184, ha: -80, hr: 20, fold: 0.2 } }, { f: 10, p: HIT1, lead: 0.4 }, { f: 13, p: OVER1 }, { f: 15, p: { ha: 76, hr: 27, hz: 39, sa: 92, se: -5, sr: -89, ele: -2, ere: -40, ls: 58, lean: 19, twist: 43, yaw: 33, py: 1 } }, { f: 18, p: LEFT }, { f: 22, p: LEFT2 }, { f: 36, p: { ...LEFT2, px: 10, ha: 90, sa: 155, se: 8, hz: 42, wl: 0.05, wr: 0.04, tw: 2 } }, ...back1]), { hit: 10 }),
  tap2: move(58, K('tap2', [{ f: 0, p: LEFT2 }, { f: 4, p: { ...LEFT2, px: 7, pz: -6, sa: 205, se: 68, sr: -174, ha: 98, hr: 18, hz: 48, fold: 0.5, yaw: 44, tx: 0, tw: -4 } }, { f: 8, p: COIL2, lead: 0.4 }, { f: 9, p: { sa: 200, ha: 84, hr: 20, fold: 0.2 } }, { f: 10, p: HIT2, lead: 0.4 }, { f: 13, p: OVER2 }, { f: 18, p: RIGHT }, { f: 22, p: RIGHT2 }, { f: 28, p: { ...RIGHT2, px: 13.5, ha: -94, sa: -152, se: 11, wl: 0.05, wr: 0.05, tw: -4 } }, { f: 36, p: BACK_A }, { f: 43, p: BACK_B }, { f: 49, p: UP_B }, { f: 55, p: HOME }, { f: 57, p: HOME }]), { hit: 10 }, END1),
  tap3: move(54, K('tap3', [{ f: 0, p: RIGHT2 }, { f: 4, p: { ...RIGHT2, pz: -4, yaw: -62, twist: -50, lean: 10, hy: -18, ha: -118, hr: 18, hz: 52, sa: -222, se: 66, sr: -183, fold: 0.5, px: 9, tx: -2, tw: 10, wl: 0.4, wr: 0.08 } }, { f: 9, p: COIL3, lead: 0.4 }, { f: 10, p: { sa: -222, ha: -106, hr: 20, fold: 0.22 } }, { f: 11, p: HIT3, lead: 0.4 }, { f: 14, p: OVER3 }, { f: 16, p: { ha: 106, hr: 24, hz: 44, sa: 132, se: 6, sr: -102, ele: -41, ere: -18, ls: 54, lean: 9, twist: 48, yaw: 48, py: 4, wl: 0.3 } }, { f: 19, p: ROUND3 }, { f: 25, p: ROUND4 }, { f: 35, p: { ...UP_L, wl: 0.05, wr: 0.05 } }, { f: 43, p: OVER_L }, { f: 51, p: HOME_L }, { f: 53, p: HOME_L }]), { hit: 11 }, END2),
};

MOVES.tap2 = out(MOVES.tap2, MOVES.tap1, 18); MOVES.tap3 = out(MOVES.tap3, MOVES.tap2, 18);

/** Wound up out of her stand, where she taps again late (two and three), or out of the end of the third (one): only the pictures before the blow (godot/scripts/first/necromancer.gd says when). */
MOVES.in1 = move(10, K('in1', [{ f: 0, p: END3 }, { f: 3, p: { ...TWO, lon: 0.6, px: 2, pz: -3, yaw: 14, twist: 8, ha: 18, hr: 27, hz: 48, sa: 262, se: 66, sr: -108, fold: 0.5, wl: 0.2, wr: 0.06, tx: 2 } }, { f: 6, p: { ...TWO, px: -6, yaw: -14, twist: -20, ha: -72, hr: 21, hz: 45, sa: 226, se: 30, sr: -94, fold: 0.2, tx: 6, tw: 10 } }, { f: 8, p: { ...COIL1, sa: 140, se: 4 }, lead: 0.4 }, { f: 9, p: { ...COIL1, sa: 176, ha: -80, hr: 20, fold: 0.2 } }]), {}, END3);
MOVES.in1 = out(MOVES.in1, MOVES.tap3, 21);
MOVES.in2 = move(10, K('in2', [{ f: 0, p: { sr: REST.sr + 360 } }, { f: 3, p: { ...TWO, lon: 0.7, px: 0, pz: -2, yaw: 14, twist: 14, ha: 40, hr: 27, hz: 46, sa: 78, se: 30, sr: 84, fold: 0.35, tx: 2, wl: 0.05, wr: 0.1 } }, { f: 5, p: { ...TWO, px: -2, yaw: 34, twist: 34, ha: 84, hr: 20, hz: 44, sa: 158, se: 6, sr: 88, fold: 0.25, tx: 5 } }, { f: 8, p: { ...COIL2, sr: (COIL2.sr ?? 0) + 360 }, lead: 0.4 }, { f: 9, p: { sa: 200, ha: 84, hr: 20, fold: 0.2 } }]));
MOVES.in3 = move(11, K('in3', [{ f: 0, p: {} }, { f: 2, p: TIP }, { f: 5, p: { ...TWO, px: 0, pz: -4, yaw: -46, twist: -40, lean: 14, hy: -14, ha: -96, hr: 18, hz: 44, sa: -160, se: 14, sr: -92, fold: 0.2, wl: 0.35, wr: 0.08, tx: 2, ty: 4, tw: 16 } }, { f: 9, p: COIL3, lead: 0.4 }, { f: 10, p: { sa: -222, ha: -106, hr: 20, fold: 0.22 } }]));

// --- STANDING, GLIDING -----------------------------------------------------------------------------------------------------------------------------
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
/** One slow breath, a second and a half: as high over the floor as she ever goes up and down. */
const BREATH = 1.5;
/** She stands and breathes, upright, the scythe beside her; her head goes a little, slowly, and the long ends of her feathers. `n` pictures a breath, without an end. */
const stands = (n: number): Move => ({ frames: n, fps: n / BREATH, loop: true, air: (t) => [-12 - 5 * sin((t / BREATH) * TAU), 5 * sin((t / BREATH) * TAU + 1), 1], pose: (t) => { const a = (t / BREATH) * TAU, q: Pose = REST; return aimed({ ...q, pz: q.pz + 0.7 * sin(a), bend: q.bend - 0.9 * sin(a), hz: q.hz + 0.8 * sin(a - 0.4), se: q.se + 0.5 * sin(a - 0.9), hu: q.hu + 1 * sin(a - 0.4), lz: q.lz + 0.5 * sin(a), wv: 1.6, wp: (a * 180) / Math.PI, wl: 0.02 + 0.02 * sin(a), wr: 0.02 + 0.02 * sin(a) }); } });
/** UNDER WAY: crown and breast leaning a little into it, scythe upright; nothing of her goes up and down. The cloak is the one she stands in, drawn out behind her by the way itself (hangThrough), its ends parted, in long slow waves. */
const RUN: Bit = { lx: REST.lx, ly: REST.ly, lz: REST.lz, la: REST.la, le: REST.le, lr: REST.lr, lb: REST.lb, ele: REST.ele, ere: -10, px: 5, py: 0, pz: -0.5, lean: 19, side: -5, bend: 4, tilt: 2, arch: -19, nod: 5, hy: 0, hu: 9, ha: -17, hr: 37, hz: 46.5, sa: -20, se: 71.5, sr: -160, fan: 1.2, stream: 0.08, tx: -4 };
const AMBLE: Bit = { ...RUN, px: 2, lean: 15, bend: 2, arch: -19, hr: 36, se: 72.5, sa: -24, sr: -157, stream: 0, tx: -3, fan: 1.1 };
/** (`held`: as she holds it, the point the way she goes; not where she goes wound up for a throw) */
const glides = (n: number, pace: number, q0: Bit, wv: number, held = true): Move => ({
  frames: n, fps: n / BREATH, loop: true, gone: (t) => pace * t, pose: (t) => { const a = (t / BREATH) * TAU, q: Pose = { ...REST, ...q0 }; return (held ? aimed : (p: Pose) => p)({ ...q, pz: q.pz + 0.35 * sin(a), side: q.side + 0.8 * sin(a + 1), bend: q.bend + 0.5 * sin(a - 0.5), hz: q.hz + 0.35 * sin(a - 0.4), se: q.se + 0.6 * sin(a - 0.9), hu: q.hu + 0.5 * sin(a), lx: q.lx - 1 * sin(a), wv, wp: (a * 180) / Math.PI }); },
});
const V = PACE * TILE;
MOVES.stand = stands(24); MOVES.town_stand = stands(24);
MOVES.run = glides(24, V, RUN, 6.5); MOVES.town_run = glides(24, V * 0.55, AMBLE, 4);
/** SHE SETS OFF: crown and breast first, the robe stays where it was and comes after. SHE STOPS: floats on a hand's breadth, rises upright; robe and feathers go past her and settle. */
MOVES.go = { ...move(12, [{ f: 0, p: {} }, { f: 3, p: { lean: 25, bend: 7, arch: -25, hu: 7, side: -9, px: 6, se: 72, sa: -24, sr: -157, hr: 36, tx: -4, stream: 0, wv: 1.5 } }, { f: 7, p: { ...RUN, lean: 23, bend: 6, px: 7, stream: 0.05, tx: -4, wv: 4 } }, { f: 11, p: { ...RUN, wv: 6.5 } }]), gone: (t) => V * Math.max(0, t) };
{ const at = MOVES.go.pose; MOVES.go.pose = (t) => aimed(at(t)); }
const going = (M: Move, t: number): Pose => M.pose(((t % BREATH) + BREATH) % BREATH);
MOVES.halt = (() => { const at = through([{ f: 0, p: { ...RUN, wv: 6.5 } }, { f: 4, p: { ...RUN, px: 11, lean: 8, bend: 0, arch: -16, hu: 11, se: 74, sa: -25, sr: -156, hr: 35, stream: 0.03, tx: 2, wv: 5 } }, { f: 9, p: { ...REST, px: 10, lean: 7.5, bend: -2, side: -14, arch: -17, hu: 14, se: 75, stream: 0, tx: 5, wv: 3.5 } }, { f: 16, p: { ...REST, px: 5, lean: 13.5, tx: 0, wv: 2.5 } }, { f: 27, p: { ...REST, wv: 1.6 } }]); return { frames: 28, fps: 30, since: 1.5, gone: (t) => V * Math.min(0, t), pose: (t) => (t < 0 ? going(MOVES.run, t) : aimed(breath(at(t), t, 0.5))) } as Move; })();
/** SHE TURNS, an eighth of the whole round, `e` 1 to her left: head, breast, hips, and the robe round after her. Told as she faces when it is done. Hand, shaft and blade go round with her hips, the head less than a hand's breadth before them. */
const turns = (e: 1 | -1): Move => { const at = through([{ f: 0, p: { ...RUN, wv: 6.5, yaw: -40 * e, twist: 6 * e, hy: -31 * e, ty: 0 } }, { f: 4, p: { ...RUN, wv: 6, yaw: -9 * e, twist: 9 * e, hy: 0, side: -5 + 9 * e, tw: -14 * e, ty: 3 * e } }, { f: 11, p: { ...RUN, wv: 6.5 } }]), was = (t: number): Pose => { const q = going(MOVES.run, t); return { ...q, yaw: q.yaw - 45 * e, hy: q.hy - 45 * e, ha: q.ha - 45 * e, sa: q.sa - 45 * e }; }; const c = cos(-45 * e * Math.PI / 180), s = sin(-45 * e * Math.PI / 180); return { frames: 12, fps: 30, since: 1.5, went: (t) => (t < 0 ? [V * t * c, V * t * s, 0] : [V * t, 0, 0]), pose: (t) => { if (t < 0) return was(t); const q = at(t); return aimed({ ...q, ha: q.ha + q.yaw, sa: q.sa + q.yaw }); } }; };
MOVES.turn_l = turns(1); MOVES.turn_r = turns(-1);

// --- THE DEAD GET UP: she draws them on a string -----------------------------------------------------------------------------------------------------
const LOW: Bit = P('LOW', { lx: 12, ly: 9, lz: -19, la: 4, le: -6, lr: 6, lb: 0.28, ele: 0 }), DRAWN: Bit = P('DRAWN', { lx: 13, ly: 11, lz: -10, la: 14, le: 30, lr: 4, lb: 0.5, ele: 10 });
MOVES.raise = move(30, K('raise', [{ f: 0, p: {} }, { f: 4, p: { ...LOW, pz: -1.5, lean: 18, tx: 1, wl: 0.16, hu: 2 } }, { f: 11, p: { ...DRAWN, pz: 1, px: -2, lean: 7, bend: -3, side: -13, hu: 17, hy: 8, tx: -4, wl: 0.3, wr: 0.16 } }, { f: 16, p: { ...DRAWN, lz: -7, lb: 0.66, pz: 1.4, px: -2.4, lean: 6, hu: 18, wl: 0.28, wr: 0.14 } }, { f: 29, p: HOME }]), { hit: 10 });
/** The same out of the end of a sweep (one of them fell to it): the left hand lets go of the shaft and draws; the scythe goes home meanwhile. */
const ONLY = ['ha', 'hr', 'hz', 'sa', 'se', 'sr', 'rs', 'fold'] as const, its = (b: Bit): Bit => Object.fromEntries(ONLY.map((k) => [k, b[k]])) as Bit;
const drawn = (from: Bit, way: readonly Key[], n = 32): Move => { const both: Key[] = [{ f: 0, p: from }, { f: 6, p: { ...LOW, lon: 0, pz: -3, lean: 16, yaw: (from.yaw ?? 0) * 0.5, twist: (from.twist ?? 0) * 0.5, tx: 0, tw: 0, wide: 1, wl: 0.2, wr: 0.2 } }, { f: 14, p: { ...REST, ...DRAWN, pz: 0, px: 1, lean: 8, bend: -3, side: -13, hu: 17, hy: 8, wl: 0.3, wr: 0.16 } }, { f: 19, p: { ...DRAWN, lz: -7, lb: 0.66, pz: 1.2, px: -2, lean: 6, hu: 18 } }, { f: n - 1, p: HOME }]; const body = through(both.map((k) => ({ ...k, p: Object.fromEntries(Object.entries(k.p).filter(([c]) => !ONLY.includes(c as never))) as Bit })), 30, false, { ...REST, ...from }), hand = through([{ f: 0, p: its(from) }, ...way.map((k) => ({ ...k, p: its(k.p) }))], 30, false, { ...REST, ...from }); return { frames: n, fps: 30, hit: 9, pose: (t) => { const a = body(t), b = hand(t); return breath({ ...a, ...its(b) } as Pose, t, 0.5); } }; };
MOVES.raise1 = out(drawn(END1, K('raise1', [{ f: 8, p: BACK_C }, { f: 15, p: BACK_D }, { f: 22, p: UP_D }, { f: 29, p: HOME }, { f: 35, p: HOME }]), 36), MOVES.tap1, 23); MOVES.raise3 = out(drawn(END3, [{ f: 10, p: UP_L }, { f: 18, p: OVER_L }, { f: 27, p: HOME_L }, { f: 35, p: HOME_L }], 36), MOVES.tap3, 24);
MOVES.raise2 = out(drawn(END2, K('raise2', [{ f: 8, p: { ...END2, ha: -80, hr: 26, hz: 46, sa: -130, se: 6, sr: -276, rs: 32, fold: 0.75 } }, { f: 19, p: { ...END2, ha: -60, hr: 30, hz: 43, sa: -95, se: 2, sr: -276, rs: 33, fold: 0.7 } }, { f: 27, p: { ...BACK_B, ha: -8, hr: 33 } }, { f: 33, p: { ...UP_B, ha: 4, hr: 34 } }, { f: 39, p: HOME }, { f: 41, p: HOME }]), 42), MOVES.tap2, 23);
// --- BONEBURST: levelled at the spot, the shaft tipped forward over it, its point looking down --------------------------------------------------------
const DRAW: Bit = P('DRAW', { px: -8, py: 2, pz: -1, yaw: -26, twist: -24, lean: 6, side: -6, bend: -2, arch: -12, hy: 6, hu: 12, ha: -74, hr: 17, hz: 56, sa: -20, se: 86, sr: -168, rs: 33, fold: 0.1, lx: 10, ly: 6, lz: -14, la: 20, le: -20, lr: -40, lb: 0.6, tx: 5, tw: 14, wl: 0.25, wr: 0.15 });
const LEVEL: Bit = P('LEVEL', { ere: 0, px: 13, py: 2, pz: -3, yaw: -38, twist: -34, lean: 13, side: -2, bend: 2, tilt: 2, arch: -16, nod: 4, hy: 0, hu: 8, ha: -13, hr: 38, hz: 58, sa: 0, se: 2, sr: -187, rs: 31, fold: 0, lx: 14, ly: 7, lz: -13, la: 16, le: 4, lr: 20, lb: 0.35, ele: 10, tx: -20, ty: 4, tw: -26, wide: 1.2, wl: 0.85, wr: 0.15, wu: -10 });
MOVES.hold = move(30, K('hold', [{ f: 0, p: {} }, { f: 4, p: DRAW }, { f: 6, p: LEVEL }, { f: 8, p: { ...LEVEL, px: 15, hr: 39, se: 0, hz: 57, tx: -16 } }, { f: 15, p: { ...LEVEL, px: 12, se: 1, tx: -6, tw: -8, wide: 1.1, wl: 0.7 } }, { f: 23, p: { ...REST, lx: 7, ly: 7, lz: -20, ele: 0, la: 20, le: -50, px: 4, ha: -34, hr: 29, hz: 50, sa: -8, se: 46, sr: -176, fold: 0.2, yaw: -14, twist: -12, tx: 2, wl: 0.2 } }, { f: 29, p: HOME }]), { hit: 6 });
// --- THE HARVEST ---------------------------------------------------------------------------------------------------------------------------------------
/** DRAWN BACK AS BEFORE A THROW, deeper with each step: both hands on the shaft low across her hips, hips and shoulders turned off, the blade behind her right hip, its point already the way it will go, a little raised so that it is seen broad from every side; the feathers lift as if the ravens woke in them. */
const WOUND = (k: number): Bit => ({ ...TWO, px: -8 - 2 * k, py: -1, pz: -5 - 2 * k, yaw: -54 - 5 * k, twist: -44 - 4 * k, lean: 19 + 3 * k, side: 4, bend: 9, tilt: 0, arch: -16, nod: 0, hy: 0, hu: 5, ls: 58, ha: -124, hr: 22, hz: 33 - k, sa: -162 - 4 * k, se: 2 - k, sr: -66 - 3 * k, fold: 0.72 - 0.16 * k, tx: 5 + k, tw: 20, wide: 1.1, wl: 0.47 + 0.1 * k, wr: 0.34 + 0.08 * k, wu: -2 });
const shiver = (n: number, k: number): Move => ({ frames: n, fps: 30, loop: true, pose: (t) => { const a = ((t * 30) / n) * TAU, q: Pose = { ...REST, ...WOUND(k) }; return { ...q, pz: q.pz + 0.6 * sin(a) * (1 + k * 0.4), sa: q.sa + (1.2 + k) * sin(a * 2), se: q.se + (0.8 + k * 0.5) * cos(a * 2), hz: q.hz + 0.6 * sin(a + 1), wl: q.wl + 0.07 * sin(a * 2), wr: q.wr + 0.07 * sin(a * 2 + 0.9), wu: q.wu + 3 * sin(a + 0.5), twist: q.twist - 1.2 * sin(a) }; } });
MOVES.big_in = move(14, K('big_in', [{ f: 0, p: {} }, { f: 3, p: { ...TIP, lon: 0.5 } }, { f: 7, p: { ...TWO, lon: 0.9, px: -4, yaw: -28, twist: -24, ha: -90, hr: 20, hz: 40, sa: -112, se: 22, sr: -90, fold: 0.34, tx: 3 } }, { f: 13, p: WOUND(0) }]));
for (const k of [1, 2, 3]) MOVES[`big_${k}`] = shiver(16, k - 1);
const CREEP = 0.4 * V;
MOVES.big_walk = glides(24, CREEP, { ...WOUND(0), pz: -4, tx: -2, stream: 0.05 }, 3, false);
const FLUNG: Bit = P('FLUNG', { px: 9, py: 4, pz: -7, yaw: 24, twist: 34, lean: 25, side: 0, bend: 6, arch: -22, hy: 0, hu: 8, ha: 2, hr: 37, hz: 38, sa: -20, se: -4, sr: -92, fold: 0.8, lon: 0.3, tx: -22, ty: -8, tw: -40, wide: 1.35, fan: 0.4, wl: 1, wr: 1, wu: -6, ron: 1, rx: 24, ry: 9, rz: -8, ra: 12, re: 6, rr: 40, rb: 0.25, lx: 4, ly: 20, lz: -15, la: 70, le: -14, lr: 30, lb: 0.4 });
/** (her hand out after it, palm up, fingers bent: what flies is hers) */
const CALL: Bit = P('CALL', { px: 8, py: 2, pz: -2, yaw: -10, twist: -12, lean: 12, side: -4, bend: 0, arch: -14, hy: 0, hu: 12, lon: 0, ron: 0, rx: 19, ry: 3, rz: -11, ra: 4, re: 12, rr: 10, rb: 0.42, ere: 0, lx: 2, ly: 9, lz: -24, la: 10, le: -60, lr: -60, lb: 0.5, tx: -5, ty: 0, tw: 0, wide: 1.05, wl: 0.7, wr: 0.62, wu: -14, ha: 2, hr: 36, sa: 10 });
MOVES.big_go = move(20, K('big_go', [{ f: 0, p: WOUND(2) }, { f: 6, p: { ...WOUND(2), px: -19, pz: -11, yaw: -74, twist: -60, lean: 24, ha: -142, hr: 20, hz: 36, sa: -232, sr: -84, se: -2, fold: 0.5, tx: 10, tw: 32, wl: 0.85, wr: 0.75 }, lead: 0.4 }, { f: 8, lead: 0.4, p: { ...FLUNG, lon: 1, ron: 1, fold: 0.6, sa: -52, px: 14, hz: 33 } }, { f: 9, p: { ...FLUNG, ron: 0.1, lon: 0, px: 15 } }, { f: 12, p: { ...FLUNG, ron: 0, lon: 0, ry: 14, rz: -4, yaw: 30, twist: 40, tx: -14, tw: -6 } }, { f: 19, p: CALL }]), { hit: 8, thrown: [9, 99], shed: (i) => Math.min(0.5, Math.max(0, (i - 7) * 0.1)) }, { ...REST, ...WOUND(2) });
MOVES.big_wait = { frames: 20, fps: 30, loop: true, thrown: [0, 99], shed: () => 0.5, pose: (t) => { const a = ((t * 30) / 20) * TAU, q: Pose = { ...REST, ...CALL }; return { ...q, rz: q.rz + 1.2 * sin(a), ry: q.ry + 1.5 * cos(a), rb: q.rb + 0.06 * sin(a + 1), pz: q.pz + 0.5 * sin(a), wl: q.wl + 0.05 * sin(a), wr: q.wr + 0.05 * cos(a), hu: q.hu + sin(a) }; } };
/** (it comes flat into her hand, its point the way it turns; she takes the turn of it up into the hold) */
MOVES.big_end = move(28, K('big_end', [{ f: 0, p: CALL }, { f: 3, p: { ...CALL, ron: 1, ha: -16, hr: 33, hz: 50, sa: -66, se: 16, sr: -94, fold: 0.5, rs: 33, px: 5, tx: 2 } }, { f: 9, p: { ron: 1, px: -4, yaw: -22, twist: -22, pz: -2, ha: -66, hr: 23, hz: 46, sa: -52, se: 48, sr: -126, fold: 0.38, tx: 4, tw: 8, wl: 0.4, wr: 0.3 } }, { f: 27, p: HOME }]), { hit: 1, thrown: [0, 1], shed: (i) => Math.max(0, 0.5 - i * 0.08) }, { ...REST, ...CALL });
// --- THE ROLL: a sweep low over the floor, robe and feathers wrapped close and drawn out behind her, the scythe laid back along her way; STRUCK; FALLING ---------------------------
const SWOOP: Bit = P('SWOOP', { ...RUN, px: 8, pz: -19, lean: 44, bend: 22, arch: -8, side: -2, tilt: 0, nod: 0, hu: 14, ere: -40, ha: -84, hr: 31, hz: 30, sa: -160, se: 10, sr: -96, fold: 0.1, fan: 0.15, stream: 1, tx: -24, tw: 30, wide: 0.8, wv: 3, wl: 0, wr: 0 });
MOVES.roll = { ...move(14, K('roll', [{ f: 0, p: { ...RUN } }, { f: 2, p: { ...RUN, px: 8, pz: -9, lean: 34, bend: 14, arch: -14, ha: -60, hr: 28, hz: 40, sa: -84, se: 36, sr: -100, fold: 0.2, tx: -16, tw: 10, stream: 1 }, lead: 0.3 }, { f: 5, p: SWOOP }, { f: 8, p: { ...SWOOP, tw: 50, sa: -166 } }, { f: 11, p: { ...RUN, px: 7, pz: -7, lean: 30, bend: 11, ha: -62, hr: 29, hz: 40, sa: -76, se: 42, sr: -108, fold: 0.22, tx: -16, tw: 20, stream: 1 } }, { f: 13, p: { ...RUN } }]), {}, { ...REST, ...RUN }), since: 1.5, gone: (t) => (t < 0 ? V : 300) * t };
{ const m = MOVES.roll, p = m.pose; m.pose = (t) => (t < 0 ? going(MOVES.run, t) : p(t)); }
MOVES.struck_f = move(11, K('struck_f', [{ f: 0, p: {} }, { f: 3, p: { px: -8, pz: -1, lean: -6, bend: -14, arch: -26, hu: 24, side: -8, ha: -50, hz: 50, se: 80, tx: 8, wl: 0.4, wr: 0.34, lx: 12, ly: 6, lz: -14 } }, { f: 5, p: { px: -6, pz: -2, lean: 8, bend: 8, hu: 4, tx: 3, wl: 0.25, wr: 0.2, se: 68 } }, { f: 10, p: HOME }]));
MOVES.struck_b = move(11, K('struck_b', [{ f: 0, p: {} }, { f: 3, p: { px: 8, pz: -1, lean: 26, bend: 6, arch: -38, hu: 26, ha: -36, hz: 46, se: 58, tx: -10, wl: 0.45, wr: 0.4, lx: 13, ly: 8, lz: -12 } }, { f: 5, p: { px: 7, pz: -2, lean: 24, bend: 8, hu: 4, tx: -4, wl: 0.25, wr: 0.2, lx: 4, ly: 8, lz: -19 } }, { f: 10, p: HOME }]));
MOVES.fall = move(50, K('fall', [{ f: 0, p: {} }, { f: 4, p: { px: -6, lean: -4, bend: -12, arch: -28, hu: 30, ha: -52, hr: 28, hz: 50, se: 78, wl: 0.6, wr: 0.6, tx: 6 } },
  { f: 8, p: { px: -8, pz: -10, lean: 2, bend: 2, arch: -12, hu: 8, ron: 0.45, rx: 16, ry: -10, rz: -12, hz: 44, hr: 30, sa: -34, se: 56, sr: -140, lies: 1, wl: 0.5, wr: 0.45 }, lead: 0.2 },
  { f: 12, p: { ron: 0, pz: -18, over: -26, hz: 24, hr: 34, ha: -56, sa: -48, se: 24, sr: -112, hu: 0 } },
  { f: 17, p: { px: -14, pz: -32, lean: 0, side: -8, bend: -2, arch: -6, over: -62, rx: 4, ry: -20, rz: -12, ra: -60, re: -30, rb: 0.35, hz: 1.8, hr: 40, ha: -60, sa: -54, se: 0, sr: -90, wl: 0.8, wr: 0.8, wu: -48, tx: 0 } },
  { f: 21, p: { px: -18, pz: -40, lean: 0, side: -4, bend: 0, tilt: 2, arch: -4, nod: 2, over: -84, hu: 4, hy: 22, hz: 3.2, lx: 2, ly: 16, lz: -22, la: 40, le: -60, lr: 0, lb: 0.3, wl: 0.9, wr: 0.9, wu: -72, rz: -18 } },
  { f: 25, p: { pz: -39, over: -82, hz: 1.6 } }, { f: 30, p: { pz: -40.5, over: -85, hy: 26 } }, { f: 49, p: { hy: 28, wl: 0.86, wr: 0.86 } }]));

// --- HOME: she comes down out of the sky on both her wings; they close as her robe is on the floor (by how high she is: godot/scripts/first/necromancer.gd) ------------------------
MOVES.glide = move(20, K('glide', [{ f: 0, p: { wl: 1, wr: 1, wu: 20, pz: 1, lean: 8, arch: -24, hu: 18, lx: 6, ly: 17, lz: -14, la: 60, le: -10, lr: 0, lb: 0.3, ele: 0, ha: -52, hr: 28, hz: 49, sa: -30, se: 64, sr: -154, tx: -7, wv: 4, fan: 0.6 } }, { f: 8, p: { wl: 1, wr: 1, wu: 6, wp: 160 } }, { f: 14, p: { wl: 0.75, wr: 0.75, wu: -10, pz: -2, lean: 14, tx: 1, wp: 250 } }, { f: 19, p: { ...HOME, wl: 0.3, wr: 0.3, pz: 0, wp: 300 } }]));

// --- SHE SWEEPS AS SHE GOES: carried on the way she goes (0 the way she looks, 2 away from it), her robe drawn out behind her; breast, arms and scythe do the sweep; from its beginning to ten pictures after the blow
for (const m of ['tap1', 'tap2', 'tap3']) for (const d of [0, 2]) {
  const T = MOVES[m], e = d ? -1 : 1;
  MOVES[`${m}_walk${d}`] = { frames: T.hit! + 11, fps: 30, hit: T.hit, since: 1.5, gone: (t) => e * V * (t < 0 ? (d ? 0 : 1) : d ? 0.4 : 0.7) * t, pose: (t) => {
    if (t < 0 && m === 'tap1' && !d) return going(MOVES.run, t);
    const q = T.pose(t);
    return { ...q, tx: q.tx * 0.5 - (d ? 7 : 9), ty: q.ty * 0.6, tw: q.tw * 0.7, stream: 0.08 * (1 - Math.max(q.wl, q.wr)) * (d ? 0 : 1), fan: q.fan * 0.7, wv: 2.5, wp: t * 240 };
  } };
}

return MOVES;
}
export const MOVES = movesWith(MEND);

// --- shown ----------------------------------------------------------------------------------------------------------------------------------------
const kept = new Map<string, Hang[]>();
/** Picture `i` of move `m`: her pose, and how all that hangs on her hangs then. */
export function shotOf(m: string, i: number): { q: Pose; around: { hang: Hang; bare?: boolean; shed?: number } } {
  const M = MOVES[m]; let h = kept.get(m);
  if (!h) kept.set(m, (h = hangThrough(M)));
  return { q: M.pose(i / M.fps), around: { hang: h[Math.min(i, h.length - 1)], ...(M.thrown && i >= M.thrown[0] && i < M.thrown[1] ? { bare: true } : {}), ...(M.shed ? { shed: M.shed(i) } : {}) } };
}
export const boneAt = (m: string, i: number): Sk => solve(MOVES[m].pose(i / MOVES[m].fps));
