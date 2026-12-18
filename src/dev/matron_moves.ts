// THE CHAIN MATRON MOVING: HER STANCE, HER WALK AND HER RUN, AT 30 FRAMES A SECOND (heroes6, 11 Dec 2026). A MOCK-UP: A FILM
// FOR THE OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His pick of her ward, 11 Dec 2026: “B, from her open hand (Recommended)”; of her nature, “Zealous crusader”; of how she moves,
// “Slow, planted and sure (Recommended)”; of how she fights: “Definitely elemental melee.  So I think the flail needs to be the
// focus.  And the ward shield.” Her body is her own (dev/sculpt_matron3.ts MATRON_BODY), her look take WB of that file.
//
// HOW SHE MOVES (his rulebook's Movement 2, in its own words): slow, planted and sure; she moves from the hips, as one who
// carries heavy things every day; her chin up, burning with her faith.
//
// HER STANCE (idleAt, 90 frames, 3 s): planted, her weight settled, breathing deep and slow, the ward of light held out in
// her open palm, pulsing and turning a little, the censer hanging from her fist, swaying on its chain and smoking. HER HABIT, A
// CRUSADER'S: she lifts the ward high before her, her chin up, in prayer, and it flares; then she heaves the censer: draws her
// fist back and swings it through, the censer flung up in a great heavy arc on its chain, and lets it swing and settle as she
// brings the ward down before her again.
//
// HER WALK (walkAt, 32 frames, a stride each foot): a planted, sure march: each foot set down flat and heavy and kept where it
// is set, her hips rolling over it and swaying to its side, the ward held out before her, the censer swinging a beat behind.
// HER RUN (runAt, 18 frames): a heavy, driving charge at the heroes' pace, leaning into it, the ward thrust before her, landing
// heavy on the whole foot with her knees deep, the censer flung back and swinging after her.
//
// THE CENSER IS SWUNG FOR REAL: a weight on its chain from her fist (a pendulum, its pivot her fist as it moves, under the
// floor's pull, damped a little by her wrist and the air), swung over and over through the loop until it settles into the
// loop's own swing; so it lags, over-swings and settles as a real one does. Her skirt's hem and her veil's foot lag her hips
// and her head; the holy smoke is left in the air where the coals were, rising.
//
// Every frame is measured (checkMatron): knees and elbows bend their own way, no bone stretches, a foot down stays put and
// nothing sinks into the floor, the censer never passes into her, the ward never into her, and the loop comes round with no jump.

import { add, cross, dot, elbowFor, len, mul, norm, solve, sub } from '../art/skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../art/skeleton';
import { primDist } from './sculpt';
import type { Drawn, Prim } from './sculpt';
import { MATRON_BODY, matronPose, paintMatron, sculptMatron } from './sculpt_matron3';
import type { MatronFigure, MatronMore } from './sculpt_matron3';

export const MFPS = 30;
/** Where her open hand is held, before her (forward, to her left, up), in her stance. */
export const WARD_HAND: [number, number, number] = [12.0, 1.0, -11.0];

const B = MATRON_BODY;
/** Her stance with the ward from her open hand (take WB), her elbows set. */
export const STANCE: Bones = (() => {
  const b = matronPose('WB');
  // (her free foot's toe set on the floor, not a hair under it, its heel just lifted)
  const toe = solve(B, b as Posed).toeL[2] - solve(B, { ...b, lfz: 0, lfp: 0 } as Posed).toeL[2];
  // (and the flail's fist held a little further out from her side, so the censer swings clear of her skirt)
  // (and the ward's open hand carried further out to her own left and a little lower (18 Dec 2026): held mostly ahead of her,
  // from behind her body and veil hid her arm and hand and the ward rose out of her head; now from behind the forearm, the
  // hand and the ward before it are seen clear of her, and from in front it is still her arm out, the ward before her palm)
  return { ...b, lfz: b.lfz - toe, rhy: b.rhy - 1.6, lhx: WARD_HAND[0], lhy: WARD_HAND[1], lhz: WARD_HAND[2] } as Bones;
})();
const EL_R: V3 = [-0.3, -0.5, -0.8];
const EL_L: V3 = [-0.2, 0.5, -0.85];
/** How far out to her side each elbow is turned, over what each pose asks (right, left). */
export const ELBOW_OUT: [number, number] = [0.3, 2.0];
export const ELBOW_DOWN: [number, number] = [0.85, 0.3];

/** A pose of hers: what changes from her stance, and the ways her elbows point (in her chest's own forward, left and up). */
export type MQ = Partial<Bones> & { elR?: V3; elL?: V3 };

/** Her bones for a pose: her stance under it, each elbow turned the way it is told (as a real elbow goes). */
function bonesOf(q: MQ, plain = false): Bones {
  const { elR, elL, ...rest } = q;
  const b = { ...STANCE, ...rest } as Bones;
  const [cf, cl, cu] = solve(B, b as Posed).chest;
  const world = (v: V3): V3 => add(mul(cf, v[0]), add(mul(cl, v[1]), mul(cu, v[2])));
  // (each elbow carried out to her side, so the upper arm in its sleeve stands clear of her robe and never sinks into it;
  // the hand's path is the same, only the elbow turns out (the dispatcher's word, 18 Dec 2026))
  const r = elR ?? EL_R;
  const lw = elL ?? EL_L;
  const oR = plain ? 0 : ELBOW_OUT[0];
  const oL = plain ? 0 : ELBOW_OUT[1];
  const outR: V3 = [r[0], r[1] - oR, r[2] - oR * ELBOW_DOWN[0]];
  const outL: V3 = [lw[0], lw[1] + oL, lw[2] - oL * ELBOW_DOWN[1]];
  return { ...b, re: elbowFor(B, b as Posed, false, world(outR), STANCE.re), le: elbowFor(B, b as Posed, true, world(outL), STANCE.le) };
}

