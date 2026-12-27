// D, THE BURIED QUEEN: they laid her in the frozen ground in her black harness and her gold mantle, and the ground gave her back. Her legs are seen, the toes pointed, just off
// the floor; the mantle is thrown out behind her in one great wave, old gold with a border of night. Over a close black helm she wears a coronet of gold with a beast's teeth in it, and from
// behind her left temple ONE mammoth's tusk stands out of it in a socket of gold and curves up and over her, its point ahead; black hair falls from under it over the mantle. One cold light stands
// over her open hand. Her scythe stands as a real one is rested: the haft upright at her side, her hand on it beside her hip, the blade low round her feet, its point rising before her.
// Lengths as art/first/queen_solid.ts: x the way she faces, y to her left, z up; her body is 80 from sole to crown, borne 6 over the floor.
import { Clay, D, add, at3, behind, bent, block, both, clamp, cross, curve, cutOut, egg, even, fatter, grow, lay, lerp3, limb, mixn, mul, norm, ramp, reach, read, readP, sm, sub, turn, ways } from './queen_solid';
import type { Form, Light, Rot, Stamp, V3 } from './queen_solid';
import { fist, moon, openHand, tear, tornTone } from './queen_limbs';

const U: V3 = [0, 0, 1];
const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
/** A place by the picture from in front: so far to the right, so far up, so far toward the eye. */
const pic = (x: number, up: number, to = 0): V3 => { const p = add(mul(PL, -x / 1.1547), mul(TO, to)); return [p[0], p[1], up + to * 0.57735]; };

const PLATE = ramp('#07070f', '#0f1020', '#1b1d35', '#2e3254', '#4d547c', '#8791b4', '#d3dcee');
const SUIT = ramp('#07060f', '#0e0c1b', '#181529', '#262139', '#3a3352');
const GOLD = ramp('#281530', '#4f2e38', '#7c4e36', '#a5743a', '#c69850', '#e2c27c', '#f8ebc2');
const TRIM = ramp('#3d2231', '#7d4f2a', '#c28d3a', '#f1d079', '#fffbe2');
const TUSK = ramp('#251a36', '#4c3a50', '#837077', '#b8a393', '#deccaf', '#f6ebd2', '#fffef5');
const SKIN = ramp('#26203e', '#4a4169', '#7d769c', '#b2abc4', '#dcd7e2', '#f7f5f7');
const HAIR = ramp('#05050c', '#0c0c1a', '#161930', '#272d4d', '#465079', '#8088b0');
const SOUL = ramp('#0f5f80', '#14a0b8', '#22d0e0', '#8af6f0', '#f2ffff'), COLD = ramp('#0b2c4c', '#11587a', '#1f9cb4', '#6fe4ea', '#d8fffb');
const NIGHT = ramp('#100b1e', '#1f1636', '#32234f', '#4b356a', '#6b5086', '#9279a6');
const STEEL = ramp('#12132a', '#262d4a', '#414e72', '#6b7a9c', '#a0b0c8', '#dbe6f0', '#ffffff');
const HAFT = ramp('#2b2033', '#4d3e4b', '#7b6a70', '#a59590', '#cbbcab', '#ece2d0');
const SEVEN = [0.15, 0.28, 0.41, 0.55, 0.7, 0.88], SIX = [0.16, 0.31, 0.46, 0.64, 0.85], FIVE = [0.18, 0.36, 0.55, 0.78];

export interface PoseD {
  hip: V3; waist: V3; chest: V3; neck: V3; head: V3; hipW: Rot; chestW: Rot; headW: Rot;
  shL: V3; shR: V3; handR: V3; poleL: V3; poleR: V3; legs: readonly [readonly [V3, V3, V3, V3], readonly [V3, V3, V3, V3]];
  far: { way: V3; back: V3; curl: readonly number[]; lift: readonly number[]; fan: number };
  /** The haft from its butt to the blade's heel; how far down it the near hand is; the blade's middle line; the way square to it. */
  haft: readonly V3[]; hold: number; blade: readonly V3[]; flat: V3; inner: V3;
  /** Toward its point the blade turns over to this (as a real one is twisted), so that its broad side is seen from behind her too; and how broad it is along itself. */
  over?: V3; broad: readonly number[];
  /** The mantle: its top from the far shoulder to the near one; its hem; the way it leaves the one and comes to the other. */
  mantle: { top: readonly V3[]; hem: readonly V3[]; leave: readonly V3[]; come: readonly V3[]; folds: number; deep: number; seed: number; /** One great slow wave through all of it: how high. */ wave: number };
  /** In a swing: how far down the haft the far hand holds it too; what the blade has torn out of the air: the place she turned about and the way square to the turn; tongues of it: where along the blade, half as broad, how far back it is seen (degrees), whether cold. */
  gripR?: number; torn?: { about: V3; axis: V3; tongues: readonly (readonly [number, number, number, number])[] };
}
export const STAND: PoseD = {
  hip: [1.4, 0.6, 53], waist: [-0.8, 0.1, 62.6], chest: [1.8, 0, 71], neck: [0, 0, 79.4], head: [2.9, -0.2, 94.6],
  hipW: ways(-16, 2, 6), chestW: ways(16, 9, -5), headW: ways(-4, 14, 0),
  shL: [-2.4, 8.2, 76.8], shR: [2.6, -8, 78.2], handR: [30.5, -11, 72], poleL: [-0.5, 0.42, -0.5], poleR: [0, -0.35, -1],
  legs: [[[1.8, 4.4, 51], [4, 5.6, 32], [-3, 7.2, 14.4], [4.6, 7.4, 7.8]], [[1, -3.4, 52], [15.6, -5, 43.4], [9.6, -5.6, 25.6], [15.4, -5.8, 18.6]]],
  far: { way: [0.94, -0.1, 0.26], back: [0.3, 0.06, -0.95], curl: [0.16, 0.3, 0.42, 0.55], lift: [-4, 0, 2, 4], fan: 26 },
  // (THE FORWARD RULE: the point looks where she looks. The haft stands upright at her near shoulder, her hand on it beside her hip; from its foot the blade comes forward along the ground, round her)
  haft: [[-9.6, 13.2, 95], [-6.2, 14.6, 74], [-4.8, 15.9, 52], [-5.2, 18.2, 30], [-9, 21.8, 10]], hold: 0.5,
  blade: [[-10, 21.4, 8.4], [-15.6, 34, 4], [-5, 46, 2.8], [22, 47, 3], [52, 37, 5.6], [73, 27.4, 11.4], [86.6, 22.4, 20]], flat: norm([0.32, 0.32, 1]), over: norm([0.06, 0.06, 1]), broad: [2.6, 6, 7.4, 7.4, 5.4, 0.1], inner: [16, 6, 10],
  mantle: {
    top: [[1.6, -8.6, 80.4], [-4, -6, 81.8], [-6.4, 0, 82], [-5.6, 6, 81.2], [-2.6, 9.8, 79.8]],
    hem: [pic(-20, 20, -14), pic(-9, 9, -15), pic(6, 5, -16), pic(24, 1, -14), pic(45, 7, -13), pic(64, 13, -12), pic(82, 30, -12), pic(94, 50, -13)],
    leave: [[-12, -10, -26], [-16, -3, -34], [-20, 4, -32], [-28, 16, -8], [-32, 28, 40]],
    come: [[-2, -10, -22], [-6, -4, -24], [-12, 6, -26], [-20, 16, -20], [-30, 24, -10], [-28, 26, 10], [-28, 30, 18], [-14, 18, 26]], folds: 4.6, deep: 4.4, seed: 0.2, wave: 5.5,
  },
};

