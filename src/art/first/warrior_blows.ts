// WHAT THE WARRIOR DRAWN LARGE DOES WITH HIS GREAT SWORD (art/warrior_first.ts paints him, art/warrior_first_moves.ts has his guard and his run). Begun from the poses his figure's painter had
// laid down; the count, the times and the strength of the blows are today's: every blow lands on the tenth picture, a third of a second in, and a new one may begin 27 pictures after the last.
//   THE CHAIN, three real blows of a man with a two-handed sword, each begun where the last one ended, round his body:
//     ONE    THE MOW       a batter's swing: out of the tail guard he loads, hips and shoulders wound away, the blade laid up behind his right shoulder; the step, the hips, and it comes
//                          level through everything before him and goes on round behind his left side
//     TWO    THE RIP       a backhand ripped up out of that twist: he sinks into it, the point drops low behind him, the right foot passes, and he comes up off it, the blade from low left up
//                          through whatever stands there and out over his right shoulder
//     THREE  THE CHOP      from up there straight up over his helm, both feet off the floor, his face between his arms; the blade leans back once, as an arm does before it chops; and straight
//                          down before him, he with it, into whoever stands there, down to his shins, the point a hand above the floor. There it stays a moment; then it comes back up the way it
//                          went down, and into his guard.
// THE BODY DOES THE HITTING: back foot, hips, shoulders, arms, blade, one after the other; he overshoots and has to catch what it weighs.
// THE STROKE of steel is a picture of its own that lies over him (`blowPicture` `over`), what stands before it cut out of it.
import { TUNE } from '../../game/defs';
import { UNITS_PER_TILE } from '../moves3';
import { WF_BODY, clothNow, hangCoat, paintFirst, swordOf } from '../warrior_first';
import type { ArmOf, Coat } from '../warrior_first';
import { WF_REST } from '../warrior_first_moves';
import { FRIEND_RIM } from '../hero3_knight';
import type { WuSide } from '../warrior_up';
import { aimFor, bonesAt, solve } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { Px } from '../../engine/px';
import { layBrush, laySplinters, onEdge } from './stroke';
import { tones } from '../first_paint';
import type { Painted } from '../first_paint';

const B0 = WF_BODY, R = WF_REST, FR = 1 / 30, D = Math.PI / 180;
export type P = Partial<Bones>;
export const HIT = 10;

