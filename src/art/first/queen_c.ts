// C, THE ONE THEY CARRY: ash and ivory silk over a slim black gown, a corset of ribs, a crown grown of thin branching bone, long white hair in slow water. Nothing of her
// touches the ground: her bare feet hang over it, and pale hands of the dead reach up out of the floor and bear her train as she goes. Her scythe is a spine with a moon of
// polished bone. Lengths as art/first/queen_solid.ts: x the way she faces, y to her left, z up; her body is 80 from sole to crown, and she is borne 9 over the floor.
import { Clay, add, at3, bent, clamp, cross, curve, cutOut, egg, even, grow, lay, lerp3, limb, mixn, mul, norm, ramp, reach, read, readP, sm, sub, turn, ways } from './queen_solid';
import type { Form, Light, Rot, Stamp, V3 } from './queen_solid';
import { arm, fist, moon, onSkin, openHand, tear } from './queen_limbs';

const U: V3 = [0, 0, 1];
/** The plane one sees her in from in front: to her right and ahead (it runs to the left of the picture); and the way to the eye along the floor. */
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
/** A place by the picture from in front: so far to the right, so far up, so far toward the eye. */
export const pic = (x: number, up: number, to = 0): V3 => { const p = add(mul(PL, -x / 1.1547), mul(TO, to)); return [p[0], p[1], up + to * 0.57735]; };

/** A place of the floor by the picture from in front. */
const floorAt = (x: number, to: number): V3 => pic(x, -to * 0.57735, to);

const ASH = ramp('#1f1a34', '#3a3354', '#625a78', '#9189a0', '#bdb4be', '#e2dad9', '#fdf9f3');
const WHITE = ramp('#2a2244', '#4f4569', '#81779a', '#b3abbf', '#dcd6dc', '#f5f1ee', '#ffffff');
const BLACK = ramp('#07060f', '#0f0d1d', '#19162d', '#282442', '#3d385f', '#625c8a', '#9b96be');
const BONE = ramp('#271b34', '#4a394f', '#7d6a72', '#ae988a', '#d8c5a6', '#f3e7cc', '#fffdf2');
const SKIN = ramp('#2b2342', '#51456f', '#857aa2', '#b8adc6', '#e0d8e2', '#f9f5f5');
/** Where one tone ends and the next begins: the last only where the light falls full. */
const SEVEN = [0.15, 0.28, 0.41, 0.55, 0.7, 0.88], SIX = [0.16, 0.31, 0.46, 0.64, 0.85];
const HAIR = ramp('#262844', '#474c6e', '#7a829e', '#b0b8c8', '#dde2e8', '#ffffff');
const DEAD = ramp('#0f0e20', '#1f1e3a', '#363855', '#575d7b', '#8790a6', '#c3ccd2');

