// THE HOLLOW STAG'S ENTRANCE (floor 9): THE BRANCHES MOVE. Seen only in his entrance (godot/scripts/boss_cines/stag.gd); nothing of his
// fight imports this file, and his fight's own (art/hollow_stag.ts, art/stag_action.ts) are not touched: he is painted here by his own
// solids (stagBits), some of them dressed.
//
// At the far end of his clearing, in every laying, stand the dead grey trees of the way down (art/act1_ways.ts). He stands beside them
// behind one more: a dead tree split down its middle (`cleft`), his head in the dark of the split, his antlers over it, barked, twigged
// and mossed as its crown. Still, they are its branches. Then they move.

import type { Ramp } from './kit';
import type { Put } from './new_mobs3';
import type { V3 } from './skeleton';
import { Px } from '../engine/px';
import { headFrame, turn } from './hollow_stag';
import type { StagPose } from './hollow_stag';

/** The dead trees' bark and moss (art/act1_ways.ts SICKBARK): what his antlers wear while they are branches. */
export const DEAD: Ramp = ['#34323a', '#4e4c56', '#6c6a74', '#8c8a94', '#aaa8b0'];
export const HANG: Ramp = ['#262c22', '#363e2e', '#4a523c', '#5e6650', '#747c64'];
/** Room for him reared, his antlers over him. */
export const SCENE_CANVAS = { w: 520, h: 460, ax: 260, ay: 360 } as const;
type RGB = readonly [number, number, number];
const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const h1 = (i: number, s: number): number => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** His head turned on his body so that his crown faces `yaw`, tilted `pitch` nose down, rolled `roll`, on the floor's own axes. */
export function headTo(P: StagPose, yaw: number, pitch: number, roll: number): [number, number, number] {
  const D = 180 / Math.PI;
  const e: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const B = e.map((v) => turn(v, P.yaw, P.pitch, P.roll));
  const W = e.map((v) => turn(v, yaw, pitch, roll));
  // (his body's turn undone: row i, column j, of what his head must do in his body's own frame)
  const m = (i: number, j: number): number => B[i][0] * W[j][0] + B[i][1] * W[j][1] + B[i][2] * W[j][2];
  return [Math.atan2(m(1, 0), m(0, 0)) * D, Math.asin(Math.max(-1, Math.min(1, -m(2, 0)))) * D, Math.atan2(m(2, 1), m(2, 2)) * D];
}
// --- painting ----------------------------------------------------------------------------------------------------------------
/** Every dot drawn toward `c` by `k` (a share, or one for each dot). */
export function toward(p: Px, c: string, k: number | ((x: number, y: number) => number)): Px {
  const q = rgb(c);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const i = (y * p.w + x) * 4;
    if (!p.d[i + 3]) continue;
    const s = typeof k === 'number' ? k : k(x, y);
    for (let j = 0; j < 3; j++) p.d[i + j] = Math.round(p.d[i + j] + (q[j] - p.d[i + j]) * s);
  }
  return p;
}
/** LIT ALONG ONE EDGE: the dots of him on his outline toward (`dx`, `dy`) of the picture in the light's colours, `wide` deep. */
export function edgeLit(p: Px, dx: number, dy: number, cols: string[]): Px {
  const was = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h && src[(y * p.w + x) * 4 + 3] > 0;
  const src = p.d.slice();
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (!was(x, y)) continue;
    for (let k = 1; k <= cols.length; k++) {
      if (was(x + dx * k, y + dy * k) && was(x + dx * k, y) && was(x, y + dy * k)) continue;
      const c = rgb(cols[k - 1]);
      const i = (y * p.w + x) * 4;
      p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2];
      break;
    }
  }
  return p;
}

