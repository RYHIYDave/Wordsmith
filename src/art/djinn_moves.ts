// THE FIRE DJINN'S MOVES: key poses set on a clock of thirty to a second, and which of its moments are painted. Slow to gather, the blow
// quick, long to settle. (art/djinn_body.ts paints a pose; tools/godot_djinn.ts bakes them; godot/scripts/djinn.gd plays them.)
import { hornsOf, joints, mix, trail, vec } from './djinn_body';
import type { Frame, Hand, Pose, V } from './djinn_body';
import { BREATH, BURST, HEAVE, LOW, STAND } from './djinn_poses';
import type { Set } from './djinn_fire';

type Ease = 'line' | 'in' | 'out' | 'soft' | 'whip';
const EASE: Record<Ease, (t: number) => number> = {
  line: (t) => t, in: (t) => t * t, out: (t) => 1 - (1 - t) ** 2.4, soft: (t) => t * t * (3 - 2 * t),
  whip: (t) => t ** 1.5,
};
/** At `at` thirtieths he is in this pose, come to by this ease. */
export interface Key { at: number; p: Pose; e?: Ease; /** a tremble while he goes there, units */ shake?: number }
export interface Shot { /** thirtieths from the start */ at: number; pose: Pose; boil: number; horns: V[][]; stall: Set | null }
export interface Move { keys: Key[]; /** the thirtieths that are painted; each stays till the next */ show: number[]; end: number; loop?: boolean; /** when the stall is in his hands */ stall?: [number, number]; marks?: Record<string, number> }

const H = (at: V, dir: V, palm: V, curl = 0.2, spread = 1, pole: V = [0, -0.6, -1]): Hand => ({ at, dir, palm, curl, spread, pole });
const moved = (p: Pose, d: V): Pose => ({ ...p, waist: vec.add(p.waist, d), chest: vec.add(p.chest, d), head: vec.add(p.head, d), root: vec.add(p.root, d), L: { ...p.L, at: vec.add(p.L.at, d) }, R: { ...p.R, at: vec.add(p.R.at, d) } });
const every = (a: number, b: number, n: number): number[] => Array.from({ length: Math.ceil((b - a) / n) }, (_, i) => a + i * n);

// --- standing: he heaves like a bellows; his hands knead the air, one after the other ---
const stand = (t: number): Pose => {
  const a = t * Math.PI * 2, b = Math.sin(a), c = Math.cos(a), d = Math.sin(a - 0.9), e = Math.cos(a - 0.9);
  const S = STAND;
  return { ...S, swell: 1 + 0.035 * b, waist: [0.1 + 0.16 * c, -0.1, 3.0 + 0.05 * b], chest: [0.12 * c, 0.2 + 0.1 * b, 5.75 + 0.17 * b], turn: [0.05 * c, 0.12 - 0.05 * b, 0.05 * c], head: [0.16 * c, 1.35 + 0.1 * d, 7.5 + 0.2 * d], headTurn: [0.1 + 0.07 * e, -0.05 - 0.05 * d, 0.06 * e],
    L: { ...S.L, at: vec.add(S.L.at, [0.12 * e, 0.28 * e, 0.38 * d]), curl: 0.24 + 0.16 * Math.sin(a - 1.6) }, R: { ...S.R, at: vec.add(S.R.at, [0.14 * d, 0.25 * d, 0.36 * e]), curl: 0.24 + 0.16 * Math.sin(a + 1.2) } };
};
const S0 = stand(0);
const loopOf = (f: (t: number) => Pose, n: number, end: number): Move => ({ loop: true, end, show: every(0, end, end / n), keys: Array.from({ length: n + 1 }, (_, i) => ({ at: (i * end) / n, p: f(i / n), e: 'line' as const })) });

// --- into the flame he stands in: he draws himself up, claps his arms over his head, and is swallowed ---
const UPRIGHT: Pose = { ...S0, mouth: 0.2, waist: [0.1, 0, 3.3], chest: [0, 0, 6.2], turn: [0.3, -0.12, 0], head: [0, 0.9, 7.9], headTurn: [0.3, -0.2, 0], heat: 1,
  L: H([2.9, 0.5, 9.9], [-0.3, 0.05, 1], [-0.9, 0.2, 0], 0.15, 0.6, [1, -0.2, 0]), R: H([-2.9, 0.5, 9.9], [0.3, 0.05, 1], [0.9, 0.2, 0], 0.15, 0.6, [-1, -0.2, 0]) };
