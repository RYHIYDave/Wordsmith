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
import { aimFor, bonesAt, solve } from '../skeleton';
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
// ALL THAT FOLLOWS IS SAID ON THE FLOOR HE STANDS ON ONCE THE STEP IS MADE: a foot that is down has one number from its first picture to its last, and stays where it is.
const moved = (p: P, far: number): P => ({ ...p, px: (p.px ?? R.px) + far, lfx: (p.lfx ?? R.lfx) + far, rfx: (p.rfx ?? R.rfx) + far, rhIn: 2 as const, rhx: (p.rhx ?? R.rhx) + far });
/** (as the force card reads them: the step left out, as it was for the measures) */
const bare = (keys: readonly Key3[]): Key3[] => keys.map((k) => ({ ...k, pose: moved(k.pose, stepLeft(k.at / FR)) }));
/** A pose of a blow at a picture, as a key of another, where that one's step has left it. */
const poseOf = (keys: readonly Key3[], f: number): P => { const q = { ...bonesAt(keys, R, f * FR) } as Record<string, unknown>; for (const x of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete q[x]; return moved(q as P, -STEP); };
/** The same blade told the other way over: its point beyond straight up, so that a cut goes over his head and not round it. */
const over = (p: P): P => ({ ...p, wAz: (p.wAz ?? R.wAz) - 180, wEl: 180 - (p.wEl ?? R.wEl) });
/** (his guard, its blade told as it is reached: so many turns to the left of where it is) */
const home = (turns: number): P => ({ wAz: R.wAz + 360 * turns });

const V = { sub: (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a: V3): number => Math.hypot(...a) };
const pointOf = (p: P): V3 => { const a = (p.wAz ?? 0) * D, e = (p.wEl ?? 0) * D; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; };
/** THE EDGE LEADS: as fast as the blade goes, it is turned till one of its two edges looks the way it goes; hanging or at rest it lies in his hands as his pose says. (It never turns more than it must:
 * both edges cut.) */
function edged(keys: readonly Key3[]): Key3[] {
  const N = keys.length, mid = keys.map((k) => { const q = k.pose as P, d = pointOf(q); return [(q.rhx ?? 0) + d[0] * 40, (q.rhy ?? 0) + d[1] * 40, (q.rhz ?? 0) + d[2] * 40] as V3; });
  const near = (v: number, to: number): number => v + 180 * Math.round((to - v) / 180);
  let last = R.wRoll;
  return keys.map((k, i) => {
    const q = k.pose as P, d = pointOf(q), a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), v = V.sub(mid[b], mid[a]), across = V.sub(v, [d[0] * V.dot(v, d), d[1] * V.dot(v, d), d[2] * V.dot(v, d)]);
    const speed = V.len(across) / Math.max(1e-6, (keys[b].at - keys[a].at) / FR), w = Math.max(0, Math.min(1, (speed - 5) / 16)), want = near(aimFor(d, across).wRoll, last), rest = near(q.wRoll ?? 0, last);
    const aim = rest + (near(want, rest) - rest) * w * w * (3 - 2 * w), most = 24, turn = Math.max(-most, Math.min(most, near(aim, last) - last));
    // (no faster than his wrists turn it: so many degrees in half a picture; in the strike itself as fast as it will)
    last = speed > 40 ? near(aim, last) : last + turn;
    return { ...k, pose: { ...q, wRoll: last } };
  });
}

export interface Blow { name: string; keys: readonly Key3[]; n: number; hit: number; /** which way it goes, for the grain of the stroke */ seed: number; /** the picture its coat goes on from: of which blow, which picture */ after?: { blow: string; f: number }; /** what the world answers (godot/scripts/first/answers.gd) */ answer?: Record<string, unknown> }

