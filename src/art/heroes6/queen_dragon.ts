// A, THE DRAGON'S QUEEN: the dragon's skull is her helm and her crown, its lower jaw her collar, its wing her cloak, one of its claws the blade of her scythe.
// Black, bone, and deep wine inside the wing. Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up.
import { Clay, D, add, at3, clamp, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Dot, Light, Stamp, V3 } from './queen_solid';
import { SWEEP_TONES, coldLight, crescent, fingers, fist, gripOf, openHand, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
/** The plane her scythe lies in: the way she faces, a hand's breadth inward (AH); square to it, TO. (The forward rule: its point goes where she looks.) */
const AH: V3 = [Math.cos(15 * D), -Math.sin(15 * D), 0], TO: V3 = [Math.sin(15 * D), Math.cos(15 * D), 0];
/** A place in it: so far ahead of the hand at her hip, so high. */
const ahead = (f: number, z: number): V3 => [-3 + AH[0] * f, 17.8 + AH[1] * f, z];

/** A wing: where it starts, its knuckle over the shoulder, the tips of its fingers from the first to the last, how each finger is bowed. */
export interface Wing { root: V3; knuckle: V3; tips: readonly V3[]; bow: readonly V3[] }
export interface DragonPose {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3;
  /** How her head is turned: up (degrees), to her left. */
  up: number; left: number;
  shoulderL: V3; shoulderR: V3;
  handL: V3; handR: V3; elbowL: V3; elbowR: V3;
  /** The scythe: the place of the near hand on it, the way from its butt to its head, how much of it is above that hand. */
  grip: V3; haft: V3; above: number; long: number;
  /** The blade's middle line in the scythe's plane: along the haft past its head, away from her; and the plane's other way. */
  blade: readonly V3[]; plane: V3; inner: V3;
  /** Each wing: its knuckle over the shoulder, the tips of its fingers from the first to the last, how each is bowed. */
  wingL: Wing;
  wingR: Wing;
  /** Both hands on it (her great swing): where the far one holds it; and the way the blade has come: about which place, how far round (degrees), the sweep it leaves. */
  grip2?: V3; sweep?: { c: V3; deg: number };
  /** Her gown's hem: how it is dragged. */
  hem: { c: V3; ahead: number; behind: number; side: number; swirl: number; /** Streaming behind her: the line it follows, how wide along it, its end torn. */ free?: readonly V3[]; wide?: readonly number[] };
}
export const STAND: DragonPose = {
  hip: [-3, 5, 40.5], waist: [0.6, 0.4, 49.5], chest: [3, -1.4, 57], neck: [2.0, -0.8, 63.8], head: [3.8, -0.8, 74.6], up: 14, left: 9,
  shoulderL: [0.4, 9, 60.8], shoulderR: [1.4, -10, 62.6],
  handR: [30, -18.4, 63.6], elbowR: [14, -17, 55], elbowL: [-7.6, 17.4, 52], handL: [-3.4, 18.2, 45.5],
  grip: [-3, 17.8, 44], haft: norm(add(mul(AH, 0.34), mul(U, -0.94))), above: 45, long: 81,
  blade: [ahead(14, 9), ahead(27, 5.5), ahead(43, 7), ahead(57, 17), ahead(66, 34), ahead(69.5, 54)], plane: TO, inner: ahead(34, 52),
  wingL: { root: [-2, 6, 63], knuckle: [-8, 15, 70], tips: [[-43, 43, 14], [-31, 39, 3], [-14, 32, 1], [1, 19, 1], [-10, 4, 2]], bow: [[3, 10, 9], [1, 9, 6], [0, 7, 3], [-2, 4, 1], [-4, 1, 0]] },
  wingR: { root: [-2, -7, 63], knuckle: [-7, -13, 65], tips: [[-6, -34, 13], [-15, -24.5, 4], [-18, -13, 2], [-16, -4, 2], [-12, 4, 2]], bow: [[-3, -5, 0], [-3, -5, 1], [-4, -2, 1], [-4, 0, 0], [-4, 0, 0]] },
  hem: { c: [0.5, 2, 1.6], ahead: 17, behind: 20, side: 15, swirl: 0 },
};

/** From behind the far wing opens too. */
const BEHIND: Partial<DragonPose> = {
  up: 3, hem: { c: [6, 0, 5], ahead: 12, behind: 7, side: 9, swirl: 0 },
  wingL: { root: [-2, 6, 63], knuckle: [-8, 15, 70], tips: [[-43, 43, 14], [-32, 39, 3], [-17, 30, 1], [-14, 6, 1]], bow: [[3, 10, 9], [1, 9, 6], [-1, 7, 3], [-4, 1, 0]] },
  wingR: { root: [-2, -7, 63], knuckle: [-7, -14, 68], tips: [[2, -43, 17], [-10, -35, 5], [-18, -19, 2], [-15, 4, 1]], bow: [[-3, -9, 7], [-4, -7, 4], [-5, -3, 1], [-4, 0, 0]] },
};
/** Looking back over her left shoulder (her head is then as from the side): how one sees her face from behind. */
const BACK: Partial<DragonPose> = { ...BEHIND, up: 12, left: 144, head: [6.2, -3.2, 75.8] };
/** HER GREAT SWING AT ITS PEAK: she dives forward, both wings torn open behind her, the claw comes down before her in one bow over her head. (Seen from more to her side: tools/queen_who.ts.) */
export const SWING: DragonPose = {
  hip: [0, 0.5, 38], waist: [5.6, 0, 46], chest: [12, -0.6, 52], neck: [18, -1, 57.4], head: [23.6, -1.4, 67.4], up: 15, left: 16,
  shoulderL: [11, 8.6, 55], shoulderR: [18.4, -8.4, 56.4],
  handL: [21.4, 6.4, 44.4], elbowL: [9, 16, 42.4], handR: [36, -4.4, 55.6], elbowR: [28, -13, 50],
  grip: [24.6, 3.4, 46.4], grip2: [38.6, -1.2, 54.6], haft: norm([0.84, -0.27, 0.48]), above: 19, long: 66,
  blade: [[66, -9.6, 71, 0], [76, -11, 66.4], [83, -12, 55], [84, -12, 40], [78.6, -11.4, 26], [69, -10.6, 15.4]].map(([x, y, z]) => [x, y, z] as V3), plane: norm([0.12, 1, 0]), inner: [56, -8, 41],
  sweep: { c: [22, -5, 46], deg: -112 },
  wingR: { root: [6, -7, 58], knuckle: [-7, -16, 77], tips: [[-35, -38, 108], [-56, -37, 90], [-64, -30, 65], [-52, -18, 43], [-20, -5, 24]], bow: [[-3, -6, 9], [-4, -6, 6], [-5, -5, 1], [-5, -3, -2], [-3, 0, 0]] },
  wingL: { root: [6, 6, 57], knuckle: [-5, 16, 67], tips: [[-46, 33, 78], [-61, 31, 56], [-57, 26, 34], [-40, 17, 21], [-15, 5, 22]], bow: [[-2, 7, 8], [-5, 7, 4], [-5, 5, 0], [-4, 3, -1], [-3, 1, 0]] },
  hem: { c: [-24, 1, 7], ahead: 15, behind: 26, side: 13, swirl: 26, free: [[0, 0.5, 38], [6, 0, 30.5], [3.4, 0.2, 22], [-11, 1, 14], [-33, 2, 9], [-60, 3, 8.6]], wide: [7.6, 7.0, 6.0, 6.8, 8.2, 9.4] },
};

const BLACK = ramp('#0a0816', '#110e22', '#19152f', '#251f42', '#352e58', '#4e487a', '#7873a4');
const SCALE = ramp('#0a0816', '#120f24', '#1b1733', '#292348', '#3f3866', '#66618f', '#a8a5c8');
const OUTER = ramp('#0b0916', '#131022', '#1d1832', '#2b2344', '#403458', '#604e76', '#907a9c');
const WINE = ramp('#160611', '#280a1a', '#3e0e24', '#5a142e', '#7c1e38', '#a23244', '#c85a58');
const BONE = ramp('#271c36', '#483752', '#77656f', '#a8978f', '#d2c5b2', '#eee5d2', '#fffdf4');
const HORN = ramp('#151024', '#271d36', '#443548', '#6d5a60', '#9c877f', '#cdbca6', '#f4ecd8');
const SKIN = ramp('#2c2048', '#50406c', '#8474a0', '#b8aac8', '#ddd4e2', '#f4f0f4', '#ffffff');
const SHAFT = ramp('#15101f', '#261c2e', '#3f3040', '#5d4b52', '#84706a', '#b09c8a', '#ddcfb8');

/** Seen from in front: where on her the light ends (the picture's own dots: how far across at which height). */
const RIDGE = [[128, 121], [136, 125], [142, 129], [147, 132], [152, 133], [158, 131], [166, 128.6], [174, 128], [186, 130]] as const;
const ridge = (y: number): number => { let i = 0; while (i < RIDGE.length - 2 && RIDGE[i + 1][0] < y) i++; const [a, b] = [RIDGE[i], RIDGE[i + 1]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); };

export function dragonQueen(q: DragonPose, view = 'front'): { clay: Clay; stamps: Stamp[]; light: Light } {
  if (view === 'rear' || view === 'back') q = { ...q, ...(view === 'rear' ? BEHIND : BACK) };
  const c = new Clay();
  // (what is one part for the dark line: a wing with its fingers; standing, both and her back are one cloak; all of the skull, and her face in it; the scythe from its root to its point)
  c.kin = [[/^wingR/, q.grip2 ? 'far wing' : 'wing'], [/^(wingL|back)/, 'wing'], [/^(trunk|neck|gown)/, 'body'], [/^(face|nose|hair|skull|brow|spike|pit|arch|cheek|tooth|horns|jaw)/, 'head'], [/^armL/, 'armL'], [/^(armR|handR)/, 'armR'], [/^(bone|bind|toe|root|blade)/, 'scythe']];
  c.bare = /^(sweep|chip)/;
  const M = {
    // (her body is two planes, one in the light and one out of it, and one line between them from her collar to the floor; her cold light lies only on the hem)
    gown: c.stuff({ cold: 0.75, reach: 15, ramp: BLACK, gain: 1.02, lift: -0.06, rim: 1, whole: 44, part: view === 'front' ? 0 : 1, paint: (d) => { const t = clamp(Math.floor(d.v * 7), 0, 6); return view !== 'front' ? 0 : (d.x > ridge(d.y) ? 1 : Math.max(4, t)) - t; } }),
    scale: c.stuff({ cold: 0, ramp: SCALE, gain: 1.05, lift: -0.05, rim: 1, whole: 7, paint: (d) => (d.tag === 8 ? (view === 'front' || view === 'side' ? [d.n[2] > 0.05 ? 4 : 1] : 0) : d.tag === 9 ? (view === 'front' ? [d.n[2] > 0.1 ? 4 : 2] : view === 'side' ? [d.n[2] > 0 ? 4 : 2] : 0) : d.tag !== 7 ? 0 : view === 'front' ? [d.x > ridge(d.y) ? 1 : d.p[2] > q.chest[2] + 1.5 ? 2 : 4] : view === 'side' ? Math.min(0, 4 - clamp(Math.floor(d.v * 7), 0, 6)) - (d.p[2] > q.chest[2] + 1 ? 2 : 0) : d.p[2] > q.chest[2] + 2.5 ? -3 : d.p[2] > q.chest[2] - 1 ? -1 : 0) }),
    outer: c.stuff({ cold: 0.66, ramp: OUTER, gain: 1.0, lift: -0.13, rim: 1, whole: 22, part: 0 }),
    // (behind her near arm the wing's inside lies in shadow)
    wine: c.stuff({ cold: 0.5, ramp: WINE, gain: 1.1, lift: -0.02, whole: 12, paint: (d) => ((view === 'front' || view === 'side') && ((d.tag === 4 && d.p[2] > 40) || (d.tag === 3 && d.p[2] > 58)) ? [1] : 0) }),
    bone: c.stuff({ cold: 0, ramp: BONE, gain: 1.25, lift: 0.06, rim: 1, whole: 4 }),
    horn: c.stuff({ cold: 0, ramp: HORN, gain: 1.2, lift: 0.0, rim: 1, whole: 5, paint: (d) => (d.tag === 1 ? (d.u < 0.16 ? -2 : d.u < 0.42 ? -1 : d.u > 0.8 ? 1 : 0) : 0) }),
    skin: c.stuff({ cold: 0, ramp: SKIN, gain: 1.2, lift: 0.1, whole: 1, least: 1, paint: (d) => fingers(d.tag) }),
    // (its tone goes by its place, the light only leans on it: bone stays bone from every side)
    claw: c.stuff({ cold: 0, airy: true, ramp: BONE, gain: 1, whole: 12, paint: (d) => [Math.max(2, (d.tag === 1 ? 3 : d.tag === 2 ? 5 : d.tag === 3 ? 4 : 6) - (d.u < 0.05 ? 2 : 0))] }),
    shaft: c.stuff({ cold: 0, ramp: SHAFT, gain: 1.15, lift: 0, rim: 1, whole: 3, bold: 1.3, airy: true }),
    toe: c.stuff({ ramp: HORN, gain: 1.1, lift: -0.02, whole: 5, part: 0, airy: true, cold: 0, paint: (d) => (dot(d.n, LEFT[view]) > 0.2 ? 4 : 2) - clamp(Math.floor(d.v * 7), 0, 6) }),
    sinew: c.stuff({ ramp: SCALE, gain: 1.0, lift: -0.06, whole: 2, airy: true, cold: 0, paint: (d) => (dot(d.n, LEFT[view]) > 0.2 ? 3 : 1) - clamp(Math.floor(d.v * 7), 0, 6) }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 10, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    chip: c.stuff({ cold: 0, ramp: BONE, gain: 1.2, lift: 0.25, whole: 1, bold: 1.6, part: 0, airy: true }),
    dark: c.stuff({ ramp: ramp('#0d0817', '#140c20', '#1c122c', '#281a3a'), gain: 0.8, whole: 3 }),
    tooth: c.stuff({ cold: 0, ramp: BONE, gain: 1.2, lift: 0.25, whole: 1, bold: 1.5, least: 5, part: 0 }),
    strutFar: c.stuff({ cold: 0, ramp: HORN, gain: 1.05, lift: -0.2, bold: 1.5, whole: 4, part: 0, paint: (d) => bony(d, 3, LEFT[view]) }),
    strut: c.stuff({ cold: 0, ramp: HORN, gain: 1.1, lift: -0.12, bold: 1.5, whole: 4, part: 0, paint: (d) => bony(d, 4, LEFT[view]) }),
  };
  body(c, M, q);
  wing(c, M, q, 'L'); wing(c, M, q, 'R');
  back(c, M, q);
  helm(c, M, q, view in SKULLS, view === 'rear');
  collar(c, M, q, view === 'rear' || view === 'back');
  arms(c, M, q, view === 'front' || view === 'side' || view === 'swing', view === 'rear');
  scythe(c, M, q);
  if (q.sweep) sweep(c, M, q.blade, q.sweep, q.plane);
  return { clay: c, stamps: faces(q, view), light: coldLight(q.grip2 ? 0 : 1) };
}
type Mats = Record<string, number>;
/** The bones of her wings: a lit side (as light as told: the one that looks to the upper left of the picture) and a dark one, and faint where they leave the shoulder. */
const LEFT: Record<string, V3> = { front: norm([0.7, -0.7, 0.9]), side: norm([1, -0.4, 0.9]), swing: norm([0.9, -0.5, 0.9]), rear: norm([-0.7, 0.7, 0.9]), back: norm([-0.7, 0.7, 0.9]) };
const bony = (d: Dot, light: number, left: V3): number => Math.max(0, (dot(d.n, left) > 0.1 ? light : light - 2) - (d.u < 0.12 ? 2 : d.u < 0.24 ? 1 : 0)) - clamp(Math.floor(d.v * 7), 0, 6);

/** THE DRAGON'S SKULL, dot by dot too, for each side it is seen from: a heavy brow over a slanting pit, a horn on its nose, the hook at its end, its teeth above her eyes. (The solid one under it only throws its shadow.) */
const SKULL = { W: '#fffdf4', A: '#f1e8d6', B: '#d2c5b2', C: '#a8978f', D: '#77656f', E: '#483752', F: '#2a1e3c', K: '#0d0817', H: '#17122c', I: '#221b40', J: '#3a3160' };
const SKULLS: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: 22, y: 22, rows: [
    '.......................B..............W....',
    '........AAWW......AAAAABBBBB........WW.....',
    '.........AAWWW...AAAAAABBBBBBCCC.WWWWW.....',
    '.........AAAAWW.AAAAAABBBBWWWWWWWWWWWA.....',
    '.......A..AAAAAAAAAAABBBWWWWWWAAAAAAA......',
    '.......AC.K.AAAAAAAABWWWWWWAAAAABBBB.......',
    '.......AC..KK.AAAAACWWWWAAABBBBBBBB........',
    '.......ACC.KKKKAAACWWWAAABBBBKKKKKKD.......',
    '.......AACCKKKKKKWAWWAABBBBKKKKKKKDDEE.....',
    '.......AACCCWKKKWAWWAABBBKKKKKKKKKEEEE.....',
    '.......AACWWWWWWWAWAABBFKKKKKKKKKDEEEE.....',
    '.......AWWWWWWWWAAACBBFKKKKKKKKKKDEEEE.....',
    '....WWWWWWWWWWAAAACCCCKKKKKKKKKAAABBEE.....',
    '...WWWWWWWWWAAAACCCCCKKKKKKKKCAABBBCCCCCCC.',
    '..WWWWWWKWAAAAACCCCCCAAAAAAAAABBBBCCCCCC...',
    '..WWWWWKKAAAACCCCCCCBBBBBAAAABBBBDECC......',
    '..BWWWAKAAAACCCCCCCCCBBBBBBBBDDDDEEEE......',
    '.BBBAAAAAACCCCCCCCDDDDDDDDDDDDADDEEE.......',
    '.BBBBAAACCCCDDDDDDDDDDDDEEAEEAADEEEE.......',
    '..BBB..CCDDDDDDD...AA...AA...AADEEEE.......',
    '..WWBB..WWBB..AA...AA...AA....ADEEE........',
    '..WWBB..WWBB..AA....A....A.....DEEE........',
    '..WWBB...WBB...A.........A.....DEEE........',
    '...WB....WB....A...............DEE.........',
    '...WB.....B....................DDE.........',
    '...WB.....W....................DDE.........',
    '....B..........................DD..........',
    '....B..........................DD..........'] },
  side: { x: 27, y: 25, rows: [
    '...................................A..............',
    '.................................AAB..............',
    '..............................AAABB...............',
    '...............AC...........AAAABBB...............',
    '..............AAC........AAAAABBBB..........W.....',
    '.............AACC......AAAABBBBBBBBBBBB...WW......',
    '............AAAC......AAABBBBBBBBBBBBBBBWWWA......',
    '............AAAC.....AABBBBBBBBWWWWWWWWWWWA.......',
    '......WWWWWAAACC....ABBBBBBBWWWWWWWWAAAAAAA.......',
    '.....WWWWWAAAACCWWW..AWWWWWWWWWWAAAAAAAA..........',
    '....WWWKKWWWWWWWWWWWWWWWWWWWWAAAAAABBBBB..........',
    '....WWKKWWWWWWWWWWWWWWWWWWAAAABBBBBBBBE...........',
    '...WAAAAAAAAAAAAAAAAAWWWWAAABBBBKKKKKKEE..........',
    '..AAAAAAAAAAAAAAAAAAWWWWAABBBKKKKKKKKKEE..........',
    '..AAAAAAAABBBBBBBBBBWWAAABBKKKKKKKKKKEEE..........',
    '..AAABBBBBBBBBBBBBBBBAABBBKKKKKKKKKKCCCCCCCCC.....',
    '..AAABCCCCCCCCBBBBBBBBBBBKKKKKKKKKKAACCCCCC.......',
    '...ABBBCCDDCCCCCCBBBBBBBKKKKKKKKKAAABBCC..........',
    '...WABBDDWWDCCCCCCCCCCCAAAAKKKAAAABBBEEE..........',
    '...WWBB..WWDDDCCCCCCCCCBAAAAAAAABBBBEEEE..........',
    '...WWBB...W.WDDDDCCCCCCBBBBBBBBBBBEEEEE...........',
    '....WB......WBDDDDDDDDDDDDBBBBBDDDEEEE............',
    '....WB......WB..WWBBDDAAEAAEDDDDDDEEEE............',
    '.....B.......W..WWBB...A..A.DDDDDEEEE.............',
    '.....B..........WWBB.........DDDDEEEE.............',
    '.................WBB.........DDDDEEE..............',
    '.................WB..........DDDDEE...............',
    '..................W..........DDDEEE...............',
    '.............................DDDEE................',
    '.............................DDEE.................',
    '.............................DDE..................',
    '.............................DE...................',
    '.............................DE...................',
    '............................DE....................',
    '............................D.....................'] },
  get back() { return this.side; },
  swing: { x: 24, y: 23, rows: [
    '.............A..................................',
    '.............AWW................................',
    '.............AAWW.........A.....................',
    '...........A.AAAWW...AAAAAAABB..................',
    '...........AC.AAAAWAAAAAAAABBBBBB...............',
    '..........AAC..AAAAWAAAAAABBBBBBBCC......WW.....',
    '..........AACCKKAAAAAAAABBBBWWWWWWWWWWWWWW......',
    '..........AACCKKKAAAAACCWWWWWWWWWWWWWWWWWA......',
    '..........AACCKKKKAAACCWWWWWAAAAAAAAAAAAA.......',
    '..........AACCWKKKKWWAWWWAAAABBBBBBBBBBB........',
    '..........AAWWWWWKKWAWWAAABBBBBBBBBBBBB.........',
    '......WWWWWWWWWWWWWAAWAABBBBKKKKKKKKKKD.........',
    '.....WWWWWWWWWWWWWAAAAABBBKKKKKKKKKKKDD.........',
    '....WWWWWWWWWWWAAAAACCCBBKKKKKKKKKKKEEEE........',
    '...BWWWWWKKWAAAAAACCCCCCKKKKKKKKKKKKEEEE........',
    '...BBWWWKKAAAAAACCCCCCCCKKKKKKKKKKABEEEE........',
    '...BBBAAAAAAAACCCCCCCCBAAAAKKKKAAAAABBEE........',
    '...BBBAAAAACCCCCCCCCCCBBBBAAAAAAABBBBCCC........',
    '...WBB.CCCCCCCCCCCCCCCCCBBBBBABBBBBBCCCCCCC.....',
    '...WWBB..CCDDDDDDDDDDDDDDDDDBBBBBDDECCCC........',
    '...WWBB..WWBB.AAA.KKAAKKAAKKAADDDDEECE..........',
    '...WWB...WWBB..AA........AAKKAADDEEEE...........',
    '...WWB...WWB...AA........AA...AADEEEE...........',
    '...WWB....WB...A..........A....ADEEEE...........',
    '...WB.....WB...................DDEEE............',
    '....B.....W....................DDEE.............',
    '...............................DDEE.............',
    '...............................DDE..............',
    '...............................DEE..............',
    '...............................DE...............',
    '..............................DDE...............'] },
  rear: { x: 41, y: 47, rows: [
    '....A...........................................................',
    '....W...........................................................',
    '....W...........................................................',
    '...A............................................................',
    '...A............................................................',
    '..BW.............A..............................................',
    '..BW.............W..............................................',
    '..AW............B...............................................',
    '.BA.............A...............................................',
    '.BW.............W...............................................',
    '.AW............BW...............................................',
    '.AW............A................................................',
    'BAW............A................................................',
    'BAW...........BW................................................',
    'BBW...........AW................................................',
    'BBW..........BAW................................................',
    'EBW..........BA.................................................',
    'EBWW.........AW.................................................',
    'EBAW.........AW.................................................',
    'EEAW........BAW.................................................',
    'FEBWW.......BBW.................................................',
    'FEBAW.......BBW.................................................',
    '.EBAWW.....FEAW................A..................A.............',
    '.FEBWW.....FEBW.................BAAA..............ACC...........',
    '.FEBAAA....FEBW.................BBAAAAA...........AACC..........',
    '..EEBAAA...FEBW..................BBAAAAAAAA........ACCC.........',
    '..FEEBABBC.FEBWW.................BBBBAAAAAAAA......AACC..WWWW...',
    '...FEBBBCCC.EBAW..................BBBBBBAAAAAA.....AACCCWWWWWW..',
    '....EEBDCCCCEBAW.................BWAAAABBBBAAAA....AAACWWAAAAA..',
    '.....EEFDCCCEEBWW......WW......WWWAAABBBBBBBBBBBBWWAAAAAAAAAAAA.',
    '......EFFDDCFEBAADDDDDDDWWW..WWWAAAWWWWBBBBBWWWWWWAAAAAAAAAAAABB',
    '.......FFFDDFEBAAADDDDDDAWWWWWWWWWWWWWWWWWWWBWAAAAAAAAAAAAAAABCC',
    '........FFFFDEEBAADDDDDDDAWWAAAAAAAAAWWWWWWWWAAAAAAAAAABCCCCCBCC',
    '..........FFFFEBABCEEEEEEWAAAAAAAAAAAAAAAAWWWWAAAAABBBBCCCCCBBCC',
    '...........FFFEEBCCCEEEEEWWABBBEBBBBBBAAAAAAWWWABBBBBCCCCCCCBBC.',
    '..............FEDDCCCCFFWWAAADDEKKKKKKBBBBAAAWWBBBCCCCCCDDCCBCC.',
    '...............FFDCCCCDDDDDDDDDDKKKKKKKKKBBBAAABCCCCCCCDDDDCBAC.',
    '...............FFFDDCCDDDDDDDDDEEKKKKKKKKKKBBACCCCCCCCDDBB..AAC.',
    '................FFFDDCDDDDDDDEEEFKKKKKKKKKKKBCCCCCCCDDDDB...AAC.',
    '.................FFFEDEEEEEEEEFFFFKKKKKKKKKKCCCCCCCDDDC.B...AC..',
    '..................FFFFFEEEEEFFFFFABKKKKKKBBBCCCCCDDDAAC.....AC..',
    '....................FFFFFFFFFFFAAAAAAABBBBBCCDDDDDDC.A.......C..',
    '......................FFFFFFFBBCCCBAAACCCCCCCDDDDAC..A..........',
    '.......................ECCBBBBBCCCCCCCCCCCADBBD.AAC..C..........',
    '........................EEEEBBCCCCCDDECEAAHHB...AAC.............',
    '...........................HJJCCCCCDDEEEHAHKB...AC..............',
    '..........................HHJJJCCCCDDEEEHKKKKK..AC..............',
    '..........................HHJJIICCCDDEEEHKKKKK..A...............',
    '.........................HHJJJIICCCDDEEEHKKKKK..A...............',
    '.........................HHJJJIIICCCDEEEHKKKKK..A...............',
    '........................HHIJJIIIICCCDEEHHKKKKK..................',
    '........................HHJJJIIIIICCDEEHHKKKKK..................',
    '........................HHJJJIIIIIHCDDEHHKKKKK..................',
    '.......................HJHJJJIIIIIHCCDEHHKKKKK..................',
    '.......................HJJJJJIIIIIHHCDEHHKKKKK..................',
    '.......................HJHJJJIIIIIHHHDEHHKKKKK..................',
    '......................HJHHJJJIIIIHHHHHEHHKKKKK..................',
    '......................HJHIJJJIIIIHHHHHDHHKKKKH..................',
    '......................HJHIJJJIIIIHHHHHHHHKKKKH..................',
    '......................JHHIJJJIIIIHHHHHHHHKKKKH..................',
    '.....................HJHHIIJJIIIIHHHHHHHHKKKK...................',
    '.....................HJHHIIJJIIIIHHHHHHHHKKKH...................',
    '.....................HHHHIIJJIIIIHHHHHHHHKKKH...................',
    '.....................JHHHIIHJHIIIHHHHHHHHKKK....................',
    '.....................JHHHIIHJJIIIHHHHHHHHKKK....................',
    '....................HHHHH.IHHJIIIHHHHHHHHKKH....................',
    '....................HHH...IHHJHIIHHHHHHHHKK.....................',
    '....................HH....IHHHHIIHHHHHH.HKK.....................',
    '..........................IHHHHIIHHHHHH.HKK.....................',
    '..........................IHHHHHIHHHHHH.HKH.....................',
    '..........................HHHHH.IIHHHHH..K......................',
    '..........................HHHH..IIHHHHH..H......................',
    '...........................HHH...IHHHH...H......................',
    '...........................HH....IHHHH...H......................',
    '...........................H.....IHHHH..........................',
    '...........................H.....IHHHH..........................',
    '..................................HHH...........................',
    '..................................HHH...........................',
    '..................................IHH...........................',
    '...................................HH...........................',
    '...................................H............................',
    '...................................H............................',
    '...................................H............................',
    '...................................H............................'] },
};
/** HER GOWN IN THE GREAT SWING, dot by dot (tools/queen_draw/dragon.py `leap`): a leap, one knee forward under the cloth, the other leg long behind her. */
const GOWN = { a: '#0a0816', b: '#110e22', c: '#19152f', d: '#251f42', e: '#352e58', f: '#4e487a', g: '#7873a4', n: '#23354e', w: '#f4f0f4', t: '#b8aac8' };
const LEAP: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 5, y: -28, rows: [
    '..................ffec......................................................................................',
    '.................fffffeccccceeeeeeff........................................................................',
    '................fffffeecccceeeeeefffffddbbbbbb..............................................................',
    '..............ffffffeeccccceeeeeefffffffddddddbbbbb.........................................................',
    '.............ffffffeeecccceeeeeefffffffffdddddddddddbbbb....................................................',
    '...........ffffffeeeeecccceeeeeefffffffffffddddddddddddddddbbbb.............................................',
    '..........ffffffeeeeeeccceeeeeeeeeefffffffffddddddddddddddddddddddbbbbbb....................................',
    '.........fffffeeeeeeecccceeeeeeeeeeeeffffffffdddddddddddddddddddddddddddddbbbbbbbbbbbb......................',
    '........fffffeeeeeeecccceeeeeeeeeeeeeefffffffffdddddddddddddddddddddddddddddddddddddddddddbbbbbbb...........',
    '.......fffffeeeeeeccccccceeeeeeeeeeeeeeeffffffffddddddddddddddddddddddddddddddddddddddddddddddddddbbbb......',
    '.....fffffeeeeeeeccccccccccceeeeeeeeeeeeeeffffffffbbbbdddddddddddddddddddddddddddddddddddddddddddddddddddbb.',
    '....fffffeeeeeecccccccccccccccceeeeeeeeeeeeffffffffbbbbbbbbbbddddddddddddddddddddddddddddddddddddddddddddddd',
    '...fffffeeeeecccccccccccccccccccceeeeeeeeeeeefffffffbbbbbbbbbbbbbbbbbbbbbddddddddddddbbbbbbbbbbbbbbbb.......',
    '..fffffeeeeeccccccccccccccccccccccceeeeeeeeeeeffffffffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb............',
    '.fffffeeeeccccccccccccccccccccccccccceeeeeeeeeeefffffffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb...................',
    '.ffffeeeecccccccccccccccccccccccccccccceeeeeeeeeeeffffffbbbbbbbbbbbbbbbbbbbbbbbbbb..........................',
    'ffffeeeeccccccccccccccccccccccccccccccccceeeeeeeeeefffffffffbbbbbbbbbbbbbbbbbbbbbb..........................',
    'fffeeeecccccccccccccccccccccccccccccccccccceeeeeeeeeefffffffffffffbbbbbbbbbbbbbbbbbbbbbb....................',
    'eeeeeeccccccccccccccccccbbbccnnnccccccccccccceeeeeeeeeffffffffffffffffffffbbbbbbbbbbbbbbbbbb................',
    '.eeecccccccccccccccbbbbbbbbbnnnnnnccccccccccccceeeeeeeeeffffffeeefffffffffffffffffffffffbbbbbbb.............',
    '..cccccccccccbbbbbbbbbbbbbbbbcnnnnnnnccccccccccceeeeeeeeeffffffeeeeeeeeeeefffffffffffffffffffffbbb..........',
    '..eedddbbbbbbbbbbbbbbbbbbbbbbccccnnnnnnccccccccccceeeeeeeeeffffffeeeeeeeeeeeeeeeeeeeeeeeffffffffffffb.......',
    '..eeddddbbbbbbbbbbbbbbbbbbbbbbccccbnnnnnnncccccccccceeeeeeeeffffffeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee......',
    '...eddddbbbbbbbbbbbbbbbbbbbbbbcccccbbbnnnnnncccccccccceeeeeeeeffffffeeeeeeeeeeeeeeeeeeeeeeeeeeeb............',
    '...eedddbbbbbbbbbbbbbbbbbbbbbbcccccbbbbbnnnnnncccccccccceeeeeeeffffffbeeeeeeeeeeeeeeeeebbbbb................',
    '....eddddbbbbbbbbbbbbbbbbbbbbbbcccccbbbbbbbnnnnnnccccccccceeeeeeeffffffbbbbbbbbbbbbbbbb.....................',
    '....eedddbbbbbbbbbbbbbbbbbbbbbbccccccbbbbbbccnnnnnnccccccccceeeeeeefffffbbbb................................',
    '....eedddbbbbbbbbbbbbbbbbbbbbbbbcccccbbbbbbbcccnnnnnnncccccccceeeeeeeffff...................................',
    '.....eddddbbbbbbbbbbbbbbbbbbbbbbccccccbbbbbbbcccccnnnnnncccccccceeeeeeeffff.................................',
    '.....eedddbbbbbbbbbbbbbbbbbbbbbbcccccccbbbbbbccccccbnnnnnnnccccccceeeeeeeff.................................',
    '......edddbbbbbbbbbbbbbbbbbbbbbbbccccccbbbbbbbccccccbbbnnnnnnnccccccceeeeewww...............................',
    '......eedddbbbbb.bbbbbbbbbbbbbbbbcccccccbbbbbbcccccccbbbbnnnnnnnnncccccceewwwww.............................',
    '......eedddbbbb...bbbbbbbbbb.bbbbcccccccbbbbbbbcccccccbbbbbbnnnnnnnnnnccccwwwwww............................',
    '.........ddbbb.....bbbbbbb....bbbbcccccccbbbbbbccccccccbbbbbbbbbnnnnnnccctwwwwwwww..........................',
    '........wwwttt......bbbb.......bbbccccccb..bbbbccccccccbbbbbbbbbbb....cccttttwwwwww.........................',
    '........wwwttt.......b.........bbbccccb.....bbbbccccccb....bbbbbb.........ttttwwwwwww.......................',
    '.......wwwttt...................bbbccb.......bbbccccb.........bb............ttttwwwwww......................',
    '......wwwttt.....................bbb..........bbbccb...........................tttwwwww.....................',
    '......wwttt....................................bbb...............................ttwwwww....................',
    '.....wwttt......................................b..................................ttwwww...................',
    '....wwtt.............................................................................ttttw..................',
    '...wwt.................................................................................t....................',
    '..w.........................................................................................................'] },
};
/** HER FACE, dot by dot, for each side it is seen from: half under the helm's shade, the eyes two thin cold lights. */
const FACE = { w: '#fdf8f4', a: '#eadfe6', b: '#c3b1cd', c: '#8c7aa9', d: '#54457c', k: '#2c1e46', K: '#150d28', h: '#110e22', E: '#e2ffff', F: '#4ad4e8', m: '#8d7596' };
const HAND = { w: '#fdf8f4', a: '#e6dae3', b: '#b9a6c5', c: '#7d6b9a', n: '#1c1232' };
/** Her fist round the shaft where it stands beside her hip. */
const grip = (q: DragonPose): Stamp => gripOf(q.grip, 'up', HAND, { kin: 'armL' });
/** The hand that commands: the first finger out the way she looks, the others let fall by turns (from in front and from the side); and the back of it, as one sees it from behind her. */
const point = (q: DragonPose, up = 0): Stamp => ({ on: q.handR, x: 17, y: 4 + up, ink: HAND, kin: 'armR', rows: [
  '----------wwa-----',
  '-------wwwwwwaa---',
  'nnwwwwwwwwwwwwaaa-',
  '--aaaaaawwwwwwwaab',
  '-----nwwaawwwwwaab',
  '----nwaab-wwwwaabb',
  '----n--nwaawwaabbc',
  '------nwab-waab-c.',
  '------n--nwab---..',
  '--------nwab---...',
  '--------n------...'] });
