// C, THE ONE THEY CARRY: an open robe of ash and ivory silk, lined with violet, over a slim black gown; a corset of ribs, a crown grown of thin branching bone, long white hair in slow water. Nothing of her
// touches the ground: her bare feet hang over it, and pale hands of the dead reach up out of the floor and bear her train as she goes. Her scythe is a spine with a moon of
// polished bone. Lengths as art/first/queen_solid.ts: x the way she faces, y to her left, z up; her body is 80 from sole to crown, and she is borne 9 over the floor.
import { Clay, D, add, at3, bent, clamp, cross, curve, cutOut, egg, even, grow, lay, lerp3, limb, mixn, mul, norm, ramp, reach, read, readP, sm, sub, turn, ways } from './queen_solid';
import type { Form, Light, Rot, Stamp, V3 } from './queen_solid';
import { arm, fist, moon, onSkin, openHand, tear, tornTone } from './queen_limbs';

const U: V3 = [0, 0, 1];
/** The plane one sees her in from in front: to her right and ahead (it runs to the left of the picture); and the way to the eye along the floor. */
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
/** A place by the picture from in front: so far to the right, so far up, so far toward the eye. */
export const pic = (x: number, up: number, to = 0): V3 => { const p = add(mul(PL, -x / 1.1547), mul(TO, to)); return [p[0], p[1], up + to * 0.57735]; };

/** A place of the floor by the picture from in front. */
const floorAt = (x: number, to: number): V3 => pic(x, -to * 0.57735, to);

const ASH = ramp('#1f1a34', '#3c3557', '#69617f', '#9d95aa', '#cbc3ca', '#ebe5e1', '#fffdf9');
/** What the robe is lined with: her one colour. */
const LINING = ramp('#170f33', '#291d4e', '#412f73', '#624a97', '#8e7bba', '#cabfe2', '#ffffff');
const BLACK = ramp('#07060f', '#0f0d1d', '#19162d', '#282442', '#3d385f', '#625c8a', '#9b96be');
const BONE = ramp('#271b38', '#483a57', '#7b6b7f', '#aa9b9f', '#d6c8bb', '#f4ead9', '#fffef8');
const SKIN = ramp('#2b2342', '#51456f', '#857aa2', '#b8adc6', '#e0d8e2', '#f9f5f5');
/** Where one tone ends and the next begins: the last only where the light falls full. */
const SEVEN = [0.15, 0.28, 0.41, 0.55, 0.7, 0.88], SIX = [0.16, 0.31, 0.46, 0.64, 0.85];
const HAIR = ramp('#262844', '#474c6e', '#7a829e', '#b0b8c8', '#dde2e8', '#ffffff');
const DEAD = ramp('#0f1024', '#1b2341', '#2f4063', '#506988', '#86a2b5', '#cbdde2');

