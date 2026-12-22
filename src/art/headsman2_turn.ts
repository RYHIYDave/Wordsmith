// THE HEADSMAN'S ENTRANCE, MOVE 3: HE TURNS ON YOU (src/art/headsman2_scene.ts says the scene). Nothing of the game's art imports it;
// it is painted only by tools/godot_bake_entrance_move.ts (list `turn`).
//
// THE REAL ACTION: a man who has heard someone beside him. Tall in the light, his eyes along his edge, then all at once: his hood snaps round
// to you, on the very knock of the whetstone he let go of (headsman2_light.ts); it hops once, knocks again and lies. He says his line, dead
// still, the axe upright beside him; said, he whips round on the balls of his feet toward you, falling into his crouch as he goes,
// the axe caught up off its foot and swung across before him, upright, its broad side to the eye all the way, and its spike driven into the
// floor before him; and he is down in the crouch his vault springs from. ITS LAST FRAME IS HIS VAULT'S FRAME AT VAULT_FROM
// (art/headsman2_moves.ts h2Vault: the crouch behind the planted haft), pose for pose and foot for foot, so that the vault, begun there, goes
// on from it with no jump.
//
// Its frames (30 a second): 0 still; 1 to 2 the hood snapped round, the stone's first knock on the 1st; 5 its second, and it lies; still
// from 2 on; 7 his line begun (SAY), said (SAY_HOLD); then in 10 frames the whip round and down.

import { footwork, plantOf } from './bosses3';
import { headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { HEADSMAN_2 } from './headsman2_moves';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { posedOfMob } from './new_mobs3';
import { heading, solve } from './skeleton';
import type { Key3, Motion, Posed, V3 } from './skeleton';
import { axeWay } from './headsman2';
import { B, FPS, LOOK_HERO, LOOK_LIGHT, R, along1, bonesOf, hoodLag, lookAt, posedAt } from './headsman2_scene';
import type { Look } from './headsman2_scene';
import { LIGHT_FEET, LIGHT_LONG, LIGHT_MOTION, LIES, LIGHT_STAND, STONE_DOWN, STONE_REST, WHET_OUT, fingersBits, lightHead, stoneAtLight } from './headsman2_light';
import { PLANTS, STAND_FEET, stoneRod } from './headsman2_whet';

export const TURN_NAME = 'He turns on you';
const f = (n: number): number => n / 30;
/** HIS LINE'S LENGTH, voiced ("Sharp enough to take your head.": godot/assets/voices/real/headsman_m3_1.ogg), seconds. SAID HERE AND NOWHERE
 * ELSE: the bake writes it, and every time that hangs on it, for the stage (STAGE_TIMES, below). A new recording: this number, the bake,
 * tests/headsman2_entrance.test.ts. */
export const VOICE = 2.018707;
/** When he begins it: a breath (0.2 s) after his hood has snapped round (the 1st frame) and the stone knocked, the stone lying still by then. */
export const SAY = f(7);
/** HE SAYS IT STANDING: from there he holds for the whole of it and a tenth of a second more, and only then whips round. */
export const SAY_HOLD = f(Math.ceil((VOICE + 0.1) * 30 - 1e-6));
export const TURN_LONG = SAY + SAY_HOLD + f(10);
/** Where in his vault the turn ends and the vault takes over (seconds into its pictures: the crouch, the spike planted). */
export const VAULT_FROM = 0.24;
/** A frame of the whip round, after the hold (its 2nd the first he moves from). */
const fh = (n: number): number => f(n - 2) + SAY + SAY_HOLD;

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

/** HIS BITS AS HE TURNS: his own (his hood's point at rest as soon as the snap is done, and still till he whips round); the stone falling, then lying. */
export function turnBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: m.t > f(1.5) && m.t < fh(2) ? [0, 0, 0] : hoodLag(m.s.head, turnHead(m.t - 1 / FPS)), lead: 1, lit: true });
  const s = stoneAtLight(LIGHT_LONG + m.t, m.s.handL);
  stoneRod((part, piece, shape) => bits.push({ part, piece, shape }), s.c, s.along);
  // (his hand open since he let it go, till he moves again)
  fingersBits((part, piece, shape) => bits.push({ part, piece, shape }), m.s.elbowL, m.s.handL, 1 - Math.min(1, Math.max(0, (m.t - fh(2)) / f(3))));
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

/** THE SCENE'S TIMES FOR THE STAGE (seconds): written by the bake into godot/scripts/headsman_entrance_times.gd, which boss_cines/headsman.gd reads. */
export const STAGE_TIMES: Readonly<Record<string, readonly [number, string]>> = {
  OUT: [WHET_OUT, 'how far round his work the scene takes over: the end of the flick'],
  LIGHT: [LIGHT_LONG, 'the light, to the first frame of the turn'],
  TURN: [TURN_LONG, 'the turn, to the vault taking over'],
  SNAP: [f(1), 'in the turn: his hood snapping round'],
  STONE_DOWN: [STONE_DOWN - LIGHT_LONG, 'in the turn: the first knock of the stone he let go of'],
  STONE_REST: [STONE_REST - LIGHT_LONG, 'in the turn: its second, softer'],
  SAY: [SAY, 'in the turn: his line begun'],
  VOICE: [VOICE, 'how long his line is, voiced'],
  WHIP: [SAY + SAY_HOLD - f(1), 'in the turn: his line done, the whip round'],
  FROM: [VAULT_FROM, "where in his vault's pictures it takes over"],
};