const pointAway = (q: DragonPose): Stamp => ({ on: q.handR, x: 3, y: 14, ink: HAND, kin: 'armR', rows: [
  '---------------nn',
  '--------------ww-',
  '------------wwa--',
  '-----------wwa---',
  '-----wa--wwwa----',
  '----wwawwwwab----',
  '----wwwwwwwabn---',
  '---wwwwwwwabbn---',
  '---wwwwwwaabn----',
  '--wwwwwwaabbn----',
  '--wwwwwaabb------',
  '..wwwaaabb-------',
  '..waaabb---------',
  '..aabb-----------'] });
function faces(q: DragonPose, view: string): Stamp[] {
  return [...(LEAP[view] ? [{ on: q.head, ink: GOWN, kin: 'body', under: /^(wingL|armL|armR|hand|bone|bind)/, ...LEAP[view] }] : []), ...faceAndHands(q, view), ...(SKULLS[view] ? [{ on: q.head, ink: SKULL, kin: 'head', ...SKULLS[view] }] : [])];
}
function faceAndHands(q: DragonPose, view: string): Stamp[] {
  if (view === 'front') return [{ on: q.head, x: 6, y: 4, over: /^(face|nose)$/, ink: FACE, kin: 'head', rows: [
    'KKKKKKKKKKKK',
    'KKKKKKKKKKKK',
    'kKKKKKKKKKKK',
    'dkkkkkKKKKkK',
    'KKKckKKKKdkk',
    'FEKakEEFKdkk',
    'KKawdKKKcddk',
    'wwwwaabbcddk',
    'wwwwbaabbcdk',
    'wwbkaabbccdk',
    'wammmbbbcddk',
    'waawbbbccddk',
    'wwwabbccddkk',
    'waabccddkkkk'] },
    // (deep between her gown and the wing it stays dark)
    { on: q.hip, x: -1, y: -29, over: /^gown$/, kin: 'body', ink: { k: '#0a0816' }, rows: ['.kk...', 'kkkkk.', 'kkkkkk', '.kkkkk'] }, { on: q.hip, x: -15, y: -38, kin: 'wing', ink: { v: '#23354e' }, rows: ['v'] },
    // (the hand round the shaft: its back toward the wrist, four fingers over the shaft and under it)
    grip(q),
    point(q)];
  if (view === 'rear') return [pointAway(q)];
  if (view === 'swing') return [{ on: q.head, x: 6, y: 4, under: /^(armR|tooth|jaw)/, ink: FACE, kin: 'head', rows: [
    '..KKKKhhhh',
    '.dKKKKKhhh',
    '.dkkkkKKhh',
    '.kEEFkkdhh',
    '.wkkkkbcdh',
    'wwwwabbcdh',
    'wwwaabbcdh',
    '.bwaabbcdh',
    'wwwaabbcdh',
    '.mmkbbccdh',
    '.wwabbcdh.',
    '.wwabccdh.',
    '..wabcdd..'] }, gripOf(q.grip, 'lying', HAND, { kin: 'armL' }), gripOf(q.grip2 ?? q.grip, 'lying', HAND, { dy: 1, kin: 'armR' })];
  if (view === 'side' || view === 'back') return [{ on: q.head, x: 8, y: 3, over: /^(face|nose|hair)$/, ink: FACE, kin: 'head', rows: [
    '..KKKKKhh',
    '.dKKKKKhh',
    '.ckKKKKKh',
    'wwwEEFKkh',
    'wwwkkkbdh',
    '.wwwabbch',
    '.kwaabbcd',
    '.wwaabccd',
    '.mmabbcdh',
    '.waabccdh',
    '..abccdh.',
    '...cdd...'] }, ...(view === 'side' ? [grip(q), point(q, 2)] : [pointAway(q)])];
  return [];
}

