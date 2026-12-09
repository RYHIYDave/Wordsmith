// FLOOR 7'S CLIFF CRAWLER REDRAWN AS A GIANT CENTIPEDE (the art lane, 9 Dec 2026): a mock-up behind its switch, OFF
// (`CENTIPEDE_ON`; Godot: act1/crawler.gd CENTIPEDE). Nothing of the game imports this file but the bake (tools/
// godot_bake_centipede.ts) and its check (tests/centipede.test.ts).
//
// HIS PICK, 9 Dec 2026 (he turned down a crab-scorpion: “We have scorpions already in the game, and a crawfish boss”), the
// proposal as his pop-up worded it: “A long, low body of armoured purple segments with dozens of legs rippling along the rock.
// It rears up and strikes with its fangs lightning fast. Its big move copies real giant centipedes that hunt bats: it rears its
// front half up high and drops onto you. When it dies it curls into a spiral and its plates crack apart.” His brief of 14 Oct
// still holds (art/ledge_crawlers.ts): low and many-legged on the cliff face, waist-high and wide, fun to smash; “Wild and
// skittering, never still”; known by “Its many legs, splayed low on the rock”; not a cute or friendly creature; wild, not the
// cult's; the enemy's pink only in its eyes and its edge, nothing cyan.
//
// THE REAL ANIMAL, studied before it was drawn (Scolopendra, the giant centipedes; the purple and blue-legged kinds): a flat
// head shield with a pair of short, thick, many-jointed antennae and a little cluster of simple eyes behind each one; under the
// head, the FORCIPULES, the first pair of legs turned into curved poison fangs, folded across under the head at rest and
// swung open and shut like a pair of tongs on a bite; then 21 trunk segments, each roofed by a plate (tergite) whose back edge
// lies over the next, with a dark seam between them and a pair of legs under each; the legs come out low at the sides and
// splay out and down, the knee above the body's line, each foot a single claw on the rock; the last pair long and trailing
// straight back, never walked on (they are used as feelers and grapples). It walks with its legs in waves running from the
// back to the front (the metachronal wave), its body swinging in an S. It strikes by rearing its front up off the rock, its
// fangs flung open, and snapping its fangs shut on its prey; the giant ones hang from a cave roof and seize bats in the air.
//
// THIS FIRST STEP (rule 11 of how art is made, “one move first”): its look, its stand and its basic blow, the FANG STRIKE.
// Its other moves come only on his yes to these. THE FOUR SIDES (his Monsters 9, 8 Dec 2026: “I want all mobs to have 4 real
// paintings for directions, and bosses to have 8”): it is sculpted turned round for real to face each of the game's four ways,
// never one of them flipped.
//
// ITS NUMBERS: 17 trunk segments, a head; 16 pairs of walking legs and the trailing pair, 34 legs; drawn SCALE (1.65) picture
// pixels to a length: 125 picture pixels along it from the tip of its head to its last plate, twice the knight's 58 (as sent back
// before he saw it, 9 Dec 2026: 1.8 to 2 times the hero's height); its domed back 10 off the rock; reared, its head comes up 44, to
// the knight's chest. It lies in a full S; its head a crimson shield, wider than any plate, with big garnet fangs and long
// crimson antennae always moving; its tail a pair of thin trailing legs held back and still.

import type { Light, Px, Sprite } from '../engine/px';
import type { Ramp } from './kit';
import { toSprite } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';

/** THE SWITCH, OFF: the game's crawler is as it was until his yes (Godot: act1/crawler.gd CENTIPEDE). */
export const CENTIPEDE_ON = { on: false };

// ---------------------------------------------------------------------------------------------
// SMALL SUMS