/** The haft's way in the swing, level and down; the place of her upper hand on it; where the blade begins. */
const WAY = norm([0.87, -0.44, -0.23]), LEVEL = norm([0.87, -0.44, 0]), GRIP: V3 = [25, 7.4, 83], HEEL = at3(GRIP, WAY, 58), SQUARE = norm(cross(U, LEVEL));
/** A place of the blade's plane: so far along the haft's level way from its heel, so far down. */
const off = (a: number, b: number): V3 => at3(at3(HEEL, LEVEL, a), U, -b);
/** THE GREAT SWING AT ITS PEAK: she comes down with it from above, her whole weight hung on the haft; the point is about to go into the ground, the mantle stands up behind her like a sail. */
export const SWING: PoseD = {
  ...STAND,
  hip: [-5, 1.4, 58], waist: [-2.4, 1, 67.2], chest: [2.8, 0.4, 75], neck: [7.8, 0, 82.4], head: [13, -0.6, 95.6],
  hipW: ways(-10, -14, 4), chestW: ways(6, -26, -3), headW: ways(-4, 12, 0),
  shL: [4.4, 9, 80.4], shR: [8, -8.4, 81.4], handR: at3(GRIP, WAY, 13), poleL: [-0.2, 0.9, 0.4], poleR: [0, -0.8, 0.6],
  legs: [[[-5, 5, 56], [-6.6, 8, 37.6], [-22, 11, 27], [-28.6, 12, 19.6]], [[-5, -2.6, 56.6], [6.4, -4, 42.4], [-3.4, -3.6, 25.6], [-4.4, -3.6, 15.4]]],
  haft: [at3(GRIP, WAY, -20), at3(GRIP, WAY, 20), HEEL], hold: 0.256, gripR: 0.423,
  blade: [off(0, -1), off(11, 3), off(19, 15), off(20, 31), off(12, 46), off(-3, 56), off(-21, 60)], flat: SQUARE, over: undefined, broad: [2.0, 4.3, 5.6, 5.5, 3.9, 0.1], inner: off(-16, 26),
  mantle: {
    top: [[8.6, -9.4, 84.6], [2.4, -6, 86.2], [0, 0, 86.6], [0.8, 6, 86], [4.2, 10.4, 84.4]],
    hem: [pic(-3, 40, -14), pic(5, 27, -15), pic(20, 23, -16), pic(38, 27, -16), pic(60, 38, -15), pic(80, 58, -14), pic(95, 86, -13), pic(98, 116, -13)],
    leave: [[-14, -10, -24], [-18, -2, -28], [-20, 6, -20], [-24, 14, 4], [-24, 18, 38]],
    come: [[-2, -8, -22], [-8, 0, -24], [-16, 8, -20], [-24, 18, -12], [-26, 24, 6], [-22, 24, 26], [-14, 18, 34], [-2, 10, 36]], folds: 4.8, deep: 4.4, seed: 0.35, wave: 7,
  },
  torn: { about: [4, 4, 80], axis: SQUARE, tongues: [[0.16, 0.11, 146, 0], [0.28, 0.065, 58, 1], [0.44, 0.12, 100, 0]] },
};