export interface PoseC {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3;
  /** Her hips, her chest, her head: turned to her left, chin up, over to her left. */
  hipW: Rot; chestW: Rot; headW: Rot;
  shL: V3; shR: V3; handL: V3; handR: V3; poleL: V3; poleR: V3;
  /** The far hand: where its fingers go, where its back looks, how it bends. */
  far: { way: V3; back: V3; curl: readonly number[]; lift: readonly number[]; fan: number };
  legs: readonly [readonly [V3, V3, V3], readonly [V3, V3, V3]];
  /** The spine from its butt to its head; how far along it the near hand holds it; the blade's middle line; the way square to the blade; the side its edge is on. */
  spine: readonly V3[]; hold: number; blade: readonly V3[]; flat: V3; inner: V3;
  /** Her train: its middle line from her neck to its end; half as wide along it; which way its width lies (from her shoulders on); how it rolls (degrees); how deep its long folds are, and how many there are to a side. */
  train: { path: readonly V3[]; wide: readonly number[]; side: readonly V3[]; roll: readonly number[]; deep: readonly number[]; folds: number; /** How far its edges come forward round her (of its half width); and how much of that on the near side. */ wrap: readonly number[]; near: number };
  /** The gown: the middle of it at the hip, the thigh, the knee, the shin, the hem; how far out ahead, behind, aside; how its folds turn on the way down; where its tail goes;
   *  open over the near leg: at which side (degrees), from how far down, how wide at the hem (half). */
  gown: { mid: readonly V3[]; ahead: readonly number[]; behind: readonly number[]; side: readonly number[]; swirl: number; tail: V3; tailAt: number; slit: number; slitFrom: number; slitWide: number };
  /** The hands of the dead: where each comes out of the floor (by the picture: right, toward the eye), how high its wrist is, which way it reaches, how far it is turned about its wrist (0: its back to the eye), how each finger bends, how far they spread, how big, whether in the shade. */
  dead: readonly { x: number; to: number; up: number; way: V3; turn: number; curl: readonly number[]; fan: number; big?: number; dark?: number }[];
  hair: readonly (readonly V3[])[];
  /** In a swing: where along the spine the far hand holds it too; what the blade has torn out of the air: the place she turned round, and tongues of it: where along the blade (0 its heel, 1 its point), half as broad, how far back it is seen (degrees), whether cold; how it dips on the way. */
  gripR?: number; torn?: { round: V3; tongues: readonly (readonly [number, number, number, number])[]; down: number };
}
const chestAt = (p: PoseC, f: number, l: number, u: number): V3 => at3(p.chest, p.chestW[0], f, p.chestW[1], l, p.chestW[2], u);
export const STAND: PoseC = {
  hip: [2.4, 0.6, 52], waist: [-1, 0, 61.4], chest: [2.4, 0, 69.4], neck: [0, 0, 77.8], head: [2.9, -0.2, 91.4],
  hipW: ways(-14, 4, 5), chestW: ways(14, 12, -4), headW: ways(-4, 15, 0),
  shL: [-2.4, 8.3, 75.2], shR: [2.6, -8.1, 76.6], handL: [-3, 20.6, 53.6], handR: [24.5, -22.5, 73], poleL: [-1, 0.6, -0.1], poleR: [0, -0.4, -1],
  far: { way: [0.84, -0.42, -0.34], back: [0.4, -0.2, 0.88], curl: [0.04, 0.26, 0.44, 0.62], lift: [16, 2, -10, -20], fan: 26 },
  legs: [[[2.4, 4.3, 50], [5.4, 3.8, 32], [-0.6, 5.2, 17.6]], [[2, -3.2, 51], [1.4, -2, 33], [-7, 1.4, 21]]],
  spine: [pic(7, 48.5, 13), pic(25, 52, 13), pic(47, 57, 13), pic(66, 62.5, 13)], hold: 0.12,
  blade: [pic(64, 62.6, 13), pic(78, 70, 13), pic(85, 85, 13), pic(83, 102, 13), pic(70, 116, 13), pic(46, 124, 13)], flat: TO, inner: pic(46, 90, 13),
  train: { path: [[-4.4, 0, 78.6], [-9, 0.2, 68], [-11.6, 0.6, 54], [-14, 2.6, 40], [-20, 10, 28], [-31, 23, 22], [-43, 37.5, 22.5], [-55, 51, 26.5], [-66, 60, 24]], wide: [9, 17, 23, 24.5, 22.5, 19.5, 14.5, 8.2, 0.6], wrap: [0.42, 0.5, 0.5, 0.4, 0.2, 0.12, 0.14, 0.2, 0], near: 0.12, side: [[0, 1, 0], [0.04, 1, 0], [0.08, 1, 0], [0.24, 1, 0], [0.6, 0.8, 0], [0.74, 0.67, 0], [0.74, 0.67, 0], [0.7, 0.7, 0], [0.6, 0.8, 0]], roll: [0, 0, 0, -4, -14, -16, 2, 26, 40], deep: [0.4, 1.5, 2.0, 2.2, 2.4, 2.4, 1.9, 1.1, 0.2], folds: 4.6 },
  gown: { mid: [[2.2, 0.5, 57], [2.2, 0.6, 46], [2.2, 0.6, 35], [-1.4, 1.8, 24], [-8, 5, 11.6]], ahead: [6.0, 6.5, 5.8, 5.4, 6.4], behind: [6.4, 7.2, 6.2, 6.4, 9.6], side: [6.9, 7.5, 6.3, 5.8, 7.4], swirl: 40, tail: [-22, 20, 3], tailAt: 140, slit: 44, slitFrom: 0.25, slitWide: 62 },
  dead: [
    { x: -15, to: 10, up: 4, way: [-0.2, 0.75, 1], turn: -16, curl: [0.2, 0.3, 0.44, 0.62], fan: 34, big: 1.3 }, { x: 7, to: 14, up: 0.6, way: [-0.06, 0.02, 1], turn: 14, curl: [0.5, 0.42, 0.42, 0.5], fan: 40, big: 1.3 }, { x: 27, to: 9, up: 4.4, way: [0.1, -0.16, 1], turn: -8, curl: [0.3, 0.36, 0.46, 0.6], fan: 32, big: 1.3 },
    { x: 53, to: 8, up: 3, way: [0.34, -0.5, 1], turn: 10, curl: [0.12, 0.16, 0.26, 0.4], fan: 44, big: 1.24 },
    { x: -5, to: 0, up: 6, way: [-0.2, 0.3, 1], turn: 20, curl: [0.4, 0.5, 0.6, 0.7], fan: 30, big: 1.2, dark: 1 }, { x: 16, to: 2, up: 3, way: [0.1, 0.1, 1], turn: -20, curl: [0.3, 0.4, 0.5, 0.6], fan: 30, big: 1.2, dark: 1 }, { x: 40, to: 1, up: 4, way: [0.2, -0.1, 1], turn: 10, curl: [0.4, 0.5, 0.6, 0.7], fan: 30, big: 1.2, dark: 1 },
  ],
  hair: [
    [[-3, -2.4, 3.4], [-10, -3, 3.6], [-18, 0, 0], [-27, 6, 1.6], [-37, 14, -3]],
    [[-3.6, 0, 2], [-11, 0.4, -1], [-19, 4, -7], [-28, 11, -6], [-39, 20, -11]],
    [[-3.6, 2, 0.4], [-9, 3.4, -7], [-16, 7, -15], [-24, 14, -16], [-33, 24, -23]],
    [[-3.4, -1, 2.8], [-11, -1, 1], [-20, 2, -4], [-30, 9, -3], [-42, 18, -8]],
    [[-4, 0.6, -0.6], [-10, 1.6, -11], [-17, 5.4, -21], [-24, 11, -25], [-32, 19, -33]],
    [[-4.6, -1.4, 0], [-11.4, -3.4, -13], [-17, -3, -27], [-21, 0.4, -40], [-27, 5, -51]],
    [[-4.8, 0.4, -0.6], [-12, 0.6, -14], [-18, 2, -29], [-23, 6, -42], [-31, 12.6, -50]],
  ],
};

/** The way of the spine in the swing, and the place on it the near hand has. */
const WAY = norm([0.76, -0.62, -0.2]), HL: V3 = [37, 1, 45.4], HEAD = at3(HL, WAY, 39);
/** THE GREAT SWING AT ITS PEAK: the dead have thrown her. She flies out low after her own blade, one long line from the toes to the crown; the silk stands up behind her in a wave, their hands are still
 *  stretched after her, and before her others rise to catch her. */
