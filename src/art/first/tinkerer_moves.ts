// HOW THE TINKERER DRAWN LARGE STANDS AND RUNS (tinkerer.ts paints her). A move here is a pose for every moment of its loop (`k`, 0 to 1), so that it can be
// baked at any rate; `loopOf` steps her mane along with it until the loop closes on itself.
import { solve } from '../skeleton';
import type { Bones, Posed, Skeleton } from '../skeleton';
import { TF_BODY as B, TF_REST } from './tinkerer_bones';
import { Mane } from './tinkerer_mane';
import type { Lock } from './tinkerer_mane';
import type { V3 } from './tinkerer_paint';

const TAU = Math.PI * 2, sin = (k: number): number => Math.sin(TAU * k), cos = (k: number): number => Math.cos(TAU * k);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** STANDING: she breathes, her weight goes over a little and back, the wrench sways on her fist; a loop of `STAND` seconds. */
export const STAND = 2;
export function standAt(k: number): Bones {
  const r = TF_REST, b = sin(k), c = sin(k - 0.12);
  return { ...r, pz: r.pz - 0.5 + 0.5 * b, py: r.py + 0.35 * cos(k), bend: r.bend - 1.1 * b, twist: r.twist + 0.8 * c, faceUp: r.faceUp + 0.8 * c, rhz: r.rhz + 0.5 * b, wEl: r.wEl + 1.2 * c, lhz: r.lhz + 0.6 * b, lhy: r.lhy + 0.4 * b };
}

/** RUNNING: a loop of `RUN` seconds, two strides. Low, long, quick: a woman with an engine on her back that pushes. `k` 0: the left foot comes down. */
export const RUN = 0.56;
/** One foot's way: on the floor it goes back under her as fast as she goes on; off it, it whips up behind and reaches out. [forward, up, toes down] */
function foot(k0: number): readonly [number, number, number, number] {
  const k = ((k0 % 1) + 1) % 1, DOWN = 0.36, F = 14, A = -17;
  if (k < DOWN) { const t = k / DOWN; return [mix(F, A, t), 0.2 + (t > 0.7 ? 5 * ((t - 0.7) / 0.3) ** 2 : 0), t < 0.2 ? mix(-14, 0, t / 0.2) : t > 0.5 ? mix(0, 46, ((t - 0.5) / 0.5) ** 1.5) : 0, 0]; }
  const t = (k - DOWN) / (1 - DOWN), x = mix(A, F, smooth(Math.min(1, t * 1.06))) , up = 5.2 * (1 - t) ** 3 + 13.5 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 1.1 * (1 - 0.35 * t);
  return [x, Math.max(0.2, up), t < 0.45 ? mix(46, 62, t / 0.45) : mix(62, -14, smooth((t - 0.45) / 0.55)), t];
}
export function runAt(k: number): Bones {
  const L = foot(k), R = foot(k + 0.5), s = sin(k + 0.02), beat = cos(2 * (k - 0.14));
  // (how far each leg reaches ahead: the hips go with it, the shoulders against it)
  const lead = cos(k - 0.02);
  return {
    ...TF_REST,
    px: 1.5, py: 0.9 * s, pz: -4.6 - 1.7 * beat, yaw: -11 * lead, pitch: 17, roll: 3 * s, twist: 20 * lead - 6, bend: 13 + 2 * beat, side: -2 * s, hunch: 4,
    faceTurn: 2, faceUp: 6, faceTilt: -3 - 2 * s,
    // the wrench out at her right, its jaws ahead of her, dipping with each step
    rhIn: 0, rhx: 7 - 3.5 * lead, rhy: -9.5, rhz: -13.5 + 0.9 * beat, re: -14, wAz: -68 + 5 * lead, wEl: 53 + 4 * cos(2 * (k - 0.26)), wRoll: -8,
    // the left arm pumps
    lhIn: 0, lhx: -2.5 - 12.5 * lead, lhy: 5 - 2 * Math.abs(lead), lhz: -13 + 3.5 * lead * lead + 2.5 * -lead, le: -26,
    lfx: L[0], lfy: -1, lfz: L[1], lfp: L[2], lft: 6, lk: 8, rfx: R[0], rfy: 1, rfz: R[1], rfp: R[2], rft: -6, rk: -8,
  };
}

