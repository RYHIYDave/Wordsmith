// C, THE ONE THEY CARRY: ash white and ivory silk over black, a corset of ribs, a crown grown of thin branching bone, long white hair. Her hem never touches the ground: pale hands of
// the dead reach up out of the floor and carry it as she goes. Her scythe is a spine, its blade polished bone.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up; she hangs some eight above the floor.
import { Clay, D, add, at3, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Light, Stamp, V3 } from './queen_solid';
import { SWEEP_TONES, coldLight, crescent, fingers, fist, openHand, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
const inPlane = (P: number, z: number, off = -1.5): V3 => add(add(mul(PL, P), [off, off, 0]), [0, 0, z]);

/** As the picture has it from in front: right of her place on the floor, above it, and how much nearer the eye than she is (all in dots). */
const seen = (right: number, up: number, near = 0): V3 => { const d = near / 0.8165, w = right / 0.8165; return [(d - w) / 2, (d + w) / 2, up + near * 0.5]; };
/** A place on the floor: right of hers, nearer the eye. */
const floor = (right: number, near: number): V3 => { const p = seen(right, -near / 2, near); return [p[0], p[1], 0]; };
/** One of the dead: where its arm comes out of the floor, which way it bends, where its hand is, and what it does there. */
export interface Dead { foot: V3; bend: V3; hand: V3; way: V3; back: V3; curl: number; side: 1 | -1 }
export interface CarriedPose {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3; up: number; left: number;
  shoulderL: V3; shoulderR: V3; handL: V3; handR: V3; elbowL: V3; elbowR: V3;
  /** The spine from its thin end to where the blade is let in; how far along it her hand is; the blade. */
  spine: readonly V3[]; grip: V3; gripWay: V3; blade: readonly V3[]; plane: V3; inner: V3;
  feet: V3;
  /** The silk, line by line from its near front edge round behind her to its far one: each from her shoulder to its hem; `held`: a hand has it there. */
  silk: readonly { l: readonly V3[]; held?: boolean }[];
  dead: readonly Dead[];
  /** Her hair: strands beside one another, each a line from her head to its end. */
  hair: readonly (readonly V3[])[];
  /** Her great swing: both hands on the spine; the sweep the blade leaves: about which place, how far round. */
  grip2?: V3; grip2Way?: V3; sweep?: { c: V3; deg: number };
}
export const STAND: CarriedPose = {
  hip: [0, 3, 49], waist: [1.4, 0.8, 58], chest: [2.6, -0.8, 65.6], neck: [1.6, -0.6, 72.5], head: [3.0, -0.8, 83.4], up: 14, left: 13,
  shoulderL: [0.2, 8.5, 69.2], shoulderR: [0.8, -9, 70.6],
  elbowR: [10, -18.5, 63], handR: [19.5, -23.5, 67], elbowL: [3, 17.4, 58.6], handL: [15, 12.4, 56.5],
  spine: [inPlane(20, 124), inPlane(27, 118), inPlane(32.5, 105), inPlane(33.5, 88), inPlane(31.5, 69), inPlane(29.5, 50), inPlane(30, 32), inPlane(34, 17)],
  grip: inPlane(31.4, 68), gripWay: norm(sub(inPlane(33, 80), inPlane(30.4, 58))),
  blade: [inPlane(34.5, 15), inPlane(44, 9), inPlane(54.5, 11.5), inPlane(62.5, 21), inPlane(66.5, 35), inPlane(65, 51)], plane: TO, inner: inPlane(36, 55),
  feet: [-2.6, 0, 13],
  silk: [
    { l: [seen(6, 71, -3), seen(13, 61.6, -3), seen(17, 53, -4), seen(24, 44, -5), seen(34, 36, -6), seen(44, 31, -7), seen(51, 30, -8)], held: true },
    { l: [seen(5.6, 71.6, -4), seen(12, 61, -5), seen(15.6, 51, -7), seen(22, 40, -8), seen(31, 28, -9), seen(40, 18, -9), seen(46, 14, -9)] },
    { l: [seen(5, 72, -5), seen(10.6, 61, -7), seen(13.6, 50, -9), seen(18.6, 37, -10), seen(25.6, 23, -10), seen(32, 12, -10), seen(36.6, 9, -10)] },
    { l: [seen(4, 72.4, -6), seen(8.6, 61, -9), seen(11, 49, -11), seen(14.6, 36, -12), seen(20, 24, -12), seen(25, 16, -11), seen(28, 15, -10)], held: true },
    { l: [seen(2.6, 72.6, -7), seen(6, 61, -10), seen(7.6, 48, -13), seen(9.6, 34, -14), seen(13, 19, -14), seen(16, 9, -14), seen(18, 7, -14)] },
    { l: [seen(0, 72.6, -8), seen(1.6, 60, -11), seen(1.6, 47, -14), seen(1, 33, -16), seen(2, 18, -16), seen(4, 9, -16), seen(5, 8, -16)] },
    { l: [seen(-2.6, 72, -8), seen(-3.6, 60, -10), seen(-5, 47, -12), seen(-8, 34, -13), seen(-11, 23, -12), seen(-14, 17, -11), seen(-16, 17, -10)], held: true },
    { l: [seen(-5, 71.6, -7), seen(-7.6, 61, -8), seen(-9.6, 50, -9), seen(-14, 38, -9), seen(-20, 27, -8), seen(-26, 19, -6), seen(-29, 17, -5)] },
    { l: [seen(-6.6, 71, -5), seen(-10, 62, -5), seen(-12.6, 53, -5), seen(-17.6, 44, -4), seen(-24, 36, -3), seen(-31, 31, -2), seen(-36, 30, -1)], held: true }],
  dead: [
    { foot: floor(-6, 3), bend: seen(-20, 12, 0), hand: seen(-30.5, 21.5, -1), way: norm(sub(seen(-37, 33, -1), seen(-30.5, 21.5, -1))), back: [0.7, 0.7, 0.1], curl: 0.5, side: -1 },
    { foot: floor(-7, 13), bend: seen(-15, 6, 14), hand: seen(-16.6, 17, 13), way: norm(sub(seen(-13, 40, 13), seen(-16.6, 17, 13))), back: [0.7, 0.7, 0.1], curl: 0.12, side: -1 },
    { foot: floor(3, 17), bend: seen(1.6, 2, 18), hand: seen(3, 12, 17), way: norm(sub(seen(1, 40, 17), seen(3, 12, 17))), back: [0.7, 0.7, 0.1], curl: 0.2, side: 1 },
    { foot: floor(14, 11), bend: seen(22, 4, 10), hand: seen(27, 14, 6), way: norm(sub(seen(31, 40, 6), seen(27, 14, 6))), back: [0.7, 0.7, 0.1], curl: 0.3, side: 1 },
    { foot: floor(25, 0), bend: seen(38, 11, -4), hand: seen(47, 21.5, -7), way: norm(sub(seen(51, 34, -8), seen(47, 21.5, -7))), back: [0.7, 0.7, 0.1], curl: 0.5, side: -1 },
    { foot: floor(-2, -7), bend: seen(-9, 5, -13), hand: seen(-14, 10, -12), way: norm(sub(seen(-16, 22, -11), seen(-14, 10, -12))), back: [-0.7, -0.7, 0.1], curl: 0.5, side: 1 }],
  hair: [
    [[0.4, 1.4, 92], [-5.4, 5.6, 91], [-10, 11.4, 84], [-14, 17, 75], [-19, 23, 67.5], [-26, 29, 64], [-34, 35, 67]],
    [[0, 3, 90], [-5, 8, 87.6], [-8.6, 13.4, 80], [-12, 18, 70.6], [-16, 23, 63], [-22, 28, 59], [-29, 33, 60]],
    [[-0.4, 4.4, 88], [-4.2, 9.6, 84], [-7, 14.4, 76], [-9.6, 18.4, 66.6], [-13, 22.4, 58.6], [-18, 26.6, 54.6], [-24, 30.6, 55]],
    [[-0.8, 5.2, 86], [-3.2, 10.4, 80.6], [-5, 14.4, 72], [-7, 17.6, 62.4], [-9.6, 20.8, 54.6], [-13.6, 24, 50.6], [-18.6, 27, 50.6]],
    [[-0.8, 5.6, 84], [-2, 10.4, 77.6], [-3, 13.8, 68.6], [-4.4, 16.4, 59], [-6.4, 18.8, 51], [-9.4, 21, 47], [-13.4, 23, 46.6]],
    [[-0.4, 5.6, 82], [-0.8, 9.6, 75], [-1.2, 12.6, 66], [-2, 14.6, 56.6], [-3.4, 16.4, 48.6], [-5.8, 18, 44], [-9, 19.4, 43]]],
};

/** HER GREAT SWING AT ITS PEAK: the blade has come up out of her own shadow, past her and over; the spine bends with it like a whip, she lies back against its pull, and where it passed the dead reach after it. */
export const SWING: CarriedPose = {
  hip: seen(-4, 47), waist: seen(-1.6, 56), chest: seen(3, 63.6), neck: seen(7, 70), head: seen(8.6, 81), up: 24, left: -8,
  shoulderL: add(seen(3, 66), [-4, 8.6, 0.6]), shoulderR: add(seen(3, 66), [3.4, -8.6, 2]),
  elbowR: seen(-13, 78, -8), handR: seen(-21, 70, 9), elbowL: seen(17, 53, 14), handL: seen(5, 58, 15),
  spine: [seen(43, 71, 4), seen(37, 62, 8), seen(26, 55, 11), seen(10, 55.5, 13), seen(-8, 63, 13), seen(-25, 67.5, 12), seen(-42, 61, 11), seen(-57, 50, 10)],
  grip: seen(4, 57.5, 13), gripWay: norm(sub(seen(-8, 63, 13), seen(10, 55.5, 13))), grip2: seen(-22, 67.4, 12), grip2Way: norm(sub(seen(-34, 65, 12), seen(-12, 65, 13))),
  blade: [seen(-60, 50, 10), seen(-69, 60, 10), seen(-74, 77, 10), seen(-71, 94, 10), seen(-60, 109, 10), seen(-44, 118, 10)], plane: TO, inner: seen(-20, 78, 10),
  feet: seen(9, 15),
  silk: [
    { l: [add(seen(10, 69), [0, 0, 1]), seen(15, 60, 5), seen(12, 50, 7), seen(13, 38, 8), seen(20, 26, 8), seen(29, 16, 7), seen(38, 13, 6)] },
    { l: [seen(11, 69.6), seen(16, 60, 2), seen(14, 50, 3), seen(18, 38, 4), seen(28, 28, 4), seen(41, 21, 3), seen(52, 22, 2)] },
    { l: [seen(11, 70), seen(17, 60, -1), seen(16, 50, -1), seen(23, 40, 0), seen(35, 33, 0), seen(49, 30, -1), seen(62, 35, -2)] },
    { l: [seen(10, 70.4), seen(17, 61, -4), seen(18, 52, -5), seen(27, 45, -5), seen(40, 41, -5), seen(53, 42, -6), seen(64, 50, -7)] },
    { l: [seen(8, 70.6), seen(14, 61, -7), seen(15, 52, -9), seen(23, 43, -10), seen(35, 36, -12), seen(46, 35, -14), seen(56, 40, -16)] },
    { l: [seen(4, 70.4), seen(8, 60, -9), seen(8, 50, -11), seen(13, 39, -13), seen(22, 28, -15), seen(32, 22, -17), seen(42, 22, -19)] },
    { l: [seen(-1, 70), seen(0, 59, -9), seen(-2, 49, -11), seen(0, 36, -13), seen(6, 24, -14), seen(14, 15, -15), seen(22, 12, -16)] },
    { l: [seen(-5, 70), seen(-7, 60, -7), seen(-9, 50, -8), seen(-9, 37, -9), seen(-4, 24, -10), seen(3, 14, -10), seen(8, 9, -10)] }],
  dead: [
    { foot: [12, -12, 0], bend: seen(-28, 9, 6), hand: seen(-37, 20, 6), way: norm(sub(seen(-46, 40), seen(-37, 20))), back: [0.7, 0.7, 0.2], curl: 0.3, side: -1 },
    { foot: [9, -4, 0], bend: seen(-15, 18, 5), hand: seen(-22, 32, 5), way: norm(sub(seen(-30, 56), seen(-22, 32))), back: [0.7, 0.7, 0.2], curl: 0.16, side: 1 },
    { foot: [10, 3, 0], bend: seen(-7, 9, 12), hand: seen(-9.6, 21, 12), way: norm(sub(seen(-14, 48), seen(-9.6, 21))), back: [0.7, 0.7, 0.2], curl: 0.22, side: -1 },
    { foot: [6, 10, 0], bend: seen(6, 10, 12), hand: seen(9, 23, 11), way: norm(sub(seen(8, 48), seen(9, 23))), back: [0.7, 0.7, 0.2], curl: 0.2, side: 1 },
    { foot: [-4, 14, 0], bend: seen(22, 6, 9), hand: seen(27, 16, 9), way: norm(sub(seen(28, 40), seen(27, 16))), back: [0.7, 0.7, 0.2], curl: 0.34, side: -1 }],
  hair: [
    [seen(8, 91), seen(17, 94), seen(28, 93), seen(38, 88), seen(48, 87), seen(58, 92), seen(66, 101)],
    [seen(10, 89, 2), seen(19, 89, 2), seen(29, 86, 2), seen(39, 80, 2), seen(49, 78, 2), seen(59, 81, 2), seen(68, 88, 2)],
    [seen(11, 87, 3), seen(19, 84, 3), seen(28, 79, 3), seen(37, 73, 3), seen(47, 70, 3), seen(56, 71, 3), seen(64, 75, 3)],
    [seen(12, 85, 4), seen(18, 79, 4), seen(25, 73, 4), seen(33, 67, 4), seen(42, 63, 4), seen(50, 62, 4), seen(57, 64, 4)],
    [seen(12, 83, 4), seen(16, 75, 4), seen(21, 68, 4), seen(28, 61, 4), seen(35, 57, 4), seen(42, 55, 4), seen(48, 55.6, 4)]],
  sweep: { c: seen(-2, 60, 10), deg: 82 },
};

const SILK = ramp('#2a2342', '#4b4266', '#776d92', '#a79db4', '#d0c7cf', '#ece5de', '#fffef8');
const UNDER = ramp('#090812', '#0f0d1c', '#161428', '#201c37', '#2e294b', '#443e69', '#6c6694');
const BONE = ramp('#2a2236', '#4c4052', '#7c6f74', '#ab9f94', '#d2c8b6', '#ece5d3', '#fffef6');
const HAIR = ramp('#242647', '#40456f', '#646c9a', '#8f99c0', '#bcc6e0', '#e2e8f4', '#ffffff');
const SKIN = ramp('#2c2850', '#514c7c', '#827fac', '#b4b4d0', '#dadbe8', '#f3f4f8', '#ffffff');
const DEAD = ramp('#161a2e', '#29334e', '#44566e', '#677d8e', '#90a4a8', '#bac8c2', '#e0e6da');

type Mats = Record<string, number>;
export function carriedQueen(q: CarriedPose, view = 'front'): { clay: Clay; stamps: Stamp[]; light: Light } {
  const HOLE = { at: 0 }, c = new Clay(), M: Mats = {
    silk: c.stuff({ cold: 0.9, ramp: SILK, gain: 0.92, lift: 0.2, whole: 12, sky: 1.15, rim: 1 }),
    under: c.stuff({ cold: 0.55, ramp: UNDER, gain: 1.0, lift: -0.06, rim: 1, whole: 8 }),
    inside: c.stuff({ cold: 0.42, ramp: SILK, gain: 1.05, lift: 0.37, whole: 14, sky: 1.1, rim: 1 }),
    bone: c.stuff({ cold: 0.6, ramp: BONE, gain: 1.2, lift: 0.08, rim: 1, whole: 2, bold: 1.5 }),
    rib: c.stuff({ cold: 0.4, ramp: BONE, gain: 1.1, lift: 0.1, whole: 1, bold: 1.35 }),
    twig: c.stuff({ cold: 0.4, ramp: BONE, gain: 1.15, lift: 0.04, whole: 2, bold: 2.2, part: 2 }),
    blade: c.stuff({ cold: 0.3, ramp: BONE, gain: 1.25, lift: 0.1, rim: 1, whole: 5 }),
    hair: c.stuff({ cold: 0.55, ramp: HAIR, gain: 0.98, lift: 0.02, rim: 1, whole: 10, most: 6 }),
    skin: c.stuff({ cold: 0, ramp: SKIN, gain: 1.15, lift: 0.08, whole: 1, least: 1, paint: (d) => fingers(d.tag) }),
    dead: c.stuff({ cold: 0.8, ramp: DEAD, gain: 1.15, lift: 0.02, rim: 1, whole: 2, bold: 1.4, paint: (d) => (d.p[2] < 1.2 ? [0, HOLE.at] : d.p[2] < 3 ? [0] : d.p[2] < 5.5 ? -2 : d.p[2] < 8 ? -1 : fingers(d.tag)) }),
    hole: c.stuff({ ramp: ramp('#191634'), whole: 1, part: 0, airy: true }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 3, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    nail: c.stuff({ ramp: ramp('#15162a', '#22253c', '#343a54', '#4c566e'), whole: 1 }),
  };
  HOLE.at = M.hole;
  const ghost = view in FORE;
  body(c, M, q); if (!ghost) ribs(c, M, q); gown(c, M, q, ghost); head(c, M, q, ghost); if (!ghost) crown(c, M, q); arms(c, M, q, ghost); scythe(c, M, q);
  shadow(c, M, q);
  if (q.sweep) sweepOf(c, M.sweep, q.blade, q.sweep.c, q.plane, q.sweep.deg, -2, [[0.02, 0.18, 0.9, 0.2], [0.16, 0.34, 0.62, 0.3], [0.32, 0.48, 1, 0.12], [0.46, 0.64, 0.7, 0.3], [0.62, 0.8, 0.86, 0.2]]);
  if (!ghost) q.dead.forEach((d, i) => {
    c.tube(`dead${i}`, M.dead, [d.foot, d.bend, lerp3(d.bend, d.hand, 0.6), d.hand], [2.1, 2.3, 1.7, 1.15], { n: 8, steps: 14 });
    openHand(c, `deadhand${i}`, { skin: M.dead, long: 11.5, wide: 2.2 }, d.hand, d.way, d.back, { curl: [d.curl, d.curl * 0.8, d.curl * 0.9, d.curl * 1.1], fan: 24, thumb: 0.9, side: d.side });
  });
  return { clay: c, stamps: faces(q, view), light: coldLight() };
}
type Rows = Omit<Stamp, 'on' | 'ink'>;
/** WHAT IS LAID BY HAND, for each side she is seen from (the solid under it then only throws its shadow): behind all of her the silk, drawn tight by the hands that hold it, and her hair as one mass that parts only
 * at its ends, as if in slow water; on her trunk the ribs; before her the hands of the dead, her own that commands, the locks by her face and the crown, a thicket of thin bone. */
const INK = { a: '#40456f', b: '#646c9a', c: '#8f99c0', d: '#bcc6e0', e: '#e2e8f4', f: '#ffffff', p: '#4b4266', q: '#776d92', r: '#a79db4', s: '#d0c7cf', t: '#ece5de', u: '#fffef8', W: '#fffef6', A: '#ece5d3', B: '#d2c8b6', C: '#ab9f94', D: '#7c6f74', E: '#4c4052',
  l: '#dfe8df', m: '#b4c4c0', n: '#87a0a6', o: '#587084', v: '#33465e', w: '#1d2a42', h: '#191634', k: '#0f0d1c', j: '#161428', J: '#2a6a80', x: '#ffffff', y: '#e9ebf4', z: '#b9bad6', Z: '#827fac', Y: '#514c7c' };
const BACK: Record<string, Rows> = {
  front: { x: 22, y: 12, rows: [
    '................................eeeeeeeeee....................................',
    '............................cdddeeeeeeeeeeeee.................................',
    '............................cdddddddddddeeeeeee...............................',
    '............................cddddddddddddddeeeeee.............................',
    '............................ccccccccccccddddddeeeeee..........................',
    '............................cccccccccccccccdddddeeeee.........................',
    '............................bbccccccccccccccccddddeeeee.......................',
    '............................bbbbbbbbbbbcccccccccddddeeee......................',
    '..............................ccccccbbbbbbccccccccddddeee.....................',
    '.............................ccccccccccbbbbbccccccccdddeeee..............c....',
    '.............................bbccccccccccdbbbbcccccccddddeee...........dc.....',
    '.............................bbbbbcccccccccdbbbbcccccccdddeeee.......ddc......',
    '.............................cccbbbbbcccdcccddbbbbbccccccdddeeedddddddcb......',
    '............................bcccccdbbbbcddddcdddbbbbcccccccddddddddddcb.......',
    '............................bbcccccddbbbccddfffdddebbbccccccccddddcccb........',
    '.............................bbcccccddbbbbccdddfffdeebbbccccccccccccb.........',
    '.............................cbbcccccddbbbbcccdddfffeeebbbbbccccbbb...........',
    '...........................bccbbbccccddddbbbccccdddfffeee.bbbbbbb............d',
    '...........................bbccbbcccccddddbbbcccccdddfffe..................dd.',
    '...........................bbcccbbcccccdddebbbccccccdddfff................dd..',
    '............................bcccbbbcccccdddebbbccccccddddffff...........ddd...',
    '............................bbcccbbbcccccdddebbbccccccddddddffffffffddddd.....',
    '...........................bbbcccdbbcccccdddeebbbccccccdddddddddddddddd.......',
    '...........................bbbccccbbbcccccdddeebbbccccccdddeee..ddd...........',
    '...........................bbbbcccdbbbcccccdddeebbbccccccdddeee...............',
    '...........................ccbbcccddbbbcccccddeeeebbbcccccdddeee..............',
    '...........................ccbbccccddbbcccccdddeeeebbbcccccdddeed.............',
    '...........................cccbbcccddbbbcccccdddeeeebbbccccccdddddd......ddb..',
    '............................ccbbccccddbbbccddcdddeee.bbbccccccdddddddddddcb...',
    '............................ccbbccccddebbcccdddddeeee..bbbccccccdddddddccb....',
    '............................ccbbbcccdddbbbcccdddddeeee..bbbbcccccccccccc......',
    '............................ccbbbccccddebbbcccdedddeee....bbbbbcccccccb.......',
    '.............u..............ccbbbccccddeebbbcccdeeddeee......bbbbbbbb.........',
    '.............uu.............cccbbbccccddeebbccccdeeddeee....................d.',
    '.............uu.............cccbbbccccddeebbbccccddeeeeee.................dd..',
    '.............uu..............ccbbbbcccdddeebbbccccddeeeeee.............dddd...',
    '.............uu..............ccbbbbccccddeeebbbccccddddeeeee.......eedddd.....',
    '.............uut.............ccbbbbccccdddee.bbbcccccddddddeeeeeeeedddd.......',
    '.............utt.............cccbbbbccccddeee.bbbcccccdddddddddddddd..........',
    '.............utt.............cccbbbbccccdddee..bbbcccccdddedd.................',
    '.............uttr............cccbbbbbccccddeee..bbbcccccdddddd................',
    '.............uttr.............ccbbbbbccccdddee...bbbccccccdddddd..............',
    '............uuttr.............ccbbbbbbccccddeee....bbbcccccddddddddddddb......',
    '............uuttrr............ccbbbbbbccccdddee.....bbbcccccccddddddcc........',
    '............uuttrr............cccbbbabbccccddeee.....bbbbcccccccccccb.........',
    '............uuttrr............cccbbbabbccccdddee.......bbbbbccccccbb..........',
    '............uuttrr.............ccbbbaabbccdcddeee.........bbbbbbbb............',
    '............uuttrr.............ccbbbbaabbccdcddeee............................',
    '...........uuuttrr.............cccbbbaabbcccddddee............................',
    '...........uuuttrrs.............ccbbbaatbbcccdddeee...........................',
    '...........uutttrrs.............ccbbbaattbbcccdddedd..........................',
    '..........uuuttrrrs.............cccbbbaatbbbcccddddd.ddddddddd................',
    '..........uuuttrrrs..............ccbbbaartbbccccdddddccccc....ccc.............',
    '.........uuutttrrrs..............ccbbbaarrtbbccccccccc........................',
    '.........uuutttrqrs..............cccbbbarrrrbbcccccddddu......................',
    '........uuuttttrqqsq..............ccbbbaarrrrbbbccccddddduu...................',
    '.......uuutttttrqqsq..............ccbbbbarrrrrbbbcccccddddddc.................',
    '.......uuutttttrqqrq..............qccbbbaarrrrrrbbbccccccccuuuuu..............',
    '......uuutttttrrqsrq..............qcccbbbarrqrrrrrtbbbbbbbtuuuuuuuu...........',
    '.....uuuttttttrrqsrq..............qqccbbbaarqqrrrrrttttttttttuuuuuuuuu........',
    '....uuutttttttrrqsrq..............qqqccbbbaqqqqrrrrrrtttttttttttuuuuuuuuu.....',
    '...uuuuttttttrrqqsrq..............rqqqccbbbaqqqqqrrrrrrttttttttttttuuuuuuuu...',
    '..uuuutttttttrrqqsrq..............rqqqqccbbaaqqqqqrrrrrrrttttttttttttuuuuuu...',
    '..uuutttttttrrrqqsrq..............rqqqqsccbbasqqqqqrrrrrrrrtttttttttttttuu....',
    '.uuutttttttrrrqqqsqq..............rrqqqqsccbbbsqqqqqqrrrrrrrrrtttttttttttt....',
    'uuuttttttttrrrqqqrqq..............rrqqqqqrrbbbbaqqqqqqrrrrrrrrrrtttttttttt....',
    'uuttttttttrrrqqqsrqq..............rrrqqqqrrrrsbbbqqqqqqqrrrrrrrrrrtttttttt....',
    '.ttttttttrrrqqqqsrqq..............rrrqqqqqrrrrsssssqqqqqqqrrrrrrrrrrrttttt....',
    '.tttttttrrrrqqqqsrqq..............rrrqqqqqqrrrrsssssqqqqqqqqrrrrrrrrrrrttt....',
    '.ttttttrrrrqqqqsrrqq..............rrrrqqqqqrrrrrsssssqqqqqqqqrrrrrrrrrrrrr....',
    '..ttttrrrrqqqqqsrrqq...............rrsqqqqqqrrrrsssssssqqqqqqqqrrrrrrrrrr.....',
    '..tttrrrrqqqqqssrrqq...............rrssqqqqqqrrrrrssssssqqqqqqqqqrrrrrrrr.....',
    '..ttrrrrrqqqqssrrrqq...............rrssqqqqqqrrrrrrsssssssqqqqqqqqqrrrrr......',
    '...rrrrrqqqqqssrrqqq...............rrssqqqqqqqrrrrrrsssssssqqqqqqqqqqrr.......',
    '...rrrrqqqqqsssrrqqq...............rrrssqqqqqqqrrrrrrssssssssqqqqqqqqqq.......',
    '....rrqqqqqsssrrrqqq...............rrrssqqqqqqqqrrrrrrsssssssssqqqqqqq........',
    '.....rqqqqqsssrrrqqq................rrsssqqqqqqqqrrrrrrsssssssssqqqqq.........',
    '......qqqqsssrrrqqqq................rrrssqqqqqqqqqrrrrrrssssssssssqq..........',
    '......qqqssssrrrqqqq................rrrssqqqqqqqqqrrrrrrrrsssssssss...........',
    '.......qqsssrrrrqqqq................rrrsssqqqqqqqqqrrrrrrrrsssssss............',
    '........ssssrrrqqqq.................rrrsssqqqqqqqqqqrrrrrrrrsssss.............',
    '.........ssrrrrqqqq.................rrrrsssqqqqqqqqqqrrrrrrrrss...............',
    '..........srrrrqqqq.................rrrrsssqqqqqqqqqqqrrrrrrrr................',
    '...........rrrqqqqq.................rrrrssssqqqqqqqqqqqrrrrrr.................',
    '.............rqqqqq.................rrrrrsssqqqqqqqqqqqqrrr...................',
    '..............qqqqq.................rrrrrsssqqqqqqqqqqqqq.....................',
    '...............qqqq.................rrrrrssssqqqqqqqqqq.......................',
    '.................qq.................rrrrrssssqqqqqqqq.........................',
    '....................................rrrrrrssssqqqqq...........................',
    '....................................rrrrrrssssqqq.............................',
    '....................................rrrrrrssss................................'] },
};
const CAGE: Record<string, Rows> = {
  front: { x: 8, y: -11, rows: [
    '.....W.............',
    '.....WWC...........',
    '...AWWCWWWWWWW.....',
    '..ACWWCBBDDBBBWW...',
    '.AC.WWC......DDBB..',
    '.C..WC..WWW....DBB.',
    '..AAWCWWBBBWWW..DB.',
    '.ACWWCDDDDDDBBB..DB',
    'AC..WC.......DBB...',
    'C.AAWCWWWWWW..DB...',
    '.AACWCBBDDBBWW.DB..',
    '.A..WC......DBB.B..',
    '....WWCWWWWW.DB....',
    '..AAWWCBBBBWW.DB...',
    '..A..WC....DBB.B...',
    '.AC..WC......BB....',
    '......W.......B....',
    '.....AWBBBWWW.DB...',
    '....AACCDDDBBW.B...',
    '....AC.C....DBW....',
    '...AC........DBB...',
    '...AC.........DBB..',
    '...A...........DB..',
    '...A............B..',
    '................D..',
    '.................B.',
    '.................B.'] },
};
const FORE: Record<string, Rows> = {
  front: { x: 26, y: 51, rows: [
    '.....................W.............................................................',
    '.....................W.............................................................',
    '.....................C.............................................................',
    '..................C..C.............................................................',
    '..................WCWC............C................................................',
    '...................WW....C........W................................................',
    '....................W....W........W..W.............................................',
    '....................W....W...D....W.W..............................................',
    '....................W....W...B....WWC..............................................',
    '....................W....C...B....WC...............................................',
    '....................W...WC...BD....C...............................................',
    '....................WC..C.....D...WC...............................................',
    '....................WC.W.....BD...WC...............................................',
    '....................WCWC.....B.C..WC...............................................',
    '.....................WC......B.W..W................................................',
    '........W............WC......D..CWC................................................',
    '........W............WC.....BD..WWC................................................',
    '........W............WWC....B...WC.................................................',
    '........W.....C...C...WC...BD...WC.................................................',
    '........WC....W...C...WC...B...WC.................W................................',
    '........WC....W...C...WC..BD...WC...C............W.................................',
    '.........C....W...C...WC..BD..WC....C............C.....W...........................',
    '.........WC...W...W...WW..B...WC....C...........W......C...........................',
    '.........WC..WCD..WC..WC..B...WC...W..........D.W.....W............................',
    '..........WC.W.BD..WC.WC..B...WC...W........BD..W.....W............................',
    '..........WWWC..B...WCWC..B..WWC..WC.......BD...W....WC............................',
    '...........WWC..BD..WWWC..BD.WWCWWC.......BD....W...WW.............................',
    '............WC...D...WCC..BD..WWC........BD.....W..WWC.............................',
    '......CC....WC...B...WCC..BD..WC.........D......WWWC...............................',
    '........WWC..WC..B...WC...BD..WC........B......WWCC................................',
    '..........WC.WC..B...WC....B..WC........D.....WWC..................................',
    '...........WCWC..B...WC....B..WC.......BD....WCC...................................',
    '............WWC..B..WWC....B..WWC......BD...WC.......WC............................',
    '.............WW..B..WWC....B..WWC......B...WC.......W..............................',
    '..............WC.B..WWC....B..WCC......B..WWC....WWC...............................',
    '..............WC.B..WWC...BD..WC......BD..WCCCCCCC.................................',
    '..............WC.BD..WC...BD..WC......BD.WWC.......................................',
    '..............WWCBD..WC...BD.WWC.C...BD..WC........................................',
    '...............WC.B..WC.W.BD.WWCWC..BBD.WWC........................................',
    '...............WCCBDCWCCW.BDWWC.W..BBD.WWC.........................................',
    '................WCBDWWWCW.B.WWC.W.BBD.WWC..........................................',
    '................WWCBWWWCWBD.WCCWCBBDWWWC...........................................',
    '.................WCCWWWCWCD.CC.WCBWWWCC............................................',
    '.................WWCWCWCWC.WCC.WCWWCC..............................................',
    '..................WWWC..WC.WCC.WCBBC...............................................',
    '..................DBWWWWWCWWCWWWBBD................................................',
    '...................DBBWWWWWWBBBBD..................................................',
    '....................DDBBBBBBBDDD...................................................',
    '........................DDD........................................................',
    '...................d...............................................................',
    '..................fdb...........db.................................................',
    '.................ffdb...........fdb................................................',
    '.................fdb............fdb................................................',
    '................ffdb............fddb...............................................',
    '................fdb..............fdb...............................................',
    '................fdb..............fdb...............................................',
    '................fdb..............fdbb..............................................',
    '................fdb..............fddb..............................................',
    '................fdb..............fddb..............................................',
    '................fdb..............fdbb..............................................',
    '................fdd..............fdb...............................................',
    '.................fdb.............fdb...............................................',
    '.................fdb.............fdb...............................................',
    '.................fdb............fdbb...............................................',
    '.................fd.............ddb................................................',
    '.................db.............ddb................................................',
    '.................db.............ddb................................................',
    '.................d...............db................................................',
    '................db...............dd................................................',
    '................d................dd................................................',
    '................d.................db...............................................',
    '................b.................db...............................................',
    '...................................b...............................................',
    '...................................d...............................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '....................zyyyZ..........................................................',
    '................zxxxxyyyyZ.........................................................',
    '..............zxxxxxxxyyyzZ........................................................',
    '...........kzxxzZxxxxxyyyzZ........................................................',
    '.............ZZ.zxxxxxyyzZ.........................................................',
    '..............zxxxzxxyyzZ..........................................................',
    '............zxxzZzxxyyzZ...........................................................',
    '..........kzxzZ.zxzyxzZ............................................................',
    '...........ZZ..zxzZxzZ.............................................................',
    '..............zxZ.zxZ..............................................................',
    '.............kzZ.zxZ...............................................................',
    '.................zxZ...............................................................',
    '................kzZ................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '...................................................................................',
    '.............................................................................v.....',
    '...v.v.....................................................................vlo.lv..',
    '.vlolo.vv.................................................................lll.lo...',
    '.vl.l..o.................................................................lololo.lvv',
    'lllll.l..................................................................lolololo..',
    'llllolo..................................................................lolllll...',
    'lollllo.................................................................mlollolo...',
    'lolollo.o........v......................................................mlollolo...',
    '.llollo.o.....v.lv.vv...................................................olollolo...',
    '.lmmooomo.....vlo.lo......................................v..v..........mommooo....',
    '..mmoommo....l.l.lo..vv..................................lvll...........mommoo.....',
    '..mmoomo....lolollo.lo........v..v......................lolo..lvv........mmmoo.....',
    '...mmo......lololollo......v.lo.l......................llllollo...........mmoo.....',
    '...mmo......lllololo.......v.l..o..lv..................lolollo.llv........moo......',
    '...moo.....mollolll........l.l.lo.lo..................mlololollo..........ooo......',
    '....nv.....mollollo.......loll.lolo..................molollollo..........lnv.......',
    '....nv.....mommmooo.......ll.l.lolo........wnw.......mo.lllolo...........mov.......',
    '....nv......mommoo.........lololol.......nnnvnnw.....mommoolo...........lnv........',
    '...lno......mmmmoo.........lololll.o.....nvnnv.nw.....momoooo...........mov........',
    '...lnov......mmoo...........llllll.o.....nnvnnnv.......mmoo............lnov........',
    '....nov......mmoo...........lmmooomo.....nnvnnv.......mmoo.............mov.........',
    '....mov......ooo.............mmoommo......ovnn.v......moo.............lnov.........',
    '....mov......lnv.............mmommo......oovvvov.....lnoo............lmov..........',
    '....mnvv.....mov.............mmoo........oovoov......mov.............mnov..........',
    '....lnov.....mov..............moo........oov.v......lno.............mnov...........',
    '.....mnov...lnov..............moo........ovv.......lmov............mnovv...........',
    '.....lnoovv.lnov.............lnv.........ow........mnov..........lmnoov............',
    '......mnoovvlnov.............mov........now.......mnov..........lmnoov.............',
    '.......mnnovlnov............lnov........nvw......lnovv........lmnnovv..............',
    '........lmnolnovv...........mnv........now......lmnov.......mmmnoovv...............',
    '.........lmnomnovv..........mov.......novw.....lmnov......mmmnoovvv................',
    '..........lmnlmoov.........lmov......nnoww....mmnovv....nnmnoovvv..................',
    '............mnmnoov........lmov.....ooovw....nmnovv....nnnooovv....................',
    '.............nnmnoov........movv...ooovw....nnnovv......noovv......................',
    '..............nmmno.........mnov....vvw......noov.......ovvv.......................',
    '................nn..........mnov....vw.........vv........v.........................',
    '............................nnovv..................................................'] },
};
/** HER FACE, dot by dot: long and still, its upper half under the crown's shade; the eyes two thin cold lights under heavy lids. */
const FACE = { w: '#fbfbfd', a: '#e0e2ee', b: '#b6b9d2', c: '#8286ac', d: '#535684', k: '#2c2d52', K: '#161730', E: '#e2ffff', F: '#4ad4e8', m: '#8d86ac' };
function faces(q: CarriedPose, view: string): Stamp[] {
  const on = q.head, ink = INK;
  return [...(BACK[view] ? [{ on, ink, behind: true, ...BACK[view] }] : []), ...(CAGE[view] ? [{ on, ink, over: /^(trunk|under|neck)$/, ...CAGE[view] }] : []), ...face(q, view), ...(FORE[view] ? [{ on, ink, ...FORE[view] }] : [])];
}
function face(q: CarriedPose, view: string): Stamp[] {
  if (view === 'front') return [{ on: q.head, x: 7, y: 4, over: /^(face|nose|cap)$/, ink: FACE, rows: [
    'ddccccddd...',
    'cbbbbcccdd..',
    'baaabbbccdd.',
    'bwaaabbbccd.',
    'kkawakkkkcd.',
    'KEKwaKKKkcd.',
    'akawbEEFKcd.',
    'wwwwbkkbccd.',
    'wwwwbaabccd.',
    '.wbkaabbcdd.',
    '.waaabbccd..',
    '.wmmmbbcdd..',
    '.awabbccd...',
    '..wabccd....',
    '...ccdd.....'] }];
  if (view === 'swing') return [{ on: q.head, x: 8, y: 6, over: /^(face|nose|cap)$/, ink: FACE, rows: [
    '....cccd...',
    '...bbbcd...',
    '...aabbcd..',
    '..kwakkkk..',
    '..EKwkEEFkd',
    '..wwwakkkcd',
    '.wwwbwabbcd',
    '.wwwbaabccd',
    '..wkaabbcdd',
    '.mmmabbccd.',
    '.waabbccdd.',
    '.wwabccdd..',
    '.wabccdd...',
    '..bccdd....'] }];
  if (view === 'side') return [{ on: q.head, x: 8, y: 4, over: /^(face|nose|cap)$/, ink: FACE, rows: [
    '...ccddd...',
    '..bbbccdd..',
    '..akkkkcd..',
    'wwwKEEFkcd.',
    'wwwakkbccd.',
    'wwwwabbccd.',
    '.kwaabbcdd.',
    '.mmaabccdd.',
    '.waabbcdd..',
    '.wwabccd...',
    '..abccd....',
    '...cdd.....'] }];
  return [];
}

/** HER SHADOW, out of which they reach: one dark place on the floor under her, its edge torn into long points, no round plate. */
function shadow(c: Clay, M: Mats, q: CarriedPose): void {
  const n = 34, m = mul(q.dead.reduce((p, d) => add(p, d.foot), [0, 0, 0] as V3), 1 / q.dead.length), far = (g: number): number => { let r = 0; for (const d of q.dead) { const v = sub(d.foot, m), l = len(v); r = Math.max(r, l * Math.max(0, Math.cos(g - Math.atan2(v[1], v[0]))) ** 2); } return r; };
  const rim = Array.from({ length: n }, (_, k) => { const g = (k / n) * 2 * Math.PI, long = k % 2 ? 1.2 + 1.6 * rnd(k, 3) : 5.5 + 7 * rnd(k, 8); return [m[0] + Math.cos(g) * (far(g) + long), m[1] + Math.sin(g) * (far(g) + long), 0.04] as V3; });
  for (let k = 0; k < n; k++) c.tri('shadow', M.hole, [m[0], m[1], 0.04], rim[k], rim[(k + 1) % n]);
}

const trunkRows = (q: CarriedPose): { p: V3; a: number; b: number; s: number }[] => ([
  [q.hip, 6.2, 6.6, 7.6], [lerp3(q.hip, q.waist, 0.45), 5.2, 5.6, 6.8], [q.waist, 3.8, 4, 4.7], [lerp3(q.waist, q.chest, 0.5), 4.4, 4.3, 5.7], [q.chest, 5.7, 4.7, 6.8], [lerp3(q.chest, q.neck, 0.5), 4.7, 4.5, 7.4], [add(q.neck, [0, 0, -1.6]), 2.9, 3.3, 5.6], [add(q.neck, [0, 0, 0.6]), 2.0, 2.2, 2.4]] as const).map(([p, a, b, s]) => ({ p, a, b, s }));
function body(c: Clay, M: Mats, q: CarriedPose): void {
  const y: V3 = norm(sub(q.shoulderL, q.shoulderR)), x = norm(cross(y, U));
  c.skin('trunk', M.under, trunkRows(q).map(({ p, a, b, s }) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return at3(p, x, co * (co > 0 ? a : b), y, si * s); })), { closed: true });
  c.tube('neck', M.skin, [add(q.neck, [-0.4, 0, -1]), lerp3(q.neck, q.head, 0.35), lerp3(q.neck, q.head, 0.62)], [2.4, 2.0, 2.2], { n: 10, steps: 6, ref: [1, 0, 0] });
}
/** THE CORSET: a breastbone, and ribs that run from it round her to her back, the lowest drawn down to points over her hips. */
function ribs(c: Clay, M: Mats, q: CarriedPose): void {
  const y: V3 = norm(sub(q.shoulderL, q.shoulderR)), x = norm(cross(y, U)), R = trunkRows(q);
  const at = (z: number, deg: number, off: number): V3 => {
    let i = 0; while (i < R.length - 2 && R[i + 1].p[2] < z) i++;
    const k = Math.max(0, Math.min(1, (z - R[i].p[2]) / (R[i + 1].p[2] - R[i].p[2]))), p = lerp3(R[i].p, R[i + 1].p, k), a = mixn(R[i].a, R[i + 1].a, k) + off, b = mixn(R[i].b, R[i + 1].b, k) + off, s = mixn(R[i].s, R[i + 1].s, k) + off, co = Math.cos(deg * D), si = Math.sin(deg * D);
    return at3(p, x, co * (co > 0 ? a : b), y, si * s);
  };
  const w = q.waist[2], h = q.chest[2];
  c.tube('breastbone', M.rib, [at(h + 3.6, 0, 0.6), at(h, 0, 1.0), at(w + 3, 0, 0.8), at(w - 2.5, 0, 0.9)], [1.0, 0.95, 0.85, 0.1], { ry: [0.5, 0.5, 0.5, 0.1], n: 6, steps: 10, ref: y });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const z0 = h + 2.2 - i * 3.5, drop = 0.8 + i * 0.5, L: V3[] = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8, deg = s * mixn(8, 172, t); L.push(at(z0 + 2.6 * Math.sin(t * Math.PI * 0.8) - drop * (1 - t) * 1.2, deg, 0.75)); }
    c.tube(`rib${i}`, M.rib, L, [0.7, 0.85, 0.85, 0.7, 0.5], { ry: [0.5], n: 6, steps: 16, ref: U });
  }
  // (two pairs of false ribs, free at their ends, over the hips)
  for (const s of [1, -1]) for (const [a0, a1, z0, z1, r] of [[150, 26, w + 1.4, w - 7.5, 0.85], [150, 52, w - 0.6, w - 9.5, 0.75]] as const) c.tube('falserib', M.rib, [0, 0.25, 0.5, 0.75, 1].map((t) => at(mixn(z0, z1, t * t), s * mixn(a0, a1, t), 0.9)), [0.6, r, r, r * 0.8, 0.08], { ry: [0.5], n: 6, steps: 12, ref: U });
}
function gown(c: Clay, M: Mats, q: CarriedPose, ghost: boolean): void {
  // THE BLACK UNDER IT: narrow, drawn back at her feet, its end in long strips that drift
  const N = 14, lines: V3[][] = [];
  for (let j = 0; j <= N; j++) {
    const a0 = (j / N) * 360, ridge = j % 2 === 0, k = ridge ? 1 : -1, r1 = rnd(j % N, 11);
    lines.push(Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, a = (a0 + 30 * sm((t - 0.2) / 0.8)) * D, co = Math.cos(a), si = Math.sin(a), deep = read([0, 0.05, 0.12, 0.16, 0.2], t);
      const c0 = read([q.hip[0], q.hip[0] + 0.4, q.hip[0] - 0.6, q.feet[0]], t), c1 = read([q.hip[1], q.hip[1] - 1, 0.8, q.feet[1]], t), f = read([6.2, 5.8, 5.2, 6, 7.4], t), s = read([7.6, 6.8, 5.6, 5.8, 6.8], t);
      return [c0 + co * f * (1 + k * deep), c1 + si * s * (1 + k * deep), mixn(q.hip[2] + 1.5, q.feet[2] + (ridge ? 1 - 5 * r1 : 5 + 3 * r1), t)] as V3;
    }));
  }
  c.folds('under', M.under, lines, { steps: 18, soft: 0.2 });
  // (her feet hang free under it, pale, their points down)
  const F = q.feet;
  for (const [x, y, z, k] of [[1.6, 2.4, 0, 1], [-1.4, -1.8, 1.6, 0.94]] as const) c.tube(`foot${y > 0 ? 'L' : 'R'}`, M.skin, [[F[0] + x - 1.4, F[1] + y, F[2] + z + 4], [F[0] + x, F[1] + y, F[2] + z - 0.5], [F[0] + x + 1.5, F[1] + y * 0.9, F[2] + z - 4.4], [F[0] + x + 1.9, F[1] + y * 0.8, F[2] + z - 7.6]] as V3[], [1.5 * k, 1.75 * k, 1.5 * k, 0.4], { ry: [1.4 * k, 1.5 * k, 1.7 * k, 0.6], n: 8, steps: 10, ref: [1, 0, 0.4] });
  // THE SILK: an open robe from her shoulders, its hem carried by the hands: folds run from every hand up into it, and between two of them it hangs
  const R = q.silk, L: V3[][] = [], S = 20;
  const E = R.map(({ l }) => even(l, S)), mid = (i: number): V3 => lerp3(q.hip, q.waist, i / S);
  E.forEach((l, j) => {
    L.push(l);
    if (j === E.length - 1) return;
    // (between two told lines: three of its own, out and in by turns, shallow at her shoulder, deep toward the hem; none where a hand has it)
    for (const t of [0.36, 0.68]) {
      const held = (R[j].held ? 1 - t : 0) + (R[j + 1].held ? t : 0), deep = (t > 0.5 ? 1 : -1) * (j > 4 ? 2.9 : 2.8) * (1 - 0.5 * held);
      L.push(l.map((p, i) => { const m = lerp3(p, E[j + 1][i], t), k = i / S, o = norm(sub([m[0], m[1], 0], [mid(i)[0], mid(i)[1], 0])); return add(m, add(mul(o, deep * sm(k * 1.5) * (k > 0.85 ? 1 - (k - 0.85) * 2 : 1) + (1 - Math.abs(t - 0.5) * 2) * 0.8), [0, 0, -(1 - Math.abs(t - 0.5) * 2) * 2.2 * sm((k - 0.6) / 0.4)])); }));
    }
  });
  // (its inside is the side that looks at her)
  c.folds('silk', M.inside, L.reverse(), { steps: S, soft: 0.3, back: M.silk, ghost });
}
function head(c: Clay, M: Mats, q: CarriedPose, ghost: boolean): void {
  const f0 = turn([1, 0, 0], U, q.left), hl: V3 = turn([0, 1, 0], U, q.left), hf = turn(f0, hl, -q.up), hu = turn(U, hl, -q.up), FK = 1.12, H = (f: number, l: number, u: number): V3 => at3(q.head, hf, f * FK, hl, l * FK, hu, u * FK);
  c.skin('face', M.skin, ([[-6.9, 1.8, 0.4, 1.2, 1.7], [-6.0, 2.7, -0.8, 2.0, 1.6], [-4, 3.8, -3, 3.1, 1.0], [-1.4, 4.4, -4.2, 4.0, 0.5], [1.6, 4.5, -5, 4.2, 0], [4.6, 3.9, -4.8, 3.8, -0.2], [6.6, 2, -3, 2, -0.6]] as const).map(([u, a, b, s, o]) => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return H(o + co * (co > 0 ? a : -b), si * s, u); })), { closed: true });
  c.tube('nose', M.skin, [H(4.3, 0, 1.4), H(5.7, 0, -1.6)], [0.5, 0.9], { n: 6, steps: 3 });
  c.skin('cap', M.hair, ([[-8.4, 3.4, 2, 2.8, -5.2], [-5, 4.9, 2.8, 3.8, -3.6], [-1.6, 5.4, 3.2, 4.6, -2.4], [1.8, 5.7, 3.8, 5.4, -1.4], [4.8, 5.4, 4.5, 5.8, -0.6], [7, 4.2, 4.6, 5, -0.4], [8.8, 1.5, 1.9, 1.9, -0.8]] as const).map(([u, s, a, b, f]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t); return H(f + co * (co > 0 ? a : b), Math.sin(t) * s, u); })), { closed: true });
  // her hair: one heavy mass that falls behind her near shoulder and is carried back at its end as if in slow water; it parts only there, into points
  const E = q.hair.map((l) => even(l, 26)), L: V3[][] = [];
  E.forEach((l, j) => {
    L.push(l);
    if (j === E.length - 1) return;
    // (between two strands the edge of both: it ends sooner, and lies a little back)
    const m = l.map((p, i) => { const k = i / 26; return add(lerp3(p, E[j + 1][i], 0.5), mul(norm([0.55, 0.62, 0.3]), -1.2 * Math.min(1, k * 2.4))); });
    L.push(m.map((p, i) => (i <= 17 ? p : lerp3(m[17], lerp3(l[26], E[j + 1][26], 0.5), ((i - 17) / 9) * 0.42))));
  });
  c.folds('hair', M.hair, L, { steps: 24, soft: 0.35, ghost });
  // (one lock before her shoulder on either side; none as she strikes: it all flies)
  if (!q.sweep && !ghost) for (const [k, l] of [[1, [[-1.4, 6.2, 0.6], [-0.4, 8.4, -6.4], [2.4, 8, -13.9], [2.6, 10, -21.4], [1.2, 11.4, -27.9]]], [-1, [[-1.4, -5, 0.6], [0.2, -6.8, -6.4], [2.2, -6.2, -13.4], [1.6, -7.2, -19.9]]]] as const) c.tube(`lock${k}`, M.hair, l.map((v) => add(q.head, v as unknown as V3)), [1.4, 1.7, 1.5, 1.0, 0.1], { ry: [1.0, 1.0, 0.9, 0.6, 0.1], n: 7, steps: 16, ref: [0.4, 0.9, 0] });
}
/** THE CROWN: thin bone that has grown like a thorn, out of a ring round her head: each stem and each fork its own line (ahead, to her left, up from the middle of her head), no two alike. */
const CROWN: readonly { r: number; l: readonly V3[] }[] = [
  { r: 1.2, l: [[3.4, 2.2, 8.8], [2, 0.3, 17.9], [-1, 1.0, 28.0], [-3, -2.5, 39.8]] },
  { r: 0.8, l: [[0.4, 0.6, 23.4], [-1, 5.6, 30.5], [-2, 5.8, 37.6]] },
  { r: 0.7, l: [[-1.6, -0.4, 30.2], [-2, -6.2, 31.7], [-3, -8.6, 34.9]] },
  { r: 1.15, l: [[2.6, -2.3, 7.1], [2, -7.1, 13.9], [-1, -16.2, 18.6], [-2, -18.7, 30.2]] },
  { r: 0.7, l: [[0.6, -11.6, 16.5], [0, -9.6, 22.1], [-1, -10.8, 26.8]] },
  { r: 1.15, l: [[-0.6, 3.6, 6.2], [-3, 8.8, 14.9], [-6, 16.3, 23.8], [-8, 19.4, 35.7]] },
  { r: 0.75, l: [[-4.6, 13.0, 19.8], [-7, 19.9, 23.3], [-8, 25.6, 30.6]] },
  { r: 0.7, l: [[-3.6, 10.6, 16.9], [-5, 10.2, 23.1], [-6, 7.2, 27.9]] },
  { r: 0.95, l: [[-4, -7.2, 2.0], [-7, -13.6, 5.6], [-9, -15.6, 9.0]] },
  { r: 0.8, l: [[3.4, 0.5, 8.2], [4, -0.4, 14.1]] },
  { r: 0.8, l: [[2.4, 4.4, 8.8], [2, 6.2, 15.7]] }];
