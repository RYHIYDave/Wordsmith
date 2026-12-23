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
import { PRINCESS_BODY, PRINCESS_REST, princessPainter } from './princess';
import { VINE_LEAF, leafShape } from './princess_vine';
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

function placed(b: Bit, K: number, deg: number): Bit {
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
export function paintFine(make: (st: Stage) => Bit[], K: number, deg: number, can: Can, ref: V3, rim: string | null = ENEMY_RIM): Painted {
  const st = stage('front', can.ax, can.ay, can);
  const bits = make(turnedStage(st, deg)).map((b) => placed(b, K, deg));
  const lights = paintBits(st, bits, spun(mul(ref, K), deg));
  return { px: st.whole(rim), lights };
}

// ---------------------------------------------------------------------------------------------
// THE NETTLE SHIRT

/** Its thread, spun of nettles: rough, green, a step yellower than its leaves. */
export const YARN: Ramp = ['#1c3216', '#2f5322', '#4f7c30', '#7ba845', '#a9cf66'];
const YARN_IN: Ramp = ['#101c0f', '#182b14', '#24401c', '#34582a', '#44703a'];
const YARN_DEEP: Ramp = ['#142612', '#22401a', '#3a6226', '#5b8636', '#83ab4e'];
const NEEDLE: Ramp = ['#4a4038', '#7c6f5e', '#b3a68e', '#ddd3ba', '#f6f0de'];
const BONE_PIN = NEEDLE;
const THORN: Ramp = ['#26190f', '#3f2a18', '#5e4324', '#7d6034', '#9a7c48'];
const THORN_TIP: Ramp = ['#7d6034', '#a88a54', '#cdb27c', '#e8d6a8', '#f6ecce'];

export interface ShirtAt {
  /** Its shoulders, where her hands have it: the wearer's right and left as it is seen from its front. */
  a: V3;
  b: V3;
  /** The way its front faces, and the way it hangs. */
  face: V3;
  down: V3;
  /** Its hem and its loose sleeve swung (its own lengths, along `a` to `b`, and along `face`). */
  swing: readonly [number, number];
  t: number;
}
const LONG = 31;
/** KNITTING: rows of small Vs, each row its own, the thread's twist in it; `s` across, `v` down. */
function knit(s: number, v: number, tone: number, ramp: Ramp): string {
  const W = 1.9;
  const H = 1.75;
  const x = Math.abs((((s / W) % 1) + 1) % 1 - 0.5) * 2;
  const y = (((v / H + x * 0.62) % 1) + 1) % 1;
  if (y < 0.24 || x < 0.1) return ramp[Math.max(0, tone - 1)];
  if (y > 0.7 && x > 0.35) return ramp[Math.min(4, tone + 1)];
  return ramp[tone];
}
/** A NETTLE'S LEAF: broad at its stalk, drawn out to a point, saw-toothed all round, its veins pale; a little folded along its middle. */
function leaf(put: Put, part: string, at: V3, out: V3, down: V3, size: number, seed: number, t: number): void {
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
      if (y < 0.1) return VINE_LEAF[4];
      if (Math.abs((((x * 5 - y * 0.9) % 1) + 1) % 1) < 0.17) return VINE_LEAF[Math.min(4, T + 1)];
      return VINE_LEAF[T];
    } });
  }
}
/**
 * THE SHIRT, held up by its shoulders: front and back, a round neck between, its right sleeve whole, its left still being made: short, its last row's
 * loops open on the needle, the thread going from it. Leaves and thorns stand out of the knitting, thick along the hem and the neck.
 */
