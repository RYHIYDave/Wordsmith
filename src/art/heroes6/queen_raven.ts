// B, THE RAVEN QUEEN: a mantle and a long train of black feathers with a cold blue green gleam; over her brow a raven's skull of steel; behind her head a crest of long
// thin bones, tall and no two alike; a scythe held low at her right side, its shaft past her hip and back, its blade a raven's wing in steel close over the floor before her, its point where she looks.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up.
import { Clay, D, add, at3, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Dot, Light, Stamp, V3 } from './queen_solid';
import { viewOf } from '../skin';
import { SWEEP_TONES, coldLight, fingers, gripOf, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
/** The plane her scythe hangs in: the way she faces, a finger's breadth outward (AH); square to it, TO. (The forward rule: its point goes where she looks.) */
const AH: V3 = [Math.cos(5 * D), -Math.sin(5 * D), 0], TO: V3 = [Math.sin(5 * D), Math.cos(5 * D), 0];
/** Her right hand, low at her side; and a place in that plane: so far ahead of the hand, so high. */
const HELD: V3 = [16.5, -15.6, 38.8], ahead = (f: number, z: number): V3 => [HELD[0] + AH[0] * f, HELD[1] + AH[1] * f, z];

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
  handR: HELD, elbowR: [10, -14.4, 51.6], elbowL: [-3, 12.6, 50], handL: [6, 13, 46],
  // (the scythe held low: the shaft from behind her past her hip down to the steel wing, that lies forward close over the floor beside her skirt and rises to its point)
  grip: HELD, haft: norm(sub(ahead(26, 15), HELD)), ahead: 36, behind: 35,
  blade: [ahead(12, 18.4), ahead(25, 12.8), ahead(38.5, 10.2), ahead(52, 11.6), ahead(63.6, 17), ahead(72.4, 26.6), ahead(77.6, 39)], plane: TO, inner: ahead(38, 66), folded: true,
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
/** HER GREAT SWING AT ITS PEAK: a lunge; her body leans after the blade, that runs low before her in one great bow, and both her wings are torn open behind her. */
export const SWING: RavenPose = {
  hip: [-12.2, 19.6, 38], waist: [-10.4, 16.5, 46.5], chest: [-9.2, 11.6, 55], neck: [-10.6, 6.8, 61], head: [-10.4, 6.4, 72.4], up: 2, left: -4,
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
  gleam = norm(add(mul(R[0], -0.75), mul(R[1], -0.65))); const over = norm(add(mul(R[0], -0.15), mul(R[1], -1)));
  const c = new Clay(), M: Mats = {};
  Object.assign(M, {
    vane: c.stuff({ cold: 0.72, ramp: FEATHER, gain: 1.04, lift: -0.09, whole: 5, paint: vaned(1) }),
    down: c.stuff({ cold: 0.72, ramp: DOWN, gain: 1.05, lift: -0.08, whole: 5, paint: vaned(0) }),
    collar: c.stuff({ cold: 0.6, ramp: DOWN, gain: 1.0, lift: -0.06, whole: 5, most: 4, paint: vaned(0) }),
    satin: c.stuff({ reach: 9, ramp: SATIN, gain: 1.0, lift: -0.08, whole: 12, most: 5, paint: (d) => (d.tag === 7 ? (d.p[2] > q.chest[2] - 3 ? -2 : -1) : 0) }),
    bone: c.stuff({ cold: 0.4, ramp: BONE, gain: 1.1, lift: 0.05, whole: 3, bold: 1.7, part: 0, airy: true, paint: (d) => (d.u < 0.2 ? [0, M.down] : [Math.max(1, Math.min(6, (d.u < 0.26 ? 3 : d.u < 0.36 ? 4 : 5) + (d.v > 0.6 ? 1 : d.v < 0.3 ? -2 : 0)))]) }), // (their roots lie in the dark between her plumes)
    // (steel: a tone by its place, the light only leans on it, so that the wing is the same wing however it lies: the flat, the ground edge, the last sharp line; its feathers by halves, their ends pale)
    steel: c.stuff({ cold: q.grip2 ? 0.35 : 0, ramp: STEEL, gain: 1.1, lift: 0.05, whole: 4, part: 0, airy: true, paint: (d) => {
      const by = d.tag === 30 ? 5 : d.tag === 31 ? (d.w < 0.3 ? 6 : 5) : d.tag === 3 ? (d.w > 0.62 ? 6 : 5) : d.tag === 2 ? 4 : d.u > 0.88 ? 5 : d.u > 0.7 ? (d.tag % 2 ? 3 : 4) : d.tag % 2 ? 2 : 3;
      // (standing, she holds it low: its flat face is lit all along, its feathers lie in shade under it, by halves, only their ends pale)
      if (!q.grip2) return d.tag ? by - Math.max(0, Math.min(6, Math.floor(d.v * 7))) : 0;
      const lean = d.v > 0.66 ? 1 : d.v < 0.22 ? -1 : 0;
      return d.tag ? [Math.max(1, Math.min(6, by + (d.tag === 3 ? Math.min(0, lean) : lean)))] : 0;
    } }),
    skin: c.stuff({ cold: 0, ramp: SKIN, gain: 1.15, lift: 0.14, whole: 1, least: 2, paint: (d) => fingers(d.tag) }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 10, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    nail: c.stuff({ ramp: ramp('#0d0d1c', '#141629', '#1e2238', '#2a3048'), whole: 1 }),
    shaft: c.stuff(q.grip2 ? { cold: 0.4, ramp: SHAFT, gain: 1.3, lift: 0.08, rim: 1, least: 3, whole: 3, bold: 1.5, airy: true }
      : { cold: 0, ramp: SHAFT, whole: 3, bold: 1.5, part: 0, airy: true, paint: (d) => (dot(d.n, over) > -0.3 ? 6 : 4) - (view === 'front' && d.u < 0.5 ? 1 : 0) - Math.max(0, Math.min(6, Math.floor(d.v * 7))) }), // (its upper side in the light; behind her hand, from in front, it lies under her shoulder)
    hair: c.stuff({ ramp: SATIN, gain: 1.0, lift: -0.08, rim: 1, whole: 5 }),
  });
  // (what is one part for the dark line: all her plumage with the face in it; the bones of her crest; her scythe from the foot to the last feather)
  c.kin = [[/^crest/, 'crest'], [/^(train|cover|cloak|wing|cape|collar|face|nose|hair|beak)/, 'plumage'], [/^(trunk|neck|gown)/, 'body'], [/^(shaft|steel|flat|edge|joint)/, 'scythe']];
  c.bare = /^sweep/;
  body(c, M, q, view in STRIDE);
  crest(c, M, q);
  head(c, M, q);
  mantle(c, M, q, view in CLOAK);
  arms(c, M, q, view === 'rear' || view === 'back');
  scythe(c, M, q);
  if (q.sweep) sweep(c, M, q);
  return { clay: c, stamps: faces(q, view), light: coldLight() };
}
/** THE PLUMES OF HER HEAD AND SHOULDERS, laid by hand for each side she is seen from (tools/queen_draw/raven.py): black feathers swept up off her brow, over it a raven's skull of steel, its beak hooked before her face; on her throat and her shoulders broad ones in rows, each with a cold gleam only along its point. */
const PLUME = { h: '#07070f', k: '#0d1122', H: '#16233e', M: '#1f3b5a', N: '#2f5f7c', I: '#17324a', J: '#2a6a80', G: '#74bcc6', W: '#ffffff', S: '#cfe2ee', T: '#8fabc2', U: '#587490', V: '#364a68' };
/** HER WINGS as she strikes, torn open by the turn: the near one flung back behind her, the far one up beyond her head, in shade; long flight feathers from the wrist, more from the arm, shorter ones over their roots. Behind all of her. */
const OPENED: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 66, y: 69, rows: [
    '.........................................h.............................................................................................................',
    '.........................................J.............................................................................................................',
    '............................Ih...........Jh............................................................................................................',
    '............................Ikh..........JHh...........................................................................................................',
    '............................IIkh.........JHh...........................................................................................................',
    '.............................Ikkh........JHkh..........................................................................................................',
    '.............................Ikkhh.......JHHk..........................................................................................................',
    '.............................Ikkkhh......JHHkh.........................................................................................................',
    '.............................IIkkhhh.....JHHkk.........................................................................................................',
    '...............Jhh............Ikkhhhh....JHHkkh........................................................................................................',
    '................JHHh..........Ikkkhhhh...JHHkkk........................................................................................................',
    '................JJHHkh........Ikkkhhhh...JHHkkkh.......................................................................................................',
    '.................JHHHkkh.......Ikkhhhhh..JHHkkkh.......................................................................................................',
    '..................JHHHkkkh.....Ikkkhhhhh.JHHkkkk.......................................................................................................',
    '..................JJHHHkkkkh...Ikkkhhhhh.JHHkkkkh......................................................................................................',
    '...................JHHHkkkkkh..IIkkhhhhhhJHHkkkkh......................................................................................................',
    '.......kII..........JHHHkkkkkkh.IkkkhhhhhJHHkkkkk......................................................................................................',
    '........kIII........JJHHHkkkkkk.IkkkhhhhhJHHkkkkk......................................................................................................',
    '........hkkkIII......JHHHHkkkkkhIkkkhhhhhhHHkkkkk......................................................................................................',
    '.........hkkkkIII....JJHHHkkkkkkhIkkkhhhhhHHkkkkk......................................................................................................',
    '..........hkkkkkII....JHHHHkkkkkkIkkhhhhhhHHkkkkk......................................................................................................',
    '..........hhhkkkkkII...JHHHHkkkkkhkkIhhhhhHHkkkkk......................................................................................................',
    '...........hhhkkkkkII..JJHHHkkkkkkhkIkhhhhhHkkkkk......................................................................................................',
    '...........hhhhhkkkkkI..JHHHHkkkkkhkIIkhhhhHkkkkk......................................................................................................',
    '............hhhhhkkkkkII.JhHHkkkkkkhkIkhhhhHkkkkh......................................................................................................',
    '.............hhhhhkkkkkIIJIkhHkkkkkhkIkhhhhHkkkkh......................................................................................................',
    '.............hhhhhhhkkkkIIIkkhhkkkkkhIkhhhhHkkkkh......................................................................................................',
    '..............hhhhhhhkkkkIIIkkhhhkkkhIkkhhhHkkkkh......................................................................................................',
    '..............hhhhhhhhkkkkIIkkhhhhhkkIkkhhhhkkkkh......................................................................................................',
    'IIIIIIII.......hhhhhhhhkkkk.IkkhhhhhkIkkhhhhkkkkh......................................................................................................',
    'hkkkkkIIIIIII...hhhhIhhhkk..IkkhhhhhhIkkhhhhkkkkh......................................................................................................',
    '..hkkkkkkkkkIIII.hhhkIIIhkhhhIkkhhhhhIIkhhhhhkkk.......................................................................................................',
    '...hhkkkkkkkkkkIIIhhhkkIIIhhhIkkkhhhhhIkkhhhhkkk.......................................................................................................',
    '....hhhhhkkkkkkkkkIIIhkkkIIhhhIkkhhhhhIkkhhhhkkk.......................................................................................................',
    '......hhhhhhhkkkkkkkIhhkkkkIIhIIkkhhhhhkkhhhhkkh.......................................................................................................',
    '.......hhhhhhhhkkkkkkkhhhkkkIIhIkkhhhhhkkhhhhkkh.......................................................................................................',
    '........hhhhhhhhhhkkkkhhhhkkkIIIIkkhhhhkkhhhhkkh.......................................................................................................',
    '.........hhhhhhhhhhhkkkhhhhkkkkIIkkhhhhhkhhhhkkh.......................................................................................................',
    '..........hhhhhhhhhhhhkhhhhhhkkkIIkkhhhhkhhhhkk........................................................................................................',
    '...........hhhhhhhhhhhhhhhhhhhkkIIhkhhhhkhhhhkk........................................................................................................',
    '.............hhhhhhhhhhhhhhhhhhkhhhhhhhhhhhhhkh........................................................................................................',
    '................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhkh........................................................................................................',
    '.................hIIIIIhhhhhhhkkhhhhhhhhhhhhhkh........................................................................................................',
    '..................hkkkkIIIIhhhkkkhhhhhhhhhhhhk......................................................................................GGGGGGGNh..........',
    '...................hkkkkkkIIIIIkkkhhhhhhhhhhhk...................................................................................GGGGNNNNNNh...........',
    '....................hhhkkkkkIIIIIkhhhhhhhhhhhh................................................................................GGGNNNNNNNNh.............',
    '.....................hhhhhkkkkIhkIIIhhhhhhhhkh..............................................................................GGGNNNNNNMMMh..............',
    '.....................hhhhhhhkkkhhkkIIhhhhhhhh.............................................................................GGNNNNNNMMMMMh...............',
    '......................hhhhhhhhkkhhkkkIIhhhhhh...........................................................................GGNNNNNNMMMMMMh................',
    '.......................hhhhhhhhhhhhhkkIkhhhh..........................................................................GGGNNNNMMMMMMMM..................',
    '...........IIIIIIIIIIIIIhhhhhhhhhhhhhkkkkhhh.........................................................................GGNNNNMMMMMMMMh...................',
    '.......IIIIIkkkkkkkkkkkkIIhhhhhhhhhhhkkkkkhh........................................................................GGNNNNMMMMMMMMh....................',
    '.....IIIkkkkkkkkkkkkkkkkkkkkhhhhhhhhkkkkkkkhh.....................................................................GGNNNNMMMMMMMMMh....GGGGG............',
    '...IIkkkkkkkkkkkkkkkkkkkkkkkkkhhhhhhkkkkkkkkh....................................................................GGNNNMMMMMMMMMGGGGGGGGGGGGGGGGGG......',
    '.hkkkkkkkkhhhhhhhhhhhhhIIIIIIIIIIIIIkkkkkkkkhh..................................................................GGNNNMMMMMMGGGGGNNNNNNNNNNNNNNNNGGGN...',
    '....hhhhhhhhhhhhhhhhhIIkkkkkkkkhkkkIIkkkkkkkkh.................................................................GGNNNMMMMGGGGNNNNNNNNNNNNNNNNNNNNNNhh...',
    '.......hhhhhhhhhhhhhhhhkkkkkkkkkhhkkkkkkkkkkkhh...............................................................NNNNMMMGGGGNNNNNNNNNNNMMMMMMMMMMMMh......',
    '..........hhhhhhhhhhhhhhhhhhhhkkkhhhhkkkkkkkkhh..............................................................NNNNMMGGGNNNNNNNNMMMMMMMMMMMMMMMhh........',
    '............hhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkkkhh............................................................NNNNMNNGNNNNNNMMMMMMMMMMMMMMMMMhh..........',
    '...............h....hhhhhhhhhhhhhhhhhhkkkkkkkkhh...........................................................NNNNNNNNNNNNNNMMMMMMMMMMMMMMMMh.............',
    '...........................hhhhhhhhhhhhkkkkkkkkhh.........................................................NNNNNNNNNNMMMMMNNNMMMMMMMMMMMh...............',
    '.......................IIIIIhhhhhhhhhhhhkkkkkkkhh........................................................NNNNNNNMMMMMMMMMMMMNNNNNNhhhh.................',
    '...................IIIIkkkkkkkkkhhhIIIIIkkkkkkkkhh.......................................................NNNNNMMMMMHHHHHHHHhMMMMMNNNNNNN...............',
    '................IIIkkkkkkkkkkkIIIIIhkkkkkkkkkkkkhh...................................................NNNhhNNMMMHHHHHHHHHHhMMMMMMMMMMMMMNNNNN...........',
    '..............IIkkkkkkkkkkkIIIkkkkkkhhhhkkkkkkkkkhh................................................hNNNNhhhhhHHHHHHHHHHHhMMMMMMMMMMMMMMMMMMNNNN........',
    '............IIkkkkkkkkhhhhhIkkkkkkkkkhhhhhhkkkkkkhhh.............................................hNNNHMMNNhhhNNNNNNNNNhHHHHHHHHHHHMMMMMMMMMMMMNNN......',
    '...........IIkkkkkkhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkkhhh..........................................hNNNhHHHMMNNhhMMMMMMMMMNNNHHHHHHHHHHHHHHHMMMMMMMMNNN....',
    '.........IIkkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkhhh.......................................hhNNNMNNhHHHHMMhhHHHHMMMMMMMMNNNHHHHHHHHHHHHHHHHMMMMMMNN...',
    '........IIkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhkkkkkkhhh....................................hhhNNhHMMMNhHHHHHHHhHHHHHHHMMMMMMNNNNHHHHHHHHHHHHHHHHMMMMMNN.',
    '........hhhhhhhhhhhhhhhhhhhhhhh.IhhhhhhIIIIIhhkkkkkkhhh.................................hhhNNhhHHHHMMNhHHMHHHHhIHHHHHHHHMMMMNNNNNHHHHHHHHHHHHHHHHMMMMNN',
    '.................hhhhhhh.....IIIIkkkhhIhkkkkkkkIhkkkhhhh..............................hhhNNNNNhhHHHHMMhhNMMHHHhIIIHHHHHHHHMMMNNMMNNNHHHHHHHHHHHhhhhhhh.',
    '...........................IIIkkkkkkIIIkhhhhhhkkkIIIkhhh.............................hhNNNHMMMNNhHHHHhHHNNMHHHHHHIIIHHHHHHHHMMNNMMMNNhhhhhh............',
    '.........................IIkkkkkkkkIIkkkkhhhhhhhhkkIIhhhh..........................hhhNNhhHHHMMNNhHHNHHHHNMMHHkHHHHIIHHHHHHHHHMNMMMMMNN................',
    '.......................IIkkkkkkkhhhkkkhhhhhhhhhhhhhkkkhhhh........................hhNNMNNhHHHHMMMhhhMMHHHHNMMhkkkHHHHIIhhHHHHHHHMMMMMMMNN..............',
    '.....................IIkkkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.....................hhhNNHMMNNhHHHHHHHHNNMMHHHINMkkkkkkHHHIIHIIHHHHHHHMMMMMMNNN............',
    '....................IIkkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh...................hhhhNhHHHMMMNhHHHMHHHHNNMHHhHHhIkkkkkkHHHIIHIIHHHHHHHHMMMMMMNN...........',
    '...................IIkkkkhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..................hhMNNNhhHHHHMMNhHNMMHHHhNMMHhHHHIIkkkkkkHHHHIHHIHHHHHHHHHMMMMMNN..........',
    '..................IIkkkhhhhhhhhhhhhhIIIkkkkkkkkhhhhhhhhhhhh................hhhhNMMNNhHHHHHMHHHNMMHHHhkNMHkkHHHIIkkkkkkkHHHIHHIIHHHHHHHHHMMMMMN.........',
    '..................Ikkkhhhhhhhhhhh.IIkkkkkkkhhhhhhhhhhhhhhh................hhhhhHHHMMNNHHHHHHHHhNMMHHhkhNhkkkHHHIhkkkkkkkHHHHHHIIHHHHHHHHHMMMMMNN.......',
    '.................Ikkhhhhhhhhhhh..IIkkkkkhhhhhhhhhhhhhhhhhh..............hhHHIhhHHHHMMNhHHMMHHHHNNMMHkkkhkkkkkHHIHkhkkkkkkkkHHHHHIHHHHHHHHHHMMMMN.......',
    '.................hh............IIkkkkkhhhhhhhhhhhhhhh.hhhh.............hhkHHHIIhHHHHMhHHNNMMHHHhNNMHkkkkhkkkkkHkkkkhkkkkhkkhHHHHHIhHHHHHHHHHMMMMN......',
    '..............................IIkkkkhhhhhhhhhhhhhh.......h............hhhkkkHHIIhHHHMHHHHNMMHHHkhNNhHkkkkhkkkkkkkkkkhhkkHHkhkHHHHHI.hHHHHHHHHMMMMN.....',
    '.............................IIkkkkhhhhhhhhhhh........................hhhhkkkHHIIhHhMHHHHhNMMHHkkhNHHkkkkkhkhHHkkkkkkkkIHHHhkkkHHHHI..hhhHHHHHHMMMN....',
    '.............................Ikkkhhhhhhhhhh............................hhhkkkkkHkkhNMMHHHhINMMhkkkIIHHkkkkkhIHHHkkkkkhkkIHHhkkkkHHHH.......hhhHHMMNN...',
    '............................Ikkkhhhhhhhhh..............................hhhhkkkkkkkkNNMMHHhhNNMkkkkkIHHHkkkkkkIHHHkkkkkhkkIIhkkkkkHHH.hh.........hhMN...',
    '...........................IIkkhhhhhhhh................................hhhhhkkHHkkkkNNMHHhkIIhkkkkkhIHHHkkkkhIIHHHkkkkhkkkIhkkkkkkH.kkkh...........h...',
    '...........................Ikkhhhhhhhh.................................hhhhhhIIHkkkkhNMMHkkhIkkkkkkkkIHHkkkkkhIIHHHkkkhkkkkhkkkkkkkkkkkk...............',
    '..........................IIkhhhh.......................................hhhhhhIHHkkkhINMhkkkIIkkkkkkhIHHHkkkkkkIIHHkkkkkkkkkhkkkk.kkkkkkh..............',
    '..........................Ihh...........................................hhhhhhhIHHkhkIINkkkkhIkkkkkkkhIHHHkkkkhkIHHHkkkkkkkkhhkh.HHkkkkkh..............',
    '........................................................................hhhhhhhIIHkhkhIkkkkkkhIkkkkkkkIIHHkkkkkhkIHHHkkkkkkkkh..HHHHkkkkk..............',
    '.........................................................................hhhhkkIIIHkkkIkkkkkkhIkkkkkkkhIHHHkkkkhkIIHHkkHkkkkkkh.IHHHHkkkkh.............',
    '.........................................................................hHHkkkIIIhkkkhIkkkkkkhIkkkkkkkkIHHkkkkkhkIIHHkHHkkkkkk..IHHHHkkkh.............',
    '.........................................................................IIHkkkkIHHkkkhIkkkkkkhIkkkkkkkhIHHHkkkkhkkIHHkHHkkkkkkh.IIHHHHkkk.............',
    '..........................................................................IHkkkkIHHkkkkIIkkkkkkkIkkkkkkkkIHHkkkkhkkhIHHHHHkkkkkk..IIHHHkkk.............',
    '..........................................................................IHHkkkIHHkkkkhIkkkkkkhIkkkkkkkhIHHHkkkhkkkhIhHHHHkkkkkh..IIHHHkkh............',
    '..........................................................................IHHkkkhIHHkkkhIkkkkkkkIIkkkkkkhkIHHkkkhkkkk.hIHHHkkkkkkh..IIHHHkh............',
    '..........................................................................IHHkkkkIHHkkkkIIkkkkkkhIkkkkkkkkIHHHkkhkkkkh.IHHHHkkkkkh...IIHHHh............',
    '..........................................................................IHHkkkkIHHkkkkhIkkkkkkhIkkkkkkkhkIHHkkhkkkkk..IHHHkkkkkk....IIHHk............',
    '..........................................................................IIHkkkkIHHkkkkhIkkkkkkkkIkkkkkkkkIIHHkhkkkkkh.IIHHHkkkkk.....IIHH............',
    '...........................................................................IHkkkkIHHkkkkhIIkkkkkkkIkkkkkkkkkIHHkhkkkkkk..IHHHkkkkkh.....IIH............',
    '...........................................................................IHHkkkhIHHkkkkkIkkkkkkhIIkkkkkhkkIIHHhHkkkkkh.IIHHHkkkkh......IH............',
    '...........................................................................IHHkkkhIHHkkkkkIkkkkkkhkIkkkkkhkkkIHHHHkkkkkk..IHHHHkkkh.......I............',
    '...........................................................................IHHkkkhIHHkkkkhIkkkkkkkkIkkkkkhkkkhIHHHHkkkkkh..IHHHkkkh....................',
    '...........................................................................IHHkkkkIHHkkkkhIIkkkkkkkIIkkkkhkkkhIhHHHkkkkkh..IHHHHkkh....................',
    '...........................................................................IHHkkkkIHHkkkkhkIkkkkkkkkIkkkkkkkkk.IIHHHkkkkkh..IHHHkkh....................',
    '...........................................................................IHHkkkkIHHkkkkhkIkkkkkkkkIkkkkkkkkkh.IHHHkkkkkh..IIHHkkh....................',
    '...........................................................................IHHkkkkIHHHkkkhkIkkkkkhkkkIkkkkkkkkk.IHHHkkkkkh...IHHHkh....................',
    '...........................................................................IHHkkkhIIHHkkkhkIIkkkkhkkkIkkhkkkkkk..IHHHkkkkk...IIHHkh....................',
    '...........................................................................IHHkkkkkIHHkkkkkkIkkkkkkkkhIkhkkkkkkh.IHHHkkkkk....IHHHh....................',
    '...........................................................................IHHkkhkkIHHkkhkkkIkkkkkkkkkIkkkkkkkkh.IIHHHkkkk....IIHHh....................',
    '...........................................................................IHHkhHkkIHHkkhkkkIkkkhkkkkkIhkkkkkkkk..IHHHkkkk.....IHHh....................',
    '...........................................................................IHkkHHkkIHHkkHkkkIIkkhkkkkkhIkkkkkkkkh.IHHHkkkk......IHh....................',
    '...........................................................................IHkhHHkkIHHkhHkkkkIkkkkkkkkhIkkkkkkkkh.IIHHHkkk......IHh....................',
    '...........................................................................IHhHHHkkIHHkHHkkkkIkhkkkkkkkIIkkkkkkkh..IHHHkkk.......I.....................',
    '...........................................................................IhIHHHkkIIHhHHkkkkIIkkkkkkkk.Ikkkkkkkk..IHHHkkh.......I.....................',
    '...........................................................................h.IHHHkkkIHHHHkkkkkhkkkkkkkk.Ikkkkkkkk...IHHkkh.............................',
    '.............................................................................IIHHkkkIhIHHkkkkkIkkkkkkkkhIkkkkkkkk...IHHHkh.............................',
    '.............................................................................IIHHkkkhhIHHkkkkkhIkkkkkkkhIIkkkkkkh...IIHHkh.............................',
    '.............................................................................IIHHkkkkhIHHkkkkkhIkkkkkkkh.Ikkkkkkh....IHHkh.............................',
    '.............................................................................IIHHkkkkhIHHkkkkkhIkkkkkkkk.Ikkkkkkh....IHHk..............................',
    '.............................................................................IIHHkkkkhIHHHkkkkhIkkkkkkkk.Ikkkkkkh.....IHH..............................',
    '.............................................................................IHHHkkkkhIHHHkkkkhIkkkkkkkh.IIkkkkkh.....IHH..............................',
    '.............................................................................IHHHkkkkhIHHHkkkkhIkkkkkkkh..Ikkkkk......IIh..............................',
    '.............................................................................IHHHkkkkhIHHHkkkkhIkkkkkkkh..Ikkkkk.......Ih..............................',
    '.............................................................................IHHHkkkkhIHHHkkkkhIIkkkkkk...Ikkkkh.......Ih..............................',
    '.............................................................................IHHHkkkkhIHHHkkkkh.Ikkkkkk...Ikkkkh.......................................',
    '.............................................................................IHHHkkkkhIHHHkkkkh.Ikkkkkh....Ikkkh.......................................',
    '.............................................................................IHHHkkkk.IHHHkkkk..Ikkkkkh....Ikkk........................................',
    '.............................................................................IHHHkkkh.IHHHkkkh..Ikkkkkh....Ikkh........................................',
    '.............................................................................IHHkkkkh.IHHHkkkh..Ikkkkk.....Ikkh........................................',
    '.............................................................................IHHkkkk..IHHHkkk...Ikkkkh......Ik.........................................',
    '.............................................................................IHHkkkh..IHHHkkh...IIkkkh......Ik.........................................',
    '.............................................................................IHHkkk...IHHHkkh....Ikkk.......Ih.........................................',
    '.............................................................................IHHkkh...IHHHkk.....Ikkh.......Ih.........................................',
    '............................................................................IIHHkk....IHHHkh.....Ikkh..................................................',
    '............................................................................IIHHkh....IHHHk......Ikk...................................................',
    '............................................................................IHHkh.....IHHHh......Ikh...................................................',
    '............................................................................IHHkh.....IIHkh......Ik....................................................',
    '............................................................................IHHh......IIHk.......Ih....................................................',
    '............................................................................IHH.......IIHh.......Ih....................................................',
    '............................................................................IHh.......IIH..............................................................',
    '............................................................................Ih.........Ih..............................................................',
    '............................................................................I..........h...............................................................',
    '............................................................................h..........h...............................................................'] },
};
/** What her wings have shed as she turns. */
const SHED: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 90, y: 73, rows: [
    '...................GJh.................................................................................................................................',
    '..................GGkk.................................................................................................................................',
    '..................GHkk.................................................................................................................................',
    '.................GHkkh.................................................................................................................................',
    '................GGkkkh.................................................................................................................................',
    '...............JGkkkh..................................................................................................................................',
    '..............JJkkkh...................................................................................................................................',
    '.............JJkkkh....................................................................................................................................',
    '............HHkkkh.....................................................................................................................................',
    '...........Hkkkkh......................................................................................................................................',
    '..........Jkkkh........................................................................................................................................',
    '.........J.............................................................................................................................................',
    '.......................................................................................................................................................',
    '.......................................................................................................................................................',
    '..................................................................................................................................................GGGGJ',
    '................................................................................................................................................GGGHkkk',
    '...............................................................................................................................................GGHkkkkh',
    '...............GGGG...........................................................................................................................JHHkkkkh.',
    '............GGGGHHHJJ........................................................................................................................JHkkkkhh..',
    '..........GGHHHkkkkkk.......................................................................................................................JJkkkkh....',
    '........JJHHkkkkkkkkh......................................................................................................................JJkkkhh.....',
    '.......JJHkkkkkkkkh........................................................................................................................JHkkh.......',
    '.....JJHkkkkkkhhh.........................................................................................................................HHkkk........',
    '....JJHkkkkkh.............................................................................................................................HHkkh........',
    '....HHkkkkh...............................................................................................................................Hkkh.........',
    '...HHkkkhh................................................................................................................................J.h..........',
    '...Hkkkh................................................................................................................................JJ.............',
    '..Hkkhh................................................................................................................................................',
    '.JJ.h..................................................................................................................................................',
    'J......................................................................................................................................................'] },
};
/** HER CLOAK, a raven's two wings folded about her and its tail wide on the floor behind: small feathers at her neck, long ones to the ground. (FAR: what one sees of it past her gown.) */
const CLOAK: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: -7, y: -24, rows: [
    '..................hh..........................................................',
    '...............hhhhhh.Hh......................................................',
    '...........hhhhhhhhhMHHHh.....................................................',
    '.....HkkkhhhhhhhhHkMMMHHHh....................................................',
    '....HHkkMMHHhhMMHHkkMMHHHHh...................................................',
    '....IHkkMMHkkkMMHHHkNMMHHHhh..................................................',
    '....IHkkMMHkkkMMHIHkNMMHHHHhh.................................................',
    '....IkkNMMHkkkMMMIHkkNMMHHHHh.................................................',
    '...IHkkNMMHIkkNMMIHkkNMMHHHHHh................................................',
    '...IHkkNMMHIkkNMMIIHkNMMMHHHHHh...............................................',
    '...IHkkNMMIIkkNMMHIHkNNMMHHHHHh...............................................',
    '..IIHkkNMMIkkkNMMHIHkkNMMMHHHHHh..............................................',
    '..IHHkkNMMIkkkNMMMIHHkNNMMMHHHHHh.............................................',
    '..IHHkNMMMIkkkNMMMIHHkkNMMMHHHHHhh............................................',
    '..IHHkNMMMIkkkNMMMIIHkkNNMMMHHHHH.............................................',
    '..IHkkNMMMIkkkNMMMHIHHkkNMMMMHHH.N............................................',
    '..IHkkNMMMIkkkNMMMMIHHkkkNMMMMHhMMN...........................................',
    '..IHkkNMMMIkkkNNMMMHIHHkkkNMMM.MMMMNN.........................................',
    '..IHkkNMMMIkkkkNMMMHIHHkkkNNMkHHMMMMNN........................................',
    '..IHkkNMMMIkkkkNMMMHHIHHkkkNkHHHHMMMMNN.......................................',
    '..IHkkNMMMIIkkkNMMMMHIHHkkkkhHHHHHMMMMN.......................................',
    '..IHkkNMMMHIkkkkNMMMHHIHHkkkhHHHHHHHMMMN......................................',
    '..IHkkNNMMHIkkkkNMMMHHIIHkkkkhHHHHHHHMMNN.....................................',
    '..IHkkNNMMHIkkkkNMMMMHHIHHkkkkhhhhhHHHMMN.....................................',
    '..IHkkkNMMMIkkkkNNMMMHHIIHHkkkkkkhMNhhhhh.....................................',
    '..IHkkkNMMMIkkkkkNMMMHHHIIHHkkkkkhMMNN........................................',
    '..IHkkkNMMMHIkkkkNMMMMHHHIHHkkkkkkMMMMNN......................................',
    '.NIHkkkNMMMHIkkkkkNMMMHHHHIHHkkkkkhMMMMNNN....................................',
    '.NIHkkhNMMMHIkkkkkNMMMMHHHIIHHkkkkhMMMMMMNNN..................................',
    '.NIHkhINMMMHIkkkkkNNMMMHHHHIIHHkkkhHMMMMMMMNNNN...............................',
    '.NIHhIkNMMMHIIkkkkkNMMMMHHHHIIHHkkhHHHMMMMMMMMNNNN............................',
    '.NMhMIkNMMMHHIkkkkkNNMMMHHHHhIIHHkhHHHHHMMMMMMMMMMNNNNNNN.....................',
    '.NMMMIkNMMMHHIkkkkkkNMMMMHHHhkIIHkhHHHHHHHMMMMMMMMMMMMMMNNNNNNNNN.............',
    '.NMMHIkNNMMHHIkkkkkkNNMMMHHHkkkIIHhHHHHHHHHHHMMMMMMMMMMMMMMMMMMMNNNNNNN.......',
    '.NMMHIkkNMMHHIIkkkkkkNMMMMHHHkkHkIhhHHHHHHHHHHHHHMMMMMMMMMMMMMMMMMMMMMNNNN....',
    '.NMMHIkkNMMHHIIkkkkkhMNMMMHhHHkkkkHhhhHHHHHHHHHHHHHHHHMMMMMMMMMMMMMMMMMMhh....',
    '.NMMHIkkNMMMhIIkkkkkhMNNMMMhHhkkkkkkHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHhhh.......',
    '.NMMHIkkkNMhMIIIkkkkhMMNMMMhHkkkkkkkkHHHhhHHHHHHHHHHHHHHHHHHHHHHHhhh..........',
    'NNMMHIkkkNMhMIHIkkkkMMMMNMMhhkkkkkkkkkHHHHhhhHHHHHHHHHHHHHHHHHhhh.............',
    'NNMMHIkkkNhMMIIIIkkhNMMMMNMhhkkkkkkkkkkkHHHHIhhhhHHHHHHHHHhhhhh...............',
    'NMMMHIkkkNMMMMIHIkkhNMMMMMMHHhkkkkkkkkkkkkHHHHIIIhhhhhhhhhIIIIIIhh............',
    'NMMMHIkkkNMMMMIHIIkkkNMMMMHHHHhkkkkkkkkkkkkkHHHHHHIIIIkkkkkkkkkIIIIIh.........',
    'NMMMHIIkkNNMMMIHHIhkkNNMMMMHHHHhhkkkkkkkkkkkkkHHHHHHHHIIIIIkkkkkkkkIIII.......',
    'NMMMHIIkkkNMMMHIHHkkkkNMMMMHHHHHhhkkkkkkkkkkkkkkkHHHHHHHHHHIIIIIIkkkkhh.......',
    'NMMMHHIkkkNMMMHIHHkkkkNNMMMMHHHHHHhkkkkkkkkkkkkkkkkkkHHHHHHHHHHHIIIIIh........',
    'NMMMHHIkkkNMMMMIHHkkkkkNMMMMMHHHHHHhhkkkkkkkkkkkkkkkkkkkkkkHHHHHHHHHIIIII.....',
    'NMMMHHIkkkNMMMMIIHHkkkkkNMMMMHHHHHHHkhhkkkkkkkkkkkkkkkkkkkkkkkkkkHHHHHHHIIII..',
    'NMMMHHIkkkNNMMMHIHHkkkkkNNMMMMHHHHHHkkhhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkHHHHHHH',
    'NMMMHHIkkkkNMMMHIHHkkkkkkNMMMMMHHHHkNNkkkhhkkkkkkkkkkkkkkkkkkkkkkkkkkkkkhhhhhh',
    'NMMMHHIkkkkNMMMMIIHHkkkkkkNMMMMMHHkMMMNkkkkhhhkkkkkkkkkkkkkkkkkkkkkhhhhh......',
    'NMMMHHIkkkkNMMMMHIHHkkkkkkkNMMMMMMMMMMMNNkkkkkhhhhkkkkkkkkkkhhhhhhhhh.........',
    '.NMMHHIkkkkNNMMMHIHHkkkkkkkNNMMNhHMMMMMMNNkkkkkkkkhhhhhhhhhhhhhhhhhh..........',
    '.NMMHHIIkkkkNMMMHIIHHkkkkkkkNNkhHHHHMMMMMMNNkkkkkkkkkkkkIIIIhhhhhhhh..........',
    '.NMMHh.IkkkkNMMMMHIHHkkkkkkkhhkHHHHHHMMMMMMMNNkkkkkkkkkkkkkIIIIhhhhh..........',
    '.NMMh..IkkkkNMMMMHIHHHkkkkkkkhkHHHHHHHMMMMMMMMNNNkkkkkkkkkkkkkIIIhh...........',
    '..NMh..IkkkkkNMMMHHIHHkkkkkkkkhHHHHHHHHHMMMMMMMMNNNkkkkkkkkkkkhhhhh...........',
    '..Nh...IkkkkkNMMMMHIHHHkkkkkkkhhHHHHHHHHHHMMMMMMMMNNNkkkkkhhhhhhhh............',
    '.......IkkkkkNMMMMHHIHHkkkkkkkkhhHHHHHHHHHHHMMMMMMMMMNNhhhhhhhhhh.............',
    '........IkkkkkNMMMHHIHHHkkkkkkkhhhhHHHHHHHHHHHMMMMMMMMMNNhhhhhh...............',
    '........IkkkkkNMMMMHHIHHkkkkkkkkhkhhHHHHHHHHHHHHHMMMMMMMMNNhhh................',
    '........IkkkkkNNMMMHHIHHHkkkkkkkhkkkhhHHHHHHHHHHHHHMMMMMMMMNN.................',
    '........IIkkkkkNMMMMHHIHHkkkkkkkkIkkkkhhHHHHHHHHHHHHHHMMMMMMMNN...............',
    '.........IkkkkkNMMMMHHIIHHkkkkkkHHIIkkkkhhhHHHHHHHHHHHHHHHMMMMMM..............',
    '.........IkkkkkhNMMMMHHIHHHkkkIkHHHIIkkkkkkhhhhhhhhhhhhhhhhhhhhh..............',
    '..........IkkkhkNMMMMHHHIHHHHhkkkHHHHIIkkkkkkkkIIhhhhhh.......................',
    '..........IkkkhkkNMMMMHHHIHIkkkkkkHHHHIIkkkkkkkkkIIhh.........................',
    '...........IkkhkkNMMMMHHHIHhkkkkkkkkHHHIIkkkkkkkkkkII.........................',
    '...........IIkIkkkNMMMMHHHHhkkkkkkkkkkHHHIIkkkkhhhhhh.........................',
    '............IhIIkkNNMMMMHHHhkkkkkkkkkkkHHHIIhh................................',
    '............I..IIkhNMMMMHHHhhkkkkkkkkkkkkHHHI.................................',
    '................IIh.NMMMMHHhhhhkkkkkkkkkkkHHHI................................',
    '.................Ih..NMMMMHhkkhhhhhkkkkkkkkkHHI...............................',
    '.....................NNMMMMHhhkkkkkhhhhhhhhhhkHI..............................',
    '......................NNMMMH...hhhhkkI........hh..............................',
    '.......................NNMMMh......hhh........................................',
    '........................NNMMh.................................................',
    '.........................NNMh.................................................',
    '...........................Nh.................................................'] },
  side: { x: -3, y: -26, rows: [
    '...............h........................................................',
    '............hhhhhHHh....................................................',
    '..........hhhhhhMHHHh...................................................',
    '....MMHHhhkhHHkMMHHHhh..................................................',
    '....MMHkkkMMHHkMMMHHHhh.................................................',
    '....MMHkkkMMHHkkNMHHHHh.................................................',
    '...NNMHkkkMMHHHkNMMHHHHh................................................',
    '...NMMHIkkNMMIHkNMMHHHHHh...............................................',
    '...NMMHIkkNMMIHkNNMMHHHHhh..............................................',
    '...NMMIIkkNMMIHHkNMMHHHHHh..............................................',
    '...NMMIkkkNMMHIHkNMMMHHHHHh.............................................',
    '..NNMMIkkkNMMHIHkNNMMMHHHHhh............................................',
    '..NMMMIkkkNMMHIHkkNMMMHHHHHh............................................',
    '..NMMMIkkkNMMMIHHkNNMMMHHHHHh...........................................',
    '..NMMMIkkkNMMMIHHkkNMMMHHHHHHh..........................................',
    '..NMMMIkkkNMMMHIHkkkNMMMHHHHHhh.........................................',
    '..NMMMIkkkNMMMHIHHkkNNMMMHHHHHhh........................................',
    '..NMMMIkkkNMMMHIHHkkkNMMMMHHHHHh........................................',
    '..NMMMIkkkNNMMMHIHHkkkNMMMMHHHHHh.......................................',
    '..NMMMIkkkkNMMMHIHHkkkkNMMMHHHHHh.......................................',
    '..NMMMIkkkkNMMMHHIHHkkkNNMMMHHHHh.......................................',
    '..NMMMIkkkkNMMMHHIHHkkkkNNMMMHHHh.......................................',
    '..NMMMIIkkkNMMMMHHIHHkkkkNNMMMHHH.......................................',
    '..NMMMHIkkkkNMMMHHIHHkkkkkNNMMMHHh......................................',
    '..NMMMHIkkkkNMMMHHHIHHkkkkkNNMMMHh......................................',
    '..NMMMHIkkkkNMMMMHHIHHkkkkkkNNMMMh......................................',
    '..NMMMHIkkkkNNMMMHHHIHHkkkkkkNNMMh......................................',
    '.INMMMHIkkkkkNMMMHHHIIHHkkkkkhHNNh......................................',
    '.INMMMHIkkkkkNMMMMHHHIHHkkkkkhHHNhh.....................................',
    '.INMMMHIIkkkkNNMMMHHHHIHHkkkkhHHHHHh....................................',
    '.INMMMHHIkkkkkNMMMHHHHIIHkkkkhHHHHHHh...................................',
    '.IHNMMHhIkkkkkNMMMMHHHHIHHkkkhHHHHHH....................................',
    '.IHNMMHhIkkkkkkNMMMHHHHhIHHkkhMHHHHhh...................................',
    '.IHNMMhMIkkkkkkNMMMHHHHhkIHHkhMMHHHhMNN.................................',
    '.IHNMhMMIkkkkkkNNMMMHHHkkIIHkhMMMHMMMMNN................................',
    '.IHkMhMMIIkkkkkhNMMMHHhkkkIIHhMMMHMMMMMNN...............................',
    '.IHkkNMMIIkkkkkhNNMMMHhkkkkIIhMhhHHMMMMMNN..............................',
    '.IHkkNMMIIkkkkhMMNMMMHhHkkkkkhkhHHHHHMMMMMNN............................',
    '.IHkkNMMIIIkkkhMMMNMMHhHkkkkkkkhHHHHHHMMMMMNN...........................',
    '.IHkkNMMIIIkkhNMMMNMMMIHHkkkkkkhHHHHHHHMMMMMMNN.........................',
    '.IHkkNMMMIIkkhNNMMMNMhIHHHkkkkkhhHHHHHHHMMMMMMNNN.......................',
    '.IHkkNMMMIHIkhkNMMMMNhIIHHkkkkkkhhHHHHHHHHMMMMMMNNN.....................',
    'IIHkkNNMMIHIhkkNMMMMNhHIHHHkkkkkkhhHHHHHHHHMMMMMMMMNNN..................',
    'IIHkkkNMMIIHHkkNNMMMMHHHIHHHkkkkkkkhHHHHHHHHHMMMMMMMMNNN................',
    'IIHkkkNMMMIHHkkkNMMMMHHHIIHHkkkkkkkkhhHHHHHHHHHMMMMMMMMMNNN.............',
    'IHHkkkNMMMIHHkkkNMMMMHHHHIIHHkkkkkkhkhhHHHHHHHHHHMMMMMMMMMNNN...........',
    'IHHkkkNMMMIHHkkkkNMMMMHHHHIHHHkkkkkkHIIhhHHHHHHHHHHHMMMMMMMMMNNN........',
    'IHHkkkNMMMIHHHkkkNMMMMHHHHHIHHHkkkIHHHIIhhHHHHHHHHHHHHHMMMMMMMMNNN......',
    'IHHkkkNMMMMIHHkkkNNMMMMHHHHIIHHHHkkkkHHHIIhhHHHHHHHHHHHHHHMMMMMMMMNN....',
    'IHHkkkNMMMMIHHkkkkNMMMMHHHHHIIHhkkkkkkHHHIIkhhHHHHHHHHHHHHHHHMMMMMMMNN..',
    'IHHkkkNNMMMIHHkkkkNNMMMMHHHHHHhhkkkkkkkHHHIIIkhhhhHHHHHHHHHHHHHHMMMMMMNN',
    'IHHkkkkNMMMIIHHkkkkNMMMMHHHHHHhhkkkkkkkkHHHHIIIkIIhhhhhhhhhhhhhhhhhhhhhh',
    'IHHkkkkNMMMHIHHkkkkNNMMMMHHHHHHkkkkkkkkkkkHHHHIIIkIIIhhhhhhhh...........',
    'IIHkkkkNMMMHIHHkkkkkNMMMMHHHHHHhkkkkkkkkkkkkHHHHIIIkIIIhhhhhhh..........',
    '.IHkkkkNMMMHIHHHkkkkNNMMMMHHHHHHhkkkkkkkkkkkkHHHHHIIIkkIIhhhhhhh........',
    '.IHkkkkNMMMMHIHHkkkkkNMMMMHHHHHHHhhkkkkkkkkkkkkHHHHHIIIkkIIhhhhhh.......',
    '.IHkkkkNMMMMHIHHkkkkkNNMMMMHHHHHHHhhkkkkkkkkkkkkkkHHHHIIIkIIIhhhhhh.....',
    '.IHHkkkhNMMMHIHHHkkkkkNMMMMMHHHHHhhhhkkkkkkkkkkkkkkkHHHHIIIkIIhhhhhh....',
    '.IHHkkhhNMMMHHIHHkkkkkkNMMMMHHHHHhNIhhhkkkkkkkkkkkkkkkHHHHIIIkIIhhhhh...',
    '..IHkkhhNMMMHHIHHkkkkkkNNMMMMHHHIMMNNhhhhkkkkkkkkkkkkkkkHHHHIIIkIIhh....',
    '..IHkhhhNMMMMHIIHHkkkkkkNMMMMMHMMMMMNNhhhhhkkkkkkkkkkkkkkkkHHHIIIhh.....',
    '..IHh.hhNNMMMHHIHHkkkkkkkNMMMhHHMMMMMNNIhhhhhhkkkkkkkkkkkkkkkHHHII......',
    '...Ih..hhNMMMHHIIHHkkkkkkkNhhhHHHMMMMMNNIIhhhhhhhhhhhhkkkkkkkkkHHHII....',
    '........hNMMMHHHIHHkkkkkkkkhhHHHHHMMMMMMNNIhhhhhhhhhhhhhhhhhhhhhhhhHI...',
    '........hNMMMMHHIIHHkkkkkkkkHHHHHHHMMMMMMNNIIhhhhhhhhhhhhhhhhhhh....h...',
    '.........hNMMMHHHIHHkkkkkkkhHHHHHHHHMMMMMMMNkIIhhhhhhhhhhhhhhhhh........',
    '.........hNMMMHHHIIHHkkkkkkkhHHHHHHHHHMMMMMMNNIIhhhhhhhhhhhhhhh.........',
    '..........NMMMMHHHIHHHkkkkkkkhhHHHHHHHHMMMMMMNNkIIhhhhhhhhhhhh..........',
    '..........hNMMMHHHhIHHHkkkkkkhhhHHHHHHHHHMMMMMNNkkIIhhhhhhhhh...........',
    '...........NMMMMHHhIIHHkkkkkkkhkhhHHHHHHHHMMMMMMNkkIIhhhhhhh............',
    '...........NNMMMHHhkIHHHkkkkkkhkkhhhhHHHHHHHMMMMMNNkkIhhhh..............',
    '............NMMMMHhkkIHHHkkkkkhkkkkIIhhhhHHHHHMMMMNNkkII................',
    '.............NMMMHhkkhIHHHkkkkkhkkkkIIhhhhhhhhHHMMMNNhhh................',
    '.............NNMMHkkkhhIHHHkkkkhkkkkkIhhhhhhhhhhhhhhMN..................',
    '..............NMMhkkkhhhIHHHkkkhkkkkkkIhhhhhhhhh....h...................',
    '...............NMhIkkhhhhIHHHkkkhhkkkkkIhhhhhh..........................',
    '...............NNh.Ikh.hhhIHHHkkhhhhhhkkI...............................',
    '................Nh..Ih....hIIHHkh......hh...............................',
    '............................IIHHh.......................................',
    '..............................IHH.......................................',
    '...............................IHh......................................',
    '................................I.......................................'] },
  rear: { x: 87, y: -6, rows: [
    '............................................................................hh...hh.........................',
    '..........................................................................hhhhh.hhhh........................',
    '..........................................................................MMMMMhMMMMM.......................',
    '....................................................................hhh..hNNNMMhNNMMM...hhh.................',
    '...................................................................hhhhhhhNNMMhhNNMMhhhhhhhhhhh.............',
    '..................................................................MMMMMhhhNNMMhhhNMMhhhhHHHHHhhh............',
    '..................................................................MMMMMhhhhNMhhhhNNhhhhhMMMHHhhhh...........',
    '.................................................................hNNNMhMMMMMhhhhhhHHHHHHNNMHHhhhhh..........',
    '...............................................................hhhNNMMhMMMMMHHHHHHHHHHHHhNMHHhhhhh..........',
    '..............................................................hhhhNNMMhNNNMMHHHHHHNNMMHHhhNHHhhhhhh.........',
    '.............................................................hhhhhNNMhhNNNMMNMMMHHhNMMHHhhhNkkkkhhhh........',
    '............................................................hMMMMMMNhhhNNNMhNNMMHHhNNMHhhhhkkkkkkhhhh.......',
    '............................................................hMMMMMhhhhhhNMMhhNMHHHhhNMHhhhhHHHkkkhhhhh......',
    '............................................................NNNNMHHHHHHHNNhhhNNHHhhhhNNkkkkhIHHkkhhhhh......',
    '...........................................................hNNNMMHHHHHHHhhhhhhNHhhhhhkkkkkkkIIHkkhhhhh......',
    '.........................................................NhhNNNMMMMMMHHhkkkkkkkNkkkkkHHHHkkkhIHkkkkkhh......',
    '........................................................NhHHhNNMhNMMMHHkkkkkkkkkkkkkkIIHHkkhhhIkkkkkhh......',
    '........................................................NHHHHNMhhhNMHHHHHHHkkkHHHHkkkhIHHkkhhhhIkkkkkh......',
    '.......................................................NNMMMHhNhhhNMHHhhIHHkkkIIHHkkkhIIHkkkkkkIkkkkkhh.....',
    '.......................................................NhNMMHHkkkkNMHHhhIHHkkkhIHHkkkhhIHkhkkkkIIkkkhkh.....',
    '......................................................NNhNMMHhkkkkkNHhhhIIHkkhhIHHkkhhhhIkkkkkkhIkkkhkh.....',
    '.....................................................NNNNNMHHhHHHHkkkkkkhIHkkhhhIHkkkkkkIkkkkkkhhIkkkkkh....',
    '.....................................................GNNNNMHHhIHHkkhkkkkkIIkkkkkIIkkkkkkIIkkkkkkhIIkkkkh....',
    '....................................................GGNNMNMHkhIHHkkhkkkkkkIIkkkkkIIkkkkkhIkkkkkkkIkkkkkkh...',
    '....................................................GNNNMhNHkkIHHkkhIHHHkkkkkkkkkIIkkkkkhIIkkkhkkIkkkkkkh...',
    '...................................................GGNNNMIHHkkIHHkkhIHHHkkkkkkkkkhIkkkkkhkIkkkkkkIkkkkkkh...',
    '...................................................GNNNMIIHkkkIIkkMHIHHkkkIIkkkkkkIkkkkkkkhIkhkkkIkkkkkkhh..',
    '..................................................GGNNNMIHHkkkkIkMHHIIHkkkhIkkkkkhIIkkkkkkkhIkkkkIkkkkkkkh..',
    '.................................................GGNNNMMIHHkkkNIIMHHhIHkkhkIkkkkkHHIkkkhkkkIHkkkkkIkkkkkkh..',
    '.................................................GNNNMMIIHkkkkNMMMHHHIHkkkkIIkkkhHHIIkkkkkkIHHkkkkIkkkkkkh..',
    '................................................GNNNNMMIHHkkkkNMMMHHIhIkkkkkIkkkHHHHIkkkkkkIHHkkkkIkkkkkkh..',
    '...............................................GGNNNMMMIHHkkkNMMMMHHIHIkkkkkIIkhHHHHIkkkkkkIHHkkkkIkkkkkkkh.',
    '..............................................GGNNNMMMIHHkkkkNMMMHHHIHHkkkkkNIIMHHHHIkkkkkkIIHkkkkIIkkkkkkh.',
    '.............................................GGNNNMMMMIHHkkkkNMMMHHHIHHkkkkkNMMMHHHHIkkkkkkkIHkkkkkIkkkkkkh.',
    '............................................GGNNNMMMMIHHkkkkNNMMMHHHIHkkkkkkNMMMHHHHIkkkkkkkIHkkkkkIkkkkkkh.',
    '............................................GNNNNMMMIIHHkkkkNMMMMHHIIHkkkkkkNMMMHHHHIkkkkkkkIHHkkkkIkkkkkkh.',
    '...........................................GNNNNMMMMIHHkkkkkNMMMHHHIHHkkkkkkNMMMHHHHIkkkkkkkIHHkkkkIkkkkkkh.',
    '..........................................GGNNNMMMMIHHkkkkkkNMMMHHHIHHkkkkkNNMMMHHHHIkkkkkkkIHHkkkkIIkkkkh..',
    '..........................................GNNNMMMMIIHHkkkkkNMMMMHHHIHHkkkkkNNMMMHHHHIkkkkkkkIHHkkkkkIkkkkh..',
    '.........................................GGNNMMMhhIHHkkkkkkNMMMHHHHIHHkkkkkNMMMMHHHHIkkkkkkkIIHkkkkkIkkkh...',
    '.........................................NNNhhh.NIHHkkkkkkNNMMMHHHIIHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkIIkkh...',
    '........................................Nhhh....IIHHkkkkkkNMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkIkh....',
    '...............................................NIHHkkkkkkNNMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkIkh....',
    '..............................................GIHHkkkkkkkNMMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkhhh....',
    '.............................................GGIHHkkkkkkhNMMMHHHHIIHkkkkkkhNMMMHHHHHIkkkkkkkhIHkkkkkhkhh....',
    '............................................GGIHHkkkkkkhNMMMMHHHHIHHkkkkkkhNMMMHHHHHIkkkkkkkhIHHkkkkhkkh....',
    '...........................................GGNIHkkkkkhhMNMMMHHHHHIHHkkkkkkhNMMMHHHHhIkkkkkkkhIHHkkkhkkkh....',
    '..........................................GGNIHHkkkhhMMNMMMMHHHHHIHHkkkkkkNNMMMHHHHhIkkkkkkkhIIHkkkhkkkkh...',
    '.........................................GGNNIHkkhhMMMMNMMMHHHHHIHHkkkkkkhNNMMMHHHHhIkkkkkkkhkIHkkhkkkkkh...',
    '........................................GGNNIIkhhNMMMMNNMMMHHHHhIHHkkkkkkhNMMMHHHHHhIkkkkkkkhkIHkkhkkkkkh...',
    '.......................................GGNNNHhhMNMMMMMNMMMHHHHhhIHHkkkkkkhNMMMHHHHHhIkkkkkkhhkIHkhkkkkkkkh..',
    '.....................................GGNNNNNMMMNNMMMMHNMMMHHHhMMIHkkkkkkhNNMMMHHHHHhIkkkkkkhkkkIkIkkkkkkkh..',
    '....................................GGNNNNNMMMNNMMMMHHNMMHHHhMMIHHkkkkkhhMNMMMHHHHhkIkkkkkhkkkkIhIkkkkkkkh..',
    '..................................GGNNNNNNMMMNNMMMMHHNMMMHhhNMMIHHkkkkkhNMNMMMHHHhhkIkkkkkhkkkkkhIkkkkkkkh..',
    '................................GGGNNNNNNMMMNNMMMMMHHNMMHhNNMMMIHHkkkkhkNMNMMMHHHhkkIkkkkhHkkkkkhIkkkkkkkh..',
    '.............................GGGGNNNNNNMMMMNNMMMMMHHHNMhhNNNMMMIHkkkkhkkNMNMMMHHhkkkIIkkkhHkkkkkkIkkkkkkkh..',
    '..........................GGGGNNNNNNNNMMMMNNMMMMMHHHHMhNNNNNMMMIHkkkhkkNMMNMMMHhhkkkkIkkhIHkkkkkkIIkkkkkkkh.',
    '......................GGGGGNNNNNNNNNMMMMMNNMMMMMHHHHHGGNNNNMMMIIHkkhkkkNMMNMMHHhIkkkkIkhkIHkkkkkkhIkkkkkkkh.',
    '..................GGGGGNNNNNNNNNNNMMMMMMNNMMMMMHHHHHHGNNNNMMMMIIHkhkkkkNMMNMMHhIkkkkkIkhkIHkkkkkkhIkkkkkkkh.',
    '..............GGGGNNNNNNNNNNNNNMMMMMMMNNMMMMMMHHHHHHGGNNNNMMMMIIkhkkkkkNMMNMMhHIkkkkkIhkhIHkkkkkkhIkkkkkkkh.',
    '...........GGGGNNNNNNNNNNNNNMMMMMMMMMNNMMMMMMHHHHHHGGNNNNMMMMIHHhkkkkkNMMMNMhhHIkkkkkkkkhIHkkkkkkhIkkkkkkkh.',
    '........GGGNNNNNNNNNNNNMMMMMMMMMMMMNNMMMMMMMHHHHHHHGNNNNNMMMMIHhkkkkkkNMMMNMhHHIkkkkkkkkhIHkkkkkkhIkkkkkkkh.',
    '.....NNNNNNNNNNNNNMMMMMMMMMMMMMMMNNNMMMMMMHHHHHHHHGNNNNNMMMMIIHHkkkkkkNMMMNhHHHIkkkkkkkkhIHHkkkkkkIkkkkkkkh.',
    '......hhhhNMMMMMMMMMMMMMMMMMMMMNNNMMMMMMMHHHHHHHHGGNNNNMMMMMIHHHkkkkkNNMMMHHHHIIkkkkkkkkhIHHkkkkkkIkkkkkkkh.',
    '...........hhhhhMMMMMMMMMMMMNNNMMMMMMMMHHHHHHHHHGGNNNNMMMMMMIHHkkkkkkNMMMMHHHHIIkkkkkkkkhIHHkkkkkkIIkkkkkkh.',
    '.................hhhhhhhNNNNMMMMMMMMMHHHHHHHHHHGGNNNNNMMMMMIHHHkkkkkkNMMMMHHHHIkkkkkkkkkhIHHkkkkkkIIkkkkkkh.',
    '..................IIINNNNMMMMMMMMMMHHHHHHHHHHhGGNNNNNMMMMMMIHHkkkkkkkNMMMMHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '...............IINNNNMMMMMMMMMMMMHHHHHHHHHHHhGGNNNNNMMMMMMIIHHkkkkkkkNMMMHHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '.............INNNNMMMMMMMMMMMMMHHHHHHHHHHHhhGGNNNNNMMMMMMMIHHkkkkkkkNNMMMHHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '..........NNNNMMMMMMMMMMMMMHHHHHHHHHHHHHHhhGGNNNNNMMMMMMMIIHHkkkkkkkNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkkh',
    '.......NNNNMMMMMMMMMMMMMHHHHHHHHHHHHHHHhhkGGNNNNNMMMMMMMhIHHkkkkkkkkNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkkh',
    '.....NNNMMMMMMMMMMMMHHHHHHHHHHHHHHHHHhhkkGGNNNNNMMMMMMMhIIHHkkkkkkkhNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkh.',
    '..NNNMMMMMMMMMMHHHHHHHHHHHHHHHHHHHHhhkkGGNNNNNNMMMMMMMMhIHHkkkkkkkkhNMMMHHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkh.',
    'NMMMMMMMMMMHHHHHHHHHHHHHHHHHHHHHhhhkkkGGNNNNNNMMMMMMMMhIHHHkkkkkkkkNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkkkh..',
    '.hhhhhhhhhhhhhHHHHHHHHHHHHHHhhhhIkkkGGNNNNNNNMMMMMMMMhIIHHkkkkkkkkhNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkkh...',
    '...............hhhhhhhhhhhhhIIkkkkGGNNNNNNNMMMMMMMMMhkIHHHkkkkkkkhhNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkh....',
    '.................hhhhhhhIIIIkkkkGGGNNNNNNNMMMMMMMMhhkIHHHkkkkkkkkhNNMMMHHHHHHIIkkkkkkkkhkIHHkkkkkkhIkkh.....',
    '..................hhhIIIIkkkkkGGNNNNNNNNMMMMMMMMMhhkIIHHkkkkkkkkhkNMMMMHHHHHhIkkkkkkkkkhkIHHkkkkkkhIkhh.....',
    '..................IIIIkkkkkkGGNNNNNNNNMMMMMMMMMMhhkIIHHHkkkkkkkkhkNMMMMHHHHHhIkkkkkkkkkhkIHHkkkkkkhkhh......',
    '................IIIkkkkkkkGGNNNNNNNNMMMMMMMMMMMhIkkIHHHkkkkkkkkhkNNMMMHHHHHHhIkkkkkkkkkhkIHHkkkkkkhkh.......',
    '..............IIkkkkkkkkGGNNNNNNNNMMMMMMMMMMMhhIkkIHHHkkkkkkkkhhkNMMMMHHHHHhkIkkkkkkkkhkkIHHkkkkkkhh........',
    '............IIkkkkkkkkGGNNNNNNNNMMMMMMMMMMMMhhIkIIHHHkkkkkkkkkhkkNMMMMHHHHHhkIkkkkkkkkhkkIHkkkkkkhh.........',
    '............hhhhhhhhGGNNNNNNNNMMMMMMMMMMMMhhIIkIIHHHkkkkkkkkkhkkNMMMMHHHHHHhkIkkkkkkkkhkIIHkkkkkkh..........',
    '..................GGGNNNNNNMMMMMMMMMMMMMhhIIkkIIHHHkkkkkkkkkhkkkNMMMMHHHHHhkIkkkkkkkkkhkIHHkkkkkh...........',
    '.................GGNNNNNNMMMMMMMMMMMMMhhIIkkkIIHHHkkkkkkkkkhhkkNNMMMHHHHHHhkIkkkkkkkkkhkIHHkkkkh............',
    '...............NGNNNNNNMMMMMMMMMhhhhhhIIkkkkIHHHHkkkkkkkkkkhkkkNMMMMHHHHHHhkIkkkkkkkkhhkIHHkkkh.............',
    '..............NNhhhhhhhhhhhhhhhhhhhIIIkkkkkIHHHHkkkkkkkkkkhkkkNMMMMHHHHHHhkIIkkkkkkkkhkkIHHkkh..............',
    '..............h..................IIIkkkkkIIHHHkkkkkkkkkkkhkkkkNMMMMHHHHHHhkIkkkkkkkkkhkkIHkhh...............',
    '...............................IIIkkkkkkIIHHHkkkkkkkkkkkhkkkkNMMMMHHHHHHhkkIkkkkkkkkkhkkIHh.................',
    '..............................IIkkkkkkkIIHHHkkkkkkkkkkkhkkkkNNMMMMHHHHHHhkkIkkkkkkkkhkkh.h..................',
    '............................IIkkkkkkkkIIHHkkkkkkkkkkkhhkkkkkNMMMMHHHHHHhkkIkkkkkkkkkhhh.....................',
    '............................hhhhhhhhhIIHHkkkkkkkkkkhhkkkkkkNMMMMHHHHHHHhkkIkkkkkkkhhh.......................',
    '....................................IIHHkkkkkkkhhhhIkkkkkkNNMMMMHHHHHHhkkkIkkkkkkhh.........................',
    '...................................IIHkkkkhhhhh...IkkkkkkkNMMMMHHHHHHhhkkkIkkkkkh...........................',
    '..................................IHHhhhhh.......IkkkkkkkNNMMMHHHHHHhhkkkkIkkkhh............................',
    '...................................h............IkkkkkkkkNMMMMHHHHhhkkkkhIIkhh..............................',
    '...............................................IkkkhhhhhNMMMMHHHhhIkkkhh.Ikh................................',
    '...............................................hhhh.....NMMMHHhh..Ihh.......................................',
    '.......................................................NNMMHhh..............................................',
    '.......................................................NMhh.................................................',
    '.......................................................hh...................................................'] },
  back: { x: 90, y: -7, rows: [
    '............................................................................hh...hh.........................',
    '..........................................................................hhhhh.hhhh........................',
    '..........................................................................MMMMMhMMMMM.......................',
    '....................................................................hhh..hNNNMMhNNMMM...hhh.................',
    '...................................................................hhhhhhhNNMMhhNNMMhhhhhhhhhhh.............',
    '..................................................................MMMMMhhhNNMMhhhNMMhhhhHHHHHhhh............',
    '..................................................................MMMMMhhhhNMhhhhNNhhhhhMMMHHhhhh...........',
    '.................................................................hNNNMhMMMMMhhhhhhHHHHHHNNMHHhhhhh..........',
    '...............................................................hhhNNMMhMMMMMHHHHHHHHHHHHhNMHHhhhhh..........',
    '..............................................................hhhhNNMMhNNNMMHHHHHHNNMMHHhhNHHhhhhhh.........',
    '.............................................................hhhhhNNMhhNNNMMNMMMHHhNMMHHhhhNkkkkhhhh........',
    '............................................................hMMMMMMNhhhNNNMhNNMMHHhNNMHhhhhkkkkkkhhhh.......',
    '............................................................hMMMMMhhhhhhNMMhhNMHHHhhNMHhhhhHHHkkkhhhhh......',
    '............................................................NNNNMHHHHHHHNNhhhNNHHhhhhNNkkkkhIHHkkhhhhh......',
    '...........................................................hNNNMMHHHHHHHhhhhhhNHhhhhhkkkkkkkIIHkkhhhhh......',
    '.........................................................NhhNNNMMMMMMHHhkkkkkkkNkkkkkHHHHkkkhIHkkkkkhh......',
    '........................................................NhHHhNNMhNMMMHHkkkkkkkkkkkkkkIIHHkkhhhIkkkkkhh......',
    '........................................................NHHHHNMhhhNMHHHHHHHkkkHHHHkkkhIHHkkhhhhIkkkkkh......',
    '.......................................................NNMMMHhNhhhNMHHhhIHHkkkIIHHkkkhIIHkkkkkkIkkkkkhh.....',
    '.......................................................NhNMMHHkkkkNMHHhhIHHkkkhIHHkkkhhIHkhkkkkIIkkkhkh.....',
    '......................................................NNhNMMHhkkkkkNHhhhIIHkkhhIHHkkhhhhIkkkkkkhIkkkhkh.....',
    '.....................................................NNNNNMHHhHHHHkkkkkkhIHkkhhhIHkkkkkkIkkkkkkhhIkkkkkh....',
    '.....................................................GNNNNMHHhIHHkkhkkkkkIIkkkkkIIkkkkkkIIkkkkkkhIIkkkkh....',
    '....................................................GGNNMNMHkhIHHkkhkkkkkkIIkkkkkIIkkkkkhIkkkkkkkIkkkkkkh...',
    '....................................................GNNNMhNHkkIHHkkhIHHHkkkkkkkkkIIkkkkkhIIkkkhkkIkkkkkkh...',
    '...................................................GGNNNMIHHkkIHHkkhIHHHkkkkkkkkkhIkkkkkhkIkkkkkkIkkkkkkh...',
    '...................................................GNNNMIIHkkkIIkkMHIHHkkkIIkkkkkkIkkkkkkkhIkhkkkIkkkkkkhh..',
    '..................................................GGNNNMIHHkkkkIkMHHIIHkkkhIkkkkkhIIkkkkkkkhIkkkkIkkkkkkkh..',
    '.................................................GGNNNMMIHHkkkNIIMHHhIHkkhkIkkkkkHHIkkkhkkkIHkkkkkIkkkkkkh..',
    '.................................................GNNNMMIIHkkkkNMMMHHHIHkkkkIIkkkhHHIIkkkkkkIHHkkkkIkkkkkkh..',
    '................................................GNNNNMMIHHkkkkNMMMHHIhIkkkkkIkkkHHHHIkkkkkkIHHkkkkIkkkkkkh..',
    '...............................................GGNNNMMMIHHkkkNMMMMHHIHIkkkkkIIkhHHHHIkkkkkkIHHkkkkIkkkkkkkh.',
    '..............................................GGNNNMMMIHHkkkkNMMMHHHIHHkkkkkNIIMHHHHIkkkkkkIIHkkkkIIkkkkkkh.',
    '.............................................GGNNNMMMMIHHkkkkNMMMHHHIHHkkkkkNMMMHHHHIkkkkkkkIHkkkkkIkkkkkkh.',
    '............................................GGNNNMMMMIHHkkkkNNMMMHHHIHkkkkkkNMMMHHHHIkkkkkkkIHkkkkkIkkkkkkh.',
    '............................................GNNNNMMMIIHHkkkkNMMMMHHIIHkkkkkkNMMMHHHHIkkkkkkkIHHkkkkIkkkkkkh.',
    '...........................................GNNNNMMMMIHHkkkkkNMMMHHHIHHkkkkkkNMMMHHHHIkkkkkkkIHHkkkkIkkkkkkh.',
    '..........................................GGNNNMMMMIHHkkkkkkNMMMHHHIHHkkkkkNNMMMHHHHIkkkkkkkIHHkkkkIIkkkkh..',
    '..........................................GNNNMMMMIIHHkkkkkNMMMMHHHIHHkkkkkNNMMMHHHHIkkkkkkkIHHkkkkkIkkkkh..',
    '.........................................GGNNMMMhhIHHkkkkkkNMMMHHHHIHHkkkkkNMMMMHHHHIkkkkkkkIIHkkkkkIkkkh...',
    '.........................................NNNhhh.NIHHkkkkkkNNMMMHHHIIHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkIIkkh...',
    '........................................Nhhh....IIHHkkkkkkNMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkIkh....',
    '...............................................NIHHkkkkkkNNMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkIkh....',
    '..............................................GIHHkkkkkkkNMMMMHHHHIHHkkkkkkNMMMHHHHHIkkkkkkkhIHkkkkkkhhh....',
    '.............................................GGIHHkkkkkkhNMMMHHHHIIHkkkkkkhNMMMHHHHHIkkkkkkkhIHkkkkkhkhh....',
    '............................................GGIHHkkkkkkhNMMMMHHHHIHHkkkkkkhNMMMHHHHHIkkkkkkkhIHHkkkkhkkh....',
    '...........................................GGNIHkkkkkhhMNMMMHHHHHIHHkkkkkkhNMMMHHHHhIkkkkkkkhIHHkkkhkkkh....',
    '..........................................GGNIHHkkkhhMMNMMMMHHHHHIHHkkkkkkNNMMMHHHHhIkkkkkkkhIIHkkkhkkkkh...',
    '.........................................GGNNIHkkhhMMMMNMMMHHHHHIHHkkkkkkhNNMMMHHHHhIkkkkkkkhkIHkkhkkkkkh...',
    '........................................GGNNIIkhhNMMMMNNMMMHHHHhIHHkkkkkkhNMMMHHHHHhIkkkkkkkhkIHkkhkkkkkh...',
    '.......................................GGNNNHhhMNMMMMMNMMMHHHHhhIHHkkkkkkhNMMMHHHHHhIkkkkkkhhkIHkhkkkkkkkh..',
    '.....................................GGNNNNNMMMNNMMMMHNMMMHHHhMMIHkkkkkkhNNMMMHHHHHhIkkkkkkhkkkIkIkkkkkkkh..',
    '....................................GGNNNNNMMMNNMMMMHHNMMHHHhMMIHHkkkkkhhMNMMMHHHHhkIkkkkkhkkkkIhIkkkkkkkh..',
    '..................................GGNNNNNNMMMNNMMMMHHNMMMHhhNMMIHHkkkkkhNMNMMMHHHhhkIkkkkkhkkkkkhIkkkkkkkh..',
    '................................GGGNNNNNNMMMNNMMMMMHHNMMHhNNMMMIHHkkkkhkNMNMMMHHHhkkIkkkkhHkkkkkhIkkkkkkkh..',
    '.............................GGGGNNNNNNMMMMNNMMMMMHHHNMhhNNNMMMIHkkkkhkkNMNMMMHHhkkkIIkkkhHkkkkkkIkkkkkkkh..',
    '..........................GGGGNNNNNNNNMMMMNNMMMMMHHHHMhNNNNNMMMIHkkkhkkNMMNMMMHhhkkkkIkkhIHkkkkkkIIkkkkkkkh.',
    '......................GGGGGNNNNNNNNNMMMMMNNMMMMMHHHHHGGNNNNMMMIIHkkhkkkNMMNMMHHhIkkkkIkhkIHkkkkkkhIkkkkkkkh.',
    '..................GGGGGNNNNNNNNNNNMMMMMMNNMMMMMHHHHHHGNNNNMMMMIIHkhkkkkNMMNMMHhIkkkkkIkhkIHkkkkkkhIkkkkkkkh.',
    '..............GGGGNNNNNNNNNNNNNMMMMMMMNNMMMMMMHHHHHHGGNNNNMMMMIIkhkkkkkNMMNMMhHIkkkkkIhkhIHkkkkkkhIkkkkkkkh.',
    '...........GGGGNNNNNNNNNNNNNMMMMMMMMMNNMMMMMMHHHHHHGGNNNNMMMMIHHhkkkkkNMMMNMhhHIkkkkkkkkhIHkkkkkkhIkkkkkkkh.',
    '........GGGNNNNNNNNNNNNMMMMMMMMMMMMNNMMMMMMMHHHHHHHGNNNNNMMMMIHhkkkkkkNMMMNMhHHIkkkkkkkkhIHkkkkkkhIkkkkkkkh.',
    '.....NNNNNNNNNNNNNMMMMMMMMMMMMMMMNNNMMMMMMHHHHHHHHGNNNNNMMMMIIHHkkkkkkNMMMNhHHHIkkkkkkkkhIHHkkkkkkIkkkkkkkh.',
    '......hhhhNMMMMMMMMMMMMMMMMMMMMNNNMMMMMMMHHHHHHHHGGNNNNMMMMMIHHHkkkkkNNMMMHHHHIIkkkkkkkkhIHHkkkkkkIkkkkkkkh.',
    '...........hhhhhMMMMMMMMMMMMNNNMMMMMMMMHHHHHHHHHGGNNNNMMMMMMIHHkkkkkkNMMMMHHHHIIkkkkkkkkhIHHkkkkkkIIkkkkkkh.',
    '.................hhhhhhhNNNNMMMMMMMMMHHHHHHHHHHGGNNNNNMMMMMIHHHkkkkkkNMMMMHHHHIkkkkkkkkkhIHHkkkkkkIIkkkkkkh.',
    '..................IIINNNNMMMMMMMMMMHHHHHHHHHHhGGNNNNNMMMMMMIHHkkkkkkkNMMMMHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '...............IINNNNMMMMMMMMMMMMHHHHHHHHHHHhGGNNNNNMMMMMMIIHHkkkkkkkNMMMHHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '.............INNNNMMMMMMMMMMMMMHHHHHHHHHHHhhGGNNNNNMMMMMMMIHHkkkkkkkNNMMMHHHHHIkkkkkkkkkhIHHkkkkkkhIkkkkkkkh',
    '..........NNNNMMMMMMMMMMMMMHHHHHHHHHHHHHHhhGGNNNNNMMMMMMMIIHHkkkkkkkNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkkh',
    '.......NNNNMMMMMMMMMMMMMHHHHHHHHHHHHHHHhhkGGNNNNNMMMMMMMhIHHkkkkkkkkNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkkh',
    '.....NNNMMMMMMMMMMMMHHHHHHHHHHHHHHHHHhhkkGGNNNNNMMMMMMMhIIHHkkkkkkkhNMMMMHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkh.',
    '..NNNMMMMMMMMMMHHHHHHHHHHHHHHHHHHHHhhkkGGNNNNNNMMMMMMMMhIHHkkkkkkkkhNMMMHHHHHHIkkkkkkkkhkIHHkkkkkkhIkkkkkkh.',
    'NMMMMMMMMMMHHHHHHHHHHHHHHHHHHHHHhhhkkkGGNNNNNNMMMMMMMMhIHHHkkkkkkkkNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkkkh..',
    '.hhhhhhhhhhhhhHHHHHHHHHHHHHHhhhhIkkkGGNNNNNNNMMMMMMMMhIIHHkkkkkkkkhNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkkh...',
    '...............hhhhhhhhhhhhhIIkkkkGGNNNNNNNMMMMMMMMMhkIHHHkkkkkkkhhNMMMMHHHHHhIkkkkkkkkhkIHHkkkkkkhIkkkh....',
    '.................hhhhhhhIIIIkkkkGGGNNNNNNNMMMMMMMMhhkIHHHkkkkkkkkhNNMMMHHHHHHIIkkkkkkkkhkIHHkkkkkkhIkkh.....',
    '..................hhhIIIIkkkkkGGNNNNNNNNMMMMMMMMMhhkIIHHkkkkkkkkhkNMMMMHHHHHhIkkkkkkkkkhkIHHkkkkkkhIkhh.....',
    '..................IIIIkkkkkkGGNNNNNNNNMMMMMMMMMMhhkIIHHHkkkkkkkkhkNMMMMHHHHHhIkkkkkkkkkhkIHHkkkkkkhkhh......',
    '................IIIkkkkkkkGGNNNNNNNNMMMMMMMMMMMhIkkIHHHkkkkkkkkhkNNMMMHHHHHHhIkkkkkkkkkhkIHHkkkkkkhkh.......',
    '..............IIkkkkkkkkGGNNNNNNNNMMMMMMMMMMMhhIkkIHHHkkkkkkkkhhkNMMMMHHHHHhkIkkkkkkkkhkkIHHkkkkkkhh........',
    '............IIkkkkkkkkGGNNNNNNNNMMMMMMMMMMMMhhIkIIHHHkkkkkkkkkhkkNMMMMHHHHHhkIkkkkkkkkhkkIHkkkkkkhh.........',
    '............hhhhhhhhGGNNNNNNNNMMMMMMMMMMMMhhIIkIIHHHkkkkkkkkkhkkNMMMMHHHHHHhkIkkkkkkkkhkIIHkkkkkkh..........',
    '..................GGGNNNNNNMMMMMMMMMMMMMhhIIkkIIHHHkkkkkkkkkhkkkNMMMMHHHHHhkIkkkkkkkkkhkIHHkkkkkh...........',
    '.................GGNNNNNNMMMMMMMMMMMMMhhIIkkkIIHHHkkkkkkkkkhhkkNNMMMHHHHHHhkIkkkkkkkkkhkIHHkkkkh............',
    '...............NGNNNNNNMMMMMMMMMhhhhhhIIkkkkIHHHHkkkkkkkkkkhkkkNMMMMHHHHHHhkIkkkkkkkkhhkIHHkkkh.............',
    '..............NNhhhhhhhhhhhhhhhhhhhIIIkkkkkIHHHHkkkkkkkkkkhkkkNMMMMHHHHHHhkIIkkkkkkkkhkkIHHkkh..............',
    '..............h..................IIIkkkkkIIHHHkkkkkkkkkkkhkkkkNMMMMHHHHHHhkIkkkkkkkkkhkkIHkhh...............',
    '...............................IIIkkkkkkIIHHHkkkkkkkkkkkhkkkkNMMMMHHHHHHhkkIkkkkkkkkkhkkIHh.................',
    '..............................IIkkkkkkkIIHHHkkkkkkkkkkkhkkkkNNMMMMHHHHHHhkkIkkkkkkkkhkkh.h..................',
    '............................IIkkkkkkkkIIHHkkkkkkkkkkkhhkkkkkNMMMMHHHHHHhkkIkkkkkkkkkhhh.....................',
    '............................hhhhhhhhhIIHHkkkkkkkkkkhhkkkkkkNMMMMHHHHHHHhkkIkkkkkkkhhh.......................',
    '....................................IIHHkkkkkkkhhhhIkkkkkkNNMMMMHHHHHHhkkkIkkkkkkhh.........................',
    '...................................IIHkkkkhhhhh...IkkkkkkkNMMMMHHHHHHhhkkkIkkkkkh...........................',
    '..................................IHHhhhhh.......IkkkkkkkNNMMMHHHHHHhhkkkkIkkkhh............................',
    '...................................h............IkkkkkkkkNMMMMHHHHhhkkkkhIIkhh..............................',
    '...............................................IkkkhhhhhNMMMMHHHhhIkkkhh.Ikh................................',
    '...............................................hhhh.....NMMMHHhh..Ihh.......................................',
    '.......................................................NNMMHhh..............................................',
    '.......................................................NMhh.................................................',
    '.......................................................hh...................................................'] },
};
const FAR: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: 21, y: -18, rows: [
    '.........N.........',
    '.........NNM.......',
    '........NNMMh......',
    '.......NNNMMMHH....',
    '.......NNMMMHHHHkk.',
    '......NNNMMMHHHHkk.',
    '......NNNMMMHHHHkk.',
    '.....NNNMNMMHHHkkk.',
    '.....NNNMNMHHHHkkkh',
    '.....NNNNMMHHIHkkkh',
    '....NNNMNMMHIIHkkkh',
    '....NNNMNMMHIHHkkkh',
    '....NNNMNMMHIHHkkkh',
    '...NNNNNNMMHIHHkkkh',
    '...NNNMNMMHHIHHkkkh',
    '...NNNMNMMHHIHHkkkh',
    '..NNNNMNMMHHIHHkkkh',
    '..NNNNMNMMHHIHHkkkh',
    '..NNNMMNMMHIIHkkkkh',
    '..NNNMNMMMHIIHkkkkh',
    '..NNNMNMMMHIHHkkkkh',
    '.GNNNMNMMHHIHHkkkkh',
    '.GNNNMNMMHHIHHkkkkh',
    '.GNNMMNMMHHIHHkkkkh',
    '.GNNMMNMMHHIHHkkkkh',
    '.GNNMMNMMHHIHHkkkkh',
    '.GNNMNNMMHHIHHkkkkh',
    'GGNNMNMMMHHIHHkkkkh',
    'GGNNMNMMMHHIHHkkkkh',
    'GNNNMNMMMHHIHHkkkkh',
    'GNNNMNMMMHHIHHkkkkh',
    'GNNNMNMMMHHIHHkkkkh',
    'GNNMMNMMMHHIHHkkkkh',
    'GNNMMNMMHHHIHHkkkkh',
    'GNNMMNMMHHHIHHkkkkh',
    'GGNMMNMMHHHIHHkkkkh',
    '.GNMhNMMHHHIHHkkkkh',
    '.GNh.NMMHHHIHHkkkkh',
    '.GNh.NMMHHHIHHkkkkh',
    '.Gh..NMMHHHIHHkkkkh',
    '.N...NMMHHHIHHkkkkh',
    '.....NMMHHHIHHkkkkh',
    '.....NMMHHHIHHkkkkh',
    '.....NMMMHHIHHkkkkh',
    '.....NNMMHhIHHkkkk.',
    '......NMMH.IHHkkkk.',
    '......NMMh.IHHkkkh.',
    '......NMMh.IHHkkkh.',
    '......NMM..IHHkkk..',
    '......NNh..IIHHkh..',
    '.......Nh...IHHkh..',
    '.......N....IHHk...',
    '............IHHk...',
    '............IHHh...',
    '............IHHh...',
    '.............IH....',
    '.............Ih....',
    '.............Ih....',
    '.............I.....'] },
};
const PLUMES: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  front: { x: 21, y: 22, rows: [
    '.........................II.....................',
    '.........................I......NN..............',
    '........................Ik.....NN...............',
    '.....................N.IIk....NNH...............',
    '................N...NH.IHk...NNHH...............',
    '................N...NHIIHk...NMH.......I........',
    '...............NHH.NMHIHkk..NMHH.....II.........',
    '...............NMH.NMHHHkk.NMMHH....IIk.........',
    '...............NMHNMMHHHkk.NMHHH..IIHk..........',
    '...............NMSSTTTTTkkNMMHHH.IIHkk..........',
    '............I..SSSSTTTTUUkNMHHH.IHHkk...........',
    '............IkSSTTTTUUUUUUMMHHHIHHkkk...........',
    '............ISSTTTUUUhhhUUUHHHIHHkkk.....NNN....',
    '............SSTTUUUUhhhhUUUHHIIHkkkk..NNNHH.....',
    '............STTUUUUUUhhUUUUHHIHHkkk.NNNMHH......',
    '...........STTUUUUUUUUUUUUUHIHkkkkNNMMMHH.......',
    '..........TTTUUVUUUUUUUUUVHIHkkkkNNMMHHH........',
    '..........TTUVVUVVVVVVVVVVIHkkkkNMMMHHH.........',
    '..........TUUUVVVVVVVVVVVVHkkkNNMMHHHH..IIIII...',
    '..........TUUVVVVVhhhhhhHHkkkNMMHHHHHIIIHHk.....',
    '..........UUVVVVhhhhhhhhhkkkNMHHHHHIHHHHkk......',
    '.........TUUVVhhhhhhhhhhhhMMHHHHHIHHHkkkk.......',
    '.........TUVV..........hhhhHHHHIHHHkkkkk........',
    '.........TUV............hhHhHHHHkkkkkk..........',
    '.........UVV.............hhhkkkkkkkkIIII........',
    '..........V...............hhkkHHIHHHHHHHII......',
    '..........V...............hhhhkkkkkkkkkkk.......',
    '..........................hhhhhkkkkkkkk.........',
    '...........................hhhh.................',
    '........................hhhhhh..................',
    '......................hhhhh.h...................',
    '...............hh...hhhhhhhhhh..................',
    '.........hhhhhhhhhhhhhhhhhhhMMMhhh..............',
    '.......hhhhhhhhhhhhhhhhhhhhhMMMhhhhh............',
    '......hMMMMMhhhkkkkkkhhhhhhNNMMhMMMMh...........',
    '......MMMMMMhhhkkkkkkhhhhhhNNMMNNNMMM...........',
    '....hhNNNNMMMhhIIHHkkhhhhhhNNMMNNNMMM...........',
    '...hhhNNNNMMkkkkIHHkkhhhhhhMNNMhNNNMhhhh........',
    '..hhhhNNNMMMkkkkIIHkhkkkkhhNMMMhHNNMhhhhh.......',
    '.MMMMMhNNMMhHHHkkIHkkkkkkhNNMMMHHHNMHHhhhh......',
    '.MMMMMMNNMhhIHHkkkIIHHkkkhNNMMMNMMMHHHkkkkk.....',
    'hNNNMMMhNhhhhIHkkkhIHHkkhhNNMMhhNMMHHHkkkkkh....',
    'hNNNMMhHHHHHHIHkkhhIHHkkhHNNMMhhNNMHHhIHHkkk....',
    '.NNMMhhHHHHHHhIkkkkhIHkhHHHNMhhhhNMHHhIIHkkkh...',
    '.NNMM.hNMMMHHhIIkkkkIHkMHHHhkkkkkkNMHkkIHHkkhh..',
    '.NNM...NMMHHHh.HHHHkkIMMHHHhkkkkkkkNNkkkIHkkkkh.',
    '..N....NMMHHH..IIHHkkhMMHHHHHHHkkkHHHHkkkIkhkkk.',
    '.......hNMHH....IHHkkhNMHHhIHHHkkkIIHHkkkhkkkkkh',
    '........NMHh....IHHkh.NMHHhIIHHkkhhIHHkkkIkkkkkh',
    '........NNH.....hIHk..hNHhhhIHHkkhkIIHkkkhIkkkkh',
    '.........N.......IIh..hNNkkkIIHkkkkkIHHkhhhIkkkh',
    '..................I...kkkkkkkIHkhkkkhIHk...IIkk.',
    '......................kkkkkkkhIkkkkk..Ih....IIk.',
    '......................HHHHkkkhIkkkkh..........I.',
    '......................hIHHkkkhIkkkkh............',
    '......................hIHHkkkhhIkkk.............',
    '.......................IHHkkkhhhIk..............',
    '.......................hIHkkhh...I..............',
    '........................IHkk....................',
    '........................hIkh....................',
    '.........................II.....................'] },
  side: { x: 15, y: 23, rows: [
    '..................N.......I............',
    '..................N......I.............',
    '.................NMH....Ik.............',
    '.............I...NHH...IHk.............',
    '.............I..NMHH..IHkk......N......',
    '............IHk.NMHH.IHHkk....NN.......',
    '............IHkNMMHH.IHkkk...NMH.......',
    '............IHkNMMHHIHHkk..NNMH........',
    '............IHkkMHHHIHkkk.NNMHH........',
    '............IHkkMHHHHHkkkNMMHHH........',
    '............IHkkMHHIHkkkNMMHHH.........',
    '........SSSSTTUUHHHHHkkNNMMHHH.....II..',
    '.....SSSSTTTTTUUUHIHkkkNMMHHH...IIIk...',
    '....SSSTTTTThhhUUUHkkkNMMHHH.IIIHHk....',
    '...SSTTTUUUUhhhUUIHkkNMMHHHhIIHHkk.....',
    '..STTTUUUUUUUhhUUHkkNMMHHHIIHHHkkk.....',
    '..TTTUUVUUUUUUUUUkkMMHHHHIIHHkkkk......',
    '..TTUVVUUUUUVVVVVkkMHHHhIHHHkkkk.......',
    '.TTUUUVVVVVVVVVVVhMHHHIIHHkkkkk..NNNNNN',
    '.TUUVVVVVVVVVVVVVhhHHHHHkkkkkhNNNMMMHH.',
    '.TUVVVVV.......hhhhhHHkkkkkNNNMMMHHH...',
    '.TUVVV..........hhhhkkkkNNNMMMMHHHH....',
    '.UVVV............hhhkhMMNMMMHHHHHH.....',
    '.UVV.............hhhhMMMHHHHHHHH.......',
    '.VV...............hhhHHHHHHHhhIII......',
    '.VV...............hhhhhhIIIIIIHHHIIII..',
    '.V................hhhhHHHHHHHHkkkkk....',
    '..................hhhhkkkkkkkkkkk......',
    '..................hhhHHkkkkkkkk........',
    '..................hhhkkHHHHIIII........',
    '..................hhhhkkkkkkHHII.......',
    '...................hhhhhkkkkkkkkI......',
    '..........hhhhhhhhhhhhhhhh.............',
    '........hhhhhhhhhhhhhhhhhhhhh..........',
    '...hhh.hhhhhhhhhhhhhhhhhhhhhhh.........',
    '..hhhh.hhhhhhhhhhhhMMMMMMhhhhh.........',
    '..hhhhhhhhhhhMMMMMMMMMMMhHHHHHh........',
    '.kkkkkkMMMMMMMMMMMMNNNNMMHHHHHHh.......',
    'hkkkkkkNNNNMMNNNMMMhNNNMMNMMHHHh.......',
    'kkkkkkhNNNMMMNNNMMhhNNNMMhNMHHHhh......',
    'IHHHkkhhNNMMhhNNMMhhhNNMhhNNMHhhh......',
    'IHHkkkhhNNMMhhhNMhhhhhNMhhhNNHhhhh.....',
    'IIHkkhMMMNMMMMMhNHHHHhkkkkkhNNkkkk.....',
    'hIHkkMMMMMMMMMMhHHHHHHkkkkkkkkkkkkh....',
    '.IHkNNNNMNNNNMMhNMMHHHHHHHkkHHHHkkh....',
    '.Ik.hNNNMNNNNMMMNMMHHHhIHHkkhIHHkkh....',
    '.....NNMMhNNNMMhhNMHHHkIHHkkhIHHkkhh...',
    '.....NNMMhNNNMMhhNMHHkkhIHkkhhIHkkkkh..',
    '......NMhhhNNMhkkkNHHHkkIIkkkkIIkkkkk..',
    '......HHHHHNNMkkkkhNHHkkhIkkkkhIkkkkk..',
    '......HHHHHHNIHHkkkIHHkkhkkkkkhIkkkkkh.',
    '......MMMMHHhIHHkkhhIHkkhkkkkkkIkkkkk..',
    '......NNMMHHhIHHkkhhIIkkhIkkkkkhIkkkk..',
    '......hNMMHHhhIHkhhhhIkkhhIkkkkkIkkkk..',
    '.......NMMHHhhIIkhhhhhIhhhIkkkkhhIkkh..',
    '.......hNMHhhhhhhhhh....hhIIkkkhhIIk...',
    '........NHhhhh...........hhIkkkhhhII...',
    '.........N................hhIkhhhh.....',
    '...........................hhIhh.......',
    '............................hh.........'] },
  back: { x: 14, y: 23, rows: [
    '.................N.......I............',
    '.................N......I.............',
    '................NMH....Ik.............',
    '............I...NHH...IHk.............',
    '............I..NMHH..IHkk......N......',
    '...........IHk.NMHH.IHHkk....NN.......',
    '...........IHkNMMHH.IHkkk...NMH.......',
    '...........IHkNMMHHIHHkk..NNMH........',
    '...........IHkkMHHHIHkkk.NNMHH........',
    '...........IHkkMHHHHHkkkNMMHHH........',
    '...........IHkkMHHIHkkkNMMHHH.........',
    '.......SSSSTTUUHHHHHkkNNMMHHH.....II..',
    '....SSSSTTTTTUUUHIHkkkNMMHHH...IIIk...',
    '...SSSTTTTThhhUUUHkkkNMMHHH.IIIHHk....',
    '..SSTTTUUUUhhhUUIHkkNMMHHHhIIHHkk.....',
    '.STTTUUUUUUUhhUUHkkNMMHHHIIHHHkkk.....',
    '.TTTUUVUUUUUUUUUkkMMHHHHIIHHkkkk......',
    '.TTUVVUUUUUVVVVVkkMHHHhIHHHkkkk.......',
    'TTUUUVVVVVVVVVVVhMHHHIIHHkkkkk..NNNNNN',
    'TUUVVVVVVVVVVVVVhhHHHHHkkkkkhNNNMMMHH.',
    'TUVVVVV.......hhhhhHHkkkkkNNNMMMHHH...',
    'TUVVV..........hhhhkkkkNNNMMMMHHHH....',
    'UVVV............hhhkhMMNMMMHHHHHH.....',
    'UVV.............hhhhMMMHHHHHHHH.......',
    'VV...............hhhHHHHHHHhhIII......',
    'VV...............hhhhhhIIIIIIHHHIIII..',
    'V................hhhhHHHHHHHHkkkkk....',
    '.................hhhhkkkkkkkkkkk......',
    '.................hhhHHkkkkkkkk........',
    '.................hhhkkHHHHIIII........',
    '.................hhhhkkkkkkHHII.......',
    '....................hhhkkkkkkkkI......',
    '.............hhh......................',
    '............hhhhh.hhh.................',
    '............kkkkkhhhhhh...............',
    '............kkkkkkkkkkk...............',
    '............IIHkkkHHHkkh..............',
    '.............IHHkhhIHkkh..............',
    '..............IHkhhhIHk...............',
    '..............hIkkkkhIk...............',
    '..............hkkkkkkhh...............',
    '..............hHHHkkkhhh..............',
    '...............IHHkkkhhhh.............',
    '...............hIHHkkkkkkk............',
    '................IHHkkkkkkk............',
    '.................IHkhHHkkk............',
    '.................hIkIIHkkk............',
    '...................I.IHHkh............',
    '.....................hIHk.............',
    '......................hIk.............'] },
  swing: { x: 21, y: 24, rows: [
    '........................II....................',
    '........................I......NN.............',
    '.......................Ik.....NN..............',
    '....................N.IIk....NNH..............',
    '...............N...NH.IHk...NNHH..............',
    '...............N...NHIIHk...NMH.......I.......',
    '..............NHH.NMHIHkk..NMHH.....II........',
    '..............NMH.NMHHHkk.NMMHH....IIk........',
    '..............NMHNMMHHHkk.NMHHH..IIHk.........',
    '..............NMSSTTTTTkkNMMHHH.IIHkk.........',
    '...........I..SSSSTTTTUUkNMHHH.IHHkk..........',
    '...........IkSSTTTTUUUUUUMMHHHIHHkkk..........',
    '...........ISSTTTUUUhhhUUUHHHIHHkkk.....NNN...',
    '...........SSTTUUUUhhhhUUUHHIIHkkkk..NNNHH....',
    '...........STTUUUUUUhhUUUUHHIHHkkk.NNNMHH.....',
    '..........STTUUUUUUUUUUUUUHIHkkkkNNMMMHH......',
    '.........TTTUUVUUUUUUUUUVHIHkkkkNNMMHHH.......',
    '.........TTUVVUVVVVVVVVVVIHkkkkNMMMHHH........',
    '.........TUUUVVVVVVVVVVVVHkkkNNMMHHHH..IIIII..',
    '.........TUUVVVVVhhhhhhHHkkkNMMHHHHHIIIHHk....',
    '.........UUVVVVhhhhhhhhhkkkNMHHHHHIHHHHkk.....',
    '........TUUVVhhhhhhhhhhhhMMHHHHHIHHHkkkk......',
    '........TUVV..........hhhhHHHHIHHHkkkkk.......',
    '........TUV............hhHhHHHHkkkkkk.........',
    '........UVV.............hhhkkkkkkkkIIII.......',
    '.........V...............hhkkHHIHHHHHHHII.....',
    '.........V...............hhhhkkkkkkkkkkk......',
    '.........................hhhhhkkkkkkkk........',
    '..........................hhhh................',
    '.......................hhhhhh.................',
    '.....................hhhhh.h..................',
    '...................hhhhhhh....................',
    '.............h....hhhhhhhh....................',
    '........hhhhhhhhhhhhhhhhh.hhh.................',
    '......hhhhhhhhhhhhhhhhhhhhhhhh................',
    '.....hhMMMMMMMMMMMhHHHHHHhHHHHH...............',
    '....hhhMMMMMhMMMMMMhHHHHHhMMMHHHhhh...........',
    '...hhhhNNNNMMNNNMMMhNMMHHHhNMMHHhhhh..........',
    '...hhhhhNNNMMhNNNMMhhNMMHHhhNMHHkkkkk.........',
    '..hhhhhhhNNMhhhNNMMhhhNMHHhhhNMHkkkkkk........',
    '.hhhhMMMMhNMhhhhNMhhhhhNHHkkkkNHHHHHkkh.......',
    'hhhhhMMMMMMNHHHHHNHHHHHHNNkkkkkkhIHHkkkh......',
    'hhhhHNNNNMMhHHHHHHhHHHHHHHIHHHkkkhIHHkkhh.....',
    '.hhhHHNNNMMhNMMMHHHMMMMHHHhIHHkkkhhIHkkkkk....',
    '.hhhhMNNNMMhhNMMHHHhNMMHHHhhIHHkkhhhIHkkkkk...',
    '..hhhNMNNMMHHhNMHHHhNNMMHHhhhIHkkkkkkIIkkkkh..',
    '...hhhNMNMhHHHNNMHhhhNNMHHkkkkIHkkkkkkIkkkkk..',
    '...hhhNNHNhMMMMNNHkkkkNNHHkkkkkIIkkkkkhIkkkk..',
    '.....hhNNHhhNMMHhNkkkkkNNhHHHkkkIIkkkkkhIkkk..',
    '.......hhhhhNNMHHHHHHHkkkhIHHkkkhIIkkkkhhIkk..',
    '..........hhhNMMHHhIHHHkkhhIHHkkhhIIkkkkkkIk..',
    '............hhNMHhhIIHHkkhkIIHkkhhhIIkkkkkkk..',
    '.............hhNHhhIIIHkkhkkIIHkkhhhIIhkkkkkh.',
    '...............hNhhhIIHkkhkkkhIkkkkkkkkhkkkkk.',
    '.................hhhhIIHkhIIkkkkkhkkkkkkIkkkkh',
    '..................hhhhIIIhhIkkkkkhkkkkkkIkkkkh',
    '...................hhhhhhhhhIkkkkhkkkkkkhIkkkh',
    '....................hhhhhhhhhIkkkhIkkkkkhhIkkh',
    '.....................hhhhhhhhhIkkhhIkkkkkhhIkh',
    '......................hhhhhhhhhIkhhIIkkkkhhhI.',
    '.......................hhhhhhhhhhhhhIkkkkhhh..'] },
  rear: { x: 18, y: 22, rows: [
    '.............N........I..............',
    '............N........Ik..............',
    '............NH......IHk..............',
    '............NHH.....Ikk..............',
    '............NMHH...IHkk......NN......',
    '.....I......NMHH...IHkk....NNH.......',
    '.....Ik.....NMHHH.IHHkk...NNHH.......',
    '.....IIkk...NMHHH.IHkkk..NMMHH.......',
    '......IHkk..NMMHH.IHkkk.NMMHH........',
    '......IHkkk.NMMHH.IHkkkNNMHHH........',
    '......IIHkkkNMMHHIHHkk.NMMHHH........',
    '.......IHHkkkNMHHIHHkkNMMHHH...IIIIk.',
    '.......IIHkkkNMHHIHHkkNMHHH.IIIHHkk..',
    '........IHHkkNMMHIHkkNMMHHHIIHHkkk...',
    '.HHMNNNN.IHHkkNMHIHkkNMHHHIHHHkkk....',
    '..HHHMMMNNIHHkNMHHHkNNMHHIHHkkkk.....',
    '...HHHHMMNNIHkMMHHHkMMHHIHHkkkk......',
    '....HHHHHMMIIHkMHHHkMHHIHHkkk........',
    '.....HHHHHMMHHkMMhhkMHHHkkkk.NNNNN...',
    '.......HHHHHMHHhhhhhhHHkkkNNNMMMMMNNN',
    '...IIIIIIIHHHMhhhhhhhhkkNNMMMMHHHHHH.',
    'IIHHHHHHHHIHkHHkHHkhHkMHHMHHHHHHHH...',
    '..kkkkkkkIHkkIkkIHkkHkkkHIHHHHH......',
    '....kkkkIHkkIHkkIHkkIkkkkHII.........',
    '.......IHkkkIHkkIHkkIHkkkkHII........',
    '......IHHkkIHHkIIHkkIHkkkkkHI........',
    '......IHkkkIHkkIHHkkIHkkkkkkHI.......',
    '......Ikkk.IHkkIHHkkIHkkkhkkkI.......',
    '......Ik...IHkkIHHkkIHHkk..kkI.......',
    '......I....IkkkhIHkkhIHkk............',
    '...........IkkhhIHkhhhhkk............',
    '...........Ik...IHkhhhhh.hhh.........',
    '...........I.....I.kkkkkhhhhhh.......',
    '..................Ikkkkkkkkkkk.......',
    '...................IIHkkkHHHkkh......',
    '....................IHHkhhIHkkh......',
    '.....................IHkhhhIHk.......',
    '.....................hIkkkkhIk.......',
    '.....................hkkkkkkhh.......',
    '.....................hHHHkkkhhh......',
    '......................IHHkkkhhhh.....',
    '......................hIHHkkkkkkk....',
    '.......................IHHkkkkkkk....',
    '........................IHkhHHkkk....',
    '........................hIkIIHkkk....',
    '..........................I.IHHkh....',
    '............................hIHk.....',
    '.............................hIk.....'] },
};
/** HER GOWN as she strikes, laid by hand: a long step into the blow, the foot under it, all the rest flung round behind her by the turn. */
const GOWN = { a: '#0d0e20', b: '#141830', c: '#1e2444', d: '#2d365e', e: '#4c5a88', f: '#7683ac', x: '#133955', y: '#175b77', z: '#2296b0', w: '#fcfafb', v: '#dcd8e8', u: '#b0aaca', t: '#7d74a4' };
const STRIDE: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 32, y: -33, rows: [
    '.........................................cceeee..............................................',
    '........................................cceeeeeefe...........................................',
    '........................................ceeeeeeefffe.........................................',
    '...............................ec.......eeeeeeeeffffffff.....................................',
    '.............................eeecc.....ceeeeeeeeefffffeffff..................................',
    '...........................fffeeecc....eeeeeeeeeeeeffffeeefffff..............................',
    '.........................fffffeeecccc.eeeeeeeeeeeeeefffffeeeeefffff..............fffffeeee...',
    '........................fffffeeeeecccceeeeeeeeeeeeeeeeffffdeeeeeeeffffffffffffffeeeeeeddd....',
    '......................fffffeeeeeeeccccceeeeeeeeeeeeeeeeffffdddeeeeeeeeeeeeeeeeeeeeddddd......',
    '.....................ffffeeeeeeeeeecccccddeeeeeeeeeeeeeeffffdddddeeeeeeeeeeeeedddddddd.......',
    '...................fffffeeeeeeeeeeecccccdddddeeeeeeeeeeeeffffddddddddddddddddddddddd.........',
    '..................ffffeeeeeeeeeeedddcccccddddddeeeeeeeeeeeefffdddddddddddddddddddd...........',
    '................fffffeeeeeeeeeddddddcccccddddddddeeeeeeeeeeefffddddddddddddddddd.............',
    '...............ffffeeeeeeeeddddddddddcccccdddddddddeeeeeeeeeefffddddddddddddddd..............',
    '.............ffffeeeeeeeeddddddddddddcccccddddddddddeeeeeeeeeefffddddddddddd.................',
    '............ffffeeeeeeedddddddddddddddcccccdddddddddddeeeeeeeeffffddddddd....................',
    '...........ffffeeeeeedddddddddddddddddcccccddddddddddddeeeeeeeeffff..........................',
    '..........fffeeeeeeddddddddddddddddddddccccddddddddddddddeeeeeeeffff.........................',
    '.........fffeeeeedddddddddddddddddddccccccccddddddddddddddeeeeeeefff.........................',
    '.........ffeeeeddddddddddddddddcccccccccccccccdddddddddddddeeeeeeefff........................',
    '........ffeeeedddddddddddddcccccccccccccccccccccdddddddddddddeeeeeefffdd.....................',
    '........feeeeddddddddddcccccccccccccccccccccccccccddddddddddddeeeeeefffddddd.................',
    '........feedbbbbbbbdcccccccccccccccccccccccccccccccddddddddddddeeeeeefffdddddddddddddddddd...',
    '........eeedddddbbbbbbbbbbbbbbcccccccccccccccccccccccdddddddddddeeeeeefffdddddddddddddddcccc.',
    '........eeeddddcccccbbbbbbbccccccccccccbbbcccccccccccccddddddddddeeeeeefffcccccccccccccccc...',
    '........eeebdddccccccccccccccccccccbbbbbbbcccccccccccccccddddddddddeeeeefffccccccccccc.......',
    '........eeedbddccccccccccccccbbccccbbbbbbbbcccccccccccccccddddddddddeeeeeffccccccc...........',
    '........ceedbddccccccccccbbbbbccccbbbbbbbbbcccccbcccccccccccdddddddddeeeeeffc................',
    '.........eeddbdcccccbbbbbbbbbbccccbbbbbbbbbcccccbbbcccccccccccddddddddeeeeeff................',
    '.........eeedbbcccccbbbbbbbbbcccccbbbbbbbbbccccccbbbbccccccccccdddddddddeeeeff...............',
    '.........eeeddbcccccbbbbbbbbbcccccbbbbbbbbbbcccccbbbbbbccccccccccddddddddeeeeff..............',
    '.........eeeddbbccccbbbbbbbbcccccbbbbbbbbbbbccccccbbbbbbbcccccccccddddddddeeeeff.............',
    '.........eeeddbbcccbbbbbbbbbcccccbbbbbbbbbbbccccccbbbbbbbbbcccccccccddddddddeeeff............',
    '.........eeedddbcccbbbbbbbbccccccbbbbbbbbbbbcccccccbbbbbbbbbbccccccccddddddddeeeww...........',
    '.........eeedddbbccbbbbbbbccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbccccccccddddddddwwww..........',
    '.........eeeddcbbccbbbbbbbccccccbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbccccccccdddddwwwwww.........',
    '.........eeeddccbccbbbbbbcccccccbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbb.cccccccccduwwwwwwww.......',
    '.........eeeddccbccbbbbbbccccccbbbbbbbbbbbbbbccccccccbbbbbbbbbb.......cccccc..uwwwwwwww......',
    '.........eeeddccbcbbbbbbcccccccbbbbbbbbbbbbbbccccccccbbbbbbbb............cc....uuwwwwww......',
    '.........eeeddccbcbbbbbbccccccbbbbbbbbbbbbbbbbccccccccbbbbbb....................uuwwwwww.....',
    '.........eeeddccbcbbbbbcccccccbbbbbbbbbbbbbbbbccccccccbbbb.......................uuwwwwww....',
    '.........eeeddcccbbbbbbcccccccbbbbbbbbbbbbbbbbcccccccccb...........................uuwwwww...',
    '.........eedddcccbbbbbcccccccbbbbbbbbbbbbbb.........................................uuwwwww..',
    '.........eedddccccbbbbcccccccbbbbbbbbbbbb.............................................uuwww..',
    '.........eedddccccbbbcccccccbbbbbbbbbbb................................................uuuww.',
    '........weedddccccbbccccc.......bbbbb....................................................uuuw',
    '.......wwwwwuuuubbbbb........................................................................',
    '......wwwwwwuuu..............................................................................',
    '.....wwwwwuuuuu..............................................................................',
    '...wwwwwwuuuu................................................................................',
    '..wwwwwuuuu..................................................................................',
    'wwwuuuuuu....................................................................................',
    'uuuuu........................................................................................'] },
};
/** Her near arm as she strikes, out from under the feathers of her shoulder. */
const ARM: Record<string, Omit<Stamp, 'on' | 'ink'>> = {
  swing: { x: 12, y: -10, rows: [
    '...................hhh......',
    '..................hhhhh.....',
    '.................hHHHHHH....',
    '.................hHHHHHHhh..',
    '...............hhhNMMHHHhhh.',
    '...............hhhhNMMHHkkkh',
    '..............kkkkkNNMHhkkkh',
    '..............kkkkkkNNHHHkkk',
    '..............HIHHkkkIIHHkkk',
    '...............IHHkkkvIHHkkh',
    '...............hIHkkkvhIHkk.',
    '................IHkkwwvhIkk.',
    '.................IkkwwvvhI..',
    '..................I..wwvuut.',
    '.....................wwvvut.',
    '......................wwvutt',
    '......................wwvvut',
    '.......................wwvut',
    '.......................wwvut',
    '.......................wwvut',
    '.......................wwvut',
    '.www...................wvvut',
    'uvvvwwww...............wvuu.',
    'ttuuvvvwwww...........wwvut.',
    '...tuuuvvvwwwwwww.....wwvut.',
    '.....ttuuuvvvvwwwwwwwwwwwut.',
    '........ttuuuuvvvvvvvvwwwt..',
    '...........tttuuuuuuuuvv....',
    '...............ttttttuuu....',
    '.......................t....'] },
};
/** HER FACE, dot by dot: black round the eyes, drawn out to the temples like the ends of two feathers; the hair a point over her brow; the eyes two thin cold lights. */
const FACE = { w: '#fcfafb', a: '#e4e0ec', b: '#b9b4d0', c: '#807aa8', d: '#4a4476', k: '#15162e', h: '#0c0e1c', H: '#232b50', E: '#e2ffff', F: '#4ad4e8', m: '#6c6a98' };
const HAND = { w: '#fcfafb', a: '#dcd8e8', b: '#b0aaca', c: '#7d74a4' };
function faces(q: RavenPose, view: string): Stamp[] {
  const on = q.head, ink = PLUME, laid = (r: Record<string, Omit<Stamp, 'on' | 'ink'>>, o: Partial<Stamp> = {}): Stamp[] => (r[view] ? [{ on, ink, kin: 'plumage', ...o, ...r[view] }] : []);
  const fists = q.grip2 ? [gripOf(q.grip, 'lying', HAND, { kin: 'armL' }), gripOf(q.grip2, 'lying', HAND, { kin: 'armR' })] : [gripOf(q.grip, view === 'front' ? 'slant' : 'slope', HAND, { over: view === 'rear' || view === 'back', kin: 'armR' })];
  return [...laid(OPENED, { behind: true }), ...laid(SHED, { behind: true, loose: true }), ...laid(FAR, { behind: true }), ...laid(CLOAK, { under: view === 'rear' || view === 'back' ? /^(crest|hand|shaft|steel|flat|edge|joint|beak)/ : /^(crest|arm|hand|shaft|beak)/ }), ...laid(STRIDE, { ink: GOWN, kin: 'body', under: /^(arm|shaft|steel|flat|edge|joint|sweep)/ }), ...face(q, view), ...laid(PLUMES, view === 'rear' ? { under: /^(crest|shaft)/ } : view === 'front' ? { under: /^shaft/ } : {}), ...laid(ARM, { ink: { ...PLUME, ...GOWN }, kin: 'armL' }), ...fists];
}
function face(q: RavenPose, view: string): Stamp[] {
  if (view === 'front') return [{ on: q.head, x: 6, y: 4, over: /^(face|nose|hair)$/, ink: FACE, kin: 'plumage', rows: [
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
  if (view === 'swing') return [{ on: q.head, x: 7, y: 5, over: /^(face|nose|hair)$/, ink: FACE, kin: 'plumage', rows: [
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
  if (view === 'side' || view === 'back') return [{ on: q.head, x: 8, y: 7, over: /^(face|nose|hair)$/, ink: FACE, kin: 'plumage', rows: [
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

function body(c: Clay, M: Mats, q: RavenPose, laid: boolean): void {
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
  c.folds('gown', M.satin, lines, { steps: 20, soft: 0.25, ghost: laid });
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
    feather(c, `cape${r}${i}`, r === 1 ? M.vane : M.down, at3(o, d, 0.6 + lift), norm(add(mul(d, 1.05 - down + 0.5 * side * (r === 2 ? 1 : 0.5) * (si < -0.2 ? 0.2 : 1)), [0, 0, -down])), norm(add(d, [0, 0, 0.55])), l * (0.86 + 0.28 * rnd(i, r + 3)) * (r === 2 && si > 0.2 && co > -0.45 ? 0.62 : r === 2 && si < -0.2 ? 0.8 : 1), w, { bend: r === 2 ? -0.1 : 0.06, ghost: true }); // (they only throw their shade: what is seen of them is laid by hand, PLUMES)
  }
  // THE COLLAR: feathers that stand close round the back of her head, dark behind the pale face, open before her throat
  for (let i = 0; i < 13; i++) {
    const k = (i - 6) / 6, a = (180 + k * 112) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], o = add(q.neck, [d[0] * 3.8 - 0.8, d[1] * 5.4, -1.4]), l = (21.5 - Math.abs(k) * 6.5 + (i % 2 ? 2.2 : 0)) * (q.ruff ?? 1);
    feather(c, `collar${i}`, M.collar, o, norm(add(mul(d, 0.42 + 0.3 * Math.abs(k)), [0, 0, 1])), mul(d, -1), l, 3.1, { bend: 0.1 });
  }
}

function arms(c: Clay, M: Mats, q: RavenPose, behind: boolean): void {
  // (her fists are laid by hand: `faces`)
  for (const s of [1, -1] as const) {
    if (s > 0 ? q.folded || q.grip2 : behind && !q.grip2) continue; // (under the cloak, or laid by hand: ARM)
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR;
    c.tube(s > 0 ? 'armL' : 'armR', M.skin, [lerp3(sh, el, s > 0 ? 0.42 : 0.1), lerp3(sh, el, 0.6), el, lerp3(el, ha, 0.45), ha], [2.2, 2.1, 1.8, 1.75, 1.2], { n: 10, steps: 18 });
  }
}

function scythe(c: Clay, M: Mats, q: RavenPose): void {
  const butt = at3(q.grip, q.haft, -q.ahead), head = at3(q.grip, q.haft, q.behind);
  c.tube('shaft', M.shaft, [butt, q.grip, head], q.grip2 ? [0.5, 1.0, 1.25] : [1.0, 1.3, 1.45], { n: 6, steps: 34, bump: (t) => (Math.abs(t - 0.93) < 0.02 ? 0.5 : 0) });
  // THE WING: one broad crescent. Along its inner side the ground edge; its outer side is steel feathers, close one over the next, only their ends stand off it like teeth, all toward its point
  const S = 48, arc = even(q.blade, S), n = q.plane, F = 8, slim = q.grip2 ? 1 : 0.82, broad = [2.4, 4.0, 5.2, 5.6, 5.0, 3.7, 2.1, 0.08].map((v) => v * slim); // (lying low it is seen in its full breadth: a little slimmer)
  const at = (t: number): { p: V3; t: V3; o: V3; w: number } => { const x = Math.max(0, Math.min(0.9999, t)) * S, i = Math.floor(x), p = lerp3(arc[i], arc[i + 1], x - i), g = norm(sub(arc[Math.min(S, i + 2)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, q.inner)) < 0) o = mul(o, -1); return { p, t: g, o, w: read(broad, t) }; };
  for (let i = 0; i < F; i++) {
    const t0 = -0.04 + (0.8 * i) / F, t1 = t0 + 0.31, tip = at(t1), line: V3[] = [];
    // (each follows the curve, and leaves it at its end)
    for (let k = 0; k <= 6; k++) { const u = k / 6, a = at(mixn(t0, t1, u)); line.push(at3(a.p, a.o, a.w * mixn(0.1, 0.62, u) + (u > 0.45 ? (u - 0.45) * 1.8 * (5.6 - i * 0.42) * (q.grip2 || i < F - 1 ? slim : 0.1) : 0), n, 1.15 + (F - i) * 0.14)); }
    feather(c, `steel${i}`, M.steel, line[0], tip.t, turn(n, tip.t, 24), 1, Math.max(1.8, tip.w * 0.56), { line, fold: 0.2, tag: 10 + i * 2, halves: true });
  }
  const rows = arc.map((_, i) => at(i / S)), line = (k: number, h: number): V3[] => rows.map((r) => at3(r.p, r.o, k * r.w, n, h));
  for (const s of [1, -1]) {
    const back = [line(0.6, 0.2 * s), line(0.12, 0.7 * s)], edge = [line(0.16, 0.7 * s), line(-0.62, 0.55 * s), line(-1, 0)];
    c.folds('flat', M.steel, s > 0 ? back : back.reverse(), { steps: S, tag: 2 });
    c.folds('edge', M.steel, s > 0 ? edge : edge.reverse(), { steps: S, tag: s > 0 || q.grip2 ? 3 : 31 });
  }
  // (the wing's own joint, where it is let into the shaft)
  c.lump('joint', M.steel, head, q.haft, 3.4, norm(cross(n, q.haft)), 2.8, n, 2, { n: 8, up: 5, tag: q.grip2 ? 0 : 30 });
}
/** THE WAY THE BLADE HAS COME (queen_kit.ts `sweepOf`). */
function sweep(c: Clay, M: Mats, q: RavenPose): void {
  const o = q.sweep as { c: V3; deg: number };
  sweepOf(c, M.sweep, q.blade, o.c, q.plane, o.deg, -2, [[0.02, 0.28, 0.66, 0.5], [0.22, 0.56, 0.98, 0.5], [0.5, 0.8, 0.76, 0.5]]);
}
void curve; void len;
