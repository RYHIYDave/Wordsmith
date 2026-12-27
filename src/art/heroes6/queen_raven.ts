// B, THE RAVEN QUEEN: a mantle, a high collar and a long train of black feathers with a cold blue green gleam; behind her head a crest of long thin bones, tall and
// no two alike; a slim, very tall scythe held low at her hip, its blade a raven's wing in steel that rises behind her like a moon.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up.
import { Clay, D, add, at3, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Dot, Light, Stamp, V3 } from './queen_solid';
import { viewOf } from '../skin';
import { SWEEP_TONES, coldLight, fingers, gripOf, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
/** The plane her scythe stands in: the way she faces, a hand's breadth inward (AH); square to it, TO. (The forward rule: its point goes where she looks.) */
const AH: V3 = [Math.cos(12 * D), -Math.sin(12 * D), 0], TO: V3 = [Math.sin(12 * D), Math.cos(12 * D), 0];
/** A place in it: so far ahead of the shaft's foot, so high. */
const ahead = (f: number, z: number): V3 => [22 + AH[0] * f, -15 + AH[1] * f, z];

export interface RavenPose {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3; up: number; left: number;
  shoulderL: V3; shoulderR: V3; handL: V3; handR: V3; elbowL: V3; elbowR: V3;
  grip: V3; haft: V3; ahead: number; behind: number;
  blade: readonly V3[]; plane: V3; inner: V3;
  hem: { c: V3; ahead: number; behind: number; side: number; /** Wide from the hip on (1), or close to the knee (0). */ full?: number };
  /** Her train: which way its feathers lie (degrees round from straight behind her, to her left more), how long, how high they start. */
  train: readonly (readonly [number, number, number])[];
  /** Her great swing: both hands on it; train and folded wings thrown out by the turn (each feather its own line); the sweep the blade leaves: about which place, how far round. */
  /** How high her collar stands (1). */
  ruff?: number;
  /** Her near arm under the cloak, as a wing folded: not seen. */
  folded?: boolean;
  grip2?: V3; thrown?: { train: readonly (readonly V3[])[]; wings: readonly (readonly V3[])[] }; sweep?: { c: V3; deg: number }; swirl?: number;
}
export const STAND: RavenPose = {
  hip: [-1.6, 3.2, 41], waist: [0.4, 0.6, 50], chest: [2.2, -0.8, 57.5], neck: [1.2, -0.6, 64.4], head: [2.8, -0.8, 75.4], up: 13, left: 15,
  shoulderL: [0, 8.6, 61.4], shoulderR: [0.6, -9, 62.6],
  handR: [23.2, -15.2, 62], elbowR: [11, -14.4, 53.6], elbowL: [-3, 15, 50], handL: [6, 13, 46],
  grip: ahead(2.6, 63), haft: norm(sub(ahead(5, 125), ahead(0, 3))), ahead: 60, behind: 62,
  blade: [ahead(5, 121), ahead(16, 128), ahead(29.5, 128), ahead(42, 120), ahead(51.6, 105.6), ahead(57, 86)], plane: TO, inner: ahead(18, 84), folded: true,
  hem: { c: [2.5, 0, 1.6], ahead: 13, behind: 11, side: 10.5 },
  train: [[88, 40, 12], [70, 47, 15], [54, 52, 17], [38, 55, 19], [22, 54, 20], [6, 38, 13], [-10, 35, 12], [-26, 31, 11]],
};

/** Looking back over her left shoulder, her collar down there: how one sees her face from behind. */
const BACK: Partial<RavenPose> = { left: 150, up: 10, head: [4.6, -2.6, 76], ruff: 0.42 };
/** THE RING THE BLADE RUNS IN: tipped toward the eye, low before her, high behind: a place on it by its angle and how far out. */
const RING_C: V3 = [-1, 0, 47], RING_N: V3 = norm([0.36, 0.36, 0.86]);
const onRing = (deg: number, r: number): V3 => { const x = Math.cos(deg * D) * r, y = Math.sin(deg * D) * r; return [RING_C[0] + x, RING_C[1] + y, RING_C[2] - (RING_N[0] * x + RING_N[1] * y) / RING_N[2]]; };
const thrownBy = (o: V3, n: number, a0: number, a1: number, r0: number, r1: number, z0: number, z1: number, seed: number): V3[][] => Array.from({ length: n }, (_, i) => {
  const k = i / (n - 1), a = mixn(a0, a1, k), r = mixn(r0, r1, k) * (0.92 + 0.16 * rnd(i, seed)), z = mixn(z0, z1, k), at = (deg: number, q: number, up: number): V3 => [Math.cos(deg * D) * q, Math.sin(deg * D) * q, up];
  return [add(o, [0, 0, k * 2]), at(a + 34, r * 0.34, mixn(o[2], z, 0.42)), at(a + 20, r * 0.68, mixn(o[2], z, 0.84)), at(a, r, z + 2 * Math.sin(i * 2.1))];
});
/** HER GREAT SWING AT ITS PEAK: a reaping turn; she leans away from the weight of it, the steel wing runs low before her, train and wings lag behind the turn and fan out. */
export const SWING: RavenPose = {
  hip: [0, -0.4, 40], waist: [-3, 1.2, 48.2], chest: [-7, 4, 55.2], neck: [-10.6, 6.8, 61], head: [-10.4, 6.4, 72.4], up: 2, left: -4,
  shoulderL: [-14.6, 12.6, 56.6], shoulderR: [-3.6, -2, 61],
  handR: [14, -12.4, 47.4], elbowR: [6.4, -11.4, 56.4], elbowL: [-11.4, 18, 38.6], handL: [0.6, 4.4, 45],
  grip: [2.6, 1.2, 43.4], grip2: [16.4, -13.2, 45.6], haft: norm([54, -56, 9]), ahead: 30, behind: 49,
  blade: [onRing(-44, 51), onRing(-34, 57), onRing(-21, 60.5), onRing(-7, 60.5), onRing(6, 56.5), onRing(17, 50)], plane: RING_N, inner: RING_C,
  hem: { c: [4, -2.6, 1.6], ahead: 11, behind: 25, side: 14, full: 1 }, swirl: -95, train: [],
  thrown: { train: thrownBy([-5, 3, 32], 11, 168, 84, 62, 58, 32, 5, 4), wings: thrownBy([-13, 8.6, 57], 8, 172, 98, 54, 50, 72, 38, 7) },
  sweep: { c: RING_C, deg: -92 },
};

const FEATHER = ramp('#07070f', '#0b0d1a', '#101527', '#14203a', '#18324a', '#22566c', '#6cb4c0');
const DOWN = ramp('#07070f', '#0b0c18', '#0f1324', '#141b30', '#192940', '#23475a', '#528c9a');
const SATIN = ramp('#080814', '#0d0e20', '#141830', '#1e2444', '#2d365e', '#4c5a88', '#9aa8cc');
const BONE = ramp('#271c36', '#483752', '#77656f', '#a8978f', '#d2c5b2', '#eee5d2', '#fffdf4');
const STEEL = ramp('#0d1224', '#1a2440', '#324462', '#587490', '#8fabc2', '#cfe2ee', '#ffffff');
const SKIN = ramp('#2a2048', '#4c4070', '#7d74a4', '#b0aaca', '#d8d4e4', '#f2f0f6', '#ffffff');
const SHAFT = ramp('#0b0d1a', '#161a2e', '#262c46', '#3c4664', '#5e6c8c', '#92a2bc', '#d4e0ec');

type Mats = Record<string, number>;
/** The way of the light across the picture (up and to its left), told in her own lengths: which edge of a feather gleams. Set for each side she is seen from. */
let gleam: V3 = [1, 0, 1];
/** What a feather's place does to its tone: a thin gleam along the edge toward the light, the far half darker, darkest along its edge; the ends a little paler. Tags 1 and 2 the near half (its edge at 1, at 0), 3 and 4 the far one. */
const vaned = (tip: number) => (d: Dot): number => { if (!d.tag || d.tag > 4) return 0; const e = d.tag % 2 ? d.w : 1 - d.w; const t = Math.max(0, Math.min(6, Math.floor(d.v * 7))), up = d.u > 0.78 ? tip : 0; return d.tag < 3 ? (e > 0.6 && d.u > 0.12 ? Math.max(0, Math.min(5, t + 2 + up) - t) : Math.min(up, Math.max(0, 5 - t))) : (e > 0.62 ? -2 : -1) + up; };
/** ONE FEATHER: a leaf with a rib down its middle, its two halves folded a little to it, its end a point; `up` is the side one sees, `bend` how far it droops against `up`, `side` how far it curves aside. */
export function feather(c: Clay, name: string, m: number, root: V3, dir: V3, up: V3, long: number, wide: number, o: { bend?: number; side?: number; fold?: number; blunt?: number; tag?: number; /** Its two halves told apart: the second has the tag after. */ halves?: boolean; ghost?: boolean; line?: readonly V3[] } = {}): V3 {
  const z = norm(dir), x = norm(sub(up, mul(z, dot(up, z)))), y = cross(z, x), n = 12, bend = o.bend ?? 0, side = o.side ?? 0;
  const mid = o.line ? even(o.line, n) : Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return at3(root, z, long * t, x, -bend * long * t * t, y, side * long * t * t); });
  const W = (t: number): number => wide * read([0.5, 0.8, 0.94, 1, 1, 0.97, 0.84, 0.18], t), f = o.fold ?? 0.12;
  const at = (i: number, s: number): V3 => { const p = mid[i], t = norm(sub(mid[Math.min(n, i + 1)], mid[Math.max(0, i - 1)])), xx = norm(sub(x, mul(t, dot(x, t)))), yy = cross(t, xx), w = W(i / n); return at3(p, yy, s * w, xx, -Math.abs(s) * w * f); };
  // (each half a plane of its own; the vane lies back along the rib: its outer edge ends a little before the point)
  for (const s of [1, -1]) {
    const line = (k: number): V3[] => mid.map((_, i) => at(i, s * k));
    c.folds(name, m, s > 0 ? [line(0), line(1)] : [line(1), line(0)], { steps: n, ghost: o.ghost, tag: o.tag !== undefined ? o.tag + (o.halves && dot(cross(norm(sub(mid[7], mid[5])), x), gleam) * s < 0 ? 1 : 0) : ((dot(cross(norm(sub(mid[7], mid[5])), x), gleam) * s > 0 ? 1 : 3) + (s > 0 ? 0 : 1)) });
  }
  return mid[n];
}

