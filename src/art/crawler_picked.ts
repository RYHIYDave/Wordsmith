// THE CLIFF CRAWLER AS PICKED (floor 7; behind MOUNTAIN_TWO_ANEW, in place of the centipede). HIS PICKS ARE THE DESIGN: “Low, many-legged beast on the cliff
// face”; “Waist-high and wide, fun to smash”; “Its many legs, splayed low on the rock”; “Wild and skittering, never still”; “It curls up, and its shell cracks
// open”; “Not a cute or friendly creature”; and of a dull grey one: “These creatures have no pizzazz”. THE BODY IS OCTOBER'S (ledge_crawlers.ts): its shell, its
// head, its two jaw horns, its six legs and its feet, at October's poses. HERE IS ONLY THE PAINT (picked_paint.ts): a violet shell in plates that lie one
// over the next, each with its worn pale hem; a row of bone-tipped spines; legs of a darker, bluer horn with collars at their joints; bone claws.
import { HIP_OFF } from './ledge_crawlers';
import type { CrPose } from './ledge_crawlers';
import { Figure, c01, fbm, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const INKS = {
  ink: Array.from({ length: 7 }, () => [16, 10, 38] as const),
  shell: [[28, 14, 58], [48, 24, 92], [74, 36, 134], [106, 54, 178], [142, 86, 212], [182, 134, 234], [226, 196, 250]],
  hem: [[42, 20, 70], [70, 36, 108], [104, 60, 146], [142, 94, 180], [180, 138, 206], [214, 182, 226], [244, 224, 246]],
  under: [[16, 11, 36], [26, 18, 54], [38, 27, 74], [54, 40, 96], [74, 58, 118], [100, 82, 144], [136, 118, 174]],
  leg: [[20, 15, 48], [34, 26, 78], [52, 41, 112], [76, 62, 146], [106, 90, 176], [146, 130, 204], [198, 186, 230]],
  bone: [[62, 46, 72], [98, 78, 94], [140, 116, 118], [182, 158, 142], [216, 196, 168], [240, 226, 198], [255, 250, 232]],
  deep: [[12, 7, 28], [18, 11, 36], [28, 16, 48], [42, 24, 62], [60, 34, 78], [84, 50, 96], [114, 74, 120]],
  flesh: [[62, 24, 62], [98, 38, 80], [140, 60, 98], [182, 92, 118], [214, 134, 142], [238, 180, 174], [252, 222, 206]],
  flame: [[96, 14, 58], [178, 28, 88], [240, 66, 120], [255, 134, 92], [255, 192, 84], [255, 230, 146], [255, 252, 228]],
  wet: [[150, 118, 206], [172, 142, 220], [192, 166, 230], [208, 188, 238], [222, 206, 244], [236, 226, 250], [250, 246, 255]],
} as const;
export const LIST = listOf(INKS);
export const inkOf = LIST.ink;
const SEAM = inkOf('ink', 0), TAU = Math.PI * 2;
export const CANVAS = { w: 270, h: 200, ax: 135, ay: 135 } as const;
export const VIEWS: readonly PaintView[] = ['front', 'rear', 'frontL', 'rearL'];
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** A pose of October's; and rolled over (thrown), in turns about its own length. */
export type Beast = CrPose & { roll?: number };
/** Where its plates end, front to back, along the shell (-1 its tail end, 1 its front). */
const PLATES = [1.01, 0.62, 0.24, -0.14, -0.5, -0.8, -1.01];
/** Which plate `x` lies in, and how far back over it (0 its front, 1 its hem). The hems bow back in the middle. */
const plateAt = (x: number, y: number): { i: number; k: number } => {
  const q = x + 0.13 * y * y - 0.05;
  let i = 0;
  while (i < PLATES.length - 2 && q < PLATES[i + 1]) i++;
  return { i, k: c01((PLATES[i] - q) / (PLATES[i] - PLATES[i + 1])) };
};
export function paintCrawler(P: Beast, side: number): Painted & { eyes: { p: readonly [number, number]; k: number }[] } {
  const st = stage(VIEWS[side], CANVAS.ax, CANVAS.ay, CANVAS), F = new Figure(), a0 = (P.roll ?? 0) * TAU, ca = Math.cos(a0), sa = Math.sin(a0);
  const T = (p: V3): V3 => (a0 ? [p[0], p[1] * ca - (p[2] - P.z) * sa, p[1] * sa + (p[2] - P.z) * ca + P.z] : p), V = (v: V3): V3 => (a0 ? [v[0], v[1] * ca - v[2] * sa, v[1] * sa + v[2] * ca] : v);
  const bx = P.x, bz = P.z, sq = P.squash, stre = P.stretch ?? 0, crack = P.crack;
  // ITS SHELL
  const ax = 21 * (1 + 0.1 * stre), ay = 18 * (1 + 0.08 * sq) * (1 - 0.05 * stre), az = 11 * (1 - 0.25 * sq), C: V3 = [1 + bx, 0, bz];
  const jagAt = (x: number): number => 0.17 * Math.sin(3 * x + 1) + 0.07 * (h3(Math.floor(x * 9 + 40), 3, 1) - 0.5) * 2;
  const shell = (u: number, v: number): { q: V3; p: V3 } => {
    // (round its length: `u` round, `v` from its front to its tail)
    const t = (0.001 + 0.998 * v) * Math.PI, a = u * TAU, q: V3 = [Math.cos(t), Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a)], top = q[2] > -0.02, { k } = plateAt(q[0], q[1]);
    const out = top ? 1 + 0.085 * k ** 1.3 - 0.04 + 0.02 * step(0.72, 0.98, Math.hypot(q[0], q[1])) * Math.cos(plateAt(q[0], q[1]).k * TAU) : 0.96;
    const open = crack * step(-0.1, 0.35, q[2]) * (1 - Math.min(1, Math.abs(q[1] - jagAt(q[0])) * 1.6)), part = Math.sign(q[1] - jagAt(q[0])) * open * 2.4;
    return { q, p: [C[0] + q[0] * ax * out, q[1] * ay * out + part, bz + q[2] * az * out + open * 1.6] };
  };
  F.grid('shell', 'shell', 44, 52, (u, v) => T(shell(u, v).p), (d): Look => {
    const { q } = shell(d.u, d.v);
    if (q[2] < -0.04) return { s: 'under', o: -0.6 + (Math.abs((((q[0] * 5) % 1) + 1) % 1 - 0.5) > 0.4 ? -0.9 : 0.2) };
    const jag = Math.abs(q[1] - jagAt(q[0]));
    if (crack > 0.02 && jag < 0.17 * crack * (1 - q[0] * q[0] * 0.8)) return jag < 0.06 * crack ? { s: 'deep', o: -2.5 } : { s: 'flesh', o: -0.4 + 1.6 * noise(q[0] * 9, q[1] * 9, 4) };
    const { i, k } = plateAt(q[0], q[1]), rim = Math.hypot(q[0], q[1]), worn = fbm(q[0] * 5 + i * 3, q[1] * 5, 2), across = Math.abs(q[1]);
    // (the hem of each plate: worn pale, chipped here and there; under it the next one lies in its shade)
    const chip = noise(q[1] * 9, i * 7, 6) > 0.27;
    if (k > 0.86 && i < PLATES.length - 2) return chip ? { s: 'shell', o: -1.6 } : { s: 'hem', o: 0.55 - 0.5 * step(0.5, 1, across) };
    if (k < 0.2 && i > 0) return k < 0.11 ? { s: 'deep', o: 0.4 } : { s: 'shell', o: -2.2, hard: true };
    // (lines it has grown by, a scratch or two; the ridge down its middle lit; the skirt round it darker)
    const grown = Math.abs(k - 0.58 - 0.1 * worn) < 0.045 && across > 0.18 && noise(q[1] * 7, i * 3, 9) > -0.12 ? -0.8 : 0, scratch = Math.abs(noise(q[0] * 3 + q[1] * 9, q[1] * 2 - q[0] * 2, i + 11)) < 0.012 && worn > 0 ? 1.1 : 0, ridge = across < 0.1 ? 0.7 : 0, pit = noise(q[0] * 13, q[1] * 12, 8) > 0.37 ? -0.9 : 0, swell = 0.75 * step(0.2, 0.7, k) - 0.35;
    return { s: 'shell', o: 0.2 + swell + grown + scratch + ridge + pit + 0.5 * worn - 1.2 * step(0.78, 0.95, rim), hard: true, wet: 0.5 };
  }, true, true, true);
  // ITS SPINES: horn that comes out of the ridge, bone at the point, leaning back
  [-9, -3, 3, 9].forEach((dx, i) => {
    const c: V3 = [1 + bx + dx, 0, bz + 7.5 - 2.5 * sq], tilt = i === 0 ? -1.6 : -0.9;
    F.limb(`spine${i}`, `spine${i}`, [T([c[0] + 0.6, 0, c[2] - 1]), T([c[0], 0, c[2] + 2.4]), T([c[0] + tilt * 0.5, 0, c[2] + 5]), T([c[0] + tilt, 0, c[2] + 7.4])], [2.9, 2, 1.3, 0.25], (d) => (d.v > 0.5 + 0.06 * Math.sin(d.u * TAU * 3) ? { s: 'bone', o: 0.6 + 0.8 * (d.v - 0.5) } : { s: 'hem', o: -0.7 + 1.2 * d.v }), V([1, 0, 0]), 10);
  });
  // ITS HEAD: tucked under its front edge, a frame or two behind it
  const hp = P.headPitch ?? P.pitch, hy = P.headYaw ?? P.yaw, H: V3 = [20 + bx + 2 * hp, 6 * hy, Math.max(bz - 4 - 10 * hp, 6)];
  F.ball('head', 'head', T(H), [V([8, 0, 0]), V([0, 8, 0]), V([0, 0, 6])], (d) => {
    const b = (0.5 - d.v) * Math.PI, a = d.u * TAU, q: V3 = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
    if (q[2] < -0.35) return { s: 'under', o: -0.6 };
    // (a brow plate over the eyes, a seam down its middle, the hollows its eyes sit in)
    const brow = q[2] - 0.3 - 0.45 * (1 - q[0]);
    if (Math.abs(brow) < 0.07 && q[0] > -0.2) return { s: 'hem', o: 0.6 };
    if (brow < 0 && brow > -0.32 && q[0] > 0.35) return { s: 'deep', o: 0 };
    return { s: 'shell', o: (brow > 0 ? 0.5 : -0.9) + (Math.abs(q[1]) < 0.06 && brow > 0 ? -1.2 : 0) + 0.8 * noise(q[0] * 5, q[1] * 6, 3), hard: true, wet: 0.5 };
  }, (q) => (q[2] > 0.3 + 0.45 * (1 - q[0]) ? 1.05 : 0.98), 1.2);
  // (its two jaw horns: thick, bent in at their points, bone for the last of them)
  for (const s of [1, -1]) {
    const m = P.mouth, b: V3 = [H[0] + 5.6, H[1] + s * 3.6, H[2] - 2.2], e: V3 = [H[0] + 10.8 + 2.6 * m, H[1] + s * (3.6 + 5.4 * m), H[2] - 3.7 - 1.2 * m], w: V3 = [H[0] + 9.2 + 1.2 * m, H[1] + s * (5.4 + 5 * m), H[2] - 2.6 - 0.8 * m];
    F.limb(`jaw${s}`, `jaw${s}`, [T(b), T(w), T(mix(w, e, 0.6)), T(add(e, [0.9, -s * 0.9, -0.2]))], [2.3, 1.9, 1.35, 0.35], (d) => (d.v > 0.5 ? { s: 'bone', o: 0.7 } : { s: 'leg', o: d.v > 0.42 ? -1.2 : 0.4, hard: true }), V([0, 0, 1]), 10);
  }
  // ITS SIX LEGS, as October has them: hip, knee high and spread, foot
  P.feet.forEach((foot, i) => {
    const hip: V3 = [bx + HIP_OFF[i][0], HIP_OFF[i][1], bz + HIP_OFF[i][2]], s = Math.sign(HIP_OFF[i][1]), m0 = mix(hip, foot, 0.5), knee: V3 = [m0[0], m0[1] + s * P.kneeOut, m0[2] + P.kneeUp[i]], toe: V3 = [foot[0], foot[1], foot[2] + 1.5], up = V([0, 0, 1]);
    // (horn: a lit ridge along its top, dark collars at the joints, a few pale rings worn into it)
    const horn = (seed: number, from: number, to: number) => (d: Dot): Look => {
      const round = Math.cos(d.u * TAU), v = d.v, n = noise(v * 9, d.u * 5, seed);
      if (v < from || v > to) return { s: 'deep', o: 0.6 };
      if (Math.abs(v - from) < 0.05 || Math.abs(v - to) < 0.05) return { s: 'hem', o: -0.2 };
      return { s: 'leg', o: (Math.abs(round - 0.5) < 0.1 ? -1.1 : round > 0.5 ? 1.1 : -0.1) + 0.6 * n + (h3(Math.floor(v * 14), i, seed) > 0.86 ? -0.8 : 0) + 0.3 - 0.4 * v, hard: true };
    };
    F.limb(`thigh${i}`, `thigh${i}`, [T(add(hip, [0, -s * 2, 0])), T(mix(hip, knee, 0.3)), T(mix(hip, knee, 0.72)), T(knee)], [3, 3.9, 2.9, 1.7], horn(20 + i, 0.05, 0.9), up, 12);
    F.ball(`knee${i}`, `knee${i}`, T(knee), [V([2.5, 0, 0]), V([0, 2.5, 0]), V([0, 0, 2.9])], (d) => ({ s: 'leg', o: d.v < 0.4 ? 1.3 : -0.9, hard: true }), undefined, 0.8);
    F.limb(`shin${i}`, `shin${i}`, [T(mix(knee, toe, 0.05)), T(mix(knee, toe, 0.3)), T(mix(knee, toe, 0.7)), T(mix(knee, toe, 0.9))], [1.7, 2.9, 1.7, 1.1], horn(30 + i, 0.08, 0.94), up, 12);
    // (its claw: a hooked point of bone set on the rock)
    const away = norm(sub(toe, knee));
    F.limb(`claw${i}`, `claw${i}`, [T(mix(knee, toe, 0.86)), T(mix(knee, toe, 0.97)), T([toe[0] + away[0] * 1.3, toe[1] + away[1] * 1.3, Math.max(foot[2] + 0.5, toe[2] - 0.8)])], [1.5, 1.4, 0.3], () => ({ s: 'bone', o: 0.6 }), up, 8);
  });
  // ITS FLAKES: chips of its own shell, each a small plate that turns as it flies
  P.chips.forEach(([p, , size], i) => {
    const r = size * 0.62, a = h3(i, 5, 2) * TAU + p[2] * 0.3, b = h3(i, 6, 2) * 2 - 1 + p[2] * 0.2, x = norm([Math.cos(a), Math.sin(a), Math.sin(b) * 0.8]), y = norm([-Math.sin(a), Math.cos(a), 0.4 * Math.cos(b)]);
    F.grid(`chip${i}`, `chip${i}`, 2, 2, (u, v) => add(p, add(mul(x, (u - 0.5) * r * 2.4), mul(y, (v - 0.5) * r * (1.9 - u)))), () => ({ s: i % 3 ? 'shell' : 'bone', o: 1, soft: true }), false, false);
  });
  const lit = P.eyes > 0.3, eyeAt = ([[0.9, 0.38, 0.22], [0.9, -0.38, 0.22], [0.8, 0.24, 0.58], [0.8, -0.24, 0.58]] as V3[]).map((q): V3 => T([H[0] + 8 * q[0] * 0.97, H[1] + 8 * q[1] * 0.97, H[2] + 6 * q[2] * 0.97]));
  const pic = paintFigure(F, st, CANVAS, inkOf, SEAM, { fires: lit ? [{ p: add(T(H), V([11, 0, 1])), r: 3.2, k: 0.7 * Math.min(1.6, P.eyes) }] : [], rim: P.alive });
  // ITS EYES: small, four, the enemy's pink burning to gold; dark where they have gone out
  const eyes: { p: readonly [number, number]; k: number }[] = [];
  eyeAt.forEach((q, i) => {
    const [x, y] = pic.at(q), X = Math.floor(x), Y = Math.floor(y), k = Y * pic.w + X;
    if (X < 2 || Y < 2 || X >= pic.w - 2 || Y >= pic.h - 2 || pic.near(q) < pic.z[k] - 1.6) return;
    const hot = P.eyes > 1.25 ? 1 : 0, big = i < 2, put = (a: number, b: number, c: number): void => { pic.d[(Y + b) * pic.w + X + a] = c; };
    if (!lit) { put(0, 0, inkOf('deep', 0)); return; }
    put(0, 0, inkOf('flame', 5 + hot)); put(1, 0, inkOf('flame', big ? 3 + hot : 2)); put(0, 1, inkOf('flame', 2)); if (big) { put(1, 1, inkOf('flame', 1)); put(-1, 0, inkOf('flame', 1)); }
    if (big) eyes.push({ p: [x, y], k: Math.min(1.6, P.eyes) });
  });
  return { ...pic, eyes };
}
