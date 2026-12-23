// WHAT THE CRIER'S SHOUT BLOWS ABOUT IN HIS SQUARE (his entrance, src/art/crier_scene.ts): the herald's banners and the lanterns on the
// house fronts, the shout itself as it goes out of the brass, the slates off the roofs. Made for his scene and nothing else; nothing of
// the game imports this file. EACH A PICTURE OF ITS OWN, laid in the world at its own point.
//
// The floor's own axes, in his lengths (39.19 to a tile): x along the floor's x, y AGAINST the floor's y, z up; seen as the game sees them (`front`).

import { HUSH } from './crier';
import { INK, hash } from './kit';
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sheet, stage } from './skin';
import type { Stage } from './skin';
import { Px } from '../engine/px';

export type Can = { w: number; h: number; ax: number; ay: number };
export const T = 32 / Math.sqrt(2 / 3);
/** A way on the game's floor (tiles) as these axes have it. */
export const floorWay = (x: number, y: number): V3 => [x, -y, 0];

const OX = ['#1c0a14', '#4a1824', '#7c2c36', '#a8444a'] as const;
const CR = ['#3c3430', '#8e8270', '#cdbf9e', '#f0e4c4'] as const;
const IRON = ['#0b0a12', '#2a2632', '#4a4456', '#7a7288'] as const;
const OAK = ['#1c120e', '#46301e', '#72502e'] as const;
const BRASS = ['#2e1c10', '#8a6226', '#d4a64c', '#f4dc90'] as const;
const LIGHT: V3 = norm([-0.52, -0.62, 0.59]);

/** The dark seam round what is painted. */
export function seamed(p: Px, ink: string = INK): Px {
  const out: [number, number][] = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (!p.has(x, y) && (p.has(x - 1, y) || p.has(x + 1, y) || p.has(x, y - 1) || p.has(x, y + 1))) out.push([x, y]);
  for (const [x, y] of out) p.set(x, y, ink);
  return p;
}
/** A sheet of cloth, slate or iron: every point of it (u, v: 0 to 1) in the world, its colour by the light that falls on it. */
function patch(sh: Sheet, st: Stage, at: (u: number, v: number) => V3, col: (u: number, v: number, lit: number) => string | null, nu: number, nv: number): void {
  const e = 1e-3;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu;
    const v = j / nv;
    const p = at(u, v);
    const s = st.seen(cross(sub(at(u + e, v), p), sub(at(u, v + e), p)));
    const l = Math.hypot(...s) || 1;
    const g = s[2] < 0 ? -1 : 1;
    const c = col(u, v, (g * (s[0] * LIGHT[0] + s[1] * LIGHT[1] + s[2] * LIGHT[2])) / l);
    if (!c) continue;
    const [x, y] = st.at(p);
    sh.put(Math.round(x), Math.round(y), c, st.near(p));
  }
}
function bar(sh: Sheet, st: Stage, a: V3, b: V3, r: number, ramp: readonly string[]): void {
  const [ax, ay] = st.at(a);
  const [bx, by] = st.at(b);
  const n = Math.ceil(Math.hypot(bx - ax, by - ay)) * 2 + 1;
  const wide = Math.abs(bx - ax) > Math.abs(by - ay);
  for (let i = 0; i <= n; i++) for (let k = -r; k <= r; k++) {
    const u = i / n;
    const x = Math.round(ax + (bx - ax) * u) + (wide ? 0 : k);
    const y = Math.round(ay + (by - ay) * u) + (wide ? k : 0);
    sh.put(x, y, ramp[k < 0 ? 2 : k === 0 ? 1 : 0], st.near(add(a, mul(sub(b, a), u))) + 0.5);
  }
}

export const BANNER = { up: 98, arm: 46, wide: 34, long: 78 } as const;
export const BANNER_CANVAS: Can = { w: 260, h: 260, ax: 130, ay: 220 };
/**
 * A HERALD'S BANNER on an iron arm out of a house front: oxblood, a cream border, his brass trumpet on it. `out` the way the arm stands
 * out of the wall; `blow` the way the air goes past it and `k` how hard (0 hanging, 1 stood straight out flat); `t` its ripple.
 */
