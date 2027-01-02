// EVERYTHING ELSE THE RANGER DRAWN LARGE DOES (his three shots: art/first/ranger_moves.ts, whose handful of moments on smooth curves this uses too; the owner's picks of
// 30 December 2026: “a rogue with a flourish”). A picture is a thirtieth of a second.
//   VOLLEY      a whole handful out of the quiver over his head, all of it on one string; bent back under the sky; it goes, and he tips his hat after it
//   LONGSHOT    the draw and the recoil: a long step back, and back, and back, till the bow shakes; let go, he is thrown upright and skids a step on both feet
//   BARRAGE     (a talent's, in Longshot's place) planted low, the bow laid over at his breast, a handful in his fist: four arrows in twelve pictures, round and round
//   ROLL        over his right shoulder, the bow held out of it        STRUCK  from before and from behind        FALL  on his back, flat, the bow beside him
//   SNARE, RALLY (what a talent puts in place of a move): a low toss from the belt; the bow up, two fingers at his lips
import { add, bonesAt, elbowFor, mul, norm, solve, sub } from '../skeleton';
import type { Motion, Posed, V3 } from '../skeleton';
import { RF_BODY } from './ranger_bones';
import { ARM, AT_QUIVER, EAR, F, FR, L, QUIVER, ahead, at0, bones, drawn, flow, guard, loose  } from './ranger_moves';
import type { At, P } from './ranger_moves';
import { RF_GUARD, RF_LOW } from './ranger_stand';

const B = RF_BODY, D = Math.PI / 180, G = RF_GUARD;
const cosd = (a: number): number => Math.cos(a * D), sind = (a: number): number => Math.sin(a * D);
/** His right hand at a place measured from his head (forward, left, up on the floor's measure). */
function hatward(f: number, l: readonly [number, number, number], r: V3, bow: readonly [number, number, number], p: P, er: V3): At {
  const a = loose(f, l, [0, 0, 0], bow, p, { er });
  return { ...a, r: add(at0(p).head, r) };
}