const ARROW: Pose = { ...UPRIGHT, turn: [1.2, 0.05, 0], headTurn: [0.9, 0.2, 0], heat: 2, L: H([1.0, 0.4, 10.9], [-0.1, 0, 1], [-1, 0.1, 0], 0.1, 0.1, [1, 0.2, 0]), R: H([-1.0, 0.4, 10.9], [0.1, 0, 1], [1, 0.1, 0], 0.1, 0.1, [-1, 0.2, 0]) };

// --- out of another: a hand on the stones, the other clawing, then all of him, higher than he stands, and down onto himself ---
const REACH: Pose = { ...moved(BURST, [0, 0, -3.6]), mouth: 0.2, L: H([3.9, 2.1, 1.4], [0.3, 0.75, 0.55], [0.1, 0.55, -0.8], 0.1, 1, [0.6, -0.4, 1]), R: H([-2.4, 0.4, 0.2], [-0.2, 0.4, 0.9], [0.4, 0.8, -0.45], 0.5, 1, [-1, -0.2, -0.1]) };
const SLAP: Pose = { ...moved(BURST, [0, 0, -1.9]), L: BURST.L, R: H([-3.2, 0.9, 2.9], [-0.35, 0.3, 0.9], [0.4, 0.8, -0.45], 0.25, 1, [-1, -0.2, -0.1]) };
const LEAP: Pose = { ...S0, mouth: 0.9, heat: 2, swell: 1.08, waist: [0, 0.1, 3.9], chest: [0, -0.35, 6.85], turn: [0, -0.3, 0], head: [0, 0.55, 8.6], headTurn: [0.1, -0.32, 0], L: H([5.2, -0.5, 8.7], [0.7, 0, 0.75], [-0.3, 0.95, 0.1], 0, 1.2, [0.2, -1, -0.4]), R: H([-5.2, -0.5, 8.9], [-0.7, 0, 0.75], [0.3, 0.95, 0.1], 0, 1.2, [-0.2, -1, -0.4]) };
const SQUASH: Pose = { ...S0, mouth: 0.4, heat: 0.8, waist: [0, 0.1, 2.4], chest: [0, 0.6, 4.8], turn: [0, 0.32, 0], head: [0, 1.95, 6.35], headTurn: [0.1, 0.02, 0], L: H([5.4, 2.2, 3.7], [0.75, 0.5, -0.1], [-0.1, 0.6, -0.8], 0.3, 1, [0.4, -0.6, 0.8]), R: H([-5.4, 2.2, 4.2], [-0.75, 0.5, 0], [0.1, 0.6, -0.8], 0.3, 1, [-0.4, -0.6, 0.8]) };

