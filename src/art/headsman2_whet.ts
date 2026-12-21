// THE HEADSMAN'S WHETSTONE: A MOVE SEEN ONLY IN HIS ENTRANCE (boss intros, docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md).
// A PROOF OF THE PATH, NOT A MOVE OF HIS FIGHT: nothing of the game's art imports this file; it is painted for one facing only by
// tools/godot_bake_entrance_move.ts and laid beside his baked pictures as the list `whet`, which only his entrance plays
// (godot/scripts/boss_cines/headsman.gd), behind BOSS_INTROS (off).
//
// THE REAL ACTION: a mower whetting his scythe. The snath held slanting across the body in the right hand, its foot back and low,
// the blade up before him with its edge turned toward him; the stone in the left hand laid on the edge at the blade's near horn
// and driven up it in one quick stroke to the far horn and off, the stone flicked away at the end. THE TARGET: the edge, from
// its near horn to its far one (axe2Of horns), the stone on it every frame of the stroke. Sparks come off where stone meets steel,
// thrown on up the stroke, away from him and toward whoever he faces.
// He is the lean, quick Headsman (art/headsman2.ts): one fast, sure stroke, his body going with it, not a slow scrape.
//
// Named poses (frames at 30 a second): SET 0 (the stone on the near horn, his hood bent to the edge), PRESS 2 (the stone drawn
// back and pressed on, a dip), STROKE 3 to 7 (up the edge, the body driving into it), OFF 8 (the stone flicked off past the far
// horn), SETTLE 12 (the stone hand back and low, his hood up to the hero, the honed edge glinting). 13 frames at 30 a second.

import { footwork, plantOf } from './bosses3';
import { BLADE_OUT, BLADE_TALL, H2_BODY, axe2Of, axeWay, axed, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import { HEADSMAN_2, H2_READY } from './headsman2_moves';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { about, add, bonesAt, cross, elbowFor, heading, mul, norm, solve, sub } from './skeleton';
import type { Motion, Posed, V3 } from './skeleton';

const B = H2_BODY;
const R = H2_READY;

/** The move's name (its MobMove's: the painter knows it by this). */
export const WHET_NAME = 'The whetstone';
/** When the stone is on the edge (seconds): laid on, the stroke's start and its end, off. */
export const WHET = { from: 3 / 30, mid: 5 / 30, to: 7 / 30, off: 8 / 30, end: 12 / 30 };

// HOW THE AXE IS HELD all through (found so that the haft is clear of both legs, both horns are within his left arm's reach and his
// right hand within his right's, 46: tools/whet_grip_probe.ts did the sums): his right hand low before him and out to his right, on
// the floor's axes, the haft running forward, to his left and up at 40 degrees, the blade's edge turned back toward his left hand.
const HAND: V3 = [16, -24, 52];
const PT = heading(40, 40);
const SIDE = norm(cross(PT, [0, 0, 1]));
const OUT = about(SIDE, PT, 180);
const AXE: P = { rhIn: 2, rhx: HAND[0], rhy: HAND[1], rhz: HAND[2], ...axeWay(PT, OUT), draw: 1 };
/** At the end the axe turned a little in his grip, the honed edge brought round to the light. */
const OUT_END = about(SIDE, PT, 205);
const AXE_END: P = { ...AXE, ...axeWay(PT, OUT_END) };
/** The stone's half-thickness. */
export const STONE_R = 2.1;
type Axe = ReturnType<typeof axe2Of>;

// (his body through it: bent to the edge, then up to the hero; his weight dropping into the stroke)
const SET_BODY: P = { yaw: R.yaw + 14, twist: R.twist + 10, faceTurn: R.faceTurn + 22, faceUp: R.faceUp - 14, pitch: R.pitch + 3 };
const PRESS_BODY: P = { ...SET_BODY, pz: R.pz - 1.2, bend: R.bend + 2 };
const STROKE_BODY: P = { px: R.px + 2.5, yaw: R.yaw + 6, twist: R.twist + 2, faceTurn: R.faceTurn + 16, faceUp: R.faceUp - 18, pitch: R.pitch + 7, bend: R.bend + 5, pz: R.pz - 3.2 };
const OFF_BODY: P = { px: R.px + 1.5, yaw: R.yaw + 2, twist: R.twist - 4, faceTurn: R.faceTurn + 8, faceUp: R.faceUp - 10, pitch: R.pitch + 6, bend: R.bend + 4, pz: R.pz - 2.6 };
const SETTLE_BODY: P = { yaw: R.yaw + 4, twist: R.twist - 2, faceTurn: R.faceTurn, faceUp: R.faceUp - 2, pitch: R.pitch + 2, bend: R.bend + 1, pz: R.pz - 0.8 };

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
/** Where his left hand is for the stone at `p` on the edge: the stone outside the edge (the edge faces him: out along `out`), his hand outside the stone. */
const handOf = (A: Axe, p: V3, lift = 0): V3 => add(p, mul(A.out, STONE_R * 2 + 1.2 + lift));
/** The left hand on the floor's axes, its elbow pointed as near `want` as the arm lets it. */
function leftAt(h: V3, want: V3, more: P = {}): P {
  const pose: P = { ...AXE, ...more, lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2] };
  const q = { ...R, ...pose } as Posed;
  return { ...pose, le: elbowFor(B, q, true, norm(want)) };
}

