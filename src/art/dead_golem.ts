// THE PRISON'S DEAD, THE OSSUARY GOLEM (behind DEAD_ANEW, off): a piece of the chapel's own wall that has got up. The people who laid that wall
// loved order: thighbones stacked like firewood, rows of skulls, stone between. He is ORDER, heavy and square; floor 4's boss is a wild heap.
// He is laid of BRICKS, each a place of its own (a bone, a skull, a stone): loose, so that his rows slide as he moves and are pulled back, and
// so that he can come down row by row. In his chest an arched niche, where a saint's lamp would be: the fire, and it lights him from within.
// The game's moments stand (monster.gd): his swing lands 0.6 s in. Lengths: picture dots; dead_solid.ts paints him. TWO LOOKS: the heavy arm on
// his right, or on his left (each posed and painted, never flipped).
import { D, M, Solid, WORLD, add, along, at, clamp, cross, eyeOf, hash, mix3, mul, norm, sub, turned, way } from './dead_solid';
import type { Fr, V3 } from './dead_solid';
import { bend, reach } from './dead_bones';
import { G, in2, keyed, lin, out3, smooth } from './dead_moves';
import type { Ease } from './dead_moves';

export interface GPose {
  hip: V3; hips: V3; chest: V3; head: V3;
  /** His heavy fist, his other hand; his feet (heavy side, other), how far each heel is up. */
  fist: V3; hand: V3; footH: V3; footO: V3; toeH: number; toeO: number;
  elbowH: V3; elbowO: V3;
  /** How far his rows are out of line (dots), and which way they are flung. */
  slack: number; fling: V3;
  /** The fire in him; the coals in his three skulls; a skull burning in his other hand; his fingers closed. */
  fire: number; coals: number; skull: number;
}
export const LEG = { out: 9.6, thigh: 11, shin: 11.5, sole: 4.4 } as const;
const ARM = { heavyUp: 15, heavyFore: 16, up: 15, fore: 15 } as const;
export const GSTAND: GPose = {
  hip: [0, 0, 0], hips: [3, 0, -4], chest: [7, 0, -4], head: [0, 0, 4], fist: [8, -36, 17], hand: [12, 35, 24], footH: [-4, -12.6, LEG.sole], footO: [5, 12.4, LEG.sole], toeH: 0, toeO: 0,
  elbowH: [-0.5, -1, 0], elbowO: [-0.5, 1, 0], slack: 0, fling: [0, 1, 0], fire: 1, coals: 1, skull: 0,
};
const HIP = 25.6;
type Draw = (o: Solid, F: Fr, next: (k?: number) => void) => void;
/** One stone, bone or skull of him: its place, how high its middle lies when it lies, how sooner or later it goes, what it is. */
export interface Brick { F: Fr; low: number; row: number; kind: 'bone' | 'skull' | 'stone' | 'iron' | 'wax'; draw: Draw; long: number }
export interface GPlaces { pelvis: Fr; chest: Fr; head: Fr; fist: Fr; hand: Fr; footH: Fr; footO: Fr; upH: Fr; foreH: Fr; upO: Fr; foreO: Fr; thH: Fr; shH: Fr; thO: Fr; shO: Fr }

export function gsolve(P0: GPose, heavy: 1 | -1): GPlaces {
  // (the other arm heavy: the whole pose said the other way round)
  const m = (v: V3): V3 => (heavy < 0 ? v : [v[0], -v[1], v[2]]), t = (v: V3): V3 => (heavy < 0 ? v : [v[0], -v[1], -v[2]]);
  const P = { ...P0, hip: m(P0.hip), hips: t(P0.hips), chest: t(P0.chest), head: t(P0.head), fist: m(P0.fist), hand: m(P0.hand), footH: m(P0.footH), footO: m(P0.footO), elbowH: m(P0.elbowH), elbowO: m(P0.elbowO) };
  const pelvis = turned(WORLD, add([0, 0, HIP], P.hip), P.hips[0], P.hips[1], P.hips[2]);
  const chest = turned(pelvis, [0, 0, 5], P.chest[0], P.chest[1], P.chest[2]);
  const head = turned(chest, [8.6, 0, 30.2], P.head[0], P.head[1], P.head[2]);
  const arm = (y: number, want: V3, el: V3, up: number, fore: number): [Fr, Fr, Fr] => {
    const top = at(chest, [0, y * 21, 28]), f = reach(top, want, up + fore - 0.1), e = bend(top, f, up, fore, el);
    const F = along(e, sub(f, e), way(chest, [1, 0, 0]));
    return [along(top, sub(e, top), way(chest, [1, 0, 0])), F, { ...F, o: f }];
  };
  const leg = (y: number, foot0: V3, toe: number): [Fr, Fr, Fr] => {
    const h = at(pelvis, [0, y * LEG.out, -3]), foot = reach(h, foot0, LEG.thigh + LEG.shin - 0.05), k = bend(h, foot, LEG.thigh, LEG.shin, [1, y * 0.25, 0]);
    return [along(h, sub(k, h), [1, 0, 0]), along(k, sub(foot, k), [1, 0, 0]), { ...turned(WORLD, [0, 0, 0], toe, 0, y * 12), o: foot }];
  };
  const [upH, foreH, fist] = arm(heavy, P.fist, P.elbowH, ARM.heavyUp, ARM.heavyFore), [upO, foreO, hand] = arm(-heavy, P.hand, P.elbowO, ARM.up, ARM.fore);
  const [thH, shH, footH] = leg(heavy, P.footH, P.toeH), [thO, shO, footO] = leg(-heavy, P.footO, P.toeO);
  return { pelvis, chest, head, fist, hand, footH, footO, upH, foreH, upO, foreO, thH, shH, thO, shO };
}