export interface PoseC {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3;
  /** Her hips, her chest, her head: turned to her left, chin up, over to her left. */
  hipW: Rot; chestW: Rot; headW: Rot;
  shL: V3; shR: V3; handL: V3; handR: V3; poleL: V3; poleR: V3;
  /** The far hand: where its fingers go, where its back looks, how it bends. */
  far: { way: V3; back: V3; curl: readonly number[]; lift: readonly number[]; fan: number };
  legs: readonly [readonly [V3, V3, V3], readonly [V3, V3, V3]];
  /** Where each foot points (on from the shin, the toes down, if none is told). */
  feet?: readonly [V3, V3];
  /** The spine from its butt to its head; how far along it the near hand holds it; the blade's middle line; the way square to the blade; the side its edge is on. */
  spine: readonly V3[]; hold: number; blade: readonly V3[]; flat: V3; inner: V3;
  /** Her robe, open before her: its top from her far shoulder round her nape to the near one; its hem: where on the way round (0 to 1) each of its corners lies, whether a hand of the dead holds it there (1), or it is a torn end or the bottom of a tear (2), and how
   *  deep it hangs from there to the next; the way it leaves her shoulders and the way it comes to the hem; how many long folds, how deep. */
  robe: { top: readonly V3[]; hem: readonly (readonly [number, V3, 0 | 1 | 2, number])[]; /** The slow wave through its free end: how high. */ wave: number; leave: readonly V3[]; come: readonly V3[]; folds: number; deep: number; seed: number };
  /** The gown: the middle of it at the hip, the thigh, the knee, the shin, the hem; how far out ahead, behind, aside; how its folds turn on the way down; where its tail goes;
   *  open over the near leg: at which side (degrees), from how far down, how wide at the hem (half). */
  gown: { mid: readonly V3[]; ahead: readonly number[]; behind: readonly number[]; side: readonly number[]; swirl: number; tail: V3; tailAt: number; slit: number; slitFrom: number; slitWide: number };
  /** The hands of the dead. Open ones: where each comes out of the floor (by the picture: right, toward the eye), how high its wrist is, which way it reaches, how far it is turned about its wrist (0: its back to
   *  the eye), how each finger bends, how far they spread, how big, whether in the shade. */
  dead: readonly { x: number; to: number; up: number; way: V3; turn: number; curl: readonly number[]; fan: number; big?: number; dark?: number }[];
  /** Those that hold the hem: which corner of it, where they come out of the floor (from under that corner: right, toward the eye), how big; how far its hand is turned over the silk (degrees), how each finger bends. */
  bear: readonly { hem: number; x: number; to: number; big: number; turn: number; /** How much it reaches straight up rather than along the silk (0 to 1). */ tall?: number; curl?: readonly number[]; /** Its hand lies on the inner side of the silk. */ inside?: boolean }[];
  /** The one her foot stands on: its wrist, and where it comes out of the floor. */
  sole?: { wrist: V3; floor: V3 };
  hair: readonly (readonly V3[])[];
  /** In a swing: where along the spine the far hand holds it too; what the blade has torn out of the air: the place she turned round, and tongues of it: where along the blade (0 its heel, 1 its point), half as broad, how far back it is seen (degrees), whether cold; how it dips on the way. */
  gripR?: number; torn?: { round: V3; tongues: readonly (readonly [number, number, number, number])[]; down: number };
}
const chestAt = (p: PoseC, f: number, l: number, u: number): V3 => at3(p.chest, p.chestW[0], f, p.chestW[1], l, p.chestW[2], u);
export const STAND: PoseC = {
  hip: [2.4, 0.6, 52], waist: [-1, 0, 61.4], chest: [2.4, 0, 69.4], neck: [0, 0, 77.8], head: [2.9, -0.2, 91.4],
  hipW: ways(-14, 4, 5), chestW: ways(8, 12, -4), headW: ways(-4, 15, 0),
  shL: [-2.4, 8.3, 75.2], shR: [2.6, -8.1, 76.6], handL: [4, 14.4, 53], handR: [31, -10, 73.6], poleL: [-1, 0.42, -0.16], poleR: [0.1, -0.1, -1],
  far: { way: [0.92, -0.06, -0.34], back: [0.36, 0.1, 0.9], curl: [0.04, 0.26, 0.44, 0.62], lift: [16, 2, -10, -20], fan: 26 },
  legs: [[[2.4, 4.3, 50], [7.4, 4.6, 32], [6.6, 5, 15.4]], [[2, -3.2, 51], [2.4, -2, 33.4], [-6, -1, 21]]], feet: [[0.86, -0.04, -0.46], [0.1, 0, -1]],
  // (THE FORWARD RULE: the point looks where she looks. The spine rises behind her from her hip like a scorpion's tail, the moon comes over from behind, its point ahead)
  spine: [[13, 12.4, 49.4], [-3, 15.5, 51.4], [-19, 18.8, 54], [-34, 21.4, 57.4], [-47, 23.2, 61.6]], hold: 0.17,
  blade: [[-44.6, 22.8, 56], [-60, 24.6, 73], [-66, 23.6, 94], [-58, 19, 112], [-35, 12.6, 119]], flat: norm([0.25, 0.85, 0.42]), inner: [-36, 19, 84],
  robe: {
    top: [[1.4, -10.2, 75.4], [-4.6, -6, 78.2], [-6.8, 0, 79], [-6.6, 5.4, 77.4], [-3.6, 10.6, 73.6]],
    hem: [[0, pic(-25, 11, 1), 1, 4], [0.17, pic(4, 17, -15), 1, 5], [0.36, pic(46, 19, -15), 1, 0], [0.46, pic(84, 32, -12), 0, 0], [0.55, pic(115, 62, -7), 2, 3], [0.61, pic(92, 43, -1), 2, 0], [0.66, pic(106, 38, 3), 2, 3], [0.73, pic(71, 24, 10), 1, 7], [0.87, pic(45, 18, 13), 1, 7], [1, pic(20, 15, 14), 1, 0]],
    leave: [[-6, -10, -52], [-14, -8, -74], [-14, 2, -124], [-12, 12, -112], [-6, 14, -62]],
    come: [[10, -26, -30], [-20, -8, -24], [-56, 26, -14], [-58, 48, 46], [-52, 48, 34], [-22, 34, -14], [2, 16, -40]], folds: 9, deep: 3.0, seed: 0.35, wave: 0,
  },
  gown: { mid: [[2.2, 0.5, 57], [2.2, 0.6, 46], [2.2, 0.6, 35], [-1.4, 1.8, 24], [-8, 5, 11.6]], ahead: [6.0, 6.5, 5.8, 5.4, 6.4], behind: [6.4, 7.2, 6.2, 6.4, 9.6], side: [6.9, 7.5, 6.3, 5.8, 7.4], swirl: 40, tail: [-22, 20, 3], tailAt: 140, slit: 44, slitFrom: 0.04, slitWide: 60 },
  dead: [{ x: -40, to: 10, up: 3, way: [0.2, 0.3, 1], turn: 14, curl: [0.2, 0.3, 0.44, 0.62], fan: 38, big: 1.24 }],
  bear: [{ hem: 0, x: -6, to: 4, big: 1.12, turn: -12, inside: true }, { hem: 1, x: 3, to: -4, big: 1.1, turn: -10 }, { hem: 2, x: -4, to: -4, big: 1.14, turn: 6 }, { hem: 7, x: 9, to: 4, big: 1.14, turn: 22, tall: 0.75 }, { hem: 8, x: -6, to: 5, big: 1.18, turn: -12, tall: 0.3 }, { hem: 9, x: 4, to: 4, big: 1.12, turn: 6 }],
  sole: { wrist: pic(-3.5, -4.5, 16), floor: pic(1, -10, 16.5) },
  hair: [
    [[-3, -2.4, 3.4], [-10, -3, 3.6], [-18, 0, 0], [-27, 6, 1.6], [-37, 14, -3]],
    [[-3.6, 0, 2], [-11, 0.4, -1], [-19, 4, -7], [-28, 11, -6], [-39, 20, -11]],
    [[-3.6, 2, 0.4], [-9, 3.4, -7], [-16, 7, -15], [-24, 14, -16], [-33, 24, -23]],
    [[-3.4, -1, 2.8], [-11, -1, 1], [-20, 2, -4], [-30, 9, -3], [-42, 18, -8]],
    [[-4, 0.6, -0.6], [-14, 1.6, -7], [-23, 5.4, -14], [-32, 12, -20], [-41, 20, -29]],
    // (one heavy tress down her back, over the robe and off with it, and a thinner one beside it)
    [[-4.6, -0.4, 0], [-15.9, -2.4, -7.5], [-24.1, -3.8, -16.7], [-32.7, -4.4, -25.9], [-42.8, -3.8, -32.5], [-54.9, 0.2, -35.4]],
    [[-4.6, -1.6, 0], [-15.4, -4.4, -7.6], [-23.4, -7.8, -18], [-30.4, -10.3, -28.5], [-38.8, -11.3, -36.7]],
  ],
};

/** The way of the spine in the swing, and the place on it the near hand has. */
// (THE FORWARD RULE: the blow lands before her, so the whole scythe is turned 16 degrees toward the way she looks)
const about = (q: V3, c: V3 = [0, 0, 0]): V3 => { const a = 16 * D, x = q[0] - c[0], y = q[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), q[2]]; };
const WAY = about(norm([0.8, -0.58, -0.17])), HL: V3 = about([27, -3.4, 51.6], [-4, 0, 0]), HEAD = at3(HL, WAY, 41);
/** THE GREAT SWING AT ITS PEAK: the dead have thrown her. She flies out low after her own blade, one long line from the toes to the crown; the silk stands up behind her in a wave, their hands are still
 *  stretched after her, and before her others rise to catch her. */
