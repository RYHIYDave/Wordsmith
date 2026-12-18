// THE GLADIATOR MOVING: HIS STANCE AND HIS RUN, AT 30 FRAMES A SECOND (heroes6, 11 Dec 2026). A MOCK-UP: A FILM FOR THE
// OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His pick of the Gladiator, 10 Dec 2026: “10 with the griffin’s shield.  Red tho, not purple”; of the sword: “Do a little
// better on the Gladius.  Besides that he’s good”, and of the three made, “A Champion's gladius (Recommended)”. His order for
// the new heroes: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their idle stance in
// 30fps.  Then we'll start designing moves and traits”. To every hero's maker, 11 Dec 2026: “I need you to have all the agents
// read the art rulesets.  The stances, walks, and even bulk and wireframes need to be unique to each character”. And of the
// Gladiator himself, his picks the same day: his nature “Proud crowd-pleaser (Recommended)”; how he moves “Showman's footwork
// (Recommended)”; known at a glance by “The crested helm”; and for later, three ways to fight (sword and shield, one sword, two
// swords), so nothing of his body or stance may need the shield.
//
// HIS OWN BODY (GLADIATOR_BUILD), under the look he picked (helm, crest, shield, gladius, kit and colours as they are): not the
// Brawler's V of a boxer (wide shoulders over a narrow waist, long arms), but an arena champion's column: a deep barrel of a
// chest, a thick waist of muscle, hips and thighs as solid as his trunk, on legs a little shorter; the trunk long.
// HIS WEIGHT: centred between his feet over soft knees, his feet flat and light under him (not up on his toes, as the
// Brawler is), his chest up and his chin up: balanced, ready to circle either way.
// HOW HE MOVES (his rulebook's Movement 2, in its own words): “a showman's footwork”. Light and balanced for his size, never a
// plod; proud, unhurried, everything done with a flourish and done for the crowd.
//
// HIS STANCE (idleAt, 90 frames, 3 s): his guard, the shield up before him, the gladius low at his right hip, breathing slow,
// his weight rolling a little from foot to foot, his crest swaying after his head. HIS HABIT, A CROWD-PLEASER'S: he brings the
// gladius up before his face in a salute (its steel catches the light: a glint of the friend's cyan at its point), sweeps it
// out and down to his side, throws his shield arm up high and his chest out, chin up, and turns his head slowly across the
// crowd (“are you not entertained”), then gives the blade a turn over in his fist as he settles back into his guard.
//
// HIS RUN (runAt, 18 frames, 0.6 s, two strides): the game carries him at a hero's pace, so it is a run; his is a showman's:
// upright, chest out and chin up, the shield carried before him, his sword hand easy at his side giving the blade a turn
// each stride; he lands light on the ball of each foot, which stays where it lands on the floor while he goes over it (three
// frames), and springs off it; his hips swing with his legs and his chest against them; the crest and the loincloth stream
// back and follow his bob.
//
// Every frame is measured (checkGladiator): his knees and elbows bend only their own way, his limbs never stretch, his feet
// stay where they are put while they are down and nothing sinks into the floor, the gladius never passes into his shield, his
// body, helm or crest, the shield never into his helm, crest or body, and the loop comes round to its first frame with no jump.

import { add, buildOf, cross, dot, len, mul, norm, solve, standing, sub } from '../../art/skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../../art/skeleton';
import { CYAN } from '../../art/kit';
import type { Ramp } from '../../art/kit';
import type { GameView } from '../../art/skin';
import { draw, primDist } from '../sculpt';
import type { Drawn, Prim } from '../sculpt';
import { CREST_CANVAS, CREST_STANCE, GLADIUS_LOOKS, sculptCrestbearer } from './sculpt_crestbearer';
import type { CrestFigure, CrestLook, CrestMore } from './sculpt_crestbearer';

/** Thirty a second. */
export const GFPS = 30;

// ---------------------------------------------------------------------------------------------
// His body

/**
 * HIS OWN BUILD: an arena champion's column. (The Brawler's is the V of a boxer: shoulders 1.4 over a waist of 0.84 and hips
 * of 0.94, long arms, up on his toes. His: shoulders a little narrower, the chest deeper, the waist and hips as thick as the
 * chest is broad, limbs heavy, the legs a little shorter and the trunk longer.)
 */
export const GLADIATOR_SHAPE = { shoulders: 1.3, chest: 1.32, depth: 1.24, waist: 1.02, hips: 1.1, legs: 0.92, arms: 1.0, limbs: 1.34, trunk: 1.06, pad: 1.2 };
/** His pick, the Champion with the Griffin's shield in red and gladius A, on his own body. */
export const GLADIATOR: CrestLook = {
  ...GLADIUS_LOOKS[0],
  id: 'gladiator',
  name: 'The Gladiator',
  line: 'His pick: the Champion with the Griffin\'s round shield in red and the Champion\'s gladius, on a champion\'s body of his own.',
  tall: 57,
  shape: GLADIATOR_SHAPE,
};
export const GLADIATOR_BUILD: Build = buildOf(GLADIATOR.tall, GLADIATOR.head, GLADIATOR.shape);

/**
 * HIS STANCE: balanced, upright and proud: his feet a shoulder's width apart and flat, the shield foot forward and the back foot
 * turned out, his knees soft, his chest up and his chin up; the shield up before him on his left forearm (his left fist where
 * it would be in any guard, shield or none), the gladius low at his right hip, its point up and in at his foe.
 */
export const GLAD_STANCE: Bones = {
  ...standing(GLADIATOR_BUILD),
  ...CREST_STANCE,
  pz: -3.2, pitch: 2, bend: 4, hunch: 1, shrug: 0.1, faceUp: 5,
  lfx: 6.2, lfy: 3.4, lfz: 0, lfp: 0, lft: 14, lk: 22,
  rfx: -5.4, rfy: -4.0, rfz: 0, rfp: 0, rft: -32, rk: -24,
  // (18 Dec 2026: the shield WORN on his left forearm, sculpt_crestbearer.ts `worn`: his forearm carried square across the back
  // of the shield where it stood before, so that strapped along it the shield faces as it did (0.997 of the old way), its middle
  // within 1.9 of the old place, the forearm 0.07 off square to its face and 0.18 off level; found by a measured search)
  lhx: 9, lhy: 8, lhz: -6, le: 90,
} as Bones;

// ---------------------------------------------------------------------------------------------
// Keys and easing

type Ease = 'io' | 'in' | 'out' | 'lin';
/** A pose of his: his bones (only what changes from his stance) and what moves over them (CrestMore: the wrist). */
export type GQ = Partial<Bones> & { wrist?: number; cock?: number };
interface GKey {
  f: number;
  q: GQ;
  e?: Ease;
}
const eased = (e: Ease | undefined, u: number): number => {
  const v = Math.max(0, Math.min(1, u));
  if (e === 'lin') return v;
  if (e === 'in') return v * v * v;
  if (e === 'out') return 1 - (1 - v) ** 3;
  return v * v * (3 - 2 * v);
};
/** The keys' pose at a frame: each number eased from key to key (what a key does not name is as his stance). */
function keyed(keys: GKey[], f: number, base: Record<string, number>): Record<string, number> {
  const names = new Set<string>();
  for (const k of keys) for (const n of Object.keys(k.q)) names.add(n);
  const val = (k: GKey, n: string): number => ((k.q as Record<string, number>)[n] ?? base[n] ?? 0);
  const out: Record<string, number> = {};
  let i = 0;
  while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = eased(b.e, (f - a.f) / (b.f - a.f));
  for (const n of names) out[n] = val(a, n) + (val(b, n) - val(a, n)) * u;
  return out;
}

// ---------------------------------------------------------------------------------------------
// His stance

export const IDLE_LONG = 90;
/** The salute held: the frames the blade stands before his face (its point catches the light the first of them). */
export const SALUTE_AT = [20, 28];

/**
 * THE SALUTE: the gladius stood straight up before his face, its hilt at his chin, its flat to the crowd; his chest up.
 * SALUTE_HAND was found by measuring (fitHand with saluteCost: the hand's place along his chest, the elbow and the wrist that
 * stand the blade upright a hand's breadth before his face, clear of his helm's brim and his crest) and is checked again with
 * every frame (checkGladiator).
 */
export const SALUTE_HAND: number[] = [3.21, -5.58, 24.91, -38.65, 45.42];
/** On the way up to the salute, where the hand passes (viaCost: the blade clear of him and his shield all the way). */
export const SALUTE_VIA: number[] = [1.09, -6.46, 6.8, -39.94, 49.92];
/** THE SWORD THROWN UP (throwUpCost, 18 Dec 2026): forward, left and up along his chest, the elbow, the wrist, the cock. */
export const THROW_HAND: number[] = [-6.36, -3.53, 47.72, 37.25, 43.28, 65.41];
/** THE SWEEP: the sword swept out to his right side and down, his arm long, the blade pointing out and down (OUT_HAND: measured the same way, outCost). */
export const OUT_HAND: number[] = [-14.01, -8.44, -3.09, -0.19, -18.69];
/** THE SWEEP'S WAY OUT (sweepMidCost): his arm out at his right side at his chest's height, the blade level and pointing away. */
export const SWEEP_MID: number[] = [-9.99, -13.99, -0.01, -79.79, 2.6];
/** (18 Dec 2026) HIS ARM HANGING AT HIS SIDE on the rise from the low rest to the guard: from his stance's hand, forward, left, up, the elbow's swing. */
export const HANG_HAND: number[] = [-6.4, -6, -5.4, -30];
export const SAL_BODY: GQ = { bend: GLAD_STANCE.bend - 4, hunch: 0, faceUp: GLAD_STANCE.faceUp + 4, faceTurn: GLAD_STANCE.faceTurn + 4, pz: GLAD_STANCE.pz + 0.6 };
/** The sword hand moved from its place in his stance by `v`: forward, left and up along his chest, the elbow's swing, the wrist. */
export const handPose = (v: readonly number[]): GQ => {
  const S = GLAD_STANCE;
  return { rhx: S.rhx + v[0], rhy: S.rhy + v[1], rhz: S.rhz + v[2], re: (S.re ?? 0) + v[3], wrist: v[4], ...(v.length > 5 ? { cock: v[5] } : {}) };
};
/** THE ROAR: his chest out, his chin up; the shield kept worn on his bent arm, lifted a little (never thrown out). */
const ROAR_BODY = (turn: number, k = 1): GQ => {
  const S = GLAD_STANCE;
  return {
    lhx: S.lhx + 2.0 * k, lhy: S.lhy + 3.0 * k, lhz: S.lhz + 8.0 * k, le: (S.le ?? 0) + 0 * k,
    bend: S.bend - 7 * k, hunch: 0, shrug: 0.35 * k, faceUp: S.faceUp + 12 * k, faceTurn: turn, pz: S.pz + 1.0 * k, twist: S.twist - 4 * k,
    pitch: S.pitch - 3 * k,
  };
};

/**
 * THE HABIT'S KEYS (frames 0 to 90; the breath and the rolling weight run under them): his guard; the salute; the sweep out
 * and down; the roar, his head turning across the crowd and a beat of it pumped; back into his guard with the blade turned
 * over in his fist and snapped back; his guard again.
 */