export const SWING: PoseC = {
  ...STAND,
  hip: [-1, 1, 46], waist: [7, 0.4, 53], chest: [14.6, 0, 58.6], neck: [21.4, -0.4, 65], head: [28.4, -1, 75.4],
  hipW: ways(-6, -48, 6), chestW: ways(8, -34, -6), headW: ways(-4, 15, 0),
  shL: [17.6, 8.4, 61.6], shR: [20.6, -8.8, 63.4], handL: HL, handR: at3(HL, WAY, -13), poleL: [-0.2, 0.7, -0.6], poleR: [-0.1, -0.9, -0.3],
  legs: [[[-3, 4.4, 44.6], [-19, 6.4, 37.6], [-33, 8.6, 32]], [[-3, -2.8, 45], [-19, 0, 40], [-34, 4, 39]]],
  spine: [at3(HL, WAY, -19), at3(HL, WAY, 0), at3(HL, WAY, 22), HEAD], hold: 0.327, gripR: 0.103,
  torn: { round: [16, 2, 0], tongues: [[0.12, 0.13, 66, 1], [0.38, 0.13, 104, 0], [0.64, 0.11, 80, 0], [0.84, 0.06, 50, 1]], down: -9 },
  blade: [[2, 1.5, 0.5], [6, -13, -4], [5, -30, -5], [-3, -47, -2], [-17, -60, 6], [-34, -67, 18]].map((o) => add(HEAD, o as unknown as V3)), flat: norm([0.5, 0.26, 0.8]), inner: add(HEAD, [-30, -28, 8]),
  train: { path: [[18.6, -0.2, 67.4], [9, 2, 75], [-5, 6, 83], [-21, 13, 87], [-38, 24, 83], [-54, 37, 76], [-69, 51, 78], [-83, 62, 90]], wide: [8.4, 15, 21, 24, 23, 19, 12, 0.6], side: [[0, 1, -0.1], [0.24, 0.6, -0.75], [0.3, 0.42, -0.9], [0.3, 0.4, -0.9], [0.3, 0.4, -0.9], [0.3, 0.42, -0.9], [0.3, 0.5, -0.86], [0.3, 0.6, -0.8]], roll: [0, 0, 8, 14, 6, -12, -20, -10], deep: [0.4, 1.8, 2.6, 3.0, 3.0, 2.6, 1.8, 0.2], folds: 4.4, wrap: [0.3, 0.2, 0.1, 0.05, 0.05, 0.08, 0.1, 0], near: 1 },
  gown: { mid: [[3.4, 0.7, 49.6], [-6.4, 1.4, 42.4], [-17, 2.8, 36], [-30, 6, 33], [-46, 13, 34]], ahead: [6.0, 6.5, 6.0, 6.2, 8], behind: [6.4, 7.2, 6.6, 7.4, 11], side: [6.9, 7.5, 6.6, 6.6, 8.6], swirl: 60, tail: [-26, 19, 6], tailAt: 150, slit: 74, slitFrom: 0.3, slitWide: 58 },
  hair: [
    [[-3, -2.4, 3.4], [-10, -2.6, 9], [-19, 0, 11], [-30, 5, 16], [-43, 11, 15]], [[-3.6, 0, 2], [-11, 0.4, 4.4], [-21, 3.6, 4], [-32, 9, 8.6], [-46, 16, 7]], [[-3.6, 2, 0.4], [-10, 3.4, -1.6], [-19, 7, -4], [-29, 12.6, -1], [-41, 20, -4]],
    [[-3.4, -1, 2.8], [-11, -1.2, 7], [-22, 1.6, 7.4], [-34, 7, 12.6], [-49, 14, 11]], [[-4, 0.6, -0.6], [-10, 2.4, -6], [-18, 6, -11], [-27, 12, -11], [-37, 19, -16]],
  ],
  dead: [
    { x: 26, to: 13, up: 13, way: [0.62, -0.3, 0.9], turn: 6, curl: [0.1, 0.18, 0.28, 0.42], fan: 40, big: 1.3 }, { x: 47, to: 11, up: 17, way: [0.7, -0.42, 0.9], turn: -8, curl: [0.16, 0.2, 0.3, 0.44], fan: 38, big: 1.3 }, { x: 67, to: 5, up: 14, way: [0.7, -0.5, 0.9], turn: 4, curl: [0.12, 0.2, 0.32, 0.46], fan: 38, big: 1.24 },
    { x: -26, to: 12, up: 3, way: [-0.3, 0.2, 1], turn: -10, curl: [0.2, 0.3, 0.4, 0.52], fan: 42, big: 1.3 }, { x: -50, to: 8, up: 0.6, way: [-0.36, 0.3, 1], turn: 12, curl: [0.3, 0.36, 0.46, 0.6], fan: 40, big: 1.2 }, { x: 4, to: 14, up: 5, way: [0.1, 0, 1], turn: 4, curl: [0.24, 0.28, 0.36, 0.5], fan: 40, big: 1.3 },
    { x: 36, to: 2, up: 12, way: [0.6, -0.2, 0.9], turn: 0, curl: [0.3, 0.4, 0.5, 0.6], fan: 34, big: 1.2, dark: 1 }, { x: 57, to: 0, up: 12, way: [0.6, -0.3, 0.9], turn: 0, curl: [0.3, 0.4, 0.5, 0.6], fan: 34, big: 1.2, dark: 1 }, { x: 14, to: 2, up: 7, way: [0.3, 0, 1], turn: 0, curl: [0.3, 0.4, 0.5, 0.6], fan: 34, big: 1.2, dark: 1 },
  ],
};

