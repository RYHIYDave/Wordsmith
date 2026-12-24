// THE QUARRY GOLEM, DONE RIGHT (floor 6, kind `qgolem`): A PIECE OF THE QUARRY'S EDGE THAT GOT UP. A beast on its knuckles; the hump of its back its highest
// place, turf on it that hangs over as it hangs over the quarry's rim, a small crooked pine gripping it with bare roots. Behind its RIGHT shoulder the masons
// have taken a block out of it, and they had begun to square its right forearm; its left is as the hill made it, three blunt fingers and a thumb.
// His rules are untouched (godot/scripts/act1/qgolem.gd). How the stone is cut and painted: golem_right_stone.ts.
// Lengths are the picture's dots (39.19 to a tile): f the way he faces, l to his left, u up; every rock is given where it is WHEN HE STANDS STILL (REST).
import { along, turned, WORLD } from './dead_solid';
import { add, clamp, cross, dot, hash, lerp, mix3, mul, norm, sub } from './mountain_solid';
import type { Fr, Pose, Shown, V3 } from './mountain_solid';
import { BED, BEDS, OUT, PALETTE, SAWN, STILL, TOP, UNDER, X, block, clip, flat, goes, inFr, lie, lump, meets, noise, paintStone, rock, round, shank, solid, took } from './golem_right_stone';
import type { Dot, Drawn, Face, Fire, Go, Piece, Shape, Shine } from './golem_right_stone';

// --- HOW HE IS JOINTED ---
/** `lean` his whole trunk about his hips, `bend` his breast on his belly, hands where they are (`l`, `r`: f l u), `lh`, `rh` 0 on the floor to 1 as the
 *  forearm goes, `open` his left fingers, `jaw` how far it hangs and `grind` how far it has gone sideways, `pine` leant (f) and `pines` (l). */
export const REST: Pose = { x: 0, h: 33, lean: 0, roll: 0, twist: 0, bend: 0, neck: 0, nod: 0, look: 0, lf: 25, ll: 34, lu: 15, rf: 21, rl: -36, ru: 15, lh: 0, rh: 0, lt: 0, open: 0, elb: 1, af: -15, al: 20, au: 0, bf: -24, bl: -19, bu: 0, jaw: 0, grind: 0, pine: 0, pines: 0, glow: 0.45, eyes: 1, bo: 0, bx: 0, by: 0, bz: 0, br: 0 };
const HIP: V3 = [-19, 0, 33], WAIST: V3 = [-8, 0, 40], NECK: V3 = [25, 1, 55], SHL: V3 = [10, 27, 58], SHR: V3 = [9, -27, 57], UP = 25, FORE = 30, THIGH = 17, SHIN = 16, ROOT: V3 = [-5, 6, 79];
function bent(a: V3, b: V3, l1: number, l2: number, to: V3): { j: V3; e: V3 } {
  const d0 = Math.hypot(...sub(b, a)), d = clamp(d0, Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.05), u = norm(sub(b, a)), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return { j: add(add(a, u, k), norm(sub(to, mul(u, dot(to, u))), [0, 0, 1]), h), e: add(a, u, d) };
}
const orth = (o: V3, z: V3, x: V3): Fr => along(o, z, x);
/** Between two ways of standing. */
const between = (a: Fr, b: Fr, k: number): Fr => orth(mix3(a.o, b.o, k), norm(mix3(a.z, b.z, k)), norm(mix3(a.x, b.x, k)));
type Rig = Record<string, Fr>;
/** His left hand's three fingers: how far to the left each stands, how long, how thick. */
const FINGERS = [[-7.6, 9, 3.3], [0.2, 11, 3.7], [8, 8.6, 3.2]] as const;
export function rig(P: Pose): Rig {
  const T0 = turned(WORLD, [HIP[0] + P.x, 0, P.h], P.lean, P.roll, P.twist), T: Fr = T0, c = turned(T, sub(WAIST, HIP), P.bend, 0, 0), C: Fr = c, inC = (p: V3): V3 => inFr(C, sub(p, WAIST));
  const R: Rig = { hip: T, belly: turned(T, sub(WAIST, HIP), P.bend * 0.45, 0, 0), chest: C, head: turned(C, add(sub(NECK, WAIST), [P.neck, 0, P.neck * 0.15]), P.nod, 0, P.look) };
  R.jaw = turned(R.head, [5, 1, -14], P.jaw, 0, -P.grind * 0.6); R.jaw = { ...R.jaw, o: add(R.jaw.o, R.head.y, P.grind) };
  for (const s of [1, -1]) {
    const L = s > 0, n = L ? 'L' : 'R', sh = inC(L ? SHL : SHR), hand: V3 = L ? [P.lf + P.x, P.ll, P.lu] : [P.rf + P.x, P.rl, P.ru];
    const { j, e } = bent(sh, hand, UP, FORE, add(add(mul(C.x, -0.75), C.y, s * (0.25 + 0.6 * P.elb)), C.z, -0.3));
    R['arm' + n] = orth(sh, sub(j, sh), C.x); R['fore' + n] = orth(j, sub(e, j), C.x);
    const on: Fr = turned({ ...WORLD, o: e }, [0, 0, 0], L ? P.lt : 0, 0, P.twist * 0.6);
    R['wrist' + n] = { ...R['fore' + n], o: e }; R['stand' + n] = on;
    const hip = inFr(T, [0, s * 13, 0]), foot: V3 = L ? [P.af, P.al, P.au] : [P.bf, P.bl, P.bu], ank = add(foot, [-1, 0, 8]), g = bent(hip, ank, THIGH, SHIN, [1, s * 0.45, 0]);
    R['thigh' + n] = orth(hip, sub(g.j, hip), T.x); R['shin' + n] = orth(g.j, sub(g.e, g.j), T.x); R['foot' + n] = { ...WORLD, o: g.e };
  }
  let F = turned(C, sub(ROOT, WAIST), P.pine * 0.25, P.pines * 0.25, 0);
  R.pine0 = F;
  PINE.forEach((p, i) => { if (i) { F = turned(F, sub(p, PINE[i - 1]), P.pine * 0.25, P.pines * 0.25, 0); R['pine' + i] = F; } });
  return R;
}
/** The pine's stem, joint by joint: it went one way, thought better of it, and leans from the wind. */
const PINE: V3[] = [ROOT, [-11, 10, 86], [-9, 9.5, 94], [-1, 5.5, 101], [3, 3, 109]];
const STAND = rig(REST);
// (a hand that is raised goes on as its forearm does: from how it stands on the floor)
const handOf = (R: Rig, n: 'L' | 'R', k: number): Go => { const a = goes(STAND['stand' + n], R['stand' + n]), b = goes(STAND['wrist' + n], R['wrist' + n]); if (k <= 0) return a; if (k >= 1) return b; const f = (g: Go): Fr => ({ o: took(g, STAND['wrist' + n].o), x: g.x, y: g.y, z: g.z }), m = between(f(a), f(b), k); return { ...m, o: sub(m.o, add(add(mul(m.x, STAND['wrist' + n].o[0]), m.y, STAND['wrist' + n].o[1]), m.z, STAND['wrist' + n].o[2])) }; };