export function paintBanner(out: V3, blow: V3, k: number, t: number, part: 'all' | 'arm' | 'cloth' = 'all', can: Can = BANNER_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const root: V3 = [0, 0, BANNER.up];
  if (part !== 'cloth') {
    bar(sh, st, root, add(root, mul(out, BANNER.arm)), 1, IRON);
    bar(sh, st, add(root, [0, 0, -16]), add(root, mul(out, 20)), 0, IRON);
  }
  if (part === 'arm') return seamed(sh);
  const b = norm(blow);
  // (each length of it further down hangs by its own weight and is carried by the air: at the hem most)
  const tip = (v: number): number => (k >= 0.98 ? 88 + 5 * Math.sin(v * 9 - t) : k * (52 + 34 * v) + 5 * Math.sin(v * 5 - t) * (0.3 + k));
  const N = 24;
  const line: V3[] = [[0, 0, 0]];
  for (let i = 0; i < N; i++) {
    const a = (tip((i + 0.5) / N) * Math.PI) / 180;
    line.push(add(line[i], mul(add(mul(b, Math.sin(a)), [0, 0, -Math.cos(a)]), BANNER.long / N)));
  }
  const at = (u: number, v: number): V3 => {
    const q = Math.min(N - 1e-6, Math.max(0, v * N));
    const i = Math.floor(q);
    const p = add(line[i], mul(sub(line[i + 1], line[i]), q - i));
    const rip = k * 3.4 * v * Math.sin(v * 15 - t * 2 + u * 2.4);
    return add(add(add(root, mul(out, 7 + u * BANNER.wide)), p), [0, 0, rip]);
  };
  patch(sh, st, at, (u, v, l) => {
    // (its foot cut in two tails)
    if (v > 0.84 + 0.16 * Math.abs(u - 0.5) * 2) return null;
    const i = l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.35 ? 1 : 0;
    const edge = u < 0.09 || u > 0.91 || v < 0.04 || v > 0.78 + 0.16 * Math.abs(u - 0.5) * 2;
    if (edge) return CR[i];
    // (the trumpet, bell up)
    const c = Math.abs(u - 0.5);
    const h = (v - 0.18) / 0.44;
    if (h > 0 && h < 1 && c < 0.05 + 0.2 * Math.max(0, 1 - h * 3.2) ** 1.4) return BRASS[Math.max(1, i)];
    return OX[i];
  }, 90, 190);
  return seamed(sh);
}

export const LAMP = { up: 92, arm: 22 } as const;
export const LAMP_CANVAS: Can = { w: 90, h: 160, ax: 45, ay: 140 };
/** A STREET LANTERN on a bracket out of a house front, swung `swing` degrees the way the air goes; lit, or blown out. */
export function paintLamp(out: V3, blow: V3, swing: number, lit: boolean, can: Can = LAMP_CANVAS): { px: Px; at: V3 } {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const root: V3 = [0, 0, LAMP.up];
  const end = add(root, mul(out, LAMP.arm));
  bar(sh, st, root, end, 0, IRON);
  bar(sh, st, add(root, [0, 0, -12]), add(root, mul(out, 13)), 0, IRON);
  const a = (swing * Math.PI) / 180;
  const down = add(mul(norm(blow), Math.sin(a)), [0, 0, -Math.cos(a)] as V3);
  const top = add(end, mul(down, 4));
  bar(sh, st, end, top, 0, IRON);
  const [x0, y0] = st.at(top);
  const [x1, y1] = st.at(add(top, mul(down, 15)));
  const wx = y1 - y0;
  const wy = -(x1 - x0);
  const l = Math.hypot(wx, wy) || 1;
  for (let i = 0; i <= 60; i++) for (let j = -30; j <= 30; j++) {
    const u = i / 60;
    const half = u < 0.2 ? 1 + 22 * u : u > 0.88 ? 4 : 5.4 - 1.4 * u;
    const w = (j / 30) * half;
    const x = Math.round(x0 + (x1 - x0) * u + (wx / l) * w);
    const y = Math.round(y0 + (y1 - y0) * u + (wy / l) * w);
    const frame = u < 0.2 || u > 0.88 || Math.abs(j) > 24 || Math.abs(j) < 3;
    sh.set(x, y, frame ? IRON[j < -5 ? 2 : 1] : lit ? (Math.abs(u - 0.6) < 0.18 && Math.abs(j) < 16 ? '#fff0b0' : '#f0a040') : '#2a2430');
  }
  return { px: seamed(sh), at: add(top, mul(down, 9)) };
}