/** A long bone, its middle at (0, 0, 0), along its z: a shaft waisted in the middle, two round knuckles at each end. */
const bone = (L: number, r: number, k = 0, thick = 0.8): Draw => (o, F, next) => {
  next(k - 0.05);
  const h = L / 2;
  o.rod([at(F, [0, 0, -h + r * 0.7]), at(F, [0, 0, -h + r * 2]), at(F, [0, 0, 0]), at(F, [0, 0, h - r * 2]), at(F, [0, 0, h - r * 0.7])], [r * 1.1, r * (thick + 0.12), r * thick, r * (thick + 0.12), r * 1.1], M.Bone, 6);
  for (const e of [-1, 1]) for (const s of [-1, 1]) o.ball(F, [0, s * r * 0.52, e * (h - r * 0.6)], [r * 1.06, r * 0.84, r * 0.95], M.Bone, 6, 4);
};
/** A skull no bigger than a fist, looking along its x: brow, cheeks, two pits, a nose, teeth; coals in it or none. */
const skull = (z: number, coal = 0, k = 0, burning = 0): Draw => (o, F, next) => {
  const S: Fr = { o: F.o, x: mul(F.x, z), y: mul(F.y, z), z: mul(F.z, z) }, B = burning ? M.Ember : M.Bone;
  next(k + 0.04);
  if (burning) o.least = 0.5;
  o.ball(S, [-1, 0, 1.6], [5.6, 5, 4.8], B, 9, 7);
  o.ball(S, [2.2, 0, -0.6], [3.4, 4.3, 3.4], B, 8, 6);
  next(k + 0.12);
  o.rod([at(S, [3, -4.6, 1.2]), at(S, [5.2, -2.2, 2]), at(S, [5.4, 0, 1.2]), at(S, [5.2, 2.2, 2]), at(S, [3, 4.6, 1.2])], [0.5 * z, 0.8 * z, 0.8 * z, 0.8 * z, 0.5 * z], B, 5);
  o.box(S, [3.6, 0, -4], [1.9, 2.5, 1.5], B, 1.1);
  o.least = 0;
  next(-0.6);
  for (const y of [-1, 1]) o.ball(S, [4.5, y * 2.3, -0.4], [1.6, 1.8, 1.9], M.Void, 7, 5);
  o.ball(S, [5.5, 0, -2.2], [0.6, 0.8, 0.9], M.Void, 5, 4);
  if (coal > 0.05) for (const y of [-1, 1]) o.mark(at(S, [6, y * 2.3, -0.4]), M.Pink, coal > 1.4 ? 5 : coal > 0.4 ? 3 : 1, 2, z > 0.95 || coal > 1.4 ? 2 : 1, 1.8, M.Void);
  for (let i = 0; i < 3; i++) o.mark(at(S, [5.4, (i - 1) * 1.6, -4.6]), M.Bone, 0, 1, 1, 0.8, M.Bone);
};
const stone = (r: V3, seed: number, t = 0.94): Draw => (o, F, next) => { next((hash(seed, 1, 5) - 0.5) * 0.14); o.box(F, [0, 0, 0], r, M.Stone, t); };
/** A bundle of bones bound with iron: `n` of them round `R`, along its z from 0 to `L`. */
const bundle = (n: number, R: number, r: number, L: number, seed: number, bands: readonly number[]): Draw => (o, F, next) => {
  next(-0.7);
  o.rod([at(F, [0, 0, 1]), at(F, [0, 0, L - 1])], [R * 0.9, R * 0.9], M.Void, 6);
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + seed, s = (hash(i, seed, 3) - 0.5) * 2.4, c: V3 = [Math.cos(a) * R, Math.sin(a) * R, L / 2 + s]; bone(L * (0.94 + 0.1 * hash(i, seed, 4)), r, (hash(i, seed, 6) - 0.5) * 0.1)(o, along(at(F, c), F.z, way(F, [-Math.sin(a), Math.cos(a), 0])), next); }
  for (const z of bands) { next(0.05); o.rod(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 6.283; return at(F, [Math.cos(a) * (R + r * 0.95), Math.sin(a) * (R + r * 0.95), z + Math.sin(a) * 0.5]); }), Array(11).fill(1), M.Rust, 4); }
};
const candle = (h: number, lit: number, seed: number): Draw => (o, F, next) => {
  next(0.06);
  o.rod([at(F, [0, 0, 0]), at(F, [0, 0, h])], [1.35, 1.15], M.Wax, 6);
  o.ball(F, [0.5, 0.4, 0.2], [1.9, 1.8, 0.9], M.Wax, 6, 4);
  o.rod([at(F, [1, 0.3, h * 0.8]), at(F, [1.3, 0.3, h * 0.3])], [0.5, 0.7], M.Wax, 4);
  if (lit > 0.05) { const b = (z: number): V3 => add(at(F, [0, 0, h]), [0, 0, 1], z); o.mark(b(1.2), M.Gold, 6, 1, 1, 60); o.mark(b(2.3), M.Gold, 4, 1, 1, 60); if ((seed & 1) === 1) o.mark(b(3.4), M.Gold, 2, 1, 1, 60); }
};