function habitKeys(): GKey[] {
  const S = GLAD_STANCE;
  const SWEEP_KEY_BODY: GQ = { ...SAL_BODY, ...ROAR_BODY(S.faceTurn - 6, 0.3) };
  const up: GQ = { ...SAL_BODY, ...handPose(THROW_HAND) };
  const out: GQ = handPose(OUT_HAND);
  const keys: GKey[] = [
    { f: 0, q: {} },
    { f: 8, q: {} },
    // (18 Dec 2026) THE SWORD THROWN UP TO THE CROWD, big and simple: a dip to gather, one clean arc up on a long arm, the
    // elbow opening like a hinge and the wrist cocking the blade into the arm's line to the sky; held, his chin up; pumped once;
    // then one arc down to his side
    { f: 10, q: { rhz: S.rhz - 1.6, rhy: S.rhy - 4.5, rhx: S.rhx + 1.5, bend: S.bend + 2, pz: S.pz - 0.4 }, e: 'io' },
    // (on the way up, the fist out at his right at his shoulder's height, the blade already up: so that it swings up with the arm
    // and never turns over through his line)
    { f: 15, q: { ...SAL_BODY, ...handPose([3.21, -5.58, 24.91, -38.65, 45.42, 20]) }, e: 'io' },
    { f: SALUTE_AT[0], q: up, e: 'io' },
    { f: 23, q: { ...up, faceUp: (up.faceUp as number) + 1 }, e: 'io' },
    { f: 25.5, q: { ...up, rhz: (up.rhz as number) + 1.4, faceUp: (up.faceUp as number) + 3, pz: (up.pz as number) + 0.4 }, e: 'out' },
    { f: SALUTE_AT[1], q: { ...up, faceUp: (up.faceUp as number) + 1 }, e: 'io' },
    // swept out and down to his side (quick, a flourish), as his shield arm goes up: the roar
    // (out at his side at his chest's height first, the blade level and pointing away: it turns down out there, not across him)
    // (down the way it went up: out past his right shoulder first, the blade still up, so that it never comes down across his helm)
    { f: 33, q: { ...SAL_BODY, ...handPose([3.21, -5.58, 24.91, -38.65, 45.42, 20]) }, e: 'io' },
    // (18 Dec 2026, the dispatcher's 22:40 UTC: down from the salute the arm comes down before his chest, the elbow dropped
    // beside his ribs (ARM_LIFT.idle f34-f38), then sweeps out and down at his side to the rest, the elbow never drawn behind
    // his back; an even pace, so that no frame jumps)
    { f: 38, q: { ...SWEEP_KEY_BODY, ...handPose(SWEEP_MID), rhz: S.rhz + (-7) }, e: 'lin' },
    { f: 39, q: { ...out, ...ROAR_BODY(S.faceTurn - 16, 0.6) }, e: 'io' },
    { f: 42, q: { ...out, ...ROAR_BODY(S.faceTurn - 22) }, e: 'io' },
    // his head turned slowly across the crowd; a beat pumped (his chest and his arms up a little more), and held
    { f: 46, q: { ...out, ...ROAR_BODY(S.faceTurn + 10) }, e: 'io' },
    { f: 50, q: { ...out, ...ROAR_BODY(S.faceTurn + 14, 1.12), rhz: (out.rhz as number) + 1.2 }, e: 'out' },
    { f: 53, q: { ...out, ...ROAR_BODY(S.faceTurn + 8) }, e: 'io' },
    // back into his guard, the blade turned over in his fist on the way, and snapped back
    { f: 67, q: { wrist: -24, re: (S.re ?? 0) - 4, rhz: S.rhz + 0.8, faceTurn: S.faceTurn + 4 }, e: 'io' },
    { f: 72, q: { wrist: 4, rhz: S.rhz + 0.2 }, e: 'io' },
    { f: 77, q: { wrist: 0 }, e: 'io' },
    { f: IDLE_LONG, q: {} },
  ];
  // (the rise from the low rest back into the guard: the arm hangs nearly straight down at his side as the hand comes
  // forward past his hip, so that the elbow stays at his side and never swings behind his back on the way)
  const at = 59.5;
  const mid = keyed(keys, at, GLAD_STANCE as unknown as Record<string, number>) as GQ;
  const S2 = GLAD_STANCE;
  keys.splice(keys.findIndex((k) => k.f > at), 0, { f: at, q: { ...mid, rhx: S2.rhx + HANG_HAND[0], rhy: S2.rhy + HANG_HAND[1], rhz: S2.rhz + HANG_HAND[2], re: (S2.re ?? 0) + HANG_HAND[3] }, e: 'io' });
  return keys;
}

/** His breath (in, 0 to 1) at a frame: two deep breaths a round, in slowly, out a little quicker. */
function breathAt(f: number): number {
  const u = ((f % 45) + 45) % 45 / 45;
  const k = u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45;
  return k * k * (3 - 2 * k);
}

let HABIT: GKey[] | null = null;
/** His stance at a frame (a fraction of a frame too). */
export function idleAt(f: number): GQ {
  const S = GLAD_STANCE as unknown as Record<string, number>;
  const u = ((f % IDLE_LONG) + IDLE_LONG) % IDLE_LONG;
  const h = keyed((HABIT ??= habitKeys()), u, S);
  return breathed(h, breathAt(f), Math.sin((f / IDLE_LONG) * Math.PI * 2));
}
/** A pose of his stance with his breath `b` and his weight rolled `w` over it. */
export function breathed(h: Record<string, number>, b: number, w: number): GQ {
  const S = GLAD_STANCE as unknown as Record<string, number>;
  const g = (n: string): number => h[n] ?? S[n] ?? 0;
  return {
    ...h,
    // the breath: his chest lifts and opens, his shoulders rise, the shield and the sword ride up on it
    pz: g('pz') + 0.45 * b, bend: g('bend') - 2.2 * b, shrug: g('shrug') + 0.18 * b, faceUp: g('faceUp') + 1.5 * b,
    lhz: g('lhz') + 0.7 * b, rhz: g('rhz') + 0.7 * b,
    // his weight rolling slowly from his back foot onto his shield foot and back
    px: g('px') + 0.5 * w, py: g('py') + 0.7 * w, roll: g('roll') - 1.5 * w, yaw: g('yaw') + 2 * w,
  };
}

// ---------------------------------------------------------------------------------------------
// Fitting a hand to what it must do (measured, never by eye)

/** His figure in a pose of his stance (no breath), for measuring. */
export function figOf(q: GQ): CrestFigure {
  const { wrist, cock, ...bones } = q;
  return sculptCrestbearer(GLADIATOR, 0, { ...GLAD_STANCE, ...bones, lhIn: 0, rhIn: 0 }, { wrist: wrist ?? 0, cock: cock ?? 0 });
}
const notSwordHand = (p: Prim): boolean => p.piece !== 'sword' && !(p.piece === 'armR' && /wrist|fist|fingers|knuckle|thumb/.test(p.tag ?? ''));
/** How near the blade comes to everything of him but the sword and its fist (negative: inside). */
export function bladeNear(fig: CrestFigure): number {
  return clearOf(fig, bladePoints(fig), notSwordHand);
}
/** THE SALUTE'S MEASURE (0 is perfect): the grip a hand's breadth before his face at his chin, the blade upright, its flat to the eye, clear of him. */
export function saluteCost(v: readonly number[]): number {
  const fig = figOf({ ...SAL_BODY, ...handPose(v) });
  const g = fig.geo;
  const s = fig.s;
  const [hf, , hu] = s.face;
  const R = GLADIATOR_BUILD.headR;
  const grip = sub(g.root, mul(g.P, 4.6));
  const want = add(s.head, add(mul(hf, R[0] * 1.6 + 4.5), mul(hu, -R[2] * 0.75)));
  const up = dot(g.P, [0, 0, 1]);
  const eye = norm([0.612, -0.612, 0.5]);
  const clear = bladeNear(fig);
  return 0.4 * len(sub(grip, want)) ** 2 + 25 * (1 - up) ** 2 + 1.5 * (1 - Math.abs(dot(g.NB, eye))) + 60 * Math.max(0, 1.0 - clear) ** 2;
}
/** THE SWEEP'S MEASURE: his arm long, out and down at his right side, the blade held low, its point forward and down, clear of him. */
export function outCost(v: readonly number[]): number {
  const fig = figOf(handPose(v));
  const g = fig.geo;
  const s = fig.s;
  const [cf, cl, cu] = s.chest;
  const aim = norm(add(mul(cl, -0.35), add(mul(cu, -0.4), mul(cf, 0.85))));
  const reach = len(sub(s.handR, s.shoulderR)) / (GLADIATOR_BUILD.upperArm + GLADIATOR_BUILD.foreArm);
  const side = dot(norm(sub(s.handR, s.shoulderR)), norm(add(mul(cl, -0.6), add(mul(cu, -0.7), mul(cf, 0.3)))));
  const clear = bladeNear(fig);
  return 6 * (1 - dot(g.P, aim)) + 4 * Math.max(0, 0.86 - reach) ** 2 + 8 * Math.max(0, 0.9 - side) ** 2 + 60 * Math.max(0, 1.0 - clear) ** 2;
}
/** THE SALUTE WITH AN ELBOW (18 Dec 2026; the review: "his sword arm is a stiff bar across his chest ... No elbow shows"): the
 * salute's measure (the blade upright before his face, the grip at his chin), and his upper arm hanging down from his shoulder,
 * the elbow out to his right, the forearm rising a little to his chin: an arm bent before him, not a log laid across him. */
export function saluteCost2(v: readonly number[]): number {
  const fig = figOf({ ...SAL_BODY, ...handPose(v) });
  const s = fig.s;
  const [, cl, cu] = s.chest;
  const fa = GLADIATOR_BUILD.foreArm;
  const ua = GLADIATOR_BUILD.upperArm;
  // (his fist holds the blade square across it, as a fist holds a grip: an upright blade wants a forearm near level; the bend is
  // in the upper arm, hanging down from his shoulder, so that the elbow is seen below and out, the forearm rising a little to
  // his chin)
  const drop = dot(sub(s.shoulderR, s.elbowR), cu) / ua;
  const rise = dot(sub(s.handR, s.elbowR), cu) / fa;
  const out = dot(sub(s.elbowR, s.handR), mul(cl, -1)) / fa;
  // (and the blade leaning, if it leans, out to his right, away from his face, never across it)
  const lean = dot(fig.geo.P, mul(cl, -1));
  return saluteCost(v) + 8 * Math.max(0, 0.35 - drop) ** 2 + 4 * Math.max(0, 0.2 - rise, rise - 0.85) ** 2 + 4 * Math.max(0, 0.25 - out) ** 2 + 6 * Math.max(0, 0.05 - lean) ** 2;
}
/** THE BLADE RAISED TO THE CROWD (18 Dec 2026, in the salute's place: a simpler proud flourish, the brief's leave given if the
 * salute could not be made to read): his sword arm up and out to his right above his head, the elbow soft, the blade up and out
 * from his fist, clear of his helm and his crest. */
export function raiseCost(v: readonly number[]): number {
  const fig = figOf({ ...SAL_BODY, ...handPose(v) });
  const g = fig.geo;
  const s = fig.s;
  const [cf, cl, cu] = s.chest;
  const arm = GLADIATOR_BUILD.upperArm + GLADIATOR_BUILD.foreArm;
  const high = dot(sub(s.handR, s.head), cu);
  const side = dot(sub(s.handR, s.shoulderR), mul(cl, -1)) / arm;
  const fwd = dot(sub(s.handR, s.shoulderR), cf) / arm;
  const reach = len(sub(s.handR, s.shoulderR)) / arm;
  const up = dot(g.P, [0, 0, 1]);
  const lean = dot(g.P, mul(cl, -1));
  const clear = bladeNear(fig);
  return 0.3 * Math.max(0, 3 - high) ** 2 + 6 * Math.max(0, 0.3 - side) ** 2 + 2 * Math.max(0, -0.05 - fwd, fwd - 0.4) ** 2 + 6 * Math.max(0, 0.75 - reach, reach - 0.95) ** 2
    + 6 * Math.max(0, 0.7 - up) ** 2 + 3 * Math.max(0, 0.0 - lean) ** 2 + 60 * Math.max(0, 1.5 - clear) ** 2;
}
/** THE SWORD THROWN UP TO THE CROWD (18 Dec 2026, the dispatcher's reading of his words and of Animations 1: "BIG and SIMPLE:
 * the sword thrown straight up to the crowd on a long arm, the fist well above his crest, the blade carrying on the arm's line to
 * the sky"): his arm long and up, a little out to his right and forward, the elbow nearly open; the wrist cocked so the blade goes
 * on along the forearm, straight up; clear of his helm and crest. (v[5]: the cock.) */
export function throwUpCost(v: readonly number[]): number {
  const fig = figOf({ ...SAL_BODY, ...handPose(v) });
  const g = fig.geo;
  const s = fig.s;
  const [cf, cl, cu] = s.chest;
  const arm = GLADIATOR_BUILD.upperArm + GLADIATOR_BUILD.foreArm;
  const reach = len(sub(s.handR, s.shoulderR)) / arm;
  const upArm = dot(norm(sub(s.handR, s.shoulderR)), cu);
  const side = dot(sub(s.handR, s.shoulderR), mul(cl, -1)) / arm;
  const fwd = dot(sub(s.handR, s.shoulderR), cf) / arm;
  const fore = norm(sub(s.handR, s.elbowR));
  const along = dot(g.P, fore);
  const up = dot(g.P, [0, 0, 1]);
  const clear = bladeNear(fig);
  // (the fist well above his crest: the crest stands about 15 over his head's middle)
  const over = dot(sub(s.handR, s.head), cu);
  void over;
  return 8 * Math.max(0, 0.9 - reach) ** 2 + 8 * Math.max(0, 0.85 - upArm) ** 2 + 4 * Math.max(0, 0.15 - side, side - 0.45) ** 2 + 2 * Math.max(0, -0.1 - fwd, fwd - 0.3) ** 2
    + 6 * Math.max(0, 0.9 - along) ** 2 + 6 * Math.max(0, 0.9 - up) ** 2 + 60 * Math.max(0, 1.5 - clear) ** 2;
}
/** THE REST AFTER THE SWEEP (18 Dec 2026; the review: "the arm held straight out sideways ... the wrist bent a full right angle
 * down"): his arm hanging easy at his right side, a little forward, the elbow soft; the blade forward and down at the angle a
 * relaxed grip holds it to the forearm (between 70 and 115 degrees), clear of him. */