function body(c: Clay, M: Mats, q: DragonPose): void {
  // her trunk: a narrow waist, ribs, breast, shoulders sloping into a long neck
  const y: V3 = norm(sub(q.shoulderL, q.shoulderR)), rows: [V3, number, number, number][] = [
    // place, ahead, behind, aside
    [q.hip, 7.0, 7.6, 8.4], [lerp3(q.hip, q.waist, 0.45), 6.2, 6.6, 7.8], [q.waist, 4.4, 4.6, 5.4], [lerp3(q.waist, q.chest, 0.5), 4.9, 4.8, 6.2], [q.chest, 6.4, 5, 7.3], [lerp3(q.chest, q.neck, 0.5), 5.2, 4.8, 8.2], [add(q.neck, [0, 0, -1.6]), 3.2, 3.6, 6.4], [add(q.neck, [0, 0, 0.6]), 2.2, 2.4, 2.7]];
  const x = norm(cross(y, U));
  c.skin('trunk', M.scale, rows.map(([p, a, b, s]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return at3(p, x, co * (co > 0 ? a : b), y, si * s); })), { closed: true, tag: 7 });
  // the breast: two forms under one bodice
  for (const s of [1, -1]) c.lump('trunk', M.scale, at3(q.chest, x, 3.4, y, s * 3.1, U, -0.4), x, 3.7, y, 3.4, U, 3.6, { n: 12, up: 6, tag: 7 });
  c.tube('neck', M.scale, [add(q.neck, [-0.4, 0, -1]), lerp3(q.neck, q.head, 0.35), lerp3(q.neck, q.head, 0.62)], [2.6, 2.2, 2.4], { n: 10, steps: 6, ref: [1, 0, 0] });
  if (q.grip2) return;
  // THE GOWN: gathered at her hip on the near side, its folds run from there round and down; its hem drawn out ahead of her and behind
  const N = 16, lines: V3[][] = [];
  for (let j = 0; j <= N; j++) {
    const a0 = (j / N) * 360, ridge = j % 2 === 0, k = ridge ? 1 : -1, wob = (rnd(j % N, 3) - 0.5) * 12;
    const long = q.hem.free ? (ridge ? [1.1, 0.84, 1.0, 0.74, 1.08, 0.88, 0.96, 0.78][(j % N) / 2] : 0.5 + 0.12 * rnd(j % N, 21)) : 1;
    const P = (t: number): V3 => {
      if (q.hem.free) {
        // (streaming: rings square to the line it follows, its folds turning as they go, its end torn to points)
        const L = q.hem.free, x = Math.min(1.12, t * long), F = curve(L, 8), n = F.length - 1, i = Math.min(n - 1, Math.floor(x * n)), c = add(F[i], mul(sub(F[i + 1], F[i]), x * n - i)), T = norm(sub(F[Math.min(n, i + 2)], F[Math.max(0, i - 1)])), X = norm([-T[2], 0, T[0]]), Y = norm(cross(T, X));
        const a = (a0 + wob * t + q.hem.swirl * sm(t)) * D, r = read(q.hem.wide as number[], Math.min(1, x)) * (1 + k * read([0, 0.05, 0.16, 0.34, 0.42], t)) * (t > 0.8 ? 1 - (t - 0.8) * 1.8 : 1), wave = Math.sin(t * 6 + j * 0.9) * 2.4 * t * t;
        return at3(c, X, Math.cos(a) * r + wave, Y, -Math.sin(a) * r * 0.9);
      }
      const a = (a0 + wob * t + 46 * sm((t - 0.15) / 0.85) + q.hem.swirl * t) * D, co = Math.cos(a), si = Math.sin(a);
      const c0 = read([q.hip[0], q.hip[0] + 1.6, 1.4, q.hem.c[0]], t), c1 = read([q.hip[1], q.hip[1] - 1.8, 0, q.hem.c[1]], t), z = mixn(q.hip[2] + 1.5, q.hem.c[2], t);
      const f = read([7, 6.2, 5.6, 8.6, q.hem.ahead], t), b = read([7.6, 7, 6.8, 10.6, q.hem.behind], t), s = read([8.4, 7.4, 6.2, 8.8, q.hem.side], t), deep = read([0, 0.05, 0.13, 0.17, 0.13], t);
      return [c0 + co * (co > 0 ? f : b) * (1 + k * deep), c1 + si * s * (1 + k * deep), z + (ridge ? 0 : 0.4) * t];
    };
    lines.push(Array.from({ length: 9 }, (_, i) => P(i / 8)));
  }
  c.folds('gown', M.gown, lines, { steps: 20, soft: 0.25, back: M.dark });
}