type Mats = Record<string, number>;
/** Along its hem and its two sides the mantle has a broad plain border of night, and a thin bright line inside it. */
const borderOf = (night: () => number) => (d: { u: number; w: number; v: number }): number | readonly [number, number] => {
  const e = Math.min((1 - d.u) * 64, d.u < 0.06 ? 99 : d.w * 96, d.u < 0.06 ? 99 : (1 - d.w) * 96);
  return e < 3.6 ? [d.v > 0.62 ? 4 : d.v > 0.44 ? 3 : d.v > 0.28 ? 2 : 1, night()] : e < 4.9 ? 1 : 0;
};
export function queenD(p: PoseD): { clay: Clay; stamps: Stamp[]; light: Light } {
  let night = 0;
  const c = new Clay(), hemOf = borderOf(() => night), M = {
    plate: c.stuff({ ramp: PLATE, cuts: SEVEN, gain: 1.15, lift: 0.0, steel: 0.62, rim: 2, whole: 3 }),
    helm: c.stuff({ ramp: PLATE, cuts: SEVEN, gain: 0.9, lift: -0.08, steel: 0.4, whole: 4, most: 4 }),
    suit: c.stuff({ ramp: SUIT, cuts: FIVE, gain: 0.8, lift: 0, whole: 4 }),
    gold: c.stuff({ ramp: GOLD, cuts: SEVEN, gain: 1.0, lift: 0.03, sun: 1.15, whole: 8, least: 1, paint: hemOf }),
    lining: c.stuff({ ramp: GOLD, cuts: [0.15, 0.28, 0.41, 0.56, 0.76, 1.03], gain: 1.0, lift: 0.1, sun: 1.3, sky: 1.25, through: 0.66, whole: 14, least: 1, paint: hemOf }),
    soul: c.stuff({ ramp: SOUL, glows: true, bold: 1.3, whole: 1, paint: (d) => [d.e[2] > 0.86 ? 4 : d.e[2] > 0.66 ? 3 : d.e[2] > 0.4 ? 2 : 1] }),
    torn: c.stuff({ ramp: ramp('#3c4668', '#76829e', '#b6c2d4', '#e6eef6', '#ffffff'), glows: true, whole: 4, paint: tornTone([0.16, 0.42, 0.68, 0.86]) }),
    soulwind: c.stuff({ ramp: ramp('#1d4a68', '#2b8fa6', '#55d2dc', '#b0f8f4', '#ffffff'), glows: true, whole: 4, paint: tornTone([0.1, 0.34, 0.62, 0.84]) }),
    border: c.stuff({ ramp: NIGHT, cuts: SIX, gain: 1.0, lift: 0.04 }),
    trim: c.stuff({ ramp: TRIM, cuts: FIVE, gain: 1.1, lift: 0.1, whole: 1, bold: 1.5, part: 0, least: 1 }),
    tusk: c.stuff({ ramp: TUSK, cuts: SEVEN, gain: 1.06, lift: 0.0, rim: 1, whole: 5 }),
    // (over hips and thighs the harness is duller: the light belongs to breast and shoulders)
    dull: c.stuff({ ramp: PLATE, cuts: SEVEN, gain: 0.95, lift: -0.1, steel: 0.4, rim: 1, whole: 5, most: 4 }),
    tooth: c.stuff({ ramp: TUSK, cuts: SEVEN, gain: 1.1, lift: 0.04, rim: 1, whole: 2, bold: 1.4 }),
    skin: c.stuff({ ramp: SKIN, cuts: SIX, gain: 1.02, lift: 0.04, whole: 3, least: 1 }),
    hair: c.stuff({ ramp: HAIR, cuts: SIX, gain: 0.62, lift: 0.0, whole: 4, part: 2, most: 3 }),
    // (at the peak of a blow it flashes)
    steel: c.stuff({ ramp: STEEL, cuts: SEVEN, gain: 1.0, lift: p.torn ? 0.2 : -0.06, whole: 9, paint: (d) => (d.tag === 4 ? [6] : d.tag === 1 ? -2 : d.tag === 2 ? -1 : 0) }),
    haft: c.stuff({ ramp: HAFT, cuts: SIX, gain: 1.0, lift: 0.1, through: 0.8, whole: 6, bold: 1.25, part: 0, casts: false }),
  };
  night = M.border;
  // (what shares one dark line: the harness of her trunk and legs; each arm with its plates; the helm with the coronet; the tusk with its ring; the scythe. The mane is four broad tresses)
  { const kin: Record<string, string> = { helm: 'helm', coronet: 'helm', teeth: 'helm', tuskring: 'tusk', haft: 'scythe', haftiron: 'scythe', blade: 'scythe' };
    for (const q of ['suit', 'cuirass', 'belt', 'lame', 'tasset', 'neck', 'gorget', 'gorgetrim']) kin[q] = 'trunk';
    for (const n of ['L', 'R']) { for (const q of ['leg', 'cuisse', 'greave', 'knee', 'shoe', 'garter', 'anklet']) kin[q + n] = `leg${n}`; for (const q of ['sleeve', 'rere', 'vambrace', 'couter', 'cuff', 'pauldron', 'gauntlet']) kin[q + n] = `arm${n}`; }
    for (const [k, g] of [0, 1, 0, 1, 2, 3, 3].entries()) kin[`mane${k}`] = `mane${g}`;
    c.kin = kin; }
  body(c, M, p); arms(c, M, p); head(c, M, p); mantle(c, M, p); scythe(c, M, p);
  const s = p.gripR === undefined ? soul(c, M, p) : null;
  return { clay: c, stamps: [], light: { lamps: s ? [{ ...s, r: 11, k: 1.25, hue: COLD }] : [], form: { c: p.chest, r: 66, k: 0.1 }, back: { from: [0.85, -0.4, 0.3], k: 0.08 } } };
}

/** Between two planes square to `z`: from `a` to `b` along it. */
const slab = (c: V3, z: V3, a: number, b: number): Form => { const lo = add(c, mul(z, a)), hi = add(c, mul(z, b)), A = behind(lo, mul(z, -1)), B = behind(hi, z); return (x, y, q) => Math.max(A(x, y, q), B(x, y, q)); };
const boxOf = (ps: readonly V3[], r: number): [V3, V3] => [[Math.min(...ps.map((q) => q[0])) - r, Math.min(...ps.map((q) => q[1])) - r, Math.min(...ps.map((q) => q[2])) - r], [Math.max(...ps.map((q) => q[0])) + r, Math.max(...ps.map((q) => q[1])) + r, Math.max(...ps.map((q) => q[2])) + r]];

