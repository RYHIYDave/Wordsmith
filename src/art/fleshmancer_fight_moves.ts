// HOW THE FLESHMANCER MOVES IN HIS NEW FIGHT (godot/scripts/flesh_fight.gd FLESH_FIGHT, off): his lists, a picture at a time, on his live painter
// (art/fleshmancer_anew.ts), with what art/fleshmancer_fight.ts adds. Three bodies:
//   ACT 1  the borrowed arm at his left shoulder, fat or spent (`T`), the ribs over his hood whole or half of them lost (`B`)
//   ACT 2  two arms of his dead that carry him, his hood low before them, the staff across his back; `1`: one of them gone
//   ACT 3  himself, nothing on him
// An arm is said by where its WRIST is and how its hand lies; its elbow is found (`reach`), so that no arm grows or shrinks as it swings.
import { FA_BODY, clamp, skullSolid } from './fleshmancer_anew';
import type { FaFrame, FaMore } from './fleshmancer_anew';
import { REST, beats, frameOf, held, shiver, FA_MOVES } from './fleshmancer_anew_moves';
import type { Beat, FaMove, Pose } from './fleshmancer_anew_moves';
import { boneOf, cuffOf, greatHand, greatRib, limb, waxStuff, wrap } from './fleshmancer_fight';
import type { Solid7 } from './anew_solid';
import { add, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const EASE = { io: smooth, lin: (u: number) => u, out: (u: number) => 1 - (1 - u) ** 2.4, in: (u: number) => u ** 2.2 };
type Ease = keyof typeof EASE;
/** An arm at a moment: the wrist; the hand's way, the way its back looks; shut; the flesh on it; which way the elbow goes. */
export interface Arm { w: V3; d: V3; n: V3; c: number; fat: number; p: V3; off?: number }
export type ArmKey = readonly [number, Partial<Arm>, Ease?];
export function armTrack(first: Arm, keys: readonly ArmKey[], more?: (t: number, a: Arm) => Arm): (t: number) => Arm {
  const K: [number, Arm, Ease][] = [[0, first, 'io']];
  for (const [t, a, e] of keys) K.push([t, { ...K[K.length - 1][1], ...a }, e ?? 'io']);
  return (t) => {
    let a = K[K.length - 1][1];
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
      const [t0, A] = K[i - 1], [t1, B, e] = K[i], k = EASE[e](clamp((t - t0) / Math.max(1e-6, t1 - t0)));
      a = { w: lerp3(A.w, B.w, k), d: norm(lerp3(A.d, B.d, k)), n: norm(lerp3(A.n, B.n, k)), c: A.c + (B.c - A.c) * k, fat: A.fat + (B.fat - A.fat) * k, p: norm(lerp3(A.p, B.p, k)), off: (A.off ?? 0) + ((B.off ?? 0) - (A.off ?? 0)) * k };
      break;
    }
    return more ? more(t, a) : a;
  };
}

type Mats = Record<string, number>;
const UP1 = 31, FORE1 = 38;
/** THE BORROWED ARM: `w` from his left shoulder, on his own ground. */
function arm1(b: Solid7, m: Mats, s: Skeleton, q: Arm): void {
  const wax = waxStuff(b), S = s.shoulderL, P = (v: V3): V3 => add(S, v), root = P([-3, 4, -3.5]), f = q.fat, R = 8.9 * f + 2.1, k = 0.82 + 0.18 * f;
  const r = reach(root, P(q.w), UP1 * k, FORE1 * k, q.p), e = r.mid, w = r.end;
  const L = limb(b, 'great', wax, [P([-5, -4, -6]), root, add(lerp3(root, e, 0.5), [0, 1, 1.5]), e, add(lerp3(e, w, 0.45), [0, 0, 0.5]), w], [R * 0.8, R * 1.1, R * 1.0, R * 0.84, R * 1.05, R * 0.66], [0, 0, 1], 2, 14);
  wrap(b, 'gw1', m.trim, L, 6, R * 1.12, [0, 0, 1], 1.5);
  if (f > 0.5) cuffOf(b, L, 13, R * 0.8, [0, 0, 1]); else wrap(b, 'gw2', m.wool, L, 12, R * 0.98, [0, 0, 1], 2.4);
  
  greatHand(b, 'ghand', { wax, bone: m.bone }, { w, d: q.d, n: q.n, curl: q.c, big: 24 * (0.52 + 0.48 * f), side: 1, spread: 1.15 });
}
const UP2 = 42, FORE2 = 77;
/** THE TWO THAT CARRY HIM: `w` on his own ground, from the point under him. `off`: 1, it is not there. */
function arms2(b: Solid7, m: Mats, s: Skeleton, l: Arm, r: Arm): void {
  const wax = waxStuff(b), [cf, cl, cu] = s.chest, N = s.neck;
  const at = (x: number, y: number, z: number): V3 => [0, 1, 2].map((i) => N[i] + cf[i] * x + cl[i] * y + cu[i] * z) as unknown as V3;
  // (a yoke of the dead behind him, high over his back, so that his hood stands clear before it)
  limb(b, 'yoke', wax, [at(-15, -23, 3), at(-20, -11, 9), at(-21, 0, 10), at(-20, 11, 9), at(-15, 23, 3)], [9, 11, 10, 11, 9], [0, 0, 1], 4, 12);
  for (const [S, q] of [[1, l], [-1, r]] as const) {
    const root = at(-15, S * 21, 4);
    if ((q.off ?? 0) > 0.5) {
      limb(b, `stump${S}`, wax, [root, at(-14, S * 30, 5), at(-12, S * 37, 1)], [10, 9, 4.5], [0, 0, 1], 9, 7);
      wrap(b, `stw${S}`, m.wool, [at(-14, S * 28, 5), at(-13, S * 33, 3), at(-12, S * 36, 1)], 1, 9.4, [0, 0, 1], 2);
      continue;
    }
    const k = reach(root, q.w, UP2, FORE2, q.p), e = k.mid, w = k.end, mid = (a: V3, c: V3, u: number, up: number): V3 => add(lerp3(a, c, u), [0, 0, up]);
    const L = limb(b, `two${S}`, wax, [root, mid(root, e, 0.5, 3), e, mid(e, w, 0.42, 1), w], [10, 15, 9.5, 14.5, 7.4], [0.2, 0, 1], 5 + S, 18, 0.24);
    if (S > 0) cuffOf(b, L, 16, 11.2, [0.2, 0, 1]); else wrap(b, `tw1${S}`, m.wool, L, 16, 10.6, [0.2, 0, 1], 3.6); wrap(b, `tw2${S}`, m.trim, L, 9, 11.6, [0.2, 0, 1], 1.6); wrap(b, `tw3${S}`, m.wool, L, 10, 12.4, [0.2, 0, 1], 2.6);
    for (const j of [4, 6]) for (const h of [1, -1]) greatRib(b, `hoop${S}${j}${h}`, m.old, [[L[j][0] - 4, L[j][1], L[j][2] + 14], [L[j][0] + 8, L[j][1] + h * 7, L[j][2] + 12], [L[j][0] + 14, L[j][1] + h * 6, L[j][2] + 2], [L[j][0] + 14, L[j][1] + h * 1.5, L[j][2] - 6]], 1.7, [0, 1, 0], 7, 0.5);
    boneOf(b, `ulna${S}`, m.bone, add(e, [-6, S * 7, 9]), add(L[13], [-3, S * 13, 0]), 2.6, 1.7);
    skullSolid(b, `sk${S}`, { bone: m.old, black: m.black, fire: m.fire }, at(-7, S * 25, 12), cf, cl, cu, 0.5, 0.02, 0.95);
    greatHand(b, `two${S}h`, { wax, bone: m.bone }, { w, d: q.d, n: q.n, big: 24, curl: q.c, thumb: 0.1, spread: 1.25, side: S });
  }
}