// --- THE GREAT THROW: a weight lifter's snatch, then a man heaving a rock off a wall ---
const GRAB: Pose = { ...S0, mouth: 0.1, waist: [0.5, 0.2, 2.2], chest: [1.5, 1.0, 4.0], turn: [-0.62, 0.5, 0.22], head: [1.7, 2.2, 5.5], headTurn: [-0.55, 0.25, 0.1], L: H([4.3, 1.7, 2.0], [-0.3, 0.75, -0.1], [-0.2, 0.1, 1], 0.35, 0.7, [1, -0.6, 0.5]), R: H([1.0, 3.9, 2.0], [0.55, 0.55, -0.1], [0.1, 0.1, 1], 0.35, 0.7, [-0.8, 0.6, 0.6]) };
const SNATCH: Pose = { ...S0, mouth: 0.2, heat: 0.5, waist: [0.2, 0.3, 2.3], chest: [0.4, 0.8, 4.5], turn: [-0.25, 0.1, 0.05], head: [0.4, 1.6, 6.2], headTurn: [-0.1, -0.1, 0], L: H([2.5, 3.1, 5.4], [-0.1, 0.3, 0.9], [-0.35, 0.4, 0.8], 0.3, 0.7, [1, 0.1, -0.4]), R: H([-1.5, 3.3, 5.4], [0.1, 0.3, 0.9], [0.35, 0.4, 0.8], 0.3, 0.7, [-1, 0.1, -0.4]) };
const THROWN: Pose = { ...S0, mouth: 0.9, heat: 1.6, waist: [-0.1, 1.1, 2.7], chest: [-0.1, 2.5, 4.5], turn: [0.1, 0.8, 0], head: [-0.1, 3.95, 5.35], headTurn: [0.05, 0.1, 0], L: H([1.7, 6.5, 4.6], [0.1, 1, 0.05], [0, 0.1, -1], 0.05, 1, [1, 0, 0.4]), R: H([-1.7, 6.5, 4.6], [-0.1, 1, 0.05], [0, 0.1, -1], 0.05, 1, [-1, 0, 0.4]) };
const DRAG: Pose = { ...THROWN, mouth: 0.4, heat: 0.4, waist: [-0.1, 0.9, 2.2], chest: [-0.2, 2.6, 3.4], turn: [0.16, 1.05, 0.05], head: [-0.2, 4.1, 3.9], headTurn: [0.1, 0.3, 0], L: H([2.2, 5.3, 0.75], [0.1, 0.9, -0.3], [0, -0.2, -1], 0.3, 1, [1, 0, 0.5]), R: H([-2.6, 4.7, 0.65], [-0.1, 0.9, -0.3], [0, -0.2, -1], 0.3, 1, [-1, 0, 0.5]) };
const HEAVE_LOW: Pose = { ...HEAVE, waist: [0, 1.25, 2.5], chest: [0, -0.75, 4.7], turn: [-0.12, -0.62, 0.05], head: [0, 0.2, 6.45], headTurn: [0.12, -0.16, 0.04], L: H([1.6, -2.75, 8.0], [0.05, -0.4, 0.92], [-0.4, 0.75, 0.5], 0.25, 0.6, [1, 0.5, 0.1]), R: H([-1.6, -2.75, 8.0], [-0.05, -0.4, 0.92], [0.4, 0.75, 0.5], 0.25, 0.6, [-1, 0.5, 0.1]) };
/** half way: hips and chest are through already, the stall still behind his head and coming */
const WHIP: Pose = { ...THROWN, mouth: 0.9, waist: [-0.05, 1.15, 2.65], chest: [0, 1.3, 5.1], turn: [0, 0.2, 0], head: [0, 2.4, 6.6], headTurn: [0.08, 0, 0], L: H([1.75, 1.0, 9.0], [0.05, 0.3, 0.95], [-0.2, 0.9, -0.2], 0.2, 0.7, [1, 0.3, 0]), R: H([-1.75, 1.0, 9.0], [-0.05, 0.3, 0.95], [0.2, 0.9, -0.2], 0.2, 0.7, [-1, 0.3, 0]) };

// --- BOTH FISTS: a smith with two hammers; everything he has goes over the top and through the stones ---
const OVER: Pose = { ...S0, mouth: 0.75, heat: 1.2, swell: 1.05, waist: [0, 1.0, 3.0], chest: [0, -0.95, 5.9], turn: [0, -0.62, 0], head: [0, -0.1, 7.75], headTurn: [0.08, -0.22, 0], L: H([2.2, -3.4, 9.6], [-0.12, -0.75, 0.6], [-0.3, 0.6, 0.75], 1, 0, [1, 0.3, 0.2]), R: H([-2.2, -3.4, 9.6], [0.12, -0.75, 0.6], [0.3, 0.6, 0.75], 1, 0, [-1, 0.3, 0.2]) };
const LIFT: Pose = { ...S0, mouth: 0.3, heat: 0.6, waist: [0, 0.5, 3.0], chest: [0, 0.0, 5.9], turn: [0, -0.15, 0], head: [0, 1.0, 7.75], headTurn: [0.08, -0.1, 0], L: H([4.6, 0.3, 8.4], [0.2, 0.1, 1], [-0.8, 0.6, 0], 1, 0, [1, -0.6, -0.4]), R: H([-4.6, 0.3, 8.4], [-0.2, 0.1, 1], [0.8, 0.6, 0], 1, 0, [-1, -0.6, -0.4]) };
const FIST_L = (at: V): Hand => H(at, [-0.08, 0.62, -0.78], [-0.2, -0.78, -0.6], 1, 0, [1, 0, 0.5]);
const FIST_R = (at: V): Hand => H(at, [0.08, 0.62, -0.78], [0.2, -0.78, -0.6], 1, 0, [-1, 0, 0.5]);
const FALL1: Pose = { ...OVER, mouth: 0.9, waist: [0, 0.9, 2.9], chest: [0, 0.7, 5.6], turn: [0, 0.1, 0], head: [0, 1.7, 7.0], headTurn: [0.06, 0.0, 0], L: H([2.0, 0.9, 10.1], [-0.1, 0.25, 0.95], [-0.2, 0.95, -0.2], 1, 0, [1, 0.3, 0]), R: H([-2.0, 0.9, 10.1], [0.1, 0.25, 0.95], [0.2, 0.95, -0.2], 1, 0, [-1, 0.3, 0]) };
const FALL2: Pose = { ...OVER, mouth: 0.9, waist: [0, 0.8, 2.7], chest: [0, 1.9, 4.5], turn: [0, 0.75, 0], head: [0, 3.1, 5.4], headTurn: [0.05, 0.12, 0], L: FIST_L([1.8, 5.9, 5.2]), R: FIST_R([-1.8, 5.9, 5.2]) };
const LANDED: Pose = { ...OVER, mouth: 0.6, heat: 1.4, waist: [0, 0.7, 2.2], chest: [0, 2.45, 3.35], turn: [0, 1.0, 0], head: [0, 3.75, 4.0], headTurn: [0.05, 0.1, 0], L: FIST_L([1.75, 5.7, 0.95]), R: FIST_R([-1.75, 5.7, 0.95]) };
const SUNK: Pose = { ...LANDED, mouth: 0.15, heat: 0.4, waist: [0, 0.6, 1.95], chest: [0, 2.4, 2.95], turn: [0.06, 1.12, 0.05], head: [0, 3.7, 3.45], headTurn: [0.08, 0.22, 0.06] };

