// THE PRINCESS'S ENTRANCE (floor 16): THE SHIRT. Andersen's "The Wild Swans": eleven brothers turned to swans, and a sister who may not speak a
// word till she has knitted them eleven shirts of stinging nettles. Here she has long finished the eleven, and went on.
// Her look is her own (art/princess.ts), solid for solid; what is here is what she does and what she holds: the stool she sits on, the ball of
// nettle thread at her feet, two bone needles, THE SHIRT, half knitted on her lap and then held up by its shoulders, and the thread.
// She is painted finer than in her fight (`K` dots to a length), for the camera is close on her. Nothing of the game imports this file; baked by
// tools/bake_princess_entrance.ts, played by godot/scripts/boss_cines/princess.gd. Every pose faces +x; `deg` turns her in the picture.

import { hash } from './kit';
import type { Painted, Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { paintBits } from './new_mobs3';
import type { Bit, Moment, Put, Shape } from './new_mobs3';
import { PRINCESS_BODY, PRINCESS_REST, princessPainter, princessStand, restVine } from './princess';
import { track } from './princess_ride';
import { leafShape } from './princess_vine';
import { stage } from './skin';
import type { Ring, Stage } from './skin';
import { add, cross, dot, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import { spun, turnedStage } from './warrior_up';

export type V = V3;
const B = PRINCESS_BODY;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------
// PAINTED AS FINE AS IS WANTED, AND TURNED: every solid itself scaled and turned, on the game's own stage

export function placed(b: Bit, K: number, deg: number): Bit {
  const p = (v: V3): V3 => spun([v[0] * K, v[1] * K, v[2] * K], deg);
  const ring = (r: Ring): Ring => ({ c: p(r.c), u: p(r.u), v: p(r.v), ...(r.pts ? { pts: r.pts.map(p) } : {}) });
  const s = b.shape;
  let o: Shape = s;
  if (s.k === 'rod') o = { ...s, a: p(s.a), b: p(s.b), ra: s.ra * K, rb: s.rb * K };
  else if (s.k === 'ball') o = { ...s, c: p(s.c), ax: [p(s.ax[0]), p(s.ax[1]), p(s.ax[2])] };
  else if (s.k === 'cloth') o = { ...s, rings: s.rings.map(ring) };
  else if (s.k === 'band') o = { ...s, ring: ring(s.ring), rows: Math.max(1, Math.round(s.rows * K)) };
  else if (s.k === 'panel') {
    const skin = s.skin;
    o = { ...s, c: p(s.c), u: p(s.u), v: p(s.v), skin: (a: number, c: number, front: boolean, tone: number): string | null => skin(a / K, c / K, front, tone) };
  } else if (s.k === 'thread') o = { ...s, a: p(s.a), b: p(s.b) };
  else if (s.k === 'dot') o = { ...s, p: p(s.p), facing: spun(s.facing, deg) };
  else if (s.k === 'mote') o = { ...s, p: p(s.p), size: Math.max(1, Math.round(s.size * K)) };
  else if (s.k === 'glow') o = { ...s, p: p(s.p), r: s.r * K };
  return { ...b, shape: o };
}
export interface Can {
  w: number;
  h: number;
  ax: number;
  ay: number;
}
export function paintFine(make: (st: Stage) => Bit[], K: number, deg: number, can: Can, ref: V3, rim: string | null = ENEMY_RIM, off: V3 = [0, 0, 0]): Painted {
  const st0 = stage('front', can.ax, can.ay, can);
  const [ox, oy] = [st0.seen(off)[0] * K, st0.seen(off)[1] * K];
  const st = stage('front', can.ax + ox, can.ay + oy, can);
  const bits = make(turnedStage(st, deg)).map((b) => placed(b, K, deg));
  const lights = paintBits(st, bits, spun(mul(ref, K), deg));
  return { px: st.whole(rim), lights };
}

// ---------------------------------------------------------------------------------------------
// THE NETTLE SHIRT

/** Its thread, spun of nettles: rough, green, a step yellower than its leaves. */
export const YARN: Ramp = ['#17210f', '#2b3b1c', '#4a5f2e', '#6f8544', '#98a766'];
/** (grown at another time, soaked, gone toward grey and brown: the bands and the patches of it) */
const YARN_GREY: Ramp = ['#1a201a', '#313c30', '#506050', '#74846c', '#a0aa90'];
const YARN_BROWN: Ramp = ['#201a0e', '#3a331c', '#5c532e', '#807446', '#a89a68'];
/** The way its wool is patched: by where on it, in rows. */
const wool = (s: number, v: number): Ramp => {
  const n = Math.sin(v * 0.42 + 0.7 * Math.sin(s * 0.33)) + 0.8 * Math.sin(s * 0.21 + v * 0.13 + 2);
  return n > 0.95 ? YARN_BROWN : n < -0.75 ? YARN_GREY : YARN;
};
const YARN_IN: Ramp = ['#0c120a', '#151e10', '#22301a', '#324424', '#445832'];
const YARN_DEEP: Ramp = ['#11190c', '#202c16', '#384a24', '#566a36', '#788a50'];
const NEEDLE: Ramp = ['#4a4038', '#7c6f5e', '#b3a68e', '#ddd3ba', '#f6f0de'];
const BONE_PIN = NEEDLE;
const NETTLE_LEAF: Ramp = ['#142012', '#243a1c', '#3c592a', '#5c7a3c', '#87a05c'];
const HAIR_PALE: Ramp = ['#8e9676', '#b4ba98', '#d4d8bc', '#eceed8', '#fbfbf0'];
const WET = '#c9d2ae';
const THORN: Ramp = ['#26190f', '#3f2a18', '#5e4324', '#7d6034', '#9a7c48'];
const THORN_TIP: Ramp = ['#7d6034', '#a88a54', '#cdb27c', '#e8d6a8', '#f6ecce'];

export interface ShirtAt {
  /** Its shoulders, where her hands have it: the wearer's right and left as it is seen from its front. */
  a: V3;
  b: V3;
  /** The way its front faces, and the way it hangs. */
  face: V3;
  down: V3;
  /** Drawn out flat between her hands, 0 to 1. */
  taut?: number;
  /** The moon behind it, 0 to 1: its light through every stitch, and along its hairs. */
  moon?: number;
  /** Its hem and its loose sleeve swung (its own lengths, along `a` to `b`, and along `face`). */
  swing: readonly [number, number];
  t: number;
}
const SHIRT_LONG = 31;
/** THE MOON BEHIND IT, 0 to 1: every gap between the stitches a small light. */
const GLINT: Ramp = ['#8f957c', '#b9bda2', '#dcdcc6', '#f3f0de', '#fffdf2'];
/** KNITTING: rows of small Vs, each row its own, the thread's twist in it; `s` across, `v` down. */
function knit(s: number, v: number, tone: number, ramp: Ramp, moon = 0): string {
  const W = 1.9;
  const H = 1.75;
  const x = Math.abs((((s / W) % 1) + 1) % 1 - 0.5) * 2;
  const y = (((v / H + x * 0.62) % 1) + 1) % 1;
  if (moon > 0 && x < 0.3 && y > 0.3 && y < 0.8) {
    const n = hash(Math.floor(s / W + 0.5), Math.floor(v / H), 4451);
    if (n < 0.86 * moon) return GLINT[n < 0.34 * moon ? 4 : n < 0.62 * moon ? 3 : 2];
  }
  if (y < 0.24 || x < 0.1) return ramp[Math.max(0, tone - 1)];
  if (y > 0.7 && x > 0.35) return ramp[Math.min(4, tone + 1)];
  return ramp[tone];
}
/** (the leaves' colours, while another plant's are laid) */
let leafRamp: Ramp | null = null;
function leafIn(r: Ramp, f: () => void): void {
  leafRamp = r;
  f();
  leafRamp = null;
}
/** A NETTLE'S LEAF: broad at its stalk, drawn out to a point, saw-toothed all round, its veins pale; a little folded along its middle. */
function leaf(put: Put, part: string, at: V3, out: V3, down: V3, size: number, seed: number, t: number): void {
  const LF = leafRamp ?? NETTLE_LEAF;
  const { A } = leafShape(at, out, down, size, t, seed);
  const long = size * 1.25;
  const wide = size * 0.72;
  const n = A[2];
  const c = add(at, mul(A[0], long));
  for (const q of [1, -1]) {
    // (its two halves, each tipped up from the middle vein)
    const v = norm(add(A[1], mul(n, 0.35 * q)));
    put(part, 'leaf', { k: 'panel', c, u: mul(A[0], long), v: mul(v, wide), skin: (a, b, _front, tone) => {
      if (b * q < 0) return null;
      const x = (a / long + 1) / 2;
      const y = Math.abs(b) / wide;
      const edge = 0.98 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(x, 0.62) * 1.0)), 0.85);
      const saw = 0.2 * ((((x * 7 + 0.15) % 1) + 1) % 1);
      if (y > Math.max(0, edge - saw) + 0.03) return null;
      const T = Math.max(1, Math.min(4, tone + (q > 0 ? 0 : -1)));
      if (y < 0.1) return LF[4];
      if (Math.abs((((x * 5 - y * 0.9) % 1) + 1) % 1) < 0.17) return LF[Math.min(4, T + 1)];
      return LF[T];
    } });
  }
}
/**
 * THE SHIRT, held up by its shoulders: front and back, a round neck between, its right sleeve whole, its left still being made: short, its last row's
 * loops open on the needle, the thread going from it. Leaves and thorns stand out of the knitting, thick along the hem and the neck.
 */