const D = Math.PI / 180;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => {
  const c = cl01(v);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** Ease out with a little overshoot that settles (0 at 0, 1 at 1). */
const backOut = (v: number): number => {
  const c = cl01(v) - 1;
  return 1 + 2.7 * c * c * c + 1.7 * c * c;
};
/** A steady hash, 0 to 1. */
const hh = (a: number, b: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------------------------------------------------------------------------------------------
// ITS COLOURS (Colour 5, “Neon on dark”: violets against deep blues; never mud-brown). Its eyes the enemy's fire (FLAME), its edge the
// enemy's pink; nothing of it glows, nothing is cyan.

/** Its plates: deep violet, lit to a bright violet on their front edges and rims. */
export const PLATE: Ramp = ['#160b2c', '#2c1656', '#4a278c', '#7440c8', '#a874f6'];
/** Its head shield: a dark crimson (the giant redheaded centipede's), so its head reads at a glance apart from its violet trunk. */
export const HEADC: Ramp = ['#1c0810', '#3a0e1e', '#64182c', '#922636', '#c24848'];
/** Its belly plates (the sternites): a pale lavender, paler than its back (seen as it rears: a pale column facing its prey). */
export const BELLY: Ramp = ['#4a3268', '#6a4c92', '#8c6cbc', '#ae90dc', '#d0baf4'];
/** The soft skin between its plates and down its sides (the pleura): darker still. */
export const SKIN: Ramp = ['#0a0716', '#160f2c', '#251a44', '#34265c', '#453470'];
/** Its legs: a blue-violet (the blue-legged kinds), pale toward the foot. */
export const LEGC: Ramp = ['#0c0b1e', '#18173a', '#282a62', '#3c4290', '#5a62bc'];
/** Bone: its feet's claws, its fangs' tips. */
export const BONE: Ramp = ['#4b4253', '#6f6579', '#a69bb0', '#d2c8d6', '#f1eaf3'];
/** Its fangs: a dark garnet, the head's own (they are its first legs, grown into its jaws), to bone at their points. */
export const FANG: Ramp = ['#14060c', '#2e0c18', '#521628', '#7c2438', '#a63c4c'];
/** The after-images of its strike and the speed lines (the body's own violet, pale: not a glow). */
const SMEAR = '#c4a8ff';

// ---------------------------------------------------------------------------------------------
// ITS BODY, its own lengths: x forward, y to its left, z up, its floor point under it at 0 (a length is SCALE picture pixels).

/** How big it is drawn: picture pixels to one of its lengths (its body, head to last plate, 125 picture pixels along it: about twice the knight's 58). */
export const SCALE = 1.65;

/** Trunk segments (each with a pair of legs; the last pair the trailing ones). */
export const SEGS = 17;
/** The head's length; a trunk segment's. */
export const HEAD_LONG = 7.5;
export const SEG_LONG = 4.0;
/** How long each segment is, the head first. */
export const SEG_LEN: readonly number[] = [HEAD_LONG, ...Array.from({ length: SEGS }, () => SEG_LONG)];
/** Each one's half width: the head shield widest of all, 7.8; the trunk swelling from 5.0 behind it to 6.3 at its middle and narrowing to its tail. */
export const HALF_W: readonly number[] = [7.8, ...Array.from({ length: SEGS }, (_, i) => {
  const k = i + 1;
  return k < 7 ? 5.0 + (1.3 * (k - 1)) / 6 : k <= 12 ? 6.3 : 6.3 - ((k - 12) * 1.5) / 5;
})];
/** Its middle's height over the rock as it lies, and its plates' half thickness. */
export const BODY_Z = 3.8;
const HALF_T = 2.0;
/** The joint it is anchored at (between segments 8 and 9): where it lies at rest, forward of its floor point. */
export const ANCHOR = 9;
const ANCHOR_X = -16;

/** A walking leg's bones: the thigh (coxa to femur), the shin (tibia), the claw (tarsus, its pale foot). */
export const THIGH = 4.9;
export const SHIN = 5.5;
/** The claw: from the ankle out and down to its point on the rock. */
const CLAW_OUT = 0.9;
const CLAW_UP = 2.3;
export const CLAW = Math.hypot(CLAW_OUT, CLAW_UP);
/** The trailing legs' bones (longer: as long again as a walking leg, held straight back). */
export const TRAIL: readonly number[] = [5.0, 5.2, 3.6];
/** A forcipule's bones: its base to its elbow; the fang, in two (its curve). */
export const FORC: readonly number[] = [5.4, 4.6, 4.4];
/** An antenna's links. */
export const ANT: readonly number[] = [4.6, 4.2, 3.8];

/** A walking leg's foot at rest on the rock: how far out from its body's middle line, and how far forward of its hip (the front legs reach forward, the back ones back). */
const FOOT_OUT = 8.8;
const footFwd = (k: number): number => lerp(2.2, -1.6, (k - 1) / (SEGS - 2));

/** The joints' limits (measured every frame by tests/centipede.test.ts): a body joint's bend (the angle between one segment and the next); a knee's inner angle; a thigh's rise over the level. */
export const LIMITS = { bend: 40 * D, kneeMin: 45 * D, kneeMax: 172 * D, thighMin: -65 * D, thighMax: 90 * D };

// ---------------------------------------------------------------------------------------------
// ITS TIMES (seconds), the game's own (act1/crawler.gd ACTS "crawler:swipe": 0.9 s, its blow at 0.38 s, its hiss at 0.26 s).

/** Its stand: ten frames a second, a round of 1.6 s, never still. */
export const CP_STAND = { frames: 16, fps: 10, period: 1.6 } as const;
/** THE FANG STRIKE, its basic blow, in the game's own time: 0.9 s, thirty frames a second; its bite lands at 0.38 s (the frame shown then, frame 11, is the bite). */
export const CP_STRIKE = { long: 0.9, hit: 0.38, fps: 30 } as const;
/** THE STRIKE'S KEY POSES, each a moment (seconds): ready (low, head down), rear (up and back), hold (the warning, trembling), the strike (two frames), the bite (on the target), hold-on (grip and shake), recover (back down, skittering back). */
export const POSES = { ready: 0.07, rear: 0.2, hold: 0.29, strike: 0.36, bite: 0.36, holdOn: 0.53, recover: 0.9 } as const;
/** THE TARGET: the hero's shin, at his ankle, in front of it (its own lengths): where its fangs close at the bite. The hero stands 1.1 tiles off (43 lengths: act1/crawler.gd GAIT stopAt), his ankle's front 5 lengths nearer. */
export const TARGET_PX: V3 = [38, 0, 3.5];
export const TARGET: V3 = [TARGET_PX[0] / SCALE, 0, TARGET_PX[2] / SCALE];
/** The knight's chest (picture pixels up): its reared head comes up to it. */
export const CHEST_PX = 38;

// ---------------------------------------------------------------------------------------------
// ITS SIDES (his Monsters 9): turned round for real, never flipped. The game's four, as Godot numbers a four-sided figure
// (scripts/baked_figure.gd frame): 0 toward the eye and to the right (forward is down the screen to the right), 1 away and to the
// right, 2 toward the eye and to the left, 3 away and to the left. `turn`: degrees to its left from the first.

export const CP_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];

/** The canvas it is painted on, and its floor point on it (room to rear up to the knight's chest and reach 40 forward, its tail 130 behind, from any side). */
export const CP_CANVAS = { w: 300, h: 216, ax: 150, ay: 132 } as const;

// ---------------------------------------------------------------------------------------------
// ITS POSE

/** One moment of it. */
export interface CpPose {
  /** The anchor joint (between segments 8 and 9): where it is. */
  at: V3;
  /** Each segment's heading, the head first (0) then the trunk (1 to 17), radians: turned to its left, and tipped up (toward the head). */
  yaw: number[];
  pitch: number[];
  /** Each walking leg's foot (the point of its claw), legs 0 to 31 in pairs from the front (even: the left), and whether it bears weight there (on the rock). */
  feet: V3[];
  planted: boolean[];
  /** The trailing legs' sway (0 at rest), radians. */
  trail: number;
  /** Its fangs: 0 folded shut under its head, 1 flung wide; `thrust` 0 at rest, 1 closing forward on a bite. */
  fang: number;
  thrust: number;
  /** Its antennae: spread out from forward, and lifted, each (radians), and how far they curl. */
  antSpread: [number, number];
  antLift: [number, number];
  antCurl: number;
  /** Its eyes lit (0 to 1.6). */
  eyes: number;
}

/** A heading as a direction. */
export const headingOf = (yaw: number, pitch: number): V3 => [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch)];

/** WHERE ITS SEGMENTS ARE: its joints, front of the head (0) to the end of its tail (18), each segment its own length from the last. */
export function jointsOf(P: CpPose): V3[] {
  const J: V3[] = new Array(SEGS + 2);
  J[ANCHOR] = P.at;
  for (let k = ANCHOR - 1; k >= 0; k--) J[k] = add(J[k + 1], mul(headingOf(P.yaw[k], P.pitch[k]), SEG_LEN[k]));
  for (let k = ANCHOR; k <= SEGS; k++) J[k + 1] = sub(J[k], mul(headingOf(P.yaw[k], P.pitch[k]), SEG_LEN[k]));
  return J;
}

/** A segment's frame: its middle, forward (to the head), to its left (level), and up. */
export interface SegFrame {
  c: V3;
  F: V3;
  L: V3;
  U: V3;
}
export function framesOf(P: CpPose, J: V3[]): SegFrame[] {
  return SEG_LEN.map((_, k) => {
    const F = headingOf(P.yaw[k], P.pitch[k]);
    const L: V3 = [-Math.sin(P.yaw[k]), Math.cos(P.yaw[k]), 0];
    return { c: lerpV(J[k], J[k + 1], 0.5), F, L, U: cross(F, L) };
  });
}

/** A walking leg's hip: low on its segment's side. Leg `i`: segment `1 + (i >> 1)`, its left when `i` is even. */
export function hipOf(fr: SegFrame[], i: number): V3 {
  const k = 1 + (i >> 1);
  const s = i % 2 === 0 ? 1 : -1;
  const f = fr[k];
  return add(add(f.c, mul(f.L, s * HALF_W[k] * 0.88)), mul(f.U, -0.9));
}

/** A walking leg's bones from its hip to its claw's point: hip, knee, ankle, point (each its own length: the knee found between them). */
export interface LegBones {
  hip: V3;
  knee: V3;
  ankle: V3;
  toe: V3;
  /** How far the ankle was out of reach (0 when it was in reach): the check fails a frame with any. */
  short: number;
}
export function legOf(fr: SegFrame[], i: number, toe: V3): LegBones {
  const hip = hipOf(fr, i);
  const k = 1 + (i >> 1);
  const s = i % 2 === 0 ? 1 : -1;
  // the claw: from the ankle out and down to its point (out: level, away from the hip)
  let out: V3 = [toe[0] - hip[0], toe[1] - hip[1], 0];
  if (len(out) < 1e-3) out = mul(fr[k].L, s);
  out = norm(out);
  const ankle: V3 = [toe[0] - out[0] * CLAW_OUT, toe[1] - out[1] * CLAW_OUT, toe[2] + CLAW_UP];
  // the knee: the thigh and the shin each their length, bent up (and a little out) between the hip and the ankle
  const ha = sub(ankle, hip);
  let d = len(ha);
  const reach = THIGH + SHIN - 0.02;
  const short = Math.max(0, d - reach);
  d = Math.min(Math.max(d, Math.abs(THIGH - SHIN) + 0.02), reach);
  const ax = norm(ha);
  const x = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, THIGH * THIGH - x * x));
  let pole = add([0, 0, 1], mul(out, 0.3));
  pole = norm(sub(pole, mul(ax, dot(pole, ax))));
  const knee = add(add(hip, mul(ax, x)), mul(pole, h));
  return { hip, knee, ankle: add(hip, mul(ax, d)), toe, short };
}