// --- VOLLEY: it goes at picture 12; home at 32 ---------------------------------------------------------------------------------------------------------
export const V_HIT = 12, V_LONG = 32, V_FETCH = [27.2, 30] as const, V_HANDFUL = [3, 8.2] as const, V_WALK = 25;
export const VOLLEY: Motion = ((): Motion => {
  const under: P = { ...L(20, 1, 0, -10, 6, 6), ...F(-31, -4, 0, 0, -60, -44), px: -12, py: -0.5, pz: -14.5, yaw: -66, twist: -14, pitch: -26, roll: 2, bend: -24, side: 2, faceTurn: 0, faceUp: 46, faceTilt: 2 };
  const sent: P = { ...L(20, 1, 0, 0, 6, 6), ...F(-29, -4, 0, 40, -44, -32), px: 5, py: 0, pz: -5, yaw: -52, twist: -28, pitch: 2, roll: 0, bend: -16, side: 0, faceTurn: 0, faceUp: 50, faceTilt: 0 };
  return flow([
    guard(0),
    // (down and round to the quiver, the bow swung out low before him)
    loose(3, [26, -18, 0.97], QUIVER, [30, -14, 52], { ...L(22, 1, 0, 0, 6, 6), ...F(-19, -4, 0, 12, -40, -30), px: -3, pz: -12, yaw: -44, twist: -22, pitch: 6, bend: 8, side: -2, ...ahead }, AT_QUIVER),
    // (all of it torn out and high over his head: look at this)
    loose(5.6, [20, 10, 0.98], [-96, 74, 0.98], [26, 4, 40], { ...L(20, 1, 5, -16, 6, 6), ...F(-17, -3, 0, 22, -46, -36), px: -3, pz: -4, yaw: -44, twist: -6, pitch: -6, bend: -10, side: 4, faceTurn: 0, faceUp: 22, faceTilt: 4 }, { er: [-0.2, -1, 0.1] }),
    drawn(8.2, 46, 22, 0.42, { at: add(at0({ ...under, px: -5, pz: -9 }).head, [7, -6, 2]) }, { ...under, ...L(20, 1, 1, -12, 6, 6), px: -5, pz: -9, pitch: -14, bend: -14, faceUp: 36 }, { er: [-0.6, -0.8, 0.3] }),
    drawn(10, 66, 16, 1.06, EAR, { ...under, px: -11, pz: -14, pitch: -25, bend: -23 }),
    drawn(11, 67, 15, 1.1, add(EAR, [-0.6, -0.2, -0.4]), under),
    loose(12, [0, 68, 1], [-96, -58, 1], [0, 66, 14], { ...sent, ...F(-31, -4, 0, 24, -50, -38), px: -3, pz: -9, pitch: -12, bend: -18 }, { er: [-0.4, -1, -0.3] }),
    loose(14, [2, 72, 1], [-100, -34, 1], [4, 60, 16], sent, { er: [-0.4, -1, -0.3] }),
    loose(17, [8, 56, 1], [-112, 6, 0.98], [14, 40, 30], { ...sent, px: 4, pz: -5.5, bend: -12 }, { er: [-0.3, -1, -0.2] }),
    // (the bow goes out and down in one wide sweep, and two fingers go to the brim)
    hatward(21, [62, 2, 1], [11.5, -7.5, 5.5], [76, 10, 62], { ...sent, ...F(-20, -4, 0, 24, -44, -32), px: 1, pz: -4.5, yaw: -42, twist: -4, pitch: -2, bend: -6, side: 3, faceUp: 30, faceTilt: -8 }, [0.1, -1, -0.5]),
    hatward(24, [64, -12, 0.98], [13, -8, 4.5], [82, -6, 66], { ...sent, ...F(-19, -4, 0, 20, -36, -26), px: 1, pz: -6, yaw: -40, twist: -4, pitch: 2, bend: 2, side: 3, faceUp: 14, faceTilt: -8 }, [0.1, -1, -0.5]),
    loose(V_FETCH[0], [22, -20, 0.95], QUIVER, [22, -24, 50], { ...L(18, 2, 0, 0, 6, 6), ...F(-19, -5, 0, 20, -28, -22), px: 3, pz: -8.5, yaw: -40, twist: -16, pitch: 11, bend: 8, side: -1, ...ahead }, AT_QUIVER),
    drawn(V_FETCH[1], -16, 32, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...G, pz: -8 }),
    guard(V_LONG),
  ], { hit: V_HIT * FR });
})();

