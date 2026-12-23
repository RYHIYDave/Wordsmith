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
import type { Px } from '../engine/px';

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
export function paintBanner(out: V3, blow: V3, k: number, t: number, can: Can = BANNER_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const root: V3 = [0, 0, BANNER.up];
  bar(sh, st, root, add(root, mul(out, BANNER.arm)), 1, IRON);
  bar(sh, st, add(root, [0, 0, -16]), add(root, mul(out, 20)), 0, IRON);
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

const AIR = ['#f4eeff', '#cfc6e6', HUSH[4], HUSH[3]] as const;
/**
 * THE SHOUT IN THE AIR: ring on ring of it going out of the brass along `way` from `rim`, each wider and thinner than the one behind it,
 * the air between drawn out in streaks. `k` how far out the first has got (0 to 1).
 */
export function paintRings(rim: V3, way: V3, k: number, can: Can, reach = 330): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const e1 = norm(cross(way, [0, 0, 1]));
  const e2 = cross(way, e1);
  const at = (d: number, r: number, a: number): V3 => add(add(rim, mul(way, d)), add(mul(e1, Math.cos(a) * r), mul(e2, Math.sin(a) * r)));
  const wide = (d: number): number => 12 + 0.36 * d;
  const dot2 = (p: V3, c: string, s: number): void => {
    const [x, y] = st.at(p);
    if (p[2] < 1) return;
    for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) sh.set(Math.round(x) + i, Math.round(y) + j, c);
  };
  for (let i = 0; i < 80; i++) {
    const a = hash(i, 1, 501) * Math.PI * 2;
    const d0 = hash(i, 2, 501) * reach * k * 0.85;
    const long = 20 + hash(i, 3, 501) * 80;
    const f = 0.35 + 0.6 * hash(i, 4, 501);
    for (let s = 0; s < long; s += 0.7) {
      const d = d0 + s;
      if (d > reach * k) break;
      dot2(at(d, wide(d) * f, a), AIR[d < 90 ? 1 : d < 200 ? 2 : 3], 1);
    }
  }
  const RINGS = 4;
  for (let j = RINGS - 1; j >= 0; j--) {
    const d = reach * k * [1, 0.66, 0.36, 0.13][j];
    if (d < 6) continue;
    const r = wide(d);
    const u = d / reach;
    const thick = Math.round(4.4 + 1.6 * u);
    const n = Math.ceil(r * 14);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      // (it tears as it goes)
      if (hash(Math.floor(a * 9), j, 502) < u * 0.3 - 0.1) continue;
      for (let w = 0; w < thick * 1.6; w += 0.7) {
        const wob = 1 + 0.022 * Math.sin(a * 3 + j * 2) + 0.012 * Math.sin(a * 7 + j);
        dot2(at(d - w * 1.5, r * wob - w * 0.5, a), AIR[Math.min(3, Math.floor((w / (thick * 1.6)) * 2.8))], 1);
      }
    }
  }
  return sh;
}
/** THE BREATH DRAWN IN: the air and the dust of the square running to the bell from all round before it, faster and closer as they come. */
export function paintInrush(rim: V3, way: V3, can: Can): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const f = norm([way[0], way[1], 0]);
  const l: V3 = [-f[1], f[0], 0];
  for (let i = 0; i < 64; i++) {
    const a = (hash(i, 1, 521) - 0.5) * 2.5;
    const r = 60 + hash(i, 2, 521) * 250;
    const from = add(add([rim[0], rim[1], 2 + hash(i, 3, 521) * 70], mul(f, Math.cos(a) * r)), mul(l, Math.sin(a) * r));
    const long = 0.16 + 0.12 * hash(i, 4, 521);
    for (let k = 0; k <= 60; k++) {
      const u = (k / 60) * long;
      // (bowed: along the floor first, then up into the bell)
      const p = add(from, mul(sub(rim, from), u));
      const [x, y] = st.at([p[0], p[1], p[2] - Math.sin(Math.min(1, u * 2) * Math.PI) * 5]);
      const c = k > 48 ? '#f0e4d4' : k > 26 ? '#b8a8a4' : '#77697a';
      sh.set(Math.round(x), Math.round(y), c);
      if (k > 44) sh.set(Math.round(x), Math.round(y) + 1, c);
    }
  }
  return sh;
}
/** THE SHOUT ALONG THE GROUND: the dust of the square driven before it in fans, ring on ring, from under the bell (`from`) the way it goes. */
export function paintGroundRings(from: V3, way: V3, k: number, can: Can, reach = 380): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const f = norm([way[0], way[1], 0]);
  const l: V3 = [-f[1], f[0], 0];
  const DUST = ['#d8cbbd', '#a99b98', '#7d7180', '#585064'] as const;
  for (let j = 0; j < 5; j++) {
    const d = reach * k * (1 - j / 5) ** 1.1;
    if (d < 20) continue;
    const u = d / reach;
    const n = Math.ceil(d * 9);
    for (let i = 0; i < n; i++) {
      const a = (i / n - 0.5) * Math.PI * 1.5;
      const side = Math.cos(a * 0.62);
      const ragged = (hash(Math.floor(a * 26), j, 511) - 0.5) * 11 * u;
      for (let w = 0; w < 8 * side; w += 1.1) {
        if (hash(i, Math.floor(w * 3) + j * 50, 512) < 0.18 + (w / 8) * 0.55) continue;
        const r = d + ragged - w * 2.2;
        const puff = Math.max(0, (hash(i, j, 513) - 0.45) * 13 * side * (1 - w / 9));
        const p = add(add(from, add(mul(f, Math.cos(a) * r), mul(l, Math.sin(a) * r))), [0, 0, puff]);
        const [x, y] = st.at([p[0], p[1], puff]);
        sh.set(Math.round(x), Math.round(y), DUST[Math.min(3, Math.floor((w / 8) * 3 + u * 0.9))]);
      }
    }
  }
  return sh;
}

