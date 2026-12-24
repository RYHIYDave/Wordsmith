// THE QUARRY GOLEM, DONE RIGHT (floor 6, kind `qgolem`): A PIECE OF THE QUARRY'S EDGE THAT GOT UP. A beast on its knuckles; the hump of its back its highest
// place, turf on it that hangs over as it hangs over the quarry's rim, a small crooked pine gripping it with bare roots. Behind its RIGHT shoulder the masons
// have taken a block out of it, and they had begun to square its right forearm; its left is as the hill made it, three blunt fingers and a thumb.
// His rules are untouched (godot/scripts/act1/qgolem.gd). How the stone is cut and painted: golem_right_stone.ts.
// Lengths are the picture's dots (39.19 to a tile): f the way he faces, l to his left, u up; every rock is given where it is WHEN HE STANDS STILL (REST).
import { along, turned, WORLD } from './dead_solid';
import { add, clamp, cross, dot, hash, lerp, mix3, mul, norm, sub } from './mountain_solid';
import type { Fr, Pose, Shown, V3 } from './mountain_solid';
import { BED, BEDS, BROKE, OUT, PALETTE, SAWN, STILL, TOP, UNDER, X, block, clip, flat, goes, inFr, lie, lump, meets, noise, paintStone, rock, round, shank, solid, took } from './golem_right_stone';
import type { Dot, Drawn, Face, Go, Loose, Piece, Shape, Shine } from './golem_right_stone';

// --- HOW HE IS JOINTED ---
/** `lean` his whole trunk about his hips, `bend` his breast on his belly, hands where they are (`l`, `r`: f l u), `lh`, `rh` 0 on the floor to 1 as the
 *  forearm goes, `ra` his arms at their longest, shoulders up, `wd` elbows wide (`dn`: and low), `sq` knees and feet apart, `fi` his hands made fists (the larger the nearer
 *  to 1), `gr` his hands at the sides of the boulder (`bx`, `bz`), `face` no shade of his arms on his face, `open` his left fingers, `jaw` how far it hangs and `grind` how far it has gone sideways, `pine` leant (f) and `pines` (l). */
