// THE PORTAL: a prize wheel that throws one into a nightmare, built by an old wordsmith out of what he had: rune stones, one for each place, in an iron hoop, two wagon beams, two
// wagon wheels, a lot of rope and no patience. This file knows the wheel, its tongue and what bears it; each town stands it in its own place (`hall`, `camp`, `rim`).
//   IT TURNS: `wheel(turn)` is the wheel at any angle, made solid anew: stones, chips and shadows are right in every picture, nothing is a flat picture rotated.
//   A SIGN TO EACH STONE (`SIGNS`), two or three strokes, cut for the place that stone leads to; the four black ones are the great bosses'.
//   ITS LIGHT (`strength`) is laid over a place by godot, in any colour (portal.gd): how strong it falls on each dot is all that is baked.
//   Along the wall: a its angle from the top, the way a clock goes; r how far from its middle; t across a stone, w out of the wheel's face (toward the eye).
import * as A from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { CANVAS, EMBER, IRON, SNOW, STONE, TEAL, WOOD, light, take } from './town_things';
import type { Step } from './town_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = Math.PI * 2;
/** Which place each stone leads to, round the wheel; every fifth place's stone is black. No two black ones face each other, or are a quarter apart.
 *  THIS LIST IS THE WHEEL: a new level is its number put in here, its sign in SIGNS, its view and its light in tools/portal_shared.ts, its wind in godot/scripts/portal.gd WINDS; then the three towns and
 *  `shared` baked again. How many stones there are, how broad each is, how far one step turns, all follow from its length (30 at the most: a dot has five bits for whose stone it is). */
export const PLACE_OF = [9, 5, 1, 13, 10, 7, 16, 3, 12, 18, 2, 15, 8, 11, 20, 6, 21, 4, 19, 22, 14, 23, 17];
export const STONES = PLACE_OF.length, PITCH = PI2 / STONES, STEPS = STONES * 8;
/** Its hoop, the stones' outer end, their inner one (each a little its own), half its thickness, how high its middle stands. */
export const R = 2.3, RO = 2.16, RI = 1.47, THICK = 0.21, HIGH = 2.42;
export const isBlack = (k: number): boolean => PLACE_OF[k] % 5 === 0;
/** (one wedge is of oak: he had run out of stone) */
export const OAK = 17;

// --- the signs ---
type Stroke = [number, number, number, number] | { c: [number, number]; r: number; from: number; to: number; k?: number };
const D = Math.PI / 180;
/** (each looked at alone and turned: no upright with raised arms, no arrow, no zigzag with a bar, no cross in a ring, no lozenge on legs, no two bolts, nothing that turns about a point with bent arms)
 *  Lines from a to b, or bows (their middle, how far, from and to in degrees, 0 to the right, 90 up; `k`: how high for its width). x to the right, y outward, both -1 to 1. */
export const SIGNS: Record<number, Stroke[]> = {
  1: [{ c: [0, 0.52], r: 0.4, from: 0, to: 360, k: 0.86 }, { c: [0, 0.52], r: 0.16, from: 0, to: 360 }, { c: [0, 0.52], r: 0.03, from: 0, to: 360 }, [0, 0.12, 0, -0.9], [0, -0.82, 0.5, -0.82], [0, -0.42, 0.42, -0.42]], // a key with a heavy bow, two teeth: the prison
  2: [[-0.42, -0.94, -0.12, 0.92], [-0.24, 0.36, 0.46, 0.8], [-0.24, 0.36, 0.54, 0.5], [-0.24, 0.32, 0.54, 0.16], [-0.24, 0.3, 0.44, -0.12], { c: [-0.3, 0.34], r: 0.86, from: -32, to: 34 }, [-0.24, 0.36, -0.62, 0.5]], // an axe, its blade broad at the edge, a spike behind it: the headsman's yard
  3: [{ c: [0.5, 0.1], r: 0.86, from: 118, to: 236 }, { c: [-0.36, -0.04], r: 0.8, from: -52, to: 34 }, [0.06, 0.0, 0.06, -0.36], [-0.62, -0.92, 0.7, -0.92], [-0.3, -0.12, 0.42, -0.12], [-0.22, -0.32, 0.32, -0.32], [-0.22, 0.1, 0.36, 0.1], [-0.14, 0.3, 0.24, 0.3]], // a flame over its coals: the foundry
  4: [{ c: [0, 0.26], r: 0.66, from: 0, to: 180, k: 1.02 }, { c: [0, 0.26], r: 0.4, from: 0, to: 180 }, [-0.66, 0.26, -0.66, -0.62], [-0.4, 0.4, -0.4, -0.62], [-0.13, 0.6, -0.13, -0.62], [0.13, 0.6, 0.13, -0.62], [0.4, 0.4, 0.4, -0.62], [0.66, 0.26, 0.66, -0.62], [-0.98, -0.84, 0.98, -0.84]], // a dark gate on its step: the chapel
  5: [{ c: [1.5, 0], r: 1.72, from: 147, to: 213, k: 1.02 }, [-0.4, 0.78, 0.5, 0.56], [-0.74, 0.34, 0.3, 0.26], [-0.72, -0.1, 0.22, -0.12], [-0.66, -0.54, 0.44, -0.5]], // a wound, sewn: the Fleshmancer
  6: [[-0.98, 0.72, -0.62, 0.72], [-0.62, 0.72, -0.62, 0.16], [-0.62, 0.16, -0.26, 0.16], [-0.26, 0.16, -0.26, -0.42], [-0.26, -0.42, 0.06, -0.42], [0.06, -0.42, 0.06, -0.86], [0.06, -0.86, 0.9, -0.86], [0.62, 0.98, 0.62, 0.3], [0.46, 0.14, 0.78, 0.14], [0.46, -0.12, 0.78, -0.12], [-0.94, 0.62, -0.94, -0.86], [-0.76, 0.5, -0.76, -0.86], [-0.5, 0.06, -0.5, -0.86], [-0.3, -0.1, -0.3, -0.86], [-0.94, -0.86, 0.1, -0.86], [-0.1, -0.5, -0.1, -0.86]], // steps down to one block on a hook: the quarry
  7: [[-0.95, -0.06, 0.95, -0.06], { c: [0.06, -0.06], r: 0.46, from: 0, to: 180 }, [0.06, 0.68, 0.06, 0.98], [-0.52, 0.42, -0.74, 0.62], [0.64, 0.42, 0.86, 0.62], [-0.66, -0.1, -0.5, -0.6], [-0.34, -0.1, -0.5, -0.6], [0.14, -0.1, 0.32, -0.94], [0.5, -0.1, 0.32, -0.94]], // the sun comes up over an edge, two points of ice hang under it: the ledge
  8: [[-0.5, 0.46, 0.3, 0.46], [-0.54, 0.22, 0.42, 0.22], [-0.6, -0.02, 0.46, -0.02], [-0.8, -0.26, 0.52, -0.26], [-0.86, -0.5, 0.74, -0.5], [-0.96, -0.74, 0.96, -0.74], [-0.96, -0.9, 0.96, -0.9], { c: [0.66, 0.78], r: 0.11, from: 0, to: 360 }], // a table of rock, bed upon bed, and the low sun over it: the canyon
  9: [{ c: [-0.6, 0.12], r: 1.1, from: -52, to: 54 }, { c: [0.52, 0.12], r: 1.1, from: 126, to: 232 }, [-0.04, -0.98, -0.04, 0.3], [-0.04, -0.86, 0.5, -0.66], [-0.24, -0.62, -0.24, 0.72], [-0.4, -0.3, -0.4, 0.5]], // a leaf on its twig, one half dark: the wood
  10: [{ c: [0, -0.56], r: 1.12, from: 32, to: 148 }, { c: [0, 0.56], r: 1.12, from: 212, to: 328 }, { c: [0, 0], r: 0.13, from: 0, to: 360 }, { c: [0, 0], r: 0.02, from: 0, to: 360 }], // an eye: the Drowned Eye
  11: [{ c: [0, 0.12], r: 0.46, from: 0, to: 180, k: 1.5 }, [-0.46, 0.12, -0.7, -0.5], [0.46, 0.12, 0.7, -0.5], [-0.7, -0.5, 0.7, -0.5], { c: [0, -0.78], r: 0.1, from: 0, to: 360 }, [-0.2, 0.62, 0.2, 0.62], [-0.32, 0.38, 0.32, 0.38], [-0.36, 0.14, 0.36, 0.14]], // a bell, dark in its crown: the crier
  12: [{ c: [0, -0.24], r: 0.5, from: 148, to: 392 }, [-0.43, 0.03, 0, 0.9], [0.43, 0.03, 0, 0.9], { c: [0, -0.24], r: 0.16, from: 200, to: 300 }, [-0.3, -0.42, 0.3, -0.42], [-0.34, -0.2, 0.34, -0.2], [-0.2, -0.6, 0.2, -0.6]], // a drop, heavy below: the cistern
  13: [{ c: [-0.56, 0.24], r: 0.19, from: 0, to: 360 }, { c: [-0.56, 0.24], r: 0.04, from: 0, to: 360 }, [-0.56, 0.34, -0.56, 0.8], { c: [0.56, 0.4], r: 0.19, from: 0, to: 360 }, { c: [0.56, 0.4], r: 0.04, from: 0, to: 360 }, [0.56, 0.5, 0.56, 0.96], { c: [0, -0.72], r: 0.19, from: 0, to: 360 }, { c: [0, -0.72], r: 0.04, from: 0, to: 360 }, [0, -0.62, 0, -0.16]], // three drops, one for each ink: the mill
  14: [[-0.94, 0.2, 0.94, 0.2], { c: [0, 0.2], r: 0.64, from: 180, to: 360, k: 1.2 }, [-0.44, -0.86, 0.44, -0.86], [0, 0.2, 0.34, 0.94], { c: [-0.4, 0.62], r: 0.09, from: 0, to: 360 }, [-0.48, -0.02, 0.48, -0.02], [-0.42, -0.24, 0.42, -0.24], [-0.24, -0.44, 0.24, -0.44]], // a mortar on its foot, the pestle in it, a grain that jumps: the physician
  15: [[-0.98, 1.0, 0.92, 0.66], [-0.92, 0.76, 0.74, 0.46], [-0.5, 0.54, 0.4, 0.4], { c: [0.52, -0.42], r: 0.12, from: 0, to: 360 }, [0.52, -0.36, 0.52, -0.2], { c: [-0.36, -0.2], r: 0.06, from: 0, to: 360 }, { c: [-0.02, -0.84], r: 0.12, from: 0, to: 360 }, [-0.02, -0.78, -0.02, -0.62]], // one wet stroke of the brush, and what drips from it: the Censor
  16: [{ c: [0.06, 0.6], r: 0.28, from: -20, to: 190 }, { c: [-0.02, -0.12], r: 0.6, from: 120, to: 372, k: 0.72 }, [-0.22, 0.56, -0.34, 0.24], [0.32, 0.5, 0.56, 0.4], [-0.78, -0.86, 0.78, -0.86], [-0.4, -0.02, 0.42, -0.02], [-0.42, -0.24, 0.46, -0.24], [-0.3, -0.42, 0.34, -0.42], [0.2, -0.1, 0.86, 0.5], [0.36, -0.2, 0.94, 0.16]], // a swan on its water, a wing up: the gardens
  17: [[0, -0.5, -1, 0.2], [0, -0.5, -0.6, 0.74], [0, -0.5, 0, 0.94], [0, -0.5, 0.6, 0.74], [0, -0.5, 1, 0.2], { c: [0, -0.5], r: 0.42, from: 20, to: 160, k: 1.6 }, { c: [0, -0.5], r: 0.62, from: 24, to: 156, k: 1.5 }, { c: [0.2, -0.9], r: 0.06, from: 0, to: 360 }], // a lady's fan, open, its tassel: the masque
  18: [[0, 0.88, 0.58, 0], [0.58, 0, 0, -0.88], [0, -0.88, -0.58, 0], [-0.58, 0, 0, 0.88], [-0.14, 0.34, -0.3, 0.06], [0, 0.8, 0.14, 0.24], [0.14, 0.24, -0.16, -0.06], [-0.16, -0.06, 0.06, -0.5]], // a pane of glass, cracked: the gallery
  19: [[-0.6, -0.72, 0.6, -0.72], [-0.64, -0.48, 0.64, -0.48], [-0.7, -0.24, 0.7, -0.24], [-0.76, 0, 0.76, 0], [-0.8, 0, -0.84, 0.22], [0, 0, 0, 0.3], [0.8, 0, 0.84, 0.22], { c: [-0.86, 0.7], r: 0.07, from: 0, to: 360 }, { c: [0, 0.8], r: 0.07, from: 0, to: 360 }, { c: [0.86, 0.7], r: 0.07, from: 0, to: 360 }], // a crown, a stone over each point: the throne
  20: [[0, 0.3, 0, -0.5], [0.02, 0.36, 0.24, 0.98], [-0.02, 0.36, -0.24, 0.98], [0.1, 0.08, 0.98, 0.44], [0.98, 0.44, 0.86, -0.16], [0.86, -0.16, 0.1, -0.04], [0.1, 0.04, 0.9, 0.14], [0.14, -0.34, 0.5, -0.86], [0.2, -0.36, 0.66, -0.72], [-0.1, 0.08, -0.98, 0.44], [-0.98, 0.44, -0.86, -0.16], [-0.86, -0.16, -0.1, -0.04], [-0.1, 0.04, -0.9, 0.14], [-0.14, -0.34, -0.5, -0.86], [-0.2, -0.36, -0.66, -0.72]], // a moth, her wings open
  21: [{ c: [-0.45, 0.47], r: 1.24, from: 255, to: 374 }, { c: [-0.35, 1.17], r: 1.17, from: 260, to: 340 }, [-0.77, -0.73, -0.42, -0.5], [-0.42, -0.5, -0.8, -0.28], [-0.8, -0.28, -0.55, 0.02], [0.3, -0.45, 0.16, 0.1], { c: [-0.41, 0.72], r: 1.2, from: 262, to: 352 }, { c: [-0.38, 0.95], r: 1.18, from: 262, to: 346 }], // a tusk, broken off where it is thick: the Broken Tusk
  22: [{ c: [0, -0.42], r: 0.3, from: 0, to: 360, k: 0.9 }, { c: [0, -0.42], r: 0.1, from: 0, to: 360 }, { c: [-0.66, 0.1], r: 0.1, from: 0, to: 360, k: 1.5 }, { c: [-0.24, 0.52], r: 0.1, from: 0, to: 360, k: 1.6 }, { c: [0.26, 0.52], r: 0.1, from: 0, to: 360, k: 1.6 }, { c: [0.68, 0.1], r: 0.1, from: 0, to: 360, k: 1.5 }], // a wolf's foot in the snow: the Frozen Fall
  23: [{ c: [0.42, 0.78], r: 0.17, from: 0, to: 360 }, [0.36, 0.6, -0.24, -0.7], [-0.34, 0.46, 0.8, 0.26], { c: [0.06, -0.06], r: 0.8, from: 172, to: 318, k: 0.92 }, [-0.74, 0.06, -0.94, -0.18], [-0.74, 0.06, -0.48, -0.08], [0.66, -0.56, 0.34, -0.58], [0.66, -0.56, 0.72, -0.24], { c: [0.06, -0.06], r: 0.6, from: 196, to: 300, k: 0.92 }, { c: [0.02, -0.1], r: 0.4, from: 205, to: 300, k: 0.92 }], // an anchor that lies on its side: the Last Mooring
};
/** How far a place on a stone's face is from the nearest stroke of a sign. */
export function signAt(place: number, x: number, y: number): number {
  let q = 9;
  for (const s of SIGNS[place]) {
    if (Array.isArray(s)) { const [a, b, c, d] = s, u = c - a, v = d - b, t = mn(1, mx(0, ((x - a) * u + (y - b) * v) / (u * u + v * v))); q = mn(q, Math.hypot(x - a - u * t, y - b - v * t)); } else {
      const k = s.k ?? 1, u = x - s.c[0], v = (y - s.c[1]) / k, an = Math.atan2(v, u) / D, off = (((an - s.from) % 360) + 360) % 360, whole = s.to - s.from >= 360;
      if (whole || off <= s.to - s.from) q = mn(q, ab(Math.hypot(u, v) - s.r) * mn(1, k));
      else for (const e of [s.from, s.to]) q = mn(q, Math.hypot(x - s.c[0] - Math.cos(e * D) * s.r, y - s.c[1] - Math.sin(e * D) * s.r * k));
    }
  }
  return q;
}