export function ravenQueen(q: RavenPose, view = 'front'): { clay: Clay; stamps: Stamp[]; light: Light } {
  if (view === 'back') q = { ...q, ...BACK };
  const R = viewOf(view === 'rear' || view === 'back' ? 'rear' : view === 'side' ? 'sideL' : 'frontL').rows;
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65)));
  const c = new Clay(), M: Mats = {
    vane: c.stuff({ cold: 0.72, ramp: FEATHER, gain: 1.04, lift: -0.09, whole: 5, paint: vaned(1) }),
    down: c.stuff({ cold: 0.72, ramp: DOWN, gain: 1.05, lift: -0.08, whole: 5, paint: vaned(0) }),
    collar: c.stuff({ cold: 0.6, ramp: DOWN, gain: 1.0, lift: -0.06, whole: 5, most: 4, paint: vaned(0) }),
    satin: c.stuff({ ramp: SATIN, gain: 1.0, lift: -0.08, whole: 12, most: 5, paint: (d) => (d.tag === 7 ? (d.p[2] > q.chest[2] - 3 ? -2 : -1) : 0) }),
    bone: c.stuff({ cold: 0.4, ramp: BONE, gain: 1.1, lift: 0.05, whole: 3, bold: 1.7, part: 0, airy: true, paint: (d) => [Math.max(1, Math.min(6, (d.u < 0.12 ? 2 : d.u < 0.2 ? 3 : d.u < 0.32 ? 4 : 5) + (d.v > 0.6 ? 1 : d.v < 0.3 ? -2 : 0)))] }),
    // (steel: a tone by its place, the light only leans on it, so that the wing is the same wing however it lies: the flat, the ground edge, the last sharp line; its feathers by halves, their ends pale)
    steel: c.stuff({ cold: 0.35, ramp: STEEL, gain: 1.1, lift: 0.05, whole: 4, part: 0, airy: true, paint: (d) => { const lean = d.v > 0.66 ? 1 : d.v < 0.22 ? -1 : 0, by = d.tag === 30 ? 5 : d.tag === 3 ? (d.w > 0.62 ? 6 : 5) : d.tag === 2 ? 4 : d.u > 0.88 ? 5 : d.u > 0.7 ? (d.tag % 2 ? 3 : 4) : d.tag % 2 ? 2 : 3; return d.tag ? [Math.max(1, Math.min(6, by + (d.tag === 3 ? Math.min(0, lean) : lean)))] : 0; } }),
    skin: c.stuff({ cold: 0, ramp: SKIN, gain: 1.15, lift: 0.14, whole: 1, least: 2, paint: (d) => fingers(d.tag) }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 3, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    nail: c.stuff({ ramp: ramp('#0d0d1c', '#141629', '#1e2238', '#2a3048'), whole: 1 }),
    shaft: c.stuff({ cold: 0.4, ramp: SHAFT, gain: 1.3, lift: 0.04, rim: 1, whole: 3, bold: 1.5, airy: true }),
    hair: c.stuff({ ramp: SATIN, gain: 1.0, lift: -0.08, rim: 1, whole: 5 }),
  };
  body(c, M, q);
  crest(c, M, q);
  head(c, M, q);
  mantle(c, M, q, view in CLOAK);
  arms(c, M, q);
  scythe(c, M, q);
  if (q.sweep) sweep(c, M, q);
  return { clay: c, stamps: faces(q, view), light: coldLight() };
}
/** THE PLUMES OF HER HEAD AND SHOULDERS, laid by hand for each side she is seen from: black feathers swept up off her brow, a beak of steel between her eyes; on her throat and her shoulders broad ones in rows, each with a cold gleam only along its point. */
const PLUME = { h: '#07070f', k: '#0d1122', H: '#16233e', I: '#17324a', J: '#2a6a80', G: '#74bcc6', W: '#ffffff', S: '#cfe2ee', T: '#8fabc2', U: '#587490' };
/** HER WINGS as she strikes, torn open by the turn: the near one flung back behind her, the far one up beyond her head, in shade; long flight feathers from the wrist, more from the arm, shorter ones over their roots; and what they have shed. Behind all of her. */
const OPENED: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 105, y: 73, rows: [
    '..................................GJh........................................................................................................................................................',
    '.................................GGkk........................................................................................................................................................',
    '.................................GHkk........................................................................................................................................................',
    '................................GHkkh........................................................................................................................................................',
    '...............................GGkkkh.............................................h..........................................................................................................',
    '..............................JGkkkh.................................hhh.........Jhhh........................................................................................................',
    '.............................JJkkkh.................................Jkhhh.......Jkhhh........................................................................................................',
    '............................JJkkkh..................................Jkhhhh......Jkhhhh.......................................................................................................',
    '...........................HHkkkh...................................Jkhhhhh.....Gkhhhh.......................................................................................................',
    '..........................Hkkkkh....................................Jkkhhhhh....Gkhhhhh......................................................................................................',
    '.........................Jkkkh......................................Jkkhhhhh....Gkkhhhh......................................................................................................',
    '........................J...............................hhhhh.......Jkkkhhhhh...Gkkhhhh......................................................................................................',
    '........................................................khhhhh......Jkkkhhhhh..GGkkhhhh......................................................................................................',
    '........................................................khhhhhhh.....Jkkhhhhhh.GGkkhhhhh.....................................................................................................',
    '........................................................Jkhhhhhhh....Jkkkhhhhh.GGkkhhhhh.....................................................................................................',
    '........................................................Jkkhhhhhhh...Jkkkhhhhhh.Gkkhhhhh.....................................................................................................',
    '........................................................Gkkkhhhhhhh..JJkkhhhhhh.Gkkhhhhh.....................................................................................................',
    '..............................GGGG.......................Gkkkhhhhhhh..Jkkkhhhhh.Gkkhhhhh.....................................................................................................',
    '...........................GGGGHHHJJ.....................Gkkkkhhhhhh..JkkkhhhhhhJkkhhhhh.....................................................................................................',
    '.........................GGHHHkkkkkk......................Gkkkhhhhhhh.JJkkhhhhhhJkkhhhhh.....................................................................................................',
    '.......................JJHHkkkkkkkkh......................GGkkkhhhhhhh.JkkkhhhhhJkkhhhhh.....................................................................................................',
    '......................JJHkkkkkkkkh............JJJJJ........Gkkkkhhhhhh.JkkkhhhhhJkkhhhhh.....................................................................................................',
    '....................JJHkkkkkkhhh.............hkkkkkJJJ......GkkkkhhhhhhJkkkhhhhhhkkhhhhh.....................................................................................................',
    '...................JJHkkkkkh.................hhhkkkkkJJJ....GGkkkhhhhhhhJkkkhhhhhkkhhhhh.....................................................................................................',
    '...................HHkkkkh...................hhhhhkkkkkJJ....GkkkkhhhhhhJkkkhhhhhkkhhhhh.....................................................................................................',
    '..................HHkkkhh....................hhhhhhhkkkkkJJ...JkkkkhhhhhhkkkIhhhhkkhhhhh.....................................................................................................',
    '..................Hkkkh.......................hhhhhhhkkkkkJJ..JJkkkhhhhhhhkkIkhhhhkhhhhh.....................................................................................................',
    '.................Hkkhh.........................hhhhhhhhkkkkkJ..JkkhhhhhhhhkkIkhhhhkhhhhh.....................................................................................................',
    '................JJ.h............................hhhhhhhhkkkkkJJ.JkkhhhhhhhhIIkhhhhkhhhhh.....................................................................................................',
    '...............J.................................hhhhhhhhkkkkkJJJJkhhhhhhhhkIkhhhhkhhhhh.....................................................................................................',
    '..................................................hhhhhhhhhkkkkJJJJkhhhhhhhhIkhhhhhhhhhh.....................................................................................................',
    '...................................................hhhhhhhhhkkkkJJJkkhhhhhhhIkkhhhhhhhhh.....................................................................................................',
    '....................................................hhhhhhhhhkkkkJJkkhhhhhhhIkkhhhhhhhhh.....................................................................................................',
    '...........................................JJJJJ......hhhhhhhhkkkkJJkkhhhhhhIkkhhhhhhhhh.....................................................................................................',
    '........................................JJJJkkkJJJJJ...hhhhhhhhkk..JkkhhhhhhIkkhhhhhhhhh.....................................................................................................',
    '.......................................JkkkkkkkkkkkJJJJ.hhhIIIIhkhhhJkkhhhhhIIkhhhhhhhh......................................................................................................',
    '.......................................hhhhhkkkkkkkkkkJJJhhkkkIIIhhhJkkkhhhhhIkkhhhhhhh......................................................................................................',
    '.......................................hhhhhhhhhkkkkkkkkkJhhhkkkIIhhhJkkhhhhhIkkhhhhhhh......................................................................................................',
    '........................................hhhhhhhhhhhhkkkkkkhhhhhkkkIIhJJkkhhhhhkkhhhhhhh......................................................................................................',
    '.........................................hhhhhhhhhhhhhkkkkhhhhhhkkkIIhJkkhhhhhkkhhhhhhh......................................................................................................',
    '..........................................hhhhhhhhhhhhhhhkkhhhhhhkkkIIJJkkhhhhkkhhhhhhh......................................................................................................',
    '............................................hhhhhhhhhhhhhhhkhhhhhhkkkkIJkkhhhhhkhhhhhhh......................................................................................................',
    '..............................................hhhhhhhhhhhhhhhhhhhhhhkkkIJkkhhhhkhhhhhh.......................................................................................................',
    '.................................................hhhhhhhhhhhhhhhhhhhhkkIJhkhhhhkhhhhhh.......................................................................................................',
    '....................................................hhhhhhhhhhhhhhhhhhkhhhhhhhhhhhhhhh.......................................................................................................',
    '.......................................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.......................................................................................................',
    '.........................................................hIIIIIhhhhhhkkhhhhhhhhhhhhhhh.......................................................................................................',
    '.........................................................IkkkkIIIIhhhkkkhhhhhhhhhhhhh......................................................................................GGGGGJJ...........',
    '........................................................hhhkkkkkkIIIIIkkkhhhhhhhhhhhh..................................................................................GGGGHHHHHHHJ..........',
    '........................................................hhhhhhkkkkkIIIIIkhhhhhhhhhhhh................................................................................JJGHHHHHHHHkkkk.........',
    '........................................................hhhhhhhhhkkkkIIkIIIhhhhhhhhhh..............................................................................JJHHHHHHHkkkkkkkh.........',
    '...........J.............................................hhhhhhhhhhkkhhhkkIIhhhhhhhh.............................................................................JJHHHHHHkkkkkkkkkh..........',
    '..........JJ...............................................hhhhhhhhhhhhhhkkkIIhhhhhh...........................................................................JJHHHHHHkkkkkkkkkkh...........',
    '.........HJ.................................................hhhhhhhhhhhhhhhkkIkhhhh..........................................................................JJHHHHHkkkkkkkkkkkh.............',
    '.......HHk........................................IIIIIIIIIIIIIhhhhhhhhhhhhhkkkkhhh.........................................................................JJHHHHkkkkkkkkkkkh...............',
    '......JHkkh...................................IIIIIkkkkkkkkkkkkIIhhhhhhhhhhhkkkkkhh........................................................................JHHHHHkkkkkkkkkhh.................',
    '.....JHkkh..................................IIkkkkkkkkkkkkkkkkkkkkkhhhhhhhhkkkkkkkhh.....................................................................JJHHHHkkkkkkkkkh....JGGGGG..........',
    '....JHkkk..................................Ikkkkkkkkkkkkkkkkkkkkkkkkkhhhhhhkkkkkkkkh....................................................................JJHHHkkkkkkkkkJJJJJJJJGHHHGGGGG......',
    '...JHkkkh.................................IkkkkkkhhhhhhhhhhhhhJJJJJJJJkhIIIkkkkkkkkhh..................................................................JJHHHkkkkkkJJJJJHHHHHHHHHHHHHHHHGJ....',
    '..GJkkkh.................................IkkhhhhhhhhhhhhhhhhhJkkkkkkkkIkkkIIkkkkkkkkh.................................................................JHHHHkkkkJJJJHHHHHHHHHHHHHHHHHHHHHHJ...',
    '..GHkkh..................................hhhhhhhhhhhhhhhhhhhJkkkkkkkkkhhhkkkkkkkkkkkhh...............................................................JHHHkkkJJJJHHHHHHHHHHHkkkkkkkkkkkkkkHJ..',
    '.GHkkk...................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhkhhhhhhkkkkkkkkhh..............................................................JHHHkkJJJHHHHHHHHkkkkkkkkkkkkkkkkkkkkkk..',
    '.GHkkh.....................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkkkhh............................................................JHHHkJJJHHHHHHkkkkkkkkkkkkkkkkkkkkkkkkk...',
    'GHkkk........................................hhhhhhhhhh....hhhhhhhhhhhhhhhhhhkkkkkkkkhh...........................................................JHHHJJHHJGGGGGGkkkkkkkkkkkkkkkkkkkkkkkh....',
    'GHkkh..........................................................hhhhhhhhhhhhhhhkkkkkkkkhh.........................................................JHHJJJJJJJHHHHHGGGkkkkkkkkkkkkkkkkhhh.......',
    'Gkkk..........................................................JJJJhhhhhhhhhhhhhkkkkkkkhh........................................................HJHJJJJHHHHHHHHHHHGJJJJJJhhhh................',
    'Gkkh.....................................................JJJJJkkkkkkkkkhhhhIIIIkkkkkkkkhh.......................................................HHJJJHHHHHkkkkkkkkkJHHHHJJJJJJJ..............',
    'Jkh...................................................JJJJkkkkkkkkkkkIIIIIIkkkkkkkkkkkkhh...................................................JJJhhJJHHHkkkkkkkkkkkkkkHHHHHHHHHHJJJJG..........',
    '....................................................JJJkkkkkkkkkkkkIIkkkkkhhhhhkkkkkkkkkhh................................................hJJJJhhhhhkkkkkkkkkkkkkkkHHHHHHHHHHHHHHHGGGG.......',
    '...................................................JJkkkkkkkkhhhhhIkkkkkkkhhhhhhhhkkkkkkhhh.............................................hJJJkHHJJhhhJJJJJJJJJkkkhhkkkkkkkHHHHHHHHHHHHGGG.....',
    '..................................................Jkkkkkkkhhhhhhhhkhhhhhhhhhhhhhhhkkkkkkkhhh..........................................hJJJhkkkHHJJhhHHHHHHHHHJJGkkkkkkkkkkkkkkkHHHHHHHHGGG...',
    '.................................................Jkkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkhhh.......................................hhJJJHJJhkkkkHHhhkkkkHHHHHHHHGGJkkkkkkkkkkkkkkkkHHHHHHGG..',
    '................................................Jkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkhhh....................................hhhJJhkHHHJhkkkkkkkhkkkkkkkHHHHHHGGJJkkkkkkkkkkkkkkkkHHHHGJ.',
    '................................................JkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhIIIIhhkkkkkkhhh.................................hhhJJhhkkkkHHJhkkHkkkkhJkkkkkkkkHHHHGGJJJkkkkkkkkkkkkkkkkHHHJ.',
    '................................................khhhhhhhhhhhhhh.....IIIIkkkhhIIkkkkkkkIhkkkhhhh..............................hhhJJJHJhhkkkkHHhhJHHkkkhJJJkkkkkkkkHHHGGHHJJJkkkkkkkkkkkkkkkHHJ',
    '................................................hhhhhhhhhhh.......IIIkkkkkkIIIhhhhhhhkkkIIIkhhh.............................hhJJJkHHHJJhkkkkhkkGGHkkkkhHJJJkkkkkkkkHHGHHHHJJhhhkkkkkkkkkkkkkH',
    '..................................................hhhhhh.......IIIkkkkkkkkIIkkhhhhhhhhhhkkIkhhhh..........................hhhJJhhkkkHHJJhkkJkkkkGHHkkkhHHHJJkkkkkkkkHHHHHHHHJJ..hhhkkkkkkkkkh',
    '..............................................................IIkkkkkkkhhhIkkhhhhhhhhhhhhhkkkhhhh........................hhJJHHJhkkkkHHHhhhHHkkkkGHHkkhkHHHHJJhkkkkkkkkHHHHHHHJJ....hhhhhhh..',
    '............................................................IIkkkkkkhhhhhhkhhhhhhhhhhhhhhhhhhhhhhh.....................hhhJJkHHJJhkkkkkkkkGGHHkkkkGHkkkkkkHHHJJhhkkkkhkkkHHHHHHJJJ...........',
    '...........................................................IIkkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh...................hhhhJhkkkHHHJhkkkHkkkkGGHkkkkHJJkkkkkkHHHGGHJJkkkkkkkkHHHHHHJG..........',
    '..........................................................IIkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..................hhHJJJhhkkkkHHJhkJHHkkkkGHHkkkHHJJkkkkkkHHHHGHHJkkkkkkkkkHHHHHHG.........',
    '..........................................................IkkkhhhhhhhhhhhhhIIIhkkkkkkkhhhhhhhhhhhh................hhhhJHHJJhkkkkkHkkkGHHkkkkhGHHkkHHHJJkkkkkkkHHHGHHJJkkkkkkkkkHHHHHGG.......',
    '.........................................................Ikkkhhhhhhhhhhh.IIkkkkkkkhhhhhhhhhhhhhhh................hhhhhkkkHHJJkkkkkkkkhGHHkkkkhJJhkkHHHJhkkkkkkkHHHkhHJJkkkkkkkkkHHHHHGG......',
    '.........................................................Ikkhhhhhhhhhh..IIkkkkkhhhhhhhhhhhhhhhhhh..............hhHHJhhkkkkHHJhkkHHkkkkGGHHkkkkhkkkkkHHJHkhkkkkkkkkkkHHHJkkkkkkkkkkHHHHGG.....',
    '.........................................................khhhhhhhhhh..IIkkkkkhhhhhhhhhhhhhhh.hhhh.............hhkHHHJJhkkkkHhkkJGHHkkkkGHHkkhkkhkkkkkHkkkkhkkkkhkkkkhHHHJhkkkkkkkkkHHHHG.....',
    '.........................................................hhhhhhhhh...IIkkkkhhhhhhhhhhhhhh.......h............hhhkkkHHJJhkkkHkkkkGHHkkkkhGGHkkkkkhkkkkkkkkkkhkkkHHkkkkHHHHJ.hkkkkkkkkHHHHG....',
    '..........................................................hhhhhh....IIkkkkhhhhhhhhhhh........................hhhhkkkHHJJhkhHkkkkhGHHkkkhhJHHkkkkkhkhHHkkkkkkhkGHHHkkkkHHHHJ.hkkkkkkkkkHHGG...',
    '...................................................................IIkkkhhhhhhhhhh............................hhhkkkkkHkkhGHHkkkkGGHHkkhkJJHHkkkkkhJHHHkkkkkhkGGHHHkkkkHHHH...hkkkkkkkkHHJ...',
    '...................................................................Ikkkhhhhhhhhh..............................hhhhkkkkkkkkGGHHkkkhGGHkkkkkJHHHkkkkkkJHHHkkkkkhkkGJHkhkkkHHH.hh.hkkkkkkkkHJ...',
    '..................................................................IIkkhhhhhhhh................................hhhhhkkHHkkkkGGHkkkkJJHHkkkkhJHHHkkkkhJJHHHkkkkkhkkhkkkkkkkH.kkkh..hkkkkkkkH...',
    '..................................................................Ikkhhhhhhhh.................................hhhhhhJGHkkkkhGHHkkkhJHHkkkkkkJHHkkkkkhJGHHHkkkkhkkkhkkkkkkkkkkkkh...hkkkkkk...',
    '..................................................................Ikkhhhhhh....................................hhhhhhGHHkkkkJGHHkkkJJHHkkkkhJHHHkkkkkkGGHHkkkkkhkkkhkkkk.kkkkkkkh....hhhh....',
    '..................................................................Ikhhhhhh.....................................hhhhhhhGHHkkkhJHkkkkhJHHHkkkkhJHHHkkkkhkGHHHkkkkhkkkhhkh.HHkkkkkkkh...........',
    '...................................................................hhhhhh......................................hhhhhhhGGHkkkhJHHkkkkhJHHkkkkkJJHHkkkkkhkGHHHkkkkkkkkh..HHHHkkkkkkk...........',
    '....................................................................hhh.........................................hhhhkkJGGHkkkJHHkkkkhJHHHkkkkhJHHHkkkkhkGGHHkkkkhkkkkh.JHHHHkkkkkkh..........',
    '................................................................................................................hHHkkkJJHkkkkhJHHkkkkhJHHkkkkkkJHHkkkkkhkGHHHkkkhkkkkk..JHHHHkkkkkk..........',
    '................................................................................................................JJHkkkkJHHkkkhJHHkkkkhJHHHkkkkhJHHHkkkkhkkGHHkkkhkkkkkh.JGHHHHkkkkkh.........',
    '.................................................................................................................JHkkkkJHHkkkkJJHHkkkkkJHHkkkkkkJHHkkkkkhkhGGHkkHkkkkkk..GGHHHkkkkkk.........',
    '.................................................................................................................JHHkkkJHHkkkkhJHHkkkkhJHHHkkkkhJHHHkkkkhkkhJJHhHHkkkkkh..GGHHHkkkkkh........',
    '.................................................................................................................JHHkkkhJHHkkkhJHHkkkkkJJHHkkkkhkJHHkkkkkkkk.JJHHHkkkkkkh..GGHHHkkkkk........',
    '.................................................................................................................JHHkkkkJHHkkkkJJHHkkkkhJHHkkkkkkJHHHkkkkhkkh.JHHHHkkkkkk...GGHHHkkkk........',
    '.................................................................................................................JHHkkkkJHHkkkkhJHHkkkkhJHHHkkkkhkJHHkkkkhkkk..JHHHkkkkkkh...GGHHkkkk........',
    '.................................................................................................................JJHkkkkJHHkkkkhJHHkkkkkkGHHkkkkkkJHHHkkkkkkkh.JJHHHkkkkkk....GGHHkkk........',
    '..................................................................................................................JHkkkkJHHkkkkhJJHHkkkkkGHHHkkkkkkJHHkkkkkkkk..JHHHkkkkkkh....GJHHkk........',
    '..................................................................................................................JHHkkkhJHHkkkkkJHHkkkkhGGHHkkkkhkJJHHkkkkkkkh.JJHHHkkkkkk......JJHh........',
    '..................................................................................................................JHHkkkhJHHkkkkkJHHkkkkhkGHHkkkkhkkJHHkkkkkkkk..JHHHHkkkkkh.................',
    '..................................................................................................................JHHkkkhJHHkkkkhJHHHkkkkkGHHHkkkkkkhJHkkhkkkkkh.GGHHHkkkkkh.................',
    '..................................................................................................................JHHkkkkJHHkkkkhJJHHkkkkkGGHHkkkkhkh.JHhHkkkkkh..GHHHHkkkkk.................',
    '..................................................................................................................JHHkkkkJHHkkkkhkJHHkkkkhkGHHkkkkhkk.JJHHHkkkkkh..GHHHkkkkkh................',
    '..................................................................................................................JHHkkkkGHHkkkkhkJHHkkkkhkGHHkkkkhkkh.JHHHkkkkkh..GHHHkkkkkh................',
    '..................................................................................................................JHHkkkkGHHHkkkhkJHHkkkkhkkGHHkkkhkkk.JHHHkkkkkk...GHHHkkkkh................',
    '..................................................................................................................JHHkkkkGGHHkkkhkJHHHkkkkkkGHHkkkhkkk..JHHHkkkkkh..GHHHkkkkk................',
    '..................................................................................................................JHHkkkhkGHHkkkkkkJHHkkkkkkhGHkkkkkkkh.JHHHkkkkkh...GHHHkkkk................',
    '..................................................................................................................JHHkkkhkGHHkkkkkkJHHkkkkkkkJJHkhkkkkh.JJHHHkkkkk...GGHHkkkk................',
    '..................................................................................................................JHHkkkhkGHHkkkkkkJHHkkkkkkkhJJhHkkkkk..JHHHkkkkkh...GGHHkkk................',
    '..................................................................................................................JHkkkkhkGHHkkkkkkJJHkkkkkkkhJHHHkkkkkh.JHHHkkkkkh....JHHkkk................',
    '..................................................................................................................JHkkkkkkGHHkkkhkkkJHkkkhkkkhJHHHkkkkkh.JJHHHkkkkk.....JHkk.................',
    '..................................................................................................................JHkkkhkkGHHkkkhkkkJHHkkhkkkkJJHHkkkkkh..JHHHkkkkk.......Hh.................',
    '..................................................................................................................JJkkkHkkGGHkkkhkkkkJHkkkkkkk.JHHHkkkkk..JHHHkkkkkh.........................',
    '...................................................................................................................JkhHHkkkJHkkkkkkkkJJkHkkkkk.JHHHkkkkkh.JJHHkkkkkh.........................',
    '....................................................................................................................JJHHkkkJHkkhkkkkkJHHHkkkkkhJHHHkkkkkh..JHHHkkkkh.........................',
    '....................................................................................................................JJHHkkkkJkHHkkkkkhJHHkkkkkhJJHHkkkkkh..JHHHkkkkh.........................',
    '....................................................................................................................JJHHkkkkhJHHkkkkkhJHHHkkkkh.GHHHkkkkk...JHHkkkkh.........................',
    '....................................................................................................................JJHHkkkkhJHHkkkkkhJHHHkkkkk.GHHHkkkkk...JHHHkkkh.........................',
    '....................................................................................................................JJHHkkkkhJHHHkkkkhJHHHkkkkk.GHHHkkkkk....JHHkkkh.........................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkhJHHHkkkkk.GHHHkkkkkh...JHHkkkh.........................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkhJHHHkkkkk.GGHHkkkkkh....JHkkk..........................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkhJHHHkkkkkh.GHHHkkkkh.....JHkh..........................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkhJJHHkkkkkh.GHHHkkkkh......Jh...........................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkh.JHHkkkkkh.GHHHkkkkh...................................',
    '....................................................................................................................JHHHkkkkhJHHHkkkkh.JHHkkkkkh.GGHHkkkkh...................................',
    '....................................................................................................................JHHHkkkkhGHHHkkkkh.JHHHkkkkh..GHHkkkkh...................................',
    '....................................................................................................................JHHHkkkkhGHHHkkkkh.JHHHkkkkh..GHHkkkk....................................',
    '....................................................................................................................JHHkkkkk.GHHHkkkkh.JHHHkkkkh...GHkkkk....................................',
    '....................................................................................................................JHHkkkkk.GHHHkkkkh.JHHHkkkkh...JHkkkh....................................',
    '....................................................................................................................JHHkkkkk.GHHHkkkkh.JHHHkkkkh...JJHkkh....................................',
    '....................................................................................................................JHHkkkkh.GHHHkkkkh.JJHHkkkk.....JHkh.....................................',
    '...................................................................................................................JJHHkkkkh.GHHHkkkkh..JHHkkkk......Jh......................................',
    '...................................................................................................................JHHHkkkkh.GHHHkkkkh..JHHkkkh..............................................',
    '...................................................................................................................JHHHkkkk..GHHHkkkk...JHHkkkh..............................................',
    '...................................................................................................................JHHkkkkh..GHHHkkkk...JJHkkk...............................................',
    '...................................................................................................................JHHkkkkh..GGHkkkkh....JHkkh...............................................',
    '...................................................................................................................JHHkkkk....GHkkkkh.....Hkk................................................',
    '...................................................................................................................JHHkkkh....JHkkkk.......k.................................................',
    '...................................................................................................................JJHkkk.....JHkkkh.........................................................',
    '....................................................................................................................Jkkkh.....JHkkk..........................................................',
    '....................................................................................................................Jkkh.......Jkkh..........................................................',
    '.....................................................................................................................kh.........k............................................................'] },
};
/** HER CLOAK, a raven's two wings folded about her and its tail wide on the floor behind: small feathers at her neck, long ones to the ground. (FAR: what one sees of it past her gown.) */
const CLOAK: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: -7, y: -24, rows: [
    '..................hh..........................................................',
    '...............hhhhhh.kh......................................................',
    '...........hhhhhhhhhHkkkh.....................................................',
    '.....HkkkhhhhhhhhHkHHHkkkh....................................................',
    '....HHkkHHkkhhHHkHkkHHkkkkh...................................................',
    '....JHkkHHkkkkHHkHHkJHHkkkhh..................................................',
    '....JHkkHHkkkkHHkJHkJHHkkkkhh.................................................',
    '....JkkJHHkkkkHHHJHkkJHHkkkkh.................................................',
    '...JHkkJHHkIkkJHHJHkkJHHkkkkkh................................................',
    '...JHkkJHHkIkkJHHJJHkJHHHkkkkkh...............................................',
    '...JHkkJHHIIkkJHHkJHkJJHHkkkkkh...............................................',
    '..JJHkkJHHIkkkJHHkJHkkJHHHkkkkkh..............................................',
    '..JHHkkJHHIkkkJHHHJHHkJJHHHkkkkkh.............................................',
    '..JHHkJHHHIkkkJHHHJHHkkJHHHkkkkkhh............................................',
    '..JHHkJHHHIkkkJHHHJJHkkJJHHHkkkkk.............................................',
    '..JHkkJHHHIkkkJHHHkJHHkkJHHHHkkk.J............................................',
    '..JHkkJHHHIkkkJHHHHJHHkkkJHHHHkhHHJ...........................................',
    '..JHkkJHHHIkkkJJHHHkJHHkkkJHHH.HHHHGG.........................................',
    '..JHkkJHHHIkkkkJHHHkJHHkkkJJHkkkHHHHGG........................................',
    '..JHkkJHHHIkkkkJHHHkkJHHkkkJkkkkkHHHHG........................................',
    '..JHkkJHHHIIkkkJHHHHkJHHkkkkhkkkkkHHHHG.......................................',
    '..JHkkJHHHkIkkkkJHHHkkJHHkkkhkkkkkkkHHGG......................................',
    '..JHkkJJHHkIkkkkJHHHkkJJHkkkkhkkkkkkkHHJ......................................',
    '..JHkkJJHHkIkkkkJHHHHkkJHHkkkkhhkkkkkkHJ......................................',
    '..JHkkkJHHHIkkkkJJHHHkkJJHHkkkkhhkkkkkkH......................................',
    '..JHkkkJHHHIkkkkkJHHHkkkJJHHkkkkkhhkkkkk......................................',
    '..JHkkkJHHHkIkkkkJHHHHkkkJHHkkkkkkkhhhhJ......................................',
    '.JJHkkkJHHHkIkkkkkJHHHkkkkJHHkkkkkkkhHHJJJ....................................',
    '.JJHkkkJHHHkIkkkkkJHHHHkkkJJHHkkkkkkhHHHHJJJ..................................',
    '.JJHkkkJHHHkIkkkkkJJHHHkkkkJJHHkkkkkhHHHHHHJJJJ...............................',
    '.JHJkkkGHHHkIIkkkkkJHHHHkkkkJJHHkkkkkhHHHHHHHHJJJJ............................',
    '.JHHHkhGHHHkkIkkkkkJJHHHkkkkkJJHHkkkkkkkHHHHHHHHHHJGGGGGG.....................',
    '.JHHHIkGGHHkkIkkkkkkGHHHHkkkkhJJHHkkhkkkkkHHHHHHHHHHHHGGGGGGGGGGGG............',
    '.JHHkIkGGHHkkIkkkkkkGGHHHkkkkkhkJJHkhkkkkkkkkHHHHHHHHHHHHHHHHHHHGGGGG.........',
    '.JHHkIkkGHHkkIIkkkkkkGGHHHkkkkhHkHhhkkkkkkkkkkkkkHHHHHHHHHHHHHHHHHHHGGJJ......',
    '.JHHkIkkGHHkkkIkkkkkkkGHHHkkkkhkkkHhhhkkkkkkkkkkkkkkkkHHHHHHHHHHHHHHHHHHJ.....',
    '.JHHkIkkGGHHkkIkkkkkkkGGHHHkkkhkkkkkHhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHHHHJ....',
    '.JHHkIkkkJHHkkhIkkkkkkhGGHHkkkhkkkkkkHHHhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkh....',
    'JJHHkIkkkJJHkkhIkkkkkkhHGJHHkhkkkkkkkkHHHHhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkh.....',
    'JJHHkIkkkJHJkhJHIkkkkkhHHkJJkhkkkkkkkkkkHHHHJhhhhkkkkkkkkkkkkkkkkkkkkkhh......',
    'JHHHkIkkkJHHHHJHIkkkkkhHHHkkkhkkkkkkkkkkkkHHHHJJJhhhhhhhhkkkkkkkkhhhhh........',
    'JHHHkIkkkJHHHHJHHIkkkhHHHHkkkkhkkkkkkkkkkkkkHHHHHHJJJJkkkhhhhhhhhIIhh.........',
    'JHHHkIIkkJJHHHJHHHkkhJJHHHHkkkkhhkkkkkkkkkkkkkHHHHHHHHJJJJJJkkkkkkkIIhh.......',
    'JHHHkIIkkkJHHHkJHHkkkkJHHHHkkkkkhhkkkkkkkkkkkkkkkHHHHHHHHHHJJJJJJkkkkIh.......',
    'JHHHkkIkkkJHHHkJHHkkkkJJHHHHkkkkkkhkkkkkkkkkkkkkkkkkkHHHHHHHHHHHJJJJJkI.......',
    'JHHHkkIkkkJHHHHJHHkkkkkJHHHHHkkkkkkhhkkkkkkkkkkkkkkkkkkkkkkHHHHHHHHHJJJJ......',
    'GHHHkkIkkkJHHHHJJHHkkkkkJHHHHkkkkkkkkhhkkkkkkkkkkkkkkkkkkkkkkkkkkHHHHHHHJJ....',
    'GGHHkkIkkkJJHHHkJHHkkkkkJJHHHHkkkkkkkkhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHHHJJ..',
    'GGHHkkIkkkkJHHHkJHHkkkkkkJHHHHHkkkkkJJkkkhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHJ.',
    'GGHHkkIkkkkJHHHHJJHHkkkkkkJHHHHHkkkHHHJkkkkhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkJ',
    'GGHHkkIkkkkJHHHHkJHHkkkkkkkJHHHHHHHHHHHJJkkkkkhhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkh',
    'GGHHkkIkkkkJJHHHkJHHkkkkkkkJJHHJhkHHHHHHJGkkkkkkkkhhhhhkkkkkkkkkkkkkkkkkkkkkh.',
    '.GHHkkIIkkkkJHHHkJJHHkkkkkkkJJkhkkkkHHHHHGGGkkkkkkkkkkhhhhhhhhhkkkkkkkkhhhh...',
    '.GHHkkkIkkkkJHHHHkJHHkkkkkkkhhkkkkkkkHHHHHHGGGkkkkkkkkkkkkkIIIhhhhhhhhh.......',
    '.GGHkkkIkkkkJHHHHkJHHHkkkkkkkhkkkkkkkkHHHHHHHGGGGkkkkkkkkkkkkkIIhhh...........',
    '..JHkkkIkkkkkJHHHkkJHHkkkkkkkkhkkkkkkkkkHHHHHHHHGGGkkkkkkkkkkkkIhhh...........',
    '...Jkh.IkkkkkJHHHHkJHHHkkkkkkkhhkkkkkkkkkkHHHHHHHHGGGkkkkkkkkkkkIh............',
    '.......IkkkkkJHHHHkkJHHkkkkkkkkhhkkkkkkkkkkkHHHHHHHHHGGGkkkkkkkkh.............',
    '........IkkkkkJHHHkkJHHHkkkkkkkhhhhkkkkkkkkkkkHHHHHHHHHGGkkkkkkh..............',
    '........IkkkkkJHHHHkkJHHkkkkkkkkhkhhkkkkkkkkkkkkkHHHHHHHHGGhhhh...............',
    '........IkkkkkJJHHHkkJHHHkkkkkkkhkkkhhkkkkkkkkkkkkkHHHHHHHGG..................',
    '........IIkkkkkJHHHHkkJHHkkkkkkkkJkkkkhhkkkkkkkkkkkkkkHHHHHHJ.................',
    '.........IkkkkkJHHHHkkJJHHkkkkkkHHJJkkkkhhkkkkkkkkkkkkkkkHHHHJ................',
    '.........IkkkkkkJHHHHkkJHHHkkkJkHHHJJkkkkkhhkkkkkkkkkkkkkkkkHH................',
    '..........IkkkkkGGHHHkkkJHHHHhkkkHHHHJJkkkkkhhhkkkkkkkkkkkkkkkH...............',
    '..........IkkkkkkGHHHHkkkJHJhkkkkkHHHHJJkkkkkkkhhhhkkkkkkkkkkkh...............',
    '...........IkkkkkGGHHHkkkJkkhkkkkkkkHHHHJJkkkkkkkkIhhhhhhkhhh.................',
    '............IkkkhkGHHHHkkkkkkkkkkkkkkkHHHJJkkkkkkkkI..........................',
    '.............IkhkkGGHHHHkkkhkkkkkkkkkkkHHHJJkkkkkkkk..........................',
    '...............IIkkGGHHHkkkhhkkkkkkkkkkkkHHJJkkkkkkh..........................',
    '................IIIkGHHHHkkkhhkkkkkkkkkkkkHHJJhkhhh...........................',
    '....................GGHHHHkkkkhhkkkkkkkkkkkkHJ................................',
    '.....................GGHHHHkkkkhhkkkkkkkkkkkkHJ...............................',
    '......................GGHHHkkkkhkhhkkkkkkkkkkkJ...............................',
    '.......................GGHHHkkkhkkkhhkkkkkkkkkk...............................',
    '........................GGGHHkkkkkkkkhhhkkkkkkh...............................',
    '..........................JJHHhhhhkhh....hhhh.................................'] },
  side: { x: -3, y: -26, rows: [
    '...............h.......................................................',
    '............hhhhhkkh...................................................',
    '..........hhhhhhHkkkh..................................................',
    '....HHkkhhkhkHkHHkkkhh.................................................',
    '....HHkkkkHHkHkHHHkkkhh................................................',
    '....HHkkkkHHkHkkJHkkkkh................................................',
    '...JJHkkkkHHkHHkJHHkkkkh...............................................',
    '...JHHkIkkJHHJHkJHHkkkkkh..............................................',
    '...JHHkIkkJHHJHkJJHHkkkkhh.............................................',
    '...JHHIIkkJHHJHHkJHHkkkkkh.............................................',
    '...JHHIkkkJHHkJHkJHHHkkkkkh............................................',
    '..JJHHIkkkJHHkJHkJJHHHkkkkhh...........................................',
    '..JHHHIkkkJHHkJHkkJHHHkkkkkh...........................................',
    '..JHHHIkkkJHHHJHHkJJHHHkkkkkh..........................................',
    '..JHHHIkkkJHHHJHHkkJHHHkkkkkkh.........................................',
    '..JHHHIkkkJHHHkJHkkkJHHHkkkkkhh........................................',
    '..JHHHIkkkJHHHkJHHkkJJHHHkkkkkhh.......................................',
    '..JHHHIkkkJHHHkJHHkkkJHHHHkkkkkh.......................................',
    '..JHHHIkkkJJHHHkJHHkkkJHHHHkkkkkh......................................',
    '..JHHHIkkkkJHHHkJHHkkkkJHHHkkkkkkh.....................................',
    '..JHHHIkkkkJHHHkkJHHkkkJJHHHkkkkkhh....................................',
    '..JHHHIkkkkJHHHkkJHHkkkkJJHHHkkkkkh....................................',
    '..JHHHIIkkkJHHHHkkJHHkkkkJGHHHkkkkkh...................................',
    '..JHHHkIkkkkJHHHkkJHHkkkkkGGHHHkkkkh...................................',
    '..JHHHkIkkkkJHHHkkkJHHkkkkkGGHHHkkkh...................................',
    '..JHHHkIkkkkJHHHHkkJHHkkkkkkGGHHHkkk...................................',
    '..JHHHkIkkkkJJHHHkkkJHHkkkkkkkGGHHkh...................................',
    '.JGHHHkIkkkkkJHHHkkkJJHHkkkkkkhJJJJ....................................',
    '.JGHHHkIkkkkkJHHHHkkkJHHkkkkkkkhkkh....................................',
    '.JGGHHkIIkkkkJJHHHkkkkJHHkkkkkkhkkkh...................................',
    '.JGGHHkkIkkkkkJHHHkkkkJJHkkkkkkhkkkkh..................................',
    '.JHGHHkkIkkkkkJHHHHkkkkJHHkkkkkkhkkk...................................',
    '.JHGHHkkIkkkkkkGHHHkkkkkJHHkkkkkhkkhh..................................',
    '.JHJJHkkIkkkkkkGHHHkkkkkhJHHkkkkhkkhHJJ................................',
    '.JHHJHkkIkkkkkkGGHHHkkkkhkJHHkkkHkHHHHJJ...............................',
    '.JHkkJkhJIkkkkkkGHHHkkkkkhkJJkkhHkHHHHHJJ..............................',
    '.JHkkJHHJIkkkkkkGGHHHkkkkhkkkJJhhkkHHHHHJJ.............................',
    '.JHkkJHHJIkkkkkkkGGHHkkkkhkkkkkhkkkkkHHHHHJJ...........................',
    '.JHkkJHHJHIkkkkkkhGHHkkkkhkkkkkhkkkkkkHHHHHJJ..........................',
    '.JHkkJHHJJIkkkkkhHGGHHkkkkkkkkkhkkkkkkkHHHHHHJJ........................',
    '.JHkkJHHHJHIkkkkhHHJJHkkhHkkkkkhhkkkkkkkHHHHHHJGG......................',
    '.JHkkJHHHJHIIkkhHHHHkJHhHHkkkkkkhhkkkkkkkkHHHHHHGGG....................',
    'JJHkkJJHHJHHkIhJHHHHkkkJHHHkkkkkkhhkkkkkkkkHHHHHHHGGGG.................',
    'JJHkkkJHHJJHHkkJJHHHHkkkJHHHkkkkkkkhkkkkkkkkkHHHHHHHHGGGG..............',
    'JJHkkkJHHHJHHkkkJHHHHkkkJJHHkkkkkkkkhhkkkkkkkkkHHHHHHHHHGGG............',
    'JHHkkkJHHHJHHkkkJHHHHkkkkJJHHkkkkkkhkhhkkkkkkkkkkHHHHHHHHHGGGG.........',
    'JHHkkkJHHHJHHkkkkJHHHHkkkkJHHHkkkkkkHJJhhkkkkkkkkkkkHHHHHHHHHGGG.......',
    'JHHkkkJHHHJHHHkkkJHHHHkkkkkJHHHkkkJHHHJJhhkkkkkkkkkkkkkHHHHHHHHGGG.....',
    'JHHkkkJHHHHJHHkkkJJHHHHkkkkJJHHHHkkkkHHHJJhhkkkkkkkkkkkkkkHHHHHHHGG....',
    'JHHkkkJHHHHJHHkkkkJHHHHkkkkkJJHhkkkkkkHHHJJkhhkkkkkkkkkkkkkkkHHHHHHJJ..',
    'JHHkkkJJHHHJHHkkkkJJHHHHkkkkkkhhkkkkkkkHHHJJJkhhhkkkkkkkkkkkkkkkHHHHJJ.',
    'JHHkkkkJHHHJJHHkkkkJHHHHkkkkkkhhkkkkkkkkHHHHJJJkIhhhkkkkkkkkkkkkkkkHHH.',
    'JHHkkkkJHHHkJHHkkkkJJHHHHkkkkkkkkkkkkkkkkkHHHHJJJkIhhhhkkkkkkkkkkkkkkkH',
    'JJHkkkkJHHHkJHHkkkkkJHHHHkkkkkkhkkkkkkkkkkkkHHHHJJJkkIIhhhhkkkkkkkkkkkh',
    'JJHkkkkJHHHkJHHHkkkkJJHHHHkkkkkkhkkkkkkkkkkkkHHHHHJJJkkIIhhhhhhhhhhhh..',
    '.JHkkkkJHHHHkJHHkkkkkJHHHHkkkkkkkhhkkkkkkkkkkkkHHHHHJJJkkIIhhhhhh......',
    '.JHkkkkJHHHHkJHHkkkkkJJHHHHkkkkkkkhhkkkkkkkkkkkkkkHHHHHJJkIIIhhhhhh....',
    '.JHkkkkkJHHHkJHHHkkkkkJHHHHHkkkkkhhhhkkkkkkkkkkkkkkkHHHHHJJkIIhhhhhh...',
    '.JHHkkkkJHHHkkJHHkkkkkkJHHHHkkkkkhJIhhhkkkkkkkkkkkkkkkHHHHHJJkIhhhhhh..',
    '.JJHkkkkJHHHkkJHHkkkkkkJJHHHHkkkIHHGGhhhhkkkkkkkkkkkkkkkkHHHJJkIhhhh...',
    '..JHkkkkJHHHHkJJHHkkkkkkJHHHHHkHHHHHGGhhhhhkkkkkkkkkkkkkkkkHHHJJhhh....',
    '...JkkkkJJHHHkkJHHkkkkkkkJHHHhkkHHHHHGGIhhhhhkkkkkkkkkkkkkkkkHHJJh.....',
    '....JkhhhJHHHkkJJHHkkkkkkkJhhhkkkHHHHHGGIIhhhhhkkkkkkkkkkkkkkkkHHJ.....',
    '........hJHHHkkkJHHkkkkkkkkhhkkkkkHHHHHHGGIhhhhhhkkkkkkkkkkkkkkkkHJ....',
    '........hGGHHHkkJJHHkkkkkkkkkkkkkkkHHHHHHGGIIhhhhhhhkkkkkkkkkkkkkkH....',
    '.........hGHHHkkkJHHkkkkkkkhkkkkkkkkHHHHHHGGGIIhhhhhhhhkkkkkkkkkkkkH...',
    '.........hGHHHkkkJJHHkkkkkkkhkkkkkkkkkHHHHHHGGIIIhhhhhhhhhhkkkkkkkhh...',
    '..........GGHHHkkkJHHHkkkkkkkhhkkkkkkkkHHHHHHGGkIIhhhhhhhhhhhhhhhh.....',
    '..........hGHHHkkkkJHHHkkkkkkkhhkkkkkkkkkHHHHHGGkkIhhhhhhhhhh..........',
    '...........GHHHHkkkJJHHkkkkkkkkhhkkkkkkkkkHHHHHGGkkIIhhhhhhh...........',
    '...........GGHHHkkkkJHHHkkkkkkkkkhkkkkkkkkkkHHHHGGkkIIhhhh.............',
    '............GHHHHkkkkJHHHkkkkkkkkhhhkkkkkkkkkkHHHHJkkIh................',
    '............GGHHHkkkkhJHHHkkkkkkkkhkhkkkkkkkkkkHHHJJkkI................',
    '.............GGHHkkkkhJJHHHkkkkkkkhkkhhkkkkkkkkkkHHJkkk................',
    '..............GGHHkkkhkJJHHHkkkkkkkhkkIhhkkkkkkkkkHJkhh................',
    '...............JJHkkhkkkJJHHHkkkkkkhkkIIhhhhkkkkkkkH...................',
    '................JJHhIkkhhhJHHHkkkkkkkkkI....hhhkkkhh...................',
    '..........................hJJHHkkkkkkkkI........h......................',
    '............................JJHHkkkhkkkk...............................',
    '..............................JJJHkhhhhh...............................'] },
  rear: { x: 86, y: -6, rows: [
    '...........................................................................hh...hh.........................',
    '.........................................................................hhhhh.hhhh........................',
    '.........................................................................kkkkkhkkkkk.......................',
    '...................................................................hhh..hHHHkkhHHkkk...hhh.................',
    '..................................................................hhhhhhhJHkkhhJHkkhhhhhhhhhhh.............',
    '.................................................................kkkkkhhhJJkkhhhJkkhhhhkkkkkhhh............',
    '.................................................................kkkkkhhhhJkhhhhJJhhhhhHHHkkhhhh...........',
    '................................................................hJHHkhkkkkkhhhhhhkkkkkkJJHkkhhhhh..........',
    '..............................................................hhhJHkkhkkkkkkkkkkkkkkkkkhJHkkhhhhh..........',
    '.............................................................hhhhJHkkhJHHkkkkkkkkJJHHkkhhJkkhhhhhh.........',
    '............................................................hhhhhJJkhhJHHkkJHHHkkhJHHkkhhhJkkkkhhhh........',
    '...........................................................hkkkkkkJhhhJGHkhJJHHkkhGGHkhhhhkkkkkkhhhh.......',
    '...........................................................hkkkkkhhhhhhGkkhhJHkkkhhGGkhhhhHHHkkkhhhhh......',
    '...........................................................JHHHkkkkkkkkGGhhhJJkkhhhhGJkkkkhJHHkkhhhhh......',
    '..........................................................hJJHkkkkkkkkkhhhhhhJkhhhhhkkkkkkkJJHkkhhhhh......',
    '........................................................HhhJJHkkHHHHkkhkkkkkkkJkkkkkHHHHkkkhJHkkkkkhh......',
    '.......................................................HhkkhGHkhJHHHkkkkkkkkkkkkkkkkJJHHkkhhhJkkkkkhh......',
    '.......................................................HkkkkGkhhhJHkkkHHHHkkkHHHHkkkhJHHkkhhhhJHHkkkh......',
    '......................................................JHHHHkhJhhhJHkkhhJHHkkkJJHHkkkhJJHkkkkkkJHHkkkhh.....',
    '......................................................JhJHHkkkkkkJHkkhhJHHkkkhJHHkkkhhJHkhkkkkJJHkkhkh.....',
    '.....................................................JHhJHHkhkkkkkJkhhhJJHkkhhJGHkkhhhhJkkkkkkhJHkkhkh.....',
    '....................................................JJHHJHkkhHHHHkkkkkkhJHkkhhhGHkkkkkkJHHHkkkhhJHkkkkh....',
    '....................................................JHHHGHkkhJHHkkhkkkkkJJkkkkkGGkkkkkkJJHHkkkkhJJkkkkh....',
    '...................................................JJHHkGGkkhJHHkkhkkkkkkJJkkkkkGJkkkkkhJHHkkkkkIkkkkkkh...',
    '...................................................JHHHkhGHkkJHHkkhJHHHkkkkkkkkkJJHHkkkhJJHkkhkkIkkkkkkh...',
    '..................................................JJHHHkJHHkkJHHkkhJHHHkkHHHHkkkhJHHkkkhkJHkkkkkIkkkkkkh...',
    '..................................................JHHHkJJHkkkJJkkHkJHHkkkJJHHkkkkJHHkkkkkhJkhkkkIkkkkkkhh..',
    '.................................................GGHHHkJHHkkkkJkHkkJJHkkkhJHHkkkhJJHkkkkkkhJkkkkIkkkkkkkh..',
    '................................................GGHHHkkJHHkkkJJJHkkhGHkkhkJHHkkkkkGGkkhkkkJHkkkkkIkkkkkkh..',
    '................................................GHHHkkJJHkkkkJHHHkkkGGkkkkJJHkkhkkGGkkkkkkJHHkkkkIkkkkkkh..',
    '...............................................GGHHHkkJHHkkkkJHHHkkJhGkkkkkJHkkkkkkGGkkkkkJHHkkkkIkkkkkkh..',
    '..............................................GGHHHkkkJHHkkkJHHHHkkJHGkkkkkJJkhkkkkIkkkkkkJHHkkkkIkkkkkkkh.',
    '.............................................GGHHHkkkJHHkkkkJHHHkkkJHHkkkkkJJJHkkkkIkkkkkkJJHkkkkIIkkkkkkh.',
    '............................................GGHHHkkkkJHHkkkkJHHHkkkJHHkkkkkJHHHkkkkIkkkkkkkJHkkkkkIkkkkkkh.',
    '............................................GHHHkkkkJHHkkkkJJHHHkkkJHkkkkkkJHHHkkkkIkkkkkkkJHkkkkkIkkkkkkh.',
    '...........................................GHHHHkkkJJHHkkkkJHHHHkkJJHkkkkkkJHHHkkkkIkkkkkkkJHHkkkkIkkkkkkh.',
    '..........................................GGHHHkkkkJHHkkkkkJHHHkkkJHHkkkkkkJHHHkkkkIkkkkkkkJHHkkkkIkkkkkkh.',
    '..........................................GHHHkkkkJHHkkkkkkJHHHkkkJHHkkkkkJJHHHkkkkIkkkkkkkJHHkkkkIIkkkkkh.',
    '.........................................GHHHkkkkJJHHkkkkkJHHHHkkkJHHkkkkkJJHHHkkkkIkkkkkkkJHHkkkkkIkkkkkh.',
    '.........................................JHHkkkkkJHHkkkkkkJHHHkkkkJHHkkkkkJHHHHkkkkIkkkkkkkJJHkkkkkIkkkkkh.',
    '........................................JHHkkkkkJHHkkkkkkJJHHHkkkJJHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkIkkkkh.',
    '.........................................HkkkkkJJHHkkkkkkJHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkIIkkkh.',
    '.........................................kkkkhhJHHkkkkkkJJHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkhhkk...',
    '..........................................hhhJJJHkkkkkkkJHHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkhhh....',
    '............................................JJJHHkkkkkkhJHHHkkkkJJHkkkkkkhJHHHkkkkkIkkkkkkkhJHkkkkkkhhh....',
    '...........................................JJJHHkkkkkkkGGHHHkkkkJHHkkkkkkhJHHHkkkkkIkkkkkkkhJHHkkkkkhkh....',
    '..........................................JJHJHkkkkkkkhGHHHkkkkkJHHkkkkkkhJHHHkkkkhIkkkkkkkhJHHkkkkkhkh....',
    '.........................................JJHHJHkkkkkkhGGHHHkkkkkJHHkkkkkkJJHHHkkkkhIkkkkkkkhJJHkkkkkhkkh...',
    '........................................JJHHJHkkkkkkhHGHHHkkkkkJHHkkkkkkhJJHHHkkkkhIkkkkkkkhkJHkkkkkhkkh...',
    '.......................................JJHHHJHkkkkkhHkGHHHkkkkkJHHkkkkkkhGHHHkkkkkhIkkkkkkkhkJHkkkkhkkkh...',
    '......................................GJHHHHkkkkkkhHHGGHHkkkkkhJHHkkkkkkhGHHHkkkkkhIkkkkkkkhkkJkkkkhkkkkh..',
    '....................................GGGHHHHkkkkkhhHHkGHHHkkkkkhJHkkkkkkkhGHHHkkkkkhIkkkkkkkhkkJHkkhkkkkkh..',
    '...................................GGHHHHHkkkJhHHHHkkGHHkkkkkhJJHkkkkkkhHGHHHkkkkkhIkkkkkkkhkkkhkhkkkkkkh..',
    '.................................GGGHHHHHkkkJJHHHHkkkGHHkkkkhhJHHkkkkkkhHGHHHkkkkkhIkkkkkkkhkkkhIkkkkkkkh..',
    '...............................GGGHHHHHHkkkJJHHHHHkkkJHkkkkkhkJHHkkkkkhhHGHHHkkkkhkIIkkkkkkhkkkhIkkkkkkkh..',
    '............................GGGGHHHHHHkkkkJJHHHHHkkkkJHkkkkhkkJHkkkkkkhJHGHHHkkkkhkkIkkkkkhkkkkkIkkkkkkkh..',
    '.........................GGGGHHHHHHHHkkkkJJHHHHHkkkkkJHkkkhkkkJHkkkkkkhHHGHHHkkkkhkkIkkkkkhkkkkkIIkkkkkkkh.',
    '....................GGGGGGHHHHHHHHHkkkkkJJHHHHHkkkkkJJkkhhkkkJJHkkkkkhJHHGHHkkkkhkkkIIkkkkhkkkkkhIkkkkkkkh.',
    '................GGGGGGHHHHHHHHHHHkkkkkkJJHHHHHkkkkkkJHHHHkkkkJJHkkkkhhJHHGGHkkkkhkkkkIkkkhkkkkkkhIkkkkkkkh.',
    '.............GGGGHHHHHHHHHHHHHkkkkkkkJJHHHHHHkkkkkkJJHHHHkkkkJJHkkkkhkJHHHJHkkkkhkkkkkIkhHkkkkkkhIkkkkkkkh.',
    '..........GGGGHHHHHHHHHHHHHkkkkkkkkkJJHHHHHHkkkkkkJJHHHHkkkkJHHJkkkhkJHHHHJHkkkhkkkkkkkhJHkkkkkkhIkkkkkkkh.',
    '........JGGHHHHHHHHHHHkkkkkkkkkkkkJJHHHHHHHkkkkkkkJHHHHHkkkkJHHkkhhkkJHHHHkHkkhhkkkkkkkhJHkkkkkkhIkkkkkkkh.',
    '.......JHHHHHHHHHkkkkkkkkkkkkkkkJJJHHHHHHkkkkkkkkJHHHHHkkkkJJHHkkkkkkJHHHkkkkhIkkkkkkkkhJHHkkkkkkIkkkkkkkh.',
    '......JHHHHHkkkkkkkkkkkkkkkkkkJJJHHHHHHHkkkkkkkkJJHHHHkkkkkJHHHkkkkkJJHHHkkkkIIkkkkkkkkhJHHkkkkkkIkkkkkkkh.',
    '.....JHkkkkkkkkkkkkkkkkkkkkGGGHHHHHHHHkkkkkkkkkGJHHHHkkkkkkJHHkkkkkkJHHHHkkkkIIkkkkkkkkhJHHkkkkkkIIkkkkkkh.',
    '.....hkkkkkkkkkkkkkkkkkGGGGGHHHHHHHHkkkkkkkkkkGGHHHHHkkkkkJHHHkkkkkkJHHHHkkkkIkkkkkkkkkhJHHkkkkkkIIkkkkkkh.',
    '......hkkkkkkkkkkkkGGGGGGHHHHHHHHHkkkkkkkkkkhGGHHHHHkkkkkkJHHkkkkkkkJHHHHkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '........hhhhhhhhGGGGGHHHHHHHHHHHkkkkkkkkkkkhGGHHHHHkkkkkkJJHHkkkkkkkJHHHkkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '............GGGGGHHHHHHHHHHHHHkkkkkkkkkkkhhGGHHHHHkkkkkkkJHHkkkkkkkJJHHHkkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '.........GGGGGHHHHHHHHHHHHkkkkkkkkkkkkkkhhGGHHHHHkkkkkkkJJHHkkkkkkkJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '.......GGGHHHHHHHHHHHHHkkkkkkkkkkkkkkkhhkGGHHHHHkkkkkkkhJHHkkkkkkkkJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '.....GGGHHHHHHHHHHHkkkkkkkkkkkkkkkkkhhkkGGHHHHHkkkkkkkhJJHHkkkkkkkhJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '...JJHHHHHHHHHkkkkkkkkkkkkkkkkkkkkhhkkGGGHHHHHkkkkkkkkhJHHkkkkkkkkhJHHHkkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '..JHHHHHHHkkkkkkkkkkkkkkkkkkkkkhhhkkkGGHHHHHHkkkkkkkkhJHHHkkkkkkkkJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    '.JHHHkkkkkkkkkkkkkkkkkkkkkkkhhhIkkkGGHHHHHHHkkkkkkkkhJJHHkkkkkkkkhJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    'JHkkkkkkkkkkkkkkkkkkkkkkhhhhIkkkkGGGHHHHHHkkkkkkkkkhkJHHHkkkkkkkhhJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    'hkkkkkkkkkkkkkkkkkkhhhhhIIkkkkkGGGHHHHHHHkkkkkkkkhhkJHHHkkkkkkkkhJJHHHkkkkkkIIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    '.hhkkkkkkkkkkhhhhhhhIIIkkkkkkGGGHHHHHHHkkkkkkkkkhhkJJHHkkkkkkkkhkJHHHHkkkkkhIkkkkkkkkkhkJHHkkkkkkhkIkkkkh..',
    '...hhhhhhhhhh....IIIkkkkkkGGGHHHHHHHHkkkkkkkkkkhhkJJHHHkkkkkkkkhkJHHHHkkkkkhIkkkkkkkkkhkJHHkkkkkkhkkIkhh...',
    '...............IIIkkkkkkGGGHHHHHHHHkkkkkkkkkkkhIkkJHHHkkkkkkkkhkJJHHHkkkkkkhIkkkkkkkkkhkJHHkkkkkkhkkkh.....',
    '..............IIkkkkkkGGGHHHHHHHHkkkkkkkkkkkhhIkkJHHHkkkkkkkkhhkJHHHHkkkkkhkIkkkkkkkkhkkJHHkkkkkkhkkkh.....',
    '.............IkkkkkkkGGHHHHHHHHkkkkkkkkkkkkhhIkJJHHHkkkkkkkkkhkkJHHHHkkkkkhkIkkkkkkkkhkJJHkkkkkkhkkkh......',
    '............IkkkkkkGGGHHHHHHHkkkkkkkkkkkkhhIIkJJHHHkkkkkkkkkhkkJHHHHkkkkkkhkIkkkkkkkkhkJHHkkkkkkhkkh.......',
    '...........IkkkkkkGGHHHHHHkkkkkkkkkkkkkhhIIkkJJHHHkkkkkkkkkhkkkJHHHHkkkkkhkIkkkkkkkkkhkJHHkkkkkkhkh........',
    '...........hkkkkkJGHHHHHkkkkkkkkkkkkkhhIIkkkJJHHHkkkkkkkkkhhkkJJHHHkkkkkkhkIkkkkkkkkkhkJHHkkkkkkh..........',
    '............hhhJJHHHHHkkkkkkkkkkkkkhhIIkkkkJHHHHkkkkkkkkkkhkkkGHHHHkkkkkkhkIkkkkkkkkhhkJHHkkkkkh...........',
    '...............JHHHkkkkkkkkkkkkkkhhIkkkkkJJHHHHkkkkkkkkkkhkkkGGHHHkkkkkkhkIIkkkkkkkkhkkJHHkkkkkh...........',
    '...............HHkkkkkkkkkkkkkhhhIkkkkkkJJHHHkkkkkkkkkkkhkkkkGHHHHkkkkkkhkIkkkkkkkkkhkkkJkkkkkh............',
    '..............Hkkkkkkkkkkkkhhh.IIkkkkkkJJHHHkkkkkkkkkkkhkkkkGHHHHkkkkkkhkkIkkkkkkkkkhkkkJkkkkhh............',
    '..............hkkkkkkkkhhhh...IkkkkkkkJJHHHkkkkkkkkkkkhkkkkGGHHHHkkkkkkhkIIkkkkkkkkhkkkkhJkkhh.............',
    '................hhhhhhh......IkkkkkkkJJHHkkkkkkkkkkkhhkkkkkGHHHHkkkkkkhkkIkkkkkkkkkhkkkkh..................',
    '.............................kkkkkkkJJHHkkkkkkkkkkkhhkkkkkGHHHHkkkkkkkhkkIkkkkkkkkkhkkkh...................',
    '............................kkkkkkkkJHHkkkkkkkkkkkhkkkkkkGGHHHHkkkkkkhkkkIkkkkkkkkhkkkh....................',
    '............................hkkkkkkJHHkkkkkkkkkkhhkkkkkkkGHHHHkkkkkkhhkkkIkkkkkkkkh........................',
    '..............................hhhhhJHkkkkkkkkkkhhkkkkkkkGGHHHkkkkkkkhkkkkIkkkkkkkh.........................',
    '...................................HkkkkkkkkkhhIkkkkkkkkGHHHHkkkkkkhkkkkkIkkkkkkhh.........................',
    '...................................kkkkkkkkhh..IkkkkkkkGGHHHkkkkkkhkkkkkkkkkkkkhh..........................',
    '...................................hhkkkhhh....kkkkkkkkGHHHkkkkkkhhkkkkkhh.kkkh............................',
    '......................................h........kkkkkkkhJHHkkkkkkhh.kkkkhh..................................',
    '...............................................hhkkhhh.JHHkkkkkhh...hhh....................................',
    '.......................................................JHkkkkkhh...........................................',
    '........................................................kkkkhh.............................................',
    '.........................................................hhh...............................................'] },
  back: { x: 89, y: -7, rows: [
    '...........................................................................hh...hh.........................',
    '.........................................................................hhhhh.hhhh........................',
    '.........................................................................kkkkkhkkkkk.......................',
    '...................................................................hhh..hHHHkkhHHkkk...hhh.................',
    '..................................................................hhhhhhhJHkkhhJHkkhhhhhhhhhhh.............',
    '.................................................................kkkkkhhhJJkkhhhJkkhhhhkkkkkhhh............',
    '.................................................................kkkkkhhhhJkhhhhJJhhhhhHHHkkhhhh...........',
    '................................................................hJHHkhkkkkkhhhhhhkkkkkkJJHkkhhhhh..........',
    '..............................................................hhhJHkkhkkkkkkkkkkkkkkkkkhJHkkhhhhh..........',
    '.............................................................hhhhJHkkhJHHkkkkkkkkJJHHkkhhJkkhhhhhh.........',
    '............................................................hhhhhJJkhhJHHkkJHHHkkhJHHkkhhhJkkkkhhhh........',
    '...........................................................hkkkkkkJhhhJGHkhJJHHkkhGGHkhhhhkkkkkkhhhh.......',
    '...........................................................hkkkkkhhhhhhGkkhhJHkkkhhGGkhhhhHHHkkkhhhhh......',
    '...........................................................JHHHkkkkkkkkGGhhhJJkkhhhhGJkkkkhJHHkkhhhhh......',
    '..........................................................hJJHkkkkkkkkkhhhhhhJkhhhhhkkkkkkkJJHkkhhhhh......',
    '........................................................HhhJJHkkHHHHkkhkkkkkkkJkkkkkHHHHkkkhJHkkkkkhh......',
    '.......................................................HhkkhGHkhJHHHkkkkkkkkkkkkkkkkJJHHkkhhhJkkkkkhh......',
    '.......................................................HkkkkGkhhhJHkkkHHHHkkkHHHHkkkhJHHkkhhhhJHHkkkh......',
    '......................................................JHHHHkhJhhhJHkkhhJHHkkkJJHHkkkhJJHkkkkkkJHHkkkhh.....',
    '......................................................JhJHHkkkkkkJHkkhhJHHkkkhJHHkkkhhJHkhkkkkJJHkkhkh.....',
    '.....................................................JHhJHHkhkkkkkJkhhhJJHkkhhJGHkkhhhhJkkkkkkhJHkkhkh.....',
    '....................................................JJHHJHkkhHHHHkkkkkkhJHkkhhhGHkkkkkkJHHHkkkhhJHkkkkh....',
    '....................................................JHHHGHkkhJHHkkhkkkkkJJkkkkkGGkkkkkkJJHHkkkkhJJkkkkh....',
    '...................................................JJHHkGGkkhJHHkkhkkkkkkJJkkkkkGJkkkkkhJHHkkkkkIkkkkkkh...',
    '...................................................JHHHkhGHkkJHHkkhJHHHkkkkkkkkkJJHHkkkhJJHkkhkkIkkkkkkh...',
    '..................................................JJHHHkJHHkkJHHkkhJHHHkkHHHHkkkhJHHkkkhkJHkkkkkIkkkkkkh...',
    '..................................................JHHHkJJHkkkJJkkHkJHHkkkJJHHkkkkJHHkkkkkhJkhkkkIkkkkkkhh..',
    '.................................................GGHHHkJHHkkkkJkHkkJJHkkkhJHHkkkhJJHkkkkkkhJkkkkIkkkkkkkh..',
    '................................................GGHHHkkJHHkkkJJJHkkhGHkkhkJHHkkkkkGGkkhkkkJHkkkkkIkkkkkkh..',
    '................................................GHHHkkJJHkkkkJHHHkkkGGkkkkJJHkkhkkGGkkkkkkJHHkkkkIkkkkkkh..',
    '...............................................GGHHHkkJHHkkkkJHHHkkJhGkkkkkJHkkkkkkGGkkkkkJHHkkkkIkkkkkkh..',
    '..............................................GGHHHkkkJHHkkkJHHHHkkJHGkkkkkJJkhkkkkIkkkkkkJHHkkkkIkkkkkkkh.',
    '.............................................GGHHHkkkJHHkkkkJHHHkkkJHHkkkkkJJJHkkkkIkkkkkkJJHkkkkIIkkkkkkh.',
    '............................................GGHHHkkkkJHHkkkkJHHHkkkJHHkkkkkJHHHkkkkIkkkkkkkJHkkkkkIkkkkkkh.',
    '............................................GHHHkkkkJHHkkkkJJHHHkkkJHkkkkkkJHHHkkkkIkkkkkkkJHkkkkkIkkkkkkh.',
    '...........................................GHHHHkkkJJHHkkkkJHHHHkkJJHkkkkkkJHHHkkkkIkkkkkkkJHHkkkkIkkkkkkh.',
    '..........................................GGHHHkkkkJHHkkkkkJHHHkkkJHHkkkkkkJHHHkkkkIkkkkkkkJHHkkkkIkkkkkkh.',
    '..........................................GHHHkkkkJHHkkkkkkJHHHkkkJHHkkkkkJJHHHkkkkIkkkkkkkJHHkkkkIIkkkkkh.',
    '.........................................GHHHkkkkJJHHkkkkkJHHHHkkkJHHkkkkkJJHHHkkkkIkkkkkkkJHHkkkkkIkkkkkh.',
    '.........................................JHHkkkkkJHHkkkkkkJHHHkkkkJHHkkkkkJHHHHkkkkIkkkkkkkJJHkkkkkIkkkkkh.',
    '........................................JHHkkkkkJHHkkkkkkJJHHHkkkJJHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkIkkkkh.',
    '.........................................HkkkkkJJHHkkkkkkJHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkIIkkkh.',
    '.........................................kkkkhhJHHkkkkkkJJHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkhhkk...',
    '..........................................hhhJJJHkkkkkkkJHHHHkkkkJHHkkkkkkJHHHkkkkkIkkkkkkkhJHkkkkkkhhh....',
    '............................................JJJHHkkkkkkhJHHHkkkkJJHkkkkkkhJHHHkkkkkIkkkkkkkhJHkkkkkkhhh....',
    '...........................................JJJHHkkkkkkkGGHHHkkkkJHHkkkkkkhJHHHkkkkkIkkkkkkkhJHHkkkkkhkh....',
    '..........................................JJHJHkkkkkkkhGHHHkkkkkJHHkkkkkkhJHHHkkkkhIkkkkkkkhJHHkkkkkhkh....',
    '.........................................JJHHJHkkkkkkhGGHHHkkkkkJHHkkkkkkJJHHHkkkkhIkkkkkkkhJJHkkkkkhkkh...',
    '........................................JJHHJHkkkkkkhHGHHHkkkkkJHHkkkkkkhJJHHHkkkkhIkkkkkkkhkJHkkkkkhkkh...',
    '.......................................JJHHHJHkkkkkhHkGHHHkkkkkJHHkkkkkkhGHHHkkkkkhIkkkkkkkhkJHkkkkhkkkh...',
    '......................................GJHHHHkkkkkkhHHGGHHkkkkkhJHHkkkkkkhGHHHkkkkkhIkkkkkkkhkkJkkkkhkkkkh..',
    '....................................GGGHHHHkkkkkhhHHkGHHHkkkkkhJHkkkkkkkhGHHHkkkkkhIkkkkkkkhkkJHkkhkkkkkh..',
    '...................................GGHHHHHkkkJhHHHHkkGHHkkkkkhJJHkkkkkkhHGHHHkkkkkhIkkkkkkkhkkkhkhkkkkkkh..',
    '.................................GGGHHHHHkkkJJHHHHkkkGHHkkkkhhJHHkkkkkkhHGHHHkkkkkhIkkkkkkkhkkkhIkkkkkkkh..',
    '...............................GGGHHHHHHkkkJJHHHHHkkkJHkkkkkhkJHHkkkkkhhHGHHHkkkkhkIIkkkkkkhkkkhIkkkkkkkh..',
    '............................GGGGHHHHHHkkkkJJHHHHHkkkkJHkkkkhkkJHkkkkkkhJHGHHHkkkkhkkIkkkkkhkkkkkIkkkkkkkh..',
    '.........................GGGGHHHHHHHHkkkkJJHHHHHkkkkkJHkkkhkkkJHkkkkkkhHHGHHHkkkkhkkIkkkkkhkkkkkIIkkkkkkkh.',
    '....................GGGGGGHHHHHHHHHkkkkkJJHHHHHkkkkkJJkkhhkkkJJHkkkkkhJHHGHHkkkkhkkkIIkkkkhkkkkkhIkkkkkkkh.',
    '................GGGGGGHHHHHHHHHHHkkkkkkJJHHHHHkkkkkkJHHHHkkkkJJHkkkkhhJHHGGHkkkkhkkkkIkkkhkkkkkkhIkkkkkkkh.',
    '.............GGGGHHHHHHHHHHHHHkkkkkkkJJHHHHHHkkkkkkJJHHHHkkkkJJHkkkkhkJHHHJHkkkkhkkkkkIkhHkkkkkkhIkkkkkkkh.',
    '..........GGGGHHHHHHHHHHHHHkkkkkkkkkJJHHHHHHkkkkkkJJHHHHkkkkJHHJkkkhkJHHHHJHkkkhkkkkkkkhJHkkkkkkhIkkkkkkkh.',
    '........JGGHHHHHHHHHHHkkkkkkkkkkkkJJHHHHHHHkkkkkkkJHHHHHkkkkJHHkkhhkkJHHHHkHkkhhkkkkkkkhJHkkkkkkhIkkkkkkkh.',
    '.......JHHHHHHHHHkkkkkkkkkkkkkkkJJJHHHHHHkkkkkkkkJHHHHHkkkkJJHHkkkkkkJHHHkkkkhIkkkkkkkkhJHHkkkkkkIkkkkkkkh.',
    '......JHHHHHkkkkkkkkkkkkkkkkkkJJJHHHHHHHkkkkkkkkJJHHHHkkkkkJHHHkkkkkJJHHHkkkkIIkkkkkkkkhJHHkkkkkkIkkkkkkkh.',
    '.....JHkkkkkkkkkkkkkkkkkkkkGGGHHHHHHHHkkkkkkkkkGJHHHHkkkkkkJHHkkkkkkJHHHHkkkkIIkkkkkkkkhJHHkkkkkkIIkkkkkkh.',
    '.....hkkkkkkkkkkkkkkkkkGGGGGHHHHHHHHkkkkkkkkkkGGHHHHHkkkkkJHHHkkkkkkJHHHHkkkkIkkkkkkkkkhJHHkkkkkkIIkkkkkkh.',
    '......hkkkkkkkkkkkkGGGGGGHHHHHHHHHkkkkkkkkkkhGGHHHHHkkkkkkJHHkkkkkkkJHHHHkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '........hhhhhhhhGGGGGHHHHHHHHHHHkkkkkkkkkkkhGGHHHHHkkkkkkJJHHkkkkkkkJHHHkkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '............GGGGGHHHHHHHHHHHHHkkkkkkkkkkkhhGGHHHHHkkkkkkkJHHkkkkkkkJJHHHkkkkkIkkkkkkkkkhJHHkkkkkkhIkkkkkkkh',
    '.........GGGGGHHHHHHHHHHHHkkkkkkkkkkkkkkhhGGHHHHHkkkkkkkJJHHkkkkkkkJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '.......GGGHHHHHHHHHHHHHkkkkkkkkkkkkkkkhhkGGHHHHHkkkkkkkhJHHkkkkkkkkJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '.....GGGHHHHHHHHHHHkkkkkkkkkkkkkkkkkhhkkGGHHHHHkkkkkkkhJJHHkkkkkkkhJHHHHkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '...JJHHHHHHHHHkkkkkkkkkkkkkkkkkkkkhhkkGGGHHHHHkkkkkkkkhJHHkkkkkkkkhJHHHkkkkkkIkkkkkkkkhkJHHkkkkkkhIkkkkkkkh',
    '..JHHHHHHHkkkkkkkkkkkkkkkkkkkkkhhhkkkGGHHHHHHkkkkkkkkhJHHHkkkkkkkkJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    '.JHHHkkkkkkkkkkkkkkkkkkkkkkkhhhIkkkGGHHHHHHHkkkkkkkkhJJHHkkkkkkkkhJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    'JHkkkkkkkkkkkkkkkkkkkkkkhhhhIkkkkGGGHHHHHHkkkkkkkkkhkJHHHkkkkkkkhhJHHHHkkkkkhIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    'hkkkkkkkkkkkkkkkkkkhhhhhIIkkkkkGGGHHHHHHHkkkkkkkkhhkJHHHkkkkkkkkhJJHHHkkkkkkIIkkkkkkkkhkJHHkkkkkkhIkkkkkkh.',
    '.hhkkkkkkkkkkhhhhhhhIIIkkkkkkGGGHHHHHHHkkkkkkkkkhhkJJHHkkkkkkkkhkJHHHHkkkkkhIkkkkkkkkkhkJHHkkkkkkhkIkkkkh..',
    '...hhhhhhhhhh....IIIkkkkkkGGGHHHHHHHHkkkkkkkkkkhhkJJHHHkkkkkkkkhkJHHHHkkkkkhIkkkkkkkkkhkJHHkkkkkkhkkIkhh...',
    '...............IIIkkkkkkGGGHHHHHHHHkkkkkkkkkkkhIkkJHHHkkkkkkkkhkJJHHHkkkkkkhIkkkkkkkkkhkJHHkkkkkkhkkkh.....',
    '..............IIkkkkkkGGGHHHHHHHHkkkkkkkkkkkhhIkkJHHHkkkkkkkkhhkJHHHHkkkkkhkIkkkkkkkkhkkJHHkkkkkkhkkkh.....',
    '.............IkkkkkkkGGHHHHHHHHkkkkkkkkkkkkhhIkJJHHHkkkkkkkkkhkkJHHHHkkkkkhkIkkkkkkkkhkJJHkkkkkkhkkkh......',
    '............IkkkkkkGGGHHHHHHHkkkkkkkkkkkkhhIIkJJHHHkkkkkkkkkhkkJHHHHkkkkkkhkIkkkkkkkkhkJHHkkkkkkhkkh.......',
    '...........IkkkkkkGGHHHHHHkkkkkkkkkkkkkhhIIkkJJHHHkkkkkkkkkhkkkJHHHHkkkkkhkIkkkkkkkkkhkJHHkkkkkkhkh........',
    '...........hkkkkkJGHHHHHkkkkkkkkkkkkkhhIIkkkJJHHHkkkkkkkkkhhkkJJHHHkkkkkkhkIkkkkkkkkkhkJHHkkkkkkh..........',
    '............hhhJJHHHHHkkkkkkkkkkkkkhhIIkkkkJHHHHkkkkkkkkkkhkkkGHHHHkkkkkkhkIkkkkkkkkhhkJHHkkkkkh...........',
    '...............JHHHkkkkkkkkkkkkkkhhIkkkkkJJHHHHkkkkkkkkkkhkkkGGHHHkkkkkkhkIIkkkkkkkkhkkJHHkkkkkh...........',
    '...............HHkkkkkkkkkkkkkhhhIkkkkkkJJHHHkkkkkkkkkkkhkkkkGHHHHkkkkkkhkIkkkkkkkkkhkkkJkkkkkh............',
    '..............Hkkkkkkkkkkkkhhh.IIkkkkkkJJHHHkkkkkkkkkkkhkkkkGHHHHkkkkkkhkkIkkkkkkkkkhkkkJkkkkhh............',
    '..............hkkkkkkkkhhhh...IkkkkkkkJJHHHkkkkkkkkkkkhkkkkGGHHHHkkkkkkhkIIkkkkkkkkhkkkkhJkkhh.............',
    '................hhhhhhh......IkkkkkkkJJHHkkkkkkkkkkkhhkkkkkGHHHHkkkkkkhkkIkkkkkkkkkhkkkkh..................',
    '.............................kkkkkkkJJHHkkkkkkkkkkkhhkkkkkGHHHHkkkkkkkhkkIkkkkkkkkkhkkkh...................',
    '............................kkkkkkkkJHHkkkkkkkkkkkhkkkkkkGGHHHHkkkkkkhkkkIkkkkkkkkhkkkh....................',
    '............................hkkkkkkJHHkkkkkkkkkkhhkkkkkkkGHHHHkkkkkkhhkkkIkkkkkkkkh........................',
    '..............................hhhhhJHkkkkkkkkkkhhkkkkkkkGGHHHkkkkkkkhkkkkIkkkkkkkh.........................',
    '...................................HkkkkkkkkkhhIkkkkkkkkGHHHHkkkkkkhkkkkkIkkkkkkhh.........................',
    '...................................kkkkkkkkhh..IkkkkkkkGGHHHkkkkkkhkkkkkkkkkkkkhh..........................',
    '...................................hhkkkhhh....kkkkkkkkGHHHkkkkkkhhkkkkkhh.kkkh............................',
    '......................................h........kkkkkkkhJHHkkkkkkhh.kkkkhh..................................',
    '...............................................hhkkhhh.JHHkkkkkhh...hhh....................................',
    '.......................................................JHkkkkkhh...........................................',
    '........................................................kkkkhh.............................................',
    '.........................................................hhh...............................................'] },
};
const FAR: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: 21, y: -18, rows: [
    '.........H.........',
    '.........HHk.......',
    '........HHkkh......',
    '.......HHHkHHkk....',
    '.......HHkHHkkHHkk.',
    '......JHHkHHkkHHkk.',
    '......JHHkHHkkHHkk.',
    '.....JHHkHHHkHHkkk.',
    '.....JHHkHHkkHHkkkh',
    '.....JHHJHHkkHHkkkh',
    '....JHHkJHHkHHHkkkh',
    '....JHHkJHHkJHHkkkh',
    '....JHHkJHHkJHHkkkh',
    '...JHHHJJHHkJHHkkkh',
    '...JHHkJHHkkJHHkkkh',
    '...JHHkJHHkkJHHkkkh',
    '..JJHHkJHHkkJHHkkkh',
    '..JHHHkJHHkkJHHkkkh',
    '..JHHkkJHHkJJHkkkkh',
    '..JHHkJHHHkJJHkkkkh',
    '..JHHkJHHHkJHHkkkkh',
    '.JHHHkJHHkkJHHkkkkh',
    '.JHHHkJHHkkJHHkkkkh',
    '.JHHkkJHHkkJHHkkkkh',
    '.JHHkkJHHkkJHHkkkkh',
    '.JHHkkJHHkkJHHkkkkh',
    '.JHHkJJHHkkJHHkkkkh',
    'JJHHkJHHHkkJHHkkkkh',
    'JHHHkJHHHkkJHHkkkkh',
    'JHHHkJHHHkkJHHkkkkh',
    'GHHHkJHHHkkJHHkkkkh',
    'GHHHkJHHHkkJHHkkkkh',
    'GHHkkJHHHkkJHHkkkkh',
    'GHHkkJHHkkkJHHkkkkh',
    'GHHkkJHHkkkJHHkkkkh',
    'GHHkkJHHkkkJHHkkkkh',
    'GGHkkJHHkkkJHHkkkkh',
    '.GHkkJHHkkkJHHkkkkh',
    '.JHkkJHHkkkJHHkkkkh',
    '..JkkJHHkkkJHHkkkkh',
    '...HhJHHkkkJHHkkkkh',
    '.....JHHkkkJHHkkkkh',
    '.....JHHkkkJHHkkkkh',
    '.....JHHHkkJHHkkkkh',
    '.....JHHHkkJHHkkkkh',
    '.....JJHHkkJHHkkkkh',
    '......JHHkkJHHkkkkh',
    '......JHHkkJHHkkkkh',
    '......JHHkkJHHkkkkh',
    '.......JHkkJHHHkkkh',
    '.......JHkkJJHHkkkh',
    '.........k..JHHkkkh',
    '............JHHkkkh',
    '............JHHkkkh',
    '............JJHkkkh',
    '.............JHkkk.',
    '.............JHkkh.',
    '..............Jkk..',
    '...............Hh..'] },
};
const PLUMES: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: 21, y: 22, rows: [
    '.........................JJ.....................',
    '.........................J......GG..............',
    '........................Jk.....GG...............',
    '.....................G.JJk....GGk...............',
    '................G...Gk.JHk...GGkk...............',
    '................G...GkJJHk...GHk.......J........',
    '...............Gkk.GHkJHkk..GHkk.....JJ.........',
    '...............GHk.GHkkHkk.JHHkk....JJk.........',
    '...............GHkJHHkkHkk.JHkkk..JJHk..........',
    '...............JHkJHHkkHkkJHHkkk.JJHkk..........',
    '............J..JHkJHkkkkkkJHkkk.JHHkk...........',
    '............Jk.JHkJHkkkkkJHHkkkJHHkkk...........',
    '............Jkk.JSSTkkHkkJHkkkJHHkkk.....GGG....',
    '............JHkkWSSTTkkkkHkkkJJHkkkk..GGGkk.....',
    '............JJHkWSSTTkkkJHkkkJHHkkk.JGGHkk......',
    '.............JJkWSSUkkkkHkkkJHkkkkJJHHHkk.......',
    '..............JJWSSTkkkHkkkJHkkkkJJHHkkk........',
    '..............hhWWSThhHHkkJHkkkkJHHHkkk.........',
    '..............hhhWSThhhkkHHkkkJJHHkkkk..JJJJJ...',
    '..............hhhWShhhhhHHkkkJHHkkkkkJJJHHk.....',
    '..............hhhSShhhhhhkkkJHkkkkkJHHHHkk......',
    '..............h...S..hhhhhHHkkkkkJHHHkkkk.......',
    '..................S....hhhhkkkkJHHHkkkkk........',
    '..................S.....hhkhHHHHkkkkkk..........',
    '.........................hhhkkkkkkkkJJJJ........',
    '..........................hhkkHHJHHHHHHHJJ......',
    '..........................hhhhkkkkkkkkkkk.......',
    '..........................hhhhhkkkkkkkk.........',
    '...........................hhhh.................',
    '...........................hhh..................',
    '............................h...................',
    '...............hh.........hhhh..................',
    '.........hhhhhhhhhhh.....hhhkkkhhh..............',
    '.......hhhhhhhhhhhhhhhhhhhhhkkkhhhhh............',
    '......hkkkkkhhhkkkkkkhhhhhhHHkkhkkkkh...........',
    '......kkkkkkhhhkkkkkkhhhhhhJHkkHHHkkk...........',
    '....hhHHHHkkkhhJJHHkkhhhhhhJJkkJJHkkk...........',
    '...hhhJHHHkkkkkkJHHkkhhhhhhkJJkhJHHkhhhh........',
    '..hhhhJJHkkkkkkkGGHkhkkkkhhHkkkhkGGkhhhhh.......',
    '.kkkkkhGHkkhHHHkkGGkkkkkkhHHkkkkkkGGkkhhhh......',
    '.kkkkkkGGkhhJHHkkkGJHHkkkhHHkkkJHHHkkkkkkkk.....',
    'hJHHkkkhGGhhhJHkkkhJHHkkhhGHkkhhJHHkkkkkkkkh....',
    'hJHHkkhkkkkkkGGkkhhJHHkkhkGGkkhhJJHkkhJHHkkk....',
    '.JHkkhhkkkkkkhGkkkkhJHkhkkkGGhhhhGGkkhJJHkkkh...',
    '.GHkk.hJHHHkkhGGkkkkJHkHkkkhkkkkkkGGkkkJHHkkhh..',
    '.GGk...JHHkkkh.HHHHkkJHHkkkhkkkkkkkGJkkkJHkkkkh.',
    '..J....JHHkkk..JJHHkkhHHkkkHHHHkkkHHHHkkkJkhkkk.',
    '.......hJHkk....JHHkkhJHkkhJHHHkkkJJHHkkkhHHkkkh',
    '........JHkh....GGHkh.JHkkhJJHHkkhhJHHkkkJHHHkkh',
    '........JJk.....hGHk..hJkhhhJHHkkhkJJHkkkhJHHkkh',
    '.........J.......GGh..hJJkkkGGHkkkkkGGHkhhhJHkkh',
    '..................G...kkkkkkkGGkhkkkhGGk...JJHk.',
    '......................kkkkkkkhGGHkkk..GG....JJk.',
    '......................HHHHkkkhJHHkkh..........J.',
    '......................hJHHkkkhJHHkkh............',
    '......................hJHHkkkhhJHkk.............',
    '.......................JHHkkkhhhJk..............',
    '.......................hJHkkhh...J..............',
    '........................JHkk....................',
    '........................hJkh....................',
    '.........................JJ.....................'] },
  side: { x: 12, y: 23, rows: [
    '...............G.......J............',
    '...............G......J.............',
    '..............GHk....Jk.............',
    '..........J...Gkk...JHk.............',
    '..........J..GHkk..JHkk......G......',
    '.........JHk.JHkk.JHHkk....GG.......',
    '.........JHkJHHkk.JHkkk...GHk.......',
    '.........JHkJHHkkJHHkk..GGHk........',
    '.........JHkkHkkkJHkkk.JGHkk........',
    '.........JHkkHkkkHHkkkJHHkkk........',
    '.........JHkkHkkJHkkkJHHkkk.........',
    '.........JHkkkkkHHkkJJHHkkk.....JJ..',
    '.........JHkHkkJHkkkJHHkkk...JJJk...',
    '.....WWWWWWSSkkHkkkJHHkkk.JJJHHk....',
    '...WWWWWWSSSkkJHkkJHHkkkhJJHHkk.....',
    '..WWWSSSSSSSkkHkkJHHkkkJJHHHkkk.....',
    '.WWSSUSSSTTTkHkkHHkkkkJJHHkkkk......',
    '.WSSUTTTTTTThhkkHkkkhJHHHkkkk.......',
    'WSSTTTTTThhhhhhHkkkJJHHkkkkk..GGGGGG',
    'SSSTT..hhhhhhhhhkHHHHkkkkkhJJJHHHkk.',
    'SSTT........hhhhhHHkkkkkJJJHHHkkk...',
    'ST...........hhhhkkkkJJJHHHHkkkk....',
    'ST............hhhkhHHJHHHkkkkkk.....',
    'S.............hhhhHHHkkkkkkkk.......',
    'S..............hhhkkkkkkkhhJJJ......',
    '...............hhhhhhJJJJJJHHHJJJJ..',
    '...............hhhhHHHHHHHHkkkkk....',
    '...............hhhhkkkkkkkkkkk......',
    '...............hhhHHkkkkkkkk........',
    '...............hhhkkHHHHJJJJ........',
    '...............hhhhkkkkkkHHJJ.......',
    '................hhhhhkkkkkkkkJ......',
    '.......hhhhhhhhhhhhhhhh.............',
    '.....hhhhhhhhhhhhhhhhhhhhh..........',
    '....hhhhhhhhhhhhhhhhhhhhhhh.........',
    '....hhhhhhhhhhhhkkkkkkhhhhh.........',
    '....hhhhhhkkkkkkkkkkkhkkkkkh........',
    '....kkkkkkkkkkkkHHHHkkkkkkkkh.......',
    '....HHHHkkJHHkkkhJHHkkJHHkkkh.......',
    '...hJJHkkkJJHkkhhJJHkkhJHkkkhh......',
    '...hhJHkkhhGGkkhhhJHkhhJJHkhhh......',
    '..hhhGGkkhhhGkhhhhhJkhhhJJkhhhh.....',
    '.hkkkkGGkkkkhGkkkkhkkkkkhJJkkkk.....',
    '.hkkkkkkkkkkhkkkkkkkkkkkkkkkkkkh....',
    '.HHHHkHHHHkkhJHHkkkHHHHkkHHHHkkh....',
    '.hJHHkJJHHkkkJHHkkkhJHHkkhJHHkkh....',
    '..JHkkhJHHkkhhJHkkkkJHHkkhJHHkkhh...',
    '..GGkkhJGHkkhhGGkkkkhJHkkhhJHkkkkh..',
    '...GkhhhGHkhkkkGkkHkkJJkkkkJJkkkkk..',
    '...kkkkkGGkkkkkhGHHkkhJkkkkhJkkkkk..',
    '...kkkkkkGJHHkkkJHHkkhkkkkkhJHHkkkh.',
    '...HHHHkkhJHHkkhhJHkkhHHHHkkJHHkkk..',
    '...JJHHkkhJHHkkhhGGkkhJHHHkkhJHHkk..',
    '...hJHHkkhhJHkhhhhGGkhhJHHkkkJHHkk..',
    '....JHHkkhhJJkhhhhhGhhhJHHkkhhJHkh..',
    '....hJHkhhhhhhhhh....hhJJHkkhhJJk...',
    '.....Jkhhhh...........hhJHkkhhhJJ...',
    '......J................hhJkhhhh.....',
    '........................hhJhh.......',
    '.........................hh.........'] },
  back: { x: 12, y: 23, rows: [
    '...............G.......J............',
    '...............G......J.............',
    '..............GHk....Jk.............',
    '..........J...Gkk...JHk.............',
    '..........J..GHkk..JHkk......G......',
    '.........JHk.JHkk.JHHkk....GG.......',
    '.........JHkJHHkk.JHkkk...GHk.......',
    '.........JHkJHHkkJHHkk..GGHk........',
    '.........JHkkHkkkJHkkk.JGHkk........',
    '.........JHkkHkkkHHkkkJHHkkk........',
    '.........JHkkHkkJHkkkJHHkkk.........',
    '.........JHkkkkkHHkkJJHHkkk.....JJ..',
    '.........JHkHkkJHkkkJHHkkk...JJJk...',
    '.....WWWWWWSSkkHkkkJHHkkk.JJJHHk....',
    '...WWWWWWSSSkkJHkkJHHkkkhJJHHkk.....',
    '..WWWSSSSSSSkkHkkJHHkkkJJHHHkkk.....',
    '.WWSSUSSSTTTkHkkHHkkkkJJHHkkkk......',
    '.WSSUTTTTTTThhkkHkkkhJHHHkkkk.......',
    'WSSTTTTTThhhhhhHkkkJJHHkkkkk..GGGGGG',
    'SSSTT..hhhhhhhhhkHHHHkkkkkhJJJHHHkk.',
    'SSTT........hhhhhHHkkkkkJJJHHHkkk...',
    'ST...........hhhhkkkkJJJHHHHkkkk....',
    'ST............hhhkhHHJHHHkkkkkk.....',
    'S.............hhhhHHHkkkkkkkk.......',
    'S..............hhhkkkkkkkhhJJJ......',
    '...............hhhhhhJJJJJJHHHJJJJ..',
    '...............hhhhHHHHHHHHkkkkk....',
    '...............hhhhkkkkkkkkkkk......',
    '...............hhhHHkkkkkkkk........',
    '...............hhhkkHHHHJJJJ........',
    '...............hhhhkkkkkkHHJJ.......',
    '..................hhhkkkkkkkkJ......',
    '...........hhh......................',
    '..........hhhhh.hhh.................',
    '..........kkkkkhhhhhh...............',
    '..........kkkkkkkkkkk...............',
    '..........JJHkkkHHHkkh..............',
    '...........JHHkhhJHkkh..............',
    '............GGkhhhJHk...............',
    '............hGGkkkhJk...............',
    '............hkkkkkkhh...............',
    '............hHHHkkkhhh..............',
    '.............JHHkkkhhhh.............',
    '.............hJHHkkkkkkk............',
    '..............JHHkkkkkkk............',
    '...............JHkhHHkkk............',
    '...............hJkJJHkkk............',
    '.................J.JHHkh............',
    '...................hJHk.............',
    '....................hJk.............'] },
  swing: { x: 22, y: 24, rows: [
    '.........................JJ..................',
    '.........................J......GG...........',
    '........................Jk.....GG............',
    '.....................G.JJk....GGk............',
    '................G...Gk.JHk...GGkk............',
    '................G...GkJJHk...GHk.......J.....',
    '...............Gkk.GHkJHkk..GHkk.....JJ......',
    '...............GHk.GHkkHkk.JHHkk....JJk......',
    '...............GHkJHHkkHkk.JHkkk..JJHk.......',
    '...............JHkJHHkkHkkJHHkkk.JJHkk.......',
    '............J..JHkJHkkkkkkJHkkk.JHHkk........',
    '............Jk.JHkJHkkkkkJHHkkkJHHkkk........',
    '............Jkk.JSSTkkHkkJHkkkJHHkkk.....GGG.',
    '............JHkkWSSTTkkkkHkkkJJHkkkk..GGGkk..',
    '............JJHkWSSTTkkkJHkkkJHHkkk.JGGHkk...',
    '.............JJkWSSUkkkkHkkkJHkkkkJJHHHkk....',
    '..............JJWSSTkkkHkkkJHkkkkJJHHkkk.....',
    '..............hhWWSThhHHkkJHkkkkJHHHkkk......',
    '..............hhhWSThhhkkHHkkkJJHHkkkk..JJJJJ',
    '..............hhhWShhhhhHHkkkJHHkkkkkJJJHHk..',
    '..............hhhSShhhhhhkkkJHkkkkkJHHHHkk...',
    '..............h...S..hhhhhHHkkkkkJHHHkkkk....',
    '..................S....hhhhkkkkJHHHkkkkk.....',
    '..................S.....hhkhHHHHkkkkkk.......',
    '.........................hhhkkkkkkkkJJJJ.....',
    '..........................hhkkHHJHHHHHHHJJ...',
    '..........................hhhhkkkkkkkkkkk....',
    '..........................hhhhhkkkkkkkk......',
    '...........................hhhh..............',
    '...........................hhh...............',
    '............................h................',
    '.............................................',
    '..............h..............................',
    '.........hhhhhhhhhhhhhhhhh.hhh...............',
    '.......hhhhhhhhhhhhhhhhhhhhhhhh..............',
    '......hhkkkkkkkkkkkhkkkkkhkkkkkk.............',
    '.....hhkkkkkkkkkkkkhkkkkkkHHHHkkhhh..........',
    '....hhhJJHkkkJHHkkkhJHHkkkhJHHkkhhhh.........',
    '...hhhhhJHkkhJJHkkhhJJHkkhhhJHkkkkkkh........',
    '...hhhhhGGkkhhGHkkhhhJHkkhhhJJkkkkkkk........',
    '..hhkkkkGGkhhhGGkhhhhhJkhkkkkJJHHHkkkh.......',
    '.hhhkkkkkGkkkkkGJkkkkkkJkkkkkkkJJHHkkh.......',
    'hhhHHHHkkhkkkkkkhkkkkkkhJHHHkkkhJHHkkhh......',
    'hkkJJHkkkhJHHkkkhHHHkkkhhJHHkkkhhJHkkkkk.....',
    'hkkhJHkkhhJHHkkkhJHHkkkhhJHHkkhhhhJkkkkkh....',
    'hJHHGHkkkkJJHkkhhJJHkkkhhhJHkkkkkkJJHHkkh....',
    '.JHHGGkkkkkGGkkhhhGHkkhkkkJJkhkkkkhJHHkkh....',
    '.JHHkGhkkkkGGkkkkkGGkkkkkkkJJHHHkkhJJHkkh....',
    '.hJkkhhJHHkkGJkkkkkGGHHHHkkkJHHHkkhhJHHkh....',
    '.hJkhhhJHHkkkHHHHkkkhJHHHkkhhJHHkkhhhJHk.....',
    '......hJJHkkhhJHHkkkhJJHHkkhhJJHkkkkkkJk.....',
    '.......hJHkkhJJHHkkkkkJHHkkhhhJHkkkkkkkh.....',
    '........JHkh.hJJHkkhkkhJHkhhhhhJJhkkkkkk.....',
    '.........Jk...JJHkkhJJHJJkkhkkkkkkJHHkkk.....',
    '...............JJkhhhJHHkkkkkkkkkkJHHkkk.....',
    '................JJ..hJJHkkhkkkkkkkJJHkkh.....',
    '......................JHkkhHHHHkkkhJHkkh.....',
    '.......................JkhhJHHHkkkhhJHk......',
    '..........................hhJHHkkkhhJJk......',
    '...........................hJHHkkhhhhJJ......',
    '............................JJHkkhhhh........'] },
  rear: { x: 18, y: 22, rows: [
    '.............G........J..............',
    '............G........Jk..............',
    '............Gk......JHk..............',
    '............Gkk.....Jkk..............',
    '............GHkk...JHkk......GG......',
    '.....J......GHkk...JHkk....GGk.......',
    '.....Jk.....GHkkk.JHHkk...GGkk.......',
    '.....JJkk...JHkkk.JHkkk..GHHkk.......',
    '......JHkk..JHHkk.JHkkk.JHHkk........',
    '......JHkkk.JHHkk.JHkkkJJHkkk........',
    '......JJHkkkJHHkkJHHkk.JHHkkk........',
    '.......JHHkkkJHkkJHHkkJHHkkk...JJJJk.',
    '.......JJHkkkJHkkJHHkkJHkkk.JJJHHkk..',
    '........JHHkkJHHkJHkkJHHkkkJJHHkkk...',
    '.kkHGGGJ.JHHkkJHkJHkkJHkkkJHHHkkk....',
    '..kkkHHHJJJHHkJHkHHkJJHkkJHHkkkk.....',
    '...kkkkHHJJJHkHHkHHkHHkkJHHkkkk......',
    '....kkkkkHHJJHkHkHHkHkkJHHkkk........',
    '.....kkkkkHHHHkHHhhkHkHHkkkk.JJGGG...',
    '.......kkkkkHHHhhhhhhHHkkkJJJHHHHHGGG',
    '...JJJJJJJkHkHhhhhhhhhkkJJHHHHkkkkkk.',
    'JJHHHHHHHHJHkHHkHHkhHkHHHHkkkkkkkk...',
    '..kkkkkkkJHkkJkkJHkkHkkkHJkkkkk......',
    '....kkkkJHkkJHkkJHkkJkkkkHJJ.........',
    '.......JHkkkJHkkJHkkJHkkkkHJJ........',
    '......GHHkkJHHkJJHkkJHkkkkkHJ........',
    '......GHkkkJHkkJHHkkJHkkkkkkHJ.......',
    '......Gkkk.JHkkJHHkkJHkkkhkkkJ.......',
    '......Gk...JHkkJHHkkJHHkk..kkJ.......',
    '......G....JkkkhGHkkhJHkk............',
    '...........JkkhhGHkhhhhkk............',
    '...........Jk...GHkhhhhh.hhh.........',
    '...........J.....G.kkkkkhhhhhh.......',
    '..................Gkkkkkkkkkkk.......',
    '...................JJHkkkHHHkkh......',
    '....................JHHkhhJHkkh......',
    '.....................GGkhhhJHk.......',
    '.....................hGGkkkhJk.......',
    '.....................hkkkkkkhh.......',
    '.....................hHHHkkkhhh......',
    '......................JHHkkkhhhh.....',
    '......................hJHHkkkkkkk....',
    '.......................JHHkkkkkkk....',
    '........................JHkhHHkkk....',
    '........................hJkJJHkkk....',
    '..........................J.JHHkh....',
    '............................hJHk.....',
    '.............................hJk.....'] },
};
/** HER FACE, dot by dot: black round the eyes, drawn out to the temples like the ends of two feathers; the hair a point over her brow; the eyes two thin cold lights. */
const FACE = { w: '#fcfafb', a: '#e4e0ec', b: '#b9b4d0', c: '#807aa8', d: '#4a4476', k: '#15162e', h: '#0c0e1c', H: '#232b50', E: '#e2ffff', F: '#4ad4e8', m: '#6c6a98' };
const HAND = { w: '#fcfafb', a: '#dcd8e8', b: '#b0aaca', c: '#7d74a4' };
function faces(q: RavenPose, view: string): Stamp[] {
  const on = q.head, ink = PLUME, laid = (r: Record<string, Omit<Stamp, 'on' | 'ink'>>, o: Partial<Stamp> = {}): Stamp[] => (r[view] ? [{ on, ink, ...o, ...r[view] }] : []);
  const fists = q.grip2 ? [gripOf(q.grip, 'flat', HAND), gripOf(q.grip2, 'flat', HAND)] : [gripOf(q.grip, 'up', HAND, { over: view === 'rear' || view === 'back' })];
  return [...laid(OPENED, { behind: true }), ...laid(FAR, { behind: true }), ...laid(CLOAK, { under: /^(crest|arm|hand|shaft|beak)/ }), ...face(q, view), ...laid(PLUMES, view === 'rear' ? { under: /^crest/ } : {}), ...fists];
}
function face(q: RavenPose, view: string): Stamp[] {
  if (view === 'front') return [{ on: q.head, x: 6, y: 4, over: /^(face|nose|hair)$/, ink: FACE, rows: [
    'dcchhhhcchhh',
    'cbbbhhbbcchh',
    'baaabhabbckh',
    'baaaabaabkkh',
    'kkaakkkkkbch',
    'kEkwkEEFkcch',
    'bkawakkkbcdh',
    'awwwbaabccdh',
    'wwwwbaabccdh',
    'wwbkaabbcddh',
    '.waaaabccdh.',
    '.wmmmbbcddh.',
    '.awabbccdh..',
    '..wabccddh..',
    '..bbcdd.....'] }];
  if (view === 'swing') return [{ on: q.head, x: 7, y: 5, over: /^(face|nose|hair)$/, ink: FACE, rows: [
    '..bhhhhhhhhh',
    '.cbabhhhhhhh',
    '.baaabbhhhhh',
    '.kkakkkkkhhh',
    '.EkwkEEFkkhh',
    '.kawakkkbchh',
    '.wwwwabbcdhh',
    'wwwwbaabcdhh',
    '.wbkaabbcdhh',
    '..waaabccdhh',
    '.mmmabbcdhhh',
    '..wabbccdhh.',
    '..wwabcdhh..',
    '...abcdh....'] }];
  if (view === 'side' || view === 'back') return [{ on: q.head, x: 8, y: 7, over: /^(face|nose|hair)$/, ink: FACE, rows: [
    '...hhhhhhhh',
    '....bhhhhhh',
    '...babhhhhh',
    '..baabbchhh',
    '..akkkkkchh',
    '..wkEEFkkkh',
    '.wwakkkbcdh',
    'wwwwabbccdh',
    'wwwwwabbcdh',
    '.kwwaabccdh',
    '.mmmabbcddh',
    '.waaabccdhh',
    '.wwabbcddh.',
    '..aabccdh..',
    '...bccdd...'] }];
  return [];
}