export const SHUTTER_CANVAS: Can = { w: 70, h: 160, ax: 35, ay: 140 };
/** A WINDOW'S SHUTTERS thrown shut over it: its middle `up` the wall, `along` the way the wall runs, `out` the way it faces; `open` how far each leaf still stands off the wall (degrees; 0 shut). */
export function paintShutters(along: V3, out: V3, up: number, open: readonly [number, number], tint: readonly string[], can: Can = SHUTTER_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const W = 9.5;
  const H = 27;
  for (const g of [-1, 1]) {
    // (a leaf torn off its hinges (`open` over 180): the window black behind where it was)
    if (open[g < 0 ? 0 : 1] > 180) {
      patch(sh, st, (u, v) => add(add(add(mul(along, g * W * (1 - u)), mul(out, 0.6)), [0, 0, up - H / 2 + v * H]), [0, 0, 0]), (u, v) => (u > 0.9 || Math.abs(v - 0.5) < 0.04 ? IRON[1] : '#15111c'), 26, 60);
      continue;
    }
    const a = (open[g < 0 ? 0 : 1] * Math.PI) / 180;
    const hinge = add(add(mul(along, g * W), mul(out, 1)), [0, 0, up - H / 2]);
    const way = add(mul(along, -g * Math.cos(a)), mul(out, Math.sin(a)));
    patch(sh, st, (u, v) => add(add(hinge, mul(way, u * W)), [0, 0, v * H]), (u, v, l) => {
      if (u > 0.93 || v < 0.05 || v > 0.95) return tint[0];
      if (Math.abs(v - 0.22) < 0.05 || Math.abs(v - 0.78) < 0.05) return IRON[2];
      return tint[(Math.floor(u * 3) % 2 ? 1 : 2) + (l > 0.5 ? 1 : 0)];
    }, 26, 60);
  }
  return seamed(sh);
}

export const PUFF_CANVAS: Can = { w: 144, h: 84, ax: 60, ay: 54 };
/** A BILLOW OF DUST torn off the stones, `r` across its half: clumped, lit from the upper left, ragged at its tail (to the right: it is going left). */
export function paintPuff(r: number, seed: number, can: Can = PUFF_CANVAS): Px {
  const p = new Px(can.w, can.h);
  const TONES = ['#4e4654', '#726670', '#978884', '#bcab9c', '#dccdb8'] as const;
  const lumps = Array.from({ length: 13 }, (_, i) => {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const d = (i ? 0.62 : 0) * r * Math.sqrt(hash(i, 2, seed));
    return { x: Math.cos(a) * d * 2.1, y: Math.sin(a) * d * 0.62, r: r * (i ? 0.26 + 0.26 * hash(i, 3, seed) : 0.5) };
  });
  for (let y = 0; y < can.h; y += 2) for (let x = 0; x < can.w; x += 2) {
    let best = -9;
    let l = 0;
    for (const q of lumps) {
      const u = (x - can.ax - q.x) / q.r;
      const v = (y - can.ay - q.y) / q.r;
      const z2 = 1 - u * u - v * v;
      if (z2 <= 0) continue;
      const z = Math.sqrt(z2) * q.r - q.y * 0.4;
      if (z > best) {
        best = z;
        l = -0.45 * u - 0.72 * v + 0.42 * Math.sqrt(z2);
      }
    }
    if (best <= -9) continue;
    const tail = clampTo((x - can.ax + r * 0.6) / (r * 2.3));
    const g = hash(x, y, seed + 7);
    if (g < tail * 1.05 - 0.1) continue;
    const c = TONES[Math.max(0, Math.min(4, Math.floor(1.7 + l * 2.6 + (g - 0.5) * 0.7)))];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) p.set(x + i, y + j, c);
  }
  return p;
}
const clampTo = (v: number): number => Math.max(0, Math.min(1, v));