// --- the wheel ---
/** How large a sign is cut (half its width, half its height), how thick its strokes. */
export const SU = 0.212 * mn(1, 20.6 / STONES), SV = 0.262, CUT = 0.15;
/** What the light in it and its stones' own fire need to know of a dot: whose stone it is (0 to 19; 31 none), 1 a cut that burns; whether it lies in the joint between two stones, where the light presses through. Set by `wheel`'s own paint. */
export const TOLD = { stone: 31, cut: 0, joint: false };
type Put = (f: F3, m: number | F3, box: number[], v?: F3, o?: Partial<Step>) => void;
const put: Put = (f, m, b, v, o) => { A.add({ f, m, box: b, v, stand: false, ...o }); };
let adding: Step[] | null = null;
/** (as `town_things.take`, for what is told straight to the place) */
export function gather(f: () => void): Step[] { const was = adding, mine: Step[] = (adding = []); f(); adding = was; return mine; }
/** All that is of the portal, by its shape (tools/portal_look.ts `flat`). */
export const MINE = new Set<F3>();
/** WHERE ONE CAN WALK ROUND IT (the camp): all of it stands, cut into slices a tile wide, each at its own depth (`from` along the wall, `y` its plane). Elsewhere it lies in the ground's picture. */
export let ROUND_IT: { from: number; y: number } | null = null;
export const setRoundIt = (q: typeof ROUND_IT): void => { ROUND_IT = q; };
const add: Put = (f, m, b, v, o) => {
  const cut: Partial<Step> = ROUND_IT && o?.stand === undefined && !o?.ghost ? { stand: true, d: ROUND_IT.from + 0.5 + ROUND_IT.y, slice: (x) => Math.max(0, Math.floor(x - ROUND_IT!.from)) } : {};
  const q: Step = { f, m, box: b, v, stand: false, ...cut, ...o }; MINE.add(f); if (adding) adding.push(q); else A.add(q);
};