export const REST: Pose = { x: 0, h: 33, lean: 0, roll: 0, twist: 0, bend: 0, neck: 0, nod: 0, look: 0, lf: 25, ll: 34, lu: 15, rf: 21, rl: -36, ru: 15, lh: 0, rh: 0, lt: 0, open: 0, elb: 1, sx: 0, sl: 0, sz: 0, af: -15, al: 20, au: 0, bf: -24, bl: -19, bu: 0, jaw: 0, grind: 0, pine: 0, pines: 0, glow: 0.45, eyes: 1, bo: 0, bx: 0, by: 0, bz: 0, br: 0, ra: 0, wd: 0, dn: 0, sq: 0, fi: 0, gr: 0, face: 0 };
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
  const ra = P.ra ?? 0, wd = P.wd ?? 0, sq = P.sq ?? 0, T0 = turned(WORLD, [HIP[0] + P.x, 0, P.h], P.lean, P.roll, P.twist), T: Fr = T0, c = turned(T, sub(WAIST, HIP), P.bend, 0, 0), C: Fr = c, inC = (p: V3): V3 => inFr(C, sub(p, WAIST));
  const R: Rig = { hip: T, belly: turned(T, sub(WAIST, HIP), P.bend * 0.45, 0, 0), chest: C, head: turned(C, add(sub(NECK, WAIST), [P.neck, 0, P.neck * 0.15]), P.nod, 0, P.look) };
  R.jaw = turned(R.head, [5, 1, -14], P.jaw, 0, -P.grind * 0.6); R.jaw = { ...R.jaw, o: add(R.jaw.o, R.head.y, P.grind) };
  for (const s of [1, -1]) {
    const L = s > 0, n = L ? 'L' : 'R', sh = add(add(inC(L ? SHL : SHR), [0, 0, 7 * ra]), C.y, s * 5 * ra), hand: V3 = (P.gr ?? 0) > 0.5 ? wristAt(P, s) : L ? [P.lf + P.x, P.ll, P.lu] : [P.rf + P.x, P.rl, P.ru];
    const { j, e } = bent(sh, hand, UP * (1 + 0.26 * ra), FORE * (1 + 0.2 * ra), add(mul(add(add(mul(C.x, -0.75), C.y, s * (0.25 + 0.6 * P.elb)), C.z, -0.3), 1 - wd), add([0.22 * ra * (1 - (P.dn ?? 0)) - 0.1 - 0.3 * (P.dn ?? 0), 0, -(P.dn ?? 0)], C.y, s), wd));
    R['arm' + n] = orth(sh, sub(j, sh), C.x); R['fore' + n] = orth(j, sub(e, j), C.x);
    const on: Fr = turned({ ...WORLD, o: e }, [0, 0, 0], L ? P.lt : 0, 0, P.twist * 0.6);
    R['wrist' + n] = { ...R['fore' + n], o: e }; R['stand' + n] = on;
    const hip = inFr(T, [0, s * 13, 0]), foot: V3 = L ? [P.af, P.al, P.au] : [P.bf, P.bl, P.bu], ank = add(foot, [-1, 0, 8]), g = bent(hip, ank, THIGH * (1 + 0.16 * sq), SHIN * (1 + 0.16 * sq), [1, s * (0.45 + 0.75 * sq), 0]);
    R['thigh' + n] = orth(hip, sub(g.j, hip), T.x); R['shin' + n] = orth(g.j, sub(g.e, g.j), T.x); R['foot' + n] = turned({ ...WORLD, o: g.e }, [0, 0, 0], 0, 0, s * 20 * sq);
  }
  let F = turned(C, sub(ROOT, WAIST), P.pine * 0.25, P.pines * 0.25, 0);
  R.pine0 = F;
  PINE.forEach((p, i) => { if (i) { F = turned(F, sub(p, PINE[i - 1]), P.pine * 0.25, P.pines * 0.25, 0); R['pine' + i] = F; } });
  return R;
}
/** Where the boulder is, and how it is turned (`br` about the way across). */
export const stoneAt = (P: Pose): Fr => turned(WORLD, [P.bx + P.x, P.by, P.bz], P.br, 0, 0);
/** WHERE HIS HANDS HOLD IT: at its two ends, the fingers up over them to its front edge. */
const HOLD = { f: -1, l: 24.5, u: -3, way: norm([0.72, 0, 0.7]) as V3 };
const gripAt = (P: Pose, s: number): Fr => { const B = stoneAt(P), d = add(mul(B.x, HOLD.way[0]), B.z, HOLD.way[2]), x = mul(B.y, -s); return { o: add(add(inFr(B, [HOLD.f, s * HOLD.l, HOLD.u]), d, -3), [0, 0, 0]), z: d, x, y: cross(d, x) }; };
const wristAt = (P: Pose, s: number): V3 => { const g = gripAt(P, s), p = add(add(g.o, g.z, -9), g.x, -4); return [p[0], p[1], Math.max(9, p[2])]; };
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
  // (what runs from his back into the arm: no light comes through him between them)
  for (const [q, sd] of [[1, 141], [-1, 143]]) put(...rock('chest', round([[-13, 14 * q, 58], [8, 16 * q, 58], [-12, 27 * q, 54], [8, 31 * q, 54], [-14, 14 * q, 30], [7, 15 * q, 32], [-13, 27 * q, 28], [3, 31 * q, 30]]), { seed: sd, chip: 1.9, rough: 3.4 }));
  // (and what fills the corner between neck and shoulder when he throws his arms up)
  for (const [q, sd] of [[1, 145], [-1, 147]]) put(...rock('chest', round([[4, 9 * q, 70], [24, 9 * q, 64], [25, 23 * q, 60], [6, 24 * q, 67], [27, 10 * q, 52], [26, 23 * q, 50], [6, 22 * q, 52]]), { seed: sd, chip: 1.2 }));
  // HIS ARMS: the upper short, the forearm great
  const A = STAND;
  put(...rock('armL', round(shank(A.armL, UP, [[0.1, 8.5, 9], [0.55, 9, 10], [1.02, 8, 9]], 6, 17)), { seed: 17 }), ...rock('armR', round(shank(A.armR, UP, [[0.1, 8.5, 9], [0.55, 9, 9.5], [1.02, 8, 9]], 6, 19)), { seed: 19 }));
  put(...rock('foreL', round(shank(A.foreL, FORE, [[-0.12, 8.5, 9.5], [0.25, 11.5, 12.5], [0.7, 12.5, 13], [1, 10.5, 11.5]], 7, 23)), { seed: 23, chip: 1.2 }));
  // THE RIGHT ONE THE MASONS HAD SPLIT AND LEFT: wild rock to below the elbow and up one side; from there a dressed block, two leaves of it already off, broken
  // where they broke, its corners gone. (FR: z down the arm, x forward, y outward)
  put(...rock('foreR', round(shank(A.foreR, FORE, [[-0.14, 8.5, 9], [0.1, 10.8, 11.4], [0.26, 10.2, 10.6]], 7, 29)), { seed: 29, chip: 1.2 }));
  const FR = A.foreR, inF = (q: readonly number[][]): V3[] => q.map((e) => inFr(FR, e as unknown as V3));
  put(...rock('foreR', round(inF([[-12.4, -12, 4], [-2, -12.4, 4], [-12.6, 2, 4], [-6, 3, 4], [-12, -11.6, 17], [-7, -12, 19], [-12, -3, 15], [-9, -4, 12]])), { seed: 30, chip: 1.4, jut: 0.5 }));
  const broke = (P: V3[], cuts: readonly (readonly [number, number, number, number])[], open: readonly V3[], sd: number, k: number): void => {
    let f = solid(round(P));
    for (const [x, y, z, deep] of cuts) { const n = norm(add(add(mul(FR.x, x), FR.y, y), FR.z, z)), top = Math.max(...f.flatMap((q) => q.v).map((p) => dot(n, p))); f = clip(f, { n, d: top - deep, tag: BROKE }); }
    // (and the sides where a leaf of it was split off are open stone too)
    f = f.map((q) => (open.some((o) => dot(q.n, norm(add(add(mul(FR.x, o[0]), FR.y, o[1]), FR.z, o[2]))) > 0.8) ? { ...q, tag: BROKE } : q));
    put({ faces: f, m: X.dressed, bone: 'foreR', rock: 900, lay: 0, k, seed: sd });
  };
  broke(inF([[-9.6, -9.6, 5], [9.6, -9.8, 5.6], [9.4, 8.4, 5], [-9.8, 8.2, 5.4], [-9.8, -10, 28.6], [10, -9.8, 29.2], [9.8, 8.8, 29], [-10, 8.6, 28.4]]), [[1, -0.9, 0.9, 5.4], [-1, 0.7, 0.8, 3.4], [-1, -1, 0.2, 2.6], [0.9, 0.4, 1.2, 1.6], [0.3, -1, -0.3, 1]], [[0, 1, 0]], 900, -0.05);
  broke(inF([[-6.4, 7, 4.6], [10.8, 7, 4], [-7.8, 7, 19.5], [10.8, 7, 24.4], [-5.8, 11.8, 5], [11, 12.2, 4.4], [-4.6, 11.4, 17], [11, 11.8, 21.6]]), [[1, 0.8, 1, 3.6], [-0.4, 0.9, 1, 1.4], [-1, 0.6, -0.4, 2]], [[-0.4, 0.1, 1], [-1, 0, 0.1]], 901, 0.04);
  broke(inF([[8.6, -8.6, 12.6], [8.6, 6.4, 15.4], [8.6, -7.6, 28.4], [8.6, 7.6, 28.8], [12, -7.4, 14.2], [12.2, 5.4, 17], [12, -6.4, 27.4], [12, 6.6, 27.6]]), [[0.9, 1, 0.9, 2.6], [0.8, -1, -0.6, 2.8]], [[0.1, 0.1, -1]], 902, 0.02);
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
  // HIS HEAD. Two layers of brow, the lower one standing out, broken off over his right eye; hollows under it; a ridge of a nose in three broken pieces;
  // cheeks of two slabs each; the mouth is a bedding crack with grit in it; the jaw stands out before the throat
  put(lump('chest', block({ ...WORLD, o: [24, 1, 53] }, [0, 0, 0], [9, 9.5, 9], 0.9), X.rock, 61, 6, 2, -0.1));
  const brow = round([[24, 13, 66.4], [24, -12, 65.4], [37, 15, 65], [38, -14, 63.4], [44, 11, 63.6], [44, -11, 62], [23, 14, 59], [23, -13, 58.4], [40, 15.6, 59.6], [41, -14.6, 58.8], [46, 10, 59.6], [46, -10, 58.8]]);
  put(...rock('head', brow, { seed: 63, split: 60, jut: 0.3, chip: 1, rough: 0.8 }).map((q) => ({ ...q, k: 0.05 })));
  put(lump('head', [[31, 16.2, 60.4], [42, 16, 60.2], [48.6, 9, 60.2], [49.4, 1.4, 59], [31, 15.6, 57.4], [43, 15.6, 57], [49.2, 9.4, 57], [50, 0.4, 55.4], [38, 0, 56], [38, 1, 60]], X.bed, 70, 6, 1.6, 0.04), lump('head', [[31, -14.6, 59.8], [40, -14.6, 59.4], [47, -6, 59.4], [49.4, 1.6, 59], [31, -14.6, 57], [41, -14.2, 56.4], [47.8, -6.4, 56], [50, 0.8, 55.4], [38, 1, 56], [38, 1, 60]], X.bed, 71, 7, 2.2, 0));
  put({ faces: solid(round([[24, 11, 60], [24, -10, 60], [37, 11.6, 60], [37, -10.8, 60], [24, 11, 37], [24, -10, 37], [37, 11, 37], [37, -10, 37]])), m: X.rock, bone: 'head', rock: 901, lay: -1, k: -0.3, seed: 64 });
  put(lump('head', [[30, 11, 42], [30, -10, 42], [46.4, 6, 42], [46.6, -5, 42], [30, 11, 36], [30, -10, 36], [47, 6, 36], [47, -5, 36]], X.void, 89, 0, 0));
  put(lump('head', [[23, 14.6, 60], [29, 14.8, 60], [23, 9, 60], [29, 9, 60], [23, 14, 41], [32, 14.6, 41], [23, 8, 41], [32, 9, 41]], X.rock, 66, 4, 1.4, 0), lump('head', [[23, -13.6, 59], [29, -13.8, 59], [23, -8, 59], [29, -8, 59], [23, -13, 41], [32, -13.6, 41], [23, -7, 41], [32, -8, 41]], X.rock, 67, 4, 1.4, 0.02));
  // (the cheeks)
  put(lump('head', [[29, 15.2, 46.6], [40, 14.8, 46.2], [45.6, 8.6, 45], [44, 4, 45.6], [30, 5, 46], [29, 15, 43.6], [41, 14.8, 43.2], [46.6, 8.4, 42.4], [45, 4, 42.6]], X.bed, 72, 6, 1.5, 0.05), lump('head', [[29, 14, 44], [40, 13.8, 43.8], [48, 7.6, 43.4], [48.4, 3, 43.4], [29, 14, 40.8], [42, 14.2, 40.4], [49.6, 7.8, 40], [49.6, 3, 40.2], [30, 4, 41]], X.rock, 73, 6, 1.7, 0.02));
  put(lump('head', [[29, -13.6, 46], [38, -13.4, 45.4], [44.4, -7.6, 44.4], [43, -3.6, 45], [30, -4, 45.4], [29, -13.6, 43], [39, -13.6, 42.4], [45.4, -7.4, 42], [44, -3.4, 42.2]], X.rock, 74, 6, 1.7, 0.07), lump('head', [[29, -13, 43.4], [40, -12.6, 43.4], [48, -6, 43], [48.6, -2, 43], [29, -13, 40.8], [41, -13, 40.2], [49, -6.4, 40], [49.8, -2, 40], [30, -3, 41]], X.rock, 75, 7, 2, 0));
  // (the nose)
  put(lump('head', [[38, 3.2, 59], [38, -1.6, 59], [46, 2.4, 58], [46, -0.6, 58], [38, 3.8, 51.6], [38, -2.2, 52], [47, 3, 52.4], [47, -1.6, 52.8]], X.rock, 76, 3, 1, 0.06), lump('head', [[38, 4.6, 53], [38, -1.2, 52.6], [47.6, 3.8, 52.8], [48.4, 0, 52.4], [38, 4.8, 46.6], [38, -1.8, 46.4], [49.6, 3.4, 47.6], [50.2, -0.8, 47]], X.bed, 77, 4, 1.2, 0.05), lump('head', [[38, 3.6, 47.6], [38, -3.2, 47.4], [49, 3, 47.4], [49.4, -2.4, 47], [38, 4, 42], [38, -3.6, 42], [51, 3, 43.6], [51.4, -1.4, 44.6], [50, 0, 41.8]], X.bed, 78, 5, 1.7, 0));
  // (the jaw; the grit in the crack over it; a splinter of the jaw's edge that stands up like a tusk)
  put(lump('jaw', [[26, 13, 37.7], [26, -11, 37.7], [44, 15, 37.9], [45, -11.4, 37.5], [54.4, 9.4, 38.1], [55, -4.6, 37.7], [27, 12.6, 33.7], [27, -10.4, 33.7], [45, 14, 33.3], [45.6, -10.6, 33.3], [54.4, 8.4, 33.9], [54.6, -4.6, 33.7]], X.rock, 79, 8, 2, -0.03), lump('jaw', [[26, 11, 34.7], [26, -9, 34.7], [43, 12.6, 34.7], [43, -9, 34.7], [51.6, 7, 34.7], [51.6, -3.6, 34.7], [28, 9, 29.1], [28, -7, 29.3], [42, 10, 28.5], [42, -7, 28.7], [48.6, 5.4, 29.7], [48.6, -2.8, 29.9]], X.bed, 80, 7, 1.8, -0.02));
  put(lump('jaw', [[48.6, 9.6, 37.3], [52, 10.4, 37.3], [49.6, 7.2, 37.3], [52.6, 7.8, 37.3], [50, 9.4, 42.7], [51.4, 8.4, 43.5]], X.bed, 81, 2, 0.8, 0.1), lump('jaw', [[49.6, -4.6, 37.1], [52, -4.2, 37.1], [50, -7, 37.1], [51.4, -5.4, 40.5], [50.4, -6, 40.3]], X.rock, 82, 1, 0.6, 0.12));
  for (const [x, y, z, r, i] of [[50.2, 2.6, 38.6, 1.6, 0]]) put(lump('jaw', [[x - r, y - r, z - r * 0.6], [x + r, y - r * 0.6, z - r * 0.6], [x, y + r, z - r * 0.6], [x - r * 0.4, y - r * 0.4, z + r], [x + r * 0.6, y + r * 0.5, z + r * 0.8]], X.bed, 83 + i, 0, 0, -0.04));
  // HIS EYES: an ember in each hollow, no two alike
  put({ ...lump('head', [[37, 5.6, 48.2], [37, 10.4, 48.8], [37, 9.8, 51.6], [37, 6.6, 51], [40.4, 6.4, 48.6], [40, 9.6, 49.4], [39.6, 8.4, 51.2]], X.eye, 87, 0, 0), lay: -5 }, { ...lump('head', [[37, -4.4, 48], [37, -8.8, 48.2], [37, -9.6, 50.2], [37, -5.4, 51.4], [40.4, -5, 48.4], [40, -8.6, 49], [39.6, -5.6, 50.8]], X.eye, 88, 0, 0), lay: -5 });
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
  // (the hem over his brow, a wisp on his jaw; bare roots that hang out of the torn edge)
  const hang = (bone: string, at: V3, l: number, sd: number, m: number): void => { const t: V3[][] = []; for (let i = 0; i < 3; i++) { const y = (i - 1) * 1.5 + hash(i, sd), q = l * (0.6 + 0.5 * hash(i, sd, 1)); t.push([add(at, [-1.5, y - 1.1, 0.6]), add(at, [-1.5, y + 1.1, 0.6]), add(at, [1.6 + hash(i, sd, 2), y + (hash(i, sd, 3) - 0.5) * 2, -q])]); } put(flat(bone, t, m, -0.12, sd)); };
  ([[46, 11.6, 62, 6], [47, 8.4, 62, 3.6], [44.6, -10, 61.4, 4]] as const).forEach(([x, y, z, l], i) => hang('head', [x, y, z], l, 151 + i, X.turf));
  hang('jaw', [46, 13.4, 35], 7, 157, X.turf); hang('jaw', [51.4, 6.4, 34], 4, 158, X.turf);
  ([[21, 9, 63, 9], [22, -8, 62, 7], [15, 36, 59, 8], [-20, 14, 62, 9], [-22, -1, 61, 7]] as const).forEach(([x, y, z, l], i) => { const d = norm([x, y * 0.6, 0]), p1 = add([x, y, z], d, 2.4), p2 = add(p1, [d[1] * 1.5, -d[0] * 1.5, -l * 0.55]), p3 = add(p2, [-d[1] * 2.4, d[0] * 2.4, -l * 0.5]); for (const [a, b, r] of [[[x, y, z] as V3, p1, 1], [p1, p2, 0.9], [p2, p3, 0.6]] as const) { const F = along(a, sub(b, a), [1, 0, 0]); put({ faces: solid(round(shank(F, Math.hypot(...sub(b, a)), [[-0.06, r, r], [1.06, r * 0.8, r * 0.8]], 4, 160 + i))), m: X.bark, bone: 'chest', rock: 921, lay: -2, k: 0, seed: 160 + i }); } });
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
  const dots: Dot[] = [];
  return { P, dots, wedge };
}
const MADE = hewn();
/** Everything of him, for whoever wants to measure or heap it. */
export const PIECES = MADE.P;
const BODY = MADE.P.filter((p) => !/^(hand|knuck|tip|thumb)/.test(p.bone));
/** THE RUNE THE CULT CUT INTO HIS BREAST to wake him: four strokes of a chisel, each a wedge, none of them touching another; it is no letter of any script.
 *  [from (f, l), to (f, l), how wide it starts]. */
