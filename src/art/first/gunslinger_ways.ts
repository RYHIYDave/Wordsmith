// HOW THE GUNSLINGER DRAWN LARGE STANDS, RUNS AND WAITS IN TOWN (art/first/gunslinger.ts paints him). A move here is a pose for every moment of it and the air he
// goes through; `play` steps his coat and his scarf along it and gives every picture's pose, joints and cloth.
//   THE STAND   the long line: leaned away over the bent left leg, two slow breaths, his hips swaying as a dancer's who hears the music before it starts
//   THE RUN     low and long: the coat flat out behind him, one wand ahead at his breast, the other at his hip; both barrels stay ahead, whatever his feet do
//   IN TOWN     the wands put away, his weight on the right leg, one thumb in his belt, the other hand easy by its holster
import { hangTails, tailsNow } from './gunslinger_hang';
import { GF_BODY as B } from './gunslinger_bones';
import { EASY, STANCE, aimed } from './gunslinger_arms';
import { SPEED_LONG } from './gunslinger_pace';
import { add, lerp3, solve, standing, sub } from '../skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
export interface GfWay { /** how many waves run down his cloth in a round of it (a whole number; 0 or none: none) */ waves?: number; /** art/first/gunslinger_hang.ts hangTails */ calm?: number; flare?: number; spread?: number; /** how much of a picture's cloth is still the picture's before */ late?: number; /** in a fast move his cloth has so many times the time to follow him: it stays broad, and does not whip itself into strings */ quick?: number; name: string; /** how many pictures, how many a second */ n: number; fps: number; loop: boolean; /** at a moment (seconds) */ pose: (t: number) => Bones; wind: (t: number) => V3 }
export interface Shown { q: Bones; s: Skeleton; hang: V3[][][] }

/** A move's every picture. A loop is gone round until its cloth goes round with it, and its last pictures are led over into the first. */
export function play(w: GfWay): Shown[] {
  const fast = w.quick ?? 1, long = w.n / w.fps, STEPS = 240 * fast, per = Math.round(STEPS / w.fps), at = (t: number): Skeleton => solve(B, w.pose(t) as Posed);
  const hung = hangTails(at(0), w.wind(0), w.calm, w.flare), rounds = w.loop ? Math.max(2, Math.ceil(2.4 / long)) : 0, out: Shown[] = [], LEAD = w.loop ? Math.min(w.n >> 1, 14) : 0;
  const go = (i: number): void => { const t = i / (per * w.fps), now = tailsNow(at(t), w.wind(t), 0.7, w.waves ? (t / long) * w.waves * TAU : undefined, w.spread); hung.forEach((h, n) => h.step(now[n], fast / (per * w.fps))); };
  const before: V3[][][][] = [];
  if (!w.loop) for (let i = 0; i < 360; i++) go(0);
  for (let r = 0; r < rounds; r++) for (let i = 0; i < w.n * per; i++) { if (r === rounds - 1 && i % per === 0 && i / per >= w.n - LEAD) before.push(hung.map((h) => h.rows())); go(i); }
  for (let i = 0; i < w.n; i++) {
    const t = i / w.fps, q = w.pose(t), j0 = i - (w.n - LEAD), hang = hung.map((h) => h.rows());
    // (in a fast move the cloth is where it would come to rest, and comes there a little late, moved along with his hips: broad and whole at every moment)
    if (w.late && i) { const was = out[i - 1], by = sub(solve(B, q as Posed).pelvis, was.s.pelvis); hang.forEach((sheet, n) => sheet.forEach((row, a) => row.forEach((p, b) => { row[b] = lerp3(p, add(was.hang[n][a][b], by), (w.late as number) * Math.min(1, a / 4)); }))); }
    if (j0 >= 0 && LEAD) { const k = ease((j0 + 1) / (LEAD + 1)); hang.forEach((sheet, n) => sheet.forEach((row, a) => row.forEach((p, b) => { row[b] = lerp3(p, before[j0][n][a][b], k); }))); }
    out.push({ q, s: solve(B, q as Posed), hang });
    for (let j = 0; j < per; j++) go(i * per + j);
  }
  return out;
}