// ---------------------------------------------------------------------------------------------
// Keys and easing

type Ease = 'io' | 'in' | 'out' | 'lin';
interface Key {
  f: number;
  q: Record<string, number>;
  e?: Ease;
}
const eased = (e: Ease | undefined, u: number): number => {
  const v = Math.max(0, Math.min(1, u));
  if (e === 'lin') return v;
  if (e === 'in') return v * v * v;
  if (e === 'out') return 1 - (1 - v) ** 3;
  return v * v * (3 - 2 * v);
};
function keyed(keys: Key[], f: number, base: Record<string, number>): Record<string, number> {
  const names = new Set<string>();
  for (const k of keys) for (const n of Object.keys(k.q)) names.add(n);
  const val = (k: Key, n: string): number => k.q[n] ?? base[n] ?? 0;
  const out: Record<string, number> = {};
  let i = 0;
  while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = eased(b.e, (f - a.f) / (b.f - a.f));
  for (const n of names) out[n] = val(a, n) + (val(b, n) - val(a, n)) * u;
  return out;
}
const S = STANCE as unknown as Record<string, number>;
/** The elbows' ways, as numbers a key can ease (elRx, elRy, elRz, elLx, ...). */
const EL_BASE: Record<string, number> = { elRx: EL_R[0], elRy: EL_R[1], elRz: EL_R[2], elLx: EL_L[0], elLy: EL_L[1], elLz: EL_L[2], flare: 0 };
const toMQ = (r: Record<string, number>): MQ => {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(r)) if (!(k in EL_BASE)) out[k] = v;
  const g = (k: string): number => r[k] ?? EL_BASE[k];
  return { ...(out as Partial<Bones>), elR: [g('elRx'), g('elRy'), g('elRz')], elL: [g('elLx'), g('elLy'), g('elLz')] };
};

// ---------------------------------------------------------------------------------------------
// Her stance

export const IDLE_LONG = 90;
/** The prayer: the ward lifted high before her, her chin up. */
const PRAY = { lhx: 9.0, lhy: 7.0, lhz: 11.6, elLx: -0.25, elLy: 0.9, elLz: -0.35, faceUp: 24, faceTurn: -8, bend: -3, pz: S.pz + 0.6, pitch: -3 };
/** The heave's wind-up: her fist drawn back by her hip, her shoulders turned back with it. */
const WIND = { rhx: -5.0, rhy: -8.8, rhz: -11.0, elRx: -0.6, elRy: -0.4, elRz: -0.7, twist: S.twist + 3, yaw: S.yaw + 2, faceUp: 12 };
/** The heave's throw: the fist swung through and up before her, her hips driving it. */
const THROW = { rhx: 11.0, rhy: -8.6, rhz: -1.5, elRx: -0.3, elRy: -0.75, elRz: -0.6, twist: S.twist - 1, yaw: S.yaw - 2, faceUp: 10, pz: S.pz - 0.5 };
function idleKeys(): Key[] {
  return [
    { f: 0, q: {} },
    { f: 10, q: {} },
    // the ward lifted high, her chin up: her prayer; it flares
    { f: 26, q: { ...PRAY }, e: 'io' },
    { f: 36, q: { ...PRAY, faceUp: PRAY.faceUp + 2, flare: 1 }, e: 'io' },
    // the ward coming down as she draws the censer back
    { f: 44, q: { lhx: 11.0, lhy: 6.0, lhz: 3.0, elLx: -0.2, elLy: 0.8, elLz: -0.6, flare: 0.5, ...WIND }, e: 'io' },
    // and the heave: swung through, quick and heavy (the strike of the swing a flash, the wind-up and wind-down big)
    // (the ward's hand carried on out to her side through the heave, not snapped there: 18 Dec 2026, the hand held further out)
    { f: 48, q: { flare: 0.35, ...WIND, rhx: 3.0, rhz: -9.0, twist: S.twist + 1, faceUp: 11, lhx: 11.5, lhy: 3.5, lhz: -2.5 }, e: 'in' },
    { f: 54, q: { ...THROW, flare: 0.1, lhx: 12.0, lhy: 1.8, lhz: -9.0 }, e: 'out' },
    // her arm brought down, the censer let swing; the ward back before her
    { f: 68, q: {}, e: 'io' },
    { f: IDLE_LONG, q: {} },
  ];
}
let IDLE_KEYS: Key[] | null = null;
/** Her breath (0 to 1): two deep slow breaths a round. */
const breathAt = (f: number): number => {
  const u = (((f % 45) + 45) % 45) / 45;
  const k = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45;
  return k * k * (3 - 2 * k);
};
export function idleAt(f: number): MQ & { flare: number } {
  const u = ((f % IDLE_LONG) + IDLE_LONG) % IDLE_LONG;
  const h = keyed((IDLE_KEYS ??= idleKeys()), u, { ...S, ...EL_BASE });
  const b = breathAt(f);
  const w = Math.sin((f / IDLE_LONG) * Math.PI * 2);
  const g = (n: string): number => h[n] ?? S[n] ?? EL_BASE[n] ?? 0;
  const r: Record<string, number> = {
    ...h,
    // the breath: her chest lifts, her shoulders rise, the ward and the fist ride on it
    pz: g('pz') + 0.4 * b, bend: g('bend') - 1.8 * b, faceUp: g('faceUp') + 1.2 * b, lhz: g('lhz') + 0.5 * b, rhz: g('rhz') + 0.4 * b,
    // her weight settling a little deeper onto her right leg and easing back
    py: g('py') - 0.35 * w, roll: g('roll') - 1.2 * w, side: g('side') + 1.0 * w,
  };
  return { ...toMQ(r), flare: Math.max(0, h.flare ?? 0) };
}