function whetMotion(A: Axe): Motion {
  const on = (k: number, lift = 0): V3 => handOf(A, edgeOf(A, k), lift);
  return {
    keys: [
      { at: 0, pose: { ...SET_BODY, ...leftAt(on(1, 1.5), [-0.2, 0.7, -0.6]) } },
      { at: 2 / 30, pose: { ...PRESS_BODY, ...leftAt(on(1.06), [-0.2, 0.7, -0.65]) }, ease: 'io' },
      { at: WHET.from, pose: { ...PRESS_BODY, ...leftAt(on(1), [-0.1, 0.75, -0.6]) }, ease: 'io' },
      { at: WHET.mid, pose: { ...STROKE_BODY, ...leftAt(on(0.55), [0.0, 0.8, -0.5]) }, ease: 'in' },
      // (to just short of the far horn's tip: at the tip itself his arm is at its full reach and the stone would fall short of it)
      { at: WHET.to, pose: { ...STROKE_BODY, ...leftAt(on(0.07), [0.1, 0.8, -0.4]) }, ease: 'lin' },
      // (past the far horn, off the edge: the stone flicked on up along the stroke and off the steel)
      { at: WHET.off, pose: { ...OFF_BODY, ...leftAt(add(on(-0.1, 10), [0, 0, 8]), [0.2, 0.8, -0.5]) }, ease: 'out' },
      // (the stone hand out clear of the steel first, toward him, and only then down: his arm never back across the blade)
      { at: 10 / 30, pose: { ...OFF_BODY, ...leftAt(add(on(0, 18), [0, 0, 3]), [0.1, 0.7, -0.6]) }, ease: 'io' },
      // (and back down to his side, easing in: the hand slows as it comes, no snap back)
      { at: WHET.end, pose: { ...SETTLE_BODY, ...leftAt(add(on(-0.05, 16), [-2, 4, -10]), [0.1, 0.6, -0.8], AXE_END) }, ease: 'io' },
    ],
  };
}

const L0 = plantOf(B, 'L', {}, R);
const R0 = plantOf(B, 'R', {}, R);
const FEET = footwork(B, { L: { start: L0, moves: [] }, R: { start: R0, moves: [] } });
/** THE AXE AS HE HOLDS IT IN THE MOVE, measured from him posed (the stroke's start), not from his rest: the stone's path is laid on this. */
function heldAxe(A: Axe): Axe {
  const m = axed(whetMotion(A), R);
  const q = { ...bonesAt(m.keys, R, WHET.from), ...FEET(WHET.from) } as Posed;
  return axe2Of(solve(B, q), q);
}
const A_REST = ((): Axe => {
  const q = { ...R, ...AXE } as Posed;
  return axe2Of(solve(B, q), q);
})();
/** The axe as held (its edge, its horns, the way it faces). */
export const A0: Axe = heldAxe(heldAxe(A_REST));

/** Whether the stone is on the steel at `t` (the stroke). */
export const stoneOn = (t: number): boolean => t >= WHET.from - 1e-6 && t <= WHET.to + 1e-6;
/** Where the stone touches the edge at `t`: from his left hand as he is posed then (the stone is in it), on in toward the edge. */
export function stoneAt(t: number): V3 {
  const q = { ...bonesAt(WHET_MOVE.motion.keys, R, t), ...FEET(t) } as Posed;
  return add(solve(B, q).handL, mul(A0.out, -(STONE_R * 2 + 1.2)));
}

