// HOW THE CHAINED ONE PAINTED ANEW MOVES (art/chained_anew.ts paints him), as free as he is: three men in one. BOWED by all his chains, one hand in his collar;
// THE LEFT ARM FREE and never still; and, free of the ball, UPRIGHT for the first time, and he runs.
// His lash, his whirl, his hook and his ball keep the keys and the very frames of today's (art/chained_action.ts), and are thrown wilder from state to state;
// what they END in is new: the lash in two rails of chain, the whirl in the wheel of chain jerked up and let fall round him, the hook in the cage itself, brow
// first. The ball is new from its first moment to the frame it leaves him. His stand, walk, setting off, halting, being struck, his chains breaking and his death
// are new.
// HIS CHAINS are today's own (art/boss_chains.ts), heavier: worked out 960 times a second through every move, kept out of him and off the floor; so are his hair
// and his rags, which are short light chains. Lengths of a pose are the old bones' (132 tall); everything given out is `CK` times as big.
import { BALL_R, CA_BODY, CA_BONES, CK, clamp, mixn } from './chained_anew';
import type { CoExtra, CoFrame, CoRopeAt, Free } from './chained_anew';
import { CO_KIT, CO_REST, coBody, footOn, kneelHips, kneelSettle, leaning, plantBy, plantOf, footwork } from './bosses3';
import type { Plant } from './bosses3';
import { BALL_BACK, BALL_LAND, BALL_LET, HOOK_BACK, HOOK_BLOW, HOOK_LET, LASH_HITS, LASH_LONG, LASH_TRAVEL, WHIRL_HIT, WHIRL_LONG, WHIRL_LOOP, WHIRL_SPIN, WHIRL_STILL, chainedActionMob, whirlTurned } from './chained_action';
import { Chain, stepChain } from './boss_chains';
import type { ChainSpec, Limb, Lump } from './boss_chains';
import { TILE3 } from './new_mobs3';
import { about, add, bonesAt, cross, dot, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from './skeleton';

type P = Partial<Bones>;
const D = Math.PI / 180;
const B = CA_BONES, K = CO_KIT;
/** Hands said from the shoulder, as far out as his longer arms take them. */
const ARM = 1.12;
const f = (n: number): number => n / 30;
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const ramp = (t: number, a: number, b: number): number => smooth((t - a) / (b - a));
const TAU = Math.PI * 2;
const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);
const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));

// --- HOW HE STANDS, as free as he is -------------------------------------------------------------------------------------------------------------------
export const L0: Plant = plantOf(B, 'L', {}, CO_REST), R0: Plant = plantOf(B, 'R', {}, CO_REST);
const HANG = -(B.upperArm + B.foreArm);
/** A whole pose: every number said. */
const whole = (p: P): Bones => ({ ...CO_REST, hunch: 0, shrug: 0, ...p } as Bones);
export const CA_REST: Readonly<Record<Free, Bones>> = {
  // (the weight at his neck bends him: his long back the highest of him, the cage hung before his breast; `gale`: how far his head hangs from his shoulders, `hung`)
  0: whole(K.coElbows({ pz: -6, px: -8, yaw: -10, pitch: 14, bend: 22, hunch: 34, shrug: 0.25, twist: -5, roll: 2, side: 3, faceTurn: 6, faceUp: 0, faceTilt: -5, gale: 1, lhIn: 0, lhx: 20, lhy: -9, lhz: -9, rhIn: 1, rhx: 6, rhy: -9, rhz: HANG * 0.94 }, [0.35, 0.95, -0.3], [-0.6, -0.6, -0.3])),
  1: whole(K.coElbows({ pz: -7, px: -2, yaw: 10, pitch: 14, bend: 20, hunch: 24, shrug: 0.3, twist: 12, roll: -3, side: -4, faceTurn: 0, faceUp: 4, faceTilt: 5, gale: 0.7, lhIn: 1, lhx: 24, lhy: 38, lhz: 6, rhIn: 1, rhx: -4, rhy: -11, rhz: HANG * 0.92, lk: 26, rk: -26 }, [-0.3, 0.8, -0.6], [-0.7, -0.5, -0.4])),
  // (free, he cannot keep still: up on the balls of his feet, all of him forward over them, his shoulders up round his cage, his hands open before him)
  2: whole(K.coElbows({ pz: -5, px: 5, yaw: -6, pitch: 15, bend: 9, hunch: 20, shrug: 0.85, twist: 4, roll: 0, side: 0, faceTurn: 2, faceUp: 2, faceTilt: 0, gale: 0.45, lhIn: 1, lhx: 30, lhy: 30, lhz: -30, rhIn: 1, rhx: 6, rhy: -20, rhz: -63, lk: 24, rk: -24 }, [-0.5, 0.9, 0.1], [-0.6, -0.9, 0.1])),
};
/** A key of today's as this state throws it: all of it from HIS stand; his body further into it the freer he is. */
const GAIN: Readonly<Record<Free, number>> = { 0: 1.05, 1: 1.18, 2: 1.32 };
function thrown(free: Free, p: P, bow = 1): P {
  if (Object.keys(p).length === 0) return CA_REST[free];
  if (Object.keys(p).length === 1 && p.px !== undefined) return { ...CA_REST[free], px: CA_REST[free].px + p.px - CO_REST.px };
  const g = GAIN[free], q: Record<string, unknown> = { ...CO_REST, ...p };
  for (const k of ['twist', 'side', 'bend'] as const) q[k] = (q[k] as number) * g;
  q.pitch = (q.pitch as number) * (free === 2 && (q.pitch as number) > 0 ? 1.05 : g);
  q.pz = (q.pz as number) + (free === 2 && (q.pz as number) > -14 ? 3 : 0);
  q.hunch = (free === 0 ? 15 : free === 1 ? 6 : 0) * bow;
  q.shrug = (free === 0 ? 0.25 : 0) * bow;
  for (const h of ['lh', 'rh'] as const) if ((q[`${h}In`] as number) < 2) for (const c of ['x', 'y', 'z']) q[`${h}${c}`] = (q[`${h}${c}`] as number) * ARM;
  q.gale = [0.45, 0.35, 0.25][free] * bow;
  q.faceUp = Math.max((q.faceUp as number) - (free === 0 ? 4 : 0), -70);
  return q as P;
}

// --- A MOVE --------------------------------------------------------------------------------------------------------------------------------------------
type Hold = { from: V3 | null; held: (readonly [number, V3])[] } | 'out';
export interface CaMove {
  list: string; long: number; fps: number; n: number; loop?: boolean;
  /** The bones at a moment (the old size), his feet and all. */
  pose: (t: number) => Posed;
  x: (t: number) => Partial<CoExtra>;
  /** The floor going by under him, his own lengths (as big as he is) a second. */
  ground?: number;
  /** What holds a chain at a moment, if not as usual (everything as big as he is). */
  hold?: (name: string, s: Skeleton, t: number) => Hold | undefined;
  /** How one lies as it comes back to him. */
  back?: (name: string, s: Skeleton) => V3[];
  /** Where the ball is, if not where it lies. */
  ball?: (t: number, s: Skeleton) => V3 | null;
  /** How hot each chain is, and where along it (0 its held end). */
  hot?: (name: string, t: number) => [number, number, number?];
  /** When a chain of his goes. */
  snap?: number;
  /** Chains it begins with or ends with, if they are not his stand's. */
  names?: (t: number) => string[];
  endFree?: Free; shift?: number; openEnd?: boolean;
  /** The move it comes out of, if not his stand: how his chains, his hair and his rags lie as it begins. */
  after?: string;
  /** ... as they lie when that move is over, not as it begins. */
  afterLast?: boolean;
  /** Pictures of it that may be shown for two (its slow parts): the frame shown at frame `i`. */
  as?: (i: number) => number;
  /** Chains that drag him down: when each comes over him, and from where to where on the floor (degrees, how far). */
  heap?: readonly { at: number; a: number; b: number; r: number; along: number }[];
  /** Where a chain is flung as it strikes: the way of its far end round him (degrees to his left) and up, or along the floor; how hard it is taken there. */
  aim?: (name: string, t: number) => { az?: number; el?: number; floor?: boolean; ahead?: boolean; k: number } | null;
  /** Copies of his chains at moments just past, fainter: how long ago. */
  ghosts?: (t: number) => number[];
}
export const scaleS = (s: Skeleton): Skeleton => {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) o[k] = Array.isArray(v) && typeof v[0] === 'number' && !['point', 'across', 'poleL', 'poleR'].includes(k) ? mul(v as unknown as V3, CK) : v;
  return o as unknown as Skeleton;
};
/** His head hung forward and down from his shoulders by the iron on it (`gale`). */
export function hung(s: Skeleton, k: number): Skeleton {
  if (!k) return s;
  const f = norm([s.upper[0][0], s.upper[0][1], 0], [1, 0, 0]), d = add(mul(f, 7 * k), [0, 0, -17 * k] as V3);
  return { ...s, skull: add(s.skull, d), head: add(s.head, d) };
}
/** The bones of a pose. */
export const boned = (q: Posed): Skeleton => hung(solve(B, q), q.gale ?? 0);
export const stood = (m: CaMove, t: number): Skeleton => scaleS(boned(m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long))));
export const feetAt = (l: Plant, r: Plant, ll = 0, rl = 0): P => ({ ...footOn(B, 'L', l, ll), ...footOn(B, 'R', r, rl) });
const FLAT_FEET: P = feetAt(L0, R0);
/** How his feet stand at rest: flat; or, free, up on the balls of them, the left before. */
export const REST_OF: Readonly<Record<Free, P>> = { 0: FLAT_FEET, 1: FLAT_FEET, 2: feetAt({ ...L0, pitch: 16 }, { ...R0, pitch: 24 }) };
/** The feet of a move, taken up from how he stands and given back to it (`from`, `to`: as free as he is before and after). */
const handed = (from: Free, to: Free, long: number, ft: (t: number) => P) => (t: number): P => {
  const k = Math.max(from === 2 ? 1 - ramp(t, 0, 0.12) : 0, to === 2 ? ramp(t, long - 0.14, long) : 0), q = ft(t) as Record<string, number>;
  return k > 0 ? (Object.fromEntries(Object.entries(q).map(([n, v]) => [n, /^[lr]f[xyzpt]$/.test(n) ? v + (((REST_OF[2] as Record<string, number>)[n] ?? 0) - ((FLAT_FEET as Record<string, number>)[n] ?? 0)) * k : v])) as P) : q as P;
};
export const eyesOf = (base: number, ...h: (readonly [number, number, number])[]) => (t: number): number => base + Math.max(0, ...h.map(([a, b, c]) => ramp(t, a, b) * (1 - ramp(t, c + 0.05, c + 0.25))));
/** Of 30 pictures a second every third where nothing is quick (his own clock runs half as fast again and more: boss_fear.gd `rate`), and every `step`th in each stretch named. */
export const paced = (...quick: (readonly [number, number, number])[]) => (i: number): number => { const q = quick.find(([a, b]) => i >= a && i <= b); return q ? q[0] + Math.floor((i - q[0]) / q[2]) * q[2] : i - (i % 3); };