export const SWING: PoseC = {
  ...STAND,
  hip: [-12, 0.6, 52], waist: [-5.4, 0.2, 59.4], chest: [1.2, 0, 65.6], neck: [7, -0.4, 72.6], head: [13.6, -1, 83.6],
  hipW: ways(-4, -34, 6), chestW: ways(14, -24, -6), headW: ways(-4, 15, 0),
  shL: [2.2, 9, 68], shR: [8, -8.4, 71], handL: HL, handR: at3(HL, WAY, 13), poleL: [-0.3, 0.8, -0.5], poleR: [0.1, -0.7, 0.4],
  legs: [[[-13.4, 4.4, 50.6], [-28.4, 8.2, 41], [-44.4, 12, 34]], [[-13.4, -3, 51], [-28, 0.4, 43], [-45.4, 5, 41]]],
  spine: [at3(HL, WAY, -8), at3(HL, WAY, 8), at3(HL, WAY, 24), HEAD], hold: 0.163, gripR: 0.43,
  torn: { round: [2, 2, 0], tongues: [[0.12, 0.13, 37, 1], [0.38, 0.13, 100, 0], [0.7, 0.09, 34, 0]], down: -9 },
  blade: [[2, 1.5, 0.5], [6, -13, -4], [5, -30, -5], [-3, -47, -2], [-17, -60, 6], [-34, -67, 18]].map((o) => add(HEAD, about(o as unknown as V3))), flat: about(norm([0.5, 0.26, 0.8])), inner: add(HEAD, about([-30, -28, 8])),
  robe: {
    top: [[5.4, -9.6, 72], [0.4, -5.4, 74.6], [-1.6, 0, 75.2], [-2.6, 5.2, 73.8], [-0.8, 10, 69.8]],
    hem: [[0, pic(70, 139, -14), 2, 0], [0.18, pic(80, 113, -10), 2, 0], [0.4, pic(130, 133, -6), 2, 5], [0.6, pic(92, 99, 0), 2, 0], [0.8, pic(134, 92, 5), 2, 5], [1, pic(62, 70, 9), 2, 0]],
    leave: [[-10, -8, 84], [-20, 0, 84], [-34, 12, 66], [-44, 26, 44], [-40, 30, 22]],
    come: [[-24, 18, 26], [-40, 34, 10], [-66, 52, 4], [-66, 54, -6], [-30, 26, -10]], folds: 6, deep: 3.6, seed: 0.3, wave: 6,
  },
  bear: [], sole: undefined, feet: [[-0.82, 0.24, -0.5], [-0.86, 0.26, -0.42]],
  gown: { mid: [[-9, 0.6, 56], [-16.6, 2.2, 49.6], [-24.4, 4.4, 44.4], [-31.6, 6.4, 40.4], [-37.6, 8, 38.4]], ahead: [6.0, 6.5, 5.6, 5.0, 5.6], behind: [6.4, 7.2, 6.2, 5.6, 6.4], side: [6.9, 7.5, 6.4, 6.0, 6.6], swirl: 40, tail: [-42, 34, 21], tailAt: 172, slit: 70, slitFrom: 0.5, slitWide: 26 },
  hair: [
    [[-3, -2.4, 3.4], [-10, -2.6, 9], [-19, 0, 11], [-30, 5, 16], [-43, 11, 15]], [[-3.6, 0, 2], [-11, 0.4, 4.4], [-21, 3.6, 4], [-32, 9, 8.6], [-46, 16, 7]], [[-3.6, 2, 0.4], [-10, 3.4, -1.6], [-19, 7, -4], [-29, 12.6, -1], [-41, 20, -4]],
    [[-3.4, -1, 2.8], [-11, -1.2, 7], [-22, 1.6, 7.4], [-34, 7, 12.6], [-49, 14, 11]], [[-4, 0.6, -0.6], [-10, 2.4, -6], [-18, 6, -11], [-27, 12, -11], [-37, 19, -16]],
  ],
  dead: [
    { x: 17, to: 14, up: 9, way: [0.24, -0.06, 1], turn: 10, curl: [0.1, 0.18, 0.28, 0.42], fan: 42, big: 1.3 }, { x: 36, to: 12, up: 25, way: [0.72, -0.5, 0.8], turn: -10, curl: [0.16, 0.2, 0.3, 0.44], fan: 40, big: 1.3 }, { x: 71, to: 7, up: 16, way: [0.3, -0.52, 1], turn: 12, curl: [0.12, 0.2, 0.32, 0.46], fan: 38, big: 1.2 },
    { x: -9, to: 16, up: 2.6, way: [0.2, 0, 1], turn: 4, curl: [0.24, 0.28, 0.36, 0.5], fan: 40, big: 1.26 },
    { x: 24, to: 1, up: 20, way: [0.5, 0.1, 0.9], turn: 0, curl: [0.3, 0.4, 0.5, 0.6], fan: 34, big: 1.15, dark: 1 }, { x: 58, to: -1, up: 26, way: [0.86, -0.4, 0.8], turn: -8, curl: [0.2, 0.3, 0.4, 0.6], fan: 36, big: 1.2, dark: 1 },
  ],
};

