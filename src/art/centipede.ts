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
// straight back, never walked on (they are used as feelers and grapples). It walks with its legs in waves running from its
// head back along it (the metachronal wave, retrograde, the opposite way to a millipede's), its body swinging in an S. It
// strikes by rearing its front up off the rock, its fangs flung open, and snapping its fangs shut on its prey; the giant
// ones hang from a cave roof and seize bats in the air.
//
// ITS MOVES (rule 11 of how art is made, “one move first”): its look, its stand and its basic blow, the FANG STRIKE, first; on
// his yes to those (“Yes, make the rest (Recommended)”), its walk, its reel, its death and its leap (the crawler's leap and its
// climb up over the lip), and its strike's skitter back. THE FOUR SIDES (his Monsters 9, 8 Dec 2026: “I want all mobs to
// have 4 real paintings for directions, and bosses to have 8”): it is sculpted turned round for real to face each of the game's four ways,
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
// ITS TIMES (seconds), the game's own (act1/crawler.gd ACTS "crawler:swipe": its blow at 0.38 s, its hiss at 0.26 s; 0.9 s for the
// crawler, 1.2 s for it, so that it skitters back after it: CP_RETREAT).

/** Its stand: ten frames a second, a round of 1.6 s, never still. */
export const CP_STAND = { frames: 16, fps: 10, period: 1.6 } as const;
/** THE FANG STRIKE, its basic blow, in the game's own time: 1.2 s (its skitter back the last of it), thirty frames a second; its bite lands at 0.38 s (the frame shown then, frame 11, is the bite). */
export const CP_STRIKE = { long: 1.2, hit: 0.38, fps: 30 } as const;
/** THE STRIKE'S KEY POSES, each a moment (seconds): ready (low, head down), rear (up and back), hold (the warning, trembling), the strike (two frames), the bite (on the target), hold-on (grip and shake), recover (back down, skittering back). */
export const POSES = { ready: 0.07, rear: 0.2, hold: 0.29, strike: 0.36, bite: 0.36, holdOn: 0.53, recover: 1.2 } as const;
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
  /** Each segment rolled over about its own length (radians; to its left side up): 0 upright, as it lies and walks. Dying, it rolls onto its side. */
  roll: number[];
  /** Its plates cracked (0 whole, 1 cracked across): dying. */
  crack: number;
  /** The up each leg's knee bends to, where not its segment's (`W`): a leg lying on the rock under it as it lies on its side, dying. */
  legUp?: (V3 | null)[];
}