/** The trailing legs: from the last segment's hips straight back and a little out, held off the rock, each bone its own length. */
export function trailOf(fr: SegFrame[], s: number, sway: number): V3[] {
  const f = fr[SEGS];
  const hip = add(add(f.c, mul(f.L, s * HALF_W[SEGS] * 0.7)), mul(f.U, -0.3));
  const out: V3[] = [hip];
  let p = hip;
  const ways: [number, number, number][] = [
    [-0.88, 0.42, -0.08],
    [-0.97, 0.2, -0.04],
    [-0.97, 0.12, -0.08],
  ];
  ways.forEach(([b, l, u], n) => {
    // (b is backward, along -F; the sway swings each bone out or in, the far ones more)
    const a = sway * (1 + n * 0.5) * s;
    const bb = b * Math.cos(a);
    const ll = l + b * Math.sin(a);
    const dir = norm(add(add(mul(f.F, bb), mul(f.L, s * ll)), mul(f.U, u)));
    p = add(p, mul(dir, TRAIL[n]));
    out.push(p);
  });
  return out;
}

/** A forcipule (`s` 1 its left): its base under the head's back, its elbow, the fang's bend, its point. */
export function fangOf(fr: SegFrame[], J: V3[], P: CpPose, s: number): V3[] {
  const f = fr[0];
  const base = add(add(add(J[1], mul(f.F, 3.0)), mul(f.L, s * 3.8)), mul(f.U, -0.4));
  // (opened by swinging out about its base; the fang folds in across the front: closed they cross under the head)
  const al = lerp(lerp(26, 9, P.thrust), 82, P.fang) * D;
  const be = lerp(lerp(62, 50, P.thrust), -8, P.fang) * D;
  const turnIn = (a: number): V3 => norm(add(add(mul(f.F, Math.cos(a)), mul(f.L, s * Math.sin(a))), mul(f.U, -0.12)));
  const elbow = add(base, mul(turnIn(al), FORC[0]));
  const bend = add(elbow, mul(turnIn(-be), FORC[1]));
  const tip = add(bend, mul(norm(add(turnIn(-be - 32 * D), mul(f.U, -0.25))), FORC[2]));
  return [base, elbow, bend, tip];
}

/** The fangs' points' middle: where its bite closes. */
export function biteOf(P: CpPose): V3 {
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  return lerpV(fangOf(fr, J, P, 1)[3], fangOf(fr, J, P, -1)[3], 0.5);
}