export function queenC(p: PoseC): { clay: Clay; stamps: Stamp[]; light: Light } {
  const c = new Clay(), M = {
    ash: c.stuff({ ramp: ASH, cuts: SEVEN, gain: 1.08, lift: 0.0, through: 0.42, whole: p.torn ? 34 : 10, least: 1 }),
    inside: c.stuff({ ramp: LINING, cuts: SEVEN, gain: 0.9, lift: 0.08, sky: 1.3, through: 0.5, whole: 9, most: 4, least: 1 }),
    black: c.stuff({ ramp: BLACK, cuts: SEVEN, gain: 0.94, lift: 0.0, through: 0.4, whole: 7, most: 4 }),
    bodice: c.stuff({ ramp: BLACK, cuts: SEVEN, gain: 0.6, lift: 0, whole: 2, most: 2, part: 0 }),
    bone: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.0, lift: 0.0, rim: 1, whole: 3 }),
    crown: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.06, lift: 0.05, rim: 1, whole: 3, bold: 1.45 }),
    // (in the swing two of its stems stand before her white robe: they lie in shade, so that one sees them there)
    crownShade: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 0.5, lift: 0.0, whole: 6, bold: 1.45, least: 1, most: 3 }),
    rib: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.0, lift: 0.1, whole: 2, bold: 1.15, part: 0, least: 2 }),
    spine: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 1.05, lift: 0.07, rim: 1, whole: 2, casts: false }),
    disc: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 0.5, lift: -0.05, whole: 2, most: 1, casts: false }),
    // (polished bone, a little clear: it is as pale from behind as from in front, so more of its light is the sky's than the sun's)
    blade: c.stuff({ ramp: BONE, cuts: SEVEN, gain: 0.9, lift: 0.3, sun: 0.22, sky: 1.5, whole: 14, casts: false, paint: (d) => (d.tag === 4 ? [6] : d.tag === 3 ? 1 : d.tag === 1 ? -1 : 0) }),
    torn: c.stuff({ ramp: ramp('#5a5478', '#938dac', '#cdc7d2', '#f1eadf', '#ffffff'), glows: true, whole: 4, paint: tornTone([0.16, 0.42, 0.68, 0.86]) }),
    cold: c.stuff({ ramp: ramp('#1d4a68', '#2b8fa6', '#55d2dc', '#b0f8f4', '#ffffff'), glows: true, whole: 4, paint: tornTone([0.1, 0.34, 0.62, 0.84]) }),
    skin: c.stuff({ ramp: SKIN, cuts: SIX, gain: 1.02, lift: 0.04, whole: 3, least: 1 }),
    // (in the swing the robe stands over her: some of the light still reaches her leg)
    legSkin: c.stuff({ ramp: SKIN, cuts: SIX, gain: 1.02, lift: p.torn ? 0.24 : 0.04, through: p.torn ? 0.8 : 0, whole: 3, least: 1 }),
    armNear: c.stuff({ ramp: SKIN, cuts: SIX, gain: 1.02, lift: 0.04, whole: 3, least: 1, casts: false }),
    hair: c.stuff({ ramp: HAIR, cuts: SIX, gain: 1.05, lift: 0.08, sun: 0.9, sky: 1.2, through: 0.3, whole: 9, rim: 1, least: 1, part: 0 }),
    dead: c.stuff({ ramp: DEAD, cuts: SIX, gain: 1.05, lift: 0.05, whole: 3, rim: 1, bold: 1.1, paint: (d) => (d.p[2] < 1.6 ? -1 : 0) }),
    deadFar: c.stuff({ ramp: DEAD, cuts: SIX, gain: 0.8, lift: -0.04, whole: 3, bold: 1.1, most: 3 }),
  };
  // (what shares one dark line: the ribs with the silk they lie on, the locks and the ring of the crown with the hair; each hand of the dead is a hand)
  c.kin = { rib: 'trunk', collar: 'trunk', breastbone: 'trunk', lock: 'hair', crown: 'hair', leg: 'leg', spine: 'scythe', blade: 'scythe' };
  const torso = body(c, M, p);
  corset(c, M, p, torso);
  legs(c, M, p);
  gown(c, M, p);
  arms(c, M, p);
  head(c, M, p);
  robe(c, M, p);
  scythe(c, M, p);
  // (the floor has broken open round each arm)
  const hem = (k: number): V3 => p.robe.hem[k][1], out = (at: V3, x: number, to: number): V3 => { const q = add(at, add(mul(PL, -x / 1.1547), mul(TO, to))); return [q[0], q[1], 0]; };
  const holes = [...p.dead.map((r) => { const w = norm(r.way), k = r.up / Math.max(0.3, w[2]), f = floorAt(r.x, r.to); return { c: [f[0] - w[0] * k, f[1] - w[1] * k, 0] as V3, r: 6.4 * (r.big ?? 1.1) }; }), ...p.bear.map((r) => ({ c: out(hem(r.hem), r.x, r.to), r: 6.2 * r.big })), ...(p.sole ? [{ c: p.sole.floor, r: 8 }] : [])].map((h, i) => ({ ...h, seed: i + 1 }));
  return { clay: c, stamps: [], light: { holes, form: { c: p.chest, r: 62, k: 0.1 }, back: { from: [0.8, -0.5, 0.35], k: 0.07 } } };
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
  const list = [[0.0, 0.04, 0.14, 46], [0.23, 0.29, 0.4, 28], [0.46, 0.53, 0.64, 9], [0.69, 0.76, 0.87, 9]] as const;
  for (const s of [1, -1]) list.forEach(([hF, hS, hB, stop], i) => {
    const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12, deg = mixn(178, stop, t), h = t < 0.5 ? mixn(hB, hS, sm(t * 2)) : mixn(hS, hF, sm(t * 2 - 1)); return on(s * deg, h + (i < 2 && t > 0.82 ? (t - 0.82) * 0.45 : 0), 0.4); });
    c.tube(`rib${i}${s}`, M.rib, pts, i < 2 ? [0.7, 0.85, 0.95, 1.0, 0.85, 0.2] : [0.7, 0.85, 0.95, 1.0, 0.95, 0.85], { n: 7, steps: 26 });
  });
  // (the uppermost runs out to her shoulders, a collar bone each side)
  for (const s of [1, -1]) c.tube(`collar${s}`, M.rib, [on(s * 8, 0.9, 0.5), on(s * 40, 0.97, 0.6), at3(lerp3(p.neck, s > 0 ? p.shL : p.shR, 0.86), p.chestW[2], 1.7, cf, 1.2)], [0.9, 1.0, 0.45], { n: 7, steps: 9 });
  c.tube('breastbone', M.rib, [on(0, 0.36, 0.2), on(0, 0.5, 0.6), on(0, 0.72, 0.6), on(0, 0.92, 0.5)], [0.25, 0.9, 1.0, 1.3], { n: 8, steps: 12 });
}

function legs(c: Clay, M: Mats, p: PoseC): void {
  p.legs.forEach(([hip, knee, ankle], i) => {
    const d = norm(sub(ankle, knee)), toe = at3(ankle, norm(p.feet?.[i] ?? add(d, [0.55, 0, -0.5])), 9), heel = at3(ankle, [-1, 0, -0.35], 1.3);
    const kn = norm(sub(knee, lerp3(hip, ankle, 0.5))), top = i ? lerp3(hip, knee, 0.72) : hip, f = grow(1.0, bent([top, lerp3(top, knee, 0.5), at3(knee, kn, 0.3), at3(lerp3(knee, ankle, 0.3), kn, -0.7), lerp3(knee, ankle, 0.68), ankle], i ? [3.0, 2.8, 2.4, 2.5, 1.7, 1.15] : [5.0, 4.0, 2.55, 2.6, 1.7, 1.15], 22), bent([heel, at3(ankle, d, 0.6), lerp3(ankle, toe, 0.55), toe], [1.0, 1.3, 1.3, 0.4], 8));
    // (the black silk of the gown ends over the thigh in one slanting line, high at the hip)
    const way = norm(sub(knee, hip)), side = p.hipW[1], silk = (q: V3): boolean => { const d = sub(q, hip), t = d[0] * way[0] + d[1] * way[1] + d[2] * way[2], o = d[0] * side[0] + d[1] * side[1] + d[2] * side[2]; return t < (p.torn ? 16 : 12.5) - 0.7 * o; };
    lay(c, `leg${i}`, M.legSkin, f, [Math.min(hip[0], ankle[0], toe[0]) - 7, Math.min(hip[1], ankle[1]) - 7, toe[2] - 2], [Math.max(hip[0], knee[0]) + 7, Math.max(hip[1], ankle[1]) + 7, hip[2] + 2], 0.5, i ? {} : { matOf: (q) => (silk(q) ? M.bodice : M.legSkin) });
  });
}

