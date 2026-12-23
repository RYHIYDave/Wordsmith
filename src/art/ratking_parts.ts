// THE RAT KING'S ENTRANCE, WHAT ITS PICTURES ARE MADE WITH (docs/audit/2026-12-23/ratking). Nothing of the game imports this file.
//
// THE PICTURE (`Comp`): his painter's solids (art/new_mobs3.ts paintBits) laid many at a time: each rat painted on a small sheet of its
// own and set into one picture by how near the eye each pixel is, so that a hundred rats, the iron and the wall sort among
// themselves; then the same dark seams and the same edge of light as every figure has (art/skin.ts whole).
// ALL LENGTHS ARE THE WORLD'S (39.19 to a tile; up, 1 to a pixel): `D` makes the picture so many times as fine.

import { Px } from '../engine/px';
import { INK } from './kit';
import { paintBits } from './new_mobs3';
import type { Bit, Shape } from './new_mobs3';
import { edge, stage } from './skin';
import type { PaintView, Sheet, Stage } from './skin';
import type { V3 } from './skeleton';

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => { const l = len(a); return l > 1e-9 ? mul(a, 1 / l) : [0, 0, 1]; };
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const RAD = Math.PI / 180;
/** `v` turned about the unit axis `k` by `deg`. */
export function about(v: V3, k: V3, deg: number): V3 {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
}
/** The eye's way for his front as his cistern shows it. */
export const VIEW: PaintView = 'front';

type Move = { p: (v: V3) => V3; v: (v: V3) => V3; k: number };
/** A shape moved: points by `p`, ways by `v`, thicknesses by `k`. */
export function moved(sh: Shape, m: Move): Shape {
  switch (sh.k) {
    case 'rod': return { ...sh, a: m.p(sh.a), b: m.p(sh.b), ra: sh.ra * m.k, rb: sh.rb * m.k };
    case 'thread': return { ...sh, a: m.p(sh.a), b: m.p(sh.b) };
    case 'ball': return { ...sh, c: m.p(sh.c), ax: [m.v(sh.ax[0]), m.v(sh.ax[1]), m.v(sh.ax[2])] };
    case 'panel': return { ...sh, c: m.p(sh.c), u: m.v(sh.u), v: m.v(sh.v), skin: (a: number, b: number, f: boolean, t: number) => sh.skin(a / m.k, b / m.k, f, t) };
    case 'band': return { ...sh, ring: { c: m.p(sh.ring.c), u: m.v(sh.ring.u), v: m.v(sh.ring.v) } };
    case 'dot': return { ...sh, p: m.p(sh.p), facing: m.v(sh.facing) };
    case 'mote': return { ...sh, p: m.p(sh.p) };
    case 'glow': return { ...sh, p: m.p(sh.p), r: sh.r * m.k };
    default: throw new Error(`not made for ${sh.k}`);
  }
}
/** Bits set down in the world: made `k` times as big, turned `yaw` degrees about the upright (and by `turn` first), at `at`. */
export function placedBits(bits: Bit[], at: V3, yaw = 0, k = 1, turn: (v: V3) => V3 = (v) => v): Bit[] {
  const r = (v: V3): V3 => mul(about(turn(v), [0, 0, 1], yaw), k);
  return bits.map((b) => ({ ...b, shape: moved(b.shape, { p: (v) => add(at, r(v)), v: r, k }) }));
}

const pointsOf = (sh: Shape): [V3, number][] => {
  switch (sh.k) {
    case 'rod': return [[sh.a, sh.ra], [sh.b, sh.rb]];
    case 'thread': return [[sh.a, 1], [sh.b, 1]];
    case 'ball': return [[sh.c, Math.max(len(sh.ax[0]), len(sh.ax[1]), len(sh.ax[2]))]];
    case 'panel': return [[sh.c, len(sh.u) + len(sh.v)]];
    case 'band': return [[sh.ring.c, len(sh.ring.u) + len(sh.ring.v)]];
    case 'mote': return [[sh.p, sh.size]];
    default: return [];
  }
};

