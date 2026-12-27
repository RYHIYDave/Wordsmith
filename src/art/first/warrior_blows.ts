// WHAT THE WARRIOR DRAWN LARGE DOES WITH HIS GREAT SWORD (art/warrior_first.ts paints him, art/warrior_first_moves.ts has his guard and his run). Begun from the poses his figure's painter had
// laid down; the count, the times and the strength of the blows are today's: every blow lands on the tenth picture, a third of a second in, and a new one may begin 27 pictures after the last.
//   THE CHAIN, three real blows of a man with a two-handed sword, each begun where the last one ended, round his body:
//     ONE    THE MOW       a batter's swing: out of the tail guard he loads, hips and shoulders wound away, the blade laid up behind his right shoulder; the step, the hips, and it comes
//                          level through everything before him and goes on round behind his left side
//     TWO    THE RIP       a backhand ripped up out of that twist: he sinks into it, the point drops low behind him, the right foot passes, and he comes up off it, the blade from low left up
//                          through whatever stands there and out over his right shoulder
//     THREE  THE CLEAVER   from up there, both feet off the floor and all of him behind it: high right down through to low left; the point goes through the floor before him, it drags him round,
//                          he catches it, and wrenches it back into his guard. (It is no hammer blow: the edge goes on through, it is never buried.)
// THE BODY DOES THE HITTING: back foot, hips, shoulders, arms, blade, one after the other; he overshoots and has to catch what it weighs.
// THE STROKE of steel is a picture of its own that lies over him (`blowPicture` `over`), what stands before it cut out of it.
import { TUNE } from '../../game/defs';
import { UNITS_PER_TILE } from '../moves3';
import { WF_BODY, clothNow, hangCoat, paintFirst, swordOf } from '../warrior_first';
import type { Coat } from '../warrior_first';
import { WF_REST } from '../warrior_first_moves';
import { FRIEND_RIM } from '../hero3_knight';
import type { WuSide } from '../warrior_up';
import { bonesAt, solve } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { Px } from '../../engine/px';
import { layBrush, laySplinters } from './stroke';

const B0 = WF_BODY, R = WF_REST, FR = 1 / 30, D = Math.PI / 180;
type P = Partial<Bones>;
export const HIT = 10;

// --- how a pose is said ---------------------------------------------------------------------------------------------------------------------------
/** A foot on its toes: how much higher its ankle is. */
const onToes = (deg: number): number => { const a = deg * D; return B0.ball * Math.sin(a) + B0.ankle * Math.cos(a) - B0.ankle; };
/** The hilt where it is on his own floor (ahead, to his left, up); the blade's way: round (degrees to his left) and up; and its roll. */
const hold = (x: number, y: number, z: number, az: number, el: number, roll = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, wRoll: roll });
/** The left foot, the right foot: where its ankle is from where it stands easy (ahead, to his left, up), on its toes by so many degrees, turned, and the way its knee points. */
const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): P => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
const Q = (x: number, y: number, z = 0, toes = 0, turn = -44, knee = -32): P => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });
const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'out'] as const;
/** Keys laid on one smooth curve that never overshoots: a key is reached exactly, nothing turns back between two that go on. */
export function flow(keys: readonly Key3[], step = FR / 2): Key3[] {
  const pose = keys.map((k) => ({ ...R, ...k.pose }) as Bones & Record<string, number>), T = keys.map((k) => k.at), n = pose.length, tan: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y = pose.map((p) => (p[f] as number) ?? 0), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const t = 3 / Math.sqrt(r); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    tan[f] = m;
  }
  const out: Key3[] = [], end = T[n - 1], N = Math.round(end / step);
  for (let j = 0; j <= N; j++) {
    const t = Math.min(end, j * step);
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = h > 0 ? (t - T[i]) / h : 0, a = 2 * u ** 3 - 3 * u ** 2 + 1, b = u ** 3 - 2 * u ** 2 + u, c = -2 * u ** 3 + 3 * u ** 2, e = u ** 3 - u ** 2, p: Record<string, number> = {};
    for (const f of FIELDS) p[f] = a * ((pose[i][f] as number) ?? 0) + b * h * tan[f][i] + c * ((pose[i + 1][f] as number) ?? 0) + e * h * tan[f][i + 1];
    out.push({ at: t, ease: 'lin', pose: { ...p, rhIn: pose[i].rhIn, lhIn: pose[i].lhIn } as P });
  }
  return out;
}