const len3 = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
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
  c.skin('gown', M.black, rows, { back: M.black });
  // (the light along each ridge, the dark along each valley: long lines that run with the silk)
  for (const l of ridge) runs(l).forEach((r) => c.line('gown', r, { add: 1 }, 1.8));
  for (const l of valley) runs(l).forEach((r) => c.line('gown', r, { add: -1 }, 2.2));
}

type Limb5 = readonly [number, number, number, number, number];
function arms(c: Clay, M: Mats, p: PoseC): void {
  const L = reach(p.shL, p.handL, 15.6, 14, p.poleL), R = reach(p.shR, p.handR, 15.6, 14.4, p.poleR), box = (f: Form, name: string, a: V3, b: V3, d: V3, cell = 0.42, m = M.skin): void => { const lo: V3 = [Math.min(a[0], b[0], d[0]) - 6, Math.min(a[1], b[1], d[1]) - 6, Math.min(a[2], b[2], d[2]) - 7], hi: V3 = [Math.max(a[0], b[0], d[0]) + 6, Math.max(a[1], b[1], d[1]) + 6, Math.max(a[2], b[2], d[2]) + 6]; lay(c, name, m, f, lo, hi, cell); };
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
  box(grow(0.7, arm(p.shL, L.mid, wrist, [2.1, 1.7, 1.3, 1.45, 0.98]), f), 'armL', p.shL, L.mid, at, 0.4, M.armNear);
}

function head(c: Clay, M: Mats, p: PoseC): void {
  const [f, l, u] = p.headW, H = (a: number, b: number, d: number): V3 => at3(p.head, f, a, l, b, u, d), W: Rot = p.headW;
  // (a long skull, cheekbones, a narrow jaw; its chin forward)
  const skull = grow(1.3, egg(H(-1.3, 0, 2.2), [4.9, 4.2, 5.0], W), egg(H(1.1, 0, -1.6), [3.2, 3.0, 4.2], W), limb(H(2.6, 0, -4.9), H(3.4, 0, -5.7), 1.15, 0.8), egg(H(2.2, 2.3, -0.6), [1.6, 1.35, 1.2], W), egg(H(2.2, -2.3, -0.6), [1.6, 1.35, 1.2], W), bent([H(3.9, 0, 1.6), H(4.9, 0, -1.2)], [0.45, 0.7]));
  lay(c, 'face', M.skin, skull, add(p.head, [-9, -8, -9]), add(p.head, [9, 8, 9]), 0.4);
  // the crown: a ring of bone round her head, and what has grown from it: thin stems forked like blackthorn, the hindmost longest, all blown a little back
  const fs: Form[] = [], shaded: Form[] = [], g = (v: V3): V3 => add(mul(f, v[0]), add(mul(l, v[1]), mul(u, v[2]))), ring = (a: number): V3 => H(Math.cos(a) * 5.5 - 1.5, Math.sin(a) * 5.1, 5.3 - Math.cos(a) * 1.1);
  const stem = (deg: number, L: number, q: number, lean: number, out: number, forks: readonly (readonly [number, number, number])[]): void => {
    const a = (deg * Math.PI) / 180, o: V3 = [Math.cos(a), Math.sin(a), 0], t: V3 = [-o[1], o[0], 0], w = norm(g([o[0] * out - lean, o[1] * out, 1])), bow = g([o[0] + 0.35, o[1], -0.1]), at = (v: number): V3 => at3(at3(ring(a), w, L * v), bow, L * 0.13 * Math.sin(v * Math.PI * 0.95));
    const to = p.torn && deg > 60 ? shaded : fs;
    to.push(bent([0, 0.2, 0.4, 0.6, 0.8, 1].map(at), [q * 1.25, q * 1.05, q, q * 0.88, q * 0.7, 0.2], 14));
    for (const [v, s, m] of forks) { const r = at(v), dn = norm(add(mul(w, 0.8), g([t[0] * s * 0.7 + o[0] * 0.3, t[1] * s * 0.7 + o[1] * 0.3, 0]))); to.push(bent([r, at3(at3(r, dn, m * 0.5), w, m * 0.04), at3(at3(r, dn, m * 0.86), w, m * 0.26)], [q * 0.85, q * 0.7, 0.18], 6)); }
  };
  // (few, far apart, no two alike: the hindmost rise highest)
  stem(-4, 12, 0.62, 0.08, 0.2, []);
  stem(38, 17, 0.68, 0.16, 0.34, [[0.56, 1, 5]]); stem(-42, 20, 0.7, 0.18, 0.36, [[0.5, -1, 6]]);
  stem(84, 25, 0.78, 0.34, 0.5, [[0.38, -1, 7.5], [0.7, 1, 5.5]]); stem(-88, 28, 0.8, 0.3, 0.46, [[0.34, -1, 8.5], [0.62, 1, 7]]);
  stem(134, 29, 0.8, 0.5, 0.46, [[0.42, 1, 8], [0.68, -1, 6]]); stem(-140, 24, 0.76, 0.42, 0.42, [[0.48, 1, 6.5]]);
  lay(c, 'crown', M.crown, grow(0.4, bent(Array.from({ length: 25 }, (_, i) => ring((i / 24) * Math.PI * 2)), [0.9, 0.9]), ...fs), add(p.head, [-34, -24, -3]), add(p.head, [12, 24, 38]), 0.4);
  if (shaded.length) lay(c, 'crown', M.crownShade, grow(0.4, ...shaded), add(p.head, [-34, -24, -3]), add(p.head, [12, 24, 38]), 0.4);
  // her hair: a cap of it, and long locks in the water, each a flat tress
  lay(c, 'hair', M.hair, cutOut(0.5, egg(H(-1.8, 0, 2.9), [5.3, 5.1, 6.5], W), egg(H(3.4, 0, -1.6), [4.4, 4.1, 7], W)), add(p.head, [-10, -8, -8]), add(p.head, [7, 8, 10]), 0.45);
  p.hair.forEach((k, i) => { const pts = curve(k.map((q) => H(...q)), 6), r = i === 5 ? [4.4, 4.9, 4.8, 4.3, 3, 0.12] : i === 6 ? [2, 3, 3.2, 2.6, 1.6, 0.12] : [2.4, 3.2, 3, 2.5, 1.5, 0.12]; c.tube(`lock${i}`, M.hair, pts, r.map((v) => v * 0.6), { ry: p.torn ? r.map((v) => v * 1.3) : r, ref: norm([0.3, 0.6, 0.7]), n: 10, steps: 30, bump: (_t, d) => 0.12 * Math.cos((d * Math.PI) / 60) }); });
}

