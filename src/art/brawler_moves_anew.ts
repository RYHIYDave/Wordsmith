// THE BRAWLER'S NEW MOVES (24 Dec 2026). His stance, run and town ways are untouched (dev/veteran_moves.ts); so is WHEN each blow lands, how long the move is
// and how far it carries him: `jab`, `cross`, `hook`, `uppercut`, `roundkick`, `push`, `spinkick` keep their length, their picture of the blow and their carry,
// and only what the body does is new. Painted by art/brawler_moves_anew_look.ts. Checked by tools/brawler_moves_check.ts and tools/brawler_moves_force.ts.
//   PUNCH (tap)   1 the long one (left, low, one line from heel to fist)   2 the ram (the great right arm)   3 the hook that spins him right round
//   KICK (hold)   1 low, down on his great fist   2 round, at the head   3 over the top: head over heels and the heel comes down (his one blow into the floor)
//   and the flying uppercut, the roll off his palms, a hundred fists (a hundred kicks), struck from in front and behind, his fall.
import { solve, standing, elbowFor, add, sub, norm, dot, mul } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import { GUARD_ELBOW, VET_BUILD, VET_STANCE } from '../dev/sculpt_veteran';
import { VET_RUN, VET_STAND, VET_TILE, motionById, poseAt, skel, track } from '../dev/veteran_moves';
import type { Key, Q, VetMotion } from '../dev/veteran_moves';
import { tipped, untipped } from './brawler_moves_anew_tip';
import type { Tip } from './brawler_moves_anew_tip';

const B = VET_BUILD, S0 = VET_STANCE.bones;
export type NewMotion = VetMotion & { tip?: (f: number) => Tip | undefined;
  /** Pictures a loop is walked by: tiles to one round. */ stride?: number;
  /** His arms (or his leg) gone so fast that they are seen in several places at once: at which other frames of the move they are painted too, the freshest first. */
  blur?: (f: number) => { at: number; limb: 'armL' | 'armR' | 'legR'; age: number }[];
  /** The light gone out of him, 0 to 1. */ dim?: (f: number) => number };
type W = { L?: V3; R?: V3; eL?: V3; eR?: V3; chest?: boolean | 'L' | 'R' };

/** An elbow swung to point along `want` (his chest's axes), the nearest way round. */
function elbow(q: Q, left: boolean, want: V3): number {
  const base = { ...standing(B), ...S0, ...q, lhIn: 0, rhIn: 0 } as Posed, s0 = solve(B, base), [cf, cl, cu] = s0.chest;
  const fig = add(add(mul(cf, want[0]), mul(cl, want[1])), mul(cu, want[2])), near = (left ? q.le : q.re) ?? 0;
  const fit = (e: number): number => {
    const s = solve(B, { ...base, [left ? 'le' : 're']: e } as Posed), sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR;
    const d = norm(sub(ha, sh)), flat = (v: V3): V3 => norm(sub(v, mul(d, dot(v, d))));
    return dot(flat(sub(el, sh)), flat(fig));
  };
  let best = elbowFor(B, base, left, fig, near), k = fit(best);
  if (k < 0.97) for (const [span, step] of [[180, 12], [12, 3], [3, 0.75]]) for (let a = -span, c = best; a <= span; a += step) { const v = fit(c + a); if (v > k) { k = v; best = c + a; } }
  return best - 360 * Math.round((best - near) / 360);
}
/** A pose: his stance and what changes; each fist where it is wanted (`w`: his own forward, left and up from the floor point; `chest`: from its own shoulder along his chest), each elbow the way it points. */
export function pose(q: Q, w: W = {}): Q {
  const out: Q = { ...S0, ...q };
  for (const side of ['L', 'R'] as const) {
    const at = w[side];
    if (at) {
      const s = skel(out), sh = side === 'L' ? s.shoulderL : s.shoulderR, v = w.chest === true || w.chest === side ? null : sub(at, sh), [cf, cl, cu] = s.chest;
      const p: V3 = v ? [dot(v, cf), dot(v, cl), dot(v, cu)] : at;
      Object.assign(out, side === 'L' ? { lhx: p[0], lhy: p[1], lhz: p[2] } : { rhx: p[0], rhy: p[1], rhz: p[2] });
    }
    const e = w[side === 'L' ? 'eL' : 'eR'] ?? (at ? undefined : GUARD_ELBOW);
    if (e) Object.assign(out, side === 'L' ? { le: elbow(out, true, e) } : { re: elbow(out, false, e) });
  }
  return out;
}
const DOWN: V3 = [0, 0, -1], STILL = pose({});
/** What a new move keeps of the old one: its length, its carry, its blow's frames. */
const as = (id: string): Pick<VetMotion, 'long' | 'carry' | 'strikes' | 'foes' | 'dust' | 'shake'> => { const m = motionById(id); return { long: m.long, carry: m.carry, strikes: m.strikes, foes: m.foes, dust: m.dust, shake: m.shake }; };