export function restCost(v: readonly number[]): number {
  const fig = figOf(handPose(v));
  const g = fig.geo;
  const s = fig.s;
  const [cf, cl, cu] = s.chest;
  const arm = GLADIATOR_BUILD.upperArm + GLADIATOR_BUILD.foreArm;
  const drop = dot(sub(s.shoulderR, s.handR), cu) / arm;
  const side = dot(sub(s.handR, s.shoulderR), mul(cl, -1)) / arm;
  const fore = norm(sub(s.handR, s.elbowR));
  const grip = (Math.acos(Math.max(-1, Math.min(1, dot(fore, g.P)))) * 180) / Math.PI;
  const aim = norm(add(mul(cf, 0.75), add(mul(cu, -0.55), mul(cl, -0.3))));
  const clear = bladeNear(fig);
  return 4 * Math.max(0, 0.75 - drop) ** 2 + 4 * Math.max(0, 0.18 - side) ** 2 + 0.002 * Math.max(0, 70 - grip, grip - 115) ** 2 + 3 * (1 - dot(g.P, aim)) + 60 * Math.max(0, 1.2 - clear) ** 2;
}
/** THE SWEEP'S WAY OUT (18 Dec 2026): from the salute the arm swings out to his right side at his chest's height, the blade
 * pointing out level, away from him, before it drops: so that the blade turns from up to down out at his side, not across him. */
export function sweepMidCost(v: readonly number[]): number {
  const fig = figOf(handPose(v));
  const g = fig.geo;
  const s = fig.s;
  const [cf, cl, cu] = s.chest;
  const aim = norm(add(mul(cl, -0.85), mul(cf, 0.5)));
  const arm = sub(s.handR, s.shoulderR);
  const reach = len(arm) / (GLADIATOR_BUILD.upperArm + GLADIATOR_BUILD.foreArm);
  const side = dot(norm(arm), norm(add(mul(cl, -0.85), add(mul(cu, -0.25), mul(cf, 0.45)))));
  const clear = bladeNear(fig);
  return 6 * (1 - dot(g.P, aim)) + 4 * Math.max(0, 0.8 - reach) ** 2 + 8 * Math.max(0, 0.9 - side) ** 2 + 60 * Math.max(0, 1.5 - clear) ** 2;
}
/** On the way up: the blade clear of him all the way from his guard to the salute (the path measured at a dozen points). */
export function viaCost(v: readonly number[]): number {
  const S = GLAD_STANCE as unknown as Record<string, number>;
  const a: GQ = {};
  const b: GQ = { ...handPose(v), ...SAL_BODY };
  const c: GQ = { ...SAL_BODY, ...handPose(SALUTE_HAND) };
  let worst = Infinity;
  for (const [p, q] of [[a, b], [b, c]] as [GQ, GQ][]) {
    const keys = new Set([...Object.keys(p), ...Object.keys(q)]);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const m: Record<string, number> = {};
      for (const k of keys) {
        const x = (p as Record<string, number>)[k] ?? S[k] ?? 0;
        const y = (q as Record<string, number>)[k] ?? S[k] ?? 0;
        m[k] = x + (y - x) * t;
      }
      const fig = figOf(m as GQ);
      worst = Math.min(worst, bladeNear(fig), clearOf(fig, bladePoints(fig), (pp) => pp.piece === 'shield'));
    }
  }
  // (and the way short: the via near the straight way between)
  const mid = SALUTE_HAND.map((x) => x * 0.5);
  const off = Math.hypot(...v.slice(0, 3).map((x, i) => x - mid[i]));
  return 60 * Math.max(0, 1.2 - worst) ** 2 + 0.02 * off * off;
}
/** The search that found SALUTE_HAND, OUT_HAND and SALUTE_VIA: a spread of starts over what his arm can reach, the best walked down to the nearest fit. */
export function fitHand(cost0: (v: readonly number[]) => number, lo: number[], hi: number[], tries = 500, seed0 = 7): number[] {
  // (never outside what his arm can do: the wrist turned no more than a real one turns, the elbow no further round)
  const cost = (v: readonly number[]): number => cost0(v) + 10 * v.reduce((acc, x, i) => acc + Math.max(0, x - hi[i], lo[i] - x) ** 2, 0);
  let seed = seed0;
  const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const starts: { v: number[]; c: number }[] = [];
  for (let n = 0; n < tries; n++) {
    const v = lo.map((l, i) => l + (hi[i] - l) * rnd());
    starts.push({ v, c: cost(v) });
  }
  starts.sort((x, y) => x.c - y.c);
  let best = starts[0].v;
  let bc = starts[0].c;
  for (const st of starts.slice(0, 6)) {
    let cur = st.v;
    let cc = st.c;
    const steps = [2, 2, 2, 12, 15, 12].slice(0, lo.length);
    for (let round = 0; round < 6; round++) {
      let moved = true;
      while (moved) {
        moved = false;
        for (let i = 0; i < lo.length; i++) {
          for (const sg of [1, -1]) {
            const t = cur.slice();
            t[i] += sg * steps[i];
            const c = cost(t);
            if (c < cc) {
              cc = c;
              cur = t;
              moved = true;
            }
          }
        }
      }
      for (let i = 0; i < lo.length; i++) steps[i] /= 2;
    }
    if (cc < bc) {
      bc = cc;
      best = cur;
    }
  }
  return best.map((x) => Math.round(x * 100) / 100);
}

// ---------------------------------------------------------------------------------------------
// His run

export const RUN_LONG = 18;
/** How far the game carries him a frame (his measure; a tile is 32 / sqrt(2/3) of it): the heroes' pace, 4.6 tiles a second. */
export const RUN_TILE = 32 / Math.sqrt(2 / 3);
export const RUN_PACE = (4.6 * RUN_TILE) / GFPS;
/** Each stride: nine frames, the ball of the foot down three of them. */
const STRIDE = RUN_LONG / 2;
const DOWN = 3;
/** Where a ball comes down, and leaves, ahead of the floor point under him (his measure). */
const LAND_AT = 10;
const LEAVE_AT = LAND_AT - RUN_PACE * DOWN;