/** How large he is drawn: a sixth over what he was (1.12). */
export const BIG = 1.31;
/** A list of his fight. */
export interface FightMove extends FaMove { arm?: (t: number) => Arm | null; two?: (t: number) => readonly [Arm, Arm] | null; gone?: readonly number[]; back?: boolean | ((t: number) => boolean); only?: readonly string[] }
const NO_RIBS = [0, 1, 2, 3, 4, 5], BARE = [0, 2, 4];
/** Picture `i`, and what the painter is asked for. */
export function fightFrame(m: FightMove, i: number): { fr: FaFrame; o: FaMore } {
  const t = i / m.fps, fr = frameOf(m, i);
  if (typeof m.back === 'function' ? m.back(t) : m.back) {
    // (the staff across his back, its skull over his right shoulder: his hands are free, and nothing stands before his hood)
    const [cf, cl, cu] = fr.s.chest, N = fr.s.neck, way = norm([0, 1, 2].map((d) => cu[d] * 0.86 - cl[d] * 0.5 - cf[d] * 0.1) as unknown as V3);
    const mid: V3 = [0, 1, 2].map((d) => N[d] - cf[d] * 10 + cu[d] * -4 + cl[d] * 2) as unknown as V3;
    fr.x = { ...fr.x, onStaff: null, staff: { foot: add(mid, mul(way, -43)), way } };
  }
  const o: FaMore = { k: BIG, gone: m.gone, again: true };
  const a = m.arm?.(t), q = m.two?.(t);
  if (a) { o.noLeft = true; o.add = (b, x, s) => arm1(b, x, s, a); }
  if (q) o.add = (b, x, s) => arms2(b, x, s, q[0], q[1]);
  return { fr, o };
}