const put7: Put = (...a) => add(...a);
/** Where the wheel stands: its middle along the wall, its face's own plane (its middle), its foot's height. */
export type At = { x: number; y: number; z: number };
/** (the middle of a stone, along it) */
const MID = (RO + RI) / 2;
const mod = (v: number, n: number): number => ((v % n) + n) % n;
/** The wheel, turned by `turn` (radians, as a clock goes): its stones, its hoop, the pegs the tongue slaps, and what he mended it with. */
export function wheel(P: At, turn: number): Step[] {
  const polar = (x: number, z: number): [number, number] => [Math.hypot(x - P.x, z - P.z), mod(Math.atan2(x - P.x, z - P.z) - turn, PI2)];
  const box = [P.x - R - 0.12, P.y - 0.36, P.z - R - 0.12, P.x + R + 0.12, P.y + 0.52, P.z + R + 0.12];
  // THE STONES: each its own length, its own set in the hoop, its corners knocked off
  const own = Array.from({ length: STONES }, (_, k) => ({ ri: RI + 0.1 * (h2(k, 1, 301) - 0.5) + (isBlack(k) ? -0.05 : 0), w: 0.05 * (h2(k, 2, 301) - 0.5) + (isBlack(k) ? 0.02 : 0), tip: 0.09 * (h2(k, 3, 301) - 0.5), g: 0.014 + 0.012 * h2(k, 4, 301), c: h2(k, 5, 301) }));
  const stone: F3 = (x, y, z) => {
    const [r, a] = polar(x, z);
    if (r < RI - 0.35 || r > R + 0.2) return mx(RI - 0.19 - r, r - R, ab(y - P.y) - 0.3);
    const k = Math.floor(a / PITCH + 0.5) % STONES, da = mod(a + PITCH / 2, PITCH) - PITCH / 2, q = own[k], t = r * Math.sin(da), side = r * Math.sin(ab(da) - PITCH / 2) + q.g, w = y - P.y - q.w - q.tip * (r - MID);
    // (its corners: broken where it was struck off the ledge, the inner two most)
    const e0 = -side, e1 = r - q.ri, e2 = THICK - w, n = noise(t * 9 + k * 7, r * 9, 302), n2 = noise(t * 5 + k * 3, w * 7 + r * 4, 303);
    const cut = 0.02 + 0.075 * mx(0, n - 0.42) + (h2(k, t > 0 ? 1 : 0, 304) > 0.55 ? 0.07 : 0) * mx(0, 1 - e1 * 5);
    let d = mx(side, q.ri - r + 0.03 * (n2 - 0.5), r - RO, ab(w) - THICK);
    d = mx(d, (cut - mn(e0 + e2, e1 + e2, e0 + e1)) * 0.7071 + 0.0);
    return d * 0.9;
  };
  add(stone, (x, _y, z) => (Math.floor(polar(x, z)[1] / PITCH + 0.5) % STONES === OAK ? WOOD : STONE), box, (x, y, z) => {
    const [r, a] = polar(x, z), k = Math.floor(a / PITCH + 0.5) % STONES, da = mod(a + PITCH / 2, PITCH) - PITCH / 2, t = r * Math.sin(da), face = y - P.y > THICK - 0.07 + own[k].w, m = (r - (RO + RI) / 2), black = isBlack(k);
    TOLD.stone = k; TOLD.cut = 0; TOLD.joint = face && ab(da) * r > (PITCH / 2) * r - own[k].g - 0.026;
    const cr = (h2(k, 6, 301) - 0.5) * 0.3, bend = t - cr - 0.12 * (noise(r * 6, k, 305) - 0.5) * 2 - (r - MID) * (h2(k, 7, 301) - 0.5) * 0.9;
    let v: number;
    if (k === OAK) {
      // (the oak one: its grain along it, a knot, two nails; the sign burned in)
      v = 1.9 + (noise(t * 17 + Math.sin(r * 7) * 0.7, r * 2.2, 306) - 0.5) * 2.2;
      if (Math.hypot(t - 0.12, m * 0.7 + 0.12) < 0.035) v = -1.4;
    } else {
      v = (black ? -1.3 : 3.0) + (h2(k, 8, 301) - 0.5) * (black ? 0.3 : 1.5) + (noise(t * 5 + k * 5, r * 5, 307) - 0.5) * (black ? 0.6 : 0.9);
      if (face && ab(da) * r > (PITCH / 2) * r - own[k].g - 0.022) v -= black ? 0.4 : 2.0;
      // (layers, as it lay in the ledge; what weather left)
      if (!black && ab(mod(m * 6.5 + t * (h2(k, 9, 301) - 0.5) * 6 + noise(t * 4, k, 308) * 1.3, 1) - 0.5) > 0.45) v -= 0.6;
      if (face && ab(bend) < 0.014 && h2(k, 10, 301) > 0.45 && noise(r * 5, k * 3, 309) > 0.3) v -= 2.2;
      if (face && noise(t * 11 + 3, r * 11 + k, 310) > 0.83) v -= 0.9;
    }
    if (face) {
      const q = signAt(PLACE_OF[k], t / SU, m / SV);
      if (q < CUT) { TOLD.cut = 1; return k === OAK ? -2.6 : black ? 0.9 : -1.9; }
      // (the cut's own lower edge catches the light)
      if (signAt(PLACE_OF[k], (t - 0.02) / SU, (m - 0.026) / SV) < CUT) return v + (black ? 1.5 : 1.5);
    }
    return v;
  });
  // THE HOOP: iron in three pieces, each overlapping the next under two bolts, hammered round and never quite round; a peg at every joint
  const LAPS = [0.42, 2.7, 4.55], lap = (a: number): number => mn(...LAPS.map((c) => ab(a - c)));
  add((x, y, z) => {
    const [r, a] = polar(x, z);
    if (r < RO - 0.17) return RO - 0.09 - r;
    const over = lap(a) < 0.12 ? 0.03 : 0, dent = 0.02 * (noise(a * 3.2, 1, 311) - 0.5);
    let d = mx(ab(r - (RO + R) / 2 - dent - over / 2) - (R - RO) / 2 - over / 2, ab(y - P.y) - 0.235 - over);
    const j = (mod(a / PITCH, 1) - 0.5) * PITCH * r; // (0 at a joint)
    d = mn(d, capsule(j, y - P.y, r, [0, 0.2, RO + 0.065], [0, 0.42, RO + 0.07], 0.05, 0.045), Math.hypot(j, (y - P.y - 0.44) * 1.2, r - RO - 0.07) - 0.066);
    return d * 0.9;
  }, IRON, box, (x, y, z) => {
    TOLD.stone = 31; TOLD.cut = 0; TOLD.joint = false;
    const [r, a] = polar(x, z), j = (mod(a / PITCH, 1) - 0.5) * PITCH * r, w = y - P.y, c = mod(a / PITCH + 0.5, 1) - 0.5;
    if (w > 0.33) return 2.6;
    // (its outer edge, a hand and a half broad, looks up into the moon: black with forge scale and rust, only its two arrises worn bright; else it stands there as a pale ring, a second wheel)
    if (r > RO + 0.09 && ab(w) < 0.228 && !(lap(a) < 0.12 && r > R + 0.02)) return ab(w) > 0.2 ? -1.4 : -4.4 + (noise(a * 7, w * 9, 313) > 0.62 ? 0.9 : 0) - (ab(j) < 0.05 ? 0.8 : 0);
    if (lap(a) < 0.12) return r > R + 0.02 ? -2.8 : Math.hypot((lap(a) - 0.06) * r, r - RO - 0.07) < 0.035 ? 3 : lap(a) > 0.1 ? -1.6 : 1.2;
    if (ab(j) < 0.085 && w > 0.2) return -1.2; // (the peg's own foot)
    return (ab(c * PITCH * r) < 0.03 && ab(r - RO - 0.07) < 0.03 ? 2.2 : 0.4) + (noise(a * 11, r * 9, 312) - 0.5) * 1.1;
  });
  // WHAT HOLDS IT TOGETHER: two iron cramps over a split stone; rope round the rim where another is in two; oak wedges knocked into the loose joints
  const near = (x: number, z: number, at: number): [number, number] => { const [r, a] = polar(x, z), d = mod(a - at + Math.PI, PI2) - Math.PI; return [r * Math.sin(d), r * Math.cos(d)]; };
  const face = P.y + THICK;
  for (const [k, at] of [[6, 0.13], [6, -0.12], [13, 0.02]]) add((x, y, z) => { const [t, r] = near(x, z, k * PITCH + 0.1 * (k === 13 ? 1.55 : 0)), s = t + (r - MID) * 0.25; return mx(ab(s) - 0.16, ab(r - MID - at) - 0.03, ab(y - face - 0.02) - 0.035); }, IRON, box, (x, _y, z) => { TOLD.stone = 31; TOLD.cut = 0; TOLD.joint = false; const [t] = near(x, z, k * PITCH); return ab(ab(t) - 0.115) < 0.03 ? 2.6 : 1.2; });
  add((x, y, z) => { const [t, r] = near(x, z, 10.5 * PITCH), w = y - P.y, c = mx(ab(r - MID - 0.05) - 0.43, ab(w) - 0.25), n = mod(t / 0.075 + r * 1.2, 1) - 0.5; return mx(ab(c) - 0.03 + ab(n) * 0.022, ab(t + r * 0.0) - 0.155) * 0.8; }, CANVAS, box, (x, _y, z) => { TOLD.stone = 31; TOLD.cut = 0; TOLD.joint = false; const [t, r] = near(x, z, 10.5 * PITCH), n = mod(t / 0.075 + r * 1.2, 1) - 0.5; return ab(n) > 0.36 ? -2 : (mod(r * 11 + t * 9, 1) < 0.3 ? -0.5 : 0.7); });
  for (const [j, big] of [[2.5, 1], [15.5, 1.2], [18.5, 0.9]]) add((x, y, z) => { const [t, r] = near(x, z, j * PITCH), q = (r - RI - 0.08) / 0.3; return mx(ab(t - 0.01) - 0.05 * big * mn(1, 0.55 + q * 0.6), ab(r - RI - 0.22) - 0.17, y - face - 0.05 - 0.09 * q * big, P.y - y) * 0.9; }, WOOD, box, (x, _y, z) => { TOLD.stone = 31; TOLD.cut = 0; TOLD.joint = false; const [, r] = near(x, z, j * PITCH); return r > RI + 0.35 ? 2.4 : 1.4; });
  return [];
}
/** The two wagon wheels it rolls on, turned as it turns them. `side`: -1 the left one, 1 the right. */
export const ROLL = 0.39, ROLL_AT = (R + ROLL) * Math.SQRT1_2;
export function roller(P: At, side: number, turn: number): void {
  const X = P.x + side * ROLL_AT, Z = P.z - ROLL_AT, an = -turn * (R / ROLL) + side * 0.4;
  add((x, y, z) => { const u = x - X, v = z - Z, q = Math.hypot(u, v), a = Math.atan2(u, v) - an; return mx(mn(ab(q - ROLL + 0.045) - 0.045, q - 0.1, mx(ab(Math.sin(a * 5)) * q * 0.2 - 0.022, q - ROLL)), ab(y - P.y) - (q < 0.1 ? 0.17 : 0.06)); }, (x, _y, z) => (Math.hypot(x - X, z - Z) > ROLL - 0.035 || Math.hypot(x - X, z - Z) < 0.06 ? IRON : WOOD),
    [X - ROLL - 0.02, P.y - 0.2, Z - ROLL - 0.02, X + ROLL + 0.02, P.y + 0.2, Z + ROLL + 0.02], (x, _y, z) => { TOLD.stone = 31; TOLD.cut = 0; TOLD.joint = false; const q = Math.hypot(x - X, z - Z); return q > ROLL - 0.035 ? 1.4 : q < 0.1 ? 1.6 : q > ROLL - 0.09 ? 0.2 : 0.9; });
}
/** WHERE THE RING'S LIGHT RUNS TO IT, through the floor's own joints (town_anew.ts `paving` is asked where they are): places one after another, x, y. */
export let LINE: [number, number][] = [];
/** How far along it a place on the floor is, 0 to 1, and how far from it. */
export function lineAt(x: number, y: number): [number, number] {
  let q = 9, at = 0, gone = 0, all = 0;
  for (let i = 1; i < LINE.length; i++) all += Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]);
  for (let i = 1; i < LINE.length; i++) {
    const [a, b] = LINE[i - 1], [c, d] = LINE[i], u = c - a, v = d - b, l = Math.hypot(u, v), t = mn(1, mx(0, ((x - a) * u + (y - b) * v) / (l * l + 1e-9))), e = Math.hypot(x - a - u * t, y - b - v * t);
    if (e < q) (q = e), (at = (gone + l * t) / all);
    gone += l;
  }
  return [at, q];
}
/** Laid from the ring's edge (x0, y0: on a row's joint) along that joint to x1, then up to y1, row by row, by the upright joint nearest. `joints(y)`: where they are between that row's joint and the next one up. */
export function layLine(x0: number, y0: number, x1: number, y1: number, joints: (y: number) => { top: number; at: (near: number) => number }): void {
  LINE = [[x0, y0]];
  let y = y0, x = x1;
  while (y > y1 + 0.01) { const J = joints(y - 0.01); x = J.at(x * 0.5 + x1 * 0.5); LINE.push([x, y], [x, mx(y1, J.top)]); y = J.top; }
}
/** WHERE IT STANDS IN THE CASTLE HALL: in the break in the right back wall. */
export const HALL: At = { x: 14.0, y: 6.4, z: HIGH };
/** A timber from a to b, `rx` half across the wall, `ry` half out of it. */
const timber = (a: number[], b: number[], rx: number, ry: number, v0 = 0, o: Partial<Step> = {}): void => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), d = [0, 1, 2].map((q) => (b[q] - a[q]) / l), s = Math.round(a[0] * 31 + b[2] * 17);
  // (along it: p; across: the two of the place's own ways it lies most across)
  const flat = ab(d[0]) > ab(d[2]), of = (x: number, y: number, z: number): [number, number, number] => { const p = (x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]; return [p, flat ? z - a[2] - d[2] * p : x - a[0] - d[0] * p, y - a[1] - d[1] * p]; };
  add((x, y, z) => { const [p, u, w] = of(x, y, z), wane = 0.018 * noise(p * 2.3, s, 320); return mx(ab(u) - rx + wane, ab(w) - ry + wane, -p, p - l, (ab(u) + ab(w)) * 0.7071 - (rx + ry) * 0.7071 + 0.03) * 0.92; }, WOOD,
    [mn(a[0], b[0]) - rx - 0.05, mn(a[1], b[1]) - ry - 0.05, mn(a[2], b[2]) - rx - 0.05, mx(a[0], b[0]) + rx + 0.05, mx(a[1], b[1]) + ry + 0.05, mx(a[2], b[2]) + rx + 0.05], (x, y, z) => {
      const [p, u, w] = of(x, y, z), n = noise(p * 1.4, u * 16 + s, 321), k = noise(p * 2.1 + s, 3, 322);
      // (grain in long strokes, a split that runs with it, a knot; its ends paler)
      if (p < 0.03 || p > l - 0.03) return 1.8 + (mod(Math.hypot(u, w) * 16, 1) < 0.35 ? -1 : 0);
      return v0 + 0.6 + (n > 0.64 ? -1.1 : n < 0.28 ? 0.6 : 0) + (ab(u - 0.03 * Math.sin(p * 3 + s)) < 0.012 && k > 0.5 ? -2.2 : 0);
    }, o);
};
/** Rope wound round where two timbers cross: `n` turns, each a round of its own; round a box (rx, ry, rz) at c. */
function lashing(c: number[], rx: number, ry: number, rz: number, along: 'x' | 'z'): void {
  add((x, y, z) => {
    const a = x - c[0], b = y - c[1], q = z - c[2], u = along === 'x' ? a : q, n = mod(u / 0.07 + 0.25 * (along === 'x' ? q : a) * 4, 1) - 0.5, d = along === 'x' ? mx(ab(b) - ry, ab(q) - rz) : mx(ab(a) - rx, ab(b) - ry);
    return mx(d - 0.045 + ab(n) * 0.045, (along === 'x' ? ab(a) - rx : ab(q) - rz)) * 0.75;
  }, CANVAS, [c[0] - rx - 0.08, c[1] - ry - 0.08, c[2] - rz - 0.08, c[0] + rx + 0.08, c[1] + ry + 0.08, c[2] + rz + 0.08], (x, _y, z) => { const u = along === 'x' ? x - c[0] : z - c[2], n = mod(u / 0.07 + 0.25 * (along === 'x' ? z - c[2] : x - c[0]) * 4, 1) - 0.5; return ab(n) > 0.36 ? -2.2 : 0.2; });
}
/** A rope pulled tight from a to b, sagging a little. */
function rope(a: number[], b: number[], r = 0.028): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), sag = 0.025 * l, N = 6, K = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t - (q === 2 ? sag * 4 * t * (1 - t) : 0)); });
  add((x, y, z) => { let q = 9; for (let i = 0; i < N; i++) q = mn(q, capsule(x, y, z, K[i], K[i + 1], r, r)); return q; }, CANVAS,
    [mn(a[0], b[0]) - 0.05, mn(a[1], b[1]) - 0.05, mn(a[2], b[2]) - 0.05 - sag, mx(a[0], b[0]) + 0.05, mx(a[1], b[1]) + 0.05, mx(a[2], b[2]) + 0.05], (x, _y, z) => (mod(x * 9 + z * 11, 1) < 0.35 ? 1.4 : 3), { clear: true });
}
/** The pictures of the tongue: sprung back past its rest, at rest, pushed aside further and further. */
export const TONGUE = [-0.35, 0, 0.25, 0.5, 0.75, 1];
/** How high the beam over it is. */
export const beamOf = (P: At): number => P.z + R + 0.44;
/** Its shadow alone (the wheel that is seen is laid over the place by godot). */
export function shadow(P: At): void {
  add((x, y, z) => { const r = Math.hypot(x - P.x, z - P.z); return mx(r - R, RI - r, ab(y - P.y) - 0.22); }, STONE, [P.x - R, P.y - 0.25, P.z - R, P.x + R, P.y + 0.25, P.z + R], undefined, { ghost: true });
}
/** The sword off its nail (the warped wordsmith's level): how far it hangs round by the one that is left, in degrees. */
export const SWINGS = [-78, -52, -26, 26, 52, 78];
/** THE TONGUE: a bent old sword, two nails through it into the beam; `k` how far the peg has pushed its point aside (-1 to 1; it springs back). `swing`: turned so far round its nail. */
export function tongue(P: At, beam: number, k = 0, swing = 0): void {
  const NX = P.x + 0.14, NZ = beam + 0.02, C = Math.cos(swing * D), N = Math.sin(swing * D);
  const add: Put = swing ? (f, m, b, v, o) => { const w = (g: any) => (typeof g === 'function' ? (x: number, y: number, z: number) => g(NX + (x - NX) * C - (z - NZ) * N, y, NZ + (x - NX) * N + (z - NZ) * C) : g), far = 3.0; put7(w(f), w(m), [NX - far, b[1], NZ - far, NX + far, b[4], NZ + far], w(v), o); } : put7;
  // (its line from the pommel down to the point, bowed by its own spring; w out of the wall)
  const X = P.x, y0 = P.y + 0.36, zt = P.z + RO - 0.1, top = beam + 0.66, guard = beam + 0.3, box = [X - 0.85, y0 - 0.14, zt - 0.04, X + 1.0, y0 + 0.45, top + 0.12];
  const line = (z: number): [number, number] => { const t = mn(1, mx(0, (top - z) / (top - zt))); return [X + 0.2 - 0.2 * t + 0.12 * Math.sin(t * 3.14) + k * 0.52 * Math.pow(t, 2.4), y0 + 0.17 * mx(0, t - 0.35)]; };
  const wide = (z: number): number => { const t = (guard - z) / (guard - zt); return 0.14 - 0.02 * t - mx(0, t - 0.76) * 0.5; };
  add((x, y, z) => { const [cx, cy] = line(z), u = x - cx, w = y - cy, nick = noise(z * 9, u > 0 ? 1 : 0, 330) > 0.7 ? 0.022 : 0; return mx(ab(u) * 0.95 + ab(w) * 1.6 - wide(z) + nick, z - guard, zt - z) * 0.7; }, IRON, box, (x, _y, z) => { const u = x - line(z)[0], e = wide(z) - ab(u); return light(IRON, e < 0.026 ? 1 : ab(u - 0.012) < 0.016 ? 5 : u < 0 ? (e < 0.062 ? 8 : 7) : 6); });
  add((x, y, z) => { const [cx, cy] = line(z), g = line(guard); return mn(mx(ab(x - g[0]) - 0.29, ab(y - g[1]) - 0.05, ab(z - guard + 0.22 * ab(x - g[0])) - 0.05), mx(oct(x - cx, y - cy, 0.05 + 0.008 * Math.sin(z * 80)), guard - z, z - top), Math.hypot(x - line(top)[0], y - line(top)[1], z - top - 0.02) - 0.085) * 0.85; }, (_x, _y, z) => (z > guard + 0.06 && z < top - 0.05 ? WOOD : IRON), box, (_x, _y, z) => (z > guard + 0.06 && z < top - 0.05 ? (mod(z * 13, 1) < 0.4 ? -1.4 : 0.4) : 2.8));
  for (const [q, s] of [[beam + 0.02, 1]]) add((x, y, z) => { const [cx, cy] = line(q); return mn(capsule(x, y, z, [cx + s * 0.05, cy - 0.05, q], [cx + s * 0.05, cy + 0.11, q], 0.034, 0.034), capsule(x, y, z, [cx + s * 0.05, cy + 0.1, q], [cx - s * 0.09, cy + 0.08, q + 0.04], 0.034, 0.038)); }, IRON, box, () => -1.6);
}
/** A dressed stone knocked out of the wall: turned, tipped, a corner gone. */
export function block(x0: number, y0: number, z0: number, turn: number, tip: number, i: number, o: Partial<Step> = {}): void {
  const long = 0.27 + 0.13 * h2(i, 343), deep = 0.19 + 0.05 * h2(i, 342), high = 0.135, c = Math.cos(turn), sn = Math.sin(turn), cp = Math.cos(tip), sp = Math.sin(tip), e = long + 0.16, gone = h2(i, 345);
  add((x, y, z) => { const a = x - x0, b = y - y0, u0 = a * c + b * sn, w = b * c - a * sn, q0 = z - z0, u = u0 * cp + q0 * sp, q = q0 * cp - u0 * sp, A3 = ab(u) - long, B3 = ab(w) - deep, C3 = ab(q) - high; return mx(A3, B3, C3, (A3 + B3) * 0.7071 + 0.02 + 0.04 * noise(q * 9 + i, u * 3, 344), (A3 + C3) * 0.7071 + 0.016, (B3 + C3) * 0.7071 + 0.016, gone > 0.45 ? (u * (gone > 0.7 ? 1 : -1) + w + q) * 0.577 - (long + deep + high) * 0.4 - 0.03 * noise(u * 9, w * 9 + i, 349) : -1) * 0.85; }, STONE,
    [x0 - e, y0 - e, mx(0, z0 - 0.45), x0 + e, y0 + e, z0 + 0.45], (x, y, z) => 1.3 + (h2(i, 346) - 0.5) * 1.0 + (noise(x * 7 + i, z * 7 + y * 6, 347) - 0.5) * 0.9, o);
}
/** The chalk drawing of the children, whose beam it is. */
export let chalkOf: (u: number, v: number) => number = () => 9;
export const setChalk = (f: (u: number, v: number) => number): void => { chalkOf = f; };
/** What bears the wheel: two wagon beams along its foot, one before it and one behind, its two rollers' axles bedded in them; behind it two posts, over it a beam, all lashed. */
export function sill(P: At): number {
  const X = P.x, y = P.y, top = beamOf(P);
  // (the front one is the beam that barred the gate: iron at its ends, the chalk on it still)
  const FY = y + 0.5, H = 0.24;
  for (const [w, x0, x1, front] of [[FY, X - 1.98, X + 1.98, 1], [y - 0.42, X - 2.12, X + 2.05, 0]]) add((a, b, z) => mx(a - x1, x0 - a, ab(b - w) - 0.15 + 0.015 * noise(a * 2, z * 3, 350), ab(z - H) - H + 0.012 * noise(a * 3, b * 4, 351), (ab(b - w) + ab(z - H)) * 0.7071 - 0.245) * 0.92, (a) => (front && ab(ab(a - X) - 1.86) < 0.09 ? IRON : WOOD), [x0 - 0.02, w - 0.18, 0, x1 + 0.02, w + 0.18, H * 2 + 0.03], (a, b, z) => {
    if (front && b > w + 0.1 && ab(a - X) < 1.72 && chalkOf((a - X) / 1.13 + 0.08, (z - H - 0.03) / 1.42) < 0.0125) return (S.m = CANVAS), 3.2;
    const n = noise(a * 1.3, z * 15 + b * 9, 352); return 0.7 + (n > 0.64 ? -1.1 : n < 0.28 ? 0.5 : 0) + (S.m === IRON ? 0.5 : 0);
  });
  // (the axles' beds: a block of iron on each beam, a pin through both)
  for (const s of [-1, 1]) add((a, b, z) => { const u = a - X - s * ROLL_AT, v = z - P.z + ROLL_AT; return mn(mx(ab(u) - 0.13, ab(ab(b - y - 0.04) - 0.46) - 0.1, ab(v) - 0.13), mx(Math.hypot(u, v) - 0.05, ab(b - y - 0.04) - 0.62)); }, IRON, [X + s * ROLL_AT - 0.15, y - 0.65, 0.2, X + s * ROLL_AT + 0.15, y + 0.7, 0.75], (_a, _b, z) => (z > 0.5 ? 1.4 : 0.4));
  return top;
}
/** In the hall: that, and THE POSTS behind it, leaning in to their beam; the beam over it, not quite level. */
export function trestle(P: At): number {
  const X = P.x, y = P.y, top = sill(P);
  const tilt = 0.03, BY = y + 0.0;
  timber([X - 1.86, y - 0.7, 0], [X - 1.8, BY, top - 0.14 - tilt * 1.8], 0.14, 0.13, 0.2);
  timber([X + 1.92, y - 0.7, 0], [X + 1.84, BY, top - 0.14 + tilt * 1.84], 0.13, 0.13, -0.2);
  timber([X - 2.62, BY + 0.06, top - tilt * 2.62], [X + 2.5, BY + 0.06, top + tilt * 2.5], 0.145, 0.16, 0.5);
  for (const s of [-1, 1]) lashing([X + s * 1.82, BY + 0.05, top + tilt * s * 1.82], 0.16, 0.18, 0.17, 'x'), lashing([X + s * 1.83, BY - 0.03, top - 0.3 + tilt * s * 1.8], 0.16, 0.16, 0.09, 'z');
  return top;
}
/** THE HALL: the break in its wall, what he broke out of it heaped to both sides, ropes from the beam to the walls. */
export function hallBreak(): void {
  const X = HALL.x;
  // (block by block, course by course, deepest behind the wheel)
  A.carve((x, y, z) => {
    if (x < 12.0 || x > 15.98) return 0.4;
    const c = Math.floor(z / 0.27), q = Math.floor((x + (c & 1) * 0.25) / 0.5), w = Math.floor((y + (c & 1) * 0.25) / 0.5), at = 0.5 + 0.7 * ab(x - X) * 0.55 + 1.1 * h2(q, w, 360) + mx(0, 5.0 - y) * 0.12;
    return mx(at - z, x - 15.98, 12.0 - x, y - 6.3, 2.6 - y);
  }, [12, 2.6, 0, 15.99, 6.3, 3.4]);
}
/** THE TORN EDGE of the break where one sees it, over the wheel's right shoulder: the wall's head gone, brick by brick; what stayed sticks out or hangs, snow on its upper side and nowhere else. */
function torn(): void {
  const C = 0.27, L = 0.52, off = (c: number): number => (c & 1) * L * 0.5;
  // (how far down a brick's place is gone: most by the wheel, then in steps up to where the wall still has its head)
  const foot = (x: number): number => 2.62 + mx(0, x - 16.3) * 0.36;
  A.carve((x, y, z) => {
    if (x < 15.5 || x > 18.1 || z < 2.3) return 0.4;
    const c = Math.floor(z / C), q = Math.floor((x + off(c)) / L), at = foot((q + 0.5) * L - off(c)) + 0.34 * (h2(q, c, 390) - 0.5) * 2;
    return mx(at - (c + 0.5) * C, x - 18.05, 15.55 - x, y - 6.3, 4.7 - y) < 0 ? -0.05 : 0.05;
  }, [15.5, 4.7, 2.3, 18.1, 6.3, 3.6]);
  const B: [number, number, number, number, number][] = [
    // x, y, z of its middle, turned, tipped: still in their bed and far out of it; two that hang; three that lie loose on the edge
    [16.12, 6.02, 2.8, 0.1, 0.0], [16.62, 6.08, 2.72, -0.22, -0.1], [17.18, 6.04, 2.96, 0.16, 0.05], [16.36, 5.5, 3.02, 0.5, 0.1], [16.86, 5.45, 3.05, -0.3, -0.12], [17.62, 5.96, 3.16, 0.3, 0.1], [17.42, 5.4, 3.26, 1.1, -0.08], [15.86, 5.7, 3.1, 0.9, 0.32], [16.5, 5.9, 3.3, -0.5, 0.42], [17.05, 5.7, 3.38, 0.7, -0.2]];
  B.forEach(([x, y, z, t, q], i) => brick(x, y, z, t, q, i));
}
function brick(x0: number, y0: number, z0: number, turn: number, tip: number, i: number): void {
  const long = 0.24 + 0.05 * h2(i, 391), deep = 0.17, high = 0.115, c = Math.cos(turn), sn = Math.sin(turn), cp = Math.cos(tip), sp = Math.sin(tip), of = (x: number, y: number, z: number): F3R => { const a = x - x0, b = y - y0, u0 = a * c + b * sn, q0 = z - z0; return [u0 * cp + q0 * sp, b * c - a * sn, q0 * cp - u0 * sp]; };
  add((x, y, z) => { const [u, w, q] = of(x, y, z), A3 = ab(u) - long, B3 = ab(w) - deep, C3 = ab(q) - high - (q > 0 ? 0.03 * noise(u * 7 + i, w * 7, 392) : 0), k = h2(i, 393); return mx(A3, B3, C3, (A3 + C3) * 0.7071 + 0.014, (A3 + B3) * 0.7071 + 0.012 + 0.03 * noise(q * 9, i, 394), k > 0.5 ? (u * (k > 0.75 ? 1 : -1) + w - q) * 0.577 - (long + deep + high) * 0.37 : -1) * 0.85; }, STONE,
    [x0 - 0.42, y0 - 0.42, z0 - 0.3, x0 + 0.42, y0 + 0.42, z0 + 0.34], (x, y, z) => { const [u, w, q] = of(x, y, z); if (q > high - 0.012) return (S.m = SNOW), -0.9 + (noise(u * 5, w * 5 + i, 395) > 0.6 ? 0.9 : 0); return -0.4 + (h2(i, 396) - 0.5) * 1.2 + (noise(x * 7, z * 7 + y * 6, 397) - 0.5) * 0.9; });
}
type F3R = [number, number, number];
export function hallThings(): void {
  const P = HALL, top = trestle(P);
  hallBreak(); torn();
  const beam = (x: number): number => top + 0.03 * (x - P.x);
  rope([P.x + 2.42, P.y + 0.05, beam(P.x + 2.42)], [18.25, 5.6, 3.25]); rope([P.x - 2.5, P.y + 0.05, beam(P.x - 2.5)], [9.6, 5.6, 3.25]);
  planked(14, 17, 17, 19);
  // THE HEAPS: dressed stones, the wall's own, as they were thrown out: x, y, how high its middle, turned, tipped
  const HEAP: [number, number, number, number, number][] = [
    [16.17, 7.57, 0.135, 0.25, 0], [16.77, 7.52, 0.135, -0.35, 0], [16.37, 8.00, 0.135, 1.2, 0.03], [16.97, 7.97, 0.135, 0.5, 0], [15.87, 7.94, 0.135, -0.5, 0], [16.50, 7.60, 0.4, 0.1, 0.12], [16.82, 7.82, 0.41, 0.95, -0.1], [16.30, 7.84, 0.4, -0.45, 0.05], [16.57, 7.72, 0.67, 0.55, 0.16], [16.62, 8.42, 0.135, 0.2, 0], [17.24, 7.57, 0.16, 1.3, 0.35], [16.14, 8.34, 0.2, 0.8, 0.5],
    [12.2, 7.4, 0.135, 0.15, 0], [11.7, 7.55, 0.135, -0.5, 0], [12.35, 7.8, 0.135, 0.9, 0], [11.9, 7.95, 0.135, 0.35, 0], [11.98, 7.55, 0.4, 0.5, 0.1], [12.32, 7.6, 0.42, -0.25, -0.12], [12.08, 7.62, 0.68, 0.9, 0.2], [11.4, 7.95, 0.135, 1.1, 0], [12.8, 7.62, 0.2, 0.3, 0.55], [12.15, 8.35, 0.135, -0.2, 0]];
  HEAP.forEach(([x, y, z, t, q], i) => block(x, y, z, t, q, i + 1, { stand: true, d: x > 14 ? 24.1 + z * 0.02 : 19.9 + z * 0.02 }));
}
/** THE CAMP IN THE CITY: it travels with them. The same two beams and rollers; no wall to lean on, so its beam lies in the fork of a post they have wedged between
 *  stones on the left, and on the right on a mast lashed to a wagon; ropes to pegs in the joints. */