export function shirtBits(S: ShirtAt, put: Put): { needle: V3; loose: V3 } {
  const across = sub(S.b, S.a);
  const wide = Math.hypot(across[0], across[1], across[2]);
  const e = norm(across);
  const d = norm(S.down);
  const f = norm(sub(S.face, mul(e, dot(S.face, e))));
  const mid = lerp3(S.a, S.b, 0.5);
  // (half its width at a height down it, 0 its shoulders, 1 its hem: narrower under the arms, a little flared at the hem)
  const half = (v: number): number => (wide / 2) * (1.02 - 0.05 * Math.sin(Math.PI * Math.min(1, v * 1.5)) + 0.16 * v * v);
  // (the shirt's own weight hangs it between her hands: its top edge sags to the neck)
  const at = (c: number, v: number, front: number): V3 => {
    const sway = v * v;
    const bulge = front * (1.5 + 2.6 * v) * Math.sqrt(Math.max(0, 1 - c * c)) + v * 0.9 * Math.sin(c * 5.2 + 0.7);
    const sag = 1.5 * (1 - c * c) * (1 - v);
    return add(add(mid, mul(e, c * half(v) + S.swing[0] * sway)), add(mul(d, v * LONG + sag), mul(f, bulge + S.swing[1] * sway)));
  };
  const NC = 14;
  const NR = 12;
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
        const hem = 1 - 0.028 * (1 + Math.sin(cc * 23 + s1)) ;
        if (vv > hem) return null;
        const outside = fr === out;
        const s = cc * 13;
        const y = vv * LONG;
        // (round the neck and the hem a thick plaited edge)
        if (vv - top < 0.05 && Math.abs(cc) < 0.5) return (outside ? YARN : YARN_IN)[Math.max(1, Math.min(4, tone + (Math.floor((s + y) / 0.9) % 2 ? 1 : 0)))];
        const fold = Math.sin(cc * 9 + vv * 1.4) > 0.72 ? 1 : 0;
        return outside ? knit(s, y, Math.max(0, Math.min(4, tone - fold + (Math.sin(cc * 9 + 0.9) > 0.85 ? 1 : 0))), YARN) : knit(s, y, Math.max(0, tone - 1), YARN_IN);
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
          return fr === out ? knit(s, y, tone, YARN) : knit(s, y, Math.max(0, tone - 1), YARN_IN);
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
  [[-0.72, 0.16], [-0.3, 0.4], [0.62, 0.3], [0.2, 0.56], [-0.66, 0.62], [0.72, 0.7], [-0.12, 0.8]].forEach(([c, v], i) => put2(c, v, 31 + i, 2.5 + 0.7 * hash(i, 3, 4421)));
  // (at the hem, hanging out under it here and there, one over another, no two alike)
  [[-0.95, 0.5, 2.7], [-0.78, -0.35, 3.4], [-0.45, 0.25, 2.4], [-0.3, -0.5, 3.0], [0.08, 0.35, 3.3], [0.22, -0.2, 2.3], [0.55, -0.45, 3.1], [0.74, 0.3, 2.6], [0.95, 0.6, 3.2]].forEach(([c, o, z], i) =>
    leaf(put, 'shirt', add(at(c, 0.93 - 0.05 * (i % 2), 1), mul(f, 0.5)), norm(add(d, add(mul(e, o), mul(f, 0.25)))), f, z, 50 + i, S.t));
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

const HOVER = PRINCESS_REST;
/** (her gown's own two: art/princess.ts GOWN, ROSE) */
const GOWN: Ramp = ['#221a2c', '#382a46', '#544066', '#745a86', '#9a80a8'];
const HAIRS: Ramp = ['#141012', '#221a1e', '#342830', '#4c3a42', '#644e54'];
const SILK: Ramp = ['#3a3640', '#5e5a64', '#8e8a92', '#bcb8bc', '#dedad8'];
type Pose = Partial<Bones>;
const boned = (p: Pose): Posed => ({ ...PRINCESS_REST, ...p }) as unknown as Posed;
function moment(p: Pose, t: number, come: V3 = [0, 0, 0]): Moment {
  const q = boned(p);
  return { s: solve(B, q), q, t, come, wind: (((t / 1.2) % 1) + 1) % 1, blur: false, glint: 0, bare: false, skull: false, rally: 0, charge: 0 } as Moment;
}
export interface HerAt {
  pose: Pose;
  t: number;
  come?: V3;
  /** Sitting on her stool. */
  sits?: boolean;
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
  if (H.sits) {
    // (her skirt over her lap: the painter's own, from her waist over her knees to her feet; the stool under her: a drum of the garden's marble)
    const c: V3 = [s.pelvis[0] - 1, s.pelvis[1], 0];
    const R = 8.4;
    const top = s.pelvis[2] - 4.5;
    put('stool', 'drum', { k: 'cloth', rings: [{ c: [c[0], c[1], 0.8], u: [R + 1, 0, 0], v: [0, R + 1, 0] }, { c: [c[0], c[1], 3], u: [R, 0, 0], v: [0, R, 0] }, { c: [c[0], c[1], top - 2], u: [R, 0, 0], v: [0, R, 0] }, { c: [c[0], c[1], top], u: [R + 1.2, 0, 0], v: [0, R + 1.2, 0] }], ramp: MARBLE, look: { folds: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], lift: 0.02 }, rigid: true });
  }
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
/** (a) SHE KNITS: the needles crossed before her, tip under tip; `k` 0 to 1 round one stitch. */
export function knitting(t: number, k: number): HerAt {
  const a = k * TAU;
  const L: V3 = [14.6, 4.7, 35.2 + 0.3 * Math.sin(a)];
  const R: V3 = [14.6 + 0.9 * Math.sin(a), -4.7 + 0.5 * Math.cos(a), 35.4 - 0.9 * Math.cos(a)];
  return {
    pose: { ...SIT, faceTurn: -4 + 1.5 * Math.sin(a), lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], le: -18, rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2], re: 18 },
    t, sits: true, smile: 0.4,
    more: (s, put) => {
      const X: V3 = [19.4, 0, 38];
      for (const [h, q] of [[s.handL, 1], [s.handR, -1]] as const) {
        const w = norm(sub(X, h));
        put('needles', 'pin', { k: 'rod', a: add(h, mul(w, -9)), b: add(X, add(mul(w, 3.4), [0, 0, q * 0.6])), ra: 0.62, rb: 0.32, ramp: BONE_PIN });
        put('needles', 'knob', { k: 'ball', c: add(h, mul(w, -9.4)), ax: [[1.15, 0, 0], [0, 1.15, 0], [0, 0, 1.15]], skin: BONE_PIN });
      }
      lapShirt(put, X, t);
      const c: V3 = [24, -13, 4.4];
      ballOf(put, c);
      threadBits(hanging(add(s.handR, [1.2, 0.4, -0.4]), add(c, [-1, 1.6, 3.8]), 7), put);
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
/** Where her hands hold it up: out before her at her arms' length, as high as her breast. */
export const HOLD = { fwd: 21.5, half: 12.2, up: 53.5 } as const;
/** (c) SHE HOLDS IT UP TO SEE WHETHER IT FITS: her weight gone forward to him, her head laid over. */
export function heldUp(t: number, tilt = 16, swing: readonly [number, number] = [0, 0]): HerAt {
  return {
    pose: {
      px: 1.5, pitch: 3, bend: 4, lfx: 3, rfx: -4, faceUp: 5, faceTilt: tilt, faceTurn: 3,
      lhIn: 2, lhx: HOLD.fwd, lhy: HOLD.half, lhz: HOLD.up, le: -20, rhIn: 2, rhx: HOLD.fwd, rhy: -HOLD.half, rhz: HOLD.up, re: 20,
    },
    t, smile: 1,
    shirt: (s) => ({ a: add(s.handR, [0.9, 0, -0.6]), b: add(s.handL, [0.9, 0, -0.6]), face: [1, 0, 0.06], down: [0.02, 0, -1], swing, t }),
    more: (s, put) => {
      gripOn(put, s.handL, 1);
      gripOn(put, s.handR, -1);
    },
  };
}
/** (d) ONE FINGER ON HER LIPS: the shirt let down over her other arm. */
export function hushing(t: number): HerAt {
  const base: Pose = { px: 0.8, pitch: 1, bend: 3, faceUp: 4, faceTilt: 13, faceTurn: 2, lhIn: 2, lhx: 15.5, lhy: 12.5, lhz: 51, le: -24, rhIn: 2, rhx: 6, rhy: -2.4, rhz: 58.5, re: 14 };
  const s0 = skeletonOf(base);
  const lips = add(add(s0.head, mul(s0.face[2], -0.2 - 0.46 * B.headR[2])), mul(s0.face[0], B.headR[0] * 0.9));
  const h = add(lips, add(mul(s0.face[2], -4.6), add(mul(s0.face[0], 1.4), mul(s0.face[1], -0.9))));
  return {
    pose: { ...base, rhx: h[0], rhy: h[1], rhz: h[2] },
    t, smile: 1, hush: true,
    shirt: (s) => ({ a: add(s.handL, [1.6, -18, -10.5]), b: add(s.handL, [0.9, 0.4, -0.6]), face: [1, 0, 0.05], down: [0.03, 0, -1], swing: [2.2, 0], t }),
    more: (s, put) => gripOn(put, s.handL, 1),
  };
}
/** (e) IN THE AIR over them, the nettle thread in her hand like a whip. */
export function risen(t: number): HerAt {
  return {
    pose: { pz: HOVER.pz, pitch: -4, bend: -5, faceUp: -2, faceTilt: 7, faceTurn: 4, lfp: 40, rfp: 48, lfz: 4, rfz: 7, rfx: -5, lhIn: 2, lhx: 11, lhy: 19, lhz: 48, le: -20, rhIn: 2, rhx: 3, rhy: -17, rhz: 71, re: 30 },
    t, come: [0.4, 0, 1.2], smile: 0.8,
    more: (s, put) => {
      // (THE THREAD: two strands twisted, a leaf and a thorn left in it here and there, out in one great curl and back)
      const h = s.handR;
      const n = 60;
      const pts = Array.from({ length: n + 1 }, (_, i): V3 => {
        const k = i / n;
        return add(h, [12 * k, -44 * Math.sin(k * 2.9) - 10 * k, 17 * Math.sin(k * 4.0) - 58 * k * k]);
      });
      whipThread(put, pts, t);
    },
  };
}

// ---------------------------------------------------------------------------------------------
// WHERE EVERYTHING IS, from where she sits

/** Where the hero is stood for it, tiles from her on the floor: down the screen and to its left, so that what she holds out to him is seen broad. */
const HIM = 92;
export const MARK: readonly [number, number] = [2.75 * Math.cos((HIM * Math.PI) / 180), 2.75 * Math.sin((HIM * Math.PI) / 180)];
/** Her facings (paintFine `deg`): to him; and at her knitting, her back half to him and to us. */
// (her body a little less far round than he is: her arms and her eyes make up the rest)
export const DEG_HIM = -84;
export const DEG_KNIT = 38;
export const SWAN_K = 2;
/** THE ELEVEN on the ground: across and down the screen from her (dots at zoom 1), and how far each lies turned from the hero (degrees). */
export const ELEVEN: ReadonlyArray<readonly [number, number, number]> = [
  [-192, 74, 62], [52, 84, -58], [-240, 2, -70], [148, 66, 48], [-146, -26, -62], [112, -20, -52], [-262, -74, 40], [240, 14, 74], [-44, -86, -38], [212, -78, 34], [84, -86, -66],
];
export interface UpAt {
  x: number;
  y: number;
  z: number;
  deg: number;
  pitch: number;
  roll: number;
  beat: number;
  gape?: number;
}
/** THE STORM: each of the eleven as it goes up: its shadow's place from her on the screen, how high, its way, its wings' own moment. */
export const STORM: ReadonlyArray<UpAt> = [
  { x: -196, y: 58, z: 36, deg: -160, pitch: -35, roll: 14, beat: 0.95 },
  { x: 168, y: 66, z: 30, deg: 20, pitch: -30, roll: -14, beat: 0.02, gape: 0.6 },
  { x: -262, y: -20, z: 84, deg: 100, pitch: -38, roll: 10, beat: 0.45 },
  { x: 236, y: 4, z: 96, deg: 60, pitch: -30, roll: 12, beat: 0.1 },
  { x: -128, y: -44, z: 74, deg: -110, pitch: -30, roll: 10, beat: 0.12, gape: 0.8 },
  { x: 124, y: -52, z: 62, deg: 160, pitch: -36, roll: 0, beat: 0.5 },
  { x: -212, y: -92, z: 74, deg: 130, pitch: -36, roll: -15, beat: 0.02 },
  { x: 236, y: -96, z: 78, deg: 30, pitch: -30, roll: -6, beat: 0.04 },
];
/** The three that go up close by us, past the picture's edge: where, from the picture's middle (its half-width and half-height 1), and how big. */
export const NEAR: ReadonlyArray<UpAt & { K: number }> = [
  { x: -0.84, y: 1.0, z: 0, deg: 60, pitch: -30, roll: 12, beat: 0.06, K: 6 },
  { x: 0.66, y: 1.12, z: 0, deg: -160, pitch: -32, roll: 14, beat: 0.96, K: 5 },
  { x: 1.16, y: -0.42, z: 0, deg: 150, pitch: -36, roll: 0, beat: 0.5, K: 5 },
];
/** FEATHERS shaken out of them: how fine each is painted, and how it lies in the picture (degrees), its turn toward us (1 broad, 0 on its edge). */
export const DOWNFALL: ReadonlyArray<readonly [number, number, number]> = [[2, 20, 1], [2, -50, 0.85], [2, 110, 1], [3.5, -20, 1], [3.5, 70, 0.85], [6, 35, 1], [6, -65, 0.95]];
