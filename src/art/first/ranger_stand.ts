// HOW THE RANGER DRAWN LARGE STANDS AND RUNS (his bones: art/first/ranger_bones.ts; his painter: art/first/ranger.ts).
// THE GUARD (his picks of 8 October 2026: crouched as low as he runs, the bow out before him, an arrow on the string): ONE LONG LEANING LINE from the ball of
// his back foot through the straight back leg and the trunk to the brim of his hat; the front knee bent over its own foot, both knees the way their feet
// point (the owner: “He’s not a gunfighter why is he so bow legged”); hips one way and shoulders the other; the longbow stands clear before him, leaning as
// he leans; the arrow goes where he looks.
import { RF_BODY, fullDraw, nocked } from './ranger_bones';
import type { Bones, V3 } from './ranger_bones';
import { standing } from '../skeleton';

const S0 = standing(RF_BODY), ease = (k: number): number => k * k * (3 - 2 * k);
/** The guard's body, before his hands are on the bow (what a drawn pose of his is built on). */
export const RF_LOW: Bones = {
  ...S0, px: 3, py: 1.5, pz: -7.8, yaw: -34, pitch: 11, twist: -16, bend: 12, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 3,
  lfx: 16, lfy: 2, lft: 6, lk: 4, rfx: -19, rfy: -5, rfz: 2.42, rfp: 20, rft: -16, rk: -12,
};
const HOLD = { nock: [4, -11.5, -12.6], pull: 0.66, az: 3, el: -11, cant: 3, elbow: [-0.35, -0.45, -1.3] } as const;
export const RF_GUARD: Bones = nocked(RF_LOW, HOLD);
/** AT FULL DRAW out of the guard: his back opened, the string at the corner of his mouth (an example for the blows: art/first/ranger_moves.ts makes its own). */
export const RF_DRAWN: Bones = fullDraw({ ...RF_LOW, px: 1, yaw: -46, twist: -28, pitch: 4, bend: 2, side: -1, faceTilt: 2 }, 0, 0);
/** IN TOWN: upright, at his ease, his weight on one leg, the bow slung on his back (`stow`), one hand on his belt. */
export const RF_TOWN: Bones = {
  ...S0, px: 0, py: -1.8, pz: -0.6, yaw: -16, roll: -5, twist: 8, side: 7, bend: -2, faceTurn: 6, faceUp: 3, faceTilt: -4,
  lfx: 7, lfy: 4, lft: 24, lk: 26, rfx: -2, rfy: 0, rft: -14, rk: -8,
  lhIn: 0, lhx: 3, lhy: 3.5, lhz: -26, le: 4, rhIn: 0, rhx: 2, rhy: 2.4, rhz: -18.5, re: -50, stow: 1,
};

/** HE STANDS, AND IS ALIVE: a round of 2.4 seconds: two breaths, his weight going forward over the front foot and back, his fingers drawing the string a
 * little with the one and easing it with the other; and once a round a hunter's look aside, his head coming round and back to his mark. At 0 (and 2.4) he is RF_GUARD to the last digit, so every move can leave it and come back to it. */