const STROKES: readonly (readonly [number, number, number, number, number])[] = [[27, -4, 6, -6.4, 2.7], [18, 1.6, 3, 0, 2.4], [24.5, 1, 21, 10, 2.1], [12, 5.4, 7.4, 10.6, 2]];

/** THE BOULDER he tears out of the ground: a lump of the same hill, its layers through it, the earth still on its underside. As large as the rules have it. */
export const BOULDER = 20 / 0.86;
export const STONE: Piece[] = ((): Piece[] => {
  // (a block of the quarry, as long across as it is round: it rolls about its length; two corners gone, one end broken off askew)
  const P = [...round([[-16, -24, 32], [15, -24, 31.4], [-16.4, 23, 32], [16, 24, 31.6], [-16, -22, 62], [15.4, -24, 60], [-15, 24, 62.4], [16, 22, 62]])];
  const off = (n: V3, d: number): void => { P.push({ n: norm(n), d, tag: BROKE }); };
  off([0.8, 0.5, 0.75], 17 * 0.67 + 47 * 0.63 + 12); off([-0.7, -0.9, 0.5], 21.5 + 47 * 0.4); off([0.9, -0.7, -0.6], 24.5 - 47 * 0.465);
  return rock('stone', P, { seed: 121, split: 34, chip: 0.9, jut: 0.5, rough: 1.2 });
})();
/** What hangs on it: the turf it had on, now its underside, torn, with roots. */
const SODS: Piece[] = ((): Piece[] => {
  const blade: V3[][] = [], root: V3[][] = [];
  for (let i = 0; i < 46; i++) { const x = (hash(i, 1, 501) - 0.5) * 31, y = (hash(i, 2, 501) - 0.5) * 45, l = 4 + 8 * hash(i, 3, 501) ** 2, a = 6.283 * hash(i, 4, 501), s: V3 = [Math.cos(a) * 2, Math.sin(a) * 2, 0], t: V3 = [x + (hash(i, 5, 501) - 0.5) * 4, y + (hash(i, 6, 501) - 0.5) * 4, 30 - l]; (i % 7 === 3 ? root : blade).push([add([x, y, 32], s, -1), add([x, y, 32], s), t]); }
  return [lump('stone', [-1, 1].flatMap((z) => [[-15.6, -20], [-12, -23.6], [13, -23.4], [15.4, -18], [16, 20], [11, 23.6], [-13, 23], [-16, 17]].map(([x, y]): V3 => [x * (z < 0 ? 0.93 : 1.02), y * (z < 0 ? 0.95 : 1.01), z < 0 ? 28.4 : 33.6])), X.turf, 502, 8, 2, 0), flat('stone', blade, X.turf, -0.1, 503), flat('stone', root, X.bark, 0, 504)];
})();
export const BLOCK: Piece[] = [...STONE, ...SODS];