/** The hem of her robe at `u` of its way round: a peak where a hand of the dead holds it, hanging between two of them, running free past the rest. */
function hemAt(o: PoseC['robe'], u: number): { p: V3; f: number; swag: boolean } {
  const h = o.hem, n = h.length - 1;
  let i = 0;
  while (i < n - 1 && u > h[i + 1][0]) i++;
  const f = clamp((u - h[i][0]) / (h[i + 1][0] - h[i][0])), [, A, ha, sag] = h[i], [, B, hb] = h[i + 1], chord = sub(B, A), Q = (k: number): V3 => h[k < 0 ? 0 : k > n ? n : k][1];
  const ta = ha ? chord : mul(sub(B, Q(i - 1)), 0.55), tb = hb ? chord : mul(sub(Q(i + 2), A), 0.55), g = ha && hb ? mixn(f, sm(f), 0.7) : ha ? Math.pow(f, 1.3) : hb ? 1 - Math.pow(1 - f, 1.3) : f, g2 = g * g, g3 = g2 * g;
  const q = add(add(mul(A, 2 * g3 - 3 * g2 + 1), mul(ta, g3 - 2 * g2 + g)), add(mul(B, -2 * g3 + 3 * g2), mul(tb, g3 - g2)));
  return { p: [q[0], q[1], q[2] - sag * 4 * g * (1 - g)], f, swag: ha === 1 && hb === 1 };
}
/** Her robe: lines of silk from her shoulders to the hem, each leaving the one and coming to the other its own way; long folds down it, and between two hands the hem hangs in swags. Under it, those who carry it. */
function robe(c: Clay, M: Mats, p: PoseC): void {
  const o = p.robe, N = 176, R = 84, rows: V3[][] = [], ridge = new Map<number, V3[]>(), valley = new Map<number, V3[]>(), hung = Array.from({ length: N + 1 }, (_, j) => hemAt(o, j / N));
  const put = (m: Map<number, V3[]>, k: number, i: number, q: V3): void => { let l = m.get(k); if (!l) m.set(k, (l = [])); l[i] = q; };
  const at = (u: number, v: number): V3 => {
    const a = readP(o.top, u), b = hemAt(o, u).p, t0 = readP(o.leave, u), t1 = readP(o.come, u), v2 = v * v, v3 = v2 * v, h0 = 2 * v3 - 3 * v2 + 1, h1 = v3 - 2 * v2 + v, h2 = -2 * v3 + 3 * v2, h3 = v3 - v2;
    return [a[0] * h0 + t0[0] * h1 + b[0] * h2 + t1[0] * h3, a[1] * h0 + t0[1] * h1 + b[1] * h2 + t1[1] * h3, a[2] * h0 + t0[2] * h1 + b[2] * h2 + t1[2] * h3];
  };
  for (let i = 0; i <= R; i++) {
    const v = i / R;
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const u = j / N, q = at(u, v), e = 0.008, du = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), dv = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))), n = norm(cross(du, dv)), { f, swag } = hung[j], bow = 4 * f * (1 - f);
      // (a long fold: a broad round ridge, a narrow valley; it dies into the swags, and where the silk is gathered in a hand)
      const x = u * o.folds + 0.3 * Math.sin(u * 13 + v * 2.2) + o.seed, k = Math.floor(x), g = x - k, long = (2 * Math.pow(Math.abs(Math.sin(x * Math.PI)), 0.6) - 1.2) * (0.72 + 0.28 * Math.sin(k * 2.6 + 1)), near = sm((v - 0.5) / 0.5);
      const w = ((1 - v) * 15) / (bow + 0.05), hang = swag ? 1.25 * Math.cos(w * Math.PI * 2) * Math.exp(-0.75 * w) * Math.sqrt(bow) * near : 0, deep = o.deep * Math.min(1, 0.1 + 1.5 * v) * (swag ? 1 - near * (1 - 0.35 * bow) : 1 - near * near * (1 - bow) * 0.85) * Math.min(1, 8 * u + 0.2, 6 * (1 - u) + 0.1);
      const free = o.wave ? 1 : sm((u - 0.36) / 0.12) * (1 - sm((u - 0.64) / 0.1)), wave = o.wave * sm((v - 0.15) / 0.4) * (1 - 0.7 * near * near) * Math.sin(v * 8 - u * 2.4 + 0.4);
      const z = at3(q, n, deep * long * (1 + 0.25 * free) + hang + wave);
      if (v > 0.06 && v < (swag ? 0.82 : 0.97) && u > 0.08 && u < 0.9) { if (g < 0.07) put(valley, k, i, z); if (Math.abs(g - 0.4) < 0.04) put(ridge, k, i, z); }
      return z;
    }));
  }
  c.skin('robe', M.inside, rows, { back: M.ash });
  if (!o.wave) for (const l of valley.values()) runs(l).forEach((r) => c.line('robe', r, { add: -1, to: 3 }, 3));
  if (!o.wave) for (const l of ridge.values()) runs(l).forEach((r) => c.line('robe', r, { add: 1, to: 5 }, 3));
  // (the swags: a dark line and a light one from hand to hand; the hem's own edge)
  for (let s = 0; s < o.hem.length - 1; s++) {
    if (o.hem[s][2] !== 1 || o.hem[s + 1][2] !== 1) continue;
    for (const [up, add0] of [[0.075, -1], [0.11, 1], [0.165, -1]] as const) { const l: V3[] = []; for (let k = 1; k <= 23; k++) { const f = k / 24, u = mixn(o.hem[s][0], o.hem[s + 1][0], f), v = 1 - up * 4 * f * (1 - f), i = v * R, j = Math.round(u * N), i0 = Math.floor(i); l.push(lerp3(rows[i0][j], rows[Math.min(R, i0 + 1)][j], i - i0)); } c.line('robe', l, { add: add0 }, 1.4); }
  }
  c.line('robe', rows[R], { add: 1 }, 1.4);
  p.dead.forEach((r, i) => deadHand(c, r.dark ? M.deadFar : M.dead, `dead${i}`, r, i));
  p.bear.forEach((r, i) => { const j = Math.round(o.hem[r.hem][0] * N), P = rows[R][j], a = rows[R][Math.max(0, j - 3)], b = rows[R][Math.min(N, j + 3)], inn = norm(sub(rows[R - 8][j], P)); bearer(c, M.dead, `bear${i}`, P, norm(sub(b, a)), inn, r, i); });
  // (the one she stands on: an open hand like a cup under her foot)
  if (p.sole) { const { wrist, floor } = p.sole, h = openHand({ long: 14.6, wide: 3.0, finger: 0.86, tip: 0.42 }, wrist, norm(add(U, add(mul(PL, 0.22), mul(TO, -0.1)))), norm(add(TO, mul(U, -0.3))), { curl: [0.34, 0.4, 0.4, 0.34], lift: [0, 0, 0, 0], fan: 46, thumb: 1.2, side: 1, wrist: 1.6 }); lay(c, 'dead9', M.dead, grow(0.6, bent([at3(floor, U, -4), lerp3(floor, wrist, 0.55), wrist], [2.5, 2.2, 1.6], 8), h.form), [Math.min(wrist[0], floor[0]) - 13, Math.min(wrist[1], floor[1]) - 13, 0.1], [Math.max(wrist[0], floor[0]) + 13, Math.max(wrist[1], floor[1]) + 13, wrist[2] + 17], 0.42); }
}
/** One who carries: an arm out of the floor under a corner of the hem, the hand laid over it from outside, its long fingers hooked into the silk. */
/** An arm of the dead from the floor to its wrist. A long one is no post: it has an elbow with a point of bone, off to one side (`s`), an upper arm under that and a forearm that swells and narrows over it. */
function deadArm(foot: V3, wrist: V3, big: number, s: number): Form {
  const way = norm(sub(foot, wrist)), low = at3(foot, way, 4), L = len3(foot, wrist);
  if (L < 22 * big) return bent([low, at3(lerp3(foot, wrist, 0.5), PL, s * 0.9), wrist], [1.95 * big, 1.7 * big, 1.2 * big], 7);
  const side = mul(PL, s), el = reach(foot, wrist, L * 0.44, L * 0.6, side).mid;
  return grow(0.8, bent([low, foot, el], [1.75 * big, 1.7 * big, 1.45 * big], 6), bent([el, lerp3(el, wrist, 0.3), lerp3(el, wrist, 0.7), wrist], [1.45 * big, 1.95 * big, 1.45 * big, 1.15 * big], 8), limb(el, at3(at3(el, side, 1.5 * big), way, 1.1 * big), 1.2 * big, 0.6 * big));
}
function bearer(c: Clay, m: number, name: string, at: V3, hem: V3, up: V3, r: PoseC['bear'][number], i: number): void {
  const big = r.big, out = norm(add(mul(norm(cross(up, hem)), r.inside ? -1 : 1), mul(U, 0.1))), way = turn(norm(add(lerp3(up, U, r.tall ?? 0), mul(out, 0.16))), out, r.turn);
  const wrist = at3(at3(at, up, -3.4 * big), out, 2.1 * big), h = openHand({ long: 12.4 * big, wide: 2.5 * big, finger: 0.7 * big, tip: 0.34 }, wrist, way, out, { curl: r.curl ?? [0.3, 0.24, 0.3, 0.42], lift: [3, 0, 0, 4], fan: 40, thumb: 1.15, side: i % 2 ? 1 : -1, wrist: 1.35 * big });
  const foot0 = add(at, add(mul(PL, -r.x / 1.1547), mul(TO, r.to))), foot: V3 = [foot0[0], foot0[1], 0];
  const lo: V3 = [Math.min(at[0], foot[0]) - 11, Math.min(at[1], foot[1]) - 11, 0.1], hi: V3 = [Math.max(at[0], foot[0]) + 11, Math.max(at[1], foot[1]) + 11, at[2] + 14 * big];
  lay(c, name, m, grow(0.5, deadArm(foot, wrist, big, i % 2 ? 1 : -1), h.form), lo, hi, 0.42);
}
/** A hand of the dead, out of the floor at its wrist. */
function deadHand(c: Clay, m: number, name: string, r: PoseC['dead'][number], i: number): void {
  const w = norm(r.way), big = r.big ?? 1.1, wrist = add(floorAt(r.x, r.to), [0, 0, r.up]), back = turn(TO, U, r.turn);
  const h = openHand({ long: 11.2 * big, wide: 2.42 * big, finger: 0.68 * big, tip: 0.42 }, wrist, w, back, { curl: r.curl, lift: [2, 0, 2, 4], fan: r.fan, thumb: 1.15, side: i % 2 ? 1 : -1, wrist: 1.25 * big });
  const down = (r.up + 3) / Math.max(0.3, w[2]), reachOut = Math.max(17, down * 0.8 + 6);
  lay(c, name, m, grow(0.4, deadArm(at3(wrist, w, 3 / Math.max(0.3, w[2]) - down), wrist, big, i % 2 ? 1 : -1), h.form), add(wrist, [-reachOut, -reachOut, 0.1 - r.up]), add(wrist, [17, 17, 18]), 0.42);
}