const ROWH = 4.7, ROWS = 6, DEEP = [-7.2, -2.4, 2.4, 7.2] as const, HALF = 15.4;
/** All his bricks where the pose puts them. */
export function bricks(P: GPose, F: GPlaces, heavy: 1 | -1, f: number, lit = 1): Brick[] {
  const L: Brick[] = [];
  const put = (F0: Fr, low: number, row: number, kind: Brick['kind'], draw: Draw, long = 0): void => { L.push({ F: F0, low, row, kind, draw, long }); };
  const C = F.chest, Pv = F.pelvis;
  // (how far row `i` is out of line, and how each of its bones is: alternately, more the higher)
  // (out of him, never into him)
  const slip = (i: number, j: number): V3 => { const d = slipped(i, j); return i > 6 ? d : [0.4 * (j < 2 ? Math.min(0, d[0]) : Math.max(0, d[0])), clamp(d[1], -4.4, 4.4), d[2]]; };
  const slipped = (i: number, j: number): V3 => mul(P.fling, P.slack * (0.35 + 0.65 * hash(i, j >> 1, 17)) * (0.5 + (0.5 * i) / ROWS) * (hash(i, 3, 19) < 0.24 ? -0.5 : 1));
  const lieY = (o: V3): Fr => ({ o, x: C.x, y: C.z, z: C.y });
  // THE WALL OF HIS CHEST: rows of long bones laid across him, their round ends out at his sides; before, the niche among them
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < 4; j++) {
    const z = 2.4 + i * ROWH, front = j >= 2, d = slip(i, j), s = (hash(i, j, 8) - 0.5) * 1.6;
    if (front && i < 5) {
      const in0 = j === 3 ? 7.2 : 7.8, l = HALF - in0;
      for (const y of [-1, 1]) put(lieY(at(C, add([DEEP[j], y * (in0 + l / 2 + 0.2) + s * 0.6, z], d))), 1.8, i, 'bone', bone(l + 0.4, 2.25, i % 2 ? -0.04 : 0.02), l);
    } else if (j === 0 && (i === 2 || i === 3)) {
      // (behind, across the middle of his back: a row of skulls, looking out)
      if (i === 2) for (let q = 0; q < 4; q++) put(turned(C, add([DEEP[0] - 0.6, (q - 1.5) * 7.6, z + 2.5], d), 0, 0, 180), 3, i, 'skull', skull(0.76, 0, -0.06 + 0.08 * (q % 2)));
    } else {
      // (laid as a wall is laid: a long one, then two short, so that their knuckles never stand one over another)
      const k = 0.16 * (hash(i, j, 12) - 0.5) - 0.02;
      if ((i + j) % 2) for (const [y0, l] of [[-HALF, 13], [-HALF + 13.2, HALF * 2 - 13.2]] as const) put(lieY(at(C, add([DEEP[j], y0 + l / 2, z], d))), 2, i, 'bone', bone(l, 2.5, k, 0.96), l);
      else put(lieY(at(C, add([DEEP[j], s, z], d))), 2, i, 'bone', bone(HALF * 2, 2.5, k, 0.94), HALF * 2);
    }
  }
  // THE NICHE: its jambs, its arch of seven stones, its sill
  const arch = (y: number, z: number, roll: number, r: V3, seed: number): void => put(turned(C, [8.8, y, z], 0, roll, 0), Math.min(...r) + 0.4, 2 + z / 9, 'stone', stone(r, seed), 0);
  for (const y of [-1, 1]) for (let i = 0; i < 2; i++) arch(y * 7.4, 5.6 + i * 5.2, 0, [2.4, 1.7, 2.45], 3 + i + y);
  for (let i = 0; i < 7; i++) { const a = (-78 + i * 26) * D; arch(Math.sin(a) * 7.8, 13.2 + Math.cos(a) * 7.8, -(-78 + i * 26), i === 3 ? [3.4, 2, 2.6] : [2.6, 1.75, 2.1], 20 + i); }
  put(turned(C, [9, 0, 1.4], 0, 0, 0), 1.6, 0, 'stone', stone([3.2, 9.6, 1.5], 31));
  // HIS SHOULDERS: two stacks of firewood, their ends outward; the stone each lies on
  for (const y of [-1, 1]) {
    put(turned(C, [0, y * 16.6, 28.4], 0, 0, 0), 1.6, 6, 'stone', stone([8.4, 8, 1.5], 40 + y));
    for (const [j, x, z] of [[0, -5, 32.4], [1, 0, 32.4], [2, 5, 32.4], [3, -2.5, 36.6], [4, 2.5, 36.6]] as const) { const d = slip(7 + (j > 2 ? 1 : 0), j + (y > 0 ? 5 : 0)); put(lieY(at(C, add([x, y * (18 + (hash(j, y, 9) - 0.5) * 1.6), z], mul(d, 0.8)))), 2, 8 + (j > 2 ? 1 : 0), 'bone', bone(15.6, 2.5, j > 2 ? 0.05 : 0), 15.6); }
  }
  put(turned(C, [-4.6, 0, 30.4], 0, 0, 0), 2, 7, 'stone', stone([4.6, 8.4, 2.2], 47));
  // HIS HEAD: three skulls side by side under one lintel
  for (const i of [-1, 0, 1]) put(turned(F.head, [i ? 1.2 : 3.4, i * 8, i ? 3.4 : 3], -10, i * 2, i * 16), 4, 9, 'skull', skull(i ? 0.9 : 1.06, P.coals, i ? 0 : 0.06));
  put(turned(F.head, [-1.4, 0, 9.8], -4, 0, 0), 2.2, 10, 'stone', stone([4.8, 12.4, 1.7], 50, 0.92));
  // THE BELT: a row of skulls round his hips between two stones
  put(turned(Pv, [0, 0, 5], 0, 0, 0), 1.5, 0, 'stone', stone([9.4, 14.4, 1.3], 60, 0.98));
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) put(turned(Pv, [s * 6.4, (i - 1.5) * 7, 0.2], 0, 0, s > 0 ? 0 : 180), 3, -1, 'skull', skull(0.68, 0, -0.03 + 0.06 * (i % 2)));
  for (const s of [1, -1]) put(turned(Pv, [0, s * 11, 0.2], 0, 0, s * 90), 3, -1, 'skull', skull(0.68));
  put(turned(Pv, [0, 0, -4.4], 0, 0, 0), 1.5, -2, 'stone', stone([8.6, 13, 1.2], 61, 0.98));
  // HIS LEGS, the chapel's pillars: a sheaf of bones, a stone at the knee, a sheaf, a stepped foot
  for (const [T, Sh, Ft, y] of [[F.thH, F.shH, F.footH, 0], [F.thO, F.shO, F.footO, 1]] as const) {
    put(T, 4, -3, 'bone', bundle(6, 3.4, 1.9, LEG.thigh, 1 + y, []), LEG.thigh);
    put({ ...Sh, o: Sh.o }, 3.4, -4, 'stone', stone([5.4, 5.4, 2.4], 70 + y, 0.9));
    put(Sh, 4, -5, 'bone', bundle(6, 3.7, 2, LEG.shin, 3 + y, [LEG.shin * 0.62]), LEG.shin);
    put({ ...Ft, o: at(Ft, [1, 0, -1.4]) }, 1.4, -6, 'stone', stone([6, 5.6, 1.2], 80 + y));
    put({ ...Ft, o: at(Ft, [1.4, 0, -3.2]) }, 1.2, -7, 'stone', stone([7.6, 6.8, 1.1], 82 + y));
  }
  // HIS HEAVY ARM: two great sheaves bound in iron, a stone at the elbow, and for a fist a pillar's head: skulls round it between two slabs
  const ends = (k: number): V3 => mul(P.fling, P.slack * k);
  put({ ...F.upH, o: add(F.upH.o, ends(0.2)) }, 5, 5, 'bone', bundle(7, 4.6, 2.2, ARM.heavyUp, 5, [4, 11]), ARM.heavyUp);
  put(F.foreH, 4, 4, 'stone', stone([5.6, 5.6, 3], 90, 0.9));
  put({ ...F.foreH, o: add(F.foreH.o, ends(0.35)) }, 5, 3, 'bone', bundle(8, 5.2, 2.2, ARM.heavyFore - 4, 6, [5, 10.4]), ARM.heavyFore);
  const K = F.fist;
  put({ ...K, o: at(K, [0, 0, -4]) }, 1.5, 3, 'stone', stone([7.4, 7.4, 1.4], 91));
  for (let i = 0; i < 6; i++) { const a = i * 60 + 30, T = turned({ ...K, z: mul(K.z, -1), y: mul(K.y, -1) }, [0, 0, 0], 0, 0, a); put({ ...T, o: add(add(at(K, [0, 0, 1.6]), T.x, 4.4), add(ends(0.5), mul(T.x, P.slack * 0.3))) }, 3, 2, 'skull', skull(0.8, 0, (i % 2) * 0.05)); }
  put({ ...K, o: at(K, [0, 0, 7.4]) }, 1.5, 1, 'stone', stone([6.8, 6.8, 1.5], 92, 0.86));
  // HIS OTHER: thin beside it, four hooked bones for a hand
  put(F.upO, 3, 5, 'bone', bundle(5, 2.9, 1.9, ARM.up, 7, [7]), ARM.up);
  put(F.foreO, 2.6, 4, 'stone', stone([3.8, 3.8, 2.2], 95, 0.9));
  put(F.foreO, 3, 3, 'bone', bundle(4, 2.4, 1.8, ARM.fore, 8, [9]), ARM.fore);
  put(F.hand, 1.6, 2, 'bone', (o, H, next) => {
    next(0.05);
    o.ball(H, [0, 0, 0.8], [2.6, 2.8, 2.2], M.Bone, 7, 5);
    const c = P.skull > 0 ? 3.4 : 2.2;
    for (let i = -1; i <= 2; i++) { const y = i < 2 ? i * 2 : 0, s = i < 2 ? 1 : -1; next(0.05 * (i & 1)); o.rod([at(H, [s * 1.4, y, 2]), at(H, [s * c, y * 1.25, 5]), at(H, [s * c * 0.55, y * 1.2, 8.4])], [1.15, 1.05, 0.6], M.Bone, 5); }
  });
  if (P.skull > 0.5) put({ ...turned(WORLD, [0, 0, 0], -10, 0, 0), o: at(F.hand, [0, 0, 7.6]) }, 4, 2, 'skull', skull(0.95, 2, 0.1, 1));
  // A FEW CANDLES still stand on him
  for (const [i, T, p, h] of [[0, C, [2, heavy * 14.6, 38.8], 5.4], [1, C, [-3.4, heavy * 20.6, 38.8], 3.6], [2, C, [-1, heavy * -17.4, 38.8], 4.6], [3, F.head, [0, -7.6, 11], 4.2], [4, F.head, [1.6, 5.8, 11], 2.8]] as const) put({ ...T, o: at(T, p as V3) }, 1.2, 11, 'wax', candle(h, lit, i + (f >> 1)));
  return L;
}
/** The fire in his niche, and the dark behind it. */
function hearth(o: Solid, C: Fr, k: number, f: number, next: (k?: number) => void, up = 1): void {
  // (the dark inside him, as high as his rows still stand)
  const tall = 13.6 * up;
  if (tall > 0.6) {
    next(-0.6);
    o.box(C, [-4, 0, 0.4 + tall], [4, 10.4, tall], M.Void);
    for (const y of [-1, 1]) o.box(C, [3.4, y * 9.2, 0.4 + tall], [3.2, 1.6, tall], M.Void);
  }
  if (k < 0.04) return;
  // (coals along the sill; tongues, torn, each its own height and its own way: red without, gold within, white at the root)
  const q = (x: number, yy: number, z: number): V3 => at(C, [x, clamp(yy, -5.4, 5.4), 2.8 + z]);
  const tongue = (x: number, y: number, w: number, h: number, b: number, m: M, tone: number): void => {
    next(0); o.least = tone;
    o.quad(q(x, y - w * 0.7, 0), q(x, y + w * 0.7, 0), q(x, y + w + b * 0.2, h * 0.34), q(x, y - w + b * 0.2, h * 0.34), m);
    o.k = -0.12;
    o.quad(q(x, y - w + b * 0.2, h * 0.34), q(x, y + w + b * 0.2, h * 0.34), q(x, y + w * 0.5 + b * 0.7, h * 0.68), q(x, y - w * 0.4 + b * 0.7, h * 0.68), m);
    o.k = -0.26;
    o.tri(q(x, y - w * 0.4 + b * 0.7, h * 0.68), q(x, y + w * 0.5 + b * 0.7, h * 0.68), q(x, y + b * 1.3, h), m);
  };
  for (let i = 0; i < 5; i++) {
    const y = (i - 2) * 2.3 + (hash(i, 7, 7) - 0.5), up = (1 - Math.abs(i - 2) * 0.2) * k, h = (8 + 7 * hash(i, f, 4)) * up, b = (hash(i, f, 6) - 0.5) * 3.4;
    tongue(3.4 + 0.5 * i, y, 1.9, h, b, M.Ember, 0.56);
    tongue(6.4 + 0.3 * i, y + 0.2, 1.25, h * 0.66, b * 0.7, M.Gold, 0.72);
    if (i % 2 === 0) tongue(8, y, 0.8, h * 0.36, 0, M.Gold, 0.97);
  }
  o.least = 0;
  o.fires.push({ p: at(C, [12, 0, 8]), r: 31, k: 0.8 * k });
  // (and what it throws down before him, back up on his legs: he stands on two legs, and it is seen)
  o.fires.push({ p: at(C, [22, 0, -14]), r: 34, k: 0.52 * k, mute: true });
}
export function gbuild(P: GPose, heavy: 1 | -1, f = 0, swept?: readonly V3[][], edit?: (L: Brick[]) => Brick[], up = 1): Solid {
  const o = new Solid(), F = gsolve(P, heavy);
  let piece = 0;
  const next = (k = 0): void => { o.s = ++piece; o.k = k; };
  let L = bricks(P, F, heavy, f);
  if (edit) L = edit(L);
  hearth(o, F.chest, P.fire, f, next, up);
  for (const b of L) b.draw(o, b.F, next);
  if (P.skull > 0.5) o.fires.push({ p: at(F.hand, [0, 0, 7.6]), r: 17, k: 0.8 });
  if (swept) for (let i = 0; i + 1 < swept.length; i++) for (let j = 0; j + 1 < swept[i].length; j++) {
    const age = 1 - (i + 0.5) / (swept.length - 1);
    if (hash(i >> 1, j, 21) < age * 0.7) continue;
    next(0.36 - age * 0.9);
    o.quad(swept[i][j], swept[i][j + 1], swept[i + 1][j + 1], swept[i + 1][j], M.Air);
  }
  return o;
}

