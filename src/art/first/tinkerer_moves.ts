// HOW THE TINKERER DRAWN LARGE STANDS AND RUNS (tinkerer.ts paints her). A move here is a pose for every moment of its loop (`k`, 0 to 1), so that it can be
// baked at any rate; `loopOf` steps her mane along with it until the loop closes on itself.
import { solve } from '../skeleton';
import type { Bones, Posed, Skeleton } from '../skeleton';
import { TF_BODY as B, TF_GRIP2, TF_REST } from './tinkerer_bones';
import { Mane } from './tinkerer_mane';
import type { Flight, Lock } from './tinkerer_mane';
import { pipeMouth } from './tinkerer';
import type { Puff } from './tinkerer';
import type { V3 } from './tinkerer_paint';

const TAU = Math.PI * 2, sin = (k: number): number => Math.sin(TAU * k), cos = (k: number): number => Math.cos(TAU * k);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const smooth = (k: number): number => k * k * (3 - 2 * k);

/** STANDING: she breathes, her weight goes over a little and back, the wrench sways on her fist; a loop of `STAND` seconds. */
export const STAND = 2;
export function standAt(k: number): Bones {
  const r = TF_REST, b = sin(k), c = sin(k - 0.12);
  return { ...r, pz: r.pz - 0.5 + 0.5 * b, py: r.py + 0.35 * cos(k), bend: r.bend - 1.1 * b, twist: r.twist + 0.8 * c, faceUp: r.faceUp + 0.8 * c, rhz: r.rhz + 0.35 * b, wEl: r.wEl + 0.8 * c };
}

/** RUNNING: a loop of `RUN` seconds, two strides. Low, long, quick: a woman with an engine on her back that pushes. `k` 0: the left foot comes down. */
export const RUN = 0.56;
/** One foot's way: on the floor it goes back under her as fast as she goes on; off it, it whips up behind and reaches out. [forward, up, toes down] */
function foot(k0: number): readonly [number, number, number] {
  const [x, up, tip] = swing(k0), a = (tip * Math.PI) / 180;
  // (neither toe nor heel goes into the floor, however it is tipped)
  return [x, Math.max(up, B.ball * Math.sin(a) + B.ankle * (Math.cos(a) - 1), -B.heel * Math.sin(a) + B.ankle * (Math.cos(a) - 1)) + 0.1, tip];
}
function swing(k0: number): readonly [number, number, number] {
  const k = ((k0 % 1) + 1) % 1, DOWN = 0.36, F = 14, A = -17;
  if (k < DOWN) { const t = k / DOWN; return [mix(F, A, t), 0.2 + (t > 0.7 ? 5 * ((t - 0.7) / 0.3) ** 2 : 0), t < 0.2 ? mix(-14, 0, t / 0.2) : t > 0.5 ? mix(0, 46, ((t - 0.5) / 0.5) ** 1.5) : 0]; }
  const t = (k - DOWN) / (1 - DOWN), x = mix(A, F, smooth(Math.min(1, t * 1.24))), up = 5.2 * (1 - t) ** 3 + 9.6 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 1.1 * (1 - 0.35 * t);
  return [x, Math.max(0.2, up), t < 0.45 ? mix(46, 62, t / 0.45) : mix(62, -14, smooth((t - 0.45) / 0.55))];
}
/** (off the floor it passes a little outside, so that the folded shin is seen beside the other leg) */
const outside = (k0: number): number => { const k = ((k0 % 1) + 1) % 1; return k < 0.36 ? 0 : 3.4 * Math.sin(Math.PI * ((k - 0.36) / 0.64)) ** 1.5; };
export function runAt(k: number): Bones {
  const L = foot(k), R = foot(k + 0.5), s = sin(k + 0.02), beat = cos(2 * (k - 0.14)), bob = -4.2 - 1.7 * beat;
  // (how far each leg reaches ahead: the hips go with it, the shoulders against it)
  const lead = cos(k - 0.02);
  return {
    ...TF_REST,
    px: 1.5, py: 0.9 * s, pz: bob, yaw: -4 - 10 * lead, pitch: 13, roll: 3 * s, twist: -16 + 13 * lead, bend: 9 + 2 * beat, side: -2 * s, hunch: 0,
    faceTurn: 1, faceUp: 7, faceTilt: -2 - 2 * s,
    // THE WRENCH IN BOTH GLOVES, low before her: its jaws lead, and swing a little against each step
    rhIn: 2, rhx: 11 - 1.4 * lead, rhy: -10.5 + 0.9 * s, rhz: 40.6 + 0.8 * bob, re: 0, lhIn: 3, lhx: TF_GRIP2, lhy: 0, lhz: 0, le: 0,
    wAz: 5 + 7 * lead, wEl: -31 + 2.5 * cos(2 * (k - 0.26)), wRoll: 11 + 4 * s,
    lfx: L[0], lfy: 0.9 + outside(k), lfz: L[1], lfp: L[2], lft: 6, lk: 9, rfx: R[0], rfy: -0.9 - outside(k + 0.5), rfz: R[1], rfp: R[2], rft: -6, rk: -8,
  };
}