/** What the rules' step has carried him, in his own lengths, not yet given back at a picture (the pictures give it back in their first four: godot/scripts/warrior_moves.gd step_left). */
export const STEP = TUNE.swingStep * UNITS_PER_TILE;
export const stepLeft = (f: number): number => STEP * Math.max(0, 1 - f / 4);
const back = (p: P, far: number): P => ({ ...p, px: (p.px ?? R.px) - far, lfx: (p.lfx ?? R.lfx) - far, rfx: (p.rfx ?? R.rfx) - far, ...(p.rhIn === undefined || p.rhIn === 2 ? { rhIn: 2 as const, rhx: (p.rhx ?? R.rhx) - far } : {}) });
const stepped = (keys: readonly Key3[]): Key3[] => keys.map((k) => ({ ...k, pose: back(k.pose, stepLeft(k.at / FR)) }));
/** A pose of a blow at a picture, as a key of another. */
const poseOf = (keys: readonly Key3[], f: number): P => { const q = { ...bonesAt(keys, R, f * FR) } as Record<string, unknown>; for (const x of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete q[x]; return q as P; };
/** (his guard, its blade told as it is reached: so many turns to the left of where it is) */
const home = (turns: number): P => ({ wAz: R.wAz + 360 * turns });

export interface Blow { name: string; keys: readonly Key3[]; n: number; hit: number; /** which way it goes, for the grain of the stroke */ seed: number; /** the picture its coat goes on from: of which blow, which picture */ after?: { blow: string; f: number }; /** what the world answers (godot/scripts/first/answers.gd) */ answer?: Record<string, unknown> }

// --- ONE: THE MOW ---------------------------------------------------------------------------------------------------------------------------------
const oneKeys = ((): Key3[] => {
  // (loaded: all of him on the bent back leg, hips and shoulders wound right away from the mark, the front heel up, the blade up behind his right shoulder; the head stays on the mark)
  const load: P = { ...L(17, 2, 0.4, 26, -4, 0), ...Q(-27, -3, 0, 0, -72, -52), px: -18, py: -3, pz: -12.5, yaw: -64, twist: -48, pitch: -1, bend: 4, side: -9, hunch: 6, faceTurn: 4, faceUp: 5, ...hold(-24, -11, 41, 128, 30) };
  const low: P = { ...L(39, 1, 0, 0, 10, 10), ...Q(-19, -3, 0, 52, -8, -8), px: 19, py: 2, pz: -13.5, hunch: 5, faceUp: 4 };
  return [
    at(0), at(2.6, { ...L(22, 1.5, 1.4, 6, 4, 8), ...Q(-26, -2.5, 0, 0, -62, -45), px: -8, py: -1, pz: -9.5, yaw: -51, twist: -36, pitch: 4, bend: 8, side: -7 }, hold(-16, -17, 30, 170, -8)),
    at(6, load, { px: -16.5, pz: -12, yaw: -61, twist: -45 }, hold(-23, -13, 39, 136, 22)), at(8, load),
    // THE STRIKE: the front foot goes out, the hips are round already, the hilt runs before the blade, which has only just dropped flat behind him ...
    at(9, { ...L(32, 1, 5, -10, 6, 10), ...Q(-25, -3, 0.9, 34, -34, -24), px: 5, py: -1, pz: -10, yaw: -8, twist: -50, pitch: 7, bend: 9, side: -5, hunch: 6, faceUp: 3 }, hold(3, -19.5, 38, 236, -3)),
    // ... and level through whatever stands there, his whole length behind it
    at(10, low, { yaw: 30, twist: 10, pitch: 17, bend: 16, side: -2 }, hold(46, 0, 36, 362, -4)),
    // (it bites, and goes on, slower and slower, round him; it draws the shoulders after it, and then the back foot)
    at(11, low, { px: 20.5, yaw: 38, twist: 18, pitch: 17, bend: 17 }, hold(43, 12, 35, 386, -4)),
    at(12, low, { px: 21, yaw: 46, twist: 26, pitch: 15, bend: 17, side: 1 }, hold(37, 21, 35, 412, -3)),
    at(13.5, low, { px: 21, yaw: 54, twist: 34, pitch: 13, bend: 16, side: 2 }, hold(27, 28, 35, 447, -2)),
    at(16, low, { ...Q(-14, -2, 0.6, 46, 2, 0), px: 20, pz: -13, yaw: 63, twist: 42, pitch: 10, bend: 14, side: 3, faceUp: 3 }, hold(13, 31, 34, 494, -4)),
    at(20, low, { ...Q(-9, -2, 0.4, 40, 10, 6), px: 18.5, pz: -12.5, yaw: 69, twist: 46, pitch: 8, bend: 13, side: 3, faceUp: 3 }, hold(3, 29, 32, 528, -10)),
    at(27, low, { ...Q(-9, -2, 0, 38, 12, 8), px: 17, pz: -13.6, yaw: 71, twist: 47, pitch: 8, bend: 15, side: 3, faceUp: 3 }, hold(-1, 27, 30, 538, -14)),
    // (nothing follows: he draws the back foot under him, the blade is lifted round before him and over, and laid back into his guard)
    at(32, { ...L(36, 1, 0, 0, 9, 8), ...Q(-16, -2.5, 1.2, 20, -10, -8), px: 11, pz: -9, yaw: 36, twist: 28, pitch: 5, bend: 9 }, hold(17, 19, 43, 544, 36)),
    at(35.4, { ...L(33, 1, 1.4, 0, 9, 9), ...Q(-20, -2.5, 0, 10, -28, -22), px: 6, pz: -6.5, yaw: 6, twist: 5, pitch: 4, bend: 4 }, hold(25, -2, 50, 540, 74)),
    at(39, { ...L(29, 1, 0.8, 0, 8, 10), ...Q(-24, -2, 0, 0, -46, -36), px: 0, pz: -7, yaw: -26, twist: -16, pitch: 5, bend: 6 }, hold(5, -18, 42, 536, 24)),
    at(42.5, home(1)),
  ];
})();
const ONE = flow(oneKeys), FROM1 = 27.5, END1 = poseOf(ONE, FROM1);

// --- TWO: THE RIP ---------------------------------------------------------------------------------------------------------------------------------
const twoKeys = ((): Key3[] => {
  // (sunk deep into the twist, his back half to the mark, the blade wound round behind him, its point just over the floor; he looks at the mark over his right shoulder)
  const coil: P = { ...L(30, 2, 0, 0, 26, 20), ...Q(-2, -6, 3.4, 16, 6, 2), px: 9, py: 3, pz: -19.5, yaw: 84, twist: 54, pitch: 6, bend: 18, side: 6, hunch: 9, faceTurn: 22, faceUp: 6, ...hold(-13, 19, 21.5, 596, -17) };
  const up: P = { ...L(16, 2, 0, 48, 4, 4), ...Q(36, -2, 0, 0, -14, -12), px: 24, py: -1, pz: -9, hunch: 0, faceUp: 6 };
  return [
    at(0, END1), at(3, { ...L(38, 1.5, 0, 0, 16, 14), ...Q(-9, -3, 1.6, 30, 10, 6), px: 13, py: 2, pz: -15, yaw: 78, twist: 50, pitch: 7, bend: 15, side: 4, faceTurn: 14, faceUp: 5 }, hold(-6, 27, 33, 560, 2)),
    at(6.2, coil, { px: 9.5, pz: -18.4, yaw: 82, twist: 53 }, hold(-12, 21, 24, 587, -13)), at(8, coil),
    // THE STRIKE: he comes up off the bent leg over the right foot; hips, then back, then arms unwinding, the blade the last of him
    at(9, coil, { ...L(23, 2, 0, 28, 14, 10), ...Q(28, -3, 4, -12, -6, -6), px: 17, pz: -14, yaw: 34, twist: 48, pitch: 10, bend: 14, side: 2, faceTurn: 6 }, hold(10, 28, 24, 494, -20)),
    at(10, up, { yaw: -10, twist: -8, pitch: 12, bend: 8, side: -4 }, hold(49, 5, 38, 364, 4)),
    at(11, up, { px: 25, pz: -8, yaw: -20, twist: -16, pitch: 8, bend: 3, side: -6 }, hold(47, -6, 46, 340, 18)),
    at(12, up, { px: 25, pz: -7, yaw: -30, twist: -24, pitch: 4, bend: -2, side: -8 }, hold(41, -15, 54, 316, 33)),
    at(13.5, up, { px: 24, pz: -6, yaw: -40, twist: -32, pitch: 1, bend: -7, side: -9 }, hold(30, -22, 63, 282, 48)),
    at(16, up, { ...L(18, 2, 0, 44, 4, 4), px: 23, pz: -5.4, yaw: -48, twist: -38, pitch: -2, bend: -11, side: -8 }, hold(15, -22, 70, 240, 52)),
    at(20, up, { ...L(20, 2, 0, 40, 4, 4), px: 22, pz: -5.8, yaw: -52, twist: -40, pitch: -3, bend: -12, side: -7 }, hold(6, -18, 71, 212, 44)),
    at(27, up, { ...L(20, 2, 0, 38, 4, 4), px: 21, pz: -7, yaw: -52, twist: -40, pitch: -2, bend: -10, side: -6 }, hold(4, -17, 69, 204, 38)),
    // (nothing follows: the right foot goes back, and it sinks behind his shoulder into his guard)
    at(33, { ...L(22, 1.5, 0, 24, 6, 6), ...Q(18, -3, 5, 4, -22, -16), px: 13, pz: -6.4, yaw: -48, twist: -37, pitch: 1, bend: -4, side: -6 }, hold(0, -18, 58, 196, 20)),
    at(37.5, { ...L(25, 1, 0, 6, 8, 9), ...Q(-14, -3, 3, 10, -40, -30), px: 3, pz: -7, yaw: -42, twist: -29, pitch: 4, bend: 4 }, hold(-5, -17.5, 42, 183, -6)),
    at(42.5),
  ];
})();
const TWO = flow(twoKeys), FROM2 = 27.5, END2 = poseOf(TWO, FROM2);

// --- THREE: THE CLEAVER ---------------------------------------------------------------------------------------------------------------------------
const threeKeys = ((): Key3[] => {
  // (from up there he gathers and goes: off both feet, his back a bow from the heel to the hilt, the blade hung down behind it)
  const hang: P = { ...L(36, 2, 12, 8, 6, 20), ...Q(-1, -4, 13, 68, -12, -4), px: 17, py: 0, pz: 7, yaw: -40, twist: -34, pitch: -8, bend: -24, side: -7, hunch: 0, faceTurn: 2, faceUp: 2, ...hold(-6, -10, 80, 190, -30) };
  const down: P = { ...L(56, 1, 0, 0, 8, 16), ...Q(-12, -2, 0, 60, -6, -6), px: 31, pz: -18, hunch: 9, faceUp: 0 };
  return [
    at(0, END2), at(2.6, { ...L(24, 2, 0, 34, 6, 8), ...Q(34, -2, 0, 0, -14, -10), px: 22, pz: -14.5, yaw: -52, twist: -40, pitch: 6, bend: 5, side: -6, hunch: 4, faceUp: 4 }, hold(9, -21, 56, 202, 24)),
    at(5.4, hang, { ...L(27, 2, 7, 26, 6, 14), ...Q(20, -4, 4, 44, -14, -8), px: 19, pz: 1, yaw: -40, twist: -33, pitch: -3, bend: -13 }, hold(1, -14, 76, 194, 6)), at(8, hang),
    // THE STRIKE: he comes down on the left foot; hips, back, arms, and the blade over his right shoulder ...
    at(9, { ...L(51, 1, 5, -12, 6, 18), ...Q(-7, -3, 7, 70, -10, -4), px: 28, pz: -5, yaw: -2, twist: -32, pitch: 13, bend: 1, side: -5, hunch: 4, faceUp: 4 }, hold(25, -13, 80, 208, 66)),
    // ... and all he weighs goes through, down across, his whole length one line from the back heel to the point
    at(10, down, { yaw: 22, twist: 6, pitch: 24, bend: 24, side: 0 }, hold(60, 1, 34, 368, -13)),
    // (through the floor before him, slower, and on; it drags him round after it)
    at(11, down, { px: 32.5, pz: -19.6, yaw: 32, twist: 15, pitch: 25, bend: 28, side: 4 }, hold(57, 14, 25, 394, -25.5)),
    at(12, down, { px: 33, pz: -20.4, yaw: 42, twist: 24, pitch: 24, bend: 29, side: 6 }, hold(51, 24, 23, 420, -23.5)),
    at(13.5, down, { ...Q(-10, -1, 1.5, 54, 6, 4), px: 33.5, pz: -20.4, yaw: 55, twist: 36, pitch: 21, bend: 27, side: 8, faceTurn: 6 }, hold(41, 32, 23, 456, -16)),
    at(16, down, { ...L(56, 1, 0, 0, 26, 26), ...Q(2, 6, 4, 26, 42, 34), px: 34, pz: -19, yaw: 71, twist: 45, pitch: 13, bend: 21, side: 8, faceTurn: 18 }, hold(28, 35, 26, 498, -10)),
    // (the back foot is flung out and catches him; a breath, low, looking up at who still stands)
    at(18.5, down, { ...L(56, 1, 0, 0, 30, 28), ...Q(8, 10, 0, 0, 52, 42), px: 33, pz: -18.6, yaw: 76, twist: 45, pitch: 10, bend: 19, side: 6, faceTurn: 20, faceUp: 6 }, hold(21, 33, 27, 518, -12)),
    // (and he wrenches it back: hips first, up over his head, round, and into his guard)
    at(21.5, { ...L(50, 1, 0, 0, 18, 18), ...Q(0, 3, 1.4, 20, 14, 12), px: 26, pz: -13, yaw: 40, twist: 40, pitch: 7, bend: 9, side: 2, faceTurn: 10 }, hold(33, 24, 43, 530, 34)),
    at(24, { ...L(43, 1, 1.5, 0, 10, 12), ...Q(-9, 0, 1, 24, -18, -12), px: 15, pz: -8, yaw: -4, twist: 0, pitch: 4, bend: 2 }, hold(30, -8, 55, 534, 66)),
    at(26.6, { ...L(34, 1, 1.4, 0, 9, 10), ...Q(-19, -1.5, 1.2, 10, -42, -32), px: 4, pz: -8.6, yaw: -33, twist: -21, pitch: 6, bend: 7 }, hold(4, -20, 41, 533, 14)),
    at(30, { ...home(1), pz: R.pz - 1.2 }), at(32, home(1)),
  ];
})();
const THREE = flow(threeKeys);

export const BLOWS = {
  cut1: { name: 'cut1', keys: flow(stepped(oneKeys)), n: 43, hit: HIT, seed: 3 } as Blow,
  cut2: { name: 'cut2', keys: flow(stepped(twoKeys)), n: 43, hit: HIT, seed: 11, after: { blow: 'cut1', f: FROM1 } } as Blow,
  cut3: { name: 'cut3', keys: flow(stepped(threeKeys)), n: 33, hit: HIT, seed: 23, after: { blow: 'cut2', f: FROM2 }, answer: { kick: 3, shove: 1.3, chips: 1.5, throw: 2.1, high: 38 } } as Blow,
} as const;
/** (as the force card reads them: the rules' step left out, as it was for the measures) */
export const BLOWS_BARE = { cut1: ONE, cut2: TWO, cut3: THREE };
export const blowBones = (keys: readonly Key3[], f: number): Posed => bonesAt(keys, R, f * FR);
const SOLVED = new Map<string, Skeleton>();
export const blowSkeleton = (keys: readonly Key3[], f: number): Skeleton => solve(B0, blowBones(keys, f));
/** Him in a blow at a picture, solved once. */
export function inBlow(m: Blow, f: number): Skeleton { const k = `${m.name} ${f.toFixed(3)}`; let s = SOLVED.get(k); if (!s) SOLVED.set(k, (s = blowSkeleton(m.keys, f))); return s; }

// --- his coat, stepped through the whole blow 240 times a second, from how the blow before it left it ----------------------------------------------
const DT = 1 / 240, COATS = new Map<string, Coat[]>();
export function coatOf(m: Blow): Coat[] {
  const had = COATS.get(m.name);
  if (had) return had;
  const s0 = inBlow(m, 0), H = hangCoat(s0, [0, 0, 0]), out: Coat[] = [], copy = (): Coat => H.map((h) => h.rows());
  const wind = (t: number): V3 => { const g = 1 + 0.3 * Math.sin(t * 7); return [-46 * g, 8 * g, 4]; };
  if (m.after) { const c = coatOf(BLOWS[m.after.blow as keyof typeof BLOWS]); H.forEach((h, i) => h.lay(c[Math.round(m.after!.f)][i])); } else for (let i = 0; i < 1.2 / DT; i++) { const now = clothNow(s0, wind(i * DT - 1.2)); H.forEach((h, n) => h.step(now[n], DT)); }
  out.push(copy());
  for (let f = 1; f < m.n; f++) {
    for (let i = 1; i <= FR / DT; i++) { const now = clothNow(blowSkeleton(m.keys, f - 1 + (i * DT) / FR), wind((f - 1) * FR + i * DT)); H.forEach((h, n) => h.step(now[n], DT)); }
    out.push(copy());
  }
  COATS.set(m.name, out);
  return out;
}

// --- the stroke of steel -----------------------------------------------------------------------------------------------------------------------------
/** By picture of a blow: since when it is seen, how much of it is left, how far in along the blade it reaches where it is newest. (9: as it comes; 10: it goes through; then it tears and is gone) */
const STROKE: Readonly<Record<number, readonly [number, number]>> = { 9: [8.2, 1], 10: [8.86, 1], 11: [9.5, 0.82], 12: [10.3, 0.5], 13: [11.2, 0.26] };
function strokePath(m: Blow, f: number): { root: V3; tip: V3 }[] | null {
  const q = STROKE[f - m.hit + HIT];
  if (!q) return null;
  const from = q[0] + m.hit - HIT, N = 30;
  return Array.from({ length: N + 1 }, (_, i) => { const w = swordOf(blowSkeleton(m.keys, f + ((from - f) * i) / N)); return { root: w.guard, tip: w.tip }; });
}
function splinters(m: Blow, f: number): { at: V3; way: V3; t: number } | null {
  if (f < m.hit || f > m.hit + 5) return null;
  const a = swordOf(blowSkeleton(m.keys, m.hit - 0.12)).tip, b = swordOf(blowSkeleton(m.keys, m.hit + 0.12)).tip, d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  return { at: b, way: [(d[0] / l) * 420, (d[1] / l) * 420, (d[2] / l) * 420 + 40], t: (f - m.hit + 0.35) / 30 };
}
/** HIM IN A BLOW, from a side: `d` him; with `full` the stroke of steel lies over him in it. `over`: the stroke alone, what of him stands before it cut out (null: there is none). */
export function blowPicture(m: Blow, side: WuSide, f: number, full = false, wantOver = full): { d: Uint8ClampedArray; over: Uint8ClampedArray | null } {
  const s = inBlow(m, f), coat = coatOf(m)[Math.min(m.n - 1, Math.round(f))], him = paintFirst(s, side, { coat }, FRIEND_RIM).drawn;
  const path = strokePath(m, f), sp = splinters(m, f);
  let over: Uint8ClampedArray | null = null;
  if (wantOver && (path || sp)) {
    const both = paintFirst(s, side, { coat, with: (form, cam) => { if (path) layBrush(form, path, { left: STROKE[f - m.hit + HIT][1], seed: m.seed }); if (sp) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 7, m.seed); } }, null).drawn;
    over = new Uint8ClampedArray(both.px.d.length);
    for (let i = 0; i < both.part.length; i++) if (both.part[i] >= 0 && both.names[both.part[i]].startsWith('sweep')) over.set(both.px.d.subarray(i * 4, i * 4 + 4), i * 4);
  }
  if (!full || !over) return { d: him.px.d, over };
  const d = new Uint8ClampedArray(him.px.d);
  for (let i = 0; i < d.length; i += 4) if (over[i + 3]) d.set(over.subarray(i, i + 4), i);
  return { d, over };
}
void Px;