export function shirtBits(S: ShirtAt, put: Put): { needle: V3; loose: V3 } {
  const moon = S.moon ?? 0;
  const across = sub(S.b, S.a);
  const wide = Math.hypot(across[0], across[1], across[2]);
  const e = norm(across);
  const d = norm(S.down);
  const f = norm(sub(S.face, mul(e, dot(S.face, e))));
  const mid = lerp3(S.a, S.b, 0.5);
  // (half its width at a height down it, 0 its shoulders, 1 its hem: narrower under the arms, a little flared at the hem)
  const full = 12.4;
  const half = (v: number): number => {
    const own = full * (1.02 - 0.05 * Math.sin(Math.PI * Math.min(1, v * 1.5)) + 0.13 * v * v);
    // (her hands nearer together than it is wide: gathered at the top, falling out to its own width)
    return (wide / 2) * (1 - Math.pow(v, 0.55)) + own * Math.pow(v, 0.55);
  };
  const taut = S.taut ?? 0;
  const slack = Math.max(0, 1 - wide / 2 / full);
  // (ITS WEIGHT: wet, it drags down between her hands, its folds running from each hand down and in under its own neck)
  const at = (c: number, v: number, front: number): V3 => {
    const sway = v * v;
    const drape = Math.sin(Math.abs(c) * 7.5 + v * 3.4 + 0.5) * (0.5 + 1.1 * v) * (1 - 0.65 * taut);
    const bulge = front * (1.5 + 2.2 * v) * Math.sqrt(Math.max(0, 1 - c * c)) + drape + 0.8 * v * Math.sin(c * 4.1 + 0.7);
    const sag = (3.4 + 9 * slack) * (1 - c * c) * (1 - 0.55 * v) - 1.6 * v * Math.pow(Math.abs(c), 3);
    return add(add(mid, mul(e, c * half(v) + S.swing[0] * sway + 0.5 * Math.sin(v * 5 + 1) * v)), add(mul(d, v * SHIRT_LONG + sag), mul(f, bulge + S.swing[1] * sway)));
  };
  const NC = 16;
  const NR = 14;
  // (the neck: round, deeper before than behind)
  const cut = (c: number, front: boolean): number => {
    const q = Math.abs(c) / 0.44;
    return q >= 1 ? 0 : (front ? 0.235 : 0.075) * Math.sqrt(1 - q * q);
  };
  for (const front of [false, true]) {
    const s1 = front ? 1 : -1;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
      const c0 = -1 + (2 * c) / NC;
      const c1 = c0 + 2 / NC;
      const v0 = r / NR;
      const v1 = v0 + 1 / NR;
      const p00 = at(c0, v0, s1), p10 = at(c1, v0, s1), p01 = at(c0, v1, s1), p11 = at(c1, v1, s1);
      const m = mul(add(add(p00, p10), add(p01, p11)), 0.25);
      const u = mul(sub(add(p10, p11), add(p00, p01)), 0.25);
      const w = mul(sub(add(p01, p11), add(p00, p10)), 0.25);
      const lu = Math.hypot(...u), lw = Math.hypot(...w);
      const cm = (c0 + c1) / 2, vm = (v0 + v1) / 2;
      // (which side of the cloth the eye is on: its outside for the front half is the face)
      const out = dot(cross(u, w), f) * s1 > 0;
      const grow = 1.09;
      put('shirt', front ? 'front' : 'behind', { k: 'panel', c: m, u: mul(u, grow), v: mul(w, grow), skin: (a, b, fr, tone) => {
        const cc = cm + (a / lu) * (1 / NC);
        const vv = vm + (b / lw) * (0.5 / NR);
        const top = cut(cc, front);
        if (vv < top) return null;
        // (the hem's own ragged edge)
        const hem = 1 - 0.05 * hash(Math.floor((cc + 1) * 11), s1 + 2, 4413) - 0.02 * (1 + Math.sin(cc * 31));
        if (vv > hem) return null;
        const outside = fr === out;
        const s = cc * 13;
        const y = vv * SHIRT_LONG;
        // (round the neck and the hem a thick plaited edge)
        if (vv - top < 0.05 && Math.abs(cc) < 0.5) return (outside ? YARN : YARN_IN)[Math.max(1, Math.min(4, tone + (Math.floor((s + y) / 0.9) % 2 ? 1 : 0)))];
        // (the folds: deep and dark where it falls in, wet light along their backs)
        const w1 = Math.sin(Math.abs(cc) * 7.5 + vv * 3.4 + 0.5);
        const k = w1 < -0.55 - 0.3 * taut ? -2 + Math.round(taut) : w1 < -0.1 - 0.5 * taut ? -1 : w1 > 0.86 ? 1 : 0;
        const wl = wool(s, y);
        if (!outside) return knit(s, y, Math.max(0, tone - 1), YARN_IN);
        if (w1 > 0.9 && hash(Math.floor(s * 2.2), Math.floor(y * 2.2), 4412) < 0.16) return WET;
        return knit(s, y, Math.max(0, Math.min(4, tone + k)), wl, moon * (Math.abs(cc) > 0.93 ? 0.3 : 1));
      } });
    }
  }
  // THE SLEEVES: tubes out and down from the shoulders, stiff with the nettles
  const sleeve = (side: number, long: number, name: string): { end: V3; way: V3; r: number } => {
    const root = at(side * 0.9, 0.12, 0);
    const swing = S.swing[0] * 0.5;
    const way0 = norm(add(add(mul(e, side * 0.82), mul(d, 0.62)), mul(f, 0.05)));
    const way1 = norm(add(add(mul(e, side * 0.5 + swing * 0.12), mul(d, 0.9)), mul(f, 0.08 + S.swing[1] * 0.05)));
    const p1 = add(root, mul(way0, long * 0.5));
    const p2 = add(p1, mul(way1, long * 0.5));
    const pts: [V3, V3, number][] = [[root, way0, 4.6], [p1, norm(add(way0, way1)), 4.1], [p2, way1, 3.9]];
    const N = 12;
    for (let k = 0; k < 2; k++) {
      const [q0, w0, r0] = pts[k];
      const [q1, w1, r1] = pts[k + 1];
      const ringAt = (q: V3, w: V3, r: number, i: number): V3 => {
        const h = norm(cross(w, f));
        const a = (i / N) * TAU;
        return add(q, add(mul(h, Math.cos(a) * r), mul(f, Math.sin(a) * r * 0.55)));
      };
      const ROWS = 3;
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < N; i++) {
        const g = (x: number, y: number): V3 => lerp3(ringAt(q0, w0, r0, x), ringAt(q1, w1, r1, x), y / ROWS);
        const a00 = g(i, j), a10 = g(i + 1, j), a01 = g(i, j + 1), a11 = g(i + 1, j + 1);
        const m = mul(add(add(a00, a10), add(a01, a11)), 0.25);
        const u = mul(sub(add(a10, a11), add(a00, a01)), 0.25);
        const w = mul(sub(add(a01, a11), add(a00, a10)), 0.25);
        const lu = Math.hypot(...u), lw = Math.hypot(...w);
        const o = sub(m, lerp3(q0, q1, (j + 0.5) / ROWS));
        const out = dot(cross(u, w), o) > 0;
        const y0 = (k * ROWS + j + 0.5) * (long / (2 * ROWS));
        put(name, 'sleeve', { k: 'panel', c: m, u: mul(u, 1.12), v: mul(w, 1.1), skin: (a, b, fr, tone) => {
          const s = (i + 0.5 + (a / lu) * 0.5) * 2.1;
          const y = y0 + (b / lw) * (long / (4 * ROWS));
          const g1 = Math.sin(y * 1.1 + Math.sin(s) * 0.6);
          return fr === out ? knit(s, y, Math.max(0, Math.min(4, tone + (g1 < -0.6 ? -1 : 0))), wool(s + 9, y + 6), moon * 0.8) : knit(s, y, Math.max(0, tone - 1), YARN_IN);
        } });
      }
    }
    return { end: p2, way: way1, r: 3.9 };
  };
  const whole = sleeve(-1, 18, 'sleeveA');
  const half2 = sleeve(1, 9.5, 'sleeveB');
  // (the whole sleeve's cuff)
  const h0 = norm(cross(whole.way, f));
  put('sleeveA', 'cuff', { k: 'band', ring: { c: whole.end, u: mul(h0, 4.1), v: mul(f, 2.4) }, ramp: YARN, rows: 2 });
  // THE ONE NOT FINISHED: its last row open on the needle, loop by loop, and loops dropped off it, long and loose
  const h1 = norm(cross(half2.way, f));
  const n0 = add(half2.end, mul(half2.way, 1.4));
  const na = add(n0, mul(h1, -9.5));
  const nb = add(n0, mul(h1, 9.5));
  put('pin', 'pin', { k: 'rod', a: na, b: nb, ra: 0.62, rb: 0.42, ramp: BONE_PIN });
  put('pin', 'knob', { k: 'ball', c: na, ax: [[1.2, 0, 0], [0, 1.2, 0], [0, 0, 1.2]], skin: BONE_PIN });
  for (let i = 0; i < 6; i++) {
    const q = -3.6 + i * 1.45;
    const top = add(half2.end, mul(h1, q));
    const low = add(n0, add(mul(h1, q), mul(half2.way, 0.7)));
    put('sleeveB', 'loop', { k: 'rod', a: top, b: add(low, mul(f, 0.7)), ra: 0.42, rb: 0.42, ramp: YARN });
  }
  for (let i = 0; i < 3; i++) {
    // (loops off the needle, hanging open)
    const q = 2.2 - i * 2.6;
    const c = add(add(n0, mul(h1, q)), add(mul(half2.way, 2.8 + i * 0.5), mul(e, S.swing[0] * 0.25)));
    let prev: V3 | null = null;
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * TAU;
      const p = add(c, add(mul(h1, Math.sin(a) * 1.1), mul(half2.way, Math.cos(a) * (2.3 + i * 0.5))));
      if (prev) put('loops', 'loop', { k: 'rod', a: prev, b: p, ra: 0.34, rb: 0.34, ramp: YARN });
      prev = p;
    }
  }
  // ITS LEAVES AND ITS THORNS
  const put2 = (c: number, v: number, seed: number, size: number): void => {
    const p = add(at(c, v, 1), mul(f, 0.3));
    const o = norm(add(add(mul(e, hash(seed, 1, 4420) * 2 - 1), mul(d, 0.5 - hash(seed, 2, 4420) * 0.7)), mul(f, 0.45)));
    leaf(put, 'shirt', p, o, d, size, seed, S.t);
  };
  [[-0.7, 0.42], [0.55, 0.68]].forEach(([c, v], i) => put2(c, v, 31 + i, 2.5 + 0.7 * hash(i, 3, 4421)));
  // (at the hem, hanging out under it here and there, one over another, no two alike)
  [[-0.9, 0.5, 2.6], [-0.5, -0.3, 2.9], [0.05, 0.35, 2.8], [0.45, -0.3, 2.4], [0.88, 0.5, 2.9]].forEach(([c, o, z], i) =>
    leaf(put, 'shirt', add(at(c, 0.93 - 0.05 * (i % 2), 1), mul(f, 0.5)), norm(add(d, add(mul(e, o), mul(f, 0.25)))), f, z * 0.8, 50 + i, S.t));
  // (and round the neck)
  [[-0.5, 0.03, -0.8], [0.47, 0.04, 0.9], [0.3, 0.2, 0.5]].forEach(([c, v, o], i) => leaf(put, 'shirt', add(at(c, v, 1), mul(f, 0.5)), norm(add(mul(e, o), add(mul(d, 0.4), mul(f, 0.4)))), d, 2.3, 60 + i, S.t));
  for (let i = 0; i < 3; i++) leaf(put, 'sleeveA', add(lerp3(at(-0.95, 0.14, 1), whole.end, 0.35 + 0.27 * i), mul(f, 2)), norm(add(mul(e, -1), mul(d, 0.3 * i))), d, 2.4, 70 + i, S.t);
  // (thorns: hooked, dark at the root, pale only at the point; those at its sides stand out of its outline)
  const thorn = (part: string, p: V3, o: V3, long: number): void => {
    const m1 = add(p, mul(o, long * 0.6));
    const tip = add(m1, add(mul(o, long * 0.45), mul(d, long * 0.28)));
    put(part, 'thorn', { k: 'rod', a: p, b: m1, ra: 0.62, rb: 0.36, ramp: THORN });
    put(part, 'thorn', { k: 'rod', a: m1, b: tip, ra: 0.36, rb: 0.1, ramp: THORN_TIP });
  };
  for (let i = 0; i < 13; i++) {
    const c = 1.7 * hash(i, 6, 4423) - 0.85;
    const v = 0.28 + 0.6 * hash(i, 7, 4423);
    thorn('shirt', at(c, v, 1), norm(add(mul(f, 0.7), add(mul(e, c > 0 ? 0.8 : -0.8), mul(d, -0.25)))), 2.6);
  }
  for (let i = 0; i < 5; i++) for (const q of [1, -1]) thorn('shirt', at(q, 0.34 + 0.135 * i, 0), norm(add(mul(e, q), mul(d, -0.3))), 2.7);
  for (let i = 0; i < 4; i++) thorn('sleeveA', add(lerp3(at(-0.95, 0.1, 0), whole.end, 0.2 + 0.24 * i), mul(norm(cross(whole.way, f)), i % 2 ? 3.6 : -3.6)), norm(add(mul(norm(cross(whole.way, f)), i % 2 ? 1 : -1), mul(d, -0.2))), 2.5);
  // (FRAYED: ends of thread hanging from its hem and its cuff; and its stinging hairs, fine and pale, standing out all along its edges)
  for (let i = 0; i < 9; i++) {
    const c = -0.9 + 1.8 * hash(i, 1, 4431);
    const p = at(c, 0.95, 1);
    const q = add(p, add(mul(d, 3 + 4.5 * hash(i, 2, 4431)), mul(e, S.swing[0] * 0.4 + 2 * (hash(i, 3, 4431) - 0.5))));
    put('shirt', 'fray', { k: 'rod', a: p, b: q, ra: 0.36, rb: 0.2, ramp: i % 3 ? YARN : YARN_BROWN });
  }
  const hair = (part: string, p: V3, o: V3): void => put(part, 'hair', { k: 'rod', a: p, b: add(p, mul(o, 1.7)), ra: 0.17, rb: 0.13, ramp: HAIR_PALE });
  for (let i = 0; i < 26; i++) for (const q of [1, -1]) if (hash(i, q + 2, 4432) < 0.34) hair('shirt', at(q * 1.0, 0.16 + 0.8 * (i / 26), 0), norm(add(mul(e, q), add(mul(d, 0.5 - hash(i, 4, 4432)), mul(f, 0.2)))));
  for (let i = 0; i < 9; i++) {
    const v = (i + hash(i, 6, 4432)) / 9;
    const h = mul(norm(cross(whole.way, f)), i % 2 ? 1 : -1);
    hair('sleeveA', add(lerp3(at(-0.95, 0.06, 0), whole.end, v), mul(h, 4.2)), norm(add(h, mul(d, 0.4 - 0.7 * hash(i, 5, 4432)))));
  }
  if (moon > 0.05) {
    // (against the moon its every edge is alight: the hairs all along its shoulders, its sides, its sleeve, its hem)
    const edge = (part: string, p: V3, o: V3, i: number): void => put(part, 'hair', { k: 'rod', a: p, b: add(p, mul(o, 0.9 + 1.5 * hash(i, 9, 4452) * moon)), ra: 0.2, rb: 0.16, ramp: GLINT });
    for (let i = 0; i < 34; i++) for (const q of [1, -1]) edge('shirt', at(q, 0.08 + 0.9 * (i / 34), 0), norm(add(mul(e, q), mul(d, 0.8 * hash(i, q + 11, 4452) - 0.4))), i * 2 + q);
    for (let i = 0; i < 22; i++) edge('shirt', at(-0.98 + (1.96 * i) / 21, 0.94, 1), norm(add(d, mul(e, hash(i, 13, 4452) - 0.5))), i + 90);
    const h = norm(cross(whole.way, f));
    for (let i = 0; i < 26; i++) edge('sleeveA', add(lerp3(at(-0.95, 0.04, 0), whole.end, i / 25), mul(h, i % 2 ? 4.0 : -4.0)), norm(add(mul(h, i % 2 ? 1 : -1), mul(d, 0.6 * hash(i, 14, 4452) - 0.3))), i + 130);
  }
  return { needle: nb, loose: add(n0, mul(h1, -4.4)) };
}
/** Nettle thread through points, hanging, twisted. */
export function threadBits(pts: ReadonlyArray<V3>, put: Put, part = 'yarn', r = 0.42): void {
  for (let i = 1; i < pts.length; i++) put(part, 'thread', { k: 'rod', a: pts[i - 1], b: pts[i], ra: r, rb: r, ramp: i % 3 ? YARN : YARN_IN });
}
/** A line hanging from `a` to `b`, `low` under their middle, never under the floor. */
export function hanging(a: V3, b: V3, low: number, n = 22): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const p = lerp3(a, b, k);
    return [p[0], p[1], Math.max(0.5, p[2] - 4 * low * k * (1 - k))] as V3;
  });
}
/** THE THREAD AS A WHIP: thick, twisted, leafed and thorned. */
export function whipThread(put: Put, pts: ReadonlyArray<V3>, t: number): void {
  const n = pts.length - 1;
  for (let i = 1; i <= n; i++) {
    const r = 1.25 * (1 - 0.55 * (i / n));
    const dir = norm(sub(pts[i], pts[i - 1]), [0, 0, -1]);
    const e1 = norm(cross(dir, [1, 0, 0]), [0, 1, 0]);
    const e2 = norm(cross(dir, e1));
    const off = (k: number, ph: number): V3 => add(mul(e1, Math.cos(k * 0.9 + ph) * r * 0.55), mul(e2, Math.sin(k * 0.9 + ph) * r * 0.55));
    for (const ph of [0, Math.PI]) put('whip', 'strand', { k: 'rod', a: add(pts[i - 1], off(i - 1, ph)), b: add(pts[i], off(i, ph)), ra: r * 0.72, rb: r * 0.72, ramp: ph ? YARN_DEEP : YARN });
    if (i % 6 === 3) leaf(put, 'whip', pts[i], norm(add(mul(e1, i % 12 === 3 ? 1 : -1), mul(dir, 0.5))), [0, 0, -1], 2.9 - 1.1 * (i / n), 130 + i, t);
    if (i % 4 === 1) put('whip', 'thorn', { k: 'rod', a: pts[i], b: add(pts[i], add(mul(e1, i % 8 === 1 ? -2.6 : 2.6), mul(dir, 0.7))), ra: 0.6, rb: 0.12, ramp: THORN_TIP });
  }
}
/** THE BALL of nettle thread, wound. */
function ballOf(put: Put, c: V3): void {
  put('ball', 'ball', { k: 'ball', c, ax: [[4.6, 0, 0], [0, 4.6, 0], [0, 0, 4.4]], skin: (u, tone) => {
    const w = Math.sin(u[0] * 9 + u[2] * 4) > 0.3 ? Math.sin((u[1] * 1.2 + u[2]) * 15) : Math.sin((u[0] - u[2] * 0.8) * 15);
    return YARN[Math.max(0, Math.min(4, tone + (w > 0.45 ? 0 : w < -0.45 ? -2 : -1)))];
  } });
  for (let i = 0; i < 4; i++) leaf(put, 'ball', add(c, [Math.cos(i * 1.7) * 3.6, Math.sin(i * 1.7) * 3.6, 2.4]), [Math.cos(i * 1.7), Math.sin(i * 1.7), 0.5], [0, 0, -1], 1.9, 90 + i, 0);
}
const MARBLE: Ramp = ['#38344a', '#5b566e', '#8a859a', '#b9b4c2', '#dcd8dd'];