/** IN TOWN her wrench is her walking stick: its ring on the floor at her right, her hand high on it; her weight on her left leg, a fist on that hip, her chin up. */
export const TOWN = 2.4;
export const TOWN_SLIDE = 19;
export function townAt(k: number): Bones {
  const b = sin(k), c = sin(k - 0.13);
  return {
    ...TF_REST,
    px: 0, py: 2.6 + 0.4 * cos(k), pz: -0.9 + 0.35 * b, yaw: 8, pitch: 0, roll: -5, twist: -14 + 0.8 * c, bend: 3 - 0.9 * b, side: 9, faceTurn: 6 + 1.5 * c, faceUp: 8 + 0.8 * b, faceTilt: 5,
    rhIn: 2, rhx: 6.5, rhy: -18.6, rhz: 36.4, re: -16, wAz: 60, wEl: 84, wRoll: 60, lhIn: 0, lhx: 0.5, lhy: 1.4, lhz: -14.2 + 0.3 * b, le: -74,
    lfx: -1.5, lfy: 1.5, lft: 20, lk: 14, rfx: 3.5, rfy: -5.5, rft: -26, rk: -20,
  };
}
/** Running in town: the same feet, upright and light, the wrench held a hand higher than in a fight, where it balances. */
export const TOWN_RUN = 0.62;
export const TOWN_RUN_SLIDE = 9;
export function townRunAt(k: number): Bones {
  const r = runAt(k), lead = cos(k - 0.02), beat = cos(2 * (k - 0.14));
  return { ...r, pz: r.pz + 1.4, pitch: 9, bend: 7 + 1.5 * beat, hunch: 0, faceUp: 8,
    rhIn: 0, rhx: 4 + 3 * lead, rhy: -9, rhz: -16.5 + 0.8 * beat, re: -14, wAz: -60, wEl: 58 + 4 * lead, wRoll: -8,
    lhx: 1.5 - 11.5 * lead, lhy: 4 - 1.5 * Math.abs(lead), lhz: -13.5 + 3 * lead * lead - 2 * lead, le: -22 };
}

export interface Beat { /** where she has her wrench (`TfAround.slide`); her left hand open (1) or a fist (0) */ slide?: number; left?: number; s: Skeleton; mane: Lock[]; /** her flywheel, in turns */ wheel: number }
/** A loop in `n` pictures: her mane run round it until it comes back to where it was. `turns`: of her flywheel in one loop (fifths close it). */
export function loopOf(at: (k: number) => Bones, secs: number, n: number, wind: (k: number) => V3, turns: number, rounds = 5): Beat[] {
  const S = 1 / 240, steps = Math.max(1, Math.round(secs / n / S)), dt = secs / n / steps, sk: Skeleton[] = Array.from({ length: n * steps }, (_, i) => solve(B, at(i / (n * steps)) as Posed));
  const m = new Mane(sk[0]), out: Beat[] = [];
  for (let r = 0; r <= rounds; r++) for (let i = 0; i < n * steps; i++) {
    m.step(sk[i], dt, wind(i / (n * steps)));
    if (r === rounds && i % steps === 0) out.push({ s: sk[i], mane: m.locks(), wheel: (turns * i) / (n * steps) });
  }
  return out;
}
export const standWind = (k: number): V3 => [-20 - 9 * sin(k) - 5 * sin(2 * k + 0.2), 6 * cos(k), 5 + 5 * sin(2 * k)];
export const runWind = (k: number): V3 => [-190, 12 * sin(k), 10 + 14 * cos(2 * k)];
export const standLoop = (n: number): Beat[] => loopOf(standAt, STAND, n, standWind, 0.2);
const inTown = (b: Beat[], left: number, slide: number): Beat[] => b.map((q) => ({ ...q, slide, left }));
export const townLoop = (n: number): Beat[] => inTown(loopOf(townAt, TOWN, n, (k) => [-9 - 6 * sin(k), 4 * cos(k), 3], 0.2), 0, TOWN_SLIDE);
export const townRunLoop = (n: number): Beat[] => inTown(loopOf(townRunAt, TOWN_RUN, n, (k) => [-120, 8 * sin(k), 8 + 10 * cos(2 * k)], 0.4), 0.2, TOWN_RUN_SLIDE);
export const runLoop = (n: number): Beat[] => loopOf(runAt, RUN, n, runWind, 0.8);