// --- STANDING --------------------------------------------------------------------------------------------------------------------------------------------
export function idleOf(free: Free): CaMove {
  const R = CA_REST[free], long = [3.0, 2.0, 2.0][free], fps = [9, 11, 10][free];
  const pose = (t: number): Posed => {
    const a = (t / long) * TAU, s1 = Math.sin(a), c1 = Math.cos(a), s2 = Math.sin(2 * a), s3 = Math.sin(3 * a + 1);
    if (free === 0) return { ...R, ...REST_OF[free], pz: R.pz + 1.3 * s1, pitch: R.pitch + 1.6 * c1, bend: R.bend - 1.6 * s1, hunch: (R.hunch as number) - 3 * s1, faceUp: R.faceUp + 4 * s1, faceTurn: R.faceTurn + 7 * Math.sin(a + 0.8), roll: R.roll + 1.6 * Math.sin(a + 1), lhz: R.lhz + 0.8 * s1, rhx: R.rhx + 2 * Math.sin(a + 0.6) } as Posed;
    if (free === 1) {
      // (the freed arm: opening, clawing at the air, drawn back, flung out again)
      return { ...R, ...REST_OF[free], pz: R.pz + 1.6 * s2, px: R.px + 2 * c1, twist: R.twist + 7 * s1, bend: R.bend + 2.4 * s2, side: R.side + 3 * c1, faceTurn: R.faceTurn - 10 * s1 + 4 * s3, faceUp: R.faceUp + 3 * s2, faceTilt: R.faceTilt + 6 * c1, lhx: R.lhx + 9 * c1 + 2 * s3, lhy: R.lhy + 7 * s1, lhz: R.lhz + 11 * Math.sin(a + 0.9) + 3 * s3, rhx: R.rhx - 5 * s1, rhy: R.rhy - 2 * c1 } as Posed;
    }
    // (a shudder through his shoulders once in every round)
    const sh = ramp(t, 1.15, 1.3) * (1 - ramp(t, 1.6, 1.8)) * Math.sin(t * TAU * 4.3);
    // (never at rest: rocking from foot to foot, his shoulders heaving, his hands opening and closing on nothing, one flung out and then the other)
    return { ...R, ...REST_OF[free], pz: R.pz + 2.6 * s2 - 2 * Math.abs(c1), px: R.px + 3 * s2, py: 4.5 * c1, roll: -3 * c1, side: 4 * c1, pitch: R.pitch + 4 * s1, bend: R.bend - 5 * s2 + 4 * sh, shrug: (R.shrug as number) + 0.35 * sh, hunch: (R.hunch as number) + 5 * s2 + 6 * sh, twist: R.twist + 15 * Math.sin(a + 0.5), yaw: R.yaw + 6 * s1, faceTurn: R.faceTurn - 13 * Math.sin(a + 0.4) + 5 * s3, faceUp: R.faceUp + 4 * s2, faceTilt: 9 * c1, lhx: R.lhx + 13 * s1 + 3 * s3, lhy: R.lhy + 8 * c1, lhz: R.lhz + 16 * Math.sin(a + 0.7) + 4 * s3, rhx: R.rhx - 9 * s1, rhy: R.rhy + 5 * c1, rhz: R.rhz - 2 * Math.sin(a + 0.7) + Math.sin(3 * a) } as Posed;
  };
  return {
    list: 'idle', long, fps, n: Math.round(long * fps), loop: true, pose,
    x: (t) => {
      const a = (t / long) * TAU;
      return { eyes: 1 + 0.2 * Math.sin(a), curlL: free === 0 ? 0.8 : free === 1 ? 0.22 + 0.22 * Math.sin(3 * a) : 0.25 + 0.25 * Math.sin(3 * a + 1), curlR: free === 0 ? 0.42 : free === 1 ? 0.55 : 0.25 + 0.25 * Math.sin(3 * a), wristL: free === 1 ? -26 + 14 * Math.sin(2 * a) : 0, roar: free === 2 ? 0.45 + 0.35 * Math.sin(2 * a) : 0 };
    },
  };
}

// --- WALKING: his place in his step goes by the ground he covers (43.1 of his lengths to a unit of its clock) ----------------------------------------------
export const GROUND = 1.1 * TILE3;
const V = GROUND / CK;
/** How long a round of his walk is in its clock, and so in how many places of it he may halt (chained.gd halts him where that clock comes round to a whole number). */
export const CYCLE: Readonly<Record<Free, number>> = { 0: 2, 1: 3, 2: 4 };
const STANCE: Readonly<Record<Free, number>> = { 0: 0.64, 1: 0.55, 2: 0.36 };
/** A foot at a place in its own round (0: it comes down): its spot, its heel, how high it is. */
function step(free: Free, p0: number, home: Plant): { p: Plant; lift: number } {
  const p = ((p0 % 1) + 1) % 1, st = STANCE[free], C = CYCLE[free] * V, half = (st * C) / 2, mid = home.at[0] * 0.3 + [1, 3, 4][free];
  const narrow = home.at[1] * [1, 0.95, 0.72][free];
  if (p < st) {
    const k = p / st, off = ramp(k, 0.62, 1);
    return { p: { ...home, at: [mid + half - C * p, narrow], pitch: off * [26, 34, 48][free] - 9 * (1 - ramp(k, 0, 0.16)), on: 'toe' }, lift: 0 };
  }
  const k = (p - st) / (1 - st), e = smooth(k);
  const high = [6, 11, 25][free];
  return { p: { ...home, at: [mid - half + 2 * half * e, narrow], pitch: [26, 34, 48][free] * (1 - ramp(k, 0.25, 0.75)) + (free === 2 ? 26 * Math.sin(Math.PI * clamp(k * 1.6)) : 0) - 9 * ramp(k, 0.7, 1), on: 'toe' }, lift: high * Math.sin(Math.PI * k ** 0.8) };
}
/** Where in the haul he is: 0 as the ball has just come, 1 as it is about to. */
const haulAt = (u: number): number => ((((u - 0.32) * 2) % 1) + 1) % 1;
const pullAt = (u: number): number => { const q = haulAt(u); return q < 0.16 ? 1 - smooth(q / 0.16) : smooth((q - 0.4) / 0.55); };
const came = (u: number): number => { const q = haulAt(u); return ramp(q, 0.02, 0.12) * (1 - ramp(q, 0.14, 0.4)); };
/** The ball behind him as he walks: it lies, falls back from him, and is jerked after him. */
const dragged = (free: Free, g: number): V3 => { const q = haulAt(g / CYCLE[free]), far = [27, 34, 0][free], k = q < 0.16 ? smooth(q / 0.16) : 1 - (q - 0.16) / 0.84; return [BALL_HOME[0] - far * 0.62 + far * k, BALL_HOME[1], BALL_HOME[2] + (q < 0.16 ? 3.2 * Math.sin((q / 0.16) * Math.PI) : 0)]; };
export function walkAt(free: Free, g: number): Posed {
  const R = CA_REST[free], u = g / CYCLE[free], a = u * TAU;
  const r = step(free, u, R0), l = step(free, u + 0.5, L0);
  const ft = feetAt(l.p, r.p, l.lift, r.lift);
  const c1 = Math.cos(a), s1 = Math.sin(a), c2 = Math.cos(2 * a), s2 = Math.sin(2 * a);
  if (free === 0) {
    // (the ball is what he hauls: his whole back goes down into the pull, twice a round, till it comes, and jerks after him)
    const pull = pullAt(u), go = came(u);
    return { ...R, ...ft, px: R.px + 5 - 5 * pull + 3 * go, py: -3.4 * s1, pz: R.pz - 1 - 1.6 * c2 - 5 * pull, yaw: R.yaw + 6 * c1, twist: R.twist - 7 * c1, pitch: R.pitch + 6 + 10 * pull, bend: R.bend + 2 + 8 * pull, roll: 4 * s1, side: 3 * s1, hunch: (R.hunch as number) + 6 * pull, faceUp: R.faceUp + 2 + 6 * go, faceTurn: R.faceTurn - 4 * c1, rhx: R.rhx - 5 * c1, rhz: R.rhz + 12 + 5 * pull } as Posed;
  }
  if (free === 1) {
    return { ...R, ...ft, px: 3, py: -3 * s1, pz: R.pz - 1 - 3 * c2, yaw: 9 * c1, twist: -13 * c1, pitch: 25 + 3 * c2, bend: 22 + 3 * s2, roll: 4 * s1, side: 3 * s1, hunch: 10, faceUp: 6 - 3 * c2, faceTurn: -4 * c1, faceTilt: 5 * s1, lhx: 26 + 14 * c1, lhy: 20 + 6 * s1, lhz: -2 + 14 * Math.sin(a + 0.8), rhx: -10 - 13 * c1, rhy: -12, rhz: HANG * 0.93 } as Posed;
  }
  // (he RUNS: off the floor between one foot and the other, his left arm flung, the right hung back by the long chain that drags after him)
  return { ...R, ...ft, px: 4, py: -2 * s1, pz: -12 + 6.5 * Math.cos(2 * a - 0.9 * Math.PI - 0.72 * Math.PI), yaw: 11 * c1, twist: -26 * c1, gale: 0.3, shrug: 0.5, pitch: 17 + 2 * c2, bend: 12, roll: 2 * s1, side: 2 * s1, hunch: 0, faceUp: 4, faceTurn: 0, lhIn: 1, lhx: 4 + 40 * c1, lhy: 17 - 4 * c1, lhz: -32 + 24 * Math.max(0, c1) + 6 * Math.max(0, -c1), rhIn: 1, rhx: -13 - 12 * c1, rhy: -16 - 3 * c1, rhz: -64 + 3 * Math.max(0, -c1), le: 0, re: 0 } as Posed;
}
/** Every number of two poses mixed (hands measured from the same things in both of a state's stand and walk, or worked out). */
export function mixed(a: Posed, b: Posed, k: number): Posed {
  const out: Record<string, unknown> = { ...a };
  for (const [key, v] of Object.entries(b)) if (typeof v === 'number' && !key.endsWith('In')) out[key] = mixn((a as unknown as Record<string, number>)[key] ?? 0, v, k);
  if (a.lhIn !== b.lhIn || a.rhIn !== b.rhIn) {
    const sa = solve(B, a), sb = solve(B, b), l = lerp3(sub(sa.handL, sa.shoulderL), sub(sb.handL, sb.shoulderL), k), r = lerp3(sub(sa.handR, sa.shoulderR), sub(sb.handR, sb.shoulderR), k);
    Object.assign(out, { lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2] });
  }
  return out as unknown as Posed;
}
const GO = 0.389;
function walkX(free: Free) { return (t: number): Partial<CoExtra> => ({ eyes: [1, 1.3, 1.8][free], curlL: free === 0 ? 0.8 : free === 1 ? 0.2 + 0.15 * Math.sin(t * 5) : 0.85, curlR: free === 0 ? 0.5 : 0.9, wristL: free === 1 ? -20 : 0, roar: free === 2 ? 0.5 : 0 }); }
const walkOf = (free: Free): CaMove => { const fps = [10, 8, 7.5][free]; return { list: 'walk', long: CYCLE[free], fps, n: CYCLE[free] * fps, loop: true, ground: GROUND, pose: (t) => walkAt(free, t), x: walkX(free), ...(free < 2 ? { ball: (t: number) => dragged(free, t) } : {}) }; };
const N_GO = 7, F_GO = 18, GO_AS = (i: number): number => (i === 5 ? 4 : i);
export const setOffOf = (free: Free): CaMove => ({ list: 'setOff', long: GO, fps: F_GO, n: N_GO, as: GO_AS, ground: GROUND, openEnd: true, x: walkX(free), ...(free < 2 ? { ball: (t: number) => lerp3(BALL_HOME, dragged(free, t - GO + CYCLE[free]), smooth(t / GO)) } : {}), pose: (t) => { const k = t / GO, a = { ...CA_REST[free], ...REST_OF[free] } as Posed; const q = mixed(a, walkAt(free, t - GO + CYCLE[free]), smooth(k)); q.pitch += 4 * Math.sin(Math.PI * k); q.pz -= 2 * Math.sin(Math.PI * k); return q; } });
/** Halting from his walk where its clock stands at the whole number `j`. */
export const haltOf = (free: Free, j: number): CaMove => ({ list: j ? `halt${j}` : 'halt', long: GO, fps: F_GO, n: N_GO, as: GO_AS, ground: GROUND, x: walkX(free), ...(free < 2 ? { ball: (t: number) => lerp3(dragged(free, j + t), BALL_HOME, smooth(t / GO)) } : {}), pose: (t) => { const k = t / GO, z = { ...CA_REST[free], ...REST_OF[free] } as Posed; const q = mixed(walkAt(free, j + t), z, smooth(k)); q.pitch -= (free === 2 ? 9 : 4) * Math.sin(Math.PI * k); q.lfz += 2.5 * Math.sin(Math.PI * k); q.rfz += 2.5 * Math.sin(Math.PI * k); return q; } });

