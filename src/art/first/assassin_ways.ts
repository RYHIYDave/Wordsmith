// HOW THE ASSASSIN DRAWN LARGE STANDS, RUNS AND GOES ABOUT IN TOWN (art/first/assassin.ts paints him; his blows are art/first/assassin_moves.ts).
// Still, then sudden: standing, only his breath, the hem of the cloak and now and then a finger's breadth of the blade move; running, he lies along his own
// speed, the mask level, the cloak a long black flame behind him. At the game's own pace, 4.6 tiles a second, no foot slides.
import { AF_BODY, AF_REST, drawn, rested, tipped } from './assassin_bones';
import { heading, norm, solve, standing, sub } from '../skeleton';
import type { Bones, V3 } from '../skeleton';

/** A tile along the way he goes, in his own lengths. */
export const TILE = 32 / Math.sqrt(2 / 3);
export interface AfMove {
  name: string;
  frames: number;
  fps: number;
  loop?: boolean;
  /** His bones at a moment (seconds). */
  pose: (t: number) => Bones;
  /** How far he has gone by then, the way he faces. */
  gone?: (t: number) => number;
  /** What the air of the room does (lengths a second). */
  air?: (t: number) => V3;
  /** He is still: the jade is hushed (`AfAround.hush`). */
  hush?: boolean;
  /** His hands are empty and his cloak hangs shut (`loose`: it flies). */
  town?: boolean;
  loose?: boolean;
}
const TAU = Math.PI * 2, cos = (u: number, at = 0): number => Math.cos((u - at) * TAU), clamp = (v: number): number => Math.max(0, Math.min(1, v)), soft = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
/** A light breeze from before him; it comes and goes. */
export const BREEZE: V3 = [-54, 14, -12];

// --- HE STANDS: two seconds, over and over. The breath goes through his back and lets the blade under the mask sink by a dot; the head does not move.
const STAND_T = 2.4;
export const STAND: AfMove = {
  name: 'stand', frames: 24, fps: 10, loop: true, hush: true,
  pose: (t) => { const b = 0.5 - 0.5 * cos(t / STAND_T); return rested({ pz: AF_REST.pz - 1.3 * b, bend: AF_REST.bend + 1.6 * b, hunch: (AF_REST.hunch ?? 0) + 1.6 * b, rhz: AF_REST.rhz - 1.0 * b }); },
  air: (t) => { const g = 1 + 0.3 * Math.sin((t / STAND_T) * TAU); return [BREEZE[0] * g, BREEZE[1], BREEZE[2] * g]; },
};