// --- WHERE THE MASONS CUT: a block out of him behind the right shoulder ---
const CUT = { x: 4, y: -4, h: 59.5 };
const inCut = (p: V3): boolean => p[0] < CUT.x + 0.5 && p[1] < CUT.y + 0.5;
/** (a slab over the cut's floor loses what lies in it: what is left are two bits, each with its sawn face) */
const quarried = (f: Face[], lay: number): Face[][] => (BEDS[lay - 1]?.to ?? 0) < CUT.h - 0.1 ? [f] : [clip(f, { n: [0, -1, 0], d: -CUT.y, tag: SAWN }), clip(clip(f, { n: [0, 1, 0], d: CUT.y, tag: OUT }), { n: [-1, 0, 0], d: -CUT.x, tag: SAWN })];

// --- HIS ROCKS, as they lie in him when he stands ---
const near = (F: Fr, p: V3): V3 => inFr(F, p);
function hewn(): { P: Piece[]; dots: Dot[]; wedge: V3[] } {
  const P: Piece[] = [], put = (...p: Piece[]): void => { P.push(...p); };
  // THE HUMP AND THE BREAST: one great rock, steep behind, broken off in front
  const hump: V3[] = [[-23, 14, 40], [-24, -11, 41], [-22, 19, 57], [-23, -19, 57], [-17, 17, 71], [-17, -19, 70], [-9, 9, 81], [-6, -5, 81], [2, 21, 73], [3, -21, 71], [9, 6, 79], [10, -8, 76], [20, 14, 66], [20, -13, 65], [25, 14, 51], [25, -14, 50], [19, 17, 43], [19, -17, 42], [2, 23, 60], [2, -23, 59], [0, 19, 40], [0, -20, 40], [-10, 15, 29], [-10, -15, 29], [6, 17, 36], [6, -17, 35]];
  const HP = round(hump);
  put(...rock('chest', HP, { seed: 3, split: 25, also: quarried, chip: 1.1 }));
  // HIS BELLY and his haunch
  put(...rock('belly', round([[9, 16, 42], [9, -16, 42], [9, 13, 34], [9, -13, 33], [1, 14, 28], [1, -14, 27.5], [-14, 15, 42], [-14, -15, 42], [-13, 12, 24], [-13, -12, 24]]), { seed: 5, jut: 1, chip: 0.9, split: 20 }));
  put(...rock('hip', round([[-8, 14, 42], [-8, -14, 42], [-9, 15, 28], [-9, -15, 28], [-15, 11, 22], [-15, -11, 22], [-29, 11, 44], [-29, -10, 44], [-32, 10, 31], [-32, -10, 31], [-27, 7, 23], [-27, -7, 23]]), { seed: 7, chip: 1 }));
  // HIS SHOULDERS: two outcrops, the left one the higher
  const SL = round([[8, 15, 73], [-6, 18, 69], [-2, 31, 66], [12, 30, 67], [20, 22, 63], [-9, 28, 57], [4, 40, 56], [17, 36, 55], [23, 25, 50], [-6, 26, 47], [5, 38, 45], [15, 33, 43], [10, 18, 45]]);
  const SR = round([[8, -15, 71], [6, -22, 68], [6, -32, 63], [14, -29, 65], [20, -22, 62], [-6, -28, 55], [4, -39, 55], [17, -35, 53], [23, -24, 49], [-5, -26, 46], [5, -36, 44], [15, -31, 42], [9, -18, 45]]);
  put(...rock('chest', SL, { seed: 11, split: 26 }), ...rock('chest', SR, { seed: 13, split: 26 }));
  // HIS ARMS: the upper short, the forearm great
  const A = STAND;
  put(...rock('armL', round(shank(A.armL, UP, [[0.1, 8.5, 9], [0.55, 9, 10], [1.02, 8, 9]], 6, 17)), { seed: 17 }), ...rock('armR', round(shank(A.armR, UP, [[0.1, 8.5, 9], [0.55, 9, 9.5], [1.02, 8, 9]], 6, 19)), { seed: 19 }));
  put(...rock('foreL', round(shank(A.foreL, FORE, [[-0.12, 8.5, 9.5], [0.25, 11.5, 12.5], [0.7, 12.5, 13], [1, 10.5, 11.5]], 7, 23)), { seed: 23, chip: 1.2 }));
  // (the right one squared: they had got as far as the wrist; at the elbow it is still the hill's)
  put(...rock('foreR', round(shank(A.foreR, FORE, [[-0.14, 8.5, 9], [0.1, 10.5, 11], [0.22, 10, 10.5]], 7, 29)), { seed: 29, chip: 1.1 }));
  const FR = A.foreR, sq = solid(round(block(FR, [0, 0, FORE * 0.6], [10.6, 10.8, FORE * 0.4], 1.05)));
  const nick = (f: Face[], d: V3, deep: number): Face[] => { const n = norm(add(add(mul(FR.x, d[0]), FR.y, d[1]), FR.z, d[2])), s = Math.max(...f.flatMap((q) => q.v).map((p) => dot(n, p))); return clip(f, { n, d: s - deep, tag: OUT }); };
  put({ faces: [[1, 1, 0.9], [-1, 1, 0.3], [1, -1, 1.1], [-1, -1, -0.8], [0.2, 1, -1]].reduce((f, d, i) => nick(f, d as unknown as V3, [4.4, 1.8, 1.4, 5, 1.2][i]), sq), m: X.fresh, bone: 'foreR', rock: 900, lay: 0, k: -0.21, seed: 900 });
  // HIS FISTS. The right one a block with two saw cuts for fingers; the left palm, three fingers bent under it, a thumb
  const HR: Fr = { ...WORLD, o: A.wristR.o }, HL: Fr = { ...WORLD, o: A.wristL.o };
  // (a mitt with the fingers only sawn apart: three knuckles stand out in front, the last already knocked off)
  put(...rock('handR', round([[-9, 9, 1], [-9, -10, 1], [9, 9, 1], [9, -9, 0], [-11, 10, -8], [-10, -11, -8], [11, 11, -5], [11, -11, -5], [-8, 8, -15.4], [-7, -9, -15.4], [9, 10, -15.4], [9, -9, -15.4], [2, 3, -20], [-3, -5, -19]].map((p) => near(HR, p as unknown as V3))), { seed: 31, split: 60, jut: 0.6, chip: 1, rough: 1.6 }));
  [[7, 4.2, 6], [-1.6, 4, 6.4], [-9, 3, 3.4]].forEach(([y, w, l], i) => put(lump('handR', block({ ...WORLD, o: near(HR, [11, y, -9]) }, [0, 0, 0], [l, w, i === 2 ? 4 : 5.6], 0.84), X.rock, 32 + i, 6, 1.9, [0.03, -0.02, -0.1][i])));
  put(...rock('handL', round([[-9, 10, 3], [-8, -9, 3], [7, 9, 2], [7, -9, 2], [-10, 10, -6], [-9, -10, -6], [10, 12, -3], [10, -11, -3], [-5, 7, -11], [-5, -7, -11], [6, 9, -9], [6, -8, -9]].map((p) => near(HL, p as unknown as V3))), { seed: 37, split: 60, jut: 0.5, chip: 1, rough: 1.4 }));
  FINGERS.forEach(([y, l, w], i) => {
    const F = turned({ ...WORLD, o: near(HL, [8, y, -3]) }, [0, 0, 0], 28, 0, y * 1.7), k0: V3 = [l, 0, 0], T = turned(F, k0, 62, 0, 0);
    put(lump('knuck' + i, [[-2, -w, 3.4], [-2, w, 3.4], [-2, -w, -4], [-2, w, -4], [l - 1, -w * 1.12, 4.6], [l - 1, w * 1.12, 4.6], [l + 3, -w * 0.9, 1.6], [l + 3, w * 0.9, 1.6], [l, -w, -4], [l, w, -4]].map((p) => inFr(F, p as unknown as V3)), X.rock, 41 + i, 3, 1, [0.03, 0.06, 0][i]));
    put(lump('tip' + i, [[-3, -w * 0.9, 2.4], [-3, w * 0.9, 2.4], [-3, -w * 0.9, -3.4], [-3, w * 0.9, -3.4], [6.5, -w * 0.95, 2.6], [6.5, w * 0.95, 2.6], [8.4, -w * 0.6, -1], [8.4, w * 0.6, -1], [6, -w * 0.8, -3.2], [6, w * 0.8, -3.2]].map((p) => inFr(T, p as unknown as V3)), X.bed, 45 + i, 3, 1, -0.05));
  });
  put(lump('thumb', block(along(near(HL, [1, -8, -4]), [0.7, -0.62, -0.5], [0, 0, 1]), [0, 0, 5.4], [3.8, 4, 7.4], 0.74), X.rock, 49, 5, 1.6, 0.04));
  // HIS HIND LEGS: short, bent, broad feet
  for (const [n, sd] of [['L', 51], ['R', 57]] as const) {
    put(...rock('thigh' + n, round(shank(A['thigh' + n], THIGH, [[-0.2, 9, 10], [0.4, 10, 11], [1.1, 8, 8.5]], 6, sd)), { seed: sd }), ...rock('shin' + n, round(shank(A['shin' + n], SHIN, [[-0.1, 8, 8.5], [0.5, 8, 8.5], [1.05, 7.5, 8]], 6, sd + 1)), { seed: sd + 1 }));
    const F: Fr = { ...WORLD, o: A['foot' + n].o };
    put(...rock('foot' + n, round([[-7, 6, 1], [-7, -6, 1], [5, 6, 1], [5, -6, 0], [-10, 8, -7.8], [-9, -8, -7.8], [10, 9, -3], [9, -8, -3], [11, 9, -7.8], [10, -9, -7.8]].map((p) => near(F, p as unknown as V3))), { seed: sd + 2, split: 60, chip: 1, rough: 1.6 }));
    for (const [y, l, w] of [[4.6, 6, 4], [-4, 7.4, 4.4]]) put(lump('foot' + n, [[-2, -w, 3.6], [-2, w, 3.6], [l, -w * 0.9, 1.4], [l, w * 0.9, 1.4], [l + 2, -w * 0.7, -2.8], [l + 2, w * 0.7, -2.8], [-2, -w, -2.8], [-2, w, -2.8]].map((p) => near(F, [p[0] + 9, p[1] + y, p[2] - 5])), y > 0 ? X.bed : X.rock, sd + 3 + (y > 0 ? 0 : 1), 3, 1.2, 0));
  }
  // HIS HEAD: a slab for a brow; under it a dark hollow with the bridge of a nose and two cheeks before it; one flat stone for a jaw
  put(lump('chest', block({ ...WORLD, o: [24, 1, 53] }, [0, 0, 0], [9, 9.5, 9], 0.9), X.rock, 61, 6, 2, -0.1));
  const brow = round([[24, 13, 66], [24, -12, 65], [38, 15, 64], [39, -14, 62.5], [46, 11, 62.4], [46, -11, 61], [23, 14, 59], [23, -13, 58], [41, 16, 58.6], [42, -15, 57.6], [47, 11, 59.4], [47, -10.6, 58.4], [48, 0.6, 56.2], [40, 0.5, 55.6]]);
  put(...rock('head', brow, { seed: 63, split: 60, jut: 0.35, chip: 0.9, rough: 0.8 }).map((q) => ({ ...q, k: 0.05 })));
  // (the hollow under it, all in the dark; the temples behind; the muzzle, one low stone, chipped at a corner; the bridge of the nose)
  put({ faces: solid(round([[24, 11, 60], [24, -10, 60], [38, 11.6, 60], [38, -10.8, 60], [24, 11, 41], [24, -10, 41], [38, 11.6, 41], [38, -10.6, 41]])), m: X.rock, bone: 'head', rock: 901, lay: -1, k: -0.4, seed: 64 });
  put(lump('head', [[23, 14.6, 60], [30, 14.8, 60], [23, 9, 60], [30, 9, 60], [23, 14, 41], [33, 14.6, 41], [23, 8, 41], [33, 9, 41]], X.rock, 66, 3, 1.2, 0), lump('head', [[23, -13.6, 59], [30, -13.8, 59], [23, -8, 59], [30, -8, 59], [23, -13, 41], [33, -13.6, 41], [23, -7, 41], [33, -8, 41]], X.rock, 67, 3, 1.2, 0.02));
  put(lump('head', [[29, 14.4, 46], [29, -13.2, 45.4], [40, 13.6, 45], [40, -12.4, 44.6], [47.6, 7.4, 43.6], [48, -6, 43.2], [29, 14.4, 40.8], [29, -13.2, 40.6], [42, 14, 40.8], [42, -12.6, 40.6], [50, 7.6, 40.8], [50, -6, 40.6]], X.rock, 65, 5, 1.8, 0.05));
  put(lump('head', [[38, 3, 58], [38, -2.2, 58], [47, 2.2, 57], [47, -1.4, 57], [38, 4.4, 45], [38, -3.6, 45], [50.4, 3.6, 46], [50.4, -2.8, 46], [51, 2.6, 43], [51, -2, 43]], X.bed, 69, 3, 1, 0.04));
  put(...rock('jaw', round([[25, 13, 39.4], [25, -11, 39.4], [44, 14.6, 39.8], [45, -10.6, 39.4], [54, 9, 40], [54, -5, 40], [26, 11, 31.4], [26, -9, 31.4], [43, 12, 30.6], [44, -8.6, 30.6], [51.6, 7.6, 32.6], [51.6, -4, 32.6]]), { seed: 68, split: 60, jut: 0.3, chip: 1, rough: 0.8, m: X.bed }));
  // THE TURF: a skin over the hump, the left shoulder, the front of the right one, and his brow; its hem is torn (Skin), its edge hangs
  const hem = (at: number, big: number, seed: number) => (p: V3): number => { const a = Math.atan2(p[1] - 2, p[0] + 2), t = hash(Math.floor(a * 17 + p[0] * 0.13), seed), low = at + (noise(p, 11, seed) - 0.5) * big - 7 * t * t; return p[2] - low; };
  const sod = (bone: string, pl: ReturnType<typeof round>, thick: number, low: number, sk: (p: V3) => number, seed: number, cut = false): void => {
    let f = clip(solid(pl, () => thick), { n: [0, 0, -1], d: -low, tag: UNDER });
    for (let c = 0; c < 9; c++) { const t = (c / 9) * 6.28 + hash(c, seed), d = norm([Math.cos(t), Math.sin(t), 0.9 * hash(c, seed, 2)]), s = Math.max(...f.flatMap((q) => q.v).map((p) => dot(d, p))); f = clip(f, { n: d, d: s - 0.5 - 2 * hash(c, seed, 3), tag: OUT }); }
    const g = cut ? [clip(f, { n: [0, -1, 0], d: -CUT.y - 0.6, tag: SAWN }), clip(clip(f, { n: [0, 1, 0], d: CUT.y + 0.6, tag: OUT }), { n: [-1, 0, 0], d: -CUT.x - 0.6, tag: SAWN })] : [f];
    for (const q of g) if (q.length > 3) put({ faces: q, m: X.turf, bone, rock: 910 + seed, lay: -3, k: 0, seed, skin: sk });
  };
  const stone = P.slice();
  sod('chest', HP, 3.6, 52, hem(70, 9, 1), 1, true); sod('chest', SL, 3.2, 50, hem(64.5, 7, 2), 2); sod('chest', SR, 3, 50, (p) => Math.min(hem(63.5, 5, 3)(p), p[0] - 6), 3); sod('head', brow, 2, 55, (p) => 40 + 0.55 * p[1] - p[0] - 10 * hash(Math.floor(p[1] * 0.6), 9) ** 2 + Math.min(0, p[2] - (61.5 + 3 * hash(Math.floor(p[0] * 0.6 + p[1] * 0.3), 12))) * 3, 4);
  // (tufts that stand up from it)
  const tuft = (bone: string, x: number, y: number, n: number, seed: number, len = 6): void => { const g = meets(P, [x, y, 140], [0, 0, -1]); if (!g) return; const t: V3[][] = []; for (let i = 0; i < n; i++) { const a = hash(i, seed) * 6.28, l = len * (0.6 + 0.6 * hash(i, seed, 1)), b = add(g, [Math.cos(a) * 2.2, Math.sin(a) * 2.2, -1]), e = add(b, [Math.cos(a) * l * 0.45 - 1, Math.sin(a) * l * 0.45, l]), s: V3 = [-Math.sin(a) * 1.1, Math.cos(a) * 1.1, 0]; t.push([sub(b, s), add(b, s), e]); } put(flat(bone, t, X.turf, 0.08, seed)); };
  tuft('chest', -13, 3, 5, 71); tuft('chest', 6, 9, 6, 72); tuft('chest', -16, 12, 4, 73); tuft('chest', 8, 28, 6, 74); tuft('chest', -1, 31, 4, 75); tuft('chest', 12, -22, 5, 76); tuft('head', 34, 8, 4, 77, 4.5); tuft('head', 40, -6, 4, 78, 4.5);
  // THE PINE. Its roots, bare, over turf and rock; its crooked stem; its boughs, all to one side but the lowest
  const twig = (bone: string, a: V3, b: V3, r0: number, r1: number, seed: number, k = 0): void => { const F = along(a, sub(b, a), [1, 0, 0]); put({ faces: solid(round(shank(F, Math.hypot(...sub(b, a)), [[-0.06, r0, r0], [1.06, r1, r1]], 5, seed))), m: X.bark, bone, rock: 920, lay: -2, k, seed }); };
  const on = (x: number, y: number): V3 => meets(stone, [x, y, 140], [0, 0, -1]) ?? [x, y, 60];
  ([[-0.5, 13, 17], [0.7, 12, 15], [1.9, 11, 18], [3.0, 12, 16], [4.2, 9, 12]] as const).forEach(([a, l1, l2], i) => {
    const p0: V3 = add(ROOT, [Math.cos(a) * 1.5, Math.sin(a) * 1.5, 5]), p1 = add(on(ROOT[0] + Math.cos(a) * l1 * 0.5, ROOT[1] + Math.sin(a) * l1 * 0.5), [0, 0, 4]), b = a + 0.35 * (i % 2 ? 1 : -1), p2 = add(on(ROOT[0] + Math.cos(b) * l1, ROOT[1] + Math.sin(b) * l1), [0, 0, 3]), p3 = add(on(ROOT[0] + Math.cos(b) * l2, ROOT[1] + Math.sin(b) * l2), [0, 0, 0.5]);
    twig('chest', p0, p1, 1.9, 1.5, 81 + i); twig('chest', p1, p2, 1.5, 1.2, 86 + i); if (Math.hypot(...sub(p3, p2)) < 13) twig('chest', p2, p3, 1.2, 0.7, 91 + i);
  });
  for (let i = 0; i + 1 < PINE.length; i++) twig('pine' + i, PINE[i], PINE[i + 1], 2.8 - 0.45 * i, 2.4 - 0.45 * i, 96 + i, 0.04);
  const bough = (bone: string, c: V3, r: number, high: number, seed: number, off: V3): void => {
    // (a tier: a torn ring of drooping sprays, its top round the stem; longer on the side the wind blows to)
    const n = 9, top = add(c, [0, 0, high]), t: V3[][] = [], u: V3[][] = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * hash(i, seed)) / n) * 6.283, b = a + 6.283 / n, long = (q: number, j: number): number => r * (0.72 + 0.42 * hash(j, seed, 1)) * (1 + 0.35 * (Math.cos(q) * off[0] + Math.sin(q) * off[1]));
      const tip = (q: number, l: number, z: number): V3 => add(c, [Math.cos(q) * l + off[0] * r * 0.2, Math.sin(q) * l + off[1] * r * 0.2, z]), m = (a + b) / 2;
      const A = tip(a, long(a, i), -2.4 - 1.4 * hash(i, seed, 2)), D = tip(m, long(m, i) * 0.6, -0.4), B2 = tip(b, long(b, (i + 1) % n) * 0.62, -0.9);
      t.push([top, A, D], [top, D, B2]); u.push([add(c, [0, 0, 1]), A, D]);
    }
    put(flat(bone, t, X.needle, 0, seed), flat(bone, u, X.needle, -0.25, seed + 50));
  };
  bough('pine2', [-10, 10.5, 92], 8.2, 7, 101, [-0.8, 0.8, 0]); bough('pine3', [-4.5, 7, 98.5], 10, 7.5, 102, [0.6, -0.6, 0]); bough('pine3', [0.5, 4.8, 104], 7.6, 7, 103, [0.5, 0.4, 0]); bough('pine4', [3, 3, 109], 4.8, 8.5, 104, [0.2, 0, 0]);
  twig('pine1', [-10.5, 10, 87.5], [-17, 5, 90.5], 1.3, 0.8, 105, 0.06); twig('pine1', [-17, 5, 90.5], [-18.5, 1, 95], 0.9, 0.5, 106, 0.06);
  // THE MASONS' WEDGES: along the cut's lower edge, a hole every six; iron still in three
  const wedge: V3[] = [], holes = [-21, -15.2, -9.4, -3.6, 1.6];
  holes.forEach((x, i) => { const z = (CUT.h - 1.4) * Math.hypot(0.3, 0.26, 1) - 0.3 * x + 0.26 * 21, g = meets(stone, [x, -60, z], [0, 1, 0]); if (!g) return; wedge.push(g); if (i % 2) return; const F = turned({ ...WORLD, o: add(g, [0, 2.1, 0]) }, [0, 0, 0], (hash(i, 3) - 0.5) * 26, 10, 0); put(lump('chest', block(F, [0, 0, 3], [1.5, 1.2, 3.6], 1.2), X.iron, 110 + i, 1, 0.4, -0.08), lump('chest', block(F, [0, 0, 7], [2.3, 1.9, 1], 0.9), X.iron, 115 + i, 2, 0.5, 0)); });
  // HIS EYES: amber, deep in the hollow; the RUNE in the crack under his throat
  const dots: Dot[] = [];
  for (const y of [7.6, -6.6]) dots.push({ p: [38.6, y, 48.7], bone: 'head', m: X.eye, tone: 3, w: 4, h: 3, through: 4 });
  return { P, dots, wedge };
}
const MADE = hewn();
/** Everything of him, for whoever wants to measure or heap it. */
export const PIECES = MADE.P;
/** (the crack under his throat, one crooked line over the breast's edge, in the breast's own places, as wide as two dots) */
const CRACK: V3[] = [[23, 0.5, 45.5], [20.5, -3, 43], [17.5, 0, 41], [14, -4.4, 38], [11, -2.4, 36], [8.6, -5, 34.4]];
const RUNE = CRACK.slice(1).flatMap((b, i) => Array.from({ length: 6 }, (_, j) => ({ p: mix3(CRACK[i], b, j / 6), far: (i + j / 6) / 5 })));