// --- STRUCK: thrown to the end of his own chain, and jerked back; the iron swings on -------------------------------------------------------------------------
export function reelOf(free: Free): CaMove {
  const R = CA_REST[free], g = [1, 1.15, 1.25][free];
  const back: P = { ...R, gale: 0, shrug: 0, px: R.px - 11 * g, pz: R.pz + 2, pitch: R.pitch - 17 * g, bend: R.bend - 20 * g, hunch: (R.hunch as number) * 0.3, twist: R.twist + 20 * g, side: R.side - 7, faceUp: 24, faceTilt: 16, faceTurn: 16, lhIn: 1, lhx: 4, lhy: 24, lhz: -30, rhIn: 1, rhx: -8, rhy: -24, rhz: -34, le: 0, re: 0 };
  const yank: P = { ...R, px: R.px + 2, pz: R.pz - 3, pitch: R.pitch + 8, bend: R.bend + 10, twist: R.twist - 6, faceUp: R.faceUp - 6 };
  const keys: Key3[] = [{ at: 0, pose: R }, { at: 2 / 30, pose: back, ease: 'out' }, { at: 4.5 / 30, pose: { ...back, px: R.px - 12 * g }, ease: 'lin' }, { at: 6.5 / 30, pose: yank, ease: 'io' }, { at: 0.3, pose: R, ease: 'io' }];
  return { list: 'reel', long: 0.3, fps: 30, n: 10, as: (i) => (i === 3 ? 2 : i === 5 ? 4 : i === 8 ? 7 : i), pose: (t) => ({ ...bonesAt(keys, R, t), ...REST_OF[free] }), x: (t) => ({ eyes: 1 - 0.7 * ramp(t, 0, 0.05) * (1 - ramp(t, 0.15, 0.28)), curlL: 0.1, curlR: 0.15, roar: 0.7 * (1 - ramp(t, 0.1, 0.3)) }) };
}

// --- HIS OWN FOUR ---------------------------------------------------------------------------------------------------------------------------------------------
const OLD = chainedActionMob(0);
type Keyed = { keys: readonly Key3[]; feet: (t: number) => P };
export const from = (free: Free, k: Keyed, long: number, bow?: (t: number) => number): ((t: number) => Posed) => {
  const keys = k.keys.map((q) => ({ ...q, pose: thrown(free, q.pose, bow?.(q.at) ?? 1), as: undefined }) as Key3);
  const feet = handed(free, free, long, k.feet);
  return (t) => ({ ...bonesAt(keys, CA_REST[free], t), ...feet(t) });
};
const track = (t: number, pts: readonly (readonly [number, number])[]): number => { let i = 1; while (i < pts.length - 1 && t > f(pts[i][0])) i++; const [a, x] = pts[i - 1], [b, y] = pts[i]; return mixn(x, y, clamp((t * 30 - a) / (b - a))); };
export function lashOf(free: Free): CaMove {
  const old = OLD.attack;
  // (the finisher: his arms out along the floor before him, a rail of chain from each; of one chain, both hands on it)
  const w = free === 0 ? 12 : 4, far = B.shoulderHalf;
  // (the forehand and the backhand go ACROSS: his arm swung flat round him from the hips, all his length behind it)
  const swing = (p: P, r: readonly [number, number, number], yaw: number, twist: number, more: P = {}): P => ({ ...p, yaw, twist, side: 0, roll: 0, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re: 0, le: 0, ...more });
  const keys = old.motion.keys.map((q) => {
    const n = Math.round(q.at * 30), p = q.pose;
    if (n === 24) return { ...q, pose: swing(p, [-26, -34, 10], -34, -40, { px: 2, pitch: 6, bend: 4 }) };
    if (n === 25) return { ...q, pose: swing(p, [18, -56, 2], -10, -20, { px: 8, pitch: 14, bend: 12 }) };
    if (n === 26) return { ...q, pose: swing(p, [60, -4, -12], 16, 20, { px: 18, pz: -16, pitch: 24, bend: 26 }) };
    if (n === 32) return { ...q, pose: swing(p, [18, 50, -22], 34, 40, { px: 22, pz: -20, pitch: 28, bend: 34, faceTurn: 6 }) };
    if (n === 50) return { ...q, pose: swing(p, [-4, 40, 16], 26, 38, { pitch: 6, bend: 6 }) };
    if (n === 51) return { ...q, pose: swing(p, [44, 38, 2], 8, 14, { pitch: 14, bend: 14 }) };
    if (n === 52) return { ...q, pose: swing(p, [60, -16, -12], -20, -20, { px: 28, pz: -16, pitch: 24, bend: 28 }) };
    if (n === 58) return { ...q, pose: swing(p, [-2, -60, -12], -38, -42, { px: 30, pz: -20, pitch: 28, bend: 32, faceTurn: -4 }) };
    if (q.at < f(87) - 1e-6 || q.at > f(101)) return q;
    const down = q.at > f(87.5), z = { ...q.pose, lhIn: 1, rhIn: 1, lhy: w - far, rhy: far - w } as P;
    return { ...q, pose: K.coElbows(down ? { ...z, pz: -30, px: 46, pitch: 38, bend: 40, lhx: 54, rhx: 54, lhz: -34, rhz: -34, faceUp: 0 } : z, [-0.2, 0.9, 0.3], [-0.2, -0.9, 0.3]) };
  });
  const H = LASH_HITS, lag = (t: number): number => clamp(bonesAt(old.motion.keys, CO_REST, Math.max(0, t - 0.2)).px - CO_REST.px, 0, LASH_TRAVEL) * CK;
  return {
    list: 'attack', long: LASH_LONG, fps: 30, n: 109, shift: LASH_TRAVEL * CK, pose: from(free, { keys, feet: old.feet! }, LASH_LONG),
    x: (t) => ({ eyes: eyesOf(1, [f(9), f(18), H[0]], [f(38), f(46), H[1]], [f(60), f(74), H[2]])(t), curlL: t > f(60) ? 1 : 0.6, curlR: 1, roar: 0.9 * ramp(t, f(84), f(87)) * (1 - ramp(t, f(98), f(106))) }),
    ball: (t) => [BALL_HOME[0] + (t > LASH_LONG - 0.25 ? LASH_TRAVEL * CK : lag(t)), BALL_HOME[1], BALL_HOME[2]],
    aim: (name, t) => {
      const n = t * 30;
      if (name === 'R' && n > 24.4 && n < 29) return { az: track(t, [[24.4, -125], [25, -80], [26, 0], [27, 42], [29, 75]]), k: 0.09 * (1 - ramp(n, 27, 29)) };
      if (name === 'R' && n > 50.4 && n < 55) return { az: track(t, [[50.4, 125], [51, 85], [52, 0], [53, -45], [55, -80]]), k: 0.09 * (1 - ramp(n, 53, 55)) };
      if ((name === 'R' || name === 'L') && n > 86.2 && n < 96) return n < 87.6 ? { ahead: true, el: track(t, [[86, 165], [87, 85], [87.6, 35]]), k: 0.09 } : { ahead: true, floor: true, k: 0.1 * (1 - ramp(n, 90, 96)) };
      return null;
    },
    ghosts: (t) => H.some((h) => t > h - f(2) - 1e-6 && t <= h + f(1) + 1e-6) ? [1 / 120, 2 / 120] : [],
    // (its clock runs half as fast again: one in three of the quick ones is not missed, but for the blows' own)
    as: ((p) => (i: number) => (i === 24 || i === 50 || i === 86 || i === 90 ? i - 1 : p(i)))(paced([23, 28, 1], [49, 54, 1], [85, 91, 1])),
  };
}
function whirlOf(free: Free): CaMove {
  const old = OLD.more!.whirl, W0 = K.whirlW0, slow = WHIRL_STILL - 0.33;
  const keys: Key3[] = old.motion.keys.map((q) => {
    const t = q.at, p = q.pose;
    if (t > WHIRL_SPIN + 1e-6 && t <= WHIRL_STILL + 1e-6) {
      // (A HAMMER THROWER: leant back against the pull, both arms straight out before him, the chains flat out on the end of them)
      const yaw = W0 + whirlTurned(t), g = smooth((t - WHIRL_SPIN) / 0.15), u = smooth((t - slow) / (WHIRL_STILL - slow)), sp = free === 0 ? 13 : 3;
      const own: P = { ...p, yaw, twist: 0, ...leaning(yaw, mixn(-13, -4, u), mixn(-9, -10, u), 0), faceTurn: yaw, faceUp: mixn(6, 18, u), pz: mixn(-17, -7, u), lhIn: 0, rhIn: 0, lhx: mixn(56, -4, u), rhx: mixn(56, -4, u), lhy: mixn(sp - B.shoulderHalf, 14, u), rhy: mixn(B.shoulderHalf - sp, -14, u), lhz: mixn(-2, 58, u), rhz: mixn(-2, 58, u), le: 0, re: 0 };
      return { ...q, as: undefined, pose: g < 1 ? K.between(p, own, g) : own };
    }
    const F = 82;
    if (t < f(F - 7)) return q;
    if (t <= f(F) + 1e-6) { const up = (p.yaw as number); return { ...q, pose: { ...p, ...leaning(up, -8, t > f(F - 0.5) ? -22 : -16, 0), lhIn: 1, rhIn: 1, lhx: -8, rhx: -8, lhy: 16, rhy: -16, lhz: 56, rhz: 56, le: 0, re: 0 } }; }
    if (t >= f(F + 19)) return q;
    // (THE WHEEL OF CHAIN COMES DOWN ROUND HIM: both arms torn down and out, he drops under them on bent legs, his face thrown up at you)
    const yaw = p.yaw as number, over = t < f(F + 1.5);
    return { ...q, pose: { ...p, px: 2, pz: over ? -14 : t < f(F + 3) ? -38 : t < f(F + 10) ? -42 : -34, ...leaning(yaw, over ? 4 : 17, over ? 2 : 20, 0), faceUp: over ? 10 : 20, lhIn: 1, rhIn: 1, lhx: over ? 22 : 15, rhx: over ? 22 : 15, lhy: over ? 34 : 36, rhy: over ? -34 : -36, lhz: over ? 34 : -40, rhz: over ? 34 : -40, le: 0, re: 0 } };
  });
  const turned = (t: number): number => bonesAt(keys, CO_REST, Math.max(0, t - 0.18)).yaw - CO_REST.yaw;
  return {
    list: 'whirl', long: WHIRL_LONG, fps: 30, n: 103, pose: from(free, { keys, feet: old.feet! }, WHIRL_LONG, (t) => (t > WHIRL_SPIN && t < f(94) ? 0 : 1)),
    x: (t) => ({ eyes: eyesOf(1, [f(9), f(20), WHIRL_STILL], [WHIRL_STILL - 0.1, WHIRL_STILL, WHIRL_HIT + 0.3])(t), curlL: 1, curlR: 1, roar: 0.4 * ramp(t, 1, 1.2) + 0.6 * ramp(t, f(80), f(84)) - ramp(t, f(94), f(100)) }),
    ball: (t) => { const q = about([BALL_HOME[0] * 1.15, BALL_HOME[1] * 1.15, 0], [0, 0, 1], turned(t)); return [q[0], q[1], BALL_HOME[2]]; },
    ghosts: (t) => t > WHIRL_SPIN + 0.08 && t < WHIRL_STILL - 0.04 ? [3 / 120, 7 / 120, 11 / 120] : t > f(82) && t < f(85.5) ? [1 / 120, 3 / 120, 5 / 120] : [],
    aim: (name, t) => { const n = t * 30, sg = name === 'R' ? -1 : 1; if ((name !== 'R' && name !== 'L') || n < 82.4 || n > 90) return null; return n < 83.5 ? { az: 48 * sg, el: track(t, [[82.4, 100], [83.5, 50]]), k: 0.08 } : { az: 48 * sg, floor: true, k: 0.1 * (1 - ramp(n, 85, 90)) }; },
    // (fifteen pictures of the spin are two turns: its first nine come round again)
    as: (i) => (i >= 36 && i <= 44 ? i + 15 : (i >= 30 && i <= 59) || (i >= 81 && i <= 87) ? i : i - (i % 2)),
  };
}
function hookOf(free: Free): CaMove {
  const old = OLD.more!.hook;
  // (hand over hand, his back bent like a rower's: out over his toes, and back with all of him)
  const row = (r: number, l: number, back: number): P => K.coElbows({ pz: mixn(-15, -27, back), px: mixn(14, -10, back), yaw: mixn(8, -10, back), pitch: mixn(38, -16, back), bend: mixn(34, -10, back), twist: mixn(10, -8, back), roll: 0, side: 0, faceTurn: 0, faceUp: 6, faceTilt: 0, lk: 26, rk: -24, rhIn: 1, rhx: r, rhy: 12, rhz: mixn(-34, -20, back), lhIn: 1, lhx: l, lhy: -12, lhz: mixn(-34, -20, back) }, [-0.5, 0.6, -0.5], [-0.5, -0.6, -0.5]);
  // THE BLOW THAT WAITS: with the cage. Reared back, his arms spread behind him; and his whole long trunk thrown forward and down
  const rear: P = { pz: -5, px: -9, yaw: -4, pitch: -17, roll: 0, twist: 0, bend: -24, side: 0, faceTurn: 0, faceUp: 74, faceTilt: 0, lk: 24, rk: -24, lhIn: 1, lhx: -24, lhy: 26, lhz: -30, rhIn: 1, rhx: -24, rhy: -26, rhz: -30, le: 0, re: 0 };
  const reared: P = { ...rear, pitch: -20, bend: -28, pz: -3, px: -11, lhx: -30, rhx: -30, lhz: -22, rhz: -22 };
  const go: P = { ...reared, px: 0, pitch: 0, bend: -32, faceUp: 60 };
  const over: P = { ...rear, pz: -16, px: 14, pitch: 48, bend: 10, faceUp: 0, lhx: -30, rhx: -30, lhy: 28, rhy: -28, lhz: 0, rhz: 0 };
  // (one straight slope from his hip to the crown of the cage, his right knee on the floor behind it: a ram)
  const down: P = { ...rear, pz: -38, px: 22, pitch: 104, bend: 6, faceUp: -62, lhx: -46, rhx: -46, lhy: 20, rhy: -20, lhz: 26, rhz: 26, rk: -8, rkUp: -72 };
  const keys: Key3[] = [
    ...old.motion.keys.filter((q) => q.at < f(57)),
    { at: f(58), pose: row(52, 30, 0), ease: 'in' }, { at: f(63), pose: row(20, 46, 1), ease: 'out' }, { at: f(68), pose: row(44, 52, 0.05), ease: 'io' }, { at: f(74), pose: row(22, 14, 1), ease: 'io' },
    { at: f(81), pose: rear, ease: 'out' }, { at: f(88.5), pose: reared, ease: 'io' }, { at: f(90), pose: go, ease: 'in' }, { at: f(91), pose: over, ease: 'lin' }, { at: f(92), pose: down, ease: 'lin' },
    { at: f(94), pose: { ...down, pz: -36, pitch: 101 }, ease: 'out' }, { at: f(100), pose: { ...down, pz: -38, lhz: 10, rhz: 10 }, ease: 'io' }, { at: f(111), pose: {}, ease: 'io' },
  ];
  const feet = footwork(B, {
    L: { start: L0, moves: [{ t0: f(45), t1: f(49), to: plantBy(L0, 14, 0), lift: 7 }, { t0: f(86), t1: f(91), to: plantBy(L0, 40, 2), lift: 9 }, { t0: f(101), t1: f(110), to: L0, lift: 6 }] },
    R: { start: R0, moves: [{ t0: f(46), t1: f(49), to: { ...R0, pitch: 14 } }, { t0: f(54), t1: f(58), to: R0 }, { t0: f(89), t1: f(92), to: { ...plantBy(R0, -14, 0), pitch: 60 } }, { t0: f(100), t1: f(107), to: R0 }] },
  });
  return {
    list: 'hook', long: f(111), fps: 30, n: 112, pose: from(free, { keys, feet }, f(111), (t) => (t > f(77) && t < f(103) ? 0 : 1)),
    x: (t) => ({ eyes: eyesOf(1, [f(9), f(33), HOOK_LET], [f(77), f(85), HOOK_BLOW + 0.2])(t), curlL: t < f(54) ? 0.1 : 0.95, curlR: 1, roar: 0.8 * ramp(t, f(78), f(84)) * (1 - ramp(t, f(98), f(106))) }),
    hold: (name, s, t) => (name === 'R' && t >= HOOK_LET - 1e-6 && t < HOOK_BACK ? 'out' : undefined),
    back: (_n, s) => K.hookBack(unscaled(s)).map((p) => mul(p, CK)),
    ghosts: (t) => (t > f(47) && t < f(49) ? [1 / 60, 2 / 60, 3 / 60] : []),
    as: paced([9, 28, 2], [46, 50, 1], [57, 76, 2], [89, 94, 1]),
  };
}
export const unscaled = (s: Skeleton): Skeleton => { const o: Record<string, unknown> = {}; for (const [k, v] of Object.entries(s)) o[k] = Array.isArray(v) && typeof v[0] === 'number' && !['point', 'across', 'poleL', 'poleR'].includes(k) ? mul(v as unknown as V3, 1 / CK) : v; return o as unknown as Skeleton; };

