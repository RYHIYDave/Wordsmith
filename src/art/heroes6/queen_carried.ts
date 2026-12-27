// C, THE ONE THEY CARRY: ash white and ivory silk over black, a corset of ribs, a crown grown of thin branching bone, long white hair. Her hem never touches the ground: pale hands of
// the dead reach up out of the floor and carry it as she goes. Her scythe is a spine, its blade polished bone.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up; she hangs some eight above the floor.
import { Clay, D, add, at3, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Stamp, V3 } from './queen_solid';
import { SWEEP_TONES, crescent, fingers, fist, openHand, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
const inPlane = (P: number, z: number, off = -1.5): V3 => add(add(mul(PL, P), [off, off, 0]), [0, 0, z]);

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
    { l: [[-0.6, 6.4, 71.4], [-1.4, 11, 63], [-2.6, 12, 55], [-1.6, 15, 45], [0.6, 20, 33], [-0.6, 26, 24.6], [-3, 29.6, 22.6]], held: true },
    { l: [[-1.2, 7.4, 71], [-2.6, 11.4, 62.6], [-3.6, 12, 54.6], [-3.6, 15.6, 44], [-4, 21, 29.6], [-8, 27, 15], [-11.6, 30.6, 11]] },
    { l: [[-1.8, 7.4, 70.8], [-3.6, 11, 62.2], [-4.6, 11.4, 54.4], [-6.2, 15, 43.6], [-10, 21, 29.6], [-16.6, 27, 16.6], [-21.6, 31, 13.6]] },
    { l: [[-2.4, 6.8, 70.8], [-4.8, 9.8, 62], [-5.6, 10, 54.4], [-9.2, 13.8, 44], [-16, 20, 33], [-25.6, 26.6, 26.6], [-33, 31, 27.5]], held: true },
    { l: [[-3.2, 4.6, 71.4], [-6, 6, 62], [-6.4, 5.6, 54], [-11, 8, 41], [-18, 12, 25], [-26, 17, 13], [-30, 20, 11]] },
    { l: [[-3.8, 1.6, 72], [-6.8, 2, 62], [-7, 1.6, 53], [-11.4, 1.8, 39], [-17, 2, 22], [-23, 2, 9], [-26, 2, 7]] },
    { l: [[-3.8, -2, 72], [-6.6, -2.4, 62], [-6.8, -2.6, 53], [-10.4, -4, 40], [-15, -6, 27], [-20, -9, 20], [-23, -11, 21]], held: true },
    { l: [[-2.8, -5.4, 71.6], [-5, -6.6, 62], [-5, -6.8, 53], [-6.6, -10, 39], [-8.6, -13.6, 23], [-10, -17, 11], [-11, -19, 9]] },
    { l: [[-0.8, -8.2, 71], [-2, -9.6, 62], [-2, -9.4, 54], [-1.6, -13, 41], [0, -17.6, 26], [2, -21.6, 15], [3, -23.4, 14]] },
    { l: [[1.6, -7.4, 71.6], [2.4, -9.4, 63], [1.8, -8.8, 55], [3.4, -12, 44], [7, -17, 33], [12, -22, 27], [15.4, -25, 26]], held: true }],
  dead: [
    { foot: [7, -8, 0], bend: [12, -16.5, 9], hand: [15.4, -23.6, 19.6], way: [0.05, -0.12, 1], back: [0.8, 0.5, 0.1], curl: 0.5, side: -1 },
    { foot: [13, 0, 0], bend: [17.5, -1, 8.5], hand: [18.5, 0.6, 18], way: [-0.2, 0.16, 1], back: [0.7, 0.7, 0.1], curl: 0.12, side: -1 },
    { foot: [11, 8, 0], bend: [13.5, 10.6, 7], hand: [13, 11.6, 14.6], way: [-0.16, -0.12, 1], back: [0.7, 0.7, 0.1], curl: 0.2, side: 1 },
    { foot: [3, 14, 0], bend: [4, 21.6, 8], hand: [-1, 27.6, 16.4], way: [-0.2, 0, 1], back: [0.5, 1, 0.1], curl: 0.5, side: 1 },
    { foot: [-11, 15, 0], bend: [-21.6, 25, 10.5], hand: [-31.6, 31, 21], way: [-0.15, 0, 1], back: [0.4, 1, 0.1], curl: 0.5, side: -1 },
    { foot: [-9, -1, 0], bend: [-16, -6, 8], hand: [-22, -10.6, 14.6], way: [-0.1, 0, 1], back: [-0.8, 0.4, 0.1], curl: 0.5, side: 1 }],
  hair: [
    [[0.4, 1.4, 92], [-5.4, 5.6, 91], [-10, 11.4, 84], [-14, 17, 75], [-19, 23, 67.5], [-26, 29, 64], [-34, 35, 67]],
    [[0, 3, 90], [-5, 8, 87.6], [-8.6, 13.4, 80], [-12, 18, 70.6], [-16, 23, 63], [-22, 28, 59], [-29, 33, 60]],
    [[-0.4, 4.4, 88], [-4.2, 9.6, 84], [-7, 14.4, 76], [-9.6, 18.4, 66.6], [-13, 22.4, 58.6], [-18, 26.6, 54.6], [-24, 30.6, 55]],
    [[-0.8, 5.2, 86], [-3.2, 10.4, 80.6], [-5, 14.4, 72], [-7, 17.6, 62.4], [-9.6, 20.8, 54.6], [-13.6, 24, 50.6], [-18.6, 27, 50.6]],
    [[-0.8, 5.6, 84], [-2, 10.4, 77.6], [-3, 13.8, 68.6], [-4.4, 16.4, 59], [-6.4, 18.8, 51], [-9.4, 21, 47], [-13.4, 23, 46.6]],
    [[-0.4, 5.6, 82], [-0.8, 9.6, 75], [-1.2, 12.6, 66], [-2, 14.6, 56.6], [-3.4, 16.4, 48.6], [-5.8, 18, 44], [-9, 19.4, 43]]],
};

