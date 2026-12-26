// THE SCRAPER PAINTED ANEW: the first of floor 13's pair (the other: art/quill_anew.ts), as a solid of flat pieces under one light (art/anew_solid.ts). How it
// MOVES is art/scraper_anew_moves.ts; the bake, tools/pair_anew_bake.ts. In the game behind PAIR_ANEW (godot/scripts/pair_anew.gd), off.
// WHO IT IS stays (his words at the head of art/pair_skins.ts and docs/mockups/act2_pair): a double boss, beasts and no people, their attacks big.
// WHAT IS NEW: A CRAYFISH FROM THE BOTTOM OF THE DYE VATS. Plate over plate, deep indigo with madder under it, worn on every edge to pale horn, and wet: hard
// long lights. ITS CLAWS ARE CLOTH SHEARS: two black sprung blades each, ground bright. Strips of drowned linen stuck to it, the colours running out of them.
// Its eyes burn pink on their stalks, large, over a dark mouth full of small limbs. As it dies its colour runs out of it, from the tail forward.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { tailOf, worldOf } from './scraper';
import type { SrPose } from './scraper';
import { BURN, D, HORN, INDIGO, IRON, LINEN, MADDER, PALE, PINKED, STEEL, at3, clamp, mixn, spike, sq, strip, through, turn } from './pair_anew_kit';

export const SA_CANVAS = { w: 780, h: 560, ax: 390, ay: 350 } as const;

export interface SaFrame {
  P: SaPose;
  /** Its strips of linen, their points where they hang (over the floor, from its floor point). */
  cloth: readonly (readonly V3[])[];
  /** How far its colour has run out of it, from its tail (0) to its claws' points (1); the dye round it on the floor. */
  pale: number;
  pool: number;
  /** Its small mouth limbs' round. */
  chew: number;
  /** Not it at all but its shears, thrown: how far round they have spun. */
  loose?: number;
  /** Something of the fight's on it: the net it is tied up in. */
  worn?: (b: Solid7, W: (p: V3) => V3) => void;
}

/** Where its eight legs come out, and where its feet stand: wide, that one sees from every side that it walks on eight. */
export const SA_HIP: V3[] = [[19, 11, -7], [19, -11, -7], [9, 14, -8], [9, -14, -8], [-2, 14.5, -8], [-2, -14.5, -8], [-13, 13, -7], [-13, -13, -7]];
export const SA_FEET: V3[] = [[35, 31, 0], [35, -31, 0], [15, 39, 0], [15, -39, 0], [-7, 39, 0], [-7, -39, 0], [-27, 33, 0], [-27, -33, 0]];
const SHOULDER: V3 = [25, 11, -3];
/** From the claw's middle (`hands`) to the shut blades' points: as far as the claw of before. */
export const CLAW_TIP = 41;
const ANT_ROOT: V3 = [33, 5, 8], ANT_LEN = [16, 22, 26, 30];

/** Where a strip is made fast on it (its own frame), and how long and wide it is. */
export const STRIPS: readonly { on: 'body' | 'tail' | 'arm0' | 'arm1'; p: V3; n: number; seg: number; w: number }[] = [
  { on: 'body', p: [-16, 18.5, 7], n: 7, seg: 4, w: 9 },
  { on: 'body', p: [4, -19.5, 6], n: 7, seg: 4, w: 8.5 },
  { on: 'tail', p: [2, -13, 7], n: 8, seg: 4, w: 9 },
];

/** Its pose: that of art/scraper.ts, and which way each claw points (its own frame). */
export interface SaPose extends SrPose { way?: [V3, V3]; /** The claw whose shears are gone from it, thrown: 0 its left, 1 its right, 2 both. */ bare?: number }