// ---------------------------------------------------------------- PUNCH, one: THE LONG ONE
const JAB_END: Q = { px: 1.0, pz: -8.5, yaw: -30, twist: -14, bend: 12, pitch: 2, side: 2, faceTurn: -14, lfx: 8.5, lfz: 0.6, lfp: 14, lk: 22, rfx: -6, rfp: 30, rfz: 2.6, rk: -26 };
const jab: NewMotion = {
  id: 'n_jab', name: 'The long one', input: 'tap', line: '', ...as('jab'),
  keys: [
    { f: 0, q: STILL },
    // (down on his back leg, coiled behind his own shoulder, the front foot off the floor)
    { f: 3, q: pose({ px: -3, pz: -9, yaw: -10, twist: 14, bend: 7, pitch: -4, hunch: 7, faceTurn: -20, lfx: 6, lfz: 3, lfp: 16, lk: 20, rk: -30 }, { L: [6, 5, -1], eL: [-0.6, 0.8, -0.7], R: [6, 0, 1], eR: GUARD_ELBOW, chest: true }), e: 'io' },
    { f: 7, q: pose({ px: -7, pz: -12, yaw: 8, twist: 30, bend: 6, pitch: -10, side: -4, hunch: 9, faceTurn: -12, lfx: 5, lfz: 7, lfp: 8, lk: 14, rfx: -8, rfp: 6, rfz: 0.4, rk: -34 }, { L: [-3, 1, 5], R: [5, 5, 3], eL: [-1, 0.4, -0.3], eR: GUARD_ELBOW, chest: true }), e: 'io' },
    { f: 11, q: pose({ px: -9.5, pz: -13, yaw: 12, twist: 34, bend: 6, pitch: -12, side: -5, hunch: 10, faceTurn: -12, lfx: 5, lfz: 8, lfp: 4, lk: 14, rfx: -8, rfp: 6, rfz: 0.4, rk: -34 }, { L: [-7, 3, 6], R: [5, 5, 3], eL: [-1, 0.4, -0.3], eR: GUARD_ELBOW, chest: true }), e: 'out' },
    // (one line: back heel, hip, back, shoulder, fist; the great arm thrown out behind him to balance it)
    { f: 12, q: pose({ px: 12, pz: -14, yaw: -52, twist: -34, bend: 18, pitch: 22, side: -4, hunch: 4, faceTurn: -2, faceUp: 6, lfx: 19, lfz: 0, lfp: 2, lk: 8, rfx: -21, rfy: -2, rfz: 4.6, rfp: 58, rft: -20, rk: -20, palmL: DOWN }, { L: [60, 3, 46], eL: [0, 0.6, -1], R: [-13, -12, 34], eR: [-0.4, -1, 0.2] }), e: 'lin' },
    { f: 15, q: pose({ px: 13.4, pz: -14.6, yaw: -55, twist: -36, bend: 19, pitch: 24, side: -4, hunch: 4, faceTurn: -2, faceUp: 6, lfx: 19, lfz: 0, lfp: 2, lk: 8, rfx: -20, rfy: -2, rfz: 4.8, rfp: 60, rft: -20, rk: -20, palmL: DOWN }, { L: [62, 3, 45], eL: [0, 0.6, -1], R: [-13, -12, 36], eR: [-0.4, -1, 0.2] }), e: 'out' },
    { f: 20, q: pose({ px: 7, pz: -11, yaw: -44, twist: -26, bend: 14, pitch: 10, faceTurn: -8, lfx: 14, lfz: 0, lfp: 6, lk: 14, rfx: -10, rfp: 44, rfz: 4, rk: -26 }, { L: [12, 0, 1], eL: [-0.2, 0.7, -1], R: [2, -9, -8], eR: [-0.8, -0.8, -0.6], chest: true }), e: 'io' },
    // (and he is already sitting back into the next: his right side drawn behind him)
    { f: 28, q: pose(JAB_END, { L: [10, -3.5, 5.5], eL: GUARD_ELBOW, R: [6, -5, -1], eR: [-0.4, -0.5, -1], chest: true }), e: 'io' },
  ],
  feet: { L: [{ f: 0, k: 'down' }, { f: 2, k: 'air' }, { f: 12, k: 'down' }], R: [{ f: 0, k: 'down' }, { f: 11, k: 'slide' }, { f: 28, k: 'down' }] },
};
// ---------------------------------------------------------------- PUNCH, two: THE RAM
const ramW: Q = { px: -8, pz: -13, yaw: -58, twist: -52, bend: 8, pitch: -9, side: 8, hunch: 8, faceTurn: 2, lfx: 6, lfz: 6, lfp: 10, lk: 16, rfx: -9, rfz: 0.4, rfp: 6, rft: -46, rk: -44 };
const ramS: Q = { px: 13, pz: -12, yaw: 34, twist: 44, bend: 26, pitch: 24, side: -10, hunch: 10, faceTurn: -4, faceUp: 8, lfx: 15, lfz: 0, lfp: 0, lft: 20, lk: 16, rfx: -17, rfy: 0, rfz: 6, rfp: 68, rft: 16, rk: 4, palmR: DOWN };
const CROSS_END: Q = { px: 3, pz: -8.5, yaw: 4, twist: 22, bend: 14, pitch: 4, side: -6, faceTurn: -16, lfx: 8, lfz: 1.4, lfp: 18, lk: 24, rfx: -4, rfz: 3, rfp: 34, rk: -14 };
const cross: NewMotion = {
  id: 'n_cross', name: 'The ram', input: 'tap', line: '', ...as('cross'),
  keys: [
    { f: 0, q: (jab.keys as Key[])[7].q },
    // (it drops off his guard and goes round behind him from below)
    { f: 4, q: pose({ px: -3, pz: -11, yaw: -40, twist: -26, bend: 14, pitch: -2, side: 6, hunch: 9, faceTurn: -4, lfx: 7, lfz: 2, lfp: 12, lk: 18, rfx: -8, rfz: 1.4, rfp: 14, rft: -40, rk: -36 }, { L: [13, -3, 3], eL: [0, 0.5, -1], R: [-9, -20, 22], eR: [-0.8, -0.8, -0.4], chest: 'L' }), e: 'io' },
    // (wound round till one sees his back; the great fist far behind his shoulder)
    { f: 9, q: pose(ramW, { L: [15, -2, 1], eL: [0, 0.5, -1], R: [-11, -5, 5], eR: [-0.7, -0.6, 0.3], chest: true }), e: 'io' },
    { f: 12, q: pose({ ...ramW, px: -9.5, pz: -14, twist: -58, yaw: -62, lfz: 8 }, { L: [16, -2, 0.5], eL: [0, 0.5, -1], R: [-12, -5, 6], eR: [-0.7, -0.6, 0.4], chest: true }), e: 'io' },
    { f: 13, q: pose({ ...ramS, px: 4, pz: -13, yaw: -10, twist: 0, bend: 16, pitch: 12, lfx: 13, lfz: 3, rfp: 44, rfx: -12 }, { L: [6, 5, 0], eL: [-0.6, 0.8, -0.6], R: [20, -20, 42], eR: [-0.5, -1, 0.1], chest: 'L' }), e: 'lin' },
    // (everything behind it: he goes over his front knee, the back leg off its heel; the left arm torn back past his ribs)
    { f: 14, q: pose(ramS, { L: [-8, 6, -4], eL: [-1, 0.4, -0.1], chest: 'L', R: [62, -1, 38], eR: [0, -0.6, -1] }), e: 'lin' },
    { f: 17, q: pose({ ...ramS, px: 15, pz: -12.6, yaw: 38, twist: 48, pitch: 27 }, { L: [-9, 6, -4], eL: [-1, 0.4, -0.1], chest: 'L', R: [64, 1, 35], eR: [0, -0.6, -1] }), e: 'out' },
    { f: 23, q: pose({ ...ramS, px: 9, pz: -10, yaw: 26, twist: 36, bend: 20, pitch: 12, rfx: -9, rfp: 46, rfz: 4, faceTurn: -10 }, { L: [3, 7, -5], eL: [-0.6, 0.8, -0.8], chest: 'L', R: [44, 4, 31], eR: [0, -0.8, -0.8] }), e: 'io' },
    { f: 28, q: pose(CROSS_END, { L: [6, 5, 0], eL: [-0.5, 0.9, -0.7], chest: true, R: [7.5, 5, 1], eR: GUARD_ELBOW }), e: 'io' },
  ],
  feet: { L: [{ f: 0, k: 'down' }, { f: 3, k: 'air' }, { f: 14, k: 'down' }], R: [{ f: 0, k: 'down' }, { f: 12, k: 'slide' }, { f: 28, k: 'down' }] },
};
// ---------------------------------------------------------------- PUNCH, three: THE HOOK THAT SPINS HIM ROUND
const hookW: Q = { px: -2, pz: -14, yaw: 30, twist: 46, bend: 22, side: -16, pitch: 6, hunch: 10, faceTurn: -20, faceUp: 6, lfx: 5, lfz: 1, lfp: 16, lft: 40, lk: 44, rfx: -6, rfz: 3, rfp: 40, rk: 4 };
const hookS: Q = { px: 7, pz: -5, yaw: -62, twist: -40, bend: 2, side: 16, pitch: 4, hunch: 4, faceTurn: -24, faceUp: 2, lfx: 11, lfz: 3.6, lfp: 46, lft: -50, lk: -34, rfx: -13, rfy: -2, rfz: 3, rfp: 40, rft: -60, rk: -58, palmL: DOWN };
const hook: NewMotion = {
  id: 'n_hook', name: 'The hook that turns him', input: 'tap', line: '', ...as('hook'),
  keys: [
    { f: 0, q: (cross.keys as Key[])[8].q },
    // (down over his left knee, the left fist by the floor behind him)
    { f: 9, q: pose(hookW, { L: [-7, 9, -8], eL: [-0.7, 1, -0.5], R: [8, 5, 3], eR: GUARD_ELBOW, chest: true }), e: 'out' },
    { f: 13, q: pose({ ...hookW, pz: -15.5, twist: 50, yaw: 34, side: -18 }, { L: [-8, 9.5, -8], eL: [-0.7, 1, -0.5], R: [8, 5, 3], eR: GUARD_ELBOW, chest: true }), e: 'io' },
    { f: 14, q: pose({ ...hookS, px: 4, pz: -9, yaw: -12, twist: 8, side: 0 }, { L: [-2, 32, 34], eL: [-0.4, 1, 0.3], R: [2, -22, 32], eR: [-0.5, -1, -0.4] }), e: 'lin' },
    // (up onto his toes behind it, level across at a man's jaw; the great arm flung out the other way)
    { f: 15, q: pose(hookS, { L: [33, 3, 47], eL: [-0.2, 1, 0.5], R: [-14, -10, 34], eR: [-0.6, -1, 0.2] }), e: 'lin' },
    { f: 17, q: pose({ ...hookS, yaw: -74, twist: -44, pz: -3, lfz: 5, rfz: 6 }, { L: [24, -20, 46], eL: [0.3, 1, 0.4], R: [-16, -2, 34], eR: [-0.6, -1, 0.2] }), e: 'out' },
    { f: 22, q: pose({ ...hookS, px: 4, pz: 3, yaw: -50, twist: -34, side: 6, bend: 12, lfx: 5, lfz: 11, lkUp: 10, lft: -6, lk: 0, rfx: 2, rfy: -4, rfz: 14, rft: -30, rk: -30 }, { L: [10, -13, 0], eL: [0.2, 1, 0], R: [-3, -12, -9], eR: [-0.5, -1, 0], chest: true }), e: 'io' },
    { f: 28, q: pose({ px: 0, pz: -11, yaw: -34, twist: -14, side: 2, bend: 16, pitch: 2, hunch: 9, lfx: 6, lfz: 0.6, lfp: 12, lk: 24, rfx: -7, rfz: 1.6, rfp: 24, rk: -30 }, { L: [9, -6, 1], eL: [0, 0.8, -1], R: [7, -5, -3], eR: [-0.3, -0.7, -1], chest: true }), e: 'in' },
    { f: 32, q: STILL },
  ],
  // (it does not stop at them: it takes him all the way round on the ball of that foot, and he comes up facing them again)
  spin: (f) => track(f, [[15, 0], [17, -40], [29, -360]], 'io'),
  feet: { L: [{ f: 0, k: 'down' }, { f: 13, k: 'step', lift: 4 }, { f: 15, k: 'down' }, { f: 16, k: 'air' }, { f: 29, k: 'down' }], R: [{ f: 0, k: 'down' }, { f: 13, k: 'air' }, { f: 29, k: 'down' }] },
};
// ---------------------------------------------------------------- the turn: THE FLYING UPPERCUT, off the floor behind the great arm
const upW: Q = { px: -5, pz: -18, yaw: -40, twist: -48, bend: 30, pitch: 14, side: 16, hunch: 14, faceTurn: 0, faceUp: 20, lfx: 7, lfz: 0.2, lfp: 4, lft: 10, lk: 30, rfx: -9, rfz: 4, rfp: 48, rft: -40, rk: -44 };
const upS: Q = { px: 4, pz: 27, yaw: 34, twist: 34, bend: -20, pitch: -12, side: -14, hunch: -2, faceTurn: 6, faceUp: 44, lfx: 9, lfy: 1, lfz: 44, lfp: 40, lk: 6, lkUp: 44, rfx: -10, rfy: -1, rfz: 20, rfp: 74, rft: 0, rk: -4, rkUp: -30, palmR: [-1, 0, 0] };
const uppercut: NewMotion = {
  id: 'n_uppercut', name: 'The flying uppercut', input: 'tap, the turn', line: '', ...as('uppercut'),
  keys: [
    { f: 0, q: (cross.keys as Key[])[8].q },
    { f: 9, q: pose({ ...upW, palmR: [0.2, 0.6, 0.4] }, { L: [13, 1, 7], eL: GUARD_ELBOW, R: [-25, -13, 17], eR: [-0.8, -0.9, 0.3], chest: 'L' }), e: 'out' },
    { f: 13, q: pose({ ...upW, pz: -19.5, twist: -52, side: 18, palmR: [0.2, 0.6, 0.4] }, { L: [12, -2, 4], eL: GUARD_ELBOW, R: [-27, -13, 15], eR: [-0.8, -0.9, 0.3], chest: 'L' }), e: 'io' },
    { f: 14, q: pose({ ...upS, px: 6, pz: -5, yaw: 0, twist: 2, bend: 12, pitch: 6, side: 2, faceUp: 20, lfx: 8, lfz: 4, lfp: 20, lkUp: 0, rfx: -10, rfz: 5, rkUp: 0 }, { L: [4, 6, -2], eL: [-0.6, 0.9, -0.6], R: [15, -2, 0], eR: [0.1, -0.6, -1], chest: true }), e: 'lin' },
    { f: 15, q: pose({ ...upS, px: 7, pz: 10.5, yaw: 18, twist: 20, bend: -6, pitch: -2, lfz: 20, rfz: 9 }, { L: [-5, 7, -8], eL: [-0.8, 0.8, 0], R: [30, 1, 60], eR: [0.4, -0.8, -0.8] }), e: 'lin' },
    { f: 18, q: pose({ ...upS, pz: 23 }, { L: [-8, 6, -12], eL: [-0.8, 0.8, 0], R: [5, 0, 24], eR: [0.6, -0.8, 0], chest: true }), e: 'lin' },
    { f: 23, q: pose(upS, { L: [-8, 6, -12], eL: [-0.8, 0.8, 0], R: [4, 0, 24], eR: [0.6, -0.8, 0], chest: true }), e: 'out' },
    { f: 31, q: pose({ px: 2, pz: -7, yaw: -10, twist: 0, bend: 16, pitch: 6, hunch: 8, faceTurn: -14, faceUp: 8, lfx: 7, lfz: 0.4, lfp: 16, lk: 24, rfx: -4, rfz: 0.6, rfp: 30, rk: -26 }, { L: [8, 5, -2], eL: [0, 0.8, -1], R: [9, -4, 8], eR: [0, -1, -0.6], chest: true }), e: 'io' },
    { f: 35, q: pose({ px: 1, pz: -16, yaw: -12, twist: -4, bend: 26, pitch: 12, hunch: 12, faceTurn: -14, faceUp: 14, lfx: 7, lfz: 0.2, lfp: 8, lk: 32, rfx: -5, rfz: 0.8, rfp: 34, rk: -34 }, { L: [9, 4, -4], eL: [0, 0.8, -1], R: [8, -5, -3], eR: [-0.2, -1, -0.8], chest: true }), e: 'out' },
    { f: 46, q: STILL },
  ],
  // (and it screws him once round as he goes up)
  spin: (f) => track(f, [[14, 0], [31, 360]], 'io'),
  plants: [['L', 0, 13], ['R', 0, 13], ['L', 31, 46, 'end'], ['R', 31, 46, 'end']],
};