// --- THE BALL: hauled in by its chain, swung once low round behind him, over his head, HELD; whipped down ---------------------------------------------------------
const br = BALL_R / CK;
export const BALL_HOME: V3 = [-34 * CK, 18 * CK, BALL_R];
const BP: readonly [number, V3][] = [
  [0.2, [-34, 18, br]], [0.42, [-20, 34, br]], [0.55, [-19, 35, br]], [0.78, [10, 42, br]], [0.88, [16, 42, br]], [0.98, [36, 20, br + 4]], [1.08, [28, -34, br + 7]], [1.19, [-18, -46, br + 18]], [1.3, [-46, -8, 62]], [1.4, [-30, 0, 122]], [f(45), [-6, 0, 153]],
  [f(57), [-6, 0, 154]], [f(63), [-24, 0, 146]], [f(66), [-25, 0, 145]], [f(67), [-20, 0, 151]], [f(68), [28, 0, 142]], [f(69), [52, 0, 86]],
];
function pathAt(t: number): V3 {
  if (t <= BP[0][0]) return BP[0][1];
  for (let i = 1; i < BP.length; i++) if (t <= BP[i][0]) {
    const [t0, p1] = BP[i - 1], [t1, p2] = BP[i], u = (t - t0) / (t1 - t0);
    if (t0 >= f(45) || t1 <= 0.88) return lerp3(p1, p2, t0 >= f(66) ? u : smooth(u));
    const p0 = BP[Math.max(0, i - 2)][1], p3 = BP[Math.min(BP.length - 1, i + 1)][1];
    const q = [0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u ** 3));
    return [q[0], q[1], Math.max(br, q[2])];
  }
  return BP[BP.length - 1][1];
}
function ballOf(free: Free): CaMove {
  const body: Key3[] = [
    { at: 0, pose: {} },
    { at: 0.18, pose: { pz: -16, px: -6, yaw: 44, pitch: 20, bend: 26, twist: 24, faceTurn: 96, faceUp: -6, roll: -8 }, ease: 'io' }, { at: 0.42, pose: { pz: -20, px: 6, yaw: 34, pitch: 2, bend: 4, twist: 10, faceTurn: 86, faceUp: -8, roll: 14 }, ease: 'io' },
    { at: 0.55, pose: { pz: -16, px: -2, yaw: 50, pitch: 22, bend: 24, twist: 22, faceTurn: 84, faceUp: -8, roll: -6 }, ease: 'io' }, { at: 0.78, pose: { pz: -22, px: 2, yaw: 30, pitch: 10, bend: 10, twist: 14, faceTurn: 60, faceUp: -10, roll: 10 }, ease: 'io' },
    { at: 0.9, pose: { pz: -26, px: -2, yaw: 24, pitch: 22, bend: 24, twist: 16, faceTurn: 40, faceUp: -4, roll: 0 }, ease: 'io' },
    { at: 1.0, pose: { pz: -20, px: -4, yaw: -4, pitch: 0, bend: 6, twist: -10, faceTurn: 8, faceUp: 4 }, ease: 'lin' }, { at: 1.1, pose: { pz: -20, px: -2, py: 6, yaw: -34, pitch: 6, bend: 6, twist: -34, side: -10, faceTurn: -6, faceUp: 6 }, ease: 'lin' },
    { at: 1.2, pose: { pz: -20, px: 6, py: 6, yaw: -46, pitch: 14, bend: 10, twist: -44, side: 8, faceTurn: -4, faceUp: 6 }, ease: 'lin' }, { at: 1.32, pose: { pz: -14, px: 6, yaw: -20, pitch: 4, bend: -14, twist: -14, faceTurn: 0, faceUp: 12 }, ease: 'lin' },
    { at: f(45), pose: { pz: -5, px: -4, yaw: -4, pitch: -8, bend: -20, twist: -2, faceTurn: 0, faceUp: 22, roll: 0 }, ease: 'out' }, { at: f(57), pose: { pz: -4, px: -4, yaw: -4, pitch: -9, bend: -21, twist: -2, faceTurn: 0, faceUp: 22, roll: 0 }, ease: 'io' },
    { at: f(63), pose: { pz: -9, px: -9, yaw: -4, pitch: -14, bend: -26, twist: -2, faceTurn: 0, faceUp: 24, roll: 0 }, ease: 'io' }, { at: f(66), pose: { pz: -10, px: -9, yaw: -4, pitch: -14, bend: -27, twist: -2, faceTurn: 0, faceUp: 24 }, ease: 'io' },
    { at: f(67), pose: { pz: -8, px: 0, yaw: -4, pitch: -2, bend: -32, twist: -2, faceTurn: 0, faceUp: 22 }, ease: 'in' }, { at: f(68), pose: { pz: -10, px: 9, yaw: -2, pitch: 14, bend: 0, twist: 0, faceTurn: 0, faceUp: 10 }, ease: 'lin' },
    { at: f(69), pose: { pz: -19, px: 16, yaw: 4, pitch: 36, bend: 36, twist: 4, faceTurn: 0, faceUp: 4 }, ease: 'lin' }, { at: f(75), pose: { pz: -26, px: 20, yaw: 6, pitch: 46, bend: 46, twist: 6, faceTurn: 0, faceUp: 2 }, ease: 'out' },
  ];
  const old = OLD.more!.ball, H0 = f(79);
  const row = (r: number, l: number, back: number): P => K.coElbows({ pz: mixn(-15, -28, back), px: mixn(14, -10, back), yaw: mixn(8, -10, back), pitch: mixn(38, -18, back), bend: mixn(34, -12, back), twist: mixn(8, -8, back), roll: 0, side: 0, faceTurn: 0, faceUp: 6, faceTilt: 0, lk: 26, rk: -24, rhIn: 1, rhx: r, rhy: 12, rhz: mixn(-34, -18, back), lhIn: 1, lhx: l, lhy: -12, lhz: mixn(-34, -18, back) }, [-0.5, 0.6, -0.5], [-0.5, -0.6, -0.5]);
  const after: Key3[] = [
    { at: f(75), pose: K.coElbows({ pz: -26, px: 20, yaw: 6, pitch: 46, bend: 46, twist: 6, faceTurn: 0, faceUp: 2, rhIn: 1, rhx: 34, rhy: 4, rhz: -46, lhIn: 1, lhx: 34, lhy: -4, lhz: -46 }, [-0.5, 0.4, -0.75], [-0.5, -0.4, -0.75]) },
    { at: H0, pose: row(52, 34, 0), ease: 'io' }, { at: H0 + 0.18, pose: row(22, 48, 1), ease: 'out' }, { at: H0 + 0.38, pose: row(46, 52, 0.1), ease: 'io' }, { at: H0 + 0.56, pose: row(22, 46, 0.95), ease: 'io' }, { at: H0 + 0.62, pose: row(40, 48, 0.4), ease: 'io' }, { at: BALL_BACK - 0.02, pose: row(20, 18, 0.9), ease: 'io' },
    ...old.motion.keys.filter((q) => q.at > BALL_BACK + 0.1),
  ];
  const kb = body.map((q) => ({ ...q, pose: thrown(free, q.pose, q.at > 1.2 ? 0 : 1) })), ka = after.map((q) => ({ ...q, pose: thrown(free, q.pose) }));
  const feet = footwork(B, {
    L: { start: L0, moves: [{ t0: 0.08, t1: 0.24, to: plantBy(L0, -2, 5, 26), lift: 5 }, { t0: 0.86, t1: 1.02, to: plantBy(L0, 2, 3, 0), lift: 5 }, { t0: f(64), t1: BALL_LET, to: plantBy(L0, 26, 2), lift: 9 }, { t0: BALL_BACK + 0.5, t1: BALL_BACK + 0.78, to: L0, lift: 6 }] },
    R: { start: R0, moves: [{ t0: 0.28, t1: 0.42, to: plantBy(R0, -3, -3, 30), lift: 4 }, { t0: 1.02, t1: 1.16, to: plantBy(R0, -2, -4, 0), lift: 5 }, { t0: f(66), t1: BALL_LET, to: { ...plantBy(R0, -2, -4, 0), pitch: 26 } }, { t0: BALL_LET + 0.24, t1: BALL_LET + 0.4, to: plantBy(R0, -2, -4, 0) }, { t0: BALL_BACK + 0.2, t1: BALL_BACK + 0.4, to: R0, lift: 4 }] },
  });
  const drag = K.ballDrag;
  const at = (t: number): V3 | null => {
    if (t < BALL_LET - 1e-6) return pathAt(t);
    if (t < BALL_BACK) return null;
    const u = smooth((t - BALL_BACK) / 0.55) * (drag.length - 1), i = Math.min(drag.length - 2, Math.floor(u)), p = lerp3(drag[i], drag[i + 1], u - i);
    return [p[0], p[1], br];
  };
  const pose = (t: number): Posed => {
    if (t > BALL_LET + 1e-6) {
      const q = { ...bonesAt(ka, CA_REST[free], Math.max(t, f(75))), ...feet(t) };
      if (t >= f(75)) return q;
      // (on down after it, his empty hands with him)
      const k = (t - BALL_LET) / (f(75) - BALL_LET), a = pose(BALL_LET - 1e-6);
      return { ...mixed(a, { ...bonesAt(ka, CA_REST[free], f(75)) }, 1 - (1 - k) ** 2), ...feet(t) };
    }
    const q = { ...bonesAt(kb, CA_REST[free], t), ...feet(t) } as Posed;
    q.pz += shiver(t, 0.6, 2) * held(f(44), f(66))(t);
    const s = solve(B, q), c = pathAt(t), mid = lerp3(s.shoulderL, s.shoulderR, 0.5), w = norm(sub(c, mid)), d = len(sub(c, mid));
    // (his hands: hand over hand on its chain; then both fists on it close by the staple; then flat on its two sides)
    const h1 = Math.min(50, d - 20), swap = 0.5 + 0.5 * Math.cos(t * TAU / 0.36);
    const hl1 = add(mid, mul(w, h1 * (0.55 + 0.45 * swap))), hr1 = add(mid, mul(w, h1 * (1 - 0.45 * swap)));
    const g = Math.min(57, d - br - 4), sd = norm(cross(w, [0.1, 0.1, 1]), s.chest[1]), hl2 = add(add(mid, mul(w, g)), mul(sd, -1.5)), hr2 = add(add(mid, mul(w, g - 5)), mul(sd, 1.5));
    const cl = s.chest[1], under: V3 = add(c, [0, 0, -4.5]), hl3 = add(under, mul(cl, br + 0.6)), hr3 = add(under, mul(cl, -br - 0.6));
    const k2 = ramp(t, 0.72, 0.88), k3 = ramp(t, 1.3, f(45)), k0 = ramp(t, 0.04, 0.2);
    let hl = lerp3(lerp3(hl1, hl2, k2), hl3, k3), hr = lerp3(lerp3(hr1, hr2, k2), hr3, k3);
    if (k0 < 1) { const r = solve(B, { ...CA_REST[free], ...REST_OF[free] } as Posed); hl = lerp3(r.handL, hl, k0); hr = lerp3(r.handR, hr, k0); }
    return { ...q, lhIn: 2, lhx: hl[0], lhy: hl[1], lhz: hl[2], rhIn: 2, rhx: hr[0], rhy: hr[1], rhz: hr[2], le: 0, re: 0, lh2: undefined, rh2: undefined, from: undefined, to: undefined } as Posed;
  };
  return {
    list: 'ball', long: BALL_BACK + 0.85, fps: 30, n: 135, pose,
    x: (t) => ({ eyes: eyesOf(1, [1.0, 1.45, BALL_LET + 0.1])(t), curlL: t > 1.45 && t < f(75) ? 0.25 : 0.95, curlR: t > 1.45 && t < f(75) ? 0.25 : 0.95, roar: 0.9 * ramp(t, 1.4, 1.6) * (1 - ramp(t, 2.6, 2.9)) }),
    ball: (t) => { const p = at(t); return p ? mul(p, CK) : null; },
    hold: (name, s, t) => {
      if (name !== 'ball') return undefined;
      const p = at(t);
      if (!p) return 'out';
      const c = mul(p, CK), hands = lerp3(s.handL, s.handR, 0.5), ends: (readonly [number, V3])[] = [];
      const grip = t > 0.2 && t < 1.38, haul = t >= BALL_BACK && t < BALL_BACK + 0.3;
      if (grip || haul) ends.push([N_BALL - Math.max(1, Math.round((len(sub(c, hands)) - BALL_R) / (BALL_CHAIN / N_BALL))), hands]);
      ends.push([N_BALL, add(c, mul(norm(sub(grip || haul ? hands : collarRing(s), c)), BALL_R))]);
      return { from: collarRing(s), held: ends };
    },
    back: (_n, s) => [collarRing(s), lerp3(s.handL, s.handR, 0.5), mul(drag[0], CK)],
    as: (i) => (i >= 66 && i <= 70 ? i : i >= 25 && i < 46 ? i - ((i - 25) % 2) : i - (i % 4)),
  };
}

