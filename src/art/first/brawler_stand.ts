// THE BRAWLER DRAWN ANEW: HOW HE STANDS AND GOES. His guard and its bounce, his run, his stance in town: each a pose for any moment (seconds), each a round that closes on itself.
//   STANDING: the fighter's bounce. The balls of his feet stay where they are; everything over them works: heels, knees, hips; his weight goes from foot to foot; his fists
//     circle a little behind it; once in a round he feints with the lead shoulder and settles again. He never holds still and he never fidgets.
//   RUNNING: the same bounce let off its leash (the owner's pick, 3 Nov 2026, “Fighter's bounce”: light and springy on his toes, guard up as he goes, as if he's always
//     ready to strike): long low springs from ball to ball, both feet off the floor in each, his shoulders weaving behind his fists.
//   IN TOWN: an old man at his ease who could still knock you down. Upright, his weight on one leg, a thumb in his belt, the other hand hanging open; he breathes.
import { BR_EASY, BR_STANCE, elbows, foot } from './brawler_bones';
import type { BrPose } from './brawler_bones';

const TAU = Math.PI * 2;
/** A tile of the game's floor in his lengths; how fast he goes (the heroes' pace, unchanged), in lengths a second. */
export const TILE = 32 / Math.sqrt(2 / 3), PACE = 4.6 * TILE;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A round line through values at places of a round (0 to 1). */
function loop(keys: readonly (readonly [number, number])[], u: number): number {
  const n = keys.length, v = ((u % 1) + 1) % 1;
  let i = n - 1;
  for (let k = 0; k < n; k++) if (keys[k][0] <= v) i = k;
  if (v < keys[0][0]) i = n - 1;
  const K = (j: number): [number, number] => { const q = Math.floor(j / n), [t, y] = keys[((j % n) + n) % n]; return [t + q, y]; };
  const vv = v < keys[0][0] ? v + 1 : v, [t0, y0] = K(i - 1), [t1, y1] = K(i), [t2, y2] = K(i + 1), [t3, y3] = K(i + 2), h = t2 - t1, k = (vv - t1) / h, m1 = ((y2 - y0) / (t2 - t0)) * h, m2 = ((y3 - y1) / (t3 - t1)) * h;
  return (2 * k ** 3 - 3 * k * k + 1) * y1 + (k ** 3 - 2 * k * k + k) * m1 + (-2 * k ** 3 + 3 * k * k) * y2 + (k ** 3 - k * k) * m2;
}

// --- STANDING -----------------------------------------------------------------------------------------------------------------------------------------------
/** A round of it: four bounces. */
export const STAND = 2.0;
export function standAt(t: number): BrPose {
  const u = ((t / STAND) % 1 + 1) % 1, beat = u * 4, b = beat % 1;
  // (sunk quickly, up on a spring: 0 at the bottom, 1 at the top; the fists a little after)
  const up = Math.sin(Math.PI * b) ** 0.8, late = Math.sin(Math.PI * ((beat - 0.16 + 4) % 1)) ** 0.8;
  const way = Math.sin(u * TAU * 2), slow = Math.sin(u * TAU);
  // (the feint: the lead shoulder dips and the fist twitches out, on the third bounce)
  const f = Math.max(0, 1 - Math.abs(beat - 2.45) / 0.55), feint = f * f * (3 - 2 * f);
  const G = BR_STANCE;
  return elbows({ ...G,
    pz: -10.2 + 4.6 * up - 0.8 * feint, px: G.px + 0.8 * way + 1.6 * feint, py: G.py + 1.7 * way, roll: 1.6 * way,
    yaw: G.yaw + 2.5 * slow - 3 * feint, twist: G.twist - 2 * slow + 8 * feint, bend: G.bend + 3 * (1 - up) + 2 * feint, side: G.side + 2 * way - 2 * feint, shrug: 0.5 + 0.12 * (1 - late),
    faceUp: G.faceUp - 1.5 * (1 - up), faceTilt: G.faceTilt + 2 * way, faceTurn: G.faceTurn,
    rhx: G.rhx + 1.0 * Math.cos(u * TAU * 2) + 3.4 * feint, rhy: G.rhy + 0.7 * way, rhz: G.rhz - 1.7 * late + 0.9 * way + 1.6 * feint, rRoll: G.rRoll + 22 * feint,
    lhx: G.lhx + 0.8 * Math.sin(u * TAU * 2 + 0.6), lhy: G.lhy, lhz: G.lhz - 1.4 * late - 0.7 * way,
    ...foot(false, 9.5, -19, 9 + 9 * up, -14), ...foot(true, 3.5, 22.5, 18 + 11 * up, 38),
  }, [0.1, 0.4, -1], [0, -0.5, -1]);
}