/** A segment's frame kept level about its length, however it is rolled (what hangs from it, its antennae and its trailing legs, hangs as the world has it). At no roll, its own frame. */
function levelOf(f: SegFrame): SegFrame {
  const L = norm(cross([0, 0, 1], f.F));
  return { ...f, L, U: cross(f.F, L), W: [0, 0, 1] };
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

/** A segment's frame: its middle, forward (to the head), to its left (level as it lies), and up; `W` the up its legs bend to (the world's up, turned with it as it rolls). */
export interface SegFrame {
  c: V3;
  F: V3;
  L: V3;
  U: V3;
  W: V3;
}
/** `v` turned `a` about the line `k` (a unit). */
function turnAbout(v: V3, k: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
}
export function framesOf(P: CpPose, J: V3[]): SegFrame[] {
  return SEG_LEN.map((_, k) => {
    const F = headingOf(P.yaw[k], P.pitch[k]);
    const L0: V3 = [-Math.sin(P.yaw[k]), Math.cos(P.yaw[k]), 0];
    const U0 = cross(F, L0);
    const r = P.roll ? P.roll[k] : 0;
    if (!r) return { c: lerpV(J[k], J[k + 1], 0.5), F, L: L0, U: U0, W: [0, 0, 1] as V3 };
    // (rolled to its left side up: its left turned up toward its back, its back toward its right)
    const L = add(mul(L0, Math.cos(r)), mul(U0, Math.sin(r)));
    const U = sub(mul(U0, Math.cos(r)), mul(L0, Math.sin(r)));
    return { c: lerpV(J[k], J[k + 1], 0.5), F, L, U, W: norm(turnAbout([0, 0, 1], F, r)) };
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
  /** The up its knee bends to (the world's up; turned with its body as it rolls over, dying). */
  up: V3;
}
export function legOf(fr: SegFrame[], i: number, toe: V3, up?: V3 | null): LegBones {
  const hip = hipOf(fr, i);
  const k = 1 + (i >> 1);
  const s = i % 2 === 0 ? 1 : -1;
  const W = up ?? fr[k].W;
  // the claw: from the ankle out and down to its point (out: level, away from the hip; `W` up)
  const d0 = sub(toe, hip);
  let out: V3 = sub(d0, mul(W, dot(d0, W)));
  if (len(out) < 1e-3) out = mul(fr[k].L, s);
  out = norm(out);
  const ankle: V3 = add(sub(toe, mul(out, CLAW_OUT)), mul(W, CLAW_UP));
  // the knee: the thigh and the shin each their length, bent up (and a little out) between the hip and the ankle
  const ha = sub(ankle, hip);
  let d = len(ha);
  const reach = THIGH + SHIN - 0.02;
  const short = Math.max(0, d - reach);
  d = Math.min(Math.max(d, Math.abs(THIGH - SHIN) + 0.02), reach);
  const ax = norm(ha);
  const x = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, THIGH * THIGH - x * x));
  let pole = add(W, mul(out, 0.3));
  pole = norm(sub(pole, mul(ax, dot(pole, ax))));
  const knee = add(add(hip, mul(ax, x)), mul(pole, h));
  return { hip, knee, ankle: add(hip, mul(ax, d)), toe, short, up: W };
}

/** The trailing legs: from the last segment's hips straight back and a little out, held off the rock, each bone its own length. */
export function trailOf(fr: SegFrame[], s: number, sway: number): V3[] {
  const f = fr[SEGS];
  const g = levelOf(f);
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
    const dir = norm(add(add(mul(g.F, bb), mul(g.L, s * ll)), mul(g.U, u)));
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
  const g = levelOf(f);
  const n = s > 0 ? 0 : 1;
  const base = add(add(add(J[0], mul(f.F, -0.9)), mul(f.L, s * 3.0)), mul(f.U, 0.6));
  const out: V3[] = [base];
  let p = base;
  for (let j = 0; j < 3; j++) {
    const a = P.antSpread[n] + j * 0.18;
    const u = P.antLift[n] - j * P.antCurl;
    const dir = norm(add(add(mul(g.F, Math.cos(a) * Math.cos(u)), mul(g.L, s * Math.sin(a) * Math.cos(u))), mul(g.U, Math.sin(u))));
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
    roll: SEG_LEN.map(() => 0),
    crack: 0,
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
// ITS WALK (list `walk`: sixteen frames a second, a round of one second; its pace the game's crawler's, act1/crawler.gd GAIT, 1.4
// tiles a second). A real centipede's: its legs in waves running down its body from its head to its tail (the metachronal wave: a
// centipede's runs back from its head, a millipede's forward from its tail), left and right half a step apart; each foot set down
// ahead and gripping where it came down, carried back under it exactly as fast as it goes (no foot slides: tests/centipede.test.ts),
// till it lifts behind and swings forward again. Its body snakes: a wave of it running back from its head along the line its head
// took over the rock (as long as it goes in a round, so that the wave lies still on the rock as it goes along it), its head
// weaving the most; its antennae sweeping the rock ahead.

/** A tile of the floor in picture pixels (the game's: a tile's corner to corner 32 across the screen, Godot Iso). */
export const TILE_PX = 32 / Math.sqrt(2 / 3);
/** Its walk: frames, a second; its pace (tiles a second, the game's); each leg's round (seconds), how much of it the foot grips, how far behind the pair before it each pair is (of a round), how high a foot lifts; its body's sway (degrees). */
export const CP_WALK = { frames: 16, fps: 16, pace: 1.4, legRound: 0.5, duty: 0.5, lag: 0.15, lift: 2.6, sway: 14 } as const;
/** How fast it goes, in its own lengths a second. */
export const WALK_V = (CP_WALK.pace * TILE_PX) / SCALE;
const WALK_WAVE = (WALK_V * CP_WALK.frames) / CP_WALK.fps;
/** How far back along it each segment's middle is, from the tip of its head. */
const ALONG: readonly number[] = SEG_LEN.map((l, k) => SEG_LEN.slice(0, k).reduce((a, b) => a + b, 0) + l / 2);

/** Where each foot is in the middle of its grip, walking: out from its hip, a little nearer its body than at rest (its feet under it as it runs). */
let WALK_FEET: V3[] | null = null;
function walkFeet(): V3[] {
  if (WALK_FEET) return WALK_FEET;
  const P = basePose(0);
  const fr = framesOf(P, jointsOf(P));
  WALK_FEET = Array.from({ length: 2 * (SEGS - 1) }, (_, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const f = fr[k];
    const p = add(add(f.c, mul(f.L, s * (HALF_W[k] + FOOT_OUT - 2.6))), mul(f.F, footFwd(k) * 0.35));
    return [p[0], p[1], 0] as V3;
  });
  return WALK_FEET;
}

/** Its body walking, `t` seconds into its round: its S, and the wave running back along it from its head. */
function walkBody(t: number): CpPose {
  const P = basePose(0);
  const W = CP_WALK;
  const rest = jointsOf(P);
  for (let k = 0; k <= SEGS; k++) P.yaw[k] += W.sway * D * (k === 0 ? 1.15 : 1) * Math.sin((2 * Math.PI * (ALONG[k] - WALK_V * t)) / WALK_WAVE);
  // (its body swings about its own middle line, not about its anchor: as much of it to one side as to the other)
  const J = jointsOf(P);
  const off = J.reduce((a, j, k) => add(a, sub(j, rest[k])), [0, 0, 0] as V3);
  P.at = sub(P.at, mul(off, 1 / J.length));
  return P;
}

/** Where each foot grips through each of its two steps a round: its spot, moved with its hip as its hip is in the middle of that grip (its body swaying, each step comes down under where its hip will be). */
let WALK_SPOTS: V3[][] | null = null;
function walkSpots(): V3[][] {
  if (WALK_SPOTS) return WALK_SPOTS;
  const W = CP_WALK;
  const P0 = basePose(0);
  const fr0 = framesOf(P0, jointsOf(P0));
  const base = walkFeet();
  WALK_SPOTS = base.map((b, i) => {
    const hip0 = hipOf(fr0, i);
    return [0, 1].map((c) => {
      const tm = ((((c + W.duty / 2 + (i >> 1) * W.lag - (i % 2) * 0.5) * W.legRound) % 1) + 1) % 1;
      const P = walkBody(tm);
      const d = sub(hipOf(framesOf(P, jointsOf(P)), i), hip0);
      return [b[0] + d[0], b[1] + d[1], 0] as V3;
    });
  });
  return WALK_SPOTS;
}

export function walkPose(t: number): CpPose {
  const W = CP_WALK;
  const P = walkBody(t);
  const ph = t / (W.frames / W.fps);
  // ITS LEGS: each pair a little behind the one in front of it; left and right half a round apart. Gripping, a foot is carried back
  // under it exactly as fast as it goes; then it swings forward to its next spot.
  const stride = WALK_V * W.legRound * W.duty;
  const spots = walkSpots();
  P.feet = spots.map((sp, i) => {
    const f = t / W.legRound - (i >> 1) * W.lag + (i % 2) * 0.5;
    const c = Math.floor(f);
    const u = f - c;
    const here = sp[((c % 2) + 2) % 2];
    if (u < W.duty) return [here[0] + stride / 2 - (stride * u) / W.duty, here[1], 0] as V3;
    const next = sp[(((c + 1) % 2) + 2) % 2];
    const v = (u - W.duty) / (1 - W.duty);
    const from: V3 = [here[0] - stride / 2, here[1], 0];
    const to: V3 = [next[0] + stride / 2, next[1], 0];
    const q = lerpV(from, to, sm(v));
    return [q[0], q[1], W.lift * Math.sin(Math.PI * v)] as V3;
  });
  P.planted = P.feet.map((f) => f[2] <= 1e-9);
  // its head bobbing a little with its steps; its antennae sweeping the rock ahead, each its own way; its fangs folded, flexing
  P.pitch[0] = 3 * D * Math.sin(2 * Math.PI * 2 * ph);
  P.antSpread = [0.35 + 0.3 * Math.sin(2 * Math.PI * 2 * ph), 0.35 + 0.3 * Math.sin(2 * Math.PI * (2 * ph + 0.5))];
  P.antLift = [0.15 + 0.15 * Math.sin(2 * Math.PI * (2 * ph + 0.25)), 0.15 + 0.15 * Math.sin(2 * Math.PI * (2 * ph + 0.75))];
  P.fang = 0.35 + 0.08 * Math.sin(2 * Math.PI * 4 * ph);
  // (its trailing legs swung by the wave as it reaches them)
  P.trail = 0.06 * Math.sin((2 * Math.PI * (ALONG[SEGS] - WALK_V * t)) / WALK_WAVE);
  return P;
}

// ---------------------------------------------------------------------------------------------
// ITS REEL (list `reel`, 0.4 s, struck): its plates bunch up along it, its head jerks back and up, its antennae flick out wide and
// quiver, its fangs are flung open; then it comes back to its stand. Its feet grip where they stood.

export const CP_REEL = { frames: 13, fps: 30 } as const;

export function reelPose(t: number): CpPose {
  const P = standPose(0);
  // (how hard it is jolted: at once, dying away)
  const e = sm((t + 0.02) / 0.06) * (1 - sm((t - 0.07) / 0.31));
  // its plates bunched: a zigzag down its front two thirds, side to side and up and down, strongest behind its head
  for (let k = 1; k <= 12; k++) {
    const w = 1 - (k - 1) / 12;
    P.yaw[k] += e * 11 * D * w * (k % 2 ? 1 : -1);
    P.pitch[k] += e * 5 * D * w * (k % 2 ? -1 : 1);
  }
  // its head jerked back and up, turned a little away; its body thrown back on its legs
  P.pitch[0] += e * 34 * D;
  P.pitch[1] += e * 16 * D;
  P.yaw[0] += e * 10 * D;
  P.at = add(P.at, [-1.6 * e, 0, 0.4 * e]);
  const q = Math.sin(2 * Math.PI * 14 * t) * e;
  P.antSpread = [lerp(P.antSpread[0], 1.25 + 0.15 * q, e), lerp(P.antSpread[1], 1.25 - 0.15 * q, e)];
  P.antLift = [lerp(P.antLift[0], 0.95, e), lerp(P.antLift[1], 0.95, e)];
  P.antCurl = lerp(0.12, -0.05, e);
  P.fang = lerp(P.fang, 0.95, e);
  P.eyes = 1 + 0.6 * e;
  P.trail = 0.15 * q;
  P.feet = restFeet().map((r) => [r[0], r[1], 0] as V3);
  P.planted = P.feet.map(() => true);
  return P;
}

// ---------------------------------------------------------------------------------------------
// ITS DEATH (list `die`, one second, its last frame held; the game fades it as it fades them all, monster.gd BODY_FADES). The
// proposal he picked: “When it dies it curls into a spiral and its plates crack apart.” A jolt: its head flung back, its legs flung
// out stiff; it rolls over onto its side, its pale belly up toward the eye, and curls round its belly into a spiral, its head
// inside; its legs curl in over its belly, twitch, and are still; its eyes go out; its plates crack across.

export const CP_DIE = { frames: 31, fps: 30, roll: 62 } as const;
/** Its curl, joint by joint from its head (degrees): tightest at its head, inside the spiral. */
const CURL: readonly number[] = Array.from({ length: SEGS }, (_, j) => 6 + 18 * (1 - j / (SEGS - 1)));

/** How far below its middle a segment rolled `r` reaches (its plate on its side, or its belly). */
const lieOf = (k: number, r: number): number => HALF_W[k] * Math.abs(Math.sin(r)) + 2.4 * Math.cos(r);

export function diePose(t: number, side = 0): CpPose {
  const P = basePose(0);
  // (its belly turned to the eye: seen with its right toward the eye (sides 0, 1) it rolls onto its left; else onto its right)
  const sg = side < 2 ? -1 : 1;
  const jolt = sm((t + 0.01) / 0.05) * (1 - sm((t - 0.1) / 0.25));
  const curl = sm((t - 0.12) / 0.5);
  const fall = sm((t - 0.06) / 0.3);
  for (let k = 0; k <= SEGS; k++) P.roll[k] = sg * CP_DIE.roll * D * sm((t - 0.08 - 0.012 * k) / 0.4) * (k === 0 ? 0.8 : 1);
  // ITS CURL: bent at every joint toward its belly, from its anchor out both ways
  const Y: number[] = new Array(SEGS + 1).fill(0);
  for (let k = ANCHOR - 1; k >= 0; k--) Y[k] = Y[k + 1] + sg * CURL[k] * D;
  for (let k = ANCHOR + 1; k <= SEGS; k++) Y[k] = Y[k - 1] - sg * CURL[k - 1] * D;
  const base = P.yaw.slice();
  for (let k = 0; k <= SEGS; k++) P.yaw[k] = lerp(base[k], base[ANCHOR] + Y[k], curl);
  // LYING ON THE ROCK: each segment as high as its roll holds it (its legs giving way under it as it falls)
  const h = SEG_LEN.map((_, k) => Math.max(lieOf(k, P.roll[k]), lerp(BODY_Z, lieOf(k, P.roll[k]), fall)));
  const zJ: number[] = new Array(SEGS + 2).fill(0);
  for (let k = 1; k <= SEGS; k++) zJ[k] = (h[k - 1] + h[k]) / 2;
  zJ[0] = 2 * h[0] - zJ[1];
  zJ[SEGS + 1] = 2 * h[SEGS] - zJ[SEGS];
  for (let k = 0; k <= SEGS; k++) P.pitch[k] = Math.asin(Math.max(-1, Math.min(1, (zJ[k] - zJ[k + 1]) / SEG_LEN[k])));
  P.at = [ANCHOR_X, anchorY(), zJ[ANCHOR]];
  // its head flung back in the jolt
  P.pitch[0] += jolt * 30 * D;
  P.pitch[1] += jolt * 14 * D;
  // ITS LEGS: flung out stiff, then curling in over its belly (those under it lying on the rock), twitching, still
  const J = jointsOf(P);
  const fr = framesOf(P, J);
  const rest = restFeet();
  const fling = sm((t + 0.01) / 0.08);
  const fold = sm((t - 0.2) / 0.45);
  P.feet = rest.map((r, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const f = fr[k];
    const hip = hipOf(fr, i);
    const under = s === -sg;
    // (a leg under it as it rolls lies out on the rock from its hip, limp; one above is flung out stiff, then curls in over its
    // belly, folding about its hip as it swings round, and twitches)
    let here: V3;
    let tw = 0;
    if (under) {
      const L0 = norm(cross([0, 0, 1], f.F));
      const q = add(add(hip, mul(L0, s * 6.0)), mul(f.F, -1.5));
      here = [q[0], q[1], 0];
    } else {
      const l = lerpV([footFwd(k), 8.2, -1.2], [-1.5, 4.0, -6.0], fold);
      here = add(add(add(hip, mul(f.F, l[0])), mul(f.L, s * l[1])), mul(f.U, l[2]));
      tw = hh(i, 9) > 0.45 ? Math.sin(2 * Math.PI * (9 + 3 * hh(i, 4)) * t) * sm((t - 0.4) / 0.1) * (1 - sm((t - 0.55) / 0.25)) : 0;
    }
    let p = lerpV(r, here, fling);
    p = add(p, mul(f.L, s * 2.2 * Math.abs(tw)));
    return [p[0], p[1], Math.max(0, p[2])] as V3;
  });
  P.planted = P.feet.map((f) => t <= 0 && f[2] <= 1e-9);
  // (a leg lying on the rock under it bends its knee up off the rock, not toward its back)
  P.legUp = P.feet.map((_, i) => ((i % 2 === 0 ? 1 : -1) === -sg ? ([0, 0, 1] as V3) : null));
  P.fang = lerp(lerp(0.4, 1, jolt), 0.55, curl);
  P.antSpread = [lerp(0.45, 0.75, curl) + 0.3 * jolt, lerp(0.45, 0.6, curl) + 0.3 * jolt];
  P.antLift = [lerp(0.45 + 0.5 * jolt, -0.35, curl), lerp(0.45 + 0.5 * jolt, -0.3, curl)];
  P.antCurl = lerp(0.12, 0.32, curl);
  P.trail = 0.2 * Math.sin(2 * Math.PI * 6 * t) * (1 - sm((t - 0.3) / 0.5));
  P.eyes = lerp(1 + 0.5 * jolt, 0, sm((t - 0.4) / 0.3));
  P.crack = sm((t - 0.55) / 0.25);
  return P;
}

// ---------------------------------------------------------------------------------------------
// ITS REARING MOVES: THE FANG STRIKE (list `attack`) and THE LEAP (list `leap`), one way of moving with each its own numbers. Their
// key poses, each made right on its own first, then the motion between them:
//
// THE FANG STRIKE: a giant centipede's strike at its prey (the game's swipe: its blow at 0.38 s; act1/crawler.gd).
//   READY (0 to 0.07 s): it drops its head to the rock and draws its front in, low, fangs parting.
//   REAR (to 0.20 s): its front third (head and eight segments) lifts off the rock into a tall column leaning out to its side like
//     a cobra's, its head curled over at the top, 44 picture pixels up (the knight's chest); its pale belly and its lifted legs face
//     its prey; its fangs flung wide; its body drawn back on its gripping legs.
//   HOLD (to 0.29 s): trembling at the top: the warning (Monsters 4).
//   STRIKE (two frames, 0.30 and 0.33 s): its front whips down and forward, its body thrown forward on its gripping legs; smeared,
//     after-images (Movement 9).
//   BITE (0.36 s; the frame the game shows at its blow, 0.38 s): its fangs snap shut on the TARGET, the hero's shin at his ankle;
//     its front legs slammed down round it; a pink-to-gold sting. Seen from a side toward the eye, its head comes at his shin from
//     its own side nearer the eye (BITE_ANGLE), so that its head is seen beside his legs, not hidden behind them.
//   HOLD-ON (to 0.53 s): it grips and shakes.
//   RECOVER (to 1.2 s): it lets go and skitters back half its length (CP_RETREAT: the game carries it back over the floor as its
//     picture's feet carry it), every leg stepping fast in a wave, and comes to its stand.
//
// THE LEAP: the giant centipedes that hunt bats rear half their length up and drop onto their prey (the proposal he picked: “Its big
// move copies real giant centipedes that hunt bats: it rears its front half up high and drops onto you”). The game's leap: its
// ring on the floor, its blow at 0.72 s, then it drags him back with it to 1.3 s (act1/crawler.gd LEAP).
//   GATHER (0 to 0.12 s): low, drawn in. REAR (to 0.35 s): its front half (head and eight segments) up into a tower 53 picture
//   pixels high, as tall as the knight. TOWER (to 0.5 s): swaying, tipping toward him. DROP (to 0.72 s): it falls on him like a
//   tree, faster and faster, its body thrown forward on its legs; its fangs shut on him as it lands. GRAB (to 0.82 s). HAUL (to
//   1.3 s): it hauls him back, its head lifted, holding, and comes to its stand.
// The rest of it anchors: its back lies on the rock, every leg there gripping where it stood.

/** Its front, reared for the strike: the tip of each segment, head first (degrees up). Curled up and back (past straight up in its middle), its head bent forward again over the top, looking at its prey. */
const REAR_PITCH = [-8, 24, 56, 82, 92, 86, 66, 38, 14];
/** Its front, reared, bent in an S from side to side as it rises (degrees to its left, head first): a cobra's neck, seen from any side. */
const REAR_TWIST = [10, 14, 6, -4, -16, -30, -36, -28, -12];
/** Its front half, towering for the leap (head and eight segments, all of it before its anchor): four segments straight up in its middle, its head level, looking down on him. */
const LEAP_PITCH = [4, 36, 70, 88, 90, 90, 88, 70, 34];
const LEAP_TWIST = [6, 8, 4, 0, -6, -12, -16, -12, -6];
/** How far its tower tips toward him before it falls (degrees off each, head first). */
const LEAP_LEAN = [0, 4, 8, 10, 10, 10, 8, 6, 3];
/** Its front, struck down on the bite: its head tipped down onto the target, its neck arched over it (`biteBody` lifts the arch till its fangs are at the target's height). */
const BITE_BASE = [-40, -24, -10, -3, 0, 1, 1, 1, 0];
const BITE_ARCH = [0, 2, 4, 6, 7, 6, 5, 3, 1];
/** Ready: its head down on the rock. */
const READY_PITCH = [-2, -1.5, -1, 0, 0, 0, 0, 0, 0];
/** The front legs lifted as it rears for the strike (pairs 0 to 7, on segments 1 to 8); at the bite they come down round the target. */
const FRONT_PAIRS = 8;

/** THE BITE'S SIDE, by the side it is seen from (CP_SIDES): its head turned so far to its left at the bite (degrees), its neck curved out the other way. From the sides toward the eye it comes at his shin from its own side nearer the eye (its right from 0, its left from 2), so that its head is seen beside his legs; from the sides away from the eye he is behind it and it is seen whole, and it comes straight. */
export const BITE_ANGLE: readonly number[] = [45, 0, -45, 0];
/** How the bite's turn is shared down its front, head first: its head turned in, its neck behind it curved out. */
const BITE_TURN = [1, 0.45, -0.1, -0.5, -0.6, -0.45, -0.2];
/** And from those sides, its fangs close on the near side of his shin (its own lengths to the side its head comes from), its head beside his legs, not behind them. */
const BITE_NEAR = 2;
/** Where its fangs close at the bite, its head turned `alpha` (BITE_ANGLE): the target, on the side of his shin its head comes from. */
function biteAtAngle(alpha: number): V3 {
  return [TARGET[0], TARGET[1] - Math.sign(alpha) * BITE_NEAR, TARGET[2]];
}
/** Where its fangs close at the bite, seen from side `side` (CP_SIDES). */
export function biteAt(side: number): V3 {
  return biteAtAngle(BITE_ANGLE[side] ?? 0);
}
function biteTurn(P: CpPose, alpha: number, k: number): void {
  for (let j = 0; j < BITE_TURN.length; j++) P.yaw[j] += k * alpha * D * BITE_TURN[j];
}

/** A list of numbers made `n` long (zeros after). */
const padded = (a: readonly number[], n: number): number[] => Array.from({ length: n }, (_, i) => a[i] ?? 0);

function bodyAt(pitches: readonly number[], shift: V3, ph = 0): CpPose {
  const P = basePose(ph);
  for (let k = 0; k < pitches.length; k++) P.pitch[k] = pitches[k] * D;
  P.at = add(P.at, shift);
  return P;
}
/** Its front straightened on the line from its anchor to the target (`k` 0 its S, 1 straight): a strike goes straight. */
function straightenFront(P: CpPose, k: number, alpha = 0): void {
  const T = biteAtAngle(alpha);
  const aim = Math.atan2(T[1] - anchorY(), T[0] - ANCHOR_X);
  for (let j = 0; j <= ANCHOR; j++) P.yaw[j] = lerp(P.yaw[j], aim + (P.yaw[j] - aim) * (j / (ANCHOR + 1)) * 0.3, k);
}

/**
 * THE BITE'S BODY, worked out so that its fangs close exactly on the target: its neck's arch lifted till the fangs' points are at
 * the target's height, then the whole of it thrown forward (`shift`, on its legs: they step with it) till they are over it. One
 * for each turn of its head (BITE_ANGLE).
 */
const BITES = new Map<number, { pitches: number[]; shift: V3 }>();
export function biteBody(alpha = 0): { pitches: number[]; shift: V3 } {
  const had = BITES.get(alpha);
  if (had) return had;
  const at = (a: number): CpPose => {
    const P = bodyAt(BITE_BASE.map((v, i) => v + a * BITE_ARCH[i]), [0, 0, 0]);
    straightenFront(P, 1, alpha);
    biteTurn(P, alpha, 1);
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
  const T = biteAtAngle(alpha);
  const B = { pitches: BITE_BASE.map((v, i) => v + a * BITE_ARCH[i]), shift: [T[0] - b[0], T[1] - b[1], 0] as V3 };
  BITES.set(alpha, B);
  return B;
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

/** Where its front legs come down at the bite: round the target, gripping, from the bite's own body (its first twelve pairs). */
const BITE_FEET = new Map<number, V3[]>();
function biteFeet(alpha = 0): V3[] {
  const had = BITE_FEET.get(alpha);
  if (had) return had;
  const B = biteBody(alpha);
  const P = bodyAt(B.pitches, B.shift);
  straightenFront(P, 1, alpha);
  biteTurn(P, alpha, 1);
  const fr = framesOf(P, jointsOf(P));
  const feet = Array.from({ length: 24 }, (_, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const f = fr[k];
    const hip = hipOf(fr, i);
    // (out as far as it would stand, or as far as its leg reaches down from a hip held high by the arch of its neck)
    const up = hip[2] - CLAW_UP;
    const can = Math.sqrt(Math.max(0, (0.92 * (THIGH + SHIN)) ** 2 - up * up)) + CLAW_OUT;
    const fwd = Math.max(0, 2.4 - 0.25 * (i >> 1));
    const out = Math.min(FOOT_OUT - 0.4, Math.sqrt(Math.max(1, can * can - fwd * fwd)));
    const p = add(add([hip[0], hip[1], 0], mul([f.L[0], f.L[1], 0], s * out)), mul([f.F[0], f.F[1], 0], fwd));
    return [p[0], p[1], 0] as V3;
  });
  BITE_FEET.set(alpha, feet);
  return feet;
}

/** A body pose between two (pitch lists). */
function blendBody(a: readonly number[], b: readonly number[], k: number): number[] {
  return a.map((v, i) => lerp(v, b[i] ?? 0, k));
}

/** A foot's step from `a` to `b`, `v` 0 to 1 through it, lifted `h` at its middle. */
function stepped(a: V3, b: V3, v: number, h: number): V3 {
  const p = lerpV(a, b, sm(v));
  return [p[0], p[1], lerp(a[2], b[2], sm(v)) + h * Math.sin(Math.PI * cl01(v))];
}

/** The hip of each leg at rest (round 0), to carry its foot with it as it lifts. */
let REST_HIPS: V3[] | null = null;
function restHips(): V3[] {
  if (REST_HIPS) return REST_HIPS;
  const P = basePose(0);
  const fr = framesOf(P, jointsOf(P));
  REST_HIPS = Array.from({ length: 2 * (SEGS - 1) }, (_, i) => hipOf(fr, i));
  return REST_HIPS;
}

/** Each foot's spot as it skitters: under it, nearer its body than at rest, and no further forward than its hip (its legs short and quick). */
let SKIT_FEET: V3[] | null = null;
function skitFeet(): V3[] {
  if (SKIT_FEET) return SKIT_FEET;
  const P = basePose(0);
  const fr = framesOf(P, jointsOf(P));
  SKIT_FEET = restFeet().map((r, i) => {
    const k = 1 + (i >> 1);
    const s = i % 2 === 0 ? 1 : -1;
    const p = sub(sub(r, mul(fr[k].F, footFwd(k) * 0.7)), mul(fr[k].L, s * 1.6));
    return [p[0], p[1], 0] as V3;
  });
  return SKIT_FEET;
}

// THE SKITTER BACK: after its strike it skitters back half its length, 1.5 tiles (its body, head to last plate, 125 picture pixels:
// half of it 62, 1.5 tiles 59). The game carries it back over the floor (act1/crawler.gd, with its switch on: its blow's act 1.2 s
// long, its rest after it 0.3 s shorter, so that it strikes as often as it did), its picture's feet carrying it: starting easy,
// running, slowing to a stop (`ramp` of its time each).
export const CP_RETREAT = { from: 0.56, to: 1.08, tiles: 1.5, ramp: 0.25 } as const;
/** How much of the way back it has gone, `u` 0 to 1 through its time: its speed rising, held, falling (the game's own sum: act1/crawler.gd retreat_share). */
export function retreatShare(u: number, r: number = CP_RETREAT.ramp): number {
  const v = cl01(u);
  if (v < r) return (v * v) / (2 * r * (1 - r));
  if (v > 1 - r) return 1 - ((1 - v) * (1 - v)) / (2 * r * (1 - r));
  return (v - r / 2) / (1 - r);
}
/** How far it has gone back by `t` seconds into its strike, in its own lengths: the rock under it carried forward in its picture as much. */
export function retreatOf(t: number): number {
  const R = CP_RETREAT;
  return ((R.tiles * TILE_PX) / SCALE) * retreatShare((t - R.from) / (R.to - R.from));
}
// THE HAUL BACK: after its leap it hauls him back to itself, 1.6 tiles (act1/crawler.gd LEAP drag, from 0.82 s to 1.3 s, his pick
// of 31 Oct 2026, offered as: “the crawler drags you to itself”), going back with him, so that he stays in its fangs, not dragged
// back onto its long body; the game carries it back over the floor as its picture's feet carry it (with its switch on), easing in
// and out as its skitter back does.
export const CP_HAUL = { from: 0.82, to: 1.26, tiles: 1.6, ramp: 0.25 } as const;
/** How far it has hauled back by `t` seconds into its leap, in its own lengths. */
export function haulOf(t: number): number {
  const R = CP_HAUL;
  return ((R.tiles * TILE_PX) / SCALE) * retreatShare((t - R.from) / (R.to - R.from), R.ramp);
}

/** One rearing move's numbers. */
interface Rearing {
  /** Its name (its plans kept by it). */
  name: string;
  /** Its key poses' moments: ready, reared, held (its warning), struck (it lands, its fangs shut), held on, and back at its stand. */
  T: { ready: number; rear: number; hold: number; strike: number; holdOn: number; recover: number };
  rear: readonly number[];
  twist: readonly number[];
  /** How many of its front pairs of legs lift as it rears. */
  front: number;
  drawBack: number;
  /** Its tower tipping toward him as it holds (0 none, 1 LEAP_LEAN). */
  lean: number;
  /** Down like a whip (the strike), or falling like a tree, faster and faster (the leap). */
  fall: boolean;
  /** Its head lifted as it recovers (its prey held up: the leap). */
  up: number;
  upBy: readonly number[];
  /** How much of its recovery its body takes to come back to its place. */
  back: number;
  /** The rock carried forward under it, in its picture (it going back over the floor: the strike's skitter back). */
  ground: (t: number) => number;
  /** When it and the rock under it have come to rest: its feet's last steps come down on their own spots after it. */
  settle: number;
  /** Each foot's step as it recovers: its round and its time in the air (seconds). */
  round: number;
  swing: number;
}

const STRIKE: Rearing = {
  name: 'strike',
  T: POSES,
  rear: REAR_PITCH,
  twist: REAR_TWIST,
  front: FRONT_PAIRS,
  drawBack: -2.5,
  lean: 0,
  fall: false,
  up: 0.4,
  upBy: [26, 18, 10, 4],
  back: 0.55,
  ground: retreatOf,
  settle: CP_RETREAT.to,
  round: 0.09,
  swing: 0.045,
};
/** THE LEAP'S KEY POSES (seconds): gather, rear, tower, drop (it lands at 0.70 s, the frame the game shows at its blow, 0.72 s), grab, haul back. */
export const LEAP_POSES = { ready: 0.12, rear: 0.35, hold: 0.5, strike: 0.7, holdOn: 0.82, recover: 1.3 } as const;
export const CP_LEAP = { long: 1.3, hit: 0.72, fps: 30 } as const;
const LEAP: Rearing = {
  name: 'leap',
  T: LEAP_POSES,
  rear: LEAP_PITCH,
  twist: LEAP_TWIST,
  front: 8,
  drawBack: -1.5,
  lean: 1,
  fall: true,
  up: 1,
  upBy: [34, 26, 16, 8, 2],
  back: 0.7,
  ground: haulOf,
  settle: CP_HAUL.to,
  round: 0.07,
  swing: 0.035,
};

/** ITS CLIMB UP OVER THE LIP (act1/crawler.gd climb, with its switch on: list `climb`): its leap's picture, sprung up from under the
 * lip onto the road, with no one to haul back: it comes to its stand where it landed (the game lets its picture down under the
 * floor's edge till it springs). */
const CLIMB: Rearing = { ...LEAP, name: 'climb', ground: () => 0, settle: LEAP_POSES.holdOn + 0.7 * (LEAP_POSES.recover - LEAP_POSES.holdOn), round: 0.12, swing: 0.06 };

/** ITS STRIKE WHERE IT CANNOT GO BACK (act1/crawler.gd, with its switch on: list `attackStay`, when the drop or a wall is behind it):
 * the same strike, and it comes back to its stand where it is, with no skitter back. */
const STRIKE_STAY: Rearing = { ...STRIKE, name: 'strikeStay', ground: () => 0, settle: POSES.holdOn + 0.7 * (POSES.recover - POSES.holdOn), round: 0.12, swing: 0.06 };

/** Where its body is in its picture as it recovers (thrown forward at the bite, back to its place). */
function recoverShift(M: Rearing, BS: V3, t: number): V3 {
  const u = (t - M.T.holdOn) / (M.T.recover - M.T.holdOn);
  return lerpV(BS, [0, 0, 0], sm(u / M.back));
}

/** A foot's planned steps as it recovers: each lifts at `a` and comes down at `b` on `to` (its picture, then). */
interface Step {
  a: number;
  b: number;
  to: V3;
}
const PLANS = new Map<string, { from: V3[]; steps: Step[][] }>();
function recoverPlan(M: Rearing, side: number): { from: V3[]; steps: Step[][] } {
  const key = `${M.name}:${side}`;
  const had = PLANS.get(key);
  if (had) return had;
  const alpha = BITE_ANGLE[side] ?? 0;
  const B = biteBody(alpha);
  const bite = biteFeet(alpha);
  const rest = restFeet();
  const skit = skitFeet();
  // (the rock as it moves under it, from where its body is: how far a gripping foot is carried along under it)
  const rel = (t: number): number => M.ground(t) - recoverShift(M, B.shift, t)[0];
  const from = rest.map((r, i) => ((i >> 1) < M.front ? bite[i] : ([r[0] + B.shift[0], r[1] + B.shift[1], 0] as V3)));
  const steps = rest.map((r, i) => {
    const pair = i >> 1;
    // (a wave from its head back, left and right half a round apart: one side always gripping)
    const lag = (pair / 16) * 0.8 * M.round + (i % 2) * 0.5 * M.round;
    const out: Step[] = [];
    for (let j = 0; ; j++) {
      const a = M.T.holdOn + 0.01 + lag + j * M.round;
      const b = a + M.swing;
      if (b > M.T.recover - 0.004) break;
      if (b >= M.settle) {
        out.push({ a, b, to: r });
        break;
      }
      // (it comes down behind its spot by half what the rock will carry it before it lifts again: so it grips round its spot)
      const s = recoverShift(M, B.shift, b);
      const lead = -0.5 * (rel(b + M.round - M.swing) - rel(b));
      out.push({ a, b, to: [skit[i][0] + s[0] + lead, skit[i][1] + s[1], 0] });
    }
    return out;
  });
  const plan = { from, steps };
  PLANS.set(key, plan);
  return plan;
}

/** A foot by its plan, `t` seconds in: gripping, carried with the rock; or in the air between two spots. */
function plannedFoot(M: Rearing, from: V3, steps: Step[], t: number, h: number): V3 {
  let p = from;
  let since = M.T.holdOn;
  for (const s of steps) {
    if (t < s.a) break;
    const lifted: V3 = [p[0] + M.ground(s.a) - M.ground(since), p[1], p[2]];
    if (t < s.b) {
      const v = (t - s.a) / (s.b - s.a);
      const q = lerpV(lifted, s.to, sm(v));
      return [q[0], q[1], h * Math.sin(Math.PI * v)];
    }
    p = s.to;
    since = s.b;
  }
  return [p[0] + M.ground(t) - M.ground(since), p[1], p[2]];
}

function rearingPose(M: Rearing, t: number, side: number): CpPose {
  const alpha = BITE_ANGLE[side] ?? 0;
  const rest = restFeet();
  const bite = biteFeet(alpha);
  const B = biteBody(alpha);
  const BS = B.shift;
  const T = M.T;
  const n = M.rear.length;
  const ready = padded(READY_PITCH, n);
  const bitten = padded(B.pitches, n);
  const lean = (i: number): number => M.lean * (LEAP_LEAN[i] ?? 0);
  let pitches: number[];
  let shift: V3;
  let straight = 0;
  let twist = 0;
  let turn = 0;
  let fang = 0.4;
  let thrust = 0;
  let eyes = 1;
  let lift = 0; // the front legs lifted (0 on the rock where they stood, 1 in the air)
  let down = 0; // the front legs come down at the bite's spots (0 not, 1 there)
  let reach = 0;
  let antSpread: [number, number] = [0.45, 0.45];
  let antLift: [number, number] = [0.45, 0.45];
  if (t < T.ready) {
    // READY: head down to the rock, low; fangs parting
    const k = sm(t / T.ready);
    pitches = blendBody(padded([], n), ready, k);
    shift = [-0.8 * k, 0, 0];
    fang = lerp(0.4, 0.55, k);
    antSpread = [lerp(0.45, 0.25, k), lerp(0.45, 0.25, k)];
    antLift = [lerp(0.45, 0.05, k), lerp(0.45, 0.05, k)];
    eyes = lerp(1, 1.3, k);
  } else if (t < T.rear) {
    // REAR: up and back like a cobra, overshooting a little and settling (the wind-up gathers); front legs up and spread; fangs wide
    const u = (t - T.ready) / (T.rear - T.ready);
    const k = backOut(u);
    pitches = blendBody(ready, M.rear, k);
    shift = [lerp(-0.8, M.drawBack, sm(u)), 0, 0];
    straight = sm(u);
    twist = k;
    fang = lerp(0.55, 1, sm(u * 1.3));
    lift = sm(u * 1.4);
    reach = sm(u);
    antSpread = [lerp(0.25, 0.95, sm(u)), lerp(0.25, 0.95, sm(u))];
    antLift = [lerp(0.05, 0.75, sm(u)), lerp(0.05, 0.75, sm(u))];
    eyes = lerp(1.3, 1.6, sm(u));
  } else if (t < T.hold) {
    // HOLD: trembling at the top, the warning (the leap's tower tipping toward him)
    const u = (t - T.rear) / (T.hold - T.rear);
    const tr = Math.sin(t * 2 * Math.PI * 24);
    pitches = M.rear.map((v, i) => v - lean(i) * sm(u) + (i < 6 ? 2.2 * tr * (i % 2 ? -1 : 1) : 0));
    shift = [M.drawBack, 0, 0];
    straight = 1;
    twist = 1 + 0.08 * tr;
    fang = 1 - 0.06 * (0.5 + 0.5 * tr);
    lift = 1;
    reach = 1 + 0.15 * tr;
    antSpread = [0.95 + 0.06 * tr, 0.95 - 0.06 * tr];
    antLift = [0.75, 0.75];
    eyes = 1.6;
  } else if (t < T.strike) {
    // THE STRIKE (down and forward in two frames) or THE DROP (falling, faster and faster): its fangs snapping shut as it lands;
    // the whole of it thrown forward, its legs running with it
    const u = (t - T.hold) / (T.strike - T.hold);
    const k = M.fall ? u * u : u * u * (1.6 - 0.6 * u);
    pitches = blendBody(M.rear.map((v, i) => v - lean(i)), bitten, k);
    // (its body comes round to the side last, as its front lands: its feet on that side grip till then)
    shift = [lerp(M.drawBack, BS[0], k), BS[1] * k * k * k, 0];
    straight = 1;
    twist = 1 - k;
    turn = k;
    fang = M.fall ? lerp(1, 0, sm((u - 0.55) / 0.45)) : lerp(1, 0, sm(u * 1.15));
    thrust = M.fall ? sm((u - 0.5) / 0.5) : sm(u);
    lift = 1 - k;
    down = k;
    reach = 1;
    antSpread = [lerp(0.95, 0.3, k), lerp(0.95, 0.3, k)];
    antLift = [lerp(0.75, 0.85, k), lerp(0.75, 0.85, k)];
    eyes = 1.6;
  } else if (t < T.holdOn) {
    // THE BITE, AND HOLD-ON: shut on the target; it grips and shakes its prey (its fangs stay on him: the shake is in its body behind them)
    const u = (t - T.strike) / (T.holdOn - T.strike);
    pitches = [...bitten];
    const shake = Math.sin(u * Math.PI * 5) * (1 - u) * (u > 0.08 ? 1 : 0);
    pitches[4] += 4 * shake;
    pitches[6] -= 4 * shake;
    shift = BS;
    straight = 1;
    turn = 1;
    fang = 0;
    thrust = 1;
    down = 1;
    antSpread = [0.3 + 0.25 * shake, 0.3 - 0.25 * shake];
    antLift = [0.85, 0.85];
    eyes = 1.6;
  } else {
    // RECOVER: it lets go, its head comes up and back, and it comes back to its stand (the strike: skittering back over the rock;
    // the leap: hauling its prey back, its head held up)
    const u = (t - T.holdOn) / (T.recover - T.holdOn);
    const k = sm(u / M.back);
    const up = Math.sin(Math.PI * cl01(u / (M.back * 0.9))) * M.up;
    pitches = bitten.map((v, i) => lerp(v, 0, k) + up * (M.upBy[i] ?? 0));
    shift = recoverShift(M, BS, t);
    straight = 1 - k;
    turn = 1 - k;
    fang = M.up >= 1 ? lerp(0.15, 0.4, k) : lerp(0.6, 0.4, sm(u * 1.4)) * sm(u * 6);
    thrust = M.up >= 1 ? 1 - k : 1 - sm(u * 3);
    down = 1;
    antSpread = [lerp(0.3, 0.45, k), lerp(0.3, 0.45, k)];
    antLift = [lerp(0.85, 0.45, k), lerp(0.85, 0.45, k)];
    eyes = lerp(1.6, 1, k);
  }
  const P = bodyAt(pitches, shift);
  straightenFront(P, straight, alpha);
  if (t >= T.holdOn) {
    // (recovering, it comes back to its stand's first frame exactly: its head lifted testing the air as it is there)
    const k = sm((t - T.holdOn) / (T.recover - T.holdOn) / M.back);
    const S0 = standPose(0);
    for (let j = 0; j < 3; j++) P.pitch[j] += k * S0.pitch[j];
    P.yaw[0] += k * (S0.yaw[0] - restYaw(0, 0));
  }
  for (let j = 0; j < M.twist.length; j++) P.yaw[j] += twist * M.twist[j] * D;
  biteTurn(P, alpha, turn);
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
  // (the lunge: the back legs run forward with it, each a moment behind the body, a wave from the tail to the head)
  const strikeK = (s: number): number => {
    const v = cl01((s - T.hold) / (T.strike - T.hold));
    return M.fall ? v * v : v * v * (1.6 - 0.6 * v);
  };
  // (its left runs with its body; its right grips till it has landed, then follows: so one side always bears it)
  // (falling, its left steps quickly late in its fall, as its body comes forward over them, and is down before its right lifts)
  const lunge = (pair: number, side: number): number => {
    const l = ((15 - pair) / 9) * 0.004;
    if (side === 1) return cl01((t - (T.strike - (M.fall ? 0.034 : 0.026)) - l) / 0.04);
    return M.fall ? cl01((t - (T.strike - 0.055) - l) / 0.04) : strikeK(t - l);
  };
  if (t >= T.holdOn) {
    // (recovering: every foot steps by its plan, gripping between its steps where it came down)
    const plan = recoverPlan(M, side);
    P.feet = rest.map((_, i) => {
      const f = plannedFoot(M, plan.from[i], plan.steps[i], t, (i >> 1) < M.front ? 3.0 : 2.4);
      if ((i >> 1) >= M.front) return f;
      // (a front leg lets go and is held up, spread, while its segment is high off the rock; it comes down onto its steps as its
      // segment comes down)
      const air = Math.min(cl01((hipOf(fr, i)[2] - 4.2) / 1.6), cl01((t - T.holdOn) / 0.05));
      if (air <= 0) return f;
      const a = liftedFoot(fr, i, 0.6);
      const q = lerpV(f, a, sm(air));
      return [q[0], q[1], Math.max(q[2], 0.6 * sm(air))] as V3;
    });
  } else {
    P.feet = rest.map((r, i) => {
      const pair = i >> 1;
      const ahead: V3 = [r[0] + BS[0], r[1] + BS[1], 0];
      if (pair < M.front) {
        // (a front leg: carried up with its hip as it rears, and spread; slammed down round the target)
        const hip = hipOf(fr, i);
        const carried = add(r, sub(hip, hips0[i]));
        const air = liftedFoot(fr, i, reach);
        // (it comes down onto its spot only as its segment comes down to the rock: until then it is held spread)
        if (down > 0) return lerpV(air, bite[i], t < T.strike ? down * cl01(1 - (hip[2] - 3) / 5) : 1) as V3;
        if (lift <= 0) return r;
        const p = lerpV(carried, air, lift);
        return [p[0], p[1], Math.max(0.8 * lift, p[2])] as V3;
      }
      // (a back leg grips where it stood; runs forward with the lunge)
      if (M.fall && i % 2 === 1) {
        // (falling, its right takes two steps: half-way early, before its left lifts; the rest as it lands)
        const l = ((15 - pair) / 9) * 0.004;
        const s1 = cl01((t - (T.strike - 0.145) - l) / 0.04);
        const s2 = cl01((t - (T.strike - 0.024) - l) / 0.04);
        const q = lerpV(r, ahead, 0.5 * sm(s1) + 0.5 * sm(s2));
        return [q[0], q[1], 2.2 * (Math.sin(Math.PI * s1) + Math.sin(Math.PI * s2))] as V3;
      }
      const v = lunge(pair, i % 2);
      return v > 0 ? stepped(r, ahead, v, 2.2) : r;
    });
  }
  P.planted = P.feet.map((f) => f[2] <= 1e-6);
  return P;
}

export function strikePose(t: number, side = 0): CpPose {
  return rearingPose(STRIKE, t, side);
}
export function leapPose(t: number, side = 0): CpPose {
  return rearingPose(LEAP, t, side);
}
export function climbPose(t: number, side = 0): CpPose {
  return rearingPose(CLIMB, t, side);
}
export function strikeStayPose(t: number, side = 0): CpPose {
  return rearingPose(STRIKE_STAY, t, side);
}

/** How far the rock under it has been carried along in its picture by `t` seconds into list `which` (its own lengths, forward): its walk going on over it, its strike's skitter back. A foot gripping the rock is carried just so far, and no further (tests/centipede.test.ts). */
export function groundOf(which: string, t: number): number {
  if (which === 'walk') return -WALK_V * t;
  if (which === 'attack') return retreatOf(t);
  if (which === 'leap') return haulOf(t);
  return 0;
}

/** One moment of it: `which` (stand or idle, walk, attack, reel, die, leap), `t` seconds in, seen from side `side` (CP_SIDES). */
export function poseOf(which: string, t: number, side = 0): CpPose {
  if (which === 'attack') return strikePose(t, side);
  if (which === 'leap') return leapPose(t, side);
  if (which === 'climb') return climbPose(t, side);
  if (which === 'attackStay') return strikeStayPose(t, side);
  if (which === 'walk') return walkPose(t);
  if (which === 'reel') return reelPose(t);
  if (which === 'die') return diePose(t, side);
  return standPose(t);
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
    legs: P.feet.map((toe, i) => legOf(fr, i, toe, P.legUp?.[i])),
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
  return { knee: Math.acos(Math.max(-1, Math.min(1, dot(a, c)))), thigh: Math.asin(Math.max(-1, Math.min(1, dot(th, b.up)))) };
}

// ---------------------------------------------------------------------------------------------
// ITS SCULPTURE: one body, its plates laid over the soft skin under them, every leg grown out of its side.

/** The plates' painter: each plate's dark seam at its back edge (where the next lies under it), its front edge lit, its rims bright, a low keel down its middle. */
function plateSkin(fr: SegFrame[], ramp: Ramp, least = 0, crack = 0): (h: Hit) => string | null {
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
    // (dead, its plates crack: a jagged split across most of them, running from one side as it opens, its far lip lit)
    if (crack > 0 && hh(k, 11) > 0.3) {
      const u0 = (hh(k, 12) - 0.5) * 0.9 + 0.22 * Math.sin(w * 9 + k * 1.7) + 0.1 * Math.sin(w * 23 + k);
      const open = (k % 2 ? w + 1 : 1 - w) / 2 < crack * 1.15;
      if (open && Math.abs(u - u0) < 0.1) return ramp[0];
      if (open && u - u0 >= 0.1 && u - u0 < 0.2 && t >= 2) return ramp[Math.min(4, t + 1)];
    }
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
  const mPlate = sc.mat({ ramp: PLATE, paint: plateSkin(fr, PLATE, 0, P.crack), crease: 0.3 });
  const mHead = sc.mat({ ramp: HEADC, paint: plateSkin(fr, HEADC, 0, P.crack), crease: 0.3 });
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
    const b = legOf(fr, i, toe, P.legUp?.[i]);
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

/** A rearing move's pose by its list (`attack` the strike, `leap` the leap), its key poses' moments, and from when its blow is smeared. */
function rearingOf(which: string): { pose: (t: number, side: number) => CpPose; T: { hold: number; strike: number }; smear: number } {
  if (which === 'climb') return { pose: climbPose, T: LEAP_POSES, smear: LEAP_POSES.strike - 0.1 };
  if (which === 'attackStay') return { pose: strikeStayPose, T: POSES, smear: POSES.hold };
  return which === 'leap'
    ? { pose: leapPose, T: LEAP_POSES, smear: LEAP_POSES.strike - 0.1 }
    : { pose: strikePose, T: POSES, smear: POSES.hold };
}

/** A rearing move's effects on its frame `i` (thirty a second): speed lines on its blow's fast frames and the bite; the sting at the bite. */
function strikeFx(which: string, px: Px, i: number, side: number, at: (p: V3) => [number, number]): void {
  const t = i / CP_STRIKE.fps;
  const { pose, T, smear } = rearingOf(which);
  if (t >= smear - 1e-6 && t < T.strike + 0.034) {
    // speed lines: from where its head and fangs were a frame and a half ago to where they are, pale
    const back = [0.05, 0.034, 0.017];
    const now = pose(t, side);
    const tipNow = biteOf(now);
    const headNow = jointsOf(now)[0];
    back.forEach((dt, n) => {
      const was = pose(Math.max(smear - 0.02, t - dt), side);
      const tipWas = biteOf(was);
      const headWas = jointsOf(was)[0];
      const al = 0.35 + 0.2 * n;
      line(px, at(headWas), at(headNow), SMEAR, al);
      line(px, at(tipWas), at(tipNow), '#f3e8ff', al);
      // (a third line along its plates' back, from its fourth joint)
      line(px, at(jointsOf(was)[3]), at(jointsOf(now)[3]), SMEAR, al * 0.7);
    });
  }
  if (which !== 'climb' && t >= T.strike - 1e-6 && t < T.strike + 0.12) {
    // THE STING: a burst of the enemy's fire, pink burning to gold, where its fangs close (the hero's shin), gone in four frames
    const k = (t - T.strike) / 0.12;
    const [cx, cy] = at(biteAt(side));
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

/** Its lists as the game has the crawler's (act1/crawler.gd; godot/assets/monsters/lists.json "crawler"; its strike 1.2 s to the crawler's 0.9, its skitter back the rest), and what each shows (`idle` its stand). */
export const CP_LISTS: readonly { name: string; fps: number; frames: number }[] = [
  { name: 'idle', fps: CP_STAND.fps, frames: CP_STAND.frames },
  { name: 'walk', fps: CP_WALK.fps, frames: CP_WALK.frames },
  { name: 'attack', fps: CP_STRIKE.fps, frames: Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1 },
  { name: 'die', fps: CP_DIE.fps, frames: CP_DIE.frames },
  { name: 'reel', fps: CP_REEL.fps, frames: CP_REEL.frames },
  { name: 'leap', fps: CP_LEAP.fps, frames: Math.round(CP_LEAP.long * CP_LEAP.fps) + 1 },
  // (its own, not the crawler's: its climb up over the lip, the leap's picture without its haul: act1/crawler.gd lists_of)
  { name: 'climb', fps: CP_LEAP.fps, frames: Math.round(CP_LEAP.long * CP_LEAP.fps) + 1 },
  // (and its strike where it cannot go back: the drop or a wall behind it)
  { name: 'attackStay', fps: CP_STRIKE.fps, frames: Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1 },
];
/** A list's frames a second (`stand`: the stand's, `idle`). */
export const fpsOf = (which: string): number => CP_LISTS.find((l) => l.name === which)?.fps ?? CP_STAND.fps;

/** One frame of it: list `which` (stand, walk, attack, die, reel, leap) frame `i`, from side `v` (CP_SIDES). Its picture on its canvas, its lights. */
export function cpPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const spin = CP_SIDES[v].turn;
  const t = i / fpsOf(which);
  const P = poseOf(which, t, v);
  const body = bodyPainted(P, spin);
  if (!['attack', 'attackStay', 'leap', 'climb'].includes(which)) return { px: body.px, lights: body.lights };
  const { pose, T, smear } = rearingOf(which);
  // AFTER-IMAGES on its blow's fast frames and the bite: where it was a third and two thirds of a frame ago, pale, under it
  let px = body.px;
  if (t >= smear - 1e-6 && t < T.strike + 0.034) {
    const out = body.px.crop(0, 0, body.px.w, body.px.h);
    out.d.fill(0);
    for (const [dt, a] of [[0.033, 0.28], [0.017, 0.42]] as const) {
      const ghost = bodyPainted(pose(Math.max(smear - 0.02, t - dt), v), spin).px;
      layOver(out, ghost, a, SMEAR, 0.55);
    }
    layOver(out, body.px, 1);
    px = out;
  }
  strikeFx(which, px, i, v, body.at);
  return { px, lights: body.lights };
}

/** The same frame as the game holds a figure (cropped, its floor point kept; its pool of light behind it). */
export function cpSprite(which: string, i: number, v: number): Sprite {
  const f = cpPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, CP_AURA, CP_CANVAS.ax, CP_CANVAS.ay);
}