function body(c: Clay, M: Mats, q: RavenPose): void {
  const y: V3 = norm(sub(q.shoulderL, q.shoulderR)), x = norm(cross(y, U)), rows: [V3, number, number, number][] = [
    [q.hip, 6.4, 7, 7.8], [lerp3(q.hip, q.waist, 0.45), 5.6, 6, 7.1], [q.waist, 4, 4.2, 4.9], [lerp3(q.waist, q.chest, 0.5), 4.5, 4.4, 5.8], [q.chest, 5.8, 4.8, 6.9], [lerp3(q.chest, q.neck, 0.5), 4.8, 4.6, 7.6], [add(q.neck, [0, 0, -1.6]), 3, 3.4, 5.8], [add(q.neck, [0, 0, 0.6]), 2.1, 2.3, 2.5]];
  c.skin('trunk', M.satin, rows.map(([p, a, b, s]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return at3(p, x, co * (co > 0 ? a : b), y, si * s); })), { closed: true, tag: 7 });
  for (const s of [1, -1]) c.lump('trunk', M.satin, at3(q.chest, x, 3.0, y, s * 3, U, -0.6), x, 3.5, y, 3.2, U, 3.4, { n: 12, up: 6, tag: 7 });
  c.tube('neck', M.skin, [add(q.neck, [-0.4, 0, -1]), lerp3(q.neck, q.head, 0.35), lerp3(q.neck, q.head, 0.62)], [2.5, 2.1, 2.3], { n: 10, steps: 6, ref: [1, 0, 0] });
  // the gown: close about her to the knee, then drawn out ahead in one long curve
  const N = 14, lines: V3[][] = [];
  for (let j = 0; j <= N; j++) {
    const a0 = (j / N) * 360, ridge = j % 2 === 0, k = ridge ? 1 : -1, wob = (rnd(j % N, 5) - 0.5) * 14;
    lines.push(Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, a = (a0 + wob * t + (q.swirl ?? -40) * sm((t - 0.2) / 0.8)) * D, co = Math.cos(a), si = Math.sin(a), deep = read([0, 0.03, 0.09, 0.15, 0.17], t);
      const c0 = read([q.hip[0], q.hip[0] + 0.6, 0, q.hem.c[0]], t), c1 = read([q.hip[1], q.hip[1] - 1, 0.4, q.hem.c[1]], t), full = q.hem.full ?? 0, f = read([6.4, 6, 5.2 + 2 * full, 7 + 3 * full, q.hem.ahead], t), b = read([7, 6.6, 5.6 + 3 * full, 7.4 + 8 * full, q.hem.behind], t), s = read([7.8, 7.1, 5.4 + 1.6 * full, 6.8 + 3.6 * full, q.hem.side], t);
      return [c0 + co * (co > 0 ? f : b) * (1 + k * deep), c1 + si * s * (1 + k * deep), mixn(q.hip[2] + 1.5, q.hem.c[2], t) + (ridge ? 0 : 1) * t] as V3;
    }));
  }
  c.folds('gown', M.satin, lines, { steps: 20, soft: 0.25 });
}