// ---------------------------------------------------------------------------------------------
// Her walk and her run: the feet

/** How far the game carries her a frame (her measure: a tile is 32 / sqrt(2/3) of it). */
export const TILE = 32 / Math.sqrt(2 / 3);
export const WALK_LONG = 32;
/** Her march: a tile a stride pair (1.15 tiles a second), so that its film comes round with the floor's tiles. */
export const WALK_PACE = TILE / WALK_LONG;
export const RUN_LONG = 18;
export const RUN_PACE = (4.6 * TILE) / MFPS;

interface Gait {
  long: number;
  pace: number;
  down: number;
  land: number;
  swing: [number, number, number, number][];
  /** The foot's tip down while it is down, at shares of its time down (0 at landing). */
  roll: (k: number) => number;
}
const WALK: Gait = (() => {
  const down = 18;
  const land = 10.0;
  const leave = land - WALK_PACE * down;
  return {
    long: WALK_LONG, pace: WALK_PACE, down, land,
    // (flat and heavy: the foot lifted low off the floor, the knee bent through, the foot reached out and set down flat)
    swing: [[0, leave, 0, 30], [0.2, leave + 2.5, 1.8, 34], [0.5, -0.5, 2.6, 6], [0.8, land + 1.2, 1.3, -6], [1, land, 0, 0]],
    roll: (k: number) => (k < 0.55 ? 0 : 30 * ((k - 0.55) / 0.45) ** 2),
  };
})();
const RUN: Gait = (() => {
  const down = 4;
  const land = 11.5;
  const leave = land - RUN_PACE * down;
  return {
    long: RUN_LONG, pace: RUN_PACE, down, land,
    // (driving: the heel kicked up behind, the knee driven through high, the foot reached out and pawed back down)
    swing: [[0, leave, 0, 44], [0.2, leave + 1.5, 3.6, 50], [0.45, -3.0, 5.2, 36], [0.7, 6.0, 3.8, 12], [0.88, land + 2.0, 1.4, 4], [1, land, 0, 6]],
    roll: (k: number) => 6 + 34 * k * k,
  };
})();

