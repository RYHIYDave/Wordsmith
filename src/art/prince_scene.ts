// THE PRINCE'S ENTRANCE, AS IT MOVES (floor 17): HE OFFERS YOU HIS MASK. His body and coat are art/prince_entrance.ts's, the mask art/prince_mask.ts's.
// Baked by tools/bake_prince_entrance.ts, played by godot/scripts/boss_cines/prince.gd. Nothing of the game imports this file.
//   THE WALTZ, a round of it `ROUND` seconds: four steps, one to a tick of the clock, once round where he stands, his arms round nobody.
//   Then, `s` from the stroke of the clock:
//   STOP    dead, as his foot comes down; his coat runs on round him and falls; his mask comes round to the hero
//   REACH   his left hand goes into the breast of his coat
//   BOW     he sinks back and folds forward, his right arm sweeping out behind him, and out of the bow the mask on his open palm; held
//   DIP     the mask let down a little; TOSS: up and away
// ON THE FLOOR, in the window's light: his shadow, and in its arms a lady's, turn for turn; as he bows hers drops a curtsey and goes out of the light.
import { Px } from '../engine/px';
import { along1 } from './along_keys';
import { footwork } from './bosses3';
import type { Plant } from './bosses3';
import type { Bit } from './new_mobs3';
import { paintBits } from './new_mobs3';
import { PRINCE_BODY, PRINCE_REST, VELVET } from './prince';
import type { Say } from './prince_entrance';
import { arms, bitsOf, tails, weave } from './prince_entrance';
import { POOL, windowLight } from './prince_mask';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, mul, norm } from './skeleton';
import type { Bones, V3 } from './skeleton';