function wing(c: Clay, M: Mats, q: DragonPose, side: 'L' | 'R'): void {
  const w = side === 'L' ? q.wingL : q.wingR, K = w.knuckle, n = `wing${side}`, last = w.tips.length - 1, F = side === 'L' ? 1 : -1;
  // the arm of the wing: from behind her shoulder up to the knuckle, a claw on it
  c.tube(`${n}arm`, M.outer, [w.root, add(lerp3(w.root, K, 0.55), [0, 0, 0.8]), K], [2.4, 2.0, 1.9], { n: 8, steps: 6 });
  c.tube(`${n}claw`, M.horn, curve([add(K, [0, 0, 0.6]), add(K, [0.6, F * 0.8, 4]), add(K, [4.2, F * 0.4, 7])], 4), [1.6, 1.2, 0.08], { n: 6, steps: 8 });
  // (its fingers start at the knuckle; the last line of the skin is her own back)
  const fingers = w.tips.map((t, i) => { const from = i === last ? w.root : i === last - 1 ? lerp3(w.root, K, 0.5) : K; return curve([from, add(lerp3(from, t, 0.38), w.bow[i]), add(lerp3(from, t, 0.74), mul(w.bow[i], 0.62)), t], 5); });
  fingers.forEach((f, i) => {
    if (i >= last - (last > 3 ? 1 : 0)) return;
    const g = fingers[i + 1], nn = norm(cross(sub(f[f.length - 1], f[0]), sub(g[g.length - 1], f[0])));
    // (they stand out on both faces of the skin)
    for (const o of [1, -1]) c.tube(`${n}f${i}`, side === 'R' ? M.strutFar : M.strut, f.map((p, k) => add(p, mul(nn, o * 1.3 * Math.sin(Math.min(1, (k / (f.length - 1)) * 1.6) * Math.PI * 0.5)))), [0.9, 1.35, 1.05, 0.3], { n: 6, steps: 18, bump: (t) => (Math.abs(t - 0.38) < 0.04 ? 0.35 : 0) });
  });
  // the skin between them, in folds that open from the knuckle; its hem drawn up between the tips
  for (let i = 0; i < last; i++) {
    // (broad planes: a panel is folded once, a wide one twice)
    const S = Math.max(2, Math.round(len(sub(w.tips[i], w.tips[i + 1])) / 11)), lines: V3[][] = [], a = even(fingers[i], 14), b = even(fingers[i + 1], 14), nn = norm(cross(sub(a[14], a[0]), sub(b[14], a[0]))), at = (l: V3[], x: number): V3 => { const k = Math.min(13, Math.floor(x)); return lerp3(l[k], l[k + 1], x - k); };
    for (let v0 = 0; v0 <= S; v0++) {
      const v = v0 / S, hem = 1 - 0.18 * 4 * v * (1 - v);
      lines.push(Array.from({ length: 13 }, (_, k) => { const t = (k / 12) * hem, p = lerp3(at(a, t * 14), at(b, t * 14), v); return add(p, mul(nn, F * (3.4 * 4 * v * (1 - v) + (S > 2 && v0 % 2 ? -1.1 : 0)) * Math.min(1, t * 1.4))); }));
    }
    // (its inside is the side that looks ahead)
    c.folds(`${n}s${i}`, M.wine, side === 'L' ? lines.reverse() : lines, { steps: 14, soft: 0.25, back: M.outer, tag: side === 'L' ? i + 1 : 0 });
  }
}