/** Her trunk and legs, and the harness cut from their own form: each plate stands a little off her and laps the next. */
function body(c: Clay, M: Mats, p: PoseD): void {
  const [hf, hl, hu] = p.hipW, [cf, cl, cu] = p.chestW, C = (f: number, l: number, u: number): V3 => at3(p.chest, cf, f, cl, l, cu, u), H = (f: number, l: number, u: number): V3 => at3(p.hip, hf, f, hl, l, hu, u);
  const pelvis = grow(3, egg(H(-0.6, 0, 0.8), [5.7, 7.5, 6], p.hipW), egg(H(-2.6, 3.2, -1.6), [4.5, 4.1, 4.8], p.hipW), egg(H(-2.6, -3.2, -1.6), [4.5, 4.1, 4.8], p.hipW));
  const ribs = egg(C(-0.8, 0, 0.8), [4.7, 5.8, 8.2], p.chestW), waist = limb(add(p.waist, mul(hu, -2.8)), add(p.waist, mul(cu, 2.8)), 3.7, 3.8, cf, 0.88);
  const bust = [1, -1].map((s) => egg(C(2.8, s * 2.5, 0.8), [2.7, 2.7, 3.3], [norm(add(cf, mul(cl, s * 0.3))), norm(add(cl, mul(cf, -s * 0.3))), cu]));
  const yoke = grow(2.4, limb(C(-1, 0, 6), p.shL, 3.0, 2.2), limb(C(-1, 0, 6), p.shR, 3.0, 2.2)), torso = grow(1.6, grow(3.8, pelvis, waist, ribs), ...bust), all = grow(2.2, torso, yoke);
  const [lo, hi] = boxOf([p.hip, p.chest, p.neck, p.shL, p.shR], 11);
  lay(c, 'suit', M.suit, all, lo, hi, 0.6);
  // the cuirass: from her collar to her waist, a ridge down its middle
  const ridge = bent([C(4.6, 0, -4.5), C(6.2, 0, 0.5), C(4.2, 0, 6)], [0.8, 1.2, 0.8], 6), shell = both(0.5, grow(1.4, fatter(torso, 0.75), ridge), slab(p.waist, cu, -0.8, 16.2), fatter(limb(p.waist, add(p.chest, mul(cu, 7)), 9.5, 9.5), 0));
  lay(c, 'cuirass', M.plate, shell, lo, hi, 0.45);
  lay(c, 'belt', M.trim, both(0.2, fatter(grow(3.4, pelvis, waist, ribs), 1.15), slab(p.waist, hu, -1.5, -0.5)), lo, hi, 0.4);
  // three lames round her hips, each over the next
  for (const [i, [a, b, o]] of ([[-4.6, -1.6, 1.0], [-7.8, -4.2, 1.35], [-11.2, -7.2, 1.7]] as const).entries()) lay(c, `lame${i}`, M.dull, both(0.4, fatter(grow(3.4, pelvis, waist, ribs), o), slab(p.waist, hu, a, b)), lo, hi, 0.45);
  // two long tassets over the thighs, drawn to points
  for (const s of [1, -1]) {
    const [h, k] = p.legs[s > 0 ? 0 : 1], t0 = H(2.6, s * 5.0, -1), way = norm(sub(k, h)), out = norm(add(mul(hf, 0.62), mul(hl, s * 0.78)));
    lay(c, `tasset${s}`, M.dull, bent([t0, at3(at3(t0, way, 6), out, 1.6), at3(at3(t0, way, 13), out, 1.6), at3(at3(t0, way, 19), out, 0.6)], [3.6, 4.1, 3.0, 0.3], 9, out, 0.3), ...boxOf([t0, at3(t0, way, 19)], 6), 0.42);
  }
  // her legs, and their plates
  p.legs.forEach(([h, k, a, t], i) => {
    const n = i ? 'R' : 'L', kn = norm(sub(k, lerp3(h, a, 0.5))), leg = grow(1.3, bent([h, lerp3(h, k, 0.45), k], [5.3, 4.5, 3], 6), bent([k, at3(lerp3(k, a, 0.32), kn, -0.8), lerp3(k, a, 0.72), a], [2.9, 3.0, 2.0, 1.4], 8)), foot = grow(0.8, bent([at3(a, kn, -1.0), a, lerp3(a, t, 0.5), t], [1.2, 1.7, 1.5, 0.35], 7)), [l0, h0] = boxOf([h, k, a, t], 7);
    lay(c, `leg${n}`, M.suit, leg, l0, h0, 0.55);
    const th = norm(sub(k, h)), sh = norm(sub(a, k));
    lay(c, `cuisse${n}`, M.dull, both(0.4, fatter(leg, 0.7), slab(h, th, 7, len3(h, k) - 2.6)), l0, h0, 0.45);
    lay(c, `greave${n}`, M.plate, both(0.4, fatter(leg, 0.65), slab(k, sh, 3.0, len3(k, a) - 0.4)), l0, h0, 0.42);
    // (the knee: a cop with a point; the shoe drawn to its toe)
    lay(c, `knee${n}`, M.plate, grow(0.8, egg(at3(k, kn, 0.9), [3.0, 3.4, 3.2], [kn, norm(cross(U, kn)), U]), limb(at3(k, kn, 3.0, U, 0.6), at3(k, kn, 5.0, U, 2.6), 1.2, 0.15)), ...boxOf([k], 8), 0.4);
    lay(c, `shoe${n}`, M.dull, fatter(foot, 0.35), ...boxOf([a, t], 5), 0.38);
    lay(c, `garter${n}`, M.trim, both(0.2, fatter(leg, 1.15), slab(h, th, 6.4, 7.4)), l0, h0, 0.4);
    lay(c, `anklet${n}`, M.trim, both(0.2, fatter(leg, 0.95), slab(k, sh, len3(k, a) - 1.3, len3(k, a) - 0.4)), l0, h0, 0.36);
  });
  // the gorget: a collar of plate that lifts her chin
  const neck = limb(add(p.neck, mul(cu, -2)), lerp3(p.neck, p.head, 0.6), 2.5, 2.0);
  lay(c, 'neck', M.skin, neck, ...boxOf([p.neck, p.head], 5), 0.45);
  lay(c, 'gorget', M.plate, both(0.5, grow(1.8, fatter(neck, 1.0), egg(at3(p.neck, cu, -1.8), [5.4, 6.8, 2.8], p.chestW)), slab(p.neck, cu, -4, 4.2)), ...boxOf([p.neck], 11), 0.42);
  lay(c, 'gorgetrim', M.trim, both(0.2, fatter(neck, 1.35), slab(p.neck, cu, 3.7, 4.7)), ...boxOf([p.neck], 9), 0.36);
}
const len3 = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function arms(c: Clay, M: Mats, p: PoseD): void {
  const S = even(p.haft, 60), i = Math.round(p.hold * 60), at = S[i], way = norm(sub(S[i + 1], S[i - 1]));
  const R = reach(p.shR, p.handR, 15.4, 14.2, p.poleR), L = reach(p.shL, at3(at, norm(sub(p.shL, at)), 3.2), 15.4, 14.2, p.poleL), look = { long: 10.6, wide: 2.2, finger: 0.72, tip: 0.22 };
  for (const [n, sh, A] of [['R', p.shR, R], ['L', p.shL, L]] as const) {
    const s = n === 'L' ? 1 : -1, ua = norm(sub(A.mid, sh)), fa = norm(sub(A.end, A.mid)), arm = grow(1, bent([sh, lerp3(sh, A.mid, 0.45), A.mid], [2.6, 2.1, 1.7], 6), bent([A.mid, lerp3(A.mid, A.end, 0.3), A.end], [1.7, 1.9, 1.3], 7)), [l0, h0] = boxOf([sh, A.mid, A.end], 5);
    lay(c, `sleeve${n}`, M.suit, arm, l0, h0, 0.5);
    lay(c, `rere${n}`, M.plate, both(0.3, fatter(arm, 0.6), slab(sh, ua, 6.5, 13)), l0, h0, 0.42);
    // (the forearm: a flared tube of plate, a fin of it back past the elbow)
    lay(c, `vambrace${n}`, M.plate, both(0.3, fatter(arm, 0.75), slab(A.mid, fa, 2.4, 13.4)), l0, h0, 0.4);
    const el = norm(sub(A.mid, lerp3(sh, A.end, 0.5)));
    lay(c, `couter${n}`, M.plate, grow(0.8, egg(A.mid, [2.6, 2.6, 2.6]), limb(at3(A.mid, el, 1.2), at3(at3(A.mid, el, 4.4), U, 0.4), 1.3, 0.15)), ...boxOf([A.mid], 7), 0.4);
    lay(c, `cuff${n}`, M.trim, both(0.2, fatter(arm, 1.15), slab(A.mid, fa, 12.6, 13.6)), l0, h0, 0.36);
    // (the shoulder: three long blades of plate that sweep out and back from her collar, each under the last, their points free)
    const [cf, cl, cu] = p.chestW, out = mul(cl, s), base = at3(at3(sh, out, -3.6), cu, 2.6, cf, 0.4);
    for (const [j, [drop, long, wide, rise, back]] of ([[0, 14.2, 4.4, 0.34, 0.3], [2.9, 12, 4.3, 0.02, 0.18], [5.8, 9.4, 3.9, -0.42, 0.06]] as const).entries()) {
      const r0 = at3(base, cu, -drop, out, j * 1.1), d = norm(add(add(out, mul(cu, rise)), mul(cf, -back))), nn = norm(sub(add(mul(cu, 1 - j * 0.3), mul(out, 0.34 + j * 0.42)), mul(d, 0.2)));
      const pts = [r0, at3(r0, d, long * 0.34, nn, 1.5), at3(r0, d, long * 0.68, nn, 1.3), at3(r0, d, long)], bx = boxOf(pts, 6);
      lay(c, `pauldron${n}${j}`, M.plate, bent(pts, [wide * 0.86, wide, wide * 0.72, 0.2], 10, nn, 0.3), ...bx, 0.4);
      c.line(`pauldron${n}${j}`, curve([at3(pts[0], cf, wide * 0.8), at3(pts[1], cf, wide * 0.94), at3(pts[2], cf, wide * 0.66), pts[3]], 8), { ink: M.trim, tone: 3 }, 2.4);
    }
  }
  if (p.gripR === undefined) {
    const h = openHand(look, R.end, p.far.way, p.far.back, { curl: p.far.curl, lift: p.far.lift, fan: p.far.fan, thumb: 0.9, side: -1, wrist: 1.3 });
    lay(c, 'gauntletR', M.plate, h.form, ...boxOf([R.end], 13), 0.38);
  } else {
    const k = Math.round(p.gripR * 60), g = S[k], z = norm(sub(S[k + 1], S[k - 1]));
    lay(c, 'gauntletR', M.plate, fist({ ...look, wide: 2.3 }, g, z, norm(add(sub(R.mid, g), [4, 4, 4])), R.end, 1.3, 1), ...boxOf([g], 9), 0.38);
  }
  lay(c, 'gauntletL', M.plate, fist({ ...look, wide: 2.3 }, at, mul(way, -1), norm(add(sub(L.mid, at), [0, 6, 4])), L.end, 1.3, -1), ...boxOf([at], 9), 0.38);
}