export const ease = (k: number): number => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
/** A foot on its toes (or on its heel, below 0): how much higher its ankle is; and how much further ahead, so that the toes stay where they stand. */
export const onToes = (deg: number): number => { const a = Math.abs(deg) * D; return (deg < 0 ? B.heel : B.ball) * Math.sin(a) + B.ankle * Math.cos(a) - B.ankle; };
export const overToes = (deg: number): number => { const a = Math.max(0, deg) * D; return B.ball * (1 - Math.cos(a)) + B.ankle * Math.sin(a); };

// --- THE STAND ------------------------------------------------------------------------------------------------------------------------------------
export const STAND: GfWay = {
  name: 'stand', n: 72, fps: 30, loop: true, waves: 3,
  pose: (t) => {
    // (his hips go over and back in a small round, as a dancer's; two slow breaths; once in the round the hat dips over his eyes and comes up)
    const p = (t / 2.4) * TAU, br = Math.sin(2 * p - 0.6), sw = Math.sin(p), co = Math.cos(p), R = STANCE, dip = ease(1 - Math.abs(t - 1.55) / 0.42);
    return aimed({ ...R, px: R.px + 0.4 + 1.6 * sw, py: R.py + 1.5 * co, pz: R.pz - 0.7 * br - 0.8 * sw, yaw: R.yaw + 3 * sw, roll: R.roll - 2.2 * co, side: R.side + 2.4 * co, twist: R.twist - 3 * sw + 0.8 * br, pitch: R.pitch + 1.4 * sw, bend: R.bend - 1.6 * br - 1.2 * sw, shrug: 0.12 + 0.1 * br,
      faceTurn: R.faceTurn + 3 * Math.sin(p + 0.8), faceUp: R.faceUp - 0.8 * br - 11 * dip, faceTilt: R.faceTilt + 3 * dip, rEl: R.rEl + 1.6 * br, lEl: R.lEl + 2.2 * Math.sin(2 * p - 1.4),
      // (loose hands: the elbows give and go out again as he breathes, the wands nod after them)
      rR: EASY - 0.008 + 0.011 * Math.sin(2 * p - 0.9), lR: EASY - 0.01 + 0.012 * Math.sin(2 * p - 2.3), rK: 3 * Math.sin(2 * p - 1.8), lK: 3.4 * Math.sin(2 * p - 3.1) });
  },
  wind: (t) => { const p = (t / 2.4) * TAU; return [-66 - 9 * Math.sin(p + 0.4) - 5 * Math.sin(2 * p), 34 + 7 * Math.sin(p + 1.4), 6 * Math.sin(p + 1)]; },
};