// ---------------------------------------------------------------- KICK, one: LOW, down on his great fist
const lowW: Q = { px: -3, pz: -15, yaw: -50, twist: -38, bend: 30, pitch: 8, side: 6, hunch: 10, faceTurn: 4, faceUp: 8, lfx: -15, lfy: -2, lfz: 11, lfp: 68, lk: 30, lkUp: -20, rfx: -4, rfz: 2.4, rfp: 26, rft: -50, rk: -50 };
const lowS: Q = { px: -8, pz: -20, yaw: -96, twist: 4, bend: -6, pitch: -34, roll: 6, side: 8, hunch: 4, faceTurn: 0, faceUp: 6, lfx: 27, lfy: -4, lfz: 5, lfp: 6, lft: -90, lk: -60, lkUp: 60, rfx: -4, rfy: 1, rfz: 3, rfp: 34, rft: -100, rk: -74, rkUp: 30 };
const roundkick: NewMotion = {
  id: 'n_roundkick', name: 'The sweep', input: 'hold', line: '', ...as('roundkick'),
  keys: [
    { f: 0, q: STILL },
    { f: 4, q: pose({ px: -1, pz: -10, yaw: -34, twist: -12, bend: 18, pitch: 4, side: 3, hunch: 8, faceTurn: -14, lfx: -1, lfy: 0, lfz: 6, lfp: 40, lk: 26, rfx: -5, rfp: 22, rft: -42, rk: -38 }, { L: [10, -5, 4], eL: [0, 0.4, -1], R: [-2, -16, 30], eR: [-0.5, -1, -0.4], chest: 'L' }), e: 'lin' },
    { f: 11, q: pose(lowW, { L: [9, -6, 2], eL: [0, 0.6, -1], R: [-22, -14, 20], eR: [-0.7, -1, 0.3], chest: 'L' }), e: 'lin' },
    { f: 13, q: pose({ ...lowW, pz: -17, twist: -42, yaw: -54, lfx: -19, lfz: 17 }, { L: [9, -7, 2], eL: [0, 0.6, -1], R: [-26, -12, 13], eR: [-0.7, -1, 0.3], chest: 'L' }), e: 'lin' },
    // (he drops back onto the great fist, set on the floor behind him, and the leg goes through under them at the ankles)
    { f: 15, q: pose({ ...lowS, yaw: -66, pitch: -24, lfx: 6, lfy: 19, lfz: 8, lft: -10, lk: 20 }, { L: [8, 6, 2], eL: [0, 1, -0.6], R: [-27, -7, 3.6], eR: [-0.2, -1, 0.4] }), e: 'in' },
    { f: 16, q: pose(lowS, { L: [2, 8, 8], eL: [-0.3, 1, -0.2], R: [-28, -6, 3.6], eR: [-0.2, -1, 0.4], }), e: 'lin' },
    { f: 18, q: pose({ ...lowS, yaw: -112, lfx: 22, lfy: -17, lft: -120, lk: -84 }, { L: [0, 14, 48], eL: [-0.3, 1, 0.2], R: [-28, -6, 3.6], eR: [-0.2, -1, 0.4] }), e: 'out' },
    { f: 23, q: pose({ ...lowS, yaw: -120, pitch: -20, pz: -19, lfx: 8, lfy: -19, lfz: 4, lft: -120, lk: -80 }, { L: [-3, 14, 44], eL: [-0.3, 1, 0], R: [-24, -7, 3.6], eR: [-0.2, -1, 0.4] }), e: 'io' },
    { f: 29, q: pose({ px: 0, pz: -14, yaw: -60, twist: 8, bend: 20, pitch: 4, hunch: 10, faceTurn: -10, lfx: 5, lfy: 1, lfz: 3, lfp: 24, lft: -10, lk: 14, rfx: -6, rfz: 2.4, rfp: 28, rft: -60, rk: -50 }, { L: [11, 2, 6], eL: [0, 0.6, -1], R: [4, -6, -4], eR: [-0.4, -1, -0.4], chest: true }), e: 'io' },
    { f: 36, q: STILL },
  ],
  feet: { L: [{ f: 0, k: 'down' }, { f: 1, k: 'air' }, { f: 31, k: 'down' }], R: [{ f: 0, k: 'down' }, { f: 14, k: 'step', lift: 2 }, { f: 16, k: 'down' }] },
};
// ---------------------------------------------------------------- KICK, two: ROUND, at the head
const rkW: Q = { px: -3, pz: -8, yaw: -70, twist: -30, bend: 14, pitch: 2, side: 6, hunch: 8, faceTurn: 2, faceUp: 4, lfx: 5, lfz: 0.2, lfp: 4, lft: 10, lk: 24, rfx: -20, rfy: -4, rfz: 13, rfp: 74, rft: -50, rk: -34, rkUp: -30 };
const rkS: Q = { px: -3, pz: -1.4, yaw: 74, twist: 6, bend: -8, pitch: -34, roll: -14, side: -8, hunch: 0, faceTurn: -4, faceUp: 8, lfx: 1.4, lfy: 1.6, lfz: 2.6, lfp: 30, lft: 140, lk: 128, rfx: 27, rfy: 5, rfz: 50, rfp: 44, rft: 50, rk: 60, rkUp: 60 };
const push: NewMotion = {
  id: 'n_push', name: 'The round kick', input: 'hold', line: '', ...as('push'),
  keys: [
    { f: 0, q: STILL },
    { f: 10, q: pose(rkW, { L: [14, 0, 4], eL: [0, 0.6, -1], R: [-4, -8, 6], eR: [-0.6, -1, 0.2], chest: true }), e: 'out' },
    { f: 15, q: pose({ ...rkW, pz: -9.5, twist: -34, yaw: -74, rfx: -22, rfz: 16 }, { L: [15, 0, 4], eL: [0, 0.6, -1], R: [-5, -8, 7], eR: [-0.6, -1, 0.2], chest: true }), e: 'io' },
    { f: 16, q: pose({ ...rkS, yaw: 10, pitch: -16, roll: -6, lft: 70, lk: 66, rfx: 14, rfy: -20, rfz: 34, rk: -30, rkUp: 40, rft: -10 }, { L: [6, 6, 4], eL: [0, 1, -0.6], R: [-10, -20, 52], eR: [-0.4, -1, 0.2], chest: 'L' }), e: 'lin' },
    // (laid right out away from it, the great arm thrown down behind him as its counterweight, the shin across at a man's ear)
    { f: 17, q: pose(rkS, { L: [6, 3, 5], eL: [0, 0.7, -1], R: [-18, -10, 66], eR: [-0.2, -1, 0.6], chest: 'L' }), e: 'lin' },
    { f: 19, q: pose({ ...rkS, yaw: 86, rfx: 24, rfy: 15, rk: 76, rft: 66 }, { L: [6, 3, 5], eL: [0, 0.7, -1], R: [-20, -8, 64], eR: [-0.2, -1, 0.6], chest: 'L' }), e: 'out' },
    { f: 24, q: pose({ ...rkS, yaw: 104, pitch: -12, bend: 4, roll: -4, pz: -5, rfx: 4, rfy: 9, rfz: 18, rk: 96, rkUp: 20, rft: 90, faceTurn: 20 }, { L: [8, 2, 4], eL: [0, 0.7, -1], R: [-6, -12, 46], eR: [-0.4, -1, 0.3], chest: 'L' }), e: 'io' },
    { f: 27, q: pose({ ...rkS, yaw: 70, pitch: -4, bend: 8, roll: 0, pz: -7, rfx: 13, rfy: 0, rfz: 13, rk: 60, rkUp: 20, rft: 50, lft: 100, lk: 90, faceTurn: 4 }, { L: [9, 0, 4], eL: [0, 0.7, -1], R: [4, -9, -6], eR: [-0.4, -1, 0], chest: true }), e: 'io' },
    { f: 31, q: pose({ px: 0, pz: -9, yaw: 10, twist: -4, bend: 14, pitch: 3, hunch: 9, lfx: 5, lfz: 1.4, lfp: 16, lft: 50, lk: 50, rfx: -3, rfz: 7, rfp: 36, rk: 0 }, { L: [9, -2, 5], eL: GUARD_ELBOW, R: [6, 0, 0], eR: [0, -0.8, -1], chest: true }), e: 'io' },
    { f: motionById('push').long, q: STILL },
  ],
  feet: { L: [{ f: 0, k: 'down' }, { f: 15, k: 'step', lift: 3 }, { f: 17, k: 'down' }], R: [{ f: 0, k: 'down' }, { f: 2, k: 'air' }, { f: 36, k: 'down' }] },
};