export function queenC(p: PoseC): { clay: Clay; stamps: Stamp[]; light: Light } {
  const c = new Clay(), M = {
    ash: c.stuff({ ramp: ASH, cuts: SEVEN, gain: 1.08, lift: 0.0, whole: 8 }),
    white: c.stuff({ ramp: WHITE, cuts: SEVEN, gain: 1.08, lift: 0.0, through: 0.35, whole: 6, rim: 1, least: 1 }),
    inside: c.stuff({ ramp: BLACK, cuts: SEVEN, gain: 0.9, lift: 0.02, through: 0.5, whole: 9, most: 3 }),
    black: c.stuff({ ramp: BLACK, cuts: [0.1, 0.2, 0.31, 0.44, 0.6, 0.85], gain: 1.1, lift: 0.02, through: 0.45, whole: 6, most: 5, rim: 1 }),
    bodice: c.stuff({ ramp: BLACK, cuts: SEVEN, gain: 0.6, lift: 0, whole: 2, most: 2, part: 0 }),
    bone: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.0, lift: 0.0, rim: 1, whole: 3 }),
    rib: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.0, lift: 0.1, whole: 2, bold: 1.15, part: 0, least: 2 }),
    spine: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.08, lift: 0, rim: 1, whole: 2, bold: 1.2 }),
    blade: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 0.8, lift: 0.04, sun: 0.7, sky: 1.3, whole: 9, paint: (d) => (d.tag === 3 ? 1 : d.tag === 1 ? -1 : 0) }),
    torn: c.stuff({ ramp: ramp('#5a5478', '#938dac', '#cdc7d2', '#f1eadf', '#ffffff'), glows: true, whole: 4, paint: (d) => [d.u < 0.16 ? 4 : d.u < 0.42 ? 3 : d.u < 0.68 ? 2 : d.u < 0.86 ? 1 : 0] }),
    cold: c.stuff({ ramp: ramp('#1d4a68', '#2b8fa6', '#55d2dc', '#b0f8f4', '#ffffff'), glows: true, whole: 4, paint: (d) => [d.u < 0.1 ? 4 : d.u < 0.34 ? 3 : d.u < 0.62 ? 2 : d.u < 0.84 ? 1 : 0] }),
    skin: c.stuff({ ramp: SKIN, cuts: SIX, gain: 1.02, lift: 0.04, whole: 3, least: 1 }),
    hair: c.stuff({ ramp: HAIR, cuts: SIX, gain: 1.05, lift: 0.08, sun: 0.9, sky: 1.2, through: 0.3, whole: 9, rim: 1, least: 1, part: 0 }),
    dead: c.stuff({ ramp: DEAD, cuts: SIX, gain: 1.05, lift: 0.05, whole: 3, rim: 1, bold: 1.1, paint: (d) => (d.p[2] < 1.6 ? -1 : 0) }),
    deadFar: c.stuff({ ramp: DEAD, cuts: SIX, gain: 0.8, lift: -0.04, whole: 3, bold: 1.1, most: 3 }),
  };
  // (what shares one dark line: the ribs with the silk they lie on, the locks with the hair; each hand of the dead is a hand)
  c.kin = { rib: 'trunk', collar: 'trunk', breastbone: 'trunk', lock: 'hair', leg: 'leg', spine: 'scythe', blade: 'scythe' };
  const torso = body(c, M, p);
  corset(c, M, p, torso);
  legs(c, M, p);
  gown(c, M, p);
  arms(c, M, p);
  head(c, M, p);
  train(c, M, p);
  scythe(c, M, p);
  return { clay: c, stamps: [], light: { form: { c: p.chest, r: 62, k: 0.1 }, back: { from: [0.8, -0.5, 0.35], k: 0.07 } } };
}
type Mats = Record<string, number>;

/** Her trunk, one form from her throat to her hips. */
function body(c: Clay, M: Mats, p: PoseC): Form {
  const [hf, hl, hu] = p.hipW, [cf, cl, cu] = p.chestW, C = (f: number, l: number, u: number): V3 => chestAt(p, f, l, u);
  const pelvis = grow(3, egg(at3(p.hip, hf, -0.6, hu, 0.8), [5.7, 7.5, 6], p.hipW), egg(at3(p.hip, hf, -2.6, hl, 3.2, hu, -1.6), [4.6, 4.2, 4.8], p.hipW), egg(at3(p.hip, hf, -2.6, hl, -3.2, hu, -1.6), [4.6, 4.2, 4.8], p.hipW));
  const ribs = egg(C(-1, 0, 0.6), [4.9, 6.1, 8.4], p.chestW), waist = limb(add(p.waist, mul(hu, -2.6)), add(p.waist, mul(cu, 2.8)), 4.15, 4.3, norm(sub(cf, mul(U, 0))), 0.86);
  const bust = [1, -1].map((s) => egg(C(2.7, s * 2.7, 0.4), [2.4, 2.7, 3.2], [norm(add(cf, mul(cl, s * 0.3))), norm(add(cl, mul(cf, -s * 0.3))), cu]));
  const yoke = grow(2.4, limb(C(-1, 0, 6), p.shL, 3, 2.2), limb(C(-1, 0, 6), p.shR, 3, 2.2)), throat = limb(add(p.neck, mul(cu, -2)), lerp3(p.neck, p.head, 0.62), 2.4, 1.9);
  const torso = grow(3.6, pelvis, waist, ribs), all = grow(1.2, grow(2.2, torso, yoke), ...bust);
  const top = chestAt(p, 0, 0, 5.4);
  // (one form in two stuffs: the black silk begins over her breast)
  const line = (q: V3): number => { const d = sub(q, top), l = d[0] * cl[0] + d[1] * cl[1] + d[2] * cl[2], u = d[0] * cu[0] + d[1] * cu[1] + d[2] * cu[2]; return u + 0.22 * Math.abs(l) - 0.4; };
  lay(c, 'trunk', M.black, grow(1.6, all, throat), add(p.hip, [-13, -13, -9]), add(p.neck, [10, 13, 9]), 0.52, { matOf: (q) => (line(q) > 0 ? M.skin : M.bodice) });
  return all;
}