// --- LONGSHOT: twelve pictures down into it, then deeper and deeper (LS_DEEP pictures, laid over the charge), then shaking; let go, LET_LONG pictures ---------------
export const LS_IN = 12, LS_DEEP = 36, LS_SHAKE = 8, LET_LONG = 25;
const reached: P = { ...L(14, 1, 0, 0, 5, 5), ...F(-30, -4, 0, 0, -78, -60), px: -7, py: -0.5, pz: -7, yaw: -72, twist: -14, pitch: -13, roll: 2, bend: -10, side: 2, ...ahead, faceTilt: 3 };
const deepest: P = { ...reached, ...L(14, 1, 0, -16, 5, 5), ...F(-36, -5, 0, 0, -80, -60), px: -19, pz: -9.5, yaw: -74, twist: -13, pitch: -27, roll: 3, bend: -17, side: 3, faceUp: 13, faceTilt: -2 };
const mixP = (a: P, b: P, k: number): P => { const o: Record<string, number> = { ...(a as Record<string, number>) }; for (const q of Object.keys(b)) o[q] = (o[q] ?? 0) + ((b as Record<string, number>)[q] - (o[q] ?? 0)) * k; return o as P; };
const deeper = (f: number, k: number): At => drawn(f, 8, 4 - 8 * k, 0.95 + 0.42 * k, [-1.5 - 3.6 * k, -6.8 - 0.5 * k, -3.5 - 2.2 * k], mixP(reached, deepest, k));
export const LS_DRAW: Motion = flow([
  guard(0),
  // (the bow goes up before him, the back foot goes back, far)
  drawn(3.6, 34, 10, 0.4, { at: [11, -5, 58] }, { ...L(21, 1, 7, -16, 5, 5), ...F(-15, -2, 0, 16, -60, -48), px: 4, pz: -2, yaw: -56, twist: -14, pitch: 0, bend: -6, side: 0, ...ahead, faceUp: 10 }, { er: [-0.5, -0.8, 0.5] }),
  drawn(7.6, 13, 5, 0.86, [-1, -7, -3.6], { ...reached, faceTilt: -2, px: -6, pz: -10.5, pitch: -12, bend: -10 }),
  deeper(LS_IN - 1, 0.5),
  // (he is nearly all the way there at once; then hauls at it, deeper with each of the game's steps, and the bow gives him less each time)
  deeper(LS_IN + 2, 0.78), deeper(LS_IN + 10, 0.84), deeper(LS_IN + 21, 0.92), deeper(LS_IN + LS_DEEP - 1, 1),
]);
/** At its fullest it shakes: bow hand, string and shoulders, a dot this way and that, never twice the same way. */
export function shaking(i: number): Posed {
  const n = ((i % LS_SHAKE) + LS_SHAKE) % LS_SHAKE, k = (n / LS_SHAKE) * 2 * Math.PI, j = n % 2 ? 1 : -1, p = { ...bonesAt(LS_DRAW.keys, G, (LS_IN + LS_DEEP - 1) * FR) } as Posed, up = 0.75 * j + 0.3 * Math.sin(k), side = 0.5 * Math.sin(3 * k + 1);
  p.lhz += up; p.lhy += side; p.rhz += up * 0.6; p.rhy += side * 0.6; p.wEl += 0.5 * j;
  return p;
}
/** IT GOES, AND HE WITH IT: the first picture is the one it goes in; upright and back, both feet skidding, the back heel ploughing; then a step, and home. */
export const LS_LET: Motion = ((): Motion => {
  const back = -20, slid = (k: number): P => ({ ...L(14 + back * k, 1, 0, -14 * (1 - k * 0.6), 5, 5), ...F(-36 + back * k, -5, 0, 0, -78, -60) });
  return flow([
    loose(0, [0, 7, 1], [176, 6, 1], [0, 10, -6], { ...deepest, ...slid(0.3), px: -27, pz: -8.5, pitch: -29, bend: -14 }, { er: [-0.4, -0.4, 0.9] }),
    loose(1.6, [0, 18, 1], [-170, -46, 1], [0, 22, 0], { ...reached, ...slid(0.8), px: -37, pz: -6.5, pitch: -27, bend: -12, twist: -30, faceUp: 0 }, { er: [-0.3, -0.5, 0.9] }),
    loose(5, [2, 12, 1], [-164, -42, 0.98], [2, 2, 18], { ...reached, ...slid(1), px: -33, pz: -9, pitch: -6, bend: -2, twist: -30 }, { er: [-0.3, -0.7, 0.7] }),
    // (thrown back, he goes down and forward against it)
    loose(8.5, [3, -6, 1], [-176, -22, 0.96], [4, -16, 26], { ...reached, ...slid(1), px: -24, pz: -17.5, yaw: -62, pitch: 16, bend: 8, twist: -30 }, { er: [-0.4, -0.7, 0.6] }),
    loose(12.5, [4, -10, 0.98], [-165, -34, 0.9], [6, -24, 30], { ...reached, ...slid(1), px: -18, pz: -15, yaw: -58, pitch: 14, bend: 6, twist: -24 }, { er: [-0.6, -0.8, 0.2] }),
    loose(LET_LONG - 5, [6, -14, 0.94], QUIVER, [16, -24, 56], { ...L(17, 2, 0, 0, 6, 6), ...F(-20, -4, 0, 20, -34, -26), px: 2, pz: -9, yaw: -42, twist: -16, pitch: 12, bend: 8, side: -1, ...ahead }, AT_QUIVER),
    drawn(LET_LONG - 2, -16, 32, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...G, pz: -8 }),
    guard(LET_LONG),
  ], { slides: [0, 9], hit: 0 });
})();
export const LET_FETCH = [LET_LONG - 5, LET_LONG - 2] as const;