// --- HE RUNS
export const RUN_V = 4.6 * TILE, RUN_T = 16 / 30;
/** One foot at a moment of the step (0: it comes down): how far before him, how high, how far on its toes. What of it is on the floor goes back exactly as fast as he runs. */
function foot(u: number, stand: number, v: number, T: number, lift: number, more: number): { x: number; z: number; p: number } {
  const far = (v * T * stand) / 2, k = ((u % 1) + 1) % 1;
  let x: number, up = 0, p: number;
  if (k < stand) { const s = k / stand; x = far - 2 * far * s; p = s < 0.16 ? -12 * (1 - s / 0.16) : s > 0.45 ? 46 * soft((s - 0.45) / 0.55) : 0; }
  else {
    const s = (k - stand) / (1 - stand), m = -v * T * (1 - stand) * more, s2 = s * s, s3 = s2 * s;
    x = (2 * s3 - 3 * s2 + 1) * -far + (s3 - 2 * s2 + s) * m + (3 * s2 - 2 * s3) * far + (s3 - s2) * m;
    up = lift * Math.sin(Math.PI * s) ** 1.15 * (1.25 - 0.75 * s);
    p = s < 0.34 ? 46 + 34 * soft(s / 0.34) : 80 - 92 * soft((s - 0.34) / 0.66);
  }
  const t = tipped(p);
  return { x: x + t.x, z: t.z + up, p };
}
export const RUN: AfMove = {
  name: 'run', frames: 16, fps: 30, loop: true, gone: (t) => t * RUN_V,
  // (half the air goes with him, and it presses the cloak down: from straight before, no point of it may stand up over the hood like a horn)
  air: () => [74, 0, -46],
  pose: (t) => {
    const u = t / RUN_T, S = 0.3, l = foot(u, S, RUN_V, RUN_T, 11, 1.5), r = foot(u + 0.5, S, RUN_V, RUN_T, 11, 1.5);
    // (the left foot is furthest before him about u = 0)
    const a = cos(u, 0.02), bob = cos(2 * u, 0.3);
    const q = drawn({
      ...standing(AF_BODY), px: 3, py: 0, pz: -8 + 2.2 * bob, yaw: -9 * a, pitch: 32, roll: 2 * a, twist: 26 * a, bend: 16, side: 0, hunch: 14, shrug: 0.4, faceTurn: 0, faceUp: 1,
      // (the arm goes against the leg: before him the fist comes up under the mask, behind him it brushes his hip; the elbow stays behind it, so that the blade trails)
      lhIn: 2, lhx: 17 - 13 * a, lhy: 13.5 + 3.5 * a, lhz: 32.5 - 4.5 * a, le: -10, rhIn: 2, rhx: 17 + 13 * a, rhy: -13.5 + 3.5 * a, rhz: 32.5 + 4.5 * a, re: -10,
      lfx: l.x, lfy: -1, lfz: l.z, lfp: l.p, lft: 4, lk: 6, rfx: r.x, rfy: 1, rfz: r.z, rfp: r.p, rft: -4, rk: -6,
    }, 22, 22, [0, -1, -0.7], [0, 1, -0.7]);
    // (behind him a blade trails along his speed; before him it lies out along the forearm, as when he stands, so that it is seen and not lost behind his breast)
    const back = (k: number): number => 0.06 + 0.74 * soft((0.75 - k) / 1.1);
    return { ...q, ...trailing(q, false, [-1, -0.12, -0.4], back(a)), ...trailing(q, true, [-1, 0.12, -0.4], back(-a)) };
  },
};
/** A blade turned from where it lies along the forearm toward `to`, `k` of the way: running, both lie back along his own speed and never stand up behind his head. */
export function trailing(q: Bones, left: boolean, to: V3, k: number): Partial<Bones> {
  const w = heading(left ? q.pAz : q.wAz, left ? q.pEl : q.wEl), t = norm(to), v = norm([w[0] * (1 - k) + t[0] * k, w[1] * (1 - k) + t[1] * k, w[2] * (1 - k) + t[2] * k]);
  const az = (Math.atan2(v[1], v[0]) * 180) / Math.PI, el = (Math.asin(v[2]) * 180) / Math.PI;
  return left ? { pAz: az, pEl: el } : { wAz: az, wEl: el };
}

