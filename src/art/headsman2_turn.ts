// THE HEADSMAN'S ENTRANCE, MOVE 3: HE TURNS ON YOU (src/art/headsman2_scene.ts says the scene). Nothing of the game's art imports it;
// it is painted only by tools/godot_bake_entrance_move.ts (list `turn`).
//
// THE REAL ACTION: a man who has heard someone beside him. Still over the list, then all at once: his hood snaps up and round to you; he says
// his line; his hand lets the list go (it drops, its top falling down onto the rest); he whips round on the balls of his feet toward you,
// the axe caught up off its foot and swung across before him, upright, its broad side to the eye all the way, and its spike driven into the
// floor before him; and he is down in the crouch his vault springs from. ITS LAST FRAME IS HIS VAULT'S FRAME AT VAULT_FROM
// (art/headsman2_moves.ts h2Vault: the crouch behind the planted haft), pose for pose and foot for foot, so that the vault, begun there, goes
// on from it with no jump.
//
// Its frames (30 a second; 80 frames, 2.6 s): 0 still; 2 the hood snapped round; 2 to 69 held, his line said (SAY_HOLD); 70 the list
// let go; 70 to 79 the whip round and down.

import { footwork, plantOf } from './bosses3';
import { headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { HEADSMAN_2 } from './headsman2_moves';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { posedOfMob } from './new_mobs3';
import { heading, solve } from './skeleton';
import type { Key3, Motion, Posed, V3 } from './skeleton';
import { axeWay } from './headsman2';
import { B, FPS, LOOK_HERO, LOOK_NAME, R, along1, bonesOf, hoodLag, lookAt, posedAt } from './headsman2_scene';
import type { Look } from './headsman2_scene';
import { LIST_AT, LIST_FEET, LIST_LONG, LIST_MOTION, LIST_STAND, handAt, listBits, listHead } from './headsman2_list';
import { PLANTS, STAND_FEET } from './headsman2_whet';

export const TURN_NAME = 'He turns on you';
const f = (n: number): number => n / 30;
/** HE SAYS HIS LINE STANDING: after the hood snaps round, he holds, the list alight in his hand, for the length of his voiced line
 * ("Your name is on my list.", 2.14 s) and a breath more, and only then lets the list go and whips round. */
export const SAY_HOLD = f(67);
export const TURN_LONG = f(12) + SAY_HOLD;
/** Where in his vault the turn ends and the vault takes over (seconds into its pictures: the crouch, the spike planted). */
export const VAULT_FROM = 0.24;
/** When he lets the list go. */
export const LET_GO = f(3) + SAY_HOLD;
/** A frame of the whip round, after the hold. */
const fh = (n: number): number => f(n) + SAY_HOLD;

/** His vault's pose there, all of it but his feet (the footwork's), and not what the painter keeps of how it was mixed. */
const VAULT_POSED = posedOfMob(HEADSMAN_2, 'vault', VAULT_FROM);
const VAULT: Record<string, number> = {};
for (const [k, v] of Object.entries(VAULT_POSED)) if (!/^[lr]f[xyzpt]$/.test(k) && typeof v === 'number') VAULT[k] = v;
const VL = plantOf(B, 'L', VAULT_POSED as unknown as P, R);
const VR = plantOf(B, 'R', VAULT_POSED as unknown as P, R);

/**
 * WHERE HE LOOKS: the snap up and round to you in two frames, no swing past it; then dead still on you through his whole line; and still
 * on you while his body turns and gathers under it, into the vault's own look.
 */
const VAULT_LOOK: Look = { az: VAULT.faceTurn, up: VAULT.faceUp, tilt: VAULT.faceTilt };
const turnLook = (t: number): Look =>
  lookAt([
    { look: LOOK_HERO, from: 0, to: f(2), ease: (k) => k ** 1.5 },
    { look: VAULT_LOOK, from: fh(3), to: fh(10) },
  ], LOOK_NAME, t);

/** His feet: from where they stood at his list, round on the spot to where his vault's crouch has them. */
export const TURN_FEET = footwork(B, {
  L: { start: PLANTS.L, moves: [{ t0: fh(4), t1: fh(9), to: VL, lift: 6 }] },
  R: { start: PLANTS.R, moves: [{ t0: fh(5), t1: fh(10), to: VR, lift: 6 }] },
});

const AT_LIST = bonesOf(LIST_STAND, STAND_FEET) as unknown as Record<string, number>;
const S_LIST = solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, LIST_LONG));
const S_VAULT = solve(B, VAULT_POSED);
/** The whip round, `k` of it by each frame after he lets the list go: it gathers, goes, and stops into the crouch. */
const WHIP: readonly (readonly [number, number])[] = [[0, 0], [2, 0], [4, 0.09], [6, 0.38], [8, 0.74], [10, 0.94], [12, 1]];
const whip = (t: number): number => along1(WHIP.map((w) => fh(w[0])), WHIP.map((w) => w[1]), t);
/** His hands on their way: his right brings the axe up off its foot and across before him; his left goes out to balance him, then onto the haft. */
const arc = (a: V3, m: V3, b: V3, k: number): V3 => [0, 1, 2].map((i) => (1 - k) * (1 - k) * a[i] + 2 * k * (1 - k) * m[i] + k * k * b[i]) as unknown as V3;
const RIGHT = (k: number): V3 => arc(S_LIST.handR, [2, -50, 104], S_VAULT.handR, k);
const LEFT = (k: number): V3 => arc(S_LIST.handL, [40, 2, 92], S_VAULT.handL, k);
/** (the edge said as the vault says it by the end; painted leading all the way: art/headsman2.ts leadingEdge) The way the haft leans: upright all the way across, foot a little behind the head as it is thrown. */
const HAFT = (k: number): V3 => {
  const p = S_VAULT.point;
  const a = S_LIST.point;
  return arc(a, [0.1, -0.12, 1], p, k);
};
const poseAt = (t: number): P => {
  const k = whip(t);
  // (the breath of his line: his back a hair, and no more)
  const breath = t > f(4) && t < fh(2) ? 0.6 * Math.sin(((t - f(4)) / (fh(2) - f(4))) * Math.PI * 2) : 0;
  const q: Record<string, unknown> = {};
  for (const key of ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'lk', 'rk', 'lkUp', 'rkUp', 'le', 're', 'draw', 'gale', 'out'] as const) {
    const a = AT_LIST[key] ?? (R as unknown as Record<string, number>)[key] ?? 0;
    const b = VAULT[key] ?? (R as unknown as Record<string, number>)[key] ?? 0;
    q[key] = a + (b - a) * k;
  }
  q.hunch = (AT_LIST.hunch + breath) * (1 - k);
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
/** Where his head is at `t` of it (before it, at the end of his list). */
const turnHead = (t: number): V3 => (t < 0 ? listHead(LIST_LONG + t) : solve(B, posedAt(TURN_MOTION.keys, TURN_FEET, t)).head);