/** WHEN A CHAIN GOES, in the picture's clock: he strains at it for a whole second first (chained.gd BREAK_LATER has the game wait as long). */
export const SNAP_AT = 1.5;
const LATER = SNAP_AT - 0.8;
/** A breaking as it is keyed (its strain a third of a second), with the strain drawn out: 0.46 to 0.8 of it takes from 0.46 to SNAP_AT. */
function strained(m: CaMove, chain: string, to: number): CaMove {
  const q = (t: number): number => (t < 0.46 ? t : t < SNAP_AT - 1e-9 ? Math.min(0.8 - 1e-6, 0.46 + ((t - 0.46) * 0.34) / (SNAP_AT - 0.46)) : t - LATER), k = (t: number): number => ramp(t, 0.5, SNAP_AT - 0.05) * (t < SNAP_AT ? 1 : 0);
  return {
    ...m, long: m.long + LATER, n: m.n + Math.round(LATER * m.fps), snap: SNAP_AT,
    // (he shakes with it, more and more)
    pose: (t) => { const p = { ...m.pose(q(t)) } as Posed, g = k(t); if (g > 0) { p.pz += shiver(t, 1.5 * g, 3); p.pitch += shiver(t, 2.2 * g, 1); p.twist += shiver(t, 1.8 * g, 5); } return p; },
    x: (t) => m.x(q(t)), hold: (n, s, t) => m.hold?.(n, s, q(t)), ...(m.ball ? { ball: (t: number, s: Skeleton) => m.ball!(q(t), s) } : {}),
    // (its links go white one after the other, from where it is held fast up to him)
    hot: (n, t) => (n === chain && t < SNAP_AT ? [t > 0.5 ? 1.75 : 0, mixn(to, -0.05, ramp(t, 0.5, SNAP_AT - 0.08)), to] : m.hot!(n, q(t))),
    // (and what is left of it on his wrist whips round him)
    aim: (n, t) => (n === 'stubL' && t >= SNAP_AT && t < SNAP_AT + 0.42 ? { az: 100 + 470 * smooth((t - SNAP_AT) / 0.42), el: 12, k: 0.05 * (1 - ramp(t, SNAP_AT + 0.3, SNAP_AT + 0.42)) } : null),
    ghosts: (t) => (t > SNAP_AT + 0.02 && t < SNAP_AT + 0.34 ? [1 / 120, 2 / 120] : []),
    as: (i) => { const s0 = Math.round(SNAP_AT * m.fps); return i >= s0 - 1 && i <= s0 + 6 ? i : i - (i % 2); },
  };
}
// --- A CHAIN BREAKS ----------------------------------------------------------------------------------------------------------------------------------------------
/** He sets his foot on the chain of his left wrist and pulls until its links stretch and glow; it goes; the recoil throws him round. */
function breakLOf(): CaMove {
  const R = CA_REST[0], R1 = CA_REST[1], S = 0.8;
  const look: P = K.coElbows({ ...R, pz: -13, px: 3, yaw: 10, pitch: 26, bend: 30, twist: 8, faceTurn: 26, faceUp: -14, lhIn: 1, lhx: 18, lhy: 10, lhz: -52, rhIn: 1, rhx: 20, rhy: -4, rhz: -46 }, [-0.4, 0.7, -0.6], [-0.4, -0.7, -0.6]);
  const strain = (k: number): P => K.coElbows({ ...R, gale: 0.3 * (1 - k), hunch: 6, shrug: 0.3, pz: -16 - 4 * k, px: -4 - 12 * k, yaw: 8, pitch: 16 - 26 * k, bend: 20 - 28 * k, twist: 10 + 6 * k, side: -4, roll: 6 * k, faceTurn: 12, faceUp: 4 + 20 * k, lk: 30, rk: -30, lhIn: 1, lhx: 16 - 6 * k, lhy: 10, lhz: -44 + 34 * k, rhIn: 1, rhx: 24 - 8 * k, rhy: 16, rhz: -48 + 34 * k, pt: k }, [-0.5, 0.7, -0.2], [-0.5, -0.7, -0.2]);
  const flung: P = { ...R1, gale: 0, hunch: 0, pz: -10, px: -14, yaw: 58, pitch: -10, bend: -18, twist: 44, side: -10, faceTurn: 40, faceUp: 24, lhIn: 1, lhx: -20, lhy: 34, lhz: 34, rhIn: 1, rhx: 14, rhy: -20, rhz: -34, le: 0, re: 0, pt: 1 };
  const round: P = { ...flung, yaw: 96, twist: 30, pz: -16, px: -8, pitch: 6, bend: 0, side: 6, faceTurn: 90, lhx: -34, lhy: 24, lhz: 12 };
  const roar: P = { ...R1, gale: 0, hunch: 0, pz: -8, px: -2, yaw: 4, pitch: -8, bend: -16, twist: 12, side: -6, faceTurn: 0, faceUp: 26, lhIn: 1, lhx: 10, lhy: 26, lhz: 44, rhIn: 1, rhx: 4, rhy: -22, rhz: -44, le: 0, re: 0, pt: 1 };
  const keys: Key3[] = [
    { at: 0, pose: R }, { at: 0.24, pose: look, ease: 'io' }, { at: 0.34, pose: { ...look, pz: -10 }, ease: 'out' }, { at: 0.42, pose: { ...look, pz: -18, pitch: 30 }, ease: 'in' },
    { at: 0.54, pose: strain(0.45), ease: 'io' }, { at: 0.66, pose: strain(0.8), ease: 'io' }, { at: S - 0.01, pose: strain(1), ease: 'io' },
    { at: S + 0.07, pose: flung, ease: 'out' }, { at: S + 0.24, pose: round, ease: 'out' }, { at: 1.32, pose: roar, ease: 'io' }, { at: 1.62, pose: { ...roar, lhz: 40, bend: -19, faceUp: 24 }, ease: 'io' }, { at: 2.3, pose: R1, ease: 'io' },
  ];
  const foot = plantBy(L0, 13, -2);
  const feet = footwork(B, {
    L: { start: L0, moves: [{ t0: 0.24, t1: 0.42, to: foot, lift: 12 }, { t0: S + 0.02, t1: S + 0.2, to: plantBy(L0, -14, 8, 62), lift: 8 }, { t0: 1.12, t1: 1.32, to: L0, lift: 6 }] },
    R: { start: R0, moves: [{ t0: S + 0.12, t1: S + 0.3, to: plantBy(R0, 2, -4, 70), lift: 5 }, { t0: 1.06, t1: 1.24, to: R0, lift: 5 }] },
  });
  return {
    list: 'breakL', long: 2.3, fps: 30, n: 70, endFree: 1, pose: (t) => { const q = { ...bonesAt(keys, R, t), ...feet(t) }; q.lhz += shiver(t, 1.4, 1) * held(0.5, S)(t); q.pz += shiver(t, 0.8, 3) * held(0.5, S)(t); return q; },
    x: (t) => ({ eyes: 1 + ramp(t, 0.4, 0.7) - ramp(t, 1.7, 2.2), curlL: t < S ? 1 : 0.1, curlR: 1, roar: clamp(ramp(t, 0.4, 0.75) - ramp(t, 1.6, 2.1)) }),
    hold: (name, s, t) => {
      if (name !== 'L' || t < 0.42) return undefined;
      const p = lerp3(s.heelL, s.toeL, 0.62), under: V3 = [p[0], p[1], 1.4];
      if (t < S) return { from: cuffRing(s, 'L'), held: [[11, under]] };
      return { from: null, held: [] };
    },
    hot: (name, t) => (name === 'L' ? [t < S ? 1.15 * ramp(t, 0.46, 0.76) : 1 - ramp(t, 1.1, 2.0), t < S ? 0.3 : 0] : name === 'stubL' ? [1.1 - 0.35 * ramp(t, 1.2, 2.3), 1] : [0, 0]),
    as: (i) => (i >= 23 && i <= 29 ? i : i - (i % 2)),
  };
}
/** He sets his foot against the ball itself, both fists over his shoulder in its chain, and drives away from it until the ring in his collar goes; and stands up. */
function breakBallOf(): CaMove {
  const R = CA_REST[1], R2 = CA_REST[2], S = 0.8;
  const look: P = { ...R, gale: 0.3, hunch: 6, pz: -14, px: -8, yaw: 34, twist: 26, pitch: 12, bend: 14, faceTurn: 112, faceUp: -4, lhIn: 1, lhx: -6, lhy: 12, lhz: -6, rhIn: 1, rhx: 20, rhy: 24, rhz: -10, le: 0, re: 0 };
  const drive = (k: number): P => K.coElbows({ ...R, gale: 0.2, hunch: 14 * k, pz: -16 - 9 * k, px: 2 + 16 * k, yaw: -8, pitch: 24 + 24 * k, bend: 22 + 14 * k, twist: -10, side: 0, roll: 0, faceTurn: 0, faceUp: -2, faceTilt: 0, lhIn: 0, lhx: 6, lhy: -4, lhz: 10, rhIn: 0, rhx: 8, rhy: 26, rhz: 10, lk: 24, rk: -16, pt: k }, [0.2, 0.8, 0.5], [0.4, -0.8, 0.3]);
  const flung: P = { ...R2, gale: 0, hunch: 0, shrug: 0, pz: -30, px: 34, yaw: -30, pitch: 48, bend: 30, twist: -34, faceTurn: -20, faceUp: -10, lhIn: 1, lhx: 40, lhy: 20, lhz: -20, rhIn: 1, rhx: -20, rhy: -30, rhz: 6, le: 0, re: 0, pt: 1 };
  const low: P = { ...R2, gale: 0.6, hunch: 10, shrug: 0, pz: -34, px: 14, yaw: -6, pitch: 40, bend: 44, twist: 0, faceTurn: 0, faceUp: -20, lhIn: 1, lhx: 20, lhy: 16, lhz: -48, rhIn: 1, rhx: 20, rhy: -16, rhz: -48, le: 0, re: 0, pt: 0.2 };
  const tall: P = { ...R2, gale: 0, hunch: 0, shrug: 0, pz: 0, px: 0, pitch: -7, bend: -15, faceUp: 24, lhIn: 1, lhx: -2, lhy: 34, lhz: -34, rhIn: 1, rhx: -2, rhy: -34, rhz: -34, le: 0, re: 0, pt: 1 };
  const keys: Key3[] = [
    { at: 0, pose: R }, { at: 0.24, pose: look, ease: 'io' }, { at: 0.46, pose: drive(0.1), ease: 'io' }, { at: 0.6, pose: drive(0.6), ease: 'io' }, { at: S - 0.01, pose: drive(1), ease: 'io' },
    { at: S + 0.09, pose: flung, ease: 'out' }, { at: S + 0.3, pose: low, ease: 'io' }, { at: 1.24, pose: { ...low, pz: -32 }, ease: 'io' },
    // (and slowly, one bone after another, he straightens: as tall as he always was)
    { at: 1.5, pose: { ...tall, pz: -12, pitch: 16, bend: 16, faceUp: -4, lhz: -46, rhz: -46, lhy: 24, rhy: -24, pt: 0.2 }, ease: 'io' }, { at: 1.78, pose: tall, ease: 'io' }, { at: 2.02, pose: { ...tall, bend: -18 }, ease: 'io' }, { at: 2.3, pose: R2, ease: 'io' },
  ];
  const feet = handed(1, 2, 2.3, footwork(B, {
    L: { start: L0, moves: [{ t0: 0.4, t1: 0.54, to: plantBy(L0, 20, 0), lift: 7 }, { t0: S + 0.02, t1: S + 0.12, to: plantBy(L0, 30, 0), lift: 5 }, { t0: 1.24, t1: 1.42, to: L0, lift: 5 }] },
    // (his right foot set back against the ball)
    R: { start: R0, moves: [{ t0: 0.26, t1: 0.42, to: plantBy(R0, -12, 6, 10, { pitch: 34 }), lift: 9 }, { t0: S + 0.04, t1: S + 0.2, to: plantBy(R0, 2, 0), lift: 8 }, { t0: 1.3, t1: 1.46, to: R0, lift: 3 }] },
  }));
  return {
    list: 'breakBall', long: 2.3, fps: 30, n: 70, endFree: 2, pose: (t) => { const q = { ...bonesAt(keys, R, t), ...feet(t) }; q.pz += shiver(t, 0.8, 3) * held(0.5, S)(t); q.pitch += shiver(t, 1.2, 1) * held(0.5, S)(t); return q; },
    x: (t) => ({ eyes: 1 + ramp(t, 0.4, 0.7) - ramp(t, 1.95, 2.3), curlL: t < S ? 1 : 0.35, curlR: t < S ? 1 : 0.4, roar: clamp(ramp(t, 0.4, 0.75) * (1 - ramp(t, 0.95, 1.2)) + ramp(t, 1.55, 1.78) - ramp(t, 2.05, 2.3)) + 0.2 * ramp(t, 2.0, 2.3) }),
    ball: () => BALL_HOME,
    hold: (name, s, t) => {
      if (name !== 'ball') return undefined;
      const top = add(BALL_HOME, mul(norm([0.5, 0, 0.85]), BALL_R));
      if (t < S) return { from: collarRing(s), held: [[N_BALL, top]] };
      return { from: null, held: [[N_BALL, top]] };
    },
    hot: (name, t) => (name === 'ball' ? [t < S ? 1.15 * ramp(t, 0.46, 0.76) : 1 - ramp(t, 1.0, 1.8), t < S ? 0.12 : 0] : name === 'stubBall' ? [1.1 - 0.4 * ramp(t, 1.2, 2.3), 1] : [0, 0]),
    as: (i) => (i >= 23 && i <= 29 ? i : i - (i % 2)),
  };
}