/** A foot's way through a stride pair: where its BALL is along his forward and up, and how far the foot is tipped toes-down. */
function footAt(t: number): { x: number; z: number; p: number } {
  const u = ((t % RUN_LONG) + RUN_LONG) % RUN_LONG;
  if (u <= DOWN) {
    // down: the ball held where it landed, as the floor goes back under him; landing on the ball, the heel just off the floor,
    // rolling up onto the toes to spring off
    const k = u / DOWN;
    return { x: LAND_AT - RUN_PACE * u, z: 0, p: 14 + 34 * k * k };
  }
  // in the air, as a runner's leg goes: the heel flicked up behind, the knee carried through under his hips, the foot reached
  // out ahead and pawed back onto the floor (his ankle's place along his forward and up, and the foot's tip, at shares of the
  // flight: eased through them)
  return swingAt((u - DOWN) / (RUN_LONG - DOWN));
}
const SWING: [number, number, number, number][] = [
  [0, LEAVE_AT, 0, 48],
  [0.18, LEAVE_AT + 0.5, 3.5, 60],
  [0.4, -4, 5, 55],
  [0.62, 4, 4.5, 28],
  [0.84, LAND_AT + 2, 2, 10],
  [1, LAND_AT, 0, 14],
];
/** The swing between its marks: a smooth curve through them (Catmull-Rom), its ends held. */
function swingAt(v: number): { x: number; z: number; p: number } {
  let i = 0;
  while (i < SWING.length - 2 && v > SWING[i + 1][0]) i++;
  const P0 = SWING[Math.max(0, i - 1)];
  const P1 = SWING[i];
  const P2 = SWING[i + 1];
  const P3 = SWING[Math.min(SWING.length - 1, i + 2)];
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

/** His run at a frame. */
export function runAt(f: number): GQ {
  const S = GLAD_STANCE;
  const ph = (f / RUN_LONG) * Math.PI * 2;
  // (the left foot lands at 0, the right at 9; his hips lowest a frame after each landing, highest in the air)
  const bob = Math.cos(((f - 1) / STRIDE) * Math.PI * 2);
  const l = footAt(f);
  const r = footAt(f + STRIDE);
  const hipTurn = 9 * Math.cos(ph);
  const q: GQ = {
    // upright and proud: his hips swinging with his legs (a showman's swagger), his chest turned back against them
    px: 0.6, py: 0.9 * Math.cos(ph), pz: -0.8 - 1.2 * bob, yaw: -8 + hipTurn, pitch: 6 + 1.0 * bob, roll: -3.5 * Math.cos(ph),
    twist: 5 - 0.8 * hipTurn, bend: 1 + 1.0 * bob, side: 1.5 * Math.cos(ph), hunch: 0, shrug: 0.12,
    faceTurn: -12, faceUp: 6 - 1.0 * bob, faceTilt: 2 * Math.cos(ph),
    // the shield carried up before his chest, riding a beat behind his body's rise and fall
    lhIn: 0, lhx: S.lhx + 0.8, lhy: S.lhy - 0.4, lhz: S.lhz + 2.4 + 0.6 * Math.cos(((f - 3) / STRIDE) * Math.PI * 2), le: (S.le ?? 0) + 4,
    // his sword hand easy at his side, out a little, swinging a little with his stride; the blade held steady in his fist, riding
    // his body's rise and fall a beat behind it (18 Dec 2026, his words: "his sword waggles way too much when running": the blade
    // was turned 26 degrees either way in his fist each stride and the hand swung 2.8 either way: now 3 and 1.2)
    rhIn: 0, rhx: S.rhx + 0.6 - 1.2 * Math.cos(ph), rhy: S.rhy - 1.6, rhz: S.rhz + 0.6 - 0.5 * Math.cos(((f - 2) / STRIDE) * Math.PI * 2), re: (S.re ?? 0) + 6,
    wrist: -8 + 3 * Math.sin(((f + 2) / STRIDE) * Math.PI * 2),
    lfy: 0.8, lft: 6, lk: 8, rfy: -0.8, rft: -8, rk: -8,
  };
  // each foot's ankle put where its ball must be (as a real foot: the ball stays, the heel lifts)
  return { ...q, ...ankleFor('L', l, q), ...ankleFor('R', r, q) };
}

/** The ankle numbers that put a foot's ball where `b` says (along his forward, up), tipped as it says, in the pose `q`. */
function ankleFor(side: 'L' | 'R', b: { x: number; z: number; p: number }, q: GQ): Partial<Bones> {
  const k = side === 'L' ? { x: 'lfx', z: 'lfz', p: 'lfp', toe: 'toeL' as const } : { x: 'rfx', z: 'rfz', p: 'rfp', toe: 'toeR' as const };
  const out: Record<string, number> = { [k.x]: b.x, [k.z]: b.z, [k.p]: b.p };
  for (let i = 0; i < 6; i++) {
    const got = solve(GLADIATOR_BUILD, { ...GLAD_STANCE, ...q, ...out } as Posed)[k.toe];
    out[k.x] += b.x - got[0];
    out[k.z] += b.z + GROUND - got[2];
  }
  return out as Partial<Bones>;
}
/** How high the ball point solve gives sits over the floor when a foot is flat on it. */
const GROUND = (() => {
  const s = solve(GLADIATOR_BUILD, { ...GLAD_STANCE, lfz: 0, lfp: 0 } as Posed);
  return s.toeL[2];
})();

// ---------------------------------------------------------------------------------------------
// His tap: THE THRUST FROM BEHIND THE SHIELD

/**
 * THE TAP (18 Dec 2026, the dispatcher's brief: the gladius's own blow, at a straw man set at his true reach), timed as the
 * Warrior's tap in the game (godot/assets/heroes/clips.json, warrior list 14: 37 frames at 30 a second, the blow landing 0.333
 * seconds in, frame 10): READY his guard (f0); WIND-UP (f1 to f9): his shield foot steps in, the shield punched forward and up
 * as cover, the sword hand drawn back low by his hip, his hips coiled back, his head down behind the rim; STRIKE (f10): the
 * gladius driven straight in past the shield's rim into the straw man's chest, the back leg driving, the hips squared, the
 * blade in line with his forearm; FOLLOW-THROUGH (f10 to f14): his shoulder on past the shield, the blade through, the straw
 * man rocked; RECOVER (f15 to f36): the blade ripped back, a roll of the wrist, the chin lifted to the crowd as he steps back
 * into his guard on light feet.
 */
export const TAP_LONG = 37;
export const TAP_HIT = 10;
const tapKeys = (): GKey[] => {
  const S = GLAD_STANCE;
  const re = S.re ?? 0;
  // (dead ahead: the way his hips face in his guard, level; his lunge goes that way)
  const F = 0.957;
  const L = -0.29;
  // the shield up between him and the straw man, covering his chest and chin, its rim toward it
  const shieldUp: GQ = { lhx: S.lhx + 5, lhy: S.lhy - 3.5, lhz: S.lhz + 8, le: (S.le ?? 0) - 4 };
  // the wind-up: coiled behind the shield, the sword hand drawn back low by his hip
  const coil: GQ = {
    ...shieldUp,
    px: S.px - 1.6 * F, py: S.py - 1.6 * L, pz: S.pz - 1.2, yaw: S.yaw + 12, twist: S.twist + 10, bend: S.bend + 8, hunch: 3,
    faceUp: S.faceUp - 6, faceTurn: S.faceTurn - 4,
    rhx: S.rhx - 9, rhy: S.rhy - 3, rhz: S.rhz - 1, re: re + 10, wrist: 10, cock: 30,
    rk: S.rk - 12,
  };
  // the blow: a full lunge, his whole weight behind the point, the back leg driving
  const reach = (k: number): GQ => ({
    ...shieldUp,
    // (the shield higher as he drops into the lunge, so it still covers his chest and chin)
    lhz: S.lhz + 14, lhx: S.lhx + 6,
    px: S.px + 6.5 * F * k, py: S.py + 6.5 * L * k, pz: S.pz - 3.0, yaw: S.yaw - 8, twist: S.twist - 10, bend: S.bend + 12, hunch: 2,
    faceUp: S.faceUp - 3, faceTurn: S.faceTurn + 4,
    rhx: S.rhx + 17, rhy: S.rhy + 7, rhz: S.rhz + 19, re: re - 10, wrist: -10, cock: 80,
    lfx: S.lfx + 10 * F, lfy: S.lfy + 10 * L, lk: (S.lk ?? 0) + 18,
    rfp: 26, rfz: 2.5, rfx: S.rfx + 1.3, rfy: S.rfy - 0.8, rk: S.rk + 14,
  });
  return [
    { f: 0, q: {} },
    { f: 1, q: { lfz: 0.6, pz: S.pz - 0.2 }, e: 'out' },
    { f: 5, q: { ...coil, lfx: S.lfx + 3 * F, lfy: S.lfy + 3 * L, lfz: 3.0 }, e: 'lin' },
    { f: 8, q: { ...coil, lfx: S.lfx + 8 * F, lfy: S.lfy + 8 * L, lfz: 1.0, pz: S.pz - 1.6 }, e: 'in' },
    // the strike: one frame, the front foot down as the point goes in
    { f: 10, q: reach(1), e: 'in' },
    // held at full reach in the straw, the body still settling forward onto the front foot
    { f: 13, q: { ...reach(1.08), pz: S.pz - 3.3 }, e: 'out' },
    // the blade ripped back out of the straw, his weight back off the front foot
    { f: 17, q: { ...coil, ...shieldUp, lfx: S.lfx + 10 * F, lfy: S.lfy + 10 * L, lfz: 0, px: S.px + 2.4 * F, py: S.py + 2.4 * L, pz: S.pz - 1.2, wrist: -10, cock: 40, faceUp: S.faceUp + 2, hunch: 1 }, e: 'lin' },
    // the showman: the wrist rolled over and back, the chin lifted to the crowd, a light step back
    { f: 22, q: { lfx: S.lfx + 7 * F, lfy: S.lfy + 7 * L, lfz: 1.8, px: S.px + 1.2 * F, py: S.py + 1.2 * L, wrist: -60, cock: 20, faceUp: S.faceUp + 12, faceTurn: S.faceTurn - 14, rhz: S.rhz + 3, rhx: S.rhx + 2 }, e: 'io' },
    { f: 26, q: { lfx: S.lfx + 2 * F, lfy: S.lfy + 2 * L, lfz: 1.4, px: S.px + 0.3 * F, wrist: 20, cock: 10, faceUp: S.faceUp + 10, faceTurn: S.faceTurn - 10, rhz: S.rhz + 1.5 }, e: 'io' },
    { f: 30, q: { lfz: 0, faceUp: S.faceUp + 4, wrist: 0 }, e: 'in' },
    { f: 36, q: {}, e: 'io' },
  ];
};
let TAP: GKey[] | null = null;
/** His tap at a frame. */
export function tapAt(f: number): GQ {
  const S = GLAD_STANCE as unknown as Record<string, number>;
  return keyed((TAP ??= tapKeys()), Math.max(0, Math.min(TAP_LONG - 1, f)), S) as GQ;
}
/**
 * THE STRAW MAN, set at his true reach: where the blade's point is the frame the blow lands, the straw's front face 5.0 short
 * of it (so the point goes 5.0 into the straw), on the line the blade drives along; `STRAW_DIR` that line, level.
 */
let STRAW_C: { at: V3; dir: V3 } | null = null;
export function strawOf(): { at: V3; dir: V3 } {
  if (STRAW_C) return STRAW_C;
  const g = figOf(tapAt(TAP_HIT)).geo;
  const tip = add(g.root, mul(g.P, g.len));
  const dir = norm([g.P[0], g.P[1], 0]);
  STRAW_C = { at: add(tip, mul(dir, STRAW_HALF - 5.0)), dir };
  return STRAW_C;
}
/** The straw chest's half-depth along the blow. */
export const STRAW_HALF = 4.2;
export function strawRock(f: number): number {
  const t = f - TAP_HIT;
  if (t < 0) return 0;
  // (still the frame the blow lands; rocked back by it after, and swinging back and settling)
  // (driven back by the point while it is in, faster and faster, to 24 degrees; then swinging back and settling)
  if (t <= 8) return 24 * (t / 8) ** 2;
  return 24 * Math.exp(-(t - 8) / 7) * Math.cos((t - 8) * 0.45);
}

// ---------------------------------------------------------------------------------------------
// His hold: THE CROWD'S FINISHER

/**
 * THE HOLD (18 Dec 2026, the dispatcher's brief; in the game every enemy within 2 tiles struck, the crowd's favour spent):
 * three straw men round him, all within his reach: one dead ahead, one to his left, one behind and to his right. One great
 * turning cut goes through all three, then a showman's finish.
 * WIND-UP (f1 to f14): he sinks and coils to his left, the sword arm wrapped across to his left hip, the shield tucked to his
 * chest. THE CUT (f14 to f17): a leaping spin to his right, three quarters of a turn in three frames, the sword arm thrown
 * straight out to his right at chest height and the blade on its line, level, through the straw man behind him to the right
 * (f15), to his left (f16), and ahead (f17): each stands exactly where the blade truly passes on its frame. THE FREEZE (f17 to f21): held as it lands. WIND-DOWN (f21 to f34): the last
 * quarter of the turn walked round on his feet back to his facing, the arm coming in. THE SHOWMAN'S FINISH (f34 to f59): the
 * sword thrown up to the crowd, the chin up, then down into his guard.
 */
export const HOLD_LONG = 60;
/** The frames the blade passes through each straw man: behind-right, left, ahead. */
export const HOLD_HITS = [15, 16, 17];
/** How far he has spun at a frame (degrees to his left: the turn is to his right). */
export function holdSpin(f: number): number {
  if (f <= 14) return 0;
  if (f <= 17) return -98 * (f - 14);
  if (f <= 21) return -294;
  if (f <= 34) {
    const u = (f - 21) / 13;
    return -294 - 66 * (u * u * (3 - 2 * u));
  }
  return 0;
}
const holdKeys = (): GKey[] => {
  const S = GLAD_STANCE;
  const re = S.re ?? 0;
  const tuck: GQ = { lhx: S.lhx + 2, lhy: S.lhy - 4, lhz: S.lhz + 6, le: (S.le ?? 0) + 6 };
  const coil: GQ = {
    ...tuck,
    pz: S.pz - 3.4, yaw: S.yaw + 38, twist: S.twist + 22, bend: S.bend + 10, hunch: 3, faceUp: S.faceUp - 4, faceTurn: S.faceTurn + 10,
    rhx: S.rhx + 2, rhy: S.rhy + 13, rhz: S.rhz + 2, re: re + 20, wrist: 30, cock: 40,
    lk: (S.lk ?? 0) + 14, rk: S.rk - 14,
  };
  const sweep: GQ = {
    ...tuck,
    // (the shield drawn in flat to his chest through the turn, its back against him: never an empty ring round his arm)
    lhx: S.lhx - 1, lhy: S.lhy - 7, lhz: S.lhz + 8, le: (S.le ?? 0) + 24,
    pz: S.pz - 0.5, yaw: S.yaw - 10, twist: S.twist - 12, bend: S.bend + 2, hunch: 0, faceUp: S.faceUp + 2, faceTurn: S.faceTurn - 20,
    rhx: S.rhx + 4, rhy: S.rhy - 12, rhz: S.rhz + 9, re: re - 30, wrist: 110, cock: 80,
    // (the leap: both feet off the floor through the turn)
    lfz: 2.4, rfz: 2.4, lk: (S.lk ?? 0) + 10, rk: S.rk - 10,
  };
  const land: GQ = { ...sweep, lfz: 0, rfz: 0, pz: S.pz - 2.6, bend: S.bend + 8, lk: (S.lk ?? 0) + 20, rk: S.rk - 20 };
  const via: GQ = { ...SAL_BODY, ...handPose([3.21, -5.58, 24.91, -38.65, 45.42, 20]) };
  const up: GQ = { ...SAL_BODY, ...handPose(THROW_HAND), faceUp: (SAL_BODY.faceUp ?? 0) + 4 };
  return [
    { f: 0, q: {} },
    // (22:04 UTC, the dispatcher's cure for the wind-up: his chest coiled round to his left sooner and the fist carried further in
    // front of his belly, so that the upper arm comes round his right side and across his front, never laid over his back.
    // The coil at f12, and so the cut, are as approved.)
    { f: 4, q: { ...coil, pz: S.pz - 1.0, yaw: S.yaw + 10, rhy: S.rhy + 4, twist: S.twist + 40, rhx: S.rhx + 6, rhz: S.rhz + 3 }, e: 'io' },
    { f: 12, q: coil, e: 'io' },
    { f: 14, q: { ...coil, pz: S.pz - 3.8 }, e: 'io' },
    { f: 15, q: sweep, e: 'out' },
    { f: 17, q: { ...sweep, lfz: 0.6, rfz: 0.6 }, e: 'lin' },
    { f: 18, q: land, e: 'out' },
    { f: 21, q: { ...land, pz: S.pz - 2.9 }, e: 'lin' },
    { f: 34, q: { ...tuck, rhz: S.rhz + 2, re: re - 4, wrist: 10, faceUp: S.faceUp + 2 }, e: 'io' },
    // (the hand out from his hip before it comes up past his shoulder, so the blade clears him)
    { f: 36, q: { ...tuck, rhz: S.rhz - 1.6, rhy: S.rhy - 4.5, rhx: S.rhx + 1.5, bend: S.bend + 2 }, e: 'io' },
    { f: 40, q: via, e: 'io' },
    { f: 45, q: up, e: 'io' },
    { f: 50, q: { ...up, rhz: (up.rhz as number) + 1.2, faceUp: (up.faceUp as number) + 3 }, e: 'out' },
    { f: 54, q: via, e: 'io' },
    { f: 57, q: { rhz: S.rhz - 1.6, rhy: S.rhy - 4.5, rhx: S.rhx + 1.5 }, e: 'io' },
    { f: 59, q: {}, e: 'io' },
  ];
};
let HOLD: GKey[] | null = null;
/** His hold at a frame. */
export function holdAt(f: number): GQ {
  const S = GLAD_STANCE as unknown as Record<string, number>;
  return keyed((HOLD ??= holdKeys()), Math.max(0, Math.min(HOLD_LONG - 1, f)), S) as GQ;
}

// ---------------------------------------------------------------------------------------------
// Painting him

export type GMove = 'idle' | 'run' | 'tap' | 'hold';
export const LONG: Record<GMove, number> = { idle: IDLE_LONG, run: RUN_LONG, tap: TAP_LONG, hold: HOLD_LONG };
const rawPose = (m: GMove, f: number): GQ => (m === 'idle' ? idleAt(f) : m === 'run' ? runAt(f) : m === 'tap' ? tapAt(f) : holdAt(f));
/**
 * HIS GUARD ARM (18 Dec 2026, remade on the dispatcher's correction of 22:04 UTC, after the second checker's three faults from
 * behind). As approved the upper arm was drawn back 24 degrees with the hand beside his hip, so from behind the elbow lay
 * over the middle of his back by his spine: an arm bent behind his back. Now, as a man stands with a sword: the upper arm
 * hangs from the shoulder straight down (in the stance 4 degrees ahead of plumb and 13 out; in the run 1 ahead and 15 out),
 * the hand carried a forearm's length in front of his right hip (11 forward of the shoulder, 3 to his right, 14 down), the
 * forearm pointing forward, the blade's aim kept. From behind the sleeve runs down the right edge of his back and the middle
 * of his back is bare; from in front the elbow is at his belt and the fist before his hip, no wing. Eased into and out of
 * the strikes (guardW): the stance's guard, the run, the tap's ends, the hold's start, wind-down and end.
 */
export const GUARD_ARM = { re: -22, rhx: 5.6, rhy: -1, rhz: -0.4 };
function guardW(m: GMove, f: number): number {
  const ramp = (x: number, a: number, b: number): number => Math.max(0, Math.min(1, (x - a) / (b - a)));
  if (m === 'run') return 1;
  if (m === 'tap') return f <= 2 ? 1 - f / 3 : f >= 20 ? ramp(f, 20, 26) : 0;
  // (the hold: his guard f0-f3, eased out through the wind-up to f8 so that the elbow comes forward round his side and never
  // behind him; eased in over the wind-down f21-f30, held to f36, out by f40; and in again from f54)
  if (m === 'hold') return f <= 3 ? 1 : f < 8 ? 1 - ramp(f, 3, 8) : f < 21 ? 0 : f <= 30 ? ramp(f, 21, 30) : f <= 36 ? 1 : f < 40 ? 1 - ramp(f, 36, 40) : f < 54 ? 0 : ramp(f, 54, 57);
  const u = ((f % IDLE_LONG) + IDLE_LONG) % IDLE_LONG;
  // (back into his guard from f54, as his hand comes in from out at his side, so that the arm comes in forward, not round behind)
  return u <= 8 ? 1 : u < 12 ? 1 - ramp(u, 8, 12) : u < 54 ? 0 : ramp(u, 54, 64);
}
/**
 * HIS SWORD ARM KEPT OUT OF HIS TRUNK IN THE TAP (18 Dec 2026, the dispatcher's condition: the wind-up and rip back stay as
 * approved, the arm outside his trunk, its surface clear of the trunk's by 0.5 or more; where it sank in, lifted out the least
 * way that clears). Measured on the sculpt below the armpit (the upper arm from 70 per cent of the way down, and the forearm):
 * it sank in by up to 1.9 (f3 to f9, f15 to f22) and 2.3 (the forearm at f16). ARM_LIFT: the elbow swung that many degrees
 * out about the line from shoulder to hand (the hand and the blade stay where they were), each frame the least that clears,
 * eased frame to frame. ARM_OUT: at the strike (f10 to f13) the arm is near straight and a swing moves nothing, so the hand is
 * carried that far out to his right (3 at the most; the blade still goes into the straw). The same measure in his stance
 * and run with the remade guard (22:04 UTC): the stance takes the least swing that clears (6 at the most, in the turn back to
 * guard), the run none; the tap's ease frames are refitted to the new guard. The top of the sleeve meets him at the armpit,
 * as an arm does, in every frame.
 */
/**
 * (18 Dec 2026, the dispatcher's note of 23:07 UTC) THE BLADE KEPT UPRIGHT coming down from the salute: added to the wrist's
 * roll and cock at these frames, so that the blade never tilts back over his helmet (seen from behind), only upright or
 * leaning a little forward, as the fist comes down before his shoulder.
 */
export const WRIST_ADD: Partial<Record<GMove, Record<number, [number, number]>>> = {
  idle: { 34: [40, 40], 35: [20, 40] },
};
export const ARM_LIFT: Partial<Record<GMove, number[]>> = {
  idle: [0, 0, 0, 0, 0, -2, -2, -2, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 80, 120, 85, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  tap: [0, -10, -21, -22, -22, -19, -19, -19, -19, -19, 0, 0, 0, 0, -26, -28, -24, -20, -20, -20, -20, -20, -15, -11, -9, -3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
export const ARM_OUT: Partial<Record<GMove, number[]>> = {
  tap: [0, 0, 0, 0, 0, 0, 0, 0, 0, -1.5, -3, -3, -3, -3, -1.5, -1, -1.5, -2, -2, -2, -1.5, -1, -0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
const poseOf = (m: GMove, f: number): GQ => {
  let q = rawPose(m, f);
  const w = guardW(m, f);
  const lift = ARM_LIFT[m]?.[f] ?? 0;
  const out = ARM_OUT[m]?.[f] ?? 0;
  const wr = WRIST_ADD[m]?.[f];
  if (wr) q = { ...q, wrist: ((q.wrist as number | undefined) ?? 0) + wr[0], cock: ((q.cock as number | undefined) ?? 0) + wr[1] };
  if (!w && !lift && !out) return q;
  const S = GLAD_STANCE;
  return { ...q, re: ((q.re as number | undefined) ?? S.re ?? 0) + GUARD_ARM.re * w + lift, rhx: ((q.rhx as number | undefined) ?? S.rhx) + GUARD_ARM.rhx * w, rhy: ((q.rhy as number | undefined) ?? S.rhy) + GUARD_ARM.rhy * w + out, rhz: ((q.rhz as number | undefined) ?? S.rhz) + GUARD_ARM.rhz * w };
};
const solved = (q: GQ): Skeleton => solve(GLADIATOR_BUILD, { ...GLAD_STANCE, ...q, lhIn: 0, rhIn: 0 } as Posed);

/**
 * WHAT FOLLOWS HIM (Movement 4, and his “The crested helm”: the crest reads in every frame and moves): the crest's horsehair
 * is thrown back from where his head was a few frames ago and springs after it; the loincloth's flaps hang from where his
 * hips were; in his run, both blown back by the air of his going.
 */
export function moreAt(m: GMove, f: number): CrestMore {
  const L = LONG[m];
  const back = (k: number): number => ((f - k) % L + L) % L;
  const now = solved(poseOf(m, f));
  const was3 = solved(poseOf(m, back(3)));
  const was6 = solved(poseOf(m, back(6)));
  const run = m === 'run';
  const cap = (v: V3, c: number): V3 => {
    const n = len(v);
    return n > c ? mul(v, c / n) : v;
  };
  // (the hair lags the head, and over-swings a little as it catches up: the nearer past pulls it, the farther past springs it back)
  const dc = add(mul(sub(was3.head, now.head), 0.16), mul(sub(was6.head, was3.head), -0.05));
  const swing = cap(add(mul(sub(was3.pelvis, now.pelvis), 0.16), run ? [-0.5, 0, 0.12] : [0, 0, 0]), 0.9);
  const sway = cap(add(dc, run ? [-0.2, 0, -0.03] : [0, 0, 0]), 0.5);
  return { wrist: poseOf(m, f).wrist ?? 0, cock: poseOf(m, f).cock ?? 0, swing, sway, ...(m === 'tap' || m === 'hold' ? { clothShade: true } : {}), ...(m === 'hold' ? { shieldBack: true } : {}), ...(m === 'tap' && f >= 14 && f <= 16 ? { bandSleeve: f === 15 ? 1 : 0.5 } : {}) };
}

/** Him sculpted at a frame of a move, truly turned by `turn` (90: from behind). */
export function gladiatorAt(m: GMove, f: number, turn = 0): CrestFigure {
  const q = poseOf(m, f);
  const { wrist: _w, cock: _c, ...bones } = q;
  void _c;
  void _w;
  // (his hold: he truly spins on the spot, the whole of him turned as he leaps round)
  return sculptCrestbearer(GLADIATOR, turn + (m === 'hold' ? holdSpin(f) : 0), { ...GLAD_STANCE, ...bones, lhIn: 0, rhIn: 0 }, moreAt(m, f));
}
/**
 * Him painted at a frame, with the friend's crisp cyan edge, on the Brawler's canvas (his feet at (110, 160)); as the salute
 * comes up, the light caught on the gladius's point: a glint of the friend's cyan (his rulebook's Colour 3: cyan is his side's;
 * the shield's red is paint and never glows), flashed the frame the blade stands and dying over the two after.
 */
export function paintGladiatorAt(m: GMove, f: number, turn = 0, view: GameView = 'front', straw = true): Drawn {
  const fig = gladiatorAt(m, f, turn);
  // (straw false: the tap without its straw man, for the film's front panel, where the straw man is laid over him faint)
  if (m === 'tap' && straw) addStrawMan(fig, f);
  if (m === 'hold' && straw) addHoldStraw(fig, f);
  const d = draw(fig.sc, view, CREST_CANVAS.ax, CREST_CANVAS.ay, CREST_CANVAS, undefined, CYAN[2]);
  if (endOnAngle(m, f, turn, fig) <= END_ON) endOnFist(d, m, f, turn, view, straw);
  if (m === 'hold') {
    mendHands(d, handMarks(m, f, turn, view, straw));
    if (f >= HOLD_HITS[0] && f <= HOLD_HITS[2] + 3) steelRing(d, fig, f, keepOff(m, f, turn, view));
    if (straw) for (const [i, hf] of HOLD_HITS.entries()) if (f >= hf && f <= hf + 7) holdBurst(d, fig, i, f, f - hf);
  }
  if (m === 'tap') mendHands(d, handMarks(m, f, turn, view, straw));
  if (m === 'tap' && (f === TAP_HIT || f === TAP_HIT + 1)) {
    // (from in front the thrust comes at the eye and its path lies over him: there the smear is drawn over his arm and body,
    // kept off his face, his helm and crest, and the shield, found by drawing those alone)
    const keep = turn === 0 ? keepOff(m, f, turn, view) : null;
    smear(d, fig, gladiatorAt(m, TAP_HIT - 1, turn), f - TAP_HIT, keep);
  }
  if (m === 'tap' && f === TAP_HIT) streak(d, fig);
  if (m === 'tap' && f >= TAP_HIT && f <= TAP_HIT + 7) burst(d, fig, f - TAP_HIT);
  const age = f - SALUTE_AT[0];
  if (m === 'idle' && age >= 0 && age <= 2) {
    const g = fig.geo;
    const at = fig.sc.at(add(g.root, mul(g.P, g.len - 0.6)));
    const [sx, sy] = d.st.at(at);
    glint(d, Math.round(sx), Math.round(sy), age, d.st.near(at));
  }
  return d;
}
/** A glint: a hot white-cyan star, its rays shot out and drawn back, over three frames. */
function glint(d: Drawn, x: number, y: number, age: number, near: number): void {
  const { w, h, d: px } = d.px;
  // (where he stands between it and the eye, as from behind, only what reaches out past him is seen)
  const put = (i: number, j: number, c: string): void => {
    if (i < 0 || j < 0 || i >= w || j >= h) return;
    if (d.z[j * w + i] > near + 0.6) return;
    const k = (j * w + i) * 4;
    px[k] = parseInt(c.slice(1, 3), 16);
    px[k + 1] = parseInt(c.slice(3, 5), 16);
    px[k + 2] = parseInt(c.slice(5, 7), 16);
    px[k + 3] = 255;
  };
  const HOT = '#e8feff';
  const long = [4, 7, 3][age];
  const diag = [2, 3, 0][age];
  put(x, y, HOT);
  for (const [a, b] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) for (let t = 1; t <= long; t++) put(x + a * t, y + b * t, t <= long / 2 ? (age < 2 ? HOT : CYAN[3]) : CYAN[age < 2 ? 3 : 2]);
  for (const [a, b] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) for (let t = 1; t <= diag; t++) put(x + a * t, y + b * t, CYAN[t < diag ? 3 : 2]);
}

// ---------------------------------------------------------------------------------------------
// The checks (every frame measured, not judged by eye: his rulebook's How art is made 11)

/** Points over the blade: down its middle and along both edges, root to point. */
export function bladePoints(fig: CrestFigure): V3[] {
  const g = fig.geo;
  const pts: V3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (g.len * i) / 24;
    const w = g.half * (1 - (i / 24) ** 3) * 0.85;
    for (const s of [-1, 0, 1]) pts.push(add(g.root, add(mul(g.P, a), mul(g.ACR, s * w))));
  }
  return pts;
}
/** Points round the shield's face and rim. */
export function shieldPoints(fig: CrestFigure): V3[] {
  const g = fig.geo;
  const pts: V3[] = [g.shieldC];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    for (const r of [0.55, 0.95]) pts.push(add(g.shieldC, add(mul(g.SA, Math.cos(a) * g.Wh * r), mul(g.SV, Math.sin(a) * g.Hh * r))));
  }
  return pts;
}
/** The nearest any of the points comes to the solids (not carved) that `which` picks: negative inside. */
export function clearOf(fig: CrestFigure, pts: V3[], which: (p: Prim) => boolean): number {
  const solids = fig.sc.prims.filter((p) => !p.carve && which(p));
  let best = Infinity;
  for (const pt of pts) for (const p of solids) best = Math.min(best, primDist(p, pt));
  return best;
}

export interface GladCheck {
  move: GMove;
  frames: number;
  /** Each limit and the worst frame for it. */
  lines: string[];
  ok: boolean;
}
/** Every frame of a move measured against the limits. */
export function checkGladiator(m: GMove): GladCheck {
  const L = LONG[m];
  const lines: string[] = [];
  let ok = true;
  const B = GLADIATOR_BUILD;
  let worstKnee = 180;
  let kneeBack = 1;
  let elbowBad = 0;
  let stretch = 0;
  let bladeShield = Infinity;
  let bladeBody = Infinity;
  let shieldBody = Infinity;
  let armBody = Infinity;
  let slip = 0;
  let sink = 0;
  let crestLow = Infinity;
  const balls: Record<'L' | 'R', (V3 | null)[]> = { L: [], R: [] };
  for (let f = 0; f < L; f++) {
    const fig = gladiatorAt(m, f);
    const s = fig.s;
    const fwd: V3 = norm([fig.s.hips[0][0], fig.s.hips[0][1], 0]);
    for (const side of ['L', 'R'] as const) {
      const hip = side === 'L' ? s.hipL : s.hipR;
      const knee = side === 'L' ? s.kneeL : s.kneeR;
      const ankle = side === 'L' ? s.ankleL : s.ankleR;
      const toe = side === 'L' ? s.toeL : s.toeR;
      const heel = side === 'L' ? s.heelL : s.heelR;
      // a knee bends forward (its point ahead of the line from hip to ankle, toward where the foot points), never past straight
      const line = norm(sub(ankle, hip));
      const off = sub(sub(knee, hip), mul(line, dot(sub(knee, hip), line)));
      const footFwd = norm([toe[0] - heel[0], toe[1] - heel[1], 0]);
      if (len(off) > 0.05) kneeBack = Math.min(kneeBack, dot(norm(off), norm(add(footFwd, fwd))));
      const ang = (Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(hip, knee)), norm(sub(ankle, knee)))))) * 180) / Math.PI;
      worstKnee = Math.min(worstKnee, 180 - ang);
      stretch = Math.max(stretch, Math.abs(len(sub(knee, hip)) - B.thigh), Math.abs(len(sub(ankle, knee)) - B.shank));
      // nothing sinks into the floor
      sink = Math.min(sink, toe[2] - GROUND, heel[2] - GROUND);
      // the ball, in the floor's own place (the run: carried on at the pace), while the foot is down
      const down = toe[2] - GROUND < 0.3;
      const carry = m === 'run' ? RUN_PACE * f : 0;
      balls[side].push(down ? [toe[0] + carry, toe[1], toe[2]] : null);
    }
    for (const side of ['L', 'R'] as const) {
      const sh = side === 'L' ? s.shoulderL : s.shoulderR;
      const el = side === 'L' ? s.elbowL : s.elbowR;
      const ha = side === 'L' ? s.handL : s.handR;
      stretch = Math.max(stretch, Math.abs(len(sub(el, sh)) - B.upperArm), Math.abs(len(sub(ha, el)) - B.foreArm));
      // an elbow bends only its own way: the forearm never folds back behind the line of the upper arm
      const ua = norm(sub(el, sh));
      const fa = norm(sub(ha, el));
      const foldTo = sub(fa, mul(ua, dot(fa, ua)));
      if (len(cross(ua, fa)) > 0.08 && dot(norm(foldTo), s.chest[0]) < -0.55) elbowBad++;
    }
    // the gladius: never into the shield, never into his body, arms, helm or crest; the shield never into his helm, crest or body
    const pts = bladePoints(fig);
    bladeShield = Math.min(bladeShield, clearOf(fig, pts, (p) => p.piece === 'shield'));
    bladeBody = Math.min(bladeBody, clearOf(fig, pts, (p) => p.piece !== 'shield' && notSwordHand(p)));
    shieldBody = Math.min(shieldBody, clearOf(fig, shieldPoints(fig), (p) => ['torso', 'head', 'helm', 'crest', 'hips', 'legL', 'legR', 'armR', 'sword'].includes(p.piece)));
    // the sword arm never into his trunk or his legs (the forearm's middle and the fist)
    const AR = [0.35, 0.6, 0.85, 1.0].map((k) => add(s.elbowR, mul(sub(s.handR, s.elbowR), k)));
    armBody = Math.min(armBody, clearOf(fig, AR, (p) => p.piece === 'torso' || p.piece === 'legL' || p.piece === 'legR' || p.piece === 'shield') + 1.85);
    // the crest stands up off his helm: its top over his head
    const crest = fig.sc.prims.filter((p) => p.piece === 'crest');
    crestLow = Math.min(crestLow, Math.max(...crest.map((p) => ('c' in p ? (p as { c: V3 }).c[2] : -Infinity))) - s.head[2]);
  }
  // a foot down stays where it is put: how far its ball moves over the floor while it is down
  for (const side of ['L', 'R'] as const) {
    const b = balls[side];
    for (let f = 0; f < L; f++) {
      const a = b[f];
      const c = b[(f + 1) % L];
      if (!a || !c || (m === 'run' && f === L - 1)) continue;
      slip = Math.max(slip, Math.hypot(a[0] - c[0], a[1] - c[1]));
    }
  }
  // the loop: the pose a frame past the last is the first again, and no frame jumps further than its neighbours do
  const step = (f: number): number => {
    const a = solved(poseOf(m, f));
    const b = solved(poseOf(m, f + 1));
    return Math.max(len(sub(a.handR, b.handR)), len(sub(a.handL, b.handL)), len(sub(a.head, b.head)), len(sub(a.pelvis, b.pelvis)));
  };
  const steps = Array.from({ length: L }, (_, f) => step(f));
  const joinIsFirst = (() => {
    const a = solved(poseOf(m, L));
    const b = solved(poseOf(m, 0));
    return len(sub(a.handR, b.handR)) + len(sub(a.head, b.head)) + len(sub(a.pelvis, b.pelvis));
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
  say(bladeShield > 0, `the gladius never touches the shield (nearest ${bladeShield.toFixed(2)})`);
  say(bladeBody > 0, `the gladius never enters his body, arms, helm or crest (nearest ${bladeBody.toFixed(2)})`);
  say(shieldBody > 0, `the shield never enters his helm, crest, body or sword (nearest ${shieldBody.toFixed(2)})`);
  say(armBody > -0.6, `the sword arm never enters his trunk, legs or shield (nearest ${armBody.toFixed(2)})`);
  say(crestLow > 8, `the crest stands tall over his head in every frame (its top at least ${crestLow.toFixed(1)} over his head's middle)`);
  say(joinIsFirst < 1e-6, `the loop joins: a frame past the last is the first (${joinIsFirst.toExponential(1)})`);
  const mean = steps.reduce((a, b) => a + b, 0) / L;
  say(steps[L - 1] < Math.max(...steps.slice(0, L - 1)) + 1e-9, `the join moves no more than the frames do (last to first ${steps[L - 1].toFixed(2)}, mean ${mean.toFixed(2)}, most ${Math.max(...steps).toFixed(2)})`);
  return { move: m, frames: L, lines, ok };
}

// ---------------------------------------------------------------------------------------------
// The straw man and the streak (his tap)

const STRAW: Ramp = ['#2e2414', '#5a4626', '#8a7240', '#b49c60', '#d6c48a'];
const POLE: Ramp = ['#1e140e', '#3a2618', '#5e4026', '#806040', '#9e8058'];
const ROPE: Ramp = ['#24180e', '#46301c', '#6a4a2a', '#8c6a40', '#a88a5a'];
/** The straw man added to his scene at a frame: a post in the floor, a cross-bar for arms, a bound bundle of straw for a chest, a sack for a head; rocked back from his foot by the blow. */
export function addStrawMan(fig: CrestFigure, f: number): void {
  const sc = fig.sc;
  const straw = sc.mat({ ramp: STRAW, paint: (h) => ((h.x * 3 + h.y) % 5 === 0 ? STRAW[Math.max(0, h.tone - 1)] : null) });
  const pole = sc.mat({ ramp: POLE });
  const rope = sc.mat({ ramp: ROPE });
  const { at: C, dir: D } = strawOf();
  const Sd: V3 = [-D[1], D[0], 0];
  const cz = C[2];
  const a = (strawRock(f) * Math.PI) / 180;
  // its own measure: x along the blow, y across it, z up from the floor; rocked about its foot, away from him
  const at = (x: number, y: number, z: number): V3 => {
    const xr = x * Math.cos(a) + z * Math.sin(a);
    const zr = z * Math.cos(a) - x * Math.sin(a);
    return [C[0] - D[0] * 0 + D[0] * xr + Sd[0] * y, C[1] + D[1] * xr + Sd[1] * y, zr];
  };
  // (the straw chest set by its middle: at C along the floor)
  void cz;
  const P = 6.0; // the post stands behind the straw, so the blade meets straw and never the post
  sc.cone(pole, 'straw', at(P, 0, 0), at(P, 0, cz + 14), 1.2, 1.0, 0.2);
  sc.cone(pole, 'straw', at(P - 0.5, -7, cz + 7), at(P - 0.5, 7, cz + 7), 0.9, 0.9, 0.2);
  sc.ell(straw, 'straw', at(0, 0, cz), [mul(D, STRAW_HALF), mul(Sd, 5.0), [0, 0, 9.5]], 0.6);
  sc.ell(straw, 'straw', at(0.6, 0, cz + 12.5), [mul(D, 3.0), mul(Sd, 3.0), [0, 0, 3.2]], 0.4);
  for (const z of [cz - 5.5, cz + 5.5]) sc.ell(rope, 'straw', at(0, 0, z), [mul(D, 4.4), mul(Sd, 5.2), [0, 0, 0.8]], 0.2);
}
/**
 * THE STRIKE'S STREAK: one cyan streak the frame the blow lands, a speed line drawn beside the blade along its line, from his
 * fist to past its point, where nothing of him or the straw man is (so it never paints over them).
 */
function streak(d: Drawn, fig: CrestFigure): void {
  const g = fig.geo;
  const { w, h, d: px } = d.px;
  const a = d.st.at(fig.sc.at(add(g.root, mul(g.P, -1))));
  const b = d.st.at(fig.sc.at(add(g.root, mul(g.P, g.len + 4))));
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // (the side of the line away from below: up the picture)
  let nx = -(b[1] - a[1]) / L;
  let ny = (b[0] - a[0]) / L;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const n = Math.ceil(L);
  for (const [off, c, from] of [[2, CYAN[3], 0.1], [3, CYAN[2], 0.35]] as [number, string, number][]) {
    for (let i = Math.floor(n * from); i <= n; i++) {
      const u = i / Math.max(1, n);
      const x = Math.round(a[0] + (b[0] - a[0]) * u + nx * off);
      const y = Math.round(a[1] + (b[1] - a[1]) * u + ny * off);
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const k = (y * w + x) * 4;
      if (px[k + 3] !== 0) continue;
      px[k] = parseInt(c.slice(1, 3), 16);
      px[k + 1] = parseInt(c.slice(3, 5), 16);
      px[k + 2] = parseInt(c.slice(5, 7), 16);
      px[k + 3] = 255;
    }
  }
}

/**
 * THE STRAW BURST: where the point goes in, straw thrown out of the chest the frame the blow lands, the bits flying out and
 * falling over seven frames, in the straw's own paint (nothing glows), drawn only where neither figure is.
 */
function burst(d: Drawn, fig: CrestFigure, age: number): void {
  const { at: C, dir: D } = strawOf();
  const [ex, ey] = d.st.at(fig.sc.at(add(C, mul(D, -STRAW_HALF))));
  const { w, h, d: px } = d.px;
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.4 * Math.sin(i * 7.1);
    const sp = 1.6 + ((i * 37) % 5) * 0.45;
    const r = 1.5 + age * sp;
    const x = Math.round(ex + Math.cos(a) * r);
    const y = Math.round(ey + Math.sin(a) * r * 0.8 - 1.5 * age + 0.32 * age * age);
    const c = STRAW[i % 3 === 0 ? 3 : 4];
    const len = age < 4 ? 2 : 1;
    for (let k = 0; k < len; k++) {
      const xx = x + Math.round(Math.cos(a) * k);
      const yy = y + Math.round(Math.sin(a) * k);
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const q = (yy * w + xx) * 4;
      if (px[q + 3] !== 0) continue;
      px[q] = parseInt(c.slice(1, 3), 16);
      px[q + 1] = parseInt(c.slice(3, 5), 16);
      px[q + 2] = parseInt(c.slice(5, 7), 16);
      px[q + 3] = 255;
    }
  }
}

