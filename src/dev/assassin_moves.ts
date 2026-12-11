// THE ASSASSIN MOVING (heroes6, 11 Dec 2026). A MOCK-UP; NOTHING OF THE GAME IMPORTS IT.
//
// His look, as picked: 04 The Grin in scheme C, “Black-green and Jade” (dev/sculpt_assassin.ts GRIN_GREEN; his word on the
// ten, 10 Dec 2026: “I like the grin, but can he be more greenscale?”). His order for the new heroes: “First I want 10 rough
// sketches of each class.  I'll pick one for each, then they get their idle stance in 30fps.  Then we'll start designing moves
// and traits”. And for every hero, 11 Dec: “The stances, walks, and even bulk and wireframes need to be unique to each
// character”.
//
// HIS BODY, HIS OWN (sculpt_assassin.ts LEAN and The Grin's own numbers, not the Brawler's): 58 tall, the longest legs of the
// heroes (1.08), a narrow waist (0.78) and hips (0.88), thin limbs (0.86), a slight frame (bulk 0.8), shoulders only a little
// wider than his hips. HIS WEIGHT sits low and forward, over the balls of his feet, between his lead foot and his rear one: he
// stands sunk on bent knees, side-on, ready to go either way. HOW HE MOVES: “still and sudden”. Quiet, low and level; his head
// held steady like a cat's while his body shifts under it; nothing wasted until he moves, and then all at once.
//
// His moves are keys of the heroes' own bones (art/skeleton.ts Key3, bonesAt), as the Brawler's are (dev/brawler_moves.ts),
// a key to each thirtieth of a second, drawn by his sculpt a frame at a time. What of him hangs loose (his cape's strips)
// trails where his hips have been (CAPE_SWING), and what his hands hold turns only as his wrists and forearms do (BLADE_TURN).

import { GRIP_SPEED, UNITS_PER_TILE } from '../art/moves3';
import { bonesAt, solve } from '../art/skeleton';
import type { Bones, Key3, Motion, V3 } from '../art/skeleton';
import type { GameView } from '../art/skin';
import type { Drawn } from './sculpt';
import { BLADE_TURN, CAPE_SWING, GRIN_GREEN, assassinBody, assassinStance, sculptAssassin } from './sculpt_assassin';
import type { AssassinLook, Toss } from './sculpt_assassin';

/** His look, as picked: The Grin, Black-green and Jade. */
export const ASSASSIN_LOOK: AssassinLook = GRIN_GREEN.find((l) => l.id === '04C') as AssassinLook;
export const ASSASSIN_B = assassinBody(ASSASSIN_LOOK);
/** How he stands, as drawn and picked (side-on, his lead blade up by his jaw, the other low with its point out). */
export const STANCE: Bones = assassinStance(ASSASSIN_B, ASSASSIN_LOOK.pose);
/** His own measure: a 57th of his height. */
const T = ASSASSIN_B.tall / 57;
const TAU = Math.PI * 2;

/** A smooth step from 0 at `a` to 1 at `b`, still at both ends (its speed and its pull both 0 there). */
const step = (a: number, b: number, t: number): number => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * k * (k * (k * 6 - 15) + 10);
};
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** What turns his blades and stirs his cape at a moment, over and above his bones. */
export interface Extra {
  /** Each hand's blade way, [forward, left, up] of his upper back (null: as his stance has it). */
  way: [V3 | null, V3 | null];
  /** Each forearm rolled about itself, degrees. */
  roll: [number, number];
  /** A dagger flipped up out of a hand (null: held). */
  toss?: [Toss | null, Toss | null];
  /** A glint where the two blades scrape, 0 none to 1. */
  glint?: number;
  /** His cape's strips fluttering, side to side. */
  flutter: number;
}
export interface AssassinMove {
  name: string;
  motion: Motion;
  long: number;
  loops: boolean;
  /** Tiles a second the game carries him while it plays (his cape blown back by it). */
  travel?: number;
  extra: (t: number) => Extra;
}

// ---------------------------------------------------------------------------------------------
// STANDING

/** His idle, round: 78 frames at thirty a second (two of them are the Brawler's 5.2 s stand, so the two can be seen together). */
export const IDLE_LONG = 78 / 30;