// --- ONE: THE MOW ---------------------------------------------------------------------------------------------------------------------------------
const oneKeys = ((): Key3[] => {
  // (loaded: all of him on the bent back leg, hips and shoulders wound right away from the mark, the front heel up, the blade up behind his right shoulder; the head stays on the mark)
  const load: P = { ...L(5, 2, 4.5, 24, -6, 4), ...Q(-31, -4, 0, 0, -72, -52), px: -26.5, py: -3, pz: -13, yaw: -64, twist: -48, pitch: -1, bend: 2, side: -26, hunch: 6, faceTurn: 4, faceUp: 5, ...hold(-36, -10, 41.5, 128, 33) };
  const low: P = { ...L(27, 2, 0, 0, 10, 10), ...Q(-22, -4, 0, 54, -8, -8), px: 6, py: 2, pz: -14.5, hunch: 5, faceUp: 4 };
  return [
    at(0, moved(R, -STEP)), at(1.4, { ...L(14, 1, 0, 3, 8, 9), ...Q(-35, -3, 2.4, 8, -58, -43), px: -15, py: -0.6, pz: -9, yaw: -42, twist: -28, pitch: 6, bend: 9, side: -6 }, hold(-20.5, -16, 30, 172, -17)),
    at(3, { ...L(13, 1.5, 0, 14, 4, 6), ...Q(-31, -4, 0, 0, -66, -48), px: -18.5, py: -1.5, pz: -10.5, yaw: -52, twist: -37, pitch: 4, bend: 8, side: -10 }, hold(-24.5, -17, 32, 164, 0)),
    at(6, load, { px: -24.8, pz: -12.8, yaw: -61.5, twist: -45.5, side: -22.5 }, hold(-34.2, -12, 39.8, 136, 26)), at(8, load),
    // THE STRIKE: the front foot goes out, the hips are round already, the hilt runs before the blade, which has only just dropped flat behind him ...
    at(9, { ...L(18, 1.5, 6, -10, 6, 10), ...Q(-29, -4, 0.6, 32, -36, -26), px: -9, py: -1, pz: -10.5, yaw: -8, twist: -50, pitch: 7, bend: 9, side: -6, hunch: 6, faceUp: 3 }, hold(-11, -19.5, 38, 238, -3)),
    // ... and level through whatever stands there, his whole length behind it
    at(10, low, { yaw: 27, twist: -9, pitch: 18, bend: 19, side: -3 }, hold(28.9, -1, 35.5, 361, -4)),
    // (it bites, and goes on, slower and slower, round him; it draws the shoulders after it, and then the back foot)
    at(11, low, { px: 7.6, yaw: 33, twist: 1, pitch: 20, bend: 21 }, hold(28.6, 4.5, 34.5, 374, -4.5)),
    at(12, low, { px: 7.4, yaw: 40, twist: 13, pitch: 17, bend: 19, side: 1 }, hold(26, 11, 34, 389, -4)),
    at(13.5, low, { px: 7.6, yaw: 48, twist: 25, pitch: 15, bend: 18, side: 2 }, hold(20.5, 18, 34, 412, -3)),
    at(16, low, { ...Q(-24, -3, 0, 50, 0, 0), px: 7, pz: -14, yaw: 59, twist: 39, pitch: 11, bend: 15, side: 3, faceUp: 3 }, hold(10.6, 24.6, 34, 448, -3)),
    at(20, low, { ...Q(-20, -3, 0, 46, 8, 6), px: 5.5, pz: -13.5, yaw: 67, twist: 45, pitch: 8, bend: 14, side: 3, faceUp: 3 }, hold(-4.4, 27, 33, 501, -8)),
    at(27, low, { ...Q(-20, -3, 0, 44, 10, 8), px: 4, pz: -14.6, yaw: 71, twist: 47, pitch: 8, bend: 16, side: 3, faceUp: 3 }, hold(-12.5, 26, 30.5, 534, -14)),
    // (nothing follows: he draws the back foot under him, the blade is lifted round before him and over, and laid back into his guard)
    at(31.6, { ...L(27, 2, 0, 0, 9, 8), ...Q(-23, -3, 2.2, 20, -12, -10), px: 1, pz: -10, yaw: 40, twist: 30, pitch: 5, bend: 9 }, hold(13, 21, 42, 540, 36)),
    at(35.4, { ...L(27, 1.6, 0, 0, 9, 9), ...Q(-25, -2.4, 0.6, 8, -32, -25), px: 0, pz: -7, yaw: 8, twist: 6, pitch: 4, bend: 4 }, hold(20, -6, 53, 545, 70)),
    at(39.2, { ...L(27, 1.2, 0, 0, 8, 10), ...Q(-25, -2, 0, 0, -47, -37), px: -1, pz: -7.4, yaw: -26, twist: -16, pitch: 5, bend: 6 }, hold(4.8, -27.2, 42, 553, 23)),
    at(42.5, home(1)),
  ];
})();
const ONE = edged(flow(oneKeys)), FROM1 = 27.5, END1 = poseOf(ONE, FROM1);