/** Her head, black hair close to it, and the tusk. */
function head(c: Clay, M: Mats, p: PoseD): void {
  const W = p.headW, [f, l, u] = W, H = (a: number, b: number, d: number): V3 => at3(p.head, f, a, l, b, u, d);
  const skull = grow(1.3, egg(H(-1.3, 0, 2.2), [4.9, 4.2, 5.0], W), egg(H(1.1, 0, -1.6), [3.2, 3.0, 4.2], W), limb(H(2.6, 0, -4.9), H(3.4, 0, -5.7), 1.2, 0.85), egg(H(2.2, 2.3, -0.6), [1.6, 1.35, 1.2], W), egg(H(2.2, -2.3, -0.6), [1.6, 1.35, 1.2], W), bent([H(3.9, 0, 1.6), H(4.9, 0, -1.2)], [0.45, 0.7]));
  lay(c, 'face', M.skin, skull, add(p.head, [-9, -8, -9]), add(p.head, [9, 8, 9]), 0.4);
  lay(c, 'hair', M.hair, cutOut(0.4, egg(H(-1.9, 0, 0.8), [5.1, 4.8, 6.4], W), egg(H(4.4, 0, -1.8), [4.8, 4.0, 6.4], W)), add(p.head, [-10, -8, -9]), add(p.head, [7, 8, 9]), 0.45);
  // (a close helm of black plate: a sharp ridge from brow to nape, a peak between the eyes, cheek pieces drawn to points, open over the face)
  const shell = cutOut(0.35, egg(H(-1.9, 0, 2.5), [6.3, 5.4, 6.0], W), egg(H(-1.5, 0, 2.0), [5.1, 4.6, 5.4], W), egg(H(4.7, 0, -2.4), [5.0, 3.85, 6.5], W), block(H(-1, 0, -8.8), [9, 9, 5], W, 1.5));
  const helm = grow(0.7, shell, bent([H(4.6, 0, 3.0), H(4.2, 0, 6.0), H(1.8, 0, 8.6), H(-3, 0, 9.4), H(-7.4, 0, 7.4), H(-9.4, 0, 2.6)], [0.25, 0.9, 1.1, 1.2, 1.0, 0.3], 14, l, 0.5), ...[1, -1].map((s) => bent([H(1.4, s * 4.9, 0.8), H(2.4, s * 4.6, -2.8), H(3.6, s * 3.3, -6.8)], [2.0, 1.4, 0.2], 6, norm(add(mul(l, s), mul(f, 0.3))), 0.4)));
  lay(c, 'helm', M.helm, helm, add(p.head, [-13, -9, -10]), add(p.head, [9, 9, 13]), 0.38);
  // (the coronet round it: a band of gold and the teeth of some beast set in it, points up, the hindmost longest)
  { const ringAt = (deg: number, o: number, up: number): V3 => { const a = deg * D; return H(-1.9 + Math.cos(a) * (6.1 + o), Math.sin(a) * (5.3 + o), 5.3 - 1.5 * Math.cos(a) + up); }, band = Array.from({ length: 37 }, (_, i) => ringAt(i * 10, 0.25, 0));
    c.tube('coronet', M.trim, band, [0.8, 0.8], { n: 7, steps: 60, ref: u, caps: false });
    for (let i = 0; i < 10; i++) { if (i === 3 || i === 4) continue; /* (there the tusk stands) */ const deg = i * 36, k = 0.5 - 0.5 * Math.cos(deg * D), long = (i % 2 ? 7 : 12.5) + 4 * k; lay(c, 'teeth', M.tooth, bent([ringAt(deg, 0.2, -0.2), ringAt(deg, 1.5, long * 0.45), ringAt(deg, 2.2, long)], [i % 2 ? 1.6 : 2.2, i % 2 ? 0.95 : 1.4, 0.08], 6), ...boxOf([ringAt(deg, 0, 0), ringAt(deg, 2.2, long)], 3), 0.36); } }
  // THE TUSK: out of the helm behind her left temple, up and over her, its tip ahead. Rings of age toward its root, long cracks along it
  const T: V3[] = [H(-4.6, 2.2, 3.4), H(-6.8, 5.8, 6.4), H(-9.4, 9.4, 11.6), H(-11.6, 12, 19), H(-11.4, 11.2, 28), H(-6.8, 7.4, 35.8), H(1.0, 1.8, 39.4), H(8.8, -4.2, 37.6), H(14.6, -8.8, 31.6)];
  const rr = [3.6, 3.9, 4.1, 4.05, 3.7, 3.1, 2.3, 1.3, 0.12], E = even(T, 240);
  const R0 = E.map((q, i) => { const k = i / 240, z = norm(sub(E[Math.min(240, i + 1)], E[Math.max(0, i - 1)])), x = norm(cross(z, TO)), y = cross(z, x), ring = k > 0.16 && k < 0.5 ? 0.09 * Math.max(0, Math.sin(k * 170)) * (1 - Math.abs(k - 0.33) / 0.17) : 0, r = Math.max(0.05, read(rr, k)) * (1 + ring); return Array.from({ length: 16 }, (_, j) => { const g = (j / 16) * Math.PI * 2; return at3(q, x, Math.cos(g) * r, y, Math.sin(g) * r); }); });
  c.skin('tusk', M.tusk, R0, { closed: true });
  for (const [i0, i1, ang] of [[78, 134, 60], [112, 172, 115], [58, 96, 150]] as const) { const pts: V3[] = []; for (let i = i0; i <= i1; i += 3) { const z = norm(sub(E[i + 1], E[i - 1])), x = norm(cross(z, TO)), y = cross(z, x), r = read(rr, i / 240) + 0.1, q = ((ang + 14 * Math.sin(i * 0.13)) * Math.PI) / 180; pts.push(at3(E[i], x, Math.cos(q) * r, y, Math.sin(q) * r)); } c.line('tusk', pts, { add: -1 }, 1.6); }
  // (where it leaves the helm: a socket of gold, hammered round it)
  { const i = 38, z = norm(sub(E[i + 1], E[i - 1])), r = read(rr, i / 240) + 0.45; c.tube('tuskring', M.trim, [at3(E[i], z, -1.6), at3(E[i], z, -0.6), at3(E[i], z, 1.4)], [r * 0.92, r * 1.08, r], { n: 16, steps: 4 }); }
}

