// B, THE RAVEN QUEEN: a mantle, a high collar and a long train of black feathers with a cold blue green gleam; behind her head a crest of long thin bones, tall and
// no two alike; a slim, very tall scythe held low at her hip, its blade a raven's wing in steel that rises behind her like a moon.
// Lengths as heroes6/queen_solid.ts: x the way she faces, y to her left, z up.
import { Clay, D, add, at3, cross, curve, dot, even, len, lerp3, mixn, mul, norm, ramp, read, rnd, sm, sub, turn } from './queen_solid';
import type { Light, Stamp, V3 } from './queen_solid';
import { SWEEP_TONES, coldLight, fingers, fist, openHand, sweepOf, sweepTone } from './queen_kit';

const U: V3 = [0, 0, 1];
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];

export interface RavenPose {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3; up: number; left: number;
  shoulderL: V3; shoulderR: V3; handL: V3; handR: V3; elbowL: V3; elbowR: V3;
  grip: V3; haft: V3; ahead: number; behind: number;
  blade: readonly V3[]; plane: V3; inner: V3;
  hem: { c: V3; ahead: number; behind: number; side: number };
  /** Her train: which way its feathers lie (degrees round from straight behind her, to her left more), how long, how high they start. */
  train: readonly (readonly [number, number, number])[];
  /** Her great swing: both hands on it; train and folded wings thrown out by the turn (each feather its own line); the sweep the blade leaves: about which place, how far round. */
  grip2?: V3; thrown?: { train: readonly (readonly V3[])[]; wings: readonly (readonly V3[])[] }; sweep?: { c: V3; deg: number }; swirl?: number;
}
const inPlane = (P: number, z: number, off = 14.8): V3 => add(add(mul(PL, P), [off, off, 0]), [0, 0, z]);
export const STAND: RavenPose = {
  hip: [-1.6, 3.2, 41], waist: [0.4, 0.6, 50], chest: [2.2, -0.8, 57.5], neck: [1.2, -0.6, 64.4], head: [2.8, -0.8, 75.4], up: 13, left: 15,
  shoulderL: [0, 8.6, 61.4], shoulderR: [0.6, -9, 62.6],
  handR: [22, -26, 70], elbowR: [10, -19, 61], elbowL: [-1, 18.6, 50.5], handL: [6.4, 22.6, 43.5],
  grip: [9, 20.6, 42], haft: norm(add(mul(PL, -0.907), mul(U, -0.42))), ahead: 54, behind: 43,
  blade: [inPlane(-43, 23), inPlane(-54, 26), inPlane(-63, 37), inPlane(-67, 54), inPlane(-64, 72), inPlane(-55, 87), inPlane(-42, 97)], plane: TO, inner: inPlane(-20, 60),
  hem: { c: [2.5, 0, 1.6], ahead: 13, behind: 11, side: 10.5 },
  train: [[88, 40, 12], [70, 47, 15], [54, 52, 17], [38, 55, 19], [22, 54, 20], [6, 38, 13], [-10, 35, 12], [-26, 31, 11]],
};

