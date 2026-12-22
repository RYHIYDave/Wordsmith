// THE HEADSMAN'S ENTRANCE, MOVE 1: THE WHETSTONE (src/art/headsman2_scene.ts says the scene and how its poses are said).
// Nothing of the game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `whet`).
//
// THE REAL ACTION: a man who works on a long blade held up before him. The haft lies back over his right shoulder, his right hand on it at
// his chest; the axe's head is out beside him, its edge up, its broad side to the eye; the stone is set on the edge by his cheek and DRAWN
// OUT along the whole of it, away from him, slowly, bearing down, the steel giving a little under it; at the far horn it is flicked off
// hard; his arm swings back clear of the blade, and he rests a moment, the edge catching the light. ONLY HIS ARM, HIS SHOULDER AND A
// LITTLE OF HIS UPPER BACK WORK: his hips and his feet stand still, and nothing is near them (the owner of how he honed before, 22 Dec 2026:
// "It looks like he's humping the axe", "The sharpening animation as a whole is too fast").
//
// IT GOES ROUND: it is his work while he waits (boss_cine.gd `wait`) and the first thing seen of him close; its last frame is its first. The
// scene goes on out of it at the end of a flick (headsman2_light.ts WHET_OUT). Its frames (30 a second; 58 frames, 1.9 s, the 58th the 1st again): 0 the stone set; 0 to 33 THE STROKE, 1.1 s,
// a thin run of sparks growing as it goes, falling to the stones; 33 to 36 THE FLICK, the big spray thrown out on past the far horn; to 48
// his arm swung back clear; to 57 the rest, and the stone set again.

import { footwork } from './bosses3';
import type { Plant } from './bosses3';
import { BLADE_OUT, BLADE_TALL, axe2Of, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { add, mul, norm, solve, sub } from './skeleton';
import type { Motion, V3 } from './skeleton';
import { B, FPS, LOOK_EDGE, R, ROUND, acted, feetOf, hoodLag, posedAt, standAt, standAxe } from './headsman2_scene';
import type { Act, Stand } from './headsman2_scene';

/** The move's name (its MobMove's: the painter knows it by this). */
export const WHET_NAME = 'The whetstone';
const f = (n: number): number => n / 30;
/** Its length, and its stroke (seconds): when the stone is on the steel; and the flick off its end. */
export const WHET_LONG = f(57);
export const STROKES: ReadonlyArray<readonly [number, number]> = [[f(0), f(33)]];
export const FLICK: readonly [number, number] = [f(33), f(36)];

/** The stone's half-thickness; how far out from its face his hand is. */
export const STONE_R = 2.2;
export const HAND_OFF = STONE_R * 2 + 1.2;
type Axe = ReturnType<typeof axe2Of>;
/**
 * The stone's place on the edge of the axe `A`, `k` of the way from the far horn (0) to the near one (1): ON THE EDGE AS IT IS
 * DRAWN, bowed out in its middle (art/headsman2.ts bladeSkin: BLADE_OUT less 5 for the square of how far along from the middle).
 */
export function edgeOf(A: Axe, k: number): V3 {
  const half = BLADE_TALL / 2;
  const b = (half - 1) * (1 - 2 * k);
  const pt = norm(sub(A.horns[0], A.horns[1]));
  return add(A.eye, add(mul(A.out, 1.5 + BLADE_OUT - 5 * (b / half) ** 2), mul(pt, 1.5 + b)));
}

/** HIS FEET, planted where they stand through all of his work and the light. */
export const PLANTS: Record<'L' | 'R', Plant> = { L: { at: [13, -8], turn: -70 }, R: { at: [-12, 4], turn: -125 } };
export const WHET_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });
export const STAND_FEET: P = feetOf(PLANTS);