// --- TWO: THE RIP ---------------------------------------------------------------------------------------------------------------------------------
const twoKeys = ((): Key3[] => {
  // (sunk deep over the front leg into the twist, wide, his back half to the mark, the blade wound round behind him, its point just over the floor; he looks at the mark over his right shoulder)
  const coil: P = { ...L(14, 2, 0, 0, 30, 26), ...Q(-32, -7, 0, 46, 6, 2), px: -17.5, py: 4, pz: -25, yaw: 90, twist: 58, pitch: 9, bend: 30, side: 9, hunch: 11, faceTurn: 24, faceUp: 6, ...hold(-27, 11, 20.5, 606, -15) };
  // (up off both legs, wide on the floor; it is they that lift the blade)
  const up: P = { ...L(26, 4, 0, 0, 14, 14), ...Q(-18, -8, 0, 26, -24, -18), px: 8.6, py: 0, pz: -7.4, hunch: 0, faceUp: 6 };
  return [
    at(0, END1), at(2.6, { ...L(14, 2, 0, 0, 20, 18), ...Q(-32, -5, 0, 44, 8, 6), px: -11.5, py: 3, pz: -18, yaw: 80, twist: 52, pitch: 7, bend: 18, side: 5, hunch: 7, faceTurn: 14, faceUp: 5 }, hold(-24, 18, 30, 563, 1)),
    at(6, coil, { px: -16.6, pz: -23.6, yaw: 88, twist: 57 }, hold(-26.5, 12.5, 22, 597, -12)), at(8, coil),
    // THE STRIKE: he comes up out of it with a stamp of the front foot; hips, then back, then arms unwinding, the blade the last of him
    at(9, coil, { ...L(20, 3, 4.5, -8, 18, 16), ...Q(-28, -8, 0, 44, -6, -6), px: -3, pz: -16, yaw: 42, twist: 52, pitch: 10, bend: 15, side: 4, hunch: 6, faceTurn: 8 }, hold(-5, 24, 20, 500, -20)),
    at(10, up, { yaw: -2, twist: 2, pitch: 12, bend: 5, side: -3 }, hold(29.8, 4, 35, 366, 1)),
    at(11, up, { px: 9.8, pz: -5.6, yaw: -12, twist: -8, pitch: 9, bend: 0, side: -6 }, hold(31.4, -2.6, 40.5, 354, 11)),
    at(12, up, { px: 9.8, pz: -5.2, yaw: -21, twist: -17, pitch: 5, bend: -4, side: -9 }, hold(29.4, -9, 47.5, 340, 23)),
    at(13.5, up, { px: 8.6, pz: -5.6, yaw: -33, twist: -28, pitch: 1, bend: -9, side: -12 }, hold(22.5, -16.5, 57, 315, 38)),
    at(16, up, { ...Q(-20, -8, 0, 14, -34, -26), px: 5, pz: -7, yaw: -44, twist: -38, pitch: -3, bend: -13, side: -12 }, hold(6, -21, 65.5, 268, 51)),
    at(20, up, { ...Q(-22, -8, 0, 8, -40, -32), px: 1.4, pz: -8.6, yaw: -51, twist: -42, pitch: -4, bend: -15, side: -10 }, hold(-9, -18, 68.5, 226, 44)),
    at(27, up, { ...Q(-22, -8, 0, 6, -42, -34), px: 0, pz: -10, yaw: -53, twist: -42, pitch: -3, bend: -12, side: -8 }, hold(-13, -17, 65.5, 210, 37)),
    // (nothing follows: the shoulders come down, and it sinks behind them into his guard)
    at(32.4, { ...L(26.4, 2.4, 0, 0, 10, 12), ...Q(-23, -5, 1.6, 6, -46, -36), px: -1.6, pz: -8.4, yaw: -48, twist: -37, pitch: 1, bend: -4, side: -7 }, hold(-13, -18, 56, 198, 20)),
    at(37, { ...L(26.8, 1.4, 0, 0, 9, 10), ...Q(-25, -2.6, 0, 0, -50, -38), px: -2, pz: -8, yaw: -42, twist: -29, pitch: 4, bend: 4 }, hold(-9.6, -17.5, 41, 184, -6)),
    at(42.5),
  ];
})();
const TWO = edged(flow(twoKeys)), FROM2 = 27.5, END2 = over(poseOf(TWO, FROM2));