/** The mantle: lines from the shoulders to the hem, each leaving the one and coming to the other its own way; ridges and valleys along them. */
function mantle(c: Clay, M: Mats, p: PoseD): void {
  const o = p.mantle, N = 132, R = 72, rows: V3[][] = [];
  const at = (u: number, v: number): V3 => {
    const a = readP(o.top, u), b = readP(o.hem, u), t0 = mul(readP(o.leave, u), 1.6), t1 = mul(readP(o.come, u), 1.5), v2 = v * v, v3 = v2 * v;
    const h0 = 2 * v3 - 3 * v2 + 1, h1 = v3 - 2 * v2 + v, h2 = -2 * v3 + 3 * v2, h3 = v3 - v2;
    return [a[0] * h0 + t0[0] * h1 + b[0] * h2 + t1[0] * h3, a[1] * h0 + t0[1] * h1 + b[1] * h2 + t1[1] * h3, a[2] * h0 + t0[2] * h1 + b[2] * h2 + t1[2] * h3];
  };
  for (let i = 0; i <= R; i++) {
    const v = i / R;
    rows.push(Array.from({ length: N + 1 }, (_, j) => {
      const u = j / N, q = at(u, v), e = 0.012, du = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), dv = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))), n = norm(cross(du, dv));
      const x = (u * o.folds + 0.42 * Math.sin(u * 7.4 + v * 2.6 + 0.8) + 0.5 * v * v + o.seed) * Math.PI, k = Math.floor(x / Math.PI), f = (2 * Math.pow(Math.abs(Math.sin(x)), 0.62) - 1.25) * (0.7 + 0.3 * Math.sin(k * 2.6 + 1)), deep = o.deep * (0.12 + 0.88 * Math.pow(v, 0.8)) * Math.min(1, 6 * u + 0.3, 6 * (1 - u) + 0.3);
      const wave = o.wave * Math.sin(v * 5.2 - u * 3.4 + 0.6) * sm(v * 1.6) * sm((u - 0.22) * 2.2);
      return at3(q, n, -deep * f + wave, U, 1.2 * v * Math.sin(k * 3.1));
    }));
  }
  c.skin('mantle', M.lining, rows, { back: M.gold, uv: (i, j) => [i / R, j / N] });
  // (her hair: black, from under the whole hind edge of the helm down over the mantle, seven waved locks that end in points at their own lengths; it lies on the highest of the folds, never in one)
  const way = (u: number, v: number): V3 => { const e = 0.012; return norm(cross(sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))))); }, outer = way(0.5, 0.12)[0] > 0 ? -1 : 1;
  const lies = (v: number, dots: number): V3 => { const u = 0.5 + 0.1 * v + (0.8 * dots) / len3(at(0.1, v), at(0.9, v)); return at3(at(u, v), way(u, v), o.wave * Math.sin(v * 5.2 - u * 3.4 + 0.6) * sm(v * 1.6) * sm((u - 0.22) * 2.2) + outer * ((outer > 0 ? 1.25 : 0.75) * o.deep * (0.12 + 0.88 * Math.pow(v, 0.8)) + 1.5)); };
  const [hf, hl, hu] = p.headW;
  for (const [k, [root, end, long, r, sway]] of ([[-5.4, -10, 0.34, 2.2, 0.4], [5.4, 11, 0.32, 2.2, 2.2], [-3.4, -6.4, 0.5, 2.6, 1.2], [3.6, 7.6, 0.46, 2.6, 3.4], [-1.6, -2.6, 0.66, 2.8, 2.4], [1.8, 3.8, 0.6, 2.8, 0.2], [0, 0.4, 0.5, 3, 1.6]] as const).entries()) {
    const side = Math.abs(root) / 5.4, nape = at3(p.head, hf, -6.4 + 3.4 * side * side, hl, root * 0.82, hu, 0.6), back = at3(p.head, hf, -7.4 + 3 * side * side, hl, root, hu, -6.4);
    const wave = (v: number): V3 => { const t = clamp((v - 0.1) / (long - 0.1)); return lies(v, root + (end - root) * t + 1.7 * (0.3 + t) * Math.sin(t * 5.4 + sway)); };
    const q = curve([nape, back, add(lerp3(back, wave(0.1), 0.62), [-1.6, 0, 0.8]), wave(0.12), ...[0.25, 0.5, 0.75, 1].map((t) => wave(0.12 + (long - 0.12) * t))], 5);
    c.tube(`mane${k}`, M.hair, q, [1.2, 1.4, 1.5, 1.4, 1.1, 0.1], { ry: [r * 0.8, r * 0.9, r, r * 0.95, r * 0.7, 0.12], ref: [1, 0, 0.3], n: 10, steps: 40 });
    // (a sheen where they turn over her back, and a strand or two that catch the light further down)
    for (const [a, b, tone] of ([[[0.36, 0.7, 4]], [[0.32, 0.56, 4]], [[0.28, 0.5, 4], [0.66, 0.86, 4]], [[0.3, 0.52, 4]], [[0.24, 0.42, 4], [0.5, 0.8, 4]], [[0.2, 0.36, 5], [0.58, 0.8, 4]], [[0.2, 0.34, 5], [0.44, 0.62, 4]]] as const)[k])
      c.line(`mane${k}`, q.slice(Math.round(a * q.length), Math.round(b * q.length)).map((w, i, all) => at3(w, hl, r * 0.42 * Math.cos((i / all.length) * 3 + sway))), { tone }, 2.6);
  }
}