type P = Partial<Bones>;
const B = PRINCE_BODY;
const D = Math.PI / 180;
const TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
export const sm = (a: number, b: number, v: number): number => {
  const k = cl01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export const ROUND = 2.0;
const STEP = ROUND / 4;
/** The way he is turned for the whole scene (degrees to his left of his fight's front): to the hero, on his right hand of the picture's left. */
export const TURN = -132;
/** How far round he is as the clock strikes: short of facing the hero. */
const STOPS = -64;

export const REACH = 0.95;
export const BOW = 1.2;
export const HELD = 1.75;
export const DIP = 2.6;
export const LETGO = 2.86;
export const LONG = 3.7;

// =============================================================================================
// THE WALTZ

const spot = (r: number, a: number, turn: number, pitch: number): Plant => ({ at: [r * Math.cos(a * D), r * Math.sin(a * D)], turn, pitch, on: 'toe' });
/** Where each foot is put down, the body `yaw` round: his right a little before him, his left a little behind. */
const right = (yaw: number): Plant => spot(9, yaw - 24, yaw - 6, 24);
const left = (yaw: number): Plant => spot(9, yaw + 150, yaw + 14, 34);
/** `t` seconds into the round (0: the clock strikes as he comes to it). */
export function waltzAt(t: number): { pose: P; say: Say; yaw: number } {
  const u = (((t / ROUND) % 1) + 1) % 1;
  const yaw = STOPS + 360 * u;
  const T = u * ROUND;
  // (a step to a tick: left, right, left, right, each down for its own beat and the next one's turning)
  const feet = footwork(B, {
    L: { start: left(STOPS), moves: [{ t0: 0.04, t1: STEP * 0.96, to: left(STOPS + 135), lift: 5, about: [0, 0] }, { t0: STEP * 2 + 0.04, t1: STEP * 2.96, to: left(STOPS + 360), lift: 5, about: [0, 0] }] },
    R: { start: right(STOPS), moves: [{ t0: STEP + 0.04, t1: STEP * 1.96, to: right(STOPS + 215), lift: 5, about: [0, 0] }, { t0: STEP * 3 + 0.04, t1: STEP * 3.96, to: right(STOPS + 360), lift: 5, about: [0, 0] }] },
  })(T);
  // (up on his toes at the middle of every step, down into it on the tick)
  const rise = Math.sin(Math.PI * ((T / STEP) % 1)) ** 2;
  const sway = Math.sin(TAU * u * 2);
  // (his face to hers; but it leaves her for the light, and so for us, once each round)
  const look = yaw + 8;
  const body: P = { px: 0, py: 0, pz: -2 + 3 * rise, yaw, pitch: -2 + rise, bend: -7 - 2 * rise, roll: 0, side: 5 * sway, twist: 4 + 3 * sway, faceTurn: look, faceUp: -2 + 4 * rise, faceTilt: 7 * sway, lk: yaw + 6, rk: yaw - 4 };
  return { pose: { ...reach(body, yaw, [12.5, 15.5, 11 + 1.5 * rise], [21, 9, 2], 4, 74), ...feet }, yaw, say: { fling: 0.95 + 0.05 * rise, trail: 1, ripple: TAU * u * 3, eye: (-45 - TURN - yaw) * D, left: [[0.7, -0.6, -0.4], 0.6], right: [[-0.5, 0.86, 0], 0.25] } };
}
/** His hands said in his own turning, `yaw` round. */
function reach(body: P, yaw: number, l: V3, r: V3, le: number, re: number): P {
  const c = Math.cos(yaw * D);
  const s = Math.sin(yaw * D);
  const w = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  return arms(body, w(l), w(r), le, re);
}

// =============================================================================================
// THE STROKE, THE BOW, THE TOSS

const F = (p: Omit<P, 'yaw'> & { yaw: number }, l: V3, r: V3, le: number, re: number): P => reach({ px: 0, py: 0, pz: 0, pitch: 0, bend: 0, roll: 0, side: 0, twist: 0, faceTurn: 0, faceUp: 0, faceTilt: 0, lk: p.yaw + 4, rk: p.yaw - 10, ...p }, p.yaw, l, r, le, re);
const W0 = waltzAt(0).pose;
/** Stopped dead: his arms still held round her, his weight driven down; his head snaps round to the hero, and then nothing moves but his coat. */
const S1 = F({ yaw: STOPS + 13, pz: -4.5, pitch: 3, bend: -3, side: -4, twist: 8, faceTurn: 6, faceUp: 0, faceTilt: 12 }, [12, 16, 9], [20, 9, 0], 4, 74);
const S2 = F({ yaw: STOPS + 10, pz: -2.4, pitch: 0, bend: -4, side: -2, twist: 12, faceTurn: 16, faceUp: 0, faceTilt: 16 }, [12, 16, 10], [20, 9, 1], 4, 74);
const S3 = F({ yaw: -40, pz: -2, bend: -2, twist: 14, faceTurn: 18, faceUp: 0, faceTilt: 8 }, [11, -3, -6], [14, -11, -3], 30, 40);
const RISE = F({ yaw: -8, pz: 0.5, pitch: -3, bend: -8, twist: -4, faceTurn: 20, faceUp: 4, faceTilt: 2 }, [9, -4, -5], [6, -20, 9], 34, 20);
const DEEP = (d: number, hand: V3, face: number): P => F({ yaw: 0, px: -10.5 * d, py: -1, pz: -9 * d, pitch: 30 * d, bend: 46 * d, twist: -18, faceTurn: 24, faceUp: face, faceTilt: 4, rk: -34 }, hand, [-17, -14, 6], -26, 34);
const BOWED = DEEP(1, [21.5, 7, 4.5], -14);
const HOLD = DEEP(0.94, [22, 7, 6], -8);
const DIPPED = DEEP(1.05, [19.5, 6, -3.5], -4);
const THROW = F({ yaw: 0, px: 4, pz: -1, pitch: 9, bend: 2, side: 3, twist: -16, faceTurn: 14, faceUp: 12, faceTilt: 4, rk: -24 }, [18, 7, 15], [-15, -16, -2], -14, 24);
const AFTER = F({ yaw: 0, px: 4.5, pz: -0.6, pitch: 7, bend: 0, side: 3, twist: -14, faceTurn: 14, faceUp: 10, faceTilt: 6, rk: -24 }, [18.5, 7, 13], [-14, -15, -5], -14, 24);
const KEYS: readonly (readonly [number, P])[] = [
  [0, W0], [0.09, S1], [0.26, S2], [REACH - 0.12, S2], [REACH + 0.1, S3], [BOW + 0.06, RISE], [HELD - 0.12, BOWED], [HELD + 0.2, HOLD], [DIP, HOLD], [DIP + 0.16, DIPPED], [LETGO, THROW], [LETGO + 0.2, AFTER], [LONG, AFTER],
];
const FIELDS = Object.keys(S1).filter((k) => typeof (S1 as Record<string, number>)[k] === 'number' && !/In$/.test(k));
const at = (p: P, k: string): number => ((p as Record<string, number>)[k] ?? (PRINCE_REST as unknown as Record<string, number>)[k]);
const FEET = footwork(B, {
  L: { start: left(STOPS), moves: [{ t0: BOW - 0.12, t1: BOW + 0.22, to: { at: [16, 4], turn: 8, pitch: 0, on: 'toe' }, lift: 5, about: [0, 0] }] },
  R: { start: right(STOPS), moves: [{ t0: REACH - 0.12, t1: BOW - 0.13, to: { at: [-3, -6], turn: -40, pitch: 6, on: 'toe' }, lift: 4 }, { t0: BOW + 0.23, t1: BOW + 0.47, to: { at: [-10, -7], turn: -62, pitch: 0, on: 'toe' }, lift: 3 }, { t0: DIP + 0.14, t1: LETGO + 0.02, to: { at: [-10, -7], turn: -44, pitch: 38, on: 'toe' } }] },
});
export function offerAt(s: number): { pose: P; say: Say } {
  const pose: P = { lhIn: 0, rhIn: 0 };
  for (const k of FIELDS) (pose as Record<string, number>)[k] = along1(KEYS.map(([t]) => t), KEYS.map(([, p]) => at(p, k)), s);
  Object.assign(pose, FEET(s));
  // (his coat runs on round him, swings back, and is hanging before he moves)
  const fling = 0.95 * (1 - sm(0.06, 0.92, s)) ** 1.15;
  const trail = Math.cos(cl01(s / 0.92) * Math.PI * 1.7) * (1 - 0.75 * sm(0, 0.92, s)) * (s < 0.92 ? 1 : 0);
  const say: Say = { fling: fling < 0.03 ? 0 : fling, trail, ripple: s * 9 };
  if (say.fling > 0) say.eye = (-45 - TURN - STOPS) * D;
  say.left = [s < REACH ? [0.7, -0.6, -0.4] : [0, 0, 1], s < REACH ? 0.6 : 0.2];
  say.right = [s < REACH ? [-0.5, 0.86, 0] : [0.3, -0.3, 0.9], 0.25];
  // (the mask comes out of his coat, his hand's back to us, and is turned up on his palm as the hand goes out)
  if (s > BOW + 0.1 && s < LETGO - 0.001) {
    const up = sm(BOW + 0.1, HELD - 0.15, s);
    say.gift = [0.75 - 0.25 * up, 0.45, 0.2 + 0.54 * up];
    say.giftBig = 1.05 + 0.2 * up;
  }
  return { pose, say };
}

// =============================================================================================
// THE SHADOWS: the two of them as the window sees them, laid out along the floor

const SIDE = { w: 200, h: 130, ax: 100, ay: 118 } as const;
/** Every point of some solids moved. */
function moved(bits: ReadonlyArray<Bit>, v: (p: V3) => V3, d: (p: V3) => V3): Bit[] {
  const out: Bit[] = [];
  for (const b of bits) {
    const sh = b.shape;
    if (sh.k === 'rod') out.push({ ...b, shape: { ...sh, a: v(sh.a), b: v(sh.b) } });
    else if (sh.k === 'ball') out.push({ ...b, shape: { ...sh, c: v(sh.c), ax: [d(sh.ax[0]), d(sh.ax[1]), d(sh.ax[2])], skin: VELVET } });
    else if (sh.k === 'cloth') out.push({ ...b, shape: { ...sh, rings: sh.rings.map((r) => ({ c: v(r.c), u: d(r.u), v: d(r.v), pts: r.pts?.map(v) })) } });
  }
  return out;
}
const spin = (deg: number) => (p: V3): V3 => [p[0] * Math.cos(deg * D) - p[1] * Math.sin(deg * D), p[0] * Math.sin(deg * D) + p[1] * Math.cos(deg * D), p[2]];

/** THE LADY, in his arms' own lines: she stands before him, her face to him; a great bell of a gown, a narrow waist, bare shoulders, her hair piled high. `low`: her curtsey. */
function lady(st: Stage, map: (p: V3) => V3, swing: number, low: number): void {
  const p = st.part(0);
  const X = 30;
  const down = 13 * low;
  const ring = (z: number, r: number, lean = 0): V3[] => Array.from({ length: 25 }, (_, j) => {
    const a = (j / 24) * TAU;
    const w = 1 + 0.05 * Math.sin(a * 6 + swing * TAU) * (r > 12 ? 1 : 0);
    return map([X + lean + Math.cos(a) * r * w, Math.sin(a) * r * w - 0.35 * lean, z]);
  });
  const hips = 40 - down;
  const g: V3[][] = [ring(hips + 8, 3.6), ring(hips + 3, 4.6), ring(hips - 3, 9 + 2 * low), ring(hips * 0.55, 13 + 6 * low), ring(hips * 0.25, 16.5 + 8 * low, 1.5), ring(1, 19 + 9 * low, 3)];
  weave(p, st, g, VELVET, VELVET, null);
  const q = st.part(0);
  // (leaning back a little from him in the dance; bowed over in her curtsey)
  const lean = 3 * (1 - low) - 7 * low;
  weave(q, st, [ring(hips + 8, 3.6), ring(hips + 14, 4.6, lean * 0.5), ring(hips + 21, 6.2, lean), ring(hips + 23, 3, lean), ring(hips + 27, 1.9, lean), ring(hips + 28.5, 3.4, lean - 1.6 * low), ring(hips + 32, 4.6, lean - 3 * low), ring(hips + 36, 3.8, lean + 0.6 - 4 * low), ring(hips + 38, 4.4, lean + 2 - 4 * low), ring(hips + 42.5, 3.4, lean + 2.6 - 4 * low), ring(hips + 44.5, 0.4, lean + 2.6 - 4 * low)], VELVET, VELVET, null);
  const arm = (a: V3, b: V3, c: V3): void => {
    for (const [m, n, r0, r1] of [[a, b, 1.7, 1.4], [b, c, 1.4, 0.9]] as const) paintBits({ ...st, part: () => q } as Stage, [{ part: 'a', piece: 'a', shape: { k: 'rod', a: map(m), b: map(n), ra: r0, rb: r1, ramp: VELVET } }], [0, 0, 0]);
  };
  const sh = hips + 21;
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * low, a[1] + (b[1] - a[1]) * low, a[2] + (b[2] - a[2]) * low];
  // (one hand on his shoulder, the other in his lifted one; in her curtsey both out, holding her gown wide)
  arm([X + lean, -5, sh], mix([X - 9, -10, sh - 1], [X + lean - 2, -15, sh - 9]), mix([6, -9, 55], [X + 1, -24, sh - 20]));
  arm([X + lean, 5, sh], mix([X - 2, 14, sh + 1], [X + lean - 2, 15, sh - 9]), mix([14, 20, 65], [X + 1, 24, sh - 20]));
}