// ---------------------------------------------------------------- HEAD OVER HEELS: a tucked ball, and where it is
const ball = (k: number, o: Q = {}): Q => ({ px: 0, pz: -4, yaw: 0, twist: 0, bend: 58 * k, pitch: 0, side: 0, hunch: 30 * k, shrug: 0.4, faceTurn: 0, faceUp: -96 * k, faceTilt: 0,
  lfx: 14 * k + 2, lfy: 1, lfz: 17 * k + 1, lfp: 20, lft: 6, lk: 8, lkUp: 50 * k, rfx: 12 * k, rfy: -1, rfz: 18 * k + 1, rfp: 24, rft: -6, rk: -8, rkUp: 50 * k, ...o });
/** His whole body `deg` over, his hips at `z` over the floor. */
const over = (deg: number, z: number, q: Q, side = 0): Tip => { const p = skel(pose(q)).pelvis; return { deg, side, at: p, up: z - p[2] }; };
/** The lowest dot of him, as he is tipped (his joints and how thick he is there). */
export const lowest = (s: Skeleton, t?: Tip): number => {
  let z = 99;
  for (const [j, r] of [['skull', 3], ['head', 4.6], ['neck', 3.4], ['shoulderL', 3.4], ['shoulderR', 4.4], ['elbowL', 2.6], ['elbowR', 3.9], ['handL', 3.2], ['handR', 5], ['back', 7], ['ribs', 6.4], ['waist', 5], ['pelvis', 5], ['hipL', 4.6], ['hipR', 4.6], ['kneeL', 4], ['kneeR', 4], ['heelL', 0.6], ['heelR', 0.6], ['toeL', 0.6], ['toeR', 0.6]] as const) z = Math.min(z, tipped(t, s[j])[2] - r);
  return z;
};