// --- HIS CHAINS DRAG HIM DOWN ----------------------------------------------------------------------------------------------------------------------------------------
const TUCK = 58, KNEE = K.kneeDown;
export function dieOf(free: Free): CaMove {
  const R = CA_REST[free], F = { L: plantBy(L0, R0.at[0] - L0.at[0], 0), R: R0 };
  const kn = (lean: number, more: P): P => kneelSettle(B, CO_REST, { ...R, gale: 0, hunch: 0, shrug: 0, le: 0, re: 0, ...kneelHips(B, CO_REST, F, TUCK, KNEE, lean), ...more }, F, TUCK, KNEE);
  const st = (p: P): P => ({ ...R, gale: 0.2, hunch: 0, shrug: 0, le: 0, re: 0, lhIn: 1, rhIn: 1, ...p });
  const hands = (p: P, l: V3, r: V3): P => K.coElbows({ ...p, lhIn: 2, lhx: l[0], lhy: l[1], lhz: l[2], rhIn: 2, rhx: r[0], rhy: r[1], rhz: r[2] }, [-0.2, 1, 0.05], [-0.2, -1, 0.05]);
  const keys: Key3[] = [
    { at: 0, pose: R },
    { at: 0.12, pose: st({ px: -9, pz: -4, pitch: -10, bend: -18, twist: 14, faceUp: 26, lhx: 6, lhy: 34, lhz: 14, rhx: 2, rhy: -34, rhz: 6, pt: 1 }), ease: 'out' },
    // the first of them come over him, and he goes down under them
    { at: 0.42, pose: st({ px: 0, pz: -30, pitch: 34, bend: 40, twist: -8, faceUp: -10, lhx: 16, lhy: 6, lhz: -44, rhx: 16, rhy: -8, rhz: -44, pt: 0.3 }), ease: 'in' },
    // he gets up, once: all the way, his arms spread against them, roaring
    { at: 0.74, pose: st({ px: -2, pz: -11, pitch: 0, bend: -8, twist: 10, faceUp: 22, lhx: 10, lhy: 32, lhz: 6, rhx: 10, rhy: -32, rhz: 0, pt: 1 }), ease: 'io' },
    { at: 0.86, pose: st({ px: -2, pz: -12, pitch: 2, bend: -8, twist: 4, faceUp: 22, lhx: 10, lhy: 30, lhz: 2, rhx: 10, rhy: -30, rhz: -4, pt: 1 }), ease: 'io' },
    // more; onto his knees
    { at: 1.1, pose: hands(kn(18, { pitch: 44, bend: 36, faceUp: -16, twist: 0, pt: 0.2 }), [50, 16, 6], [50, -16, 6]), ease: 'in' },
    // and up again, less: only his trunk, one arm
    { at: 1.36, pose: kn(6, { pitch: 14, bend: 10, twist: 16, side: -8, faceUp: 20, lhIn: 1, lhx: 20, lhy: 16, lhz: 26, rhIn: 1, rhx: 16, rhy: -10, rhz: -40, pt: 0.9 }), ease: 'io' },
    { at: 1.46, pose: kn(7, { pitch: 16, bend: 12, twist: 14, side: -8, faceUp: 18, lhIn: 1, lhx: 22, lhy: 16, lhz: 24, rhIn: 1, rhx: 16, rhy: -10, rhz: -40, pt: 0.8 }), ease: 'io' },
    { at: 1.68, pose: hands(kn(52, { pitch: 68, bend: 26, twist: 0, side: 0, faceUp: -26, pt: 0.1 }), [70, 14, 5], [64, -22, 5]), ease: 'in' },
    // the last time only his head comes up
    { at: 1.86, pose: hands(kn(66, { pitch: 80, bend: 6, twist: 0, side: 0, faceUp: 4, faceTilt: 10, pt: 0.4 }), [78, 12, 5], [58, -26, 5]), ease: 'io' },
    { at: 2.02, pose: hands(kn(80, { pitch: 88, bend: 5, twist: 4, side: 0, faceTurn: 10, faceUp: -26, faceTilt: 62, pt: 0 }), [120, 38, 3.2], [18, -34, 3]), ease: 'in' },
    { at: 2.12, pose: hands(kn(80, { pitch: 87, bend: 4, twist: 4, side: 0, faceTurn: 10, faceUp: -24, faceTilt: 64, pt: 0 }), [120, 38, 3.4], [18, -34, 3]), ease: 'out' },
    { at: 2.6, pose: hands(kn(80, { pitch: 88, bend: 5, twist: 4, side: 0, faceTurn: 10, faceUp: -26, faceTilt: 66, pt: 0 }), [120, 38, 3.0], [18, -34, 3]), ease: 'io' },
  ];
  const feet = footwork(B, { L: { start: L0, moves: [{ t0: 0.06, t1: 0.26, to: F.L, lift: 6 }, { t0: 0.86, t1: 1.08, to: { ...F.L, pitch: TUCK } }] }, R: { start: R0, moves: [{ t0: 0.86, t1: 1.08, to: { ...R0, pitch: TUCK } }] } });
  const shake = held(0.6, 0.9), sh2 = held(1.26, 1.5);
  return {
    list: 'die', long: 2.6, fps: free === 2 ? 15 : 10, n: free === 2 ? 40 : 27, openEnd: true,
    // (once he lies still, half as many)
    as: (i) => (i > 33 ? i - ((i - 33) % 2) : i), pose: (t) => { const q = { ...bonesAt(keys, R, t), ...handed(free, 0, 2.6, feet)(t) }; q.bend += shiver(t, 2, 1) * (shake(t) + sh2(t)); q.twist += 5 * Math.sin(t * 24) * (shake(t) + sh2(t)); return q; },
    x: (t) => { const flick = t > 2.12 ? (t < 2.2 ? 0.35 : t < 2.3 ? 0.9 : t < 2.4 ? 0.2 : t < 2.46 ? 0.5 : 0) : 1; return { eyes: 1.4 * flick * (t < 2.0 ? 1 : 0.7), lamp: t < 2.46 ? 1 : 0, curlL: t > 1.95 ? 0.7 - 0.62 * ramp(t, 2.1, 2.5) : 0.2, curlR: 0.5, wristL: t > 2 ? -8 : 0, roar: clamp(bonesAt(keys, R, t).pt) }; },
    heap: [
      { at: 0.06, a: 150, b: -20, r: 46, along: 0.8 }, { at: 0.16, a: -140, b: 40, r: 44, along: 0.45 }, { at: 0.28, a: 100, b: -100, r: 46, along: 0.2 },
      { at: 0.78, a: 70, b: -80, r: 48, along: 0.95 }, { at: 0.86, a: 125, b: -125, r: 44, along: 0.55 }, { at: 1.4, a: 60, b: -110, r: 50, along: 0.75 }, { at: 1.48, a: 110, b: -60, r: 50, along: 0.35 }, { at: 1.8, a: 85, b: -90, r: 48, along: 0.6 }, { at: 1.88, a: 130, b: -40, r: 48, along: 0.98 }, { at: 1.94, a: 95, b: -75, r: 46, along: 0.15 }, { at: 2.0, a: 70, b: -120, r: 50, along: 0.68 },
    ],
  };
}