/** An antenna (`s` 1 its left): from the head's front corner, out, up and curling, three links. */
export function antOf(fr: SegFrame[], J: V3[], P: CpPose, s: number): V3[] {
  const f = fr[0];
  const n = s > 0 ? 0 : 1;
  const base = add(add(add(J[0], mul(f.F, -0.9)), mul(f.L, s * 3.0)), mul(f.U, 0.6));
  const out: V3[] = [base];
  let p = base;
  for (let j = 0; j < 3; j++) {
    const a = P.antSpread[n] + j * 0.18;
    const u = P.antLift[n] - j * P.antCurl;
    const dir = norm(add(add(mul(f.F, Math.cos(a) * Math.cos(u)), mul(f.L, s * Math.sin(a) * Math.cos(u))), mul(f.U, Math.sin(u))));
    p = add(p, mul(dir, ANT[j]));
    out.push(p);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// ITS STAND (never still): its body lies in a gentle S that slowly sways; its antennae sweep; its legs ripple, a wave of them
// lifting and gripping again from its tail to its head (the walk's own wave, its metachronal wave); its head lifts and tests the
// air; its fangs flex. Every foot not stepping stays where it is.

/** Where its body lies at rest: the S, and how it sways at `ph` (0 to 1 round its stand). */
function restYaw(k: number, ph: number): number {
  const sway = Math.sin(2 * Math.PI * ph);
  // (a full S, head and tail on the line it faces: 32 degrees at its widest, its line flowing through every segment; swaying a
  // little with the round)
  return (32 * Math.sin((Math.PI * (k - 1.5)) / 8.5) + 3 * sway * Math.sin((Math.PI * k) / 17)) * D * (k === 0 ? 0.4 : 1);
}

/** The body's headings at rest (no lift), round its stand at `ph`. */
function restBody(ph: number): { yaw: number[]; pitch: number[] } {
  const yaw = SEG_LEN.map((_, k) => restYaw(k, ph));
  // (its head held flat on the line of its body)
  return { yaw, pitch: SEG_LEN.map(() => 0) };
}

/** Its feet at rest: each straight out from its hip and splayed low, the front ones reaching forward, the back ones back. Worked out from its body lying at rest, round 0. */
let REST_FEET: V3[] | null = null;
export function restFeet(): V3[] {
  if (REST_FEET) return REST_FEET;
  const P = basePose(0);
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  REST_FEET = Array.from({ length: 2 * (SEGS - 1) }, (_, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const f = fr[k];
    const p = add(add(f.c, mul(f.L, s * (HALF_W[k] + FOOT_OUT))), mul(f.F, footFwd(k)));
    return [p[0], p[1], 0] as V3;
  });
  return REST_FEET;
}

/** How far to its side its anchor lies, so that its head is on the line it faces (its S swings its middle out to one side). */
let ANCHOR_Y: number | null = null;
function anchorY(): number {
  if (ANCHOR_Y !== null) return ANCHOR_Y;
  const { yaw, pitch } = restBody(0);
  let y = 0;
  for (let k = ANCHOR - 1; k >= 0; k--) y += headingOf(yaw[k], pitch[k])[1] * SEG_LEN[k];
  ANCHOR_Y = -y;
  return ANCHOR_Y;
}

function basePose(ph: number): CpPose {
  const { yaw, pitch } = restBody(ph);
  return {
    at: [ANCHOR_X, anchorY(), BODY_Z],
    yaw,
    pitch,
    feet: [],
    planted: [],
    trail: 0,
    fang: 0.4,
    thrust: 0,
    antSpread: [0.45, 0.45],
    antLift: [0.45, 0.45],
    antCurl: 0.12,
    eyes: 1,
  };
}

/** A foot's step at rest: lifted and set down again on its own spot (a grip taken again), `u` 0 to 1 through the step. */
const tapLift = (u: number): number => (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0);

/** The ripple: legs lift one pair after another from the tail to the head; `u` the place in the round. How long each leg's step is, of a wave. */
const STEP_SHARE = 0.22;

export function standPose(t: number): CpPose {
  const ph = ((t / CP_STAND.period) % 1 + 1) % 1;
  const P = basePose(ph);
  const rest = restFeet();
  // two waves a round, each from the tail (leg pair 15) to the head (pair 0); left and right half a wave apart
  P.feet = rest.map((r, i) => {
    const pair = i >> 1;
    const s = i % 2;
    const u = (((2 * ph + (pair / 16) * 0.8 + s * 0.5) % 1) + 1) % 1;
    const lift = tapLift(u / STEP_SHARE) * 2.2;
    return [r[0], r[1], lift] as V3;
  });
  P.planted = P.feet.map((f) => f[2] <= 0);
  // its head lifts and tests the air, twice a round, a little off the beat of its body
  const test = Math.max(0, Math.sin(2 * Math.PI * (ph * 2 + 0.15)));
  const lift = 14 * D * test * test;
  P.pitch[0] = lift * 1.0;
  P.pitch[1] = lift * 0.55;
  P.pitch[2] = lift * 0.2;
  P.yaw[0] += 6 * D * Math.sin(2 * Math.PI * (ph + 0.3));
  // its antennae sweep, each its own way; its fangs flex
  // (its antennae always moving, each its own way: its trailing legs, the tail, held still)
  P.antSpread = [0.45 + 0.45 * Math.sin(2 * Math.PI * (2 * ph)), 0.45 + 0.45 * Math.sin(2 * Math.PI * (2 * ph + 0.37))];
  P.antLift = [0.45 + 0.25 * test + 0.15 * Math.sin(2 * Math.PI * 3 * ph), 0.45 + 0.25 * test + 0.15 * Math.sin(2 * Math.PI * (3 * ph + 0.5))];
  P.fang = 0.4 + 0.2 * Math.max(0, Math.sin(2 * Math.PI * (4 * ph)));
  P.trail = 0.02 * Math.sin(2 * Math.PI * ph + 1.0);
  P.eyes = 1 + 0.1 * Math.sin(2 * Math.PI * 3 * ph);
  return P;
}

// ---------------------------------------------------------------------------------------------
// THE FANG STRIKE: a giant centipede's strike at its prey. Its key poses (POSES), each made right on its own first, then the motion
// between them:
//   READY (0 to 0.07 s): it drops its head to the rock and draws its front in, low, fangs parting.
//   REAR (to 0.20 s): its front third (head and eight segments) lifts off the rock into a tall column leaning out to its right
//     like a cobra's, its head curled over at the top, 44 picture pixels up (the knight's chest); its pale belly and its lifted
//     legs face its prey; its fangs flung wide; its body drawn back on its gripping legs.
//   HOLD (to 0.29 s): trembling at the top: the warning (Monsters 4).
//   STRIKE (two frames, 0.30 and 0.33 s): its front whips down and forward, its body thrown 6 forward on its gripping legs; smeared,
//     after-images (Movement 9).
//   BITE (0.36 s; the frame the game shows at its blow, 0.38 s): its fangs snap shut on the TARGET, the hero's shin at his ankle;
//     its front legs slammed down round it; a pink-to-gold sting.
//   HOLD-ON (to 0.53 s): it grips and shakes.
//   RECOVER (to 0.90 s): it lets go, drops back low and skitters back, every leg stepping in a wave, to its stand.
// The rest of it anchors: its back two thirds lie on the rock, every leg there gripping where it stood.

/** Its front, reared: the tip of each segment, head first (degrees up). Curled up and back (past straight up in its middle), its head bent forward again over the top, looking at its prey. */
const REAR_PITCH = [-8, 24, 56, 82, 92, 86, 66, 38, 14];
/** Its front, reared, bent in an S from side to side as it rises (degrees to its left, head first): a cobra's neck, seen from any side. */
const REAR_TWIST = [10, 14, 6, -4, -16, -30, -36, -28, -12];
/** Its front, struck down on the bite: its head tipped down onto the target, its neck arched over it (`biteBody` lifts the arch till its fangs are at the target's height). */
const BITE_BASE = [-40, -24, -10, -3, 0, 1, 1, 1, 0];
const BITE_ARCH = [0, 2, 4, 6, 7, 6, 5, 3, 1];
/** Ready: its head down on the rock. */
const READY_PITCH = [-2, -1.5, -1, 0, 0, 0, 0, 0, 0];
/** How far its body is drawn back as it rears, on its gripping legs. */
const DRAW_BACK = -2.5;
/** As it recovers, each leg's step's length (of the recovery's time): three each, quick. */
const SKIT_STEP = 0.12;
/** As it recovers, how far it skitters back past where it stood before it settles. */
const SKITTER_BACK = -1.8;

/** The front legs (pairs 0 to 5, on segments 1 to 6): they lift as it rears; at the bite they come down round the target. */
const FRONT_PAIRS = 8;

function bodyAt(pitches: readonly number[], shift: V3, ph = 0): CpPose {
  const P = basePose(ph);
  for (let k = 0; k < pitches.length; k++) P.pitch[k] = pitches[k] * D;
  P.at = add(P.at, shift);
  return P;
}
/** Its front straightened on the line from its anchor to the target (`k` 0 its S, 1 straight): a strike goes straight. */
function straightenFront(P: CpPose, k: number): void {
  const aim = Math.atan2(TARGET[1] - anchorY(), TARGET[0] - ANCHOR_X);
  for (let j = 0; j <= ANCHOR; j++) P.yaw[j] = lerp(P.yaw[j], aim + (P.yaw[j] - aim) * (j / (ANCHOR + 1)) * 0.3, k);
}

/**
 * THE BITE'S BODY, worked out so that its fangs close exactly on the target: its neck's arch lifted till the fangs' points are at
 * the target's height, then the whole of it thrown forward (`shift`, on its legs: they step with it) till they are over it.
 */
let BITE: { pitches: number[]; shift: V3 } | null = null;
export function biteBody(): { pitches: number[]; shift: V3 } {
  if (BITE) return BITE;
  const at = (a: number): CpPose => {
    const P = bodyAt(BITE_BASE.map((v, i) => v + a * BITE_ARCH[i]), [0, 0, 0]);
    straightenFront(P, 1);
    P.thrust = 1;
    P.fang = 0;
    return P;
  };
  let lo = -3;
  let hi = 9;
  for (let n = 0; n < 50; n++) {
    const mid = (lo + hi) / 2;
    if (biteOf(at(mid))[2] < TARGET[2]) lo = mid;
    else hi = mid;
  }
  const a = (lo + hi) / 2;
  const b = biteOf(at(a));
  BITE = { pitches: BITE_BASE.map((v, i) => v + a * BITE_ARCH[i]), shift: [TARGET[0] - b[0], TARGET[1] - b[1], 0] };
  return BITE;
}

/** The front legs' feet in the air, spread and reaching, as its segment holds them (reared). */
function liftedFoot(fr: SegFrame[], i: number, reach: number): V3 {
  const k = 1 + (i >> 1);
  const s = i % 2 === 0 ? 1 : -1;
  const f = fr[k];
  const hip = hipOf(fr, i);
  // (out from its belly toward its prey and a little to the side: reared, its belly and its legs face the one it will strike)
  const p = add(add(add(hip, mul(f.L, s * (4.6 + 0.6 * reach))), mul(f.F, 0.8 + 0.4 * reach)), mul(f.U, -(3.4 + 1.2 * reach)));
  // (held off the rock: those of its lowest reared segments, whose bellies face down, held up)
  return [p[0], p[1], Math.max(1.2, p[2])];
}

/** Where the front legs come down at the bite: round the target, gripping, from the bite's own body. */
let BITE_FEET: V3[] | null = null;
function biteFeet(): V3[] {
  if (BITE_FEET) return BITE_FEET;
  const B = biteBody();
  const P = bodyAt(B.pitches, B.shift);
  straightenFront(P, 1);
  const fr = framesOf(P, jointsOf(P));
  BITE_FEET = Array.from({ length: 2 * FRONT_PAIRS }, (_, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const f = fr[k];
    const hip = hipOf(fr, i);
    // (out as far as it would stand, or as far as its leg reaches down from a hip held high by the arch of its neck)
    const up = hip[2] - CLAW_UP;
    const can = Math.sqrt(Math.max(0, (0.92 * (THIGH + SHIN)) ** 2 - up * up)) + CLAW_OUT;
    const fwd = 2.4 - 0.25 * (i >> 1);
    const out = Math.min(FOOT_OUT - 0.4, Math.sqrt(Math.max(1, can * can - fwd * fwd)));
    const p = add(add([hip[0], hip[1], 0], mul([f.L[0], f.L[1], 0], s * out)), mul([f.F[0], f.F[1], 0], fwd));
    return [p[0], p[1], 0] as V3;
  });
  return BITE_FEET;
}

/** A body pose between two (pitch lists). */
function blendBody(a: readonly number[], b: readonly number[], k: number): number[] {
  return a.map((v, i) => lerp(v, b[i], k));
}

/** A foot's step from `a` to `b`, `v` 0 to 1 through it, lifted `h` at its middle. */
function stepped(a: V3, b: V3, v: number, h: number): V3 {
  const p = lerpV(a, b, sm(v));
  return [p[0], p[1], lerp(a[2], b[2], sm(v)) + h * Math.sin(Math.PI * cl01(v))];
}

/** The hip of front leg `i` at rest (round 0), to carry its foot with it as it lifts. */
let REST_HIPS: V3[] | null = null;
function restHips(): V3[] {
  if (REST_HIPS) return REST_HIPS;
  const P = basePose(0);
  const fr = framesOf(P, jointsOf(P));
  REST_HIPS = Array.from({ length: 2 * (SEGS - 1) }, (_, i) => hipOf(fr, i));
  return REST_HIPS;
}

export function strikePose(t: number): CpPose {
  const rest = restFeet();
  const bite = biteFeet();
  const B = biteBody();
  const BS = B.shift;
  let pitches: number[];
  let shift: V3;
  let straight = 0;
  let twist = 0;
  let fang = 0.4;
  let thrust = 0;
  let eyes = 1;
  let lift = 0; // the front legs lifted (0 on the rock where they stood, 1 in the air)
  let down = 0; // the front legs come down at the bite's spots (0 not, 1 there)
  let reach = 0;
  let antSpread: [number, number] = [0.45, 0.45];
  let antLift: [number, number] = [0.45, 0.45];
  const T = POSES;
  if (t < T.ready) {
    // READY: head down to the rock, low; fangs parting
    const k = sm(t / T.ready);
    pitches = blendBody([0, 0, 0, 0, 0, 0, 0, 0, 0], READY_PITCH, k);
    shift = [-0.8 * k, 0, 0];
    fang = lerp(0.4, 0.55, k);
    antSpread = [lerp(0.45, 0.25, k), lerp(0.45, 0.25, k)];
    antLift = [lerp(0.45, 0.05, k), lerp(0.45, 0.05, k)];
    eyes = lerp(1, 1.3, k);
  } else if (t < T.rear) {
    // REAR: up and back like a cobra, overshooting a little and settling (the wind-up gathers); front legs up and spread; fangs wide
    const u = (t - T.ready) / (T.rear - T.ready);
    const k = backOut(u);
    pitches = blendBody(READY_PITCH, REAR_PITCH, k);
    shift = [lerp(-0.8, DRAW_BACK, sm(u)), 0, 0];
    straight = sm(u);
    twist = k;
    fang = lerp(0.55, 1, sm(u * 1.3));
    lift = sm(u * 1.4);
    reach = sm(u);
    antSpread = [lerp(0.25, 0.95, sm(u)), lerp(0.25, 0.95, sm(u))];
    antLift = [lerp(0.05, 0.75, sm(u)), lerp(0.05, 0.75, sm(u))];
    eyes = lerp(1.3, 1.6, sm(u));
  } else if (t < T.hold) {
    // HOLD: trembling at the top, the warning
    const tr = Math.sin(t * 2 * Math.PI * 24);
    pitches = REAR_PITCH.map((v, i) => v + (i < 6 ? 2.2 * tr * (i % 2 ? -1 : 1) : 0));
    shift = [DRAW_BACK, 0, 0];
    straight = 1;
    twist = 1 + 0.08 * tr;
    fang = 1 - 0.06 * (0.5 + 0.5 * tr);
    lift = 1;
    reach = 1 + 0.15 * tr;
    antSpread = [0.95 + 0.06 * tr, 0.95 - 0.06 * tr];
    antLift = [0.75, 0.75];
    eyes = 1.6;
  } else if (t < T.strike) {
    // THE STRIKE: down and forward in two frames, the fangs snapping shut as it lands; the whole of it thrown forward, its legs running with it
    const u = (t - T.hold) / (T.strike - T.hold);
    const k = u * u * (1.6 - 0.6 * u);
    pitches = blendBody(REAR_PITCH, B.pitches, k);
    shift = lerpV([DRAW_BACK, 0, 0], BS, k);
    straight = 1;
    twist = 1 - k;
    fang = lerp(1, 0, sm(u * 1.15));
    thrust = sm(u);
    lift = 1 - k;
    down = k;
    reach = 1;
    antSpread = [lerp(0.95, 0.3, k), lerp(0.95, 0.3, k)];
    antLift = [lerp(0.75, 0.85, k), lerp(0.75, 0.85, k)];
    eyes = 1.6;
  } else if (t < T.holdOn) {
    // THE BITE, AND HOLD-ON: shut on the target; it grips and shakes its prey (its fangs stay on him: the shake is in its body behind them)
    const u = (t - T.strike) / (T.holdOn - T.strike);
    pitches = [...B.pitches];
    const shake = Math.sin(u * Math.PI * 5) * (1 - u) * (u > 0.08 ? 1 : 0);
    pitches[4] += 4 * shake;
    pitches[6] -= 4 * shake;
    shift = BS;
    straight = 1;
    fang = 0;
    thrust = 1;
    down = 1;
    antSpread = [0.3 + 0.25 * shake, 0.3 - 0.25 * shake];
    antLift = [0.85, 0.85];
    eyes = 1.6;
  } else {
    // RECOVER: it lets go, its head comes up a little and back, and it skitters back to its stand (every leg stepping in a wave)
    const u = (t - T.holdOn) / (T.recover - T.holdOn);
    const k = sm(u / 0.8);
    const up = Math.sin(Math.PI * cl01(u / 0.6)) * 0.4;
    pitches = B.pitches.map((v, i) => lerp(v, 0, k) + up * [26, 18, 10, 4, 0, 0, 0, 0, 0][i]);
    // (it skitters back past where it stood, and settles forward onto it)
    const back = SKITTER_BACK * Math.sin(Math.PI * cl01((u - 0.3) / 0.7));
    shift = [lerp(BS[0], 0, k) + back, lerp(BS[1], 0, k), 0];
    straight = 1 - k;
    fang = lerp(0.6, 0.4, sm(u * 1.4)) * sm(u * 6);
    thrust = 1 - sm(u * 3);
    down = 1;
    antSpread = [lerp(0.3, 0.45, k), lerp(0.3, 0.45, k)];
    antLift = [lerp(0.85, 0.45, k), lerp(0.85, 0.45, k)];
    eyes = lerp(1.6, 1, k);
  }
  const P = bodyAt(pitches, shift);
  straightenFront(P, straight);
  if (t >= T.holdOn) {
    // (recovering, it comes back to its stand's first frame exactly: its head lifted testing the air as it is there)
    const k = sm((t - T.holdOn) / (T.recover - T.holdOn) / 0.8);
    const S0 = standPose(0);
    for (let j = 0; j < 3; j++) P.pitch[j] += k * S0.pitch[j];
    P.yaw[0] += k * (S0.yaw[0] - restYaw(0, 0));
  }
  for (let j = 0; j < REAR_TWIST.length; j++) P.yaw[j] += twist * REAR_TWIST[j] * D;
  P.fang = fang;
  P.thrust = thrust;
  P.antSpread = antSpread;
  P.antLift = antLift;
  P.antCurl = 0.12 + 0.1 * (antLift[0] > 0.5 ? 1 : 0);
  P.eyes = eyes;
  P.trail = 0.02 * Math.sin(t * 9) + 0.1 * Math.sin(Math.PI * cl01((t - T.hold) / 0.3)) * (t > T.hold ? 1 : 0);
  // THE FEET
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  const hips0 = restHips();
  const u = t > T.holdOn ? (t - T.holdOn) / (T.recover - T.holdOn) : -1;
  // (the lunge: the back legs run forward with it, each a moment behind the body, a wave from the tail to the head)
  const strikeK = (s: number): number => {
    const v = cl01((s - T.hold) / (T.strike - T.hold));
    return v * v * (1.6 - 0.6 * v);
  };
  // (left and right in turn, so that one side grips while the other steps)
  // (its left runs with its body; its right grips till it has landed, then follows: so one side always bears it)
  const lunge = (pair: number, side: number): number => (side === 0 ? strikeK(t - ((15 - pair) / 9) * 0.004) : cl01((t - 0.334 - ((15 - pair) / 9) * 0.004) / 0.04));
  // (the skitter back: every leg takes three quick steps back to its own spot, keeping up with its body, a wave from the tail to the
  // head, left and right a little apart; between its steps a foot grips where it came down)
  const bodyBack = (v: number): number => sm(v / 0.8);
  const skitter = (pair: number, side: number): { k: number; up: number } => {
    // (its front legs let go and step first, its head pulling back; then the wave runs up from its tail)
    // (left and right in turn, half a step apart, so that one side grips while the other steps)
    const lag = (pair < FRONT_PAIRS ? (pair / FRONT_PAIRS) * 0.05 : ((15 - pair) / 9) * 0.08) + side * 0.16;
    let done = 0;
    for (let j = 0; j < 3; j++) {
      const s0 = 0.04 + j * 0.26 + lag;
      const to = j === 2 ? 1 : bodyBack(s0 + SKIT_STEP);
      const v = cl01((u - s0) / SKIT_STEP);
      if (v <= 0) break;
      const k = done + (to - done) * sm(v);
      if (v < 1) return { k, up: Math.sin(Math.PI * v) };
      done = to;
    }
    return { k: done, up: 0 };
  };
  const skitStep = (a: V3, b: V3, s: { k: number; up: number }, h: number): V3 => {
    const p = lerpV(a, b, s.k);
    return [p[0], p[1], h * s.up];
  };
  P.feet = rest.map((r, i) => {
    const pair = i >> 1;
    const side = i % 2;
    const ahead: V3 = [r[0] + BS[0], r[1] + BS[1], 0];
    if (pair < FRONT_PAIRS) {
      // (a front leg: carried up with its hip as it rears, and spread; slammed down round the target; stepped back to its spot)
      const hip = hipOf(fr, i);
      const carried = add(r, sub(hip, hips0[i]));
      const air = liftedFoot(fr, i, reach);
      if (u < 0) {
        // (it comes down onto its spot only as its segment comes down to the rock: until then it is held spread)
        if (down > 0) return lerpV(air, bite[i], t < T.strike ? down * cl01(1 - (hip[2] - 3) / 5) : 1) as V3;
        if (lift <= 0) return r;
        const p = lerpV(carried, air, lift);
        return [p[0], p[1], Math.max(0.8 * lift, p[2])] as V3;
      }
      return skitStep(bite[i], r, skitter(pair, side), 3.0);
    }
    // (a back leg grips where it stood; runs forward with the lunge; skitters back to its spot as it recovers)
    if (u >= 0) return skitStep(ahead, r, skitter(pair, side), 2.4);
    const v = lunge(pair, side);
    return v > 0 ? stepped(r, ahead, v, 2.2) : r;
  });
  P.planted = P.feet.map((f) => f[2] <= 1e-6);
  return P;
}

/** One moment of it: `which` (stand, attack), `t` seconds in. */
export function poseOf(which: string, t: number): CpPose {
  return which === 'attack' ? strikePose(t) : standPose(t);
}

// ---------------------------------------------------------------------------------------------
// ITS MEASURE (for the tests: tests/centipede.test.ts): every bone's length, every joint's angle, every foot.

export interface Measured {
  segLens: number[];
  bends: number[];
  legs: LegBones[];
  trails: V3[][];
  fangs: V3[][];
  ants: V3[][];
  joints: V3[];
}
export function measure(P: CpPose): Measured {
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  const segLens = SEG_LEN.map((_, k) => len(sub(J[k], J[k + 1])));
  const bends: number[] = [];
  for (let k = 0; k < SEGS; k++) {
    const a = headingOf(P.yaw[k], P.pitch[k]);
    const b = headingOf(P.yaw[k + 1], P.pitch[k + 1]);
    bends.push(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))));
  }
  return {
    segLens,
    bends,
    legs: P.feet.map((toe, i) => legOf(fr, i, toe)),
    trails: [trailOf(fr, 1, P.trail), trailOf(fr, -1, P.trail)],
    fangs: [fangOf(fr, J, P, 1), fangOf(fr, J, P, -1)],
    ants: [antOf(fr, J, P, 1), antOf(fr, J, P, -1)],
    joints: J,
  };
}
/** A knee's inner angle, and how far its thigh rises over the level (radians). */
export function legAngles(b: LegBones): { knee: number; thigh: number } {
  const a = norm(sub(b.hip, b.knee));
  const c = norm(sub(b.ankle, b.knee));
  const th = norm(sub(b.knee, b.hip));
  return { knee: Math.acos(Math.max(-1, Math.min(1, dot(a, c)))), thigh: Math.asin(Math.max(-1, Math.min(1, th[2]))) };
}