// --- RUNNING -------------------------------------------------------------------------------------------------------------------------------------------------
/** A round of it: two springs; how much of a round a ball is on the floor. */
export const RUN = 0.66, DOWN = 0.24;
const REACH = (PACE * RUN * DOWN) / 2;
/** One foot, so far into its own round (0 as its ball comes down): where its ball is ahead of him, how high, how far tipped. */
function stride(u: number): { x: number; z: number; tip: number } {
  const v = ((u % 1) + 1) % 1;
  if (v <= DOWN) return { x: mix(REACH, -REACH, v / DOWN), z: 0, tip: v < DOWN * 0.45 ? mix(20, 14, v / (DOWN * 0.45)) : mix(14, 56, (v / DOWN - 0.45) / 0.55) };
  const k = (v - DOWN) / (1 - DOWN), go = -PACE * RUN * (1 - DOWN);
  // (it leaves and comes down at the floor's own pace: no slide in the last or the first of it)
  const h = (2 * k ** 3 - 3 * k * k + 1) * -REACH + (k ** 3 - 2 * k * k + k) * go + (-2 * k ** 3 + 3 * k * k) * REACH + (k ** 3 - k * k) * go;
  return { x: h, z: loop([[0, 0], [0.12, 6.5], [0.36, 15], [0.62, 10], [0.86, 3.6]], k * 0.999) * Math.min(1, k * 12, (1 - k) * 12), tip: k < 0.4 ? mix(56, 66, k / 0.4) : mix(66, 20, (k - 0.4) / 0.6) };
}
export function runAt(t: number): BrPose {
  const u = ((t / RUN) % 1 + 1) % 1, R = stride(u), L = stride(u + 0.5), G = BR_STANCE;
  // (lowest as a ball takes him, highest between two)
  const low = Math.cos(TAU * 2 * (u - DOWN * 0.5)), sway = Math.cos(TAU * (u - DOWN * 0.5)), late = Math.cos(TAU * 2 * (u - DOWN * 0.5 - 0.07));
  return elbows({ ...G,
    px: 1, py: -1.8 * sway, pz: -6.4 - 3.8 * low, yaw: 6 + 13 * sway, pitch: 20, roll: 3 * sway, twist: 10 - 28 * sway, bend: 12 + 3 * low, side: -6 * sway, hunch: 18, shrug: 0.6 + 0.1 * low,
    faceTurn: 0, faceUp: 12, faceTilt: -3 * sway,
    rhx: 18 - 2.5 * sway, rhy: 2, rhz: 1.5 - 1.6 * late, rRoll: 40, lhx: 15.5 + 1.2 * sway, lhy: 3.5, lhz: 1.5 - 1.6 * late, lRoll: 10,
    ...foot(false, R.x + 2, -6, R.tip, -5, R.z), rk: -8, ...foot(true, L.x + 2, 6, L.tip, 5, L.z), lk: 8,
  }, [0.1, 0.4, -1], [0.1, -0.4, -1]);
}

/** RUNNING IN TOWN: the same springs, nothing to fear: upright, his fists down and loose. */
export function townRunAt(t: number): BrPose {
  const q = runAt(t), u = ((t / RUN) % 1 + 1) % 1, sway = Math.cos(TAU * (u - DOWN * 0.5)), late = Math.cos(TAU * 2 * (u - DOWN * 0.5 - 0.07));
  return elbows({ ...q, pz: q.pz + 1.4, pitch: 13, bend: 6, hunch: 10, twist: 4 - 24 * sway, faceUp: 6, rhIn: 1, rhx: 8 + 9 * sway, rhy: -4, rhz: -9 - 1.2 * late + 4 * Math.max(0, sway), rRoll: 20, lhIn: 1, lhx: 8 - 9 * sway, lhy: 4, lhz: -9 - 1.2 * late + 4 * Math.max(0, -sway), lRoll: 20 }, [-0.7, 0.6, -0.5], [-0.7, -0.6, -0.5]);
}

// --- IN TOWN --------------------------------------------------------------------------------------------------------------------------------------------------
/** A round of it: two breaths. */
export const TOWN = 4.0;
export function townAt(t: number): BrPose {
  const u = ((t / TOWN) % 1 + 1) % 1, br = 0.5 - 0.5 * Math.cos(u * TAU * 2), sl = Math.sin(u * TAU);
  return elbows({ ...BR_EASY,
    // (his weight on his left leg, that hip out; the right knee loose)
    px: -0.5, py: 3.0 + 0.5 * sl, pz: -1.8 - 0.3 * br, yaw: 8, pitch: -1, roll: -5, twist: 4, bend: 3 - 2 * br, side: 7, hunch: 8 - 3 * br, shrug: 0.12 + 0.1 * br,
    faceTurn: -6 + 5 * sl, faceUp: 6, faceTilt: -2,
    // (the left thumb in his belt, the right hand hanging half open)
    lhIn: 0, lhx: 6.2, lhy: -5.2, lhz: -23.0, lRoll: 60, lCock: 10, lOpen: 0.15, rhIn: 0, rhx: 5.5 + 0.6 * sl, rhy: -3.6, rhz: -28.5 + 0.7 * br, rRoll: 35, rOpen: 0.85, rCock: -8,
    ...foot(true, 7, 11, 0, 22), lk: 14, ...foot(false, 13, -13, 0, -20), rk: -14,
  }, [-0.5, 1, 0.1], [-0.6, -0.8, 0]);
}

export interface BrLoop { long: number; at: (t: number) => BrPose; /** how fast he goes with it, lengths a second */ pace: number; }
export const LOOPS: Record<'stand' | 'run' | 'town' | 'townrun', BrLoop> = { stand: { long: STAND, at: standAt, pace: 0 }, run: { long: RUN, at: runAt, pace: PACE }, town: { long: TOWN, at: townAt, pace: 0 }, townrun: { long: RUN, at: townRunAt, pace: PACE } };

/** Poses by name, for looking at: the guard, and a moment of each round (`run3`: three tenths into it). */
export const POSES: Record<string, BrPose> = { guard: BR_STANCE };
for (const [n, l] of Object.entries(LOOPS)) for (let i = 0; i < 10; i++) POSES[`${n}${i}`] = l.at((l.long * i) / 10);