/** The skin between the two wings, down her back. */
function back(c: Clay, M: Mats, q: DragonPose): void {
  const end = (w: Wing): V3[] => { const i = w.tips.length - 1, t = w.tips[i]; return even(curve([w.root, add(lerp3(w.root, t, 0.38), w.bow[i]), add(lerp3(w.root, t, 0.74), mul(w.bow[i], 0.62)), t], 5), 12); };
  const a = end(q.wingL), b = end(q.wingR), L: V3[][] = [];
  for (let v = 0; v <= 2; v++) L.push(a.map((p, i) => add(lerp3(p, b[i], v / 2), [-3 * Math.sin((v / 2) * Math.PI) * Math.min(1, (12 - i) / 4), 0, i ? 0 : 1.6 * Math.sin((v / 2) * Math.PI)])));
  c.folds('back', M.wine, L.reverse(), { steps: 12, soft: 0.3, back: M.outer });
}

function helm(c: Clay, M: Mats, q: DragonPose, ghost: boolean, hornsToo: boolean): void {
  const f0 = turn([1, 0, 0], U, q.left), l0: V3 = turn([0, 1, 0], U, q.left), F = (deg: number): [V3, V3, V3] => [turn(f0, l0, -deg), l0, turn(U, l0, -deg)];
  const [hf, hl, hu] = F(q.up), FK = 1.06, H = (f: number, l: number, u: number): V3 => at3(q.head, hf, f * FK, hl, l * FK, hu, u * FK);
  // her own head: a long skull, cheekbones, a narrow jaw
  c.skin('face', M.skin, ([[-6.9, 2.0, 0.4, 1.3, 1.6], [-6.0, 2.9, -0.8, 2.2, 1.5], [-4, 3.8, -3, 3.3, 1.0], [-1.4, 4.4, -4.2, 4.1, 0.5], [1.6, 4.5, -5, 4.3, 0], [4.6, 3.9, -4.8, 3.9, -0.2], [6.6, 2, -3, 2, -0.6]] as const).map(([u, a, b, s, o]) => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return H(o + co * (co > 0 ? a : -b), si * s, u); })), { closed: true });
  c.tube('nose', M.skin, [H(4.3, 0, 1.4), H(5.7, 0, -1.6)], [0.5, 0.95], { n: 6, steps: 3 });
  // (her hair, black, close under the helm and down behind her neck)
  c.skin('hair', M.gown, ([[-9.5, 2.6, 2.6, -4.6], [-6.4, 4.3, 3.6, -3.4], [-3, 5.1, 4.6, -2.2], [0.6, 5.4, 5.2, -1.4], [4, 5.2, 5.2, -1], [6.8, 3.4, 3.6, -0.8]] as const).map(([u, side, deep, f]) => Array.from({ length: 14 }, (_, j) => { const t = (j / 14) * Math.PI * 2; return H(f + Math.cos(t) * deep, Math.sin(t) * side, u); })), { closed: true });
  // THE DRAGON'S SKULL over it, tipped back: long and low, a snout as long as her face is high
  const [sf, sl, su] = F(q.up + 8), HK = 1.0, O = add(q.head, add(mul(hu, 4.6), mul(hf, -1))), S = (f: number, l: number, u: number): V3 => at3(O, sf, f * HK, sl, l * HK, su, u * HK);
  // rows from its snout back: ahead, half its width, its top, its lower edge
  const rows = [[24, 1.4, 4.2, 2.6], [23, 2.6, 5.4, 1.8], [20, 3.1, 6.0, 1.9], [16, 2.9, 6.1, 2.3], [12, 3.3, 7.0, 2.2], [8, 4.7, 8.6, 1.8], [4.4, 6.0, 10.4, 1.4], [0.6, 6.4, 11.4, 1.0], [-3.6, 6.2, 11, 0.4], [-7.4, 5.0, 8.8, 0.2], [-9.6, 2.8, 6, 1.4]] as const;
  c.skin('skull', M.bone, rows.map(([f, w, t, b]) => [[-1, 0], [-1.02, 0.4], [-0.8, 0.76], [-0.3, 1], [0.3, 1], [0.8, 0.76], [1.02, 0.4], [1, 0], [0.55, 0.06], [-0.55, 0.06]].map(([l, u]) => S(f, l * w, b + u * (t - b)))), { closed: true, hard: true, ghost });
  for (const s of [1, -1]) {
    const out = (f: number, u: number): V3 => norm(sub(S(f, s, u), S(0, 0, 0)));
    // the brow over its eye, a ridge that runs on into the horn; a spike on it
    c.tube('brow', M.bone, [S(9.6, s * 3.2, 8.4), S(5.4, s * 5.6, 10.8), S(1, s * 6.8, 12.2), S(-3.4, s * 5.8, 12)], [0.8, 1.5, 1.8, 1.3], { n: 6, steps: 9, ghost });
    c.tube('spike', M.horn, [S(2.6, s * 6.2, 11.6), S(1, s * 7.4, 14), S(-2, s * 8, 16.4)], [1.3, 0.8, 0.06], { n: 6, steps: 5, ghost });
    // the pit of its eye, the hole behind it, its nostril
    c.lump('pit', M.dark, S(4.2, s * 5.7, 7.6), norm(add(sub(S(1, 0, 0), S(0, 0, 0)), mul(su, -0.35))), 3.3, norm(add(su, mul(sf, 0.35))), 2.3, out(0.35, 0.1), 1.1, { n: 9, up: 5, ghost });
    c.lump('pit', M.dark, S(-2.4, s * 6.1, 5.4), sf, 1.9, su, 1.7, out(0, 0), 0.8, { n: 8, up: 4, ghost });
    c.lump('pit', M.dark, S(21.2, s * 2.7, 4.7), sf, 1.4, su, 0.9, out(0.2, 0.4), 0.7, { n: 7, up: 4, ghost });
    c.tube('arch', M.bone, [S(9.4, s * 4.7, 4.4), S(5.4, s * 6.5, 4.0), S(0.6, s * 7.0, 4.2), S(-4.4, s * 6.4, 6)], [0.8, 1.15, 1.15, 0.8], { n: 6, steps: 9, ghost });
    // the cheek: a bone that comes down beside her face to a point
    c.skin('cheek', M.bone, [[[2.6, 5.7, 2.4], [-1, 6.4, 3], [-5.4, 6, 2.6]], [[0.4, 5.9, -1.4], [-2, 6.3, -1.4], [-5.4, 5.9, -1.2]], [[-0.4, 5.7, -5.4], [-2.2, 6.0, -5.6], [-4.2, 5.5, -5]], [[0.8, 5.2, -10.2], [-0.2, 5.3, -10.6], [-1.2, 5.3, -9.8]]].map((r) => r.map(([f, l, u]) => S(f, s * l, u))), { back: M.dark, ghost });
    // its teeth, along the edge above her eyes: few and long
    for (const [f, w, l, r] of [[22.8, 1.9, 6, 1.4], [18.4, 2.9, 3.6, 1.15], [14.2, 3.0, 5, 1.3], [9.8, 4.0, 3.8, 1.2], [5.4, 5.6, 5, 1.3], [1.4, 6.3, 3.4, 1.1]]) c.tube(`tooth${Math.round(f)}`, M.tooth, [S(f, s * w, 3), S(f - 0.3, s * w * 1.06, 3 - l * 0.55), S(f - 1, s * w, 2.6 - l)], [r, r * 0.82, 0.1], { n: 5, steps: 5, ghost });
    // THE HORNS: swept back and up in long curves, ringed; two shorter ones under each
    const horn = (pts: readonly (readonly [number, number, number])[], r: readonly number[], rings: number): void => { c.tube('horns', M.horn, pts.map(([f, l, u]) => S(f, s * l, u)), r, { n: 7, steps: 26, tag: 1, ghost: hornsToo, bump: (t) => (t < 0.72 ? 0.1 * (((t * rings) % 1) - 0.5) : 0) }); };
    horn([[-3, 4.8, 10.4], [-9.6, 7, 12.6], [-18, 9.2, 18], [-23.5, 10.4, 27], [-23.5, 10.2, 38], [-20, 9, 47]], [3.0, 3.0, 2.5, 1.9, 1.2, 0.36], 11);
    horn([[-5.4, 5.6, 6.6], [-11.4, 8, 7.8], [-17.5, 10, 11.8], [-20.5, 10.8, 17]], [2.0, 1.7, 1.0, 0.08], 6);
    horn([[-4.4, 5.9, 2.2], [-9, 7.8, 1.6], [-13.8, 9.2, 4]], [1.5, 1.1, 0.08], 5);
  }
  c.tube('horns', M.horn, [S(18.6, 0, 5.8), S(18.4, 0, 8.6), S(16.4, 0, 11.4)], [1.5, 1.0, 0.06], { n: 6, steps: 5, ghost });
  c.tube('horns', M.horn, [S(14, 0, 6.4), S(13.6, 0, 8.4), S(12.2, 0, 10)], [1.1, 0.7, 0.06], { n: 6, steps: 5, ghost });
}