// ---------------------------------------------------------------------------------------------
// HER

/** (her gown's own two: art/princess.ts GOWN, ROSE) */
const GOWN: Ramp = ['#221a2c', '#382a46', '#544066', '#745a86', '#9a80a8'];
const HAIRS: Ramp = ['#141012', '#221a1e', '#342830', '#4c3a42', '#644e54'];
const SILK: Ramp = ['#3a3640', '#5e5a64', '#8e8a92', '#bcb8bc', '#dedad8'];
type Pose = Partial<Bones>;
export const boned = (p: Pose): Posed => ({ ...PRINCESS_REST, ...p }) as unknown as Posed;
function moment(p: Pose, t: number, come: V3 = [0, 0, 0]): Moment {
  const q = boned(p);
  return { s: solve(B, q), q, t, come, wind: (((t / 1.2) % 1) + 1) % 1, blur: false, glint: 0, bare: false, skull: false, rally: 0, charge: 0 } as Moment;
}
export interface HerAt {
  pose: Pose;
  t: number;
  come?: V3;
  shirt?: ShirtAt | ((s: Skeleton) => ShirtAt);
  /** The right hand's first finger laid upright (on her lips). */
  hush?: boolean;
  /** What is in her hands beside: drawn with her, by her own bones. */
  more?: (s: Skeleton, put: Put) => void;
  /** Her smile, 0 to 1. */
  smile?: number;
  /** The nettle vine in her right hand, as her fight has it. */
  vine?: (m: Moment) => V3[];
}
/** HER SOLIDS as her fight paints them, and what this scene lays over them. */
export function herBits(H: HerAt, st: Stage): Bit[] {
  const m = moment(H.pose, H.t, H.come);
  const s = m.s;
  let bits = princessPainter({ vine: (q) => (H.vine ? H.vine(q) : []), seated: () => false }).bits(st, m);
  const more: Bit[] = [];
  const put: Put = (part, piece, shape) => more.push({ part, piece, shape });
  const [ff, fl, fu] = s.face;
  // HER EYES AND HER MOUTH, seen near: the same dull pink, a lid over it, the same shut lips (her fight's are a dot each)
  bits = bits.filter((b) => b.piece !== 'eyes' && b.piece !== 'brows');
  // (seen near: her face in the moon's light, a step up; each arm one sleeve from shoulder to cuff, no seam at its elbow; its hanging sleeve cloth, folded and
  // open, as long and as wide as her fight has it)
  const hung: Record<string, V3[]> = {};
  bits = bits.flatMap((b): Bit[] => {
    const sh = b.shape;
    if ((b.piece === 'head' || b.piece === 'collar' || b.piece === 'neck') && sh.k === 'ball' && typeof sh.skin === 'function') {
      const skin = sh.skin;
      return [{ ...b, shape: { ...sh, skin: (u: V3, tone: number, x: number, y: number): string | null => {
        // (her hair combed back from its parting, strand by strand)
        // (her fight's one-dot lips left out: her mouth is drawn below)
        const v: V3 = u[2] < -0.38 && u[2] > -0.54 && Math.abs(u[1]) < 0.24 ? [u[0], u[1], -0.36] : u;
        const c = skin(v, tone, x, y);
        if (c && HAIRS.includes(c)) {
          const k = Math.sin(Math.atan2(u[1], 0.35 + Math.max(0, u[0] + 0.6)) * 15);
          return Math.abs(u[1]) < 0.05 && u[0] > -0.2 ? HAIRS[0] : HAIRS[Math.max(0, Math.min(4, tone + (k > 0.65 ? 1 : k < -0.55 ? -1 : 0)))];
        }
        return skin(v, Math.min(4, tone + 1), x, y);
      } } }];
    }
    if (b.piece === 'locks' && sh.k === 'rod') {
      // (her two locks lie on her breast, not in it)
      const on = (p: V3): V3 => add(p, mul(s.chest[0], 2.6 * Math.max(0, Math.min(1, (s.neck[2] + 3 - p[2]) / 5))));
      return [{ ...b, shape: { ...sh, a: on(sh.a), b: on(sh.b) } }];
    }
    if (b.piece === 'sleeveL' || b.piece === 'sleeveR') {
      if (sh.k === 'rod') {
        const h = (hung[b.piece] ??= []);
        h.push(...(h.length ? [sh.b] : [sh.a, sh.b]));
      }
      return [];
    }
    if (b.part === 'foreL' || b.part === 'foreR') return [{ ...b, part: `arm${b.part[4]}` }];
    return [b];
  });
  const hc = add(s.head, mul(fu, -0.2));
  const hr = B.headR;
  const onFace = (l: number, u: number, out = 0): V3 => {
    const y = l * hr[1] * 1.04, z = u * hr[2];
    const x = hr[0] * Math.sqrt(Math.max(0, 1 - l * l - u * u)) + out;
    return add(hc, add(mul(ff, x), add(mul(fl, y), mul(fu, z))));
  };
  for (const k of [-1, 1]) {
    // (her brows fine, high, lifted at the middle: kind; her lids a soft arch, lowest at their outer ends, never a frown)
    const brow = ['#3a2c32', '#4c3a42', '#5e4a50', '#6e585e', '#7e666a'] as unknown as Ramp;
    put('head', 'brow', { k: 'rod', a: onFace(k * 0.2, 0.395, 0), b: onFace(k * 0.44, 0.37, 0), ra: 0.2, rb: 0.2, ramp: brow });
    put('head', 'brow', { k: 'rod', a: onFace(k * 0.44, 0.37, 0), b: onFace(k * 0.68, 0.24, 0), ra: 0.2, rb: 0.12, ramp: brow });
    put('head', 'eye', { k: 'ball', c: onFace(k * 0.41, 0.03, -0.12), ax: [mul(ff, 0.4), add(mul(fl, 0.86), mul(fu, -0.1 * k)), mul(fu, 0.55)], skin: () => FLAME[1] });
    put('head', 'iris', { k: 'ball', c: onFace(k * 0.39, 0.04, 0.12), ax: [mul(ff, 0.42), mul(fl, 0.46), mul(fu, 0.52)], skin: () => FLAME[2] });
    put('head', 'dot', { k: 'dot', p: onFace(k * 0.37, 0.08, 0.5), c: FLAME[4], facing: ff });
    const lash = ['#2a2024', '#342830', '#3e3036', '#4c3a42', '#4c3a42'] as unknown as Ramp;
    put('head', 'lash', { k: 'rod', a: onFace(k * 0.2, 0.12, 0.04), b: onFace(k * 0.4, 0.17, 0.04), ra: 0.14, rb: 0.2, ramp: lash });
    put('head', 'lash', { k: 'rod', a: onFace(k * 0.4, 0.17, 0.04), b: onFace(k * 0.7, 0.03, 0.04), ra: 0.2, rb: 0.16, ramp: lash });
  }
  for (const side of ['L', 'R'] as const) {
    const h = hung[`sleeve${side}`];
    if (!h || h.length < 3) continue;
    const fore = norm(sub(side === 'L' ? s.handL : s.handR, side === 'L' ? s.elbowL : s.elbowR));
    const u0 = norm([fore[0], fore[1], 0], ff);
    const v0: V3 = [-u0[1], u0[0], 0];
    const R = (c: V3, a: number, b: number): Ring => ({ c, u: mul(u0, a), v: mul(v0, b) });
    put(`hang${side}`, 'sleeve', { k: 'cloth', rings: [R(h[2], 0.8, 0.4), R(lerp3(h[1], h[2], 0.55), 2.0, 0.8), R(h[1], 3.3, 1.2), R(lerp3(h[0], h[1], 0.4), 3.2, 1.6), R(add(h[0], [0, 0, 0.6]), 2.6, 1.5)], ramp: GOWN, look: { folds: [30, 75, 110, 150, 210, 255, 290, 330], lift: 0.03, hem: SILK } });
  }
  const sm = H.smile ?? 0;
  const lip: Ramp = ['#4e2a34', '#6a3a46', '#8a4c58', '#a4606a', '#b87880'];
  const lipAt = (l: number): V3 => onFace(l, -0.46 + sm * 0.55 * l * l * 2.2, 0.02);
  for (let i = 0; i < 6; i++) put('head', 'lips', { k: 'rod', a: lipAt(-0.24 + i * 0.08), b: lipAt(-0.16 + i * 0.08), ra: 0.16 + 0.1 * Math.sin((i + 0.5) / 6 * Math.PI), rb: 0.16 + 0.1 * Math.sin((i + 1) / 6 * Math.PI), ramp: lip });
  if (H.hush) {
    // (her first finger laid straight up over her lips, the others shut under it)
    bits = bits.filter((b) => b.piece !== 'fingerR');
    const lips = onFace(0, -0.46, 1.0);
    const tip = onFace(0.02, -0.02, 1.9);
    const base = add(lips, mul(sub(lips, tip), 1.15));
    const SK: Ramp = ['#6a5a5c', '#948282', '#b8a6a2', '#d4c2ba', '#e6d6ce'];
    put('handR', 'first', { k: 'rod', a: base, b: lips, ra: 0.78, rb: 0.7, ramp: SK });
    put('handR', 'first', { k: 'rod', a: lips, b: tip, ra: 0.7, rb: 0.55, ramp: SK });
    const w = norm(cross(sub(tip, base), ff), fl);
    for (let i = 1; i <= 3; i++) {
      const k0 = add(base, add(mul(w, i * 1.05), mul(fu, -0.25 * i)));
      const k1 = add(k0, add(mul(ff, 1.35), mul(fu, 0.1)));
      put('handR', 'shut', { k: 'rod', a: k0, b: k1, ra: 0.6, rb: 0.56, ramp: SK });
      put('handR', 'shut', { k: 'rod', a: k1, b: add(k1, mul(fu, -1.3)), ra: 0.56, rb: 0.5, ramp: SK });
    }
  }
  if (H.shirt) shirtBits(typeof H.shirt === 'function' ? H.shirt(s) : H.shirt, put);
  H.more?.(s, put);
  return [...bits, ...more];
}
export const skeletonOf = (p: Pose): Skeleton => solve(B, boned(p));