/** THE RING THE BLADE RUNS IN: tipped toward the eye, low before her, high behind: a place on it by its angle and how far out. */
const RING_C: V3 = [-1, 0, 47], RING_N: V3 = norm([0.36, 0.36, 0.86]);
const onRing = (deg: number, r: number): V3 => { const x = Math.cos(deg * D) * r, y = Math.sin(deg * D) * r; return [RING_C[0] + x, RING_C[1] + y, RING_C[2] - (RING_N[0] * x + RING_N[1] * y) / RING_N[2]]; };
const thrownBy = (o: V3, n: number, a0: number, a1: number, r0: number, r1: number, z0: number, z1: number, seed: number): V3[][] => Array.from({ length: n }, (_, i) => {
  const k = i / (n - 1), a = mixn(a0, a1, k), r = mixn(r0, r1, k) * (0.92 + 0.16 * rnd(i, seed)), z = mixn(z0, z1, k), at = (deg: number, q: number, up: number): V3 => [Math.cos(deg * D) * q, Math.sin(deg * D) * q, up];
  return [add(o, [0, 0, k * 2]), at(a + 34, r * 0.34, mixn(o[2], z, 0.42)), at(a + 20, r * 0.68, mixn(o[2], z, 0.84)), at(a, r, z + 2 * Math.sin(i * 2.1))];
});
/** HER GREAT SWING AT ITS PEAK: a reaping turn; she leans away from the weight of it, the steel wing runs low before her, train and wings lag behind the turn and fan out. */
export const SWING: RavenPose = {
  hip: [1, -1, 40], waist: [-2.6, 0.8, 48.2], chest: [-7, 4, 55.2], neck: [-10.6, 6.8, 61], head: [-10.4, 6.4, 72.4], up: 2, left: -4,
  shoulderL: [-14.6, 12.6, 56.6], shoulderR: [-3.6, -2, 61],
  handR: [14, -12.4, 47.4], elbowR: [6.4, -11.4, 56.4], elbowL: [-9, 17.4, 45.6], handL: [0.6, 4.4, 45],
  grip: [2.6, 1.2, 43.4], grip2: [16.4, -13.2, 45.6], haft: norm([54, -56, 9]), ahead: 30, behind: 49,
  blade: [onRing(-44, 51), onRing(-33, 57), onRing(-18, 60.5), onRing(-2, 60), onRing(13, 55), onRing(26, 47)], plane: RING_N, inner: RING_C,
  hem: { c: [9, -4, 1.6], ahead: 15, behind: 14, side: 14 }, swirl: -80, train: [],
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
/** ONE FEATHER: a leaf with a rib down its middle, its two halves folded a little to it, its end a point; `up` is the side one sees, `bend` how far it droops against `up`, `side` how far it curves aside. */
export function feather(c: Clay, name: string, m: number, root: V3, dir: V3, up: V3, long: number, wide: number, o: { bend?: number; side?: number; fold?: number; blunt?: number; tag?: number; line?: readonly V3[] } = {}): V3 {
  const z = norm(dir), x = norm(sub(up, mul(z, dot(up, z)))), y = cross(z, x), n = 12, bend = o.bend ?? 0, side = o.side ?? 0;
  const mid = o.line ? even(o.line, n) : Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return at3(root, z, long * t, x, -bend * long * t * t, y, side * long * t * t); });
  const W = (t: number): number => wide * read([0.5, 0.8, 0.94, 1, 1, 0.97, 0.84, 0.18], t), f = o.fold ?? 0.12;
  const at = (i: number, s: number): V3 => { const p = mid[i], t = norm(sub(mid[Math.min(n, i + 1)], mid[Math.max(0, i - 1)])), xx = norm(sub(x, mul(t, dot(x, t)))), yy = cross(t, xx), w = W(i / n); return at3(p, yy, s * w, xx, -Math.abs(s) * w * f); };
  // (each half a plane of its own; the vane lies back along the rib: its outer edge ends a little before the point)
  for (const s of [1, -1]) {
    const line = (k: number): V3[] => mid.map((_, i) => at(i, s * k));
    c.folds(name, m, s > 0 ? [line(0), line(1)] : [line(1), line(0)], { steps: n, tag: o.tag ?? 0 });
  }
  return mid[n];
}