// --- ALL OF HIM -----------------------------------------------------------------------------------------------------------------------------------------------------------
const MOVES: Partial<Record<Free, CaMove[]>> = {};
export function caMoves(free: Free): CaMove[] {
  return MOVES[free] ??= [
    idleOf(free), walkOf(free), lashOf(free), ...(free === 2 ? [dieOf(2)] : []), reelOf(free), setOffOf(free), ...Array.from({ length: CYCLE[free] }, (_, j) => haltOf(free, j)), hookOf(free), whirlOf(free),
    ...(free < 2 ? [ballOf(free)] : []), ...(free === 0 ? [strained(breakLOf(), 'L', 0.62)] : []), ...(free === 1 ? [strained(breakBallOf(), 'ball', 1)] : []),
  ];
}
/** Moves of his by `how free:name` that go before today's: his new fight's (chained_fight_moves.ts), and the moments its pages were drawn from. */
export const DRAWN = new Map<string, CaMove>();
export const caMove = (free: Free, list: string): CaMove => DRAWN.get(`${free}:${list}`) ?? caMoves(free).find((m) => m.list === list) as CaMove;

// --- HIS CHAINS, HIS HAIR, HIS RAGS, worked out ----------------------------------------------------------------------------------------------------------------------------
export const cuffRing = (s: Skeleton, S: 'L' | 'R'): V3 => { const h = S === 'L' ? s.handL : s.handR, e = S === 'L' ? s.elbowL : s.elbowR, d = norm(sub(h, e), [0, 0, -1]); return add(add(h, mul(d, -6.5)), mul(norm([d[0] * -d[2] * 0.3, 0, -1 + Math.abs(d[2])], [0, 0, -1]), 4.6)); };
export const collarRing = (s: Skeleton): V3 => add(add(s.neck, mul(s.upper[2], 1.6)), mul(s.upper[0], -13));
const WRIST = 63, N_WRIST = 18, N_BALL = 40, BALL_CHAIN = 158;
const wristSpec = (long: number, n: number, end: number): ChainSpec => ({ long, n, endMass: end, r: 2.4, endR: 2.6, ...(end > 3 ? { endPad: 6 } : {}) });
const SPEC: Record<string, ChainSpec> = {
  L: wristSpec(WRIST, N_WRIST, 1.6), R: wristSpec(WRIST, N_WRIST, 5), ball: { long: BALL_CHAIN, n: N_BALL, endMass: 30, r: 2.4, endR: 2.4, air: 0.997 },
  stubL: wristSpec(34, 10, 1), stubBall: wristSpec(17, 5, 1), tail: wristSpec(40, 12, 1.4), loop1: { long: 62, n: 16, endMass: 1, r: 2.2, endR: 2.2 }, loop2: { long: 58, n: 15, endMass: 1, r: 2.2, endR: 2.2 },
};
const NAMES: Readonly<Record<Free, readonly string[]>> = { 0: ['L', 'R', 'ball'], 1: ['R', 'ball', 'stubL', 'loop1', 'loop2'], 2: ['R', 'tail', 'stubBall'] };
const ENDS: Record<string, CoRopeAt['end']> = { L: 'torn', R: 'hook', ball: null, stubL: 'torn', stubBall: 'torn', tail: 'torn', loop1: null, loop2: null };
const armAt = (s: Skeleton, k: number): V3 => (k < 1 ? lerp3(s.shoulderL, s.elbowL, k) : lerp3(s.elbowL, s.handL, k - 1));
const HAIRS = [[-0.4, 0.95], [0.35, 1.05], [-0.95, 0.7], [-1.0, -0.15], [-0.95, -0.75], [-0.35, -1.0], [0.4, -1.05], [0.75, 0.8]] as const;
const N_RAG = 9;
function hairRoot(s: Skeleton, i: number): { p: V3; o: V3 } { const [f0, l0] = HAIRS[i], [ff, fl, fu] = s.face, o = norm(add(mul(ff, f0), mul(fl, l0))); return { p: add(add(s.head, mul(fu, 4.5 - 3.6 * (i % 3))), mul(o, 11)), o }; }
function ragRoot(s: Skeleton, i: number): V3 { const a = (i / N_RAG) * TAU, [hf, hl, hu] = s.hips; return add(add(s.pelvis, mul(hu, 1.5)), add(mul(hf, Math.cos(a) * 8.6), mul(hl, Math.sin(a) * 12.4))); }
/** How a chain is usually held, as he stands at a moment. */
function usual(name: string, s: Skeleton, ball: V3 | null): { from: V3 | null; held: (readonly [number, V3])[] } {
  if (name === 'L' || name === 'stubL' || name === 'tail') return { from: cuffRing(s, 'L'), held: [] };
  if (name === 'R') return { from: cuffRing(s, 'R'), held: [] };
  if (name === 'stubBall') return { from: collarRing(s), held: [] };
  if (name === 'loop1') return { from: armAt(s, 0.12), held: [[16, armAt(s, 0.86)]] };
  if (name === 'loop2') return { from: armAt(s, 0.8), held: [[15, armAt(s, 1.66)]] };
  const b = ball ?? BALL_HOME;
  return { from: collarRing(s), held: [[N_BALL, add(b, mul(norm(add(mul(sub(collarRing(s), b), 0.004), [0.35, 0, 0.8])), BALL_R))]] };
}
function firstLine(name: string, s: Skeleton): V3[] {
  const h = usual(name, s, null), a = h.from as V3;
  if (name === 'ball') { const e = h.held[0][1], m1 = add(s.waist, mul(s.belly[0], -16)), m2: V3 = [s.pelvis[0] - 20, s.pelvis[1] + 6, 26]; return [a, m1, m2, [m2[0] - 4, m2[1] + 14, 2.4], [e[0] - 20, e[1] - 10, 2.4], e]; }
  if (name.startsWith('loop')) { const e = h.held[0][1], m = lerp3(a, e, 0.5); return [a, [m[0], m[1], m[2] - 24], e]; }
  const L = SPEC[name].long, down = Math.min(L, Math.max(4, a[2] - 2.4)), sg = name === 'R' ? -1 : 1;
  return down < L - 1 ? [a, [a[0], a[1], a[2] - down], [a[0] - (L - down) * 0.97, a[1] - sg * (L - down) * 0.2, 2.4]] : [a, [a[0], a[1], a[2] - L]];
}
interface Held { ropes: Record<string, V3[] | null>; hair: V3[][]; rags: V3[][]; heap: V3[][] }
/** The body the chains are kept out of, as big as he is. */
export const solidsOf = (u: Skeleton): Record<string, { limbs: Limb[]; lumps: Lump[] }> => {
  const big = (b: { limbs: Limb[]; lumps: Lump[] }): { limbs: Limb[]; lumps: Lump[] } => ({ limbs: b.limbs.map((l) => ({ ...l, a: mul(l.a, CK), b: mul(l.b, CK), r: l.r * CK })), lumps: b.lumps.map((l) => ({ ...l, c: mul(l.c, CK), h: mul(l.h, CK) })) });
  const all = big(coBody(u)), named = (l: Limb): string => (l as Limb & { name?: string }).name ?? '';
  return { all, L: big(coBody(u, 'L')), R: big(coBody(u, 'R')), hair: { limbs: all.limbs.filter((l) => /^(upper|neck)/.test(named(l))), lumps: all.lumps.filter((l) => (l as Lump & { name?: string }).name === 'chest') }, rag: { limbs: all.limbs.filter((l) => /^(leg|shin)/.test(named(l))), lumps: [] } };
};
const HL = [26, 30, 24, 32, 28, 26, 30, 22], RL = [30, 22, 27, 34, 26, 33, 24, 30, 21];
/** His hair and his rags: short light chains from his head and his hips, stepped with him. */
export class Light {
  readonly hair: Chain[];
  readonly rags: Chain[];
  constructor(s: Skeleton, start?: { hair: V3[][]; rags: V3[][] } | null) {
    const spec = (long: number): ChainSpec => ({ long, n: 4, endMass: 1, r: 1.2, endR: 1.2, air: 0.986 }), as = (c: Chain, q?: V3[]): Chain => { q?.forEach((p, j) => { for (let d = 0; d < 3; d++) c.x[j][d] = c.p[j][d] = p[d]; }); return c; };
    this.hair = HAIRS.map((_, i) => { const r = hairRoot(s, i); return as(new Chain(spec(HL[i]), [r.p, add(r.p, add(mul(r.o, 6), [0, 0, -HL[i] + 4]))]), start?.hair[i]); });
    this.rags = RL.map((L, i) => { const p = ragRoot(s, i); return as(new Chain(spec(L), [p, [p[0], p[1], p[2] - L]]), start?.rags[i]); });
  }
  /** On by a kept moment (1/120 s), from `s0` to `s1`. */
  step(s0: Skeleton, s1: Skeleton, body: ReturnType<typeof solidsOf>): void {
    for (let j = 1; j <= 8; j++) {
      const g = j / 8;
      this.hair.forEach((c, i) => stepChain(c, { from: lerp3(hairRoot(s0, i).p, hairRoot(s1, i).p, g), held: [] }, body.hair.limbs, body.hair.lumps, 0, STEP * HEAVY));
      this.rags.forEach((c, i) => stepChain(c, { from: lerp3(ragRoot(s0, i), ragRoot(s1, i), g), held: [] }, body.rag.limbs, [], 0, STEP * HEAVY));
    }
  }
  now(): { hair: V3[][]; rags: V3[][] } { return { hair: this.hair.map((c) => c.now()), rags: this.rags.map((c) => c.now()) }; }
}
const DONE = new Map<string, Held[]>();
const KEEP = 1 / 120, STEP = 1 / 960;
/** Iron falls as heavy things fall: his chains' own weight (art/boss_chains.ts SIM_G) twice over. */
const HEAVY = 1.45;
/** Every moment of a move, 120 a second: his chains, his hair and his rags. */
export function worked(free: Free, list: string): Held[] {
  const key = `${free}:${list}`, have = DONE.get(key);
  if (have) return have;
  const m = caMove(free, list), names = [...NAMES[free]];
  const stand = list === 'idle' ? null : worked(free, 'idle')[0];
  const goalOf = m.openEnd ? null : m.endFree !== undefined ? worked(m.endFree, 'idle')[0] : stand, shift = m.shift ?? 0;
  const from = m.after ? worked(free, m.after) : [], start = m.after ? from[m.afterLast ? from.length - 1 : 0] : list.startsWith('halt') ? worked(free, 'walk')[Math.round((list === 'halt' ? 0 : Number(list.slice(4))) / KEEP)] : stand;
  const uAt = (t: number): Skeleton => boned(m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long)));
  let u0 = uAt(0), s0 = scaleS(u0);
  const rope: Record<string, Chain> = {};
  const make = (name: string, line: readonly V3[] | null | undefined, s: Skeleton): Chain => { const c = new Chain(SPEC[name], line ?? firstLine(name, s)); if (line && line.length === c.x.length) for (let i = 0; i < line.length; i++) for (let d = 0; d < 3; d++) c.x[i][d] = c.p[i][d] = line[i][d]; return c; };
  for (const n of names) rope[n] = make(n, start?.ropes[n], s0);
  const light = new Light(s0, start);
  const heap: { c: Chain; at: number; a: V3; b: V3; long: number; along: number; side: number }[] = [];
  const out: Held[] = [];
  const rounds = m.loop ? (list === 'idle' ? 3 : 4) : 0, T = m.loop ? m.long * (rounds + 1) : m.long, from0 = m.loop ? m.long * rounds : 0;
  const holdAt = (n: string, s: Skeleton, t: number): Hold => m.hold?.(n, s, m.loop ? t % m.long : t) ?? usual(n, s, m.ball?.(t, s) ?? null);
  const off: Record<string, boolean> = {};
  const nowAll = (): Held => ({ ropes: Object.fromEntries(names.map((n) => [n, off[n] ? null : rope[n].now().map((p): V3 => (p[2] < 1.8 ? [p[0], p[1], 1.8] : p))])), ...light.now(), heap: heap.map((h) => h.c.now()) });
  for (const n of names) off[n] = holdAt(n, s0, 0) === 'out';
  out.push(nowAll());
  const steps = Math.round(T / KEEP), floorV = -(m.ground ?? 0);
  for (let k = 1; k <= steps; k++) {
    const t0 = (k - 1) * KEEP, t1 = k * KEEP, u1 = uAt(t1), s1 = scaleS(u1), body = solidsOf(u1);
    // (a chain broken: what is left of it on him begins to hang from where it was)
    if (m.endFree !== undefined && t0 < SNAP_AT - 1e-9 && t1 >= SNAP_AT - 1e-9) for (const n of NAMES[m.endFree]) if (!names.includes(n)) { names.push(n); const old = n === 'stubL' ? rope.L : n === 'stubBall' ? rope.ball : null; rope[n] = make(n, null, s1); if (old) rope[n].lay(old.now().slice(0, n === 'stubL' ? 9 : 5)); }
    for (const h of m.heap ?? []) if (t0 < h.at && t1 >= h.at) {
      const late = h.at > 1.3, mid0 = lerp3(s1.pelvis, s1.neck, h.along), P0 = (d: number): V3 => [late ? mid0[0] + 16 + Math.cos(d * D) * h.r * 0.55 : s1.pelvis[0] * 0.3 + Math.cos(d * D) * h.r + h.along * 40 - 12, (late ? mid0[1] : s1.pelvis[1] * 0.3) + Math.sin(d * D) * h.r, 2.4], a = P0(h.a), b = P0(h.b);
      const over = add(lerp3(s1.pelvis, s1.neck, h.along), [0, 0, 26]);
      const pts = Array.from({ length: 13 }, (_, i) => { const q = i / 12, w = 4 * q * (1 - q), g = lerp3(a, b, q), e = lerp3(g, over, w ** 0.7); return [e[0], e[1], Math.max(2.4, e[2])] as V3; });
      let L = 0; for (let i = 1; i < pts.length; i++) L += len(sub(pts[i], pts[i - 1]));
      const c = new Chain({ long: L, n: 26, endMass: 1, r: 2.6, endR: 2.6 }, pts);
      heap.push({ c, at: h.at, a, b, long: L, along: h.along, side: (heap.length % 3) - 1 });
    }
    for (const n of names) {
      const h1 = holdAt(n, s1, t1);
      if (h1 === 'out') { off[n] = true; continue; }
      if (off[n]) { rope[n].lay(m.back ? m.back(n, s1) : firstLine(n, s1)); off[n] = false; }
      const h00 = holdAt(n, s0, t0), h0 = h00 === 'out' ? h1 : h00, bd = n === 'R' ? body.R : /^(L|stubL|tail|loop)/.test(n) ? body.L : body.all;
      const bare = list === 'breakL' && n === 'L' && t1 > 0.36 ? { limbs: bd.limbs.filter((l) => !/footL|shinL/.test((l as Limb & { name?: string }).name ?? '')), lumps: bd.lumps } : bd;
      const aim = m.aim?.(n, t1) ?? null, goal = goalOf?.ropes[n], left = T - t1, pull = goal && !m.loop ? 0.012 * smooth(1 - left / Math.min(0.5, T / 2)) : 0;
      for (let j = 1; j <= 8; j++) {
        const g = j / 8, from = h0.from && h1.from ? lerp3(h0.from, h1.from, g) : h1.from;
        const hd = h1.held.map(([i, q]) => { const was = h0.held.find((e) => Math.abs(e[0] - i) < 2); return [i, was ? lerp3(was[1], q, g) : q] as const; });
        stepChain(rope[n], { from, held: hd }, bare.limbs, bare.lumps, floorV / HEAVY, STEP * HEAVY, pull ? 0.996 : undefined);
        if (aim) {
          const c = rope[n], N = c.x.length - 1, h = c.x[0], hx = h[0] - s1.pelvis[0], hy = h[1] - s1.pelvis[1], hr = Math.hypot(hx, hy), ha = Math.atan2(hy, hx);
          for (let i = 1; i <= N; i++) {
            const w = i / N, L = c.seg * i * 0.985, el = (aim.el ?? 0) * D;
            let q: V3;
            if (aim.ahead) q = [h[0] + L * Math.cos(el), h[1], h[2] + L * Math.sin(el)];
            else { let d = (aim.az as number) * D - ha; d = Math.atan2(Math.sin(d), Math.cos(d)); const az = ha + d * w ** 0.8, rr = hr + L * Math.cos(el); q = [s1.pelvis[0] + rr * Math.cos(az), s1.pelvis[1] + rr * Math.sin(az), h[2] + L * Math.sin(el) - (aim.el === undefined && !aim.floor ? (h[2] - 26) * w : 0)]; }
            if (aim.floor) q = [q[0], q[1], Math.max(2.4, h[2] * (1 - w * 2.2))];
            for (let d = 0; d < 3; d++) { const dv = (q[d] - c.x[i][d]) * aim.k; c.x[i][d] += dv; c.p[i][d] += dv * 0.7; }
          }
        }
        if (pull) for (let i = 1; i < rope[n].x.length; i++) for (let d = 0; d < 3; d++) { const dv = ((goal as V3[])[i][d] + (d === 0 ? shift : 0) - rope[n].x[i][d]) * pull; rope[n].x[i][d] += dv; rope[n].p[i][d] += dv * 0.9; }
      }
    }
    light.step(s0, s1, body);
    for (let j = 1; j <= 8; j++) {
      const g = j / 8;
      for (const h of heap) {
        const q = smooth((t0 + g * KEEP - h.at) / 0.34);
        // (drawn tight over his back, wherever his back is: from the floor, over him, to the floor)
        const k = h.along, sp = k < 0.35 ? lerp3(s1.pelvis, s1.waist, k / 0.35) : k < 0.6 ? lerp3(s1.waist, s1.back, (k - 0.35) / 0.25) : lerp3(s1.back, s1.neck, Math.min(1, (k - 0.6) / 0.35));
        const rt = k < 0.4 ? s1.belly : s1.upper, o = norm(add(mul(rt[0], -1), [0, 0, 0.35])), on = add(add(sp, mul(o, 13.5)), mul(rt[1], h.side * 5));
        (h.c as unknown as { seg: number }).seg = mixn(h.long, Math.min(h.long, (len(sub(h.a, on)) + len(sub(on, h.b))) * 1.05), q) / 26;
        const mid = h.c.x[13] as unknown as V3;
        stepChain(h.c, { from: h.a, held: [[26, h.b], ...(q > 0.02 ? [[13, lerp3(mid, on, 0.02 + 0.98 * q ** 3)] as const] : [])] }, body.all.limbs, body.all.lumps, 0, STEP * HEAVY, 0.994);
      }
    }
    if (m.loop && Math.abs(t1 - from0) < 1e-6) out.length = 0;
    out.push(nowAll());
    u0 = u1; s0 = s1;
  }
  const blendTo = (z: Held, w: number, h: Held, dx: number): void => {
    for (const n of Object.keys(h.ropes)) { const a = h.ropes[n], b = z.ropes[n]; if (a && b && a.length === b.length) h.ropes[n] = a.map((p, i) => lerp3(p, add(b[i], [dx, 0, 0]), w)); }
    h.hair = h.hair.map((a, j) => a.map((p, i) => lerp3(p, add(z.hair[j][i], [dx, 0, 0]), w))); h.rags = h.rags.map((a, j) => a.map((p, i) => lerp3(p, add(z.rags[j][i], [dx, 0, 0]), w)));
  };
  if (m.loop) {
    // (closed on itself: what the last moment differs from the first, spread over the round)
    const a = out[0], z = out[out.length - 1], n = out.length - 1, fix = (q: V3[], p0: V3[], p1: V3[], w: number): V3[] => q.map((p, i) => { const e = add(p, mul(sub(p0[i], p1[i]), w)); return [e[0], e[1], Math.max(1.2, e[2])]; });
    out.forEach((h, i) => { const w = i / n; for (const nm of names) if (h.ropes[nm] && a.ropes[nm] && z.ropes[nm]) h.ropes[nm] = fix(h.ropes[nm]!, a.ropes[nm]!, i === n ? h.ropes[nm]! : z.ropes[nm]!, w); h.hair = h.hair.map((q, j) => fix(q, a.hair[j], i === n ? q : z.hair[j], w)); h.rags = h.rags.map((q, j) => fix(q, a.rags[j], i === n ? q : z.rags[j], w)); });
  } else if (goalOf) { const N = out.length - 1, W = Math.min(18, Math.floor(N / 3)); for (let i = 0; i < W; i++) blendTo(goalOf, smooth(1 - i / W), out[N - i], shift); }
  DONE.set(key, out);
  return out;
}