/** The corset: ribs round her, laid on her own skin, each to its point; a breastbone. */
function corset(c: Clay, M: Mats, p: PoseC, torso: Form): void {
  const base = add(p.waist, mul(p.chestW[2], -3)), top = chestAt(p, -0.4, 0, 6), axis = (h: number): V3 => lerp3(base, top, h), [cf, cl] = p.chestW;
  const on = (deg: number, h: number, off: number): V3 => { const a = (deg * Math.PI) / 180; return onSkin(torso, axis(h), add(mul(cf, Math.cos(a)), mul(cl, Math.sin(a))), off); };
  const list = [[0.03, 0.1, 0.3, 48], [0.24, 0.31, 0.5, 30], [0.45, 0.52, 0.68, 9], [0.67, 0.74, 0.86, 9]] as const;
  for (const s of [1, -1]) list.forEach(([hF, hS, hB, stop], i) => {
    const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12, deg = mixn(178, stop, t), h = t < 0.5 ? mixn(hB, hS, sm(t * 2)) : mixn(hS, hF, sm(t * 2 - 1)); return on(s * deg, h + (i < 2 && t > 0.82 ? (t - 0.82) * 0.45 : 0), 0.4); });
    c.tube(`rib${i}${s}`, M.rib, pts, i < 2 ? [0.8, 0.95, 1.05, 1.05, 0.85, 0.2] : [0.8, 0.95, 1.05, 1.05, 0.95, 0.85], { n: 7, steps: 26 });
  });
  // (the uppermost runs out to her shoulders, a collar bone each side)
  for (const s of [1, -1]) c.tube(`collar${s}`, M.rib, [on(s * 8, 0.9, 0.5), on(s * 40, 0.97, 0.6), at3(lerp3(p.neck, s > 0 ? p.shL : p.shR, 0.86), p.chestW[2], 1.7, cf, 1.2)], [0.9, 1.0, 0.45], { n: 7, steps: 9 });
  c.tube('breastbone', M.rib, [on(0, 0.36, 0.2), on(0, 0.5, 0.6), on(0, 0.72, 0.6), on(0, 0.92, 0.5)], [0.25, 0.9, 1.0, 1.3], { n: 8, steps: 12 });
}

function legs(c: Clay, M: Mats, p: PoseC): void {
  p.legs.forEach(([hip, knee, ankle], i) => {
    const d = norm(sub(ankle, knee)), toe = at3(ankle, norm(add(d, [0.55, 0, -0.5])), 9), heel = at3(ankle, [-1, 0, -0.35], 1.3);
    const kn = norm(sub(knee, lerp3(hip, ankle, 0.5))), f = grow(1.0, bent(i ? [lerp3(hip, knee, 0.72), knee] : [hip, lerp3(hip, knee, 0.45), lerp3(hip, knee, 0.86), knee], i ? [3.0, 2.5] : [5.0, 4.2, 2.8, 2.5], 8), egg(at3(knee, kn, 0.7), [1.7, 1.9, 2.0]), bent([knee, at3(lerp3(knee, ankle, 0.3), kn, -0.9), lerp3(knee, ankle, 0.66), ankle], [2.2, 2.6, 1.8, 1.15], 9), bent([heel, at3(ankle, d, 0.6), lerp3(ankle, toe, 0.55), toe], [1.0, 1.3, 1.3, 0.4], 8));
    lay(c, `leg${i}`, M.skin, f, [Math.min(hip[0], ankle[0], toe[0]) - 7, Math.min(hip[1], ankle[1]) - 7, toe[2] - 2], [Math.max(hip[0], knee[0]) + 7, Math.max(hip[1], ankle[1]) + 7, hip[2] + 2], 0.55);
  });
}

/** The unbroken stretches of a line with gaps in it. */
function runs(l: readonly (V3 | undefined)[]): V3[][] { const out: V3[][] = []; let now: V3[] = []; for (let i = 0; i <= l.length; i++) { const p = l[i]; if (p) now.push(p); else { if (now.length > 5) out.push(now); now = []; } } return out; }
/** The black silk: close over hip and thigh, its folds turning on the way down, its hem lifted by the hands under it and drawn off behind her in a tail. */
function gown(c: Clay, M: Mats, p: PoseC): void {
  const g = p.gown, [hf, hl] = p.hipW, N = 120, R = 48, F = 8, rows: V3[][] = [], ridge: V3[][] = Array.from({ length: F + 3 }, () => []), valley: V3[][] = Array.from({ length: F + 3 }, () => []);
  for (let i = 0; i <= R; i++) {
    const t = i / R, m = readP(g.mid, t), a1 = read(g.ahead, t), b1 = read(g.behind, t), s1 = read(g.side, t), deep = 0.27 * sm((t - 0.2) / 0.75), turned = g.swirl * sm((t - 0.1) / 0.9);
    const open = g.slitWide * sm((t - g.slitFrom) / (1 - g.slitFrom)) * (t > g.slitFrom ? 1 : 0);
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const deg = g.slit + open + (j / N) * (360 - 2 * open), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), q = ((deg - turned) * F) / 360 + 0.35 * Math.sin((deg * Math.PI) / 180 * 2 + 1), fr = q - Math.floor(q);
      // (a fold: a round ridge, a narrow valley)
      const w = 1 - Math.pow(Math.abs(fr * 2 - 1), 2.2), k = 1 + deep * (w * 1.5 - 0.8), out = (co > 0 ? a1 : b1) * co, tail = Math.pow(Math.max(0, Math.cos(((deg - g.tailAt) * Math.PI) / 180)), 5) * Math.pow(sm((t - 0.45) / 0.55), 1.5);
      const v = at3(at3(m, hf, out * k), hl, si * s1 * k), z = add(add(v, mul(g.tail, tail)), [0, 0, 2.4 * (1 - w) * t * t + 3 * tail * (1 - t)]), n = Math.floor(q) + 1;
      if (t > 0.3 && n >= 0 && n < F + 3) { if (Math.abs(fr - 0.5) < 0.035) ridge[n][i] = z; if (fr < 0.05) valley[n][i] = z; }
      return z;
    }));
  }
  c.skin('gown', M.white, rows, { back: M.inside });
  // (the light along each ridge, the dark along each valley: long lines that run with the silk)
  for (const l of ridge) runs(l).forEach((r) => c.line('gown', r, { add: 1 }, 1.8));
  for (const l of valley) runs(l).forEach((r) => c.line('gown', r, { add: -1 }, 2.2));
}