// --- HOW HE MOVES -----------------------------------------------------------------------------------------------------------
type K = readonly [number, Partial<GPose>, Ease?];
const A = LEG.sole, whole: Partial<GPose> = { ...GSTAND };
/** THE SWING (lands on 18): his whole upper body turned back on his hips like a gate on its hinge, the arm of bundled bones out behind; then it
 *  comes round at the height of a man's chest and on past him; his rows fly out of line after it and are pulled back. */
export const SWING: readonly K[] = [
  [0, {}],
  [5, { hip: [-1, -3, -3.4], hips: [5, -3, -20], chest: [10, -3, -24], head: [0, 0, 34], fist: [-10, -37, 26], hand: [19, 18, 30], footO: [5, 12.4, A], slack: 1.2, fling: [0, 1, 0] }],
  [13, { hip: [-7, -5, -3], hips: [-4, -6, -38], chest: [-7, -9, -56], head: [4, 0, 72], fist: [-41, -24, 44], hand: [24, 2, 38], elbowH: [-0.2, -1, 0.4], footO: [12, 12.4, A + 8], toeO: -16, slack: 2, fire: 1.2, coals: 1.6 }, out3],
  [16, { hip: [-8, -5.4, -3.4], hips: [-6, -7, -42], chest: [-10, -10, -64], fist: [-50, -14, 47], footO: [15, 12.4, A + 10] }, lin],
  [17, { hip: [6, -1, -5], hips: [6, 0, -12], chest: [8, 0, -14], head: [-2, 0, 24], fist: [14, -56, 42], hand: [12, 26, 36], elbowH: [-0.5, -0.7, 0], footO: [24, 12.4, A + 3], toeO: 0, slack: 5, fling: [-0.7, -0.7, 0], fire: 1.1 }, lin],
  [18, { hip: [15, 3, -7], hips: [14, 3, 12], chest: [14, 2, 20], head: [-6, 0, -26], fist: [70, -6, 35], hand: [-12, 36, 40], elbowO: [-0.8, 0.4, 0.3], footO: [27, 12.4, A], footH: [-8, -12.6, A + 1.6], toeH: 34, slack: 6.5, fling: [-0.3, -0.95, 0.1], coals: 2 }, lin],
  [19, { hip: [16.6, 5, -7.6], hips: [15, 5, 30], chest: [16, 6, 48], head: [-6, 0, -58], fist: [56, 40, 36], hand: [-20, 22, 38], footH: [-6, -12.6, A + 3], toeH: 46, slack: 7.6, fling: [0.7, -0.7, 0.1] }, lin],
  [20, { hip: [16.6, 6, -7.6], hips: [14, 6, 38], chest: [14, 8, 62], head: [-4, 0, -70], fist: [26, 60, 37], hand: [-22, 12, 36], slack: 6, fling: [1, 0.2, 0.1], coals: 1.6 }, lin],
  [22, { hips: [13, 6, 40], chest: [13, 8, 68], fist: [12, 60, 36], slack: 3.4, fling: [0.7, 0.7, 0] }, out3],
  [27, { hip: [10, 3, -5], hips: [10, 3, 26], chest: [12, 4, 38], head: [-2, 0, -40], fist: [30, 26, 26], hand: [2, 28, 28], elbowO: GSTAND.elbowO, footH: [-3, -12.6, A + 4], toeH: 10, slack: 1.4, fire: 1 }],
  [33, { hip: [4, -1, -3], hips: [6, 0, 4], chest: [10, 0, 6], head: [0, 0, 0], fist: [24, -20, 16], footH: [3, -12.6, A], toeH: 0, footO: [16, 12.4, A + 4], coals: 1, slack: 1 }],
  [40, whole],
];
/** THE HURLED SKULL (leaves his hand on 43), as the retired page's golem had a hurl and Godot's has not: he reaches into the fire in his own chest,
 *  takes a skull out of it, and is dark; up over his head it goes, and off a stiff arm, high. */
