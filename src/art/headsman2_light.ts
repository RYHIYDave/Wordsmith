// THE HEADSMAN'S ENTRANCE, MOVE 2: THE LIGHT (src/art/headsman2_scene.ts says the scene and how its poses are said). Nothing of the
// game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `light`).
//
// THE REAL ACTION: a headsman done honing, who looks at what he has made. Straight out of the flick that ends his last stroke
// (headsman2_whet.ts FLICK, its spray still falling), with no rest: the axe lifted off his shoulder and stood up beside him on its foot,
// he straightens to his full height, his eyes along its edge, a glint running from horn to horn. His left arm goes on out of the flick,
// over and down, and hangs out at his side, the stone in his fist: well clear of his body, never before his belt or his hips.
//
// Its frames (30 a second; 28 frames, 0.9 s): 0 the flick's last; 11 the axe stood up, his arm down; to 27 held, still (the glint running
// 9 to 14). The axe stands where he stood it, its broad side to the eye, till he whips round (headsman2_turn.ts).

import { footwork } from './bosses3';
import { headsman2Bits } from './headsman2';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { add, mul, norm, solve, sub } from './skeleton';
import type { Motion, V3 } from './skeleton';
import { B, FPS, LOOK_EDGE, LOOK_LIGHT, R, ROUND, acted, hoodLag, lookAt, posedAt } from './headsman2_scene';
import type { Act, Look, Stand } from './headsman2_scene';
import { FLICK, PLANTS, STAND_FEET, STONE_R, axeOf, sparks, stoneRod, whetHead, whetStand } from './headsman2_whet';

export const LIGHT_NAME = 'The light';
const f = (n: number): number => n / 30;
/** Where in his work it takes over: the end of the flick (boss_cines/headsman.gd `wait` "out"). */
export const WHET_OUT = FLICK[1];
export const LIGHT_LONG = f(27);
/** The axe stood up to the light, till when. */
export const LIGHT_AT = { up: f(11), till: LIGHT_LONG };

/** THE AXE STOOD UP BESIDE HIM: on its foot at his right, its head over his shoulder's height, its broad side to the eye, its edge toward him. */
export const STOOD: Pick<Stand, 'eye' | 'pt' | 'out' | 'hold'> = { eye: [-52, -26, 109], pt: [-0.1, 0, 1], out: [1, 0, 0.1], hold: 68 };
/** His left hand, the stone in it, hung out at his side. */
export const STONE_HAND: V3 = [34, -15, 60];
const TALL: Omit<Stand, 'lh' | 'eye' | 'pt' | 'out' | 'hold'> = { az: ROUND, twist: 0, px: 0, py: 0, pz: -2, lean: 1, bend: 0, hunch: 4, le: [0.75, 0.5, -0.3], re: [-0.8, 0.3, -0.5] };
const FROM = whetStand(WHET_OUT);
const KEYS: Act[] = [
  { ...FROM, at: 0 },
  // (his arm carried on by the flick, up and over, before it falls)
  { ...FROM, at: f(1), lh: add(whetStand(WHET_OUT + f(1)).lh, [1, -0.5, -1]), eye: add(FROM.eye, [-0.6, -0.8, 1]) },
  // (the axe off his shoulder and up, its foot swung down past his right side; he straightens)
  { ...FROM, ...TALL, twist: -10, lean: 7, bend: 5, hunch: 10, at: f(4), lh: [48, -21, 101], eye: [4, -50, 93], pt: [0.72, -0.2, 0.35], out: [0.4, 0.7, 0.55], hold: 72 },
  { ...FROM, ...TALL, twist: -4, lean: 3, bend: 2, hunch: 6, at: f(8), lh: [44, -17, 73], eye: [-31, -42, 112], pt: [0.2, -0.1, 0.95], out: [0.95, 0.2, -0.05], hold: 69 },
  { ...TALL, ...STOOD, at: LIGHT_AT.up, lh: STONE_HAND },
  { ...TALL, ...STOOD, at: LIGHT_LONG, lh: STONE_HAND },
];
/** WHERE HE LOOKS: up off the edge to the axe in the light, and held there. */
const lightLook = (t: number): Look => lookAt([{ look: LOOK_LIGHT, from: f(1), to: f(10), lean: (k) => k ** 2.5 }], LOOK_EDGE, t);
export const LIGHT_MOTION: Motion = { keys: acted(KEYS, STAND_FEET, lightLook) };
/** How he stands at the end of it: where the turn begins. */
export const LIGHT_STAND: Act = KEYS[KEYS.length - 1];
export const LIGHT_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });
/** Where his head is at `t` of it (before it, in his honing). */
export const lightHead = (t: number): V3 => (t < 0 ? whetHead(WHET_OUT + t) : solve(B, posedAt(LIGHT_MOTION.keys, LIGHT_FEET, t)).head);

/** THE STONE IN HIS HAND at `t` of it: out of the flick as he held it to the steel, let hang down out of his fist as his arm comes down. */
const HONED = axeOf(WHET_OUT);
const HUNG_ALONG: V3 = norm([0.45, -0.3, -0.85]);
export function stoneHeld(t: number, hand: V3): { c: V3; along: V3 } {
  const u = Math.min(1, Math.max(0, t / LIGHT_AT.up));
  const k = u * u * (3 - 2 * u);
  // (its lower end the near one of the two it had on the steel)
  const was = norm(sub(HONED.horns[0], HONED.horns[1]));
  const along = norm(add(mul(was, 1 - k), mul(HUNG_ALONG, k)));
  return { c: add(hand, add(mul(HONED.out, -(STONE_R + 1.2) * (1 - k)), mul(HUNG_ALONG, 4 * k))), along };
}

/** HIS BITS IN THE LIGHT: his own; the stone in his left hand; the last sparks of the flick falling. */
export function lightBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: hoodLag(m.s.head, lightHead(m.t - 1 / FPS)), lit: true });
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  const s = stoneHeld(m.t, m.s.handL);
  stoneRod(put, s.c, s.along);
  if (!m.bare) sparks(WHET_OUT + m.t, put);
  return bits;
}

/** The glint running along the edge as he looks up it, gone by the end. */
const sightGlint = (t: number): number => (t < f(9) ? 0 : t < f(14) ? (t - f(9)) / f(5) : t < f(23) ? 1 : Math.max(0, 1 - (t - f(23)) / f(4)));
export const LIGHT_MOVE: MobMove = { name: LIGHT_NAME, motion: LIGHT_MOTION, rest: R, feet: LIGHT_FEET, glint: sightGlint };