// ---------------------------------------------------------------------------------------------
// THE POSES

/** SITTING, her knees together before her, her feet under her hem, her head bent to her work. */
const SIT: Pose = {
  px: 0, pz: -16.5, pitch: 2, bend: 9, hunch: 8, faceUp: -26, faceTilt: 5, faceTurn: -4,
  lfx: 13.5, lfy: -1.6, lfz: 0.4, lfp: 0, lft: 4, lk: 3, rfx: 14.5, rfy: 1.6, rfz: 0.4, rfp: 0, rft: -4, rk: -3,
  lkUp: 20, rkUp: 20,
};
/** Where the ball of thread lies, from where she sits. */
const BALL: V3 = [7, -18, 4.4];
/** (a) SHE KNITS: the needles crossed before her, tip under tip; `k` 0 to 1 round one stitch. */
export function knitting(t: number, k: number): HerAt {
  const a = k * TAU;
  const L: V3 = [14.6, 4.7, 35.2 + 0.3 * Math.sin(a)];
  const R: V3 = [14.6 + 0.9 * Math.sin(a), -4.7 + 0.5 * Math.cos(a), 35.4 - 0.9 * Math.cos(a)];
  return {
    pose: { ...SIT, faceTurn: -4 + 1.5 * Math.sin(a), lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], le: -18, rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2], re: 18 },
    t, smile: 0.4,
    more: (s, put) => {
      const X: V3 = [19.4, 0, 38];
      for (const [h, q] of [[s.handL, 1], [s.handR, -1]] as const) {
        const w = norm(sub(X, h));
        put('needles', 'pin', { k: 'rod', a: add(h, mul(w, -9)), b: add(X, add(mul(w, 3.4), [0, 0, q * 0.6])), ra: 0.62, rb: 0.32, ramp: BONE_PIN });
        put('needles', 'knob', { k: 'ball', c: add(h, mul(w, -9.4)), ax: [[1.15, 0, 0], [0, 1.15, 0], [0, 0, 1.15]], skin: BONE_PIN });
      }
      lapShirt(put, X, t);
      threadBits(hanging(add(s.handR, [1.2, 0.4, -0.4]), add(BALL, [-1, 1.6, 3.8]), 7), put);
    },
  };
}
/** The shirt on her lap: hung from the needles over her knees and down before them. */
function lapShirt(put: Put, X: V3, t: number): void {
  const line: V3[] = [add(X, [0, 0, -0.4]), add(X, [0.8, 0, -6]), add(X, [3.6, 0, -11.5]), add(X, [5.6, 0, -18]), add(X, [6.2, 0, -26])];
  const wide = [5.0, 8.4, 9.8, 10.4, 11.2];
  const N = 12;
  const R = 16;
  const at = (c: number, v: number): V3 => {
    const f = Math.min(3.999, v * 4);
    const i = Math.floor(f);
    const p = lerp3(line[i], line[i + 1], f - i);
    const w = wide[i] + (wide[i + 1] - wide[i]) * (f - i);
    return [p[0] - 2.6 * c * c * Math.min(1, v * 2) + 0.7 * v * Math.sin(c * 6), p[1] + c * w, p[2] - 0.6 * c * c];
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < N; c++) {
    const g = (x: number, y: number): V3 => at(-1 + (2 * x) / N, y / R);
    const a = g(c, r), b = g(c + 1, r), e = g(c, r + 1), h = g(c + 1, r + 1);
    const m = mul(add(add(a, b), add(e, h)), 0.25);
    const u = mul(sub(add(b, h), add(a, e)), 0.25);
    const w = mul(sub(add(e, h), add(a, b)), 0.25);
    const lu = Math.hypot(...u), lw = Math.hypot(...w);
    const out = cross(u, w)[0] > 0;
    put('lap', 'lap', { k: 'panel', c: m, u: mul(u, 1.1), v: mul(w, 1.1), skin: (x, y, fr, tone) => {
      const s = (c + 0.5 + (x / lu) * 0.5) * 1.75;
      const v = (r + 0.5 + (y / lw) * 0.5) * 1.75;
      if (v > 27.2 + 0.8 * Math.sin(s * 2.1)) return null;
      return knit(s, v, fr === out ? tone : Math.max(0, tone - 1), fr === out ? YARN : YARN_IN);
    } });
  }
  for (let i = 0; i < 12; i++) {
    const c = 1.7 * hash(i, 1, 4431) - 0.85;
    const v = i < 6 ? 0.96 : 0.25 + 0.6 * hash(i, 2, 4431);
    leaf(put, 'lap', add(at(i < 6 ? -0.85 + i * 0.34 : c, v), [0.5, 0, 0]), norm([0.6, hash(i, 3, 4431) - 0.5, -0.5]), [0, 0, -1], 2.3 + 0.7 * hash(i, 4, 4431), 110 + i, t);
  }
}