function scythe(c: Clay, M: Mats, p: PoseD): void {
  const h = even(p.haft, 40);
  c.tube('haft', M.haft, h, [1.05, 1.15, 1.2, 1.25, 1.4], { n: 8, steps: 44 });
  for (const [a, b] of [[0, 0.03], [0.36, 0.385], [0.47, 0.495], [0.9, 1]] as const) { const q = even(h, 100), i = Math.round(a * 100), j = Math.max(i + 1, Math.round(b * 100)); c.tube('haftiron', b === 1 ? M.steel : M.trim, [q[i], q[j]], [1.75, 1.75], { n: 9, steps: 3 }); }
  const over = p.over, b = moon(c, 'blade', M.steel, p.blade, p.broad, over ? (k) => norm(lerp3(p.flat, over, sm((k - 0.4) / 0.4))) : p.flat, p.inner, { thick: 1.3, edge: 0.34, seam: 0.82 });
  c.line('blade', b.edge.slice(1), { tone: 6 }, 2.2);
  // (what the blade has torn out of the air: tongues along the way it came, broad at the steel, each gone at its own time)
  const o = p.torn;
  if (o) o.tongues.forEach(([on, half, far, cold], k) => tear(c, `torn${k}`, cold ? M.soulwind : M.torn, (m, a) => at3(add(o.about, turn(sub(readP(p.blade, clamp(m)), o.about), o.axis, -a)), o.axis, k * 0.8 + 0.4), { on, half, far, drift: [0.12, 0, 0.05][k], seed: k + 1 }));
}
/** The one cold light that stands over her open hand: whom she calls, comes. */
function soul(c: Clay, M: Mats, p: PoseD): { a: V3; b: V3 } {
  const w = norm(p.far.way), b0 = add(at3(p.handR, w, 7.4), [0, 0, 4.4]), P = (x: number, u: number, t = 0): V3 => at3(at3(b0, PL, -x / 1.1547), TO, t, U, u);
  const f = grow(1.4, bent([P(0, 0), P(0.7, 2.6), P(0.2, 6.2), P(-1.2, 9.6), P(-0.4, 13.4)], [1.7, 2.7, 2.1, 1.1, 0.1], 12), bent([P(-1.4, 1.6), P(-2.6, 4.4), P(-2.4, 7)], [1.3, 0.9, 0.1], 6));
  lay(c, 'soul', M.soul, f, ...boxOf([P(0, 0), P(0, 14)], 5), 0.36);
  for (const [x, u, r] of [[1.8, 15.4, 0.8], [-3.2, 12, 0.7]] as const) lay(c, 'soul', M.soul, bent([P(x, u), P(x + 0.3, u + 2)], [r, 0.2], 2), ...boxOf([P(x, u), P(x, u + 2)], 2), 0.3);
  return { a: P(0, 1), b: P(0, 7) };
}
/** HER FACE, laid by hand for each side it is seen from: in the helm's shade to the cheekbones, a rim of gold round it, the eyes two thin cold lights. */
const FACE_INK = { w: '#f7f5f7', l: '#dcd7e2', m: '#b2abc4', d: '#7d769c', k: '#4a4169', x: '#26203e', C: '#d8fffb', c: '#3fdbe6', g: '#f1d079', G: '#c28d3a', b: '#0f1020', B: '#2e3254' } as const;
const FACES: Record<string, { x: number; y: number; rows: readonly string[] }> = {
  front: { x: 6, y: 3, rows: [
    '.dkkkkkkkb',
    '.mdkkkkkkgb',
    '.lmdkxxxxkgb',
    '.mkkkxxxcCxgb',
    '.xCcmxCCcxkgb',
    '.lkxwkkkkmkgb',
    '.wldwkmmdkkgb',
    '.wlwwmlldkGb',
    '..wwlmlmdkGb',
    '..mkkllmkGb.',
    '..lllllmkGb.',
    '..xxxllkGb..',
    '...lllmkb...',
    '...wlmkb....',
    '....kkk.....'] },
  side: { x: 10, y: 1, rows: [
    '....dkkkkkb',
    '...ldkkkkgb',
    '...wmdkkkkgb',
    '...lkxxxxkgb',
    '...xCCcxxkGb',
    '..wmkkkkkkGb',
    '..wwlmmddkGb',
    '.wwwllmmdkGb',
    '..mkllllkGb.',
    '...mllmmkGb.',
    '...xxkllkGb.',
    '...lllmkkb..',
    '....wlmkb...',
    '.....kkb....'] },
};
/** HER GAUNTLETS, laid by hand where they grip: four plated fingers side by side over the haft, a stud of gold on each knuckle. `at`: which hand's place they are told from (`wrist`: the far one's, open). */
const HAND_INK = { b: '#0f1020', B: '#1b1d35', h: '#2e3254', m: '#4d547c', s: '#8791b4', S: '#d3dcee', g: '#f1d079', x: '#120f2c', c: '#3f9fb4', l: '#8fc6d2', C: '#d3f8f6' } as const;
const HANDS: Record<string, readonly { at: 'near' | 'far' | 'wrist'; x: number; y: number; rows: readonly string[] }[]> = {
  front: [{ at: 'near', x: 7, y: 5, rows: [
    '..xhhhx.....',
    '..hmssmx....',
    '.xhmsSsmx...',
    '..xBhhhhBx..',
    '..xgmssmhBx.',
    '...xBhhhhBx.',
    '...xgmssmhBx',
    '....xBhhhBBx',
    '....xgmsmhBx',
    '.....xxxxxx.'] },
  // (the open one: the light stands in its palm, a finger on this side of it, the thumb on that)
  { at: 'wrist', x: 13, y: 5, rows: [
    '.xx.............',
    'xsmx............',
    'xsmx........xx..',
    'xhsmx.......Clx.',
    '.xhsmx.....cClmx',
    '.xhmssmcccccCll.',
    '..xhmmssscccClm.',
    '...xBhmmmmmmhh..',
    '....xxBBhhBBxx..'] }],
  side: [{ at: 'near', x: 6, y: 5, rows: [
    '..xhmmx.....',
    '.xhmssmhx...',
    '.xhmsSssmx..',
    '..xhmhhhBx..',
    '..xgsssmhBx.',
    '..xhmhhhhBx.',
    '..xgsssmhBx.',
    '..xBhhhhBBx.',
    '...xgmsmhBx.',
    '...xxxxxxx..'] }],
  swing: [
    { at: 'near', x: 5, y: 5, rows: [
      '....xhhmmx.',
      '..xhmssSsmx',
      '.xhgmgmgmgx',
      '.xshshshmhx',
      '.xshshshmBx',
      '.xmhmhmhhBx',
      '.xhBhBhBBBx',
      '..xxxxxxxx.'] },
    { at: 'far', x: 6, y: 5, rows: [
      '.....xhmsmx.',
      '...xhmssSsmx',
      '..xhgmgmgmgx',
      '.xshshshmhx.',
      '.xshshshmBx.',
      '.xmhmhmhhBx.',
      '.xhBhBhBBBx.',
      '..xxxxxxxx..'] },
  ],
};
/** What tools/first/queen_look.ts asks for: her, for a side. */
export function build(view: string): { clay: Clay; stamps: Stamp[]; light: Light } {
  const pose = view === 'swing' ? SWING : STAND, q = queenD(pose), f = FACES[view === 'swing' ? 'front' : view], h0 = even(pose.haft, 60);
  if (f) q.stamps.push({ on: pose.head, x: f.x, y: f.y, rows: f.rows, ink: FACE_INK, near: 9 });
  for (const h of HANDS[view] ?? []) q.stamps.push({ on: h.at === 'wrist' ? pose.handR : h0[Math.round((h.at === 'near' ? pose.hold : pose.gripR ?? 0) * 60)], x: h.x, y: h.y, rows: h.rows, ink: HAND_INK, near: 9 });
  return q;
}