/** A dead bough: from `a` to `b` by a crook, twigs at its end. */
function bough(put: Put, id: string, a: V3, b: V3, r: number, seed: number, ramp: Ramp = DEAD): void {
  const m = add(lerp(a, b, 0.5), [2 * (h1(seed, 1) - 0.5) * 4, (h1(seed, 2) - 0.5) * 5, 3 + 3 * h1(seed, 3)]);
  put(id, `${id}_a`, { k: 'rod', a, b: m, ra: r, rb: r * 0.7, ramp });
  put(id, `${id}_b`, { k: 'rod', a: m, b, ra: r * 0.7, rb: r * 0.32, ramp });
  for (let j = 0; j < 3; j++) {
    const from = lerp(m, b, 0.45 + 0.27 * j);
    const L = 7 + 7 * h1(seed, 10 + j);
    const way = (j % 2 ? 1 : -1) * (0.5 + h1(seed, 20 + j) * 0.6);
    const d: V3 = [b[0] - m[0], b[1] - m[1], b[2] - m[2]];
    const l = Math.hypot(...d) || 1;
    const e: V3 = [from[0] + (d[0] / l) * L * 0.6, from[1] + ((d[1] / l) * Math.cos(way) - (d[2] / l) * Math.sin(way)) * L, from[2] + ((d[1] / l) * Math.sin(way) + (d[2] / l) * Math.cos(way)) * L];
    put(id, `${id}_t${j}`, { k: 'rod', a: from, b: e, ra: Math.max(0.6, r * 0.3), rb: 0.4, ramp });
  }
}
/** What his antlers wear as branches: twigs grown on them, hanging moss. */
export function dressed(P: StagPose, put0: Put, on: (n: number) => boolean = () => true): void {
  // (`on`: whether its nth bough is on him still, as they break off one by one)
  const order = ['crown1b', 'crown-1a', 'hang10', 'crown1c', 'hang-11', 'crown-1b', 'crown1a', 'hang12', 'crown-1d', 'crown-1c', 'hang-10', 'crown1d'];
  const put: Put = (part, piece, shape) => { if (on(Math.max(0, order.indexOf(part)))) put0(part, piece, shape); };
  const H = headFrame(P);
  for (const s of [1, -1]) {
    const at = (v: V3): V3 => H.q([1.5 + v[0], s * (2.6 + v[1]), 5.4 + v[2]]);
    const w = s > 0 ? 0 : 50;
    bough(put, `crown${s}a`, at([-8.5, 16, 22]), at([-4, 41 + 6 * h1(w, 3), 27]), 1.7, 11 + w);
    bough(put, `crown${s}b`, at([-10, 25.5, 34]), at([-6, 58, 47 + 6 * h1(w, 4)]), 1.6, 12 + w);
    bough(put, `crown${s}c`, at([-7.5, 33.5, 45.5]), at([-9, 21 - 4 * h1(w, 5), 68]), 1.4, 13 + w);
    bough(put, `crown${s}d`, at([-4, 7, 10]), at([-6, 3 + 6 * h1(w, 6), 44]), 1.4, 14 + w);
    [[-8.5, 14, 20], [-6, 40, 27], [-8, 45, 42]].forEach((q, i) => {
      const a = at(q as unknown as V3);
      put(`hang${s}${i}`, `hang${s}${i}`, { k: 'rod', a, b: [a[0], a[1], a[2] - 10 - 8 * h1(i, 7 + w)], ra: 1.6, rb: 0.5, ramp: HANG });
    });
  }
}
/** THE SPLIT TREE he stands behind (its foot at the origin, its split toward whoever looks): two halves from one foot, parted from low down (the
 * dark between them), broken off as high as his brow, where his antlers go on from them. `open`: how far they are forced apart, 0 as it
 * stands, 1 with him through it: each half torn from the other at the foot and leaned out; their boughs thrown up as they go (`t`). */
