// THE HEADSMAN'S ENTRANCE, MOVE 1: THE WHETSTONE (src/art/headsman2_scene.ts says the scene and why every pose is turned round).
// Nothing of the game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `whet`).
//
// THE REAL ACTION: a mower whetting his scythe. The snath held slanting across the body in the right hand, its foot back and low,
// the blade up before him with its edge turned toward him; the stone in the left hand laid on the edge at the blade's near horn and
// driven up it in one long stroke to the far horn and off, flicked away; back to the near horn, outside the steel, and again. THE
// TARGET: the edge as it is drawn (bowed out in its middle: edgeOf), the stone on it every frame of a stroke. Each stroke is the whole
// body: drawn back and down onto the back foot, then driven forward and up onto the front with the stone, the hips first. Sparks
// come off where the stone meets the steel, thrown on up the stroke and falling: a long spray.
//
// Its frames (30 a second; 31 frames, 1.0 s): 0 to 6 at the near horn, the stone set, a slow draw back (the camera is coming to him);
// 6 to 9 coiled; STROKE ONE 9 to 13; off 14; back round outside the steel 14 to 18; pressed on 19 to 20; STROKE TWO 20 to 23, the
// longer and the harder; flicked high 25; the honed edge held up and looked at 25 to 30 (it glints), where the list begins.

import { footwork, plantOf } from './bosses3';
import { BLADE_OUT, BLADE_TALL, axe2Of, axed, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { about, add, cross, heading, mul, norm, solve, sub } from './skeleton';
import type { Motion, Posed, V3 } from './skeleton';
import { B, R, ROUND, gripOf, leftElbow, posedAt, smoothed, turned, turnedPlant, turnedV } from './headsman2_scene';

/** The move's name (its MobMove's: the painter knows it by this). */
export const WHET_NAME = 'The whetstone';
/** Its length, and its strokes (seconds): when the stone is on the steel. */
export const WHET_LONG = 1.0;
export const STROKES: ReadonlyArray<readonly [number, number]> = [
  [9 / 30, 13 / 30],
  [20 / 30, 23 / 30],
];

// HOW THE AXE IS HELD all through (found so that the haft is clear of both legs, both horns within his left arm's reach and his
// right hand within his right's, 46: tools/whet_grip_probe.ts did the sums): his right hand low before him and out to his right,
// the haft running forward, to his left and up at 40 degrees, the edge turned back toward his left hand. (Said facing ahead.)
const HAND: V3 = [16, -24, 52];
const PT = heading(40, 40);
const SIDE = norm(cross(PT, [0, 0, 1]));
const OUT = about(SIDE, PT, 180);
const AXE: P = gripOf(HAND, PT, OUT, 1);
/** At the end the axe turned a little in his grip and lifted, the honed edge brought round to the light. */
export const AXE_UP: P = gripOf([18, -22, 60], heading(40, 52), about(norm(cross(heading(40, 52), [0, 0, 1])), heading(40, 52), 200), 1);
/** The stone's half-thickness. */
export const STONE_R = 2.2;
type Axe = ReturnType<typeof axe2Of>;

/**
 * The stone's place on the edge of the axe `A`, `k` of the way from the far horn (0) to the near one (1): ON THE EDGE AS IT IS
 * DRAWN, bowed out in its middle (art/headsman2.ts bladeSkin: BLADE_OUT less 5 for the square of how far along from the middle),
 * not on the straight line between the horns, which runs 4.5 inside the steel at the middle.
 */
export function edgeOf(A: Axe, k: number): V3 {
  const half = BLADE_TALL / 2;
  const b = (half - 1) * (1 - 2 * k);
  const pt = norm(sub(A.horns[0], A.horns[1]));
  return add(A.eye, add(mul(A.out, 1.5 + BLADE_OUT - 5 * (b / half) ** 2), mul(pt, 1.5 + b)));
}
/** How far out from the stone's face his hand is. */
export const HAND_OFF = STONE_R * 2 + 1.2;
/** Where his left hand is for the stone at `p` on the edge: the stone outside the edge (the edge faces him), his hand outside the stone. */
const handOf = (A: Axe, p: V3, lift = 0): V3 => add(p, mul(A.out, HAND_OFF + lift));

// (his body through it, said facing ahead: bent to the edge; each stroke drawn back onto the back foot, then driven on onto the front)
const BODY: P = { yaw: R.yaw + 14, twist: R.twist + 10, faceTurn: R.faceTurn + 22, faceUp: R.faceUp - 14, pitch: R.pitch + 3 };
const COIL: P = { px: R.px - 3.5, pz: R.pz - 4, yaw: R.yaw + 22, twist: R.twist + 16, faceTurn: R.faceTurn + 20, faceUp: R.faceUp - 13, pitch: R.pitch - 1, bend: R.bend + 1 };
const DRIVE: P = { px: R.px + 4.5, pz: R.pz - 3, yaw: R.yaw + 2, twist: R.twist - 6, faceTurn: R.faceTurn + 14, faceUp: R.faceUp - 15, pitch: R.pitch + 10, bend: R.bend + 6 };
const OVER: P = { px: R.px + 3.5, pz: R.pz - 1.5, yaw: R.yaw - 2, twist: R.twist - 10, faceTurn: R.faceTurn + 6, faceUp: R.faceUp - 12, pitch: R.pitch + 7, bend: R.bend + 4 };
const UP: P = { px: R.px + 1, pz: R.pz - 0.5, yaw: R.yaw + 8, twist: R.twist + 2, faceTurn: R.faceTurn + 14, faceUp: R.faceUp + 4, pitch: R.pitch, bend: R.bend + 1 };

/** A pose `k` of the way from `a` to `b` (each number of it; what one does not say, as his rest has it). */
const mixed = (a: P, b: P, k: number): P => {
  const out: Record<string, number> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = ((a as Record<string, number>)[key] ?? (R as unknown as Record<string, number>)[key]) as number;
    const y = ((b as Record<string, number>)[key] ?? (R as unknown as Record<string, number>)[key]) as number;
    out[key] = x + (y - x) * k;
  }
  return out as P;
};
/** A key's pose: his body, his axe, his left hand at `h` (said facing ahead), its elbow toward `want`; turned round. */
const leftAt = (h: V3, want: V3, body: P, axe: P = AXE): P => turned(leftElbow({ ...body, ...axe, lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2] }, want));