/**
 * HIS GUARD, THE TWIN DAGGERS SEEN (his word on what he is known by at a glance, 11 Dec 2026: “The twin daggers”; both must
 * read in every frame, from in front and from behind, at the game's size): his stance as drawn, but the lead fist up by his
 * temple with its reversed blade's point up over his shoulder (seen above his hood from behind), and the low blade's point out
 * and down to his right (seen beside him from in front and from behind). The two make a mirrored pair, one high, one low.
 */
export const GUARD: Bones = { ...STANCE, lhx: 5.0 * T, lhy: 4.5 * T, lhz: 2.5 * T, le: 70 };
export const HIGH_WAY: V3 = [-0.4, 0.6, 0.7];
export const LOW_WAY: V3 = [0.3, -0.8, -0.6];

/** A value through time: smooth steps from each [time, value] to the next (still at each), held before the first and after the last. */
function track(pts: [number, number][]): (t: number) => number {
  return (t: number): number => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [t0, v0] = pts[i];
      const [t1, v1] = pts[i + 1];
      if (t <= t1) return v0 + (v1 - v0) * step(t0, t1, t);
    }
    return pts[pts.length - 1][1];
  };
}
const norm3 = (v: V3): V3 => {
  const k = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / k, v[1] / k, v[2] / k];
};

// HIS HABIT, PLAYING WITH HIS PREY (his nature, 11 Dec: “Playful killer (Recommended)”; how he moves: “Still, then sudden
// (Recommended)”), timed in thirtieths of a second:
/** The low stiletto flipped up out of his hand (frame 19) and caught (frame 31): twelve frames in the air, one whole turn. */
const TOSS = [19 / 30, 31 / 30] as const;
const TOSS_UP = 14;
/** The low hand: cocked down, flicked up to let go, waiting open under the blade, giving as it catches it (his own measure). */
const R_UP = track([[0.42, 0], [0.56, -1.6], [0.64, 1.8], [0.74, 1.1], [0.98, 1.0], [1.06, -0.8], [1.16, 0]]);
const R_OUT = track([[0.42, 0], [0.56, 0.8], [0.66, 1.6], [1.03, 1.6], [1.16, 0.4]]);
/** ... and out to his right, so the blade flies clear beside him, seen from in front and from behind. */
const R_SIDE = track([[0.4, 0], [0.58, -5.0], [1.03, -5.0], [1.2, 0]]);
/** The two blades brought together crossed before his grin, held, and scraped apart: straight back out to his guard, and past it. */
const CROSS = track([[1.12, 0], [1.34, 1], [1.5, 1], [1.6, 0]]);
const PAST = track([[1.54, 0], [1.62, 1], [1.8, 0]]);
const GLINT = track([[1.44, 0], [1.49, 1], [1.54, 1], [1.59, 0]]);
/** His head: following the blade up and down; cocked over it so the grin tilts at you; straight again as the blades part. */
const LOOK_UP = track([[0.5, 0], [0.82, 1], [1.0, 0.25], [1.14, 0]]);
const COCK = track([[0.48, 0], [0.7, 1], [1.0, 0.8], [1.3, 1], [1.52, 1], [1.6, 0]]);
/**
 * The pose of the cross: both fists up beside his right cheek, the high blade down and out across the low one, the low one up
 * and in, crossed by his grin (there it is seen from in front, beside his hood, and from behind, his near side).
 */
const CROSS_L: Partial<Bones> = { lhx: 7.4 * T, lhy: -10.4 * T, lhz: 2.4 * T, le: 40 };
const CROSS_R: Partial<Bones> = { rhx: 6.4 * T, rhy: -4.6 * T, rhz: -1.6 * T, re: 30 };
const CROSS_WAY_L: V3 = [0.35, -0.65, -0.65];
const CROSS_WAY_R: V3 = [0.35, 0.65, 0.65];

/**
 * STANDING READY, STILL THEN SUDDEN: his weight rocks slowly from his lead foot back onto the rear one and forward again, his
 * hips rolling with it, his feet planted; he breathes twice, his chest and shoulders rising with each breath and the blades
 * with them; and his head stays level and on the foe, a cat's. HIS HABIT, A PLAYFUL KILLER'S: he flips the low stiletto up
 * out of his hand, end over end, his head following it up and cocked so the grin tilts at you, and catches it; then brings
 * his two blades together crossed before his grin, holds them so a beat, and scrapes them apart (a cyan glint where they
 * part) straight back out to his guard, sudden. Then still again.
 */