// --- ACT 1 ------------------------------------------------------------------------------------------------------------------------------------
/** The arm as he stands: it hangs before him, as long as he is tall, its knuckles near the floor. */
export const HELD: Arm = { w: [15, 25, -29], d: [0.35, -0.25, -1], n: [0.85, 0.45, 0.25], c: 0.3, fat: 1, p: [-0.35, 1, 0.02] };
const thin = (a: Arm): Arm => ({ ...a, fat: 0.36, w: [a.w[0] * 0.8, a.w[1] * 0.8, a.w[2] + 3], c: Math.min(1, a.c + 0.25) });
const LOOP = Math.PI * 2;
const idleArm = (h: Arm) => (t: number): Arm => { const a = (t / 2.4) * LOOP; return { ...h, w: [h.w[0] + 1.2 * Math.sin(a + 1), h.w[1], h.w[2] + 1.0 * Math.sin(a)], c: h.c + 0.1 * Math.sin(a + 0.6) }; };
/** (its weight pulls that shoulder down) */
const SAG = 8;
const idlePose = (t: number): Pose => { const a = (t / 2.4) * LOOP; return { ...REST, pz: REST.pz + 2.2 * Math.sin(a), roll: SAG + 1.2 * Math.sin(a + 1.2), side: 3, twist: REST.twist + 3 * Math.sin(a + 0.4), bend: REST.bend + Math.sin(a), faceTurn: REST.faceTurn + 9 * Math.sin(a - 0.5), rhz: REST.rhz + 0.7 * Math.sin(a + 0.8), phi: REST.phi + Math.sin(a + 0.5), heat: 0.9 + 0.1 * Math.sin(2 * a), palm: 0 }; };
const GLIDES = FA_MOVES.walk.pose;
const CAST: Partial<Pose> = { px: -8, pz: 9, pitch: -12, bend: -16, twist: 22, side: -4, faceTurn: -12, heat: 1.7, jaw: 0.8, eyes: 2, rhx: 6, rhy: -13, rhz: -4, phi: 66, lean: -0.5, palm: 0 };
const FLUNG: Partial<Pose> = { px: 13, pz: -5, pitch: 24, bend: 27, twist: -26, side: 3, faceUp: 10, faceTurn: 8, heat: 2, jaw: 1, eyes: 2, rhx: -4, rhy: -15, rhz: 2, phi: 58, lean: -0.55, palm: 0 };
/** The blow lands here, and the hand lies until there. */
export const ARM_HIT = 0.85, ARM_LIES = 1.55;
const blow1 = (h: Arm, gone?: readonly number[]): FightMove => {
  const f = h.fat, far = 0.62 + 0.38 * f;
  return {
    long: 2.0, fps: 20, n: 40, gone,
    pose: beats(2.0, [
      [0.18, { px: 3, pz: -3, pitch: 8, bend: 14, twist: -12, palm: 0, heat: 1.1 }], [0.52, CAST], [ARM_HIT - 0.1, { ...CAST, px: -10, bend: -21, twist: 27, pz: 11 }, 'lin'], [ARM_HIT, FLUNG, 'lin'],
      [1.0, { ...FLUNG, px: 14, bend: 32, pz: -7 }, 'out'], [ARM_LIES, { ...FLUNG, bend: 26, px: 9, heat: 1, jaw: 0.4 }], [1.8, { px: -2, bend: 4, pitch: 2, twist: 8, palm: 0 }],
    ], { rhz: (t) => shiver(t, 0.6, 2) * held(0.52, ARM_HIT - 0.1)(t) }, { start: { palm: 0 }, end: { palm: 0 } }),
    arm: armTrack(h, [
      [0.18, { w: [12, 24, -20], d: [0.5, 0.1, -0.8], n: [0.5, 0.7, 0.4], c: 0.6 }], [0.52, { w: [-17, 26, 40], d: [-0.45, 0.05, 1], n: [-0.9, 0.45, -0.2], c: 0.1, p: [-0.6, 1, 0.2] }],
      [ARM_HIT - 0.1, { w: [-24, 22, 42], d: [-0.8, 0, 0.9], n: [-0.9, 0.3, -0.7], c: 0.04 }, 'lin'], [ARM_HIT, { w: [50 * far, 2, -39], d: [0.95, -0.08, -0.12], n: [0.12, 0.05, 1], c: 0.02, p: [0.1, 0.6, 1] }, 'lin'],
      [1.0, { w: [49 * far, 2, -40], c: 0.0 }, 'out'], [ARM_LIES, { w: [45 * far, 4, -39], c: 0.26 }], [1.8, { w: [20, 22, -14], d: [0.5, 0.2, 0.5], n: [-0.4, 0.8, 0.5], c: 0.4, p: [-0.2, 0.7, -0.6] }], [2.0, h],
    ], (t, a) => ({ ...a, fat: f * (t < ARM_HIT ? 1 + 0.16 * smooth((t - 0.2) / 0.4) : 1 + 0.16 * (1 - smooth((t - 1.2) / 0.5))) })),
  };
};
const stand1 = (h: Arm, gone?: readonly number[]): FightMove => ({ long: 2.4, fps: 8, n: 19, loop: true, gone, pose: idlePose, arm: idleArm(h) });
const walk1 = (h: Arm, gone?: readonly number[]): FightMove => ({ long: 1, fps: 14, n: 14, loop: true, gone, go: FA_MOVES.walk.go, pose: (t) => { const g = GLIDES(t); return { ...g, roll: g.roll + SAG, side: 3, palm: 0 }; }, arm: (t) => { const a = t * LOOP; return { ...h, w: [h.w[0] + 2 + 5 * Math.sin(a), h.w[1] + 1, h.w[2] + 1.5 * Math.cos(a)] }; } });