// --- HIS HANDS WHERE THEY MEAN IT (z on from the forearm, x the way the knuckles face, y across; for the left, `s` 1) ---
/** FOUR FINGERS OF STONE bent hard into the palm, each two slabs, the thumb laid over them. */
const FISTS: Piece[] = [1, -1].flatMap((s) => {
  const b = s > 0 ? 'fistL' : 'fistR', sd = s > 0 ? 540 : 560, box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, t = 0.9): V3[] => [-1, 1].flatMap((e) => ([[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as const).map(([x, y]): V3 => { const k = e > 0 ? t : 1; return [(x - (x0 + x1) / 2) * k + (x0 + x1) / 2, s * ((y - (y0 + y1) / 2) * k + (y0 + y1) / 2), e > 0 ? z1 : z0]; }));
  // (the back of the hand and the heel of it; the thumb outside, over the first two fingers)
  const out = [...rock(b, round([[-8, -9, -8], [7, -9, -8], [-8, 10, -8], [7, 10, -8], [-13, -13, 1], [6, -14, 1], [-13, 14, 1], [6, 15, 1], [-12.5, -12, 10], [-12, 13, 9.4], [-5, -13.6, 15.4], [-5, 14.6, 15], [6, -14, 13], [6, 15, 13]].map(([x, y, z]): V3 => [x, y * s, z])), { seed: sd, split: 60, jut: 0.4, chip: 1, rough: 1.2 })];
  ([[-12.4, 3.6, -1.4, -1.6], [-4.4, 4.3, 1.8, 1.2], [4.4, 4.2, 1, 0.8], [12.4, 3.3, -2.8, -2.6]] as const).forEach(([y, w, up, on], i) => {
    const k = (v: readonly (readonly [number, number, number])[]): V3[] => v.map(([x, q, z]): V3 => [x + on, s * (y + q * w), z + up]);
    // (the knuckle: a boss that stands up and out; the finger's middle down before the palm; its end tucked in under)
    out.push(lump(b, k([[-6, -0.8, 13], [-6, 0.8, 13], [-3, -0.8, 18.4], [-3, 0.8, 18.4], [5, -1, 20.6], [5, 1, 20.6], [11.6, -1, 18], [11.6, 1, 18], [13.4, -0.9, 12.6], [13.4, 0.9, 12.6], [-2, -1, 9], [-2, 1, 9], [12, -0.9, 10], [12, 0.9, 10]]), i % 2 ? X.bed : X.rock, sd + 2 + i, 3, 1, [0.02, 0.06, 0.04, -0.02][i]),
      lump(b, k([[5, -0.92, 11.4], [5, 0.92, 11.4], [14.6, -0.92, 10.6], [14.6, 0.92, 10.6], [15.2, -0.95, 5], [15.2, 0.95, 5], [12.6, -0.8, 0.6], [12.6, 0.8, 0.6], [5, -0.9, 0], [5, 0.9, 0]]), i % 2 ? X.rock : X.bed, sd + 7 + i, 3, 1, [0, -0.04, 0.02, -0.06][i]));
  });
  out.push(lump(b, ([[4, -16, -5], [12, -15, -4.6], [4, -16.6, 3], [12.6, -16, 3.6], [15.6, -4, -4.4], [16.8, -4, 3.4], [14.6, 3, -3.4], [15.4, 3, 2.4], [5, 3, -4], [5, 3, 2]] as V3[]).map(([x, y, z]): V3 => [x, y * s, z]), X.rock, sd + 12, 4, 1.3, 0.05));
  return out;
});
/** OPEN, at the stone's side: a palm, four fingers over the edge, the thumb behind (x into the stone, z along the fingers). */
const GRIPS: Piece[] = [1, -1].flatMap((s) => {
  // (the frame is turned, not mirrored: y runs down and forward for the left, up and back for the right)
  const b = s > 0 ? 'gripL' : 'gripR', sd = s > 0 ? 580 : 600, m = -s, out: Piece[] = [lump(b, ([[-9, -10, -12], [-1, -9, -12], [-9, 10, -12], [-1, 9, -12], [-10.5, -12, 4], [0.4, -12, 4], [-10.5, 12, 4], [0.4, 12, 4], [-8, -11, 8], [0, -11, 8], [-8, 11, 8], [0, 11, 8]] as V3[]), X.rock, sd, 7, 1.8)];
  ([[-9.6, 12, 2.7], [-3.4, 15, 3], [3.2, 15.5, 3], [9.4, 13, 2.7]] as const).forEach(([y, l, w], i) => {
    const F = turned(WORLD, [-4, y, 5], 0, 0, 0), a: V3[] = [[-4.4, -w, 0], [2.4, -w, 0], [-4.4, w, 0], [2.4, w, 0], [-3.8, -w, l], [3, -w, l], [-3.8, w, l], [3, w, l]].map((p) => inFr(F, p as unknown as V3)), T = turned(F, [-0.6, 0, l - 1], 58, 0, 0), t: V3[] = [[-3, -w * 0.96, -1], [3.2, -w * 0.96, -1], [-3, w * 0.96, -1], [3.2, w * 0.96, -1], [-2, -w * 0.7, 9], [2.6, -w * 0.7, 9], [-2, w * 0.7, 9], [2.6, w * 0.7, 9]].map((p) => inFr(T, p as unknown as V3));
    out.push(lump(b, a, i % 2 ? X.bed : X.rock, sd + 1 + i, 3, 1, [0.03, 0.06, 0, 0.04][i]), lump(b, t, i % 2 ? X.rock : X.bed, sd + 6 + i, 3, 0.9, 0.02));
  });
  out.push(lump(b, block(along([-4, m * 9, -7], [0.25, m * 0.9, -0.25], [1, 0, 0]), [0, 0, 6], [3.8, 4, 8], 0.8), X.rock, sd + 11, 4, 1.4, 0.03));
  return out;
});
/** Where a fist is: on the forearm's end, straightened half way to how he himself is turned. */
const fistAt = (R: Rig, P: Pose, s: number): Fr => { const n = s > 0 ? 'L' : 'R', w = R['wrist' + n], z0 = w.z, z = norm(add(z0, R.hip.y, -0.45 * dot(z0, R.hip.y))), y = norm(sub(R.hip.y, mul(z, dot(R.hip.y, z)))), x = cross(y, z), k = 0.86 + 0.32 * (P.fi ?? 0); return { o: add(w.o, z, 1), x: mul(x, k), y: mul(y, k), z: mul(z, k) }; };

// --- WHAT IS DRAWN ON HIM ---
const LICHEN: [V3, number][] = [[[12, 41, 55], 8.5], [[-23, 2, 47], 8.5], [[21, -30, 57], 5]];
const E0 = norm(cross(BED, [1, 0, 0]));
/** RELIEF: how a surface `up` leans at `p` (its slope, turned round, `s` strong). */
const leans = (up: (p: V3) => number, p: V3, s: number, e = 0.7): V3 => { const u = up(p); return [-(up([p[0] + e, p[1], p[2]]) - u) * (s / e), -(up([p[0], p[1] + e, p[2]]) - u) * (s / e), -(up([p[0], p[1], p[2] + e]) - u) * (s / e)]; };
const fract = (x: number): number => x - Math.floor(x);
/** weathered: pitted, its thin beds eaten back one under the other */
const worn = (p: V3): number => 2.7 * noise(p, 7, 41) + 0.95 * noise(p, 4, 42) + 0.95 * Math.max(0, Math.min(1, 6 * (noise(p, 8, 65) - 0.42))) * Math.min(1, 1.7 * fract((lie(p) + 4 * noise(p, 10, 2)) / 4.6));
/** dressed long ago: only pits, and no bed to be seen */
const pitted = (p: V3): number => 2.4 * noise(p, 8, 66) + 1 * noise(p, 4.2, 67);
/** broken: hollows and ribs, sharp */
const split = (p: V3): number => 4.6 * Math.abs(noise(p, 7, 43) - 0.5) + 2 * Math.abs(noise(p, 4, 44) - 0.5);
/** turf: strands that run down */
const strands = (p: V3): number => 1.3 * noise([p[0], p[1], p[2] * 0.3], 2.6, 45) + 2.2 * noise(p, 6, 46);
/** A row of half-round drill grooves: `a` along the edge, `u` in from it; each `deep` long, one every `gap`. Which way its wall leans (-1 to 1), or null. */
const drilled = (a: number, u: number, gap: number, deep: number, half: number, seed: number): number | null => { const i = Math.floor(a / gap), t = (a - (i + 0.5) * gap) / half, l = deep * (0.7 + 0.5 * hash(i, seed)); return Math.abs(t) < 1 && u < l - 1.5 * t * t ? t : null; };
const shaded = (o: Shape): Drawn => (pc, f, fi, p) => {
  const h = lie(p), eyes = o.eyes ?? 0, burn = o.glow ?? 0;
  if (pc.bone === 'loose') return pc.m === X.dust ? { m: X.dust, k: 0.24 * (noise(p, 5, pc.seed) - 0.5) + pc.k } : pc.m === X.void ? { m: X.void, k: 0.2 } : pc.m === X.cast ? { m: X.cast, k: 0 } : { m: f.tag === BROKE ? X.fresh : pc.m, k: pc.lay === -2 ? pc.k : 0.1 * (hash(fi, pc.seed) - 0.5), b: f.tag === BROKE || pc.lay === -2 ? leans(split, p, 0.8) : leans(pitted, p, pc.m === X.pave ? 1.3 : 0.5) };
  if (pc.m === X.eye) {
    // (white-hot in the middle, torn at its rim)
    const c: V3 = pc.seed === 87 ? [40, 8, 49.8] : [40, -6.8, 49.4], l = Math.hypot((p[1] - c[1]) * 0.8, p[2] - c[2]) + (noise(p, 1.5, 47) - 0.5) * 1.3;
    return eyes < 0.1 ? { m: X.void, k: 0.4 } : { m: X.eye, k: clamp(0.9 - 0.25 * l, 0.24, 0.92) * Math.min(1.1, 0.72 + 0.3 * eyes) };
  }
  if (pc.m === X.turf) {
    if (pc.lay === -2) return { m: X.turf, k: 0.1 + 0.16 * (hash(fi, 3) - 0.4) };
    if (f.tag === SAWN) return { m: X.earth, k: 0.04 + 0.16 * (noise(p, 1.8, 48) - 0.5), b: leans(split, p, 0.6) };
    const on = pc.skin ? pc.skin(p) : 9, st = noise([p[0], p[1], p[2] * 0.3], 1.7, 49), clump = noise(p, 7.5, 4);
    if (on < 0.8) return { m: X.earth, k: -0.12 };
    // (a clump and its shade; blades with light on them, blades gone dry; toward the hem they hang longer and darker)
    return { m: st > 0.9 && clump > 0.55 ? X.lichen : X.turf, k: (st > 0.9 && clump > 0.55 ? -0.02 : 0) + 0.34 * (clump - 0.5) + (st > 0.66 ? 0.16 : st < 0.3 ? -0.2 : 0) + (on < 4.5 ? -0.07 : 0), b: leans(strands, p, 0.75) };
  }
  if (pc.m === X.needle) return { m: X.needle, k: 0.24 * (hash(fi, 7) - 0.5) + 0.26 * (noise(p, 1.5, 50) - 0.5) };
  if (pc.m === X.bark) return { m: pc.m, k: 0.3 * (noise([p[0], p[1], p[2] * 0.4], 1.5, 3) - 0.5) };
  if (pc.m === X.iron) return { m: noise(p, 1.8, 51) > 0.62 ? X.rust : X.iron, k: 0.2 * (noise(p, 1.6, 3) - 0.5) };
  if (pc.m === X.void || pc.m === X.earth) return { m: pc.m, k: 0 };
  const facet = 0.1 * (hash(fi, pc.seed, 3) - 0.5) + (pc.bone === 'head' || pc.bone === 'jaw' ? 0.12 * (o.face ?? 0) : 0);
  // THE RUNE: dark and dull while he stands, one lip of each cut in the light; when it wakes the cuts alone burn, and nothing round them
  if ((pc.bone === 'chest' || pc.bone === 'belly') && p[0] > 0 && p[2] < 51 && f.n[0] - f.n[2] > 0.3) for (const [x0, y0, x1, y1, w] of STROKES) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy, t = ((p[0] - x0) * dx + (p[1] - y0) * dy) / L2;
    if (t < 0 || t > 1) continue;
    const l = ((p[0] - x0) * dy - (p[1] - y0) * dx) / Math.sqrt(L2), half = w * (1.06 - 0.9 * t);
    if (Math.abs(l) < half) return burn > 0.5 ? { m: X.ember, k: clamp(0.36 + 0.5 * Math.min(1.2, burn) - 0.42 * (Math.abs(l) / half) - 0.2 * t, 0.1, 0.99) } : { m: X.void, k: 0.5 + 0.3 * (l / half) };
    if (Math.abs(l) < half + 0.9) return { m: pc.m, k: l > 0 ? 0.12 : -0.14 };
  }
  // OPEN STONE at the masons' cut: split along a row of drill holes, the holes' halves still in it
  const floor = f.tag === TOP && pc.bone === 'chest' && inCut(p) && Math.abs(h - CUT.h) < 0.3;
  if ((f.tag === SAWN && pc.bone === 'chest') || floor) {
    const along1 = Math.abs(f.n[1]) > 0.7 ? p[0] : p[1], t = floor ? null : drilled(along1 + 40, 80 - h, 5.6, 9 + 3 * hash(pc.lay, 5), 1.5, 53);
    if (t !== null) return { m: X.fresh, k: -0.1, b: Math.abs(f.n[1]) > 0.7 ? [-t * 0.9, 0, 0] : [0, -t * 0.9, 0] };
    return { m: noise(p, 6, 54) > 0.68 ? X.dressed : X.fresh, k: -0.03, b: leans(split, p, 0.75) };
  }
  const F = STAND.foreR, q = pc.bone === 'foreR' ? sub(p, F.o) : null, qa = q ? dot(q, F.z) : 0, qx = q ? dot(q, F.x) : 0, qy = q ? dot(q, F.y) : 0;
  // (one crack from the block's lower end up into the wild rock over it)
  if (q && qa > -5 && qa < 25 && Math.abs(qx * 0.62 - qy * 0.5 + 1.5 + 4.6 * (noise([qa, 0, 0], 5, 55) - 0.5) + 1.8 * (noise([qa, 0, 0], 2, 56) - 0.5)) < 0.85 - 0.02 * qa) return { m: pc.m, k: -0.42 };
  if (pc.m === X.dressed && q) {
    const outer = dot(f.n, F.y) > 0.7, front = dot(f.n, F.x) > 0.7;
    // THE DRILL'S HALF-ROUND GROOVES down one edge, the front outer one
    if (outer || front) { const t = drilled(qa + 0.8, outer ? 11.4 - qx : 12 - qy, 5.4, outer ? 7.4 : 4, 1.9, 57); if (t !== null && qx > 1 && qy > 2) return { m: X.fresh, k: t < -0.35 ? -0.4 : t < 0.35 ? -0.2 : 0.06 }; }
    // (rust from a pin that stood there)
    const l = Math.hypot(Math.max(0, Math.abs(qa - 18) - 5), (outer ? qx + 2.5 : qy + 3) * 1.5) + (noise([p[0], p[1], p[2] * 0.4], 2.6, 59) - 0.5) * 3;
    if (l < 2 && (outer || front)) return { m: X.rust, k: -0.1 - 0.05 * l, b: leans(worn, p, 0.5) };
    if (f.tag === BROKE) return { m: noise(p, 5, 60) > 0.7 ? X.dressed : X.fresh, k: facet - 0.1, b: leans(split, p, 0.8) };
    return { m: noise(p, 7, 61) > 0.66 ? X.bed : X.dressed, k: facet - (noise(p, 3.4, 62) > 0.72 ? 0.12 : 0), b: leans(pitted, p, 0.5) };
  }
  let m = pc.m, k = facet;
  // (the jaw's upper side is the floor of his mouth: wet and dark, whatever light falls on it)
  if (pc.bone === 'jaw' && f.n[2] > 0.55 && pc.seed < 81) return { m: X.rock, k: -0.4 + 0.1 * noise(p, 3, 64) };
  // THE BOULDER: broken faces, fresh below; along its front upper edge the masons' drill has been, the holes' halves still in it
  if (pc.bone === 'stone') {
    const t = f.n[0] > 0.7 ? drilled(p[1] + 60, 62 - p[2], 6, 10, 1.7, 91) : f.n[2] > 0.7 ? drilled(p[1] + 60, 16 - p[0], 6, 5, 1.7, 91) : null;
    if (t !== null) return { m: X.fresh, k: t < -0.35 ? -0.4 : t < 0.35 ? -0.22 : 0.08 };
    if (f.tag === BROKE || p[2] < 42 + 9 * noise(p, 8, 21)) return { m: X.fresh, k: facet, b: leans(split, p, 0.85) };
  }
  const side = Math.abs(dot(f.n, BED)) < 0.8;
  // THE LAYERS' OWN GRAIN: thin beds, broken off and taken up again; cracks that go down through one layer and stop; what drips from the turf
  if (side) {
    const n = fract((h + 4 * noise(p, 10, 2)) / 4.6);
    if (n < 0.2 && noise(p, 6, 6) > 0.4) k -= 0.13;
    const t = dot(p, norm(cross(BED, f.n), E0)) + 1.2 * (noise([h, 0, 0], 2.6, pc.seed) - 0.5) * 2, gap = 12.5, c = Math.floor(t / gap), at = (c + 0.25 + 0.5 * hash(c, pc.lay + 60, pc.rock)) * gap;
    if (pc.lay >= 0 && hash(c, pc.lay, pc.rock + 5) > 0.35 && Math.abs(t - at) < 0.62) k -= 0.32;
  } else if (noise(p, 5, 8) > 0.68) k -= 0.08;
  // LICHEN, two great patches and a small one: torn, its rim paler, eaten out in the middle
  if (pc.bone !== 'head' && pc.bone !== 'jaw' && pc.bone !== 'stone') for (const [c, r] of LICHEN) { const l = Math.hypot(...sub(p, c)) + (noise(p, 3.6, 12) - 0.5) * r * 1.3; if (l < r * 0.78 && !(l < r * 0.4 && noise(p, 2.2, 63) > 0.56)) { m = X.lichen; k = facet * 0.5 + (l > r * 0.56 ? 0.07 : -0.06); break; } }
  // THE DRILL HOLES under the cut's edge and the rust that runs out of them
  if (pc.bone === 'chest' && p[1] < -8 && h < CUT.h + 0.2) MADE.wedge.forEach((g, i) => {
    const dx = Math.abs(p[0] - g[0]), dz = g[2] + 1.6 - p[2];
    if (dx < 1.35 && dz > -3 && dz < 7) { m = X.void; k = 0.1; } else if (i % 2 === 0 && dz > 4 && dz < 22 + 6 * hash(i, 2) && dx < 2.6 - dz * 0.07 + (noise(p, 2.5, 15) - 0.5) * 1.6) { m = X.rust; k = facet - 0.02; }
  });
  return { m, k, b: leans(worn, p, pc.bone === 'head' || pc.bone === 'jaw' ? 0.34 : 0.66) };
};
// (the one that is painted while MADE is being made has no holes yet: nothing is painted then)