export const RF_ROUND = 2.4;
export function guardAt(t: number): Bones {
  const w = (Math.PI * 2 * t) / RF_ROUND, over = (1 - Math.cos(w)) / 2, breath = (1 - Math.cos(2 * w)) / 2, u = ((t / RF_ROUND) % 1 + 1) % 1, look = ease(Math.max(0, Math.min(1, (u - 0.42) / 0.1, (0.78 - u) / 0.12)));
  const body: Bones = { ...RF_LOW, px: RF_LOW.px + 1.1 * over, pz: RF_LOW.pz - 0.7 * breath, pitch: RF_LOW.pitch + 1.2 * over, bend: RF_LOW.bend - 1.8 * breath, side: RF_LOW.side + 1.2 * Math.sin(w), faceTilt: RF_LOW.faceTilt - 2 * over, faceTurn: 24 * look, faceUp: 2 * look };
  return nocked(body, { ...HOLD, nock: [HOLD.nock[0], HOLD.nock[1], HOLD.nock[2] + 0.6 * breath], pull: HOLD.pull + 0.07 * over });
}
export function townAt(t: number): Bones {
  const w = (Math.PI * 2 * t) / RF_ROUND, breath = (1 - Math.cos(w)) / 2;
  return { ...RF_TOWN, pz: RF_TOWN.pz - 0.4 * breath, bend: RF_TOWN.bend - 1.6 * breath, side: RF_TOWN.side - 0.8 * breath, faceTurn: RF_TOWN.faceTurn + 4 * Math.sin(w), lhx: RF_TOWN.lhx + 0.8 * breath, rhx: RF_TOWN.rhx + 0.5 * breath };
}
/** The air he stands in, in his own ways, at a time: into his face, a gust every 2.4 seconds (his breath's round), so that a stand's pictures close. */
export const breeze = (t: number, k = 1): V3 => [-(74 + 18 * Math.sin(t * 2.618) + 7 * Math.sin(t * 7.854 + 1)) * k, (4 + 9 * Math.sin(t * 2.618 + 2)) * k, (5 + 4 * Math.sin(t * 5.236)) * k];

/**
 * HIS RUN: a hunter's: low, leaning into it, long quiet strides, no high knees; the foot goes down under his knee and grips (it stays where it is on the
 * floor); the bow level at his left side, its fore end a little up (the owner: “i like where the bow is at tho”); the right arm works. One round is two steps.
 * `stride`: lengths of floor in a round (2.4 tiles: his pace stays, his legs are longer); `n`: pictures in a round.
 */