export const CAMP: At = { x: 20.6, y: 19.4, z: HIGH };
export function campThings(): void {
  const P = CAMP, X = P.x, y = P.y, top = sill(P), L = X - 2.52, Q = X + 2.6;
  timber([L, y - 0.02, 0], [L + 0.05, y + 0.02, top - 0.2], 0.125, 0.12, 0.2);
  // (its fork: two arms, the beam between them)
  for (const s of [-1, 1]) timber([L + 0.04, y + s * 0.05, top - 0.42], [L + 0.05, y + s * 0.27, top + 0.24], 0.06, 0.055, 0.4);
  timber([Q, y - 0.12, 0.5], [Q - 0.04, y, top - 0.02], 0.1, 0.1, 0.4);
  timber([L - 0.42, y + 0.04, top - 0.02], [Q + 0.42, y + 0.04, top + 0.1], 0.13, 0.14, 0.5);
  lashing([Q - 0.03, y + 0.02, top + 0.06], 0.17, 0.18, 0.18, 'x'); lashing([L + 0.05, y + 0.03, top - 0.02], 0.13, 0.18, 0.16, 'x');
  // (the wagon the mast is lashed to: their low cart, its bed full of what they broke the wheel's stones out of)
  cart(Q + 0.32, y - 0.1);
  lashing([Q - 0.02, y - 0.1, 0.92], 0.12, 0.13, 0.12, 'z');
  // (stones wedged round the post's foot)
  [[L - 0.28, y + 0.2, 0.2], [L + 0.22, y + 0.3, 0.9], [L - 0.12, y - 0.3, 1.7], [L + 0.3, y - 0.18, -0.4], [L - 0.05, y + 0.42, -0.2]].forEach(([a, b, t], i) => block(a, b, 0.13, t, 0.12 * (i % 3 - 1), 60 + i, { stand: true, d: a + b }));
  // THE ROPES: from both its ends down to iron pegs in the paving, and to the cart
  // (none of them before the stranger's corner)
  for (const [a, b, c] of [[L - 0.36, L + 0.35, y + 1.75], [L - 0.36, L - 0.9, y - 1.7], [Q + 0.36, Q + 1.7, y + 1.2]]) {
    rope([a, y + 0.04, top + 0.05], [b, c, 0.1]);
    add((x, w, z) => capsule(x, w, z, [b, c, 0], [b + (b < X ? -0.07 : 0.07), c, 0.26], 0.034, 0.045), IRON, [b - 0.14, c - 0.08, 0, b + 0.14, c + 0.08, 0.32], () => 1.6);
  }
}
/** A low cart, its mast's foot: two wheels, a bed of boards, stones on it. */
function cart(X: number, Y: number): void {
  const o = { stand: true, d: X + Y - 0.3 };
  const wheelAt = (y: number): void => add((x, b, z) => { const u = x - X - 0.12, v = z - 0.42, q = Math.hypot(u, v), a = Math.atan2(u, v); return mx(mn(ab(q - 0.38) - 0.045, q - 0.09, mx(ab(Math.sin(a * 5 + 0.3)) * q * 0.2 - 0.024, q - 0.4)), ab(b - y) - 0.05); }, (x, _b, z) => (Math.hypot(x - X - 0.12, z - 0.42) > 0.385 ? IRON : WOOD), [X - 0.32, y - 0.07, 0, X + 0.56, y + 0.07, 0.86], () => 0.9, o);
  wheelAt(Y + 0.62); wheelAt(Y - 0.62);
  add((x, b, z) => mn(mx(ab(x - X - 0.1) - 0.72, ab(b - Y) - 0.52, ab(z - 0.6) - 0.05), mx(ab(x - X - 0.1) - 0.72, ab(ab(b - Y) - 0.5) - 0.04, ab(z - 0.78) - 0.2), mx(ab(ab(x - X - 0.1) - 0.7) - 0.04, ab(b - Y) - 0.5, ab(z - 0.78) - 0.2)), WOOD, [X - 0.7, Y - 0.6, 0.5, X + 0.9, Y + 0.6, 1.0], (_x, _b, z) => (mod(z * 7.5, 1) < 0.14 ? -1 : 0.5), o);
  [[0.1, -0.12, 0.95, 0.3], [0.46, 0.16, 0.95, 1.2], [0.28, 0.02, 1.2, 0.6]].forEach(([a, b, z, t], i) => block(X + a, Y + b, z, t, 0.1 * (i - 1), 70 + i, { stand: true, d: X + Y - 0.28 + i * 0.01 }));
}
/** THE SHAFT'S RIM: it hangs over the edge. Two chains go down round it, one to each side, and up to the arm of a crane; the old frame's two posts of stone, bound in iron, stand to its
 *  left and right and keep it from swinging; of the frame's great beam only the ends are left on them. */