/** THE RIB: the great hand closes on one of them over his hood, breaks it off, and flings it. It leaves his hand here: */
export const RIB_GOES = 1.0;
const rib: FightMove = {
  long: 1.7, fps: 20, n: 34, gone: BARE,
  pose: beats(1.7, [[0.35, { px: 0, pz: 3, bend: 12, twist: 4, faceUp: 6, faceTilt: -14, heat: 1.2, palm: 0 }], [0.5, { bend: 16, faceTilt: -20, px: 2 }], [0.62, { ...CAST, twist: 30, faceTilt: 0 }, 'lin'], [0.9, { ...CAST, twist: 38, bend: -22 }], [RIB_GOES, { ...FLUNG, bend: 14, twist: -30 }, 'lin'], [1.2, { ...FLUNG, bend: 18, twist: -34 }, 'out'], [1.5, { px: 0, bend: 4, twist: 8, palm: 0 }]], {}, { start: { palm: 0 }, end: { palm: 0 } }),
  arm: armTrack(HELD, [[0.35, { w: [-6, 8, 27], d: [0.1, -0.9, 0.4], n: [-0.3, 0.5, 1], c: 0.5, p: [0.1, 1, 0.4] }], [0.5, { c: 1, w: [-5, 7, 27] }], [0.62, { w: [-20, 25, 34], d: [-0.3, 0.2, 1], n: [-0.9, 0.5, 0], c: 1 }, 'lin'], [0.9, { w: [-31, 24, 26], d: [-0.9, 0, 0.5] }], [RIB_GOES, { w: [46, 6, 10], d: [1, -0.1, 0.05], n: [0, 0.6, 1], c: 0.05, p: [0, 0.7, -0.8] }, 'lin'], [1.2, { w: [48, -4, -4], d: [0.9, -0.4, -0.2] }, 'out'], [1.7, HELD]]),
};
/** HE CALLS IT HOME: the hand held out for it, and closed. */
const call1: FightMove = {
  long: 1.3, fps: 14, n: 18, gone: BARE,
  pose: beats(1.3, [[0.35, { px: 2, bend: 5, twist: -14, faceTurn: 6, heat: 1.5, eyes: 2, palm: 0 }], [0.85, { px: 1, bend: 3, twist: -10, palm: 0, eyes: 2, heat: 1.5 }], [0.95, { px: -7, bend: -8, twist: 16, palm: 0 }, 'lin']], {}, { start: { palm: 0 }, end: { palm: 0 } }),
  arm: armTrack(HELD, [[0.35, { w: [40, 14, 6], d: [1, 0, 0.3], n: [-0.3, 0.7, 0.8], c: 0.05, p: [0, 0.7, -0.8] }], [0.85, { w: [41, 14, 7], c: 0.12 }], [0.95, { w: [16, 24, 12], c: 1 }, 'lin'], [1.3, HELD]]),
};
/** HE TAKES THE FLESH: the hand out toward one of his dead, and drinking; from here to there: */
export const DRINKS = [0.45, 2.1] as const;
const takes: FightMove = {
  long: 2.6, fps: 12, n: 31,
  pose: beats(2.6, [[0.4, { px: 5, pitch: 8, bend: 9, twist: -20, heat: 1.6, jaw: 0.5, eyes: 2, palm: 0 }], [2.0, { px: -4, pitch: -4, bend: -8, twist: -4, heat: 2, jaw: 0.9, eyes: 2, palm: 0, pz: 10 }], [2.25, { px: -8, pitch: -12, bend: -18, twist: 14, heat: 2.2, palm: 0, pz: 13 }, 'out']], { rhz: (t) => shiver(t, 0.7, 2) * held(0.45, 2.1)(t) }, { start: { palm: 0 }, end: { palm: 0 } }),
  arm: armTrack(thin(HELD), [[0.4, { w: [38, 15, 0], d: [1, 0, 0.08], n: [0, 0.75, 0.8], c: 0.2, p: [0, 0.7, -0.7], fat: 0.4 }], [2.0, { w: [36, 17, 4], fat: 1.1, c: 0.3 }], [2.25, { w: [4, 34, 34], d: [0, 0.2, 1], n: [-0.8, 0.8, 0], c: 0.9, fat: 1.25, p: [-0.4, 1, -0.4] }, 'out'], [2.6, HELD]], (t, a) => ({ ...a, fat: a.fat + 0.05 * Math.sin(t * 16) * (t > 0.5 && t < 2.1 ? 1 : 0) })),
};
/** STRUCK OUT OF IT: doubled over what is left of his arm, open; and slowly up. */
const HURT: Partial<Pose> = { px: -9, pz: -7, pitch: 8, bend: 44, twist: 14, side: 4, faceUp: -28, faceTilt: 12, heat: 0.15, jaw: 0.7, eyes: 0.4, palm: 0, rhx: 9, rhy: -9, rhz: -13, phi: 74, lean: -0.4 };
const reel1: FightMove = {
  long: 1.8, fps: 12, n: 21,
  pose: beats(1.8, [[0.12, { ...HURT, bend: 30, px: -14, faceUp: -10 }, 'lin'], [0.35, HURT, 'out'], [1.25, { ...HURT, bend: 40, pz: -9 }]], { bend: (t) => 3 * Math.sin(t * 7) * held(0.4, 1.3)(t) }, { end: { palm: 0 } }),
  arm: armTrack(thin(HELD), [[0.12, { w: [18, 26, -8], d: [0.8, 0.3, -0.4], n: [0.2, 0.9, 0.5], c: 0.4 }, 'lin'], [0.35, { w: [14, 13, -28], d: [0.6, -0.3, -0.8], n: [0.4, 0.8, 0.2], c: 0.6 }], [1.25, { w: [13, 13, -29] }], [1.8, thin(HELD)]]),
};
const UNDER = [20, 26] as const;
/** DOWN INTO ONE OF HIS DEAD, and out of another (`burst`), or out of it on his back, the hero there first (`onback`). */
const sink: FightMove = {
  long: 0.9, fps: 16, n: 14, pit: (t) => ({ r: UNDER[0] * smooth(t / 0.25), seed: 7, lit: 1 }),
  pose: beats(0.9, [[0.2, { pz: 12, bend: -12, heat: 1.8, palm: 0, jaw: 0.9, eyes: 2 }], [0.45, { pz: -22, bend: 10, rhz: 6, palm: 0 }, 'in'], [0.75, { pz: -120, rhz: 20 }, 'in'], [0.9, { pz: -160 }]], {}, { end: { pz: -160, palm: 0 } }),
  arm: armTrack(HELD, [[0.2, { w: [6, 28, 34], c: 0.05, d: [0, 0.1, 1] }], [0.9, { w: [4, 14, 40], c: 0.4 }]]),
};
const burst: FightMove = {
  long: 1.1, fps: 16, n: 18, pit: (t) => ({ r: UNDER[1] * smooth(t / 0.08) * (1 - smooth((t - 0.7) / 0.35)), seed: 11, lit: 1 - smooth((t - 0.5) / 0.4) }),
  pose: beats(1.1, [[0.14, { pz: 30, bend: -24, pitch: -14, heat: 2.2, jaw: 1, eyes: 2, rhz: 14, palm: 0 }, 'lin'], [0.3, { pz: 26, bend: -28, palm: 0 }, 'out'], [0.6, { pz: -2, bend: 22, pitch: 12, heat: 1.4, palm: 0 }, 'in'], [0.85, { pz: 2, bend: 8, palm: 0 }]], {}, { start: { pz: -90, palm: 0 }, end: { palm: 0 } }),
  arm: armTrack({ ...HELD, w: [4, 14, 40] }, [[0.14, { w: [4, 34, 40], c: 0.0, d: [0.1, 0.3, 1] }, 'lin'], [0.3, { w: [-6, 40, 34], d: [-0.2, 0.7, 0.8] }, 'out'], [0.6, { w: [34, 20, -28], d: [0.8, 0, -0.5], n: [0.4, 0.4, 0.9], c: 0.1 }, 'in'], [1.1, HELD]]),
};
const BACK_: Partial<Pose> = { pz: -23, px: -8, pitch: -72, bend: -8, faceUp: 26, heat: 0.4, jaw: 0.9, eyes: 0.6, rhx: 0, rhy: -17, rhz: 4, phi: 128, lean: -0.6, palm: 0 };
const onback: FightMove = {
  long: 2.5, fps: 12, n: 30, pit: (t) => ({ r: 22 * smooth(t / 0.08) * (1 - smooth((t - 0.5) / 0.4)), seed: 11, lit: 1 - smooth((t - 0.3) / 0.4) }),
  pose: beats(2.5, [[0.14, { pz: 24, bend: -26, pitch: -30, palm: 0, jaw: 1 }, 'lin'], [0.42, BACK_, 'in'], [1.0, { ...BACK_, bend: -2, pitch: -66 }], [1.4, { ...BACK_, bend: -12 }], [2.0, { ...BACK_, bend: 10, pitch: -58 }], [2.3, { pz: -6, pitch: 10, bend: 26, palm: 0 }]], { side: (t) => 7 * Math.sin(t * 9) * held(0.5, 2.0)(t) }, { start: { pz: -90, palm: 0 }, end: { palm: 0 } }),
  arm: armTrack({ ...HELD, w: [4, 14, 40] }, [[0.14, { w: [4, 34, 38], c: 0 }, 'lin'], [0.42, { w: [-4, 34, 26], d: [-0.3, 0.6, 0.8], c: 0.3 }], [0.9, { w: [14, 26, 34], d: [0.5, -0.1, 1], c: 0.7 }], [1.3, { w: [-6, 36, 30], c: 0.1, d: [-0.3, 0.5, 1] }], [1.8, { w: [14, 26, 33], c: 0.7, d: [0.5, -0.1, 1] }], [2.5, HELD]]),
};