/** THE BOULDER he tears out of the ground: a lump of the same hill, its layers through it, the earth still on its underside. As large as the rules have it. */
export const BOULDER = 20 / 0.86;
export const STONE: Piece[] = ((): Piece[] => {
  const r = BOULDER, c: V3 = [0, 0, 47], pts = [[-0.7, 0.5, -0.8, 0], [-0.25, 1, -0.45, 0], [0.45, 0.98, 0.1, 0.6], [0.8, 0.62, 0.3, 1.2]].flatMap(([z, k, s, t], i) => Array.from({ length: 6 }, (_, j): V3 => { const a = (j + t + 0.4 * hash(j, i, 77)) / 6 * 6.283, q = r * k * (0.88 + 0.2 * hash(i, j, 78)); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q + s, c[2] + z * r]; }));
  return rock('stone', round(pts), { seed: 121, split: 32, chip: 1.2, jut: 0.8 });
})();

// --- WHAT IS DRAWN ON HIM ---
const LICHEN: [V3, number][] = [[[12, 41, 55], 8.5], [[-23, 2, 47], 8.5], [[21, -30, 57], 5]];
const E0 = norm(cross(BED, [1, 0, 0])), E1 = norm(cross(BED, E0));
const paintOn: Drawn = (pc, f, fi, p) => {
  const h = lie(p);
  if (pc.m === X.turf) {
    if (pc.lay === -2) return { m: X.turf, k: 0.06 * (hash(fi, 3) - 0.3) };
    if (f.tag === SAWN) return { m: X.earth, k: 0.02 };
    const on = pc.skin ? pc.skin(p) : 9, blade = hash(Math.floor(p[0] * 0.62 + p[1] * 0.21), Math.floor(p[1] * 0.62 + p[2] * 0.25), 5), clump = noise(p, 7, 4);
    if (on < 0.9) return { m: X.turf, k: -0.24 };
    return { m: X.turf, k: (clump > 0.62 ? 0.12 : clump < 0.34 ? -0.13 : 0) + (blade > 0.8 ? 0.13 : blade < 0.16 ? -0.13 : 0) + (on < 5 ? -0.05 : 0) };
  }
  if (pc.m === X.needle) return { m: X.needle, k: 0.2 * (hash(fi, 7) - 0.5) };
  if (pc.m === X.bark || pc.m === X.iron) return { m: pc.m, k: 0.08 * (noise(p, 2.2, 3) - 0.5) * 2 };
  if (pc.m === X.void || pc.m === X.earth) return { m: pc.m, k: 0 };
  const facet = 0.13 * (hash(fi, pc.seed, 3) - 0.5);
  // FRESH: the two sawn faces and the cut's floor; long straight marks of the saw, a chisel's strokes on the forearm
  const floor = f.tag === TOP && pc.bone === 'chest' && inCut(p) && Math.abs(h - CUT.h) < 0.3;
  if ((f.tag === SAWN && pc.bone === 'chest') || floor) { const s = floor ? p[1] + 0.15 * p[0] : h; return { m: X.fresh, k: ((s / 4.2) % 1 + 1) % 1 < 0.24 ? -0.12 : 0 }; }
  if (pc.m === X.fresh) {
    if (f.tag === OUT && Math.abs(dot(f.n, STAND.foreR.x)) < 0.9 && Math.abs(dot(f.n, STAND.foreR.y)) < 0.9 && Math.abs(dot(f.n, STAND.foreR.z)) < 0.9) return { m: X.rock, k: 0.06 };
    const F = STAND.foreR, d = sub(p, F.o), a = dot(d, F.z), b = Math.abs(dot(f.n, F.x)) > 0.7 ? dot(d, F.y) : dot(d, F.x), edge = Math.abs(b) > 8.4 || a < 7.5 || a > 27.5, q = a + b * 0.7, n = Math.floor(q / 5.2), s = q / 5.2 - n, bed = Math.abs(h - 26.5 - 2 * noise(p, 7, 9)) < 0.8 && noise(p, 5, 10) > 0.35;
    return { m: X.fresh, k: bed ? -0.24 : edge ? 0.06 : s < 0.3 && noise(p, 6, 30) > 0.34 ? -0.15 : 0.02 };
  }
  let m = pc.m, k = facet;
  if (pc.bone === 'stone' && p[2] < 40 + 9 * noise(p, 8, 21)) return { m: X.earth, k: facet + (noise(p, 2.6, 22) > 0.6 ? 0.14 : 0) };
  const side = Math.abs(dot(f.n, BED)) < 0.8;
  // THE LAYERS' OWN GRAIN: thin beds in the soft ones, broken off and taken up again; cracks that go down through one layer and stop
  if (side) {
    const g = noise(p, 9, 2), n = ((h + g * 1.6) / 4.1 % 1 + 1) % 1;
    if (n < 0.26 && noise(p, 6, 6) > 0.42) k -= 0.12;
    const t = dot(p, norm(cross(BED, f.n), E0)) + 1.2 * (noise([h, 0, 0], 2.6, pc.seed) - 0.5) * 2, gap = 12.5, c = Math.floor(t / gap), at = (c + 0.25 + 0.5 * hash(c, pc.lay + 60, pc.rock)) * gap;
    if (pc.lay >= 0 && hash(c, pc.lay, pc.rock + 5) > 0.35 && Math.abs(t - at) < 0.62) k -= 0.3;
  } else if (noise(p, 5, 8) > 0.66) k -= 0.09;
  // LICHEN, two great patches and a small one: torn, its rim paler
  if (pc.bone !== 'head' && pc.bone !== 'jaw' && pc.bone !== 'stone') for (const [c, r] of LICHEN) { const l = Math.hypot(...sub(p, c)) + (noise(p, 3.6, 12) - 0.5) * r * 1.3; if (l < r * 0.78) { m = X.lichen; k = facet * 0.5 + (l > r * 0.56 ? 0.05 : noise(p, 2.4, 13) > 0.6 ? -0.13 : -0.04); break; } }
  // THE DRILL HOLES under the cut's edge and the rust that runs out of them
  if (pc.bone === 'chest' && p[1] < -8 && h < CUT.h + 0.2) MADE.wedge.forEach((g, i) => {
    const dx = Math.abs(p[0] - g[0]), dz = g[2] + 1.6 - p[2];
    if (dx < 1.35 && dz > -3 && dz < 7) { m = X.void; k = 0.1; } else if (i % 2 === 0 && dz > 4 && dz < 22 + 6 * hash(i, 2) && dx < 2.6 - dz * 0.07 + (noise(p, 2.5, 15) - 0.5) * 1.6) { m = X.rust; k = facet - 0.02; }
  });
  return { m, k };
};
// (the one that is painted while MADE is being made has no holes yet: nothing is painted then)