// --- THE BREATH ---
const DRAW: Pose = { ...S0, mouth: 0.25, eyes: 0.7, heat: 1.4, swell: 1.2, waist: [0, 0.35, 3.0], chest: [0, -0.55, 6.05], turn: [0, -0.4, 0], head: [0, 0.15, 7.85], headTurn: [0.1, -0.42, 0], L: H([4.3, -1.3, 4.6], [0.3, 0.2, -0.9], [-0.7, 0.3, -0.3], 0.75, 0.3, [0.6, -1, 0.3]), R: H([-4.3, -1.3, 4.6], [-0.3, 0.2, -0.9], [0.7, 0.3, -0.3], 0.75, 0.3, [-0.6, -1, 0.3]) };
const BLOW = (t: number): Pose => { const a = t * Math.PI * 2; return { ...BREATH, chest: vec.add(BREATH.chest, [0.08 * Math.sin(a), 0, 0.09 * Math.sin(a * 2)]), head: vec.add(BREATH.head, [0.1 * Math.sin(a), 0.1 * Math.cos(a * 2), 0.1 * Math.sin(a * 2)]), headTurn: [0.12 + 0.1 * Math.sin(a), 0.08, 0.04 * Math.cos(a)], L: { ...BREATH.L, at: vec.add(BREATH.L.at, [0, 0.12 * Math.sin(a), 0.22 * Math.cos(a)]) }, R: { ...BREATH.R, at: vec.add(BREATH.R.at, [0, 0.12 * Math.cos(a), 0.22 * Math.sin(a)]) } }; };

// --- the laugh: thrown back, hands on his own ribs' width, every bark lifts him ---
const laugh = (t: number): Pose => {
  const a = t * Math.PI * 2, bark = Math.abs(Math.sin(a * 1.0)) ** 0.7;
  return { ...S0, mouth: 0.3 + 0.7 * bark, eyes: 0.7, heat: 0.8 * bark, swell: 1.02 + 0.07 * bark, waist: [0.1, 0.55, 2.95 + 0.1 * bark], chest: [0.28 * Math.sin(a), 0.15 - 0.75 * bark, 5.35 + 0.8 * bark], turn: [0.16 * Math.sin(a), 0.05 - 0.45 * bark, 0.12 * Math.sin(a)], head: [0.4 * Math.sin(a), 1.25 - 0.95 * bark, 6.95 + 1.15 * bark], headTurn: [0.12 + 0.1 * Math.sin(a), -0.05 - 0.45 * bark, 0.2 * Math.sin(a)],
    L: H([5.0 + 0.4 * bark, 1.1 - 0.5 * bark, 3.4 + 1.5 * bark], [0.75, 0.5, 0.35], [-0.3, 0.5, 0.85], 0.3, 1, [0.4, -0.9, 0.2]), R: H([-5.0 - 0.4 * bark, 1.1 - 0.5 * bark, 3.7 + 1.5 * bark], [-0.75, 0.5, 0.35], [0.3, 0.5, 0.85], 0.3, 1, [-0.4, -0.9, 0.2]) };
};
// --- the hurt: struck from below and before, he is folded back over his own waist ---
const STRUCK: Pose = { ...S0, mouth: 0.55, eyes: 0.45, heat: 2.4, waist: [0.2, 0.7, 2.9], chest: [0.5, -0.95, 5.3], turn: [-0.35, -0.42, 0.24], head: [0.85, -0.55, 6.95], headTurn: [-0.2, -0.3, 0.34], L: H([5.3, 1.6, 6.8], [0.4, 0.7, 0.5], [0, 0.6, -0.8], 0.45, 1, [0.6, -0.8, 0]), R: H([-3.8, 2.6, 6.9], [-0.3, 0.8, 0.4], [0, 0.6, -0.8], 0.45, 1, [-0.8, -0.6, 0]) };