export function cleftAt(put: Put, up: number, open: number, t = 0): void {
  for (const s of [1, -1]) {
    const lean = (open * (s > 0 ? 35 : 41) * Math.PI) / 180;
    const jolt = open > 0 && open < 1 ? Math.sin(t * 40 + s) * 0.8 * (1 - open) : 0;
    const tilt = (p: V3): V3 => {
      const y = p[1] - s * 5;
      return [p[0] - 6 * open * (p[2] / up), s * (5 + 21 * open) + y * Math.cos(lean) + s * p[2] * Math.sin(lean) + jolt, Math.max(0.4, p[2] * Math.cos(lean) - s * y * Math.sin(lean))];
    };
    const P: Put = (part, piece, shape) => put(part, piece, shape.k === 'rod' ? { ...shape, a: tilt(shape.a), b: tilt(shape.b) } : shape);
    for (let k = 0; k < 4; k++) {
      const a = s * (0.35 + (k / 3) * 2.3);
      const foot: V3 = [0, s * (5 + 21 * open), 7];
      put(`troot${s}`, `troot${s}_${k}`, { k: 'rod', a: foot, b: [Math.cos(a) * 27, foot[1] + Math.sin(a) * 25 - s * 5, 0.5], ra: 6, rb: 1.6, ramp: DEAD });
    }
    const n = 9;
    const pt = (q: number): V3 => {
      const gap = Math.pow(Math.max(0, (q - 0.22) / 0.78), 0.62);
      return [-4 * q + 2 * Math.sin(q * 6 + s), s * (6.5 + (18 * gap + 1.5 * Math.sin(q * 7 + s))), up * q + (s > 0 ? 0 : -7 * q)];
    };
    const r = (q: number): number => 9.8 - 6.2 * q;
    for (let i = 0; i < n; i++) P(`slab${s}`, `slab${s}_${i}`, { k: 'rod', a: pt(i / n), b: pt((i + 1) / n), ra: r(i / n), rb: r((i + 1) / n), ramp: DEAD });
    // (its top broken off in splinters)
    for (let j = 0; j < 3; j++) P(`slab${s}`, `spl${s}_${j}`, { k: 'rod', a: pt(0.95), b: add(pt(1), [0, s * (1 + j * 2.2) - 2, 6 + 6 * h1(j, 40 + s)]), ra: 2.2, rb: 0.4, ramp: DEAD });
    bough(P, `limb${s}a`, pt(0.62), add(pt(0.62), [6, s * 37, 12]), 2.6, 31 + s);
    bough(P, `limb${s}b`, pt(0.8), add(pt(0.8), [2, s * 29, 27]), 2.2, 35 + s);
    // (the pale torn heart of it, where the one half came away from the other)
    if (open > 0.05) for (let j = 0; j < 4; j++) P(`slab${s}`, `heart${s}_${j}`, { k: 'rod', a: [5, s * 1.5, 3 + j * 5], b: [6, s * (0.5 - 3 * open), 12 + j * 7], ra: 2.2, rb: 0.5, ramp: ['#5a4a3a', '#7a654e', '#9a8466', '#b8a282', '#cfbc9c'] });
  }
}

/** THE DARK INSIDE THE SPLIT: of his body only what is in it is seen (the rest of him is lost in the mist and the dark behind the tree), and
 * behind that nothing. */