// ---------------------------------------------------------------- KICK, three: OVER THE TOP
const topKeys: Key[] = [
  { f: 0, q: STILL },
  { f: 2, q: pose({ px: 0, pz: -10, bend: 18, pitch: 6 }, { L: [5, 11, -9], eL: [-0.3, 1, 0], R: [4, -13, -9], eR: [-0.3, -1, 0], chest: true }), e: 'io' },
  { f: 5, q: pose({ px: 0, pz: -17, yaw: -14, twist: 0, bend: 34, pitch: 14, hunch: 12, faceUp: 10, faceTurn: -10, lfx: 5, lfz: 0.4, lfp: 10, lk: 26, rfx: -5, rfz: 2, rfp: 30, rk: -26 }, { L: [-6, 9, -14], eL: [-1, 0.6, 0], R: [-6, -11, -14], eR: [-1, -0.6, 0], chest: true }), e: 'out' },
  { f: 8, q: pose(ball(0.7), { L: [11, 7, -3], eL: [0, 1, -0.4], R: [11, -9, -3], eR: [0, -1, -0.4], chest: true }), e: 'io' },
  { f: 12, q: pose(ball(0.9, { rfx: 10, rfz: 20 }), { L: [10, 4, -10], eL: [0, 1, 0], R: [10, -4, -10], eR: [0, -1, 0], chest: true }), e: 'io' },
  // (the right heel pulled in against him till he is over, then it is let go: out straight, over the top and down, all in two pictures)
  { f: 14, q: pose(ball(0.8, { yaw: -10, rfx: 11, rfy: -1, rfz: 19, rfp: 0, rk: 0, rkUp: 50, lfx: 6, lfz: 17, lkUp: 40, bend: 34, faceUp: -40 }), { L: [4, 14, 0], eL: [-0.2, 1, 0], R: [2, -14, 0], eR: [-0.2, -1, 0], chest: true }), e: 'io' },
  { f: 15, q: pose({ px: 0, pz: 8, yaw: -24, twist: 0, bend: 10, pitch: 0, hunch: 4, faceUp: 0, faceTurn: -4, lfx: -4, lfy: 1, lfz: 18, lfp: 50, lk: 10, lkUp: -20, rfx: 27, rfy: 1, rfz: 28, rfp: -24, rft: 0, rk: 10, rkUp: 60 }, { L: [-4, 14, 6], eL: [-0.3, 1, 0], R: [-6, -13, 9], eR: [-0.4, -1, 0.2], chest: true }), e: 'lin' },
  { f: 16, q: pose({ px: -3, pz: -19, yaw: -34, twist: 0, bend: 26, pitch: 10, hunch: 8, faceUp: 6, faceTurn: -4, lfx: -9, lfy: 0, lfz: 3, lfp: 50, lft: 10, lk: 24, rfx: 19, rfy: 3, rfz: 0, rfp: -18, rft: 0, rk: 4, rkUp: 30 }, { L: [-6, 13, 4], eL: [-0.4, 1, 0], R: [-8, -12, 8], eR: [-0.5, -1, 0.3], chest: true }), e: 'lin' },
  { f: 24, q: pose({ px: -3, pz: -20.5, yaw: -34, twist: 0, bend: 30, pitch: 14, hunch: 10, faceUp: 10, faceTurn: -4, lfx: -9, lfy: 0, lfz: 3, lfp: 50, lft: 10, lk: 24, rfx: 19, rfy: 3, rfz: 0, rfp: -10, rft: 0, rk: 4, rkUp: 30 }, { L: [2, 12, -4], eL: [-0.2, 1, -0.2], R: [-2, -12, -4], eR: [-0.4, -1, 0], chest: true }), e: 'out' },
  { f: 34, q: pose({ px: 0, pz: -14, yaw: -40, twist: 6, bend: 20, pitch: 6, hunch: 10, faceUp: 4, faceTurn: -16, lfx: -2, lfy: 0, lfz: 7, lfp: 30, lft: 14, lk: 28, rfx: 6, rfy: -1, rfz: 3, rfp: 10, rft: -20, rk: -14, rkUp: 10 }, { L: [10, 1, 6], eL: [0, 0.6, -1], R: [6, -3, 0], eR: [0, -0.8, -1], chest: true }), e: 'io' },
  { f: 50, q: STILL },
];
const topTip = (f: number): Tip | undefined => {
  if (f <= 5 || f >= 15.9) return undefined;
  const deg = track(f, [[5, 0], [8, 95], [12, 214], [14, 246], [15, 318], [16, 360]], 'lin'), z = track(f, [[5, 14], [8, 46], [12, 62], [14, 60], [15, 44], [16, 12]], 'lin');
  return over(deg, z, poseAt(spinkick, f));
};
const spinkick: NewMotion = {
  id: 'n_spinkick', name: 'Over the top', input: 'hold', line: '', ...as('spinkick'), keys: topKeys, tip: topTip,
  plants: [['L', 0, 5], ['R', 0, 5], ['R', 16, 27], ['L', 16, 27], ['L', 38, 50, 'end'], ['R', 38, 50, 'end']],
};

// ---------------------------------------------------------------- THE ROLL: a tumbler's, off his palms. 9 pictures of way (3 tiles), 4 to come up
const ROLL = 13, ROLL_WAY = 9;
const rollDeg = (f: number): number => track(f, [[0, 0], [2, 62], [4, 158], [6, 250], [8, 326], [9.5, 360]], 'lin');
const rollZ = (f: number): number => track(f, [[0, 26], [2, 33], [3.2, 33], [4.6, 24], [6, 11.5], [7.4, 9.5], [9, 14], [ROLL, 27]], 'lin');
const rollBody = (f: number): Q => {
  const k = track(f, [[0, 0.15], [2, 0.35], [4, 0.8], [6, 1], [8, 0.85], [9.5, 0.5], [ROLL, 0]], 'io');
  return ball(k, f < 5 ? { lfx: track(f, [[0, 4], [2, -12], [4, 4], [5, 12]]), rfx: track(f, [[0, -7], [2, -9], [4, 8], [5, 10]]), lfz: track(f, [[0, 0], [2, 4], [4, 12], [5, 16]]), rfz: track(f, [[0, 3], [2, 1], [4, 13], [5, 17]]), lkUp: track(f, [[0, 0], [2, -30], [4, 20], [5, 45]]), rkUp: track(f, [[0, 0], [2, -30], [4, 20], [5, 45]]) } : {});
};
const roll: NewMotion = {
  id: 'n_roll', name: 'The tumbler\'s roll', input: 'swipe', line: '', long: ROLL, strikes: [], foes: [],
  carry: (f) => [(3 * VET_TILE * Math.min(f, ROLL_WAY)) / ROLL_WAY, 0],
  tip: (f) => (f <= 0 || f >= 9.5 ? undefined : over(rollDeg(f), rollZ(f), rollBody(f))),
  fn: (f) => {
    const q = rollBody(f), t = f <= 0 || f >= 9.5 ? undefined : over(rollDeg(f), rollZ(f), q);
    if (f >= 9.5) {
      const u = (f - 9.5) / (ROLL - 9.5), low = pose({ px: 0, pz: -17, yaw: -14, twist: -6, bend: 30, pitch: 12, hunch: 14, faceUp: 6, faceTurn: -14, lfx: 6, lfz: 0.2, lfp: 6, lk: 26, rfx: -8, rfz: 3, rfp: 44, rk: -20 }, { L: [9, -2, 1], eL: [0, 0.5, -1], R: [7, 1, -1], eR: [0, -0.6, -1], chest: true }), out: Record<string, unknown> = {};
      for (const c of Object.keys({ ...low, ...STILL })) { const a = (low as Record<string, number>)[c], b = (STILL as Record<string, number>)[c]; if (typeof a === 'number' && typeof b === 'number') out[c] = a + (b - a) * u * u * (3 - 2 * u); else out[c] = b ?? a; }
      return pose(out as Q, {});
    }
    // (the palms go to the floor ahead of him and stay there while he goes over them; then they push off and come to his shins)
    const way = (3 * VET_TILE) / ROLL_WAY, spot = 1.6 * way + 15 - f * way, down = f >= 1 && f <= 4.4;
    if (t && f < 5.4) {
      const at = (y: number, r: number): V3 => untipped(t, [down ? spot : track(f, [[0, 16], [1, 1.6 * way + 15 - way], [4.4, spot], [5.4, spot + 6]]), y, down ? r : r + 2 + track(f, [[0, 14], [1, 0], [4.4, 0], [5.4, 9]])]);
      return pose(q, { L: at(8, 3), R: at(-9, 4.4), eL: [0, 1, -0.4], eR: [0, -1, -0.4] });
    }
    return pose(q, { L: [13, 7, -8], eL: [0, 1, 0], R: [13, -7, -11], eR: [0, -1, 0], chest: true });
  },
};