export interface Claw { hand: V3; elbow: V3; wrist: V3; fwd: V3; inward: V3; up: V3 }
/** Its claw `k`: how it lies (its own frame). Its blades' flat is rolled out toward the side it is on, so that they are seen broad. */
export function clawOf(P: SaPose, k: number): Claw {
  const side = k ? -1 : 1, sh: V3 = [SHOULDER[0], side * SHOULDER[1], SHOULDER[2]], hand = P.hands[k], G = P.grip?.[k];
  const fwd = G ? norm(G.fwd) : norm(P.way?.[k] ?? [1, side * -0.06, -0.16]);
  let elbow: V3;
  if (G) elbow = G.elbow;
  else {
    // (two bones: from its shoulder to its elbow, and on to the claw's heel, bent up and outward)
    const wr = at3(hand, fwd, -17), way = sub(wr, sh), far = len(way) || 1, A = Math.max(30, far * 0.56), B = Math.max(24, far * 0.5), d = mul(way, 1 / far);
    const u = clamp((A * A - B * B + far * far) / (2 * A * far), -1, 1), out = sq([-0.35, side * 0.85, 0.75], d);
    elbow = at3(at3(sh, d, A * u), out, A * Math.sqrt(Math.max(0, 1 - u * u)));
  }
  let inward = norm(cross(G ? mul(G.up, side) : [0, 0, side], fwd), [0, -side, 0]);
  let up = G ? norm(G.up) : norm(cross(fwd, inward));
  if (!G) { if (up[2] < 0) up = mul(up, -1); up = turn(up, fwd, -side * 30); inward = mul(cross(up, fwd), side); }
  return { hand, elbow, wrist: at3(hand, fwd, -17), fwd, inward, up };
}
/** The points of claw `k`'s two blades (its own frame): the inner one's, the outer one's. */
export function tipsOfClaw(P: SaPose, k: number): [V3, V3] {
  const side = k ? -1 : 1, c = clawOf(P, k);
  return [0, 1].map((q) => at3(at3(c.hand, norm(turn(c.fwd, c.up, -side * (q ? -1 : 1) * (q ? 3 + 47 * P.open[k] : 2 + 17 * P.open[k]))), CLAW_TIP), c.up, q ? -1.7 : 1.7)) as [V3, V3];
}
/** A strip's root now, over the floor. */
export function rootOf(P: SaPose, i: number): V3 {
  const s = STRIPS[i];
  if (s.on === 'body') return worldOf(P, s.p);
  if (s.on === 'tail') { const { pts, dirs } = tailOf(P), n = s.p[0], up = norm(cross(dirs[n], [0, 1, 0])); return worldOf(P, at3(pts[n], [0, 1, 0], s.p[1], up[2] < 0 ? mul(up, -1) : up, s.p[2])); }
  const c = clawOf(P, s.on === 'arm0' ? 0 : 1);
  return worldOf(P, at3(c.hand, c.fwd, s.p[0], c.inward, s.p[1], c.up, s.p[2]));
}