export function inSplit(p: Px, at: (q: V3) => readonly [number, number], up: number): void {
  const c = rgb('#14161d');
  const keep = new Uint8Array(p.w * p.h);
  for (let i = 0; i <= 300; i++) {
    const t = 0.2 + 0.74 * (i / 300);
    const w = 5 + 17 * Math.pow((t - 0.2) / 0.8, 0.6);
    const [x0, y0] = at([0, -w, up * t]);
    const [x1] = at([0, w, up * t]);
    // (its top ragged, going off into the boughs)
    const y = Math.round(y0);
    for (let x = Math.ceil(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) if (t < 0.84 + 0.1 * h1(x >> 1, 77)) keep[y * p.w + x] = 1;
  }
  for (let k = 0; k < keep.length; k++) {
    if (!keep[k]) p.d[k * 4 + 3] = 0;
    else if (!p.d[k * 4 + 3]) p.d.set([c[0], c[1], c[2], 255], k * 4);
  }
}
/** A smooth noise, one hump to a unit. */
function soft(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const e = (v: number): number => v * v * (3 - 2 * v);
  const g = (i: number, j: number): number => h1(xi + i + 57 * (yi + j), seed);
  const fx = e(x - xi), fy = e(y - yi);
  return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy;
}
const step01 = (a: number, b: number, v: number): number => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** The mist's greys, from the wood's own shade to where it is palest, behind him. */
const PALE = ['#4c5f5e', '#6b7d7b', '#8c9c99', '#adb9b5', '#c9d1cb', '#dde2da'] as const;
/** A grey between two of them, in fine steps; and how thick, in fine steps, with a grain of one dot (no pattern to be seen at any zoom). */
function grey(p: Px, x: number, y: number, tone: number, thick: number): void {
  const g = h1(x * 3 + y * 7919, 5) - 0.5;
  const a = Math.round(cl01(thick + g * 0.05) * 32) / 32;
  if (a <= 0.02) return;
  const v = Math.max(0, Math.min(4.999, Math.round((tone + g * 0.16) * 5) / 5));
  const i = Math.floor(v);
  const c0 = rgb(PALE[i]), c1 = rgb(PALE[i + 1]);
  const k = v - i;
  p.d.set([c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k, a * 255].map(Math.round), (y * p.w + x) * 4);
}
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
/**
 * THE MIST BEHIND HIM: a bank standing in the edge of the wood from side to side of the picture, palest behind him, the pines in it grey shapes, one
 * behind another; its top going off among the boughs, its foot trailing out flat over the grass.
 */
export function bankPainted(w: number, h: number, seed: number): Px {
  const p = new Px(w, h);
  const trees = Array.from({ length: 26 }, (_, i) => ({ x: ((i + 0.5 * h1(i, seed)) / 26) * w, top: h * (0.02 + 0.3 * h1(i, seed + 1)), wide: 17 + 15 * h1(i, seed + 2), near: h1(i, seed + 3) > 0.55 }));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / h;
    const roll = soft(x / 74, y / 15, seed) - 0.5;
    const fine = soft(x / 27, y / 6, seed + 9) - 0.5;
    const thick = step01(-0.02, 0.34, v + 0.22 * roll) * (1 - step01(0.78, 1.0, v + 0.24 * roll + 0.1 * fine)) * step01(0, 0.12, v) * (1 - step01(0.92, 1, v));
    if (thick <= 0.01) continue;
    const off = Math.hypot((x - w / 2) / (w * 0.4), (v - 0.5) * 1.25);
    let tone = 4.7 - 2.9 * step01(0.12, 1, off) + 0.8 * roll + 0.35 * fine;
    // (the pines standing in it: drooping tiers, narrowing to a spire; a bare trunk under them)
    let dark = 0;
    for (const T of trees) {
      const down = y - T.top;
      if (down < 0 || v > 0.8) continue;
      const long = h * 0.6;
      const tier = (down % 22) / 22;
      const saw = 1.6 * ((x * 0.37 + y * 0.21) % 1);
      const half = down < long ? 1 + T.wide * (down / long) * (0.62 + 0.5 * tier) - saw : 2.4;
      if (Math.abs(x - T.x) < half) dark = Math.max(dark, T.near ? 1.1 : 0.55);
    }
    tone -= dark * (1 - 0.75 * step01(0.42, 0.8, v));
    grey(p, x, y, tone, thick * 0.97);
  }
  return p;
}
/** A wisp of it lying on the grass. */
export function wispPainted(w: number, h: number, seed: number): Px {
  const p = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x / w) * 2 - 1, v = (y / h) * 2 - 1;
    const edge = (1 - u * u) * (1 - v * v);
    grey(p, x, y, 2.6, edge * Math.max(0, 0.15 + (soft(x / 44, y / 6, seed) - 0.35) * 1.3) * 0.75);
  }
  return p;
}