/** The spine she reaps with, and its moon. */
function scythe(c: Clay, M: Mats, p: PoseC): void {
  const N = 12, S = even(p.spine, N * 6), n = p.flat;
  c.tube('spine', M.disc, S.filter((_, i) => i % 6 === 0), [1.3, 1.5, 1.9], { n: 7, steps: 48 });
  for (let i = 0; i < N; i++) {
    const a = S[i * 6], b = S[i * 6 + 6], q = lerp3(a, b, 0.5), z = norm(sub(b, a)), up = norm(sub(U, mul(z, z[2]))), t = i / (N - 1), r = mixn(1.9, 2.7, sm(t * 1.1)), l = len3(a, b) * 0.4, hidden = Math.abs((i + 0.5) / N - p.hold) < 0.05 || (p.gripR !== undefined && Math.abs((i + 0.5) / N - p.gripR) < 0.05);
    // (a body with a waist, wide at both its ends, a gap to the next; the long process on its upper side leaning back, one to each side)
    c.tube('spine', M.spine, [at3(q, z, -l), at3(q, z, -l * 0.5), at3(q, z, l * 0.45), at3(q, z, l)], [r, r * 0.8, r * 0.8, r], { n: 10, steps: 8 });
    if (!hidden) { c.tube('spine', M.spine, [at3(q, up, r * 0.5), at3(at3(q, up, r * 1.5), z, -0.8), at3(at3(q, up, r * 2.3), z, -2.4)], [r * 0.52, r * 0.44, 0.2], { ry: [r * 0.36, r * 0.32, 0.14], ref: z, n: 7, steps: 6 }); for (const s of [1, -1]) c.tube('spine', M.spine, [at3(q, n, s * r * 0.5), at3(at3(q, n, s * r * 1.5), up, -0.9)], [r * 0.42, 0.24], { n: 6, steps: 3 }); }
  }
  // (the head of it: one great vertebra whose two horns clasp the root of the blade; the blade stands off the haft in a heel, broad in its belly, long drawn to the point)
  { const E = S[S.length - 1], z = norm(sub(E, S[S.length - 5])), d0 = norm(sub(p.blade[1], p.blade[0])); c.tube('spine', M.spine, [at3(E, z, -3), at3(E, z, -0.6), at3(E, z, 2)], [2.9, 3.8, 2.8], { n: 11, steps: 7 }); for (const s of [1, -1]) c.tube('spine', M.spine, [at3(E, n, s * 1.9), at3(at3(E, n, s * 2.3), d0, 6), at3(at3(E, n, s * 1.5), d0, 13)], [1.9, 1.4, 0.2], { n: 7, steps: 8 }); }
  const b = moon(c, 'blade', M.blade, p.blade, p.torn ? [2.0, 3.7, 4.9, 4.8, 3.3, 0.1] : [3.2, 6.2, 7.2, 6.2, 3.6, 0.1], n, p.inner, { thick: 1.6, edge: 0.3 });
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
/** HER HANDS, laid by hand where they grip or command: four fingers side by side over the spine, the back of the hand, the wrist. `at`: the place they are told from. */
const HAND_INK = { w: '#f9f5f5', l: '#e0d8e2', m: '#b8adc6', d: '#857aa2', k: '#51456f', x: '#120f2c' } as const;
const HANDS: Record<string, readonly { at: 'near' | 'far' | 'wrist'; x: number; y: number; rows: readonly string[] }[]> = {
  front: [
    { at: 'near', x: 6, y: 6, rows: [
      '........xwwl',
      '......xwwwlm',
      '...xxxwwwwlm',
      '..xwwwwwwwlm',
      '.xwwlwlwlwmk',
      '.xwdwdwdwdkx',
      '.xwdwdwdldkx',
      '.xldldldmkkx',
      '..xkxkxkxkx.'] },
    { at: 'wrist', x: 14, y: 2, rows: [
      '..............w.',
      '...........wwwwl',
      '.........wwwwwlm',
      '.......wwwwwwwlm',
      '......wwwwwwwwl.',
      '....wwwlwwlwwlm.',
      '...wwlxwwlxwlxm.',
      '..wwl.-wl-xwl-m.',
      '.wwl.-wwx.wlx-l.',
      '.wl..-wl-.wl----',
      '.l...wl-.-w-....',
      '.....w....l.....',
      '.....l..........'] },
  ],
  rear: [{ at: 'wrist', x: 4, y: 3, rows: [
    '......llll.........',
    '...llllmmmmm-------',
    '.lllmmmmmmmmddm----',
    'mmmmdddmmmdmmmddmm-',
    'ddddkkkddm-ddm--ddm',
    'kk....--dmm-ddm--dm',
    '......--.dmm-ddm-dd',
    '......--..dm--dd--k',
    '........--.d.--d...',
    '........---.-......'] }],
  side: [{ at: 'near', x: 5, y: 6, rows: [
    '.........xwwwwl',
    '......xxwwwwwlm',
    '...xxwwwwwwwwlm',
    '..xwwwwwwwwllmx',
    '.xwwlwlwlwmmxx.',
    '.xwdwdwdwdkx...',
    '.xwdwdwdwdkx...',
    '.xldldldmdkx...',
    '..xkxkxkxkx....'] }],
  swing: [
    { at: 'near', x: 5, y: 5, rows: [
      '..........xwwww',
      '.......xxwwwwww',
      '...xxwwwwwwwwll',
      '..xwwwwwwwwwlmx',
      '.xwlwlwlwlmmxx.',
      '.xwdwdwdwdkx...',
      '.xwdwdwdldkx...',
      '.xldldldmdkx...',
      '..xkxkxkxkx....'] },
    { at: 'far', x: 5, y: 7, rows: [
      '........xwwwwx',
      '.......xwwwwlx',
      '.....xwwwwwlx.',
      '...xwwwwwwlmx.',
      '..xwwwwwwlmx..',
      '.xwlwlwlwmkx..',
      '.xwdwdwdwdkx..',
      '.xwdwdwdldkx..',
      '.xldldldmkx...',
      '..xkxkxkxx....'] },
  ],
};
/** What tools/first/queen_look.ts asks for: her, for a side. */
export function build(view: string): { clay: Clay; stamps: Stamp[]; light: Light } {
  const pose = view === 'swing' ? SWING : STAND, q = queenC(pose), f = FACES[view === 'swing' ? 'front' : view], S = even(pose.spine, 40);
  if (f) q.stamps.push({ on: pose.head, x: f.x, y: f.y, rows: f.rows, ink: FACE_INK, near: 9 });
  for (const h of HANDS[view] ?? []) q.stamps.push({ on: h.at === 'near' ? S[Math.round(pose.hold * 40)] : h.at === 'far' ? S[Math.round((pose.gripR ?? 0) * 40)] : pose.handR, x: h.x, y: h.y, rows: h.rows, ink: HAND_INK, near: 9 });
  return q;
}