/** THE CREST: long thin bones out of her nape, a loose fan behind her head, each its own length, each bent up at its end, a knuckle on it; no wheel. By the picture from in front: which way (degrees up from its right), how long. */
const CREST: readonly (readonly [number, number, number])[] = [[127, 31, 0.95], [109, 54, 1.2], [94, 41, 1.0], [78, 70, 1.35], [62, 49, 1.05], [46, 61, 1.25], [29, 38, 1.0]];
function crest(c: Clay, M: Mats, q: RavenPose): void {
  const o = add(q.neck, turn([-3.4, 1.4, 8], U, q.left - 15)), put = (deg: number, r: number): V3 => { const w = (Math.cos(deg * D) * r) / 0.8165, near = -3 - 0.3 * r, d = near / 0.8165; return add(o, turn([(d - w) / 2, (d + w) / 2, Math.sin(deg * D) * r + near * 0.5], U, q.left - 15)); };
  CREST.forEach(([deg, l, r], i) => {
    const s = deg > 90 ? 0.55 : -0.8, L = [put(deg + s * 22, l * 0.06), put(deg + s * 15, l * 0.36), put(deg + s * 7, l * 0.7), put(deg, l)];
    c.tube(`crest${i}`, M.bone, L, [r, r * 0.95, r * 0.8, 0.1], { n: 7, steps: 28, bump: (t) => (Math.abs(t - 0.44) < 0.04 ? 0.5 : 0) });
  });
}