/** HOW HE STANDS TO IT: bowed a little over the stone, the haft back over his right shoulder, the head held out beside him. */
export const HONE: Stand = {
  az: ROUND, twist: -18, px: 0, py: 0, pz: -4, lean: 10, bend: 9, hunch: 16,
  eye: [18, -36, 74], pt: [0.86, -0.27, -0.42], out: [0.4, 0.28, 0.85], hold: 74,
  lh: [0, 0, 0], le: [0.7, 0.3, -0.5], re: [-0.8, 0.2, -0.5],
};
/** Where along the edge the stone is set, and where it leaves it (its horns: 1 the near, 0 the far). */
const SET = 0.95;
const OFF = 0.07;
/** A key of it: the stone (or his hand) at `k` along the edge, `lift` off it, `more`; his shoulder and upper back `work` into the stroke (0 set, 1 at its end); the steel giving `dip`. */
const honing = (n: number, k: number, lift: number, work: number, dip: number, more: V3 = [0, 0, 0]): Act => {
  const p: Stand = { ...HONE, twist: HONE.twist + 7 - 14 * work, bend: HONE.bend - 1 + 3 * work, hunch: HONE.hunch - 2 + 5 * work, eye: add(HONE.eye, [0, 0, -dip]) };
  const A = standAxe(p);
  return { ...p, at: f(n), lh: add(add(edgeOf(A, k), mul(A.out, HAND_OFF + lift)), more) };
};
/** How far along the stroke he is, `u` of its time: set down, then drawn on evenly, slowing a hair as it nears the end. */
const drawn = (u: number): number => (u < 0.12 ? (u * u) / 0.24 : (u - 0.06)) / 0.94;
const KEYS: Act[] = [
  // (a key at every third frame of the stroke, so that the stone keeps to the edge as it bows)
  ...Array.from({ length: 12 }, (_, i): Act => {
    const u = drawn(i / 11);
    return honing(i * 3, SET + (OFF - SET) * u, 0, u, 1.4 * Math.sin(Math.PI * Math.min(1, u * 0.62)));
  }),
  // (THE FLICK: off the far horn, up and out)
  honing(35, 0.17, 6, 1.02, 0, [0, 0, 2]),
  honing(37, 0.34, 11, 0.95, 0, [0, 1, 3]),
  // (back over it, well clear of the steel)
  honing(43, 0.62, 17, 0.45, 0, [0, 3, 0]),
  honing(48, 0.98, 11, 0.06, 0),
  // (the rest: the stone held over the edge; and set)
  honing(53, SET, 8, 0, 0),
  honing(57, SET, 0, 0, 0),
];
export const WHET_MOTION: Motion = { keys: acted(KEYS, STAND_FEET, () => LOOK_EDGE) };
/** Where his head is at `t` of it (it goes round). */
export const whetHead = (t: number): V3 => solve(B, posedAt(WHET_MOTION.keys, WHET_FEET, t < 0 ? t + WHET_LONG : t)).head;
/** As he stands to it at `t` of it: at the flick's end, where the light begins. */
export const whetStand = (t: number): Stand => standAt(KEYS, t);
/** The axe as held at `t` of it. */
export function axeOf(t: number): Axe {
  const q = posedAt(WHET_MOTION.keys, WHET_FEET, t);
  return axe2Of(solve(B, q), q);
}
/** The axe as he holds it as the stone is set. */
export const A0: Axe = axeOf(0);

/** Whether the stone is on the steel at `t` of the whetstone. */
export const stoneOn = (t: number): boolean => STROKES.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6);
/** Where the stone touches the edge at `t` of the whetstone: from his left hand as he is posed then, on in toward the edge. */
export function stoneAt(t: number): V3 {
  const q = posedAt(WHET_MOTION.keys, WHET_FEET, t);
  return add(solve(B, q).handL, mul(axe2Of(solve(B, q), q).out, -HAND_OFF));
}

/** THE WHETSTONE: a stick of grey stone, quieter than his steel (a place's grey, not a glow). */
const STONE: Ramp = ['#24223a', '#24223a', '#5e5b7c', '#9a97b8', '#9a97b8'];
/** The stone in his left hand: along the edge in his fingers, its face toward the steel (`out`: the way the edge faces). */
export function stoneBits(put: (part: string, piece: string, shape: Bit['shape']) => void, hand: V3, A: Axe = A0): void {
  const along = norm(sub(A.horns[0], A.horns[1]));
  stoneRod(put, add(hand, mul(A.out, -(STONE_R + 1.2))), along);
}
/** The stone itself, its middle at `c`, lying `along`. */
export function stoneRod(put: (part: string, piece: string, shape: Bit['shape']) => void, c: V3, along: V3): void {
  put('stone', 'stone', { k: 'rod', a: add(c, mul(along, 8)), b: add(c, mul(along, -8)), ra: STONE_R, rb: STONE_R, ramp: STONE });
}