/**
 * THE SWORD FIST WITH ITS BLADE END-ON (18 Dec 2026, the dispatcher's note of 23:04 UTC). Where the blade points at the eye or
 * straight away from it, the fist and the blade lie at one depth and were drawn interleaved, pixel by pixel: a checkered patch
 * that read as noise (his stance's f37 from in front). There the fist is drawn as one fist, a solid block of its own paint,
 * and the blade, where it points at the eye, as its true small shape in front of it (drawn alone, so nothing of it is
 * interleaved); where it points away, the fist hides it. Only within END_ON degrees of the eye.
 */
export const END_ON = 15;
export function endOnAngle(m: GMove, f: number, turn: number, fig: CrestFigure): number {
  const t = ((turn + (m === 'hold' ? holdSpin(f) : 0)) * -Math.PI) / 180;
  const e0 = norm([0.612, -0.612, 0.5]);
  const eye: V3 = [e0[0] * Math.cos(t) - e0[1] * Math.sin(t), e0[0] * Math.sin(t) + e0[1] * Math.cos(t), e0[2]];
  const c = dot(fig.geo.P, eye);
  return (Math.acos(Math.min(1, Math.abs(c))) * 180) / Math.PI;
}
function endOnFist(d: Drawn, m: GMove, f: number, turn: number, view: GameView, _straw: boolean): void {
  const { w, h, d: px } = d.px;
  const t = ((turn + (m === 'hold' ? holdSpin(f) : 0)) * -Math.PI) / 180;
  const e0 = norm([0.612, -0.612, 0.5]);
  const eye: V3 = [e0[0] * Math.cos(t) - e0[1] * Math.sin(t), e0[0] * Math.sin(t) + e0[1] * Math.cos(t), e0[2]];
  /** These parts drawn alone (nothing else in the scene to tie with). */
  const alone = (piece: string, tags: string[]): Uint8ClampedArray | Uint8Array => {
    const fig = gladiatorAt(m, f, turn);
    for (let i = fig.sc.prims.length - 1; i >= 0; i--) {
      const p = fig.sc.prims[i];
      if (p.piece !== piece || !tags.includes(p.tag ?? '')) fig.sc.prims.splice(i, 1);
    }
    return draw(fig.sc, view, CREST_CANVAS.ax, CREST_CANVAS.ay, CREST_CANVAS, undefined, CYAN[2]).px.d;
  };
  const toward = dot(gladiatorAt(m, f, turn).geo.P, eye) > 0;
  // (back to front: pointing at the eye, the fist, then the blade before it; pointing away, the blade behind the fist. The
  // guard and the grip, end-on, lie within the fist's own outline and are left to it: drawn, they speckled it)
  const fist = alone('armR', ['fist', 'fingers', 'knuckle', 'thumb']);
  const blade = alone('sword', ['blade', 'rib']);
  const layers = toward ? [fist, blade] : [blade, fist];
  // (only where the fist is: the knot of fist and hilt, and a pixel round it)
  const near = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    let any = false;
    for (let dy = -1; dy <= 1 && !any; dy++) for (let dx = -1; dx <= 1; dx++) if (fist[((y + dy) * w + x + dx) * 4 + 3] === 255) { any = true; break; }
    if (any) near[y * w + x] = 1;
  }
  // (the back layer whole, with its own seam; the ones before it by their insides only, so that their seams do not black out
  // the fist under them)
  const inside = (L: Uint8ClampedArray | Uint8Array, i: number): boolean =>
    L[i * 4 + 3] === 255 && [i - 1, i + 1, i - w, i + w].every((k) => L[k * 4 + 3] === 255);
  for (let i = w; i < w * h - w; i++) {
    if (!near[i]) continue;
    layers.forEach((L, n) => {
      if (n === 0 ? L[i * 4 + 3] === 255 : inside(L, i)) for (let c = 0; c < 4; c++) px[i * 4 + c] = L[i * 4 + c];
    });
  }
}