/** A hand (`q` 1 her left) closed on the cloth from behind: its thumb and its fingers' ends over the edge, before it. */
function gripOn(put: Put, h: V3, q: number): void {
  const SK: Ramp = ['#6a5a5c', '#948282', '#b8a6a2', '#d4c2ba', '#e6d6ce'];
  put('thumbs', `t${q}`, { k: 'rod', a: add(h, [0.4, -q * 1.4, 1.0]), b: add(h, [2.9, -q * 1.7, 0.3]), ra: 0.75, rb: 0.68, ramp: SK });
  put('thumbs', `t${q}`, { k: 'rod', a: add(h, [2.9, -q * 1.7, 0.3]), b: add(h, [3.2, -q * 1.3, -2.3]), ra: 0.68, rb: 0.55, ramp: SK });
  for (let i = 0; i < 3; i++) put('thumbs', `f${q}`, { k: 'rod', a: add(h, [1.0, q * (i * 1.15 - 0.4), 1.3]), b: add(h, [2.8, q * (i * 1.15 - 0.4), -0.9]), ra: 0.6, rb: 0.5, ramp: SK });
}

// ---------------------------------------------------------------------------------------------
// WHERE EVERYTHING IS

/** Where the hero is stood for it, tiles from her on the floor. */
const HIM = 108;
export const MARK: readonly [number, number] = [2.75 * Math.cos((HIM * Math.PI) / 180), 2.75 * Math.sin((HIM * Math.PI) / 180)];
/** Her facings (paintFine `deg`): to him (her body a little less far round than he is); and at her knitting, her back half to him. */
export const DEG_HIM = -64;
export const DEG_KNIT = 38;
export const SWAN_K = 2;
/** How near the camera comes for the shirt: as near as holds her crown and the hero's feet; she is painted a dot to a dot of the screen for it. */
export const NEAR_K = 4;
/** Her seat, from where she stands in her fight (the figures' own lengths, on the floor): behind her as she knits, so that she comes forward off it. */
export const SEAT: V3 = spun([-27, 0, 0], DEG_KNIT);
/** THE ELEVEN on the ground: across and down the screen from her (dots at zoom 1), and how far each lies turned from the hero (degrees). The way he comes in, from up and left, is left open. */
export const ELEVEN: ReadonlyArray<readonly [number, number, number]> = [
  [-190, 72, 62], [66, 85, -58], [-206, 10, -66], [150, 62, 48], [-124, -99, -60], [114, -22, -52], [-278, -56, 40], [240, 10, 74], [-34, -100, -38], [214, -78, 34], [94, -98, -66],
];