// ---------------------------------------------------------------- SWIPE AND HOLD: A HUNDRED FISTS
/** Where the fists go, one after the other: height and side, no two alike. */
const FISTS: readonly (readonly [number, number])[] = [[66, 4], [26, -6], [44, 12], [64, -10], [24, 8], [46, -3]];
const FIST_LONG = 18, FIST_EACH = 3;
const channelLegs = (f: number): Q => { const s = Math.sin((f / FIST_LONG) * 4 * Math.PI); return { px: 4 + 1.2 * s, pz: -14 + 0.7 * Math.cos((f / FIST_LONG) * 4 * Math.PI), pitch: 14, lfx: 13, lfy: 2, lfz: 0, lfp: 2, lft: 10, lk: 22, rfx: -14, rfy: -2, rfz: 3.4, rfp: 48, rft: -30, rk: -24 }; };
/** His two arms, turn about: out in a picture, back in two and a half; his whole back goes with each. `legs`: what he stands on. */
function fists(f: number, legs: Q): Q {
  const g = ((f % FIST_LONG) + FIST_LONG) % FIST_LONG, n = Math.floor(g / FIST_EACH), u = (g - n * FIST_EACH) / FIST_EACH, left = n % 2 === 0;
  const mine = FISTS[n], next = FISTS[(n + 1) % FISTS.length], prev = FISTS[(n + 5) % FISTS.length];
  // (one goes out as the other comes home)
  const outK = u < 0.34 ? 0.72 + 0.28 * (u / 0.34) : 1 - 0.55 * ((u - 0.34) / 0.66), otherK = u < 0.67 ? Math.max(0, 0.45 - 0.6 * u) : (u - 0.67) * 2.1, tw = (left ? -1 : 1) * (30 - 20 * u);
  const sway = Math.sin((g / FIST_LONG) * 2 * Math.PI);
  const q: Q = { ...legs, yaw: -22 + tw * 0.35, twist: tw * 0.95, bend: 14 + 3 * sway, side: 9 * sway, hunch: 7, shrug: 0.3, faceTurn: -6, faceUp: 6 + (mine[0] - 44) * 0.12, faceTilt: 5 * sway, palmL: DOWN, palmR: DOWN };
  const put = (side: 'L' | 'R', k: number, at: readonly [number, number]): V3 => { const s = skel({ ...S0, ...q }), sh = side === 'L' ? s.shoulderL : s.shoulderR, home = add(sh, [6, side === 'L' ? -2 : 1, -6]), far: V3 = [(q.px ?? 0) + 40 - Math.abs(at[0] - 44) * 0.3, at[1] * 1.4, at[0]]; return add(home, mul(sub(far, home), k)); };
  const other = u < 0.67 ? prev : next;
  const L = left ? put('L', outK, mine) : put('L', otherK, other), R = left ? put('R', otherK, other) : put('R', outK, mine);
  return pose(q, { L, R, eL: [-0.4, 0.8, -0.8], eR: [-0.4, -0.8, -0.8] });
}
const bigOn: NewMotion = {
  id: 'n_big_on', name: 'A hundred fists', input: 'swipe and hold', line: '', long: FIST_LONG, loops: true, strikes: [], foes: [], fn: (f) => fists(f, channelLegs(f)),
  blur: (f) => { const n = Math.floor((((f % FIST_LONG) + FIST_LONG) % FIST_LONG) / FIST_EACH); return [1, 2, 3, 4, 5].map((k) => ({ at: (n - k + 6) * FIST_EACH + 1 + 0.35 * ((k * 2) % 3), limb: ((n - k + 6) % 2 === 0 ? 'armL' : 'armR') as 'armL' | 'armR', age: k })); },
};
/** He pushes them back a tile a second: a round of two low steps, 1.2 s, 1.2 tiles; the fists never stop. */
const WALK_LONG = 36;
const walkLegs = (f: number): Q => {
  const per = WALK_LONG, go = (1.2 * VET_TILE) / per, foot = (t0: number): [number, number] => { const t = (((f + t0) % per) + per) % per, st = per * 0.66; if (t < st) return [go * (st / 2 - t), 0]; const u = (t - st) / (per - st), e = u * u * (3 - 2 * u); return [go * (-st / 2) + go * st * e, 4.5 * Math.sin(Math.PI * u)]; };
  const [lx, lz] = foot(0), [rx, rz] = foot(per / 2), d = Math.cos((f / per) * 4 * Math.PI);
  return { px: 4, pz: -14.5 + 0.8 * d, pitch: 14, lfx: lx + 11, lfy: 2, lfz: lz, lfp: 4 + lz * 3, lft: 10, lk: 20, rfx: rx - 9, rfy: -2, rfz: rz + 2.6, rfp: 34 + rz * 3, rft: -28, rk: -24 };
};
const bigWalk: NewMotion = { ...bigOn, id: 'n_big_walk', long: WALK_LONG, stride: 1.2, fn: (f) => fists(f, walkLegs(f)), carry: (f) => [(1.2 * VET_TILE * f) / WALK_LONG, 0],
  blur: (f) => (bigOn.blur as NonNullable<NewMotion['blur']>)(f).map((b) => ({ ...b, at: b.at + (f >= FIST_LONG ? FIST_LONG : 0) })) };