/** The same frame with each fist painted flat (the right #ff00ff, the left #00ff00), for finding the hands' pixels. */
export function handMarks(m: GMove, f: number, turn: number, view: GameView, straw: boolean): Drawn {
  const q = poseOf(m, f);
  const { wrist: _w, cock: _c, ...bones } = q;
  void _w;
  void _c;
  const fig = sculptCrestbearer(GLADIATOR, turn + (m === 'hold' ? holdSpin(f) : 0), { ...GLAD_STANCE, ...bones, lhIn: 0, rhIn: 0 }, { ...moreAt(m, f), handMark: true });
  if (m === 'tap' && straw) addStrawMan(fig, f);
  if (m === 'hold' && straw) addHoldStraw(fig, f);
  return draw(fig.sc, view, CREST_CANVAS.ax, CREST_CANVAS.ay, CREST_CANVAS, undefined, CYAN[2]);
}
/** A hand's pieces in a marked frame: its pixels in joined pieces (four ways), each a list of pixel indices. */
export function handPieces(mk: Drawn, rgb: [number, number, number]): number[][] {
  const { w, h, d } = mk.px;
  const is = (i: number): boolean => d[i * 4 + 3] === 255 && d[i * 4] === rgb[0] && d[i * 4 + 1] === rgb[1] && d[i * 4 + 2] === rgb[2];
  const seen = new Uint8Array(w * h);
  const out: number[][] = [];
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || !is(i)) continue;
    const piece: number[] = [];
    const st = [i];
    seen[i] = 1;
    while (st.length) {
      const j = st.pop() as number;
      piece.push(j);
      const x = j % w;
      const y = (j / w) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = ny * w + nx;
        if (!seen[k] && is(k)) {
          seen[k] = 1;
          st.push(k);
        }
      }
    }
    out.push(piece);
  }
  return out;
}
/**
 * MENDING THE HANDS (the art rulebook's ruling B on hands): any piece of a hand under 3 joined pixels (a sliver of a fist
 * showing past the shield's rim or the arm), and any second piece of a fist under 5 beside its main one, is painted as what lies next to it and covers the rest: each such pixel takes
 * the commonest colour of its neighbours that are not hand.
 */