// --- how a pose is said ---------------------------------------------------------------------------------------------------------------------------
/** A foot on its toes: how much higher its ankle is. */
export const onToes = (deg: number): number => { const a = deg * D; return B0.ball * Math.sin(a) + B0.ankle * Math.cos(a) - B0.ankle; };
/** The hilt where it is on his own floor (ahead, to his left, up); the blade's way: round (degrees to his left) and up; and its roll. */
export const hold = (x: number, y: number, z: number, az: number, el: number, roll = 0): P => ({ rhIn: 2, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, wRoll: roll });
/** The left foot, the right foot: where its ankle is from where it stands easy (ahead, to his left, up), on its toes by so many degrees, turned, and the way its knee points. */
export const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): P => ({ lfx: x, lfy: y, lfz: z + (toes > 0 ? onToes(toes) : 0), lfp: toes, lft: turn, lk: knee });
export const Q = (x: number, y: number, z = 0, toes = 0, turn = -44, knee = -32): P => ({ rfx: x, rfy: y, rfz: z + (toes > 0 ? onToes(toes) : 0), rfp: toes, rft: turn, rk: knee });
export const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'out'] as const;
/** Keys laid on one smooth curve that never overshoots: a key is reached exactly, nothing turns back between two that go on. */
export function flow(keys: readonly Key3[], step = FR / 2, rest: Bones = R): Key3[] {
  const pose = keys.map((k) => ({ ...rest, ...k.pose }) as Bones & Record<string, number>), T = keys.map((k) => k.at), n = pose.length, tan: Record<string, number[]> = {};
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
export const moved = (p: P, far: number): P => ({ ...p, px: (p.px ?? R.px) + far, lfx: (p.lfx ?? R.lfx) + far, rfx: (p.rfx ?? R.rfx) + far, rhIn: 2 as const, rhx: (p.rhx ?? R.rhx) + far });
/** (as the force card reads them: the step left out, as it was for the measures) */
export const bare = (keys: readonly Key3[]): Key3[] => keys.map((k) => ({ ...k, pose: moved(k.pose, stepLeft(k.at / FR)) }));
/** A pose of a blow at a picture, as a key of another, where that one's step has left it. */
export const poseOf = (keys: readonly Key3[], f: number): P => { const q = { ...bonesAt(keys, R, f * FR) } as Record<string, unknown>; for (const x of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete q[x]; return moved(q as P, -STEP); };
/** The same blade told the other way over: its point beyond straight up, so that a cut goes over his head and not round it. */
export const over = (p: P): P => ({ ...p, wAz: (p.wAz ?? R.wAz) - 180, wEl: 180 - (p.wEl ?? R.wEl) });
/** (his guard, its blade told as it is reached: so many turns to the left of where it is) */
const home = (turns: number): P => ({ wAz: R.wAz + 360 * turns });

const V = { sub: (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a: V3): number => Math.hypot(...a) };
export const pointOf = (p: P): V3 => { const a = (p.wAz ?? 0) * D, e = (p.wEl ?? 0) * D; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; };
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

export interface Blow { name: string; keys: readonly Key3[]; n: number; hit: number; /** which way it goes, for the grain of the stroke */ seed: number; /** the picture its coat goes on from: of which blow, which picture */ after?: { blow: string; f: number }; /** it comes straight down before him and stays where it lands: its stroke is a chop's (below) */ chop?: boolean; /** as he stops, what is loose on him goes on: from this picture to that one, so fast (lengths a second, ahead) */ slap?: readonly [number, number, number]; /** what the world answers (godot/scripts/first/answers.gd) */ answer?: Record<string, unknown> }

// A FOOT THAT IS DOWN STAYS WHERE IT IS, on its ball, whatever it turns; one that has to go elsewhere is lifted and set down (tools/first/warrior_feet.ts). So the feet that bear him are said by where
// their ball stands on the floor (ahead, to his left), how far the heel is up and the way they point.
export const onBall = (left: boolean, bx: number, by: number, toes: number, turn: number, knee: number): P => {
  const a = toes * D, far = B0.ball * Math.cos(a) - B0.ankle * Math.sin(a), x = bx - far * Math.cos(turn * D), y = by - far * Math.sin(turn * D);
  return left ? { lfx: x, lfy: y - B0.stance, lfz: onToes(toes), lfp: toes, lft: turn, lk: knee } : { rfx: x, rfy: y + B0.stance, rfz: onToes(toes), rfp: toes, rft: turn, rk: knee };
};
const ballOf = (left: boolean): readonly [number, number] => {
  const [x, y, toes, turn] = left ? [R.lfx, B0.stance + R.lfy, R.lfp, R.lft] : [R.rfx, R.rfy - B0.stance, R.rfp, R.rft], far = B0.ball * Math.cos(toes * D) - B0.ankle * Math.sin(toes * D);
  return [x + far * Math.cos(turn * D), y + far * Math.sin(turn * D)];
};
const [GX, LY] = ballOf(true), [RX, RY] = ballOf(false);
/** (In his guard he stands with both soles flat since they were put right, his front foot a little nearer, his hips a little lower. A blow begins from the stand it was made from, and its front foot
 * lands where it always has.) */
const NEARER = 2.6, SUNK = 1.2, LX = GX + NEARER, STOOD: P = { ...R, lfx: R.lfx + NEARER, pz: R.pz + SUNK };
/** A foot that goes elsewhere is lifted and set down, not dragged, between two pictures: the front one (`l`), coming home into his guard; the back one (`r`). */
export const stepped = (keys: Key3[], a: number, b: number, up = 1.6, foot: 'l' | 'r' = 'l'): Key3[] => keys.map((k) => { const u = (k.at / FR - a) / (b - a), q = k.pose as P, z = foot === 'l' ? 'lfz' : 'rfz'; return u <= 0 || u >= 1 ? k : { ...k, pose: { ...q, [z]: (q[z] ?? 0) + up * Math.sin(Math.PI * u) } }; });
/** The left, the right foot down with its ball at a place. */
export const LB = (bx: number, by: number, toes = 0, turn = 8, knee = 16): P => onBall(true, bx, by, toes, turn, knee), RB = (bx: number, by: number, toes = 0, turn = -44, knee = -32): P => onBall(false, bx, by, toes, turn, knee);
/** The two feet of his guard, where they come down again when nothing follows. */
export const GL: P = { lfx: R.lfx, lfy: R.lfy, lfz: R.lfz, lfp: R.lfp, lft: R.lft, lk: R.lk }, GR: P = { rfx: R.rfx, rfy: R.rfy, rfz: R.rfz, rfp: R.rfp, rft: R.rft, rk: R.rk };
/** (the front one where it lands first, coming out of a blow, before he settles) */
export const GL0: P = { ...GL, lfx: R.lfx + NEARER };

// --- ONE: THE MOW ---------------------------------------------------------------------------------------------------------------------------------
const oneKeys = ((): Key3[] => {
  // (loaded: all of him on the bent back leg, hips and shoulders wound right away from the mark, the front foot off the floor, the blade up behind his right shoulder; the head stays on the mark)
  const load: P = { ...L(6, 4, 4.5, 24, -6, 4), ...RB(-28, -16.4, 0, -72, -52), px: -26.5, py: -3, pz: -13, yaw: -64, twist: -48, pitch: -1, bend: 2, side: -26, hunch: 6, faceTurn: 4, faceUp: 5, ...hold(-36, -10, 41.5, 128, 33) };
  const low: P = { ...LB(LX, LY, 0, 10, 12), ...RB(-17.5, -11.5, 54, -8, -8), px: 6, py: 2, pz: -14.5, hunch: 5, faceUp: 4 };
  return [
    at(0, moved(STOOD, -STEP)), at(1.4, { ...L(13.4, 6.6, 1.2, 12, 6, 10), ...Q(-36, -3.4, 4, 22, -56, -40), px: -15, py: -0.6, pz: -9, yaw: -42, twist: -28, pitch: 6, bend: 9, side: -6 }, hold(-20.5, -16, 30, 172, -17)),
    at(3, { ...L(10.4, 5.8, 2.8, 20, 2, 7), ...RB(-28, -16.4, 0, -66, -48), px: -18.5, py: -1.5, pz: -10.5, yaw: -52, twist: -37, pitch: 4, bend: 8, side: -10 }, hold(-24.5, -17, 32, 164, 0)),
    at(6, load, { ...L(8.4, 5, 4.6, 26, -3, 5), px: -24.8, pz: -12.8, yaw: -61.5, twist: -45.5, side: -22.5 }, hold(-34.2, -12, 39.8, 136, 26)), at(8, load),
    // THE STRIKE: the front foot goes out, the hips are round already, the hilt runs before the blade, which has only just dropped flat behind him ...
    at(9, { ...L(19, 5, 6, -10, 6, 11), ...Q(-28.4, -5.4, 0.8, 34, -36, -26), px: -9, py: -1, pz: -10.5, yaw: -8, twist: -50, pitch: 7, bend: 9, side: -6, hunch: 6, faceUp: 3 }, hold(-11, -19.5, 38, 238, -3)),
    // ... and level through whatever stands there, his whole length behind it
    at(10, low, { yaw: 27, twist: -9, pitch: 18, bend: 19, side: -3 }, hold(28.9, -1, 35.5, 361, -4)),
    // (it bites, and goes on, slower and slower, round him; it draws the shoulders after it, and turns him on the ball of the back foot)
    at(11, low, { px: 7.6, yaw: 33, twist: 1, pitch: 20, bend: 21 }, hold(28.6, 4.5, 34.5, 374, -4.5)),
    at(12, low, { px: 7.4, yaw: 40, twist: 13, pitch: 17, bend: 19, side: 1 }, hold(26, 11, 34, 389, -4)),
    at(13.5, low, { ...RB(-17.5, -11.5, 53, -2, -2), px: 7.6, yaw: 48, twist: 25, pitch: 15, bend: 18, side: 2 }, hold(20.5, 18, 34, 412, -3)),
    at(16, low, { ...RB(-17.5, -11.5, 51, 4, 3), px: 6, pz: -14.8, yaw: 58, twist: 38, pitch: 11, bend: 15, side: 3, faceUp: 3 }, hold(10.6, 24.6, 34, 448, -3)),
    // (and never quite stands: what he swung goes on sinking behind him and winds him up for the next)
    at(19.5, low, { ...RB(-17.5, -11.5, 49, 8, 6), px: 5.6, pz: -16, yaw: 66, twist: 45, pitch: 8, bend: 14.5, side: 3.4, faceUp: 3 }, hold(-2.4, 27, 33, 494, -7)),
    at(23.5, low, { ...RB(-17.5, -11.5, 48, 10, 8), px: 5.2, pz: -18.2, yaw: 72, twist: 48.6, pitch: 7.6, bend: 16.5, side: 4, hunch: 6, faceTurn: 6, faceUp: 4 }, hold(-12, 25.6, 30.5, 527, -10)),
    at(27.5, low, { ...RB(-17.5, -11.5, 47, 11, 8), px: 4.6, pz: -20.6, yaw: 77, twist: 51.4, pitch: 7.6, bend: 19.5, side: 5, hunch: 7.4, faceTurn: 10, faceUp: 4.6 }, hold(-17, 23.4, 28, 547, -10)),
    // (nothing follows: he sets the back foot back under him, the blade is lifted round before him and over, and laid back into his guard)
    at(31.6, { ...GL0, ...Q(-26, -3.6, 4, 30, -14, -10), px: 4, pz: -16.4, yaw: 42, twist: 31, pitch: 5, bend: 10 }, hold(11, 22, 40, 541, 30)),
    at(34.6, { ...GL0, ...GR, px: 1.8, pz: -15.6, yaw: 8, twist: 6, pitch: 4, bend: 4 }, hold(20, -6, 53, 545, 60)),
    at(39.4, { ...GL, ...GR, px: 1.6, pz: -12.6, yaw: -26, twist: -16, pitch: 5, bend: 6 }, hold(4.8, -27.2, 42, 553, 26)),
    at(42.5, home(1)),
  ];
})();
const ONE = edged(stepped(flow(oneKeys), 34.6, 39.4)), FROM1 = 27.5, END1 = poseOf(ONE, FROM1);

// --- TWO: THE RIP ---------------------------------------------------------------------------------------------------------------------------------
const twoKeys = ((): Key3[] => {
  // (sunk deep over the front leg into the twist, wide, his back half to the mark, the blade wound round behind him, its point just over the floor; he looks at the mark over his right shoulder)
  const back = -17.5 - STEP, stood = RB(-12, -14.8, 50, -18, -12);
  const coil: P = { ...LB(LX - STEP, LY, 0, 30, 26), ...RB(back, -11.5, 47, 8, 4), px: -12.6, py: 4, pz: -25, yaw: 90, twist: 58, pitch: 9, bend: 30, side: 9, hunch: 11, faceTurn: 24, faceUp: 6, ...hold(-23.4, 11, 20.5, 611, -15) };
  // (up off both legs, wide on the floor; it is they that lift the blade)
  const up: P = { ...LB(LX, LY, 0, 14, 16), ...stood, px: 11.2, py: 0, pz: -5.6, hunch: 0, faceUp: 6 };
  return [
    at(0, END1), at(3, { ...LB(LX - STEP, LY, 0, 22, 20), ...RB(back, -11.5, 47, 10, 7), px: -12.6, py: 3.2, pz: -21.8, yaw: 84.6, twist: 55, pitch: 8, bend: 23, side: 6.6, hunch: 8.8, faceTurn: 16, faceUp: 5 }, hold(-23.4, 17.4, 25, 580, -9)),
    at(6, coil, { px: -12.6, pz: -24.2, yaw: 89, twist: 57.4 }, hold(-23.4, 12.6, 21.4, 603, -13.4)), at(8, coil),
    // THE STRIKE: he comes up out of it with a stamp of the front foot; hips, then back, then arms unwinding, the blade the last of him
    at(9, coil, { ...L(22, 7, 4.5, -8, 18, 17), ...Q(-27, -6, 3, 42, -8, -8), px: -3, pz: -16, yaw: 42, twist: 52, pitch: 10, bend: 15, side: 4, hunch: 6, faceTurn: 8 }, hold(-5, 24, 20, 500, -20)),
    at(10, up, { yaw: -2, twist: 2, pitch: 12, bend: 5, side: -3 }, hold(29.8, 4, 35, 366, 1)),
    at(11, up, { ...RB(-12, -14.8, 50, -20, -14), px: 11.4, pz: -5.6, yaw: -12, twist: -8, pitch: 9, bend: 0, side: -6 }, hold(31.4, -2.6, 40.5, 354, 11)),
    at(12, up, { ...RB(-12, -14.8, 48, -23, -16), px: 10.6, pz: -5.6, yaw: -21, twist: -17, pitch: 5, bend: -4, side: -9 }, hold(29.4, -9, 47.5, 340, 23)),
    at(13.5, up, { ...RB(-12, -14.8, 38, -29, -22), px: 8.6, pz: -6.4, yaw: -33, twist: -28, pitch: 1, bend: -9, side: -12 }, hold(22.5, -16.5, 57, 315, 38)),
    at(16, up, { ...RB(-12, -14.8, 17, -36, -29), px: 5, pz: -7, yaw: -44, twist: -38, pitch: -3, bend: -13, side: -12 }, hold(6, -21, 65.5, 268, 51)),
    // (what it weighs goes on back over his shoulder and sits him down on the back leg, wound up for the last)
    at(19.5, up, { ...RB(-12, -14.8, 3, -41, -34), px: 2.4, pz: -8.8, yaw: -51, twist: -42, pitch: -4.4, bend: -15.4, side: -10.6 }, hold(-8.4, -18.6, 68.6, 228, 46)),
    at(23.5, up, { ...RB(-12, -14.8, 0, -44, -36), px: 0.6, pz: -11.4, yaw: -54.6, twist: -43.6, pitch: -4, bend: -15.4, side: -9, hunch: 1.6, faceUp: 7 }, hold(-14.4, -17, 66, 214, 36)),
    at(27.5, up, { ...RB(-12, -14.8, 0, -46, -38), px: -1, pz: -15, yaw: -57, twist: -45, pitch: -2.4, bend: -12.6, side: -7.4, hunch: 3, faceUp: 7 }, hold(-18.6, -15.8, 60.6, 205, 25)),
    // (nothing follows: the shoulders come down, the back foot goes back under them, and the blade sinks behind him into his guard)
    at(32.4, { ...GL, ...Q(-24, -5, 3.6, 24, -42, -26), px: 0, pz: -15.4, yaw: -51, twist: -38, pitch: 1, bend: -4, side: -4 }, hold(-14.6, -17.6, 52, 196, 13)),
    at(36, { ...GL, ...GR, px: 0.6, pz: -12.6, yaw: -45, twist: -31, pitch: 4, bend: 3, side: 3 }, hold(-9, -18, 41, 184, -4)),
    at(42.5),
  ];
})();
const TWO = edged(stepped(flow(twoKeys), 27.5, 32.4)), FROM2 = 27.5, END2 = over(poseOf(TWO, FROM2));

// --- THREE: THE CHOP ------------------------------------------------------------------------------------------------------------------------------
const threeKeys = ((): Key3[] => {
  // (UP, the short way: hips and shoulders come round to the mark, both feet leave the floor, and the blade goes up before them till it stands upright over his helm: both arms up, the elbows out to
  // both sides, his hands just behind the crown, so that one sees his face between them; the chest open, the front knee drawn up)
  const top: P = { ...L(-1, 5, 25, 30, 6, 16), ...Q(-25, -5, 14, 74, -14, -6), px: -13, py: -1, pz: 17, yaw: -4, twist: -3, pitch: -8, bend: -20, side: -12, hunch: 0, shrug: 0, le: -50, re: -40, faceTurn: 2, faceUp: 2, ...hold(-25, 0, 100, 0, 91) };
  // (DOWN, straight before him, and he with it: the hips drop between his feet, the back bends, arms and blade are one line from his shoulders to the point, a hand above the floor; his head is
  // to the left of the blade, so that from behind him it is seen too)
  const down: P = { ...LB(28, 13.6, 0, 10, 18), ...RB(-33, -12, 58, -16, -10), px: -7, py: 3, pz: -20, yaw: 1, twist: 3, pitch: 27, bend: 23, side: -13, hunch: 5, shrug: 0.7, faceTurn: -6, faceUp: 6, ...hold(32.6, 0, 25.4, 0, -21) };
  return [
    at(0, END2), at(2.6, { ...LB(LX - STEP, LY, 14, 12, 16), ...Q(-22, -6, 3.4, 34, -24, -10), px: -13, pz: -16, yaw: -38, twist: -30, pitch: 3, bend: 1, side: -7, hunch: 3, shrug: 0.6, le: -20, re: -16, faceUp: 4 }, hold(-25, -10, 72, 12, 128)),
    at(5, top, { ...L(0, 5.6, 17, 40, 6, 18), ...Q(-22, -5.4, 8, 60, -16, -8), pz: 10, yaw: -7, twist: -5, bend: -17 }, hold(-24, -1, 94, 2, 94)), at(6, top),
    // (THE LAST COCK, as an arm does before it chops: the hands go back over the crown, the hips forward, the back arched, the blade a fifth of the way to level behind him, and no further)
    at(7, top, { px: -11, pz: 16.6, pitch: -10, bend: -26 }, hold(-30, 0, 98, 0, 109)),
    // THE STRIKE: he comes down, the front foot reaching for the floor; the hands run before it, over the crown, the blade upright after them ...
    at(8, { ...L(8, 6, 19, 12, 6, 18), ...Q(-25, -5.4, 13, 74, -14, -6), px: -11.6, py: -0.6, pz: 13, yaw: -3, twist: -1, pitch: -3, bend: -14, side: -12, hunch: 0, shrug: 0.5, le: -40, re: -32, faceUp: 1 }, hold(-17, 0, 102, 0, 94)),
    // ... level before him, his arms stretched ...
    at(9, { ...L(20, 7, 5, -8, 8, 19), ...Q(-29, -6, 7, 70, -15, -8), px: -5.4, py: 1.6, pz: -7, yaw: 0, twist: 4, pitch: 15, bend: 10, side: -13, hunch: 2, shrug: 0.8, faceTurn: -5, faceUp: 4 }, hold(33, 0, 49, 0, 1)),
    // ... down, all he weighs on the hilt
    at(10, down),
    // (AND THERE IT STAYS, in what it has struck: he sinks a little more on it, and does not turn with it)
    at(12, down, { pz: -21.6, bend: 24.5 }, hold(32.6, 0, 25, 0, -20.6)), at(17.2, down, { pz: -22, bend: 25 }, hold(32.6, 0, 25, 0, -20.6)),
    // (nothing follows: it comes back up the way it went down, the back foot drawn up under him, over his right shoulder and down behind him into his guard; never round his side)
    at(19.6, down, { px: -5, py: 2.4, pz: -20, yaw: -1, twist: 2, pitch: 17, bend: 15, side: -8 }, hold(25, -3, 28, 0, 6)),
    at(22.2, { ...L(22, 7.2, 1.6, 6, 9, 17), ...Q(-26, -6, 4, 40, -30, -20), px: -2, py: 1, pz: -16, yaw: -10, twist: -4, pitch: 9, bend: 8, side: -4 }, hold(14, -8.6, 35, 0, 50)),
    at(24.8, { ...GL, ...Q(-28, -4, 3.6, 34, -42, -16), px: 0.6, pz: -14, yaw: -22, twist: -13, pitch: 6, bend: 6 }, hold(6, -19.2, 38, -3, 94)),
    at(27.8, { ...GL, ...GR, px: 1, pz: -12.4, yaw: -31, twist: -19, pitch: 6, bend: 7, side: 6 }, hold(0.6, -22.4, 35, -8, 144)),
    at(30.4, { ...GL, ...GR, px: 1, pz: -11.2, yaw: -36, twist: -23, pitch: 6.6, bend: 8.4, side: 9 }, hold(0, -17.6, 30, -12, 181)),
    at(32, over({})),
  ];
})();
const THREE = edged(stepped(flow(threeKeys), 0, 2.6, 2.6, 'r'));

export const BLOWS = {
  cut1: { name: 'cut1', keys: ONE, n: 43, hit: HIT, seed: 3, answer: { throw: 1.9, high: 26 } } as Blow,
  cut2: { name: 'cut2', keys: TWO, n: 43, hit: HIT, seed: 11, after: { blow: 'cut1', f: FROM1 }, answer: { throw: 1.5, high: 46 } } as Blow,
  cut3: { name: 'cut3', keys: THREE, n: 33, hit: HIT, seed: 23, chop: true, slap: [9, 14, 3600], after: { blow: 'cut2', f: FROM2 }, answer: { down: true, cut: false, flinch: 1, hold: 3, kick: 5, chips: 1.7, thud: ['cn_lands', -4], slap: [11, 14, 500] } } as Blow,
} as const;
export const BLOWS_BARE = { cut1: edged(flow(bare(oneKeys))), cut2: edged(flow(bare(twoKeys))), cut3: edged(stepped(flow(bare(threeKeys)), 0, 2.6, 2.6, 'r')) };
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
  const wind = (t: number): V3 => { const g = 1 + 0.3 * Math.sin(t * 7), [a, b, fast] = m.slap ?? [0, 1, 0], k = (t / FR - a) / (b - a), on = k > 0 && k < 1 ? Math.sin(Math.PI * k) * fast : 0; return [-46 * g + on, 8 * g, 4 + on * 0.2]; };
  if (m.after) { const c = coatOf(BLOWS[m.after.blow as keyof typeof BLOWS]); H.forEach((h, i) => h.lay(c[Math.round(m.after!.f)][i])); } else for (let i = 0; i < 1.2 / DT; i++) { const now = clothNow(s0, wind(i * DT - 1.2)); H.forEach((h, n) => h.step(now[n], DT)); }
  out.push(copy());
  for (let f = 1; f < m.n; f++) {
    for (let i = 1; i <= FR / DT; i++) { const now = clothNow(blowSkeleton(m.keys, f - 1 + (i * DT) / FR), wind((f - 1) * FR + i * DT)); H.forEach((h, n) => h.step(now[n], DT)); }
    out.push(copy());
  }
  COATS.set(m.name, out);
  return out;
}

// --- the stroke of his blade -------------------------------------------------------------------------------------------------------------------------
/** His blade glows cyan and so does its stroke: the blade's own five tones, darkest first (art/warrior_first.ts BLADE); nearly white where it is newest. */
const GLOW = tones('#0a4a66', '#0f7f9c', '#3cdce8', '#8af4f4', '#ffffff');
/** By picture of a blow: since when it is seen, how much of it is left. (9: as it comes; 10: it goes through; then it tears and is gone) */
type Stroke = Readonly<Record<number, readonly [number, number]>>;
const STROKE: Stroke = { 9: [8.2, 1], 10: [8.72, 1], 11: [9.24, 0.92], 12: [9.8, 0.7], 13: [10.5, 0.46], 14: [11.4, 0.24] };
/** THE CHOP'S: none while the blade stands over his helm or sets off; then after it, from over the helm down before him, a thread at the top, broadest and brightest at its foot; and soon gone, for the
 * blade stays where it is. It never lies over the blade. */
const CHOP: Stroke = { 9: [7.9, 1], 10: [7.7, 1], 11: [8.6, 0.8], 12: [9.15, 0.5], 13: [9.45, 0.24] };
const strokeOf = (m: Blow): Stroke => (m.chop ? CHOP : STROKE);
export function strokePath(m: Blow, f: number): { root: V3; tip: V3 }[] | null {
  const q = strokeOf(m)[f - m.hit + HIT];
  if (!q) return null;
  // (a blade that stays where it landed has no way after that)
  const from = q[0] + m.hit - HIT, to = m.chop ? Math.min(f, m.hit) : f, N = 30;
  return Array.from({ length: N + 1 }, (_, i) => { const w = swordOf(blowSkeleton(m.keys, to + ((from - to) * i) / N)); return { root: w.guard, tip: w.tip }; });
}
function splinters(m: Blow, f: number): { at: V3; way: V3; t: number } | null {
  // (from the picture after the hit on, flying already: in the hit itself they would hang in a tuft under the point)
  if (f < m.hit + 0.9 || f > m.hit + 5) return null;
  const a = swordOf(blowSkeleton(m.keys, m.hit - 0.12)).tip, b = swordOf(blowSkeleton(m.keys, m.hit + 0.12)).tip, d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
  // (the chop's go on ahead of it, low over the floor: the blade itself has stopped)
  return { at: b, way: m.chop ? [330, 0, 90] : [(d[0] / l) * 420, (d[1] / l) * 420, (d[2] / l) * 420 + 40], t: (f - m.hit + 0.6) / 30 };
}
/** HIM IN A BLOW, from a side: `d` him; with `full` the stroke of steel lies over him in it. `over`: the stroke alone, what of him stands before it cut out (null: there is none). */
export function blowPicture(m: Blow, side: WuSide, f: number, full = false, wantOver = full, arm: ArmOf | null = null): { d: Uint8ClampedArray; over: Uint8ClampedArray | null; him: Painted } {
  const s = inBlow(m, f), coat = coatOf(m)[Math.min(m.n - 1, Math.round(f))], held = arm ? { coat, arm } : { coat }, him = paintFirst(s, side, held, FRIEND_RIM).drawn;
  const path = strokePath(m, f), sp = splinters(m, f);
  let over: Uint8ClampedArray | null = null;
  if (wantOver && (path || sp)) {
    const both = paintFirst(s, side, { ...held, with: (form, cam) => { if (path) layBrush(form, path, { ...(m.chop ? { eye: cam.eye, edge: onEdge(strokePath(m, m.hit)!, cam.eye) } : {}), left: strokeOf(m)[f - m.hit + HIT][1], seed: m.seed, colours: GLOW, ...(m.chop ? { inner: 0.22, tail: 0.96 } : {}) }); if (sp) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 7, m.seed, GLOW); } }, null).drawn;
    over = new Uint8ClampedArray(both.px.d.length);
    // (the chop's lets the blade be seen, whole, with its line and its light round it)
    const steel = m.chop ? him.names.map((n) => /^(edge|groove|spine|cross|block)/.test(n)) : null, W = him.px.w, blade = (i: number): boolean => steel !== null && [0, -1, 1, -W, W].some((d) => him.part[i + d] >= 0 && steel[him.part[i + d]]);
    for (let i = 0; i < both.part.length; i++) if (both.part[i] >= 0 && both.names[both.part[i]].startsWith('sweep') && !blade(i)) over.set(both.px.d.subarray(i * 4, i * 4 + 4), i * 4);
  }
  if (!full || !over) return { d: him.px.d, over, him };
  const d = new Uint8ClampedArray(him.px.d);
  for (let i = 0; i < d.length; i += 4) if (over[i + 3]) d.set(over.subarray(i, i + 4), i);
  return { d, over, him };
}
void Px;