export const RF_RUN = { stride: 94, duty: 0.36, n: 24, tile: 32 / Math.sqrt(2 / 3) } as const;
const R = Math.PI / 180, B = RF_BODY;
/** A line through points [at, value] on a round, smooth and closed. */
function round(pts: readonly (readonly [number, number])[], t: number): number {
  const n = pts.length, u = ((t % 1) + 1) % 1;
  let i = 0; while (i < n - 1 && pts[i + 1][0] <= u) i++;
  if (u < pts[0][0]) i = n - 1;
  const at = (j: number): readonly [number, number] => { const w = Math.floor(j / n), p = pts[((j % n) + n) % n]; return [p[0] + w, p[1]]; };
  const base = u < pts[0][0] ? -1 : 0, a = at(i - 1 + base * n), b = at(i + base * n), c = at(i + 1 + base * n), d = at(i + 2 + base * n), k = (u - b[0]) / (c[0] - b[0]);
  const m0 = ((c[1] - a[1]) / (c[0] - a[0])) * (c[0] - b[0]), m1 = ((d[1] - b[1]) / (d[0] - b[0])) * (c[0] - b[0]);
  return (2 * k ** 3 - 3 * k * k + 1) * b[1] + (k ** 3 - 2 * k * k + k) * m0 + (-2 * k ** 3 + 3 * k * k) * c[1] + (k ** 3 - k * k) * m1;
}
/** One foot at a moment of its own round (0: it comes down): where its ankle is before his hips and above where it stands, how far its toes point down. */
export function runFoot(t: number): { x: number; z: number; p: number } {
  const u = ((t % 1) + 1) % 1, D = RF_RUN.duty, S = RF_RUN.stride, ahead = 15.5;
  const pitchAt = (k: number): number => (k < 0.12 ? -8 * (1 - k / 0.12) : k < 0.5 ? 0 : 46 * ease((k - 0.5) / 0.5));
  const stand = (k: number): { x: number; z: number; p: number } => {
    // (the ball of the foot is fixed to the floor)
    const p = pitchAt(k), ball = ahead + B.ball - S * D * k, th = p * R;
    if (p <= 0) return { x: ball - B.ball, z: -Math.sin(th) * B.heel * 0.6, p };
    return { x: ball - B.ball * Math.cos(th) + B.ankle * Math.sin(th), z: B.ball * Math.sin(th) + B.ankle * Math.cos(th) - B.ankle, p };
  };
  if (u <= D) return stand(u / D);
  const k = (u - D) / (1 - D), a = stand(1), b = stand(0);
  // (off the ground: the heel comes up behind, the knee through low, the foot out before him and down)
  const X: readonly (readonly [number, number])[] = [[0, a.x], [0.16, a.x - 4.5], [0.36, -13], [0.58, 4], [0.8, 17.5], [0.92, 18], [1, b.x]];
  const Z: readonly (readonly [number, number])[] = [[0, a.z], [0.16, a.z + 6], [0.36, 17.5], [0.58, 12.5], [0.8, 6.5], [0.92, 2.6], [1, b.z]];
  const P: readonly (readonly [number, number])[] = [[0, a.p], [0.16, 62], [0.36, 66], [0.58, 34], [0.8, 2], [0.92, -10], [1, b.p]];
  const line = (q: readonly (readonly [number, number])[]): number => { let i = 0; while (i < q.length - 2 && q[i + 1][0] <= k) i++; const g = (j: number): readonly [number, number] => q[Math.max(0, Math.min(q.length - 1, j))], [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)], e = (k - p1[0]) / (p2[0] - p1[0]), h = p2[0] - p1[0], m0 = p2[0] === p0[0] ? 0 : ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h, m1 = p3[0] === p1[0] ? 0 : ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h; return (2 * e ** 3 - 3 * e * e + 1) * p1[1] + (e ** 3 - 2 * e * e + e) * m0 + (-2 * e ** 3 + 3 * e * e) * p2[1] + (e ** 3 - e * e) * m1; };
  return { x: line(X), z: line(Z), p: line(P) };
}
/** HIM RUNNING, at a moment of the round (0 to 1; 0: his left foot comes down). `town`: upright, the bow on his back. */
export function runAt(t: number, town = false): Bones {
  const l = runFoot(t), r = runFoot(t + 0.5), w = Math.PI * 2 * t, D = RF_RUN.duty;
  // (he sinks as a foot takes him and rises off it, twice a round; his hips go with the leg that swings, his shoulders against them)
  const dip = Math.cos(2 * (w - Math.PI * 2 * (D * 0.45))), swing = Math.cos(w - 0.25), low = town ? -3.6 : -6.6, lean = town ? 0.55 : 1;
  return {
    ...S0, px: 1.5, py: 1.1 * Math.sin(w + 0.4) , pz: low - 1.9 * dip, yaw: -4 - 9 * swing, pitch: 17 * lean + 1.5 * dip, roll: 3.5 * Math.sin(w + 0.5), twist: -8 + 21 * swing, bend: 16 * lean, side: -3.5 * Math.sin(w + 0.5),
    faceTurn: 0, faceUp: 1, faceTilt: 1.5 * Math.sin(w),
    lfx: l.x, lfy: -1.6, lfz: l.z, lfp: l.p, lft: 3, lk: 2, rfx: r.x, rfy: 1.6, rfz: r.z, rfp: r.p, rft: -3, rk: -2,
    // the bow arm: long, quiet, a little behind his step; the bow level along his way
    lhIn: 1, lhx: 3 - 4 * swing, lhy: 6.5, lhz: -22.5 + 0.8 * dip, le: -14, wAz: 90, wEl: 28, wRoll: 76, draw: 0,
    // the right arm: bent, from beside his ribs to before his breast
    rhIn: 1, rhx: 5 + 13 * swing, rhy: -2 + 4 * swing, rhz: -18 + 2.5 * swing * swing + 3 * swing, re: -14, stow: town ? 1 : 0,
  };
}
/** A round of his run lasts so long at his full pace; the wave in his cloak keeps time with it (`Dress`'s beat). */
export const RF_RUN_TIME = 0.52, RF_RUN_BEAT = (Math.PI * 2) / RF_RUN_TIME;
/** The wind of his own running, in his own ways. */
export const runWind = (t: number, pace = 1): V3 => [-190 * pace, 8 * Math.sin(Math.PI * 2 * t), 8 + 14 * Math.cos(Math.PI * 4 * t)];
void round;