export function assassinStand(): AssassinMove {
  const L = IDLE_LONG;
  // (his feet planted as drawn, each lifted the little its toes went into the floor, so that they stand on it: the lead foot
  // on its toes and heel, the rear one up on its ball)
  const sole = solve(ASSASSIN_B, GUARD);
  const feet: Partial<Bones> = {
    ...toeAt(GUARD, 'L', { x: sole.toeL[0], z: Math.max(0, sole.toeL[2]), p: GUARD.lfp }),
    ...toeAt(GUARD, 'R', { x: sole.toeR[0], z: Math.max(0, sole.toeR[2]), p: GUARD.rfp }),
  };
  const G = GUARD;
  const mixTo = (a: number, b: number, k: number): number => a + (b - a) * k;
  const pose = (t: number): Partial<Bones> => {
    const ph = t / L;
    const b = Math.sin(TAU * 2 * ph);
    const w = Math.sin(TAU * (ph + 0.23));
    const x = CROSS(t);
    const past = PAST(t);
    const cock = COCK(t);
    const look = LOOK_UP(t);
    return {
      ...feet,
      // (his weight: forward over the lead foot and back over the rear one, his hips rolling and turning with it)
      px: G.px + 0.95 * T * w,
      py: G.py + 0.35 * T * w,
      pz: G.pz + 0.22 * T * b - 0.32 * T * w * w - 0.3 * T * x,
      roll: G.roll + 1.6 * w,
      yaw: G.yaw + 2.2 * w,
      // (his chest against his hips; straightening as he breathes in; turned square and bent in over the crossed blades)
      twist: G.twist - 1.6 * w - 8 * x,
      bend: G.bend - 1.5 * b + 1.2 * w + 4 * x - 2 * look,
      shrug: 0.06 + 0.06 * b + 0.2 * x,
      // (his head: level on the foe whatever his body does, nodding a hair with each breath; up after the blade, cocked)
      faceTurn: G.faceTurn - 10 * cock - 8 * x,
      faceUp: G.faceUp + 0.8 * b + 18 * look - 4 * x,
      faceTilt: G.faceTilt + 16 * cock,
      // (the high hand: up by his temple, riding his breath; to the cross and back out past its guard)
      lhIn: 0,
      lhx: mixTo(G.lhx + 0.2 * T * w, CROSS_L.lhx as number, x) - 0.8 * T * past,
      lhy: mixTo(G.lhy, CROSS_L.lhy as number, x) + 1.4 * T * past,
      lhz: mixTo(G.lhz + 0.25 * T * b, CROSS_L.lhz as number, x) + 0.8 * T * past,
      le: mixTo(G.le, CROSS_L.le as number, x),
      // (the low hand: the flip, the catch, the cross and back out past its guard)
      rhIn: 0,
      rhx: mixTo(G.rhx + R_OUT(t) * T, CROSS_R.rhx as number, x) - 0.6 * T * past,
      rhy: mixTo(G.rhy + R_SIDE(t) * T, CROSS_R.rhy as number, x) - 1.6 * T * past,
      rhz: mixTo(G.rhz + 0.3 * T * b + R_UP(t) * T, CROSS_R.rhz as number, x) - 0.8 * T * past,
      re: mixTo(G.re, CROSS_R.re as number, x),
    };
  };
  const keys: Key3[] = [];
  const n = Math.round(L * 30);
  for (let i = 0; i <= n; i++) keys.push({ at: i / 30, pose: pose(i / 30), ease: 'lin' });
  const extra = (t: number): Extra => {
    const x = CROSS(t);
    const ph = t / L;
    const u = (t - TOSS[0]) / (TOSS[1] - TOSS[0]);
    const flying = u > 1e-6 && u < 1 - 1e-6;
    // (the wrist cocked back as the low hand dips to flip it, and snapping through)
    const cockR = track([[0.42, 0], [0.56, 30], [0.64, -20], [0.74, 0]])(t);
    return {
      way: [norm3(mix3(HIGH_WAY, CROSS_WAY_L, x)), norm3(mix3(LOW_WAY, CROSS_WAY_R, x))],
      roll: [0, cockR],
      toss: [null, flying ? { up: TOSS_UP * 4 * u * (1 - u), spin: 360 * u, open: true } : null],
      glint: GLINT(t),
      flutter: 0.35 * Math.sin(TAU * 3 * ph + 0.6),
    };
  };
  return { name: 'Standing: still, then sudden', motion: { keys, loop: 0 }, long: L, loops: true, extra };
}

// ---------------------------------------------------------------------------------------------
// MOVING