export const SHUTTER_CANVAS: Can = { w: 70, h: 160, ax: 35, ay: 140 };
/** A WINDOW'S SHUTTERS thrown shut over it: its middle `up` the wall, `along` the way the wall runs, `out` the way it faces; `open` how far each leaf still stands off the wall (degrees; 0 shut). */
export function paintShutters(along: V3, out: V3, up: number, open: readonly [number, number], tint: readonly string[], can: Can = SHUTTER_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const W = 9.5;
  const H = 27;
  for (const g of [-1, 1]) {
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

export const SLATE_CANVAS: Can = { w: 200, h: 300, ax: 100, ay: 280 };
/** SLATES RUN OFF A ROOF: a run of them over the eaves (`up` high) and in the air under it, turning as they fall. `along` the way the wall runs, `out` the way it faces. */
export function paintSlates(along: V3, out: V3, up: number, seed: number, can: Can = SLATE_CANVAS): Px {
  const st = stage('front', can.ax, can.ay, can);
  const sh = new Sheet(can.w, can.h);
  const S = ['#1c1a28', '#353243', '#585469', '#8a8498'] as const;
  for (let i = 0; i < 22; i++) {
    const h = (n: number): number => hash(i, n, seed);
    const fall = h(1) ** 0.8;
    const c = add(add(mul(along, (h(2) - 0.5) * 92), mul(out, 6 + 34 * Math.sqrt(fall))), [0, 0, up * (1 - fall * 0.86)] as V3);
    const a = norm([h(3) - 0.5, h(4) - 0.5, (h(5) - 0.5) * (0.4 + fall)]);
    const b = norm(cross(a, norm([h(6) - 0.5, h(7) - 0.5, h(8) + 0.2])));
    patch(sh, st, (u, v) => add(c, add(mul(a, (u - 0.5) * 15), mul(b, (v - 0.5) * 11))), (_u, _v, lt) => S[lt > 0.6 ? 3 : lt > 0.1 ? 2 : 1], 16, 12);
  }
  return seamed(sh);
}
void dot;
void len;
void OAK;