/** As the picture has it from in front: right of her place on the floor, above it, and how much nearer the eye than she is (all in dots). */
const seen = (right: number, up: number, near = 0): V3 => { const d = near / 0.8165, w = right / 0.8165; return [(d - w) / 2, (d + w) / 2, up + near * 0.5]; };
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

const SILK = ramp('#2a2342', '#4b4266', '#7a7092', '#aca2b4', '#d6cdd0', '#f1ebe2', '#fffef8');
const UNDER = ramp('#090812', '#0f0d1c', '#161428', '#201c37', '#2e294b', '#443e69', '#6c6694');
const BONE = ramp('#2a2236', '#4c4052', '#7c6f74', '#ab9f94', '#d2c8b6', '#ece5d3', '#fffef6');
const HAIR = ramp('#242647', '#40456f', '#646c9a', '#8f99c0', '#bcc6e0', '#e2e8f4', '#ffffff');
const SKIN = ramp('#2c2850', '#514c7c', '#827fac', '#b4b4d0', '#dadbe8', '#f3f4f8', '#ffffff');
const ASH = ramp('#1f1c3a', '#38345c', '#5a5682', '#8280a8', '#abaac8', '#d0d0e2', '#f0f1f6');
const DEAD = ramp('#161a2e', '#29334e', '#44566e', '#677d8e', '#90a4a8', '#bac8c2', '#e0e6da');