// --- ACT 2 ------------------------------------------------------------------------------------------------------------------------------------
/** A hand on the floor, carrying him: S his left (1) or his right. */
const CARRY = (S: 1 | -1, x = 8, y = 46): Arm => ({ w: [x, S * y, 15], d: norm([0.9, S * 0.3, -0.2]), n: norm([0.2, 0, 1]), c: 0.14, fat: 1, p: norm([-0.25, S * 0.7, 1]) });
const HIGH: Pose = { ...REST, px: 10, pz: 25, pitch: 13, bend: 12, twist: 0, yaw: 0, faceUp: -2, heat: 1.6, jaw: 0.6, eyes: 2, rhx: 12, rhy: -10, rhz: -10, re: 30, lhx: 14, lhy: 9, lhz: -8, curl: 0.12, palm: 0.8, wrist: -30 };
const two = (l: Arm, r: Arm) => (): readonly [Arm, Arm] => [l, r];
const OFF: Arm = { ...CARRY(1), off: 1 };
const idle2P = (t: number): Pose => { const a = (t / 2) * LOOP; return { ...HIGH, pz: HIGH.pz + 2 * Math.sin(a), roll: 1.4 * Math.sin(a + 1), faceTurn: 7 * Math.sin(a - 0.5) }; };
/** He walks: one hand carries him past it while the other swings forward; heavy, his body level. */
const STEP2 = 57, CYC2 = 1.28;
const stepOf = (S: 1 | -1, u: number): Arm => { const k = ((u % 1) + 1) % 1, C = CARRY(S), on = 0.62; if (k < on) return { ...C, w: [8 + STEP2 * (0.5 - k / on), S * 46, 15] }; const v = (k - on) / (1 - on), up = Math.sin(v * Math.PI); return { ...C, w: [8 + STEP2 * (-0.5 + smooth(v)), S * (46 + 5 * up), 15 + 20 * up], d: norm([0.8, S * 0.2, -0.2 - 0.6 * up]), c: 0.14 + 0.3 * up }; };
const walk2P = (one: boolean) => (t: number): Pose => { const a = (t / CYC2) * LOOP; return one ? { ...HIGH, pz: HIGH.pz + 5 * Math.sin(a), roll: 7, px: HIGH.px + 4 * Math.sin(a + 1) } : { ...HIGH, pz: HIGH.pz + 1.6 * Math.sin(2 * a), roll: 3.5 * Math.sin(a), twist: 5 * Math.sin(a + 0.6) }; };
/** THE TWO HANDS: `S` strikes, the other carries. */
export const SLAP_HIT = 0.9, SLAP_LIES = 1.45;
const slap = (S: 1 | -1, one = false): FightMove => {
  const C = CARRY(S), o = CARRY(-S as 1 | -1, 2, 42), st = one ? OFF : o;
  const tr = armTrack(C, [[0.2, { w: [4, S * 48, 24], c: 0.3 }], [0.6, { w: [10, S * 62, 128], d: norm([-0.2, S * 0.1, 1]), n: norm([-0.9, 0, 0.1]), c: 0.05, p: norm([-0.5, S, 0.3]) }], [SLAP_HIT - 0.1, { w: [0, S * 60, 134], d: norm([-0.5, 0, 0.9]) }, 'lin'], [SLAP_HIT, { w: [74, S * 26, 15], d: norm([0.95, 0, -0.18]), n: norm([0.2, 0, 1]), c: 0, p: norm([0.1, S * 0.6, 1]) }, 'lin'], [1.05, { w: [75, S * 26, 13], c: 0 }, 'out'], [SLAP_LIES, { w: [73, S * 27, 14], c: 0.2 }], [1.8, C]]);
  return {
    long: 1.8, fps: 18, n: 32, back: true,
    pose: beats(1.8, [[0.2, { pz: 20, bend: 16 }], [0.6, { pz: 32, px: 0, pitch: -6, bend: -6, roll: -8 * S, twist: 14 * S, jaw: 1, heat: 2 }], [SLAP_HIT - 0.1, { pz: 35, px: -4, pitch: -10, bend: -9, roll: -10 * S, twist: 18 * S }, 'lin'], [SLAP_HIT, { pz: 14, px: 24, pitch: 26, bend: 18, roll: 4 * S, twist: -16 * S, jaw: 1, heat: 2.2 }, 'lin'], [1.05, { pz: 11, px: 26, bend: 21 }, 'out'], [SLAP_LIES, { pz: 16, px: 20, bend: 14, heat: 1.4, jaw: 0.4 }]], {}, { start: HIGH, end: HIGH }, HIGH),
    two: (t) => { const a = tr(t); return S > 0 ? [a, one ? st : o] : [one ? OFF : o, a]; },
  };
};
/** THE HAND HE STOOD ON STRUCK AWAY: down on his face between his arms; and up again. */
const DOWN2: Partial<Pose> = { px: 22, pz: -10, pitch: 40, bend: 16, roll: 4, faceUp: 22, heat: 0.4, jaw: 0.9, eyes: 0.5, rhx: 18, rhy: -14, rhz: -8, lhx: 18, lhy: 14, lhz: -8, palm: 0 };
const falls = (one: boolean): FightMove => ({
  long: 2.7, fps: 12, n: 32, back: true,
  pose: beats(2.7, [[0.18, { pz: 24, roll: 16, pitch: 20 }, 'lin'], [0.42, DOWN2, 'in'], [0.52, { ...DOWN2, pz: -6 }, 'out'], [0.62, DOWN2], [1.9, { ...DOWN2, bend: 20 }]], { roll: (t) => 4 * Math.sin(t * 8) * held(0.7, 1.9)(t) }, { start: HIGH, end: HIGH }, HIGH),
  two: ((): ((t: number) => readonly [Arm, Arm]) => {
    const L = armTrack(CARRY(1), [[0.42, { w: [44, 80, 11], d: norm([0.7, 0.7, -0.05]), c: 0.25 }, 'in'], [1.9, { w: [40, 78, 11], c: 0.5 }], [2.7, CARRY(1)]]), R = armTrack(CARRY(-1), [[0.12, { w: [-20, -70, 26], d: norm([0.3, -0.9, 0.2]), c: 0.5 }, 'lin'], [0.42, { w: [22, -86, 11], d: norm([0.5, -0.8, -0.05]), c: 0.6 }, 'in'], [1.9, { w: [30, -80, 11], c: 0.3 }], [2.7, CARRY(-1)]]);
    return (t) => [one ? OFF : L(t), R(t)];
  })(),
});
/** THE RING: he rears, both his own hands thrown wide, and calls them in. */
const calls: FightMove = {
  long: 1.4, fps: 12, n: 17, back: true, two: two(CARRY(1), CARRY(-1)),
  pose: beats(1.4, [[0.3, { pz: 18, bend: 20 }], [0.6, { pz: 38, px: 2, pitch: -10, bend: -20, rhx: 2, rhy: -20, rhz: 18, lhx: 2, lhy: 20, lhz: 18, curl: 0, jaw: 1, heat: 2.2, palm: 2, faceUp: 8 }, 'out'], [1.0, { bend: -22 }]], {}, { start: HIGH, end: HIGH }, HIGH),
};
/** HE SHAKES HIS LEFT HAND OFF: it is gone from him here: */
export const HAND_GOES = 0.8;
const shakes: FightMove = {
  long: 1.5, fps: 14, n: 21, back: true,
  pose: beats(1.5, [[0.25, { roll: -10, pz: 28 }], [0.6, { roll: 8, twist: 20, px: 0, bend: -8 }], [HAND_GOES, { roll: -12, twist: -26, px: 16, bend: 18, jaw: 1, heat: 2 }, 'lin'], [1.1, { roll: 7, twist: -6, bend: 14 }]], { roll: (t) => 6 * Math.sin(t * 34) * held(0.2, HAND_GOES)(t) }, { start: HIGH, end: { ...HIGH, roll: 7 } }, HIGH),
  two: ((): ((t: number) => readonly [Arm, Arm]) => { const L = armTrack(CARRY(1), [[0.25, { w: [20, 62, 60], c: 0.3 }], [0.6, { w: [-16, 74, 78], d: norm([-0.6, 0.5, 0.4]), c: 0.2 }], [HAND_GOES, { w: [70, 60, 36], d: norm([0.9, 0.2, -0.3]), c: 0.1 }, 'lin']], (t, a) => ({ ...a, w: [a.w[0] + 7 * Math.sin(t * 38), a.w[1], a.w[2] + 6 * Math.cos(t * 41)] })); return (t) => [t >= HAND_GOES ? OFF : L(t), CARRY(-1)]; })(),
};
/** HE PUTS THE DEAD ON (seen from in front only): the arm flung up, all of them dragged in; and up he goes on two. */
export const PUTS_ON = 1.5;
const puts: FightMove = {
  long: 3.0, fps: 14, n: 42, only: ['toward'], back: (t) => t >= PUTS_ON,
  arm: ((): ((t: number) => Arm | null) => { const k = armTrack(HELD, [[0.3, { w: [12, 26, -16], c: 0.6, fat: 1 }], [0.6, { w: [-4, 38, 40], d: [0, 0.25, 1], n: [-1, 0, 0], c: 0.02, fat: 1.1, p: [-0.3, 1, -0.3] }, 'out'], [PUTS_ON - 0.1, { w: [0, 36, 38], c: 0.3, fat: 1.55 }], [PUTS_ON, { w: [22, 34, -30], c: 0.9, d: [0.5, 0.2, -0.8], n: [0.6, 0.5, 0.6] }, 'lin']]); return (t) => (t < PUTS_ON ? k(t) : null); })(),
  two: ((): ((t: number) => readonly [Arm, Arm] | null) => { const f = (S: 1 | -1): ((t: number) => Arm) => armTrack({ ...CARRY(S), w: [6, S * 30, 11], c: 0.7 }, [[PUTS_ON, {}], [1.95, { w: [14, S * 62, 13], c: 0.2 }, 'out'], [2.5, CARRY(S)]]), L = f(1), R = f(-1); return (t) => (t < PUTS_ON ? null : [L(t), R(t)]); })(),
  pose: beats(3.0, [[0.3, { bend: 14, pz: 0, palm: 0 }], [0.6, { pz: 18, bend: -20, faceUp: -8, heat: 2, jaw: 1, eyes: 2, palm: 0 }, 'out'], [PUTS_ON - 0.1, { pz: 10, bend: -8, heat: 2.2, palm: 0 }], [PUTS_ON, { pz: -6, bend: 34, pitch: 12, palm: 0 }, 'lin'], [1.9, { ...HIGH, pz: 2, bend: 30 }], [2.5, { ...HIGH, pz: 32, bend: -4, jaw: 1 }, 'out']], { pz: (t) => shiver(t, 1.2, 3) * held(0.6, 1.5)(t) }, { start: { palm: 0 }, end: HIGH }),
};
/** HE GIVES THE HALL HIS HEART (from in front only): his arms fall from him, and it goes up out of his robe here: */
export const HEART_GOES = 1.7;
const gives: FightMove = {
  long: 3.2, fps: 14, n: 45, only: ['toward'], gone: NO_RIBS, back: (t) => t < 0.62,
  two: ((): ((t: number) => readonly [Arm, Arm] | null) => { const f = (S: 1 | -1): ((t: number) => Arm) => armTrack(CARRY(S), [[0.3, { w: [26, S * 84, 11], c: 0.5 }, 'in'], [0.62, { w: [20, S * 92, -60], c: 0.9 }, 'in']]), L = f(1), R = f(-1); return (t) => (t < 0.62 ? [L(t), R(t)] : null); })(),
  pose: beats(3.2, [[0.35, { pz: -8, bend: 40, pitch: 10, heat: 0.4, palm: 0, faceUp: -20, eyes: 0.6 }, 'in'], [1.0, { pz: -9, bend: 44, lhx: 9, lhy: 1, lhz: -8, curl: 0.7, palm: 0.4 }], [1.35, { bend: 48, palm: 1.6, curl: 0.9 }], [HEART_GOES, { pz: 4, bend: -26, pitch: -14, faceUp: -20, heat: 0.6, jaw: 1, eyes: 2, lhx: 9, lhy: 9, lhz: 25, le: 60, curl: 0, wrist: 20, turnh: 0, palm: 2.2 }, 'lin'], [2.4, { bend: -22, palm: 0.6 }]], {}, { start: HIGH }),
};
// --- ACT 3 ------------------------------------------------------------------------------------------------------------------------------------
/** OUT OF THE FLOOR: up to the waist, the skull's fire poured once round him, from here to there; and under again. */
export const POURS = [0.22, 0.95] as const;
const swimSpin = (t: number): number => { const u = clamp((t - POURS[0]) / (POURS[1] - POURS[0])); return -100 + 400 * (1 - (1 - u) ** 1.5); };
const SWEEPS: Partial<Pose> = { pz: -24, px: 1, pitch: 16, bend: 14, twist: 4, rhx: 13, rhy: 4, rhz: 0, re: 44, phi: 146, lean: 0, lon: 1, lat: 14, le: 34, jaw: 1, heat: 2.3, eyes: 2, palm: 0, curl: 1 };
const swims: FightMove = {
  long: 1.7, fps: 20, n: 34, gone: NO_RIBS, pit: (t) => ({ r: 21 * smooth(t / 0.08) * (1 - smooth((t - 1.4) / 0.28)), seed: 5, lit: 1 }),
  pose: ((): ((t: number) => Pose) => { const p = beats(1.7, [[0.1, { ...SWEEPS, pz: -14, bend: -18, phi: 60 }, 'lin'], [POURS[0], SWEEPS, 'lin'], [POURS[1], SWEEPS, 'lin'], [1.2, { ...SWEEPS, pz: -28, heat: 0.7, bend: 24 }], [1.6, { ...SWEEPS, pz: -120, heat: 0.4 }, 'in']], {}, { start: { ...SWEEPS, pz: -110 }, end: { ...SWEEPS, pz: -150 } }); return (t) => ({ ...p(t), spin: swimSpin(t) }); })(),
};
/** HE FALLS SHORT: thrown flat over the edge of his hole, the staff stuck before him. */
const STUCK: Partial<Pose> = { pz: -30, pitch: 26, bend: 34, faceUp: 0, rhx: 16, rhy: -4, rhz: -8, re: 20, phi: 174, heat: 0.5, jaw: 0.6, eyes: 0.7, palm: 0, lhx: 13, lhy: 10, lhz: -14, curl: 0.3 };
const stuck: FightMove = {
  long: 2.5, fps: 12, n: 30, gone: NO_RIBS, pit: (t) => ({ r: 19 * smooth(t / 0.08) * (1 - smooth((t - 2.2) / 0.28)), seed: 5, lit: 0.8 }),
  pose: beats(2.5, [[0.12, { ...STUCK, pz: -8, bend: -22, pitch: 0, phi: 40, heat: 2 }, 'lin'], [0.28, STUCK, 'in'], [0.8, { ...STUCK, bend: 26 }], [1.0, STUCK], [1.5, { ...STUCK, bend: 25, twist: 10 }], [1.7, STUCK], [2.2, { ...STUCK, bend: 20 }], [2.4, { ...STUCK, pz: -120 }, 'in']], {}, { start: { ...STUCK, pz: -110 }, end: { ...STUCK, pz: -150 } }),
};
/** THE HEART STRUCK: doubled over, wherever he is; up out of his hole, and at the end under again. */
const doubled: FightMove = {
  long: 2.9, fps: 12, n: 34, gone: NO_RIBS, pit: (t) => ({ r: 20 * smooth(t / 0.08) * (1 - smooth((t - 2.6) / 0.28)), seed: 5, lit: 0.6 }),
  pose: beats(2.9, [[0.14, { pz: 10, bend: -30, pitch: -8, faceUp: 20, jaw: 1, heat: 0.4, palm: 0 }, 'lin'], [0.4, { ...HURT, pz: -14, lhx: 7, lhy: 1, lhz: -13, curl: 0.8 }, 'out'], [2.3, { ...HURT, pz: -15, bend: 40, lhx: 7, lhy: 1, lhz: -13, curl: 0.8 }], [2.75, { ...HURT, pz: -120 }, 'in']], { bend: (t) => 4 * Math.sin(t * 8) * held(0.5, 2.3)(t) }, { start: { pz: -110, palm: 0 }, end: { ...HURT, pz: -150 } }),
};
/** HE BIDS THE HALL: up to the waist, the staff thrown up, and brought down here: */
export const BIDS = 0.8;
const bids: FightMove = {
  long: 1.8, fps: 14, n: 25, gone: NO_RIBS, pit: (t) => ({ r: 20 * smooth(t / 0.08) * (1 - smooth((t - 1.5) / 0.28)), seed: 5, lit: 1 }),
  pose: beats(1.8, [[0.15, { pz: -18, bend: 6, palm: 0.6 }, 'out'], [0.5, { pz: -12, bend: -22, rhx: 2, rhy: -12, rhz: 22, re: 60, phi: 92, heat: 2.2, jaw: 1, eyes: 2, lhx: 5, lhy: 14, lhz: 20, curl: 0, palm: 2 }], [BIDS - 0.08, { pz: -11, bend: -25 }], [BIDS, { pz: -26, bend: 24, pitch: 10, rhx: 13, rhy: -8, rhz: -4, heat: 2, lhz: -10, lhx: 14, palm: 0.4 }, 'lin'], [1.2, { pz: -27, bend: 20 }], [1.7, { pz: -120 }, 'in']], {}, { start: { pz: -110 }, end: { pz: -150 } }),
};
const die: FightMove = { ...FA_MOVES.die, gone: NO_RIBS };