// --- HE HIMSELF ---
/** As large on the floor as the golem the players have (his hump where that one's head is; the pine over it). */
export const SIZE = 0.86;
/** How each of his bones has gone from where it stood. */
export function moved(P: Pose): (bone: string) => Go {
  const R = rig(P), got = new Map<string, Go>();
  const at = (b: string): Go => {
    if (b.startsWith('hand')) return handOf(R, b[4] as 'L' | 'R', b[4] === 'L' ? P.lh : P.rh);
    const fing = /^(knuck|tip)(\d)$/.exec(b);
    if (fing || b === 'thumb') {
      const H = at('handL'), w = STAND.wristL.o, y = fing ? FINGERS[Number(fing[2])][0] : -8, j: Fr = { ...WORLD, o: add(w, fing ? [8, y, -3] : [1, y, -4]) }, o1 = turned(j, [0, 0, 0], fing ? -P.open * 38 : P.open * 20, 0, fing ? P.open * (y * 1.6) : -P.open * 30), a = goes(j, o1);
      let g = a;
      if (fing && fing[1] === 'tip') { const F0 = turned(j, [0, 0, 0], 28, 0, y * 1.7), k: Fr = { ...F0, o: inFr(F0, [FINGERS[Number(fing[2])][1], 0, 0]) }, b2 = goes(k, turned(k, [0, 0, 0], -P.open * 78, 0, 0)); g = chain(a, b2); }
      return chain(H, g);
    }
    return goes(STAND[b], R[b]);
  };
  return (b) => { let g = got.get(b); if (!g) got.set(b, (g = b === '' ? STILL : at(b))); return g; };
}
/** First `b`, then `a`. */
export const chain = (a: Go, b: Go): Go => { const v = (q: V3): V3 => add(add(mul(a.x, q[0]), a.y, q[1]), a.z, q[2]); return { x: v(b.x), y: v(b.y), z: v(b.z), o: took(a, b.o) }; };
export function golem(P: Pose): Shape {
  const at = moved(P), dots: Dot[] = [], shines: Shine[] = [], fires: Fire[] = [];
  if (P.eyes > 0.15) for (const e of MADE.dots) { dots.push({ ...e, tone: P.eyes > 1.2 ? 4 : 3 }, { ...e, p: add(e.p, [0.4, 0, 0.2]), tone: P.eyes > 1.2 ? 6 : 5, w: 2, h: 1 }); shines.push({ p: took(at('head'), add(e.p, [2, 0, 0])), r: 3, color: '#ffa62e', a: 0.4 * Math.min(1.4, P.eyes) }); }
  if (P.glow > 0.03) {
    for (const e of RUNE) dots.push({ p: add(e.p, [1, 0, -1.2]), bone: 'chest', m: X.ember, tone: Math.max(1, Math.min(6, Math.round(2.2 + P.glow * 3.2 - e.far * 2))), w: e.far < 0.75 ? 2 : 1, h: 2, through: 5 });
    const c = took(at('chest'), add(RUNE[14].p, [5, 0, -6]));
    fires.push({ p: c, r: 9 + 4 * P.glow, k: 0.26 * Math.min(1, P.glow) }); shines.push({ p: c, r: 4 + 5 * P.glow, color: '#ff5a6a', a: 0.14 + 0.26 * P.glow });
  }
  // (the boulder, where the pose has it: `bo`; turned `br` as it is swung)
  const B = P.bo > 0.5 ? goes({ ...WORLD, o: [0, 0, 47] }, turned(WORLD, [P.bx + P.x, P.by, P.bz], P.br, 8, 30)) : null;
  return { pieces: B ? [...MADE.P, ...STONE] : MADE.P, go: (p) => (B && p.bone === 'stone' ? B : at(p.bone)), at, dots, shines, fires, size: SIZE };
}
export const show = (o: Shape, v: number): Shown => paintStone(o, v, paintOn);
export { PALETTE, X, BEDS, lerp, CUT };
