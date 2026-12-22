// THE HEADSMAN'S ENTRANCE, MOVE 3: HE TURNS ON YOU (src/art/headsman2_scene.ts says the scene). Nothing of the game's art imports it;
// it is painted only by tools/godot_bake_entrance_move.ts (list `turn`).
//
// THE REAL ACTION: a man who has heard someone beside him. Tall in the light, his eyes along his edge, then all at once: his hood snaps round
// to you, and his left hand opens: the whetstone drops, knocks on the floor, hops once, knocks again and lies. He says his line, dead
// still, the axe upright beside him; said, he whips round on the balls of his feet toward you, falling into his crouch as he goes,
// the axe caught up off its foot and swung across before him, upright, its broad side to the eye all the way, and its spike driven into the
// floor before him; and he is down in the crouch his vault springs from. ITS LAST FRAME IS HIS VAULT'S FRAME AT VAULT_FROM
// (art/headsman2_moves.ts h2Vault: the crouch behind the planted haft), pose for pose and foot for foot, so that the vault, begun there, goes
// on from it with no jump.
//
// Its frames (30 a second): 0 still; 1 the stone let go; 2 the hood snapped round; 13 the stone's first knock, 19 its second, and it lies;
// still from 2 on, his line said (SAY_HOLD); then in 12 frames the whip round and down.