// ---------------------------------------------------------------------------------------------
// ITS SCULPTURE: one body, its plates laid over the soft skin under them, every leg grown out of its side.

/** The plates' painter: each plate's dark seam at its back edge (where the next lies under it), its front edge lit, its rims bright, a low keel down its middle. */
function plateSkin(fr: SegFrame[], ramp: Ramp, least = 0): (h: Hit) => string | null {
  return (h) => {
    const tag = h.prim.tag ?? '';
    if (!tag.startsWith('p')) return null;
    const k = Number(tag.slice(1));
    const f = fr[k];
    // (the point in its own lengths: the sculpture is drawn SCALE times as big)
    const v = sub(mul(h.p, 1 / SCALE), f.c);
    const u = dot(v, f.F) / (SEG_LEN[k] * 0.5);
    const w = dot(v, f.L) / HALF_W[k];
    // (`least`: the belly, pale even turned from the light, so that reared toward the camera it is not a dark lump)
    let t = Math.max(h.tone, least);
    // (its back edge: the dark seam where it lies over the next; just in front of it, its front edge, lit; its sides' rims bright)
    if (k > 0 && u < -0.78) t = Math.min(t, 1);
    else if (k > 0 && u > 0.55 && t >= 2) t += 1;
    else if (k > 0 && Math.abs(w) > 0.9 && t >= 2) t += 1;
    // (two grooves down each plate, either side of its crown: armour, not a worm's rings)
    else if (k > 0 && Math.abs(Math.abs(w) - 0.34) < 0.06 && t >= 3) t -= 1;
    // the head shield: two grooves down it, either side of its middle, and its front rim lit
    if (k === 0 && Math.abs(Math.abs(w) - 0.36) < 0.06 && u < 0.7) t -= 1;
    if (k === 0 && u > 0.8 && t >= 2) t += 1;
    return ramp[Math.max(0, Math.min(4, t))];
  };
}