/** Where the list's top was when he let it go (it falls from there). */
const LET_GO_HAND: V3 = handAt(LIST_LONG);

/** HIS BITS AS HE TURNS: his own; the list in his hand till he lets it go, then falling down onto itself. */
export function turnBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: hoodLag(m.s.head, turnHead(m.t - 1 / FPS)), lead: 1, lit: true });
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  const since = LIST_LONG - LIST_AT.out + m.t;
  if (m.t < LET_GO) listBits(put, m.s.handL, 1, 1, -1, since);
  else listBits(put, LET_GO_HAND, 1, Math.max(0, 1 - (m.t - LET_GO) / 0.15), m.t - LET_GO, since);
  return bits;
}

export const TURN_MOVE: MobMove = { name: TURN_NAME, motion: TURN_MOTION, rest: R, feet: TURN_FEET };

/**
 * THE LIST AS IT LIES WHEN THE TURN IS OVER: him not drawn, only the list, as the turn's last frame has it, on his canvas and his
 * stage (the same pixels). Baked as a picture of its own (tools/godot_bake_entrance_move.ts `props`): his vault's pictures do not
 * have it, so his entrance lays this on the floor where he stood as the vault takes over (boss_cines/headsman.gd), and it lies there,
 * flat and harmless, through the fight.
 */
export const LIST_LYING: Mob = {
  ...HEADSMAN_2,
  more: { ...HEADSMAN_2.more, turn: TURN_MOVE },
  bits: (_st, m) => {
    const bits: Bit[] = [];
    listBits((part, piece, shape) => bits.push({ part, piece, shape }), LET_GO_HAND, 1, 0, m.t - LET_GO);
    return bits;
  },
};