// --- BARRAGE ------------------------------------------------------------------------------------------------------------------------------------------
export const BAR_IN = 9, BAR_ON = 12, BAR_END = 16;
const dug: P = { ...L(24, 5, 0, 0, 14, 16), ...F(-28, -7, 0, 0, -80, -66), px: -3, py: -1, pz: -20, yaw: -62, twist: -22, pitch: 4, roll: 2, bend: 6, side: 0, ...ahead, faceTilt: 10 };
const BREAST: V3 = [4, -4.8, -11];
/** One arrow of the four: how his trunk rocks with it. */
const rock = (n: number): P => ({ ...dug, pitch: 4 + [0, 3, -2, 2][n % 4], twist: -22 + [0, -5, 3, -3][n % 4], pz: -20 - [0, 1.5, 0.5, 1][n % 4] });
const spat = (f: number, n: number): At => loose(f, [[2, -2, 4, 0][n % 4], [0, 2, -2, 1][n % 4], 1], [[178, -172, -166, -174][n % 4], [16, 26, -4, 10][n % 4], [0.96, 0.9, 0.9, 0.88][n % 4]], [0, 1, 60], { ...rock(n), px: 0.5, twist: (rock(n).twist as number) - 10, pitch: (rock(n).pitch as number) + 4 }, { er: [-0.5, -1, 0.3] });
const pulled = (f: number, n: number): At => drawn(f, 1, 62, 0.74, add(BREAST, [0, -0.2, 0]), rock(n), { er: [-1, -0.5, 0.3] });
export const BARS_IN: Motion = flow([
  guard(0),
  loose(3, [30, -14, 0.96], QUIVER, [40, -8, 70], { ...dug, ...L(22, 4, 2, 0, 12, 12), px: -1, pz: -13, yaw: -46, twist: -22, pitch: 6 }, AT_QUIVER),
  loose(5.8, [10, 0, 0.98], [-50, 20, 0.62], [20, 0, 70], { ...dug, pz: -17 }, { er: [-0.4, -1, 0.3] }),
  pulled(BAR_IN - 1, 0), pulled(BAR_IN, 0),
]);
export const BARS_ON: Motion = flow([pulled(-1, 0), spat(0, 0), pulled(2, 1), spat(3, 1), pulled(5, 2), spat(6, 2), pulled(8, 3), spat(9, 3), pulled(11, 0), spat(12, 0), pulled(14, 1)], { hit: 0 });
export const BARS_END: Motion = flow([
  pulled(-1, 0), spat(0, 1),
  loose(4, [6, -6, 1], [-170, 20, 0.92], [8, -6, 50], { ...dug, px: 2, pz: -17, pitch: 12 }, { er: [-0.5, -1, 0.2] }),
  loose(BAR_END - 5.5, [6, -14, 0.94], QUIVER, [16, -24, 56], { ...L(18, 2, 0, 0, 6, 6), ...F(-20, -4, 0, 20, -34, -26), px: 3, pz: -9.5, yaw: -42, twist: -16, pitch: 12, bend: 8, side: -1, ...ahead }, AT_QUIVER),
  drawn(BAR_END - 2.4, -16, 32, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...G, pz: -8 }),
  guard(BAR_END),
]);
export const BAR_FETCH = [BAR_END - 5.5, BAR_END - 2.4] as const;