import { footwork, plantOf } from './bosses3';
import { headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { HEADSMAN_2 } from './headsman2_moves';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { posedOfMob } from './new_mobs3';
import { add, cross, heading, mul, norm, solve, sub } from './skeleton';
import type { Key3, Motion, Posed, V3 } from './skeleton';
import { axeWay } from './headsman2';
import { B, FPS, LOOK_HERO, LOOK_LIGHT, R, along1, bonesOf, hoodLag, lookAt, posedAt } from './headsman2_scene';
import type { Look } from './headsman2_scene';
import { LIGHT_FEET, LIGHT_LONG, LIGHT_MOTION, LIGHT_STAND, lightHead, stoneHeld } from './headsman2_light';
import { PLANTS, STAND_FEET, STONE_R, stoneRod } from './headsman2_whet';

export const TURN_NAME = 'He turns on you';
const f = (n: number): number => n / 30;
/** HIS LINE'S LENGTH, voiced ("Sharp enough to take your head.": godot/assets/voices/real/headsman_m3_1.ogg), seconds; and HE SAYS IT
 * STANDING: after the hood snaps round he holds for the whole of it and a tenth of a second more, and only then whips round. */
export const VOICE = 2.0;
export const SAY_HOLD = f(Math.ceil((VOICE + 0.1) * 30 - 1e-6));
export const TURN_LONG = f(12) + SAY_HOLD;
/** Where in his vault the turn ends and the vault takes over (seconds into its pictures: the crouch, the spike planted). */
export const VAULT_FROM = 0.24;
/** A frame of the whip round, after the hold. */
const fh = (n: number): number => f(n) + SAY_HOLD;

/** His vault's pose there, all of it but his feet (the footwork's), and not what the painter keeps of how it was mixed. */
const VAULT_POSED = posedOfMob(HEADSMAN_2, 'vault', VAULT_FROM);
const VAULT: Record<string, number> = {};
for (const [k, v] of Object.entries(VAULT_POSED)) if (!/^[lr]f[xyzpt]$/.test(k) && typeof v === 'number') VAULT[k] = v;
const VL = plantOf(B, 'L', VAULT_POSED as unknown as P, R);
const VR = plantOf(B, 'R', VAULT_POSED as unknown as P, R);

/**
 * WHERE HE LOOKS: the snap round to you in two frames, no swing past it; then dead still on you through his whole line; and still
 * on you while his body turns and gathers under it, into the vault's own look.
 */
const VAULT_LOOK: Look = { az: VAULT.faceTurn, up: VAULT.faceUp, tilt: VAULT.faceTilt };
const turnLook = (t: number): Look =>
  lookAt([
    { look: LOOK_HERO, from: 0, to: f(2), ease: (k) => k ** 1.5, lean: (k) => Math.sqrt(k) },
    { look: VAULT_LOOK, from: fh(3), to: fh(10) },
  ], LOOK_LIGHT, t);

/** His feet: from where they stood at his work, round on the spot to where his vault's crouch has them. */
export const TURN_FEET = footwork(B, {
  L: { start: PLANTS.L, moves: [{ t0: fh(4), t1: fh(9), to: VL, lift: 6 }] },
  R: { start: PLANTS.R, moves: [{ t0: fh(5), t1: fh(10), to: VR, lift: 6 }] },
});

const AT_LIGHT = bonesOf(LIGHT_STAND, STAND_FEET) as unknown as Record<string, number>;
const S_LIGHT = solve(B, posedAt(LIGHT_MOTION.keys, LIGHT_FEET, LIGHT_LONG));
const S_VAULT = solve(B, VAULT_POSED);
/** The whip round, `k` of it by each frame after his line is said: it gathers, goes, and stops into the crouch. */
const WHIP: readonly (readonly [number, number])[] = [[0, 0], [2, 0], [4, 0.09], [6, 0.38], [8, 0.74], [10, 0.94], [12, 1]];
const whip = (t: number): number => along1(WHIP.map((w) => fh(w[0])), WHIP.map((w) => w[1]), t);
/** His hands on their way: his right brings the axe up off its foot and across before him; his left goes out to balance him, then onto the haft. */
const arc = (a: V3, m: V3, b: V3, k: number): V3 => [0, 1, 2].map((i) => (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * m[i] + k * k * b[i]) as unknown as V3;
const RIGHT = (k: number): V3 => arc(S_LIGHT.handR, [2, -50, 104], S_VAULT.handR, k);
const LEFT = (k: number): V3 => arc(S_LIGHT.handL, [46, -10, 88], S_VAULT.handL, k);
/** (the edge said as the vault says it by the end; painted leading all the way: art/headsman2.ts leadingEdge) The way the haft leans: upright all the way across, foot a little behind the head as it is thrown. */
const HAFT = (k: number): V3 => {
  const p = S_VAULT.point;
  const a = S_LIGHT.point;
  return arc(a, [0.1, -0.12, 1], p, k);
};
const poseAt = (t: number): P => {
  const k = whip(t);
  const q: Record<string, unknown> = {};
  for (const key of ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'lk', 'rk', 'lkUp', 'rkUp', 'le', 're', 'draw', 'gale', 'out'] as const) {
    const a = AT_LIGHT[key] ?? (R as unknown as Record<string, number>)[key] ?? 0;
    const b = VAULT[key] ?? (R as unknown as Record<string, number>)[key] ?? 0;
    q[key] = a + (b - a) * k;
  }
  q.hunch = AT_LIGHT.hunch * (1 - k);
  q.shrug = 0;
  const rh = RIGHT(k);
  const lh = LEFT(k);
  const l = turnLook(t);
  Object.assign(q, { rhIn: 2, rhx: rh[0], rhy: rh[1], rhz: rh[2], lhIn: 2, lhx: lh[0], lhy: lh[1], lhz: lh[2], ...axeWay(HAFT(k), [1 - k, -k, 0.1 * (1 - k)]), faceTurn: l.az, faceUp: l.up, faceTilt: l.tilt });
  return q as P;
};
void heading;
void (null as unknown as Posed);
export const TURN_MOTION: Motion = {
  keys: Array.from({ length: Math.round(TURN_LONG * FPS) + 1 }, (_, i): Key3 => (i === Math.round(TURN_LONG * FPS) ? { at: TURN_LONG, pose: VAULT as unknown as P, ease: 'lin' } : { at: i / FPS, pose: poseAt(i / FPS), ease: 'lin' })),
};
/** Where his head is at `t` of it (before it, at the end of the light). */
const turnHead = (t: number): V3 => (t < 0 ? lightHead(LIGHT_LONG + t) : solve(B, posedAt(TURN_MOTION.keys, TURN_FEET, t)).head);

/**
 * THE STONE LET GO: it falls out of his opened hand under its own weight (FALL seconds), knocks on the floor on its one end, hops once
 * (HOP seconds) on away from him (onto the dry stones of his yard, clear of its puddle and its brazier in every laying), knocks again, softer, and lies flat where it is. Its two knocks are heard at STONE_DOWN and STONE_REST
 * (boss_cines/headsman.gd). Where it lies nothing of him comes: not his feet nor his axe's foot as he whips round.
 */
const DROP = f(1);
const FALL = f(12);
const HOP = f(6);
export const STONE_DOWN = DROP + FALL;
export const STONE_REST = STONE_DOWN + HOP;
const HELD = stoneHeld(LIGHT_LONG, S_LIGHT.handL);
const KNOCK = { c: [39, -4, STONE_R + 8 * 0.44] as V3, along: norm([0.85, -0.3, -0.44]) };
export const LIES = { c: [44, 10, STONE_R] as V3, along: norm([0.95, 0.3, 0]) };
const WEIGHT = (HELD.c[2] - KNOCK.c[2]) / (FALL * FALL);
const mix = (a: V3, b: V3, k: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as unknown as V3;
/** The stone's middle and the way it lies, at `t` of the turn (his left hand at `hand` then). */
export function stoneFalling(t: number, hand: V3): { c: V3; along: V3 } {
  if (t <= DROP + 1e-9) return stoneHeld(LIGHT_LONG, hand);
  if (t < STONE_DOWN) {
    const s = t - DROP;
    const c = mix(HELD.c, KNOCK.c, s / FALL);
    return { c: [c[0], c[1], HELD.c[2] - WEIGHT * s * s], along: norm(mix(HELD.along, KNOCK.along, s / FALL)) };
  }
  const s = Math.min(HOP, t - STONE_DOWN);
  const c = mix(KNOCK.c, LIES.c, s / HOP);
  return { c: [c[0], c[1], c[2] + WEIGHT * s * (HOP - s)], along: norm(mix(KNOCK.along, LIES.along, s / HOP)) };
}

/** His gloves' black leather (as art/headsman2.ts paints his fists). */
const GLOVE: Ramp = ['#0b0812', '#0b0812', '#1a1426', '#2e2640', '#2e2640'];
/** HIS BITS AS HE TURNS: his own (his hood's point at rest as soon as the snap is done, and still till he whips round); the stone in his hand till he lets it go, then falling, then lying. */
export function turnBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: m.t > f(1.5) && m.t < fh(2) ? [0, 0, 0] : hoodLag(m.s.head, turnHead(m.t - 1 / FPS)), lead: 1, lit: true });
  const s = stoneFalling(m.t, m.s.handL);
  stoneRod((part, piece, shape) => bits.push({ part, piece, shape }), s.c, s.along);
  // (his hand opened as it lets go: his fingers out of the fist, till he moves again)
  const open = Math.min(1, Math.max(0, (m.t - f(0)) / f(2))) * (1 - Math.min(1, Math.max(0, (m.t - fh(2)) / f(3))));
  if (open > 0.05) {
    const fore = norm(sub(m.s.handL, m.s.elbowL));
    const side = norm(cross(fore, [0, 0, 1]), [1, 0, 0]);
    const palm = add(m.s.handL, mul(fore, 3.4));
    for (const spread of [-1, 0, 1]) bits.push({ part: 'foreL', piece: 'fingersL', shape: { k: 'rod', a: add(palm, mul(side, spread * 1.6)), b: add(palm, add(mul(side, spread * 3.2 * open), mul(fore, (spread === 0 ? 4.6 : 3.8) * open))), ra: 1, rb: 0.7, ramp: GLOVE } });
  }
  return bits;
}

export const TURN_MOVE: MobMove = { name: TURN_NAME, motion: TURN_MOTION, rest: R, feet: TURN_FEET };

/**
 * THE STONE AS IT LIES WHEN THE TURN IS OVER: him not drawn, only the stone, as the turn's last frame has it, on his canvas and his
 * stage (the same pixels). Baked as a picture of its own (tools/godot_bake_entrance_move.ts `props`): his vault's pictures do not
 * have it, so his entrance lays this on the floor where he stood as the vault takes over (boss_cines/headsman.gd), and it lies there,
 * flat and harmless, through the fight.
 */
export const STONE_LYING: Mob = {
  ...HEADSMAN_2,
  more: { ...HEADSMAN_2.more, turn: TURN_MOVE },
  bits: () => {
    const bits: Bit[] = [];
    stoneRod((part, piece, shape) => bits.push({ part, piece, shape }), LIES.c, LIES.along);
    return bits;
  },
};