export function ravenQueen(q: RavenPose, view = 'front'): { clay: Clay; stamps: Stamp[]; light: Light } {
  const c = new Clay(), M: Mats = {
    vane: c.stuff({ cold: 0.72, ramp: FEATHER, gain: 1.04, lift: -0.09, rim: 1, whole: 7 }),
    down: c.stuff({ cold: 0.72, ramp: DOWN, gain: 1.05, lift: -0.08, rim: 1, whole: 6 }),
    collar: c.stuff({ cold: 0.6, ramp: DOWN, gain: 1.0, lift: -0.06, whole: 7, most: 3 }),
    satin: c.stuff({ ramp: SATIN, gain: 1.0, lift: -0.07, rim: 1, whole: 9, paint: (d) => (d.tag === 7 ? (d.p[2] > q.chest[2] - 3 ? -2 : -1) : 0) }),
    bone: c.stuff({ cold: 0.5, ramp: BONE, gain: 1.15, lift: 0.0, rim: 1, whole: 3, bold: 1.6, paint: (d) => (d.u < 0.12 ? -2 : d.u < 0.24 ? -1 : Math.abs(d.u - 0.42) < 0.025 || Math.abs(d.u - 0.73) < 0.02 ? -1 : 0) }),
    steel: c.stuff({ cold: 0.35, ramp: STEEL, gain: 1.25, lift: 0.0, rim: 1, whole: 5, part: 0, airy: true, paint: (d) => { const t = Math.max(0, Math.min(6, Math.floor(d.v * 7))); return d.tag === 30 ? [d.u > 0.4 && d.u < 0.62 ? Math.min(t, 6) : Math.min(t, 4)] : d.tag === 3 ? [Math.min(t, d.w > 0.5 ? 6 : 5)] : d.tag === 2 ? [Math.min(t, 4)] : d.tag >= 10 ? [Math.min(t, d.u > 0.72 ? 4 - (d.tag % 2) : 3 - (d.tag % 2) * (d.u < 0.5 ? 1 : 0))] : 0; } }),
    skin: c.stuff({ cold: 0, ramp: SKIN, gain: 1.15, lift: 0.1, whole: 1, least: 1, paint: (d) => fingers(d.tag) }),
    sweep: c.stuff({ ramp: ramp(...SWEEP_TONES), glows: true, whole: 3, part: 0, paint: (d) => [sweepTone(d.u, d.tag)] }),
    nail: c.stuff({ ramp: ramp('#0d0d1c', '#141629', '#1e2238', '#2a3048'), whole: 1 }),
    shaft: c.stuff({ cold: 0.4, ramp: SHAFT, gain: 1.3, lift: 0.04, rim: 1, whole: 3, bold: 1.5, airy: true }),
    hair: c.stuff({ ramp: SATIN, gain: 1.0, lift: -0.08, rim: 1, whole: 5 }),
  };
  body(c, M, q);
  crest(c, M, q);
  head(c, M, q);
  mantle(c, M, q);
  arms(c, M, q);
  scythe(c, M, q);
  if (q.sweep) sweep(c, M, q);
  return { clay: c, stamps: faces(q, view), light: coldLight() };
}
/** HER FACE, dot by dot: black round the eyes, drawn out to the temples like the ends of two feathers; the hair a point over her brow; the eyes two thin cold lights. */
const FACE = { w: '#fcfafb', a: '#e4e0ec', b: '#b9b4d0', c: '#807aa8', d: '#4a4476', k: '#15162e', h: '#0c0e1c', H: '#232b50', E: '#e2ffff', F: '#4ad4e8', m: '#6c6a98' };
function faces(q: RavenPose, view: string): Stamp[] {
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
  if (view === 'side') return [{ on: q.head, x: 8, y: 7, over: /^(face|nose|hair)$/, ink: FACE, rows: [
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
      const c0 = read([q.hip[0], q.hip[0] + 0.6, 0, q.hem.c[0]], t), c1 = read([q.hip[1], q.hip[1] - 1, 0.4, q.hem.c[1]], t), f = read([6.4, 6, 4.9, 5.4, q.hem.ahead], t), b = read([7, 6.4, 5.2, 5.6, q.hem.behind], t), s = read([7.8, 7.1, 5.2, 5.6, q.hem.side], t);
      return [c0 + co * (co > 0 ? f : b) * (1 + k * deep), c1 + si * s * (1 + k * deep), mixn(q.hip[2] + 1.5, q.hem.c[2], t) + (ridge ? 0 : 1) * t] as V3;
    }));
  }
  c.folds('gown', M.satin, lines, { steps: 20, soft: 0.25 });
}