// --- STRUCK: ten pictures; the blow is in the second ----------------------------------------------------------------------------------------------------
export const STRUCK = 10;
export const STRUCK_F: Motion = flow([
  guard(0),
  loose(1, [38, 8, 0.96], [-70, 2, 0.86], [34, -6, 20], { ...L(14, 2, 2, -20, 8, 8), ...F(-21, -5, 0, 0, -30, -22), px: -5, pz: -7, yaw: -30, twist: 12, pitch: -13, roll: -4, bend: -18, side: -5, faceTurn: -10, faceUp: 26, faceTilt: 10 }, { er: [-0.3, -0.9, -0.5] }),
  loose(2.6, [44, 2, 0.94], [-82, -10, 0.84], [38, -14, 24], { ...L(13, 2, 0, -10, 8, 8), ...F(-24, -5, 0, 0, -34, -26), px: -9, pz: -10, yaw: -32, twist: 10, pitch: -14, roll: -4, bend: -16, side: -5, faceTurn: -8, faceUp: 14, faceTilt: 8 }, { er: [-0.3, -0.9, -0.5] }),
  loose(6, [24, -14, 0.92], [-40, -44, 0.7], [26, -18, 44], { ...RF_LOW, px: -2, pz: -11, pitch: 14, bend: 16, twist: -8 }, { er: [-0.6, -0.8, -0.2] }),
  drawn(7.8, -14, 22, 0.4, { at: add(at0({}).handR, [0, 0, -0.5]) }, { ...G, pz: -9 }),
  guard(STRUCK - 1),
]);
export const STRUCK_B: Motion = flow([
  guard(0),
  loose(1, [58, -18, 0.96], [-118, -14, 0.9], [48, -20, 30], { ...L(18, 2, 0, 0, 6, 6), ...F(-15, -5, 0, 30, -16, -12), px: 9, pz: -8.5, yaw: -24, twist: 2, pitch: 6, roll: 3, bend: -22, side: 3, faceTurn: 6, faceUp: 20, faceTilt: -6 }, { er: [-0.8, -0.5, -0.4] }),
  loose(2.6, [40, -30, 0.95], [-96, -40, 0.86], [34, -34, 30], { ...L(23, 2, 0, 0, 6, 6), ...F(-13, -5, 0, 34, -14, -10), px: 12, pz: -12, yaw: -24, twist: -2, pitch: 22, roll: 2, bend: 8, side: 2, faceTurn: 4, faceUp: -12, faceTilt: -4 }, { er: [-0.7, -0.7, -0.4] }),
  loose(6, [24, -18, 0.92], [-44, -46, 0.72], [26, -22, 44], { ...RF_LOW, ...L(19, 2, 0, 0, 6, 6), px: 6, pz: -11, pitch: 16, bend: 16, twist: -10 }, { er: [-0.6, -0.8, -0.2] }),
  drawn(7.8, -14, 22, 0.4, { at: add(at0({}).handR, [0, 0, -0.5]) }, { ...G, pz: -9 }),
  guard(STRUCK - 1),
]);