// --- burnt low: he goes down like a tent with its pole cut ---
const SAG: Pose = { ...mix(S0, LOW, 0.5), eyes: 0.6, heat: 0.4, chest: [0, 0.4, 4.9], head: [0, 1.9, 6.0], headTurn: [0.15, 0.25, -0.1], L: H([4.9, 2.6, 2.9], [0.6, 0.6, -0.5], [-0.2, 0.5, -0.8], 0.4, 0.7, [0.8, -0.4, 0.4]), R: H([-4.7, 2.5, 2.8], [-0.6, 0.6, -0.5], [0.2, 0.5, -0.8], 0.4, 0.7, [-0.8, -0.4, 0.4]) };
const low = (t: number): Pose => { const a = t * Math.PI * 2, b = Math.sin(a); return { ...LOW, swell: 0.92 + 0.045 * b, chest: vec.add(LOW.chest, [0.03 * b, 0, 0.2 * b]), head: vec.add(LOW.head, [0.05 * Math.sin(a - 1), 0.02, 0.24 * Math.sin(a - 0.7)]), headTurn: [0.15 + 0.05 * Math.sin(a - 1), -0.2 - 0.08 * Math.sin(a - 0.7), -0.26] }; };

// --- THE DEATH: he swells with every fire in the square, cannot hold it, and the lamp has him back ---
const FULL = (k: number, t: number): Pose => { const j = (n: number): number => 0.09 * k * Math.sin(t * 97.3 + n * 4.1); return { ...S0, mouth: 0.4 + 0.5 * k, eyes: 1 + 0.12 * k, heat: 1 + 5.2 * k, swell: 1 + 0.5 * k, waist: [0.1 + j(1), 0.1, 3.0], chest: [j(2), -0.15 - 0.3 * k, 5.8 + 0.35 * k + j(3)], turn: [j(4) * 0.6, -0.1 - 0.25 * k, j(5) * 0.6], head: [j(6), 1.0 - 0.1 * k, 7.75 + 0.75 * k + j(7)], headTurn: [0.1 + j(8), -0.1 - 0.35 * k, j(9)],
  L: H([5.4 + 0.5 * k + j(1), 0.9 - 0.6 * k, 5.4 + 1.5 * k + j(2)], [0.8, 0.25, 0.4], [-0.3, 0.9, 0.2], 0.55 - 0.5 * k, 1.1, [0.2, -0.7, -0.8]), R: H([-5.4 - 0.5 * k + j(3), 0.9 - 0.6 * k, 6.2 + 1.2 * k + j(4)], [-0.8, 0.25, 0.4], [0.3, 0.9, 0.2], 0.55 - 0.5 * k, 1.1, [-0.2, -0.7, -0.8]) }; };
const CLAW_L = (f: number, s: number, c: number): Hand => H([s, f, 0.42], [0.12, 0.96, -0.16], [0, -0.1, -1], c, 1, [0.9, -0.5, 1]);
const CLAW_R = (f: number, s: number, c: number): Hand => H([-s, f, 0.42], [-0.12, 0.96, -0.16], [0, -0.1, -1], c, 1, [-0.9, -0.5, 1]);
const TORN1: Pose = { ...S0, mouth: 1, heat: 3, swell: 0.95, waist: [0, -0.2, 1.6], chest: [0, 1.0, 3.5], turn: [0.1, 0.6, 0.05], head: [0, 2.4, 4.7], headTurn: [0.1, -0.2, 0.1], L: CLAW_L(4.3, 3.2, 0.3), R: CLAW_R(4.0, 3.2, 0.3) };
const TORN2: Pose = { ...TORN1, heat: 1.6, swell: 0.8, waist: [0, -0.4, -0.4], chest: [0, 0.4, 1.5], turn: [0.14, 0.4, 0.1], head: [0, 1.6, 3.0], headTurn: [0.1, -0.42, 0.16], root: [0, 0, -2], L: CLAW_L(4.0, 2.8, 0.55), R: CLAW_R(3.6, 2.9, 0.5) };
const TORN3: Pose = { ...TORN2, heat: 0.6, swell: 0.6, waist: [0, -0.3, -2.6], chest: [0, 0.1, -1.0], head: [0, 0.8, 0.45], headTurn: [0.1, -0.7, 0.2], root: [0, 0, -5], L: CLAW_L(3.3, 2.1, 0.75), R: CLAW_R(2.8, 2.3, 0.7) };
const TORN4: Pose = { ...TORN3, chest: [0, 0, -2.6], head: [0, 0.2, -1.5], waist: [0, 0, -4], root: [0, 0, -6], L: CLAW_L(2.0, 1.1, 0.8), R: CLAW_R(1.4, 1.3, 0.85) };
const GONE: Pose = { ...TORN4, chest: [0, 0, -4], head: [0, 0, -3], waist: [0, 0, -5.4], root: [0, 0, -8], L: H([0.55, 0.5, -0.3], [0.1, 0.5, 0.8], [0, 0.8, -0.5], 0.4, 1, [0.9, -0.5, 1]), R: H([-0.5, 0.3, -0.9], [-0.1, 0.5, 0.8], [0, 0.8, -0.5], 0.7, 1, [-0.9, -0.5, 1]) };