export const RIM_AT: At = { x: 7.2, y: 6.4, z: HIGH };
/** Where the deck's boards are taken up behind it, so that it hangs over the depth: only the iron beams go across. */
export const taken = (x: number, y: number): boolean => x > 4.95 && x < 9.55 && y < 5.98 + 0.09 * (h2(Math.floor(x * 2.7), 1, 383) - 0.5) && Math.hypot(x - 12, y - 12) > 6.2;
export function rimThings(): void {
  const P = RIM_AT, X = P.x, y = P.y, high = beamOf(P);
  for (const s of [-1, 1]) {
    const c = X + s * 2.72, o = { stand: true, d: c + y + 0.1 };
    add((a, b, z) => { const u = a - c, w = b - y, broken = 3.2 + 0.36 * noise(u * 4 + s, w * 5, 380) - s * u * 0.35; return mx(mn(mx(ab(u) - 0.29, ab(w) - 0.31, z - 2.7), mx(ab(u) - 0.38, ab(w) - 0.39, z - 0.24), mx(ab(u + s * 0.05) - 0.4, ab(w) - 0.29, 2.66 - z, z - broken)), -z) * 0.92; }, STONE, [c - 0.5, y - 0.42, 0, c + 0.5, y + 0.42, 3.7], (a, b, z) => {
      const u = a - c, w = b - y;
      if (z > 0.26 && z < 2.68 && ab(mod(z + 0.42, 0.84) - 0.42) < 0.05) return (S.m = IRON), 0.9;
      return 0.9 + (noise(u * 6 + s, z * 5 + w * 5, 381) - 0.5) * 1.3 + (ab(mod(z / 0.42 + 0.25, 1) - 0.5) > 0.46 ? -1 : 0);
    }, o);
    // (an iron shoe on each, in which the hoop runs)
    add((a, b, z) => mn(mx(ab(a - X - s * (R + 0.14)) - 0.16, ab(ab(b - y) - 0.29) - 0.04, ab(z - P.z) - 0.15), mx(ab(a - X - s * (R + 0.26)) - 0.05, ab(b - y) - 0.3, ab(z - P.z) - 0.15)), IRON, [X + s * (R + 0.14) - 0.2, y - 0.36, P.z - 0.18, X + s * (R + 0.14) + 0.2, y + 0.36, P.z + 0.18], () => 2.6);
  }
  // THE CHAINS: each down from the arm, close along the hoop, and under it
  for (const w of [-0.1, 0.1]) add((a, b, z) => {
    const u = a - X, v = z - P.z, r = Math.hypot(u, v), below = v < 0, off = below ? r - R - 0.05 : ab(ab(u) - R - 0.05) , along = below ? Math.atan2(u, -v) * R : v, i = Math.floor(along / 0.13), f = along / 0.13 - i - 0.5, wide = i & 1 ? [0.05, 0.024] : [0.024, 0.05];
    return mx(ab(off) - wide[0], ab(b - y - w) - wide[1], (ab(f) - 0.44) * 0.13, v - (high - P.z)) * 0.8;
  }, IRON, [X - R - 0.12, y + w - 0.07, P.z - R - 0.12, X + R + 0.12, y + w + 0.07, high], (_a, b) => (b - y - w > 0.01 ? 4.6 : 3), { clear: true });
  // THE CRANE'S ARM over it: timber bound in iron, two wheels the chains run over, a third for the tongue's beam; its mast stands outside the rail
  const Z = high + 0.12;
  timber([X - 2.75, y + 0.08, Z], [X + 3.62, y - 0.08, Z + 0.06], 0.15, 0.17, 0.6);
  for (const s of [-1, 1]) add((a, b, z) => { const q = Math.hypot(a - X - s * (R + 0.05), z - Z); return mn(mx(q - 0.27, ab(b - y) - 0.2, 0.0 - q + 0.05), mx(ab(a - X - s * (R + 0.05)) - 0.06, ab(ab(b - y) - 0.22) - 0.03, ab(z - Z) - 0.34)); }, IRON, [X + s * (R + 0.05) - 0.3, y - 0.27, Z - 0.36, X + s * (R + 0.05) + 0.3, y + 0.27, Z + 0.36], (a, _b, z) => (Math.hypot(a - X - s * (R + 0.05), z - Z) > 0.2 ? 3.4 : 1.6));
  // (its mast: on a foot of iron, a strut, a rope back from its head)
  timber([X + 3.3, y - 1.4, 0], [X + 3.34, y - 0.38, Z + 0.5], 0.19, 0.18, 0.3);
  add((a, b, z) => mx(ab(a - X - 3.3) - 0.36, ab(b - y + 1.4) - 0.34, z - 0.12), IRON, [X + 2.9, y - 1.8, 0, X + 3.7, y - 1, 0.14], () => 1);
  timber([X + 3.24, y - 0.5, Z - 1.3], [X + 2.2, y - 0.05, Z - 0.1], 0.085, 0.08, 0.4);
  rope([X + 3.34, y - 0.36, Z + 0.46], [X + 0.6, y - 0.08, Z + 0.16]);
}
/** THE STAIRS DOWN, planked over: old boards across their kerb, one of them a cell's door, nailed; `x0` to `x1`, `y0` to `y1` the hole. */
export function planked(x0: number, y0: number, x1: number, y1: number): void {
  const N = 9;
  for (let i = 0; i < N; i++) {
    const w = (x1 - x0 + 0.3) / N, c = x0 - 0.15 + w * (i + 0.5), a = 0.05 * (h2(i, 361) - 0.5), sh = 0.14 * (h2(i, 362) - 0.5), z0 = 0.135 + (i === 5 ? 0.055 : 0), half = w / 2 - 0.012 + (i === 5 ? 0.09 : 0);
    add((x, y, z) => { const v = y - (y0 + y1) / 2 - sh, u = x - c - a * v; return mx(ab(u) - half, ab(v) - (y1 - y0) / 2 - 0.16 + 0.05 * noise(u * 14 + i, v > 0 ? 1 : 0, 363), ab(z - z0 - 0.03) - 0.032) * 0.95; }, WOOD, [c - half - 0.15, y0 - 0.35, z0 - 0.02, c + half + 0.15, y1 + 0.35, z0 + 0.08], (x, y) => {
      const v = y - (y0 + y1) / 2 - sh, u = x - c - a * v, n = noise(v * 1.5, u * 17 + i * 9, 364);
      if (i === 5 && ab(ab(v) - 0.62) < 0.07) return (S.m = IRON), ab(ab(u) - 0.1) < 0.025 ? 2.4 : 0.6;
      if (ab(ab(v) - (y1 - y0) / 2 - 0.05) < 0.03 && ab(ab(u) - 0.07) < 0.022) return -2.4; // (its nails)
      return -0.9 + (h2(i, 365) - 0.5) * 1.1 + (n > 0.66 ? -0.8 : n < 0.25 ? 0.5 : 0) + (half - ab(u) < 0.022 ? 0.6 : 0);
    });
  }
  // (two battens over them the other way, one split)
  for (const [y, k] of [[y0 + 0.36, 0], [y1 - 0.42, 1]]) add((a, b, z) => mx(ab(a - (x0 + x1) / 2 - 0.1 * k) - (x1 - x0) / 2 - 0.1, ab(b - y - 0.03 * (a - x0) * (k ? 1 : -0.6)) - 0.075, ab(z - 0.235) - 0.03), WOOD, [x0 - 0.1, y - 0.25, 0.19, x1 + 0.25, y + 0.25, 0.28], (a, b) => (mod(a * 2.7, 1) < 0.07 ? -2 : -0.1 + (noise(a * 2, b * 20, 366) - 0.5) * 1.4));
}