/** A round of his run (two steps): eleven thirtieths of a second, quicker and lighter than the Brawler's twelve. */
export const RUN_ROUND = 11 / 30;
/** How far forward the game carries him a second, in his own measure (a hero's speed in the game). */
export const RUN_CARRY = GRIP_SPEED * UNITS_PER_TILE;
/** How much of a round each foot is on the floor. */
const RUN_ON = 0.38;

/**
 * HE RUNS LOW AND LEVEL, A SHADOW'S RUN: bent forward from the hips and sunk on his knees, his head held level and still on the
 * way ahead (it barely rises and falls); quick light steps in one line, foot before foot, each set down on its ball and rolled
 * flat, never a heel; his lead fist kept up by his temple as in his guard, its reversed blade's point up over his shoulder,
 * the other arm driving short and low against his legs, its blade's point out and down to his right (the twin daggers seen
 * from in front and from behind); his cape's strips streaming flat behind him and whipping.
 *   HIS FEET GRIP THE FLOOR (the rulebook's Movement 8): a foot on the floor goes back under him exactly as fast as the game
 * carries him forward, then lifts, its heel flicked up behind, and reaches forward to land on its ball.
 */
export function assassinRun(): AssassinMove {
  const P = RUN_ROUND;
  const S = RUN_CARRY * P;
  const A = (S * RUN_ON) / 2;
  const C = 5.6 * T;
  const DWELL = 0.08;
  const KICK = 9 * T;
  // (WHERE HIS TOES ARE: a foot is placed by its toes, the ankle found from them (toeAt): on the floor the toes stay where they
  // were set down, going back under him as fast as he goes forward, while the foot rolls flat and its heel rises about them)
  const foot = (phase: number): { x: number; z: number; p: number } => {
    const q = ((phase % 1) + 1) % 1;
    if (q < RUN_ON) {
      // (down on its ball, rolled flat, then the heel rising as it pushes off)
      const p = q < 0.1 ? 16 * (1 - step(0, 0.1, q)) : 28 * step(0.18, RUN_ON, q);
      return { x: C + A - S * q, z: 0, p };
    }
    const v = (q - RUN_ON) / (1 - RUN_ON);
    const u = Math.max(0, Math.min(1, (v - DWELL) / (1 - 2 * DWELL)));
    const go = u * u * (3 - 2 * u);
    // (up quick, the heel flicked high behind him, carried through low, and reached out toes down to land on the ball)
    const z = KICK * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.55)), 0.7);
    const p = v < 0.28 ? 28 + 34 * step(0, 0.28, v) : v < 0.8 ? 62 - 58 * step(0.28, 0.8, v) : 4 + 12 * step(0.8, 1, v);
    return { x: C + A + S * go - S * q, z, p };
  };
  const reach = ASSASSIN_B.upperArm + ASSASSIN_B.foreArm;
  // (an arm: k 0 furthest back, 1 furthest forward, short and tight, the fist kept low)
  const arm = (k: number): [number, number] => [reach * (-0.12 + 0.5 * k), reach * (-0.74 + 0.22 * k)];
  const HIPS = 9;
  const keys: Key3[] = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const ph = i / n;
    const turn = Math.cos(ph * TAU);
    const l = foot(ph);
    const r = foot(ph + 0.5);
    const ra = arm((1 + turn) / 2);
    const pose: Partial<Bones> = {
        px: 0, py: 0,
        // (low, and nearly level: lowest as each foot takes him)
        pz: -5.4 * T - 0.55 * T * Math.cos((ph - RUN_ON / 2) * TAU * 2),
        yaw: -HIPS * turn, pitch: 20, roll: 2.4 * Math.cos((ph - RUN_ON / 2) * TAU),
        twist: 1.5 * HIPS * turn, bend: 12 + 1.0 * Math.cos(ph * TAU * 2), side: 0, hunch: 6, shrug: 0.25,
        // (his head held level on the way ahead, turned to us a little as a hero's is, so the mask reads)
        faceTurn: -14, faceUp: 0, faceTilt: 0,
        lfx: l.x, lfy: -0.9 * T, lfz: l.z, lfp: l.p, lft: 3, lk: 3,
        rfx: r.x, rfy: 0.9 * T, rfz: r.z, rfp: r.p, rft: -3, rk: -3,
        // (the lead fist kept up by his temple as in his guard, its blade's point up over his shoulder, riding his stride)
        lhIn: 0, lhx: 5.6 * T + 0.5 * T * turn, lhy: 4.2 * T, lhz: 1.6 * T + 0.4 * T * Math.cos((ph - RUN_ON / 2) * TAU * 2), le: 70,
        rhIn: 1, rhx: ra[0], rhy: -2.2 * T, rhz: ra[1], re: 26,
    };
    keys.push({ at: ph * P, ease: 'lin', pose: { ...pose, ...toeAt(pose, 'L', l), ...toeAt(pose, 'R', r) } });
  }
  const extra = (t: number): Extra => {
    const ph = t / P;
    return {
      // (the lead blade high, its point up over his shoulder; the other's out and down to his right: the pair seen from both sides)
      way: [[-0.3, 0.6, 0.75], [0.15, -0.75, -0.65]],
      roll: [0, 0],
      // (the strips whipping as he goes, twice a step)
      flutter: 2.4 * Math.sin(TAU * 2 * ph),
    };
  };
  return { name: 'Running: a shadow', motion: { keys, loop: 0 }, long: P, loops: true, travel: GRIP_SPEED, extra };
}