function head(c: Clay, M: Mats, q: RavenPose): void {
  const f0 = turn([1, 0, 0], U, q.left), hl: V3 = turn([0, 1, 0], U, q.left), hf = turn(f0, hl, -q.up), hu = turn(U, hl, -q.up), FK = 1.12, H = (f: number, l: number, u: number): V3 => at3(q.head, hf, f * FK, hl, l * FK, hu, u * FK);
  c.skin('face', M.skin, ([[-6.9, 1.9, 0.4, 1.2, 1.7], [-6.0, 2.8, -0.8, 2.0, 1.6], [-4, 3.8, -3, 3.1, 1.0], [-1.4, 4.4, -4.2, 4.0, 0.5], [1.6, 4.5, -5, 4.2, 0], [4.6, 3.9, -4.8, 3.8, -0.2], [6.6, 2, -3, 2, -0.6]] as const).map(([u, a, b, s, o]) => Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); return H(o + co * (co > 0 ? a : -b), si * s, u); })), { closed: true });
  c.tube('nose', M.skin, [H(4.3, 0, 1.4), H(5.7, 0, -1.6)], [0.5, 0.9], { n: 6, steps: 3 });
  // her hair: black, from a point over her brow back close to the skull, and down behind her shoulders
  c.skin('hair', M.hair, ([[-8.4, 3.2, 2, 2.6, -5.4], [-5, 4.7, 2.6, 3.6, -3.8], [-1.6, 5.2, 2.9, 4.4, -2.6], [1.8, 5.4, 3.4, 5.2, -1.6], [4.8, 5.1, 4.2, 5.6, -0.8], [7, 4, 4.4, 4.8, -0.6], [8.7, 1.4, 1.8, 1.8, -1]] as const).map(([u, s, a, b, f]) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * Math.PI * 2, co = Math.cos(t); return H(f + co * (co > 0 ? a : b), Math.sin(t) * s, u); })), { closed: true });
  c.tube('hair', M.hair, [H(-4.6, 0, 2), H(-7, 0, -5), H(-8, 0, -14)], [3.6, 3.4, 1.4], { n: 8, steps: 8, ref: [0, 1, 0] });
  // on her brow a raven's beak of steel, pointing down
  c.tube('beak', M.steel, [H(2.6, 0, 9), H(4.9, 0, 7), H(5.7, 0, 3.4)], [0.8, 1.15, 0.08], { n: 5, steps: 6, tag: 30 });
}