const low0 = low(0);
// --- HIS HAT (his entrance): the lid caught out of the air over his head, brought down, set crooked, and a hand left on its brim a moment, like a
// man who has come home; the other arm thrown wide: here I am. (Its first pictures are without the lid: the game leaves its dots out.)
const CATCH: Pose = { ...S0, mouth: -0.7, heat: 1.2, swell: 1.05, waist: [0.1, 0, 3.4], chest: [-0.2, -0.2, 6.3], turn: [-0.15, -0.2, -0.12], head: [0.1, 0.9, 8.0], headTurn: [0, -0.42, -0.1], L: H([5.2, 1.0, 5.2], [0.8, 0.3, 0.3], [-0.3, 0.9, 0.1], 0.15, 1.1, [0.2, -0.8, -0.8]), R: H([-1.9, 0.7, 11.3], [0.35, 0.1, 0.9], [0.8, 0.2, -0.4], 0.45, 0.9, [-1, -0.3, -0.2]) };
const HAT: Pose = { ...S0, mouth: -1, heat: 0.7, swell: 1.03, waist: [0.2, -0.05, 3.1], chest: [0.15, 0.1, 5.85], turn: [0.12, 0.02, 0.1], head: [0.25, 1.25, 7.55], headTurn: [0.14, 0.06, 0.02], L: H([5.9, 1.7, 5.6], [0.8, 0.35, 0.45], [-0.35, 0.9, 0.2], 0.08, 1.15, [0.1, -0.6, -1]), R: H([-2.05, 1.7, 9.5], [0.7, 0.1, 0.55], [0.6, -0.1, -0.8], 0.42, 0.8, [-1, -0.2, 0]) };
/** (and last of all, to the hero's face, slowly: the grin) */
const GRIN: Pose = { ...HAT, mouth: 0.12, eyes: 0.95, headTurn: [0.17, 0.08, 0.16], head: [0.05, 1.5, 7.4], chest: [0.05, 0.25, 5.8] };