function swingAt(sw: [number, number, number, number][], v: number): { x: number; z: number; p: number } {
  let i = 0;
  while (i < sw.length - 2 && v > sw[i + 1][0]) i++;
  const P0 = sw[Math.max(0, i - 1)];
  const P1 = sw[i];
  const P2 = sw[i + 1];
  const P3 = sw[Math.min(sw.length - 1, i + 2)];
  const t = (v - P1[0]) / (P2[0] - P1[0]);
  const cr = (k: number): number => {
    const m1 = ((P2[k] - P0[k]) / Math.max(1e-6, P2[0] - P0[0])) * (P2[0] - P1[0]);
    const m2 = ((P3[k] - P1[k]) / Math.max(1e-6, P3[0] - P1[0])) * (P2[0] - P1[0]);
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P1[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * P2[k] + (t3 - t2) * m2;
  };
  return { x: cr(1), z: Math.max(0, cr(2)), p: cr(3) };
}
/** A foot's ball through a stride pair: along her forward, up, and the foot's tip (toes down +). */
function footAt(g: Gait, t: number): { x: number; z: number; p: number } {
  const u = ((t % g.long) + g.long) % g.long;
  if (u <= g.down) return { x: g.land - g.pace * u, z: 0, p: g.roll(u / g.down) };
  return swingAt(g.swing, (u - g.down) / (g.long - g.down));
}
/** How high the ball point sits over the floor with a foot flat on it. */
const GROUND = solve(B, { ...STANCE, lfz: 0, lfp: 0 } as Posed).toeL[2];
/** The ankle numbers that put a foot's ball where `b` says, tipped as it says, in the pose `q`. */
function ankleFor(side: 'L' | 'R', b: { x: number; z: number; p: number }, q: Bones): Partial<Bones> {
  const k = side === 'L' ? { x: 'lfx', z: 'lfz', p: 'lfp', toe: 'toeL' as const } : { x: 'rfx', z: 'rfz', p: 'rfp', toe: 'toeR' as const };
  const out: Record<string, number> = { [k.x]: b.x, [k.z]: b.z, [k.p]: b.p };
  for (let i = 0; i < 6; i++) {
    const got = solve(B, { ...q, ...out } as Posed)[k.toe];
    out[k.x] += b.x - got[0];
    out[k.z] += b.z + GROUND - got[2];
  }
  return out as Partial<Bones>;
}

export function walkAt(f: number): MQ {
  const L = WALK_LONG;
  const ph = (f / L) * Math.PI * 2;
  // (her left foot lands at 0, her right at 16; her hips highest over each foot halfway through its time down)
  const midL = WALK.down / 2;
  const over = Math.cos(((f - midL) / L) * Math.PI * 2);
  const bob = Math.cos(((f - midL) / (L / 2)) * Math.PI * 2);
  const q: Record<string, number> = {
    ...S,
    // from the hips: they roll and sway over the foot that is down, and turn with the legs; her chest turned back against them
    px: 0.4, py: 1.5 * over, pz: -0.9 + 0.7 * bob, yaw: -10 - 7 * Math.cos(ph), roll: 6 * over, side: -5 * over, twist: 4 + 5 * Math.cos(ph),
    pitch: 3, bend: 2 - 0.6 * bob, faceUp: 9 - 0.6 * bob, faceTurn: -12, faceTilt: 2 * over,
    // the ward held out before her, riding her step a beat late; the flail fist swinging a little against her stride
    // (the warding arm bent and riding her step: a small sway, the elbow working a little, 18 Dec 2026)
    lhx: S.lhx + 0.4 + 0.9 * Math.cos(((f - midL - 5) / L) * Math.PI * 2), lhy: S.lhy + 0.4 * Math.sin(((f - midL) / L) * Math.PI * 2), lhz: S.lhz + 0.5 * Math.cos(((f - midL - 3) / (L / 2)) * Math.PI * 2), rhx: S.rhx + 2.4 * Math.cos(ph), rhy: S.rhy - 1.0, rhz: S.rhz + 0.6 * Math.sin(ph) ** 2,
    lfy: 2.0, lft: 8, lk: 10, rfy: -2.0, rft: -10, rk: -10,
  };
  const qb = { ...STANCE, ...q } as Bones;
  return { ...(q as Partial<Bones>), ...ankleFor('L', footAt(WALK, f), qb), ...ankleFor('R', footAt(WALK, f + L / 2), qb) };
}
export function runAt(f: number): MQ {
  const L = RUN_LONG;
  const ph = (f / L) * Math.PI * 2;
  const bob = Math.cos(((f - 1.5) / (L / 2)) * Math.PI * 2);
  const q: Record<string, number> = {
    ...S,
    // leaning into it, her hips driving and turning with her legs, sinking deep on each landing
    px: 1.6, py: 0.8 * Math.cos(ph), pz: -2.0 - 1.6 * bob, yaw: -8 - 10 * Math.cos(ph), roll: 4 * Math.cos(ph), side: -3 * Math.cos(ph), twist: 4 + 7 * Math.cos(ph),
    pitch: 9 + 1.5 * bob, bend: 5 + 1.5 * bob, faceUp: 14 - 1.2 * bob, faceTurn: -10,
    // the ward thrust out before her; the flail arm pumping with her stride
    lhx: S.lhx + 1.8 + 0.8 * Math.cos(((f - 5) / L) * Math.PI * 2), lhy: S.lhy - 1.2, lhz: S.lhz + 1.0 + 0.8 * Math.cos(((f - 3) / (L / 2)) * Math.PI * 2),
    rhx: S.rhx + 1.0 + 4.0 * Math.cos(ph), rhy: S.rhy - 1.4, rhz: S.rhz + 1.6 + 1.6 * Math.sin(ph) ** 2,
    lfy: 1.6, lft: 6, lk: 8, rfy: -1.6, rft: -8, rk: -8,
  };
  const qb = { ...STANCE, ...q } as Bones;
  return { ...(q as Partial<Bones>), ...ankleFor('L', footAt(RUN, f), qb), ...ankleFor('R', footAt(RUN, f + L / 2), qb) };
}

// ---------------------------------------------------------------------------------------------
// The moves

export type MMove = 'idle' | 'walk' | 'run';
export const LONG: Record<MMove, number> = { idle: IDLE_LONG, walk: WALK_LONG, run: RUN_LONG };
export const PACE: Record<MMove, number> = { idle: 0, walk: WALK_PACE, run: RUN_PACE };
const poseOf = (m: MMove, f: number): MQ => (m === 'idle' ? idleAt(f) : m === 'walk' ? walkAt(f) : runAt(f));
const bonesCache = new Map<string, Bones>();
/** (for the tools that try her poses) */
export function clearBones(): void {
  bonesCache.clear();
}
export function bonesAt(m: MMove, f: number): Bones {
  const key = `${m}:${f}`;
  let b = bonesCache.get(key);
  if (!b) {
    b = bonesOf(poseOf(m, f));
    bonesCache.set(key, b);
  }
  return b;
}
const solvedAt = (m: MMove, f: number): Skeleton => solve(B, bonesAt(m, f) as Posed);
// (the censer is swung as it was before her elbows were carried out to her sides (18 Dec 2026): its path is kept exactly,
// the fist's own path is the same, only the elbow turns)
const plainCache = new Map<string, Skeleton>();
const plainAt = (m: MMove, f: number): Skeleton => {
  const key = `${m}:${f}`;
  let s = plainCache.get(key);
  if (!s) plainCache.set(key, (s = solve(B, bonesOf(poseOf(m, f), true) as Posed)));
  return s;
};

// ---------------------------------------------------------------------------------------------
// The censer swung for real

/** Where the chain leaves her fist (as dev/sculpt_matron3.ts puts it), in a skeleton. */
function fistFrom(s: Skeleton): V3 {
  const F = 0.92;
  const rd = norm(sub(s.handR, s.elbowR));
  const l = s.upper[1];
  const rinw = norm(sub(l, mul(rd, dot(l, rd))), s.upper[2]);
  const rtop = norm(cross(rd, rinw));
  return add(s.handR, add(mul(rd, 2.1 * F), add(mul(rinw, 0.9 * F), mul(rtop, -2.3 * F))));
}
/** The chain's length to the censer's middle (as the ward takes hang it). */
const CHAIN = 6.6 + 3.6 * 1.4;
const G = 327; // the floor's pull, her measure a second each second (55 of it to her height: 1.65 m)
interface Swing {
  dir: V3[];
  coal: V3[];
}
const swings = new Map<MMove, Swing>();
/**
 * THE CENSER'S SWING through a move: a weight on a chain of fixed length from her fist, the fist carried as she goes (in the
 * world, so that the air and her going are felt), damped by her wrist (more as she lets it settle at the end of her habit) and
 * a little by the air; swung through the loop eight times over so that it settles into the loop's own swing, and the little
 * left over at the join spread over the loop, so it comes round with no jump.
 */
export function swingOf(m: MMove): Swing {
  const got = swings.get(m);
  if (got) return got;
  const L = LONG[m];
  const pace = PACE[m];
  const sub_ = 8;
  const dt = 1 / (MFPS * sub_);
  const piv = Array.from({ length: L }, (_, f) => fistFrom(plainAt(m, f)));
  // (her body, where the censer bumps off it and never passes in: her skirt and legs, her hips and trunk, at each frame)
  const bodies = Array.from({ length: L }, (_, f) => sculptMatron('WB', 0, bonesOf(poseOf(m, f), true)).sc.prims.filter((p) => !p.carve && BODY.has(p.piece)));
  const R = 2.7 * 1.4 + 0.5;
  const distAt = (f: number, q: V3): number => {
    let d = Infinity;
    for (const p of bodies[f]) d = Math.min(d, primDist(p, q));
    return d;
  };
  const pivAt = (t: number): V3 => {
    const f0 = Math.floor(t);
    const k = t - f0;
    const a = piv[((f0 % L) + L) % L];
    const b = piv[(((f0 + 1) % L) + L) % L];
    return [a[0] + (b[0] - a[0]) * k + pace * t, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
  // (her wrist's damping, a second; the air's)
  const hold = (f: number): number => (m === 'idle' ? (f >= 64 ? 3.2 : 0.9) : m === 'walk' ? 3.0 : 2.2);
  const air = 0.35;
  let p: V3 = add(pivAt(0), [0, 0, -CHAIN]);
  let prev: V3 = [p[0] - pace / sub_, p[1], p[2]];
  const loops = 8;
  const outDir: V3[] = [];
  const firstNext: V3[] = [];
  for (let lp = 0; lp < loops + 1; lp++) {
    for (let f = 0; f < L; f++) {
      const t0 = lp * L + f;
      if (lp === loops - 1) outDir[f] = norm(sub(p, pivAt(t0)));
      if (lp === loops && f === 0) firstNext[0] = norm(sub(p, pivAt(t0)));
      if (lp === loops) break;
      for (let k = 0; k < sub_; k++) {
        const t = t0 + (k + 1) / sub_;
        const pv = pivAt(t);
        const pvPrev = pivAt(t - 1 / sub_);
        const vel = mul(sub(p, prev), 1 / dt);
        const pivVel = mul(sub(pv, pvPrev), 1 / dt);
        // (damped toward moving with her fist; and the air)
        const acc = add([0, 0, -G], add(mul(sub(vel, pivVel), -hold(f)), mul(vel, -air)));
        let nxt = add(p, add(sub(p, prev), mul(acc, dt * dt)));
        // (the chain: its length kept; and her body: the censer bumps off it, losing its way into her)
        nxt = add(pv, mul(norm(sub(nxt, pv)), CHAIN));
        let hitN: V3 | null = null;
        for (let it = 0; it < 3; it++) {
          const local: V3 = [nxt[0] - pace * t, nxt[1], nxt[2]];
          const fi = Math.round(f + (k + 1) / sub_) % L;
          const d = distAt(fi, local) - R;
          if (d >= 0) break;
          const e = 0.25;
          const gr = norm([
            distAt(fi, add(local, [e, 0, 0])) - distAt(fi, add(local, [-e, 0, 0])),
            distAt(fi, add(local, [0, e, 0])) - distAt(fi, add(local, [0, -e, 0])),
            distAt(fi, add(local, [0, 0, e])) - distAt(fi, add(local, [0, 0, -e])),
          ], [0, -1, 0]);
          nxt = add(nxt, mul(gr, -d));
          nxt = add(pv, mul(norm(sub(nxt, pv)), CHAIN));
          hitN = gr;
        }
        let back = sub(nxt, p);
        if (hitN) {
          // (its way into her taken off, and a little bounce)
          const vn = dot(sub(back, sub(pv, pvPrev)), hitN);
          if (vn < 0) back = sub(back, mul(hitN, vn * 1.2));
        }
        prev = sub(nxt, back);
        p = nxt;
      }
    }
  }
  // (the join: what is left over spread over the loop)
  const miss = sub(firstNext[0], outDir[0]);
  const dir = outDir.map((d, f) => norm(add(d, mul(miss, f / L))));
  // (the coals: on the censer's top, toward her fist from its middle; carried in the floor's frame back to hers)
  const coal = dir.map((d, f) => {
    const s = plainAt(m, f);
    const fr = fistFrom(s);
    return add(fr, mul(d, CHAIN - 2.6 * 1.4));
  });
  const sw = { dir, coal };
  swings.set(m, sw);
  return sw;
}

// ---------------------------------------------------------------------------------------------
// What follows her

function moreBase(m: MMove, f: number): MatronMore {
  const L = LONG[m];
  const at = (k: number): number => (((f - k) % L) + L) % L;
  const sw = swingOf(m);
  const now = solvedAt(m, at(0));
  const was3 = solvedAt(m, at(3));
  const cap = (v: V3, c: number): V3 => {
    const n = len(v);
    return n > c ? mul(v, c / n) : v;
  };
  const going = m === 'run' ? 1 : m === 'walk' ? 0.35 : 0;
  // (her hem lags her hips and is blown back by her going; her veil lags her head)
  const hem0 = cap(add(mul(sub(was3.pelvis, now.pelvis), 0.9), [-1.6 * going, 0, 0]), 2.2);
  const hem: V3 = [hem0[0], hem0[1], 0];
  const veil = cap(add(mul(sub(was3.head, now.head), 0.6), [-1.4 * going, 0, 0.3 * going]), 2.0);
  // (the smoke: where the coals were these last frames, risen since and left behind as she goes)
  const smoke: V3[] = [];
  // (in her going the smoke is torn off short)
  const trail = m === 'idle' ? 10 : m === 'walk' ? 6 : 4;
  for (let k = 0; k <= trail; k++) {
    const c = sw.coal[at(k)];
    const drift = Math.sin((f - k) * 0.35) * 0.25 * k;
    smoke.push([c[0] - PACE[m] * k * 0.6 - 0.15 * k, c[1] + drift, c[2] + 0.85 * k]);
  }
  let flare = 0;
  if (m === 'idle') flare = idleAt(f).flare;
  const per = m === 'idle' ? 30 : L / 2;
  return {
    chain: sw.dir[at(0)],
    hem,
    veil,
    wardTurn: m === 'idle' ? 6 * Math.sin((f / L) * Math.PI * 2) : 3 * Math.sin((f / L) * Math.PI * 2),
    wardPulse: 0.5 + 0.5 * Math.sin((f / per) * Math.PI * 2),
    flare,
    smoke,
    bell: m === 'run' ? 0.6 : 0,
  };
}

// THE CENSER TURNS ON ITS CHAIN (18 Dec 2026): its four spikes round it were set square to her front, and as it swung
// against her skirt in her stance a spike's point went into it (the ball itself bumping clear: the swing found it as a
// ball). A censer hung on a chain turns on it: so at each frame it is turned, as little as will do and never fast, to
// bring its spikes round off her. The swing itself is left as it was.
const spins = new Map<MMove, number[]>();
const DEG = Math.PI / 180;
// (each frame of a move sculpted once for these: the censer's ball, and her solids that the censer's spikes and the smoke
// must keep out of)
interface Near { c: V3; cx: V3; cy: V3; solids: Prim[]; her: Prim[] }
const nears = new Map<MMove, Near[]>();
function nearOf(m: MMove): Near[] {
  const got = nears.get(m);
  if (got) return got;
  const frames = Array.from({ length: LONG[m] }, (_, f) => {
    const fig = sculptMatron('WB', 0, bonesAt(m, f), moreBase(m, f));
    const ball = fig.sc.prims.find((p) => p.piece === 'censer' && p.tag === 'body') as unknown as { c: V3; axes: [V3, V3, V3] };
    const solids = fig.sc.prims.filter((p) => !p.carve && (BODY.has(p.piece) || ((p.piece === 'armL' || p.piece === 'armR') && !HANDS.has(p.tag ?? ''))));
    const her = fig.sc.prims.filter((p) => !p.carve && (BODY.has(p.piece) || p.piece === 'armL' || p.piece.startsWith('armR')));
    return { c: ball.c, cx: norm(ball.axes[0]), cy: norm(ball.axes[1]), solids, her };
  });
  nears.set(m, frames);
  return frames;
}
function spinOf(m: MMove): number[] {
  const got = spins.get(m);
  if (got) return got;
  const L = LONG[m];
  const K = 1.4;
  const frames = nearOf(m);
  const clear = (f: number, phi: number): number => {
    const { c, cx, cy, solids } = frames[f];
    let d = Infinity;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4 + phi;
      const way = add(mul(cx, Math.cos(a)), mul(cy, Math.sin(a)));
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const q = add(c, mul(way, (2.4 + 2.0 * t) * K));
        const r = 0.8 * K * (1 - t) + 0.08 * t;
        for (const p of solids) d = Math.min(d, primDist(p, q) - r);
      }
    }
    return d;
  };
  // (from its first setting, frame by frame round the loop three times, each frame's turn found near the last's: as clear as
  // it can be up to a hair more than touching, turned as little as will do; the last time round kept)
  const STEP = 1.5 * DEG;
  let ph = 0;
  let out: number[] = [];
  for (let lp = 0; lp < 3; lp++) {
    out = [];
    for (let f = 0; f < L; f++) {
      let best = -Infinity;
      let pick = ph;
      for (let k = -6; k <= 6; k++) {
        const phi = ph + k * STEP;
        const home = Math.abs(((((phi / DEG) % 90) + 135) % 90) - 45);
        const score = Math.min(clear(f, phi), 0.4) - 0.01 * Math.abs(k) - 0.0015 * home;
        if (score > best) {
          best = score;
          pick = phi;
        }
      }
      ph = pick;
      out.push(ph);
    }
  }
  // (the join: the turn at the loop's end brought round to its start, a quarter turn being the same censer)
  const q = 90 * DEG;
  const miss = ph - out[0] - Math.round((ph - out[0]) / q) * q;
  const spin = out.map((v, f) => v - (miss * f) / L);
  spins.set(m, spin);
  return spin;
}

// THE SMOKE GOES ROUND HER (18 Dec 2026): risen straight up from the coals, the oldest of it went up into the fist that holds
// the chain, in her stance. Smoke parts round what is in its way: each point of it that would be in her, or within a hair of
// her, is carried out to her skin's side and a little off it.
function roundHer(her: Prim[], q: V3): V3 {
  const at = (p: V3): number => {
    let d = Infinity;
    for (const s of her) d = Math.min(d, primDist(s, p));
    return d;
  };
  let p = q;
  for (let it = 0; it < 8; it++) {
    const d = at(p);
    if (d >= 0.5) break;
    const e = 0.2;
    const g = norm([at(add(p, [e, 0, 0])) - at(add(p, [-e, 0, 0])), at(add(p, [0, e, 0])) - at(add(p, [0, -e, 0])), at(add(p, [0, 0, e])) - at(add(p, [0, 0, -e]))], [0, 0, 1]);
    p = add(p, mul(g, 0.5 - d + 0.05));
  }
  return p;
}

/** All that moves over her bones at a frame of a move. */
export function moreAt(m: MMove, f: number): MatronMore {
  const L = LONG[m];
  const i = ((f % L) + L) % L;
  const base = moreBase(m, f);
  const her = nearOf(m)[i].her;
  return { ...base, smoke: base.smoke?.map((q) => roundHer(her, q)), spin: spinOf(m)[i] };
}

/** Her sculpted at a frame of a move, truly turned by `turn` (90: from behind). */
export function matronAt(m: MMove, f: number, turn = 0): MatronFigure {
  return sculptMatron('WB', turn, bonesAt(m, f), moreAt(m, f));
}
export function paintMatronAt(m: MMove, f: number, turn = 0): Drawn {
  return paintMatron('WB', turn, 0.3, bonesAt(m, f), moreAt(m, f));
}

// ---------------------------------------------------------------------------------------------
// The checks (every frame measured: his rulebook's How art is made 11)

export function clearOf(fig: MatronFigure, pts: V3[], which: (p: Prim) => boolean): number {
  const solids = fig.sc.prims.filter((p) => !p.carve && which(p));
  let best = Infinity;
  for (const pt of pts) for (const p of solids) best = Math.min(best, primDist(p, pt));
  return best;
}
const BODY = new Set(['torso', 'hips', 'legL', 'legR', 'skirtBack', 'head', 'veil']);
const HANDS = new Set(['fore', 'foreBulge', 'wrist', 'wrap', 'fist', 'fingers', 'knuckle', 'thumb', 'palm', 'finger']);

export interface MCheck {
  move: MMove;
  frames: number;
  lines: string[];
  ok: boolean;
}
export function checkMatron(m: MMove): MCheck {
  const L = LONG[m];
  const lines: string[] = [];
  let ok = true;
  let worstKnee = 180;
  let kneeBack = 1;
  let elbowBad = 0;
  let stretch = 0;
  let slip = 0;
  let sink = 0;
  let censerBody = Infinity;
  let wardBody = Infinity;
  let chainUp = -1;
  const balls: Record<'L' | 'R', (V3 | null)[]> = { L: [], R: [] };
  for (let f = 0; f < L; f++) {
    const fig = matronAt(m, f);
    const s = fig.s;
    const fwd: V3 = norm([s.hips[0][0], s.hips[0][1], 0]);
    for (const side of ['L', 'R'] as const) {
      const hip = side === 'L' ? s.hipL : s.hipR;
      const knee = side === 'L' ? s.kneeL : s.kneeR;
      const ankle = side === 'L' ? s.ankleL : s.ankleR;
      const toe = side === 'L' ? s.toeL : s.toeR;
      const heel = side === 'L' ? s.heelL : s.heelR;
      const line = norm(sub(ankle, hip));
      const off = sub(sub(knee, hip), mul(line, dot(sub(knee, hip), line)));
      const footFwd = norm([toe[0] - heel[0], toe[1] - heel[1], 0]);
      if (len(off) > 0.05) kneeBack = Math.min(kneeBack, dot(norm(off), norm(add(footFwd, fwd))));
      const ang = (Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(hip, knee)), norm(sub(ankle, knee)))))) * 180) / Math.PI;
      worstKnee = Math.min(worstKnee, 180 - ang);
      stretch = Math.max(stretch, Math.abs(len(sub(knee, hip)) - B.thigh), Math.abs(len(sub(ankle, knee)) - B.shank));
      sink = Math.min(sink, toe[2] - GROUND, heel[2] - GROUND);
      const down = toe[2] - GROUND < 0.3;
      balls[side].push(down ? [toe[0] + PACE[m] * f, toe[1], toe[2]] : null);
    }
    for (const side of ['L', 'R'] as const) {
      const sh = side === 'L' ? s.shoulderL : s.shoulderR;
      const el = side === 'L' ? s.elbowL : s.elbowR;
      const ha = side === 'L' ? s.handL : s.handR;
      stretch = Math.max(stretch, Math.abs(len(sub(el, sh)) - B.upperArm), Math.abs(len(sub(ha, el)) - B.foreArm));
      const ua = norm(sub(el, sh));
      const fa = norm(sub(ha, el));
      const foldTo = sub(fa, mul(ua, dot(fa, ua)));
      if (len(cross(ua, fa)) > 0.08 && dot(norm(foldTo), s.chest[0]) < -0.55) elbowBad++;
    }
    // the censer (its ball and the spikes' reach) never into her body, legs, head or veil; the ward never into her
    const cen = fig.sc.prims.filter((p) => p.piece === 'censer' && p.tag === 'body')[0] as unknown as { c: V3 };
    const ball: V3[] = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const b = ((i * 7) % 26) / 26 * Math.PI - Math.PI / 2;
      ball.push(add(cen.c, mul([Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], 2.7 * 1.4)));
    }
    censerBody = Math.min(censerBody, clearOf(fig, ball, (p) => BODY.has(p.piece)));
    const w = fig.ward;
    if (w) {
      const side = norm(cross(w.up, w.n));
      const pts: V3[] = [];
      for (const x of [-1, -0.5, 0, 0.5, 1]) for (const y of [-1, -0.5, 0, 0.5, 1]) pts.push(add(w.c, add(mul(side, x * w.hw * 0.9), mul(w.up, y * w.hh * 0.9))));
      wardBody = Math.min(wardBody, clearOf(fig, pts, (p) => BODY.has(p.piece) || p.piece.startsWith('armR') || p.piece === 'censer'));
    }
    chainUp = Math.max(chainUp, (fig.more?.chain ?? [0, 0, -1])[2]);
  }
  for (const side of ['L', 'R'] as const) {
    const b = balls[side];
    for (let f = 0; f < L; f++) {
      const a = b[f];
      const c = b[(f + 1) % L];
      if (!a || !c || (m !== 'idle' && f === L - 1)) continue;
      slip = Math.max(slip, Math.hypot(a[0] - c[0], a[1] - c[1]));
    }
  }
  const step = (f: number): number => {
    const a = solvedAt(m, f % L);
    const b2 = solvedAt(m, (f + 1) % L);
    const ca = swingOf(m).dir[f % L];
    const cb = swingOf(m).dir[(f + 1) % L];
    return Math.max(len(sub(a.handR, b2.handR)), len(sub(a.handL, b2.handL)), len(sub(a.head, b2.head)), len(sub(a.pelvis, b2.pelvis)), len(sub(ca, cb)) * CHAIN);
  };
  const steps = Array.from({ length: L }, (_, f) => step(f));
  const joinFirst = (() => {
    const a = solve(B, bonesOf(poseOf(m, L)) as Posed);
    const b2 = solvedAt(m, 0);
    return len(sub(a.handR, b2.handR)) + len(sub(a.head, b2.head)) + len(sub(a.pelvis, b2.pelvis));
  })();
  const say = (good: boolean, text: string): void => {
    if (!good) ok = false;
    lines.push(`${good ? 'ok  ' : 'BAD '} ${text}`);
  };
  say(kneeBack > 0.2, `knees bend forward only (worst: ${kneeBack.toFixed(2)} of the way forward, 1 straight ahead)`);
  say(worstKnee > 2, `no knee locked or past straight (least bend ${worstKnee.toFixed(1)} degrees)`);
  say(elbowBad === 0, `elbows bend their own way only (${elbowBad} arms wrong)`);
  say(stretch < 0.05, `no bone stretches (most ${stretch.toFixed(3)})`);
  say(sink > -0.3, `nothing sinks into the floor (lowest ${sink.toFixed(2)})`);
  say(slip < 0.35, `a foot down stays put on the floor (most it moves in a frame: ${slip.toFixed(2)})`);
  say(censerBody > 0, `the censer never passes into her body, legs, head or veil (nearest ${censerBody.toFixed(2)})`);
  say(wardBody > 0, `the ward never passes into her, her flail arm or the censer (nearest ${wardBody.toFixed(2)})`);
  lines.push(`     the censer's highest swing: its chain ${chainUp > 0 ? 'above' : 'below'} level (${(Math.asin(Math.max(-1, Math.min(1, chainUp))) * 180 / Math.PI + 90).toFixed(0)} degrees from hanging)`);
  say(joinFirst < 1e-6, `the loop joins: a frame past the last is the first (${joinFirst.toExponential(1)})`);
  const mean = steps.reduce((a, b2) => a + b2, 0) / L;
  say(steps[L - 1] <= Math.max(...steps.slice(0, L - 1)) + 1e-9, `the join moves no more than the frames do (last to first ${steps[L - 1].toFixed(2)}, mean ${mean.toFixed(2)}, most ${Math.max(...steps).toFixed(2)})`);
  return { move: m, frames: L, lines, ok };
}