export const SCRAP_CANVAS: Can = { w: 72, h: 72, ax: 36, ay: 36 };
/** ONE FLAT THING TURNING OVER IN THE AIR, `k` of the way round (0 to 1): a slate, a scrap of his own red cloth, a shutter's leaf, his button. */
export function paintScrap(what: 'slate' | 'rag' | 'leaf' | 'button' | 'cloth' | 'dead' | 'hat' | 'apple', k: number, can: Can = SCRAP_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const [w, h] = { slate: [17, 13], rag: [14, 18], leaf: [10, 27], button: [13, 13], cloth: [30, 44], dead: [13, 9], hat: [26, 26], apple: [9, 9] }[what];
  const r = k * Math.PI * 2;
  const a = norm([Math.cos(r * 0.5) * 0.8, Math.sin(r * 0.5) * 0.8, 0.5 * Math.sin(r)]);
  const up = norm([0.3 * Math.sin(r), 0.4, Math.cos(r)]);
  const b = norm(sub(up, mul(a, dot(up, a))));
  const n = cross(a, b);
  // (an apple off the stall; a hat somebody ran out from under: round things, turned by a mark on them)
  if (what === 'apple' || what === 'hat') {
    const RED = ['#3a1018', '#742230', '#a83a3c', '#d8685a'] as const;
    const FELT = ['#120e1a', '#2a2234', '#463a50', '#6e5e74'] as const;
    const ball = (c: V3, R: number, flat: number, ramp: readonly string[]): void => {
      for (let i = 0; i <= 60; i++) for (let j = 0; j <= 30; j++) {
        const u = (i / 60) * Math.PI * 2;
        const v = (j / 30 - 0.5) * Math.PI;
        const d = add(add(mul(a, Math.cos(v) * Math.cos(u)), mul(n, Math.cos(v) * Math.sin(u))), mul(b, Math.sin(v) * flat));
        const p = add(c, mul(d, R));
        const q = st.seen(norm(d));
        const l = q[0] * LIGHT[0] + q[1] * LIGHT[1] + q[2] * LIGHT[2];
        const [x, y] = st.at(p);
        sh.put(Math.round(x), Math.round(y), what === 'apple' && v > 1.25 ? OAK[1] : ramp[l > 0.65 ? 3 : l > 0.15 ? 2 : 1], st.near(p));
      }
    };
    if (what === 'apple') ball([0, 0, 0], 4.6, 1, RED);
    else {
      patch(sh, st, (u, v) => add(mul(a, Math.cos(u * 6.2832) * v * 13), mul(n, Math.sin(u * 6.2832) * v * 13)), (_u, v, l) => (v > 0.86 ? CR[l > 0.3 ? 2 : 1] : FELT[l > 0.5 ? 3 : l > 0 ? 2 : 1]), 120, 26);
      ball(mul(b, 2), 7.4, 1.15, FELT);
    }
    return seamed(sh);
  }
  const S = ['#1c1a28', '#353243', '#585469', '#8a8498'] as const;
  const DEAD = ['#2e1a14', '#6a3a1e', '#a0602a', '#cf9044'] as const;
  const LEAF = ['#1a1418', '#5e3634', '#7c4a44', '#9a6256'] as const;
  const PAPER = ['#6c6258', '#988c7c', '#cbbfa8', '#ece2cc'] as const;
  const RAG = ['#3a1018', '#6a1f2c', '#a03438', '#c9544a'] as const;
  patch(sh, st, (u, v) => {
    const bow = what === 'rag' ? 2.6 * Math.sin(u * 3.1 + 0.6) + 2.2 * Math.sin(v * 5.4 + r) : what === 'dead' ? 2.4 * Math.sin(u * 3.1) : what === 'cloth' ? 4 * Math.sin(v * 8 + r) + 2 * Math.sin(u * 5) : 0;
    return add(add(mul(a, (u - 0.5) * w), mul(b, (v - 0.5) * h)), mul(n, bow));
  }, (u, v, l) => {
    const i = l > 0.6 ? 3 : l > 0.15 ? 2 : 1;
    if (what === 'slate') return S[i];
    if (what === 'dead') return Math.abs(v - 0.5) > 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.7 ? null : Math.abs(v - 0.5) < 0.07 ? DEAD[1] : DEAD[i];
    if (what === 'button') return Math.hypot(u - 0.5, v - 0.5) > 0.5 ? null : Math.hypot(u - 0.42, v - 0.42) < 0.16 ? BRASS[3] : BRASS[i];
    if (what === 'leaf') return Math.abs(v - 0.22) < 0.05 || Math.abs(v - 0.78) < 0.05 ? IRON[2] : LEAF[u < 0.08 || u > 0.92 ? 0 : i];
    if (what === 'rag') {
      // (torn along three sides, its hem still on the fourth)
      const tear = (q: number, s: number): number => 0.05 + 0.13 * hash(Math.floor(q * 6), s, 71);
      if (u < tear(v, 1) || u > 1 - tear(v, 2) || v > 1 - tear(u, 3) * 1.3) return null;
      return v < 0.1 ? RAG[0] : RAG[Math.max(1, i - (Math.abs(Math.sin(u * 9 + v * 2)) < 0.22 ? 1 : 0))];
    }
    return PAPER[i];
  }, Math.ceil(w * 2.2), Math.ceil(h * 2.2));
  return seamed(sh);
}
void HUSH;
void hash;
void len;
void OAK;