function keysOf(A: Axe): Motion {
  // (the axe `A` is as held, turned round: the stone's places on it turned back to be said facing ahead)
  const ahead = (v: V3): V3 => turnedV(v, -ROUND);
  const on = (k: number, lift = 0): V3 => ahead(handOf(A, edgeOf(A, k), lift));
  // (round outside the steel from the far horn back to the near: out clear of the edge first, then down, then in)
  const clear = (k: number): V3 => add(on(k, 16), [0, 0, 2]);
  const f = (n: number): number => n / 30;
  return {
    keys: [
      { at: 0, pose: leftAt(on(1, 1), [-0.2, 0.7, -0.6], BODY) },
      { at: f(6), pose: leftAt(on(1.05, 1), [-0.2, 0.7, -0.62], { ...BODY, pz: R.pz - 1 }), ease: 'io' },
      { at: f(9), pose: leftAt(on(1), [-0.2, 0.7, -0.65], COIL), ease: 'io' },
      // (up the edge as it bows: a key at every frame of the stroke, so that the stone keeps to it)
      { at: f(10), pose: leftAt(on(0.84), [-0.1, 0.75, -0.6], mixed(COIL, DRIVE, 0.3)), ease: 'in' },
      { at: f(11), pose: leftAt(on(0.58), [0.0, 0.8, -0.5], mixed(COIL, DRIVE, 0.65)), ease: 'lin' },
      { at: f(12), pose: leftAt(on(0.31), [0.05, 0.8, -0.45], mixed(COIL, DRIVE, 0.9)), ease: 'lin' },
      // (to just short of the far horn's tip: at the tip his arm is at its full reach and the stone would fall short of it)
      { at: f(13), pose: leftAt(on(0.07), [0.1, 0.8, -0.4], DRIVE), ease: 'lin' },
      { at: f(15), pose: leftAt(add(on(-0.1, 10), [0, 0, 8]), [0.2, 0.8, -0.5], OVER), ease: 'out' },
      // (on round out clear of the steel, not straight back the way it came)
      { at: f(16), pose: leftAt(add(on(-0.05, 18), [0, 0, 7]), [0.2, 0.8, -0.5], OVER), ease: 'io' },
      { at: f(17), pose: leftAt(clear(0.4), [0.1, 0.7, -0.6], { ...BODY, pz: R.pz - 1.5 }), ease: 'io' },
      { at: f(18.5), pose: leftAt(clear(1.12), [-0.1, 0.7, -0.6], COIL), ease: 'io' },
      { at: f(20), pose: leftAt(on(1), [-0.2, 0.7, -0.65], { ...COIL, pz: R.pz - 5, px: R.px - 4.5 }), ease: 'io' },
      { at: f(21), pose: leftAt(on(0.76), [0.25, 0.8, -0.5], mixed({ ...COIL, pz: R.pz - 5, px: R.px - 4.5 }, { ...DRIVE, px: R.px + 6 }, 0.35)), ease: 'in' },
      { at: f(22), pose: leftAt(on(0.4), [0.15, 0.8, -0.45], mixed({ ...COIL, pz: R.pz - 5, px: R.px - 4.5 }, { ...DRIVE, px: R.px + 6 }, 0.75)), ease: 'lin' },
      { at: f(23), pose: leftAt(on(0.07), [0.1, 0.8, -0.4], { ...DRIVE, px: R.px + 6, pitch: R.pitch + 12 }), ease: 'lin' },
      { at: f(25), pose: leftAt(add(on(-0.15, 12), [0, 0, 12]), [0.2, 0.8, -0.3], OVER), ease: 'out' },
      // (the stone hand out clear of the steel, the axe brought up and round to the light: he looks at the edge)
      { at: f(28), pose: leftAt(add(on(0, 20), [-2, 4, -4]), [0.1, 0.7, -0.6], UP, AXE_UP), ease: 'io' },
      { at: WHET_LONG, pose: leftAt(add(on(0, 20), [-4, 6, -8]), [0.1, 0.6, -0.7], UP, AXE_UP), ease: 'io' },
    ],
  };
}

