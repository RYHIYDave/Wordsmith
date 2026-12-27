// THREE WAYS SHE MIGHT CARRY HER WRENCH, for the owner to pick one (“I don’t like her hold it looks too much like the mage staff or cannoneer”): each a stand and a run of the same
// woman with the same wrench. Two are thrown away when one is picked. A move is a pose for every moment of its loop, as in tinkerer_moves.ts.
import { aimFor, norm, solve } from '../skeleton';
import type { Bones, Posed } from '../skeleton';
import { TF_BODY, TF_REST } from './tinkerer_bones';
import { RUN, TRAIL, WISP, loopOf, runAt, runWind } from './tinkerer_moves';
import type { Beat } from './tinkerer_moves';
import type { V3 } from './tinkerer_paint';

const TAU = Math.PI * 2, sin = (k: number): number => Math.sin(TAU * k), cos = (k: number): number => Math.cos(TAU * k);
export interface Hold { stand: (k: number) => Bones; run: (k: number) => Bones; /** where on the shaft her right fist is (`TfAround.slide`), and what her left hand does */ slide: number; left: number; palm?: V3; holds?: 'turret'; wind: (k: number) => V3; blow: (k: number) => V3; /** the air her tail flies in, standing and running, where that is not the air of her short locks, and how far it bows down as it leaves its knot (`Mane.step`) */ low?: number; bow?: number; tail?: (k: number) => V3; tailRun?: (k: number) => V3 }
const breeze = (k: number): V3 => [-104 - 22 * sin(k) - 12 * sin(2 * k + 0.2), 62 + 20 * cos(k), 26 + 12 * sin(2 * k)];

/** The wrench lying on her as it lies on her chest at rest (`at`: its way and roll with the chest upright and facing ahead): it goes wherever the chest goes. */
export const riding = (q: Bones, az: number, el: number, roll: number): Bones => {
  const r = Math.PI / 180, p: V3 = [Math.cos(az * r) * Math.cos(el * r), Math.sin(az * r) * Math.cos(el * r), Math.sin(el * r)], up = norm([-p[0] * p[2], -p[1] * p[2], 1 - p[2] * p[2]]), sd: V3 = [p[1] * up[2] - p[2] * up[1], p[2] * up[0] - p[0] * up[2], p[0] * up[1] - p[1] * up[0]];
  const a: V3 = [0, 1, 2].map((i) => up[i] * Math.cos(roll * r) + sd[i] * Math.sin(roll * r)) as unknown as V3, c = solve(TF_BODY, q as Posed).chest, out = (v: V3): V3 => [0, 1, 2].map((i) => c[0][i] * v[0] + c[1][i] * v[1] + c[2][i] * v[2]) as unknown as V3;
  return { ...q, ...aimFor(out(p), out(a)) };
};

/** A: ONE HAND, LOW AT HER SIDE. The arm hangs with the weight, that shoulder down; the wrench straight down along her leg, its jaws just above the floor by her front foot; a folded turret in her other hand before her chest. */
export const A: Hold = {
  slide: 5, left: 1, holds: 'turret', palm: [-0.5, -0.7, 0.5], wind: breeze, blow: runWind,
  stand: (k) => { const b = sin(k), c = sin(k - 0.12); return {
    ...TF_REST, px: -1, py: 1.6 + 0.3 * cos(k), pz: -2.6 + 0.4 * b, yaw: 10, pitch: 3, roll: 0, twist: 8 + 0.8 * c, bend: 5 - b, side: 9, faceTurn: 2, faceUp: 8 + 0.8 * c, faceTilt: 4,
    rhIn: 2, rhx: 7, rhy: -17, rhz: 32 + 0.3 * b, re: -6, wAz: 2, wEl: -62 + 0.8 * c, wRoll: 0,
    lhIn: 0, lhx: 12, lhy: 2, lhz: -4 + 0.4 * b, le: -30,
    lfx: -6, lfy: 7.5, lft: 36, lk: 30, rfx: 2, rfy: -1, rft: -2, rk: -8 }; },
  run: (k) => { const r = runAt(k), s = sin(k + 0.02), lead = cos(k - 0.02); return { ...r, side: 6 - 2 * s, twist: 2 + 8 * lead, rhIn: 2, rhx: 2 - 3 * lead, rhy: -18, rhz: 36 + 0.8 * r.pz, re: -6, wAz: 2, wEl: -42 + 4 * lead, wRoll: 0, lhIn: 0, lhx: 12, lhy: 2, lhz: -4, le: -30 }; },
};
/**
 * B, THE ONE PICKED: ON HER SHOULDER, the right hand and the right shoulder (“No one in history has held something over their opposite shoulder”), as one carries a heavy tool home from work: her fist at the
 * very end of the shaft, just above the ring, before her right breast; the shaft on the OUTER half of the shoulder, clear of her head, some thirty degrees up and nearly straight back; the head of it hangs behind
 * her and draws the shaft down into the shoulder. That shoulder goes down under the load, her head leans away from it; the other fist on her hip, the hip out. Her tail bows out backward from its knot and falls, a little to her left.
 */