// --- the light in it ---
/** Its bed: a disc a little behind the wheel's middle. `TOLD.well`: this dot is of it, at (u, v) from the middle, the opening's half width 1. */
export const WELL_R = 1.66, WELL_Y = -0.12;
export const LIT = { well: false, u: 0, v: 0 };
export function well(P: At): void {
  add((x, y, z) => mx(Math.hypot(x - P.x, z - P.z) - WELL_R, ab(y - P.y - WELL_Y) - 0.02), TEAL, [P.x - WELL_R, P.y + WELL_Y - 0.03, P.z - WELL_R, P.x + WELL_R, P.y + WELL_Y + 0.03, P.z + WELL_R], (x, _y, z) => { LIT.well = true; LIT.u = (x - P.x) / WELL_R; LIT.v = (z - P.z) / WELL_R; return 0; }, { clear: true, stand: false });
}
/** Its inks, from the bottom up to the torn rim: violet, night, the friend's cyan; and those of every fifth: dark, pink, gold. */
export const DEEP_INK: RGB[] = [[7, 7, 24], [14, 14, 46], [22, 26, 76], [28, 46, 112], [30, 76, 152], [28, 116, 180], [44, 172, 200], [118, 226, 232], [222, 253, 248], [226, 142, 62], [255, 214, 128], [104, 66, 52], [204, 150, 74], [132, 138, 178], [226, 224, 226], [156, 100, 66]];
export const FIFTH_INK: RGB[] = [[14, 5, 22], [32, 8, 38], [58, 12, 56], [100, 18, 78], [160, 28, 100], [224, 54, 124], [255, 104, 128], [255, 172, 108], [255, 240, 172]];
type RGB = [number, number, number];
/** A funnel one looks down into: how deep the place (u, v) of its mouth shows (0 its rim, 1 its bottom), and at what angle of it. Its bottom lies up and to the right, as deep things do here. */
function down(u: number, v: number): [number, number] {
  let a = 0, b = 1;
  for (let n = 0; n < 14; n++) { const d = (a + b) / 2, r = Math.pow(1 - d, 1.25); if (Math.hypot(u - 0.24 * d, v - 0.2 * d) < r) a = d; else b = d; }
  const d = (a + b) / 2;
  return [d, Math.atan2(u - 0.24 * d, v - 0.2 * d)];
}
const ring = (a: number, n: number, q: number, s: number): number => { const t = mod(a / PI2, 1) * n, i = Math.floor(t), f = t - i, w = f * f * (3 - 2 * f), j = Math.floor(q), g = q - j, h = g * g * (3 - 2 * g), at = (x: number, y: number): number => h2(mod(x, n), y, s); return (at(i, j) * (1 - w) + at(i + 1, j) * w) * (1 - h) + (at(i, j + 1) * (1 - w) + at(i + 1, j + 1) * w) * h; };
/** The dark pieces of places that turn far down in it, each a shape of its own: a tower's top, a dead tree, a lantern, a crown. x, y from its middle, 1 its half height; below 0 within. */
const bar = (x: number, y: number, a: number, b: number, c: number, d: number, r0: number, r1 = r0): number => { const u = c - a, v = d - b, t = mn(1, mx(0, ((x - a) * u + (y - b) * v) / (u * u + v * v))); return Math.hypot(x - a - u * t, y - b - v * t) - r0 - (r1 - r0) * t; };
/** How far a place is from the edge of an outline (below 0: within it). */
export function outline(x: number, y: number, L: number[][]): number {
  let q = 9, inside = false;
  for (let i = 0, j = L.length - 1; i < L.length; j = i++) {
    q = mn(q, bar(x, y, L[i][0], L[i][1], L[j][0], L[j][1], 0));
    if (L[i][1] > y !== L[j][1] > y && x < ((L[j][0] - L[i][0]) * (y - L[i][1])) / (L[j][1] - L[i][1]) + L[i][0]) inside = !inside;
  }
  return inside ? -q : q;
}
const TOWER = [[-0.36, -0.86], [-0.33, 0.28], [-0.54, 0.44], [-0.54, 1], [-0.27, 1], [-0.27, 0.72], [-0.13, 0.72], [-0.13, 1], [0.13, 1], [0.13, 0.72], [0.27, 0.72], [0.27, 1], [0.54, 1], [0.54, 0.44], [0.33, 0.28], [0.36, -1.1], [0.16, -0.84], [-0.02, -1.16], [-0.18, -0.8]];
const CROWN = [[-0.72, -0.62], [-0.98, 0.5], [-0.46, 0.02], [0, 0.86], [0.46, 0.02], [0.98, 0.5], [0.72, -0.62]];
const BOOT = [[-0.44, 0.96], [0.2, 1], [0.2, 0.06], [0.42, -0.2], [0.84, -0.36], [0.98, -0.62], [0.96, -0.92], [-0.5, -0.92], [-0.5, -0.6], [-0.38, -0.2]];
/** Each: how far from its edge (below 0: in it), and its own ink there (0: the dark). 9, 10 a warm light; 11, 15 leather and wood; 12 old gold; 13, 14 bone. */
const PIECES: { at: (x: number, y: number) => number; lit: (x: number, y: number, e: number) => number }[] = [
  { at: (x, y) => outline(x, y, CROWN), lit: (x, y, e) => (y < -0.3 ? (ab(mod(x / 0.36 + 0.5, 1) - 0.5) < 0.2 && y > -0.5 ? 10 : e > -0.09 ? 11 : 12) : e > -0.16 ? 12 : 11) },
  { at: (x, y) => mn(bar(x, y, -0.6, -0.55, 0.6, 0.55, 0.15), ...[[-0.84, -0.52], [-0.58, -0.82], [0.84, 0.52], [0.58, 0.82]].map(([a, b]) => Math.hypot(x - a, y - b) - 0.24)), lit: (x, y, e) => (e > -0.07 && x - y > 0 ? 13 : y - x > 0.02 || e < -0.13 ? 14 : 13) },
  { at: (x, y) => mn(mx(ab(x) - 0.48, ab(y + 0.06) - 0.54), mx(ab(x) - 0.62, ab(y + 0.74) - 0.14), mx(ab(x) - 0.64 + mx(0, y - 0.42) * 1.0, ab(y - 0.6) - 0.18), mx(ab(Math.hypot(x, y - 0.9) - 0.22) - 0.07, 0.76 - y)), lit: (x, y) => (ab(x) < 0.36 && ab(x) > 0.06 && ab(y + 0.06) < 0.44 ? (ab(y + 0.12) < 0.28 ? 10 : 9) : ab(y + 0.7) < 0.07 || ab(y - 0.5) < 0.05 ? 11 : 0) },
  { at: (x, y) => outline(x, y, BOOT), lit: (x, y, e) => (y < -0.74 ? 0 : y > 0.68 ? (e > -0.08 ? 11 : 12) : e > -0.1 ? 11 : ab(y - 0.2) < 0.06 || ab(y + 0.12) < 0.05 ? 11 : 15) },
  { at: (x, y) => mn(mx(ab(x) - 0.94, ab(y + 0.42) - 0.42), mx(Math.hypot(x * 0.62, y - 0.02) - 0.68, 0.14 - y, ab(x) - 0.94)), lit: (x, y, e) => (y > 0.0 && y < 0.14 ? 10 : ab(x) < 0.17 && y < 0.3 && y > -0.34 ? (ab(x) < 0.06 && y < 0 ? 0 : 12) : ab(ab(x) - 0.62) < 0.1 ? 12 : e > -0.09 ? 11 : mod(y * 4.2, 1) < 0.2 ? 11 : 15) },
];
/** Where each drifts, one by one round the deep: how far from the middle, its angle, how large, how it is turned. */
const FLOAT = [[0.5, 0.1, 0.225, 0.12], [0.66, 1.3, 0.195, 0.2], [0.46, 2.72, 0.215, -0.1], [0.64, 3.8, 0.205, -0.25], [0.52, 5.0, 0.185, 0.1]];
export type Ink = { tone: number; dark: boolean };
/** THE WELL'S DOT at (u, v), `t` of the way through its round (0 to 1): its ink, 0 to 8. `calm`: at rest it turns slowly; the same pictures played faster are the spin. */
export function wellDot(u: number, v: number, t: number, empty = false): number {
  const [d, a] = down(u, v), q = -Math.log(1 - d + 0.02), w = a + q * 1.9;
  // (its rim is torn light that runs round; within, the deep goes down in rings, each a step darker than the one before, their edges crooked, to almost black)
  const broad = ring(w - t * PI2, 7, q * 1.35 + 6, 372), fine = ring(w + q * 0.7 - t * PI2, 22, q * 2.1, 373), tear = ring(w - q * 0.6 - t * PI2, 13, q * 3.4, 374);
  const rag = (broad - 0.5) * 0.13 + (fine - 0.5) * 0.045, e = d + rag;
  let k = e < 0.1 ? 8 : e < 0.2 ? 7 : e < 0.29 ? 6 : e < 0.38 ? 5 : e < 0.48 ? 4 : e < 0.59 ? 3 : e < 0.71 ? 2 : e < 0.84 ? 1 : 0;
  // (threads of light that come off the rim and hang down over two rings, no further)
  if (tear > 0.8 && d < 0.46) k += 1; else if (tear < 0.16 && d < 0.4) k -= 1;
  if (!empty) for (let i = 0; i < FLOAT.length; i++) {
    const [far, at, big, tilt] = FLOAT[i], an = at + t * PI2, X = 0.05 + Math.sin(an) * far * 0.86, Y = 0.04 + Math.cos(an) * far * 0.92, s = big * (1.0 - 0.1 * Math.sin(an + 0.7)), th = tilt + 0.42 * Math.sin(an + i * 1.7), dx = (u - X) / s, dy = (v - Y) / s, x = dx * Math.cos(th) - dy * Math.sin(th), y = dx * Math.sin(th) + dy * Math.cos(th), c = PIECES[i].at(x, y);
    if (c < 0) {
      // (lit from the rim: what of it looks down into the deep lies in its own shade)
      const n = PIECES[i].lit(x, y, c), out = dx * Math.sin(an) + dy * Math.cos(an) + (h2(Math.floor(u * 26), Math.floor(v * 26), 375) - 0.5) * 0.1;
      return out > -0.3 || n === 9 || n === 10 ? n : n === 14 ? 13 : n === 12 ? 11 : n === 15 ? 11 : n === 13 ? 3 : n === 11 ? 1 : 0;
    }
    if (c < 0.13) return 0; // (each in a dark line of its own, so that it stands clear of the rings)
  }
  return mx(0, mn(8, Math.round(k)));
}