/** IT as a solid. */
export function scraperSolid(fr: SaFrame): Solid7 {
  const { P } = fr;
  const b = new Solid7();
  b.fire = PINKED;
  const W = (p: V3): V3 => worldOf(P, p), O = W([0, 0, 0]), T = (v: V3): V3 => sub(W(v), O);
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
  // (how far back on it a point is: 0 its fan's edge, 1 its claws' points: the colour goes that way)
  const own = (p: V3): number => clamp((dot(sub(p, O), T(X)) + 112) / 222);
  const gone = (p: V3): boolean => fr.pale > 0 && own(p) + 0.035 * Math.sin(p[1] * 0.55) + 0.03 * Math.sin(p[2] * 0.8 + p[0] * 0.3) < fr.pale * 1.12 - 0.06;
  const pale = b.stuff({ ramp: PALE, gain: 1.35, lift: 0.08, gloss: 0.95, shine: 1, whole: 3 });
  const hornP = b.stuff({ ramp: HORN, gain: 1.4, lift: 0.1, gloss: 0.9, shine: 1 });
  const madP = b.stuff({ ramp: MADDER, gain: 1.6, lift: 0.0, gloss: 0.88, shine: 2 });
  const wash = (m: number, t: number, p: V3): readonly [number, number] => (gone(p) ? [pale, clamp(t + (m === hornP ? 0 : 1), 0, 6)] : [m, t]);
  // THE ARMOUR: indigo above, the madder it lay in before showing under it, running down in tongues; each plate's hind edge rubbed to horn, chipped
  const shell = (seed: number, lip: number, front = false, low = 0.36) => (u: number, v: number, t: number, p: V3): readonly [number, number] => {
    const s = Math.abs(v - 0.5) * 2, col = Math.floor(v * 34), e = front ? 1 - u : u;
    if (e < lip * (0.35 + 1.0 * hash(col >> 1, seed, 3))) return wash(hornP, clamp(t + 1, 2, 6), p);
    // (scratches: horn showing through on the lit back)
    if (t > 2 && hash(Math.floor(v * 46), seed + Math.floor(u * 3), 5) > 0.955) return wash(hornP, clamp(t, 2, 5), p);
    const edge = low + 0.2 * hash(col, seed, 7) + 0.08 * Math.sin(v * 40 + seed);
    if (s < edge) return wash(madP, t, p);
    return wash(indigo, t, p);
  };
  const plateM = (seed: number, lip: number, front = false, low = 0.36): number => b.stuff({ ramp: INDIGO, gain: 1.45, lift: -0.17, gloss: seed > 12 && seed < 20 ? 0.993 : 0.99, shine: seed > 12 && seed < 20 ? 2 : 3, whole: 3, paint: shell(seed, lip, front, low) });
  const indigo = b.stuff({ ramp: INDIGO, gain: 1.45, lift: -0.17, gloss: 0.99, shine: 3 });
  const body = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => plateM(11 + i, [0.07, 0.09, 0.13, 0.13, 0.13, 0.13, 0.14, 0.15][i], false, i > 1 ? 0.46 : 0.4));
  const redM = b.stuff({ ramp: MADDER, gain: 1.6, lift: -0.12, gloss: 0.985, shine: 1, whole: 3, bold: 1.2, paint: (_u, _v, t, p) => wash(madP, t, p) });
  const horn = b.stuff({ ramp: HORN, gain: 1.4, lift: 0.12, gloss: 0.9, shine: 1, bold: 1.5, paint: (_u, _v, t, p) => wash(hornP, t, p) });
  const legM = b.stuff({ ramp: MADDER, gain: 1.6, lift: -0.08, gloss: 0.97, shine: 2, bold: 1.35, whole: 2, paint: (u, _v, t, p) => (u > 0.86 || u < 0.07 ? wash(hornP, clamp(t + 1, 1, 6), p) : u < 0.4 ? wash(indigo, t, p) : wash(madP, t, p)) });
  const dark = b.stuff({ ramp: INDIGO, gain: 0.6, lift: -0.32, takes: 0.5 });
  const steelP = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.1 });
  // (each blade: five sides; the two that meet at its edge are ground bright; burning pink as it readies)
  const bladeM = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.2, gloss: 0.985, shine: 2, whole: 3, takes: 0.8, paint: (u, v, t) => {
    const j = Math.floor(v * 5);
    if (j === 1 || j === 2) { if (P.glint > 0.55 && hash(Math.floor(u * 9), 3, 8) > 0.25) return [burn, clamp(t, 2, 5)]; return [steelP, clamp(t + (hash(Math.floor(u * 14), 5, 6) > 0.8 ? -1 : 1), 1, 6)]; }
    return hash(Math.floor(u * 13), j + 3, 9) > 0.9 ? -1 : 0;
  } });
  const burn = b.stuff({ ramp: BURN, takes: 0, glows: true, lift: 0.18, bold: 1.4 });
  const eyeM = b.stuff({ ramp: BURN, takes: 0, glows: true, gain: 1.3, lift: P.eyes > 0.2 ? 0.04 + 0.1 * (P.eyes - 1) : -0.4, bold: 1.6 });
  // (drowned linen: soaked at its root, its colours running down and out of it)
  const madL = b.stuff({ ramp: MADDER, gain: 1.2 }), indL = b.stuff({ ramp: INDIGO, gain: 1.2 });
  const linen = (seed: number): number => b.stuff({ ramp: LINEN, gain: 1.35, lift: 0.03, bold: 1.3, whole: 2, paint: (u, v, t) => {
    // (indigo soaked down from its root, ragged; madder run on in single threads; what is left, grey with wet)
    const col = Math.floor(v * 5), e = u + 0.3 * (hash(col, seed, 2) - 0.5);
    return e < 0.42 ? [indL, clamp(t + 1, 0, 5)] : hash(col, seed, 4) > 0.55 && e < 0.86 ? [madL, clamp(t, 1, 5)] : -1;
  } });

  // --- ITS TRUNK: a hoop at `x` of its own frame, its top at 0 degrees, arched above, flat below ----------------------------------------------------------
  const N = 30;
  const hoop = (x: number, cz: number, w: number, top: number, low: number, ridge = 0): V3[] => Array.from({ length: N }, (_, j) => {
    const a = (j / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 2.4, m = (Math.abs(c) ** q + Math.abs(s) ** q) ** (-1 / q);
    return W([x, s * m * w, cz + c * m * (c > 0 ? top : low) + (j === 0 ? ridge : 0)]);
  });
  // (under it all, dark: its belly and what is seen between two plates)
  b.loft('belly', dark, [hoop(-24, -1, 13, 11, 8), hoop(-5, -1, 16, 14, 9.5), hoop(14, -1, 15, 13, 9), hoop(27, 0, 8.5, 8, 6)], { cap: [true, true] });
  // the back shield: from over its tail's root to under its head's
  b.loft('back', body[0], [hoop(-28, 0.5, 16.6, 15, 8, 1), hoop(-22, 0, 18.4, 17.5, 9.4, 1.6), hoop(-9, -0.4, 19.6, 18.8, 10, 2), hoop(3, -0.4, 18.8, 18, 10, 1.6), hoop(12, -0.4, 16.8, 16, 9, 1)], { cap: [false, true], dk: (i, j) => (i === 0 ? 0.05 : 0) + 0 });
  // the head's shield, its hind edge standing over the back's
  b.loft('head', body[1], [hoop(4, 0, 20, 19.6, 9.6, 2), hoop(9, 0, 19.2, 18.8, 9.4, 2.4), hoop(18, 0.4, 15.6, 15.4, 8.4, 2), hoop(26, 1, 11, 11, 7, 1), hoop(31, 2, 6.6, 7, 5)], { cap: [false, true], dk: (i) => (i === 0 ? 0.06 : 0) });
  // (its beak: a blade of shell with teeth, between its eyes)
  { const R = (x: number, z: number, w: number, h: number): V3[] => [W([x, 0, z + h]), W([x, w, z]), W([x, 0, z - h * 0.5]), W([x, -w, z])];
    b.loft('beak', redM, [R(20, 12.5, 6, 4.6), R(28, 11.2, 4.6, 3.8), R(37, 11.4, 2.4, 2.4), R(46, 14.6, 0.4, 0.4)], { cap: [true, true], dk: (_i, j) => (j === 0 || j === 3 ? 0.05 : -0.06) });
    for (const s of [1, -1]) { spike(b, `tooth${s}`, horn, W([30, s * 4.2, 11.4]), T([0.7, s * 0.8, 0.5]), 1.5, 6, 4); spike(b, `tooth${s}b`, horn, W([36, s * 2.6, 11.8]), T([0.8, s * 0.7, 0.5]), 1.2, 4.6, 4); } }
  // THORNS: along the head shield's hind edge, on its cheeks, down the ridge of its back: big, few
  for (const s of [1, -1]) {
    for (const [x, a, L] of [[5, 34, 8], [6, 68, 9], [20, 58, 7.5], [-8, 50, 6.5], [-22, 62, 7]] as const) {
      const r = x > 4 ? 19 : 18.6, k = x === 20 ? 0.78 : 1, c = Math.cos(a * D), q = Math.sin(a * D);
      spike(b, `thorn${s}${x}`, horn, W([x, s * q * r * k, c * r * k * 0.98]), T([x > 10 ? 0.5 : -0.75, s * q, c]), 2.5, L, 5);
    }
  }
  for (const [x, z, L] of [[-3, 19.8, 6.5], [-13, 20, 7], [-23, 18.6, 7]] as const) spike(b, `comb${x}`, horn, W([x, 0, z - 1.4]), T([-0.75, 0, 1]), 2.6, L, 4);

  // --- ITS TAIL: six rings, each one's edge over the next; the points of its sides hooked down and back ----------------------------------------------------
  const { pts, dirs } = tailOf(P);
  const RY = [17.4, 16.4, 15, 13.4, 11.6, 9.8], RZ = [14.2, 13.2, 12, 10.6, 9.2, 8];
  for (let i = 0; i < 6; i++) {
    const d = dirs[i], u0 = norm(cross(d, Y)), up = u0[2] < 0 && Math.abs(d[2]) < 0.95 ? mul(u0, -1) : dot(u0, dirs[0][0] < 0 ? [0, 0, 1] : [0, 0, -1]) < -0.99 ? mul(u0, -1) : u0;
    const L = len(sub(pts[i + 1], pts[i]));
    const h = (k: number, r: number, rid = 0): V3[] => Array.from({ length: N }, (_, j) => {
      const a = (j / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      return W(at3(at3(pts[i], d, L * k), Y, s * RY[i] * r, up, c * (c > 0 ? RZ[i] : RZ[i] * 0.62) * r + (j === 0 ? rid : 0)));
    });
    // (its hind edge first: `u` runs toward the head)
    b.loft(`ring${i}`, body[2 + i], [h(1.24, 1.0, 1.4), h(0.7, 1.05, 1.4), h(0.1, 0.96, 0.6), h(-0.35, 0.82)], { cap: [false, true], dk: (k) => (k === 0 ? 0.05 : 0) });
    b.loft(`under${i}`, dark, [h(1.2, 0.92), h(0.4, 0.8)], { cap: [true, true] });
    for (const s of [1, -1]) {
      const p = (k: number, out: number, low: number): V3 => W(at3(at3(pts[i], d, L * k), Y, s * RY[i] * out, up, low));
      const A = p(0.0, 0.98, 1), B = p(1.05, 1.0, 1), C = p(1.5 + 0.1 * i, 1.12, -RZ[i] * 0.95 - 2), E = p(0.45, 1.13, -RZ[i] * 0.55);
      b.tri(`hook${i}${s}`, redM, A, B, E, s > 0 ? 0.03 : 0); b.tri(`hook${i}${s}`, redM, E, B, C, -0.05);
      b.tri(`barb${i}${s}`, horn, at3(C, T(d), -2.4, T(up), 2.4), at3(C, T(d), 0.4, T(up), 2.8), at3(C, T(d), 1.4, T(up), -2.2));
    }
  }
  // THE FAN: a middle plate and two broad ones each side, ribbed, their edges horn, torn
  {
    const end = pts[6], d = dirs[5], u0 = norm(cross(d, Y)), up = u0[2] < 0 && Math.abs(d[2]) < 0.95 ? mul(u0, -1) : u0;
    const fanM = b.stuff({ ramp: MADDER, gain: 1.6, lift: -0.1, gloss: 0.98, shine: 2, whole: 3, paint: (u, v, t, p) => (u > 0.93 - 0.06 * hash(Math.floor(v * 9), 3, 3) ? wash(hornP, clamp(t + 1, 2, 6), p) : u < 0.42 + 0.2 * hash(Math.floor(v * 12), 6, 3) ? wash(indigo, t, p) : wash(madP, Math.abs(v - 0.5) < 0.05 ? t - 2 : t, p)) });
    for (const k of [-2, 2, -1, 1, 0]) {
      const a = k * (15 + 17 * P.fan) * D, w = norm(at3(mul(d, Math.cos(a)), Y, Math.sin(a))), c = norm(cross(w, up)), L = k === 0 ? 30 : 32 - Math.abs(k) * 1.4, B = [10.5, 11, 10][Math.abs(k)];
      const rows = [0, 0.3, 0.62, 0.86, 1].map((q, i) => { const h = B * [0.42, 0.74, 1, 0.92, 0.5][i], sag = -3.4 * q * q - Math.abs(k) * 0.9 * (1 - q) + (k === 0 ? 1.2 : 0), m = at3(at3(end, w, L * q - 2), up, sag);
        return [W(at3(m, c, -h, up, -1.6)), W(at3(m, c, -h * 0.5, up, 0.3)), W(at3(m, c, 0, up, 1.7)), W(at3(m, c, h * 0.5, up, 0.3)), W(at3(m, c, h, up, -1.6))]; });
      b.loft(`fan${k}`, fanM, rows, { open: true, dk: (_i, j) => [0.07, 0.02, -0.03, -0.07][j] });
    }
  }

  // --- ITS LEGS: thigh up to a high knee, a long shin down to a point of horn --------------------------------------------------------------------------------
  P.feet.forEach((foot, i) => {
    const hip = W(SA_HIP[i]), sd = Math.sign(SA_HIP[i][1]), out = norm([foot[0] - hip[0], foot[1] - hip[1], 0], [0, sd, 0]), mid = lerp3(hip, foot, 0.5);
    const knee: V3 = [mid[0] + out[0] * 3, mid[1] + out[1] * 3, Math.max(hip[2] + 2, foot[2] + 4) + P.knee[i] * 1.15];
    const shin = lerp3(knee, foot, 0.6), low: V3 = [shin[0] + out[0] * 3, shin[1] + out[1] * 3, shin[2]];
    const n = `leg${i}`;
    b.loft(`${n}a`, legM, along([{ p: hip, x: 3.6, y: 3 }, { p: lerp3(hip, knee, 0.6), x: 4.4, y: 3 }, { p: knee, x: 3.0, y: 2.6 }], Z, 6), { cap: [true, true] });
    b.loft(`${n}b`, legM, along([{ p: knee, x: 3.2, y: 2.8 }, { p: lerp3(knee, low, 0.45), x: 3.0, y: 2.3 }, { p: low, x: 2.0, y: 1.8 }], out, 5), { cap: [true, true] });
    b.loft(`${n}c`, horn, along([{ p: low, x: 2.1, y: 1.8 }, { p: [foot[0], foot[1], foot[2] + 0.6], x: 0.6, y: 0.6 }], out, 5), { cap: [true, true] });
  });

  // (two shear blades on one rivet, out of `pivot` along F; `side`: whose left, whose right)
  const shears = (n: string, pivot: V3, F: V3, I: V3, U: V3, side: number, open: number, glint: number): void => {
  for (const q of [0, 1]) {
    // (q 0: the inner blade; 1: the outer, that swings the wider)
    const s = q ? -1 : 1, d = norm(turn(F, U, -side * s * (q ? 3 + 47 * open : 2 + 17 * open))), e = norm(mul(cross(U, d), side * s)), LONG = CLAW_TIP;
    const blade = [[-0.04, 7, 2, 3.4], [0.1, 13, 2.6, 3.5], [0.28, 14.6, 3, 3.2], [0.52, 12.6, 2.8, 2.7], [0.76, 8, 2, 2.1], [0.92, 3.4, 1, 1.3], [1, 0.1, 0.1, 0.3]].map(([f, spine, cut, th]) => {
      const m = at3(pivot, d, f * LONG, U, s * 1.7), bend = 1.6 * Math.sin(clamp(f) * Math.PI);
      return [at3(m, e, -spine, U, th * 0.62), at3(m, e, -spine * 0.3 + cut * 0.2, U, th * 0.5 + bend * 0.3), at3(m, e, cut), at3(m, e, -spine * 0.3 + cut * 0.2, U, -th * 0.5), at3(m, e, -spine, U, -th * 0.62)];
    });
    b.loft(`${n}blade${q}`, bladeM, blade, { cap: [true, true], dk: (_i, j) => (j === 4 ? 0.06 : 0) });
    if (glint > 0.5) b.glows.push({ a: at3(pivot, d, 8), b: at3(pivot, d, LONG), r: 9, k: 0.7 * glint });
  }
  b.loft(`${n}rivet`, horn, [ring(at3(pivot, F, 3, U, 4), mul(F, 3.8), mul(I, 3.8), 8), ring(at3(pivot, F, 3, U, 6), mul(F, 2.8), mul(I, 2.8), 8)], { cap: [true, true], dk: () => 0.04 });
  };
  // (THROWN: the shears alone, flat on the ground, turned so far round; with the collar they tore out by)
  if (fr.loose !== undefined) {
    b.tris.length = 0;
    b.glows.length = 0;
    const F: V3 = [Math.cos(fr.loose), Math.sin(fr.loose), 0], I: V3 = [Math.sin(fr.loose), -Math.cos(fr.loose), 0], pivot = at3([0, 0, 7], F, -14);
    const Q = (f: number, w: number, h: number): V3[] => ring(at3(pivot, F, f), mul(Z, h), mul(I, w), 10);
    shears('loose', pivot, F, I, Z, 1, 0.42, 0);
    b.loft('loosec', horn, [Q(-6, 6, 4), Q(-1.2, 11, 6), Q(1.6, 10, 5.6)], { cap: [true, true] });
    return b;
  }
  // --- ITS CLAWS: arm, elbow, wrist of armour; and out of the wrist two shear blades on one rivet -------------------------------------------------------------
  for (const k of [0, 1]) {
    const side = k ? -1 : 1, c = clawOf(P, k), sh: V3 = [SHOULDER[0] - 3, side * SHOULDER[1], SHOULDER[2]], n = `arm${k}`;
    const A = W(sh), E = W(c.elbow), H = W(c.wrist), F = T(c.fwd), I = T(c.inward), U = T(c.up);
    b.loft(`${n}a`, plateM(50 + k, 0.1, true, 0.5), along([{ p: A, x: 4.6, y: 4.6 }, { p: lerp3(A, E, 0.35), x: 6.4, y: 5.4 }, { p: lerp3(A, E, 0.74), x: 8.6, y: 7.2 }, { p: E, x: 6.4, y: 5.8 }], Z, 9), { cap: [true, true] });
    b.ball(`${n}j`, horn, E, [5.4, 0, 0], [0, 5.4, 0], [0, 0, 5.4], 4, 7);
    spike(b, `${n}s`, horn, at3(lerp3(A, E, 0.72), Z, 5), T([-0.2, side * 0.3, 1]), 1.9, 5.5, 4);
    b.loft(`${n}b`, plateM(40 + k, 0.16, true, 0.3), along([{ p: E, x: 6.8, y: 6.2 }, { p: lerp3(E, H, 0.5), x: 9, y: 8.4 }, { p: H, x: 7.4, y: 7.2 }], U, 8), { cap: [true, true] });
    spike(b, `${n}t`, horn, at3(lerp3(E, H, 0.6), U, 5.6, I, -3), add(U, mul(F, -0.5)), 2, 6, 4);
    // the hand: a broad boss of armour, open before, that holds the blades' roots
    const Q = (f: number, w: number, h: number): V3[] => ring(at3(W(c.hand), F, f), mul(U, h), mul(I, w), 10);
    b.loft(`${n}h`, plateM(44 + k, 0.13, true, 0.24), [Q(-21, 7, 6.4), Q(-15, 12, 9.4), Q(-7, 13.4, 9.6), Q(0, 11.4, 8)], { cap: [true, true] });
    spike(b, `${n}u`, horn, at3(W(c.hand), F, -9, I, -9.5, U, 3), add(mul(I, -1), add(mul(U, 0.5), mul(F, -0.4))), 2.4, 7, 5);
    // (their springs' heads: a horn collar)
    b.loft(`${n}c`, horn, [Q(-1.2, 12.2, 8.6), Q(1.6, 11, 7.6)], { cap: [true, true] });
    // (thrown: an empty socket, dark, with a horn lip)
    if (P.bare === k || P.bare === 2) { b.loft(`${n}socket`, dark, [Q(1.7, 9.4, 6.2), Q(-1, 5, 3)], { cap: [true, true] }); continue; }
    shears(n, at3(W(c.hand), F, 0), F, I, U, side, P.open[k], P.glint);
  }
  // --- ITS FACE: the dark under its beak, small limbs at work in it; the eyes, large, on stalks -------------------------------------------------------------------
  b.loft('mouth', dark, [ring(W([28, 0, 1]), T(mul(Y, 8)), T(mul(Z, 7)), 8), ring(W([33.5, 0, -1]), T(mul(Y, 4.4)), T(mul(Z, 4.4)), 8)], { cap: [true, true] });
  for (const s of [1, -1]) for (const [j, y, z] of [[0, 5, -4], [1, 2.4, -6]] as const) {
    const w = Math.sin(fr.chew * Math.PI * 2 + j * 1.9 + (s > 0 ? 0 : 1.2)), q: V3[] = [W([27, s * (y + 1), z]), W([35 - j, s * (y + 1.6 + w * 0.6), z - 1]), W([39 - j * 2 + w, s * (y * 0.5), z - 7 + w])];
    b.loft(`feeler${s}${j}`, horn, along(q.map((p, i) => ({ p, x: 1.9 - i * 0.55, y: 1.7 - i * 0.5 })), Z, 5), { cap: [true, true] });
  }
  for (const s of [1, -1]) {
    const root: V3 = [26, s * 7.5, 8.5], tip: V3 = [31.5 + P.stalk * 0.18, s * 12.4, 19];
    b.loft(`stalk${s}`, redM, along([{ p: W(root), x: 3, y: 3 }, { p: W(lerp3(root, tip, 0.75)), x: 2.4, y: 2.4 }], Y, 6), { cap: [true, true] });
    b.ball(`cup${s}`, dark, W(tip), T([4.4, 0, 0]), T([0, 5.6, 0]), T([0, 0, 5.6]), 4, 8);
    b.ball(`eye${s}`, eyeM, W(at3(tip, X, 1.3, Y, s * 0.5, Z, 1)), T([4.9, 0, 0]), T([0, 4.8, 0]), T([0, 0, 4.9]), 5, 8, P.eyes > 1.2 ? 0.1 : 0);
    if (P.eyes > 0.25) b.glows.push({ a: W(at3(tip, X, 3)), b: W(at3(tip, X, 3.1)), r: 7.5, k: 0.85 * Math.min(1.4, P.eyes) });
  }
  // ITS WHIPS: one bent line each, thick at the root, ringed with horn, out to nothing
  const whip = b.stuff({ ramp: MADDER, gain: 1.4, lift: 0.0, bold: 1.7, paint: (u, _v, t, p) => wash(u > 0.72 ? hornP : madP, clamp(t, 2, 5), p) });
  for (const k of [0, 1]) {
    const s = k ? -1 : 1;
    let p: V3 = [ANT_ROOT[0], s * ANT_ROOT[1], ANT_ROOT[2]];
    const ps: V3[] = [W(p)];
    P.ants[k].forEach(([round, up], i) => { p = at3(p, [Math.cos(round * D) * Math.cos(up * D), s * Math.sin(round * D) * Math.cos(up * D), Math.sin(up * D)], ANT_LEN[i]); ps.push(W(p)); });
    const l = through(ps, 4);
    b.loft(`whip${k}`, whip, along(l.map((q, i) => ({ p: q, x: mixn(2.4, 0.55, i / (l.length - 1)), y: mixn(2.4, 0.55, i / (l.length - 1)) })), Y, 4), { cap: [true, true] });
  }
  // THE DYE RUN OUT OF IT: a flat pool round it, indigo and madder not yet mixed, running further in tongues
  if (fr.pool > 0.02) {
    const pool = b.stuff({ ramp: INDIGO, gain: 0.8, lift: -0.08, takes: 0, glows: true, paint: (u, v, t) => { const q = hash(Math.floor(v * 40), 2, 3); return u > 0.66 + 0.3 * q ? [madP, clamp(t - 1, 1, 4)] : (v * 23 + u * 5) % 1 < 0.12 && u > 0.3 ? [indigo, 5] : 0; } });
    const M = 44, R = (k: number): V3[] => Array.from({ length: M }, (_, j) => { const a = (j / M) * Math.PI * 2, r = k * fr.pool * (0.72 + 0.34 * hash(j >> 1, 4, 11) + 0.18 * Math.sin(a * 3 + 1)); return [P.x - 24 + Math.cos(a) * 82 * r, P.y + Math.sin(a) * 50 * r, 0.12]; });
    b.loft('pool', pool, [R(0.02), R(0.5), R(1)], { open: false });
  }
  // --- THE DROWNED LINEN ------------------------------------------------------------------------------------------------------------------------------------------
  fr.cloth.forEach((ps, i) => { const s = STRIPS[i]; strip(b, `linen${i}`, linen(i + 2), ps, (k) => s.w * (0.95 - 0.2 * k + 0.12 * Math.sin(k * 7 + i)), i % 2 ? [0.3, -0.7, 1] : [0.2, 0.7, 1], 0.12, -1, i + 1); });
  fr.worn?.(b, W);
  return b;
}
void mixn; void sq; void hash;

export interface Painted7 { px: Px; at: (p: V3) => readonly [number, number]; ax: number; ay: number }
export function paintSa(fr: SaFrame, view: PaintView, still: SaFrame | null = null): Painted7 {
  const st = stage(view, SA_CANVAS.ax, SA_CANVAS.ay, SA_CANVAS);
  const d = paint7(scraperSolid(fr), st, [], SA_CANVAS.w, SA_CANVAS.h, fr.P.alive ? ENEMY_RIM : null, still ? scraperSolid(still) : null);
  return { px: d.px, at: st.at, ax: SA_CANVAS.ax, ay: SA_CANVAS.ay };
}