export const B: Hold = {
  slide: 0, left: 0,
  wind: (k) => [-130 - 16 * sin(k) - 8 * sin(2 * k + 0.2), 18 + 14 * cos(k), 26], blow: (k) => [-168, 14 + 24 * sin(k), 26],
  low: 0.5, bow: 900, tail: (k) => [-165 - 10 * sin(k), 28 + 12 * cos(k), 55 + 6 * sin(2 * k)], tailRun: (k) => [-225, -2 + 30 * sin(k), -12 - 60 * cos(2 * (k - 0.4))],
  stand: (k) => { const b = sin(k), c = sin(k - 0.12); return riding({
    ...TF_REST, px: 0, py: 4.6 + 0.3 * cos(k), pz: -1.6 + 0.4 * b, yaw: 8, pitch: -1, roll: -9, twist: -4 + 0.8 * c, bend: 0 - b, side: 21, faceTurn: 6, faceUp: 9 + 0.8 * c, faceTilt: -17,
    rhIn: 0, rhx: 10.1, rhy: -2.0, rhz: -0.9, re: -22, lhIn: 0, lhx: 0.5, lhy: 1.4, lhz: -14.2, le: -74,
    lfx: -5, lfy: 8, lft: 34, lk: 26, rfx: 2, rfy: -4, rft: -8, rk: -10 }, 184.5, 32, 95); },
  // (it bounces on the shoulder, two dots off it at each step, and falls back; the fist holds its other end down; her left arm pumps)
  run: (k) => { const r = runAt(k), lead = cos(k - 0.02), off = (0.5 + 0.5 * cos(2 * (k - 0.37))) ** 1.5; return riding({ ...r, twist: 10 + 5 * lead, bend: r.bend - 3, side: 8 + r.side, faceTilt: r.faceTilt - 10, faceUp: 10, faceTurn: 4,
    rhIn: 0, rhx: 11.8, rhy: -1.8, rhz: 2.6, re: -22, lhIn: 0, lhx: 3 - 11 * lead, lhy: 3, lhz: -12 - 2 * lead, le: -20 }, 185, 9 + 12 * off, 95); },
};
/** C: GRIPPED SHORT: her fist close under the head, the jaws ahead of it at her hip, the shaft back under her forearm; low, leaning in, the other hand open before her. */
export const C: Hold = {
  slide: 15, left: 1, palm: [-0.6, -0.6, -0.6], wind: breeze, blow: runWind,
  stand: (k) => { const b = sin(k), c = sin(k - 0.12); return {
    ...TF_REST, px: 1, py: 0.3 * cos(k), pz: -8.5 + 0.5 * b, yaw: 4, pitch: 10, roll: 0, twist: -8 + 0.8 * c, bend: 11 - b, side: 13, faceTurn: 0, faceUp: 5 + 0.8 * c, faceTilt: -3,
    rhIn: 2, rhx: 9, rhy: -18, rhz: 28 + 0.4 * b, re: -34, wAz: 4, wEl: -14 + 0.8 * c, wRoll: 0,
    lhIn: 0, lhx: 17.5, lhy: 5, lhz: -1 + 0.5 * b, le: -20,
    lfx: -9, lfy: 7.5, lft: 20, lk: 22, rfx: 8, rfy: -7, rft: -4, rk: -14 }; },
  run: (k) => { const r = runAt(k), lead = cos(k - 0.02); return { ...r, twist: -4 + 8 * lead, side: r.side + 6, rhIn: 2, rhx: 8 - 2 * lead, rhy: -18, rhz: 35 + 0.8 * r.pz, re: -34, wAz: 4, wEl: -14, wRoll: 0, lhIn: 0, lhx: 14 - 5 * lead, lhy: 4, lhz: -5, le: -20 }; },
};
export const HOLDS = { A, B, C } as const;
type Held = Beat & { palm?: V3; holds?: 'turret' };
export const holdStand = (h: Hold, n: number): Held[] => loopOf(h.stand, 2, n, h.wind, 1, WISP, 5, h.tail, h.low, h.bow).map((b) => ({ ...b, slide: h.slide, left: h.left, palm: h.palm, holds: h.holds }));
export const holdRun = (h: Hold, n: number): Held[] => loopOf(h.run, RUN, n, h.blow, 1, TRAIL, 5, h.tailRun, h.low, h.bow).map((b) => ({ ...b, slide: h.slide, left: h.left, palm: h.palm, holds: h.holds }));
