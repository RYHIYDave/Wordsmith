// THE HOLLOW STAG'S ENTRANCE (floor 9): THE BRANCHES MOVE. Seen only in his entrance (godot/scripts/boss_cines/stag.gd); nothing of his
// fight imports this file, and his fight's own (art/hollow_stag.ts, art/stag_action.ts) are not touched: he is painted here by his own
// solids (stagBits), some of them dressed.
//
// At the far end of his clearing, in every laying, stand the dead grey trees of the way down (art/act1_ways.ts). He stands beside them
// behind one more: a dead tree split down its middle (`cleft`), his head in the dark of the split, his antlers over it, barked, twigged
// and mossed as its crown. Still, they are its branches. Then they move.

import type { Painted, Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { paintBits } from './new_mobs3';
import type { Bit, Put } from './new_mobs3';
import { stage } from './skin';
import type { PaintView } from './skin';
import type { V3 } from './skeleton';
import { Px } from '../engine/px';
import { PIVOT, fromKey, headFrame, keyed, reared, stagBits, turn, worldOf } from './hollow_stag';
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

// --- the three poses ---------------------------------------------------------------------------------------------------------
/** Behind the split tree: square on to the clearing, neck up, dead still. */
export function hiddenPose(): StagPose {
  const P = fromKey(keyed({ x: 0, y: 0, z: 0, yaw: 0, roll: 0, pitch: 0, neck: -12, hy: 0, hp: -4, hr: 0, ears: -30, glow: 0.2 }));
  return P;
}
/** Stepping out: a forefoot high, the other three down, his weight going on to it, his antlers put down through the boughs. */
export function stepPose(): StagPose {
  const P = fromKey(keyed({ x: 4, y: 0.5, z: -3, yaw: 3, pitch: 4, roll: -2, neck: 12, hy: -8, hp: 6, hr: -3, ears: -30, glow: 1.5, breath: 1 }));
  P.feet = [[36, -6, 25], [11, 7.5, 0], [-15, -7.5, 0], [-40, 7.5, 0]];
  P.fold = [78, -8, -4, 16];
  return P;
}
/** THE GREAT MOMENT: thrown up onto his hind legs, those bent deep under his weight and set apart; his chest open, one foreleg struck out, one
 * drawn up; his head turned to whoever looks so that both antlers stand wide over him, his jaw open. */
export const REAR = 54;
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
export function rearPose(right = true): StagPose {
  const s = right ? -1 : 1;
  const K = reared(keyed({ neck: 20, ears: -38, glow: 2.4, jaw: 1, breath: 2.2 }), REAR);
  const P = fromKey({ ...K, x: K.x - 6, z: K.z - 9 });
  P.head = headTo(P, s * 52, -24, s * -4);
  const near = right ? 0 : 1;
  P.feet = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  P.fold = [0, 0, 0, 0];
  // his forelegs, by the knee: the near one thrown up and striking out, the far one drawn up tight under his chest
  const fore = (i: number, up: number, far: number, fold: number): void => {
    const D = Math.PI / 180;
    const j = worldOf(P, [20, i ? 8.5 : -8.5, 49]);
    const knee: V3 = [j[0] + Math.cos(up * D) * far, j[1], j[2] + Math.sin(up * D) * far];
    const low = turn([-2.5, 0, 20.5], 0, fold, 0);
    P.feet[i] = [knee[0] - low[0], knee[1] - low[1], knee[2] - low[2]];
    P.fold[i] = fold;
  };
  fore(near, 24, 30, -34);
  fore(1 - near, 2, 28, 72);
  // (his hind hoofs apart fore and aft under the whole of him, his hocks driven back and down: the spring of him)
  const hips = worldOf(P, [-27, 0, 52]);
  P.feet[2 + near] = [hips[0] + 15, near ? 9.5 : -9.5, 0];
  P.fold[2 + near] = right ? -30 : -14;
  P.feet[3 - near] = [hips[0] - (right ? 3 : 9), near ? -9.5 : 9.5, 0];
  P.fold[3 - near] = -20;
  P.tail = [50, 0];
  return P;
}

// --- painting ----------------------------------------------------------------------------------------------------------------
const isAntler = (part: string): boolean => /^(antler|moss)/.test(part);
function painted(bits: Bit[], view: PaintView, ref: V3, rim: string | null): { px: Px; lights: Painted['lights']; at: (p: V3) => readonly [number, number] } {
  const C = SCENE_CANVAS;
  const st = stage(view, C.ax, C.ay, C);
  const lights = paintBits(st, bits, ref);
  const at = st.at;
  return { px: st.whole(rim), lights, at: (p) => at(p) };
}
/** Laid over: every dot of `b` on `a`. */
function lay(a: Px, b: Px): Px {
  for (let i = 0; i < a.d.length; i += 4) if (b.d[i + 3]) for (let j = 0; j < 4; j++) a.d[i + j] = b.d[i + j];
  return a;
}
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
function dressed(P: StagPose, put: Put): void {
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
/** THE SPLIT TREE he stands behind: its two halves from one foot, parted from half way up (the dark between them), broken off as high as his
 * brow, where his antlers go on from them. `x`: how far before him. */
export function cleft(put: Put, x: number, up: number, part = 1): void {
  const F: V3 = [x, 0, 0];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + 0.4;
    put('troot', `troot${k}`, { k: 'rod', a: [F[0], F[1], 7], b: [F[0] + Math.cos(a) * 27, F[1] + Math.sin(a) * 27, 0.5], ra: 6, rb: 1.6, ramp: DEAD });
  }
  for (const s of [1, -1]) {
    const n = 9;
    const pt = (t: number): V3 => {
      const open = Math.pow(Math.max(0, (t - 0.22) / 0.78), 0.62);
      return [F[0] - 4 * t + 2 * Math.sin(t * 6 + s), s * (6.5 + (18 * open + 1.5 * Math.sin(t * 7 + s)) * part), up * t + (s > 0 ? 0 : -7 * t)];
    };
    const r = (t: number): number => 9.8 - 6.2 * t;
    for (let i = 0; i < n; i++) put(`slab${s}`, `slab${s}_${i}`, { k: 'rod', a: pt(i / n), b: pt((i + 1) / n), ra: r(i / n), rb: r((i + 1) / n), ramp: DEAD });
    // (its top broken off in splinters)
    for (let j = 0; j < 3; j++) put(`slab${s}`, `spl${s}_${j}`, { k: 'rod', a: pt(0.95), b: add(pt(1), [0, s * (1 + j * 2.2) - 2, 6 + 6 * h1(j, 40 + s)]), ra: 2.2, rb: 0.4, ramp: DEAD });
    bough(put, `limb${s}a`, pt(0.62), add(pt(0.62), [6, s * 37, 12]), 2.6, 31 + s);
    bough(put, `limb${s}b`, pt(0.8), add(pt(0.8), [2, s * 29, 27]), 2.2, 35 + s);
  }
}

/** THE DARK INSIDE THE SPLIT: of his body only what is in it is seen (the rest of him is lost in the mist and the dark behind the tree), and
 * behind that nothing. */
function inSplit(p: Px, at: (q: V3) => readonly [number, number], up: number): void {
  const c = rgb('#14161d');
  const keep = new Uint8Array(p.w * p.h);
  for (let i = 0; i <= 300; i++) {
    const t = 0.2 + 0.74 * (i / 300);
    const w = 5 + 17 * Math.pow((t - 0.2) / 0.8, 0.6);
    const [x0, y0] = at([34, -w, up * t]);
    const [x1] = at([34, w, up * t]);
    // (its top ragged, going off into the boughs)
    const y = Math.round(y0);
    for (let x = Math.ceil(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) if (t < 0.84 + 0.1 * h1(x >> 1, 77)) keep[y * p.w + x] = 1;
  }
  for (let k = 0; k < keep.length; k++) {
    if (!keep[k]) p.d[k * 4 + 3] = 0;
    else if (!p.d[k * 4 + 3]) p.d.set([c[0], c[1], c[2], 255], k * 4);
  }
}
export type Shown = 'branches' | 'step' | 'rear';
/** `him` alone, and `tree` (the split tree, a picture of its own before him), round the same floor point. */
export function scenePainted(which: Shown, view: PaintView, eyes = 1): { him: Painted; tree: Px | null } {
  if (which === 'branches') {
    const P = hiddenPose();
    const body: Bit[] = [];
    const crown: Bit[] = [];
    stagBits(P, (part, piece, shape) => {
      if (/^moss/.test(part)) return;
      if (isAntler(part)) crown.push({ part, piece, shape: shape.k === 'rod' ? { ...shape, ramp: DEAD } : shape });
      else body.push({ part, piece, shape });
    }, view);
    dressed(P, (part, piece, shape) => crown.push({ part, piece, shape }));
    const b = painted(body, view, PIVOT, null);
    toward(b.px, '#12141b', 0.9);
    inSplit(b.px, b.at, 104);
    const c = painted(crown, view, PIVOT, null);
    const px = lay(b.px, c.px);
    const lights: Painted['lights'] = [];
    const H = headFrame(P);
    if (eyes > 0) for (const s of [1, -1]) {
      const [x, y] = b.at(H.p([6.2, s * 5.0, 3.0]));
      const X = Math.round(x), Y = Math.round(y);
      for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) {
        if (Math.abs(dx) === 2 && dy !== (dx * s > 0 ? -1 : 0)) continue;
        if (Math.abs(dy) > eyes * 1.5) continue;
        px.set(X + dx, Y + dy, dx === 0 && dy === 0 ? FLAME[4] : Math.abs(dx) === 2 ? FLAME[2] : FLAME[3]);
      }
      lights.push({ x: X, y: Y, r: 13, color: FLAME[3], a: 0.5 * eyes });
    }
    const T: Bit[] = [];
    cleft((part, piece, shape) => T.push({ part, piece, shape }), 34, 104);
    return { him: { px, lights }, tree: painted(T, view, [34, 0, 50], null).px };
  }
  const P = which === 'step' ? stepPose() : rearPose(view !== 'sideL' && view !== 'frontL');
  const bits: Bit[] = [];
  stagBits(P, (part, piece, shape) => bits.push({ part, piece, shape }), view);
  const im = painted(bits, view, worldOf(P, PIVOT), null);
  const lights = im.lights;
  if (which === 'rear') {
    // (his eye in his ribs burns on: the light's own colours are not darkened)
    const d = im.px.d.slice();
    toward(im.px, '#12101a', (x, y) => { const i = (y * im.px.w + x) * 4; return d[i] > 190 && d[i] > d[i + 2] + 40 ? 0 : 0.52; });
    const right = view !== 'sideL' && view !== 'frontL';
    edgeLit(im.px, right ? -1 : 1, -1, ['#f2f0e4', '#b9bdc0']);
  }
  return { him: { px: rimmed(im.px), lights }, tree: null };
}
/** His pink edge, as every enemy's (art/skin.ts whole). */
export function rimmed(p: Px): Px {
  const src = p.d.slice();
  const c = rgb(ENEMY_RIM);
  const on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h && src[(y * p.w + x) * 4 + 3] > 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.d.set([c[0], c[1], c[2], 255], (y * p.w + x) * 4);
  return p;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
export const PALE = ['#4c5f5e', '#6b7d7b', '#8c9c99', '#adb9b5', '#c9d1cb', '#dde2da'] as const;
/**
 * THE MIST BEHIND HIM: a bank standing in the edge of the wood from side to side of the picture, palest behind him, the pines in it grey shapes, one
 * behind another; its top going off among the boughs, its foot trailing out flat over the grass. Crisp dots, two to a game pixel.
 */
export function bankPainted(w: number, h: number, seed: number): Px {
  const p = new Px(w, h);
  const trees = Array.from({ length: 26 }, (_, i) => ({ x: ((i + 0.5 * h1(i, seed)) / 26) * w, top: h * (0.02 + 0.3 * h1(i, seed + 1)), wide: 17 + 15 * h1(i, seed + 2), near: h1(i, seed + 3) > 0.55 }));
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const v = y / h;
    const roll = soft(x / 74, y / 15, seed) - 0.5;
    const fine = soft(x / 27, y / 6, seed + 9) - 0.5;
    const thick = step01(-0.02, 0.34, v + 0.22 * roll) * (1 - step01(0.8, 1.0, v + 0.3 * roll + 0.12 * fine));
    const th = (BAYER[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] + 0.5) / 16;
    if (thick <= th * 0.96) continue;
    const off = Math.hypot((x - w / 2) / (w * 0.4), (v - 0.5) * 1.25);
    let tone = 4.9 - 2.9 * step01(0.12, 1, off) + 0.9 * roll + 0.4 * fine;
    // (the pines standing in it: drooping tiers, narrowing to a spire; a bare trunk under them)
    let dark = 0;
    for (const T of trees) {
      const down = y - T.top;
      if (down < 0 || v > 0.8) continue;
      const long = h * 0.6;
      const tier = (down % 22) / 22;
      const half = down < long ? 1 + T.wide * (down / long) * (0.62 + 0.5 * tier) : 2.4;
      if (Math.abs(x - T.x) < half) dark = Math.max(dark, T.near ? 1.15 : 0.6);
    }
    tone -= dark * (1 - 0.75 * step01(0.42, 0.8, v));
    const c = rgb(PALE[Math.max(0, Math.min(5, Math.floor(tone + (th - 0.5) * 0.8)))]);
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (x + dx < w && y + dy < h) p.d.set([c[0], c[1], c[2], 255], ((y + dy) * w + x + dx) * 4);
  }
  return p;
}
/** A wisp of it lying on the grass. */
export function wispPainted(w: number, h: number, seed: number): Px {
  const p = new Px(w, h);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const u = (x / w) * 2 - 1, v = (y / h) * 2 - 1;
    const d = (1 - Math.abs(u) ** 2.2 - v * v) * 0.62 + (soft(x / 40, y / 5, seed) - 0.6) * 0.9;
    const th = (BAYER[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] + 0.5) / 16;
    if (d < th) continue;
    const c = rgb(PALE[d > 0.6 ? 3 : 2]);
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (x + dx < w && y + dy < h) p.d.set([c[0], c[1], c[2], 255], ((y + dy) * w + x + dx) * 4);
  }
  return p;
}