function collar(c: Clay, M: Mats, q: DragonPose, bare: boolean): void {
  // THE LOWER JAW: two branches from behind her neck to where they meet over her breast, its teeth up
  const N = q.neck, J = (x: number, y: number, z: number): V3 => add(N, [x, y, z]);
  for (const s of [1, -1]) {
    const line = [J(10.4, 0, -4.2), J(8.2, s * 3.4, -3.4), J(4, s * 7.2, -1.8), J(-1.5, s * 9.6, 0.4), J(-5.5, s * 9.4, 3.6), J(-7, s * 8.2, 7)];
    c.tube(`jaw${s}`, M.bone, line, [1.3, 1.7, 1.8, 1.9, 1.7, 0.3], { ry: [1.0, 1.0, 1.0, 1.1, 0.9, 0.2], n: 7, steps: 16, ref: U });
    if (bare) continue;
    const L = even(line, 30);
    for (const [i, l, r] of [[2, 4.6, 1.1], [8, 3.6, 1.0], [14, 4.8, 1.1], [20, 3.8, 1.0], [25, 3.2, 0.9]]) { const p = L[i], out = norm([p[0] - N[0], p[1] - N[1], 0]); c.tube(`jawtooth${i}`, M.tooth, [add(p, [0, 0, 0.8]), add(p, add(mul(out, 0.9), [0, 0, 1 + l * 0.6])), add(p, add(mul(out, 0.5), [0, 0, 1.4 + l]))], [r, r * 0.8, 0.08], { n: 5, steps: 4 }); }
  }
}