const IN_LONG = 14;
const bigIn: NewMotion = {
  id: 'n_big_in', name: 'He sets himself', input: '', line: '', long: IN_LONG, strikes: [], foes: [],
  keys: [
    { f: 0, q: STILL },
    // (both arms drawn right back past his ribs, chest thrown open, the breath in; then he leans into it)
    { f: 7, q: pose({ px: -6, pz: -13, yaw: -18, twist: 0, bend: -14, pitch: -10, hunch: -4, shrug: 0, faceUp: 10, faceTurn: -8, lfx: 10, lfz: 5, lfp: 0, lk: 18, rfx: -9, rfz: 0.6, rfp: 10, rk: -34 }, { L: [-3, 7, -13], eL: [-1, 0.5, 0], R: [-3, -8, -13], eR: [-1, -0.5, 0], chest: true }), e: 'out' },
    { f: 10, q: pose({ px: -7, pz: -14.5, yaw: -18, twist: 0, bend: -16, pitch: -12, hunch: -4, shrug: 0, faceUp: 12, faceTurn: -8, lfx: 11, lfz: 6, lfp: 0, lk: 18, rfx: -9, rfz: 0.6, rfp: 10, rk: -34 }, { L: [-5, 8, -13], eL: [-1, 0.5, 0], R: [-3, -12, -12], eR: [-1, -0.5, 0], chest: true }), e: 'io' },
    { f: 12, q: pose({ px: -1, pz: -14, yaw: -22, twist: 0, bend: 4, pitch: 2, hunch: 3, faceUp: 8, faceTurn: -8, lfx: 13, lfz: 1, lfp: 0, lk: 20, rfx: -12, rfz: 2, rfp: 30, rk: -30 }, { L: [6, 9, -8], eL: [-0.8, 0.8, 0], R: [5, -11, -8], eR: [-0.8, -0.8, 0], chest: true }), e: 'lin' },
    { f: IN_LONG, q: fists(0, channelLegs(0)), e: 'lin' },
  ],
  plants: [['R', 0, IN_LONG]],
};
// THE END OF IT: the uppercut that lifts both of them off the floor
const lastW: Q = { ...upW, pz: -20, twist: -56, side: 20, bend: 34 };
const lastS: Q = { ...upS, pz: 34, yaw: 50, twist: 40, bend: -28, pitch: -16, side: -16, faceUp: 52, lfx: 8, lfz: 50, lkUp: 36, rfx: -13, rfz: 26, rfp: 80 };
const bigEnd: NewMotion = {
  id: 'n_big_end', name: 'The last one', input: 'let go', line: '', long: 48, strikes: [], foes: [],
  keys: [
    { f: 0, q: fists(0, channelLegs(0)) },
    { f: 6, q: pose({ ...lastW, palmR: [0.2, 0.6, 0.4] }, { L: [13, -2, 3], eL: GUARD_ELBOW, R: [-27, -13, 14], eR: [-0.8, -0.9, 0.3], chest: 'L' }), e: 'io' },
    { f: 9, q: pose({ ...lastW, pz: -21, twist: -60, palmR: [0.2, 0.6, 0.4] }, { L: [13, -2, 3], eL: GUARD_ELBOW, R: [-29, -13, 12], eR: [-0.8, -0.9, 0.3], chest: 'L' }), e: 'io' },
    { f: 10, q: pose({ ...upS, px: 7, pz: -5, yaw: 0, twist: 2, bend: 12, pitch: 6, side: 2, faceUp: 24, lfx: 9, lfz: 3, lfp: 20, lkUp: 0, rfx: -10, rfz: 5, rkUp: 0 }, { L: [4, 6, -2], eL: [-0.6, 0.9, -0.6], R: [16, -2, 0], eR: [0.1, -0.6, -1], chest: true }), e: 'lin' },
    { f: 11, q: pose({ ...lastS, px: 8, pz: 10, bend: -8, pitch: -4, lfz: 22, rfz: 10 }, { L: [-5, 7, -8], eL: [-0.8, 0.8, 0], R: [28, 1, 74], eR: [0.4, -0.8, -0.8] }), e: 'lin' },
    { f: 15, q: pose(lastS, { L: [-9, 7, -11], eL: [-0.8, 0.8, 0], R: [3, 0, 25], eR: [0.6, -0.8, 0], chest: true }), e: 'out' },
    { f: 22, q: pose({ ...lastS, pz: 37 }, { L: [-9, 7, -11], eL: [-0.8, 0.8, 0], R: [2, 0, 25], eR: [0.6, -0.8, 0], chest: true }), e: 'out' },
    ...(uppercut.keys as Key[]).slice(7).map((k) => ({ ...k, f: k.f + 1 + (k.f === 46 ? 1 : 0) })),
  ],
  spin: (f) => track(f, [[11, 0], [31, 360]], 'io'),
  carry: (f) => [0.8 * VET_TILE * track(f, [[9, 0], [11, 0.7], [32, 1]], 'io'), 0],
  plants: [['L', 0, 9], ['R', 0, 9], ['L', 32, 48, 'end'], ['R', 32, 48, 'end']],
};
// THE TURN OF IT: A HUNDRED KICKS, on one leg, the other everywhere at once
const KICKS: readonly (readonly [number, number])[] = [[44, 2], [26, -5], [56, 1], [35, 6], [16, 0], [50, -6]];
const kicksOn: NewMotion = {
  id: 'n_kicks_on', name: 'A hundred kicks', input: '', line: '', long: FIST_LONG, loops: true, strikes: [], foes: [], stride: 0.6,
  fn: (f) => {
    const g = ((f % FIST_LONG) + FIST_LONG) % FIST_LONG, n = Math.floor(g / FIST_EACH), u = (g - n * FIST_EACH) / FIST_EACH, at = KICKS[n], to = KICKS[(n + 1) % 6], sway = Math.sin((g / FIST_LONG) * 2 * Math.PI);
    const k = u < 0.34 ? 0.75 + 0.25 * (u / 0.34) : u < 0.7 ? 1 - 1.4 * (u - 0.34) : 0.5 + 0.7 * (u - 0.7), h = u < 0.7 ? at : to, hop = 1.4 * Math.abs(Math.sin((g / FIST_LONG) * 2 * Math.PI));
    return pose({ px: -4, pz: -3 + hop, yaw: 62, twist: -8, bend: -4, pitch: -26 - (h[0] - 34) * 0.25, roll: -8, side: 5 * sway, hunch: 4, faceTurn: -4, faceUp: 6, lfx: -1, lfy: 1, lfz: 2.4 + hop, lfp: 26, lft: 96, lk: 88, rfx: 4 + 25 * k, rfy: 4 + h[1] * k, rfz: 20 + (h[0] - 20) * k, rfp: 10, rft: 40, rk: 50, rkUp: 56 },
      { L: [7, 2, 5], eL: [0, 0.7, -1], R: [-18, -10, 62], eR: [-0.3, -1, 0.4], chest: 'L' });
  },
  blur: (f) => { const n = Math.floor((((f % FIST_LONG) + FIST_LONG) % FIST_LONG) / FIST_EACH); return [1, 2, 3, 4].map((k) => ({ at: ((n - k + 6) % 6) * FIST_EACH + 1, limb: 'legR' as const, age: k })); },
};