/** IN TOWN her wrench is her walking stick, turned over: its jaws planted on the floor at her right, her fist on its grip, the ring up; her weight on her left leg, a fist on that hip, her chin up. */
export const TOWN = 2.4;
export const TOWN_SLIDE = -3;
export function townAt(k: number): Bones {
  const b = sin(k), c = sin(k - 0.13);
  return {
    ...TF_REST, hunch: 0,
    px: 0, py: 2.6 + 0.4 * cos(k), pz: -0.9 + 0.35 * b, yaw: 8, pitch: 0, roll: -5, twist: -14 + 0.8 * c, bend: 3 - 0.9 * b, side: 9, faceTurn: 6 + 1.5 * c, faceUp: 8 + 0.8 * b, faceTilt: 5,
    rhIn: 2, rhx: 6, rhy: -20, rhz: 36.9, re: -16, wAz: -90, wEl: -83, wRoll: 90, lhIn: 0, lhx: 0.5, lhy: 1.4, lhz: -14.2 + 0.3 * b, le: -74,
    lfx: -1.5, lfy: 1.5, lft: 20, lk: 14, rfx: 3.5, rfy: -5.5, rft: -26, rk: -20,
  };
}
/** Running in town: the same feet and the same hold, upright and light. */
export const TOWN_RUN = 0.62;
export function townRunAt(k: number): Bones {
  const r = runAt(k), beat = cos(2 * (k - 0.14));
  return { ...r, pz: r.pz + 1, rhx: r.rhx - 0.8, rhz: r.rhz + 0.6, pitch: 12, bend: 9 + 1.5 * beat, faceUp: 9 };
}

export interface Beat { /** both hands on the wrench; where she has it (`TfAround.slide`); her left hand open (1) or a fist (0) */ both?: boolean; slide?: number; left?: number; s: Skeleton; mane: Lock[]; /** her flywheel, in turns */ wheel: number; steam: Puff[]; eyes?: number }
/** A puff let go at the pipe's mouth: at which moment of the loop, how long it lasts (seconds), where it hangs `old` seconds later, seen from her, and how big it then is. */
export interface Let { at: number; life: number; way: (old: number) => V3; r: (old: number) => number }
/**
 * THE STEAM OF ONE WHO RUNS (the owner: “it needs to stream out behind her, not to the side”): each puff leaves the pipe's mouth and STAYS IN THE AIR where she left it, while she runs on: so they lie straight behind her,
 * whichever way she runs. THEY ARE LET GO SO OFTEN THAT THEY FLOW TOGETHER into one ribbon, three dots thick at the mouth and nine or ten further back, its edges uneven, a little higher the older it is; from the middle on it
 * tears: they come in clumps (`CLUMPS`, so many puffs each), and those between two clumps are gone sooner; each clump has its own size and height. About 65 dots long.
 * IN THE GAME this is not in her pictures: the game lets these puffs go in the world at `pipeMouth`, `TRAIL.length` to a loop of her run, and leaves them there.
 */