// --- WHAT A TALENT PUTS IN PLACE OF A MOVE ------------------------------------------------------------------------------------------------------------------
/** SNARE (the Shot's place): off the back of his belt and away, low, under his own bow. It leaves his hand at picture 10, as the arrow did. */
export const SN_HIT = 10, SN_LONG = 26, SN_TAKE = 4;
export const SNARE: Motion = flow([
  guard(0),
  loose(4, [38, -10, 0.95], [-160, -62, 0.78], [48, -14, 52], { ...L(17, 2, 0, 0, 8, 8), ...F(-20, -5, 0, 6, -40, -28), px: -5, pz: -11, yaw: -50, twist: -24, pitch: 8, bend: 12, side: 2, ...ahead }, { er: [-0.6, -0.9, 0.2] }),
  loose(8, [46, -6, 0.97], [-174, -34, 0.98], [52, -12, 54], { ...L(22, 2, 0, 0, 8, 8), ...F(-22, -5, 0, 12, -44, -32), px: -4, pz: -15, yaw: -58, twist: -30, pitch: 14, bend: 14, side: 2, ...ahead }, { er: [-0.7, -0.5, 0.6] }),
  loose(10, [62, -4, 1], [-6, -6, 1], [60, -12, 52], { ...L(27, 2, 0, 0, 8, 8), ...F(-26, -5, 2, 44, -30, -24), px: 10, pz: -14.5, yaw: -4, twist: 24, pitch: 22, bend: 10, side: 0, ...ahead }, { er: [0.1, -1, -0.5] }),
  loose(13, [70, 0, 1], [14, 22, 1], [68, -8, 56], { ...L(27, 2, 0, 0, 8, 8), ...F(-22, -5, 5, 54, -24, -20), px: 11, pz: -12.5, yaw: 4, twist: 28, pitch: 20, bend: 6, side: 0, ...ahead }, { er: [0.1, -1, -0.3] }),
  loose(SN_LONG - 5, [8, -14, 0.94], QUIVER, [16, -24, 56], { ...L(19, 2, 0, 0, 7, 7), ...F(-20, -4, 0, 20, -34, -26), px: 4, pz: -8.5, yaw: -40, twist: -16, pitch: 12, bend: 8, side: -1, ...ahead }, AT_QUIVER),
  drawn(SN_LONG - 2.4, -16, 32, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...G, pz: -8 }),
  guard(SN_LONG),
], { hit: SN_HIT * FR });
export const SN_FETCH = [SN_LONG - 5, SN_LONG - 2.4] as const;
/** RALLY (Volley's place): two fingers to his lips, a whistle, the bow thrown up to the sky and brought down the way they are to go. */
export const RA_HIT = 11, RA_LONG = 30;
export const RALLY: Motion = ((): Motion => {
  const tall: P = { ...L(20, 3, 0, 0, 16, 16), ...F(-22, -4, 0, 10, -40, -28), px: -3, py: 0, pz: -3, yaw: -30, twist: 2, pitch: -6, roll: 0, bend: -14, side: -4, faceTurn: 14, faceUp: 14, faceTilt: -2 };
  return flow([
    guard(0),
    hatward(4, [54, -18, 0.95], [8.6, -2.6, -4.6], [44, -12, 56], { ...tall, pz: -8, pitch: 4, bend: 2, faceUp: 0 }, [0.1, -1, -0.5]),
    hatward(8, [62, -14, 0.98], [8.6, -2.6, -4.6], [40, -4, 56], { ...tall, pz: -5, pitch: -6, bend: -12, faceUp: 10 }, [0.1, -1, -0.4]),
    loose(RA_HIT, [82, 52, 1], [-70, -34, 0.94], [6, 6, -38], tall, { er: [-0.3, -0.8, -0.5] }),
    loose(15, [80, 58, 1], [-78, -38, 0.92], [4, 10, -34], { ...tall, pz: -2.2, ...F(-22, -4, 0, 18, -40, -28), bend: -16 }, { er: [-0.3, -0.8, -0.5] }),
    loose(19.5, [6, 6, 1], [-120, -40, 0.9], [8, 2, 34], { ...tall, ...L(25, 2, 0, 0, 8, 8), px: 8, pz: -9, yaw: -46, twist: -22, pitch: 14, bend: 2, faceTurn: 0, faceUp: 0 }, { er: [-0.6, -0.8, 0] }),
    loose(RA_LONG - 5, [8, -14, 0.94], QUIVER, [16, -24, 56], { ...L(19, 2, 0, 0, 7, 7), ...F(-20, -4, 0, 20, -34, -26), px: 4, pz: -8.5, yaw: -40, twist: -16, pitch: 12, bend: 8, side: -1, ...ahead }, AT_QUIVER),
    drawn(RA_LONG - 2.4, -16, 32, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...G, pz: -8 }),
    guard(RA_LONG),
  ], { hit: RA_HIT * FR });
})();
export const RA_FETCH = [RA_LONG - 5, RA_LONG - 2.4] as const;