const T = thin(HELD);
export const FF_MOVES: Readonly<Record<string, FightMove>> = {
  idle: stand1(HELD), idleT: stand1(T), idleB: stand1(HELD, BARE), idleTB: stand1(T, BARE), walk: walk1(HELD), walkT: walk1(T), walkB: walk1(HELD, BARE), walkTB: walk1(T, BARE), arm: blow1(HELD), armT: blow1(T), armB: blow1(HELD, BARE), armTB: blow1(T, BARE),
  rib, call: call1, takes, reel: reel1, sink, burst, onback, puts,
  idle2: { long: 2, fps: 8, n: 16, loop: true, back: true, pose: idle2P, two: two(CARRY(1), CARRY(-1)) }, walk2: { long: CYC2, fps: 14, n: 18, loop: true, back: true, go: () => 60, pose: walk2P(false), two: (t) => [stepOf(1, t / CYC2), stepOf(-1, t / CYC2 + 0.5)] },
  slapL: slap(1), slapR: slap(-1), falls: falls(false), calls, shakes,
  idle1: { long: 2, fps: 8, n: 16, loop: true, back: true, pose: (t) => ({ ...idle2P(t), roll: 7 }), two: two(OFF, CARRY(-1, 10, 20)) }, walk1: { long: CYC2, fps: 14, n: 18, loop: true, back: true, go: () => 50, pose: walk2P(true), two: (t) => { const a = stepOf(-1, t / CYC2); return [OFF, { ...a, w: [a.w[0], -20, a.w[2]] }]; } },
  slap1: slap(-1, true), falls1: falls(true), gives, swims, stuck, doubled, bids, die,
};
export const FF_LISTS = Object.keys(FF_MOVES);
void FA_BODY; void len; void sub; void mul; void ({} as Beat);