/** Its legs' painter: blue-violet, paler toward the knee's top, its joints a little darker. */
function legSkin(h: Hit): string | null {
  const tag = h.prim.tag ?? '';
  if (tag === 'shin' && h.tone >= 2) return LEGC[Math.min(4, h.tone + (hh(h.x, h.y) > 0.5 ? 1 : 0))];
  return null;
}

/** The sculpture drawn SCALE times as big as its lengths: every solid and every mark of it so grown. */
function grown(sc: Sculpt): void {
  const S = SCALE;
  const g = (p: V3): V3 => mul(p, S);
  const prims = sc.prims.map((p) => {
    if (p.k === 'cone') return { ...p, a: g(p.a), b: g(p.b), ra: p.ra * S, rb: p.rb * S, blend: p.blend * S };
    if (p.k === 'tri') return { ...p, a: g(p.a), b: g(p.b), c: g(p.c), thick: p.thick * S, blend: p.blend * S };
    if (p.k === 'box') return { ...p, c: g(p.c), axes: [g(p.axes[0]), g(p.axes[1]), g(p.axes[2])] as const, round: p.round * S, blend: p.blend * S };
    return { ...p, c: g(p.c), axes: [g(p.axes[0]), g(p.axes[1]), g(p.axes[2])] as const, blend: p.blend * S };
  });
  sc.prims.splice(0, sc.prims.length, ...prims);
  for (const m of sc.marks) m.p = g(m.p);
}