export const HURL: readonly K[] = [
  [0, {}],
  [10, { hip: [-2, 0, -4], hips: [6, 0, 0], chest: [16, 0, 12], head: [12, 0, 0], hand: [30, 10, 38], elbowO: [0.2, 1, 0.4], coals: 1.4 }],
  [16, { chest: [18, 0, 18], hand: [17, 3, 38], fire: 1.3 }],
  [20, { chest: [16, 0, 16], hand: [16, 3, 37], fire: 0.9 }, lin],
  [21, { skull: 1, fire: 0.5 }, lin],
  [27, { hip: [-3, 0, -2], hips: [-2, 0, 4], chest: [2, 0, 22], head: [-10, 0, -10], hand: [34, 14, 50], fire: 0.1, coals: 2 }],
  [36, { hip: [-8, 1, -4], hips: [-10, 0, 14], chest: [-24, 0, 34], head: [0, 0, -34], hand: [-24, 24, 76], elbowO: [-0.6, 1, 0], fist: [26, -26, 24], footH: [4, -12.6, A + 7], toeH: -14, slack: 1.4 }, out3],
  [41, { hip: [-9, 1, -4.4], chest: [-28, 0, 38], hand: [-27, 23, 74], footH: [6, -12.6, A + 9] }, lin],
  [42, { hip: [4, 0, -3], hips: [4, 0, 0], chest: [-4, 0, 2], head: [-6, 0, 0], hand: [10, 20, 92], footH: [14, -12.6, A + 3], slack: 4, fling: [-1, 0, 0] }, lin],
  [43, { hip: [12, 0, -5], hips: [16, 0, -16], chest: [18, 0, -26], head: [-18, 0, 26], hand: [44, 14, 76], skull: 0, footH: [18, -12.6, A], toeH: 0, footO: [-6, 12.4, A + 2], toeO: 40, slack: 6, fling: [0.9, -0.4, 0.2] }, lin],
  [45, { hip: [14, 0, -7], chest: [28, 0, -34], hand: [44, 0, 40], slack: 5 }, lin],
  [52, { hip: [8, 0, -6], hips: [12, 0, -10], chest: [20, 0, -14], hand: [26, 14, 24], elbowO: GSTAND.elbowO, footO: [-2, 12.4, A], toeO: 0, slack: 1, fire: 0.25, coals: 1 }],
  [66, { hip: [2, 0, -2], hips: [5, 0, -6], chest: [9, 0, -6], head: [0, 0, 6], footH: [3, -12.6, A + 3], fire: 0.8 }],
  [75, whole],
];
const REEL: readonly K[] = [
  [0, { hip: [-6, 1, -2], hips: [-8, 4, 8], chest: [-14, 7, 16], head: [8, 8, 20], fist: [2, -36, 24], hand: [14, 32, 34], footO: [8, 12.4, A + 5], toeO: -14, slack: 6.5, fling: [-0.9, 0.4, 0.1], fire: 1.3, coals: 2 }],
  [2, { hip: [-8, 1, -3], chest: [-17, 8, 20], slack: 7.5 }, lin],
  [6, { hip: [-5, 0, -4], hips: [7, -2, 0], chest: [13, -4, -6], head: [-4, -6, 0], footO: [3, 12.4, A], toeO: 0, slack: 3, fire: 0.8, coals: 1.4 }, out3],
  [10, { hip: [-2, 0, -2], slack: 1.2 }],
  [17, whole],
];
const DOWN: readonly K[] = [
  [0, { hip: [-5, 0, -4], hips: [-6, 4, 6], chest: [-12, 5, 12], slack: 7, fling: [-0.8, 0.5, 0], fire: 1.3, coals: 2 }],
  [4, { hip: [-1, 0, -10], hips: [14, 0, -4], chest: [24, 3, -4], head: [14, 4, 0], fist: [24, -26, 9], hand: [20, 24, 12], footH: [-14, -12.6, A + 1], toeH: 50, footO: [9, 12.4, A], slack: 5, fling: [0.9, -0.3, 0], fire: 0.3, coals: 0.7 }, out3],
  [8, { chest: [22, -2, -4], slack: 3.6, fire: 0.4 }],
  [11, { hip: [1, 0, -6], hips: [12, 0, -4], chest: [14, 0, -4], head: [0, 0, 0], footH: [-9, -12.6, A], toeH: 20, slack: 1.6, fire: 0.8, coals: 1 }],
  [15, whole],
];
const wave = (p: number): number => Math.sin(p * Math.PI * 2), mod1 = (v: number): number => ((v % 1) + 1) % 1;
const gidle = (f: number): GPose => { const b = wave(f / 12), l = wave(f / 12 - 0.16); return { ...GSTAND, hip: [0.2 * b, 0.6 * b, -0.6 - 0.6 * b], chest: [7 + 1.4 * b, 0.9 * l, -4], head: [2 * l, 0, 4 + 3 * l], fist: add(GSTAND.fist, [0.4 * l, 0, 0.7 * b]), hand: add(GSTAND.hand, [0.6 * l, 0, 0.7 * b]), slack: 0.9 * Math.max(0, l), fire: 0.96 + 0.08 * hash(f, 1, 1) }; };
/** HIS WALK, sixteen drawings: a foot hauled up, held over the floor, and set down like a wall; every row of him jolts and settles. */
export const GWALK = { n: 16, fps: 15, go: ((1.3 * 39.19) / 15) * 16 };
const gwalk = (f: number): GPose => {
  const p = f / GWALK.n, go = GWALK.go, st = 0.62;
  const leg = (q0: number): { x: number; z: number; toe: number } => {
    const q = mod1(q0);
    if (q < st) return { x: 15 - go * q, z: 0, toe: q > 0.5 ? 60 * (q - 0.5) : 0 };
    const k = (q - st) / (1 - st);
    return { x: 15 - go * st + go * st * smooth(Math.min(1, k * 1.15)), z: 8.5 * Math.sin(Math.min(1, k * 1.02) ** 1.5 * Math.PI) ** 0.8, toe: k < 0.4 ? 16 : -8 };
  };
  const O = leg(p), Hh = leg(p - 0.5), jolt = (q: number): number => { const u = mod1(q); return Math.exp(-u * 13); }, a = jolt(p), b = jolt(p - 0.5), side = wave(p - 0.12);
  return { ...GSTAND, hip: [1.5, 3.4 * side, -3.4 - 1.9 * (a + b) + 1.5 * Math.abs(wave(p + 0.1))], hips: [5 + 2 * (a + b), -5 * side, -13 * wave(p + 0.22)], chest: [9 + 3 * (a + b), 6 * side, 20 * wave(p + 0.2)], head: [6 * (a + b), -5 * side, -6 * wave(p + 0.2)],
    fist: [9 - 11 * wave(p + 0.26), -35, 17 + 3 * Math.abs(wave(p + 0.26))], hand: [9 + 12 * wave(p + 0.26), 34, 23], footO: [O.x, 11.6, A + O.z], footH: [Hh.x, -11.6, A + Hh.z], toeO: O.toe, toeH: Hh.toe, slack: 3.8 * a + 3.8 * b, fling: [0.7, b > a ? -0.7 : 0.7, -0.15], fire: 0.95 + 0.1 * hash(f, 2, 1) };
};
const heavyOf = (n: number): 1 | -1 => (n === 1 ? 1 : -1);
/** Struck: a handful of bones knocked out of his front, down, a roll on the floor, and pulled back to where they were. */
const spill = (f: number) => (L: Brick[]): Brick[] => L.map((b, i) => {
  if (b.kind === 'stone' || b.row < 1 || b.row > 9 || b.long > 16 || hash(i, 5, 71) > 0.2) return b;
  const T = 17, t = f / 30, out = Math.min(1, t / 0.24), h = (n: number): number => hash(i, n, 73);
  const w: V3 = [b.F.o[0] + 12 + 16 * h(1), b.F.o[1] * 1.3 + (h(2) - 0.5) * 16, b.low];
  const back = clamp((f - 9) / (T - 9)) ** 1.6, fall = f < 9 ? out : 1;
  const p: V3 = [b.F.o[0] + (w[0] - b.F.o[0]) * out, b.F.o[1] + (w[1] - b.F.o[1]) * out, b.F.o[2] + (w[2] - b.F.o[2]) * fall ** 2 + 8 * Math.sin(fall * Math.PI)];
  const q = mix3(p, b.F.o, back), S = turned(b.F, [0, 0, 0], 300 * (1 - back) * out * h(3), 200 * (1 - back) * out * h(4), 0);
  return { ...b, F: { ...S, o: q } };
});
/** HIS DEATH: he stands, the fire goes out; then he comes down row by row, like a wall, from the top; one skull rolls to your feet. */
const LAST: readonly K[] = [
  [0, { hip: [-5, 1, -2], hips: [-6, 4, 8], chest: [-12, 6, 14], slack: 7, fling: [-0.8, 0.5, 0], fire: 1.4, coals: 2, footO: [7, 12.4, A + 4] }],
  [5, { hip: [-1, 0, -2], hips: [3, 0, -4], chest: [5, 0, -4], head: [4, 0, 0], footO: [4, 12.4, A], fist: [8, -36, 16], hand: [11, 35, 23], slack: 2, fire: 0.9, coals: 1.4 }, out3],
  [12, { fire: 0.3, coals: 0.8, head: [10, 0, 0] }],
  [17, { fire: 0, coals: 0.3, head: [14, 0, 0], slack: 1 }],
  [20, { coals: 0 }],
];
const FALL0 = 17;
function gdie(f: number, heavy: 1 | -1, v: number): Solid {
  const P = keyed(GSTAND, LAST)(Math.min(f, 24)), t = (f - FALL0) / 30, eye = eyeOf(v);
  let rolls = -1;
  const o = gbuild({ ...P, fire: P.fire }, heavy, f, undefined, (L) => {
    if (f < 14) return L;
    // (the middle one of his three skulls is the one that rolls out)
    rolls = L.findIndex((b) => b.kind === 'skull' && b.row === 9 && b.F === L[L.findIndex((c) => c.kind === 'skull' && c.row === 9) + 1].F);
    const out: Brick[] = [];
    L.forEach((b, i) => {
      if (b.kind === 'wax') { if (t < 0.05) out.push({ ...b, draw: candle(3.6, 0, 0) }); return; }
      const h = (n: number): number => hash(i, n, 91), wait = 0.075 * (10 - b.row) + 0.05 * h(1) - (i === rolls ? 0.04 : 0), q = t - wait;
      if (q <= 0) return void out.push(b);
      const c0 = b.F.o, big = b.long > 20, lay = i === rolls ? 0 : 10 * Math.exp(-(((b.row + 7) / 9 - 0.8) ** 2)) * h(6) * (b.kind === 'stone' ? 0.4 : 1), low = b.low + Math.max(0, lay - 2);
      const push: V3 = i === rolls ? mul(eye, 32) : [(h(2) - 0.2) * 34 + 8, c0[1] * 0.7 + (h(3) - 0.5) * 26, 0], vz = i === rolls ? 30 : 12 * h(4);
      const tl = (vz + Math.sqrt(vz * vz + 2 * G * Math.max(0.1, c0[2] - low))) / G, imp = Math.sqrt(vz * vz + 2 * G * Math.max(0.1, c0[2] - low)), v2 = imp * (i === rolls ? 0.3 : 0.16), t2 = (2 * v2) / G, roll = i === rolls ? 0.6 : 0.08;
      const z = q < tl ? c0[2] + vz * q - (G * q * q) / 2 : q < tl + t2 ? low + v2 * (q - tl) - (G * (q - tl) ** 2) / 2 : low;
      const sl = q < tl ? q : tl + out3(clamp((q - tl) / (t2 + roll))) * (t2 + roll) * 0.4, e = clamp(q / (tl + t2 + (i === rolls ? roll : 0)));
      let c: V3 = [c0[0] + push[0] * sl, c0[1] + push[1] * sl, Math.max(low, z)];
      const r = Math.hypot(c[0], c[1]); if (r > 40 && i !== rolls) c = [(c[0] * 40) / r, (c[1] * 40) / r, c[2]];
      const a = h(5) * 6.283;
      // (long bones come to lie flat, more or less side by side: order, even so; skulls on a cheek; stones on their beds)
      const R: Fr = i === rolls ? turned({ ...WORLD, x: norm(eye), y: cross([0, 0, 1], norm(eye)) }, [0, 0, 0], (1 - out3(e)) * -720 - 8, 24, 0)
        : b.kind === 'skull' ? turned(WORLD, [0, 0, 0], (1 - e) * -200, 40 * (h(7) - 0.5) + 20, a * 57) : b.kind === 'stone' ? turned(b.F, [0, 0, 0], 8 * e * (h(7) - 0.5), 30 * e * (h(8) - 0.5), 40 * e * (h(9) - 0.5))
          : (() => { const lie = norm([(h(7) - 0.5) * (big ? 0.5 : 1.6), 1, 0.05]), k = clamp(e * 1.2), zz = norm(add(mul(b.F.z, 1 - k), lie, k), lie); return along([0, 0, 0], zz, [0, 0, 1]); })();
      out.push({ ...b, F: { ...R, o: b.kind === 'bone' && b.draw.length === 3 && b.long < 17 && b.long > 10.9 && b.low >= 3 ? sub(c, mul(R.z, b.long / 2)) : c } });
    });
    return out;
  }, clamp(1 - (t - 0.3) / 0.36));
  o.dead = t > 0.3;
  return o;
}
export interface GClip { frames: number; fps: number; hit?: number; hold?: (f: number) => number; pose?: (f: number) => GPose; solid?: (f: number, heavy: 1 | -1, v: number) => Solid; unused?: boolean }
const two = (): number => 2;
export const GOLEM: Record<string, GClip> = {
  idle: { frames: 12, fps: 10, pose: gidle },
  walk: { frames: GWALK.n, fps: GWALK.fps, pose: gwalk },
  attack: { frames: 41, fps: 30, hit: 18, pose: keyed(GSTAND, SWING), hold: (f) => (f > 14 && f < 23 ? 1 : 2) },
  die: { frames: 88, fps: 30, solid: gdie, hold: (f) => (f < 16 ? 2 : f < 46 ? 2 : f < 58 ? 3 : 88 - 58) },
  reel: { frames: 18, fps: 30, pose: keyed(GSTAND, REEL), hold: (f) => (f < 4 ? 1 : 2) },
  down: { frames: 16, fps: 30, pose: keyed(GSTAND, DOWN), hold: two },
  // (NOT BAKED: Godot's golem has no such move (monster_moves.gd MOVES has no golem): drawn for the day it has)
  throw: { frames: 76, fps: 30, hit: 43, pose: keyed(GSTAND, HURL), hold: (f) => (f > 40 && f < 47 ? 1 : 2), unused: true },
};
export function golem(n: number, move: string, f0: number, v: number): Solid {
  const c = GOLEM[move], heavy = heavyOf(n);
  let f = f0;
  if (c.hold) f -= f % c.hold(f);
  if (c.solid) return c.solid(f, heavy, v);
  const P = c.pose!(f);
  let swept: V3[][] | undefined;
  if (move === 'attack' && f >= 17 && f <= 21) {
    const a = Math.max(16.4, f - 1.5), b = Math.min(f, 20.4);
    if (b > a + 0.2) swept = Array.from({ length: 17 }, (_, i) => { const F = gsolve(c.pose!(a + ((b - a) * i) / 16), heavy); return [-6, -2, 3, 8].map((q) => at(F.fist, [0, 0, q])).map((p, j) => add(p, [0, 0, 1], (j - 1.5) * 4.6)); });
  }
  return gbuild(P, heavy, f, swept, move === 'reel' ? spill(f) : undefined);
}