// ---------------------------------------------------------------- STRUCK
const struckF: NewMotion = {
  id: 'n_struck_f', name: 'Struck, from in front', input: '', line: '', long: 16, strikes: [], foes: [],
  keys: [
    { f: 0, q: STILL },
    // (his chest first, his head after it; one step back that has to catch him; then the shoulder comes forward again)
    { f: 2, q: pose({ px: -5, pz: -7, yaw: -12, twist: 10, bend: -22, pitch: -10, side: 6, hunch: -4, faceTurn: -20, faceUp: -8, faceTilt: 4, lfx: 7, lfz: 1, lfp: -8, lk: 18, rfx: -8, rfz: 4, rfp: 30, rk: -26 }, { L: [11, 7, -7], eL: [0, 1, -0.4], R: [10, -7, -5], eR: [0, -1, -0.4], chest: true }), e: 'lin' },
    { f: 5, q: pose({ px: -9, pz: -10, yaw: -4, twist: 18, bend: -20, pitch: -14, side: 10, hunch: 0, faceTurn: 22, faceUp: 34, faceTilt: -18, lfx: 8, lfz: 3.4, lfp: -14, lk: 14, rfx: -17, rfz: 0.4, rfp: 8, rk: -30 }, { L: [6, 11, -11], eL: [-0.3, 1, -0.2], R: [4, -12, -7], eR: [-0.3, -1, 0], chest: true }), e: 'out' },
    { f: 10, q: pose({ px: -4, pz: -12, yaw: -38, twist: -16, bend: 20, pitch: 8, side: 2, hunch: 14, faceTurn: -6, faceUp: -2, faceTilt: 6, lfx: 7, lfz: 0.4, lfp: 8, lk: 22, rfx: -13, rfz: 2.6, rfp: 34, rk: -28 }, { L: [9, 0, 3], eL: GUARD_ELBOW, R: [4, -5, -2], eR: [-0.4, -1, -0.5], chest: true }), e: 'io' },
    { f: 13, q: pose({ px: -2, pz: -8, rfx: -9, rfz: 6, rfp: 34 }, { L: [10, -3, 5], eL: GUARD_ELBOW, R: [6, 1, 2], eR: GUARD_ELBOW, chest: true }), e: 'io' },
    { f: 16, q: STILL },
  ],
  plants: [['L', 0, 16], ['R', 5, 9]],
};
const struckB: NewMotion = {
  id: 'n_struck_b', name: 'Struck, from behind', input: '', line: '', long: 16, strikes: [], foes: [],
  keys: [
    { f: 0, q: STILL },
    // (his back bent like a bow over the blow, arms thrown out behind; a long step forward catches him; he looks round)
    { f: 2, q: pose({ px: 6, pz: -5, yaw: -20, twist: 0, bend: -30, pitch: 14, hunch: -10, faceTurn: -20, faceUp: 40, lfx: 9, lfz: 4, lfp: 10, lk: 14, rfx: -8, rfz: 4, rfp: 52, rk: -18 }, { L: [-6, 12, 2], eL: [-0.6, 1, 0.2], R: [-6, -12, 2], eR: [-0.6, -1, 0.2], chest: true }), e: 'lin' },
    { f: 5, q: pose({ px: 12, pz: -13, yaw: -20, twist: 4, bend: 22, pitch: 20, hunch: 14, faceTurn: -14, faceUp: -22, lfx: 20, lfz: 0.2, lfp: 0, lk: 14, rfx: -10, rfz: 5, rfp: 62, rk: -18 }, { L: [2, 12, -8], eL: [-0.3, 1, 0], R: [0, -12, -8], eR: [-0.4, -1, 0], chest: true }), e: 'out' },
    { f: 10, q: pose({ px: 5, pz: -11, yaw: -52, twist: -26, bend: 14, pitch: 6, hunch: 12, faceTurn: -74, faceUp: 0, lfx: 12, lfz: 0.4, lfp: 6, lk: 14, rfx: -7, rfz: 3, rfp: 36, rk: -34 }, { L: [9, 1, 3], eL: GUARD_ELBOW, R: [2, -7, -2], eR: [-0.5, -1, -0.4], chest: true }), e: 'io' },
    { f: 13, q: pose({ px: 2, pz: -8, yaw: -34, faceTurn: -50, lfx: 9, lfz: 6, lfp: 24, rfz: 3 }, { L: [10, -3, 5], eL: GUARD_ELBOW, R: [6, 0, 2], eR: GUARD_ELBOW, chest: true }), e: 'io' },
    { f: 16, q: STILL },
  ],
  plants: [['R', 0, 2], ['L', 5, 9]],
};
// ---------------------------------------------------------------- HIS FALL: he stays on his feet too long, and goes over backwards like a tree
const FALL = 90;
const swayQ = (o: Q): Q => ({ px: 0, pz: -6, yaw: -16, twist: 0, bend: 10, pitch: 0, side: 0, hunch: 12, faceTurn: -10, faceUp: -6, lfx: 6, lfz: 0.1, lfp: 0, lk: 20, rfx: -7, rfy: -2, rfz: 0.1, rfp: 0, rk: -28, ...o });
const HANG: W = { L: [2, 6, -21], eL: [-0.8, 0.8, 0], R: [3, -7, -21], eR: [-0.6, -1, 0], chest: true };
const fall: NewMotion = {
  id: 'n_fall', name: 'His fall', input: '', line: '', long: FALL, strikes: [], foes: [],
  keys: [
    { f: 0, q: STILL },
    { f: 3, q: pose(swayQ({ px: -6, bend: -20, pitch: -10, twist: 18, side: 10, faceTurn: 26, faceUp: 34, faceTilt: -16, lfz: 2, lfp: -12 }), { L: [7, 11, -10], eL: [0, 1, -0.3], R: [5, -12, -6], eR: [-0.3, -1, 0], chest: true }), e: 'lin' },
    // (his guard goes, one arm after the other; the great one pulls him down to that side; he catches himself)
    { f: 14, q: pose(swayQ({ px: 2, pz: -9, bend: 24, pitch: 4, side: 16, faceUp: -20, faceTilt: 10 }), { ...HANG, L: [8, 0, 1], eL: GUARD_ELBOW }), e: 'io' },
    { f: 24, q: pose(swayQ({ px: -1, pz: -4, bend: -4, pitch: -4, side: -9, faceUp: 14, faceTilt: -10 }), HANG), e: 'io' },
    // (he lifts the great fist once more, slowly, at nobody, and it takes him round with it)
    { f: 36, q: pose(swayQ({ px: 1, pz: -8, twist: -34, bend: 8, side: 6, faceUp: 4 }), { L: [3, 6, -20], eL: [-0.8, 0.8, 0], R: [-2, -6, 8], eR: [-0.5, -1, 0], chest: true }), e: 'io' },
    { f: 44, q: pose(swayQ({ px: 5, pz: -8, yaw: 0, twist: 26, bend: 18, pitch: 6, side: -4, faceUp: 0, rfz: 3, rfp: 30 }), { L: [0, 7, -20], eL: [-0.8, 0.8, 0], R: [18, 4, -2], eR: [0, -0.6, -1], chest: true }), e: 'io' },
    // (he stands there, both arms hanging, his chin on his chest: he will not go down)
    { f: 56, q: pose(swayQ({ px: 0, pz: -3, yaw: -4, bend: 12, faceUp: -30, faceTurn: 0 }), HANG), e: 'io' },
    { f: 66, q: pose(swayQ({ px: -2, pz: -1.4, yaw: -4, bend: 2, pitch: -3, hunch: 8, faceUp: 4, faceTurn: 0, lfx: 3, rfx: -4 }), HANG), e: 'io' },
    { f: 76, q: pose({ px: 0, pz: -0.6, yaw: 0, twist: 0, bend: -4, pitch: 0, side: 0, hunch: 0, faceTurn: 0, faceUp: 10, lfx: 1, lfy: 2, lfz: 0, lfp: 20, lft: 14, lk: 10, rfx: -1, rfy: -2, rfz: 0, rfp: 16, rft: -16, rk: -10 }, { L: [2, 16, -10], eL: [0, 1, -0.4], R: [2, -17, -9], eR: [0, -1, -0.4], chest: true }), e: 'in' },
    { f: 79, q: pose({ px: 0, pz: -0.6, yaw: 0, twist: 0, bend: -2, pitch: 0, side: 0, hunch: 0, faceTurn: 0, faceUp: 20, lfx: 3, lfy: 3, lfz: 3, lfp: 26, lft: 24, lk: 16, rfx: 0, rfy: -2, rfz: 0, rfp: 24, rft: -26, rk: -16 }, { L: [5, 17, -4], eL: [0.2, 1, -0.3], R: [5, -18, -3], eR: [0.2, -1, -0.3], chest: true }), e: 'out' },
    { f: 84, q: pose({ px: 0, pz: -0.6, yaw: 0, twist: 0, bend: 0, pitch: 0, side: 0, hunch: 0, faceTurn: 24, faceUp: 0, lfx: 2, lfy: 4, lfz: 1, lfp: 30, lft: 34, lk: 24, rfx: 0, rfy: -2, rfz: 0, rfp: 30, rft: -34, rk: -20 }, { L: [-3, 21, -11], eL: [-0.6, 0.4, 1], R: [-2, -22, -9], eR: [-0.6, -0.4, 1], chest: true }), e: 'io' },
    { f: FALL, q: pose({ px: 0, pz: -0.6, yaw: 0, twist: 0, bend: 0, pitch: 0, side: 0, hunch: 0, faceTurn: 30, faceUp: 0, lfx: 2, lfy: 4, lfz: 1, lfp: 30, lft: 36, lk: 26, rfx: 0, rfy: -2, rfz: 0, rfp: 30, rft: -36, rk: -20 }, { L: [-3, 21, -12], eL: [-0.6, 0.4, 1], R: [-2, -22, -10], eR: [-0.6, -0.4, 1], chest: true }), e: 'io' },
  ],
  // (over his heels, all of a piece, quicker and quicker; he comes up off the floor a hand's breadth, and lies)
  tip: (f) => {
    if (f <= 66) return undefined;
    const u = Math.min(1, (f - 66) / 11), deg = -88 * u * u * (0.35 + 0.65 * u) + (f > 77 ? track(f, [[77, 0], [79, 6], [82, 0]], 'io') : 0), s = skel(poseAt(fall, f)), at: V3 = [-5, 0, 0], low = lowest(s, { deg, at, up: 0 });
    return { deg, at, up: Math.max(-low, u >= 1 ? -low : 0) + (f > 77 ? track(f, [[77, 0], [79, 2.4], [82, 0]], 'io') : 0) };
  },
  plants: [['L', 4, 66], ['R', 4, 40]],
  dim: (f) => track(f, [[78, 0], [FALL, 1]]),
};

/** ALL OF HIM, by the names the game asks for (docs/audit/2026-12-24/swipe-hold/HOW.md) and those of his own file. */
export const NEW_MOVES: Readonly<Record<string, NewMotion>> = {
  stand: VET_STAND, run: VET_RUN, jab, cross, hook, uppercut, roundkick, push, spinkick, roll,
  big_in: bigIn, big_on: bigOn, big_walk: bigWalk, big_end: bigEnd, kicks_on: kicksOn, struck_f: struckF, struck_b: struckB, fall,
  // (his other flying blows as they are, in the new look)
  elbow: motionById('elbow'), knee: motionById('knee'), spinkickClose: motionById('spinkickClose'), hammerfist: motionById('hammerfist'), flyknee: motionById('flyknee'), dodge: motionById('dodge'),
};
export type { Bones };