// ---------------------------------------------------------------------------------------------
// THE SCENE, by its clock (seconds from the hero's coming)

export const STOP = 1.6;
/** (the needles stop; all in the same breath the necks go up) */
export const BITE = 2.2;
export const RISE = 2.65;
export const SHAKE = 3.3;
/** (held up whole before her, only her eyes over it) */
export const HOLD = 3.85;
/** (lowered a hand's breadth: her face) */
export const LOWER = 4.65;
export const NOD = 5.02;
export const HUSH = 5.3;
/** (she lets it fall: they go up) */
export const FALL = 6.1;
/** (the wings the whole picture) */
export const COVER = 6.6;
export const LONG = 8.1;
export const STITCH = 0.8;
/** (her near pictures from here, her far ones again from there) */
export const NEAR_FROM = 2.4;
export const FAR_FROM = COVER;

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'le', 'rhx', 'rhy', 'rhz', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp'] as const;
type Full = Record<(typeof FIELDS)[number], number>;
const fullOf = (p: Pose): Full => {
  const q = boned(p) as unknown as Record<string, number>;
  return Object.fromEntries(FIELDS.map((f) => [f, q[f] ?? 0])) as Full;
};
/** Her fight's own stand, its hands said on the floor's axes. */
const REST_FULL: Full = (() => {
  const p = princessStand().keys[0].pose as Pose;
  const s = skeletonOf(p);
  return { ...fullOf(p), lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2], rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2] };
})();
const WORK = fullOf(knitting(0, 0).pose);
const UP: Pose = { px: 1.5, pz: PRINCESS_REST.pz, pitch: 3, bend: 4, lfx: 3, rfx: -4 };
const hold = (more: Pose): Full => fullOf({ ...UP, faceUp: 5, faceTilt: 4, faceTurn: -9, lhx: 21.5, lhy: 12.2, lhz: 53.5, le: -20, rhx: 21.5, rhy: -12.2, rhz: 53.5, re: 20, ...more });
const TALL = { px: 0.5, pitch: 0, bend: -1, pz: 3.6, faceUp: 4, faceTilt: 0, faceTurn: -10, lhx: 16.2, lhy: 12.6, lhz: 76, le: -14, rhx: 16.2, rhy: -12.6, rhz: 76, re: 14 };
const LIPS_BODY: Pose = { px: 0.8, pitch: 1, bend: 3, faceUp: 4, faceTilt: 13, faceTurn: -8, lhx: 15.5, lhy: 12.5, lhz: 51, le: -24 };
/** Where her hand is with its first finger on her lips. */
export const LIPS: V3 = (() => {
  const s0 = skeletonOf({ ...hold(LIPS_BODY), lhIn: 2, rhIn: 2 } as Pose);
  const lips = add(add(s0.head, mul(s0.face[2], -0.2 - 0.46 * B.headR[2])), mul(s0.face[0], B.headR[0] * 0.9));
  return add(lips, add(mul(s0.face[2], -4.6), add(mul(s0.face[0], 1.4), mul(s0.face[1], -0.9))));
})();
const hush = (more: Pose = {}): Full => hold({ ...LIPS_BODY, rhx: LIPS[0], rhy: LIPS[1], rhz: LIPS[2], re: 14, ...more });
const w = (more: Partial<Full>): Full => ({ ...WORK, ...more });
const KEYS: ReadonlyArray<readonly [number, Full]> = [
  [0, WORK],
  [STOP, WORK],
  // (she has heard: her hands still; her head comes up a little, and does not turn)
  [STOP + 0.35, w({ faceUp: -12, bend: 6, hunch: 5, faceTurn: -2, faceTilt: 2 })],
  [BITE, w({ faceUp: -12, bend: 6, hunch: 5, faceTurn: -2, faceTilt: 2 })],
  // (the work up to her mouth, her teeth to the thread; and off with it, her head thrown aside)
  [BITE + 0.22, w({ faceUp: -22, bend: 11, hunch: 9, faceTurn: -16, faceTilt: 10, lhx: 13.5, lhy: 3.4, lhz: 41, rhx: 11.2, rhy: -4.4, rhz: 42.5 })],
  [BITE + 0.34, w({ faceUp: 2, bend: 2, hunch: 2, faceTurn: 24, faceTilt: -9, lhx: 15, lhy: 5, lhz: 39, rhx: 13.6, rhy: -7.5, rhz: 40 })],
  // (up off her seat and round to him, the shirt gathered before her)
  [RISE + 0.12, w({ faceUp: -4, bend: 12, pitch: 8, px: 3, pz: -14, lhx: 19, lhy: 5, lhz: 38, rhx: 19, rhy: -5, rhz: 38 })],
  [RISE + 0.42, hold({ pitch: 5, pz: -3, bend: 6, faceTurn: -26, faceUp: 2, lhx: 19, lhy: 6, lhz: 47, rhx: 19, rhy: -6, rhz: 47, lfx: 6, rfx: 4 })],
  [SHAKE, hold({ pitch: -3, bend: -6, pz: 3.4, faceTurn: -6, faceUp: 4, lhx: 15, lhy: 8.5, lhz: 60, rhx: 15, rhy: -8.5, rhz: 60 })],
  // (the shake: thrown up and snapped down and out, all her back in it)
  [SHAKE + 0.16, hold({ pitch: -6, bend: -9, pz: 4.2, lhx: 13.5, lhy: 10.5, lhz: 64, rhx: 13.5, rhy: -10.5, rhz: 64, faceUp: 8 })],
  [SHAKE + 0.3, hold({ pitch: 8, bend: 12, pz: 0.6, px: 2.5, lhx: 23, lhy: 12.4, lhz: 47, rhx: 23, rhy: -12.4, rhz: 47, faceUp: 0 })],
  // (THE GREAT PICTURE: straight up to her full height, both arms out before her, the shirt whole from her two hands, her eyes over its collar)
  [HOLD, hold(TALL)],
  [LOWER - 0.32, hold({ ...TALL, faceTilt: 3, lhz: TALL.lhz + 0.5, rhz: TALL.rhz + 0.5 })],
  [LOWER - 0.02, hold({ ...TALL, faceTilt: 6 })],
  // (a hand's breadth down: her face, her head to one side)
  [LOWER + 0.24, hold({ pitch: 1, bend: 2, faceTilt: 17, faceUp: 6, lhx: 22, rhx: 22, lhz: 55, rhz: 54.4 })],
  // (it fits: one nod)
  [NOD - 0.06, hold({ pitch: 1, bend: 2, faceTilt: 17, faceUp: 6, lhx: 22, rhx: 22, lhz: 54.6, rhz: 54 })],
  [NOD + 0.1, hold({ faceTilt: 11, faceUp: -13, bend: 6 })],
  [NOD + 0.25, hold({ faceTilt: 12, faceUp: 6 })],
  [HUSH, hold({ faceTilt: 12, faceUp: 5 })],
  [HUSH + 0.22, hold({ ...LIPS_BODY, rhx: 17, rhy: -13, rhz: 60.5, re: 16, faceTilt: 12 })],
  [HUSH + 0.42, hush()],
  [FALL - 0.1, hush({ faceTilt: 15, faceUp: 6 })],
  // (her hands opened, thrown wide and up: and they go)
  [FALL + 0.1, hold({ faceTilt: 5, faceUp: 0, bend: 8, pitch: 3, pz: 0.6, lhx: 15, lhy: 14, lhz: 48, rhx: 14, rhy: -10, rhz: 62, le: -20, re: 14 })],
  [FALL + 0.36, hold({ pitch: -5, bend: -10, pz: 5, faceTilt: 0, faceUp: 14, faceTurn: 0, lhx: 6, lhy: 21, lhz: 74, rhx: 6, rhy: -21, rhz: 74, le: -10, re: 10, lfp: 26, rfp: 30 })],
  [COVER + 0.45, hold({ pitch: -5, bend: -9, pz: 6, faceTilt: 4, faceUp: 10, faceTurn: -3, lhx: 4, lhy: 22, lhz: 70, rhx: 4, rhy: -22, rhz: 69, le: -10, re: 10, lfp: 26, rfp: 30 })],
  [COVER + 1.15, { ...REST_FULL, pz: REST_FULL.pz + 2.2, faceTilt: 9, lhy: REST_FULL.lhy + 3, lhz: REST_FULL.lhz + 3, rhy: REST_FULL.rhy - 3, rhz: REST_FULL.rhz + 2 }],
  [LONG, REST_FULL],
];
const TRACKS = Object.fromEntries(FIELDS.map((f) => [f, track(KEYS.map(([t, p]) => [t, p[f]] as const))])) as Record<(typeof FIELDS)[number], (t: number) => number>;
/** Her facing, and where she is off her place, as she turns to him. */
const turnK = track([[RISE + 0.05, 0], [RISE + 0.35, 0.5], [SHAKE - 0.02, 1]]);
const offK = track([[RISE + 0.05, 0], [RISE + 0.4, 0.72], [SHAKE + 0.05, 1]]);
export const degAt = (t: number): number => DEG_KNIT + (DEG_HIM - DEG_KNIT) * turnK(t);
export const offAt = (t: number): V3 => mul(SEAT, 1 - offK(t));
/** THE SHIRT'S WEIGHT: swung out before her and back, along her hands and toward him. */
const swingF = track([[RISE, -2], [SHAKE - 0.1, -7], [SHAKE + 0.16, -4], [SHAKE + 0.32, 17], [SHAKE + 0.46, -5], [HOLD + 0.06, 2.6], [HOLD + 0.26, -1.2], [HOLD + 0.5, 0.4], [LOWER, 0], [LOWER + 0.2, -2.4], [LOWER + 0.42, 1], [HUSH, 0], [HUSH + 0.35, 2], [HUSH + 0.65, -0.6], [FALL, 0]]);
const swingS = track([[RISE, 7], [SHAKE - 0.15, 9], [SHAKE + 0.2, -4], [SHAKE + 0.46, 2.4], [HOLD + 0.1, -1.2], [HOLD + 0.4, 0.7], [HOLD + 0.7, 0], [HUSH, 0], [HUSH + 0.26, 7.5], [HUSH + 0.52, -1.4], [FALL - 0.02, 2.6]]);
/** THE MOON COMES THROUGH IT as she holds it up, and less as she lowers it. */
export const moonAt = (t: number): number => smooth01(SHAKE + 0.32, HOLD, t) * (1 - 0.55 * smooth01(LOWER, LOWER + 0.3, t)) * (1 - smooth01(HUSH, HUSH + 0.4, t));
/** (how far its right shoulder has slipped from her hand) */
const slip = track([[HUSH + 0.02, 0], [HUSH + 0.26, 1.08], [HUSH + 0.44, 1]]);
function smooth01(a: number, b: number, t: number): number {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
/** THE STORM they make, 0 to 1. */
export const stormAt = (t: number): number => smooth01(FALL + 0.05, FALL + 0.35, t) * (1 - smooth01(COVER + 0.5, LONG - 0.15, t));

/** HER at a moment of the scene. */
export function herAt(t: number): HerAt {
  if (t < STOP) return knitting(t, (t / STITCH) % 1);
  const p = Object.fromEntries(FIELDS.map((f) => [f, TRACKS[f](t)])) as unknown as Pose;
  const pose: Pose = { ...p, lhIn: 2, rhIn: 2 };
  const wind = stormAt(t);
  const come: V3 = wind > 0.01 ? [wind * (-1.6 + 1.2 * Math.sin(t * 17)), wind * (3.2 + 1.3 * Math.sin(t * 13 + 1)), -0.6 * wind] : t > RISE && t < HOLD ? mul([1, -0.7, 0], 1.6 * Math.sin((Math.PI * (t - RISE)) / (HOLD - RISE))) : [0, 0, 0];
  const at: HerAt = { pose, t, come, smile: 0.4 + 0.6 * smooth01(LOWER, LOWER + 0.3, t) };
  if (t < RISE + 0.1) return { ...at, more: (s, put) => inWork(s, put, t) };
  if (t >= COVER - 1e-6) return { ...at, vine: (m) => restVine(m.s, m) };
  // (it falls from her opened hand, crumpling)
  const drop = Math.max(0, t - FALL);
  const g = 260 * drop * drop;
  const k = slip(t);
  return {
    ...at,
    hush: t > HUSH + 0.27 && t < FALL + 0.03,
    shirt: (s) => {
      const b = add(s.handL, [0.9, 0.4 * k, -0.6]);
      const a = lerp3(add(s.handR, [0.9, 0, -0.6]), add(b, [0.7, -18.4, -9.9]), Math.min(1, k));
      const f0 = (v: V3, less: number): V3 => (drop > 0 ? [LET[0] + v[0] * 0.12, v[1], Math.max(3, LET[1] - g + less)] : v);
      // (its hem on the ground, the rest folds down after it and lies)
      const laid = drop > 0 ? Math.max(0.04, Math.min(1, (Math.max(3, LET[1] - g) - 1.5) / 36)) : 1;
      return { a: f0(a, k > 0.5 ? -9 : 0), b: f0(b, 0), face: [1, 0, 0.05], down: laid < 1 ? [Math.sqrt(1 - laid * laid), 0, -laid] : [0.03, 0, -1], swing: [swingS(t), swingF(t)], moon: moonAt(t), taut: smooth01(SHAKE + 0.35, HOLD, t) * (1 - smooth01(HUSH, HUSH + 0.3, t)), t };
    },
    more: (s, put) => {
      if (drop <= 0) gripOn(put, s.handL, 1);
      if (k < 0.12) gripOn(put, s.handR, -1);
    },
  };
}
/** (where her left hand lets go of it: how far before her, how high) */
const LET: readonly [number, number] = [14, 50.5];
/** The needles and the shirt on her lap, in her hands; the thread to the ball till she bites it through, its two ends then. */
function inWork(s: Skeleton, put: Put, t: number): void {
  const mid = lerp3(s.handL, s.handR, 0.5);
  const X: V3 = add(mid, [4.8, 0, 2.7]);
  for (const [h, q] of [[s.handL, 1], [s.handR, -1]] as const) {
    const d = norm(sub(X, h));
    put('needles', 'pin', { k: 'rod', a: add(h, mul(d, -9)), b: add(X, add(mul(d, 3.4), [0, 0, q * 0.6])), ra: 0.62, rb: 0.32, ramp: BONE_PIN });
    put('needles', 'knob', { k: 'ball', c: add(h, mul(d, -9.4)), ax: [[1.15, 0, 0], [0, 1.15, 0], [0, 0, 1.15]], skin: BONE_PIN });
  }
  lapShirt(put, X, t);
  if (t < BITE + 0.24) threadBits(hanging(add(s.handR, [1.2, 0.4, -0.4]), add(BALL, [-1, 1.6, 3.8]), 7 - 6 * smooth01(BITE, BITE + 0.22, t)), put);
  else {
    // (bitten through: the end from her hand flies, the other falls)
    const u = Math.min(1, (t - BITE - 0.24) / 0.3);
    const h = add(s.handR, [1.2, 0.4, -0.4]);
    threadBits([h, add(h, [2 + 3 * (1 - u), -4 * (1 - u) - 1, 1 - 4 * u]), add(h, [3 + 4 * (1 - u), -7 * (1 - u) - 1, 3 - 11 * u])], put);
  }
}

// ---------------------------------------------------------------------------------------------
// HER SEAT, AND THE NETTLES GROWN UP ROUND IT

/** The drum of the garden's marble, the ball of thread before it (as she sits, turned `DEG_KNIT`). */
export function seatBits(): Bit[] {
  const more: Bit[] = [];
  const put: Put = (part, piece, shape) => more.push({ part, piece, shape });
  const R = 8.4;
  const top = 17.6;
  const c: V3 = [-1, 0, 0];
  put('stool', 'drum', { k: 'cloth', rings: [{ c: [c[0], c[1], 0.8], u: [R + 1, 0, 0], v: [0, R + 1, 0] }, { c: [c[0], c[1], 3], u: [R, 0, 0], v: [0, R, 0] }, { c: [c[0], c[1], top - 2], u: [R, 0, 0], v: [0, R, 0] }, { c: [c[0], c[1], top], u: [R + 1.2, 0, 0], v: [0, R + 1.2, 0] }], ramp: MARBLE, look: { folds: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], lift: 0.02 }, rigid: true });
  put('stool', 'top', { k: 'ball', c: [c[0], c[1], top - 0.4], ax: [[R + 1.2, 0, 0], [0, R + 1.2, 0], [0, 0, 0.9]], skin: MARBLE });
  ballOf(put, BALL);
  return more;
}
const PLANT: Ramp = ['#0f1a12', '#1b2e1c', '#2f4a2a', '#4a6b3c', '#7f9c66'];
/** A NETTLE, knee high: a square stalk, its leaves in pairs, each pair across the last, smaller to its top; its hairs in the light. */
export function nettlePlant(seed: number): Bit[] {
  const more: Bit[] = [];
  const put: Put = (part, piece, shape) => more.push({ part, piece, shape });
  const stalks = 2 + Math.floor(hash(seed, 1, 8901) * 2);
  for (let j = 0; j < stalks; j++) {
    const h = (15 + 7 * hash(seed, 2 + j, 8902)) * (j ? 0.78 : 1);
    const a0 = hash(seed, 5 + j, 8903) * TAU;
    const r0 = j ? 3.6 : 0;
    const base: V3 = [Math.cos(a0) * r0, Math.sin(a0) * r0, 0];
    const lean: V3 = [Math.cos(a0) * 0.16, Math.sin(a0) * 0.16, 1];
    const at = (k: number): V3 => add(base, add(mul(norm(lean), h * k), [0.9 * Math.sin(k * 4 + seed), 0.9 * Math.cos(k * 3 + seed), 0]));
    for (let i = 0; i < 8; i++) put('stalk', 'stalk', { k: 'rod', a: at(i / 8), b: at((i + 1) / 8), ra: 0.7 - 0.05 * i, rb: 0.65 - 0.05 * i, ramp: PLANT });
    for (let i = 0; i < 5; i++) {
      const k = 0.2 + 0.19 * i;
      for (const q of [0, Math.PI]) {
        const a = a0 + i * (Math.PI / 2) + 0.4 + q;
        leafIn(PLANT, () => leaf(put, `leaf${i % 2}${q ? 'b' : 'a'}`, at(k), [Math.cos(a), Math.sin(a), 0.25 + 0.12 * i], [0, 0, -1], 3.5 - 0.42 * i, seed * 7 + i, 0));
      }
    }
    for (let i = 0; i < 5; i++) {
      const p = at(0.35 + 0.13 * i);
      const a = hash(seed, 20 + i + j * 9, 8904) * TAU;
      put('stalk', 'hair', { k: 'rod', a: p, b: add(p, [Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0.5]), ra: 0.24, rb: 0.2, ramp: HAIR_PALE });
    }
  }
  return more;
}
/** WHERE THE NETTLES STAND: across and down the screen from her, which plant, how big; thick round the drum and thinning out between the swans; clear of
 *  her own place, of the swans, of the hero's way in and of his mark. `front`: nearer us than she is, dark. */