type Limb5 = readonly [number, number, number, number, number];
function arms(c: Clay, M: Mats, p: PoseC): void {
  const L = reach(p.shL, p.handL, 15.6, 14, p.poleL), R = reach(p.shR, p.handR, 15.6, 14.4, p.poleR), box = (f: Form, name: string, a: V3, b: V3, d: V3, cell = 0.42): void => { const lo: V3 = [Math.min(a[0], b[0], d[0]) - 6, Math.min(a[1], b[1], d[1]) - 6, Math.min(a[2], b[2], d[2]) - 7], hi: V3 = [Math.max(a[0], b[0], d[0]) + 6, Math.max(a[1], b[1], d[1]) + 6, Math.max(a[2], b[2], d[2]) + 6]; lay(c, name, M.skin, f, lo, hi, cell); };
  const look = { long: 12, wide: 2.0, finger: 0.56, tip: 0.3 };
  const armR: Limb5 = [2.1, 1.7, 1.3, 1.45, 0.98], Q = even(p.spine, 80);
  if (p.gripR === undefined) {
    const h = openHand(look, R.end, p.far.way, p.far.back, { curl: p.far.curl, lift: p.far.lift, fan: p.far.fan, thumb: 0.62, side: -1, wrist: 1.12 });
    box(grow(0.8, arm(p.shR, R.mid, R.end, armR), h.form), 'armR', p.shR, R.mid, at3(R.end, norm(p.far.way), 9), 0.4);
  } else {
    const k = Math.round(p.gripR * 80), g = Q[k], z = norm(sub(Q[k + 1], Q[Math.max(0, k - 1)])), w = at3(R.end, norm(sub(R.mid, R.end)), 0.6);
    box(grow(0.7, arm(p.shR, R.mid, w, armR), fist({ ...look, wide: 2.15, finger: 0.66 }, g, z, norm(add(sub(R.mid, g), [4, 4, 5])), w, 1.5, 1)), 'armR', p.shR, R.mid, g, 0.4);
  }
  const S = even(p.spine, 40), i = Math.round(p.hold * 40), at = S[i], way = norm(sub(S[i + 1], S[i - 1]));
  const wrist = at3(L.end, norm(sub(L.mid, L.end)), 0.6), f = fist({ ...look, wide: 2.15, finger: 0.66 }, at, mul(way, -1), norm(add(sub(L.mid, at), [0, 6, 4])), wrist, 1.5, -1);
  box(grow(0.7, arm(p.shL, L.mid, wrist, [2.1, 1.7, 1.3, 1.45, 0.98]), f), 'armL', p.shL, L.mid, at, 0.4);
}