// --- THE RUN --------------------------------------------------------------------------------------------------------------------------------------
/** Two steps of it take so long, and carry him so far (his own lengths). */
export const RUN_LONG = 16 / 30, RUN_FAR = SPEED_LONG * RUN_LONG;
/** A foot is on the floor this share of the round. */
const ON = 0.3;
interface Step { x: number; z: number; p: number }
/** A foot at `q0` of its round: on the floor for `on` of it, carried `far` a round; lifted `high`, peeled off its toes at `peel` degrees. */
export function footAt(q0: number, far = RUN_FAR, on = ON, high = 15, peel = 46): Step {
  const q = ((q0 % 1) + 1) % 1, A = (far * on) / 2, C = 0.5;
  if (q < on) {
    // (set down on the outside of its heel, flat at once, carried under him, peeled off its toes)
    const p = q < 0.06 ? -10 * (1 - ease(q / 0.06)) : q > on - 0.13 ? peel * ease((q - on + 0.13) / 0.13) : 0;
    return { x: C + A - far * q + overToes(p), z: onToes(p), p };
  }
  const v = (q - on) / (1 - on), x0 = C - A, x1 = C + A, k = high / 15;
  // (left behind, flicked up, the heel under his hip as the knee comes by, then reached out low and long)
  const x = x0 + overToes(peel) * (1 - ease(v / 0.3)) - 8.5 * k * Math.sin(Math.PI * Math.min(1, v / 0.42)) * (v < 0.42 ? 1 : 0) + (x1 - x0) * ease((v - 0.16) / 0.72) + 7 * k * Math.sin(Math.PI * Math.max(0, (v - 0.56) / 0.44));
  const z = high * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 1.25) + onToes(peel) * (1 - ease(v / 0.3));
  const p = v < 0.34 ? peel + 34 * k * ease(v / 0.34) : (peel + 34 * k) - (peel + 34 * k + 10) * ease((v - 0.34) / 0.6);
  return { x, z, p };
}
const runFoot = (q: number): Step => footAt(q);
export const RUN: GfWay = {
  name: 'run', flare: 1, n: 16, fps: 30, loop: true, waves: 1,
  pose: (t) => {
    const ph = t / RUN_LONG, W = ph * TAU, l = runFoot(ph), r = runFoot(ph + 0.5), mid = (ON / 2) * TAU, turn = Math.cos(W - 0.2);
    // (turn: +1 as the left foot is far ahead)
    return aimed({ ...STANCE,
      px: 1, py: 0.9 * Math.cos(W - mid), pz: -3.6 - 1.9 * Math.cos(2 * W - 2 * mid), yaw: 8 - 11 * turn, pitch: 14, roll: -2.5 * Math.cos(W - mid), twist: 12 + 15 * turn, bend: 8 + 1.2 * Math.cos(2 * W), side: 0, hunch: 6, shrug: 0.1,
      faceTurn: 0, faceUp: 5, faceTilt: 3, re: 0, le: 0,
      lfx: l.x, lfy: 1.8, lfz: l.z, lfp: l.p, lft: 4, lk: 5, rfx: r.x, rfy: -1.8, rfz: r.z, rfp: r.p, rft: -4, rk: -5,
      // (both arms out ahead of him, easy at the elbow: each gives as its own foot lands and goes out again, and the wands nod a little after)
      rAz: -10, rEl: -17 + 2.4 * Math.cos(2 * W + 1), rR: EASY - 0.022 - 0.024 * Math.cos(W + 0.5), rK: 4 * Math.cos(2 * W - 0.3), lAz: 10, lEl: -18 + 2.4 * Math.cos(2 * W + 2.4), lR: EASY - 0.022 + 0.024 * Math.cos(W + 0.5), lK: 4 * Math.cos(2 * W + 0.9) });
  },
  wind: (t) => { const W = (t / RUN_LONG) * TAU; return [-128, 9 * Math.sin(W), 4 + 10 * Math.sin(2 * W)]; },
};

// --- IN TOWN --------------------------------------------------------------------------------------------------------------------------------------
const S0 = standing(B);
export const TOWN: GfWay = {
  name: 'town', n: 90, fps: 30, loop: true, waves: 1,
  pose: (t) => {
    const p = (t / 3) * TAU, br = Math.sin(2 * p), sw = Math.sin(p);
    return { ...S0, stow: 1, px: -1.5 + 0.8 * Math.cos(p), py: -2.2 + 1.3 * sw, pz: -1.4 - 0.5 * br, yaw: 14 + 3 * Math.cos(p), pitch: -4 + 1.5 * sw, roll: 4 + 1.5 * sw, twist: -4 + 4 * sw, bend: 1 - 1.8 * br, side: -6 - 2 * sw, hunch: 3, shrug: 0.1 + 0.09 * br, faceTurn: 11 * Math.sin(p + 0.5), faceUp: 2 - br, faceTilt: 3,
      rhIn: 2, rhx: 6.6, rhy: -8.4, rhz: 40.5 - 0.3 * br, re: -34, lhIn: 2, lhx: -7.5, lhy: 8.4, lhz: 43.6, le: -34,
      rfx: -3, rfy: -1, rft: -14, rk: -8, lfx: 8, lfy: 4.5, lft: 26, lk: 22 };
  },
  wind: (t) => { const p = (t / 3) * TAU; return [-13 - 9 * Math.sin(p), 5 + 7 * Math.sin(p + 1), 0]; },
};
export const GF_WAYS = { stand: STAND, run: RUN, town: TOWN } as const;