/**
 * THE SPARKS, by the scene's clock (`t`: seconds since the whetstone began, on through the moves after it, so that the last of them fall
 * on into the light): a thin run of them where the stone is, growing as the stroke goes, thrown on along it and falling a long way to the
 * stones; and off its end, with the flick, the big spray, out past the far horn.
 */
const FROM = Array.from({ length: Math.round((FLICK[1] + 1e-9) * 60) + 1 }, (_, i) => stoneAt(Math.min(i / 60, STROKES[0][1])));
export function sparks(t: number, put: (part: string, piece: string, shape: Bit['shape']) => void): void {
  const [S0, S1] = STROKES[0];
  const on = norm(sub(A0.horns[0], A0.horns[1]));
  for (const round of [-WHET_LONG, 0]) {
    for (let i = 0; i < FROM.length; i++) {
      const born = i / 60;
      const age = t - (born + round);
      if (age < 0 || age > 0.95) continue;
      const flick = born >= S1 - 0.02;
      const grown = Math.min(1, (born - S0) / (S1 - S0));
      const many = flick ? 16 : 0.6 + 2.2 * grown;
      for (let j = 0; j < many; j++) {
        if (j + 1 > many && hash(i, j, 70) > many - j) continue;
        const life = (flick ? 0.35 : 0.3) + (flick ? 0.55 : 0.4) * hash(i, j, 71);
        if (age > life) continue;
        const fast = flick ? 110 + 190 * hash(i, j, 72) : 35 + 55 * hash(i, j, 72);
        const wild = flick ? 0.75 : 0.5;
        const way = norm(add(mul(on, 1), [wild * (hash(i, j, 74) - 0.3), wild * (hash(i, j, 75) - 0.6), 0.55 + (flick ? 0.7 : 0.4) * hash(i, j, 76)]));
        const at = (a: number): V3 => add(add(FROM[i], mul(way, fast * a)), [0, 0, -190 * a * a]);
        const p = at(age);
        if (p[2] < 0.8) continue;
        const hot = 1 - age / life;
        put('sparks', 'sparks', { k: 'mote', p, c: hot > 0.62 ? FLAME[4] : hot > 0.28 ? FLAME[3] : FLAME[2], size: flick && hot > 0.5 ? 2 : 1 });
        // (its streak: where it was a moment before)
        const was = at(Math.max(0, age - 0.018));
        if (hot > 0.3 && was[2] > 1) put('sparks', 'sparks', { k: 'mote', p: was, c: FLAME[3], size: 1 });
      }
    }
    const s = t - round;
    if (s >= S0 && s <= S1 + 0.05) put('sparks', 'sparks', { k: 'glow', p: FROM[Math.min(FROM.length - 1, Math.round(s * 60))], c: FLAME[3], r: s >= S1 - 0.02 ? 17 : 5 + 5 * ((s - S0) / (S1 - S0)), a: s >= S1 - 0.02 ? 0.7 : 0.45 });
  }
}

/** HIS BITS IN THE WHETSTONE: his own, the stone in his left hand, and (with the effects on) the sparks. */
export function whetBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, { hoodLag: hoodLag(m.s.head, whetHead(m.t < 1 / FPS ? m.t + WHET_LONG - 1 / FPS : m.t - 1 / FPS)), lit: true });
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  stoneBits(put, m.s.handL, axe2Of(m.s, m.q));
  if (!m.bare) sparks(m.t, put);
  return bits;
}

/** The edge catching the light as he rests (the painter's own: headsman2Bits `m.glint`). */
const whetGlint = (t: number): number => (t < f(46) ? 0 : Math.sin(Math.PI * Math.min(1, (t - f(46)) / f(10))));

export const WHET_MOVE: MobMove = { name: WHET_NAME, motion: WHET_MOTION, rest: R, feet: WHET_FEET, glint: whetGlint };