// --- HE HIMSELF ---
/** As large on the floor as the golem the players have (his hump where that one's head is; the pine over it). */
export const SIZE = 0.86;
/** How each of his bones has gone from where it stood. */
export function moved(P: Pose): (bone: string) => Go {
  const R = rig(P), got = new Map<string, Go>();
  const at = (b: string): Go => {
    if (b.startsWith('fist')) return fistAt(R, P, b[4] === 'L' ? 1 : -1);
    if (b.startsWith('grip')) return gripAt(P, b[4] === 'L' ? 1 : -1);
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
  const sod: Go = { ...STILL, o: [P.sx, P.sl, P.sz] };
  return (b) => { if (b === 'sod') return chain(goes(STAND.chest, R.chest), sod); let g = got.get(b); if (!g) got.set(b, (g = b === '' ? STILL : at(b))); return g; };
}
/** First `b`, then `a`. */
export { goes, lump, flat, round, solid, STILL, took } from './golem_right_stone';
export const chain = (a: Go, b: Go): Go => { const v = (q: V3): V3 => add(add(mul(a.x, q[0]), a.y, q[1]), a.z, q[2]); return { x: v(b.x), y: v(b.y), z: v(b.z), o: took(a, b.o) }; };
export function golem(P: Pose, loose: Loose[] = []): Shape {
  const at = moved(P), dots: Dot[] = [], shines: Shine[] = [];
  // (only what burns has a light: the eyes, and the rune when it wakes)
  if (P.eyes > 0.15) for (const y of [8, -6.8]) shines.push({ p: took(at('head'), [42, y, 49.6]), r: 2.6 + 1.8 * (P.face ?? 0), color: '#ff4f8a', a: 0.3 * Math.min(1.4, P.eyes) });
  if (P.glow > 0.5) shines.push({ p: took(at('chest'), [23, -1, 38]), r: 7 * P.glow, color: '#ff4f8a', a: 0.24 * (P.glow - 0.4) });
  // (the boulder, where the pose has it: `bo`; turned `br` as it is swung)
  const B = P.bo > 0.5 ? goes({ ...WORLD, o: [0, 0, 47] }, stoneAt(P)) : null;
  const made = (P.gr ?? 0) > 0.5 ? [...BODY, ...GRIPS] : (P.fi ?? 0) > 0.25 ? [...BODY, ...FISTS] : MADE.P, own = B ? [...made, ...BLOCK] : made, n = own.length;
  return { pieces: loose.length ? [...own, ...loose.map((e) => e.piece)] : own, go: (p, i) => (i >= n ? loose[i - n].go : B && p.bone === 'stone' ? B : at(p.m === X.turf && p.bone === 'chest' ? 'sod' : p.bone)), at, dots, shines, size: SIZE, eyes: P.eyes, glow: P.glow, face: P.face ?? 0 };
}
export const show = (o: Shape, v: number): Shown => paintStone(o, v, shaded(o));
export { LOOKS, UNLIT } from './golem_right_stone';
export { PALETTE, X, BEDS, lerp, CUT };