function mantle(c: Clay, M: Mats, q: RavenPose, ghost: boolean): void {
  // THE TRAIN: the tail of the bird, long feathers from under her back fanned out over the floor behind her
  q.train.forEach(([deg, long, z], i) => {
    const a = deg * D, d: V3 = [-Math.cos(a), Math.sin(a), 0], o: V3 = [q.hip[0] - 4 + d[0] * 2, q.hip[1] * 0.6 + d[1] * 4, z + 8];
    const line = [o, at3(o, d, long * 0.2, U, -(z + 8) * 0.52), at3(o, d, long * 0.52, U, -(z + 8) * 0.86 + 0.4), at3(o, d, long, U, -(z + 8) + 2 + (i % 2) * 1.2)];
    feather(c, `train${i}`, M.vane, o, d, U, long, 5.6 - Math.abs(deg - 30) * 0.012, { line, fold: 0.3, ghost });
  });
  // over its roots, shorter ones
  if (q.thrown) q.thrown.train.forEach((l, i) => feather(c, `train${i}`, i % 3 === 1 ? M.down : M.vane, l[0], sub(l[3], l[0]), norm([0.45, 0.45, 0.78]), 1, 5.4, { line: l, fold: 0.2, ghost: true }));
  else [[82, 27], [60, 31], [38, 33], [16, 33], [-6, 30], [-28, 25]].forEach(([deg, long], i) => {
    const a = deg * D, d: V3 = [-Math.cos(a), Math.sin(a), 0], o: V3 = [q.hip[0] - 3 + d[0] * 3, q.hip[1] * 0.7 + d[1] * 5, 36];
    feather(c, `cover${i}`, M.down, o, d, U, long, 5, { line: [o, at3(o, d, long * 0.16, U, -12), at3(o, d, long * 0.45, U, -23), at3(o, d, long * 0.85, U, -29)], fold: 0.3, ghost });
  });
  // THE CLOAK down her back: three rows, each over the next
  if (q.thrown) q.thrown.wings.forEach((l, i) => feather(c, `wing1${i}`, i % 2 ? M.vane : M.down, l[0], sub(l[3], l[0]), norm([0.4, 0.4, 0.82]), 1, 4.6, { line: l, fold: 0.16, ghost: true }));
  else for (const [r, z, l, w, out] of [[0, 45, 25, 4.4, 4.2], [1, 54, 22, 4.2, 4.4], [2, 62, 19, 4.2, 4]] as const) for (let i = 0; i < 7; i++) {
    const a = (180 + (i - 3) * 20 + (r % 2 ? 8 : 0)) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], k = z / 64, p: V3 = [mixn(q.hip[0], q.neck[0], k) + d[0] * out - 1, mixn(q.hip[1], q.neck[1], k) + d[1] * (out + 1.4) + 0.6, z];
    feather(c, `cloak${r}${i}`, M.down, p, norm(add(mul(d, 0.16), [0, 0, -1])), d, l, w, { bend: -0.1, ghost });
  }
  // TWO WINGS FOLDED behind her arms: long feathers, each starting lower on her back than the one before and reaching farther down, over the roots of the train
  if (!q.thrown) for (const s of [1, -1]) for (let i = 0; i < 9; i++) {
    const k = i / 8, o: V3 = lerp3(add(s > 0 ? q.shoulderL : q.shoulderR, [-2.4, -0.4 * s, 1.6]), add(q.hip, [-5, s * 3.4, 1]), k), wide = s > 0 ? 1 : 0.55;
    const d = norm([-0.42 + 0.1 * k, s * wide * (0.5 - 0.12 * k), -0.86 - 0.2 * k]);
    feather(c, `wing${s}${i}`, i % 2 ? M.vane : M.down, add(o, [-0.35 * i, 0, 0]), d, norm([-0.92, -0.34, 0.1]), 27 + 9 * k + (i % 3) * 1.6, 4.4, { bend: 0.05, side: s > 0 ? 0.08 : -0.05, ghost });
  }
  // THE SHOULDERS: a cape of feathers in three rows, open before her throat; its longest hang to the elbow and stand off at the sides like the ends of folded wings
  const mid = lerp3(q.shoulderL, q.shoulderR, 0.5), wide = len(sub(q.shoulderL, q.shoulderR)) / 2, sy = norm(sub(q.shoulderL, q.shoulderR)), sx = norm(cross(sy, U));
  for (const [r, n, l, w, z, k, down, lift] of [[2, 14, 21, 4.4, -0.6, 1.04, 0.84, 0], [1, 12, 15, 4.0, 1.4, 0.9, 0.56, 0.3], [0, 10, 10, 3.4, 2.8, 0.66, 0.34, 0.6]] as const) for (let i = 0; i < n; i++) {
    const a = (44 + ((360 - 88) * (i + 0.5)) / n) * D, co = Math.cos(a), si = Math.sin(a), side = Math.abs(si), d = norm(add(mul(sx, co), mul(sy, si))), o = add(at3(mid, sx, co * 4.6 * k, sy, si * wide * k), [0, 0, z - 1.6 * side + 1]);
    feather(c, `cape${r}${i}`, r === 1 ? M.vane : M.down, at3(o, d, 0.6 + lift), norm(add(mul(d, 1.05 - down + 0.5 * side * (r === 2 ? 1 : 0.5) * (si < -0.2 ? 0.2 : 1)), [0, 0, -down])), norm(add(d, [0, 0, 0.55])), l * (0.86 + 0.28 * rnd(i, r + 3)) * (r === 2 && si > 0.2 && co > -0.45 ? 0.62 : r === 2 && si < -0.2 ? 0.8 : 1), w, { bend: r === 2 ? -0.1 : 0.06, ghost });
  }
  // THE COLLAR: feathers that stand close round the back of her head, dark behind the pale face, open before her throat
  for (let i = 0; i < 13; i++) {
    const k = (i - 6) / 6, a = (180 + k * 112) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], o = add(q.neck, [d[0] * 3.8 - 0.8, d[1] * 5.4, -1.4]), l = (21.5 - Math.abs(k) * 6.5 + (i % 2 ? 2.2 : 0)) * (q.ruff ?? 1);
    feather(c, `collar${i}`, M.collar, o, norm(add(mul(d, 0.42 + 0.3 * Math.abs(k)), [0, 0, 1])), mul(d, -1), l, 3.1, { bend: 0.1 });
  }
}