export function nettleBed(seat: readonly [number, number], mark: readonly [number, number]): { x: number; y: number; n: number; s: number; front: boolean }[] {
  const out: { x: number; y: number; n: number; s: number; front: boolean }[] = [];
  const seg = (x: number, y: number, a: readonly [number, number], b: readonly [number, number]): number => {
    const dx = b[0] - a[0], dy = (b[1] - a[1]) * 2;
    const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * 2 * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - a[0] - dx * k, (y - a[1]) * 2 - dy * k);
  };
  for (let i = 0; i < 900 && out.length < 74; i++) {
    const a = hash(i, 1, 8911) * TAU;
    const r = 10 + 118 * Math.pow(hash(i, 2, 8911), 1.5);
    const x = Math.round(seat[0] + Math.cos(a) * r);
    const y = Math.round(seat[1] + Math.sin(a) * r * 0.55);
    if (seg(x, y, seat, [0, 0]) < (y < 0 ? 17 : 30) || seg(x, y, [-300, -165], mark) < 30 || Math.hypot(x - mark[0], (y - mark[1]) * 2) < 44) continue;
    if (ELEVEN.some(([sx, sy]) => Math.hypot(x - sx, (y - sy) * 1.9) < 46)) continue;
    // (what he and the shirt are seen between: nothing tall there)
    if (y > 4 && x > mark[0] - 20 && x < 44) continue;
    if (out.some((o) => Math.hypot(x - o.x, (y - o.y) * 2) < 9)) continue;
    out.push({ x, y, n: i % 5, s: 1.05 - 0.35 * (r / 128), front: false });
  }
  for (const [x, y, n] of [[72, 36, 0], [92, 32, 3], [104, 42, 1], [-178, 34, 2], [-196, 40, 0], [-162, 46, 3]] as const) out.push({ x, y, n, s: 1, front: true });
  return out;
}

// ---------------------------------------------------------------------------------------------
// THE STORM

/** How each of the eleven goes up: turned so far from how it lay (degrees), its nose up, its roll. */
export const UPWARD: ReadonlyArray<readonly [number, number, number]> = [
  [30, -30, 10], [-30, -30, -10], [35, -34, 8], [20, -30, -10], [-30, -36, 0], [-20, -34, 10], [30, -32, 8], [20, -30, -8], [-30, -36, 6], [20, -34, -6], [-30, -36, 4],
];
/** The three painted near, that go by us: their way, their nose, their roll, how fine. */
export const NEAR: ReadonlyArray<readonly [number, number, number, number]> = [[60, -32, 12, 5.5], [-160, -34, 14, 5], [150, -36, 0, 4.5]];
/** FEATHERS shaken out of them: how fine each is painted, how it lies (degrees), its turn toward us. */
export const DOWNFALL: ReadonlyArray<readonly [number, number, number]> = [[2, 20, 1], [2, -50, 0.85], [2, 110, 1], [3.5, -20, 1], [3.5, 70, 0.85], [6, 35, 1]];