function arms(c: Clay, M: Mats, q: DragonPose, laid: boolean, behind: boolean): void {
  for (const s of [1, -1] as const) {
    if (behind && s > 0) continue; // (from behind it is under the wing)
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR, n = s > 0 ? 'armL' : 'armR';
    c.tube(n, M.scale, [sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.5), ha], [2.9, 2.3, 1.9, 1.9, 1.35], { n: 9, steps: 18, tag: s > 0 ? 9 : 8 });
    // a plate of bone along her forearm, to a spur behind the elbow
    const out = norm(sub(sub(el, lerp3(sh, ha, 0.5)), mul(U, 0)));
    c.tube(`${n}plate`, M.horn, [add(el, mul(out, 5)), add(lerp3(el, ha, 0.12), mul(out, 1.9)), add(lerp3(el, ha, 0.5), mul(out, 1.3)), add(lerp3(el, ha, 0.86), mul(out, 0.9))], [0.1, 1.5, 1.4, 0.7], { ry: [0.1, 0.8, 0.8, 0.5], n: 6, steps: 10 });
  }
  const look = { skin: M.skin, nail: M.dark, long: 11.5, wide: 2.35 };
  const wayR = norm(add(sub(q.handR, q.elbowR), [2, -1, -1]));
  if (q.grip2) { if (!laid) fist(c, 'handL', { ...look, wide: 2.3 }, q.grip, q.haft, norm([0.1, 0.9, 0.4]), q.handL, 1.25, { side: 1 }); if (!laid) fist(c, 'handR', { ...look, wide: 2.3 }, q.grip2, q.haft, norm([-0.2, 0.55, 0.8]), q.handR, 1.25, { side: -1 }); return; }
  openHand(c, 'handR', look, q.handR, wayR, norm([0.1, 0.35, 1]), { curl: [0.12, 0.2, 0.3, 0.42], fan: 22, thumb: 0.9, side: -1 });
  if (!laid) fist(c, 'handL', { ...look, wide: 2.3 }, q.grip, mul(q.haft, -1), norm([0.5, 0.8, 0.2]), q.handL, 1.25, { side: -1 });
}