// --- what it lights ---
const EYES: [number, number][] = [[0, 0], [0, 0.85], [0, -0.85], [0.85, 0], [-0.85, 0]];
/** HOW STRONGLY THE WHEEL'S LIGHT FALLS on the dot looked at last (world.ts `AT`), 0 to 7, stone by stone on the floor, with every shadow it throws; `turning`: a dot of the wheel itself. */
export function strength(P: At, turning = false): number {
  const { x, y, z, nx, ny, nz, cx, cy, flat } = A.AT, yw = P.y + WELL_Y, seen = (px: number, py: number, pz: number, blocked: boolean): number => {
    let sum = 0;
    for (const [a, b] of EYES) {
      const qx = P.x + a * 1.3, qz = P.z + b * 1.3, ax = qx - px, ay = yw - py, az = qz - pz, l = Math.hypot(ax, ay, az), n = (ax * nx + ay * ny + az * nz) / l, e = -ay / l;
      if (n < 0.02 || e < 0.04) continue;
      if (blocked && !A.clearTo(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, qx, yw + 0.05, qz, 0.05)) continue;
      sum += (n * (0.25 + 0.75 * e)) / (l * l + 0.7);
    }
    return sum;
  };
  if (turning) {
    const r = Math.hypot(x - P.x, z - P.z), inward = -((x - P.x) * nx + (z - P.z) * nz) / r;
    if (r < RI + 0.25 && inward > 0.35) return y - P.y > 0.12 ? 7 : 6;
    if (TOLD.joint && r < RI + 0.52) return r < RI + 0.2 ? 7 : r < RI + 0.38 ? 5 : 3;
    if (r < RI + 0.2 && ny > 0.5) return r < RI + 0.07 ? 4 : r < RI + 0.13 ? 2 : 1;
    return 0;
  }
  if (y < yw + 0.02) return 0;
  if (flat && !Number.isNaN(cx)) {
    const whole = seen(cx, cy, 0, false), lit = seen(x, y, 0, true) / (seen(x, y, 0, false) + 1e-6), k = whole * 17 * (lit > 0.75 ? 1 : lit > 0.4 ? 0.66 : lit > 0.12 ? 0.33 : 0);
    return mn(7, Math.floor(k + 0.35));
  }
  return mn(7, Math.floor(seen(x, y, z, true) * 17 + 0.4));
}
/** ITS COLOUR: nine tones from its shade to its brightest. */
export const CYAN_LIGHT: RGB[] = [[10, 24, 56], [12, 42, 80], [14, 64, 104], [18, 92, 130], [24, 126, 158], [40, 168, 190], [90, 212, 222], [168, 242, 240], [234, 255, 252]];
/** One dot under it, as godot's shader does it: its number's own tone goes up, and the light's colour lies over it, in three flat steps. */
export function under(n: number, s: number, level: number, table: RGB[], ramp: RGB[]): RGB {
  if (!n) return [0, 0, 0];
  const t = (n - 1) % 9, row = n - t, q = s * level;
  if (q < 0.5) return table[n];
  const t2 = mn(8, Math.round(t + q * 0.52)), k = q > 4.5 ? 0.84 : q > 2.4 ? 0.62 : q > 1.2 ? 0.4 : 0.22, a = table[row + t2], b = ramp[t2];
  return [0, 1, 2].map((i) => Math.round(a[i] * (1 - k) + b[i] * k)) as RGB;
}
void EMBER; void SNOW; void light; void take; void put;