// --- IN TOWN: tall for once and quite still, his weight on one leg, the cloak shut over his left side, the right hand on the grip of the dagger at his hip; the mask lowered, watching from under the hood.
const ON_HILT = { rhIn: 2, rhx: 6.5, rhy: -8.1, rhz: 44.8 } as const;
export const AF_TOWN: Bones = {
  ...standing(AF_BODY), px: 0, py: 1.4, pz: -1.6, yaw: 10, pitch: 1, roll: -3, twist: -6, bend: 5, side: 4, hunch: 9, shrug: 0.25, faceTurn: 0, faceUp: -10, faceTilt: 3,
  lhIn: 2, lhx: 9, lhy: 9, lhz: 40, le: -24, ...ON_HILT, re: -12,
  lfx: -4, lfy: 3, lft: 26, lk: 18, rfx: 7, rfy: -2.5, rft: -10, rk: -8,
};
export const TOWN_STAND: AfMove = {
  name: 'town_stand', frames: 24, fps: 10, loop: true, town: true, hush: true,
  pose: (t) => { const b = 0.5 - 0.5 * cos(t / STAND_T); return { ...AF_TOWN, pz: AF_TOWN.pz - 0.6 * b, bend: AF_TOWN.bend + 1.2 * b, hunch: (AF_TOWN.hunch ?? 0) + 1.2 * b }; },
  air: (t) => [-12 - 8 * Math.sin((t / STAND_T) * TAU), -6, 0],
};
// --- IN TOWN HE RUNS upright and light, both hands empty, his daggers at the small of his back, the cloak straight out behind him.
export const TOWN_RUN: AfMove = {
  name: 'town_run', frames: 18, fps: 30, loop: true, town: true, loose: true, gone: (t) => t * RUN_V, air: () => [54, 0, -40],
  pose: (t) => {
    const T = 0.6, u = t / T, S = 0.3, l = foot(u, S, RUN_V, T, 9, 1.4), r = foot(u + 0.5, S, RUN_V, T, 9, 1.4), a = cos(u, 0.02), bob = cos(2 * u, 0.3);
    return { ...standing(AF_BODY), px: 1, pz: -5.5 + 1.9 * bob, yaw: -8 * a, pitch: 17, roll: 2 * a, twist: 20 * a, bend: 9, hunch: 8, shrug: 0.25, faceUp: 0,
      lhIn: 1, lhx: 1 - 13 * a, lhy: 3 - 2 * a, lhz: -24 + 3.5 * Math.abs(a) - 2 * a, le: 4, rhIn: 1, rhx: 1 + 13 * a, rhy: -3 - 2 * a, rhz: -24 + 3.5 * Math.abs(a) + 2 * a, re: 4,
      lfx: l.x, lfy: -1, lfz: l.z, lfp: l.p, lft: 4, lk: 6, rfx: r.x, rfy: 1, rfz: r.z, rfp: r.p, rft: -4, rk: -6 };
  },
};
/** HE RUNS OFF OUT OF A BLOW: the first five pictures of his run, in which the right dagger turns back along his arm (the game goes on with the run itself from there). */
export const RUN_OUT: AfMove = {
  ...RUN, name: 'run_out', frames: 5,
  pose: (t) => {
    const q = RUN.pose(t), s = solve(AF_BODY, q), a = norm(sub(s.handR, s.elbowR)), w = heading(q.wAz, q.wEl), d = w[0] * a[0] + w[1] * a[1] + w[2] * a[2], o = norm([w[0] - a[0] * d, w[1] - a[1] * d, w[2] - a[2] * d], [0, 0, -1]), g = ((98 - 17 * t * 30) * Math.PI) / 180, c = -Math.cos(g), n = Math.sin(g);
    return { ...q, wAz: (Math.atan2(a[1] * c + o[1] * n, a[0] * c + o[0] * n) * 180) / Math.PI, wEl: (Math.asin(Math.max(-1, Math.min(1, a[2] * c + o[2] * n))) * 180) / Math.PI };
  },
};
/** THE CREEP of his feet while the cloak is shut round him (Dagger Storm held, as he walks): one round of it, `u` 0..1; `far` dots he goes in it. */
export const creep = (u: number, far: number): Partial<Bones> => { const l = foot(u, 0.6, far, 1, 4, 1), r = foot(u + 0.5, 0.6, far, 1, 4, 1); return { lfx: l.x - 2, lfy: 5, lfz: l.z, lfp: l.p, rfx: r.x - 2, rfy: -5, rfz: r.z, rfp: r.p }; };
export const WAYS: readonly AfMove[] = [STAND, RUN, RUN_OUT, TOWN_STAND, TOWN_RUN];
/** What the painter is told of him in a way, besides his cloak. */
export const wearing = (m: AfMove): { hush?: boolean; town?: boolean; empty?: readonly [boolean, boolean] } => ({ ...(m.hush ? { hush: true } : {}), ...(m.town ? { ...(m.loose ? {} : { town: true }), empty: [true, true] as const } : {}) });