// --- THE ROLL: thirteen pictures, the last two up out of it ------------------------------------------------------------------------------------------------
export const ROLL = 13;
/** Him balled up in his own room: where his feet, knees and hands are from the middle of his hips, before he is turned over by `deg` (forward). */
export function rollAt(f: number): Posed {
  const smooth = (k: number): number => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
  const over = 360 * ((): number => { const k = Math.max(0, Math.min(1, (f - 0.6) / 9.4)); return 0.25 * k + 0.75 * smooth(k); })(), tuck = smooth(f / 2.6) * smooth((12.6 - f) / 3.2);
  const c = cosd(over), s = sind(over), turn = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s];
  // (how high his hips are: down as he goes over his shoulder, up again with his feet under him)
  const low = 15.5 - 1.5 * cosd(over), standing = B.ankle + B.shank + B.thigh, hip = low + (standing - 15 - low) * (1 - tuck);
  const lean = 58 * tuck + 22 * (1 - tuck), q = { ...bones({}) } as Posed & Record<string, number>, hipC: V3 = [0, 0, hip];
  const foot = (S: 'l' | 'r', sg: number, x: number, z: number): void => {
    const v = turn([x, 0, z]), a = add(hipC, v), g = tuck, sx = S === 'l' ? 15 : -17, X = sx + (a[0] - sx) * g, Z = Math.max(0, (a[2] - B.ankle) * g), kn = turn([0.75, 0, 0.6]);
    q[`${S}fx`] = X; q[`${S}fy`] = sg * 0.4; q[`${S}fz`] = Z; q[`${S}fp`] = ((over + 30 * tuck + 180) % 360) - 180; q[`${S}ft`] = S === 'l' ? 4 : -10;
    q[`${S}k`] = 0; const e = Math.atan2(kn[2], Math.abs(kn[0])) / D; q[`${S}kUp`] = kn[0] < 0 ? 180 - e : e;
  };
  foot('l', 1, 3, -15); foot('r', -1, -3, -14);
  Object.assign(q, { px: 0, py: 0, pz: hip - standing, yaw: -24 * (1 - tuck) - 8 * tuck, pitch: over + lean * 0.45, roll: 14 * tuck * Math.sin(over * D * 0.5), twist: -12, bend: 20 + 44 * tuck, side: 0, hunch: 26 * tuck, shrug: 0.5 * tuck, faceTurn: 0, faceUp: -(over + lean + 26 * tuck) + (over > 300 ? 360 * 0 : 0), faceTilt: 0 });
  const s1 = solve(B, q); q.lfz += Math.max(0, -Math.min(s1.heelL[2], s1.toeL[2])); q.rfz += Math.max(0, -Math.min(s1.heelR[2], s1.toeR[2]));
  // (the bow is held out to his left, along the way he goes, clear of the floor; the right hand on his shin, then down before him as he comes up)
  const sh = solve(B, q), fwd = turn([1, 0, 0]), up = turn([0, 0, 1]);
  const bl = add(mul(fwd, 9), add(mul([0, 1, 0], 15 + 3 * tuck), mul(up, -7 - 3 * tuck))), hl = add(sh.shoulderL, mul(norm(bl), Math.min(ARM * 0.96, Math.hypot(...bl)))), hr = add(sh.shoulderR, mul(norm(add(mul(fwd, 9), add([0, -2, 0], mul(up, -11)))), ARM * 0.72));
  const fl: V3 = [hl[0], hl[1], Math.max(7, hl[2])], fr: V3 = [hr[0], hr[1], Math.max(2.5, hr[2])], dl = sub(fl, sh.shoulderL), dr = sub(fr, sh.shoulderR);
  Object.assign(q, { lhIn: 1, lhx: dl[0], lhy: dl[1], lhz: dl[2], rhIn: 1, rhx: dr[0], rhy: dr[1], rhz: dr[2], wAz: 86, wEl: 14, wRoll: 84, draw: 0, stow: 0, prop: 0 });
  q.le = elbowFor(B, q, true, [0, 1, 0.1], 0); q.re = elbowFor(B, q, false, add([0, -1, 0], mul(up, -0.2)), 0);
  return q;
}