/** Picture `i` of a move, ready to paint. */
export function caFrame(free: Free, list: string, i: number): CoFrame {
  const m = caMove(free, list), t = i / m.fps, H = worked(free, list), at = (q: number): Held => H[clamp(Math.round(q / KEEP), 0, H.length - 1)], h = at(t);
  const s = stood(m, t), x: CoExtra = { eyes: 1, roar: 0, curlL: 0.5, curlR: 0.5, wristL: 0, wristR: 0, hotL: 0, hotR: 0, hotBall: 0, lamp: 1, ...m.x(t) };
  const now: Free = m.endFree !== undefined && t >= SNAP_AT - 1e-6 ? m.endFree : free;
  const ropes: Record<string, CoRopeAt> = {};
  for (const [n, p] of Object.entries(h.ropes)) {
    if (!p) continue;
    const [k, w, run] = m.hot?.(n, t) ?? (n === 'stubL' ? [0.75 + 0.12 * Math.sin((t / m.long) * TAU), 1] : [0, 0]);
    ropes[n] = { pts: p, end: ENDS[n], hot: k, hotFrom: w, ...(run !== undefined ? { hotTo: run } : {}) };
  }
  for (const [j, ago] of (m.ghosts?.(t) ?? []).entries()) for (const n of ['L', 'R', 'tail', ...(m.snap ? ['stubL'] : [])]) { const p = at(t - ago).ropes[n]; if (p && t - ago > 0) ropes[`ghost${j}${n}`] = { pts: p.slice(4), end: null }; }
  let ball: CoFrame['ball'] = null;
  if (now < 2 || list === 'breakBall') {
    const c = m.ball ? m.ball(t, s) : BALL_HOME, r = h.ropes.ball;
    if (c) ball = { c, up: r ? norm(sub(r[N_BALL], c), [0, 0, 1]) : [0, 0, 1] };
  }
  if (list === 'die') x.heap = h.heap;
  return { s, x, free: now, ropes, hair: h.hair, rags: h.rags, ball, t };
}
void CA_BODY; void dot; void WHIRL_LOOP; void BALL_LAND;