/** HIS FEET, turned round with him and planted where they stand in his guard: they hold through the strokes (his weight goes over them). */
export const PLANTS = { L: turnedPlant(plantOf(B, 'L', {}, R)), R: turnedPlant(plantOf(B, 'R', {}, R)) };
export const WHET_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });

/** THE AXE AS HE HOLDS IT IN THE STROKES, measured from him posed (not from his rest): the stone's path is laid on it. */
function heldAxe(A: Axe): Axe {
  const m = axed(keysOf(A), R);
  const q = posedAt(m.keys, WHET_FEET, STROKES[0][0]);
  return axe2Of(solve(B, q), q);
}
const A_REST = ((): Axe => {
  const q = { ...R, ...turned(AXE) } as Posed;
  return axe2Of(solve(B, q), q);
})();
/** The axe as held through the strokes (turned round with him): its edge, its horns, the way it faces. */
export const A0: Axe = heldAxe(heldAxe(A_REST));
export const WHET_MOTION: Motion = smoothed(axed(keysOf(A0), R));
/** The pose it ends in (said turned round, as the keys are): where the list begins. */
export const WHET_END: P = WHET_MOTION.keys[WHET_MOTION.keys.length - 1].pose as P;

/** Whether the stone is on the steel at `t` of the whetstone. */
export const stoneOn = (t: number): boolean => STROKES.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6);
/** Where the stone touches the edge at `t` of the whetstone: from his left hand as he is posed then, on in toward the edge. */
export function stoneAt(t: number): V3 {
  const q = posedAt(WHET_MOTION.keys, WHET_FEET, t);
  return add(solve(B, q).handL, mul(A0.out, -HAND_OFF));
}