// --- THREE: THE CLEAVER ---------------------------------------------------------------------------------------------------------------------------
const threeKeys = ((): Key3[] => {
  // (from up there he gathers, the back foot drawn up to the front one, and goes: off both feet, his back a bow from the heel to the hilt, his hands behind his head and the blade hung down
  // behind it, his face free under his arms)
  const hang: P = { ...L(20, 3, 13, 8, 6, 22), ...Q(-13, -5, 15, 72, -12, -4), px: 1, py: 0, pz: 14.6, yaw: -12, twist: -15, pitch: -10, bend: -19, side: 9, hunch: 0, faceTurn: 0, faceUp: 4, ...hold(-27, -13, 84, 8, 218) };
  const down: P = { ...L(37, 3, 0, 0, 10, 18), ...Q(-20, -4, 0, 62, -6, -6), px: 10.6, pz: -20.4, hunch: 9, faceUp: 0 };
  return [
    at(0, END2), at(2.8, { ...L(13, 4, 0, 10, 12, 16), ...Q(-14, -7, 3, 30, -24, -10), px: 1, pz: -18.5, yaw: -50, twist: -42, pitch: 7, bend: 7, side: -6, hunch: 5, faceUp: 4 }, hold(-14, -18, 49, 25, 160)),
    at(5, hang, { ...L(14, 4, 6, 44, 6, 18), ...Q(-8, -6, 6, 56, -14, -8), px: 3, pz: 1, yaw: -26, twist: -24, pitch: -3, bend: -11, side: 2 }, hold(-17, -15, 73, 16, 192)), at(7.8, hang),
    // THE STRIKE: he comes down on the left foot; hips, back, arms, and the blade over his head ...
    at(9, { ...L(34, 3, 5, -12, 6, 20), ...Q(-19, -4, 9, 76, -10, -4), px: 11, pz: -4, yaw: -2, twist: -28, pitch: 14, bend: 0, side: -4, hunch: 4, faceUp: 4 }, hold(11, -8, 77, 10, 118)),
    // ... and all he weighs goes through, straight down before him, his whole length one line from the back heel to the point
    at(10, down, { yaw: 20, twist: 5, pitch: 25, bend: 25, side: 0 }, hold(29.2, 1, 33, 7, -12)),
    // (through the floor before him, slower, and on; it drags him round after it)
    at(11, down, { px: 12, pz: -21.8, yaw: 27, twist: 11, pitch: 26, bend: 29, side: 3 }, hold(30, 5.5, 25.5, 16, -24.5)),
    at(12, down, { px: 13, pz: -22.2, yaw: 34, twist: 18, pitch: 25, bend: 30, side: 5 }, hold(27.6, 11, 24, 28, -23.5)),
    at(13.5, down, { ...Q(-19, -3, 0, 58, 4, 2), px: 14, pz: -21.6, yaw: 45, twist: 28, pitch: 22, bend: 28, side: 7, faceTurn: 6 }, hold(23, 18, 23.5, 49, -18)),
    at(16, down, { ...L(37, 3, 0, 0, 26, 28), ...Q(-12, 5, 3, 24, 40, 34), px: 14, pz: -20, yaw: 62, twist: 39, pitch: 15, bend: 23, side: 8, faceTurn: 18, faceUp: 4 }, hold(14, 25, 25, 82, -11)),
    // (the back foot is flung out and catches him; a breath, low, looking up at who still stands; and he wrenches it back: hips first, up over his head, round, and into his guard)
    at(17.6, down, { ...L(37, 3, 0, 0, 30, 30), ...Q(-10, 9, 0, 0, 50, 42), px: 13, pz: -19, yaw: 66, twist: 40, pitch: 12, bend: 20, side: 6, faceTurn: 20, faceUp: 6 }, hold(12, 25, 27, 92, -6)),
    at(20.4, { ...L(36, 3, 0, 6, 20, 20), ...Q(-11, 7, 0, 10, 26, 22), px: 10, pz: -15, yaw: 46, twist: 38, pitch: 8, bend: 11, side: 3, faceTurn: 12 }, hold(15.5, 22, 38, 112, 20)),
    at(23, { ...L(31, 2.4, 2, 4, 12, 14), ...Q(-17, 1, 1.6, 14, -10, -6), px: 5, pz: -9.4, yaw: 6, twist: 10, pitch: 4, bend: 3 }, hold(20, 2, 53, 146, 72)),
    at(25.45, { ...L(27, 1.6, 0, 0, 9, 11), ...Q(-23, -2, 1.4, 8, -34, -24), px: 1.6, pz: -7.8, yaw: -22, twist: -11, pitch: 5, bend: 5 }, hold(10, -19, 50, 186, 56)),
    at(27.9, { ...L(27, 1.4, 0, 0, 9, 10), ...Q(-25, -2, 0, 2, -46, -34), px: -0.4, pz: -8.2, yaw: -31, twist: -18, pitch: 6, bend: 6.6 }, hold(2.6, -22, 42.4, 188, 24)),
    at(30.5, { ...L(27, 1.2, 0, 0, 8, 10), ...Q(-25, -2, 0, 0, -50, -38), px: -1.4, pz: -8.8, yaw: -34, twist: -21, pitch: 7, bend: 8 }, hold(-4.4, -17.5, 33, 177, -10)),
    at(32),
  ];
})();
const THREE = edged(flow(threeKeys));

export const BLOWS = {
  cut1: { name: 'cut1', keys: ONE, n: 43, hit: HIT, seed: 3, answer: { throw: 1.9, high: 26 } } as Blow,
  cut2: { name: 'cut2', keys: TWO, n: 43, hit: HIT, seed: 11, after: { blow: 'cut1', f: FROM1 }, answer: { throw: 1.5, high: 46, shove: 1.1 } } as Blow,
  cut3: { name: 'cut3', keys: THREE, n: 33, hit: HIT, seed: 23, after: { blow: 'cut2', f: FROM2 }, answer: { kick: 3, shove: 1.3, chips: 1.5, throw: 2.1, high: 38 } } as Blow,
} as const;
export const BLOWS_BARE = { cut1: edged(flow(bare(oneKeys))), cut2: edged(flow(bare(twoKeys))), cut3: edged(flow(bare(threeKeys))) };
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