/** THE CREST: long thin bones out of the nape and the sides of her neck, swept back and up, each bent its own way, a knuckle on it, a point at its end; no two alike, no wheel. */
function crest(c: Clay, M: Mats, q: RavenPose): void {
  const o = add(q.neck, [-3.6, 0.2, 2]);
  const list: readonly { from: V3; by: readonly V3[]; r: number }[] = [
    // (where it starts beside the nape; its three bends; how thick)
    { from: [0.6, -4.6, 1], by: [[-1.5, -9, 9], [-6, -13, 22], [-13, -11, 34]], r: 1.35 },
    { from: [-0.4, -2.4, 2], by: [[-3, -4.5, 13], [-9, -6.5, 31], [-20, -3, 50]], r: 1.6 },
    { from: [-0.8, 0.2, 2], by: [[-5, -0.5, 13], [-12, -1, 27], [-23, 6, 41]], r: 1.2 },
    { from: [-0.6, 2, 2], by: [[-5, 6.5, 15], [-11, 12, 35], [-23, 21, 57]], r: 1.75 },
    { from: [0, 3.4, 1.4], by: [[-6, 10, 10], [-14, 18, 22], [-25, 30, 30]], r: 1.3 },
    { from: [0.6, 4.6, 0.6], by: [[-4, 13, 8.5], [-9, 25, 19], [-15, 40, 33]], r: 1.55 },
    { from: [0.8, 5, 0], by: [[-4, 11.6, 4.4], [-10, 20.4, 10], [-17, 29, 18.6]], r: 1.1 }];
  list.forEach(({ from, by, r }, i) => {
    const L = [add(o, from), ...by.map((v) => add(o, v))];
    c.tube(`crest${i}`, M.bone, L, [r, r * 0.92, r * 0.8, 0.1], { n: 6, steps: 24, bump: (t) => (t < 0.05 ? 0.5 : Math.abs(t - 0.36) < 0.045 ? 0.6 : Math.abs(t - 0.68) < 0.035 ? 0.5 : 0) });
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

function mantle(c: Clay, M: Mats, q: RavenPose): void {
  // THE TRAIN: the tail of the bird, long feathers from under her back fanned out over the floor behind her
  q.train.forEach(([deg, long, z], i) => {
    const a = deg * D, d: V3 = [-Math.cos(a), Math.sin(a), 0], o: V3 = [q.hip[0] - 4 + d[0] * 2, q.hip[1] * 0.6 + d[1] * 4, z + 8];
    const line = [o, at3(o, d, long * 0.2, U, -(z + 8) * 0.52), at3(o, d, long * 0.52, U, -(z + 8) * 0.86 + 0.4), at3(o, d, long, U, -(z + 8) + 2 + (i % 2) * 1.2)];
    feather(c, `train${i}`, M.vane, o, d, U, long, 5.6 - Math.abs(deg - 30) * 0.012, { line, fold: 0.3 });
  });
  // over its roots, shorter ones
  if (q.thrown) q.thrown.train.forEach((l, i) => feather(c, `train${i}`, i % 3 === 1 ? M.down : M.vane, l[0], sub(l[3], l[0]), norm([0.45, 0.45, 0.78]), 1, 5.4, { line: l, fold: 0.2 }));
  else [[82, 27], [60, 31], [38, 33], [16, 33], [-6, 30], [-28, 25]].forEach(([deg, long], i) => {
    const a = deg * D, d: V3 = [-Math.cos(a), Math.sin(a), 0], o: V3 = [q.hip[0] - 3 + d[0] * 3, q.hip[1] * 0.7 + d[1] * 5, 36];
    feather(c, `cover${i}`, M.down, o, d, U, long, 5, { line: [o, at3(o, d, long * 0.16, U, -12), at3(o, d, long * 0.45, U, -23), at3(o, d, long * 0.85, U, -29)], fold: 0.3 });
  });
  // THE CLOAK down her back: three rows, each over the next
  if (q.thrown) q.thrown.wings.forEach((l, i) => feather(c, `wing1${i}`, i % 2 ? M.vane : M.down, l[0], sub(l[3], l[0]), norm([0.4, 0.4, 0.82]), 1, 4.6, { line: l, fold: 0.16 }));
  else for (const [r, z, l, w, out] of [[0, 45, 25, 4.4, 4.2], [1, 54, 22, 4.2, 4.4], [2, 62, 19, 4.2, 4]] as const) for (let i = 0; i < 7; i++) {
    const a = (180 + (i - 3) * 20 + (r % 2 ? 8 : 0)) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], k = z / 64, p: V3 = [mixn(q.hip[0], q.neck[0], k) + d[0] * out - 1, mixn(q.hip[1], q.neck[1], k) + d[1] * (out + 1.4) + 0.6, z];
    feather(c, `cloak${r}${i}`, M.down, p, norm(add(mul(d, 0.16), [0, 0, -1])), d, l, w, { bend: -0.1 });
  }
  // TWO WINGS FOLDED behind her arms: long feathers, each starting lower on her back than the one before and reaching farther down, over the roots of the train
  if (!q.thrown) for (const s of [1, -1]) for (let i = 0; i < 9; i++) {
    const k = i / 8, o: V3 = lerp3(add(s > 0 ? q.shoulderL : q.shoulderR, [-2.4, -0.4 * s, 1.6]), add(q.hip, [-5, s * 3.4, 1]), k), wide = s > 0 ? 1 : 0.55;
    const d = norm([-0.42 + 0.1 * k, s * wide * (0.5 - 0.12 * k), -0.86 - 0.2 * k]);
    feather(c, `wing${s}${i}`, i % 2 ? M.vane : M.down, add(o, [-0.35 * i, 0, 0]), d, norm([-0.92, -0.34, 0.1]), 27 + 9 * k + (i % 3) * 1.6, 4.4, { bend: 0.05, side: s > 0 ? 0.08 : -0.05 });
  }
  // THE SHOULDERS: a cape of feathers in three rows, open before her throat; its longest hang to the elbow and stand off at the sides like the ends of folded wings
  const mid = lerp3(q.shoulderL, q.shoulderR, 0.5), wide = len(sub(q.shoulderL, q.shoulderR)) / 2, sy = norm(sub(q.shoulderL, q.shoulderR)), sx = norm(cross(sy, U));
  for (const [r, n, l, w, z, k, down, lift] of [[2, 11, 21, 4.4, -0.6, 1.04, 0.84, 0], [1, 11, 15, 4.0, 1.4, 0.9, 0.56, 0.3], [0, 10, 10, 3.4, 2.8, 0.66, 0.34, 0.6]] as const) for (let i = 0; i < n; i++) {
    const a = (44 + ((360 - 88) * (i + 0.5)) / n) * D, co = Math.cos(a), si = Math.sin(a), side = Math.abs(si), d = norm(add(mul(sx, co), mul(sy, si))), o = add(at3(mid, sx, co * 4.6 * k, sy, si * wide * k), [0, 0, z - 1.6 * side + 1]);
    feather(c, `cape${r}${i}`, r === 1 ? M.vane : M.down, at3(o, d, 0.6 + lift), norm(add(mul(d, 1.05 - down + 0.5 * side * (r === 2 ? 1 : 0.5)), [0, 0, -down])), norm(add(d, [0, 0, 0.55])), l * (0.86 + 0.28 * rnd(i, r + 3)) * (r === 2 && si > 0.2 && co > -0.45 ? 0.62 : 1), w, { bend: r === 2 ? -0.1 : 0.06 });
  }
  // THE COLLAR: feathers that stand close round the back of her head, dark behind the pale face, open before her throat
  for (let i = 0; i < 13; i++) {
    const k = (i - 6) / 6, a = (180 + k * 112) * D, d: V3 = [Math.cos(a), Math.sin(a), 0], o = add(q.neck, [d[0] * 3.8 - 0.8, d[1] * 5.4, -1.4]), l = 21.5 - Math.abs(k) * 6.5 + (i % 2 ? 2.2 : 0);
    feather(c, `collar${i}`, M.collar, o, norm(add(mul(d, 0.42 + 0.3 * Math.abs(k)), [0, 0, 1])), mul(d, -1), l, 3.1, { bend: 0.1 });
  }
}

function arms(c: Clay, M: Mats, q: RavenPose): void {
  const look = { skin: M.skin, nail: M.nail, long: 11.5, wide: 2.2 };
  for (const s of [1, -1] as const) {
    const sh = s > 0 ? q.shoulderL : q.shoulderR, el = s > 0 ? q.elbowL : q.elbowR, ha = s > 0 ? q.handL : q.handR;
    c.tube(s > 0 ? 'armL' : 'armR', M.skin, [lerp3(sh, el, s > 0 ? 0.42 : 0.1), lerp3(sh, el, 0.6), el, lerp3(el, ha, 0.45), ha], [2.2, 2.1, 1.8, 1.75, 1.2], { n: 10, steps: 18 });
  }
  if (q.grip2) { fist(c, 'handL', { ...look, wide: 2.2 }, q.grip, q.haft, norm([0.3, 0.75, 0.55]), q.handL, 1.0, { side: 1 }); fist(c, 'handR', { ...look, wide: 2.2 }, q.grip2, q.haft, norm([0.1, 0.2, 0.95]), q.handR, 1.0, { side: -1 }); return; }
  const way = norm(add(sub(q.handR, q.elbowR), [3, -2, -13]));
  openHand(c, 'handR', look, q.handR, way, norm([0.55, -0.1, 0.8]), { curl: [0.1, 0.22, 0.34, 0.5], fan: 16, thumb: 0.5, side: -1 });
  fist(c, 'handL', { ...look, wide: 2.2 }, q.grip, mul(q.haft, -1), norm([0.3, 0.9, 0.35]), q.handL, 1.0, { side: -1 });
}

function scythe(c: Clay, M: Mats, q: RavenPose): void {
  const butt = at3(q.grip, q.haft, -q.ahead), head = at3(q.grip, q.haft, q.behind);
  c.tube('shaft', M.shaft, [butt, q.grip, head], [0.5, 1.0, 1.25], { n: 6, steps: 34, bump: (t) => (Math.abs(t - 0.93) < 0.02 ? 0.5 : 0) });
  // THE WING: one broad crescent. Along its inner side the ground edge; its outer side is steel feathers, close one over the next, only their ends stand off it like teeth, all toward its point
  const S = 48, arc = even(q.blade, S), n = q.plane, F = 9, broad = [2.6, 4.2, 5.4, 5.9, 5.4, 4.0, 2.2, 0.08];
  const at = (t: number): { p: V3; t: V3; o: V3; w: number } => { const x = Math.max(0, Math.min(0.9999, t)) * S, i = Math.floor(x), p = lerp3(arc[i], arc[i + 1], x - i), g = norm(sub(arc[Math.min(S, i + 2)], arc[Math.max(0, i - 1)])); let o = norm(cross(n, g)); if (dot(o, sub(p, q.inner)) < 0) o = mul(o, -1); return { p, t: g, o, w: read(broad, t) }; };
  for (let i = 0; i < F; i++) {
    const t0 = -0.03 + (0.8 * i) / F, t1 = t0 + 0.27, tip = at(t1), line: V3[] = [];
    // (each follows the curve, and leaves it at its end)
    for (let k = 0; k <= 6; k++) { const u = k / 6, a = at(mixn(t0, t1, u)); line.push(at3(a.p, a.o, a.w * mixn(0.1, 0.62, u) + (u > 0.5 ? (u - 0.5) * 2 * (3.4 - i * 0.18) : 0), n, 1.15 + (F - i) * 0.14)); }
    feather(c, `steel${i}`, M.steel, line[0], tip.t, turn(n, tip.t, 24), 1, Math.max(1.8, tip.w * 0.56), { line, fold: 0.2, tag: 10 + i });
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
/** THE WAY THE BLADE HAS COME (queen_kit.ts `sweepOf`), and black feathers shed in the turn. */
function sweep(c: Clay, M: Mats, q: RavenPose): void {
  const o = q.sweep as { c: V3; deg: number };
  sweepOf(c, M.sweep, q.blade, o.c, q.plane, o.deg, -2, [[0.02, 0.2, 0.62, 0.4], [0.16, 0.34, 0.95, 0.4], [0.3, 0.5, 0.74, 0.4], [0.46, 0.62, 1.05, 0.4], [0.6, 0.78, 0.8, 0.4]]);
  for (const [deg, r, up, a, l] of [[-104, 74, 6, 0.4, 11], [-78, 78, 3, 2.2, 9], [66, 66, 26, 1.1, 10], [150, 60, 34, 2.7, 12]] as const) feather(c, `shed${deg}`, M.vane, add(onRing(deg, r), [0, 0, up]), norm([Math.cos(a), -Math.cos(a), Math.sin(a) - 0.9]), norm([0.6, 0.5, 0.6]), l, 2, { bend: 0.35 });
}
void curve; void len;