/** THE SCULPTURE of it at pose `P`, `spin` degrees turned to its left (SCALE times its lengths). */
export function sculptCentipede(P: CpPose, spin = 0): { sc: Sculpt; eyes: V3[] } {
  const sc = new Sculpt();
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  const mSkin = sc.mat({ ramp: SKIN, crease: 0.4 });
  const mPlate = sc.mat({ ramp: PLATE, paint: plateSkin(fr, PLATE), crease: 0.3 });
  const mHead = sc.mat({ ramp: HEADC, paint: plateSkin(fr, HEADC), crease: 0.3 });
  const mLeg = sc.mat({ ramp: LEGC, paint: legSkin, crease: 0.2 });
  const mBone = sc.mat({ ramp: BONE, crease: 0.15 });
  const mFang = sc.mat({ ramp: FANG, crease: 0.15 });
  const mBelly = sc.mat({ ramp: BELLY, paint: plateSkin(fr, BELLY, 2), crease: 0.3 });
  // THE SOFT SKIN UNDER ITS PLATES: one rod down its length, through every segment's middle (it bends where the plates part),
  // seen where they part and down its sides above its legs
  for (let k = 1; k <= SEGS; k++) {
    sc.cone(mSkin, 'core', add(fr[k].c, mul(fr[k].U, -0.7)), add(fr[k - 1].c, mul(fr[k - 1].U, -0.7)), 1.6, 1.6, 0.8);
  }
  // THE PLATES: each a domed slab, round in its cross-section (its top lit, its sides turning down into shade), a low crown down its
  // middle, its back edge lifted over the next one's front
  for (let k = 1; k <= SEGS; k++) {
    const f = fr[k];
    const hl = SEG_LEN[k] * 0.5 + 0.5;
    const hw = HALF_W[k];
    const tilt = 0.12;
    const Fp = norm(add(f.F, mul(f.U, -tilt)));
    const Up = norm(add(f.U, mul(f.F, tilt)));
    const c = add(add(f.c, mul(f.U, 0.2)), mul(f.F, 0.2));
    sc.box(mPlate, `plate${k}`, c, [mul(Fp, hl), mul(f.L, hw), mul(Up, HALF_T)], HALF_T * 0.85, 0, { tag: `p${k}` });
    sc.ell(mPlate, `plate${k}`, add(c, mul(Up, HALF_T * 0.45)), [mul(Fp, hl * 0.92), mul(f.L, hw * 0.78), mul(Up, HALF_T * 0.85)], 0.5, { tag: `p${k}` });
  }
  // THE HEAD SHIELD: wider than any plate, flat and round-fronted like a spade, crimson, its back tucked under the first plate
  {
    const f = fr[0];
    const hl = SEG_LEN[0] * 0.5 + 0.3;
    const hw = HALF_W[0];
    const c = add(add(f.c, mul(f.U, 0.1)), mul(f.F, 0.1));
    sc.box(mHead, 'head', add(c, mul(f.F, -hl * 0.25)), [mul(f.F, hl * 0.75), mul(f.L, hw * 0.92), mul(f.U, HALF_T * 0.8)], HALF_T * 0.7, 0, { tag: 'p0' });
    sc.ell(mHead, 'head', add(c, mul(f.F, hl * 0.15)), [mul(f.F, hl * 0.95), mul(f.L, hw), mul(f.U, HALF_T * 0.9)], 0.8, { tag: 'p0' });
  }
  // THE BELLY PLATES: under each trunk segment, narrower than its back plate (seen as it rears)
  for (let k = 1; k <= SEGS; k++) {
    const f = fr[k];
    sc.box(mBelly, `belly${k}`, add(f.c, mul(f.U, -1.5)), [mul(f.F, SEG_LEN[k] * 0.5), mul(f.L, HALF_W[k] * 0.9), mul(f.U, 0.7)], 0.55, 0, { tag: `p${k}` });
  }
  // (the last plate's end: a short, blunt tail piece)
  const ft = fr[SEGS];
  sc.ell(mPlate, `plate${SEGS}`, sub(J[SEGS + 1], mul(ft.F, 0.3)), [mul(ft.F, 1.6), mul(ft.L, HALF_W[SEGS] * 0.7), mul(ft.U, HALF_T * 0.8)], 0.4, { tag: `p${SEGS}` });
  // THE WALKING LEGS: thigh and shin blue-violet, the claw bone
  P.feet.forEach((toe, i) => {
    const b = legOf(fr, i, toe);
    const piece = `leg${i}`;
    sc.cone(mLeg, piece, b.hip, b.knee, 0.85, 0.7, 0.5, { tag: 'thigh' });
    sc.cone(mLeg, piece, b.knee, b.ankle, 0.7, 0.5, 0.4, { tag: 'shin' });
    sc.cone(mBone, piece, b.ankle, b.toe, 0.5, 0.28, 0.3);
  });
  // THE TRAILING LEGS (its tail): thin, held straight back, still
  for (const s of [1, -1]) {
    const q = trailOf(fr, s, P.trail);
    const piece = `trail${s}`;
    sc.cone(mLeg, piece, q[0], q[1], 0.62, 0.5, 0.5);
    sc.cone(mLeg, piece, q[1], q[2], 0.5, 0.38, 0.4);
    sc.cone(mLeg, piece, q[2], q[3], 0.38, 0.22, 0.3);
  }
  // THE FANGS: big, dark, thick at the base, curving to pale points, seen before its head
  for (const s of [1, -1]) {
    const q = fangOf(fr, J, P, s);
    const piece = `fang${s}`;
    sc.cone(mFang, piece, q[0], q[1], 1.6, 1.3, 0.6);
    sc.cone(mFang, piece, q[1], q[2], 1.3, 0.85, 0.5);
    sc.cone(mBone, piece, q[2], q[3], 0.85, 0.25, 0.3);
  }
  // THE ANTENNAE: the head's own crimson, thick at the root, held up and forward, always moving
  for (const s of [1, -1]) {
    const q = antOf(fr, J, P, s);
    const piece = `ant${s}`;
    sc.cone(mHead, piece, q[0], q[1], 0.9, 0.75, 0.5);
    sc.cone(mHead, piece, q[1], q[2], 0.75, 0.6, 0.4);
    sc.cone(mHead, piece, q[2], q[3], 0.6, 0.42, 0.3);
  }
  // ITS EYES: a cluster each side behind its antennae, the enemy's fire, burning bright
  const f0 = fr[0];
  const eyes: V3[] = [1, -1].map((s) => add(add(add(J[0], mul(f0.F, -2.2)), mul(f0.L, s * 4.4)), mul(f0.U, HALF_T * 0.8)));
  if (P.eyes > 0.3) {
    for (const e of eyes) {
      sc.mark(e, FLAME[2], 3, 2, 0, 0, 2.4);
      sc.mark(e, FLAME[3], 2, 1, 0, 0, 2.4);
      sc.mark(e, FLAME[4], 1, 1, 0, 0, 2.4);
    }
  }
  grown(sc);
  sc.spin = spin;
  return { sc, eyes };
}

// ---------------------------------------------------------------------------------------------
// ITS PICTURES

/** A point of it turned with it (`spin` degrees to its left). */
export function spunAt(p: V3, spin: number): V3 {
  const a = spin * D;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
}

/** Its pool of light while it lives (the enemy's pink, faint). */
export const CP_AURA = { x: CP_CANVAS.ax, y: CP_CANVAS.ay - 6, r: 50, color: '#ff3a78', a: 0.08 };