type Mats = Record<string, number>;
export function carriedQueen(q: CarriedPose, view = 'front'): { clay: Clay; stamps: Stamp[] } {
  const HOLE = { at: 0 }, c = new Clay(), M: Mats = {
    silk: c.stuff({ ramp: SILK, gain: 1.05, lift: 0.24, whole: 12, sky: 1.15 }),
    under: c.stuff({ ramp: UNDER, gain: 1.0, lift: -0.06, rim: 1, whole: 8 }),
    inside: c.stuff({ ramp: ASH, gain: 1.1, lift: 0.27, whole: 12 }),
    bone: c.stuff({ ramp: BONE, gain: 1.2, lift: 0.08, rim: 1, whole: 2, bold: 1.5 }),
    rib: c.stuff({ ramp: BONE, gain: 1.1, lift: 0.1, whole: 1, bold: 1.35 }),
    twig: c.stuff({ ramp: BONE, gain: 1.15, lift: 0.1, whole: 1, bold: 2.4 }),
    blade: c.stuff({ ramp: BONE, gain: 1.25, lift: 0.1, rim: 1, whole: 5 }),
    hair: c.stuff({ ramp: HAIR, gain: 1.1, lift: 0.04, whole: 12 }),
    skin: c.stuff({ ramp: SKIN, gain: 1.15, lift: 0.08, whole: 1, least: 1, paint: (d) => fingers(d.tag) }),
    dead: c.stuff({ ramp: DEAD, gain: 1.15, lift: 0.02, rim: 1, whole: 2, bold: 1.4, paint: (d) => (d.p[2] < 1.2 ? [0, HOLE.at] : d.p[2] < 3 ? [0] : d.p[2] < 5.5 ? -2 : d.p[2] < 8 ? -1 : fingers(d.tag)) }),
    hole: c.stuff({ ramp: ramp('#191634'), whole: 1, part: 0, airy: true }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 3, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    nail: c.stuff({ ramp: ramp('#15162a', '#22253c', '#343a54', '#4c566e'), whole: 1 }),
  };
  HOLE.at = M.hole;
  body(c, M, q); ribs(c, M, q); gown(c, M, q); head(c, M, q); crown(c, M, q); arms(c, M, q); scythe(c, M, q);
  shadow(c, M, q);
  if (q.sweep) sweepOf(c, M.sweep, q.blade, q.sweep.c, q.plane, q.sweep.deg, -2, [[0.02, 0.18, 0.9, 0.2], [0.16, 0.34, 0.62, 0.3], [0.32, 0.48, 1, 0.12], [0.46, 0.64, 0.7, 0.3], [0.62, 0.8, 0.86, 0.2]]);
  q.dead.forEach((d, i) => {
    c.tube(`dead${i}`, M.dead, [d.foot, d.bend, lerp3(d.bend, d.hand, 0.6), d.hand], [2.1, 2.3, 1.7, 1.15], { n: 8, steps: 14 });
    openHand(c, `deadhand${i}`, { skin: M.dead, long: 11.5, wide: 2.2 }, d.hand, d.way, d.back, { curl: [d.curl, d.curl * 0.8, d.curl * 0.9, d.curl * 1.1], fan: 24, thumb: 0.9, side: d.side });
  });
  return { clay: c, stamps: faces(q, view) };
}
/** HER FACE, dot by dot: long and still, its upper half under the crown's shade; the eyes two thin cold lights under heavy lids. */
const FACE = { w: '#fbfbfd', a: '#e0e2ee', b: '#b6b9d2', c: '#8286ac', d: '#535684', k: '#2c2d52', K: '#161730', E: '#e2ffff', F: '#4ad4e8', m: '#8d86ac' };
function faces(q: CarriedPose, view: string): Stamp[] {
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
function gown(c: Clay, M: Mats, q: CarriedPose): void {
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
      const held = (R[j].held ? 1 - t : 0) + (R[j + 1].held ? t : 0), deep = (t > 0.5 ? 1 : -1) * 1.9 * (1 - 0.5 * held);
      L.push(l.map((p, i) => { const m = lerp3(p, E[j + 1][i], t), k = i / S, o = norm(sub([m[0], m[1], 0], [mid(i)[0], mid(i)[1], 0])); return add(m, add(mul(o, deep * sm(k * 1.5) * (k > 0.85 ? 1 - (k - 0.85) * 2 : 1) + (1 - Math.abs(t - 0.5) * 2) * 0.8), [0, 0, -(1 - Math.abs(t - 0.5) * 2) * 2.2 * sm((k - 0.6) / 0.4)])); }));
    }
  });
  // (its inside is the side that looks at her)
  c.folds('silk', M.inside, L.reverse(), { steps: S, soft: 0.3, back: M.silk });
}
function head(c: Clay, M: Mats, q: CarriedPose): void {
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
  c.folds('hair', M.hair, L, { steps: 24, soft: 0.35 });
  // (one lock before her shoulder on either side; none as she strikes: it all flies)
  if (!q.sweep) for (const [k, l] of [[1, [[-1.4, 6.2, 0.6], [-0.4, 8.4, -6.4], [2.4, 8, -13.9], [2.6, 10, -21.4], [1.2, 11.4, -27.9]]], [-1, [[-1.4, -5, 0.6], [0.2, -6.8, -6.4], [2.2, -6.2, -13.4], [1.6, -7.2, -19.9]]]] as const) c.tube(`lock${k}`, M.hair, l.map((v) => add(q.head, v as unknown as V3)), [1.4, 1.7, 1.5, 1.0, 0.1], { ry: [1.0, 1.0, 0.9, 0.6, 0.1], n: 7, steps: 16, ref: [0.4, 0.9, 0] });
}
/** THE CROWN: twigs of bone grown out of a ring round her head, each forking, no two alike. */
function crown(c: Clay, M: Mats, q: CarriedPose): void {
  const f0 = turn([1, 0, 0], U, q.left), hl: V3 = turn([0, 1, 0], U, q.left), hf = turn(f0, hl, -q.up + 6), hu = turn(U, hl, -q.up + 6), O = q.head, H = (f: number, l: number, u: number): V3 => at3(O, hf, f, hl, l, hu, u);
  const ringAt = (deg: number): V3 => H(-0.6 + Math.cos(deg * D) * 5.4, Math.sin(deg * D) * 6.1, 7.4 - Math.cos(deg * D) * 0.6);
  c.tube('ring', M.twig, Array.from({ length: 13 }, (_, i) => ringAt(-150 + i * 25)), [0.9], { n: 6, steps: 26 });
  const twig = (from: V3, dir: V3, l: number, r: number, seed: number, depth: number): void => {
    const pts: V3[] = [from]; let d = norm(dir), p = from;
    for (let i = 0; i < 4; i++) {
      d = norm(add(d, add(mul(hu, 0.16), [(rnd(seed, i) - 0.5) * 0.5, (rnd(seed, i + 9) - 0.5) * 0.5, (rnd(seed, i + 17) - 0.5) * 0.2])));
      p = at3(p, d, l / 4); pts.push(p);
      if (depth > 0 && (i === 1 || (i === 0 && depth > 1) || (i === 2 && l > 20))) { const o = norm(sub(p, at3(O, hu, 4))), sideways = norm(cross(d, o)), k = rnd(seed, i + 31) > 0.5 ? 1 : -1; twig(p, norm(add(mul(d, 0.72), add(mul(sideways, 0.62 * k), mul(o, 0.28)))), l * (0.46 - 0.05 * i), r * 0.72, seed * 3 + i + 1, depth - 1); }
    }
    c.tube('twig', M.twig, pts, [r, r * 0.85, r * 0.65, 0.12], { n: 5, steps: 10 });
  };
  ([[54, 25, 0.62, 1], [20, 34, 0.24, 1], [-16, 27, 0.2, 1], [-52, 33, 0.5, 1], [-96, 23, 0.85, 1], [92, 30, 0.8, 1], [134, 22, 0.85, 0]] as const).forEach(([deg, l, lean, fork], i) => { const o: V3 = add(mul(hf, Math.cos(deg * D)), mul(hl, Math.sin(deg * D))); twig(ringAt(deg), norm(add(hu, add(mul(o, lean), mul(hf, -0.34)))), l, 1.0, i + 5, fork); });
}
function arms(c: Clay, M: Mats, q: CarriedPose): void {
  const look = { skin: M.skin, nail: M.nail, long: 11.5, wide: 2.2 };
  for (const s of [1, -1] as const) {
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR, n = s > 0 ? 'armL' : 'armR';
    c.tube(n, M.under, [sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.5), ha], [2.5, 2.0, 1.75, 1.7, 1.15], { n: 9, steps: 18 });
  }
  if (q.grip2) { fist(c, 'handL', { ...look, wide: 2.2 }, q.grip, q.gripWay, norm([0.5, 0.7, 0.4]), q.handL, 1.5, { side: 1 }); fist(c, 'handR', { ...look, wide: 2.2 }, q.grip2, q.grip2Way as V3, norm([0.4, 0.2, 0.9]), q.handR, 1.5, { side: -1 }); return; }
  openHand(c, 'handL', look, q.handL, norm(add(sub(q.handL, q.elbowL), [5, 0, -5])), norm([0.35, 0.5, 0.9]), { curl: [0.08, 0.16, 0.26, 0.4], fan: 26, thumb: 0.9, side: 1 });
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