/** THE WHETSTONE: a stick of grey stone, quieter than his steel (a place's grey, not a glow). */
const STONE: Ramp = ['#24223a', '#24223a', '#5e5b7c', '#9a97b8', '#9a97b8'];

/** The sparks off the edge as the stone runs down it: each born where the stone is, thrown out along the stroke and off the edge, falling. */
function sparks(t: number, put: (b: Bit['part'], piece: string, shape: Bit['shape']) => void): void {
  const step = 1 / 90;
  for (let ts = WHET.from; ts <= WHET.to + 1e-6; ts += step) {
    if (!stoneOn(ts)) continue;
    const age = t - ts;
    const n = Math.round(ts / step);
    for (let j = 0; j < 3; j++) {
      const life = 0.09 + 0.12 * hash(n, j, 71);
      if (age < 0 || age > life) continue;
      const at = stoneAt(ts);
      // (thrown on up the stroke, off the edge, and up a little; a spread of each)
      const fast = 260 + 260 * hash(n, j, 72);
      const way = norm(add(add(mul(norm(add(A0.horns[0], mul(A0.horns[1], -1))), 0.9), mul(A0.out, 0.15 + 0.3 * hash(n, j, 73))), [0.5 * (hash(n, j, 74) - 0.3), 0.5 * (hash(n, j, 75) - 0.5), 0.5 * hash(n, j, 76)]));
      const p = add(add(at, mul(way, fast * age)), [0, 0, -260 * age * age]);
      if (p[2] < 1) continue;
      const hot = 1 - age / life;
      put('sparks', 'sparks', { k: 'mote', p, c: hot > 0.6 ? FLAME[4] : hot > 0.3 ? FLAME[3] : FLAME[2], size: hot > 0.5 ? 2 : 1 });
      // (its streak: where it was a moment before)
      if (hot > 0.35) put('sparks', 'sparks', { k: 'mote', p: add(at, mul(way, fast * Math.max(0, age - 0.012))), c: FLAME[3], size: 1 });
    }
  }
  if (stoneOn(t)) put('sparks', 'sparks', { k: 'glow', p: stoneAt(t), c: FLAME[3], r: 10, a: 0.55 });
}

/** HIS BITS, AND IN THIS MOVE THE STONE IN HIS LEFT HAND (and, with the effects on, the sparks). */
function whetBits(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m);
  if (m.move !== WHET_NAME) return bits;
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  // (the stone lies along the edge in his fingers, its face on the steel: from his hand out toward the edge, as long as his palm and more)
  const hand = m.s.handL;
  const along = norm(add(A0.horns[0], mul(A0.horns[1], -1)));
  const c = add(hand, mul(A0.out, -(STONE_R + 1.2)));
  put('stone', 'stone', { k: 'rod', a: add(c, mul(along, 7.5)), b: add(c, mul(along, -7.5)), ra: STONE_R, rb: STONE_R, ramp: STONE });
  if (!m.bare) sparks(m.t, put);
  return bits;
}

/** The glint along the edge as it comes off the stone, honed (0 to 1): the painter's own (headsman2Bits `m.glint`). */
const whetGlint = (t: number): number => (t < WHET.to ? 0 : t < WHET.off + 0.03 ? (t - WHET.to) / (WHET.off + 0.03 - WHET.to) : Math.max(0, 1 - (t - WHET.off - 0.03) / 0.1));

const WHET_MOVE: MobMove = { name: WHET_NAME, motion: axed(whetMotion(A0), R), rest: R, feet: FEET, glint: whetGlint };

/** HIM, WITH HIS ENTRANCE'S MOVE: the game's Headsman as he is, and `whet` beside his moves, painted only by the entrance's bake. */
export const HEADSMAN_ENTRANCE: Mob = { ...HEADSMAN_2, more: { ...HEADSMAN_2.more, whet: WHET_MOVE }, bits: whetBits };
/** The entrance's own moves (not his fight's): the bake paints these and nothing else. */
export const ENTRANCE_MOVES = ['whet'] as const;