/** A foot's ankle for its toes to be at `want` (forward, up; tipped toes down `p` degrees) in the pose `q`. */
function toeAt(q: Partial<Bones>, side: 'L' | 'R', want: { x: number; z: number; p: number }): Partial<Bones> {
  const k = side === 'L' ? { x: 'lfx', z: 'lfz', p: 'lfp', toe: 'toeL' as const } : { x: 'rfx', z: 'rfz', p: 'rfp', toe: 'toeR' as const };
  const out: Record<string, number> = { [k.x]: want.x, [k.z]: want.z, [k.p]: want.p };
  for (let i = 0; i < 5; i++) {
    const got = solve(ASSASSIN_B, { ...STANCE, ...q, ...out } as Bones)[k.toe];
    out[k.x] += want.x - got[0];
    out[k.z] += want.z - got[2];
  }
  return out as Partial<Bones>;
}

export function assassinMoves(): AssassinMove[] {
  return [assassinStand(), assassinRun()];
}

// ---------------------------------------------------------------------------------------------
// DRAWING HIM

/** ALL THAT A MOMENT OF A MOVE OF HIS IS DRAWN FROM: his pose, how his cape swings, and how his blades are turned. */
export interface AssassinMoment {
  pose: Bones;
  swing: V3;
  extra: Extra;
}
/** His cape hangs from where his hips were this long ago, as cloth does (the rulebook's Movement 4). */
const LAG = 0.12;
export function assassinAt(m: AssassinMove, t: number): AssassinMoment {
  const wrap = (x: number): number => (m.loops ? ((x % m.long) + m.long) % m.long : Math.max(0, x));
  const pose = bonesAt(m.motion.keys, STANCE, wrap(t));
  const before = bonesAt(m.motion.keys, STANCE, wrap(t - LAG));
  const now = solve(ASSASSIN_B, pose).pelvis;
  const was = solve(ASSASSIN_B, before).pelvis;
  const blown = (m.travel ?? 0) * 3.6;
  const v: V3 = [(was[0] - now[0]) * 1.6 - blown, (was[1] - now[1]) * 1.6, (was[2] - now[2]) * 0.8 + blown * 0.3];
  const cap = 20;
  const k = Math.hypot(v[0], v[1], v[2]);
  return { pose, swing: k > cap ? [(v[0] * cap) / k, (v[1] * cap) / k, (v[2] * cap) / k] : v, extra: m.extra(wrap(t)) };
}
/** Him drawn at a moment (assassinAt), in a view; `turn`: truly turned (90 for from behind, as the Brawler's back is drawn). */
export function drawAssassinOf(view: GameView, at: AssassinMoment, turn = 0): Drawn {
  CAPE_SWING.v = at.swing;
  CAPE_SWING.flutter = at.extra.flutter;
  BLADE_TURN.way = at.extra.way;
  BLADE_TURN.roll = at.extra.roll;
  BLADE_TURN.toss = at.extra.toss ?? [null, null];
  BLADE_TURN.glint = at.extra.glint ?? 0;
  try {
    return sculptAssassin(view, ASSASSIN_LOOK, at.pose, turn);
  } finally {
    CAPE_SWING.v = [0, 0, 0];
    CAPE_SWING.flutter = 0;
    BLADE_TURN.way = [null, null];
    BLADE_TURN.roll = [0, 0];
    BLADE_TURN.toss = [null, null];
    BLADE_TURN.glint = 0;
  }
}