function arms(c: Clay, M: Mats, q: RavenPose): void {
  // (her fists are laid by hand: `faces`)
  for (const s of [1, -1] as const) {
    if (s > 0 && q.folded) continue;
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR;
    c.tube(s > 0 ? 'armL' : 'armR', M.skin, [lerp3(sh, el, s > 0 ? 0.42 : 0.1), lerp3(sh, el, 0.6), el, lerp3(el, ha, 0.45), ha], [2.2, 2.1, 1.8, 1.75, 1.2], { n: 10, steps: 18 });
  }
}

function scythe(c: Clay, M: Mats, q: RavenPose): void {
  const butt = at3(q.grip, q.haft, -q.ahead), head = at3(q.grip, q.haft, q.behind);
  c.tube('shaft', M.shaft, [butt, q.grip, head], [0.5, 1.0, 1.25], { n: 6, steps: 34, bump: (t) => (Math.abs(t - 0.93) < 0.02 ? 0.5 : 0) });
  // THE WING: one broad crescent. Along its inner side the ground edge; its outer side is steel feathers, close one over the next, only their ends stand off it like teeth, all toward its point
  const S = 48, arc = even(q.blade, S), n = q.plane, F = 8, broad = [2.4, 4.0, 5.2, 5.6, 5.0, 3.7, 2.1, 0.08];
  const at = (t: number): { p: V3; t: V3; o: V3; w: number } => { const x = Math.max(0, Math.min(0.9999, t)) * S, i = Math.floor(x), p = lerp3(arc[i], arc[i + 1], x - i), g = norm(sub(arc[Math.min(S, i + 2)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, q.inner)) < 0) o = mul(o, -1); return { p, t: g, o, w: read(broad, t) }; };
  for (let i = 0; i < F; i++) {
    const t0 = -0.04 + (0.8 * i) / F, t1 = t0 + 0.31, tip = at(t1), line: V3[] = [];
    // (each follows the curve, and leaves it at its end)
    for (let k = 0; k <= 6; k++) { const u = k / 6, a = at(mixn(t0, t1, u)); line.push(at3(a.p, a.o, a.w * mixn(0.1, 0.62, u) + (u > 0.45 ? (u - 0.45) * 1.8 * (5.6 - i * 0.42) : 0), n, 1.15 + (F - i) * 0.14)); }
    feather(c, `steel${i}`, M.steel, line[0], tip.t, turn(n, tip.t, 24), 1, Math.max(1.8, tip.w * 0.56), { line, fold: 0.2, tag: 10 + i * 2, halves: true });
  }
  const rows = arc.map((_, i) => at(i / S)), line = (k: number, h: number): V3[] => rows.map((r) => at3(r.p, r.o, k * r.w, n, h));
  for (const s of [1, -1]) {
    const back = [line(0.6, 0.2 * s), line(0.12, 0.7 * s)], edge = [line(0.16, 0.7 * s), line(-0.62, 0.55 * s), line(-1, 0)];
    c.folds('flat', M.steel, s > 0 ? back : back.reverse(), { steps: S, tag: 2 });
    c.folds('edge', M.steel, s > 0 ? edge : edge.reverse(), { steps: S, tag: 3 });
  }
  // (the wing's own joint, where it is let into the shaft)
  c.lump('joint', M.steel, head, q.haft, 3.4, norm(cross(n, q.haft)), 2.8, n, 2, { n: 8, up: 5 });
}
/** THE WAY THE BLADE HAS COME (queen_kit.ts `sweepOf`). */
function sweep(c: Clay, M: Mats, q: RavenPose): void {
  const o = q.sweep as { c: V3; deg: number };
  sweepOf(c, M.sweep, q.blade, o.c, q.plane, o.deg, -2, [[0.02, 0.2, 0.62, 0.4], [0.16, 0.34, 0.95, 0.4], [0.3, 0.5, 0.74, 0.4], [0.46, 0.62, 1.05, 0.4], [0.6, 0.78, 0.8, 0.4]]);
}
void curve; void len;