function scythe(c: Clay, M: Mats, q: DragonPose): void {
  const top = at3(q.grip, q.haft, -q.above), head = at3(top, q.haft, q.long), W = q.haft;
  // THE SHAFT: three long bones end to end, bent a little as bones are, their knuckles bound with dark sinew
  const way0 = norm(cross(q.plane, W)), bow = (t: number): V3 => at3(lerp3(top, head, t), way0, 2.6 * Math.sin((t - 0.55) * Math.PI * 2.1) * (t < 0.55 ? 1 : 0.7)), joints = [0, 0.33, 0.7, 1];
  for (let k = 0; k < 3; k++) {
    const a = joints[k], b = joints[k + 1], g = b - a, L = Array.from({ length: 9 }, (_, i) => bow(mixn(a + g * 0.02, b - g * 0.02, i / 8)));
    c.tube(`bone${k}`, M.shaft, L, [2.3, 1.75, 1.3, 1.2, 1.2, 1.25, 1.35, 1.8, 2.2], { n: 8, steps: 20, bump: (t, deg) => (t < 0.1 || t > 0.9 ? 0.16 * Math.cos(deg * D * 2) : 0) });
    if (k) for (const o of [-0.022, 0, 0.022]) c.tube(`bind${k}`, M.sinew, [bow(a + o - 0.009), bow(a + o + 0.009)], [2.35, 2.35], { n: 8, steps: 2 });
  }
  // the knuckle the claw grows from: the last bone's end, broad, and out of it the claw's own root, bound twice
  const r0 = q.blade[0], way = norm(sub(q.blade[1], q.blade[0])), side = norm(cross(q.plane, way));
  c.tube('toe', M.toe, [at3(head, W, -9), at3(head, W, -4), at3(head, W, 0.6), at3(head, W, 3.4)], [1.7, 2.5, 3.6, 1.8], { ry: [1.7, 2.2, 2.7, 1.4], n: 9, steps: 10, ref: norm(cross(q.plane, W)) });
  c.tube('root', M.toe, [at3(head, W, -0.6), lerp3(head, r0, 0.5), at3(r0, way, 1), at3(r0, way, 6)], [2.6, 3.4, 4.1, 3.0], { ry: [2.0, 2.2, 2.2, 1.4], n: 9, steps: 10, ref: side });
  for (const o of [0.4, 3.2]) c.tube('bind9', M.sinew, [at3(r0, way, o), at3(r0, way, o + 1.3)], [4.5 - o * 0.12, 4.5 - o * 0.12], { ry: [2.6, 2.6], n: 9, steps: 2, ref: side });
  crescent(c, 'blade', M.claw, q.blade, [3.6, 5.2, 5.9, 5.0, 3.2, 0.1], q.plane, q.inner, { thick: 1.6, edge: 0.3 });
  // (its heel: the short claw behind, the other way, so that shaft and blade meet at a corner)
  const heel = mul(way, -1);
  crescent(c, 'bladeheel', M.claw, [at3(head, heel, 1), at3(head, heel, 6, U, 0.6), at3(head, heel, 10.6, U, 3.4), at3(head, heel, 13, U, 8)], [2.4, 2.3, 1.5, 0.1], q.plane, at3(head, U, 12), { thick: 1.2, edge: 0.2, steps: 14 });
}
/** THE WAY THE BLADE HAS COME (queen_kit.ts `sweepOf`), and splinters of bone that fly along it. */
function sweep(c: Clay, M: Mats, blade: readonly V3[], o: { c: V3; deg: number }, n: V3): void {
  sweepOf(c, M.sweep, blade, o.c, n, o.deg, -2.4, [[0.06, 0.2, 0.5, 0.6], [0.2, 0.36, 0.86, 0.6], [0.36, 0.5, 0.66, 0.6], [0.5, 0.68, 1.0, 0.6], [0.68, 0.82, 0.74, 0.6], [0.82, 0.98, 0.9, 0.6]]);
  const B = even(blade, 24);
  for (let i = 0; i < 9; i++) {
    const p = add(add(o.c, turn(sub(B[Math.round(4 + 19 * rnd(i, 2))], o.c), n, o.deg * (0.12 + 0.7 * rnd(i, 5)))), mul(n, -2.2)), out = norm(sub(p, o.c)), v = norm(cross(n, out)), q0 = add(p, mul(out, (rnd(i, 7) - 0.3) * 9)), s = 1.2 + 1.5 * rnd(i, 9);
    c.flat(`chip${i}`, M.chip, [at3(q0, v, s * 2.9), at3(q0, out, s * 0.55), at3(q0, v, -s * 1.6), at3(q0, out, -s * 0.4)]);
  }
}
void clamp; void dot; void len;