export const MOVES: Record<string, Move> = {
  hat: { end: 60, show: [0, 3, 6, 8, 10, 12, 15, 19, 24, 32, 34, 36, 53, 57], keys: [{ at: 0, p: CATCH }, { at: 4, p: moved(CATCH, [0, 0, -0.12]), e: 'out' }, { at: 11, p: HAT, e: 'in' }, { at: 14, p: { ...HAT, headTurn: [0.14, 0.18, 0.02], head: [0.25, 1.35, 7.35] }, e: 'out' }, { at: 23, p: HAT, e: 'soft' }, { at: 30, p: HAT, e: 'line' }, { at: 36, p: GRIN, e: 'out' }, { at: 50, p: GRIN, e: 'line' }, { at: 60, p: S0, e: 'soft' }], marks: { on: 11 } },
  stand: loopOf(stand, 10, 30),
  sink: { end: 18, show: [0, 2, 5, 8, 10, 11, 12, 13, 14, 15, 16], keys: [{ at: 0, p: S0 }, { at: 8, p: UPRIGHT, e: 'soft' }, { at: 10, p: moved(ARROW, [0, 0, -0.6]), e: 'in' }, { at: 17, p: moved(ARROW, [0, 0, -13]), e: 'whip' }], marks: { gone: 17 } },
  burst: { end: 42, show: [0, 1, 2, 4, 6, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36], keys: [{ at: 0, p: REACH }, { at: 2, p: SLAP, e: 'in' }, { at: 8, p: BURST, e: 'out', shake: 0.05 }, { at: 12, p: LEAP, e: 'in' }, { at: 15, p: moved(LEAP, [0, 0, 0.35]), e: 'out' }, { at: 21, p: SQUASH, e: 'in' }, { at: 25, p: moved(SQUASH, [0, 0, -0.12]), e: 'out' }, { at: 42, p: S0, e: 'soft' }], marks: { slap: 2, out: 11 } },
  throw: { end: 66, show: [0, 3, 6, 9, 12, 14, 16, 18, 20, 22, 24, 27, 30, 33, 34, 35, 36, 37, 39, 41, 44, 48, 52, 56, 61], stall: [12, 35],
    keys: [{ at: 0, p: S0 }, { at: 10, p: GRAB, e: 'soft' }, { at: 14, p: moved(GRAB, [0, 0, -0.1]), e: 'out' }, { at: 21, p: SNATCH, e: 'in' }, { at: 27, p: HEAVE_LOW, e: 'out' }, { at: 33, p: moved(HEAVE_LOW, [0, -0.15, -0.15]), e: 'line', shake: 0.07 }, { at: 34, p: WHIP, e: 'line' }, { at: 35, p: THROWN, e: 'line' }, { at: 41, p: DRAG, e: 'out' }, { at: 47, p: moved(DRAG, [0, 0, 0.06]), e: 'line' }, { at: 66, p: S0, e: 'soft' }], marks: { grab: 11, loose: 35 } },
  fists: { end: 62, show: [0, 3, 6, 9, 12, 15, 18, 21, 24, 25, 26, 27, 28, 30, 33, 37, 40, 43, 46, 50, 54, 58],
    keys: [{ at: 0, p: S0 }, { at: 10, p: LIFT, e: 'soft' }, { at: 19, p: OVER, e: 'soft' }, { at: 24, p: moved(OVER, [0, -0.15, -0.1]), e: 'line', shake: 0.07 }, { at: 25, p: FALL1, e: 'line' }, { at: 26, p: FALL2, e: 'line' }, { at: 27, p: LANDED, e: 'line' }, { at: 30, p: SUNK, e: 'out' }, { at: 37, p: moved(SUNK, [0, 0, 0.05]), e: 'line' }, { at: 46, p: { ...mix(SUNK, S0, 0.45), L: H([3.6, 4.0, 2.2], [0.1, 0.8, -0.5], [-0.2, -0.6, -0.7], 0.8, 0.2, [1, -0.3, 0.4]), R: H([-3.6, 3.8, 2.4], [-0.1, 0.8, -0.5], [0.2, -0.6, -0.7], 0.8, 0.2, [-1, -0.3, 0.4]) }, e: 'soft' }, { at: 62, p: S0, e: 'soft' }], marks: { land: 27 } },
  draw: { end: 24, show: [0, 3, 6, 9, 12, 15, 18, 20, 21, 22, 23], keys: [{ at: 0, p: S0 }, { at: 14, p: DRAW, e: 'soft' }, { at: 20, p: moved(DRAW, [0, -0.1, 0.06]), e: 'line', shake: 0.05 }, { at: 24, p: BLOW(0), e: 'in' }], marks: { blow: 22 } },
  blow: { ...loopOf(BLOW, 6, 18) },
  unblow: { end: 18, show: [0, 3, 6, 9, 12, 15], keys: [{ at: 0, p: BLOW(0) }, { at: 5, p: SQUASH, e: 'soft' }, { at: 18, p: S0, e: 'soft' }] },
  laugh: loopOf(laugh, 12, 24),
  hurt: { end: 18, show: [0, 1, 2, 4, 7, 10, 14], keys: [{ at: 0, p: mix(S0, STRUCK, 0.55) }, { at: 2, p: STRUCK, e: 'out' }, { at: 5, p: moved(STRUCK, [0, 0.05, -0.05]), e: 'line' }, { at: 18, p: S0, e: 'soft' }] },
  fall: { end: 24, show: [0, 3, 6, 9, 11, 13, 14, 16, 19], keys: [{ at: 0, p: S0 }, { at: 8, p: SAG, e: 'soft' }, { at: 14, p: moved(low0, [0, 0.05, -0.22]), e: 'in' }, { at: 24, p: low0, e: 'soft' }], marks: { down: 14 } },
  low: loopOf(low, 8, 48),
  rise: { end: 24, show: [0, 3, 6, 9, 12, 15, 18, 21], keys: [{ at: 0, p: low0 }, { at: 12, p: SQUASH, e: 'soft' }, { at: 24, p: S0, e: 'soft' }] },
  swell: { end: 48, show: [...every(0, 24, 4), ...every(24, 48, 3)], keys: [{ at: 0, p: S0 }, ...Array.from({ length: 12 }, (_, i): Key => ({ at: (i + 1) * 4, p: FULL(((i + 1) / 12) ** 1.3, i + 1), e: 'line' }))], marks: { full: 48 } },
  torn: { end: 60, show: [0, 1, 2, 3, 4, 6, 8, 11, 14, 17, 20, 22, 24, 27, 30, 33, 36, 39, 42, 44, 46, 48, 50, 52, 54], keys: [{ at: 0, p: FULL(1, 12) }, { at: 5, p: TORN1, e: 'in' }, { at: 14, p: moved(TORN1, [0, -0.1, -0.35]), e: 'out', shake: 0.06 }, { at: 21, p: TORN2, e: 'in' }, { at: 32, p: { ...TORN2, chest: [0, 0.3, 1.1], head: [0, 1.5, 2.6] }, e: 'line', shake: 0.05 }, { at: 40, p: TORN3, e: 'in' }, { at: 47, p: TORN4, e: 'soft', shake: 0.04 }, { at: 54, p: GONE, e: 'in' }, { at: 60, p: moved(GONE, [0, 0, -3]), e: 'in' }], marks: { claw: 5, gone: 56 } },
};