/** The bare body at a pose: its picture, and where its eyes are on it. */
export function bodyPainted(P: CpPose, spin: number): { px: Px; lights: Light[]; at: (p: V3) => [number, number] } {
  const { sc, eyes } = sculptCentipede(P, spin);
  const d = draw(sc, 'front', CP_CANVAS.ax, CP_CANVAS.ay, CP_CANVAS, undefined, ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(spunAt(mul(p, SCALE), spin));
    return [q[0], q[1]];
  };
  const lights: Light[] = P.eyes > 0.3 ? eyes.map((e) => ({ ...xy(at(e)), r: 4 + 3 * Math.min(1.6, P.eyes), color: FLAME[2], a: Math.min(0.6, 0.2 + 0.25 * P.eyes) })) : [];
  return { px: d.px, lights, at };
}
const xy = (p: [number, number]): { x: number; y: number } => ({ x: p[0], y: p[1] });

/** Lay one picture on another where it has colour (a share `a` of it, tinted toward `tint` by `k`). */
function layOver(dst: Px, src: Px, a = 1, tint?: string, k = 0): void {
  const tc = tint ? hexRgb(tint) : [0, 0, 0];
  for (let i = 0; i < src.d.length; i += 4) {
    const sa = src.d[i + 3];
    if (!sa) continue;
    const f = (sa / 255) * a;
    for (let c = 0; c < 3; c++) {
      const v = src.d[i + c] * (1 - k) + tc[c] * k;
      dst.d[i + c] = Math.round(dst.d[i + c] * (1 - f) + v * f);
    }
    dst.d[i + 3] = Math.max(dst.d[i + 3], Math.round(255 * f));
  }
}
const hexRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** A crisp pixel of colour `c`, a share `a` over what is there. */
function dab(px: Px, x: number, y: number, c: string, a = 1): void {
  const X = Math.round(x);
  const Y = Math.round(y);
  if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
  const i = (Y * px.w + X) * 4;
  const [r, g, b] = hexRgb(c);
  const da = px.d[i + 3] / 255;
  const f = a;
  px.d[i] = Math.round(px.d[i] * da * (1 - f) + r * f) / Math.max(1e-6, da * (1 - f) + f) || r;
  px.d[i + 1] = Math.round(px.d[i + 1] * da * (1 - f) + g * f) / Math.max(1e-6, da * (1 - f) + f) || g;
  px.d[i + 2] = Math.round(px.d[i + 2] * da * (1 - f) + b * f) / Math.max(1e-6, da * (1 - f) + f) || b;
  px.d[i + 3] = Math.round(255 * Math.min(1, da + f * (1 - da)));
}
function line(px: Px, a: [number, number], b: [number, number], c: string, al = 1, w = 1): void {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let j = 0; j <= n; j++) {
    const x = lerp(a[0], b[0], j / n);
    const y = lerp(a[1], b[1], j / n);
    for (let q = 0; q < w; q++) dab(px, x, y + q, c, al);
  }
}

/** THE STRIKE'S EFFECTS on its frame `i` (thirty a second): after-images and speed lines on the two strike frames and the bite; the sting at the bite. */
function strikeFx(px: Px, i: number, spin: number, at: (p: V3) => [number, number]): void {
  const t = i / CP_STRIKE.fps;
  const T = POSES;
  if (t >= T.hold - 1e-6 && t < T.strike + 0.034) {
    // speed lines: from where its head and fangs were a frame and a half ago to where they are, pale
    const back = [0.05, 0.034, 0.017];
    const now = strikePose(t);
    const tipNow = biteOf(now);
    const headNow = jointsOf(now)[0];
    back.forEach((dt, n) => {
      const was = strikePose(Math.max(T.hold - 0.02, t - dt));
      const tipWas = biteOf(was);
      const headWas = jointsOf(was)[0];
      const al = 0.35 + 0.2 * n;
      line(px, at(headWas), at(headNow), SMEAR, al);
      line(px, at(tipWas), at(tipNow), '#f3e8ff', al);
      // (a third line along its plates' back, from its fourth joint)
      line(px, at(jointsOf(was)[3]), at(jointsOf(now)[3]), SMEAR, al * 0.7);
    });
  }
  if (t >= T.bite - 1e-6 && t < T.bite + 0.12) {
    // THE STING: a burst of the enemy's fire, pink burning to gold, where its fangs close (the hero's shin), gone in four frames
    const k = (t - T.bite) / 0.12;
    const [cx, cy] = at(TARGET);
    const r = 7 + 12 * Math.sqrt(k);
    const fade = 1 - k * 0.8;
    const cols = [FLAME[4], FLAME[3], FLAME[2], FLAME[1]];
    // the star: eight spikes, long on the level and short up and down (the floor seen at its slant)
    for (let s = 0; s < 8; s++) {
      const a = (s * Math.PI) / 4 + 0.2;
      const long = s % 2 === 0 ? r : r * 0.55;
      const e: [number, number] = [cx + Math.cos(a) * long, cy + Math.sin(a) * long * 0.6];
      const m: [number, number] = [cx + Math.cos(a) * long * 0.45, cy + Math.sin(a) * long * 0.6 * 0.45];
      line(px, [cx, cy], m, cols[Math.min(3, Math.floor(k * 2))], fade);
      line(px, m, e, cols[Math.min(3, 1 + Math.floor(k * 3))], fade * 0.85);
    }
    // its heart, white-gold, and sparks flung out
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) < 3 - k * 2) dab(px, cx + dx, cy + dy, k < 0.4 ? FLAME[4] : FLAME[3], fade);
    for (let s = 0; s < 9; s++) {
      const a = hh(s, 3) * Math.PI * 2;
      const v = 6 + 14 * hh(s, 5);
      const x = cx + Math.cos(a) * v * (0.3 + k);
      const y = cy + Math.sin(a) * v * 0.6 * (0.3 + k) - 8 * k * hh(s, 7);
      dab(px, x, y, s % 3 ? FLAME[3] : FLAME[2], fade);
    }
  }
}

/** One frame of it: `which` (stand, attack) frame `i`, from side `v` (CP_SIDES). Its picture on its canvas, its lights. */
export function cpPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const spin = CP_SIDES[v].turn;
  const fps = which === 'attack' ? CP_STRIKE.fps : CP_STAND.fps;
  const t = i / fps;
  const P = poseOf(which, t);
  const body = bodyPainted(P, spin);
  if (which !== 'attack') return { px: body.px, lights: body.lights };
  const T = POSES;
  // AFTER-IMAGES on the strike's two frames and the bite: where it was a third and two thirds of a frame ago, pale, under it
  let px = body.px;
  if (t >= T.hold - 1e-6 && t < T.strike + 0.034) {
    const out = body.px.crop(0, 0, body.px.w, body.px.h);
    out.d.fill(0);
    for (const [dt, a] of [[0.033, 0.28], [0.017, 0.42]] as const) {
      const ghost = bodyPainted(strikePose(Math.max(T.hold - 0.02, t - dt)), spin).px;
      layOver(out, ghost, a, SMEAR, 0.55);
    }
    layOver(out, body.px, 1);
    px = out;
  }
  strikeFx(px, i, spin, body.at);
  return { px, lights: body.lights };
}

/** The same frame as the game holds a figure (cropped, its floor point kept; its pool of light behind it). */
export function cpSprite(which: string, i: number, v: number): Sprite {
  const f = cpPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, CP_AURA, CP_CANVAS.ax, CP_CANVAS.ay);
}

/** Its lists as the game has the crawler's (act1/crawler.gd; godot/assets/monsters/lists.json "crawler"): only `idle` and `attack` are made in this first step. */
export const CP_LISTS: readonly { name: string; fps: number; frames: number }[] = [
  { name: 'idle', fps: CP_STAND.fps, frames: CP_STAND.frames },
  { name: 'walk', fps: 16, frames: 0 },
  { name: 'attack', fps: CP_STRIKE.fps, frames: Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1 },
  { name: 'die', fps: 30, frames: 0 },
  { name: 'reel', fps: 30, frames: 0 },
  { name: 'leap', fps: 30, frames: 0 },
];