/** How long a shadow lies (tiles to a hundred of his lengths), how much broader than he is, and where his feet are from the window's foot (tiles). They lie as the light does, straight down the screen, and across it: as a man's picture in a polished floor. */
export const CAST = { long: 5.7, wide: 1.42, x: 4.4, y: 4.2 } as const;
let light: Px | null = null;
/** ONE PICTURE OF THE FLOOR'S SHADOWS: dark where they lie, and only in the light. */
function cast(shapes: ReadonlyArray<{ px: Px; off: number; a: number }>): Px {
  light ??= windowLight();
  const out = new Px(POOL.w, POOL.h);
  for (let y = 0; y < POOL.h; y++)
    for (let x = 0; x < POOL.w; x++) {
      const i = (y * POOL.w + x) * 4;
      if (!light.d[i + 3]) continue;
      const X = (x + 0.5 - POOL.ax) / 32;
      const Y = (y + 0.5 - POOL.ay) / 16;
      const wx = (X + Y) / 2 - CAST.x;
      const wy = (Y - X) / 2 - CAST.y;
      const v = (wx + wy) / (1 + POOL.slant);
      const u = (wx - POOL.slant * v) * Math.SQRT2;
      let a = 0;
      for (const s of shapes) {
        const sx = Math.floor(SIDE.ax + ((u - s.off) * 39.19) / CAST.wide);
        const sy = Math.floor(SIDE.ay - (v * 100) / CAST.long);
        if (sx < 0 || sy < 0 || sx >= SIDE.w || sy >= SIDE.h || v < -0.12) continue;
        if (s.px.d[(sy * SIDE.w + sx) * 4 + 3]) a = Math.max(a, s.a);
      }
      if (a > 0.02) out.d.set([14, 5, 12, Math.round(225 * a)], i);
    }
  return out;
}
function his(pose: P, say: Say, bare = false): Px {
  const st = stage('side' as PaintView, SIDE.ax, SIDE.ay, SIDE);
  const v = spin(TURN - 45);
  const { bits, s } = bitsOf(st, pose, { ...say, eye: undefined });
  paintBits(st, moved(bare ? bits.filter((b) => !b.part.startsWith('coat')) : bits, v, v), [0, 0, 0]);
  if (say.fling > 0 && !bare) for (const g of tails(s, say)) weave(st.part(0), st, g.map((r) => r.map(v)), VELVET, VELVET, null);
  return st.whole(null);
}
function hers(yaw: number, swing: number, low: number): Px {
  const st = stage('side' as PaintView, SIDE.ax, SIDE.ay, SIDE);
  const v = spin(TURN - 45 + yaw);
  lady(st, v, swing, low);
  return st.whole(null);
}
export function waltzShadow(t: number): Px {
  const w = waltzAt(t);
  // (his coat left out of it on the floor: legs, and a gown; or the two of them would be one dark round)
  return cast([{ px: his(w.pose, w.say, true), off: 0, a: 1 }, { px: hers(w.yaw, t / ROUND, 0), off: 0, a: 1 }]);
}
/** After the stroke: hers stands a moment, still in his arms; as he bows she steps back from him and drops her curtsey; and goes, out of the light, along the wall. */
export function offerShadow(s: number): Px {
  const o = offerAt(s);
  const back = sm(REACH, HELD, s);
  const gone = sm(HELD + 0.3, DIP + 0.2, s);
  const shapes = [{ px: his(o.pose, o.say, s < BOW), off: 0, a: 1 }];
  if (gone < 1) shapes.push({ px: hers(STOPS * (1 - back), 0.2 * gone, sm(BOW - 0.05, HELD - 0.05, s) * (1 - 0.75 * sm(0, 0.7, gone))), off: -0.25 * back - 4.6 * gone, a: 1 });
  return cast(shapes);
}
void add; void mul; void norm;