/** His pose at a moment (thirtieths) of a move. */
export function poseAt(M: Move, at: number): Pose {
  const k = M.keys;
  let i = 0;
  while (i < k.length - 2 && at >= k[i + 1].at) i++;
  const a = k[i], b = k[Math.min(i + 1, k.length - 1)], t = b.at > a.at ? Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at))) : 1;
  const p = mix(a.p, b.p, EASE[b.e ?? 'soft'](t));
  if (!b.shake) return p;
  const q = (n: number): number => b.shake! * Math.sin(at * 11.7 + n * 2.3) ;
  return { ...p, chest: vec.add(p.chest, [q(1), 0, q(2)]), head: vec.add(p.head, [q(3), 0, q(4)]) };
}
/** Where the stall is in his hands: on his palms, and by the line between them. */
function held(p: Pose): Set {
  const J = joints(p), l = J.wr[0], r = J.wr[1], mid = vec.lerp(l, r, 0.5);
  const across = vec.unit(vec.sub(l, r)), f = vec.unit(vec.lerp(p.L.dir, p.R.dir, 0.5)), palm = vec.unit(vec.lerp(p.L.palm, p.R.palm, 0.5));
  // its board lies on his palms: its up is along his fingers when they point up, against his palms when they lie under it
  const up0 = vec.unit(vec.add(vec.mul(f, Math.max(0, f[2])), vec.add(vec.mul(palm, 0.35), [0, 0, 0.55]))), up = vec.unit(vec.sub(up0, vec.mul(across, vec.dot(up0, across))));
  const fore = vec.cross(up, across), F: Frame = [across, fore, up];
  return { at: vec.add(mid, vec.add(vec.mul(f, 0.72), vec.mul(up, 0.22))), F };
}
/** Every picture of a move. */
export function shots(name: string): Shot[] {
  const M = MOVES[name], out: Shot[] = [], want = new Map(M.show.map((s, i) => [Math.round(s * 10), i]));
  const round = (at: number): number => (M.loop ? at / M.end : at / 30);
  let r = hornsOf(poseAt(M, 0), 0), q = r;
  for (let lap = 0; lap < (M.loop ? 4 : 1); lap++) for (let i = 0; i < Math.round(M.end * 2); i++) {
    // (twice each thirtieth, for a loop painted between them)
    const at = i / 2, last = !M.loop || lap === 3;
    if (last) for (const [k] of want) if (Math.round(k / 5) === i) {
      const p = poseAt(M, k / 10), inHand = M.stall && at >= M.stall[0] && at <= M.stall[1] - 1;
      out.push({ at: k / 10, pose: p, boil: round(k / 10) % 1, horns: r, stall: inHand ? held(p) : null });
      want.delete(k);
    }
    const s = trail(r, q, poseAt(M, at + 0.5), round(at + 0.5)); q = r; r = s;
  }
  if (out.length !== M.show.length) throw new Error(`${name}: ${out.length} of ${M.show.length}`);
  return out;
}