function head(c: Clay, M: Mats, p: PoseC): void {
  const [f, l, u] = p.headW, H = (a: number, b: number, d: number): V3 => at3(p.head, f, a, l, b, u, d), W: Rot = p.headW;
  // (a long skull, cheekbones, a narrow jaw; its chin forward)
  const skull = grow(1.3, egg(H(-1.3, 0, 2.2), [4.9, 4.2, 5.0], W), egg(H(1.1, 0, -1.6), [3.2, 3.0, 4.2], W), limb(H(2.6, 0, -4.9), H(3.4, 0, -5.7), 1.15, 0.8), egg(H(2.2, 2.3, -0.6), [1.6, 1.35, 1.2], W), egg(H(2.2, -2.3, -0.6), [1.6, 1.35, 1.2], W), bent([H(3.9, 0, 1.6), H(4.9, 0, -1.2)], [0.45, 0.7]));
  lay(c, 'face', M.skin, skull, add(p.head, [-9, -8, -9]), add(p.head, [9, 8, 9]), 0.4);
  // the crown: a band low on her brow and what has grown from it, blown back
  const fs: Form[] = [];
  const put = (r: V3, w0: V3, b0: V3, L: number, q: number, forks: readonly (readonly [number, V3, number])[]): void => {
    const g = (v: V3): V3 => add(mul(f, v[0]), add(mul(l, v[1]), mul(u, v[2]))), w = norm(g(w0)), bow = g(b0), at = (v: number): V3 => at3(at3(H(...r), w, L * v), bow, L * 0.24 * Math.sin(v * Math.PI * 0.8));
    fs.push(bent([0, 0.25, 0.5, 0.75, 1].map(at), [q * 1.05, q, q * 0.86, q * 0.68, 0.2], 11));
    for (const [v, d, m] of forks) { const a = at(v), dn = norm(g(d)); fs.push(bent([a, at3(at3(a, dn, m * 0.45), w, m * 0.1), at3(at3(a, dn, m * 0.75), w, m * 0.62)], [q * 0.8, q * 0.62, 0.18], 6)); }
  };
  put([4.0, 0, 5.2], [-0.12, 0, 1], [0.6, 0, 0], 13, 0.72, []);
  for (const s of [1, -1] as const) {
    put([3.4, s * 2.2, 5.2], [-0.3, s * 0.32, 1], [0.6, s * 0.5, 0], 23, 0.84, [[0.4, [0.2, s * 1, 0.1], 7.5], [0.66, [-0.8, -s * 0.5, 0.2], 6]]);
    put([1, s * 4.1, 4.8], [-0.52, s * 0.66, 1], [0.1, s * 0.8, 0.2], 29, 0.96, [[0.32, [0.3, s * 1, 0.4], 9.5], [0.54, [-0.9, -s * 0.2, 0.7], 9], [0.76, [0.2, s * 1, 0.2], 6]]);
    put([-2, s * 4.2, 4.4], [-1.0, s * 0.6, 0.72], [-0.3, s * 0.7, 0.5], 27, 0.9, [[0.4, [0, s * 1, 0.5], 8], [0.64, [-0.5, -s * 0.4, 1], 8]]);
  }
  put([-4, 0, 6], [-0.75, 0, 1], [-0.5, 0, 0.4], 25, 0.84, [[0.46, [0, 1, 0.4], 7.5], [0.64, [0, -1, 0.5], 6]]);
  const band = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return H(Math.cos(a) * 4.7 - 0.8, Math.sin(a) * 4.5, 5.0 - Math.max(0, Math.cos(a)) * 0.6); });
  lay(c, 'crown', M.bone, grow(0.45, bent(band, [0.62, 0.62]), ...fs), add(p.head, [-34, -24, -2]), add(p.head, [12, 24, 36]), 0.42);
  // her hair: a cap of it, and long locks in the water, each a flat tress
  lay(c, 'hair', M.hair, cutOut(0.5, egg(H(-1.8, 0, 2.4), [5.3, 5.1, 5.7], W), egg(H(3.4, 0, -1.6), [4.4, 4.1, 7], W)), add(p.head, [-10, -8, -8]), add(p.head, [7, 8, 10]), 0.45);
  p.hair.forEach((k, i) => { const pts = curve(k.map((q) => H(...q)), 6), r = [2.4, 3.2, 3, 2.5, 1.5, 0.12]; c.tube(`lock${i}`, M.hair, pts, r.map((v) => v * 0.6), { ry: r, ref: norm([0.3, 0.6, 0.7]), n: 10, steps: 30, bump: (_t, d) => 0.12 * Math.cos((d * Math.PI) / 60) }); });
}

/** Her train: one long run of silk from her shoulders down her back and off beside her, its folds along the way it flows; and the hands of the dead under her. */
function train(c: Clay, M: Mats, p: PoseC): void {
  const o = p.train, R = 120, N = 84, line = even(o.path, R), rows: V3[][] = [], [cf, cl, cu] = p.chestW, valley = new Map<number, V3[]>(), ridge = new Map<number, V3[]>();
  const put = (m: Map<number, V3[]>, k: number, i: number, q: V3): void => { let l = m.get(k); if (!l) m.set(k, (l = [])); l[i] = q; };
  for (let i = 0; i <= R; i++) {
    const t = i / R, m = line[i], d = norm(sub(line[Math.min(R, i + 1)], line[Math.max(0, i - 1)])), s0 = readP(o.side, t), s1 = norm(sub(s0, mul(d, s0[0] * d[0] + s0[1] * d[1] + s0[2] * d[2]))), n0 = norm(cross(d, s1)), ro = read(o.roll, t), side = turn(s1, d, ro), n = turn(n0, d, ro);
    const w = read(o.wide, t), deep = read(o.deep, t), hug = 1 - sm(t / 0.3);
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const u = (j / N) * 2 - 1, e = Math.abs(u), ph = 1.7 * t + 0.4 * Math.sin(t * 5), x = u * o.folds * (1 + 0.16 * Math.sin(u * 3 + t * 4)) + ph;
      // (broad round ridges, narrow valleys between them; each ridge as high as it likes)
      const fold = (2 * Math.pow(Math.abs(Math.sin(x)), 0.72) - 1.2) * (0.72 + 0.28 * Math.sin(Math.floor(x / Math.PI) * 2.4 + 0.7));
      // (round her shoulders it lies close; its edges hang and turn over; its end runs out in points)
      const round = read(o.wrap, t) * (u > 0 ? o.near : 1) * w * (1 - Math.sqrt(Math.max(0, 1 - e * e * 0.96))), ragged = 1 - 0.5 * sm((t - 0.86) / 0.14) * (0.5 + 0.5 * Math.sin(u * 9 + 1));
      const q = at3(at3(m, side, u * w * (1 - 0.1 * hug) * ragged), n, deep * fold * (0.2 + 0.8 * sm(t * 5)) + round);
      const f = x / Math.PI, k = Math.floor(f), g = f - k;
      if (t > 0.05 && t < 0.97 && e < 0.94) { if (g < 0.055) put(valley, k, i, q); if (Math.abs(g - 0.42) < 0.03) put(ridge, k, i, q); }
      return q;
    }));
  }
  void cf; void cl; void cu;
  c.skin('train', M.inside, rows, { back: M.ash });
  for (const j of [1, N - 1]) c.line('train', rows.slice(6).map((r) => r[j]), { add: 1 }, 1.4);
  for (const l of valley.values()) runs(l).forEach((r) => c.line('train', r, { add: -1 }, 2));
  for (const l of ridge.values()) runs(l).forEach((r) => c.line('train', r, { add: 1 }, 1.2));
  p.dead.forEach((r, i) => deadHand(c, r.dark ? M.deadFar : M.dead, `dead${i}`, r, i));
}
/** A hand of the dead, out of the floor at its wrist. */
function deadHand(c: Clay, m: number, name: string, r: PoseC['dead'][number], i: number): void {
  const w = norm(r.way), big = r.big ?? 1.1, wrist = add(floorAt(r.x, r.to), [0, 0, r.up]), back = turn(TO, U, r.turn);
  const h = openHand({ long: 11.2 * big, wide: 2.42 * big, finger: 0.68 * big, tip: 0.42 }, wrist, w, back, { curl: r.curl, lift: [2, 0, 2, 4], fan: r.fan, thumb: 1.15, side: i % 2 ? 1 : -1, wrist: 1.25 * big });
  const down = (r.up + 3) / Math.max(0.3, w[2]), reachOut = Math.max(17, down * 0.8 + 6);
  lay(c, name, m, grow(0.4, bent([at3(wrist, w, -down), at3(wrist, w, -down * 0.5), wrist], [1.9 * big, 1.65 * big, 1.2 * big], 5), h.form), add(wrist, [-reachOut, -reachOut, 0.1 - r.up]), add(wrist, [17, 17, 18]), 0.42);
}