// --- THE FALL: 49 pictures; on his back from the thirtieth --------------------------------------------------------------------------------------------------
export const FALL = 49;
export const FALLS: Motion = ((): Motion => {
  const flat: P = { lfx: 29, lfy: 3, lfz: 1, lfp: -74, lft: 20, lk: 20, lkUp: 78, rfx: 27, rfy: -5, rfz: 1, rfp: -70, rft: -26, rk: -24, rkUp: 78, px: -4, py: 0, pz: -33.2, yaw: 0, pitch: -88, roll: 0, twist: 0, bend: -1, side: 4, faceTurn: 0, faceUp: 88, faceTilt: 20 };
  const down = (f: number, l: V3, r: V3, bow: readonly [number, number, number], p: P): At => { const q = { ...flat, ...p }, s = at0(q); return { f, p: { ...q, wAz: bow[0], wEl: bow[1], wRoll: bow[2], draw: 0 }, l: add(s.shoulderL, l), r: add(s.shoulderR, r), el: [0, 1, 0.4], er: [0, -1, 0.4], strung: false, turn: 0 }; };
  return flow([
    guard(0),
    loose(2, [40, 10, 0.96], [-72, 4, 0.88], [34, -4, 20], { ...L(14, 2, 3, -20, 8, 8), ...F(-21, -5, 0, 0, -30, -22), px: -6, pz: -6, yaw: -26, twist: 12, pitch: -14, roll: -4, bend: -20, side: -5, faceTurn: -10, faceUp: 30, faceTilt: 12 }, { er: [-0.3, -0.9, -0.5] }),
    loose(8, [54, -8, 0.95], [-88, -14, 0.9], [50, -14, 30], { ...L(9, 2, 0, 0, 10, 10), ...F(-25, -5, 0, 0, -30, -20), px: -12, pz: -10, yaw: -20, twist: 6, pitch: -12, roll: -5, bend: -12, side: -6, faceTurn: -6, faceUp: 6, faceTilt: 12 }, { er: [-0.3, -0.9, -0.5] }),
    // (he looks for a moment as if he would hold himself; his head comes down)
    loose(15, [46, -40, 0.9], [-60, -62, 0.86], [46, -20, 50], { ...L(12, 3, 0, 0, 14, 16), ...F(-20, -5, 0, 0, -24, -16), px: -7, pz: -14, yaw: -14, twist: 0, pitch: 12, roll: 0, bend: 18, side: 2, faceTurn: 4, faceUp: -24, faceTilt: 6 }, { er: [-0.5, -0.9, -0.2] }),
    loose(21, [64, -24, 0.94], [-76, -30, 0.9], [66, -12, 66], { lfx: 15, lfy: 3, lfz: 0, lfp: 0, lft: 14, lk: 18, lkUp: 30, rfx: 6, rfy: -5, rfz: 0, rfp: 0, rft: -20, rk: -20, rkUp: 30, px: -13, pz: -23, yaw: -8, twist: 0, pitch: -14, roll: 0, bend: 6, side: 2, faceTurn: 0, faceUp: 6, faceTilt: 8 }, { er: [-0.3, -0.9, -0.3] }),
    down(26, [2, 20, 8], [0, -18, 10], [84, 4, 84], { lfx: 21, lfz: 3, lfp: -30, lkUp: 60, rfx: 17, rfz: 2, rfp: -24, rkUp: 60, px: -13, pz: -33, pitch: -62, bend: 4, faceUp: 44 }),
    down(30, [4, 22, 0.5], [-4, -25, -1], [88, 1, 88], { lfz: 7, lfp: -62, lfx: 27, rfx: 22, rfz: 4, pitch: -89, bend: -2, px: -6, faceUp: 74 }),
    down(33.5, [5, 21, 2.5], [-5, -24, 2], [88, 3, 87], { lfx: 28, lfz: 2, rfx: 23, rfz: 1.5, pz: -32.6, pitch: -84, bend: 4, px: -5, faceUp: 62 }),
    down(38, [6, 22, 0], [-8, -25, -4], [89, 0, 89], { px: -4.4 }),
    down(FALL - 1, [6.5, 22, 0], [-8, -25, -4.5], [89, 0, 89], {}),
  ]);
})();