export const SPEED = 154, REACH = 65;
const CLUMPS = [8, 6, 8, 7, 9, 6, 8, 7], any = (n: number): number => { const q = Math.sin(n * 91.7 + 13.1) * 9341.7; return q - Math.floor(q); };
export const TRAIL: readonly Let[] = CLUMPS.flatMap((many, c) => Array.from({ length: many }, (_, j) => {
  const all = CLUMPS.reduce((a, b) => a + b, 0), i = CLUMPS.slice(0, c).reduce((a, b) => a + b, 0) + j, full = REACH / SPEED, mid = 1 - Math.abs((j + 0.5) / many - 0.5) * 2, last = 0.84 + 0.16 * any(c + 40);
  const life = full * (mid < 0.34 ? 0.49 + 0.06 * any(i) : mid < 0.56 ? 0.57 + 0.12 * any(i) : last * (0.86 + 0.14 * mid)), big = 0.8 + 0.4 * any(c + 7), up = (any(c + 21) - 0.4) * 7, jag = any(i + 60) - 0.5, own = any(i + 200) - 0.5;
  // (toward its end it is torn: smaller puffs, further apart in height)
  const torn = (k: number): number => Math.max(0, Math.min(1, (k - 0.45) / 0.4));
  return { at: i / all, life, way: (old: number): V3 => { const k = old / full; return [-SPEED * old, 0, 7 * k + (up * k + jag * (1.6 * Math.min(1, k * 3) + 4.6 * torn(k))) * Math.min(1, k / 0.12)]; }, r: (old: number): number => { const k = old / full; return (1.5 + 2.8 * Math.min(1, k * 1.9) ** 0.8) * (1 + (big - 1) * Math.min(1, k * 2) + (0.25 + 0.5 * torn(k)) * own * Math.min(1, k * 4)) * (1 - 0.42 * torn(k)); } };
}));
/**
 * STANDING SHE HAS NO STEAM IN HER PICTURES. In the game: one small round puff every `every` seconds, let go at `pipeMouth`; it rises straight up and is gone after `life` seconds.
 */
export const BREATH = { every: 2, life: 0.5, way: (old: number): V3 => [0, 0, 1 + 18 * old], r: (old: number): number => 1.6 + 2.4 * old } as const;
/** A loop in `n` pictures: her mane run round it until it comes back to where it was. `turns`: of her flywheel in one loop (whole ones close it). */
export function loopOf(at: (k: number) => Bones, secs: number, n: number, wind: (k: number) => V3, turns: number, puffs: readonly Let[], rounds = 5, fly: (k: number) => Flight = () => ({})): Beat[] {
  const S = 1 / 240, steps = Math.max(1, Math.round(secs / n / S)), dt = secs / n / steps, sk: Skeleton[] = Array.from({ length: n * steps }, (_, i) => solve(B, at(i / (n * steps)) as Posed));
  const m = new Mane(sk[0]), out: Beat[] = [];
  for (let r = 0; r <= rounds; r++) for (let i = 0; i < n * steps; i++) {
    m.step(sk[i], dt, wind(i / (n * steps)), fly(i / (n * steps)));
    if (r === rounds && i % steps === 0) {
      const k = i / (n * steps), steam: Puff[] = [];
      for (const u of puffs) { const g = pipeMouth(sk[Math.floor(u.at * n * steps) % sk.length]).p; for (let old = ((((k - u.at) % 1) + 1) % 1) * secs; old < u.life; old += secs) { const w = u.way(old); steam.push({ p: [g[0] + w[0], g[1] + w[1], g[2] + w[2]], age: old / u.life, r: u.r(old) }); } }
      out.push({ s: sk[i], mane: m.locks(), wheel: (turns * i) / (n * steps), steam });
    }
  }
  return out;
}
/** A steady breeze from before her and her right: it carries the tail out to her left, clear of the engine, so that one sees it as a tail. */
export const standWind = (k: number): V3 => [-104 - 22 * sin(k) - 12 * sin(2 * k + 0.2), 62 + 20 * cos(k), 26 + 12 * sin(2 * k)];
export const runWind = (k: number): V3 => [-190, 86 + 40 * sin(k), 10 * cos(2 * k)];
/** No steam while she stands or walks about the town (a cloud by itself is no steam); running, the pipe never stops (`TRAIL`). */
const QUIET: readonly Let[] = [];
export const standLoop = (n: number): Beat[] => loopOf(standAt, STAND, n, standWind, 1, QUIET).map((b, i) => ({ ...b, both: true, eyes: Math.abs(i / n - 0.78) < 0.03 ? 0 : 1 }));
export const townLoop = (n: number): Beat[] => loopOf(townAt, TOWN, n, (k) => [-84 - 18 * sin(k), 56 + 16 * cos(k), 20 + 10 * sin(2 * k)], 1, QUIET).map((b) => ({ ...b, slide: TOWN_SLIDE, left: 0 }));
export const townRunLoop = (n: number): Beat[] => loopOf(townRunAt, TOWN_RUN, n, (k) => [-150, 70 + 34 * sin(k), 8 * cos(2 * k)], 1, QUIET).map((b) => ({ ...b, both: true }));
export const runLoop = (n: number): Beat[] => loopOf(runAt, RUN, n, runWind, 1, TRAIL).map((b) => ({ ...b, both: true }));