export class Comp {
  readonly st: Stage;
  private col: Uint8ClampedArray;
  private z: Float32Array;
  private id: Int32Array;
  private over: Px;
  private n = 0;
  /** (parts no dark seam is drawn round: dust) */
  private soft = new Set<number>();
  constructor(readonly w: number, readonly h: number, readonly ax: number, readonly ay: number, readonly D = 1) {
    this.st = stage(VIEW, ax, ay, { w: 2, h: 2 });
    this.col = new Uint8ClampedArray(w * h * 4);
    this.z = new Float32Array(w * h).fill(-Infinity);
    this.id = new Int32Array(w * h).fill(-1);
    this.over = new Px(w, h);
  }
  /** `shade`: how much of its light each thing keeps (deep in a heap, behind bars). */
  add(bits0: Bit[], o: { shade?: number; soft?: boolean } = {}): void {
    const D = this.D;
    const bits = D === 1 ? bits0 : bits0.map((b) => ({ ...b, shape: moved(b.shape, { p: (v) => mul(v, D), v: (v) => mul(v, D), k: D }) }));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const b of bits) for (const [p, r] of pointsOf(b.shape)) {
      const [x, y] = this.st.at(p);
      x0 = Math.min(x0, x - r * 1.3 - 3); x1 = Math.max(x1, x + r * 1.3 + 3);
      y0 = Math.min(y0, y - r * 1.3 - 3); y1 = Math.max(y1, y + r * 1.3 + 3);
    }
    x0 = Math.floor(Math.max(0, x0)); y0 = Math.floor(Math.max(0, y0));
    x1 = Math.ceil(Math.min(this.w, x1)); y1 = Math.ceil(Math.min(this.h, y1));
    if (x1 <= x0 || y1 <= y0) return;
    const w = Math.ceil((x1 - x0) / 64) * 64;
    const h = Math.ceil((y1 - y0) / 64) * 64;
    const st = stage(VIEW, this.ax - x0, this.ay - y0, { w, h });
    const sheets: Sheet[] = [];
    paintBits({ ...st, part: (where) => { const s = st.part(where); sheets.push(s); return s; } }, bits, [0, 0, 0]);
    const k = o.shade ?? 1;
    for (const s of sheets) {
      const id = this.n++;
      if (o.soft) this.soft.add(id);
      for (let y = 0; y < h && y + y0 < this.h; y++) for (let x = 0; x < w && x + x0 < this.w; x++) {
        const i = y * w + x;
        if (s.d[i * 4 + 3] === 0) continue;
        this.put(x + x0, y + y0, s.d[i * 4] * k, s.d[i * 4 + 1] * k, s.d[i * 4 + 2] * (k + (1 - k) * 0.25), Number.isNaN(s.z[i]) ? s.near : s.z[i], id);
      }
    }
    for (let y = 0; y < h && y + y0 < this.h; y++) for (let x = 0; x < w && x + x0 < this.w; x++) {
      const i = (y * w + x) * 4;
      if (st.over.d[i + 3] === 0) continue;
      const j = ((y + y0) * this.w + x + x0) * 4;
      for (let c = 0; c < 4; c++) this.over.d[j + c] = st.over.d[i + c];
    }
  }
  private put(x: number, y: number, r: number, g: number, b: number, z: number, id: number): void {
    const j = y * this.w + x;
    if (z < this.z[j]) return;
    this.z[j] = z;
    this.id[j] = id;
    this.col[j * 4] = r; this.col[j * 4 + 1] = g; this.col[j * 4 + 2] = b; this.col[j * 4 + 3] = 255;
  }
  /** A thing found pixel by pixel: `f` is given the eye's line through each pixel (a point on it, its way toward the eye), in the world's lengths, and gives a colour and how far along the line it is met ('wall': the place's own wall is there: it hides what is behind it, and nothing is painted). */
  each(f: (p: V3, d: V3, x: number, y: number) => [string, number] | null): void {
    const id = this.n++;
    const b = this.st.back;
    const d: V3 = [b[0][2], b[1][2], b[2][2]];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const sx = (x + 0.5 - this.ax) / this.D;
      const sy = (y + 0.5 - this.ay) / this.D;
      const p: V3 = [b[0][0] * sx + b[0][1] * sy, b[1][0] * sx + b[1][1] * sy, b[2][0] * sx + b[2][1] * sy];
      const c = f(p, d, x, y);
      if (!c) continue;
      if (c[0] === 'wall') {
        const k = y * this.w + x;
        if (c[1] * this.D > this.z[k]) { this.z[k] = c[1] * this.D; this.id[k] = -1; this.col[k * 4 + 3] = 0; }
        continue;
      }
      const v = parseInt(c[0].slice(1), 16);
      this.put(x, y, v >> 16, (v >> 8) & 255, v & 255, c[1] * this.D, id);
    }
  }
  /** How many parts are in it; and whether a pixel is, or lies `by` a pixel or two beside, one of the parts from `n0` on. */
  count(): number { return this.n; }
  near(n0: number, by: number): (x: number, y: number) => boolean {
    return (x, y) => {
      for (let dy = -by; dy <= by; dy++) for (let dx = -by; dx <= by; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && this.id[yy * this.w + xx] >= n0) return true;
      }
      return false;
    };
  }
  /** The picture: seams, and his edge of light if `rim`. */
  done(rim: string | null): Px {
    const out = new Px(this.w, this.h);
    const o = out.d;
    const ink = parseInt(INK.slice(1), 16);
    const { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x;
      const id = this.id[k];
      let seam = false;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const xx = x + dx, yy = y + dy;
        if (seam || xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx;
        const other = this.id[j];
        if (other < 0 || other === id || this.soft.has(other)) continue;
        if (id < 0) seam = true;
        else { const dz = this.z[j] - this.z[k]; seam = dz > 0.4 || (dz > -0.4 && other > id); }
      }
      const i = k * 4;
      if (seam) { o[i] = ink >> 16; o[i + 1] = (ink >> 8) & 255; o[i + 2] = ink & 255; o[i + 3] = 255; }
      else if (id >= 0) for (let c = 0; c < 4; c++) o[i + c] = this.col[i + c];
      if (this.over.d[i + 3]) for (let c = 0; c < 4; c++) o[i + c] = this.over.d[i + c];
    }
    if (rim) edge(out, rim);
    return out;
  }
}