function mendHands(d: Drawn, mk: Drawn): void {
  const { w, d: px } = d.px;
  const m = mk.px.d;
  const hand = (i: number): boolean => m[i * 4 + 3] === 255 && ((m[i * 4] === 255 && m[i * 4 + 1] === 0 && m[i * 4 + 2] === 255) || (m[i * 4] === 0 && m[i * 4 + 1] === 255 && m[i * 4 + 2] === 0));
  for (const rgb of [[255, 0, 255], [0, 255, 0]] as [number, number, number][]) {
    const pieces = handPieces(mk, rgb);
    const most = Math.max(0, ...pieces.map((p) => p.length));
    for (const piece of pieces) {
      // (a sliver under 3 pixels; or a small second piece of a fist beside its main one, so a fist shows as one piece)
      if (piece.length >= 3 && (piece.length === most || piece.length >= 5)) continue;
      for (const i of piece) {
        const x = i % w;
        const y = (i / w) | 0;
        const count = new Map<string, number>();
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const k = (y + dy) * w + (x + dx);
            if (k < 0 || k >= w * mk.px.h || hand(k)) continue;
            const key = `${px[k * 4]},${px[k * 4 + 1]},${px[k * 4 + 2]},${px[k * 4 + 3]}`;
            count.set(key, (count.get(key) ?? 0) + 1);
          }
        }
        const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
        if (!best) continue;
        const [r, g, b, a] = best[0].split(',').map(Number);
        px[i * 4] = r;
        px[i * 4 + 1] = g;
        px[i * 4 + 2] = b;
        px[i * 4 + 3] = a;
      }
    }
  }
}

/**
 * THE STRIKE'S SMEAR (his rulebook's Movement 9: "a frame or two, smeared with after-images and speed lines, then the
 * impact"): on the strike frame, three after-images of the blade and the sword forearm along the thrust's path from where
 * they were a frame before, each paler than the last (the steel's own blue and cyan); four short speed lines along the
 * thrust behind the sword hand; on the frame after, one after-image and two lines, fading. Whole pixels only, and only where
 * neither figure is: never over his face or his shield's face.
 */
function smear(d: Drawn, now: CrestFigure, was: CrestFigure, age: number, keep: Uint8Array | null = null): void {
  const { w, h, d: px } = d.px;
  const put = (x: number, y: number, c: string): void => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const k = (y * w + x) * 4;
    if (keep ? keep[y * w + x] : px[k + 3] !== 0) return;
    px[k] = parseInt(c.slice(1, 3), 16);
    px[k + 1] = parseInt(c.slice(3, 5), 16);
    px[k + 2] = parseInt(c.slice(5, 7), 16);
    px[k + 3] = 255;
  };
  const line = (a: number[], b: number[], c: string, thick = 1): void => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let i = 0; i <= n; i++) {
      const u = i / Math.max(1, n);
      for (let t = 0; t < thick; t++) put(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + t, c);
    }
  };
  const scr = (_fig: CrestFigure, p: V3): number[] => [...d.st.at(now.sc.at(p))];
  const parts = (fig: CrestFigure): { elbow: V3; root: V3; tip: V3 } => ({
    elbow: (fig.s as unknown as { elbowR: V3 }).elbowR,
    root: fig.geo.root,
    tip: add(fig.geo.root, mul(fig.geo.P, fig.geo.len)),
  });
  const A = parts(was);
  const B = parts(now);
  const lerp = (p: V3, q: V3, u: number): V3 => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
  // the after-images, nearest the blow the brightest
  const ghosts: [number, string][] = age === 0 ? [[0.75, '#b8fff8'], [0.5, '#aeacd0'], [0.25, '#706e94']] : [[0.6, '#706e94']];
  for (const [u, c] of ghosts) {
    const el = lerp(A.elbow, B.elbow, u);
    const ro = lerp(A.root, B.root, u);
    const ti = lerp(A.tip, B.tip, u);
    line(scr(now, el), scr(now, ro), c, 2);
    line(scr(now, ro), scr(now, ti), c, 1);
  }
  // the speed lines, behind the sword hand along the thrust
  const hand = scr(now, B.root);
  const tip = scr(now, B.tip);
  const L = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1;
  const ux = (tip[0] - hand[0]) / L;
  const uy = (tip[1] - hand[1]) / L;
  if (keep) {
    // from in front: short lines behind the sword hand along the thrust's true line (never bent or lifted to show)
    const offs = age === 0 ? [-3, -1, 1, 3] : [-2, 2];
    for (const o of offs) {
      const len = age === 0 ? 6 : 3;
      const sx = hand[0] - ux * 2 - uy * o;
      const sy = hand[1] - uy * 2 + ux * o;
      line([sx, sy], [sx - ux * len, sy - uy * len], age === 0 ? '#22d0e0' : '#0c6a80');
    }
    // and on the strike frame, the point flashes
    if (age === 0) {
      const [gx, gy] = tip;
      for (let r = -3; r <= 3; r++) {
        put(gx + r, gy, Math.abs(r) < 2 ? '#e8feff' : '#b8fff8');
        put(gx, gy + r, Math.abs(r) < 2 ? '#e8feff' : '#b8fff8');
      }
      for (const [a2, b2] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) put(gx + a2 * 2, gy + b2 * 2, '#22d0e0');
    }
  } else {
    const offs = age === 0 ? [-8, -5, 5, 8] : [-6, 6];
    for (const [k, o] of offs.entries()) {
      const back = 1 + (k % 2) * 3;
      const len = age === 0 ? 9 : 5;
      const sx = hand[0] - ux * back - uy * o;
      const sy = hand[1] - uy * back + ux * o;
      line([sx, sy], [sx - ux * len, sy - uy * len], age === 0 ? '#22d0e0' : '#0c6a80');
    }
  }
}