/** The spine she reaps with, and its moon. */
function scythe(c: Clay, M: Mats, p: PoseC): void {
  const N = 17, S = even(p.spine, N * 4), n = p.flat;
  for (let i = 0; i < N; i++) {
    const a = S[i * 4], b = S[i * 4 + 3], q = lerp3(a, b, 0.5), z = norm(sub(b, a)), up = norm(sub(U, mul(z, z[2]))), t = i / (N - 1), r = mixn(1.45, 2.15, sm(t * 1.2)) * (i === N - 1 ? 1.25 : 1), hidden = Math.abs(i / N - p.hold) < 0.045;
    // (a body with a waist, the long process on its upper side leaning back, one to each side)
    c.tube('spine', M.spine, [at3(q, z, -1.75), at3(q, z, -0.9), at3(q, z, 0.6), at3(q, z, 1.6)], [r * 0.95, r * 0.74, r * 0.74, r], { n: 9, steps: 8 });
    if (!hidden) { c.tube('spine', M.spine, [at3(q, up, r * 0.5), at3(at3(q, up, r * 1.7), z, -0.7), at3(at3(q, up, r * 2.5), z, -1.8)], [r * 0.5, r * 0.42, 0.18], { ry: [r * 0.34, r * 0.3, 0.12], ref: z, n: 6, steps: 5 }); for (const s of [1, -1]) c.tube('spine', M.spine, [at3(q, n, s * r * 0.5), at3(at3(q, n, s * r * 1.6), up, -0.6)], [r * 0.4, 0.2], { n: 6, steps: 3 }); }
  }
  c.tube('spine', M.spine, S.filter((_, i) => i % 4 === 0), [0.9, 0.9], { n: 7, steps: 40 });
  const b = moon(c, 'blade', M.blade, p.blade, [2.0, 3.7, 4.9, 4.8, 3.3, 0.1], n, p.inner, { thick: 1.5, edge: 0.24 });
  c.line('blade', b.edge.slice(1), { tone: 6 }, 1.6);
  // (what the blade has torn out of the air: tongues along the way it came, broad at the steel, each gone at its own time)
  const o = p.torn;
  if (o) o.tongues.forEach(([on, half, far, cold], k) => tear(c, `torn${k}`, cold ? M.cold : M.torn, (m, a) => { const q = sub(readP(p.blade, clamp(m)), o.round), g = (a * Math.PI) / 180, dip = o.down * Math.sin(Math.min(1, a / 70) * Math.PI * 0.5); return add(o.round, [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g), q[2] + dip - k * 0.8]); }, { on, half, far, drift: 0.05 * (k - 1.5), seed: k + 1 }));
}
/** HER FACE, laid by hand for each side it is seen from: pale and still, half in the shade of the crown, the eyes two thin cold lights. */
const FACE_INK = { w: '#f9f5f5', l: '#e0d8e2', m: '#b8adc6', d: '#857aa2', k: '#51456f', x: '#2b2342', C: '#d8fffb', c: '#3fdbe6', t: '#137a96' } as const;
const FACES: Record<string, { x: number; y: number; rows: readonly string[] }> = {
  front: { x: 6, y: 4, rows: [
    '..mddkkkk..',
    '..lmddkkkk.',
    '.llmddkkkk.',
    '.lldkdxxxxk',
    '.dkxkkxxcCk',
    '.xCcmxCCxxk',
    '.dkxwkkkkdk',
    '.llkwkdlldd',
    '.lllwmlllmk',
    '..lwwmllmk.',
    '..mkkllmdk.',
    '..llmllmk..',
    '..mxxlmdk..',
    '...llmdkk..',
    '...wlmdkkk.',
    '....kkkkkd.',
    '....mdddd..'] },
  side: { x: 10, y: 3, rows: [
    '...lmddkkk.',
    '...wlmddkkk',
    '...wlmddkkk',
    '...lkxxxxkk',
    '...xCCcxxkk',
    '..lwkkkkkdk',
    '..wwlmddkdk',
    '.wwwllmldkk',
    '..mdllllmkk',
    '...mllllmdk',
    '...xxkllmdk',
    '...lllllmk.',
    '...wlllmdk.',
    '....wlmdkkk',
    '.....kkkkkd'] },
};
/** What tools/first/queen_look.ts asks for: her, for a side. */
export function build(view: string): { clay: Clay; stamps: Stamp[]; light: Light } {
  const pose = view === 'swing' ? SWING : STAND, q = queenC(pose), f = FACES[view === 'swing' ? 'front' : view];
  if (f) q.stamps.push({ on: pose.head, x: f.x, y: f.y, rows: f.rows, ink: FACE_INK, near: 9 });
  return q;
}