/** THE WHETSTONE: a stick of grey stone, quieter than his steel (a place's grey, not a glow). */
const STONE: Ramp = ['#24223a', '#24223a', '#5e5b7c', '#9a97b8', '#9a97b8'];
/** The stone in his left hand: along the edge in his fingers, its face toward the steel (`out`: the way the edge faces). */
export function stoneBits(put: (part: string, piece: string, shape: Bit['shape']) => void, hand: V3, A: Axe = A0): void {
  const along = norm(sub(A.horns[0], A.horns[1]));
  const c = add(hand, mul(A.out, -(STONE_R + 1.2)));
  put('stone', 'stone', { k: 'rod', a: add(c, mul(along, 8)), b: add(c, mul(along, -8)), ra: STONE_R, rb: STONE_R, ramp: STONE });
}

/**
 * THE SPARKS, by the scene's clock (`t`: seconds since the whetstone began, on through the moves after it, so that the last of
 * them fall on into the list): each born where the stone is, thrown on up the stroke and off the edge, falling, a streak behind it.
 */
export function sparks(t: number, put: (part: string, piece: string, shape: Bit['shape']) => void): void {
  const step = 1 / 120;
  const up = norm(sub(A0.horns[0], A0.horns[1]));
  for (const [a, b] of STROKES) {
    for (let ts = a; ts <= b + 1e-6; ts += step) {
      const age = t - ts;
      if (age < 0 || age > 0.45) continue;
      const at = stoneAt(ts);
      const n = Math.round(ts / step);
      for (let j = 0; j < 4; j++) {
        const life = 0.14 + 0.3 * hash(n, j, 71);
        if (age > life) continue;
        const fast = 300 + 340 * hash(n, j, 72);
        const way = norm(add(add(mul(up, 0.9), mul(A0.out, 0.1 + 0.35 * hash(n, j, 73))), [0.6 * (hash(n, j, 74) - 0.5), 0.6 * (hash(n, j, 75) - 0.5), 0.3 + 0.5 * hash(n, j, 76)]));
        const p = add(add(at, mul(way, fast * age)), [0, 0, -520 * age * age]);
        if (p[2] < 1) continue;
        const hot = 1 - age / life;
        put('sparks', 'sparks', { k: 'mote', p, c: hot > 0.65 ? FLAME[4] : hot > 0.3 ? FLAME[3] : FLAME[2], size: hot > 0.55 ? 2 : 1 });
        // (its streak: where it was a moment before)
        const was = add(add(at, mul(way, fast * Math.max(0, age - 0.016))), [0, 0, -520 * Math.max(0, age - 0.016) ** 2]);
        if (hot > 0.25 && was[2] > 1) put('sparks', 'sparks', { k: 'mote', p: was, c: FLAME[3], size: 1 });
      }
    }
    if (t >= a && t <= b + 0.03) put('sparks', 'sparks', { k: 'glow', p: stoneAt(Math.min(t, b)), c: FLAME[3], r: 14, a: 0.6 });
  }
}

/** HIS BITS IN THE WHETSTONE: his own, the stone in his left hand, and (with the effects on) the sparks. */
export function whetBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m);
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  stoneBits(put, m.s.handL, axe2Of(m.s, m.q));
  if (!m.bare) sparks(m.t, put);
  return bits;
}

/** The glint along the edge after each stroke, and held as he looks at it (the painter's own: headsman2Bits `m.glint`). */
const whetGlint = (t: number): number => {
  const after = (b: number): number => (t < b ? 0 : t < b + 0.06 ? (t - b) / 0.06 : Math.max(0, 1 - (t - b - 0.06) / 0.12));
  const look = t < 25 / 30 ? 0 : Math.min(1, (t - 25 / 30) / 0.08);
  return Math.max(after(STROKES[0][1]), after(STROKES[1][1]), look);
};

export const WHET_MOVE: MobMove = { name: WHET_NAME, motion: WHET_MOTION, rest: R, feet: WHET_FEET, glint: whetGlint };