function crown(c: Clay, M: Mats, q: CarriedPose): void {
  const f0 = turn([1, 0, 0], U, q.left), hl: V3 = turn([0, 1, 0], U, q.left), hf = turn(f0, hl, -q.up + 6), hu = turn(U, hl, -q.up + 6), H = (f: number, l: number, u: number): V3 => at3(q.head, hf, f, hl, l, hu, u);
  c.tube('ring', M.twig, Array.from({ length: 15 }, (_, i) => { const g = (-168 + i * 24) * D; return H(-0.6 + Math.cos(g) * 5.4, Math.sin(g) * 6.1, 7.4 - Math.cos(g) * 0.6); }), [0.9], { n: 6, steps: 28 });
  CROWN.forEach(({ r, l }, i) => c.tube(`twig${i}`, M.twig, l.map(([f, y, u]) => H(f, y, u)), l.length > 3 ? [r * 1.15, r * 0.9, r * 0.62, 0.14] : l.length > 2 ? [r, r * 0.75, 0.14] : [r, 0.12], { n: 5, steps: l.length * 5, bump: (t) => (l.length > 3 && Math.abs(t - 0.46) < 0.04 ? 0.3 : 0) }));
}
function arms(c: Clay, M: Mats, q: CarriedPose, ghost: boolean): void {
  const look = { skin: M.skin, nail: M.nail, long: 11.5, wide: 2.2 };
  for (const s of [1, -1] as const) {
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR, n = s > 0 ? 'armL' : 'armR';
    c.tube(n, M.under, [sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.5), ha], [2.5, 2.0, 1.75, 1.7, 1.15], { n: 9, steps: 18 });
  }
  if (q.grip2) { fist(c, 'handL', { ...look, wide: 2.2 }, q.grip, q.gripWay, norm([0.5, 0.7, 0.4]), q.handL, 1.5, { side: 1 }); fist(c, 'handR', { ...look, wide: 2.2 }, q.grip2, q.grip2Way as V3, norm([0.4, 0.2, 0.9]), q.handR, 1.5, { side: -1 }); return; }
  if (!ghost) openHand(c, 'handL', look, q.handL, norm(add(sub(q.handL, q.elbowL), [5, 0, -5])), norm([0.35, 0.5, 0.9]), { curl: [0.08, 0.16, 0.26, 0.4], fan: 26, thumb: 0.9, side: 1 });
  fist(c, 'handR', { ...look, wide: 2.2 }, q.grip, q.gripWay, norm([0.6, -0.3, 0.2]), q.handR, 1.5, { side: 1 });
}
function scythe(c: Clay, M: Mats, q: CarriedPose): void {
  // THE SPINE: one bone after another, each a body with a spike behind it and two short wings; small at the thin end, large where the blade is
  const N = 19, L = even(q.spine, N), back = q.plane;
  for (let i = 0; i < N; i++) {
    const a = L[i], b = L[i + 1], z = norm(sub(b, a)), out = norm(cross(back, z)), k = 0.55 + 0.72 * (i / N), l = len(sub(b, a)), m = lerp3(a, b, 0.5), away = dot(out, sub(m, q.inner)) > 0 ? 1 : -1;
    c.tube(`bone${i}`, M.bone, [at3(a, z, l * 0.1), lerp3(a, b, 0.3), lerp3(a, b, 0.6), at3(b, z, -l * 0.14)], [2.0 * k, 1.5 * k, 1.5 * k, 2.2 * k], { n: 7, steps: 6 });
    c.tube('cord', M.under, [a, b], [1.2 * k, 1.2 * k], { n: 6, steps: 2 });
    c.tube(`bone${i}`, M.bone, [at3(m, out, away * 0.8 * k), at3(m, out, away * 3.2 * k, z, 0.6), at3(m, out, away * 4.8 * k, z, 2.2)], [1.3 * k, 1.0 * k, 0.15], { n: 5, steps: 4 });
  }
  const e = q.spine[q.spine.length - 1], b0 = q.blade[0], w = norm(sub(q.blade[1], b0));
  c.tube('socket', M.bone, [at3(e, w, -4), e, at3(b0, w, 3)], [1.6, 3.4, 2.6], { ry: [1.4, 2.2, 1.6], n: 8, steps: 6, ref: U });
  crescent(c, 'blade', M.blade, q.blade, [2.6, 4.0, 4.6, 4.1, 2.8, 0.1], q.plane, q.inner, { thick: 1.4, edge: 0.32 });
}
void curve;