/** Where the smear must not go, from in front: his face, his helm and crest, the shield and his fists, drawn alone (one per pixel). */
function keepOff(m: GMove, f: number, turn: number, view: GameView): Uint8Array {
  const fig = gladiatorAt(m, f, turn);
  const keepPieces = new Set(['head', 'helm', 'crest', 'shield']);
  const all = fig.sc.prims.splice(0, fig.sc.prims.length);
  // (and his fists: the smear never cuts a hand into pieces)
  for (const p of all) if (keepPieces.has(p.piece) || (/^arm[LR]$/.test(p.piece) && /fist|fingers|knuckle|thumb/.test(p.tag ?? ''))) fig.sc.prims.push(p);
  const d = draw(fig.sc, view, CREST_CANVAS.ax, CREST_CANVAS.ay, CREST_CANVAS, undefined, CYAN[2]);
  const { w, h, d: px } = d.px;
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (px[i * 4 + 3]) out[i] = 1;
  return out;
}

// ---------------------------------------------------------------------------------------------
// The hold's three straw men, their bursts, and the cut's smear

/** Where the blade truly is at a frame of the hold, on the floor's own measure (the spin put in): its root and its tip. */
function holdBlade(f: number): { root: V3; tip: V3 } {
  const g = figOf(holdAt(f)).geo;
  const rot = (p: V3, deg: number): V3 => {
    const a = (deg * Math.PI) / 180;
    return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
  };
  return { root: rot(g.root, holdSpin(f)), tip: rot(add(g.root, mul(g.P, g.len)), holdSpin(f)) };
}
let HOLD_STRAW: { at: V3; dir: V3 }[] | null = null;
/** The three straw men, on the floor's measure: each chest where the blade's middle truly passes on its frame; `dir` the way the cut knocks it. */
export function holdStraw(): { at: V3; dir: V3 }[] {
  if (HOLD_STRAW) return HOLD_STRAW;
  HOLD_STRAW = HOLD_HITS.map((f) => {
    const b = holdBlade(f);
    const mid = mul(add(b.root, mul(sub(b.tip, b.root), 0.62)), 1);
    const rad = norm([mid[0], mid[1], 0]);
    // (the cut turns him to his right: it knocks each straw man that way round)
    return { at: mid, dir: [rad[1], -rad[0], 0] as V3 };
  });
  return HOLD_STRAW;
}
/** How far a straw man is knocked at `t` frames after the blade passes: thrown over hard, then swinging and settling. */
function holdRock(t: number): number {
  if (t < 0) return 0;
  if (t <= 4) return 30 * (t / 4) ** 0.6;
  return 30 * Math.exp(-(t - 4) / 7) * Math.cos((t - 4) * 0.45);
}
/** The three straw men added to his scene at a frame of the hold (set on the floor, so turned back against his spin). */
export function addHoldStraw(fig: CrestFigure, f: number): void {
  const sc = fig.sc;
  const straw = sc.mat({ ramp: STRAW, paint: (h) => ((h.x * 3 + h.y) % 5 === 0 ? STRAW[Math.max(0, h.tone - 1)] : null) });
  const pole = sc.mat({ ramp: POLE });
  const rope = sc.mat({ ramp: ROPE });
  const back = (-holdSpin(f) * Math.PI) / 180;
  const unspin = (p: V3): V3 => [p[0] * Math.cos(back) - p[1] * Math.sin(back), p[0] * Math.sin(back) + p[1] * Math.cos(back), p[2]];
  for (const [i, st] of holdStraw().entries()) {
    const C = st.at;
    const R = norm([C[0], C[1], 0]);
    const D = st.dir;
    const a = (holdRock(f - HOLD_HITS[i]) * Math.PI) / 180;
    const cz = C[2];
    // its own measure: x along its knock, y out from him, z up from the floor; knocked over about its foot
    const at = (x: number, y: number, z: number): V3 => {
      const xr = x * Math.cos(a) + z * Math.sin(a);
      const zr = z * Math.cos(a) - x * Math.sin(a);
      return unspin([C[0] + D[0] * xr + R[0] * y, C[1] + D[1] * xr + R[1] * y, zr]);
    };
    const dir = (v: V3): V3 => unspin(v);
    // (the post well behind the straw from him, past the blade's point, so the blade cuts straw and never the post)
    sc.cone(pole, 'straw', at(0, 10, 0), at(0, 10, cz + 14), 1.2, 1.0, 0.2);
    sc.cone(pole, 'straw', at(-6.5, 9.5, cz + 7), at(6.5, 9.5, cz + 7), 0.9, 0.9, 0.2);
    // (the bundle tied back to its post)
    sc.cone(rope, 'straw', at(0, 3.5, cz + 2), at(0, 9.5, cz + 2), 0.6, 0.6, 0.2);
    sc.ell(straw, 'straw', at(0, 0, cz), [dir(mul(D, 5.0)), dir(mul(R, 3.8)), [0, 0, 9.5]], 0.6);
    sc.ell(straw, 'straw', at(0, 0.5, cz + 12.5), [dir(mul(D, 3.0)), dir(mul(R, 3.0)), [0, 0, 3.2]], 0.4);
    for (const z of [cz - 5.5, cz + 5.5]) sc.ell(rope, 'straw', at(0, 0, z), [dir(mul(D, 5.2)), dir(mul(R, 4.0)), [0, 0, 0.8]], 0.2);
  }
}
/** A straw man's burst, where the blade went through its chest, the frame it passes and seven after; only where neither figure is. */
function holdBurst(d: Drawn, fig: CrestFigure, i: number, f: number, age: number): void {
  const st = holdStraw()[i];
  const back = (-holdSpin(f) * Math.PI) / 180;
  const p = st.at;
  const q: V3 = [p[0] * Math.cos(back) - p[1] * Math.sin(back), p[0] * Math.sin(back) + p[1] * Math.cos(back), p[2]];
  const [ex, ey] = d.st.at(fig.sc.at(q));
  const { w, h, d: px } = d.px;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.4 * Math.sin(k * 7.1 + i);
    const r = 1.5 + age * (1.6 + ((k * 37) % 5) * 0.45);
    const x = Math.round(ex + Math.cos(a) * r);
    const y = Math.round(ey + Math.sin(a) * r * 0.8 - 1.5 * age + 0.32 * age * age);
    const c = STRAW[k % 3 === 0 ? 3 : 4];
    for (let j = 0; j < (age < 4 ? 2 : 1); j++) {
      const xx = x + Math.round(Math.cos(a) * j);
      const yy = y + Math.round(Math.sin(a) * j);
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const o = (yy * w + xx) * 4;
      if (px[o + 3] !== 0) continue;
      px[o] = parseInt(c.slice(1, 3), 16);
      px[o + 1] = parseInt(c.slice(3, 5), 16);
      px[o + 2] = parseInt(c.slice(5, 7), 16);
      px[o + 3] = 255;
    }
  }
}
/**
 * THE CUT'S SMEAR (Movement 9): on each frame of the turning cut, the blade's after-images along its TRUE path, the arc it
 * swept since the frame before (three, each paler), and on the frame after the last, one, fading; whole pixels, over him
 * where the path truly lies but never over his face, helm, crest, shield or fists.
 */
function arcSmear(d: Drawn, fig: CrestFigure, f: number, keep: Uint8Array): void {
  const { w, h, d: px } = d.px;
  const put = (x: number, y: number, c: string): void => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h || keep[y * w + x]) return;
    const k = (y * w + x) * 4;
    px[k] = parseInt(c.slice(1, 3), 16);
    px[k + 1] = parseInt(c.slice(3, 5), 16);
    px[k + 2] = parseInt(c.slice(5, 7), 16);
    px[k + 3] = 255;
  };
  const line = (a: readonly number[], b: readonly number[], c: string): void => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let i = 0; i <= n; i++) put(a[0] + ((b[0] - a[0]) * i) / Math.max(1, n), a[1] + ((b[1] - a[1]) * i) / Math.max(1, n), c);
  };
  const last = f > HOLD_HITS[2];
  const sNow = holdSpin(f);
  const sWas = holdSpin(last ? HOLD_HITS[2] - 1 : f - 1);
  const g = fig.geo;
  const root = g.root;
  const tip = add(g.root, mul(g.P, g.len));
  const rot = (p: V3, deg: number): V3 => {
    const a = (deg * Math.PI) / 180;
    return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
  };
  const ghosts: [number, string][] = last ? [[0.85, '#706e94']] : [[0.25, '#b8fff8'], [0.5, '#aeacd0'], [0.75, '#706e94']];
  for (const [u, c] of ghosts) {
    // (the blade where it truly was a share u of the way back along this frame's turn: turned back about him)
    const back = (sWas - sNow) * u;
    line(d.st.at(fig.sc.at(rot(root, back))), d.st.at(fig.sc.at(rot(tip, back))), c);
    line(d.st.at(fig.sc.at(rot(add(root, mul(g.P, g.len * 0.5)), back))), d.st.at(fig.sc.at(rot(tip, back * 0.9))), c);
  }
}

/**
 * THE RING OF STEEL (the dispatcher's word on the hold: "a bold after-image the full width of the blade along the WHOLE path
 * of the turn, so that across the three cut frames it draws one ring of steel round him at chest height, true to the view"):
 * the blade, as it was in the cut, drawn at every 2.5 degrees of the turn it has swept so far, along its TRUE path, the
 * newest third white, the one before pale cyan, the oldest cyan; then over the three frames of the freeze it fades and
 * thins. Whole pixels. Where he is nearer the eye than the ring (its far half, behind him) he hides it; it never goes over
 * his face, helm, crest, shield or fists.
 */
function steelRing(d: Drawn, fig: CrestFigure, f: number, keep: Uint8Array): void {
  const { w, h, d: px } = d.px;
  const g = figOf(holdAt(HOLD_HITS[0])).geo;
  const root = g.root;
  const tip = add(g.root, mul(g.P, g.len));
  const sNow = holdSpin(f);
  const sEnd = Math.max(-294, holdSpin(Math.min(f, HOLD_HITS[2])));
  const fade = Math.max(0, f - HOLD_HITS[2]);
  const tiers = ['#e8feff', '#b8fff8', '#22d0e0', '#0c6a80'];
  const rot = (p: V3, deg: number): V3 => {
    const a = (deg * Math.PI) / 180;
    return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
  };
  const put = (x: number, y: number, near: number, c: string): void => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (keep[i]) return;
    if (px[i * 4 + 3] !== 0 && d.z[i] > near + 0.6) return;
    px[i * 4] = parseInt(c.slice(1, 3), 16);
    px[i * 4 + 1] = parseInt(c.slice(3, 5), 16);
    px[i * 4 + 2] = parseInt(c.slice(5, 7), 16);
    px[i * 4 + 3] = 255;
  };
  let k = 0;
  for (let s = 0; s >= sEnd; s -= 2.5, k++) {
    const back = sEnd - s; // degrees behind the newest (negative values)
    const tier = Math.min(3, Math.floor(-back / 98) + fade);
    if (tier >= 3 && fade < 3 && fade > 0 && k % 2) continue;
    if (fade >= 3 && tier > 3) continue;
    const c = tiers[Math.min(3, tier)];
    if (fade >= 3 && -back > 98) continue;
    // the blade at that point of its sweep, in the figure as it now stands
    const a = rot(root, s - sNow);
    const b = rot(tip, s - sNow);
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const p = add(a, mul(sub(b, a), i / n));
      const q = fig.sc.at(p);
      const [x, y] = d.st.at(q);
      const near = d.st.near(q);
      put(x, y, near, c);
      if (tier < 2) put(x, y + 1, near, c);
    }
  }
}

